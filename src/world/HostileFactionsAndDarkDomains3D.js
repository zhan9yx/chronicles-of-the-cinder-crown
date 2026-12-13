/**
 * src/world/HostileFactionsAndDarkDomains3D.js
 * Chronicles of the Cinder Crown (《烬冠之门》) - Hostile Factions, 0.16m~0.18m Stepped Micro-Voxel
 * Master Dark Strongholds, Heavy Siege Fortifications, Highway Ambush Roadblocks, Corrupted Domains
 * & High-Contrast Chiaroscuro Atmosphere Override Director (V17 W11-02 Overhaul)
 *
 * Core Engineering Guarantees:
 *   1. Pure 0.16m ~ 0.18m Stepped Micro-Voxel Greedy-Meshed Stonework: Zero smooth low-poly
 *      smooth low-poly cone, cylinder, sphere, octahedron, tube, or unmeshed box primitives. Every Gothic flying buttress, crenellated merlon, gargoyle cornice,
 *      pointed-arch iron portcullis, counterweight giant trebuchet, torsion siege ballista,
 *      chain-drawbridge barbican, dry spiked moat, trophy banner array, and burning iron-cage brazier
 *      is rasterized into MicroVoxelVolume and greedy-meshed with 6-face normals, 4-neighbor vertex AO,
 *      and +-5% deterministic masonry block variation.
 *   2. Realistic Weathered Dark Architectural Stone Albedo (CIE L* 0.16 ~ 0.34): Strictly bans
 *      pure-black dead-black silhouettes across all 5 hostile factions (Cinder Crown weathered grey-black
 *      basalt + dark-gold/molten veins; Sunken-Bell pale-ash gravestone + verdigris bronze; Redfang
 *      smoke-cured charred timber + cold-forged iron; Frostbone frost-fissured slate-blue granite +
 *      pale mammoth bone ribs; Blacksail tide-eroded barnacle reef stone + ship timber & iron anchors).
 *   3. Continuous -2.85m Stepped Ground-Hugging Foundation Skirts + 28m~55m Terrain-Conforming Aprons.
 *   4. Strict Formatting Hygiene: ZERO Unicode emojis and ZERO spaced middle-dots anywhere in this file.
 */

import * as THREE from 'three';
import {
  PolymorphicEntityBase,
  FactionTerritoryBase,
  GLOBAL_CONTENT_REGISTRY,
} from '../registry/PolymorphicBaseClasses.js';
import {
  MacroWorldGraph,
  SEA_LEVEL_Y,
  PERMANENT_SNOWLINE_Y,
} from './MacroWorldGraph.js';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import {
  StandaloneVolumeWorldPainter,
  RelativeDioramaBuilder,
  createWeatherVariedStoneSampler,
  modulateStoneHex,
  stampVoxelSteppedFoundationSkirt,
  stampVoxelCounterweightTrebuchet,
  stampVoxelTorsionBallista,
  stampVoxelPointedArchPortcullis,
  stampVoxelGargoyleCornice,
  stampVoxelGothicFlyingButtress,
  stampVoxelDrySpikedMoat,
  stampVoxelChainDrawbridgeBarbican,
  stampVoxelTrophyBannerArray,
  stampVoxelBurningIronCageBrazier,
} from './expansions/StrongholdsAndDungeonsB.js';

/* ============================================================================
 * 0. CONSTANTS, DETERMINISTIC HASH & MATH HELPERS
 * ========================================================================== */

export const FOUNDATION_SKIRT_DEPTH_M = 2.94;
export const FOUNDATION_BASE_Y = -FOUNDATION_SKIRT_DEPTH_M;
export const HOSTILE_CHUNK_SIZE_M = 16.0;

export const STRONGHOLD_SPAN_RANGE_M = Object.freeze({ min: 28.0, max: 46.0 });
export const OUTPOST_SPAN_RANGE_M = Object.freeze({ min: 10.0, max: 22.0 });
export const FRONTIER_EXTENSION_RANGE_M = Object.freeze({ min: 28.0, max: 55.0 });
export const HOSTILE_POINT_LIGHT_RANGE_M = Object.freeze({ min: 8.0, max: 14.0, decay: 2.0 });

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function quinticSmoothstep(edge0, edge1, x) {
  if (edge1 <= edge0) return x >= edge1 ? 1.0 : 0.0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

function hashString32(str) {
  const s = String(str || '');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function createDeterministicRng(seedInput) {
  let state = (typeof seedInput === 'number' ? (seedInput >>> 0) : hashString32(seedInput)) || 0x9e3779b9;
  return function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296.0;
  };
}

function hexToRgb01(hex) {
  const c = new THREE.Color(hex);
  return { r: c.r, g: c.g, b: c.b };
}

function rgb01ToHex(r, g, b) {
  const c = new THREE.Color(clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1));
  return `#${c.getHexString()}`;
}

function mixColorHex(hexA, hexB, t) {
  const a = hexToRgb01(hexA);
  const b = hexToRgb01(hexB);
  const k = clamp(t, 0, 1);
  return rgb01ToHex(lerp(a.r, b.r, k), lerp(a.g, b.g, k), lerp(a.b, b.b, k));
}

function rotateLocalAABBToWorld(localBox, worldX, worldY, worldZ, yawRad = 0) {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const corners = [
    [localBox.minX, localBox.minZ],
    [localBox.maxX, localBox.minZ],
    [localBox.maxX, localBox.maxZ],
    [localBox.minX, localBox.maxZ],
  ];
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < corners.length; i++) {
    const lx = corners[i][0];
    const lz = corners[i][1];
    const wx = worldX + lx * cosY + lz * sinY;
    const wz = worldZ - lx * sinY + lz * cosY;
    if (wx < minX) minX = wx;
    if (wx > maxX) maxX = wx;
    if (wz < minZ) minZ = wz;
    if (wz > maxZ) maxZ = wz;
  }
  const minY = worldY + (localBox.minY ?? FOUNDATION_BASE_Y);
  const maxY = worldY + (localBox.maxY ?? 12.0);
  const width = maxX - minX;
  const depth = maxZ - minZ;
  return {
    minX,
    maxX,
    minZ,
    maxZ,
    minY,
    maxY,
    x: (minX + maxX) * 0.5,
    y: worldY,
    z: (minZ + maxZ) * 0.5,
    width,
    depth,
    radius: Math.hypot(width, depth) * 0.5,
  };
}

/* ============================================================================
 * 1. FIVE HOSTILE ATMOSPHERE PROFILES & HOSTILE FACTIONS CATALOG
 *    Enforces High Physical Key-to-Fill Chiaroscuro (Key:Fill >= 5.8:1),
 *    Deep Dark Back-Shadow Floors, Restrained Rim Separation & Zero Gray Washout
 * ========================================================================== */

export const HOSTILE_FACTION_IDS = Object.freeze([
  'cinder_crown_cult',
  'redfang_orc_horde',
  'sunken_bell_scourge',
  'frostbone_giant_clan',
  'blacksail_corsair_syndicate',
]);

export const HOSTILE_TO_MACRO_FACTION_ID = Object.freeze({
  cinder_crown_cult: 'faction_cinder_abyss_cult',
  redfang_orc_horde: 'faction_redfang_orc_legion',
  sunken_bell_scourge: 'faction_sunken_bell_scourge',
  frostbone_giant_clan: 'faction_frostbone_troll_clan',
  blacksail_corsair_syndicate: 'faction_blacksail_pirate_fleet',
});

export const MACRO_TO_HOSTILE_FACTION_ID = Object.freeze({
  faction_cinder_abyss_cult: 'cinder_crown_cult',
  faction_redfang_orc_legion: 'redfang_orc_horde',
  faction_sunken_bell_scourge: 'sunken_bell_scourge',
  faction_frostbone_troll_clan: 'frostbone_giant_clan',
  faction_blacksail_pirate_fleet: 'blacksail_corsair_syndicate',
});

export const HOSTILE_FACTION_ID_ALIASES = Object.freeze({
  cinder_crown_cult: 'cinder_crown_cult',
  faction_cinder_abyss_cult: 'cinder_crown_cult',
  domain_cinder_abyss_cult: 'cinder_crown_cult',
  redfang_orc_horde: 'redfang_orc_horde',
  faction_redfang_orc_legion: 'redfang_orc_horde',
  domain_redfang_orc_legion: 'redfang_orc_horde',
  sunken_bell_scourge: 'sunken_bell_scourge',
  faction_sunken_bell_scourge: 'sunken_bell_scourge',
  domain_sunken_bell_scourge: 'sunken_bell_scourge',
  frostbone_giant_clan: 'frostbone_giant_clan',
  faction_frostbone_troll_clan: 'frostbone_giant_clan',
  domain_frostbone_troll_clan: 'frostbone_giant_clan',
  blacksail_corsair_syndicate: 'blacksail_corsair_syndicate',
  faction_blacksail_pirate_fleet: 'blacksail_corsair_syndicate',
  domain_blacksail_pirate_fleet: 'blacksail_corsair_syndicate',
});

export function normalizeHostileFactionId(factionId) {
  const key = String(factionId || '').trim();
  return HOSTILE_FACTION_ID_ALIASES[key] || null;
}

export function toMacroHostileFactionId(factionId) {
  const canonical = normalizeHostileFactionId(factionId);
  return canonical ? HOSTILE_TO_MACRO_FACTION_ID[canonical] : null;
}

function attachMacroFactionAliasesAndFreeze(recordObj) {
  for (const [macroId, canonicalId] of Object.entries(MACRO_TO_HOSTILE_FACTION_ID)) {
    if (
      Object.prototype.hasOwnProperty.call(recordObj, canonicalId) &&
      !Object.prototype.hasOwnProperty.call(recordObj, macroId)
    ) {
      Object.defineProperty(recordObj, macroId, {
        value: recordObj[canonicalId],
        enumerable: false,
        configurable: false,
        writable: false,
      });
    }
  }
  return Object.freeze(recordObj);
}

export const HOSTILE_ATMOSPHERE_PROFILES = attachMacroFactionAliasesAndFreeze({
  cinder_crown_cult: Object.freeze({
    factionId: 'cinder_crown_cult',
    profileId: 'atmo_cinder_volcanic_gloom',
    nameZh: '暗红火山阴霾与飘落余烬灰烬',
    nameEn: 'Crimson Volcanic Gloom & Drifting Cinder Ash',
    sky: Object.freeze({
      zenithSkyColorHex: '#150c0d',
      midSkyColorHex: '#241818',
      horizonHazeColorHex: '#4c1c16',
      bgColorHex: '#241818',
      mieTintHex: '#b84224',
      cloudCover: 0.88,
    }),
    fog: Object.freeze({
      fogColorHex: '#281716',
      rayleighColorTempK: 2350,
      baseFogDensity: 0.00148,
      fogDensityMultiplier: 1.85,
      groundHazeHeightM: 22.0,
    }),
    lighting: Object.freeze({
      sunIntensityScale: 0.62,
      sunColorTintHex: '#d97b54',
      ambientColorHex: '#140909',
      ambientIntensity: 0.042,
      hemiSkyColorHex: '#381b17',
      hemiGroundColorHex: '#080404',
      hemiIntensity: 0.122,
      rimColorHex: '#e23d1e',
      rimIntensity: 0.26,
      exposureScale: 0.93,
      targetKeyToFillRatio: 6.4,
      shaderAoStrength: 1.24,
      shaderShadowContrast: 1.28,
      shaderCavityDarkening: 1.26,
    }),
    particles: Object.freeze({
      mode: 'ash_embers',
      weatherOverride: 'ash_embers',
      density: 0.86,
      spawnRatePerSec: 145,
      sizeRangeM: Object.freeze([0.04, 0.14]),
      speedRangeMps: Object.freeze([0.9, 2.6]),
      windDriftVec3: Object.freeze([0.85, -0.45, 0.52]),
      turbulence: 0.72,
      primaryColorHex: '#ff531a',
      secondaryColorHex: '#2a201f',
      emissiveIntensity: 1.85,
    }),
  }),

  redfang_orc_horde: Object.freeze({
    factionId: 'redfang_orc_horde',
    profileId: 'atmo_redfang_war_smoke',
    nameZh: '硝烟昏黄阴云与战鼓烽烟',
    nameEn: 'Sulfurous War-Smoke Overcast & Beacon Smog',
    sky: Object.freeze({
      zenithSkyColorHex: '#19140f',
      midSkyColorHex: '#2b241d',
      horizonHazeColorHex: '#4a3723',
      bgColorHex: '#2b241d',
      mieTintHex: '#c47b35',
      cloudCover: 0.84,
    }),
    fog: Object.freeze({
      fogColorHex: '#2d241b',
      rayleighColorTempK: 3080,
      baseFogDensity: 0.00136,
      fogDensityMultiplier: 1.72,
      groundHazeHeightM: 18.0,
    }),
    lighting: Object.freeze({
      sunIntensityScale: 0.68,
      sunColorTintHex: '#dfa96a',
      ambientColorHex: '#16110c',
      ambientIntensity: 0.046,
      hemiSkyColorHex: '#3c2f22',
      hemiGroundColorHex: '#0a0806',
      hemiIntensity: 0.134,
      rimColorHex: '#cf6e28',
      rimIntensity: 0.22,
      exposureScale: 0.94,
      targetKeyToFillRatio: 6.0,
      shaderAoStrength: 1.20,
      shaderShadowContrast: 1.24,
      shaderCavityDarkening: 1.22,
    }),
    particles: Object.freeze({
      mode: 'war_smoke_cinders',
      weatherOverride: 'ash_embers',
      density: 0.76,
      spawnRatePerSec: 118,
      sizeRangeM: Object.freeze([0.05, 0.18]),
      speedRangeMps: Object.freeze([1.2, 3.1]),
      windDriftVec3: Object.freeze([1.35, 0.28, -0.42]),
      turbulence: 0.65,
      primaryColorHex: '#d97e2a',
      secondaryColorHex: '#221c17',
      emissiveIntensity: 1.35,
    }),
  }),

  sunken_bell_scourge: Object.freeze({
    factionId: 'sunken_bell_scourge',
    profileId: 'atmo_necropolis_spectral_miasma',
    nameZh: '幽冥苍青死雾与惨绿磷火',
    nameEn: 'Necrotic Spectral Miasma & Pale Phosgene Wisps',
    sky: Object.freeze({
      zenithSkyColorHex: '#081215',
      midSkyColorHex: '#132226',
      horizonHazeColorHex: '#1e393c',
      bgColorHex: '#132226',
      mieTintHex: '#489685',
      cloudCover: 0.90,
    }),
    fog: Object.freeze({
      fogColorHex: '#14262a',
      rayleighColorTempK: 7650,
      baseFogDensity: 0.00162,
      fogDensityMultiplier: 2.02,
      groundHazeHeightM: 14.5,
    }),
    lighting: Object.freeze({
      sunIntensityScale: 0.54,
      sunColorTintHex: '#8ab8b0',
      ambientColorHex: '#081214',
      ambientIntensity: 0.038,
      hemiSkyColorHex: '#1d383c',
      hemiGroundColorHex: '#05090a',
      hemiIntensity: 0.115,
      rimColorHex: '#38e29c',
      rimIntensity: 0.25,
      exposureScale: 0.91,
      targetKeyToFillRatio: 6.6,
      shaderAoStrength: 1.26,
      shaderShadowContrast: 1.32,
      shaderCavityDarkening: 1.30,
    }),
    particles: Object.freeze({
      mode: 'spectral_wisp_mist',
      weatherOverride: 'fog',
      density: 0.88,
      spawnRatePerSec: 96,
      sizeRangeM: Object.freeze([0.08, 0.26]),
      speedRangeMps: Object.freeze([0.35, 1.15]),
      windDriftVec3: Object.freeze([0.28, 0.22, 0.34]),
      turbulence: 0.84,
      primaryColorHex: '#46ffa8',
      secondaryColorHex: '#1f4245',
      emissiveIntensity: 2.05,
    }),
  }),

  frostbone_giant_clan: Object.freeze({
    factionId: 'frostbone_giant_clan',
    profileId: 'atmo_frostbone_polar_blizzard',
    nameZh: '铁青极夜暴雪与刺骨寒霾',
    nameEn: 'Iron-Slate Polar Blizzard & Biting Frost Haze',
    sky: Object.freeze({
      zenithSkyColorHex: '#0e1621',
      midSkyColorHex: '#1d2836',
      horizonHazeColorHex: '#2e4156',
      bgColorHex: '#1d2836',
      mieTintHex: '#7fb0dc',
      cloudCover: 0.92,
    }),
    fog: Object.freeze({
      fogColorHex: '#1e2b3a',
      rayleighColorTempK: 9200,
      baseFogDensity: 0.00154,
      fogDensityMultiplier: 1.92,
      groundHazeHeightM: 26.0,
    }),
    lighting: Object.freeze({
      sunIntensityScale: 0.64,
      sunColorTintHex: '#b2d3f4',
      ambientColorHex: '#0c141e',
      ambientIntensity: 0.044,
      hemiSkyColorHex: '#283b52',
      hemiGroundColorHex: '#070b10',
      hemiIntensity: 0.128,
      rimColorHex: '#6ab8ff',
      rimIntensity: 0.25,
      exposureScale: 0.93,
      targetKeyToFillRatio: 6.2,
      shaderAoStrength: 1.22,
      shaderShadowContrast: 1.26,
      shaderCavityDarkening: 1.24,
    }),
    particles: Object.freeze({
      mode: 'polar_horizontal_blizzard',
      weatherOverride: 'blizzard',
      density: 0.94,
      spawnRatePerSec: 210,
      sizeRangeM: Object.freeze([0.04, 0.13]),
      speedRangeMps: Object.freeze([4.8, 9.4]),
      windDriftVec3: Object.freeze([3.8, -1.6, 2.1]),
      turbulence: 0.78,
      primaryColorHex: '#d8ecff',
      secondaryColorHex: '#739cc2',
      emissiveIntensity: 0.55,
    }),
  }),

  blacksail_corsair_syndicate: Object.freeze({
    factionId: 'blacksail_corsair_syndicate',
    profileId: 'atmo_blacksail_gallows_squall',
    nameZh: '海雾阴霾与阴森绞架雷云',
    nameEn: 'Brine-Soaked Sea Mist & Gallows Thunderhead Squall',
    sky: Object.freeze({
      zenithSkyColorHex: '#0d141c',
      midSkyColorHex: '#1b242e',
      horizonHazeColorHex: '#2b3a48',
      bgColorHex: '#1b242e',
      mieTintHex: '#6b8fa8',
      cloudCover: 0.87,
    }),
    fog: Object.freeze({
      fogColorHex: '#1c2631',
      rayleighColorTempK: 6850,
      baseFogDensity: 0.00142,
      fogDensityMultiplier: 1.78,
      groundHazeHeightM: 19.5,
    }),
    lighting: Object.freeze({
      sunIntensityScale: 0.60,
      sunColorTintHex: '#a4bed4',
      ambientColorHex: '#0b1219',
      ambientIntensity: 0.043,
      hemiSkyColorHex: '#253544',
      hemiGroundColorHex: '#060a0e',
      hemiIntensity: 0.126,
      rimColorHex: '#5c94c6',
      rimIntensity: 0.23,
      exposureScale: 0.93,
      targetKeyToFillRatio: 6.1,
      shaderAoStrength: 1.21,
      shaderShadowContrast: 1.25,
      shaderCavityDarkening: 1.24,
    }),
    particles: Object.freeze({
      mode: 'sea_mist_squall',
      weatherOverride: 'thunderstorm',
      density: 0.80,
      spawnRatePerSec: 155,
      sizeRangeM: Object.freeze([0.03, 0.12]),
      speedRangeMps: Object.freeze([3.2, 6.5]),
      windDriftVec3: Object.freeze([-1.95, -2.4, -1.25]),
      turbulence: 0.68,
      primaryColorHex: '#9bbad2',
      secondaryColorHex: '#354b5e',
      emissiveIntensity: 0.45,
    }),
  }),
});

export const HOSTILE_FACTIONS_CATALOG = attachMacroFactionAliasesAndFreeze({
  cinder_crown_cult: Object.freeze({
    id: 'cinder_crown_cult',
    nameZh: '烬冠深渊教团',
    nameEn: 'Cult of the Cinder Crown',
    shortLabelZh: '烬冠教团',
    icon: 'icon_fireball',
    bannerColorHex: '#681b15',
    accentColorHex: '#b83c24',
    threatLevel: 5,
    threatTier: 'S',
    recommendedLevelRange: Object.freeze([11, 16]),
    aggressionStance: 'zealous_extermination',
    preferredTerrain: Object.freeze({
      summaryZh: '活火山口盆地、黑曜熔岩荒原与撕裂玄武岩台地',
      biomes: Object.freeze(['abyssal_crag', 'volcanic_caldera', 'basalt_wastes']),
      landforms: Object.freeze(['CalderaVolcanicBasin', 'BasaltMesaPlateau']),
      minElevationM: 5.5,
      corruptionGroundStyle: 'scorched_obsidian_fissures',
    }),
    loreZh: '崇拜碎裂烬冠与地心火脉古神的狂热苦修教团，以巨型黑铁锁链钉入大地裂隙抽取深渊余烬，在黑曜四尖塔祭坛中锻造腐化魔晶并囚禁异端。',
    loreEn: 'Fanatical obsidian ascetics who chain volcanic rifts to harvest abyssal embers beneath four-spired basalt citadels.',
    patrolConfig: Object.freeze({
      patrolRadiusM: 145,
      roadInterdictionWeight: 0.72,
      unitRoster: Object.freeze([
        Object.freeze({ unitId: 'cult_obsidian_templar', role: 'vanguard_heavy', countRange: [1, 2], cr: 7 }),
        Object.freeze({ unitId: 'cult_fanatic', role: 'ritual_caster', countRange: [1, 2], cr: 5 }),
        Object.freeze({ unitId: 'cult_cinder_acolyte', role: 'skirmisher', countRange: [2, 4], cr: 3 }),
        Object.freeze({ unitId: 'duergar_soulblade', role: 'flanker', countRange: [1, 2], cr: 4 }),
      ]),
    }),
    primaryStrongholdArchetype: 'ObsidianSacrificialCitadel',
    supportedArchetypes: Object.freeze([
      'ObsidianSacrificialCitadel',
      'CinderObsidianHellgatePortal',
      'AbyssalChainCorruptionPylon',
      'VolcanicSlaveMineDerrick',
      'DarkInquisitorPrisonTower',
      'BlightedWatchtowerSignalPyre',
    ]),
    atmosphereProfile: HOSTILE_ATMOSPHERE_PROFILES.cinder_crown_cult,
  }),

  redfang_orc_horde: Object.freeze({
    id: 'redfang_orc_horde',
    nameZh: '赤牙兽人与地精掠夺军团',
    nameEn: 'Redfang Orc & Goblin Raider Horde',
    shortLabelZh: '赤牙军团',
    icon: 'icon_sword',
    bannerColorHex: '#732e17',
    accentColorHex: '#b86428',
    threatLevel: 4,
    threatTier: 'A',
    recommendedLevelRange: Object.freeze([6, 11]),
    aggressionStance: 'caravan_raiding_siege',
    preferredTerrain: Object.freeze({
      summaryZh: '险峻荒山裂谷、风蚀赤岩恶地与大陆商道咽喉要冲',
      biomes: Object.freeze(['broken_badlands', 'badland_ravine', 'autumn_oak_wood']),
      landforms: Object.freeze(['WindcarvedBadlandButtes', 'SunkenKarstGorge', 'BasaltMesaPlateau']),
      minElevationM: 4.5,
      corruptionGroundStyle: 'trampled_ash_and_wheel_ruts',
    }),
    loreZh: '由赤牙大督军统合荒山诸部狂战兽人、大地精重甲军团与座狼骑兵组成的掠夺联军，在商道峡口架设拒马木刺关卡与重型配重投石阵地。',
    loreEn: 'An iron-fisted warband of Redfang orcs, hobgoblin engineers, and wolf-riding goblins fortifying mountain trade passes.',
    patrolConfig: Object.freeze({
      patrolRadiusM: 165,
      roadInterdictionWeight: 0.95,
      unitRoster: Object.freeze([
        Object.freeze({ unitId: 'orc_warchief', role: 'commander', countRange: [1, 1], cr: 6 }),
        Object.freeze({ unitId: 'orc_berserker', role: 'shock_melee', countRange: [2, 3], cr: 4 }),
        Object.freeze({ unitId: 'hobgoblin_legionnaire', role: 'shield_wall', countRange: [2, 4], cr: 3 }),
        Object.freeze({ unitId: 'goblin_raider', role: 'wolf_outrider', countRange: [2, 4], cr: 1 }),
        Object.freeze({ unitId: 'goblin_archer', role: 'ranged_ambusher', countRange: [2, 3], cr: 1 }),
      ]),
    }),
    primaryStrongholdArchetype: 'OrcishWarlordTimberFortress',
    supportedArchetypes: Object.freeze([
      'OrcishWarlordTimberFortress',
      'OrcishWarDrumArenaPit',
      'HighwayRaiderambushBarricade',
      'RaiderCapturedCaravanStockade',
      'GoblinWolfPenWatchtower',
      'SiegeTrebuchetEncampment',
      'BonePileWyvernRoost',
      'BlightedWatchtowerSignalPyre',
    ]),
    atmosphereProfile: HOSTILE_ATMOSPHERE_PROFILES.redfang_orc_horde,
  }),

  sunken_bell_scourge: Object.freeze({
    id: 'sunken_bell_scourge',
    nameZh: '沉钟亡灵天灾领',
    nameEn: 'Sunken-Bell Undead Scourge',
    shortLabelZh: '沉钟天灾',
    icon: 'icon_eye',
    bannerColorHex: '#1e423d',
    accentColorHex: '#4f9e86',
    threatLevel: 4,
    threatTier: 'A+',
    recommendedLevelRange: Object.freeze([8, 13]),
    aggressionStance: 'undying_blight_expansion',
    preferredTerrain: Object.freeze({
      summaryZh: '枯木黑沼湿地、沉没修道院古战场与荒野阴森十字路墓园',
      biomes: Object.freeze(['sunken_marsh_ruins', 'blighted_fen', 'deadwood_mire']),
      landforms: Object.freeze(['BraidedRiverDelta', 'AncientTitanPlain', 'SunkenKarstGorge']),
      minElevationM: 2.1,
      corruptionGroundStyle: 'blighted_mire_and_grave_moss',
    }),
    loreZh: '腐渊丧钟在黑沼深处自鸣后苏醒的古战场亡灵天灾，依托坍塌哥特陵寝与青铜瘟疫炼尸釜散播幽冥死雾，令踏入领地的生者迷失于惨绿魂火之中。',
    loreEn: 'Risen legions bound to the tolling Sunken Bell, spreading phosgene mire from gothic necropolises and plague cauldrons.',
    patrolConfig: Object.freeze({
      patrolRadiusM: 135,
      roadInterdictionWeight: 0.78,
      unitRoster: Object.freeze([
        Object.freeze({ unitId: 'wight_death_knight', role: 'dread_champion', countRange: [1, 1], cr: 7 }),
        Object.freeze({ unitId: 'necromancer', role: 'summoner', countRange: [1, 2], cr: 6 }),
        Object.freeze({ unitId: 'skeleton_pikeman', role: 'phalanx', countRange: [3, 5], cr: 2 }),
        Object.freeze({ unitId: 'skeleton_soulbow', role: 'spectral_archer', countRange: [2, 3], cr: 2 }),
        Object.freeze({ unitId: 'corrupted_myconid_husk', role: 'plague_carrier', countRange: [1, 2], cr: 3 }),
      ]),
    }),
    primaryStrongholdArchetype: 'BlightedNecropolisMausoleum',
    supportedArchetypes: Object.freeze([
      'BlightedNecropolisMausoleum',
      'SunkenBellHangingBelfry',
      'UndeadBoneOssuaryChapel',
      'PlagueCauldronAltarRuins',
      'CursedGallowsCrossroads',
      'DarkInquisitorPrisonTower',
      'BlightedWatchtowerSignalPyre',
    ]),
    atmosphereProfile: HOSTILE_ATMOSPHERE_PROFILES.sunken_bell_scourge,
  }),

  frostbone_giant_clan: Object.freeze({
    id: 'frostbone_giant_clan',
    nameZh: '霜骸巨魔与凛冬蛮族',
    nameEn: 'Frostbone Giant & Winter Barbarian Clan',
    shortLabelZh: '霜骸氏族',
    icon: 'icon_shield',
    bannerColorHex: '#2d465c',
    accentColorHex: '#6c95b8',
    threatLevel: 4,
    threatTier: 'A',
    recommendedLevelRange: Object.freeze([9, 14]),
    aggressionStance: 'blizzard_hunt_dominance',
    preferredTerrain: Object.freeze({
      summaryZh: '北境极寒雪山、冰川圈谷绝壁与永冻冰封高原',
      biomes: Object.freeze(['glacial_peaks', 'frost_tundra', 'montane_terrace']),
      landforms: Object.freeze(['AlpineGlacialCirque', 'SteppedLimestoneTerraces']),
      minElevationM: 6.0,
      corruptionGroundStyle: 'permafrost_ice_crust',
    }),
    loreZh: '盘踞北境极夜冰原的霜骸巨魔萨满与凛冬蛮族猎手，以远古猛犸巨兽肋骨与万年寒冰筑起大帐堡垒，借冰晶图腾召唤封锁山口的刺骨暴雪。',
    loreEn: 'Glacial giant-kin and winter reavers dwelling beneath mammoth-rib ice bastions and storm-calling frost totems.',
    patrolConfig: Object.freeze({
      patrolRadiusM: 150,
      roadInterdictionWeight: 0.80,
      unitRoster: Object.freeze([
        Object.freeze({ unitId: 'hobgoblin_warlord', role: 'ice_chieftain', countRange: [1, 1], cr: 6 }),
        Object.freeze({ unitId: 'bugbear_brute', role: 'frost_mauler', countRange: [1, 2], cr: 5 }),
        Object.freeze({ unitId: 'frostpine_poacher', role: 'blizzard_tracker', countRange: [2, 4], cr: 3 }),
        Object.freeze({ unitId: 'orc_berserker', role: 'reaver', countRange: [1, 2], cr: 4 }),
      ]),
    }),
    primaryStrongholdArchetype: 'MammothRibGlacialBastion',
    supportedArchetypes: Object.freeze([
      'MammothRibGlacialBastion',
      'FrostboneFrozenShipwreckCamp',
      'FrostTotemBlizzardShrine',
      'BonePileWyvernRoost',
      'HighwayRaiderambushBarricade',
      'BlightedWatchtowerSignalPyre',
    ]),
    atmosphereProfile: HOSTILE_ATMOSPHERE_PROFILES.frostbone_giant_clan,
  }),

  blacksail_corsair_syndicate: Object.freeze({
    id: 'blacksail_corsair_syndicate',
    nameZh: '黑帆海盗与暗影劫掠团',
    nameEn: 'Blacksail Corsair & Shadow Raider Syndicate',
    shortLabelZh: '黑帆辛迪加',
    icon: 'icon_pack',
    bannerColorHex: '#233647',
    accentColorHex: '#62a0d4',
    threatLevel: 3,
    threatTier: 'B+',
    recommendedLevelRange: Object.freeze([5, 10]),
    aggressionStance: 'coastal_piracy_and_smuggling',
    preferredTerrain: Object.freeze({
      summaryZh: '南部海湾暗礁洞窟、断崖海岬与沿海密林黑店商路',
      biomes: Object.freeze(['coastal_bluff_cliff', 'reef_cove', 'highland_meadow']),
      landforms: Object.freeze(['CoastalHeadlandFjordShelf', 'BraidedRiverDelta']),
      minElevationM: 2.2,
      corruptionGroundStyle: 'brine_slick_reef_and_tar',
    }),
    loreZh: '把持南部暗礁海湾与走私密道的黑帆海盗辛迪加，将两艘断裂大型帆船架设于海礁石堡之上，在海崖点燃诱船假灯塔并派遣暗影强弩手劫掠内陆商队。',
    loreEn: 'Cutthroat corsairs and highway syndicates ruling twin-galleon reef fortresses and cliffside false-beacon caves.',
    patrolConfig: Object.freeze({
      patrolRadiusM: 140,
      roadInterdictionWeight: 0.90,
      unitRoster: Object.freeze([
        Object.freeze({ unitId: 'bandit_captain', role: 'corsair_bosun', countRange: [1, 1], cr: 5 }),
        Object.freeze({ unitId: 'black_sail_pirate', role: 'boarding_cutlass', countRange: [2, 4], cr: 3 }),
        Object.freeze({ unitId: 'black_sail_harpooner', role: 'harpoon_specialist', countRange: [1, 2], cr: 3 }),
        Object.freeze({ unitId: 'bandit_crossbowman', role: 'ambush_sniper', countRange: [2, 3], cr: 2 }),
        Object.freeze({ unitId: 'drow_assassin', role: 'shadow_enforcer', countRange: [1, 1], cr: 5 }),
      ]),
    }),
    primaryStrongholdArchetype: 'ShipwreckCorsairSeaFort',
    supportedArchetypes: Object.freeze([
      'ShipwreckCorsairSeaFort',
      'CorsairSmugglerRumDistillery',
      'SmugglerCliffsideBeaconCave',
      'HighwayRaiderambushBarricade',
      'RaiderCapturedCaravanStockade',
      'CursedGallowsCrossroads',
    ]),
    atmosphereProfile: HOSTILE_ATMOSPHERE_PROFILES.blacksail_corsair_syndicate,
  }),
});

export const HOSTILE_FACTION_LIST = Object.freeze(
  HOSTILE_FACTION_IDS.map((id) => HOSTILE_FACTIONS_CATALOG[id])
);

export function getHostileFactionById(factionId) {
  const raw = String(factionId || '');
  const canonical = normalizeHostileFactionId(raw) || raw;
  return HOSTILE_FACTIONS_CATALOG[canonical] || null;
}

export function getHostileAtmosphereProfile(factionId) {
  const raw = String(factionId || '');
  const canonical = normalizeHostileFactionId(raw) || raw;
  return HOSTILE_ATMOSPHERE_PROFILES[canonical] || null;
}

/* ============================================================================
 * 2. CALIBRATED WEATHERED DARK ARCHITECTURAL PBR & GREEDY VOXEL MATERIAL LIBRARY
 *    Dark Stone / Timber / Iron Albedo calibrated to CIE L* 0.16 ~ 0.34 (+-5% block variation),
 *    strictly eliminating pure-black dead-black silhouettes under chiaroscuro lighting.
 * ========================================================================== */

const STRONGHOLD_VOXEL_SIZE_M = 0.18;
const OUTPOST_VOXEL_SIZE_M = 0.16;

const SHARED_DARK_MATERIALS = new Map();
let _SHARED_HOSTILE_VOXEL_PBR_MAT = null;
let _SHARED_HOSTILE_VOXEL_EMISSIVE_MAT = null;

function getSharedHostileVoxelMaterials() {
  if (!_SHARED_HOSTILE_VOXEL_PBR_MAT) {
    _SHARED_HOSTILE_VOXEL_PBR_MAT = createVoxelPBRMaterial({
      roughness: 0.84,
      metalness: 0.06,
    });
    _SHARED_HOSTILE_VOXEL_PBR_MAT.name = 'hostile_dark_domain_voxel_pbr';
  }
  if (!_SHARED_HOSTILE_VOXEL_EMISSIVE_MAT) {
    _SHARED_HOSTILE_VOXEL_EMISSIVE_MAT = createVoxelEmissiveMaterial({
      peakHdr: 1.32,
    });
    _SHARED_HOSTILE_VOXEL_EMISSIVE_MAT.name = 'hostile_dark_domain_voxel_emissive';
  }
  return {
    pbrMaterial: _SHARED_HOSTILE_VOXEL_PBR_MAT,
    emissiveMaterial: _SHARED_HOSTILE_VOXEL_EMISSIVE_MAT,
  };
}

export const DARK_PBR_MATERIAL_SPECS = Object.freeze({
  obsidian_basalt: Object.freeze({ color: '#313540', roughness: 0.76, metalness: 0.18 }),
  obsidian_polished: Object.freeze({ color: '#3c414f', roughness: 0.38, metalness: 0.32 }),
  scorched_earth: Object.freeze({ color: '#362d29', roughness: 0.94, metalness: 0.04 }),
  volcanic_ash_stone: Object.freeze({ color: '#3e3532', roughness: 0.86, metalness: 0.08 }),
  rusted_black_iron: Object.freeze({ color: '#3d434f', roughness: 0.46, metalness: 0.84 }),
  corroded_bronze: Object.freeze({ color: '#41695b', roughness: 0.52, metalness: 0.74 }),
  charred_timber: Object.freeze({ color: '#3f3025', roughness: 0.88, metalness: 0.05 }),
  rough_pine_bark: Object.freeze({ color: '#4d3a2c', roughness: 0.90, metalness: 0.03 }),
  weathered_driftwood: Object.freeze({ color: '#524234', roughness: 0.85, metalness: 0.05 }),
  pale_colossus_bone: Object.freeze({ color: '#d2cab6', roughness: 0.66, metalness: 0.06 }),
  aged_skull_ivory: Object.freeze({ color: '#c2b7a0', roughness: 0.72, metalness: 0.05 }),
  decayed_gravestone: Object.freeze({ color: '#4d5654', roughness: 0.88, metalness: 0.06 }),
  blighted_mire_mud: Object.freeze({ color: '#2d3732', roughness: 0.93, metalness: 0.04 }),
  glacial_permafrost_rock: Object.freeze({ color: '#374757', roughness: 0.80, metalness: 0.10 }),
  snow_crusted_granite: Object.freeze({ color: '#596b7d', roughness: 0.76, metalness: 0.08 }),
  translucent_glacial_ice: Object.freeze({
    color: '#72aad0',
    roughness: 0.22,
    metalness: 0.14,
    transparent: true,
    opacity: 0.88,
  }),
  mammoth_hide_leather: Object.freeze({ color: '#4b382c', roughness: 0.84, metalness: 0.04, side: THREE.DoubleSide }),
  tattered_black_sail: Object.freeze({ color: '#2f343f', roughness: 0.90, metalness: 0.03, side: THREE.DoubleSide }),
  crimson_war_banner: Object.freeze({ color: '#69221c', roughness: 0.86, metalness: 0.04, side: THREE.DoubleSide }),
  crimson_ochre_banner: Object.freeze({ color: '#752d21', roughness: 0.87, metalness: 0.04, side: THREE.DoubleSide }),
  cold_iron_banner: Object.freeze({ color: '#36424e', roughness: 0.86, metalness: 0.08, side: THREE.DoubleSide }),
  necrotic_shroud_cloth: Object.freeze({ color: '#2d4440', roughness: 0.88, metalness: 0.03, side: THREE.DoubleSide }),
  reef_barnacle_rock: Object.freeze({ color: '#374349', roughness: 0.89, metalness: 0.07 }),
  ashlar_slate_dark: Object.freeze({ color: '#333a44', roughness: 0.84, metalness: 0.09 }),
  ashlar_slate_mid: Object.freeze({ color: '#434c58', roughness: 0.82, metalness: 0.08 }),
  ochre_blood_flagstone: Object.freeze({ color: '#47302a', roughness: 0.87, metalness: 0.06 }),
  rammed_permafrost_stone: Object.freeze({ color: '#405161', roughness: 0.79, metalness: 0.09 }),
  tarred_ship_plank: Object.freeze({ color: '#423328', roughness: 0.88, metalness: 0.05 }),
  coastal_gravel_sand: Object.freeze({ color: '#595044', roughness: 0.92, metalness: 0.03 }),
  blood_ember_glow: Object.freeze({
    color: '#ff421e',
    emissive: '#ff3314',
    emissiveIntensity: 2.2,
    roughness: 0.30,
    metalness: 0.10,
  }),
  orc_brazier_flame: Object.freeze({
    color: '#ff8a24',
    emissive: '#ff6f14',
    emissiveIntensity: 2.0,
    roughness: 0.34,
    metalness: 0.08,
  }),
  necrotic_soul_flame: Object.freeze({
    color: '#3dff9e',
    emissive: '#26e888',
    emissiveIntensity: 2.3,
    roughness: 0.28,
    metalness: 0.10,
  }),
  frost_rune_crystal: Object.freeze({
    color: '#78ccff',
    emissive: '#42a8ff',
    emissiveIntensity: 1.9,
    roughness: 0.18,
    metalness: 0.20,
  }),
  corsair_beacon_flame: Object.freeze({
    color: '#ffae42',
    emissive: '#ff9424',
    emissiveIntensity: 2.0,
    roughness: 0.32,
    metalness: 0.08,
  }),
  blighted_violet_mire: Object.freeze({ color: '#342840', roughness: 0.93, metalness: 0.04 }),
  withered_corpse_moss: Object.freeze({ color: '#314537', roughness: 0.91, metalness: 0.03 }),
  corroded_copper_still: Object.freeze({ color: '#6e4732', roughness: 0.44, metalness: 0.78 }),
  blighted_violet_pyre: Object.freeze({
    color: '#88459c',
    emissive: '#6e3282',
    emissiveIntensity: 1.85,
    roughness: 0.32,
    metalness: 0.12,
  }),
});

export function getDarkDomainMaterial(materialKey) {
  const key = DARK_PBR_MATERIAL_SPECS[materialKey] ? materialKey : 'obsidian_basalt';
  let mat = SHARED_DARK_MATERIALS.get(key);
  if (!mat) {
    const spec = DARK_PBR_MATERIAL_SPECS[key];
    mat = new THREE.MeshStandardMaterial({
      name: `dark_domain_${key}`,
      color: new THREE.Color(spec.color),
      roughness: spec.roughness,
      metalness: spec.metalness,
      transparent: Boolean(spec.transparent),
      opacity: spec.opacity ?? 1.0,
      side: spec.side ?? THREE.FrontSide,
      emissive: spec.emissive ? new THREE.Color(spec.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: spec.emissiveIntensity ?? 0.0,
    });
    SHARED_DARK_MATERIALS.set(key, mat);
  }
  return mat;
}

const MAT_KEY_HEX_INT = Object.freeze(
  Object.keys(DARK_PBR_MATERIAL_SPECS).reduce((acc, k) => {
    acc[k] = parseInt(DARK_PBR_MATERIAL_SPECS[k].color.slice(1), 16);
    return acc;
  }, {})
);

export const MIN_DARK_STONE_CIE_L01 = 0.1785;

function srgbByteToLinear01(byteVal) {
  const c = (byteVal & 0xff) / 255.0;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function computeHexCieL01(hexInt) {
  const n = typeof hexInt === 'string' ? parseInt(hexInt.replace('#', ''), 16) : (hexInt >>> 0);
  const r = srgbByteToLinear01((n >>> 16) & 0xff);
  const g = srgbByteToLinear01((n >>> 8) & 0xff);
  const b = srgbByteToLinear01(n & 0xff);
  const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const fY = Y > 216.0 / 24389.0 ? Math.cbrt(Y) : (841.0 / 108.0) * Y + 4.0 / 29.0;
  return (116.0 * fY - 16.0) / 100.0;
}

export function enforceMinDarkStoneCieL01(hexInt, minL01 = MIN_DARK_STONE_CIE_L01) {
  let n = typeof hexInt === 'string' ? parseInt(hexInt.replace('#', ''), 16) : (hexInt >>> 0);
  if (computeHexCieL01(n) >= minL01) return n;
  let r = Math.max(38, (n >>> 16) & 0xff);
  let g = Math.max(38, (n >>> 8) & 0xff);
  let b = Math.max(38, n & 0xff);
  for (let iter = 0; iter < 18; iter++) {
    const cur = (r << 16) | (g << 8) | b;
    if (computeHexCieL01(cur) >= minL01) return cur;
    r = Math.min(255, Math.round(r * 1.06 + 2));
    g = Math.min(255, Math.round(g * 1.06 + 2));
    b = Math.min(255, Math.round(b * 1.06 + 2));
  }
  return (r << 16) | (g << 8) | b;
}

function createReadableDarkStoneSampler(palette, mortarHex, seed = 0, minChannelFloor = 40, minL01 = MIN_DARK_STONE_CIE_L01) {
  const safePalette = palette.map((c) => enforceMinDarkStoneCieL01(c, minL01 + 0.012));
  const safeMortar = enforceMinDarkStoneCieL01(mortarHex, minL01);
  const rawFn = createWeatherVariedStoneSampler(safePalette, safeMortar, seed, minChannelFloor);
  return (vx, vy, vz) => enforceMinDarkStoneCieL01(rawFn(vx, vy, vz), minL01);
}

function matKeyToHexInt(matKey, fallback = 0x383d47) {
  if (typeof matKey === 'number') return matKey;
  return MAT_KEY_HEX_INT[matKey] ?? fallback;
}

function buildFactionStoneKit(factionId, seedSalt = 0) {
  if (factionId === 'sunken_bell_scourge') {
    // 沉钟亡灵：惨白风化墓石 + 铜绿青铜
    return {
      bedrockFn: createReadableDarkStoneSampler([0x2f3833, 0x38423d, 0x343d39], 0x28302c, seedSalt + 3, 38),
      primaryStoneFn: createReadableDarkStoneSampler([0x464f4d, 0x515b58, 0x3d4644, 0x5b6663], 0x313837, seedSalt + 7, 40),
      trimStoneFn: createReadableDarkStoneSampler([0x646e6b, 0x717c78, 0x58625f], 0x424a48, seedSalt + 11, 44),
      courtFn: createReadableDarkStoneSampler([0x3c4442, 0x48524f, 0x343c3a], 0x2b3230, seedSalt + 13, 38),
      timberFn: createReadableDarkStoneSampler([0x423328, 0x4e3c2f], 0x33271e, seedSalt + 17, 36),
      accentMetalHex: 0x426b5d, // Verdigris corroded bronze
      ironHex: 0x3e4550,
      boneHex: 0xcfc7b3,
      ivoryHex: 0xc0b59e,
      bannerHexA: 0x2d4540,
      bannerHexB: 0x38544e,
      flameHexA: 0x38f29c,
      flameHexB: 0x8affc8,
    };
  }
  if (factionId === 'redfang_orc_horde') {
    // 赤牙兽人：烟熏焦木 + 冷锻铁箍
    return {
      bedrockFn: createReadableDarkStoneSampler([0x332a26, 0x3d332e, 0x463b36], 0x2a221f, seedSalt + 5, 36),
      primaryStoneFn: createReadableDarkStoneSampler([0x3d3735, 0x48413e, 0x524a47], 0x2f2a28, seedSalt + 9, 38),
      trimStoneFn: createReadableDarkStoneSampler([0x524945, 0x5e544f], 0x383230, seedSalt + 13, 40),
      courtFn: createReadableDarkStoneSampler([0x3b332f, 0x473c37, 0x4d362f], 0x2d2623, seedSalt + 17, 36),
      timberFn: createReadableDarkStoneSampler([0x3e2e23, 0x4b382b, 0x554031], 0x31241b, seedSalt + 21, 36),
      hideFn: createReadableDarkStoneSampler([0x4d392c, 0x5a4334, 0x423025], 0x36271e, seedSalt + 25, 36),
      accentMetalHex: 0x464e5b, // Cold-forged iron bands
      ironHex: 0x3e4551,
      boneHex: 0xd4ccb8,
      ivoryHex: 0xc3b8a1,
      bannerHexA: 0x73291e,
      bannerHexB: 0x5c2017,
      flameHexA: 0xff8222,
      flameHexB: 0xffc64d,
    };
  }
  if (factionId === 'frostbone_giant_clan') {
    // 霜骸氏族：霜裂青灰花岗岩 + 苍白巨兽骨肋
    return {
      bedrockFn: createReadableDarkStoneSampler([0x33414f, 0x3d4e5e, 0x46596b], 0x293540, seedSalt + 5, 38),
      primaryStoneFn: createReadableDarkStoneSampler([0x3b4a59, 0x47596b, 0x53677c], 0x2e3b47, seedSalt + 9, 40),
      trimStoneFn: createReadableDarkStoneSampler([0x5c6f82, 0x6b8094, 0x506273], 0x3f4e5c, seedSalt + 13, 44),
      courtFn: createReadableDarkStoneSampler([0x384756, 0x465869, 0x586b7d], 0x2c3844, seedSalt + 17, 38),
      iceFn: createReadableDarkStoneSampler([0x6fa8cc, 0x86bedf, 0x5e96ba], 0x4c82a6, seedSalt + 21, 48),
      timberFn: createReadableDarkStoneSampler([0x453529, 0x523f31], 0x362920, seedSalt + 25, 36),
      hideFn: createReadableDarkStoneSampler([0x4c392d, 0x594436], 0x3a2b22, seedSalt + 29, 36),
      accentMetalHex: 0x526070,
      ironHex: 0x414a57,
      boneHex: 0xd8d0bc,
      ivoryHex: 0xc7bea8,
      bannerHexA: 0x364452,
      bannerHexB: 0x445566,
      flameHexA: 0x64c2ff,
      flameHexB: 0xb8e6ff,
    };
  }
  if (factionId === 'blacksail_corsair_syndicate') {
    // 黑帆海盗：潮蚀藤壶礁石 + 船木铁锚
    return {
      bedrockFn: createReadableDarkStoneSampler([0x323c42, 0x3c484f, 0x45524d], 0x283136, seedSalt + 5, 38),
      primaryStoneFn: createReadableDarkStoneSampler([0x38444a, 0x445259, 0x4f5e66, 0x4c5751], 0x2c363b, seedSalt + 9, 40),
      trimStoneFn: createReadableDarkStoneSampler([0x525f66, 0x5e6c73, 0x56615a], 0x3a4449, seedSalt + 13, 42),
      courtFn: createReadableDarkStoneSampler([0x364248, 0x465157, 0x4a3b2e], 0x2b3439, seedSalt + 17, 38),
      timberFn: createReadableDarkStoneSampler([0x433428, 0x503e30, 0x5c4738], 0x35291f, seedSalt + 21, 36),
      sailFn: createReadableDarkStoneSampler([0x2e323c, 0x373c48, 0x404654], 0x272a33, seedSalt + 25, 38),
      accentMetalHex: 0x6e4833, // Corroded copper / naval bronze
      ironHex: 0x404754, // Forged iron ship anchors & cannon
      boneHex: 0xcfc6b2,
      ivoryHex: 0xc0b59e,
      bannerHexA: 0x2f333d,
      bannerHexB: 0x3b404d,
      flameHexA: 0xffab38,
      flameHexB: 0xffe07d,
    };
  }
  // Default: 烬冠教团 (cinder_crown_cult) — 风化灰黑玄武岩 + 暗金/熔岩脉
  return {
    bedrockFn: createReadableDarkStoneSampler([0x312a27, 0x3a322f, 0x2e313a], 0x282321, seedSalt + 3, 38),
    primaryStoneFn: createReadableDarkStoneSampler([0x2f323b, 0x383c47, 0x414653, 0x343843], 0x272a32, seedSalt + 7, 39),
    trimStoneFn: createReadableDarkStoneSampler([0x454a57, 0x505665, 0x3d424e], 0x313540, seedSalt + 11, 42),
    courtFn: createReadableDarkStoneSampler([0x31343e, 0x3d3533, 0x46312b], 0x282a32, seedSalt + 15, 38),
    timberFn: createReadableDarkStoneSampler([0x403025, 0x4c392c], 0x32251c, seedSalt + 19, 36),
    accentMetalHex: 0x9c783c, // Dark-gold ritual bronze trim
    ironHex: 0x3e4450,
    boneHex: 0xd0c8b4,
    ivoryHex: 0xc1b69f,
    bannerHexA: 0x69211b,
    bannerHexB: 0x541a15,
    flameHexA: 0xff441c,
    flameHexB: 0xff8c2b,
  };
}

/* ============================================================================
 * 3. PURE 0.16m~0.18m GREEDY MICRO-VOXEL GEOMETRY CACHE & SUB-ASSEMBLY BUILDERS
 *    100% BufferGeometry via buildGreedyVoxelGeometry (ZERO Cone/Cylinder/Box Geo!)
 * ========================================================================== */

const _POOLED_MICRO_VOXEL_TEMPLATES = new Map();
const _CORE_FORTRESS_GEOM_CACHE = new Map();

function instantiateClonedVoxelTemplate(cacheKey, minX, minY, minZ, maxX, maxY, maxZ, voxelSize, paintFn, groupName = 'voxel_submesh') {
  let cached = _POOLED_MICRO_VOXEL_TEMPLATES.get(cacheKey);
  if (!cached) {
    const sx = Math.max(3, Math.round((maxX - minX) / voxelSize));
    const sy = Math.max(3, Math.round((maxY - minY) / voxelSize));
    const sz = Math.max(3, Math.round((maxZ - minZ) / voxelSize));
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const painter = new StandaloneVolumeWorldPainter(vol, minX, minY, minZ, voxelSize);
    const builder = new RelativeDioramaBuilder(painter, 0, 0);
    paintFn(builder);
    const originOffset = {
      x: painter.alignedMinX,
      y: painter.alignedMinY,
      z: painter.alignedMinZ,
    };
    const { geometry, emissiveGeometry } = buildGreedyVoxelGeometry(vol, voxelSize, originOffset);
    cached = {
      solidGeo: geometry && geometry.attributes?.position?.count > 0 ? geometry : null,
      emissiveGeo: emissiveGeometry && emissiveGeometry.attributes?.position?.count > 0 ? emissiveGeometry : null,
    };
    _POOLED_MICRO_VOXEL_TEMPLATES.set(cacheKey, cached);
  }

  const mats = getSharedHostileVoxelMaterials();
  const grp = new THREE.Group();
  grp.name = groupName;
  if (cached.solidGeo) {
    const sm = new THREE.Mesh(cached.solidGeo.clone(), mats.pbrMaterial);
    sm.castShadow = true;
    sm.receiveShadow = true;
    sm.name = `${groupName}_solid`;
    grp.add(sm);
  }
  if (cached.emissiveGeo) {
    const em = new THREE.Mesh(cached.emissiveGeo.clone(), mats.emissiveMaterial);
    em.castShadow = false;
    em.receiveShadow = false;
    em.name = `${groupName}_emissive`;
    grp.add(em);
  }
  return grp;
}

function mountCachedCoreFortressVoxels(parent, {
  cacheKey,
  spanX,
  spanZ,
  minY = -2.98,
  maxY = 24.0,
  voxelSize = STRONGHOLD_VOXEL_SIZE_M,
  sculptFn,
}) {
  let cached = _CORE_FORTRESS_GEOM_CACHE.get(cacheKey);
  if (!cached) {
    const halfX = spanX * 0.5 + 0.36;
    const halfZ = spanZ * 0.5 + 0.36;
    const sx = Math.max(12, Math.round((halfX * 2) / voxelSize));
    const sy = Math.max(12, Math.round((maxY - minY) / voxelSize));
    const sz = Math.max(12, Math.round((halfZ * 2) / voxelSize));
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const painter = new StandaloneVolumeWorldPainter(vol, -halfX, minY, -halfZ, voxelSize);
    const builder = new RelativeDioramaBuilder(painter, 0, 0);
    sculptFn(builder);
    const originOffset = {
      x: painter.alignedMinX,
      y: painter.alignedMinY,
      z: painter.alignedMinZ,
    };
    const { geometry, emissiveGeometry, stats } = buildGreedyVoxelGeometry(vol, voxelSize, originOffset);
    cached = {
      solidGeo: geometry && geometry.attributes?.position?.count > 0 ? geometry : null,
      emissiveGeo: emissiveGeometry && emissiveGeometry.attributes?.position?.count > 0 ? emissiveGeometry : null,
      voxelSize,
      quadCount: stats?.totalMergedQuads || 0,
    };
    _CORE_FORTRESS_GEOM_CACHE.set(cacheKey, cached);
  }

  const mats = getSharedHostileVoxelMaterials();
  const coreGroup = new THREE.Group();
  coreGroup.name = `${cacheKey}_greedy_voxel_core`;
  coreGroup.userData.voxelSize = cached.voxelSize;
  coreGroup.userData.mergedQuadCount = cached.quadCount;
  if (cached.solidGeo) {
    const solidMesh = new THREE.Mesh(cached.solidGeo.clone(), mats.pbrMaterial);
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    solidMesh.name = `${cacheKey}_solid_stonework`;
    coreGroup.add(solidMesh);
  }
  if (cached.emissiveGeo) {
    const emissiveMesh = new THREE.Mesh(cached.emissiveGeo.clone(), mats.emissiveMaterial);
    emissiveMesh.castShadow = false;
    emissiveMesh.receiveShadow = false;
    emissiveMesh.name = `${cacheKey}_emissive_veins`;
    coreGroup.add(emissiveMesh);
  }
  parent.add(coreGroup);
  return coreGroup;
}


export const HOSTILE_V18_DEMON_ARMY_INSTALLATIONS = Object.freeze({
  dullahan_oath_parade_and_broken_sword_altar: Object.freeze({
    id: 'dullahan_oath_parade_and_broken_sword_altar',
    sagaRef: 'saga_06_dullahan_seventh_general_oath',
    factions: Object.freeze(['cinder_crown_cult', 'sunken_bell_scourge']),
    nameZh: '魔王军第七干部无头骑士杜拉汉黑铁誓约校场与断剑封印坛',
  }),
  hexagram_monster_stampede_summon_dais: Object.freeze({
    id: 'hexagram_monster_stampede_summon_dais',
    factions: Object.freeze(['cinder_crown_cult', 'sunken_bell_scourge']),
    nameZh: '暗黑六芒魔物暴走召唤阵台',
  }),
  orc_battlefield_cauldron_kitchen_and_cockatrice_wagon: Object.freeze({
    id: 'orc_battlefield_cauldron_kitchen_and_cockatrice_wagon',
    factions: Object.freeze(['redfang_orc_horde']),
    nameZh: '赤牙半兽人战地巨型铁锅伙房与鸡蛇兽铁笼车',
  }),
  corsair_mimic_bait_treasure_jetty: Object.freeze({
    id: 'corsair_mimic_bait_treasure_jetty',
    sagaRef: 'saga_04_greysail_mimic_smuggling_case',
    factions: Object.freeze(['blacksail_corsair_syndicate']),
    nameZh: '黑浪海盗宝箱怪诱饵藏宝栈桥',
  }),
});

/**
 * Carves crisp crosslet arrow slits (垛口射孔) with bevelled trim-stone reveals into stronghold masonry walls.
 */
function stampVoxelCrossletArrowSlit(b, cx, yMid, cz, {
  axis = 'z',
  wallHalfThick = 0.85,
  trimFn = 0x505665,
  glowHex = null,
} = {}) {
  if (axis === 'z') {
    b.box(cx - 0.56, yMid - 1.12, cz - wallHalfThick - 0.08, cx + 0.56, yMid + 1.12, cz + wallHalfThick + 0.08, trimFn, MAT_MATTE);
    b.carve(cx - 0.16, yMid - 0.92, cz - wallHalfThick - 0.18, cx + 0.16, yMid + 0.92, cz + wallHalfThick + 0.18);
    b.carve(cx - 0.42, yMid + 0.12, cz - wallHalfThick - 0.18, cx + 0.42, yMid + 0.40, cz + wallHalfThick + 0.18);
    if (glowHex) {
      b.box(cx - 0.12, yMid - 0.72, cz - 0.10, cx + 0.12, yMid + 0.72, cz + 0.10, glowHex, MAT_EMISSIVE);
    }
  } else {
    b.box(cx - wallHalfThick - 0.08, yMid - 1.12, cz - 0.56, cx + wallHalfThick + 0.08, yMid + 1.12, cz + 0.56, trimFn, MAT_MATTE);
    b.carve(cx - wallHalfThick - 0.18, yMid - 0.92, cz - 0.16, cx + wallHalfThick + 0.18, yMid + 0.92, cz + 0.16);
    b.carve(cx - wallHalfThick - 0.18, yMid + 0.12, cz - 0.42, cx + wallHalfThick + 0.18, yMid + 0.40, cz + 0.42);
    if (glowHex) {
      b.box(cx - 0.10, yMid - 0.72, cz - 0.12, cx + 0.10, yMid + 0.72, cz + 0.12, glowHex, MAT_EMISSIVE);
    }
  }
}

/**
 * [V18 Demon-Lord Army 7th General - saga_06]
 * Dullahan Headless Knight Black-Iron Oath Parade Ground & Broken-Sword Seal Altar:
 * Stepped dark-stone seal pedestal, cloven runic seal block with recessed Silver-Lily crest slot,
 * colossal tilted fractured paladin greatsword blade, headless black-iron armor oath racks,
 * crossed bone-pikes, and cold cyan-emerald netherfire corner beacons.
 */
export function stampVoxelDullahanOathParadeAndBrokenSwordAltar(b, cx, yBase, cz, {
  kit,
  scale = 1.0,
  netherFlameHex = 0x36f29c,
} = {}) {
  const s = scale;
  const iron = enforceMinDarkStoneCieL01(kit?.ironHex ?? 0x404754);
  const darkGold = enforceMinDarkStoneCieL01(kit?.accentMetalHex ?? 0x9c783c);
  const silverLilyHex = 0xcfd6de;
  const bladeSteelHex = 0x6e7888;
  const bone = kit?.boneHex ?? 0xd0c8b4;

  // 1. Black-Iron Oath Parade Ground Paving & Iron Curb Border
  b.box(cx - 3.6 * s, yBase, cz - 3.2 * s, cx + 3.6 * s, yBase + 0.26 * s, cz + 3.2 * s, kit.courtFn, MAT_MATTE);
  b.box(cx - 3.72 * s, yBase + 0.10 * s, cz - 3.32 * s, cx + 3.72 * s, yBase + 0.30 * s, cz - 3.06 * s, iron, MAT_METAL);
  b.box(cx - 3.72 * s, yBase + 0.10 * s, cz + 3.06 * s, cx + 3.72 * s, yBase + 0.30 * s, cz + 3.32 * s, iron, MAT_METAL);

  // 2. Stepped Octagonal Broken-Sword Seal Altar + Silver-Lily Crest Slot (银百合圣徽凹槽)
  b.cyl(cx, cz, yBase + 0.24 * s, yBase + 0.86 * s, 2.15 * s, 1.85 * s, kit.primaryStoneFn, MAT_MATTE);
  b.cyl(cx, cz, yBase + 0.86 * s, yBase + 1.48 * s, 1.42 * s, 1.18 * s, kit.trimStoneFn, MAT_MATTE);
  b.carve(cx - 0.18 * s, yBase + 1.05 * s, cz - 1.25 * s, cx + 0.18 * s, yBase + 1.54 * s, cz + 1.25 * s);
  b.box(cx - 0.14 * s, yBase + 1.10 * s, cz - 1.12 * s, cx + 0.14 * s, yBase + 1.44 * s, cz + 1.12 * s, netherFlameHex, MAT_EMISSIVE);
  // Recessed Silver-Lily crest socket on South face of seal pedestal
  b.box(cx - 0.36 * s, yBase + 0.96 * s, cz + 1.12 * s, cx + 0.36 * s, yBase + 1.36 * s, cz + 1.34 * s, silverLilyHex, MAT_METAL);
  b.carve(cx - 0.18 * s, yBase + 1.06 * s, cz + 1.20 * s, cx + 0.18 * s, yBase + 1.26 * s, cz + 1.38 * s);

  // 3. Colossal Tilted Fractured Paladin Greatsword Blade plunged into the Seal Altar
  b.line(cx, yBase + 1.36 * s, cz, cx + 0.36 * s, yBase + 4.35 * s, cz - 0.22 * s, 0.34 * s, bladeSteelHex, MAT_METAL);
  // Jagged broken blade fracture step at top + glowing dark-gold / netherfire fuller rune
  b.box(cx - 0.18 * s, yBase + 1.45 * s, cz - 0.16 * s, cx + 0.32 * s, yBase + 3.85 * s, cz + 0.16 * s, bladeSteelHex, MAT_METAL);
  b.line(cx + 0.02 * s, yBase + 1.55 * s, cz + 0.15 * s, cx + 0.26 * s, yBase + 3.72 * s, cz - 0.06 * s, 0.13 * s, netherFlameHex, MAT_EMISSIVE);
  // Heavy black-iron & dark-gold winged crossguard + pommel stub above fracture? Wait: hilt is UP when sword is plunged point-down, OR broken mid-blade! Here sword is plunged point-down with crossguard at y+3.65 & broken shattered blade/pommel!
  b.box(cx - 1.05 * s, yBase + 3.48 * s, cz - 0.34 * s, cx + 1.45 * s, yBase + 3.82 * s, cz + 0.08 * s, darkGold, MAT_METAL);
  b.line(cx + 0.28 * s, yBase + 3.80 * s, cz - 0.15 * s, cx + 0.44 * s, yBase + 4.82 * s, cz - 0.26 * s, 0.18 * s, iron, MAT_METAL);
  b.box(cx + 0.24 * s, yBase + 4.74 * s, cz - 0.42 * s, cx + 0.64 * s, yBase + 5.08 * s, cz - 0.08 * s, darkGold, MAT_METAL);

  // 4. Flanking Headless Black-Iron Knight Armor Oath Stands & Crossed Bone-Pike Standards
  for (const side of [-1, 1]) {
    const kx = cx + side * 2.55 * s;
    const kz = cz - 1.15 * s;
    // Stepped black-iron plinth + headless cuirass + pauldrons + floating cyan netherfire collar wisp
    b.box(kx - 0.48 * s, yBase + 0.26 * s, kz - 0.48 * s, kx + 0.48 * s, yBase + 0.62 * s, kz + 0.48 * s, kit.trimStoneFn, MAT_MATTE);
    b.box(kx - 0.36 * s, yBase + 0.62 * s, kz - 0.26 * s, kx + 0.36 * s, yBase + 1.92 * s, kz + 0.26 * s, iron, MAT_METAL);
    b.box(kx - 0.62 * s, yBase + 1.56 * s, kz - 0.30 * s, kx + 0.62 * s, yBase + 1.96 * s, kz + 0.30 * s, darkGold, MAT_METAL);
    // Headless neck flame wisp (no helmet — iconic Dullahan headless silhouette!)
    b.box(kx - 0.18 * s, yBase + 1.98 * s, kz - 0.18 * s, kx + 0.18 * s, yBase + 2.34 * s, kz + 0.18 * s, netherFlameHex, MAT_EMISSIVE);
    // Crossed bone-pikes behind oath stand
    b.line(kx - 0.65 * s, yBase + 0.32 * s, kz - 0.35 * s, kx + 0.65 * s, yBase + 3.15 * s, kz - 0.35 * s, 0.11 * s, bone, MAT_MATTE);
    b.line(kx + 0.65 * s, yBase + 0.32 * s, kz - 0.35 * s, kx - 0.65 * s, yBase + 3.15 * s, kz - 0.35 * s, 0.11 * s, bone, MAT_MATTE);

    // Cold-cyan netherfire corner cresset pillar on South parade corners
    const bx = cx + side * 2.75 * s;
    const bz = cz + 2.15 * s;
    b.box(bx - 0.34 * s, yBase + 0.26 * s, bz - 0.34 * s, bx + 0.34 * s, yBase + 1.42 * s, bz + 0.34 * s, iron, MAT_METAL);
    b.box(bx - 0.24 * s, yBase + 1.42 * s, bz - 0.24 * s, bx + 0.24 * s, yBase + 1.88 * s, bz + 0.24 * s, netherFlameHex, MAT_EMISSIVE);
  }
}

/**
 * [V18 Demon-Lord Army Dark Magic Installation]
 * Dark Hexagram Monster-Stampede Summoning Dais ("暗黑六芒魔物暴走召唤阵台"):
 * Stepped circular basalt dais inlaid with two interlocking equilateral micro-voxel triangles (Hexagram)
 * glowing with abyssal mana channels, surrounded by 6 canted black-iron chain binding obelisks.
 */
export function stampVoxelHexagramMonsterStampedeSummonDais(b, cx, yBase, cz, {
  kit,
  radiusM = 3.4,
  runeGlowHex = null,
} = {}) {
  const r = radiusM;
  const iron = enforceMinDarkStoneCieL01(kit?.ironHex ?? 0x404754);
  const darkGold = enforceMinDarkStoneCieL01(kit?.accentMetalHex ?? 0x9c783c);
  const glowHex = runeGlowHex ?? kit?.flameHexA ?? 0xff421e;

  // 1. Two-tier stepped circular dark-stone summoning platform + dark-gold rune curb
  b.cyl(cx, cz, yBase, yBase + 0.42, r + 0.48, r + 0.24, kit.primaryStoneFn, MAT_MATTE);
  b.cyl(cx, cz, yBase + 0.42, yBase + 0.78, r, r - 0.12, kit.courtFn, MAT_MATTE);
  b.cyl(cx, cz, yBase + 0.62, yBase + 0.80, r + 0.06, r + 0.06, darkGold, MAT_METAL);
  b.cyl(cx, cz, yBase + 0.46, yBase + 0.80, r - 0.14, r - 0.14, kit.courtFn, MAT_MATTE);

  // 2. True Six-Pointed Interlocking Hexagram (六芒星: Triangle A [0,2,4] + Triangle B [1,3,5])
  const starR = r * 0.82;
  const runeY = yBase + 0.78;
  const pts = [];
  for (let k = 0; k < 6; k++) {
    const ang = (k / 6) * Math.PI * 2 - Math.PI * 0.5;
    pts.push([cx + Math.cos(ang) * starR, cz + Math.sin(ang) * starR, ang]);
  }
  const triPairs = [
    [0, 2], [2, 4], [4, 0],
    [1, 3], [3, 5], [5, 1],
  ];
  for (const [i0, i1] of triPairs) {
    b.line(pts[i0][0], runeY, pts[i0][1], pts[i1][0], runeY, pts[i1][1], 0.16, glowHex, MAT_EMISSIVE);
  }
  // Outer 12-segment runic circle & glowing central summoning core
  for (let seg = 0; seg < 12; seg++) {
    const a0 = (seg / 12) * Math.PI * 2;
    const a1 = ((seg + 1) / 12) * Math.PI * 2;
    b.line(
      cx + Math.cos(a0) * (starR * 1.02), runeY, cz + Math.sin(a0) * (starR * 1.02),
      cx + Math.cos(a1) * (starR * 1.02), runeY, cz + Math.sin(a1) * (starR * 1.02),
      0.13, glowHex, MAT_EMISSIVE
    );
  }
  b.cyl(cx, cz, runeY - 0.04, runeY + 0.18, 0.58, 0.46, glowHex, MAT_EMISSIVE);

  // 3. Six Canted Black-Iron Rune Binding Obelisks & Restraint Chains around the Hexagram vertices
  for (let k = 0; k < 6; k++) {
    const [, , ang] = pts[k];
    const px = cx + Math.cos(ang) * (r + 0.18);
    const pz = cz + Math.sin(ang) * (r + 0.18);
    const tipX = cx + Math.cos(ang) * (r + 0.56);
    const tipZ = cz + Math.sin(ang) * (r + 0.56);
    b.line(px, yBase + 0.40, pz, tipX, yBase + 2.75, tipZ, 0.24, iron, MAT_METAL);
    b.box(tipX - 0.18, yBase + 2.55, tipZ - 0.18, tipX + 0.18, yBase + 3.05, tipZ + 0.18, glowHex, MAT_EMISSIVE);
    stampVoxelCatenaryChain(b, tipX, yBase + 2.45, tipZ, cx + Math.cos(ang) * 0.55, yBase + 1.05, cz + Math.sin(ang) * 0.55, 0.28, 0.12, iron);
  }
}

/**
 * [V18 Redfang Orc Horde Frontline]
 * Orc Battlefield Giant Cast-Iron Cauldron Mess-Kitchen & Cockatrice Iron-Cage Wagon:
 * Sunken ember pit + A-frame gantry suspending a 2.5m stew cauldron + butcher block,
 * paired with a 4-wheeled cold-iron barred beast wagon holding a sculpted Cockatrice!
 */
export function stampVoxelOrcBattlefieldCauldronKitchenAndCockatriceWagon(b, cx, yBase, cz, {
  kit,
  scale = 1.0,
} = {}) {
  const s = scale;
  const iron = enforceMinDarkStoneCieL01(kit?.accentMetalHex ?? 0x464e5b);
  const darkIron = enforceMinDarkStoneCieL01(kit?.ironHex ?? 0x3e4551);
  const brothGlowHex = 0xff9228;
  const cockatricePlumeHex = 0x73573f;
  const cockatriceCombHex = 0xb82c28;
  const cockatriceBeakHex = 0xd49b35;
  const cockatriceSnakeHex = 0x3f6345;
  const cockatriceEyeHex = 0xb44cff;

  // 1. Giant Cast-Iron Stew Cauldron Mess-Kitchen (-1.85m X)
  const kx = cx - 1.85 * s;
  const kz = cz;
  b.cyl(kx, kz, yBase, yBase + 0.52 * s, 1.82 * s, 1.62 * s, kit.primaryStoneFn, MAT_MATTE);
  b.cyl(kx, kz, yBase + 0.36 * s, yBase + 0.58 * s, 1.24 * s, 1.24 * s, kit.flameHexA, MAT_EMISSIVE);
  // Heavy charred-timber A-frame gantry & iron crossbeam suspending the giant stew pot
  for (const side of [-1, 1]) {
    b.line(kx + side * 1.95 * s, yBase, kz - 1.15 * s, kx + side * 1.55 * s, yBase + 3.45 * s, kz, 0.22 * s, kit.timberFn, MAT_MATTE);
    b.line(kx + side * 1.95 * s, yBase, kz + 1.15 * s, kx + side * 1.55 * s, yBase + 3.45 * s, kz, 0.22 * s, kit.timberFn, MAT_MATTE);
  }
  b.box(kx - 1.85 * s, yBase + 3.28 * s, kz - 0.18 * s, kx + 1.85 * s, yBase + 3.60 * s, kz + 0.18 * s, darkIron, MAT_METAL);
  b.line(kx, yBase + 3.30 * s, kz, kx, yBase + 2.25 * s, kz, 0.14 * s, iron, MAT_METAL);
  // Giant 2.4m-wide stepped black-iron cauldron + glowing berry-spiced monster stew surface
  b.cyl(kx, kz, yBase + 0.82 * s, yBase + 2.18 * s, 0.96 * s, 1.32 * s, darkIron, MAT_METAL);
  b.cyl(kx, kz, yBase + 2.08 * s, yBase + 2.30 * s, 1.40 * s, 1.36 * s, iron, MAT_METAL);
  b.cyl(kx, kz, yBase + 2.02 * s, yBase + 2.24 * s, 1.16 * s, 1.16 * s, brothGlowHex, MAT_EMISSIVE);
  // Field butcher chopping block & berry-spice barrel beside the kitchen hearth
  b.cyl(kx - 1.75 * s, kz + 1.55 * s, yBase, yBase + 0.96 * s, 0.54 * s, 0.50 * s, kit.timberFn, MAT_MATTE);
  b.box(kx - 1.85 * s, yBase + 0.96 * s, kz + 1.42 * s, kx - 1.42 * s, yBase + 1.38 * s, kz + 1.60 * s, iron, MAT_METAL);
  b.barrel(kx + 1.55 * s, yBase, kz + 1.55 * s, 0x5c422f, iron);

  // 2. Four-Wheeled Cold-Iron Barred Cockatrice Transport Cage Wagon (+2.15m X)
  const wx = cx + 2.15 * s;
  const wz = cz;
  // Chassis & 4 iron-rimmed wheels
  b.box(wx - 1.52 * s, yBase + 0.68 * s, wz - 2.15 * s, wx + 1.52 * s, yBase + 1.02 * s, wz + 2.15 * s, kit.timberFn, MAT_MATTE);
  for (const sx of [-1.62, 1.62]) {
    for (const sz of [-1.42, 1.42]) {
      b.cyl(wx + sx * s, wz + sz * s, yBase + 0.04 * s, yBase + 1.18 * s, 0.56 * s, 0.56 * s, iron, MAT_METAL);
    }
  }
  // Heavy iron-bar cage walls, roof frame & half-draped leather anti-petrification blind
  b.box(wx - 1.48 * s, yBase + 3.08 * s, wz - 2.08 * s, wx + 1.48 * s, yBase + 3.38 * s, wz + 2.08 * s, darkIron, MAT_METAL);
  for (let bar = -1.8; bar <= 1.8; bar += 0.6) {
    b.box(wx - 1.46 * s, yBase + 1.02 * s, wz + (bar - 0.09) * s, wx - 1.26 * s, yBase + 3.08 * s, wz + (bar + 0.09) * s, iron, MAT_METAL);
    b.box(wx + 1.26 * s, yBase + 1.02 * s, wz + (bar - 0.09) * s, wx + 1.46 * s, yBase + 3.08 * s, wz + (bar + 0.09) * s, iron, MAT_METAL);
  }
  for (let barX = -1.2; barX <= 1.2; barX += 0.6) {
    b.box(wx + (barX - 0.09) * s, yBase + 1.02 * s, wz - 2.06 * s, wx + (barX + 0.09) * s, yBase + 3.08 * s, wz - 1.86 * s, iron, MAT_METAL);
    b.box(wx + (barX - 0.09) * s, yBase + 1.02 * s, wz + 1.86 * s, wx + (barX + 0.09) * s, yBase + 3.08 * s, wz + 2.06 * s, iron, MAT_METAL);
  }
  // Half-rolled mammoth-hide tarp over roof & upper West flank to shield orc handlers from petrifying gaze
  b.box(wx - 1.56 * s, yBase + 3.34 * s, wz - 2.12 * s, wx + 1.56 * s, yBase + 3.62 * s, wz + 2.12 * s, kit.hideFn, MAT_MATTE);
  b.box(wx - 1.58 * s, yBase + 2.15 * s, wz - 2.05 * s, wx - 1.38 * s, yBase + 3.36 * s, wz + 2.05 * s, kit.hideFn, MAT_MATTE);

  // Sculpted Micro-Voxel Cockatrice Beast (鸡蛇兽: avian body, scarlet serrated comb, hooked beak, emerald viper tail & violet eyes)
  b.ellipsoid(wx, yBase + 1.68 * s, wz - 0.15 * s, 0.68 * s, 0.56 * s, 0.88 * s, cockatricePlumeHex, MAT_MATTE);
  b.box(wx - 0.92 * s, yBase + 1.52 * s, wz - 0.65 * s, wx + 0.92 * s, yBase + 1.96 * s, wz + 0.35 * s, cockatricePlumeHex, MAT_MATTE);
  // Avian neck, head, scarlet serrated comb, hooked amber beak & glowing violet petrification eyes
  b.box(wx - 0.26 * s, yBase + 1.92 * s, wz + 0.42 * s, wx + 0.26 * s, yBase + 2.58 * s, wz + 0.92 * s, cockatricePlumeHex, MAT_MATTE);
  b.box(wx - 0.14 * s, yBase + 2.56 * s, wz + 0.38 * s, wx + 0.14 * s, yBase + 2.94 * s, wz + 0.96 * s, cockatriceCombHex, MAT_MATTE);
  b.box(wx - 0.18 * s, yBase + 2.18 * s, wz + 0.90 * s, wx + 0.18 * s, yBase + 2.42 * s, wz + 1.28 * s, cockatriceBeakHex, MAT_MATTE);
  b.box(wx - 0.30 * s, yBase + 2.34 * s, wz + 0.72 * s, wx + 0.30 * s, yBase + 2.50 * s, wz + 0.88 * s, cockatriceEyeHex, MAT_EMISSIVE);
  // Coiled emerald-scaled serpent tail curving out behind the avian torso
  b.line(wx, yBase + 1.48 * s, wz - 0.88 * s, wx + 0.58 * s, yBase + 1.22 * s, wz - 1.58 * s, 0.22 * s, cockatriceSnakeHex, MAT_MATTE);
  b.line(wx + 0.58 * s, yBase + 1.22 * s, wz - 1.58 * s, wx - 0.42 * s, yBase + 1.55 * s, wz - 1.72 * s, 0.16 * s, cockatriceSnakeHex, MAT_MATTE);
}

/**
 * [V18 Blacksail Corsair Syndicate - saga_04]
 * Corsair Mimic-Bait Treasure Jetty ("黑浪海盗宝箱怪诱饵藏宝栈桥"):
 * Barnacle reef-stone pilings & cantilevered tarred-plank pier rigged with decoy gold-trimmed chests
 * and gaping toothy Mimic Bait Chests lying in ambush for greedy boarders!
 */
export function stampVoxelCorsairMimicBaitTreasureJetty(b, cx, yBase, cz, {
  kit,
  facing = 'S',
  scale = 1.0,
} = {}) {
  const s = scale;
  const dirZ = facing === 'N' ? -1 : 1;
  const iron = enforceMinDarkStoneCieL01(kit?.ironHex ?? 0x404754);
  const copper = enforceMinDarkStoneCieL01(kit?.accentMetalHex ?? 0x6e4833);
  const fangIvory = kit?.boneHex ?? 0xd0c8b4;
  const mimicMawHex = 0x69221c;
  const mimicEyeHex = 0xff9e2c;

  // 1. Barnacle-crusted reef-stone pilings & cantilevered tarred-ship-plank treasure pier
  const pierLen = 5.4 * s;
  const z0 = cz;
  const z1 = cz + dirZ * pierLen;
  const zMin = Math.min(z0, z1);
  const zMax = Math.max(z0, z1);
  const deckY = yBase + 1.52 * s;

  for (const px of [-1.65, 1.65]) {
    for (const f of [0.15, 0.55, 0.92]) {
      const pz = lerp(z0, z1, f);
      b.cyl(cx + px * s, pz, yBase - 0.40 * s, deckY + 0.72 * s, 0.36 * s, 0.30 * s, kit.timberFn, MAT_MATTE);
      b.cyl(cx + px * s, pz, yBase - 0.40 * s, yBase + 0.56 * s, 0.48 * s, 0.40 * s, kit.primaryStoneFn, MAT_MATTE);
    }
  }
  b.box(cx - 2.05 * s, deckY - 0.34 * s, zMin, cx + 2.05 * s, deckY, zMax, kit.timberFn, MAT_MATTE);
  stampVoxelCatenaryChain(b, cx - 1.65 * s, deckY + 0.55 * s, z0, cx - 1.65 * s, deckY + 0.55 * s, z1, 0.32 * s, 0.12 * s, iron);
  stampVoxelCatenaryChain(b, cx + 1.65 * s, deckY + 0.55 * s, z0, cx + 1.65 * s, deckY + 0.55 * s, z1, 0.32 * s, 0.12 * s, iron);

  // 2. Closed Decoy Brass-Bound Treasure Coffer & Glowing Lantern Lure Post at Jetty Tip
  const tipZ = cz + dirZ * (pierLen - 0.75 * s);
  b.box(cx + 0.55 * s, deckY, tipZ - 0.44 * s, cx + 1.55 * s, deckY + 0.76 * s, tipZ + 0.44 * s, kit.timberFn, MAT_MATTE);
  b.box(cx + 0.50 * s, deckY + 0.48 * s, tipZ - 0.48 * s, cx + 1.60 * s, deckY + 0.78 * s, tipZ + 0.48 * s, copper, MAT_METAL);
  b.box(cx - 1.58 * s, deckY, tipZ - 0.16 * s, cx - 1.26 * s, deckY + 2.45 * s, tipZ + 0.16 * s, iron, MAT_METAL);
  b.box(cx - 1.64 * s, deckY + 2.10 * s, tipZ - 0.24 * s, cx - 1.20 * s, deckY + 2.62 * s, tipZ + 0.24 * s, mimicEyeHex, MAT_EMISSIVE);

  // 3. Two Gaping Toothy Mimic Bait Treasure Chests (宝箱怪诱饵箱: ajar iron-hooped lid, crimson maw, ivory fangs & predatory eyes!)
  const mimicPositions = [
    [cx - 0.68 * s, lerp(z0, z1, 0.42)],
    [cx + 0.42 * s, lerp(z0, z1, 0.70)],
  ];
  for (const [mx, mz] of mimicPositions) {
    // Lower chest hull + iron bands + dark crimson fleshy maw interior
    b.box(mx - 0.68 * s, deckY, mz - 0.48 * s, mx + 0.68 * s, deckY + 0.58 * s, mz + 0.48 * s, kit.timberFn, MAT_MATTE);
    b.box(mx - 0.72 * s, deckY + 0.36 * s, mz - 0.52 * s, mx + 0.72 * s, deckY + 0.56 * s, mz + 0.52 * s, iron, MAT_METAL);
    b.box(mx - 0.54 * s, deckY + 0.44 * s, mz - 0.36 * s, mx + 0.54 * s, deckY + 0.76 * s, mz + 0.38 * s, mimicMawHex, MAT_MATTE);
    // Hinged gaping upper chest lid tilted back
    b.box(mx - 0.68 * s, deckY + 0.78 * s, mz - 0.56 * s, mx + 0.68 * s, deckY + 1.24 * s, mz + 0.22 * s, kit.timberFn, MAT_MATTE);
    b.box(mx - 0.72 * s, deckY + 0.82 * s, mz - 0.60 * s, mx + 0.72 * s, deckY + 1.02 * s, mz + 0.26 * s, copper, MAT_METAL);
    // Stepped staggered upper & lower ivory mimic fangs + glowing predatory lure eyes inside maw!
    for (let fIdx = -2; fIdx <= 2; fIdx++) {
      const fx = mx + fIdx * 0.24 * s;
      b.box(fx - 0.08 * s, deckY + 0.54 * s, mz + 0.30 * s, fx + 0.08 * s, deckY + 0.82 * s, mz + 0.46 * s, fangIvory, MAT_MATTE);
    }
    b.box(mx - 0.36 * s, deckY + 0.74 * s, mz + 0.14 * s, mx - 0.14 * s, deckY + 0.92 * s, mz + 0.32 * s, mimicEyeHex, MAT_EMISSIVE);
    b.box(mx + 0.14 * s, deckY + 0.74 * s, mz + 0.14 * s, mx + 0.36 * s, deckY + 0.92 * s, mz + 0.32 * s, mimicEyeHex, MAT_EMISSIVE);
  }
}

/**
 * Stamps a forged iron naval ship anchor (船木铁锚) into a RelativeDioramaBuilder.
 */
function stampVoxelNavalIronAnchor(b, dx, yBase, dz, ironHex = 0x404754, timberHex = 0x4f3d30, scale = 1.0) {
  const s = scale;
  b.line(dx, yBase + 0.25 * s, dz, dx, yBase + 3.1 * s, dz + 0.32 * s, 0.20 * s, ironHex, MAT_METAL);
  b.box(dx - 0.35 * s, yBase + 2.95 * s, dz + 0.16 * s, dx + 0.35 * s, yBase + 3.45 * s, dz + 0.50 * s, ironHex, MAT_METAL);
  b.box(dx - 1.15 * s, yBase + 2.35 * s, dz + 0.08 * s, dx + 1.15 * s, yBase + 2.68 * s, dz + 0.44 * s, timberHex, MAT_MATTE);
  b.line(dx, yBase + 0.28 * s, dz, dx - 1.25 * s, yBase + 1.15 * s, dz - 0.15 * s, 0.19 * s, ironHex, MAT_METAL);
  b.line(dx, yBase + 0.28 * s, dz, dx + 1.25 * s, yBase + 1.15 * s, dz - 0.15 * s, 0.19 * s, ironHex, MAT_METAL);
  b.box(dx - 1.48 * s, yBase + 0.95 * s, dz - 0.32 * s, dx - 1.02 * s, yBase + 1.42 * s, dz + 0.08 * s, ironHex, MAT_METAL);
  b.box(dx + 1.02 * s, yBase + 0.95 * s, dz - 0.32 * s, dx + 1.48 * s, yBase + 1.42 * s, dz + 0.08 * s, ironHex, MAT_METAL);
}

/**
 * Stamps a catenary dark-iron voxel chain between two 3D points inside a RelativeDioramaBuilder.
 */
function stampVoxelCatenaryChain(b, x0, y0, z0, x1, y1, z1, sagM = 1.1, radiusM = 0.18, ironHex = 0x414854) {
  const segs = 8;
  let px = x0;
  let py = y0;
  let pz = z0;
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const nx = lerp(x0, x1, t);
    const nz = lerp(z0, z1, t);
    const ny = lerp(y0, y1, t) - Math.sin(t * Math.PI) * sagM;
    b.line(px, py, pz, nx, ny, nz, radiusM, ironHex, MAT_METAL);
    px = nx;
    py = ny;
    pz = nz;
  }
}

/**
 * Adds a 0.16m greedy-meshed Burning Iron-Cage Brazier paired with a flickering 0.16m voxel flame core
 * and a restrained short-range physical point light (distance in [8m..14m], decay = 2.0).
 */
function addDarkFlameBrazierAndLight(parent, lightList, animAnchors, {
  x = 0,
  y = 1.0,
  z = 0,
  bowlMatKey = 'rusted_black_iron',
  flameMatKey = 'blood_ember_glow',
  lightColorHex = '#ff3b1a',
  intensity = 2.1,
  distanceM = 11.0,
  scale = 1.0,
  enableLight = true,
}) {
  const clampedDist = clamp(Number(distanceM) || 11.0, HOSTILE_POINT_LIGHT_RANGE_M.min, HOSTILE_POINT_LIGHT_RANGE_M.max);
  const ironHex = matKeyToHexInt(bowlMatKey, 0x3e4552);
  const flameHexA = matKeyToHexInt(flameMatKey, 0xff441c);
  const flameHexB = modulateStoneHex(flameHexA, 0.25, 60);

  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  holder.scale.setScalar(scale);
  holder.name = 'dark_flame_brazier';

  const cageStand = instantiateClonedVoxelTemplate(
    `brazier_cage_${bowlMatKey}`,
    -0.80, 0.0, -0.80, 0.80, 1.92, 0.80,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      b.box(-0.56, 0.0, -0.56, 0.56, 0.32, 0.56, 0x424854, MAT_MATTE);
      b.box(-0.22, 0.30, -0.22, 0.22, 0.84, 0.22, ironHex, MAT_METAL);
      b.box(-0.52, 0.82, -0.52, 0.52, 1.02, 0.52, ironHex, MAT_METAL);
      const r = 0.48;
      for (const [bx, bz] of [[-r, -r], [0, -r], [r, -r], [-r, 0], [r, 0], [-r, r], [0, r], [r, r]]) {
        b.box(bx - 0.09, 0.98, bz - 0.09, bx + 0.09, 1.72, bz + 0.09, ironHex, MAT_METAL);
      }
      b.box(-0.54, 1.54, -0.54, 0.54, 1.72, -0.36, ironHex, MAT_METAL);
      b.box(-0.54, 1.54, 0.36, 0.54, 1.72, 0.54, ironHex, MAT_METAL);
      b.box(-0.54, 1.54, -0.54, -0.36, 1.72, 0.54, ironHex, MAT_METAL);
      b.box(0.36, 1.54, -0.54, 0.54, 1.72, 0.54, ironHex, MAT_METAL);
    },
    'iron_cage_brazier_stand'
  );
  holder.add(cageStand);

  const flameMesh = instantiateClonedVoxelTemplate(
    `brazier_flame_${flameMatKey}`,
    -0.48, -0.48, -0.48, 0.48, 0.96, 0.48,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      b.box(-0.32, -0.24, -0.32, 0.32, 0.32, 0.32, flameHexA, MAT_EMISSIVE);
      b.box(-0.18, 0.24, -0.18, 0.18, 0.80, 0.18, flameHexB, MAT_EMISSIVE);
    },
    'brazier_flame_core'
  );
  flameMesh.position.set(0, 1.24, 0);
  holder.add(flameMesh);

  let pointLight = null;
  if (enableLight) {
    pointLight = new THREE.PointLight(new THREE.Color(lightColorHex), intensity, clampedDist, 2.0);
    pointLight.position.set(0, 1.42, 0);
    pointLight.castShadow = false;
    pointLight.name = 'hostile_short_range_light';
    holder.add(pointLight);
    if (Array.isArray(lightList)) {
      lightList.push(pointLight);
    }
  }

  if (Array.isArray(animAnchors)) {
    animAnchors.push({
      kind: 'flame_flicker',
      flameMesh,
      pointLight,
      baseIntensity: intensity,
      baseY: 1.24,
      phase: (x * 0.73 + z * 1.19) % 6.283,
    });
  }

  parent.add(holder);
  return { holder, flameMesh, pointLight };
}

function addVoxelRuneCrystalNode(parent, {
  x = 0,
  y = 4.0,
  z = 0,
  radius = 0.85,
  scaleY = 1.8,
  matKey = 'blood_ember_glow',
  ry = 0,
  name = 'rune_crystal',
} = {}) {
  const hexA = matKeyToHexInt(matKey, 0xff441c);
  const hexB = modulateStoneHex(hexA, 0.22, 56);
  const isEmissive = Boolean(DARK_PBR_MATERIAL_SPECS[matKey]?.emissive);
  const matFlag = isEmissive ? MAT_EMISSIVE : MAT_MATTE;

  const node = instantiateClonedVoxelTemplate(
    `voxel_crystal_${matKey}`,
    -0.80, -1.28, -0.80, 0.80, 1.28, 0.80,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      for (let step = 0; step < 6; step++) {
        const t = step / 6;
        const hw = Math.max(0.16, 0.64 * (1.0 - t * 0.78));
        const yOff = step * 0.18;
        const col = (step & 1) === 0 ? hexA : hexB;
        b.box(-hw, yOff, -hw, hw, yOff + 0.19, hw, col, matFlag);
        b.box(-hw, -yOff - 0.19, -hw, hw, -yOff, hw, col, matFlag);
      }
    },
    name
  );
  node.position.set(x, y, z);
  node.rotation.y = ry;
  const sXZ = Math.max(0.28, radius / 0.64);
  node.scale.set(sXZ, Math.max(0.32, (radius * scaleY) / 1.15), sXZ);
  parent.add(node);
  return node;
}

function addHangingIronGibbetCage(parent, animAnchors, {
  anchorX = 0,
  anchorY = 8.0,
  anchorZ = 0,
  chainLen = 2.4,
  cageScale = 1.0,
  glowMatKey = null,
  phase = 0.0,
} = {}) {
  const pivot = new THREE.Group();
  pivot.position.set(anchorX, anchorY, anchorZ);
  pivot.name = 'hanging_iron_cage_pivot';

  const glowKey = glowMatKey || 'none';
  const cageBody = instantiateClonedVoxelTemplate(
    `hanging_gibbet_${glowKey}_${Math.round(chainLen * 4)}`,
    -0.96, -(chainLen + 2.56), -0.96, 0.96, 0.16, 0.96,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      const ironDark = 0x3b414d;
      const ironMid = 0x525a68;
      b.line(0, 0, 0, 0, -chainLen, 0, 0.14, ironMid, MAT_METAL);
      const topY = -chainLen;
      const botY = topY - 2.08;
      const r = 0.64;
      b.box(-r, topY - 0.20, -r, r, topY, r, ironDark, MAT_METAL);
      b.box(-r, botY, -r, r, botY + 0.20, r, ironDark, MAT_METAL);
      b.steppedPyramidalSpire(0, 0, botY - 0.48, 0.48, 0.48, ironDark, MAT_METAL, false);
      for (const ox of [-r + 0.10, 0, r - 0.10]) {
        for (const oz of [-r + 0.10, 0, r - 0.10]) {
          if (ox === 0 && oz === 0) continue;
          b.box(ox - 0.09, botY + 0.20, oz - 0.09, ox + 0.09, topY - 0.20, oz + 0.09, ironMid, MAT_METAL);
        }
      }
      b.box(-0.22, botY + 0.24, -0.22, 0.22, botY + 0.64, 0.22, 0xc3b8a1, MAT_MATTE);
      if (glowMatKey) {
        b.box(-0.18, botY + 0.85, -0.18, 0.18, botY + 1.25, 0.18, matKeyToHexInt(glowMatKey, 0xff441c), MAT_EMISSIVE);
      }
    },
    'gibbet_iron_cage'
  );
  cageBody.scale.set(cageScale, 1.0, cageScale);
  pivot.add(cageBody);

  parent.add(pivot);
  if (Array.isArray(animAnchors)) {
    animAnchors.push({
      kind: 'cage_wind_sway',
      target: pivot,
      maxAngleRad: 0.095,
      phase,
    });
  }
  return pivot;
}

function addTatteredWarBanner(parent, animAnchors, {
  x = 0,
  y = 0.3,
  z = 0,
  poleHeight = 7.4,
  bannerWidth = 1.55,
  bannerHeight = 3.4,
  bannerMatKey = 'crimson_war_banner',
  poleMatKey = 'rusted_black_iron',
  yawRad = 0,
  phase = 0.0,
} = {}) {
  const stand = new THREE.Group();
  stand.position.set(x, y, z);
  stand.rotation.y = yawRad;
  stand.name = 'tattered_war_banner';

  const poleHex = matKeyToHexInt(poleMatKey, 0x3f4652);
  const clothHexA = matKeyToHexInt(bannerMatKey, 0x69221c);
  const clothHexB = modulateStoneHex(clothHexA, -0.09, 34);

  const mast = instantiateClonedVoxelTemplate(
    `banner_mast_${poleMatKey}`,
    -0.48, 0.0, -0.48, 2.08, 7.68, 0.48,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      b.box(-0.12, 0.0, -0.12, 0.12, 7.0, 0.12, poleHex, MAT_METAL);
      b.steppedPyramidalSpire(0, 0, 7.0, 0.56, 0.22, poleHex, MAT_METAL, false);
      b.box(-0.16, 6.55, -0.11, 1.84, 6.76, 0.11, poleHex, MAT_METAL);
    },
    'banner_iron_mast'
  );
  const hScale = poleHeight / 7.0;
  const wScale = bannerWidth / 1.55;
  mast.scale.set(wScale, hScale, 1.0);
  stand.add(mast);

  const clothPivot = new THREE.Group();
  clothPivot.position.set(0.08 * wScale, poleHeight - 0.44 * hScale, 0);
  const clothMesh = instantiateClonedVoxelTemplate(
    `banner_cloth_${bannerMatKey}`,
    0.0, -3.68, -0.32, 1.76, 0.16, 0.32,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      const clothFn = (vx, vy, vz) => (((vx + vy + vz) & 2) === 0 ? clothHexA : clothHexB);
      b.box(0.0, -2.16, -0.09, 1.56, 0.0, 0.09, clothFn, MAT_MATTE);
      b.box(0.04, -3.36, -0.08, 0.58, -2.16, 0.11, clothHexA, MAT_MATTE);
      b.box(0.96, -3.12, -0.11, 1.52, -2.16, 0.08, clothHexB, MAT_MATTE);
    },
    'banner_swallowtail_cloth'
  );
  clothMesh.scale.set(wScale, bannerHeight / 3.4, 1.0);
  clothPivot.add(clothMesh);
  stand.add(clothPivot);

  parent.add(stand);
  if (Array.isArray(animAnchors)) {
    animAnchors.push({
      kind: 'banner_wind_flutter',
      target: clothPivot,
      phase,
    });
  }
  return stand;
}

function addFloatingObsidianArcaneRing(parent, animAnchors, {
  x = 0,
  y = 9.0,
  z = 0,
  radius = 3.2,
  segmentCount = 8,
  ringMatKey = 'obsidian_polished',
  runeMatKey = 'blood_ember_glow',
  tiltX = 0.12,
  tiltZ = -0.08,
  spinSpeed = 0.58,
  phase = 0.0,
} = {}) {
  const ringHex = matKeyToHexInt(ringMatKey, 0x3c414f);
  const runeHex = matKeyToHexInt(runeMatKey, 0xff421e);

  const ringGroup = instantiateClonedVoxelTemplate(
    `arcane_ring_${ringMatKey}_${runeMatKey}_${segmentCount}`,
    -4.0, -0.64, -4.0, 4.0, 0.64, 4.0,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      const refR = 3.2;
      for (let i = 0; i < segmentCount; i++) {
        const a0 = (i / segmentCount) * Math.PI * 2;
        const a1 = ((i + 0.68) / segmentCount) * Math.PI * 2;
        const x0 = Math.cos(a0) * refR;
        const z0 = Math.sin(a0) * refR;
        const x1 = Math.cos(a1) * refR;
        const z1 = Math.sin(a1) * refR;
        b.line(x0, 0, z0, x1, 0, z1, 0.22, ringHex, MAT_MATTE);
        if (i % 2 === 0) {
          const mx = Math.cos((a0 + a1) * 0.5) * (refR * 1.04);
          const mz = Math.sin((a0 + a1) * 0.5) * (refR * 1.04);
          b.box(mx - 0.18, -0.32, mz - 0.18, mx + 0.18, 0.32, mz + 0.18, runeHex, MAT_EMISSIVE);
        }
      }
    },
    'floating_obsidian_arcane_ring'
  );

  const rScale = radius / 3.2;
  ringGroup.position.set(x, y, z);
  ringGroup.rotation.set(tiltX, 0, tiltZ);
  ringGroup.scale.set(rScale, 1.0, rScale);

  parent.add(ringGroup);
  if (Array.isArray(animAnchors)) {
    animAnchors.push({
      kind: 'arcane_ring_spin',
      target: ringGroup,
      baseY: y,
      baseTiltX: tiltX,
      baseTiltZ: tiltZ,
      spinSpeed,
      phase,
    });
  }
  return ringGroup;
}

function addSwayingVoxelCrucibleOrCargo(parent, animAnchors, {
  x = 0,
  y = 8.0,
  z = 0,
  variant = 'ember_crucible',
  phase = 0.4,
} = {}) {
  const node = instantiateClonedVoxelTemplate(
    `swaying_prop_${variant}`,
    -2.88, -3.52, -2.88, 2.88, 2.24, 2.88,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      if (variant === 'loot_crate') {
        const woodFn = createReadableDarkStoneSampler([0x4c3a2c, 0x594535], 0x3a2c21, 31, 36);
        b.box(-1.2, -1.0, -1.2, 1.2, 1.0, 1.2, woodFn, MAT_MATTE);
        b.box(-1.26, -1.04, -1.26, 1.26, -0.78, 1.26, 0x414854, MAT_METAL);
        b.box(-1.26, 0.78, -1.26, 1.26, 1.04, 1.26, 0x414854, MAT_METAL);
      } else if (variant === 'mine_cage') {
        const iron = 0x404754;
        b.box(-0.96, -1.44, -0.96, 0.96, -1.20, 0.96, iron, MAT_METAL);
        b.box(-0.96, 1.20, -0.96, 0.96, 1.44, 0.96, iron, MAT_METAL);
        for (const ox of [-0.84, 0, 0.84]) {
          for (const oz of [-0.84, 0, 0.84]) {
            if (ox === 0 && oz === 0) continue;
            b.box(ox - 0.10, -1.20, oz - 0.10, ox + 0.10, 1.20, oz + 0.10, iron, MAT_METAL);
          }
        }
        b.box(-0.35, -1.18, -0.35, 0.35, -0.65, 0.35, 0xff461e, MAT_EMISSIVE);
      } else {
        const iron = 0x3e4552;
        const gold = 0x9c783c;
        b.cyl(0, 0, -1.35, 1.35, 1.65, 2.55, iron, MAT_METAL);
        b.cyl(0, 0, 0.45, 0.82, 2.38, 2.48, gold, MAT_METAL);
        b.steppedPyramidalSpire(0, 0, -3.15, 1.80, 1.55, iron, MAT_METAL, true);
        b.cyl(0, 0, 1.15, 1.52, 2.10, 2.10, 0xff471e, MAT_EMISSIVE);
      }
    },
    `swaying_${variant}`
  );
  node.position.set(x, y, z);
  parent.add(node);
  if (Array.isArray(animAnchors)) {
    animAnchors.push({
      kind: 'crucible_sway',
      target: node,
      baseY: y,
      phase,
    });
  }
  return node;
}

function addSwayingCursedBronzeBell(parent, animAnchors, {
  x = 0,
  y = 14.9,
  z = 0,
  phase = 0.5,
} = {}) {
  const bellPivot = instantiateClonedVoxelTemplate(
    'sunken_cursed_verdigris_bell',
    -2.40, -6.88, -2.40, 2.40, 0.32, 2.40,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      const iron = 0x404754;
      const bronzeFn = createReadableDarkStoneSampler([0x3d6356, 0x497566, 0x35574b], 0x2f4d43, 89, 38);
      b.line(0, 0, 0, 0, -3.2, 0, 0.16, iron, MAT_METAL);
      b.box(-0.75, -3.45, -0.45, 0.75, -3.05, 0.45, iron, MAT_METAL);
      b.cyl(0, 0, -5.85, -3.35, 1.88, 1.12, bronzeFn, MAT_METAL);
      b.cyl(0, 0, -6.08, -5.75, 2.02, 1.92, 0x38f29c, MAT_EMISSIVE);
      b.box(-0.26, -6.65, -0.26, 0.26, -5.85, 0.26, 0x7affc4, MAT_EMISSIVE);
    },
    'cursed_bronze_bell_pivot'
  );
  bellPivot.position.set(x, y, z);
  parent.add(bellPivot);
  if (Array.isArray(animAnchors)) {
    animAnchors.push({
      kind: 'bell_pendulum_sway',
      target: bellPivot,
      phase,
    });
  }
  return bellPivot;
}

function addPulsingHellgateRiftCurtain(parent, animAnchors, {
  x = 0,
  y = 11.2,
  z = -1.0,
  phase = 0.25,
} = {}) {
  const rift = instantiateClonedVoxelTemplate(
    'hellgate_abyssal_rift_curtain',
    -4.32, -7.84, -0.64, 4.32, 7.84, 0.64,
    STRONGHOLD_VOXEL_SIZE_M,
    (b) => {
      const riftFn = (vx, vy, vz) => {
        const r = Math.hypot(vx * 0.18, vy * 0.11);
        const wave = ((vx + vy + vz) & 3);
        if (r < 1.6 || wave === 0) return 0xff8c2b;
        return 0xff3b18;
      };
      b.box(-3.95, -7.4, -0.22, 3.95, 7.4, 0.22, riftFn, MAT_EMISSIVE);
    },
    'abyssal_hellgate_rift'
  );
  rift.position.set(x, y, z);
  parent.add(rift);
  if (Array.isArray(animAnchors)) {
    animAnchors.push({
      kind: 'portal_rift_pulse',
      target: rift,
      phase,
    });
  }
  return rift;
}

/* ============================================================================
 * 3B. TERRAIN-CONFORMING CORRUPTED APRON & 28m~55m FRONTIER RING (0.16m VOXELS)
 * ========================================================================== */

export const CORRUPTED_APRON_PALETTES = Object.freeze({
  cinder_crown_cult: Object.freeze({
    styleId: 'volcanic_scorched_ash_fissures',
    frontierGroundMode: 'scorched_scree',
    primaryCrustMat: 'scorched_earth',
    secondaryCrustMat: 'volcanic_ash_stone',
    tertiaryCrustMat: 'ochre_blood_flagstone',
    shardMat: 'obsidian_basalt',
    bannerMat: 'crimson_war_banner',
    veinGlowMat: 'blood_ember_glow',
    shardConeProb: 0.42,
    veinProb: 0.34,
  }),
  redfang_orc_horde: Object.freeze({
    styleId: 'charred_wood_ash_and_bone_scars',
    frontierGroundMode: 'scorched_scree',
    primaryCrustMat: 'scorched_earth',
    secondaryCrustMat: 'volcanic_ash_stone',
    tertiaryCrustMat: 'ochre_blood_flagstone',
    shardMat: 'aged_skull_ivory',
    bannerMat: 'crimson_ochre_banner',
    veinGlowMat: 'orc_brazier_flame',
    shardConeProb: 0.30,
    veinProb: 0.16,
  }),
  sunken_bell_scourge: Object.freeze({
    styleId: 'necrotic_violet_mire_and_phosgene_moss',
    frontierGroundMode: 'blighted_mire_stones',
    primaryCrustMat: 'blighted_mire_mud',
    secondaryCrustMat: 'decayed_gravestone',
    tertiaryCrustMat: 'ashlar_slate_dark',
    shardMat: 'withered_corpse_moss',
    bannerMat: 'necrotic_shroud_cloth',
    veinGlowMat: 'necrotic_soul_flame',
    shardConeProb: 0.34,
    veinProb: 0.28,
  }),
  frostbone_giant_clan: Object.freeze({
    styleId: 'permafrost_shattered_ice_apron',
    frontierGroundMode: 'frost_ice_spikes',
    primaryCrustMat: 'glacial_permafrost_rock',
    secondaryCrustMat: 'rammed_permafrost_stone',
    tertiaryCrustMat: 'snow_crusted_granite',
    shardMat: 'translucent_glacial_ice',
    bannerMat: 'cold_iron_banner',
    veinGlowMat: 'frost_rune_crystal',
    shardConeProb: 0.52,
    veinProb: 0.22,
  }),
  blacksail_corsair_syndicate: Object.freeze({
    styleId: 'tar_charred_reef_and_wreck_planks',
    frontierGroundMode: 'pirate_wreck_sand',
    primaryCrustMat: 'reef_barnacle_rock',
    secondaryCrustMat: 'coastal_gravel_sand',
    tertiaryCrustMat: 'tarred_ship_plank',
    shardMat: 'weathered_driftwood',
    bannerMat: 'tattered_black_sail',
    veinGlowMat: 'corsair_beacon_flame',
    shardConeProb: 0.28,
    veinProb: 0.14,
  }),
  blighted_border_pyre: Object.freeze({
    styleId: 'blighted_crimson_slate_border_scorch',
    frontierGroundMode: 'scorched_scree',
    primaryCrustMat: 'ashlar_slate_dark',
    secondaryCrustMat: 'scorched_earth',
    tertiaryCrustMat: 'ochre_blood_flagstone',
    shardMat: 'obsidian_basalt',
    bannerMat: 'crimson_war_banner',
    veinGlowMat: 'blighted_violet_pyre',
    shardConeProb: 0.36,
    veinProb: 0.30,
  }),
});

function addFrontierChevalDeFrise(parent, lx, groundY, lz, yawRad, scale = 1.0) {
  const grp = instantiateClonedVoxelTemplate(
    'frontier_voxel_cheval_de_frise',
    -1.60, -1.44, -0.96, 1.60, 1.92, 0.96,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      const slateFn = createReadableDarkStoneSampler([0x333a44, 0x3e4652], 0x2a3038, 17, 38);
      const timberFn = createReadableDarkStoneSampler([0x413126, 0x4f3c2e], 0x33261d, 23, 36);
      b.box(-1.35, -1.36, -0.68, 1.35, 0.08, 0.68, slateFn, MAT_MATTE);
      b.box(-1.28, 0.56, -0.16, 1.28, 0.84, 0.16, timberFn, MAT_MATTE);
      for (const sx of [-0.88, 0, 0.88]) {
        b.box(sx - 0.16, 0.52, -0.20, sx + 0.16, 0.88, 0.20, 0x414854, MAT_METAL);
        b.line(sx, -0.05, -0.58, sx, 1.68, 0.58, 0.13, timberFn, MAT_MATTE);
        b.line(sx, -0.05, 0.58, sx, 1.68, -0.58, 0.13, timberFn, MAT_MATTE);
      }
    },
    'frontier_cheval_de_frise'
  );
  grp.position.set(lx, groundY, lz);
  grp.rotation.y = yawRad;
  grp.scale.set(scale, 1.0, scale);
  parent.add(grp);
  return 9;
}

function addBlackIronSkullBoundaryStake(parent, lx, groundY, lz, yawRad, scale = 1.0) {
  const grp = instantiateClonedVoxelTemplate(
    'frontier_voxel_skull_boundary_stake',
    -0.80, -1.44, -0.80, 0.80, 3.36, 0.80,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      const stoneFn = createReadableDarkStoneSampler([0x323640, 0x3d424e], 0x282b33, 29, 38);
      const iron = 0x3f4652;
      b.cyl(0, 0, -1.36, 0.24, 0.62, 0.44, stoneFn, MAT_MATTE);
      b.box(-0.12, 0.0, -0.12, 0.12, 2.68, 0.12, iron, MAT_METAL);
      b.steppedPyramidalSpire(0, 0, 2.68, 0.52, 0.20, iron, MAT_METAL, false);
      b.box(-0.46, 1.98, -0.10, 0.46, 2.16, 0.10, iron, MAT_METAL);
      b.box(-0.20, 2.16, 0.02, 0.20, 2.56, 0.36, 0xc3b8a1, MAT_MATTE);
    },
    'frontier_skull_boundary_stake'
  );
  grp.position.set(lx, groundY, lz);
  grp.rotation.y = yawRad;
  grp.scale.set(scale, 1.0, scale);
  parent.add(grp);
  return 6;
}

function addBrokenWarBannerRemnant(parent, lx, groundY, lz, yawRad, bannerMatKey = 'crimson_war_banner', tiltRad = 0.22) {
  const clothHexA = matKeyToHexInt(bannerMatKey, 0x69221c);
  const clothHexB = modulateStoneHex(clothHexA, -0.08, 34);
  const grp = instantiateClonedVoxelTemplate(
    `frontier_voxel_banner_remnant_${bannerMatKey}`,
    -0.80, -1.44, -0.80, 1.44, 3.68, 0.80,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      const stoneFn = createReadableDarkStoneSampler([0x343b45, 0x414954], 0x2a3038, 37, 38);
      b.cyl(0, 0, -1.32, 0.20, 0.58, 0.40, stoneFn, MAT_MATTE);
      b.box(-0.11, 0.0, -0.11, 0.11, 3.42, 0.11, 0x404754, MAT_METAL);
      b.box(-0.12, 3.04, -0.10, 1.06, 3.24, 0.10, 0x4a382a, MAT_MATTE);
      b.box(0.06, 1.68, -0.08, 0.96, 3.04, 0.08, clothHexA, MAT_MATTE);
      b.box(0.08, 0.96, -0.08, 0.44, 1.68, 0.09, clothHexB, MAT_MATTE);
      b.box(0.58, 1.12, -0.09, 0.92, 1.68, 0.08, clothHexA, MAT_MATTE);
    },
    'frontier_war_banner_remnant'
  );
  grp.position.set(lx, groundY, lz);
  grp.rotation.set(tiltRad * 0.45, yawRad, tiltRad);
  parent.add(grp);
  return 6;
}

function addSteppedApronTransitionSlab(parent, pal, matKey, hasVein, hasSpur, lx, bottomY, topY, lz, slabW, slabD, yawRad) {
  const baseHex = matKeyToHexInt(matKey, 0x343842);
  const veinHex = matKeyToHexInt(pal.veinGlowMat, 0xff421e);
  const spurHex = matKeyToHexInt(pal.shardMat, 0x454c58);
  const slabH = Math.max(0.32, topY - bottomY);

  const grp = instantiateClonedVoxelTemplate(
    `apron_stepped_slab_${matKey}_${hasVein ? 1 : 0}_${hasSpur ? pal.shardMat : '0'}`,
    -1.28, 0.0, -1.12, 1.28, 1.60, 1.12,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      const stoneFn = createReadableDarkStoneSampler(
        [baseHex, modulateStoneHex(baseHex, 0.05, 38), modulateStoneHex(baseHex, -0.04, 36)],
        modulateStoneHex(baseHex, -0.08, 34),
        43,
        36
      );
      b.box(-1.20, 0.0, -1.04, 1.20, 0.68, 1.04, stoneFn, MAT_MATTE);
      b.box(-0.98, 0.68, -0.86, 0.98, 1.00, 0.86, stoneFn, MAT_MATTE);
      if (hasVein) {
        b.box(-0.72, 0.86, -0.16, 0.72, 1.04, 0.16, veinHex, MAT_EMISSIVE);
      }
      if (hasSpur) {
        b.steppedPyramidalSpire(0.24, -0.18, 0.96, 0.56, 0.30, spurHex, MAT_MATTE, false);
      }
    },
    'apron_corrupted_voxel'
  );
  grp.position.set(lx, bottomY, lz);
  grp.rotation.y = yawRad;
  grp.scale.set(slabW / 2.4, slabH / 1.0, slabD / 2.08);
  parent.add(grp);
  return 1 + (hasVein ? 1 : 0) + (hasSpur ? 1 : 0);
}

function addFrontierDomainGroundPatch(parent, mode, pal, lx, groundY, lz, yawRad, rng, radiusScale = 1.0) {
  const matKey = rng() < 0.45 ? pal.primaryCrustMat : (rng() < 0.55 ? pal.secondaryCrustMat : pal.tertiaryCrustMat);
  const baseHex = matKeyToHexInt(matKey, 0x353b45);
  const wScale = ((2.5 + rng() * 1.6) * radiusScale) / 2.8;
  const dScale = ((2.1 + rng() * 1.4) * radiusScale) / 2.4;

  const grp = instantiateClonedVoxelTemplate(
    `frontier_ground_patch_${mode}_${matKey}`,
    -1.60, -1.44, -1.44, 1.60, 1.44, 1.44,
    OUTPOST_VOXEL_SIZE_M,
    (b) => {
      const stoneFn = createReadableDarkStoneSampler(
        [baseHex, modulateStoneHex(baseHex, 0.05, 38)],
        modulateStoneHex(baseHex, -0.07, 34),
        61,
        36
      );
      b.box(-1.40, -1.36, -1.20, 1.40, 0.0, 1.20, stoneFn, MAT_MATTE);
      b.box(-1.12, 0.0, -0.96, 1.12, 0.16, 0.96, stoneFn, MAT_MATTE);
      if (mode === 'frost_ice_spikes') {
        b.steppedPyramidalSpire(0.28, -0.18, 0.14, 1.08, 0.36, 0x72aad0, MAT_MATTE, false);
        b.steppedPyramidalSpire(-0.38, 0.24, 0.14, 0.72, 0.28, 0x596b7d, MAT_MATTE, false);
      } else if (mode === 'pirate_wreck_sand') {
        b.box(-0.96, 0.14, -0.32, 0.96, 0.32, 0.16, 0x453529, MAT_MATTE);
        b.box(-0.72, 0.14, 0.24, 0.84, 0.30, 0.62, 0x544234, MAT_MATTE);
      } else if (mode === 'blighted_mire_stones') {
        b.box(-0.32, 0.14, -0.16, 0.32, 1.06, 0.16, 0x545e5b, MAT_MATTE);
      } else {
        b.box(0.12, 0.14, -0.44, 0.76, 0.62, 0.28, 0x383c47, MAT_MATTE);
      }
    },
    'frontier_domain_ground_patch'
  );
  grp.position.set(lx, groundY, lz);
  grp.rotation.y = yawRad;
  grp.scale.set(wScale, 1.0, dScale);
  parent.add(grp);
  return mode === 'frost_ice_spikes' || mode === 'pirate_wreck_sand' ? 3 : 2;
}

export function buildCorruptedGroundApron(parent, {
  archetype,
  rng,
  heightSampler = null,
  worldX = 0,
  worldY = 0,
  worldZ = 0,
  yawRad = 0,
  customPaletteKey = null,
} = {}) {
  const paletteKey = customPaletteKey && CORRUPTED_APRON_PALETTES[customPaletteKey]
    ? customPaletteKey
    : (CORRUPTED_APRON_PALETTES[archetype?.factionId] ? archetype.factionId : 'cinder_crown_cult');
  const pal = CORRUPTED_APRON_PALETTES[paletteKey];

  const spanX = Number(archetype?.spanX) || 18.0;
  const spanZ = Number(archetype?.spanZ) || 18.0;
  const halfX = spanX * 0.5;
  const halfZ = spanZ * 0.5;
  const isStronghold = archetype?.tier === 'stronghold';
  const allowRoad = Boolean(archetype?.allowRoadPassThrough);

  const apronExtendM = isStronghold ? 9.4 : 6.0;
  const targetFrontierRadiusM = isStronghold ? 48.5 : 33.5;
  const sectorCount = isStronghold ? 24 : 18;
  const frontierSectorCount = isStronghold ? 16 : 12;
  const cosYaw = Math.cos(yawRad);
  const sinYaw = Math.sin(yawRad);

  const phaseA = rng() * Math.PI * 2;
  const phaseB = rng() * Math.PI * 2;
  const phaseC = rng() * Math.PI * 2;

  const apronGroup = new THREE.Group();
  apronGroup.name = 'corrupted_ground_apron';

  const sampleTerrainInfo = (lx, lz) => {
    if (typeof heightSampler === 'function') {
      const wx = worldX + lx * cosYaw + lz * sinYaw;
      const wz = worldZ - lx * sinYaw + lz * cosYaw;
      const sampledWorldY = Number(heightSampler(wx, wz));
      if (Number.isFinite(sampledWorldY)) {
        const submerged = sampledWorldY < SEA_LEVEL_Y - 0.12 && paletteKey !== 'blacksail_corsair_syndicate';
        return {
          localY: clamp(sampledWorldY - worldY, -16.0, 16.0),
          worldY: sampledWorldY,
          submerged,
        };
      }
    }
    const wave = Math.sin(lx * 0.21 + phaseA) * 0.05 + Math.cos(lz * 0.23 + phaseB) * 0.05;
    return { localY: wave, worldY: worldY + wave, submerged: false };
  };

  let microVoxelCount = 0;
  let maxOuterReachM = 0;
  let maxFrontierCenterRadiusM = 0;
  const frontierPropCounts = {
    chevalDeFrise: 0,
    skullBoundaryStakes: 0,
    warBannerRemnants: 0,
    domainGroundPatches: 0,
  };

  for (let s = 0; s < sectorCount; s++) {
    const theta = (s / sectorCount) * Math.PI * 2 + (rng() - 0.5) * 0.08;
    const dirX = Math.cos(theta);
    const dirZ = Math.sin(theta);

    const tx = Math.abs(dirX) > 1e-4 ? halfX / Math.abs(dirX) : 1e6;
    const tz = Math.abs(dirZ) > 1e-4 ? halfZ / Math.abs(dirZ) : 1e6;
    const edgeDist = Math.min(tx, tz);

    const harmonic =
      0.74 +
      0.16 * Math.sin(theta * 3.0 + phaseA) +
      0.11 * Math.cos(theta * 5.0 + phaseB) +
      0.07 * Math.sin(theta * 7.0 + phaseC);
    const lobeLen = apronExtendM * clamp(harmonic, 0.48, 1.16);

    for (let ring = 0; ring < 3; ring++) {
      const ringFrac = (ring + 0.30 + rng() * 0.34) / 3.0;
      const radialDist = edgeDist - 0.60 + lobeLen * ringFrac;
      const lx = dirX * radialDist + (rng() - 0.5) * 0.45;
      const lz = dirZ * radialDist + (rng() - 0.5) * 0.45;

      const inRoadCorridor = allowRoad && Math.abs(lx) < 2.55;
      const tInfo = sampleTerrainInfo(lx, lz);
      if (tInfo.submerged) continue;

      const groundY = clamp(tInfo.localY, FOUNDATION_BASE_Y + 0.45, 4.5);
      const surfaceLift = inRoadCorridor ? 0.03 : lerp(0.26, 0.08, ringFrac) + rng() * 0.04;
      const topY = groundY + surfaceLift;
      const bottomY = Math.max(
        FOUNDATION_BASE_Y,
        Math.min(groundY - (inRoadCorridor ? 0.55 : 1.45), ring === 0 ? FOUNDATION_BASE_Y : groundY - 1.25)
      );

      const slabW = lerp(isStronghold ? 4.0 : 2.7, isStronghold ? 1.9 : 1.35, ringFrac) * (0.86 + rng() * 0.32);
      const slabD = lerp(isStronghold ? 3.2 : 2.2, isStronghold ? 1.6 : 1.15, ringFrac) * (0.86 + rng() * 0.32);
      const matRoll = (s + ring) % 3;
      const matKey = matRoll === 0
        ? pal.primaryCrustMat
        : (matRoll === 1 ? pal.secondaryCrustMat : pal.tertiaryCrustMat);

      const hasVein = !inRoadCorridor && ring === 1 && rng() < pal.veinProb;
      const hasSpur = !inRoadCorridor && ring >= 1 && rng() < pal.shardConeProb * 0.55;

      microVoxelCount += addSteppedApronTransitionSlab(
        apronGroup,
        pal,
        matKey,
        hasVein,
        hasSpur,
        lx,
        bottomY,
        topY,
        lz,
        slabW,
        slabD,
        theta + (rng() - 0.5) * 0.35
      );
    }
  }

  const frontierGroup = new THREE.Group();
  frontierGroup.name = 'hostile_frontier_territory_ring';

  for (let f = 0; f < frontierSectorCount; f++) {
    const theta = (f / frontierSectorCount) * Math.PI * 2 + (rng() - 0.5) * 0.14;
    const dirX = Math.cos(theta);
    const dirZ = Math.sin(theta);

    const tx = Math.abs(dirX) > 1e-4 ? halfX / Math.abs(dirX) : 1e6;
    const tz = Math.abs(dirZ) > 1e-4 ? halfZ / Math.abs(dirZ) : 1e6;
    const edgeDist = Math.min(tx, tz);

    const wave =
      0.88 +
      0.11 * Math.sin(theta * 3.0 + phaseB) +
      0.08 * Math.cos(theta * 4.0 + phaseC);
    const outerR = clamp(
      targetFrontierRadiusM * wave,
      isStronghold ? 39.0 : FRONTIER_EXTENSION_RANGE_M.min + 0.5,
      FRONTIER_EXTENSION_RANGE_M.max - 0.4
    );
    const midR = lerp(edgeDist + apronExtendM * 0.72, outerR, 0.52);

    for (const bandR of [midR, outerR * (0.86 + rng() * 0.11)]) {
      const px = dirX * bandR + (rng() - 0.5) * 1.6;
      const pz = dirZ * bandR + (rng() - 0.5) * 1.6;
      if (allowRoad && Math.abs(px) < 3.2) continue;

      const tPatch = sampleTerrainInfo(px, pz);
      if (tPatch.submerged) continue;
      if (paletteKey === 'blacksail_corsair_syndicate' && tPatch.worldY < SEA_LEVEL_Y - 0.35) continue;

      microVoxelCount += addFrontierDomainGroundPatch(
        frontierGroup,
        pal.frontierGroundMode,
        pal,
        px,
        tPatch.localY,
        pz,
        theta + (rng() - 0.5) * 0.5,
        rng,
        isStronghold ? 1.18 : 0.92
      );
      frontierPropCounts.domainGroundPatches++;

      const reachFromEdge = Math.max(0, bandR - edgeDist);
      if (reachFromEdge > maxOuterReachM) maxOuterReachM = reachFromEdge;
      if (bandR > maxFrontierCenterRadiusM) maxFrontierCenterRadiusM = bandR;
    }

    const bx = dirX * outerR;
    const bz = dirZ * outerR;
    if (allowRoad && Math.abs(bx) < 3.5) continue;

    const tProp = sampleTerrainInfo(bx, bz);
    if (tProp.submerged) continue;
    if (paletteKey === 'blacksail_corsair_syndicate' && tProp.worldY < SEA_LEVEL_Y - 0.25) continue;

    const facingYaw = Math.atan2(dirX, dirZ);
    const propKind = f % 3;
    if (propKind === 0) {
      microVoxelCount += addFrontierChevalDeFrise(
        frontierGroup,
        bx,
        tProp.localY,
        bz,
        facingYaw + (rng() - 0.5) * 0.25,
        isStronghold ? 1.06 : 0.92
      );
      frontierPropCounts.chevalDeFrise++;
    } else if (propKind === 1) {
      microVoxelCount += addBlackIronSkullBoundaryStake(
        frontierGroup,
        bx,
        tProp.localY,
        bz,
        facingYaw + (rng() - 0.5) * 0.4,
        isStronghold ? 1.05 : 0.94
      );
      frontierPropCounts.skullBoundaryStakes++;
    } else {
      microVoxelCount += addBrokenWarBannerRemnant(
        frontierGroup,
        bx,
        tProp.localY,
        bz,
        facingYaw + (rng() - 0.5) * 0.5,
        pal.bannerMat,
        0.16 + rng() * 0.14
      );
      frontierPropCounts.warBannerRemnants++;
    }

    const propReachFromEdge = Math.max(0, outerR - edgeDist);
    if (propReachFromEdge > maxOuterReachM) maxOuterReachM = propReachFromEdge;
    if (outerR > maxFrontierCenterRadiusM) maxFrontierCenterRadiusM = outerR;
  }

  frontierGroup.userData.frontierRadiusM = Number(maxFrontierCenterRadiusM.toFixed(2));
  frontierGroup.userData.frontierPropCounts = { ...frontierPropCounts };
  apronGroup.add(frontierGroup);
  parent.add(apronGroup);
  return {
    styleId: pal.styleId,
    paletteKey,
    sectorCount,
    frontierSectorCount,
    microVoxelCount,
    maxOuterReachM: Number(maxOuterReachM.toFixed(2)),
    frontierRadiusM: Number(maxFrontierCenterRadiusM.toFixed(2)),
    frontierPropCounts,
    conformsToTerrain: typeof heightSampler === 'function',
  };
}

/**
 * Unified per-frame somber micro-animation stepper for any instantiated hostile stronghold/outpost meshGroup
 */
export function updateHostileStructureAnimation(meshGroup, elapsedSec, stepDt = 0.016) {
  const anchors = meshGroup?.userData?.animAnchors;
  if (!Array.isArray(anchors) || anchors.length === 0) return 0;
  const t = Number(elapsedSec) || 0;
  const step = clamp(Number(stepDt) || 0.016, 0.0, 0.25);

  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    const p = Number(a.phase) || 0;
    if (a.kind === 'flame_flicker') {
      const pulse =
        Math.sin(t * 6.4 + p) * 0.14 +
        Math.sin(t * 13.7 + p * 1.7) * 0.08 +
        Math.cos(t * 21.3 + p * 0.6) * 0.04;
      if (a.flameMesh) {
        a.flameMesh.scale.y = Math.max(0.55, 1.0 + pulse * 1.15);
        a.flameMesh.scale.x = Math.max(0.70, 1.0 - pulse * 0.35);
        a.flameMesh.scale.z = Math.max(0.70, 1.0 - pulse * 0.35);
        a.flameMesh.rotation.y += step * 1.45;
      }
      if (a.pointLight) {
        a.pointLight.intensity = Math.max(0.22, a.baseIntensity * (1.0 + pulse * 0.92));
      }
    } else if (a.kind === 'crystal_spin' && a.target) {
      a.target.rotation.y += step * 0.85;
      a.target.position.y = a.baseY + Math.sin(t * 1.9 + p) * 0.22;
    } else if (a.kind === 'arcane_ring_spin' && a.target) {
      const spd = Number(a.spinSpeed) || 0.55;
      a.target.rotation.y += step * spd;
      a.target.rotation.x = (a.baseTiltX || 0) + Math.sin(t * 0.95 + p) * 0.06;
      a.target.rotation.z = (a.baseTiltZ || 0) + Math.cos(t * 0.82 + p) * 0.06;
      a.target.position.y = a.baseY + Math.sin(t * 1.45 + p) * 0.16;
    } else if ((a.kind === 'cage_wind_sway' || a.kind === 'crucible_sway') && a.target) {
      const maxAng = Number(a.maxAngleRad) || (a.kind === 'cage_wind_sway' ? 0.095 : 0.048);
      const gustZ = Math.sin(t * 1.38 + p) * 0.68 + Math.sin(t * 3.05 + p * 1.6) * 0.32;
      const gustX = Math.cos(t * 1.14 + p * 0.9) * 0.65 + Math.sin(t * 2.62 + p * 1.3) * 0.35;
      a.target.rotation.z = gustZ * maxAng;
      a.target.rotation.x = gustX * maxAng * 0.78;
      a.target.rotation.y = Math.sin(t * 0.76 + p) * maxAng * 1.25;
    } else if (a.kind === 'banner_wind_flutter' && a.target) {
      const gust = 0.55 + 0.45 * Math.sin(t * 2.15 + p) + 0.22 * Math.sin(t * 5.8 + p * 1.9);
      a.target.rotation.z = gust * 0.16;
      a.target.rotation.y = Math.sin(t * 3.7 + p) * 0.14;
      a.target.rotation.x = Math.cos(t * 4.4 + p * 1.3) * 0.06;
    } else if (a.kind === 'bell_pendulum_sway' && a.target) {
      const toll = Math.sin(t * 1.05 + p) * 0.15;
      a.target.rotation.z = toll;
      a.target.rotation.x = Math.cos(t * 0.52 + p) * 0.03;
    } else if (a.kind === 'portal_rift_pulse' && a.target) {
      const pulse = 1.0 + Math.sin(t * 2.6 + p) * 0.065;
      a.target.scale.set(pulse, 1.0 + Math.cos(t * 2.1 + p) * 0.04, 1.0);
    }
  }
  return anchors.length;
}

/* ============================================================================
 * 4. POLYMORPHIC BASE CLASS: HostileStrongholdArchetypeBase
 * ========================================================================== */

export class HostileStrongholdArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    const id = config.id || 'hostile_archetype_generic';
    super({
      id,
      name: config.nameZh || config.name || id,
      nameEn: config.nameEn || id,
      tags: config.tags || ['hostile_architecture', config.tier || 'outpost'],
      icon: config.icon || 'icon_sword',
      lore: config.loreZh || config.lore || '',
    });

    this.archetypeId = this.id;
    this.className = config.className || this.constructor.name;
    this.nameZh = String(config.nameZh || this.name);
    this.tier = config.tier === 'stronghold' ? 'stronghold' : (config.tier === 'roadblock' ? 'roadblock' : 'outpost');
    this.factionId = String(config.factionId || 'cinder_crown_cult');
    this.secondaryFactionIds = Array.isArray(config.secondaryFactionIds) ? [...config.secondaryFactionIds] : [];

    const bounds = this.tier === 'stronghold' ? STRONGHOLD_SPAN_RANGE_M : OUTPOST_SPAN_RANGE_M;
    this.spanX = clamp(Number(config.spanX ?? bounds.min + 4), bounds.min, bounds.max);
    this.spanZ = clamp(Number(config.spanZ ?? bounds.min + 4), bounds.min, bounds.max);
    this.footprintSpanM = Math.max(this.spanX, this.spanZ);
    this.footprintRadius = Math.hypot(this.spanX, this.spanZ) * 0.5;
    this.nominalHeightM = Number(config.nominalHeightM ?? (this.tier === 'stronghold' ? 22.0 : 11.5));
    this.foundationDepthM = FOUNDATION_SKIRT_DEPTH_M;

    this.auraCoreRadiusM = Number(config.auraCoreRadiusM ?? (this.tier === 'stronghold' ? 46.0 : 20.0));
    this.auraOuterRadiusM = Number(config.auraOuterRadiusM ?? (this.tier === 'stronghold' ? 145.0 : 68.0));
    this.auraPeakWeight = clamp(Number(config.auraPeakWeight ?? (this.tier === 'stronghold' ? 1.0 : 0.72)), 0.1, 1.0);
    this.allowRoadPassThrough = Boolean(config.allowRoadPassThrough ?? false);
    this.corruptionApronPaletteKey = config.corruptionApronPaletteKey || null;
  }

  _populateStructure(_ctx) {
    throw new Error(`[HostileStrongholdArchetypeBase] ${this.className} must implement _populateStructure(ctx)`);
  }

  getLocalExclusionBoxes() {
    const halfX = this.spanX * 0.5;
    const halfZ = this.spanZ * 0.5;
    if (this.allowRoadPassThrough) {
      const innerClearHalfX = 2.45;
      const towerGateHalfZ = Math.min(1.70, halfZ * 0.32);
      return [
        {
          subId: 'flank_west',
          category: 'hostile_barricade_flank',
          minX: -halfX,
          maxX: -innerClearHalfX,
          minZ: -towerGateHalfZ,
          maxZ: towerGateHalfZ,
          minY: FOUNDATION_BASE_Y,
          maxY: this.nominalHeightM,
          blocksMovement: true,
          blocksFoliage: true,
        },
        {
          subId: 'flank_east',
          category: 'hostile_barricade_flank',
          minX: innerClearHalfX,
          maxX: halfX,
          minZ: -towerGateHalfZ,
          maxZ: towerGateHalfZ,
          minY: FOUNDATION_BASE_Y,
          maxY: this.nominalHeightM,
          blocksMovement: true,
          blocksFoliage: true,
        },
        {
          subId: 'foliage_clear_envelope',
          category: 'hostile_roadblock_clear',
          minX: -halfX,
          maxX: halfX,
          minZ: -halfZ,
          maxZ: halfZ,
          minY: FOUNDATION_BASE_Y,
          maxY: this.nominalHeightM,
          blocksMovement: false,
          blocksFoliage: true,
        },
      ];
    }

    return [
      {
        subId: 'main_footprint',
        category: this.tier === 'stronghold' ? 'hostile_stronghold' : 'hostile_outpost',
        minX: -halfX,
        maxX: halfX,
        minZ: -halfZ,
        maxZ: halfZ,
        minY: FOUNDATION_BASE_Y,
        maxY: this.nominalHeightM,
        blocksMovement: true,
        blocksFoliage: true,
      },
    ];
  }

  computeWorldExclusionZones(worldX = 0, worldY = 0, worldZ = 0, yawRad = 0, siteId = '') {
    const localBoxes = this.getLocalExclusionBoxes();
    return localBoxes.map((lb) => {
      const transformed = rotateLocalAABBToWorld(lb, worldX, worldY, worldZ, yawRad);
      return {
        id: `${siteId || this.archetypeId}::${lb.subId}`,
        siteId: siteId || this.archetypeId,
        archetypeId: this.archetypeId,
        className: this.className,
        factionId: this.factionId,
        tier: this.tier,
        category: lb.category,
        label: this.nameZh,
        blocksMovement: lb.blocksMovement !== false,
        blocksFoliage: true,
        blocksProceduralProps: true,
        allowRoadPassThrough: this.allowRoadPassThrough,
        ...transformed,
      };
    });
  }

  buildMesh3D(options = {}) {
    const seed = options.seed ?? this.archetypeId;
    const rng = createDeterministicRng(seed);
    const enableLights = options.enableLights !== false;
    const worldX = Number(options.x) || 0;
    const worldY = Number(options.y) || 0;
    const worldZ = Number(options.z) || 0;
    const yawRad = Number(options.yawRad) || 0;

    const root = new THREE.Group();
    root.name = `HostileArchetype_${this.className}`;

    const pointLights = [];
    const animAnchors = [];
    const walkableSurfaces = [];
    const patrolAnchors = [];

    const ctx = {
      root,
      rng,
      seed,
      enableLights,
      pointLights,
      animAnchors,
      walkableSurfaces,
      patrolAnchors,
      spanX: this.spanX,
      spanZ: this.spanZ,
      worldX,
      worldY,
      worldZ,
      yawRad,
      heightSampler: options.heightSampler || null,
    };

    this._populateStructure(ctx);

    let corruptedGroundApron = null;
    if (options.enableCorruptedApron !== false) {
      corruptedGroundApron = buildCorruptedGroundApron(root, {
        archetype: this,
        rng,
        heightSampler: options.heightSampler || null,
        worldX,
        worldY,
        worldZ,
        yawRad,
        customPaletteKey: options.corruptionApronPaletteKey || this.corruptionApronPaletteKey,
      });
    }

    if (!animAnchors.some((a) => a.kind === 'banner_wind_flutter')) {
      const bannerMat =
        this.factionId === 'sunken_bell_scourge'
          ? 'necrotic_shroud_cloth'
          : (this.factionId === 'blacksail_corsair_syndicate' ? 'tattered_black_sail' : 'crimson_war_banner');
      addTatteredWarBanner(root, animAnchors, {
        x: this.spanX * 0.36,
        y: 0.30,
        z: this.spanZ * 0.36,
        poleHeight: this.tier === 'stronghold' ? 7.8 : 5.6,
        bannerWidth: this.tier === 'stronghold' ? 1.65 : 1.25,
        bannerHeight: this.tier === 'stronghold' ? 3.5 : 2.6,
        bannerMatKey: bannerMat,
        yawRad: 0.35,
        phase: (this.spanX + this.spanZ) * 0.23,
      });
    }

    if (typeof options.x === 'number' || typeof options.y === 'number' || typeof options.z === 'number') {
      root.position.set(worldX, worldY, worldZ);
    }
    if (typeof options.yawRad === 'number') {
      root.rotation.y = yawRad;
    }

    root.updateMatrixWorld(true);

    root.userData = {
      archetypeId: this.archetypeId,
      className: this.className,
      nameZh: this.nameZh,
      nameEn: this.nameEn,
      factionId: this.factionId,
      tier: this.tier,
      spanX: this.spanX,
      spanZ: this.spanZ,
      footprintSpanM: this.footprintSpanM,
      foundationDepthM: this.foundationDepthM,
      foundationBaseY: FOUNDATION_BASE_Y,
      voxelResolutionM: this.tier === 'stronghold' ? STRONGHOLD_VOXEL_SIZE_M : OUTPOST_VOXEL_SIZE_M,
      corruptedGroundApron,
      pointLights,
      animAnchors,
      walkableSurfaces,
      patrolAnchors,
      localExclusionBoxes: this.getLocalExclusionBoxes(),
    };

    return root;
  }

  updateAnimation(meshGroup, dt = 0.016, elapsedSec = 0) {
    return updateHostileStructureAnimation(meshGroup, elapsedSec, dt);
  }

  createMesh(options = {}) {
    return this.buildMesh3D(options);
  }
}

/* ============================================================================
 * 5. FIVE MASTER STRONGHOLD ARCHETYPE SUBCLASSES (0.18m STEPPED MICRO-VOXELS)
 * ========================================================================== */

export class ObsidianSacrificialCitadel extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'obsidian_sacrificial_citadel',
      className: 'ObsidianSacrificialCitadel',
      nameZh: '黑曜四尖塔深渊祭坛堡',
      nameEn: 'Obsidian Sacrificial Citadel',
      tier: 'stronghold',
      factionId: 'cinder_crown_cult',
      icon: 'icon_fireball',
      spanX: 42.0,
      spanZ: 42.0,
      nominalHeightM: 28.0,
      auraCoreRadiusM: 58.0,
      auraOuterRadiusM: 175.0,
      loreZh: '四座风化灰黑玄武岩阶梯尖塔与哥特飞扶壁拱卫中央暗金血焰祭坛，前庭设干涸尖桩壕沟、吊桥铁索瓮城与重型扭力床弩防线。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('cinder_crown_cult', 101);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'master_obsidian_sacrificial_citadel_v18',
      spanX: 42.0,
      spanZ: 42.0,
      minY: -2.98,
      maxY: 28.2,
      voxelSize: STRONGHOLD_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 21.0,
          halfZ: 21.0,
          topY: 0.42,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 5,
        });

        stampVoxelDrySpikedMoat(b, -15.6, 15.2, 15.6, 19.6, 0.42, {
          depthM: 1.65,
          revetStoneFn: kit.primaryStoneFn,
          mudFn: kit.bedrockFn,
          stakeHex: 0x453226,
          boneTipHex: kit.boneHex,
          bridgeClearX0: -2.5,
          bridgeClearX1: 2.5,
        });
        stampVoxelChainDrawbridgeBarbican(b, 0, 0.42, 13.4, {
          facing: 'S',
          widthM: 11.4,
          depthM: 4.8,
          heightM: 8.6,
          drawbridgeLenM: 4.5,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          chainHex: kit.accentMetalHex,
          eyeGlowHex: kit.flameHexA,
        });

        b.box(-1.2, 0.34, -17.0, 1.2, 0.48, 10.8, kit.flameHexA, MAT_EMISSIVE);
        b.box(-17.0, 0.34, -1.0, 17.0, 0.48, 1.0, kit.flameHexA, MAT_EMISSIVE);
        b.box(-1.55, 0.38, -17.0, -1.2, 0.52, 10.8, kit.accentMetalHex, MAT_METAL);
        b.box(1.2, 0.38, -17.0, 1.55, 0.52, 10.8, kit.accentMetalHex, MAT_METAL);

        b.box(-12.0, 0.42, -12.0, 12.0, 2.60, 10.2, kit.primaryStoneFn, MAT_MATTE);
        b.box(-12.2, 2.38, -12.2, 12.2, 2.64, 10.4, kit.accentMetalHex, MAT_METAL);
        b.box(-8.0, 2.60, -8.2, 8.0, 4.80, 6.8, kit.trimStoneFn, MAT_MATTE);
        b.crenellations(-12.0, -12.0, 12.0, 10.2, 2.60, 0.65, 0.54, kit.primaryStoneFn, { south: true });

        b.stairs(-3.6, 10.8, 3.6, 5.2, 0.42, 4.80, 'z', kit.primaryStoneFn, MAT_MATTE);
        b.stairs(-0.9, 10.85, 0.9, 5.25, 0.46, 4.84, 'z', kit.flameHexA, MAT_EMISSIVE);

        for (const bz of [-6.0, -1.0, 4.0]) {
          stampVoxelGothicFlyingButtress(b, -8.0, 2.60, bz, -1, {
            reachM: 3.6,
            pierH: 5.4,
            wallAttachY: 6.4,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
          });
          stampVoxelGothicFlyingButtress(b, 8.0, 2.60, bz, 1, {
            reachM: 3.6,
            pierH: 5.4,
            wallAttachY: 6.4,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
          });
        }

        const towerOffset = 14.2;
        for (const [tx, tz] of [[-towerOffset, -towerOffset], [towerOffset, -towerOffset], [-towerOffset, towerOffset], [towerOffset, towerOffset]]) {
          b.box(tx - 3.3, 0.42, tz - 3.3, tx + 3.3, 13.8, tz + 3.3, kit.primaryStoneFn, MAT_MATTE);
          b.box(tx - 0.55, 0.42, tz - 3.7, tx + 0.55, 12.0, tz + 3.7, kit.ironHex, MAT_METAL);
          b.box(tx - 3.7, 0.42, tz - 0.55, tx + 3.7, 12.0, tz + 0.55, kit.ironHex, MAT_METAL);
          b.box(tx - 3.5, 13.4, tz - 3.5, tx + 3.5, 13.9, tz + 3.5, kit.accentMetalHex, MAT_METAL);
          b.crenellations(tx - 3.4, tz - 3.4, tx + 3.4, tz + 3.4, 13.9, 0.55, 0.54, kit.trimStoneFn);
          b.box(tx - 2.35, 13.9, tz - 2.35, tx + 2.35, 20.8, tz + 2.35, kit.trimStoneFn, MAT_MATTE);
          b.steppedPyramidalSpire(tx, tz, 20.8, 6.8, 2.45, kit.primaryStoneFn, MAT_MATTE, false);
          b.box(tx - 0.22, 26.8, tz - 0.22, tx + 0.22, 27.9, tz + 0.22, kit.accentMetalHex, MAT_METAL);

          stampVoxelGargoyleCornice(b, tx, 13.6, tz + (tz > 0 ? 3.4 : -3.4), {
            facing: tz > 0 ? 'S' : 'N',
            scale: 1.0,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
            eyeGlowHex: kit.flameHexA,
          });
          stampVoxelCatenaryChain(b, tx * 0.84, 18.6, tz * 0.84, tx * 0.14, 12.2, tz * 0.14, 1.4, 0.22, kit.ironHex);
        }

        b.box(-11.2, 0.42, -15.2, 11.2, 6.2, -13.0, kit.primaryStoneFn, MAT_MATTE);
        b.crenellations(-11.2, -15.2, 11.2, -13.0, 6.2, 0.55, 0.54, kit.trimStoneFn);
        b.box(-15.2, 0.42, -11.2, -13.0, 6.2, 11.2, kit.primaryStoneFn, MAT_MATTE);
        b.crenellations(-15.2, -11.2, -13.0, 11.2, 6.2, 0.55, 0.54, kit.trimStoneFn);
        b.box(13.0, 0.42, -11.2, 15.2, 6.2, 11.2, kit.primaryStoneFn, MAT_MATTE);
        b.crenellations(13.0, -11.2, 15.2, 11.2, 6.2, 0.55, 0.54, kit.trimStoneFn);

        b.box(-2.4, 4.80, -2.4, 2.4, 6.30, 2.4, kit.trimStoneFn, MAT_MATTE);
        b.box(-2.55, 6.05, -2.55, 2.55, 6.32, 2.55, kit.accentMetalHex, MAT_METAL);

        stampVoxelTorsionBallista(b, -9.2, 2.60, 8.2, {
          facing: 'S',
          scale: 0.95,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          bronzeHex: kit.accentMetalHex,
        });
        stampVoxelTorsionBallista(b, 9.2, 2.60, 8.2, {
          facing: 'S',
          scale: 0.95,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          bronzeHex: kit.accentMetalHex,
        });
        stampVoxelTrophyBannerArray(b, -8.8, 0.42, 13.8, {
          facing: 'S',
          count: 3,
          spacingM: 1.75,
          poleH: 5.8,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.ironHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });
        stampVoxelTrophyBannerArray(b, 8.8, 0.42, 13.8, {
          facing: 'S',
          count: 3,
          spacingM: 1.75,
          poleH: 5.8,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.ironHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });

        // V18 Crosslet Arrow Slits carved into curtain walls & corner towers
        for (const sx of [-7.2, 0.0, 7.2]) {
          stampVoxelCrossletArrowSlit(b, sx, 3.6, -14.1, { axis: 'z', wallHalfThick: 1.15, trimFn: kit.trimStoneFn, glowHex: kit.flameHexA });
        }
        for (const sz of [-6.4, 0.0, 6.4]) {
          stampVoxelCrossletArrowSlit(b, -14.1, 3.6, sz, { axis: 'x', wallHalfThick: 1.15, trimFn: kit.trimStoneFn, glowHex: kit.flameHexA });
          stampVoxelCrossletArrowSlit(b, 14.1, 3.6, sz, { axis: 'x', wallHalfThick: 1.15, trimFn: kit.trimStoneFn, glowHex: kit.flameHexA });
        }

        // V18 saga_06: Demon-Army 7th General Dullahan Black-Iron Oath Parade & Broken-Sword Seal Altar (East forecourt)
        stampVoxelDullahanOathParadeAndBrokenSwordAltar(b, 15.6, 0.42, 6.2, {
          kit,
          scale: 0.92,
          netherFlameHex: 0x38f29c,
        });

        // V18: Dark Hexagram Monster-Stampede Summoning Dais (West forecourt)
        stampVoxelHexagramMonsterStampedeSummonDais(b, -15.6, 0.42, 6.2, {
          kit,
          radiusM: 3.2,
          runeGlowHex: kit.flameHexA,
        });
      },
    });

    walkableSurfaces.push(
      { minX: -12, maxX: 12, minZ: -12, maxZ: 10.2, y: 2.6, label: 'citadel_lower_dais' },
      { minX: -8, maxX: 8, minZ: -8.2, maxZ: 6.8, y: 4.8, label: 'citadel_altar_deck' }
    );

    addSwayingVoxelCrucibleOrCargo(root, animAnchors, {
      x: 0,
      y: 11.4,
      z: 0,
      variant: 'ember_crucible',
      phase: 0.4,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 6.3,
      z: 0,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff3618',
      intensity: 2.6,
      distanceM: 13.5,
      scale: 1.25,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -5.4,
      y: 4.8,
      z: 6.0,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff421e',
      intensity: 1.9,
      distanceM: 10.5,
      scale: 1.0,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 5.4,
      y: 4.8,
      z: 6.0,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff421e',
      intensity: 1.9,
      distanceM: 10.5,
      scale: 1.0,
      enableLight: enableLights,
    });

    // V18 Cold-Cyan Netherfire Brazier at Dullahan Broken-Sword Seal Altar (contrasting molten dark-gold core!)
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 15.6,
      y: 0.68,
      z: 9.2,
      bowlMatKey: 'rusted_black_iron',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#38f29c',
      intensity: 2.05,
      distanceM: 11.5,
      scale: 0.95,
      enableLight: enableLights,
    });
    addFloatingObsidianArcaneRing(root, animAnchors, {
      x: -15.6,
      y: 4.2,
      z: 6.2,
      radius: 2.8,
      segmentCount: 8,
      ringMatKey: 'obsidian_polished',
      runeMatKey: 'blood_ember_glow',
      tiltX: 0.10,
      tiltZ: -0.08,
      spinSpeed: 0.68,
      phase: 0.8,
    });
    for (const side of [-1, 1]) {
      addHangingIronGibbetCage(root, animAnchors, {
        anchorX: side * 11.6,
        anchorY: 13.4,
        anchorZ: 14.2,
        chainLen: 2.5,
        cageScale: 0.92,
        glowMatKey: side > 0 ? 'necrotic_soul_flame' : 'blood_ember_glow',
        phase: side > 0 ? 1.3 : 0.4,
      });
    }
  }
}

export class OrcishWarlordTimberFortress extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'orcish_warlord_timber_fortress',
      className: 'OrcishWarlordTimberFortress',
      nameZh: '赤牙巨木头骨督军山寨',
      nameEn: 'Orcish Warlord Timber Fortress',
      tier: 'stronghold',
      factionId: 'redfang_orc_horde',
      icon: 'icon_sword',
      spanX: 38.0,
      spanZ: 36.0,
      nominalHeightM: 21.5,
      auraCoreRadiusM: 52.0,
      auraOuterRadiusM: 165.0,
      loreZh: '以烟熏焦黑巨木配冷锻铁箍筑起双层寨墙，前设干涸尖桩壕沟、巨兽头骨吊桥瓮城与配重巨型投石机阵地。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('redfang_orc_horde', 203);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'master_orcish_warlord_timber_fortress_v18',
      spanX: 38.0,
      spanZ: 36.0,
      minY: -2.98,
      maxY: 22.0,
      voxelSize: STRONGHOLD_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 19.0,
          halfZ: 18.0,
          topY: 0.36,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 4,
        });

        stampVoxelDrySpikedMoat(b, -15.2, 13.0, 15.2, 17.0, 0.36, {
          depthM: 1.60,
          revetStoneFn: kit.primaryStoneFn,
          mudFn: kit.bedrockFn,
          stakeHex: 0x453123,
          boneTipHex: kit.boneHex,
          bridgeClearX0: -2.6,
          bridgeClearX1: 2.6,
        });
        stampVoxelChainDrawbridgeBarbican(b, 0, 0.36, 11.2, {
          facing: 'S',
          widthM: 10.6,
          depthM: 4.4,
          heightM: 8.2,
          drawbridgeLenM: 4.2,
          stoneFn: kit.timberFn,
          trimFn: kit.primaryStoneFn,
          timberFn: kit.timberFn,
          ironHex: kit.accentMetalHex,
          chainHex: kit.ironHex,
          eyeGlowHex: kit.flameHexA,
        });

        b.box(-2.2, 8.8, 12.2, 2.2, 11.8, 14.6, kit.boneHex, MAT_MATTE);
        b.box(-1.3, 7.6, 13.0, 1.3, 9.2, 15.2, kit.ivoryHex, MAT_MATTE);
        b.box(-1.25, 9.8, 14.4, -0.55, 10.6, 14.8, kit.flameHexA, MAT_EMISSIVE);
        b.box(0.55, 9.8, 14.4, 1.25, 10.6, 14.8, kit.flameHexA, MAT_EMISSIVE);
        for (const side of [-1, 1]) {
          b.line(side * 1.6, 8.8, 13.8, side * 3.8, 10.2, 15.2, 0.36, kit.boneHex, MAT_MATTE);
          b.line(side * 3.8, 10.2, 15.2, side * 4.6, 12.8, 14.6, 0.28, kit.ivoryHex, MAT_MATTE);
        }

        const wallX = 15.4;
        const wallZ = 11.4;
        for (let ix = -14.4; ix <= 14.4; ix += 1.44) {
          b.cyl(ix, -wallZ, 0.36, 6.8, 0.48, 0.44, kit.timberFn, MAT_MATTE);
          b.steppedPyramidalSpire(ix, -wallZ, 6.8, 1.1, 0.44, kit.timberFn, MAT_MATTE, false);
          if (Math.abs(ix) > 5.4) {
            b.cyl(ix, wallZ, 0.36, 6.6, 0.48, 0.44, kit.timberFn, MAT_MATTE);
            b.steppedPyramidalSpire(ix, wallZ, 6.6, 1.1, 0.44, kit.timberFn, MAT_MATTE, false);
          }
        }
        for (let iz = -10.4; iz <= 10.4; iz += 1.44) {
          b.cyl(-wallX, iz, 0.36, 6.7, 0.48, 0.44, kit.timberFn, MAT_MATTE);
          b.steppedPyramidalSpire(-wallX, iz, 6.7, 1.1, 0.44, kit.timberFn, MAT_MATTE, false);
          b.cyl(wallX, iz, 0.36, 6.7, 0.48, 0.44, kit.timberFn, MAT_MATTE);
          b.steppedPyramidalSpire(wallX, iz, 6.7, 1.1, 0.44, kit.timberFn, MAT_MATTE, false);
        }
        for (const bandY of [2.2, 4.8]) {
          b.box(-wallX - 0.52, bandY, -wallZ - 0.52, wallX + 0.52, bandY + 0.34, -wallZ + 0.52, kit.accentMetalHex, MAT_METAL);
          b.box(-wallX - 0.52, bandY, -wallZ, -wallX + 0.52, bandY + 0.34, wallZ, kit.accentMetalHex, MAT_METAL);
          b.box(wallX - 0.52, bandY, -wallZ, wallX + 0.52, bandY + 0.34, wallZ, kit.accentMetalHex, MAT_METAL);
        }

        b.box(-14.6, 4.2, -wallZ + 0.45, 14.6, 4.65, -wallZ + 2.6, kit.timberFn, MAT_MATTE);
        b.box(-wallX + 0.45, 4.2, -10.8, -wallX + 2.6, 4.65, 10.8, kit.timberFn, MAT_MATTE);
        b.box(wallX - 2.6, 4.2, -10.8, wallX - 0.45, 4.65, 10.8, kit.timberFn, MAT_MATTE);

        for (const side of [-1, 1]) {
          const tx = side * 12.0;
          const tz = -8.6;
          for (const lx of [-2.1, 2.1]) {
            for (const lz of [-2.1, 2.1]) {
              b.box(tx + lx - 0.42, 0.36, tz + lz - 0.42, tx + lx + 0.42, 14.6, tz + lz + 0.42, kit.timberFn, MAT_MATTE);
              b.box(tx + lx - 0.48, 7.2, tz + lz - 0.48, tx + lx + 0.48, 7.6, tz + lz + 0.48, kit.accentMetalHex, MAT_METAL);
            }
          }
          b.box(tx - 3.0, 14.4, tz - 3.0, tx + 3.0, 15.0, tz + 3.0, kit.timberFn, MAT_MATTE);
          b.crenellations(tx - 3.0, tz - 3.0, tx + 3.0, tz + 3.0, 15.0, 0.72, 0.54, kit.timberFn);
          b.steppedPyramidalSpire(tx, tz, 17.6, 3.6, 3.3, kit.hideFn, MAT_MATTE, false);
          for (const lx of [-2.6, 2.6]) {
            for (const lz of [-2.6, 2.6]) {
              b.box(tx + lx - 0.22, 15.0, tz + lz - 0.22, tx + lx + 0.22, 17.6, tz + lz + 0.22, kit.timberFn, MAT_MATTE);
            }
          }
          stampVoxelTorsionBallista(b, tx, 15.0, tz + 0.4, {
            facing: 'S',
            scale: 0.85,
            timberFn: kit.timberFn,
            ironHex: kit.accentMetalHex,
          });
        }

        stampVoxelCounterweightTrebuchet(b, -8.6, 0.36, 3.6, {
          facing: 'S',
          scale: 0.92,
          timberFn: kit.timberFn,
          ironHex: kit.accentMetalHex,
          stoneFn: kit.primaryStoneFn,
          ammoGlowHex: kit.flameHexA,
        });
        stampVoxelTorsionBallista(b, 9.2, 0.36, 4.8, {
          facing: 'S',
          scale: 1.05,
          timberFn: kit.timberFn,
          ironHex: kit.accentMetalHex,
        });
        stampVoxelTrophyBannerArray(b, 9.2, 0.36, 8.6, {
          facing: 'S',
          count: 3,
          spacingM: 1.8,
          poleH: 5.8,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.accentMetalHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });

        b.box(-6.6, 0.36, -9.2, 6.6, 2.90, 0.8, kit.primaryStoneFn, MAT_MATTE);
        b.stairs(-2.4, 3.2, 2.4, 0.8, 0.36, 2.90, 'z', kit.primaryStoneFn, MAT_MATTE);
        for (const dx of [-3.4, 3.4]) {
          b.cyl(dx, -0.8, 2.90, 4.95, 1.35, 1.55, kit.timberFn, MAT_MATTE);
          b.cyl(dx, -0.8, 4.95, 5.18, 1.58, 1.58, kit.hideFn, MAT_MATTE);
          b.cyl(dx, -0.8, 3.80, 4.10, 1.56, 1.56, kit.accentMetalHex, MAT_METAL);
        }
        b.box(-5.4, 2.90, -8.8, 5.4, 8.20, -2.4, kit.timberFn, MAT_MATTE);
        b.box(-5.55, 5.40, -8.95, 5.55, 5.76, -2.25, kit.accentMetalHex, MAT_METAL);
        b.steppedGableRoof(-6.0, -9.2, 6.0, -2.0, 8.20, 3.8, 'x', kit.hideFn, kit.timberFn);

        // V18: Redfang Orc Battlefield Giant Cast-Iron Cauldron Mess-Kitchen & Cockatrice Iron-Cage Wagon
        stampVoxelOrcBattlefieldCauldronKitchenAndCockatriceWagon(b, 0.8, 0.36, 5.8, {
          kit,
          scale: 0.96,
        });
      },
    });

    walkableSurfaces.push(
      { minX: -14.5, maxX: 14.5, minZ: -11.0, maxZ: -8.8, y: 4.65, label: 'north_rampart_walk' },
      { minX: -6.6, maxX: 6.6, minZ: -9.0, maxZ: 0.8, y: 2.9, label: 'warlord_drum_stage' }
    );

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -5.6,
      y: 0.36,
      z: 13.8,
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff8424',
      intensity: 2.1,
      distanceM: 12.0,
      scale: 1.1,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 5.6,
      y: 0.36,
      z: 13.8,
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff8424',
      intensity: 2.1,
      distanceM: 12.0,
      scale: 1.1,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 2.9,
      z: 0.2,
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff771c',
      intensity: 2.2,
      distanceM: 12.5,
      scale: 1.15,
      enableLight: enableLights,
    });
    for (const side of [-1, 1]) {
      addHangingIronGibbetCage(root, animAnchors, {
        anchorX: side * 12.0,
        anchorY: 14.2,
        anchorZ: -5.6,
        chainLen: 2.4,
        cageScale: 0.90,
        glowMatKey: 'orc_brazier_flame',
        phase: side * 1.1,
      });
    }
  }
}

export class BlightedNecropolisMausoleum extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'blighted_necropolis_mausoleum',
      className: 'BlightedNecropolisMausoleum',
      nameZh: '沉钟荒芜哥特陵寝大墓园',
      nameEn: 'Blighted Necropolis Gothic Mausoleum',
      tier: 'stronghold',
      factionId: 'sunken_bell_scourge',
      icon: 'icon_eye',
      spanX: 36.0,
      spanZ: 40.0,
      nominalHeightM: 25.0,
      auraCoreRadiusM: 54.0,
      auraOuterRadiusM: 170.0,
      loreZh: '惨白风化墓石与铜绿青铜筑就的哥特飞扶壁陵寝大殿，门前横亘干涸尖桩尸壕与尖拱铁闸门瓮城，四角幽绿魂火方尖碑拱卫地下尸库。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('sunken_bell_scourge', 307);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'master_blighted_necropolis_mausoleum_v18',
      spanX: 36.0,
      spanZ: 40.0,
      minY: -2.98,
      maxY: 25.4,
      voxelSize: STRONGHOLD_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 18.0,
          halfZ: 20.0,
          topY: 0.36,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 5,
        });

        stampVoxelDrySpikedMoat(b, -14.2, 14.6, 14.2, 18.6, 0.36, {
          depthM: 1.55,
          revetStoneFn: kit.primaryStoneFn,
          mudFn: kit.bedrockFn,
          stakeHex: 0x3b423f,
          boneTipHex: kit.boneHex,
          bridgeClearX0: -2.4,
          bridgeClearX1: 2.4,
        });
        stampVoxelChainDrawbridgeBarbican(b, 0, 0.36, 12.6, {
          facing: 'S',
          widthM: 10.4,
          depthM: 4.4,
          heightM: 8.4,
          drawbridgeLenM: 4.3,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          chainHex: kit.accentMetalHex,
          eyeGlowHex: kit.flameHexA,
        });

        const fx = 15.6;
        const fz = 18.4;
        for (let x = -14.4; x <= 14.4; x += 1.8) {
          b.box(x - 0.11, 0.36, -fz - 0.11, x + 0.11, 3.1, -fz + 0.11, kit.ironHex, MAT_METAL);
        }
        for (let z = -16.8; z <= 12.6; z += 1.8) {
          b.box(-fx - 0.11, 0.36, z - 0.11, -fx + 0.11, 3.1, z + 0.11, kit.ironHex, MAT_METAL);
          b.box(fx - 0.11, 0.36, z - 0.11, fx + 0.11, 3.1, z + 0.11, kit.ironHex, MAT_METAL);
        }
        b.box(-fx, 2.55, -fz - 0.12, fx, 2.76, -fz + 0.12, kit.accentMetalHex, MAT_METAL);
        b.box(-fx - 0.12, 2.55, -fz, -fx + 0.12, 2.76, 13.0, kit.accentMetalHex, MAT_METAL);
        b.box(fx - 0.12, 2.55, -fz, fx + 0.12, 2.76, 13.0, kit.accentMetalHex, MAT_METAL);

        b.box(-8.6, 0.36, -14.2, 8.6, 1.92, 7.6, kit.primaryStoneFn, MAT_MATTE);
        b.stairs(-2.8, 9.6, 2.8, 7.6, 0.36, 1.92, 'z', kit.trimStoneFn, MAT_MATTE);

        for (let rib = 0; rib < 5; rib++) {
          const rz = -11.8 + rib * 4.4;
          const collapsed = rib === 3;
          const colH = collapsed ? 7.0 : 11.4;
          b.box(-6.6, 1.92, rz - 0.65, -5.2, 1.92 + colH, rz + 0.65, kit.trimStoneFn, MAT_MATTE);
          b.box(5.2, 1.92, rz - 0.65, 6.6, 1.92 + (collapsed ? 8.4 : 11.4), rz + 0.65, kit.trimStoneFn, MAT_MATTE);

          stampVoxelGothicFlyingButtress(b, -6.6, 0.36, rz, -1, {
            reachM: 4.2,
            pierH: collapsed ? 6.4 : 8.6,
            wallAttachY: collapsed ? 7.4 : 11.6,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
          });
          stampVoxelGothicFlyingButtress(b, 6.6, 0.36, rz, 1, {
            reachM: 4.2,
            pierH: collapsed ? 6.8 : 8.6,
            wallAttachY: collapsed ? 8.2 : 11.6,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
          });

          if (!collapsed) {
            b.line(-5.8, 13.1, rz, 0.0, 16.8, rz, 0.42, kit.trimStoneFn, MAT_MATTE);
            b.line(5.8, 13.1, rz, 0.0, 16.8, rz, 0.42, kit.trimStoneFn, MAT_MATTE);
            b.box(-0.35, 16.6, rz - 0.45, 0.35, 17.3, rz + 0.45, kit.accentMetalHex, MAT_METAL);
          }
        }

        b.box(-3.4, 1.92, -15.4, 3.4, 18.2, -9.2, kit.primaryStoneFn, MAT_MATTE);
        b.carve(-1.8, 12.2, -15.6, 1.8, 16.4, -9.0);
        b.box(-3.6, 17.8, -15.6, 3.6, 18.3, -9.0, kit.accentMetalHex, MAT_METAL);
        b.steppedPyramidalSpire(0, -12.3, 18.3, 6.4, 3.2, kit.trimStoneFn, MAT_MATTE, false);
        b.cyl(0, -12.3, 13.4, 15.6, 1.45, 0.95, kit.accentMetalHex, MAT_METAL);

        for (const side of [-1, 1]) {
          stampVoxelGargoyleCornice(b, side * 3.3, 17.6, -9.2, {
            facing: 'S',
            scale: 1.0,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
            eyeGlowHex: kit.flameHexA,
          });
        }

        b.box(-3.2, 0.36, 4.8, 3.2, 4.4, 7.6, kit.primaryStoneFn, MAT_MATTE);
        b.box(-1.6, 0.54, 7.2, 1.6, 3.2, 7.72, kit.flameHexA, MAT_EMISSIVE);
        stampVoxelTorsionBallista(b, -10.8, 0.36, 9.2, {
          facing: 'S',
          scale: 0.95,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          bronzeHex: kit.accentMetalHex,
        });
        stampVoxelTrophyBannerArray(b, 10.6, 0.36, 9.6, {
          facing: 'S',
          count: 3,
          spacingM: 1.65,
          poleH: 5.6,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.accentMetalHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });

        for (const [ox, oz] of [[-12.2, -13.6], [12.2, -13.6], [-12.2, 7.2], [12.2, 7.2]]) {
          b.box(ox - 1.3, 0.36, oz - 1.3, ox + 1.3, 1.8, oz + 1.3, kit.trimStoneFn, MAT_MATTE);
          b.steppedPyramidalSpire(ox, oz, 1.8, 7.4, 0.95, kit.primaryStoneFn, MAT_MATTE, false);
          b.box(ox - 1.05, 1.72, oz - 1.05, ox + 1.05, 2.02, oz + 1.05, kit.accentMetalHex, MAT_METAL);
        }
        for (let g = 0; g < 8; g++) {
          const gx = (g % 2 === 0 ? -1 : 1) * (5.6 + (g % 4) * 1.9);
          const gz = 8.4 + Math.floor(g / 2) * 1.3;
          b.box(gx - 0.42, 0.36, gz - 0.16, gx + 0.42, 1.82, gz + 0.16, kit.trimStoneFn, MAT_MATTE);
        }

        // V18 Crosslet Arrow Slits on Mausoleum Belfry Keep
        stampVoxelCrossletArrowSlit(b, -2.1, 8.6, -15.4, { axis: 'z', wallHalfThick: 0.85, trimFn: kit.trimStoneFn, glowHex: kit.flameHexA });
        stampVoxelCrossletArrowSlit(b, 2.1, 8.6, -15.4, { axis: 'z', wallHalfThick: 0.85, trimFn: kit.trimStoneFn, glowHex: kit.flameHexA });

        // V18 saga_06: Dullahan Headless Knight Black-Iron Oath Parade & Broken-Sword Seal Altar (West bailey)
        stampVoxelDullahanOathParadeAndBrokenSwordAltar(b, -12.0, 0.36, -2.6, {
          kit,
          scale: 0.88,
          netherFlameHex: kit.flameHexA,
        });

        // V18: Dark Hexagram Monster-Stampede Summoning Dais (East bailey)
        stampVoxelHexagramMonsterStampedeSummonDais(b, 12.0, 0.36, -2.6, {
          kit,
          radiusM: 3.0,
          runeGlowHex: kit.flameHexA,
        });
      },
    });

    walkableSurfaces.push({ minX: -8.6, maxX: 8.6, minZ: -14.0, maxZ: 7.6, y: 1.92, label: 'mausoleum_nave_floor' });

    const obeliskCoords = [[-12.2, -13.6], [12.2, -13.6], [-12.2, 7.2], [12.2, 7.2]];
    for (let i = 0; i < obeliskCoords.length; i++) {
      const [ox, oz] = obeliskCoords[i];
      const crystal = addVoxelRuneCrystalNode(root, {
        x: ox,
        y: 10.3,
        z: oz,
        radius: 0.72,
        scaleY: 1.8,
        matKey: 'necrotic_soul_flame',
        ry: i * 0.7,
        name: 'soul_obelisk_flame',
      });
      animAnchors.push({ kind: 'crystal_spin', target: crystal, baseY: 10.3, phase: i * 1.4 });
    }

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 1.92,
      z: -3.0,
      bowlMatKey: 'corroded_bronze',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#38f29c',
      intensity: 2.3,
      distanceM: 13.0,
      scale: 1.2,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -4.4,
      y: 0.36,
      z: 10.2,
      bowlMatKey: 'corroded_bronze',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#38f29c',
      intensity: 1.75,
      distanceM: 10.5,
      scale: 1.0,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 4.4,
      y: 0.36,
      z: 10.2,
      bowlMatKey: 'corroded_bronze',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#38f29c',
      intensity: 1.75,
      distanceM: 10.5,
      scale: 1.0,
      enableLight: enableLights,
    });
    // Dark-gold amber ritual contrast light against cold-cyan necrotic soulfire!
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -12.0,
      y: 0.62,
      z: 0.2,
      bowlMatKey: 'rusted_black_iron',
      flameMatKey: 'corsair_beacon_flame',
      lightColorHex: '#ff9c38',
      intensity: 1.85,
      distanceM: 10.5,
      scale: 0.90,
      enableLight: enableLights,
    });
    addFloatingObsidianArcaneRing(root, animAnchors, {
      x: 12.0,
      y: 4.0,
      z: -2.6,
      radius: 2.6,
      segmentCount: 8,
      ringMatKey: 'decayed_gravestone',
      runeMatKey: 'necrotic_soul_flame',
      tiltX: 0.09,
      tiltZ: 0.08,
      spinSpeed: -0.62,
      phase: 1.2,
    });
  }
}

export class MammothRibGlacialBastion extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'mammoth_rib_glacial_bastion',
      className: 'MammothRibGlacialBastion',
      nameZh: '远古猛犸肋骨寒冰蛮王堡',
      nameEn: 'Mammoth-Rib Glacial Bastion',
      tier: 'stronghold',
      factionId: 'frostbone_giant_clan',
      icon: 'icon_shield',
      spanX: 34.0,
      spanZ: 36.0,
      nominalHeightM: 22.5,
      auraCoreRadiusM: 52.0,
      auraOuterRadiusM: 168.0,
      loreZh: '霜裂青灰花岗岩城垣上架起十余根远古猛犸苍白巨骨肋拱，外设冰刺干壕、獠牙铁闸瓮城与重型冰岩配重投石机。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('frostbone_giant_clan', 409);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'master_mammoth_rib_glacial_bastion_v17',
      spanX: 34.0,
      spanZ: 36.0,
      minY: -2.98,
      maxY: 22.8,
      voxelSize: STRONGHOLD_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 17.0,
          halfZ: 18.0,
          topY: 0.40,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 4,
        });

        stampVoxelDrySpikedMoat(b, -13.6, 13.0, 13.6, 16.8, 0.40, {
          depthM: 1.55,
          revetStoneFn: kit.primaryStoneFn,
          mudFn: kit.bedrockFn,
          stakeHex: 0x5c8eb0,
          boneTipHex: kit.boneHex,
          bridgeClearX0: -2.4,
          bridgeClearX1: 2.4,
        });
        stampVoxelChainDrawbridgeBarbican(b, 0, 0.40, 11.2, {
          facing: 'S',
          widthM: 10.2,
          depthM: 4.2,
          heightM: 8.0,
          drawbridgeLenM: 4.2,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          chainHex: kit.accentMetalHex,
          eyeGlowHex: kit.flameHexA,
        });
        for (const side of [-1, 1]) {
          b.line(side * 4.6, 2.0, 13.2, side * 3.4, 8.8, 14.4, 0.50, kit.boneHex, MAT_MATTE);
          b.line(side * 3.4, 8.8, 14.4, side * 0.8, 12.6, 13.6, 0.36, kit.ivoryHex, MAT_MATTE);
        }

        const ringSegments = 12;
        const ringR = 12.6;
        for (let i = 0; i < ringSegments; i++) {
          const ang = (i / ringSegments) * Math.PI * 2;
          if (Math.sin(ang) > 0.75 && Math.abs(Math.cos(ang)) < 0.55) continue;
          const bx = Math.cos(ang) * ringR;
          const bz = Math.sin(ang) * ringR - 1.2;
          b.box(bx - 2.6, 0.40, bz - 2.2, bx + 2.6, 5.4, bz + 2.2, kit.primaryStoneFn, MAT_MATTE);
          b.crenellations(bx - 2.6, bz - 2.2, bx + 2.6, bz + 2.2, 5.4, 0.54, 0.54, kit.trimStoneFn);
          b.steppedPyramidalSpire(bx * 1.06, bz * 1.06, 2.2, 5.4, 1.15, kit.iceFn, MAT_MATTE, false);
        }

        b.cyl(0, -2.4, 0.40, 2.16, 10.6, 9.8, kit.trimStoneFn, MAT_MATTE);
        b.stairs(-2.4, 8.2, 2.4, 6.2, 0.40, 2.16, 'z', kit.trimStoneFn, MAT_MATTE);
        b.steppedGableRoof(-7.4, -10.4, 7.4, 5.4, 2.16, 11.4, 'z', kit.hideFn, kit.primaryStoneFn);
        b.carve(-5.2, 2.16, -8.2, 5.2, 8.4, 5.6);

        for (let r = 0; r < 5; r++) {
          const rz = -9.6 + r * 3.6;
          const apexY = 16.4 + (2 - Math.abs(r - 2)) * 1.3;
          for (const side of [-1, 1]) {
            b.line(side * 10.2, 1.8, rz, side * 8.6, 9.4, rz, 0.54, kit.boneHex, MAT_MATTE);
            b.line(side * 8.6, 9.4, rz, side * 4.2, apexY - 1.6, rz, 0.48, kit.boneHex, MAT_MATTE);
            b.line(side * 4.2, apexY - 1.6, rz, 0.0, apexY + 0.8, rz, 0.42, kit.ivoryHex, MAT_MATTE);
          }
        }
        b.box(-0.72, 16.8, -10.6, 0.72, 18.2, 6.2, kit.ivoryHex, MAT_MATTE);

        stampVoxelCounterweightTrebuchet(b, -8.8, 0.40, 5.8, {
          facing: 'S',
          scale: 0.86,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          stoneFn: kit.primaryStoneFn,
          ammoGlowHex: kit.flameHexA,
        });
        stampVoxelTorsionBallista(b, 8.8, 5.40, 4.6, {
          facing: 'S',
          scale: 0.92,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
        });
        stampVoxelTrophyBannerArray(b, 8.8, 0.40, 8.6, {
          facing: 'S',
          count: 3,
          spacingM: 1.7,
          poleH: 5.6,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.ironHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });
      },
    });

    walkableSurfaces.push({ minX: -8.2, maxX: 8.2, minZ: -10.0, maxZ: 6.4, y: 2.16, label: 'glacial_bastion_hall_floor' });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 2.16,
      z: -1.8,
      bowlMatKey: 'glacial_permafrost_rock',
      flameMatKey: 'frost_rune_crystal',
      lightColorHex: '#66beff',
      intensity: 2.3,
      distanceM: 13.0,
      scale: 1.25,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -4.6,
      y: 0.40,
      z: 13.8,
      bowlMatKey: 'glacial_permafrost_rock',
      flameMatKey: 'frost_rune_crystal',
      lightColorHex: '#66beff',
      intensity: 1.8,
      distanceM: 10.5,
      scale: 1.0,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 4.6,
      y: 0.40,
      z: 13.8,
      bowlMatKey: 'glacial_permafrost_rock',
      flameMatKey: 'frost_rune_crystal',
      lightColorHex: '#66beff',
      intensity: 1.8,
      distanceM: 10.5,
      scale: 1.0,
      enableLight: enableLights,
    });
  }
}

export class ShipwreckCorsairSeaFort extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'shipwreck_corsair_sea_fort',
      className: 'ShipwreckCorsairSeaFort',
      nameZh: '双舰残骸暗礁黑帆海堡',
      nameEn: 'Shipwreck Corsair Sea Fort',
      tier: 'stronghold',
      factionId: 'blacksail_corsair_syndicate',
      icon: 'icon_pack',
      spanX: 44.0,
      spanZ: 38.0,
      nominalHeightM: 25.5,
      auraCoreRadiusM: 52.0,
      auraOuterRadiusM: 162.0,
      loreZh: '潮蚀藤壶礁石海堡上嵌挂巨型锻铁船锚，两艘失事三桅巨舰船体凌空横架，前设吊桥铁索海瓮城、配重投石机与攻城床弩。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('blacksail_corsair_syndicate', 503);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'master_shipwreck_corsair_sea_fort_v18',
      spanX: 44.0,
      spanZ: 38.0,
      minY: -2.98,
      maxY: 25.8,
      voxelSize: STRONGHOLD_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 22.0,
          halfZ: 19.0,
          topY: 0.38,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 5,
        });

        stampVoxelDrySpikedMoat(b, -15.4, 13.8, 15.4, 17.6, 0.38, {
          depthM: 1.50,
          revetStoneFn: kit.primaryStoneFn,
          mudFn: kit.bedrockFn,
          stakeHex: 0x453529,
          boneTipHex: kit.boneHex,
          bridgeClearX0: -2.5,
          bridgeClearX1: 2.5,
        });
        stampVoxelChainDrawbridgeBarbican(b, 0, 0.38, 11.8, {
          facing: 'S',
          widthM: 10.8,
          depthM: 4.4,
          heightM: 8.2,
          drawbridgeLenM: 4.3,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          chainHex: kit.ironHex,
          eyeGlowHex: kit.flameHexA,
        });

        stampVoxelNavalIronAnchor(b, -12.6, 0.38, 13.2, kit.ironHex, 0x524032, 1.35);
        stampVoxelNavalIronAnchor(b, 12.6, 0.38, 13.2, kit.ironHex, 0x524032, 1.35);
        stampVoxelCatenaryChain(b, -12.6, 4.6, 13.6, -11.2, 8.2, 7.6, 0.9, 0.20, kit.ironHex);
        stampVoxelCatenaryChain(b, 12.6, 4.6, 13.6, 11.2, 9.2, 8.8, 0.9, 0.20, kit.ironHex);

        b.cyl(-10.8, -1.2, 0.38, 7.6, 9.6, 7.8, kit.primaryStoneFn, MAT_MATTE);
        b.crenellations(-16.4, -6.8, -5.2, 4.4, 7.6, 0.54, 0.54, kit.trimStoneFn);
        b.cyl(10.8, 1.0, 0.38, 8.6, 9.2, 7.5, kit.primaryStoneFn, MAT_MATTE);
        b.crenellations(5.2, -4.6, 16.4, 6.6, 8.6, 0.54, 0.54, kit.trimStoneFn);
        b.box(-5.6, 0.38, -9.2, 5.6, 6.8, 1.8, kit.trimStoneFn, MAT_MATTE);
        b.crenellations(-5.6, -9.2, 5.6, 1.8, 6.8, 0.54, 0.54, kit.primaryStoneFn);

        const stampFracturedGalleon = (gx, gy, gz, isStern) => {
          b.box(gx - 3.2, gy, gz - 8.4, gx + 3.2, gy + 1.4, gz + 8.4, kit.timberFn, MAT_MATTE);
          b.box(gx - 4.2, gy + 1.4, gz - 7.8, gx + 4.2, gy + 3.4, gz + 7.8, kit.timberFn, MAT_MATTE);
          b.box(gx - 4.6, gy + 3.4, gz - 7.2, gx + 4.6, gy + 4.8, gz + 7.2, kit.timberFn, MAT_MATTE);
          b.box(gx - 4.7, gy + 2.5, gz - 7.3, gx + 4.7, gy + 2.85, gz + 7.3, kit.ironHex, MAT_METAL);
          for (let cz = -4.2; cz <= 4.2; cz += 2.8) {
            b.box(gx - 5.6, gy + 3.1, gz + cz - 0.24, gx - 4.4, gy + 3.6, gz + cz + 0.24, kit.ironHex, MAT_METAL);
            b.box(gx + 4.4, gy + 3.1, gz + cz - 0.24, gx + 5.6, gy + 3.6, gz + cz + 0.24, kit.ironHex, MAT_METAL);
          }
          b.box(gx - 4.6, gy + 4.8, gz - 7.0, gx - 4.0, gy + 5.9, gz + 7.0, kit.timberFn, MAT_MATTE);
          b.box(gx + 4.0, gy + 4.8, gz - 7.0, gx + 4.6, gy + 5.9, gz + 7.0, kit.timberFn, MAT_MATTE);

          if (isStern) {
            b.box(gx - 4.2, gy + 4.8, gz - 7.2, gx + 4.2, gy + 8.2, gz - 1.8, kit.timberFn, MAT_MATTE);
            b.steppedGableRoof(gx - 4.4, gz - 7.4, gx + 4.4, gz - 1.6, gy + 8.2, 1.4, 'z', kit.sailFn, kit.timberFn);
            b.box(gx - 3.4, gy + 6.0, gz - 7.38, gx + 3.4, gy + 7.1, gz - 7.0, kit.flameHexA, MAT_EMISSIVE);
          } else {
            b.line(gx, gy + 4.8, gz + 6.6, gx, gy + 7.4, gz + 12.2, 0.30, kit.timberFn, MAT_MATTE);
            stampVoxelTorsionBallista(b, gx, gy + 4.8, gz + 4.8, {
              facing: 'S',
              scale: 0.88,
              timberFn: kit.timberFn,
              ironHex: kit.ironHex,
              bronzeHex: kit.accentMetalHex,
            });
          }

          b.cyl(gx, gz + 0.4, gy + 4.8, gy + 16.8, 0.44, 0.24, kit.timberFn, MAT_MATTE);
          b.box(gx - 1.1, gy + 13.6, gz - 0.7, gx + 1.1, gy + 14.3, gz + 1.5, kit.timberFn, MAT_MATTE);
          b.box(gx - 4.6, gy + 12.8, gz + 0.7, gx + 4.6, gy + 13.2, gz + 1.1, kit.timberFn, MAT_MATTE);
          for (let sy = 0; sy < 10; sy++) {
            const t = sy / 9;
            const bellyZ = Math.sin(t * Math.PI) * 0.85;
            const y0 = gy + 8.2 + sy * 0.46;
            b.box(gx - 4.1, y0, gz + 0.85 + bellyZ, gx + 4.1, y0 + 0.48, gz + 1.18 + bellyZ, kit.sailFn, MAT_MATTE);
          }
        };

        stampFracturedGalleon(-10.8, 7.6, -1.0, false);
        stampFracturedGalleon(10.8, 8.6, 1.0, true);

        b.stairs(-6.6, -1.6, 6.6, 1.6, 12.4, 13.4, 'x', kit.timberFn, MAT_MATTE);
        b.line(0, 12.8, 1.4, 0, 14.2, 10.6, 0.42, kit.timberFn, MAT_MATTE);
        b.line(0, 13.8, 10.4, 0, 6.6, 10.4, 0.14, kit.ironHex, MAT_METAL);
        b.stairs(-4.2, 9.6, -1.2, 2.2, 0.38, 6.8, 'z', kit.timberFn, MAT_MATTE);

        stampVoxelCounterweightTrebuchet(b, 0.0, 6.8, -4.6, {
          facing: 'S',
          scale: 0.82,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          stoneFn: kit.primaryStoneFn,
          ammoGlowHex: kit.flameHexA,
        });
        stampVoxelTrophyBannerArray(b, -15.6, 0.38, 10.2, {
          facing: 'S',
          count: 3,
          spacingM: 1.65,
          poleH: 5.4,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.ironHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });

        // V18 Crosslet Arrow Slits in East & West Reef Bastions
        stampVoxelCrossletArrowSlit(b, -10.8, 4.2, 6.4, { axis: 'z', wallHalfThick: 0.9, trimFn: kit.trimStoneFn, glowHex: kit.flameHexA });
        stampVoxelCrossletArrowSlit(b, 10.8, 4.8, 8.2, { axis: 'z', wallHalfThick: 0.9, trimFn: kit.trimStoneFn, glowHex: kit.flameHexA });

        // V18 saga_04: Blacksail Corsair Mimic-Bait Treasure Jetty extending into the Southeast reef shallows
        stampVoxelCorsairMimicBaitTreasureJetty(b, 15.8, 0.38, 9.6, {
          kit,
          facing: 'S',
          scale: 0.96,
        });
      },
    });

    walkableSurfaces.push(
      { minX: -14.8, maxX: -6.8, minZ: -8.0, maxZ: 6.0, y: 12.4, label: 'west_galleon_deck' },
      { minX: -6.6, maxX: 6.6, minZ: -1.6, maxZ: 1.6, y: 12.9, label: 'corsair_hanging_catwalk' },
      { minX: 6.8, maxX: 14.8, minZ: -6.0, maxZ: 8.0, y: 13.4, label: 'east_galleon_deck' }
    );

    addSwayingVoxelCrucibleOrCargo(root, animAnchors, {
      x: 0,
      y: 5.4,
      z: 10.4,
      variant: 'loot_crate',
      phase: 1.1,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 13.0,
      z: 1.5,
      bowlMatKey: 'rusted_black_iron',
      flameMatKey: 'corsair_beacon_flame',
      lightColorHex: '#ffaa3b',
      intensity: 2.1,
      distanceM: 13.0,
      scale: 1.1,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -4.8,
      y: 0.38,
      z: 14.4,
      bowlMatKey: 'rusted_black_iron',
      flameMatKey: 'corsair_beacon_flame',
      lightColorHex: '#ffaa3b',
      intensity: 1.8,
      distanceM: 11.0,
      scale: 1.0,
      enableLight: enableLights,
    });
  }
}

/* ============================================================================
 * 6. NINETEEN FRONTIER OUTPOST, SIEGE & ROADBLOCK ARCHETYPES (0.16m~0.18m VOXELS)
 * ========================================================================== */

export class HighwayRaiderambushBarricade extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'highway_raider_ambush_barricade',
      className: 'HighwayRaiderambushBarricade',
      nameZh: '野路劫匪拒马木刺伏击哨卡',
      nameEn: 'Highway Raider Ambush Barricade',
      tier: 'roadblock',
      factionId: 'blacksail_corsair_syndicate',
      secondaryFactionIds: ['redfang_orc_horde'],
      icon: 'icon_sword',
      spanX: 16.0,
      spanZ: 14.0,
      nominalHeightM: 11.5,
      auraCoreRadiusM: 18.0,
      auraOuterRadiusM: 58.0,
      auraPeakWeight: 0.62,
      allowRoadPassThrough: true,
      loreZh: '在狭窄商道两侧交错布设削尖拒马鹿砦与倾覆货车掩体，枯木哨台架设扭力弩机俯控商道。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('blacksail_corsair_syndicate', 601);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_highway_raider_ambush_barricade_v17',
      spanX: 16.0,
      spanZ: 14.0,
      minY: -2.98,
      maxY: 11.8,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 8.0,
          halfZ: 7.0,
          topY: 0.24,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
          roadCorridorHalfWidth: 2.55,
        });

        for (const side of [-1, 1]) {
          const cx = side * 4.8;
          b.box(cx - 0.20, 1.05, -2.4, cx + 0.20, 1.38, 2.4, kit.timberFn, MAT_MATTE);
          for (let sz = -1.8; sz <= 1.8; sz += 0.9) {
            b.box(cx - 0.24, 1.02, sz - 0.18, cx + 0.24, 1.42, sz + 0.18, kit.ironHex, MAT_METAL);
            b.line(cx - 1.1, 0.24, sz, cx + 1.1, 2.55, sz, 0.15, kit.timberFn, MAT_MATTE);
            b.line(cx + 1.1, 0.24, sz, cx - 1.1, 2.55, sz, 0.15, kit.timberFn, MAT_MATTE);
          }
        }

        b.box(3.4, 0.24, 2.0, 6.6, 1.85, 4.4, kit.timberFn, MAT_MATTE);
        b.cyl(3.8, 4.55, 0.65, 2.05, 0.72, 0.72, kit.ironHex, MAT_METAL);

        b.cyl(-4.9, -2.4, 0.24, 7.5, 0.82, 0.52, kit.timberFn, MAT_MATTE);
        b.line(-4.9, 5.4, -2.4, -3.4, 7.5, -1.2, 0.26, kit.timberFn, MAT_MATTE);
        b.line(-4.9, 5.4, -2.4, -6.4, 7.5, -3.6, 0.26, kit.timberFn, MAT_MATTE);
        b.box(-6.7, 7.3, -4.2, -3.1, 7.66, -0.6, kit.timberFn, MAT_MATTE);
        b.crenellations(-6.7, -4.2, -3.1, -0.6, 7.66, 0.65, 0.36, kit.timberFn);
        b.steppedPyramidalSpire(-4.9, -2.4, 9.4, 2.0, 2.1, kit.sailFn, MAT_MATTE, false);
        b.ladder(-4.9, -4.3, 0.24, 7.5, 'N', false);

        stampVoxelTorsionBallista(b, -4.9, 7.66, -1.8, {
          facing: 'E',
          scale: 0.78,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
        });
      },
    });

    walkableSurfaces.push({ minX: -6.6, maxX: -3.1, minZ: -4.1, maxZ: -0.7, y: 7.66, label: 'treetop_ambush_nest' });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -3.3,
      y: 0.24,
      z: 2.6,
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff8e2b',
      intensity: 1.75,
      distanceM: 9.5,
      scale: 0.9,
      enableLight: enableLights,
    });
  }
}

export const HighwayRaiderAmbushBarricade = HighwayRaiderambushBarricade;

export class GoblinWolfPenWatchtower extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'goblin_wolf_pen_watchtower',
      className: 'GoblinWolfPenWatchtower',
      nameZh: '地精座狼兽栏与歪斜哨塔',
      nameEn: 'Goblin Wolf-Pen & Rickety Watchtower',
      tier: 'outpost',
      factionId: 'redfang_orc_horde',
      icon: 'icon_sword',
      spanX: 18.0,
      spanZ: 16.0,
      nominalHeightM: 14.2,
      auraCoreRadiusM: 22.0,
      auraOuterRadiusM: 72.0,
      auraPeakWeight: 0.72,
      loreZh: '冷锻铁箍绑扎的烟熏木高脚瞭望哨塔配备扭力床弩，毗邻座狼尖桩兽栏与战利品旗阵。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('redfang_orc_horde', 701);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_goblin_wolf_pen_watchtower_v17',
      spanX: 18.0,
      spanZ: 16.0,
      minY: -2.98,
      maxY: 14.6,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 9.0,
          halfZ: 8.0,
          topY: 0.28,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
        });

        const tx = 4.2;
        const tz = -2.2;
        for (const lx of [-1.8, 1.8]) {
          for (const lz of [-1.8, 1.8]) {
            b.box(tx + lx - 0.32, 0.28, tz + lz - 0.32, tx + lx + 0.32, 10.5, tz + lz + 0.32, kit.timberFn, MAT_MATTE);
            b.box(tx + lx - 0.38, 5.2, tz + lz - 0.38, tx + lx + 0.38, 5.55, tz + lz + 0.38, kit.accentMetalHex, MAT_METAL);
          }
        }
        b.line(tx - 1.8, 1.2, tz + 1.8, tx + 1.8, 5.2, tz + 1.8, 0.18, kit.timberFn, MAT_MATTE);
        b.line(tx + 1.8, 5.2, tz - 1.8, tx - 1.8, 9.8, tz - 1.8, 0.18, kit.timberFn, MAT_MATTE);
        b.box(tx - 2.5, 10.2, tz - 2.5, tx + 2.5, 10.6, tz + 2.5, kit.timberFn, MAT_MATTE);
        b.crenellations(tx - 2.5, tz - 2.5, tx + 2.5, tz + 2.5, 10.6, 0.65, 0.42, kit.timberFn);
        b.steppedPyramidalSpire(tx, tz, 12.3, 2.1, 2.7, kit.hideFn, MAT_MATTE, false);
        b.ladder(tx, tz + 2.6, 0.28, 10.6, 'S', false);

        stampVoxelTorsionBallista(b, tx, 10.6, tz + 0.3, {
          facing: 'S',
          scale: 0.80,
          timberFn: kit.timberFn,
          ironHex: kit.accentMetalHex,
        });

        const px = -3.4;
        const pz = 0.8;
        for (let x = -7.2; x <= 0.4; x += 1.05) {
          b.cyl(x, pz - 4.6, 0.28, 2.6, 0.22, 0.18, kit.timberFn, MAT_MATTE);
          if (Math.abs(x - px) > 1.2) {
            b.cyl(x, pz + 4.6, 0.28, 2.6, 0.22, 0.18, kit.timberFn, MAT_MATTE);
          }
        }
        for (let z = pz - 4.4; z <= pz + 4.4; z += 1.05) {
          b.cyl(-7.2, z, 0.28, 2.6, 0.22, 0.18, kit.timberFn, MAT_MATTE);
          b.cyl(0.4, z, 0.28, 2.6, 0.22, 0.18, kit.timberFn, MAT_MATTE);
        }
        b.box(-7.3, 1.65, pz - 4.7, 0.5, 1.90, pz - 4.5, kit.accentMetalHex, MAT_METAL);
        b.steppedGableRoof(-6.9, pz - 4.4, -2.4, pz - 1.2, 2.3, 1.1, 'x', kit.hideFn, kit.timberFn);
        b.box(px - 0.8, 0.28, pz + 0.6, px + 1.8, 0.92, pz + 1.8, kit.timberFn, MAT_MATTE);
        b.line(px - 0.3, 1.05, pz + 1.0, px + 1.4, 1.25, pz + 1.4, 0.20, kit.boneHex, MAT_MATTE);

        stampVoxelTrophyBannerArray(b, 4.2, 0.28, 5.2, {
          facing: 'S',
          count: 2,
          spacingM: 1.65,
          poleH: 4.8,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.accentMetalHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });
      },
    });

    walkableSurfaces.push({ minX: 1.9, maxX: 6.5, minZ: -4.5, maxZ: 0.1, y: 10.6, label: 'goblin_tower_deck' });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 1.8,
      y: 0.28,
      z: 1.8,
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff8424',
      intensity: 1.85,
      distanceM: 10.5,
      scale: 0.95,
      enableLight: enableLights,
    });
  }
}

export class AbyssalChainCorruptionPylon extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'abyssal_chain_corruption_pylon',
      className: 'AbyssalChainCorruptionPylon',
      nameZh: '深渊锁链裂地腐化图腾柱群',
      nameEn: 'Abyssal Chain Corruption Pylon',
      tier: 'outpost',
      factionId: 'cinder_crown_cult',
      icon: 'icon_fireball',
      spanX: 20.0,
      spanZ: 20.0,
      nominalHeightM: 16.2,
      auraCoreRadiusM: 32.0,
      auraOuterRadiusM: 96.0,
      auraPeakWeight: 0.88,
      loreZh: '四座镶嵌暗金与熔岩脉的灰黑玄武岩阶梯方尖巨柱以黑铁巨链锁死悬空深渊晶核。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors } = ctx;
    const kit = buildFactionStoneKit('cinder_crown_cult', 809);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_abyssal_chain_corruption_pylon_v18',
      spanX: 20.0,
      spanZ: 20.0,
      minY: -2.98,
      maxY: 16.4,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 10.0,
          halfZ: 10.0,
          topY: 0.34,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          octagonal: true,
        });

        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI;
          const dx = Math.cos(ang) * 7.4;
          const dz = Math.sin(ang) * 7.4;
          b.line(-dx, 0.32, -dz, dx, 0.32, dz, 0.24, kit.flameHexA, MAT_EMISSIVE);
        }
        stampVoxelHexagramMonsterStampedeSummonDais(b, 0, 0.34, 0, {
          kit,
          radiusM: 3.5,
          runeGlowHex: kit.flameHexA,
        });

        const r = 5.4;
        for (let i = 0; i < 4; i++) {
          const ang = Math.PI * 0.25 + i * Math.PI * 0.5;
          const px = Math.cos(ang) * r;
          const pz = Math.sin(ang) * r;
          b.box(px - 1.15, 0.34, pz - 1.15, px + 1.15, 11.6, pz + 1.15, kit.primaryStoneFn, MAT_MATTE);
          b.box(px - 1.30, 5.6, pz - 1.30, px + 1.30, 6.0, pz + 1.30, kit.accentMetalHex, MAT_METAL);
          b.box(px - 1.30, 11.2, pz - 1.30, px + 1.30, 11.6, pz + 1.30, kit.accentMetalHex, MAT_METAL);
          b.steppedPyramidalSpire(px, pz, 11.6, 3.4, 1.18, kit.trimStoneFn, MAT_MATTE, false);
          b.box(px - 0.22, 2.2, pz - 1.22, px + 0.22, 9.8, pz + 1.22, kit.flameHexA, MAT_EMISSIVE);
          stampVoxelCatenaryChain(b, px * 0.92, 10.8, pz * 0.92, 0, 8.4, 0, 0.45, 0.18, kit.ironHex);
        }
      },
    });

    const core = addVoxelRuneCrystalNode(root, {
      x: 0,
      y: 8.4,
      z: 0,
      radius: 1.55,
      scaleY: 1.95,
      matKey: 'blood_ember_glow',
      ry: 0.2,
      name: 'abyssal_corruption_core',
    });
    animAnchors.push({ kind: 'crystal_spin', target: core, baseY: 8.4, phase: 0.0 });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 0.88,
      z: 0,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff3314',
      intensity: 2.4,
      distanceM: 13.5,
      scale: 1.15,
      enableLight: enableLights,
    });
  }
}

export class PlagueCauldronAltarRuins extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'plague_cauldron_altar_ruins',
      className: 'PlagueCauldronAltarRuins',
      nameZh: '亡灵瘟疫铜釜炼尸废墟',
      nameEn: 'Plague Cauldron Altar Ruins',
      tier: 'outpost',
      factionId: 'sunken_bell_scourge',
      icon: 'icon_eye',
      spanX: 16.0,
      spanZ: 16.0,
      nominalHeightM: 12.0,
      auraCoreRadiusM: 24.0,
      auraOuterRadiusM: 76.0,
      auraPeakWeight: 0.80,
      loreZh: '惨白风化哥特残柱与飞扶壁地基中央架设沸腾惨绿尸毒的巨型铜绿青铜瘟疫釜。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors } = ctx;
    const kit = buildFactionStoneKit('sunken_bell_scourge', 907);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_plague_cauldron_altar_ruins_v17',
      spanX: 16.0,
      spanZ: 16.0,
      minY: -2.98,
      maxY: 12.2,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 8.0,
          halfZ: 8.0,
          topY: 0.30,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
        });

        b.cyl(0, 0, 0.30, 1.15, 5.2, 4.6, kit.trimStoneFn, MAT_MATTE);
        for (const [cx, cz, ch] of [[-4.4, -4.2, 6.2], [4.4, -4.2, 4.1], [-4.5, 4.0, 3.6]]) {
          b.box(cx - 0.65, 0.30, cz - 0.65, cx + 0.65, 0.30 + ch, cz + 0.65, kit.trimStoneFn, MAT_MATTE);
        }
        stampVoxelGothicFlyingButtress(b, -4.4, 0.30, -4.2, -1, {
          reachM: 2.6,
          pierH: 4.4,
          wallAttachY: 5.6,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
        });

        for (let i = 0; i < 3; i++) {
          const ang = (i / 3) * Math.PI * 2;
          b.line(Math.cos(ang) * 1.9, 1.15, Math.sin(ang) * 1.9, Math.cos(ang) * 1.1, 3.1, Math.sin(ang) * 1.1, 0.22, kit.ironHex, MAT_METAL);
        }
        b.cyl(0, 0, 1.85, 4.05, 1.55, 2.35, kit.accentMetalHex, MAT_METAL);
        b.cyl(0, 0, 3.85, 4.18, 2.12, 2.12, kit.flameHexA, MAT_EMISSIVE);

        b.line(4.6, 0.30, 1.8, 4.2, 7.6, 1.5, 0.38, kit.timberFn, MAT_MATTE);
        b.line(2.6, 6.6, 1.4, 5.8, 7.0, 1.8, 0.16, kit.timberFn, MAT_MATTE);
        b.line(3.6, 5.2, 2.2, 5.8, 5.5, 1.6, 0.15, kit.timberFn, MAT_MATTE);

        stampVoxelTrophyBannerArray(b, 0.0, 0.30, -6.2, {
          facing: 'S',
          count: 2,
          spacingM: 1.8,
          poleH: 5.2,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.accentMetalHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });
      },
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 1.15,
      z: 0,
      bowlMatKey: 'corroded_bronze',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#38f09a',
      intensity: 2.2,
      distanceM: 12.0,
      scale: 1.05,
      enableLight: enableLights,
    });
  }
}

export class SiegeTrebuchetEncampment extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'siege_trebuchet_encampment',
      className: 'SiegeTrebuchetEncampment',
      nameZh: '重型配重投石机与破城槌攻城阵地',
      nameEn: 'Siege Trebuchet & Battering-Ram Encampment',
      tier: 'outpost',
      factionId: 'redfang_orc_horde',
      icon: 'icon_sword',
      spanX: 20.0,
      spanZ: 18.0,
      nominalHeightM: 14.5,
      auraCoreRadiusM: 22.0,
      auraOuterRadiusM: 72.0,
      auraPeakWeight: 0.74,
      loreZh: '前线高筑尖桩干壕与厚木护盾掩体，并列部署配重巨型投石机、扭力攻城床弩与铁羊头轮式破城槌。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors } = ctx;
    const kit = buildFactionStoneKit('redfang_orc_horde', 1009);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_siege_trebuchet_encampment_v17',
      spanX: 20.0,
      spanZ: 18.0,
      minY: -2.98,
      maxY: 14.8,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 10.0,
          halfZ: 9.0,
          topY: 0.30,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
        });

        stampVoxelCounterweightTrebuchet(b, -4.0, 0.30, -0.4, {
          facing: 'S',
          scale: 1.0,
          timberFn: kit.timberFn,
          ironHex: kit.accentMetalHex,
          stoneFn: kit.primaryStoneFn,
          ammoGlowHex: kit.flameHexA,
        });

        const rx = 4.6;
        const rz = -0.2;
        b.box(rx - 2.1, 1.0, rz - 3.6, rx + 2.1, 3.8, rz + 3.6, kit.timberFn, MAT_MATTE);
        b.carve(rx - 1.6, 1.0, rz - 3.8, rx + 1.6, 3.4, rz + 3.8);
        b.steppedGableRoof(rx - 2.3, rz - 3.8, rx + 2.3, rz + 3.8, 3.8, 1.8, 'z', kit.hideFn, kit.timberFn);
        b.line(rx, 2.1, rz - 3.4, rx, 2.1, rz + 4.8, 0.38, kit.timberFn, MAT_MATTE);
        b.box(rx - 0.56, 1.65, rz + 4.2, rx + 0.56, 2.65, rz + 5.3, kit.accentMetalHex, MAT_METAL);
        for (const wx of [-2.2, 2.2]) {
          for (const wz of [-2.4, 2.4]) {
            b.cyl(rx + wx, rz + wz, 0.30, 1.55, 0.65, 0.65, kit.accentMetalHex, MAT_METAL);
          }
        }

        stampVoxelTorsionBallista(b, 0.4, 0.30, 4.8, {
          facing: 'S',
          scale: 0.90,
          timberFn: kit.timberFn,
          ironHex: kit.accentMetalHex,
        });
        for (const mx of [-6.4, 6.4]) {
          b.box(mx - 1.6, 0.30, 6.4, mx + 1.6, 2.8, 6.85, kit.timberFn, MAT_MATTE);
          b.box(mx - 1.65, 1.45, 6.36, mx + 1.65, 1.75, 6.90, kit.accentMetalHex, MAT_METAL);
        }
        stampVoxelTrophyBannerArray(b, 4.6, 0.30, -6.4, {
          facing: 'S',
          count: 3,
          spacingM: 1.65,
          poleH: 5.4,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.accentMetalHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });
      },
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -0.8,
      y: 0.30,
      z: 6.2,
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff8020',
      intensity: 2.0,
      distanceM: 11.5,
      scale: 1.0,
      enableLight: enableLights,
    });
  }
}

export class CursedGallowsCrossroads extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'cursed_gallows_crossroads',
      className: 'CursedGallowsCrossroads',
      nameZh: '荒野十字路枯树石龛与警示旗台',
      nameEn: 'Cursed Gallows & Warning-Banner Crossroads',
      tier: 'roadblock',
      factionId: 'sunken_bell_scourge',
      secondaryFactionIds: ['blacksail_corsair_syndicate'],
      icon: 'icon_eye',
      spanX: 14.0,
      spanZ: 14.0,
      nominalHeightM: 10.5,
      auraCoreRadiusM: 16.0,
      auraOuterRadiusM: 54.0,
      auraPeakWeight: 0.65,
      allowRoadPassThrough: true,
      loreZh: '古道交汇处矗立惨白风化墓石哥特神龛与滴水兽檐角，对侧绞架悬吊锻铁囚笼与警示战旗。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors } = ctx;
    const kit = buildFactionStoneKit('sunken_bell_scourge', 1103);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_cursed_gallows_crossroads_v17',
      spanX: 14.0,
      spanZ: 14.0,
      minY: -2.98,
      maxY: 10.8,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 7.0,
          halfZ: 7.0,
          topY: 0.22,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 2,
          roadCorridorHalfWidth: 2.55,
        });

        b.box(-5.6, 0.22, -4.8, -2.9, 4.0, -2.0, kit.trimStoneFn, MAT_MATTE);
        b.steppedPyramidalSpire(-4.25, -3.4, 4.0, 2.2, 1.45, kit.primaryStoneFn, MAT_MATTE, false);
        b.box(-4.85, 1.1, -2.18, -3.65, 2.8, -1.92, kit.flameHexA, MAT_EMISSIVE);
        stampVoxelGargoyleCornice(b, -4.25, 3.8, -2.0, {
          facing: 'S',
          scale: 0.78,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          eyeGlowHex: kit.flameHexA,
        });

        b.box(4.8, 0.22, -3.2, 5.45, 7.6, -2.55, kit.timberFn, MAT_MATTE);
        b.box(2.9, 7.1, -3.15, 5.5, 7.6, -2.60, kit.timberFn, MAT_MATTE);
        b.line(5.0, 5.4, -2.88, 3.6, 7.2, -2.88, 0.18, kit.ironHex, MAT_METAL);

        stampVoxelTrophyBannerArray(b, 4.4, 0.22, 3.4, {
          facing: 'W',
          count: 2,
          spacingM: 1.6,
          poleH: 5.4,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.accentMetalHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });
      },
    });

    addHangingIronGibbetCage(root, animAnchors, {
      anchorX: 3.2,
      anchorY: 7.1,
      anchorZ: -2.88,
      chainLen: 1.8,
      cageScale: 0.85,
      glowMatKey: 'necrotic_soul_flame',
      phase: 2.1,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -4.2,
      y: 0.22,
      z: -1.1,
      bowlMatKey: 'corroded_bronze',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#3ef09e',
      intensity: 1.7,
      distanceM: 9.0,
      scale: 0.88,
      enableLight: enableLights,
    });
  }
}

export class VolcanicSlaveMineDerrick extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'volcanic_slave_mine_derrick',
      className: 'VolcanicSlaveMineDerrick',
      nameZh: '火山黑曜魔晶苦役矿井绞盘架',
      nameEn: 'Volcanic Obsidian-Crystal Mine Derrick',
      tier: 'outpost',
      factionId: 'cinder_crown_cult',
      icon: 'icon_anvil',
      spanX: 19.0,
      spanZ: 17.0,
      nominalHeightM: 15.2,
      auraCoreRadiusM: 24.0,
      auraOuterRadiusM: 76.0,
      auraPeakWeight: 0.78,
      loreZh: '灰黑玄武岩与暗金镶边竖井上方高耸铁箍绞盘井架，铁链悬吊苦役矿笼，井旁设扭力守卫床弩与运矿铁轨。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors } = ctx;
    const kit = buildFactionStoneKit('cinder_crown_cult', 1201);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_volcanic_slave_mine_derrick_v17',
      spanX: 19.0,
      spanZ: 17.0,
      minY: -2.98,
      maxY: 15.4,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 9.5,
          halfZ: 8.5,
          topY: 0.30,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
        });

        b.cyl(-1.4, -0.8, 0.30, 1.75, 4.6, 4.1, kit.primaryStoneFn, MAT_MATTE);
        b.cyl(-1.4, -0.8, 1.55, 1.80, 4.2, 4.2, kit.accentMetalHex, MAT_METAL);
        b.cyl(-1.4, -0.8, 0.65, 1.15, 2.9, 2.9, kit.flameHexA, MAT_EMISSIVE);

        for (const sx of [-2.8, 2.8]) {
          b.line(-1.4 + sx, 1.5, -3.4, -1.4 + sx * 0.72, 13.4, -0.8, 0.30, kit.timberFn, MAT_MATTE);
          b.line(-1.4 + sx, 1.5, 1.8, -1.4 + sx * 0.72, 13.4, -0.8, 0.30, kit.timberFn, MAT_MATTE);
        }
        b.box(-4.2, 13.0, -2.4, 1.4, 13.7, 0.8, kit.ironHex, MAT_METAL);
        b.box(-3.4, 11.8, -1.4, 0.6, 12.8, -0.2, kit.accentMetalHex, MAT_METAL);
        b.line(-1.4, 12.0, -0.8, -1.4, 6.6, -0.8, 0.16, kit.ironHex, MAT_METAL);

        b.box(0.4, 0.30, 3.0, 7.8, 0.48, 3.24, kit.ironHex, MAT_METAL);
        b.box(0.4, 0.30, 4.2, 7.8, 0.48, 4.44, kit.ironHex, MAT_METAL);
        b.box(4.0, 0.50, 2.85, 6.4, 1.85, 4.60, kit.ironHex, MAT_METAL);
        b.box(4.3, 1.65, 3.15, 6.1, 2.15, 4.30, kit.flameHexA, MAT_EMISSIVE);

        stampVoxelTorsionBallista(b, 5.6, 0.30, -3.8, {
          facing: 'S',
          scale: 0.88,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          bronzeHex: kit.accentMetalHex,
        });
      },
    });

    addSwayingVoxelCrucibleOrCargo(root, animAnchors, {
      x: -1.4,
      y: 5.2,
      z: -0.8,
      variant: 'mine_cage',
      phase: 0.8,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -1.4,
      y: 1.8,
      z: 3.4,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff3c1a',
      intensity: 2.1,
      distanceM: 12.0,
      scale: 1.0,
      enableLight: enableLights,
    });
  }
}

export class FrostTotemBlizzardShrine extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'frost_totem_blizzard_shrine',
      className: 'FrostTotemBlizzardShrine',
      nameZh: '霜骸冰晶巨角唤雪祭坛',
      nameEn: 'Frost-Totem Blizzard Shrine',
      tier: 'outpost',
      factionId: 'frostbone_giant_clan',
      icon: 'icon_shield',
      spanX: 17.0,
      spanZ: 17.0,
      nominalHeightM: 14.5,
      auraCoreRadiusM: 28.0,
      auraOuterRadiusM: 88.0,
      auraPeakWeight: 0.85,
      loreZh: '霜裂青灰花岗岩八角祭坛环列四根苍白巨兽弯角与阶梯寒冰尖碑，中央高悬旋转极冰棱晶。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors } = ctx;
    const kit = buildFactionStoneKit('frostbone_giant_clan', 1301);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_frost_totem_blizzard_shrine_v17',
      spanX: 17.0,
      spanZ: 17.0,
      minY: -2.98,
      maxY: 14.6,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 8.5,
          halfZ: 8.5,
          topY: 0.34,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          octagonal: true,
        });

        b.cyl(0, 0, 0.34, 1.55, 5.2, 4.5, kit.trimStoneFn, MAT_MATTE);
        b.cyl(0, 0, 1.55, 2.35, 3.3, 2.9, kit.iceFn, MAT_MATTE);
        b.cyl(0, 0, 2.35, 8.2, 1.05, 0.78, kit.primaryStoneFn, MAT_MATTE);

        for (let i = 0; i < 4; i++) {
          const ang = i * Math.PI * 0.5 + Math.PI * 0.25;
          const hx = Math.cos(ang);
          const hz = Math.sin(ang);
          b.line(hx * 5.6, 0.34, hz * 5.6, hx * 5.0, 6.4, hz * 5.0, 0.48, kit.boneHex, MAT_MATTE);
          b.line(hx * 5.0, 6.4, hz * 5.0, hx * 2.0, 11.6, hz * 2.0, 0.34, kit.ivoryHex, MAT_MATTE);
          b.steppedPyramidalSpire(hx * 6.0, hz * 6.0, 0.34, 4.4, 0.85, kit.iceFn, MAT_MATTE, false);
        }

        stampVoxelTrophyBannerArray(b, 0.0, 0.34, -6.2, {
          facing: 'S',
          count: 2,
          spacingM: 1.8,
          poleH: 5.0,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.ironHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });
      },
    });

    const prism = addVoxelRuneCrystalNode(root, {
      x: 0,
      y: 10.6,
      z: 0,
      radius: 1.30,
      scaleY: 2.0,
      matKey: 'frost_rune_crystal',
      ry: 0.5,
      name: 'blizzard_heart_prism',
    });
    animAnchors.push({ kind: 'crystal_spin', target: prism, baseY: 10.6, phase: 1.5 });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 2.35,
      z: 2.2,
      bowlMatKey: 'glacial_permafrost_rock',
      flameMatKey: 'frost_rune_crystal',
      lightColorHex: '#68c0ff',
      intensity: 2.25,
      distanceM: 12.5,
      scale: 1.1,
      enableLight: enableLights,
    });
  }
}

export class SmugglerCliffsideBeaconCave extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'smuggler_cliffside_beacon_cave',
      className: 'SmugglerCliffsideBeaconCave',
      nameZh: '海崖诱船假灯塔与走私藏宝窟',
      nameEn: 'Smuggler Cliffside False-Beacon Cave',
      tier: 'outpost',
      factionId: 'blacksail_corsair_syndicate',
      icon: 'icon_pack',
      spanX: 20.0,
      spanZ: 18.0,
      nominalHeightM: 15.5,
      auraCoreRadiusM: 22.0,
      auraOuterRadiusM: 72.0,
      auraPeakWeight: 0.74,
      loreZh: '潮蚀藤壶礁石海蚀洞外悬挑船木栈道并架设鱼叉床弩与锻铁船锚，崖顶砌筑诱船假灯塔巨型铁笼火盆。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('blacksail_corsair_syndicate', 1409);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_smuggler_cliffside_beacon_cave_v17',
      spanX: 20.0,
      spanZ: 18.0,
      minY: -2.98,
      maxY: 15.6,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 10.0,
          halfZ: 9.0,
          topY: 0.30,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
        });

        b.box(-8.4, 0.30, -7.2, 5.2, 7.4, -0.2, kit.primaryStoneFn, MAT_MATTE);
        b.carve(-4.8, 0.30, -5.6, 1.6, 4.8, 0.2);
        stampVoxelPointedArchPortcullis(b, -1.6, 0.30, -0.4, {
          facing: 'S',
          clearWidthM: 4.8,
          archHeightM: 4.8,
          wallThickM: 1.2,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          ironHex: kit.ironHex,
          raisedRatio: 0.55,
        });
        b.barrel(-3.8, 0.30, 1.8);
        b.barrel(-2.7, 0.30, 2.1);

        b.box(-6.6, 3.62, 2.2, 7.6, 3.98, 5.4, kit.timberFn, MAT_MATTE);
        for (let px = -5.6; px <= 6.4; px += 3.0) {
          b.box(px - 0.24, 0.30, 4.8, px + 0.24, 3.65, 5.28, kit.timberFn, MAT_MATTE);
        }
        b.stairs(-7.8, 5.4, -6.2, 2.4, 0.30, 3.98, 'z', kit.timberFn, MAT_MATTE);
        stampVoxelNavalIronAnchor(b, -7.4, 0.30, 6.2, kit.ironHex, 0x524032, 1.0);
        stampVoxelTorsionBallista(b, 2.4, 3.98, 3.8, {
          facing: 'S',
          scale: 0.84,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
        });

        b.cyl(5.8, -2.0, 0.30, 9.2, 2.35, 1.55, kit.trimStoneFn, MAT_MATTE);
        b.crenellations(3.9, -3.9, 7.7, -0.1, 9.2, 0.45, 0.42, kit.primaryStoneFn);
      },
    });

    walkableSurfaces.push({ minX: -6.5, maxX: 7.5, minZ: 2.3, maxZ: 5.3, y: 3.98, label: 'smuggler_cliff_catwalk' });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 5.8,
      y: 9.4,
      z: -2.0,
      bowlMatKey: 'rusted_black_iron',
      flameMatKey: 'corsair_beacon_flame',
      lightColorHex: '#ffad3c',
      intensity: 2.3,
      distanceM: 13.8,
      scale: 1.3,
      enableLight: enableLights,
    });
  }
}

export class BonePileWyvernRoost extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'bone_pile_wyvern_roost',
      className: 'BonePileWyvernRoost',
      nameZh: '悬崖巨兽白骨飞龙巢穴台',
      nameEn: 'Bone-Pile Wyvern Cliff Roost',
      tier: 'outpost',
      factionId: 'frostbone_giant_clan',
      secondaryFactionIds: ['redfang_orc_horde'],
      icon: 'icon_shield',
      spanX: 18.0,
      spanZ: 18.0,
      nominalHeightM: 12.2,
      auraCoreRadiusM: 22.0,
      auraOuterRadiusM: 70.0,
      auraPeakWeight: 0.72,
      loreZh: '霜裂青灰花岗岩高岩台地上由焦木与巨兽白骨盘结而成的双足飞龙巨巢，巢边钉入驯龙黑铁系桩。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('frostbone_giant_clan', 1511);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_bone_pile_wyvern_roost_v17',
      spanX: 18.0,
      spanZ: 18.0,
      minY: -2.98,
      maxY: 12.4,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 9.0,
          halfZ: 9.0,
          topY: 0.32,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          octagonal: true,
        });

        b.cyl(0, 0, 0.32, 4.10, 6.8, 5.4, kit.primaryStoneFn, MAT_MATTE);
        b.stairs(-1.8, 7.2, 1.8, 4.8, 0.32, 4.10, 'z', kit.trimStoneFn, MAT_MATTE);

        const spokes = 14;
        for (let i = 0; i < spokes; i++) {
          const a0 = (i / spokes) * Math.PI * 2;
          const a1 = a0 + 0.75;
          const r0 = 3.2;
          const r1 = 4.6;
          b.line(
            Math.cos(a0) * r0,
            4.15,
            Math.sin(a0) * r0,
            Math.cos(a1) * r1,
            4.95 + (i % 3) * 0.22,
            Math.sin(a1) * r1,
            0.24,
            i % 2 === 0 ? kit.boneHex : kit.timberFn,
            MAT_MATTE
          );
        }
        b.ellipsoid(-0.7, 4.65, -0.4, 0.55, 0.78, 0.55, kit.ivoryHex, MAT_MATTE);
        b.ellipsoid(0.6, 4.60, 0.5, 0.50, 0.72, 0.50, kit.ivoryHex, MAT_MATTE);
        b.box(2.0, 4.10, -2.0, 3.3, 5.15, -0.9, kit.boneHex, MAT_MATTE);

        b.cyl(-4.1, 2.2, 4.10, 6.3, 0.42, 0.34, kit.ironHex, MAT_METAL);
        stampVoxelCatenaryChain(b, -4.1, 5.9, 2.2, -1.8, 4.3, 1.2, 0.42, 0.16, kit.ironHex);
        stampVoxelTrophyBannerArray(b, 0.0, 0.32, -6.6, {
          facing: 'S',
          count: 2,
          spacingM: 1.8,
          poleH: 5.2,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.ironHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });
      },
    });

    walkableSurfaces.push({ minX: -4.2, maxX: 4.2, minZ: -4.2, maxZ: 4.2, y: 4.1, label: 'wyvern_roost_platform' });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 4.1,
      y: 4.1,
      z: 2.2,
      bowlMatKey: 'rusted_black_iron',
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff8a2b',
      intensity: 1.85,
      distanceM: 10.5,
      scale: 0.95,
      enableLight: enableLights,
    });
  }
}

export class DarkInquisitorPrisonTower extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'dark_inquisitor_prison_tower',
      className: 'DarkInquisitorPrisonTower',
      nameZh: '黑石铁处女悬笼审讯囚塔',
      nameEn: 'Dark Inquisitor Iron-Cage Prison Tower',
      tier: 'outpost',
      factionId: 'cinder_crown_cult',
      secondaryFactionIds: ['sunken_bell_scourge'],
      icon: 'icon_eye',
      spanX: 15.0,
      spanZ: 15.0,
      nominalHeightM: 19.8,
      auraCoreRadiusM: 22.0,
      auraOuterRadiusM: 70.0,
      auraPeakWeight: 0.78,
      loreZh: '灰黑玄武岩八角哥特审讯囚塔，设尖拱铁闸门、滴水兽檐角与阶梯石尖顶，挑梁铁链悬吊尖刺囚笼。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors } = ctx;
    const kit = buildFactionStoneKit('cinder_crown_cult', 1607);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_dark_inquisitor_prison_tower_v17',
      spanX: 15.0,
      spanZ: 15.0,
      minY: -2.98,
      maxY: 20.0,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 7.5,
          halfZ: 7.5,
          topY: 0.32,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          octagonal: true,
        });

        b.cyl(0, 0, 0.32, 13.8, 4.4, 3.4, kit.primaryStoneFn, MAT_MATTE);
        b.cyl(0, 0, 13.8, 15.3, 3.5, 4.0, kit.trimStoneFn, MAT_MATTE);
        b.crenellations(-3.6, -3.6, 3.6, 3.6, 15.3, 0.45, 0.45, kit.trimStoneFn);
        b.steppedPyramidalSpire(0, 0, 15.3, 4.3, 3.1, kit.primaryStoneFn, MAT_MATTE, true);

        stampVoxelPointedArchPortcullis(b, 0, 0.32, 3.9, {
          facing: 'S',
          clearWidthM: 2.2,
          archHeightM: 3.6,
          wallThickM: 1.2,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          ironHex: kit.ironHex,
          raisedRatio: 0.35,
        });

        for (let i = 0; i < 4; i++) {
          const ang = i * Math.PI * 0.5;
          const sx = Math.sin(ang) * 3.55;
          const sz = Math.cos(ang) * 3.55;
          b.box(sx - 0.22, 8.8, sz - 0.22, sx + 0.22, 10.6, sz + 0.22, kit.flameHexA, MAT_EMISSIVE);
        }

        for (const [facing, gx, gz] of [['S', 0, 3.9], ['N', 0, -3.9], ['E', 3.9, 0], ['W', -3.9, 0]]) {
          stampVoxelGargoyleCornice(b, gx, 14.8, gz, {
            facing,
            scale: 0.84,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
            eyeGlowHex: kit.flameHexA,
          });
        }

        for (const ang of [-Math.PI * 0.42, Math.PI * 0.42, Math.PI]) {
          const dirX = Math.sin(ang);
          const dirZ = Math.cos(ang);
          b.line(dirX * 2.8, 13.6, dirZ * 2.8, dirX * 5.5, 13.6, dirZ * 5.5, 0.22, kit.ironHex, MAT_METAL);
          b.line(dirX * 3.0, 12.1, dirZ * 3.0, dirX * 4.6, 13.6, dirZ * 4.6, 0.16, kit.ironHex, MAT_METAL);
        }
      },
    });

    const gibbetAngles = [-Math.PI * 0.42, Math.PI * 0.42, Math.PI];
    for (let i = 0; i < gibbetAngles.length; i++) {
      const ang = gibbetAngles[i];
      addHangingIronGibbetCage(root, animAnchors, {
        anchorX: Math.sin(ang) * 5.4,
        anchorY: 13.5,
        anchorZ: Math.cos(ang) * 5.4,
        chainLen: 2.2,
        cageScale: 0.90,
        glowMatKey: 'blood_ember_glow',
        phase: i * 1.9,
      });
    }

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 2.2,
      y: 0.32,
      z: 5.0,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff3a1c',
      intensity: 1.95,
      distanceM: 11.0,
      scale: 1.0,
      enableLight: enableLights,
    });
  }
}

export class CinderObsidianHellgatePortal extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'cinder_obsidian_hellgate_portal',
      className: 'CinderObsidianHellgatePortal',
      nameZh: '黑曜双柱熔岩符文深渊裂隙巨门',
      nameEn: 'Cinder Obsidian Hellgate Portal',
      tier: 'stronghold',
      factionId: 'cinder_crown_cult',
      icon: 'icon_fireball',
      spanX: 32.0,
      spanZ: 28.0,
      nominalHeightM: 26.5,
      auraCoreRadiusM: 48.0,
      auraOuterRadiusM: 155.0,
      auraPeakWeight: 0.96,
      loreZh: '两尊镌刻暗金与熔岩脉的灰黑玄武岩参天方尖巨柱由哥特飞扶壁与巨链锚固，门前设干涸尖桩壕沟与扭力攻城床弩。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('cinder_crown_cult', 1709);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'stronghold_cinder_obsidian_hellgate_portal_v18',
      spanX: 32.0,
      spanZ: 28.0,
      minY: -2.98,
      maxY: 27.2,
      voxelSize: STRONGHOLD_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 16.0,
          halfZ: 14.0,
          topY: 0.40,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 4,
        });

        stampVoxelDrySpikedMoat(b, -12.4, 9.6, 12.4, 12.8, 0.40, {
          depthM: 1.45,
          revetStoneFn: kit.primaryStoneFn,
          mudFn: kit.bedrockFn,
          stakeHex: 0x453226,
          boneTipHex: kit.boneHex,
          bridgeClearX0: -4.4,
          bridgeClearX1: 4.4,
        });

        b.box(-11.0, 0.40, -8.8, 11.0, 2.20, 6.8, kit.primaryStoneFn, MAT_MATTE);
        b.box(-8.4, 2.20, -6.4, 8.4, 3.38, 4.4, kit.trimStoneFn, MAT_MATTE);
        b.box(-8.6, 3.15, -6.6, 8.6, 3.40, 4.6, kit.accentMetalHex, MAT_METAL);
        b.stairs(-4.2, 10.2, 4.2, 4.4, 0.40, 3.38, 'z', kit.primaryStoneFn, MAT_MATTE);
        b.stairs(-1.3, 10.25, 1.3, 4.45, 0.44, 3.42, 'z', kit.flameHexA, MAT_EMISSIVE);

        for (const side of [-1, 1]) {
          const px = side * 6.4;
          const pz = -1.0;
          b.box(px - 2.2, 3.38, pz - 2.2, px + 2.2, 20.8, pz + 2.2, kit.primaryStoneFn, MAT_MATTE);
          b.box(px - 1.7, 20.8, pz - 1.7, px + 1.7, 24.4, pz + 1.7, kit.trimStoneFn, MAT_MATTE);
          b.steppedPyramidalSpire(px, pz, 24.4, 2.6, 1.7, kit.primaryStoneFn, MAT_MATTE, false);

          stampVoxelGothicFlyingButtress(b, px + side * 2.2, 2.20, pz, side, {
            reachM: 3.4,
            pierH: 9.2,
            wallAttachY: 13.8,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
          });

          for (let r = 0; r < 5; r++) {
            const ry = 5.4 + r * 3.1;
            b.box(px - 0.8, ry, pz - 2.28, px + 0.8, ry + 0.36, pz + 2.28, kit.flameHexA, MAT_EMISSIVE);
            b.box(px - 2.28, ry + 1.1, pz - 0.7, px + 2.28, ry + 1.44, pz + 0.7, kit.accentMetalHex, MAT_METAL);
          }
          b.box(px - side * 2.28, 4.0, pz - 0.45, px - side * 1.92, 19.2, pz + 0.45, kit.flameHexA, MAT_EMISSIVE);

          const anchorX = side * 12.6;
          b.box(anchorX - 1.2, 0.40, 3.0, anchorX + 1.2, 3.8, 5.4, kit.primaryStoneFn, MAT_MATTE);
          stampVoxelCatenaryChain(b, px + side * 1.8, 17.8, pz + 1.4, anchorX, 3.6, 4.2, 1.1, 0.20, kit.ironHex);
          b.box(side * 6.4, 13.5, 1.9, side * 10.2, 14.0, 2.5, kit.ironHex, MAT_METAL);
        }

        b.box(-9.0, 19.2, -3.4, 9.0, 21.8, 1.4, kit.trimStoneFn, MAT_MATTE);
        b.box(-7.4, 18.7, -3.55, 7.4, 19.3, 1.55, kit.ironHex, MAT_METAL);
        stampVoxelGargoyleCornice(b, -8.2, 21.4, 1.4, {
          facing: 'S',
          scale: 1.0,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          eyeGlowHex: kit.flameHexA,
        });
        stampVoxelGargoyleCornice(b, 8.2, 21.4, 1.4, {
          facing: 'S',
          scale: 1.0,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          eyeGlowHex: kit.flameHexA,
        });

        stampVoxelTorsionBallista(b, -8.8, 2.20, 4.8, {
          facing: 'S',
          scale: 0.90,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          bronzeHex: kit.accentMetalHex,
        });
        stampVoxelTorsionBallista(b, 8.8, 2.20, 4.8, {
          facing: 'S',
          scale: 0.90,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
          bronzeHex: kit.accentMetalHex,
        });

        // V18 saga_06: Frontline Dullahan Broken-Sword Seal Altar on North-Central Portal Dais
        stampVoxelDullahanOathParadeAndBrokenSwordAltar(b, 0.0, 2.20, -6.2, {
          kit,
          scale: 0.80,
          netherFlameHex: 0x38f29c,
        });
      },
    });

    walkableSurfaces.push({ minX: -8.2, maxX: 8.2, minZ: -6.3, maxZ: 4.3, y: 3.38, label: 'hellgate_ritual_threshold' });

    addPulsingHellgateRiftCurtain(root, animAnchors, { x: 0, y: 11.2, z: -1.0, phase: 0.25 });

    for (const side of [-1, 1]) {
      addHangingIronGibbetCage(root, animAnchors, {
        anchorX: side * 9.8,
        anchorY: 13.6,
        anchorZ: 2.2,
        chainLen: 3.0,
        cageScale: 0.95,
        glowMatKey: 'blood_ember_glow',
        phase: side > 0 ? 0.6 : 2.3,
      });
    }

    addFloatingObsidianArcaneRing(root, animAnchors, {
      x: 0,
      y: 13.2,
      z: -0.2,
      radius: 4.8,
      segmentCount: 10,
      ringMatKey: 'obsidian_polished',
      runeMatKey: 'blood_ember_glow',
      tiltX: Math.PI * 0.44,
      tiltZ: 0.08,
      spinSpeed: 0.52,
      phase: 0.0,
    });
    addFloatingObsidianArcaneRing(root, animAnchors, {
      x: 0,
      y: 23.6,
      z: -1.0,
      radius: 3.6,
      segmentCount: 8,
      ringMatKey: 'obsidian_basalt',
      runeMatKey: 'blood_ember_glow',
      tiltX: 0.14,
      tiltZ: -0.10,
      spinSpeed: -0.74,
      phase: 1.57,
    });

    addTatteredWarBanner(root, animAnchors, {
      x: -10.8,
      y: 0.40,
      z: 8.0,
      poleHeight: 8.2,
      bannerWidth: 1.65,
      bannerHeight: 3.6,
      bannerMatKey: 'crimson_war_banner',
      yawRad: 0.22,
      phase: 0.4,
    });
    addTatteredWarBanner(root, animAnchors, {
      x: 10.8,
      y: 0.40,
      z: 8.0,
      poleHeight: 8.2,
      bannerWidth: 1.65,
      bannerHeight: 3.6,
      bannerMatKey: 'crimson_war_banner',
      yawRad: -0.22,
      phase: 1.9,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 3.38,
      z: 1.8,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff2e12',
      intensity: 2.6,
      distanceM: 13.8,
      scale: 1.25,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: -5.8,
      y: 0.40,
      z: 8.4,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff3b1a',
      intensity: 1.95,
      distanceM: 11.0,
      scale: 1.0,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 5.8,
      y: 0.40,
      z: 8.4,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff3b1a',
      intensity: 1.95,
      distanceM: 11.0,
      scale: 1.0,
      enableLight: enableLights,
    });
  }
}

export class OrcishWarDrumArenaPit extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'orcish_war_drum_arena_pit',
      className: 'OrcishWarDrumArenaPit',
      nameZh: '赤牙下沉兽骨斗兽坑与四面战鼓台',
      nameEn: 'Orcish War-Drum Gladiator Arena Pit',
      tier: 'outpost',
      factionId: 'redfang_orc_horde',
      icon: 'icon_sword',
      spanX: 22.0,
      spanZ: 22.0,
      nominalHeightM: 15.0,
      auraCoreRadiusM: 28.0,
      auraOuterRadiusM: 88.0,
      auraPeakWeight: 0.84,
      loreZh: '环形石垣与向内斜刺巨兽白骨围拢下沉斗兽沙坑，南门设尖拱铁闸门与兽颅，四方高耸冷锻铁箍牛皮巨鼓台。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('redfang_orc_horde', 1801);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_orcish_war_drum_arena_pit_v18',
      spanX: 22.0,
      spanZ: 22.0,
      minY: -2.98,
      maxY: 15.2,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 11.0,
          halfZ: 11.0,
          topY: 1.85,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          octagonal: true,
        });

        b.cyl(0, 0, 0.42, 2.05, 6.2, 6.2, 0);
        b.cyl(0, 0, 0.16, 0.43, 6.4, 6.4, kit.bedrockFn, MAT_MATTE);
        b.carve(-1.8, 0.42, 5.4, 1.8, 2.2, 10.5);
        b.box(-3.2, 0.42, 6.8, 3.2, 4.8, 8.2, kit.primaryStoneFn, MAT_MATTE);
        stampVoxelOrcBattlefieldCauldronKitchenAndCockatriceWagon(b, 0, 1.85, -7.8, {
          kit,
          scale: 0.74,
        });
        stampVoxelPointedArchPortcullis(b, 0, 0.42, 7.5, {
          facing: 'S',
          clearWidthM: 3.0,
          archHeightM: 3.8,
          wallThickM: 1.4,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          ironHex: kit.accentMetalHex,
          raisedRatio: 0.45,
        });
        b.box(-1.2, 4.6, 7.4, 1.2, 5.9, 8.6, kit.boneHex, MAT_MATTE);

        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2;
          if (Math.sin(ang) > 0.80 && Math.abs(Math.cos(ang)) < 0.45) continue;
          const rx = Math.cos(ang) * 6.9;
          const rz = Math.sin(ang) * 6.9;
          b.line(rx, 1.85, rz, rx * 0.72, 3.25, rz * 0.72, 0.22, i % 2 === 0 ? kit.boneHex : kit.timberFn, MAT_MATTE);
        }

        for (let d = 0; d < 4; d++) {
          const ang = Math.PI * 0.25 + d * Math.PI * 0.5;
          const px = Math.cos(ang) * 7.6;
          const pz = Math.sin(ang) * 7.6;
          b.box(px - 1.8, 1.85, pz - 1.8, px + 1.8, 3.64, pz + 1.8, kit.timberFn, MAT_MATTE);
          b.box(px - 1.88, 3.32, pz - 1.88, px + 1.88, 3.64, pz + 1.88, kit.accentMetalHex, MAT_METAL);
          b.cyl(px * 0.94, pz * 0.94, 3.64, 5.45, 1.15, 1.28, kit.timberFn, MAT_MATTE);
          b.cyl(px * 0.94, pz * 0.94, 5.45, 5.66, 1.30, 1.30, kit.hideFn, MAT_MATTE);
        }

        b.box(-4.5, 1.85, -7.9, -3.9, 11.4, -7.3, kit.timberFn, MAT_MATTE);
        b.box(-4.45, 10.9, -7.8, -4.0, 11.4, -2.5, kit.timberFn, MAT_MATTE);
      },
    });

    walkableSurfaces.push({ minX: -4.4, maxX: 4.4, minZ: -4.4, maxZ: 4.4, y: 0.43, label: 'arena_sunken_pit_floor' });
    for (let d = 0; d < 4; d++) {
      const ang = Math.PI * 0.25 + d * Math.PI * 0.5;
      const px = Math.cos(ang) * 7.6;
      const pz = Math.sin(ang) * 7.6;
      walkableSurfaces.push({ minX: px - 1.6, maxX: px + 1.6, minZ: pz - 1.6, maxZ: pz + 1.6, y: 3.64, label: `wardrum_stage_${d}` });
      addTatteredWarBanner(root, animAnchors, {
        x: px * 1.08,
        y: 3.64,
        z: pz * 1.08,
        poleHeight: 6.2,
        bannerWidth: 1.35,
        bannerHeight: 2.9,
        bannerMatKey: 'crimson_war_banner',
        yawRad: -ang,
        phase: d * 1.3,
      });
    }

    addHangingIronGibbetCage(root, animAnchors, {
      anchorX: -4.2,
      anchorY: 10.9,
      anchorZ: -2.8,
      chainLen: 2.8,
      cageScale: 0.96,
      phase: 1.1,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 0.43,
      z: 0,
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff7b1c',
      intensity: 2.25,
      distanceM: 12.5,
      scale: 1.1,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 3.4,
      y: 1.85,
      z: 8.2,
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff8826',
      intensity: 1.85,
      distanceM: 10.5,
      scale: 0.95,
      enableLight: enableLights,
    });
  }
}

export class SunkenBellHangingBelfry extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'sunken_bell_hanging_belfry',
      className: 'SunkenBellHangingBelfry',
      nameZh: '沉钟倾斜石拱断塔与悬吊幽绿魔钟',
      nameEn: 'Sunken-Bell Leaning Gothic Hanging Belfry',
      tier: 'outpost',
      factionId: 'sunken_bell_scourge',
      icon: 'icon_eye',
      spanX: 18.0,
      spanZ: 18.0,
      nominalHeightM: 21.5,
      auraCoreRadiusM: 30.0,
      auraOuterRadiusM: 94.0,
      auraPeakWeight: 0.88,
      loreZh: '惨白风化墓石与哥特飞扶壁支撑沉陷倾斜的尖拱钟楼，石梁悬吊无风自鸣的铜绿青铜冥火巨钟。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('sunken_bell_scourge', 1907);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_sunken_bell_hanging_belfry_v17',
      spanX: 18.0,
      spanZ: 18.0,
      minY: -2.98,
      maxY: 16.0,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 9.0,
          halfZ: 9.0,
          topY: 0.32,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          octagonal: true,
        });
        b.cyl(0, 0, 0.32, 1.40, 6.6, 6.0, kit.trimStoneFn, MAT_MATTE);
        b.stairs(-1.8, 7.2, 1.8, 5.2, 0.32, 1.40, 'z', kit.trimStoneFn, MAT_MATTE);
      },
    });

    walkableSurfaces.push({ minX: -4.8, maxX: 4.8, minZ: -4.8, maxZ: 4.8, y: 1.40, label: 'belfry_sunken_plinth' });

    const tower = instantiateClonedVoxelTemplate(
      'leaning_gothic_belfry_frame_v17',
      -6.5, 0.0, -6.5, 6.5, 20.5, 6.5,
      OUTPOST_VOXEL_SIZE_M,
      (b) => {
        const pierOffset = 3.1;
        const pierHeights = [15.4, 15.8, 12.4, 14.8];
        const corners = [
          [-pierOffset, -pierOffset],
          [pierOffset, -pierOffset],
          [-pierOffset, pierOffset],
          [pierOffset, pierOffset],
        ];
        for (let i = 0; i < 4; i++) {
          const [cx, cz] = corners[i];
          const h = pierHeights[i];
          b.box(cx - 0.85, 0, cz - 0.85, cx + 0.85, h, cz + 0.85, kit.trimStoneFn, MAT_MATTE);
        }
        stampVoxelGothicFlyingButtress(b, -3.95, 0, -pierOffset, -1, {
          reachM: 2.2,
          pierH: 7.4,
          wallAttachY: 11.2,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
        });
        stampVoxelGothicFlyingButtress(b, 3.95, 0, -pierOffset, 1, {
          reachM: 2.2,
          pierH: 7.4,
          wallAttachY: 11.2,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
        });
        b.box(-4.0, 14.0, -pierOffset - 0.7, 4.0, 15.2, -pierOffset + 0.7, kit.primaryStoneFn, MAT_MATTE);
        b.box(pierOffset - 0.7, 14.0, -4.0, pierOffset + 0.7, 15.2, 4.0, kit.primaryStoneFn, MAT_MATTE);
        b.box(-4.2, 14.7, -0.8, 4.2, 15.6, 0.8, kit.accentMetalHex, MAT_METAL);
        b.steppedPyramidalSpire(pierOffset, -pierOffset, 15.8, 4.2, 1.35, kit.primaryStoneFn, MAT_MATTE, false);
        stampVoxelGargoyleCornice(b, pierOffset, 14.6, pierOffset + 0.7, {
          facing: 'S',
          scale: 0.9,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          eyeGlowHex: kit.flameHexA,
        });
      },
      'leaning_belfry_stone_frame'
    );
    tower.position.set(0, 1.38, 0);
    tower.rotation.set(0.04, 0, 0.075);
    addSwayingCursedBronzeBell(tower, animAnchors, { x: 0, y: 14.8, z: 0, phase: 0.5 });
    root.add(tower);

    addFloatingObsidianArcaneRing(root, animAnchors, {
      x: 0.5,
      y: 8.6,
      z: 0.2,
      radius: 3.4,
      segmentCount: 8,
      ringMatKey: 'obsidian_polished',
      runeMatKey: 'necrotic_soul_flame',
      tiltX: 0.10,
      tiltZ: 0.08,
      spinSpeed: 0.48,
      phase: 0.9,
    });

    addTatteredWarBanner(root, animAnchors, {
      x: -5.6,
      y: 0.32,
      z: 5.2,
      poleHeight: 6.8,
      bannerWidth: 1.4,
      bannerHeight: 3.2,
      bannerMatKey: 'necrotic_shroud_cloth',
      yawRad: 0.4,
      phase: 1.7,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0.4,
      y: 8.2,
      z: 0.2,
      bowlMatKey: 'corroded_bronze',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#36f59c',
      intensity: 2.35,
      distanceM: 13.2,
      scale: 0.95,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 1.40,
      z: 4.4,
      bowlMatKey: 'corroded_bronze',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#36f59c',
      intensity: 1.85,
      distanceM: 10.5,
      scale: 0.95,
      enableLight: enableLights,
    });
  }
}

export class UndeadBoneOssuaryChapel extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'undead_bone_ossuary_chapel',
      className: 'UndeadBoneOssuaryChapel',
      nameZh: '万骨垒砌尖顶骸骨礼拜堂与冥火烛阵',
      nameEn: 'Undead Bone Ossuary Spire Chapel',
      tier: 'outpost',
      factionId: 'sunken_bell_scourge',
      icon: 'icon_eye',
      spanX: 19.0,
      spanZ: 21.0,
      nominalHeightM: 19.2,
      auraCoreRadiusM: 26.0,
      auraOuterRadiusM: 84.0,
      auraPeakWeight: 0.85,
      loreZh: '惨白颅骨与风化墓石层叠嵌筑的哥特飞扶壁礼拜堂，堂前石阶环列幽绿冥火烛阵与滴水兽檐角。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('sunken_bell_scourge', 2003);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_undead_bone_ossuary_chapel_v17',
      spanX: 19.0,
      spanZ: 21.0,
      minY: -2.98,
      maxY: 19.6,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 9.5,
          halfZ: 10.5,
          topY: 0.32,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
        });

        b.box(-6.1, 0.32, -8.8, 6.1, 1.50, 5.2, kit.trimStoneFn, MAT_MATTE);
        b.box(-4.8, 1.50, -7.6, 4.8, 7.90, 3.8, kit.primaryStoneFn, MAT_MATTE);

        for (const side of [-1, 1]) {
          for (let tier = 0; tier < 4; tier++) {
            b.box(side * 4.72 - 0.24, 2.0 + tier * 1.45, -7.2, side * 4.72 + 0.24, 2.65 + tier * 1.45, 3.4, kit.ivoryHex, MAT_MATTE);
          }
          for (let bay = 0; bay < 4; bay++) {
            const bz = -6.2 + bay * 2.9;
            b.box(side * 4.95 - 0.26, 1.50, bz - 0.26, side * 4.95 + 0.26, 8.2, bz + 0.26, kit.boneHex, MAT_MATTE);
            b.steppedPyramidalSpire(side * 4.95, bz, 8.2, 1.25, 0.34, kit.boneHex, MAT_MATTE, false);
          }
          stampVoxelGothicFlyingButtress(b, side * 4.8, 0.32, -3.2, side, {
            reachM: 2.9,
            pierH: 5.6,
            wallAttachY: 7.5,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
          });
          stampVoxelGothicFlyingButtress(b, side * 4.8, 0.32, 1.2, side, {
            reachM: 2.9,
            pierH: 5.6,
            wallAttachY: 7.5,
            stoneFn: kit.primaryStoneFn,
            trimFn: kit.trimStoneFn,
          });
        }

        b.steppedGableRoof(-5.2, -7.9, 5.2, 4.1, 7.90, 3.6, 'z', kit.primaryStoneFn, kit.boneHex);

        b.box(-2.1, 1.50, -8.3, 2.1, 13.8, -4.1, kit.primaryStoneFn, MAT_MATTE);
        b.box(-2.25, 13.4, -8.45, 2.25, 13.85, -3.95, kit.accentMetalHex, MAT_METAL);
        b.steppedPyramidalSpire(0, -6.2, 13.85, 5.4, 2.1, kit.boneHex, MAT_MATTE, false);

        b.sphere(0, 6.4, 3.85, 1.25, kit.ivoryHex, MAT_MATTE);
        b.sphere(0, 6.4, 3.98, 0.82, kit.flameHexA, MAT_EMISSIVE);
        stampVoxelPointedArchPortcullis(b, 0, 1.50, 3.7, {
          facing: 'S',
          clearWidthM: 2.4,
          archHeightM: 3.6,
          wallThickM: 1.0,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          ironHex: kit.accentMetalHex,
          raisedRatio: 0.42,
        });
        b.box(-1.0, 1.55, 3.3, 1.0, 4.5, 3.55, kit.flameHexA, MAT_EMISSIVE);

        const candleCenterZ = 6.8;
        b.cyl(0, candleCenterZ, 0.32, 0.56, 3.5, 3.3, kit.trimStoneFn, MAT_MATTE);
        for (let c = 0; c < 12; c++) {
          const ang = (c / 12) * Math.PI * 2;
          const cr = c % 2 === 0 ? 2.85 : 1.75;
          const cx = Math.cos(ang) * cr;
          const cz = candleCenterZ + Math.sin(ang) * cr;
          const ch = 0.55 + (c % 3) * 0.24;
          b.box(cx - 0.14, 0.56, cz - 0.14, cx + 0.14, 0.56 + ch, cz + 0.14, kit.ivoryHex, MAT_MATTE);
        }
      },
    });

    walkableSurfaces.push({ minX: -6.1, maxX: 6.1, minZ: -8.5, maxZ: 5.2, y: 1.50, label: 'ossuary_chapel_nave' });

    const candleCenterZ = 6.8;
    for (let c = 0; c < 12; c++) {
      const ang = (c / 12) * Math.PI * 2;
      const cr = c % 2 === 0 ? 2.85 : 1.75;
      const cx = Math.cos(ang) * cr;
      const cz = candleCenterZ + Math.sin(ang) * cr;
      const ch = 0.55 + (c % 3) * 0.24;
      const wickFlame = addVoxelRuneCrystalNode(root, {
        x: cx,
        y: 0.72 + ch,
        z: cz,
        radius: 0.18,
        scaleY: 1.6,
        matKey: 'necrotic_soul_flame',
        ry: ang,
        name: 'soul_candle_flame',
      });
      animAnchors.push({
        kind: 'flame_flicker',
        flameMesh: wickFlame,
        pointLight: null,
        baseIntensity: 0,
        baseY: 0.72 + ch,
        phase: c * 0.75,
      });
    }

    addFloatingObsidianArcaneRing(root, animAnchors, {
      x: 0,
      y: 4.6,
      z: candleCenterZ,
      radius: 2.3,
      segmentCount: 8,
      ringMatKey: 'pale_colossus_bone',
      runeMatKey: 'necrotic_soul_flame',
      tiltX: 0.08,
      tiltZ: -0.08,
      spinSpeed: 0.64,
      phase: 0.3,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 0.56,
      z: candleCenterZ,
      bowlMatKey: 'corroded_bronze',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#38f59e',
      intensity: 2.25,
      distanceM: 12.5,
      scale: 0.95,
      enableLight: enableLights,
    });
    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0,
      y: 1.50,
      z: -1.8,
      bowlMatKey: 'corroded_bronze',
      flameMatKey: 'necrotic_soul_flame',
      lightColorHex: '#38f59e',
      intensity: 1.9,
      distanceM: 11.0,
      scale: 1.0,
      enableLight: enableLights,
    });
  }
}

export class FrostboneFrozenShipwreckCamp extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'frostbone_frozen_shipwreck_camp',
      className: 'FrostboneFrozenShipwreckCamp',
      nameZh: '万年冰川冰封古战船残骸营寨',
      nameEn: 'Frostbone Glacial-Entombed Shipwreck Camp',
      tier: 'outpost',
      factionId: 'frostbone_giant_clan',
      icon: 'icon_shield',
      spanX: 22.0,
      spanZ: 20.0,
      nominalHeightM: 16.5,
      auraCoreRadiusM: 26.0,
      auraOuterRadiusM: 84.0,
      auraPeakWeight: 0.82,
      loreZh: '北境巨骨龙头古战船被万年阶梯寒冰巨峰拦腰挤压冻结，霜骸猎手依船腹搭建皮帐与扭力鱼叉床弩。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('frostbone_giant_clan', 2111);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_frostbone_frozen_shipwreck_camp_v17',
      spanX: 22.0,
      spanZ: 20.0,
      minY: -2.98,
      maxY: 16.6,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 11.0,
          halfZ: 10.0,
          topY: 0.36,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
        });

        b.steppedPyramidalSpire(-5.2, -3.2, 0.36, 9.6, 3.8, kit.iceFn, MAT_MATTE, true);
        b.steppedPyramidalSpire(5.4, -2.6, 0.36, 8.4, 3.4, kit.iceFn, MAT_MATTE, true);
        b.box(-6.2, 0.36, -5.8, 6.2, 3.6, 1.4, kit.iceFn, MAT_MATTE);

        b.steppedPyramidalSpire(4.2, 4.8, 0.36, 3.9, 2.8, kit.hideFn, MAT_MATTE, true);
        stampVoxelTorsionBallista(b, -5.4, 0.36, 5.2, {
          facing: 'S',
          scale: 0.88,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
        });
        for (let h = 0; h < 4; h++) {
          b.line(-2.8 + h * 0.8, 0.36, 5.8, -2.8 + h * 0.8, 3.6, 6.4, 0.14, kit.boneHex, MAT_MATTE);
        }
        b.box(-2.2, 0.36, 4.5, -1.6, 8.0, 5.1, kit.timberFn, MAT_MATTE);
      },
    });

    walkableSurfaces.push({ minX: -5.5, maxX: 5.5, minZ: 1.5, maxZ: 7.5, y: 0.36, label: 'frozen_shipwreck_camp_yard' });

    const ship = instantiateClonedVoxelTemplate(
      'frostbone_canted_longship_hull_v17',
      -3.5, 0.0, -8.2, 3.5, 11.2, 9.4,
      OUTPOST_VOXEL_SIZE_M,
      (b) => {
        b.box(-2.4, 0.0, -7.8, 2.4, 1.5, 7.8, kit.timberFn, MAT_MATTE);
        b.box(-3.2, 1.5, -7.2, 3.2, 3.2, 7.2, kit.timberFn, MAT_MATTE);
        b.box(-2.9, 3.1, -6.8, 2.9, 3.45, 6.8, kit.trimStoneFn, MAT_MATTE);
        b.line(0, 1.8, 7.0, 0, 6.8, 8.4, 0.44, kit.boneHex, MAT_MATTE);
        b.cyl(0, -0.8, 3.4, 10.6, 0.34, 0.20, kit.timberFn, MAT_MATTE);
        b.box(-2.8, 9.4, -0.75, 2.8, 9.7, -0.45, kit.timberFn, MAT_MATTE);
      },
      'frozen_warship_hull'
    );
    ship.position.set(-0.4, 3.6, -1.2);
    ship.rotation.set(-0.32, 0.18, 0.20);

    const sailCloth = instantiateClonedVoxelTemplate(
      'frostbone_frozen_sail_cloth_v17',
      -2.56, -3.36, -0.32, 2.56, 0.16, 0.32,
      OUTPOST_VOXEL_SIZE_M,
      (b) => {
        b.box(-2.4, -3.2, -0.10, 2.4, 0.0, 0.10, 0x333a45, MAT_MATTE);
      },
      'frozen_sail_cloth'
    );
    sailCloth.position.set(0, 9.4, -0.5);
    ship.add(sailCloth);
    animAnchors.push({ kind: 'banner_wind_flutter', target: sailCloth, phase: 0.7 });
    root.add(ship);

    addHangingIronGibbetCage(root, animAnchors, {
      anchorX: -1.9,
      anchorY: 7.8,
      anchorZ: 4.8,
      chainLen: 2.1,
      cageScale: 0.85,
      glowMatKey: 'frost_rune_crystal',
      phase: 1.8,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0.4,
      y: 0.36,
      z: 4.6,
      bowlMatKey: 'glacial_permafrost_rock',
      flameMatKey: 'frost_rune_crystal',
      lightColorHex: '#68c2ff',
      intensity: 2.2,
      distanceM: 12.5,
      scale: 1.1,
      enableLight: enableLights,
    });
  }
}

export class CorsairSmugglerRumDistillery extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'corsair_smuggler_rum_distillery',
      className: 'CorsairSmugglerRumDistillery',
      nameZh: '暗礁木栈私酿朗姆酒坊与藏宝铁库',
      nameEn: 'Corsair Smuggler Rum Distillery & Powder Vault',
      tier: 'outpost',
      factionId: 'blacksail_corsair_syndicate',
      icon: 'icon_pack',
      spanX: 20.0,
      spanZ: 18.0,
      nominalHeightM: 14.0,
      auraCoreRadiusM: 22.0,
      auraOuterRadiusM: 74.0,
      auraPeakWeight: 0.76,
      loreZh: '潮蚀藤壶礁石与锻铁船锚护卫的木栈私酿朗姆酒坊，设铜蒸馏釜、黑火药桶阵、扭力床弩与重锁藏宝铁库。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('blacksail_corsair_syndicate', 2207);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_corsair_smuggler_rum_distillery_v18',
      spanX: 20.0,
      spanZ: 18.0,
      minY: -2.98,
      maxY: 14.2,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 10.0,
          halfZ: 9.0,
          topY: 0.30,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
        });

        b.box(-7.8, 1.66, -4.3, 7.8, 2.06, 7.1, kit.timberFn, MAT_MATTE);
        for (let px = -6.6; px <= 6.6; px += 3.3) {
          for (let pz = -3.2; pz <= 6.0; pz += 4.6) {
            b.box(px - 0.26, 0.30, pz - 0.26, px + 0.26, 1.70, pz + 0.26, kit.timberFn, MAT_MATTE);
          }
        }
        b.stairs(-2.2, 8.2, 0.8, 6.8, 0.30, 2.06, 'z', kit.timberFn, MAT_MATTE);
        stampVoxelNavalIronAnchor(b, -8.2, 0.30, 6.4, kit.ironHex, 0x524032, 1.0);

        b.box(-3.9, 0.30, -7.5, 7.5, 6.9, -2.1, kit.primaryStoneFn, MAT_MATTE);
        b.box(-0.4, 2.06, -2.4, 4.0, 6.4, -1.75, kit.ironHex, MAT_METAL);
        b.cyl(1.8, -1.65, 3.6, 4.8, 0.65, 0.65, kit.accentMetalHex, MAT_METAL);
        stampVoxelCatenaryChain(b, -0.3, 5.6, -1.65, 3.9, 5.6, -1.65, 0.50, 0.14, kit.ironHex);

        for (let s = 0; s < 2; s++) {
          const sx = -4.8 + s * 3.1;
          const sz = 0.2;
          b.box(sx - 1.1, 2.06, sz - 1.1, sx + 1.1, 3.15, sz + 1.1, kit.primaryStoneFn, MAT_MATTE);
          b.box(sx - 0.7, 2.25, sz - 1.16, sx + 0.7, 2.75, sz + 1.16, kit.flameHexA, MAT_EMISSIVE);
          b.cyl(sx, sz, 3.15, 4.95, 0.88, 1.08, kit.accentMetalHex, MAT_METAL);
          b.steppedPyramidalSpire(sx, sz, 4.95, 1.35, 0.98, kit.accentMetalHex, MAT_METAL, true);
          b.line(sx, 6.1, sz, sx + 0.9, 6.4, sz + 1.5, 0.15, kit.accentMetalHex, MAT_METAL);
          b.line(sx + 0.9, 6.4, sz + 1.5, sx + 0.9, 3.6, sz + 2.6, 0.15, kit.accentMetalHex, MAT_METAL);
          b.cyl(sx + 0.9, sz + 2.6, 2.06, 3.66, 0.72, 0.76, kit.timberFn, MAT_MATTE);
        }

        for (let row = 0; row < 3; row++) {
          const count = 3 - row;
          for (let k = 0; k < count; k++) {
            b.barrel(3.2 + k * 1.15 + row * 0.57, 2.06 + row * 0.98, 2.4, 0x4b382a, kit.ironHex);
          }
        }
        stampVoxelTorsionBallista(b, 4.6, 2.06, 5.2, {
          facing: 'S',
          scale: 0.82,
          timberFn: kit.timberFn,
          ironHex: kit.ironHex,
        });

        b.steppedGableRoof(-7.4, -2.0, 1.0, 3.8, 7.2, 1.2, 'x', kit.sailFn, kit.timberFn);
        b.box(-6.9, 2.06, 3.1, -6.5, 7.25, 3.5, kit.timberFn, MAT_MATTE);
        b.box(0.2, 2.06, 3.1, 0.6, 7.25, 3.5, kit.timberFn, MAT_MATTE);
        b.box(6.55, 2.06, 4.55, 7.05, 7.65, 5.05, kit.timberFn, MAT_MATTE);
        b.box(5.4, 7.30, 4.60, 7.1, 7.70, 5.00, kit.timberFn, MAT_MATTE);

        // V18 saga_04: Smuggler Mimic-Bait Treasure Jetty on Southwest pier flank
        stampVoxelCorsairMimicBaitTreasureJetty(b, -5.8, 0.54, 3.8, {
          kit,
          facing: 'S',
          scale: 0.76,
        });
      },
    });

    walkableSurfaces.push({ minX: -7.8, maxX: 7.8, minZ: -4.3, maxZ: 7.1, y: 2.06, label: 'distillery_timber_deck' });

    addHangingIronGibbetCage(root, animAnchors, {
      anchorX: 5.7,
      anchorY: 7.35,
      anchorZ: 4.8,
      chainLen: 1.7,
      cageScale: 0.78,
      glowMatKey: 'corsair_beacon_flame',
      phase: 0.9,
    });

    addTatteredWarBanner(root, animAnchors, {
      x: -6.8,
      y: 2.06,
      z: 5.8,
      poleHeight: 6.4,
      bannerWidth: 1.5,
      bannerHeight: 3.1,
      bannerMatKey: 'tattered_black_sail',
      yawRad: 0.25,
      phase: 2.4,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 0.4,
      y: 2.06,
      z: 4.8,
      bowlMatKey: 'rusted_black_iron',
      flameMatKey: 'corsair_beacon_flame',
      lightColorHex: '#ffaa38',
      intensity: 2.15,
      distanceM: 12.2,
      scale: 1.0,
      enableLight: enableLights,
    });
  }
}

export class RaiderCapturedCaravanStockade extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'raider_captured_caravan_stockade',
      className: 'RaiderCapturedCaravanStockade',
      nameZh: '被劫商队破损篷车与铁木囚笼据点',
      nameEn: 'Raider Captured-Caravan & Prisoner Stockade',
      tier: 'roadblock',
      factionId: 'redfang_orc_horde',
      secondaryFactionIds: ['blacksail_corsair_syndicate'],
      icon: 'icon_pack',
      spanX: 20.0,
      spanZ: 18.0,
      nominalHeightM: 12.5,
      auraCoreRadiusM: 20.0,
      auraOuterRadiusM: 66.0,
      auraPeakWeight: 0.70,
      allowRoadPassThrough: true,
      loreZh: '车路两侧横陈被劫篷车与战利品铁箱，东侧立起冷锻铁栏囚室、扭力伏击床弩与悬笼吊架。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors } = ctx;
    const kit = buildFactionStoneKit('redfang_orc_horde', 2309);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_raider_captured_caravan_stockade_v17',
      spanX: 20.0,
      spanZ: 18.0,
      minY: -2.98,
      maxY: 12.6,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 10.0,
          halfZ: 9.0,
          topY: 0.24,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          buttressPerSide: 3,
          roadCorridorHalfWidth: 2.55,
        });

        b.box(-6.8, 0.95, -1.6, -3.8, 1.85, 3.8, kit.timberFn, MAT_MATTE);
        b.steppedGableRoof(-6.9, -1.4, -3.7, 3.2, 1.85, 1.45, 'z', kit.hideFn, kit.timberFn);
        for (const wx of [-6.95, -3.65]) {
          for (const wz of [-0.6, 2.6]) {
            b.cyl(wx, wz, 0.24, 1.55, 0.65, 0.65, kit.accentMetalHex, MAT_METAL);
          }
        }
        b.box(-5.2, 0.24, -4.8, -3.4, 1.35, -3.4, kit.timberFn, MAT_MATTE);
        b.box(-6.6, 0.24, -5.2, -5.3, 1.15, -4.0, kit.accentMetalHex, MAT_METAL);
        stampVoxelTorsionBallista(b, -5.8, 0.24, 5.6, {
          facing: 'E',
          scale: 0.84,
          timberFn: kit.timberFn,
          ironHex: kit.accentMetalHex,
        });

        const cellX = 5.4;
        const cellZ = -1.2;
        b.box(cellX - 2.1, 0.24, cellZ - 2.1, cellX + 2.1, 0.60, cellZ + 2.1, kit.timberFn, MAT_MATTE);
        b.box(cellX - 2.1, 3.40, cellZ - 2.1, cellX + 2.1, 3.80, cellZ + 2.1, kit.timberFn, MAT_MATTE);
        for (let o = -1.8; o <= 1.8; o += 0.72) {
          b.box(cellX + o - 0.10, 0.60, cellZ - 1.98, cellX + o + 0.10, 3.40, cellZ - 1.78, kit.accentMetalHex, MAT_METAL);
          b.box(cellX + o - 0.10, 0.60, cellZ + 1.78, cellX + o + 0.10, 3.40, cellZ + 1.98, kit.accentMetalHex, MAT_METAL);
          b.box(cellX - 1.98, 0.60, cellZ + o - 0.10, cellX - 1.78, 3.40, cellZ + o + 0.10, kit.accentMetalHex, MAT_METAL);
          b.box(cellX + 1.78, 0.60, cellZ + o - 0.10, cellX + 1.98, 3.40, cellZ + o + 0.10, kit.accentMetalHex, MAT_METAL);
        }

        b.box(4.8, 0.24, 3.9, 5.4, 9.7, 4.5, kit.timberFn, MAT_MATTE);
        b.box(2.8, 9.25, 3.95, 5.45, 9.75, 4.45, kit.timberFn, MAT_MATTE);
        stampVoxelTrophyBannerArray(b, 5.6, 0.24, -5.8, {
          facing: 'W',
          count: 2,
          spacingM: 1.65,
          poleH: 5.2,
          bannerHexA: kit.bannerHexA,
          bannerHexB: kit.bannerHexB,
          ironHex: kit.accentMetalHex,
          boneHex: kit.boneHex,
          stoneFn: kit.primaryStoneFn,
        });
      },
    });

    addHangingIronGibbetCage(root, animAnchors, {
      anchorX: 3.1,
      anchorY: 9.3,
      anchorZ: 4.2,
      chainLen: 2.3,
      cageScale: 0.88,
      phase: 1.4,
    });

    addTatteredWarBanner(root, animAnchors, {
      x: -3.6,
      y: 0.24,
      z: 6.4,
      poleHeight: 7.0,
      bannerWidth: 1.45,
      bannerHeight: 3.1,
      bannerMatKey: 'crimson_war_banner',
      yawRad: -0.3,
      phase: 0.8,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 3.1,
      y: 0.24,
      z: -1.2,
      flameMatKey: 'orc_brazier_flame',
      lightColorHex: '#ff8422',
      intensity: 1.95,
      distanceM: 11.0,
      scale: 0.95,
      enableLight: enableLights,
    });
  }
}

export class BlightedWatchtowerSignalPyre extends HostileStrongholdArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'blighted_watchtower_signal_pyre',
      className: 'BlightedWatchtowerSignalPyre',
      nameZh: '敌境边界邪火残破石砌烽火警戒塔',
      nameEn: 'Blighted Border Watchtower & Signal Pyre',
      tier: 'outpost',
      factionId: 'cinder_crown_cult',
      secondaryFactionIds: ['sunken_bell_scourge', 'redfang_orc_horde', 'frostbone_giant_clan'],
      corruptionApronPaletteKey: 'blighted_border_pyre',
      icon: 'icon_fireball',
      spanX: 16.0,
      spanZ: 16.0,
      nominalHeightM: 20.5,
      auraCoreRadiusM: 28.0,
      auraOuterRadiusM: 92.0,
      auraPeakWeight: 0.84,
      loreZh: '灰黑玄武岩与哥特飞扶壁支撑的残破雉堞烽火塔，塔顶铁笼火盆燃烧幽紫与暗红双色示警邪火。',
      ...config,
    });
  }

  _populateStructure(ctx) {
    const { root, enableLights, pointLights, animAnchors, walkableSurfaces } = ctx;
    const kit = buildFactionStoneKit('cinder_crown_cult', 2411);

    mountCachedCoreFortressVoxels(root, {
      cacheKey: 'outpost_blighted_watchtower_signal_pyre_v17',
      spanX: 16.0,
      spanZ: 16.0,
      minY: -2.98,
      maxY: 17.5,
      voxelSize: OUTPOST_VOXEL_SIZE_M,
      sculptFn: (b) => {
        stampVoxelSteppedFoundationSkirt(b, {
          halfX: 8.0,
          halfZ: 8.0,
          topY: 0.32,
          bottomY: -2.96,
          stoneFn: kit.primaryStoneFn,
          strataFn: kit.bedrockFn,
          pavingFn: kit.courtFn,
          octagonal: true,
        });

        b.cyl(0, 0, 0.32, 12.8, 4.7, 3.6, kit.primaryStoneFn, MAT_MATTE);
        b.cyl(0, 0, 12.8, 14.25, 3.7, 4.5, kit.trimStoneFn, MAT_MATTE);
        stampVoxelGothicFlyingButtress(b, -4.1, 0.32, 0, -1, {
          reachM: 2.5,
          pierH: 6.4,
          wallAttachY: 9.8,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
        });
        stampVoxelGothicFlyingButtress(b, 4.1, 0.32, 0, 1, {
          reachM: 2.5,
          pierH: 6.4,
          wallAttachY: 9.8,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
        });
        stampVoxelGargoyleCornice(b, 0, 13.8, 4.3, {
          facing: 'S',
          scale: 0.9,
          stoneFn: kit.primaryStoneFn,
          trimFn: kit.trimStoneFn,
          eyeGlowHex: 0x9b4dca,
        });

        for (let m = 0; m < 8; m++) {
          if (m === 2 || m === 5) continue;
          const ang = (m / 8) * Math.PI * 2;
          const mh = m % 2 === 0 ? 1.50 : 0.96;
          const mx = Math.sin(ang) * 3.9;
          const mz = Math.cos(ang) * 3.9;
          b.box(mx - 0.55, 14.25, mz - 0.55, mx + 0.55, 14.25 + mh, mz + 0.55, kit.primaryStoneFn, MAT_MATTE);
        }

        b.cyl(0, 0, 14.25, 16.0, 1.35, 2.05, kit.ironHex, MAT_METAL);
        b.box(-5.8, 11.0, -0.24, -3.2, 11.45, 0.24, kit.ironHex, MAT_METAL);
      },
    });

    walkableSurfaces.push({ minX: -3.2, maxX: 3.2, minZ: -3.2, maxZ: 3.2, y: 14.25, label: 'signal_pyre_battlement_deck' });

    const violetFlame = addVoxelRuneCrystalNode(root, {
      x: 0,
      y: 17.1,
      z: 0,
      radius: 1.40,
      scaleY: 2.1,
      matKey: 'blighted_violet_pyre',
      ry: 0.2,
      name: 'signal_pyre_violet_core',
    });
    const crimsonFlame = addVoxelRuneCrystalNode(root, {
      x: 0.24,
      y: 17.4,
      z: -0.18,
      radius: 0.92,
      scaleY: 2.35,
      matKey: 'blood_ember_glow',
      ry: 0.9,
      name: 'signal_pyre_crimson_tongue',
    });

    let pyreLight = null;
    if (enableLights) {
      pyreLight = new THREE.PointLight(new THREE.Color('#b63dff'), 2.55, 14.0, 2.0);
      pyreLight.position.set(0, 17.6, 0);
      pyreLight.castShadow = false;
      pyreLight.name = 'hostile_short_range_light';
      root.add(pyreLight);
      pointLights.push(pyreLight);
    }
    animAnchors.push({
      kind: 'flame_flicker',
      flameMesh: violetFlame,
      pointLight: pyreLight,
      baseIntensity: 2.55,
      baseY: 17.1,
      phase: 0.3,
    });
    animAnchors.push({
      kind: 'flame_flicker',
      flameMesh: crimsonFlame,
      pointLight: null,
      baseIntensity: 0,
      baseY: 17.4,
      phase: 2.1,
    });

    addFloatingObsidianArcaneRing(root, animAnchors, {
      x: 0,
      y: 12.2,
      z: 0,
      radius: 4.9,
      segmentCount: 10,
      ringMatKey: 'obsidian_polished',
      runeMatKey: 'blighted_violet_pyre',
      tiltX: 0.09,
      tiltZ: -0.09,
      spinSpeed: 0.56,
      phase: 1.1,
    });

    addHangingIronGibbetCage(root, animAnchors, {
      anchorX: -5.6,
      anchorY: 11.0,
      anchorZ: 0,
      chainLen: 2.4,
      cageScale: 0.88,
      glowMatKey: 'blighted_violet_pyre',
      phase: 2.6,
    });

    addTatteredWarBanner(root, animAnchors, {
      x: 4.1,
      y: 14.25,
      z: 0,
      poleHeight: 5.4,
      bannerWidth: 1.45,
      bannerHeight: 3.1,
      bannerMatKey: 'crimson_war_banner',
      yawRad: -0.4,
      phase: 0.5,
    });

    addDarkFlameBrazierAndLight(root, pointLights, animAnchors, {
      x: 2.2,
      y: 0.32,
      z: 4.8,
      flameMatKey: 'blood_ember_glow',
      lightColorHex: '#ff3418',
      intensity: 1.9,
      distanceM: 11.0,
      scale: 0.98,
      enableLight: enableLights,
    });
  }
}

/* ============================================================================
 * 7. ARCHETYPE REGISTRY & POLYMORPHIC FACTORY EXPORTS
 * ========================================================================== */

// Canonical semantic aliases for cross-module causal geography queries
export const CorsairWreckageSeaFort = ShipwreckCorsairSeaFort;
export const SmugglerCliffsideDerrick = SmugglerCliffsideBeaconCave;
export const MammothRibcageGreatHall = MammothRibGlacialBastion;
export const IronjawWarlordBastion = OrcishWarlordTimberFortress;
export const HighwaymanTollBarricade = HighwayRaiderambushBarricade;

export const HOSTILE_STRONGHOLD_ARCHETYPE_CLASSES = Object.freeze([
  ObsidianSacrificialCitadel,
  OrcishWarlordTimberFortress,
  BlightedNecropolisMausoleum,
  MammothRibGlacialBastion,
  ShipwreckCorsairSeaFort,
  HighwayRaiderambushBarricade,
  GoblinWolfPenWatchtower,
  AbyssalChainCorruptionPylon,
  PlagueCauldronAltarRuins,
  SiegeTrebuchetEncampment,
  CursedGallowsCrossroads,
  VolcanicSlaveMineDerrick,
  FrostTotemBlizzardShrine,
  SmugglerCliffsideBeaconCave,
  BonePileWyvernRoost,
  DarkInquisitorPrisonTower,
  CinderObsidianHellgatePortal,
  OrcishWarDrumArenaPit,
  SunkenBellHangingBelfry,
  UndeadBoneOssuaryChapel,
  FrostboneFrozenShipwreckCamp,
  CorsairSmugglerRumDistillery,
  RaiderCapturedCaravanStockade,
  BlightedWatchtowerSignalPyre,
]);

export const HOSTILE_STRONGHOLD_ARCHETYPE_INSTANCES = Object.freeze(
  HOSTILE_STRONGHOLD_ARCHETYPE_CLASSES.map((Cls) => new Cls())
);

export const HOSTILE_STRONGHOLD_REGISTRY = new Map();
for (const inst of HOSTILE_STRONGHOLD_ARCHETYPE_INSTANCES) {
  HOSTILE_STRONGHOLD_REGISTRY.set(inst.archetypeId, inst);
  HOSTILE_STRONGHOLD_REGISTRY.set(inst.className, inst);
}
HOSTILE_STRONGHOLD_REGISTRY.set('HighwayRaiderAmbushBarricade', HOSTILE_STRONGHOLD_REGISTRY.get('HighwayRaiderambushBarricade'));
HOSTILE_STRONGHOLD_REGISTRY.set('HighwaymanTollBarricade', HOSTILE_STRONGHOLD_REGISTRY.get('HighwayRaiderambushBarricade'));
HOSTILE_STRONGHOLD_REGISTRY.set('CinderObsidian HellgatePortal', HOSTILE_STRONGHOLD_REGISTRY.get('CinderObsidianHellgatePortal'));
HOSTILE_STRONGHOLD_REGISTRY.set('CorsairWreckageSeaFort', HOSTILE_STRONGHOLD_REGISTRY.get('ShipwreckCorsairSeaFort'));
HOSTILE_STRONGHOLD_REGISTRY.set('SmugglerCliffsideDerrick', HOSTILE_STRONGHOLD_REGISTRY.get('SmugglerCliffsideBeaconCave'));
HOSTILE_STRONGHOLD_REGISTRY.set('MammothRibcageGreatHall', HOSTILE_STRONGHOLD_REGISTRY.get('MammothRibGlacialBastion'));
HOSTILE_STRONGHOLD_REGISTRY.set('IronjawWarlordBastion', HOSTILE_STRONGHOLD_REGISTRY.get('OrcishWarlordTimberFortress'));
HOSTILE_STRONGHOLD_REGISTRY.set('IronjawWarlord Bastion', HOSTILE_STRONGHOLD_REGISTRY.get('OrcishWarlordTimberFortress'));

for (const faction of HOSTILE_FACTION_LIST) {
  if (GLOBAL_CONTENT_REGISTRY && GLOBAL_CONTENT_REGISTRY.factions) {
    if (!GLOBAL_CONTENT_REGISTRY.factions.has(faction.id)) {
      const territoryEntity = new FactionTerritoryBase({
        id: faction.id,
        name: faction.nameZh,
        nameEn: faction.nameEn,
        icon: faction.icon,
        lore: faction.loreZh,
        alignment: 'chaotic_evil',
        bannerColors: [faction.bannerColorHex, faction.accentColorHex],
        controlledSettlements: [],
        patrolRoutes: [],
      });
      GLOBAL_CONTENT_REGISTRY.factions.set(faction.id, territoryEntity);
    }
    const macroFid = HOSTILE_TO_MACRO_FACTION_ID[faction.id];
    if (macroFid && !GLOBAL_CONTENT_REGISTRY.factions.has(macroFid)) {
      GLOBAL_CONTENT_REGISTRY.factions.set(macroFid, GLOBAL_CONTENT_REGISTRY.factions.get(faction.id));
    }
  }
}

export function getHostileStrongholdArchetype(idOrClassName) {
  return HOSTILE_STRONGHOLD_REGISTRY.get(String(idOrClassName || '').trim()) || null;
}

export function buildHostileStrongholdMesh3D(idOrClassName, options = {}) {
  const archetype = getHostileStrongholdArchetype(idOrClassName);
  if (!archetype) {
    throw new Error(`[HostileFactionsAndDarkDomains3D] Unknown hostile archetype: ${idOrClassName}`);
  }
  return archetype.buildMesh3D(options);
}

/* ============================================================================
 * 8. 1:1 MACRO WORLD GRAPH CAUSAL ALIGNMENT SOLVER & CANONICAL DOMAIN TABLE
 *    Aligns all 5 Hostile Domains & 29 Dark Strongholds / Outposts / Roadblocks
 *    1:1 with MacroWorldGraph NE Volcano Basalt Benches, SW/S Ocean Reef Coastline
 *    (SEA_LEVEL_Y = 3.8m..7.5m), N Permanent-Snowline Glacial Cirques (>= 32m),
 *    W Alpine Mountain Ravines, Lowland Dark Marshes & 4-Tier Wagon/Country Roads.
 * ========================================================================== */

export const CANONICAL_MACRO_WORLD_SEED = 'cinder-crown-sword-coast';

const _SOLVED_MACRO_DOMAIN_CACHE = new WeakMap();
const _SOLVED_SEED_DOMAIN_CACHE = new Map();

export function getSharedDefaultMacroWorldGraph(seed = CANONICAL_MACRO_WORLD_SEED) {
  const normalizedSeed = String(seed || CANONICAL_MACRO_WORLD_SEED);
  return typeof MacroWorldGraph.getShared === 'function'
    ? MacroWorldGraph.getShared(normalizedSeed)
    : new MacroWorldGraph(normalizedSeed);
}

export const PROTECTED_PEACEFUL_ZONES = Object.freeze([
  Object.freeze({ id: 'starter_mill_gorge', x: 0, z: 0, safeClearanceM: 225, atmosphereZeroRadiusM: 165 }),
  Object.freeze({ id: 'sunny_riverbend_homestead', x: -24.5, z: 14.5, safeClearanceM: 195, atmosphereZeroRadiusM: 155 }),
  Object.freeze({ id: 'starter_adventurer_guild', x: 26.0, z: 25.0, safeClearanceM: 190, atmosphereZeroRadiusM: 145 }),
  Object.freeze({ id: 'goldensheaf_homestead', x: 108.0, z: 189.5, safeClearanceM: 150, atmosphereZeroRadiusM: 95 }),
  Object.freeze({ id: 'capital_morningstar_dawncrest', x: 238, z: 396, safeClearanceM: 220, atmosphereZeroRadiusM: 128 }),
  Object.freeze({ id: 'capital_emeraldbough_whitebirch', x: 922, z: 79, safeClearanceM: 216, atmosphereZeroRadiusM: 124 }),
  Object.freeze({ id: 'capital_copperanvil_ironvein', x: -631, z: 100, safeClearanceM: 214, atmosphereZeroRadiusM: 122 }),
  Object.freeze({ id: 'capital_ironthorn_frostgate', x: -84, z: -730, safeClearanceM: 212, atmosphereZeroRadiusM: 120 }),
]);

function distPointToSegment2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 1e-6 ? clamp(((px - ax) * vx + (pz - az) * vz) / lenSq, 0.0, 1.0) : 0.0;
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

function computeVolcanoLavaClearanceM(macroGraph, wx, wz) {
  const volc = macroGraph && macroGraph._volcano;
  if (!volc) return 999.0;
  let minD = Math.hypot(wx - volc.cx, wz - volc.cz) - Number(volc.calderaRadiusM || 64.0);
  const segs = Array.isArray(volc.segments) && volc.segments.length > 0
    ? volc.segments
    : (Array.isArray(macroGraph.lavaChannelSegments) ? macroGraph.lavaChannelSegments : []);
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const ax = Number(s.ax ?? s.x0 ?? 0);
    const az = Number(s.az ?? s.z0 ?? 0);
    const bx = Number(s.bx ?? s.x1 ?? 0);
    const bz = Number(s.bz ?? s.z1 ?? 0);
    const halfW = Number(s.halfWidth ?? ((s.width || 12.0) * 0.5));
    const d = distPointToSegment2D(wx, wz, ax, az, bx, bz) - halfW;
    if (d < minD) minD = d;
  }
  return minD;
}

function sampleFootprintRelief(macroGraph, wx, wz, radiusM) {
  const r = Math.max(4.0, radiusM);
  const d = r * 0.7071;
  const offsets = [
    [0, 0], [r, 0], [-r, 0], [0, r], [0, -r],
    [d, d], [-d, d], [d, -d], [-d, -d],
  ];
  let minH = Infinity;
  let maxH = -Infinity;
  let sumH = 0.0;
  for (let i = 0; i < offsets.length; i++) {
    const h = Number(macroGraph.getHeightAt(wx + offsets[i][0], wz + offsets[i][1])) || 0;
    if (h < minH) minH = h;
    if (h > maxH) maxH = h;
    sumH += h;
  }
  const centerH = Number(macroGraph.getHeightAt(wx, wz)) || 0;
  const avgH = (sumH + centerH) / (offsets.length + 1);
  return {
    centerH,
    minH,
    maxH,
    avgH,
    relief: maxH - minH,
    foundationY: Number(Math.min(avgH, minH + FOUNDATION_SKIRT_DEPTH_M - 0.22).toFixed(2)),
  };
}

function isMacroFootprintDryAndClear(macroGraph, wx, wz, radiusM, disallowRoad = true) {
  const c0 = macroGraph.sampleMacro(wx, wz);
  if (!c0 || c0.isLava || c0.isWater || c0.isOcean) return false;
  if (disallowRoad && typeof macroGraph.queryRoadAt === 'function') {
    const rq = macroGraph.queryRoadAt(wx, wz);
    if (rq && rq.onRoad) return false;
  }
  const ringCount = 12;
  for (let i = 0; i < ringCount; i++) {
    const ang = (i / ringCount) * Math.PI * 2.0;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const inner = macroGraph.sampleMacro(wx + ca * radiusM * 0.55, wz + sa * radiusM * 0.55);
    if (!inner || inner.isLava || inner.isWater || inner.isOcean) return false;
    const outer = macroGraph.sampleMacro(wx + ca * radiusM * 1.04, wz + sa * radiusM * 1.04);
    if (!outer || outer.isLava || outer.isWater || outer.isOcean) return false;
  }
  return true;
}

function buildMacroSafeZonesList(macroGraph, extraSafeAnchors = []) {
  const zones = [
    { id: 'starter_mill_gorge', x: 0, z: 0, roadblockClearM: 185, monumentClearM: 225, atmosphereZeroRadiusM: 165 },
    { id: 'sunny_riverbend_homestead', x: -24.5, z: 14.5, roadblockClearM: 175, monumentClearM: 195, atmosphereZeroRadiusM: 155 },
    { id: 'starter_adventurer_guild', x: 26.0, z: 25.0, roadblockClearM: 170, monumentClearM: 190, atmosphereZeroRadiusM: 145 },
    { id: 'goldensheaf_homestead', x: 108.0, z: 189.5, roadblockClearM: 125, monumentClearM: 150, atmosphereZeroRadiusM: 95 },
  ];

  if (macroGraph) {
    const capitals = Array.isArray(macroGraph.royalCapitals) ? macroGraph.royalCapitals : [];
    for (let i = 0; i < capitals.length; i++) {
      const c = capitals[i];
      const br = Number(c.blendRadius || 100);
      zones.push({
        id: c.id || `royal_capital_${i}`,
        x: c.x,
        z: c.z,
        roadblockClearM: br + 78,
        monumentClearM: br + 125,
        atmosphereZeroRadiusM: br + 26,
      });
    }
    const towns = Array.isArray(macroGraph.mediumTowns) ? macroGraph.mediumTowns : [];
    for (let i = 0; i < towns.length; i++) {
      const c = towns[i];
      const br = Number(c.blendRadius || 62);
      zones.push({
        id: c.id || `medium_town_${i}`,
        x: c.x,
        z: c.z,
        roadblockClearM: br + 26,
        monumentClearM: br + 46,
        atmosphereZeroRadiusM: 0,
      });
    }
    const villages = Array.isArray(macroGraph.smallVillages) ? macroGraph.smallVillages : [];
    for (let i = 0; i < villages.length; i++) {
      const c = villages[i];
      const br = Number(c.blendRadius || 38);
      zones.push({
        id: c.id || `small_village_${i}`,
        x: c.x,
        z: c.z,
        roadblockClearM: br + 22,
        monumentClearM: br + 36,
        atmosphereZeroRadiusM: 0,
      });
    }
    const anchors = typeof macroGraph.getAnchors === 'function' ? macroGraph.getAnchors() : [];
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      if (!a || typeof a.x !== 'number' || typeof a.z !== 'number') continue;
      const aid = String(a.id || '');
      if (aid.includes('volcano') || aid.includes('abyss') || aid.includes('goblin')) continue;
      const ar = Number(a.radius || 56);
      zones.push({
        id: aid,
        x: a.x,
        z: a.z,
        roadblockClearM: ar + 24,
        monumentClearM: ar + 42,
        atmosphereZeroRadiusM: aid.includes('mill_gorge') ? 160 : 0,
      });
    }
    const arenas = typeof macroGraph.getMacroGrandArenaSites === 'function' ? macroGraph.getMacroGrandArenaSites() : [];
    for (let i = 0; i < arenas.length; i++) {
      const ga = arenas[i];
      if (!ga || typeof ga.x !== 'number' || typeof ga.z !== 'number') continue;
      const gr = Number(ga.outerRadiusM || ga.radius || 52);
      zones.push({
        id: ga.id || `grand_arena_${i}`,
        x: ga.x,
        z: ga.z,
        roadblockClearM: gr + 18,
        monumentClearM: gr + 30,
        atmosphereZeroRadiusM: 0,
      });
    }
  }

  if (Array.isArray(extraSafeAnchors)) {
    for (let i = 0; i < extraSafeAnchors.length; i++) {
      const sa = extraSafeAnchors[i];
      if (sa && typeof sa.x === 'number' && typeof sa.z === 'number') {
        const clr = Math.max(85, Number(sa.safeClearanceM ?? sa.radius ?? 120));
        zones.push({
          id: sa.id || `extra_safe_${i}`,
          x: sa.x,
          z: sa.z,
          roadblockClearM: clr,
          monumentClearM: clr + 20,
          atmosphereZeroRadiusM: Number(sa.atmosphereZeroRadiusM ?? 0),
        });
      }
    }
  }
  return zones;
}

/**
 * Dynamically solves 1:1 causal placements for all 5 Hostile Domains & 29 Dark Structures
 * directly against any live MacroWorldGraph instance.
 */
function _serializeExtraSafeKey(extraSafeAnchors) {
  if (!Array.isArray(extraSafeAnchors) || extraSafeAnchors.length === 0) return '';
  return extraSafeAnchors
    .map((a) => `${Math.round(Number(a?.x || 0))},${Math.round(Number(a?.z || 0))},${Math.round(Number(a?.safeClearanceM ?? a?.radius ?? 120))}`)
    .join('|');
}

export function solveCausalHostileDomainsFromMacroWorld(macroGraph, extraSafeAnchors = []) {
  if (!macroGraph || typeof macroGraph.sampleMacro !== 'function') {
    return DEFAULT_HOSTILE_FACTION_DOMAINS;
  }
  const extraSafeKey = _serializeExtraSafeKey(extraSafeAnchors);
  const hasExtraSafe = extraSafeKey.length > 0;
  const graphSeedStr = String(macroGraph.seed || '');
  if (!hasExtraSafe && graphSeedStr === CANONICAL_MACRO_WORLD_SEED) {
    return DEFAULT_HOSTILE_FACTION_DOMAINS;
  }
  const perGraphMap = _SOLVED_MACRO_DOMAIN_CACHE.get(macroGraph);
  if (perGraphMap && perGraphMap.has(extraSafeKey)) {
    return perGraphMap.get(extraSafeKey);
  }
  const seedCacheKey = graphSeedStr ? `${graphSeedStr}::${extraSafeKey}` : '';
  if (seedCacheKey && _SOLVED_SEED_DOMAIN_CACHE.has(seedCacheKey)) {
    const cachedBySeed = _SOLVED_SEED_DOMAIN_CACHE.get(seedCacheKey);
    let gMap = _SOLVED_MACRO_DOMAIN_CACHE.get(macroGraph);
    if (!gMap) {
      gMap = new Map();
      _SOLVED_MACRO_DOMAIN_CACHE.set(macroGraph, gMap);
    }
    gMap.set(extraSafeKey, cachedBySeed);
    return cachedBySeed;
  }

  const safeZones = buildMacroSafeZonesList(macroGraph, extraSafeAnchors);
  const halfBound = Math.max(960, Number(macroGraph.halfSize || 1408) - 88);
  const rawMacroDomains = typeof macroGraph.getHostileFactionDomains === 'function'
    ? macroGraph.getHostileFactionDomains()
    : [];

  const macroByFaction = new Map();
  for (let i = 0; i < rawMacroDomains.length; i++) {
    const d = rawMacroDomains[i];
    const cid = normalizeHostileFactionId(d.factionId || d.id);
    if (cid) macroByFaction.set(cid, d);
  }

  const placedSites = [];
  const isClearSafe = (wx, wz, footprintR, isRoadblock = false) => {
    if (Math.abs(wx) > halfBound || Math.abs(wz) > halfBound) return false;
    for (let i = 0; i < safeZones.length; i++) {
      const sz = safeZones[i];
      const req = isRoadblock ? sz.roadblockClearM : (sz.monumentClearM + footprintR * 0.5);
      if (Math.hypot(wx - sz.x, wz - sz.z) < req) return false;
    }
    return true;
  };
  const isClearPlaced = (wx, wz, footprintR, minGapM = 24) => {
    for (let i = 0; i < placedSites.length; i++) {
      const p = placedSites[i];
      if (Math.hypot(wx - p.x, wz - p.z) < footprintR + p.r + minGapM) return false;
    }
    return true;
  };

  // Generate polar + grid candidate points around a center for fast ~40ms deterministic solving
  const buildRadialCandidates = (cx, cz, maxRadiusM, radialStepM = 16, angleBaseCount = 24) => {
    const pts = [{ x: Math.round(cx), z: Math.round(cz) }];
    for (let rad = radialStepM; rad <= maxRadiusM; rad += radialStepM) {
      const steps = Math.max(12, Math.round(angleBaseCount * (0.55 + rad / Math.max(80, maxRadiusM))));
      for (let k = 0; k < steps; k++) {
        const ang = (k / steps) * Math.PI * 2.0 + (rad * 0.013);
        pts.push({
          x: Math.round(cx + Math.cos(ang) * rad),
          z: Math.round(cz + Math.sin(ang) * rad),
        });
      }
    }
    return pts;
  };

  // 1. CINDER-CROWN CULT: NE Active Volcano outer caldera benches & solid basalt lava-river banks
  const mCinder = macroByFaction.get('cinder_crown_cult') || { x: 888, z: -624, radius: 158, falloffRadius: 218, id: 'domain_cinder_abyss_cult' };
  const volc = macroGraph._volcano || { cx: 973, cz: -819, calderaRadiusM: 64.0, coneRadiusM: 216.0 };
  const cinderCands = [
    ...buildRadialCandidates(mCinder.x, mCinder.z, (mCinder.falloffRadius || 218) + 24, 14, 24),
    ...buildRadialCandidates(volc.cx, volc.cz, (volc.coneRadiusM || 216) + 95, 16, 28),
  ];
  const cinderSpecs = [
    { siteId: 'site_cinder_citadel_prime', archetype: 'ObsidianSacrificialCitadel', role: 'core' },
    { siteId: 'site_cinder_hellgate_portal', archetype: 'CinderObsidianHellgatePortal', role: 'rim' },
    { siteId: 'site_cinder_chain_pylon', archetype: 'AbyssalChainCorruptionPylon', role: 'bank' },
    { siteId: 'site_cinder_slave_mine', archetype: 'VolcanicSlaveMineDerrick', role: 'bank' },
    { siteId: 'site_cinder_prison_tower', archetype: 'DarkInquisitorPrisonTower', role: 'bank' },
    { siteId: 'site_cinder_border_signal_pyre', archetype: 'BlightedWatchtowerSignalPyre', role: 'perimeter' },
  ];
  const cinderSites = [];
  for (let sIdx = 0; sIdx < cinderSpecs.length; sIdx++) {
    const sp = cinderSpecs[sIdx];
    const arch = getHostileStrongholdArchetype(sp.archetype);
    const r = arch.footprintRadius;
    let best = null;
    for (let i = 0; i < cinderCands.length; i++) {
      const gx = cinderCands[i].x;
      const gz = cinderCands[i].z;
      const dDom = Math.hypot(gx - mCinder.x, gz - mCinder.z);
      if (dDom > (mCinder.falloffRadius || 218) + 32) continue;
      if (!isClearSafe(gx, gz, r, false) || !isClearPlaced(gx, gz, r, 26)) continue;
      const lavaD = computeVolcanoLavaClearanceM(macroGraph, gx, gz);
      if (lavaD < r + 9.0) continue;
      const sl = sampleFootprintRelief(macroGraph, gx, gz, Math.min(14.5, r * 0.72));
      if (sl.relief > (arch.tier === 'stronghold' ? 11.8 : 8.8)) continue;
      const ti = macroGraph.sampleMacro(gx, gz);
      if (!ti || ti.macroZone !== 'active_volcano') continue;
      if (!isMacroFootprintDryAndClear(macroGraph, gx, gz, r + 3.5, true)) continue;

      let score = -sl.relief * 2.2 - dDom * 0.10;
      if (sp.role === 'core') {
        score += -dDom * 0.88 + Math.min(46, sl.centerH) * 0.70 - Math.abs(lavaD - (r + 18)) * 0.35;
      } else if (sp.role === 'rim') {
        score += Math.min(48, sl.centerH) * 0.95 - Math.abs(lavaD - (r + 16)) * 0.45 - dDom * 0.18;
      } else if (sp.role === 'bank') {
        score += -Math.abs(lavaD - (r + 13.5)) * 0.92 + Math.min(38, sl.centerH) * 0.35;
      } else {
        score += -Math.abs(dDom - (mCinder.radius || 158) * 0.85) * 0.48;
      }
      if (!best || score > best.score) {
        best = {
          siteId: sp.siteId,
          archetype: sp.archetype,
          x: gx,
          y: sl.foundationY,
          z: gz,
          yawRad: Number(Math.atan2(gx - volc.cx, gz - volc.cz).toFixed(4)),
          macroZone: 'active_volcano',
          lavaClearanceM: Number(lavaD.toFixed(2)),
          r,
          score,
        };
      }
    }
    placedSites.push(best);
    cinderSites.push(best);
  }

  // 2. BLACKSAIL CORSAIR SYNDICATE: 3 Southern Ocean Coastal Reef / Sea-Cliff Water's Edge Monuments (y in 3.8m..7.5m)
  const mBlack = macroByFaction.get('blacksail_corsair_syndicate') || { x: -383, z: 860, radius: 112, falloffRadius: 155, id: 'domain_blacksail_pirate_fleet' };
  const blackCoastSpecs = [
    { siteId: 'site_blacksail_shipwreck_fort', archetype: 'ShipwreckCorsairSeaFort', targetH: 4.95, isCore: true },
    { siteId: 'site_blacksail_smuggler_beacon', archetype: 'SmugglerCliffsideBeaconCave', targetH: 6.55, isCore: false },
    { siteId: 'site_blacksail_rum_distillery', archetype: 'CorsairSmugglerRumDistillery', targetH: 5.45, isCore: false },
  ];
  // Pre-collect coastal water-edge bench points once (coarse 15x12 band filter + fine 5x4 coastal refinement)
  const blackPrecomputedBenches = [];
  const bxMin = Math.round(mBlack.x - 240);
  const bxMax = Math.round(mBlack.x + 240);
  const bzMin = Math.round(mBlack.z - 190);
  const bzMax = Math.round(mBlack.z + 110);
  for (let cgx = bxMin; cgx <= bxMax; cgx += 15) {
    for (let cgz = bzMin; cgz <= bzMax; cgz += 12) {
      const ch = Number(macroGraph.getHeightAt(cgx + 5, cgz + 4));
      if (ch < SEA_LEVEL_Y - 3.5 || ch > 14.5) continue;
      for (let ox = 0; ox < 15; ox += 5) {
        const gx = cgx + ox;
        if (gx > bxMax) break;
        for (let oz = 0; oz < 12; oz += 4) {
          const gz = cgz + oz;
          if (gz > bzMax) break;
          const h0 = Number(macroGraph.getHeightAt(gx, gz));
          if (h0 < SEA_LEVEL_Y + 0.35 || h0 > 7.30) continue;
          const ti = macroGraph.sampleMacro(gx, gz);
          if (!ti || ti.isOcean || ti.isWater || ti.isLava || ti.macroZone !== 'ocean_coast') continue;

          const hE = macroGraph.getHeightAt(gx + 10, gz);
          const hW = macroGraph.getHeightAt(gx - 10, gz);
          const hS = macroGraph.getHeightAt(gx, gz + 10);
          const hN = macroGraph.getHeightAt(gx, gz - 10);
          const dxSea = hW - hE;
          const dzSea = hN - hS;
          const gLen = Math.hypot(dxSea, dzSea) || 1.0;
          const sx = dxSea / gLen;
          const sz = dzSea / gLen;

          const seaProbe = macroGraph.sampleMacro(gx + sx * 20.0, gz + sz * 20.0);
          if (!seaProbe || !seaProbe.isOcean) continue;
          const landProbe = macroGraph.sampleMacro(gx - sx * 14.0, gz - sz * 14.0);
          if (!landProbe || landProbe.isOcean || landProbe.height < SEA_LEVEL_Y + 0.95) continue;

          blackPrecomputedBenches.push({
            gx,
            gz,
            h0,
            yawRad: Number(Math.atan2(sx, sz).toFixed(4)),
            dDom: Math.hypot(gx - mBlack.x, gz - mBlack.z),
          });
        }
      }
    }
  }

  const blackSites = [];
  for (let sIdx = 0; sIdx < blackCoastSpecs.length; sIdx++) {
    const sp = blackCoastSpecs[sIdx];
    const arch = getHostileStrongholdArchetype(sp.archetype);
    const r = arch.footprintRadius;
    let best = null;
    for (let i = 0; i < blackPrecomputedBenches.length; i++) {
      const b = blackPrecomputedBenches[i];
      if (!isClearSafe(b.gx, b.gz, r, false) || !isClearPlaced(b.gx, b.gz, r, 40)) continue;
      const score = -b.dDom * (sp.isCore ? 0.65 : 0.22) - Math.abs(b.h0 - sp.targetH) * 6.0;
      if (!best || score > best.score) {
        best = {
          siteId: sp.siteId,
          archetype: sp.archetype,
          x: b.gx,
          y: Number(clamp(b.h0, SEA_LEVEL_Y + 0.25, 7.35).toFixed(2)),
          z: b.gz,
          yawRad: b.yawRad,
          macroZone: 'ocean_coast',
          coastalWaterEdge: true,
          r,
          score,
        };
      }
    }
    placedSites.push(best);
    blackSites.push(best);
  }

  // 3. FROSTBONE GIANT CLAN: Northern Permanent-Snowline Glacial Cirques (snow_mountain, y >= 32.0m)
  const mFrost = macroByFaction.get('frostbone_giant_clan') || { x: -675, z: -965, radius: 146, falloffRadius: 201, id: 'domain_frostbone_troll_clan' };
  const frostCands = buildRadialCandidates(mFrost.x, mFrost.z, (mFrost.falloffRadius || 201) - 4, 14, 24);
  const frostSpecs = [
    { siteId: 'site_frostbone_mammoth_bastion', archetype: 'MammothRibGlacialBastion', role: 'core' },
    { siteId: 'site_frostbone_frozen_shipwreck', archetype: 'FrostboneFrozenShipwreckCamp', role: 'mid' },
    { siteId: 'site_frostbone_blizzard_shrine', archetype: 'FrostTotemBlizzardShrine', role: 'mid' },
    { siteId: 'site_frostbone_wyvern_roost', archetype: 'BonePileWyvernRoost', role: 'mid' },
    { siteId: 'site_frostbone_border_pyre', archetype: 'BlightedWatchtowerSignalPyre', role: 'perimeter' },
  ];
  const frostSites = [];
  for (let sIdx = 0; sIdx < frostSpecs.length; sIdx++) {
    const sp = frostSpecs[sIdx];
    const arch = getHostileStrongholdArchetype(sp.archetype);
    const r = arch.footprintRadius;
    let best = null;
    for (let i = 0; i < frostCands.length; i++) {
      const gx = frostCands[i].x;
      const gz = frostCands[i].z;
      if (!isClearSafe(gx, gz, r, false) || !isClearPlaced(gx, gz, r, 28)) continue;
      const sl = sampleFootprintRelief(macroGraph, gx, gz, Math.min(14.0, r * 0.70));
      if (sl.centerH < PERMANENT_SNOWLINE_Y + 3.0 || sl.minH < PERMANENT_SNOWLINE_Y + 0.8) continue;
      if (sl.relief > (sp.role === 'core' ? 9.8 : 8.6)) continue;
      const ti = macroGraph.sampleMacro(gx, gz);
      if (!ti || ti.macroZone !== 'snow_mountain') continue;
      if (!isMacroFootprintDryAndClear(macroGraph, gx, gz, r + 2.0, true)) continue;

      const dDom = Math.hypot(gx - mFrost.x, gz - mFrost.z);
      const targetD = sp.role === 'core' ? 0.0 : (sp.role === 'perimeter' ? (mFrost.radius || 146) * 0.82 : (mFrost.radius || 146) * 0.54);
      const score = -Math.abs(dDom - targetD) * 0.55 - sl.relief * 2.5;
      if (!best || score > best.score) {
        best = {
          siteId: sp.siteId,
          archetype: sp.archetype,
          x: gx,
          y: Number(Math.max(PERMANENT_SNOWLINE_Y + 0.6, sl.foundationY).toFixed(2)),
          z: gz,
          yawRad: Number((0.18 + sIdx * 0.45).toFixed(4)),
          macroZone: 'snow_mountain',
          r,
          score,
        };
      }
    }
    placedSites.push(best);
    frostSites.push(best);
  }

  // 4. REDFANG ORC HORDE: Western Alpine Mountain Ravines (4 mountain strongholds/outposts)
  const mRed = macroByFaction.get('redfang_orc_horde') || { x: -1068, z: 206, radius: 136, falloffRadius: 188, id: 'domain_redfang_orc_legion' };
  const redCands = buildRadialCandidates(mRed.x, mRed.z, (mRed.falloffRadius || 188) - 4, 14, 24);
  const redSpecs = [
    { siteId: 'site_redfang_warlord_fortress', archetype: 'OrcishWarlordTimberFortress', role: 'core' },
    { siteId: 'site_redfang_wardrum_arena', archetype: 'OrcishWarDrumArenaPit', role: 'mid' },
    { siteId: 'site_redfang_wolf_watchtower', archetype: 'GoblinWolfPenWatchtower', role: 'mid' },
    { siteId: 'site_redfang_siege_camp', archetype: 'SiegeTrebuchetEncampment', role: 'perimeter' },
  ];
  const redSites = [];
  for (let sIdx = 0; sIdx < redSpecs.length; sIdx++) {
    const sp = redSpecs[sIdx];
    const arch = getHostileStrongholdArchetype(sp.archetype);
    const r = arch.footprintRadius;
    let best = null;
    for (let i = 0; i < redCands.length; i++) {
      const gx = redCands[i].x;
      const gz = redCands[i].z;
      if (!isClearSafe(gx, gz, r, false) || !isClearPlaced(gx, gz, r, 28)) continue;
      const sl = sampleFootprintRelief(macroGraph, gx, gz, Math.min(14.0, r * 0.70));
      if (sl.relief > (sp.role === 'core' ? 9.8 : 8.6)) continue;
      const ti = macroGraph.sampleMacro(gx, gz);
      if (!ti || ti.macroZone !== 'alpine_mountain') continue;
      if (!isMacroFootprintDryAndClear(macroGraph, gx, gz, r + 2.0, true)) continue;

      const dDom = Math.hypot(gx - mRed.x, gz - mRed.z);
      const targetD = sp.role === 'core' ? 0.0 : (sp.role === 'perimeter' ? (mRed.radius || 136) * 0.78 : (mRed.radius || 136) * 0.52);
      const score = -Math.abs(dDom - targetD) * 0.55 - sl.relief * 2.5;
      if (!best || score > best.score) {
        best = {
          siteId: sp.siteId,
          archetype: sp.archetype,
          x: gx,
          y: sl.foundationY,
          z: gz,
          yawRad: Number((1.35 + sIdx * 0.38).toFixed(4)),
          macroZone: 'alpine_mountain',
          r,
          score,
        };
      }
    }
    placedSites.push(best);
    redSites.push(best);
  }

  // 5. SUNKEN-BELL SCOURGE: Southern Dark Lowland Marshes (5 necropolis sites, y in 4.1m..11.8m)
  const mSunk = macroByFaction.get('sunken_bell_scourge') || { x: -156, z: 477, radius: 124, falloffRadius: 171, id: 'domain_sunken_bell_scourge' };
  const sunkCands = buildRadialCandidates(mSunk.x, mSunk.z, (mSunk.falloffRadius || 171) - 4, 12, 24);
  const sunkSpecs = [
    { siteId: 'site_sunken_bell_mausoleum', archetype: 'BlightedNecropolisMausoleum', role: 'core' },
    { siteId: 'site_scourge_hanging_belfry', archetype: 'SunkenBellHangingBelfry', role: 'mid' },
    { siteId: 'site_scourge_ossuary_chapel', archetype: 'UndeadBoneOssuaryChapel', role: 'mid' },
    { siteId: 'site_scourge_plague_cauldron', archetype: 'PlagueCauldronAltarRuins', role: 'mid' },
    { siteId: 'site_scourge_inquisitor_keep', archetype: 'DarkInquisitorPrisonTower', role: 'perimeter' },
  ];
  const sunkSites = [];
  for (let sIdx = 0; sIdx < sunkSpecs.length; sIdx++) {
    const sp = sunkSpecs[sIdx];
    const arch = getHostileStrongholdArchetype(sp.archetype);
    const r = arch.footprintRadius;
    let best = null;
    for (let i = 0; i < sunkCands.length; i++) {
      const gx = sunkCands[i].x;
      const gz = sunkCands[i].z;
      if (!isClearSafe(gx, gz, r, false) || !isClearPlaced(gx, gz, r, 24)) continue;
      const sl = sampleFootprintRelief(macroGraph, gx, gz, Math.min(13.0, r * 0.70));
      if (sl.centerH < 4.10 || sl.centerH > 12.20 || sl.relief > 4.0) continue;
      if (!isMacroFootprintDryAndClear(macroGraph, gx, gz, r + 3.8, true)) continue;
      const ti = macroGraph.sampleMacro(gx, gz);

      const dDom = Math.hypot(gx - mSunk.x, gz - mSunk.z);
      const targetD = sp.role === 'core' ? 0.0 : (sp.role === 'perimeter' ? (mSunk.radius || 124) * 0.78 : (mSunk.radius || 124) * 0.50);
      const score = -Math.abs(dDom - targetD) * 0.55 - sl.relief * 3.0;
      if (!best || score > best.score) {
        best = {
          siteId: sp.siteId,
          archetype: sp.archetype,
          x: gx,
          y: sl.foundationY,
          z: gz,
          yawRad: Number((0.12 + sIdx * 0.52).toFixed(4)),
          macroZone: ti ? ti.macroZone : 'alluvial_plain',
          r,
          score,
        };
      }
    }
    placedSites.push(best);
    sunkSites.push(best);
  }

  // 6. HIGHWAY / WAGON-ROAD AMBUSH BARRICADES (6 sites snapped 1:1 onto wagon_road / country_lane segments)
  const roadCandidates = [];
  const rawSegs = Array.isArray(macroGraph.roadSegments) ? macroGraph.roadSegments : [];
  for (let i = 0; i < rawSegs.length; i += 2) {
    const s = rawSegs[i];
    if (!s || (s.roadTier !== 'wagon_road' && s.roadTier !== 'country_lane')) continue;
    if (s.isBridgeSpan || Number(s.segLen || 0) < 4.5) continue;
    const mx = (s.ax + s.bx) * 0.5;
    const mz = (s.az + s.bz) * 0.5;
    if (!isClearSafe(mx, mz, 13.5, true)) continue;
    const h0 = Number(macroGraph.getHeightAt(mx, mz));
    if (h0 < SEA_LEVEL_Y + 0.35) continue;
    if (!isMacroFootprintDryAndClear(macroGraph, mx, mz, 10.5, false)) continue;
    const rq = macroGraph.queryRoadAt(mx, mz);
    if (!rq || !rq.onRoad || rq.isBridge) continue;
    if (rq.roadTier !== 'wagon_road' && rq.roadTier !== 'country_lane') continue;
    const tx = Number(rq.tangent?.x ?? s.tx ?? 0);
    const tz = Number(rq.tangent?.z ?? s.tz ?? 1);
    roadCandidates.push({
      roadId: rq.roadId || s.roadId,
      roadTier: rq.roadTier,
      x: Number(mx.toFixed(2)),
      z: Number(mz.toFixed(2)),
      y: Number((rq.targetElevation ?? h0).toFixed(2)),
      yawRad: Number(Math.atan2(tx, tz).toFixed(4)),
    });
  }

  const usedRoadIds = new Set();
  const pickSnappedRoadblock = (siteId, archetype, anchorX, anchorZ, preferSouthernMaritime = false) => {
    const arch = getHostileStrongholdArchetype(archetype);
    const r = arch.footprintRadius;
    let best = null;
    for (let i = 0; i < roadCandidates.length; i++) {
      const rc = roadCandidates[i];
      if (!isClearPlaced(rc.x, rc.z, r, 78)) continue;
      if (preferSouthernMaritime && rc.z < 260) continue;
      const dAnchor = Math.hypot(rc.x - anchorX, rc.z - anchorZ);
      const sameRoadPenalty = usedRoadIds.has(rc.roadId) ? 75 : 0;
      const tierBonus = rc.roadTier === 'wagon_road' ? 40 : 0;
      const score = -dAnchor - sameRoadPenalty + tierBonus;
      if (!best || score > best.score) {
        best = {
          siteId,
          archetype,
          x: rc.x,
          y: rc.y,
          z: rc.z,
          yawRad: rc.yawRad,
          roadId: rc.roadId,
          roadTier: rc.roadTier,
          snappedToRoad: true,
          r,
          score,
        };
      }
    }
    if (!best && preferSouthernMaritime) {
      return pickSnappedRoadblock(siteId, archetype, anchorX, anchorZ, false);
    }
    if (best && best.roadId) usedRoadIds.add(best.roadId);
    if (best) placedSites.push(best);
    return best;
  };

  redSites.push(pickSnappedRoadblock('site_redfang_highway_ambush', 'HighwayRaiderambushBarricade', mRed.x, mRed.z, false));
  redSites.push(pickSnappedRoadblock('site_redfang_captured_caravan', 'RaiderCapturedCaravanStockade', mRed.x, mRed.z, false));
  sunkSites.push(pickSnappedRoadblock('site_scourge_gallows_crossroads', 'CursedGallowsCrossroads', mSunk.x, mSunk.z, true));
  blackSites.push(pickSnappedRoadblock('site_blacksail_forest_roadblock', 'HighwayRaiderambushBarricade', mBlack.x, mBlack.z, true));
  blackSites.push(pickSnappedRoadblock('site_blacksail_captured_caravan', 'RaiderCapturedCaravanStockade', mBlack.x, mBlack.z, true));
  blackSites.push(pickSnappedRoadblock('site_blacksail_gallows_post', 'CursedGallowsCrossroads', mBlack.x, mBlack.z, true));

  const formatSiteSpec = (s) => Object.freeze({
    siteId: s.siteId,
    archetype: s.archetype,
    x: s.x,
    y: s.y,
    z: s.z,
    yawRad: s.yawRad,
    macroZone: s.macroZone || null,
    coastalWaterEdge: Boolean(s.coastalWaterEdge),
    snappedToRoad: Boolean(s.snappedToRoad),
    roadId: s.roadId || null,
    roadTier: s.roadTier || null,
  });

  const makeDomainSpec = (domainId, factionId, macroDom, nameZh, nameEn, siteList) => {
    const validSites = siteList.filter(Boolean);
    const radius = Number(macroDom.radius || 136);
    const falloffRadius = Number(macroDom.falloffRadius || Math.round(radius * 1.38));
    return Object.freeze({
      domainId,
      macroDomainId: macroDom.id || domainId,
      factionId,
      macroFactionId: HOSTILE_TO_MACRO_FACTION_ID[factionId],
      nameZh,
      nameEn,
      centerX: Number(macroDom.x),
      centerY: Number(macroDom.y ?? macroGraph.getHeightAt(macroDom.x, macroDom.z)),
      centerZ: Number(macroDom.z),
      macroRadiusM: radius,
      coreRadiusM: Number((radius * 0.48).toFixed(2)),
      outerRadiusM: falloffRadius,
      stronghold: formatSiteSpec(validSites[0]),
      outposts: Object.freeze(validSites.slice(1).map(formatSiteSpec)),
    });
  };

  const solved = Object.freeze([
    makeDomainSpec(
      'domain_cinder_crown_caldera',
      'cinder_crown_cult',
      mCinder,
      '烬冠黑曜熔岩深渊领',
      'Cinder-Crown Obsidian Caldera Domain',
      cinderSites
    ),
    makeDomainSpec(
      'domain_redfang_badland_ravine',
      'redfang_orc_horde',
      mRed,
      '赤牙西境高山裂谷军团领',
      'Redfang Alpine Ravine War-Domain',
      redSites
    ),
    makeDomainSpec(
      'domain_sunken_bell_necropolis',
      'sunken_bell_scourge',
      mSunk,
      '沉钟幽沼亡灵天灾领',
      'Sunken-Bell Blackmire Scourge Domain',
      sunkSites
    ),
    makeDomainSpec(
      'domain_frostbone_glacial_highlands',
      'frostbone_giant_clan',
      mFrost,
      '霜骸北境冰斗雪山领',
      'Frostbone Glacial Cirque Domain',
      frostSites
    ),
    makeDomainSpec(
      'domain_blacksail_corsair_bay',
      'blacksail_corsair_syndicate',
      mBlack,
      '黑帆南洋暗礁海湾劫掠领',
      'Blacksail Reef-Cove Corsair Domain',
      blackSites
    ),
  ]);

  let gMap = _SOLVED_MACRO_DOMAIN_CACHE.get(macroGraph);
  if (!gMap) {
    gMap = new Map();
    _SOLVED_MACRO_DOMAIN_CACHE.set(macroGraph, gMap);
  }
  gMap.set(extraSafeKey, solved);
  if (seedCacheKey) {
    if (_SOLVED_SEED_DOMAIN_CACHE.size >= 16) {
      const oldestKey = _SOLVED_SEED_DOMAIN_CACHE.keys().next().value;
      _SOLVED_SEED_DOMAIN_CACHE.delete(oldestKey);
    }
    _SOLVED_SEED_DOMAIN_CACHE.set(seedCacheKey, solved);
  }
  return solved;
}

// Canonical 1:1 MacroWorldGraph ('cinder-crown-sword-coast') pre-solved domain table for instant zero-latency import
export const DEFAULT_HOSTILE_FACTION_DOMAINS = Object.freeze([
  Object.freeze({
    domainId: "domain_cinder_crown_caldera",
    macroDomainId: "domain_cinder_abyss_cult",
    factionId: "cinder_crown_cult",
    macroFactionId: "faction_cinder_abyss_cult",
    nameZh: "烬冠黑曜熔岩深渊领",
    nameEn: "Cinder-Crown Obsidian Caldera Domain",
    centerX: 888,
    centerY: 33.25,
    centerZ: -624,
    macroRadiusM: 158,
    coreRadiusM: 75.84,
    outerRadiusM: 218,
    stronghold: Object.freeze({
      siteId: "site_cinder_citadel_prime",
      archetype: "ObsidianSacrificialCitadel",
      x: 893,
      y: 33.82,
      z: -627,
      yawRad: -0.3948,
      macroZone: "active_volcano",
      coastalWaterEdge: false,
      snappedToRoad: false,
      roadId: null,
      roadTier: null,
    }),
    outposts: Object.freeze([
      Object.freeze({
        siteId: "site_cinder_hellgate_portal",
        archetype: "CinderObsidianHellgatePortal",
        x: 956,
        y: 44.44,
        z: -673,
        yawRad: -0.1159,
        macroZone: "active_volcano",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_cinder_chain_pylon",
        archetype: "AbyssalChainCorruptionPylon",
        x: 806,
        y: 32.29,
        z: -644,
        yawRad: -0.762,
        macroZone: "active_volcano",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_cinder_slave_mine",
        archetype: "VolcanicSlaveMineDerrick",
        x: 864,
        y: 40.68,
        z: -690,
        yawRad: -0.7016,
        macroZone: "active_volcano",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_cinder_prison_tower",
        archetype: "DarkInquisitorPrisonTower",
        x: 1006,
        y: 32.1,
        z: -614,
        yawRad: 0.1596,
        macroZone: "active_volcano",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_cinder_border_signal_pyre",
        archetype: "BlightedWatchtowerSignalPyre",
        x: 994,
        y: 30.45,
        z: -548,
        yawRad: 0.0773,
        macroZone: "active_volcano",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
    ]),
  }),
  Object.freeze({
    domainId: "domain_redfang_badland_ravine",
    macroDomainId: "domain_redfang_orc_legion",
    factionId: "redfang_orc_horde",
    macroFactionId: "faction_redfang_orc_legion",
    nameZh: "赤牙西境高山裂谷军团领",
    nameEn: "Redfang Alpine Ravine War-Domain",
    centerX: -1068,
    centerY: 46,
    centerZ: 206,
    macroRadiusM: 136,
    coreRadiusM: 65.28,
    outerRadiusM: 188,
    stronghold: Object.freeze({
      siteId: "site_redfang_warlord_fortress",
      archetype: "OrcishWarlordTimberFortress",
      x: -1061,
      y: 37.93,
      z: 218,
      yawRad: 1.35,
      macroZone: "alpine_mountain",
      coastalWaterEdge: false,
      snappedToRoad: false,
      roadId: null,
      roadTier: null,
    }),
    outposts: Object.freeze([
      Object.freeze({
        siteId: "site_redfang_wardrum_arena",
        archetype: "OrcishWarDrumArenaPit",
        x: -1007,
        y: 33.79,
        z: 171,
        yawRad: 1.73,
        macroZone: "alpine_mountain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_redfang_wolf_watchtower",
        archetype: "GoblinWolfPenWatchtower",
        x: -1111,
        y: 34.47,
        z: 151,
        yawRad: 2.11,
        macroZone: "alpine_mountain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_redfang_siege_camp",
        archetype: "SiegeTrebuchetEncampment",
        x: -1174,
        y: 33.34,
        z: 169,
        yawRad: 2.49,
        macroZone: "alpine_mountain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_redfang_highway_ambush",
        archetype: "HighwayRaiderambushBarricade",
        x: -663.16,
        y: 14.64,
        z: 333.2,
        yawRad: -0.4,
        macroZone: null,
        coastalWaterEdge: false,
        snappedToRoad: true,
        roadId: "wagon_ironvein_to_redcopper_mine",
        roadTier: "wagon_road",
      }),
      Object.freeze({
        siteId: "site_redfang_captured_caravan",
        archetype: "RaiderCapturedCaravanStockade",
        x: -792.76,
        y: 27.71,
        z: -137.65,
        yawRad: -2.2629,
        macroZone: null,
        coastalWaterEdge: false,
        snappedToRoad: true,
        roadId: "wagon_ironvein_to_plateau_hub",
        roadTier: "wagon_road",
      }),
    ]),
  }),
  Object.freeze({
    domainId: "domain_sunken_bell_necropolis",
    macroDomainId: "domain_sunken_bell_scourge",
    factionId: "sunken_bell_scourge",
    macroFactionId: "faction_sunken_bell_scourge",
    nameZh: "沉钟幽沼亡灵天灾领",
    nameEn: "Sunken-Bell Blackmire Scourge Domain",
    centerX: -156,
    centerY: 7.25,
    centerZ: 477,
    macroRadiusM: 124,
    coreRadiusM: 59.52,
    outerRadiusM: 171,
    stronghold: Object.freeze({
      siteId: "site_sunken_bell_mausoleum",
      archetype: "BlightedNecropolisMausoleum",
      x: -147,
      y: 6.62,
      z: 469,
      yawRad: 0.12,
      macroZone: "alluvial_plain",
      coastalWaterEdge: false,
      snappedToRoad: false,
      roadId: null,
      roadTier: null,
    }),
    outposts: Object.freeze([
      Object.freeze({
        siteId: "site_scourge_hanging_belfry",
        archetype: "SunkenBellHangingBelfry",
        x: -127,
        y: 8.21,
        z: 530,
        yawRad: 0.64,
        macroZone: "alluvial_plain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_scourge_ossuary_chapel",
        archetype: "UndeadBoneOssuaryChapel",
        x: -209,
        y: 11.32,
        z: 449,
        yawRad: 1.16,
        macroZone: "rolling_hills",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_scourge_plague_cauldron",
        archetype: "PlagueCauldronAltarRuins",
        x: -85,
        y: 5.68,
        z: 488,
        yawRad: 1.68,
        macroZone: "alluvial_plain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_scourge_inquisitor_keep",
        archetype: "DarkInquisitorPrisonTower",
        x: -92,
        y: 6.42,
        z: 405,
        yawRad: 2.2,
        macroZone: "alluvial_plain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_scourge_gallows_crossroads",
        archetype: "CursedGallowsCrossroads",
        x: 308.07,
        y: 6.06,
        z: 564.25,
        yawRad: 0.2306,
        macroZone: null,
        coastalWaterEdge: false,
        snappedToRoad: true,
        roadId: "wagon_whitebirch_to_coralwatch",
        roadTier: "wagon_road",
      }),
    ]),
  }),
  Object.freeze({
    domainId: "domain_frostbone_glacial_highlands",
    macroDomainId: "domain_frostbone_troll_clan",
    factionId: "frostbone_giant_clan",
    macroFactionId: "faction_frostbone_troll_clan",
    nameZh: "霜骸北境冰斗雪山领",
    nameEn: "Frostbone Glacial Cirque Domain",
    centerX: -675,
    centerY: 59.75,
    centerZ: -965,
    macroRadiusM: 146,
    coreRadiusM: 70.08,
    outerRadiusM: 201,
    stronghold: Object.freeze({
      siteId: "site_frostbone_mammoth_bastion",
      archetype: "MammothRibGlacialBastion",
      x: -680,
      y: 55.68,
      z: -978,
      yawRad: 0.18,
      macroZone: "snow_mountain",
      coastalWaterEdge: false,
      snappedToRoad: false,
      roadId: null,
      roadTier: null,
    }),
    outposts: Object.freeze([
      Object.freeze({
        siteId: "site_frostbone_frozen_shipwreck",
        archetype: "FrostboneFrozenShipwreckCamp",
        x: -740,
        y: 41.22,
        z: -912,
        yawRad: 0.63,
        macroZone: "snow_mountain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_frostbone_blizzard_shrine",
        archetype: "FrostTotemBlizzardShrine",
        x: -658,
        y: 51.53,
        z: -883,
        yawRad: 1.08,
        macroZone: "snow_mountain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_frostbone_wyvern_roost",
        archetype: "BonePileWyvernRoost",
        x: -618,
        y: 43.37,
        z: -1026,
        yawRad: 1.53,
        macroZone: "snow_mountain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_frostbone_border_pyre",
        archetype: "BlightedWatchtowerSignalPyre",
        x: -627,
        y: 44.41,
        z: -1081,
        yawRad: 1.98,
        macroZone: "snow_mountain",
        coastalWaterEdge: false,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
    ]),
  }),
  Object.freeze({
    domainId: "domain_blacksail_corsair_bay",
    macroDomainId: "domain_blacksail_pirate_fleet",
    factionId: "blacksail_corsair_syndicate",
    macroFactionId: "faction_blacksail_pirate_fleet",
    nameZh: "黑帆南洋暗礁海湾劫掠领",
    nameEn: "Blacksail Reef-Cove Corsair Domain",
    centerX: -383,
    centerY: 4.3999999999999995,
    centerZ: 860,
    macroRadiusM: 112,
    coreRadiusM: 53.76,
    outerRadiusM: 155,
    stronghold: Object.freeze({
      siteId: "site_blacksail_shipwreck_fort",
      archetype: "ShipwreckCorsairSeaFort",
      x: -393,
      y: 4.99,
      z: 782,
      yawRad: 0.3422,
      macroZone: "ocean_coast",
      coastalWaterEdge: true,
      snappedToRoad: false,
      roadId: null,
      roadTier: null,
    }),
    outposts: Object.freeze([
      Object.freeze({
        siteId: "site_blacksail_smuggler_beacon",
        archetype: "SmugglerCliffsideBeaconCave",
        x: -473,
        y: 6.42,
        z: 810,
        yawRad: -0.5908,
        macroZone: "ocean_coast",
        coastalWaterEdge: true,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_blacksail_rum_distillery",
        archetype: "CorsairSmugglerRumDistillery",
        x: -308,
        y: 6.52,
        z: 774,
        yawRad: 0.0047,
        macroZone: "ocean_coast",
        coastalWaterEdge: true,
        snappedToRoad: false,
        roadId: null,
        roadTier: null,
      }),
      Object.freeze({
        siteId: "site_blacksail_forest_roadblock",
        archetype: "HighwayRaiderambushBarricade",
        x: 398.99,
        y: 4.6,
        z: 749.78,
        yawRad: 0.9695,
        macroZone: null,
        coastalWaterEdge: false,
        snappedToRoad: true,
        roadId: "wagon_seagull_to_coralwatch_port",
        roadTier: "wagon_road",
      }),
      Object.freeze({
        siteId: "site_blacksail_captured_caravan",
        archetype: "RaiderCapturedCaravanStockade",
        x: 559.86,
        y: 4.62,
        z: 787.54,
        yawRad: 1.92,
        macroZone: null,
        coastalWaterEdge: false,
        snappedToRoad: true,
        roadId: "wagon_seagull_to_coralwatch_port",
        roadTier: "wagon_road",
      }),
      Object.freeze({
        siteId: "site_blacksail_gallows_post",
        archetype: "CursedGallowsCrossroads",
        x: 397.18,
        y: 6.04,
        z: 310.99,
        yawRad: -1.0463,
        macroZone: null,
        coastalWaterEdge: false,
        snappedToRoad: true,
        roadId: "wagon_whitebirch_to_coralwatch",
        roadTier: "wagon_road",
      }),
    ]),
  }),
]);

/* ============================================================================
 * 9. HOSTILE DOMAIN STREAMING & ATMOSPHERE DIRECTOR: HostileDomainDirector3D
 * ========================================================================== */

export class HostileDomainDirector3D {
  constructor(options = {}) {
    const isDirectMacroGraph =
      options &&
      typeof options.sampleMacro === 'function' &&
      typeof options.getHostileFactionDomains === 'function';
    const opts = isDirectMacroGraph ? { macroWorld: options } : (options || {});

    const explicitGraph = opts.macroWorld || opts.macroGraph || null;
    this.seed = String(opts.seed || explicitGraph?.seed || CANONICAL_MACRO_WORLD_SEED);

    if (explicitGraph) {
      this.macroGraph = explicitGraph;
    } else if (opts.disableAutoMacroWorld === true) {
      this.macroGraph = null;
    } else {
      this.macroGraph =
        typeof MacroWorldGraph.getShared === 'function'
          ? MacroWorldGraph.getShared(this.seed)
          : new MacroWorldGraph(this.seed);
    }
    this.macroWorld = this.macroGraph;

    this.scene = opts.scene || null;
    this.heightSampler = typeof opts.heightSampler === 'function'
      ? opts.heightSampler
      : (this.macroGraph && typeof this.macroGraph.getHeightAt === 'function'
        ? (wx, wz) => this.macroGraph.getHeightAt(wx, wz)
        : () => 5.0);

    this.chunkSizeM = Math.max(8.0, Number(opts.chunkSizeM ?? HOSTILE_CHUNK_SIZE_M));
    this.loadRadiusM = Math.max(64.0, Number(opts.loadRadiusM ?? 235.0));
    this.unloadRadiusM = Math.max(this.loadRadiusM + 32.0, Number(opts.unloadRadiusM ?? 305.0));
    this.enableLights = opts.enableLights !== false;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'HostileFactionsAndDarkDomains3D';
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.rootGroup);
    }

    this._elapsedSec = 0;
    this._focusX = 0;
    this._focusZ = 0;

    this.domains = [];
    this.domainMap = new Map();
    this.sites = [];
    this.siteMap = new Map();
    this.chunkToSiteIds = new Map();
    this.loadedSites = new Map();
    this._allExclusionZones = [];
    this._peacefulAtmosphereZones = [];

    this._initializeDomains(opts.customDomains, opts.extraSafeAnchors);
  }

  _collectProtectedSafeZones(extraSafeAnchors = []) {
    if (this.macroGraph) {
      const macroZones = buildMacroSafeZonesList(this.macroGraph, extraSafeAnchors);
      return macroZones.map((z) => ({
        id: z.id,
        x: z.x,
        z: z.z,
        safeClearanceM: z.roadblockClearM,
        monumentClearanceM: z.monumentClearM,
        atmosphereZeroRadiusM: z.atmosphereZeroRadiusM || 0,
      }));
    }
    const zones = PROTECTED_PEACEFUL_ZONES.map((z) => ({
      ...z,
      monumentClearanceM: z.safeClearanceM,
      atmosphereZeroRadiusM: z.atmosphereZeroRadiusM || 0,
    }));
    if (Array.isArray(extraSafeAnchors)) {
      for (const sa of extraSafeAnchors) {
        if (sa && typeof sa.x === 'number' && typeof sa.z === 'number') {
          const clr = Math.max(80, Number(sa.safeClearanceM ?? sa.radius ?? 120));
          zones.push({
            id: sa.id || 'extra_safe_zone',
            x: sa.x,
            z: sa.z,
            safeClearanceM: clr,
            monumentClearanceM: clr,
            atmosphereZeroRadiusM: Number(sa.atmosphereZeroRadiusM ?? 0),
          });
        }
      }
    }
    return zones;
  }

  _sanitizeCoordinatesAgainstSafeZones(x, z, safeZones, minHalfWorld = 1320, isRoadblock = false) {
    const bound = this.macroGraph?.halfSize
      ? Math.max(940, Number(this.macroGraph.halfSize) - 80)
      : minHalfWorld;
    let wx = clamp(Number(x) || 0, -bound, bound);
    let wz = clamp(Number(z) || 0, -bound, bound);
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < safeZones.length; i++) {
        const sz = safeZones[i];
        const req = isRoadblock ? sz.safeClearanceM : (sz.monumentClearanceM || sz.safeClearanceM);
        const dx = wx - sz.x;
        const dz = wz - sz.z;
        const dist = Math.hypot(dx, dz);
        if (dist < req) {
          const push = req - dist + 18.0;
          const nx = dist > 1e-3 ? dx / dist : 0.7071;
          const nz = dist > 1e-3 ? dz / dist : -0.7071;
          wx = clamp(wx + nx * push, -bound, bound);
          wz = clamp(wz + nz * push, -bound, bound);
        }
      }
    }
    return { x: wx, z: wz };
  }

  _resolveRawDomainSpecs(customDomains, extraSafeAnchors) {
    if (Array.isArray(customDomains) && customDomains.length > 0) {
      return { specs: customDomains, preSolvedFromMacro: false };
    }
    if (this.macroGraph && typeof this.macroGraph.sampleMacro === 'function') {
      return {
        specs: solveCausalHostileDomainsFromMacroWorld(this.macroGraph, extraSafeAnchors),
        preSolvedFromMacro: true,
      };
    }
    return { specs: DEFAULT_HOSTILE_FACTION_DOMAINS, preSolvedFromMacro: true };
  }

  _sampleFoundationGroundY(wx, wz, spanM) {
    const r = Math.min(22.0, spanM * 0.48);
    const d = r * 0.74;
    const h0 = Number(this.heightSampler(wx, wz)) || 0;
    const pts = [
      [r, 0], [-r, 0], [0, r], [0, -r],
      [d, d], [-d, d], [d, -d], [-d, -d],
    ];
    let minH = h0;
    let sumH = h0 * 2.0;
    for (let i = 0; i < pts.length; i++) {
      const h = Number(this.heightSampler(wx + pts[i][0], wz + pts[i][1]));
      const val = Number.isFinite(h) ? h : h0;
      if (val < minH) minH = val;
      sumH += val;
    }
    const avgH = sumH / (pts.length + 2.0);
    return Math.min(avgH, minH + FOUNDATION_SKIRT_DEPTH_M - 0.25);
  }

  _initializeDomains(customDomains, extraSafeAnchors) {
    const safeZones = this._collectProtectedSafeZones(extraSafeAnchors);
    this._peacefulAtmosphereZones = safeZones.filter((z) => (z.atmosphereZeroRadiusM || 0) > 0);
    const { specs: rawDomains, preSolvedFromMacro } = this._resolveRawDomainSpecs(customDomains, extraSafeAnchors);

    for (let dIdx = 0; dIdx < rawDomains.length; dIdx++) {
      const raw = rawDomains[dIdx];
      const faction = getHostileFactionById(raw.factionId || raw.id) || HOSTILE_FACTIONS_CATALOG.cinder_crown_cult;
      const centerPos = preSolvedFromMacro
        ? { x: Number(raw.centerX ?? raw.x ?? 0), z: Number(raw.centerZ ?? raw.z ?? 0) }
        : this._sanitizeCoordinatesAgainstSafeZones(
            raw.centerX ?? raw.x ?? 400,
            raw.centerZ ?? raw.z ?? -700,
            safeZones
          );

      const macroRadiusM = Math.max(64, Number(raw.macroRadiusM ?? raw.radius ?? 136));
      const coreRadiusM = Math.max(40, Number(raw.coreRadiusM ?? macroRadiusM * 0.45));
      const outerRadiusM = Math.max(coreRadiusM + 48, Number(raw.outerRadiusM ?? raw.falloffRadius ?? Math.round(macroRadiusM * 1.38)));

      const domainRecord = {
        domainId: String(raw.domainId || raw.id || `domain_${faction.id}_${dIdx}`),
        macroDomainId: String(raw.macroDomainId || raw.id || `domain_${faction.id}_${dIdx}`),
        factionId: faction.id,
        macroFactionId: HOSTILE_TO_MACRO_FACTION_ID[faction.id],
        faction,
        nameZh: String(raw.nameZh || raw.name || `${faction.shortLabelZh}黑暗领`),
        nameEn: String(raw.nameEn || `${faction.nameEn} Domain`),
        centerX: centerPos.x,
        centerZ: centerPos.z,
        macroRadiusM,
        coreRadiusM,
        outerRadiusM,
        atmosphereProfile: faction.atmosphereProfile,
        siteIds: [],
      };

      this.domains.push(domainRecord);
      this.domainMap.set(domainRecord.domainId, domainRecord);
      if (domainRecord.macroDomainId !== domainRecord.domainId) {
        this.domainMap.set(domainRecord.macroDomainId, domainRecord);
      }

      const shSpec = raw.stronghold || {
        siteId: `${domainRecord.domainId}_stronghold`,
        archetype: faction.primaryStrongholdArchetype,
        x: centerPos.x,
        z: centerPos.z,
        yawRad: 0,
      };
      this._registerSite(domainRecord, shSpec, safeZones, true, 0, preSolvedFromMacro);

      const outposts = Array.isArray(raw.outposts) ? raw.outposts : [];
      for (let oIdx = 0; oIdx < outposts.length; oIdx++) {
        this._registerSite(domainRecord, outposts[oIdx], safeZones, false, oIdx + 1, preSolvedFromMacro);
      }
    }
  }

  _registerSite(domainRecord, rawSite, safeZones, isPrimaryStronghold = false, idx = 0, preSolvedFromMacro = false) {
    const archetypeKey = rawSite.archetype || rawSite.archetypeId || domainRecord.faction.primaryStrongholdArchetype;
    const archetype = getHostileStrongholdArchetype(archetypeKey)
      || getHostileStrongholdArchetype(domainRecord.faction.primaryStrongholdArchetype);
    if (!archetype) return null;

    const isRoadblock = archetype.tier === 'roadblock' || Boolean(rawSite.snappedToRoad);
    const cleanPos = preSolvedFromMacro
      ? { x: Number(rawSite.x ?? domainRecord.centerX), z: Number(rawSite.z ?? domainRecord.centerZ) }
      : this._sanitizeCoordinatesAgainstSafeZones(
          rawSite.x ?? domainRecord.centerX,
          rawSite.z ?? domainRecord.centerZ,
          safeZones,
          1320,
          isRoadblock
        );

    let yawRad = Number(rawSite.yawRad ?? 0);
    let groundY;
    let roadId = rawSite.roadId || null;
    let roadTier = rawSite.roadTier || null;

    if (isRoadblock && this.macroGraph && typeof this.macroGraph.queryRoadAt === 'function') {
      const rq = this.macroGraph.queryRoadAt(cleanPos.x, cleanPos.z);
      if (rq && rq.onRoad) {
        groundY = Number(rq.targetElevation ?? this.heightSampler(cleanPos.x, cleanPos.z));
        if (rq.tangent && (Math.abs(rq.tangent.x) > 1e-4 || Math.abs(rq.tangent.z) > 1e-4) && rawSite.yawRad === undefined) {
          yawRad = Math.atan2(rq.tangent.x, rq.tangent.z);
        }
        roadId = roadId || rq.roadId || null;
        roadTier = roadTier || rq.roadTier || null;
      }
    }

    if (groundY === undefined) {
      if (typeof rawSite.y === 'number' && !this.macroGraph) {
        groundY = rawSite.y;
      } else if (rawSite.coastalWaterEdge) {
        const rawH = Number(this.heightSampler(cleanPos.x, cleanPos.z)) || (SEA_LEVEL_Y + 1.0);
        groundY = clamp(rawH, SEA_LEVEL_Y + 0.20, 7.45);
      } else if (typeof rawSite.y === 'number' && preSolvedFromMacro) {
        groundY = rawSite.y;
      } else {
        groundY = this._sampleFoundationGroundY(cleanPos.x, cleanPos.z, archetype.footprintSpanM);
      }
    }

    const siteId = String(rawSite.siteId || rawSite.id || `${domainRecord.domainId}_site_${idx}`);

    const exclusionZones = archetype.computeWorldExclusionZones(
      cleanPos.x,
      groundY,
      cleanPos.z,
      yawRad,
      siteId
    );

    const auraCoreRadiusM = isRoadblock ? Math.min(archetype.auraCoreRadiusM, 14.0) : archetype.auraCoreRadiusM;
    const auraOuterRadiusM = isRoadblock ? Math.min(archetype.auraOuterRadiusM, 46.0) : archetype.auraOuterRadiusM;
    const auraPeakWeight = isRoadblock ? Math.min(archetype.auraPeakWeight, 0.56) : archetype.auraPeakWeight;

    const site = {
      id: siteId,
      siteId,
      domainId: domainRecord.domainId,
      factionId: domainRecord.factionId,
      macroFactionId: domainRecord.macroFactionId,
      archetypeId: archetype.archetypeId,
      className: archetype.className,
      archetype,
      nameZh: String(rawSite.nameZh || archetype.nameZh),
      nameEn: String(rawSite.nameEn || archetype.nameEn),
      tier: archetype.tier,
      isPrimaryStronghold,
      x: cleanPos.x,
      y: Number(groundY.toFixed(2)),
      z: cleanPos.z,
      yawRad,
      macroZone: rawSite.macroZone || (this.macroGraph?.sampleMacro ? this.macroGraph.sampleMacro(cleanPos.x, cleanPos.z)?.macroZone : null),
      coastalWaterEdge: Boolean(rawSite.coastalWaterEdge),
      snappedToRoad: Boolean(rawSite.snappedToRoad || (isRoadblock && roadId)),
      roadId,
      roadTier,
      spanX: archetype.spanX,
      spanZ: archetype.spanZ,
      radius: archetype.footprintRadius,
      footprintRadius: archetype.footprintRadius,
      auraCoreRadiusM,
      auraOuterRadiusM,
      auraPeakWeight,
      exclusionZones,
      chunkKeys: [],
    };

    this.sites.push(site);
    this.siteMap.set(site.siteId, site);
    domainRecord.siteIds.push(site.siteId);
    this._allExclusionZones.push(...exclusionZones);

    const pad = archetype.footprintRadius + this.chunkSizeM;
    const minCx = Math.floor((site.x - pad) / this.chunkSizeM);
    const maxCx = Math.floor((site.x + pad) / this.chunkSizeM);
    const minCz = Math.floor((site.z - pad) / this.chunkSizeM);
    const maxCz = Math.floor((site.z + pad) / this.chunkSizeM);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const ck = `${cx},${cz}`;
        site.chunkKeys.push(ck);
        let bucket = this.chunkToSiteIds.get(ck);
        if (!bucket) {
          bucket = new Set();
          this.chunkToSiteIds.set(ck, bucket);
        }
        bucket.add(site.siteId);
      }
    }

    return site;
  }

  /* --------------------------------------------------------------------------
   * Streaming Lifecycle (Radius & Chunk Window Compatible)
   * ------------------------------------------------------------------------ */

  instantiateSite(siteId) {
    const site = this.siteMap.get(siteId);
    if (!site) return null;
    const existing = this.loadedSites.get(siteId);
    if (existing) return existing.meshGroup;

    const meshGroup = site.archetype.buildMesh3D({
      seed: `${this.seed}::${site.siteId}`,
      x: site.x,
      y: site.y,
      z: site.z,
      yawRad: site.yawRad,
      enableLights: this.enableLights,
      heightSampler: this.heightSampler,
    });
    meshGroup.userData.siteId = site.siteId;
    meshGroup.userData.domainId = site.domainId;
    meshGroup.userData.factionId = site.factionId;
    meshGroup.userData.macroFactionId = site.macroFactionId;
    meshGroup.userData.roadId = site.roadId;

    this.rootGroup.add(meshGroup);
    this.loadedSites.set(site.siteId, {
      site,
      meshGroup,
      loadedAtSec: this._elapsedSec,
    });
    return meshGroup;
  }

  unloadSite(siteId) {
    const entry = this.loadedSites.get(siteId);
    if (!entry) return false;
    this.rootGroup.remove(entry.meshGroup);
    entry.meshGroup.traverse((node) => {
      if ((node.isMesh || node.isInstancedMesh || node.isLine) && node.geometry) {
        node.geometry.dispose();
      }
    });
    entry.meshGroup.clear();
    this.loadedSites.delete(siteId);
    return true;
  }

  primeAround(px, pz, radiusM = this.loadRadiusM) {
    const hasExplicitRadius = arguments.length >= 3 && Number.isFinite(Number(radiusM));
    const loadR = Math.max(24.0, Number(radiusM) || this.loadRadiusM);
    const unloadR = hasExplicitRadius
      ? Math.max(loadR + 32.0, Math.min(this.unloadRadiusM, loadR + 56.0))
      : Math.max(loadR + 32.0, this.unloadRadiusM);
    return this._streamSitesAround(px, pz, loadR, unloadR);
  }

  updateStreamingAt(wx, wz, customLoadRadiusM = this.loadRadiusM) {
    const loadR = Math.max(32.0, Number(customLoadRadiusM) || this.loadRadiusM);
    const unloadR = Math.max(loadR + 32.0, this.unloadRadiusM);
    return this._streamSitesAround(wx, wz, loadR, unloadR);
  }

  _streamSitesAround(wx, wz, loadR, unloadR) {
    this._focusX = Number(wx) || 0;
    this._focusZ = Number(wz) || 0;

    let loadedCount = 0;
    let unloadedCount = 0;

    for (let i = 0; i < this.sites.length; i++) {
      const site = this.sites[i];
      const dist = Math.hypot(site.x - this._focusX, site.z - this._focusZ);
      const effectiveDist = Math.max(0, dist - site.footprintRadius);
      const isLoaded = this.loadedSites.has(site.siteId);

      if (!isLoaded && effectiveDist <= loadR) {
        this.instantiateSite(site.siteId);
        loadedCount++;
      } else if (isLoaded && effectiveDist > unloadR) {
        this.unloadSite(site.siteId);
        unloadedCount++;
      }
    }

    return {
      activeLoadedSites: this.loadedSites.size,
      newlyLoaded: loadedCount,
      newlyUnloaded: unloadedCount,
    };
  }

  streamForActiveChunks(chunkCoordsOrKeys = []) {
    const wantedSiteIds = new Set();
    for (let i = 0; i < chunkCoordsOrKeys.length; i++) {
      const item = chunkCoordsOrKeys[i];
      const key = typeof item === 'string'
        ? item
        : `${item.cx ?? item.x ?? 0},${item.cz ?? item.z ?? 0}`;
      const bucket = this.chunkToSiteIds.get(key);
      if (bucket) {
        for (const siteId of bucket) {
          wantedSiteIds.add(siteId);
        }
      }
    }

    for (const siteId of wantedSiteIds) {
      if (!this.loadedSites.has(siteId)) {
        this.instantiateSite(siteId);
      }
    }
    for (const loadedId of Array.from(this.loadedSites.keys())) {
      if (!wantedSiteIds.has(loadedId)) {
        this.unloadSite(loadedId);
      }
    }
    return this.loadedSites.size;
  }

  primeAllSites() {
    for (let i = 0; i < this.sites.length; i++) {
      this.instantiateSite(this.sites[i].siteId);
    }
    return this.loadedSites.size;
  }

  update(dt = 0.016, focusX = undefined, focusZ = undefined) {
    const step = clamp(Number(dt) || 0.016, 0.0, 0.25);
    this._elapsedSec += step;
    if (focusX !== undefined && focusZ !== undefined && Number.isFinite(Number(focusX)) && Number.isFinite(Number(focusZ))) {
      this.updateStreamingAt(Number(focusX), Number(focusZ));
    }

    const t = this._elapsedSec;
    let animatedSites = 0;
    let animatedAnchors = 0;
    for (const { meshGroup } of this.loadedSites.values()) {
      const count = updateHostileStructureAnimation(meshGroup, t, step);
      if (count > 0) {
        animatedSites++;
        animatedAnchors += count;
      }
    }
    return {
      elapsedSec: t,
      animatedSites,
      animatedAnchors,
    };
  }

  /* --------------------------------------------------------------------------
   * Smooth Spatial Dark Atmosphere Override Evaluation: evaluateAtmosphereOverrideAt(x, z)
   * Aligned 1:1 with MacroWorldGraph.getHostileAtmosphereInfluenceAt(x, z)
   * Guarantees weight === 0.0 at Starter Gorge (0,0), Sunny Homestead (-24.5,14.5),
   * and all 4 Peaceful Royal Capitals, and 0.92..1.00 inside all 5 Core Strongholds.
   * ------------------------------------------------------------------------ */

  evaluateAtmosphereOverrideAt(x, z) {
    const wx = Number(x) || 0;
    const wz = Number(z) || 0;

    const factionWeights = {
      cinder_crown_cult: 0.0,
      redfang_orc_horde: 0.0,
      sunken_bell_scourge: 0.0,
      frostbone_giant_clan: 0.0,
      blacksail_corsair_syndicate: 0.0,
    };

    // Peaceful Sanctuary Mask: strictly 0.0 inside Starter Gorge, Homesteads & all 4 Royal Capitals
    let peacefulDamping = 1.0;
    for (let i = 0; i < this._peacefulAtmosphereZones.length; i++) {
      const pz = this._peacefulAtmosphereZones[i];
      const zeroR = pz.atmosphereZeroRadiusM || 0;
      if (zeroR <= 0) continue;
      const d = Math.hypot(wx - pz.x, wz - pz.z);
      if (d <= zeroR) {
        peacefulDamping = 0.0;
        break;
      }
      if (d < zeroR + 38.0) {
        peacefulDamping = Math.min(peacefulDamping, quinticSmoothstep(zeroR, zeroR + 38.0, d));
      }
    }

    let nearestDomain = null;
    let minDomainDist = Infinity;
    let nearestSite = null;
    let minSiteDist = Infinity;

    const beltNoise = this.macroGraph && this.macroGraph.biomeBeltNoise;

    for (let i = 0; i < this.domains.length; i++) {
      const dom = this.domains[i];
      const dx = wx - dom.centerX;
      const dz = wz - dom.centerZ;
      const rawDist = Math.hypot(dx, dz);
      if (rawDist < minDomainDist) {
        minDomainDist = rawDist;
        nearestDomain = dom;
      }
      if (peacefulDamping > 0.0 && rawDist < dom.outerRadiusM + 20.0) {
        let effDist = rawDist;
        if (beltNoise && typeof beltNoise.noise2D === 'function') {
          const ang = Math.atan2(dz, dx);
          const warp = beltNoise.noise2D(
            Math.cos(ang) * 1.8 + dom.centerX * 0.01,
            Math.sin(ang) * 1.8 + dom.centerZ * 0.01
          ) * 16.0;
          const ramp = clamp((rawDist - 18.0) / Math.max(1.0, dom.macroRadiusM - 18.0), 0.0, 1.0);
          const smoothRamp = ramp * ramp * (3.0 - 2.0 * ramp);
          effDist = Math.max(0.0, rawDist + warp * smoothRamp);
        }
        if (effDist < dom.outerRadiusM) {
          const w = (1.0 - quinticSmoothstep(dom.coreRadiusM, dom.outerRadiusM, effDist)) * peacefulDamping;
          const prev = factionWeights[dom.factionId] || 0.0;
          factionWeights[dom.factionId] = 1.0 - (1.0 - prev) * (1.0 - w);
        }
      }
    }

    for (let i = 0; i < this.sites.length; i++) {
      const site = this.sites[i];
      const dist = Math.hypot(wx - site.x, wz - site.z);
      if (dist < minSiteDist) {
        minSiteDist = dist;
        nearestSite = site;
      }
      if (peacefulDamping > 0.0 && dist < site.auraOuterRadiusM) {
        const falloff = 1.0 - quinticSmoothstep(site.auraCoreRadiusM, site.auraOuterRadiusM, dist);
        const w = site.auraPeakWeight * falloff * peacefulDamping;
        const prev = factionWeights[site.factionId] || 0.0;
        factionWeights[site.factionId] = 1.0 - (1.0 - prev) * (1.0 - w);
      }
    }

    for (const [macroFid, canonicalFid] of Object.entries(MACRO_TO_HOSTILE_FACTION_ID)) {
      Object.defineProperty(factionWeights, macroFid, {
        value: factionWeights[canonicalFid],
        enumerable: false,
        configurable: true,
        writable: false,
      });
    }

    let sumWeights = 0.0;
    let unionComplement = 1.0;
    let dominantFactionId = null;
    let dominantRawWeight = 0.0;

    for (let i = 0; i < HOSTILE_FACTION_IDS.length; i++) {
      const fid = HOSTILE_FACTION_IDS[i];
      const fw = clamp(factionWeights[fid], 0.0, 1.0);
      sumWeights += fw;
      unionComplement *= (1.0 - fw);
      if (fw > dominantRawWeight) {
        dominantRawWeight = fw;
        dominantFactionId = fid;
      }
    }

    const totalWeight = peacefulDamping <= 0.0 ? 0.0 : clamp(1.0 - unionComplement, 0.0, 1.0);
    if (totalWeight <= 1e-5 || !dominantFactionId) {
      return {
        active: false,
        weight: 0.0,
        dominantFactionId: null,
        dominantMacroFactionId: null,
        dominantFactionNameZh: null,
        dominantDomainId: nearestDomain ? nearestDomain.domainId : null,
        nearestSiteId: nearestSite ? nearestSite.siteId : null,
        distanceToNearestDomainCenterM: minDomainDist,
        distanceToNearestSiteM: minSiteDist,
        factionWeights,
        targetProfile: null,
        sky: null,
        fog: null,
        lighting: null,
        particles: null,
      };
    }

    let zR = 0, zG = 0, zB = 0;
    let mR = 0, mG = 0, mB = 0;
    let hR = 0, hG = 0, hB = 0;
    let fR = 0, fG = 0, fB = 0;
    let sunR = 0, sunG = 0, sunB = 0;
    let ambR = 0, ambG = 0, ambB = 0;
    let hsR = 0, hsG = 0, hsB = 0;
    let hgR = 0, hgG = 0, hgB = 0;
    let rimR = 0, rimG = 0, rimB = 0;

    let rayleighTempK = 0;
    let baseFogDensity = 0;
    let fogDensityMultiplier = 0;
    let sunIntensityScale = 0;
    let ambientIntensity = 0;
    let hemiIntensity = 0;
    let rimIntensity = 0;
    let exposureScale = 0;
    let targetKeyToFillRatio = 0;
    let shaderAoStrength = 0;
    let shaderShadowContrast = 0;
    let shaderCavityDarkening = 0;

    for (let i = 0; i < HOSTILE_FACTION_IDS.length; i++) {
      const fid = HOSTILE_FACTION_IDS[i];
      const fw = factionWeights[fid];
      if (fw <= 0) continue;
      const norm = fw / sumWeights;
      const prof = HOSTILE_ATMOSPHERE_PROFILES[fid];

      const zc = hexToRgb01(prof.sky.zenithSkyColorHex);
      const mc = hexToRgb01(prof.sky.midSkyColorHex);
      const hc = hexToRgb01(prof.sky.horizonHazeColorHex);
      const fc = hexToRgb01(prof.fog.fogColorHex);
      const sc = hexToRgb01(prof.lighting.sunColorTintHex);
      const ac = hexToRgb01(prof.lighting.ambientColorHex);
      const hsc = hexToRgb01(prof.lighting.hemiSkyColorHex);
      const hgc = hexToRgb01(prof.lighting.hemiGroundColorHex);
      const rc = hexToRgb01(prof.lighting.rimColorHex);

      zR += zc.r * norm; zG += zc.g * norm; zB += zc.b * norm;
      mR += mc.r * norm; mG += mc.g * norm; mB += mc.b * norm;
      hR += hc.r * norm; hG += hc.g * norm; hB += hc.b * norm;
      fR += fc.r * norm; fG += fc.g * norm; fB += fc.b * norm;
      sunR += sc.r * norm; sunG += sc.g * norm; sunB += sc.b * norm;
      ambR += ac.r * norm; ambG += ac.g * norm; ambB += ac.b * norm;
      hsR += hsc.r * norm; hsG += hsc.g * norm; hsB += hsc.b * norm;
      hgR += hgc.r * norm; hgG += hgc.g * norm; hgB += hgc.b * norm;
      rimR += rc.r * norm; rimG += rc.g * norm; rimB += rc.b * norm;

      rayleighTempK += prof.fog.rayleighColorTempK * norm;
      baseFogDensity += prof.fog.baseFogDensity * norm;
      fogDensityMultiplier += prof.fog.fogDensityMultiplier * norm;
      sunIntensityScale += prof.lighting.sunIntensityScale * norm;
      ambientIntensity += prof.lighting.ambientIntensity * norm;
      hemiIntensity += prof.lighting.hemiIntensity * norm;
      rimIntensity += prof.lighting.rimIntensity * norm;
      exposureScale += prof.lighting.exposureScale * norm;
      targetKeyToFillRatio += prof.lighting.targetKeyToFillRatio * norm;
      shaderAoStrength += prof.lighting.shaderAoStrength * norm;
      shaderShadowContrast += prof.lighting.shaderShadowContrast * norm;
      shaderCavityDarkening += prof.lighting.shaderCavityDarkening * norm;
    }

    const dominantFaction = HOSTILE_FACTIONS_CATALOG[dominantFactionId];
    const dominantProfile = HOSTILE_ATMOSPHERE_PROFILES[dominantFactionId];

    const sky = {
      zenithSkyColorHex: rgb01ToHex(zR, zG, zB),
      midSkyColorHex: rgb01ToHex(mR, mG, mB),
      horizonHazeColorHex: rgb01ToHex(hR, hG, hB),
      bgColorHex: rgb01ToHex(mR, mG, mB),
    };
    const fog = {
      fogColorHex: rgb01ToHex(fR, fG, fB),
      rayleighColorTempK: Math.round(rayleighTempK),
      baseFogDensity,
      fogDensityMultiplier,
    };
    const lighting = {
      sunIntensityScale,
      sunColorTintHex: rgb01ToHex(sunR, sunG, sunB),
      ambientColorHex: rgb01ToHex(ambR, ambG, ambB),
      ambientIntensity,
      hemiSkyColorHex: rgb01ToHex(hsR, hsG, hsB),
      hemiGroundColorHex: rgb01ToHex(hgR, hgG, hgB),
      hemiIntensity,
      rimColorHex: rgb01ToHex(rimR, rimG, rimB),
      rimIntensity,
      exposureScale,
      targetKeyToFillRatio,
      shaderAoStrength,
      shaderShadowContrast,
      shaderCavityDarkening,
    };
    const particles = {
      ...dominantProfile.particles,
      effectiveDensity: dominantProfile.particles.density * totalWeight,
      effectiveSpawnRatePerSec: Math.round(dominantProfile.particles.spawnRatePerSec * totalWeight),
    };

    return {
      active: true,
      weight: totalWeight,
      dominantFactionId,
      dominantMacroFactionId: HOSTILE_TO_MACRO_FACTION_ID[dominantFactionId] || null,
      dominantFactionNameZh: dominantFaction.nameZh,
      dominantDomainId: nearestDomain ? nearestDomain.domainId : null,
      nearestSiteId: nearestSite ? nearestSite.siteId : null,
      distanceToNearestDomainCenterM: minDomainDist,
      distanceToNearestSiteM: minSiteDist,
      factionWeights,
      targetProfile: dominantProfile,
      sky,
      fog,
      lighting,
      particles,
    };
  }

  blendIntoAtmosphereKeyframe(baseKeyframe, x, z) {
    const evalRes = this.evaluateAtmosphereOverrideAt(x, z);
    if (!evalRes.active || !baseKeyframe) return { keyframe: baseKeyframe, override: evalRes };

    const w = evalRes.weight;
    const out = { ...baseKeyframe };
    if (baseKeyframe.bgColorHex) out.bgColorHex = mixColorHex(baseKeyframe.bgColorHex, evalRes.sky.bgColorHex, w);
    if (baseKeyframe.fogColorHex) out.fogColorHex = mixColorHex(baseKeyframe.fogColorHex, evalRes.fog.fogColorHex, w);
    if (typeof baseKeyframe.fogDensity === 'number') {
      out.fogDensity = lerp(baseKeyframe.fogDensity, evalRes.fog.baseFogDensity, w);
    }
    if (typeof baseKeyframe.sunIntensity === 'number') {
      out.sunIntensity = baseKeyframe.sunIntensity * lerp(1.0, evalRes.lighting.sunIntensityScale, w);
    }
    if (typeof baseKeyframe.ambientIntensity === 'number') {
      out.ambientIntensity = Math.min(
        baseKeyframe.ambientIntensity,
        lerp(baseKeyframe.ambientIntensity, evalRes.lighting.ambientIntensity, w)
      );
    }
    if (typeof baseKeyframe.hemiIntensity === 'number') {
      out.hemiIntensity = Math.min(
        baseKeyframe.hemiIntensity,
        lerp(baseKeyframe.hemiIntensity, evalRes.lighting.hemiIntensity, w)
      );
    }
    if (typeof baseKeyframe.rimIntensity === 'number') {
      out.rimIntensity = lerp(baseKeyframe.rimIntensity, evalRes.lighting.rimIntensity, w);
    }
    return { keyframe: out, override: evalRes };
  }

  /* --------------------------------------------------------------------------
   * Exclusion Zones, Walkability & Cartographic Atlas Queries
   * ------------------------------------------------------------------------ */

  getExclusionZones(options = {}) {
    let sourceZones = this._allExclusionZones;
    if (options.loadedOnly) {
      sourceZones = [];
      for (const { site } of this.loadedSites.values()) {
        sourceZones.push(...site.exclusionZones);
      }
    }

    const wantedFactionId = options.factionId
      ? (normalizeHostileFactionId(options.factionId) || options.factionId)
      : null;

    const hasSpatialFilter =
      typeof options.wx === 'number' &&
      typeof options.wz === 'number' &&
      typeof options.radiusM === 'number';

    return sourceZones.filter((z) => {
      if (wantedFactionId && z.factionId !== wantedFactionId) return false;
      if (options.tier && z.tier !== options.tier) return false;
      if (options.blocksMovementOnly && !z.blocksMovement) return false;
      if (hasSpatialFilter) {
        const r = options.radiusM;
        if (
          z.maxX < options.wx - r ||
          z.minX > options.wx + r ||
          z.maxZ < options.wz - r ||
          z.minZ > options.wz + r
        ) {
          return false;
        }
      }
      return true;
    });
  }

  getWalkableHeightAt(wx, wz, baseGroundY = null) {
    let bestY = baseGroundY;
    for (const { site, meshGroup } of this.loadedSites.values()) {
      const dx = wx - site.x;
      const dz = wz - site.z;
      if (Math.abs(dx) > site.footprintRadius + 2 || Math.abs(dz) > site.footprintRadius + 2) continue;

      const cosY = Math.cos(-site.yawRad);
      const sinY = Math.sin(-site.yawRad);
      const lx = dx * cosY + dz * sinY;
      const lz = -dx * sinY + dz * cosY;

      const surfaces = meshGroup.userData?.walkableSurfaces || [];
      for (let i = 0; i < surfaces.length; i++) {
        const s = surfaces[i];
        if (lx >= s.minX && lx <= s.maxX && lz >= s.minZ && lz <= s.maxZ) {
          const wy = site.y + s.y;
          if (bestY === null || wy > bestY) {
            bestY = wy;
          }
        }
      }
    }
    return bestY;
  }

  getCartographicAtlasDomains() {
    return this.domains.map((dom) => ({
      id: dom.domainId,
      domainId: dom.domainId,
      macroDomainId: dom.macroDomainId,
      factionId: dom.factionId,
      macroFactionId: dom.macroFactionId,
      factionNameZh: dom.faction.nameZh,
      factionNameEn: dom.faction.nameEn,
      shortLabelZh: dom.faction.shortLabelZh,
      nameZh: dom.nameZh,
      nameEn: dom.nameEn,
      icon: dom.faction.icon,
      bannerColorHex: dom.faction.bannerColorHex,
      accentColorHex: dom.faction.accentColorHex,
      threatLevel: dom.faction.threatLevel,
      threatTier: dom.faction.threatTier,
      recommendedLevelRange: dom.faction.recommendedLevelRange,
      centerX: dom.centerX,
      centerZ: dom.centerZ,
      coreRadiusM: dom.coreRadiusM,
      outerRadiusM: dom.outerRadiusM,
      atmosphereNameZh: dom.atmosphereProfile.nameZh,
      sites: dom.siteIds.map((sid) => {
        const s = this.siteMap.get(sid);
        return {
          siteId: s.siteId,
          archetypeId: s.archetypeId,
          className: s.className,
          nameZh: s.nameZh,
          nameEn: s.nameEn,
          tier: s.tier,
          isPrimaryStronghold: s.isPrimaryStronghold,
          x: s.x,
          y: s.y,
          z: s.z,
          yawRad: s.yawRad,
          macroZone: s.macroZone,
          coastalWaterEdge: s.coastalWaterEdge,
          snappedToRoad: s.snappedToRoad,
          roadId: s.roadId,
          roadTier: s.roadTier,
          footprintRadius: s.footprintRadius,
        };
      }),
    }));
  }

  getNearbyMinimapFeatures(centerX = this._focusX, centerZ = this._focusZ, radiusM = 200) {
    const cx = Number(centerX) || 0;
    const cz = Number(centerZ) || 0;
    const r = Math.max(16, Number(radiusM) || 200);
    const out = [];
    for (let i = 0; i < this.sites.length; i++) {
      const s = this.sites[i];
      const dist = Math.hypot(s.x - cx, s.z - cz);
      if (dist <= r + s.footprintRadius) {
        const faction = HOSTILE_FACTIONS_CATALOG[s.factionId];
        out.push({
          id: s.siteId,
          name: s.nameZh,
          nameZh: s.nameZh,
          nameEn: s.nameEn,
          category: s.tier === 'stronghold' ? 'hostile_stronghold' : (s.tier === 'roadblock' ? 'hostile_roadblock' : 'hostile_outpost'),
          tier: s.tier,
          factionId: s.factionId,
          macroFactionId: s.macroFactionId,
          factionNameZh: faction ? faction.nameZh : s.factionId,
          threatLevel: faction ? faction.threatLevel : 4,
          threatTier: faction ? faction.threatTier : 'A',
          bannerColorHex: faction ? faction.bannerColorHex : '#8f1d14',
          icon: faction ? faction.icon : 'icon_sword',
          x: s.x,
          y: s.y,
          z: s.z,
          yawRad: s.yawRad,
          roadId: s.roadId,
          distanceM: dist,
          footprintRadius: s.footprintRadius,
        });
      }
    }
    return out;
  }

  dispose() {
    for (const siteId of Array.from(this.loadedSites.keys())) {
      this.unloadSite(siteId);
    }
    if (this.scene && this.rootGroup.parent === this.scene) {
      this.scene.remove(this.rootGroup);
    }
  }
}

export default HostileDomainDirector3D;
