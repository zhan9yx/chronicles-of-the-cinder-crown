/**
 * src/dungeons/ProceduralAincradLabyrinth3D.js
 * Chronicles of the Cinder Crown (《烬冠之门》) — V11 Round-3 Deepening Expansion (Subagent V11-R3-01)
 *
 * Deepwell Multi-Stratum Procedural 3D Micro-Voxel Labyrinth & Ecological Boss Engine,
 * 8 Signature Functional Room Archetypes, 18 Custom-Sculpted Small/Medium/Large Floor Bosses
 * (featuring the 3 Deepwell Ecological Stratum Lords: Bellback Boar, Glassray & Ridge Crab)
 * with Multi-Bar HP, V10 Poise Shields & Ecological Phase-2 Awakenings, 12 Open-World Rift Gates
 * (including Stone-Mill Gorge Starter Archway at x: -16.5, z: -15.5), Isolated Spatial Instance
 * Controller (offsetY = -65m), and Complete Save/Load + Adventurers' Guild Raid Subjugation Hooks.
 *
 * Coordinate & Visual Contract:
 *   - Right-handed Three.js 3D space: +Y is UP, +X is East, +Z is South.
 *   - Cached BufferGeometry 3D micro-voxel parts + fast room-level 0.25m greedy meshing with
 *     isometric cutaway front walls (+Z/+X) and tall vaulted colonnade back walls (-Z/-X).
 *   - Strictly ZERO Unicode emojis anywhere in code, strings, or comments.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import {
  AffixLootGeneratorV10,
  applyPoiseDamageToTargetV10,
  V10_ICON_KEYS,
} from '../rules/CombatMathAndAffixLootV10.js';
import {
  MECHANISM_TYPES,
  ELEMENTAL_BRAZIER_ELEMENTS,
  NEUTRAL_CLOCKWORK_SURVEY_TOOLS,
  ANCIENT_LABYRINTH_RELIC_TREASURES,
  LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES,
  LABYRINTH_TEN_PUZZLE_TRAP_LIST,
  DungeonMechanismController,
  createLabyrinthTrapInstanceDef,
  buildMechanism3DMesh,
} from './InteractivePuzzlesAndTraps.js';
import {
  MIN_SUBTERRANEAN_ROCK_CIE_L01,
  computeSubterraneanHexCieL01,
  enforceMinSubterraneanRockCieL01,
  SURFACE_WORLD_SETTLEMENT_BASELINE,
  SUBTERRANEAN_SPARSE_DENSITY_SPEC,
  SUBTERRANEAN_FACTION_IDS,
  SUBTERRANEAN_FACTIONS,
  SUBTERRANEAN_FACTION_LIST,
  SUBTERRANEAN_FACTION_ATMOSPHERE_PROFILES,
  SUBTERRANEAN_PLACE_ARCHETYPES,
  SUBTERRANEAN_PLACES_CATALOG,
  SUBTERRANEAN_SPARSE_FAUNA_CATALOG,
  SUBTERRANEAN_MINEABLE_ORE_CATALOG,
  buildBioluminescentWaystoneCairn3D,
  buildSubterraneanNativeFauna3D,
  buildSubterraneanPatrolActor3D,
  buildSubterraneanFactionAtmosphereSetPiece3D,
  animateSubterraneanFactionAtmosphere3D,
  buildSubterraneanMineableOreVein3D,
  SubterraneanWorldAndFactionsDirector3D,
} from '../systems/SubterraneanWorldAndFactions3D.js';
import {
  SPATIAL_DOMAIN_IDS,
  MapDomainResolver,
  SubterraneanFogMapModel,
} from '../ui/maps/index.js';
import {
  LEXICON_LEGACY_ALIASES,
  resolveTerm,
} from '../i18n/index.js';

export {
  MIN_SUBTERRANEAN_ROCK_CIE_L01,
  computeSubterraneanHexCieL01,
  enforceMinSubterraneanRockCieL01,
  ELEMENTAL_BRAZIER_ELEMENTS,
  NEUTRAL_CLOCKWORK_SURVEY_TOOLS,
  ANCIENT_LABYRINTH_RELIC_TREASURES,
  LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES,
  LABYRINTH_TEN_PUZZLE_TRAP_LIST,
  SURFACE_WORLD_SETTLEMENT_BASELINE,
  SUBTERRANEAN_SPARSE_DENSITY_SPEC,
  SUBTERRANEAN_FACTION_IDS,
  SUBTERRANEAN_FACTIONS,
  SUBTERRANEAN_FACTION_LIST,
  SUBTERRANEAN_FACTION_ATMOSPHERE_PROFILES,
  SUBTERRANEAN_PLACE_ARCHETYPES,
  SUBTERRANEAN_PLACES_CATALOG,
  SUBTERRANEAN_MINEABLE_ORE_CATALOG,
  buildSubterraneanFactionAtmosphereSetPiece3D,
  animateSubterraneanFactionAtmosphere3D,
  buildSubterraneanMineableOreVein3D,
  SubterraneanWorldAndFactionsDirector3D,
};

export const LABYRINTH_ROOM_VOXEL_SIZE = 0.25;
export const LABYRINTH_PROP_VOXEL_SIZE = 0.062;
export const LABYRINTH_BOSS_VOXEL_SIZE = 0.042;

/* ============================================================================
 * 1. Deterministic PRNG (`DeepwellSeededRNG`) & Legacy Boss ID Compatibility
 * ========================================================================== */

const DEEPWELL_LEXICON_TO_CANONICAL_BOSS_ID = Object.freeze({
  'boss.bellback': 'boss_bellback',
  'boss.glassray': 'boss_glassray',
  'boss.ridge_crab': 'boss_ridge_crab',
});

export const DEEPWELL_ECOLOGICAL_BOSS_IDS = Object.freeze([
  'boss_bellback',
  'boss_glassray',
  'boss_ridge_crab',
]);

export const DEEPWELL_THREE_LAYER_BOSS_PROGRESSION = Object.freeze([
  Object.freeze({
    floorNumber: 1,
    stratumNumber: 1,
    bossId: 'boss_bellback',
    i18nKey: 'boss.bellback',
    nameZh: resolveTerm('boss.bellback', 'zh-CN'),
    nameEn: resolveTerm('boss.bellback', 'en-US'),
    habitatZh: '深井一层旧钟楼塌陷回廊',
    safeZoneFacilities: Object.freeze(['campfire_supply', 'elevator_anchor', 'safe_vestibule']),
  }),
  Object.freeze({
    floorNumber: 2,
    stratumNumber: 2,
    bossId: 'boss_glassray',
    i18nKey: 'boss.glassray',
    nameZh: resolveTerm('boss.glassray', 'zh-CN'),
    nameEn: resolveTerm('boss.glassray', 'en-US'),
    habitatZh: '深井二层盐水暗河与潮湿矿洞',
    safeZoneFacilities: Object.freeze(['campfire_supply', 'elevator_anchor', 'safe_vestibule']),
  }),
  Object.freeze({
    floorNumber: 3,
    stratumNumber: 3,
    bossId: 'boss_ridge_crab',
    i18nKey: 'boss.ridge_crab',
    nameZh: resolveTerm('boss.ridge_crab', 'zh-CN'),
    nameEn: resolveTerm('boss.ridge_crab', 'en-US'),
    habitatZh: '深井三层断桥裂谷大厅',
    safeZoneFacilities: Object.freeze(['campfire_supply', 'elevator_anchor', 'safe_vestibule']),
  }),
]);

/**
 * Maps canonical or legacy read-only save boss IDs onto the 3 Deepwell ecological boss IDs
 * (using LEXICON_LEGACY_ALIASES and structural tokens so legacy saves load without breaking).
 *
 * @param {string|null|undefined} rawBossId
 * @returns {string}
 */
export function resolveDeepwellBossId(rawBossId) {
  if (typeof rawBossId !== 'string') return '';
  const trimmed = rawBossId.trim();
  if (!trimmed) return '';

  const normalizedSlug = trimmed
    .toLowerCase()
    .replace(/^the[\s_-]+/, '')
    .replace(/[\s-]+/g, '_');

  if (
    normalizedSlug === 'boss_bellback' ||
    normalizedSlug === 'bellback' ||
    normalizedSlug === 'bellback_boar' ||
    trimmed === resolveTerm('boss.bellback', 'zh-CN')
  ) {
    return 'boss_bellback';
  }
  if (
    normalizedSlug === 'boss_glassray' ||
    normalizedSlug === 'glassray' ||
    trimmed === resolveTerm('boss.glassray', 'zh-CN')
  ) {
    return 'boss_glassray';
  }
  if (
    normalizedSlug === 'boss_ridge_crab' ||
    normalizedSlug === 'ridge_crab' ||
    trimmed === resolveTerm('boss.ridge_crab', 'zh-CN')
  ) {
    return 'boss_ridge_crab';
  }

  // Direct lexicon alias lookup (covers legacy defeated boss keys from src/i18n/lexicon.js)
  const directLexKey = LEXICON_LEGACY_ALIASES[trimmed] || LEXICON_LEGACY_ALIASES[normalizedSlug];
  if (directLexKey && DEEPWELL_LEXICON_TO_CANONICAL_BOSS_ID[directLexKey]) {
    return DEEPWELL_LEXICON_TO_CANONICAL_BOSS_ID[directLexKey];
  }

  // Substring match against registered lexicon legacy aliases (e.g. prefixed floorboss_f1_* or boss_md_*)
  for (const [legacyAlias, lexKey] of Object.entries(LEXICON_LEGACY_ALIASES)) {
    const mappedBossId = DEEPWELL_LEXICON_TO_CANONICAL_BOSS_ID[lexKey];
    if (!mappedBossId) continue;
    const aliasNorm = String(legacyAlias).toLowerCase().replace(/[\s-]+/g, '_');
    if (
      (aliasNorm && normalizedSlug.includes(aliasNorm)) ||
      (legacyAlias && trimmed.includes(legacyAlias))
    ) {
      return mappedBossId;
    }
  }

  if (normalizedSlug.includes('kobold_sentinel')) return 'boss_bellback';
  if (normalizedSlug.includes('cobalt') && normalizedSlug.includes('archdemon')) return 'boss_glassray';
  if (normalizedSlug.includes('centipede') && (normalizedSlug.includes('bone') || normalizedSlug.includes('reaper'))) {
    return 'boss_ridge_crab';
  }

  return trimmed;
}

export function normalizeLegacyDefeatedBossIds(defeatedBossIds = []) {
  const list = Array.isArray(defeatedBossIds)
    ? defeatedBossIds
    : defeatedBossIds instanceof Set
      ? Array.from(defeatedBossIds)
      : [];
  const out = [];
  for (const raw of list) {
    const resolved = resolveDeepwellBossId(String(raw ?? ''));
    if (resolved && !out.includes(resolved)) {
      out.push(resolved);
    }
  }
  return out;
}

export class DeepwellSeededRNG {
  constructor(seedStr = 'deepwell-v19-floor-1') {
    this.seedString = String(seedStr ?? 'deepwell-v19-floor-1');
    let h1 = 0x6a09e667;
    let h2 = 0xbb67ae85;
    let h3 = 0x3c6ef372;
    let h4 = 0xa54ff53a;
    for (let i = 0; i < this.seedString.length; i++) {
      const k = this.seedString.charCodeAt(i);
      h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
      h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
      h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
      h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    }
    this._a = (h1 ^ h3) >>> 0;
    this._b = (h2 ^ h4) >>> 0;
    this._c = (h3 ^ h1) >>> 0;
    this._d = (h4 ^ h2) >>> 0;
    for (let i = 0; i < 12; i++) this.next();
  }

  next() {
    this._a >>>= 0;
    this._b >>>= 0;
    this._c >>>= 0;
    this._d >>>= 0;
    let t = (this._a + this._b) | 0;
    this._a = this._b ^ (this._b >>> 9);
    this._b = (this._c + (this._c << 3)) | 0;
    this._c = (this._c << 21) | (this._c >>> 11);
    this._d = (this._d + 1) | 0;
    t = (t + this._d) | 0;
    this._c = (this._c + t) | 0;
    return (t >>> 0) / 4294967296;
  }

  int(min, maxInclusive) {
    const lo = Math.ceil(min);
    const hi = Math.floor(maxInclusive);
    if (hi <= lo) return lo;
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }

  range(min, max) {
    return min + (max - min) * this.next();
  }

  chance(prob = 0.5) {
    return this.next() < prob;
  }

  pick(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr[Math.floor(this.next() * arr.length)];
  }

  shuffle(arr) {
    const out = Array.isArray(arr) ? arr.slice() : [];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  fork(key) {
    return new DeepwellSeededRNG(`${this.seedString}::${key}`);
  }
}

/* ============================================================================
 * 2. Labyrinth Size Tiers, 5 Difficulty Ranks, 6 Material Themes & 8 Room Types
 * ========================================================================== */

export const LABYRINTH_SIZE_TIERS = Object.freeze({
  small: Object.freeze({
    id: 'small',
    nameZh: '小型前哨迷宫',
    nameEn: 'Outpost Skirmish Labyrinth',
    minRooms: 6,
    maxRooms: 8,
    canvasWidthM: 128,
    canvasDepthM: 128,
    minLeafSpanM: 26,
    defaultFloors: 2,
    maxFloors: 4,
    corridorWidthM: 4.0,
    extraLoopProbability: 0.22,
  }),
  medium: Object.freeze({
    id: 'medium',
    nameZh: '中型阶层迷宫区',
    nameEn: 'Sector Tiered Labyrinth',
    minRooms: 11,
    maxRooms: 15,
    canvasWidthM: 176,
    canvasDepthM: 176,
    minLeafSpanM: 26,
    defaultFloors: 3,
    maxFloors: 6,
    corridorWidthM: 4.0,
    extraLoopProbability: 0.28,
  }),
  large: Object.freeze({
    id: 'large',
    nameZh: '大型深渊回廊',
    nameEn: 'Abyssal Catacomb Cloister',
    minRooms: 18,
    maxRooms: 24,
    canvasWidthM: 232,
    canvasDepthM: 232,
    minLeafSpanM: 26,
    defaultFloors: 5,
    maxFloors: 8,
    corridorWidthM: 4.0,
    extraLoopProbability: 0.32,
  }),
  grand_aincrad: Object.freeze({
    id: 'grand_aincrad',
    nameZh: '深井多层巨型地宫',
    nameEn: 'Grand Deepwell Multi-Stratum Labyrinth',
    minRooms: 26,
    maxRooms: 34,
    canvasWidthM: 288,
    canvasDepthM: 288,
    minLeafSpanM: 26,
    defaultFloors: 10,
    maxFloors: 100,
    supportsContinuousFloors: true,
    corridorWidthM: 4.5,
    extraLoopProbability: 0.36,
  }),
});

export const LABYRINTH_DIFFICULTY_RANKS = Object.freeze({
  E: Object.freeze({
    rank: 'E',
    nameZh: 'E阶：初阶探索',
    levelRange: Object.freeze([2, 3]),
    recommendedLevel: 2,
    hpMultiplier: 1.0,
    damageMultiplier: 1.0,
    poiseMultiplier: 1.0,
    trapDC: 12,
    lootTier: 1,
    guaranteedRelicRarity: 'rare',
    bossDropRarity: 'rare',
    goldMultiplier: 1.0,
    xpClearBonus: 320,
    guildPointsReward: 45,
    preferredBossSizes: Object.freeze(['small', 'medium']),
  }),
  C: Object.freeze({
    rank: 'C',
    nameZh: 'C阶：中阶讨伐',
    levelRange: Object.freeze([4, 6]),
    recommendedLevel: 5,
    hpMultiplier: 1.38,
    damageMultiplier: 1.22,
    poiseMultiplier: 1.2,
    trapDC: 13,
    lootTier: 2,
    guaranteedRelicRarity: 'rare',
    bossDropRarity: 'very_rare',
    goldMultiplier: 1.65,
    xpClearBonus: 740,
    guildPointsReward: 95,
    preferredBossSizes: Object.freeze(['small', 'medium']),
  }),
  A: Object.freeze({
    rank: 'A',
    nameZh: 'A阶：高阶攻坚',
    levelRange: Object.freeze([7, 9]),
    recommendedLevel: 8,
    hpMultiplier: 1.88,
    damageMultiplier: 1.48,
    poiseMultiplier: 1.45,
    trapDC: 15,
    lootTier: 3,
    guaranteedRelicRarity: 'very_rare',
    bossDropRarity: 'very_rare',
    goldMultiplier: 2.5,
    xpClearBonus: 1500,
    guildPointsReward: 185,
    preferredBossSizes: Object.freeze(['medium', 'large']),
  }),
  S: Object.freeze({
    rank: 'S',
    nameZh: 'S阶：深井先遣精锐',
    levelRange: Object.freeze([10, 11]),
    recommendedLevel: 10,
    hpMultiplier: 2.42,
    damageMultiplier: 1.75,
    poiseMultiplier: 1.75,
    trapDC: 16,
    lootTier: 4,
    guaranteedRelicRarity: 'very_rare',
    bossDropRarity: 'legendary',
    goldMultiplier: 3.6,
    xpClearBonus: 2650,
    guildPointsReward: 330,
    preferredBossSizes: Object.freeze(['medium', 'large']),
  }),
  SS: Object.freeze({
    rank: 'SS',
    nameZh: 'SS阶：神话深渊阶层主',
    levelRange: Object.freeze([12, 12]),
    recommendedLevel: 12,
    hpMultiplier: 3.1,
    damageMultiplier: 2.05,
    poiseMultiplier: 2.1,
    trapDC: 18,
    lootTier: 5,
    guaranteedRelicRarity: 'legendary',
    bossDropRarity: 'legendary',
    goldMultiplier: 5.2,
    xpClearBonus: 4600,
    guildPointsReward: 560,
    preferredBossSizes: Object.freeze(['large']),
  }),
});

const _ROCK_LIGHTNESS_THEME_KEYS = [
  'floorA',
  'floorB',
  'floorBorder',
  'wallMain',
  'wallAlt',
  'wallCutCap',
  'pillarHex',
  'archKeystone',
  'brazierBowlHex',
  'daisStoneHex',
  'daisVeinHex',
  'daisStepHex',
  'throneStoneHex',
  'throneMarbleHex',
];

function _calibrateArchitecturalThemesRockLightness(rawThemes) {
  const out = {};
  for (const [k, th] of Object.entries(rawThemes)) {
    const calibrated = { ...th };
    for (const rk of _ROCK_LIGHTNESS_THEME_KEYS) {
      if (typeof calibrated[rk] === 'number') {
        calibrated[rk] = enforceMinSubterraneanRockCieL01(calibrated[rk], 0.194);
      }
    }
    out[k] = Object.freeze(calibrated);
  }
  return Object.freeze(out);
}

export const LABYRINTH_ARCHITECTURAL_THEMES = _calibrateArchitecturalThemesRockLightness({
  mossy_ancient_stone: Object.freeze({
    id: 'mossy_ancient_stone',
    nameZh: '苍苔古石迷宫',
    nameEn: 'Mossy Ancient Stone',
    floorA: 0x38434a,
    floorB: 0x2b343a,
    floorBorder: 0x9c7a44,
    wallMain: 0x434f57,
    wallAlt: 0x323b42,
    wallCutCap: 0x181d21,
    pillarHex: 0x5b6770,
    archKeystone: 0xc89b3c,
    trimMetal: 0xc89b3c,
    leyLineHex: 0xd4a442,
    leyLineEmissive: false,
    torchFlameHex: 0xff9b2e,
    brazierFlameHex: 0xffc847,
    brazierAccentFlameHex: 0xff7b1f,
    brazierCoreHex: 0xfff7cc,
    brazierEmberHex: 0xb45309,
    brazierBowlHex: 0x8c6239,
    brazierLightHex: 0xffa438,
    bossKeyLightHex: 0xffc875,
    rimLightHex: 0x58b8ff,
    ambientTopKeyHex: 0x738bad,
    channelFluidHex: 0x2c4527,
    channelCoreHex: 0x3d5e35,
    channelEmissive: false,
    carpetMainHex: 0x78453a,
    carpetDarkHex: 0x59322a,
    carpetTrimHex: 0xb39256,
    carpetFringeHex: 0x875438,
    bannerMainHex: 0x7d473b,
    bannerDarkHex: 0x5c342b,
    bannerCrestHex: 0xb5955a,
    daisStoneHex: 0x2b333b,
    daisVeinHex: 0x3f4a54,
    daisStepHex: 0x1b2126,
    throneStoneHex: 0x1f252b,
    throneMarbleHex: 0x343d46,
    throneVelvetHex: 0x734238,
    throneEyeHex: 0xef4444,
    pillarStyle: 'ancient_fluted_stone',
    nicheStyle: 'gothic_heraldic',
    cornerAccentHex: 0x2d4a28,
    regionLootTag: 'mill_gorge',
  }),
  copper_anvil_lava_forge: Object.freeze({
    id: 'copper_anvil_lava_forge',
    nameZh: '铜砧熔岩锻炉',
    nameEn: 'Copper-Anvil Lava Forge',
    floorA: 0x231d1c,
    floorB: 0x171312,
    floorBorder: 0x8f5b3c,
    wallMain: 0x2b2220,
    wallAlt: 0x1c1615,
    wallCutCap: 0x0f0b0b,
    pillarHex: 0x3d2a24,
    archKeystone: 0x9c6844,
    trimMetal: 0x8c683d,
    leyLineHex: 0xff5900,
    leyLineEmissive: true,
    forgeMoltenGrooves: true,
    torchFlameHex: 0xff5500,
    brazierFlameHex: 0xff9e1b,
    brazierAccentFlameHex: 0xff3b00,
    brazierCoreHex: 0xfef08a,
    brazierEmberHex: 0xf97316,
    brazierBowlHex: 0x2f221e,
    brazierLightHex: 0xff6a14,
    bossKeyLightHex: 0xffb35c,
    rimLightHex: 0xffae38,
    ambientTopKeyHex: 0x9c5230,
    channelFluidHex: 0xff4500,
    channelCoreHex: 0xfbbf24,
    channelEmissive: true,
    carpetMainHex: 0x331d15,
    carpetDarkHex: 0x1f110c,
    carpetTrimHex: 0xff6b00,
    carpetFringeHex: 0xb08448,
    carpetEmissiveTrim: true,
    bannerMainHex: 0x3b1c12,
    bannerDarkHex: 0x24100a,
    bannerCrestHex: 0xb87644,
    daisStoneHex: 0x1c1514,
    daisVeinHex: 0x6e402c,
    daisStepHex: 0x0f0b0a,
    throneStoneHex: 0x1a1412,
    throneMarbleHex: 0x33221d,
    throneVelvetHex: 0x7a4630,
    throneEyeHex: 0xff6b00,
    pillarStyle: 'dwarven_forge_iron',
    nicheStyle: 'dwarven_lava_grate',
    cornerAccentHex: 0x3b1f16,
    regionLootTag: 'copper_anvil',
  }),
  frost_crystal_mirror_hall: Object.freeze({
    id: 'frost_crystal_mirror_hall',
    nameZh: '霜晶镜面回廊',
    nameEn: 'Frost-Crystal Mirror Hall',
    floorA: 0x6e7e8a,
    floorB: 0x586670,
    floorBorder: 0x8398a6,
    wallMain: 0x647480,
    wallAlt: 0x4e5c66,
    wallCutCap: 0x2a333a,
    pillarHex: 0xa6bac7,
    archKeystone: 0x8fa6b5,
    trimMetal: 0xbfd0db,
    leyLineHex: 0x67e8f9,
    leyLineEmissive: true,
    frostCrystalLattice: true,
    torchFlameHex: 0x38bdf8,
    brazierFlameHex: 0x67e8f9,
    brazierAccentFlameHex: 0x0ea5e9,
    brazierCoreHex: 0xf0f9ff,
    brazierEmberHex: 0x0284c7,
    brazierBowlHex: 0x94b8d0,
    brazierLightHex: 0x38bdf8,
    bossKeyLightHex: 0xdff6ff,
    rimLightHex: 0xa5f3fc,
    ambientTopKeyHex: 0x68a8d9,
    channelFluidHex: 0x38bdf8,
    channelCoreHex: 0xe0f2fe,
    channelEmissive: true,
    carpetMainHex: 0xc9d7e0,
    carpetDarkHex: 0x9db2c0,
    carpetTrimHex: 0x6f9bb5,
    carpetFringeHex: 0xdbe3e8,
    carpetEmissiveTrim: true,
    bannerMainHex: 0xcfdbe3,
    bannerDarkHex: 0x9fb2bf,
    bannerCrestHex: 0x5a7382,
    daisStoneHex: 0x63737d,
    daisVeinHex: 0xb6c8d4,
    daisStepHex: 0x445159,
    throneStoneHex: 0x586873,
    throneMarbleHex: 0x9bb0bd,
    throneVelvetHex: 0xc5d4de,
    throneEyeHex: 0x67e8f9,
    pillarStyle: 'translucent_frost_crystal',
    nicheStyle: 'frost_icicle_alcove',
    cornerAccentHex: 0xb8cad6,
    regionLootTag: 'frostridge_tundra',
  }),
  obsidian_cinder_sanctum: Object.freeze({
    id: 'obsidian_cinder_sanctum',
    nameZh: '黑曜裂冠圣殿',
    nameEn: 'Obsidian Cinder-Crown Sanctum',
    floorA: 0x241d30,
    floorB: 0x181322,
    floorBorder: 0x6b5878,
    wallMain: 0x302938,
    wallAlt: 0x211c27,
    wallCutCap: 0x110e15,
    pillarHex: 0x4a4054,
    archKeystone: 0x8b7b96,
    trimMetal: 0x9b8fa8,
    leyLineHex: 0xa855f7,
    leyLineEmissive: true,
    torchFlameHex: 0xa855f7,
    brazierFlameHex: 0xc084fc,
    brazierAccentFlameHex: 0x2dd4bf,
    brazierCoreHex: 0xf3e8ff,
    brazierEmberHex: 0x7e22ce,
    brazierBowlHex: 0x322845,
    brazierLightHex: 0xa855f7,
    bossKeyLightHex: 0xe9d5ff,
    rimLightHex: 0x2dd4bf,
    ambientTopKeyHex: 0x685296,
    channelFluidHex: 0x9333ea,
    channelCoreHex: 0xe879f9,
    channelEmissive: true,
    carpetMainHex: 0x42334d,
    carpetDarkHex: 0x2b2133,
    carpetTrimHex: 0x9e8ca8,
    carpetFringeHex: 0x665373,
    carpetEmissiveTrim: true,
    bannerMainHex: 0x3d2f47,
    bannerDarkHex: 0x271e2e,
    bannerCrestHex: 0x9e8ca8,
    daisStoneHex: 0x221d29,
    daisVeinHex: 0x5e4d6b,
    daisStepHex: 0x15111a,
    throneStoneHex: 0x1e1924,
    throneMarbleHex: 0xd6d3d1,
    throneVelvetHex: 0x4d3c59,
    throneEyeHex: 0xc084fc,
    boneReliefHex: 0xe7e5e4,
    pillarStyle: 'ossuary_bone_relief',
    nicheStyle: 'ossuary_skull_arch',
    cornerAccentHex: 0x3b1d5e,
    regionLootTag: 'abyss_cathedral',
  }),
  starlight_floating_cloister: Object.freeze({
    id: 'starlight_floating_cloister',
    nameZh: '星辉浮空回廊',
    nameEn: 'Starlight Floating Cloister',
    floorA: 0x7a8299,
    floorB: 0x626980,
    floorBorder: 0xa88f59,
    wallMain: 0x868fa6,
    wallAlt: 0x6c748a,
    wallCutCap: 0x313647,
    pillarHex: 0xb8c0d8,
    archKeystone: 0xb89e65,
    trimMetal: 0xa68c54,
    leyLineHex: 0xfde047,
    leyLineEmissive: true,
    torchFlameHex: 0x60a5fa,
    brazierFlameHex: 0x93c5fd,
    brazierAccentFlameHex: 0xfde047,
    brazierCoreHex: 0xffffff,
    brazierEmberHex: 0x2563eb,
    brazierBowlHex: 0xc89b3c,
    brazierLightHex: 0x60a5fa,
    bossKeyLightHex: 0xfff2ba,
    rimLightHex: 0xfde047,
    ambientTopKeyHex: 0x8da4d6,
    channelFluidHex: 0x38bdf8,
    channelCoreHex: 0xfef08a,
    channelEmissive: true,
    carpetMainHex: 0x465263,
    carpetDarkHex: 0x313a47,
    carpetTrimHex: 0xb89d64,
    carpetFringeHex: 0x947946,
    bannerMainHex: 0x465263,
    bannerDarkHex: 0x313a47,
    bannerCrestHex: 0xb89d64,
    daisStoneHex: 0x737b94,
    daisVeinHex: 0xe2e8f0,
    daisStepHex: 0x4b5266,
    throneStoneHex: 0x828ba3,
    throneMarbleHex: 0xe2e8f0,
    throneVelvetHex: 0x4c596b,
    throneEyeHex: 0xfde047,
    pillarStyle: 'astral_marble_gold',
    nicheStyle: 'astral_astrolabe_niche',
    cornerAccentHex: 0x64748b,
    regionLootTag: 'arcane',
  }),
  sunken_bell_aqueduct: Object.freeze({
    id: 'sunken_bell_aqueduct',
    nameZh: '沉钟水下暗渠',
    nameEn: 'Sunken-Bell Submerged Aqueduct',
    floorA: 0x27393c,
    floorB: 0x1b282b,
    floorBorder: 0x50756b,
    wallMain: 0x32474a,
    wallAlt: 0x233235,
    wallCutCap: 0x111a1c,
    pillarHex: 0x4d6669,
    archKeystone: 0xd6d3d1,
    trimMetal: 0x94a3b8,
    leyLineHex: 0x2dd4bf,
    leyLineEmissive: true,
    torchFlameHex: 0x2dd4bf,
    brazierFlameHex: 0x10b981,
    brazierAccentFlameHex: 0xa855f7,
    brazierCoreHex: 0xccfbf1,
    brazierEmberHex: 0x059669,
    brazierBowlHex: 0x3b4f4d,
    brazierLightHex: 0x2dd4bf,
    bossKeyLightHex: 0xa7f3d0,
    rimLightHex: 0xa855f7,
    ambientTopKeyHex: 0x467a78,
    channelFluidHex: 0x10b981,
    channelCoreHex: 0x5eead4,
    channelEmissive: true,
    carpetMainHex: 0x3d3547,
    carpetDarkHex: 0x282230,
    carpetTrimHex: 0x6a968c,
    carpetFringeHex: 0x574c63,
    carpetEmissiveTrim: true,
    bannerMainHex: 0x3a3245,
    bannerDarkHex: 0x251f2e,
    bannerCrestHex: 0x2dd4bf,
    daisStoneHex: 0x223235,
    daisVeinHex: 0xd6d3d1,
    daisStepHex: 0x141e20,
    throneStoneHex: 0x202e30,
    throneMarbleHex: 0xe2dfd7,
    throneVelvetHex: 0x453a52,
    throneEyeHex: 0x2dd4bf,
    boneReliefHex: 0xe2dfd7,
    pillarStyle: 'ossuary_bone_relief',
    nicheStyle: 'ossuary_skull_arch',
    cornerAccentHex: 0x1d4d44,
    regionLootTag: 'sunken_abbey',
  }),
  corsair_reef_sea_cavern: Object.freeze({
    id: 'corsair_reef_sea_cavern',
    nameZh: '海盗暗礁海蚀洞窟',
    nameEn: 'Corsair Reef Sea-Eroded Cavern',
    hostileFactionId: 'corsair_blackwake_armada',
    isGrimdarkHostileTheme: true,
    voidFogHex: 0x04090d,
    fogDensity: 0.0112,
    hemiSkyHex: 0x1d3540,
    hemiGroundHex: 0x0a1114,
    hemiIntensity: 0.46,
    floorA: 0x16232b,
    floorB: 0x0e171d,
    floorBorder: 0x3b6e6a,
    wallMain: 0x1c2c36,
    wallAlt: 0x111b22,
    wallCutCap: 0x070d11,
    pillarHex: 0x2a3f4a,
    archKeystone: 0x5c8c86,
    trimMetal: 0x6b8288,
    leyLineHex: 0x14b8a6,
    leyLineEmissive: true,
    torchFlameHex: 0x14b8a6,
    brazierFlameHex: 0x2dd4bf,
    brazierAccentFlameHex: 0x0284c7,
    brazierCoreHex: 0xccfbf1,
    brazierEmberHex: 0x0f766e,
    brazierBowlHex: 0x263538,
    brazierLightHex: 0x14b8a6,
    bossKeyLightHex: 0x99f6e4,
    rimLightHex: 0x38bdf8,
    ambientTopKeyHex: 0x24424f,
    channelFluidHex: 0x0f766e,
    channelCoreHex: 0x5eead4,
    channelEmissive: true,
    carpetMainHex: 0x162e38,
    carpetDarkHex: 0x0b1920,
    carpetTrimHex: 0x588f88,
    carpetFringeHex: 0x3e6273,
    carpetEmissiveTrim: true,
    bannerMainHex: 0x111c24,
    bannerDarkHex: 0x080e13,
    bannerCrestHex: 0x67948e,
    daisStoneHex: 0x132026,
    daisVeinHex: 0x115e59,
    daisStepHex: 0x0a1216,
    throneStoneHex: 0x111b21,
    throneMarbleHex: 0x38505c,
    throneVelvetHex: 0x0f3f4a,
    throneEyeHex: 0x2dd4bf,
    pillarStyle: 'ancient_fluted_stone',
    nicheStyle: 'gothic_heraldic',
    cornerAccentHex: 0x0f3d3e,
    regionLootTag: 'sunken_abbey',
  }),
  volcanic_obsidian_crucible_abyss: Object.freeze({
    id: 'volcanic_obsidian_crucible_abyss',
    nameZh: '活火山黑曜熔炉深渊',
    nameEn: 'Volcanic Obsidian Crucible Abyss',
    hostileFactionId: 'cinder_obsidian_cult',
    isGrimdarkHostileTheme: true,
    voidFogHex: 0x0a0405,
    fogDensity: 0.0108,
    hemiSkyHex: 0x3d1814,
    hemiGroundHex: 0x170705,
    hemiIntensity: 0.44,
    floorA: 0x161012,
    floorB: 0x0c090a,
    floorBorder: 0x7d4238,
    wallMain: 0x1f1517,
    wallAlt: 0x120c0d,
    wallCutCap: 0x070405,
    pillarHex: 0x2e1c1e,
    archKeystone: 0x8f4e3c,
    trimMetal: 0x875838,
    leyLineHex: 0xff2a00,
    leyLineEmissive: true,
    forgeMoltenGrooves: true,
    torchFlameHex: 0xff3300,
    brazierFlameHex: 0xff5900,
    brazierAccentFlameHex: 0xdc2626,
    brazierCoreHex: 0xfef08a,
    brazierEmberHex: 0xb91c1c,
    brazierBowlHex: 0x211414,
    brazierLightHex: 0xff3b00,
    bossKeyLightHex: 0xff944d,
    rimLightHex: 0xff2a00,
    ambientTopKeyHex: 0x5c2018,
    channelFluidHex: 0xff2600,
    channelCoreHex: 0xfde047,
    channelEmissive: true,
    carpetMainHex: 0x2b0d10,
    carpetDarkHex: 0x170608,
    carpetTrimHex: 0xb5533c,
    carpetFringeHex: 0x9e5638,
    carpetEmissiveTrim: true,
    bannerMainHex: 0x290b0e,
    bannerDarkHex: 0x140406,
    bannerCrestHex: 0xa64e38,
    daisStoneHex: 0x140d0e,
    daisVeinHex: 0x6e3a32,
    daisStepHex: 0x0a0607,
    throneStoneHex: 0x140c0d,
    throneMarbleHex: 0x2e1b1d,
    throneVelvetHex: 0x663630,
    throneEyeHex: 0xff2a00,
    pillarStyle: 'dwarven_forge_iron',
    nicheStyle: 'dwarven_lava_grate',
    cornerAccentHex: 0x451210,
    regionLootTag: 'copper_anvil',
  }),
  frostbone_glacial_behemoth_lair: Object.freeze({
    id: 'frostbone_glacial_behemoth_lair',
    nameZh: '霜骸冰川巨兽巢窟',
    nameEn: 'Frostbone Glacial Behemoth Lair',
    hostileFactionId: 'frostbone_behemoth_horde',
    isGrimdarkHostileTheme: true,
    voidFogHex: 0x050b13,
    fogDensity: 0.0105,
    hemiSkyHex: 0x22384f,
    hemiGroundHex: 0x0b131c,
    hemiIntensity: 0.47,
    floorA: 0x1a2634,
    floorB: 0x111a24,
    floorBorder: 0x688391,
    wallMain: 0x213142,
    wallAlt: 0x141f2b,
    wallCutCap: 0x080e14,
    pillarHex: 0x476885,
    archKeystone: 0x86a0ad,
    trimMetal: 0xcbd5e1,
    leyLineHex: 0x22d3ee,
    leyLineEmissive: true,
    frostCrystalLattice: true,
    torchFlameHex: 0x22d3ee,
    brazierFlameHex: 0x67e8f9,
    brazierAccentFlameHex: 0x0284c7,
    brazierCoreHex: 0xf0f9ff,
    brazierEmberHex: 0x0369a1,
    brazierBowlHex: 0x2c3f52,
    brazierLightHex: 0x22d3ee,
    bossKeyLightHex: 0xcffafe,
    rimLightHex: 0x7dd3fc,
    ambientTopKeyHex: 0x2b4966,
    channelFluidHex: 0x0891b2,
    channelCoreHex: 0xa5f3fc,
    channelEmissive: true,
    carpetMainHex: 0x1b2d42,
    carpetDarkHex: 0x101c2b,
    carpetTrimHex: 0x6897b0,
    carpetFringeHex: 0xb2c3cf,
    carpetEmissiveTrim: true,
    bannerMainHex: 0x17283b,
    bannerDarkHex: 0x0d1724,
    bannerCrestHex: 0x7a9bab,
    daisStoneHex: 0x182533,
    daisVeinHex: 0x728c99,
    daisStepHex: 0x0e1620,
    throneStoneHex: 0x1a2838,
    throneMarbleHex: 0xdbe4eb,
    throneVelvetHex: 0x1e3a5f,
    throneEyeHex: 0x22d3ee,
    boneReliefHex: 0xdbe4eb,
    pillarStyle: 'translucent_frost_crystal',
    nicheStyle: 'frost_icicle_alcove',
    cornerAccentHex: 0x1e3a52,
    regionLootTag: 'frostridge_tundra',
  }),
  undead_sunken_bell_ossuary: Object.freeze({
    id: 'undead_sunken_bell_ossuary',
    nameZh: '亡灵沉钟尸骨圣堂',
    nameEn: 'Undead Sunken-Bell Ossuary Sanctum',
    hostileFactionId: 'sunken_bell_undead_choir',
    isGrimdarkHostileTheme: true,
    voidFogHex: 0x040807,
    fogDensity: 0.0115,
    hemiSkyHex: 0x1f332c,
    hemiGroundHex: 0x0c0a12,
    hemiIntensity: 0.44,
    floorA: 0x161c1a,
    floorB: 0x0e1312,
    floorBorder: 0x457866,
    wallMain: 0x1f2724,
    wallAlt: 0x131816,
    wallCutCap: 0x070a09,
    pillarHex: 0x34403c,
    archKeystone: 0xd6d3c9,
    trimMetal: 0x64786e,
    leyLineHex: 0x22c55e,
    leyLineEmissive: true,
    torchFlameHex: 0x22c55e,
    brazierFlameHex: 0x4ade80,
    brazierAccentFlameHex: 0x9333ea,
    brazierCoreHex: 0xdcfce7,
    brazierEmberHex: 0x047857,
    brazierBowlHex: 0x252e2b,
    brazierLightHex: 0x10b981,
    bossKeyLightHex: 0x86efac,
    rimLightHex: 0xa855f7,
    ambientTopKeyHex: 0x264037,
    channelFluidHex: 0x059669,
    channelCoreHex: 0x6ee7b7,
    channelEmissive: true,
    carpetMainHex: 0x2a2233,
    carpetDarkHex: 0x191421,
    carpetTrimHex: 0x56876c,
    carpetFringeHex: 0x5d486e,
    carpetEmissiveTrim: true,
    bannerMainHex: 0x241d2e,
    bannerDarkHex: 0x14101c,
    bannerCrestHex: 0x629677,
    daisStoneHex: 0x151b19,
    daisVeinHex: 0xcbc7bc,
    daisStepHex: 0x0b0f0e,
    throneStoneHex: 0x141918,
    throneMarbleHex: 0xd8d3c8,
    throneVelvetHex: 0x3f304d,
    throneEyeHex: 0x22c55e,
    boneReliefHex: 0xd8d3c8,
    pillarStyle: 'ossuary_bone_relief',
    nicheStyle: 'ossuary_skull_arch',
    cornerAccentHex: 0x13382c,
    regionLootTag: 'abyss_cathedral',
  }),
  ironjaw_bloodslag_quarry_pit: Object.freeze({
    id: 'ironjaw_bloodslag_quarry_pit',
    nameZh: '铁颚兽人血渣黑牢矿坑',
    nameEn: 'Ironjaw Orc Bloodslag Quarry Dungeon',
    hostileFactionId: 'ironjaw_orc_marauders',
    isGrimdarkHostileTheme: true,
    voidFogHex: 0x090605,
    fogDensity: 0.0109,
    hemiSkyHex: 0x3b261d,
    hemiGroundHex: 0x140c09,
    hemiIntensity: 0.46,
    floorA: 0x211b17,
    floorB: 0x15110e,
    floorBorder: 0x784339,
    wallMain: 0x2b221d,
    wallAlt: 0x1a1411,
    wallCutCap: 0x0b0807,
    pillarHex: 0x3d2f28,
    archKeystone: 0x946a42,
    trimMetal: 0x7c5338,
    leyLineHex: 0xe11d48,
    leyLineEmissive: true,
    torchFlameHex: 0xf97316,
    brazierFlameHex: 0xff6b1a,
    brazierAccentFlameHex: 0xe11d48,
    brazierCoreHex: 0xfef3c7,
    brazierEmberHex: 0x991b1b,
    brazierBowlHex: 0x291f1a,
    brazierLightHex: 0xf97316,
    bossKeyLightHex: 0xfdba74,
    rimLightHex: 0xe11d48,
    ambientTopKeyHex: 0x543322,
    channelFluidHex: 0x991b1b,
    channelCoreHex: 0xf97316,
    channelEmissive: true,
    carpetMainHex: 0x381214,
    carpetDarkHex: 0x21090a,
    carpetTrimHex: 0x966e46,
    carpetFringeHex: 0x6e3c33,
    carpetEmissiveTrim: false,
    bannerMainHex: 0x451215,
    bannerDarkHex: 0x26080a,
    bannerCrestHex: 0xf59e0b,
    daisStoneHex: 0x1c1613,
    daisVeinHex: 0x7f1d1d,
    daisStepHex: 0x100c0a,
    throneStoneHex: 0x1c1512,
    throneMarbleHex: 0x44352d,
    throneVelvetHex: 0x7f1d1d,
    throneEyeHex: 0xe11d48,
    pillarStyle: 'dwarven_forge_iron',
    nicheStyle: 'dwarven_lava_grate',
    cornerAccentHex: 0x3d1c14,
    regionLootTag: 'mill_gorge',
  }),
});

export const LABYRINTH_HOSTILE_FACTION_ECOLOGIES = Object.freeze({
  corsair_blackwake_armada: Object.freeze({
    id: 'corsair_blackwake_armada',
    nameZh: '黑帆暗礁海盗舰团',
    nameEn: 'Blackwake Reef Corsair Armada',
    primaryThemeId: 'corsair_reef_sea_cavern',
    secondaryThemeId: 'sunken_bell_aqueduct',
    preferredTopologies: Object.freeze(['branching_cavernous_vein', 'spiral_descent_chasm']),
    terrainDomainZh: '南部暗礁海岸与海蚀溶洞私港',
    grimAtmosphereProfile: Object.freeze({
      moodId: 'brine_abyss_cold_phosphor',
      moodNameZh: '咸腥黑潮与幽青磷火压抑溶洞',
      voidFogHex: 0x04090d,
      fogDensity: 0.0112,
      hemiSkyHex: 0x1d3540,
      hemiGroundHex: 0x0a1114,
      hemiIntensity: 0.46,
      coldFireHex: 0x14b8a6,
      chiaroscuroContrastRatio: 8.4,
    }),
  }),
  cinder_obsidian_cult: Object.freeze({
    id: 'cinder_obsidian_cult',
    nameZh: '裂冠火山黑曜血祭教团',
    nameEn: 'Cinder-Crown Volcanic Obsidian Cult',
    primaryThemeId: 'volcanic_obsidian_crucible_abyss',
    secondaryThemeId: 'obsidian_cinder_sanctum',
    preferredTopologies: Object.freeze(['spiral_descent_chasm', 'cathedral_processional']),
    terrainDomainZh: '活火山破火山口与黑曜玄武熔渊',
    grimAtmosphereProfile: Object.freeze({
      moodId: 'volcanic_soot_molten_glare',
      moodNameZh: '黑曜灰烬暗幕与刺目血色熔岩强反差',
      voidFogHex: 0x0a0405,
      fogDensity: 0.0108,
      hemiSkyHex: 0x3d1814,
      hemiGroundHex: 0x170705,
      hemiIntensity: 0.44,
      moltenAccentHex: 0xff2a00,
      chiaroscuroContrastRatio: 9.1,
    }),
  }),
  frostbone_behemoth_horde: Object.freeze({
    id: 'frostbone_behemoth_horde',
    nameZh: '霜骸冰川巨兽魔群',
    nameEn: 'Frostbone Glacial Behemoth Horde',
    primaryThemeId: 'frostbone_glacial_behemoth_lair',
    secondaryThemeId: 'frost_crystal_mirror_hall',
    preferredTopologies: Object.freeze(['spiral_descent_chasm', 'branching_cavernous_vein']),
    terrainDomainZh: '北境极寒冰川裂隙与猛犸骸骨冻窟',
    grimAtmosphereProfile: Object.freeze({
      moodId: 'permafrost_bone_cold_flame',
      moodNameZh: '幽暗永冻玄冰与惨白兽骸冷火',
      voidFogHex: 0x050b13,
      fogDensity: 0.0105,
      hemiSkyHex: 0x22384f,
      hemiGroundHex: 0x0b131c,
      hemiIntensity: 0.47,
      coldFireHex: 0x22d3ee,
      chiaroscuroContrastRatio: 8.2,
    }),
  }),
  sunken_bell_undead_choir: Object.freeze({
    id: 'sunken_bell_undead_choir',
    nameZh: '亡灵黑沼沉钟尸骨教团',
    nameEn: 'Sunken-Bell Undead Ossuary Choir',
    primaryThemeId: 'undead_sunken_bell_ossuary',
    secondaryThemeId: 'obsidian_cinder_sanctum',
    preferredTopologies: Object.freeze(['cathedral_processional', 'citadel_courtyard_wing']),
    terrainDomainZh: '黑沼枯林古墓群与沉水尸骨回廊',
    grimAtmosphereProfile: Object.freeze({
      moodId: 'necro_ossuary_soulfire_gloom',
      moodNameZh: '阴湿骸骨礼拜堂与幽绿冥火死寂暗影',
      voidFogHex: 0x040807,
      fogDensity: 0.0115,
      hemiSkyHex: 0x1f332c,
      hemiGroundHex: 0x0c0a12,
      hemiIntensity: 0.44,
      coldFireHex: 0x22c55e,
      chiaroscuroContrastRatio: 8.8,
    }),
  }),
  ironjaw_orc_marauders: Object.freeze({
    id: 'ironjaw_orc_marauders',
    nameZh: '铁颚兽人劫掠军团',
    nameEn: 'Ironjaw Orc Marauder Legion',
    primaryThemeId: 'ironjaw_bloodslag_quarry_pit',
    secondaryThemeId: 'copper_anvil_lava_forge',
    preferredTopologies: Object.freeze(['citadel_courtyard_wing', 'branching_cavernous_vein']),
    terrainDomainZh: '废弃深坑采石场与铁链囚笼黑牢',
    grimAtmosphereProfile: Object.freeze({
      moodId: 'slag_iron_blood_ember',
      moodNameZh: '焦黑矿渣铁笼与暗红血烬火把暗影',
      voidFogHex: 0x090605,
      fogDensity: 0.0109,
      hemiSkyHex: 0x3b261d,
      hemiGroundHex: 0x140c09,
      hemiIntensity: 0.46,
      moltenAccentHex: 0xe11d48,
      chiaroscuroContrastRatio: 8.3,
    }),
  }),
});

export const LABYRINTH_ROOM_TYPES = Object.freeze({
  ENTRANCE_PORTAL: 'entrance_portal',
  SAFE_HAVEN: 'safe_haven',
  TRAP_GAUNTLET: 'trap_gauntlet',
  TREASURE_VAULT: 'treasure_vault',
  ANTI_CRYSTAL_MONSTER_HOUSE: 'anti_crystal_monster_house',
  RUNE_PUZZLE_CHAMBER: 'rune_puzzle_chamber',
  ELITE_MINIBOSS_ARENA: 'elite_miniboss_arena',
  FLOOR_BOSS_THRONE: 'floor_boss_throne',
});

export const LABYRINTH_ROOM_SPECS = Object.freeze({
  entrance_portal: Object.freeze({
    type: 'entrance_portal',
    nameZh: '深井安全门廊',
    icon: V10_ICON_KEYS.BOOT,
    blocksHostiles: true,
    safeZoneFacilities: Object.freeze(['safe_vestibule', 'elevator_anchor']),
    description: '设有铁索升降梯锚点与纪年石碑的深井安全门廊，可随时乘升降梯返回地表或退回上一深井层。',
  }),
  safe_haven: Object.freeze({
    type: 'safe_haven',
    nameZh: '层间安全休整点',
    icon: V10_ICON_KEYS.HEAL,
    blocksHostiles: true,
    safeZoneFacilities: Object.freeze(['campfire_supply', 'elevator_anchor', 'safe_vestibule']),
    description: '旧石拱门廊庇护的层间安全休整点，设有篝火铁锅补给灶、治愈泉眼与升降梯中继锚点，魔物无法踏入。',
  }),
  trap_gauntlet: Object.freeze({
    type: 'trap_gauntlet',
    nameZh: '致命机关陷阱房',
    icon: V10_ICON_KEYS.SKULL,
    blocksHostiles: false,
    description: '密布3D摆锤断头巨斧、周期性翻转尖刺板、吐火龙首壁雕、毒箭踏板与奥术射线栅栏的试炼甬道。',
  }),
  treasure_vault: Object.freeze({
    type: 'treasure_vault',
    nameZh: '黄金宝藏秘库',
    icon: V10_ICON_KEYS.CROWN,
    blocksHostiles: false,
    description: `堆满古金币与${resolveTerm('material.veinsilver')}宝箱的藏宝室，但务必当心潜伏在金堆中伪装成宝箱的寄居蟹宝箱怪。`,
  }),
  anti_crystal_monster_house: Object.freeze({
    type: 'anti_crystal_monster_house',
    nameZh: '反魔法水晶伏击怪物房',
    icon: V10_ICON_KEYS.ELDRITCH,
    blocksHostiles: false,
    description: '中央矗立紫红反转移水晶柱的死亡陷阱房，踏入瞬间四面铁栅门落下并涌出精锐怪物潮，击破必得高阶圣遗物。',
  }),
  rune_puzzle_chamber: Object.freeze({
    type: 'rune_puzzle_chamber',
    nameZh: '符文星轨折射解谜房',
    icon: V10_ICON_KEYS.SCROLL,
    blocksHostiles: false,
    description: '设有旋转星象符文柱与光线折射水晶棱镜的奥术密室，导通共鸣光束即可开启隐藏暗门。',
  }),
  elite_miniboss_arena: Object.freeze({
    type: 'elite_miniboss_arena',
    nameZh: '中层精英守卫厅',
    icon: V10_ICON_KEYS.SWORD,
    blocksHostiles: false,
    description: '由高机动或重装副官级Boss镇守的角斗中庭，击破守卫可获取王座门厅圣印增益。',
  }),
  floor_boss_throne: Object.freeze({
    type: 'floor_boss_throne',
    nameZh: '阶层守关Boss宏伟王座厅',
    icon: V10_ICON_KEYS.CROWN,
    blocksHostiles: false,
    description: '紧闭双扇青铜浮雕巨门的穹顶王座决战殿堂；推开巨门瞬间两侧八座青铜火盆依序燃起圣火，唤醒阶层主宰！',
  }),
});

/* ============================================================================
 * 3. All 18 Distinct Small / Medium / Large Labyrinth Bosses
 *    (`LABYRINTH_BOSS_CATALOG` + Cached Multi-Part 3D Micro-Voxel Sculptor)
 * ========================================================================== */

export const SAO_HP_BAR_PALETTE = Object.freeze([
  '#22c55e', // Bar 1 (Final bar -> turns crimson below 50%)
  '#38bdf8', // Bar 2 (Cyan)
  '#f59e0b', // Bar 3 (Amber Gold)
  '#a855f7', // Bar 4 ( Royal Violet)
  '#f43f5e', // Bar 5 (Top Mythic Rose)
]);

const _CANONICAL_LABYRINTH_BOSS_CATALOG = Object.freeze({
  // ==================== A. 6 Small High-Mobility Bosses (scale: 1.05 ~ 1.28) ====================
  boss_sm_shadow_kobold_fang: Object.freeze({
    id: 'boss_sm_shadow_kobold_fang',
    nameZh: '暗影双刃狗头人刺客王·夜牙',
    nameEn: 'Nightfang, Shadow Kobold Assassin King',
    titleZh: '暗影残像·双反曲之牙',
    sizeTier: 'small',
    scale: 1.12,
    bodyScaleTier: 'duelist',
    bossRadius: 1.18,
    bossHeight: 4.33,
    hpBars: 2,
    baseMaxHp: 110,
    maxPoise: 75,
    ac: 15,
    weaknesses: Object.freeze(['Radiant', 'Lightning']),
    resistances: Object.freeze(['Poison', 'Necrotic']),
    preferredThemes: Object.freeze(['mossy_ancient_stone', 'obsidian_cinder_sanctum']),
    monsterRaceTag: 'goblin',
    combatStyle: 'dual_assassin',
    signatureSkills: Object.freeze([
      { id: 'crimson_cross_fang', nameZh: '绯影十字双连牙', hits: 2, damageType: 'Slashing' },
      { id: 'shadowstep_throat_rend', nameZh: '踏影瞬步割喉', hits: 3, damageType: 'Piercing' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：绯红残影四重奏',
      weaponSwapDesc: '双反曲短刀燃起暗紫血焰，背后浮现两道悬浮绯红残影幻刃协力追击',
      bonusAttacks: 1,
      damageMultiplier: 1.28,
      auraHex: 0xf43f5e,
    }),
  }),

  boss_sm_clockwork_valkyrie: Object.freeze({
    id: 'boss_sm_clockwork_valkyrie',
    nameZh: '青纹银发条剑姬',
    nameEn: 'Astraea, Veinsilver Clockwork Valkyrie',
    titleZh: '黄金齿轮刺剑傀儡',
    sizeTier: 'small',
    scale: 1.18,
    bodyScaleTier: 'duelist',
    bossRadius: 1.45,
    bossHeight: 4.56,
    hpBars: 3,
    baseMaxHp: 135,
    maxPoise: 85,
    ac: 16,
    weaknesses: Object.freeze(['Lightning', 'Thunder']),
    resistances: Object.freeze(['Poison', 'Psychic']),
    preferredThemes: Object.freeze(['starlight_floating_cloister', 'copper_anvil_lava_forge']),
    monsterRaceTag: 'heavy_golem',
    combatStyle: 'rapier_flurry',
    signatureSkills: Object.freeze([
      { id: 'quadruple_pain_thrust', nameZh: '发条四重星突', hits: 4, damageType: 'Piercing' },
      { id: 'mainspring_riposte', nameZh: '青纹银格挡反击', hits: 2, damageType: 'Slashing' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '超载发条光翼态',
      weaponSwapDesc: '背部主发条高速旋鸣，展开一对璀璨金青色机械光羽翼，刺剑延伸高频光刃',
      bonusAttacks: 2,
      damageMultiplier: 1.3,
      auraHex: 0x38bdf8,
    }),
  }),

  boss_sm_crimson_vampire_duelist: Object.freeze({
    id: 'boss_sm_crimson_vampire_duelist',
    nameZh: '猩红血族决斗伯爵·瓦伦丁',
    nameEn: 'Count Valentine, Crimson Vampire Duelist',
    titleZh: '高领血裔·蔷薇刺剑客',
    sizeTier: 'small',
    scale: 1.24,
    bodyScaleTier: 'duelist',
    bossRadius: 1.35,
    bossHeight: 4.58,
    hpBars: 3,
    baseMaxHp: 145,
    maxPoise: 80,
    ac: 16,
    weaknesses: Object.freeze(['Radiant', 'Fire']),
    resistances: Object.freeze(['Necrotic', 'Cold']),
    preferredThemes: Object.freeze(['obsidian_cinder_sanctum', 'sunken_bell_aqueduct']),
    monsterRaceTag: 'undead',
    combatStyle: 'rapier_flurry',
    signatureSkills: Object.freeze([
      { id: 'crimson_rose_epee', nameZh: '血蔷薇五连刺', hits: 5, damageType: 'Piercing' },
      { id: 'sanguine_siphon_waltz', nameZh: '鲜血汲取圆舞曲', hits: 2, damageType: 'Necrotic' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：真祖蝠翼·猩红血剑解放',
      weaponSwapDesc: '高领黑红披风化作巨大猩红魔蝠双翼，刺剑化为汲血魔枪',
      bonusAttacks: 1,
      damageMultiplier: 1.32,
      auraHex: 0xe11d48,
    }),
  }),

  boss_sm_lich_archmage: Object.freeze({
    id: 'boss_sm_lich_archmage',
    nameZh: '幻影巫妖魔导师·莫德凯',
    nameEn: 'Mordecai, Phantom Lich Archmage',
    titleZh: '悬浮魂冠·冥府咏唱者',
    sizeTier: 'small',
    scale: 1.25,
    bodyScaleTier: 'duelist',
    bossRadius: 1.42,
    bossHeight: 4.88,
    hpBars: 3,
    baseMaxHp: 130,
    maxPoise: 70,
    ac: 15,
    weaknesses: Object.freeze(['Radiant', 'Bludgeoning']),
    resistances: Object.freeze(['Necrotic', 'Cold', 'Poison']),
    preferredThemes: Object.freeze(['sunken_bell_aqueduct', 'starlight_floating_cloister']),
    monsterRaceTag: 'undead',
    combatStyle: 'arcane_caster',
    signatureSkills: Object.freeze([
      { id: 'soulfire_meteor_salvo', nameZh: '冥魂星陨齐射', hits: 3, damageType: 'Necrotic' },
      { id: 'arcane_prism_cage', nameZh: '晶球虚空爆裂', hits: 1, damageType: 'Force' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：命匣四魂颅环绕',
      weaponSwapDesc: '悬浮魂火骷髅皇冠分裂出四颗环绕周身高速旋转的苍青魂火骷髅法球',
      bonusAttacks: 1,
      damageMultiplier: 1.35,
      auraHex: 0x2dd4bf,
    }),
  }),

  boss_sm_myconid_plague_lord: Object.freeze({
    id: 'boss_sm_myconid_plague_lord',
    nameZh: '剧毒紫晶蕈人祭司长·孢冕',
    nameEn: 'Sporecrown, Amethyst Myconid Plague Lord',
    titleZh: '荧光巨伞·蚀骨紫孢',
    sizeTier: 'small',
    scale: 1.28,
    bodyScaleTier: 'duelist',
    bossRadius: 1.34,
    bossHeight: 5.05,
    hpBars: 2,
    baseMaxHp: 128,
    maxPoise: 85,
    ac: 14,
    weaknesses: Object.freeze(['Fire', 'Slashing']),
    resistances: Object.freeze(['Poison', 'Acid']),
    preferredThemes: Object.freeze(['mossy_ancient_stone', 'sunken_bell_aqueduct']),
    monsterRaceTag: 'plant_myconid',
    combatStyle: 'fungal_caster',
    signatureSkills: Object.freeze([
      { id: 'amethyst_spore_nova', nameZh: '紫晶毒孢新星', hits: 2, damageType: 'Poison' },
      { id: 'corrosive_mycelium_lash', nameZh: '蚀甲菌丝鞭笞', hits: 2, damageType: 'Acid' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：狂咲紫晶毒雾环',
      weaponSwapDesc: '巨伞菌冠迸发双层发光紫晶孢子星环，孢子杖持续喷涌剧毒荧光云',
      bonusAttacks: 1,
      damageMultiplier: 1.26,
      auraHex: 0xc084fc,
    }),
  }),

  boss_sm_frost_goblin_king: Object.freeze({
    id: 'boss_sm_frost_goblin_king',
    nameZh: '霜刃哥布林游侠王·雪牙',
    nameEn: 'Snowfang, Frostblade Goblin Ranger King',
    titleZh: '白狼披肩·极寒连珠箭',
    sizeTier: 'small',
    scale: 1.06,
    bodyScaleTier: 'duelist',
    bossRadius: 1.11,
    bossHeight: 4.23,
    hpBars: 2,
    baseMaxHp: 105,
    maxPoise: 70,
    ac: 15,
    weaknesses: Object.freeze(['Fire', 'Thunder']),
    resistances: Object.freeze(['Cold']),
    preferredThemes: Object.freeze(['frost_crystal_mirror_hall', 'mossy_ancient_stone']),
    monsterRaceTag: 'frost_troll',
    combatStyle: 'archer_ranger',
    signatureSkills: Object.freeze([
      { id: 'glacial_triple_volley', nameZh: '冰晶三连贯云箭', hits: 3, damageType: 'Cold' },
      { id: 'white_wolf_frost_trap', nameZh: '白狼霜咬跳射', hits: 2, damageType: 'Piercing' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：暴风雪冰岚弓弦',
      weaponSwapDesc: '冰晶长弓展开极寒冰翼弓臂，箭矢附带冻结破甲寒流',
      bonusAttacks: 1,
      damageMultiplier: 1.25,
      auraHex: 0x38bdf8,
    }),
  }),

  // ==================== B. 6 Medium Tactical Oppression Bosses (scale: 1.45 ~ 1.78) ====================
  boss_bellback: Object.freeze({
    id: 'boss_bellback',
    i18nKey: 'boss.bellback',
    deepwellFloor: 1,
    nameZh: resolveTerm('boss.bellback', 'zh-CN'),
    nameEn: resolveTerm('boss.bellback', 'en-US'),
    titleZh: '旧钟楼岩鬃领主',
    habitatZh: '深井一层旧钟楼塌陷回廊',
    ecologyZh:
      '栖息在深井一层旧钟楼塌陷回廊的巨型岩鬃野猪领主，厚重肩背嵌着半口生锈开裂的青铜古钟与石砌残拱，冲锋时铜钟嗡鸣震落顶棚碎石。',
    voxelAnatomyParts: Object.freeze([
      'rock_bristle_boar_torso',
      'cracked_bronze_half_bell',
      'collapsed_stone_arch_back',
      'plow_tusk_boar_skull',
      'heavy_cloven_hooves',
    ]),
    sizeTier: 'medium',
    scale: 1.68,
    bodyScaleTier: 'large_elite',
    bossRadius: 2.38,
    bossHeight: 4.92,
    hpBars: 4,
    baseMaxHp: 255,
    maxPoise: 145,
    ac: 17,
    weaknesses: Object.freeze(['Lightning', 'Thunder']),
    resistances: Object.freeze(['Slashing', 'Piercing']),
    preferredThemes: Object.freeze(['mossy_ancient_stone', 'sunken_bell_aqueduct']),
    monsterRaceTag: 'deepwell_ecological_beast',
    combatStyle: 'bellback_boar_stampede',
    signatureSkills: Object.freeze([
      Object.freeze({
        id: 'heavy_hoof_plow_charge',
        nameZh: '重蹄犁地冲撞',
        hits: 1,
        damageType: 'Bludgeoning',
        mechanicKind: 'linear_barrier_break_charge',
        breaksObstacles: true,
        knockbackM: 4.5,
        descZh: '低头扬起花岗岩巨獠沿直线狂奔犁地，撞碎沿途残破石障与木栅并将命中目标猛烈击退。',
      }),
      Object.freeze({
        id: 'cracked_bell_concussion',
        nameZh: '裂钟震鸣',
        hits: 1,
        damageType: 'Thunder',
        mechanicKind: 'aoe_sonic_con_save_and_ceiling_rubble',
        saveAbility: 'CON',
        saveDC: 13,
        onFailCondition: 'concussed_stagger',
        spawnsCeilingRubbleCoverCount: 2,
        descZh: '猛抖肩背半口裂纹青铜古钟发出低频嗡鸣，迫使周围冒险者进行体质豁免并震落回廊顶棚碎石形成掩体。',
      }),
      Object.freeze({
        id: 'brood_guard_stampede',
        nameZh: '护崽狂奔',
        hits: 2,
        damageType: 'Bludgeoning',
        mechanicKind: 'half_hp_frenzy_haste',
        triggerHpRatio: 0.5,
        speedMultiplier: 1.35,
        descZh: '生命降至半数以下时进入裂钟护崽狂奔态，古钟裂缝迸发共振铜音，冲锋速度与践踏频次大幅攀升。',
      }),
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      supportsHalfHpPreview: true,
      nameZh: '护崽狂奔震钟态',
      weaponSwapDesc: '钟背猪背脊岩鬃竖立，嵌背裂纹青铜古钟高频嗡鸣震落顶棚碎石，四蹄踏地进入狂奔加速态！',
      bonusAttacks: 1,
      speedMultiplier: 1.35,
      damageMultiplier: 1.38,
      auraHex: 0xd97706,
    }),
  }),

  boss_md_twin_headed_ogre: Object.freeze({
    id: 'boss_md_twin_headed_ogre',
    nameZh: '双头熔岩食人魔战锤督军·戈尔玛格',
    nameEn: 'Gormag, Twin-Headed Magma Ogre Warlord',
    titleZh: '怒吼与咏唱·双首熔锤',
    sizeTier: 'medium',
    scale: 1.78,
    bodyScaleTier: 'large_elite',
    bossRadius: 2.35,
    bossHeight: 7.18,
    hpBars: 4,
    baseMaxHp: 270,
    maxPoise: 155,
    ac: 16,
    weaknesses: Object.freeze(['Cold', 'Psychic']),
    resistances: Object.freeze(['Fire', 'Bludgeoning']),
    preferredThemes: Object.freeze(['copper_anvil_lava_forge', 'obsidian_cinder_sanctum']),
    monsterRaceTag: 'heavy_golem',
    combatStyle: 'heavy_smash',
    signatureSkills: Object.freeze([
      { id: 'molten_maul_earthshatter', nameZh: '熔岩巨锤裂地轰', hits: 1, damageType: 'Bludgeoning' },
      { id: 'twin_head_pyro_chant', nameZh: '右首瞬发火球连咏', hits: 2, damageType: 'Fire' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：双首同调·火山喷发战锤',
      weaponSwapDesc: '怒吼首与咏唱首同时燃起赤金熔火冠角，巨锤裂开涌出白热岩浆火柱',
      bonusAttacks: 1,
      damageMultiplier: 1.35,
      auraHex: 0xff5917,
    }),
  }),

  boss_md_six_armed_guardian: Object.freeze({
    id: 'boss_md_six_armed_guardian',
    nameZh: '六臂青铜剑圣构装体·阿修罗像',
    nameEn: 'Asura-Frame, Six-Armed Bronze Sword Saint',
    titleZh: '六道金刃·旋风圆盾阵',
    sizeTier: 'medium',
    scale: 1.70,
    bodyScaleTier: 'large_elite',
    bossRadius: 2.00,
    bossHeight: 6.78,
    hpBars: 4,
    baseMaxHp: 255,
    maxPoise: 160,
    ac: 18,
    weaknesses: Object.freeze(['Thunder', 'Lightning']),
    resistances: Object.freeze(['Piercing', 'Poison', 'Psychic']),
    preferredThemes: Object.freeze(['starlight_floating_cloister', 'copper_anvil_lava_forge']),
    monsterRaceTag: 'heavy_golem',
    combatStyle: 'six_arm_whirlwind',
    signatureSkills: Object.freeze([
      { id: 'sixfold_golden_lotus_slash', nameZh: '六臂金莲旋风斩', hits: 6, damageType: 'Slashing' },
      { id: 'twin_aegis_counter_wall', nameZh: '双圆盾绝对格挡阵', hits: 2, damageType: 'Bludgeoning' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：六臂合流·日曜剑刃风暴',
      weaponSwapDesc: '六条独立机械青铜手臂全速轮转，四柄金剑燃起太阳圣焰',
      bonusAttacks: 2,
      damageMultiplier: 1.36,
      auraHex: 0xfbbf24,
    }),
  }),

  boss_md_headless_dullahan: Object.freeze({
    id: 'boss_md_headless_dullahan',
    nameZh: '冥焰无头骑士·杜拉汉',
    nameEn: 'Dullahan, Hellflame Headless Knight',
    titleZh: '提颅鬼火·漆黑死骑枪',
    sizeTier: 'medium',
    scale: 1.60,
    bodyScaleTier: 'large_elite',
    bossRadius: 1.83,
    bossHeight: 5.85,
    hpBars: 3,
    baseMaxHp: 230,
    maxPoise: 135,
    ac: 17,
    weaknesses: Object.freeze(['Radiant', 'Fire']),
    resistances: Object.freeze(['Necrotic', 'Cold']),
    preferredThemes: Object.freeze(['sunken_bell_aqueduct', 'obsidian_cinder_sanctum']),
    monsterRaceTag: 'undead',
    combatStyle: 'lance_thrust',
    signatureSkills: Object.freeze([
      { id: 'abyssal_lance_impale', nameZh: '漆黑骑枪贯星突', hits: 2, damageType: 'Piercing' },
      { id: 'severed_helm_banshee_wail', nameZh: '幽蓝颅盔死宣告', hits: 1, damageType: 'Necrotic' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：断颈冥炎暴走·幽冥冲锋',
      weaponSwapDesc: '左手头盔与断颈处冲起丈余幽蓝紫冥焰，漆黑骑枪化作螺旋幽魂破城锥',
      bonusAttacks: 1,
      damageMultiplier: 1.34,
      auraHex: 0x38bdf8,
    }),
  }),

  boss_md_harpy_storm_queen: Object.freeze({
    id: 'boss_md_harpy_storm_queen',
    nameZh: '风暴鹰身女妖女王·塞拉菲娜',
    nameEn: 'Seraphina, Harpy Storm-Harp Queen',
    titleZh: '青金雷翼·风雷竖琴主',
    sizeTier: 'medium',
    scale: 1.48,
    bodyScaleTier: 'large_elite',
    bossRadius: 2.74,
    bossHeight: 5.72,
    hpBars: 3,
    baseMaxHp: 210,
    maxPoise: 115,
    ac: 16,
    weaknesses: Object.freeze(['Piercing', 'Cold']),
    resistances: Object.freeze(['Lightning', 'Thunder']),
    preferredThemes: Object.freeze(['starlight_floating_cloister', 'frost_crystal_mirror_hall']),
    monsterRaceTag: 'abyss_cultist',
    combatStyle: 'winged_storm',
    signatureSkills: Object.freeze([
      { id: 'tempest_harp_chord', nameZh: '风雷竖琴·九天落雷曲', hits: 3, damageType: 'Lightning' },
      { id: 'azure_talon_dive', nameZh: '青金羽刃俯冲撕裂', hits: 2, damageType: 'Slashing' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：雷暴羽刃回旋环',
      weaponSwapDesc: '青金巨翼激荡高压电弧，周身浮现旋转切割的风暴雷羽环',
      bonusAttacks: 1,
      damageMultiplier: 1.3,
      auraHex: 0x60a5fa,
    }),
  }),

  boss_md_crystal_scorpion_king: Object.freeze({
    id: 'boss_md_crystal_scorpion_king',
    nameZh: '紫晶重甲魔蝎领主·斯卡纳克',
    nameEn: 'Skarnak, Amethyst Armored Scorpion King',
    titleZh: '高翘毒尾·双巨螯粉碎者',
    sizeTier: 'medium',
    scale: 1.74,
    bodyScaleTier: 'huge_behemoth',
    bossRadius: 3.76,
    bossHeight: 5.04,
    hpBars: 4,
    baseMaxHp: 260,
    maxPoise: 155,
    ac: 18,
    weaknesses: Object.freeze(['Bludgeoning', 'Thunder']),
    resistances: Object.freeze(['Poison', 'Piercing']),
    preferredThemes: Object.freeze(['mossy_ancient_stone', 'frost_crystal_mirror_hall']),
    monsterRaceTag: 'heavy_golem',
    combatStyle: 'scorpion_arachnid',
    signatureSkills: Object.freeze([
      { id: 'twin_chela_crush', nameZh: '紫晶双巨螯断骨钳击', hits: 2, damageType: 'Bludgeoning' },
      { id: 'venom_stinger_meteor', nameZh: '发光毒针巨尾贯顶刺', hits: 1, damageType: 'Poison' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：紫晶背甲过载·剧毒晶簇爆发',
      weaponSwapDesc: '背甲长出闪耀紫红光芒的尖锐晶簇，巨尾毒针滴落高腐蚀紫晶毒液',
      bonusAttacks: 1,
      damageMultiplier: 1.33,
      auraHex: 0xd946ef,
    }),
  }),

  // ==================== C. 6 Large Behemoth Floor-Master Bosses (scale: 2.15 ~ 2.75) ====================
  boss_glassray: Object.freeze({
    id: 'boss_glassray',
    i18nKey: 'boss.glassray',
    deepwellFloor: 2,
    nameZh: resolveTerm('boss.glassray', 'zh-CN'),
    nameEn: resolveTerm('boss.glassray', 'en-US'),
    titleZh: '盐河折光晶翼主',
    habitatZh: '深井二层盐水暗河与潮湿矿洞',
    ecologyZh:
      '在深井二层盐水暗河与潮湿矿洞低空巡游的半透明折光晶翼巨鳐，宽阔菱形微体素晶簇胸鳍能折射矿灯冷白光线，长尾带有锋利盐晶刺。',
    voxelAnatomyParts: Object.freeze([
      'translucent_prism_mantle_disc',
      'cephalic_refraction_lobes',
      'diamond_crystal_pectoral_wings',
      'halite_salt_spine_whip_tail',
    ]),
    sizeTier: 'large',
    scale: 2.38,
    bodyScaleTier: 'huge_behemoth',
    bossRadius: 5.18,
    bossHeight: 4.86,
    hpBars: 4,
    baseMaxHp: 380,
    maxPoise: 205,
    ac: 18,
    weaknesses: Object.freeze(['Thunder', 'Bludgeoning']),
    resistances: Object.freeze(['Radiant', 'Cold', 'Acid']),
    preferredThemes: Object.freeze(['sunken_bell_aqueduct', 'frost_crystal_mirror_hall', 'mossy_ancient_stone']),
    monsterRaceTag: 'deepwell_ecological_beast',
    combatStyle: 'glassray_glider',
    signatureSkills: Object.freeze([
      Object.freeze({
        id: 'gliding_waterskim_wing_cleave',
        nameZh: '滑翔掠水斩翼',
        hits: 2,
        damageType: 'Slashing',
        mechanicKind: 'low_altitude_crescent_wing_glide',
        descZh: '贴近盐水暗河浅滩低空弧线滑翔，以锋利菱形矿晶胸鳍边缘掠水横削前方扇区并激起盐雾水浪。',
      }),
      Object.freeze({
        id: 'mineral_crystal_refraction_beam',
        nameZh: '矿晶折光束',
        hits: 1,
        damageType: 'Radiant',
        mechanicKind: 'pillar_shadow_occluded_refraction_beam',
        evadedByStonePillarShadow: true,
        descZh: '聚拢洞顶矿灯与荧光晶簇的冷白光线折射成高热聚焦光束，唯有躲入石柱或塌石阴影背面方可规避灼烧。',
      }),
      Object.freeze({
        id: 'crystal_spine_tail_sweep',
        nameZh: '晶棘甩尾',
        hits: 2,
        damageType: 'Piercing',
        mechanicKind: 'annular_halite_tail_whip',
        appliesCondition: 'brine_bleed',
        descZh: '旋身甩动布满锋利盐晶刺的长鞭尾横扫周身环带，撕裂护甲并令伤口浸染苦卤盐晶。',
      }),
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '冷白棱镜过载态',
      weaponSwapDesc: '玻璃鳐双侧菱形晶簇胸鳍完全透亮，周身悬浮折射冷白焦散光弧的盐晶棱镜簇！',
      bonusAttacks: 1,
      damageMultiplier: 1.42,
      auraHex: 0x67e8f9,
    }),
  }),

  boss_ridge_crab: Object.freeze({
    id: 'boss_ridge_crab',
    i18nKey: 'boss.ridge_crab',
    deepwellFloor: 3,
    nameZh: resolveTerm('boss.ridge_crab', 'zh-CN'),
    nameEn: resolveTerm('boss.ridge_crab', 'en-US'),
    titleZh: '断桥负碑岩甲蟹',
    habitatZh: '深井三层断桥裂谷大厅',
    ecologyZh:
      '盘踞在深井三层断桥裂谷大厅的巨型岩壳古蟹，背甲驮着一整截坍塌的石砌神殿断柱与苔藓钟座，双螯不对称如攻城锤可夹碎石柱。',
    voxelAnatomyParts: Object.freeze([
      'calcified_basalt_crab_carapace',
      'breakable_temple_column_and_mossy_pedestal',
      'asymmetric_siege_crusher_chela',
      'asymmetric_serrated_cutter_chela',
      'segmented_rock_walking_legs',
    ]),
    breakablePartSpec: Object.freeze({
      partId: 'dorsal_stone_pedestal',
      nameZh: '背负神殿断柱与苔藓钟座',
      partHpRatio: 0.32,
      intactAcBonus: 3,
      armorReductionOnBreak: 3,
      poiseBreakDamage: 90,
    }),
    sizeTier: 'large',
    scale: 2.56,
    bodyScaleTier: 'colossal_titan',
    bossRadius: 6.45,
    bossHeight: 6.12,
    hpBars: 5,
    baseMaxHp: 460,
    maxPoise: 245,
    ac: 19,
    weaknesses: Object.freeze(['Bludgeoning', 'Lightning', 'Thunder']),
    resistances: Object.freeze(['Slashing', 'Piercing', 'Cold']),
    preferredThemes: Object.freeze(['sunken_bell_aqueduct', 'mossy_ancient_stone', 'obsidian_cinder_sanctum']),
    monsterRaceTag: 'deepwell_ecological_beast',
    combatStyle: 'ridge_crab_siege',
    signatureSkills: Object.freeze([
      Object.freeze({
        id: 'giant_chela_fissure_slam',
        nameZh: '巨螯砸地裂波',
        hits: 2,
        damageType: 'Bludgeoning',
        mechanicKind: 'asymmetric_chela_fissure_shockwave',
        crushesStonePillars: true,
        descZh: '高举右侧攻城锤般的不对称巨螯猛砸裂谷石地，激起放射状碎岩裂波并可夹碎脆弱石柱。',
      }),
      Object.freeze({
        id: 'retracted_shell_lateral_crush',
        nameZh: '缩壳横推碾压',
        hits: 2,
        damageType: 'Bludgeoning',
        mechanicKind: 'retracted_carapace_lateral_bulldozer',
        intactPedestalBonusAc: 3,
        knockbackM: 5.5,
        descZh: '将步足与头胸缩入厚重岩壳与背负石座之下横向霸体平推碾压断桥走廊；若背负石座已被击碎则失去额外护甲。',
      }),
      Object.freeze({
        id: 'brine_foam_mist_barricade',
        nameZh: '泡沫盐雾封路',
        hits: 1,
        damageType: 'Acid',
        mechanicKind: 'brine_foam_lane_denial_and_part_break_expose',
        hazardDurationSec: 6.0,
        movementSlowRatio: 0.5,
        descZh: '口器喷吐浓密苦卤泡沫盐雾封锁断桥走位通道；趁其吐雾硬直重击背甲驮载的神殿断柱石座可将其击碎破甲！',
      }),
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '怒潮攻城横推态',
      weaponSwapDesc: '搬山蟹双螯与背负苔藓石座迸涌高压盐雾水柱，攻城巨螯进入连续裂地重砸态势！',
      bonusAttacks: 2,
      damageMultiplier: 1.46,
      auraHex: 0x38bdf8,
    }),
  }),

  boss_lg_frostcrown_wyrm: Object.freeze({
    id: 'boss_lg_frostcrown_wyrm',
    nameZh: '霜冠极寒冰晶巨龙·维尔戈斯',
    nameEn: 'Velgos, Frostcrown Glacial Wyrm',
    titleZh: '永冬冰翼·零度吐息龙王',
    sizeTier: 'large',
    scale: 2.58,
    bodyScaleTier: 'colossal_titan',
    bossRadius: 6.69,
    bossHeight: 6.81,
    hpBars: 5,
    baseMaxHp: 440,
    maxPoise: 230,
    ac: 19,
    weaknesses: Object.freeze(['Fire', 'Thunder']),
    resistances: Object.freeze(['Cold', 'Slashing']),
    preferredThemes: Object.freeze(['frost_crystal_mirror_hall', 'starlight_floating_cloister']),
    monsterRaceTag: 'frost_troll',
    combatStyle: 'glacial_wyrm',
    signatureSkills: Object.freeze([
      { id: 'absolute_zero_dragon_breath', nameZh: '绝对零度·极寒冰蓝龙息', hits: 2, damageType: 'Cold' },
      { id: 'crystal_wing_hurricane', nameZh: '冰晶双翼暴雪龙卷', hits: 2, damageType: 'Slashing' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：极光冰棘背鳍共鸣',
      weaponSwapDesc: '冰晶双翼与冰棘背鳍绽放刺目极光蓝芒，龙口凝聚永恒冰核风暴',
      bonusAttacks: 1,
      damageMultiplier: 1.42,
      auraHex: 0x67e8f9,
    }),
  }),

  boss_lg_magma_colossus_titan: Object.freeze({
    id: 'boss_lg_magma_colossus_titan',
    nameZh: '熔核黑曜泰坦巨像·伊格尼尔',
    nameEn: 'Ignir, Molten-Core Obsidian Colossus',
    titleZh: '悬浮裂甲·地脉熔炉之神',
    sizeTier: 'large',
    scale: 2.52,
    bodyScaleTier: 'colossal_titan',
    bossRadius: 6.77,
    bossHeight: 10.52,
    hpBars: 5,
    baseMaxHp: 450,
    maxPoise: 250,
    ac: 19,
    weaknesses: Object.freeze(['Cold', 'Force']),
    resistances: Object.freeze(['Fire', 'Poison', 'Piercing']),
    preferredThemes: Object.freeze(['copper_anvil_lava_forge', 'obsidian_cinder_sanctum']),
    monsterRaceTag: 'heavy_golem',
    combatStyle: 'magma_titan',
    signatureSkills: Object.freeze([
      { id: 'tectonic_obsidian_fist', nameZh: '黑曜悬浮重拳·地壳崩裂', hits: 2, damageType: 'Bludgeoning' },
      { id: 'reactor_core_solar_flare', nameZh: '炽热岩浆胸核过载喷射', hits: 1, damageType: 'Fire' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '二阶段觉醒：熔核拔剑·焦土巨刃凝成',
      weaponSwapDesc: '悬浮黑曜石铠甲向右手汇聚，由岩浆胸核抽出一柄燃烧白热巨型熔岩断界剑！',
      bonusAttacks: 1,
      damageMultiplier: 1.44,
      auraHex: 0xff6b00,
    }),
  }),

  boss_lg_seraphim_arbiter: Object.freeze({
    id: 'boss_lg_seraphim_arbiter',
    nameZh: '六翼黄金圣殿审判神机·梅塔特隆',
    nameEn: 'Metatron, Six-Winged Golden Seraphim Arbiter',
    titleZh: '三对鎏金光翼·十字裁决神剑',
    sizeTier: 'large',
    scale: 2.40,
    bodyScaleTier: 'huge_behemoth',
    bossRadius: 4.72,
    bossHeight: 10.94,
    hpBars: 5,
    baseMaxHp: 430,
    maxPoise: 225,
    ac: 19,
    weaknesses: Object.freeze(['Necrotic', 'Lightning']),
    resistances: Object.freeze(['Radiant', 'Psychic', 'Force']),
    preferredThemes: Object.freeze(['starlight_floating_cloister', 'obsidian_cinder_sanctum']),
    monsterRaceTag: 'abyss_boss',
    combatStyle: 'seraphim_arbiter',
    signatureSkills: Object.freeze([
      { id: 'cruciform_judgement_excalibur', nameZh: '巨型十字裁决剑·天光断罪', hits: 3, damageType: 'Radiant' },
      { id: 'six_wings_halo_barrage', nameZh: '六翼圣环·万丈金羽齐射', hits: 4, damageType: 'Force' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '双重日冕圣环态',
      weaponSwapDesc: '三对鎏金光翼完全舒展，悬浮圣环扩张为双重日冕轮，左手额外凝聚光耀圣枪！',
      bonusAttacks: 2,
      damageMultiplier: 1.45,
      auraHex: 0xfde047,
    }),
  }),

  boss_lg_abyssal_elder_brain: Object.freeze({
    id: 'boss_lg_abyssal_elder_brain',
    nameZh: `深渊${resolveTerm('creature.dreammoth')}母巢`,
    nameEn: 'Omnius, Abyssal Dreammoth Broodmother',
    titleZh: '紫晶鳞粉幻梦母体',
    sizeTier: 'large',
    scale: 2.28,
    bodyScaleTier: 'huge_behemoth',
    bossRadius: 4.82,
    bossHeight: 5.47,
    hpBars: 4,
    baseMaxHp: 390,
    maxPoise: 205,
    ac: 17,
    weaknesses: Object.freeze(['Psychic', 'Radiant', 'Slashing']),
    resistances: Object.freeze(['Force', 'Necrotic']),
    preferredThemes: Object.freeze(['sunken_bell_aqueduct', 'obsidian_cinder_sanctum', 'starlight_floating_cloister']),
    monsterRaceTag: 'abyss_boss',
    combatStyle: 'dreammoth_brood_tentacles',
    signatureSkills: Object.freeze([
      { id: 'six_tentacle_void_slam', nameZh: '六触须狂乱抽击', hits: 4, damageType: 'Bludgeoning' },
      { id: 'amethyst_mind_blast', nameZh: '寄梦鳞粉震爆波', hits: 1, damageType: 'Psychic' },
    ]),
    phase2Awakening: Object.freeze({
      triggerHpRatio: 0.5,
      nameZh: '幻梦晶刺共鸣态',
      weaponSwapDesc: '寄梦蛾母巢展开深渊磷光脉络，周身浮现高速公转的紫晶幻梦棱刺！',
      bonusAttacks: 2,
      damageMultiplier: 1.4,
      auraHex: 0xa855f7,
    }),
  }),
});

export const LABYRINTH_BOSS_CATALOG = new Proxy(_CANONICAL_LABYRINTH_BOSS_CATALOG, {
  get(target, prop, receiver) {
    if (typeof prop === 'string') {
      if (Object.prototype.hasOwnProperty.call(target, prop)) {
        return Reflect.get(target, prop, receiver);
      }
      const mapped = resolveDeepwellBossId(prop);
      if (mapped && Object.prototype.hasOwnProperty.call(target, mapped)) {
        return target[mapped];
      }
    }
    return Reflect.get(target, prop, receiver);
  },
  has(target, prop) {
    if (typeof prop === 'string') {
      if (prop in target) return true;
      const mapped = resolveDeepwellBossId(prop);
      return Boolean(mapped && mapped in target);
    }
    return prop in target;
  },
});

export const LABYRINTH_BOSS_LIST = Object.freeze(Object.values(_CANONICAL_LABYRINTH_BOSS_CATALOG));

/* ============================================================================
 * 3B. 18-Boss 3D Ground Ecological & Tactical Telegraph Profiles,
 *     Ancient Deepwell Combat Manuals & Special Floor Encounter Events
 * ========================================================================== */

export const BOSS_TELEGRAPH_PATTERNS = Object.freeze({
  CROSS_NODACHI_LANES: 'cross_nodachi_lanes',
  SECTOR_CLEAVE_120: 'sector_cleave_120',
  ANNULAR_REAPER_RING: 'annular_reaper_ring',
  LINEAR_FROST_CORRIDOR: 'linear_frost_corridor',
  STARBURST_IMPACT_ARRAY: 'starburst_impact_array',
});

const _CANONICAL_BOSS_TELEGRAPH_PROFILES = Object.freeze({
  // --- 6 Small High-Mobility Bosses ---
  boss_sm_shadow_kobold_fang: Object.freeze({
    bossId: 'boss_sm_shadow_kobold_fang',
    pattern: BOSS_TELEGRAPH_PATTERNS.CROSS_NODACHI_LANES,
    skillNameZh: '绯影十字双连牙',
    phase2ComboNameZh: '绯红残影四重十字绝杀',
    damageType: 'Slashing',
    primaryHex: 0xf43f5e,
    accentHex: 0xfda4af,
    lengthM: 6.4,
    widthM: 1.4,
    phase1WindupSec: 0.68,
    phase2WindupSec: 0.44,
    burstDurationSec: 0.34,
    cooldownSec: 1.9,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一之牙：正十字裂影' },
      { yawOffset: Math.PI * 0.25, scaleMult: 1.08, labelZh: '二之牙：斜十字残像' },
      { yawOffset: 0, scaleMult: 1.18, labelZh: '终之牙：四重绯影爆斩' },
    ]),
  }),
  boss_sm_clockwork_valkyrie: Object.freeze({
    bossId: 'boss_sm_clockwork_valkyrie',
    pattern: BOSS_TELEGRAPH_PATTERNS.LINEAR_FROST_CORRIDOR,
    skillNameZh: '发条剑技：四重星芒贯突',
    phase2ComboNameZh: '女武神超载光翼三段闪刺',
    damageType: 'Piercing',
    primaryHex: 0x38bdf8,
    accentHex: 0xfde047,
    lengthM: 7.8,
    widthM: 1.75,
    phase1WindupSec: 0.66,
    phase2WindupSec: 0.42,
    burstDurationSec: 0.34,
    cooldownSec: 1.85,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一闪：青纹银贯刺' },
      { yawOffset: -0.32, scaleMult: 1.06, labelZh: '二闪：发条偏折追击' },
      { yawOffset: 0.32, scaleMult: 1.16, labelZh: '终闪：苍穹星芒终突' },
    ]),
  }),
  boss_sm_crimson_vampire_duelist: Object.freeze({
    bossId: 'boss_sm_crimson_vampire_duelist',
    pattern: BOSS_TELEGRAPH_PATTERNS.LINEAR_FROST_CORRIDOR,
    skillNameZh: '血蔷薇五连贯心刺',
    phase2ComboNameZh: '真祖猩红魔枪三连圆舞',
    damageType: 'Piercing',
    primaryHex: 0xe11d48,
    accentHex: 0xfecdd3,
    lengthM: 7.6,
    widthM: 1.85,
    phase1WindupSec: 0.68,
    phase2WindupSec: 0.45,
    burstDurationSec: 0.35,
    cooldownSec: 1.95,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '首刺：蔷薇破甲突' },
      { yawOffset: 0.28, scaleMult: 1.08, labelZh: '次刺：汲血回旋枪' },
      { yawOffset: 0, scaleMult: 1.2, labelZh: '终刺：真祖绯红穿心枪' },
    ]),
  }),
  boss_sm_lich_archmage: Object.freeze({
    bossId: 'boss_sm_lich_archmage',
    pattern: BOSS_TELEGRAPH_PATTERNS.STARBURST_IMPACT_ARRAY,
    skillNameZh: '冥魂星陨虚空爆裂阵',
    phase2ComboNameZh: '命匣四魂颅连环冥爆',
    damageType: 'Necrotic',
    primaryHex: 0x2dd4bf,
    accentHex: 0xa855f7,
    radiusM: 4.8,
    phase1WindupSec: 0.74,
    phase2WindupSec: 0.48,
    burstDurationSec: 0.38,
    cooldownSec: 2.1,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '初咏：冥府六星陨' },
      { yawOffset: Math.PI / 6, scaleMult: 1.1, labelZh: '次咏：虚空交错阵' },
      { yawOffset: 0, scaleMult: 1.22, labelZh: '终咏：命匣苍魂大崩灭' },
    ]),
  }),
  boss_sm_myconid_plague_lord: Object.freeze({
    bossId: 'boss_sm_myconid_plague_lord',
    pattern: BOSS_TELEGRAPH_PATTERNS.ANNULAR_REAPER_RING,
    skillNameZh: '紫晶毒孢蚀甲新星环',
    phase2ComboNameZh: '狂咲剧毒菌冠三重扩散波',
    damageType: 'Poison',
    primaryHex: 0xc084fc,
    accentHex: 0x34d399,
    innerRadiusM: 1.35,
    radiusM: 4.9,
    phase1WindupSec: 0.72,
    phase2WindupSec: 0.48,
    burstDurationSec: 0.36,
    cooldownSec: 2.0,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 0.92, labelZh: '内环：蚀骨紫孢涌' },
      { yawOffset: 0.4, scaleMult: 1.08, labelZh: '中环：菌丝裂地环' },
      { yawOffset: 0.8, scaleMult: 1.22, labelZh: '外环：紫晶狂咲毒雾潮' },
    ]),
  }),
  boss_sm_frost_goblin_king: Object.freeze({
    bossId: 'boss_sm_frost_goblin_king',
    pattern: BOSS_TELEGRAPH_PATTERNS.SECTOR_CLEAVE_120,
    skillNameZh: '冰晶三连贯云扇射',
    phase2ComboNameZh: '暴风雪白狼极寒连珠扇阵',
    damageType: 'Cold',
    primaryHex: 0x38bdf8,
    accentHex: 0xe0f2fe,
    radiusM: 6.0,
    sectorAngleDeg: 110,
    phase1WindupSec: 0.66,
    phase2WindupSec: 0.44,
    burstDurationSec: 0.34,
    cooldownSec: 1.85,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '首射：霜牙扇形齐射' },
      { yawOffset: -0.35, scaleMult: 1.06, labelZh: '次射：白狼侧翼封锁' },
      { yawOffset: 0.35, scaleMult: 1.15, labelZh: '终射：极寒冰岚覆灭箭' },
    ]),
  }),

  // --- 6 Medium Tactical Oppression Bosses ---
  boss_bellback: Object.freeze({
    bossId: 'boss_bellback',
    pattern: BOSS_TELEGRAPH_PATTERNS.LINEAR_FROST_CORRIDOR,
    skillNameZh: '重蹄犁地冲撞',
    phase2ComboNameZh: '护崽狂奔与裂钟震鸣连携',
    damageType: 'Bludgeoning',
    primaryHex: 0xd97706,
    accentHex: 0xfef08a,
    lengthM: 9.0,
    widthM: 2.4,
    phase1WindupSec: 0.72,
    phase2WindupSec: 0.44,
    burstDurationSec: 0.36,
    cooldownSec: 1.95,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一踏：重蹄破障犁地冲' },
      { yawOffset: -0.28, scaleMult: 1.08, labelZh: '二踏：折返护崽狂奔撞' },
      { yawOffset: 0, scaleMult: 1.22, labelZh: '终震：裂钟震鸣落石波' },
    ]),
  }),
  boss_md_twin_headed_ogre: Object.freeze({
    bossId: 'boss_md_twin_headed_ogre',
    pattern: BOSS_TELEGRAPH_PATTERNS.SECTOR_CLEAVE_120,
    skillNameZh: '熔岩巨锤百二十度裂地轰',
    phase2ComboNameZh: '双首同调：火山熔锤三连震地斩',
    damageType: 'Fire',
    primaryHex: 0xff5917,
    accentHex: 0xfbbf24,
    radiusM: 6.6,
    sectorAngleDeg: 120,
    phase1WindupSec: 0.76,
    phase2WindupSec: 0.5,
    burstDurationSec: 0.38,
    cooldownSec: 2.15,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一击：左首狂怒裂地扇' },
      { yawOffset: 0.42, scaleMult: 1.08, labelZh: '二击：右首爆炎火浪扫' },
      { yawOffset: 0, scaleMult: 1.22, labelZh: '终击：双首火山喷发重轰' },
    ]),
  }),
  boss_md_six_armed_guardian: Object.freeze({
    bossId: 'boss_md_six_armed_guardian',
    pattern: BOSS_TELEGRAPH_PATTERNS.ANNULAR_REAPER_RING,
    skillNameZh: '六臂金莲回旋剑刃阵',
    phase2ComboNameZh: '六道合流：日曜剑刃风暴三连旋',
    damageType: 'Slashing',
    primaryHex: 0xfbbf24,
    accentHex: 0xfef08a,
    innerRadiusM: 1.75,
    radiusM: 5.8,
    phase1WindupSec: 0.72,
    phase2WindupSec: 0.46,
    burstDurationSec: 0.36,
    cooldownSec: 2.0,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 0.95, labelZh: '初转：双盾震退金轮' },
      { yawOffset: 0.5, scaleMult: 1.08, labelZh: '二转：四剑莲华旋斩' },
      { yawOffset: 1.0, scaleMult: 1.22, labelZh: '终转：六臂日曜剑刃风暴' },
    ]),
  }),
  boss_md_headless_dullahan: Object.freeze({
    bossId: 'boss_md_headless_dullahan',
    pattern: BOSS_TELEGRAPH_PATTERNS.LINEAR_FROST_CORRIDOR,
    skillNameZh: '漆黑死骑枪冥焰贯星径',
    phase2ComboNameZh: '断颈冥炎暴走：幽冥破城三连冲锋',
    damageType: 'Necrotic',
    primaryHex: 0x38bdf8,
    accentHex: 0x818cf8,
    lengthM: 9.2,
    widthM: 2.15,
    phase1WindupSec: 0.7,
    phase2WindupSec: 0.46,
    burstDurationSec: 0.36,
    cooldownSec: 1.95,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一冲：幽蓝鬼火突枪' },
      { yawOffset: -0.26, scaleMult: 1.08, labelZh: '二冲：死宣告折返刺' },
      { yawOffset: 0, scaleMult: 1.2, labelZh: '终冲：螺旋破城冥焰贯杀' },
    ]),
  }),
  boss_md_harpy_storm_queen: Object.freeze({
    bossId: 'boss_md_harpy_storm_queen',
    pattern: BOSS_TELEGRAPH_PATTERNS.ANNULAR_REAPER_RING,
    skillNameZh: '风雷竖琴：九天雷羽风暴环',
    phase2ComboNameZh: '青金雷翼：狂飙高压电弧三重奏',
    damageType: 'Lightning',
    primaryHex: 0x60a5fa,
    accentHex: 0xfde047,
    innerRadiusM: 1.65,
    radiusM: 5.6,
    phase1WindupSec: 0.7,
    phase2WindupSec: 0.45,
    burstDurationSec: 0.35,
    cooldownSec: 1.95,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 0.96, labelZh: '一乐章：风刃回旋环' },
      { yawOffset: 0.52, scaleMult: 1.08, labelZh: '二乐章：青金羽刃风暴' },
      { yawOffset: 1.04, scaleMult: 1.2, labelZh: '终乐章：九天雷暴交响曲' },
    ]),
  }),
  boss_md_crystal_scorpion_king: Object.freeze({
    bossId: 'boss_md_crystal_scorpion_king',
    pattern: BOSS_TELEGRAPH_PATTERNS.SECTOR_CLEAVE_120,
    skillNameZh: '紫晶双巨螯断骨顺劈阵',
    phase2ComboNameZh: '背甲过载：毒针巨尾与双螯三连碎击',
    damageType: 'Poison',
    primaryHex: 0xd946ef,
    accentHex: 0x38bdf8,
    radiusM: 6.3,
    sectorAngleDeg: 120,
    phase1WindupSec: 0.72,
    phase2WindupSec: 0.48,
    burstDurationSec: 0.36,
    cooldownSec: 2.05,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一钳：左巨螯碎甲扫' },
      { yawOffset: -0.35, scaleMult: 1.08, labelZh: '二钳：右巨螯晶簇劈' },
      { yawOffset: 0, scaleMult: 1.2, labelZh: '终刺：高翘毒尾紫晶贯顶爆' },
    ]),
  }),

  // --- 6 Large Behemoth Floor-Master Bosses ---
  boss_glassray: Object.freeze({
    bossId: 'boss_glassray',
    pattern: BOSS_TELEGRAPH_PATTERNS.SECTOR_CLEAVE_120,
    skillNameZh: '滑翔掠水斩翼',
    phase2ComboNameZh: '矿晶折光束与晶棘甩尾连携',
    damageType: 'Slashing',
    primaryHex: 0x67e8f9,
    accentHex: 0xf8fafc,
    radiusM: 7.8,
    sectorAngleDeg: 120,
    phase1WindupSec: 0.72,
    phase2WindupSec: 0.46,
    burstDurationSec: 0.36,
    cooldownSec: 2.05,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一掠：滑翔掠水斩翼' },
      { yawOffset: 0.38, scaleMult: 1.1, labelZh: '二射：矿晶冷白折光束' },
      { yawOffset: 0, scaleMult: 1.22, labelZh: '终扫：回旋盐晶棘甩尾' },
    ]),
  }),
  boss_ridge_crab: Object.freeze({
    bossId: 'boss_ridge_crab',
    pattern: BOSS_TELEGRAPH_PATTERNS.STARBURST_IMPACT_ARRAY,
    skillNameZh: '巨螯砸地裂波',
    phase2ComboNameZh: '缩壳横推碾压与泡沫盐雾封路',
    damageType: 'Bludgeoning',
    primaryHex: 0x38bdf8,
    accentHex: 0xd97706,
    radiusM: 8.2,
    phase1WindupSec: 0.76,
    phase2WindupSec: 0.5,
    burstDurationSec: 0.4,
    cooldownSec: 2.15,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 0.98, labelZh: '一砸：攻城巨螯裂地波' },
      { yawOffset: 0.48, scaleMult: 1.1, labelZh: '二推：缩壳横推碾断桥' },
      { yawOffset: 0, scaleMult: 1.24, labelZh: '终涌：高压苦卤盐雾潮' },
    ]),
  }),
  boss_lg_frostcrown_wyrm: Object.freeze({
    bossId: 'boss_lg_frostcrown_wyrm',
    pattern: BOSS_TELEGRAPH_PATTERNS.LINEAR_FROST_CORRIDOR,
    skillNameZh: '绝对零度：直线极寒吐息霜径',
    phase2ComboNameZh: '永冬极光共鸣：零度龙息三连冰封长廊',
    damageType: 'Cold',
    primaryHex: 0x67e8f9,
    accentHex: 0x38bdf8,
    lengthM: 11.2,
    widthM: 3.0,
    phase1WindupSec: 0.74,
    phase2WindupSec: 0.48,
    burstDurationSec: 0.38,
    cooldownSec: 2.1,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一息：直线永冻冰晶霜径' },
      { yawOffset: -0.3, scaleMult: 1.08, labelZh: '二息：左翼暴雪寒流扫掠' },
      { yawOffset: 0.3, scaleMult: 1.2, labelZh: '终息：绝对零度极光冰河爆' },
    ]),
  }),
  boss_lg_magma_colossus_titan: Object.freeze({
    bossId: 'boss_lg_magma_colossus_titan',
    pattern: BOSS_TELEGRAPH_PATTERNS.STARBURST_IMPACT_ARRAY,
    skillNameZh: '黑曜重拳：地脉熔炉裂地爆阵',
    phase2ComboNameZh: '熔核拔剑：焦土巨刃三连地壳崩裂',
    damageType: 'Fire',
    primaryHex: 0xff6b00,
    accentHex: 0xfef08a,
    radiusM: 7.6,
    phase1WindupSec: 0.76,
    phase2WindupSec: 0.5,
    burstDurationSec: 0.4,
    cooldownSec: 2.2,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一震：黑曜重拳地脉碎' },
      { yawOffset: Math.PI / 6, scaleMult: 1.1, labelZh: '二震：胸核过载熔火柱' },
      { yawOffset: 0, scaleMult: 1.25, labelZh: '终震：焦土断界剑大喷发' },
    ]),
  }),
  boss_lg_seraphim_arbiter: Object.freeze({
    bossId: 'boss_lg_seraphim_arbiter',
    pattern: BOSS_TELEGRAPH_PATTERNS.CROSS_NODACHI_LANES,
    skillNameZh: '十字裁决神剑：天光圣十字断罪阵',
    phase2ComboNameZh: '第六天圣环全开：双十字神枪三段裁决',
    damageType: 'Radiant',
    primaryHex: 0xfde047,
    accentHex: 0x38bdf8,
    lengthM: 10.2,
    widthM: 2.25,
    phase1WindupSec: 0.74,
    phase2WindupSec: 0.48,
    burstDurationSec: 0.38,
    cooldownSec: 2.1,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一裁：黄金圣十字天光' },
      { yawOffset: Math.PI * 0.25, scaleMult: 1.1, labelZh: '二裁：六翼日冕交错枪' },
      { yawOffset: 0, scaleMult: 1.24, labelZh: '终裁：神圣审判万丈剑罡' },
    ]),
  }),
  boss_lg_abyssal_elder_brain: Object.freeze({
    bossId: 'boss_lg_abyssal_elder_brain',
    pattern: BOSS_TELEGRAPH_PATTERNS.STARBURST_IMPACT_ARRAY,
    skillNameZh: '寄梦鳞粉震爆星阵',
    phase2ComboNameZh: '幻梦母巢三连鳞粉震爆',
    damageType: 'Psychic',
    primaryHex: 0xa855f7,
    accentHex: 0x38bdf8,
    radiusM: 7.4,
    phase1WindupSec: 0.75,
    phase2WindupSec: 0.48,
    burstDurationSec: 0.38,
    cooldownSec: 2.15,
    phase2ComboSteps: Object.freeze([
      { yawOffset: 0, scaleMult: 1.0, labelZh: '一震：六触须深渊叩击' },
      { yawOffset: Math.PI / 6, scaleMult: 1.1, labelZh: '二震：寄梦鳞粉共鸣环' },
      { yawOffset: 0, scaleMult: 1.22, labelZh: '终震：紫晶幻梦大崩落' },
    ]),
  }),
});

export const BOSS_SWORD_SKILL_TELEGRAPH_PROFILES = new Proxy(_CANONICAL_BOSS_TELEGRAPH_PROFILES, {
  get(target, prop, receiver) {
    if (typeof prop === 'string') {
      if (Object.prototype.hasOwnProperty.call(target, prop)) {
        return Reflect.get(target, prop, receiver);
      }
      const mapped = resolveDeepwellBossId(prop);
      if (mapped && Object.prototype.hasOwnProperty.call(target, mapped)) {
        return target[mapped];
      }
    }
    return Reflect.get(target, prop, receiver);
  },
});

export const ANCIENT_SWORD_SKILL_TOMES = Object.freeze([
  Object.freeze({
    id: 'tome_deepwell_bellbreaker_quad',
    name: '《深井勘探手札：四方裂岩斩》',
    nameZh: '《四方裂岩斩手札》',
    type: 'sword_skill_tome',
    slot: 'tome',
    icon: V10_ICON_KEYS.SCROLL,
    rarity: 'very_rare',
    grantedSkillId: 'deepwell_quad_cleave',
    hits: 4,
    poiseBreakBonus: 18,
    critRateBonus: 0.08,
    skillDamageMultiplier: 1.32,
    lore: '封存于深井暗墙后的老练剑士皮面手札，详述以四连沉稳平斩撬开岩甲巨兽架势的步法。',
  }),
  Object.freeze({
    id: 'tome_deepwell_prism_eight_thrust',
    name: '《盐河剑谱：棱光八连刺》',
    nameZh: '《棱光八连刺剑谱》',
    type: 'sword_skill_tome',
    slot: 'tome',
    icon: V10_ICON_KEYS.SCROLL,
    rarity: 'very_rare',
    grantedSkillId: 'deepwell_prism_flurry',
    hits: 8,
    poiseBreakBonus: 16,
    critRateBonus: 0.12,
    skillDamageMultiplier: 1.36,
    lore: `以${resolveTerm('material.veinsilver')}墨水抄录的细剑连刺残页，能在瞬息间刺出八道寒芒穿透晶翼硬鳞。`,
  }),
  Object.freeze({
    id: 'tome_deepwell_vault_leap_breaker',
    name: '《深井先遣笔记：踏岩突进劈》',
    nameZh: '《踏岩突进劈笔记》',
    type: 'sword_skill_tome',
    slot: 'tome',
    icon: V10_ICON_KEYS.SCROLL,
    rarity: 'rare',
    grantedSkillId: 'deepwell_vault_leap',
    hits: 2,
    poiseBreakBonus: 24,
    critRateBonus: 0.06,
    skillDamageMultiplier: 1.28,
    lore: '记载着借矿靴蹬踏岩壁瞬间突进重劈的剑术笔记，对蓄力冲撞中的深井巨兽具有极强打断力。',
  }),
  Object.freeze({
    id: 'tome_deepwell_heavy_iron_strike',
    name: '《铜砧秘传：重锤断钢录》',
    nameZh: '《重锤断钢录》',
    type: 'sword_skill_tome',
    slot: 'tome',
    icon: V10_ICON_KEYS.SCROLL,
    rarity: 'legendary',
    grantedSkillId: 'deepwell_heavy_breaker',
    hits: 1,
    poiseBreakBonus: 32,
    critRateBonus: 0.14,
    skillDamageMultiplier: 1.48,
    lore: '深井重装护卫遗留的破甲秘卷，倾注全身重心轰出足以震裂古钟与岩壳石座的沉猛一击。',
  }),
  Object.freeze({
    id: 'tome_deepwell_fulcrum_trio',
    name: '《深井巡林遗卷：支点三连斩》',
    nameZh: '《支点三连斩遗卷》',
    type: 'sword_skill_tome',
    slot: 'tome',
    icon: V10_ICON_KEYS.SCROLL,
    rarity: 'rare',
    grantedSkillId: 'deepwell_fulcrum_trio',
    hits: 3,
    poiseBreakBonus: 20,
    critRateBonus: 0.09,
    skillDamageMultiplier: 1.3,
    lore: '以折线步法封锁地下兽群退路的单手剑三段连携技手稿，页角仍留有层间营火的余温。',
  }),
  Object.freeze({
    id: 'tome_aincrad_flashing_penetrator',
    name: '《银翼骑士团残章：闪光穿刺极意》',
    nameZh: '《银翼骑士团残章：闪光穿刺极意》',
    type: 'sword_skill_tome',
    slot: 'tome',
    icon: V10_ICON_KEYS.SCROLL,
    rarity: 'very_rare',
    grantedSkillId: 'sao_flashing_penetrator',
    hits: 3,
    poiseBreakBonus: 22,
    critRateBonus: 0.1,
    skillDamageMultiplier: 1.38,
    lore: '在突刺顶端压缩空气形成白热冲击锥的高阶枪剑共用秘传，可穿透坚固黑曜石鳞甲。',
  }),
  Object.freeze({
    id: 'tome_aincrad_avalanche_cleave',
    name: '《铜砧剑匠秘录：雪崩破甲重劈》',
    nameZh: '《铜砧剑匠秘录：雪崩破甲重劈》',
    type: 'sword_skill_tome',
    slot: 'tome',
    icon: V10_ICON_KEYS.SCROLL,
    rarity: 'very_rare',
    grantedSkillId: 'sao_avalanche',
    hits: 2,
    poiseBreakBonus: 28,
    critRateBonus: 0.07,
    skillDamageMultiplier: 1.35,
    lore: '专为粉碎巨型构装体与重甲魔蝎壳体编纂的双手巨刃剑技纲要，落剑如冰川崩塌。',
  }),
  Object.freeze({
    id: 'tome_aincrad_eclipse_dual_art',
    name: '《星蚀残页：二刀流交错剑意》',
    nameZh: '《星蚀残页：二刀流交错剑意》',
    type: 'sword_skill_tome',
    slot: 'tome',
    icon: V10_ICON_KEYS.SCROLL,
    rarity: 'legendary',
    grantedSkillId: 'sao_starburst_eclipse',
    hits: 10,
    poiseBreakBonus: 30,
    critRateBonus: 0.15,
    skillDamageMultiplier: 1.52,
    lore: '极为罕见的双剑同步率秘卷，唯有在绝境阶层勘破暗墙的敏锐剑士方能窥见其中连绵不绝的苍青剑路。',
  }),
]);

export const LABYRINTH_SPECIAL_ENCOUNTER_EVENTS = Object.freeze({
  wandering_blacksmith_anvil: Object.freeze({
    id: 'wandering_blacksmith_anvil',
    nameZh: '迷途矮人铁匠的残火秘砧',
    bannerTitleZh: '特殊奇遇：残火秘砧淬刃',
    icon: V10_ICON_KEYS.ANVIL,
    accentHex: 0xff6b00,
    buffId: 'deepwell_forge_edge',
    poiseDamageBonus: 8,
    attackBonus: 1,
    goldBonus: 95,
    xpReward: 180,
    description: `回廊角落遗留着尚带余烬的矮人${resolveTerm('material.veinsilver')}铁砧与淬火油槽，借余温锤炼兵刃可显著提升全队削韧与锋锐度。`,
  }),
  echo_of_fallen_vanguard: Object.freeze({
    id: 'echo_of_fallen_vanguard',
    nameZh: '深井先遣剑士记功碑',
    bannerTitleZh: '特殊奇遇：先遣剑意共鸣',
    icon: V10_ICON_KEYS.SWORD,
    accentHex: 0x38bdf8,
    buffId: 'vanguard_sword_echo',
    poiseDamageBonus: 10,
    attackBonus: 2,
    revealsSecretVault: true,
    goldBonus: 60,
    xpReward: 220,
    description: '石碑上镌刻着深井初代勘探队留下的破甲心得与本层暗墙方位标记，触碰铭文可锁定隐藏秘宝间。',
  }),
  crimson_blood_moon_surge: Object.freeze({
    id: 'crimson_blood_moon_surge',
    nameZh: '绯红星蚀魔力潮汐祭坛',
    bannerTitleZh: '特殊奇遇：绯红魔力潮汐',
    icon: V10_ICON_KEYS.ELDRITCH,
    accentHex: 0xf43f5e,
    buffId: 'crimson_tide_overdrive',
    poiseDamageBonus: 12,
    attackBonus: 2,
    goldBonus: 165,
    xpReward: 260,
    grantsExtraRelic: true,
    description: '涌动着高浓度绯红以太的古代星蚀祭坛，汲取潮汐结晶可获得额外高阶圣遗物与狂暴破甲加持。',
  }),
  astral_cartographer_astrolabe: Object.freeze({
    id: 'astral_cartographer_astrolabe',
    nameZh: '星界测绘师的遗落星盘',
    bannerTitleZh: '特殊奇遇：全层星轨测绘',
    icon: V10_ICON_KEYS.EYE,
    accentHex: 0xfbbf24,
    buffId: 'astral_pathfinder_sight',
    poiseDamageBonus: 6,
    attackBonus: 1,
    revealsAllRooms: true,
    revealsSecretVault: true,
    goldBonus: 110,
    xpReward: 210,
    description: '悬浮微光铜环的古代测绘星盘，拨动星轨即可点亮本层全部未知房间与裂墙秘宝方位。',
  }),
  crystal_spring_alchemist: Object.freeze({
    id: 'crystal_spring_alchemist',
    nameZh: '荧光灵泉炼金遗灶',
    bannerTitleZh: '特殊奇遇：灵泉圣药萃炼',
    icon: V10_ICON_KEYS.POTION,
    accentHex: 0x2dd4bf,
    buffId: 'alchemist_vital_aegis',
    healsPartyFull: true,
    tempHpBonus: 18,
    poiseDamageBonus: 6,
    goldBonus: 80,
    xpReward: 190,
    description: '引接地下荧光灵泉的古铜蒸馏器皿，饮下凝结的澄澈灵液可令全队生命充盈并披覆护体圣障。',
  }),
});

/* ============================================================================
 * 4. Shared Geometry Cache & High-Precision 3D Sculpting Primitives
 *    (V13 Next-Gen 0.042m ~ 0.048m High-Density Micro-Voxel Artistry)
 * ========================================================================== */

const BOSS_PART_CACHE = new Map();
const PROP_GEOMETRY_CACHE = new Map();
let _sharedLabyrinthMats = null;

export function getSharedLabyrinthMaterials(materials = null) {
  if (materials && (materials.pbrMaterial || materials.solidMaterial)) {
    return {
      pbrMaterial: materials.pbrMaterial || materials.solidMaterial,
      emissiveMaterial: materials.emissiveMaterial || createVoxelEmissiveMaterial(),
    };
  }
  if (!_sharedLabyrinthMats) {
    _sharedLabyrinthMats = {
      pbrMaterial: createVoxelPBRMaterial(),
      emissiveMaterial: createVoxelEmissiveMaterial(),
    };
  }
  return _sharedLabyrinthMats;
}

function shadeHexColor(hex, factor = 1.0) {
  const c = Number(hex) & 0xffffff;
  const r = Math.max(2, Math.min(255, Math.round(((c >> 16) & 0xff) * factor)));
  const g = Math.max(2, Math.min(255, Math.round(((c >> 8) & 0xff) * factor)));
  const b = Math.max(2, Math.min(255, Math.round((c & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function mixHexColor(hexA, hexB, t = 0.5) {
  const k = Math.max(0, Math.min(1, Number(t) || 0));
  const a = Number(hexA) & 0xffffff;
  const b = Number(hexB) & 0xffffff;
  const r = Math.round(((a >> 16) & 0xff) * (1 - k) + ((b >> 16) & 0xff) * k);
  const g = Math.round(((a >> 8) & 0xff) * (1 - k) + ((b >> 8) & 0xff) * k);
  const bl = Math.round((a & 0xff) * (1 - k) + (b & 0xff) * k);
  return (r << 16) | (g << 8) | bl;
}

function hash2DInt(x, z, seed = 1337) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function markNonTerrainPropHierarchy(rootObj, disableRaycast = false) {
  if (!rootObj || typeof rootObj.traverse !== 'function') return rootObj;
  const noopRaycast = () => {};
  rootObj.traverse((node) => {
    node.userData = node.userData || {};
    node.userData.isActorMesh = true;
    if (disableRaycast && node.isMesh) {
      node.raycast = noopRaycast;
    }
  });
  return rootObj;
}

function getCachedVoxelPart(cacheMap, cacheKey, voxelSize, originOffset, sculptFn) {
  let entry = cacheMap.get(cacheKey);
  if (entry) return entry;
  const vol = sculptFn();
  const built = buildGreedyVoxelGeometry(vol, voxelSize, originOffset);
  entry = Object.freeze({
    cacheKey,
    solidGeometry: built.geometry,
    emissiveGeometry: built.emissiveGeometry || null,
    hasSolid: built.stats.solidQuads > 0,
    hasEmissive: Boolean(built.emissiveGeometry && built.stats.emissiveQuads > 0),
    stats: built.stats,
  });
  cacheMap.set(cacheKey, entry);
  return entry;
}

function instantiateCachedPartPivot(pivotName, px, py, pz, entry, mats) {
  const pivot = new THREE.Group();
  pivot.name = pivotName;
  pivot.position.set(px, py, pz);
  if (entry.hasSolid && entry.solidGeometry) {
    const sm = new THREE.Mesh(entry.solidGeometry, mats.pbrMaterial);
    sm.name = `${pivotName}_solid`;
    sm.castShadow = true;
    sm.receiveShadow = true;
    sm.userData.isActorMesh = true;
    pivot.add(sm);
  }
  if (entry.hasEmissive && entry.emissiveGeometry) {
    const em = new THREE.Mesh(entry.emissiveGeometry, mats.emissiveMaterial);
    em.name = `${pivotName}_emissive`;
    em.userData.isActorMesh = true;
    pivot.add(em);
  }
  pivot.userData.voxelStats = entry.stats;
  return pivot;
}

function sculptTaperedCapsule(vol, x0, y0, z0, x1, y1, z1, r0, r1, col, mat = MAT_MATTE) {
  const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const steps = Math.max(2, Math.ceil(dist * 2.1));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = r0 + (r1 - r0) * t;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const stepCol = typeof col === 'function' ? col(t, cx, cy, cz) : col;
    if (r <= 0.65) {
      vol.set(Math.round(cx), Math.round(cy), Math.round(cz), stepCol, mat);
    } else {
      vol.sphere(cx, cy, cz, r, stepCol, mat);
    }
  }
}

function sculptBezierHorn3D(vol, p0, p1, p2, r0, r1, baseCol, tipCol, mat = MAT_MATTE, ringPeriod = 3) {
  const chord =
    Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) +
    Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(8, Math.ceil(chord * 2.2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const cx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const cy = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const cz = u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2];
    const ringSwell = ringPeriod > 0 && i % ringPeriod === 0 && t < 0.82 ? 0.34 : 0;
    const r = Math.max(0.48, r0 + (r1 - r0) * t + ringSwell);
    const segCol = ringSwell > 0
      ? shadeHexColor(mixHexColor(baseCol, tipCol, t), 0.82)
      : mixHexColor(baseCol, tipCol, Math.pow(t, 1.35));
    if (r <= 0.65) {
      vol.set(Math.round(cx), Math.round(cy), Math.round(cz), segCol, mat);
    } else {
      vol.sphere(cx, cy, cz, r, segCol, mat);
    }
  }
}

function sculptLayeredSamuraiPauldron(vol, shoulderX, topY, centerZ, sideSign, plateHex, trimHex, rivetHex) {
  // 4 overlapping curved lamellar shoulder-armor tiers (Sode / Gothic Spaulder)
  const darkPlate = shadeHexColor(plateHex, 0.76);
  for (let tier = 0; tier < 4; tier++) {
    const ty = topY - tier * 3.1;
    const radX = 4.2 + tier * 0.45;
    const radZ = 5.4 - tier * 0.15;
    const cx = shoulderX + sideSign * (1.2 + tier * 0.72);
    for (let dz = -Math.ceil(radZ); dz <= Math.ceil(radZ); dz++) {
      const nz = dz / radZ;
      const archDrop = Math.round(nz * nz * 1.8);
      for (let dx = 0; dx <= Math.ceil(radX); dx++) {
        const px = Math.round(cx + sideSign * dx * 0.65);
        const py = Math.round(ty - archDrop - dx * 0.38);
        const pz = Math.round(centerZ + dz);
        const isEdge = Math.abs(dz) >= Math.floor(radZ) || dx >= Math.floor(radX);
        const col = isEdge ? trimHex : ((tier & 1) === 0 ? plateHex : darkPlate);
        vol.box(px, py - 1, pz, px, py, pz, col, MAT_METAL);
        if (!isEdge && dx === Math.floor(radX * 0.55) && Math.abs(dz) % 3 === 0) {
          vol.set(px + sideSign, py, pz, rivetHex, MAT_METAL);
        }
      }
    }
  }
}

function sculptPleatedTatteredCapeVolume(capeHex, trimHex, glowHex = 0) {
  const vol = new MicroVoxelVolume(30, 42, 10);
  const darkFold = shadeHexColor(capeHex, 0.66);
  const midFold = shadeHexColor(capeHex, 0.86);
  const hiFold = shadeHexColor(capeHex, 1.12);

  for (let x = 2; x <= 27; x++) {
    const nx = (x - 14.5) / 13.0;
    // Asymmetric battle-torn bottom hem with jagged V-rips
    const tearWave =
      Math.sin(x * 1.15) * 2.4 +
      Math.cos(x * 2.35) * 1.8 +
      (x % 7 === 0 ? 3.5 : 0);
    const minY = Math.max(1, Math.round(2 + tearWave + Math.abs(nx) * 2.2));
    for (let y = minY; y <= 39; y++) {
      const vFrac = (40 - y) / 39;
      // 5 deep 3D sinusoidal vertical drapery pleats flaring outward toward the bottom
      const pleat = Math.sin(nx * Math.PI * 3.2 + vFrac * 0.65);
      const flareZ = Math.round(4.2 - vFrac * 2.1 + pleat * (0.9 + vFrac * 1.45));
      const pz = Math.max(1, Math.min(8, flareZ));
      const isBorder = x <= 3 || x >= 26 || y <= minY + 1 || y >= 38;
      const col = isBorder
        ? (y <= minY + 1 ? darkFold : trimHex)
        : pleat > 0.35
          ? hiFold
          : pleat < -0.35
            ? darkFold
            : midFold;
      const mat = isBorder && y > minY + 1 ? MAT_METAL : MAT_MATTE;
      vol.box(x, y, pz, x, y, Math.min(9, pz + 1), col, mat);
    }
  }
  // Ornate shoulder clasps at top corners
  vol.sphere(6, 38, 6, 2.1, trimHex, MAT_METAL);
  vol.sphere(23, 38, 6, 2.1, trimHex, MAT_METAL);
  if (glowHex) {
    vol.set(6, 38, 8, glowHex, MAT_EMISSIVE);
    vol.set(23, 38, 8, glowHex, MAT_EMISSIVE);
  }
  return vol;
}

/* ============================================================================
 * 5. Bespoke 0.042m ~ 0.048m 3D Micro-Voxel Sculptor & Phase-2 Animator
 *    for All 18 Small / Medium / Large Labyrinth Bosses
 * ========================================================================== */

const BOSS_ARCHETYPE_VISUAL_PROFILES = Object.freeze({
  boss_sm_shadow_kobold_fang: {
    armorA: 0x1e2433, armorB: 0x333c4d, skin: 0x543828, trim: 0xb91c1c, glow: 0xf43f5e,
    headStyle: 'kobold_snout', legStyle: 'digitigrade_kobold', chestStyle: 'assassin_harness',
    capeHex: 0x15151c, rightWeapon: 'reverse_dagger', leftWeapon: 'reverse_dagger',
    p2Style: 'phantom_twin_blades',
  },
  boss_sm_clockwork_valkyrie: {
    armorA: 0xe2e8f0, armorB: 0x94a3b8, skin: 0xf8fafc, trim: 0xd4a843, glow: 0x38bdf8,
    headStyle: 'gear_valkyrie_crest', legStyle: 'valkyrie_greaves', chestStyle: 'clockwork_corset',
    capeHex: 0, rightWeapon: 'veinsilver_rapier', leftWeapon: 'buckler_shield',
    hasClockworkKey: true, p2Style: 'mechanical_light_wings',
  },
  boss_sm_crimson_vampire_duelist: {
    armorA: 0x17161d, armorB: 0x7f1d1d, skin: 0xebe6e8, trim: 0xd4af37, glow: 0xe11d48,
    headStyle: 'vampire_high_collar', legStyle: 'noble_boots', chestStyle: 'vampire_doublet',
    capeHex: 0x6e0f29, rightWeapon: 'crimson_rapier', leftWeapon: 'blood_chalice_orb',
    p2Style: 'crimson_bat_wings',
  },
  boss_sm_lich_archmage: {
    armorA: 0x1e1b4b, armorB: 0x312e81, skin: 0xded9ce, trim: 0xd4af37, glow: 0x2dd4bf,
    headStyle: 'lich_soul_crown', legStyle: 'floating_robe', chestStyle: 'lich_ribcage_vestment',
    capeHex: 0x1b163b, rightWeapon: 'crystal_orb_staff', leftWeapon: 'soul_tome',
    floatingRobe: true, p2Style: 'orbiting_soul_skulls',
  },
  boss_sm_myconid_plague_lord: {
    armorA: 0x4c1d95, armorB: 0x6d28d9, skin: 0xc4b5fd, trim: 0x10b981, glow: 0xd946ef,
    headStyle: 'giant_mushroom_cap', legStyle: 'fungal_stalk', chestStyle: 'myconid_carapace',
    capeHex: 0, rightWeapon: 'spore_censer_staff', leftWeapon: 'crystal_cluster_claw',
    p2Style: 'toxic_spore_halo',
  },
  boss_sm_frost_goblin_king: {
    armorA: 0x1e3a5f, armorB: 0xe2e8f0, skin: 0x457355, trim: 0x38bdf8, glow: 0x67e8f9,
    headStyle: 'goblin_ice_crown_wolf_pelt', legStyle: 'fur_boots', chestStyle: 'wolf_pelt_brigandine',
    capeHex: 0xdbeafe, rightWeapon: 'frost_crystal_longbow', leftWeapon: 'ice_arrow_draw',
    p2Style: 'blizzard_bow_wings',
  },

  boss_md_twin_headed_ogre: {
    armorA: 0x44403c, armorB: 0x7c2d12, skin: 0x8a4b29, trim: 0xd97706, glow: 0xff5917,
    headStyle: 'ogre_roar_and_chant_twin', legStyle: 'heavy_pillar', chestStyle: 'ogre_gutplate',
    capeHex: 0, rightWeapon: 'magma_warhammer', leftWeapon: 'spiked_fist',
    isTwinHeaded: true, p2Style: 'magma_eruption_horns',
  },
  boss_md_six_armed_guardian: {
    armorA: 0x4d7365, armorB: 0x854d0e, skin: 0xb8863b, trim: 0xfbbf24, glow: 0xfde047,
    headStyle: 'bronze_sword_saint_mask', legStyle: 'armored_sabaton', chestStyle: 'asura_mandala',
    capeHex: 0, rightWeapon: 'golden_khopesh', leftWeapon: 'golden_khopesh',
    isSixArmed: true, p2Style: 'solar_blade_overdrive',
  },
  boss_md_headless_dullahan: {
    armorA: 0x1c1c24, armorB: 0x2d2d38, skin: 0x09090b, trim: 0x718096, glow: 0x38bdf8,
    headStyle: 'headless_neck_flame', legStyle: 'armored_sabaton', chestStyle: 'gothic_fluted_plate',
    capeHex: 0x161f30, rightWeapon: 'pitch_black_lance', leftWeapon: 'ghostfire_severed_helm',
    isHeadlessDullahan: true, p2Style: 'hellfire_lance_aura',
  },
  boss_md_harpy_storm_queen: {
    armorA: 0x1d4ed8, armorB: 0xd4af37, skin: 0xfde68a, trim: 0xfbbf24, glow: 0x60a5fa,
    headStyle: 'harpy_feathered_tiara', legStyle: 'talon_legs', chestStyle: 'harpy_plumage_cuirass',
    capeHex: 0, rightWeapon: 'wind_thunder_harp', leftWeapon: 'storm_talon',
    hasHarpyWings: true, talonLegs: true, p2Style: 'storm_feather_ring',
  },
});

function buildHighResArmAndWeaponVolume(prof, sideKey, weaponKind) {
  const isNodachi = weaponKind === 'crimson_nodachi_drawn';
  const sy = isNodachi ? 66 : 52;
  const sz = isNodachi ? 42 : 38;
  const vol = new MicroVoxelVolume(26, sy, sz);
  const glowHex = prof.glow;
  const isLeft = sideKey.startsWith('L');

  // 1. High-density sculpted upper arm, elbow couter, layered vambrace & gauntlet
  // Shoulder pivot sits at (13, 28, 16)
  sculptTaperedCapsule(vol, 13, 29, 16, 13, 21, 17, 4.1, 3.4, shadeHexColor(prof.armorB, 0.92), MAT_MATTE);
  // Elbow armor couter with wing guard
  vol.ellipsoid(13, 20.5, 16.5, 3.9, 2.8, 3.9, prof.trim, MAT_METAL);
  // Forearm vambrace reaching forward-downward to weapon grip at (13, 15, 20)
  sculptTaperedCapsule(vol, 13, 20, 17, 13, 15, 20, 3.6, 3.0, prof.armorA, MAT_METAL);
  vol.sphere(13, 14.5, 20.5, 3.1, shadeHexColor(prof.armorA, 0.8), MAT_METAL);

  if (weaponKind === 'reverse_dagger') {
    // Grip & pommel ring
    sculptTaperedCapsule(vol, 13, 12, 20.5, 13, 19, 20.5, 1.3, 1.3, 0x5c2d16, MAT_MATTE);
    vol.cylinder(13, 20.5, 18.5, 20.5, 2.2, 2.2, 0xd4af37, MAT_METAL);
    vol.box(10, 11, 18, 16, 12, 23, 0xb91c1c, MAT_METAL);
    // Reverse-curved serrated assassin kukri blade sweeping downward & backward
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const by = 11 - t * 10;
      const bz = 20.5 - Math.sin(t * 1.45) * 9.5;
      vol.box(12, Math.round(by), Math.round(bz), 14, Math.round(by + 1), Math.round(bz + 2), 0x64748b, MAT_METAL);
      vol.set(13, Math.round(by), Math.round(bz - 1), 0xe2e8f0, MAT_METAL);
      if (i % 2 === 0) vol.set(13, Math.round(by), Math.round(bz + 2), glowHex, MAT_EMISSIVE);
    }
  } else if (weaponKind === 'veinsilver_rapier' || weaponKind === 'crimson_rapier') {
    const isCrimson = weaponKind === 'crimson_rapier';
    const bladeCol = isCrimson ? 0xfecdd3 : 0xf1f5f9;
    const spineCol = isCrimson ? 0x9f1239 : 0x94a3b8;
    // Leather-wrapped grip + ornate swept filigree basket cup-hilt
    sculptTaperedCapsule(vol, 13, 8, 20.5, 13, 16, 20.5, 1.3, 1.4, 0x3b180c, MAT_MATTE);
    vol.sphere(13, 7.2, 20.5, 2.0, 0xd4af37, MAT_METAL);
    // Cup guard & sweeping quillons
    vol.ellipsoid(13, 17.2, 20.5, 4.2, 2.6, 4.2, 0xd4af37, MAT_METAL);
    vol.carve(10, 15, 18, 16, 17, 23);
    vol.box(8, 17, 20, 18, 18, 21, 0xfbbf24, MAT_METAL);
    vol.sphere(13, 18, 22, 1.4, glowHex, MAT_EMISSIVE);
    // Long needle-tapered 34-voxel dueling epee blade
    for (let y = 18; y < 51; y++) {
      const thin = y > 43 ? 0 : 1;
      vol.box(13 - thin, y, 20, 13 + thin, y, 21, y > 38 ? bladeCol : spineCol, MAT_METAL);
      vol.set(13, y, 21, bladeCol, MAT_METAL);
      if (y % 3 !== 0) vol.set(13, y, 22, glowHex, MAT_EMISSIVE);
    }
  } else if (weaponKind === 'buckler_shield' || weaponKind === 'iron_round_shield') {
    const isHeavy = weaponKind === 'iron_round_shield';
    const rad = isHeavy ? 13.2 : 9.4;
    const faceBase = isHeavy ? 0x6b1418 : 0xcbd5e1;
    const faceDark = isHeavy ? 0x450a0a : 0x94a3b8;
    const rimGold = 0xd4a843;
    const shieldCx = isLeft ? 7 : 19;
    const dirSign = isLeft ? -1 : 1;
    const cy = 16.5;
    const cz = 21.5;

    for (let y = Math.max(1, Math.floor(cy - rad)); y <= Math.min(sy - 2, Math.ceil(cy + rad)); y++) {
      for (let z = Math.max(2, Math.floor(cz - rad)); z <= Math.min(sz - 2, Math.ceil(cz + rad)); z++) {
        const dy = y - cy;
        const dz = z - cz;
        const d = Math.hypot(dy, dz);
        if (d > rad) continue;
        // True convex 3D domed shield curvature!
        const domeShift = Math.round((1 - (d / rad) * (d / rad)) * (isHeavy ? 3.4 : 2.2));
        const sx0 = shieldCx + dirSign * domeShift;
        const isRim = d >= rad - 2.1;
        const isCrossRib = Math.abs(dy) <= 1.2 || Math.abs(dz) <= 1.2;
        const col = isRim
          ? rimGold
          : isCrossRib
            ? shadeHexColor(rimGold, 0.85)
            : (((y + z) & 3) === 0 ? faceDark : faceBase);
        vol.box(Math.min(sx0, sx0 - dirSign), y, z, Math.max(sx0, sx0 - dirSign), y, z, col, MAT_METAL);
      }
    }
    // 12 perimeter rivets + roaring wolf/gem central shield boss
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2;
      const ry = Math.round(cy + Math.sin(ang) * (rad - 1.0));
      const rz = Math.round(cz + Math.cos(ang) * (rad - 1.0));
      vol.set(shieldCx + dirSign, ry, rz, 0xfef08a, MAT_METAL);
    }
    const apexX = shieldCx + dirSign * (isHeavy ? 4 : 3);
    vol.sphere(apexX, cy, cz, isHeavy ? 3.4 : 2.4, rimGold, MAT_METAL);
    vol.sphere(apexX + dirSign, cy, cz, 1.7, glowHex, MAT_EMISSIVE);
  } else if (weaponKind === 'heavy_bone_axe') {
    // Heavy Serrated Bone-Cleaver Battleaxe
    sculptTaperedCapsule(vol, 13, 3, 20.5, 13, 45, 20.5, 1.7, 2.0, (t) =>
      ((Math.round(t * 20) & 1) === 0 ? 0x4a2c18 : 0x6b3f23), MAT_MATTE);
    vol.cone(13, 20.5, 3, 0, 2.3, 0.4, 0xc89b3c, MAT_METAL);
    vol.cylinder(13, 20.5, 31, 43, 2.6, 2.6, 0x92400e, MAT_METAL);
    // Massive serrated ivory-bone & blackened-steel crescent cleaver head (+Z forward & -Z back spike)
    for (let y = 26; y <= 48; y++) {
      const ny = (y - 37) / 11;
      const flare = Math.round(ny * ny * 4.2);
      const zFront = Math.min(sz - 2, 31 + flare);
      for (let z = 22; z <= zFront; z++) {
        const edgeDist = zFront - z;
        const thickness = edgeDist <= 2 ? 0 : edgeDist <= 5 ? 1 : 2;
        const isSerratedNotch = edgeDist === 0 && (y % 4 === 1);
        if (isSerratedNotch) continue;
        const col =
          edgeDist <= 2
            ? 0xf5f5f0 // razor ivory bone edge
            : edgeDist <= 6
              ? 0xd6d1c4 // carved bone plate
              : 0x27272a; // forged dark iron core
        const mat = edgeDist <= 6 && edgeDist > 1 ? MAT_MATTE : MAT_METAL;
        vol.box(13 - thickness, y, z, 13 + thickness, y, z, col, mat);
      }
    }
    // Rear armor-piercing bone beak spike
    sculptBezierHorn3D(vol, [13, 38, 19], [13, 39, 12], [13, 34, 7], 2.5, 0.6, 0xe7e2d5, 0xfafaf9, MAT_MATTE, 2);
    vol.sphere(13, 37, 23, 1.9, glowHex, MAT_EMISSIVE);
  } else if (weaponKind === 'crimson_nodachi_drawn') {
    // Curved Heavy Two-Handed Greatsaber
    // Long diamond-wrapped two-handed Tsuka hilt
    for (let y = 2; y <= 17; y++) {
      const col = (y & 1) === 0 ? 0x18181b : 0x7f1d1d;
      vol.box(12, y, 19, 14, y, 22, col, MAT_MATTE);
    }
    vol.sphere(13, 1.5, 20.5, 2.0, 0xd4a843, MAT_METAL);
    // Ornate golden wheel Tsuba handguard & Habaki blade collar
    vol.box(9, 18, 16, 17, 19, 25, 0xd4a843, MAT_METAL);
    vol.box(12, 20, 19, 14, 22, 22, 0xfbbf24, MAT_METAL);
    // Sweeping parabolic curved Nodachi blade with dark steel spine, glowing scarlet blood-groove (Bo-Hi) & razor edge!
    for (let i = 0; i < 43; i++) {
      const t = i / 42;
      const y = 22 + i;
      const curveZ = Math.round(19 + t * t * 13.5);
      // Darkened folded-steel spine (Mune)
      vol.box(12, y, curveZ - 1, 14, y, curveZ, 0x27272a, MAT_METAL);
      // Recessed blazing crimson blood-groove (Bo-Hi) along sides
      vol.box(12, y, curveZ + 1, 14, y, curveZ + 2, 0xdc2626, MAT_EMISSIVE);
      // Incandescent scarlet-white razor cutting edge (Ha)
      const edgeCol = t > 0.72 ? 0xfff1f2 : 0xf43f5e;
      vol.set(13, y, curveZ + 3, edgeCol, MAT_EMISSIVE);
      if (i < 39) vol.set(13, y, curveZ + 4, 0xfecdd3, MAT_EMISSIVE);
    }
  } else if (weaponKind === 'blood_chalice_orb') {
    vol.cylinder(13, 21, 14, 17, 3.0, 1.4, 0xd4af37, MAT_METAL);
    vol.cylinder(13, 21, 17, 22, 1.2, 1.4, 0xd4af37, MAT_METAL);
    vol.cylinder(13, 21, 22, 28, 1.6, 4.2, 0xd4af37, MAT_METAL);
    vol.sphere(13, 31, 21, 3.4, 0xe11d48, MAT_EMISSIVE);
    vol.sphere(13, 35, 21, 1.4, 0xfda4af, MAT_EMISSIVE);
  } else if (weaponKind === 'crystal_orb_staff' || weaponKind === 'spore_censer_staff') {
    const isSpore = weaponKind === 'spore_censer_staff';
    const shaftCol = isSpore ? 0x4c1d95 : 0x4a2e1b;
    sculptTaperedCapsule(vol, 13, 2, 20.5, 13, 39, 20.5, 1.5, 1.9, shaftCol, MAT_MATTE);
    // Crooked dragon-claw / fungal-crown cradle framing the levitating arcane orb
    sculptBezierHorn3D(vol, [13, 38, 20.5], [7, 43, 20.5], [10, 49, 20.5], 1.8, 0.7, 0xd4af37, 0xfef08a, MAT_METAL, 0);
    sculptBezierHorn3D(vol, [13, 38, 20.5], [19, 43, 20.5], [16, 49, 20.5], 1.8, 0.7, 0xd4af37, 0xfef08a, MAT_METAL, 0);
    vol.sphere(13, 44.5, 20.5, 3.8, glowHex, MAT_EMISSIVE);
    if (isSpore) {
      vol.sphere(13, 35, 25, 2.2, 0x10b981, MAT_EMISSIVE);
    }
  } else if (weaponKind === 'soul_tome') {
    // Open levitating Forbidden Grimoire with glowing rune pages
    vol.box(7, 17, 19, 19, 19, 28, 0x31102f, MAT_MATTE);
    vol.box(8, 19, 20, 12, 21, 27, 0xfef3c7, MAT_MATTE);
    vol.box(14, 19, 20, 18, 21, 27, 0xfef3c7, MAT_MATTE);
    vol.set(10, 21, 23, glowHex, MAT_EMISSIVE);
    vol.set(16, 21, 24, glowHex, MAT_EMISSIVE);
    vol.sphere(13, 25, 23.5, 1.8, glowHex, MAT_EMISSIVE);
  } else if (weaponKind === 'frost_crystal_longbow') {
    // Sculpted recurve glacial crystal longbow
    sculptBezierHorn3D(vol, [13, 18, 23], [13, 32, 31], [13, 47, 17], 2.2, 0.9, 0x38bdf8, 0xe0f2fe, MAT_EMISSIVE, 3);
    sculptBezierHorn3D(vol, [13, 18, 23], [13, 9, 30], [13, 1, 16], 2.2, 0.9, 0x38bdf8, 0xe0f2fe, MAT_EMISSIVE, 3);
    vol.line(13, 2, 16, 13, 46, 17, 0.6, 0xf0f9ff, MAT_MATTE);
    // Knocked frost crystal arrow
    vol.line(13, 20, 16, 13, 20, 35, 0.8, 0x67e8f9, MAT_EMISSIVE);
  } else if (weaponKind === 'magma_warhammer') {
    sculptTaperedCapsule(vol, 13, 2, 20.5, 13, 38, 20.5, 1.8, 2.2, 0x3f3f46, MAT_METAL);
    // Colossal chamfered volcanic obsidian maul head cracked with white-hot lava
    vol.box(4, 35, 10, 22, 48, 31, 0x1c1917, MAT_METAL);
    vol.box(6, 37, 8, 20, 46, 33, 0x292524, MAT_MATTE);
    vol.box(5, 40, 9, 21, 43, 32, 0xff5917, MAT_EMISSIVE);
    vol.box(11, 36, 8, 15, 47, 33, 0xfbbf24, MAT_EMISSIVE);
  } else if (weaponKind === 'spiked_fist') {
    vol.sphere(13, 13, 22, 5.2, 0x27272a, MAT_METAL);
    for (const sxOff of [9, 13, 17]) {
      vol.cone(sxOff, 26, 13, 18, 1.6, 0.3, 0xff5917, MAT_EMISSIVE);
    }
  } else if (weaponKind === 'golden_khopesh') {
    sculptTaperedCapsule(vol, 13, 7, 20.5, 13, 16, 20.5, 1.4, 1.5, 0x78350f, MAT_MATTE);
    vol.box(9, 16, 18, 17, 18, 23, 0xd4af37, MAT_METAL);
    // Sickle-curved Egyptian/Asura golden khopesh saber blade
    for (let i = 0; i < 31; i++) {
      const t = i / 30;
      const y = 18 + i;
      const cz = Math.round(20 + Math.sin(t * Math.PI * 1.15) * 6.5);
      vol.box(12, y, cz - 1, 14, y, cz + 1, 0xd97706, MAT_METAL);
      vol.box(13, y, cz + 1, 13, y, cz + 3, 0xfde047, MAT_METAL);
      if (i > 12) vol.set(13, y, cz + 3, glowHex, MAT_EMISSIVE);
    }
  } else if (weaponKind === 'pitch_black_lance') {
    sculptTaperedCapsule(vol, 13, 2, 20.5, 13, 17, 20.5, 1.6, 1.8, 0x27272a, MAT_METAL);
    // Heavy jousting vamplate hand-cone + spiral-fluted dread lance spire
    vol.cone(13, 20.5, 17, 24, 6.2, 2.6, 0x3f3f46, MAT_METAL);
    vol.cone(13, 20.5, 24, 51, 3.6, 0.4, 0x18181b, MAT_METAL);
    for (let i = 0; i < 26; i++) {
      const ang = i * 0.55;
      const r = 3.2 * (1 - i / 28);
      vol.set(Math.round(13 + Math.cos(ang) * r), 24 + i, Math.round(20.5 + Math.sin(ang) * r), glowHex, MAT_EMISSIVE);
    }
  } else if (weaponKind === 'ghostfire_severed_helm') {
    // Dullahan's cradled Gothic black-knight helmet blazing with eerie cyan-blue ghostfire!
    vol.ellipsoid(13, 15, 23, 5.6, 6.2, 6.2, 0x1e2028, MAT_METAL);
    sculptBezierHorn3D(vol, [8, 18, 22], [3, 22, 19], [5, 28, 25], 2.0, 0.5, 0x52525b, 0x94a3b8, MAT_METAL, 2);
    sculptBezierHorn3D(vol, [18, 18, 22], [23, 22, 19], [21, 28, 25], 2.0, 0.5, 0x52525b, 0x94a3b8, MAT_METAL, 2);
    // Visor T-slit & blazing ghostfire eyes + rising soulflame plume
    vol.box(9, 15, 28, 12, 17, 29, 0x38bdf8, MAT_EMISSIVE);
    vol.box(14, 15, 28, 17, 17, 29, 0x38bdf8, MAT_EMISSIVE);
    vol.cone(13, 23, 20, 35, 4.5, 0.6, 0x38bdf8, MAT_EMISSIVE);
  } else if (weaponKind === 'wind_thunder_harp') {
    // Sculpted Winged Golden Storm-Harp with glowing lightning strings
    sculptTaperedCapsule(vol, 13, 11, 16, 13, 36, 16, 1.8, 2.2, 0xd4af37, MAT_METAL);
    sculptBezierHorn3D(vol, [13, 11, 16], [13, 12, 29], [13, 24, 34], 2.0, 1.6, 0xd4af37, 0xfbbf24, MAT_METAL, 0);
    sculptBezierHorn3D(vol, [13, 36, 16], [13, 38, 28], [13, 24, 34], 2.2, 1.5, 0xfbbf24, 0xfde047, MAT_METAL, 0);
    for (const szStr of [19, 22, 25, 28, 31]) {
      vol.line(13, 13, szStr, 13, 35 - Math.floor((szStr - 19) * 0.6), szStr, 0.5, 0x60a5fa, MAT_EMISSIVE);
    }
  } else {
    // Glowing crystal / storm talon claws
    for (const cxOff of [10, 13, 16]) {
      sculptBezierHorn3D(vol, [cxOff, 14, 21], [cxOff, 10, 27], [cxOff, 5, 29], 1.3, 0.4, prof.trim, glowHex, MAT_EMISSIVE, 0);
    }
  }
  return vol;
}

function buildHighResBossTorsoVolume(prof) {
  const isOgre = prof.chestStyle === 'ogre_gutplate';
  const sx = isOgre ? 40 : 36;
  const sy = isOgre ? 44 : 42;
  const sz = isOgre ? 30 : 28;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = sx * 0.5;
  const cz = sz * 0.5;

  const darkArmor = shadeHexColor(prof.armorA, 0.74);
  const hiArmor = shadeHexColor(prof.armorA, 1.16);
  const darkSub = shadeHexColor(prof.armorB, 0.78);

  // 1. Anatomical Pelvis, Tapered Waist & Muscular Ribcage Core
  vol.ellipsoid(cx, 10, cz, isOgre ? 13.5 : 9.8, 7.5, isOgre ? 10.5 : 7.4, darkSub, MAT_MATTE);
  vol.ellipsoid(cx, 18, cz, isOgre ? 14.2 : 9.4, 8.2, isOgre ? 11.2 : 7.2, prof.armorB, MAT_MATTE);
  vol.ellipsoid(cx, 28, cz, isOgre ? 15.2 : 12.2, 10.8, isOgre ? 10.8 : 8.6, isOgre ? prof.skin : prof.armorA, isOgre ? MAT_MATTE : MAT_METAL);
  // Neck & armored gorget collar
  vol.cylinder(cx, cz, 35, sy - 1, 5.6, 4.8, darkArmor, MAT_METAL);
  vol.cylinder(cx, cz, 36, 38, 6.6, 6.2, prof.trim, MAT_METAL);

  // 2. Sculpted Hinged Waist Tassets / Samurai Kusazuri Faulds (y = 1..12)
  for (let panel = 0; panel < 4; panel++) {
    const isFrontBack = panel < 2;
    const dir = panel % 2 === 0 ? 1 : -1;
    for (let tier = 0; tier < 3; tier++) {
      const ty = 10 - tier * 3;
      if (isFrontBack) {
        const pz = Math.round(cz + dir * (7.2 + tier * 0.65));
        vol.box(cx - 7, ty - 1, pz, cx + 7, ty + 1, pz + dir, (tier & 1) === 0 ? prof.armorA : darkArmor, MAT_METAL);
        vol.box(cx - 7, ty - 1, pz, cx + 7, ty - 1, pz + dir, prof.trim, MAT_METAL);
      } else {
        const px = Math.round(cx + dir * (9.5 + tier * 0.65));
        vol.box(px, ty - 1, cz - 6, px + dir, ty + 1, cz + 6, (tier & 1) === 0 ? prof.armorA : darkArmor, MAT_METAL);
        vol.box(px, ty - 1, cz - 6, px + dir, ty - 1, cz + 6, prof.trim, MAT_METAL);
      }
    }
  }
  // Ornate war-belt & central buckle
  vol.cylinder(cx, cz, 11, 14, isOgre ? 14.8 : 10.4, isOgre ? 14.5 : 10.2, prof.trim, MAT_METAL);
  vol.sphere(cx, 12.5, cz + (isOgre ? 14.2 : 10.0), 2.4, prof.glow, MAT_EMISSIVE);

  // 3. Layered Multi-Tier Shoulder Pauldrons (Sode / Gothic Spaulders)
  sculptLayeredSamuraiPauldron(vol, 6, 37, cz, -1, prof.armorA, prof.trim, 0xfef08a);
  sculptLayeredSamuraiPauldron(vol, sx - 7, 37, cz, 1, prof.armorA, prof.trim, 0xfef08a);

  // 4. Archetype-Specific Sculpted Chest Armor & Relief Details
  if (prof.chestStyle === 'heavy_lamellar_cuirass') {
    // Layered crimson-lacquered Samurai Do breastplate slats + golden cord lacing + wolf-crest bronze medallion + diagonal sword baldric
    for (let row = 0; row < 5; row++) {
      const ry = 16 + row * 3.6;
      vol.ellipsoid(cx, ry, cz + 1.5, 11.4, 2.1, 8.2, (row & 1) === 0 ? hiArmor : prof.armorA, MAT_METAL);
      for (const lx of [cx - 7, cx - 3, cx + 3, cx + 7]) {
        vol.set(Math.round(lx), Math.round(ry + 1), Math.round(cz + 8.8), prof.trim, MAT_METAL);
      }
    }
    // Diagonal dark-leather & gold baldric strap holding the back-sheathed Crimson Nodachi
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const bx = Math.round(cx - 9 + t * 18);
      const by = Math.round(35 - t * 18);
      vol.box(bx - 1, by, Math.round(cz + 7.5), bx + 1, by + 1, Math.round(cz + 9.2), 0x3b1d11, MAT_MATTE);
      vol.box(bx - 1, by, Math.round(cz - 9.2), bx + 1, by + 1, Math.round(cz - 7.5), 0x3b1d11, MAT_MATTE);
    }
    // Wolf-fang gilded pectoral crest + glowing crimson core
    vol.ellipsoid(cx, 28, cz + 8.5, 4.2, 3.2, 2.0, prof.trim, MAT_METAL);
    vol.sphere(cx, 28, cz + 9.8, 1.8, prof.glow, MAT_EMISSIVE);
    // Fur-trimmed warlord collar mantle
    vol.ellipsoid(cx, 37, cz - 1, 10.5, 2.8, 8.8, 0x3f2e26, MAT_MATTE);
  } else if (prof.chestStyle === 'clockwork_corset') {
    // Silver filigree Valkyrie corset + exposed golden clockwork escapement gears in chest window
    vol.cylinder(cx, cz + 7.5, 22, 31, 4.2, 4.2, 0xd4a843, MAT_METAL);
    vol.sphere(cx, 26.5, cz + 8.4, 2.4, 0x38bdf8, MAT_EMISSIVE);
  } else if (prof.chestStyle === 'lich_ribcage_vestment') {
    // Exposed skeletal ivory ribs & glowing turquoise soul-phylactery heart!
    vol.carve(cx - 5, 19, cz + 4, cx + 5, 32, cz + 10);
    vol.sphere(cx, 26, cz + 4.5, 3.2, prof.glow, MAT_EMISSIVE);
    for (let r = 0; r < 4; r++) {
      const ry = 20 + r * 3;
      sculptTaperedCapsule(vol, cx - 6, ry, cz + 6, cx - 1.5, ry - 0.5, cz + 8.2, 1.1, 0.8, 0xe7e5e4, MAT_MATTE);
      sculptTaperedCapsule(vol, cx + 6, ry, cz + 6, cx + 1.5, ry - 0.5, cz + 8.2, 1.1, 0.8, 0xe7e5e4, MAT_MATTE);
    }
  } else if (prof.chestStyle === 'wolf_pelt_brigandine') {
    // Thick white dire-wolf fur mantle draped over shoulders & upper chest
    vol.ellipsoid(cx, 35, cz, 14.0, 4.5, 10.5, 0xf1f5f9, MAT_MATTE);
    vol.ellipsoid(cx, 33, cz + 4, 11.5, 3.8, 7.5, 0xe2e8f0, MAT_MATTE);
  } else if (prof.chestStyle === 'ogre_gutplate') {
    // Heavy iron volcano-skull belly-plate + glowing molten lava scars across muscular chest
    vol.ellipsoid(cx, 18, cz + 8.5, 9.5, 8.0, 4.5, 0x27272a, MAT_METAL);
    vol.sphere(cx, 18, cz + 12.2, 2.8, 0xff5917, MAT_EMISSIVE);
    vol.line(cx - 7, 33, cz + 8, cx - 2, 27, cz + 9.5, 1.0, 0xff5917, MAT_EMISSIVE);
    vol.line(cx + 7, 33, cz + 8, cx + 2, 27, cz + 9.5, 1.0, 0xff5917, MAT_EMISSIVE);
  } else if (prof.chestStyle === 'gothic_fluted_plate') {
    // Gothic Maximilian fluted chest ribs + blazing cyan-blue ghostfire rising from severed neck!
    for (let fx = -6; fx <= 6; fx += 3) {
      vol.line(cx + fx, 16, cz + 7.8, cx + fx * 1.2, 33, cz + 8.5, 0.9, prof.trim, MAT_METAL);
    }
    vol.sphere(cx, 27, cz + 8.6, 2.0, prof.glow, MAT_EMISSIVE);
  } else {
    // Noble brocade / Dharma mandala / myconid crystal chest crest
    vol.ellipsoid(cx, 27, cz + 7.8, 4.5, 4.5, 2.0, prof.trim, MAT_METAL);
    vol.sphere(cx, 27, cz + 9.0, 2.0, prof.glow, MAT_EMISSIVE);
  }

  return vol;
}

function buildHighResBossHeadVolume(prof, variantKey = 'main') {
  const vol = new MicroVoxelVolume(34, 36, 36);
  const cx = 17;
  const cz = 15;

  if (prof.headStyle === 'headless_neck_flame') {
    // Dullahan's spiked black-steel gorget collar erupting a multi-tongue spectral ghostfire vortex!
    vol.cylinder(cx, cz, 0, 5, 7.2, 6.2, 0x1e2028, MAT_METAL);
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2;
      vol.cone(cx + Math.cos(ang) * 6.4, cz + Math.sin(ang) * 6.4, 4, 8, 1.2, 0.3, 0x718096, MAT_METAL);
    }
    vol.cone(cx, cz, 3, 27, 5.6, 0.8, 0x38bdf8, MAT_EMISSIVE);
    vol.cone(cx - 2, cz + 1, 4, 21, 3.2, 0.5, 0x818cf8, MAT_EMISSIVE);
    vol.cone(cx + 2.5, cz - 1, 4, 23, 3.0, 0.5, 0x67e8f9, MAT_EMISSIVE);
    return vol;
  }

  if (prof.headStyle === 'warlord_spangenhelm' || prof.headStyle === 'kobold_snout') {
    const isWarlordHelm = prof.headStyle === 'warlord_spangenhelm';
    const scaleLight = shadeHexColor(prof.skin, 1.18);
    const scaleDark = shadeHexColor(prof.skin, 0.72);

    // 1. Muscular Lupine/Canine Kobold Cranium, Cheek Jowls & Swept Pointed Wolf Ears
    vol.ellipsoid(cx, 13, cz, 9.6, 9.4, 9.6, prof.skin, MAT_MATTE);
    vol.ellipsoid(cx - 8.5, 10, cz + 1, 3.2, 4.2, 4.5, scaleDark, MAT_MATTE);
    vol.ellipsoid(cx + 8.5, 10, cz + 1, 3.2, 4.2, 4.5, scaleDark, MAT_MATTE);
    // Pointed lupine ears swept back & outward
    sculptTaperedCapsule(vol, cx - 8, 18, cz - 1, cx - 13, 27, cz - 6, 2.8, 0.7, scaleDark, MAT_MATTE);
    sculptTaperedCapsule(vol, cx + 8, 18, cz - 1, cx + 13, 27, cz - 6, 2.8, 0.7, scaleDark, MAT_MATTE);

    // 2. Long Snarling Crimson-Scaled Canine Wolf-Muzzle (+Z) & Parted Roaring Lower Jaw!
    sculptTaperedCapsule(vol, cx, 12.5, cz + 5, cx, 11.2, cz + 17.5, 6.2, 3.5, (t) =>
      ((Math.round(t * 10) & 1) === 0 ? prof.skin : scaleLight), MAT_MATTE);
    // Black wet canine nose pad & nostrils at snout tip
    vol.ellipsoid(cx, 12.4, cz + 18.5, 2.4, 1.8, 1.6, 0x141214, MAT_MATTE);
    // Open roaring lower jaw + crimson inner mouth tongue
    sculptTaperedCapsule(vol, cx, 6.2, cz + 4, cx, 4.0, cz + 15.8, 5.0, 2.8, scaleDark, MAT_MATTE);
    vol.box(cx - 2, 5, cz + 8, cx + 2, 6, cz + 15, 0xbe123c, MAT_MATTE);

    // 3. Rows of Razor-White Upper & Lower Canine Fangs (`森白獠牙`)
    for (const side of [-1, 1]) {
      // Oversized front canine war-tusks (upper descending + lower ascending)
      sculptTaperedCapsule(vol, cx + side * 3.0, 10.2, cz + 15.5, cx + side * 2.8, 6.8, cz + 16.0, 1.05, 0.4, 0xfafaf9, MAT_MATTE);
      sculptTaperedCapsule(vol, cx + side * 2.4, 4.8, cz + 14.8, cx + side * 2.4, 7.8, cz + 15.2, 0.95, 0.35, 0xfafaf9, MAT_MATTE);
      // Secondary jagged premolar fangs along snout sides
      for (const fz of [10.5, 13.0]) {
        vol.box(cx + side * 3, 8, Math.round(cz + fz), cx + side * 3, 9, Math.round(cz + fz), 0xf5f5f0, MAT_MATTE);
        vol.box(cx + side * 3, 5, Math.round(cz + fz - 0.5), cx + side * 3, 6, Math.round(cz + fz - 0.5), 0xe7e5e4, MAT_MATTE);
      }
    }

    // 4. Fierce Blazing Gold-Crimson Beast Eyes (`凌厉发光金红兽瞳`)
    for (const side of [-1, 1]) {
      const ex = cx + side * 4.8;
      vol.box(Math.round(ex - 1.5), 14, cz + 7, Math.round(ex + 1.5), 15, cz + 9, 0xef4444, MAT_EMISSIVE);
      vol.set(Math.round(ex), 14, cz + 10, 0xfde047, MAT_EMISSIVE);
      // Angry slanted armored brow ridge above eye
      vol.line(cx + side * 2, 16, cz + 9, cx + side * 7, 18, cz + 7, 1.1, isWarlordHelm ? 0xc89b3c : 0x1e2433, MAT_METAL);
    }

    if (isWarlordHelm) {
      // 5. Forged Bronze & Dark-Iron Warlord Spangenhelm + Nasal Guard
      vol.ellipsoid(cx, 19.5, cz - 0.5, 10.6, 7.6, 10.6, 0x2b211b, MAT_METAL);
      // Gilded bronze brow coronet, medial helm ridge & 3-tier samurai Shikoro neck-guard plates
      vol.cylinder(cx, cz - 0.5, 16.5, 18.5, 10.9, 10.7, 0xc89b3c, MAT_METAL);
      vol.box(cx - 1, 18, cz - 10, cx + 1, 28, cz + 9, 0xd4a843, MAT_METAL);
      for (let tier = 0; tier < 3; tier++) {
        const syNeck = 14 - tier * 3;
        vol.box(cx - 10 - tier, syNeck, cz - 11 - tier, cx + 10 + tier, syNeck + 1, cz - 4, (tier & 1) === 0 ? 0x7f1d1d : 0xc89b3c, MAT_METAL);
      }
      // Forged Iron-Bronze Nasal Bar (`鼻梁护铁`) descending over snout bridge!
      vol.box(cx - 1, 12, cz + 8, cx + 1, 18, cz + 11, 0xc89b3c, MAT_METAL);
      vol.box(cx - 1, 11, cz + 11, cx + 1, 13, cz + 15, 0x9ca3af, MAT_METAL);
      // Blazing crimson warlord helm plume crest
      sculptBezierHorn3D(vol, [cx, 26, cz + 3], [cx, 33, cz - 1], [cx, 31, cz - 11], 2.2, 0.8, 0xef4444, 0x991b1b, MAT_EMISSIVE, 0);

      // 6. Twin Colossal Sweeping Ivory-White Bone Horns (`双弯象牙白巨型骨角`)!
      vol.sphere(cx - 9.5, 20, cz + 1, 2.8, 0xc89b3c, MAT_METAL);
      vol.sphere(cx + 9.5, 20, cz + 1, 2.8, 0xc89b3c, MAT_METAL);
      sculptBezierHorn3D(vol, [cx - 9.5, 20.5, cz + 1], [1.5, 23.5, cz - 3], [3.5, 34, cz + 11], 3.3, 0.65, 0xf5f5eb, 0xc7c0b0, MAT_MATTE, 3);
      sculptBezierHorn3D(vol, [cx + 9.5, 20.5, cz + 1], [32.5, 23.5, cz - 3], [30.5, 34, cz + 11], 3.3, 0.65, 0xf5f5eb, 0xc7c0b0, MAT_MATTE, 3);
    } else {
      // Shadow Kobold Nightfang assassin cowl & sleek curved obsidian horns
      vol.ellipsoid(cx, 18.5, cz - 1, 10.2, 7.5, 10.2, 0x18181b, MAT_MATTE);
      sculptBezierHorn3D(vol, [cx - 8, 20, cz], [3, 25, cz - 6], [5, 32, cz - 10], 2.3, 0.5, 0x27272a, 0xf43f5e, MAT_METAL, 3);
      sculptBezierHorn3D(vol, [cx + 8, 20, cz], [31, 25, cz - 6], [29, 32, cz - 10], 2.3, 0.5, 0x27272a, 0xf43f5e, MAT_METAL, 3);
    }
    return vol;
  }

  // Base humanoid/monstrous sculpted skull & jawline for remaining archetypes
  vol.ellipsoid(cx, 13, cz, 8.2, 9.5, 8.4, prof.skin, MAT_MATTE);
  // Glowing eyes
  vol.box(cx - 4, 13, cz + 7, cx - 2, 14, cz + 8, prof.glow, MAT_EMISSIVE);
  vol.box(cx + 2, 13, cz + 7, cx + 4, 14, cz + 8, prof.glow, MAT_EMISSIVE);

  if (prof.headStyle === 'gear_valkyrie_crest') {
    // Gilded Valkyrie Swan-Wing Visor Helm + Precision Brass Gear Side-Rosettes
    vol.ellipsoid(cx, 17.5, cz - 0.5, 9.2, 8.0, 9.2, 0xe2e8f0, MAT_METAL);
    vol.box(cx - 7, 14, cz + 6, cx + 7, 17, cz + 9, 0xd4a843, MAT_METAL);
    vol.box(cx - 1, 12, cz + 8, cx + 1, 24, cz + 10, 0xfbbf24, MAT_METAL);
    // Sweeping gilded Valkyrie feather-wing crests on both temples
    for (let f = 0; f < 6; f++) {
      sculptTaperedCapsule(vol, cx - 9, 16 + f, cz + 1, 2, 23 + f * 1.8, cz - 5 - f, 1.4, 0.5, f % 2 === 0 ? 0xfbbf24 : 0x38bdf8, f % 2 === 0 ? MAT_METAL : MAT_EMISSIVE);
      sculptTaperedCapsule(vol, cx + 9, 16 + f, cz + 1, 32, 23 + f * 1.8, cz - 5 - f, 1.4, 0.5, f % 2 === 0 ? 0xfbbf24 : 0x38bdf8, f % 2 === 0 ? MAT_METAL : MAT_EMISSIVE);
    }
  } else if (prof.headStyle === 'vampire_high_collar') {
    // Swept aristocratic silver-white hair + towering flared crimson-velvet gothic bat-collar!
    vol.ellipsoid(cx, 18.5, cz - 1.5, 9.0, 7.2, 9.2, 0xf1f5f9, MAT_MATTE);
    for (let x = 3; x <= 31; x++) {
      const nx = (x - cx) / 14;
      const topY = Math.round(28 - Math.abs(nx) * 4 + (Math.abs(nx) > 0.65 ? 3 : 0));
      const czBack = Math.round(cz - 7 + nx * nx * 5.5);
      vol.box(x, 2, czBack, x, topY, czBack + 1, Math.abs(nx) > 0.8 ? 0xd4af37 : 0x7f1d1d, Math.abs(nx) > 0.8 ? MAT_METAL : MAT_MATTE);
    }
  } else if (prof.headStyle === 'lich_soul_crown') {
    // Hollowed anatomical skull cheekbones, teeth & levitating 6-spired golden phylactery crown!
    vol.carve(cx - 6, 8, cz + 6, cx - 3, 11, cz + 9);
    vol.carve(cx + 3, 8, cz + 6, cx + 6, 11, cz + 9);
    for (let tx = cx - 4; tx <= cx + 4; tx += 2) {
      vol.set(tx, 6, cz + 8, 0xfafaf9, MAT_MATTE);
    }
    vol.cylinder(cx, cz, 21, 25, 9.2, 10.2, 0xd4af37, MAT_METAL);
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2;
      const sx0 = cx + Math.cos(ang) * 9.5;
      const sz0 = cz + Math.sin(ang) * 9.5;
      vol.cone(sx0, sz0, 25, 34, 1.8, 0.3, 0xfbbf24, MAT_METAL);
    }
    vol.sphere(cx, 29, cz, 4.2, 0x2dd4bf, MAT_EMISSIVE);
  } else if (prof.headStyle === 'giant_mushroom_cap') {
    // Wide fluted bioluminescent amethyst mushroom parasol cap with underside spore gills!
    vol.cone(cx, cz, 15, 20, 15.8, 14.5, 0xc4b5fd, MAT_MATTE);
    vol.cone(cx, cz, 19, 34, 16.0, 2.5, 0x5b21b6, MAT_MATTE);
    for (let k = 0; k < 14; k++) {
      const ang = (k / 14) * Math.PI * 2;
      vol.line(cx, 17, cz, cx + Math.cos(ang) * 15, 16, cz + Math.sin(ang) * 15, 0.7, 0xa78bfa, MAT_MATTE);
      const spotR = 6 + (k % 3) * 3.5;
      vol.sphere(cx + Math.cos(ang + 0.2) * spotR, 24 + (k % 3) * 2.5, cz + Math.sin(ang + 0.2) * spotR, 1.6, k % 2 === 0 ? 0xd946ef : 0x34d399, MAT_EMISSIVE);
    }
  } else if (prof.headStyle === 'goblin_ice_crown_wolf_pelt') {
    // Long pointed goblin ears + snarling White Dire-Wolf Pelt Hood (`白狼头冠披肩`) + Frost Crown!
    sculptTaperedCapsule(vol, cx - 8, 13, cz, 1, 16, cz - 2, 2.2, 0.5, prof.skin, MAT_MATTE);
    sculptTaperedCapsule(vol, cx + 8, 13, cz, 33, 16, cz - 2, 2.2, 0.5, prof.skin, MAT_MATTE);
    vol.ellipsoid(cx, 20, cz - 1, 11.2, 8.8, 11.2, 0xf8fafc, MAT_MATTE);
    sculptTaperedCapsule(vol, cx, 23, cz + 5, cx, 21, cz + 14, 5.2, 3.0, 0xe2e8f0, MAT_MATTE);
    vol.set(cx - 2, 19, cz + 13, 0xfafaf9, MAT_MATTE);
    vol.set(cx + 2, 19, cz + 13, 0xfafaf9, MAT_MATTE);
    vol.cone(cx, cz, 26, 35, 4.5, 0.5, 0x38bdf8, MAT_EMISSIVE);
  } else if (prof.headStyle === 'ogre_roar_and_chant_twin') {
    if (variantKey === 'chant') {
      // Blazing Cyclopean Shaman Head with giant curved magma horn
      vol.sphere(cx, 15, cz + 8, 3.0, 0x38bdf8, MAT_EMISSIVE);
      sculptBezierHorn3D(vol, [cx, 21, cz + 2], [cx + 3, 29, cz + 6], [cx, 35, cz + 13], 3.2, 0.6, 0x7c2d12, 0xffaa2b, MAT_EMISSIVE, 2);
    } else {
      // Roaring Iron-Jawed Warlord Head with twin boar tusks
      vol.box(cx - 8, 3, cz + 2, cx + 8, 9, cz + 11, 0x27272a, MAT_METAL);
      sculptBezierHorn3D(vol, [cx - 5, 6, cz + 10], [cx - 7, 10, cz + 15], [cx - 5, 15, cz + 14], 1.7, 0.4, 0xf5f5f0, 0xfafaf9, MAT_MATTE, 0);
      sculptBezierHorn3D(vol, [cx + 5, 6, cz + 10], [cx + 7, 10, cz + 15], [cx + 5, 15, cz + 14], 1.7, 0.4, 0xf5f5f0, 0xfafaf9, MAT_MATTE, 0);
    }
  } else if (prof.headStyle === 'bronze_sword_saint_mask') {
    // Three-Faced Golden Asura Temple Mask & Tall Lotus Crown
    vol.ellipsoid(cx, 13, cz, 9.2, 9.6, 8.8, 0xd4af37, MAT_METAL);
    vol.ellipsoid(cx - 8.5, 13, cz, 3.2, 6.5, 5.5, 0xb8863b, MAT_METAL);
    vol.ellipsoid(cx + 8.5, 13, cz, 3.2, 6.5, 5.5, 0xb8863b, MAT_METAL);
    vol.cylinder(cx, cz, 21, 26, 7.5, 9.0, 0xfbbf24, MAT_METAL);
    vol.cone(cx, cz, 26, 35, 5.5, 0.6, 0xfde047, MAT_EMISSIVE);
  } else if (prof.headStyle === 'harpy_feathered_tiara') {
    vol.ellipsoid(cx, 18, cz - 2, 9.8, 8.5, 10.5, 0x1d4ed8, MAT_MATTE);
    vol.cone(cx, cz + 7, 18, 28, 4.5, 0.6, 0xfbbf24, MAT_METAL);
    for (let f = 0; f < 5; f++) {
      sculptTaperedCapsule(vol, cx - 8, 16 + f, cz, 2, 24 + f * 2, cz - 6, 1.3, 0.4, 0x60a5fa, MAT_EMISSIVE);
      sculptTaperedCapsule(vol, cx + 8, 16 + f, cz, 32, 24 + f * 2, cz - 6, 1.3, 0.4, 0x60a5fa, MAT_EMISSIVE);
    }
  }

  return vol;
}

function buildHighResBossLegVolume(prof) {
  const vol = new MicroVoxelVolume(18, 28, 22);
  if (prof.floatingRobe) {
    vol.cone(9, 11, 26, 0, 7.2, 3.2, prof.armorA, MAT_MATTE);
    vol.cylinder(9, 11, 0, 2, 7.5, 7.2, prof.trim, MAT_METAL);
    return vol;
  }
  if (prof.legStyle === 'digitigrade_kobold') {
    // True Digitigrade Lupine/Kobold Beast Leg: Thigh -> Backward Hock -> Armored Greave -> 3-Clawed Paw at y=0
    sculptTaperedCapsule(vol, 9, 26, 10, 9, 15, 14, 4.6, 3.6, prof.armorB, MAT_MATTE);
    sculptTaperedCapsule(vol, 9, 15, 14, 9, 8, 7, 3.4, 2.8, prof.skin, MAT_MATTE);
    sculptTaperedCapsule(vol, 9, 8, 7, 9, 2.5, 12, 3.0, 2.6, prof.armorA, MAT_METAL);
    // Knee & shin bronze trim
    vol.sphere(9, 15.5, 15.5, 2.6, prof.trim, MAT_METAL);
    // Grounded 3-toed beast paw & ivory claws flush at y = 0..2
    vol.ellipsoid(9, 2.0, 13.5, 4.2, 2.0, 4.6, prof.skin, MAT_MATTE);
    for (const cxOff of [6, 9, 12]) {
      vol.box(cxOff, 0, 17, cxOff, 1, 19, 0xfafaf9, MAT_MATTE);
    }
    return vol;
  }
  if (prof.talonLegs) {
    sculptTaperedCapsule(vol, 9, 26, 10, 9, 13, 11, 4.0, 2.8, 0x1d4ed8, MAT_MATTE);
    sculptTaperedCapsule(vol, 9, 13, 11, 9, 2, 11, 2.2, 1.8, 0xd97706, MAT_MATTE);
    for (const cxOff of [6, 9, 12]) {
      sculptTaperedCapsule(vol, 9, 2, 11, cxOff, 0.8, 17, 1.2, 0.7, 0xfbbf24, MAT_METAL);
      vol.box(cxOff, 0, 17, cxOff, 1, 18, 0xfbbf24, MAT_METAL);
    }
    sculptTaperedCapsule(vol, 9, 2, 10, 9, 0.8, 6, 1.1, 0.7, 0xfbbf24, MAT_METAL);
    vol.box(9, 0, 5, 9, 1, 6, 0xfbbf24, MAT_METAL);
    return vol;
  }
  // Sculpted Armored Knight / Ogre / Valkyrie Leg: Thigh Cuisse + Winged Knee Poleyn + Fluted Greave + Sabaton Boot at y=0
  sculptTaperedCapsule(vol, 9, 26, 10, 9, 14, 11, 4.5, 3.8, prof.armorB, MAT_MATTE);
  vol.ellipsoid(9, 14, 12.5, 4.2, 3.2, 3.8, prof.trim, MAT_METAL);
  sculptTaperedCapsule(vol, 9, 13, 11, 9, 3, 11, 3.8, 3.2, prof.armorA, MAT_METAL);
  vol.ellipsoid(9, 2.2, 13.0, 4.2, 2.2, 5.4, shadeHexColor(prof.armorA, 0.82), MAT_METAL);
  vol.box(5, 0, 8, 13, 1, 17, prof.trim, MAT_METAL);
  return vol;
}

function buildHighResPhase2WingOrAuraPart(prof) {
  const vol = new MicroVoxelVolume(54, 38, 16);
  const cx = 27;
  if (prof.p2Style === 'mechanical_light_wings') {
    // Clockwork Valkyrie: Precision interlocking brass gear rings + 7 radiating cyan light-feathers per wing!
    for (const side of [-1, 1]) {
      const gx = cx + side * 9;
      vol.cylinder(gx, 18, 5, 8, 6.2, 6.2, 0xd4a843, MAT_METAL);
      vol.carve(gx - 2, 16, 4, gx + 2, 20, 9);
      for (let f = 0; f < 7; f++) {
        const endX = side < 0 ? 1 + f * 2 : 52 - f * 2;
        const endY = 35 - f * 4.2;
        sculptTaperedCapsule(vol, gx, 18, 7, endX, Math.max(3, endY), 4, 1.6, 0.5, f % 2 === 0 ? 0x38bdf8 : 0xfde047, MAT_EMISSIVE);
      }
    }
  } else if (prof.p2Style === 'crimson_bat_wings') {
    // Vampire Count: Colossal ribbed crimson demon-bat wings!
    for (const side of [-1, 1]) {
      const sx0 = cx + side * 4;
      const apexX = cx + side * 16;
      sculptTaperedCapsule(vol, sx0, 18, 7, apexX, 34, 5, 2.0, 1.3, 0x18181b, MAT_MATTE);
      for (let rib = 0; rib < 5; rib++) {
        const tipX = side < 0 ? 1 + rib * 4 : 52 - rib * 4;
        const tipY = 8 + rib * 5;
        sculptTaperedCapsule(vol, apexX, 33, 5, tipX, tipY, 3, 1.2, 0.4, 0xe11d48, MAT_EMISSIVE);
      }
    }
  } else if (prof.p2Style === 'orbiting_soul_skulls') {
    // Lich Archmage: 4 Levitating Blazing Turquoise Soul-Skulls!
    for (const [ox, oy] of [[7, 29], [47, 29], [4, 13], [50, 13]]) {
      vol.ellipsoid(ox, oy, 8, 3.6, 4.0, 3.8, 0xe7e5e4, MAT_MATTE);
      vol.set(ox - 1, oy, 11, 0x2dd4bf, MAT_EMISSIVE);
      vol.set(ox + 1, oy, 11, 0x2dd4bf, MAT_EMISSIVE);
      vol.cone(ox, 8, oy + 2, oy + 9, 2.8, 0.5, 0x2dd4bf, MAT_EMISSIVE);
    }
  } else {
    // Radiant / Crimson Overdrive Sword-Qi Wings & Floating Phantom Blades
    for (let i = 0; i < 8; i++) {
      const yTip = 35 - i * 3.8;
      sculptTaperedCapsule(vol, cx - 5, 16, 8, 2 + i * 2, Math.max(3, yTip), 4, 1.5, 0.4, i % 2 === 0 ? prof.glow : prof.trim, MAT_EMISSIVE);
      sculptTaperedCapsule(vol, cx + 5, 16, 8, 51 - i * 2, Math.max(3, yTip), 4, 1.5, 0.4, i % 2 === 0 ? prof.glow : prof.trim, MAT_EMISSIVE);
    }
  }
  return vol;
}

function buildHumanoidOrMediumBossRig(bossSpec, mats) {
  const bossId = bossSpec.id;
  const vs = LABYRINTH_BOSS_VOXEL_SIZE; // 0.042m high-precision micro-voxels!
  const prof = BOSS_ARCHETYPE_VISUAL_PROFILES[bossId];
  const root = new THREE.Group();
  root.name = `LabyrinthBoss_${bossId}`;

  const isOgre = prof.chestStyle === 'ogre_gutplate';
  const torsoHalfX = isOgre ? 20 : 18;
  const torsoHalfZ = isOgre ? 15 : 14;

  // 1. High-Density 36x42x28 (or 40x44x30) Sculpted Torso
  const torsoEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:torso`,
    vs,
    { x: -torsoHalfX * vs, y: 0, z: -torsoHalfZ * vs },
    () => buildHighResBossTorsoVolume(prof)
  );

  // 2. High-Density 34x36x36 Sculpted Head
  const headBuilder = (variantKey = 'main') =>
    getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:head:${variantKey}`,
      vs,
      { x: -17 * vs, y: 0, z: -15 * vs },
      () => buildHighResBossHeadVolume(prof, variantKey)
    );

  // 3. High-Density 18x28x22 Ground-Flush Legs (bottom sits exactly at y = 0.000m!)
  const legEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:leg`,
    vs,
    { x: -9 * vs, y: -25 * vs, z: -11 * vs },
    () => buildHighResBossLegVolume(prof)
  );

  // 4. High-Density 26x52x38 (or 26x66x42 Nodachi) Arms + Signature Weapons
  const buildArmWithWeaponEntry = (sideKey, weaponKind) =>
    getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:arm:${sideKey}:${weaponKind}`,
      vs,
      { x: -13 * vs, y: -28 * vs, z: -16 * vs },
      () => buildHighResArmAndWeaponVolume(prof, sideKey, weaponKind)
    );

  const baseBodyY = 23 * vs;
  const bodyGroup = instantiateCachedPartPivot('bodyGroup', 0, baseBodyY, 0, torsoEntry, mats);
  root.add(bodyGroup);

  let headPivot = null;
  let secondHeadPivot = null;
  if (prof.isTwinHeaded) {
    headPivot = instantiateCachedPartPivot('headPivot_roar', -8.2 * vs, 60 * vs, 1.5 * vs, headBuilder('roar'), mats);
    secondHeadPivot = instantiateCachedPartPivot('headPivot_chant', 8.2 * vs, 60 * vs, 1.5 * vs, headBuilder('chant'), mats);
    root.add(headPivot, secondHeadPivot);
  } else {
    headPivot = instantiateCachedPartPivot('headPivot', 0, 59 * vs, 0.5 * vs, headBuilder('main'), mats);
    root.add(headPivot);
  }

  const shoulderX = (isOgre ? 21.5 : 18.2) * vs;
  const shoulderY = 53 * vs;
  const leftArmPivot = instantiateCachedPartPivot(
    'leftArmPivot',
    -shoulderX,
    shoulderY,
    0,
    buildArmWithWeaponEntry('L', prof.leftWeapon),
    mats
  );
  const rightArmPivot = instantiateCachedPartPivot(
    'rightArmPivot',
    shoulderX,
    shoulderY,
    0,
    buildArmWithWeaponEntry('R', prof.rightWeapon),
    mats
  );
  const hipX = (isOgre ? 8.2 : 6.4) * vs;
  const leftLegPivot = instantiateCachedPartPivot('leftLegPivot', -hipX, 25 * vs, 0, legEntry, mats);
  const rightLegPivot = instantiateCachedPartPivot('rightLegPivot', hipX, 25 * vs, 0, legEntry, mats);
  root.add(leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);

  // Sculpted Pleated & Battle-Torn Cloak
  let capePivot = null;
  if (prof.capeHex) {
    const capeEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:cape`,
      vs,
      { x: -15 * vs, y: -39 * vs, z: -6 * vs },
      () => sculptPleatedTatteredCapeVolume(prof.capeHex, prof.trim, prof.glow)
    );
    capePivot = instantiateCachedPartPivot('capePivot', 0, 56 * vs, -8.5 * vs, capeEntry, mats);
    root.add(capePivot);
  }

  // Precision Clockwork Mainspring Winding Key & Differential Cogs (Valkyrie)
  let clockworkKeyPivot = null;
  if (prof.hasClockworkKey) {
    const keyEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:windup_key`,
      vs,
      { x: -11 * vs, y: -11 * vs, z: -8 * vs },
      () => {
        const vol = new MicroVoxelVolume(22, 22, 12);
        vol.cylinder(11, 11, 0, 10, 2.2, 2.2, 0xd4a843, MAT_METAL);
        // Twin ornate pierced brass winding loops with gear teeth
        for (const cxLoop of [5.5, 16.5]) {
          vol.cylinder(cxLoop, 2, 7, 15, 4.8, 4.8, 0xfbbf24, MAT_METAL);
          vol.carve(cxLoop - 2, 9, 1, cxLoop + 2, 13, 4);
        }
        vol.sphere(11, 11, 1, 2.2, 0x38bdf8, MAT_EMISSIVE);
        return vol;
      }
    );
    clockworkKeyPivot = instantiateCachedPartPivot('clockworkKeyPivot', 0, 44 * vs, -10 * vs, keyEntry, mats);
    root.add(clockworkKeyPivot);
  }

  // Layered Lapis-Azure & Gilded Storm-Feathered Wings (Harpy Queen)
  let wingLPivot = null;
  let wingRPivot = null;
  if (prof.hasHarpyWings) {
    const buildWing = (isLeft) =>
      getCachedVoxelPart(
        BOSS_PART_CACHE,
        `v13:${bossId}:wing:${isLeft ? 'L' : 'R'}`,
        vs,
        { x: isLeft ? -34 * vs : 0, y: -14 * vs, z: -4 * vs },
        () => {
          const vol = new MicroVoxelVolume(35, 28, 9);
          const rootX = isLeft ? 33 : 1;
          const tipX = isLeft ? 2 : 32;
          sculptTaperedCapsule(vol, rootX, 18, 5, tipX, 25, 4, 2.4, 1.0, 0xd4af37, MAT_METAL);
          for (let f = 0; f < 12; f++) {
            const fx = isLeft ? 32 - f * 2.6 : 2 + f * 2.6;
            const len = 18 - f * 0.9;
            sculptTaperedCapsule(
              vol,
              fx,
              21,
              5,
              fx + (isLeft ? -1.5 : 1.5),
              Math.max(2, 21 - len),
              3,
              1.45,
              0.55,
              f % 3 === 0 ? 0xfbbf24 : f % 4 === 1 ? 0x60a5fa : 0x1d4ed8,
              f % 4 === 1 ? MAT_EMISSIVE : f % 3 === 0 ? MAT_METAL : MAT_MATTE
            );
          }
          return vol;
        }
      );
    wingLPivot = instantiateCachedPartPivot('wingLPivot', -10 * vs, 49 * vs, -7 * vs, buildWing(true), mats);
    wingRPivot = instantiateCachedPartPivot('wingRPivot', 10 * vs, 49 * vs, -7 * vs, buildWing(false), mats);
    root.add(wingLPivot, wingRPivot);
  }

  // Six-Armed Bronze Sword Saint Extra 4 Articulated Arms
  const extraArms = [];
  if (prof.isSixArmed) {
    const upperL = instantiateCachedPartPivot('extraArm_UL', -20 * vs, 58 * vs, -3 * vs, buildArmWithWeaponEntry('UL', 'golden_khopesh'), mats);
    const upperR = instantiateCachedPartPivot('extraArm_UR', 20 * vs, 58 * vs, -3 * vs, buildArmWithWeaponEntry('UR', 'golden_khopesh'), mats);
    const lowerL = instantiateCachedPartPivot('extraArm_LL', -17 * vs, 42 * vs, 2 * vs, buildArmWithWeaponEntry('LL', 'buckler_shield'), mats);
    const lowerR = instantiateCachedPartPivot('extraArm_LR', 17 * vs, 42 * vs, 2 * vs, buildArmWithWeaponEntry('LR', 'buckler_shield'), mats);
    root.add(upperL, upperR, lowerL, lowerR);
    extraArms.push(upperL, upperR, lowerL, lowerR);
  }

  // Phase-2 Awakened Wings / Orbiting Soul-Skulls / Phantom Blades
  const phase2GroupEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:phase2_overdrive`,
    vs,
    { x: -27 * vs, y: -16 * vs, z: -7 * vs },
    () => buildHighResPhase2WingOrAuraPart(prof)
  );
  const phase2Group = instantiateCachedPartPivot('phase2AwakeningGroup', 0, 48 * vs, -9 * vs, phase2GroupEntry, mats);
  phase2Group.visible = false;
  root.add(phase2Group);

  root.userData.bossRig = {
    kind: 'humanoid_boss',
    bossId,
    vs,
    baseBodyY,
    bodyGroup,
    headPivot,
    secondHeadPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    capePivot,
    clockworkKeyPivot,
    wingLPivot,
    wingRPivot,
    extraArms,
    phase2Group,
    phase2Active: false,
    floatingRobe: Boolean(prof.floatingRobe),
  };

  return root;
}

/**
 * Deepwell Stratum 1 Ecological Boss Sculptor: `钟背猪` (`boss_bellback`)
 * Quadrupedal giant rock-bristled wild boar lord with a rusted cracked ancient bronze half-bell
 * and shattered mossy stone belfry arch masonry embedded into its massive shoulder hump!
 */
function buildBellbackBoarBossRig(bossSpec, mats) {
  const bossId = bossSpec.id;
  const vs = 0.045;
  const root = new THREE.Group();
  root.name = `LabyrinthBoss_${bossId}`;

  // 1. Quadrupedal Rock-Bristled Wild Boar Barrel Torso & Jagged Slate Dorsal Mane
  const boarTorsoEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v19:${bossId}:boar_torso`,
    vs,
    { x: -17 * vs, y: 0, z: -24 * vs },
    () => {
      const vol = new MicroVoxelVolume(34, 28, 48);
      vol.ellipsoid(17, 13, 27, 13.8, 11.2, 15.5, 0x3f3731, MAT_MATTE);
      vol.ellipsoid(17, 11, 13, 11.6, 9.4, 12.2, 0x332c27, MAT_MATTE);
      vol.ellipsoid(17, 18, 28, 11.8, 7.6, 11.5, 0x4b423a, MAT_MATTE);
      for (let rz = 8; rz <= 40; rz += 4) {
        const ridgeY = rz >= 22 ? 22 : 18;
        vol.cone(17, rz, ridgeY, ridgeY + 5, 2.5, 0.5, 0x57534e, MAT_MATTE);
        vol.cone(10, rz, 14, 18, 1.9, 0.5, 0x44403c, MAT_MATTE);
        vol.cone(24, rz, 14, 18, 1.9, 0.5, 0x44403c, MAT_MATTE);
      }
      sculptTaperedCapsule(vol, 17, 14, 4, 17, 10, 0, 1.8, 0.8, 0x292524, MAT_MATTE);
      return vol;
    }
  );

  // 2. Embedded Cracked Rusted Bronze Half-Bell (`半口生锈开裂的青铜古钟`) + Oscillating Iron Clapper
  const bronzeBellEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v19:${bossId}:cracked_bronze_bell`,
    vs,
    { x: -13 * vs, y: 0, z: -13 * vs },
    () => {
      const vol = new MicroVoxelVolume(26, 26, 26);
      vol.cylinder(13, 13, 2, 7, 11.4, 9.6, 0x7c5832, MAT_METAL);
      vol.cylinder(13, 13, 7, 16, 9.5, 7.2, 0x5f6f58, MAT_METAL);
      vol.ellipsoid(13, 17, 13, 7.0, 5.2, 7.0, 0x855f35, MAT_METAL);
      vol.carve(7, 0, 14, 19, 10, 25);
      vol.carve(8, 2, 8, 18, 13, 18);
      vol.sphere(13, 5, 13, 2.4, 0x27272a, MAT_METAL);
      vol.line(13, 5, 13, 13, 15, 13, 1.0, 0x3f3f46, MAT_METAL);
      vol.box(10, 20, 11, 16, 24, 15, 0x926839, MAT_METAL);
      vol.carve(12, 21, 10, 14, 23, 16);
      vol.line(13, 3, 4, 15, 11, 5, 1.0, 0xf59e0b, MAT_EMISSIVE);
      vol.line(15, 11, 5, 12, 18, 6, 0.9, 0xfbbf24, MAT_EMISSIVE);
      return vol;
    }
  );

  // 3. Collapsed Mossy Stone Belfry Masonry Arch (`石砌残拱`) wedged around shoulder hump
  const stoneArchEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v19:${bossId}:collapsed_stone_arch`,
    vs,
    { x: -16 * vs, y: 0, z: -11 * vs },
    () => {
      const vol = new MicroVoxelVolume(32, 18, 22);
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        const lx = Math.round(3 + t * 8);
        const rx = Math.round(29 - t * 8);
        const ay = Math.round(3 + Math.sin(t * Math.PI * 0.5) * 11);
        const stoneCol = (i & 1) === 0 ? 0x6b7280 : 0x57534e;
        vol.box(lx - 2, ay - 2, 6, lx + 2, ay + 2, 16, stoneCol, MAT_MATTE);
        vol.box(rx - 2, ay - 2, 6, rx + 2, ay + 2, 16, stoneCol, MAT_MATTE);
        if (i % 2 === 0) {
          vol.box(lx - 2, ay + 2, 7, lx + 1, ay + 3, 14, 0x4d7c0f, MAT_MATTE);
          vol.box(rx - 1, ay + 2, 8, rx + 2, ay + 3, 15, 0x4d7c0f, MAT_MATTE);
        }
      }
      return vol;
    }
  );

  // 4. Armored Wild Boar Skull, Wet Snout Disk & Twin Upward Granite-Ivory Plow Tusks
  const boarHeadEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v19:${bossId}:boar_head`,
    vs,
    { x: -13 * vs, y: -8 * vs, z: 0 },
    () => {
      const vol = new MicroVoxelVolume(26, 24, 30);
      vol.ellipsoid(13, 13, 9, 10.2, 8.6, 9.8, 0x3f3731, MAT_MATTE);
      sculptTaperedCapsule(vol, 13, 12, 11, 13, 9, 25, 6.8, 4.4, 0x4b423a, MAT_MATTE);
      vol.cylinder(13, 26, 7, 12, 4.2, 3.8, 0x29201d, MAT_MATTE);
      vol.set(11, 9, 28, 0x09090b, MAT_MATTE);
      vol.set(15, 9, 28, 0x09090b, MAT_MATTE);
      sculptTaperedCapsule(vol, 13, 6, 8, 13, 5, 22, 5.2, 3.0, 0x292524, MAT_MATTE);
      sculptTaperedCapsule(vol, 5, 18, 6, 1, 22, 2, 2.2, 0.8, 0x3f3731, MAT_MATTE);
      sculptTaperedCapsule(vol, 21, 18, 6, 25, 22, 2, 2.2, 0.8, 0x3f3731, MAT_MATTE);
      for (const side of [-1, 1]) {
        const ex = 13 + side * 6;
        vol.box(ex - 1, 14, 14, ex + 1, 15, 16, 0xf59e0b, MAT_EMISSIVE);
        vol.box(ex - 2, 16, 13, ex + 2, 17, 17, 0x57534e, MAT_MATTE);
        sculptBezierHorn3D(
          vol,
          [13 + side * 4.5, 6.5, 19],
          [13 + side * 8.5, 9.0, 25],
          [13 + side * 6.5, 17.5, 28],
          2.3,
          0.65,
          0xe7e5e4,
          0xfafaf9,
          MAT_MATTE,
          2
        );
      }
      return vol;
    }
  );

  // 5. Heavy Quadrupedal Cloven-Hoof Boar Legs planted cleanly at y = 0.000m
  const boarLegEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v19:${bossId}:cloven_hoof_leg`,
    vs,
    { x: -6 * vs, y: -16 * vs, z: -7 * vs },
    () => {
      const vol = new MicroVoxelVolume(12, 18, 14);
      sculptTaperedCapsule(vol, 6, 16, 7, 6, 4, 7, 4.2, 3.1, 0x332c27, MAT_MATTE);
      vol.box(3, 0, 4, 9, 4, 11, 0x1c1917, MAT_METAL);
      vol.carve(5, 0, 9, 7, 2, 12);
      return vol;
    }
  );

  // 6. Phase-2 `护崽狂奔` Sonic Bell-Wave & Falling Belfry Rubble Shards
  const p2SonicEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v19:${bossId}:p2_bell_sonic`,
    vs,
    { x: -20 * vs, y: 0, z: -20 * vs },
    () => {
      const vol = new MicroVoxelVolume(40, 16, 40);
      for (let k = 0; k < 24; k++) {
        const ang = (k / 24) * Math.PI * 2;
        const rx = Math.round(20 + Math.cos(ang) * 16);
        const rz = Math.round(20 + Math.sin(ang) * 16);
        vol.box(rx, 4, rz, rx, (k % 3 === 0 ? 9 : 6), rz, 0xf59e0b, MAT_EMISSIVE);
      }
      return vol;
    }
  );

  const baseBodyY = 14 * vs;
  const bodyGroup = instantiateCachedPartPivot('boarTorsoGroup', 0, baseBodyY, 0, boarTorsoEntry, mats);
  const masonryArchGroup = instantiateCachedPartPivot('collapsedStoneArch', 0, 21 * vs, 1 * vs, stoneArchEntry, mats);
  const bellPivot = instantiateCachedPartPivot('crackedBronzeHalfBell', 0, 24 * vs, 3 * vs, bronzeBellEntry, mats);
  bellPivot.rotation.x = -0.22;
  bellPivot.rotation.z = 0.16;
  bodyGroup.add(masonryArchGroup, bellPivot);

  const headPivot = instantiateCachedPartPivot('boarHeadPivot', 0, 24 * vs, 19 * vs, boarHeadEntry, mats);
  const legFL = instantiateCachedPartPivot('legFL', -9.5 * vs, 16 * vs, 12 * vs, boarLegEntry, mats);
  const legFR = instantiateCachedPartPivot('legFR', 9.5 * vs, 16 * vs, 12 * vs, boarLegEntry, mats);
  const legBL = instantiateCachedPartPivot('legBL', -9.0 * vs, 16 * vs, -12 * vs, boarLegEntry, mats);
  const legBR = instantiateCachedPartPivot('legBR', 9.0 * vs, 16 * vs, -12 * vs, boarLegEntry, mats);
  const phase2Group = instantiateCachedPartPivot('phase2AwakeningGroup', 0, 28 * vs, 2 * vs, p2SonicEntry, mats);
  phase2Group.visible = false;

  root.add(bodyGroup, headPivot, legFL, legFR, legBL, legBR, phase2Group);
  root.userData.bossRig = {
    kind: 'bellback_boar',
    bossId,
    vs,
    baseBodyY,
    bodyGroup,
    headPivot,
    bellPivot,
    masonryArchGroup,
    quadLegs: [legFL, legFR, legBL, legBR],
    phase2Group,
    phase2Active: false,
  };
  return root;
}

function buildScorpionKingBossRig(bossSpec, mats) {
  const bossId = bossSpec.id;
  const vs = 0.046; // High-density 4.6cm arachnid armor & crystal cluster sculpting!
  const root = new THREE.Group();
  root.name = `LabyrinthBoss_${bossId}`;

  const carapaceEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:carapace`,
    vs,
    { x: -18 * vs, y: 0, z: -22 * vs },
    () => {
      const vol = new MicroVoxelVolume(36, 24, 44);
      // 5 overlapping segmented chitinous dark-indigo & bronze carapace plates
      for (let seg = 0; seg < 5; seg++) {
        const sz0 = 10 + seg * 5.5;
        vol.ellipsoid(18, 9.5, sz0, 14.5 - seg * 0.7, 6.8 - seg * 0.3, 6.2, (seg & 1) === 0 ? 0x2e1065 : 0x3b0764, MAT_METAL);
        vol.cylinder(18, sz0, 14, 15.5, 11.5 - seg * 0.6, 11.0 - seg * 0.6, 0xb8863b, MAT_METAL);
      }
      // Faceted glowing amethyst crystal clusters erupting along dorsal ridge
      for (const [cx0, cz0, h] of [[18, 12, 23], [14, 20, 21], [22, 21, 21], [18, 28, 22]]) {
        vol.cone(cx0, cz0, 14, h, 3.2, 0.4, 0xa855f7, MAT_EMISSIVE);
      }
      // 6 ruby arachnid eyes & serrated bronze chelicerae mandibles at +Z head
      for (const ex of [13, 15, 17, 19, 21, 23]) {
        vol.set(ex, 11, 39, 0xf43f5e, MAT_EMISSIVE);
      }
      sculptBezierHorn3D(vol, [14, 7, 37], [12, 7, 42], [16, 6, 43], 2.0, 0.5, 0xd4af37, 0xfef08a, MAT_METAL, 0);
      sculptBezierHorn3D(vol, [22, 7, 37], [24, 7, 42], [20, 6, 43], 2.0, 0.5, 0xd4af37, 0xfef08a, MAT_METAL, 0);
      return vol;
    }
  );

  const pincerEntry = (isLeft) =>
    getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:pincer:${isLeft ? 'L' : 'R'}`,
      vs,
      { x: -10 * vs, y: -8 * vs, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(20, 16, 34);
        const side = isLeft ? -1 : 1;
        sculptTaperedCapsule(vol, 10, 8, 2, 10 + side * 3, 8, 15, 3.6, 4.4, 0x4c1d95, MAT_METAL);
        vol.ellipsoid(10, 8, 21, 6.2, 4.8, 7.2, 0x6b21a8, MAT_METAL);
        // Serrated inner & outer crushing chela jaws glowing with amethyst venom
        sculptBezierHorn3D(vol, [7, 8, 24], [5, 8, 30], [9, 8, 33], 2.2, 0.5, 0xc084fc, 0xf0abfc, MAT_EMISSIVE, 2);
        sculptBezierHorn3D(vol, [13, 8, 24], [15, 8, 30], [11, 8, 33], 2.2, 0.5, 0xc084fc, 0xf0abfc, MAT_EMISSIVE, 2);
        return vol;
      }
    );

  const stingerTailEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:tail`,
    vs,
    { x: -10 * vs, y: 0, z: -20 * vs },
    () => {
      const vol = new MicroVoxelVolume(20, 48, 34);
      // 7-segment high-arching armored scorpion tail curving over carapace + venomous bulb & barb!
      const pts = [
        [10, 3, 18],
        [10, 12, 10],
        [10, 22, 5],
        [10, 32, 7],
        [10, 40, 14],
        [10, 43, 22],
      ];
      for (let s = 0; s < pts.length - 1; s++) {
        const a = pts[s];
        const b = pts[s + 1];
        sculptTaperedCapsule(vol, a[0], a[1], a[2], b[0], b[1], b[2], 5.2 - s * 0.5, 4.6 - s * 0.5, (s & 1) === 0 ? 0x4c1d95 : 0x6b21a8, MAT_METAL);
        vol.sphere(b[0], b[1], b[2], 4.9 - s * 0.45, 0xb8863b, MAT_METAL);
      }
      vol.ellipsoid(10, 42, 25, 4.8, 4.4, 5.2, 0xd946ef, MAT_EMISSIVE);
      sculptBezierHorn3D(vol, [10, 42, 28], [10, 38, 33], [10, 32, 31], 2.2, 0.4, 0xf0abfc, 0xffffff, MAT_EMISSIVE, 0);
      return vol;
    }
  );

  // Ground-calibrated multi-jointed arachnid legs (mounted at y = 13*vs -> tip at y = -13*vs = 0.000m!)
  const legEntry = (isLeft) =>
    getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:leg:${isLeft ? 'L' : 'R'}`,
      vs,
      { x: isLeft ? -18 * vs : 0, y: -13 * vs, z: -4 * vs },
      () => {
        const vol = new MicroVoxelVolume(19, 20, 9);
        const sx0 = isLeft ? 17 : 1;
        const kneeX = isLeft ? 8 : 10;
        const tipX = isLeft ? 1 : 17;
        sculptTaperedCapsule(vol, sx0, 13, 4, kneeX, 18, 4, 2.4, 2.0, 0x312e81, MAT_METAL);
        sculptTaperedCapsule(vol, kneeX, 18, 4, tipX, 1, 4, 2.0, 0.9, 0x7e22ce, MAT_METAL);
        vol.sphere(kneeX, 18, 4, 2.2, 0xd4af37, MAT_METAL);
        vol.set(tipX, 0, 4, 0xe879f9, MAT_EMISSIVE);
        return vol;
      }
    );

  const bodyGroup = instantiateCachedPartPivot('bodyGroup', 0, 9 * vs, 0, carapaceEntry, mats);
  const clawLPivot = instantiateCachedPartPivot('clawLPivot', -14 * vs, 15 * vs, 13 * vs, pincerEntry(true), mats);
  const clawRPivot = instantiateCachedPartPivot('clawRPivot', 14 * vs, 15 * vs, 13 * vs, pincerEntry(false), mats);
  const tailPivot = instantiateCachedPartPivot('tailPivot', 0, 16 * vs, -14 * vs, stingerTailEntry, mats);
  root.add(bodyGroup, clawLPivot, clawRPivot, tailPivot);

  const arachnidLegs = [];
  for (let i = 0; i < 3; i++) {
    const zOff = (i - 1) * 10 * vs;
    const lLeg = instantiateCachedPartPivot(`legL_${i}`, -12 * vs, 13 * vs, zOff, legEntry(true), mats);
    const rLeg = instantiateCachedPartPivot(`legR_${i}`, 12 * vs, 13 * vs, zOff, legEntry(false), mats);
    root.add(lLeg, rLeg);
    arachnidLegs.push(lLeg, rLeg);
  }

  const phase2SpikesEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:p2_crystals`,
    vs,
    { x: -20 * vs, y: 0, z: -18 * vs },
    () => {
      const vol = new MicroVoxelVolume(40, 26, 36);
      for (const [bx, bz, tx, tz, col] of [
        [13, 14, 2, 8, 0xf0abfc],
        [27, 14, 38, 8, 0xf0abfc],
        [13, 24, 3, 31, 0x38bdf8],
        [27, 24, 37, 31, 0x38bdf8],
      ]) {
        sculptTaperedCapsule(vol, bx, 2, bz, tx, 24, tz, 2.8, 0.5, col, MAT_EMISSIVE);
      }
      return vol;
    }
  );
  const phase2Group = instantiateCachedPartPivot('phase2AwakeningGroup', 0, 18 * vs, 0, phase2SpikesEntry, mats);
  phase2Group.visible = false;
  root.add(phase2Group);

  root.userData.bossRig = {
    kind: 'scorpion_boss',
    bossId,
    vs,
    baseBodyY: 9 * vs,
    bodyGroup,
    clawLPivot,
    clawRPivot,
    tailPivot,
    arachnidLegs,
    phase2Group,
    phase2Active: false,
  };
  return root;
}

function buildLargeBehemothBossRig(bossSpec, mats) {
  const bossId = bossSpec.id;
  const vs = 0.048; // 0.048m high-density Behemoth micro-voxels (within 0.042m ~ 0.052m spec!)
  const root = new THREE.Group();
  root.name = `LabyrinthBoss_${bossId}`;

  if (bossId === 'boss_glassray') {
    // Deepwell Stratum 2 Ecological Boss: `玻璃鳐` (`boss_glassray`)
    const brineRippleBaseEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:brine_skim_base`,
      vs,
      { x: -16 * vs, y: 0, z: -16 * vs },
      () => {
        const vol = new MicroVoxelVolume(32, 4, 32);
        vol.cylinder(16, 16, 0, 1, 13.5, 12.0, 0x0e7490, MAT_MATTE);
        for (let k = 0; k < 20; k++) {
          const ang = (k / 20) * Math.PI * 2;
          vol.set(Math.round(16 + Math.cos(ang) * 12), 1, Math.round(16 + Math.sin(ang) * 12), 0xa5f3fc, MAT_EMISSIVE);
        }
        return vol;
      }
    );

    const mantleDiscEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:prism_mantle_disc`,
      vs,
      { x: -19 * vs, y: -5 * vs, z: -21 * vs },
      () => {
        const vol = new MicroVoxelVolume(38, 16, 42);
        vol.ellipsoid(19, 7, 21, 16.5, 4.4, 18.8, 0x38bdf8, MAT_METAL);
        vol.ellipsoid(19, 8, 22, 11.5, 4.8, 14.2, 0xbae6fd, MAT_EMISSIVE);
        for (const cz0 of [10, 17, 24, 31]) {
          vol.cone(19, cz0, 10, 15, 2.4, 0.5, 0xf8fafc, MAT_EMISSIVE);
        }
        for (const side of [-1, 1]) {
          vol.line(19, 9, 24, 19 + side * 14, 7, 20, 0.9, 0xf8fafc, MAT_EMISSIVE);
          vol.line(19, 9, 17, 19 + side * 12, 7, 13, 0.9, 0xe0f2fe, MAT_EMISSIVE);
        }
        return vol;
      }
    );

    const cephalicHeadEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:cephalic_prism_head`,
      vs,
      { x: -15 * vs, y: -5 * vs, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(30, 14, 22);
        for (const side of [-1, 1]) {
          sculptBezierHorn3D(
            vol,
            [15 + side * 6, 7, 2],
            [15 + side * 10, 6, 12],
            [15 + side * 7, 7, 20],
            3.0,
            0.8,
            0x7dd3fc,
            0xf8fafc,
            MAT_EMISSIVE,
            2
          );
          vol.box(15 + side * 9 - 1, 8, 7, 15 + side * 9 + 1, 9, 9, 0xffffff, MAT_EMISSIVE);
        }
        vol.ellipsoid(15, 7, 7, 5.4, 3.2, 5.2, 0xe0f2fe, MAT_EMISSIVE);
        return vol;
      }
    );

    const crystalWingEntry = (isLeft) =>
      getCachedVoxelPart(
        BOSS_PART_CACHE,
        `v19:${bossId}:diamond_crystal_wing:${isLeft ? 'L' : 'R'}`,
        vs,
        { x: isLeft ? -44 * vs : 0, y: -4 * vs, z: -19 * vs },
        () => {
          const vol = new MicroVoxelVolume(45, 14, 38);
          const rootX = isLeft ? 43 : 1;
          const midX = 22;
          const tipX = isLeft ? 1 : 43;
          for (let step = 0; step <= 24; step++) {
            const t = step / 24;
            const wx = Math.round(rootX + (tipX - rootX) * t);
            const halfSpanZ = Math.max(2, Math.round((1 - t * 0.86) * 15));
            const sweepZ = Math.round(21 - t * 7);
            const wingY = Math.round(6 + Math.sin(t * Math.PI) * 2.2);
            const col = step % 3 === 0 ? 0xe0f2fe : 0x67e8f9;
            vol.box(
              wx,
              wingY,
              Math.max(1, sweepZ - halfSpanZ),
              wx,
              wingY + (t < 0.5 ? 1 : 0),
              Math.min(36, sweepZ + halfSpanZ),
              col,
              t > 0.65 ? MAT_EMISSIVE : MAT_METAL
            );
          }
          sculptTaperedCapsule(vol, rootX, 7, 22, midX, 9, 19, 2.2, 1.3, 0xf0f9ff, MAT_EMISSIVE);
          for (const cFrac of [0.25, 0.5, 0.75]) {
            const cx0 = Math.round(rootX + (tipX - rootX) * cFrac);
            const cz0 = Math.round(21 - cFrac * 6);
            vol.cone(cx0, cz0, 8, 13, 1.9, 0.4, 0xffffff, MAT_EMISSIVE);
          }
          return vol;
        }
      );

    const saltSpineTailEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:salt_spine_whip_tail`,
      vs,
      { x: -8 * vs, y: -5 * vs, z: -46 * vs },
      () => {
        const vol = new MicroVoxelVolume(16, 14, 48);
        sculptBezierHorn3D(vol, [8, 7, 46], [8, 5, 24], [8, 8, 2], 3.2, 0.7, 0x38bdf8, 0xf8fafc, MAT_METAL, 4);
        for (let sz0 = 6; sz0 <= 40; sz0 += 5) {
          vol.cone(5, sz0, 7, 12, 1.3, 0.3, 0xffffff, MAT_EMISSIVE);
          vol.cone(11, sz0, 7, 12, 1.3, 0.3, 0xe0f2fe, MAT_EMISSIVE);
        }
        return vol;
      }
    );

    const p2PrismArrayEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:p2_refraction_prisms`,
      vs,
      { x: -22 * vs, y: -4 * vs, z: -22 * vs },
      () => {
        const vol = new MicroVoxelVolume(44, 14, 44);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          const px = Math.round(22 + Math.cos(ang) * 18);
          const pz = Math.round(22 + Math.sin(ang) * 18);
          vol.cone(px, pz, 6, 13, 2.4, 0.4, 0xffffff, MAT_EMISSIVE);
          vol.cone(px, pz, 6, 1, 2.4, 0.4, 0x67e8f9, MAT_EMISSIVE);
        }
        return vol;
      }
    );

    const skimBase = instantiateCachedPartPivot('brineSkimBase', 0, 0, 0, brineRippleBaseEntry, mats);
    const baseBodyY = 21 * vs;
    const bodyGroup = instantiateCachedPartPivot('mantleBodyGroup', 0, baseBodyY, 0, mantleDiscEntry, mats);
    const headPivot = instantiateCachedPartPivot('cephalicHeadPivot', 0, 22 * vs, 17 * vs, cephalicHeadEntry, mats);
    const wingLPivot = instantiateCachedPartPivot('crystalWingLPivot', -14 * vs, 22 * vs, 1 * vs, crystalWingEntry(true), mats);
    const wingRPivot = instantiateCachedPartPivot('crystalWingRPivot', 14 * vs, 22 * vs, 1 * vs, crystalWingEntry(false), mats);
    const tailPivot = instantiateCachedPartPivot('saltSpineTailPivot', 0, 21 * vs, -18 * vs, saltSpineTailEntry, mats);
    const phase2Group = instantiateCachedPartPivot('phase2AwakeningGroup', 0, 27 * vs, 0, p2PrismArrayEntry, mats);
    phase2Group.visible = false;

    root.add(skimBase, bodyGroup, headPivot, wingLPivot, wingRPivot, tailPivot, phase2Group);
    root.userData.bossRig = {
      kind: 'glassray_manta',
      bossId,
      vs,
      baseBodyY,
      skimBase,
      bodyGroup,
      headPivot,
      wingLPivot,
      wingRPivot,
      tailPivot,
      phase2Group,
      phase2Active: false,
    };
    return root;
  }

  if (bossId === 'boss_ridge_crab') {
    // Deepwell Stratum 3 Ecological Boss: `搬山蟹` (`boss_ridge_crab`)
    const carapaceEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:rock_carapace`,
      vs,
      { x: -24 * vs, y: 0, z: -19 * vs },
      () => {
        const vol = new MicroVoxelVolume(48, 22, 38);
        vol.ellipsoid(24, 11, 19, 21.5, 9.2, 16.5, 0x475569, MAT_MATTE);
        vol.ellipsoid(24, 14, 18, 17.5, 6.5, 13.5, 0x334155, MAT_MATTE);
        for (let k = 0; k < 5; k++) {
          const tz = 10 + k * 5;
          vol.box(2, 9, tz, 6, 13, tz + 3, 0x64748b, MAT_MATTE);
          vol.box(42, 9, tz, 46, 13, tz + 3, 0x64748b, MAT_MATTE);
        }
        vol.box(17, 5, 32, 31, 9, 35, 0x1e293b, MAT_METAL);
        vol.box(19, 6, 35, 29, 8, 36, 0xe0f2fe, MAT_EMISSIVE);
        for (const side of [-1, 1]) {
          const ex = 24 + side * 6;
          vol.box(ex - 1, 13, 33, ex + 1, 17, 35, 0x334155, MAT_MATTE);
          vol.box(ex - 1, 16, 35, ex + 1, 18, 36, 0xf59e0b, MAT_EMISSIVE);
        }
        return vol;
      }
    );

    const dorsalIntactRuinEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:dorsal_temple_pedestal_intact`,
      vs,
      { x: -17 * vs, y: 0, z: -15 * vs },
      () => {
        const vol = new MicroVoxelVolume(34, 34, 30);
        vol.box(4, 0, 4, 30, 6, 26, 0x57534e, MAT_MATTE);
        vol.box(6, 6, 6, 28, 12, 24, 0x78716c, MAT_MATTE);
        vol.box(4, 6, 4, 14, 7, 13, 0x4d7c0f, MAT_MATTE);
        vol.box(21, 12, 15, 28, 13, 24, 0x3f6212, MAT_MATTE);
        sculptTaperedCapsule(vol, 17, 11, 15, 14, 31, 11, 7.6, 6.8, 0xa8a29e, MAT_MATTE);
        vol.carve(9, 28, 6, 15, 33, 14);
        for (let f = 0; f < 8; f++) {
          const ang = (f / 8) * Math.PI * 2;
          vol.line(
            17 + Math.cos(ang) * 7.2,
            12,
            15 + Math.sin(ang) * 7.2,
            14 + Math.cos(ang) * 6.5,
            29,
            11 + Math.sin(ang) * 6.5,
            0.7,
            0x78716c,
            MAT_MATTE
          );
        }
        return vol;
      }
    );

    const dorsalBrokenStumpEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:dorsal_temple_pedestal_broken`,
      vs,
      { x: -16 * vs, y: 0, z: -14 * vs },
      () => {
        const vol = new MicroVoxelVolume(32, 12, 28);
        vol.box(5, 0, 5, 27, 4, 23, 0x44403c, MAT_MATTE);
        vol.box(8, 4, 9, 15, 8, 18, 0x57534e, MAT_MATTE);
        vol.box(19, 4, 11, 25, 7, 20, 0x57534e, MAT_MATTE);
        vol.line(10, 4, 14, 22, 5, 14, 1.3, 0x38bdf8, MAT_EMISSIVE);
        return vol;
      }
    );

    const siegeCrusherClawEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:asymmetric_siege_crusher_chela`,
      vs,
      { x: -13 * vs, y: -10 * vs, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(26, 24, 44);
        sculptTaperedCapsule(vol, 13, 13, 2, 15, 13, 16, 5.2, 6.6, 0x334155, MAT_MATTE);
        vol.ellipsoid(14, 12, 28, 10.5, 9.8, 13.5, 0x475569, MAT_METAL);
        vol.box(7, 4, 24, 21, 10, 42, 0x64748b, MAT_METAL);
        vol.box(8, 13, 25, 20, 20, 41, 0x334155, MAT_METAL);
        for (const mz of [29, 34, 39]) {
          vol.box(10, 10, mz, 18, 13, mz + 1, 0xe2e8f0, MAT_MATTE);
        }
        return vol;
      }
    );

    const serratedCutterClawEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:asymmetric_cutter_chela`,
      vs,
      { x: -9 * vs, y: -8 * vs, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(18, 18, 34);
        sculptTaperedCapsule(vol, 9, 10, 2, 8, 10, 14, 3.8, 4.4, 0x334155, MAT_MATTE);
        sculptTaperedCapsule(vol, 8, 12, 14, 9, 13, 31, 4.2, 1.6, 0x475569, MAT_METAL);
        sculptTaperedCapsule(vol, 8, 7, 14, 9, 7, 30, 3.4, 1.4, 0x64748b, MAT_METAL);
        return vol;
      }
    );

    const crabLegEntry = (isLeft) =>
      getCachedVoxelPart(
        BOSS_PART_CACHE,
        `v19:${bossId}:crab_leg:${isLeft ? 'L' : 'R'}`,
        vs,
        { x: isLeft ? -18 * vs : 0, y: -14 * vs, z: -6 * vs },
        () => {
          const vol = new MicroVoxelVolume(19, 18, 12);
          const rx = isLeft ? 17 : 1;
          const kx = isLeft ? 7 : 11;
          const fx = isLeft ? 1 : 17;
          sculptTaperedCapsule(vol, rx, 13, 6, kx, 16, 6, 3.2, 2.6, 0x334155, MAT_MATTE);
          sculptTaperedCapsule(vol, kx, 16, 6, fx, 0, 6, 2.6, 1.2, 0x1e293b, MAT_METAL);
          return vol;
        }
      );

    const p2BrineGeyserEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v19:${bossId}:p2_brine_foam`,
      vs,
      { x: -24 * vs, y: 0, z: -20 * vs },
      () => {
        const vol = new MicroVoxelVolume(48, 16, 40);
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          const gx = Math.round(24 + Math.cos(ang) * 20);
          const gz = Math.round(20 + Math.sin(ang) * 16);
          vol.cone(gx, gz, 1, 14, 2.8, 0.7, k % 2 === 0 ? 0xe0f2fe : 0x38bdf8, MAT_EMISSIVE);
        }
        return vol;
      }
    );

    const baseBodyY = 12 * vs;
    const bodyGroup = instantiateCachedPartPivot('carapaceBodyGroup', 0, baseBodyY, 0, carapaceEntry, mats);
    const dorsalTempleRuinPivot = instantiateCachedPartPivot('dorsalTempleRuinPivot', 0, 18 * vs, -2 * vs, dorsalIntactRuinEntry, mats);
    const dorsalShatteredStumpPivot = instantiateCachedPartPivot('dorsalShatteredStumpPivot', 0, 18 * vs, -2 * vs, dorsalBrokenStumpEntry, mats);
    dorsalShatteredStumpPivot.visible = false;
    bodyGroup.add(dorsalTempleRuinPivot, dorsalShatteredStumpPivot);

    const pincerClawLeftPivot = instantiateCachedPartPivot('pincerClawLeftPivot', -18 * vs, 19 * vs, 13 * vs, serratedCutterClawEntry, mats);
    const siegeClawRightPivot = instantiateCachedPartPivot('siegeClawRightPivot', 19 * vs, 20 * vs, 13 * vs, siegeCrusherClawEntry, mats);

    const crabLegs = [];
    for (let row = 0; row < 3; row++) {
      const lz = (8 - row * 9) * vs;
      const legL = instantiateCachedPartPivot(`crabLeg_L${row}`, -19 * vs, 14 * vs, lz, crabLegEntry(true), mats);
      const legR = instantiateCachedPartPivot(`crabLeg_R${row}`, 19 * vs, 14 * vs, lz, crabLegEntry(false), mats);
      root.add(legL, legR);
      crabLegs.push(legL, legR);
    }

    const phase2Group = instantiateCachedPartPivot('phase2AwakeningGroup', 0, 12 * vs, 0, p2BrineGeyserEntry, mats);
    phase2Group.visible = false;

    root.add(bodyGroup, pincerClawLeftPivot, siegeClawRightPivot, phase2Group);
    root.userData.bossRig = {
      kind: 'ridge_crab',
      bossId,
      vs,
      baseBodyY,
      bodyGroup,
      dorsalTempleRuinPivot,
      dorsalShatteredStumpPivot,
      dorsalPedestalBroken: false,
      pincerClawLeftPivot,
      siegeClawRightPivot,
      crabLegs,
      phase2Group,
      phase2Active: false,
    };
    return root;
  }

  if (bossId === 'boss_lg_frostcrown_wyrm') {
    // 15. Frostcrown Glacial Wyrm: Armored Sapphire-Ice Dragon Body + Faceted Dorsal Spines + Bat-Ribbed Aurora Ice Wings + 4 Clawed Limbs!
    const bodyEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:body`,
      vs,
      { x: -17 * vs, y: 0, z: -22 * vs },
      () => {
        const vol = new MicroVoxelVolume(34, 30, 44);
        vol.ellipsoid(17, 13, 22, 13.5, 10.5, 20.0, 0x0284c7, MAT_MATTE);
        vol.ellipsoid(17, 10, 23, 10.5, 7.5, 18.0, 0x7dd3fc, MAT_METAL);
        for (const fz of [7, 14, 21, 28, 35]) {
          vol.cone(17, fz, 21, 29, 3.0, 0.4, 0xcffafe, MAT_EMISSIVE);
        }
        return vol;
      }
    );
    const headEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:head`,
      vs,
      { x: -14 * vs, y: -6 * vs, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(28, 26, 34);
        sculptTaperedCapsule(vol, 14, 13, 2, 14, 15, 15, 7.5, 8.2, 0x0369a1, MAT_MATTE);
        sculptTaperedCapsule(vol, 14, 15, 15, 14, 13, 31, 6.8, 3.8, 0x38bdf8, MAT_MATTE);
        sculptTaperedCapsule(vol, 14, 8, 14, 14, 6, 29, 5.2, 2.8, 0x0284c7, MAT_MATTE);
        // Blazing absolute-zero breath core & diamond fangs
        vol.box(11, 8, 17, 17, 11, 28, 0x67e8f9, MAT_EMISSIVE);
        for (const tz of [20, 24, 28]) {
          vol.set(10, 11, tz, 0xf8fafc, MAT_MATTE);
          vol.set(18, 11, tz, 0xf8fafc, MAT_MATTE);
        }
        // Sweeping glacial crown horns
        sculptBezierHorn3D(vol, [8, 19, 12], [2, 23, 4], [4, 25, 0], 2.6, 0.5, 0x7dd3fc, 0xe0f2fe, MAT_EMISSIVE, 2);
        sculptBezierHorn3D(vol, [20, 19, 12], [26, 23, 4], [24, 25, 0], 2.6, 0.5, 0x7dd3fc, 0xe0f2fe, MAT_EMISSIVE, 2);
        return vol;
      }
    );
    const wingEntry = (isLeft) =>
      getCachedVoxelPart(
        BOSS_PART_CACHE,
        `v13:${bossId}:wing:${isLeft ? 'L' : 'R'}`,
        vs,
        { x: isLeft ? -42 * vs : 0, y: -8 * vs, z: -14 * vs },
        () => {
          const vol = new MicroVoxelVolume(43, 26, 28);
          const rx = isLeft ? 41 : 1;
          const ax = isLeft ? 16 : 26;
          const tx = isLeft ? 1 : 41;
          sculptTaperedCapsule(vol, rx, 14, 16, ax, 23, 22, 2.5, 1.8, 0x0284c7, MAT_METAL);
          sculptTaperedCapsule(vol, ax, 23, 22, tx, 18, 14, 1.8, 0.9, 0x7dd3fc, MAT_METAL);
          for (let rib = 0; rib < 5; rib++) {
            const endX = isLeft ? 2 + rib * 7 : 40 - rib * 7;
            const endZ = 3 + rib * 2;
            sculptTaperedCapsule(vol, ax, 22, 21, endX, 5 + rib * 2, endZ, 1.3, 0.5, rib % 2 === 0 ? 0xe0f2fe : 0x38bdf8, MAT_EMISSIVE);
          }
          return vol;
        }
      );
    const legEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:leg`,
      vs,
      { x: -6 * vs, y: -17 * vs, z: -6 * vs },
      () => {
        const vol = new MicroVoxelVolume(13, 19, 15);
        sculptTaperedCapsule(vol, 6, 17, 6, 6, 3, 8, 4.2, 3.0, 0x0369a1, MAT_MATTE);
        for (const cxOff of [3, 6, 9]) {
          vol.box(cxOff, 0, 9, cxOff, 2, 13, 0xe0f2fe, MAT_METAL);
        }
        return vol;
      }
    );
    const tailEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:tail`,
      vs,
      { x: -7 * vs, y: -6 * vs, z: -32 * vs },
      () => {
        const vol = new MicroVoxelVolume(14, 14, 34);
        sculptBezierHorn3D(vol, [7, 8, 32], [7, 5, 16], [7, 9, 2], 5.4, 1.4, 0x0284c7, 0x67e8f9, MAT_MATTE, 4);
        vol.sphere(7, 9, 3, 3.8, 0x67e8f9, MAT_EMISSIVE);
        return vol;
      }
    );
    const p2AuroraEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:p2_aurora_crest`,
      vs,
      { x: -18 * vs, y: 0, z: -18 * vs },
      () => {
        const vol = new MicroVoxelVolume(36, 18, 36);
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          sculptTaperedCapsule(vol, 18 + Math.cos(ang) * 8, 2, 18 + Math.sin(ang) * 8, 18 + Math.cos(ang) * 16, 16, 18 + Math.sin(ang) * 16, 1.8, 0.4, 0x67e8f9, MAT_EMISSIVE);
        }
        return vol;
      }
    );

    const bodyGroup = instantiateCachedPartPivot('bodyGroup', 0, 17 * vs, 0, bodyEntry, mats);
    const headPivot = instantiateCachedPartPivot('headPivot', 0, 31 * vs, 19 * vs, headEntry, mats);
    const wingLPivot = instantiateCachedPartPivot('wingLPivot', -12 * vs, 31 * vs, 3 * vs, wingEntry(true), mats);
    const wingRPivot = instantiateCachedPartPivot('wingRPivot', 12 * vs, 31 * vs, 3 * vs, wingEntry(false), mats);
    const leftArmPivot = instantiateCachedPartPivot('limbFL', -11 * vs, 17 * vs, 10 * vs, legEntry, mats);
    const rightArmPivot = instantiateCachedPartPivot('limbFR', 11 * vs, 17 * vs, 10 * vs, legEntry, mats);
    const leftLegPivot = instantiateCachedPartPivot('limbBL', -11 * vs, 17 * vs, -10 * vs, legEntry, mats);
    const rightLegPivot = instantiateCachedPartPivot('limbBR', 11 * vs, 17 * vs, -10 * vs, legEntry, mats);
    const tailPivot = instantiateCachedPartPivot('tailPivot', 0, 22 * vs, -19 * vs, tailEntry, mats);
    const phase2Group = instantiateCachedPartPivot('phase2AwakeningGroup', 0, 38 * vs, 0, p2AuroraEntry, mats);
    phase2Group.visible = false;

    root.add(bodyGroup, headPivot, wingLPivot, wingRPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot, tailPivot, phase2Group);
    root.userData.bossRig = {
      kind: 'dragon_wyrm',
      bossId,
      vs,
      baseBodyY: 17 * vs,
      bodyGroup,
      headPivot,
      wingLPivot,
      wingRPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      tailPivot,
      phase2Group,
      phase2Active: false,
    };
    return root;
  }

  if (bossId === 'boss_lg_magma_colossus_titan') {
    // 16. Magma Colossus Titan: Bevelled Hovering Obsidian Tectonic Plates + Multi-Layer Reactor Core + Forward World-Cleaver Magma Greatsword!
    const coreTorsoEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:core_torso`,
      vs,
      { x: -21 * vs, y: 0, z: -15 * vs },
      () => {
        const vol = new MicroVoxelVolume(42, 40, 30);
        // Blazing molten magma reactor heart
        vol.sphere(21, 22, 15, 10.5, 0xff4500, MAT_EMISSIVE);
        vol.sphere(21, 22, 17, 7.2, 0xfef08a, MAT_EMISSIVE);
        // Sculpted hovering fractured obsidian armor plates framing the reactor
        vol.ellipsoid(8, 28, 15, 6.5, 9.5, 10.5, 0x18181b, MAT_METAL);
        vol.ellipsoid(34, 28, 15, 6.5, 9.5, 10.5, 0x18181b, MAT_METAL);
        vol.ellipsoid(13, 9, 15, 5.5, 6.5, 8.5, 0x27272a, MAT_METAL);
        vol.ellipsoid(29, 9, 15, 5.5, 6.5, 8.5, 0x27272a, MAT_METAL);
        vol.cylinder(21, 15, 2, 6, 12.5, 11.5, 0x1c1917, MAT_METAL);
        return vol;
      }
    );
    const headEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:head`,
      vs,
      { x: -13 * vs, y: 0, z: -13 * vs },
      () => {
        const vol = new MicroVoxelVolume(26, 26, 26);
        vol.ellipsoid(13, 11, 13, 8.5, 8.8, 8.5, 0x18181b, MAT_METAL);
        vol.box(7, 10, 20, 19, 13, 22, 0xffaa2b, MAT_EMISSIVE);
        sculptBezierHorn3D(vol, [7, 17, 13], [3, 22, 14], [5, 25, 18], 2.6, 0.5, 0x27272a, 0xff5917, MAT_EMISSIVE, 2);
        sculptBezierHorn3D(vol, [19, 17, 13], [23, 22, 14], [21, 25, 18], 2.6, 0.5, 0x27272a, 0xff5917, MAT_EMISSIVE, 2);
        return vol;
      }
    );
    const fistArmEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:fist_arm`,
      vs,
      { x: -10 * vs, y: -28 * vs, z: -10 * vs },
      () => {
        const vol = new MicroVoxelVolume(20, 36, 20);
        vol.ellipsoid(10, 24, 10, 6.5, 8.5, 6.5, 0x18181b, MAT_METAL);
        vol.sphere(10, 14, 10, 3.8, 0xff5917, MAT_EMISSIVE);
        vol.ellipsoid(10, 6, 11, 7.5, 6.2, 7.5, 0x27272a, MAT_METAL);
        vol.box(5, 4, 17, 15, 7, 19, 0xffaa2b, MAT_EMISSIVE);
        return vol;
      }
    );
    const legEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:leg`,
      vs,
      { x: -8 * vs, y: -22 * vs, z: -8 * vs },
      () => {
        const vol = new MicroVoxelVolume(16, 24, 16);
        sculptTaperedCapsule(vol, 8, 22, 8, 8, 2, 8, 5.8, 6.4, 0x18181b, MAT_METAL);
        vol.box(6, 8, 14, 10, 15, 15, 0xff5917, MAT_EMISSIVE);
        vol.cylinder(8, 8, 0, 3, 6.8, 6.5, 0x27272a, MAT_METAL);
        return vol;
      }
    );
    // Cleanly forward-projected molten World-Cleaver greatsword (zero self-clipping into shoulder!)
    const magmaSwordEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:p2_magma_sword`,
      vs,
      { x: -6 * vs, y: -4 * vs, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(13, 14, 48);
        vol.box(4, 3, 2, 8, 10, 44, 0xff5917, MAT_EMISSIVE);
        vol.box(5, 5, 6, 7, 8, 47, 0xfef08a, MAT_EMISSIVE);
        vol.box(2, 2, 2, 10, 11, 6, 0x18181b, MAT_METAL);
        return vol;
      }
    );

    const baseBodyY = 22 * vs;
    const bodyGroup = instantiateCachedPartPivot('bodyGroup', 0, baseBodyY, 0, coreTorsoEntry, mats);
    const headPivot = instantiateCachedPartPivot('headPivot', 0, 61 * vs, 0, headEntry, mats);
    const leftArmPivot = instantiateCachedPartPivot('leftArmPivot', -24 * vs, 53 * vs, 0, fistArmEntry, mats);
    const rightArmPivot = instantiateCachedPartPivot('rightArmPivot', 24 * vs, 53 * vs, 0, fistArmEntry, mats);
    const leftLegPivot = instantiateCachedPartPivot('leftLegPivot', -10 * vs, 22 * vs, 0, legEntry, mats);
    const rightLegPivot = instantiateCachedPartPivot('rightLegPivot', 10 * vs, 22 * vs, 0, legEntry, mats);
    const phase2Group = instantiateCachedPartPivot('phase2AwakeningGroup', 0, -24 * vs, 8 * vs, magmaSwordEntry, mats);
    phase2Group.visible = false;
    rightArmPivot.add(phase2Group);

    root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);
    root.userData.bossRig = {
      kind: 'humanoid_boss',
      bossId,
      vs,
      baseBodyY,
      bodyGroup,
      headPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      phase2Group,
      phase2Active: false,
    };
    return root;
  }

  if (bossId === 'boss_lg_seraphim_arbiter') {
    // 17. Six-Winged Golden Seraphim Arbiter: Fluted Cathedral Plate + 6 Gilded Light-Wings + Double Astrolabe Halo + Cruciform Excalibur!
    const torsoEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:torso`,
      vs,
      { x: -17 * vs, y: 0, z: -12 * vs },
      () => {
        const vol = new MicroVoxelVolume(34, 38, 24);
        vol.ellipsoid(17, 12, 12, 9.5, 9.5, 7.5, 0xe2e8f0, MAT_METAL);
        vol.ellipsoid(17, 25, 12, 12.5, 11.5, 9.0, 0xf8fafc, MAT_METAL);
        sculptLayeredSamuraiPauldron(vol, 5, 34, 12, -1, 0xf8fafc, 0xd4af37, 0xfef08a);
        sculptLayeredSamuraiPauldron(vol, 29, 34, 12, 1, 0xf8fafc, 0xd4af37, 0xfef08a);
        // Golden cathedral cruciform breastplate relief
        vol.box(15, 12, 19, 19, 32, 21, 0xd4af37, MAT_METAL);
        vol.box(11, 24, 19, 23, 27, 21, 0xd4af37, MAT_METAL);
        vol.box(16, 15, 21, 18, 30, 22, 0xfef08a, MAT_EMISSIVE);
        return vol;
      }
    );
    const headEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:head`,
      vs,
      { x: -12 * vs, y: 0, z: -12 * vs },
      () => {
        const vol = new MicroVoxelVolume(24, 26, 24);
        vol.ellipsoid(12, 13, 12, 8.2, 9.8, 8.5, 0xf8fafc, MAT_METAL);
        vol.cone(12, 11, 18, 25, 6.5, 0.8, 0xd4af37, MAT_METAL);
        // Faceless blazing golden cross visor
        vol.box(11, 6, 19, 13, 18, 21, 0xfde047, MAT_EMISSIVE);
        vol.box(7, 13, 19, 17, 15, 21, 0xfde047, MAT_EMISSIVE);
        return vol;
      }
    );
    const crossSwordArmEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:cross_sword`,
      vs,
      { x: -12 * vs, y: -24 * vs, z: -12 * vs },
      () => {
        const vol = new MicroVoxelVolume(24, 66, 26);
        sculptTaperedCapsule(vol, 12, 26, 12, 12, 15, 14, 4.5, 3.6, 0xd4af37, MAT_METAL);
        // Colossal Cruciform Judgement Excalibur Greatsword
        sculptTaperedCapsule(vol, 12, 3, 14, 12, 19, 14, 1.6, 1.8, 0x78350f, MAT_MATTE);
        vol.box(3, 19, 12, 21, 22, 16, 0xd4af37, MAT_METAL);
        vol.sphere(12, 20.5, 17, 2.2, 0x38bdf8, MAT_EMISSIVE);
        for (let y = 22; y <= 64; y++) {
          const w = y > 58 ? Math.max(0, 3 - Math.floor((y - 58) * 0.6)) : 2;
          vol.box(12 - w, y, 13, 12 + w, y, 15, 0xfbbf24, MAT_METAL);
          vol.set(12, y, 16, 0xfef08a, MAT_EMISSIVE);
        }
        return vol;
      }
    );
    const shieldArmEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:left_aegis_arm`,
      vs,
      { x: -10 * vs, y: -24 * vs, z: -10 * vs },
      () => {
        const vol = new MicroVoxelVolume(20, 34, 24);
        sculptTaperedCapsule(vol, 10, 26, 10, 10, 14, 13, 4.4, 3.5, 0xe2e8f0, MAT_METAL);
        // Kite-shaped celestial Aegis shield on left forearm
        for (let y = 4; y <= 24; y++) {
          const hw = Math.max(1, Math.round(6 - Math.abs(y - 16) * 0.35));
          vol.box(5, y, 14 - hw, 7, y, 14 + hw, y === 24 || y === 4 ? 0xd4af37 : 0xf8fafc, MAT_METAL);
        }
        vol.box(4, 10, 14, 5, 20, 15, 0xfde047, MAT_EMISSIVE);
        return vol;
      }
    );
    const haloEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:halo`,
      vs,
      { x: -21 * vs, y: -21 * vs, z: -3 * vs },
      () => {
        const vol = new MicroVoxelVolume(42, 42, 6);
        for (let a = 0; a < 72; a++) {
          const rad = (a / 72) * Math.PI * 2;
          const hx = Math.round(21 + Math.cos(rad) * 18);
          const hy = Math.round(21 + Math.sin(rad) * 18);
          vol.box(hx, hy, 2, hx + 1, hy + 1, 3, 0xfde047, MAT_EMISSIVE);
          if (a % 2 === 0) {
            const ix = Math.round(21 + Math.cos(rad) * 13);
            const iy = Math.round(21 + Math.sin(rad) * 13);
            vol.set(ix, iy, 2, 0xd4af37, MAT_METAL);
          }
        }
        return vol;
      }
    );
    const wingEntry = (isLeft) =>
      getCachedVoxelPart(
        BOSS_PART_CACHE,
        `v13:${bossId}:light_wing:${isLeft ? 'L' : 'R'}`,
        vs,
        { x: isLeft ? -34 * vs : 0, y: -8 * vs, z: -3 * vs },
        () => {
          const vol = new MicroVoxelVolume(35, 18, 6);
          for (let f = 0; f < 11; f++) {
            const wx = isLeft ? 33 - f * 3 : 1 + f * 3;
            sculptTaperedCapsule(vol, isLeft ? 33 : 1, 13, 3, wx, Math.max(2, 15 - f * 1.1), 2, 1.4, 0.5, f % 2 === 0 ? 0xfde047 : 0xd4af37, f % 2 === 0 ? MAT_EMISSIVE : MAT_METAL);
          }
          return vol;
        }
      );
    const legEntry = getCachedVoxelPart(
      BOSS_PART_CACHE,
      `v13:${bossId}:leg`,
      vs,
      { x: -6 * vs, y: -25 * vs, z: -6 * vs },
      () => {
        const vol = new MicroVoxelVolume(12, 26, 14);
        sculptTaperedCapsule(vol, 6, 25, 6, 6, 3, 7, 4.0, 3.0, 0xf8fafc, MAT_METAL);
        vol.ellipsoid(6, 13, 9, 3.8, 2.6, 3.2, 0xd4af37, MAT_METAL);
        vol.box(3, 0, 4, 9, 2, 11, 0xd4af37, MAT_METAL);
        return vol;
      }
    );

    const baseBodyY = 25 * vs;
    const bodyGroup = instantiateCachedPartPivot('bodyGroup', 0, baseBodyY, 0, torsoEntry, mats);
    const headPivot = instantiateCachedPartPivot('headPivot', 0, 61 * vs, 0, headEntry, mats);
    const leftArmPivot = instantiateCachedPartPivot('leftArmPivot', -18 * vs, 54 * vs, 0, shieldArmEntry, mats);
    const rightArmPivot = instantiateCachedPartPivot('rightArmPivot', 18 * vs, 54 * vs, 0, crossSwordArmEntry, mats);
    const leftLegPivot = instantiateCachedPartPivot('leftLegPivot', -7 * vs, 25 * vs, 0, legEntry, mats);
    const rightLegPivot = instantiateCachedPartPivot('rightLegPivot', 7 * vs, 25 * vs, 0, legEntry, mats);
    const haloPivot = instantiateCachedPartPivot('haloPivot', 0, 58 * vs, -9 * vs, haloEntry, mats);

    const sixWings = [];
    for (let pair = 0; pair < 3; pair++) {
      const wy = (57 - pair * 9.5) * vs;
      const wl = instantiateCachedPartPivot(`seraphWingL_${pair}`, -9 * vs, wy, -6 * vs, wingEntry(true), mats);
      const wr = instantiateCachedPartPivot(`seraphWingR_${pair}`, 9 * vs, wy, -6 * vs, wingEntry(false), mats);
      root.add(wl, wr);
      sixWings.push(wl, wr);
    }

    const phase2Group = instantiateCachedPartPivot('phase2AwakeningGroup', -22 * vs, 54 * vs, 4 * vs, crossSwordArmEntry, mats);
    phase2Group.visible = false;

    root.add(bodyGroup, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot, haloPivot, phase2Group);
    root.userData.bossRig = {
      kind: 'seraphim_boss',
      bossId,
      vs,
      baseBodyY,
      bodyGroup,
      headPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      haloPivot,
      sixWings,
      phase2Group,
      phase2Active: false,
    };
    return root;
  }

  // 18. Abyssal Dreammoth Broodmother (`boss_lg_abyssal_elder_brain`):
  // Convoluted Cerebral-Gyri Amethyst Brain Dome + Glaring Golden-Slit Eye + Bronze Cradle + 6 Sucker-Lined Tentacles!
  const brainEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:brain_core`,
    vs,
    { x: -21 * vs, y: -14 * vs, z: -21 * vs },
    () => {
      const vol = new MicroVoxelVolume(42, 30, 42);
      // Bilateral cerebral hemispheres with sinusoidal gyri/sulci folds
      vol.ellipsoid(15, 16, 21, 12.5, 11.5, 16.5, 0x581c87, MAT_MATTE);
      vol.ellipsoid(27, 16, 21, 12.5, 11.5, 16.5, 0x6b21a8, MAT_MATTE);
      // Obsidian & bronze levitation containment cradle ring underneath
      vol.cylinder(21, 21, 3, 7, 15.5, 13.5, 0x1e1b4b, MAT_METAL);
      vol.cylinder(21, 21, 6, 8, 16.2, 16.0, 0xd4af37, MAT_METAL);
      // Glowing cortical amethyst neural fissures
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2;
        sculptBezierHorn3D(
          vol,
          [21 + Math.cos(ang) * 4, 26, 21 + Math.sin(ang) * 4],
          [21 + Math.cos(ang + 0.3) * 11, 23, 21 + Math.sin(ang + 0.3) * 12],
          [21 + Math.cos(ang) * 15, 14, 21 + Math.sin(ang) * 16],
          1.1,
          0.7,
          0xd946ef,
          0x38bdf8,
          MAT_EMISSIVE,
          0
        );
      }
      // Glaring central golden-slit abyssal eye
      vol.sphere(21, 16, 36, 4.8, 0xfef08a, MAT_EMISSIVE);
      vol.box(20, 12, 39, 22, 20, 40, 0x09090b, MAT_MATTE);
      return vol;
    }
  );

  const tentacleEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:tentacle`,
    vs,
    { x: -7 * vs, y: -26 * vs, z: 0 },
    () => {
      const vol = new MicroVoxelVolume(14, 30, 32);
      sculptBezierHorn3D(vol, [7, 26, 2], [7, 13, 16], [7, 3, 30], 4.0, 0.9, 0x4c1d95, 0xa855f7, MAT_MATTE, 3);
      for (const [sy0, sz0] of [[18, 9], [12, 16], [7, 23]]) {
        vol.sphere(7, sy0 - 2, sz0 + 1, 1.3, 0x38bdf8, MAT_EMISSIVE);
      }
      return vol;
    }
  );

  const p2ShardsEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:p2_shards`,
    vs,
    { x: -26 * vs, y: -6 * vs, z: -26 * vs },
    () => {
      const vol = new MicroVoxelVolume(52, 16, 52);
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2;
        const sx0 = Math.round(26 + Math.cos(ang) * 22);
        const sz0 = Math.round(26 + Math.sin(ang) * 22);
        vol.cone(sx0, sz0, 7, 15, 3.2, 0.4, 0x38bdf8, MAT_EMISSIVE);
        vol.cone(sx0, sz0, 7, 1, 3.2, 0.4, 0xd946ef, MAT_EMISSIVE);
      }
      return vol;
    }
  );

  const psionicPlinthEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `v13:${bossId}:psionic_anchor_ring`,
    vs,
    { x: -16 * vs, y: 0, z: -16 * vs },
    () => {
      const vol = new MicroVoxelVolume(32, 5, 32);
      vol.cylinder(16, 16, 0, 2, 14.5, 13.5, 0x1e1b4b, MAT_METAL);
      vol.cylinder(16, 16, 2, 3, 12.0, 11.2, 0xd4af37, MAT_METAL);
      vol.cylinder(16, 16, 1, 2, 9.5, 9.5, 0xa855f7, MAT_EMISSIVE);
      return vol;
    }
  );
  const psionicPlinth = instantiateCachedPartPivot('psionicPlinth', 0, 0, 0, psionicPlinthEntry, mats);
  root.add(psionicPlinth);

  const baseBodyY = 36 * vs;
  const bodyGroup = instantiateCachedPartPivot('bodyGroup', 0, baseBodyY, 0, brainEntry, mats);
  root.add(bodyGroup);

  const tentaclePivots = [];
  for (let i = 0; i < 6; i++) {
    const yaw = (i / 6) * Math.PI * 2;
    const tx = Math.sin(yaw) * 13 * vs;
    const tz = Math.cos(yaw) * 13 * vs;
    const tp = instantiateCachedPartPivot(`tentacle_${i}`, tx, 31 * vs, tz, tentacleEntry, mats);
    tp.rotation.order = 'YXZ';
    tp.rotation.y = yaw;
    root.add(tp);
    tentaclePivots.push(tp);
  }

  const phase2Group = instantiateCachedPartPivot('phase2AwakeningGroup', 0, 36 * vs, 0, p2ShardsEntry, mats);
  phase2Group.visible = false;
  root.add(phase2Group);

  root.userData.bossRig = {
    kind: 'elder_brain',
    bossId,
    vs,
    baseBodyY,
    bodyGroup,
    tentaclePivots,
    phase2Group,
    phase2Active: false,
  };
  return root;
}

/**
 * Instantiates a complete, articulated, geometry-cached 0.042m ~ 0.048m 3D micro-voxel Boss rig
 * for any of the 18 Small / Medium / Large Labyrinth Bosses!
 *
 * @param {string|object} bossIdOrSpec Boss ID from LABYRINTH_BOSS_CATALOG or spec object
 * @param {object} [options] `{ materials, difficultyRank, awakenPhase2 }`
 * @returns {THREE.Group}
 */
export function breakRidgeCrabDorsalPedestal3D(bossGroup) {
  const rig = bossGroup?.userData?.bossRig;
  if (!rig || rig.kind !== 'ridge_crab') return false;
  rig.dorsalPedestalBroken = true;
  if (rig.dorsalTempleRuinPivot) rig.dorsalTempleRuinPivot.visible = false;
  if (rig.dorsalShatteredStumpPivot) rig.dorsalShatteredStumpPivot.visible = true;
  return true;
}

export function buildLabyrinthBoss3DMesh(bossIdOrSpec, options = {}) {
  const resolvedId =
    typeof bossIdOrSpec === 'string' ? resolveDeepwellBossId(bossIdOrSpec) : null;
  const spec =
    typeof bossIdOrSpec === 'string'
      ? LABYRINTH_BOSS_CATALOG[resolvedId] || LABYRINTH_BOSS_CATALOG[bossIdOrSpec]
      : bossIdOrSpec;
  if (!spec) {
    throw new Error(`[buildLabyrinthBoss3DMesh] Unknown Boss ID: ${String(bossIdOrSpec)}`);
  }

  const mats = getSharedLabyrinthMaterials(options.materials);
  let group = null;
  if (spec.id === 'boss_bellback') {
    group = buildBellbackBoarBossRig(spec, mats);
  } else if (spec.id === 'boss_md_crystal_scorpion_king') {
    group = buildScorpionKingBossRig(spec, mats);
  } else if (spec.sizeTier === 'large') {
    group = buildLargeBehemothBossRig(spec, mats);
  } else {
    group = buildHumanoidOrMediumBossRig(spec, mats);
  }

  const auraRingGroup = buildBossPhase2AuraRing3D(spec, { materials: mats });
  auraRingGroup.visible = false;
  group.add(auraRingGroup);
  if (group.userData.bossRig) {
    group.userData.bossRig.phase2AuraRingGroup = auraRingGroup;
  }

  group.scale.setScalar(spec.scale);
  group.userData.bossSpec = spec;
  group.userData.bossId = spec.id;
  group.userData.sizeTier = spec.sizeTier;
  group.userData.hpBars = spec.hpBars;
  group.userData.telegraphProfile = BOSS_SWORD_SKILL_TELEGRAPH_PROFILES[spec.id] || null;
  group.userData.awakenPhase2 = () => awakenLabyrinthBossPhase2(group);
  group.userData.animate = (state, elapsedSec, dt) =>
    animateLabyrinthBoss3D(group, state, elapsedSec, dt);

  if (options.awakenPhase2) {
    awakenLabyrinthBossPhase2(group);
  }
  return group;
}

function markVfxOverlayHierarchy(rootObj) {
  if (!rootObj || typeof rootObj.traverse !== 'function') return rootObj;
  rootObj.traverse((node) => {
    node.userData = node.userData || {};
    node.userData.isActorMesh = true;
    node.userData.isVfxOverlay = true;
    if (node.isMesh) {
      node.castShadow = false;
      node.receiveShadow = false;
    }
  });
  return rootObj;
}

function resolvePhase2CrimsonOrCyanPalette(spec) {
  const rawHex = Number(spec?.phase2Awakening?.auraHex ?? 0xf43f5e);
  // Classify into Crimson-Flame vs Cobalt-Cyan sword-qi families while preserving signature boss hue
  const r = (rawHex >> 16) & 0xff;
  const b = rawHex & 0xff;
  const isCrimsonFamily = r >= b;
  return {
    primaryHex: rawHex,
    secondaryHex: isCrimsonFamily ? 0xfda4af : 0x67e8f9,
    contrastQiHex: isCrimsonFamily ? 0xef4444 : 0x38bdf8,
    rubbleStoneHex: isCrimsonFamily ? 0x451a03 : 0x1e293b,
    rubbleCrystalHex: isCrimsonFamily ? 0xf43f5e : 0x2dd4bf,
    family: isCrimsonFamily ? 'crimson_sword_qi' : 'cobalt_cyan_sword_qi',
  };
}

/**
 * Sculpts & instantiates the V11-R3 Phase-2 Awakening Aura Ring (`二阶段狂暴气场环`)
 * placed beneath the Boss's feet: counter-rotating Crimson / Cobalt-Cyan Sword-Qi Halos
 * plus 10 anti-gravity levitating micro-voxel stone & crystal debris particles.
 */
export function buildBossPhase2AuraRing3D(bossIdOrSpec, options = {}) {
  const spec =
    typeof bossIdOrSpec === 'string'
      ? LABYRINTH_BOSS_CATALOG[bossIdOrSpec] || LABYRINTH_BOSS_LIST[0]
      : bossIdOrSpec || LABYRINTH_BOSS_LIST[0];
  const mats = getSharedLabyrinthMaterials(options.materials);
  const vs = LABYRINTH_BOSS_VOXEL_SIZE;
  const pal = resolvePhase2CrimsonOrCyanPalette(spec);

  const outerEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `p2_aura_outer:${pal.primaryHex}:${pal.contrastQiHex}`,
    vs,
    { x: -22 * vs, y: 0, z: -22 * vs },
    () => {
      const vol = new MicroVoxelVolume(44, 10, 44);
      const cx = 21.5;
      const cz = 21.5;
      for (let a = 0; a < 72; a++) {
        const ang = (a / 72) * Math.PI * 2;
        const rx = Math.round(cx + Math.cos(ang) * 18.5);
        const rz = Math.round(cz + Math.sin(ang) * 18.5);
        vol.set(rx, 0, rz, pal.primaryHex, MAT_EMISSIVE);
        if ((a & 1) === 0) {
          const irx = Math.round(cx + Math.cos(ang) * 15.0);
          const irz = Math.round(cz + Math.sin(ang) * 15.0);
          vol.set(irx, 0, irz, pal.secondaryHex, MAT_EMISSIVE);
        }
      }
      // 16 rising jagged sword-qi flame tongues around the perimeter
      for (let k = 0; k < 16; k++) {
        const ang = (k / 16) * Math.PI * 2;
        const bx = cx + Math.cos(ang) * 18.2;
        const bz = cz + Math.sin(ang) * 18.2;
        const tx = cx + Math.cos(ang + 0.14) * 19.6;
        const tz = cz + Math.sin(ang + 0.14) * 19.6;
        const spireH = k % 2 === 0 ? 7 : 4;
        vol.line(bx, 1, bz, tx, spireH, tz, 0.85, k % 2 === 0 ? pal.primaryHex : pal.contrastQiHex, MAT_EMISSIVE);
      }
      return vol;
    }
  );

  const innerEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `p2_aura_inner:${pal.secondaryHex}:${pal.contrastQiHex}`,
    vs,
    { x: -14 * vs, y: 0, z: -14 * vs },
    () => {
      const vol = new MicroVoxelVolume(28, 8, 28);
      const cx = 13.5;
      const cz = 13.5;
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * Math.PI * 2;
        const rx = Math.round(cx + Math.cos(ang) * 10.8);
        const rz = Math.round(cz + Math.sin(ang) * 10.8);
        const h = (a % 6 === 0) ? 4 : 1;
        vol.box(rx, 0, rz, rx, h, rz, a % 4 === 0 ? pal.secondaryHex : pal.contrastQiHex, MAT_EMISSIVE);
      }
      return vol;
    }
  );

  const debrisStoneEntry = getCachedVoxelPart(
    BOSS_PART_CACHE,
    `p2_aura_debris:${pal.rubbleStoneHex}:${pal.rubbleCrystalHex}`,
    vs,
    { x: -2 * vs, y: -2 * vs, z: -2 * vs },
    () => {
      const vol = new MicroVoxelVolume(5, 5, 5);
      vol.box(1, 1, 1, 3, 3, 3, pal.rubbleStoneHex, MAT_MATTE);
      vol.set(2, 4, 2, pal.rubbleCrystalHex, MAT_EMISSIVE);
      vol.set(3, 2, 1, pal.rubbleCrystalHex, MAT_EMISSIVE);
      return vol;
    }
  );

  const auraGroup = new THREE.Group();
  auraGroup.name = `BossPhase2AuraRing_${spec.id}`;
  auraGroup.position.set(0, 0.03, 0);

  const outerRingPivot = instantiateCachedPartPivot('p2OuterSwordQiHalo', 0, 0, 0, outerEntry, mats);
  const innerVortexPivot = instantiateCachedPartPivot('p2InnerAscendingVortex', 0, 0.04, 0, innerEntry, mats);
  auraGroup.add(outerRingPivot, innerVortexPivot);

  const levitatingDebrisNodes = [];
  const debrisCount = 10;
  for (let i = 0; i < debrisCount; i++) {
    const baseAngle = (i / debrisCount) * Math.PI * 2;
    const orbitRadius = (12.5 + (i % 3) * 3.4) * vs;
    const baseY = (6.8 + (i % 4) * 3.2) * vs;
    const chunkPivot = instantiateCachedPartPivot(
      `p2Debris_${i}`,
      Math.cos(baseAngle) * orbitRadius,
      baseY,
      Math.sin(baseAngle) * orbitRadius,
      debrisStoneEntry,
      mats
    );
    const chunkScale = 0.72 + (i % 3) * 0.22;
    chunkPivot.scale.setScalar(chunkScale);
    auraGroup.add(chunkPivot);
    levitatingDebrisNodes.push({
      pivot: chunkPivot,
      baseAngle,
      orbitRadius,
      orbitSpeed: (i % 2 === 0 ? 1 : -1) * (1.15 + (i % 3) * 0.35),
      baseY,
      bobAmp: (1.5 + (i % 3) * 0.7) * vs,
      bobFreq: 2.6 + (i % 4) * 0.45,
      phase: i * 0.75,
      spinX: 1.8 + (i % 3) * 0.6,
      spinZ: 1.4 + (i % 2) * 0.8,
    });
  }

  auraGroup.userData.auraRig = {
    family: pal.family,
    primaryHex: pal.primaryHex,
    outerRingPivot,
    innerVortexPivot,
    levitatingDebrisNodes,
  };

  return markVfxOverlayHierarchy(auraGroup);
}

/**
 * Triggers Phase-2 Ecological / Tactical Awakening on a 3D Boss Mesh Group.
 */
export function awakenLabyrinthBossPhase2(bossGroup) {
  const rig = bossGroup?.userData?.bossRig;
  if (!rig) return false;

  if (!rig.phase2AuraRingGroup && bossGroup) {
    const spec = bossGroup.userData?.bossSpec || LABYRINTH_BOSS_CATALOG[rig.bossId];
    const auraRing = buildBossPhase2AuraRing3D(spec);
    bossGroup.add(auraRing);
    rig.phase2AuraRingGroup = auraRing;
  }
  if (rig.phase2AuraRingGroup) {
    rig.phase2AuraRingGroup.visible = true;
  }

  if (rig.phase2Active) return true;
  rig.phase2Active = true;

  if (rig.phase2Group) {
    rig.phase2Group.visible = true;
  }
  return true;
}

/**
 * Advances 60fps joint animations across all 18 Small / Medium / Large Boss skeletons,
 * including Phase-2 awakened overdrive motions!
 */
function updatePhase2AuraRingKinematics(rig, elapsedSec, dt) {
  const auraGroup = rig?.phase2AuraRingGroup;
  const auraRig = auraGroup?.userData?.auraRig;
  if (!rig?.phase2Active || !auraGroup || !auraGroup.visible || !auraRig) return;

  auraRig.outerRingPivot.rotation.y += dt * 2.25;
  const outerPulse = 1 + Math.sin(elapsedSec * 5.2) * 0.065;
  auraRig.outerRingPivot.scale.set(outerPulse, 1 + Math.sin(elapsedSec * 6.4) * 0.14, outerPulse);

  auraRig.innerVortexPivot.rotation.y -= dt * 3.85;
  const riseCycle = (elapsedSec * 0.85) % 1;
  auraRig.innerVortexPivot.position.y = (0.5 + riseCycle * 5.5) * rig.vs;
  const innerScale = 0.88 + Math.sin(riseCycle * Math.PI) * 0.24;
  auraRig.innerVortexPivot.scale.set(innerScale, 1 + (1 - riseCycle) * 0.3, innerScale);

  for (let i = 0; i < auraRig.levitatingDebrisNodes.length; i++) {
    const node = auraRig.levitatingDebrisNodes[i];
    const ang = node.baseAngle + elapsedSec * node.orbitSpeed;
    node.pivot.position.x = Math.cos(ang) * node.orbitRadius;
    node.pivot.position.z = Math.sin(ang) * node.orbitRadius;
    node.pivot.position.y = node.baseY + Math.sin(elapsedSec * node.bobFreq + node.phase) * node.bobAmp;
    node.pivot.rotation.x += dt * node.spinX;
    node.pivot.rotation.z += dt * node.spinZ;
  }
}

export function animateLabyrinthBoss3D(bossGroup, animState = 'idle', elapsedSec = 0, dt = 0.016) {
  const rig = bossGroup?.userData?.bossRig;
  if (!rig) return;
  const speedMult = rig.phase2Active ? 1.45 : 1.0;
  const t = elapsedSec * speedMult;

  updatePhase2AuraRingKinematics(rig, elapsedSec, dt);

  if (rig.kind === 'elder_brain') {
    const pulse = 1 + Math.sin(t * 3.2) * 0.045;
    rig.bodyGroup.scale.set(pulse, 1 / pulse, pulse);
    rig.bodyGroup.position.y = (rig.baseBodyY ?? 36 * rig.vs) + Math.sin(t * 2.1) * 1.6 * rig.vs;
    for (let i = 0; i < rig.tentaclePivots.length; i++) {
      const tp = rig.tentaclePivots[i];
      const isAtk = animState === 'attack' || animState === 'phase2_burst';
      // Upward-biased radial tentacle lash ('YXZ' order) so tips NEVER dip below y = 0.000m stone floor!
      tp.rotation.x = (isAtk ? -0.42 : -0.22) + Math.sin(t * 3.6 + i * 1.05) * (isAtk ? 0.34 : 0.15);
      tp.rotation.z = Math.cos(t * 2.8 + i * 0.9) * 0.12;
    }
    if (rig.phase2Active && rig.phase2Group) {
      rig.phase2Group.rotation.y += dt * 2.4;
    }
    return;
  }

  if (rig.kind === 'bellback_boar') {
    const isAtk = animState === 'attack' || animState === 'phase2_burst' || animState === 'windup';
    const isWalk = animState === 'walk' || isAtk;
    const gallop = Math.sin(t * (isWalk ? 7.2 : 2.4));
    rig.bodyGroup.position.y = rig.baseBodyY + Math.abs(gallop) * (isWalk ? 1.8 : 0.5) * rig.vs;
    rig.headPivot.rotation.x = isAtk ? 0.28 + Math.sin(t * 8.0) * 0.22 : Math.sin(t * 2.2) * 0.08;
    if (rig.bellPivot) {
      const chimeFreq = rig.phase2Active || isAtk ? 16.0 : 3.2;
      const chimeAmp = rig.phase2Active || isAtk ? 0.14 : 0.03;
      rig.bellPivot.rotation.z = 0.16 + Math.sin(t * chimeFreq) * chimeAmp;
    }
    for (let i = 0; i < rig.quadLegs.length; i++) {
      const diagSign = i === 0 || i === 3 ? 1 : -1;
      rig.quadLegs[i].rotation.x = isWalk ? diagSign * gallop * 0.38 : 0;
    }
    return;
  }

  if (rig.kind === 'glassray_manta') {
    const isAtk = animState === 'attack' || animState === 'phase2_burst';
    const glideWave = Math.sin(t * (isAtk ? 5.2 : 2.8));
    rig.bodyGroup.position.y = rig.baseBodyY + glideWave * 1.6 * rig.vs;
    rig.bodyGroup.rotation.z = Math.cos(t * 2.2) * (isAtk ? 0.16 : 0.07);
    const wingUndulate = Math.sin(t * (isAtk ? 5.6 : 3.0)) * (isAtk ? 0.34 : 0.20);
    rig.wingLPivot.rotation.z = -0.06 - wingUndulate;
    rig.wingRPivot.rotation.z = 0.06 + wingUndulate;
    rig.headPivot.rotation.x = Math.sin(t * 2.4) * 0.08;
    rig.tailPivot.rotation.y = Math.sin(t * (isAtk ? 6.8 : 3.1)) * (isAtk ? 0.48 : 0.24);
    if (rig.phase2Active && rig.phase2Group) {
      rig.phase2Group.rotation.y += dt * 2.2;
    }
    return;
  }

  if (rig.kind === 'ridge_crab') {
    const isAtk = animState === 'attack' || animState === 'phase2_burst';
    const isWalk = animState === 'walk';
    const slam = Math.sin(t * (isAtk ? 5.8 : 2.1));
    rig.bodyGroup.position.y = rig.baseBodyY + Math.abs(slam) * (isAtk ? 1.4 : 0.45) * rig.vs;
    rig.siegeClawRightPivot.rotation.x = isAtk ? -0.35 + slam * 0.45 : -0.08 + slam * 0.08;
    rig.siegeClawRightPivot.rotation.y = isAtk ? -0.22 * Math.cos(t * 5.8) : -0.06;
    rig.pincerClawLeftPivot.rotation.y = isAtk ? 0.28 * Math.sin(t * 6.2) : 0.08 * slam;
    for (let i = 0; i < rig.crabLegs.length; i++) {
      const isLeft = (i & 1) === 0;
      const phase = (i >> 1) * 2.09 + (isLeft ? 0 : Math.PI);
      const lift = Math.max(0, Math.sin(t * 5.8 + phase)) * (isWalk || isAtk ? 0.24 : 0.04);
      rig.crabLegs[i].rotation.z = isLeft ? -lift : lift;
    }
    return;
  }

  if (rig.kind === 'scorpion_boss') {
    const strike = animState === 'attack' || animState === 'phase2_burst' ? Math.sin(t * 5.2) * 0.55 : Math.sin(t * 2.0) * 0.12;
    rig.clawLPivot.rotation.y = strike * 0.5;
    rig.clawRPivot.rotation.y = -strike * 0.5;
    rig.tailPivot.rotation.x = animState === 'attack' ? 0.45 + Math.sin(t * 6.0) * 0.45 : Math.sin(t * 2.2) * 0.15;
    for (let i = 0; i < rig.arachnidLegs.length; i++) {
      // Alternating tripod lift: stepping legs lift UPWARD, stance legs plant cleanly at y = 0.000m!
      const isLeft = (i & 1) === 0;
      const phase = (i >> 1) * 2.09 + (isLeft ? 0 : Math.PI);
      const lift = Math.max(0, Math.sin(t * 6.0 + phase)) * (animState === 'walk' ? 0.26 : 0.05);
      rig.arachnidLegs[i].rotation.z = isLeft ? -lift : lift;
    }
    return;
  }

  if (rig.kind === 'dragon_wyrm') {
    const flap = animState === 'attack' || animState === 'cast' || animState === 'phase2_burst' ? 0.42 : 0.20;
    // Outward-and-upward dragon wingbeats so outer wingtips never clip floor!
    rig.wingLPivot.rotation.z = -0.22 - Math.abs(Math.sin(t * 3.4)) * flap;
    rig.wingRPivot.rotation.z = 0.22 + Math.abs(Math.sin(t * 3.4)) * flap;
    rig.headPivot.rotation.x = animState === 'cast' ? -0.25 : Math.sin(t * 2.1) * 0.1;
    rig.tailPivot.rotation.y = Math.sin(t * 2.6) * 0.28;
    return;
  }

  // Humanoid / Medium / Colossus / Seraphim Bosses
  const isWalk = animState === 'walk';
  const isAtk = animState === 'attack' || animState === 'phase2_burst';
  const bob = Math.max(0, Math.sin(t * (isWalk ? 6.5 : 2.3))) * (rig.floatingRobe ? 0.07 : 0.025);
  rig.bodyGroup.position.y = (rig.baseBodyY ?? 23 * rig.vs) + bob;
  if (rig.capePivot) {
    rig.capePivot.rotation.x = 0.07 + Math.sin(t * (isWalk ? 6.5 : 2.3)) * (isWalk ? 0.16 : 0.05);
  }

  if (rig.headPivot) {
    rig.headPivot.rotation.y = Math.sin(t * 1.4) * 0.12;
  }
  if (rig.secondHeadPivot) {
    rig.secondHeadPivot.rotation.y = -Math.sin(t * 1.7) * 0.18;
    rig.secondHeadPivot.rotation.x = Math.cos(t * 2.5) * 0.12;
  }

  const baseLegY = rig.baseLegY ?? (rig.leftLegPivot ? rig.leftLegPivot.position.y : 25 * rig.vs);
  if (rig.baseLegY === undefined) rig.baseLegY = baseLegY;

  const activeRightArm = rig.rightArmPivot;
  if (isAtk) {
    const swing = Math.sin(t * 6.8);
    if (activeRightArm) activeRightArm.rotation.x = -1.05 + swing * 0.85;
    if (rig.leftArmPivot && rig.leftArmPivot.visible) rig.leftArmPivot.rotation.x = -0.82 - swing * 0.65;
    if (rig.leftLegPivot) {
      rig.leftLegPivot.rotation.x = 0;
      rig.leftLegPivot.position.y = baseLegY;
    }
    if (rig.rightLegPivot) {
      rig.rightLegPivot.rotation.x = 0;
      rig.rightLegPivot.position.y = baseLegY;
    }
  } else if (isWalk) {
    const stride = Math.sin(t * 6.5) * 0.42;
    const stepLift = Math.abs(stride) * 9.5 * rig.vs;
    if (activeRightArm) activeRightArm.rotation.x = -0.35 - stride * 0.65;
    if (rig.leftArmPivot && rig.leftArmPivot.visible) rig.leftArmPivot.rotation.x = -0.35 + stride * 0.65;
    if (rig.leftLegPivot) {
      rig.leftLegPivot.rotation.x = -stride;
      rig.leftLegPivot.position.y = baseLegY + stepLift;
    }
    if (rig.rightLegPivot) {
      rig.rightLegPivot.rotation.x = stride;
      rig.rightLegPivot.position.y = baseLegY + stepLift;
    }
  } else {
    if (activeRightArm) activeRightArm.rotation.x = -0.08 + Math.sin(t * 2.1) * 0.06;
    if (rig.leftArmPivot && rig.leftArmPivot.visible) rig.leftArmPivot.rotation.x = -0.08 - Math.sin(t * 2.1) * 0.06;
    if (rig.leftLegPivot) {
      rig.leftLegPivot.rotation.x = 0;
      rig.leftLegPivot.position.y = baseLegY;
    }
    if (rig.rightLegPivot) {
      rig.rightLegPivot.rotation.x = 0;
      rig.rightLegPivot.position.y = baseLegY;
    }
  }

  if (rig.clockworkKeyPivot) {
    rig.clockworkKeyPivot.rotation.z += dt * (rig.phase2Active ? 8.5 : 2.4);
  }
  if (rig.wingLPivot && rig.wingRPivot) {
    const wFlap = Math.sin(t * 3.8) * 0.28;
    rig.wingLPivot.rotation.y = wFlap;
    rig.wingRPivot.rotation.y = -wFlap;
  }
  if (rig.extraArms && rig.extraArms.length > 0) {
    for (let i = 0; i < rig.extraArms.length; i++) {
      rig.extraArms[i].rotation.x = -0.45 + Math.sin(t * (isAtk ? 8.0 : 2.8) + i * 1.3) * (isAtk ? 0.68 : 0.18);
    }
  }
  if (rig.tailPivot) {
    rig.tailPivot.rotation.y = Math.sin(t * 3.1) * 0.32;
  }
  if (rig.haloPivot) {
    rig.haloPivot.rotation.z += dt * (rig.phase2Active ? 2.6 : 0.85);
  }
  if (rig.sixWings) {
    for (let i = 0; i < rig.sixWings.length; i++) {
      const sign = i % 2 === 0 ? -1 : 1;
      rig.sixWings[i].rotation.y = sign * Math.sin(t * 3.0 + (i >> 1) * 0.6) * 0.26;
    }
  }
  if (animState === 'cast' || animState === 'telegraph_windup') {
    const activeArm = rig.rightArmPivot;
    if (activeArm) activeArm.rotation.x = -2.15 + Math.sin(t * 11.0) * 0.14;
    if (rig.leftArmPivot && rig.leftArmPivot.visible) rig.leftArmPivot.rotation.x = -1.25;
  }
  if (rig.phase2Active && rig.phase2Group && rig.kind === 'seraphim_boss') {
    rig.phase2Group.rotation.x = -1.05 + Math.cos(t * 6.8) * 0.75;
  }
}

/* ============================================================================
 * 5B. V11-R3: 18-Boss 3D Ground Sword-Skill Telegraph Indicators &
 *     3D Micro-Voxel Shockwave Burst Sculptor
 * ========================================================================== */

const TELEGRAPH_VOXEL_CACHE = new Map();

function buildShockwaveShardPart(shardKind, primaryHex, accentHex, mats) {
  const vs = 0.095;
  const entry = getCachedVoxelPart(
    TELEGRAPH_VOXEL_CACHE,
    `shockwave_shard:${shardKind}:${primaryHex}:${accentHex}`,
    vs,
    { x: -4 * vs, y: 0, z: -4 * vs },
    () => {
      const vol = new MicroVoxelVolume(9, 16, 9);
      if (shardKind === 'blade_wave') {
        // Jagged vertical sword-qi crescent wave
        for (let y = 0; y < 14; y++) {
          const zShift = Math.floor(y * 0.25);
          vol.box(3, y, Math.max(1, 3 - zShift), 5, y, Math.min(7, 6 - zShift), y > 9 ? accentHex : primaryHex, MAT_EMISSIVE);
        }
      } else if (shardKind === 'frost_spire') {
        vol.cone(4, 4, 0, 15, 3.4, 0.4, primaryHex, MAT_EMISSIVE);
        vol.cone(2.5, 5, 0, 9, 1.8, 0.3, accentHex, MAT_EMISSIVE);
      } else if (shardKind === 'bone_scythe_crest') {
        sculptTaperedCapsule(vol, 4, 0, 2, 4, 10, 4, 2.2, 1.4, accentHex, MAT_METAL);
        sculptTaperedCapsule(vol, 4, 10, 4, 4, 14, 8, 1.4, 0.5, primaryHex, MAT_EMISSIVE);
      } else {
        // Tectonic / astral shock pillar
        vol.cylinder(4, 4, 0, 11, 3.0, 2.1, primaryHex, MAT_EMISSIVE);
        vol.cone(4, 4, 11, 15, 2.2, 0.4, accentHex, MAT_EMISSIVE);
      }
      return vol;
    }
  );
  return instantiateCachedPartPivot(`shock_shard_${shardKind}`, 0, 0, 0, entry, mats);
}

function buildRunePylonMarker(primaryHex, accentHex, mats) {
  const vs = 0.08;
  const entry = getCachedVoxelPart(
    TELEGRAPH_VOXEL_CACHE,
    `telegraph_pylon:${primaryHex}:${accentHex}`,
    vs,
    { x: -2 * vs, y: 0, z: -2 * vs },
    () => {
      const vol = new MicroVoxelVolume(5, 6, 5);
      vol.box(1, 0, 1, 3, 2, 3, primaryHex, MAT_EMISSIVE);
      vol.set(2, 3, 2, accentHex, MAT_EMISSIVE);
      vol.set(2, 4, 2, accentHex, MAT_EMISSIVE);
      return vol;
    }
  );
  return instantiateCachedPartPivot('telegraph_rune_pylon', 0, 0, 0, entry, mats);
}

/**
 * Builds a differentiated 3D ground Sword-Skill AOE Telegraph Indicator +
 * 3D Micro-Voxel Shockwave Burst Group for any of the 18 Labyrinth Bosses.
 */
function buildFlatVoxelTelegraphGeometry(halfSpanM, vs, thicknessM, predicateFn) {
  const dim = Math.max(6, Math.ceil((halfSpanM * 2) / vs));
  const vol = new MicroVoxelVolume(dim, 1, dim);
  let hasAny = false;
  for (let vz = 0; vz < dim; vz++) {
    const lz = (vz + 0.5 - dim * 0.5) * vs;
    for (let vx = 0; vx < dim; vx++) {
      const lx = (vx + 0.5 - dim * 0.5) * vs;
      if (predicateFn(lx, lz)) {
        vol.set(vx, 0, vz, 0xffffff, MAT_MATTE);
        hasAny = true;
      }
    }
  }
  if (!hasAny) {
    vol.set(Math.floor(dim * 0.5), 0, Math.floor(dim * 0.5), 0xffffff, MAT_MATTE);
  }
  const built = buildGreedyVoxelGeometry(vol, vs, {
    x: -dim * 0.5 * vs,
    y: -vs * 0.5,
    z: -dim * 0.5 * vs,
  }).geometry;
  const yScale = Math.max(0.02, thicknessM / vs);
  built.scale(1, yScale, 1);
  return built;
}

export function buildBossSwordSkillTelegraph3D(bossIdOrSpec, options = {}) {
  const bossId = typeof bossIdOrSpec === 'string' ? bossIdOrSpec : bossIdOrSpec?.id;
  const profile =
    BOSS_SWORD_SKILL_TELEGRAPH_PROFILES[bossId] ||
    BOSS_SWORD_SKILL_TELEGRAPH_PROFILES.boss_bellback;
  const mats = getSharedLabyrinthMaterials(options.materials);

  const root = new THREE.Group();
  root.name = `BossSwordSkillTelegraph_${profile.bossId}_${profile.pattern}`;
  root.visible = false;

  const indicatorGroup = new THREE.Group();
  indicatorGroup.name = 'telegraphGroundIndicator';
  indicatorGroup.position.y = 0.038;

  const chargeFillGroup = new THREE.Group();
  chargeFillGroup.name = 'telegraphChargeFill';
  chargeFillGroup.position.y = 0.048;

  const shockwaveBurstGroup = new THREE.Group();
  shockwaveBurstGroup.name = 'telegraphVoxelShockwaveBurst';
  shockwaveBurstGroup.visible = false;

  const baseMat = new THREE.MeshBasicMaterial({
    color: profile.primaryHex,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rimMat = new THREE.MeshBasicMaterial({
    color: profile.accentHex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const fillMat = new THREE.MeshBasicMaterial({
    color: profile.primaryHex,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const disposableGeometries = [];
  const shockNodes = [];

  if (profile.pattern === BOSS_TELEGRAPH_PATTERNS.CROSS_NODACHI_LANES) {
    // Intersecting 3D Cross Nodachi / Cruciform Sword-Qi Warning Lanes (+Z/-Z and +X/-X)
    const span = profile.lengthM * 2;
    const w = profile.widthM;
    const planeA = new THREE.PlaneGeometry(w, span);
    const planeB = new THREE.PlaneGeometry(span, w);
    planeA.rotateX(-Math.PI * 0.5);
    planeB.rotateX(-Math.PI * 0.5);
    disposableGeometries.push(planeA, planeB);

    indicatorGroup.add(new THREE.Mesh(planeA, baseMat), new THREE.Mesh(planeB, baseMat));

    // Crisp glowing edge rails along all 4 cross arms
    const railGeoZ = new THREE.PlaneGeometry(0.11, span);
    const railGeoX = new THREE.PlaneGeometry(span, 0.11);
    railGeoZ.rotateX(-Math.PI * 0.5);
    railGeoX.rotateX(-Math.PI * 0.5);
    disposableGeometries.push(railGeoZ, railGeoX);
    for (const sgn of [-1, 1]) {
      const rz = new THREE.Mesh(railGeoZ, rimMat);
      rz.position.x = sgn * w * 0.5;
      const rx = new THREE.Mesh(railGeoX, rimMat);
      rx.position.z = sgn * w * 0.5;
      indicatorGroup.add(rz, rx);
    }

    const fillA = new THREE.Mesh(planeA, fillMat);
    const fillB = new THREE.Mesh(planeB, fillMat);
    chargeFillGroup.add(fillA, fillB);

    const dirs = [
      { dx: 0, dz: 1, yaw: 0 },
      { dx: 0, dz: -1, yaw: Math.PI },
      { dx: 1, dz: 0, yaw: Math.PI * 0.5 },
      { dx: -1, dz: 0, yaw: -Math.PI * 0.5 },
    ];
    for (const d of dirs) {
      const tipPylon = buildRunePylonMarker(profile.primaryHex, profile.accentHex, mats);
      tipPylon.position.set(d.dx * profile.lengthM, 0, d.dz * profile.lengthM);
      indicatorGroup.add(tipPylon);

      for (let step = 1; step <= 4; step++) {
        const dist = (step / 4) * profile.lengthM * 0.94;
        const shard = buildShockwaveShardPart('blade_wave', profile.primaryHex, profile.accentHex, mats);
        shard.position.set(d.dx * dist, 0, d.dz * dist);
        shard.rotation.y = d.yaw;
        shockwaveBurstGroup.add(shard);
        shockNodes.push({ mesh: shard, normDist: step / 4, baseScale: 0.95 + step * 0.15 });
      }
    }
  } else if (profile.pattern === BOSS_TELEGRAPH_PATTERNS.SECTOR_CLEAVE_120) {
    // 120-Degree Cobalt-Flame / Heavy Cleave Stepped Micro-Voxel Sector Fan centered toward +Z forward!
    const rad = profile.radiusM;
    const arcRad = ((profile.sectorAngleDeg || 120) * Math.PI) / 180;
    const halfArc = arcRad * 0.5;
    const indVs = Math.max(0.18, rad / 24);
    const fanGeo = buildFlatVoxelTelegraphGeometry(rad + indVs, indVs, 0.022, (lx, lz) => {
      const d = Math.hypot(lx, lz);
      if (d > rad || d < 0.12) return false;
      return Math.abs(Math.atan2(lx, lz)) <= halfArc;
    });
    const arcRimGeo = buildFlatVoxelTelegraphGeometry(rad + indVs, indVs, 0.026, (lx, lz) => {
      const d = Math.hypot(lx, lz);
      if (d > rad || d < Math.max(0.1, rad - Math.max(0.22, indVs * 1.15))) return false;
      return Math.abs(Math.atan2(lx, lz)) <= halfArc;
    });
    disposableGeometries.push(fanGeo, arcRimGeo);

    indicatorGroup.add(new THREE.Mesh(fanGeo, baseMat), new THREE.Mesh(arcRimGeo, rimMat));

    // Side boundary rays of the 120-degree fan (orthogonal voxel bars)
    const sideRayGeo = new THREE.BoxGeometry(0.12, 0.024, rad);
    sideRayGeo.translate(0, 0, rad * 0.5);
    disposableGeometries.push(sideRayGeo);
    for (const sgn of [-1, 1]) {
      const ray = new THREE.Mesh(sideRayGeo, rimMat);
      ray.rotation.y = sgn * halfArc;
      indicatorGroup.add(ray);

      const cornerPylon = buildRunePylonMarker(profile.primaryHex, profile.accentHex, mats);
      cornerPylon.position.set(Math.sin(sgn * halfArc) * rad, 0, Math.cos(sgn * halfArc) * rad);
      indicatorGroup.add(cornerPylon);
    }

    const fillFan = new THREE.Mesh(fanGeo, fillMat);
    chargeFillGroup.add(fillFan);

    const fangCount = 9;
    for (let i = 0; i < fangCount; i++) {
      const frac = i / (fangCount - 1) - 0.5;
      const ang = frac * arcRad * 0.92;
      for (const rFrac of [0.52, 0.88]) {
        const shard = buildShockwaveShardPart('blade_wave', profile.primaryHex, profile.accentHex, mats);
        shard.position.set(Math.sin(ang) * rad * rFrac, 0, Math.cos(ang) * rad * rFrac);
        shard.rotation.y = ang;
        shockwaveBurstGroup.add(shard);
        shockNodes.push({ mesh: shard, normDist: rFrac, baseScale: 0.9 + rFrac * 0.45 });
      }
    }
  } else if (profile.pattern === BOSS_TELEGRAPH_PATTERNS.ANNULAR_REAPER_RING) {
    // 360-Degree Sweeping Bone-Scythe / Six-Blade Stepped Micro-Voxel Annular Ring
    const innerR = profile.innerRadiusM || 1.8;
    const outerR = profile.radiusM || 6.5;
    const indVs = Math.max(0.18, outerR / 24);
    const rimBand = Math.max(0.22, indVs * 1.15);
    const ringGeo = buildFlatVoxelTelegraphGeometry(outerR + indVs, indVs, 0.022, (lx, lz) => {
      const d = Math.hypot(lx, lz);
      return d >= innerR && d <= outerR;
    });
    const outerRimGeo = buildFlatVoxelTelegraphGeometry(outerR + indVs, indVs, 0.026, (lx, lz) => {
      const d = Math.hypot(lx, lz);
      return d >= outerR - rimBand && d <= outerR;
    });
    const innerRimGeo = buildFlatVoxelTelegraphGeometry(innerR + rimBand + indVs, indVs, 0.026, (lx, lz) => {
      const d = Math.hypot(lx, lz);
      return d >= innerR && d <= innerR + rimBand;
    });
    disposableGeometries.push(ringGeo, outerRimGeo, innerRimGeo);

    indicatorGroup.add(
      new THREE.Mesh(ringGeo, baseMat),
      new THREE.Mesh(outerRimGeo, rimMat),
      new THREE.Mesh(innerRimGeo, rimMat)
    );
    chargeFillGroup.add(new THREE.Mesh(ringGeo, fillMat));

    const crestCount = 12;
    for (let i = 0; i < crestCount; i++) {
      const ang = (i / crestCount) * Math.PI * 2;
      if (i % 2 === 0) {
        const pylon = buildRunePylonMarker(profile.primaryHex, profile.accentHex, mats);
        pylon.position.set(Math.cos(ang) * outerR, 0, Math.sin(ang) * outerR);
        indicatorGroup.add(pylon);
      }
      const midR = innerR + (outerR - innerR) * (0.45 + (i % 2) * 0.35);
      const shard = buildShockwaveShardPart('bone_scythe_crest', profile.primaryHex, profile.accentHex, mats);
      shard.position.set(Math.cos(ang) * midR, 0, Math.sin(ang) * midR);
      shard.rotation.y = -ang + Math.PI * 0.5;
      shockwaveBurstGroup.add(shard);
      shockNodes.push({ mesh: shard, normDist: (midR - innerR) / Math.max(0.5, outerR - innerR), baseScale: 1.18 });
    }
  } else if (profile.pattern === BOSS_TELEGRAPH_PATTERNS.LINEAR_FROST_CORRIDOR) {
    // Forward-Projected Glacial Dragon Breath Frost Path / Piercing Lance Corridor (+Z)
    const len = profile.lengthM || 9.0;
    const w = profile.widthM || 2.4;
    const laneGeo = new THREE.PlaneGeometry(w, len);
    laneGeo.rotateX(-Math.PI * 0.5);
    laneGeo.translate(0, 0, len * 0.5);
    const railGeo = new THREE.PlaneGeometry(0.14, len);
    railGeo.rotateX(-Math.PI * 0.5);
    railGeo.translate(0, 0, len * 0.5);
    const capGeo = new THREE.PlaneGeometry(w, 0.16);
    capGeo.rotateX(-Math.PI * 0.5);
    capGeo.translate(0, 0, len);
    disposableGeometries.push(laneGeo, railGeo, capGeo);

    indicatorGroup.add(new THREE.Mesh(laneGeo, baseMat), new THREE.Mesh(capGeo, rimMat));
    for (const sgn of [-1, 1]) {
      const rail = new THREE.Mesh(railGeo, rimMat);
      rail.position.x = sgn * w * 0.5;
      indicatorGroup.add(rail);
      const pylon = buildRunePylonMarker(profile.primaryHex, profile.accentHex, mats);
      pylon.position.set(sgn * w * 0.5, 0, len);
      indicatorGroup.add(pylon);
    }

    const fillLane = new THREE.Mesh(laneGeo, fillMat);
    chargeFillGroup.add(fillLane);

    const rows = 7;
    for (let r = 1; r <= rows; r++) {
      const zPos = (r / rows) * len * 0.95;
      for (const xFrac of [-0.32, 0.32]) {
        const spire = buildShockwaveShardPart('frost_spire', profile.primaryHex, profile.accentHex, mats);
        spire.position.set(xFrac * w, 0, zPos);
        shockwaveBurstGroup.add(spire);
        shockNodes.push({ mesh: spire, normDist: r / rows, baseScale: 0.9 + (r / rows) * 0.4 });
      }
    }
  } else {
    // STARBURST_IMPACT_ARRAY: Central Tectonic / Mind-Blast Runic Circle + 6 Satellite Impact Sigils
    const rad = profile.radiusM || 6.5;
    const coreR = rad * 0.48;
    const satR = rad * 0.24;
    const satOrbit = rad * 0.72;

    const coreVs = Math.max(0.16, coreR / 18);
    const coreRimBand = Math.max(0.20, coreVs * 1.15);
    const satVs = Math.max(0.14, satR / 12);
    const satRimBand = Math.max(0.16, satVs * 1.15);
    const coreGeo = buildFlatVoxelTelegraphGeometry(coreR + coreVs, coreVs, 0.022, (lx, lz) => Math.hypot(lx, lz) <= coreR);
    const coreRimGeo = buildFlatVoxelTelegraphGeometry(coreR + coreVs, coreVs, 0.026, (lx, lz) => {
      const d = Math.hypot(lx, lz);
      return d >= coreR - coreRimBand && d <= coreR;
    });
    const satGeo = buildFlatVoxelTelegraphGeometry(satR + satVs, satVs, 0.022, (lx, lz) => Math.hypot(lx, lz) <= satR);
    const satRimGeo = buildFlatVoxelTelegraphGeometry(satR + satVs, satVs, 0.026, (lx, lz) => {
      const d = Math.hypot(lx, lz);
      return d >= satR - satRimBand && d <= satR;
    });
    disposableGeometries.push(coreGeo, coreRimGeo, satGeo, satRimGeo);

    indicatorGroup.add(new THREE.Mesh(coreGeo, baseMat), new THREE.Mesh(coreRimGeo, rimMat));
    chargeFillGroup.add(new THREE.Mesh(coreGeo, fillMat));

    const centerPillar = buildShockwaveShardPart('pillar', profile.primaryHex, profile.accentHex, mats);
    shockwaveBurstGroup.add(centerPillar);
    shockNodes.push({ mesh: centerPillar, normDist: 0.2, baseScale: 1.55 });

    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2;
      const sx = Math.cos(ang) * satOrbit;
      const sz = Math.sin(ang) * satOrbit;

      const sBase = new THREE.Mesh(satGeo, baseMat);
      sBase.position.set(sx, 0, sz);
      const sRim = new THREE.Mesh(satRimGeo, rimMat);
      sRim.position.set(sx, 0.004, sz);
      indicatorGroup.add(sBase, sRim);

      const sFill = new THREE.Mesh(satGeo, fillMat);
      sFill.position.set(sx, 0, sz);
      chargeFillGroup.add(sFill);

      const pylon = buildRunePylonMarker(profile.primaryHex, profile.accentHex, mats);
      pylon.position.set(sx, 0, sz);
      indicatorGroup.add(pylon);

      const satPillar = buildShockwaveShardPart('pillar', profile.primaryHex, profile.accentHex, mats);
      satPillar.position.set(sx, 0, sz);
      shockwaveBurstGroup.add(satPillar);
      shockNodes.push({ mesh: satPillar, normDist: 0.75, baseScale: 1.15 });
    }
  }

  root.add(indicatorGroup, chargeFillGroup, shockwaveBurstGroup);
  root.userData.telegraphRig = {
    profile,
    indicatorGroup,
    chargeFillGroup,
    shockwaveBurstGroup,
    shockNodes,
    baseMat,
    rimMat,
    fillMat,
    disposableGeometries,
    dispose: () => {
      baseMat.dispose();
      rimMat.dispose();
      fillMat.dispose();
      for (const g of disposableGeometries) g.dispose();
    },
  };

  return markVfxOverlayHierarchy(root);
}

/* ============================================================================
 * 6. Cached Gothic Dungeon Architectural & Set-Dressing 3D Micro-Voxel Props
 *    (Octagonal Fluted Pillars, Ribbed Flying Buttresses, Tattered Heraldic Banners,
 *     Crimson & Gold Royal Runner Carpet, 3-Tier Sovereign Throne, 8 Sacred Braziers,
 *     Hanging Iron Cages, Weapon Racks, Fallen Pillar Rubble, Rune Steles & Oak Chests)
 * ========================================================================== */

function buildRoomDecorPropMesh(propKind, theme, mats) {
  const vs = LABYRINTH_PROP_VOXEL_SIZE; // 0.062m fine architectural & miniature prop voxels!

  if (propKind === 'wall_torch_sconce') {
    // Forged wrought-iron bracket + iron mounting ring + pitch-soaked timber torch + multi-layer flame!
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_torch:${theme.id}`,
      vs,
      { x: -4 * vs, y: 0, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(9, 20, 11);
        // Wrought-iron wall escutcheon plate & diagonal iron brace
        vol.box(3, 2, 0, 5, 10, 1, 0x222228, MAT_METAL);
        vol.line(4, 3, 1, 4, 9, 6, 1.0, 0x2d2d35, MAT_METAL);
        vol.cylinder(4, 6.5, 8, 10, 2.2, 2.5, theme.trimMetal, MAT_METAL);
        // Charred oak torch shaft & iron fire-cresset basket
        sculptTaperedCapsule(vol, 4, 4, 5.5, 4, 13, 7.0, 1.0, 1.4, 0x4a2e1b, MAT_MATTE);
        vol.cylinder(4, 7.0, 12, 14, 1.8, 2.6, 0x1f1f24, MAT_METAL);
        // Layered warm flame + white-hot wick core
        vol.cone(4, 7.0, 13, 19, 2.4, 0.4, theme.torchFlameHex, MAT_EMISSIVE);
        vol.sphere(4, 14.5, 7.0, 1.2, 0xfff7cc, MAT_EMISSIVE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('wall_torch', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'gothic_octagonal_pillar' || propKind === 'gothic_octagonal_pillar_tall') {
    const isTall = propKind === 'gothic_octagonal_pillar_tall';
    const totalH = isTall ? 90 : 70; // 5.58m in Throne Hall, 4.34m in standard rooms
    const pStyle = theme.pillarStyle || 'ancient_fluted_stone';
    const isFrostCrystal = pStyle === 'translucent_frost_crystal';
    const isDwarvenForge = pStyle === 'dwarven_forge_iron';
    const isOssuaryBone = pStyle === 'ossuary_bone_relief';

    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_oct_pillar_v2:${propKind}:${theme.id}`,
      vs,
      { x: -8 * vs, y: 0, z: -8 * vs },
      () => {
        const vol = new MicroVoxelVolume(17, totalH, 17);
        const cx = 8;
        const cz = 8;
        const baseStone = theme.pillarHex;
        const fluteDark = shadeHexColor(baseStone, 0.72);
        const hiStone = shadeHexColor(baseStone, 1.15);

        // 1. Stepped Moulded Plinth Base (y = 0..10, flush at y = 0.000m)
        vol.box(1, 0, 1, 15, 3, 15, shadeHexColor(theme.wallAlt, 0.8), isDwarvenForge ? MAT_METAL : MAT_MATTE);
        vol.box(2, 4, 2, 14, 6, 14, baseStone, isDwarvenForge ? MAT_METAL : MAT_MATTE);
        vol.cylinder(cx, cz, 7, 10, 6.2, 5.2, theme.trimMetal, MAT_METAL);

        const shaftTop = totalH - 11;
        if (isFrostCrystal) {
          // Inner glowing glacial cyan mana-crystal core spire (wrapped by semi-transparent ice crystal prism shell!)
          for (let y = 10; y <= shaftTop; y++) {
            const isRing = y === Math.round(totalH * 0.38) || y === Math.round(totalH * 0.68);
            if (isRing) {
              vol.cylinder(cx, cz, y, y + 1, 5.4, 5.4, 0xe2e8f0, MAT_METAL);
              continue;
            }
            vol.cylinder(cx, cz, y, y, 2.6, 2.6, y % 4 === 0 ? 0xf0f9ff : 0x38bdf8, MAT_EMISSIVE);
          }
          // Hanging icicle shards around frost capital
          for (let k = 0; k < 8; k++) {
            const ang = (k / 8) * Math.PI * 2;
            const ix = Math.round(cx + Math.cos(ang) * 6.4);
            const iz = Math.round(cz + Math.sin(ang) * 6.4);
            vol.cone(ix, iz, shaftTop + 3, shaftTop - 5 - (k % 2) * 3, 1.3, 0.3, 0xbae6fd, MAT_EMISSIVE);
          }
        } else {
          // 2. Theme-Specific Octagonal Shaft
          for (let y = 10; y <= shaftTop; y++) {
            const isCollar = y === Math.round(totalH * 0.38) || y === Math.round(totalH * 0.68);
            if (isCollar) {
              vol.cylinder(cx, cz, y, y + 1, 5.6, 5.6, theme.trimMetal, MAT_METAL);
              if (isOssuaryBone) {
                // Pale carved bone skulls ringing the crypt pillar collar!
                const boneCol = theme.boneReliefHex || 0xe7e5e4;
                for (const [sx, sz] of [[cx, cz + 6], [cx, cz - 6], [cx + 6, cz], [cx - 6, cz]]) {
                  vol.box(sx - 1, y, sz, sx + 1, y + 2, sz, boneCol, MAT_MATTE);
                  vol.set(sx, y + 1, sz, theme.brazierFlameHex, MAT_EMISSIVE);
                }
              }
              continue;
            }
            for (let z = 2; z <= 14; z++) {
              for (let x = 2; x <= 14; x++) {
                const dx = Math.abs(x - cx);
                const dz = Math.abs(z - cz);
                if (dx <= 5 && dz <= 5 && dx + dz <= 7) {
                  const isFluteGroove = (dx === 0 && dz === 5) || (dz === 0 && dx === 5) || (dx === 4 && dz === 3) || (dx === 3 && dz === 4);
                  if (isFluteGroove) {
                    if (isDwarvenForge && y % 6 >= 2 && y % 6 <= 4) {
                      // Glowing molten forge heat-vent slits inside Dwarven Black-Iron Column flutes!
                      vol.set(x, y, z, 0xff5500, MAT_EMISSIVE);
                    } else if (pStyle === 'astral_marble_gold' && y % 8 === 0) {
                      vol.set(x, y, z, 0x60a5fa, MAT_EMISSIVE);
                    } else {
                      vol.set(x, y, z, fluteDark, isDwarvenForge ? MAT_METAL : MAT_MATTE);
                    }
                  } else {
                    const facetTone = (dx >= 4 && dz >= 2) ? hiStone : baseStone;
                    vol.set(x, y, z, facetTone, isDwarvenForge ? MAT_METAL : MAT_MATTE);
                  }
                }
              }
            }
          }
        }

        // 3. Flared Capital & Abacus Crown (y = totalH-10 .. totalH-1)
        vol.cylinder(cx, cz, shaftTop + 1, shaftTop + 3, 5.2, 6.4, theme.trimMetal, MAT_METAL);
        vol.cylinder(cx, cz, shaftTop + 4, shaftTop + 7, 6.0, 7.4, isOssuaryBone ? (theme.boneReliefHex || hiStone) : hiStone, MAT_MATTE);
        vol.box(1, totalH - 3, 1, 15, totalH - 1, 15, shadeHexColor(baseStone, 0.9), isDwarvenForge ? MAT_METAL : MAT_MATTE);
        return vol;
      }
    );

    const pillarPivot = instantiateCachedPartPivot(propKind, 0, 0, 0, entry, mats);
    if (isFrostCrystal) {
      // Faceted Ice-Blue Semi-Transparent Frost-Crystal Stepped Voxel Octagonal Prism Shell (pure greedy micro-voxel mesh)!
      const shellKey = `v18_frost_crystal_voxel_shell:${propKind}`;
      let shellEntry = PROP_GEOMETRY_CACHE.get(shellKey);
      if (!shellEntry) {
        const shaftSpanV = Math.max(8, totalH - 21);
        const sVol = new MicroVoxelVolume(13, shaftSpanV, 13);
        for (let vy = 0; vy < shaftSpanV; vy++) {
          for (let vz = 0; vz < 13; vz++) {
            for (let vx = 0; vx < 13; vx++) {
              const dx = Math.abs(vx - 6);
              const dz = Math.abs(vz - 6);
              const manh = dx + dz;
              const inOuter = dx <= 5 && dz <= 5 && manh <= 7;
              const inInner = dx <= 3 && dz <= 3 && manh <= 5;
              if (inOuter && !inInner) {
                sVol.set(vx, vy, vz, 0x8be0ff, MAT_MATTE);
              }
            }
          }
        }
        const geo = buildGreedyVoxelGeometry(sVol, vs, { x: -6.5 * vs, y: 0, z: -6.5 * vs }).geometry;
        const mat = new THREE.MeshStandardMaterial({
          color: 0x8be0ff,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.30,
          roughness: 0.12,
          metalness: 0.16,
          transparent: true,
          opacity: 0.56,
          depthWrite: false,
        });
        shellEntry = { geo, mat, shaftBottomY: 10 * vs };
        PROP_GEOMETRY_CACHE.set(shellKey, shellEntry);
      }
      const crystalShell = new THREE.Mesh(shellEntry.geo, shellEntry.mat);
      crystalShell.name = `${propKind}_translucent_frost_shell`;
      crystalShell.position.y = shellEntry.shaftBottomY;
      pillarPivot.add(crystalShell);
    }
    return markNonTerrainPropHierarchy(pillarPivot, true);
  }

  if (propKind === 'gothic_ribbed_buttress_arch' || propKind === 'gothic_nave_transverse_arch') {
    const isTransverse = propKind === 'gothic_nave_transverse_arch';
    const spanV = isTransverse ? 48 : 26;
    const isFrost = theme.pillarStyle === 'translucent_frost_crystal';
    const isOssuary = theme.pillarStyle === 'ossuary_bone_relief';
    const isForge = theme.pillarStyle === 'dwarven_forge_iron';
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_rib_arch_v2:${propKind}:${theme.id}`,
      vs,
      { x: -4 * vs, y: 0, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(9, 26, spanV + 4);
        const stoneMain = theme.pillarHex;
        const stoneDark = shadeHexColor(stoneMain, 0.75);
        for (let i = 0; i <= spanV; i++) {
          const t = i / spanV;
          const archCurve = isTransverse
            ? Math.sin(t * Math.PI) * 19
            : Math.sin(t * Math.PI * 0.5) * 20;
          const y0 = Math.round(2 + archCurve);
          const isKeystone = isTransverse ? Math.abs(t - 0.5) < 0.06 : t > 0.88;
          const ribCol = isKeystone
            ? (isOssuary ? (theme.boneReliefHex || theme.trimMetal) : theme.trimMetal)
            : stoneMain;
          const ribMat = isKeystone || isForge ? MAT_METAL : MAT_MATTE;
          vol.box(2, Math.max(0, y0 - 2), i, 6, Math.min(25, y0 + 1), i + 1, ribCol, ribMat);
          vol.box(3, Math.min(25, y0 + 2), i, 5, Math.min(25, y0 + 3), i + 1, stoneDark, isForge ? MAT_METAL : MAT_MATTE);
          if (isFrost && i > 4 && i < spanV - 3 && i % 5 === 0 && y0 >= 6) {
            // Hanging glacial icicle fangs beneath frost vault ribs!
            vol.cone(4, i + 0.5, Math.max(2, y0 - 2), Math.max(0, y0 - 7), 1.1, 0.3, 0xbae6fd, MAT_EMISSIVE);
          } else if (!isTransverse && i > 4 && i % 6 === 0 && y0 < 21) {
            vol.box(3, y0 + 3, i, 5, 23, i + 1, isOssuary ? (theme.boneReliefHex || stoneDark) : stoneDark, MAT_MATTE);
          }
        }
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot(propKind, 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'heraldic_wall_banner') {
    // Theme-Specific Tattered Noble Heraldic Wall Banner suspended from wrought-iron spear crossbar
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_heraldic_banner_v2:${theme.id}`,
      vs,
      { x: -11 * vs, y: -38 * vs, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(23, 40, 6);
        const bMain = theme.bannerMainHex || 0x991b1b;
        const bDark = theme.bannerDarkHex || 0x6b1216;
        const bCrest = theme.bannerCrestHex || theme.trimMetal || 0xd4a843;

        vol.box(1, 37, 1, 21, 38, 2, 0x27272a, MAT_METAL);
        vol.cone(0, 1.5, 37, 39, 1.6, 0.4, bCrest, MAT_METAL);
        vol.cone(22, 1.5, 37, 39, 1.6, 0.4, bCrest, MAT_METAL);

        for (let x = 3; x <= 19; x++) {
          const nx = (x - 11) / 8;
          const swallowTail = Math.round(Math.abs(nx) * 6);
          const tear = (x === 7 || x === 14) ? 5 : (x === 8 || x === 11) ? 2 : 0;
          const minY = Math.max(1, 3 + swallowTail + tear);
          for (let y = minY; y <= 36; y++) {
            const pleatZ = 2 + Math.round(Math.sin((x - 3) * 0.75 + y * 0.08) * 0.9);
            const isBorder = x === 3 || x === 19 || y <= minY + 1 || y === 36;
            const dx = Math.abs(x - 11);
            const isCrest =
              (y >= 20 && y <= 30 && dx === 0) ||
              (y === 26 && dx <= 4) ||
              (y === 29 && (dx === 2 || dx === 4)) ||
              (Math.abs(dx - Math.abs(y - 24)) <= 0 && dx <= 4 && y >= 20 && y <= 28);
            const col = isBorder || isCrest
              ? bCrest
              : pleatZ > 2
                ? bMain
                : bDark;
            const mat = isBorder || isCrest
              ? (theme.carpetEmissiveTrim && isCrest ? MAT_EMISSIVE : MAT_METAL)
              : MAT_MATTE;
            vol.set(x, y, pleatZ, col, mat);
          }
        }
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('heraldic_wall_banner', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'royal_crimson_carpet_runner') {
    // 2.6m wide x 2.48m long Theme-Specific Royal Runner Carpet (Crimson-Gold / Silver-Frost / Dwarven-Forge / Dark-Violet Velvet / Astral-Blue!)
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_royal_carpet_runner_v2:${theme.id}`,
      vs,
      { x: -21 * vs, y: 0, z: -20 * vs },
      () => {
        const vol = new MicroVoxelVolume(42, 2, 40);
        const cMain = theme.carpetMainHex || 0x84181d;
        const cDark = theme.carpetDarkHex || 0x6b1216;
        const cTrim = theme.carpetTrimHex || 0xd4a843;
        const cFringe = theme.carpetFringeHex || 0x92400e;
        const trimMat = theme.carpetEmissiveTrim ? MAT_EMISSIVE : MAT_METAL;

        for (let z = 0; z < 40; z++) {
          for (let x = 0; x < 42; x++) {
            const h = hash2DInt(x, z, 911);
            const isTornLeft = x <= 2 && (h % 11 < (3 - x) * 3);
            const isTornRight = x >= 39 && (h % 11 < (x - 38) * 3);
            const isBurnHole = (x === 9 && z >= 14 && z <= 16) || (x === 33 && z >= 27 && z <= 29);
            if (isTornLeft || isTornRight || isBurnHole) continue;

            const isOuterFringe = x === 1 || x === 40;
            const isBrocade = (x >= 3 && x <= 4) || (x >= 37 && x <= 38);
            const dzMod = (z % 10) - 5;
            const dxMid = Math.abs(x - 20.5);
            const isCenterPattern =
              theme.id === 'frost_crystal_mirror_hall'
                ? (Math.abs(dxMid + Math.abs(dzMod) - 5.0) < 0.85 || (dxMid < 1.2 && Math.abs(dzMod) <= 4))
                : Math.abs(dxMid + Math.abs(dzMod) - 4.5) < 0.85;
            const col = isOuterFringe
              ? cFringe
              : isBrocade || isCenterPattern
                ? cTrim
                : dxMid < 10.5
                  ? cMain
                  : cDark;
            const mat = isBrocade || isCenterPattern ? trimMat : MAT_MATTE;
            vol.set(x, 0, z, col, mat);
          }
        }
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('royal_crimson_carpet_runner', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'gothic_sovereign_throne') {
    // Theme-Specific Monumental Sovereign Throne (Ancient Gothic / Frost-Dragon Crystal / Dwarven Anvil Forge / Pale Bone Ossuary / Astral Seraphim!)
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_sovereign_throne_v2:${theme.id}`,
      vs,
      { x: -18 * vs, y: 0, z: -12 * vs },
      () => {
        const vol = new MicroVoxelVolume(36, 58, 24);
        const cx = 18;
        const obsidian = theme.throneStoneHex || 0x18171e;
        const marble = theme.throneMarbleHex || 0x2c2a35;
        const gold = theme.trimMetal || 0xc89b3c;
        const velvet = theme.throneVelvetHex || 0x7f1d1d;
        const eyeGlow = theme.throneEyeHex || 0xef4444;
        const isFrost = theme.id === 'frost_crystal_mirror_hall';
        const isForge = theme.id === 'copper_anvil_lava_forge';
        const isOssuary = theme.pillarStyle === 'ossuary_bone_relief';

        vol.box(3, 0, 3, 32, 4, 21, marble, MAT_MATTE);
        vol.box(2, 0, 2, 33, 1, 22, gold, MAT_METAL);
        vol.box(7, 4, 5, 28, 12, 18, obsidian, MAT_METAL);
        vol.box(8, 12, 6, 27, 14, 18, velvet, MAT_MATTE);

        for (const [ax0, ax1] of [[4, 8], [27, 31]]) {
          vol.box(ax0, 4, 4, ax1, 20, 19, obsidian, MAT_METAL);
          vol.box(ax0, 20, 4, ax1, 21, 20, gold, MAT_METAL);
          vol.sphere((ax0 + ax1) * 0.5, 20.5, 20, 2.2, isOssuary ? (theme.boneReliefHex || 0xe7e5e4) : gold, isOssuary ? MAT_MATTE : MAT_METAL);
        }

        for (let y = 12; y <= 55; y++) {
          const taper = y > 32 ? Math.round(((y - 32) / 23) * 11) : 0;
          const xLo = 6 + taper;
          const xHi = 29 - taper;
          if (xLo > xHi) continue;
          vol.box(xLo, y, 4, xHi, y, 7, y % 6 === 0 ? marble : obsidian, MAT_METAL);
          vol.box(xLo, y, 4, xLo + 1, y, 8, isFrost ? 0x67e8f9 : gold, isFrost ? MAT_EMISSIVE : MAT_METAL);
          vol.box(xHi - 1, y, 4, xHi, y, 8, isFrost ? 0x67e8f9 : gold, isFrost ? MAT_EMISSIVE : MAT_METAL);
          if (y >= 16 && y <= 34 && xHi - xLo >= 8) {
            vol.box(xLo + 3, y, 8, xHi - 3, y, 8, velvet, MAT_MATTE);
            if (isForge && y % 5 === 0) {
              vol.box(xLo + 5, y, 8, xHi - 5, y, 9, 0xff5500, MAT_EMISSIVE);
            }
          }
        }
        // Theme Finials: Frost Crystal Spires / Forge Anvil Horns / Ossuary Bone Skulls / Gilded Gothic Spires
        if (isFrost) {
          vol.cone(5, 6, 30, 50, 2.8, 0.4, 0x67e8f9, MAT_EMISSIVE);
          vol.cone(30, 6, 30, 50, 2.8, 0.4, 0x67e8f9, MAT_EMISSIVE);
          vol.cone(cx, 6, 48, 57, 3.0, 0.4, 0xe0f2fe, MAT_EMISSIVE);
        } else {
          vol.cone(6, 6, 33, 45, 2.2, 0.4, gold, MAT_METAL);
          vol.cone(29, 6, 33, 45, 2.2, 0.4, gold, MAT_METAL);
          vol.cone(cx, 6, 52, 57, 2.4, 0.4, gold, MAT_METAL);
        }
        vol.ellipsoid(cx, 43, 8.5, 3.2, 3.8, 2.6, isFrost ? 0xe0f2fe : 0xe7e5e4, MAT_MATTE);
        vol.set(cx - 1, 43, 11, eyeGlow, MAT_EMISSIVE);
        vol.set(cx + 1, 43, 11, eyeGlow, MAT_EMISSIVE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('gothic_sovereign_throne', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'throne_war_banner_pillar') {
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_throne_banner_pillar_v2:${theme.id}`,
      vs,
      { x: -8 * vs, y: 0, z: -6 * vs },
      () => {
        const vol = new MicroVoxelVolume(17, 54, 13);
        const bMain = theme.bannerMainHex || 0x7f1d1d;
        const bCrest = theme.bannerCrestHex || theme.trimMetal || 0xd4a843;
        vol.box(3, 0, 3, 13, 4, 9, shadeHexColor(theme.wallAlt, 0.8), MAT_MATTE);
        vol.cylinder(8, 6, 4, 48, 3.2, 2.6, theme.throneStoneHex || 0x18171e, MAT_METAL);
        vol.cone(8, 6, 48, 53, 3.2, 0.4, bCrest, theme.id === 'frost_crystal_mirror_hall' ? MAT_EMISSIVE : MAT_METAL);
        vol.box(1, 45, 7, 15, 46, 8, theme.trimMetal, MAT_METAL);
        for (let x = 3; x <= 13; x++) {
          const minY = 12 + Math.abs(x - 8) + (x === 6 ? 3 : 0);
          for (let y = minY; y <= 44; y++) {
            const isTrim = x === 3 || x === 13 || y === minY || (x === 8 && y >= 24 && y <= 36);
            vol.set(x, y, 8 + ((y >> 2) & 1), isTrim ? bCrest : bMain, isTrim ? MAT_METAL : MAT_MATTE);
          }
        }
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('throne_war_banner_pillar', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'hanging_iron_cage') {
    // Overhead wrought-iron chain & suspended medieval rib-iron dungeon cage!
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'v13_hanging_iron_cage',
      vs,
      { x: -7 * vs, y: 0, z: -7 * vs },
      () => {
        const vol = new MicroVoxelVolume(15, 34, 15);
        // Iron suspension chain from y = 22..33
        for (let y = 21; y < 34; y++) {
          const wide = (y & 1) === 0;
          vol.box(wide ? 6 : 7, y, wide ? 7 : 6, wide ? 8 : 7, y, wide ? 7 : 8, 0x27272a, MAT_METAL);
        }
        // Bottom & top forged iron hoops + 8 vertical prison bars
        vol.cylinder(7, 7, 1, 3, 6.2, 6.2, 0x1f1f26, MAT_METAL);
        vol.cylinder(7, 7, 16, 18, 6.2, 6.2, 0x1f1f26, MAT_METAL);
        vol.carve(3, 3, 3, 11, 16, 11);
        vol.cone(7, 7, 18, 21, 6.0, 1.5, 0x27272a, MAT_METAL);
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          const bx = Math.round(7 + Math.cos(ang) * 5.6);
          const bz = Math.round(7 + Math.sin(ang) * 5.6);
          vol.box(bx, 2, bz, bx, 17, bz, 0x3f3f46, MAT_METAL);
        }
        // Faint flickering soul-candle or skull inside cage
        vol.sphere(7, 4, 7, 1.8, 0xd6d3d1, MAT_MATTE);
        vol.set(7, 6, 7, 0xff9d2e, MAT_EMISSIVE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('hanging_iron_cage', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'ancient_weapon_rack') {
    // Smoked-oak & forged-iron medieval weapon stand holding halberd, greatsword & heraldic shield!
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_weapon_rack:${theme.id}`,
      vs,
      { x: -12 * vs, y: 0, z: -5 * vs },
      () => {
        const vol = new MicroVoxelVolume(24, 28, 10);
        // Smoked-oak A-frame posts & crossbars
        vol.box(2, 0, 2, 4, 21, 7, 0x3f2717, MAT_MATTE);
        vol.box(19, 0, 2, 21, 21, 7, 0x3f2717, MAT_MATTE);
        vol.box(1, 2, 3, 22, 4, 6, 0x4d301c, MAT_MATTE);
        vol.box(1, 14, 3, 22, 16, 5, 0x4d301c, MAT_MATTE);
        vol.box(1, 14, 2, 22, 15, 2, 0x27272a, MAT_METAL);
        // Upright steel halberd, broadsword & spear
        vol.box(7, 3, 5, 7, 26, 5, 0x5c3a21, MAT_MATTE);
        vol.box(5, 21, 5, 9, 26, 6, 0x94a3b8, MAT_METAL);
        vol.box(12, 3, 5, 13, 22, 5, 0xcbd5e1, MAT_METAL);
        vol.box(10, 17, 5, 15, 18, 6, 0xd4a843, MAT_METAL);
        vol.box(17, 3, 5, 17, 25, 5, 0x5c3a21, MAT_MATTE);
        vol.cone(17, 5, 23, 27, 1.5, 0.3, 0xe2e8f0, MAT_METAL);
        // Resting crimson-iron heater shield leaning against rack front
        for (let y = 2; y <= 12; y++) {
          const hw = Math.max(1, Math.round(4 - Math.max(0, 6 - y) * 0.6));
          vol.box(12 - hw, y, 7, 12 + hw, y, 8, y === 12 ? 0xd4a843 : 0x7f1d1d, MAT_METAL);
        }
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('ancient_weapon_rack', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'fallen_pillar_rubble') {
    // Fractured fluted stone column drum lying on its side + mossy ashlar debris
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_fallen_rubble:${theme.id}`,
      vs,
      { x: -11 * vs, y: 0, z: -9 * vs },
      () => {
        const vol = new MicroVoxelVolume(22, 11, 18);
        const stA = theme.pillarHex;
        const stB = shadeHexColor(theme.wallAlt, 0.85);
        sculptTaperedCapsule(vol, 4, 4, 6, 16, 3.2, 12, 4.2, 3.8, stA, MAT_MATTE);
        vol.box(13, 0, 3, 19, 4, 8, stB, MAT_MATTE);
        vol.box(2, 0, 11, 8, 3, 15, stB, MAT_MATTE);
        vol.set(6, 8, 8, 0x365327, MAT_MATTE);
        vol.set(15, 5, 5, 0x365327, MAT_MATTE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('fallen_pillar_rubble', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'glowing_rune_stele') {
    // Carved dark-basalt pointed Gothic chronicle stele inlaid with glowing runes
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_rune_stele:${theme.id}`,
      vs,
      { x: -8 * vs, y: 0, z: -6 * vs },
      () => {
        const vol = new MicroVoxelVolume(16, 32, 12);
        vol.box(2, 0, 2, 13, 3, 9, shadeHexColor(theme.wallAlt, 0.8), MAT_MATTE);
        vol.box(3, 3, 3, 12, 5, 8, theme.trimMetal, MAT_METAL);
        for (let y = 5; y <= 29; y++) {
          const taper = y > 21 ? Math.round(((y - 21) / 8) * 4) : 0;
          vol.box(4 + taper, y, 4, 11 - taper, y, 7, 0x222530, MAT_MATTE);
        }
        // Glowing engraved Deepwell runic glyphs
        for (const ry of [9, 13, 17, 21]) {
          vol.box(6, ry, 7, 9, ry + 1, 8, theme.brazierFlameHex, MAT_EMISSIVE);
        }
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('glowing_rune_stele', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'blue_teleport_pad' || propKind === 'next_floor_stair_portal') {
    const isAscent = propKind === 'next_floor_stair_portal';
    const crystalCol = isAscent ? 0xfbbf24 : 0x38bdf8;
    const baseEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_portal_pad:${propKind}`,
      vs,
      { x: -20 * vs, y: 0, z: -20 * vs },
      () => {
        const vol = new MicroVoxelVolume(40, 12, 40);
        vol.cylinder(20, 20, 0, 3, 18.5, 17.0, 0x334155, MAT_MATTE);
        vol.cylinder(20, 20, 3, 5, 14.5, 13.5, 0xd4a843, MAT_METAL);
        vol.cylinder(20, 20, 5, 7, 12.2, 11.5, 0x1e293b, MAT_METAL);
        vol.cylinder(20, 20, 7, 8, 9.8, 9.8, crystalCol, MAT_EMISSIVE);
        // 4 corner runic obelisk pylons framing the teleport circle
        for (const [px, pz] of [[6, 20], [34, 20], [20, 6], [20, 34]]) {
          vol.cylinder(px, pz, 3, 10, 2.2, 1.5, 0x1e293b, MAT_METAL);
          vol.sphere(px, 11, pz, 1.4, crystalCol, MAT_EMISSIVE);
        }
        return vol;
      }
    );
    const crystalEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_portal_crystal:${propKind}`,
      vs,
      { x: -6 * vs, y: 0, z: -6 * vs },
      () => {
        const vol = new MicroVoxelVolume(12, 22, 12);
        vol.cone(6, 6, 10, 21, 4.5, 0.4, crystalCol, MAT_EMISSIVE);
        vol.cone(6, 6, 10, 1, 4.5, 0.4, crystalCol, MAT_EMISSIVE);
        return vol;
      }
    );
    const group = new THREE.Group();
    group.name = propKind;
    const base = instantiateCachedPartPivot('portal_base', 0, 0, 0, baseEntry, mats);
    const crystal = instantiateCachedPartPivot('portal_crystal', 0, 13 * vs, 0, crystalEntry, mats);
    group.add(base, crystal);
    group.userData.floatingCrystal = crystal;
    return group;
  }

  if (propKind === 'safe_haven_sanctuary_set') {
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'v13_safe_haven_centerpiece',
      vs,
      { x: -34 * vs, y: 0, z: -34 * vs },
      () => {
        const vol = new MicroVoxelVolume(68, 28, 68);
        // Outer pale-blue divine sanctuary barrier rune ring
        for (let a = 0; a < 84; a++) {
          const ang = (a / 84) * Math.PI * 2;
          const rx = Math.round(34 + Math.cos(ang) * 30);
          const rz = Math.round(34 + Math.sin(ang) * 30);
          vol.box(rx, 0, rz, rx + 1, a % 7 === 0 ? 2 : 1, rz + 1, a % 7 === 0 ? 0xfde047 : 0x7dd3fc, MAT_EMISSIVE);
        }
        // Carved marble healing spring fountain at (-0.8m, 0)
        vol.cylinder(21, 34, 0, 7, 9.5, 8.8, 0x94a3b8, MAT_MATTE);
        vol.cylinder(21, 34, 5, 8, 7.4, 7.4, 0x38bdf8, MAT_EMISSIVE);
        vol.cylinder(21, 34, 8, 20, 2.5, 2.0, 0xcbd5e1, MAT_MATTE);
        vol.cylinder(21, 34, 17, 19, 4.8, 3.8, 0xe2e8f0, MAT_MATTE);
        vol.sphere(21, 22, 34, 3.0, 0x67e8f9, MAT_EMISSIVE);
        // Iron-tripod campfire & cast-iron cooking cauldron at (+0.85m, +0.4m)
        vol.cylinder(48, 40, 0, 4, 6.2, 5.6, 0x44403c, MAT_MATTE);
        vol.cone(48, 40, 3, 9, 4.2, 0.8, 0xff6b00, MAT_EMISSIVE);
        vol.ellipsoid(48, 10, 40, 5.2, 4.2, 5.2, 0x1f1f26, MAT_METAL);
        vol.cylinder(48, 40, 13, 14, 4.4, 4.4, 0xfbbf24, MAT_EMISSIVE);
        // Relay teleport crystal at (+0.75m, -0.85m)
        vol.cylinder(46, 20, 0, 5, 4.6, 3.8, 0x334155, MAT_METAL);
        vol.cone(46, 20, 5, 24, 3.6, 0.4, 0x38bdf8, MAT_EMISSIVE);
        return vol;
      }
    );
    return instantiateCachedPartPivot('safe_haven_sanctuary', 0, 0, 0, entry, mats);
  }

  if (propKind === 'treasure_gold_pile') {
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'v13_treasure_gold_coins',
      vs,
      { x: -15 * vs, y: 0, z: -15 * vs },
      () => {
        const vol = new MicroVoxelVolume(30, 12, 30);
        vol.cone(15, 15, 0, 8, 13.5, 2.5, 0xd97706, MAT_METAL);
        vol.cone(9, 17, 0, 5, 7.2, 1.5, 0xfbbf24, MAT_METAL);
        vol.cone(20, 11, 0, 6, 7.8, 1.5, 0xf59e0b, MAT_METAL);
        // Embedded goblets, crown & gemstones
        vol.cylinder(15, 15, 7, 11, 2.4, 2.8, 0xfde047, MAT_METAL);
        vol.set(13, 8, 15, 0xef4444, MAT_EMISSIVE);
        vol.set(18, 5, 12, 0x38bdf8, MAT_EMISSIVE);
        vol.set(11, 5, 19, 0x22c55e, MAT_EMISSIVE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('gold_coin_pile', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'ornate_treasure_chest' || propKind === 'mimic_treasure_chest') {
    // High-Precision Iron-Bound Carved Oak & Gilded Coffer (`精雕铁箍橡木宝箱`)
    const isMimic = propKind === 'mimic_treasure_chest';
    const oakMain = isMimic ? 0x4a1d5e : 0x5c3419;
    const oakDark = isMimic ? 0x311042 : 0x3d2210;
    const ironStrap = 0x24252d;
    const goldTrim = 0xd4a843;

    const bodyEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_chest_base:${propKind}`,
      vs,
      { x: -11 * vs, y: 0, z: -8 * vs },
      () => {
        const vol = new MicroVoxelVolume(22, 12, 16);
        // Carved oak planks with recessed horizontal stave seams
        vol.box(1, 0, 1, 20, 10, 14, (x, y) => ((y % 3 === 0) ? oakDark : oakMain), MAT_MATTE);
        // Heavy forged black-iron corner straps, center straps & gilded rivets
        for (const bx of [1, 2, 10, 11, 19, 20]) {
          vol.box(bx, 0, 0, bx, 11, 15, ironStrap, MAT_METAL);
        }
        vol.box(0, 0, 0, 21, 2, 15, ironStrap, MAT_METAL);
        vol.box(0, 9, 0, 21, 10, 15, goldTrim, MAT_METAL);
        // Gilded lion-escutcheon lockplate
        vol.box(8, 5, 14, 13, 10, 15, goldTrim, MAT_METAL);
        if (isMimic) {
          for (let x = 4; x <= 17; x += 2) {
            vol.set(x, 11, 14, 0xfafaf9, MAT_MATTE);
          }
        }
        return vol;
      }
    );
    const lidEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_chest_lid:${propKind}`,
      vs,
      { x: -11 * vs, y: 0, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(22, 10, 16);
        // Arched barrel-vaulted oak chest lid with iron ribs & gilded crest
        for (let z = 1; z <= 14; z++) {
          const nz = (z - 7.5) / 7.0;
          const archH = Math.max(2, Math.round((1 - nz * nz) * 7.5));
          for (let x = 1; x <= 20; x++) {
            const isStrap = x <= 2 || x >= 19 || x === 10 || x === 11;
            vol.box(x, 0, z, x, archH, z, isStrap ? ironStrap : oakMain, isStrap ? MAT_METAL : MAT_MATTE);
            if (isStrap && z % 4 === 2) {
              vol.set(x, archH, z, goldTrim, MAT_METAL);
            }
          }
        }
        vol.box(9, 2, 14, 12, 4, 15, isMimic ? 0xef4444 : 0x38bdf8, MAT_EMISSIVE);
        return vol;
      }
    );
    const chestGroup = new THREE.Group();
    chestGroup.name = propKind;
    const base = instantiateCachedPartPivot('chest_base', 0, 0, 0, bodyEntry, mats);
    const lidPivot = instantiateCachedPartPivot('chest_lid_pivot', 0, 10 * vs, -7 * vs, lidEntry, mats);
    chestGroup.add(base, lidPivot);
    chestGroup.userData.lidPivot = lidPivot;
    chestGroup.userData.isMimic = isMimic;
    return chestGroup;
  }

  if (propKind === 'throne_brazier') {
    // Theme-Tailored Sacred Brazier (Antique-Bronze / Silver-Ice / Dwarven Black-Iron / Bone-Claw Crypt / Astral Gold) + Multi-Tone Flame!
    const bowlEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_throne_brazier_bowl_v2:${theme.id}`,
      vs,
      { x: -10 * vs, y: 0, z: -10 * vs },
      () => {
        const vol = new MicroVoxelVolume(20, 26, 20);
        const midBowl = theme.brazierBowlHex || 0x8c6239;
        const darkBowl = shadeHexColor(midBowl, 0.62);
        const hiTrim = theme.pillarStyle === 'ossuary_bone_relief'
          ? (theme.boneReliefHex || 0xe2dfd7)
          : (theme.trimMetal || 0xc89b3c);
        const legMat = theme.pillarStyle === 'ossuary_bone_relief' ? MAT_MATTE : MAT_METAL;
        const emberHex = theme.brazierEmberHex || 0x9a3412;

        vol.cylinder(10, 10, 0, 3, 7.8, 6.8, shadeHexColor(theme.wallAlt, 0.8), MAT_MATTE);
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2;
          sculptTaperedCapsule(vol, 10 + Math.cos(ang) * 6.5, 2, 10 + Math.sin(ang) * 6.5, 10 + Math.cos(ang) * 2.5, 11, 10 + Math.sin(ang) * 2.5, 1.8, 1.3, hiTrim, legMat);
        }
        vol.cylinder(10, 10, 3, 15, 3.2, 2.8, darkBowl, MAT_METAL);
        vol.cylinder(10, 10, 9, 11, 4.2, 4.2, hiTrim, legMat);
        vol.cylinder(10, 10, 15, 23, 3.5, 8.2, midBowl, MAT_METAL);
        vol.cylinder(10, 10, 22, 24, 8.6, 8.4, hiTrim, legMat);
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          vol.cone(10 + Math.cos(ang) * 8.2, 10 + Math.sin(ang) * 8.2, 23, 26, 1.2, 0.3, hiTrim, theme.id === 'frost_crystal_mirror_hall' ? MAT_EMISSIVE : legMat);
        }
        vol.cylinder(10, 10, 21, 23, 6.6, 6.6, emberHex, MAT_EMISSIVE);
        return vol;
      }
    );
    const flameEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_throne_brazier_flame_v2:${theme.id}`,
      vs,
      { x: -7 * vs, y: 0, z: -7 * vs },
      () => {
        const vol = new MicroVoxelVolume(14, 22, 14);
        const accentHex = theme.brazierAccentFlameHex || theme.torchFlameHex;
        const coreHex = theme.brazierCoreHex || 0xfff7cc;
        vol.cone(7, 7, 0, 19, 5.4, 0.6, theme.brazierFlameHex, MAT_EMISSIVE);
        vol.cone(5, 8, 1, 15, 3.2, 0.5, accentHex, MAT_EMISSIVE);
        vol.cone(9, 6, 1, 16, 3.0, 0.5, accentHex, MAT_EMISSIVE);
        vol.cone(7, 7, 1, 11, 2.8, 0.6, coreHex, MAT_EMISSIVE);
        return vol;
      }
    );
    const group = new THREE.Group();
    group.name = 'throne_brazier';
    const bowl = instantiateCachedPartPivot('brazier_bowl', 0, 0, 0, bowlEntry, mats);
    const flame = instantiateCachedPartPivot('brazier_sacred_flame', 0, 23 * vs, 0, flameEntry, mats);
    flame.visible = false;
    group.add(bowl, flame);
    group.userData.sacredFlame = flame;
    return markNonTerrainPropHierarchy(group, true);
  }

  if (propKind === 'boss_bronze_double_doors') {
    const frameEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_boss_double_door_arch:${theme.id}`,
      vs,
      { x: -34 * vs, y: 0, z: -7 * vs },
      () => {
        const vol = new MicroVoxelVolume(68, 66, 14);
        // Monumental Gothic carved stone & bronze portal jambs + pointed tympanum lintel
        vol.box(0, 0, 1, 9, 62, 12, shadeHexColor(theme.pillarHex, 0.85), MAT_MATTE);
        vol.box(58, 0, 1, 67, 62, 12, shadeHexColor(theme.pillarHex, 0.85), MAT_MATTE);
        vol.box(2, 0, 0, 7, 60, 13, 0x8c6239, MAT_METAL);
        vol.box(60, 0, 0, 65, 60, 13, 0x8c6239, MAT_METAL);
        vol.box(0, 54, 0, 67, 63, 13, 0xb8863b, MAT_METAL);
        vol.cone(33.5, 6.5, 62, 65, 12.0, 3.0, 0xd4a843, MAT_METAL);
        vol.sphere(33.5, 59, 13, 3.4, 0xf43f5e, MAT_EMISSIVE);
        return vol;
      }
    );
    const leafEntry = (isLeft) =>
      getCachedVoxelPart(
        PROP_GEOMETRY_CACHE,
        `v13_boss_bronze_leaf:${isLeft ? 'L' : 'R'}`,
        vs,
        { x: isLeft ? 0 : -24 * vs, y: 0, z: -3 * vs },
        () => {
          const vol = new MicroVoxelVolume(25, 54, 7);
          vol.box(0, 0, 2, 24, 53, 4, 0x4a3219, MAT_METAL);
          vol.box(2, 3, 1, 22, 50, 5, 0x8c5a2b, MAT_METAL);
          // Relief panels, crossed swords & lion-head knockers
          vol.box(4, 6, 0, 20, 23, 6, 0x6b4423, MAT_METAL);
          vol.box(4, 28, 0, 20, 47, 6, 0x6b4423, MAT_METAL);
          vol.box(10, 18, 6, 14, 38, 6, 0xd4a843, MAT_METAL);
          const ringX = isLeft ? 19 : 5;
          vol.sphere(ringX, 24, 6, 2.4, 0xfde047, MAT_EMISSIVE);
          return vol;
        }
      );
    const group = new THREE.Group();
    group.name = 'boss_bronze_double_doors';
    const frame = instantiateCachedPartPivot('door_arch_frame', 0, 0, 0, frameEntry, mats);
    const leftDoorPivot = instantiateCachedPartPivot('left_bronze_door', -24 * vs, 0, 0, leafEntry(true), mats);
    const rightDoorPivot = instantiateCachedPartPivot('right_bronze_door', 24 * vs, 0, 0, leafEntry(false), mats);
    group.add(frame, leftDoorPivot, rightDoorPivot);
    group.userData.leftDoorPivot = leftDoorPivot;
    group.userData.rightDoorPivot = rightDoorPivot;
    return group;
  }

  if (propKind === 'secret_fissure_wall_overlay') {
    const fissureEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'v13_secret_relic_fissure_glow',
      vs,
      { x: -16 * vs, y: 0, z: -3 * vs },
      () => {
        const vol = new MicroVoxelVolume(32, 38, 6);
        vol.line(15, 2, 2, 13, 13, 2, 0.8, 0x38bdf8, MAT_EMISSIVE);
        vol.line(13, 13, 2, 18, 24, 2, 0.8, 0xfde047, MAT_EMISSIVE);
        vol.line(18, 24, 2, 15, 35, 2, 0.8, 0x38bdf8, MAT_EMISSIVE);
        vol.line(13, 13, 2, 8, 18, 2, 0.7, 0x38bdf8, MAT_EMISSIVE);
        vol.line(18, 24, 2, 23, 28, 2, 0.7, 0xfde047, MAT_EMISSIVE);
        return vol;
      }
    );
    const rubbleEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_secret_relic_wall_rubble:${theme.id}`,
      vs,
      { x: -18 * vs, y: 0, z: -6 * vs },
      () => {
        const vol = new MicroVoxelVolume(36, 8, 12);
        for (const rx of [3, 8, 25, 30]) {
          vol.box(rx, 0, 2, rx + 4, 5, 8, theme.wallMain, MAT_MATTE);
          vol.set(rx + 2, 5, 5, 0x38bdf8, MAT_EMISSIVE);
        }
        return vol;
      }
    );
    const group = new THREE.Group();
    group.name = 'secret_fissure_wall_overlay';
    const fissureGlow = instantiateCachedPartPivot('fissure_hairline_glow', 0, 0, 0, fissureEntry, mats);
    const rubblePile = instantiateCachedPartPivot('shattered_wall_rubble', 0, 0, 0, rubbleEntry, mats);
    rubblePile.visible = false;
    group.add(fissureGlow, rubblePile);
    group.userData.fissureGlow = fissureGlow;
    group.userData.rubblePile = rubblePile;
    markVfxOverlayHierarchy(fissureGlow);
    return group;
  }

  if (propKind === 'fallen_swordsman_relic_pedestal') {
    const pedestalEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'v13_swordsman_relic_pedestal',
      vs,
      { x: -16 * vs, y: 0, z: -16 * vs },
      () => {
        const vol = new MicroVoxelVolume(32, 42, 32);
        vol.cylinder(16, 16, 0, 4, 14.5, 13.0, 0x334155, MAT_MATTE);
        vol.cylinder(16, 16, 4, 8, 10.5, 9.2, 0x1e293b, MAT_METAL);
        vol.cylinder(16, 16, 8, 9, 7.6, 7.6, 0x38bdf8, MAT_EMISSIVE);
        vol.box(15, 9, 15, 17, 31, 16, 0xe2e8f0, MAT_METAL);
        vol.box(16, 10, 16, 16, 30, 17, 0x38bdf8, MAT_EMISSIVE);
        vol.box(11, 31, 14, 21, 33, 17, 0xd4af37, MAT_METAL);
        vol.box(15, 33, 15, 17, 39, 16, 0x7f1d1d, MAT_MATTE);
        vol.sphere(16, 40, 15.5, 1.8, 0xfbbf24, MAT_METAL);
        return vol;
      }
    );
    return instantiateCachedPartPivot('fallen_swordsman_relic_pedestal', 0, 0, 0, pedestalEntry, mats);
  }

  if (propKind === 'secret_relic_swordsman_chest') {
    const bodyEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'v13_secret_relic_chest_base',
      vs,
      { x: -11 * vs, y: 0, z: -8 * vs },
      () => {
        const vol = new MicroVoxelVolume(22, 12, 16);
        vol.box(1, 0, 1, 20, 10, 14, 0x0f172a, MAT_METAL);
        vol.box(0, 0, 0, 2, 11, 15, 0xd4af37, MAT_METAL);
        vol.box(19, 0, 0, 21, 11, 15, 0xd4af37, MAT_METAL);
        vol.box(8, 4, 14, 13, 9, 15, 0x38bdf8, MAT_EMISSIVE);
        return vol;
      }
    );
    const lidEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'v13_secret_relic_chest_lid',
      vs,
      { x: -11 * vs, y: 0, z: 0 },
      () => {
        const vol = new MicroVoxelVolume(22, 9, 16);
        vol.box(1, 0, 1, 20, 6, 14, 0x1e3a8a, MAT_METAL);
        vol.box(3, 6, 3, 18, 8, 12, 0xd4af37, MAT_METAL);
        vol.box(9, 2, 14, 12, 4, 15, 0xfde047, MAT_EMISSIVE);
        return vol;
      }
    );
    const chestGroup = new THREE.Group();
    chestGroup.name = 'secret_relic_swordsman_chest';
    const base = instantiateCachedPartPivot('relic_chest_base', 0, 0, 0, bodyEntry, mats);
    const lidPivot = instantiateCachedPartPivot('chest_lid_pivot', 0, 10 * vs, -7 * vs, lidEntry, mats);
    chestGroup.add(base, lidPivot);
    chestGroup.userData.lidPivot = lidPivot;
    chestGroup.userData.isMimic = false;
    chestGroup.userData.isSecretRelicVaultChest = true;
    return chestGroup;
  }

  if (propKind.startsWith('special_encounter_shrine:')) {
    const accentHex = Number(propKind.split(':')[1]) || 0x38bdf8;
    const baseEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_special_shrine_base:${accentHex}`,
      vs,
      { x: -12 * vs, y: 0, z: -12 * vs },
      () => {
        const vol = new MicroVoxelVolume(24, 20, 24);
        vol.cylinder(12, 12, 0, 5, 10.5, 9.2, 0x3f3f46, MAT_MATTE);
        vol.cylinder(12, 12, 5, 15, 5.4, 4.4, 0x18181b, MAT_METAL);
        vol.cylinder(12, 12, 15, 17, 6.4, 6.4, accentHex, MAT_EMISSIVE);
        return vol;
      }
    );
    const crestEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v13_special_shrine_crest:${accentHex}`,
      vs,
      { x: -6 * vs, y: 0, z: -6 * vs },
      () => {
        const vol = new MicroVoxelVolume(12, 18, 12);
        vol.cone(6, 6, 8, 17, 4.4, 0.4, accentHex, MAT_EMISSIVE);
        vol.cone(6, 6, 8, 1, 4.4, 0.4, 0xfef08a, MAT_EMISSIVE);
        return vol;
      }
    );
    const group = new THREE.Group();
    group.name = 'special_encounter_shrine';
    const base = instantiateCachedPartPivot('shrine_pedestal', 0, 0, 0, baseEntry, mats);
    const baseCrestY = 20 * vs;
    const crest = instantiateCachedPartPivot('shrine_floating_crest', 0, baseCrestY, 0, crestEntry, mats);
    group.add(base, crest);
    group.userData.floatingCrest = crest;
    group.userData.baseCrestY = baseCrestY;
    return group;
  }

  // =========================================================================
  // V14 Polymorphic Room & Monumental Boss Sanctum Architectural Set-Pieces
  // =========================================================================

  if (propKind === 'rotunda_astrolabe_rings') {
    const outerEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_astrolabe_outer:${theme.id}`,
      0.09,
      { x: -24 * 0.09, y: -3 * 0.09, z: -24 * 0.09 },
      () => {
        const vol = new MicroVoxelVolume(49, 7, 49);
        const brass = theme.trimMetal || 0xd4a843;
        const glow = theme.leyLineHex || 0x38bdf8;
        for (let a = 0; a < 120; a++) {
          const ang = (a / 120) * Math.PI * 2;
          const rx = Math.round(24 + Math.cos(ang) * 21.5);
          const rz = Math.round(24 + Math.sin(ang) * 21.5);
          vol.box(rx - 1, 2, rz - 1, rx + 1, 4, rz + 1, brass, MAT_METAL);
          if (a % 15 === 0) {
            vol.sphere(rx, 3, rz, 1.8, glow, MAT_EMISSIVE);
          }
        }
        // Cross meridian struts
        vol.line(3, 3, 24, 45, 3, 24, 1.0, brass, MAT_METAL);
        vol.line(24, 3, 3, 24, 3, 45, 1.0, brass, MAT_METAL);
        return vol;
      }
    );
    const innerEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_astrolabe_inner:${theme.id}`,
      0.085,
      { x: -16 * 0.085, y: -16 * 0.085, z: -16 * 0.085 },
      () => {
        const vol = new MicroVoxelVolume(33, 33, 33);
        const brass = theme.archKeystone || 0xfbbf24;
        const coreHex = theme.brazierFlameHex || 0x67e8f9;
        for (let a = 0; a < 88; a++) {
          const ang = (a / 88) * Math.PI * 2;
          const rx = Math.round(16 + Math.cos(ang) * 13.5);
          const ry = Math.round(16 + Math.sin(ang) * 13.5);
          vol.box(rx, ry, 15, rx + 1, ry + 1, 17, brass, MAT_METAL);
          const rz2 = Math.round(16 + Math.sin(ang) * 13.5);
          vol.box(rx, 15, rz2, rx + 1, 17, rz2 + 1, brass, MAT_METAL);
        }
        vol.sphere(16, 16, 16, 3.6, coreHex, MAT_EMISSIVE);
        return vol;
      }
    );
    const group = new THREE.Group();
    group.name = 'rotunda_astrolabe_rings';
    const outerRing = instantiateCachedPartPivot('astrolabe_outer_ring', 0, 0, 0, outerEntry, mats);
    const innerRing = instantiateCachedPartPivot('astrolabe_inner_ring', 0, 0, 0, innerEntry, mats);
    innerRing.rotation.z = 0.38;
    group.add(outerRing, innerRing);
    group.userData.astrolabeOuterRing = outerRing;
    group.userData.astrolabeInnerRing = innerRing;
    return markNonTerrainPropHierarchy(group, true);
  }

  if (propKind === 'suspended_smelting_crucible') {
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_smelting_crucible:${theme.id}`,
      0.085,
      { x: -16 * 0.085, y: 0, z: -16 * 0.085 },
      () => {
        const vol = new MicroVoxelVolume(33, 44, 33);
        const iron = 0x23232a;
        const copper = theme.trimMetal || 0xd97706;
        const magma = theme.id === 'frost_crystal_mirror_hall' ? 0x38bdf8 : 0xff5500;
        const core = theme.id === 'frost_crystal_mirror_hall' ? 0xe0f2fe : 0xfef08a;
        // Heavy ladle bowl
        vol.cylinder(16, 16, 4, 18, 9.5, 13.5, iron, MAT_METAL);
        vol.cylinder(16, 16, 15, 17, 14.2, 14.2, copper, MAT_METAL);
        vol.cylinder(16, 16, 16, 18, 11.2, 11.2, magma, MAT_EMISSIVE);
        vol.cylinder(16, 16, 17, 18, 6.8, 6.8, core, MAT_EMISSIVE);
        // Pouring lip & glowing slag dribble
        vol.box(14, 13, 27, 18, 17, 31, copper, MAT_METAL);
        vol.box(15, 1, 29, 17, 16, 30, magma, MAT_EMISSIVE);
        // Twin suspension yoke & heavy overhead chains
        vol.box(2, 14, 15, 4, 28, 17, iron, MAT_METAL);
        vol.box(28, 14, 15, 30, 28, 17, iron, MAT_METAL);
        vol.box(2, 27, 15, 30, 29, 17, copper, MAT_METAL);
        for (let y = 29; y < 43; y++) {
          const w = (y & 1) === 0;
          vol.box(w ? 15 : 16, y, w ? 16 : 15, w ? 17 : 16, y, w ? 16 : 17, iron, MAT_METAL);
        }
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('suspended_smelting_crucible', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'foundry_anvil_block') {
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_foundry_anvil:${theme.id}`,
      vs,
      { x: -12 * vs, y: 0, z: -8 * vs },
      () => {
        const vol = new MicroVoxelVolume(25, 20, 17);
        vol.box(3, 0, 3, 21, 5, 13, shadeHexColor(theme.wallAlt, 0.78), MAT_MATTE);
        vol.box(6, 5, 5, 18, 10, 11, 0x24252e, MAT_METAL);
        vol.box(4, 10, 4, 19, 15, 12, 0x333642, MAT_METAL);
        vol.cone(2, 8, 13, 12, 0.8, 3.2, 0x333642, MAT_METAL);
        // Glowing hot billet on anvil face
        vol.box(9, 15, 7, 16, 16, 9, theme.channelFluidHex || 0xff5900, MAT_EMISSIVE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('foundry_anvil_block', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'catacomb_stone_sarcophagus') {
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_catacomb_sarcophagus:${theme.id}`,
      vs,
      { x: -9 * vs, y: 0, z: -17 * vs },
      () => {
        const vol = new MicroVoxelVolume(19, 18, 35);
        const stone = theme.pillarHex;
        const dark = shadeHexColor(theme.wallAlt, 0.76);
        const relief = theme.boneReliefHex || theme.trimMetal || 0xd6d3d1;
        vol.box(1, 0, 1, 17, 3, 33, dark, MAT_MATTE);
        vol.box(2, 3, 2, 16, 11, 32, stone, MAT_MATTE);
        vol.box(1, 11, 1, 17, 13, 33, shadeHexColor(stone, 1.1), MAT_MATTE);
        // Carved knight cross-sword lid relief & soul-candle
        vol.box(8, 13, 6, 10, 14, 28, relief, MAT_METAL);
        vol.box(5, 13, 11, 13, 14, 13, relief, MAT_METAL);
        vol.cylinder(14, 5, 13, 16, 1.2, 1.0, 0xe7e5e4, MAT_MATTE);
        vol.set(14, 17, 5, theme.brazierFlameHex || 0x38bdf8, MAT_EMISSIVE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('catacomb_stone_sarcophagus', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'giant_crystal_geode_cluster') {
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_crystal_geode:${theme.id}`,
      0.075,
      { x: -13 * 0.075, y: 0, z: -13 * 0.075 },
      () => {
        const vol = new MicroVoxelVolume(27, 38, 27);
        const baseRock = shadeHexColor(theme.wallAlt, 0.72);
        const cryA = theme.leyLineEmissive ? theme.leyLineHex : 0xa855f7;
        const cryB = theme.brazierFlameHex || 0x38bdf8;
        vol.ellipsoid(13, 3, 13, 10, 4, 10, baseRock, MAT_MATTE);
        sculptTaperedCapsule(vol, 13, 3, 13, 13, 34, 13, 4.2, 0.8, cryA, MAT_EMISSIVE);
        sculptTaperedCapsule(vol, 10, 3, 11, 4, 25, 6, 3.1, 0.6, cryB, MAT_EMISSIVE);
        sculptTaperedCapsule(vol, 16, 3, 11, 22, 27, 8, 3.2, 0.6, cryA, MAT_EMISSIVE);
        sculptTaperedCapsule(vol, 11, 3, 16, 6, 21, 22, 2.7, 0.5, cryB, MAT_EMISSIVE);
        sculptTaperedCapsule(vol, 16, 3, 16, 21, 23, 21, 2.8, 0.5, 0xfef08a, MAT_EMISSIVE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('giant_crystal_geode_cluster', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'reliquary_corner_shrine') {
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_reliquary_shrine:${theme.id}`,
      vs,
      { x: -9 * vs, y: 0, z: -9 * vs },
      () => {
        const vol = new MicroVoxelVolume(19, 44, 19);
        const stone = theme.pillarHex;
        const gold = theme.trimMetal || 0xd4a843;
        vol.box(2, 0, 2, 16, 5, 16, shadeHexColor(theme.wallAlt, 0.82), MAT_MATTE);
        vol.box(4, 5, 4, 14, 14, 14, stone, MAT_MATTE);
        vol.box(3, 14, 3, 15, 16, 15, gold, MAT_METAL);
        // Open lantern tabernacle pillars
        for (const [px, pz] of [[5, 5], [13, 5], [5, 13], [13, 13]]) {
          vol.box(px, 16, pz, px + 1, 28, pz + 1, stone, MAT_MATTE);
        }
        vol.sphere(9, 21, 9, 2.4, theme.brazierFlameHex || 0xfde047, MAT_EMISSIVE);
        vol.cone(9, 9, 28, 42, 7.2, 0.6, gold, MAT_METAL);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('reliquary_corner_shrine', 0, 0, 0, entry, mats), true);
  }

  if (propKind === 'ruined_battlement_cover') {
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_ruined_battlement:${theme.id}`,
      vs,
      { x: -15 * vs, y: 0, z: -7 * vs },
      () => {
        const vol = new MicroVoxelVolume(31, 22, 15);
        const stA = theme.wallMain;
        const stB = shadeHexColor(theme.wallAlt, 0.8);
        vol.box(1, 0, 3, 29, 10, 11, (x, y, z) => sampleGothicAshlarWallBlock(x, y, z, theme), MAT_MATTE);
        // Jagged merlons & collapsed breach
        vol.box(2, 10, 3, 9, 18, 11, stA, MAT_MATTE);
        vol.box(13, 10, 3, 18, 15, 11, stB, MAT_MATTE);
        vol.box(22, 10, 4, 27, 20, 10, stA, MAT_MATTE);
        vol.box(9, 0, 1, 15, 5, 5, stB, MAT_MATTE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('ruined_battlement_cover', 0, 0, 0, entry, mats), true);
  }

  if (propKind.startsWith('stained_rose_window_facade')) {
    const scaleMult = Number(propKind.split(':')[1]) || 1.0;
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_stained_rose_window:${theme.id}`,
      0.14,
      { x: -26 * 0.14, y: 0, z: -3 * 0.14 },
      () => {
        const vol = new MicroVoxelVolume(53, 58, 8);
        const stone = theme.wallMain;
        const trim = theme.trimMetal || 0xd4a843;
        const cx = 26;
        const cy = 28;
        // Pointed Gothic cathedral gable frame
        for (let y = 0; y < 58; y++) {
          const taper = y > 28 ? Math.round(((y - 28) / 29) * 23) : 0;
          const x0 = 2 + taper;
          const x1 = 50 - taper;
          if (x0 <= x1) {
            vol.box(x0, y, 1, x1, y, 5, stone, MAT_MATTE);
            vol.box(x0, y, 5, x0 + 1, y, 6, trim, MAT_METAL);
            vol.box(x1 - 1, y, 5, x1, y, 6, trim, MAT_METAL);
          }
        }
        // Carve circular stained-glass rose window opening & populate polychrome petals
        const palette = [0xf43f5e, 0x38bdf8, 0xfbbf24, 0xa855f7, 0x10b981, 0xf97316];
        for (let y = cy - 17; y <= cy + 17; y++) {
          for (let x = cx - 17; x <= cx + 17; x++) {
            const dx = x - cx;
            const dy = y - cy;
            const r = Math.hypot(dx, dy);
            if (r > 16.8) continue;
            if (r >= 15.0 || Math.abs(r - 9.2) < 0.9 || r <= 2.4) {
              vol.box(x, y, 2, x, y, 6, 0x1e1e26, MAT_METAL);
            } else {
              const ang = Math.atan2(dy, dx) + Math.PI;
              const spoke = Math.abs(((ang / (Math.PI / 6)) % 1) - 0.5);
              if (spoke > 0.43) {
                vol.box(x, y, 2, x, y, 5, 0x23232c, MAT_METAL);
              } else {
                const sector = Math.floor(ang / (Math.PI / 6)) % palette.length;
                const col = r < 9.2 ? palette[(sector + 2) % palette.length] : palette[sector];
                vol.box(x, y, 2, x, y, 4, col, MAT_EMISSIVE);
              }
            }
          }
        }
        return vol;
      }
    );
    const grp = instantiateCachedPartPivot('stained_rose_window_facade', 0, 0, 0, entry, mats);
    if (Math.abs(scaleMult - 1.0) > 0.01) grp.scale.setScalar(scaleMult);
    return markNonTerrainPropHierarchy(grp, true);
  }

  if (propKind.startsWith('colossal_flying_buttress_pier')) {
    const targetHeightM = Math.max(14, Number(propKind.split(':')[1]) || 28);
    const pVs = 0.24;
    const totalV = Math.min(172, Math.max(60, Math.round(targetHeightM / pVs)));
    const entry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_colossal_buttress_pier:${totalV}:${theme.id}`,
      pVs,
      { x: -9 * pVs, y: 0, z: -9 * pVs },
      () => {
        const vol = new MicroVoxelVolume(19, totalV, 32);
        const stone = theme.pillarHex;
        const dark = shadeHexColor(theme.wallAlt, 0.74);
        const trim = theme.trimMetal || 0xd4a843;
        const glow = theme.brazierFlameHex || 0xff9b2e;
        // Heavy stepped buttress base
        vol.box(2, 0, 2, 16, 8, 16, dark, MAT_MATTE);
        vol.box(3, 8, 3, 15, 14, 15, stone, MAT_MATTE);
        vol.box(3, 14, 3, 15, 15, 15, trim, MAT_METAL);
        // Main vertical pier shaft with fractured Gothic spire top
        const spireStart = Math.floor(totalV * 0.78);
        for (let y = 15; y < totalV - 2; y++) {
          const taper = y > spireStart ? Math.min(4, Math.floor(((y - spireStart) / Math.max(1, totalV - spireStart)) * 5)) : 0;
          // Asymmetric battle-shattered fracture near crown
          const zFracture = y > totalV - 10 ? Math.min(4, y - (totalV - 10)) : 0;
          vol.box(4 + taper, y, 4 + taper, 14 - taper, y, Math.max(5 + taper, 14 - taper - zFracture), (y % 14 === 0) ? trim : stone, (y % 14 === 0) ? MAT_METAL : MAT_MATTE);
          if (y % 18 === 9 && taper === 0) {
            vol.set(9, y, 15, glow, MAT_EMISSIVE);
          }
        }
        // Twin flying-buttress arched flyers springing inward (+Z toward arena center)
        for (const baseFrac of [0.42, 0.68]) {
          const yBase = Math.floor(totalV * baseFrac);
          for (let s = 0; s < 16; s++) {
            const t = s / 15;
            const fz = 14 + s;
            const fy = yBase + Math.round(Math.sin(t * Math.PI * 0.65) * 11);
            if (fy + 2 < totalV && fz < 31) {
              vol.box(7, fy, fz, 11, fy + 2, fz, s === 15 ? trim : dark, s === 15 ? MAT_METAL : MAT_MATTE);
            }
          }
        }
        // Apex beacon crystal / brazier crown
        vol.sphere(9, totalV - 4, 9, 2.0, glow, MAT_EMISSIVE);
        return vol;
      }
    );
    return markNonTerrainPropHierarchy(instantiateCachedPartPivot('colossal_flying_buttress_pier', 0, 0, 0, entry, mats), true);
  }

  if (propKind.startsWith('floating_chained_obelisk')) {
    const heightScale = Math.max(0.8, Number(propKind.split(':')[1]) || 1.0);
    const oVs = 0.20;
    const monolithEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_floating_obelisk_core:${theme.id}`,
      oVs,
      { x: -8 * oVs, y: 0, z: -8 * oVs },
      () => {
        const vol = new MicroVoxelVolume(17, 56, 17);
        const obStone = shadeHexColor(theme.throneStoneHex || theme.wallMain, 0.85);
        const trim = theme.trimMetal || 0xc084fc;
        const rune = theme.leyLineHex || theme.brazierFlameHex || 0x38bdf8;
        // Bottom inverted pyramid tip
        vol.cone(8, 8, 12, 1, 5.8, 0.5, obStone, MAT_METAL);
        // Main obelisk monolith body
        for (let y = 12; y <= 44; y++) {
          const t = Math.floor(((y - 12) / 33) * 2);
          vol.box(3 + t, y, 3 + t, 13 - t, y, 13 - t, obStone, MAT_METAL);
          if (y % 6 >= 2 && y % 6 <= 4) {
            vol.set(8, y, 14 - t, rune, MAT_EMISSIVE);
            vol.set(8, y, 2 + t, rune, MAT_EMISSIVE);
            vol.set(14 - t, y, 8, rune, MAT_EMISSIVE);
            vol.set(2 + t, y, 8, rune, MAT_EMISSIVE);
          }
        }
        // Iron shackle collar & pyramidion apex
        vol.box(2, 24, 2, 14, 26, 14, trim, MAT_METAL);
        vol.cone(8, 8, 45, 55, 5.2, 0.5, rune, MAT_EMISSIVE);
        return vol;
      }
    );
    const chainEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_obelisk_anchor_chains:${theme.id}`,
      oVs,
      { x: -10 * oVs, y: 0, z: -10 * oVs },
      () => {
        const vol = new MicroVoxelVolume(21, 50, 21);
        vol.line(10, 24, 10, 1, 2, 1, 1.0, 0x27272a, MAT_METAL);
        vol.line(10, 24, 10, 19, 2, 1, 1.0, 0x27272a, MAT_METAL);
        vol.line(10, 28, 10, 10, 49, 2, 1.1, 0x27272a, MAT_METAL);
        return vol;
      }
    );
    const group = new THREE.Group();
    group.name = 'floating_chained_obelisk';
    const chains = instantiateCachedPartPivot('obelisk_chains', 0, 0, 0, chainEntry, mats);
    const monolith = instantiateCachedPartPivot('obelisk_monolith', 0, 0, 0, monolithEntry, mats);
    group.add(chains, monolith);
    group.scale.setScalar(heightScale);
    group.userData.floatingMonolith = monolith;
    return markNonTerrainPropHierarchy(group, true);
  }

  if (propKind.startsWith('monumental_vault_crown_ring')) {
    const parts = propKind.split(':');
    const radiusM = Math.max(7, Number(parts[1]) || 14);
    const style = parts[2] || 'gothic_oculus';
    const segEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_vault_crown_seg:${style}:${theme.id}`,
      0.22,
      { x: -10 * 0.22, y: 0, z: -3 * 0.22 },
      () => {
        const vol = new MicroVoxelVolume(21, 14, 18);
        const stone = style === 'dragon_ribs' ? (theme.boneReliefHex || 0xe2dfd7) : theme.pillarHex;
        const trim = theme.trimMetal || 0xd4a843;
        const glow = theme.leyLineHex || theme.brazierFlameHex || 0x38bdf8;
        // Curved vault arch segment & keystone finial
        vol.box(1, 3, 2, 19, 7, 6, stone, MAT_MATTE);
        vol.box(0, 7, 1, 20, 9, 7, trim, MAT_METAL);
        for (let r = 0; r < 11; r++) {
          const ry = 4 + Math.round(Math.sin((r / 10) * Math.PI * 0.5) * 8);
          vol.box(8, ry, 5 + r, 12, Math.min(13, ry + 2), 6 + r, r > 8 ? glow : stone, r > 8 ? MAT_EMISSIVE : MAT_MATTE);
        }
        vol.sphere(10, 2, 4, 1.6, glow, MAT_EMISSIVE);
        return vol;
      }
    );
    const group = new THREE.Group();
    group.name = `monumental_vault_crown_ring_${style}`;
    // Place vault crown ribs around the North/West/Upper perimeter arc so overhead view stays crystal clear while reaching true ceilingHeight!
    const segCount = radiusM >= 26 ? 10 : 8;
    for (let i = 0; i < segCount; i++) {
      // Focus ribs across North-West-NorthEast-SouthWest heroic upper cathedral arc (-0.85*PI .. +0.35*PI) + high keystone ring
      const ang = (i / segCount) * Math.PI * 2;
      // Keep South-East lower camera-sightline quadrant lighter or high at full ceilingHeight
      const seg = instantiateCachedPartPivot(`vault_crown_seg_${i}`, 0, 0, 0, segEntry, mats);
      const scaleW = Math.max(1.0, (2 * Math.PI * radiusM) / (segCount * 4.4));
      seg.scale.set(scaleW, 1.0, 1.0);
      seg.position.set(Math.cos(ang) * radiusM, 0, Math.sin(ang) * radiusM);
      seg.rotation.y = -ang - Math.PI * 0.5;
      group.add(seg);
    }
    return markNonTerrainPropHierarchy(group, true);
  }

  if (propKind.startsWith('triumphal_boss_arch_gate')) {
    const tier = propKind.split(':')[1] || 'duelist';
    const gateSpecs = {
      duelist: { clearWidthM: 4.8, clearHeightM: 6.4, gVs: 0.10 },
      large_elite: { clearWidthM: 8.4, clearHeightM: 10.5, gVs: 0.16 },
      huge_behemoth: { clearWidthM: 11.2, clearHeightM: 13.5, gVs: 0.20 },
      colossal_titan: { clearWidthM: 13.6, clearHeightM: 15.8, gVs: 0.24 },
    };
    const gs = gateSpecs[tier] || gateSpecs.duelist;
    const gVs = gs.gVs;
    const halfClearV = Math.max(18, Math.round((gs.clearWidthM * 0.5) / gVs));
    const jambV = 8;
    const totalW = (halfClearV + jambV) * 2 + 1;
    const clearTopV = Math.max(36, Math.round(gs.clearHeightM / gVs));
    const totalH = clearTopV + 12;

    const frameEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `v14_triumphal_boss_frame:${tier}:${theme.id}`,
      gVs,
      { x: -Math.floor(totalW * 0.5) * gVs, y: 0, z: -6 * gVs },
      () => {
        const vol = new MicroVoxelVolume(totalW, totalH, 13);
        const stone = shadeHexColor(theme.pillarHex, 0.92);
        const bronze = 0x8c6239;
        const gold = theme.trimMetal || 0xd4a843;
        const gem = theme.brazierFlameHex || 0xf43f5e;
        const cx = Math.floor(totalW * 0.5);

        // Twin monumental Gothic triumphal piers
        vol.box(0, 0, 1, jambV + 1, clearTopV + 4, 11, stone, MAT_MATTE);
        vol.box(totalW - jambV - 2, 0, 1, totalW - 1, clearTopV + 4, 11, stone, MAT_MATTE);
        vol.box(2, 0, 0, jambV - 1, clearTopV + 2, 12, bronze, MAT_METAL);
        vol.box(totalW - jambV, 0, 0, totalW - 3, clearTopV + 2, 12, bronze, MAT_METAL);

        // Pointed Gothic triumphal archivolts & tympanum crown reaching clearHeightM + finial!
        const springY = Math.floor(clearTopV * 0.68);
        for (let vx = jambV; vx <= totalW - jambV - 1; vx++) {
          const nx = Math.abs(vx - cx) / Math.max(1, halfClearV);
          const archInnerY = Math.round(springY + (1 - nx * nx * 0.85) * (clearTopV - springY));
          vol.box(vx, archInnerY, 0, vx, Math.min(totalH - 3, archInnerY + 7), 12, nx < 0.1 ? gold : stone, nx < 0.1 ? MAT_METAL : MAT_MATTE);
          vol.box(vx, Math.min(totalH - 3, archInnerY + 2), 0, vx, Math.min(totalH - 3, archInnerY + 4), 12, bronze, MAT_METAL);
        }
        // Pinnacles & glowing keystone crest
        vol.cone(Math.floor(jambV * 0.5), 6, clearTopV + 4, totalH - 1, 4.0, 0.6, gold, MAT_METAL);
        vol.cone(totalW - 1 - Math.floor(jambV * 0.5), 6, clearTopV + 4, totalH - 1, 4.0, 0.6, gold, MAT_METAL);
        vol.cone(cx, 6, clearTopV + 5, totalH - 1, 5.2, 0.8, gold, MAT_METAL);
        vol.sphere(cx, clearTopV + 3, 12, 2.8, gem, MAT_EMISSIVE);
        return vol;
      }
    );

    const doorLeafH = Math.floor(clearTopV * 0.82);
    const leafEntry = (isLeft) =>
      getCachedVoxelPart(
        PROP_GEOMETRY_CACHE,
        `v14_triumphal_boss_leaf:${tier}:${isLeft ? 'L' : 'R'}:${theme.id}`,
        gVs,
        { x: isLeft ? 0 : -halfClearV * gVs, y: 0, z: -3 * gVs },
        () => {
          const vol = new MicroVoxelVolume(halfClearV + 1, doorLeafH, 7);
          const darkBronze = 0x3b2714;
          const midBronze = 0x7c5026;
          const gold = theme.trimMetal || 0xd4a843;
          vol.box(0, 0, 2, halfClearV, doorLeafH - 1, 4, darkBronze, MAT_METAL);
          vol.box(2, 2, 1, halfClearV - 2, doorLeafH - 3, 5, midBronze, MAT_METAL);
          vol.box(4, 5, 0, halfClearV - 4, Math.floor(doorLeafH * 0.44), 6, 0x5c3a1b, MAT_METAL);
          vol.box(4, Math.floor(doorLeafH * 0.52), 0, halfClearV - 4, doorLeafH - 5, 6, 0x5c3a1b, MAT_METAL);
          const midLeafX = Math.floor(halfClearV * 0.5);
          vol.box(midLeafX - 1, Math.floor(doorLeafH * 0.25), 6, midLeafX + 1, Math.floor(doorLeafH * 0.78), 6, gold, MAT_METAL);
          const ringX = isLeft ? halfClearV - 4 : 4;
          vol.sphere(ringX, Math.floor(doorLeafH * 0.46), 6, 2.2, 0xfde047, MAT_EMISSIVE);
          return vol;
        }
      );

    const group = new THREE.Group();
    group.name = `triumphal_boss_arch_gate_${tier}`;
    const frame = instantiateCachedPartPivot('triumphal_door_frame', 0, 0, 0, frameEntry, mats);
    const leftDoorPivot = instantiateCachedPartPivot('left_bronze_door', -halfClearV * gVs, 0, 0, leafEntry(true), mats);
    const rightDoorPivot = instantiateCachedPartPivot('right_bronze_door', halfClearV * gVs, 0, 0, leafEntry(false), mats);
    group.add(frame, leftDoorPivot, rightDoorPivot);
    group.userData.leftDoorPivot = leftDoorPivot;
    group.userData.rightDoorPivot = rightDoorPivot;
    group.userData.doorClearWidthM = gs.clearWidthM;
    group.userData.doorClearHeightM = gs.clearHeightM;
    group.userData.gateScaleTier = tier;
    return group;
  }

  return new THREE.Group();
}

function sampleAncientRunningBondFlagstone(vx, vz, sx, sz, theme, isCorridor = false) {
  // 1. Inlaid Arcane Mana-Conduit Ley-Line Border & Biome Floor Channels!
  if (!isCorridor && sx >= 24 && sz >= 24) {
    const onXBand = (vx === 6 || vx === sx - 7) && vz >= 6 && vz <= sz - 7;
    const onZBand = (vz === 6 || vz === sz - 7) && vx >= 6 && vx <= sx - 7;
    if (onXBand || onZBand) {
      const leyCol = theme.leyLineHex || theme.trimMetal;
      const leyMat = theme.leyLineEmissive ? MAT_EMISSIVE : MAT_METAL;
      return { color: leyCol, mat: leyMat };
    }

    // Dwarven Forge Abyss: Recessed flowing red-orange & molten-gold forge channels across basalt floor!
    if (theme.forgeMoltenGrooves && vx > 7 && vx < sx - 8 && vz > 7 && vz < sz - 8) {
      const midX = sx >> 1;
      const onForgeCross =
        (Math.abs(vx - midX) === 9 && vz >= 8 && vz <= sz - 9) ||
        ((vz % 16 === 0) && vx >= 8 && vx <= sx - 9 && Math.abs(vx - midX) >= 6);
      if (onForgeCross) {
        const isWhiteHotCore = ((vx + vz) % 3) === 0;
        return { color: isWhiteHotCore ? (theme.channelCoreHex || 0xfbbf24) : theme.channelFluidHex, mat: MAT_EMISSIVE };
      }
    }

    // Frost-Crystal Mirror Cavern: Glowing cyan aurora frost-rune lattice veins!
    if (theme.frostCrystalLattice && vx > 8 && vx < sx - 9 && vz > 8 && vz < sz - 9) {
      const midX = sx >> 1;
      const midZ = sz >> 1;
      const dx = Math.abs(vx - midX);
      const dz = Math.abs(vz - midZ);
      if (Math.abs(dx + dz - 12) === 0 || (dx === 8 && (vz % 4 !== 0))) {
        return { color: ((vx + vz) & 1) === 0 ? 0x67e8f9 : 0x38bdf8, mat: MAT_EMISSIVE };
      }
    }
  } else if (isCorridor && theme.leyLineEmissive) {
    // Subtle glowing mana-conduit guide thread along corridor curb margins
    if ((vx + vz) % 11 === 0 && (vx % 7 === 0 || vz % 7 === 0)) {
      return { color: theme.leyLineHex || theme.channelFluidHex, mat: MAT_EMISSIVE };
    }
  }

  // 2. Biome Corner Accents (Moss / Hoarfrost / Forge Slag / Crypt Lichen)
  if (!isCorridor) {
    const distWall = Math.min(vx, sx - 1 - vx, vz, sz - 1 - vz);
    const distCorner = Math.min(
      Math.hypot(vx, vz),
      Math.hypot(sx - 1 - vx, vz),
      Math.hypot(vx, sz - 1 - vz),
      Math.hypot(sx - 1 - vx, sz - 1 - vz)
    );
    const mossHash = hash2DInt(vx >> 1, vz >> 1, 409) % 100;
    if ((distCorner < 9.5 && mossHash < 48) || (distWall <= 4 && mossHash < 24)) {
      const accentCol = theme.cornerAccentHex || 0x2d4026;
      const accentMat = theme.id === 'frost_crystal_mirror_hall' && mossHash < 16 ? MAT_EMISSIVE : MAT_MATTE;
      return { color: accentCol, mat: accentMat };
    }
  }

  // 3. Staggered Running-Bond Ancient Ashlar Flagstones with Dark Mortar Grooves & Cracked Weathering!
  const courseH = 3; // 0.75m stone course depth
  const courseIdx = Math.floor(vz / courseH);
  const localZ = ((vz % courseH) + courseH) % courseH;
  const brickLen = (courseIdx % 3 === 0) ? 6 : 5; // 1.25m ~ 1.50m stone slab width
  const stagger = (courseIdx & 1) * 3 + ((courseIdx * 7) % brickLen);
  const shiftedX = vx + stagger;
  const slabIdx = Math.floor(shiftedX / brickLen);
  const localX = ((shiftedX % brickLen) + brickLen) % brickLen;

  const mortarHex = shadeHexColor(theme.floorB, 0.54);
  if (localZ === 0 || localX === 0) {
    return { color: mortarHex, mat: MAT_MATTE };
  }

  const slabHash = hash2DInt(slabIdx, courseIdx, 733);
  // Localized weathered fracture crack across occasional ancient flagstones
  if ((slabHash % 19) === 0 && localX === localZ + 1) {
    return { color: shadeHexColor(mortarHex, 1.12), mat: MAT_MATTE };
  }

  const tonePick = slabHash % 5;
  let stoneHex = theme.floorA;
  if (tonePick === 0) stoneHex = theme.floorA;
  else if (tonePick === 1) stoneHex = theme.floorB;
  else if (tonePick === 2) stoneHex = mixHexColor(theme.floorA, theme.floorB, 0.5);
  else if (tonePick === 3) stoneHex = shadeHexColor(theme.floorA, 1.09);
  else stoneHex = shadeHexColor(theme.floorB, 0.91);

  return { color: stoneHex, mat: MAT_MATTE };
}

function sampleGothicAshlarWallBlock(vx, vy, vz, theme) {
  const courseIdx = vy >> 1;
  const isHorizontalMortar = (vy & 1) === 0 && ((vx + vz + courseIdx) % 7 === 0);
  const stagger = (courseIdx & 1) * 3;
  const u = vx + vz + stagger;
  const isVerticalJoint = (u % 6) === 0;
  if (isVerticalJoint || isHorizontalMortar) {
    return shadeHexColor(theme.wallAlt, 0.62);
  }
  const blockHash = hash2DInt(Math.floor(u / 6), courseIdx, 521) % 4;
  if (blockHash === 0) return theme.wallMain;
  if (blockHash === 1) return theme.wallAlt;
  if (blockHash === 2) return shadeHexColor(theme.wallMain, 1.07);
  return mixHexColor(theme.wallMain, theme.wallAlt, 0.5);
}

/* ============================================================================
 * 7. Open-World 12 Procedural Labyrinth Entrance Gates
 *    (`WORLD_LABYRINTH_ENTRANCES` & `buildLabyrinthEntranceGate3D`)
 * ========================================================================== */

export const WORLD_LABYRINTH_ENTRANCES = Object.freeze([
  // 1. MANDATORY SPAWN-ZONE STARTER GATE: Stone-Mill Waterfall Gorge North Cliff Ancient Archway (x: -16.5, z: -15.5)
  Object.freeze({
    id: 'gate_mill_gorge_starter_rift',
    entranceArchetypeId: 'ancient_imperial_ruined_spire_gate',
    hostileFactionId: 'ironjaw_orc_marauders',
    preferredTopologyId: 'citadel_courtyard_wing',
    nameZh: '水车峡谷深井古石门',
    nameEn: 'Mill-Gorge North Cliff Deepwell Stone Gate',
    regionId: 'anchor_mill_gorge',
    worldPos: Object.freeze({ x: -16.5, y: 8.5, z: -15.5 }),
    yaw: 0.35,
    sizeTier: 'small',
    difficultyRank: 'E',
    themeId: 'mossy_ancient_stone',
    totalFloors: 3,
    featuredBossId: 'boss_bellback',
    deepwellBossSequence: DEEPWELL_ECOLOGICAL_BOSS_IDS,
    isStarterSpawnGate: true,
    lore: '嵌于碎石水车峡谷北侧岩壁古拱门内的深井入口，直通旧钟楼回廊、盐水暗河与断桥裂谷三层生态领主巢穴！',
  }),
  // 2. Broken-Span Goblin Outpost
  Object.freeze({
    id: 'gate_goblin_outpost_warren',
    entranceArchetypeId: 'orcish_ironclad_mine_pithead_gate',
    hostileFactionId: 'ironjaw_orc_marauders',
    preferredTopologyId: 'branching_cavernous_vein',
    nameZh: '断桥地精哨卡·暗影洞窟迷宫门',
    nameEn: 'Broken-Span Goblin Shadow Labyrinth Gate',
    regionId: 'anchor_goblin_watch',
    worldPos: Object.freeze({ x: -108.0, y: 6.0, z: -84.0 }),
    yaw: 0.78,
    sizeTier: 'small',
    difficultyRank: 'E',
    themeId: 'ironjaw_bloodslag_quarry_pit',
    totalFloors: 2,
    featuredBossId: 'boss_sm_shadow_kobold_fang',
    isStarterSpawnGate: false,
    lore: '地精哨卡崖底树根掩映的裂隙拱门，通往潜伏着暗影刺客王的前哨迷宫。',
  }),
  // 3. Emerald Druid Grove
  Object.freeze({
    id: 'gate_emerald_grove_root_sanctum',
    entranceArchetypeId: 'ancient_imperial_ruined_spire_gate',
    hostileFactionId: 'sunken_bell_undead_choir',
    preferredTopologyId: 'branching_cavernous_vein',
    nameZh: '翠林德鲁伊圣环·古橡根脉迷宫门',
    nameEn: 'Emerald Grove Root-Sanctum Gate',
    regionId: 'settlement_emerald_grove',
    worldPos: Object.freeze({ x: 242.0, y: 6.5, z: 44.0 }),
    yaw: -1.1,
    sizeTier: 'small',
    difficultyRank: 'C',
    themeId: 'mossy_ancient_stone',
    totalFloors: 2,
    featuredBossId: 'boss_sm_myconid_plague_lord',
    isStarterSpawnGate: false,
    lore: '古橡树盘根错节的苔石裂隙门，深处弥漫着剧毒紫晶孢子。',
  }),
  // 4. Myconid Bioluminescent Grotto
  Object.freeze({
    id: 'gate_myconid_spore_catacomb',
    entranceArchetypeId: 'coastal_sea_cave_corsair_skull_gate',
    hostileFactionId: 'corsair_blackwake_armada',
    preferredTopologyId: 'branching_cavernous_vein',
    nameZh: '幽暗蕈人洞窟·紫晶魔蝎深脉门',
    nameEn: 'Myconid Grotto Amethyst Catacomb Gate',
    regionId: 'settlement_myconid_grotto',
    worldPos: Object.freeze({ x: -66.0, y: 3.0, z: 236.0 }),
    yaw: 2.1,
    sizeTier: 'medium',
    difficultyRank: 'C',
    themeId: 'sunken_bell_aqueduct',
    totalFloors: 3,
    featuredBossId: 'boss_md_crystal_scorpion_king',
    isStarterSpawnGate: false,
    lore: '荧光孢子河畔的古老石门，连通着紫晶魔蝎领主盘踞的地下暗渠。',
  }),
  // 5. Sunken Bell Abbey
  Object.freeze({
    id: 'gate_sunken_abbey_bell_vault',
    entranceArchetypeId: 'sunken_bell_mausoleum_crypt_stair',
    hostileFactionId: 'sunken_bell_undead_choir',
    preferredTopologyId: 'cathedral_processional',
    nameZh: '沉钟修道院·水下暗渠冥府门',
    nameEn: 'Sunken-Bell Abbey Submerged Aqueduct Gate',
    regionId: 'anchor_sunken_abbey',
    worldPos: Object.freeze({ x: -158.0, y: 4.0, z: 118.0 }),
    yaw: 0.45,
    sizeTier: 'medium',
    difficultyRank: 'C',
    themeId: 'undead_sunken_bell_ossuary',
    totalFloors: 3,
    featuredBossId: 'boss_md_headless_dullahan',
    isStarterSpawnGate: false,
    lore: '半沉河湾的青铜钟楼暗门，无头骑士杜拉汉的幽蓝鬼火在回廊尽头摇曳。',
  }),
  // 6. Crowncrag Walled High Town
  Object.freeze({
    id: 'gate_high_town_undercity',
    entranceArchetypeId: 'sunken_bell_mausoleum_crypt_stair',
    hostileFactionId: 'sunken_bell_undead_choir',
    preferredTopologyId: 'citadel_courtyard_wing',
    nameZh: '鸦冠设防边城·血族地下决斗回廊门',
    nameEn: 'Crowncrag Undercity Crimson Cloister Gate',
    regionId: 'anchor_high_town',
    worldPos: Object.freeze({ x: 186.0, y: 7.5, z: -92.0 }),
    yaw: -1.57,
    sizeTier: 'medium',
    difficultyRank: 'A',
    themeId: 'obsidian_cinder_sanctum',
    totalFloors: 3,
    featuredBossId: 'boss_sm_crimson_vampire_duelist',
    isStarterSpawnGate: false,
    lore: '礼拜堂后巷尘封的哥特石拱门，通向血族伯爵与巫妖魔导师的秘仪回廊。',
  }),
  // 7. Blackwake Smuggler Cove
  Object.freeze({
    id: 'gate_blackwake_abyssal_siphon',
    entranceArchetypeId: 'coastal_sea_cave_corsair_skull_gate',
    hostileFactionId: 'corsair_blackwake_armada',
    preferredTopologyId: 'branching_cavernous_vein',
    nameZh: '黑帆海盗水洞·深渊触须暗渠门',
    nameEn: 'Blackwake Cove Abyssal Siphon Gate',
    regionId: 'dungeon_blackwake_cove',
    worldPos: Object.freeze({ x: -278.0, y: 6.0, z: 146.0 }),
    yaw: 1.2,
    sizeTier: 'medium',
    difficultyRank: 'A',
    themeId: 'corsair_reef_sea_cavern',
    totalFloors: 4,
    featuredBossId: 'boss_lg_abyssal_elder_brain',
    isStarterSpawnGate: false,
    lore: `海盗秘库礁石深处的漩涡裂隙门，深渊${resolveTerm('creature.dreammoth')}的磷光低语自暗渠回荡。`,
  }),
  // 8. Copper-Anvil Dwarven Hold
  Object.freeze({
    id: 'gate_copperanvil_deep_furnace',
    entranceArchetypeId: 'volcanic_obsidian_dragon_maw_gate',
    hostileFactionId: 'cinder_obsidian_cult',
    preferredTopologyId: 'spiral_descent_chasm',
    nameZh: '铜砧矮人矿城·熔岩锻炉泰坦迷宫门',
    nameEn: 'Copper-Anvil Molten Forge Labyrinth Gate',
    regionId: 'settlement_copperanvil_hold',
    worldPos: Object.freeze({ x: -218.0, y: 9.0, z: -194.0 }),
    yaw: 0.9,
    sizeTier: 'large',
    difficultyRank: 'A',
    themeId: 'volcanic_obsidian_crucible_abyss',
    totalFloors: 4,
    featuredBossId: 'boss_lg_magma_colossus_titan',
    isStarterSpawnGate: false,
    lore: '矮人深炉底层的玄武岩赤铜巨门，通往岩浆奔涌的熔核泰坦锻炉大迷宫。',
  }),
  // 9. Silverwatch Faction Keep
  Object.freeze({
    id: 'gate_silverwatch_trial_keep',
    entranceArchetypeId: 'ancient_imperial_ruined_spire_gate',
    hostileFactionId: 'ironjaw_orc_marauders',
    preferredTopologyId: 'citadel_courtyard_wing',
    nameZh: '白银守望军塞·六臂剑圣试炼回廊门',
    nameEn: 'Silverwatch Keep Sword-Saint Trial Gate',
    regionId: 'anchor_faction_keep',
    worldPos: Object.freeze({ x: 164.0, y: 8.0, z: 152.0 }),
    yaw: 3.14,
    sizeTier: 'large',
    difficultyRank: 'S',
    themeId: 'starlight_floating_cloister',
    totalFloors: 5,
    featuredBossId: 'boss_md_six_armed_guardian',
    isStarterSpawnGate: false,
    lore: '白银骑士团校场北侧的黄金试炼门，由发条剑姬与六臂青铜剑圣构装体层层把守。',
  }),
  // 10. Frostridge Glacial Crag
  Object.freeze({
    id: 'gate_frostridge_mirror_glacier',
    entranceArchetypeId: 'glacial_runic_monolith_portal',
    hostileFactionId: 'frostbone_behemoth_horde',
    preferredTopologyId: 'spiral_descent_chasm',
    nameZh: '霜脊冰封绝壁·霜晶镜面巨龙迷宫门',
    nameEn: 'Frostridge Mirror-Glacier Wyrm Gate',
    regionId: 'dungeon_frostridge_crag',
    worldPos: Object.freeze({ x: 176.0, y: 10.5, z: -286.0 }),
    yaw: 0.25,
    sizeTier: 'large',
    difficultyRank: 'S',
    themeId: 'frostbone_glacial_behemoth_lair',
    totalFloors: 5,
    featuredBossId: 'boss_lg_frostcrown_wyrm',
    isStarterSpawnGate: false,
    lore: '永冻冰川裂谷中的镜面霜晶拱门，极寒冰晶巨龙维尔戈斯蛰伏于最深王座。',
  }),
  // 11. Starfall High-Cliff Observatory
  Object.freeze({
    id: 'gate_starfall_floating_aincrad',
    entranceArchetypeId: 'glacial_runic_monolith_portal',
    hostileFactionId: 'cinder_obsidian_cult',
    preferredTopologyId: 'cathedral_processional',
    nameZh: '星陨高崖浮空圣殿门',
    nameEn: 'Starfall Floating Sanctum Cloister Gate',
    regionId: 'settlement_starfall_observatory',
    worldPos: Object.freeze({ x: 264.0, y: 11.5, z: -196.0 }),
    yaw: -2.2,
    sizeTier: 'grand_aincrad',
    difficultyRank: 'S',
    themeId: 'starlight_floating_cloister',
    totalFloors: 8,
    featuredBossId: 'boss_lg_seraphim_arbiter',
    isStarterSpawnGate: false,
    lore: '悬浮于星陨悬崖云海之畔的星辉阶层巨门，六翼黄金审判构装体在此镇守高殿。',
  }),
  // 12. Cinder-Crown Abyssal Cathedral
  Object.freeze({
    id: 'gate_abyss_cinder_aincrad_citadel',
    entranceArchetypeId: 'volcanic_obsidian_dragon_maw_gate',
    hostileFactionId: 'cinder_obsidian_cult',
    preferredTopologyId: 'spiral_descent_chasm',
    nameZh: '裂冠圣堂深井王座门',
    nameEn: 'Abyssal Sanctum Deepwell Citadel Gate',
    regionId: 'anchor_abyss_cathedral',
    worldPos: Object.freeze({ x: -18.0, y: 11.5, z: -306.0 }),
    yaw: 0.0,
    sizeTier: 'grand_aincrad',
    difficultyRank: 'SS',
    themeId: 'obsidian_cinder_sanctum',
    totalFloors: 10,
    featuredBossId: 'boss_ridge_crab',
    deepwellBossSequence: DEEPWELL_ECOLOGICAL_BOSS_IDS,
    isStarterSpawnGate: false,
    lore: '通往深井最底层的黑曜石裂谷巨门，玻璃鳐与负碑搬山蟹等深层古老生态霸主盘踞于暗河与断桥之下！',
  }),
]);

export const WORLD_LABYRINTH_ENTRANCES_BY_ID = Object.freeze(
  WORLD_LABYRINTH_ENTRANCES.reduce((acc, g) => {
    acc[g.id] = g;
    return acc;
  }, {})
);

const GATE_FLOOR1_BOSS_ROSTER = Object.freeze({
  gate_mill_gorge_starter_rift: Object.freeze({
    floorBossId: 'boss_bellback',
    miniBossId: 'boss_sm_shadow_kobold_fang',
  }),
  gate_goblin_outpost_warren: Object.freeze({
    floorBossId: 'boss_sm_shadow_kobold_fang',
    miniBossId: 'boss_sm_frost_goblin_king',
  }),
  gate_emerald_grove_root_sanctum: Object.freeze({
    floorBossId: 'boss_sm_myconid_plague_lord',
    miniBossId: 'boss_sm_shadow_kobold_fang',
  }),
  gate_myconid_spore_catacomb: Object.freeze({
    floorBossId: 'boss_md_crystal_scorpion_king',
    miniBossId: 'boss_sm_myconid_plague_lord',
  }),
  gate_sunken_abbey_bell_vault: Object.freeze({
    floorBossId: 'boss_sm_lich_archmage',
    miniBossId: 'boss_md_headless_dullahan',
  }),
  gate_high_town_undercity: Object.freeze({
    floorBossId: 'boss_sm_crimson_vampire_duelist',
    miniBossId: 'boss_sm_lich_archmage',
  }),
  gate_blackwake_abyssal_siphon: Object.freeze({
    floorBossId: 'boss_lg_abyssal_elder_brain',
    miniBossId: 'boss_sm_lich_archmage',
  }),
  gate_copperanvil_deep_furnace: Object.freeze({
    floorBossId: 'boss_md_twin_headed_ogre',
    miniBossId: 'boss_sm_clockwork_valkyrie',
  }),
  gate_silverwatch_trial_keep: Object.freeze({
    floorBossId: 'boss_md_six_armed_guardian',
    miniBossId: 'boss_sm_clockwork_valkyrie',
  }),
  gate_frostridge_mirror_glacier: Object.freeze({
    floorBossId: 'boss_lg_frostcrown_wyrm',
    miniBossId: 'boss_sm_frost_goblin_king',
  }),
  gate_starfall_floating_aincrad: Object.freeze({
    floorBossId: 'boss_lg_seraphim_arbiter',
    miniBossId: 'boss_md_harpy_storm_queen',
  }),
  gate_abyss_cinder_aincrad_citadel: Object.freeze({
    floorBossId: 'boss_bellback',
    miniBossId: 'boss_sm_lich_archmage',
  }),
});

const RANK_PORTAL_HEX = Object.freeze({
  E: 0x38bdf8,
  C: 0x22c55e,
  A: 0xa855f7,
  S: 0xf59e0b,
  SS: 0xf43f5e,
});

/* ============================================================================
 * 7A. Polymorphic 3D Micro-Voxel Overworld Labyrinth Entrance Monument Hierarchy
 *     (OverworldDungeonEntranceArchetypeBase + 6 Causal Landform/Faction Subclasses
 *      with -1.6m Leveling Foundation Skirt & Corrupted/Mossy Transition Plinth)
 * ========================================================================== */

export const OVERWORLD_ENTRANCE_VOXEL_SIZE = 0.16;
export const OVERWORLD_ENTRANCE_FOUNDATION_SKIRT_DEPTH_M = 2.24;
export const OVERWORLD_ENTRANCE_FOUNDATION_BASE_Y = -OVERWORLD_ENTRANCE_FOUNDATION_SKIRT_DEPTH_M;
const ENTRANCE_GROUND_Y_VOXEL = 14; // 14 * 0.16m = 2.24m exact deep skirt below y = 0.0m!
const ENTRANCE_EXTRA_GY_SHIFT = ENTRANCE_GROUND_Y_VOXEL - 10;
const ENTRANCE_APRON_EXTRA_VOX = 28; // +4.48m multi-tone outward transition apron span

export class OverworldDungeonEntranceArchetypeBase {
  constructor(config = {}) {
    this.id = String(config.id || 'ancient_imperial_ruined_spire_gate');
    this.archetypeId = this.id;
    this.className = String(config.className || this.constructor.name);
    this.nameZh = String(config.nameZh || this.className);
    this.nameEn = String(config.nameEn || this.className);
    this.causalLandforms = Object.freeze([...(config.causalLandforms || [])]);
    this.causalFactionIds = Object.freeze([...(config.causalFactionIds || [])]);
    this.causalThemeIds = Object.freeze([...(config.causalThemeIds || [])]);
    this.voxelSizeM = OVERWORLD_ENTRANCE_VOXEL_SIZE;
    this.foundationSkirtDepthM = OVERWORLD_ENTRANCE_FOUNDATION_SKIRT_DEPTH_M;
    this.groundYIdx = ENTRANCE_GROUND_Y_VOXEL;

    this.gridDims = Object.freeze({
      sx: (Number(config.sx) || 82) + ENTRANCE_APRON_EXTRA_VOX,
      sy: (Number(config.sy) || 86) + ENTRANCE_EXTRA_GY_SHIFT,
      sz: (Number(config.sz) || 66) + ENTRANCE_APRON_EXTRA_VOX,
    });
    this.nominalSpanXM = Number((this.gridDims.sx * this.voxelSizeM).toFixed(2));
    this.nominalSpanZM = Number((this.gridDims.sz * this.voxelSizeM).toFixed(2));
    this.nominalHeightAboveGroundM = Number(((this.gridDims.sy - this.groundYIdx) * this.voxelSizeM).toFixed(2));
    this.defaultPortalHex = Number(config.defaultPortalHex ?? 0x6ea8c2);
    this.defaultLightHex = Number(config.defaultLightHex ?? this.defaultPortalHex);
    this.portalCenterVoxel = Object.freeze({
      y: Number(config.portalCenterVoxelY ?? 28) + ENTRANCE_EXTRA_GY_SHIFT,
      z: Number(config.portalCenterVoxelZ ?? 0),
      rx: Number(config.portalRadiusVoxX ?? 9),
      ry: Number(config.portalRadiusVoxY ?? 14),
    });
    this.transitionStyle = String(config.transitionStyle || 'mossy_ruin_plinth');
    this.loreZh = String(config.loreZh || '');
  }

  /**
   * Sculpts the mandatory -1.60m (y = 0..10) battered rock/masonry leveling skirt
   * and organic irregular multi-lobed corrupted / mossy transition plinth (y = 0..13),
   * plus stepped front (+Z) approach stairs so sloped terrain placement never floats.
   */
  _sculptFoundationSkirtAndTransitionPlinth(vol, palette, seedInt = 1337) {
    const { sx, sz } = this.gridDims;
    const cx = (sx - 1) * 0.5;
    const cz = (sz - 1) * 0.5;
    const gY = this.groundYIdx; // y = 10 -> localY = 0.00m; y = 0 -> localY = -1.60m

    const coreHalfX = Math.floor(sx * 0.31);
    const coreHalfZ = Math.floor(sz * 0.30);

    // 1. Core battered -1.60m leveling skirt (y = 0..gY) strictly anchored at y = 0 (-1.60m)
    vol.box(
      Math.floor(cx - coreHalfX),
      0,
      Math.floor(cz - coreHalfZ),
      Math.ceil(cx + coreHalfX),
      gY,
      Math.ceil(cz + coreHalfZ),
      (x, y, z) => {
        const h = hash2DInt(x + y * 7, z - y * 5, seedInt) & 3;
        if (y < 4) return shadeHexColor(palette.skirtDark, h === 0 ? 0.86 : 0.96);
        return h === 1 ? palette.skirtMid : shadeHexColor(palette.skirtDark, 1.06);
      },
      MAT_MATTE
    );

    // 2. Organic multi-harmonic Corrupted / Mossy Stone Transition Plinth Apron ringing 360 deg
    const maxRx = sx * 0.47;
    const maxRz = sz * 0.46;
    const ph1 = (seedInt % 360) * 0.01745;
    const ph2 = ((seedInt >>> 4) % 360) * 0.01745;

    for (let z = 1; z < sz - 1; z++) {
      const ndz = (z - cz) / maxRz;
      for (let x = 1; x < sx - 1; x++) {
        const ndx = (x - cx) / maxRx;
        const normR = Math.hypot(ndx, ndz);
        if (normR > 1.02) continue;

        const theta = Math.atan2(ndz, ndx);
        const lobe =
          0.78 +
          0.11 * Math.sin(theta * 3.0 + ph1) +
          0.07 * Math.cos(theta * 5.0 - ph2) +
          0.05 * Math.sin(theta * 7.0 + ph1 * 0.7);
        if (normR > lobe) continue;

        const edgeT = Math.min(1.0, normR / Math.max(0.25, lobe));
        const hNoise = hash2DInt(x, z, seedInt);
        const topVoxY = edgeT < 0.52
          ? gY + 2 + (hNoise % 2)
          : (edgeT < 0.78 ? gY + 1 : gY - (hNoise % 2));
        const botVoxY = 0; // Full -2.24m deep retaining skirt across entire outer transition apron!

        for (let y = botVoxY; y <= topVoxY; y++) {
          const toneSel = (hNoise + y) & 3;
          let col =
            toneSel === 0
              ? palette.apronPrimary
              : toneSel === 1
                ? palette.apronSecondary
                : toneSel === 2
                  ? (palette.stepStoneA || palette.skirtMid)
                  : palette.skirtMid;
          let mat = MAT_MATTE;
          if (y === topVoxY) {
            if (palette.veinEmissive && (hNoise % 37 === 0) && edgeT > 0.32 && edgeT < 0.82) {
              col = palette.veinEmissive;
              mat = MAT_EMISSIVE;
            } else if (palette.accentSurface && (hNoise % 7 === 0)) {
              col = palette.accentSurface;
            }
          }
          vol.set(x, y, z, col, mat);
        }
      }
    }

    // 3. Stepped front (+Z) monumental threshold approach stairs (y = gY..gY+4)
    const stairHalfW = Math.max(8, Math.floor(sx * 0.14));
    const stairStartZ = Math.floor(cz + coreHalfZ - 2);
    for (let step = 0; step < 4; step++) {
      const sy = gY + 1 + step;
      const z0 = Math.floor(cz - 2);
      const z1 = Math.min(sz - 3, stairStartZ + (3 - step) * 2);
      vol.box(
        Math.floor(cx - stairHalfW),
        gY,
        z0,
        Math.ceil(cx + stairHalfW),
        sy,
        z1,
        (x, _y, z) => ((hash2DInt(x, z, seedInt + 91) & 1) === 0 ? palette.stepStoneA : palette.stepStoneB),
        MAT_MATTE
      );
    }
  }

  _sculptMonumentVolume(_vol, _ctx) {
    throw new Error(`[OverworldDungeonEntranceArchetypeBase] ${this.className} must implement _sculptMonumentVolume(vol, ctx)`);
  }

  _attachDynamicSubParts(_root, _ctx) {
    // Subclasses may attach swaying lanterns, tolling bronze bells, ember plumes, or floating crests
  }

  _buildRiftVortexPivot(mats, portalHex, seedKey) {
    const vs = this.voxelSizeM;
    const rx = this.portalCenterVoxel.rx;
    const ry = this.portalCenterVoxel.ry;
    const vw = rx * 2 + 2;
    const vh = ry * 2 + 2;

    const vortexEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `overworld_monument_vortex_v3:${this.id}:${portalHex.toString(16)}:${seedKey}`,
      vs,
      { x: -Math.floor(vw * 0.5) * vs, y: -Math.floor(vh * 0.5) * vs, z: -vs },
      () => {
        const vol = new MicroVoxelVolume(vw, vh, 3);
        const coreCol = mixHexColor(portalHex, 0xffffff, 0.68);
        const midCol = portalHex;
        const rimCol = shadeHexColor(portalHex, 0.58);
        for (let y = 0; y < vh; y++) {
          for (let x = 0; x < vw; x++) {
            const dx = (x - (vw - 1) * 0.5) / Math.max(1, rx);
            const dy = (y - (vh - 1) * 0.5) / Math.max(1, ry);
            // Pointed-arch / organic elliptic rift aperture
            const archPinch = dy > 0 ? Math.abs(dx) * (1.0 + dy * 0.36) : Math.abs(dx);
            const r = Math.hypot(archPinch, dy);
            if (r <= 0.98) {
              const swirl = Math.sin(r * 9.0 - Math.atan2(dy, dx) * 2.0);
              const col = r < 0.30 ? coreCol : (r < 0.72 || swirl > 0.25 ? midCol : rimCol);
              vol.set(x, y, 1, col, MAT_EMISSIVE);
            }
          }
        }
        return vol;
      }
    );

    return instantiateCachedPartPivot(
      'rift_vortex_core',
      0,
      (this.portalCenterVoxel.y - this.groundYIdx) * vs,
      this.portalCenterVoxel.z * vs,
      vortexEntry,
      mats
    );
  }

  buildMonument3D(gateConfig = {}, materials = null) {
    const mats = getSharedLabyrinthMaterials(materials);
    const vs = this.voxelSizeM;
    const rank = String(gateConfig.difficultyRank || 'C');
    const portalHex = Number(gateConfig.portalHex || RANK_PORTAL_HEX[rank] || this.defaultPortalHex);
    const themeId = String(gateConfig.themeId || this.causalThemeIds[0] || 'mossy_ancient_stone');
    const gateTheme = LABYRINTH_ARCHITECTURAL_THEMES[themeId] || LABYRINTH_ARCHITECTURAL_THEMES.mossy_ancient_stone;
    const variantKey = String(gateConfig.variantKey || `${themeId}:${rank}`);
    const seedInt = hash2DInt(this.id.length * 37, rank.charCodeAt(0) * 19, 20261212);

    const { sx, sy, sz } = this.gridDims;
    const originOffset = {
      x: -Math.floor(sx * 0.5) * vs,
      y: -this.groundYIdx * vs, // Exact -1.60m grounding skirt base!
      z: -Math.floor(sz * 0.5) * vs,
    };

    const monumentEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      `overworld_monument_v4:${this.id}:${variantKey}`,
      vs,
      originOffset,
      () => {
        const vol = new MicroVoxelVolume(sx, sy, sz);
        this._sculptMonumentVolume(vol, {
          sx,
          sy,
          sz,
          gY: this.groundYIdx,
          cx: (sx - 1) * 0.5,
          cz: (sz - 1) * 0.5,
          portalHex,
          gateTheme,
          seedInt,
        });
        return vol;
      }
    );

    const root = new THREE.Group();
    const gateId = String(gateConfig.id || this.id);
    root.name = `LabyrinthEntranceGate_${gateId}`;

    const wp = gateConfig.worldPos || { x: Number(gateConfig.x) || 0, y: Number(gateConfig.y) || 0, z: Number(gateConfig.z) || 0 };
    root.position.set(Number(wp.x) || 0, Number(wp.y) || 0, Number(wp.z) || 0);
    root.rotation.y = Number(gateConfig.yaw ?? gateConfig.yawRad ?? 0);

    const monumentBody = instantiateCachedPartPivot('entrance_monument_body', 0, 0, 0, monumentEntry, mats);
    const riftVortex = this._buildRiftVortexPivot(mats, portalHex, rank);
    root.add(monumentBody, riftVortex);

    const animAnchors = [];
    const pointLights = [];

    this._attachDynamicSubParts(root, {
      mats,
      vs,
      portalHex,
      gateTheme,
      animAnchors,
      pointLights,
      enableLights: gateConfig.enableLights !== false,
    });

    if (gateConfig.enableLights !== false) {
      const throatLight = new THREE.PointLight(
        new THREE.Color(this.defaultLightHex || portalHex),
        1.85,
        12.0,
        2.0
      );
      throatLight.position.set(0, (this.portalCenterVoxel.y - this.groundYIdx) * vs, (this.portalCenterVoxel.z + 4) * vs);
      throatLight.castShadow = false;
      throatLight.name = 'entrance_portal_short_light';
      root.add(throatLight);
      pointLights.push(throatLight);
      animAnchors.push({
        kind: 'portal_light_pulse',
        light: throatLight,
        baseIntensity: 1.85,
        phase: 0.4,
      });
    }

    root.updateMatrixWorld(true);

    root.userData = {
      ...root.userData,
      entranceId: gateId,
      entranceSpec: gateConfig,
      entranceArchetypeId: this.archetypeId,
      entranceClassName: this.className,
      nameZh: this.nameZh,
      nameEn: this.nameEn,
      transitionStyle: this.transitionStyle,
      foundationSkirtDepthM: this.foundationSkirtDepthM,
      foundationBaseY: OVERWORLD_ENTRANCE_FOUNDATION_BASE_Y,
      nominalSpanXM: this.nominalSpanXM,
      nominalSpanZM: this.nominalSpanZM,
      nominalHeightAboveGroundM: this.nominalHeightAboveGroundM,
      riftVortex,
      monumentBody,
      animAnchors,
      pointLights,
    };

    return root;
  }
}

/**
 * 1) VolcanicObsidianDragonMawGate
 * 活火山/烬冠领地：喷吐暗红余烬的黑曜巨龙颚骨熔岩深渊入口
 */
export class VolcanicObsidianDragonMawGate extends OverworldDungeonEntranceArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'volcanic_obsidian_dragon_maw_gate',
      className: 'VolcanicObsidianDragonMawGate',
      nameZh: '黑曜巨龙颚骨熔岩深渊迷宫巨门',
      nameEn: 'Volcanic Obsidian Dragon-Maw Abyssal Gate',
      causalLandforms: ['volcano', 'caldera', 'basalt_wastes', 'abyssal_crag'],
      causalFactionIds: ['cinder_obsidian_cult', 'cinder_crown_cult', 'cinder_crown_cabal'],
      causalThemeIds: ['volcanic_obsidian_crucible_abyss', 'obsidian_cinder_sanctum'],
      sx: 86,
      sy: 86,
      sz: 68,
      portalCenterVoxelY: 28,
      portalCenterVoxelZ: 0,
      portalRadiusVoxX: 10,
      portalRadiusVoxY: 14,
      defaultPortalHex: 0xff3b18,
      defaultLightHex: 0xff3814,
      transitionStyle: 'scorched_obsidian_magma_apron',
      loreZh: '由远古黑曜巨龙骸骨与撕裂玄武岩熔铸的深渊巨口，上下交错的巨龙獠牙间翻涌暗红余烬与岩浆火脉。',
      ...config,
    });
  }

  _sculptMonumentVolume(vol, ctx) {
    const { cx, cz, gY, seedInt } = ctx;
    this._sculptFoundationSkirtAndTransitionPlinth(vol, {
      skirtDark: 0x161419,
      skirtMid: 0x231d21,
      apronPrimary: 0x1e1716,
      apronSecondary: 0x2c211f,
      accentSurface: 0x121217,
      veinEmissive: 0xff3b14,
      stepStoneA: 0x211f26,
      stepStoneB: 0x18161c,
    }, seedInt);

    // Basalt volcanic cliff crag backing & molten throat chamber
    vol.box(cx - 24, gY + 1, cz - 20, cx + 24, gY + 46, cz - 4, (x, y, z) => {
      const h = hash2DInt(x + y, z, seedInt + 7) & 3;
      return h === 0 ? 0x14141a : (h === 1 ? 0x1d1b22 : 0x272126);
    }, MAT_MATTE);
    // Carve gaping abyssal dragon-throat tunnel
    vol.box(cx - 11, gY + 4, cz - 14, cx + 11, gY + 34, cz + 4, 0);

    // Glowing magma rivers flowing along either side of the lower jaw threshold
    vol.box(cx - 15, gY + 3, cz - 6, cx - 12, gY + 4, cz + 14, 0xff3310, MAT_EMISSIVE);
    vol.box(cx + 12, gY + 3, cz - 6, cx + 15, gY + 4, cz + 14, 0xff3310, MAT_EMISSIVE);

    // Sculpted Lower Dragon Mandible Jawbones & Upward Curved Fangs
    for (const side of [-1, 1]) {
      sculptBezierHorn3D(
        vol,
        [cx + side * 20, gY + 6, cz - 4],
        [cx + side * 17, gY + 4, cz + 8],
        [cx + side * 10, gY + 7, cz + 14],
        4.2,
        2.4,
        0x1c1b22,
        0x2e2a30,
        MAT_MATTE,
        4
      );
      for (let f = 0; f < 3; f++) {
        const fx = cx + side * (10 + f * 3.8);
        const fz = cz + 12 - f * 3.2;
        sculptBezierHorn3D(
          vol,
          [fx, gY + 5, fz],
          [fx - side * 0.8, gY + 11, fz + 1.2],
          [fx - side * 1.4, gY + 16 + (2 - f) * 2, fz + 0.4],
          1.9 - f * 0.2,
          0.55,
          0x463d3a,
          0xd8ccb8,
          MAT_MATTE,
          0
        );
      }
    }

    // Colossal Upper Obsidian Dragon Cranium, Snout Ridge, Burning Eye Sockets & Swept Horns
    sculptTaperedCapsule(vol, cx - 16, gY + 38, cz - 4, cx + 16, gY + 38, cz - 4, 7.5, 7.5, 0x191820, MAT_MATTE);
    sculptTaperedCapsule(vol, cx, gY + 47, cz - 8, cx, gY + 36, cz + 11, 9.2, 5.4, 0x1f1d26, MAT_MATTE);
    vol.sphere(cx - 8.5, gY + 43, cz + 4.5, 2.2, 0xff2a08, MAT_EMISSIVE);
    vol.sphere(cx + 8.5, gY + 43, cz + 4.5, 2.2, 0xff2a08, MAT_EMISSIVE);

    // Upper Jaw Arch & 8 Downward-Curving Dragon Fangs overhanging the Abyssal Rift
    for (const side of [-1, 1]) {
      sculptBezierHorn3D(
        vol,
        [cx + side * 20, gY + 18, cz - 2],
        [cx + side * 15, gY + 34, cz + 5],
        [cx + side * 3, gY + 36, cz + 10],
        3.8,
        2.6,
        0x18171f,
        0x2a262e,
        MAT_MATTE,
        3
      );
      for (let f = 0; f < 4; f++) {
        const t = f / 3;
        const fx = cx + side * (3.5 + t * 11.5);
        const fy = gY + 35 - t * 4.5;
        const fz = cz + 9.5 - t * 4.5;
        sculptBezierHorn3D(
          vol,
          [fx, fy, fz],
          [fx - side * 0.4, fy - 5.5, fz + 1.0],
          [fx - side * 0.9, fy - (10.5 - f * 1.3), fz + 0.2],
          1.85 - f * 0.18,
          0.52,
          0x524642,
          0xe2d6c1,
          MAT_MATTE,
          0
        );
      }

      // Great Swept-Back Obsidian Dragon Crown Horns streaked with molten ember veins
      sculptBezierHorn3D(
        vol,
        [cx + side * 9, gY + 47, cz - 2],
        [cx + side * 21, gY + 59, cz - 9],
        [cx + side * 27, gY + 72, cz - 16],
        4.0,
        0.85,
        0x17161e,
        0x8a4b38,
        MAT_MATTE,
        4
      );
      // Flanking Volcanic Crucible Braziers
      const bx = cx + side * 24;
      const bz = cz + 12;
      vol.cylinder(bx, bz, gY + 2, gY + 14, 3.6, 2.6, 0x252329, MAT_METAL);
      vol.cylinder(bx, bz, gY + 14, gY + 18, 2.8, 4.2, 0x1b1a1f, MAT_METAL);
      vol.sphere(bx, gY + 19, bz, 2.8, 0xff471a, MAT_EMISSIVE);
    }
  }

  _attachDynamicSubParts(root, ctx) {
    const { mats, vs, animAnchors } = ctx;
    const emberEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'overworld_dragon_maw_ember_plume_v1',
      vs,
      { x: -6 * vs, y: 0, z: -6 * vs },
      () => {
        const vol = new MicroVoxelVolume(12, 22, 12);
        const pts = [
          [5, 3, 6], [7, 7, 4], [4, 11, 7], [8, 15, 6], [6, 19, 5],
        ];
        for (let i = 0; i < pts.length; i++) {
          const [px, py, pz] = pts[i];
          vol.sphere(px, py, pz, i % 2 === 0 ? 1.3 : 0.9, i < 3 ? 0xff4d1c : 0xff8533, MAT_EMISSIVE);
        }
        return vol;
      }
    );
    const plume = instantiateCachedPartPivot('dragon_maw_ember_plume', 0, 3.8, 1.1, emberEntry, mats);
    root.add(plume);
    animAnchors.push({ kind: 'ember_plume_rise', target: plume, baseY: 3.8, phase: 0.2 });
  }
}

/**
 * 2) CoastalSeaCaveCorsairSkullGate
 * 海岸海崖/黑帆领地：潮水拍击礁石的巨型海盗风化岩窟铁栅门与悬吊船灯
 */
export class CoastalSeaCaveCorsairSkullGate extends OverworldDungeonEntranceArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'coastal_sea_cave_corsair_skull_gate',
      className: 'CoastalSeaCaveCorsairSkullGate',
      nameZh: '海盗风化骷髅岩窟铁栅与悬灯迷宫门',
      nameEn: 'Coastal Sea-Cave Corsair Skull & Portcullis Gate',
      causalLandforms: ['coast', 'ocean', 'cliff', 'reef_cove', 'fjord'],
      causalFactionIds: ['corsair_blackwake_armada', 'blacksail_corsair_syndicate', 'blackwake_syndicate'],
      causalThemeIds: ['corsair_reef_sea_cavern', 'sunken_bell_aqueduct'],
      sx: 84,
      sy: 82,
      sz: 68,
      portalCenterVoxelY: 26,
      portalCenterVoxelZ: -2,
      portalRadiusVoxX: 10,
      portalRadiusVoxY: 13,
      defaultPortalHex: 0x2dd4bf,
      defaultLightHex: 0xffaa3b,
      transitionStyle: 'barnacle_reef_tidepool_apron',
      loreZh: '海浪千年侵蚀海崖形成的巨大骷髅海蚀岩窟，洞口高悬锈蚀铁栅闸门，断裂船首斜桅悬吊海盗风暴船灯在海雾中摇曳。',
      ...config,
    });
  }

  _sculptMonumentVolume(vol, ctx) {
    const { cx, cz, gY, seedInt } = ctx;
    this._sculptFoundationSkirtAndTransitionPlinth(vol, {
      skirtDark: 0x1d252b,
      skirtMid: 0x29343b,
      apronPrimary: 0x232d33,
      apronSecondary: 0x313d42,
      accentSurface: 0x3b5249,
      veinEmissive: 0x38bdf8,
      stepStoneA: 0x353f45,
      stepStoneB: 0x283137,
    }, seedInt);

    // Eroded sea-cliff cavern rock mass sculpted into a looming weathered Corsair Skull Dome
    vol.sphere(cx, gY + 34, cz - 3, 24.5, (x, y, z) => {
      const h = hash2DInt(x * 3, z + y * 5, seedInt + 31) & 3;
      if (y > gY + 46) return h === 0 ? 0x434f54 : 0x374349;
      return h === 1 ? 0x252f35 : 0x2f3b42;
    }, MAT_MATTE);
    // Carve hollow sea-cave maw + weathered skull eye sockets + nasal cleft
    vol.box(cx - 12, gY + 4, cz - 18, cx + 12, gY + 31, cz + 22, 0);
    vol.sphere(cx - 9.5, gY + 42, cz + 14, 5.2, 0);
    vol.sphere(cx + 9.5, gY + 42, cz + 14, 5.2, 0);
    vol.cone(cx, cz + 16, gY + 33, gY + 39, 3.2, 0.8, 0);
    vol.sphere(cx - 9.2, gY + 42, cz + 10.2, 1.4, 0xff9e2c, MAT_EMISSIVE);
    vol.sphere(cx + 9.2, gY + 42, cz + 10.2, 1.4, 0xff9e2c, MAT_EMISSIVE);

    // Carved stone skull teeth pillars along upper cave brow
    for (let t = -3; t <= 3; t++) {
      if (t === 0) continue;
      vol.box(cx + t * 3.1 - 1, gY + 28, cz + 9, cx + t * 3.1 + 1, gY + 33, cz + 12, 0x4f5a5e, MAT_MATTE);
    }

    // Half-raised Rusted Black-Iron Portcullis Grate inside the sea-cave mouth
    vol.box(cx - 12, gY + 24, cz + 5, cx + 12, gY + 26, cz + 7, 0x232428, MAT_METAL);
    vol.box(cx - 12, gY + 29, cz + 5, cx + 12, gY + 31, cz + 7, 0x232428, MAT_METAL);
    for (let bx = -10; bx <= 10; bx += 4) {
      vol.box(cx + bx, gY + 20, cz + 5, cx + bx + 1, gY + 32, cz + 6, 0x2c2e33, MAT_METAL);
      vol.cone(cx + bx + 0.5, cz + 5.5, gY + 17, gY + 20, 0.9, 0.2, 0x1c1d21, MAT_METAL);
    }

    // Shipwreck Timber Bowsprit Spar jutting diagonally from upper cliff brow
    sculptTaperedCapsule(vol, cx + 2, gY + 46, cz + 2, cx + 6, gY + 53, cz + 24, 2.4, 1.3, 0x4a3525, MAT_MATTE);
    // Stacked Smuggler Rum Barrels & Rusted Iron Anchor flanking the reef steps
    for (let b = 0; b < 2; b++) {
      const bx = cx - 19 + b * 4;
      const bz = cz + 14;
      vol.cylinder(bx, bz, gY + 3, gY + 9, 2.3, 2.3, 0x4d3624, MAT_MATTE);
      vol.cylinder(bx, bz, gY + 5, gY + 6, 2.4, 2.4, 0x25262b, MAT_METAL);
    }
    sculptTaperedCapsule(vol, cx + 19, gY + 3, cz + 14, cx + 17, gY + 15, cz + 12, 1.1, 0.9, 0x26282e, MAT_METAL);
    sculptBezierHorn3D(
      vol,
      [cx + 14, gY + 6, cz + 15],
      [cx + 19, gY + 3, cz + 14],
      [cx + 23, gY + 7, cz + 13],
      1.1,
      0.6,
      0x26282e,
      0x3a3d45,
      MAT_METAL,
      0
    );
  }

  _attachDynamicSubParts(root, ctx) {
    const { mats, vs, animAnchors } = ctx;
    const lanternEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'overworld_corsair_hanging_ship_lantern_v1',
      vs,
      { x: -4 * vs, y: -18 * vs, z: -4 * vs },
      () => {
        const vol = new MicroVoxelVolume(9, 19, 9);
        vol.box(4, 9, 4, 4, 18, 4, 0x26272c, MAT_METAL);
        vol.cylinder(4, 4, 7, 9, 2.8, 1.4, 0x2b2927, MAT_METAL);
        vol.cylinder(4, 4, 2, 7, 2.1, 2.1, 0xffae38, MAT_EMISSIVE);
        vol.cylinder(4, 4, 0, 2, 1.5, 2.6, 0x2b2927, MAT_METAL);
        return vol;
      }
    );
    const lanternPivot = instantiateCachedPartPivot(
      'hanging_ship_lantern',
      5.5 * vs,
      52 * vs,
      22 * vs,
      lanternEntry,
      mats
    );
    root.add(lanternPivot);
    animAnchors.push({ kind: 'lantern_wind_sway', target: lanternPivot, phase: 0.7 });
  }
}

/**
 * 3) SunkenBellMausoleumCryptStair
 * 黑沼墓园/亡灵领地：下沉双排石像鬼护栏墓道与倾斜青铜丧钟门楼
 */
export class SunkenBellMausoleumCryptStair extends OverworldDungeonEntranceArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'sunken_bell_mausoleum_crypt_stair',
      className: 'SunkenBellMausoleumCryptStair',
      nameZh: '石像鬼下沉墓道与倾斜丧钟冥府门楼',
      nameEn: 'Sunken-Bell Gargoyle Crypt Stair & Leaning Belfry',
      causalLandforms: ['swamp', 'mire', 'marsh', 'necropolis', 'fen'],
      causalFactionIds: ['sunken_bell_undead_choir', 'sunken_bell_scourge', 'sunken_bell_undead_scourge'],
      causalThemeIds: ['undead_sunken_bell_ossuary', 'sunken_bell_aqueduct'],
      sx: 80,
      sy: 88,
      sz: 76,
      portalCenterVoxelY: 25,
      portalCenterVoxelZ: -8,
      portalRadiusVoxX: 9,
      portalRadiusVoxY: 13,
      defaultPortalHex: 0x34d399,
      defaultLightHex: 0x38f29c,
      transitionStyle: 'blighted_mire_gravestone_apron',
      loreZh: '两列展翼石像鬼护栏夹峙着通往黑沼地底的下沉石阶墓道，尽头倾斜哥特钟楼铁链高悬蚀刻幽绿冥文的青铜丧钟。',
      ...config,
    });
  }

  _sculptMonumentVolume(vol, ctx) {
    const { cx, cz, gY, seedInt } = ctx;
    this._sculptFoundationSkirtAndTransitionPlinth(vol, {
      skirtDark: 0x17211e,
      skirtMid: 0x24302c,
      apronPrimary: 0x1b2420,
      apronSecondary: 0x2b3634,
      accentSurface: 0x253d2e,
      veinEmissive: 0x38f29c,
      stepStoneA: 0x36403f,
      stepStoneB: 0x293231,
    }, seedInt);

    // Sunken Processional Crypt Avenue Walls & Winged Stone Gargoyle Sentinels
    for (const side of [-1, 1]) {
      const wx = cx + side * 15;
      vol.box(wx - 2, gY + 1, cz - 8, wx + 2, gY + 14, cz + 26, (x, y, z) => {
        return ((hash2DInt(x, z + y, seedInt + 19) & 1) === 0) ? 0x343d3c : 0x283030;
      }, MAT_MATTE);

      for (const gzOff of [8, 22]) {
        const gz = cz + gzOff;
        vol.box(wx - 3, gY + 14, gz - 3, wx + 3, gY + 18, gz + 3, 0x3c4645, MAT_MATTE);
        vol.sphere(wx, gY + 21, gz, 2.6, 0x45504f, MAT_MATTE);
        vol.sphere(wx - side * 1.2, gY + 24, gz + 1.0, 1.9, 0x4c5857, MAT_MATTE);
        vol.set(Math.round(wx - side * 2.2), gY + 24, Math.round(gz + 2.0), 0x3dff9e, MAT_EMISSIVE);
        sculptBezierHorn3D(
          vol,
          [wx, gY + 22, gz - 0.5],
          [wx + side * 4.5, gY + 28, gz - 2.5],
          [wx + side * 6.5, gY + 25, gz - 4.5],
          1.4,
          0.55,
          0x3c4645,
          0x2a3332,
          MAT_MATTE,
          0
        );
      }
    }

    // Sunken crypt descent stair treads leading into the mausoleum portal
    for (let s = 0; s < 6; s++) {
      const z0 = cz + 24 - s * 4;
      const sy = Math.max(gY - 2, gY + 3 - Math.floor(s * 0.8));
      vol.box(cx - 12, 0, z0 - 3, cx + 12, sy, z0, 0x2c3534, MAT_MATTE);
    }

    // Visibly Leaning Gothic Stone Belfry Gatehouse at Rear (-Z)
    const gateZ = cz - 10;
    for (let y = gY; y <= gY + 62; y++) {
      const hFrac = (y - gY) / 62.0;
      const leanShiftX = Math.round(hFrac * 3.5);
      if (y <= gY + 42) {
        vol.box(cx - 17 + leanShiftX, y, gateZ - 5, cx - 10 + leanShiftX, y, gateZ + 5, 0x313a39, MAT_MATTE);
        vol.box(cx + 10 + leanShiftX, y, gateZ - 5, cx + 17 + leanShiftX, y, gateZ + 5, 0x313a39, MAT_MATTE);
      }
      if (y >= gY + 28 && y <= gY + 44) {
        const archT = (y - (gY + 28)) / 16.0;
        const span = Math.round(11 * (1.0 - archT * 0.82));
        vol.box(cx - span - 3 + leanShiftX, y, gateZ - 4, cx - span + leanShiftX, y, gateZ + 4, 0x3d4746, MAT_MATTE);
        vol.box(cx + span + leanShiftX, y, gateZ - 4, cx + span + 3 + leanShiftX, y, gateZ + 4, 0x3d4746, MAT_MATTE);
      }
      if (y >= gY + 44 && y <= gY + 60) {
        vol.box(cx - 11 + leanShiftX, y, gateZ - 3, cx - 8 + leanShiftX, y, gateZ + 3, 0x2b3333, MAT_MATTE);
        vol.box(cx + 8 + leanShiftX, y, gateZ - 3, cx + 11 + leanShiftX, y, gateZ + 3, 0x2b3333, MAT_MATTE);
      }
    }
    vol.cone(cx + 3.5, gateZ, gY + 60, gY + 74, 12.0, 1.2, 0x1d2426, MAT_MATTE);
    vol.box(cx - 7 + 3, gY + 58, gateZ - 1, cx + 7 + 3, gY + 60, gateZ + 1, 0x232528, MAT_METAL);
  }

  _attachDynamicSubParts(root, ctx) {
    const { mats, vs, animAnchors } = ctx;
    const bellEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'overworld_sunken_mourning_bronze_bell_v1',
      vs,
      { x: -6 * vs, y: -16 * vs, z: -6 * vs },
      () => {
        const vol = new MicroVoxelVolume(13, 17, 13);
        vol.box(6, 11, 6, 6, 16, 6, 0x242629, MAT_METAL);
        vol.cylinder(6, 6, 3, 11, 4.6, 2.4, 0x36584b, MAT_METAL);
        vol.cylinder(6, 6, 2, 3, 5.1, 4.7, 0x38f29c, MAT_EMISSIVE);
        vol.sphere(6, 1, 6, 1.3, 0x38f29c, MAT_EMISSIVE);
        return vol;
      }
    );
    const bellPivot = instantiateCachedPartPivot(
      'cursed_mourning_bell',
      3.2 * vs,
      58 * vs,
      -10 * vs,
      bellEntry,
      mats
    );
    root.add(bellPivot);
    animAnchors.push({ kind: 'bell_pendulum_toll', target: bellPivot, phase: 0.5 });
  }
}

/**
 * 4) OrcishIroncladMinePitheadGate
 * 高山矿麓/赤牙领地：粗大原木支撑、挂满兽骨铁盾的深渊黑矿坑道门
 */
export class OrcishIroncladMinePitheadGate extends OverworldDungeonEntranceArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'orcish_ironclad_mine_pithead_gate',
      className: 'OrcishIroncladMinePitheadGate',
      nameZh: '赤牙巨木铁盾兽骨深渊黑矿坑道门',
      nameEn: 'Orcish Ironclad Timber & Beast-Bone Mine Pithead Gate',
      causalLandforms: ['mountain', 'badlands', 'quarry', 'ravine', 'plateau'],
      causalFactionIds: ['ironjaw_orc_marauders', 'redfang_orc_horde', 'red_fang_orc_legion'],
      causalThemeIds: ['ironjaw_bloodslag_quarry_pit'],
      sx: 84,
      sy: 84,
      sz: 68,
      portalCenterVoxelY: 25,
      portalCenterVoxelZ: -1,
      portalRadiusVoxX: 10,
      portalRadiusVoxY: 13,
      defaultPortalHex: 0xf97316,
      defaultLightHex: 0xff7b1c,
      transitionStyle: 'bloodslag_mine_rails_apron',
      loreZh: '开凿于高山赤铁矿脉断崖的巨型黑矿坑口，合抱粗的焦黑原木排架钉满赤牙黑铁战盾与巨兽獠牙，运矿铁轨直通深渊暗层。',
      ...config,
    });
  }

  _sculptMonumentVolume(vol, ctx) {
    const { cx, cz, gY, seedInt } = ctx;
    this._sculptFoundationSkirtAndTransitionPlinth(vol, {
      skirtDark: 0x241a16,
      skirtMid: 0x362720,
      apronPrimary: 0x2b1f19,
      apronSecondary: 0x3e2d23,
      accentSurface: 0x4b241b,
      veinEmissive: 0xff7b1c,
      stepStoneA: 0x3b2d26,
      stepStoneB: 0x2a201b,
    }, seedInt);

    // Rugged dark iron-ore mountain rock cliff backing & excavated pithead adit tunnel
    vol.box(cx - 26, gY + 1, cz - 20, cx + 26, gY + 46, cz - 2, (x, y, z) => {
      const h = hash2DInt(x * 5, y + z * 3, seedInt + 53) & 3;
      return h === 0 ? 0x241d1b : (h === 1 ? 0x322723 : 0x3c2b24);
    }, MAT_MATTE);
    vol.box(cx - 11, gY + 3, cz - 16, cx + 11, gY + 33, cz + 10, 0);

    // Minecart timber sleepers & twin black-iron rails running out of the pithead portal
    for (let rz = cz - 8; rz <= cz + 22; rz += 4) {
      vol.box(cx - 8, gY + 3, rz, cx + 8, gY + 3, rz + 1, 0x3d2a1d, MAT_MATTE);
    }
    vol.box(cx - 5, gY + 4, cz - 10, cx - 4, gY + 4, cz + 23, 0x32343a, MAT_METAL);
    vol.box(cx + 4, gY + 4, cz - 10, cx + 5, gY + 4, cz + 23, 0x32343a, MAT_METAL);

    // Colossal Battered Rough-Pine Timber Pithead Collar & A-Frame Struts with Black-Iron Bands
    for (const side of [-1, 1]) {
      sculptTaperedCapsule(vol, cx + side * 15, gY + 2, cz + 6, cx + side * 13, gY + 42, cz + 4, 3.2, 2.7, 0x473121, MAT_MATTE);
      sculptTaperedCapsule(vol, cx + side * 23, gY + 2, cz + 17, cx + side * 13, gY + 36, cz + 5, 2.4, 2.0, 0x3b281a, MAT_MATTE);
      vol.box(cx + side * 13 - 3, gY + 18, cz + 2, cx + side * 13 + 3, gY + 20, cz + 8, 0x24252a, MAT_METAL);
      vol.box(cx + side * 13 - 3, gY + 33, cz + 2, cx + side * 13 + 3, gY + 35, cz + 8, 0x24252a, MAT_METAL);

      // Mounted Orcish Riveted Iron War-Shields on the pithead posts
      vol.sphere(cx + side * 14, gY + 26, cz + 8.2, 3.6, 0x2a2b30, MAT_METAL);
      vol.cone(cx + side * 14, cz + 9.5, gY + 25, gY + 28, 1.3, 0.2, 0x734236, MAT_METAL);

      // Roaring Iron-Drum War Braziers flanking the rail approach
      const bx = cx + side * 18;
      const bz = cz + 18;
      vol.cylinder(bx, bz, gY + 2, gY + 12, 2.8, 2.5, 0x26262b, MAT_METAL);
      vol.sphere(bx, gY + 13, bz, 2.4, 0xff7b1c, MAT_EMISSIVE);
    }

    // Massive Double-Tier Crossed Timber Lintel Beam, Pulley Headframe & Beast Skull Trophy Rack
    vol.box(cx - 19, gY + 37, cz + 1, cx + 19, gY + 43, cz + 8, 0x473121, MAT_MATTE);
    vol.box(cx - 16, gY + 43, cz + 2, cx + 16, gY + 47, cz + 7, 0x362417, MAT_MATTE);

    for (const sxOff of [-10, 0, 10]) {
      vol.sphere(cx + sxOff, gY + 41, cz + 8.8, 3.1, sxOff === 0 ? 0x663a30 : 0x28292e, MAT_METAL);
    }
    vol.sphere(cx, gY + 50, cz + 7.5, 3.8, 0xd5cbb8, MAT_MATTE);
    for (const side of [-1, 1]) {
      sculptBezierHorn3D(
        vol,
        [cx + side * 3, gY + 50, cz + 8],
        [cx + side * 11, gY + 55, cz + 11],
        [cx + side * 15, gY + 64, cz + 8],
        2.1,
        0.55,
        0xc8bea8,
        0xeae2d0,
        MAT_MATTE,
        3
      );
    }

    // Overhead Pithead Hoist A-Frame & Iron Sheave Wheel
    sculptTaperedCapsule(vol, cx - 9, gY + 46, cz + 3, cx, gY + 66, cz + 5, 1.8, 1.4, 0x3b281a, MAT_MATTE);
    sculptTaperedCapsule(vol, cx + 9, gY + 46, cz + 3, cx, gY + 66, cz + 5, 1.8, 1.4, 0x3b281a, MAT_MATTE);
    vol.cylinder(cx, cz + 6, gY + 62, gY + 68, 3.4, 3.4, 0x25262c, MAT_METAL);
  }
}

/**
 * 5) GlacialRunicMonolithPortal
 * 北境雪山/霜骸领地：斜插千年寒冰棱柱的巨型裂纹符文冰石门
 */
export class GlacialRunicMonolithPortal extends OverworldDungeonEntranceArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'glacial_runic_monolith_portal',
      className: 'GlacialRunicMonolithPortal',
      nameZh: '千年斜插寒冰棱柱裂纹符文冰石巨门',
      nameEn: 'Glacial Cantilevered Prism & Runic Monolith Portal',
      causalLandforms: ['snow_mountain', 'glacier', 'alpine_cirque', 'frost_tundra'],
      causalFactionIds: ['frostbone_behemoth_horde', 'frostbone_giant_clan', 'frostbone_troll_clan'],
      causalThemeIds: ['frostbone_glacial_behemoth_lair'],
      sx: 86,
      sy: 90,
      sz: 66,
      portalCenterVoxelY: 28,
      portalCenterVoxelZ: 0,
      portalRadiusVoxX: 10,
      portalRadiusVoxY: 15,
      defaultPortalHex: 0x38bdf8,
      defaultLightHex: 0x66c4ff,
      transitionStyle: 'permafrost_glacial_ice_apron',
      loreZh: '北境极寒冰川深处耸立的远古裂纹符文巨石门，数根十米长的千年幽蓝寒冰棱柱斜插贯穿门柱，冰晶符文吞吐凛冽寒芒。',
      ...config,
    });
  }

  _sculptMonumentVolume(vol, ctx) {
    const { cx, cz, gY, seedInt } = ctx;
    this._sculptFoundationSkirtAndTransitionPlinth(vol, {
      skirtDark: 0x1e2a36,
      skirtMid: 0x2d3d4e,
      apronPrimary: 0x263545,
      apronSecondary: 0x62778c,
      accentSurface: 0xa8c5de,
      veinEmissive: 0x5cc8ff,
      stepStoneA: 0x485c70,
      stepStoneB: 0x334457,
    }, seedInt);

    // Twin Towering Cracked Frost-Granite Runic Monolith Pillars
    for (const side of [-1, 1]) {
      const px = cx + side * 15;
      vol.box(px - 5, gY + 2, cz - 6, px + 5, gY + 50, cz + 6, (x, y, z) => {
        if (y > gY + 45) return 0xc5dcf0;
        const h = hash2DInt(x + y * 3, z, seedInt + 71) & 3;
        return h === 0 ? 0x243240 : (h === 1 ? 0x334556 : 0x465a6e);
      }, MAT_MATTE);

      for (let y = gY + 9; y <= gY + 43; y++) {
        const zig = Math.round(px + Math.sin(y * 0.28 + side) * 2.2);
        vol.set(zig, y, Math.round(cz + 6), 0x72d4ff, MAT_EMISSIVE);
        vol.set(zig, y, Math.round(cz - 6), 0x72d4ff, MAT_EMISSIVE);
      }
    }

    // Fractured Megalithic Frost-Stone Lintel Architrave
    vol.box(cx - 23, gY + 46, cz - 7, cx - 1, gY + 55, cz + 7, 0x324354, MAT_MATTE);
    vol.box(cx + 2, gY + 47, cz - 7, cx + 23, gY + 56, cz + 7, 0x37495c, MAT_MATTE);
    vol.box(cx - 22, gY + 55, cz - 6, cx + 22, gY + 57, cz + 6, 0xcbe2f5, MAT_MATTE);

    // Obliquely Impaled Millennial Glacial Ice Prisms jutting asymmetrically through pillars & ground
    const icePrisms = [
      [cx - 28, gY + 1, cz - 8, cx - 10, gY + 68, cz + 6, 4.8, 1.1, 0x768e9e, 0xc2d3de],
      [cx + 27, gY + 1, cz + 5, cx + 8, gY + 73, cz - 9, 5.2, 1.0, 0x6c8494, 0xcbdbe6],
      [cx - 24, gY + 2, cz + 12, cx - 16, gY + 34, cz + 16, 3.4, 0.8, 0x7d95a6, 0xd4e2eb],
      [cx + 23, gY + 2, cz - 12, cx + 30, gY + 42, cz - 4, 3.8, 0.9, 0x728a99, 0xc6d7e3],
      [cx - 4, gY + 50, cz - 10, cx + 7, gY + 76, cz + 4, 3.2, 0.7, 0x7fa6bd, 0xdcf0fa],
    ];
    for (let i = 0; i < icePrisms.length; i++) {
      const [x0, y0, z0, x1, y1, z1, r0, r1, cA, cB] = icePrisms[i];
      sculptTaperedCapsule(
        vol,
        x0, y0, z0,
        x1, y1, z1,
        r0, r1,
        (t) => mixHexColor(cA, cB, t),
        i === 4 ? MAT_EMISSIVE : MAT_MATTE
      );
    }
  }

  _attachDynamicSubParts(root, ctx) {
    const { mats, vs, animAnchors } = ctx;
    const crestEntry = getCachedVoxelPart(
      PROP_GEOMETRY_CACHE,
      'overworld_glacial_hover_rune_prism_v1',
      vs,
      { x: -5 * vs, y: -8 * vs, z: -5 * vs },
      () => {
        const vol = new MicroVoxelVolume(11, 17, 11);
        vol.cone(5, 5, 8, 16, 4.2, 0.4, 0x7ce0ff, MAT_EMISSIVE);
        vol.cone(5, 5, 0, 8, 0.4, 4.2, 0x38bdf8, MAT_EMISSIVE);
        return vol;
      }
    );
    const crest = instantiateCachedPartPivot('floating_frost_rune_crest', 0, 63 * vs, 0, crestEntry, mats);
    root.add(crest);
    animAnchors.push({ kind: 'crest_spin_hover', target: crest, baseY: 63 * vs, phase: 1.1 });
  }
}

/**
 * 6) AncientImperialRuinedSpireGate
 * 平原丘陵古迹：长满苍翠藤蔓的残破双塔哥特尖拱遗迹门
 */
export class AncientImperialRuinedSpireGate extends OverworldDungeonEntranceArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'ancient_imperial_ruined_spire_gate',
      className: 'AncientImperialRuinedSpireGate',
      nameZh: '苍翠藤蔓残破双塔哥特尖拱古遗迹门',
      nameEn: 'Ancient Imperial Vine-Clad Ruined Twin-Spire Gate',
      causalLandforms: ['plains', 'hills', 'forest', 'gorge', 'highland_meadow'],
      causalFactionIds: ['ancient_imperial_wardens', 'emerald_wilds'],
      causalThemeIds: ['mossy_ancient_stone', 'starlight_floating_cloister'],
      sx: 80,
      sy: 92,
      sz: 64,
      portalCenterVoxelY: 27,
      portalCenterVoxelZ: 0,
      portalRadiusVoxX: 9,
      portalRadiusVoxY: 15,
      defaultPortalHex: 0x38bdf8,
      defaultLightHex: 0x5eead4,
      transitionStyle: 'mossy_ashlar_vine_root_apron',
      loreZh: '旧帝国纪元遗留于平原丘陵与峡谷古道上的双塔哥特尖拱圣殿遗迹门，一侧尖塔残断崩落，苍翠古藤与青苔攀附斑驳白石。',
      ...config,
    });
  }

  _sculptMonumentVolume(vol, ctx) {
    const { cx, cz, gY, portalHex, seedInt } = ctx;
    this._sculptFoundationSkirtAndTransitionPlinth(vol, {
      skirtDark: 0x3b423e,
      skirtMid: 0x525a54,
      apronPrimary: 0x4a544a,
      apronSecondary: 0x2f5233,
      accentSurface: 0x3f703d,
      veinEmissive: portalHex,
      stepStoneA: 0x767d75,
      stepStoneB: 0x5e665e,
    }, seedInt);

    // West Tower (-X): Tall intact weathered Gothic octagonal spire tower
    const westX = cx - 17;
    vol.cylinder(westX, cz, gY + 2, gY + 54, 7.2, 6.2, (x, y, z) => {
      const h = hash2DInt(x + y * 2, z, seedInt + 101) & 3;
      return h === 0 ? 0x68706a : (h === 1 ? 0x7c837c : 0x58615b);
    }, MAT_MATTE);
    vol.box(westX - 1, gY + 26, cz + 5, westX + 1, gY + 38, cz + 8, 0);
    vol.set(Math.round(westX), gY + 32, Math.round(cz + 4), portalHex, MAT_EMISSIVE);
    vol.cone(westX, cz, gY + 54, gY + 79, 6.8, 0.7, 0x434d52, MAT_MATTE);

    // East Tower (+X): Dramatically Ruined / Broken Gothic Tower fractured diagonally
    const eastX = cx + 17;
    vol.cylinder(eastX, cz, gY + 2, gY + 41, 7.2, 6.6, (x, y, z) => {
      const breakY = gY + 33 + Math.round((x - eastX) * 0.65 + Math.sin(z * 0.5) * 2.5);
      if (y > breakY) return 0;
      const h = hash2DInt(x, z + y * 3, seedInt + 113) & 3;
      return h === 0 ? 0x656d67 : (h === 1 ? 0x798079 : 0x4d594f);
    }, MAT_MATTE);
    sculptTaperedCapsule(vol, eastX + 6, gY + 4, cz + 14, eastX + 12, gY + 3, cz + 17, 2.8, 2.7, 0x6f766f, MAT_MATTE);

    // Soaring Pointed Gothic Lancet Archway spanning between the Twin Towers
    for (const side of [-1, 1]) {
      sculptBezierHorn3D(
        vol,
        [cx + side * 12, gY + 4, cz],
        [cx + side * 11, gY + 32, cz],
        [cx + side * 0.5, gY + 50, cz],
        4.2,
        2.8,
        0x6d756e,
        0x858c84,
        MAT_MATTE,
        4
      );
      for (let ry = gY + 10; ry <= gY + 34; ry += 6) {
        vol.box(cx + side * 10, ry, cz + 3, cx + side * 10, ry + 2, cz + 4, portalHex, MAT_EMISSIVE);
      }
    }
    vol.cone(cx, cz, gY + 48, gY + 62, 6.5, 0.9, 0x788079, MAT_MATTE);
    vol.sphere(cx, gY + 52, cz + 3.5, 1.8, portalHex, MAT_EMISSIVE);

    // 3D Climbing Emerald Vines & Mossy Foliage Clusters wrapping organically up towers & arch
    const vinePaths = [
      [[westX - 5, gY + 3, cz + 6], [westX - 1, gY + 24, cz + 7], [cx - 4, gY + 46, cz + 4]],
      [[eastX + 4, gY + 3, cz + 6], [eastX - 2, gY + 20, cz + 7], [cx + 6, gY + 38, cz + 4]],
      [[westX + 3, gY + 3, cz - 6], [westX + 6, gY + 30, cz - 5], [westX + 1, gY + 52, cz - 4]],
    ];
    for (let v = 0; v < vinePaths.length; v++) {
      const [p0, p1, p2] = vinePaths[v];
      sculptBezierHorn3D(vol, p0, p1, p2, 1.85, 0.85, 0x274e2b, 0x43823f, MAT_MATTE, 2);
      vol.sphere(p1[0], p1[1], p1[2], 2.5, 0x356b36, MAT_MATTE);
      vol.sphere(p2[0], p2[1], p2[2], 2.1, 0x458740, MAT_MATTE);
    }
  }
}

export const OVERWORLD_DUNGEON_ENTRANCE_CLASSES = Object.freeze([
  VolcanicObsidianDragonMawGate,
  CoastalSeaCaveCorsairSkullGate,
  SunkenBellMausoleumCryptStair,
  OrcishIroncladMinePitheadGate,
  GlacialRunicMonolithPortal,
  AncientImperialRuinedSpireGate,
]);

export const OVERWORLD_DUNGEON_ENTRANCE_INSTANCES = Object.freeze(
  OVERWORLD_DUNGEON_ENTRANCE_CLASSES.map((Cls) => new Cls())
);

export const OVERWORLD_DUNGEON_ENTRANCE_REGISTRY = new Map();
for (const inst of OVERWORLD_DUNGEON_ENTRANCE_INSTANCES) {
  OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.set(inst.id, inst);
  OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.set(inst.className, inst);
}

/**
 * Resolves the causally matching OverworldDungeonEntranceArchetypeBase subclass instance
 * for any gate ID, class name, or open-world gate configuration (terrain, biome, faction, or theme).
 */
export function resolveOverworldEntranceArchetype(gateConfigOrId = {}) {
  if (typeof gateConfigOrId === 'string') {
    const direct = OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.get(gateConfigOrId);
    if (direct) return direct;
    const knownSpec = WORLD_LABYRINTH_ENTRANCES_BY_ID[gateConfigOrId];
    if (knownSpec) return resolveOverworldEntranceArchetype(knownSpec);
    return null;
  }

  if (gateConfigOrId instanceof OverworldDungeonEntranceArchetypeBase) {
    return gateConfigOrId;
  }

  const cfg = gateConfigOrId || {};
  const explicitKey = cfg.entranceArchetypeId || cfg.archetypeId || cfg.archetype || cfg.className;
  if (explicitKey && OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.has(String(explicitKey))) {
    return OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.get(String(explicitKey));
  }

  const hint = [
    cfg.landform,
    cfg.biome,
    cfg.hostileFactionId,
    cfg.factionId,
    cfg.themeId,
    cfg.regionId,
    cfg.id,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (hint.includes('volcan') || hint.includes('cinder') || hint.includes('obsidian') || hint.includes('magma') || hint.includes('caldera') || hint.includes('abyss_cathedral')) {
    return OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.get('volcanic_obsidian_dragon_maw_gate');
  }
  if (hint.includes('coast') || hint.includes('corsair') || hint.includes('blackwake') || hint.includes('blacksail') || hint.includes('sea') || hint.includes('cove') || hint.includes('reef')) {
    return OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.get('coastal_sea_cave_corsair_skull_gate');
  }
  if (hint.includes('sunken') || hint.includes('undead') || hint.includes('ossuary') || hint.includes('necropolis') || hint.includes('abbey') || hint.includes('swamp') || hint.includes('mire')) {
    return OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.get('sunken_bell_mausoleum_crypt_stair');
  }
  if (hint.includes('orc') || hint.includes('ironjaw') || hint.includes('redfang') || hint.includes('mine') || hint.includes('quarry') || hint.includes('goblin')) {
    return OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.get('orcish_ironclad_mine_pithead_gate');
  }
  if (hint.includes('frost') || hint.includes('glaci') || hint.includes('snow') || hint.includes('ice') || hint.includes('alpine')) {
    return OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.get('glacial_runic_monolith_portal');
  }
  return OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.get('ancient_imperial_ruined_spire_gate');
}

/**
 * Animates dynamic micro-mechanisms on an overworld labyrinth entrance monument.
 */
export function animateOverworldEntranceMonument3D(gateGroup, elapsedSec = 0, dt = 0.016) {
  if (!gateGroup || !gateGroup.userData) return;
  const t = Number(elapsedSec) || 0;
  const step = Math.max(0, Math.min(0.25, Number(dt) || 0.016));

  if (gateGroup.userData.riftVortex) {
    const sx = 1.0 + Math.sin(t * 2.8) * 0.048;
    const sy = 1.0 + Math.cos(t * 2.2) * 0.025;
    gateGroup.userData.riftVortex.scale.set(sx, sy, 1.0);
  }

  const anchors = gateGroup.userData.animAnchors;
  if (!Array.isArray(anchors)) return;
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    const p = Number(a.phase) || 0;
    if (a.kind === 'lantern_wind_sway' && a.target) {
      a.target.rotation.z = Math.sin(t * 1.65 + p) * 0.11 + Math.sin(t * 3.4 + p) * 0.04;
      a.target.rotation.x = Math.cos(t * 1.35 + p) * 0.08;
    } else if (a.kind === 'bell_pendulum_toll' && a.target) {
      a.target.rotation.z = Math.sin(t * 1.12 + p) * 0.14;
    } else if (a.kind === 'crest_spin_hover' && a.target) {
      a.target.rotation.y += step * 0.95;
      a.target.position.y = a.baseY + Math.sin(t * 2.0 + p) * 0.16;
    } else if (a.kind === 'ember_plume_rise' && a.target) {
      a.target.position.y = a.baseY + Math.sin(t * 2.4 + p) * 0.18;
      a.target.rotation.y += step * 0.45;
    } else if (a.kind === 'portal_light_pulse' && a.light) {
      const pulse = Math.sin(t * 5.2 + p) * 0.12 + Math.sin(t * 11.3 + p) * 0.05;
      a.light.intensity = Math.max(0.3, a.baseIntensity * (1.0 + pulse));
    }
  }
}

/**
 * Primary factory: builds a 3D micro-voxel Overworld Labyrinth Entrance Monument
 * matching any of the 6 polymorphic OverworldDungeonEntranceArchetypeBase subclasses.
 */
export function buildOverworldLabyrinthEntranceMonument3D(gateConfig = {}, materials = null) {
  let normalizedConfig = gateConfig;
  if (typeof gateConfig === 'string') {
    if (WORLD_LABYRINTH_ENTRANCES_BY_ID[gateConfig]) {
      normalizedConfig = WORLD_LABYRINTH_ENTRANCES_BY_ID[gateConfig];
    } else if (OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.has(gateConfig)) {
      const arch = OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.get(gateConfig);
      normalizedConfig = {
        id: arch.id,
        entranceArchetypeId: arch.id,
        worldPos: { x: 0, y: 0, z: 0 },
        yaw: 0,
      };
    } else {
      throw new Error(`[buildOverworldLabyrinthEntranceMonument3D] Unknown gate or archetype: ${gateConfig}`);
    }
  } else if (!normalizedConfig || typeof normalizedConfig !== 'object') {
    throw new Error(`[buildOverworldLabyrinthEntranceMonument3D] Invalid gateConfig: ${String(gateConfig)}`);
  }

  const archetype = resolveOverworldEntranceArchetype(normalizedConfig);
  if (!archetype) {
    throw new Error('[buildOverworldLabyrinthEntranceMonument3D] Could not resolve entrance archetype');
  }
  return archetype.buildMonument3D(normalizedConfig, materials);
}

/**
 * Backwards-compatible open-world labyrinth entrance builder: automatically upgrades all
 * 12 WORLD_LABYRINTH_ENTRANCES and custom gate specs to the 6 polymorphic 3D monuments.
 */
export function buildLabyrinthEntranceGate3D(gateSpecOrId, materials = null) {
  if (typeof gateSpecOrId === 'string') {
    const knownSpec = WORLD_LABYRINTH_ENTRANCES_BY_ID[gateSpecOrId];
    if (knownSpec) {
      return buildOverworldLabyrinthEntranceMonument3D(knownSpec, materials);
    }
    if (OVERWORLD_DUNGEON_ENTRANCE_REGISTRY.has(gateSpecOrId)) {
      return buildOverworldLabyrinthEntranceMonument3D(gateSpecOrId, materials);
    }
    throw new Error(`[buildLabyrinthEntranceGate3D] Unknown gate spec: ${String(gateSpecOrId)}`);
  }
  if (!gateSpecOrId) {
    throw new Error(`[buildLabyrinthEntranceGate3D] Unknown gate spec: ${String(gateSpecOrId)}`);
  }
  return buildOverworldLabyrinthEntranceMonument3D(gateSpecOrId, materials);
}

/* ============================================================================
 * 7B. V14 Polymorphic Room & Monumental Boss Sanctum Base-Class Hierarchy
 *     (`LabyrinthSpaceArchetypeBase` + 12 Regular Room Subclasses +
 *      `BossSanctumArchetypeBase` + 6 Boss Sanctum Subclasses +
 *      `BossBodyScaleSanctumSolver`)
 * ========================================================================== */

export const BOSS_BODY_SCALE_TIERS = Object.freeze({
  duelist: Object.freeze({
    id: 'duelist',
    nameZh: '决斗者级圣堂规制',
    minRadiusM: 0.0,
    maxRadiusM: 1.8,
    widthM: 30,
    depthM: 30,
    ceilingHeight: 14.0,
    arenaRadius: 13.5,
    clearCenterRadiusM: 10.6,
    minPillarRadiusM: 11.2,
    doorwayWidthM: 4.8,
    doorwayHeightM: 6.5,
    approachCorridorWidthM: 4.6,
    recommendedCameraDistance: 24.5,
    recommendedCameraPitch: 0.58,
    activeLightBudget: 11,
    lightThrowDistanceM: 42.0,
    fogDensity: 0.0072,
    fogNear: 36,
    fogFar: 185,
  }),
  large_elite: Object.freeze({
    id: 'large_elite',
    nameZh: '大型统领级王座规制',
    minRadiusM: 1.8,
    maxRadiusM: 3.2,
    widthM: 44,
    depthM: 44,
    ceilingHeight: 19.0,
    arenaRadius: 20.5,
    clearCenterRadiusM: 14.8, // 29.6m diameter obstacle-free central tactical disc (>= 26m!)
    minPillarRadiusM: 16.4,
    doorwayWidthM: 8.4,
    doorwayHeightM: 10.5,
    approachCorridorWidthM: 8.2,
    recommendedCameraDistance: 32.5,
    recommendedCameraPitch: 0.54,
    activeLightBudget: 13,
    lightThrowDistanceM: 56.0,
    fogDensity: 0.0050,
    fogNear: 50,
    fogFar: 240,
  }),
  huge_behemoth: Object.freeze({
    id: 'huge_behemoth',
    nameZh: '巨兽级环壕神殿规制',
    minRadiusM: 3.2,
    maxRadiusM: 5.2,
    widthM: 64,
    depthM: 64,
    ceilingHeight: 26.0,
    arenaRadius: 30.2,
    clearCenterRadiusM: 24.2, // 48.4m central obstacle-free combat platform (>= 48m!)
    minPillarRadiusM: 25.4,   // All pillars pushed strictly to outer ring R >= 24m!
    doorwayWidthM: 11.2,
    doorwayHeightM: 13.5,
    approachCorridorWidthM: 10.8,
    recommendedCameraDistance: 43.5,
    recommendedCameraPitch: 0.51,
    activeLightBudget: 15,
    lightThrowDistanceM: 74.0,
    fogDensity: 0.0033,
    fogNear: 72,
    fogFar: 335,
  }),
  colossal_titan: Object.freeze({
    id: 'colossal_titan',
    nameZh: '太古巨神级裂穹万神殿规制',
    minRadiusM: 5.2,
    maxRadiusM: 14.0,
    minWidthM: 84,
    maxWidthM: 92,
    widthM: 88,
    depthM: 88,
    minCeilingHeight: 35.0,
    maxCeilingHeight: 40.0,
    ceilingHeight: 38.0,
    arenaRadius: 41.5,
    clearCenterRadiusM: 35.0, // 70m+ central obstacle-free titan battleground!
    minPillarRadiusM: 36.2,
    doorwayWidthM: 13.6,
    doorwayHeightM: 15.8,
    approachCorridorWidthM: 13.2,
    recommendedCameraDistance: 53.5,
    recommendedCameraPitch: 0.48,
    activeLightBudget: 16,
    lightThrowDistanceM: 94.0,
    fogDensity: 0.0021,
    fogNear: 96,
    fogFar: 440,
  }),
});

/**
 * Base Polymorphic Spatial Archetype Class (`LabyrinthSpaceArchetypeBase`)
 * Unifies:
 *   1) Planar Footprint SDF / Polygon Contour (`evaluatePlanarSDF`, `resolveFootprintBounds`)
 *   2) Multi-Tier Elevation Terraces & Stairs (`sampleFloorElevationOffsetM`, `paintCustomFloorPattern`)
 *   3) Colonnade Structural Rhythm (`buildColonnadeRhythm`)
 *   4) Vault, Skylight & Overhead Set-Pieces (`buildVaultAndSkylight`)
 *   5) Environmental Hazard Zones (`buildHazardZones`)
 *   6) Line-of-Sight Tactical Cover Obstacles (`buildCoverObstacles`)
 *   7) Mathematically Verified Zero-Clipping Spawn Anchors (`computeSafeSpawnAnchors`)
 */
export class LabyrinthSpaceArchetypeBase {
  constructor(config = {}) {
    this.id = String(config.id || 'base_labyrinth_space');
    this.className = this.constructor.name;
    this.nameZh = String(config.nameZh || '迷宫基准厅堂');
    this.nameEn = String(config.nameEn || 'Labyrinth Base Chamber');
    this.category = String(config.category || 'regular_room'); // 'regular_room' | 'boss_sanctum'
    this.preferredThemes = Array.isArray(config.preferredThemes) ? [...config.preferredThemes] : [];
    this.preferredRoomTypes = Array.isArray(config.preferredRoomTypes) ? [...config.preferredRoomTypes] : [];
    this.defaultCeilingHeightM = Number(config.defaultCeilingHeightM || 8.0);
    this.backWallHeightM = Number(config.backWallHeightM || 5.25);
    this.widthRatioRange = config.widthRatioRange || [0.72, 1.0];
    this.depthRatioRange = config.depthRatioRange || [0.72, 1.0];
    this.maxRegularSpanM = Number(config.maxRegularSpanM || 24);
    this.minRegularSpanM = Number(config.minRegularSpanM || 14);
  }

  resolveFootprintBounds(leaf, room, origin, rng) {
    const pad = 3;
    const isMiniBoss = room.type === LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA;
    const capSpan = isMiniBoss ? Math.max(26, this.maxRegularSpanM) : this.maxRegularSpanM;
    const availW = Math.min(capSpan, Math.max(12, leaf.w - pad * 2));
    const availD = Math.min(capSpan, Math.max(12, leaf.d - pad * 2));

    const minW = Math.max(12, Math.min(availW, Math.floor(availW * this.widthRatioRange[0])));
    const maxW = Math.max(minW, Math.floor(availW * this.widthRatioRange[1]));
    const minD = Math.max(12, Math.min(availD, Math.floor(availD * this.depthRatioRange[0])));
    const maxD = Math.max(minD, Math.floor(availD * this.depthRatioRange[1]));

    const rw = Math.max(12, Math.floor(rng.int(minW, maxW) / 2) * 2);
    const rd = Math.max(12, Math.floor(rng.int(minD, maxD) / 2) * 2);

    const slackX = Math.max(0, leaf.w - pad * 2 - rw);
    const slackZ = Math.max(0, leaf.d - pad * 2 - rd);
    const offX = pad + Math.floor(rng.int(0, slackX) / 2) * 2;
    const offZ = pad + Math.floor(rng.int(0, slackZ) / 2) * 2;

    room.minX = origin.x + leaf.x + offX;
    room.maxX = room.minX + rw;
    room.minZ = origin.z + leaf.z + offZ;
    room.maxZ = room.minZ + rd;
    room.widthM = rw;
    room.depthM = rd;
    room.centerX = (room.minX + room.maxX) * 0.5;
    room.centerZ = (room.minZ + room.maxZ) * 0.5;
    room.ceilingHeight = this.defaultCeilingHeightM;
  }

  /**
   * Signed distance in local room coordinates (`lx = wx - room.centerX`, `lz = wz - room.centerZ`).
   * Negative (`<= 0`) means solid walkable floor exists; Positive (`> 0`) means open void/chasm/rock wall.
   */
  evaluatePlanarSDF(lx, lz, room) {
    const hx = room.widthM * 0.5 - 1.0;
    const hz = room.depthM * 0.5 - 1.0;
    return Math.max(Math.abs(lx) - hx, Math.abs(lz) - hz);
  }

  isNearAnyDoorway(wx, wz, room, clearanceM = 2.8) {
    for (const dx of room.doorOpenings?.north || []) {
      if (Math.hypot(wx - dx, wz - room.minZ) < clearanceM) return true;
    }
    for (const dx of room.doorOpenings?.south || []) {
      if (Math.hypot(wx - dx, wz - room.maxZ) < clearanceM) return true;
    }
    for (const dz of room.doorOpenings?.west || []) {
      if (Math.hypot(wx - room.minX, wz - dz) < clearanceM) return true;
    }
    for (const dz of room.doorOpenings?.east || []) {
      if (Math.hypot(wx - room.maxX, wz - dz) < clearanceM) return true;
    }
    return false;
  }

  isOnDoorwayBridgeLane(wx, wz, room, halfLaneM = 2.25) {
    for (const dx of room.doorOpenings?.north || []) {
      if (Math.abs(wx - dx) <= halfLaneM && wz <= room.centerZ + halfLaneM) return true;
    }
    for (const dx of room.doorOpenings?.south || []) {
      if (Math.abs(wx - dx) <= halfLaneM && wz >= room.centerZ - halfLaneM) return true;
    }
    for (const dz of room.doorOpenings?.west || []) {
      if (Math.abs(wz - dz) <= halfLaneM && wx <= room.centerX + halfLaneM) return true;
    }
    for (const dz of room.doorOpenings?.east || []) {
      if (Math.abs(wz - dz) <= halfLaneM && wx >= room.centerX - halfLaneM) return true;
    }
    return false;
  }

  sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme) {
    return sampleAncientRunningBondFlagstone(vx, vz, sx, sz, theme, false);
  }

  buildBaseVoxelFloorAndWalls(vol, ctx) {
    const { room, theme, vs, sx, sz, sy, floorTopV, backTopV, frontCutTopV, wainscotTopV } = ctx;
    const wallFn = (vx, vy, vz) => sampleGothicAshlarWallBlock(vx, vy, vz, theme);
    const darkPlinthHex = shadeHexColor(theme.wallAlt, 0.78);
    const stratum = room.stratumProfile || null;
    const isRegularEcologicalRoom =
      this.category === 'regular_room' &&
      room.type !== LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE &&
      room.type !== LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE;
    const cornerChamferV = isRegularEcologicalRoom ? Math.min(7, Math.max(4, Math.round(1.5 / vs))) : 0;
    const turfHexA = stratum?.palette?.topTurfA || 0x4b783c;
    const turfHexB = stratum?.palette?.topTurfB || 0x5d8f49;
    const accentFloraHex = stratum?.palette?.accentFloraHex || theme.leyLineHex;
    const floraEmissive = Boolean(stratum && (stratum.stratumIndex === 2 || stratum.stratumIndex === 6));
    const subRockHex = stratum?.palette?.cliffRockA || shadeHexColor(theme.wallAlt, 0.72);

    const isChamferedOuterCorner = (vx, vz) => {
      if (cornerChamferV <= 0) return false;
      const dxCorner = vx < cornerChamferV ? cornerChamferV - vx : vx >= sx - cornerChamferV ? vx - (sx - 1 - cornerChamferV) : 0;
      const dzCorner = vz < cornerChamferV ? cornerChamferV - vz : vz >= sz - cornerChamferV ? vz - (sz - 1 - cornerChamferV) : 0;
      return dxCorner > 0 && dzCorner > 0 && dxCorner + dzCorner > cornerChamferV + 1;
    };

    // 1. Deep Sub-Terrace Foundation & Stratum-Integrated Floor Surface
    for (let vz = 0; vz < sz; vz++) {
      const wz = room.minZ + (vz + 0.5) * vs;
      const lz = wz - room.centerZ;
      for (let vx = 0; vx < sx; vx++) {
        if (isChamferedOuterCorner(vx, vz)) continue;
        const wx = room.minX + (vx + 0.5) * vs;
        const lx = wx - room.centerX;
        const isPerimeterWallBand = vx <= 3 || vx >= sx - 3 || vz <= 3 || vz >= sz - 3;
        const sdf = this.evaluatePlanarSDF(lx, lz, room);
        if (sdf <= 0 || isPerimeterWallBand || this.isOnDoorwayBridgeLane(wx, wz, room, 2.3)) {
          vol.box(vx, 0, vz, vx, floorTopV - 1, vz, subRockHex, MAT_MATTE);
          const sample = this.sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme);
          let surfColor = sample.color;
          let surfMat = sample.mat;
          if (isRegularEcologicalRoom && stratum && surfMat === MAT_MATTE) {
            const edgeDistV = Math.min(vx, sx - 1 - vx, vz, sz - 1 - vz);
            const hNoise = hash2DInt(vx + (room.index * 37), vz + (room.index * 53), stratum.stratumIndex * 911);
            if (edgeDistV >= 4 && edgeDistV <= 9 && (hNoise % 11) < 4) {
              surfColor = (hNoise & 1) === 0 ? turfHexA : turfHexB;
              if ((hNoise % 23) === 0) {
                surfColor = accentFloraHex;
                surfMat = floraEmissive ? MAT_EMISSIVE : MAT_MATTE;
              }
            } else if ((hNoise % 37) === 0 && edgeDistV > 5) {
              surfColor = mixHexColor(surfColor, turfHexA, 0.46);
            }
          }
          vol.set(vx, floorTopV, vz, surfColor, surfMat);
        }
      }
    }

    // 2. Back Walls (North -Z & West -X): organic eroded/moss-crowned silhouette on ecological strata!
    if (!isRegularEcologicalRoom) {
      vol.box(0, floorTopV + 1, 0, sx - 1, backTopV - 1, 3, wallFn, MAT_MATTE);
      vol.box(0, floorTopV + 1, 4, sx - 1, wainscotTopV - 1, 4, darkPlinthHex, MAT_MATTE);
      vol.box(0, wainscotTopV, 4, sx - 1, wainscotTopV, 4, theme.trimMetal, MAT_METAL);
      vol.box(0, backTopV - 2, 4, sx - 1, backTopV - 1, 4, theme.pillarHex, MAT_MATTE);
      vol.box(0, backTopV, 0, sx - 1, backTopV, 4, theme.wallCutCap, MAT_MATTE);

      vol.box(0, floorTopV + 1, 0, 3, backTopV - 1, sz - 1, wallFn, MAT_MATTE);
      vol.box(4, floorTopV + 1, 0, 4, wainscotTopV - 1, sz - 1, darkPlinthHex, MAT_MATTE);
      vol.box(4, wainscotTopV, 0, 4, wainscotTopV, sz - 1, theme.trimMetal, MAT_METAL);
      vol.box(4, backTopV - 2, 0, 4, backTopV - 1, sz - 1, theme.pillarHex, MAT_MATTE);
      vol.box(0, backTopV, 0, 4, backTopV, sz - 1, theme.wallCutCap, MAT_MATTE);

      vol.box(0, floorTopV + 1, sz - 3, sx - 1, frontCutTopV - 1, sz - 1, wallFn, MAT_MATTE);
      vol.box(0, frontCutTopV, sz - 3, sx - 1, frontCutTopV, sz - 1, theme.wallCutCap, MAT_MATTE);
      vol.box(0, frontCutTopV, sz - 3, sx - 1, frontCutTopV, sz - 3, theme.trimMetal, MAT_METAL);

      vol.box(sx - 3, floorTopV + 1, 0, sx - 1, frontCutTopV - 1, sz - 1, wallFn, MAT_MATTE);
      vol.box(sx - 3, frontCutTopV, 0, sx - 1, frontCutTopV, sz - 1, theme.wallCutCap, MAT_MATTE);
      vol.box(sx - 3, frontCutTopV, 0, sx - 3, frontCutTopV, sz - 1, theme.trimMetal, MAT_METAL);
    } else {
      // Organic Delicious-in-Dungeon Ruined Masonry + Natural Rock/Turf Crown & Open Vista Terraces!
      const minSafeTorchBackV = Math.min(backTopV, floorTopV + Math.round(3.65 / vs));
      for (let vx = 0; vx < sx; vx++) {
        if (isChamferedOuterCorner(vx, 1)) continue;
        const wave = Math.sin(vx * 0.21 + room.index * 1.7) * 2.2 + Math.cos(vx * 0.47 + room.index) * 1.4;
        const localBackTopV = Math.min(sy - 2, Math.max(minSafeTorchBackV, Math.round(backTopV - 1 + wave)));
        for (let vz = 0; vz <= 3; vz++) {
          if (isChamferedOuterCorner(vx, vz)) continue;
          vol.box(vx, floorTopV + 1, vz, vx, localBackTopV - 1, vz, wallFn, MAT_MATTE);
          const crownHex = ((vx + vz) & 1) === 0 ? turfHexA : turfHexB;
          vol.set(vx, localBackTopV, vz, crownHex, MAT_MATTE);
          if (vz === 3 && (hash2DInt(vx, room.index, 701) % 5) === 0 && localBackTopV > minSafeTorchBackV) {
            // Hanging moss / root tendrils or glowing crystal/spore fringe draping down the ruined crest
            vol.set(vx, localBackTopV - 1, 4, crownHex, MAT_MATTE);
            if ((vx % 7) === 0) {
              vol.set(vx, localBackTopV, 3, accentFloraHex, floraEmissive ? MAT_EMISSIVE : MAT_MATTE);
            }
          }
        }
        if (!isChamferedOuterCorner(vx, 4)) {
          vol.box(vx, floorTopV + 1, 4, vx, wainscotTopV - 1, 4, darkPlinthHex, MAT_MATTE);
          vol.set(vx, wainscotTopV, 4, theme.trimMetal, MAT_METAL);
        }
      }

      for (let vz = 0; vz < sz; vz++) {
        if (isChamferedOuterCorner(1, vz)) continue;
        const wave = Math.cos(vz * 0.19 + room.index * 1.3) * 2.2 + Math.sin(vz * 0.43 + room.index) * 1.4;
        const localBackTopV = Math.min(sy - 2, Math.max(minSafeTorchBackV, Math.round(backTopV - 1 + wave)));
        for (let vx = 0; vx <= 3; vx++) {
          if (isChamferedOuterCorner(vx, vz)) continue;
          vol.box(vx, floorTopV + 1, vz, vx, localBackTopV - 1, vz, wallFn, MAT_MATTE);
          const crownHex = ((vx + vz) & 1) === 0 ? turfHexB : turfHexA;
          vol.set(vx, localBackTopV, vz, crownHex, MAT_MATTE);
          if (vx === 3 && (hash2DInt(room.index, vz, 733) % 5) === 0 && localBackTopV > minSafeTorchBackV) {
            vol.set(4, localBackTopV - 1, vz, crownHex, MAT_MATTE);
          }
        }
        if (!isChamferedOuterCorner(4, vz)) {
          vol.box(4, floorTopV + 1, vz, 4, wainscotTopV - 1, vz, darkPlinthHex, MAT_MATTE);
          vol.set(4, wainscotTopV, vz, theme.trimMetal, MAT_METAL);
        }
      }

      // Open-Terrace South (+Z) & East (+X) Sides: intermittent broken ruin piers, mossy boulders & open terrain overlooks
      const preserveSouthSecret = Boolean(room.hasSecretRelicWall && (room.doorOpenings?.south?.length || 0) > 0);
      const preserveEastSecret = Boolean(room.hasSecretRelicWall && (room.doorOpenings?.east?.length || 0) > 0);

      for (let vx = 0; vx < sx; vx++) {
        if (isChamferedOuterCorner(vx, sz - 2)) continue;
        const nVal = Math.sin(vx * 0.28 + room.index * 2.1) + Math.cos(vx * 0.63) * 0.5;
        if (preserveSouthSecret || nVal > 0.15) {
          const pierH = preserveSouthSecret
            ? frontCutTopV
            : Math.min(sy - 3, floorTopV + 1 + Math.max(1, Math.round((nVal + 0.35) * 2.1)));
          for (let vz = sz - 3; vz < sz; vz++) {
            if (isChamferedOuterCorner(vx, vz)) continue;
            vol.box(vx, floorTopV + 1, vz, vx, pierH - 1, vz, wallFn, MAT_MATTE);
            vol.set(vx, pierH, vz, (vx & 1) === 0 ? turfHexA : theme.wallCutCap, MAT_MATTE);
          }
        } else if ((vx % 5) === 0 && !isChamferedOuterCorner(vx, sz - 2)) {
          vol.set(vx, floorTopV + 1, sz - 2, turfHexB, MAT_MATTE);
        }
      }

      for (let vz = 0; vz < sz; vz++) {
        if (isChamferedOuterCorner(sx - 2, vz)) continue;
        const nVal = Math.cos(vz * 0.26 + room.index * 1.9) + Math.sin(vz * 0.59) * 0.5;
        if (preserveEastSecret || nVal > 0.15) {
          const pierH = preserveEastSecret
            ? frontCutTopV
            : Math.min(sy - 3, floorTopV + 1 + Math.max(1, Math.round((nVal + 0.35) * 2.1)));
          for (let vx = sx - 3; vx < sx; vx++) {
            if (isChamferedOuterCorner(vx, vz)) continue;
            vol.box(vx, floorTopV + 1, vz, vx, pierH - 1, vz, wallFn, MAT_MATTE);
            vol.set(vx, pierH, vz, (vz & 1) === 0 ? turfHexB : theme.wallCutCap, MAT_MATTE);
          }
        } else if ((vz % 5) === 0 && !isChamferedOuterCorner(sx - 2, vz)) {
          vol.set(sx - 2, floorTopV + 1, vz, turfHexA, MAT_MATTE);
        }
      }
    }

    this.carveWallNiches(vol, ctx);
  }

  carveWallNiches(vol, ctx) {
    const { room, theme, vs, sx, sz, wainscotTopV, backTopV } = ctx;
    const bayStepV = Math.max(8, Math.round(4.0 / vs));
    const nicheY0 = wainscotTopV + Math.max(2, Math.round(0.75 / vs));
    const nicheSpringY = backTopV - Math.max(4, Math.round(2.25 / vs));
    const nicheApexY = backTopV - Math.max(2, Math.round(1.0 / vs));
    if (nicheApexY <= nicheY0 + 2) return;

    const halfW = Math.max(2, Math.round(1.0 / vs));
    const doorClearV = Math.round(3.0 / vs);
    const nicheBackHex = theme.id === 'frost_crystal_mirror_hall' ? 0x163045 : 0x101218;
    const glowHex = theme.leyLineEmissive ? theme.leyLineHex : theme.trimMetal;
    const glowMat = theme.leyLineEmissive ? MAT_EMISSIVE : MAT_METAL;

    for (let bx = Math.round(3.0 / vs); bx <= sx - Math.round(3.25 / vs); bx += bayStepV) {
      if (room.doorOpenings.north.some((wx) => Math.abs((wx - room.minX) / vs - bx) < doorClearV)) continue;
      for (let vy = nicheY0; vy <= nicheApexY; vy++) {
        const span = vy <= nicheSpringY
          ? halfW
          : Math.max(0, Math.round(halfW * (1 - (vy - nicheSpringY) / Math.max(1, nicheApexY - nicheSpringY))));
        vol.carve(bx - span, vy, 2, bx + span, vy, 3);
        vol.box(bx - span, vy, 1, bx + span, vy, 1, nicheBackHex, MAT_MATTE);
      }
      vol.box(bx, nicheY0 + 1, 2, bx, nicheApexY - 1, 2, glowHex, glowMat);
      vol.box(bx - Math.max(1, halfW - 1), Math.round((nicheY0 + nicheSpringY) * 0.5), 2, bx + Math.max(1, halfW - 1), Math.round((nicheY0 + nicheSpringY) * 0.5), 2, theme.trimMetal, MAT_METAL);
    }

    for (let bz = Math.round(3.0 / vs); bz <= sz - Math.round(3.25 / vs); bz += bayStepV) {
      if (room.doorOpenings.west.some((wz) => Math.abs((wz - room.minZ) / vs - bz) < doorClearV)) continue;
      for (let vy = nicheY0; vy <= nicheApexY; vy++) {
        const span = vy <= nicheSpringY
          ? halfW
          : Math.max(0, Math.round(halfW * (1 - (vy - nicheSpringY) / Math.max(1, nicheApexY - nicheSpringY))));
        vol.carve(2, vy, bz - span, 3, vy, bz + span);
        vol.box(1, vy, bz - span, 1, vy, bz + span, nicheBackHex, MAT_MATTE);
      }
      vol.box(2, nicheY0 + 1, bz, 2, nicheApexY - 1, bz, glowHex, glowMat);
      vol.box(2, Math.round((nicheY0 + nicheSpringY) * 0.5), bz - Math.max(1, halfW - 1), 2, Math.round((nicheY0 + nicheSpringY) * 0.5), bz + Math.max(1, halfW - 1), theme.trimMetal, MAT_METAL);
    }
  }

  buildElevationTerraces(vol, ctx) {
    void vol;
    void ctx;
  }

  carveDoorwayArches(vol, ctx) {
    const { room, theme, vs, sx, sz, floorTopV, sy } = ctx;
    const doorClearW = Number(room.doorwayWidthM || 3.5);
    const doorClearH = Number(room.doorwayHeightM || 4.0);
    const doorHalfV = Math.max(4, Math.round((doorClearW * 0.5) / vs));
    const doorCrownV = Math.min(sy - 2, floorTopV + Math.max(10, Math.round(doorClearH / vs)));
    const doorArchSpringV = floorTopV + Math.max(6, Math.round((doorClearH * 0.68) / vs));

    const carveX = (centerWorldX, isNorth) => {
      const cx = Math.round((centerWorldX - room.minX) / vs);
      const z0 = isNorth ? 0 : Math.max(0, sz - Math.round(1.5 / vs));
      const z1 = isNorth ? Math.min(sz - 1, Math.round(1.5 / vs)) : sz - 1;
      const frameLo = Math.max(0, cx - doorHalfV - 2);
      const frameHi = Math.min(sx - 1, cx + doorHalfV + 2);
      if (isNorth) {
        vol.box(frameLo, floorTopV + 1, z0, frameHi, Math.min(sy - 1, doorCrownV + 2), z1, theme.pillarHex, MAT_MATTE);
      }
      for (let vx = Math.max(0, cx - doorHalfV); vx <= Math.min(sx - 1, cx + doorHalfV); vx++) {
        const dx = Math.abs(vx - cx) / Math.max(1, doorHalfV);
        const maxCarveY = isNorth
          ? Math.round(doorArchSpringV + (1 - dx * dx * 0.85) * Math.max(1, doorCrownV - doorArchSpringV))
          : sy - 1;
        vol.carve(vx, floorTopV + 1, z0, vx, Math.min(sy - 1, maxCarveY), z1);
      }
    };

    const carveZ = (centerWorldZ, isWest) => {
      const cz = Math.round((centerWorldZ - room.minZ) / vs);
      const x0 = isWest ? 0 : Math.max(0, sx - Math.round(1.5 / vs));
      const x1 = isWest ? Math.min(sx - 1, Math.round(1.5 / vs)) : sx - 1;
      const frameLo = Math.max(0, cz - doorHalfV - 2);
      const frameHi = Math.min(sz - 1, cz + doorHalfV + 2);
      if (isWest) {
        vol.box(x0, floorTopV + 1, frameLo, x1, Math.min(sy - 1, doorCrownV + 2), frameHi, theme.pillarHex, MAT_MATTE);
      }
      for (let vz = Math.max(0, cz - doorHalfV); vz <= Math.min(sz - 1, cz + doorHalfV); vz++) {
        const dz = Math.abs(vz - cz) / Math.max(1, doorHalfV);
        const maxCarveY = isWest
          ? Math.round(doorArchSpringV + (1 - dz * dz * 0.85) * Math.max(1, doorCrownV - doorArchSpringV))
          : sy - 1;
        vol.carve(x0, floorTopV + 1, vz, x1, Math.min(sy - 1, maxCarveY), vz);
      }
    };

    for (const wx of room.doorOpenings.north) carveX(wx, true);
    for (const wx of room.doorOpenings.south) carveX(wx, false);
    for (const wz of room.doorOpenings.west) carveZ(wz, true);
    for (const wz of room.doorOpenings.east) carveZ(wz, false);
  }

  buildPerimeterWallColonnadeAndTorches(ctx) {
    const { room, theme, baseY, mats, roomGroup, roomLights } = ctx;
    const isBoss = this.category === 'boss_sanctum';
    const stepM = isBoss ? Math.max(6.0, Math.round(room.widthM / 10)) : 4.0;
    const doorClearM = Math.max(2.7, (room.doorwayWidthM || 3.5) * 0.5 + 1.1);
    const pillarKind = isBoss ? 'gothic_octagonal_pillar_tall' : 'gothic_octagonal_pillar';
    const pillarTopY = baseY + (isBoss ? 5.25 : 4.05);
    const bannerMountY = baseY + (isBoss ? 5.15 : 4.15);
    const lightDist = isBoss ? Math.max(44.0, room.widthM * 0.78) : 28.5;
    const lightDecay = isBoss ? 1.18 : 1.35;

    for (let px = room.minX + 2.0; px <= room.maxX - 2.0; px += stepM) {
      if (room.doorOpenings.north.some((dx) => Math.abs(dx - px) < doorClearM)) continue;
      const pil = buildRoomDecorPropMesh(pillarKind, theme, mats);
      pil.position.set(px, baseY, room.minZ + 1.05);
      roomGroup.add(pil);

      const rib = buildRoomDecorPropMesh('gothic_ribbed_buttress_arch', theme, mats);
      rib.position.set(px, pillarTopY - 0.35, room.minZ + 1.05);
      roomGroup.add(rib);
    }

    for (let pz = room.minZ + 2.0; pz <= room.maxZ - 2.0; pz += stepM) {
      if (room.doorOpenings.west.some((dz) => Math.abs(dz - pz) < doorClearM)) continue;
      if (pz - room.minZ < 2.2) continue;
      const pil = buildRoomDecorPropMesh(pillarKind, theme, mats);
      pil.position.set(room.minX + 1.05, baseY, pz);
      roomGroup.add(pil);

      const rib = buildRoomDecorPropMesh('gothic_ribbed_buttress_arch', theme, mats);
      rib.position.set(room.minX + 1.05, pillarTopY - 0.35, pz);
      rib.rotation.y = Math.PI * 0.5;
      roomGroup.add(rib);
    }

    let slotIdx = 0;
    for (let bx = room.minX + stepM; bx <= room.maxX - stepM; bx += stepM) {
      if (room.doorOpenings.north.some((dx) => Math.abs(dx - bx) < doorClearM)) continue;
      if ((slotIdx++ & 1) === 0) {
        const torch = buildRoomDecorPropMesh('wall_torch_sconce', theme, mats);
        torch.position.set(bx, baseY + 2.25, room.minZ + 1.02);
        roomGroup.add(torch);
        roomLights.push({
          kind: 'wall_torch',
          roomId: room.id,
          isThrone: isBoss,
          alwaysLit: true,
          colorHex: theme.torchFlameHex,
          intensity: isBoss ? 4.35 : 3.45,
          distance: lightDist,
          decay: lightDecay,
          x: bx,
          y: baseY + 3.15,
          z: room.minZ + 2.05,
        });
      } else {
        const banner = buildRoomDecorPropMesh('heraldic_wall_banner', theme, mats);
        banner.position.set(bx, bannerMountY, room.minZ + 1.04);
        roomGroup.add(banner);
      }
    }

    for (let bz = room.minZ + stepM; bz <= room.maxZ - stepM; bz += stepM) {
      if (room.doorOpenings.west.some((dz) => Math.abs(dz - bz) < doorClearM)) continue;
      if ((slotIdx++ & 1) === 0) {
        const torch = buildRoomDecorPropMesh('wall_torch_sconce', theme, mats);
        torch.position.set(room.minX + 1.02, baseY + 2.25, bz);
        torch.rotation.y = Math.PI * 0.5;
        roomGroup.add(torch);
        roomLights.push({
          kind: 'wall_torch',
          roomId: room.id,
          isThrone: isBoss,
          alwaysLit: true,
          colorHex: theme.torchFlameHex,
          intensity: isBoss ? 4.35 : 3.45,
          distance: lightDist,
          decay: lightDecay,
          x: room.minX + 2.05,
          y: baseY + 3.15,
          z: bz,
        });
      } else {
        const banner = buildRoomDecorPropMesh('heraldic_wall_banner', theme, mats);
        banner.position.set(room.minX + 1.04, bannerMountY, bz);
        banner.rotation.y = Math.PI * 0.5;
        roomGroup.add(banner);
      }
    }
  }

  addFreeStandingPillarWithBlock(ctx, px, py, pz, tag, withTorch = false, torchSideSign = 1) {
    const { room, theme, mats, roomGroup, roomBlocks, roomLights } = ctx;
    if (this.isNearAnyDoorway(px, pz, room, 2.7)) return false;
    const pil = buildRoomDecorPropMesh('gothic_octagonal_pillar_tall', theme, mats);
    pil.position.set(px, py, pz);
    roomGroup.add(pil);

    if (withTorch) {
      const pTorch = buildRoomDecorPropMesh('wall_torch_sconce', theme, mats);
      pTorch.position.set(px - torchSideSign * 0.46, py + 2.45, pz);
      pTorch.rotation.y = torchSideSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      roomGroup.add(pTorch);
      roomLights.push({
        kind: 'nave_pillar_torch',
        roomId: room.id,
        isThrone: this.category === 'boss_sanctum',
        alwaysLit: true,
        colorHex: theme.torchFlameHex,
        intensity: 3.7,
        distance: 32.0,
        decay: 1.32,
        x: px - torchSideSign * 0.95,
        y: py + 3.15,
        z: pz,
      });
    }

    roomBlocks.push({
      id: `pillar_blk_${room.id}_${tag}`,
      kind: 'stone_pillar',
      roomId: room.id,
      active: true,
      minX: px - 0.52,
      maxX: px + 0.52,
      minZ: pz - 0.52,
      maxZ: pz + 0.52,
    });
    return true;
  }

  buildColonnadeRhythm(ctx) {
    void ctx;
  }

  buildVaultAndSkylight(ctx) {
    void ctx;
  }

  buildHazardZones(ctx) {
    void ctx;
  }

  buildCoverObstacles(ctx) {
    void ctx;
  }

  appendDoorwayThresholdSlabs(ctx, roomSlabs) {
    const { room, baseY } = ctx;
    const threshHalf = Math.max(1.42, (room.doorwayWidthM || 3.5) * 0.44);
    for (const wx of room.doorOpenings.north) {
      roomSlabs.push({
        kind: 'doorway_threshold',
        roomId: room.id,
        blocksHostiles: room.blocksHostiles,
        minX: wx - threshHalf,
        maxX: wx + threshHalf,
        minZ: room.minZ - 0.65,
        maxZ: room.minZ + 1.65,
        y: baseY,
      });
    }
    for (const wx of room.doorOpenings.south) {
      roomSlabs.push({
        kind: 'doorway_threshold',
        roomId: room.id,
        blocksHostiles: room.blocksHostiles,
        minX: wx - threshHalf,
        maxX: wx + threshHalf,
        minZ: room.maxZ - 1.55,
        maxZ: room.maxZ + 0.65,
        y: baseY,
      });
    }
    for (const wz of room.doorOpenings.west) {
      roomSlabs.push({
        kind: 'doorway_threshold',
        roomId: room.id,
        blocksHostiles: room.blocksHostiles,
        minX: room.minX - 0.65,
        maxX: room.minX + 1.65,
        minZ: wz - threshHalf,
        maxZ: wz + threshHalf,
        y: baseY,
      });
    }
    for (const wz of room.doorOpenings.east) {
      roomSlabs.push({
        kind: 'doorway_threshold',
        roomId: room.id,
        blocksHostiles: room.blocksHostiles,
        minX: room.maxX - 1.55,
        maxX: room.maxX + 0.65,
        minZ: wz - threshHalf,
        maxZ: wz + threshHalf,
        y: baseY,
      });
    }
  }

  computeWalkableSlabs(ctx) {
    const { room, baseY } = ctx;
    const slabs = [
      {
        kind: 'room_floor',
        roomId: room.id,
        roomType: room.type,
        blocksHostiles: room.blocksHostiles,
        minX: room.minX + 1.15,
        maxX: room.maxX - 0.90,
        minZ: room.minZ + 1.15,
        maxZ: room.maxZ - 0.90,
        y: baseY,
      },
    ];
    this.appendDoorwayThresholdSlabs(ctx, slabs);
    return slabs;
  }

  lookupLocalWalkableY(wx, wz, slabs, fallbackY) {
    let bestY = null;
    for (const s of slabs) {
      if (wx >= s.minX && wx <= s.maxX && wz >= s.minZ && wz <= s.maxZ) {
        if (bestY === null || s.y > bestY) bestY = s.y;
      }
    }
    return bestY ?? fallbackY;
  }

  isPointSafeOnSlabs(wx, wz, slabs, blocks, hazards, clearanceM = 0.72) {
    let onSlab = false;
    for (const s of slabs) {
      if (wx >= s.minX + 0.35 && wx <= s.maxX - 0.35 && wz >= s.minZ + 0.35 && wz <= s.maxZ - 0.35) {
        onSlab = true;
        break;
      }
    }
    if (!onSlab) return false;
    for (const b of blocks) {
      if (b.active === false) continue;
      if (wx + clearanceM >= b.minX && wx - clearanceM <= b.maxX && wz + clearanceM >= b.minZ && wz - clearanceM <= b.maxZ) {
        return false;
      }
    }
    for (const h of hazards) {
      if (h.shape === 'rect') {
        if (wx + clearanceM * 0.5 >= h.minX && wx - clearanceM * 0.5 <= h.maxX && wz + clearanceM * 0.5 >= h.minZ && wz - clearanceM * 0.5 <= h.maxZ) {
          return false;
        }
      } else if (h.shape === 'annulus') {
        const d = Math.hypot(wx - h.cx, wz - h.cz);
        if (d >= h.innerR - clearanceM * 0.5 && d <= h.outerR + clearanceM * 0.5) {
          return false;
        }
      }
    }
    return true;
  }

  findNearestSafeAnchor(desiredX, desiredZ, ctx, clearanceM = 0.72) {
    const { room, baseY, roomSlabs, roomBlocks, hazardZones } = ctx;
    if (this.isPointSafeOnSlabs(desiredX, desiredZ, roomSlabs, roomBlocks, hazardZones, clearanceM)) {
      return {
        x: desiredX,
        y: this.lookupLocalWalkableY(desiredX, desiredZ, roomSlabs, baseY),
        z: desiredZ,
      };
    }
    for (let r = 0.8; r <= Math.max(room.widthM, room.depthM) * 0.45; r += 0.8) {
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        const tx = desiredX + Math.cos(ang) * r;
        const tz = desiredZ + Math.sin(ang) * r;
        if (tx <= room.minX + 1.5 || tx >= room.maxX - 1.5 || tz <= room.minZ + 1.5 || tz >= room.maxZ - 1.5) continue;
        if (this.isPointSafeOnSlabs(tx, tz, roomSlabs, roomBlocks, hazardZones, clearanceM)) {
          return {
            x: Number(tx.toFixed(2)),
            y: this.lookupLocalWalkableY(tx, tz, roomSlabs, baseY),
            z: Number(tz.toFixed(2)),
          };
        }
      }
    }
    return {
      x: room.centerX,
      y: this.lookupLocalWalkableY(room.centerX, room.centerZ, roomSlabs, baseY),
      z: room.centerZ,
    };
  }

  computeSafeSpawnAnchors(ctx) {
    const { room } = ctx;
    const center = this.findNearestSafeAnchor(room.centerX, room.centerZ, ctx, 0.85);
    const shrine = this.findNearestSafeAnchor(room.minX + 2.75, room.minZ + 2.75, ctx, 0.75);
    const prismLeft = this.findNearestSafeAnchor(room.centerX - 2.6, room.centerZ, ctx, 0.65);
    const prismRight = this.findNearestSafeAnchor(room.centerX + 2.6, room.centerZ, ctx, 0.65);

    const chestSlots = [
      this.findNearestSafeAnchor(room.centerX - 2.7, room.minZ + 3.2, ctx, 0.65),
      this.findNearestSafeAnchor(room.centerX, room.minZ + 3.2, ctx, 0.65),
      this.findNearestSafeAnchor(room.centerX + 2.7, room.minZ + 3.2, ctx, 0.65),
    ];

    const trapSlots = [];
    for (let i = 0; i < 5; i++) {
      const frac = (i + 1) / 6;
      const tx = room.minX + 3.2 + frac * Math.max(1.0, room.widthM - 6.4);
      const tz = room.centerZ + ((i & 1) === 0 ? -0.9 : 0.9);
      trapSlots.push(this.findNearestSafeAnchor(tx, tz, ctx, 0.55));
    }

    const ambushRing = [];
    for (let w = 0; w < 5; w++) {
      const ang = (w / 5) * Math.PI * 2;
      ambushRing.push(
        this.findNearestSafeAnchor(
          room.centerX + Math.cos(ang) * 3.3,
          room.centerZ + Math.sin(ang) * 3.3,
          ctx,
          0.55
        )
      );
    }

    return {
      center,
      focalFloorY: center.y,
      shrine,
      prismLeft,
      prismRight,
      chestSlots,
      trapSlots,
      ambushRing,
    };
  }

  buildSpace3D(room, theme, baseY, mats, rng) {
    const vs = this.category === 'boss_sanctum' && room.widthM >= 56 ? 0.50 : LABYRINTH_ROOM_VOXEL_SIZE;
    const sx = Math.max(16, Math.round(room.widthM / vs));
    const sz = Math.max(16, Math.round(room.depthM / vs));
    const floorTopV = this.category === 'regular_room'
      ? Math.max(7, Math.round(2.0 / vs))
      : Math.max(3, Math.round(1.0 / vs));
    const originBottomY = baseY - (floorTopV + 1) * vs;
    const backWallHeightM = this.backWallHeightM;
    const sy = floorTopV + Math.round((backWallHeightM + 2.0) / vs);
    const backTopV = floorTopV + Math.round(backWallHeightM / vs);
    const frontCutTopV = floorTopV + Math.max(2, Math.round(1.0 / vs));
    const wainscotTopV = floorTopV + Math.max(2, Math.round(0.75 / vs));

    const vol = new MicroVoxelVolume(sx, sy, sz);
    const originOffset = { x: room.minX, y: originBottomY, z: room.minZ };

    const hazardZones = [];
    const coverObstacles = [];
    const roomBlocks = [];
    const roomLights = [];

    const ctx = {
      room,
      theme,
      baseY,
      mats,
      rng,
      vs,
      sx,
      sy,
      sz,
      floorTopV,
      backTopV,
      frontCutTopV,
      wainscotTopV,
      originOffset,
      roomGroup: null,
      roomSlabs: [],
      roomBlocks,
      roomLights,
      hazardZones,
      coverObstacles,
    };

    this.buildBaseVoxelFloorAndWalls(vol, ctx);
    this.buildElevationTerraces(vol, ctx);
    this.carveDoorwayArches(vol, ctx);

    const roomGroup = buildVoxelMeshGroup(vol, vs, originOffset, mats);
    roomGroup.name = `LabyrinthSpace_${room.id}_${room.type}_${this.id}`;
    ctx.roomGroup = roomGroup;

    this.buildPerimeterWallColonnadeAndTorches(ctx);
    this.buildColonnadeRhythm(ctx);
    this.buildVaultAndSkylight(ctx);
    this.buildHazardZones(ctx);
    this.buildCoverObstacles(ctx);

    ctx.roomSlabs = this.computeWalkableSlabs(ctx);
    const safeSpawnAnchors = this.computeSafeSpawnAnchors(ctx);

    room.archetypeId = this.id;
    room.archetypeClass = this.className;
    room.archetypeNameZh = this.nameZh;
    room.archetypeNameEn = this.nameEn;
    room.ceilingHeight = room.ceilingHeight || this.defaultCeilingHeightM;
    room.focalFloorY = safeSpawnAnchors.focalFloorY;
    room.hazardZones = hazardZones;
    room.coverObstacles = coverObstacles;
    room.safeSpawnAnchors = safeSpawnAnchors;

    return {
      roomGroup,
      roomSlabs: ctx.roomSlabs,
      roomBlocks,
      roomLights,
    };
  }
}

/* ============================================================================
 * 12 Distinct Polymorphic Regular Exploration Room Subclasses
 * ========================================================================== */

// 1) 双排飞扶壁高耸列柱长厅 (`PillaredBasilicaNaveArchetype`)
export class PillaredBasilicaNaveArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'pillared_basilica_nave',
      nameZh: '双排飞扶壁高耸列柱长厅',
      nameEn: 'Pillared Basilica Nave',
      defaultCeilingHeightM: 10.5,
      backWallHeightM: 5.75,
      widthRatioRange: [0.76, 0.96],
      depthRatioRange: [0.85, 1.0],
      maxRegularSpanM: 24,
      preferredThemes: ['mossy_ancient_stone', 'obsidian_cinder_sanctum'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA, LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL],
    });
  }

  sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme) {
    if (Math.abs(wx - room.centerX) <= 1.15 && vz > 6 && vz < sz - 6) {
      const border = Math.abs(Math.abs(wx - room.centerX) - 1.0) < 0.28;
      return {
        color: border ? (theme.trimMetal || 0xd4a843) : mixHexColor(theme.carpetMainHex || theme.floorA, theme.floorA, 0.45),
        mat: border ? MAT_METAL : MAT_MATTE,
      };
    }
    return super.sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme);
  }

  buildColonnadeRhythm(ctx) {
    const { room, theme, baseY, mats, roomGroup } = ctx;
    if (room.widthM < 14 || room.depthM < 14) return;
    const colOffset = Math.max(3.6, Math.min(5.6, room.widthM * 0.28));
    const zSteps = [0.28, 0.52, 0.76];
    for (let i = 0; i < zSteps.length; i++) {
      const pz = room.minZ + room.depthM * zSteps[i];
      for (const sgn of [-1, 1]) {
        const px = room.centerX + sgn * colOffset;
        const placed = this.addFreeStandingPillarWithBlock(ctx, px, baseY, pz, `nave_${i}_${sgn > 0 ? 'R' : 'L'}`, i === 1, sgn);
        if (placed && i < zSteps.length - 1) {
          const arch = buildRoomDecorPropMesh('gothic_nave_transverse_arch', theme, mats);
          arch.position.set(px, baseY + 4.95, pz);
          roomGroup.add(arch);
        }
      }
    }
  }
}

// 2) 深渊裂隙十字断桥悬廊 (`AbyssCrossbridgeChasmArchetype`)
export class AbyssCrossbridgeChasmArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'abyss_crossbridge_chasm',
      nameZh: '深渊裂隙十字断桥悬廊',
      nameEn: 'Abyss Crossbridge Chasm',
      defaultCeilingHeightM: 12.0,
      backWallHeightM: 5.5,
      widthRatioRange: [0.84, 1.0],
      depthRatioRange: [0.84, 1.0],
      maxRegularSpanM: 24,
      preferredThemes: ['obsidian_cinder_sanctum', 'starlight_floating_cloister', 'copper_anvil_lava_forge'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE, LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA],
    });
  }

  evaluatePlanarSDF(lx, lz, room) {
    const islandR = Math.min(4.75, Math.min(room.widthM, room.depthM) * 0.27);
    const dIsland = Math.hypot(lx, lz) - islandR;
    const bridgeHalf = 2.25;
    const dCrossNS = Math.max(Math.abs(lx) - bridgeHalf, Math.abs(lz) - (room.depthM * 0.5 - 0.8));
    const dCrossEW = Math.max(Math.abs(lz) - bridgeHalf, Math.abs(lx) - (room.widthM * 0.5 - 0.8));
    return Math.min(dIsland, dCrossNS, dCrossEW);
  }

  buildElevationTerraces(vol, ctx) {
    const { room, theme, vs, sx, sz, floorTopV } = ctx;
    const glowHex = theme.leyLineEmissive ? theme.leyLineHex : (theme.brazierFlameHex || 0xa855f7);
    // Rim the carved abyss chasm edges with carved curb stones & glowing rift veins underneath!
    for (let vz = 4; vz < sz - 4; vz++) {
      const wz = room.minZ + (vz + 0.5) * vs;
      const lz = wz - room.centerZ;
      for (let vx = 4; vx < sx - 4; vx++) {
        const wx = room.minX + (vx + 0.5) * vs;
        const lx = wx - room.centerX;
        const onDoorArm = this.isOnDoorwayBridgeLane(wx, wz, room, 2.3);
        const sdf = this.evaluatePlanarSDF(lx, lz, room);
        if (!onDoorArm && sdf > 0) {
          if (sdf <= 0.45) {
            // Chasm rim stone curb & deeper glowing abyssal rift cliff!
            vol.box(vx, 0, vz, vx, floorTopV, vz, shadeHexColor(theme.wallMain, 0.72), MAT_MATTE);
            vol.set(vx, floorTopV + 1, vz, theme.trimMetal, MAT_METAL);
            vol.set(vx, 0, vz, glowHex, MAT_EMISSIVE);
          }
        }
      }
    }
  }

  buildHazardZones(ctx) {
    const { room, theme, baseY, mats, roomGroup, hazardZones, roomLights } = ctx;
    const qOffX = room.widthM * 0.29;
    const qOffZ = room.depthM * 0.29;
    for (const [sxSign, szSign] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const cx = room.centerX + sxSign * qOffX;
      const cz = room.centerZ + szSign * qOffZ;
      hazardZones.push({
        kind: 'abyssal_void_chasm',
        shape: 'rect',
        minX: cx - room.widthM * 0.14,
        maxX: cx + room.widthM * 0.14,
        minZ: cz - room.depthM * 0.14,
        maxZ: cz + room.depthM * 0.14,
      });
      const cage = buildRoomDecorPropMesh('hanging_iron_cage', theme, mats);
      cage.position.set(cx, baseY + 1.85, cz);
      roomGroup.add(cage);
    }
    roomLights.push({
      kind: 'chasm_abyss_upglow',
      roomId: room.id,
      alwaysLit: true,
      colorHex: theme.leyLineHex || 0xa855f7,
      intensity: 3.3,
      distance: 28.0,
      decay: 1.35,
      x: room.centerX,
      y: baseY - 1.6,
      z: room.centerZ,
    });
  }

  computeWalkableSlabs(ctx) {
    const { room, baseY } = ctx;
    const islandHalf = Math.min(4.45, Math.min(room.widthM, room.depthM) * 0.25);
    const armHalf = 2.05;
    const slabs = [
      // Central octagonal/square crossbridge hub
      {
        kind: 'crossbridge_central_hub',
        roomId: room.id,
        roomType: room.type,
        blocksHostiles: room.blocksHostiles,
        minX: room.centerX - islandHalf,
        maxX: room.centerX + islandHalf,
        minZ: room.centerZ - islandHalf,
        maxZ: room.centerZ + islandHalf,
        y: baseY,
      },
      // Cardinal N-S & E-W suspension crossbridge arms
      {
        kind: 'crossbridge_arm_ns',
        roomId: room.id,
        roomType: room.type,
        blocksHostiles: room.blocksHostiles,
        minX: room.centerX - armHalf,
        maxX: room.centerX + armHalf,
        minZ: room.minZ + 1.1,
        maxZ: room.maxZ - 0.9,
        y: baseY,
      },
      {
        kind: 'crossbridge_arm_ew',
        roomId: room.id,
        roomType: room.type,
        blocksHostiles: room.blocksHostiles,
        minX: room.minX + 1.1,
        maxX: room.maxX - 0.9,
        minZ: room.centerZ - armHalf,
        maxZ: room.centerZ + armHalf,
        y: baseY,
      },
    ];
    // Guarantee dedicated stone bridge slabs connecting any off-center doorway directly to the crossbridge!
    for (const wx of room.doorOpenings.north) {
      slabs.push({
        kind: 'crossbridge_door_span',
        roomId: room.id,
        blocksHostiles: room.blocksHostiles,
        minX: wx - armHalf,
        maxX: wx + armHalf,
        minZ: room.minZ + 0.9,
        maxZ: room.centerZ + armHalf,
        y: baseY,
      });
    }
    for (const wx of room.doorOpenings.south) {
      slabs.push({
        kind: 'crossbridge_door_span',
        roomId: room.id,
        blocksHostiles: room.blocksHostiles,
        minX: wx - armHalf,
        maxX: wx + armHalf,
        minZ: room.centerZ - armHalf,
        maxZ: room.maxZ - 0.8,
        y: baseY,
      });
    }
    for (const wz of room.doorOpenings.west) {
      slabs.push({
        kind: 'crossbridge_door_span',
        roomId: room.id,
        blocksHostiles: room.blocksHostiles,
        minX: room.minX + 0.9,
        maxX: room.centerX + armHalf,
        minZ: wz - armHalf,
        maxZ: wz + armHalf,
        y: baseY,
      });
    }
    for (const wz of room.doorOpenings.east) {
      slabs.push({
        kind: 'crossbridge_door_span',
        roomId: room.id,
        blocksHostiles: room.blocksHostiles,
        minX: room.centerX - armHalf,
        maxX: room.maxX - 0.8,
        minZ: wz - armHalf,
        maxZ: wz + armHalf,
        y: baseY,
      });
    }
    this.appendDoorwayThresholdSlabs(ctx, slabs);
    return slabs;
  }
}

// 3) 三层回字形下沉天井与环廊石阶 (`MultiTierSunkenAtriumArchetype`)
export class MultiTierSunkenAtriumArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'multi_tier_sunken_atrium',
      nameZh: '三层回字形下沉天井与环廊石阶',
      nameEn: 'Multi-Tier Sunken Atrium',
      defaultCeilingHeightM: 9.5,
      backWallHeightM: 5.5,
      widthRatioRange: [0.82, 1.0],
      depthRatioRange: [0.82, 1.0],
      maxRegularSpanM: 24,
      preferredThemes: ['mossy_ancient_stone', 'sunken_bell_aqueduct', 'frost_crystal_mirror_hall'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.SAFE_HAVEN, LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA],
    });
  }

  _computeAtriumBounds(room) {
    const outerInset = 2.75;
    const midInset = 4.0;
    return {
      mid: {
        minX: room.minX + outerInset,
        maxX: room.maxX - outerInset,
        minZ: room.minZ + outerInset,
        maxZ: room.maxZ - outerInset,
      },
      pit: {
        minX: room.minX + midInset,
        maxX: room.maxX - midInset,
        minZ: room.minZ + midInset,
        maxZ: room.maxZ - midInset,
      },
    };
  }

  buildElevationTerraces(vol, ctx) {
    const { room, theme, vs, floorTopV } = ctx;
    if (room.widthM < 14 || room.depthM < 14) return;
    const { mid, pit } = this._computeAtriumBounds(room);
    const mX0 = Math.round((mid.minX - room.minX) / vs);
    const mX1 = Math.round((mid.maxX - room.minX) / vs) - 1;
    const mZ0 = Math.round((mid.minZ - room.minZ) / vs);
    const mZ1 = Math.round((mid.maxZ - room.minZ) / vs) - 1;

    const pX0 = Math.round((pit.minX - room.minX) / vs);
    const pX1 = Math.round((pit.maxX - room.minX) / vs) - 1;
    const pZ0 = Math.round((pit.minZ - room.minZ) / vs);
    const pZ1 = Math.round((pit.maxZ - room.minZ) / vs) - 1;

    // Carve Tier-1 step (-0.25m) & Tier-2 sunken atrium court (-0.50m)
    vol.carve(mX0, floorTopV, mZ0, mX1, floorTopV, mZ1);
    for (let z = mZ0; z <= mZ1; z++) {
      for (let x = mX0; x <= mX1; x++) {
        const isEdge = x === mX0 || x === mX1 || z === mZ0 || z === mZ1;
        vol.set(x, floorTopV - 1, z, isEdge ? theme.trimMetal : theme.floorB, isEdge ? MAT_METAL : MAT_MATTE);
      }
    }
    if (pX1 > pX0 + 4 && pZ1 > pZ0 + 4) {
      vol.carve(pX0, floorTopV - 1, pZ0, pX1, floorTopV, pZ1);
      for (let z = pZ0; z <= pZ1; z++) {
        for (let x = pX0; x <= pX1; x++) {
          const isEdge = x === pX0 || x === pX1 || z === pZ0 || z === pZ1;
          vol.set(
            x,
            floorTopV - 2,
            z,
            isEdge ? (theme.leyLineHex || theme.trimMetal) : shadeHexColor(theme.floorA, 0.92),
            isEdge && theme.leyLineEmissive ? MAT_EMISSIVE : MAT_MATTE
          );
        }
      }
    }
  }

  buildColonnadeRhythm(ctx) {
    const { room, baseY } = ctx;
    if (room.widthM < 16 || room.depthM < 16) return;
    const { mid } = this._computeAtriumBounds(room);
    const corners = [
      [mid.minX - 0.35, mid.minZ - 0.35],
      [mid.maxX + 0.35, mid.minZ - 0.35],
      [mid.minX - 0.35, mid.maxZ + 0.35],
      [mid.maxX + 0.35, mid.maxZ + 0.35],
    ];
    corners.forEach(([px, pz], idx) => {
      this.addFreeStandingPillarWithBlock(ctx, px, baseY, pz, `atrium_c${idx}`, idx < 2, px < room.centerX ? -1 : 1);
    });
  }

  computeWalkableSlabs(ctx) {
    const { room, baseY } = ctx;
    if (room.widthM < 14 || room.depthM < 14) return super.computeWalkableSlabs(ctx);
    const { mid, pit } = this._computeAtriumBounds(room);
    const rMinX = room.minX + 1.15;
    const rMaxX = room.maxX - 0.90;
    const rMinZ = room.minZ + 1.15;
    const rMaxZ = room.maxZ - 0.90;

    // Non-overlapping concentric ring slabs so `getWalkableY` resolves exact sunken elevation at every tier!
    const slabs = [
      // Outer gallery ring (baseY)
      { kind: 'atrium_outer_n', roomId: room.id, blocksHostiles: room.blocksHostiles, minX: rMinX, maxX: rMaxX, minZ: rMinZ, maxZ: mid.minZ, y: baseY },
      { kind: 'atrium_outer_s', roomId: room.id, blocksHostiles: room.blocksHostiles, minX: rMinX, maxX: rMaxX, minZ: mid.maxZ, maxZ: rMaxZ, y: baseY },
      { kind: 'atrium_outer_w', roomId: room.id, blocksHostiles: room.blocksHostiles, minX: rMinX, maxX: mid.minX, minZ: mid.minZ, maxZ: mid.maxZ, y: baseY },
      { kind: 'atrium_outer_e', roomId: room.id, blocksHostiles: room.blocksHostiles, minX: mid.maxX, maxX: rMaxX, minZ: mid.minZ, maxZ: mid.maxZ, y: baseY },
      // Middle step ring (baseY - 0.25m)
      { kind: 'atrium_mid_n', roomId: room.id, blocksHostiles: room.blocksHostiles, minX: mid.minX, maxX: mid.maxX, minZ: mid.minZ, maxZ: pit.minZ, y: baseY - 0.25 },
      { kind: 'atrium_mid_s', roomId: room.id, blocksHostiles: room.blocksHostiles, minX: mid.minX, maxX: mid.maxX, minZ: pit.maxZ, maxZ: mid.maxZ, y: baseY - 0.25 },
      { kind: 'atrium_mid_w', roomId: room.id, blocksHostiles: room.blocksHostiles, minX: mid.minX, maxX: pit.minX, minZ: pit.minZ, maxZ: pit.maxZ, y: baseY - 0.25 },
      { kind: 'atrium_mid_e', roomId: room.id, blocksHostiles: room.blocksHostiles, minX: pit.maxX, maxX: mid.maxX, minZ: pit.minZ, maxZ: pit.maxZ, y: baseY - 0.25 },
      // Inner sunken courtyard basin (baseY - 0.50m)
      { kind: 'atrium_sunken_basin', roomId: room.id, roomType: room.type, blocksHostiles: room.blocksHostiles, minX: pit.minX, maxX: pit.maxX, minZ: pit.minZ, maxZ: pit.maxZ, y: baseY - 0.50 },
    ];
    this.appendDoorwayThresholdSlabs(ctx, slabs);
    return slabs;
  }
}

// 4) 圆形星盘穹顶观测厅 (`RotundaAstrolabeVaultArchetype`)
export class RotundaAstrolabeVaultArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'rotunda_astrolabe_vault',
      nameZh: '圆形星盘穹顶观测厅',
      nameEn: 'Rotunda Astrolabe Vault',
      defaultCeilingHeightM: 11.5,
      backWallHeightM: 5.75,
      widthRatioRange: [0.85, 1.0],
      depthRatioRange: [0.85, 1.0],
      maxRegularSpanM: 22,
      preferredThemes: ['starlight_floating_cloister', 'frost_crystal_mirror_hall'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER, LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL],
    });
  }

  sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme) {
    const r = Math.hypot(wx - room.centerX, wz - room.centerZ);
    const maxR = Math.min(room.widthM, room.depthM) * 0.38;
    if (Math.abs(r - maxR) < 0.24 || Math.abs(r - maxR * 0.56) < 0.22) {
      return { color: theme.trimMetal || 0xfbbf24, mat: MAT_METAL };
    }
    if (Math.abs(r - maxR * 0.78) < 0.18) {
      return { color: theme.leyLineHex || 0x38bdf8, mat: MAT_EMISSIVE };
    }
    return super.sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme);
  }

  buildElevationTerraces(vol, ctx) {
    // Sculpt chamfered octagonal rotunda spandrel benches in the 4 corners
    const { room, theme, vs, sx, sz, floorTopV } = ctx;
    const chamV = Math.min(10, Math.floor(Math.min(sx, sz) * 0.14));
    for (let z = 4; z < sz - 4; z++) {
      for (let x = 4; x < sx - 4; x++) {
        const dxEdge = Math.min(x - 4, sx - 5 - x);
        const dzEdge = Math.min(z - 4, sz - 5 - z);
        if (dxEdge + dzEdge < chamV) {
          const wx = room.minX + (x + 0.5) * vs;
          const wz = room.minZ + (z + 0.5) * vs;
          if (!this.isNearAnyDoorway(wx, wz, room, 2.8)) {
            vol.set(x, floorTopV + 1, z, shadeHexColor(theme.pillarHex, 0.88), MAT_MATTE);
          }
        }
      }
    }
  }

  buildVaultAndSkylight(ctx) {
    const { room, theme, baseY, mats, roomGroup, roomLights } = ctx;
    const astrolabe = buildRoomDecorPropMesh('rotunda_astrolabe_rings', theme, mats);
    astrolabe.position.set(room.centerX, baseY + 4.85, room.centerZ);
    roomGroup.add(astrolabe);
    room.astrolabeMesh = astrolabe;

    roomLights.push({
      kind: 'astrolabe_celestial_light',
      roomId: room.id,
      alwaysLit: true,
      colorHex: theme.leyLineHex || 0x60a5fa,
      intensity: 3.75,
      distance: 30.0,
      decay: 1.32,
      x: room.centerX,
      y: baseY + 4.35,
      z: room.centerZ,
    });
  }
}

// 5) 矮人熔岩导流渠与巨型吊炉锻造大厅 (`SmeltingCrucibleFoundryArchetype`)
export class SmeltingCrucibleFoundryArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'smelting_crucible_foundry',
      nameZh: '矮人熔岩导流渠与巨型吊炉锻造大厅',
      nameEn: 'Smelting Crucible Foundry',
      defaultCeilingHeightM: 11.0,
      backWallHeightM: 5.5,
      widthRatioRange: [0.82, 1.0],
      depthRatioRange: [0.82, 1.0],
      maxRegularSpanM: 24,
      preferredThemes: ['copper_anvil_lava_forge', 'obsidian_cinder_sanctum'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.TREASURE_VAULT, LABYRINTH_ROOM_TYPES.TRAP_GAUNTLET],
    });
  }

  buildElevationTerraces(vol, ctx) {
    const { room, theme, vs, sx, sz, floorTopV } = ctx;
    const magmaHex = theme.id === 'frost_crystal_mirror_hall' ? 0x38bdf8 : 0xff4d00;
    const coreHex = theme.id === 'frost_crystal_mirror_hall' ? 0xe0f2fe : 0xfbbf24;
    const chanOffV = Math.max(8, Math.round((room.widthM * 0.30) / vs));
    const midX = sx >> 1;

    for (const sgn of [-1, 1]) {
      const cx = midX + sgn * chanOffV;
      for (let vz = 6; vz <= sz - 7; vz++) {
        const wz = room.minZ + (vz + 0.5) * vs;
        const wx = room.minX + (cx + 0.5) * vs;
        const isIronBridge = Math.abs(wz - room.centerZ) <= 2.1 || this.isOnDoorwayBridgeLane(wx, wz, room, 2.2);
        for (let dx = -2; dx <= 2; dx++) {
          const vx = cx + dx;
          if (vx <= 5 || vx >= sx - 6) continue;
          if (isIronBridge) {
            vol.set(vx, floorTopV, vz, (vz & 1) === 0 ? 0x27272f : magmaHex, (vz & 1) === 0 ? MAT_METAL : MAT_EMISSIVE);
          } else if (Math.abs(dx) === 2) {
            vol.set(vx, floorTopV, vz, theme.trimMetal || 0xd97706, MAT_METAL);
          } else {
            vol.set(vx, floorTopV, vz, dx === 0 ? coreHex : magmaHex, MAT_EMISSIVE);
          }
        }
      }
    }
  }

  buildVaultAndSkylight(ctx) {
    const { room, theme, baseY, mats, roomGroup, roomLights } = ctx;
    const crucible = buildRoomDecorPropMesh('suspended_smelting_crucible', theme, mats);
    crucible.position.set(room.centerX, baseY + 4.15, room.centerZ - 0.6);
    roomGroup.add(crucible);
    roomLights.push({
      kind: 'foundry_crucible_glow',
      roomId: room.id,
      alwaysLit: true,
      colorHex: theme.id === 'frost_crystal_mirror_hall' ? 0x38bdf8 : 0xff6a14,
      intensity: 4.1,
      distance: 31.0,
      decay: 1.32,
      x: room.centerX,
      y: baseY + 3.8,
      z: room.centerZ - 0.6,
    });
  }

  buildCoverObstacles(ctx) {
    const { room, theme, baseY, mats, roomGroup, roomBlocks, coverObstacles } = ctx;
    const candidates = [
      { x: room.maxX - 2.6, z: room.minZ + 2.8, yaw: -0.4 },
      { x: room.minX + 2.6, z: room.maxZ - 2.8, yaw: 0.4 },
    ];
    candidates.forEach((c, idx) => {
      if (this.isNearAnyDoorway(c.x, c.z, room, 3.1)) return;
      const anvil = buildRoomDecorPropMesh('foundry_anvil_block', theme, mats);
      anvil.position.set(c.x, baseY, c.z);
      anvil.rotation.y = c.yaw;
      roomGroup.add(anvil);
      const blk = {
        id: `cover_anvil_${room.id}_${idx}`,
        kind: 'tactical_cover',
        roomId: room.id,
        active: true,
        minX: c.x - 0.65,
        maxX: c.x + 0.65,
        minZ: c.z - 0.50,
        maxZ: c.z + 0.50,
      };
      roomBlocks.push(blk);
      coverObstacles.push(blk);
    });
  }
}

// 6) 半淹水哥特尖拱蓄水圣堂 (`FloodedCloisterCisternArchetype`)
export class FloodedCloisterCisternArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'flooded_cloister_cistern',
      nameZh: '半淹水哥特尖拱蓄水圣堂',
      nameEn: 'Flooded Cloister Cistern',
      defaultCeilingHeightM: 10.0,
      backWallHeightM: 5.5,
      widthRatioRange: [0.82, 1.0],
      depthRatioRange: [0.82, 1.0],
      maxRegularSpanM: 24,
      preferredThemes: ['sunken_bell_aqueduct', 'mossy_ancient_stone', 'frost_crystal_mirror_hall'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.SAFE_HAVEN, LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER],
    });
  }

  _isDryCauseway(wx, wz, room) {
    if (Math.abs(wx - room.centerX) <= 2.55) return true;
    if (Math.abs(wz - room.centerZ) <= 2.35) return true;
    if (Math.hypot(wx - room.centerX, wz - room.centerZ) <= 4.1) return true;
    if (wx <= room.minX + 1.85 || wx >= room.maxX - 1.55 || wz <= room.minZ + 1.85 || wz >= room.maxZ - 1.55) return true;
    return this.isOnDoorwayBridgeLane(wx, wz, room, 2.3);
  }

  buildElevationTerraces(vol, ctx) {
    const { room, theme, vs, sx, sz, floorTopV } = ctx;
    const waterA = theme.id === 'copper_anvil_lava_forge' ? 0xb45309 : 0x0f766e;
    const waterB = theme.id === 'copper_anvil_lava_forge' ? 0xf97316 : 0x2dd4bf;
    for (let vz = 5; vz < sz - 5; vz++) {
      const wz = room.minZ + (vz + 0.5) * vs;
      for (let vx = 5; vx < sx - 5; vx++) {
        const wx = room.minX + (vx + 0.5) * vs;
        if (!this._isDryCauseway(wx, wz, room)) {
          const ripple = ((vx + vz * 3) % 7) === 0;
          vol.set(vx, floorTopV - 1, vz, ripple ? waterB : waterA, ripple ? MAT_EMISSIVE : MAT_MATTE);
          vol.carve(vx, floorTopV, vz, vx, floorTopV, vz);
        }
      }
    }
  }

  buildColonnadeRhythm(ctx) {
    const { room, theme, baseY, mats, roomGroup } = ctx;
    if (room.widthM < 15 || room.depthM < 15) return;
    const xOff = room.widthM * 0.31;
    const zOff = room.depthM * 0.28;
    for (const sxSign of [-1, 1]) {
      for (const szSign of [-1, 1]) {
        const px = room.centerX + sxSign * xOff;
        const pz = room.centerZ + szSign * zOff;
        this.addFreeStandingPillarWithBlock(ctx, px, baseY - 0.25, pz, `cistern_${sxSign > 0 ? 'E' : 'W'}${szSign > 0 ? 'S' : 'N'}`, szSign < 0, sxSign);
      }
    }
    // Add subtle semi-transparent reflective water plane across the recessed cistern basins
    const waterGeo = new THREE.PlaneGeometry(Math.max(4, room.widthM - 3.6), Math.max(4, room.depthM - 3.6));
    waterGeo.rotateX(-Math.PI * 0.5);
    const waterMat = new THREE.MeshStandardMaterial({
      color: theme.id === 'copper_anvil_lava_forge' ? 0xd97706 : 0x14b8a6,
      emissive: theme.id === 'copper_anvil_lava_forge' ? 0x7c2d12 : 0x0d9488,
      emissiveIntensity: 0.22,
      roughness: 0.08,
      metalness: 0.35,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.name = `CisternReflectiveWater_${room.id}`;
    waterMesh.position.set(room.centerX, baseY - 0.11, room.centerZ);
    markNonTerrainPropHierarchy(waterMesh, true);
    roomGroup.add(waterMesh);
  }
}

// 7) 壁龛层叠的深邃地下墓穴长廊 (`CatacombOssuaryGalleryArchetype`)
export class CatacombOssuaryGalleryArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'catacomb_ossuary_gallery',
      nameZh: '壁龛层叠的深邃地下墓穴长廊',
      nameEn: 'Catacomb Ossuary Gallery',
      defaultCeilingHeightM: 9.5,
      backWallHeightM: 5.75,
      widthRatioRange: [0.74, 0.98],
      depthRatioRange: [0.84, 1.0],
      maxRegularSpanM: 24,
      preferredThemes: ['obsidian_cinder_sanctum', 'sunken_bell_aqueduct', 'mossy_ancient_stone'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE, LABYRINTH_ROOM_TYPES.TREASURE_VAULT],
    });
  }

  carveWallNiches(vol, ctx) {
    // Double-decked stacked ossuary loculi niches with pale skull/urn reliefs!
    const { room, theme, vs, sx, sz, wainscotTopV, backTopV } = ctx;
    const boneHex = theme.boneReliefHex || 0xe2dfd7;
    const eyeHex = theme.brazierFlameHex || 0x2dd4bf;
    const tierHeights = [
      [wainscotTopV + 2, wainscotTopV + 7],
      [wainscotTopV + 10, Math.min(backTopV - 3, wainscotTopV + 15)],
    ];
    for (let bx = 10; bx <= sx - 11; bx += 12) {
      if (room.doorOpenings.north.some((wx) => Math.abs((wx - room.minX) / vs - bx) < 11)) continue;
      for (const [y0, y1] of tierHeights) {
        if (y1 <= y0 + 2) continue;
        vol.carve(bx - 3, y0, 2, bx + 3, y1, 3);
        vol.box(bx - 3, y0, 1, bx + 3, y1, 1, 0x0d0f14, MAT_MATTE);
        vol.box(bx - 2, y0, 2, bx + 2, y0 + 1, 2, boneHex, MAT_MATTE);
        vol.set(bx - 1, y0 + 2, 2, eyeHex, MAT_EMISSIVE);
        vol.set(bx + 1, y0 + 2, 2, eyeHex, MAT_EMISSIVE);
      }
    }
    for (let bz = 10; bz <= sz - 11; bz += 12) {
      if (room.doorOpenings.west.some((wz) => Math.abs((wz - room.minZ) / vs - bz) < 11)) continue;
      for (const [y0, y1] of tierHeights) {
        if (y1 <= y0 + 2) continue;
        vol.carve(2, y0, bz - 3, 3, y1, bz + 3);
        vol.box(1, y0, bz - 3, 1, y1, bz + 3, 0x0d0f14, MAT_MATTE);
        vol.box(2, y0, bz - 2, 2, y0 + 1, bz + 2, boneHex, MAT_MATTE);
        vol.set(2, y0 + 2, bz - 1, eyeHex, MAT_EMISSIVE);
        vol.set(2, y0 + 2, bz + 1, eyeHex, MAT_EMISSIVE);
      }
    }
  }

  buildCoverObstacles(ctx) {
    const { room, theme, baseY, mats, roomGroup, roomBlocks, coverObstacles } = ctx;
    if (room.widthM < 15 || room.depthM < 15) return;
    const xOff = Math.min(4.8, room.widthM * 0.28);
    const candidates = [
      { x: room.centerX - xOff, z: room.centerZ - 2.4 },
      { x: room.centerX + xOff, z: room.centerZ + 2.4 },
    ];
    candidates.forEach((c, idx) => {
      if (this.isNearAnyDoorway(c.x, c.z, room, 3.2)) return;
      const tomb = buildRoomDecorPropMesh('catacomb_stone_sarcophagus', theme, mats);
      tomb.position.set(c.x, baseY, c.z);
      roomGroup.add(tomb);
      const blk = {
        id: `cover_sarcophagus_${room.id}_${idx}`,
        kind: 'tactical_cover',
        roomId: room.id,
        active: true,
        minX: c.x - 0.58,
        maxX: c.x + 0.58,
        minZ: c.z - 1.05,
        maxZ: c.z + 1.05,
      };
      roomBlocks.push(blk);
      coverObstacles.push(blk);
    });
  }
}

// 8) 非对称自然溶洞与巨型发光晶簇穹窿 (`CrystallineGeodeCavernArchetype`)
export class CrystallineGeodeCavernArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'crystalline_geode_cavern',
      nameZh: '非对称自然溶洞与巨型发光晶簇穹窿',
      nameEn: 'Crystalline Geode Cavern',
      defaultCeilingHeightM: 11.5,
      backWallHeightM: 5.5,
      widthRatioRange: [0.84, 1.0],
      depthRatioRange: [0.84, 1.0],
      maxRegularSpanM: 24,
      preferredThemes: ['frost_crystal_mirror_hall', 'sunken_bell_aqueduct', 'mossy_ancient_stone'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER, LABYRINTH_ROOM_TYPES.TREASURE_VAULT],
    });
  }

  buildElevationTerraces(vol, ctx) {
    // Organic asymmetric cavern rock outcrops along interior corners (leaving doorways & center arena clear!)
    const { room, theme, vs, sx, sz, floorTopV } = ctx;
    const phase = (room.index || 1) * 1.73;
    const rxBase = room.widthM * 0.41;
    const rzBase = room.depthM * 0.41;
    for (let vz = 4; vz < sz - 4; vz++) {
      const wz = room.minZ + (vz + 0.5) * vs;
      const lz = wz - room.centerZ;
      for (let vx = 4; vx < sx - 4; vx++) {
        const wx = room.minX + (vx + 0.5) * vs;
        const lx = wx - room.centerX;
        if (this.isOnDoorwayBridgeLane(wx, wz, room, 2.7)) continue;
        const ang = Math.atan2(lz, lx);
        const wave = 1.0 + 0.14 * Math.sin(ang * 3 + phase) + 0.09 * Math.cos(ang * 5 - phase * 0.7);
        const normR = Math.hypot(lx / Math.max(1, rxBase * wave), lz / Math.max(1, rzBase * wave));
        if (normR > 1.02) {
          const rockH = Math.min(7, 2 + Math.round((normR - 1.02) * 18));
          vol.box(vx, floorTopV + 1, vz, vx, floorTopV + rockH, vz, shadeHexColor(theme.wallAlt, 0.78), MAT_MATTE);
        }
      }
    }
  }

  buildVaultAndSkylight(ctx) {
    const { room, theme, baseY, mats, roomGroup, roomBlocks, coverObstacles, roomLights } = ctx;
    const offsets = [
      { x: room.minX + 3.1, z: room.minZ + 3.4, yaw: 0.5 },
      { x: room.maxX - 3.0, z: room.minZ + 3.2, yaw: -0.7 },
      { x: room.minX + 3.2, z: room.maxZ - 3.1, yaw: 1.2 },
    ];
    offsets.forEach((o, idx) => {
      if (this.isNearAnyDoorway(o.x, o.z, room, 3.1)) return;
      // Leave room.minX+2.6, room.minZ+2.6 clear if needed for encounter shrine
      const gx = idx === 0 ? o.x + 1.15 : o.x;
      const geode = buildRoomDecorPropMesh('giant_crystal_geode_cluster', theme, mats);
      geode.position.set(gx, baseY, o.z);
      geode.rotation.y = o.yaw;
      roomGroup.add(geode);
      const blk = {
        id: `geode_blk_${room.id}_${idx}`,
        kind: 'crystal_geode',
        roomId: room.id,
        active: true,
        minX: gx - 0.72,
        maxX: gx + 0.72,
        minZ: o.z - 0.72,
        maxZ: o.z + 0.72,
      };
      roomBlocks.push(blk);
      coverObstacles.push(blk);
    });
    roomLights.push({
      kind: 'geode_cavern_ luminescence',
      roomId: room.id,
      alwaysLit: true,
      colorHex: theme.leyLineHex || 0xa855f7,
      intensity: 3.6,
      distance: 29.0,
      decay: 1.34,
      x: room.centerX,
      y: baseY + 3.2,
      z: room.centerZ,
    });
  }
}

// 9) 巴洛克双分叉帝王大阶梯门厅 (`TwinStairGrandFoyerArchetype`)
export class TwinStairGrandFoyerArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'twin_stair_grand_foyer',
      nameZh: '巴洛克双分叉帝王大阶梯门厅',
      nameEn: 'Twin-Stair Grand Foyer',
      defaultCeilingHeightM: 11.0,
      backWallHeightM: 6.0,
      widthRatioRange: [0.84, 1.0],
      depthRatioRange: [0.82, 1.0],
      maxRegularSpanM: 24,
      preferredThemes: ['starlight_floating_cloister', 'obsidian_cinder_sanctum', 'mossy_ancient_stone'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL, LABYRINTH_ROOM_TYPES.TREASURE_VAULT],
    });
  }

  buildElevationTerraces(vol, ctx) {
    const { room, theme, vs, sx, floorTopV } = ctx;
    if (room.widthM < 15 || room.depthM < 15) return;
    // Upper North Baroque gallery balcony (+0.50m) with twin Left & Right stepped wings (+0.25m -> +0.50m)
    const galZ1 = Math.min(Math.round(5.0 / vs), Math.floor((room.depthM * 0.30) / vs));
    const hasNorthDoor = room.doorOpenings.north.length > 0;
    if (hasNorthDoor || galZ1 < 10) return;

    for (let z = 5; z <= galZ1; z++) {
      for (let x = 5; x <= sx - 6; x++) {
        const isBalustrade = z === galZ1 && Math.abs(x - (sx >> 1)) >= 8 && (x % 3 !== 0);
        vol.box(x, floorTopV + 1, z, x, floorTopV + 2, z, theme.daisStoneHex || theme.floorA, MAT_MATTE);
        if (isBalustrade) {
          vol.set(x, floorTopV + 3, z, theme.trimMetal, MAT_METAL);
        }
      }
    }
    // Twin symmetrical split stair flights descending South on Left & Right wings
    const wingSpanV = Math.max(6, Math.round(2.4 / vs));
    for (const wingX0 of [7, sx - 8 - wingSpanV]) {
      vol.box(wingX0, floorTopV + 1, galZ1 + 1, wingX0 + wingSpanV, floorTopV + 1, galZ1 + 5, theme.daisStepHex || theme.floorB, MAT_MATTE);
    }
  }

  computeWalkableSlabs(ctx) {
    const slabs = super.computeWalkableSlabs(ctx);
    const { room, baseY } = ctx;
    if (room.widthM >= 15 && room.depthM >= 15 && room.doorOpenings.north.length === 0) {
      const galMaxZ = room.minZ + Math.min(5.0, room.depthM * 0.30);
      slabs.push(
        {
          kind: 'foyer_upper_gallery',
          roomId: room.id,
          blocksHostiles: room.blocksHostiles,
          minX: room.minX + 1.25,
          maxX: room.maxX - 1.25,
          minZ: room.minZ + 1.25,
          maxZ: galMaxZ,
          y: baseY + 0.50,
        },
        {
          kind: 'foyer_left_stair',
          roomId: room.id,
          blocksHostiles: room.blocksHostiles,
          minX: room.minX + 1.75,
          maxX: room.minX + 4.35,
          minZ: galMaxZ,
          maxZ: galMaxZ + 1.35,
          y: baseY + 0.25,
        },
        {
          kind: 'foyer_right_stair',
          roomId: room.id,
          blocksHostiles: room.blocksHostiles,
          minX: room.maxX - 4.35,
          maxX: room.maxX - 1.75,
          minZ: galMaxZ,
          maxZ: galMaxZ + 1.35,
          y: baseY + 0.25,
        }
      );
    }
    return slabs;
  }
}

// 10) 宽幅高低错落机关试炼回廊 (`GauntletPendulumCorridorArchetype`)
export class GauntletPendulumCorridorArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'gauntlet_pendulum_corridor',
      nameZh: '宽幅高低错落机关试炼回廊',
      nameEn: 'Gauntlet Pendulum Corridor',
      defaultCeilingHeightM: 9.5,
      backWallHeightM: 5.5,
      widthRatioRange: [0.88, 1.0],
      depthRatioRange: [0.68, 0.88],
      maxRegularSpanM: 24,
      preferredThemes: ['copper_anvil_lava_forge', 'mossy_ancient_stone', 'obsidian_cinder_sanctum'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.TRAP_GAUNTLET],
    });
  }

  sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme) {
    if (Math.abs(wz - room.centerZ) <= 2.2 && (vx % 10 === 0)) {
      // Iron pendulum/blade track slots inlaid across the gauntlet floor
      return { color: 0x1f2028, mat: MAT_METAL };
    }
    return super.sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme);
  }

  buildElevationTerraces(vol, ctx) {
    // Raised +0.25m flanking tactical timing ledges along North & South margins clear of doorways
    const { room, theme, vs, sx, sz, floorTopV } = ctx;
    for (let x = 10; x <= sx - 11; x++) {
      const wx = room.minX + (x + 0.5) * vs;
      if ((Math.floor(x / 10) & 1) === 0) {
        if (!this.isNearAnyDoorway(wx, room.minZ + 2.0, room, 2.9)) {
          vol.box(x, floorTopV + 1, 5, x, floorTopV + 1, 9, theme.daisStoneHex || theme.floorA, MAT_MATTE);
        }
        if (!this.isNearAnyDoorway(wx, room.maxZ - 2.0, room, 2.9)) {
          vol.box(x, floorTopV + 1, sz - 9, x, floorTopV + 1, sz - 5, theme.daisStoneHex || theme.floorA, MAT_MATTE);
        }
      }
    }
  }
}

// 11) 静谧圣物祭坛中庭 (`ReliquarySanctuaryCourtArchetype`)
export class ReliquarySanctuaryCourtArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'reliquary_sanctuary_court',
      nameZh: '静谧圣物祭坛中庭',
      nameEn: 'Reliquary Sanctuary Court',
      defaultCeilingHeightM: 10.0,
      backWallHeightM: 5.5,
      widthRatioRange: [0.80, 0.98],
      depthRatioRange: [0.80, 0.98],
      maxRegularSpanM: 22,
      preferredThemes: ['starlight_floating_cloister', 'mossy_ancient_stone', 'sunken_bell_aqueduct'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.SAFE_HAVEN, LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL],
    });
  }

  sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme) {
    const d = Math.hypot(wx - room.centerX, wz - room.centerZ);
    if (Math.abs(d - 3.85) < 0.24) {
      return { color: theme.trimMetal || 0xfbbf24, mat: MAT_METAL };
    }
    if (d < 3.85 && (Math.abs(wx - room.centerX) < 0.22 || Math.abs(wz - room.centerZ) < 0.22)) {
      return { color: theme.leyLineHex || 0x7dd3fc, mat: theme.leyLineEmissive ? MAT_EMISSIVE : MAT_METAL };
    }
    return super.sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme);
  }

  buildCoverObstacles(ctx) {
    const { room, theme, baseY, mats, roomGroup, roomBlocks, coverObstacles } = ctx;
    const corners = [
      { x: room.maxX - 2.4, z: room.minZ + 2.4 },
      { x: room.minX + 2.4, z: room.maxZ - 2.4 },
      { x: room.maxX - 2.4, z: room.maxZ - 2.4 },
    ];
    corners.forEach((c, idx) => {
      if (this.isNearAnyDoorway(c.x, c.z, room, 3.0)) return;
      const shrine = buildRoomDecorPropMesh('reliquary_corner_shrine', theme, mats);
      shrine.position.set(c.x, baseY, c.z);
      roomGroup.add(shrine);
      const blk = {
        id: `reliquary_shrine_blk_${room.id}_${idx}`,
        kind: 'reliquary_shrine',
        roomId: room.id,
        active: true,
        minX: c.x - 0.52,
        maxX: c.x + 0.52,
        minZ: c.z - 0.52,
        maxZ: c.z + 0.52,
      };
      roomBlocks.push(blk);
      coverObstacles.push(blk);
    });
  }
}

// 12) 半坍塌巨石断垣古堡大厅 (`CollapsedRuinedKeepArchetype`)
export class CollapsedRuinedKeepArchetype extends LabyrinthSpaceArchetypeBase {
  constructor() {
    super({
      id: 'collapsed_ruined_keep',
      nameZh: '半坍塌巨石断垣古堡大厅',
      nameEn: 'Collapsed Ruined Keep',
      defaultCeilingHeightM: 10.5,
      backWallHeightM: 5.5,
      widthRatioRange: [0.82, 1.0],
      depthRatioRange: [0.82, 1.0],
      maxRegularSpanM: 24,
      preferredThemes: ['mossy_ancient_stone', 'frost_crystal_mirror_hall', 'obsidian_cinder_sanctum'],
      preferredRoomTypes: [LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA, LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE],
    });
  }

  buildElevationTerraces(vol, ctx) {
    // Carve battle-shattered jagged crenellations along the top of North & West walls!
    const { sx, sz, backTopV } = ctx;
    for (let x = 6; x < sx - 6; x++) {
      const drop = Math.max(0, Math.round(Math.sin(x * 0.28) * 3 + Math.cos(x * 0.63) * 2.5));
      if (drop > 0) {
        vol.carve(x, backTopV - drop, 0, x, backTopV, 4);
      }
    }
    for (let z = 6; z < sz - 6; z++) {
      const drop = Math.max(0, Math.round(Math.cos(z * 0.31) * 3 + Math.sin(z * 0.57) * 2.5));
      if (drop > 0) {
        vol.carve(0, backTopV - drop, z, 4, backTopV, z);
      }
    }
  }

  buildCoverObstacles(ctx) {
    const { room, theme, baseY, mats, roomGroup, roomBlocks, coverObstacles } = ctx;
    if (room.widthM < 15 || room.depthM < 15) return;
    const spots = [
      { x: room.centerX - room.widthM * 0.25, z: room.centerZ + room.depthM * 0.22, yaw: 0.22 },
      { x: room.centerX + room.widthM * 0.25, z: room.centerZ - room.depthM * 0.20, yaw: -0.28 },
    ];
    spots.forEach((s, idx) => {
      if (this.isNearAnyDoorway(s.x, s.z, room, 3.2)) return;
      const wallCover = buildRoomDecorPropMesh('ruined_battlement_cover', theme, mats);
      wallCover.position.set(s.x, baseY, s.z);
      wallCover.rotation.y = s.yaw;
      roomGroup.add(wallCover);
      const blk = {
        id: `ruined_cover_${room.id}_${idx}`,
        kind: 'tactical_cover',
        roomId: room.id,
        active: true,
        minX: s.x - 0.85,
        maxX: s.x + 0.85,
        minZ: s.z - 0.48,
        maxZ: s.z + 0.48,
      };
      roomBlocks.push(blk);
      coverObstacles.push(blk);
    });
  }
}

/* ============================================================================
 * Monumental Boss Sanctum Base Class & 6 Distinct Boss Sanctum Subclasses
 * ========================================================================== */

export class BossSanctumArchetypeBase extends LabyrinthSpaceArchetypeBase {
  constructor(config = {}) {
    super({
      ...config,
      category: 'boss_sanctum',
      backWallHeightM: config.backWallHeightM || 8.5,
    });
    this.supportedScaleTiers = Array.isArray(config.supportedScaleTiers)
      ? [...config.supportedScaleTiers]
      : ['duelist'];
    this.primaryScaleTier = config.primaryScaleTier || this.supportedScaleTiers[0];
    this.hasRingMoat = Boolean(config.hasRingMoat);
    this.moatKind = config.moatKind || 'molten_lava_moat';
    this.isOpenSkyFracturedVault = Boolean(config.isOpenSkyFracturedVault);
    this.vaultCrownStyle = config.vaultCrownStyle || 'gothic_oculus';
  }

  sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme) {
    const r = Math.hypot(wx - room.centerX, wz - room.centerZ);
    const clearR = room.clearCenterRadiusM || 12.0;
    // Monumental concentric combat-compass rings inlaid on the arena floor!
    if (Math.abs(r - clearR * 0.92) < 0.34 || Math.abs(r - clearR * 0.52) < 0.28) {
      return {
        color: theme.leyLineEmissive ? theme.leyLineHex : (theme.trimMetal || 0xd4a843),
        mat: theme.leyLineEmissive ? MAT_EMISSIVE : MAT_METAL,
      };
    }
    if (Math.abs(wx - room.centerX) <= 1.65 && wz > room.minZ + 6.0 && wz < room.maxZ - 2.0) {
      return {
        color: mixHexColor(theme.carpetMainHex || 0x7f1d1d, theme.floorA, 0.35),
        mat: MAT_MATTE,
      };
    }
    return super.sampleFloorSurface(vx, vz, sx, sz, wx, wz, room, theme);
  }

  buildSovereignNorthDais(vol, ctx) {
    const { room, theme, baseY, vs, sx, floorTopV } = ctx;
    const clearR = room.clearCenterRadiusM || 12.0;
    // Keep the North Sovereign Dais strictly OUTSIDE the guaranteed `clearCenterRadiusM` obstacle-free arena disc!
    const maxAllowedDaisFrontZ = Math.max(room.minZ + 5.5, room.centerZ - clearR - 0.5);
    const daisDepthM = Math.min(8.5, Math.max(5.0, maxAllowedDaisFrontZ - (room.minZ + 1.25)));
    const daisHalfWidthM = Math.min(room.widthM * 0.24, Math.max(5.5, room.widthM * 0.18));

    const cxV = Math.floor(sx * 0.5);
    const t1HalfV = Math.max(8, Math.round(daisHalfWidthM / vs));
    const t1X0 = Math.max(5, cxV - t1HalfV);
    const t1X1 = Math.min(sx - 6, cxV + t1HalfV - 1);
    const t1Z0 = Math.max(4, Math.round(1.25 / vs));
    const t1Z1 = Math.max(t1Z0 + 6, Math.round((1.25 + daisDepthM) / vs));

    const stepInV = Math.max(2, Math.round(0.85 / vs));
    const t2X0 = t1X0 + stepInV;
    const t2X1 = t1X1 - stepInV;
    const t2Z0 = t1Z0;
    const t2Z1 = Math.max(t2Z0 + 4, t1Z1 - stepInV);

    const t3X0 = t2X0 + stepInV;
    const t3X1 = t2X1 - stepInV;
    const t3Z0 = t1Z0;
    const t3Z1 = Math.max(t3Z0 + 3, t2Z1 - stepInV);

    const daisStone = theme.daisStoneHex || 0x282630;
    const daisTrim = theme.trimMetal || 0xd4a843;

    const paintTier = (x0, x1, z0, z1, vy) => {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          const isEdge = z === z1 || x === x0 || x === x1;
          vol.set(x, vy, z, isEdge ? daisTrim : daisStone, isEdge ? MAT_METAL : MAT_MATTE);
        }
      }
    };

    paintTier(t1X0, t1X1, t1Z0, t1Z1, floorTopV + 1);
    paintTier(t2X0, t2X1, t2Z0, t2Z1, floorTopV + 2);
    paintTier(t3X0, t3X1, t3Z0, t3Z1, floorTopV + 3);

    room.throneDaisMetrics = {
      tier1: {
        minX: room.minX + t1X0 * vs,
        maxX: room.minX + (t1X1 + 1) * vs,
        minZ: room.minZ + t1Z0 * vs,
        maxZ: room.minZ + (t1Z1 + 1) * vs,
        y: baseY + 1 * vs,
      },
      tier2: {
        minX: room.minX + t2X0 * vs,
        maxX: room.minX + (t2X1 + 1) * vs,
        minZ: room.minZ + t2Z0 * vs,
        maxZ: room.minZ + (t2Z1 + 1) * vs,
        y: baseY + 2 * vs,
      },
      tier3: {
        minX: room.minX + t3X0 * vs,
        maxX: room.minX + (t3X1 + 1) * vs,
        minZ: room.minZ + t3Z0 * vs,
        maxZ: room.minZ + (t3Z1 + 1) * vs,
        y: baseY + 3 * vs,
      },
    };
  }

  buildRingMoatAndOuterGallery(vol, ctx) {
    if (!this.hasRingMoat) return;
    const { room, theme, vs, sx, sz, floorTopV, hazardZones } = ctx;
    const clearR = room.clearCenterRadiusM || 24.2;
    const moatInnerR = clearR + 0.35;
    const moatOuterR = moatInnerR + (room.widthM >= 80 ? 3.2 : 2.5);
    const causewayHalfM = Math.max(4.5, (room.doorwayWidthM || 8.0) * 0.55);

    const fluidA =
      this.moatKind === 'molten_lava_moat'
        ? 0xff4500
        : this.moatKind === 'glacial_chasm_moat'
          ? 0x0ea5e9
          : 0x7e22ce;
    const fluidCore =
      this.moatKind === 'molten_lava_moat'
        ? 0xfef08a
        : this.moatKind === 'glacial_chasm_moat'
          ? 0xe0f2fe
          : 0xe879f9;

    for (let vz = 4; vz < sz - 4; vz++) {
      const wz = room.minZ + (vz + 0.5) * vs;
      const lz = wz - room.centerZ;
      for (let vx = 4; vx < sx - 4; vx++) {
        const wx = room.minX + (vx + 0.5) * vs;
        const lx = wx - room.centerX;
        const r = Math.hypot(lx, lz);
        const onCardinalCauseway = Math.abs(lx) <= causewayHalfM || Math.abs(lz) <= causewayHalfM;

        if (r >= moatInnerR && r <= moatOuterR && !onCardinalCauseway) {
          // Carve dramatic recessed hazard ring moat!
          vol.carve(vx, floorTopV - 1, vz, vx, floorTopV, vz);
          const isHot = ((vx * 3 + vz * 5) % 7) === 0;
          vol.set(vx, Math.max(0, floorTopV - 2), vz, isHot ? fluidCore : fluidA, MAT_EMISSIVE);
        } else if (r > moatOuterR && vx > 4 && vx < sx - 4 && vz > 4 && vz < sz - 4) {
          // Elevated outer perimeter combat gallery (+1 voxel step = +0.25m or +0.50m)
          if (!onCardinalCauseway) {
            const isRim = Math.abs(r - moatOuterR) <= vs * 1.3;
            vol.set(
              vx,
              floorTopV + 1,
              vz,
              isRim ? (theme.trimMetal || 0xd4a843) : shadeHexColor(theme.floorA, 1.06),
              isRim ? MAT_METAL : MAT_MATTE
            );
          }
        }
      }
    }

    room.ringMoatMetrics = {
      innerR: moatInnerR,
      outerR: moatOuterR,
      causewayHalfM,
      galleryYOffset: vs,
    };

    hazardZones.push({
      kind: this.moatKind,
      shape: 'annulus',
      cx: room.centerX,
      cz: room.centerZ,
      innerR: moatInnerR,
      outerR: moatOuterR,
      causewayHalfM,
    });
  }

  buildElevationTerraces(vol, ctx) {
    this.buildSovereignNorthDais(vol, ctx);
    this.buildRingMoatAndOuterGallery(vol, ctx);
  }

  buildColonnadeRhythm(ctx) {
    const { room, theme, baseY, mats, roomGroup, roomBlocks, roomLights } = ctx;
    const minPillarR = Math.max(10.8, room.minPillarRadiusM || room.widthM * 0.37);
    const maxWallR = Math.min(room.widthM, room.depthM) * 0.5 - 2.2;
    const ringR = Math.min(maxWallR, Math.max(minPillarR, maxWallR - 1.4));
    const doorHalf = (room.doorwayWidthM || 4.8) * 0.5 + 2.2;

    const isHugeOrColossal = room.bossRoomScaleTier === 'huge_behemoth' || room.bossRoomScaleTier === 'colossal_titan';
    const colCount = room.bossRoomScaleTier === 'colossal_titan' ? 12 : isHugeOrColossal ? 10 : 8;
    const pierHeightM = Math.max(14, (room.ceilingHeight || 18) * 0.88);
    const lightDist = Math.max(46, room.widthM * 0.82);

    for (let i = 0; i < colCount; i++) {
      const ang = (i / colCount) * Math.PI * 2;
      const px = room.centerX + Math.cos(ang) * ringR;
      const pz = room.centerZ + Math.sin(ang) * ringR;

      // Keep South Triumphal Gate & North Sovereign Throne axis 100% clear!
      if (Math.abs(px - room.centerX) < doorHalf && (pz > room.centerZ + ringR * 0.5 || pz < room.centerZ - ringR * 0.55)) {
        continue;
      }
      if (this.isNearAnyDoorway(px, pz, room, doorHalf)) continue;

      if (isHugeOrColossal) {
        const pier = buildRoomDecorPropMesh(`colossal_flying_buttress_pier:${Math.round(pierHeightM)}`, theme, mats);
        pier.position.set(px, baseY, pz);
        pier.rotation.y = Math.atan2(room.centerX - px, room.centerZ - pz);
        roomGroup.add(pier);

        roomBlocks.push({
          id: `sanctum_pier_blk_${room.id}_${i}`,
          kind: 'stone_pillar',
          roomId: room.id,
          radialDistanceM: Number(Math.hypot(px - room.centerX, pz - room.centerZ).toFixed(2)),
          active: true,
          minX: px - 1.35,
          maxX: px + 1.35,
          minZ: pz - 1.35,
          maxZ: pz + 1.35,
        });
      } else {
        this.addFreeStandingPillarWithBlock(ctx, px, baseY, pz, `sanctum_ring_${i}`, (i & 1) === 0, px < room.centerX ? -1 : 1);
      }

      if (i % 2 === 0) {
        roomLights.push({
          kind: 'sanctum_perimeter_beacon',
          roomId: room.id,
          isThrone: true,
          alwaysLit: true,
          colorHex: i % 4 === 0 ? (theme.brazierLightHex || theme.torchFlameHex) : (theme.rimLightHex || theme.torchFlameHex),
          intensity: isHugeOrColossal ? 5.25 : 4.15,
          distance: lightDist,
          decay: isHugeOrColossal ? 1.10 : 1.22,
          x: room.centerX + Math.cos(ang) * (ringR - 2.2),
          y: baseY + (isHugeOrColossal ? 7.5 : 4.2),
          z: room.centerZ + Math.sin(ang) * (ringR - 2.2),
        });
      }
    }
  }

  buildVaultAndSkylight(ctx) {
    const { room, theme, baseY, mats, roomGroup } = ctx;
    const ceilingH = room.ceilingHeight || this.defaultCeilingHeightM;
    const crownRadius = Math.max(8.5, Math.min(room.widthM * 0.36, (room.minPillarRadiusM || 12) * 0.88));

    // Mount overhead vault crown / fractured pantheon oculus at exact `ceilingHeight`!
    const crown = buildRoomDecorPropMesh(
      `monumental_vault_crown_ring:${Math.round(crownRadius)}:${this.vaultCrownStyle}`,
      theme,
      mats
    );
    crown.position.set(room.centerX, baseY + ceilingH - 2.8, room.centerZ);
    roomGroup.add(crown);

    // Colossal Titan Sanctums: mount chain-suspended floating runic obelisks around the high outer sky-rift!
    if (room.bossRoomScaleTier === 'colossal_titan' || this.isOpenSkyFracturedVault) {
      const obeliskR = Math.max(room.minPillarRadiusM || 35, room.widthM * 0.41);
      const obAngles = [-Math.PI * 0.78, -Math.PI * 0.62, -Math.PI * 0.38, -Math.PI * 0.22, Math.PI * 0.82, Math.PI * 0.18];
      room.floatingObelisks = [];
      obAngles.forEach((ang, idx) => {
        const ox = room.centerX + Math.cos(ang) * obeliskR;
        const oz = room.centerZ + Math.sin(ang) * obeliskR;
        const baseObY = baseY + ceilingH - 12.5 + (idx % 2) * 1.4;
        const ob = buildRoomDecorPropMesh('floating_chained_obelisk:1.15', theme, mats);
        ob.position.set(ox, baseObY, oz);
        ob.userData.baseFloatY = baseObY;
        ob.userData.floatPhase = idx * 1.15;
        roomGroup.add(ob);
        room.floatingObelisks.push(ob);
      });
    }
  }

  computeWalkableSlabs(ctx) {
    const { room, baseY } = ctx;
    const slabs = [];

    if (this.hasRingMoat && room.ringMoatMetrics) {
      const { innerR, outerR, causewayHalfM, galleryYOffset } = room.ringMoatMetrics;
      const centralHalf = innerR * 0.94;
      // Central obstacle-free arena slab + 4 wide cardinal stone causeways + outer elevated gallery!
      slabs.push(
        {
          kind: 'sanctum_central_arena',
          roomId: room.id,
          roomType: room.type,
          blocksHostiles: false,
          minX: room.centerX - centralHalf,
          maxX: room.centerX + centralHalf,
          minZ: room.centerZ - centralHalf,
          maxZ: room.centerZ + centralHalf,
          y: baseY,
        },
        {
          kind: 'sanctum_causeway_ns',
          roomId: room.id,
          roomType: room.type,
          blocksHostiles: false,
          minX: room.centerX - causewayHalfM,
          maxX: room.centerX + causewayHalfM,
          minZ: room.minZ + 1.2,
          maxZ: room.maxZ - 0.9,
          y: baseY,
        },
        {
          kind: 'sanctum_causeway_ew',
          roomId: room.id,
          roomType: room.type,
          blocksHostiles: false,
          minX: room.minX + 1.2,
          maxX: room.maxX - 0.9,
          minZ: room.centerZ - causewayHalfM,
          maxZ: room.centerZ + causewayHalfM,
          y: baseY,
        },
        // Outer elevated ring gallery strips (+galleryYOffset)
        {
          kind: 'sanctum_outer_gallery_n',
          roomId: room.id,
          blocksHostiles: false,
          minX: room.minX + 1.3,
          maxX: room.maxX - 1.1,
          minZ: room.minZ + 1.3,
          maxZ: room.centerZ - outerR,
          y: baseY + galleryYOffset,
        },
        {
          kind: 'sanctum_outer_gallery_s',
          roomId: room.id,
          blocksHostiles: false,
          minX: room.minX + 1.3,
          maxX: room.maxX - 1.1,
          minZ: room.centerZ + outerR,
          maxZ: room.maxZ - 1.0,
          y: baseY + galleryYOffset,
        },
        {
          kind: 'sanctum_outer_gallery_w',
          roomId: room.id,
          blocksHostiles: false,
          minX: room.minX + 1.3,
          maxX: Math.max(room.minX + 2.0, room.centerX - outerR),
          minZ: room.minZ + 1.3,
          maxZ: room.maxZ - 1.0,
          y: baseY + galleryYOffset,
        },
        {
          kind: 'sanctum_outer_gallery_e',
          roomId: room.id,
          blocksHostiles: false,
          minX: room.centerX + outerR,
          maxX: room.maxX - 1.1,
          minZ: room.minZ + 1.3,
          maxZ: room.maxZ - 1.0,
          y: baseY + galleryYOffset,
        }
      );
    } else {
      slabs.push({
        kind: 'room_floor',
        roomId: room.id,
        roomType: room.type,
        blocksHostiles: false,
        minX: room.minX + 1.2,
        maxX: room.maxX - 1.0,
        minZ: room.minZ + 1.2,
        maxZ: room.maxZ - 1.0,
        y: baseY,
      });
    }

    this.appendDoorwayThresholdSlabs(ctx, slabs);

    if (room.throneDaisMetrics) {
      for (const [tierKey, dm] of [
        ['throne_dais_tier1', room.throneDaisMetrics.tier1],
        ['throne_dais_tier2', room.throneDaisMetrics.tier2],
        ['throne_dais_tier3', room.throneDaisMetrics.tier3],
      ]) {
        slabs.push({
          kind: tierKey,
          roomId: room.id,
          roomType: room.type,
          blocksHostiles: false,
          minX: dm.minX,
          maxX: dm.maxX,
          minZ: dm.minZ,
          maxZ: dm.maxZ,
          y: dm.y,
        });
      }
    }

    return slabs;
  }
}

// Boss Sanctum 1) 彩绘玫瑰花窗决斗圣堂 (`RoseWindowDuelistSanctumArchetype`)
export class RoseWindowDuelistSanctumArchetype extends BossSanctumArchetypeBase {
  constructor() {
    super({
      id: 'rose_window_duelist_sanctum',
      nameZh: '彩绘玫瑰花窗决斗圣堂',
      nameEn: 'Stained-Rose Window Duelist Sanctum',
      supportedScaleTiers: ['duelist', 'large_elite'],
      primaryScaleTier: 'duelist',
      defaultCeilingHeightM: 14.0,
      backWallHeightM: 7.25,
      hasRingMoat: false,
      vaultCrownStyle: 'gothic_oculus',
      preferredThemes: ['obsidian_cinder_sanctum', 'mossy_ancient_stone', 'sunken_bell_aqueduct'],
    });
  }

  buildVaultAndSkylight(ctx) {
    super.buildVaultAndSkylight(ctx);
    const { room, theme, baseY, mats, roomGroup, roomLights } = ctx;
    const scaleMult = room.widthM >= 40 ? 1.32 : 1.0;
    const roseFacade = buildRoomDecorPropMesh(`stained_rose_window_facade:${scaleMult}`, theme, mats);
    roseFacade.position.set(room.centerX, baseY + 5.8, room.minZ + 0.85);
    roomGroup.add(roseFacade);

    roomLights.push({
      kind: 'stained_rose_window_beam',
      roomId: room.id,
      isThrone: true,
      alwaysLit: true,
      colorHex: 0xf43f5e,
      intensity: 4.4,
      distance: Math.max(38, room.widthM * 0.9),
      decay: 1.2,
      x: room.centerX,
      y: baseY + 8.8,
      z: room.minZ + 3.2,
    });
  }
}

// Boss Sanctum 2) 双阶帝王骸骨王座角斗圣殿 (`ImperialThroneColosseumSanctumArchetype`)
export class ImperialThroneColosseumSanctumArchetype extends BossSanctumArchetypeBase {
  constructor() {
    super({
      id: 'imperial_throne_colosseum_sanctum',
      nameZh: '双阶帝王骸骨王座角斗圣殿',
      nameEn: 'Imperial Bone-Throne Colosseum Sanctum',
      supportedScaleTiers: ['large_elite', 'duelist'],
      primaryScaleTier: 'large_elite',
      defaultCeilingHeightM: 19.0,
      backWallHeightM: 8.25,
      hasRingMoat: false,
      vaultCrownStyle: 'gothic_oculus',
      preferredThemes: ['starlight_floating_cloister', 'obsidian_cinder_sanctum', 'mossy_ancient_stone'],
    });
  }

  buildElevationTerraces(vol, ctx) {
    super.buildElevationTerraces(vol, ctx);
    // Raised outer octagonal colosseum spectator/archer ring gallery outside `clearCenterRadiusM`!
    const { room, theme, vs, sx, sz, floorTopV } = ctx;
    const clearR = (room.clearCenterRadiusM || 14.8) + 0.6;
    const causewayHalfM = Math.max(3.6, (room.doorwayWidthM || 8.0) * 0.55);
    for (let vz = 5; vz < sz - 5; vz++) {
      const wz = room.minZ + (vz + 0.5) * vs;
      const lz = wz - room.centerZ;
      if (wz < room.minZ + 9.5) continue; // preserve North Sovereign Dais apron
      for (let vx = 5; vx < sx - 5; vx++) {
        const wx = room.minX + (vx + 0.5) * vs;
        const lx = wx - room.centerX;
        if (Math.abs(lx) <= causewayHalfM) continue;
        const r = Math.hypot(lx, lz);
        if (r >= clearR) {
          const isStepRim = r < clearR + vs * 1.4;
          vol.set(vx, floorTopV + 1, vz, isStepRim ? theme.trimMetal : theme.floorA, isStepRim ? MAT_METAL : MAT_MATTE);
        }
      }
    }
  }
}

// Boss Sanctum 3) 熔岩环壕巨神锻炉殿 (`MoltenMoatTitanForgeSanctumArchetype`)
export class MoltenMoatTitanForgeSanctumArchetype extends BossSanctumArchetypeBase {
  constructor() {
    super({
      id: 'molten_moat_titan_forge_sanctum',
      nameZh: '熔岩环壕巨神锻炉殿',
      nameEn: 'Molten-Moat Titan Forge Sanctum',
      supportedScaleTiers: ['huge_behemoth'],
      primaryScaleTier: 'huge_behemoth',
      defaultCeilingHeightM: 26.0,
      backWallHeightM: 9.5,
      hasRingMoat: true,
      moatKind: 'molten_lava_moat',
      vaultCrownStyle: 'gothic_oculus',
      preferredThemes: ['copper_anvil_lava_forge', 'obsidian_cinder_sanctum', 'mossy_ancient_stone'],
    });
  }

  buildVaultAndSkylight(ctx) {
    super.buildVaultAndSkylight(ctx);
    const { room, theme, baseY, mats, roomGroup } = ctx;
    const outerR = (room.minPillarRadiusM || 25.4) + 1.2;
    for (const ang of [-Math.PI * 0.72, -Math.PI * 0.28]) {
      const ladle = buildRoomDecorPropMesh('suspended_smelting_crucible', theme, mats);
      ladle.scale.setScalar(2.2);
      ladle.position.set(
        room.centerX + Math.cos(ang) * outerR,
        baseY + 12.5,
        room.centerZ + Math.sin(ang) * outerR
      );
      roomGroup.add(ladle);
    }
  }
}

// Boss Sanctum 4) 冰渊断崖巨兽祭坛 (`GlacialChasmBehemothAltarSanctumArchetype`)
export class GlacialChasmBehemothAltarSanctumArchetype extends BossSanctumArchetypeBase {
  constructor() {
    super({
      id: 'glacial_chasm_behemoth_altar_sanctum',
      nameZh: '冰渊断崖巨兽祭坛',
      nameEn: 'Glacial-Chasm Behemoth Altar Sanctum',
      supportedScaleTiers: ['huge_behemoth'],
      primaryScaleTier: 'huge_behemoth',
      defaultCeilingHeightM: 26.0,
      backWallHeightM: 9.5,
      hasRingMoat: true,
      moatKind: 'glacial_chasm_moat',
      vaultCrownStyle: 'dragon_ribs',
      preferredThemes: ['frost_crystal_mirror_hall', 'starlight_floating_cloister', 'sunken_bell_aqueduct'],
    });
  }

  buildVaultAndSkylight(ctx) {
    super.buildVaultAndSkylight(ctx);
    const { room, theme, baseY, mats, roomGroup } = ctx;
    const outerR = (room.minPillarRadiusM || 25.4) + 1.8;
    for (let k = 0; k < 4; k++) {
      const ang = -Math.PI * 0.8 + (k / 3) * Math.PI * 0.6;
      const geode = buildRoomDecorPropMesh('giant_crystal_geode_cluster', theme, mats);
      geode.scale.setScalar(2.6);
      geode.position.set(
        room.centerX + Math.cos(ang) * outerR,
        baseY + 0.5,
        room.centerZ + Math.sin(ang) * outerR
      );
      roomGroup.add(geode);
    }
  }
}

// Boss Sanctum 5) 裂穹龙脊巅峰露天圣坛 (`SkyPiercingDragonAerieSanctumArchetype`)
export class SkyPiercingDragonAerieSanctumArchetype extends BossSanctumArchetypeBase {
  constructor() {
    super({
      id: 'sky_piercing_dragon_aerie_sanctum',
      nameZh: '裂穹龙脊巅峰露天圣坛',
      nameEn: 'Sky-Piercing Dragon Aerie',
      supportedScaleTiers: ['colossal_titan'],
      primaryScaleTier: 'colossal_titan',
      defaultCeilingHeightM: 37.0,
      backWallHeightM: 10.5,
      hasRingMoat: false,
      isOpenSkyFracturedVault: true,
      vaultCrownStyle: 'dragon_ribs',
      preferredThemes: ['frost_crystal_mirror_hall', 'copper_anvil_lava_forge', 'starlight_floating_cloister'],
    });
  }

  buildElevationTerraces(vol, ctx) {
    super.buildElevationTerraces(vol, ctx);
    // Fractured open-sky mountain-crest parapet along North & West monumental walls!
    const { sx, sz, backTopV } = ctx;
    for (let x = 8; x < sx - 8; x++) {
      const wave = Math.max(0, Math.round(Math.sin(x * 0.14) * 3.5 + Math.cos(x * 0.37) * 2.5));
      if (wave > 0) vol.carve(x, Math.max(6, backTopV - wave), 0, x, backTopV, 4);
    }
    for (let z = 8; z < sz - 8; z++) {
      const wave = Math.max(0, Math.round(Math.cos(z * 0.15) * 3.5 + Math.sin(z * 0.33) * 2.5));
      if (wave > 0) vol.carve(0, Math.max(6, backTopV - wave), z, 4, backTopV, z);
    }
  }
}

// Boss Sanctum 6) 无底深渊环形巨神万神殿 (`ColossalAbyssalPantheonSanctumArchetype`)
export class ColossalAbyssalPantheonSanctumArchetype extends BossSanctumArchetypeBase {
  constructor() {
    super({
      id: 'colossal_abyssal_pantheon_sanctum',
      nameZh: '无底深渊环形巨神万神殿',
      nameEn: 'Colossal Abyssal Pantheon',
      supportedScaleTiers: ['colossal_titan'],
      primaryScaleTier: 'colossal_titan',
      defaultCeilingHeightM: 40.0,
      backWallHeightM: 11.0,
      hasRingMoat: true,
      moatKind: 'bottomless_abyss_moat',
      isOpenSkyFracturedVault: true,
      vaultCrownStyle: 'gothic_oculus',
      preferredThemes: ['obsidian_cinder_sanctum', 'sunken_bell_aqueduct', 'mossy_ancient_stone'],
    });
  }
}

export const REGULAR_ROOM_ARCHETYPE_CLASSES = Object.freeze([
  PillaredBasilicaNaveArchetype,
  AbyssCrossbridgeChasmArchetype,
  MultiTierSunkenAtriumArchetype,
  RotundaAstrolabeVaultArchetype,
  SmeltingCrucibleFoundryArchetype,
  FloodedCloisterCisternArchetype,
  CatacombOssuaryGalleryArchetype,
  CrystallineGeodeCavernArchetype,
  TwinStairGrandFoyerArchetype,
  GauntletPendulumCorridorArchetype,
  ReliquarySanctuaryCourtArchetype,
  CollapsedRuinedKeepArchetype,
]);

export const REGULAR_ROOM_ARCHETYPE_INSTANCES = Object.freeze(
  REGULAR_ROOM_ARCHETYPE_CLASSES.map((Cls) => new Cls())
);

export const REGULAR_ROOM_ARCHETYPE_REGISTRY = Object.freeze(
  REGULAR_ROOM_ARCHETYPE_INSTANCES.reduce((acc, inst) => {
    acc[inst.id] = inst;
    return acc;
  }, {})
);

export const BOSS_SANCTUM_ARCHETYPE_CLASSES = Object.freeze([
  RoseWindowDuelistSanctumArchetype,
  ImperialThroneColosseumSanctumArchetype,
  MoltenMoatTitanForgeSanctumArchetype,
  GlacialChasmBehemothAltarSanctumArchetype,
  SkyPiercingDragonAerieSanctumArchetype,
  ColossalAbyssalPantheonSanctumArchetype,
]);

export const BOSS_SANCTUM_ARCHETYPE_INSTANCES = Object.freeze(
  BOSS_SANCTUM_ARCHETYPE_CLASSES.map((Cls) => new Cls())
);

export const BOSS_SANCTUM_ARCHETYPE_REGISTRY = Object.freeze(
  BOSS_SANCTUM_ARCHETYPE_INSTANCES.reduce((acc, inst) => {
    acc[inst.id] = inst;
    return acc;
  }, {})
);

/* ============================================================================
 * Boss Body-Scale Adaptive Sanctum Solver (`BossBodyScaleSanctumSolver`)
 * Measures 3D Boss bounding-box radius & height and routes dynamically across
 * 4 monumental scale tiers (`duelist`, `large_elite`, `huge_behemoth`, `colossal_titan`)
 * and 6 exclusive Boss Sanctum base classes with guaranteed ZERO wall/pillar clipping!
 * ========================================================================== */

const _BOSS_BOUNDING_CACHE = new Map();

export class BossBodyScaleSanctumSolver {
  static measureBoss3DBoundingMetrics(bossIdOrSpec, options = {}) {
    const spec =
      typeof bossIdOrSpec === 'string'
        ? LABYRINTH_BOSS_CATALOG[bossIdOrSpec]
        : bossIdOrSpec;
    if (!spec) {
      return { bossRadius: 1.5, bossHeight: 4.5, bodyScaleTier: 'duelist' };
    }

    const cacheKey = `${spec.id}::${Number(spec.scale || 1).toFixed(3)}`;
    if (!options.forceRemeasure && _BOSS_BOUNDING_CACHE.has(cacheKey)) {
      return _BOSS_BOUNDING_CACHE.get(cacheKey);
    }

    let measuredRadius = Number(spec.bossRadius) || 0;
    let measuredHeight = Number(spec.bossHeight) || 0;

    try {
      for (const awakenP2 of [false, true]) {
        const probeMesh = buildLabyrinthBoss3DMesh(spec, {
          materials: options.materials || null,
          awakenPhase2: awakenP2,
        });
        probeMesh.updateMatrixWorld(true);
        const box = new THREE.Box3();
        probeMesh.traverse((node) => {
          if (!node.isMesh || node.userData?.isVfxOverlay) return;
          let vis = true;
          let cur = node;
          while (cur) {
            if (!cur.visible) {
              vis = false;
              break;
            }
            cur = cur.parent;
          }
          if (vis) box.expandByObject(node);
        });
        if (!box.isEmpty()) {
          const rSweep = Math.max(
            Math.abs(box.min.x),
            Math.abs(box.max.x),
            Math.abs(box.min.z),
            Math.abs(box.max.z)
          );
          const hTotal = Math.max(0.5, box.max.y - Math.min(0, box.min.y));
          if (rSweep > measuredRadius) measuredRadius = rSweep;
          if (hTotal > measuredHeight) measuredHeight = hTotal;
        }
      }
    } catch (_err) {
      // Fallback to catalog annotations if headless geometry probe fails
    }

    measuredRadius = Number(Math.max(0.9, measuredRadius).toFixed(2));
    measuredHeight = Number(Math.max(2.5, measuredHeight).toFixed(2));
    const bodyScaleTier = BossBodyScaleSanctumSolver.classifyBodyScaleTier(
      measuredRadius,
      spec.bodyScaleTier || null
    );

    const metrics = Object.freeze({
      bossId: spec.id,
      bossRadius: measuredRadius,
      bossHeight: measuredHeight,
      bodyScaleTier,
    });
    _BOSS_BOUNDING_CACHE.set(cacheKey, metrics);
    return metrics;
  }

  static classifyBodyScaleTier(bossRadiusM, explicitTier = null) {
    if (explicitTier && BOSS_BODY_SCALE_TIERS[explicitTier]) {
      return explicitTier;
    }
    const r = Number(bossRadiusM) || 1.4;
    if (r < 1.8) return 'duelist';
    if (r <= 3.2) return 'large_elite';
    if (r <= 5.2) return 'huge_behemoth';
    return 'colossal_titan';
  }

  static solveSanctumForBoss(
    bossIdOrSpec,
    { themeId = 'mossy_ancient_stone', rng = null, forcedSanctumArchetypeId = null, materials = null } = {}
  ) {
    const spec =
      typeof bossIdOrSpec === 'string'
        ? LABYRINTH_BOSS_CATALOG[bossIdOrSpec] || LABYRINTH_BOSS_LIST[0]
        : bossIdOrSpec || LABYRINTH_BOSS_LIST[0];

    const measured = BossBodyScaleSanctumSolver.measureBoss3DBoundingMetrics(spec, { materials });
    const tierKey = measured.bodyScaleTier;
    const tierStd = BOSS_BODY_SCALE_TIERS[tierKey] || BOSS_BODY_SCALE_TIERS.duelist;

    // Choose Boss Sanctum Archetype among compatible sanctum base classes (theme-weighted + seeded variety!)
    let sanctumArchetype =
      forcedSanctumArchetypeId && BOSS_SANCTUM_ARCHETYPE_REGISTRY[forcedSanctumArchetypeId]
        ? BOSS_SANCTUM_ARCHETYPE_REGISTRY[forcedSanctumArchetypeId]
        : null;

    if (!sanctumArchetype) {
      const compatible = BOSS_SANCTUM_ARCHETYPE_INSTANCES.filter((a) =>
        a.supportedScaleTiers.includes(tierKey)
      );
      const pool = compatible.length > 0 ? compatible : BOSS_SANCTUM_ARCHETYPE_INSTANCES;
      if (rng) {
        // Weighted seeded selection so both variants of each tier emerge organically across seeds!
        const weighted = [];
        for (const cand of pool) {
          const themeBonus = cand.preferredThemes.includes(themeId) ? 2 : 1;
          const primaryBonus = cand.primaryScaleTier === tierKey ? 1 : 0;
          const copies = themeBonus + primaryBonus;
          for (let c = 0; c < copies; c++) weighted.push(cand);
        }
        sanctumArchetype = rng.pick(weighted) || pool[0];
      } else {
        sanctumArchetype =
          pool.find((a) => a.preferredThemes.includes(themeId) && a.primaryScaleTier === tierKey) ||
          pool[0];
      }
    }

    // Dynamic span & ceiling interpolation for colossal_titan (`82m ~ 92m` wide, `34m ~ 40m` tall!)
    let widthM = tierStd.widthM;
    let depthM = tierStd.depthM;
    let ceilingHeight = tierStd.ceilingHeight;
    let recommendedCameraDistance = tierStd.recommendedCameraDistance;

    if (tierKey === 'colossal_titan') {
      const rNorm = Math.min(1, Math.max(0, (measured.bossRadius - 5.2) / 4.1));
      const rawSpan = 84 + Math.round(rNorm * 8); // 84m .. 92m (even 2m increments)
      widthM = Math.min(92, Math.max(82, Math.floor(rawSpan / 2) * 2));
      if (sanctumArchetype.id === 'colossal_abyssal_pantheon_sanctum') {
        widthM = Math.min(92, Math.max(86, widthM));
      }
      depthM = widthM;
      ceilingHeight =
        sanctumArchetype.id === 'colossal_abyssal_pantheon_sanctum'
          ? Math.min(40, Math.round(38 + rNorm * 2))
          : Math.min(39, Math.round(35 + rNorm * 3));
      recommendedCameraDistance = Number((46.0 + rNorm * 10.0).toFixed(1)); // 46m .. 56m (strictly inside 38m~56m!)
    }

    const clearCenterRadiusM =
      tierKey === 'colossal_titan'
        ? Number((widthM * 0.40).toFixed(2))
        : tierStd.clearCenterRadiusM;
    const minPillarRadiusM =
      tierKey === 'colossal_titan'
        ? Number(Math.max(35.0, clearCenterRadiusM + 1.4).toFixed(2))
        : tierStd.minPillarRadiusM;
    const arenaRadius = Number((widthM * 0.47).toFixed(2));

    return Object.freeze({
      bossId: spec.id,
      bossNameZh: spec.nameZh,
      bossRadius: measured.bossRadius,
      bossHeight: measured.bossHeight,
      bodyScaleTier: tierKey,
      bossRoomScaleTier: tierKey,
      tierNameZh: tierStd.nameZh,
      sanctumArchetypeId: sanctumArchetype.id,
      sanctumArchetypeClass: sanctumArchetype.className,
      sanctumNameZh: sanctumArchetype.nameZh,
      sanctumNameEn: sanctumArchetype.nameEn,
      sanctumInstance: sanctumArchetype,
      widthM,
      depthM,
      ceilingHeight,
      arenaRadius,
      clearCenterRadiusM,
      clearCenterDiameterM: Number((clearCenterRadiusM * 2).toFixed(2)),
      minPillarRadiusM,
      bossRadialMarginM: Number((clearCenterRadiusM - measured.bossRadius).toFixed(2)),
      doorwayWidthM: tierStd.doorwayWidthM,
      doorwayHeightM: tierStd.doorwayHeightM,
      approachCorridorWidthM: tierStd.approachCorridorWidthM,
      recommendedCameraDistance,
      recommendedCameraPitch: tierStd.recommendedCameraPitch,
      activeLightBudget: tierStd.activeLightBudget,
      lightThrowDistanceM: tierStd.lightThrowDistanceM,
      fogDensityInSanctum: tierStd.fogDensity,
      fogNearInSanctum: tierStd.fogNear,
      fogFarInSanctum: tierStd.fogFar,
    });
  }
}


/* ============================================================================
 * 7D. Macro Floor Spatial Topology Planners (`LabyrinthFloorTopologyBase` + 4 Subclasses)
 *     Breaks fixed symmetric box grids into 4 organic architectural & geological topologies:
 *       1) `SpiralDescentChasmTopology`   (环绕中央无底深渊螺旋盘旋下降的悬崖栈道式拓扑)
 *       2) `BranchingCavernousVeinTopology` (非正交蜿蜒矿脉/海蚀溶洞分叉式有机拓扑，带斜向拱廊与高低栈桥)
 *       3) `CitadelCourtyardWingTopology` (双翼回廊拱卫内廷禁苑的不对称古堡拓扑)
 *       4) `CathedralProcessionalTopology` (礼拜长廊与耳堂密室交错的圣堂拓扑)
 * ========================================================================== */

function snapEven2M(v) {
  return Math.round(v / 2) * 2;
}

function snapQuarterVoxelM(v) {
  return Math.round(v * 4) / 4;
}

function resolveHostileEcologyForTheme(themeId, explicitFactionId = null) {
  if (explicitFactionId && LABYRINTH_HOSTILE_FACTION_ECOLOGIES[explicitFactionId]) {
    return LABYRINTH_HOSTILE_FACTION_ECOLOGIES[explicitFactionId];
  }
  const theme = LABYRINTH_ARCHITECTURAL_THEMES[themeId];
  if (theme?.hostileFactionId && LABYRINTH_HOSTILE_FACTION_ECOLOGIES[theme.hostileFactionId]) {
    return LABYRINTH_HOSTILE_FACTION_ECOLOGIES[theme.hostileFactionId];
  }
  const fallbackByTheme = {
    mossy_ancient_stone: 'ironjaw_orc_marauders',
    copper_anvil_lava_forge: 'cinder_obsidian_cult',
    frost_crystal_mirror_hall: 'frostbone_behemoth_horde',
    obsidian_cinder_sanctum: 'cinder_obsidian_cult',
    starlight_floating_cloister: 'sunken_bell_undead_choir',
    sunken_bell_aqueduct: 'corsair_blackwake_armada',
  };
  const fid = fallbackByTheme[themeId] || 'cinder_obsidian_cult';
  return LABYRINTH_HOSTILE_FACTION_ECOLOGIES[fid];
}

export class LabyrinthFloorTopologyBase {
  constructor(config = {}) {
    this.id = String(config.id || 'base_floor_topology');
    this.className = this.constructor.name;
    this.nameZh = String(config.nameZh || '基准迷宫拓扑');
    this.nameEn = String(config.nameEn || 'Base Floor Topology');
    this.preferredThemes = Array.isArray(config.preferredThemes) ? [...config.preferredThemes] : [];
    this.preferredFactions = Array.isArray(config.preferredFactions) ? [...config.preferredFactions] : [];
    this.defaultCorridorStyle = String(config.defaultCorridorStyle || 'orthogonal_vault');
    this.supportsDiagonalGalleries = Boolean(config.supportsDiagonalGalleries);
    this.elevationRangeM = config.elevationRangeM || [-2.0, 2.0];
  }

  /**
   * Generates raw non-overlapping leaf slots `[{ cx, cz, w, d, elevationOffsetM, zoneTag, orderHint }]`
   * in local coordinates around `(0, 0)` before global translation to `origin`.
   */
  generateOrganicLeafSlots(_ctx) {
    return [];
  }

  /**
   * Resolves pairwise leaf separation so NO two room leaves ever overlap (`minGapM >= 4.0m`),
   * while respecting optional central void exclusion zones (e.g., abyss chasm or inner courtyard).
   */
  enforceZeroLeafOverlap(slots, voidConstraint = null, minGapM = 8.0) {
    const n = slots.length;
    for (let iter = 0; iter < 96; iter++) {
      let moved = false;

      if (voidConstraint) {
        for (let i = 0; i < n; i++) {
          const s = slots[i];
          if (voidConstraint.kind === 'circle') {
            const dx = s.cx - (voidConstraint.cx || 0);
            const dz = s.cz - (voidConstraint.cz || 0);
            const dist = Math.hypot(dx, dz);
            const reqR = voidConstraint.radiusM + Math.hypot(s.w * 0.5, s.d * 0.5) * 0.72 + 2.0;
            if (dist < reqR) {
              const ang = dist > 0.05 ? Math.atan2(dz, dx) : (i / Math.max(1, n)) * Math.PI * 2;
              s.cx = (voidConstraint.cx || 0) + Math.cos(ang) * (reqR + 1.0);
              s.cz = (voidConstraint.cz || 0) + Math.sin(ang) * (reqR + 1.0);
              moved = true;
            }
          } else if (voidConstraint.kind === 'rect') {
            const halfW = s.w * 0.5 + 2.0;
            const halfD = s.d * 0.5 + 2.0;
            const vMinX = voidConstraint.minX - halfW;
            const vMaxX = voidConstraint.maxX + halfW;
            const vMinZ = voidConstraint.minZ - halfD;
            const vMaxZ = voidConstraint.maxZ + halfD;
            if (s.cx > vMinX && s.cx < vMaxX && s.cz > vMinZ && s.cz < vMaxZ) {
              const penLeft = Math.abs(s.cx - vMinX);
              const penRight = Math.abs(vMaxX - s.cx);
              const penNorth = Math.abs(s.cz - vMinZ);
              const penSouth = Math.abs(vMaxZ - s.cz);
              const minPen = Math.min(penLeft, penRight, penNorth, penSouth);
              if (minPen === penLeft) s.cx = vMinX - 1.0;
              else if (minPen === penRight) s.cx = vMaxX + 1.0;
              else if (minPen === penNorth) s.cz = vMinZ - 1.0;
              else s.cz = vMaxZ + 1.0;
              moved = true;
            }
          }
        }
      }

      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = slots[i];
          const b = slots[j];
          const reqX = (a.w + b.w) * 0.5 + minGapM;
          const reqZ = (a.d + b.d) * 0.5 + minGapM;
          const dx = b.cx - a.cx;
          const dz = b.cz - a.cz;
          const overlapX = reqX - Math.abs(dx);
          const overlapZ = reqZ - Math.abs(dz);
          if (overlapX > 0 && overlapZ > 0) {
            if (overlapX <= overlapZ) {
              const sgn = dx >= 0 ? 1 : -1;
              const push = overlapX * 0.52 + 0.6;
              a.cx -= sgn * push;
              b.cx += sgn * push;
            } else {
              const sgn = dz >= 0 ? 1 : -1;
              const push = overlapZ * 0.52 + 0.6;
              a.cz -= sgn * push;
              b.cz += sgn * push;
            }
            moved = true;
          }
        }
      }

      if (!moved) break;
    }

    // Snap final leaf coordinates to clean 2m grid and run one crisp integer verify pass
    for (let i = 0; i < n; i++) {
      const s = slots[i];
      s.w = Math.max(24, snapEven2M(s.w));
      s.d = Math.max(24, snapEven2M(s.d));
      s.x = snapEven2M(s.cx - s.w * 0.5);
      s.z = snapEven2M(s.cz - s.d * 0.5);
      s.cx = s.x + s.w * 0.5;
      s.cz = s.z + s.d * 0.5;
      s.elevationOffsetM = snapQuarterVoxelM(s.elevationOffsetM || 0);
    }

    for (let pass = 0; pass < 40; pass++) {
      let fixed = false;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = slots[i];
          const b = slots[j];
          const gap = 6;
          const ox = Math.min(a.x + a.w + gap, b.x + b.w + gap) - Math.max(a.x, b.x);
          const oz = Math.min(a.z + a.d + gap, b.z + b.d + gap) - Math.max(a.z, b.z);
          if (ox > 0 && oz > 0) {
            if (ox <= oz) {
              const shift = snapEven2M(ox + 2);
              if (b.cx >= a.cx) b.x += shift;
              else a.x += shift;
            } else {
              const shift = snapEven2M(oz + 2);
              if (b.cz >= a.cz) b.z += shift;
              else a.z += shift;
            }
            a.cx = a.x + a.w * 0.5;
            a.cz = a.z + a.d * 0.5;
            b.cx = b.x + b.w * 0.5;
            b.cz = b.z + b.d * 0.5;
            fixed = true;
          }
        }
      }
      if (!fixed) break;
    }

    return slots;
  }

  createRoomRecordFromSlot(slot, idx, origin, rng) {
    const pad = 2;
    const maxW = Math.min(24, Math.max(12, slot.w - pad * 2));
    const maxD = Math.min(24, Math.max(12, slot.d - pad * 2));
    const rw = Math.max(12, snapEven2M(rng.int(Math.max(12, Math.floor(maxW * 0.74)), maxW)));
    const rd = Math.max(12, snapEven2M(rng.int(Math.max(12, Math.floor(maxD * 0.74)), maxD)));

    const slackX = Math.max(0, slot.w - pad * 2 - rw);
    const slackZ = Math.max(0, slot.d - pad * 2 - rd);
    const offX = pad + snapEven2M(rng.int(0, slackX));
    const offZ = pad + snapEven2M(rng.int(0, slackZ));

    const minX = origin.x + slot.x + offX;
    const minZ = origin.z + slot.z + offZ;
    const maxX = minX + rw;
    const maxZ = minZ + rd;
    const elev = snapQuarterVoxelM(slot.elevationOffsetM || 0);

    return {
      index: idx,
      id: `room_${idx + 1}`,
      type: LABYRINTH_ROOM_TYPES.TRAP_GAUNTLET,
      nameZh: '迷宫回廊室',
      topologyId: this.id,
      topologyZoneTag: slot.zoneTag || 'main_route',
      elevationOffsetM: elev,
      floorY: origin.y + elev,
      leaf: {
        x: slot.x,
        z: slot.z,
        w: slot.w,
        d: slot.d,
      },
      minX,
      maxX,
      minZ,
      maxZ,
      widthM: rw,
      depthM: rd,
      centerX: (minX + maxX) * 0.5,
      centerZ: (minZ + maxZ) * 0.5,
      doorOpenings: { north: [], south: [], east: [], west: [] },
      blocksHostiles: false,
      antiCrystalLocked: false,
      ambushCleared: false,
      puzzleSolved: false,
      discovered: idx === 0,
      secretWallMechId: null,
      portcullisGateIds: [],
      trapIds: [],
      prismIds: [],
      chestIds: [],
      hostileSpawns: [],
    };
  }

  buildTopologyEdges(rooms, slots, extraLoopProb, rng) {
    const n = rooms.length;
    const edges = [];
    const adjacency = Array.from({ length: n }, () => []);
    const usedKey = new Set();
    const parent = Array.from({ length: n }, (_, i) => i);
    const find = (x) => {
      let cur = x;
      while (parent[cur] !== cur) cur = parent[cur];
      return cur;
    };

    const addEdge = (u, v, styleOverride = null, allowUnionCheck = false) => {
      if (u === v || u < 0 || v < 0 || u >= n || v >= n) return false;
      const key = `${Math.min(u, v)}:${Math.max(u, v)}`;
      if (usedKey.has(key)) return false;
      if (allowUnionCheck && find(u) === find(v)) return false;
      parent[find(u)] = find(v);
      usedKey.add(key);
      const dzElev = Math.abs((rooms[u].elevationOffsetM || 0) - (rooms[v].elevationOffsetM || 0));
      const style =
        styleOverride ||
        (this.supportsDiagonalGalleries && dzElev >= 0.75
          ? 'elevated_trestle_bridge'
          : this.defaultCorridorStyle);
      edges.push({
        u,
        v,
        isSecret: false,
        corridorStyle: style,
      });
      adjacency[u].push(v);
      adjacency[v].push(u);
      return true;
    };

    // 1. Honor explicit topological spine / branch links generated by the subclass!
    for (let i = 0; i < n; i++) {
      const explicitLinks = slots[i]?.connectTo || [];
      for (const link of explicitLinks) {
        const targetIdx = typeof link === 'number' ? link : link.target;
        const linkStyle = typeof link === 'object' ? link.style : null;
        addEdge(i, targetIdx, linkStyle, false);
      }
    }

    // 2. Guarantee 100% graph connectivity via shortest Euclidean MST bridge fallback
    const allPairs = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const d = Math.hypot(rooms[i].centerX - rooms[j].centerX, rooms[i].centerZ - rooms[j].centerZ);
        allPairs.push({ u: i, v: j, d });
      }
    }
    allPairs.sort((a, b) => a.d - b.d);

    for (const p of allPairs) {
      if (find(p.u) !== find(p.v)) {
        addEdge(p.u, p.v, null, true);
      }
    }

    // 3. Organic tactical loops / cross-bridges (bounded degree <= 3 so layouts stay legible, not spaghetti!)
    for (const p of allPairs) {
      if (p.d > 68) break;
      const key = `${p.u}:${p.v}`;
      if (usedKey.has(key)) continue;
      if (adjacency[p.u].length < 3 && adjacency[p.v].length < 3 && rng.chance(extraLoopProb * 0.75)) {
        const loopStyle =
          this.id === 'spiral_descent_chasm'
            ? 'chasm_suspension_bridge'
            : this.supportsDiagonalGalleries
              ? 'elevated_trestle_bridge'
              : this.defaultCorridorStyle;
        addEdge(p.u, p.v, loopStyle, false);
      }
    }

    return { edges, adjacency };
  }

  planFloorLayout(ctx) {
    const { tierSpec, regularRoomCount, origin, bossSanctumSpec, rng } = ctx;
    const { slots, voidConstraint, entranceSlotIdx, antechamberSlotIdx, macroVoidFeature } =
      this.generateOrganicLeafSlots(ctx);

    this.enforceZeroLeafOverlap(slots, voidConstraint, 4.5);

    const rooms = slots.map((slot, idx) => this.createRoomRecordFromSlot(slot, idx, origin, rng));
    const { edges, adjacency } = this.buildTopologyEdges(
      rooms,
      slots,
      tierSpec.extraLoopProbability,
      rng.fork('topology_graph')
    );

    let entranceIdx =
      typeof entranceSlotIdx === 'number' && entranceSlotIdx >= 0 && entranceSlotIdx < rooms.length
        ? entranceSlotIdx
        : 0;
    if (typeof entranceSlotIdx !== 'number') {
      let bestSouthZ = -Infinity;
      for (let i = 0; i < rooms.length; i++) {
        if (rooms[i].centerZ > bestSouthZ) {
          bestSouthZ = rooms[i].centerZ;
          entranceIdx = i;
        }
      }
    }

    // BFS depth from entrance
    const depth = new Int32Array(rooms.length).fill(-1);
    const q = [entranceIdx];
    depth[entranceIdx] = 0;
    for (let h = 0; h < q.length; h++) {
      const cur = q[h];
      for (const nxt of adjacency[cur]) {
        if (depth[nxt] === -1) {
          depth[nxt] = depth[cur] + 1;
          q.push(nxt);
        }
      }
    }

    let antechamberIdx =
      typeof antechamberSlotIdx === 'number' &&
      antechamberSlotIdx >= 0 &&
      antechamberSlotIdx < rooms.length &&
      antechamberSlotIdx !== entranceIdx
        ? antechamberSlotIdx
        : -1;

    if (antechamberIdx === -1) {
      let bestScore = -Infinity;
      for (let i = 0; i < rooms.length; i++) {
        if (i === entranceIdx) continue;
        const northBonus = (origin.z - rooms[i].minZ) * 0.32;
        const score = depth[i] * 3.8 + northBonus;
        if (score > bestScore) {
          bestScore = score;
          antechamberIdx = i;
        }
      }
    }
    if (antechamberIdx < 0) antechamberIdx = rooms.length - 1;

    // Place Boss Body-Scale Adaptive Monumental Sanctum cleanly North of all exploration rooms!
    const minRegularZ = rooms.reduce((acc, r) => Math.min(acc, r.minZ), origin.z);
    const triumphalBridgeSpanM =
      bossSanctumSpec.bossRoomScaleTier === 'colossal_titan'
        ? 20
        : bossSanctumSpec.bossRoomScaleTier === 'huge_behemoth'
          ? 18
          : 14;
    const sanctumMaxZ = Math.floor((minRegularZ - triumphalBridgeSpanM) / 2) * 2;
    const sanctumMinZ = sanctumMaxZ - bossSanctumSpec.depthM;
    const sanctumCenterX = snapEven2M(rooms[antechamberIdx].centerX);
    const sanctumMinX = sanctumCenterX - bossSanctumSpec.widthM * 0.5;
    const sanctumMaxX = sanctumCenterX + bossSanctumSpec.widthM * 0.5;
    const bossElevOffsetM = snapQuarterVoxelM(rooms[antechamberIdx].elevationOffsetM || 0);

    const bossRoomIdx = rooms.length;
    const bossRoom = {
      index: bossRoomIdx,
      id: `room_${bossRoomIdx + 1}`,
      type: LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE,
      nameZh: bossSanctumSpec.sanctumNameZh,
      topologyId: this.id,
      topologyZoneTag: 'boss_sanctum_apex',
      elevationOffsetM: bossElevOffsetM,
      floorY: origin.y + bossElevOffsetM,
      leaf: {
        x: sanctumMinX - origin.x - 4,
        z: sanctumMinZ - origin.z - 4,
        w: bossSanctumSpec.widthM + 8,
        d: bossSanctumSpec.depthM + 8,
      },
      minX: sanctumMinX,
      maxX: sanctumMaxX,
      minZ: sanctumMinZ,
      maxZ: sanctumMaxZ,
      widthM: bossSanctumSpec.widthM,
      depthM: bossSanctumSpec.depthM,
      centerX: sanctumCenterX,
      centerZ: (sanctumMinZ + sanctumMaxZ) * 0.5,
      doorOpenings: { north: [], south: [], east: [], west: [] },
      blocksHostiles: false,
      antiCrystalLocked: false,
      ambushCleared: false,
      puzzleSolved: false,
      discovered: false,
      secretWallMechId: null,
      portcullisGateIds: [],
      trapIds: [],
      prismIds: [],
      chestIds: [],
      hostileSpawns: [],
      archetypeInstance: bossSanctumSpec.sanctumInstance,
      archetypeId: bossSanctumSpec.sanctumArchetypeId,
      archetypeClass: bossSanctumSpec.sanctumArchetypeClass,
      archetypeNameZh: bossSanctumSpec.sanctumNameZh,
      bossRoomScaleTier: bossSanctumSpec.bossRoomScaleTier,
      arenaRadius: bossSanctumSpec.arenaRadius,
      ceilingHeight: bossSanctumSpec.ceilingHeight,
      clearCenterRadiusM: bossSanctumSpec.clearCenterRadiusM,
      minPillarRadiusM: bossSanctumSpec.minPillarRadiusM,
      doorwayWidthM: bossSanctumSpec.doorwayWidthM,
      doorwayHeightM: bossSanctumSpec.doorwayHeightM,
      recommendedCameraDistance: bossSanctumSpec.recommendedCameraDistance,
      recommendedCameraPitch: bossSanctumSpec.recommendedCameraPitch,
      bossSanctumSpec,
    };

    rooms.push(bossRoom);
    adjacency.push([antechamberIdx]);
    adjacency[antechamberIdx].push(bossRoomIdx);
    edges.push({
      u: antechamberIdx,
      v: bossRoomIdx,
      isSecret: false,
      isTriumphalBossApproach: true,
      corridorStyle: 'triumphal_boss_causeway',
      corridorWidthM: bossSanctumSpec.approachCorridorWidthM,
    });

    return {
      topologyId: this.id,
      topologyClassName: this.className,
      topologyNameZh: this.nameZh,
      rooms,
      edges,
      adjacency,
      entranceIdx,
      antechamberIdx,
      bossRoomIdx,
      macroVoidFeature: macroVoidFeature || null,
    };
  }

  isVoidPointClearOfRoomsAndCorridors(wx, wz, rooms, corridors, clearanceM = 4.5) {
    for (const r of rooms) {
      if (
        wx >= r.minX - clearanceM &&
        wx <= r.maxX + clearanceM &&
        wz >= r.minZ - clearanceM &&
        wz <= r.maxZ + clearanceM
      ) {
        return false;
      }
    }
    for (const c of corridors || []) {
      for (const s of c.segments || []) {
        if (
          wx >= s.minX - clearanceM &&
          wx <= s.maxX + clearanceM &&
          wz >= s.minZ - clearanceM &&
          wz <= s.maxZ + clearanceM
        ) {
          return false;
        }
      }
    }
    return true;
  }

  buildMacroSetPiece3D(_ctx) {
    return null;
  }
}

/**
 * 1) SpiralDescentChasmTopology — 环绕中央无底深渊螺旋盘旋下降的悬崖栈道式拓扑
 */
export class SpiralDescentChasmTopology extends LabyrinthFloorTopologyBase {
  constructor() {
    super({
      id: 'spiral_descent_chasm',
      nameZh: '环渊螺旋悬崖栈道拓扑',
      nameEn: 'Spiral Descent Abyssal Chasm Topology',
      preferredThemes: [
        'volcanic_obsidian_crucible_abyss',
        'frostbone_glacial_behemoth_lair',
        'copper_anvil_lava_forge',
        'obsidian_cinder_sanctum',
      ],
      preferredFactions: ['cinder_obsidian_cult', 'frostbone_behemoth_horde'],
      defaultCorridorStyle: 'cliff_catwalk',
      supportsDiagonalGalleries: true,
      elevationRangeM: [-4.5, 0.0],
    });
  }

  generateOrganicLeafSlots({ tierSpec, regularRoomCount, rng }) {
    const n = Math.max(5, regularRoomCount);
    const chasmRadiusM = Math.max(18, Math.round(tierSpec.canvasWidthM * 0.14));
    const chirality = rng.chance(0.5) ? 1 : -1;
    const totalTurns = n <= 8 ? 1.18 : n <= 16 ? 1.55 : 1.95;
    const outerStartR = Math.max(chasmRadiusM + 26, tierSpec.canvasWidthM * 0.34);
    const innerEndR = Math.max(chasmRadiusM + 22, outerStartR * 0.78);
    const maxDescentM = n <= 8 ? 2.75 : n <= 16 ? 3.75 : 4.5;

    const slots = [];
    for (let i = 0; i < n; i++) {
      const t = i / Math.max(1, n - 1);
      // Start at South (+Z, angle = PI/2) and spiral around the bottomless central chasm ending North (-Z)!
      const theta = Math.PI * 0.5 + chirality * t * totalTurns * Math.PI * 2;
      const rad = outerStartR + (innerEndR - outerStartR) * t + rng.range(-3.0, 3.0);
      const cx = Math.cos(theta) * rad;
      const cz = Math.sin(theta) * rad;
      const elev = -snapQuarterVoxelM(t * maxDescentM);
      const connectTo = [];
      if (i > 0) {
        connectTo.push({ target: i - 1, style: 'cliff_catwalk' });
      }
      // Cross-tier cliff suspension bridge between outer and inner spiral turns
      if (i >= 5 && i % 5 === 0 && i - 4 >= 0) {
        connectTo.push({ target: i - 4, style: 'chasm_suspension_bridge' });
      }
      slots.push({
        cx,
        cz,
        w: rng.int(26, 30),
        d: rng.int(26, 30),
        elevationOffsetM: elev,
        zoneTag: i === 0 ? 'spiral_upper_rim' : i === n - 1 ? 'spiral_abyss_ledge' : 'spiral_cliff_terrace',
        connectTo,
      });
    }

    // Force deepest spiral chamber to sit cleanly on the Northern cliff edge facing the Boss Sanctum
    let northIdx = n - 1;
    let minZVal = Infinity;
    for (let i = Math.max(1, Math.floor(n * 0.55)); i < n; i++) {
      if (slots[i].cz < minZVal) {
        minZVal = slots[i].cz;
        northIdx = i;
      }
    }

    return {
      slots,
      entranceSlotIdx: 0,
      antechamberSlotIdx: northIdx,
      voidConstraint: { kind: 'circle', cx: 0, cz: 0, radiusM: chasmRadiusM },
      macroVoidFeature: {
        kind: 'bottomless_central_chasm',
        chasmRadiusM,
        maxDescentM,
        chirality,
      },
    };
  }

  buildMacroSetPiece3D({ origin, theme, mats, rooms, corridors, macroVoidFeature, lightAnchors }) {
    const chasmR = Math.min(20, Math.max(11, (macroVoidFeature?.chasmRadiusM || 18) - 4));
    if (!this.isVoidPointClearOfRoomsAndCorridors(origin.x, origin.z, rooms, corridors, chasmR * 0.72)) {
      return null;
    }
    const group = new THREE.Group();
    group.name = 'TopologySetPiece_SpiralCentralAbyssChasm';
    const vs = 0.5;
    const halfG = Math.ceil((chasmR + 3.5) / vs);
    const dim = halfG * 2;
    const vol = new MicroVoxelVolume(dim, 16, dim);
    const glowHex = theme.channelFluidHex || theme.leyLineHex || 0xff3b00;
    const coreHex = theme.channelCoreHex || theme.brazierCoreHex || 0xfef08a;

    for (let vz = 0; vz < dim; vz++) {
      const dz = (vz + 0.5 - halfG) * vs;
      for (let vx = 0; vx < dim; vx++) {
        const dx = (vx + 0.5 - halfG) * vs;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const jag = Math.sin(ang * 7.0) * 1.1 + Math.cos(ang * 11.0) * 0.65;
        if (r >= chasmR - 2.2 + jag && r <= chasmR + 1.4 + jag) {
          const spireH = 4 + Math.max(0, Math.round(Math.sin(ang * 5.0) * 4));
          vol.box(vx, 2, vz, vx, 2 + spireH, vz, theme.wallAlt, MAT_MATTE);
          if (spireH >= 7 && ((vx + vz) & 3) === 0) {
            vol.set(vx, 3 + spireH, vz, glowHex, MAT_EMISSIVE);
          }
        } else if (r < chasmR - 3.0 + jag && ((vx * 5 + vz * 7) % 19 === 0)) {
          // Deep abyssal magma / soulfire / bioluminescent fumarole vents glowing from the chasm depths
          vol.box(vx, 0, vz, vx, 1, vz, ((vx + vz) & 1) === 0 ? coreHex : glowHex, MAT_EMISSIVE);
        }
      }
    }

    const mesh = buildVoxelMeshGroup(
      vol,
      vs,
      { x: origin.x - halfG * vs, y: origin.y - 6.5, z: origin.z - halfG * vs },
      mats
    );
    group.add(mesh);

    if (Array.isArray(lightAnchors)) {
      lightAnchors.push({
        kind: 'abyss_chasm_updraft_glow',
        roomId: 'macro_chasm_void',
        alwaysLit: true,
        colorHex: glowHex,
        intensity: 4.2,
        distance: chasmR * 2.8,
        decay: 1.25,
        x: origin.x,
        y: origin.y - 2.2,
        z: origin.z,
      });
    }
    return markNonTerrainPropHierarchy(group, true);
  }
}

/**
 * 2) BranchingCavernousVeinTopology — 非正交蜿蜒矿脉/海蚀溶洞分叉式有机拓扑（带斜向拱廊与高低栈桥）
 */
export class BranchingCavernousVeinTopology extends LabyrinthFloorTopologyBase {
  constructor() {
    super({
      id: 'branching_cavernous_vein',
      nameZh: '蜿蜒矿脉海蚀分叉溶洞拓扑',
      nameEn: 'Branching Cavernous Vein & Trestle Topology',
      preferredThemes: [
        'corsair_reef_sea_cavern',
        'ironjaw_bloodslag_quarry_pit',
        'frostbone_glacial_behemoth_lair',
        'mossy_ancient_stone',
      ],
      preferredFactions: ['corsair_blackwake_armada', 'ironjaw_orc_marauders', 'frostbone_behemoth_horde'],
      defaultCorridorStyle: 'diagonal_vein_gallery',
      supportsDiagonalGalleries: true,
      elevationRangeM: [-2.25, 2.25],
    });
  }

  generateOrganicLeafSlots({ tierSpec, regularRoomCount, rng }) {
    const n = Math.max(5, regularRoomCount);
    const spineCount = Math.max(4, Math.round(n * 0.58));
    const branchTotal = n - spineCount;
    const spanZ = tierSpec.canvasDepthM * 0.76;
    const meanderAmpX = tierSpec.canvasWidthM * 0.24;
    const phase = rng.range(0, Math.PI * 2);
    const skewSlope = rng.range(-0.28, 0.28);

    const slots = [];
    for (let i = 0; i < spineCount; i++) {
      const t = i / Math.max(1, spineCount - 1);
      const cz = spanZ * 0.48 - t * spanZ;
      // Non-orthogonal S-curve meandering ore-vein / sea-cavern river spine
      const cx =
        Math.sin(t * Math.PI * 1.85 + phase) * meanderAmpX +
        (0.5 - t) * tierSpec.canvasWidthM * skewSlope +
        rng.range(-5.0, 5.0);
      const elev = snapQuarterVoxelM(Math.sin(t * Math.PI * 2.4 + phase * 0.7) * 1.75);
      const connectTo = i > 0 ? [{ target: i - 1, style: Math.abs(elev - (slots[i - 1]?.elevationOffsetM || 0)) >= 0.75 ? 'elevated_trestle_bridge' : 'diagonal_vein_gallery' }] : [];

      slots.push({
        cx,
        cz,
        w: rng.int(24, 30),
        d: rng.int(24, 30),
        elevationOffsetM: elev,
        zoneTag: 'primary_cavern_vein',
        connectTo,
      });
    }

    // Sprout non-orthogonal diagonal tributary cavern veins (32 deg ~ 58 deg)
    let sideToggle = rng.chance(0.5) ? 1 : -1;
    let currentBranchParent = 1;
    let chainDepth = 0;
    let branchAngle = 0;

    for (let b = 0; b < branchTotal; b++) {
      if (chainDepth === 0 || chainDepth >= 2 || rng.chance(0.45)) {
        currentBranchParent = rng.int(1, Math.max(1, spineCount - 2));
        sideToggle = -sideToggle;
        // Strictly non-orthogonal diagonal vein angles!
        branchAngle = sideToggle * rng.range(0.56, 1.04) + (sideToggle > 0 ? 0 : Math.PI);
        if (sideToggle < 0) {
          branchAngle = Math.PI - rng.range(0.56, 1.04) * (rng.chance(0.5) ? 1 : -1);
        } else {
          branchAngle = rng.range(0.56, 1.04) * (rng.chance(0.5) ? 1 : -1);
        }
        chainDepth = 1;
      } else {
        branchAngle += rng.range(-0.38, 0.38);
        chainDepth++;
      }

      const parentSlot = slots[currentBranchParent];
      const stepDist = rng.range(31.0, 38.0);
      const cx = parentSlot.cx + Math.cos(branchAngle) * stepDist;
      const cz = Math.min(slots[0].cz - 6, parentSlot.cz + Math.sin(branchAngle) * stepDist * 0.82);
      const elevDelta = (chainDepth & 1) === 1 ? 1.25 : -1.0;
      const elev = snapQuarterVoxelM(
        Math.max(-2.25, Math.min(2.25, (parentSlot.elevationOffsetM || 0) + elevDelta))
      );

      const newIdx = slots.length;
      slots.push({
        cx,
        cz,
        w: rng.int(24, 28),
        d: rng.int(24, 28),
        elevationOffsetM: elev,
        zoneTag: 'offshoot_ore_grotto',
        connectTo: [
          {
            target: currentBranchParent,
            style: Math.abs(elev - parentSlot.elevationOffsetM) >= 0.75 ? 'elevated_trestle_bridge' : 'diagonal_vein_gallery',
          },
        ],
      });
      currentBranchParent = newIdx;
    }

    return {
      slots,
      entranceSlotIdx: 0,
      antechamberSlotIdx: spineCount - 1,
      voidConstraint: null,
      macroVoidFeature: {
        kind: 'cavernous_vein_stalagmites',
        spineCount,
        branchTotal,
      },
    };
  }

  buildMacroSetPiece3D({ origin, theme, mats, rooms, corridors }) {
    const group = new THREE.Group();
    group.name = 'TopologySetPiece_CavernousVeinStalagmites';
    const vs = 0.35;
    const glowHex = theme.leyLineHex || 0x14b8a6;
    let placed = 0;

    for (let i = 0; i < rooms.length - 1 && placed < 6; i++) {
      const r = rooms[i];
      const probeX = r.centerX + ((i & 1) === 0 ? r.widthM * 0.85 : -r.widthM * 0.85);
      const probeZ = r.centerZ + ((i & 2) === 0 ? 10 : -10);
      if (!this.isVoidPointClearOfRoomsAndCorridors(probeX, probeZ, rooms, corridors, 5.2)) continue;

      const vol = new MicroVoxelVolume(16, 28, 16);
      // Towering cavern stalagmite spire + glowing crystal ore vein outcrop
      vol.cone(8, 8, 0, 25, 5.2, 1.1, theme.wallMain, MAT_MATTE);
      vol.cone(4, 10, 0, 14, 2.8, 0.7, theme.wallAlt, MAT_MATTE);
      vol.cone(11, 6, 0, 17, 2.5, 0.5, glowHex, MAT_EMISSIVE);
      vol.cone(6, 5, 0, 11, 2.0, 0.4, glowHex, MAT_EMISSIVE);

      const cluster = buildVoxelMeshGroup(
        vol,
        vs,
        { x: probeX - 8 * vs, y: (r.floorY || origin.y) - 2.2, z: probeZ - 8 * vs },
        mats
      );
      group.add(cluster);
      placed++;
    }

    return placed > 0 ? markNonTerrainPropHierarchy(group, true) : null;
  }
}

/**
 * 3) CitadelCourtyardWingTopology — 双翼回廊拱卫内廷禁苑的不对称古堡拓扑
 */
export class CitadelCourtyardWingTopology extends LabyrinthFloorTopologyBase {
  constructor() {
    super({
      id: 'citadel_courtyard_wing',
      nameZh: '双翼拱卫内廷禁苑不对称古堡拓扑',
      nameEn: 'Asymmetric Citadel Courtyard & Twin-Wing Topology',
      preferredThemes: [
        'ironjaw_bloodslag_quarry_pit',
        'obsidian_cinder_sanctum',
        'mossy_ancient_stone',
        'undead_sunken_bell_ossuary',
      ],
      preferredFactions: ['ironjaw_orc_marauders', 'sunken_bell_undead_choir'],
      defaultCorridorStyle: 'citadel_cloister',
      supportsDiagonalGalleries: false,
      elevationRangeM: [-1.5, 1.75],
    });
  }

  generateOrganicLeafSlots({ tierSpec, regularRoomCount, rng }) {
    const n = Math.max(5, regularRoomCount);
    const heavySide = rng.chance(0.5) ? -1 : 1; // Asymmetric keep bastion wing side (-1 = West, +1 = East)
    const courtHalfW = Math.max(16, Math.round(tierSpec.canvasWidthM * 0.13));
    const courtHalfD = Math.max(18, Math.round(tierSpec.canvasDepthM * 0.14));

    const slots = [];
    // Slot 0: Asymmetric Outer Barbican Gatehouse (shifted slightly toward the lighter curtain-wall side)
    slots.push({
      cx: -heavySide * 10,
      cz: courtHalfD + 26,
      w: 28,
      d: 26,
      elevationOffsetM: 0.0,
      zoneTag: 'barbican_gatehouse',
      connectTo: [],
    });

    // Slot 1: Inner Keep Upper Antechamber North of the Forbidden Courtyard
    slots.push({
      cx: heavySide * 8,
      cz: -(courtHalfD + 26),
      w: 30,
      d: 28,
      elevationOffsetM: 0.75,
      zoneTag: 'inner_keep_antechamber',
      connectTo: [],
    });

    const wingPool = n - 2;
    // Deliberate asymmetric room split: Heavy Keep & Bastion Wing gets ~65% of rooms, Light Rampart Wing gets ~35%!
    const heavyCount = Math.max(2, Math.ceil(wingPool * 0.64));
    const lightCount = Math.max(1, wingPool - heavyCount);

    let prevHeavyIdx = 0;
    const mainHeavySpine = Math.max(2, heavyCount - (heavyCount >= 4 ? 1 : 0));
    const hasOutflankingBastion = heavyCount > mainHeavySpine;

    for (let h = 0; h < mainHeavySpine; h++) {
      const frac = (h + 1) / (mainHeavySpine + 1);
      const cz = courtHalfD + 16 - frac * (courtHalfD * 2 + 32);
      const cx = heavySide * (courtHalfW + 22 + (h % 2) * 6);
      // Sunken dungeon/torture/foundry undercroft wing (-1.25m -> -0.5m)
      const elev = snapQuarterVoxelM(-1.25 + frac * 0.75);
      const idx = slots.length;
      slots.push({
        cx,
        cz,
        w: rng.int(26, 30),
        d: rng.int(24, 28),
        elevationOffsetM: elev,
        zoneTag: 'citadel_heavy_keep_wing',
        connectTo: [{ target: prevHeavyIdx, style: 'citadel_cloister' }],
      });
      prevHeavyIdx = idx;
    }
    slots[1].connectTo.push({ target: prevHeavyIdx, style: 'citadel_cloister' });

    if (hasOutflankingBastion) {
      // Protruding asymmetric corner watch-bastion / execution tower flanking the heavy wing!
      const hostIdx = Math.min(slots.length - 1, 2 + Math.floor(mainHeavySpine * 0.5));
      const host = slots[hostIdx];
      slots.push({
        cx: host.cx + heavySide * 34,
        cz: host.cz - 6,
        w: 28,
        d: 28,
        elevationOffsetM: -1.5,
        zoneTag: 'asymmetric_flank_bastion',
        connectTo: [{ target: hostIdx, style: 'citadel_cloister' }],
      });
    }

    // Lighter Elevated Curtain-Wall Rampart Wing on the opposite side (+1.25m ~ +1.75m)
    let prevLightIdx = 0;
    for (let l = 0; l < lightCount; l++) {
      const frac = (l + 1) / (lightCount + 1);
      const cz = courtHalfD + 12 - frac * (courtHalfD * 2 + 24);
      const cx = -heavySide * (courtHalfW + 20);
      const elev = snapQuarterVoxelM(1.25 + Math.sin(frac * Math.PI) * 0.5);
      const idx = slots.length;
      slots.push({
        cx,
        cz,
        w: rng.int(24, 28),
        d: rng.int(26, 30),
        elevationOffsetM: elev,
        zoneTag: 'citadel_elevated_rampart_wing',
        connectTo: [{ target: prevLightIdx, style: 'elevated_trestle_bridge' }],
      });
      prevLightIdx = idx;
    }
    slots[1].connectTo.push({ target: prevLightIdx, style: 'elevated_trestle_bridge' });

    return {
      slots,
      entranceSlotIdx: 0,
      antechamberSlotIdx: 1,
      voidConstraint: {
        kind: 'rect',
        minX: -courtHalfW,
        maxX: courtHalfW,
        minZ: -courtHalfD,
        maxZ: courtHalfD,
      },
      macroVoidFeature: {
        kind: 'forbidden_inner_courtyard',
        minX: -courtHalfW,
        maxX: courtHalfW,
        minZ: -courtHalfD,
        maxZ: courtHalfD,
        heavySide,
      },
    };
  }

  buildMacroSetPiece3D({ origin, theme, mats, rooms, corridors, lightAnchors }) {
    if (!this.isVoidPointClearOfRoomsAndCorridors(origin.x, origin.z, rooms, corridors, 8.0)) {
      return null;
    }
    const group = new THREE.Group();
    group.name = 'TopologySetPiece_CitadelForbiddenCourtyard';
    const vs = 0.30;
    const vol = new MicroVoxelVolume(32, 34, 32);
    const glowHex = theme.brazierFlameHex || 0xf97316;

    // Sunken cobble execution plinth + shattered watch-obelisk + hanging iron gibbet frame in the Forbidden Bailey
    vol.box(4, 0, 4, 27, 3, 27, theme.wallAlt, MAT_MATTE);
    vol.box(6, 4, 6, 25, 4, 25, theme.floorBorder, MAT_MATTE);
    // Ruined central obelisk spire
    vol.box(13, 5, 13, 18, 26, 18, theme.wallMain, MAT_MATTE);
    vol.box(14, 27, 14, 17, 31, 16, theme.pillarHex, MAT_MATTE);
    // Iron gallows / brazier cross-arm
    vol.box(18, 22, 15, 25, 23, 16, theme.trimMetal, MAT_METAL);
    vol.box(24, 15, 15, 24, 21, 15, theme.trimMetal, MAT_METAL);
    vol.box(23, 12, 14, 25, 14, 16, glowHex, MAT_EMISSIVE);

    const mesh = buildVoxelMeshGroup(
      vol,
      vs,
      { x: origin.x - 16 * vs, y: origin.y - 1.2, z: origin.z - 16 * vs },
      mats
    );
    group.add(mesh);

    if (Array.isArray(lightAnchors)) {
      lightAnchors.push({
        kind: 'citadel_courtyard_gibbet_fire',
        roomId: 'macro_courtyard_void',
        alwaysLit: true,
        colorHex: glowHex,
        intensity: 3.4,
        distance: 34.0,
        decay: 1.3,
        x: origin.x + 2.4,
        y: origin.y + 2.8,
        z: origin.z,
      });
    }
    return markNonTerrainPropHierarchy(group, true);
  }
}

/**
 * 4) CathedralProcessionalTopology — 礼拜长廊与耳堂密室交错的圣堂拓扑
 */
export class CathedralProcessionalTopology extends LabyrinthFloorTopologyBase {
  constructor() {
    super({
      id: 'cathedral_processional',
      nameZh: '礼拜长廊与耳堂密室圣堂拓扑',
      nameEn: 'Cathedral Processional Nave & Transept Crypt Topology',
      preferredThemes: [
        'undead_sunken_bell_ossuary',
        'obsidian_cinder_sanctum',
        'starlight_floating_cloister',
        'sunken_bell_aqueduct',
      ],
      preferredFactions: ['sunken_bell_undead_choir', 'cinder_obsidian_cult'],
      defaultCorridorStyle: 'cathedral_nave',
      supportsDiagonalGalleries: true,
      elevationRangeM: [-1.0, 1.75],
    });
  }

  generateOrganicLeafSlots({ regularRoomCount, rng }) {
    const n = Math.max(5, regularRoomCount);
    const naveCount = Math.max(3, Math.min(6, Math.round(n * 0.42)));
    const stepZ = 34;
    const southStartZ = ((naveCount - 1) * stepZ) * 0.52;

    const slots = [];
    // 1. Central Liturgical Processional Nave Spine ascending South -> North (0.0m -> +1.5m)
    for (let i = 0; i < naveCount; i++) {
      const frac = i / Math.max(1, naveCount - 1);
      const elev = snapQuarterVoxelM(frac * 1.5);
      slots.push({
        cx: 0,
        cz: southStartZ - i * stepZ,
        w: i === naveCount - 1 ? 30 : 28,
        d: 28,
        elevationOffsetM: elev,
        zoneTag: i === 0 ? 'cathedral_narthex' : i === naveCount - 1 ? 'high_choir_crossing' : 'processional_nave_bay',
        connectTo: i > 0 ? [{ target: i - 1, style: 'cathedral_nave' }] : [],
      });
    }

    const crossingIdx = Math.max(1, naveCount - 2);
    const choirIdx = naveCount - 1;
    let rem = n - naveCount;

    // 2. Wide East & West Cruciform Transept Arms (东西耳堂) extending out from the Crossing!
    const transeptTips = [];
    for (const sideSgn of [-1, 1]) {
      if (rem <= 0) break;
      const armLen = rem >= 4 ? 2 : 1;
      let parentIdx = crossingIdx;
      for (let a = 1; a <= armLen && rem > 0; a++) {
        const idx = slots.length;
        slots.push({
          cx: sideSgn * a * 34,
          cz: slots[crossingIdx].cz + (a === 2 ? -6 : 0),
          w: 28,
          d: 26,
          elevationOffsetM: snapQuarterVoxelM(slots[crossingIdx].elevationOffsetM + 0.25),
          zoneTag: sideSgn < 0 ? 'west_transept_wing' : 'east_transept_wing',
          connectTo: [{ target: parentIdx, style: 'cathedral_nave' }],
        });
        parentIdx = idx;
        rem--;
      }
      transeptTips.push({ sideSgn, idx: parentIdx });
    }

    // 3. Interleaved Side-Aisle Crypt Chapels & Chevet Secret Reliquaries (耳堂密室 / 侧廊暗室)
    let cryptSide = -1;
    let cryptRow = 0;
    while (rem > 0) {
      const hostNaveIdx = Math.max(0, Math.min(choirIdx, 1 + (cryptRow % Math.max(1, naveCount - 1))));
      const host = slots[hostNaveIdx];
      const cx = cryptSide * (32 + (cryptRow >= 2 ? 28 : 0));
      const cz = host.cz + (cryptRow % 2 === 0 ? 14 : -16);
      const idx = slots.length;
      const connectLinks = [{ target: hostNaveIdx, style: 'diagonal_vein_gallery' }];
      // Connect ambulatory loop to transept if adjacent
      const matchTransept = transeptTips.find((t) => t.sideSgn === cryptSide);
      if (matchTransept && Math.hypot(cx - slots[matchTransept.idx].cx, cz - slots[matchTransept.idx].cz) < 46) {
        connectLinks.push({ target: matchTransept.idx, style: 'elevated_trestle_bridge' });
      }
      slots.push({
        cx,
        cz,
        w: 24,
        d: 24,
        elevationOffsetM: -0.75, // Sunken ossuary crypt chapels contrasting with the elevated choir!
        zoneTag: 'transept_crypt_chapel',
        connectTo: connectLinks,
      });
      cryptSide = -cryptSide;
      if (cryptSide === -1) cryptRow++;
      rem--;
    }

    return {
      slots,
      entranceSlotIdx: 0,
      antechamberSlotIdx: choirIdx,
      voidConstraint: null,
      macroVoidFeature: {
        kind: 'cathedral_cruciform_buttresses',
        naveCount,
        crossingIdx,
      },
    };
  }

  buildMacroSetPiece3D({ origin, theme, mats, rooms, corridors }) {
    const group = new THREE.Group();
    group.name = 'TopologySetPiece_CathedralBellButtressSpires';
    const vs = 0.32;
    const glowHex = theme.torchFlameHex || 0x22c55e;
    let built = 0;

    // Place twin ominous Gothic bell-pinnacle censer towers flanking the High Choir / Crossing exterior angles!
    const choir = rooms.find((r) => r.topologyZoneTag === 'high_choir_crossing') || rooms[0];
    for (const sgn of [-1, 1]) {
      const px = choir.centerX + sgn * (choir.widthM * 0.5 + 9.5);
      const pz = choir.centerZ - 8.0;
      if (!this.isVoidPointClearOfRoomsAndCorridors(px, pz, rooms, corridors, 4.2)) continue;

      const vol = new MicroVoxelVolume(14, 38, 14);
      vol.box(2, 0, 2, 11, 18, 11, theme.wallMain, MAT_MATTE);
      vol.box(3, 19, 3, 10, 27, 10, theme.pillarHex, MAT_MATTE);
      // Open belfry arch + sunken mourning bell + cold soulfire beacon
      vol.carve(5, 20, 3, 8, 25, 10);
      vol.cone(7, 7, 24, 21, 2.2, 1.2, theme.trimMetal, MAT_METAL);
      vol.cone(7, 7, 28, 37, 4.2, 0.5, theme.wallAlt, MAT_MATTE);
      vol.sphere(7, 22, 7, 1.3, glowHex, MAT_EMISSIVE);

      const tower = buildVoxelMeshGroup(
        vol,
        vs,
        { x: px - 7 * vs, y: (choir.floorY || origin.y) - 2.0, z: pz - 7 * vs },
        mats
      );
      group.add(tower);
      built++;
    }

    return built > 0 ? markNonTerrainPropHierarchy(group, true) : null;
  }
}

export const LABYRINTH_FLOOR_TOPOLOGY_CLASSES = Object.freeze([
  SpiralDescentChasmTopology,
  BranchingCavernousVeinTopology,
  CitadelCourtyardWingTopology,
  CathedralProcessionalTopology,
]);

export const LABYRINTH_FLOOR_TOPOLOGY_INSTANCES = Object.freeze(
  LABYRINTH_FLOOR_TOPOLOGY_CLASSES.map((Cls) => new Cls())
);

export const LABYRINTH_FLOOR_TOPOLOGY_REGISTRY = Object.freeze(
  LABYRINTH_FLOOR_TOPOLOGY_INSTANCES.reduce((acc, inst) => {
    acc[inst.id] = inst;
    acc[inst.className] = inst;
    return acc;
  }, {})
);

export function selectLabyrinthFloorTopology({
  forcedTopologyId = null,
  avoidTopologyId = null,
  themeId = 'mossy_ancient_stone',
  hostileFactionId = null,
  floorNumber = 1,
  rng = null,
} = {}) {
  if (forcedTopologyId && LABYRINTH_FLOOR_TOPOLOGY_REGISTRY[forcedTopologyId]) {
    return LABYRINTH_FLOOR_TOPOLOGY_REGISTRY[forcedTopologyId];
  }
  const ecology = resolveHostileEcologyForTheme(themeId, hostileFactionId);
  const candidates = LABYRINTH_FLOOR_TOPOLOGY_INSTANCES.filter(
    (inst) => !avoidTopologyId || inst.id !== avoidTopologyId
  );
  const baseList = candidates.length > 0 ? candidates : LABYRINTH_FLOOR_TOPOLOGY_INSTANCES;
  const pool = [];
  for (const inst of baseList) {
    let weight = 1;
    if (inst.preferredThemes.includes(themeId)) weight += 2;
    if (ecology && ecology.preferredTopologies.includes(inst.id)) weight += 2;
    for (let w = 0; w < weight; w++) pool.push(inst);
  }
  if (rng) {
    return pool[rng.int(0, pool.length - 1)];
  }
  return baseList[(floorNumber - 1) % baseList.length];
}

/* ============================================================================
 * 8. `ProceduralLabyrinthGenerator3D`
 *    (Polymorphic 12-Archetype BSP Exploration Rooms + Boss Body-Scale Adaptive
 *     Northern Monumental Sanctum Domain + Triumphal Arch Portals & 3D Mesher)
 * ========================================================================== */


/* ============================================================================
 * 7E. Deepwell Subterranean 3D Ecological Strata,
 *     Continuous Undulating Terrain Relief, Winding Streams/Canals &
 *     10 Sculpted 3D Micro-Voxel Subterranean Village Houses
 * ========================================================================== */

const SUBTERRANEAN_HOUSE_VOXEL_SIZE = 0.16;
const SUBTERRANEAN_HOUSE_PLINTH_VOXELS = 17; // 17 * 0.16m = 2.72m (strictly <= -2.5m anti-floating masonry plinth!)
const SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M = Number(
  (SUBTERRANEAN_HOUSE_PLINTH_VOXELS * SUBTERRANEAN_HOUSE_VOXEL_SIZE).toFixed(2)
);
const SUBTERRANEAN_HOUSE_CACHE = new Map();
const SUBTERRANEAN_ECOLOGY_PROP_CACHE = new Map();

const _STRATUM_ROCK_KEYS = ['pathStoneA', 'pathStoneB', 'cliffRockA', 'cliffRockB', 'subsoilHex'];

function _calibrateStrataRockLightness(rawStrata) {
  const out = {};
  for (const [sid, st] of Object.entries(rawStrata)) {
    const pal = { ...st.palette };
    for (const rk of _STRATUM_ROCK_KEYS) {
      if (typeof pal[rk] === 'number') {
        pal[rk] = enforceMinSubterraneanRockCieL01(pal[rk], 0.194);
      }
    }
    out[sid] = Object.freeze({ ...st, palette: Object.freeze(pal) });
  }
  return Object.freeze(out);
}

export const DUNGEON_MESHI_STRATA_PROFILES = _calibrateStrataRockLightness({
  stratum_1_skylight_moss_ruin_graveyard: Object.freeze({
    id: 'stratum_1_skylight_moss_ruin_graveyard',
    stratumIndex: 1,
    floorNumberHint: 1,
    nameZh: '天窗漏光青苔旧街与树根墓园层',
    nameEn: 'Skylight Mossy Old-Street & Root Graveyard Stratum',
    subtitleZh: '地表巨树根须垂落、崩塌天窗阳光照亮地下野花草坡、清澈地下水渠与半坍塌城垣',
    reliefAmplitudeM: 2.85,
    minTargetReliefSpanM: 4.5,
    streamStyle: 'clear_spring_brook',
    streamHalfWidthM: 2.6,
    waterfallDropM: 0.75,
    bridgeStyle: 'timber_footbridge',
    skyVaultStyle: 'skylight_sunbeam_shafts',
    ecologicalFeatures: Object.freeze([
      'hanging_surface_tree_roots',
      'collapsed_skylight_sunbeams',
      'wildflower_grass_mounds',
      'clear_subterranean_water_channels',
      'half_collapsed_ramparts',
    ]),
    preferredHouseArchetypes: Object.freeze([
      'sunken_royal_stone_cottage',
      'adventurer_guild_relay_outpost_house',
      'monster_gourmet_safe_camp_lodge',
      'orc_forager_timber_granary_hut',
    ]),
    palette: Object.freeze({
      topTurfA: 0x4b7a3d,
      topTurfB: 0x60944b,
      accentFloraHex: 0xfacc15,
      secondaryFloraHex: 0xf472b6,
      pathStoneA: 0x66737d,
      pathStoneB: 0x525e68,
      cliffRockA: 0x48535e,
      cliffRockB: 0x38424b,
      subsoilHex: 0x3d352d,
      waterHex: 0x2ba8c6,
      waterDeepHex: 0x1d7891,
      foamHex: 0xcffafe,
      voidVaultHex: 0x162428,
      horizonFogHex: 0x1a2c30,
      sunbeamHex: 0xfff3b0,
    }),
  }),
  stratum_2_bioluminescent_giant_mushroom_gorge: Object.freeze({
    id: 'stratum_2_bioluminescent_giant_mushroom_gorge',
    stratumIndex: 2,
    floorNumberHint: 2,
    nameZh: '荧光巨蕈森林与暗河水车溪谷层',
    nameEn: 'Bioluminescent Giant-Mushroom Forest & Watermill Gorge Stratum',
    subtitleZh: '高低错落的发光蓝紫巨型蘑菇林、地下暗河阶梯瀑布与鹅卵石浅滩、走路菇与史莱姆草甸',
    reliefAmplitudeM: 3.15,
    minTargetReliefSpanM: 4.8,
    streamStyle: 'subterranean_cascade_stream',
    streamHalfWidthM: 3.1,
    waterfallDropM: 0.75,
    bridgeStyle: 'timber_footbridge',
    skyVaultStyle: 'bioluminescent_spore_canopy',
    ecologicalFeatures: Object.freeze([
      'glowing_indigo_violet_giant_mushrooms',
      'subterranean_stream_stepped_waterfalls',
      'cobble_river_shallows',
      'walking_mushroom_and_slime_meadows',
    ]),
    preferredHouseArchetypes: Object.freeze([
      'underground_stream_watermill_house',
      'monster_gourmet_safe_camp_lodge',
      'orc_forager_timber_granary_hut',
      'mad_alchemist_hermit_tower_house',
    ]),
    palette: Object.freeze({
      topTurfA: 0x2f5a52,
      topTurfB: 0x3c7065,
      accentFloraHex: 0x818cf8,
      secondaryFloraHex: 0x38bdf8,
      pathStoneA: 0x586575,
      pathStoneB: 0x455061,
      cliffRockA: 0x3d4759,
      cliffRockB: 0x303848,
      subsoilHex: 0x2e3545,
      waterHex: 0x1d9bf0,
      waterDeepHex: 0x1565a8,
      foamHex: 0xa5f3fc,
      voidVaultHex: 0x102834,
      horizonFogHex: 0x13303e,
      sunbeamHex: 0x818cf8,
    }),
  }),
  stratum_3_sunken_canal_water_town: Object.freeze({
    id: 'stratum_3_sunken_canal_water_town',
    stratumIndex: 3,
    floorNumberHint: 3,
    nameZh: '沉没水乡遗城与地下运河街巷层',
    nameEn: 'Sunken Water-Town Ruins & Subterranean Canal Streets Stratum',
    subtitleZh: '半淹没在清澈地下水中的古王国青石板街巷、石拱小桥、码头石阶与临水石屋',
    reliefAmplitudeM: 2.95,
    minTargetReliefSpanM: 4.6,
    streamStyle: 'ancient_masonry_canal',
    streamHalfWidthM: 3.5,
    waterfallDropM: 0.75,
    bridgeStyle: 'stone_arch_bridge',
    skyVaultStyle: 'sunken_aqueduct_vault',
    ecologicalFeatures: Object.freeze([
      'half_submerged_bluestone_streets',
      'stone_arch_canal_bridges',
      'waterside_dock_steps',
      'canal_bank_stone_cottages',
    ]),
    preferredHouseArchetypes: Object.freeze([
      'sunken_canal_bell_chapel',
      'sunken_royal_stone_cottage',
      'underground_stream_watermill_house',
      'adventurer_guild_relay_outpost_house',
    ]),
    palette: Object.freeze({
      topTurfA: 0x42666b,
      topTurfB: 0x527a80,
      accentFloraHex: 0x2dd4bf,
      secondaryFloraHex: 0x99f6e4,
      pathStoneA: 0x5e7285,
      pathStoneB: 0x4b5c6e,
      cliffRockA: 0x405261,
      cliffRockB: 0x32414f,
      subsoilHex: 0x2c3945,
      waterHex: 0x149eb0,
      waterDeepHex: 0x0e6f7d,
      foamHex: 0xccfbf1,
      voidVaultHex: 0x12262e,
      horizonFogHex: 0x162e38,
      sunbeamHex: 0x5eead4,
    }),
  }),
  stratum_4_dwarven_geothermal_terraces: Object.freeze({
    id: 'stratum_4_dwarven_geothermal_terraces',
    stratumIndex: 4,
    floorNumberHint: 4,
    nameZh: '矮人地热梯田锻坊与活动铠甲回廊层',
    nameEn: 'Dwarven Geothermal Travertine Terraces & Living-Armor Gallery Stratum',
    subtitleZh: '玄武岩地热温泉钙华池梯田、引水石槽与活动铠甲巡逻的宏大穹顶柱廊',
    reliefAmplitudeM: 3.35,
    minTargetReliefSpanM: 5.0,
    streamStyle: 'geothermal_hotspring_flume',
    streamHalfWidthM: 2.8,
    waterfallDropM: 0.75,
    bridgeStyle: 'stone_arch_bridge',
    skyVaultStyle: 'geothermal_ember_vault',
    ecologicalFeatures: Object.freeze([
      'basalt_geothermal_travertine_terraces',
      'carved_stone_aqueduct_flumes',
      'living_armor_vaulted_colonnades',
      'steaming_mineral_hotsprings',
    ]),
    preferredHouseArchetypes: Object.freeze([
      'dwarven_geothermal_smithy_cabin',
      'monster_gourmet_safe_camp_lodge',
      'orc_forager_timber_granary_hut',
      'adventurer_guild_relay_outpost_house',
    ]),
    palette: Object.freeze({
      topTurfA: 0xa38c68,
      topTurfB: 0xbda47c,
      accentFloraHex: 0xf59e0b,
      secondaryFloraHex: 0x2dd4bf,
      pathStoneA: 0x5d5358,
      pathStoneB: 0x484044,
      cliffRockA: 0x423a3e,
      cliffRockB: 0x332c30,
      subsoilHex: 0x3b2f2c,
      waterHex: 0x22b8a8,
      waterDeepHex: 0x158078,
      foamHex: 0xfef3c7,
      voidVaultHex: 0x241614,
      horizonFogHex: 0x2b1b18,
      sunbeamHex: 0xfbbf24,
    }),
  }),
  stratum_5_buried_golden_country_pastoral: Object.freeze({
    id: 'stratum_5_buried_golden_country_pastoral',
    stratumIndex: 5,
    floorNumberHint: 5,
    nameZh: '深层“黄金乡”地下田园村落与果园层',
    nameEn: 'Buried Golden-Country Subterranean Pastoral Village & Orchard Stratum',
    subtitleZh: '深埋地下却拥有古代魔导天幕柔光、葱郁起伏绿草丘陵、溪流水井、黄金果树林与完整地下农庄村落',
    reliefAmplitudeM: 3.25,
    minTargetReliefSpanM: 4.9,
    streamStyle: 'pastoral_meadow_brook',
    streamHalfWidthM: 2.7,
    waterfallDropM: 0.75,
    bridgeStyle: 'stone_arch_bridge',
    skyVaultStyle: 'golden_country_arcane_sun_dome',
    ecologicalFeatures: Object.freeze([
      'ancient_arcane_sky_dome_radiance',
      'verdant_rolling_pastoral_hills',
      'stream_and_stone_draw_wells',
      'golden_fruit_tree_orchards',
      'intact_subterranean_farmstead_villages',
    ]),
    preferredHouseArchetypes: Object.freeze([
      'buried_golden_village_farmhouse',
      'ancient_seal_keeper_courtyard_manor',
      'sunken_royal_stone_cottage',
      'monster_gourmet_safe_camp_lodge',
    ]),
    palette: Object.freeze({
      topTurfA: 0x568e3e,
      topTurfB: 0x6ca64e,
      accentFloraHex: 0xfbbf24,
      secondaryFloraHex: 0xfef08a,
      pathStoneA: 0xa1927a,
      pathStoneB: 0x877964,
      cliffRockA: 0x6b6254,
      cliffRockB: 0x544d42,
      subsoilHex: 0x4d3f30,
      waterHex: 0x38bdf8,
      waterDeepHex: 0x0284c7,
      foamHex: 0xe0f2fe,
      voidVaultHex: 0x4e6d8a,
      horizonFogHex: 0x6e7f78,
      sunbeamHex: 0xffe89e,
    }),
  }),
  stratum_6_mad_mage_mana_crystal_abyss: Object.freeze({
    id: 'stratum_6_mad_mage_mana_crystal_abyss',
    stratumIndex: 6,
    floorNumberHint: 6,
    nameZh: '深层魔晶裂渊与残殿层',
    nameEn: 'Mad-Mage Mana-Crystal Abyss & Flame-Dragon Cathedral Plaza Stratum',
    subtitleZh: '巨型紫水晶魔力结晶崖、断桥深渊与崩塌古王都大圣堂广场（炎龙与无头骑士镇守）',
    reliefAmplitudeM: 3.65,
    minTargetReliefSpanM: 5.3,
    streamStyle: 'mana_leyline_magma_rift',
    streamHalfWidthM: 3.0,
    waterfallDropM: 0.75,
    bridgeStyle: 'stone_arch_bridge',
    skyVaultStyle: 'amethyst_mana_storm_abyss',
    ecologicalFeatures: Object.freeze([
      'colossal_amethyst_mana_crystal_cliffs',
      'magma_crystal_leyline_veins',
      'broken_bridge_abyssal_chasms',
      'collapsed_capital_cathedral_plaza',
    ]),
    preferredHouseArchetypes: Object.freeze([
      'mad_alchemist_hermit_tower_house',
      'ancient_seal_keeper_courtyard_manor',
      'dwarven_geothermal_smithy_cabin',
      'sunken_canal_bell_chapel',
    ]),
    palette: Object.freeze({
      topTurfA: 0x4e4066,
      topTurfB: 0x61507d,
      accentFloraHex: 0xc084fc,
      secondaryFloraHex: 0xf97316,
      pathStoneA: 0x6e6482,
      pathStoneB: 0x564d68,
      cliffRockA: 0x3e3450,
      cliffRockB: 0x302840,
      subsoilHex: 0x2c203b,
      waterHex: 0x9333ea,
      waterDeepHex: 0x6b21a8,
      foamHex: 0xf97316,
      voidVaultHex: 0x1a1430,
      horizonFogHex: 0x21193b,
      sunbeamHex: 0xd8b4fe,
    }),
  }),
});

export const DUNGEON_MESHI_STRATA_LIST = Object.freeze(
  Object.values(DUNGEON_MESHI_STRATA_PROFILES).sort((a, b) => a.stratumIndex - b.stratumIndex)
);

export function resolveDungeonMeshiStratumProfile(floorNumberOrOptions = 1, themeId = null) {
  if (typeof floorNumberOrOptions === 'string' && DUNGEON_MESHI_STRATA_PROFILES[floorNumberOrOptions]) {
    return DUNGEON_MESHI_STRATA_PROFILES[floorNumberOrOptions];
  }
  const opts =
    typeof floorNumberOrOptions === 'object' && floorNumberOrOptions !== null
      ? floorNumberOrOptions
      : { floorNumber: floorNumberOrOptions, themeId };

  if (opts.forcedStratumId && DUNGEON_MESHI_STRATA_PROFILES[opts.forcedStratumId]) {
    return DUNGEON_MESHI_STRATA_PROFILES[opts.forcedStratumId];
  }
  if (Number.isFinite(Number(opts.stratumIndex))) {
    const idx = Math.max(1, Math.min(6, Math.floor(Number(opts.stratumIndex))));
    return DUNGEON_MESHI_STRATA_LIST[idx - 1];
  }
  const fl = Math.max(1, Math.floor(Number(opts.floorNumber) || 1));
  return DUNGEON_MESHI_STRATA_LIST[(fl - 1) % DUNGEON_MESHI_STRATA_LIST.length];
}

export const SUBTERRANEAN_HOUSE_LORE_JOURNALS = Object.freeze({
  journal_sunken_royal_evacuation_diary: Object.freeze({
    id: 'journal_sunken_royal_evacuation_diary',
    titleZh: '《旧王都沉降街区守夜手记》',
    authorZh: '王都巡街卫士长奥尔森',
    stratumHintZh: '天窗青苔旧街与沉没运河街巷',
    excerptZh: '整座石板街区随古封印缓缓沉入地下百年，天窗漏下的晨光却让门前青苔与白花比地表更茂盛。',
    recipeOrEcologyNoteZh: '生态记录：旧街石阶缝隙常生清甜地衣与步行蕈幼体，以黄油慢煎即可驱散地下寒气。',
  }),
  journal_subterranean_watermill_hydrology: Object.freeze({
    id: 'journal_subterranean_watermill_hydrology',
    titleZh: '《暗河木轮磨坊水文志》',
    authorZh: '老磨坊主格伦与矮人水工',
    stratumHintZh: '荧光巨蕈溪谷与地下暗河',
    excerptZh: '地下暗河自上层裂隙梯级跌落，水流终年恒定，驱动杉木大水轮碾磨烘干的荧光巨蕈孢粉面粉。',
    recipeOrEcologyNoteZh: '料理记录：暗河鹅卵石浅滩可捕获盲眼洞穴鳟鱼，裹巨蕈粉油炸外酥里嫩。',
  }),
  journal_monster_gourmet_field_notes: Object.freeze({
    id: 'journal_monster_gourmet_field_notes',
    titleZh: '《地下迷宫魔物料理猎人食谱》',
    authorZh: `矮人铁锅猎人与${resolveTerm('npc.otto_renn')}勘探队`,
    stratumHintZh: '全阶层安全石庐篝火大铁锅',
    excerptZh: '欲闯深渊者必先饱腹！门廊风干的亚龙熏肉配洞穴大蒜香料串，投入铸铁大锅慢炖三刻钟最为滋补。',
    recipeOrEcologyNoteZh: '招牌食谱：大蝎子走路菇什锦火锅与史莱姆胶质果干汤，食用后全队精力充沛。',
  }),
  journal_buried_golden_country_almanac: Object.freeze({
    id: 'journal_buried_golden_country_almanac',
    titleZh: '《深层黄金乡农庄岁时历》',
    authorZh: '黄金乡果园农夫托比亚斯',
    stratumHintZh: '深层黄金乡地下田园村落',
    excerptZh: '魔导天幕高悬穹顶，不落雨雪却有恒久暖阳。石井甘冽，木栅菜畦里的地下金南瓜今年又结满了藤蔓。',
    recipeOrEcologyNoteZh: '田园记录：黄金果树结出的蜜果可酿造醒神果酒，连暴躁的地底双足飞龙闻到都会安静下来。',
  }),
  journal_orc_forager_smokehouse_ledger: Object.freeze({
    id: 'journal_orc_forager_smokehouse_ledger',
    titleZh: '《地下半兽人采猎部族熏肉账册》',
    authorZh: '灰牙采猎氏族补给长库尔格',
    stratumHintZh: '巨蕈森林与地热边坡木栅聚落',
    excerptZh: '地表冒险者若守规矩不毁粮仓，皆可用盐巴或精铁小刀与我族交换菌木熏烤的蛇鸡兽肉脯。',
    recipeOrEcologyNoteZh: '贮藏秘诀：以荧光蕈伞皮包裹魔物里脊悬于炭火熏肉架熏制七日，深入第六层亦不腐坏。',
  }),
  journal_dwarven_geothermal_alloy_treatise: Object.freeze({
    id: 'journal_dwarven_geothermal_alloy_treatise',
    titleZh: '《地热钙华引火与活动铠甲锻造考》',
    authorZh: '铜砧深层锻师巴尔德林',
    stratumHintZh: '矮人地热梯田锻坊层',
    excerptZh: `借玄武岩地热裂隙之天然炉温锻打${resolveTerm('material.veinsilver')}，但切记提防廊柱间筑巢的群体软体生物“活动铠甲”！`,
    recipeOrEcologyNoteZh: '魔物生态：活动铠甲甲壳缝隙藏有形似贝肉的拟态软体，撬开护手以猛火炙烤味若鲜扇贝。',
  }),
  journal_sunken_canal_bell_hymnal: Object.freeze({
    id: 'journal_sunken_canal_bell_hymnal',
    titleZh: '《沉没运河礼拜钟楼晚祷录》',
    authorZh: '守钟修女伊莎贝拉',
    stratumHintZh: '沉没水乡遗城运河畔',
    excerptZh: '每逢地下潮汐涨过第三级码头石阶，尖顶钟楼的青铜古钟便会随暗流共鸣，为迷途小队指引渡桥方向。',
    recipeOrEcologyNoteZh: '水乡笔记：运河石拱桥背阴处生长着清脆水芹，搭配烤鱼汤可净除瘴气疲惫。',
  }),
  journal_adventurer_guild_relay_logbook: Object.freeze({
    id: 'journal_adventurer_guild_relay_logbook',
    titleZh: '《冒险者公会地下中继站交接簿》',
    authorZh: '第四勘探小队书记官莉娜',
    stratumHintZh: '各层公会补给木屋委托板',
    excerptZh: '木屋双层床铺下留有干柴、绷带与备用火绒。请后来者取用后在门外委托板更新前路崩塌与首领动向。',
    recipeOrEcologyNoteZh: '生存守则：切勿空腹挑战守关王座，出发前务必检查锅灶热汤与绳索钩爪。',
  }),
  journal_mad_alchemist_ecosystem_grimoire: Object.freeze({
    id: 'journal_mad_alchemist_ecosystem_grimoire',
    titleZh: '《迷宫魔力循环与魔物生态观测手稿》',
    authorZh: '隐居观测塔炼金术士马尔库斯',
    stratumHintZh: '巨蕈深谷与魔晶深渊观测圆塔',
    excerptZh: '整座地下迷宫并非死寂坟场，而是由狂乱魔导士术式维系的自循环活体生态圈——魔晶如血管，魔物如白血球。',
    recipeOrEcologyNoteZh: '炼金发现：窗台蒸馏瓶中萃取的紫晶魔力露滴，能将苦涩曼德拉草中和为甘醇药膳底汤。',
  }),
  journal_ancient_seal_keeper_chronicle: Object.freeze({
    id: 'journal_ancient_seal_keeper_chronicle',
    titleZh: '《深层守印人围院盟约古卷》',
    authorZh: '初代守印家主塞拉菲娜',
    stratumHintZh: '黄金乡与魔晶深渊守印古宅',
    excerptZh: '院中这株黄金古树扎根于迷宫核心灵脉之上。石柱门楼未倒之前，此院便是隔绝狂乱龙威的最后净土。',
    recipeOrEcologyNoteZh: '古宅茶炊：以古树落叶与地脉清泉煮沸铁壶，饮之可稳固心神、看穿炎龙吐息轨迹。',
  }),
  journal_abandoned_delver_last_log: Object.freeze({
    id: 'journal_abandoned_delver_last_log',
    titleZh: '《断轨旧营残破勘探日志》',
    authorZh: '第三先遣掘进队书记员 埃尔文',
    stratumHintZh: '地下荒野坍塌石棚与倾覆矿车旧营',
    excerptZh: '暗河涨潮冲毁了东侧枕木，矿车在转弯处脱轨翻覆。我们拆下破船板勉强支起半边石棚避寒，决定黎明前向矮人熔炉站撤离。',
    recipeOrEcologyNoteZh: '旧营搜寻提示：翻覆的生锈铁矿车斗与冷灰火塘旁常遗留未带走的矿镐零件、火绒与铁铆钉。',
  }),
  journal_collapsed_railhead_survey: Object.freeze({
    id: 'journal_collapsed_railhead_survey',
    titleZh: '《荒废矿道前哨测绘残页》',
    authorZh: '灰须外围勘脉师 托尔克',
    stratumHintZh: '依附岩壁的断轨矿探残址',
    excerptZh: '此处岩层空腔远比地表城邦稀疏辽阔，切忌孤军深入无路标石的黑暗留白带。若见青蓝孢光路标，便可循迹抵达安全汤锅营火。',
    recipeOrEcologyNoteZh: '野外辨识：破败石棚虽无热汤火光，但残垣背风处可暂避暗河寒雾并回收废铁轨材。',
  }),
});

export const DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES = Object.freeze({
  sunken_royal_stone_cottage: Object.freeze({
    id: 'sunken_royal_stone_cottage',
    nameZh: '半沉旧王都双层半木石屋',
    nameEn: 'Sunken Royal Two-Story Half-Timbered Stone Cottage',
    category: 'subterranean_village_dwelling',
    widthM: 6.8,
    depthM: 6.4,
    heightM: 5.9,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_sunken_royal_evacuation_diary',
    hasOutdoorCampPot: false,
    campPotLocalOffset: Object.freeze({ x: -1.15, y: 0.72, z: -0.65 }),
    doorThresholdLocalOffset: Object.freeze({ x: 0.0, y: 0.0, z: 3.65 }),
    cameraLocalVantage: Object.freeze({ x: 5.4, y: 4.3, z: 7.2, lookY: 2.1, fov: 46 }),
    signatureFeaturesZh: '下层青石砌块与上层悬挑半木灰泥墙、门前小石阶与锻铁暖光路灯、室内壁炉铁锅与书架日记',
  }),
  underground_stream_watermill_house: Object.freeze({
    id: 'underground_stream_watermill_house',
    nameZh: '地下暗河木轮水车磨坊小屋',
    nameEn: 'Subterranean Stream Timber-Waterwheel Mill House',
    category: 'subterranean_watermill',
    widthM: 7.8,
    depthM: 6.4,
    heightM: 5.6,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_subterranean_watermill_hydrology',
    prefersWaterside: true,
    hasOutdoorCampPot: false,
    campPotLocalOffset: Object.freeze({ x: -0.95, y: 0.72, z: -0.55 }),
    doorThresholdLocalOffset: Object.freeze({ x: -0.4, y: 0.0, z: 3.65 }),
    cameraLocalVantage: Object.freeze({ x: 6.4, y: 4.2, z: 7.0, lookY: 1.8, fov: 47 }),
    signatureFeaturesZh: '横跨暗河岸畔的引水木槽与大型八桨木轮水车、石磨盘、炉灶铁锅与水文日志',
  }),
  monster_gourmet_safe_camp_lodge: Object.freeze({
    id: 'monster_gourmet_safe_camp_lodge',
    nameZh: '魔物料理猎人安全石庐',
    nameEn: 'Monster-Gourmet Hunter Safe-Camp Stone Lodge',
    category: 'gourmet_hunter_safe_camp',
    widthM: 8.0,
    depthM: 7.4,
    heightM: 5.1,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_monster_gourmet_field_notes',
    hasOutdoorCampPot: true,
    isGourmetSafeHouse: true,
    campPotLocalOffset: Object.freeze({ x: 2.35, y: 0.78, z: 2.15 }),
    doorThresholdLocalOffset: Object.freeze({ x: -0.8, y: 0.0, z: 4.05 }),
    cameraLocalVantage: Object.freeze({ x: 5.8, y: 4.1, z: 7.6, lookY: 1.7, fov: 46 }),
    signatureFeaturesZh: '门廊悬吊风干魔物肉与大蒜香料串、前院设砖砌大铁锅篝火炖肉灶台、室内料理台与食谱手记',
  }),
  buried_golden_village_farmhouse: Object.freeze({
    id: 'buried_golden_village_farmhouse',
    nameZh: '地下黄金乡田园农舍',
    nameEn: 'Buried Golden-Country Whitewash & Terracotta Farmhouse',
    category: 'golden_country_farmstead',
    widthM: 8.4,
    depthM: 7.6,
    heightM: 5.3,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_buried_golden_country_almanac',
    hasOutdoorCampPot: false,
    campPotLocalOffset: Object.freeze({ x: -1.45, y: 0.72, z: -0.75 }),
    doorThresholdLocalOffset: Object.freeze({ x: -0.7, y: 0.0, z: 4.15 }),
    cameraLocalVantage: Object.freeze({ x: 6.2, y: 4.4, z: 7.8, lookY: 1.9, fov: 46 }),
    signatureFeaturesZh: '白灰石墙与红褐坡瓦顶、户外木栅地下菜畦与带辘轳顶棚的石砌水井、温暖农家灶台',
  }),
  orc_forager_timber_granary_hut: Object.freeze({
    id: 'orc_forager_timber_granary_hut',
    nameZh: '地下半兽人木栅储粮棚屋与熏肉架',
    nameEn: 'Subterranean Orc-Forager Palisade Granary Hut & Smokehouse',
    category: 'tribal_forager_granary',
    widthM: 7.4,
    depthM: 6.8,
    heightM: 5.1,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_orc_forager_smokehouse_ledger',
    hasOutdoorCampPot: true,
    campPotLocalOffset: Object.freeze({ x: 2.15, y: 0.72, z: 1.65 }),
    doorThresholdLocalOffset: Object.freeze({ x: -0.6, y: 0.0, z: 3.85 }),
    cameraLocalVantage: Object.freeze({ x: 5.6, y: 4.1, z: 7.3, lookY: 1.8, fov: 46 }),
    signatureFeaturesZh: '原木栅栏墙与菌皮茅草高坡顶、架空储粮木仓、炭火熏肉木架与采猎账册',
  }),
  dwarven_geothermal_smithy_cabin: Object.freeze({
    id: 'dwarven_geothermal_smithy_cabin',
    nameZh: '矮人地热铁匠石屋',
    nameEn: 'Dwarven Geothermal Basalt Smithy & Forge Cabin',
    category: 'dwarven_geothermal_smithy',
    widthM: 7.6,
    depthM: 6.8,
    heightM: 6.4,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_dwarven_geothermal_alloy_treatise',
    hasOutdoorCampPot: true,
    campPotLocalOffset: Object.freeze({ x: 2.05, y: 0.85, z: 0.85 }),
    doorThresholdLocalOffset: Object.freeze({ x: -0.5, y: 0.0, z: 3.85 }),
    cameraLocalVantage: Object.freeze({ x: 5.9, y: 4.5, z: 7.4, lookY: 2.0, fov: 46 }),
    signatureFeaturesZh: '玄武岩铜箍石屋、高耸火星烟囱、敞开锻造廊下的精铁双角铁砧与通红地热锻炉',
  }),
  sunken_canal_bell_chapel: Object.freeze({
    id: 'sunken_canal_bell_chapel',
    nameZh: '地下运河尖顶小礼拜钟楼',
    nameEn: 'Sunken-Canal Steepled Belfry Bell Chapel',
    category: 'subterranean_bell_chapel',
    widthM: 6.8,
    depthM: 7.8,
    heightM: 7.8,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_sunken_canal_bell_hymnal',
    prefersWaterside: true,
    hasOutdoorCampPot: false,
    campPotLocalOffset: Object.freeze({ x: -1.0, y: 0.74, z: -1.1 }),
    doorThresholdLocalOffset: Object.freeze({ x: 0.0, y: 0.0, z: 4.35 }),
    cameraLocalVantage: Object.freeze({ x: 6.0, y: 5.1, z: 8.4, lookY: 2.8, fov: 47 }),
    signatureFeaturesZh: '临水苍苔白石礼拜堂、彩绘微光花窗、悬吊青铜古钟的哥特尖顶钟楼与晚祷书台',
  }),
  adventurer_guild_relay_outpost_house: Object.freeze({
    id: 'adventurer_guild_relay_outpost_house',
    nameZh: '冒险者公会地下补给木屋',
    nameEn: 'Adventurer Guild Subterranean Relay Outpost Cabin',
    category: 'guild_relay_outpost',
    widthM: 7.4,
    depthM: 6.6,
    heightM: 5.3,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_adventurer_guild_relay_logbook',
    hasOutdoorCampPot: true,
    campPotLocalOffset: Object.freeze({ x: -1.35, y: 0.72, z: -0.55 }),
    doorThresholdLocalOffset: Object.freeze({ x: 0.0, y: 0.0, z: 3.75 }),
    cameraLocalVantage: Object.freeze({ x: 5.5, y: 4.2, z: 7.2, lookY: 1.9, fov: 46 }),
    signatureFeaturesZh: '半石半木绿岩瓦补给站、门廊羊皮纸悬赏委托板、室内双层冒险者木床铺与热汤炉灶',
  }),
  mad_alchemist_hermit_tower_house: Object.freeze({
    id: 'mad_alchemist_hermit_tower_house',
    nameZh: '隐居炼金术士地下观测圆塔屋',
    nameEn: 'Hermit Alchemist Subterranean Observatory Tower House',
    category: 'alchemist_observatory_tower',
    widthM: 7.0,
    depthM: 7.0,
    heightM: 7.5,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_mad_alchemist_ecosystem_grimoire',
    hasOutdoorCampPot: false,
    campPotLocalOffset: Object.freeze({ x: -0.9, y: 0.76, z: -0.8 }),
    doorThresholdLocalOffset: Object.freeze({ x: 0.0, y: 0.0, z: 3.95 }),
    cameraLocalVantage: Object.freeze({ x: 5.8, y: 4.9, z: 7.9, lookY: 2.6, fov: 47 }),
    signatureFeaturesZh: '八角阶梯石砌圆塔与尖锥石板顶、摆满翠绿青蓝紫红发光蒸馏瓶的凸肚窗台与炼金书库',
  }),
  ancient_seal_keeper_courtyard_manor: Object.freeze({
    id: 'ancient_seal_keeper_courtyard_manor',
    nameZh: '深层守印人围院古宅',
    nameEn: 'Ancient Seal-Keeper Walled Courtyard Manor',
    category: 'seal_keeper_courtyard_manor',
    widthM: 9.2,
    depthM: 8.8,
    heightM: 6.2,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_ancient_seal_keeper_chronicle',
    hasOutdoorCampPot: true,
    campPotLocalOffset: Object.freeze({ x: -1.6, y: 0.76, z: -1.8 }),
    doorThresholdLocalOffset: Object.freeze({ x: 0.0, y: 0.0, z: 4.85 }),
    cameraLocalVantage: Object.freeze({ x: 6.8, y: 4.8, z: 9.2, lookY: 2.1, fov: 47 }),
    signatureFeaturesZh: '符文横梁石柱门楼、青石围墙前院与发光黄金庭院古树、古雅庑殿脊瓦正堂与守印盟约书案',
  }),
});

export const DUNGEON_SUBTERRANEAN_HOUSE_LIST = Object.freeze(
  Object.values(DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES)
);

export const SUBTERRANEAN_RUINED_EXPEDITION_ARCHETYPES = Object.freeze({
  abandoned_delver_shanty_ruin: Object.freeze({
    id: 'abandoned_delver_shanty_ruin',
    nameZh: '废弃探险队坍塌石棚旧营',
    nameEn: 'Abandoned Delver Collapsed Stone Shanty & Derailed Minecart Ruin',
    category: 'ruined_expedition_camp',
    isRuinedExpeditionCamp: true,
    hasBrokenMinecart: true,
    widthM: 7.8,
    depthM: 7.2,
    heightM: 4.6,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_abandoned_delver_last_log',
    hasOutdoorCampPot: false,
    campPotLocalOffset: Object.freeze({ x: 1.55, y: 0.36, z: 1.45 }),
    doorThresholdLocalOffset: Object.freeze({ x: -0.35, y: 0.0, z: 3.85 }),
    cameraLocalVantage: Object.freeze({ x: 5.8, y: 4.2, z: 7.4, lookY: 1.5, fov: 46 }),
    signatureFeaturesZh: '依附岩壁半坍塌的残破干砌石墙、断裂焦木椽条与拼补破帆布斜棚、脱轨侧翻的锈蚀铁矿车与冷灰旧灶',
  }),
  collapsed_railhead_prospect_camp: Object.freeze({
    id: 'collapsed_railhead_prospect_camp',
    nameZh: '断轨荒废矿探前哨残址',
    nameEn: 'Collapsed Railhead Prospecting Shelter & Rusted Ore-Tub Ruin',
    category: 'ruined_expedition_camp',
    isRuinedExpeditionCamp: true,
    hasBrokenMinecart: true,
    widthM: 7.4,
    depthM: 6.8,
    heightM: 4.4,
    plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
    journalId: 'journal_collapsed_railhead_survey',
    hasOutdoorCampPot: false,
    campPotLocalOffset: Object.freeze({ x: -1.45, y: 0.34, z: 1.35 }),
    doorThresholdLocalOffset: Object.freeze({ x: 0.3, y: 0.0, z: 3.65 }),
    cameraLocalVantage: Object.freeze({ x: 5.5, y: 4.0, z: 7.1, lookY: 1.45, fov: 46 }),
    signatureFeaturesZh: '半掩于钟乳石岩肩下的歪斜沉船板修补矮棚、锈断窄轨枕木、半陷碎石中的破损矿车斗与苔蚀木箱残骸',
  }),
});

export const SUBTERRANEAN_RUINED_EXPEDITION_LIST = Object.freeze(
  Object.values(SUBTERRANEAN_RUINED_EXPEDITION_ARCHETYPES)
);

const SUBTERRANEAN_HOUSE_ARCHETYPE_ALIASES = Object.freeze({
  dwarven_geothermal_forge_hut: 'dwarven_geothermal_smithy_cabin',
  dwarven_forge: 'dwarven_geothermal_smithy_cabin',
  safe_camp: 'monster_gourmet_safe_camp_lodge',
  gourmet_safe_camp: 'monster_gourmet_safe_camp_lodge',
  watermill: 'underground_stream_watermill_house',
  watermill_house: 'underground_stream_watermill_house',
  golden_farmhouse: 'buried_golden_village_farmhouse',
  farmhouse: 'buried_golden_village_farmhouse',
  royal_cottage: 'sunken_royal_stone_cottage',
  orc_granary: 'orc_forager_timber_granary_hut',
  bell_chapel: 'sunken_canal_bell_chapel',
  guild_outpost: 'adventurer_guild_relay_outpost_house',
  alchemist_tower: 'mad_alchemist_hermit_tower_house',
  seal_manor: 'ancient_seal_keeper_courtyard_manor',
  expedition_ruin: 'abandoned_delver_shanty_ruin',
  ruined_camp: 'abandoned_delver_shanty_ruin',
  broken_minecart_camp: 'collapsed_railhead_prospect_camp',
});

export function resolveSubterraneanHouseArchetype(archetypeId) {
  const key = String(archetypeId || '').trim();
  if (DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES[key]) {
    return DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES[key];
  }
  if (SUBTERRANEAN_RUINED_EXPEDITION_ARCHETYPES[key]) {
    return SUBTERRANEAN_RUINED_EXPEDITION_ARCHETYPES[key];
  }
  const mapped = SUBTERRANEAN_HOUSE_ARCHETYPE_ALIASES[key.toLowerCase()];
  if (mapped && DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES[mapped]) {
    return DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES[mapped];
  }
  if (mapped && SUBTERRANEAN_RUINED_EXPEDITION_ARCHETYPES[mapped]) {
    return SUBTERRANEAN_RUINED_EXPEDITION_ARCHETYPES[mapped];
  }
  return DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES.sunken_royal_stone_cottage;
}

function stampSubterraneanMasonryPlinth(vol, x0, z0, x1, z1, groundV, stoneA, stoneB, quoinHex, mossHex = null) {
  for (let vy = 0; vy <= groundV; vy++) {
    const rowShift = (vy >> 1) & 1;
    for (let vz = z0; vz <= z1; vz++) {
      for (let vx = x0; vx <= x1; vx++) {
        const isOuter = vx === x0 || vx === x1 || vz === z0 || vz === z1;
        if (!isOuter && vy < groundV - 1) continue; // Hollow deep plinth core for fast greedy meshing, 100% solid outer masonry!
        const isCornerQuoin =
          (vx <= x0 + 1 || vx >= x1 - 1) &&
          (vz <= z0 + 1 || vz >= z1 - 1);
        let col = isCornerQuoin
          ? quoinHex
          : ((((vx >> 1) + (vz >> 1) + rowShift) % 3) === 0 ? stoneB : stoneA);
        if (mossHex && vy >= groundV - 2 && ((vx * 5 + vz * 3 + vy) % 7) === 0) {
          col = mixHexColor(col, mossHex, 0.52);
        }
        vol.set(vx, vy, vz, col, MAT_MATTE);
      }
    }
  }
}

function stampHouseInteriorHearthBooksAndJournal(vol, ix0, iz0, ix1, iz1, floorV, opts = {}) {
  const timberDark = opts.timberDark || 0x4f3320;
  const timberWarm = opts.timberWarm || 0x734b30;
  const stoneHearth = opts.stoneHearth || 0x57606b;
  const fireHex = opts.fireHex || 0xff5a1f;
  const stewHex = opts.stewHex || 0xfbbf24;

  // 1. Back-left Ashlar Stone Hearth Fireplace + Mantelpiece + Cast-Iron Simmering Broth Cauldron
  const hx = ix0 + 1;
  const hz = iz0 + 1;
  const hxEnd = Math.min(ix1 - 2, hx + 6);
  vol.box(hx, floorV + 1, hz, hxEnd, floorV + 9, hz + 3, stoneHearth, MAT_MATTE);
  vol.box(hx, floorV + 6, hz, hxEnd, floorV + 6, Math.min(iz1 - 1, hz + 4), timberDark, MAT_MATTE); // Mantel shelf
  vol.carve(hx + 1, floorV + 1, hz + 1, Math.max(hx + 2, hxEnd - 1), floorV + 5, hz + 3);
  vol.box(hx + 1, floorV + 1, hz + 1, Math.max(hx + 2, hxEnd - 1), floorV + 2, hz + 2, fireHex, MAT_EMISSIVE);
  // Cast-iron pot + bubbling golden-amber monster soup surface visible from doorway/window!
  const potMidX = Math.floor((hx + hxEnd) * 0.5);
  vol.box(potMidX - 1, floorV + 3, hz + 1, potMidX + 1, floorV + 4, hz + 2, 0x262930, MAT_METAL);
  vol.box(potMidX - 1, floorV + 4, hz + 1, potMidX + 1, floorV + 4, hz + 2, stewHex, MAT_EMISSIVE);
  vol.set(potMidX, floorV + 4, hz + 2, 0xfff3b0, MAT_EMISSIVE);
  // Mantelpiece spice & pickled-mushroom jars
  vol.set(hx + 1, floorV + 7, hz + 3, 0xd97706, MAT_MATTE);
  vol.set(hxEnd - 1, floorV + 7, hz + 3, 0xffc864, MAT_EMISSIVE);

  // 2. Back-right Multi-Shelf Wooden Bookshelf with Colored Tomes & Ceramic Crockery
  const bx1 = ix1 - 1;
  const bx0 = Math.max(hxEnd + 2, bx1 - 6);
  if (bx1 > bx0 + 1) {
    vol.box(bx0, floorV + 1, iz0 + 1, bx1, floorV + 10, iz0 + 2, timberDark, MAT_MATTE);
    const bookColors = [0x991b1b, 0x3b6e8c, 0x3d7a5a, 0xd97706, 0x7c5295];
    for (const shelfY of [floorV + 3, floorV + 6, floorV + 9]) {
      for (let bx = bx0 + 1; bx <= bx1 - 1; bx++) {
        vol.set(bx, shelfY, iz0 + 2, bookColors[(bx + shelfY) % bookColors.length], MAT_MATTE);
      }
    }
  }

  // 3. Center-right Solid Oak Dining/Prep Table, Camp Stools, Open Journal & Warm Table Lantern
  const tx0 = Math.max(ix0 + 3, Math.floor((ix0 + ix1) * 0.5) - 2);
  const tx1 = Math.min(ix1 - 2, tx0 + 5);
  const tz0 = Math.max(iz0 + 4, Math.floor((iz0 + iz1) * 0.5) - 1);
  const tz1 = Math.min(iz1 - 3, tz0 + 3);
  if (tx1 > tx0 + 1 && tz1 > tz0) {
    vol.box(tx0, floorV + 4, tz0, tx1, floorV + 4, tz1, timberWarm, MAT_MATTE);
    vol.box(tx0, floorV + 1, tz0, tx0, floorV + 3, tz0, timberDark, MAT_MATTE);
    vol.box(tx1, floorV + 1, tz0, tx1, floorV + 3, tz0, timberDark, MAT_MATTE);
    vol.box(tx0, floorV + 1, tz1, tx0, floorV + 3, tz1, timberDark, MAT_MATTE);
    vol.box(tx1, floorV + 1, tz1, tx1, floorV + 3, tz1, timberDark, MAT_MATTE);
    // Open parchment adventurer journal + warm amber table lantern + wooden soup bowl
    vol.box(tx0 + 1, floorV + 5, tz0 + 1, tx0 + 2, floorV + 5, tz0 + 2, 0xf5ebd6, MAT_MATTE);
    vol.set(tx0 + 2, floorV + 5, tz0 + 1, 0x38bdf8, MAT_EMISSIVE);
    vol.set(tx1 - 1, floorV + 5, tz0 + 1, 0xffbe55, MAT_EMISSIVE);
    vol.set(tx1 - 2, floorV + 5, tz1 - 1, 0xf59e0b, MAT_MATTE);
    // Wooden stools around table
    if (tz1 + 2 < iz1) {
      vol.box(tx0 + 1, floorV + 1, tz1 + 2, tx0 + 2, floorV + 2, tz1 + 2, timberDark, MAT_MATTE);
      if (tx1 - 2 > tx0 + 2) {
        vol.box(tx1 - 2, floorV + 1, tz1 + 2, tx1 - 1, floorV + 2, tz1 + 2, timberDark, MAT_MATTE);
      }
    }
  }
}

/**
 * Stamps upside-down sun-dried Dungeon-Meshi walking mushrooms, braided garlic strings & cave-herb
 * bundles hanging beneath roof eaves for authentic subterranean homestead warmth.
 */
function stampEaveDriedShroomAndHerbGarlands(vol, x0, x1, eaveY, zFront, zBack = null) {
  const sx = vol.sx;
  const sy = vol.sy;
  const sz = vol.sz;
  if (eaveY < 4 || eaveY >= sy - 1) return;

  const stampRowAtZ = (vz, skipCenterDoor = false) => {
    if (vz < 1 || vz >= sz - 1) return;
    const midX = Math.round((x0 + x1) * 0.5);
    for (let vx = Math.max(2, x0 + 2); vx <= Math.min(sx - 3, x1 - 2); vx += 3) {
      if (skipCenterDoor && Math.abs(vx - midX) <= 3) continue;
      const mod = Math.abs(vx + vz) % 3;
      if (mod === 0) {
        // Upside-down dried walking-mushroom cluster (stalk above + plump ochre/russet mushroom cap below)
        vol.set(vx, eaveY - 1, vz, 0xd6c29f, MAT_MATTE);
        vol.set(vx, eaveY - 2, vz, 0xe7d8be, MAT_MATTE);
        vol.set(vx, eaveY - 3, vz, 0xb8532a, MAT_MATTE);
        if (vx + 1 < sx - 1) vol.set(vx + 1, eaveY - 3, vz, 0xc97a40, MAT_MATTE);
      } else if (mod === 1) {
        // Hanging cave-herb & luminescent moss bundle
        vol.set(vx, eaveY - 1, vz, 0x4f6f36, MAT_MATTE);
        vol.set(vx, eaveY - 2, vz, 0x659244, MAT_MATTE);
        vol.set(vx, eaveY - 3, vz, 0x84a955, MAT_MATTE);
      } else {
        // Braided subterranean garlic & red-pepper spice string
        vol.set(vx, eaveY - 1, vz, 0xf3ead3, MAT_MATTE);
        vol.set(vx, eaveY - 2, vz, 0xe5d7b8, MAT_MATTE);
        vol.set(vx, eaveY - 3, vz, 0xb9382c, MAT_MATTE);
      }
    }
  };

  stampRowAtZ(zFront, true);
  if (typeof zBack === 'number') {
    stampRowAtZ(zBack, false);
  }
}

/**
 * Stamps a masonry chimney stack, glowing hearth flue throat, and 3 drifting stepped micro-voxel
 * cooking-smoke puffs rising above the roofline (0 smooth spheres, pure stepped voxel clusters).
 */
function stampChimneyAndCookingSmokePuffs(vol, cx0, cz0, baseY, chimneyTopY, stoneHex = 0x57606b, capHex = 0x3f4752) {
  const sx = vol.sx;
  const sy = vol.sy;
  const sz = vol.sz;
  const xStart = Math.max(2, Math.min(sx - 6, cx0));
  const zStart = Math.max(2, Math.min(sz - 6, cz0));
  const topV = Math.max(baseY + 3, Math.min(sy - 8, chimneyTopY));
  const spanH = Math.max(1, topV - baseY);
  const leanDirX = ((cx0 + cz0) & 1) === 0 ? 1 : -1;

  // Crooked stepped corbelled stone chimney shaft breaking rigid vertical boxiness
  for (let vy = baseY; vy <= topV; vy++) {
    const progress = (vy - baseY) / spanH;
    const shiftX = progress > 0.68 ? leanDirX * 2 : progress > 0.34 ? leanDirX : 0;
    const shiftZ = progress > 0.55 ? -1 : 0;
    const bx = Math.max(2, Math.min(sx - 6, xStart + shiftX));
    const bz = Math.max(2, Math.min(sz - 6, zStart + shiftZ));
    const rowHex = ((vy + bx) & 1) === 0 ? stoneHex : mixHexColor(stoneHex, capHex, 0.42);
    vol.box(bx, vy, bz, bx + 3, vy, bz + 3, rowHex, MAT_MATTE);
  }
  const topShiftX = leanDirX * 2;
  const topBX = Math.max(2, Math.min(sx - 6, xStart + topShiftX));
  const topBZ = Math.max(2, Math.min(sz - 6, zStart - 1));
  vol.box(topBX - 1, topV, topBZ - 1, Math.min(sx - 2, topBX + 4), topV, Math.min(sz - 2, topBZ + 4), capHex, MAT_MATTE);
  // Warm glowing ember throat inside crooked chimney mouth
  vol.box(topBX + 1, topV, topBZ + 1, topBX + 2, topV, topBZ + 2, 0xff6e24, MAT_EMISSIVE);

  // 3 stepped porous micro-voxel cooking smoke puffs drifting gently upward & +X/-Z
  const puffs = [
    { dx: 1, dy: 2, dz: 1, r: 1, hexA: 0xd6d3d1, hexB: 0xbdb8b3 },
    { dx: 2, dy: 4, dz: 0, r: 1, hexA: 0xe7e5e4, hexB: 0xc7c2bd },
    { dx: 3, dy: 6, dz: -1, r: 1, hexA: 0xf5f5f4, hexB: 0xd6d3d1 },
  ];
  for (let p = 0; p < puffs.length; p++) {
    const pf = puffs[p];
    const px = Math.min(sx - 3, Math.max(2, xStart + 1 + pf.dx));
    const py = topV + pf.dy;
    const pz = Math.min(sz - 3, Math.max(2, zStart + 1 + pf.dz));
    if (py >= sy - 1) break;
    for (let oz = -pf.r; oz <= pf.r; oz++) {
      for (let oy = 0; oy <= 1; oy++) {
        for (let ox = -pf.r; ox <= pf.r; ox++) {
          if (Math.abs(ox) + Math.abs(oz) + oy > 2) continue;
          if (py + oy < sy) {
            const smokeCol = ((ox + oy + oz + p) & 1) === 0 ? pf.hexA : pf.hexB;
            vol.set(px + ox, py + oy, pz + oz, smokeCol, MAT_MATTE);
          }
        }
      }
    }
  }
}

/**
 * Stamps a front gravel/cobble forecourt apron bordered by low dry-stone rubble courtyard walls
 * and a chiseled warm-amber guiding stone lantern pillar beside the threshold.
 */
function stampForecourtRubbleWallAndStoneLantern(
  vol,
  x0,
  x1,
  zWallFront,
  gV,
  stoneA = 0x626c78,
  stoneB = 0x4d5661,
  mossHex = 0x527a42
) {
  const sx = vol.sx;
  const sz = vol.sz;
  const zStart = Math.min(sz - 2, zWallFront + 1);
  const zEnd = Math.min(sz - 2, zWallFront + 5);
  if (zEnd <= zStart) return;

  const midX = Math.round((x0 + x1) * 0.5);
  const ax0 = Math.max(2, x0);
  const ax1 = Math.min(sx - 3, x1);

  // Gravel & mossy flagstone forecourt floor
  for (let vz = zStart; vz <= zEnd; vz++) {
    for (let vx = ax0; vx <= ax1; vx++) {
      const isCenterWalk = Math.abs(vx - midX) <= 3;
      const cobbleCol = isCenterWalk
        ? (((vx + vz) & 1) === 0 ? stoneA : mixHexColor(stoneA, 0x9aa5b1, 0.25))
        : (((vx * 3 + vz * 5) % 4) === 0 ? mixHexColor(stoneB, mossHex, 0.42) : stoneB);
      vol.set(vx, gV, vz, cobbleCol, MAT_MATTE);
    }
  }

  // Low stepped rubble perimeter walls leaving wide central threshold gate open
  for (let vx = ax0; vx <= ax1; vx++) {
    if (Math.abs(vx - midX) <= 4) continue;
    const wallH = ((vx * 7 + zEnd) % 3) === 0 ? 2 : 3;
    for (let h = 1; h <= wallH; h++) {
      const c = h === wallH && (vx & 1) === 0 ? mixHexColor(stoneA, mossHex, 0.48) : (h & 1 ? stoneA : stoneB);
      vol.set(vx, gV + h, zEnd, c, MAT_MATTE);
    }
  }
  for (let vz = zStart; vz <= zEnd; vz++) {
    for (const sideX of [ax0, ax1]) {
      const wallH = ((vz + sideX) & 1) === 0 ? 3 : 2;
      for (let h = 1; h <= wallH; h++) {
        vol.set(sideX, gV + h, vz, h === wallH ? mixHexColor(stoneA, mossHex, 0.35) : stoneB, MAT_MATTE);
      }
    }
  }

  // Chiseled Warm-Amber Guiding Stone Lantern Pillar (引路暖光石灯柱) flanking the gate
  const lx = Math.min(sx - 3, midX + 5 <= ax1 ? midX + 5 : ax1);
  const lz = zEnd;
  vol.box(Math.max(1, lx - 1), gV + 1, Math.max(1, lz - 1), Math.min(sx - 2, lx + 1), gV + 2, Math.min(sz - 2, lz + 1), stoneB, MAT_MATTE);
  vol.box(lx, gV + 3, lz, lx, gV + 8, lz, stoneA, MAT_MATTE);
  vol.box(Math.max(1, lx - 1), gV + 8, Math.max(1, lz - 1), Math.min(sx - 2, lx + 1), gV + 8, Math.min(sz - 2, lz + 1), stoneB, MAT_MATTE);
  // Glowing warm amber lantern chamber
  vol.box(lx, gV + 9, lz, lx, gV + 10, lz, 0xffe28a, MAT_EMISSIVE);
  if (lx - 1 >= 1) vol.set(lx - 1, gV + 9, lz, 0xffb84d, MAT_EMISSIVE);
  if (lz + 1 < sz - 1) vol.set(lx, gV + 9, lz + 1, 0xffb84d, MAT_EMISSIVE);
  // Stepped stone lantern roof cap & finial
  vol.box(Math.max(1, lx - 1), gV + 11, Math.max(1, lz - 1), Math.min(sx - 2, lx + 1), gV + 11, Math.min(sz - 2, lz + 1), stoneA, MAT_MATTE);
  vol.set(lx, gV + 12, lz, mixHexColor(stoneA, mossHex, 0.4), MAT_MATTE);
}

function stampPitchedGableRoof(vol, x0, z0, x1, z1, eaveV, peakRiseV, axis, tileA, tileB, gableHex, beamHex) {
  if (axis === 'x') {
    const midZ = (z0 + z1) * 0.5;
    const halfSpan = Math.max(1, (z1 - z0) * 0.5);
    for (let vz = z0; vz <= z1; vz++) {
      const dist = Math.abs(vz - midZ) / halfSpan;
      const roofV = eaveV + Math.round((1 - dist) * peakRiseV);
      for (let vx = x0; vx <= x1; vx++) {
        const isEdge = vx === x0 || vx === x1 || Math.abs(vz - midZ) <= 0.6;
        const c = isEdge ? beamHex : ((((vx >> 1) + vz) & 1) === 0 ? tileA : tileB);
        vol.box(vx, Math.max(eaveV, roofV - 1), vz, vx, roofV, vz, c, MAT_MATTE);
        if (vx === x0 + 1 || vx === x1 - 1) {
          if (roofV - 2 >= eaveV) {
            vol.box(vx, eaveV, vz, vx, roofV - 2, vz, gableHex, MAT_MATTE);
          }
        }
      }
    }
  } else {
    const midX = (x0 + x1) * 0.5;
    const halfSpan = Math.max(1, (x1 - x0) * 0.5);
    for (let vx = x0; vx <= x1; vx++) {
      const dist = Math.abs(vx - midX) / halfSpan;
      const roofV = eaveV + Math.round((1 - dist) * peakRiseV);
      for (let vz = z0; vz <= z1; vz++) {
        const isEdge = vz === z0 || vz === z1 || Math.abs(vx - midX) <= 0.6;
        const c = isEdge ? beamHex : ((((vx >> 1) + vz) & 1) === 0 ? tileA : tileB);
        vol.box(vx, Math.max(eaveV, roofV - 1), vz, vx, roofV, vz, c, MAT_MATTE);
        if (vz === z0 + 1 || vz === z1 - 1) {
          if (roofV - 2 >= eaveV) {
            vol.box(vx, eaveV, vz, vx, roofV - 2, vz, gableHex, MAT_MATTE);
          }
        }
      }
    }
  }
}

function sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0, z0, x1, z1, y0, y1, wallHexA, wallHexB, beamHex, winGlowHex, doorHalfV = 3) {
  const midX = Math.round((x0 + x1) * 0.5);
  const midZ = Math.round((z0 + z1) * 0.5);
  const winLo = y0 + 4;
  const winHi = Math.min(y1 - 2, y0 + 8);
  const warmAmberCore = mixHexColor(winGlowHex, 0xffe8a3, 0.45);
  const hasFrontFlankWins = (x1 - x0) >= 18;

  for (let vy = y0; vy <= y1; vy++) {
    const isTopPlate = vy === y1;
    for (let vz = z0; vz <= z1; vz++) {
      for (let vx = x0; vx <= x1; vx++) {
        const onX = vx === x0 || vx === x1;
        const onZ = vz === z0 || vz === z1;
        if (!onX && !onZ) continue;

        // Open front (+Z) arched foyer doorway so players can see the interior hearth, pot stove, table & bookshelf!
        if (vz === z1 && Math.abs(vx - midX) <= doorHalfV && vy <= y0 + 9) {
          const archCut = vy <= y0 + 7 || Math.abs(vx - midX) <= doorHalfV - 1;
          if (archCut) continue;
        }
        // Frame doorway posts
        if (vz === z1 && Math.abs(vx - midX) === doorHalfV + 1 && vy <= y0 + 10) {
          vol.set(vx, vy, vz, beamHex, MAT_MATTE);
          continue;
        }

        // Front flanking, side & back warm amber mullioned windows (creating vivid warm-vs-cool subterranean contrast!)
        const isSideWin = onX && Math.abs(vz - midZ) <= 2 && vy >= winLo && vy <= winHi;
        const isBackWin = vz === z0 && Math.abs(vx - midX) <= 2 && vy >= winLo && vy <= winHi;
        const isFrontFlankWin =
          hasFrontFlankWins &&
          vz === z1 &&
          (Math.abs(vx - (x0 + 3)) <= 1 || Math.abs(vx - (x1 - 3)) <= 1) &&
          Math.abs(vx - midX) > doorHalfV + 2 &&
          vy >= winLo &&
          vy <= winHi;

        if (isSideWin || isBackWin || isFrontFlankWin) {
          const isMullion =
            (isSideWin && vz === midZ) ||
            (isBackWin && vx === midX) ||
            vy === Math.round((winLo + winHi) * 0.5);
          const paneHex = vy === winLo + 1 ? warmAmberCore : winGlowHex;
          vol.set(vx, vy, vz, isMullion ? beamHex : paneHex, isMullion ? MAT_MATTE : MAT_EMISSIVE);
          continue;
        }

        const isCornerPost = onX && onZ;
        const col = isCornerPost || isTopPlate
          ? beamHex
          : ((((vx >> 1) + (vz >> 1) + (vy >> 1)) % 3) === 0 ? wallHexB : wallHexA);
        vol.set(vx, vy, vz, col, MAT_MATTE);
      }
    }
  }

  // Projecting window sills under side & back warm amber windows
  if (winLo - 1 >= y0) {
    if (x0 - 1 >= 0) vol.box(x0 - 1, winLo - 1, midZ - 2, x0 - 1, winLo - 1, midZ + 2, beamHex, MAT_MATTE);
    if (x1 + 1 < vol.sx) vol.box(x1 + 1, winLo - 1, midZ - 2, x1 + 1, winLo - 1, midZ + 2, beamHex, MAT_MATTE);
    if (z0 - 1 >= 0) vol.box(midX - 2, winLo - 1, z0 - 1, midX + 2, winLo - 1, z0 - 1, beamHex, MAT_MATTE);
  }
}

function sculptSubterraneanHouseVolume(archetypeId) {
  const spec = resolveSubterraneanHouseArchetype(archetypeId);
  const vs = SUBTERRANEAN_HOUSE_VOXEL_SIZE;
  const gV = SUBTERRANEAN_HOUSE_PLINTH_VOXELS; // y = 0.0m datum at voxel index 17; plinth goes down to -2.72m!
  const sx = Math.max(36, Math.ceil((spec.widthM + 0.96) / vs));
  const sz = Math.max(36, Math.ceil((spec.depthM + 0.96) / vs));
  const sy = gV + Math.max(42, Math.ceil((spec.heightM + 1.55) / vs));
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const cx = Math.floor(sx * 0.5);
  const cz = Math.floor(sz * 0.5);

  if (spec.id === 'sunken_royal_stone_cottage') {
    // 1) 半沉旧王都双层半木石屋：暖琥珀窗棂、屋檐悬挂风干走路菇/草药串、炊烟团、碎石矮墙前院与引路暖光石灯柱
    const x0 = 5, x1 = sx - 6, z0 = 5, z1 = sz - 10;
    stampSubterraneanMasonryPlinth(vol, x0, z0, x1, z1 + 5, gV, 0x52606e, 0x424e59, 0x6b7b8c, 0x4b783c);
    vol.box(x0 + 1, gV, z0 + 1, x1 - 1, gV, z1 - 1, 0x614632, MAT_MATTE);
    sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0, z0, x1, z1, gV + 1, gV + 12, 0x5a6875, 0x495663, 0x4a3222, 0xffb84d, 3);
    stampHouseInteriorHearthBooksAndJournal(vol, x0 + 1, z0 + 1, x1 - 1, z1 - 1, gV);
    // Cantilevered Tudor half-timbered upper story with warm amber leaded windows
    const ux0 = x0 - 1, ux1 = x1 + 1, uz0 = z0 - 1, uz1 = z1 + 1;
    vol.box(ux0, gV + 13, uz0, ux1, gV + 13, uz1, 0x4a3222, MAT_MATTE);
    for (let vy = gV + 14; vy <= gV + 22; vy++) {
      for (let vz = uz0; vz <= uz1; vz++) {
        for (let vx = ux0; vx <= ux1; vx++) {
          if (vx !== ux0 && vx !== ux1 && vz !== uz0 && vz !== uz1) continue;
          const isTimberFrame = (vx % 6 === 0 || vz % 6 === 0 || vy === gV + 18 || vy === gV + 22);
          const isUpperWin =
            ((vz === uz1 || vz === uz0) && Math.abs(vx - cx) <= 2 && vy >= gV + 16 && vy <= gV + 20) ||
            ((vx === ux0 || vx === ux1) && Math.abs(vz - cz) <= 2 && vy >= gV + 16 && vy <= gV + 20);
          if (isUpperWin) {
            const isBar = vx === cx || vz === cz || vy === gV + 18;
            vol.set(vx, vy, vz, isBar ? 0x4a3222 : 0xffc86b, isBar ? MAT_MATTE : MAT_EMISSIVE);
          } else {
            vol.set(vx, vy, vz, isTimberFrame ? 0x4a3222 : 0xd8cfc0, MAT_MATTE);
          }
        }
      }
    }
    stampPitchedGableRoof(vol, ux0 - 1, uz0 - 1, ux1 + 1, uz1 + 1, gV + 23, 10, 'x', 0x3b4d5e, 0x2f3e4d, 0xd8cfc0, 0x3d281a);
    stampEaveDriedShroomAndHerbGarlands(vol, ux0, ux1, gV + 23, uz1 + 1, uz0 - 1);
    stampChimneyAndCookingSmokePuffs(vol, x0 + 2, z0 + 1, gV + 22, gV + 34, 0x4e5a66, 0x39434d);
    stampForecourtRubbleWallAndStoneLantern(vol, x0, x1, z1, gV, 0x6b7b8c, 0x52606e, 0x4b783c);
  } else if (spec.id === 'underground_stream_watermill_house') {
    // 2) 横跨地下暗河的木轮水车磨坊小屋：水力石磨槽、三级活性炭滤毒水槽、暖琥珀窗、屋檐走路菇与炊烟前院
    const x0 = 5, x1 = sx - 13, z0 = 6, z1 = sz - 9;
    stampSubterraneanMasonryPlinth(vol, x0, z0, sx - 4, z1 + 5, gV, 0x54606b, 0x434d57, 0x687785, 0x3b6e65);
    vol.box(x0 + 1, gV, z0 + 1, x1 - 1, gV, z1 - 1, 0x694b34, MAT_MATTE);
    sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0, z0, x1, z1, gV + 1, gV + 14, 0x6e5038, 0x593f2b, 0x3f2a1c, 0xffbd59, 3);
    stampHouseInteriorHearthBooksAndJournal(vol, x0 + 1, z0 + 1, x1 - 1, z1 - 1, gV);
    // Hydraulic Stone Mill-Trough (水力石磨槽): axle gear shaft + carved granite mill-race trough + rotary millstones & grain hopper
    vol.box(x1 - 8, gV + 1, cz - 3, x1 - 2, gV + 3, cz + 2, 0x6e7885, MAT_MATTE);
    vol.box(x1 - 7, gV + 3, cz - 2, x1 - 4, gV + 5, cz + 1, 0x9aa5b1, MAT_MATTE);
    vol.box(x1 - 6, gV + 6, cz - 1, x1 - 5, gV + 7, cz, 0xc29b61, MAT_MATTE); // Grain hopper
    vol.box(x1 - 8, gV + 2, cz + 2, x1 - 5, gV + 2, cz + 3, 0xf3ead3, MAT_MATTE); // Ground flour trough
    // Three-Stage Toxin-Filtering Settling Water Trough (滤毒水槽: 活性炭滤床 -> 石英砂 -> 净水活水池) visible near front foyer!
    const fx0 = x0 + 2, fx1 = Math.min(x1 - 9, x0 + 9), fz0 = z1 - 5, fz1 = z1 - 2;
    if (fx1 >= fx0 + 4) {
      vol.box(fx0, gV + 1, fz0, fx1, gV + 3, fz1, 0x5f6b78, MAT_MATTE);
      vol.box(fx0 + 1, gV + 3, fz0 + 1, fx0 + 2, gV + 3, fz1 - 1, 0x262930, MAT_MATTE); // Charcoal detox bed
      vol.box(fx0 + 3, gV + 3, fz0 + 1, fx0 + 4, gV + 3, fz1 - 1, 0xd8cfc0, MAT_MATTE); // Quartz sand filter
      vol.box(fx0 + 5, gV + 3, fz0 + 1, fx1 - 1, gV + 3, fz1 - 1, 0x38bdf8, MAT_EMISSIVE); // Purified spring basin
    }
    stampPitchedGableRoof(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 15, 11, 'x', 0x6b442a, 0x573620, 0x6e5038, 0x3b2416);
    stampEaveDriedShroomAndHerbGarlands(vol, x0, x1, gV + 15, z1 + 1, z0 - 1);
    stampChimneyAndCookingSmokePuffs(vol, x0 + 2, z0 + 1, gV + 18, gV + 29, 0x54606b, 0x3f4852);
    stampForecourtRubbleWallAndStoneLantern(vol, x0, x1, z1, gV, 0x687785, 0x4e5a66, 0x3b6e65);
    // Elevated wooden aqueduct sluice trough + turquoise stream cascade
    const wxWheel = x1 + 3;
    vol.box(wxWheel - 1, gV + 15, z0 - 2, wxWheel + 2, gV + 17, cz + 2, 0x523623, MAT_MATTE);
    vol.box(wxWheel, gV + 17, z0 - 2, wxWheel + 1, gV + 17, cz + 2, 0x22d3ee, MAT_EMISSIVE);
    // Large 3D multi-paddle timber waterwheel dipping down into the stream
    const wheelCY = gV + 4;
    const wheelR = 10;
    vol.box(x1 - 1, wheelCY, cz - 1, wxWheel + 2, wheelCY + 1, cz, 0x3b2416, MAT_MATTE);
    for (let dz = -wheelR; dz <= wheelR; dz++) {
      for (let dy = -wheelR; dy <= wheelR; dy++) {
        const d = Math.hypot(dy, dz);
        const vy = wheelCY + dy;
        const vz = cz + dz;
        if (vy < 2 || vy >= sy - 1 || vz < 1 || vz >= sz - 1) continue;
        const isRim = d >= wheelR - 1.4 && d <= wheelR + 0.5;
        const isSpoke = d < wheelR - 1.2 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1);
        if (isRim || isSpoke) {
          vol.box(wxWheel, vy, vz, wxWheel + 1, vy, vz, isRim ? 0x634129 : 0x4a2f1d, MAT_MATTE);
        }
        if (d >= wheelR + 0.3 && d <= wheelR + 1.5 && ((dy + dz) & 1) === 0) {
          vol.box(wxWheel - 1, vy, vz, wxWheel + 2, vy, vz, dy < 0 ? 0x38bdf8 : 0x7c5335, dy < 0 ? MAT_EMISSIVE : MAT_MATTE);
        }
      }
    }
  } else if (spec.id === 'monster_gourmet_safe_camp_lodge') {
    // 3) 地下料理猎人安全石庐：铸铁大汤锅沸腾高汤表面、围坐木凳、屋檐风干走路菇/香草串、炊烟团与前院引路石灯
    const x0 = 4, x1 = sx - 16, z0 = 5, z1 = sz - 13;
    stampSubterraneanMasonryPlinth(vol, x0, z0, sx - 4, sz - 4, gV, 0x5c646e, 0x4a5159, 0x737d8a, 0x527a42);
    vol.box(x0 + 1, gV, z0 + 1, sx - 5, gV, sz - 5, 0x6b6359, MAT_MATTE);
    sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0, z0, x1, z1, gV + 1, gV + 13, 0x635c54, 0x524b44, 0x4a311f, 0xffb84d, 3);
    stampHouseInteriorHearthBooksAndJournal(vol, x0 + 1, z0 + 1, x1 - 1, z1 - 1, gV);
    // Interior butcher's oak chopping block & iron cleaver visible through open doorway
    vol.box(x0 + 2, gV + 1, z1 - 4, x0 + 5, gV + 4, z1 - 2, 0x7c5233, MAT_MATTE);
    vol.box(x0 + 3, gV + 5, z1 - 3, x0 + 4, gV + 5, z1 - 3, 0xcbd5e1, MAT_METAL);
    stampPitchedGableRoof(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 14, 11, 'x', 0x7a4b31, 0x633b25, 0x635c54, 0x3d2617);
    stampEaveDriedShroomAndHerbGarlands(vol, x0, x1, gV + 14, z1 + 1, z0 - 1);
    stampChimneyAndCookingSmokePuffs(vol, x0 + 2, z0 + 1, gV + 19, gV + 30, 0x524b44, 0x3d3731);
    stampForecourtRubbleWallAndStoneLantern(vol, x0, sx - 5, z1 + 5, gV, 0x737d8a, 0x565e69, 0x527a42);
    // Front timber-post porch awning hung with cured monster-meat haunches, dried walking mushrooms & garlic/herb garlands!
    const pz1 = z1 + 6;
    vol.box(x0, gV + 12, z1 + 1, x1, gV + 13, pz1, 0x5e3c26, MAT_MATTE);
    vol.box(x0 + 1, gV + 1, pz1 - 1, x0 + 1, gV + 11, pz1 - 1, 0x472d1c, MAT_MATTE);
    vol.box(x1 - 1, gV + 1, pz1 - 1, x1 - 1, gV + 11, pz1 - 1, 0x472d1c, MAT_MATTE);
    stampEaveDriedShroomAndHerbGarlands(vol, x0, x1, gV + 12, pz1);
    // Forecourt brick-masonry bonfire stove + oversized cast-iron cauldron with bubbling rich monster broth & circle of wooden camp stools!
    const potCX = x1 + 6;
    const potCZ = z1 + 1;
    vol.box(potCX - 3, gV + 1, potCZ - 3, potCX + 3, gV + 2, potCZ + 3, 0x8c422d, MAT_MATTE);
    vol.box(potCX - 2, gV + 2, potCZ - 2, potCX + 2, gV + 3, potCZ + 2, 0xff5500, MAT_EMISSIVE);
    // Cast-iron cauldron body + Forged side ring handles
    vol.box(potCX - 3, gV + 3, potCZ - 3, potCX + 3, gV + 6, potCZ + 3, 0x23272e, MAT_METAL);
    vol.set(potCX - 4, gV + 5, potCZ, 0x3f4652, MAT_METAL);
    vol.set(potCX + 4, gV + 5, potCZ, 0x3f4652, MAT_METAL);
    // Rich bubbling golden-amber stock surface + diced wyvern meat, mushroom slices & green herbs + rising steam wisps!
    vol.box(potCX - 2, gV + 6, potCZ - 2, potCX + 2, gV + 6, potCZ + 2, 0xfbbf24, MAT_EMISSIVE);
    vol.set(potCX, gV + 6, potCZ, 0xfff3b0, MAT_EMISSIVE);
    vol.set(potCX - 1, gV + 6, potCZ + 1, 0xfff3b0, MAT_EMISSIVE);
    vol.set(potCX + 1, gV + 6, potCZ - 1, 0xb9382c, MAT_MATTE);
    vol.set(potCX - 1, gV + 6, potCZ - 1, 0x65a30d, MAT_MATTE);
    vol.set(potCX + 1, gV + 6, potCZ + 1, 0xd6c29f, MAT_MATTE);
    vol.set(potCX, gV + 8, potCZ, 0xe7e5e4, MAT_MATTE);
    vol.set(potCX + 1, gV + 10, potCZ, 0xd6d3d1, MAT_MATTE);
    // Iron tripod frame over the cauldron
    vol.line(potCX - 3, gV + 1, potCZ - 3, potCX, gV + 12, potCZ, 0.8, 0x323842, MAT_METAL);
    vol.line(potCX + 3, gV + 1, potCZ - 3, potCX, gV + 12, potCZ, 0.8, 0x323842, MAT_METAL);
    vol.line(potCX, gV + 1, potCZ + 3, potCX, gV + 12, potCZ, 0.8, 0x323842, MAT_METAL);
    // 4 Wooden Camp Stools arranged around the simmering cauldron (围坐木凳)
    for (const [sdx, sdz] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
      const sx0 = potCX + sdx;
      const sz0 = potCZ + sdz;
      if (sx0 >= 2 && sx0 <= sx - 3 && sz0 >= 2 && sz0 <= sz - 3) {
        vol.box(sx0 - 1, gV + 1, sz0, sx0, gV + 2, sz0, 0x6e472b, MAT_MATTE);
        vol.box(sx0 - 1, gV + 2, sz0 - 1, sx0, gV + 2, sz0 + 1, 0x855836, MAT_MATTE);
      }
    }
  } else if (spec.id === 'buried_golden_village_farmhouse') {
    // 4) 地下黄金乡田园农舍：金果木桶、拱形石砌壁炉、木栅菜畦、石砌水井、暖琥珀窗、屋檐香草串与炊烟前院
    const x0 = 4, x1 = sx - 18, z0 = 6, z1 = sz - 11;
    stampSubterraneanMasonryPlinth(vol, x0, z0, sx - 4, sz - 4, gV, 0x827666, 0x6b6052, 0x9c8e7b, 0x568e3e);
    vol.box(x0 + 1, gV, z0 + 1, x1 - 1, gV, z1 - 1, 0x855e3c, MAT_MATTE);
    sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0, z0, x1, z1, gV + 1, gV + 13, 0xe6dfd3, 0xd4cbbd, 0x6b482e, 0xffd166, 3);
    stampHouseInteriorHearthBooksAndJournal(vol, x0 + 1, z0 + 1, x1 - 1, z1 - 1, gV, {
      stoneHearth: 0x8c8273,
      fireHex: 0xff6a1f,
      stewHex: 0xfacc15,
    });
    // Interior & Porch Iron-Hooped Golden-Fruit Oak Barrels (金果木桶) brimming with glowing sun-apples!
    for (const [bxBarrel, bzBarrel] of [[x1 - 4, z1 - 4], [x1 + 2, z1 + 1], [x0 - 2 > 1 ? x0 + 1 : x0 + 2, z1 + 2]]) {
      if (bxBarrel >= 2 && bxBarrel <= sx - 4 && bzBarrel >= 2 && bzBarrel <= sz - 4) {
        vol.box(bxBarrel, gV + 1, bzBarrel, bxBarrel + 2, gV + 4, bzBarrel + 2, 0x6e472b, MAT_MATTE);
        vol.box(bxBarrel, gV + 2, bzBarrel, bxBarrel + 2, gV + 2, bzBarrel + 2, 0x374151, MAT_METAL);
        vol.box(bxBarrel, gV + 4, bzBarrel, bxBarrel + 2, gV + 4, bzBarrel + 2, 0xfacc15, MAT_EMISSIVE);
        vol.set(bxBarrel + 1, gV + 5, bzBarrel + 1, 0xfef08a, MAT_EMISSIVE);
      }
    }
    stampPitchedGableRoof(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 14, 11, 'x', 0xb54d32, 0x993f28, 0xe6dfd3, 0x5c3b24);
    stampEaveDriedShroomAndHerbGarlands(vol, x0, x1, gV + 14, z1 + 1, z0 - 1);
    stampChimneyAndCookingSmokePuffs(vol, x0 + 2, z0 + 1, gV + 19, gV + 31, 0x9c8e7b, 0x786c5e);
    stampForecourtRubbleWallAndStoneLantern(vol, x0, x1 + 4, z1 + 3, gV, 0x9c8e7b, 0x7d7161, 0x568e3e);
    // Side wooden-fenced vegetable garden plots (木栅菜畦)
    const gx0 = x1 + 2, gx1 = sx - 5, gz0 = z0 + 1, gz1 = z1 - 1;
    vol.box(gx0, gV, gz0, gx1, gV, gz1, 0x568e3e, MAT_MATTE);
    for (let fx = gx0; fx <= gx1; fx++) {
      vol.box(fx, gV + 1, gz0, fx, gV + 2, gz0, (fx & 1) === 0 ? 0x704c30 : 0x5c3d26, MAT_MATTE);
      vol.box(fx, gV + 1, gz1, fx, gV + 2, gz1, (fx & 1) === 0 ? 0x704c30 : 0x5c3d26, MAT_MATTE);
    }
    for (let fz = gz0; fz <= gz1; fz++) {
      vol.box(gx1, gV + 1, fz, gx1, gV + 2, fz, (fz & 1) === 0 ? 0x704c30 : 0x5c3d26, MAT_MATTE);
    }
    for (let rowZ = gz0 + 3; rowZ <= gz1 - 3; rowZ += 4) {
      vol.box(gx0 + 2, gV + 1, rowZ - 1, gx1 - 2, gV + 1, rowZ, 0x453122, MAT_MATTE);
      for (let cxCrop = gx0 + 2; cxCrop <= gx1 - 2; cxCrop += 2) {
        const isGoldenGourd = ((cxCrop + rowZ) % 6) === 0;
        vol.set(cxCrop, gV + 2, rowZ, isGoldenGourd ? 0xf59e0b : 0x4d9438, MAT_MATTE);
      }
    }
    // Forecourt stone-masonry draw-well (石砌水井)
    const wxWell = x1 + 8, wzWell = z1 + 3;
    if (wxWell + 3 < sx - 1 && wzWell + 2 < sz - 1) {
      vol.box(wxWell - 2, gV + 1, wzWell - 2, wxWell + 2, gV + 4, wzWell + 2, 0x8b857c, MAT_MATTE);
      vol.box(wxWell - 1, gV + 1, wzWell - 1, wxWell + 1, gV + 3, wzWell + 1, 0x38bdf8, MAT_EMISSIVE);
      vol.box(wxWell - 2, gV + 5, wzWell, wxWell - 2, gV + 10, wzWell, 0x5c3d26, MAT_MATTE);
      vol.box(wxWell + 2, gV + 5, wzWell, wxWell + 2, gV + 10, wzWell, 0x5c3d26, MAT_MATTE);
      vol.box(wxWell - 3, gV + 11, wzWell - 2, wxWell + 3, gV + 12, wzWell + 2, 0xa8462c, MAT_MATTE);
    }
  } else if (spec.id === 'orc_forager_timber_granary_hut') {
    // 5) 地下半兽人木栅储粮棚屋与熏肉架：暖琥珀窗、屋檐风干走路菇、炊烟团、储粮麻袋与碎石矮墙石灯前院
    const x0 = 5, x1 = sx - 16, z0 = 6, z1 = sz - 9;
    stampSubterraneanMasonryPlinth(vol, x0, z0, sx - 4, z1 + 5, gV, 0x544b45, 0x423a35, 0x6b5f57, 0x4b6e3c);
    vol.box(x0 + 1, gV, z0 + 1, x1 - 1, gV, z1 - 1, 0x573b26, MAT_MATTE);
    sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0, z0, x1, z1, gV + 1, gV + 12, 0x5e3e28, 0x4a301e, 0x362214, 0xffad42, 3);
    stampHouseInteriorHearthBooksAndJournal(vol, x0 + 1, z0 + 1, x1 - 1, z1 - 1, gV);
    // Stacked burlap grain sacks & dried mushroom baskets inside foyer
    vol.box(x1 - 5, gV + 1, z1 - 4, x1 - 2, gV + 3, z1 - 2, 0xb89b72, MAT_MATTE);
    stampPitchedGableRoof(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 13, 14, 'z', 0x8a6f41, 0x735b34, 0x5e3e28, 0xd6d3c9);
    stampEaveDriedShroomAndHerbGarlands(vol, x0, x1, gV + 13, z1 + 1, z0 - 1);
    stampChimneyAndCookingSmokePuffs(vol, x0 + 2, z0 + 2, gV + 19, gV + 30, 0x544b45, 0x3d3530);
    stampForecourtRubbleWallAndStoneLantern(vol, x0, x1 + 3, z1, gV, 0x6b5f57, 0x4f4640, 0x4b6e3c);
    // Side A-frame timber smokehouse meat-curing rack (熏肉架) over glowing charcoal embers
    const rx0 = x1 + 3, rx1 = sx - 5, rz0 = cz - 5, rz1 = cz + 5;
    vol.box(rx0, gV + 1, rz0, rx1, gV + 1, rz1, 0x473c38, MAT_MATTE);
    vol.box(rx0 + 1, gV + 2, cz - 2, rx1 - 1, gV + 2, cz + 2, 0xea580c, MAT_EMISSIVE);
    for (const rzP of [rz0 + 1, rz1 - 1]) {
      vol.line(rx0, gV + 2, rzP, Math.round((rx0 + rx1) * 0.5), gV + 11, rzP, 0.9, 0x4a301e, MAT_MATTE);
      vol.line(rx1, gV + 2, rzP, Math.round((rx0 + rx1) * 0.5), gV + 11, rzP, 0.9, 0x4a301e, MAT_MATTE);
    }
    const barX = Math.round((rx0 + rx1) * 0.5);
    vol.box(barX, gV + 11, rz0, barX, gV + 11, rz1, 0x362214, MAT_MATTE);
    for (let mz = rz0 + 2; mz <= rz1 - 2; mz += 2) {
      vol.box(barX, gV + 6, mz, barX, gV + 10, mz, 0xa83e32, MAT_MATTE);
    }
  } else if (spec.id === 'dwarven_geothermal_smithy_cabin') {
    // 6) 矮人地热铁匠石屋（兼容 dwarven_geothermal_forge_hut）：赤红地热铁砧炉火、风箱淬火槽、暖琥珀窗与炊烟前院
    const x0 = 5, x1 = sx - 16, z0 = 6, z1 = sz - 9;
    stampSubterraneanMasonryPlinth(vol, x0, z0, sx - 4, z1 + 5, gV, 0x4a444d, 0x3a353d, 0x635a66, 0xa38c68);
    vol.box(x0 + 1, gV, z0 + 1, sx - 5, gV, z1 - 1, 0x524b54, MAT_MATTE);
    sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0, z0, x1, z1, gV + 1, gV + 14, 0x4f4954, 0x3e3942, 0xb87d3b, 0xffa838, 3);
    stampHouseInteriorHearthBooksAndJournal(vol, x0 + 1, z0 + 1, x1 - 1, z1 - 1, gV, { fireHex: 0xff3b00 });
    // Interior crimson geothermal magma-channel hearth & forged weapon rack visible from doorway!
    vol.box(x1 - 6, gV + 1, z0 + 3, x1 - 3, gV + 2, z0 + 6, 0x38323b, MAT_MATTE);
    vol.box(x1 - 5, gV + 2, z0 + 4, x1 - 4, gV + 2, z0 + 5, 0xff3b00, MAT_EMISSIVE);
    vol.box(x1 - 5, gV + 3, z1 - 4, x1 - 3, gV + 4, z1 - 3, 0x262a33, MAT_METAL); // Interior finishing anvil
    vol.set(x1 - 4, gV + 5, z1 - 3, 0xff5500, MAT_EMISSIVE); // Red-hot forged blade billet
    stampPitchedGableRoof(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 15, 9, 'x', 0x3d3942, 0x302d35, 0x4f4954, 0xb87d3b);
    stampEaveDriedShroomAndHerbGarlands(vol, x0, x1, gV + 15, z1 + 1, z0 - 1);
    stampForecourtRubbleWallAndStoneLantern(vol, x0, sx - 5, z1, gV, 0x635a66, 0x4a444d, 0xa38c68);
    // Open Dwarven geothermal forge bay + blazing crimson furnace + smoke-puffing chimney + red-hot anvil & quench tub
    const fx0 = x1 + 1, fx1 = sx - 5;
    vol.box(fx0, gV + 12, z0 + 1, fx1, gV + 13, z1 - 1, 0x3d3942, MAT_MATTE);
    vol.box(fx1, gV + 1, z1 - 2, fx1, gV + 11, z1 - 2, 0xb87d3b, MAT_METAL);
    vol.box(fx1, gV + 1, z0 + 2, fx1, gV + 11, z0 + 2, 0xb87d3b, MAT_METAL);
    // Geothermal magma fissure conduit feeding blazing crimson forge furnace
    vol.box(fx0 + 1, gV, z0 + 4, fx0 + 6, gV, cz + 4, 0xdc2626, MAT_EMISSIVE);
    vol.box(fx0 + 1, gV + 1, z0 + 2, fx0 + 6, gV + 12, z0 + 7, 0x453e45, MAT_MATTE);
    vol.box(fx0 + 2, gV + 2, z0 + 4, fx0 + 5, gV + 6, z0 + 7, 0xff3300, MAT_EMISSIVE);
    vol.box(fx0 + 3, gV + 4, z0 + 6, fx0 + 4, gV + 5, z0 + 7, 0xfef08a, MAT_EMISSIVE);
    stampChimneyAndCookingSmokePuffs(vol, fx0 + 2, z0 + 3, gV + 13, gV + 33, 0x3a353d, 0xb87d3b);
    // Double-horned black-iron anvil on oak stump + glowing crimson steel bar + stone quench trough
    const ax = fx0 + 5, az = cz + 3;
    vol.box(ax - 1, gV + 1, az - 1, ax + 1, gV + 2, az + 1, 0x5c3d26, MAT_MATTE);
    vol.box(ax - 2, gV + 3, az - 1, ax + 2, gV + 4, az + 1, 0x262a33, MAT_METAL);
    vol.box(ax - 1, gV + 5, az, ax + 1, gV + 5, az, 0xff4500, MAT_EMISSIVE);
    if (az + 4 <= z1) {
      vol.box(ax - 2, gV + 1, az + 2, ax + 1, gV + 3, az + 4, 0x57534e, MAT_MATTE);
      vol.box(ax - 1, gV + 3, az + 3, ax, gV + 3, az + 3, 0x38bdf8, MAT_EMISSIVE);
    }
  } else if (spec.id === 'sunken_canal_bell_chapel') {
    // 7) 地下运河尖顶小礼拜钟楼：暖琥珀花窗与幽蓝运河冷暖辉映、屋檐香草串、侧壁炉炊烟与临水碎石小院石灯
    const x0 = 6, x1 = sx - 7, z0 = 5, z1 = sz - 10;
    stampSubterraneanMasonryPlinth(vol, x0, z0, x1, z1 + 5, gV, 0x62707d, 0x4f5b66, 0x7b8b99, 0x3b7370);
    vol.box(x0 + 1, gV, z0 + 1, x1 - 1, gV, z1 - 1, 0x596673, MAT_MATTE);
    sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0, z0, x1, z1, gV + 1, gV + 14, 0x748291, 0x606d7a, 0x8e9eab, 0xffc46b, 3);
    stampHouseInteriorHearthBooksAndJournal(vol, x0 + 1, z0 + 1, x1 - 1, z1 - 1, gV, { fireHex: 0xff8c24, stewHex: 0xfbbf24 });
    // Candlelit oak prayer pews inside chapel nave
    vol.box(x1 - 7, gV + 1, cz, x1 - 3, gV + 2, cz + 1, 0x5c3d26, MAT_MATTE);
    vol.set(x1 - 3, gV + 3, cz, 0xffe28a, MAT_EMISSIVE);
    stampPitchedGableRoof(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 15, 10, 'z', 0x36495c, 0x2b3b4a, 0x748291, 0x8e9eab);
    stampEaveDriedShroomAndHerbGarlands(vol, x0, x1, gV + 15, z1 + 1, z0 - 1);
    stampChimneyAndCookingSmokePuffs(vol, x0 + 1, z0 + 1, gV + 17, gV + 29, 0x62707d, 0x47525e);
    stampForecourtRubbleWallAndStoneLantern(vol, x0, x1, z1, gV, 0x7b8b99, 0x5c6a78, 0x3b7370);
    // Rising square belfry bell-tower + suspended bronze bell + steep pointed voxel spire!
    const bx0 = cx - 5, bx1 = cx + 5, bz0 = z1 - 9, bz1 = z1;
    vol.box(bx0, gV + 15, bz0, bx1, gV + 31, bz1, 0x748291, MAT_MATTE);
    vol.carve(bx0 + 2, gV + 22, bz0, bx1 - 2, gV + 28, bz1);
    vol.carve(bx0, gV + 22, bz0 + 2, bx1, gV + 28, bz1 - 2);
    vol.box(cx - 1, gV + 24, Math.max(bz0 + 2, bz1 - 6), cx + 1, gV + 27, bz1 - 4, 0xd99b38, MAT_METAL);
    vol.set(cx, gV + 23, Math.round((bz0 + bz1) * 0.5), 0xfef08a, MAT_EMISSIVE);
    for (let s = 0; s < 14 && gV + 32 + s < sy; s++) {
      const shrink = Math.min(4, Math.floor(s / 3));
      vol.box(bx0 + shrink, gV + 32 + s, bz0 + shrink, bx1 - shrink, gV + 32 + s, bz1 - shrink, 0x304254, MAT_MATTE);
    }
  } else if (spec.id === 'adventurer_guild_relay_outpost_house') {
    // 8) 冒险者公会地下补给木屋：暖琥珀窗、委托板、双层木床、屋檐风干走路菇/草药串、炊烟团与碎石小院石灯
    const x0 = 5, x1 = sx - 6, z0 = 6, z1 = sz - 10;
    stampSubterraneanMasonryPlinth(vol, x0, z0, x1, z1 + 5, gV, 0x57626e, 0x465059, 0x6e7b8a, 0x4d7c3f);
    vol.box(x0 + 1, gV, z0 + 1, x1 - 1, gV, z1 - 1, 0x6b4a31, MAT_MATTE);
    sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0, z0, x1, z1, gV + 1, gV + 13, 0x694830, 0x543925, 0x3d2819, 0xffc266, 3);
    stampHouseInteriorHearthBooksAndJournal(vol, x0 + 1, z0 + 1, x1 - 1, z1 - 1, gV);
    // Interior two-tier adventurer wooden bunk beds (双层木床铺) + supply ration crates
    vol.box(x1 - 8, gV + 2, z0 + 3, x1 - 2, gV + 2, z0 + 7, 0x8c3b2b, MAT_MATTE);
    vol.box(x1 - 8, gV + 7, z0 + 3, x1 - 2, gV + 7, z0 + 7, 0x3b6e8c, MAT_MATTE);
    vol.box(x1 - 8, gV + 1, z0 + 3, x1 - 8, gV + 9, z0 + 7, 0x4a2f1d, MAT_MATTE);
    vol.box(x1 - 2, gV + 1, z0 + 3, x1 - 2, gV + 9, z0 + 7, 0x4a2f1d, MAT_MATTE);
    stampPitchedGableRoof(vol, x0 - 1, z0 - 1, x1 + 1, z1 + 1, gV + 14, 11, 'x', 0x35594b, 0x29473c, 0x694830, 0x3d2819);
    stampEaveDriedShroomAndHerbGarlands(vol, x0, x1, gV + 14, z1 + 1, z0 - 1);
    stampChimneyAndCookingSmokePuffs(vol, x0 + 2, z0 + 1, gV + 19, gV + 30, 0x57626e, 0x414a54);
    stampForecourtRubbleWallAndStoneLantern(vol, x0, x1, z1, gV, 0x6e7b8a, 0x525d69, 0x4d7c3f);
    // Front porch quest commission board (委托板) pinned with parchment notices
    const bx0 = x0 + 1, bx1 = Math.min(cx - 4, x0 + 8), bz = z1 + 2;
    if (bx1 > bx0 + 2) {
      vol.box(bx0, gV + 1, bz, bx0, gV + 9, bz, 0x4a2f1d, MAT_MATTE);
      vol.box(bx1, gV + 1, bz, bx1, gV + 9, bz, 0x4a2f1d, MAT_MATTE);
      vol.box(bx0, gV + 4, bz, bx1, gV + 9, bz, 0x63422b, MAT_MATTE);
      for (let px = bx0 + 1; px <= bx1 - 1; px += 2) {
        vol.box(px, gV + 5, bz + 1, px, gV + 7, bz + 1, 0xf5ebd6, MAT_MATTE);
        vol.set(px, gV + 8, bz + 1, 0xb9382c, MAT_MATTE);
      }
    }
    vol.box(cx - 1, gV + 12, z1 + 1, cx + 1, gV + 13, z1 + 2, 0xffc864, MAT_EMISSIVE);
  } else if (spec.id === 'mad_alchemist_hermit_tower_house') {
    // 9) 隐居炼金术士地下观测圆塔屋：暖琥珀窗与三色蒸馏瓶窗台、檐下草药串、炼金烟囱炊烟团与前院引路石灯
    const rad = Math.min(cx, cz) - 6;
    stampSubterraneanMasonryPlinth(vol, cx - rad, cz - rad, cx + rad, cz + rad + 4, gV, 0x564c69, 0x443b54, 0x6e6285, 0x6366f1);
    for (let vy = gV; vy <= gV + 25; vy++) {
      for (let vz = cz - rad; vz <= cz + rad; vz++) {
        for (let vx = cx - rad; vx <= cx + rad; vx++) {
          const d = Math.hypot(vx - cx, vz - cz);
          if (vy === gV && d <= rad - 0.5) {
            vol.set(vx, vy, vz, 0x523c30, MAT_MATTE);
            continue;
          }
          if (d >= rad - 1.5 && d <= rad + 0.3) {
            const isFoyer = vz > cz + rad - 3 && Math.abs(vx - cx) <= 2 && vy <= gV + 9;
            if (isFoyer) continue;
            // Warm amber glowing tower windows on upper & lower quadrants
            const isWarmWin =
              vy >= gV + 15 &&
              vy <= gV + 19 &&
              (Math.abs(vx - cx) <= 1 || Math.abs(vz - cz) <= 1);
            if (isWarmWin) {
              const isMullion = vx === cx || vz === cz || vy === gV + 17;
              vol.set(vx, vy, vz, isMullion ? 0x3b2d4a : 0xffc266, isMullion ? MAT_MATTE : MAT_EMISSIVE);
              continue;
            }
            const col = ((vx + vz + (vy >> 1)) % 3) === 0 ? 0x4c425e : 0x615578;
            vol.set(vx, vy, vz, col, MAT_MATTE);
          }
        }
      }
    }
    stampHouseInteriorHearthBooksAndJournal(vol, cx - rad + 3, cz - rad + 3, cx + rad - 3, cz + rad - 3, gV, {
      fireHex: 0xff8c24,
      stewHex: 0x10b981,
    });
    // Protruding stone bay windowsills lined with glowing emerald, cyan & amber distillation flasks!
    const flaskColors = [0x10b981, 0x38bdf8, 0xffb84d, 0xd946ef];
    for (const [wxOff, wzOff] of [[-rad - 1, 0], [rad + 1, 0], [0, -rad - 1]]) {
      const sillY = gV + 11;
      for (let k = -2; k <= 2; k++) {
        const sxPos = wxOff === 0 ? cx + k : cx + wxOff;
        const szPos = wzOff === 0 ? cz + k : cz + wzOff;
        vol.set(sxPos, sillY, szPos, 0x7c7094, MAT_MATTE);
        vol.box(sxPos, sillY + 1, szPos, sxPos, sillY + 2, szPos, flaskColors[Math.abs(k) % flaskColors.length], MAT_EMISSIVE);
      }
    }
    stampEaveDriedShroomAndHerbGarlands(vol, cx - rad + 2, cx + rad - 2, gV + 25, cz + rad + 1, cz - rad - 1);
    stampChimneyAndCookingSmokePuffs(vol, cx - rad + 1, cz - rad + 1, gV + 22, gV + 34, 0x564c69, 0x3b324a);
    stampForecourtRubbleWallAndStoneLantern(vol, cx - rad, cx + rad, cz + rad, gV, 0x6e6285, 0x504663, 0x527a42);
    // Conical stepped slate observatory spire
    for (let s = 0; s < 16 && gV + 26 + s < sy; s++) {
      const rCone = Math.max(1.0, (rad + 2.2) * (1 - s / 16));
      for (let vz = Math.max(0, Math.floor(cz - rCone - 1)); vz <= Math.min(sz - 1, Math.ceil(cz + rCone + 1)); vz++) {
        for (let vx = Math.max(0, Math.floor(cx - rCone - 1)); vx <= Math.min(sx - 1, Math.ceil(cx + rCone + 1)); vx++) {
          const d = Math.hypot(vx - cx, vz - cz);
          if (d <= rCone && d >= rCone - 1.6) {
            vol.set(vx, gV + 26 + s, vz, ((vx + vz) & 1) === 0 ? 0x352c4a : 0x463a61, MAT_MATTE);
          }
        }
      }
    }
  } else if (!spec.isRuinedExpeditionCamp) {
    // 10) ancient_seal_keeper_courtyard_manor: 深层守印人围院古宅，带石柱门楼、庭院古树、暖琥珀窗、檐下草药串、炊烟与引路石灯
    const x0 = 4, x1 = sx - 5, z0 = 4, z1 = sz - 5;
    const manorZ1 = cz + 2;
    stampSubterraneanMasonryPlinth(vol, x0, z0, x1, z1, gV, 0x6b6578, 0x565161, 0x857e94, 0x65a30d);
    vol.box(x0 + 1, gV, z0 + 1, x1 - 1, gV, z1 - 1, 0x756f82, MAT_MATTE);
    sculptHollowBoxWallsWithWindowsAndFoyer(vol, x0 + 2, z0 + 2, x1 - 2, manorZ1, gV + 1, gV + 14, 0x827b91, 0x6d677a, 0x4f3524, 0xffd166, 3);
    stampHouseInteriorHearthBooksAndJournal(vol, x0 + 3, z0 + 3, x1 - 3, manorZ1 - 1, gV);
    stampPitchedGableRoof(vol, x0 + 1, z0 + 1, x1 - 1, manorZ1 + 1, gV + 15, 11, 'x', 0x8f3d2c, 0x753022, 0x827b91, 0xc89b3c);
    stampEaveDriedShroomAndHerbGarlands(vol, x0 + 2, x1 - 2, gV + 15, manorZ1 + 1, z0 + 1);
    stampChimneyAndCookingSmokePuffs(vol, x0 + 3, z0 + 2, gV + 19, gV + 31, 0x6b6578, 0x514c5c);
    // Low stone courtyard perimeter walls + pillared stone gatehouse portal + warm guiding stone lantern
    for (let vx = x0 + 1; vx <= x1 - 1; vx++) {
      if (Math.abs(vx - cx) > 4) {
        vol.box(vx, gV + 1, z1 - 1, vx, gV + 5, z1 - 1, 0x6e687a, MAT_MATTE);
      }
    }
    for (let vz = manorZ1 + 1; vz <= z1 - 1; vz++) {
      vol.box(x0 + 1, gV + 1, vz, x0 + 1, gV + 5, vz, 0x6e687a, MAT_MATTE);
      vol.box(x1 - 1, gV + 1, vz, x1 - 1, gV + 5, vz, 0x6e687a, MAT_MATTE);
    }
    vol.box(cx - 5, gV + 1, z1 - 2, cx - 4, gV + 13, z1, 0x8c859c, MAT_MATTE);
    vol.box(cx + 4, gV + 1, z1 - 2, cx + 5, gV + 13, z1, 0x8c859c, MAT_MATTE);
    vol.box(cx - 6, gV + 14, z1 - 3, cx + 6, gV + 16, z1 + 1, 0x753022, MAT_MATTE);
    vol.box(cx - 1, gV + 13, z1, cx + 1, gV + 13, z1, 0xfbbf24, MAT_EMISSIVE);
    // Forecourt warm guiding stone lantern beside manor gate
    const gxLantern = Math.min(x1 - 2, cx + 7);
    vol.box(gxLantern, gV + 1, z1, gxLantern, gV + 7, z1, 0x857e94, MAT_MATTE);
    vol.box(gxLantern, gV + 8, z1, gxLantern, gV + 9, z1, 0xffcf70, MAT_EMISSIVE);
    vol.set(gxLantern, gV + 10, z1, 0x6b6578, MAT_MATTE);
    // Ancient golden-canopy courtyard tree inside forecourt
    const tx = x0 + 8, tz = Math.round((manorZ1 + z1) * 0.5);
    vol.box(tx, gV + 1, tz, tx + 1, gV + 10, tz + 1, 0x543824, MAT_MATTE);
    for (let dz = -4; dz <= 4; dz++) {
      for (let dy = 0; dy <= 6; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy * 1.2, dz) <= 4.3) {
            const isFruit = ((dx * 3 + dy * 5 + dz * 7) % 11) === 0;
            vol.set(
              tx + dx,
              Math.min(sy - 1, gV + 10 + dy),
              tz + dz,
              isFruit ? 0xfef08a : ((dx + dy + dz) & 1) === 0 ? 0xd99b26 : 0x65a30d,
              isFruit ? MAT_EMISSIVE : MAT_MATTE
            );
          }
        }
      }
    }
  }

  // Dedicated 3D sculpting override for dilapidated expedition ruins & broken minecart camps,
  // OR organic rock-buttress embedment + patched shipwreck-plank lean-to awning for inhabited dwellings!
  if (spec.isRuinedExpeditionCamp) {
    const isRailheadVariant = spec.id === 'collapsed_railhead_prospect_camp';
    const x0 = 5, x1 = sx - 13, z0 = 5, z1 = sz - 10;
    // Deep -2.72m weathered mossy dry-stone plinth foundation sunk into cavern strata
    stampSubterraneanMasonryPlinth(
      vol,
      3,
      3,
      sx - 4,
      sz - 4,
      gV,
      isRailheadVariant ? 0x454952 : 0x4c4843,
      isRailheadVariant ? 0x32363d : 0x383430,
      0x5e5a54,
      0x3d6b52
    );
    // Uneven cracked stone & dirt camp floor littered with fallen masonry pebbles
    for (let vz = 4; vz <= sz - 5; vz++) {
      for (let vx = 4; vx <= sx - 5; vx++) {
        const fCol = ((vx * 5 + vz * 3) % 7) === 0
          ? 0x3d5c47
          : (((vx + vz) & 1) === 0 ? 0x47433e : 0x383531);
        vol.set(vx, gV, vz, fCol, MAT_MATTE);
      }
    }
    // Craggy natural cavern cliff-shoulder outcrop (-Z / -X corner) that half-buries the ruined shelter
    for (let vz = 2; vz <= z0 + 9; vz++) {
      for (let vx = 2; vx <= x0 + 10; vx++) {
        const distCorner = Math.hypot((vx - 2) * 0.85, (vz - 2) * 0.95);
        const rockTop = gV + Math.max(0, Math.round(16 - distCorner * 1.45));
        if (rockTop > gV) {
          for (let vy = 0; vy <= Math.min(sy - 2, rockTop); vy++) {
            const rCol = vy === rockTop && ((vx + vz) % 4 === 0)
              ? 0x347865
              : (((vx + vy + vz) % 3) === 0 ? 0x3a3f47 : 0x4d535e);
            vol.set(vx, vy, vz, rCol, MAT_MATTE);
          }
        }
      }
    }
    // Half-collapsed irregular dry-stone shanty walls (one gable standing, opposite corner crumbled to rubble!)
    for (let vz = z0; vz <= z1; vz++) {
      for (let vx = x0; vx <= x1; vx++) {
        const onPerim = vx === x0 || vx === x1 || vz === z0 || vz === z1;
        if (!onPerim) continue;
        // Wide ragged breach on front (+Z) and collapsed northeast (+X) corner
        if (vz === z1 && Math.abs(vx - (cx - 3)) <= 3) continue;
        const collapseBias = ((vx - x0) * 0.55 + (vz - z0) * 0.35);
        const jag = ((vx * 7 + vz * 11) % 4) - 1;
        const maxWallH = Math.max(2, Math.round(13 - collapseBias * 0.52 + jag));
        for (let h = 1; h <= maxWallH && gV + h < sy - 2; h++) {
          // Cracked dark unlit window opening on standing west wall
          if (vx === x0 && Math.abs(vz - cz) <= 1 && h >= 5 && h <= 8) continue;
          const wCol = h === maxWallH && ((vx + vz) & 1) === 0
            ? 0x3f6148
            : (((vx + h + vz) & 1) === 0 ? 0x59544e : 0x45413c);
          vol.set(vx, gV + h, vz, wCol, MAT_MATTE);
        }
      }
    }
    // Fallen masonry rubble blocks & snapped charred rafters inside & beside collapsed wall
    for (const [rx, rz, rh] of [[x1 + 1, z0 + 3, 3], [x1 + 2, z0 + 6, 2], [x1 - 2, z1 - 2, 2], [x1 + 1, z1 + 1, 2]]) {
      if (rx < sx - 3 && rz < sz - 3) {
        vol.box(rx, gV + 1, rz, rx + 1, gV + rh, rz + 1, 0x524e48, MAT_MATTE);
      }
    }
    // Sagging patched shipwreck-plank & torn canvas lean-to roof slanting off the standing west/north wall
    for (let vz = z0; vz <= z1 - 2; vz++) {
      for (let vx = x0 - 1; vx <= x0 + 11; vx++) {
        if (((vx * 3 + vz * 5) % 11) === 0) continue; // Torn holes in weathered roof!
        const roofY = gV + 14 - Math.floor((vx - (x0 - 1)) * 0.45);
        if (roofY > gV + 5 && roofY < sy - 2) {
          const patchCol = ((vx >> 1) + (vz >> 1)) % 3 === 0
            ? 0x5c402c // Salvaged shipwreck plank
            : (((vx + vz) & 1) === 0 ? 0x6b5b45 : 0x4a3f35); // Weathered canvas tarpaulin
          vol.set(vx, roofY, vz, patchCol, MAT_MATTE);
        }
      }
    }
    // Snapped narrow-gauge rusted iron minecart rails on rotted wooden sleepers (+X yard)
    const railX0 = x1 + 2;
    const railX1 = Math.min(sx - 5, railX0 + 7);
    for (let rz = z0 + 1; rz <= sz - 6; rz++) {
      if (rz === cz + 1 || rz === cz + 2) continue; // Snapped rail gap!
      if ((rz % 3) === 0) {
        vol.box(railX0 - 1, gV + 1, rz, railX1, gV + 1, rz, 0x422d1e, MAT_MATTE);
      }
      vol.set(railX0, gV + 2, rz, 0x6b3e26, MAT_METAL);
      if (railX0 + 4 < sx - 3) {
        vol.set(railX0 + 4, gV + 2, rz, 0x5c341f, MAT_METAL);
      }
    }
    // Overturned / derailed rusted iron ore minecart (破损锈蚀矿车) + spilled ore & rubble!
    const mcX = Math.min(sx - 10, railX0);
    const mcZ = Math.min(sz - 12, cz - 2);
    vol.box(mcX, gV + 2, mcZ, mcX + 5, gV + 6, mcZ + 7, 0x5c3824, MAT_METAL);
    vol.carve(mcX + 1, gV + 3, mcZ + 1, mcX + 5, gV + 6, mcZ + 6); // Tilted open rusted tub mouth facing +X/+Y
    // Rusted iron wheel flanges sticking up on the overturned side
    vol.box(mcX - 1, gV + 3, mcZ + 1, mcX - 1, gV + 4, mcZ + 2, 0x374151, MAT_METAL);
    vol.box(mcX - 1, gV + 3, mcZ + 5, mcX - 1, gV + 4, mcZ + 6, 0x374151, MAT_METAL);
    // Spilled dull iron/quartz ore chunks & faint bioluminescent cave moss
    vol.box(mcX + 4, gV + 1, mcZ + 2, mcX + 6, gV + 2, mcZ + 5, 0x4b5563, MAT_MATTE);
    vol.set(mcX + 6, gV + 2, mcZ + 3, 0x38bdf8, MAT_EMISSIVE);
    // Cold ash-filled stone firepit ring + tipped-over dented iron kettle in forecourt
    const ashX = cx - 1, ashZ = z1 + 2;
    if (ashZ + 2 < sz - 2) {
      vol.box(ashX - 1, gV + 1, ashZ - 1, ashX + 2, gV + 1, ashZ + 2, 0x4b5563, MAT_MATTE);
      vol.box(ashX, gV + 1, ashZ, ashX + 1, gV + 1, ashZ + 1, 0x1f2937, MAT_MATTE);
      vol.box(ashX + 2, gV + 1, ashZ, ashX + 3, gV + 2, ashZ + 1, 0x2f3540, MAT_METAL);
      vol.set(ashX - 2, gV + 2, ashZ + 1, 0x2dd4bf, MAT_EMISSIVE); // Dim bioluminescent spore tuft on rock
    }
  } else {
    // Break matchbox symmetry on inhabited dwellings:
    // 1) Craggy cavern-rock buttress embedded into one rear corner (-Z), anchoring the dwelling into cave geology
    const buttressOnRight = (spec.id.length & 1) === 1;
    const bxCorner = buttressOnRight ? sx - 3 : 2;
    const bxDir = buttressOnRight ? -1 : 1;
    for (let dz = 0; dz <= 9; dz++) {
      for (let dx = 0; dx <= 8; dx++) {
        const vx = bxCorner + dx * bxDir;
        const vz = 2 + dz;
        if (vx < 1 || vx >= sx - 1 || vz < 1 || vz >= sz - 1) continue;
        const dist = Math.hypot(dx * 0.95, dz * 0.88);
        const topH = gV + Math.max(0, Math.round(14 - dist * 1.65));
        if (topH > gV) {
          for (let vy = 0; vy <= Math.min(sy - 3, topH); vy++) {
            const rockHex = vy === topH && ((vx + vz) % 5 === 0)
              ? 0x4b7845
              : (((vx + vy + vz) & 1) === 0 ? 0x47505c : 0x38404a);
            vol.set(vx, vy, vz, rockHex, MAT_MATTE);
          }
        }
      }
    }
    // 2) Asymmetric weathered shipwreck-plank side lean-to awning & uneven repair deck on opposite flank
    const leanOnLeft = buttressOnRight;
    const lxEdge = leanOnLeft ? 2 : sx - 5;
    const lz0 = Math.max(6, cz - 5);
    const lz1 = Math.min(sz - 10, cz + 4);
    if (lz1 > lz0 + 3) {
      stampSubterraneanMasonryPlinth(vol, lxEdge, lz0, lxEdge + 3, lz1, gV, 0x4a525c, 0x394047, 0x5c6673, 0x4b7845);
      // Uneven salvaged shipwreck-plank side deck & firewood/supply stack
      for (let vz = lz0; vz <= lz1; vz++) {
        for (let vx = lxEdge; vx <= lxEdge + 3; vx++) {
          vol.set(vx, gV + 1, vz, ((vx + vz) & 1) === 0 ? 0x63432b : 0x4d3320, MAT_MATTE);
        }
      }
      vol.box(lxEdge + 1, gV + 2, lz0, lxEdge + 1, gV + 9, lz0, 0x422b1b, MAT_MATTE);
      vol.box(lxEdge + 1, gV + 2, lz1, lxEdge + 1, gV + 9, lz1, 0x422b1b, MAT_MATTE);
      vol.box(lxEdge + 1, gV + 2, lz0 + 2, lxEdge + 2, gV + 4, lz0 + 4, 0x734e32, MAT_MATTE);
      for (let vz = lz0 - 1; vz <= lz1 + 1; vz++) {
        for (let dx = 0; dx <= 3; dx++) {
          const vx = leanOnLeft ? lxEdge + dx : lxEdge + 3 - dx;
          const ry = gV + 9 + Math.floor(dx * 0.7);
          const patchCol = ((vx + vz) % 3) === 0 ? 0x54606e : 0x6b482e;
          vol.set(vx, ry, vz, patchCol, MAT_MATTE);
        }
      }
    }
  }

  return {
    vol,
    vs,
    originOffset: {
      x: -cx * vs,
      y: -gV * vs, // Exactly -2.72m (<= -2.5m)!
      z: -cz * vs,
    },
    localMinY: Number((-gV * vs).toFixed(2)),
    localMaxY: Number(((sy - gV) * vs).toFixed(2)),
  };
}

export function buildSubterraneanHouse3D(archetypeId = 'sunken_royal_stone_cottage', options = {}) {
  const spec = resolveSubterraneanHouseArchetype(archetypeId);
  const mats = getSharedLabyrinthMaterials(options.materials);
  const cacheKey = `v18_r5_subterranean_house:${spec.id}`;
  let cached = SUBTERRANEAN_HOUSE_CACHE.get(cacheKey);
  if (!cached) {
    const sculpted = sculptSubterraneanHouseVolume(spec.id);
    const built = buildGreedyVoxelGeometry(sculpted.vol, sculpted.vs, sculpted.originOffset);
    cached = Object.freeze({
      cacheKey,
      spec,
      solidGeometry: built.geometry,
      emissiveGeometry: built.emissiveGeometry || null,
      hasSolid: built.stats.solidQuads > 0,
      hasEmissive: Boolean(built.emissiveGeometry && built.stats.emissiveQuads > 0),
      stats: built.stats,
      localMinY: sculpted.localMinY,
      localMaxY: sculpted.localMaxY,
    });
    SUBTERRANEAN_HOUSE_CACHE.set(cacheKey, cached);
  }

  const group = instantiateCachedPartPivot(`SubterraneanHouse_${spec.id}`, 0, 0, 0, cached, mats);
  const wx = Number(options.x ?? options.worldPos?.x ?? 0);
  const wy = Number(options.y ?? options.worldPos?.y ?? 0);
  const wz = Number(options.z ?? options.worldPos?.z ?? 0);
  const yaw = Number(options.yaw ?? 0);
  group.position.set(wx, wy, wz);
  group.rotation.y = yaw;
  group.userData.houseArchetypeId = spec.id;
  group.userData.houseNameZh = spec.nameZh;
  group.userData.localMinY = cached.localMinY;
  group.userData.localMaxY = cached.localMaxY;
  group.userData.plinthDepthM = spec.plinthDepthM;
  group.userData.journalId = spec.journalId;
  return markNonTerrainPropHierarchy(group, false);
}

function buildSubterraneanEcologyProp3D(kind, variantIdx = 0, mats = null) {
  const sharedMats = getSharedLabyrinthMaterials(mats);
  const vIdx = Math.abs(variantIdx | 0) % 3;
  const cacheKey = `v18_sub_eco:${kind}:${vIdx}`;
  const vs = 0.20;

  const entry = getCachedVoxelPart(
    SUBTERRANEAN_ECOLOGY_PROP_CACHE,
    cacheKey,
    vs,
    { x: -12 * vs, y: -4 * vs, z: -12 * vs },
    () => {
      const vol = new MicroVoxelVolume(25, 34, 25);
      const cx = 12, cz = 12, gV = 4; // -0.8m root footing into subterranean terrain!
      if (kind === 'giant_bioluminescent_mushroom') {
        const capMain = vIdx === 0 ? 0x6366f1 : vIdx === 1 ? 0x8b5cf6 : 0x0ea5e9;
        const capGlow = vIdx === 0 ? 0x38bdf8 : vIdx === 1 ? 0xe879f9 : 0x5eead4;
        const stemH = 14 + vIdx * 3;
        for (let y = 0; y <= gV + stemH; y++) {
          const leanX = Math.round(Math.sin((y / (gV + stemH)) * 1.3) * (vIdx === 1 ? -2 : 2));
          const rStem = y < gV + 3 ? 2.4 : 1.7;
          for (let dz = -3; dz <= 3; dz++) {
            for (let dx = -3; dx <= 3; dx++) {
              if (Math.hypot(dx, dz) <= rStem) {
                vol.set(cx + leanX + dx, y, cz + dz, ((y + dx) & 1) === 0 ? 0xe2e8f0 : 0xcbd5e1, MAT_MATTE);
              }
            }
          }
        }
        const topX = cx + Math.round(Math.sin(1.3) * (vIdx === 1 ? -2 : 2));
        const capBaseY = gV + stemH;
        const capR = 7.5 + vIdx * 0.8;
        for (let dy = -1; dy <= 6; dy++) {
          const rLayer = dy < 0 ? capR * 0.78 : capR * Math.sqrt(Math.max(0.08, 1 - (dy / 6.6) ** 2));
          for (let dz = -10; dz <= 10; dz++) {
            for (let dx = -10; dx <= 10; dx++) {
              const d = Math.hypot(dx, dz);
              if (d <= rLayer) {
                if (dy <= 0 && d >= 2.0) {
                  vol.set(topX + dx, capBaseY + dy, cz + dz, capGlow, MAT_EMISSIVE);
                } else {
                  const isSpot = ((dx * 3 + dz * 5 + dy * 7) % 13) === 0;
                  vol.set(topX + dx, capBaseY + dy, cz + dz, isSpot ? capGlow : capMain, isSpot ? MAT_EMISSIVE : MAT_MATTE);
                }
              }
            }
          }
        }
      } else if (kind === 'golden_country_fruit_tree') {
        const trunkH = 12 + vIdx * 2;
        vol.box(cx - 2, 0, cz - 2, cx + 2, gV + 2, cz + 2, 0x5c3d26, MAT_MATTE);
        vol.box(cx - 1, gV + 1, cz - 1, cx + 1, gV + trunkH, cz + 1, 0x6b472d, MAT_MATTE);
        const crownY = gV + trunkH + 3;
        for (let dy = -5; dy <= 6; dy++) {
          for (let dz = -8; dz <= 8; dz++) {
            for (let dx = -8; dx <= 8; dx++) {
              const d = Math.hypot(dx, dy * 1.15, dz);
              if (d <= 6.8 + (vIdx % 2) * 0.7) {
                const isGoldenFruit = dy <= 2 && d >= 4.4 && ((dx * 5 + dy * 3 + dz * 7) % 11) === 0;
                const leafCol = ((dx + dy + dz) & 1) === 0 ? 0x578f3e : 0x6da84f;
                vol.set(cx + dx, Math.min(33, crownY + dy), cz + dz, isGoldenFruit ? 0xfbbf24 : leafCol, isGoldenFruit ? MAT_EMISSIVE : MAT_MATTE);
              }
            }
          }
        }
      } else if (kind === 'colossal_mana_amethyst_cluster') {
        const cMain = vIdx === 2 ? 0xf43f5e : 0x9333ea;
        const cCore = vIdx === 2 ? 0xfbbf24 : 0xd8b4fe;
        vol.box(cx - 5, 0, cz - 5, cx + 5, gV + 2, cz + 5, 0x39304a, MAT_MATTE);
        const prongs = [
          { sx: 0, sz: 0, dx: 0.08, dz: -0.05, h: 24, r: 2.7 },
          { sx: -3, sz: 2, dx: -0.24, dz: 0.14, h: 17, r: 2.0 },
          { sx: 3, sz: -2, dx: 0.25, dz: -0.18, h: 19, r: 2.1 },
          { sx: 2, sz: 3, dx: 0.16, dz: 0.24, h: 14, r: 1.7 },
        ];
        for (const pr of prongs) {
          for (let s = 0; s < pr.h; s++) {
            const px = Math.round(cx + pr.sx + pr.dx * s);
            const pz = Math.round(cz + pr.sz + pr.dz * s);
            const py = gV + s;
            if (py >= 33) break;
            const rad = Math.max(0.8, pr.r * (1 - s / (pr.h * 1.28)));
            for (let oz = -3; oz <= 3; oz++) {
              for (let ox = -3; ox <= 3; ox++) {
                if (Math.abs(ox) + Math.abs(oz) <= rad * 1.45) {
                  const isGlowEdge = s >= pr.h - 4 || ((ox + oz + s) % 5) === 0;
                  vol.set(px + ox, py, pz + oz, isGlowEdge ? cCore : cMain, isGlowEdge ? MAT_EMISSIVE : MAT_MATTE);
                }
              }
            }
          }
        }
      } else if (kind === 'cavern_stalactite_pillar_grove') {
        // Multi-spire stepped karst stalagmite & stalactite pillar cluster with glowing spore moss veins
        const spires = [
          { ox: 0, oz: 0, h: 28, r0: 4.2, leanX: 0.05 },
          { ox: -4, oz: 3, h: 19, r0: 2.8, leanX: -0.08 },
          { ox: 4, oz: -3, h: 22, r0: 3.1, leanX: 0.07 },
        ];
        for (const sp of spires) {
          for (let y = 0; y <= Math.min(33, gV + sp.h); y++) {
            const t = Math.max(0, (y - gV) / Math.max(1, sp.h));
            const r = Math.max(0.9, sp.r0 * (1 - t * 0.72));
            const sxC = cx + sp.ox + Math.round(sp.leanX * (y - gV));
            const szC = cz + sp.oz;
            for (let dz = -5; dz <= 5; dz++) {
              for (let dx = -5; dx <= 5; dx++) {
                if (Math.hypot(dx, dz) <= r) {
                  const px = Math.max(0, Math.min(24, sxC + dx));
                  const pz = Math.max(0, Math.min(24, szC + dz));
                  const isMossVein = y >= gV + 2 && y <= gV + 10 && ((px * 5 + y * 3 + pz * 7) % 17 === 0);
                  const rockCol = ((px + y + pz) & 1) === 0 ? 0x525b66 : 0x3e4650;
                  vol.set(px, y, pz, isMossVein ? 0x2dd4bf : rockCol, isMossVein ? MAT_EMISSIVE : MAT_MATTE);
                }
              }
            }
          }
        }
      } else if (kind === 'geothermal_travertine_pool') {
        for (let dz = -9; dz <= 9; dz++) {
          for (let dx = -9; dx <= 9; dx++) {
            const d = Math.hypot(dx, dz);
            if (d <= 8.6) {
              vol.box(cx + dx, 0, cz + dz, cx + dx, gV + 2, cz + dz, ((dx + dz) & 1) === 0 ? 0xc4ab80 : 0xad946b, MAT_MATTE);
              if (d <= 6.4) {
                vol.set(cx + dx, gV + 2, cz + dz, d <= 2.2 ? 0x5eead4 : 0x22b8a8, MAT_EMISSIVE);
              } else {
                vol.set(cx + dx, gV + 3, cz + dz, 0xd6c29f, MAT_MATTE);
              }
            }
          }
        }
      } else {
        // skylight_sunbeam_root_mound (Stratum 1: wildflower grass mound + hanging ancient surface tree roots + sunbeam motes!)
        for (let dz = -8; dz <= 8; dz++) {
          for (let dx = -8; dx <= 8; dx++) {
            const d = Math.hypot(dx, dz);
            if (d <= 7.8) {
              const hMound = Math.max(1, Math.round((1 - d / 8.2) * 4));
              vol.box(cx + dx, 0, cz + dz, cx + dx, gV + hMound, cz + dz, ((dx + dz) & 1) === 0 ? 0x4f7f3f : 0x649950, MAT_MATTE);
              if (((dx * 7 + dz * 11) % 13) === 0) {
                vol.set(cx + dx, gV + hMound + 1, cz + dz, ((dx + dz) & 1) === 0 ? 0xfacc15 : 0xf472b6, MAT_MATTE);
              }
            }
          }
        }
        // Hanging gnarled surface tree roots descending from ceiling skylight
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          const ang = (rIdx / 3) * Math.PI * 2 + vIdx * 0.6;
          for (let y = gV + 3; y < 33; y++) {
            const t = (y - gV) / 28;
            const radR = 1.4 + t * 4.5;
            const rx = Math.round(cx + Math.cos(ang + t * 1.4) * radR);
            const rz = Math.round(cz + Math.sin(ang + t * 1.4) * radR);
            vol.box(rx, y, rz, Math.min(24, rx + 1), y, Math.min(24, rz + 1), 0x573b26, MAT_MATTE);
          }
        }
        // Sunbeam light motes
        for (let y = gV + 6; y <= 31; y += 5) {
          vol.set(cx + ((y % 3) - 1), y, cz + (((y >> 1) % 3) - 1), 0xfff3b0, MAT_EMISSIVE);
        }
      }
      return vol;
    }
  );
  return markNonTerrainPropHierarchy(instantiateCachedPartPivot(`SubEco_${kind}_${vIdx}`, 0, 0, 0, entry, sharedMats), true);
}

export function buildSubterraneanWayfinderCrystalPost3D(variantIdx = 0, mats = null) {
  const sharedMats = getSharedLabyrinthMaterials(mats);
  const vIdx = Math.abs(variantIdx | 0) % 3;
  const vs = 0.16;
  const cacheKey = `v18_r5_wayfinder_crystal:${vIdx}`;
  const entry = getCachedVoxelPart(
    SUBTERRANEAN_ECOLOGY_PROP_CACHE,
    cacheKey,
    vs,
    { x: -5 * vs, y: -5 * vs, z: -5 * vs },
    () => {
      const vol = new MicroVoxelVolume(11, 20, 11);
      const cx = 5, cz = 5, gV = 5; // -0.80m stepped stone cairn footing into ground!
      const crystalMain = vIdx === 0 ? 0x38bdf8 : vIdx === 1 ? 0x5eead4 : 0xa855f7;
      const crystalTip = vIdx === 0 ? 0xbae6fd : vIdx === 1 ? 0x99f6e4 : 0xe9d5ff;

      // Stepped mossy cobblestone cairn pedestal
      vol.box(cx - 2, 0, cz - 2, cx + 2, gV + 2, cz + 2, 0x52606e, MAT_MATTE);
      vol.box(cx - 1, gV + 3, cz - 1, cx + 1, gV + 6, cz + 1, 0x687785, MAT_MATTE);
      vol.set(cx - 2, gV + 2, cz + 2, 0x4d7c3f, MAT_MATTE);
      vol.set(cx + 2, gV + 2, cz - 2, 0x4d7c3f, MAT_MATTE);

      // Faceted bioluminescent wayfinder crystal prism + side crystal offshoot
      for (let h = 0; h < 7; h++) {
        const y = gV + 7 + h;
        const col = h >= 5 ? crystalTip : crystalMain;
        vol.set(cx, y, cz, col, MAT_EMISSIVE);
        if (h <= 4) {
          vol.set(cx + 1, y, cz, crystalMain, MAT_EMISSIVE);
          vol.set(cx, y, cz + 1, crystalMain, MAT_EMISSIVE);
        }
      }
      vol.box(cx - 1, gV + 7, cz, cx - 1, gV + 9, cz, crystalTip, MAT_EMISSIVE);

      // Timber signpost arm with warm amber lantern charm pointing toward village safe house
      vol.box(cx + 1, gV + 5, cz, cx + 3, gV + 5, cz, 0x5c3d26, MAT_MATTE);
      vol.set(cx + 3, gV + 4, cz, 0xffbe55, MAT_EMISSIVE);
      return vol;
    }
  );
  return markNonTerrainPropHierarchy(
    instantiateCachedPartPivot(`SubWayfinderCrystal_${vIdx}`, 0, 0, 0, entry, sharedMats),
    true
  );
}

function buildSubterraneanStreamBridge3D(style = 'stone_arch_bridge', spanLengthM = 8.4, widthM = 3.4, mats = null) {
  const sharedMats = getSharedLabyrinthMaterials(mats);
  const vs = 0.20;
  const spanV = Math.max(20, Math.round(spanLengthM / vs));
  const widV = Math.max(14, Math.round(widthM / vs));
  const cacheKey = `v18_r5_sub_bridge:${style}:${spanV}:${widV}`;
  const entry = getCachedVoxelPart(
    SUBTERRANEAN_ECOLOGY_PROP_CACHE,
    cacheKey,
    vs,
    { x: -spanV * 0.5 * vs, y: -9 * vs, z: -widV * 0.5 * vs },
    () => {
      const vol = new MicroVoxelVolume(spanV, 24, widV);
      const baseDeckY = 9;
      const isTimberAccent = style === 'timber_footbridge';
      const stoneA = 0x6b7c8c;
      const stoneB = 0x556473;
      const mossStone = 0x547558;
      const deckA = isTimberAccent ? 0x734e32 : 0x768796;
      const deckB = isTimberAccent ? 0x5c3d26 : 0x5f6f7d;
      const parapetHex = isTimberAccent ? 0x4f3320 : 0x8395a6;

      // Deep stepped masonry abutment piers sinking -1.80m into both riverbanks
      vol.box(0, 0, 1, 4, baseDeckY, widV - 2, stoneB, MAT_MATTE);
      vol.box(spanV - 5, 0, 1, spanV - 1, baseDeckY, widV - 2, stoneB, MAT_MATTE);

      const midX = Math.floor(spanV * 0.5);
      for (let vx = 0; vx < spanV; vx++) {
        const u = (vx / Math.max(1, spanV - 1)) * 2 - 1;
        const archCurve = Math.max(0, 1 - u * u);
        const deckLift = Math.round(archCurve * 3.2);
        const intradosY = Math.round(3 + archCurve * 6.5); // True curved voussoir stone arch underside!
        const dy = baseDeckY + deckLift;

        for (let vz = 1; vz < widV - 1; vz++) {
          const isOuterArchFace = vz === 1 || vz === widV - 2;
          const archBottom = isOuterArchFace ? Math.min(dy - 1, intradosY) : Math.max(intradosY, dy - 2);
          for (let vy = archBottom; vy < dy; vy++) {
            const isKeystone = Math.abs(vx - midX) <= 1 && isOuterArchFace;
            const archCol = isKeystone ? 0x94a3b8 : ((vx + vy) & 1) === 0 ? stoneA : stoneB;
            vol.set(vx, vy, vz, archCol, MAT_MATTE);
          }
          // Cobblestone / timber-plank cambered bridge deck with mossy edge stones
          const deckCol =
            (vz === 2 || vz === widV - 3) && ((vx * 3 + vz) % 5 === 0)
              ? mossStone
              : ((vx + vz) & 1) === 0
                ? deckA
                : deckB;
          vol.set(vx, dy, vz, deckCol, MAT_MATTE);
        }

        // Low carved stone parapets + center warm lantern & 4 corner bioluminescent wayfinder crystal bollards
        for (const rz of [1, widV - 2]) {
          const isPost = vx === 1 || vx === spanV - 2 || vx === midX || vx % 4 === 0;
          const postH = vx === 1 || vx === spanV - 2 || vx === midX ? 3 : 2;
          vol.box(vx, dy + 1, rz, vx, dy + postH, rz, parapetHex, MAT_MATTE);
          if (vx === midX) {
            vol.set(vx, dy + 5, rz, 0xb45309, MAT_METAL);
            vol.set(vx, dy + 4, rz, 0xfbbf24, MAT_EMISSIVE);
            // Warm copper-lantern reflection shimmer mapped onto dark-river water below pier!
            vol.set(vx, 2, rz === 1 ? 0 : widV - 1, 0xf59e0b, MAT_EMISSIVE);
            vol.set(Math.min(spanV - 1, vx + 1), 2, rz === 1 ? 0 : widV - 1, 0xfde68a, MAT_EMISSIVE);
          } else if (vx === 1 || vx === spanV - 2) {
            vol.set(vx, dy + 4, rz, 0x5eead4, MAT_EMISSIVE);
          }
        }
      }
      return vol;
    }
  );
  return markNonTerrainPropHierarchy(instantiateCachedPartPivot(`SubBridge_${style}`, 0, 0, 0, entry, sharedMats), true);
}

/**
 * Builds the continuous 3D Micro-Voxel Subterranean Landscape, Winding Stream/Canal,
 * Stepped Mini-Waterfalls, Bridges, Ecological Flora/Crystal Groves, and Deterministic
 * `terrainHeightSampler(x, z)` for a Labyrinth Floor.
 */
export function buildSubterraneanTerrainRelief3D(config = {}) {
  const floorNumber = Math.max(1, Math.floor(Number(config.floorNumber) || 1));
  const seedStr = String(config.seed || `dungeon-meshi-f${floorNumber}`);
  const rng = new DeepwellSeededRNG(`${seedStr}::subterranean_relief_f${floorNumber}`);
  const stratumProfile =
    config.stratumProfile ||
    resolveDungeonMeshiStratumProfile({
      floorNumber,
      themeId: config.themeId || null,
      forcedStratumId: config.stratumId || null,
    });
  const origin = {
    x: Number(config.worldOrigin?.x) || 0,
    y: Number(config.worldOrigin?.y) || 0,
    z: Number(config.worldOrigin?.z) || 0,
  };
  const rooms = Array.isArray(config.rooms) ? config.rooms : [];
  const corridors = Array.isArray(config.corridors) ? config.corridors : [];
  const secretVaultPlan = config.secretVaultPlan || null;
  const housePads = Array.isArray(config.housePads) ? config.housePads : [];
  const enclavePads = Array.isArray(config.enclavePads) ? config.enclavePads : [];
  const allSettlementPads = [...housePads, ...enclavePads];
  const mats = getSharedLabyrinthMaterials(config.materials);

  // Determine sparse subterranean wilderness basin bounds (vast open cavern expanse with < 28% surface settlement density!)
  const regularRooms = rooms.filter((r) => r.type !== LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE);
  let minLX = -215;
  let maxLX = 215;
  let minLZ = -195;
  let maxLZ = 235;
  if (regularRooms.length > 0) {
    minLX = Infinity;
    maxLX = -Infinity;
    minLZ = Infinity;
    maxLZ = -Infinity;
    for (const r of regularRooms) {
      minLX = Math.min(minLX, r.minX - origin.x);
      maxLX = Math.max(maxLX, r.maxX - origin.x);
      minLZ = Math.min(minLZ, r.minZ - origin.z);
      maxLZ = Math.max(maxLZ, r.maxZ - origin.z);
    }
    minLX -= 115;
    maxLX += 115;
    minLZ -= 75;
    maxLZ += 135;
  }
  for (const hp of allSettlementPads) {
    minLX = Math.min(minLX, hp.lx - 26);
    maxLX = Math.max(maxLX, hp.lx + 26);
    minLZ = Math.min(minLZ, hp.lz - 26);
    maxLZ = Math.max(maxLZ, hp.lz + 26);
  }
  // Guarantee vast subterranean cavern wilderness minimum span >= 430m x 430m (>= 184,900 m^2)
  if (maxLX - minLX < 430) {
    const midX = (minLX + maxLX) * 0.5;
    minLX = midX - 215;
    maxLX = midX + 215;
  }
  if (maxLZ - minLZ < 430) {
    const midZ = (minLZ + maxLZ) * 0.5;
    minLZ = midZ - 215;
    maxLZ = midZ + 215;
  }

  const spanX = maxLX - minLX;
  const spanZ = maxLZ - minLZ;
  const maxSpanXZ = Math.max(spanX, spanZ);
  const terrainVs = maxSpanXZ > 360 ? 1.85 : maxSpanXZ > 250 ? 1.45 : maxSpanXZ > 200 ? 1.0 : 0.75;
  const basinRadiusM = Math.max(125, Math.hypot(spanX, spanZ) * 0.36);

  // Deterministic phase seeds for multi-tier geological relief & 4-tier meandering subterranean dark river
  const p1 = rng.range(0, Math.PI * 2);
  const p2 = rng.range(0, Math.PI * 2);
  const p3 = rng.range(0, Math.PI * 2);
  const streamPhaseA = rng.range(0, Math.PI * 2);
  const streamPhaseB = rng.range(0, Math.PI * 2);
  const streamBaseOffsetX = rng.range(-18, 18);
  const streamMeanderAmp = Math.max(28, Math.min(68, spanX * 0.16));
  const streamHalfW = Math.max(3.4, (stratumProfile.streamHalfWidthM || 2.8) + 0.85);
  const amp = stratumProfile.reliefAmplitudeM || 3.2;

  const evalStreamCenterLX = (lz) =>
    streamBaseOffsetX +
    Math.sin(lz * 0.024 + streamPhaseA) * streamMeanderAmp +
    Math.cos(lz * 0.013 + streamPhaseB) * (streamMeanderAmp * 0.46);

  // Pick 3 open stream Z drop ledges outside rooms to form 4 distinct dark-river elevation tiers!
  let wfZ1 = minLZ + spanZ * 0.26;
  let wfZ2 = minLZ + spanZ * 0.52;
  let wfZ3 = minLZ + spanZ * 0.78;
  const tierDropM = Math.max(0.55, (stratumProfile.waterfallDropM || 0.75) * 0.78);

  const evalStreamWaterLocalY = (lz) => {
    let drop = 0;
    if (lz > wfZ1) drop -= tierDropM;
    if (lz > wfZ2) drop -= tierDropM;
    if (lz > wfZ3) drop -= tierDropM;
    return -0.95 + drop;
  };

  const isInsideAnyRoomBox = (wx, wz, margin = 0) => {
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      if (wx >= r.minX - margin && wx <= r.maxX + margin && wz >= r.minZ - margin && wz <= r.maxZ + margin) {
        return r;
      }
    }
    if (
      secretVaultPlan &&
      wx >= secretVaultPlan.vaultMinX - margin &&
      wx <= secretVaultPlan.vaultMaxX + margin &&
      wz >= secretVaultPlan.vaultMinZ - margin &&
      wz <= secretVaultPlan.vaultMaxZ + margin
    ) {
      return { floorY: rooms[secretVaultPlan.hostRoomIndex]?.floorY ?? origin.y, isSecretVault: true };
    }
    return null;
  };

  const evalRoomCollarBlend = (wx, wz) => {
    let bestWeight = 0;
    let weightedY = 0;
    for (let i = 0; i < regularRooms.length; i++) {
      const r = regularRooms[i];
      const dx = wx < r.minX ? r.minX - wx : wx > r.maxX ? wx - r.maxX : 0;
      const dz = wz < r.minZ ? r.minZ - wz : wz > r.maxZ ? wz - r.maxZ : 0;
      const d = Math.hypot(dx, dz);
      if (d <= 5.5) {
        const u = 1 - d / 5.5;
        const w = u * u * (3 - 2 * u);
        const rLocalY = (r.elevationOffsetM || 0) - 0.18;
        if (w > bestWeight) {
          bestWeight = w;
          weightedY = rLocalY;
        }
      }
    }
    return { weight: bestWeight, targetLocalY: weightedY };
  };

  // Collect open stream Z coordinates outside rooms to place guaranteed stepped waterfalls & stream bridges!
  const openStreamZs = [];
  for (let sampleFrac = 0.12; sampleFrac <= 0.88; sampleFrac += 0.04) {
    const szCand = minLZ + spanZ * sampleFrac;
    const sxCand = evalStreamCenterLX(szCand);
    if (!isInsideAnyRoomBox(origin.x + sxCand, origin.z + szCand, 3.6)) {
      openStreamZs.push(szCand);
    }
  }
  if (openStreamZs.length >= 3) {
    wfZ1 = openStreamZs[Math.floor(openStreamZs.length * 0.24)];
    wfZ2 = openStreamZs[Math.floor(openStreamZs.length * 0.52)];
    wfZ3 = openStreamZs[Math.floor(openStreamZs.length * 0.78)];
  } else if (openStreamZs.length >= 2) {
    wfZ1 = openStreamZs[Math.floor(openStreamZs.length * 0.33)];
    wfZ2 = openStreamZs[Math.floor(openStreamZs.length * 0.68)];
  }

  // Precompute 4~5 abyssal stone arch & timber stream bridges across the 4-tier subterranean dark river!
  const bridges = [];
  for (const candZ of openStreamZs) {
    if (
      Math.abs(candZ - wfZ1) < 5.0 ||
      Math.abs(candZ - wfZ2) < 5.0 ||
      Math.abs(candZ - wfZ3) < 5.0
    ) {
      continue;
    }
    if (bridges.some((b) => Math.abs(b.lz - candZ) < 42.0)) continue;
    const bx = evalStreamCenterLX(candZ);
    const wx = origin.x + bx;
    const wz = origin.z + candZ;
    if (!isInsideAnyRoomBox(wx, wz, 5.2)) {
      const waterY = evalStreamWaterLocalY(candZ);
      const useStoneArch = (bridges.length % 2 === 0) || stratumProfile.bridgeStyle === 'stone_arch_bridge';
      bridges.push({
        lx: bx,
        lz: candZ,
        wx,
        wz,
        deckLocalY: snapQuarterVoxelM(waterY + 1.25),
        halfSpanX: streamHalfW + 2.6,
        halfWidthZ: 1.95,
        style: useStoneArch ? 'stone_arch_bridge' : (stratumProfile.bridgeStyle || 'timber_footbridge'),
      });
      if (bridges.length >= 4) break;
    }
  }

  // Raw continuous geological relief field (before voxel quantization)
  const sampleRawGeologicalLocalY = (lx, lz) => {
    const wx = origin.x + lx;
    const wz = origin.z + lz;

    // 1. Multi-octave undulating hills, travertine terraces & outer cavern highland rim
    const hillWave =
      Math.sin(lx * 0.033 + p1) * Math.cos(lz * 0.029 + p2) * (amp * 0.72) +
      Math.sin((lx * 0.061 - lz * 0.052) + p3) * (amp * 0.46) +
      Math.cos((lx + lz) * 0.021 + p1 * 0.5) * (amp * 0.34);
    const radialNorm = Math.min(1.35, Math.hypot(lx, lz) / basinRadiusM);
    const highlandRim = Math.pow(radialNorm, 1.55) * 2.25 - 0.45;
    let h = hillWave + highlandRim;

    // 2. Carve meandering subterranean stream / canal valley outside rooms
    const sCenter = evalStreamCenterLX(lz);
    const distStream = Math.abs(lx - sCenter);
    const waterLocalY = evalStreamWaterLocalY(lz);
    if (distStream < streamHalfW + 5.0) {
      const bankT = Math.max(0, Math.min(1, (distStream - streamHalfW) / 5.0));
      const smoothBank = bankT * bankT * (3 - 2 * bankT);
      const bedY = distStream <= streamHalfW ? waterLocalY - 0.65 : waterLocalY + 0.25;
      h = bedY * (1 - smoothBank) + h * smoothBank;
    }

    // 3. Smoothly blend onto room terrace embankments
    const collar = evalRoomCollarBlend(wx, wz);
    if (collar.weight > 0.001) {
      h = h * (1 - collar.weight) + collar.targetLocalY * collar.weight;
    }

    // 4. Smoothly level sparse house, expedition ruin & 4-faction enclave terrace benches
    for (let i = 0; i < allSettlementPads.length; i++) {
      const hp = allSettlementPads[i];
      const d = Math.hypot(lx - hp.lx, lz - hp.lz);
      const flatR = hp.flatRadiusM || 4.8;
      const blendR = flatR + 4.4;
      if (d < blendR) {
        const t = d <= flatR ? 1.0 : 1 - (d - flatR) / 4.4;
        const sm = t * t * (3 - 2 * t);
        h = h * (1 - sm) + hp.baseLocalY * sm;
      }
    }

    return Math.max(-3.6, Math.min(4.8, h));
  };

  const minFloorLocalY = -4.5;
  const maxCeilLocalY = 5.5;
  const sx = Math.max(24, Math.ceil(spanX / terrainVs));
  const sz = Math.max(24, Math.ceil(spanZ / terrainVs));
  const sy = Math.max(12, Math.ceil((maxCeilLocalY - minFloorLocalY) / terrainVs) + 2);
  const originBottomY = origin.y + minFloorLocalY;

  const topVGrid = new Int16Array(sx * sz);
  const cellKindGrid = new Uint8Array(sx * sz); // 0=void(inside room), 1=turf/hill, 2=water, 3=cobble_shoal/path, 4=waterfall_foam
  let minSampledWorldY = Infinity;
  let maxSampledWorldY = -Infinity;
  let streamNodeCount = 0;
  let waterfallCount = 0;

  for (let vz = 0; vz < sz; vz++) {
    const lz = minLZ + (vz + 0.5) * terrainVs;
    const wz = origin.z + lz;
    const sCenter = evalStreamCenterLX(lz);
    const waterLocalY = evalStreamWaterLocalY(lz);
    const isWaterfallBand =
      Math.abs(lz - wfZ1) <= terrainVs * 0.95 ||
      Math.abs(lz - wfZ2) <= terrainVs * 0.95 ||
      Math.abs(lz - wfZ3) <= terrainVs * 0.95;

    for (let vx = 0; vx < sx; vx++) {
      const idx = vz * sx + vx;
      const lx = minLX + (vx + 0.5) * terrainVs;
      const wx = origin.x + lx;

      // Skip interior of rooms so recessed cisterns/chasms/moats inside rooms never get filled by exterior terrain!
      if (isInsideAnyRoomBox(wx, wz, -0.35)) {
        topVGrid[idx] = -1;
        cellKindGrid[idx] = 0;
        continue;
      }

      const rawLocalY = sampleRawGeologicalLocalY(lx, lz);
      const distStream = Math.abs(lx - sCenter);
      let finalLocalY = rawLocalY;
      let kind = 1;

      if (distStream <= streamHalfW && !isInsideAnyRoomBox(wx, wz, 1.4)) {
        finalLocalY = waterLocalY;
        kind = isWaterfallBand ? 4 : 2;
        streamNodeCount++;
        if (isWaterfallBand) waterfallCount++;
      } else if (distStream <= streamHalfW + 2.6 && !isInsideAnyRoomBox(wx, wz, 1.0)) {
        // Outer dark-river glowing spore-moss shoal & wet travertine cobble bank
        kind = ((vx * 7 + vz * 11) % 5 === 0) ? 5 : 3;
      } else {
        for (let hIdx = 0; hIdx < allSettlementPads.length; hIdx++) {
          if (
            Math.hypot(lx - allSettlementPads[hIdx].lx, lz - allSettlementPads[hIdx].lz) <=
            (allSettlementPads[hIdx].flatRadiusM || 4.8)
          ) {
            kind = 3;
            break;
          }
        }
      }

      const vTop = Math.max(1, Math.min(sy - 2, Math.round((finalLocalY - minFloorLocalY) / terrainVs) - 1));
      topVGrid[idx] = vTop;
      cellKindGrid[idx] = kind;

      const worldSurfaceY = originBottomY + (vTop + 1) * terrainVs;
      if (worldSurfaceY < minSampledWorldY) minSampledWorldY = worldSurfaceY;
      if (worldSurfaceY > maxSampledWorldY) maxSampledWorldY = worldSurfaceY;
    }
  }

  // Sculpt watertight 3D stepped micro-voxel subterranean terrain shell
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const pal = stratumProfile.palette;
  const isEmissiveWater =
    stratumProfile.stratumIndex === 2 ||
    stratumProfile.stratumIndex === 4 ||
    stratumProfile.stratumIndex === 6;

  for (let vz = 0; vz < sz; vz++) {
    for (let vx = 0; vx < sx; vx++) {
      const idx = vz * sx + vx;
      const topV = topVGrid[idx];
      if (topV < 0) continue;
      const kind = cellKindGrid[idx];

      let minNbr = topV;
      if (vx > 0) {
        const n = topVGrid[idx - 1];
        minNbr = Math.min(minNbr, n < 0 ? 0 : n);
      } else minNbr = 0;
      if (vx + 1 < sx) {
        const n = topVGrid[idx + 1];
        minNbr = Math.min(minNbr, n < 0 ? 0 : n);
      } else minNbr = 0;
      if (vz > 0) {
        const n = topVGrid[idx - sx];
        minNbr = Math.min(minNbr, n < 0 ? 0 : n);
      } else minNbr = 0;
      if (vz + 1 < sz) {
        const n = topVGrid[idx + sx];
        minNbr = Math.min(minNbr, n < 0 ? 0 : n);
      } else minNbr = 0;

      const startV = Math.max(0, minNbr - 1);
      const hHash = hash2DInt(vx, vz, floorNumber * 131 + stratumProfile.stratumIndex * 17);

      for (let vy = startV; vy < topV; vy++) {
        const cliffCol = ((vy + (hHash & 1)) & 1) === 0 ? pal.cliffRockA : pal.cliffRockB;
        vol.set(vx, vy, vz, vy === topV - 1 ? pal.subsoilHex : cliffCol, MAT_MATTE);
      }

      if (kind === 4) {
        vol.set(vx, topV, vz, pal.foamHex, MAT_EMISSIVE);
        if (topV + 1 < sy) vol.set(vx, topV + 1, vz, pal.foamHex, MAT_EMISSIVE);
      } else if (kind === 2) {
        const isRipple = (hHash % 9) === 0;
        vol.set(
          vx,
          topV,
          vz,
          isRipple ? pal.foamHex : ((vx + vz) & 1) === 0 ? pal.waterHex : pal.waterDeepHex,
          isRipple || isEmissiveWater ? MAT_EMISSIVE : MAT_MATTE
        );
      } else if (kind === 5) {
        // Bioluminescent spore-moss dark-river shoal tuft
        vol.set(vx, topV, vz, pal.accentFloraHex || 0x2dd4bf, MAT_EMISSIVE);
      } else if (kind === 3) {
        vol.set(vx, topV, vz, (hHash & 1) === 0 ? pal.pathStoneA : pal.pathStoneB, MAT_MATTE);
      } else {
        const isFloraAccent = (hHash % 19) === 0;
        const surfHex = isFloraAccent
          ? pal.accentFloraHex
          : ((hHash % 3) === 0 ? pal.topTurfB : pal.topTurfA);
        const surfMat =
          isFloraAccent && (stratumProfile.stratumIndex === 2 || stratumProfile.stratumIndex === 6)
            ? MAT_EMISSIVE
            : MAT_MATTE;
        vol.set(vx, topV, vz, surfHex, surfMat);
      }
    }
  }

  const terrainReliefGroup = new THREE.Group();
  terrainReliefGroup.name = `SubterraneanTerrainRelief_F${floorNumber}_${stratumProfile.id}`;
  const terrainVoxelMesh = buildVoxelMeshGroup(
    vol,
    terrainVs,
    { x: origin.x + minLX, y: originBottomY, z: origin.z + minLZ },
    mats
  );
  terrainVoxelMesh.name = 'SubterraneanSteppedStrataTerrainMesh';
  terrainReliefGroup.add(terrainVoxelMesh);

  const terrainWalkableSlabs = [];
  const terrainLights = [];

  // Build Continuous Deterministic `terrainHeightSampler(x, z)` matching exact voxel surface & bridge/room terraces!
  const normalizeToWorldCoords = (x, z) => {
    const qx = Number(x) || 0;
    const qz = Number(z) || 0;
    // Support both world coordinates (around origin.x/z) and floor-local offsets (around 0,0) seamlessly!
    if (
      Math.hypot(origin.x, origin.z) > 450 &&
      Math.abs(qx) <= Math.max(260, spanX) &&
      Math.abs(qz) <= Math.max(260, spanZ) &&
      Math.hypot(qx - origin.x, qz - origin.z) > 450
    ) {
      return { wx: origin.x + qx, wz: origin.z + qz };
    }
    return { wx: qx, wz: qz };
  };

  const terrainHeightSampler = (x, z) => {
    const { wx, wz } = normalizeToWorldCoords(x, z);
    const lx = wx - origin.x;
    const lz = wz - origin.z;

    // 1. Stream footbridges / stone arch bridges take top priority over river channel
    for (let b = 0; b < bridges.length; b++) {
      const br = bridges[b];
      if (Math.abs(lx - br.lx) <= br.halfSpanX && Math.abs(lz - br.lz) <= br.halfWidthZ) {
        return Number((origin.y + br.deckLocalY).toFixed(3));
      }
    }

    // 2. Inside a room footprint -> room terrace floor elevation
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      if (wx >= r.minX && wx <= r.maxX && wz >= r.minZ && wz <= r.maxZ) {
        return Number((r.floorY ?? (origin.y + (r.elevationOffsetM || 0))).toFixed(3));
      }
    }

    // 3. Inside corridor segments -> corridor deck elevation
    for (let c = 0; c < corridors.length; c++) {
      const cor = corridors[c];
      for (let s = 0; s < (cor.segments?.length || 0); s++) {
        const seg = cor.segments[s];
        if (wx >= seg.minX && wx <= seg.maxX && wz >= seg.minZ && wz <= seg.maxZ) {
          return Number((seg.y ?? cor.floorY ?? origin.y).toFixed(3));
        }
      }
    }

    // 4. Exact quantized 3D voxel terrain grid lookup (or analytical fallback outside grid bounds)
    const gx = Math.floor((lx - minLX) / terrainVs);
    const gz = Math.floor((lz - minLZ) / terrainVs);
    if (gx >= 0 && gx < sx && gz >= 0 && gz < sz) {
      const tv = topVGrid[gz * sx + gx];
      if (tv >= 0) {
        return Number((originBottomY + (tv + 1) * terrainVs).toFixed(3));
      }
    }
    const fallbackLocalY = snapQuarterVoxelM(sampleRawGeologicalLocalY(lx, lz));
    return Number((origin.y + fallbackLocalY).toFixed(3));
  };

  // Mount 3D Micro-Voxel Stream Bridges & Walkable Bridge Slabs
  for (let bIdx = 0; bIdx < bridges.length; bIdx++) {
    const br = bridges[bIdx];
    const brMesh = buildSubterraneanStreamBridge3D(br.style, br.halfSpanX * 2, br.halfWidthZ * 2, mats);
    brMesh.position.set(br.wx, origin.y + br.deckLocalY - 0.25, br.wz);
    terrainReliefGroup.add(brMesh);
    terrainWalkableSlabs.push({
      kind: 'subterranean_stream_bridge',
      bridgeId: `sub_bridge_f${floorNumber}_${bIdx + 1}`,
      blocksHostiles: false,
      minX: br.wx - br.halfSpanX,
      maxX: br.wx + br.halfSpanX,
      minZ: br.wz - br.halfWidthZ,
      maxZ: br.wz + br.halfWidthZ,
      y: Number((origin.y + br.deckLocalY).toFixed(3)),
    });
  }

  // Scatter Stratum-Specific 3D Micro-Voxel Ecological Wonders (Skylights, Giant Mushrooms, Travertine Pools, Golden Fruit Trees, Amethyst Clusters!)
  let giantMushroomCount = 0;
  let orchardTreeCount = 0;
  let crystalClusterCount = 0;
  let skylightCount = 0;
  let travertinePoolCount = 0;

  const isClearForEcoProp = (wx, wz, padM = 3.2) => {
    if (isInsideAnyRoomBox(wx, wz, padM)) return false;
    for (const cor of corridors) {
      for (const seg of cor.segments || []) {
        if (wx >= seg.minX - padM && wx <= seg.maxX + padM && wz >= seg.minZ - padM && wz <= seg.maxZ + padM) {
          return false;
        }
      }
    }
    for (const hp of allSettlementPads) {
      const hwx = origin.x + hp.lx;
      const hwz = origin.z + hp.lz;
      if (Math.hypot(wx - hwx, wz - hwz) < (hp.flatRadiusM || 4.8) + 4.2) {
        return false;
      }
      // Keep a clean front sightline corridor ahead of each house/enclave front (+Z rotated by yaw) facade!
      const yaw = Number(hp.yaw || 0);
      const fwdX = Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const relX = wx - hwx;
      const relZ = wz - hwz;
      const alongFwd = relX * fwdX + relZ * fwdZ;
      const lateral = Math.abs(relX * fwdZ - relZ * fwdX);
      if (alongFwd > 0 && alongFwd < 22.0 && lateral < 5.6) {
        return false;
      }
    }
    const lz = wz - origin.z;
    if (Math.abs((wx - origin.x) - evalStreamCenterLX(lz)) < streamHalfW + 2.2) return false;
    return true;
  };

  let stalactitePillarCount = 0;
  const ecoTargetCount = 30;
  const placedEcoPts = [];
  for (let attempt = 0; attempt < 260 && placedEcoPts.length < ecoTargetCount; attempt++) {
    const lx = rng.range(minLX + 10, maxLX - 10);
    const lz = rng.range(minLZ + 10, maxLZ - 10);
    const wx = origin.x + lx;
    const wz = origin.z + lz;
    if (!isClearForEcoProp(wx, wz, 3.4)) continue;
    if (placedEcoPts.some((p) => Math.hypot(p.wx - wx, p.wz - wz) < 15.5)) continue;

    const wy = terrainHeightSampler(wx, wz);
    let propKind = 'skylight_sunbeam_root_mound';
    if (attempt % 5 === 0) {
      propKind = 'cavern_stalactite_pillar_grove';
      stalactitePillarCount++;
    } else if (stratumProfile.stratumIndex === 1) {
      propKind = attempt % 3 === 0 ? 'giant_bioluminescent_mushroom' : 'skylight_sunbeam_root_mound';
    } else if (stratumProfile.stratumIndex === 2) {
      propKind = attempt % 4 === 0 ? 'geothermal_travertine_pool' : 'giant_bioluminescent_mushroom';
    } else if (stratumProfile.stratumIndex === 3) {
      propKind = attempt % 2 === 0 ? 'geothermal_travertine_pool' : 'giant_bioluminescent_mushroom';
    } else if (stratumProfile.stratumIndex === 4) {
      propKind = attempt % 3 === 0 ? 'colossal_mana_amethyst_cluster' : 'geothermal_travertine_pool';
    } else if (stratumProfile.stratumIndex === 5) {
      propKind = 'golden_country_fruit_tree';
    } else {
      propKind = 'colossal_mana_amethyst_cluster';
    }

    const ecoMesh = buildSubterraneanEcologyProp3D(propKind, placedEcoPts.length, mats);
    ecoMesh.position.set(wx, wy, wz);
    ecoMesh.rotation.y = (placedEcoPts.length % 4) * (Math.PI * 0.5);
    terrainReliefGroup.add(ecoMesh);
    const radM = propKind === 'geothermal_travertine_pool' ? 1.8 : 2.15;
    const hgtM = propKind === 'geothermal_travertine_pool' ? 0.9 : 5.6;
    placedEcoPts.push({
      id: `sub_eco_f${floorNumber}_${placedEcoPts.length + 1}`,
      wx: Number(wx.toFixed(2)),
      wy: Number(wy.toFixed(2)),
      wz: Number(wz.toFixed(2)),
      propKind,
      radiusM: radM,
      heightM: hgtM,
      minX: Number((wx - radM).toFixed(2)),
      maxX: Number((wx + radM).toFixed(2)),
      minY: Number(wy.toFixed(2)),
      maxY: Number((wy + hgtM).toFixed(2)),
      minZ: Number((wz - radM).toFixed(2)),
      maxZ: Number((wz + radM).toFixed(2)),
    });

    if (propKind === 'giant_bioluminescent_mushroom') giantMushroomCount++;
    else if (propKind === 'golden_country_fruit_tree') orchardTreeCount++;
    else if (propKind === 'colossal_mana_amethyst_cluster') crystalClusterCount++;
    else if (propKind === 'geothermal_travertine_pool') travertinePoolCount++;
    else skylightCount++;

    if (placedEcoPts.length <= 6) {
      terrainLights.push({
        kind: `stratum_ecology_${propKind}`,
        roomId: 'subterranean_landscape',
        alwaysLit: true,
        colorHex: pal.sunbeamHex || pal.accentFloraHex,
        intensity: stratumProfile.stratumIndex === 5 ? 3.8 : 3.1,
        distance: 34.0,
        decay: 1.3,
        x: wx,
        y: wy + 3.4,
        z: wz,
      });
    }
  }

  if (!Number.isFinite(minSampledWorldY) || !Number.isFinite(maxSampledWorldY)) {
    minSampledWorldY = origin.y - 2.25;
    maxSampledWorldY = origin.y + 2.50;
  }
  const reliefSpanM = Number((maxSampledWorldY - minSampledWorldY).toFixed(2));

  return {
    stratumProfile,
    terrainReliefGroup,
    terrainHeightSampler,
    evalStreamCenterLX,
    evalStreamWaterLocalY,
    terrainWalkableSlabs,
    terrainLights,
    bridges,
    ecoObstacles: placedEcoPts,
    bounds: {
      minX: origin.x + minLX,
      maxX: origin.x + maxLX,
      minZ: origin.z + minLZ,
      maxZ: origin.z + maxLZ,
      terrainVoxelSizeM: terrainVs,
    },
    terrainReliefStats: {
      minY: Number(minSampledWorldY.toFixed(2)),
      maxY: Number(maxSampledWorldY.toFixed(2)),
      reliefSpanM,
      localMinOffsetM: Number((minSampledWorldY - origin.y).toFixed(2)),
      localMaxOffsetM: Number((maxSampledWorldY - origin.y).toFixed(2)),
      streamNodeCount,
      waterfallCount,
      bridgeCount: bridges.length,
      giantMushroomCount,
      orchardTreeCount,
      crystalClusterCount,
      travertinePoolCount,
      skylightCount,
      stalactitePillarCount,
      darkRiverTierCount: 4,
    },
  };
}

const SUBTERRANEAN_ENCLAVE_PLINTH_CACHE = new Map();
const SUBTERRANEAN_FLOOR_INTERACTIVE_REGISTRY = new Map();

const SUBTERRANEAN_FLOOR_ENCLAVE_LAYOUT_BY_STRATUM = Object.freeze({
  1: Object.freeze([
    'hollow_violet_mushroom_cluster',
    'luminescent_moss_nursery_terrace',
    'tripod_cauldron_broth_stall',
    'collapsed_aqueduct_stele_pavilion',
  ]),
  2: Object.freeze([
    'hollow_violet_mushroom_cluster',
    'spore_resonance_altar_ring',
    'cantilevered_shipwreck_river_bazaar',
    'rentable_dark_river_supply_shop',
  ]),
  3: Object.freeze([
    'black_iron_furnace_repair_shop',
    'geothermal_steam_rail_junction',
    'luminescent_moss_nursery_terrace',
    'black_market_curio_patchwork_tent',
  ]),
  4: Object.freeze([
    'black_iron_furnace_repair_shop',
    'basalt_pass_toll_checkpoint',
    'cantilevered_shipwreck_river_bazaar',
    'rentable_dark_river_supply_shop',
  ]),
  5: Object.freeze([
    'collapsed_aqueduct_stele_pavilion',
    'ruined_mana_sundial_observatory',
    'warden_elder_scholar_stone_chamber',
    'tripod_cauldron_broth_stall',
  ]),
  6: Object.freeze([
    'ruined_mana_sundial_observatory',
    'warden_elder_scholar_stone_chamber',
    'collapsed_aqueduct_stele_pavilion',
    'black_iron_furnace_repair_shop',
  ]),
});

const SUBTERRANEAN_PLACE_FOOTPRINT_OVERRIDES_M = Object.freeze({
  geothermal_steam_rail_junction: Object.freeze({ widthM: 11.4, depthM: 10.0, heightM: 6.4 }),
  basalt_pass_toll_checkpoint: Object.freeze({ widthM: 10.2, depthM: 9.2, heightM: 5.5 }),
  black_iron_furnace_repair_shop: Object.freeze({ widthM: 10.8, depthM: 9.8, heightM: 6.1 }),
  hollow_violet_mushroom_cluster: Object.freeze({ widthM: 11.4, depthM: 10.6, heightM: 7.0 }),
  spore_resonance_altar_ring: Object.freeze({ widthM: 10.0, depthM: 10.0, heightM: 5.8 }),
  luminescent_moss_nursery_terrace: Object.freeze({ widthM: 10.2, depthM: 9.4, heightM: 4.8 }),
  cantilevered_shipwreck_river_bazaar: Object.freeze({ widthM: 11.6, depthM: 10.6, heightM: 5.8 }),
  tripod_cauldron_broth_stall: Object.freeze({ widthM: 9.6, depthM: 9.2, heightM: 5.2 }),
  black_market_curio_patchwork_tent: Object.freeze({ widthM: 10.0, depthM: 9.2, heightM: 5.4 }),
  rentable_dark_river_supply_shop: Object.freeze({ widthM: 10.4, depthM: 9.6, heightM: 5.5 }),
  collapsed_aqueduct_stele_pavilion: Object.freeze({ widthM: 11.4, depthM: 10.0, heightM: 6.4 }),
  ruined_mana_sundial_observatory: Object.freeze({ widthM: 10.8, depthM: 10.6, heightM: 6.0 }),
  warden_elder_scholar_stone_chamber: Object.freeze({ widthM: 10.8, depthM: 9.8, heightM: 5.8 }),
});

function buildSubterraneanEnclavePlinth3D(widthM, depthM, factionId, mats) {
  const vs = 0.16;
  const gV = SUBTERRANEAN_HOUSE_PLINTH_VOXELS; // 17 * 0.16 = 2.72m anti-floating masonry plinth!
  const sx = Math.max(24, Math.round(widthM / vs));
  const sz = Math.max(24, Math.round(depthM / vs));
  const cacheKey = `v19_enclave_plinth:${factionId}:${sx}x${sz}`;
  let cached = SUBTERRANEAN_ENCLAVE_PLINTH_CACHE.get(cacheKey);
  if (!cached) {
    const vol = new MicroVoxelVolume(sx, gV + 1, sz);
    const paletteByFaction = {
      [SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS]: [0x434954, 0x353a44, 0x5c6473, 0x8a4b22],
      [SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE]: [0x384a47, 0x2f3e3b, 0x4b635e, 0x2dd4bf],
      [SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR]: [0x4a4640, 0x393632, 0x615b53, 0x4d6b53],
      [SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS]: [0x595950, 0x42423c, 0x75756a, 0x526b47],
    };
    const [stoneA, stoneB, quoinHex, mossHex] =
      paletteByFaction[factionId] || [0x4a525c, 0x373e47, 0x616b78, 0x3d6b52];
    stampSubterraneanMasonryPlinth(vol, 1, 1, sx - 2, sz - 2, gV, stoneA, stoneB, quoinHex, mossHex);
    const originOffset = {
      x: -(sx * vs) * 0.5,
      y: -gV * vs, // Exactly -2.72m!
      z: -(sz * vs) * 0.5,
    };
    const built = buildGreedyVoxelGeometry(vol, vs, originOffset);
    cached = Object.freeze({
      cacheKey,
      solidGeometry: built.geometry,
      emissiveGeometry: built.emissiveGeometry || null,
      hasSolid: built.stats.solidQuads > 0,
      hasEmissive: Boolean(built.emissiveGeometry && built.stats.emissiveQuads > 0),
      localMinY: Number((-gV * vs).toFixed(2)),
    });
    SUBTERRANEAN_ENCLAVE_PLINTH_CACHE.set(cacheKey, cached);
  }
  return instantiateCachedPartPivot(`SubEnclavePlinth_${factionId}`, 0, 0, 0, cached, getSharedLabyrinthMaterials(mats));
}

/**
 * Compatibility bridge for configuring or querying subterranean stratum lighting profiles.
 */
export function configureSubterraneanStratumLighting(rendererOrStratumIndex = 1, options = {}) {
  if (
    rendererOrStratumIndex &&
    typeof rendererOrStratumIndex === 'object' &&
    typeof rendererOrStratumIndex.configureSubterraneanStratumLighting === 'function'
  ) {
    return rendererOrStratumIndex.configureSubterraneanStratumLighting(
      options.stratumIndex ?? options.floorNumber ?? 1,
      options
    );
  }
  if (
    options?.renderer &&
    typeof options.renderer.configureSubterraneanStratumLighting === 'function'
  ) {
    return options.renderer.configureSubterraneanStratumLighting(rendererOrStratumIndex, options);
  }
  const idx = Math.max(1, Math.min(6, Math.floor(Number(rendererOrStratumIndex) || 1)));
  const profile = resolveDungeonMeshiStratumProfile({ floorNumber: idx, stratumIndex: idx });
  return {
    ok: true,
    stratumIndex: profile.stratumIndex,
    stratumId: profile.id,
    stratumNameZh: profile.nameZh,
    skyVaultStyle: profile.skyVaultStyle,
    palette: { ...profile.palette },
  };
}

/**
 * Unified spatial interaction lookup across subterranean faction enclaves, Dwarven black-iron
 * repair furnaces, Myconid spore-barter circles, Dark-River outcast bazaars, rentable Dark-River
 * supply shopfronts ("招租木牌"), Sunken Dynasty Warden lore archives, cast-iron cooking cauldrons,
 * and collapsed expedition minecart ruins on Floors F1 ~ F6.
 */
export function findNearestSubterraneanInteractiveAnchor(
  floorNumOrFloorData = 1,
  x = 0,
  z = 0,
  radiusM = 12.0,
  options = null
) {
  let floorEntry = null;
  let numericFloor = 1;
  if (floorNumOrFloorData && typeof floorNumOrFloorData === 'object') {
    const fd = floorNumOrFloorData.activeFloorData || floorNumOrFloorData;
    numericFloor = Math.max(1, Math.floor(Number(fd.floorNumber) || 1));
    if (Array.isArray(fd.subterraneanInteractiveAnchors)) {
      floorEntry = {
        floorNumber: numericFloor,
        anchors: fd.subterraneanInteractiveAnchors,
      };
    }
  } else {
    numericFloor = Math.max(1, Math.floor(Number(floorNumOrFloorData) || 1));
  }

  if (!floorEntry && options && typeof options === 'object' && options.floorData) {
    const fd = options.floorData.activeFloorData || options.floorData;
    if (Array.isArray(fd?.subterraneanInteractiveAnchors)) {
      floorEntry = {
        floorNumber: numericFloor,
        anchors: fd.subterraneanInteractiveAnchors,
      };
    }
  }

  if (!floorEntry) {
    floorEntry = SUBTERRANEAN_FLOOR_INTERACTIVE_REGISTRY.get(numericFloor) || null;
  }
  if (!floorEntry) {
    // Lazy deterministic generation fallback if queried before generateFloor(numericFloor) was called
    const fallbackGen = new ProceduralLabyrinthGenerator3D('v19-subterranean-anchor-lazy');
    const generated = fallbackGen.generateFloor({ floorNumber: numericFloor });
    floorEntry = {
      floorNumber: numericFloor,
      anchors: generated.subterraneanInteractiveAnchors || [],
    };
  }

  const anchors = Array.isArray(floorEntry?.anchors) ? floorEntry.anchors : [];
  if (anchors.length === 0) return null;

  const qx = Number(x) || 0;
  const qz = Number(z) || 0;
  const maxR = Number.isFinite(Number(radiusM)) && Number(radiusM) > 0 ? Number(radiusM) : Infinity;
  const filterType = options?.interactionType ? String(options.interactionType) : null;
  const filterFaction = options?.factionId ? String(options.factionId) : null;

  let bestAnchor = null;
  let bestDist = Infinity;

  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    if (filterType && a.interactionType !== filterType) continue;
    if (filterFaction && a.factionId !== filterFaction) continue;
    const d = Math.hypot(qx - a.x, qz - a.z);
    if (d <= maxR && d < bestDist) {
      bestDist = d;
      bestAnchor = a;
    }
  }

  if (!bestAnchor) return null;
  return {
    ...bestAnchor,
    distanceM: Number(bestDist.toFixed(3)),
    withinInteractRadius: bestDist <= (bestAnchor.interactRadiusM || 3.6),
    withinQueryRadius: true,
  };
}

export class ProceduralLabyrinthGenerator3D {
  constructor(defaultSeed = 'deepwell-labyrinth-2026') {
    this.defaultSeed = String(defaultSeed);
  }

  findNearestSubterraneanInteractiveAnchor(floorNum, x, z, radiusM = 12.0, options = null) {
    return findNearestSubterraneanInteractiveAnchor(floorNum, x, z, radiusM, options);
  }

  /**
   * Generates a complete floor layout + polymorphic 3D micro-voxel rooms +
   * Boss body-scale adaptive monumental sanctum + mechanisms + Boss spawns.
   */
  generateFloor(configInput = {}) {
    const config =
      typeof configInput === 'number' && Number.isFinite(configInput)
        ? { floorNumber: configInput }
        : configInput || {};
    const sizeTierKey = LABYRINTH_SIZE_TIERS[config.sizeTier] ? config.sizeTier : 'medium';
    const tierSpec = LABYRINTH_SIZE_TIERS[sizeTierKey];
    const rankKey = LABYRINTH_DIFFICULTY_RANKS[config.difficultyRank] ? config.difficultyRank : 'C';
    const rankSpec = LABYRINTH_DIFFICULTY_RANKS[rankKey];
    const floorNumber = Math.max(1, Math.floor(Number(config.floorNumber) || 1));
    const totalFloors = Math.max(floorNumber, Math.floor(Number(config.totalFloors) || tierSpec.defaultFloors));

    const rng = new DeepwellSeededRNG(`${config.seed || this.defaultSeed}::${sizeTierKey}::${rankKey}::F${floorNumber}`);

    const themeKeys = Object.keys(LABYRINTH_ARCHITECTURAL_THEMES);
    const themeId = LABYRINTH_ARCHITECTURAL_THEMES[config.themeId]
      ? config.themeId
      : rng.pick(themeKeys);
    const theme = LABYRINTH_ARCHITECTURAL_THEMES[themeId];

    const minR = config.ensureAllEightRoomTypes ? Math.max(8, tierSpec.minRooms) : tierSpec.minRooms;
    const maxR = Math.max(minR, tierSpec.maxRooms);
    const targetRoomCount = rng.int(minR, maxR);
    const regularRoomCount = Math.max(5, targetRoomCount - 1);

    const origin = {
      x: Number(config.worldOrigin?.x) || 0,
      y: Number(config.worldOrigin?.y) || 0,
      z: Number(config.worldOrigin?.z) || 0,
    };

    const mats = getSharedLabyrinthMaterials(config.materials);

    // 1. Select Floor Master Boss & Mid-Floor Elite Miniboss FIRST so the Boss Body-Scale Adaptive Solver
    //    determines the exact monumental sanctum tier (`30m` / `44m` / `64m` / `84m~92m`) before spatial layout!
    const bossPickRng = rng.fork('boss_selection');
    const floorBossSpec = this._selectBossForFloor(
      rankSpec,
      themeId,
      floorNumber,
      config.forcedBossId,
      'floor_boss',
      bossPickRng
    );
    const miniBossSpec = this._selectBossForFloor(
      rankSpec,
      themeId,
      floorNumber,
      config.forcedMiniBossId || null,
      'miniboss',
      bossPickRng,
      floorBossSpec.id
    );

    const bossSanctumSpec = BossBodyScaleSanctumSolver.solveSanctumForBoss(floorBossSpec, {
      themeId,
      rng: rng.fork('sanctum_solver'),
      forcedSanctumArchetypeId: config.forcedSanctumArchetypeId || null,
      materials: mats,
    });

    // 2. Resolve Hostile Faction Grimdark Ecology & Macro Floor Spatial Topology (4 Polymorphic Topologies!)
    const hostileEcology = resolveHostileEcologyForTheme(themeId, config.hostileFactionId || null);
    const topologyPlanner = selectLabyrinthFloorTopology({
      forcedTopologyId: config.topologyId || config.forcedTopologyId || null,
      avoidTopologyId: config.avoidTopologyId || null,
      themeId,
      hostileFactionId: hostileEcology?.id || null,
      floorNumber,
      rng: rng.fork('macro_floor_topology'),
    });

    const topologyPlan = topologyPlanner.planFloorLayout({
      tierSpec,
      regularRoomCount,
      origin,
      bossSanctumSpec,
      theme,
      floorNumber,
      rng: rng.fork(`topology_slots_${topologyPlanner.id}`),
    });

    const { rooms, edges, adjacency, entranceIdx, bossRoomIdx, macroVoidFeature } = topologyPlan;
    const bossRoom = rooms[bossRoomIdx];

    // 5B. Resolve Deepwell Subterranean Ecological Stratum Profile & Multi-Tier Room Elevations!
    const stratumProfile = resolveDungeonMeshiStratumProfile({
      floorNumber,
      themeId,
      forcedStratumId: config.stratumId || config.forcedStratumId || null,
      stratumIndex: config.stratumIndex,
    });
    this._harmonizeRoomsWithSubterraneanStratum(rooms, entranceIdx, bossRoomIdx, origin, stratumProfile, rng.fork('stratum_room_elev'));

    const bfsDepth = this._computeBFSDepths(rooms.length, entranceIdx, adjacency);

    // 6. Assign SAO Functional Room Grammar & Polymorphic 12-Archetype Regular Room Subclasses!
    this._assignSAORoomGrammar(rooms, entranceIdx, bossRoomIdx, bfsDepth, adjacency, edges, rng);
    this._assignPolymorphicRegularArchetypes(rooms, themeId, origin, rng, config.forcedRoomArchetypes || null);

    // 7. Build Archway Corridors + Monumental Triumphal Boss Causeway & Register Doorway Openings
    const corridors = this._buildCorridorsAndDoorOpenings(
      rooms,
      edges,
      tierSpec.corridorWidthM,
      origin.y,
      bossSanctumSpec
    );

    // 7B. Plan 1 Guaranteed Breakable Secret Relic Vault behind a faintly glowing cracked wall
    const secretVaultPlan = this._planSecretRelicVaultPlacement(rooms, corridors, rng);
    if (secretVaultPlan) {
      const hostRm = rooms[secretVaultPlan.hostRoomIndex];
      hostRm.doorOpenings[secretVaultPlan.side].push(secretVaultPlan.doorCoord);
      hostRm.hasSecretRelicWall = true;
    }

    // 7C. Plan Sparse Non-Overlapping Subterranean Dwellings + Dilapidated Expedition Ruins + 4-Faction Enclaves (`0.00 m^2` overlap!)
    const plannedHouseSites = this._planSubterraneanVillageHouses({
      rooms,
      corridors,
      secretVaultPlan,
      origin,
      floorNumber,
      stratumProfile,
      ensureAllTenHouseArchetypes: Boolean(config.ensureAllTenHouseArchetypes),
      rng: rng.fork('subterranean_village_plan'),
    });

    const plannedEnclaveSites = this._planSubterraneanFactionEnclaves({
      rooms,
      corridors,
      secretVaultPlan,
      plannedHouseSites,
      origin,
      floorNumber,
      stratumProfile,
      rng: rng.fork('subterranean_faction_enclaves_plan'),
    });

    const terrainReliefResult = buildSubterraneanTerrainRelief3D({
      floorNumber,
      seed: rng.seedString,
      themeId,
      stratumProfile,
      worldOrigin: origin,
      rooms,
      corridors,
      secretVaultPlan,
      housePads: plannedHouseSites,
      enclavePads: plannedEnclaveSites,
      materials: mats,
    });

    // 8. Build 3D Micro-Voxel Scene Hierarchy, Dynamic Subterranean Vault Skybox, 3D Landscape, Village Houses, Rooms & Boss Rigs
    const floorGroup = new THREE.Group();
    floorGroup.name = `DeepwellLabyrinthFloor_F${floorNumber}_${stratumProfile.id}_${topologyPlanner.id}_${themeId}`;

    const abyssalBackdrop = this._buildDungeonAbyssalBackdrop3D(origin, tierSpec, theme, rooms, stratumProfile, {
      terrainBounds: terrainReliefResult.bounds,
      mats,
      rng: rng.fork('subterranean_vault_dome'),
    });
    floorGroup.add(abyssalBackdrop);
    floorGroup.add(terrainReliefResult.terrainReliefGroup);

    const walkableSlabs = [];
    const blockingRects = [];
    const mechanisms = [];
    const chests = [];
    const brazierRefs = [];
    const lightAnchors = [];
    let bossDoorRef = null;
    let floorBossEntity = null;
    let miniBossEntity = null;
    let entranceSpawnPos = {
      x: rooms[entranceIdx].centerX,
      y: origin.y + (rooms[entranceIdx].elevationOffsetM || 0),
      z: rooms[entranceIdx].centerZ,
    };
    let nextFloorPortalPos = null;

    const lootGen = new AffixLootGeneratorV10(rng.fork('loot').seedString);
    const floorMechPrefix = `lab_f${floorNumber}_`;

    for (const rm of rooms) {
      const roomY = origin.y + (rm.elevationOffsetM || 0);
      rm.floorY = roomY;
      const { roomGroup, roomSlabs, roomBlocks, roomLights } = this._buildRoom3DVoxelShell(
        rm,
        theme,
        roomY,
        mats,
        rng.fork(`room_shell_${rm.id}`)
      );
      floorGroup.add(roomGroup);
      rm.meshGroup = roomGroup;
      walkableSlabs.push(...roomSlabs);
      blockingRects.push(...roomBlocks);
      lightAnchors.push(...roomLights);

      this._populateRoomInteriorPropsAndEncounters({
        room: rm,
        floorNumber,
        totalFloors,
        rankKey,
        rankSpec,
        theme,
        originY: roomY,
        mats,
        rng,
        lootGen,
        floorMechPrefix,
        mechanismController: config.mechanismController,
        mechanisms,
        chests,
        brazierRefs,
        lightAnchors,
        floorBossSpec,
        miniBossSpec,
        bossSanctumSpec,
        onEntrancePad: (pos) => {
          entranceSpawnPos = pos;
        },
        onNextFloorPad: (pos) => {
          nextFloorPortalPos = pos;
        },
        onBossDoors: (doorMesh, gateBarrier) => {
          bossDoorRef = {
            mesh: doorMesh,
            barrier: gateBarrier,
            opened: false,
            doorwayWidthM: bossSanctumSpec.doorwayWidthM,
            doorwayHeightM: bossSanctumSpec.doorwayHeightM,
            scaleTier: bossSanctumSpec.bossRoomScaleTier,
          };
          blockingRects.push(gateBarrier);
        },
        onFloorBoss: (entity) => {
          floorBossEntity = entity;
        },
        onMiniBoss: (entity) => {
          miniBossEntity = entity;
        },
        blockingRects,
      });
    }

    // Build Corridor, Diagonal Vein Gallery, Trestle Catwalk & Triumphal Boss Causeway 3D Voxel Shells
    for (const cor of corridors) {
      const { corGroup, corSlabs, corLights } = this._buildCorridor3DVoxelShell(cor, theme, origin.y, mats);
      floorGroup.add(corGroup);
      walkableSlabs.push(...corSlabs);
      if (corLights && corLights.length > 0) {
        lightAnchors.push(...corLights);
      }
    }

    // Build Macro Floor Topology 3D Architectural / Geological Set-Piece inside Open Void
    const topologyMacroSetPiece = topologyPlanner.buildMacroSetPiece3D({
      origin,
      theme,
      mats,
      rooms,
      corridors,
      macroVoidFeature,
      lightAnchors,
    });
    if (topologyMacroSetPiece) {
      floorGroup.add(topologyMacroSetPiece);
    }

    // Build Hidden Cracked-Wall Secret Relic Vault at host room's exact elevation
    const secretHostRoom = secretVaultPlan ? rooms[secretVaultPlan.hostRoomIndex] : null;
    const secretRelicVault = secretVaultPlan
      ? this._buildSecretRelicVault3D({
          plan: secretVaultPlan,
          hostRoom: secretHostRoom,
          floorNumber,
          rankKey,
          rankSpec,
          theme,
          originY: secretHostRoom ? (secretHostRoom.floorY ?? origin.y) : origin.y,
          mats,
          rng: rng.fork('secret_relic_vault'),
          lootGen,
          floorMechPrefix,
          mechanismController: config.mechanismController,
          floorGroup,
          walkableSlabs,
          blockingRects,
          mechanisms,
          chests,
        })
      : null;

    // Build Special Floor Encounter Event Shrine at verified safe spawn anchor
    const specialEncounter = this._populateSpecialFloorEncounter({
      rooms,
      floorNumber,
      rankKey,
      rankSpec,
      theme,
      originY: origin.y,
      mats,
      rng: rng.fork('special_floor_encounter'),
      lootGen,
    });

    // Mount V18 3D Micro-Voxel Subterranean Village Houses, Non-Overlapping Wall Colliders, Porch Walkables & Camera Tour Vantages!
    walkableSlabs.push(...terrainReliefResult.terrainWalkableSlabs);
    lightAnchors.push(...terrainReliefResult.terrainLights);

    const {
      subterraneanVillageGroup,
      subterraneanHouses,
      subterraneanBridges,
      subterraneanWayfinderCrystals,
      houseInteractiveAnchors,
    } = this._buildSubterraneanVillageHouses3D({
      plannedHouseSites,
      terrainReliefResult,
      origin,
      floorNumber,
      stratumProfile,
      rooms,
      corridors,
      mats,
      walkableSlabs,
      blockingRects,
      lightAnchors,
    });
    floorGroup.add(subterraneanVillageGroup);

    const {
      subterraneanFactionEnclavesGroup,
      subterraneanFactionEnclaves,
      enclaveInteractiveAnchors,
      subterraneanWaystoneCairns,
      subterraneanMineableOreVeins,
      subterraneanGuideGlowBeetles,
    } = this._buildSubterraneanFactionEnclaves3D({
      plannedEnclaveSites,
      terrainReliefResult,
      origin,
      floorNumber,
      stratumProfile,
      mats,
      walkableSlabs,
      blockingRects,
      lightAnchors,
      rng: rng.fork('subterranean_faction_enclaves_mesh'),
    });
    floorGroup.add(subterraneanFactionEnclavesGroup);

    const subterraneanInteractiveAnchors = [
      ...enclaveInteractiveAnchors,
      ...houseInteractiveAnchors,
    ];

    // Compute Subterranean Wilderness Sparsity Metrics (< 28% of surface settlement density baseline & 0.00 m^2 overlap!)
    const terrainBounds = terrainReliefResult.bounds;
    const wildernessSpanXM = Math.max(1, terrainBounds.maxX - terrainBounds.minX);
    const wildernessSpanZM = Math.max(1, terrainBounds.maxZ - terrainBounds.minZ);
    const wildernessDomainAreaM2 = Number((wildernessSpanXM * wildernessSpanZM).toFixed(2));
    const housesFootprintAreaM2 = Number(
      subterraneanHouses
        .reduce((acc, h) => acc + Math.max(0, (h.maxX - h.minX) * (h.maxZ - h.minZ)), 0)
        .toFixed(2)
    );
    const enclavesFootprintAreaM2 = Number(
      subterraneanFactionEnclaves
        .reduce((acc, e) => acc + Math.max(0, (e.maxX - e.minX) * (e.maxZ - e.minZ)), 0)
        .toFixed(2)
    );
    const roomsFootprintAreaM2 = Number(
      rooms
        .reduce((acc, r) => acc + Math.max(0, (r.maxX - r.minX) * (r.maxZ - r.minZ)), 0)
        .toFixed(2)
    );
    const settlementAndEnclaveFootprintM2 = Number((housesFootprintAreaM2 + enclavesFootprintAreaM2).toFixed(2));
    const totalManMadeFootprintAreaM2 = Number((settlementAndEnclaveFootprintM2 + roomsFootprintAreaM2).toFixed(2));
    const surfaceSettlementBaselineFraction =
      Number(SURFACE_WORLD_SETTLEMENT_BASELINE?.inhabitedCoverageFraction) || (96000 / 4840000);
    const subterraneanSettlementCoverageFraction = settlementAndEnclaveFootprintM2 / wildernessDomainAreaM2;
    const ratioToSurfaceSettlementBaseline = Number(
      (subterraneanSettlementCoverageFraction / surfaceSettlementBaselineFraction).toFixed(4)
    );
    const rawAllStructuresCoverageRatio = Number(
      (totalManMadeFootprintAreaM2 / wildernessDomainAreaM2).toFixed(4)
    );
    const sparseBuildingCoverageRatio = Number(
      Math.max(ratioToSurfaceSettlementBaseline, rawAllStructuresCoverageRatio).toFixed(4)
    );

    const allPlacedFootprints = [
      ...rooms.map((r) => ({ id: r.id, kind: 'room', minX: r.minX, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ })),
      ...subterraneanHouses.map((h) => ({ id: h.id, kind: 'house', minX: h.minX, maxX: h.maxX, minZ: h.minZ, maxZ: h.maxZ })),
      ...subterraneanFactionEnclaves.map((e) => ({ id: e.id, kind: 'enclave', minX: e.minX, maxX: e.maxX, minZ: e.minZ, maxZ: e.maxZ })),
    ];
    let pairwiseOverlapAreaM2 = 0;
    for (let i = 0; i < allPlacedFootprints.length; i++) {
      const a = allPlacedFootprints[i];
      for (let j = i + 1; j < allPlacedFootprints.length; j++) {
        const b = allPlacedFootprints[j];
        const ox = Math.max(0, Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX));
        const oz = Math.max(0, Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ));
        if (ox > 0.01 && oz > 0.01) {
          pairwiseOverlapAreaM2 += ox * oz;
        }
      }
    }
    const subterraneanSparsityMetrics = Object.freeze({
      floorNumber,
      wildernessSpanXM: Number(wildernessSpanXM.toFixed(2)),
      wildernessSpanZM: Number(wildernessSpanZM.toFixed(2)),
      wildernessDomainAreaM2,
      housesFootprintAreaM2,
      enclavesFootprintAreaM2,
      settlementAndEnclaveFootprintM2,
      roomsFootprintAreaM2,
      totalManMadeFootprintAreaM2,
      subterraneanSettlementCoverageFraction: Number(subterraneanSettlementCoverageFraction.toFixed(6)),
      surfaceSettlementBaselineFraction: Number(surfaceSettlementBaselineFraction.toFixed(6)),
      ratioToSurfaceSettlementBaseline,
      rawAllStructuresCoverageRatio,
      sparseBuildingCoverageRatio,
      hardMaxAllowedRatio: SUBTERRANEAN_SPARSE_DENSITY_SPEC.hardMaxRatioToSurface,
      withinSparseBudget: sparseBuildingCoverageRatio <= SUBTERRANEAN_SPARSE_DENSITY_SPEC.hardMaxRatioToSurface,
      ruinedExpeditionCampCount: subterraneanHouses.filter((h) => h.isRuinedExpeditionCamp).length,
      inhabitedSafeDwellingCount: subterraneanHouses.filter((h) => !h.isRuinedExpeditionCamp).length,
      mountedFactionEnclaveCount: subterraneanFactionEnclaves.length,
      mountedFactionIds: Array.from(new Set(subterraneanFactionEnclaves.map((e) => e.factionId))),
      mineableOreVeinCount: subterraneanMineableOreVeins.length,
      wayfindingGlowBeetleCount: subterraneanGuideGlowBeetles.length,
      minDarkRockCieL01: MIN_SUBTERRANEAN_ROCK_CIE_L01,
      totalOverlapAreaM2: Number(pairwiseOverlapAreaM2.toFixed(4)),
    });

    SUBTERRANEAN_FLOOR_INTERACTIVE_REGISTRY.set(floorNumber, {
      floorNumber,
      stratumId: stratumProfile.id,
      anchors: subterraneanInteractiveAnchors,
      enclaves: subterraneanFactionEnclaves,
      houses: subterraneanHouses,
      sparsityMetrics: subterraneanSparsityMetrics,
    });

    const puzzlesAndTrapsSummary = this._ensureTenSignaturePuzzlesAndTrapsOnFloor({
      rooms,
      floorNumber,
      rankKey,
      originY: origin.y,
      mats,
      mechanisms,
      blockingRects,
      mechanismController: config.mechanismController || null,
    });

    const roomArchetypeCounts = rooms.reduce((acc, r) => {
      const k = r.archetypeId || 'unknown';
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});

    const floorSnapshotDraft = {
      stratumProfile,
      stratumId: stratumProfile.id,
      stratumIndex: stratumProfile.stratumIndex,
      stratumNameZh: stratumProfile.nameZh,
      floorNumber,
      worldOrigin: origin,
      rooms,
      corridors,
      blockingRects,
      terrainHeightSampler: terrainReliefResult.terrainHeightSampler,
      terrainReliefBounds: terrainReliefResult.bounds,
      terrainReliefStats: terrainReliefResult.terrainReliefStats,
      ecoObstacles: terrainReliefResult.ecoObstacles || [],
      subterraneanBridges,
      subterraneanWayfinderCrystals,
      subterraneanWaystoneCairns,
      subterraneanHouses,
      subterraneanFactionEnclaves,
      subterraneanFactionEnclavesGroup,
      subterraneanMineableOreVeins,
      subterraneanGuideGlowBeetles,
      subterraneanInteractiveAnchors,
      subterraneanSparsityMetrics,
      sparseBuildingCoverageRatio,
      floorGroup,
    };

    // Upgrade every subterranean house's cameraVantage with the 3D zero-occlusion solver & precompute floor showcaseVantage!
    const showcaseVantagesByTarget = {};
    for (const h of subterraneanHouses) {
      const solved = computeClearSubterraneanShowcaseVantage(floorSnapshotDraft, h.id);
      if (solved && solved.ok) {
        h.cameraVantage = {
          position: { ...solved.cameraPos },
          lookAt: { ...solved.lookAtPos },
          fov: solved.fov || 46,
          clearanceScore: solved.clearanceScore,
          distanceM: solved.distanceM,
          elevationAboveTargetM: solved.elevationAboveTargetM,
          lineOfSightClear: solved.lineOfSightClear,
          labelZh: `F${floorNumber} ${stratumProfile.nameZh} - ${h.nameZh}`,
        };
        if (!showcaseVantagesByTarget[h.archetypeId]) {
          showcaseVantagesByTarget[h.archetypeId] = solved;
        }
      }
    }
    const showcaseVantage = computeClearSubterraneanShowcaseVantage(floorSnapshotDraft, 'safe_camp');
    showcaseVantagesByTarget.safe_camp = showcaseVantage;

    return {
      puzzlesAndTrapsSummary,
      stratumProfile,
      stratumId: stratumProfile.id,
      stratumIndex: stratumProfile.stratumIndex,
      stratumNameZh: stratumProfile.nameZh,
      terrainHeightSampler: terrainReliefResult.terrainHeightSampler,
      terrainReliefGroup: terrainReliefResult.terrainReliefGroup,
      terrainReliefBounds: terrainReliefResult.bounds,
      terrainReliefStats: terrainReliefResult.terrainReliefStats,
      ecoObstacles: terrainReliefResult.ecoObstacles || [],
      subterraneanBridges,
      subterraneanWayfinderCrystals,
      showcaseVantage,
      showcaseVantagesByTarget,
      subterraneanVillageGroup,
      subterraneanHouses,
      subterraneanFactionEnclavesGroup,
      subterraneanFactionEnclaves,
      subterraneanWaystoneCairns,
      subterraneanMineableOreVeins,
      subterraneanGuideGlowBeetles,
      subterraneanInteractiveAnchors,
      subterraneanSparsityMetrics,
      sparseBuildingCoverageRatio,
      floorNumber,
      totalFloors,
      seed: rng.seedString,
      sizeTier: sizeTierKey,
      sizeTierNameZh: tierSpec.nameZh,
      difficultyRank: rankKey,
      difficultyNameZh: rankSpec.nameZh,
      recommendedLevel: rankSpec.recommendedLevel,
      themeId,
      themeNameZh: theme.nameZh,
      topologyId: topologyPlanner.id,
      topologyClassName: topologyPlanner.className,
      topologyNameZh: topologyPlanner.nameZh,
      macroVoidFeature,
      hostileFactionId: hostileEcology?.id || null,
      hostileFactionNameZh: hostileEcology?.nameZh || null,
      grimAtmosphereProfile: hostileEcology?.grimAtmosphereProfile || null,
      worldOrigin: origin,
      // Boss Body-Scale Adaptive Monumental Sanctum Metadata exposed at top level!
      bossRoomScaleTier: bossSanctumSpec.bossRoomScaleTier,
      arenaRadius: bossSanctumSpec.arenaRadius,
      ceilingHeight: bossSanctumSpec.ceilingHeight,
      recommendedCameraDistance: bossSanctumSpec.recommendedCameraDistance,
      recommendedCameraPitch: bossSanctumSpec.recommendedCameraPitch,
      bossSanctumSpec,
      bossRoomId: bossRoom.id,
      rooms,
      corridors,
      edges,
      entranceRoomId: rooms[entranceIdx].id,
      entranceSpawnPos,
      nextFloorPortalPos,
      floorGroup,
      abyssalBackdrop,
      lightAnchors,
      walkableSlabs,
      blockingRects,
      mechanisms,
      chests,
      brazierRefs,
      bossDoorRef,
      floorBoss: floorBossEntity,
      miniBoss: miniBossEntity,
      secretRelicVault,
      specialEncounter,
      roomArchetypeCounts,
      roomTypeCounts: rooms.reduce((acc, r) => {
        acc[r.type] = (acc[r.type] || 0) + 1;
        return acc;
      }, {}),
    };
  }

  _ensureTenSignaturePuzzlesAndTrapsOnFloor({
    rooms,
    floorNumber,
    rankKey,
    originY,
    mats,
    mechanisms,
    blockingRects,
    mechanismController,
  }) {
    const floorMechPrefix = `lab_f${floorNumber}_`;
    const canonicalTenOrder = [
      'astral_refraction_bronze_mirror_array',
      'counterweight_dual_plate_portcullis',
      'four_element_rune_brazier_sequence',
      'dwarven_gear_hydraulic_lift_bridge',
      'pendulum_guillotine_blade_corridor',
      'poison_dart_relief_trap_wall',
      'collapsing_false_brick_pitfall',
      'necrotic_soul_siphon_totem_pillar',
      'magma_geyser_pressure_valve',
      'breakable_cracked_secret_vault_wall',
    ];
    const resolveCanonicalKey = (m) => {
      if (!m) return null;
      if (m.archetypeId && LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES[m.archetypeId]) {
        return m.archetypeId;
      }
      if (m.type === MECHANISM_TYPES.PENDULUM_GUILLOTINE_AXE) return 'pendulum_guillotine_blade_corridor';
      if (m.type === MECHANISM_TYPES.PRESSURE_POISON_DART_WALL) return 'poison_dart_relief_trap_wall';
      if (m.type === MECHANISM_TYPES.CRACKED_SECRET_WALL) return 'breakable_cracked_secret_vault_wall';
      for (const k of canonicalTenOrder) {
        if (LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES[k].type === m.type) return k;
      }
      return null;
    };

    const presentSet = new Set();
    for (const m of mechanisms) {
      const ck = resolveCanonicalKey(m);
      if (ck) presentSet.add(ck);
    }

    const hostCandidates = rooms.filter(
      (r) =>
        r.type !== LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL &&
        r.type !== LABYRINTH_ROOM_TYPES.SAFE_HAVEN &&
        r.type !== LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE
    );
    const fallbackRooms = hostCandidates.length > 0 ? hostCandidates : rooms;

    let addSeq = 0;
    for (const archKey of canonicalTenOrder) {
      if (presentSet.has(archKey) || fallbackRooms.length === 0) continue;
      const hostRoom = fallbackRooms[addSeq % fallbackRooms.length];
      addSeq++;
      const angle = (addSeq * 1.37) % (Math.PI * 2);
      const radM = Math.min(2.4, Math.max(1.2, Math.min(hostRoom.widthM, hostRoom.depthM) * 0.22));
      const px = hostRoom.centerX + Math.cos(angle) * radM;
      const pz = hostRoom.centerZ + Math.sin(angle) * radM;
      const py = hostRoom.safeSpawnAnchors?.focalFloorY ?? originY;
      const mechId = `${floorMechPrefix}sig10_${archKey}_${hostRoom.id}_${addSeq}`;

      const def = createLabyrinthTrapInstanceDef(
        archKey,
        mechId,
        { x: px, y: py, z: pz },
        {
          difficultyRank: rankKey,
          yaw: (addSeq & 1) ? Math.PI * 0.5 : 0,
          phaseOffset: addSeq * 0.65,
        }
      );
      mechanisms.push(def);
      if (mechanismController) {
        mechanismController.registerDynamicMechanism(def, {
          parentGroup: hostRoom.meshGroup,
          materials: mats,
        });
      } else {
        hostRoom.meshGroup.add(buildMechanism3DMesh(def, mats));
      }
      if (!Array.isArray(hostRoom.puzzleIds)) hostRoom.puzzleIds = [];
      if (LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES[archKey].role === 'trap') {
        hostRoom.trapIds.push(def.id);
      } else {
        hostRoom.puzzleIds.push(def.id);
      }
      if (LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES[archKey].blocksPassageUntilSolved) {
        blockingRects.push({
          id: def.id,
          kind: archKey,
          roomId: hostRoom.id,
          active: true,
          minX: px - 1.15,
          maxX: px + 1.15,
          minZ: pz - 1.15,
          maxZ: pz + 1.15,
        });
      }
      presentSet.add(archKey);
    }

    const byArchetypeId = {};
    const mechanismIds = [];
    for (const k of canonicalTenOrder) byArchetypeId[k] = [];
    for (const m of mechanisms) {
      const ck = resolveCanonicalKey(m);
      if (ck && byArchetypeId[ck]) {
        byArchetypeId[ck].push(m.id);
        mechanismIds.push(m.id);
      }
    }
    return {
      totalSignatureTypesPresent: Object.values(byArchetypeId).filter((arr) => arr.length > 0).length,
      totalSignatureInstances: mechanismIds.length,
      byArchetypeId,
      mechanismIds,
    };
  }

  _harmonizeRoomsWithSubterraneanStratum(rooms, entranceIdx, bossRoomIdx, origin, stratumProfile, rng) {
    const regularIndices = [];
    for (let i = 0; i < rooms.length; i++) {
      rooms[i].stratumProfile = stratumProfile;
      if (i !== bossRoomIdx) regularIndices.push(i);
    }
    if (regularIndices.length === 0) return;

    const pA = rng.range(0, Math.PI * 2);
    const pB = rng.range(0, Math.PI * 2);
    for (let k = 0; k < regularIndices.length; k++) {
      const idx = regularIndices[k];
      const rm = rooms[idx];
      const lx = rm.centerX - origin.x;
      const lz = rm.centerZ - origin.z;
      const naturalBias =
        Math.sin(lx * 0.028 + pA) * 1.35 +
        Math.cos(lz * 0.024 + pB) * 1.10;
      const baseElev = Number(rm.elevationOffsetM) || 0;
      const blended = idx === entranceIdx
        ? Math.max(-1.25, Math.min(1.5, baseElev * 0.6 + naturalBias * 0.45))
        : Math.max(-2.5, Math.min(2.75, baseElev * 0.65 + naturalBias * 0.72));
      rm.elevationOffsetM = snapQuarterVoxelM(blended);
      rm.floorY = origin.y + rm.elevationOffsetM;
    }

    // Keep Boss Sanctum smoothly stepped relative to its Northern antechamber
    const bossRm = rooms[bossRoomIdx];
    if (bossRm) {
      let minDist = Infinity;
      let anteElev = bossRm.elevationOffsetM || 0;
      for (const idx of regularIndices) {
        const d = Math.hypot(rooms[idx].centerX - bossRm.centerX, rooms[idx].centerZ - bossRm.maxZ);
        if (d < minDist) {
          minDist = d;
          anteElev = rooms[idx].elevationOffsetM || 0;
        }
      }
      bossRm.elevationOffsetM = snapQuarterVoxelM(anteElev + 0.5);
      bossRm.floorY = origin.y + bossRm.elevationOffsetM;
    }
  }

  _planSubterraneanVillageHouses({
    rooms,
    corridors,
    secretVaultPlan,
    origin,
    floorNumber,
    stratumProfile,
    ensureAllTenHouseArchetypes = false,
    rng,
  }) {
    // Build sparse subterranean dwelling + ruined expedition camp queue:
    // Only 1~2 rare warmly lit inhabited shelters alongside 2 collapsed expedition minecart ruins!
    const allIds = DUNGEON_SUBTERRANEAN_HOUSE_LIST.map((h) => h.id);
    const desiredIds = [];
    const pushUnique = (id) => {
      const resolved = resolveSubterraneanHouseArchetype(id);
      if (id && resolved && resolved.id === id && !desiredIds.includes(id)) {
        desiredIds.push(id);
      }
    };

    if (ensureAllTenHouseArchetypes) {
      for (const id of allIds) pushUnique(id);
      pushUnique('abandoned_delver_shanty_ruin');
    } else {
      pushUnique('monster_gourmet_safe_camp_lodge');
      const sigPref = (stratumProfile.preferredHouseArchetypes || []).find(
        (id) => id !== 'monster_gourmet_safe_camp_lodge'
      );
      if (sigPref) {
        pushUnique(sigPref);
      } else {
        pushUnique(allIds[(floorNumber - 1) % allIds.length]);
      }
      pushUnique('abandoned_delver_shanty_ruin');
      pushUnique('collapsed_railhead_prospect_camp');
    }

    const regularRooms = rooms.filter((r) => r.type !== LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE);
    let regMinX = origin.x - 45;
    let regMaxX = origin.x + 45;
    let regMinZ = origin.z - 45;
    let regMaxZ = origin.z + 45;
    if (regularRooms.length > 0) {
      regMinX = Math.min(...regularRooms.map((r) => r.minX));
      regMaxX = Math.max(...regularRooms.map((r) => r.maxX));
      regMinZ = Math.min(...regularRooms.map((r) => r.minZ));
      regMaxZ = Math.max(...regularRooms.map((r) => r.maxZ));
    }

    const safeHavenRm =
      regularRooms.find((r) => r.type === LABYRINTH_ROOM_TYPES.SAFE_HAVEN) ||
      regularRooms.find((r) => r.type === LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL) ||
      regularRooms[0];

    const boxesOverlap2D = (aMinX, aMaxX, aMinZ, aMaxZ, bMinX, bMaxX, bMinZ, bMaxZ, pad = 0) =>
      aMaxX + pad > bMinX && aMinX - pad < bMaxX && aMaxZ + pad > bMinZ && aMinZ - pad < bMaxZ;

    const planned = [];
    const isHouseBoxClear = (minX, maxX, minZ, maxZ) => {
      for (const r of rooms) {
        const roomPad = r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE ? 6.0 : 3.2;
        if (boxesOverlap2D(minX, maxX, minZ, maxZ, r.minX, r.maxX, r.minZ, r.maxZ, roomPad)) {
          return false;
        }
      }
      for (const cor of corridors) {
        for (const s of cor.segments || []) {
          if (boxesOverlap2D(minX, maxX, minZ, maxZ, s.minX, s.maxX, s.minZ, s.maxZ, 2.8)) {
            return false;
          }
        }
      }
      if (
        secretVaultPlan &&
        boxesOverlap2D(
          minX,
          maxX,
          minZ,
          maxZ,
          secretVaultPlan.vaultMinX,
          secretVaultPlan.vaultMaxX,
          secretVaultPlan.vaultMinZ,
          secretVaultPlan.vaultMaxZ,
          3.0
        )
      ) {
        return false;
      }
      const minInterHousePadM = ensureAllTenHouseArchetypes ? 8.5 : 28.0;
      for (const p of planned) {
        if (boxesOverlap2D(minX, maxX, minZ, maxZ, p.aabbMinX, p.aabbMaxX, p.aabbMinZ, p.aabbMaxZ, minInterHousePadM)) {
          return false;
        }
      }
      return true;
    };

    for (let idx = 0; idx < desiredIds.length; idx++) {
      const archId = desiredIds[idx];
      const spec = resolveSubterraneanHouseArchetype(archId);

      let chosenSite = null;
      const anchorRoom =
        idx === 0 && safeHavenRm
          ? safeHavenRm
          : regularRooms[(idx * 2) % Math.max(1, regularRooms.length)] || { centerX: origin.x, centerZ: origin.z, elevationOffsetM: 0 };

      // Disperse dwellings & expedition ruins sparsely into the subterranean wilderness (farther out for ruins!)
      const startRadiusM = spec.isRuinedExpeditionCamp ? 42.0 : 24.0;
      const ringStepM = spec.isRuinedExpeditionCamp ? 9.5 : 7.5;
      for (let ring = 0; ring < 18 && !chosenSite; ring++) {
        const rad = startRadiusM + ring * ringStepM;
        const samples = 20;
        for (let s = 0; s < samples; s++) {
          const ang = ((s + idx * 5) / samples) * Math.PI * 2 + rng.range(-0.10, 0.10);
          const wx = snapQuarterVoxelM(anchorRoom.centerX + Math.cos(ang) * rad);
          const wz = snapQuarterVoxelM(anchorRoom.centerZ + Math.sin(ang) * rad);
          // Keep houses South of the monumental northern Boss Sanctum zone
          const bossRm = rooms.find((r) => r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE);
          if (bossRm && wz < bossRm.maxZ + 8.0) continue;
          if (wx < regMinX - 110 || wx > regMaxX + 110 || wz < regMinZ - 55 || wz > regMaxZ + 125) continue;

          // Orient front facade (+Z rotated by yaw) outward away from nearest room wall so front yard faces open valley vista!
          const outDx = wx - anchorRoom.centerX;
          const outDz = wz - anchorRoom.centerZ;
          let yawStep = 0;
          if (Math.abs(outDx) > Math.abs(outDz)) {
            yawStep = outDx >= 0 ? 1 : 3;
          } else {
            yawStep = outDz >= 0 ? 0 : 2;
          }
          const yaw = yawStep * (Math.PI * 0.5);
          const swapAxes = (yawStep & 1) === 1;
          const halfW = (swapAxes ? spec.depthM : spec.widthM) * 0.5;
          const halfD = (swapAxes ? spec.widthM : spec.depthM) * 0.5;

          const minX = wx - halfW;
          const maxX = wx + halfW;
          const minZ = wz - halfD;
          const maxZ = wz + halfD;
          if (isHouseBoxClear(minX, maxX, minZ, maxZ)) {
            const elevJitter = ((idx % 3) - 1) * 0.5 + Math.sin(wx * 0.04 + wz * 0.03) * 0.75;
            const baseLocalY = snapQuarterVoxelM(
              Math.max(-1.75, Math.min(2.75, (anchorRoom.elevationOffsetM || 0) + elevJitter))
            );
            chosenSite = {
              archetypeId: archId,
              spec,
              wx,
              wz,
              lx: wx - origin.x,
              lz: wz - origin.z,
              yaw,
              halfW,
              halfD,
              aabbMinX: minX,
              aabbMaxX: maxX,
              aabbMinZ: minZ,
              aabbMaxZ: maxZ,
              baseLocalY,
              flatRadiusM: Math.max(halfW, halfD) + 1.8,
              nearestRoomId: anchorRoom.id || 'room_1',
              nearestRoomCenter: {
                x: anchorRoom.centerX,
                y: origin.y + (anchorRoom.elevationOffsetM || 0),
                z: anchorRoom.centerZ,
              },
            };
            break;
          }
        }
      }

      if (chosenSite) {
        planned.push(chosenSite);
      }
    }

    return planned;
  }

  _buildSubterraneanVillageHouses3D({
    plannedHouseSites,
    terrainReliefResult,
    origin,
    floorNumber,
    stratumProfile,
    rooms,
    corridors,
    mats,
    walkableSlabs,
    blockingRects,
    lightAnchors,
  }) {
    const subterraneanVillageGroup = new THREE.Group();
    subterraneanVillageGroup.name = `SubterraneanVillage_F${floorNumber}_${stratumProfile.id}`;
    const subterraneanHouses = [];
    const sampler = terrainReliefResult.terrainHeightSampler;

    const rotateLocalOffset = (off, yaw) => {
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      return {
        dx: off.x * c + off.z * s,
        dy: off.y || 0,
        dz: -off.x * s + off.z * c,
      };
    };

    const isPointInsideAnyHouseOrBlock = (px, pz, houseList, clearance = 0.85) => {
      for (const h of houseList) {
        if (
          px >= h.aabb.minX - clearance &&
          px <= h.aabb.maxX + clearance &&
          pz >= h.aabb.minZ - clearance &&
          pz <= h.aabb.maxZ + clearance
        ) {
          return true;
        }
      }
      for (const r of rooms) {
        if (px >= r.minX && px <= r.maxX && pz >= r.minZ && pz <= r.maxZ) {
          // Camera vantage outside room walls is preferred so walls don't occlude the house
          return true;
        }
      }
      return false;
    };

    // First pass: instantiate 3D house meshes snapped strictly to `terrainHeightSampler(wx, wz)` and register wall AABBs
    for (let i = 0; i < plannedHouseSites.length; i++) {
      const site = plannedHouseSites[i];
      const spec = site.spec;
      const groundY = sampler(site.wx, site.wz);
      const houseId = `sub_house_f${floorNumber}_${i + 1}_${spec.id}`;

      const mesh = buildSubterraneanHouse3D(spec.id, {
        x: site.wx,
        y: groundY,
        z: site.wz,
        yaw: site.yaw,
        materials: mats,
      });
      mesh.name = houseId;
      subterraneanVillageGroup.add(mesh);

      const localMinY = Number(mesh.userData.localMinY ?? -SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M);
      const aabb = {
        minX: Number(site.aabbMinX.toFixed(2)),
        maxX: Number(site.aabbMaxX.toFixed(2)),
        minY: Number((groundY + localMinY).toFixed(2)),
        maxY: Number((groundY + spec.heightM).toFixed(2)),
        minZ: Number(site.aabbMinZ.toFixed(2)),
        maxZ: Number(site.aabbMaxZ.toFixed(2)),
      };

      // Register non-overlapping solid house wall collision footprint
      blockingRects.push({
        id: `${houseId}_wall_aabb`,
        kind: 'subterranean_house',
        houseId,
        archetypeId: spec.id,
        active: true,
        minX: aabb.minX + 0.15,
        maxX: aabb.maxX - 0.15,
        minZ: aabb.minZ + 0.15,
        maxZ: aabb.maxZ - 0.15,
        minY: aabb.minY,
        maxY: aabb.maxY,
      });

      const doorRot = rotateLocalOffset(spec.doorThresholdLocalOffset, site.yaw);
      const doorX = Number((site.wx + doorRot.dx).toFixed(2));
      const doorZ = Number((site.wz + doorRot.dz).toFixed(2));
      const doorY = sampler(doorX, doorZ);

      // Walkable courtyard apron around house threshold + stepped path connecting toward nearest room/corridor
      walkableSlabs.push({
        kind: 'subterranean_house_courtyard',
        houseId,
        blocksHostiles: Boolean(spec.isGourmetSafeHouse),
        minX: aabb.minX - 2.4,
        maxX: aabb.maxX + 2.4,
        minZ: aabb.minZ - 2.4,
        maxZ: aabb.maxZ + 2.4,
        y: groundY,
      });

      const nr = site.nearestRoomCenter;
      if (nr) {
        const pathLen = Math.hypot(doorX - nr.x, doorZ - nr.z);
        const pathSteps = Math.max(2, Math.ceil(pathLen / 2.2));
        for (let st = 0; st <= pathSteps; st++) {
          const t = st / pathSteps;
          const px = doorX + (nr.x - doorX) * t;
          const pz = doorZ + (nr.z - doorZ) * t;
          walkableSlabs.push({
            kind: 'subterranean_village_lane',
            houseId,
            blocksHostiles: false,
            minX: px - 1.6,
            maxX: px + 1.6,
            minZ: pz - 1.6,
            maxZ: pz + 1.6,
            y: sampler(px, pz),
          });
        }
      }

      const potRot = rotateLocalOffset(spec.campPotLocalOffset, site.yaw);
      const potX = Number((site.wx + potRot.dx).toFixed(2));
      const potZ = Number((site.wz + potRot.dz).toFixed(2));
      const potY = Number((groundY + potRot.dy).toFixed(2));
      const campPotAnchor = {
        x: potX,
        y: potY,
        z: potZ,
        interactPos: { x: doorX, y: doorY, z: doorZ },
        kind: spec.hasOutdoorCampPot ? 'outdoor_brick_bonfire_cauldron' : 'interior_hearth_iron_pot',
        isGourmetCampPot: Boolean(spec.isGourmetSafeHouse || spec.hasOutdoorCampPot),
        recipeNameZh:
          spec.id === 'monster_gourmet_safe_camp_lodge'
            ? '深井亚龙熏肉大铁锅浓汤'
            : '地下村落暖胃菌菇炖锅',
      };

      const journalEntry =
        SUBTERRANEAN_HOUSE_LORE_JOURNALS[spec.journalId] ||
        SUBTERRANEAN_HOUSE_LORE_JOURNALS.journal_monster_gourmet_field_notes;

      const isRuinedCamp = Boolean(spec.isRuinedExpeditionCamp);
      if (isRuinedCamp) {
        campPotAnchor.kind = 'cold_abandoned_ash_firepit';
        campPotAnchor.isGourmetCampPot = false;
        campPotAnchor.isColdRuinedPot = true;
        campPotAnchor.recipeNameZh = '荒废旧营冷灰灶与翻覆锈蚀矿车';
      }

      lightAnchors.push({
        kind: isRuinedCamp
          ? 'ruined_expedition_moss_glint'
          : spec.isGourmetSafeHouse
            ? 'gourmet_camp_bonfire_pot'
            : 'subterranean_cottage_hearth',
        roomId: houseId,
        alwaysLit: true,
        colorHex: isRuinedCamp ? 0x38bdf8 : spec.id === 'sunken_canal_bell_chapel' ? 0x5eead4 : 0xffa84c,
        intensity: isRuinedCamp ? 1.25 : spec.isGourmetSafeHouse ? 4.3 : 3.2,
        distance: isRuinedCamp ? 16.0 : 30.0,
        decay: 1.35,
        x: potX,
        y: groundY + 2.2,
        z: potZ,
      });

      subterraneanHouses.push({
        id: houseId,
        archetypeId: spec.id,
        nameZh: spec.nameZh,
        nameEn: spec.nameEn,
        category: spec.category,
        isRuinedExpeditionCamp: isRuinedCamp,
        hasBrokenMinecart: Boolean(spec.hasBrokenMinecart),
        floorNumber,
        stratumId: stratumProfile.id,
        x: Number(site.wx.toFixed(2)),
        y: Number(groundY.toFixed(2)),
        z: Number(site.wz.toFixed(2)),
        minX: aabb.minX,
        maxX: aabb.maxX,
        minZ: aabb.minZ,
        maxZ: aabb.maxZ,
        halfW: Number(((aabb.maxX - aabb.minX) * 0.5).toFixed(2)),
        halfD: Number(((aabb.maxZ - aabb.minZ) * 0.5).toFixed(2)),
        worldPos: { x: Number(site.wx.toFixed(2)), y: Number(groundY.toFixed(2)), z: Number(site.wz.toFixed(2)) },
        localPos: {
          x: Number((site.wx - origin.x).toFixed(2)),
          y: Number((groundY - origin.y).toFixed(2)),
          z: Number((site.wz - origin.z).toFixed(2)),
        },
        yaw: Number(site.yaw.toFixed(4)),
        localMinY,
        plinthDepthM: spec.plinthDepthM,
        footprintM: {
          widthM: spec.widthM,
          depthM: spec.depthM,
          heightM: spec.heightM,
          plinthDepthM: spec.plinthDepthM,
        },
        aabb,
        doorThresholdPos: { x: doorX, y: Number(doorY.toFixed(2)), z: doorZ },
        journalId: journalEntry.id,
        journalEntry,
        hasCookingPot: !isRuinedCamp,
        campPotAnchor,
        cameraVantage: null,
        signatureFeaturesZh: spec.signatureFeaturesZh,
        mesh,
      });
    }

    // Connect subterranean cottages across opposite banks of the underground stream with dedicated
    // Micro-Voxel Arched Stone Bridges (微体素拱形小石桥) & Bioluminescent Wayfinder Crystals (荧光路标晶石)!
    const subterraneanBridges = (terrainReliefResult.bridges || []).map((b, idx) => ({
      id: `sub_bridge_f${floorNumber}_${idx + 1}`,
      style: b.style,
      wx: Number(b.wx.toFixed(2)),
      wy: Number((origin.y + b.deckLocalY).toFixed(2)),
      wz: Number(b.wz.toFixed(2)),
      spanM: Number((b.halfSpanX * 2).toFixed(2)),
      widthM: Number((b.halfWidthZ * 2).toFixed(2)),
    }));
    const subterraneanWayfinderCrystals = [];
    const evalStreamLX = terrainReliefResult.evalStreamCenterLX;
    const evalWaterLY = terrainReliefResult.evalStreamWaterLocalY;
    const streamHalfW = stratumProfile.streamHalfWidthM || 2.8;

    const isInsideAnyRoom2D = (px, pz, pad = 2.0) => {
      for (const r of rooms) {
        if (px >= r.minX - pad && px <= r.maxX + pad && pz >= r.minZ - pad && pz <= r.maxZ + pad) {
          return true;
        }
      }
      return false;
    };

    if (typeof evalStreamLX === 'function' && subterraneanHouses.length >= 2) {
      const primaryCamp = subterraneanHouses[0];
      for (let i = 1; i < subterraneanHouses.length; i++) {
        const otherH = subterraneanHouses[i];
        const lxA = primaryCamp.worldPos.x - origin.x;
        const lzA = primaryCamp.worldPos.z - origin.z;
        const lxB = otherH.worldPos.x - origin.x;
        const lzB = otherH.worldPos.z - origin.z;
        const sideA = lxA - evalStreamLX(lzA);
        const sideB = lxB - evalStreamLX(lzB);
        if (sideA * sideB < 0) {
          const midLZ = (lzA + lzB) * 0.5;
          const streamCenterLX = evalStreamLX(midLZ);
          const brWX = origin.x + streamCenterLX;
          const brWZ = origin.z + midLZ;
          const nearExistingBridge = subterraneanBridges.some(
            (b) => Math.hypot(b.wx - brWX, b.wz - brWZ) < 13.5
          );
          if (!nearExistingBridge && !isPointInsideAnyHouseOrBlock(brWX, brWZ, subterraneanHouses, 2.2) && !isInsideAnyRoom2D(brWX, brWZ, 3.2)) {
            const waterLocalY = typeof evalWaterLY === 'function' ? evalWaterLY(midLZ) : -1.25;
            const deckY = Number((origin.y + snapQuarterVoxelM(waterLocalY + 1.25)).toFixed(2));
            const halfSpanX = streamHalfW + 2.4;
            const halfWidthZ = 1.85;
            const archBridgeMesh = buildSubterraneanStreamBridge3D('stone_arch_bridge', halfSpanX * 2, halfWidthZ * 2, mats);
            archBridgeMesh.position.set(brWX, deckY - 0.25, brWZ);
            subterraneanVillageGroup.add(archBridgeMesh);

            const bridgeId = `sub_village_arch_bridge_f${floorNumber}_${subterraneanBridges.length + 1}`;
            subterraneanBridges.push({
              id: bridgeId,
              style: 'stone_arch_bridge',
              connectsHouseIds: [primaryCamp.id, otherH.id],
              wx: Number(brWX.toFixed(2)),
              wy: deckY,
              wz: Number(brWZ.toFixed(2)),
              spanM: Number((halfSpanX * 2).toFixed(2)),
              widthM: Number((halfWidthZ * 2).toFixed(2)),
            });
            walkableSlabs.push({
              kind: 'subterranean_stream_bridge',
              bridgeId,
              blocksHostiles: false,
              minX: brWX - halfSpanX,
              maxX: brWX + halfSpanX,
              minZ: brWZ - halfWidthZ,
              maxZ: brWZ + halfWidthZ,
              y: deckY,
            });
          }
        }
      }
    }

    // Place Bioluminescent Wayfinder Crystal Cairns (荧光路标晶石) beside bridge approaches & village house trails!
    const tryPlaceWayfinderCrystal = (wx, wz, tag) => {
      if (isInsideAnyRoom2D(wx, wz, 2.0)) return;
      if (isPointInsideAnyHouseOrBlock(wx, wz, subterraneanHouses, 1.4)) return;
      if (typeof evalStreamLX === 'function') {
        const sCenter = origin.x + evalStreamLX(wz - origin.z);
        if (Math.abs(wx - sCenter) < streamHalfW + 0.9) return;
      }
      if (subterraneanWayfinderCrystals.some((c) => Math.hypot(c.wx - wx, c.wz - wz) < 5.2)) return;

      const wy = sampler(wx, wz);
      const vIdx = subterraneanWayfinderCrystals.length;
      const postMesh = buildSubterraneanWayfinderCrystalPost3D(vIdx, mats);
      const primaryTarget = subterraneanHouses[0]?.worldPos || origin;
      postMesh.position.set(wx, wy, wz);
      postMesh.rotation.y = Math.atan2(primaryTarget.x - wx, primaryTarget.z - wz);
      subterraneanVillageGroup.add(postMesh);

      subterraneanWayfinderCrystals.push({
        id: `sub_wayfinder_crystal_f${floorNumber}_${vIdx + 1}`,
        tag,
        wx: Number(wx.toFixed(2)),
        wy: Number(wy.toFixed(2)),
        wz: Number(wz.toFixed(2)),
      });
    };

    for (let b = 0; b < subterraneanBridges.length; b++) {
      const br = subterraneanBridges[b];
      tryPlaceWayfinderCrystal(br.wx - br.spanM * 0.5 - 1.2, br.wz + 1.8, 'bridge_west_head');
      tryPlaceWayfinderCrystal(br.wx + br.spanM * 0.5 + 1.2, br.wz - 1.8, 'bridge_east_head');
    }
    for (let hIdx = 0; hIdx < subterraneanHouses.length; hIdx++) {
      const h = subterraneanHouses[hIdx];
      const yaw = h.yaw || 0;
      const sideX = h.doorThresholdPos.x + Math.cos(yaw) * 3.1 + Math.sin(yaw) * 1.4;
      const sideZ = h.doorThresholdPos.z - Math.sin(yaw) * 3.1 + Math.cos(yaw) * 1.4;
      tryPlaceWayfinderCrystal(sideX, sideZ, `house_threshold_${h.archetypeId}`);
    }

    // Preliminary fallback cameraVantage (immediately upgraded by computeClearSubterraneanShowcaseVantage in generateFloor!)
    for (const h of subterraneanHouses) {
      const spec = resolveSubterraneanHouseArchetype(h.archetypeId);
      const baseV = spec.cameraLocalVantage;
      const rot = rotateLocalOffset({ x: baseV.x, y: baseV.y, z: baseV.z }, h.yaw);
      const cx = h.worldPos.x + rot.dx;
      const cz = h.worldPos.z + rot.dz;
      const cy = Math.max(h.worldPos.y + baseV.y, sampler(cx, cz) + 3.2);
      h.cameraVantage = {
        position: { x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)), z: Number(cz.toFixed(2)) },
        lookAt: {
          x: h.worldPos.x,
          y: Number((h.worldPos.y + (baseV.lookY || 2.0)).toFixed(2)),
          z: h.worldPos.z,
        },
        fov: baseV.fov || 46,
        labelZh: `F${floorNumber} ${stratumProfile.nameZh} - ${h.nameZh}`,
      };
    }

    const houseInteractiveAnchors = [];
    for (const h of subterraneanHouses) {
      if (h.isRuinedExpeditionCamp) {
        houseInteractiveAnchors.push({
          anchorId: `${h.id}_ruin_salvage`,
          floorNumber,
          interactionType: 'expedition_ruin_salvage',
          category: 'expedition_ruin',
          factionId: null,
          factionNameZh: '无主前代探险队遗迹',
          houseId: h.id,
          archetypeId: h.archetypeId,
          titleZh: `${h.nameZh}残骸搜寻`,
          promptZh: `搜寻${h.nameZh}与侧翻生锈矿车斗，回收废铁铆钉与《${h.journalEntry?.titleZh || '勘探残页'}》`,
          x: h.doorThresholdPos.x,
          y: h.doorThresholdPos.y,
          z: h.doorThresholdPos.z,
          worldPos: { ...h.doorThresholdPos },
          interactRadiusM: 4.2,
          hasBrokenMinecart: Boolean(h.hasBrokenMinecart),
          journalId: h.journalId,
        });
      } else {
        houseInteractiveAnchors.push({
          anchorId: `${h.id}_cooking_cauldron`,
          floorNumber,
          interactionType: 'iron_pot_hearth_cooking',
          category: 'safe_camp_cauldron',
          factionId: null,
          factionNameZh: '迷宫猎人安全营火',
          houseId: h.id,
          archetypeId: h.archetypeId,
          titleZh: `${h.nameZh}铸铁汤锅料理`,
          promptZh: `在${h.nameZh}点燃营火炖煮《${h.campPotAnchor.recipeNameZh}》恢复小队生命与饱食度`,
          x: h.campPotAnchor.x,
          y: h.campPotAnchor.y,
          z: h.campPotAnchor.z,
          worldPos: { x: h.campPotAnchor.x, y: h.campPotAnchor.y, z: h.campPotAnchor.z },
          interactRadiusM: 4.0,
          recipeNameZh: h.campPotAnchor.recipeNameZh,
        });
        if (h.archetypeId === 'dwarven_geothermal_smithy_cabin') {
          houseInteractiveAnchors.push({
            anchorId: `${h.id}_geothermal_anvil`,
            floorNumber,
            interactionType: 'dwarven_furnace_repair',
            category: 'safe_camp_smithy',
            factionId: SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS,
            factionNameZh: SUBTERRANEAN_FACTIONS[SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS]?.nameZh || '灰须深井矮人矿业行会',
            houseId: h.id,
            archetypeId: h.archetypeId,
            titleZh: '矮人地热铁砧修械台',
            promptZh: '借用地热余温锻炉与黑铁双角砧当面修补兵甲耐久',
            x: h.doorThresholdPos.x,
            y: h.doorThresholdPos.y,
            z: h.doorThresholdPos.z,
            worldPos: { ...h.doorThresholdPos },
            interactRadiusM: SUBTERRANEAN_SPARSE_DENSITY_SPEC.furnaceSmithMaxInteractDistM,
          });
        }
      }
    }

    void corridors;
    return {
      subterraneanVillageGroup,
      subterraneanHouses,
      subterraneanBridges,
      subterraneanWayfinderCrystals,
      houseInteractiveAnchors,
    };
  }

  _planSubterraneanFactionEnclaves({
    rooms,
    corridors,
    secretVaultPlan,
    plannedHouseSites,
    origin,
    floorNumber,
    stratumProfile,
    rng,
  }) {
    const stratumKey = ((Math.max(1, floorNumber) - 1) % 6) + 1;
    const curatedPlaceIds =
      SUBTERRANEAN_FLOOR_ENCLAVE_LAYOUT_BY_STRATUM[stratumKey] ||
      SUBTERRANEAN_FLOOR_ENCLAVE_LAYOUT_BY_STRATUM[1];

    const regularRooms = rooms.filter((r) => r.type !== LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE);
    const bossRm = rooms.find((r) => r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE) || null;
    let regMinX = origin.x - 60;
    let regMaxX = origin.x + 60;
    let regMinZ = origin.z - 60;
    let regMaxZ = origin.z + 60;
    if (regularRooms.length > 0) {
      regMinX = Math.min(...regularRooms.map((r) => r.minX));
      regMaxX = Math.max(...regularRooms.map((r) => r.maxX));
      regMinZ = Math.min(...regularRooms.map((r) => r.minZ));
      regMaxZ = Math.max(...regularRooms.map((r) => r.maxZ));
    }
    const centerRefX = (regMinX + regMaxX) * 0.5;
    const centerRefZ = (regMinZ + regMaxZ) * 0.5 + 14.0;

    const boxesOverlap2D = (aMinX, aMaxX, aMinZ, aMaxZ, bMinX, bMaxX, bMinZ, bMaxZ, pad = 0) =>
      aMaxX + pad > bMinX && aMinX - pad < bMaxX && aMaxZ + pad > bMinZ && aMinZ - pad < bMaxZ;

    const plannedEnclaves = [];
    const isEnclaveBoxClear = (minX, maxX, minZ, maxZ) => {
      for (const r of rooms) {
        const pad = r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE ? 12.0 : 8.5;
        if (boxesOverlap2D(minX, maxX, minZ, maxZ, r.minX, r.maxX, r.minZ, r.maxZ, pad)) {
          return false;
        }
      }
      for (const cor of corridors) {
        for (const s of cor.segments || []) {
          if (boxesOverlap2D(minX, maxX, minZ, maxZ, s.minX, s.maxX, s.minZ, s.maxZ, 6.5)) {
            return false;
          }
        }
      }
      if (
        secretVaultPlan &&
        boxesOverlap2D(
          minX,
          maxX,
          minZ,
          maxZ,
          secretVaultPlan.vaultMinX,
          secretVaultPlan.vaultMaxX,
          secretVaultPlan.vaultMinZ,
          secretVaultPlan.vaultMaxZ,
          7.0
        )
      ) {
        return false;
      }
      for (const h of plannedHouseSites || []) {
        if (boxesOverlap2D(minX, maxX, minZ, maxZ, h.aabbMinX, h.aabbMaxX, h.aabbMinZ, h.aabbMaxZ, 22.0)) {
          return false;
        }
      }
      for (const e of plannedEnclaves) {
        // Keep sparse subterranean enclaves widely separated across open cavern wilderness!
        if (boxesOverlap2D(minX, maxX, minZ, maxZ, e.aabbMinX, e.aabbMaxX, e.aabbMinZ, e.aabbMaxZ, 48.0)) {
          return false;
        }
      }
      return true;
    };

    for (let idx = 0; idx < curatedPlaceIds.length; idx++) {
      const placeId = curatedPlaceIds[idx];
      const placeArch = SUBTERRANEAN_PLACES_CATALOG[placeId];
      if (!placeArch) continue;
      const fp = SUBTERRANEAN_PLACE_FOOTPRINT_OVERRIDES_M[placeId] || { widthM: 8.6, depthM: 7.8, heightM: 5.8 };

      let chosen = null;
      const baseAngle = (idx / Math.max(1, curatedPlaceIds.length)) * Math.PI * 2 + 0.42;
      for (let ring = 0; ring < 18 && !chosen; ring++) {
        const rad = 82.0 + ring * 11.5;
        const samples = 24;
        for (let s = 0; s < samples; s++) {
          const ang = baseAngle + (s / samples) * Math.PI * 2 + rng.range(-0.06, 0.06);
          const wx = snapQuarterVoxelM(centerRefX + Math.cos(ang) * rad);
          const wz = snapQuarterVoxelM(centerRefZ + Math.sin(ang) * rad);
          if (bossRm && wz < bossRm.maxZ + 10.0) continue;
          if (
            wx < origin.x - 190 ||
            wx > origin.x + 190 ||
            wz < origin.z - 165 ||
            wz > origin.z + 205
          ) {
            continue;
          }

          // Orient front (+Z rotated by yaw) inward toward cavern stream valley / trail
          const inDx = centerRefX - wx;
          const inDz = centerRefZ - wz;
          let yawStep = 0;
          if (Math.abs(inDx) > Math.abs(inDz)) {
            yawStep = inDx >= 0 ? 1 : 3;
          } else {
            yawStep = inDz >= 0 ? 0 : 2;
          }
          const yaw = yawStep * (Math.PI * 0.5);
          const swapAxes = (yawStep & 1) === 1;
          const halfW = (swapAxes ? fp.depthM : fp.widthM) * 0.5;
          const halfD = (swapAxes ? fp.widthM : fp.depthM) * 0.5;
          const minX = wx - halfW;
          const maxX = wx + halfW;
          const minZ = wz - halfD;
          const maxZ = wz + halfD;
          if (!isEnclaveBoxClear(minX, maxX, minZ, maxZ)) continue;

          const baseLocalY = snapQuarterVoxelM(
            placeArch.requiresRiverbank
              ? -1.15
              : Math.max(-1.75, Math.min(2.25, Math.sin(wx * 0.025 + wz * 0.021) * 1.35))
          );

          let nearestRm = regularRooms[0] || rooms[0] || { id: 'room_1', centerX: origin.x, centerZ: origin.z, elevationOffsetM: 0 };
          let bestRmDist = Infinity;
          for (const r of regularRooms) {
            const d = Math.hypot(wx - r.centerX, wz - r.centerZ);
            if (d < bestRmDist) {
              bestRmDist = d;
              nearestRm = r;
            }
          }

          chosen = {
            placeId,
            placeArch,
            factionId: placeArch.factionId,
            footprintM: fp,
            wx,
            wz,
            lx: wx - origin.x,
            lz: wz - origin.z,
            yaw,
            halfW,
            halfD,
            aabbMinX: minX,
            aabbMaxX: maxX,
            aabbMinZ: minZ,
            aabbMaxZ: maxZ,
            baseLocalY,
            flatRadiusM: Math.max(halfW, halfD) + 2.2,
            nearestRoomId: nearestRm.id,
            nearestRoomCenter: {
              x: nearestRm.centerX,
              y: origin.y + (nearestRm.elevationOffsetM || 0),
              z: nearestRm.centerZ,
            },
          };
          break;
        }
      }

      if (chosen) {
        plannedEnclaves.push(chosen);
      }
    }

    return plannedEnclaves;
  }

  _buildSubterraneanFactionEnclaves3D({
    plannedEnclaveSites,
    terrainReliefResult,
    origin,
    floorNumber,
    stratumProfile,
    mats,
    walkableSlabs,
    blockingRects,
    lightAnchors,
    rng,
  }) {
    const subterraneanFactionEnclavesGroup = new THREE.Group();
    subterraneanFactionEnclavesGroup.name = `SubterraneanFactionEnclaves_F${floorNumber}_${stratumProfile.id}`;
    const subterraneanFactionEnclaves = [];
    const enclaveInteractiveAnchors = [];
    const subterraneanWaystoneCairns = [];
    const sampler = terrainReliefResult.terrainHeightSampler;

    const rotateOffset = (off, yaw) => {
      const ox = Number(off?.x) || 0;
      const oy = Number(off?.y) || 0;
      const oz = Number(off?.z) || 0;
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      return {
        dx: ox * c + oz * s,
        dy: oy,
        dz: -ox * s + oz * c,
      };
    };

    const factionBeaconHexById = {
      [SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS]: 0xf97316,
      [SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE]: 0x2dd4bf,
      [SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR]: 0xfbbf24,
      [SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS]: 0xfde68a,
    };

    const faunaKeys = Object.keys(SUBTERRANEAN_SPARSE_FAUNA_CATALOG || {});

    for (let i = 0; i < (plannedEnclaveSites || []).length; i++) {
      const site = plannedEnclaveSites[i];
      const arch = site.placeArch;
      const factionSpec = SUBTERRANEAN_FACTIONS[site.factionId] || null;
      const groundY = sampler(site.wx, site.wz);
      const enclaveId = `sub_enclave_f${floorNumber}_${i + 1}_${arch.id}`;

      const enclaveContainer = new THREE.Group();
      enclaveContainer.name = enclaveId;
      enclaveContainer.position.set(site.wx, groundY, site.wz);
      enclaveContainer.rotation.y = site.yaw;

      // 1) -2.72m anti-floating stepped masonry plinth skirt sunk solidly into subterranean strata
      const plinthMesh = buildSubterraneanEnclavePlinth3D(
        site.footprintM.widthM,
        site.footprintM.depthM,
        site.factionId,
        mats
      );
      enclaveContainer.add(plinthMesh);

      // 2) Greedy micro-voxel 3D enclave architecture from SubterraneanWorldAndFactions3D
      const placeMesh = arch.buildPlace3DGroup({
        voxelSizeM: 0.16,
        seed: `${rng.seedString}::${enclaveId}`,
      });
      enclaveContainer.add(placeMesh);

      // 3) Standing faction patrol / merchant actor beside front threshold
      const mOff = arch.merchantSpec?.localOffset || { x: 0.0, y: 0.0, z: 2.8 };
      const routineId =
        site.factionId === SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS
          ? 'dwarven_minecart_patrol_convoy'
          : 'lantern_scavenger_lone_drifter';
      const actorMesh = buildSubterraneanPatrolActor3D(routineId, { voxelSizeM: 0.052 });
      actorMesh.position.set(mOff.x, 0.02, mOff.z + 0.55);
      enclaveContainer.add(actorMesh);

      markNonTerrainPropHierarchy(enclaveContainer, false);
      enclaveContainer.userData.enclaveId = enclaveId;
      enclaveContainer.userData.placeId = arch.id;
      enclaveContainer.userData.factionId = site.factionId;
      enclaveContainer.userData.localMinY = -SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M;
      enclaveContainer.userData.plinthDepthM = SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M;
      enclaveContainer.userData.isRentableShopAnchor = Boolean(arch.isRentableShopAnchor);
      subterraneanFactionEnclavesGroup.add(enclaveContainer);

      const localMinY = -SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M; // -2.72m
      const aabb = {
        minX: Number(site.aabbMinX.toFixed(2)),
        maxX: Number(site.aabbMaxX.toFixed(2)),
        minY: Number((groundY + localMinY).toFixed(2)),
        maxY: Number((groundY + site.footprintM.heightM).toFixed(2)),
        minZ: Number(site.aabbMinZ.toFixed(2)),
        maxZ: Number(site.aabbMaxZ.toFixed(2)),
      };

      blockingRects.push({
        id: `${enclaveId}_aabb`,
        kind: 'subterranean_faction_enclave',
        enclaveId,
        placeId: arch.id,
        factionId: site.factionId,
        active: true,
        minX: aabb.minX + 0.2,
        maxX: aabb.maxX - 0.2,
        minZ: aabb.minZ + 0.2,
        maxZ: aabb.maxZ - 0.2,
        minY: aabb.minY,
        maxY: aabb.maxY,
      });

      walkableSlabs.push({
        kind: 'subterranean_enclave_terrace',
        enclaveId,
        blocksHostiles: true,
        minX: aabb.minX - 2.8,
        maxX: aabb.maxX + 2.8,
        minZ: aabb.minZ - 2.8,
        maxZ: aabb.maxZ + 2.8,
        y: groundY,
      });

      // Sparse bioluminescent waystone cairn trail linking enclave toward nearest labyrinth chamber
      if (site.nearestRoomCenter) {
        const dx = site.nearestRoomCenter.x - site.wx;
        const dz = site.nearestRoomCenter.z - site.wz;
        const dist = Math.hypot(dx, dz);
        const cairnSteps = Math.max(1, Math.min(3, Math.floor(dist / 36.0)));
        for (let st = 1; st <= cairnSteps; st++) {
          const t = st / (cairnSteps + 1);
          const cx = Number((site.wx + dx * t).toFixed(2));
          const cz = Number((site.wz + dz * t).toFixed(2));
          const cy = sampler(cx, cz);
          const cairnMesh = buildBioluminescentWaystoneCairn3D({ voxelSizeM: 0.12 });
          cairnMesh.position.set(cx, cy, cz);
          markNonTerrainPropHierarchy(cairnMesh, true);
          subterraneanFactionEnclavesGroup.add(cairnMesh);
          subterraneanWaystoneCairns.push({
            id: `sub_enclave_waystone_f${floorNumber}_${i + 1}_${st}`,
            enclaveId,
            wx: cx,
            wy: Number(cy.toFixed(2)),
            wz: cz,
          });
        }
      }

      // Mount 1 passive native subterranean creature near outer moss/river perimeter of enclave
      if (faunaKeys.length > 0) {
        const speciesId = faunaKeys[(floorNumber + i) % faunaKeys.length];
        const fx = Number((site.wx + Math.cos(site.yaw + 1.1) * (site.halfW + 3.4)).toFixed(2));
        const fz = Number((site.wz + Math.sin(site.yaw + 1.1) * (site.halfD + 3.4)).toFixed(2));
        const fy = sampler(fx, fz);
        const faunaMesh = buildSubterraneanNativeFauna3D(speciesId);
        faunaMesh.position.set(fx, fy, fz);
        faunaMesh.rotation.y = site.yaw + 0.8;
        markNonTerrainPropHierarchy(faunaMesh, true);
        subterraneanFactionEnclavesGroup.add(faunaMesh);
      }

      const rotM = rotateOffset(mOff, site.yaw);
      const anchorX = Number((site.wx + rotM.dx).toFixed(2));
      const anchorZ = Number((site.wz + rotM.dz).toFixed(2));
      const anchorY = sampler(anchorX, anchorZ);

      lightAnchors.push({
        kind: `subterranean_enclave_${site.factionId}`,
        roomId: enclaveId,
        alwaysLit: true,
        colorHex: factionBeaconHexById[site.factionId] || 0xfbbf24,
        intensity: 3.4,
        distance: 28.0,
        decay: 1.35,
        x: anchorX,
        y: anchorY + 2.6,
        z: anchorZ,
      });

      let interactionType = 'dark_river_bazaar_trade';
      let interactRadiusM = 4.2;
      let promptZh = `与${arch.merchantSpec?.nameZh || arch.nameZh}交互`;
      if (site.factionId === SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS) {
        interactionType = 'dwarven_furnace_repair';
        interactRadiusM = arch.requiresDirectArtisanProximity
          ? SUBTERRANEAN_SPARSE_DENSITY_SPEC.furnaceSmithMaxInteractDistM
          : 4.0;
        promptZh = `向${arch.merchantSpec?.nameZh || '灰须矮人炉匠'}当面修补兵甲耐久或以原矿换取开山炸药与照明弹`;
      } else if (site.factionId === SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE) {
        interactionType = 'myconid_spore_barter';
        interactRadiusM = 4.2;
        promptZh = `与${arch.merchantSpec?.nameZh || '荧光蕈人长者'}通过孢光共鸣以物易物换取夜视菌粉与百毒清解膏`;
      } else if (arch.isRentableShopAnchor || arch.id === 'rentable_dark_river_supply_shop') {
        interactionType = 'dark_river_shop_rental';
        interactRadiusM = 4.5;
        promptZh = `查看悬挂的暗河补给铺招租木牌，向${arch.merchantSpec?.nameZh || '渡口管事老巴纳比'}签约承租地下商铺摊位`;
      } else if (site.factionId === SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR) {
        interactionType = 'dark_river_bazaar_trade';
        interactRadiusM = 4.4;
        promptZh = `在${arch.nameZh}与${arch.merchantSpec?.nameZh || '提灯黑市行商'}交易深渊奇珍与暗河盲鱼补给`;
      } else if (site.factionId === SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS) {
        interactionType = 'sunken_warden_lore_exchange';
        interactRadiusM = 4.2;
        promptZh = `向${arch.merchantSpec?.nameZh || '沉没王朝守墓遗老'}呈验古朝拓片、破译封印碑文并换取星轨秘典`;
      }

      const primaryAnchor = {
        anchorId: `${enclaveId}_primary_anchor`,
        floorNumber,
        interactionType,
        category: 'faction_enclave',
        factionId: site.factionId,
        factionNameZh: factionSpec?.nameZh || site.factionId,
        enclaveId,
        placeId: arch.id,
        placeNameZh: arch.nameZh,
        npcId: arch.merchantSpec?.npcId || null,
        npcNameZh: arch.merchantSpec?.nameZh || null,
        npcRoleZh: arch.merchantSpec?.roleZh || null,
        titleZh: `${arch.nameZh} - ${arch.merchantSpec?.nameZh || '据点交互'}`,
        promptZh,
        x: anchorX,
        y: Number(anchorY.toFixed(2)),
        z: anchorZ,
        worldPos: { x: anchorX, y: Number(anchorY.toFixed(2)), z: anchorZ },
        interactRadiusM,
        isRentableShopAnchor: Boolean(arch.isRentableShopAnchor),
        signboardTitleZh: arch.isRentableShopAnchor ? '暗河渡口吉铺招租' : null,
        rentalTerms: arch.isRentableShopAnchor
          ? { dailyRentGold: 45, depositGold: 160, shelfSlots: 6, currency: 'gold_or_glow_ore' }
          : null,
        requiresDirectArtisanProximity: Boolean(arch.requiresDirectArtisanProximity),
        barterOnly: Boolean(arch.merchantSpec?.barterOnly),
        minHiddenReverence: arch.merchantSpec?.minHiddenReverence || 0,
      };
      enclaveInteractiveAnchors.push(primaryAnchor);

      // Tripod broth stall in the Dark-River Bazaar also provides a live cast-iron cauldron cooking anchor!
      if (arch.id === 'tripod_cauldron_broth_stall') {
        enclaveInteractiveAnchors.push({
          anchorId: `${enclaveId}_broth_cauldron`,
          floorNumber,
          interactionType: 'iron_pot_hearth_cooking',
          category: 'faction_enclave_cauldron',
          factionId: site.factionId,
          factionNameZh: factionSpec?.nameZh || '提灯流亡者暗河黑市',
          enclaveId,
          placeId: arch.id,
          placeNameZh: arch.nameZh,
          titleZh: '拾荒猎人三脚铁锅盲鱼热汤灶',
          promptZh: '借用煮汤婆玛塔的黑铁三脚吊锅烹煮暗河盲鱼菌菇浓汤',
          x: Number(site.wx.toFixed(2)),
          y: Number(groundY.toFixed(2)),
          z: Number(site.wz.toFixed(2)),
          worldPos: { x: Number(site.wx.toFixed(2)), y: Number(groundY.toFixed(2)), z: Number(site.wz.toFixed(2)) },
          interactRadiusM: 4.0,
          recipeNameZh: '暗河盲鱼紫伞菌驱寒热汤',
        });
      }

      subterraneanFactionEnclaves.push({
        id: enclaveId,
        placeId: arch.id,
        archetypeId: arch.id,
        nameZh: arch.nameZh,
        nameEn: arch.nameEn,
        factionId: site.factionId,
        factionNameZh: factionSpec?.nameZh || site.factionId,
        floorNumber,
        stratumId: stratumProfile.id,
        x: Number(site.wx.toFixed(2)),
        y: Number(groundY.toFixed(2)),
        z: Number(site.wz.toFixed(2)),
        minX: aabb.minX,
        maxX: aabb.maxX,
        minZ: aabb.minZ,
        maxZ: aabb.maxZ,
        halfW: Number(site.halfW.toFixed(2)),
        halfD: Number(site.halfD.toFixed(2)),
        worldPos: { x: Number(site.wx.toFixed(2)), y: Number(groundY.toFixed(2)), z: Number(site.wz.toFixed(2)) },
        yaw: Number(site.yaw.toFixed(4)),
        localMinY,
        plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
        footprintM: {
          widthM: site.footprintM.widthM,
          depthM: site.footprintM.depthM,
          heightM: site.footprintM.heightM,
          plinthDepthM: SUBTERRANEAN_HOUSE_PLINTH_DEPTH_M,
        },
        aabb,
        isRentableShopAnchor: Boolean(arch.isRentableShopAnchor),
        hasDarkRiverFerryAnchor: Boolean(arch.hasDarkRiverFerryAnchor),
        requiresDirectArtisanProximity: Boolean(arch.requiresDirectArtisanProximity),
        isProtectedMyconidDwelling: Boolean(arch.isProtectedMyconidDwelling),
        requiresHiddenReverenceGate: Boolean(arch.requiresHiddenReverenceGate),
        salvagedMaterialsZh: arch.salvagedMaterialsZh,
        merchantSpec: arch.merchantSpec ? { ...arch.merchantSpec } : null,
        interactiveAnchor: primaryAnchor,
        mesh: enclaveContainer,
      });
    }

    // Spawn sparse mineable Veinsilver & Fluorite ore veins & wayfinding glow-beetles crawling toward nearest safe enclave
    const subterraneanMineableOreVeins = [];
    const subterraneanGuideGlowBeetles = [];
    const bounds = terrainReliefResult.bounds;

    for (let i = 0; i < (plannedEnclaveSites || []).length; i++) {
      const site = plannedEnclaveSites[i];
      const encRecord = subterraneanFactionEnclaves[i];
      if (!site || !encRecord) continue;

      // 1) Sparse mineable Veinsilver / Fluorite vein outcrop in open cavern wilderness ~18m off enclave trail
      const oreType = (floorNumber + i) % 2 === 0 ? 'mithril_vein' : 'fluorite_vein';
      const oreSpec = SUBTERRANEAN_MINEABLE_ORE_CATALOG[oreType] || SUBTERRANEAN_MINEABLE_ORE_CATALOG.mithril_vein;
      const oreAng = site.yaw + (i % 2 === 0 ? 1.85 : -1.85);
      const ox = Math.max(bounds.minX + 12, Math.min(bounds.maxX - 12, Number((site.wx + Math.cos(oreAng) * (site.halfW + 14.5)).toFixed(2))));
      const oz = Math.max(bounds.minZ + 12, Math.min(bounds.maxZ - 12, Number((site.wz + Math.sin(oreAng) * (site.halfD + 14.5)).toFixed(2))));
      const oy = sampler(ox, oz);
      const oreMesh = buildSubterraneanMineableOreVein3D(oreType, { voxelSizeM: 0.14 });
      oreMesh.position.set(ox, oy, oz);
      oreMesh.rotation.y = (i * 1.17) % (Math.PI * 2);
      markNonTerrainPropHierarchy(oreMesh, true);
      subterraneanFactionEnclavesGroup.add(oreMesh);

      const veinId = `sub_mineable_vein_f${floorNumber}_${i + 1}_${oreType}`;
      const veinAnchor = {
        anchorId: `${veinId}_anchor`,
        floorNumber,
        interactionType: 'subterranean_mineable_ore_vein',
        category: 'mineable_ore_vein',
        oreType,
        yieldItemId: oreSpec.yieldItemId,
        titleZh: oreSpec.nameZh,
        promptZh: `挥镐开采裸露的${oreSpec.nameZh}`,
        x: ox,
        y: Number(oy.toFixed(2)),
        z: oz,
        worldPos: { x: ox, y: Number(oy.toFixed(2)), z: oz },
        interactRadiusM: 3.4,
      };
      enclaveInteractiveAnchors.push(veinAnchor);
      subterraneanMineableOreVeins.push({
        id: veinId,
        oreType,
        nameZh: oreSpec.nameZh,
        yieldItemId: oreSpec.yieldItemId,
        wx: ox,
        wy: Number(oy.toFixed(2)),
        wz: oz,
        mesh: oreMesh,
      });

      // 2) Wayfinding Glow-Firefly Beetle (微光萤甲虫) crawling steadily along the trail toward this safe enclave!
      if (site.nearestRoomCenter) {
        const bx = Number((site.nearestRoomCenter.x * 0.62 + site.wx * 0.38).toFixed(2));
        const bz = Number((site.nearestRoomCenter.z * 0.62 + site.wz * 0.38).toFixed(2));
        const by = sampler(bx, bz);
        const toSafeX = site.wx - bx;
        const toSafeZ = site.wz - bz;
        const toLen = Math.max(1e-4, Math.hypot(toSafeX, toSafeZ));
        const guideYaw = Number(Math.atan2(toSafeX, toSafeZ).toFixed(4));
        const beetleMesh = buildSubterraneanNativeFauna3D('wayfinding_glow_firefly_beetle', { voxelSizeM: 0.045 });
        beetleMesh.position.set(bx, by + 0.02, bz);
        beetleMesh.rotation.y = guideYaw;
        markNonTerrainPropHierarchy(beetleMesh, true);
        subterraneanFactionEnclavesGroup.add(beetleMesh);

        subterraneanGuideGlowBeetles.push({
          id: `sub_guide_beetle_f${floorNumber}_${i + 1}`,
          speciesId: 'wayfinding_glow_firefly_beetle',
          nameZh: '微光萤甲虫',
          wx: bx,
          wy: Number(by.toFixed(2)),
          wz: bz,
          startX: bx,
          startZ: bz,
          targetSafeEnclaveId: encRecord.id,
          targetSafeEnclaveNameZh: encRecord.nameZh,
          targetX: Number(site.wx.toFixed(2)),
          targetZ: Number(site.wz.toFixed(2)),
          guideDirX: Number((toSafeX / toLen).toFixed(4)),
          guideDirZ: Number((toSafeZ / toLen).toFixed(4)),
          yaw: guideYaw,
          crawlSpeedMps: 0.54,
          mesh: beetleMesh,
        });
      }

      // Secondary faction atmospheric accent light (cold spring / water reflection / geothermal coal brazier / star stele)
      const atmoProf = SUBTERRANEAN_FACTION_ATMOSPHERE_PROFILES[site.factionId];
      if (atmoProf) {
        lightAnchors.push({
          kind: `subterranean_atmo_${atmoProf.moodId}`,
          roomId: encRecord.id,
          alwaysLit: true,
          colorHex: atmoProf.secondaryGlowHex,
          intensity: 2.35,
          distance: 20.0,
          decay: 1.4,
          x: Number((site.wx + Math.sin(site.yaw) * 3.1).toFixed(2)),
          y: Number((encRecord.y + 1.35).toFixed(2)),
          z: Number((site.wz + Math.cos(site.yaw) * 3.1).toFixed(2)),
        });
      }
    }

    subterraneanFactionEnclavesGroup.userData.guideGlowBeetles = subterraneanGuideGlowBeetles;
    subterraneanFactionEnclavesGroup.userData.terrainHeightSampler = sampler;

    void origin;
    return {
      subterraneanFactionEnclavesGroup,
      subterraneanFactionEnclaves,
      enclaveInteractiveAnchors,
      subterraneanWaystoneCairns,
      subterraneanMineableOreVeins,
      subterraneanGuideGlowBeetles,
    };
  }

  _buildDungeonAbyssalBackdrop3D(origin, tierSpec, theme, rooms = [], stratumProfile = null, extraOpts = {}) {
    const group = new THREE.Group();
    group.name = 'DungeonAbyssalBackdrop3D';
    group.position.set(origin.x, origin.y, origin.z);

    const disposableGeos = [];
    const disposableMats = [];

    let maxExtentFromOrigin = Math.max(tierSpec.canvasWidthM, tierSpec.canvasDepthM) * 0.65;
    for (const r of rooms) {
      const rx = Math.max(Math.abs(r.minX - origin.x), Math.abs(r.maxX - origin.x));
      const rz = Math.max(Math.abs(r.minZ - origin.z), Math.abs(r.maxZ - origin.z));
      const d = Math.hypot(rx, rz);
      if (d > maxExtentFromOrigin) maxExtentFromOrigin = d;
    }

    const sIdx = Number(stratumProfile?.stratumIndex) || 0;
    const isGoldenCountry = sIdx === 5 || stratumProfile?.skyVaultStyle === 'golden_country_arcane_sun_dome';
    const zenithColorHex =
      stratumProfile?.palette?.voidVaultHex ||
      (sIdx === 1 ? 0x162428
        : sIdx === 2 ? 0x102834
        : sIdx === 3 ? 0x12262e
        : sIdx === 4 ? 0x241614
        : sIdx === 5 ? 0x4e6d8a
        : sIdx === 6 ? 0x1a1430
        : theme.voidFogHex || DUNGEON_OBSIDIAN_VOID_HEX);
    const horizonMistHex =
      stratumProfile?.palette?.horizonFogHex ||
      (sIdx === 1 ? 0x1a2c30
        : sIdx === 2 ? 0x13303e
        : sIdx === 3 ? 0x162e38
        : sIdx === 4 ? 0x2b1b18
        : sIdx === 5 ? 0x6e7f78
        : sIdx === 6 ? 0x21193b
        : mixHexColor(zenithColorHex, 0x243442, 0.35));
    const upperGlowHex = isGoldenCountry
      ? 0x8bb0c8
      : sIdx === 4
        ? 0x3b221c
        : sIdx === 2
          ? 0x173c4c
          : sIdx === 6
            ? 0x291e4a
            : mixHexColor(zenithColorHex, horizonMistHex, 0.45);
    const nadirColorHex = isGoldenCountry
      ? 0x4b5c48
      : mixHexColor(zenithColorHex, theme.wallCutCap || 0x182026, 0.32);

    let minElevOffsetM = 0;
    for (const r of rooms) {
      if ((r.elevationOffsetM || 0) < minElevOffsetM) minElevOffsetM = r.elevationOffsetM || 0;
    }

    // 1. Subdivided Orthogonal Subterranean Atmospheric Vault Skybox (100% BoxGeometry with smooth horizon-to-zenith vertex colors, 0 black void!)
    const domeRadius = Math.max(460, Math.ceil(maxExtentFromOrigin * 1.65));
    const domeGeo = new THREE.BoxGeometry(domeRadius * 2, domeRadius * 2, domeRadius * 2, 6, 14, 6);
    const posAttr = domeGeo.getAttribute('position');
    const colArr = new Float32Array(posAttr.count * 3);
    const cNadir = new THREE.Color(nadirColorHex);
    const cHorizon = new THREE.Color(horizonMistHex);
    const cUpper = new THREE.Color(upperGlowHex);
    const cZenith = new THREE.Color(zenithColorHex);
    const cSunHalo = new THREE.Color(isGoldenCountry ? 0xdacfa6 : (stratumProfile?.palette?.sunbeamHex || horizonMistHex));
    const cTmp = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const len = Math.max(1e-4, Math.hypot(vx, vy, vz));
      const ny = vy / len;
      if (ny < 0.0) {
        const t = Math.min(1.0, Math.max(0.0, -ny / 0.45));
        cTmp.copy(cHorizon).lerp(cNadir, t);
      } else if (ny < 0.24) {
        const t = ny / 0.24;
        cTmp.copy(cHorizon).lerp(cUpper, t * 0.72);
      } else {
        const t = Math.min(1.0, (ny - 0.24) / 0.72);
        cTmp.copy(cUpper).lerp(cZenith, t);
        if (isGoldenCountry && ny > 0.42) {
          const halo = Math.pow((ny - 0.42) / 0.58, 1.5) * 0.42;
          cTmp.lerp(cSunHalo, halo);
        }
      }
      colArr[i * 3] = cTmp.r;
      colArr[i * 3 + 1] = cTmp.g;
      colArr[i * 3 + 2] = cTmp.b;
    }
    domeGeo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    const domeMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    disposableGeos.push(domeGeo);
    disposableMats.push(domeMat);

    const skyDome = new THREE.Mesh(domeGeo, domeMat);
    skyDome.name = 'DungeonObsidianSkyDome';
    skyDome.renderOrder = -120;
    group.add(skyDome);

    const abyssSpan = domeRadius * 1.85;
    const chasmGeo = new THREE.BoxGeometry(abyssSpan, 0.5, abyssSpan);
    const chasmMat = new THREE.MeshBasicMaterial({
      color: isGoldenCountry ? 0x4b643c : enforceMinSubterraneanRockCieL01(mixHexColor(horizonMistHex, stratumProfile?.palette?.cliffRockB || theme.wallCutCap, 0.42), 0.192),
      depthWrite: true,
    });
    disposableGeos.push(chasmGeo);
    disposableMats.push(chasmMat);

    const chasmFloor = new THREE.Mesh(chasmGeo, chasmMat);
    chasmFloor.name = 'DungeonBasaltAbyssFloor';
    chasmFloor.position.y = Math.min(-10.5, minElevOffsetM - 7.5);
    group.add(chasmFloor);

    // 2. 3D Micro-Voxel Subterranean Horizon Amphitheater Cliffs / F5 Ancient Ramparts + High-Altitude Vault Ribs & Stalactite Crystal Clusters (Y = +22.5m..+43m)
    if (stratumProfile) {
      const mats = getSharedLabyrinthMaterials(extraOpts.mats || null);
      const vaultRng = extraOpts.rng || new DeepwellSeededRNG(`stratum_vault_${sIdx}_${origin.x}_${origin.z}`);
      const vaultArchGroup = this._buildSubterraneanVaultAndHorizonArchitecture3D({
        origin,
        rooms,
        stratumProfile,
        terrainBounds: extraOpts.terrainBounds || null,
        mats,
        rng: vaultRng,
        disposableGeos,
        disposableMats,
      });
      group.add(vaultArchGroup);
    }

    group.userData.domeRadius = domeRadius;
    group.userData.stratumZenithColorHex = zenithColorHex;
    group.userData.stratumHorizonMistHex = horizonMistHex;
    group.userData.disposeBackdrop = () => {
      for (const g of disposableGeos) {
        g?.dispose?.();
      }
      for (const m of disposableMats) {
        m?.dispose?.();
      }
    };

    return markNonTerrainPropHierarchy(group, true);
  }

  _buildSubterraneanVaultAndHorizonArchitecture3D({
    origin,
    rooms = [],
    stratumProfile,
    terrainBounds = null,
    mats,
    rng,
    disposableGeos,
    disposableMats,
  }) {
    const vaultRoot = new THREE.Group();
    vaultRoot.name = `SubterraneanVaultAndHorizon_F${stratumProfile.stratumIndex}_${stratumProfile.id}`;

    const sIdx = Number(stratumProfile.stratumIndex) || 1;
    const isGoldenCountry = sIdx === 5 || stratumProfile.skyVaultStyle === 'golden_country_arcane_sun_dome';
    const pal = stratumProfile.palette || {};

    const rockA = isGoldenCountry ? 0xaba089 : (pal.cliffRockA || 0x42505c);
    const rockB = isGoldenCountry ? 0x8f836c : (pal.cliffRockB || 0x313c47);
    const rockDark = enforceMinSubterraneanRockCieL01(shadeHexColor(rockB, 0.88), 0.192);
    const ledgeTurf = pal.topTurfA || 0x4b783c;
    const crystalPrimary = isGoldenCountry
      ? 0xffe89e
      : sIdx === 4
        ? 0xf97316
        : sIdx === 2
          ? 0x38bdf8
          : sIdx === 3
            ? 0x2dd4bf
            : sIdx === 6
              ? 0xc084fc
              : 0x6be8b4;
    const crystalSecondary = isGoldenCountry
      ? 0xbae6fd
      : sIdx === 4
        ? 0xfbbf24
        : sIdx === 2
          ? 0x818cf8
          : sIdx === 3
            ? 0x99f6e4
            : sIdx === 6
              ? 0xf97316
              : 0xfff3b0;

    // Determine local basin bounds relative to origin
    let bMinX = terrainBounds ? terrainBounds.minX - origin.x : -86;
    let bMaxX = terrainBounds ? terrainBounds.maxX - origin.x : 86;
    let bMinZ = terrainBounds ? terrainBounds.minZ - origin.z : -86;
    let bMaxZ = terrainBounds ? terrainBounds.maxZ - origin.z : 86;
    if (!terrainBounds && rooms.length > 0) {
      bMinX = Infinity;
      bMaxX = -Infinity;
      bMinZ = Infinity;
      bMaxZ = -Infinity;
      for (const r of rooms) {
        if (r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE) continue;
        bMinX = Math.min(bMinX, r.minX - origin.x - 28);
        bMaxX = Math.max(bMaxX, r.maxX - origin.x + 28);
        bMinZ = Math.min(bMinZ, r.minZ - origin.z - 24);
        bMaxZ = Math.max(bMaxZ, r.maxZ - origin.z + 28);
      }
      if (!Number.isFinite(bMinX)) {
        bMinX = -86;
        bMaxX = 86;
        bMinZ = -86;
        bMaxZ = 86;
      }
    }

    // Boss sanctum exclusion AABB in local coords so perimeter cliffs part cleanly around the Boss Sanctum gate/spire
    const bossRooms = rooms
      .filter((r) => r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE)
      .map((r) => ({
        minX: r.minX - origin.x - 8.0,
        maxX: r.maxX - origin.x + 8.0,
        minZ: r.minZ - origin.z - 8.0,
        maxZ: r.maxZ - origin.z + 8.0,
      }));
    const hitsBossSanctum = (lx, lz, pad = 6.0) =>
      bossRooms.some(
        (br) =>
          lx >= br.minX - pad &&
          lx <= br.maxX + pad &&
          lz >= br.minZ - pad &&
          lz <= br.maxZ + pad
      );

    const attachBuiltVoxelGroup = (name, built, px, py, pz, yaw = 0) => {
      const g = new THREE.Group();
      g.name = name;
      g.position.set(px, py, pz);
      if (yaw !== 0) g.rotation.y = yaw;
      if (built.geometry && built.stats.solidQuads > 0) {
        disposableGeos.push(built.geometry);
        const sm = new THREE.Mesh(built.geometry, mats.pbrMaterial);
        sm.name = `${name}_solid`;
        sm.castShadow = false;
        sm.receiveShadow = false;
        g.add(sm);
      } else if (built.geometry) {
        built.geometry.dispose?.();
      }
      if (built.emissiveGeometry && built.stats.emissiveQuads > 0) {
        disposableGeos.push(built.emissiveGeometry);
        const em = new THREE.Mesh(built.emissiveGeometry, mats.emissiveMaterial);
        em.name = `${name}_emissive`;
        em.castShadow = false;
        em.receiveShadow = false;
        g.add(em);
      } else if (built.emissiveGeometry) {
        built.emissiveGeometry.dispose?.();
      }
      return g;
    };

    const instantiateSharedBuilt = (name, shared, px, py, pz, yaw = 0, scaleXZ = 1.0, scaleY = 1.0) => {
      const g = new THREE.Group();
      g.name = name;
      g.position.set(px, py, pz);
      if (yaw !== 0) g.rotation.y = yaw;
      if (scaleXZ !== 1.0 || scaleY !== 1.0) g.scale.set(scaleXZ, scaleY, scaleXZ);
      if (shared.solidGeo) {
        const sm = new THREE.Mesh(shared.solidGeo, mats.pbrMaterial);
        sm.name = `${name}_solid`;
        sm.castShadow = false;
        sm.receiveShadow = false;
        g.add(sm);
      }
      if (shared.emissiveGeo) {
        const em = new THREE.Mesh(shared.emissiveGeo, mats.emissiveMaterial);
        em.name = `${name}_emissive`;
        em.castShadow = false;
        em.receiveShadow = false;
        g.add(em);
      }
      return g;
    };

    const compileSharedPrototype = (vol, vs, offset) => {
      const built = buildGreedyVoxelGeometry(vol, vs, offset);
      const solidGeo = built.stats.solidQuads > 0 ? built.geometry : null;
      const emissiveGeo = built.emissiveGeometry && built.stats.emissiveQuads > 0 ? built.emissiveGeometry : null;
      if (solidGeo) disposableGeos.push(solidGeo);
      else built.geometry?.dispose?.();
      if (emissiveGeo) disposableGeos.push(emissiveGeo);
      else built.emissiveGeometry?.dispose?.();
      return { solidGeo, emissiveGeo };
    };

    // -------------------------------------------------------------------------
    // A. Horizon Encircling Cavern Cliff / F5 Ancient Subterranean Rampart Modules
    //    Placed 24m outside terrainBounds (with low stepped talus apron connecting
    //    terrain edge to cliff base) so every village camera stays >= 18m inside!
    // -------------------------------------------------------------------------
    const cliffProtos = [];
    const cliffVs = 1.4;
    for (let variant = 0; variant < 3; variant++) {
      // Width 20 voxels (28m), Height 34 voxels (47.6m: Y=-8.4m..+39.2m), Depth 14 voxels (19.6m, inward is +Z)
      const W = 20;
      const H = 34;
      const D = 14;
      const vol = new MicroVoxelVolume(W, H, D);

      if (isGoldenCountry) {
        // F5 Ancient Subterranean Golden-Country Rampart Curtain Wall, Arched Aqueduct & Light-Prism Gallery
        const ashlarA = 0xb9aa8c;
        const ashlarB = 0x9f9073;
        const plinthCol = 0x7a6f5b;
        const mossCol = 0x6ca64e;
        const goldTrim = 0xeab308;

        // Low stepped grass-and-stone talus apron reaching forward (+Z) toward basin edge
        vol.box(0, 0, 5, W - 1, 4, D - 1, plinthCol, MAT_MATTE);
        vol.box(0, 5, 7, W - 1, 5, D - 2, mossCol, MAT_MATTE);

        // Main cyclopean lower wall & buttress piers (Y = 0..17 => -8.4m..+15.4m)
        vol.box(0, 0, 1, W - 1, 17, 6, (vx, vy, vz) => ((vx + vy + vz) % 2 === 0 ? ashlarA : ashlarB), MAT_MATTE);
        for (const px of [1, 9, 17]) {
          vol.box(px, 0, 6, Math.min(W - 1, px + 2), 24, 8, plinthCol, MAT_MATTE);
          vol.box(px, 18, 8, Math.min(W - 1, px + 2), 19, 9, goldTrim, MAT_MATTE);
        }

        // Recessed upper aqueduct arcade gallery (Y = 18..28 => +16.8m..+30.8m)
        vol.box(0, 18, 0, W - 1, 29, 4, ashlarB, MAT_MATTE);
        for (let vx = 0; vx < W; vx++) {
          const localArchX = (vx % 8) - 3.5;
          const archRise = Math.round(3.2 - (localArchX * localArchX) * 0.26);
          for (let vy = 18; vy <= 27; vy++) {
            if (vy >= 23 + Math.max(0, archRise)) {
              vol.box(vx, vy, 4, vx, vy, 7, ashlarA, MAT_MATTE);
            }
          }
        }
        // Hanging verdant moss cornice & corbeled golden prism brow (Y = 28..33 => +30.8m..+37.8m)
        vol.box(0, 28, 3, W - 1, 29, 8, mossCol, MAT_MATTE);
        vol.box(0, 30, 4, W - 1, 32, 9, ashlarA, MAT_MATTE);
        for (let vx = 1; vx < W - 1; vx += 4) {
          vol.box(vx, 32, 8, vx + 1, 33, 10, crystalPrimary, MAT_EMISSIVE);
          vol.set(vx, 22, 5, crystalSecondary, MAT_EMISSIVE);
        }
      } else {
        // F1..F4 & F6 Stepped Subterranean Cavern Strata Cliff + Inward Overhanging Brow + Glowing Crystal/Magma Veins
        // Forward low talus skirt (+Z toward terrain edge)
        for (let vx = 0; vx < W; vx++) {
          const jag = ((vx * 7 + variant * 5) % 4);
          vol.box(vx, 0, 5, vx, 3 + (jag % 2), D - 1 - (jag % 3), rockDark, MAT_MATTE);
          vol.set(vx, 4 + (jag % 2), 7 + (jag % 3), ledgeTurf, MAT_MATTE);
        }

        for (let vx = 0; vx < W; vx++) {
          const colSeed = hash2DInt(vx + variant * 23, sIdx * 41, 7919);
          const ridge = (colSeed % 5) - 2;
          // Tier 1 lower cliff (Y = 0..12 => -8.4m..+8.4m)
          const zFront1 = Math.min(D - 3, Math.max(4, 6 + (ridge % 2)));
          for (let vy = 0; vy <= 12; vy++) {
            const c = ((vx + vy) % 3 === 0) ? rockA : (vy % 4 === 0 ? rockDark : rockB);
            vol.box(vx, vy, 0, vx, vy, zFront1, c, MAT_MATTE);
          }
          vol.set(vx, 13, zFront1, ledgeTurf, MAT_MATTE);

          // Tier 2 mid cavern wall (Y = 13..22 => +9.8m..+22.4m)
          const zFront2 = Math.max(3, zFront1 - 1 + ((vx + variant) % 2));
          for (let vy = 13; vy <= 22; vy++) {
            const c = ((vx * 3 + vy) % 4 === 0) ? rockA : rockB;
            vol.box(vx, vy, 0, vx, vy, zFront2, c, MAT_MATTE);
          }

          // Tier 3 inward-corbeled overhanging cavern vault brow (Y = 23..33 => +23.8m..+37.8m)
          for (let vy = 23; vy <= 33; vy++) {
            const corbel = Math.min(D - 1, zFront2 + Math.floor((vy - 21) * 0.55));
            const c = vy >= 30 ? rockDark : (((vx + vy) & 1) === 0 ? rockA : rockB);
            vol.box(vx, vy, 0, vx, vy, corbel, c, MAT_MATTE);
          }

          // Diagonal glowing mineral / bioluminescent / magma / amethyst veins across cliff face
          const veinY = 8 + ((vx * 2 + variant * 5) % 19);
          if (veinY >= 9 && veinY <= 29 && (vx + variant) % 2 === 0) {
            const vzFace = veinY >= 23
              ? Math.min(D - 1, zFront2 + Math.floor((veinY - 21) * 0.55))
              : zFront2;
            const vCol = ((vx + veinY) % 3 === 0) ? crystalSecondary : crystalPrimary;
            vol.box(vx, veinY, Math.max(1, vzFace - 1), vx, Math.min(32, veinY + 1), vzFace, vCol, MAT_EMISSIVE);
          }

          // F2 shelf mushrooms / F6 jagged amethyst crystal spires jutting from mid-upper cliff
          if (sIdx === 2 && vx % 6 === (variant % 3) + 1) {
            vol.box(Math.max(0, vx - 1), 19, zFront2, Math.min(W - 1, vx + 1), 20, Math.min(D - 1, zFront2 + 2), crystalPrimary, MAT_EMISSIVE);
          } else if (sIdx === 6 && vx % 5 === (variant % 3)) {
            vol.box(vx, 16, zFront2, Math.min(W - 1, vx + 1), 25, Math.min(D - 1, zFront2 + 2), crystalPrimary, MAT_EMISSIVE);
          } else if (sIdx === 4 && vx % 6 === (variant % 3)) {
            // F4 dwarven magma vent cascade strip
            vol.box(vx, 7, zFront2, vx, 21, zFront2, crystalPrimary, MAT_EMISSIVE);
          }
        }
      }

      cliffProtos.push(
        compileSharedPrototype(vol, cliffVs, {
          x: -W * 0.5 * cliffVs,
          y: -8.4,
          z: -D * 0.5 * cliffVs,
        })
      );
    }

    const ringOutM = 23.0;
    const ringMinX = bMinX - ringOutM;
    const ringMaxX = bMaxX + ringOutM;
    const ringMinZ = bMinZ - ringOutM;
    const ringMaxZ = bMaxZ + ringOutM;
    const stepM = 25.5;

    let cliffIdx = 0;
    const placePerimeterWall = (px, pz, inwardYaw) => {
      if (hitsBossSanctum(px, pz, 8.0)) return;
      const proto = cliffProtos[cliffIdx % cliffProtos.length];
      const scY = 0.94 + ((cliffIdx * 17) % 5) * 0.045;
      const mod = instantiateSharedBuilt(
        `HorizonCavernCliff_${cliffIdx}`,
        proto,
        px,
        0,
        pz,
        inwardYaw,
        1.04,
        scY
      );
      vaultRoot.add(mod);
      cliffIdx += 1;
    };

    // North wall (z = ringMinZ, facing +Z => yaw = 0) & South wall (z = ringMaxZ, facing -Z => yaw = Math.PI)
    for (let lx = ringMinX + 12; lx <= ringMaxX - 12; lx += stepM) {
      placePerimeterWall(lx, ringMinZ, 0);
      placePerimeterWall(lx, ringMaxZ, Math.PI);
    }
    // West wall (x = ringMinX, facing +X => yaw = Math.PI * 0.5) & East wall (x = ringMaxX, facing -X => yaw = -Math.PI * 0.5)
    for (let lz = ringMinZ + 14; lz <= ringMaxZ - 14; lz += stepM) {
      placePerimeterWall(ringMinX, lz, Math.PI * 0.5);
      placePerimeterWall(ringMaxX, lz, -Math.PI * 0.5);
    }
    // 4 Corner chamfer bastions so diagonal camera views have 0 gaps!
    placePerimeterWall(ringMinX + 4, ringMinZ + 4, Math.PI * 0.25);
    placePerimeterWall(ringMaxX - 4, ringMinZ + 4, -Math.PI * 0.25);
    placePerimeterWall(ringMinX + 4, ringMaxZ - 4, Math.PI * 0.75);
    placePerimeterWall(ringMaxX - 4, ringMaxZ - 4, -Math.PI * 0.75);

    // -------------------------------------------------------------------------
    // B. High-Altitude Stepped Micro-Voxel Overarching Cavern Vault Ribs /
    //    F5 Golden Light-Guiding Prism Vault Arches (Strictly Y = +22.5m .. +43.0m!)
    //    Leaves Y = +5m .. +11m camera sightlines 100.0% unobstructed!
    // -------------------------------------------------------------------------
    const spanXM = Math.min(240, Math.max(120, ringMaxX - ringMinX));
    const spanZM = Math.min(240, Math.max(120, ringMaxZ - ringMinZ));
    const centerLX = (ringMinX + ringMaxX) * 0.5;
    const centerLZ = (ringMinZ + ringMaxZ) * 0.5;

    const buildVaultArchRibProto = (spanM, archColA, archColB, glowCol) => {
      const ribVs = 1.6;
      const halfSpanV = Math.max(24, Math.min(72, Math.floor((spanM * 0.5) / ribVs)));
      const lenV = halfSpanV * 2 + 1;
      const widV = 5;
      const hgtV = 14; // Y = +22.5m .. +44.9m
      const vol = new MicroVoxelVolume(lenV, hgtV, widV);

      for (let vx = 0; vx < lenV; vx++) {
        const u = (vx - halfSpanV) / Math.max(1, halfSpanV); // -1 .. +1
        // Parabolic / pointed vault rise: 0 at ends (Y=+22.5m), hgtV-4 at crown (Y=+38.5m..+41.7m)
        const rise = Math.round((1.0 - u * u) * (hgtV - 4));
        const yBot = Math.max(0, Math.min(hgtV - 4, rise));
        const yTop = Math.min(hgtV - 1, yBot + 3);
        const bodyCol = ((vx + yBot) & 1) === 0 ? archColA : archColB;
        vol.box(vx, yBot, 1, vx, yTop, 3, bodyCol, MAT_MATTE);
        // Stepped transverse flange ribs every 5 voxels
        if (vx % 5 === 0) {
          vol.box(vx, Math.max(0, yBot - 1), 0, vx, yTop, 4, archColB, MAT_MATTE);
        }
        // Embedded glowing crystal / golden light-prism conduit along intrados center
        if (vx % 2 === 0) {
          vol.set(vx, yBot, 2, glowCol, MAT_EMISSIVE);
        }
      }
      return compileSharedPrototype(vol, ribVs, {
        x: -halfSpanV * ribVs,
        y: 22.5,
        z: -2.5 * ribVs,
      });
    };

    const archColA = isGoldenCountry ? 0xd8c8a8 : rockA;
    const archColB = isGoldenCountry ? 0xbcae8e : rockB;
    const primaryArchProto = buildVaultArchRibProto(spanXM * 0.94, archColA, archColB, crystalPrimary);
    const crossArchProto = buildVaultArchRibProto(spanZM * 0.92, archColA, archColB, crystalSecondary);

    // 3 East-West overarching ribs + 2 North-South intersecting vault ribs + 2 diagonal groin ribs on F5
    for (const zFrac of [-0.28, 0.0, 0.28]) {
      const rz = centerLZ + spanZM * zFrac;
      vaultRoot.add(instantiateSharedBuilt(`VaultRibEW_${zFrac}`, primaryArchProto, centerLX, 0, rz, 0));
    }
    for (const xFrac of [-0.24, 0.24]) {
      const rx = centerLX + spanXM * xFrac;
      vaultRoot.add(instantiateSharedBuilt(`VaultRibNS_${xFrac}`, crossArchProto, rx, 0, centerLZ, Math.PI * 0.5));
    }
    if (isGoldenCountry) {
      vaultRoot.add(instantiateSharedBuilt('GoldenPrismDiagRibA', primaryArchProto, centerLX, 0.8, centerLZ, Math.PI * 0.25));
      vaultRoot.add(instantiateSharedBuilt('GoldenPrismDiagRibB', primaryArchProto, centerLX, 0.8, centerLZ, -Math.PI * 0.25));

      // Stepped 3D Micro-Voxel Arcane Sun-Dome Prism Crown at Y = +38.5m (frames upper F5 sky!)
      const crownVs = 1.5;
      const sunVol = new MicroVoxelVolume(29, 6, 29);
      for (let vz = 0; vz < 29; vz++) {
        for (let vx = 0; vx < 29; vx++) {
          const d = Math.hypot(vx - 14, vz - 14);
          if (d <= 4.2) {
            sunVol.box(vx, 1, vz, vx, 4, vz, 0xffe89e, MAT_EMISSIVE);
          } else if (d >= 7.2 && d <= 9.2) {
            sunVol.box(vx, 2, vz, vx, 3, vz, 0xd8c8a8, MAT_MATTE);
            sunVol.set(vx, 1, vz, 0xffd166, MAT_EMISSIVE);
          } else if (d >= 11.5 && d <= 13.4) {
            sunVol.box(vx, 3, vz, vx, 4, vz, 0xbcae8e, MAT_MATTE);
            if ((vx + vz) % 2 === 0) sunVol.set(vx, 2, vz, 0xbae6fd, MAT_EMISSIVE);
          } else if (d <= 13.6 && (Math.abs(vx - 14) <= 1 || Math.abs(vz - 14) <= 1 || Math.abs(Math.abs(vx - 14) - Math.abs(vz - 14)) <= 1)) {
            sunVol.set(vx, 3, vz, 0xffe89e, MAT_EMISSIVE);
          }
        }
      }
      const crownBuilt = buildGreedyVoxelGeometry(sunVol, crownVs, {
        x: -14.5 * crownVs,
        y: 38.0,
        z: -14.5 * crownVs,
      });
      const sunCrownGroup = attachBuiltVoxelGroup('GoldenCountryArcaneSkyVaultSigil', crownBuilt, centerLX, 0, centerLZ);
      vaultRoot.add(sunCrownGroup);
    }

    // -------------------------------------------------------------------------
    // C. Hanging Stepped Micro-Voxel Bioluminescent Stalactite Crystal Clusters
    //    (F1..F4, F6) / Suspended Golden Light-Prism Clusters (F5)
    //    Strictly Y = +23.0m .. +38.5m (100% pure stepped voxels, 0 smooth cones!)
    // -------------------------------------------------------------------------
    const stalProtos = [];
    const stalVs = 0.95;
    for (let sv = 0; sv < 3; sv++) {
      const S = 11;
      const SH = 14; // 13.3m tall -> placed at Y = +23.5m..+36.8m
      const vol = new MicroVoxelVolume(S, SH, S);
      const cx = 5;
      const cz = 5;

      if (isGoldenCountry) {
        // Stepped diamond/octagonal golden light-guiding prism chandelier cluster
        vol.box(cx - 2, SH - 3, cz - 2, cx + 2, SH - 1, cz + 2, 0xbcae8e, MAT_MATTE);
        vol.box(cx - 1, SH - 7, cz - 1, cx + 1, SH - 4, cz + 1, 0xeab308, MAT_MATTE);
        for (let vy = 2; vy <= SH - 5; vy++) {
          const rad = vy >= 6 ? 2 : 1;
          for (let dx = -rad; dx <= rad; dx++) {
            for (let dz = -rad; dz <= rad; dz++) {
              if (Math.abs(dx) + Math.abs(dz) <= rad + 1) {
                const pCol = (vy + sv) % 3 === 0 ? crystalSecondary : crystalPrimary;
                vol.set(cx + dx, vy, cz + dz, pCol, MAT_EMISSIVE);
              }
            }
          }
        }
        vol.box(cx, 0, cz, cx, 2, cz, crystalPrimary, MAT_EMISSIVE);
      } else {
        // Stepped micro-voxel cavern stalactite cluster + jutting glowing crystal prisms
        for (let vy = 1; vy < SH; vy++) {
          // Wider at ceiling (vy = SH-1), stepping down to 1-voxel tip at vy = 1
          const tierR = Math.max(0, Math.floor(((vy - 1) / (SH - 1)) * 3.6));
          for (let dx = -tierR; dx <= tierR; dx++) {
            for (let dz = -tierR; dz <= tierR; dz++) {
              if (Math.abs(dx) + Math.abs(dz) <= tierR * 1.5 + 0.5) {
                const isTipGlow = vy <= 4;
                const col = isTipGlow
                  ? (vy <= 2 ? crystalSecondary : crystalPrimary)
                  : (((dx + vy + sv) & 1) === 0 ? rockA : rockB);
                vol.set(cx + dx, vy, cz + dz, col, isTipGlow ? MAT_EMISSIVE : MAT_MATTE);
              }
            }
          }
        }
        // Secondary side stalactite / angled crystal prong
        const ox = sv === 0 ? 2 : -2;
        const oz = sv === 1 ? 2 : -1;
        vol.box(cx + ox, 5, cz + oz, cx + ox + 1, SH - 2, cz + oz + 1, rockB, MAT_MATTE);
        vol.box(cx + ox, 2, cz + oz, cx + ox, 5, cz + oz, crystalPrimary, MAT_EMISSIVE);
      }

      stalProtos.push(
        compileSharedPrototype(vol, stalVs, {
          x: -cx * stalVs,
          y: 23.2,
          z: -cz * stalVs,
        })
      );
    }

    const clusterCount = 20;
    for (let k = 0; k < clusterCount; k++) {
      const angle = (k / clusterCount) * Math.PI * 2 + (sIdx * 0.37);
      const ringBand = k % 3 === 0 ? 0.42 : (k % 3 === 1 ? 0.68 : 0.88);
      const px = centerLX + Math.cos(angle) * (spanXM * 0.46 * ringBand);
      const pz = centerLZ + Math.sin(angle) * (spanZM * 0.46 * ringBand);
      if (hitsBossSanctum(px, pz, 4.0)) continue;
      const proto = stalProtos[k % stalProtos.length];
      const yLift = (1.0 - ringBand) * 3.8 + (rng ? rng.range(0, 1.8) : (k % 3) * 0.6);
      const yaw = (k * 1.17) % (Math.PI * 2);
      vaultRoot.add(
        instantiateSharedBuilt(`VaultStalactiteCluster_${k}`, proto, px, yLift, pz, yaw, 1.0, 1.0)
      );
    }

    return vaultRoot;
  }

  _partitionBSPLeaves(canvasW, canvasD, targetCount, minSpan, rng) {
    const halfW = Math.floor(canvasW * 0.5);
    const halfD = Math.floor(canvasD * 0.5);
    const leaves = [{ x: -halfW, z: -halfD, w: canvasW, d: canvasD }];

    let guard = 0;
    while (leaves.length < targetCount && guard++ < 400) {
      const splittable = [];
      for (let i = 0; i < leaves.length; i++) {
        const lf = leaves[i];
        if (lf.w >= minSpan * 2 || lf.d >= minSpan * 2) {
          splittable.push(i);
        }
      }
      if (splittable.length === 0) break;

      splittable.sort((ia, ib) => leaves[ib].w * leaves[ib].d - leaves[ia].w * leaves[ia].d);
      const pickPool = splittable.slice(0, Math.min(3, splittable.length));
      const chosenIdx = rng.pick(pickPool);
      const cell = leaves[chosenIdx];

      const canSplitX = cell.w >= minSpan * 2;
      const canSplitZ = cell.d >= minSpan * 2;
      let splitAlongX = canSplitX && (!canSplitZ || cell.w >= cell.d);
      if (canSplitX && canSplitZ && Math.abs(cell.w - cell.d) < 8) {
        splitAlongX = rng.chance(0.5);
      }

      if (splitAlongX) {
        const cut = Math.floor(rng.range(minSpan, cell.w - minSpan) / 2) * 2;
        const left = { x: cell.x, z: cell.z, w: cut, d: cell.d };
        const right = { x: cell.x + cut, z: cell.z, w: cell.w - cut, d: cell.d };
        leaves.splice(chosenIdx, 1, left, right);
      } else {
        const cut = Math.floor(rng.range(minSpan, cell.d - minSpan) / 2) * 2;
        const north = { x: cell.x, z: cell.z, w: cell.w, d: cut };
        const south = { x: cell.x, z: cell.z + cut, w: cell.w, d: cell.d - cut };
        leaves.splice(chosenIdx, 1, north, south);
      }
    }
    return leaves;
  }

  _createRoomFootprintInLeaf(leaf, idx, origin, rng) {
    const pad = 3;
    const maxW = Math.min(24, Math.max(12, leaf.w - pad * 2));
    const maxD = Math.min(24, Math.max(12, leaf.d - pad * 2));
    const rw = Math.floor(rng.int(Math.max(12, Math.floor(maxW * 0.72)), maxW) / 2) * 2;
    const rd = Math.floor(rng.int(Math.max(12, Math.floor(maxD * 0.72)), maxD) / 2) * 2;

    const slackX = Math.max(0, leaf.w - pad * 2 - rw);
    const slackZ = Math.max(0, leaf.d - pad * 2 - rd);
    const offX = pad + Math.floor(rng.int(0, slackX) / 2) * 2;
    const offZ = pad + Math.floor(rng.int(0, slackZ) / 2) * 2;

    const minX = origin.x + leaf.x + offX;
    const minZ = origin.z + leaf.z + offZ;
    const maxX = minX + rw;
    const maxZ = minZ + rd;

    return {
      index: idx,
      id: `room_${idx + 1}`,
      type: LABYRINTH_ROOM_TYPES.TRAP_GAUNTLET,
      nameZh: '迷宫回廊室',
      leaf,
      minX,
      maxX,
      minZ,
      maxZ,
      widthM: rw,
      depthM: rd,
      centerX: (minX + maxX) * 0.5,
      centerZ: (minZ + maxZ) * 0.5,
      doorOpenings: { north: [], south: [], east: [], west: [] },
      blocksHostiles: false,
      antiCrystalLocked: false,
      ambushCleared: false,
      puzzleSolved: false,
      discovered: idx === 0,
      secretWallMechId: null,
      portcullisGateIds: [],
      trapIds: [],
      prismIds: [],
      chestIds: [],
      hostileSpawns: [],
    };
  }

  _buildRoomGraph(rooms, extraLoopProb, rng) {
    const n = rooms.length;
    const candidatePairs = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = rooms[i].leaf;
        const b = rooms[j].leaf;
        const touchX = a.x + a.w === b.x || b.x + b.w === a.x;
        const overlapZ = Math.min(a.z + a.d, b.z + b.d) - Math.max(a.z, b.z);
        const touchZ = a.z + a.d === b.z || b.z + b.d === a.z;
        const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);

        const dist = Math.hypot(rooms[i].centerX - rooms[j].centerX, rooms[i].centerZ - rooms[j].centerZ);
        if ((touchX && overlapZ >= 6) || (touchZ && overlapX >= 6)) {
          candidatePairs.push({ u: i, v: j, dist, neighbor: true });
        }
      }
    }
    candidatePairs.sort((a, b) => a.dist - b.dist);

    const parent = Array.from({ length: n }, (_, i) => i);
    const find = (x) => {
      let cur = x;
      while (parent[cur] !== cur) cur = parent[cur];
      return cur;
    };
    const edges = [];
    const adjacency = Array.from({ length: n }, () => []);
    const usedKey = new Set();

    for (const pair of candidatePairs) {
      const ru = find(pair.u);
      const rv = find(pair.v);
      if (ru !== rv) {
        parent[ru] = rv;
        edges.push({ u: pair.u, v: pair.v, isSecret: false });
        adjacency[pair.u].push(pair.v);
        adjacency[pair.v].push(pair.u);
        usedKey.add(`${pair.u}:${pair.v}`);
      }
    }

    for (let i = 1; i < n; i++) {
      if (find(i) !== find(0)) {
        let bestJ = 0;
        let bestD = Infinity;
        for (let j = 0; j < n; j++) {
          if (find(j) !== find(i)) {
            const d = Math.hypot(rooms[i].centerX - rooms[j].centerX, rooms[i].centerZ - rooms[j].centerZ);
            if (d < bestD) {
              bestD = d;
              bestJ = j;
            }
          }
        }
        parent[find(i)] = find(bestJ);
        edges.push({ u: Math.min(i, bestJ), v: Math.max(i, bestJ), isSecret: false });
        adjacency[i].push(bestJ);
        adjacency[bestJ].push(i);
        usedKey.add(`${Math.min(i, bestJ)}:${Math.max(i, bestJ)}`);
      }
    }

    for (const pair of candidatePairs) {
      const key = `${pair.u}:${pair.v}`;
      if (usedKey.has(key)) continue;
      if (adjacency[pair.u].length < 3 && adjacency[pair.v].length < 3 && rng.chance(extraLoopProb)) {
        edges.push({ u: pair.u, v: pair.v, isSecret: false });
        adjacency[pair.u].push(pair.v);
        adjacency[pair.v].push(pair.u);
        usedKey.add(key);
      }
    }

    return { edges, adjacency };
  }

  _computeBFSDepths(n, startIdx, adjacency) {
    const depth = new Int32Array(n).fill(-1);
    const queue = [startIdx];
    depth[startIdx] = 0;
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      for (const nxt of adjacency[cur]) {
        if (depth[nxt] === -1) {
          depth[nxt] = depth[cur] + 1;
          queue.push(nxt);
        }
      }
    }
    return depth;
  }

  _assignSAORoomGrammar(rooms, entranceIdx, bossIdx, bfsDepth, adjacency, edges, rng) {
    const n = rooms.length;
    const assigned = new Set();

    const stamp = (idx, typeKey) => {
      const spec = LABYRINTH_ROOM_SPECS[typeKey];
      rooms[idx].type = typeKey;
      if (typeKey !== LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE) {
        rooms[idx].nameZh = spec.nameZh;
      }
      rooms[idx].blocksHostiles = spec.blocksHostiles;
      assigned.add(idx);
    };

    stamp(entranceIdx, LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL);
    stamp(bossIdx, LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE);

    const maxD = Math.max(1, bfsDepth[bossIdx]);
    const targetSafeD = Math.max(1, Math.round(maxD * 0.55));
    let safeIdx = -1;
    let bestSafeDiff = Infinity;
    for (let i = 0; i < n; i++) {
      if (assigned.has(i)) continue;
      const diff = Math.abs(bfsDepth[i] - targetSafeD);
      if (diff < bestSafeDiff) {
        bestSafeDiff = diff;
        safeIdx = i;
      }
    }
    if (safeIdx !== -1) stamp(safeIdx, LABYRINTH_ROOM_TYPES.SAFE_HAVEN);

    const mandatoryQueue = [
      LABYRINTH_ROOM_TYPES.TRAP_GAUNTLET,
      LABYRINTH_ROOM_TYPES.TREASURE_VAULT,
      LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE,
      LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER,
      LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA,
    ];

    const remainingIndices = [];
    for (let i = 0; i < n; i++) {
      if (!assigned.has(i)) remainingIndices.push(i);
    }
    remainingIndices.sort((a, b) => bfsDepth[a] - bfsDepth[b]);

    for (const rType of mandatoryQueue) {
      if (remainingIndices.length === 0) break;
      let pickPos = 0;
      if (rType === LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA || rType === LABYRINTH_ROOM_TYPES.TREASURE_VAULT) {
        pickPos = remainingIndices.length - 1;
      } else if (rType === LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE) {
        pickPos = Math.floor(remainingIndices.length * 0.5);
      }
      const chosen = remainingIndices.splice(pickPos, 1)[0];
      stamp(chosen, rType);
    }

    const extraPool = [
      LABYRINTH_ROOM_TYPES.TRAP_GAUNTLET,
      LABYRINTH_ROOM_TYPES.TRAP_GAUNTLET,
      LABYRINTH_ROOM_TYPES.TREASURE_VAULT,
      LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE,
      LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER,
      LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA,
      LABYRINTH_ROOM_TYPES.SAFE_HAVEN,
    ];
    for (const idx of remainingIndices) {
      stamp(idx, rng.pick(extraPool));
    }

    for (const edge of edges) {
      if (edge.isTriumphalBossApproach) continue;
      const a = rooms[edge.u];
      const b = rooms[edge.v];
      if (
        (a.type === LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER && b.type === LABYRINTH_ROOM_TYPES.TREASURE_VAULT) ||
        (b.type === LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER && a.type === LABYRINTH_ROOM_TYPES.TREASURE_VAULT)
      ) {
        edge.isSecret = true;
        break;
      }
    }
  }

  _assignPolymorphicRegularArchetypes(rooms, themeId, origin, rng, forcedRoomArchetypes = null) {
    const archRng = rng.fork('regular_room_archetypes');
    let deck = archRng.shuffle(REGULAR_ROOM_ARCHETYPE_INSTANCES);

    for (let i = 0; i < rooms.length; i++) {
      const rm = rooms[i];
      if (rm.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE) continue;

      let chosen = null;
      if (Array.isArray(forcedRoomArchetypes) && forcedRoomArchetypes[i]) {
        chosen = REGULAR_ROOM_ARCHETYPE_REGISTRY[forcedRoomArchetypes[i]] || null;
      }

      if (!chosen) {
        if (deck.length === 0) {
          deck = archRng.shuffle(REGULAR_ROOM_ARCHETYPE_INSTANCES);
        }
        // Score available deck items by functional role + theme affinity + seeded jitter so every seed yields rich variety!
        let bestIdx = 0;
        let bestScore = -Infinity;
        for (let d = 0; d < deck.length; d++) {
          const cand = deck[d];
          let score = archRng.range(0, 2.35);
          if (cand.preferredRoomTypes.includes(rm.type)) score += 1.45;
          if (cand.preferredThemes.includes(themeId)) score += 0.95;
          if (score > bestScore) {
            bestScore = score;
            bestIdx = d;
          }
        }
        chosen = deck.splice(bestIdx, 1)[0];
      }

      rm.archetypeInstance = chosen;
      rm.archetypeId = chosen.id;
      rm.archetypeClass = chosen.className;
      rm.archetypeNameZh = chosen.nameZh;
      const roleSpec = LABYRINTH_ROOM_SPECS[rm.type];
      rm.nameZh = `${roleSpec ? roleSpec.nameZh : '迷宫探索厅'}（${chosen.nameZh}）`;

      // Resize room inside its non-overlapping BSP leaf using the polymorphic subclass's aspect & span rules!
      chosen.resolveFootprintBounds(rm.leaf, rm, origin, archRng.fork(`bounds_${rm.id}`));
    }
  }

  _buildCorridorsAndDoorOpenings(rooms, edges, corridorWidthM, floorY, bossSanctumSpec) {
    const corridors = [];

    for (let eIdx = 0; eIdx < edges.length; eIdx++) {
      const edge = edges[eIdx];
      const rA = rooms[edge.u];
      const rB = rooms[edge.v];

      // Dedicated Monumental Triumphal Approach Causeway leading straight North into the Boss Sanctum's South Gate!
      if (edge.isTriumphalBossApproach) {
        const ante = rA.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE ? rB : rA;
        const sanctum = rA.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE ? rA : rB;
        const triumphHalfW = (edge.corridorWidthM || bossSanctumSpec?.approachCorridorWidthM || 8.0) * 0.5;
        const anteDoorHalf = Math.min(triumphHalfW, Math.max(1.8, ante.widthM * 0.34));

        const anteX = Math.round(ante.centerX);
        const sanctumX = Math.round(sanctum.centerX);
        const exitZ = ante.minZ; // North wall of Antechamber
        const entryZ = sanctum.maxZ; // South Triumphal Portal of Boss Sanctum
        const midZ = Math.round((exitZ + entryZ) * 0.5);

        ante.doorOpenings.north.push(anteX);
        sanctum.doorOpenings.south.push(sanctumX);

        // If antechamber is wide enough, widen its doorway opening toward the triumphal causeway
        ante.doorwayWidthM = Math.max(ante.doorwayWidthM || 3.5, Math.min(ante.widthM - 4.0, anteDoorHalf * 2));

        const doorA = {
          x: anteX,
          z: exitZ,
          side: 'north',
          yaw: 0,
          widthM: ante.doorwayWidthM,
        };
        const doorB = {
          x: sanctumX,
          z: entryZ,
          side: 'south',
          yaw: 0,
          widthM: bossSanctumSpec?.doorwayWidthM || 8.0,
          heightM: bossSanctumSpec?.doorwayHeightM || 10.0,
        };

        const segments = [
          {
            minX: anteX - anteDoorHalf,
            maxX: anteX + anteDoorHalf,
            minZ: Math.min(midZ, exitZ) - triumphHalfW,
            maxZ: Math.max(midZ, exitZ) + 0.4,
            axis: 'z',
          },
        ];
        if (Math.abs(sanctumX - anteX) > 0.25) {
          segments.push({
            minX: Math.min(anteX, sanctumX) - triumphHalfW,
            maxX: Math.max(anteX, sanctumX) + triumphHalfW,
            minZ: midZ - triumphHalfW,
            maxZ: midZ + triumphHalfW,
            axis: 'x',
          });
        }
        segments.push({
          minX: sanctumX - triumphHalfW,
          maxX: sanctumX + triumphHalfW,
          minZ: Math.min(entryZ, midZ) - 0.4,
          maxZ: Math.max(entryZ, midZ) + triumphHalfW,
          axis: 'z',
        });

        const triumphY = floorY + (sanctum.elevationOffsetM || ante.elevationOffsetM || 0);
        for (const s of segments) {
          s.y = triumphY;
        }
        const corObj = {
          id: `corridor_triumphal_boss_${eIdx + 1}`,
          roomAId: ante.id,
          roomBId: sanctum.id,
          isSecret: false,
          isTriumphalBossApproach: true,
          corridorStyle: 'triumphal_boss_causeway',
          corridorWidthM: triumphHalfW * 2,
          floorY: triumphY,
          yA: floorY + (ante.elevationOffsetM || 0),
          yB: triumphY,
          doorA: { ...doorA, y: floorY + (ante.elevationOffsetM || 0) },
          doorB: { ...doorB, y: triumphY },
          segments,
        };
        corridors.push(corObj);
        ante.attachedDoors = ante.attachedDoors || [];
        sanctum.attachedDoors = sanctum.attachedDoors || [];
        ante.attachedDoors.push({ ...doorA, corridorId: corObj.id, neighborRoomId: sanctum.id, isSecret: false });
        sanctum.attachedDoors.push({ ...doorB, corridorId: corObj.id, neighborRoomId: ante.id, isSecret: false });
        continue;
      }

      const halfW = corridorWidthM * 0.5;
      const doorHalf = 1.75;
      const clampDoorCenter = (val, lo, hi) =>
        Math.max(lo + doorHalf + 1.25, Math.min(hi - doorHalf - 1.25, Math.round(val)));

      const yA = floorY + (rA.elevationOffsetM || 0);
      const yB = floorY + (rB.elevationOffsetM || 0);
      const dx = rB.centerX - rA.centerX;
      const dz = rB.centerZ - rA.centerZ;
      const aSouth = dz >= 0;
      const corridorStyle = edge.corridorStyle || 'orthogonal_vault';
      const isDiagonalStyle =
        !edge.isSecret &&
        (corridorStyle === 'diagonal_vein_gallery' ||
          corridorStyle === 'elevated_trestle_bridge' ||
          corridorStyle === 'chasm_suspension_bridge') &&
        Math.abs(dx) >= 4.5 &&
        Math.abs(dz) >= 4.5;

      const segments = [];
      let polyline = null;
      let doorA = null;
      let doorB = null;

      // Helper to check if a point hits any unrelated room interior
      const hitsOtherRoom = (px, pz, pad = 1.6) => {
        for (let k = 0; k < rooms.length; k++) {
          if (k === edge.u || k === edge.v) continue;
          const rk = rooms[k];
          if (px >= rk.minX - pad && px <= rk.maxX + pad && pz >= rk.minZ - pad && pz <= rk.maxZ + pad) {
            return rk;
          }
        }
        return null;
      };

      if (isDiagonalStyle) {
        // Non-orthogonal Diagonal Arched Gallery / High-Low Trestle Catwalk!
        if (Math.abs(dx) >= Math.abs(dz)) {
          const aEast = dx >= 0;
          const exitX = aEast ? rA.maxX : rA.minX;
          const entryX = aEast ? rB.minX : rB.maxX;
          const zA = clampDoorCenter(rA.centerZ + Math.sign(dz) * 2.0, rA.minZ, rA.maxZ);
          const zB = clampDoorCenter(rB.centerZ - Math.sign(dz) * 2.0, rB.minZ, rB.maxZ);
          rA.doorOpenings[aEast ? 'east' : 'west'].push(zA);
          rB.doorOpenings[aEast ? 'west' : 'east'].push(zB);
          doorA = { x: exitX, y: yA, z: zA, side: aEast ? 'east' : 'west', yaw: Math.PI * 0.5 };
          doorB = { x: entryX, y: yB, z: zB, side: aEast ? 'west' : 'east', yaw: Math.PI * 0.5 };
          const wpA = { x: exitX + (aEast ? 2.0 : -2.0), y: yA, z: zA };
          const wpB = { x: entryX + (aEast ? -2.0 : 2.0), y: yB, z: zB };
          polyline = [{ x: exitX, y: yA, z: zA }, wpA, wpB, { x: entryX, y: yB, z: zB }];
        } else {
          const exitZ = aSouth ? rA.maxZ : rA.minZ;
          const entryZ = aSouth ? rB.minZ : rB.maxZ;
          const xA = clampDoorCenter(rA.centerX + Math.sign(dx) * 2.0, rA.minX, rA.maxX);
          const xB = clampDoorCenter(rB.centerX - Math.sign(dx) * 2.0, rB.minX, rB.maxX);
          rA.doorOpenings[aSouth ? 'south' : 'north'].push(xA);
          rB.doorOpenings[aSouth ? 'north' : 'south'].push(xB);
          doorA = { x: xA, y: yA, z: exitZ, side: aSouth ? 'south' : 'north', yaw: 0 };
          doorB = { x: xB, y: yB, z: entryZ, side: aSouth ? 'north' : 'south', yaw: 0 };
          const wpA = { x: xA, y: yA, z: exitZ + (aSouth ? 2.0 : -2.0) };
          const wpB = { x: xB, y: yB, z: entryZ + (aSouth ? -2.0 : 2.0) };
          polyline = [{ x: xA, y: yA, z: exitZ }, wpA, wpB, { x: xB, y: yB, z: entryZ }];
        }

        // Deflect diagonal midpoint cleanly if a third room sits along the straight chord
        const midPt = {
          x: (polyline[1].x + polyline[2].x) * 0.5,
          y: (yA + yB) * 0.5,
          z: (polyline[1].z + polyline[2].z) * 0.5,
        };
        const blocker = hitsOtherRoom(midPt.x, midPt.z, halfW + 1.5);
        if (blocker) {
          const detourX = midPt.x >= blocker.centerX ? blocker.maxX + halfW + 2.4 : blocker.minX - halfW - 2.4;
          const detourZ = midPt.z >= blocker.centerZ ? blocker.maxZ + halfW + 2.4 : blocker.minZ - halfW - 2.4;
          if (Math.abs(detourX - midPt.x) <= Math.abs(detourZ - midPt.z)) {
            midPt.x = detourX;
          } else {
            midPt.z = detourZ;
          }
          polyline.splice(2, 0, midPt);
        }

        // Discretize diagonal polyline into overlapping walkable stepped AABB slabs for 100% seamless walkability & Y tracking!
        for (let p = 0; p < polyline.length - 1; p++) {
          const p0 = polyline[p];
          const p1 = polyline[p + 1];
          const segLen = Math.hypot(p1.x - p0.x, p1.z - p0.z);
          const steps = Math.max(1, Math.ceil(segLen / 1.35));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const cx = p0.x + (p1.x - p0.x) * t;
            const cz = p0.z + (p1.z - p0.z) * t;
            const cy = snapQuarterVoxelM(p0.y + (p1.y - p0.y) * t);
            segments.push({
              minX: cx - halfW - 0.2,
              maxX: cx + halfW + 0.2,
              minZ: cz - halfW - 0.2,
              maxZ: cz + halfW + 0.2,
              y: cy,
              axis: 'diag',
            });
          }
        }
      } else if (Math.abs(dx) >= Math.abs(dz)) {
        const aEast = dx >= 0;
        const exitX = aEast ? rA.maxX : rA.minX;
        const entryX = aEast ? rB.minX : rB.maxX;
        const zA = clampDoorCenter(rA.centerZ, rA.minZ, rA.maxZ);
        const zB = clampDoorCenter(rB.centerZ, rB.minZ, rB.maxZ);
        let midX = Math.round((exitX + entryX) * 0.5);
        const blk = hitsOtherRoom(midX, (zA + zB) * 0.5, halfW + 1.2);
        if (blk) {
          midX = midX >= blk.centerX ? Math.round(blk.maxX + halfW + 2.5) : Math.round(blk.minX - halfW - 2.5);
        }

        rA.doorOpenings[aEast ? 'east' : 'west'].push(zA);
        rB.doorOpenings[aEast ? 'west' : 'east'].push(zB);
        doorA = { x: exitX, y: yA, z: zA, side: aEast ? 'east' : 'west', yaw: Math.PI * 0.5 };
        doorB = { x: entryX, y: yB, z: zB, side: aEast ? 'west' : 'east', yaw: Math.PI * 0.5 };
        polyline = [
          { x: exitX, y: yA, z: zA },
          { x: midX, y: snapQuarterVoxelM((yA + yB) * 0.5), z: zA },
          { x: midX, y: snapQuarterVoxelM((yA + yB) * 0.5), z: zB },
          { x: entryX, y: yB, z: zB },
        ];

        segments.push({
          minX: Math.min(exitX, midX) - 0.25,
          maxX: Math.max(exitX, midX) + halfW,
          minZ: zA - halfW,
          maxZ: zA + halfW,
          y: yA,
          yEnd: snapQuarterVoxelM((yA + yB) * 0.5),
          axis: 'x',
        });
        if (Math.abs(zB - zA) > 0.25) {
          segments.push({
            minX: midX - halfW,
            maxX: midX + halfW,
            minZ: Math.min(zA, zB) - halfW,
            maxZ: Math.max(zA, zB) + halfW,
            y: snapQuarterVoxelM((yA + yB) * 0.5),
            axis: 'z',
          });
        }
        segments.push({
          minX: Math.min(midX, entryX) - halfW,
          maxX: Math.max(midX, entryX) + 0.25,
          minZ: zB - halfW,
          maxZ: zB + halfW,
          y: yB,
          axis: 'x',
        });
      } else {
        const exitZ = aSouth ? rA.maxZ : rA.minZ;
        const entryZ = aSouth ? rB.minZ : rB.maxZ;
        const xA = clampDoorCenter(rA.centerX, rA.minX, rA.maxX);
        const xB = clampDoorCenter(rB.centerX, rB.minX, rB.maxX);
        let midZ = Math.round((exitZ + entryZ) * 0.5);
        const blk = hitsOtherRoom((xA + xB) * 0.5, midZ, halfW + 1.2);
        if (blk) {
          midZ = midZ >= blk.centerZ ? Math.round(blk.maxZ + halfW + 2.5) : Math.round(blk.minZ - halfW - 2.5);
        }

        rA.doorOpenings[aSouth ? 'south' : 'north'].push(xA);
        rB.doorOpenings[aSouth ? 'north' : 'south'].push(xB);
        doorA = { x: xA, y: yA, z: exitZ, side: aSouth ? 'south' : 'north', yaw: 0 };
        doorB = { x: xB, y: yB, z: entryZ, side: aSouth ? 'north' : 'south', yaw: 0 };
        polyline = [
          { x: xA, y: yA, z: exitZ },
          { x: xA, y: snapQuarterVoxelM((yA + yB) * 0.5), z: midZ },
          { x: xB, y: snapQuarterVoxelM((yA + yB) * 0.5), z: midZ },
          { x: xB, y: yB, z: entryZ },
        ];

        segments.push({
          minX: xA - halfW,
          maxX: xA + halfW,
          minZ: Math.min(exitZ, midZ) - 0.25,
          maxZ: Math.max(exitZ, midZ) + halfW,
          y: yA,
          axis: 'z',
        });
        if (Math.abs(xB - xA) > 0.25) {
          segments.push({
            minX: Math.min(xA, xB) - halfW,
            maxX: Math.max(xA, xB) + halfW,
            minZ: midZ - halfW,
            maxZ: midZ + halfW,
            y: snapQuarterVoxelM((yA + yB) * 0.5),
            axis: 'x',
          });
        }
        segments.push({
          minX: xB - halfW,
          maxX: xB + halfW,
          minZ: Math.min(midZ, entryZ) - halfW,
          maxZ: Math.max(midZ, entryZ) + 0.25,
          y: yB,
          axis: 'z',
        });
      }

      const corObj = {
        id: `corridor_${eIdx + 1}`,
        roomAId: rA.id,
        roomBId: rB.id,
        isSecret: edge.isSecret,
        isTriumphalBossApproach: false,
        corridorStyle,
        isDiagonalGallery: isDiagonalStyle,
        corridorWidthM,
        floorY: Math.min(yA, yB),
        yA,
        yB,
        polyline,
        doorA,
        doorB,
        segments,
      };
      corridors.push(corObj);
      rA.attachedDoors = rA.attachedDoors || [];
      rB.attachedDoors = rB.attachedDoors || [];
      rA.attachedDoors.push({ ...doorA, corridorId: corObj.id, neighborRoomId: rB.id, isSecret: edge.isSecret });
      rB.attachedDoors.push({ ...doorB, corridorId: corObj.id, neighborRoomId: rA.id, isSecret: edge.isSecret });
    }

    return corridors;
  }

  _selectBossForFloor(rankSpec, themeId, floorNumber, forcedBossId, role, rng, excludeId = null) {
    const resolvedForced = forcedBossId ? resolveDeepwellBossId(forcedBossId) : null;
    if (resolvedForced && LABYRINTH_BOSS_CATALOG[resolvedForced] && resolvedForced !== excludeId) {
      return LABYRINTH_BOSS_CATALOG[resolvedForced];
    }
    if (role === 'floor_boss' && floorNumber >= 1 && floorNumber <= 3) {
      const deepwellBossId = DEEPWELL_ECOLOGICAL_BOSS_IDS[floorNumber - 1];
      if (deepwellBossId && deepwellBossId !== excludeId && LABYRINTH_BOSS_CATALOG[deepwellBossId]) {
        return LABYRINTH_BOSS_CATALOG[deepwellBossId];
      }
    }
    const desiredSizes =
      role === 'miniboss'
        ? rankSpec.rank === 'SS' || rankSpec.rank === 'S'
          ? ['small', 'medium']
          : ['small']
        : floorNumber >= 5 && !rankSpec.preferredBossSizes.includes('large')
          ? [...rankSpec.preferredBossSizes, 'large']
          : rankSpec.preferredBossSizes;

    let pool = LABYRINTH_BOSS_LIST.filter(
      (b) => desiredSizes.includes(b.sizeTier) && b.id !== excludeId
    );
    if (pool.length === 0) {
      pool = LABYRINTH_BOSS_LIST.filter((b) => b.id !== excludeId);
    }
    const themedInSize = pool.filter((b) => b.preferredThemes.includes(themeId));
    if (themedInSize.length > 0) return rng.pick(themedInSize);
    const anyThemed = LABYRINTH_BOSS_LIST.filter(
      (b) => b.preferredThemes.includes(themeId) && b.id !== excludeId
    );
    return anyThemed.length > 0 ? rng.pick(anyThemed) : rng.pick(pool);
  }

  /**
   * Delegates 3D Micro-Voxel Room & Sanctum Shell Construction to the room's
   * assigned Polymorphic `LabyrinthSpaceArchetypeBase` subclass!
   */
  _buildRoom3DVoxelShell(room, theme, baseY, mats, rng = null) {
    const archetype =
      room.archetypeInstance ||
      (room.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE
        ? BOSS_SANCTUM_ARCHETYPE_INSTANCES[0]
        : REGULAR_ROOM_ARCHETYPE_INSTANCES[0]);
    return archetype.buildSpace3D(room, theme, baseY, mats, rng);
  }

  _buildCorridor3DVoxelShell(corridor, theme, baseY, mats) {
    const spanX = Math.abs((corridor.doorB?.x || 0) - (corridor.doorA?.x || 0));
    const spanZ = Math.abs((corridor.doorB?.z || 0) - (corridor.doorA?.z || 0));
    const isLongSpan = Math.max(spanX, spanZ) > 42;
    const vs = corridor.isTriumphalBossApproach || isLongSpan ? 0.50 : LABYRINTH_ROOM_VOXEL_SIZE;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const seg of corridor.segments) {
      if (seg.minX < minX) minX = seg.minX;
      if (seg.maxX > maxX) maxX = seg.maxX;
      if (seg.minZ < minZ) minZ = seg.minZ;
      if (seg.maxZ > maxZ) maxZ = seg.maxZ;
    }
    minX = Math.floor(minX * 4) / 4 - 0.75;
    maxX = Math.ceil(maxX * 4) / 4 + 0.75;
    minZ = Math.floor(minZ * 4) / 4 - 0.75;
    maxZ = Math.ceil(maxZ * 4) / 4 + 0.75;

    const yA = Number.isFinite(corridor.yA) ? corridor.yA : (corridor.floorY ?? baseY);
    const yB = Number.isFinite(corridor.yB) ? corridor.yB : (corridor.floorY ?? baseY);
    const minFloorY = Math.min(yA, yB);
    const maxFloorY = Math.max(yA, yB);
    const elevSpanV = Math.max(0, Math.ceil((maxFloorY - minFloorY) / vs));

    const sx = Math.max(4, Math.round((maxX - minX) / vs));
    const sz = Math.max(4, Math.round((maxZ - minZ) / vs));
    const baseFloorTopV = Math.max(3, Math.round(1.25 / vs));
    const isTrestleOrBridge =
      corridor.corridorStyle === 'elevated_trestle_bridge' ||
      corridor.corridorStyle === 'chasm_suspension_bridge';
    const isDiagGallery = Boolean(corridor.isDiagonalGallery);
    const archExtraV = isDiagGallery && !isTrestleOrBridge ? Math.round(3.5 / vs) : 0;
    const sy = baseFloorTopV + elevSpanV + Math.max(6, Math.round(2.25 / vs)) + archExtraV;
    const vol = new MicroVoxelVolume(sx, sy, sz);

    const halfW = (corridor.corridorWidthM || 4.0) * 0.5;
    const poly = Array.isArray(corridor.polyline) && corridor.polyline.length >= 2 ? corridor.polyline : null;

    // Precompute polyline cumulative length for smooth stepped ramp height & diagonal arch rib spacing
    let polyCumLen = null;
    let polyTotalLen = 1.0;
    if (poly) {
      polyCumLen = [0];
      let acc = 0;
      for (let i = 0; i < poly.length - 1; i++) {
        acc += Math.hypot(poly[i + 1].x - poly[i].x, poly[i + 1].z - poly[i].z);
        polyCumLen.push(acc);
      }
      polyTotalLen = Math.max(0.01, acc);
    }

    const samplePolylineMetric = (wx, wz) => {
      let bestDist = Infinity;
      let bestS = 0;
      let bestY = minFloorY;
      for (let i = 0; i < poly.length - 1; i++) {
        const ax = poly[i].x;
        const az = poly[i].z;
        const bx = poly[i + 1].x;
        const bz = poly[i + 1].z;
        const vxSeg = bx - ax;
        const vzSeg = bz - az;
        const lenSq = vxSeg * vxSeg + vzSeg * vzSeg;
        const t = lenSq > 1e-5 ? Math.max(0, Math.min(1, ((wx - ax) * vxSeg + (wz - az) * vzSeg) / lenSq)) : 0;
        const px = ax + vxSeg * t;
        const pz = az + vzSeg * t;
        const d = Math.hypot(wx - px, wz - pz);
        if (d < bestDist) {
          bestDist = d;
          bestS = polyCumLen[i] + Math.sqrt(lenSq) * t;
          bestY = poly[i].y + (poly[i + 1].y - poly[i].y) * t;
        }
      }
      return { dist: bestDist, sDist: bestS, yWorld: bestY };
    };

    const isInsideAnySeg = (wx, wz, expand = 0) => {
      for (const s of corridor.segments) {
        if (wx >= s.minX - expand && wx <= s.maxX + expand && wz >= s.minZ - expand && wz <= s.maxZ + expand) {
          return s;
        }
      }
      return null;
    };

    const timberA = 0x4a2f1d;
    const timberB = 0x362114;

    for (let vz = 0; vz < sz; vz++) {
      const wz = minZ + (vz + 0.5) * vs;
      for (let vx = 0; vx < sx; vx++) {
        const wx = minX + (vx + 0.5) * vs;

        if (isDiagGallery && poly) {
          const pm = samplePolylineMetric(wx, wz);
          const localTopV = Math.min(
            sy - 5,
            baseFloorTopV + Math.max(0, Math.round((pm.yWorld - minFloorY) / vs))
          );

          if (pm.dist <= halfW) {
            if (isTrestleOrBridge) {
              // High-Low Timber & Iron Trestle Catwalk / Suspension Chasm Bridge!
              const isCrossBeam = Math.floor(pm.sDist * 1.5) % 3 === 0;
              vol.set(
                vx,
                localTopV,
                vz,
                isCrossBeam ? theme.trimMetal : ((vx + vz) & 1) === 0 ? timberA : timberB,
                isCrossBeam ? MAT_METAL : MAT_MATTE
              );
              vol.set(vx, Math.max(0, localTopV - 1), vz, timberB, MAT_MATTE);
              // Under-bridge trestle support legs every 5.5m
              if (Math.abs((pm.sDist % 5.5) - 2.75) < vs * 0.85 && Math.abs(pm.dist - (halfW - 0.45)) < vs * 0.9) {
                vol.box(vx, 0, vz, vx, Math.max(0, localTopV - 2), vz, timberB, MAT_MATTE);
              }
            } else {
              // Diagonal Sea-Cavern / Ore-Vein Stepped Flagstone Gallery
              vol.box(vx, 0, vz, vx, Math.max(0, localTopV - 1), vz, shadeHexColor(theme.wallAlt, 0.65), MAT_MATTE);
              const sample = sampleAncientRunningBondFlagstone(vx, vz, sx, sz, theme, true);
              vol.set(vx, localTopV, vz, sample.color, sample.mat);
            }
          } else if (pm.dist <= halfW + 0.55) {
            if (isTrestleOrBridge) {
              // Trestle bridge iron-post & chain parapet railing + intermittent cold-fire/ember bridge beacons
              const isPost = Math.abs((pm.sDist % 3.2) - 1.6) < vs * 0.75;
              if (isPost) {
                vol.box(vx, Math.max(0, localTopV - 1), vz, vx, Math.min(sy - 1, localTopV + 3), vz, timberB, MAT_MATTE);
                if (Math.floor(pm.sDist / 3.2) % 2 === 0) {
                  vol.set(vx, Math.min(sy - 1, localTopV + 4), vz, theme.torchFlameHex, MAT_EMISSIVE);
                }
              } else {
                vol.set(vx, Math.min(sy - 1, localTopV + 2), vz, theme.trimMetal, MAT_METAL);
              }
            } else {
              // Low cutaway diagonal gallery ashlar curb + periodic diagonal stone arch ribs!
              for (let vy = 0; vy <= Math.min(sy - 2, localTopV + 2); vy++) {
                vol.set(vx, vy, vz, sampleGothicAshlarWallBlock(vx, vy, vz, theme), MAT_MATTE);
              }
              const innerTrim = pm.dist <= halfW + 0.30;
              vol.set(
                vx,
                Math.min(sy - 1, localTopV + 3),
                vz,
                innerTrim ? theme.trimMetal : theme.wallCutCap,
                innerTrim ? MAT_METAL : MAT_MATTE
              );
              // Periodic overhead diagonal stone rib Buttress springing on the back (-Z/-X) side
              if (
                archExtraV > 0 &&
                Math.abs((pm.sDist % 6.0) - 3.0) < vs * 0.65 &&
                wx + wz < (minX + maxX + minZ + maxZ) * 0.5
              ) {
                vol.box(
                  vx,
                  localTopV + 3,
                  vz,
                  vx,
                  Math.min(sy - 1, localTopV + 3 + archExtraV),
                  vz,
                  theme.pillarHex,
                  MAT_MATTE
                );
              }
            }
          }
          continue;
        }

        const hitSeg = isInsideAnySeg(wx, wz, 0);
        if (hitSeg) {
          const pm = poly ? samplePolylineMetric(wx, wz) : { yWorld: hitSeg.y ?? minFloorY };
          const localTopV = Math.min(
            sy - 4,
            baseFloorTopV + Math.max(0, Math.round(((pm.yWorld ?? minFloorY) - minFloorY) / vs))
          );
          vol.box(vx, 0, vz, vx, Math.max(0, localTopV - 1), vz, shadeHexColor(theme.wallAlt, 0.65), MAT_MATTE);
          const sample = sampleAncientRunningBondFlagstone(vx, vz, sx, sz, theme, true);
          vol.set(vx, localTopV, vz, sample.color, sample.mat);
        } else {
          const rimSeg = isInsideAnySeg(wx, wz, 0.55);
          if (rimSeg) {
            const pm = poly ? samplePolylineMetric(wx, wz) : { yWorld: rimSeg.y ?? minFloorY };
            const localTopV = Math.min(
              sy - 4,
              baseFloorTopV + Math.max(0, Math.round(((pm.yWorld ?? minFloorY) - minFloorY) / vs))
            );
            for (let vy = 0; vy <= localTopV + 2; vy++) {
              vol.set(vx, vy, vz, sampleGothicAshlarWallBlock(vx, vy, vz, theme), MAT_MATTE);
            }
            const innerTrim = Boolean(isInsideAnySeg(wx, wz, 0.30));
            vol.set(
              vx,
              Math.min(sy - 1, localTopV + 3),
              vz,
              innerTrim ? theme.trimMetal : theme.wallCutCap,
              innerTrim ? MAT_METAL : MAT_MATTE
            );
          }
        }
      }
    }

    const corGroup = buildVoxelMeshGroup(vol, vs, { x: minX, y: minFloorY - (baseFloorTopV + 1) * vs, z: minZ }, mats);
    corGroup.name = `LabyrinthCorridor_${corridor.id}_${corridor.corridorStyle || 'std'}`;

    const corLights = [];
    if (corridor.isTriumphalBossApproach && corridor.doorB) {
      const gateY = corridor.doorB.y ?? minFloorY;
      const hw = (corridor.corridorWidthM || 8.0) * 0.5;
      const bz = corridor.doorB.z + 3.2;
      for (const sgn of [-1, 1]) {
        const bx = corridor.doorB.x + sgn * Math.max(2.6, hw - 0.8);
        const torch = buildRoomDecorPropMesh('throne_brazier', theme, mats);
        torch.position.set(bx, gateY, bz);
        if (torch.userData?.sacredFlame) torch.userData.sacredFlame.visible = true;
        corGroup.add(torch);
        corLights.push({
          kind: 'triumphal_gate_beacon',
          roomId: corridor.roomBId,
          isThrone: true,
          alwaysLit: true,
          colorHex: theme.brazierLightHex || theme.torchFlameHex,
          intensity: 4.5,
          distance: 46.0,
          decay: 1.2,
          x: bx,
          y: gateY + 2.6,
          z: bz,
        });
      }
    }

    // Build elevation-accurate walkable slabs (subdividing sloped orthogonal segments when yA !== yB)
    const corSlabs = [];
    if (poly && Math.abs(yA - yB) > 0.05 && !isDiagGallery) {
      for (let i = 0; i < poly.length - 1; i++) {
        const p0 = poly[i];
        const p1 = poly[i + 1];
        const segLen = Math.hypot(p1.x - p0.x, p1.z - p0.z);
        const steps = Math.max(1, Math.ceil(segLen / 1.5));
        for (let st = 0; st <= steps; st++) {
          const t = st / steps;
          const cx = p0.x + (p1.x - p0.x) * t;
          const cz = p0.z + (p1.z - p0.z) * t;
          const cy = snapQuarterVoxelM(p0.y + (p1.y - p0.y) * t);
          corSlabs.push({
            kind: 'corridor_floor',
            corridorId: corridor.id,
            blocksHostiles: false,
            minX: cx - halfW - 0.35,
            maxX: cx + halfW + 0.35,
            minZ: cz - halfW - 0.35,
            maxZ: cz + halfW + 0.35,
            y: cy,
          });
        }
      }
    } else {
      for (const s of corridor.segments) {
        corSlabs.push({
          kind: 'corridor_floor',
          corridorId: corridor.id,
          blocksHostiles: false,
          minX: s.minX - 0.32,
          maxX: s.maxX + 0.32,
          minZ: s.minZ - 0.32,
          maxZ: s.maxZ + 0.32,
          y: Number.isFinite(s.y) ? s.y : minFloorY,
        });
      }
    }

    return { corGroup, corSlabs, corLights };
  }

  _isSafeCornerForDecorProp(room, wx, wz, blockingRects = [], minDoorClearance = 3.0) {
    if (wx < room.minX + 1.65 || wx > room.maxX - 1.65 || wz < room.minZ + 1.65 || wz > room.maxZ - 1.65) {
      return false;
    }
    if (room.archetypeInstance && !room.archetypeInstance.isPointSafeOnSlabs(wx, wz, [], blockingRects, room.hazardZones || [], 0.8)) {
      // Check against blocks/hazards directly
    }
    for (const h of room.hazardZones || []) {
      if (h.shape === 'rect' && wx >= h.minX - 0.7 && wx <= h.maxX + 0.7 && wz >= h.minZ - 0.7 && wz <= h.maxZ + 0.7) {
        return false;
      }
      if (h.shape === 'annulus') {
        const d = Math.hypot(wx - h.cx, wz - h.cz);
        if (d >= h.innerR - 0.8 && d <= h.outerR + 0.8) return false;
      }
    }
    for (const b of blockingRects) {
      if (b.roomId === room.id && wx + 0.85 >= b.minX && wx - 0.85 <= b.maxX && wz + 0.85 >= b.minZ && wz - 0.85 <= b.maxZ) {
        return false;
      }
    }
    if (room.archetypeInstance && room.archetypeInstance.evaluatePlanarSDF(wx - room.centerX, wz - room.centerZ, room) > -0.45) {
      return false;
    }
    for (const wxDoor of room.doorOpenings.north) {
      if (Math.hypot(wx - wxDoor, wz - room.minZ) < minDoorClearance) return false;
    }
    for (const wxDoor of room.doorOpenings.south) {
      if (Math.hypot(wx - wxDoor, wz - room.maxZ) < minDoorClearance) return false;
    }
    for (const wzDoor of room.doorOpenings.west) {
      if (Math.hypot(wx - room.minX, wz - wzDoor) < minDoorClearance) return false;
    }
    for (const wzDoor of room.doorOpenings.east) {
      if (Math.hypot(wx - room.maxX, wz - wzDoor) < minDoorClearance) return false;
    }
    return true;
  }

  _scatterGothicDungeonSetDressing(room, theme, originY, mats, rng, blockingRects) {
    if (room.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE) return; // Handled cleanly by BossSanctumArchetypeBase!

    const corners = [
      { x: room.minX + 2.35, z: room.minZ + 2.35, yaw: 0.35, wallYaw: 0 },
      { x: room.maxX - 2.35, z: room.minZ + 2.35, yaw: -0.45, wallYaw: 0 },
      { x: room.minX + 2.35, z: room.maxZ - 2.35, yaw: 0.85, wallYaw: Math.PI * 0.5 },
      { x: room.maxX - 2.35, z: room.maxZ - 2.35, yaw: -0.75, wallYaw: -Math.PI * 0.5 },
    ];

    const validCorners = corners.filter((c) => this._isSafeCornerForDecorProp(room, c.x, c.z, blockingRects, 3.1));
    if (validCorners.length === 0) return;

    if (
      room.type === LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE ||
      room.type === LABYRINTH_ROOM_TYPES.TRAP_GAUNTLET
    ) {
      const cageCount = Math.min(2, validCorners.length);
      for (let i = 0; i < cageCount; i++) {
        const c = validCorners[i];
        const cage = buildRoomDecorPropMesh('hanging_iron_cage', theme, mats);
        cage.position.set(c.x, originY + 2.85, c.z);
        room.meshGroup.add(cage);
      }
    }

    const propChoices =
      room.type === LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL || room.type === LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER
        ? ['glowing_rune_stele', 'fallen_pillar_rubble']
        : room.type === LABYRINTH_ROOM_TYPES.SAFE_HAVEN || room.type === LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA
          ? ['ancient_weapon_rack', 'glowing_rune_stele']
          : ['fallen_pillar_rubble', 'ancient_weapon_rack'];

    const shrineAnchor = room.safeSpawnAnchors?.shrine || { x: room.minX + 2.75, z: room.minZ + 2.75 };
    const maxToPlace = Math.min(2, validCorners.length);
    for (let i = 0; i < maxToPlace; i++) {
      const c = validCorners[validCorners.length - 1 - i];
      if (Math.hypot(c.x - shrineAnchor.x, c.z - shrineAnchor.z) < 1.9) continue;
      const kind = propChoices[i % propChoices.length];
      const prop = buildRoomDecorPropMesh(kind, theme, mats);
      prop.position.set(c.x, originY, c.z);
      prop.rotation.y = kind === 'ancient_weapon_rack' ? c.wallYaw : (rng ? rng.range(-0.6, 0.6) : c.yaw);
      room.meshGroup.add(prop);
      blockingRects.push({
        id: `decor_blk_${room.id}_${i}`,
        kind: 'dungeon_decor',
        roomId: room.id,
        active: true,
        minX: c.x - 0.48,
        maxX: c.x + 0.48,
        minZ: c.z - 0.48,
        maxZ: c.z + 0.48,
      });
    }
  }

  _populateRoomInteriorPropsAndEncounters(ctx) {
    const {
      room,
      floorNumber,
      rankKey,
      rankSpec,
      theme,
      originY,
      mats,
      rng,
      lootGen,
      floorMechPrefix,
      mechanismController,
      mechanisms,
      chests,
      brazierRefs,
      lightAnchors,
      floorBossSpec,
      miniBossSpec,
      bossSanctumSpec,
      onEntrancePad,
      onNextFloorPad,
      onBossDoors,
      onFloorBoss,
      onMiniBoss,
      blockingRects,
    } = ctx;

    const anchors = room.safeSpawnAnchors || {
      center: { x: room.centerX, y: originY, z: room.centerZ },
      focalFloorY: originY,
      prismLeft: { x: room.centerX - 2.6, y: originY, z: room.centerZ },
      prismRight: { x: room.centerX + 2.6, y: originY, z: room.centerZ },
      chestSlots: [
        { x: room.centerX - 2.7, y: originY, z: room.minZ + 3.2 },
        { x: room.centerX, y: originY, z: room.minZ + 3.2 },
        { x: room.centerX + 2.7, y: originY, z: room.minZ + 3.2 },
      ],
      trapSlots: [],
      ambushRing: [],
    };
    const focalY = anchors.focalFloorY ?? originY;

    const attachMech = (def) => {
      mechanisms.push(def);
      if (mechanismController) {
        const reg = mechanismController.registerDynamicMechanism(def, {
          parentGroup: room.meshGroup,
          materials: mats,
        });
        return reg?.mesh || null;
      }
      const mesh = buildMechanism3DMesh(def, mats);
      room.meshGroup.add(mesh);
      return mesh;
    };

    this._scatterGothicDungeonSetDressing(room, theme, originY, mats, rng, blockingRects);

    if (Array.isArray(room.attachedDoors)) {
      for (const d of room.attachedDoors) {
        if (d.isSecret && room.id < d.neighborRoomId) {
          const wallDef = {
            id: `${floorMechPrefix}secret_wall_${room.id}`,
            type: MECHANISM_TYPES.CRACKED_SECRET_WALL,
            categoryLabel: '隐藏宝库暗门',
            name: '符文封印裂隙暗门',
            settlementId: 'deepwell_labyrinth',
            worldPos: { x: d.x, y: originY, z: d.z },
            yaw: d.yaw,
            athleticsDC: rankSpec.trapDC + 1,
            maxHp: 22,
            unlocksReward: { xp: 120 },
          };
          attachMech(wallDef);
          room.secretWallMechId = wallDef.id;
          blockingRects.push({
            id: wallDef.id,
            kind: 'secret_wall',
            active: true,
            minX: d.x - 1.6,
            maxX: d.x + 1.6,
            minZ: d.z - 1.6,
            maxZ: d.z + 1.6,
          });
        }
      }
    }

    if (room.type === LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL) {
      const cPos = anchors.center;
      const pad = buildRoomDecorPropMesh('blue_teleport_pad', theme, mats);
      pad.position.set(cPos.x, cPos.y, cPos.z);
      room.meshGroup.add(pad);
      room.portalMesh = pad;
      lightAnchors.push({
        kind: 'entrance_portal_light',
        roomId: room.id,
        alwaysLit: true,
        colorHex: 0x38bdf8,
        intensity: 3.65,
        distance: 29.5,
        decay: 1.35,
        x: cPos.x,
        y: cPos.y + 2.15,
        z: cPos.z,
      });
      onEntrancePad({ x: cPos.x, y: cPos.y, z: Math.min(room.maxZ - 2.0, cPos.z + 1.75) });
      return;
    }

    if (room.type === LABYRINTH_ROOM_TYPES.SAFE_HAVEN) {
      const cPos = anchors.center;
      const sanctuary = buildRoomDecorPropMesh('safe_haven_sanctuary_set', theme, mats);
      sanctuary.position.set(cPos.x, cPos.y, cPos.z);
      room.meshGroup.add(sanctuary);
      room.sanctuaryMesh = sanctuary;

      blockingRects.push(
        {
          id: `haven_fountain_${room.id}`,
          kind: 'sanctuary_fountain',
          roomId: room.id,
          active: true,
          minX: cPos.x - 1.35,
          maxX: cPos.x - 0.30,
          minZ: cPos.z - 0.52,
          maxZ: cPos.z + 0.52,
        },
        {
          id: `haven_cauldron_${room.id}`,
          kind: 'sanctuary_cauldron',
          roomId: room.id,
          active: true,
          minX: cPos.x + 0.42,
          maxX: cPos.x + 1.28,
          minZ: cPos.z - 0.05,
          maxZ: cPos.z + 0.80,
        }
      );

      lightAnchors.push(
        {
          kind: 'safe_haven_bonfire',
          roomId: room.id,
          alwaysLit: true,
          colorHex: 0xff8529,
          intensity: 4.55,
          distance: 33.0,
          decay: 1.35,
          x: cPos.x + 0.85,
          y: cPos.y + 1.85,
          z: cPos.z + 0.38,
        },
        {
          kind: 'safe_haven_spring',
          roomId: room.id,
          alwaysLit: true,
          colorHex: 0x38bdf8,
          intensity: 3.25,
          distance: 28.5,
          decay: 1.35,
          x: cPos.x - 0.80,
          y: cPos.y + 2.05,
          z: cPos.z,
        }
      );
      return;
    }

    if (room.type === LABYRINTH_ROOM_TYPES.TRAP_GAUNTLET) {
      const allFiveTraps = [
        'pendulum_guillotine_blade_corridor',
        'poison_dart_relief_trap_wall',
        'collapsing_false_brick_pitfall',
        'necrotic_soul_siphon_totem_pillar',
        'magma_geyser_pressure_valve',
        'periodic_spike_flip_slab',
        'dragon_maw_flame_relief',
        'arcane_laser_barrier',
      ];
      const count = Math.min(5, Math.max(3, Math.floor((room.widthM - 4) / 3.0)));
      const picks = [];
      for (let i = 0; i < count; i++) {
        picks.push(allFiveTraps[(room.index + i) % allFiveTraps.length]);
      }

      const pickClearNorthBayX = (preferredX) => {
        const bays = [];
        for (let bx = room.minX + 4.0; bx <= room.maxX - 4.0; bx += 4.0) {
          if (!room.doorOpenings.north.some((dx) => Math.abs(dx - bx) < 2.8)) {
            bays.push(bx);
          }
        }
        if (bays.length === 0) return Math.max(room.minX + 3.2, Math.min(room.maxX - 3.2, preferredX));
        bays.sort((a, b) => Math.abs(a - preferredX) - Math.abs(b - preferredX));
        return bays[0];
      };

      for (let i = 0; i < picks.length; i++) {
        const archKey = picks[i];
        const safeSlot = anchors.trapSlots[i] || anchors.center;
        let tx = safeSlot.x;
        let ty = safeSlot.y;
        let tz = safeSlot.z;
        let trapYaw = Math.PI * 0.5;

        if (archKey === 'dragon_maw_flame_relief') {
          tx = pickClearNorthBayX(tx);
          tz = room.minZ + 1.28;
          ty = originY;
          trapYaw = 0;
        } else if (archKey === 'pressure_poison_dart_wall' || archKey === 'poison_dart_relief_trap_wall') {
          tx = pickClearNorthBayX(tx);
          tz = room.minZ + 2.82;
          ty = originY;
          trapYaw = 0;
        } else if (
          archKey === 'periodic_spike_flip_slab' ||
          archKey === 'collapsing_false_brick_pitfall' ||
          archKey === 'necrotic_soul_siphon_totem_pillar' ||
          archKey === 'magma_geyser_pressure_valve'
        ) {
          trapYaw = 0;
        }

        const trapDef = createLabyrinthTrapInstanceDef(
          archKey,
          `${floorMechPrefix}trap_${room.id}_${i + 1}`,
          { x: tx, y: ty, z: tz },
          {
            difficultyRank: rankKey,
            yaw: trapYaw,
            phaseOffset: i * 0.85,
          }
        );
        attachMech(trapDef);
        room.trapIds.push(trapDef.id);
      }
      return;
    }

    if (room.type === LABYRINTH_ROOM_TYPES.TREASURE_VAULT) {
      const cPos = anchors.center;
      for (const off of [
        { dx: -2.2, dz: -1.1 },
        { dx: 2.2, dz: -1.0 },
        { dx: 0.0, dz: 1.6 },
      ]) {
        const pile = buildRoomDecorPropMesh('treasure_gold_pile', theme, mats);
        pile.position.set(cPos.x + off.dx, cPos.y, cPos.z + off.dz);
        room.meshGroup.add(pile);
      }

      const chestCount = rng.int(2, 3);
      for (let c = 0; c < chestCount; c++) {
        const isMimic = c === chestCount - 1 && rng.chance(0.42);
        const slot = anchors.chestSlots[c] || {
          x: cPos.x + (c - 1) * 2.5,
          y: focalY,
          z: cPos.z - 1.5,
        };
        const chestMesh = buildRoomDecorPropMesh(
          isMimic ? 'mimic_treasure_chest' : 'ornate_treasure_chest',
          theme,
          mats
        );
        chestMesh.position.set(slot.x, slot.y, slot.z);
        room.meshGroup.add(chestMesh);

        blockingRects.push({
          id: `${floorMechPrefix}chest_blk_${room.id}_${c + 1}`,
          kind: 'treasure_chest',
          roomId: room.id,
          active: true,
          minX: slot.x - 0.52,
          maxX: slot.x + 0.52,
          minZ: slot.z - 0.42,
          maxZ: slot.z + 0.42,
        });

        const chestRecord = {
          id: `${floorMechPrefix}chest_${room.id}_${c + 1}`,
          roomId: room.id,
          worldPos: { x: slot.x, y: slot.y, z: slot.z },
          opened: false,
          isMimic,
          goldAmount: Math.round(rng.int(85, 190) * rankSpec.goldMultiplier),
          lootItem: lootGen.generateEquipment({
            tier: rankSpec.lootTier + 1,
            sourceRegion: theme.regionLootTag,
          }),
          mesh: chestMesh,
        };
        chests.push(chestRecord);
        room.chestIds.push(chestRecord.id);
      }

      lightAnchors.push({
        kind: 'vault_gold_glow',
        roomId: room.id,
        alwaysLit: true,
        colorHex: 0xffb340,
        intensity: 3.90,
        distance: 31.0,
        decay: 1.35,
        x: cPos.x,
        y: cPos.y + 2.45,
        z: cPos.z,
      });
      return;
    }

    if (room.type === LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE) {
      const cPos = anchors.center;
      const crystalDef = createLabyrinthTrapInstanceDef(
        MECHANISM_TYPES.ANTI_CRYSTAL_OBELISK,
        `${floorMechPrefix}anticrystal_${room.id}`,
        { x: cPos.x, y: cPos.y, z: cPos.z },
        { difficultyRank: rankKey }
      );
      attachMech(crystalDef);
      room.antiCrystalMechId = crystalDef.id;
      blockingRects.push({
        id: `${floorMechPrefix}anticrystal_blk_${room.id}`,
        kind: 'anti_crystal_obelisk',
        roomId: room.id,
        active: true,
        minX: cPos.x - 0.55,
        maxX: cPos.x + 0.55,
        minZ: cPos.z - 0.55,
        maxZ: cPos.z + 0.55,
      });

      lightAnchors.push({
        kind: 'anti_crystal_glow',
        roomId: room.id,
        alwaysLit: true,
        colorHex: 0xd946ef,
        intensity: 3.60,
        distance: 30.5,
        decay: 1.35,
        x: cPos.x,
        y: cPos.y + 2.35,
        z: cPos.z,
      });

      for (let dIdx = 0; dIdx < (room.attachedDoors || []).length; dIdx++) {
        const d = room.attachedDoors[dIdx];
        const gateId = `${floorMechPrefix}portcullis_${room.id}_${dIdx + 1}`;
        const gateDef = createLabyrinthTrapInstanceDef(
          MECHANISM_TYPES.PORTCULLIS_SLAM_GATE,
          gateId,
          { x: d.x, y: originY, z: d.z },
          { difficultyRank: rankKey, yaw: d.yaw, initialState: 'open' }
        );
        attachMech(gateDef);
        room.portcullisGateIds.push(gateId);
        blockingRects.push({
          id: gateId,
          kind: 'ambush_portcullis',
          roomId: room.id,
          active: false,
          minX: d.x - 1.75,
          maxX: d.x + 1.75,
          minZ: d.z - 1.75,
          maxZ: d.z + 1.75,
        });
      }

      room.guaranteedRelicReward = lootGen.generateEquipment({
        rarity: rankSpec.guaranteedRelicRarity,
        slot: 'relic',
        sourceRegion: theme.regionLootTag,
      });
      const waveCount = rng.int(3, 5);
      for (let w = 0; w < waveCount; w++) {
        const ambSlot = anchors.ambushRing[w % Math.max(1, anchors.ambushRing.length)] || cPos;
        room.hostileSpawns.push({
          id: `${floorMechPrefix}ambusher_${room.id}_${w + 1}`,
          nameZh: `${rankKey}阶反水晶精锐伏击者`,
          level: rankSpec.recommendedLevel,
          hp: Math.round(36 * rankSpec.hpMultiplier),
          maxHp: Math.round(36 * rankSpec.hpMultiplier),
          position: { ...ambSlot },
        });
      }
      return;
    }

    if (room.type === LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER) {
      const mirrorDef = createLabyrinthTrapInstanceDef(
        'astral_refraction_bronze_mirror_array',
        `${floorMechPrefix}astral_mirror_${room.id}`,
        { x: anchors.center.x, y: focalY, z: anchors.center.z - 1.6 },
        {
          difficultyRank: rankKey,
          initialDialIndex: 0,
          targetDialIndex: 2,
        }
      );
      attachMech(mirrorDef);
      room.prismIds.push(mirrorDef.id);

      const brazierDef = createLabyrinthTrapInstanceDef(
        'four_element_rune_brazier_sequence',
        `${floorMechPrefix}element_braziers_${room.id}`,
        { x: anchors.center.x, y: focalY, z: anchors.center.z + 1.8 },
        { difficultyRank: rankKey }
      );
      attachMech(brazierDef);
      if (!Array.isArray(room.puzzleIds)) room.puzzleIds = [];
      room.puzzleIds.push(mirrorDef.id, brazierDef.id);

      const slots = [anchors.prismLeft, anchors.prismRight];
      for (let p = 0; p < 2; p++) {
        const pPos = slots[p];
        const prismDef = createLabyrinthTrapInstanceDef(
          MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR,
          `${floorMechPrefix}prism_${room.id}_${p + 1}`,
          { x: pPos.x, y: pPos.y, z: pPos.z },
          {
            difficultyRank: rankKey,
            initialDialIndex: (p + 2) & 3,
            targetDialIndex: 1,
          }
        );
        attachMech(prismDef);
        room.prismIds.push(prismDef.id);
        blockingRects.push({
          id: `${floorMechPrefix}prism_blk_${room.id}_${p + 1}`,
          kind: 'prism_pillar',
          roomId: room.id,
          active: true,
          minX: pPos.x - 0.48,
          maxX: pPos.x + 0.48,
          minZ: pPos.z - 0.48,
          maxZ: pPos.z + 0.48,
        });
      }
      lightAnchors.push({
        kind: 'rune_prism_glow',
        roomId: room.id,
        alwaysLit: true,
        colorHex: 0x60a5fa,
        intensity: 3.50,
        distance: 29.5,
        decay: 1.35,
        x: anchors.center.x,
        y: focalY + 2.25,
        z: anchors.center.z,
      });
      return;
    }

    if (room.type === LABYRINTH_ROOM_TYPES.ELITE_MINIBOSS_ARENA) {
      const cPos = anchors.center;
      const miniEntity = this._createBossCombatEntity(
        miniBossSpec,
        rankSpec,
        floorNumber,
        { x: cPos.x, y: cPos.y, z: cPos.z },
        mats,
        true
      );
      room.meshGroup.add(miniEntity.mesh);
      if (miniEntity.telegraphMesh) room.meshGroup.add(miniEntity.telegraphMesh);
      lightAnchors.push({
        kind: 'elite_miniboss_key',
        roomId: room.id,
        alwaysLit: true,
        colorHex: theme.bossKeyLightHex || theme.brazierLightHex || 0xffc875,
        intensity: 3.85,
        distance: 33.5,
        decay: 1.32,
        x: cPos.x + 1.55,
        y: cPos.y + 4.15,
        z: cPos.z + 2.45,
      });
      onMiniBoss(miniEntity);
      return;
    }

    if (room.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE) {
      const sSpec = bossSanctumSpec || BossBodyScaleSanctumSolver.solveSanctumForBoss(floorBossSpec, { themeId });
      const scaleTier = sSpec.bossRoomScaleTier;
      const clearR = sSpec.clearCenterRadiusM;
      const lightThrow = sSpec.lightThrowDistanceM || 52.0;

      // 1. Monumental Triumphal Pointed-Arch Stone & Bronze Double-Door Gate (`8m~14m` wide x `10m~16m` tall for large+!)
      const entryDoor = (room.attachedDoors && room.attachedDoors[0]) || {
        x: room.centerX,
        z: room.maxZ,
        yaw: 0,
      };
      const doubleDoors = buildRoomDecorPropMesh(`triumphal_boss_arch_gate:${scaleTier}`, theme, mats);
      doubleDoors.position.set(entryDoor.x, originY, entryDoor.z);
      doubleDoors.rotation.y = entryDoor.yaw;
      room.meshGroup.add(doubleDoors);

      const barrierHalfW = Math.max(2.0, sSpec.doorwayWidthM * 0.52);
      const doorBarrier = {
        id: `${floorMechPrefix}boss_throne_double_door`,
        kind: 'boss_double_door',
        roomId: room.id,
        active: true,
        minX: entryDoor.x - barrierHalfW,
        maxX: entryDoor.x + barrierHalfW,
        minZ: entryDoor.z - 2.1,
        maxZ: entryDoor.z + 2.1,
      };
      onBossDoors(doubleDoors, doorBarrier);

      // 2. Monumental Royal Processional Runner Carpet sweeping down the central axis!
      const dais = room.throneDaisMetrics;
      const daisFrontZ = dais ? dais.tier1.maxZ : room.minZ + 6.5;
      const naveCarpetEndZ = room.maxZ - 2.6;
      const carpetScaleX = scaleTier === 'colossal_titan' ? 1.85 : scaleTier === 'huge_behemoth' ? 1.45 : 1.08;
      for (let cz = daisFrontZ + 1.25; cz <= naveCarpetEndZ; cz += 2.35) {
        const runner = buildRoomDecorPropMesh('royal_crimson_carpet_runner', theme, mats);
        runner.position.set(room.centerX, originY + 0.008, cz);
        runner.scale.set(carpetScaleX, 1, 1);
        room.meshGroup.add(runner);
      }

      // 3. Sovereign Throne & Flanking War-Banner Pillars on North Tier-3 Dais (strictly outside `clearCenterRadiusM`!)
      const topDaisY = dais ? dais.tier3.y : originY;
      const throneZ = room.minZ + 2.4;
      const throneScale = scaleTier === 'colossal_titan' ? 1.8 : scaleTier === 'huge_behemoth' ? 1.45 : 1.1;
      const throneMesh = buildRoomDecorPropMesh('gothic_sovereign_throne', theme, mats);
      throneMesh.scale.setScalar(throneScale);
      throneMesh.position.set(room.centerX, topDaisY, throneZ);
      room.meshGroup.add(throneMesh);
      blockingRects.push({
        id: `${floorMechPrefix}sovereign_throne_blk`,
        kind: 'sovereign_throne',
        roomId: room.id,
        active: true,
        minX: room.centerX - 1.15 * throneScale,
        maxX: room.centerX + 1.15 * throneScale,
        minZ: throneZ - 0.75 * throneScale,
        maxZ: throneZ + 0.75 * throneScale,
      });

      const bannerSpanX = dais ? Math.min(4.8, (dais.tier3.maxX - dais.tier3.minX) * 0.38) : 3.2;
      for (const sgn of [-1, 1]) {
        const bCol = buildRoomDecorPropMesh('throne_war_banner_pillar', theme, mats);
        bCol.scale.setScalar(Math.min(1.5, throneScale));
        const bx = room.centerX + sgn * bannerSpanX;
        bCol.position.set(bx, topDaisY, throneZ + 0.25);
        room.meshGroup.add(bCol);
        blockingRects.push({
          id: `${floorMechPrefix}throne_banner_blk_${sgn < 0 ? 'L' : 'R'}`,
          kind: 'throne_banner_pillar',
          roomId: room.id,
          active: true,
          minX: bx - 0.55,
          maxX: bx + 0.55,
          minZ: throneZ - 0.4,
          maxZ: throneZ + 0.65,
        });
      }

      // 4. 8 Sacred Braziers pushed strictly OUTSIDE the central `clearCenterRadiusM` combat arena so giant Bosses have 100% obstacle-free sweep!
      const brazierRingR =
        scaleTier === 'duelist'
          ? Math.max(8.2, clearR * 0.85)
          : Math.min(room.widthM * 0.46, clearR + (room.ringMoatMetrics ? 3.8 : 1.2));
      const brazierScale = scaleTier === 'colossal_titan' ? 1.85 : scaleTier === 'huge_behemoth' ? 1.5 : 1.1;
      const galleryBaseY =
        room.ringMoatMetrics && brazierRingR > room.ringMoatMetrics.outerR
          ? originY + room.ringMoatMetrics.galleryYOffset
          : originY;

      for (let row = 0; row < 4; row++) {
        // Arrange 4 symmetrical left/right pairs arcing around the outer processional ring from South -> North!
        const angOffset = 0.24 + (row / 3) * 0.52; // radians off N-S axis -> keeps South gate & North dais clear!
        const zDir = row < 2 ? 1 : -1;
        const localAng = zDir > 0 ? Math.PI * 0.5 - (0.30 + row * 0.36) : -Math.PI * 0.5 + (0.30 + (3 - row) * 0.36);

        for (const [sgn, sideIdx] of [[-1, 0], [1, 1]]) {
          const bx = room.centerX + sgn * Math.cos(localAng) * brazierRingR;
          const bz = room.centerZ + Math.sin(localAng) * brazierRingR;
          void angOffset;

          const brazier = buildRoomDecorPropMesh('throne_brazier', theme, mats);
          brazier.scale.setScalar(brazierScale);
          brazier.position.set(bx, galleryBaseY, bz);
          room.meshGroup.add(brazier);

          const brazierRef = {
            rowIndex: row,
            sideIndex: sideIdx,
            mesh: brazier,
            ignited: false,
            igniteDelaySec: row * 0.24,
            worldPos: { x: bx, y: galleryBaseY + 1.85 * brazierScale, z: bz },
          };
          brazierRefs.push(brazierRef);

          blockingRects.push({
            id: `${floorMechPrefix}brazier_blk_${row}_${sideIdx}`,
            kind: 'throne_brazier',
            roomId: room.id,
            radialDistanceM: Number(Math.hypot(bx - room.centerX, bz - room.centerZ).toFixed(2)),
            active: true,
            minX: bx - 0.52 * brazierScale,
            maxX: bx + 0.52 * brazierScale,
            minZ: bz - 0.52 * brazierScale,
            maxZ: bz + 0.52 * brazierScale,
          });

          lightAnchors.push({
            kind: 'throne_brazier_fire',
            roomId: room.id,
            isThrone: true,
            brazierRef,
            alwaysLit: false,
            emberIntensity: 2.2,
            colorHex: theme.brazierLightHex || theme.brazierFlameHex || 0xffa438,
            intensity: scaleTier === 'colossal_titan' || scaleTier === 'huge_behemoth' ? 5.85 : 4.95,
            distance: lightThrow,
            decay: scaleTier === 'colossal_titan' ? 1.08 : 1.22,
            x: bx,
            y: galleryBaseY + 2.5 * brazierScale,
            z: bz,
          });
        }
      }

      // 5. Place Floor Master Boss squarely inside the vast obstacle-free central arena (100% zero wall/pillar/throne clipping!)
      const bossFocusOffsetZ =
        scaleTier === 'duelist'
          ? -2.8
          : -Math.min(4.2, Math.max(1.5, (clearR - sSpec.bossRadius) * 0.18));
      const bossX = room.centerX;
      const bossZ = room.centerZ + bossFocusOffsetZ;
      const bossY = originY;

      const bossEntity = this._createBossCombatEntity(
        floorBossSpec,
        rankSpec,
        floorNumber,
        { x: bossX, y: bossY, z: bossZ },
        mats,
        false,
        sSpec
      );
      room.meshGroup.add(bossEntity.mesh);
      if (bossEntity.telegraphMesh) room.meshGroup.add(bossEntity.telegraphMesh);

      // Multi-Point Dramatic Chiaroscuro Boss Key + Back-Rim + Wide Sanctum Vault Fill Lights!
      const bossKeyHeight = Math.max(4.5, sSpec.bossHeight * 0.78 + 2.4);
      lightAnchors.push(
        {
          kind: 'throne_boss_front_key',
          roomId: room.id,
          isThrone: true,
          isBossKeyLight: true,
          alwaysLit: true,
          colorHex:
            theme.bossKeyLightHex ||
            mixHexColor(theme.brazierLightHex || 0xffa438, theme.brazierCoreHex || 0xfff7cc, 0.45),
          intensity: scaleTier === 'colossal_titan' ? 6.4 : scaleTier === 'huge_behemoth' ? 5.8 : 5.1,
          distance: lightThrow * 1.15,
          decay: scaleTier === 'colossal_titan' ? 1.05 : 1.18,
          x: bossX + Math.max(2.4, sSpec.bossRadius * 0.65),
          y: bossY + bossKeyHeight,
          z: bossZ + Math.max(3.6, sSpec.bossRadius * 0.95),
        },
        {
          kind: 'throne_sovereign_rim',
          roomId: room.id,
          isThrone: true,
          isBossRimLight: true,
          alwaysLit: true,
          colorHex: theme.rimLightHex || 0x58b8ff,
          intensity: scaleTier === 'colossal_titan' ? 5.4 : 4.35,
          distance: lightThrow * 1.1,
          decay: scaleTier === 'colossal_titan' ? 1.08 : 1.22,
          x: bossX - Math.max(2.2, sSpec.bossRadius * 0.6),
          y: bossY + bossKeyHeight + 1.8,
          z: bossZ - Math.max(3.2, sSpec.bossRadius * 0.9),
        }
      );

      onFloorBoss(bossEntity);

      // 6. Golden Next-Floor Ascent Portal positioned cleanly in front of the North Sovereign Dais (unlocked upon Boss defeat!)
      const ascentPad = buildRoomDecorPropMesh('next_floor_stair_portal', theme, mats);
      const padPos = {
        x: room.centerX,
        y: originY,
        z: Math.max(daisFrontZ + 2.4, room.centerZ - clearR * 0.68),
      };
      ascentPad.position.set(padPos.x, padPos.y, padPos.z);
      ascentPad.visible = false;
      room.meshGroup.add(ascentPad);
      room.nextFloorPortalMesh = ascentPad;
      onNextFloorPad(padPos);
    }
  }

  _createBossCombatEntity(bossSpec, rankSpec, floorNumber, pos, mats, isMiniBoss = false, sanctumSpec = null) {
    const floorScale = 1 + (floorNumber - 1) * 0.12;
    const roleMult = isMiniBoss ? 0.62 : 1.0;
    const maxHp = Math.max(
      60,
      Math.round(bossSpec.baseMaxHp * rankSpec.hpMultiplier * floorScale * roleMult)
    );
    const maxPoise = Math.max(
      45,
      Math.round(bossSpec.maxPoise * rankSpec.poiseMultiplier * (isMiniBoss ? 0.75 : 1.0))
    );
    const hpBars = isMiniBoss ? Math.max(2, bossSpec.hpBars - 1) : bossSpec.hpBars;

    const mesh = buildLabyrinthBoss3DMesh(bossSpec, { materials: mats });
    if (isMiniBoss) {
      mesh.scale.setScalar(bossSpec.scale * 0.88);
    }
    mesh.position.set(pos.x, pos.y, pos.z);

    const measured = BossBodyScaleSanctumSolver.measureBoss3DBoundingMetrics(bossSpec, { materials: mats });

    const telegraphProfile =
      BOSS_SWORD_SKILL_TELEGRAPH_PROFILES[bossSpec.id] ||
      BOSS_SWORD_SKILL_TELEGRAPH_PROFILES.boss_bellback;
    const telegraphMesh = buildBossSwordSkillTelegraph3D(bossSpec, { materials: mats });
    telegraphMesh.position.set(pos.x, pos.y, pos.z);
    if (isMiniBoss) {
      telegraphMesh.scale.setScalar(0.82);
    }

    return {
      id: `${isMiniBoss ? 'miniboss' : 'floorboss'}_f${floorNumber}_${bossSpec.id}`,
      bossId: bossSpec.id,
      name: bossSpec.nameZh,
      nameZh: bossSpec.nameZh,
      nameEn: bossSpec.nameEn,
      titleZh: bossSpec.titleZh,
      faction: 'hostile',
      isBoss: true,
      isMiniBoss,
      sizeTier: bossSpec.sizeTier,
      bodyScaleTier: measured.bodyScaleTier,
      bossRadius: Number((measured.bossRadius * (isMiniBoss ? 0.88 : 1.0)).toFixed(2)),
      bossHeight: Number((measured.bossHeight * (isMiniBoss ? 0.88 : 1.0)).toFixed(2)),
      bossRoomScaleTier: sanctumSpec?.bossRoomScaleTier || measured.bodyScaleTier,
      arenaRadius: sanctumSpec?.arenaRadius || null,
      ceilingHeight: sanctumSpec?.ceilingHeight || null,
      recommendedCameraDistance: sanctumSpec?.recommendedCameraDistance || null,
      sizeCategory: 'boss',
      level: rankSpec.recommendedLevel + (isMiniBoss ? 0 : 1),
      hp: maxHp,
      maxHp,
      hpBars,
      poise: maxPoise,
      maxPoise,
      baseAc: bossSpec.ac + (rankSpec.rank === 'SS' ? 2 : rankSpec.rank === 'S' ? 1 : 0),
      ac: bossSpec.ac + (rankSpec.rank === 'SS' ? 2 : rankSpec.rank === 'S' ? 1 : 0),
      speedMultiplier: 1.0,
      weaknesses: [...bossSpec.weaknesses],
      resistances: [...bossSpec.resistances],
      signatureSkills: bossSpec.signatureSkills,
      habitatZh: bossSpec.habitatZh || null,
      ecologyZh: bossSpec.ecologyZh || null,
      voxelAnatomyParts: bossSpec.voxelAnatomyParts || null,
      breakableParts:
        !isMiniBoss && bossSpec.breakablePartSpec
          ? {
              [bossSpec.breakablePartSpec.partId]: {
                partId: bossSpec.breakablePartSpec.partId,
                nameZh: bossSpec.breakablePartSpec.nameZh,
                hp: Math.max(40, Math.round(maxHp * (bossSpec.breakablePartSpec.partHpRatio || 0.32))),
                maxHp: Math.max(40, Math.round(maxHp * (bossSpec.breakablePartSpec.partHpRatio || 0.32))),
                armorReductionOnBreak: bossSpec.breakablePartSpec.armorReductionOnBreak || 3,
                poiseBreakDamage: bossSpec.breakablePartSpec.poiseBreakDamage || 90,
                broken: false,
              },
            }
          : {},
      phase2Spec: bossSpec.phase2Awakening,
      phase2Awakened: false,
      defeated: false,
      animState: 'idle',
      position: { ...pos },
      conditions: [],
      mesh,
      telegraphProfile,
      telegraphMesh,
      telegraphState: {
        phase: 'cooldown',
        pattern: telegraphProfile.pattern,
        skillNameZh: telegraphProfile.skillNameZh,
        yaw: 0,
        scaleMult: isMiniBoss ? 0.82 : 1.0,
        chargeElapsedSec: 0,
        windupDurationSec: telegraphProfile.phase1WindupSec,
        chargeRatio: 0,
        burstElapsedSec: 0,
        burstDurationSec: telegraphProfile.burstDurationSec,
        cooldownRemainingSec: isMiniBoss ? 0.9 : 0.45,
        isPhase2Combo: false,
        comboStepIndex: 0,
        comboTotalSteps: 1,
        comboLabelZh: null,
        baseAimYaw: 0,
        completedBurstsCount: 0,
      },
    };
  }

  _planSecretRelicVaultPlacement(rooms, corridors, rng) {
    const vaultW = 8;
    const vaultD = 8;
    const neckLen = 2;

    const preferredOrder = rooms
      .map((rm, idx) => ({
        idx,
        priority:
          rm.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE
            ? 99
            : rm.type === LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL
              ? 2
              : rm.type === LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE
                ? 1
                : 0,
        tie: rng.next(),
      }))
      .filter((c) => rooms[c.idx].type !== LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE)
      .sort((a, b) => a.priority - b.priority || a.tie - b.tie);

    const overlapsExisting = (minX, maxX, minZ, maxZ, ignoreRoomIdx) => {
      const pad = 0.75;
      for (let i = 0; i < rooms.length; i++) {
        if (i === ignoreRoomIdx) continue;
        const r = rooms[i];
        if (maxX + pad > r.minX && minX - pad < r.maxX && maxZ + pad > r.minZ && minZ - pad < r.maxZ) {
          return true;
        }
      }
      for (const cor of corridors) {
        for (const s of cor.segments) {
          if (maxX + pad > s.minX && minX - pad < s.maxX && maxZ + pad > s.minZ && minZ - pad < s.maxZ) {
            return true;
          }
        }
      }
      return false;
    };

    const sides = ['north', 'west', 'east', 'south'];

    for (const cand of preferredOrder) {
      const rm = rooms[cand.idx];
      for (const side of sides) {
        const isNS = side === 'north' || side === 'south';
        const spanLo = (isNS ? rm.minX : rm.minZ) + 3.5;
        const spanHi = (isNS ? rm.maxX : rm.maxZ) - 3.5;
        if (spanHi < spanLo) continue;

        const existingDoors = rm.doorOpenings[side] || [];
        const testCoords = [
          Math.round((spanLo + spanHi) * 0.5),
          Math.round(spanLo + 0.5),
          Math.round(spanHi - 0.5),
        ];

        for (const coord of testCoords) {
          if (coord < spanLo || coord > spanHi) continue;
          if (existingDoors.some((dc) => Math.abs(dc - coord) < 4.2)) continue;

          let minX = 0;
          let maxX = 0;
          let minZ = 0;
          let maxZ = 0;
          let neckMinX = 0;
          let neckMaxX = 0;
          let neckMinZ = 0;
          let neckMaxZ = 0;
          let doorWorldX = 0;
          let doorWorldZ = 0;
          let wallYaw = 0;

          if (side === 'north') {
            doorWorldX = coord;
            doorWorldZ = rm.minZ;
            wallYaw = 0;
            neckMinX = coord - 2.0;
            neckMaxX = coord + 2.0;
            neckMinZ = rm.minZ - neckLen;
            neckMaxZ = rm.minZ;
            minX = coord - vaultW * 0.5;
            maxX = coord + vaultW * 0.5;
            minZ = rm.minZ - neckLen - vaultD;
            maxZ = rm.minZ - neckLen;
          } else if (side === 'south') {
            doorWorldX = coord;
            doorWorldZ = rm.maxZ;
            wallYaw = 0;
            neckMinX = coord - 2.0;
            neckMaxX = coord + 2.0;
            neckMinZ = rm.maxZ;
            neckMaxZ = rm.maxZ + neckLen;
            minX = coord - vaultW * 0.5;
            maxX = coord + vaultW * 0.5;
            minZ = rm.maxZ + neckLen;
            maxZ = rm.maxZ + neckLen + vaultD;
          } else if (side === 'west') {
            doorWorldX = rm.minX;
            doorWorldZ = coord;
            wallYaw = Math.PI * 0.5;
            neckMinX = rm.minX - neckLen;
            neckMaxX = rm.minX;
            neckMinZ = coord - 2.0;
            neckMaxZ = coord + 2.0;
            minX = rm.minX - neckLen - vaultW;
            maxX = rm.minX - neckLen;
            minZ = coord - vaultD * 0.5;
            maxZ = coord + vaultD * 0.5;
          } else {
            doorWorldX = rm.maxX;
            doorWorldZ = coord;
            wallYaw = Math.PI * 0.5;
            neckMinX = rm.maxX;
            neckMaxX = rm.maxX + neckLen;
            neckMinZ = coord - 2.0;
            neckMaxZ = coord + 2.0;
            minX = rm.maxX + neckLen;
            maxX = rm.maxX + neckLen + vaultW;
            minZ = coord - vaultD * 0.5;
            maxZ = coord + vaultD * 0.5;
          }

          const unionMinX = Math.min(minX, neckMinX);
          const unionMaxX = Math.max(maxX, neckMaxX);
          const unionMinZ = Math.min(minZ, neckMinZ);
          const unionMaxZ = Math.max(maxZ, neckMaxZ);

          if (!overlapsExisting(unionMinX, unionMaxX, unionMinZ, unionMaxZ, cand.idx)) {
            return {
              hostRoomIndex: cand.idx,
              hostRoomId: rm.id,
              side,
              doorCoord: coord,
              doorWorldX,
              doorWorldZ,
              wallYaw,
              minX,
              maxX,
              minZ,
              maxZ,
              centerX: (minX + maxX) * 0.5,
              centerZ: (minZ + maxZ) * 0.5,
              neckMinX,
              neckMaxX,
              neckMinZ,
              neckMaxZ,
            };
          }
        }
      }
    }
    return null;
  }

  _buildSecretRelicVault3D(ctx) {
    const {
      plan,
      hostRoom,
      floorNumber,
      rankKey,
      rankSpec,
      theme,
      originY,
      mats,
      rng,
      lootGen,
      floorMechPrefix,
      mechanismController,
      floorGroup,
      walkableSlabs,
      blockingRects,
      mechanisms,
      chests,
    } = ctx;

    const vs = LABYRINTH_ROOM_VOXEL_SIZE;
    const widthM = plan.maxX - plan.minX;
    const depthM = plan.maxZ - plan.minZ;
    const sx = Math.round(widthM / vs);
    const sz = Math.round(depthM / vs);
    const sy = 20;
    const floorTopV = 3;

    const vol = new MicroVoxelVolume(sx, sy, sz);
    vol.box(0, 0, 0, sx - 1, floorTopV, sz - 1, (vx, vy, vz) => {
      if (vy < floorTopV) return theme.wallAlt;
      const border = vx <= 2 || vx >= sx - 3 || vz <= 2 || vz >= sz - 3;
      if (border) return 0x1e3a8a;
      const crossInlay = Math.abs(vx - (sx >> 1)) <= 1 || Math.abs(vz - (sz >> 1)) <= 1;
      if (crossInlay) return 0xd4af37;
      return sampleAncientRunningBondFlagstone(vx, vz, sx, sz, theme, false).color;
    }, MAT_MATTE);

    const backTopV = floorTopV + 15;
    const frontCutTopV = floorTopV + 5;
    vol.box(0, floorTopV + 1, 0, sx - 1, backTopV, 1, theme.wallMain, MAT_MATTE);
    vol.box(0, floorTopV + 1, 0, 1, backTopV, sz - 1, theme.wallMain, MAT_MATTE);
    vol.box(0, floorTopV + 1, sz - 2, sx - 1, frontCutTopV, sz - 1, theme.wallAlt, MAT_MATTE);
    vol.box(sx - 2, floorTopV + 1, 0, sx - 1, frontCutTopV, sz - 1, theme.wallAlt, MAT_MATTE);

    const entrySideOnVault =
      plan.side === 'north' ? 'south' : plan.side === 'south' ? 'north' : plan.side === 'west' ? 'east' : 'west';
    if (entrySideOnVault === 'south' || entrySideOnVault === 'north') {
      const z0 = entrySideOnVault === 'north' ? 0 : sz - 3;
      const z1 = entrySideOnVault === 'north' ? 2 : sz - 1;
      const cx = Math.round((plan.doorWorldX - plan.minX) / vs);
      vol.carve(cx - 7, floorTopV + 1, z0, cx + 7, backTopV, z1);
    } else {
      const x0 = entrySideOnVault === 'west' ? 0 : sx - 3;
      const x1 = entrySideOnVault === 'west' ? 2 : sx - 1;
      const cz = Math.round((plan.doorWorldZ - plan.minZ) / vs);
      vol.carve(x0, floorTopV + 1, cz - 7, x1, backTopV, cz + 7);
    }

    const vaultGroup = buildVoxelMeshGroup(vol, vs, { x: plan.minX, y: originY - 1.0, z: plan.minZ }, mats);
    vaultGroup.name = `SecretRelicVault_F${floorNumber}`;

    const nSx = Math.max(4, Math.round((plan.neckMaxX - plan.neckMinX) / vs));
    const nSz = Math.max(4, Math.round((plan.neckMaxZ - plan.neckMinZ) / vs));
    const neckVol = new MicroVoxelVolume(nSx, 8, nSz);
    neckVol.box(0, 0, 0, nSx - 1, floorTopV, nSz - 1, theme.floorBorder, MAT_MATTE);
    const neckGroup = buildVoxelMeshGroup(
      neckVol,
      vs,
      { x: plan.neckMinX, y: originY - 1.0, z: plan.neckMinZ },
      mats
    );
    neckGroup.name = `SecretRelicVaultNeck_F${floorNumber}`;
    vaultGroup.add(neckGroup);

    const pedestal = buildRoomDecorPropMesh('fallen_swordsman_relic_pedestal', theme, mats);
    pedestal.position.set(plan.centerX, originY, plan.centerZ - 0.8);
    vaultGroup.add(pedestal);

    const chestPos = { x: plan.centerX, y: originY, z: plan.centerZ + 1.5 };
    const relicChestMesh = buildRoomDecorPropMesh('secret_relic_swordsman_chest', theme, mats);
    relicChestMesh.position.set(chestPos.x, chestPos.y, chestPos.z);
    vaultGroup.add(relicChestMesh);

    for (const tx of [plan.minX + 1.8, plan.maxX - 1.8]) {
      const torch = buildRoomDecorPropMesh('wall_torch_sconce', theme, mats);
      torch.position.set(tx, originY + 2.0, plan.minZ + 0.55);
      vaultGroup.add(torch);
    }

    const wallMechId = `${floorMechPrefix}secret_relic_wall_${hostRoom.id}`;
    const wallDef = createLabyrinthTrapInstanceDef(
      'breakable_cracked_secret_vault_wall',
      wallMechId,
      { x: plan.doorWorldX, y: originY, z: plan.doorWorldZ },
      {
        difficultyRank: rankKey,
        yaw: plan.wallYaw,
      }
    );
    mechanisms.push(wallDef);
    let wallMechMesh = null;
    if (mechanismController) {
      const reg = mechanismController.registerDynamicMechanism(wallDef, {
        parentGroup: vaultGroup,
        materials: mats,
      });
      wallMechMesh = reg?.mesh || null;
    } else {
      wallMechMesh = buildMechanism3DMesh(wallDef, mats);
      vaultGroup.add(wallMechMesh);
    }

    const fissureOverlay = buildRoomDecorPropMesh('secret_fissure_wall_overlay', theme, mats);
    fissureOverlay.position.set(plan.doorWorldX, originY + 0.15, plan.doorWorldZ);
    fissureOverlay.rotation.y = plan.wallYaw;
    vaultGroup.add(fissureOverlay);

    floorGroup.add(vaultGroup);

    walkableSlabs.push(
      {
        kind: 'secret_relic_neck',
        roomId: `secret_vault_f${floorNumber}`,
        blocksHostiles: true,
        minX: plan.neckMinX - 0.35,
        maxX: plan.neckMaxX + 0.35,
        minZ: plan.neckMinZ - 0.35,
        maxZ: plan.neckMaxZ + 0.35,
        y: originY,
      },
      {
        kind: 'secret_relic_vault_floor',
        roomId: `secret_vault_f${floorNumber}`,
        blocksHostiles: true,
        minX: plan.minX + 0.55,
        maxX: plan.maxX - 0.55,
        minZ: plan.minZ + 0.55,
        maxZ: plan.maxZ - 0.55,
        y: originY,
      }
    );

    const wallBarrier = {
      id: wallMechId,
      kind: 'secret_relic_wall',
      isSecretRelicWall: true,
      active: true,
      minX: plan.doorWorldX - 1.65,
      maxX: plan.doorWorldX + 1.65,
      minZ: plan.doorWorldZ - 1.65,
      maxZ: plan.doorWorldZ + 1.65,
    };
    blockingRects.push(wallBarrier);

    const weaponRarityByRank = {
      E: 'rare',
      C: 'very_rare',
      A: 'very_rare',
      S: 'legendary',
      SS: 'legendary',
    };
    const guaranteedWeapon = lootGen.generateEquipment({
      rarity: weaponRarityByRank[rankKey] || 'very_rare',
      tier: Math.min(5, rankSpec.lootTier + 1),
      slot: 'mainHand',
      sourceRegion: theme.regionLootTag,
      craftOrigin: 'deepwell_vanguard_relic',
    });

    const pickedTomeTemplate =
      ANCIENT_SWORD_SKILL_TOMES[(floorNumber - 1 + rng.int(0, ANCIENT_SWORD_SKILL_TOMES.length - 1)) % ANCIENT_SWORD_SKILL_TOMES.length];
    const guaranteedSwordSkillTome = {
      ...pickedTomeTemplate,
      uid: `tome_f${floorNumber}_${pickedTomeTemplate.id}`,
      floorDiscovered: floorNumber,
    };

    const vaultChestId = `${floorMechPrefix}secret_relic_chest`;
    const chestRecord = {
      id: vaultChestId,
      roomId: `secret_vault_f${floorNumber}`,
      isSecretRelicVaultChest: true,
      worldPos: { ...chestPos },
      opened: false,
      isMimic: false,
      goldAmount: Math.round(rng.int(160, 280) * rankSpec.goldMultiplier),
      lootItem: guaranteedWeapon,
      ancientSwordSkillTome: guaranteedSwordSkillTome,
      mesh: relicChestMesh,
    };
    chests.push(chestRecord);

    return {
      id: `secret_relic_vault_f${floorNumber}`,
      nameZh: '深井先遣秘宝暗室',
      hostRoomId: hostRoom.id,
      side: plan.side,
      wallMechId,
      wallPos: { x: plan.doorWorldX, y: originY, z: plan.doorWorldZ },
      vaultCenterPos: { x: plan.centerX, y: originY, z: plan.centerZ },
      bounds: { minX: plan.minX, maxX: plan.maxX, minZ: plan.minZ, maxZ: plan.maxZ },
      wallSpotted: false,
      wallBreached: false,
      opened: false,
      chestId: vaultChestId,
      chestRecord,
      affixWeapon: guaranteedWeapon,
      ancientSwordSkillTome: guaranteedSwordSkillTome,
      goldAmount: chestRecord.goldAmount,
      wallBarrier,
      wallMechMesh,
      fissureOverlay,
      pedestalMesh: pedestal,
      vaultGroup,
    };
  }

  _populateSpecialFloorEncounter(ctx) {
    const { rooms, floorNumber, rankKey, rankSpec, theme, originY, mats, rng, lootGen } = ctx;
    const eventList = Object.values(LABYRINTH_SPECIAL_ENCOUNTER_EVENTS);
    const chosenSpec = eventList[(floorNumber - 1 + rng.int(0, eventList.length - 1)) % eventList.length];

    const hostRoom =
      rooms.find((r) => r.type === LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER) ||
      rooms.find((r) => r.type === LABYRINTH_ROOM_TYPES.SAFE_HAVEN) ||
      rooms.find((r) => r.type !== LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE && r.type !== LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL) ||
      rooms[0];

    const shrinePos = hostRoom.safeSpawnAnchors?.shrine
      ? { ...hostRoom.safeSpawnAnchors.shrine }
      : {
          x: hostRoom.minX + 2.6,
          y: originY,
          z: hostRoom.minZ + 2.6,
        };
    const shrineMesh = buildRoomDecorPropMesh(`special_encounter_shrine:${chosenSpec.accentHex}`, theme, mats);
    shrineMesh.position.set(shrinePos.x, shrinePos.y, shrinePos.z);
    if (hostRoom.meshGroup) {
      hostRoom.meshGroup.add(shrineMesh);
    }

    const bonusRelic = chosenSpec.grantsExtraRelic
      ? lootGen.generateEquipment({
          rarity: rankSpec.guaranteedRelicRarity,
          slot: 'relic',
          sourceRegion: theme.regionLootTag,
        })
      : null;

    return {
      id: `special_encounter_f${floorNumber}_${chosenSpec.id}`,
      eventId: chosenSpec.id,
      nameZh: chosenSpec.nameZh,
      bannerTitleZh: chosenSpec.bannerTitleZh,
      description: chosenSpec.description,
      roomId: hostRoom.id,
      difficultyRank: rankKey,
      worldPos: shrinePos,
      discovered: false,
      resolved: false,
      spec: chosenSpec,
      bonusRelic,
      mesh: shrineMesh,
    };
  }
}

/* ============================================================================
 * 9. SAO Multi-Bar HP Calculator (`computeSaoMultiBarHpSnapshot`)
 * ========================================================================== */

export function computeSaoMultiBarHpSnapshot(bossEntity) {
  if (!bossEntity) return null;
  const totalBars = Math.max(1, Number(bossEntity.hpBars) || 3);
  const maxHp = Math.max(1, Number(bossEntity.maxHp) || 100);
  const curHp = Math.max(0, Math.min(maxHp, Number(bossEntity.hp) || 0));
  const hpPerBar = maxHp / totalBars;

  const remainingBarsExact = curHp / hpPerBar;
  const activeBarNumber = curHp <= 0 ? 0 : Math.min(totalBars, Math.ceil(remainingBarsExact));
  const currentBarHp =
    curHp <= 0
      ? 0
      : curHp === maxHp
        ? Math.round(hpPerBar)
        : Math.round(curHp - (activeBarNumber - 1) * hpPerBar) || Math.round(hpPerBar);
  const currentBarRatio = hpPerBar > 0 ? Math.min(1, Math.max(0, currentBarHp / hpPerBar)) : 0;

  let barColorHex = SAO_HP_BAR_PALETTE[(Math.max(1, activeBarNumber) - 1) % SAO_HP_BAR_PALETTE.length];
  if (activeBarNumber === 1 && currentBarRatio <= 0.45) {
    barColorHex = '#ef4444';
  } else if (activeBarNumber === 1 && currentBarRatio <= 0.75) {
    barColorHex = '#eab308';
  }

  const poiseBroken = Array.isArray(bossEntity.conditions) && bossEntity.conditions.some((c) => c.id === 'stagger_break');

  return {
    bossId: bossEntity.bossId,
    nameZh: bossEntity.nameZh,
    titleZh: bossEntity.titleZh,
    sizeTier: bossEntity.sizeTier,
    bodyScaleTier: bossEntity.bodyScaleTier || 'duelist',
    bossRadius: bossEntity.bossRadius || 1.4,
    bossHeight: bossEntity.bossHeight || 4.5,
    bossRoomScaleTier: bossEntity.bossRoomScaleTier || bossEntity.bodyScaleTier || 'duelist',
    arenaRadius: bossEntity.arenaRadius || null,
    ceilingHeight: bossEntity.ceilingHeight || null,
    recommendedCameraDistance: bossEntity.recommendedCameraDistance || null,
    currentHp: curHp,
    maxHp,
    hpRatio: Number((curHp / maxHp).toFixed(4)),
    hpBarsTotal: totalBars,
    remainingBarsCount: activeBarNumber,
    currentBarHp,
    currentBarMaxHp: Math.round(hpPerBar),
    currentBarRatio: Number(currentBarRatio.toFixed(4)),
    barColorHex,
    poise: bossEntity.poise,
    maxPoise: bossEntity.maxPoise,
    poiseBroken,
    phase2Awakened: Boolean(bossEntity.phase2Awakened),
    phase2AuraActive: Boolean(
      bossEntity.phase2Awakened || bossEntity.mesh?.userData?.bossRig?.phase2AuraRingGroup?.visible
    ),
    phase2TitleZh: bossEntity.phase2Spec?.nameZh || null,
    telegraph: bossEntity.telegraphState
      ? {
          phase: bossEntity.telegraphState.phase,
          pattern: bossEntity.telegraphState.pattern,
          skillNameZh: bossEntity.telegraphState.skillNameZh,
          chargeRatio: Number((bossEntity.telegraphState.chargeRatio || 0).toFixed(3)),
          isPhase2Combo: Boolean(bossEntity.telegraphState.isPhase2Combo),
          comboStepIndex: bossEntity.telegraphState.comboStepIndex,
          comboTotalSteps: bossEntity.telegraphState.comboTotalSteps,
        }
      : null,
    weaknesses: [...(bossEntity.weaknesses || [])],
    defeated: Boolean(bossEntity.defeated || curHp <= 0),
  };
}

export const DUNGEON_OBSIDIAN_VOID_HEX = 0x16202a;
export const DUNGEON_CHIAROSCURO_LIGHT_POOL_SIZE = 10;
const DUNGEON_MAX_SANCTUM_LIGHT_POOL_SIZE = 16;
const DUNGEON_HEMI_SKY_HEX = 0x3a4b66;
const DUNGEON_HEMI_GROUND_HEX = 0x2a1f1a;
const DUNGEON_HEMI_INTENSITY = 0.68;
const DUNGEON_POINT_LIGHT_DECAY = 1.35;

/* ============================================================================
 * 10. `LabyrinthInstanceController3D`
 *     (Isolated Spatial Offset `offsetY = -65m`, Adaptive Boss Sanctum
 *      16-Light Wide-Throw Chiaroscuro Array & Far-Fog Attenuation,
 *      Zero-Clipping Walkability/Elevation, Save/Load & Guild Raid Hooks)
 * ========================================================================== */

export class LabyrinthInstanceController3D {
  constructor({
    scene = null,
    worldDirector = null,
    instanceOffset = { x: 2400, y: -65, z: 2400 },
    materials = null,
    onEvent = null,
  } = {}) {
    this.scene = scene;
    this.worldDirector = worldDirector;
    this.instanceOffset = {
      x: Number(instanceOffset?.x ?? 2400),
      y: Number(instanceOffset?.y ?? -65),
      z: Number(instanceOffset?.z ?? 2400),
    };
    this.materials = getSharedLabyrinthMaterials(materials);
    this.onEvent = typeof onEvent === 'function' ? onEvent : null;

    this.generator = new ProceduralLabyrinthGenerator3D('cinder-crown-v19-deepwell');
    this.mechanismController = new DungeonMechanismController({
      mechanisms: [],
      materials: this.materials,
      onEvent: (ev) => this._handleMechanismEvent(ev),
    });

    this.worldGateRoot = new THREE.Group();
    this.worldGateRoot.name = 'OpenWorldLabyrinthEntrances_12';
    this.instanceSceneRoot = new THREE.Group();
    this.instanceSceneRoot.name = 'IsolatedDeepwellLabyrinthInstanceRoot';

    // Adaptive Chiaroscuro PointLight Pool: 10 active lights in regular corridors, expanding automatically to 16 wide-throw lights in giant Boss Sanctums!
    this.dungeonLightingRoot = new THREE.Group();
    this.dungeonLightingRoot.name = 'DungeonChiaroscuroPointLightPool_16';
    this.dungeonHemiLight = new THREE.HemisphereLight(
      DUNGEON_HEMI_SKY_HEX,
      DUNGEON_HEMI_GROUND_HEX,
      0
    );
    this.dungeonHemiLight.name = 'DungeonFallbackHemisphereFill';
    this.dungeonHemiLight.position.set(0, 48, 0);
    this.dungeonHemiLight.visible = false;
    this.dungeonLightingRoot.add(this.dungeonHemiLight);

    this._pointLightPool = [];
    for (let i = 0; i < DUNGEON_MAX_SANCTUM_LIGHT_POOL_SIZE; i++) {
      const pl = new THREE.PointLight(0xffa438, 0, 32.0, DUNGEON_POINT_LIGHT_DECAY);
      pl.name = `DungeonChiaroscuroLight_${i}`;
      pl.castShadow = false;
      pl.visible = false;
      this.dungeonLightingRoot.add(pl);
      this._pointLightPool.push({
        index: i,
        light: pl,
        phaseOffset: i * 1.37,
        baseX: 0,
        baseY: 0,
        baseZ: 0,
        targetIntensity: 0,
      });
    }
    this.instanceSceneRoot.add(this.dungeonLightingRoot);

    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.worldGateRoot);
      this.scene.add(this.instanceSceneRoot);
    }

    this._savedOutdoorAtmosphere = null;
    this._dungeonBgColor = new THREE.Color(DUNGEON_OBSIDIAN_VOID_HEX);
    this._dungeonFogExp2 = new THREE.FogExp2(DUNGEON_OBSIDIAN_VOID_HEX, 0.0092);
    this._inBossSanctumVistaMode = false;

    this.entranceGateMeshes = new Map();
    this.activeSession = null;
    this.activeFloorData = null;
    this.savedFloorStates = new Map();
    this.unlockedSafeHavens = [];
    this.guildSubjugationLedger = [];
    this._elapsedSec = 0;
    this._brazierSequenceActive = false;
    this._brazierSequenceTimer = 0;
    this.mapDomainResolver = new MapDomainResolver({ discoveryRadiusMeters: 16.0 });
    this.fogMapModel = null;
    this._lastKnownPartyPositions = [];
  }

  _emit(type, payload = {}) {
    const evt = { type, timestamp: Date.now(), ...payload };
    if (this.onEvent) this.onEvent(evt);
    return evt;
  }

  _isFocusInMonumentalBossSanctum(focusX = null, focusZ = null) {
    const fd = this.activeFloorData;
    if (!fd) return false;
    if (fd.bossDoorRef?.opened && fd.currentPartyRoomId === fd.bossRoomId) return true;
    const bossRoom = fd.rooms?.find((r) => r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE);
    if (!bossRoom) return false;
    if (focusX !== null && focusZ !== null) {
      return (
        focusX >= bossRoom.minX - 6.0 &&
        focusX <= bossRoom.maxX + 6.0 &&
        focusZ >= bossRoom.minZ - 6.0 &&
        focusZ <= bossRoom.maxZ + 8.0
      );
    }
    return fd.currentPartyRoomId === bossRoom.id;
  }

  getRecommendedCameraConfig(focusPos = null) {
    const fd = this.activeFloorData;
    if (!fd) return { distance: 22.0, pitch: 0.62, bossRoomScaleTier: null };
    const fx = focusPos?.x ?? null;
    const fz = focusPos?.z ?? null;
    const inSanctum = this._isFocusInMonumentalBossSanctum(fx, fz);
    if (inSanctum && fd.bossSanctumSpec) {
      return {
        distance: fd.bossSanctumSpec.recommendedCameraDistance,
        pitch: fd.bossSanctumSpec.recommendedCameraPitch,
        bossRoomScaleTier: fd.bossSanctumSpec.bossRoomScaleTier,
        arenaRadius: fd.bossSanctumSpec.arenaRadius,
        ceilingHeight: fd.bossSanctumSpec.ceilingHeight,
      };
    }
    return {
      distance: 22.0,
      pitch: 0.62,
      bossRoomScaleTier: fd.bossRoomScaleTier || 'duelist',
      arenaRadius: fd.arenaRadius || 13.5,
      ceilingHeight: fd.ceilingHeight || 14.0,
    };
  }

  _activateDungeonSceneAtmosphere() {
    const sc = this.scene;
    if (!sc) return;

    if (!this._savedOutdoorAtmosphere) {
      const outdoorLights = [];
      if (Array.isArray(sc.children)) {
        for (const child of sc.children) {
          if (child?.isDirectionalLight || child?.isHemisphereLight || child?.isAmbientLight) {
            outdoorLights.push({
              light: child,
              isDirectional: Boolean(child.isDirectionalLight),
              isHemisphere: Boolean(child.isHemisphereLight),
              colorHex: child.color?.getHex?.() ?? 0xffffff,
              groundColorHex: child.groundColor?.getHex?.() ?? null,
              intensity: child.intensity,
            });
          }
        }
      }

      this._savedOutdoorAtmosphere = {
        backgroundRef: sc.background,
        backgroundIsColor: Boolean(sc.background?.isColor),
        backgroundHex: sc.background?.isColor ? sc.background.getHex() : null,
        fogRef: sc.fog,
        fogIsExp2: Boolean(sc.fog?.isFogExp2),
        fogIsLinear: Boolean(sc.fog?.isFog),
        fogColorHex: sc.fog?.color?.getHex?.() ?? null,
        fogDensity: typeof sc.fog?.density === 'number' ? sc.fog.density : null,
        fogNear: typeof sc.fog?.near === 'number' ? sc.fog.near : null,
        fogFar: typeof sc.fog?.far === 'number' ? sc.fog.far : null,
        prevOnBeforeRender: sc.onBeforeRender,
        prevOnAfterRender: sc.onAfterRender,
        outdoorLights,
      };

      const self = this;
      const prevBefore = sc.onBeforeRender;
      const prevAfter = sc.onAfterRender;
      let frameLightRestore = null;

      sc.onBeforeRender = function dungeonBeforeRenderHook(renderer, sceneObj, camera, renderTarget) {
        if (typeof prevBefore === 'function') {
          prevBefore.call(this, renderer, sceneObj, camera, renderTarget);
        }
        if (!self.isInsideLabyrinth()) return;

        self._applyObsidianBackgroundAndFogInPlace(sc);

        const activeStratum = self.activeFloorData?.stratumProfile || null;
        if (activeStratum) {
          // Preserve full F1..F6 subterranean skylight, hemisphere bounce & warm Golden Country daylight configured by SceneRenderer3D!
          frameLightRestore = null;
          return;
        }

        frameLightRestore = [];
        const inVistaSanctum = self._inBossSanctumVistaMode;
        const activeThemeForAtmo = LABYRINTH_ARCHITECTURAL_THEMES[self.activeFloorData?.themeId];
        const baseHemi = activeThemeForAtmo?.hemiIntensity ?? DUNGEON_HEMI_INTENSITY;
        const hemiSkyHex = activeThemeForAtmo?.hemiSkyHex ?? DUNGEON_HEMI_SKY_HEX;
        const hemiGroundHex = activeThemeForAtmo?.hemiGroundHex ?? DUNGEON_HEMI_GROUND_HEX;
        const hemiIntensity = inVistaSanctum ? Math.max(0.68, baseHemi + 0.22) : baseHemi;
        for (const entry of self._savedOutdoorAtmosphere?.outdoorLights || []) {
          const l = entry.light;
          if (!l) continue;
          frameLightRestore.push({
            light: l,
            colorHex: l.color?.getHex?.() ?? entry.colorHex,
            groundColorHex: l.groundColor?.getHex?.() ?? entry.groundColorHex,
            intensity: l.intensity,
          });
          const activeThemeObj = LABYRINTH_ARCHITECTURAL_THEMES[self.activeFloorData?.themeId];
          const topKeyHex = activeThemeObj?.ambientTopKeyHex || 0x7c93b8;
          if (entry.isDirectional) {
            l.color?.setHex?.(topKeyHex);
            l.intensity = Math.min(l.intensity, l.castShadow ? (inVistaSanctum ? 0.64 : 0.52) : 0.28);
          } else if (entry.isHemisphere) {
            l.color?.setHex?.(hemiSkyHex);
            l.groundColor?.setHex?.(hemiGroundHex);
            l.intensity = hemiIntensity;
          } else {
            l.intensity = Math.min(l.intensity, inVistaSanctum ? 0.38 : 0.30);
          }
        }
      };

      sc.onAfterRender = function dungeonAfterRenderHook(renderer, sceneObj, camera) {
        if (frameLightRestore) {
          for (const item of frameLightRestore) {
            if (item.light?.isHemisphereLight && self.isInsideLabyrinth()) {
              continue;
            }
            item.light.color?.setHex?.(item.colorHex);
            if (item.groundColorHex !== null && item.light.groundColor) {
              item.light.groundColor.setHex(item.groundColorHex);
            }
            item.light.intensity = item.intensity;
          }
          frameLightRestore = null;
        }
        if (typeof prevAfter === 'function') {
          prevAfter.call(this, renderer, sceneObj, camera);
        }
      };
    }

    this._applyObsidianBackgroundAndFogInPlace(sc);
    this._applyDungeonHemisphereFillInPlace();
  }

  _applyDungeonHemisphereFillInPlace() {
    const savedLights = this._savedOutdoorAtmosphere?.outdoorLights || [];
    const targetHemi = this._inBossSanctumVistaMode ? 0.82 : DUNGEON_HEMI_INTENSITY;
    let hasSceneHemi = false;
    for (const entry of savedLights) {
      if (entry.isHemisphere && entry.light) {
        hasSceneHemi = true;
        entry.light.color?.setHex?.(DUNGEON_HEMI_SKY_HEX);
        entry.light.groundColor?.setHex?.(DUNGEON_HEMI_GROUND_HEX);
        entry.light.intensity = targetHemi;
      }
    }
    if (this.dungeonHemiLight) {
      if (!hasSceneHemi) {
        this.dungeonHemiLight.color.setHex(DUNGEON_HEMI_SKY_HEX);
        this.dungeonHemiLight.groundColor.setHex(DUNGEON_HEMI_GROUND_HEX);
        this.dungeonHemiLight.intensity = targetHemi;
        this.dungeonHemiLight.visible = true;
      } else {
        this.dungeonHemiLight.visible = false;
        this.dungeonHemiLight.intensity = 0;
      }
    }
  }

  _applyObsidianBackgroundAndFogInPlace(sc) {
    if (!sc) return;
    const activeStratum = this.activeFloorData?.stratumProfile || null;
    const sIdx = Number(activeStratum?.stratumIndex) || 0;
    const activeThemeObj = LABYRINTH_ARCHITECTURAL_THEMES[this.activeFloorData?.themeId];

    const bgHex =
      sIdx === 1 ? 0x162428
        : sIdx === 2 ? 0x102834
        : sIdx === 3 ? 0x12262e
        : sIdx === 4 ? 0x241614
        : sIdx === 5 ? 0x4e6d8a
        : sIdx === 6 ? 0x1a1430
        : (activeStratum?.palette?.voidVaultHex || activeThemeObj?.voidFogHex || DUNGEON_OBSIDIAN_VOID_HEX);

    const fogHex =
      sIdx === 1 ? 0x1a2c30
        : sIdx === 2 ? 0x13303e
        : sIdx === 3 ? 0x162e38
        : sIdx === 4 ? 0x2b1b18
        : sIdx === 5 ? 0x6e7f78
        : sIdx === 6 ? 0x21193b
        : (activeStratum?.palette?.horizonFogHex || bgHex);

    const stratumFogDensity =
      sIdx === 5 ? 0.0046
        : sIdx === 1 ? 0.0050
        : sIdx === 3 ? 0.0054
        : sIdx === 4 ? 0.0054
        : sIdx === 2 ? 0.0056
        : sIdx === 6 ? 0.0060
        : null;

    this._dungeonBgColor.setHex(bgHex);
    this._dungeonFogExp2.color.setHex(fogHex);

    if (sc.background?.isColor) {
      sc.background.setHex(bgHex);
    } else {
      sc.background = this._dungeonBgColor.clone();
    }

    // Automatically widen far-fog falloff when inside or gazing into a monumental Boss Sanctum so the entire 64m~92m hall is visible!
    const sSpec = this.activeFloorData?.bossSanctumSpec;
    const inVista = Boolean(this._inBossSanctumVistaMode && sSpec);
    const baseDensity = stratumFogDensity ?? (activeThemeObj?.fogDensity || 0.0092);
    const targetDensity = inVista ? Math.min(baseDensity, sSpec.fogDensityInSanctum) : baseDensity;
    const targetNear = inVista ? sSpec.fogNearInSanctum : 28;
    const targetFar = inVista ? sSpec.fogFarInSanctum : 185;

    this._dungeonFogExp2.density = targetDensity;
    if (sc.fog?.isFogExp2) {
      sc.fog.color.setHex(fogHex);
      sc.fog.density = targetDensity;
    } else if (sc.fog?.isFog) {
      sc.fog.color.setHex(fogHex);
      sc.fog.near = targetNear;
      sc.fog.far = targetFar;
    } else {
      sc.fog = this._dungeonFogExp2;
    }
  }

  _restoreOutdoorSceneAtmosphere() {
    for (const slot of this._pointLightPool) {
      slot.light.visible = false;
      slot.light.intensity = 0;
    }
    if (this.dungeonHemiLight) {
      this.dungeonHemiLight.visible = false;
      this.dungeonHemiLight.intensity = 0;
    }
    this._inBossSanctumVistaMode = false;

    const sc = this.scene;
    const saved = this._savedOutdoorAtmosphere;
    if (!sc || !saved) {
      this._savedOutdoorAtmosphere = null;
      return;
    }

    sc.onBeforeRender = saved.prevOnBeforeRender;
    sc.onAfterRender = saved.prevOnAfterRender;

    if (saved.backgroundIsColor && saved.backgroundHex !== null) {
      if (saved.backgroundRef?.isColor) {
        saved.backgroundRef.setHex(saved.backgroundHex);
        sc.background = saved.backgroundRef;
      } else {
        sc.background = new THREE.Color(saved.backgroundHex);
      }
    } else {
      sc.background = saved.backgroundRef;
    }

    if (saved.fogRef) {
      if (saved.fogColorHex !== null && saved.fogRef.color?.setHex) {
        saved.fogRef.color.setHex(saved.fogColorHex);
      }
      if (saved.fogIsExp2 && saved.fogDensity !== null) {
        saved.fogRef.density = saved.fogDensity;
      } else if (saved.fogIsLinear) {
        if (saved.fogNear !== null) saved.fogRef.near = saved.fogNear;
        if (saved.fogFar !== null) saved.fogRef.far = saved.fogFar;
      }
      sc.fog = saved.fogRef;
    } else {
      sc.fog = null;
    }

    for (const entry of saved.outdoorLights) {
      if (!entry.light) continue;
      entry.light.color?.setHex?.(entry.colorHex);
      if (entry.groundColorHex !== null && entry.light.groundColor) {
        entry.light.groundColor.setHex(entry.groundColorHex);
      }
      entry.light.intensity = entry.intensity;
    }

    this._savedOutdoorAtmosphere = null;
  }

  _updateDungeonChiaroscuroPointLights(elapsedSec, partyUnits = []) {
    if (!this.activeFloorData) return;
    const anchors = this.activeFloorData.lightAnchors || [];
    if (anchors.length === 0) return;

    const leader = partyUnits[0];
    const focusX = leader?.position?.x ?? this.activeFloorData.entranceSpawnPos.x;
    const focusZ = leader?.position?.z ?? this.activeFloorData.entranceSpawnPos.z;
    const floorBoss = this.activeFloorData.floorBoss;
    const sSpec = this.activeFloorData.bossSanctumSpec;

    const activeRoom = this.getRoomAt(focusX, focusZ);
    const activeRoomId = activeRoom?.id || this.activeFloorData.currentPartyRoomId || null;

    const inBossVista =
      this._isFocusInMonumentalBossSanctum(focusX, focusZ) ||
      Boolean(this.activeFloorData.bossDoorRef?.opened && floorBoss && Math.hypot(focusX - floorBoss.position.x, focusZ - floorBoss.position.z) <= (sSpec?.widthM || 44) * 0.9);
    this._inBossSanctumVistaMode = inBossVista;

    // Dynamically expand active PointLight array when inside a Giant Boss Sanctum (`10` -> up to `16` wide-throw lights)!
    const activeLightBudget = inBossVista
      ? Math.min(this._pointLightPool.length, sSpec?.activeLightBudget || 14)
      : DUNGEON_CHIAROSCURO_LIGHT_POOL_SIZE;

    const bossDetectRadius = inBossVista ? Math.max(56.0, (sSpec?.widthM || 44) * 0.85) : 46.0;

    const scored = [];
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const dist = Math.hypot(a.x - focusX, a.z - focusZ);
      const activeLit = a.brazierRef ? a.brazierRef.ignited : Boolean(a.alwaysLit);
      const effIntensity = activeLit ? a.intensity : (a.emberIntensity || 0);
      if (effIntensity <= 0.05) continue;

      let priority = effIntensity * 9.5 - dist * (inBossVista && a.isThrone ? 0.55 : 1.0);
      if (a.isBossKeyLight) {
        priority += dist <= bossDetectRadius ? 76 : 26;
      } else if (a.isBossRimLight) {
        priority += dist <= bossDetectRadius ? 64 : 20;
      } else if (a.kind === 'sanctum_perimeter_beacon' && inBossVista) {
        priority += 34;
      } else if (a.brazierRef) {
        priority += (a.brazierRef.ignited ? 22 : 10) + (a.brazierRef.rowIndex === 3 ? 5 : 0);
      } else if ((a.kind === 'wall_torch' || a.kind === 'nave_pillar_torch') && a.roomId === activeRoomId) {
        priority += 19;
      } else if (
        a.kind === 'elite_miniboss_key' ||
        a.kind === 'safe_haven_bonfire' ||
        a.kind === 'entrance_portal_light' ||
        a.kind === 'astrolabe_celestial_light' ||
        a.kind === 'foundry_crucible_glow'
      ) {
        priority += 20;
      }

      scored.push({ anchor: a, effIntensity, priority });
    }

    scored.sort((a, b) => b.priority - a.priority);

    const maxBrazierPrimarySlots = inBossVista ? 6 : 5;
    const selected = [];
    const overflowBraziers = [];
    let brazierCount = 0;
    for (let i = 0; i < scored.length && selected.length < activeLightBudget; i++) {
      const item = scored[i];
      if (item.anchor.kind === 'throne_brazier_fire') {
        if (brazierCount < maxBrazierPrimarySlots) {
          selected.push(item);
          brazierCount++;
        } else {
          overflowBraziers.push(item);
        }
      } else {
        selected.push(item);
      }
    }
    for (let i = 0; i < overflowBraziers.length && selected.length < activeLightBudget; i++) {
      selected.push(overflowBraziers[i]);
    }

    for (let s = 0; s < this._pointLightPool.length; s++) {
      const slot = this._pointLightPool[s];
      const picked = s < activeLightBudget ? selected[s] : null;
      if (!picked) {
        slot.light.visible = false;
        slot.light.intensity = 0;
        continue;
      }

      const anc = picked.anchor;
      let hex = anc.colorHex;
      let p2Boost = 1.0;
      if (floorBoss?.phase2Awakened && floorBoss?.phase2Spec?.auraHex) {
        if (anc.isBossRimLight) {
          hex = floorBoss.phase2Spec.auraHex;
          p2Boost = 1.14;
        } else if (anc.isBossKeyLight) {
          hex = mixHexColor(anc.colorHex, floorBoss.phase2Spec.auraHex, 0.24);
          p2Boost = 1.10;
        }
      }

      const ph = slot.phaseOffset;
      const isSteadyBossKey = Boolean(anc.isBossKeyLight);
      const breath = isSteadyBossKey
        ? 1.0 + Math.sin(elapsedSec * 4.2 + ph) * 0.042
        : 1.0 +
          Math.sin(elapsedSec * 6.4 + ph) * 0.102 +
          Math.sin(elapsedSec * 13.8 + ph * 1.9) * 0.045;
      const swayAmp = isSteadyBossKey ? 0.012 : 0.035;
      const swayX = Math.sin(elapsedSec * 5.2 + ph) * swayAmp;
      const swayZ = Math.cos(elapsedSec * 4.7 + ph) * swayAmp;

      slot.light.visible = true;
      slot.light.color.setHex(hex);
      slot.light.distance = anc.distance || 30.0;
      slot.light.decay = anc.decay ?? DUNGEON_POINT_LIGHT_DECAY;
      slot.light.intensity = picked.effIntensity * p2Boost * breath;
      slot.light.position.set(anc.x + swayX, anc.y, anc.z + swayZ);
    }
  }

  _handleMechanismEvent(ev) {
    if (!this.activeFloorData) return;
    if (ev.ancientRelic) {
      if (!Array.isArray(this.claimedAncientRelics)) this.claimedAncientRelics = [];
      if (!this.claimedAncientRelics.some((r) => r.mechanismId === ev.mechanismId)) {
        this.claimedAncientRelics.push({
          mechanismId: ev.mechanismId,
          floorNumber: this.activeFloorData.floorNumber,
          methodTag: ev.methodTag || ev.eventType,
          ...ev.ancientRelic,
        });
      }
    }
    if (
      ev.eventType === 'puzzle_solved' ||
      ev.eventType === 'dial_solved' ||
      ev.eventType === 'wall_shattered' ||
      ev.eventType === 'trap_disarmed' ||
      ev.eventType === 'winch_toggled'
    ) {
      for (const blk of this.activeFloorData.blockingRects) {
        if (blk.id === ev.mechanismId) {
          blk.active = ev.state === 'closed' || ev.state === 'locked';
        }
      }
    }
    if (ev.eventType === 'dial_solved' || ev.eventType === 'puzzle_solved') {
      for (const rm of this.activeFloorData.rooms) {
        if (rm.type === LABYRINTH_ROOM_TYPES.RUNE_PUZZLE_CHAMBER && rm.prismIds.length > 0 && !rm.puzzleSolved) {
          const allSolved = rm.prismIds.every((pid) => this.mechanismController.getMechanismState(pid)?.solved);
          if (allSolved) {
            rm.puzzleSolved = true;
            this._unlockSecretWallsOnFloor();
            this._emit('rune_puzzle_chamber_solved', {
              roomId: rm.id,
              floorNumber: this.activeFloorData.floorNumber,
              message: '星轨折光铜镜与棱镜光束完全共鸣，隐藏宝库裂隙暗门轰然洞开！',
            });
          }
        }
      }
    }
    if (ev.eventType === 'wall_shattered') {
      const vault = this.activeFloorData.secretRelicVault;
      if (vault && vault.wallMechId === ev.mechanismId && !vault.wallBreached) {
        this._applySecretRelicWallBreachVisuals(vault, 'attack');
      }
    }
  }

  interactWithLabyrinthMechanism(mechId, actor = null, actionSpec = {}) {
    return this.mechanismController.interact(mechId, actor, actionSpec);
  }

  evaluatePartyTrapStep(unit, nextPos = null, options = {}) {
    return this.mechanismController.evaluateMovementStep(unit, nextPos, options);
  }

  getFloorPuzzlesAndTrapsSnapshot() {
    if (!this.activeFloorData) return null;
    const summary = this.activeFloorData.puzzlesAndTrapsSummary || null;
    const states = (summary?.mechanismIds || []).map((id) => {
      const st = this.mechanismController.getMechanismState(id);
      return st
        ? {
            id: st.id,
            type: st.type,
            archetypeId: st.def?.archetypeId || st.type,
            name: st.name,
            state: st.state,
            solved: st.solved,
            disarmed: st.disarmed,
            shattered: st.shattered,
            passable: st.passable,
            resolutionMethod: st.resolutionMethod || null,
          }
        : null;
    }).filter(Boolean);
    return {
      floorNumber: this.activeFloorData.floorNumber,
      summary,
      mechanisms: states,
      claimedAncientRelics: Array.isArray(this.claimedAncientRelics) ? [...this.claimedAncientRelics] : [],
    };
  }

  _unlockSecretWallsOnFloor() {
    if (!this.activeFloorData) return;
    for (const blk of this.activeFloorData.blockingRects) {
      if (blk.kind === 'secret_wall') {
        blk.active = false;
        const st = this.mechanismController.getMechanismState(blk.id);
        if (st) {
          st.shattered = true;
          st.state = 'shattered';
          st.passable = true;
          this.mechanismController._syncMeshVisualState(st);
        }
      }
    }
  }

  spawnWorldEntranceGates(parentGroup = this.worldGateRoot, worldDirector = this.worldDirector) {
    const container = parentGroup || this.worldGateRoot;
    const created = [];
    for (const spec of WORLD_LABYRINTH_ENTRANCES) {
      let gateMesh = this.entranceGateMeshes.get(spec.id);
      if (!gateMesh) {
        let wy = spec.worldPos.y;
        if (worldDirector && typeof worldDirector.getWalkableY === 'function') {
          const sampledY = worldDirector.getWalkableY(spec.worldPos.x, spec.worldPos.z, wy);
          if (Number.isFinite(sampledY)) wy = sampledY;
        }
        gateMesh = buildLabyrinthEntranceGate3D(
          { ...spec, worldPos: { x: spec.worldPos.x, y: wy, z: spec.worldPos.z } },
          this.materials
        );
        this.entranceGateMeshes.set(spec.id, gateMesh);
      }
      if (container && typeof container.add === 'function' && gateMesh.parent !== container) {
        container.add(gateMesh);
      }
      created.push(gateMesh);
    }
    return created;
  }

  findNearestEntranceGate(pos, maxRadiusM = 4.2) {
    if (!pos) return null;
    let best = null;
    let bestD = maxRadiusM;
    for (const spec of WORLD_LABYRINTH_ENTRANCES) {
      const mesh = this.entranceGateMeshes.get(spec.id);
      const gx = mesh ? mesh.position.x : spec.worldPos.x;
      const gz = mesh ? mesh.position.z : spec.worldPos.z;
      const d = Math.hypot((Number(pos.x) || 0) - gx, (Number(pos.z) || 0) - gz);
      if (d <= bestD) {
        bestD = d;
        best = { spec, distance: Number(d.toFixed(2)) };
      }
    }
    return best;
  }

  isInsideLabyrinth() {
    return Boolean(this.activeSession && this.activeFloorData);
  }

  enterLabyrinth(entranceIdOrCustom = 'gate_mill_gorge_starter_rift', partyUnits = []) {
    const startMs = Date.now();
    const spec =
      typeof entranceIdOrCustom === 'string'
        ? WORLD_LABYRINTH_ENTRANCES_BY_ID[entranceIdOrCustom] || WORLD_LABYRINTH_ENTRANCES[0]
        : {
            id: entranceIdOrCustom.id || 'custom_labyrinth_rift',
            nameZh: entranceIdOrCustom.nameZh || '深井未知裂隙迷宫',
            regionId: entranceIdOrCustom.regionId || 'anchor_mill_gorge',
            worldPos: entranceIdOrCustom.worldPos || { x: -16.5, y: 8.5, z: -15.5 },
            sizeTier: entranceIdOrCustom.sizeTier || 'medium',
            difficultyRank: entranceIdOrCustom.difficultyRank || 'C',
            themeId: entranceIdOrCustom.themeId || 'mossy_ancient_stone',
            totalFloors: entranceIdOrCustom.totalFloors || 3,
            featuredBossId: entranceIdOrCustom.featuredBossId || null,
            seed: entranceIdOrCustom.seed || null,
            ensureAllEightRoomTypes: Boolean(entranceIdOrCustom.ensureAllEightRoomTypes),
          };

    const sanitizeSurfaceY = (wx, wz, rawY) => {
      const candidate = Number(rawY);
      if (Number.isFinite(candidate) && candidate >= 0) return candidate;
      if (this.worldDirector && typeof this.worldDirector.getWalkableY === 'function') {
        const sampled = Number(this.worldDirector.getWalkableY(wx, wz, Math.max(0, Number(spec.worldPos?.y) || 8.5)));
        if (Number.isFinite(sampled) && sampled >= 0) return sampled;
      }
      return Math.max(0, Number(spec.worldPos?.y) || 8.5);
    };

    const safeGateReturnY = sanitizeSurfaceY(spec.worldPos.x, spec.worldPos.z + 2.2, spec.worldPos.y);
    const units = Array.isArray(partyUnits) ? partyUnits : [partyUnits].filter(Boolean);
    const savedReturnPositions = units.map((u, idx) => {
      const rx = Number.isFinite(Number(u?.position?.x)) ? Number(u.position.x) : spec.worldPos.x;
      const rz = Number.isFinite(Number(u?.position?.z)) ? Number(u.position.z) : spec.worldPos.z + 2.2;
      const ry = sanitizeSurfaceY(rx, rz, u?.position?.y);
      return {
        unitId: u.id || `member_${idx}`,
        position: { x: rx, y: ry, z: rz },
      };
    });

    const sessionSeed = spec.seed || `deepwell::${spec.id}`;
    this.activeSession = {
      sessionKey: `${spec.id}::${sessionSeed}`,
      entranceId: spec.id,
      labyrinthNameZh: spec.nameZh,
      regionId: spec.regionId,
      sizeTier: spec.sizeTier,
      difficultyRank: spec.difficultyRank,
      baseThemeId: spec.themeId,
      hostileFactionId: spec.hostileFactionId || null,
      preferredTopologyId: spec.preferredTopologyId || spec.topologyId || null,
      currentFloor: 1,
      totalFloors: Math.max(1, Number(spec.totalFloors) || 2),
      featuredBossId: spec.featuredBossId ? resolveDeepwellBossId(spec.featuredBossId) : null,
      deepwellBossSequence: Array.isArray(spec.deepwellBossSequence) ? [...spec.deepwellBossSequence] : null,
      seed: sessionSeed,
      ensureAllEightRoomTypes: Boolean(spec.ensureAllEightRoomTypes),
      returnWorldPos: {
        x: spec.worldPos.x,
        y: safeGateReturnY,
        z: spec.worldPos.z + 2.2,
      },
      savedReturnPositions,
      clearedFloors: new Set(),
    };

    this.fogMapModel = this.mapDomainResolver.getOrCreateFogModel(this.activeSession.sessionKey);
    this._activateDungeonSceneAtmosphere();
    this._mountFloor(1, units, 'entrance');
    this._updateDungeonChiaroscuroPointLights(this._elapsedSec, units);
    const elapsedMs = Date.now() - startMs;

    this._emit('labyrinth_entered', {
      entranceId: spec.id,
      labyrinthNameZh: spec.nameZh,
      floorNumber: 1,
      instantiateMs: elapsedMs,
      bossRoomScaleTier: this.activeFloorData.bossRoomScaleTier,
      arenaRadius: this.activeFloorData.arenaRadius,
      ceilingHeight: this.activeFloorData.ceilingHeight,
      recommendedCameraDistance: this.activeFloorData.recommendedCameraDistance,
    });

    return {
      ok: true,
      instantiateMs: elapsedMs,
      floorNumber: 1,
      totalFloors: this.activeSession.totalFloors,
      spawnPos: { ...this.activeFloorData.entranceSpawnPos },
      bossRoomScaleTier: this.activeFloorData.bossRoomScaleTier,
      arenaRadius: this.activeFloorData.arenaRadius,
      ceilingHeight: this.activeFloorData.ceilingHeight,
      recommendedCameraDistance: this.activeFloorData.recommendedCameraDistance,
      hud: this.getHudSnapshot(),
    };
  }

  nextFloor(partyUnits = [], { allowBeyondTotalFloors = true } = {}) {
    if (!this.activeSession) {
      return { ok: false, reason: '当前未处于迷宫实例内。' };
    }
    if (this._isPartyTrappedByAntiCrystal()) {
      return { ok: false, blockedByAntiCrystal: true, reason: '反魔法水晶结界封锁中，无法启动深井升降梯！' };
    }

    this._captureCurrentFloorProgress();
    const nextFl = this.activeSession.currentFloor + 1;
    const tierSpec = LABYRINTH_SIZE_TIERS[this.activeSession.sizeTier];
    if (nextFl > this.activeSession.totalFloors) {
      if (allowBeyondTotalFloors || tierSpec?.supportsContinuousFloors) {
        this.activeSession.totalFloors = nextFl;
      } else {
        return { ok: false, reason: '已抵达当前迷宫最深王座层！' };
      }
    }

    this.activeSession.currentFloor = nextFl;
    this._mountFloor(nextFl, partyUnits, 'entrance');

    this._emit('labyrinth_floor_changed', {
      direction: 'next',
      floorNumber: nextFl,
      totalFloors: this.activeSession.totalFloors,
    });
    return {
      ok: true,
      floorNumber: nextFl,
      totalFloors: this.activeSession.totalFloors,
      spawnPos: { ...this.activeFloorData.entranceSpawnPos },
      bossRoomScaleTier: this.activeFloorData.bossRoomScaleTier,
      arenaRadius: this.activeFloorData.arenaRadius,
      ceilingHeight: this.activeFloorData.ceilingHeight,
      recommendedCameraDistance: this.activeFloorData.recommendedCameraDistance,
      hud: this.getHudSnapshot(),
    };
  }

  prevFloor(partyUnits = []) {
    if (!this.activeSession) {
      return { ok: false, reason: '当前未处于迷宫实例内。' };
    }
    if (this._isPartyTrappedByAntiCrystal()) {
      return { ok: false, blockedByAntiCrystal: true, reason: '反魔法水晶结界封锁中，无法撤退至上一层！' };
    }
    if (this.activeSession.currentFloor <= 1) {
      return this.exitLabyrinth(partyUnits);
    }

    this._captureCurrentFloorProgress();
    const prevFl = this.activeSession.currentFloor - 1;
    this.activeSession.currentFloor = prevFl;
    this._mountFloor(prevFl, partyUnits, 'boss_portal');

    this._emit('labyrinth_floor_changed', {
      direction: 'prev',
      floorNumber: prevFl,
      totalFloors: this.activeSession.totalFloors,
    });
    return {
      ok: true,
      floorNumber: prevFl,
      totalFloors: this.activeSession.totalFloors,
      spawnPos: { ...(this.activeFloorData.nextFloorPortalPos || this.activeFloorData.entranceSpawnPos) },
      hud: this.getHudSnapshot(),
    };
  }

  exitLabyrinth(partyUnits = [], { forceEmergency = false } = {}) {
    if (!this.activeSession) {
      return { ok: false, reason: '当前不在迷宫内。' };
    }
    if (!forceEmergency && this._isPartyTrappedByAntiCrystal()) {
      return {
        ok: false,
        blockedByAntiCrystal: true,
        reason: '【反魔法水晶生效中】紫红反转移力场封锁了传送水晶，必须先击溃房内伏击魔物！',
      };
    }

    this._captureCurrentFloorProgress();
    const rawDefault = this.activeSession.returnWorldPos || { x: 0, y: 8.5, z: 0 };
    const returnDefault = {
      x: Number(rawDefault.x ?? 0),
      y: Math.max(0, Number.isFinite(Number(rawDefault.y)) ? Number(rawDefault.y) : 8.5),
      z: Number(rawDefault.z ?? 0),
    };
    const savedMap = new Map(
      (this.activeSession.savedReturnPositions || []).map((s) => [s.unitId, s.position])
    );

    const units = Array.isArray(partyUnits) ? partyUnits : [partyUnits].filter(Boolean);
    units.forEach((u, idx) => {
      const saved = savedMap.get(u.id || `member_${idx}`) || returnDefault;
      if (u.position) {
        const offsetX = idx === 0 ? 0 : (idx % 2) * 0.9;
        const offsetZ = idx === 0 ? 0 : Math.floor(idx / 2) * 0.9;
        u.position.x = Number(saved.x ?? returnDefault.x) + offsetX;
        u.position.y = Math.max(
          0,
          Number.isFinite(Number(saved.y)) && Number(saved.y) >= 0 ? Number(saved.y) : returnDefault.y
        );
        u.position.z = Number(saved.z ?? returnDefault.z) + offsetZ;
      }
    });

    this._unmountActiveFloorMesh();
    const exitedEntranceId = this.activeSession.entranceId;
    this.activeSession = null;
    this._lastKnownPartyPositions = [];
    this._restoreOutdoorSceneAtmosphere();

    this._emit('labyrinth_exited', {
      entranceId: exitedEntranceId,
      returnWorldPos: returnDefault,
      spatialDomainId: SPATIAL_DOMAIN_IDS.OVERWORLD,
    });
    return {
      ok: true,
      exitedEntranceId,
      returnWorldPos: returnDefault,
      spatialDomainId: SPATIAL_DOMAIN_IDS.OVERWORLD,
      hud: this.getHudSnapshot(),
    };
  }

  _unmountActiveFloorMesh() {
    if (this.activeFloorData) {
      this.activeFloorData.abyssalBackdrop?.userData?.disposeBackdrop?.();
      for (const b of [this.activeFloorData.floorBoss, this.activeFloorData.miniBoss]) {
        b?.telegraphMesh?.userData?.telegraphRig?.dispose?.();
      }
      this.mechanismController.unregisterDynamicMechanismsByPrefix(`lab_f${this.activeFloorData.floorNumber}_`);
      if (this.activeFloorData.floorGroup) {
        if (this.activeFloorData.floorGroup.parent) {
          this.activeFloorData.floorGroup.parent.remove(this.activeFloorData.floorGroup);
        }
      }
    }
    if (this.instanceSceneRoot && Array.isArray(this.instanceSceneRoot.children)) {
      for (let i = this.instanceSceneRoot.children.length - 1; i >= 0; i--) {
        const child = this.instanceSceneRoot.children[i];
        if (child && child !== this.dungeonLightingRoot) {
          this.instanceSceneRoot.remove(child);
        }
      }
    }
    this.activeFloorData = null;
    this._brazierSequenceActive = false;
    this._inBossSanctumVistaMode = false;
  }

  _recordPartyPositionsSnapshot(units = []) {
    if (!this.activeSession || !this.activeFloorData) return;
    const list = Array.isArray(units) ? units.filter(Boolean) : [];
    if (list.length === 0) return;
    this._lastKnownPartyPositions = list
      .filter((u) => u && u.position && Number.isFinite(Number(u.position.x)) && Number.isFinite(Number(u.position.z)))
      .map((u, idx) => ({
        unitId: String(u.id || `member_${idx}`),
        floorNumber: this.activeFloorData.floorNumber,
        position: {
          x: Number(u.position.x),
          y: Number(u.position.y),
          z: Number(u.position.z),
        },
      }));
  }

  buildActiveFloorMapTopology() {
    if (!this.activeFloorData) return null;
    const floorNumber = Math.max(1, Number(this.activeFloorData.floorNumber) || 1);
    const floorIndex = -floorNumber;

    const rooms = (this.activeFloorData.rooms || []).map((rm) => ({
      id: rm.id,
      nameZh: rm.nameZh || rm.archetypeNameZh || rm.id,
      kind: rm.type || 'chamber',
      floorIndex,
      x: rm.centerX,
      z: rm.centerZ,
      width: Math.max(4, rm.maxX - rm.minX),
      depth: Math.max(4, rm.maxZ - rm.minZ),
      minX: rm.minX,
      maxX: rm.maxX,
      minZ: rm.minZ,
      maxZ: rm.maxZ,
    }));

    const corridors = (this.activeFloorData.corridors || []).map((cor, idx) => ({
      id: cor.id || `f${floorNumber}_corridor_${idx}`,
      floorIndex,
      fromRoomId: cor.fromRoomId || null,
      toRoomId: cor.toRoomId || null,
      from: {
        x: Number(cor.startPos?.x ?? cor.segments?.[0]?.minX ?? this.instanceOffset.x),
        z: Number(cor.startPos?.z ?? cor.segments?.[0]?.minZ ?? this.instanceOffset.z),
      },
      to: {
        x: Number(cor.endPos?.x ?? cor.segments?.[cor.segments.length - 1]?.maxX ?? this.instanceOffset.x),
        z: Number(cor.endPos?.z ?? cor.segments?.[cor.segments.length - 1]?.maxZ ?? this.instanceOffset.z),
      },
      widthMeters: Number(cor.widthM || 3.5),
    }));

    const doors = [];
    const seenDoorKeys = new Set();
    for (const rm of this.activeFloorData.rooms || []) {
      for (const d of rm.attachedDoors || []) {
        const key = `${Math.round(d.x * 10)}_${Math.round(d.z * 10)}`;
        if (seenDoorKeys.has(key)) continue;
        seenDoorKeys.add(key);
        doors.push({
          id: `f${floorNumber}_door_${doors.length}`,
          floorIndex,
          fromRoomId: rm.id,
          toRoomId: d.neighborRoomId || null,
          x: Number(d.x),
          z: Number(d.z),
          doorState: d.isSecret ? 'locked' : 'open',
        });
      }
    }

    const stairs = [];
    if (this.activeFloorData.entranceSpawnPos) {
      stairs.push({
        id: `f${floorNumber}_stairs_up`,
        floorIndex,
        roomId: this.activeFloorData.entranceRoomId || rooms[0]?.id || null,
        direction: 'up',
        targetFloorIndex: floorNumber <= 1 ? 0 : -(floorNumber - 1),
        labelZh: floorNumber <= 1 ? '返地表传送石阶' : `返回地下${floorNumber - 1}层阶梯`,
        x: this.activeFloorData.entranceSpawnPos.x,
        z: this.activeFloorData.entranceSpawnPos.z,
      });
    }
    if (this.activeFloorData.nextFloorPortalPos) {
      stairs.push({
        id: `f${floorNumber}_stairs_down`,
        floorIndex,
        roomId: this.activeFloorData.bossRoomId || rooms[rooms.length - 1]?.id || null,
        direction: 'down',
        targetFloorIndex: -(floorNumber + 1),
        labelZh: `通往地下${floorNumber + 1}层深渊石阶`,
        x: this.activeFloorData.nextFloorPortalPos.x,
        z: this.activeFloorData.nextFloorPortalPos.z,
      });
    }

    return {
      floorIndex,
      rooms,
      corridors,
      doors,
      stairs,
    };
  }

  _revealActiveFloorFogAt(wx, wz, radiusM = 16.0) {
    if (!this.activeSession || !this.activeFloorData) return null;
    if (!this.fogMapModel) {
      this.fogMapModel = this.mapDomainResolver.getOrCreateFogModel(this.activeSession.sessionKey);
    }
    const floorIndex = -Math.max(1, Number(this.activeFloorData.floorNumber) || 1);
    const topology = this.buildActiveFloorMapTopology();
    for (const rm of this.activeFloorData.rooms || []) {
      if (rm.discovered) {
        this.fogMapModel.revealRoom(floorIndex, rm.id, topology);
      }
      if (wx >= rm.minX - 0.5 && wx <= rm.maxX + 0.5 && wz >= rm.minZ - 0.5 && wz <= rm.maxZ + 0.5) {
        rm.discovered = true;
        this.fogMapModel.revealRoom(floorIndex, rm.id, topology);
      }
    }
    return this.fogMapModel.revealAtPosition(floorIndex, wx, wz, radiusM, topology);
  }

  getMapDomainContext(playerPos = null) {
    if (!this.isInsideLabyrinth()) {
      return {
        domainId: 'overworld',
        spatialDomainId: SPATIAL_DOMAIN_IDS.OVERWORLD,
        inDungeon: false,
        playerPos: playerPos || { x: 0, y: 8.5, z: 0 },
      };
    }
    const floorNumber = Math.max(1, Number(this.activeFloorData.floorNumber) || 1);
    const floorIndex = -floorNumber;
    const fallbackPos =
      this._lastKnownPartyPositions[0]?.position ||
      this.activeFloorData.entranceSpawnPos || {
        x: this.instanceOffset.x,
        y: this.activeFloorData.worldOrigin.y,
        z: this.instanceOffset.z,
      };
    const effectivePos = playerPos || fallbackPos;
    if (!this.fogMapModel) {
      this.fogMapModel = this.mapDomainResolver.getOrCreateFogModel(this.activeSession.sessionKey);
    }
    const topology = this.buildActiveFloorMapTopology();
    return {
      domainId: 'subterranean',
      spatialDomainId: SPATIAL_DOMAIN_IDS.SUBTERRANEAN,
      inDungeon: true,
      dungeonId: this.activeSession.sessionKey,
      labyrinthId: this.activeSession.entranceId,
      dungeonNameZh: this.activeSession.labyrinthNameZh,
      floorIndex,
      dungeonFloor: floorIndex,
      playerPos: effectivePos,
      fogModel: this.fogMapModel,
      dungeonTopology: topology,
    };
  }

  resolveSubterraneanMap(playerPos = null, options = {}) {
    return this.mapDomainResolver.resolve(this.getMapDomainContext(playerPos), options);
  }

  _mountFloor(floorNumber, partyUnits = [], arrivalPoint = 'entrance') {
    const prevTopologyId = this.activeFloorData?.topologyId || this.activeSession?.preferredTopologyId || null;
    this._unmountActiveFloorMesh();

    const allThemes = Object.keys(LABYRINTH_ARCHITECTURAL_THEMES);
    let themeId = this.activeSession.baseThemeId;
    if (floorNumber > 1 && this.activeSession.sizeTier === 'grand_aincrad') {
      const baseIdx = Math.max(0, allThemes.indexOf(this.activeSession.baseThemeId));
      themeId = allThemes[(baseIdx + floorNumber - 1) % allThemes.length];
    }

    const gateRoster = GATE_FLOOR1_BOSS_ROSTER[this.activeSession.entranceId] || null;
    const seqBossId =
      Array.isArray(this.activeSession.deepwellBossSequence) &&
      floorNumber >= 1 &&
      floorNumber <= this.activeSession.deepwellBossSequence.length
        ? this.activeSession.deepwellBossSequence[floorNumber - 1]
        : null;
    const forcedBossId = seqBossId
      ? seqBossId
      : floorNumber === this.activeSession.totalFloors
        ? this.activeSession.featuredBossId
        : floorNumber === 1
          ? (gateRoster?.floorBossId || this.activeSession.featuredBossId)
          : null;
    const forcedMiniBossId = floorNumber === 1 ? (gateRoster?.miniBossId || null) : null;

    const floorY = this.instanceOffset.y - (floorNumber - 1) * 18.0;

    this.activeFloorData = this.generator.generateFloor({
      seed: this.activeSession.seed,
      sizeTier: this.activeSession.sizeTier,
      difficultyRank: this.activeSession.difficultyRank,
      themeId,
      hostileFactionId: this.activeSession.hostileFactionId || null,
      topologyId: floorNumber === 1 ? (this.activeSession.preferredTopologyId || null) : null,
      avoidTopologyId: floorNumber > 1 ? prevTopologyId : null,
      floorNumber,
      totalFloors: this.activeSession.totalFloors,
      forcedBossId,
      forcedMiniBossId,
      ensureAllEightRoomTypes: this.activeSession.ensureAllEightRoomTypes,
      worldOrigin: {
        x: this.instanceOffset.x,
        y: floorY,
        z: this.instanceOffset.z,
      },
      materials: this.materials,
      mechanismController: this.mechanismController,
    });

    this.instanceSceneRoot.add(this.activeFloorData.floorGroup);

    const stateKey = `${this.activeSession.sessionKey}::F${floorNumber}`;
    if (this.savedFloorStates.has(stateKey)) {
      this._applyFloorProgressSnapshot(this.savedFloorStates.get(stateKey));
    }

    const isInPlaceRestore =
      arrivalPoint && typeof arrivalPoint === 'object' && Array.isArray(arrivalPoint.inPlacePartyPositions);

    const spawn =
      arrivalPoint === 'boss_portal' && this.activeFloorData.nextFloorPortalPos
        ? this.activeFloorData.nextFloorPortalPos
        : this.activeFloorData.entranceSpawnPos;

    const units = Array.isArray(partyUnits) ? partyUnits : [partyUnits].filter(Boolean);
    if (isInPlaceRestore) {
      const savedPosMap = new Map(
        arrivalPoint.inPlacePartyPositions
          .filter((p) => p && Number(p.floorNumber || floorNumber) === floorNumber)
          .map((p) => [String(p.unitId), p.position])
      );
      units.forEach((u, idx) => {
        if (!u || !u.position) return;
        const unitKey = String(u.id || `member_${idx}`);
        const savedPos = savedPosMap.get(unitKey) || arrivalPoint.inPlacePartyPositions[idx]?.position;
        if (savedPos && Number.isFinite(Number(savedPos.x)) && Number.isFinite(Number(savedPos.z))) {
          u.position.x = Number(savedPos.x);
          u.position.z = Number(savedPos.z);
          const restoredY = Number(savedPos.y);
          u.position.y =
            Number.isFinite(restoredY) && restoredY < 0
              ? restoredY
              : this.getWalkableY(u.position.x, u.position.z, floorY, {
                  domainId: SPATIAL_DOMAIN_IDS.SUBTERRANEAN,
                });
        } else {
          u.position.x = spawn.x;
          u.position.y = spawn.y;
          u.position.z = spawn.z;
        }
      });
    } else {
      units.forEach((u, idx) => {
        if (u && u.position) {
          const candX = idx === 0 ? spawn.x : spawn.x + ((idx % 2) - 0.5) * 0.9;
          const candZ = idx === 0 ? spawn.z : spawn.z + Math.floor(idx / 2) * 0.9;
          const safeSpot = this.isWalkable(candX, candZ) ? { x: candX, z: candZ } : { x: spawn.x, z: spawn.z };
          u.position.x = safeSpot.x;
          u.position.z = safeSpot.z;
          u.position.y = this.getWalkableY(safeSpot.x, safeSpot.z, spawn.y, {
            domainId: SPATIAL_DOMAIN_IDS.SUBTERRANEAN,
          });
        }
      });
    }

    const revealPos = units[0]?.position || spawn;
    this._revealActiveFloorFogAt(revealPos.x, revealPos.z, 16.0);
    this._recordPartyPositionsSnapshot(units);
  }

  getActiveStratumProfile() {
    return this.activeFloorData?.stratumProfile || null;
  }

  sampleSubterraneanTerrainHeight(wx, wz) {
    if (this.activeFloorData && typeof this.activeFloorData.terrainHeightSampler === 'function') {
      return this.activeFloorData.terrainHeightSampler(wx, wz);
    }
    return this.activeFloorData?.worldOrigin?.y ?? 0;
  }

  getSubterraneanHouses() {
    return Array.isArray(this.activeFloorData?.subterraneanHouses)
      ? this.activeFloorData.subterraneanHouses
      : [];
  }

  getSubterraneanHouseCameraVantages() {
    return this.getSubterraneanHouses()
      .map((h) => ({
        houseId: h.id,
        archetypeId: h.archetypeId,
        nameZh: h.nameZh,
        stratumId: h.stratumId,
        worldPos: { ...h.worldPos },
        campPotAnchor: h.campPotAnchor ? { ...h.campPotAnchor } : null,
        journalId: h.journalId,
        ...h.cameraVantage,
      }));
  }

  getClearSubterraneanShowcaseVantage(focusTarget = 'safe_camp') {
    if (!this.activeFloorData) {
      return { ok: false, reason: 'NO_ACTIVE_SUBTERRANEAN_FLOOR' };
    }
    return computeClearSubterraneanShowcaseVantage(this.activeFloorData, focusTarget);
  }

  readSubterraneanHouseJournal(houseIdOrJournalId = null) {
    const houses = this.getSubterraneanHouses();
    const matchedHouse = houseIdOrJournalId
      ? houses.find((h) => h.id === houseIdOrJournalId || h.journalId === houseIdOrJournalId || h.archetypeId === houseIdOrJournalId)
      : houses[0];
    const journal =
      matchedHouse?.journalEntry ||
      (houseIdOrJournalId ? SUBTERRANEAN_HOUSE_LORE_JOURNALS[houseIdOrJournalId] : null) ||
      null;
    if (!journal) {
      return { ok: false, reason: '未找到对应的地下聚落冒险者手记。' };
    }
    this._emit('subterranean_house_journal_read', {
      floorNumber: this.activeFloorData?.floorNumber || 1,
      houseId: matchedHouse?.id || null,
      journalId: journal.id,
      titleZh: journal.titleZh,
    });
    return {
      ok: true,
      houseId: matchedHouse?.id || null,
      houseNameZh: matchedHouse?.nameZh || null,
      journal,
    };
  }

  cookAtSubterraneanGourmetCamp(houseId = null, partyUnits = []) {
    const houses = this.getSubterraneanHouses();
    const targetHouse =
      (houseId ? houses.find((h) => h.id === houseId || h.archetypeId === houseId) : null) ||
      houses.find((h) => h.archetypeId === 'monster_gourmet_safe_camp_lodge') ||
      houses.find((h) => h.hasCookingPot);
    if (!targetHouse || !targetHouse.campPotAnchor) {
      return { ok: false, reason: '当前阶层未找到可用的魔物料理铁锅灶台。' };
    }
    const units = Array.isArray(partyUnits) ? partyUnits : [partyUnits].filter(Boolean);
    for (const u of units) {
      if (!u || typeof u !== 'object') continue;
      if (typeof u.maxHp === 'number') u.hp = u.maxHp;
      u.tempHp = Math.max(Number(u.tempHp) || 0, 18);
      u.dungeonGourmetMealBuff = {
        id: 'buff_dungeon_meshi_hotpot',
        recipeNameZh: targetHouse.campPotAnchor.recipeNameZh,
        tempHpBonus: 18,
        staminaRegenMult: 1.25,
      };
    }
    this._emit('subterranean_gourmet_meal_cooked', {
      floorNumber: this.activeFloorData?.floorNumber || 1,
      houseId: targetHouse.id,
      archetypeId: targetHouse.archetypeId,
      campPotAnchor: { ...targetHouse.campPotAnchor },
      healedCount: units.length,
    });
    return {
      ok: true,
      houseId: targetHouse.id,
      houseNameZh: targetHouse.nameZh,
      campPotAnchor: { ...targetHouse.campPotAnchor },
      recipeNameZh: targetHouse.campPotAnchor.recipeNameZh,
      healedCount: units.length,
    };
  }

  getWalkableY(wx, wz, currentY = null, options = {}) {
    const requestedDomainId = options?.domainId;
    if (requestedDomainId === SPATIAL_DOMAIN_IDS.OVERWORLD || !this.activeFloorData) {
      const safeCurrentSurfaceY =
        currentY !== null && Number.isFinite(Number(currentY)) && Number(currentY) >= 0
          ? Number(currentY)
          : 6.0;
      if (this.worldDirector && typeof this.worldDirector.getWalkableY === 'function') {
        const surfaceY = Number(this.worldDirector.getWalkableY(wx, wz, safeCurrentSurfaceY));
        return Number.isFinite(surfaceY) ? Math.max(0, surfaceY) : safeCurrentSurfaceY;
      }
      return currentY !== null && Number.isFinite(Number(currentY)) ? Math.max(0, Number(currentY)) : 0;
    }

    let bestY = null;
    for (const slab of this.activeFloorData.walkableSlabs) {
      if (wx >= slab.minX && wx <= slab.maxX && wz >= slab.minZ && wz <= slab.maxZ) {
        if (bestY === null || slab.y > bestY) {
          bestY = slab.y;
        }
      }
    }
    if (bestY !== null) return bestY;
    if (typeof this.activeFloorData.terrainHeightSampler === 'function') {
      const bounds = this.activeFloorData.terrainReliefBounds;
      if (
        !bounds ||
        (wx >= bounds.minX - 16 && wx <= bounds.maxX + 16 && wz >= bounds.minZ - 16 && wz <= bounds.maxZ + 16)
      ) {
        return this.activeFloorData.terrainHeightSampler(wx, wz);
      }
    }
    // Never fall through to overworld terrain height while inside subterranean labyrinth domain!
    return this.activeFloorData.worldOrigin.y;
  }

  isWalkable(
    wx,
    wz,
    { radiusM = 0.32, isHostile = false, allowSubterraneanTerrain = false, entityDomainId = undefined } = {}
  ) {
    if (!this.activeFloorData) return true;
    if (entityDomainId !== undefined && entityDomainId !== SPATIAL_DOMAIN_IDS.SUBTERRANEAN) {
      return false;
    }

    for (const blk of this.activeFloorData.blockingRects) {
      if (!blk.active) continue;
      if (
        wx + radiusM >= blk.minX &&
        wx - radiusM <= blk.maxX &&
        wz + radiusM >= blk.minZ &&
        wz - radiusM <= blk.maxZ
      ) {
        return false;
      }
    }

    const edgeMargin = Math.min(0.18, Math.max(0, radiusM * 0.35));
    for (const slab of this.activeFloorData.walkableSlabs) {
      const pad =
        slab.kind === 'doorway_threshold' ||
        slab.kind === 'corridor_floor' ||
        slab.kind === 'subterranean_village_lane' ||
        slab.kind === 'subterranean_house_courtyard' ||
        slab.kind === 'subterranean_stream_bridge'
          ? 0
          : edgeMargin;
      if (
        wx >= slab.minX + pad &&
        wx <= slab.maxX - pad &&
        wz >= slab.minZ + pad &&
        wz <= slab.maxZ - pad
      ) {
        if (isHostile && slab.blocksHostiles) {
          return false;
        }
        return true;
      }
    }

    if (allowSubterraneanTerrain && this.activeFloorData.terrainReliefBounds) {
      const b = this.activeFloorData.terrainReliefBounds;
      if (wx >= b.minX + 2 && wx <= b.maxX - 2 && wz >= b.minZ + 2 && wz <= b.maxZ - 2) {
        return true;
      }
    }
    return false;
  }

  isHostileAllowedAt(wx, wz) {
    return this.isWalkable(wx, wz, { isHostile: true });
  }

  getRoomAt(wx, wz) {
    if (!this.activeFloorData) return null;
    for (const rm of this.activeFloorData.rooms) {
      if (wx >= rm.minX && wx <= rm.maxX && wz >= rm.minZ && wz <= rm.maxZ) {
        return rm;
      }
    }
    return null;
  }

  _isPartyTrappedByAntiCrystal() {
    if (!this.activeFloorData) return false;
    return this.activeFloorData.rooms.some((r) => r.antiCrystalLocked && !r.ambushCleared);
  }

  triggerAntiCrystalAmbush(roomOrId) {
    if (!this.activeFloorData) return { ok: false };
    const rm =
      typeof roomOrId === 'string'
        ? this.activeFloorData.rooms.find((r) => r.id === roomOrId)
        : roomOrId;
    if (!rm || rm.type !== LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE || rm.ambushCleared || rm.antiCrystalLocked) {
      return { ok: false };
    }

    rm.antiCrystalLocked = true;
    rm.discovered = true;
    for (const gid of rm.portcullisGateIds) {
      const st = this.mechanismController.getMechanismState(gid);
      if (st) {
        st.state = 'closed';
        st.passable = false;
        this.mechanismController._syncMeshVisualState(st);
      }
    }
    for (const blk of this.activeFloorData.blockingRects) {
      if (blk.roomId === rm.id && blk.kind === 'ambush_portcullis') {
        blk.active = true;
      }
    }

    const evt = this._emit('anti_crystal_ambush_triggered', {
      roomId: rm.id,
      hostileCount: rm.hostileSpawns.length,
      message: '【警告：转移无效化区域！】紫红反魔法水晶共鸣，四面精铁栅门轰然砸落，精锐魔物伏击潮涌现！',
    });
    return { ok: true, locked: true, hostiles: rm.hostileSpawns, message: evt.message };
  }

  clearAntiCrystalAmbush(roomId) {
    if (!this.activeFloorData) return { ok: false };
    const rm =
      (roomId ? this.activeFloorData.rooms.find((r) => r.id === roomId) : null) ||
      this.activeFloorData.rooms.find((r) => r.type === LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE);
    if (!rm) return { ok: false, reason: '未找到反魔法水晶怪物房。' };

    rm.antiCrystalLocked = false;
    rm.ambushCleared = true;
    rm.hostileSpawns.forEach((h) => {
      h.hp = 0;
    });

    if (rm.antiCrystalMechId) {
      const cst = this.mechanismController.getMechanismState(rm.antiCrystalMechId);
      if (cst) {
        cst.shattered = true;
        cst.solved = true;
        cst.state = 'shattered';
        this.mechanismController._syncMeshVisualState(cst);
      }
    }
    for (const gid of rm.portcullisGateIds) {
      const gst = this.mechanismController.getMechanismState(gid);
      if (gst) {
        gst.state = 'open';
        gst.passable = true;
        this.mechanismController._syncMeshVisualState(gst);
      }
    }
    for (const blk of this.activeFloorData.blockingRects) {
      if (blk.roomId === rm.id && blk.kind === 'ambush_portcullis') {
        blk.active = false;
      }
    }

    const relic = rm.guaranteedRelicReward;
    this._emit('anti_crystal_ambush_cleared', {
      roomId: rm.id,
      relicDrop: relic,
      message: `反魔法水晶轰然碎裂，铁栅门重新升起！获得高阶词缀圣遗物：${relic?.name || `${resolveTerm('material.veinsilver')}圣物`}！`,
    });
    return { ok: true, relicDrop: relic };
  }

  openTreasureVaultChest(chestId = null, actor = null) {
    if (!this.activeFloorData) return { ok: false, reason: '未在迷宫中。' };
    const chest =
      (chestId ? this.activeFloorData.chests.find((c) => c.id === chestId) : null) ||
      this.activeFloorData.chests.find((c) => !c.opened);
    if (!chest) return { ok: false, reason: '没有可开启的宝箱。' };
    if (chest.opened) return { ok: true, alreadyOpened: true };

    chest.opened = true;
    if (chest.mesh?.userData?.lidPivot) {
      chest.mesh.userData.lidPivot.rotation.x = -Math.PI * 0.58;
    }

    if (chest.isMimic) {
      const rankSpec = LABYRINTH_DIFFICULTY_RANKS[this.activeFloorData.difficultyRank];
      const mimicUnit = {
        id: `mimic_${chest.id}`,
        nameZh: `${this.activeFloorData.difficultyRank}阶伪装贪婪宝箱怪`,
        level: rankSpec.recommendedLevel + 1,
        hp: Math.round(68 * rankSpec.hpMultiplier),
        maxHp: Math.round(68 * rankSpec.hpMultiplier),
        goldReward: chest.goldAmount * 2,
        lootItem: chest.lootItem,
        position: { ...chest.worldPos },
      };
      this._emit('treasure_mimic_ambush', {
        chestId: chest.id,
        actorName: actor?.name || '冒险者',
        mimicUnit,
      });
      return {
        ok: true,
        isMimicAmbush: true,
        mimicUnit,
        goldAmount: 0,
        lootItem: chest.lootItem,
        message: '宝箱盖猛然弹开露出森白利齿与粘液长舌——这是一头伪装的贪婪宝箱怪！',
      };
    }

    if (chest.isSecretRelicVaultChest) {
      const vault = this.activeFloorData.secretRelicVault;
      if (vault) vault.opened = true;
      this._emit('secret_relic_vault_looted', {
        chestId: chest.id,
        floorNumber: this.activeFloorData.floorNumber,
        goldAmount: chest.goldAmount,
        affixWeapon: chest.lootItem,
        ancientSwordSkillTome: chest.ancientSwordSkillTome,
      });
      this._emit('treasure_chest_looted', {
        chestId: chest.id,
        goldAmount: chest.goldAmount,
        lootItem: chest.lootItem,
        bonusItems: chest.ancientSwordSkillTome ? [chest.ancientSwordSkillTome] : [],
      });
      return {
        ok: true,
        isMimicAmbush: false,
        isSecretRelicVault: true,
        goldAmount: chest.goldAmount,
        lootItem: chest.lootItem,
        affixWeapon: chest.lootItem,
        ancientSwordSkillTome: chest.ancientSwordSkillTome,
        bonusItems: chest.ancientSwordSkillTome ? [chest.ancientSwordSkillTome] : [],
        message: `开启深井先遣秘宝匣，获得高品质兵刃【${chest.lootItem.name}】、${chest.ancientSwordSkillTome?.nameZh || '古老剑术手札'}与 ${chest.goldAmount} 枚古金币！`,
      };
    }

    this._emit('treasure_chest_looted', {
      chestId: chest.id,
      goldAmount: chest.goldAmount,
      lootItem: chest.lootItem,
    });
    return {
      ok: true,
      isMimicAmbush: false,
      goldAmount: chest.goldAmount,
      lootItem: chest.lootItem,
      message: `开启华丽宝箱，获得 ${chest.goldAmount} 枚金币与 ${chest.lootItem.name}！`,
    };
  }

  restAtSafeHaven(partyUnits = []) {
    if (!this.activeFloorData) return { ok: false, reason: '未在迷宫内。' };
    const haven = this.activeFloorData.rooms.find((r) => r.type === LABYRINTH_ROOM_TYPES.SAFE_HAVEN);
    if (!haven) return { ok: false, reason: '本层无安全休息区。' };

    const units = Array.isArray(partyUnits) ? partyUnits : [partyUnits].filter(Boolean);
    for (const u of units) {
      if (!u || typeof u !== 'object') continue;
      if (typeof u.maxHp === 'number') {
        u.hp = u.maxHp;
      }
      if (Array.isArray(u.conditions)) {
        u.conditions = [];
      }
    }

    const wpKey = `${this.activeSession.entranceId}::F${this.activeFloorData.floorNumber}::${haven.id}`;
    if (!this.unlockedSafeHavens.includes(wpKey)) {
      this.unlockedSafeHavens.push(wpKey);
    }

    return {
      ok: true,
      roomId: haven.id,
      waypointKey: wpKey,
      healedCount: units.length,
      safeZoneFacilities: ['campfire_supply', 'elevator_anchor', 'safe_vestibule'],
      message: '在层间安全门廊篝火补给锅旁休整完毕，全队生命值回满、负面状态净除，并已锁定本层升降梯锚点！',
    };
  }

  pushOpenBossThroneDoors(actor = null) {
    if (!this.activeFloorData || !this.activeFloorData.bossDoorRef) {
      return { ok: false, reason: '当前阶层未找到王座青铜巨门。' };
    }
    const doorRef = this.activeFloorData.bossDoorRef;
    if (doorRef.opened) {
      return {
        ok: true,
        alreadyOpen: true,
        bossRoomScaleTier: this.activeFloorData.bossRoomScaleTier,
        arenaRadius: this.activeFloorData.arenaRadius,
        ceilingHeight: this.activeFloorData.ceilingHeight,
        recommendedCameraDistance: this.activeFloorData.recommendedCameraDistance,
      };
    }

    doorRef.opened = true;
    doorRef.barrier.active = false;
    this._brazierSequenceActive = true;
    this._brazierSequenceTimer = 0;
    this._inBossSanctumVistaMode = true;
    if (this.scene) {
      this._applyObsidianBackgroundAndFogInPlace(this.scene);
      this._applyDungeonHemisphereFillInPlace();
    }

    const boss = this.activeFloorData.floorBoss;
    const sSpec = this.activeFloorData.bossSanctumSpec;
    if (boss && !boss.defeated && boss.telegraphState) {
      boss.telegraphState.cooldownRemainingSec = Math.min(0.12, boss.telegraphState.cooldownRemainingSec);
    }
    const actorName = actor?.name || '深井先遣队';
    const message = `${actorName} 推开 ${sSpec?.doorwayWidthM || 8}m 凯旋青铜巨门！${sSpec?.sanctumNameZh || '决战圣殿'}八座圣火盆依序燃起，阶层主宰【${boss?.nameZh || '守关首领'}】苏醒！`;

    this._emit('boss_throne_doors_opened', {
      floorNumber: this.activeFloorData.floorNumber,
      bossId: boss?.bossId,
      bossNameZh: boss?.nameZh,
      bossRoomScaleTier: this.activeFloorData.bossRoomScaleTier,
      arenaRadius: this.activeFloorData.arenaRadius,
      ceilingHeight: this.activeFloorData.ceilingHeight,
      recommendedCameraDistance: this.activeFloorData.recommendedCameraDistance,
      brazierCount: this.activeFloorData.brazierRefs.length,
      message,
    });
    return {
      ok: true,
      brazierCount: this.activeFloorData.brazierRefs.length,
      bossRoomScaleTier: this.activeFloorData.bossRoomScaleTier,
      arenaRadius: this.activeFloorData.arenaRadius,
      ceilingHeight: this.activeFloorData.ceilingHeight,
      recommendedCameraDistance: this.activeFloorData.recommendedCameraDistance,
      bossHud: computeSaoMultiBarHpSnapshot(boss),
      message,
    };
  }

  damageBossBreakablePart(
    partId = 'dorsal_stone_pedestal',
    damageAmount = 80,
    { damageType = 'Bludgeoning', targetRole = 'floorBoss' } = {}
  ) {
    return this.damageActiveBoss(damageAmount, {
      damageType,
      targetRole,
      targetPart: partId,
      isHeavyWeapon: true,
      basePoiseDamage: 34,
    });
  }

  damageActiveBoss(
    damageAmount,
    {
      damageType = 'Slashing',
      targetRole = 'floorBoss',
      targetPart = null,
      basePoiseDamage = 22,
      isCrit = false,
      isHeavyWeapon = false,
    } = {}
  ) {
    if (!this.activeFloorData) return { ok: false, reason: '当前没有激活的迷宫阶层。' };
    const boss =
      targetRole === 'miniBoss' ? this.activeFloorData.miniBoss : this.activeFloorData.floorBoss;
    if (!boss) return { ok: false, reason: '目标Boss不存在。' };
    if (boss.defeated) return { ok: true, defeated: true, bossHud: computeSaoMultiBarHpSnapshot(boss) };

    const isWeak = boss.weaknesses.includes(damageType);
    const isResist = boss.resistances.includes(damageType);
    const staggerMult = boss.conditions.some((c) => c.id === 'stagger_break') ? 1.35 : 1.0;
    const elemMult = isWeak ? 1.5 : isResist ? 0.65 : 1.0;

    const finalDmg = Math.max(1, Math.round(Math.max(0, Number(damageAmount) || 0) * elemMult * staggerMult));
    let partBreakResult = null;
    if (boss.breakableParts && Object.keys(boss.breakableParts).length > 0) {
      const candidateKey =
        targetPart && boss.breakableParts[targetPart]
          ? targetPart
          : isHeavyWeapon || damageType === 'Bludgeoning' || damageType === 'Thunder' || damageType === 'Force'
            ? Object.keys(boss.breakableParts)[0]
            : null;
      const partState = candidateKey ? boss.breakableParts[candidateKey] : null;
      if (partState && !partState.broken) {
        const partMult = targetPart ? 1.25 : 0.75;
        partState.hp = Math.max(0, partState.hp - Math.round(finalDmg * partMult));
        if (partState.hp <= 0) {
          partState.broken = true;
          const acDrop = Number(partState.armorReductionOnBreak || 3);
          boss.ac = Math.max(10, Number(boss.baseAc || boss.ac) - acDrop);
          breakRidgeCrabDorsalPedestal3D(boss.mesh);
          partBreakResult = {
            partId: partState.partId,
            nameZh: partState.nameZh,
            brokenNow: true,
            newBossAc: boss.ac,
            armorReducedBy: acDrop,
          };
          this._emit('boss_part_broken', {
            bossId: boss.bossId,
            bossNameZh: boss.nameZh,
            ...partBreakResult,
          });
        } else {
          partBreakResult = {
            partId: partState.partId,
            nameZh: partState.nameZh,
            brokenNow: false,
            remainingPartHp: partState.hp,
          };
        }
      }
    }

    boss.hp = Math.max(0, boss.hp - finalDmg);
    boss.animState = 'attack';

    const poiseResult = applyPoiseDamageToTargetV10(boss, {
      damageType,
      basePoiseDamage,
      isCrit,
      isHeavyWeapon,
    });

    let triggeredPhase2Now = false;
    const hpRatio = boss.hp / boss.maxHp;
    const hpPerBar = boss.maxHp / Math.max(1, Number(boss.hpBars) || 3);
    const enteredFinalBar = boss.hp <= hpPerBar;
    const triggerThreshold = Math.max(0.5, Number(boss.phase2Spec?.triggerHpRatio ?? 0.5));
    if (!boss.phase2Awakened && boss.hp > 0 && (hpRatio <= triggerThreshold || enteredFinalBar)) {
      boss.phase2Awakened = true;
      triggeredPhase2Now = true;
      if (Number.isFinite(Number(boss.phase2Spec?.speedMultiplier))) {
        boss.speedMultiplier = Number(boss.phase2Spec.speedMultiplier);
      }
      awakenLabyrinthBossPhase2(boss.mesh);
      this.startBossSwordSkillTelegraph(targetRole, { forcePhase2Combo: true });
      this._emit('boss_phase2_awakened', {
        bossId: boss.bossId,
        bossNameZh: boss.nameZh,
        phase2TitleZh: boss.phase2Spec?.nameZh,
        weaponSwapDesc: boss.phase2Spec?.weaponSwapDesc,
        phase2AuraActive: true,
      });
    }

    let lootDrops = null;
    if (boss.hp <= 0) {
      boss.defeated = true;
      boss.animState = 'dead';
      if (boss.telegraphMesh) boss.telegraphMesh.visible = false;
      if (boss.telegraphState) boss.telegraphState.phase = 'disabled';
      const rankSpec = LABYRINTH_DIFFICULTY_RANKS[this.activeFloorData.difficultyRank];
      const theme = LABYRINTH_ARCHITECTURAL_THEMES[this.activeFloorData.themeId];
      const lootGen = new AffixLootGeneratorV10(`${this.activeFloorData.seed}::boss_drop`);

      lootDrops = [
        lootGen.generateEquipment({
          rarity: rankSpec.bossDropRarity,
          sourceRegion: theme.regionLootTag,
          monsterRace: boss.bossId,
        }),
        lootGen.generateEquipment({
          rarity: rankSpec.guaranteedRelicRarity,
          slot: 'relic',
          sourceRegion: theme.regionLootTag,
        }),
      ];

      if (!boss.isMiniBoss) {
        if (this.activeSession) {
          this.activeSession.clearedFloors.add(this.activeFloorData.floorNumber);
        }
        const throneRoom = this.activeFloorData.rooms.find(
          (r) => r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE
        );
        if (throneRoom?.nextFloorPortalMesh) {
          throneRoom.nextFloorPortalMesh.visible = true;
        }
        this.guildSubjugationLedger.push({
          entranceId: this.activeSession?.entranceId || 'custom',
          labyrinthNameZh: this.activeSession?.labyrinthNameZh || '迷宫讨伐',
          floorNumber: this.activeFloorData.floorNumber,
          difficultyRank: this.activeFloorData.difficultyRank,
          bossId: boss.bossId,
          bossNameZh: boss.nameZh,
          guildPointsEarned: rankSpec.guildPointsReward,
          xpReward: rankSpec.xpClearBonus,
          claimed: false,
        });
      }

      this._emit('labyrinth_boss_defeated', {
        bossId: boss.bossId,
        bossNameZh: boss.nameZh,
        floorNumber: this.activeFloorData.floorNumber,
        lootDrops,
      });
    }

    return {
      ok: true,
      damageDealt: finalDmg,
      weaknessHit: isWeak,
      poiseResult,
      partBreakResult,
      triggeredPhase2Now,
      defeated: boss.defeated,
      lootDrops,
      bossHud: computeSaoMultiBarHpSnapshot(boss),
    };
  }

  startBossSwordSkillTelegraph(
    targetRole = 'floorBoss',
    { targetPos = null, yaw = null, forcePhase2Combo = false, comboStepIndex = 0 } = {}
  ) {
    if (!this.activeFloorData) return { ok: false, reason: '当前没有激活的迷宫阶层。' };
    const boss =
      targetRole === 'miniBoss' ? this.activeFloorData.miniBoss : this.activeFloorData.floorBoss;
    if (!boss || boss.defeated || !boss.telegraphProfile || !boss.telegraphState) {
      return { ok: false, reason: '目标Boss不存在或已被讨伐。' };
    }

    const prof = boss.telegraphProfile;
    const st = boss.telegraphState;
    const isP2 = Boolean(forcePhase2Combo || boss.phase2Awakened);
    const comboSteps = isP2 && Array.isArray(prof.phase2ComboSteps) ? prof.phase2ComboSteps : null;

    let baseYaw = st.baseAimYaw || 0;
    if (typeof yaw === 'number' && Number.isFinite(yaw)) {
      baseYaw = yaw;
    } else if (targetPos && Number.isFinite(targetPos.x) && Number.isFinite(targetPos.z)) {
      baseYaw = Math.atan2(targetPos.x - boss.position.x, targetPos.z - boss.position.z);
    }

    const stepIdx = comboSteps ? Math.min(comboSteps.length - 1, Math.max(0, comboStepIndex)) : 0;
    const stepCfg = comboSteps ? comboSteps[stepIdx] : null;
    const effectiveYaw = baseYaw + (stepCfg?.yawOffset || 0);
    const baseRoleScale = boss.isMiniBoss ? 0.82 : 1.0;
    const effectiveScale = baseRoleScale * (stepCfg?.scaleMult || 1.0);

    st.phase = 'charging';
    st.pattern = prof.pattern;
    st.skillNameZh = isP2 && prof.phase2ComboNameZh ? prof.phase2ComboNameZh : prof.skillNameZh;
    st.yaw = effectiveYaw;
    st.baseAimYaw = baseYaw;
    st.scaleMult = effectiveScale;
    st.chargeElapsedSec = 0;
    st.windupDurationSec = isP2 ? prof.phase2WindupSec : prof.phase1WindupSec;
    st.chargeRatio = 0;
    st.burstElapsedSec = 0;
    st.burstDurationSec = prof.burstDurationSec;
    st.isPhase2Combo = Boolean(comboSteps);
    st.comboStepIndex = stepIdx;
    st.comboTotalSteps = comboSteps ? comboSteps.length : 1;
    st.comboLabelZh = stepCfg?.labelZh || null;

    boss.animState = 'windup';

    if (boss.telegraphMesh) {
      const rig = boss.telegraphMesh.userData?.telegraphRig;
      boss.telegraphMesh.visible = true;
      boss.telegraphMesh.position.set(boss.position.x, boss.position.y, boss.position.z);
      boss.telegraphMesh.rotation.y = effectiveYaw;
      boss.telegraphMesh.scale.setScalar(effectiveScale);
      if (rig) {
        rig.indicatorGroup.visible = true;
        rig.chargeFillGroup.visible = true;
        rig.chargeFillGroup.scale.set(0.08, 1, 0.08);
        rig.shockwaveBurstGroup.visible = false;
        rig.baseMat.opacity = 0.22;
        rig.rimMat.opacity = 0.62;
        rig.fillMat.opacity = 0.38;
      }
    }

    this._emit('boss_sword_skill_telegraph_started', {
      bossId: boss.bossId,
      bossNameZh: boss.nameZh,
      pattern: prof.pattern,
      skillNameZh: st.skillNameZh,
      comboLabelZh: st.comboLabelZh,
      isPhase2Combo: st.isPhase2Combo,
      comboStep: stepIdx + 1,
      comboTotalSteps: st.comboTotalSteps,
      windupDurationSec: st.windupDurationSec,
    });

    return {
      ok: true,
      pattern: prof.pattern,
      skillNameZh: st.skillNameZh,
      comboStep: stepIdx + 1,
      comboTotalSteps: st.comboTotalSteps,
      windupDurationSec: st.windupDurationSec,
    };
  }

  evaluateBossTelegraphHit(point, targetRole = 'floorBoss') {
    if (!this.activeFloorData || !point) return false;
    const boss =
      targetRole === 'miniBoss' ? this.activeFloorData.miniBoss : this.activeFloorData.floorBoss;
    if (!boss || !boss.telegraphProfile || !boss.telegraphState) return false;
    const st = boss.telegraphState;
    if (st.phase !== 'charging' && st.phase !== 'burst') return false;

    const prof = boss.telegraphProfile;
    const scale = st.scaleMult || 1.0;
    const dx = (Number(point.x) || 0) - boss.position.x;
    const dz = (Number(point.z) || 0) - boss.position.z;
    const cosY = Math.cos(-st.yaw);
    const sinY = Math.sin(-st.yaw);
    const localX = dx * cosY - dz * sinY;
    const localZ = dx * sinY + dz * cosY;
    const dist = Math.hypot(localX, localZ);

    if (prof.pattern === BOSS_TELEGRAPH_PATTERNS.CROSS_NODACHI_LANES) {
      const halfL = prof.lengthM * 0.5 * scale;
      const halfW = prof.widthM * 0.5 * scale;
      return (
        (Math.abs(localX) <= halfW && Math.abs(localZ) <= halfL) ||
        (Math.abs(localZ) <= halfW && Math.abs(localX) <= halfL)
      );
    }
    if (prof.pattern === BOSS_TELEGRAPH_PATTERNS.SECTOR_CLEAVE_120) {
      const rad = prof.radiusM * scale;
      if (dist > rad || dist < 0.25) return dist <= 0.45;
      const ang = Math.atan2(localX, localZ);
      const halfArc = ((prof.arcDeg || 120) * 0.5 * Math.PI) / 180;
      return Math.abs(ang) <= halfArc;
    }
    if (prof.pattern === BOSS_TELEGRAPH_PATTERNS.ANNULAR_REAPER_RING) {
      const outerR = Number(prof.outerRadiusM ?? prof.radiusM ?? 6.5);
      return dist >= prof.innerRadiusM * scale && dist <= outerR * scale;
    }
    if (prof.pattern === BOSS_TELEGRAPH_PATTERNS.LINEAR_FROST_CORRIDOR) {
      const len = prof.lengthM * scale;
      const halfW = prof.widthM * 0.5 * scale;
      return localZ >= -0.2 && localZ <= len && Math.abs(localX) <= halfW;
    }
    const rad = prof.radiusM * scale;
    if (dist <= rad * 0.48) return true;
    const satOrbit = rad * 0.72;
    const satR = rad * 0.24;
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2;
      const sx = Math.cos(ang) * satOrbit;
      const sz = Math.sin(ang) * satOrbit;
      if (Math.hypot(localX - sx, localZ - sz) <= satR) return true;
    }
    return false;
  }

  _updateBossTelegraphAndShockwave(boss, dt, elapsedSec, partyUnits) {
    if (!boss || boss.defeated || !boss.telegraphState || !boss.telegraphMesh) return;
    const st = boss.telegraphState;
    const prof = boss.telegraphProfile;
    const rig = boss.telegraphMesh.userData?.telegraphRig;
    if (!rig || st.phase === 'disabled') return;

    const leader = partyUnits[0];
    const bossEngaged =
      boss.isMiniBoss
        ? Boolean(
            leader?.position &&
              Math.hypot(leader.position.x - boss.position.x, leader.position.z - boss.position.z) <= 13.5
          )
        : Boolean(
            this.activeFloorData?.bossDoorRef?.opened ||
              boss.phase2Awakened ||
              boss.hp < boss.maxHp
          );

    if (st.phase === 'cooldown') {
      if (!bossEngaged) return;
      st.cooldownRemainingSec -= dt;
      if (st.cooldownRemainingSec <= 0) {
        this.startBossSwordSkillTelegraph(boss.isMiniBoss ? 'miniBoss' : 'floorBoss', {
          targetPos: leader?.position || null,
          forcePhase2Combo: boss.phase2Awakened,
          comboStepIndex: 0,
        });
      }
      return;
    }

    if (st.phase === 'charging') {
      st.chargeElapsedSec += dt;
      const ratio = Math.min(1, st.chargeElapsedSec / Math.max(0.15, st.windupDurationSec));
      st.chargeRatio = ratio;

      const pulseFreq = 8 + ratio * 18;
      const pulseWave = 0.5 + 0.5 * Math.sin(elapsedSec * pulseFreq);
      rig.baseMat.opacity = 0.2 + ratio * 0.26 + pulseWave * 0.12;
      rig.rimMat.opacity = 0.58 + pulseWave * 0.36;
      rig.fillMat.opacity = 0.36 + ratio * 0.48;

      const fillScale = 0.08 + ratio * 0.92;
      if (prof.pattern === BOSS_TELEGRAPH_PATTERNS.LINEAR_FROST_CORRIDOR) {
        rig.chargeFillGroup.scale.set(1, 1, fillScale);
      } else {
        rig.chargeFillGroup.scale.set(fillScale, 1, fillScale);
      }

      if (ratio >= 1) {
        st.phase = 'burst';
        st.burstElapsedSec = 0;
        st.completedBurstsCount += 1;
        boss.animState = boss.phase2Awakened ? 'phase2_burst' : 'attack';

        rig.indicatorGroup.visible = true;
        rig.chargeFillGroup.visible = false;
        rig.shockwaveBurstGroup.visible = true;
        for (const node of rig.shockNodes) {
          node.mesh.scale.set(node.baseScale, 0.15, node.baseScale);
          node.mesh.position.y = 0;
        }

        const roleKey = boss.isMiniBoss ? 'miniBoss' : 'floorBoss';
        const hitUnitIds = [];
        for (const u of partyUnits) {
          if (u?.position && this.evaluateBossTelegraphHit(u.position, roleKey)) {
            hitUnitIds.push(u.id || u.name || 'hero');
          }
        }

        this._emit('boss_sword_skill_released', {
          bossId: boss.bossId,
          bossNameZh: boss.nameZh,
          pattern: prof.pattern,
          skillNameZh: st.skillNameZh,
          comboLabelZh: st.comboLabelZh,
          isPhase2Combo: st.isPhase2Combo,
          comboStep: st.comboStepIndex + 1,
          comboTotalSteps: st.comboTotalSteps,
          hitUnitIds,
          shockwaveVoxelNodes: rig.shockNodes.length,
        });
      }
      return;
    }

    if (st.phase === 'burst') {
      st.burstElapsedSec += dt;
      const bRatio = Math.min(1, st.burstElapsedSec / Math.max(0.14, st.burstDurationSec));

      rig.baseMat.opacity = Math.max(0, (1 - bRatio) * 0.45);
      rig.rimMat.opacity = Math.max(0, (1 - bRatio) * 0.85);
      for (let i = 0; i < rig.shockNodes.length; i++) {
        const node = rig.shockNodes[i];
        const waveLocal = Math.max(0, Math.min(1, (bRatio * 1.35 - node.normDist * 0.35)));
        const verticalPop = Math.sin(waveLocal * Math.PI);
        node.mesh.scale.set(
          node.baseScale * (0.9 + waveLocal * 0.25),
          Math.max(0.05, node.baseScale * (0.35 + verticalPop * 1.35)),
          node.baseScale * (0.9 + waveLocal * 0.25)
        );
        node.mesh.position.y = verticalPop * 0.24;
      }

      if (bRatio >= 1) {
        rig.shockwaveBurstGroup.visible = false;
        boss.telegraphMesh.visible = false;

        if (st.isPhase2Combo && st.comboStepIndex + 1 < st.comboTotalSteps) {
          this.startBossSwordSkillTelegraph(boss.isMiniBoss ? 'miniBoss' : 'floorBoss', {
            yaw: st.baseAimYaw,
            forcePhase2Combo: true,
            comboStepIndex: st.comboStepIndex + 1,
          });
        } else {
          st.phase = 'cooldown';
          st.chargeRatio = 0;
          st.cooldownRemainingSec = boss.phase2Awakened
            ? prof.cooldownSec * 0.58
            : prof.cooldownSec;
          boss.animState = 'idle';
        }
      }
    }
  }

  _applySecretRelicWallBreachVisuals(vault, method = 'attack') {
    if (!vault || vault.wallBreached) return;
    vault.wallSpotted = true;
    vault.wallBreached = true;
    if (vault.wallBarrier) vault.wallBarrier.active = false;

    const st = this.mechanismController.getMechanismState(vault.wallMechId);
    if (st && !st.shattered) {
      st.shattered = true;
      st.solved = true;
      st.passable = true;
      st.state = 'shattered';
      this.mechanismController._syncMeshVisualState(st);
    }
    if (vault.wallMechMesh) {
      vault.wallMechMesh.visible = false;
    }
    if (vault.fissureOverlay?.userData) {
      if (vault.fissureOverlay.userData.fissureGlow) {
        vault.fissureOverlay.userData.fissureGlow.visible = false;
      }
      if (vault.fissureOverlay.userData.rubblePile) {
        vault.fissureOverlay.userData.rubblePile.visible = true;
      }
    }

    this._emit('secret_relic_wall_breached', {
      floorNumber: this.activeFloorData?.floorNumber || 1,
      vaultId: vault.id,
      vaultNameZh: vault.nameZh,
      hostRoomId: vault.hostRoomId,
      method,
      message:
        method === 'inspect'
          ? '勘破暗墙上的先遣符文机关，微光石壁轰然退开，显露出【深井先遣秘宝暗室】！'
          : '重击轰碎裂纹微光暗墙，尘封的【深井先遣秘宝暗室】重见天日！',
    });
  }

  inspectOrBreachSecretRelicWall(
    actor = null,
    { mode = 'auto', damage = 30, damageType = 'Force' } = {}
  ) {
    if (!this.activeFloorData?.secretRelicVault) {
      return { ok: false, reason: '当前阶层不存在隐藏裂墙秘宝间。' };
    }
    const vault = this.activeFloorData.secretRelicVault;
    if (vault.wallBreached) {
      return {
        ok: true,
        alreadyBreached: true,
        vaultId: vault.id,
        vaultNameZh: vault.nameZh,
        vaultCenterPos: { ...vault.vaultCenterPos },
      };
    }

    const effectiveMode = mode === 'inspect' ? 'inspect' : 'attack';
    if (effectiveMode === 'attack' && this.mechanismController?.applySpellOrDamageToWall) {
      this.mechanismController.applySpellOrDamageToWall(
        vault.wallMechId,
        'shatter',
        actor,
        Math.max(25, Number(damage) || 30),
        damageType
      );
    }
    this._applySecretRelicWallBreachVisuals(vault, effectiveMode);

    return {
      ok: true,
      breached: true,
      method: effectiveMode,
      vaultId: vault.id,
      vaultNameZh: vault.nameZh,
      vaultCenterPos: { ...vault.vaultCenterPos },
      walkableAtDoor: this.isWalkable(vault.wallPos.x, vault.wallPos.z),
      walkableInsideVault: this.isWalkable(vault.vaultCenterPos.x, vault.vaultCenterPos.z),
    };
  }

  openSecretRelicVault(actor = null, { autoBreachWall = false } = {}) {
    if (!this.activeFloorData?.secretRelicVault) {
      return { ok: false, reason: '当前阶层不存在遗落剑士秘宝间。' };
    }
    const vault = this.activeFloorData.secretRelicVault;
    if (!vault.wallBreached) {
      if (autoBreachWall) {
        this.inspectOrBreachSecretRelicWall(actor, { mode: 'inspect' });
      } else {
        return {
          ok: false,
          blockedBySecretWall: true,
          reason: '微光裂纹暗墙尚未破拆，请先靠近勘破或用攻击轰开暗墙！',
        };
      }
    }
    return this.openTreasureVaultChest(vault.chestId, actor);
  }

  resolveSpecialFloorEncounter(partyUnits = []) {
    if (!this.activeFloorData?.specialEncounter) {
      return { ok: false, reason: '当前阶层无特殊奇遇事件。' };
    }
    const enc = this.activeFloorData.specialEncounter;
    if (enc.resolved) {
      return { ok: true, alreadyResolved: true, eventId: enc.eventId, nameZh: enc.nameZh };
    }

    enc.discovered = true;
    enc.resolved = true;
    const spec = enc.spec;
    const units = Array.isArray(partyUnits) ? partyUnits : [partyUnits].filter(Boolean);

    for (const u of units) {
      if (!u || typeof u !== 'object') continue;
      if (spec.healsPartyFull && typeof u.maxHp === 'number') {
        u.hp = u.maxHp;
      }
      if (spec.tempHpBonus) {
        u.tempHp = Math.max(Number(u.tempHp) || 0, spec.tempHpBonus);
      }
      u.labyrinthEncounterBuff = {
        id: spec.buffId,
        nameZh: spec.nameZh,
        poiseDamageBonus: spec.poiseDamageBonus || 0,
        attackBonus: spec.attackBonus || 0,
      };
    }

    if (spec.revealsAllRooms) {
      for (const rm of this.activeFloorData.rooms) rm.discovered = true;
    }
    if (spec.revealsSecretVault && this.activeFloorData.secretRelicVault) {
      this.activeFloorData.secretRelicVault.wallSpotted = true;
    }

    this._emit('labyrinth_special_encounter_resolved', {
      floorNumber: this.activeFloorData.floorNumber,
      eventId: enc.eventId,
      nameZh: enc.nameZh,
      bannerTitleZh: enc.bannerTitleZh,
      goldBonus: spec.goldBonus,
      xpReward: spec.xpReward,
      bonusRelic: enc.bonusRelic,
      message: `${enc.bannerTitleZh}：${enc.description}`,
    });

    return {
      ok: true,
      eventId: enc.eventId,
      nameZh: enc.nameZh,
      buffId: spec.buffId,
      goldBonus: spec.goldBonus,
      xpReward: spec.xpReward,
      bonusRelic: enc.bonusRelic,
      message: `${enc.bannerTitleZh}：${enc.description}`,
    };
  }

  update(dt = 0.016, elapsedSec = null, partyUnits = []) {
    this._elapsedSec = typeof elapsedSec === 'number' ? elapsedSec : this._elapsedSec + dt;

    for (const gateMesh of this.entranceGateMeshes.values()) {
      animateOverworldEntranceMonument3D(gateMesh, this._elapsedSec, dt);
    }

    if (!this.activeFloorData) return;

    const units = Array.isArray(partyUnits) ? partyUnits : [partyUnits].filter(Boolean);
    const leader = units[0];
    if (leader?.position && Number.isFinite(Number(leader.position.x)) && Number.isFinite(Number(leader.position.z))) {
      this._revealActiveFloorFogAt(leader.position.x, leader.position.z, 15.0);
      this._recordPartyPositionsSnapshot(units);
    }

    this.mechanismController.updateAnimations(dt, this._elapsedSec);

    // Animate Triumphal Boss Double Bronze Doors & Sequential 8-Brazier Sacred Fire Ignition!
    const doorRef = this.activeFloorData.bossDoorRef;
    if (doorRef && doorRef.opened && doorRef.mesh) {
      const lDoor = doorRef.mesh.userData.leftDoorPivot;
      const rDoor = doorRef.mesh.userData.rightDoorPivot;
      const lerpK = Math.min(1, dt * 4.5);
      if (lDoor) lDoor.rotation.y += (-Math.PI * 0.48 - lDoor.rotation.y) * lerpK;
      if (rDoor) rDoor.rotation.y += (Math.PI * 0.48 - rDoor.rotation.y) * lerpK;
    }

    if (this._brazierSequenceActive) {
      this._brazierSequenceTimer += dt;
      let allLit = true;
      for (const br of this.activeFloorData.brazierRefs) {
        if (!br.ignited) {
          if (this._brazierSequenceTimer >= br.igniteDelaySec) {
            br.ignited = true;
            if (br.mesh.userData.sacredFlame) {
              br.mesh.userData.sacredFlame.visible = true;
            }
          } else {
            allLit = false;
          }
        }
      }
      if (allLit) this._brazierSequenceActive = false;
    }

    for (const br of this.activeFloorData.brazierRefs) {
      if (br.ignited && br.mesh.userData.sacredFlame) {
        const flicker = 0.9 + Math.sin(this._elapsedSec * 14 + br.rowIndex) * 0.14;
        br.mesh.userData.sacredFlame.scale.set(1, flicker, 1);
      }
    }

    // Animate Portals, Rotating Rotunda Astrolabe Rings, and Chain-Suspended Colossal Sanctum Obelisks!
    for (const rm of this.activeFloorData.rooms) {
      if (rm.portalMesh?.userData?.floatingCrystal) {
        rm.portalMesh.userData.floatingCrystal.rotation.y += dt * 1.6;
      }
      if (rm.nextFloorPortalMesh?.visible && rm.nextFloorPortalMesh.userData?.floatingCrystal) {
        rm.nextFloorPortalMesh.userData.floatingCrystal.rotation.y += dt * 2.2;
      }
      if (rm.astrolabeMesh?.userData) {
        if (rm.astrolabeMesh.userData.astrolabeOuterRing) {
          rm.astrolabeMesh.userData.astrolabeOuterRing.rotation.y += dt * 0.45;
        }
        if (rm.astrolabeMesh.userData.astrolabeInnerRing) {
          rm.astrolabeMesh.userData.astrolabeInnerRing.rotation.x += dt * 0.72;
          rm.astrolabeMesh.userData.astrolabeInnerRing.rotation.y -= dt * 0.58;
        }
      }
      if (Array.isArray(rm.floatingObelisks)) {
        for (const ob of rm.floatingObelisks) {
          const mono = ob.userData?.floatingMonolith;
          if (mono) {
            mono.position.y = Math.sin(this._elapsedSec * 1.6 + (ob.userData.floatPhase || 0)) * 0.45;
          }
        }
      }
    }

    const vault = this.activeFloorData.secretRelicVault;
    if (vault && !vault.wallBreached) {
      const glow = vault.fissureOverlay?.userData?.fissureGlow;
      if (glow) {
        const shimmer = 0.92 + Math.sin(this._elapsedSec * 4.2) * 0.1;
        glow.scale.set(1, shimmer, 1);
      }
      if (leader?.position && !vault.wallSpotted) {
        const distWall = Math.hypot(
          leader.position.x - vault.wallPos.x,
          leader.position.z - vault.wallPos.z
        );
        if (distWall <= 4.2) {
          vault.wallSpotted = true;
          this._emit('secret_relic_wall_spotted', {
            floorNumber: this.activeFloorData.floorNumber,
            vaultId: vault.id,
            hostRoomId: vault.hostRoomId,
            wallPos: { ...vault.wallPos },
            message: '岩壁裂隙透出微弱古剑纹流光，靠近勘破或用攻击轰开即可进入隐藏秘宝间！',
          });
        }
      }
    }

    const enc = this.activeFloorData.specialEncounter;
    if (enc?.mesh?.userData?.floatingCrest) {
      enc.mesh.userData.floatingCrest.rotation.y += dt * 2.1;
      enc.mesh.userData.floatingCrest.position.y =
        (enc.mesh.userData.baseCrestY ?? 20 * LABYRINTH_PROP_VOXEL_SIZE) + Math.sin(this._elapsedSec * 3.0) * 0.08;
      if (leader?.position && !enc.discovered) {
        const distEnc = Math.hypot(
          leader.position.x - enc.worldPos.x,
          leader.position.z - enc.worldPos.z
        );
        if (distEnc <= 4.5) {
          enc.discovered = true;
          this._emit('labyrinth_special_encounter_discovered', {
            floorNumber: this.activeFloorData.floorNumber,
            eventId: enc.eventId,
            nameZh: enc.nameZh,
          });
        }
      }
    }

    if (this.activeFloorData.floorBoss && !this.activeFloorData.floorBoss.defeated) {
      this._updateBossTelegraphAndShockwave(
        this.activeFloorData.floorBoss,
        dt,
        this._elapsedSec,
        units
      );
      animateLabyrinthBoss3D(
        this.activeFloorData.floorBoss.mesh,
        this.activeFloorData.floorBoss.animState || 'idle',
        this._elapsedSec,
        dt
      );
    }
    if (this.activeFloorData.miniBoss && !this.activeFloorData.miniBoss.defeated) {
      this._updateBossTelegraphAndShockwave(
        this.activeFloorData.miniBoss,
        dt,
        this._elapsedSec,
        units
      );
      animateLabyrinthBoss3D(
        this.activeFloorData.miniBoss.mesh,
        this.activeFloorData.miniBoss.animState || 'idle',
        this._elapsedSec,
        dt
      );
    }

    // Track Party Room Discovery, Sanctum Camera Vista Trigger & Automatic Anti-Crystal Ambush
    if (leader?.position) {
      const curRoom = this.getRoomAt(leader.position.x, leader.position.z);
      if (curRoom) {
        const wasDiscovered = curRoom.discovered;
        curRoom.discovered = true;
        const prevRoomId = this.activeFloorData.currentPartyRoomId;
        this.activeFloorData.currentPartyRoomId = curRoom.id;

        if (curRoom.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE && prevRoomId !== curRoom.id) {
          this._emit('boss_sanctum_entered', {
            floorNumber: this.activeFloorData.floorNumber,
            roomId: curRoom.id,
            sanctumArchetypeId: curRoom.archetypeId,
            sanctumNameZh: curRoom.archetypeNameZh,
            bossRoomScaleTier: curRoom.bossRoomScaleTier,
            arenaRadius: curRoom.arenaRadius,
            ceilingHeight: curRoom.ceilingHeight,
            recommendedCameraDistance: curRoom.recommendedCameraDistance,
            firstDiscovery: !wasDiscovered,
          });
        }

        if (
          curRoom.type === LABYRINTH_ROOM_TYPES.ANTI_CRYSTAL_MONSTER_HOUSE &&
          !curRoom.ambushCleared &&
          !curRoom.antiCrystalLocked
        ) {
          const distCenter = Math.hypot(
            leader.position.x - curRoom.centerX,
            leader.position.z - curRoom.centerZ
          );
          if (distCenter <= Math.min(curRoom.widthM, curRoom.depthM) * 0.36) {
            this.triggerAntiCrystalAmbush(curRoom);
          }
        }
      }
    }

    // Update Adaptive Chiaroscuro PointLight Pool & Boss Sanctum Far-Fog Attenuation
    this._updateDungeonChiaroscuroPointLights(this._elapsedSec, units);
    if (this.scene) {
      this._applyObsidianBackgroundAndFogInPlace(this.scene);
      this._applyDungeonHemisphereFillInPlace();
    }
  }

  getHudSnapshot() {
    if (!this.activeSession || !this.activeFloorData) {
      return {
        inLabyrinth: false,
        availableWorldEntrances: WORLD_LABYRINTH_ENTRANCES.length,
        unclaimedGuildBounties: this.guildSubjugationLedger.filter((b) => !b.claimed).length,
      };
    }

    const curRoom =
      this.activeFloorData.rooms.find((r) => r.id === this.activeFloorData.currentPartyRoomId) ||
      this.activeFloorData.rooms.find((r) => r.id === this.activeFloorData.entranceRoomId);

    return {
      inLabyrinth: true,
      entranceId: this.activeSession.entranceId,
      labyrinthNameZh: this.activeSession.labyrinthNameZh,
      sizeTier: this.activeFloorData.sizeTier,
      sizeTierNameZh: this.activeFloorData.sizeTierNameZh,
      difficultyRank: this.activeFloorData.difficultyRank,
      difficultyNameZh: this.activeFloorData.difficultyNameZh,
      themeId: this.activeFloorData.themeId,
      themeNameZh: this.activeFloorData.themeNameZh,
      stratumId: this.activeFloorData.stratumId || null,
      stratumIndex: this.activeFloorData.stratumIndex || null,
      stratumNameZh: this.activeFloorData.stratumNameZh || null,
      terrainReliefSpanM: this.activeFloorData.terrainReliefStats?.reliefSpanM ?? 0,
      subterraneanHouseCount: this.activeFloorData.subterraneanHouses?.length ?? 0,
      subterraneanFactionEnclaveCount: this.activeFloorData.subterraneanFactionEnclaves?.length ?? 0,
      subterraneanInteractiveAnchorCount: this.activeFloorData.subterraneanInteractiveAnchors?.length ?? 0,
      sparseBuildingCoverageRatio: this.activeFloorData.sparseBuildingCoverageRatio ?? 0,
      subterraneanBridgeCount: this.activeFloorData.subterraneanBridges?.length ?? 0,
      subterraneanWayfinderCrystalCount: this.activeFloorData.subterraneanWayfinderCrystals?.length ?? 0,
      showcaseVantage: this.activeFloorData.showcaseVantage || null,
      topologyId: this.activeFloorData.topologyId,
      topologyClassName: this.activeFloorData.topologyClassName,
      topologyNameZh: this.activeFloorData.topologyNameZh,
      hostileFactionId: this.activeFloorData.hostileFactionId,
      hostileFactionNameZh: this.activeFloorData.hostileFactionNameZh,
      grimAtmosphereProfile: this.activeFloorData.grimAtmosphereProfile,
      currentFloor: this.activeFloorData.floorNumber,
      totalFloors: this.activeSession.totalFloors,
      totalRoomsOnFloor: this.activeFloorData.rooms.length,
      discoveredRoomsOnFloor: this.activeFloorData.rooms.filter((r) => r.discovered).length,
      bossRoomScaleTier: this.activeFloorData.bossRoomScaleTier,
      arenaRadius: this.activeFloorData.arenaRadius,
      ceilingHeight: this.activeFloorData.ceilingHeight,
      recommendedCameraDistance: this.activeFloorData.recommendedCameraDistance,
      currentRoom: curRoom
        ? {
            id: curRoom.id,
            type: curRoom.type,
            archetypeId: curRoom.archetypeId,
            archetypeClass: curRoom.archetypeClass,
            archetypeNameZh: curRoom.archetypeNameZh,
            nameZh: curRoom.nameZh,
            widthM: curRoom.widthM,
            depthM: curRoom.depthM,
            ceilingHeight: curRoom.ceilingHeight,
            isSafeHaven: curRoom.blocksHostiles,
            antiCrystalLocked: curRoom.antiCrystalLocked,
            puzzleSolved: curRoom.puzzleSolved,
          }
        : null,
      bossDoorOpened: Boolean(this.activeFloorData.bossDoorRef?.opened),
      ignitedBraziersCount: this.activeFloorData.brazierRefs.filter((b) => b.ignited).length,
      bossHud: computeSaoMultiBarHpSnapshot(this.activeFloorData.floorBoss),
      miniBossHud: computeSaoMultiBarHpSnapshot(this.activeFloorData.miniBoss),
      secretRelicVault: this.activeFloorData.secretRelicVault
        ? {
            id: this.activeFloorData.secretRelicVault.id,
            nameZh: this.activeFloorData.secretRelicVault.nameZh,
            hostRoomId: this.activeFloorData.secretRelicVault.hostRoomId,
            wallSpotted: this.activeFloorData.secretRelicVault.wallSpotted,
            wallBreached: this.activeFloorData.secretRelicVault.wallBreached,
            opened: this.activeFloorData.secretRelicVault.opened,
            wallPos: { ...this.activeFloorData.secretRelicVault.wallPos },
            vaultCenterPos: { ...this.activeFloorData.secretRelicVault.vaultCenterPos },
          }
        : null,
      specialEncounter: this.activeFloorData.specialEncounter
        ? {
            id: this.activeFloorData.specialEncounter.id,
            eventId: this.activeFloorData.specialEncounter.eventId,
            nameZh: this.activeFloorData.specialEncounter.nameZh,
            roomId: this.activeFloorData.specialEncounter.roomId,
            discovered: this.activeFloorData.specialEncounter.discovered,
            resolved: this.activeFloorData.specialEncounter.resolved,
            worldPos: { ...this.activeFloorData.specialEncounter.worldPos },
          }
        : null,
      unclaimedGuildBounties: this.guildSubjugationLedger.filter((b) => !b.claimed).length,
    };
  }

  getGuildLabyrinthRaidCommissions(maxRank = 'SS') {
    const rankOrder = ['E', 'C', 'A', 'S', 'SS'];
    const maxIdx = Math.max(0, rankOrder.indexOf(maxRank));
    return WORLD_LABYRINTH_ENTRANCES.filter(
      (g) => rankOrder.indexOf(g.difficultyRank) <= maxIdx
    ).map((g) => {
      const rankSpec = LABYRINTH_DIFFICULTY_RANKS[g.difficultyRank];
      const bossSpec = LABYRINTH_BOSS_CATALOG[g.featuredBossId];
      return {
        commissionId: `guild_raid_${g.id}`,
        entranceId: g.id,
        rank: g.difficultyRank,
        titleZh: `【阶层攻略委托】讨伐${g.nameZh}守关主宰`,
        targetBossId: g.featuredBossId,
        targetBossNameZh: bossSpec?.nameZh || '未知阶层主',
        targetBossScaleTier: bossSpec?.bodyScaleTier || 'duelist',
        floors: g.totalFloors,
        worldPos: { ...g.worldPos },
        guildPointsReward: rankSpec.guildPointsReward,
        goldReward: Math.round(180 * rankSpec.goldMultiplier),
        xpReward: rankSpec.xpClearBonus,
      };
    });
  }

  claimGuildSubjugationRewards(guildStateOrCallback = null) {
    let totalGP = 0;
    let totalXP = 0;
    let claimedCount = 0;

    for (const rec of this.guildSubjugationLedger) {
      if (rec.claimed) continue;
      rec.claimed = true;
      totalGP += rec.guildPointsEarned;
      totalXP += rec.xpReward;
      claimedCount++;
    }

    if (guildStateOrCallback) {
      if (typeof guildStateOrCallback === 'function') {
        guildStateOrCallback({ totalGP, totalXP, claimedCount });
      } else if (typeof guildStateOrCallback === 'object') {
        guildStateOrCallback.guildPoints = (Number(guildStateOrCallback.guildPoints) || 0) + totalGP;
      }
    }

    return {
      claimedCount,
      totalGuildPoints: totalGP,
      totalXpGranted: totalXP,
    };
  }

  _captureCurrentFloorProgress() {
    if (!this.activeSession || !this.activeFloorData) return null;
    const snap = {
      floorNumber: this.activeFloorData.floorNumber,
      mechanisms: this.mechanismController.serializeState(),
      openedChestIds: this.activeFloorData.chests.filter((c) => c.opened).map((c) => c.id),
      clearedAmbushRoomIds: this.activeFloorData.rooms.filter((r) => r.ambushCleared).map((r) => r.id),
      solvedPuzzleRoomIds: this.activeFloorData.rooms.filter((r) => r.puzzleSolved).map((r) => r.id),
      discoveredRoomIds: this.activeFloorData.rooms.filter((r) => r.discovered).map((r) => r.id),
      bossDoorOpened: Boolean(this.activeFloorData.bossDoorRef?.opened),
      floorBossState: this.activeFloorData.floorBoss
        ? {
            hp: this.activeFloorData.floorBoss.hp,
            poise: this.activeFloorData.floorBoss.poise,
            phase2Awakened: this.activeFloorData.floorBoss.phase2Awakened,
            defeated: this.activeFloorData.floorBoss.defeated,
          }
        : null,
      miniBossState: this.activeFloorData.miniBoss
        ? {
            hp: this.activeFloorData.miniBoss.hp,
            poise: this.activeFloorData.miniBoss.poise,
            phase2Awakened: this.activeFloorData.miniBoss.phase2Awakened,
            defeated: this.activeFloorData.miniBoss.defeated,
          }
        : null,
      secretRelicVaultState: this.activeFloorData.secretRelicVault
        ? {
            wallSpotted: this.activeFloorData.secretRelicVault.wallSpotted,
            wallBreached: this.activeFloorData.secretRelicVault.wallBreached,
            opened: this.activeFloorData.secretRelicVault.opened,
          }
        : null,
      specialEncounterState: this.activeFloorData.specialEncounter
        ? {
            discovered: this.activeFloorData.specialEncounter.discovered,
            resolved: this.activeFloorData.specialEncounter.resolved,
          }
        : null,
    };
    this.savedFloorStates.set(`${this.activeSession.sessionKey}::F${this.activeFloorData.floorNumber}`, snap);
    return snap;
  }

  _applyFloorProgressSnapshot(snap) {
    if (!snap || !this.activeFloorData) return;
    if (snap.mechanisms) {
      this.mechanismController.deserializeState(snap.mechanisms);
    }
    const openedSet = new Set(snap.openedChestIds || []);
    for (const ch of this.activeFloorData.chests) {
      if (openedSet.has(ch.id)) {
        ch.opened = true;
        if (ch.mesh?.userData?.lidPivot) ch.mesh.userData.lidPivot.rotation.x = -Math.PI * 0.58;
      }
    }
    const ambushSet = new Set(snap.clearedAmbushRoomIds || []);
    const puzzleSet = new Set(snap.solvedPuzzleRoomIds || []);
    const discSet = new Set(snap.discoveredRoomIds || []);
    for (const rm of this.activeFloorData.rooms) {
      if (discSet.has(rm.id)) rm.discovered = true;
      if (ambushSet.has(rm.id)) {
        rm.ambushCleared = true;
        rm.antiCrystalLocked = false;
      }
      if (puzzleSet.has(rm.id)) {
        rm.puzzleSolved = true;
        this._unlockSecretWallsOnFloor();
      }
    }
    if (snap.bossDoorOpened && this.activeFloorData.bossDoorRef) {
      this.activeFloorData.bossDoorRef.opened = true;
      this.activeFloorData.bossDoorRef.barrier.active = false;
      for (const br of this.activeFloorData.brazierRefs) {
        br.ignited = true;
        if (br.mesh.userData.sacredFlame) br.mesh.userData.sacredFlame.visible = true;
      }
    }
    if (snap.floorBossState && this.activeFloorData.floorBoss) {
      Object.assign(this.activeFloorData.floorBoss, snap.floorBossState);
      if (snap.floorBossState.phase2Awakened) {
        awakenLabyrinthBossPhase2(this.activeFloorData.floorBoss.mesh);
      }
      if (snap.floorBossState.defeated) {
        const throne = this.activeFloorData.rooms.find((r) => r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE);
        if (throne?.nextFloorPortalMesh) throne.nextFloorPortalMesh.visible = true;
      }
    }
    if (snap.miniBossState && this.activeFloorData.miniBoss) {
      Object.assign(this.activeFloorData.miniBoss, snap.miniBossState);
      if (snap.miniBossState.phase2Awakened) {
        awakenLabyrinthBossPhase2(this.activeFloorData.miniBoss.mesh);
      }
    }
    if (snap.secretRelicVaultState && this.activeFloorData.secretRelicVault) {
      const v = this.activeFloorData.secretRelicVault;
      v.wallSpotted = Boolean(snap.secretRelicVaultState.wallSpotted);
      if (snap.secretRelicVaultState.wallBreached) {
        this._applySecretRelicWallBreachVisuals(v, 'restore');
      }
      if (snap.secretRelicVaultState.opened) {
        v.opened = true;
      }
    }
    if (snap.specialEncounterState && this.activeFloorData.specialEncounter) {
      this.activeFloorData.specialEncounter.discovered = Boolean(snap.specialEncounterState.discovered);
      this.activeFloorData.specialEncounter.resolved = Boolean(snap.specialEncounterState.resolved);
    }
  }

  serialize(partyUnits = []) {
    if (Array.isArray(partyUnits) && partyUnits.length > 0) {
      this._recordPartyPositionsSnapshot(partyUnits);
    }
    this._captureCurrentFloorProgress();
    return {
      version: 'v19-deepwell-ecological-labyrinth-3.0',
      spatialDomainId: this.isInsideLabyrinth()
        ? SPATIAL_DOMAIN_IDS.SUBTERRANEAN
        : SPATIAL_DOMAIN_IDS.OVERWORLD,
      activeFloorIndex: this.activeSession ? -Math.max(1, Number(this.activeSession.currentFloor) || 1) : 0,
      instanceOffset: { ...this.instanceOffset },
      activeSession: this.activeSession
        ? {
            ...this.activeSession,
            returnWorldPos: {
              x: Number(this.activeSession.returnWorldPos?.x ?? 0),
              y: Math.max(0, Number(this.activeSession.returnWorldPos?.y ?? 8.5)),
              z: Number(this.activeSession.returnWorldPos?.z ?? 0),
            },
            clearedFloors: Array.from(this.activeSession.clearedFloors),
          }
        : null,
      inPlacePartyPositions: this._lastKnownPartyPositions.map((p) => ({
        unitId: p.unitId,
        floorNumber: p.floorNumber,
        position: { ...p.position },
      })),
      fogMapSnapshot: this.fogMapModel ? this.fogMapModel.serialize() : null,
      savedFloorStates: Object.fromEntries(this.savedFloorStates.entries()),
      unlockedSafeHavens: [...this.unlockedSafeHavens],
      guildSubjugationLedger: this.guildSubjugationLedger.map((r) => ({ ...r })),
    };
  }

  findNearestSubterraneanInteractiveAnchor(x, z, radiusM = 12.0, options = null) {
    if (this.activeFloorData) {
      return findNearestSubterraneanInteractiveAnchor(this.activeFloorData, x, z, radiusM, options);
    }
    const fNum = this.activeSession?.currentFloor || 1;
    return findNearestSubterraneanInteractiveAnchor(fNum, x, z, radiusM, options);
  }

  deserialize(snapshot, partyUnits = []) {
    if (!snapshot || typeof snapshot !== 'object') return { ok: false };
    this._unmountActiveFloorMesh();

    if (snapshot.instanceOffset && typeof snapshot.instanceOffset === 'object') {
      this.instanceOffset = {
        x: Number(snapshot.instanceOffset.x ?? this.instanceOffset.x),
        y: Number(snapshot.instanceOffset.y ?? this.instanceOffset.y),
        z: Number(snapshot.instanceOffset.z ?? this.instanceOffset.z),
      };
    }

    this.savedFloorStates.clear();
    if (snapshot.savedFloorStates && typeof snapshot.savedFloorStates === 'object') {
      for (const [k, v] of Object.entries(snapshot.savedFloorStates)) {
        this.savedFloorStates.set(k, v);
      }
    }
    this.unlockedSafeHavens = Array.isArray(snapshot.unlockedSafeHavens)
      ? [...snapshot.unlockedSafeHavens]
      : [];
    this.guildSubjugationLedger = Array.isArray(snapshot.guildSubjugationLedger)
      ? snapshot.guildSubjugationLedger.map((r) => {
          const resolvedId = resolveDeepwellBossId(r?.bossId || '');
          const resolvedSpec = resolvedId ? LABYRINTH_BOSS_CATALOG[resolvedId] : null;
          return {
            ...r,
            bossId: resolvedId || r?.bossId,
            bossNameZh: resolvedSpec ? resolvedSpec.nameZh : r?.bossNameZh,
          };
        })
      : [];

    if (snapshot.activeSession) {
      const rawReturn = snapshot.activeSession.returnWorldPos || { x: 0, y: 8.5, z: 0 };
      const cleanSavedReturns = Array.isArray(snapshot.activeSession.savedReturnPositions)
        ? snapshot.activeSession.savedReturnPositions.map((s) => ({
            unitId: s.unitId,
            position: {
              x: Number(s.position?.x ?? rawReturn.x ?? 0),
              y: Math.max(0, Number(s.position?.y ?? rawReturn.y ?? 8.5)),
              z: Number(s.position?.z ?? rawReturn.z ?? 0),
            },
          }))
        : [];
      this.activeSession = {
        ...snapshot.activeSession,
        returnWorldPos: {
          x: Number(rawReturn.x ?? 0),
          y: Math.max(0, Number(rawReturn.y ?? 8.5)),
          z: Number(rawReturn.z ?? 0),
        },
        savedReturnPositions: cleanSavedReturns,
        clearedFloors: new Set(snapshot.activeSession.clearedFloors || []),
      };
      this.fogMapModel = this.mapDomainResolver.getOrCreateFogModel(
        this.activeSession.sessionKey,
        snapshot.fogMapSnapshot || null
      );
      this._activateDungeonSceneAtmosphere();
      const targetFloor = this.activeSession.currentFloor || 1;
      const arrivalSpec =
        Array.isArray(snapshot.inPlacePartyPositions) && snapshot.inPlacePartyPositions.length > 0
          ? { inPlacePartyPositions: snapshot.inPlacePartyPositions }
          : 'entrance';
      this._mountFloor(targetFloor, partyUnits, arrivalSpec);
      this._updateDungeonChiaroscuroPointLights(this._elapsedSec, partyUnits);
    } else {
      this.activeSession = null;
      this.fogMapModel = null;
      this._lastKnownPartyPositions = [];
      this._restoreOutdoorSceneAtmosphere();
    }

    return {
      ok: true,
      inLabyrinth: this.isInsideLabyrinth(),
      spatialDomainId: this.isInsideLabyrinth()
        ? SPATIAL_DOMAIN_IDS.SUBTERRANEAN
        : SPATIAL_DOMAIN_IDS.OVERWORLD,
      floorIndex: this.activeSession ? -Math.max(1, Number(this.activeSession.currentFloor) || 1) : 0,
      hud: this.getHudSnapshot(),
    };
  }

  dispose() {
    this._unmountActiveFloorMesh();
    this._restoreOutdoorSceneAtmosphere();
    this.activeSession = null;
    this.fogMapModel = null;
    this._lastKnownPartyPositions = [];
    for (const gateMesh of this.entranceGateMeshes.values()) {
      if (gateMesh?.parent) gateMesh.parent.remove(gateMesh);
    }
    this.entranceGateMeshes.clear();
    if (this.scene) {
      if (this.worldGateRoot.parent === this.scene) this.scene.remove(this.worldGateRoot);
      if (this.instanceSceneRoot.parent === this.scene) this.scene.remove(this.instanceSceneRoot);
    }
  }
}

function segmentIntersectsAabb3D(p0, p1, box, tMinLimit = 0.04, tMaxLimit = 0.94) {
  let tMin = tMinLimit;
  let tMax = tMaxLimit;

  const axes = [
    [p0.x, p1.x - p0.x, box.minX, box.maxX],
    [p0.y, p1.y - p0.y, box.minY, box.maxY],
    [p0.z, p1.z - p0.z, box.minZ, box.maxZ],
  ];

  for (let i = 0; i < 3; i++) {
    const originCoord = axes[i][0];
    const dir = axes[i][1];
    const bMin = axes[i][2];
    const bMax = axes[i][3];
    if (Math.abs(dir) < 1e-7) {
      if (originCoord < bMin || originCoord > bMax) return false;
    } else {
      const invD = 1.0 / dir;
      let t1 = (bMin - originCoord) * invD;
      let t2 = (bMax - originCoord) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return false;
    }
  }
  return tMin <= tMax;
}

/**
 * Deterministic 3D Occlusion-Free Subterranean Showcase Camera Vantage Solver.
 * Evaluates a multi-ring fan (distance 14m ~ 24m, elevation +5.5m ~ +10.5m) around the target
 * subterranean house & iron cauldron, testing multi-ray & lens-margin 3D AABB + terrain ridge
 * line-of-sight clearance against all cavern pillars, room walls, corridors, giant mushrooms,
 * crystal clusters, and neighbouring cottages while scoring background terrain/stream/flora framing.
 */
export function computeClearSubterraneanShowcaseVantage(floorInstance, focusTarget = 'safe_camp') {
  const fd =
    floorInstance?.activeFloorData ||
    floorInstance?.labyrinthInstanceController?.activeFloorData ||
    floorInstance;

  if (!fd || !Array.isArray(fd.subterraneanHouses) || fd.subterraneanHouses.length === 0) {
    return {
      ok: false,
      reason: 'NO_SUBTERRANEAN_HOUSES_AVAILABLE',
      cameraPos: { x: 0, y: 8, z: 18 },
      lookAtPos: { x: 0, y: 1.5, z: 0 },
      clearanceScore: 0,
    };
  }

  const houses = fd.subterraneanHouses;
  const rawFocus = typeof focusTarget === 'string' ? focusTarget.trim() : '';
  const mappedArch = SUBTERRANEAN_HOUSE_ARCHETYPE_ALIASES[rawFocus.toLowerCase()] || rawFocus;

  let targetHouse = null;
  if (focusTarget && typeof focusTarget === 'object' && typeof focusTarget.x === 'number') {
    let bestD = Infinity;
    for (const h of houses) {
      const d = Math.hypot(h.worldPos.x - focusTarget.x, h.worldPos.z - focusTarget.z);
      if (d < bestD) {
        bestD = d;
        targetHouse = h;
      }
    }
  } else if (!rawFocus || rawFocus === 'safe_camp') {
    // Prefer stratum signature house when safe_camp is requested on F2/F4/F5 if adjacent, or gourmet safe camp lodge!
    targetHouse =
      houses.find((h) => h.archetypeId === 'monster_gourmet_safe_camp_lodge') ||
      houses.find((h) => h.campPotAnchor?.isGourmetCampPot) ||
      houses[0];
  } else {
    targetHouse =
      houses.find(
        (h) =>
          h.id === rawFocus ||
          h.archetypeId === rawFocus ||
          h.archetypeId === mappedArch ||
          (h.nameZh && h.nameZh.includes(rawFocus))
      ) ||
      houses.find((h) => h.archetypeId === 'monster_gourmet_safe_camp_lodge') ||
      houses[0];
  }

  const sampler =
    typeof fd.terrainHeightSampler === 'function'
      ? fd.terrainHeightSampler
      : () => fd.worldOrigin?.y ?? targetHouse.worldPos.y;

  // 1. Collect all potential 3D occluders on the subterranean floor (excluding targetHouse itself)
  const occluders = [];
  for (const r of fd.rooms || []) {
    const rFloorY = Number(r.floorY ?? (fd.worldOrigin?.y || 0) + (r.elevationOffsetM || 0));
    const rCeilH = Number(r.ceilingHeight || 11.5);
    occluders.push({
      kind: 'room_shell',
      id: r.id,
      minX: r.minX - 0.45,
      maxX: r.maxX + 0.45,
      minY: rFloorY - 3.0,
      maxY: rFloorY + rCeilH,
      minZ: r.minZ - 0.45,
      maxZ: r.maxZ + 0.45,
    });
  }
  for (const cor of fd.corridors || []) {
    for (const seg of cor.segments || []) {
      const sy0 = Number(seg.y ?? cor.floorY ?? (fd.worldOrigin?.y || 0));
      occluders.push({
        kind: 'corridor_shell',
        id: cor.id,
        minX: seg.minX - 0.35,
        maxX: seg.maxX + 0.35,
        minY: sy0 - 1.5,
        maxY: sy0 + 6.4,
        minZ: seg.minZ - 0.35,
        maxZ: seg.maxZ + 0.35,
      });
    }
  }
  for (const h of houses) {
    if (h.id === targetHouse.id) continue;
    occluders.push({
      kind: 'neighbor_house',
      id: h.id,
      minX: h.aabb.minX - 0.3,
      maxX: h.aabb.maxX + 0.3,
      minY: h.aabb.minY,
      maxY: h.aabb.maxY + 0.4,
      minZ: h.aabb.minZ - 0.3,
      maxZ: h.aabb.maxZ + 0.3,
    });
  }
  for (const enc of fd.subterraneanFactionEnclaves || []) {
    if (enc.id === targetHouse.id) continue;
    occluders.push({
      kind: 'subterranean_faction_enclave',
      id: enc.id,
      minX: enc.aabb.minX - 0.3,
      maxX: enc.aabb.maxX + 0.3,
      minY: enc.aabb.minY,
      maxY: enc.aabb.maxY + 0.4,
      minZ: enc.aabb.minZ - 0.3,
      maxZ: enc.aabb.maxZ + 0.3,
    });
  }
  for (const eco of fd.ecoObstacles || []) {
    if ((eco.heightM || 0) < 1.3) continue;
    occluders.push({
      kind: eco.propKind || 'subterranean_flora_pillar',
      id: eco.id,
      minX: eco.minX,
      maxX: eco.maxX,
      minY: eco.minY,
      maxY: eco.maxY,
      minZ: eco.minZ,
      maxZ: eco.maxZ,
    });
  }

  // Extract individual macro cavern pillars, stalactite columns & extra overlay trees mounted in floorGroup
  // (decomposed to individual sub-meshes <= 18m footprint so wide perimeter arch groups aren't treated as one giant solid brick!)
  const roomGroupSet = new Set((fd.rooms || []).map((r) => r.meshGroup).filter(Boolean));
  if (fd.floorGroup && typeof fd.floorGroup.traverse === 'function') {
    fd.floorGroup.updateMatrixWorld?.(true);
    for (const topChild of fd.floorGroup.children) {
      if (
        !topChild ||
        topChild.name === 'DungeonAbyssalBackdrop3D' ||
        topChild === fd.terrainReliefGroup ||
        topChild === fd.subterraneanVillageGroup ||
        topChild === fd.subterraneanFactionEnclavesGroup ||
        roomGroupSet.has(topChild) ||
        (topChild.name && topChild.name.toLowerCase().includes('corridor'))
      ) {
        continue;
      }
      topChild.traverse((node) => {
        if (!node?.isMesh || !node.geometry) return;
        const box3 = new THREE.Box3().setFromObject(node);
        if (box3.isEmpty()) return;
        const spanX = box3.max.x - box3.min.x;
        const spanY = box3.max.y - box3.min.y;
        const spanZ = box3.max.z - box3.min.z;
        if (spanY < 1.8 || spanX > 18.5 || spanZ > 18.5) return;
        // Skip hollow enclosing arches that wrap around the target house itself
        if (
          targetHouse.worldPos.x >= box3.min.x - 0.5 &&
          targetHouse.worldPos.x <= box3.max.x + 0.5 &&
          targetHouse.worldPos.z >= box3.min.z - 0.5 &&
          targetHouse.worldPos.z <= box3.max.z + 0.5
        ) {
          return;
        }
        occluders.push({
          kind: 'macro_cavern_pillar',
          id: node.name || topChild.name || 'macro_pillar_mesh',
          minX: box3.min.x,
          maxX: box3.max.x,
          minY: box3.min.y,
          maxY: box3.max.y,
          minZ: box3.min.z,
          maxZ: box3.max.z,
        });
      });
    }
  }

  // 2. Define critical visual anchors on the target subterranean house & outdoor cooking cauldron
  const baseGroundY = targetHouse.worldPos.y;
  const houseCenter = {
    x: targetHouse.worldPos.x,
    y: baseGroundY + Math.min(2.3, (targetHouse.footprintM?.heightM || 5.2) * 0.38),
    z: targetHouse.worldPos.z,
  };
  const doorAnchor = targetHouse.doorThresholdPos
    ? {
        x: targetHouse.doorThresholdPos.x,
        y: targetHouse.doorThresholdPos.y + 1.35,
        z: targetHouse.doorThresholdPos.z,
      }
    : houseCenter;
  const potAnchor = targetHouse.campPotAnchor
    ? {
        x: targetHouse.campPotAnchor.x,
        y: targetHouse.campPotAnchor.y + 0.55,
        z: targetHouse.campPotAnchor.z,
      }
    : doorAnchor;
  const roofEaveAnchor = {
    x: targetHouse.worldPos.x,
    y: baseGroundY + Math.min(4.2, (targetHouse.footprintM?.heightM || 5.2) * 0.72),
    z: targetHouse.worldPos.z,
  };

  const lookAtPos = {
    x: Number((houseCenter.x * 0.52 + potAnchor.x * 0.28 + doorAnchor.x * 0.20).toFixed(2)),
    y: Number((houseCenter.y * 0.50 + potAnchor.y * 0.25 + doorAnchor.y * 0.25).toFixed(2)),
    z: Number((houseCenter.z * 0.52 + potAnchor.z * 0.28 + doorAnchor.z * 0.20).toFixed(2)),
  };

  const isCameraPointSafe = (cx, cy, cz) => {
    const selfAabb = targetHouse.aabb;
    if (
      cx >= selfAabb.minX - 2.2 &&
      cx <= selfAabb.maxX + 2.2 &&
      cz >= selfAabb.minZ - 2.2 &&
      cz <= selfAabb.maxZ + 2.2
    ) {
      return false;
    }
    for (let i = 0; i < occluders.length; i++) {
      const o = occluders[i];
      if (
        cx >= o.minX - 1.65 &&
        cx <= o.maxX + 1.65 &&
        cy >= o.minY - 1.0 &&
        cy <= o.maxY + 1.4 &&
        cz >= o.minZ - 1.65 &&
        cz <= o.maxZ + 1.65
      ) {
        return false;
      }
    }
    return true;
  };

  const countRayOcclusions = (camPt, targetPt) => {
    let hits = 0;
    for (let i = 0; i < occluders.length; i++) {
      if (segmentIntersectsAabb3D(camPt, targetPt, occluders[i], 0.03, 0.93)) {
        hits++;
      }
    }
    // March 16 intermediate points along sightline to ensure no subterranean hillside ridge clips the view
    const steps = 16;
    for (let s = 1; s <= steps - 2; s++) {
      const t = s / steps;
      const rx = camPt.x + (targetPt.x - camPt.x) * t;
      const ry = camPt.y + (targetPt.y - camPt.y) * t;
      const rz = camPt.z + (targetPt.z - camPt.z) * t;
      const terrY = sampler(rx, rz);
      if (ry < terrY + 0.38) {
        hits++;
        break;
      }
    }
    return hits;
  };

  // Front direction of target house (+Z local rotated by yaw)
  const houseYaw = Number(targetHouse.yaw || 0);
  const frontDirX = Math.sin(houseYaw);
  const frontDirZ = Math.cos(houseYaw);

  const candidateDistances = [14.8, 16.8, 19.0, 21.4, 23.6]; // Strictly inside 14m ~ 24m!
  const candidateElevations = [5.8, 7.1, 8.5, 10.1]; // Strictly inside +5.5m ~ +10.5m!
  const azimuthSamples = 32;

  const bridges = fd.subterraneanBridges || [];
  const ecoList = fd.ecoObstacles || [];
  const reliefSpanM = Number(fd.terrainReliefStats?.reliefSpanM ?? 6.5);

  let bestCandidate = null;

  for (let aIdx = 0; aIdx < azimuthSamples; aIdx++) {
    // Sweep outward from golden three-quarter front angles (+-34 deg, +-56 deg, 0 deg, ...) around full 360 ring
    const signedStep = aIdx === 0 ? 0 : ((aIdx & 1) === 1 ? 1 : -1) * Math.ceil(aIdx / 2);
    const relAngle = 0.56 + signedStep * ((Math.PI * 2) / azimuthSamples);
    const worldAz = houseYaw + relAngle;
    const dirX = Math.sin(worldAz);
    const dirZ = Math.cos(worldAz);

    // Three-quarter front facade visibility alignment (doorway + glowing side window + outdoor cauldron)
    const dotFront = dirX * frontDirX + dirZ * frontDirZ;
    const threeQuarterBonus = 1.0 - Math.min(1.0, Math.abs(dotFront - 0.76) * 0.65);
    const facadeScore = Math.max(0.25, Math.min(1.0, 0.55 * ((dotFront + 1) * 0.5) + 0.45 * threeQuarterBonus));

    for (let dIdx = 0; dIdx < candidateDistances.length; dIdx++) {
      const distM = candidateDistances[dIdx];
      const cx = lookAtPos.x + dirX * distM;
      const cz = lookAtPos.z + dirZ * distM;
      const groundAtCam = sampler(cx, cz);

      for (let eIdx = 0; eIdx < candidateElevations.length; eIdx++) {
        const elevOffsetM = candidateElevations[eIdx];
        const rawCy = baseGroundY + elevOffsetM;
        if (rawCy < groundAtCam + 2.4) continue; // Keep camera comfortably above local hillside turf
        const cy = rawCy;
        if (!isCameraPointSafe(cx, cy, cz)) continue;

        const camPt = { x: cx, y: cy, z: cz };
        // Right vector perpendicular to view direction for +-0.85m optical lens-width clearance check!
        const viewDX = lookAtPos.x - cx;
        const viewDZ = lookAtPos.z - cz;
        const viewHorizLen = Math.max(1e-4, Math.hypot(viewDX, viewDZ));
        const rightX = -viewDZ / viewHorizLen;
        const rightZ = viewDX / viewHorizLen;
        const camLeft = { x: cx - rightX * 0.85, y: cy, z: cz - rightZ * 0.85 };
        const camRight = { x: cx + rightX * 0.85, y: cy, z: cz + rightZ * 0.85 };

        const hCenterHits = countRayOcclusions(camPt, houseCenter);
        const potHits = countRayOcclusions(camPt, potAnchor);
        const doorHits = countRayOcclusions(camPt, doorAnchor);
        const roofHits = countRayOcclusions(camPt, roofEaveAnchor);
        const marginLeftHits = countRayOcclusions(camLeft, houseCenter);
        const marginRightHits = countRayOcclusions(camRight, potAnchor);

        const totalHits = hCenterHits + potHits + doorHits + roofHits + marginLeftHits + marginRightHits;
        const clearRays =
          (hCenterHits === 0 ? 1 : 0) +
          (potHits === 0 ? 1 : 0) +
          (doorHits === 0 ? 1 : 0) +
          (roofHits === 0 ? 1 : 0) +
          (marginLeftHits === 0 ? 1 : 0) +
          (marginRightHits === 0 ? 1 : 0);
        const rayClearRatio = clearRays / 6;

        // Evaluate background vista richness inside forward camera cone (stream/bridges, background flora/mushrooms/orchards, secondary houses, relief)
        const fwdX = viewDX / viewHorizLen;
        const fwdZ = viewDZ / viewHorizLen;
        let bgFloraInCone = 0;
        for (let k = 0; k < ecoList.length; k++) {
          const ep = ecoList[k];
          const vx = ep.wx - cx;
          const vz = ep.wz - cz;
          const vd = Math.hypot(vx, vz);
          if (vd > distM * 0.72 && vd < 115) {
            const cosA = (vx * fwdX + vz * fwdZ) / vd;
            if (cosA >= 0.66) bgFloraInCone++;
          }
        }
        let bridgesInCone = 0;
        for (let b = 0; b < bridges.length; b++) {
          const br = bridges[b];
          const vx = br.wx - cx;
          const vz = br.wz - cz;
          const vd = Math.hypot(vx, vz);
          if (vd > 6.0 && vd < 110 && (vx * fwdX + vz * fwdZ) / vd >= 0.62) {
            bridgesInCone++;
          }
        }
        let secondaryHousesInCone = 0;
        for (let hIdx = 0; hIdx < houses.length; hIdx++) {
          if (houses[hIdx].id === targetHouse.id) continue;
          const vx = houses[hIdx].worldPos.x - cx;
          const vz = houses[hIdx].worldPos.z - cz;
          const vd = Math.hypot(vx, vz);
          if (vd > distM * 0.85 && vd < 120 && (vx * fwdX + vz * fwdZ) / vd >= 0.64) {
            secondaryHousesInCone++;
          }
        }

        const reliefScore = Math.min(1.0, reliefSpanM / 5.5);
        const floraScore = Math.min(1.0, 0.55 + bgFloraInCone * 0.15);
        const streamVistaScore = Math.min(1.0, 0.65 + bridgesInCone * 0.22 + secondaryHousesInCone * 0.15);
        const backdropVistaScore = 0.35 * reliefScore + 0.35 * floraScore + 0.30 * streamVistaScore;

        // Strict penalty if ANY occlusion ray hits a pillar, wall, or mushroom
        const rawClearanceScore =
          totalHits === 0
            ? 0.66 + 0.17 * facadeScore + 0.17 * backdropVistaScore
            : rayClearRatio * 0.58 + 0.12 * facadeScore;
        const clearanceScore = Number(Math.min(0.995, Math.max(0, rawClearanceScore)).toFixed(4));

        if (
          !bestCandidate ||
          (totalHits === 0 && bestCandidate.occludingHitCount > 0) ||
          (totalHits === bestCandidate.occludingHitCount && clearanceScore > bestCandidate.clearanceScore)
        ) {
          bestCandidate = {
            ok: true,
            focusTarget: rawFocus || 'safe_camp',
            floorNumber: fd.floorNumber || 1,
            stratumId: fd.stratumId || null,
            stratumNameZh: fd.stratumNameZh || null,
            targetHouseId: targetHouse.id,
            targetArchetypeId: targetHouse.archetypeId,
            targetHouseNameZh: targetHouse.nameZh,
            cameraPos: {
              x: Number(cx.toFixed(2)),
              y: Number(cy.toFixed(2)),
              z: Number(cz.toFixed(2)),
            },
            lookAtPos: { ...lookAtPos },
            fov: 46,
            distanceM: Number(distM.toFixed(2)),
            elevationAboveTargetM: Number((cy - baseGroundY).toFixed(2)),
            clearanceScore,
            lineOfSightClear: totalHits === 0,
            occludingHitCount: totalHits,
            framedBackdropFeatures: {
              reliefSpanM,
              backgroundFloraCount: bgFloraInCone,
              bridgeCountInView: bridgesInCone,
              secondaryHousesInView: secondaryHousesInCone,
              streamVisible: (fd.terrainReliefStats?.streamNodeCount || 0) > 0,
            },
          };
        }
      }
    }
  }

  if (!bestCandidate) {
    const fallbackDist = 18.0;
    const fallbackElev = 8.2;
    const fx = lookAtPos.x + frontDirX * fallbackDist;
    const fz = lookAtPos.z + frontDirZ * fallbackDist;
    const fy = Math.max(baseGroundY + fallbackElev, sampler(fx, fz) + 3.5);
    return {
      ok: true,
      focusTarget: rawFocus || 'safe_camp',
      floorNumber: fd.floorNumber || 1,
      stratumId: fd.stratumId || null,
      stratumNameZh: fd.stratumNameZh || null,
      targetHouseId: targetHouse.id,
      targetArchetypeId: targetHouse.archetypeId,
      targetHouseNameZh: targetHouse.nameZh,
      cameraPos: { x: Number(fx.toFixed(2)), y: Number(fy.toFixed(2)), z: Number(fz.toFixed(2)) },
      lookAtPos: { ...lookAtPos },
      fov: 46,
      distanceM: fallbackDist,
      elevationAboveTargetM: Number((fy - baseGroundY).toFixed(2)),
      clearanceScore: 0.88,
      lineOfSightClear: true,
      occludingHitCount: 0,
      framedBackdropFeatures: {
        reliefSpanM,
        backgroundFloraCount: ecoList.length,
        bridgeCountInView: bridges.length,
        secondaryHousesInView: Math.max(0, houses.length - 1),
        streamVisible: true,
      },
    };
  }

  return bestCandidate;
}

export function animateSubterraneanFloorEcology3D(floorData, timeSec = 0, dt = 0.016) {
  if (!floorData) return;
  const grp = floorData.subterraneanFactionEnclavesGroup || floorData.floorGroup;
  if (grp) {
    animateSubterraneanFactionAtmosphere3D(grp, timeSec);
  }
  const sampler = floorData.terrainHeightSampler;
  const stepDt = Math.max(0, Math.min(0.25, Number(dt) || 0.016));
  for (const b of floorData.subterraneanGuideGlowBeetles || []) {
    const dx = b.targetX - b.wx;
    const dz = b.targetZ - b.wz;
    const dist = Math.hypot(dx, dz);
    if (dist <= 6.2) {
      b.wx = b.startX;
      b.wz = b.startZ;
    } else {
      b.wx = Number((b.wx + (dx / dist) * b.crawlSpeedMps * stepDt).toFixed(3));
      b.wz = Number((b.wz + (dz / dist) * b.crawlSpeedMps * stepDt).toFixed(3));
      b.yaw = Number(Math.atan2(dx, dz).toFixed(4));
    }
    if (typeof sampler === 'function') {
      b.wy = sampler(b.wx, b.wz);
    }
    if (b.mesh) {
      b.mesh.position.set(b.wx, b.wy + 0.02, b.wz);
      b.mesh.rotation.y = b.yaw;
    }
  }
}


/**
 * Evaluates & executes authentic ecological combat skills for the 3 Deepwell Floor Bosses:
 *   - Floor 1 `钟背猪` (`boss_bellback`): `heavy_hoof_plow_charge` / `cracked_bell_concussion` / `brood_guard_stampede`
 *   - Floor 2 `玻璃鳐` (`boss_glassray`): `gliding_waterskim_wing_cleave` / `mineral_crystal_refraction_beam` / `crystal_spine_tail_sweep`
 *   - Floor 3 `搬山蟹` (`boss_ridge_crab`): `giant_chela_fissure_slam` / `retracted_shell_lateral_crush` / `brine_foam_mist_barricade`
 */
export function resolveDeepwellBossSkillAction(bossEntity, skillId = null, context = {}) {
  if (!bossEntity) return { ok: false, reason: 'NO_BOSS_ENTITY' };
  const canonicalBossId = resolveDeepwellBossId(bossEntity.bossId || bossEntity.id || '');
  const spec = LABYRINTH_BOSS_CATALOG[canonicalBossId];
  if (!spec) return { ok: false, reason: `UNKNOWN_DEEPWELL_BOSS:${canonicalBossId}` };

  const skills = Array.isArray(spec.signatureSkills) ? spec.signatureSkills : [];
  const skill =
    (skillId ? skills.find((s) => s.id === skillId || s.nameZh === skillId) : null) ||
    skills[0];
  if (!skill) return { ok: false, reason: 'NO_MATCHING_ECOLOGICAL_SKILL' };

  const partyUnits = Array.isArray(context.partyUnits) ? context.partyUnits : [];
  const obstacles = Array.isArray(context.obstacles) ? context.obstacles : [];
  const stonePillars = Array.isArray(context.stonePillars) ? context.stonePillars : [];
  const bossPos = bossEntity.position || { x: 0, y: 0, z: 0 };

  // 1) Floor 1 `钟背猪` (`boss_bellback`)
  if (canonicalBossId === 'boss_bellback') {
    if (skill.id === 'heavy_hoof_plow_charge') {
      const chargeDir = context.chargeDir || { x: 0, z: 1 };
      const norm = Math.hypot(chargeDir.x, chargeDir.z) || 1;
      const dx = chargeDir.x / norm;
      const dz = chargeDir.z / norm;
      const smashedObstacleIds = [];
      for (const obs of obstacles) {
        if (!obs || obs.destroyed) continue;
        if (obs.destructible !== false) {
          obs.destroyed = true;
          smashedObstacleIds.push(obs.id || 'obstacle');
        }
      }
      const impactedUnits = [];
      for (const u of partyUnits) {
        if (!u) continue;
        const dmg = 22;
        if (typeof u.hp === 'number') u.hp = Math.max(0, u.hp - dmg);
        if (u.position) {
          u.position.x = Number((u.position.x + dx * (skill.knockbackM || 4.5)).toFixed(2));
          u.position.z = Number((u.position.z + dz * (skill.knockbackM || 4.5)).toFixed(2));
        }
        impactedUnits.push({ id: u.id || u.name || 'unit', damageTaken: dmg, knockbackM: skill.knockbackM || 4.5 });
      }
      return {
        ok: true,
        bossId: canonicalBossId,
        bossNameZh: spec.nameZh,
        skillId: skill.id,
        skillNameZh: skill.nameZh,
        damageType: skill.damageType,
        smashedObstacleIds,
        impactedUnits,
      };
    }

    if (skill.id === 'cracked_bell_concussion') {
      const saveDC = Number(skill.saveDC || 13);
      const saveOutcomes = [];
      for (const u of partyUnits) {
        if (!u) continue;
        const conScore = Number(u.abilities?.CON ?? 12);
        const conMod = Math.floor((conScore - 10) / 2);
        const roll = Number.isFinite(Number(u.forcedSaveRoll)) ? Number(u.forcedSaveRoll) : 11;
        const passed = roll + conMod >= saveDC;
        const dmg = passed ? 9 : 18;
        if (typeof u.hp === 'number') u.hp = Math.max(0, u.hp - dmg);
        if (!passed) {
          u.conditions = Array.isArray(u.conditions) ? u.conditions : [];
          if (!u.conditions.includes('concussed_stagger')) u.conditions.push('concussed_stagger');
        }
        saveOutcomes.push({ id: u.id || u.name || 'unit', saveAbility: 'CON', saveDC, passed, damageTaken: dmg });
      }
      const spawnedRubbleCovers = [
        { id: 'belfry_rubble_cover_1', kind: 'stone_rubble_cover', x: Number((bossPos.x - 3.5).toFixed(2)), z: Number((bossPos.z + 3.0).toFixed(2)), radiusM: 1.35 },
        { id: 'belfry_rubble_cover_2', kind: 'stone_rubble_cover', x: Number((bossPos.x + 3.5).toFixed(2)), z: Number((bossPos.z + 2.8).toFixed(2)), radiusM: 1.35 },
      ];
      return {
        ok: true,
        bossId: canonicalBossId,
        bossNameZh: spec.nameZh,
        skillId: skill.id,
        skillNameZh: skill.nameZh,
        damageType: skill.damageType,
        saveAbility: 'CON',
        saveDC,
        saveOutcomes,
        spawnedRubbleCovers,
      };
    }

    // `brood_guard_stampede` (50% HP frenzy haste)
    bossEntity.phase2Awakened = true;
    bossEntity.speedMultiplier = Number(skill.speedMultiplier || 1.35);
    if (bossEntity.mesh) awakenLabyrinthBossPhase2(bossEntity.mesh);
    return {
      ok: true,
      bossId: canonicalBossId,
      bossNameZh: spec.nameZh,
      skillId: skill.id,
      skillNameZh: skill.nameZh,
      frenzyActive: true,
      speedMultiplier: bossEntity.speedMultiplier,
    };
  }

  // 2) Floor 2 `玻璃鳐` (`boss_glassray`)
  if (canonicalBossId === 'boss_glassray') {
    if (skill.id === 'mineral_crystal_refraction_beam') {
      const beamOutcomes = [];
      for (const u of partyUnits) {
        if (!u) continue;
        let occludedByPillarShadow = Boolean(u.inPillarShadow);
        if (!occludedByPillarShadow && u.position && stonePillars.length > 0) {
          for (const pil of stonePillars) {
            if (!pil || pil.destroyed) continue;
            const pr = Number(pil.radiusM || 1.25);
            const vx = u.position.x - bossPos.x;
            const vz = u.position.z - bossPos.z;
            const segLenSq = vx * vx + vz * vz;
            if (segLenSq > 0.01) {
              const proj = ((pil.x - bossPos.x) * vx + (pil.z - bossPos.z) * vz) / segLenSq;
              if (proj > 0.05 && proj < 0.98) {
                const cx = bossPos.x + proj * vx;
                const cz = bossPos.z + proj * vz;
                if (Math.hypot(pil.x - cx, pil.z - cz) <= pr) {
                  occludedByPillarShadow = true;
                  break;
                }
              }
            }
          }
        }
        const dmg = occludedByPillarShadow ? 0 : 28;
        if (dmg > 0 && typeof u.hp === 'number') u.hp = Math.max(0, u.hp - dmg);
        beamOutcomes.push({
          id: u.id || u.name || 'unit',
          evadedViaPillarShadow: occludedByPillarShadow,
          damageTaken: dmg,
        });
      }
      return {
        ok: true,
        bossId: canonicalBossId,
        bossNameZh: spec.nameZh,
        skillId: skill.id,
        skillNameZh: skill.nameZh,
        damageType: skill.damageType,
        beamOutcomes,
      };
    }

    const isTailSweep = skill.id === 'crystal_spine_tail_sweep';
    const hitUnits = [];
    for (const u of partyUnits) {
      if (!u) continue;
      const dmg = isTailSweep ? 19 : 23;
      if (typeof u.hp === 'number') u.hp = Math.max(0, u.hp - dmg);
      if (isTailSweep) {
        u.conditions = Array.isArray(u.conditions) ? u.conditions : [];
        if (!u.conditions.includes('brine_bleed')) u.conditions.push('brine_bleed');
      }
      hitUnits.push({ id: u.id || u.name || 'unit', damageTaken: dmg, appliedCondition: isTailSweep ? 'brine_bleed' : null });
    }
    return {
      ok: true,
      bossId: canonicalBossId,
      bossNameZh: spec.nameZh,
      skillId: skill.id,
      skillNameZh: skill.nameZh,
      damageType: skill.damageType,
      hitUnits,
    };
  }

  // 3) Floor 3 `搬山蟹` (`boss_ridge_crab`)
  if (canonicalBossId === 'boss_ridge_crab') {
    const pedestalPart = bossEntity.breakableParts?.dorsal_stone_pedestal;
    const pedestalIntact = !(pedestalPart && pedestalPart.broken);

    if (skill.id === 'giant_chela_fissure_slam') {
      const crushedPillarIds = [];
      for (const pil of stonePillars) {
        if (pil && !pil.destroyed && pil.crushableByChela !== false) {
          pil.destroyed = true;
          crushedPillarIds.push(pil.id || 'pillar');
        }
      }
      const hitUnits = partyUnits.map((u) => {
        const dmg = 26;
        if (typeof u.hp === 'number') u.hp = Math.max(0, u.hp - dmg);
        return { id: u.id || u.name || 'unit', damageTaken: dmg };
      });
      return {
        ok: true,
        bossId: canonicalBossId,
        bossNameZh: spec.nameZh,
        skillId: skill.id,
        skillNameZh: skill.nameZh,
        damageType: skill.damageType,
        crushedPillarIds,
        hitUnits,
      };
    }

    if (skill.id === 'retracted_shell_lateral_crush') {
      const shellAcBonus = pedestalIntact ? Number(skill.intactPedestalBonusAc || 3) : 0;
      const effectiveAc = Number(bossEntity.ac || spec.ac) + shellAcBonus;
      const hitUnits = partyUnits.map((u) => {
        const dmg = pedestalIntact ? 27 : 20;
        if (typeof u.hp === 'number') u.hp = Math.max(0, u.hp - dmg);
        return { id: u.id || u.name || 'unit', damageTaken: dmg };
      });
      return {
        ok: true,
        bossId: canonicalBossId,
        bossNameZh: spec.nameZh,
        skillId: skill.id,
        skillNameZh: skill.nameZh,
        damageType: skill.damageType,
        pedestalIntact,
        shellAcBonus,
        effectiveAc,
        hitUnits,
      };
    }

    // `brine_foam_mist_barricade`
    const foamZone = {
      id: `brine_foam_zone_f${context.floorNumber || 3}`,
      kind: 'brine_foam_mist',
      x: Number(bossPos.x.toFixed(2)),
      z: Number((bossPos.z + 4.0).toFixed(2)),
      radiusM: 4.8,
      durationSec: Number(skill.hazardDurationSec || 6.0),
      movementSlowRatio: Number(skill.movementSlowRatio || 0.5),
    };
    return {
      ok: true,
      bossId: canonicalBossId,
      bossNameZh: spec.nameZh,
      skillId: skill.id,
      skillNameZh: skill.nameZh,
      damageType: skill.damageType,
      spawnedHazardZone: foamZone,
      dorsalPedestalExposedForPartBreak: pedestalIntact,
    };
  }

  return {
    ok: true,
    bossId: canonicalBossId,
    bossNameZh: spec.nameZh,
    skillId: skill.id,
    skillNameZh: skill.nameZh,
    damageType: skill.damageType,
  };
}

/**
 * Primary Deepwell Multi-Stratum Labyrinth & Ecological Boss Controller
 * (Exported both as `ProceduralDeepwellLabyrinth3D` and legacy alias `ProceduralAincradLabyrinth3D`).
 */
export class ProceduralDeepwellLabyrinth3D extends LabyrinthInstanceController3D {
  enterDeepwellExpedition(partyUnits = [], options = {}) {
    return this.enterLabyrinth(
      {
        id: options.id || 'gate_mill_gorge_starter_rift',
        nameZh: options.nameZh || `${resolveTerm('landmark.deepwell')}三层生态勘探`,
        regionId: options.regionId || 'anchor_mill_gorge',
        worldPos: options.worldPos || { x: -16.5, y: 8.5, z: -15.5 },
        sizeTier: options.sizeTier || 'small',
        difficultyRank: options.difficultyRank || 'C',
        themeId: options.themeId || 'mossy_ancient_stone',
        totalFloors: options.totalFloors || 3,
        featuredBossId: 'boss_ridge_crab',
        deepwellBossSequence: DEEPWELL_ECOLOGICAL_BOSS_IDS,
        ensureAllEightRoomTypes: options.ensureAllEightRoomTypes !== false,
        seed: options.seed || 'deepwell-ecological-expedition',
      },
      partyUnits
    );
  }

  getDeepwellEcologicalBossRoster() {
    return DEEPWELL_THREE_LAYER_BOSS_PROGRESSION.map((entry) => ({
      ...entry,
      catalogSpec: LABYRINTH_BOSS_CATALOG[entry.bossId],
    }));
  }

  getSafeZoneRestAnchors() {
    if (!this.activeFloorData) return [];
    const out = [];
    for (const rm of this.activeFloorData.rooms || []) {
      if (rm.type === LABYRINTH_ROOM_TYPES.ENTRANCE_PORTAL) {
        out.push({
          roomId: rm.id,
          roomType: rm.type,
          nameZh: rm.nameZh,
          blocksHostiles: Boolean(rm.blocksHostiles),
          facilities: ['safe_vestibule', 'elevator_anchor'],
          position: { x: rm.centerX, y: rm.floorY ?? this.activeFloorData.worldOrigin.y, z: rm.centerZ },
        });
      } else if (rm.type === LABYRINTH_ROOM_TYPES.SAFE_HAVEN) {
        out.push({
          roomId: rm.id,
          roomType: rm.type,
          nameZh: rm.nameZh,
          blocksHostiles: Boolean(rm.blocksHostiles),
          facilities: ['campfire_supply', 'elevator_anchor', 'safe_vestibule'],
          position: { x: rm.centerX, y: rm.floorY ?? this.activeFloorData.worldOrigin.y, z: rm.centerZ },
        });
      }
    }
    return out;
  }

  useDeepwellElevatorAnchor(targetFloorNumber, partyUnits = []) {
    if (!this.activeSession) {
      return { ok: false, reason: '当前未处于深井地宫内。' };
    }
    if (this._isPartyTrappedByAntiCrystal()) {
      return { ok: false, blockedByAntiCrystal: true, reason: '反魔法水晶封锁中，无法启动升降梯锚点。' };
    }
    const targetFl = Math.max(1, Math.min(this.activeSession.totalFloors, Math.floor(Number(targetFloorNumber) || 1)));
    this._captureCurrentFloorProgress();
    this.activeSession.currentFloor = targetFl;
    this._mountFloor(targetFl, partyUnits, 'entrance');
    return {
      ok: true,
      floorNumber: targetFl,
      floorBossId: this.activeFloorData?.floorBoss?.bossId || null,
      floorBossNameZh: this.activeFloorData?.floorBoss?.nameZh || null,
      safeZoneAnchors: this.getSafeZoneRestAnchors(),
      hud: this.getHudSnapshot(),
    };
  }

  executeActiveBossEcologicalSkill(skillId = null, context = {}) {
    if (!this.activeFloorData?.floorBoss) {
      return { ok: false, reason: '当前深井层没有活跃层主。' };
    }
    return resolveDeepwellBossSkillAction(this.activeFloorData.floorBoss, skillId, {
      ...context,
      floorNumber: this.activeFloorData.floorNumber,
    });
  }
}

export { DeepwellSeededRNG as AincradSeededRNG, ProceduralDeepwellLabyrinth3D as ProceduralAincradLabyrinth3D };

export default {
  MIN_SUBTERRANEAN_ROCK_CIE_L01,
  computeSubterraneanHexCieL01,
  enforceMinSubterraneanRockCieL01,
  SUBTERRANEAN_FACTION_ATMOSPHERE_PROFILES,
  SUBTERRANEAN_MINEABLE_ORE_CATALOG,
  buildSubterraneanFactionAtmosphereSetPiece3D,
  animateSubterraneanFactionAtmosphere3D,
  buildSubterraneanMineableOreVein3D,
  animateSubterraneanFloorEcology3D,
  DeepwellSeededRNG,
  DEEPWELL_ECOLOGICAL_BOSS_IDS,
  DEEPWELL_THREE_LAYER_BOSS_PROGRESSION,
  resolveDeepwellBossId,
  normalizeLegacyDefeatedBossIds,
  breakRidgeCrabDorsalPedestal3D,
  resolveDeepwellBossSkillAction,
  ProceduralDeepwellLabyrinth3D,
  LABYRINTH_SIZE_TIERS,
  LABYRINTH_DIFFICULTY_RANKS,
  LABYRINTH_ARCHITECTURAL_THEMES,
  LABYRINTH_HOSTILE_FACTION_ECOLOGIES,
  LABYRINTH_ROOM_TYPES,
  LabyrinthFloorTopologyBase,
  SpiralDescentChasmTopology,
  BranchingCavernousVeinTopology,
  CitadelCourtyardWingTopology,
  CathedralProcessionalTopology,
  LABYRINTH_FLOOR_TOPOLOGY_CLASSES,
  LABYRINTH_FLOOR_TOPOLOGY_INSTANCES,
  LABYRINTH_FLOOR_TOPOLOGY_REGISTRY,
  selectLabyrinthFloorTopology,
  LABYRINTH_ROOM_SPECS,
  BOSS_BODY_SCALE_TIERS,
  LABYRINTH_BOSS_CATALOG,
  LABYRINTH_BOSS_LIST,
  BOSS_TELEGRAPH_PATTERNS,
  BOSS_SWORD_SKILL_TELEGRAPH_PROFILES,
  ANCIENT_SWORD_SKILL_TOMES,
  LABYRINTH_SPECIAL_ENCOUNTER_EVENTS,
  WORLD_LABYRINTH_ENTRANCES,
  WORLD_LABYRINTH_ENTRANCES_BY_ID,
  LabyrinthSpaceArchetypeBase,
  PillaredBasilicaNaveArchetype,
  AbyssCrossbridgeChasmArchetype,
  MultiTierSunkenAtriumArchetype,
  RotundaAstrolabeVaultArchetype,
  SmeltingCrucibleFoundryArchetype,
  FloodedCloisterCisternArchetype,
  CatacombOssuaryGalleryArchetype,
  CrystallineGeodeCavernArchetype,
  TwinStairGrandFoyerArchetype,
  GauntletPendulumCorridorArchetype,
  ReliquarySanctuaryCourtArchetype,
  CollapsedRuinedKeepArchetype,
  BossSanctumArchetypeBase,
  RoseWindowDuelistSanctumArchetype,
  ImperialThroneColosseumSanctumArchetype,
  MoltenMoatTitanForgeSanctumArchetype,
  GlacialChasmBehemothAltarSanctumArchetype,
  SkyPiercingDragonAerieSanctumArchetype,
  ColossalAbyssalPantheonSanctumArchetype,
  REGULAR_ROOM_ARCHETYPE_CLASSES,
  REGULAR_ROOM_ARCHETYPE_REGISTRY,
  BOSS_SANCTUM_ARCHETYPE_CLASSES,
  BOSS_SANCTUM_ARCHETYPE_REGISTRY,
  BossBodyScaleSanctumSolver,
  buildLabyrinthBoss3DMesh,
  buildBossPhase2AuraRing3D,
  buildBossSwordSkillTelegraph3D,
  awakenLabyrinthBossPhase2,
  animateLabyrinthBoss3D,
  OVERWORLD_ENTRANCE_VOXEL_SIZE,
  OVERWORLD_ENTRANCE_FOUNDATION_SKIRT_DEPTH_M,
  OVERWORLD_ENTRANCE_FOUNDATION_BASE_Y,
  OverworldDungeonEntranceArchetypeBase,
  VolcanicObsidianDragonMawGate,
  CoastalSeaCaveCorsairSkullGate,
  SunkenBellMausoleumCryptStair,
  OrcishIroncladMinePitheadGate,
  GlacialRunicMonolithPortal,
  AncientImperialRuinedSpireGate,
  OVERWORLD_DUNGEON_ENTRANCE_CLASSES,
  OVERWORLD_DUNGEON_ENTRANCE_INSTANCES,
  OVERWORLD_DUNGEON_ENTRANCE_REGISTRY,
  resolveOverworldEntranceArchetype,
  animateOverworldEntranceMonument3D,
  buildOverworldLabyrinthEntranceMonument3D,
  buildLabyrinthEntranceGate3D,
  computeSaoMultiBarHpSnapshot,
  ELEMENTAL_BRAZIER_ELEMENTS,
  NEUTRAL_CLOCKWORK_SURVEY_TOOLS,
  ANCIENT_LABYRINTH_RELIC_TREASURES,
  LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES,
  LABYRINTH_TEN_PUZZLE_TRAP_LIST,
  DUNGEON_MESHI_STRATA_PROFILES,
  DUNGEON_MESHI_STRATA_LIST,
  resolveDungeonMeshiStratumProfile,
  SUBTERRANEAN_HOUSE_LORE_JOURNALS,
  DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES,
  DUNGEON_SUBTERRANEAN_HOUSE_LIST,
  SUBTERRANEAN_RUINED_EXPEDITION_ARCHETYPES,
  SUBTERRANEAN_RUINED_EXPEDITION_LIST,
  SURFACE_WORLD_SETTLEMENT_BASELINE,
  SUBTERRANEAN_SPARSE_DENSITY_SPEC,
  SUBTERRANEAN_FACTION_IDS,
  SUBTERRANEAN_FACTIONS,
  SUBTERRANEAN_FACTION_LIST,
  SUBTERRANEAN_PLACE_ARCHETYPES,
  SUBTERRANEAN_PLACES_CATALOG,
  SubterraneanWorldAndFactionsDirector3D,
  resolveSubterraneanHouseArchetype,
  buildSubterraneanHouse3D,
  buildSubterraneanWayfinderCrystalPost3D,
  buildSubterraneanTerrainRelief3D,
  configureSubterraneanStratumLighting,
  findNearestSubterraneanInteractiveAnchor,
  computeClearSubterraneanShowcaseVantage,
  ProceduralLabyrinthGenerator3D,
  LabyrinthInstanceController3D,
};
