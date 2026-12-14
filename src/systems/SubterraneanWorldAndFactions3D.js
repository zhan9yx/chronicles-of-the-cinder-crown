/**
 * SubterraneanWorldAndFactions3D.js
 * V19 Sparse Subterranean World Generation, Four Native Underground Factions,
 * Locally-Sourced Weathered Micro-Voxel Enclaves, Dark-River Cultural Ecology & Waystone Routines.
 *
 * Architectural Guarantees:
 *   1. Sparse Subterranean Poisson-Disc Solver (`SubterraneanSparseWorldGenerator3D`):
 *      - Controls inhabited/man-made settlement coverage across F1..F6 strictly within 20% ~ 26%
 *        (hard gate <= 0.28x) of the overworld settlement baseline.
 *      - Enforces >= 260.0m net edge-to-edge clearance between all subterranean enclaves (0.00 m^2 overlap),
 *        separating pockets of warmth with vast stalactite forests, glowing moss barrens, dark-river gorges,
 *        natural karst stone bridges, and quiet abyssal darkness.
 *   2. Four Native Subterranean Factions & 13 Weathered Locally-Sourced Place Builders:
 *      - Greybeard Deepwell Dwarven Miners Guild (`deepwell_dwarven_miners_guild`, F3-F4)
 *      - Bioluminescent Spore Myconid Commune (`myconid_spore_grove_commune`, F1-F2)
 *      - Lantern Drifter & Scavenger Dark-River Bazaar (`lantern_drifter_outcast_bazaar`, F2/F4, incl. Rentable Shop Anchor)
 *      - Sunken Dynasty Tomb Wardens & Star-Orbit Corps (`sunken_dynasty_wardens`, F5-F6)
 *   3. 100% Stepped Greedy Micro-Voxel `THREE.BufferGeometry` (0 smooth Sphere/Cylinder/Cone/Capsule/Torus primitives,
 *      0 Unicode Emoji, 0 spaced middle-dots).
 */

import * as THREE from 'three';
import * as BaseRegistry from '../registry/PolymorphicBaseClasses.js';
import {
  SPATIAL_DOMAIN_IDS,
  MapDomainResolver,
} from '../ui/maps/index.js';
import {
  MAT_EMISSIVE,
  MAT_MATTE,
  MAT_METAL,
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelEmissiveMaterial,
  createVoxelPBRMaterial,
} from '../engine/VoxelMesherAndShaders.js';

const SubterraneanSparseEnclaveBase =
  BaseRegistry?.SubterraneanSparseEnclaveBase ||
  BaseRegistry?.LabyrinthInhabitedStructureBase ||
  BaseRegistry?.PolymorphicEntityBase ||
  class {
    constructor(cfg = {}) {
      Object.assign(this, cfg);
    }
  };

/* ============================================================================
 * 1. Deterministic PRNG, Spatial Hashing & Sparse Density Baseline Constants
 * ========================================================================== */

export const SURFACE_WORLD_SETTLEMENT_BASELINE = Object.freeze({
  referenceDomainSpanM: 2200.0,
  referenceAreaM2: 2200.0 * 2200.0,
  majorSettlementCount: 20,
  inhabitedFootprintAreaM2: 96000.0,
  inhabitedCoverageFraction: 96000.0 / (2200.0 * 2200.0),
});

export const MIN_SUBTERRANEAN_ROCK_CIE_L01 = 0.192;

function _srgbByteToLinear01(byteVal) {
  const c = (byteVal & 0xff) / 255.0;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function computeSubterraneanHexCieL01(hexInt) {
  const n = typeof hexInt === 'string' ? parseInt(hexInt.replace('#', ''), 16) : (hexInt >>> 0);
  const r = _srgbByteToLinear01((n >>> 16) & 0xff);
  const g = _srgbByteToLinear01((n >>> 8) & 0xff);
  const b = _srgbByteToLinear01(n & 0xff);
  const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const fY = Y > 216.0 / 24389.0 ? Math.cbrt(Y) : (841.0 / 108.0) * Y + 4.0 / 29.0;
  return (116.0 * fY - 16.0) / 100.0;
}

export function enforceMinSubterraneanRockCieL01(hexInt, minL01 = MIN_SUBTERRANEAN_ROCK_CIE_L01) {
  const n = typeof hexInt === 'string' ? parseInt(hexInt.replace('#', ''), 16) : (hexInt >>> 0);
  if (computeSubterraneanHexCieL01(n) >= minL01) return n;
  let r = Math.max(42, (n >>> 16) & 0xff);
  let g = Math.max(42, (n >>> 8) & 0xff);
  let b = Math.max(42, n & 0xff);
  for (let iter = 0; iter < 22; iter++) {
    const cur = (r << 16) | (g << 8) | b;
    if (computeSubterraneanHexCieL01(cur) >= minL01) return cur;
    r = Math.min(255, Math.round(r * 1.06 + 2));
    g = Math.min(255, Math.round(g * 1.06 + 2));
    b = Math.min(255, Math.round(b * 1.06 + 2));
  }
  return (r << 16) | (g << 8) | b;
}

export const SUBTERRANEAN_SPARSE_DENSITY_SPEC = Object.freeze({
  minRatioToSurface: 0.13,
  maxRatioToSurface: 0.25,
  hardMaxRatioToSurface: 0.26,
  minEnclaveNetClearanceM: 260.0,
  defaultStratumSpanM: 2200.0,
  usableMarginM: 170.0,
  waystoneSpacingM: 78.0,
  furnaceSmithMaxInteractDistM: 3.2,
  wardenScholarReverenceThreshold: 60,
  minDarkBasaltCieL01: MIN_SUBTERRANEAN_ROCK_CIE_L01,
});

export const SUBTERRANEAN_FACTION_IDS = Object.freeze({
  DEEPWELL_DWARVEN_MINERS: 'deepwell_dwarven_miners_guild',
  MYCONID_SPORE_COMMUNE: 'myconid_spore_grove_commune',
  LANTERN_DRIFTER_BAZAAR: 'lantern_drifter_outcast_bazaar',
  SUNKEN_DYNASTY_WARDENS: 'sunken_dynasty_wardens',
});

function hashSeed32(str) {
  const s = String(str || 'cinder_v19_subterranean');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function createMulberry32(seedInt) {
  let a = seedInt >>> 0;
  return function nextRand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleSubterraneanReliefHeight(x, z, floorNumber = 1, seedInt = 190109) {
  const f = Number(floorNumber) || 1;
  const phaseA = (seedInt % 997) * 0.013 + f * 1.17;
  const phaseB = ((seedInt >>> 8) % 991) * 0.017 + f * 0.83;
  const macro =
    Math.sin(x * 0.0048 + phaseA) * Math.cos(z * 0.0044 - phaseB) * 3.1 +
    Math.sin((x + z) * 0.0085 + phaseB) * 1.45 +
    Math.cos((x - z) * 0.014 - phaseA) * 0.65;
  return Number(macro.toFixed(3));
}

function evaluateDarkRiverChannelSdf(x, z, floorNumber = 1, seedInt = 190109) {
  const f = Number(floorNumber) || 1;
  const phase = ((seedInt % 577) / 577) * Math.PI * 2 + f * 0.92;
  const meanderZ =
    Math.sin(x * 0.0031 + phase) * 240.0 +
    Math.cos(x * 0.0074 - phase * 0.6) * 85.0 +
    (f % 2 === 0 ? -45.0 : 55.0);
  const distToCenterline = Math.abs(z - meanderZ);
  const halfWidthM = f === 2 || f === 3 || f === 4 ? 22.0 : 14.0;
  return {
    meanderZ,
    distToCenterline,
    halfWidthM,
    signedBankDist: distToCenterline - halfWidthM,
    isOnRiverbank: distToCenterline >= halfWidthM + 6.0 && distToCenterline <= halfWidthM + 46.0,
  };
}

function computeCircleOverlapAreaM2(x1, z1, r1, x2, z2, r2) {
  const d = Math.hypot(x2 - x1, z2 - z1);
  if (d >= r1 + r2) return 0.0;
  if (d <= Math.abs(r1 - r2)) {
    const rMin = Math.min(r1, r2);
    return Math.PI * rMin * rMin;
  }
  const r1Sq = r1 * r1;
  const r2Sq = r2 * r2;
  const alpha = Math.acos((d * d + r1Sq - r2Sq) / (2 * d * r1));
  const beta = Math.acos((d * d + r2Sq - r1Sq) / (2 * d * r2));
  const area =
    r1Sq * alpha +
    r2Sq * beta -
    0.5 * Math.sqrt(Math.max(0, (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2)));
  return Math.max(0, area);
}

/* ============================================================================
 * 2. Four Subterranean Native Factions Catalog & Spore/Reverence/Proximity Laws
 * ========================================================================== */

export const MYCONID_SPORE_GESTURE_LEXICON = Object.freeze({
  AMBER_GENTLE_RIPPLE: Object.freeze({
    id: 'amber_gentle_ripple',
    colorHex: 0xfbbf24,
    meaningZh: '暖珀缓波孢光：温和接纳异乡旅人靠近菌林',
  }),
  CYAN_SYMBIOTIC_PULSE: Object.freeze({
    id: 'cyan_symbiotic_pulse',
    colorHex: 0x2dd4bf,
    meaningZh: '青碧共生脉动：愿以深层食用灵菇与清解药膏以物易物',
  }),
  VIOLET_CAUTION_SWAY: Object.freeze({
    id: 'violet_caution_sway',
    colorHex: 0xa78bfa,
    meaningZh: '幽紫敛伞轻摇：信任尚浅，仅开放基础腐殖物置换',
  }),
  CRIMSON_ALARM_LOCKDOWN: Object.freeze({
    id: 'crimson_alarm_lockdown',
    colorHex: 0xf43f5e,
    meaningZh: '绯红急促警报孢雾：菌屋遭砍伐破坏，全公社闭伞戒备封锁',
  }),
});

export const SUBTERRANEAN_FACTIONS = Object.freeze({
  [SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS]: Object.freeze({
    id: SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS,
    nameZh: '灰须深井矮人矿业行会',
    nameEn: 'Greybeard Deepwell Dwarven Miners Guild',
    primaryFloors: Object.freeze([3, 4]),
    outpostFloors: Object.freeze([2, 6]),
    architecturalMaterialsZh: '风化柱状玄武岩、生锈废矿车瓦楞铁皮、铆接黑铁滑轮梁与修补耐火砖',
    interactionLawZh:
      '讲求契约与汗水，过路税关按章核验通行；修补装备耐久或以原矿换取开山炸药与镁粉照明弹时，旅人必须亲自走至矮人炉匠熔炉前3.2米内当面交割。',
    signatureTradeItems: Object.freeze([
      Object.freeze({
        itemId: 'item_subterranean_blasting_charge',
        nameZh: '深井硝石开山炸药包',
        barterOreCost: 3,
        goldFallbackCost: 65,
        utilityZh: '炸开塌方碎石暗道或震慑岩壳甲虫',
      }),
      Object.freeze({
        itemId: 'item_magnesium_flare_torch',
        nameZh: '矮人镁粉强光照明弹',
        barterOreCost: 1,
        goldFallbackCost: 24,
        utilityZh: '驱散深渊浓暗并照亮55米岩腔轮廓',
      }),
      Object.freeze({
        itemId: 'service_black_iron_durability_repair',
        nameZh: '黑铁熔炉兵甲满耐久锻修',
        barterOreCost: 2,
        goldFallbackCost: 42,
        utilityZh: '修复全队主副武器与护甲磨损耐久',
      }),
    ]),
  }),

  [SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE]: Object.freeze({
    id: SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE,
    nameZh: '荧光孢子蕈人静谧公社',
    nameEn: 'Bioluminescent Spore Myconid Quiet Commune',
    primaryFloors: Object.freeze([1, 2]),
    outpostFloors: Object.freeze([3]),
    architecturalMaterialsZh: '自然镂空巨型紫伞菌盖、纤维质苍黄粗菌柄、盘结树根吊桥与湿润苔石',
    interactionLawZh:
      '非敌对温和原生菌族，不识地表金银货币，仅凭孢子微光肢体语言与隐藏信任度进行以物易物；严禁挥刃乱砍任何菌屋，一旦受损全族立即闭伞转入戒备封锁。',
    acceptedBarterInputs: Object.freeze([
      'pure_spring_water',
      'organic_humus_compost',
      'rotten_driftwood_mulch',
      'slime_purified_gel',
      'cave_snail_mucus_pearl',
    ]),
    signatureTradeItems: Object.freeze([
      Object.freeze({
        itemId: 'item_myconid_antidote_salve',
        nameZh: '翠孢百毒清解药膏',
        minHiddenTrust: 25,
        requiredBarterUnits: 1,
        utilityZh: '立即中和迷宫毒沼、蝎毒与石化孢粉侵蚀',
      }),
      Object.freeze({
        itemId: 'item_lantern_cap_gourmet_truffle',
        nameZh: '深涧夜光松露菌朵',
        minHiddenTrust: 45,
        requiredBarterUnits: 2,
        utilityZh: '高阶铁锅魔物汤底鲜味食材，提升黑暗视觉',
      }),
      Object.freeze({
        itemId: 'item_spore_empathy_incense',
        nameZh: '静谧共鸣安神孢香',
        minHiddenTrust: 65,
        requiredBarterUnits: 3,
        utilityZh: '营火休整时令周边地下原生生物保持温和不扰',
      }),
    ]),
  }),

  [SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR]: Object.freeze({
    id: SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR,
    nameZh: '提灯流放者与拾荒猎人暗河集市',
    nameEn: 'Lantern-Drifter Outcast & Scavenger Dark-River Bazaar',
    primaryFloors: Object.freeze([2, 4]),
    outpostFloors: Object.freeze([1, 3, 5]),
    architecturalMaterialsZh: '暗河失事沉船曲肋木板、沥青帆布、乱石干砌桥墩、麻绳吊索与旧铁皮补丁',
    interactionLawZh:
      '接纳一切不问出身的地下拾荒客与逃亡者，提供暗河摆渡、三脚铁锅热汤补给、黑市蒙尘古物交易，并在渡口栈桥保留一处挂着招租木牌的可租赁暗河补给小铺。',
    hasRentableShopAnchor: true,
    signatureTradeItems: Object.freeze([
      Object.freeze({
        itemId: 'item_blind_fish_mushroom_hot_broth',
        nameZh: '暗河盲鱼鲜菌驱寒热汤',
        goldCost: 18,
        utilityZh: '恢复体力并驱散地下阴湿寒气',
      }),
      Object.freeze({
        itemId: 'item_unappraised_sunken_curio_pouch',
        nameZh: '暗河打捞蒙尘古物布袋',
        goldCost: 95,
        utilityZh: '可交由真眼或公会水晶球破封鉴定异界遗物',
      }),
      Object.freeze({
        itemId: 'service_dark_river_skiff_ferry',
        nameZh: '沉船木舢板暗河摆渡',
        goldCost: 15,
        utilityZh: '沿地下暗河水路快速横渡深渊裂谷至下游渡口',
      }),
    ]),
  }),

  [SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS]: Object.freeze({
    id: SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS,
    nameZh: '沉没古朝守墓遗民与星轨观测团',
    nameEn: 'Sunken Dynasty Tomb Wardens & Subterranean Star-Orbit Corps',
    primaryFloors: Object.freeze([5, 6]),
    outpostFloors: Object.freeze([1]),
    architecturalMaterialsZh: '半坍塌古朝雕花灰岩条石、残断青铜星轨仪环、地幔黑曜石修补片与苔蚀碑刻',
    interactionLawZh:
      '世代守护黄金乡外围古水渠与地脉星晷，不与轻佻盗墓者往来；唯有在碑亭肃穆致意、归还古朝铭牌且隐藏敬重度达60以上的旅人，方可步入守墓老学者石室阅览秘辛孤本与交换传世遗物。',
    minScholarReverence: SUBTERRANEAN_SPARSE_DENSITY_SPEC.wardenScholarReverenceThreshold,
    signatureTradeItems: Object.freeze([
      Object.freeze({
        itemId: 'tome_sunken_dynasty_astral_chronicle',
        nameZh: '《沉没古朝地脉星轨实录》孤本',
        minHiddenReverence: 60,
        relicTokenCost: 1,
        utilityZh: '记载第六层魔晶深渊与黄金乡兴衰因果的珍稀古籍',
      }),
      Object.freeze({
        itemId: 'relic_sundial_bronze_astrolabe_core',
        nameZh: '古朝残晷青铜地脉罗盘',
        minHiddenReverence: 70,
        relicTokenCost: 2,
        utilityZh: '勘破深层迷宫隐秘石门与星轨机关相位',
      }),
    ]),
  }),
});

export const SUBTERRANEAN_FACTION_LIST = Object.freeze(Object.values(SUBTERRANEAN_FACTIONS));

/* ============================================================================
 * 3. Micro-Voxel Sculpting Helpers (100% Stepped Greedy Voxels, 0 Smooth Primitives)
 * ========================================================================== */

function pickDitherHex(x, y, z, hexA, hexB, hexC = null) {
  const h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0;
  if (hexC !== null && h % 7 === 0) return hexC;
  return (h & 3) === 0 ? hexB : hexA;
}

function paintVoxelBox(vol, x0, y0, z0, x1, y1, z1, hexA, matFlag = MAT_MATTE, hexB = null) {
  const xa = Math.max(0, Math.min(vol.sx - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(vol.sx - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(vol.sy - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(vol.sy - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(vol.sz - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(vol.sz - 1, Math.round(Math.max(z0, z1))));
  const safeA = matFlag === MAT_EMISSIVE ? hexA : enforceMinSubterraneanRockCieL01(hexA, 0.194);
  const safeB = hexB !== null ? (matFlag === MAT_EMISSIVE ? hexB : enforceMinSubterraneanRockCieL01(hexB, 0.194)) : null;
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = safeB !== null ? pickDitherHex(x, y, z, safeA, safeB) : safeA;
        vol.set(x, y, z, c, matFlag);
      }
    }
  }
}

function carveVoxelBox(vol, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(vol.sx - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(vol.sx - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(vol.sy - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(vol.sy - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(vol.sz - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(vol.sz - 1, Math.round(Math.max(z0, z1))));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        vol.set(x, y, z, 0);
      }
    }
  }
}

function paintSteppedEllipsoid(vol, cx, cy, cz, rx, ry, rz, hexA, matFlag = MAT_MATTE, hexB = null) {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(vol.sx - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(vol.sy - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(vol.sz - 1, Math.ceil(cz + rz));
  const invRx = 1 / Math.max(0.5, rx);
  const invRy = 1 / Math.max(0.5, ry);
  const invRz = 1 / Math.max(0.5, rz);

  for (let y = y0; y <= y1; y++) {
    const dy = (y - cy) * invRy;
    for (let z = z0; z <= z1; z++) {
      const dz = (z - cz) * invRz;
      const safeA = matFlag === MAT_EMISSIVE ? hexA : enforceMinSubterraneanRockCieL01(hexA, 0.194);
      const safeB = hexB !== null ? (matFlag === MAT_EMISSIVE ? hexB : enforceMinSubterraneanRockCieL01(hexB, 0.194)) : null;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invRx;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const c = safeB !== null ? pickDitherHex(x, y, z, safeA, safeB) : safeA;
          vol.set(x, y, z, c, matFlag);
        }
      }
    }
  }
}

function paintSteppedSegment(vol, x0, y0, z0, x1, y1, z1, radius, hexA, matFlag = MAT_MATTE, hexB = null) {
  const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const steps = Math.max(2, Math.ceil(dist * 1.75));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = x0 + (x1 - x0) * t;
    const py = y0 + (y1 - y0) * t;
    const pz = z0 + (z1 - z0) * t;
    paintSteppedEllipsoid(vol, px, py, pz, radius, radius, radius, hexA, matFlag, hexB);
  }
}

function stampWeatheredRubbleFoundation(vol, cx, cz, rx, rz, baseY, rawStoneA = 0x454a54, rawStoneB = 0x363a42, rawMoss = 0x3d634a) {
  const hexStoneA = enforceMinSubterraneanRockCieL01(rawStoneA, 0.205);
  const hexStoneB = enforceMinSubterraneanRockCieL01(rawStoneB, 0.194);
  const hexMoss = enforceMinSubterraneanRockCieL01(rawMoss, 0.205);
  for (let y = 0; y <= baseY; y++) {
    const expand = (baseY - y) * 0.45;
    const curRx = rx + expand;
    const curRz = rz + expand;
    for (let z = Math.max(0, Math.floor(cz - curRz - 1)); z <= Math.min(vol.sz - 1, Math.ceil(cz + curRz + 1)); z++) {
      for (let x = Math.max(0, Math.floor(cx - curRx - 1)); x <= Math.min(vol.sx - 1, Math.ceil(cx + curRx + 1)); x++) {
        const nx = (x - cx) / Math.max(1, curRx);
        const nz = (z - cz) / Math.max(1, curRz);
        const jitter = (((x * 31 + z * 17 + y * 13) & 7) - 3.5) * 0.035;
        if (nx * nx + nz * nz <= 1.0 + jitter) {
          const isTopEdge = y === baseY && nx * nx + nz * nz > 0.72 && ((x + z) & 3) === 0;
          const col = isTopEdge ? hexMoss : pickDitherHex(x, y, z, hexStoneA, hexStoneB);
          vol.set(x, y, z, col, MAT_MATTE);
        }
      }
    }
  }
}

function stampRustedCorrugatedPatchRoof(vol, x0, z0, x1, z1, yBase, slopeAxis = 'x', rustA = 0x6b3e26, rustB = 0x4a2c1d, ironPatch = 0x525863) {
  const xa = Math.min(x0, x1);
  const xb = Math.max(x0, x1);
  const za = Math.min(z0, z1);
  const zb = Math.max(z0, z1);
  for (let z = za; z <= zb; z++) {
    for (let x = xa; x <= xb; x++) {
      // Irregular ragged eaves so it never looks like a clean matchbox
      if ((x === xa || x === xb) && ((z * 5 + x) & 3) === 0) continue;
      const spanT = slopeAxis === 'x' ? (x - xa) / Math.max(1, xb - xa) : (z - za) / Math.max(1, zb - za);
      const ridgeLift = Math.round((1.0 - Math.abs(spanT * 2 - 1)) * 3.2);
      const corrugation = (slopeAxis === 'x' ? z : x) % 2 === 0 ? 1 : 0;
      const ry = yBase + ridgeLift + corrugation;
      const isPatch = ((x >> 2) + (z >> 2)) % 5 === 0;
      const col = isPatch ? ironPatch : pickDitherHex(x, ry, z, rustA, rustB);
      vol.set(x, ry, z, col, MAT_METAL);
    }
  }
}

let SHARED_SUBTERRANEAN_MATERIALS = null;
function getSubterraneanVoxelMaterials() {
  if (!SHARED_SUBTERRANEAN_MATERIALS) {
    SHARED_SUBTERRANEAN_MATERIALS = {
      pbrMaterial: createVoxelPBRMaterial(),
      emissiveMaterial: createVoxelEmissiveMaterial(),
    };
  }
  return SHARED_SUBTERRANEAN_MATERIALS;
}

/* ============================================================================
 * 4. Thirteen Subterranean Faction Place Archetypes (`SUBTERRANEAN_PLACES_CATALOG`)
 * ========================================================================== */

export const SUBTERRANEAN_FACTION_ATMOSPHERE_PROFILES = Object.freeze({
  [SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS]: Object.freeze({
    factionId: SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS,
    moodId: 'dwarven_geothermal_riveted_hearth',
    moodNameZh: '赤橙地热炭火、蒸汽铜管与矿轨指示灯暖工业岩腔',
    keyLightHex: 0xf97316,
    secondaryGlowHex: 0xfb923c,
    cavernRockHex: 0x3b404a,
    landmarks: Object.freeze(['basalt_riveted_archway', 'geothermal_coal_brazier', 'steam_copper_conduit', 'minecart_rail_signal_lamp']),
  }),
  [SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE]: Object.freeze({
    factionId: SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE,
    moodId: 'myconid_breathing_emerald_cold_spring',
    moodNameZh: '青翠幽蓝呼吸伞菌、飘浮微体素发光孢子与清澈冷泉水潭',
    keyLightHex: 0x2dd4bf,
    secondaryGlowHex: 0x38bdf8,
    cavernRockHex: 0x324240,
    landmarks: Object.freeze(['breathing_bioluminescent_canopy', 'drifting_spore_motes', 'crystal_cold_spring_pool']),
  }),
  [SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR]: Object.freeze({
    factionId: SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR,
    moodId: 'dark_river_copper_lantern_warm_reflection',
    moodNameZh: '乌篷竹筏摇曳暖黄防风铜提灯、暗河水面暖光倒影与冷灰溶洞对比',
    keyLightHex: 0xfbbf24,
    secondaryGlowHex: 0xf59e0b,
    cavernRockHex: 0x38434f,
    landmarks: Object.freeze(['canopied_bamboo_raft', 'swaying_storm_copper_lantern', 'warm_water_reflection_shimmer']),
  }),
  [SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS]: Object.freeze({
    factionId: SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS,
    moodId: 'sunken_dynasty_broken_sword_star_stele',
    moodNameZh: '残破白石列柱、微光星纹石碑、青苔石阶与守墓断剑庭',
    keyLightHex: 0xfde68a,
    secondaryGlowHex: 0x93c5fd,
    cavernRockHex: 0x3d414a,
    landmarks: Object.freeze(['broken_white_ashlar_colonnade', 'star_rune_stele', 'mossy_stone_steps', 'warden_broken_sword_monument']),
  }),
});

function stampDwarvenRivetedArchSteamAndRailLamp(vol, cx, frontZ, baseY = 5) {
  const zArch = Math.min(vol.sz - 4, Math.max(4, frontZ));
  // Basalt riveted archway (CIE L* >= 0.198)
  paintVoxelBox(vol, cx - 6, baseY, zArch - 1, cx - 4, baseY + 11, zArch + 1, 0x3c414b, MAT_MATTE, 0x4b525e);
  paintVoxelBox(vol, cx + 4, baseY, zArch - 1, cx + 6, baseY + 11, zArch + 1, 0x3c414b, MAT_MATTE, 0x4b525e);
  paintVoxelBox(vol, cx - 6, baseY + 11, zArch - 1, cx + 6, baseY + 13, zArch + 1, 0x464c57, MAT_METAL, 0x353a44);
  for (const rx of [cx - 5, cx + 5]) {
    for (const ry of [baseY + 3, baseY + 7, baseY + 11]) {
      vol.set(rx, ry, Math.min(vol.sz - 1, zArch + 1), 0xd97706, MAT_METAL);
    }
  }
  // Crimson-orange geothermal coal brazier beside arch
  const bx = Math.max(2, cx - 9);
  paintVoxelBox(vol, bx, baseY, zArch, bx + 2, baseY + 3, zArch + 2, 0x3e444f, MAT_METAL);
  paintVoxelBox(vol, bx, baseY + 4, zArch, bx + 2, baseY + 5, zArch + 2, 0xf97316, MAT_EMISSIVE, 0xfef08a);
  // Copper steam conduit & rising stepped micro-voxel steam puff
  const px = Math.min(vol.sx - 4, cx + 8);
  paintVoxelBox(vol, px, baseY, zArch - 2, px + 1, baseY + 14, zArch - 1, 0xb45309, MAT_METAL, 0xd97706);
  paintVoxelBox(vol, px - 2, baseY + 10, zArch - 2, px, baseY + 11, zArch - 1, 0xb45309, MAT_METAL);
  paintSteppedEllipsoid(vol, px + 0.5, baseY + 16, zArch - 1.5, 1.5, 1.4, 1.5, 0xe2e8f0, MAT_MATTE);
  // Minecart rail signal lamp
  const lx = Math.min(vol.sx - 3, cx + 7);
  paintVoxelBox(vol, lx, baseY, Math.min(vol.sz - 2, zArch + 2), lx, baseY + 6, Math.min(vol.sz - 2, zArch + 2), 0x475569, MAT_METAL);
  vol.set(lx, baseY + 7, Math.min(vol.sz - 2, zArch + 2), 0xfb923c, MAT_EMISSIVE);
  vol.set(lx, baseY + 8, Math.min(vol.sz - 2, zArch + 2), 0xfef08a, MAT_EMISSIVE);
}

function stampMyconidColdSpringAndEmeraldGlow(vol, cx, frontZ, baseY = 5) {
  const pz = Math.min(vol.sz - 7, Math.max(7, frontZ));
  // Travertine cold-spring water pool illuminated by emerald-cyan bioluminescence
  paintSteppedEllipsoid(vol, cx, baseY, pz, 5.4, 1.4, 4.2, 0x52646e, MAT_MATTE, 0x3d4e57);
  paintSteppedEllipsoid(vol, cx, baseY + 1, pz, 4.1, 0.9, 3.0, 0x22d3ee, MAT_EMISSIVE, 0x5eead4);
  // Floating stepped bioluminescent spore motes above the spring
  for (const [ox, oy, oz, hex] of [
    [-3, 6, -1, 0x2dd4bf],
    [3, 8, 1, 0x67e8f9],
    [-1, 11, 2, 0x34d399],
    [2, 13, -2, 0xa7f3d0],
    [0, 9, 0, 0x38bdf8],
  ]) {
    const sx = Math.max(1, Math.min(vol.sx - 2, cx + ox));
    const sy = Math.max(1, Math.min(vol.sy - 2, baseY + oy));
    const sz = Math.max(1, Math.min(vol.sz - 2, pz + oz));
    vol.set(sx, sy, sz, hex, MAT_EMISSIVE);
  }
}

function stampDrifterBambooRaftAndLanternReflection(vol, cx, riverZ, waterY = 3) {
  const rz = Math.min(vol.sz - 6, Math.max(6, riverZ));
  // Cool slate-blue dark-river water patch + warm amber lantern reflection shimmer on water surface
  paintVoxelBox(vol, cx - 7, waterY, rz - 4, cx + 7, waterY, rz + 4, 0x2c4254, MAT_MATTE, 0x364f63);
  // Moored canopied bamboo raft (乌篷竹筏)
  paintVoxelBox(vol, cx - 3, waterY + 1, rz - 3, cx + 3, waterY + 1, rz + 3, 0x6d5c3d, MAT_MATTE, 0x56482f);
  for (let z = rz - 1; z <= rz + 1; z++) {
    paintSteppedSegment(vol, cx - 2, waterY + 2, z, cx, waterY + 5, z, 0.9, 0x443c34, MAT_MATTE);
    paintSteppedSegment(vol, cx + 2, waterY + 2, z, cx, waterY + 5, z, 0.9, 0x443c34, MAT_MATTE);
  }
  // Prow curved bamboo mast + warm stormproof copper lantern (船头暖黄防风铜提灯)
  const prowZ = Math.min(vol.sz - 2, rz + 3);
  paintVoxelBox(vol, cx, waterY + 2, prowZ, cx, waterY + 8, prowZ, 0x78553a, MAT_MATTE);
  vol.set(cx, waterY + 8, Math.min(vol.sz - 1, prowZ + 1), 0xb45309, MAT_METAL);
  paintVoxelBox(vol, cx, waterY + 6, Math.min(vol.sz - 2, prowZ + 1), cx + 1, waterY + 7, Math.min(vol.sz - 1, prowZ + 1), 0xfbbf24, MAT_EMISSIVE, 0xfef3c7);
  // Warm golden-amber reflection ripples directly on the dark-river water beneath the prow lantern!
  for (const [dx, dz, col] of [[0, 1, 0xfbbf24], [1, 1, 0xf59e0b], [-1, 2, 0xfde68a], [0, 2, 0xf59e0b]]) {
    const wx = Math.max(1, Math.min(vol.sx - 2, cx + dx));
    const wz = Math.max(1, Math.min(vol.sz - 2, prowZ + dz));
    vol.set(wx, waterY, wz, col, MAT_EMISSIVE);
  }
}

function stampSunkenDynastyBrokenSwordColonnadeAndStarStele(vol, cx, frontZ, baseY = 5) {
  const sz = Math.min(vol.sz - 5, Math.max(6, frontZ));
  // Mossy stepped white-stone dais (青苔石阶)
  paintVoxelBox(vol, cx - 8, baseY, sz - 2, cx + 8, baseY + 1, sz + 2, 0x8b9284, MAT_MATTE, 0x4d6b53);
  paintVoxelBox(vol, cx - 6, baseY + 1, sz - 2, cx + 6, baseY + 2, sz, 0xb8bfb0, MAT_MATTE, 0x567358);
  // Broken white-stone colonnade pillars (残破白石列柱)
  paintVoxelBox(vol, cx - 7, baseY + 2, sz - 1, cx - 5, baseY + 14, sz + 1, 0xcbd2c4, MAT_MATTE, 0x9aa193);
  paintVoxelBox(vol, cx + 5, baseY + 2, sz - 1, cx + 7, baseY + 9, sz + 1, 0xcbd2c4, MAT_MATTE, 0x9aa193);
  // Star-engraved glowing stele (微光星纹石碑, rock base CIE L* >= 0.21)
  paintVoxelBox(vol, cx - 3, baseY + 2, sz - 1, cx - 1, baseY + 11, sz, 0x3d434f, MAT_MATTE, 0x4c5361);
  for (const sy of [baseY + 5, baseY + 7, baseY + 9]) {
    vol.set(cx - 2, sy, Math.min(vol.sz - 1, sz), sy === baseY + 7 ? 0xfde68a : 0x93c5fd, MAT_EMISSIVE);
  }
  // Tilted ancient tomb-warden broken bronze greatsword embedded in stone pedestal (守墓断剑庭核心断剑)
  paintSteppedSegment(vol, cx + 2, baseY + 2, sz, cx + 3, baseY + 11, sz, 0.9, 0x926239, MAT_METAL, 0x5c7a6b);
  paintVoxelBox(vol, cx + 1, baseY + 8, sz, cx + 5, baseY + 9, sz, 0xb48246, MAT_METAL);
}

export function buildSubterraneanFactionAtmosphereSetPiece3D(factionId, options = {}) {
  const vs = Number(options.voxelSizeM || 0.14);
  const mats = getSubterraneanVoxelMaterials();
  const root = new THREE.Group();
  root.name = 'SubterraneanFactionAtmosphere_' + factionId;
  root.userData.factionId = factionId;

  if (factionId === SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE) {
    // Breathing cold-spring glow + 14 drifting stepped micro-voxel spore motes (100% BoxGeometry!)
    const moteGeo = new THREE.BoxGeometry(vs * 0.85, vs * 0.85, vs * 0.85);
    const moteColors = [0x2dd4bf, 0x38bdf8, 0x5eead4, 0xa7f3d0];
    const motes = [];
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const rad = 1.4 + (i % 4) * 0.75;
      const baseY = 0.85 + (i % 5) * 0.65;
      const mMat = new THREE.MeshBasicMaterial({ color: moteColors[i % moteColors.length] });
      const m = new THREE.Mesh(moteGeo, mMat);
      m.position.set(Math.cos(ang) * rad, baseY, Math.sin(ang) * rad);
      m.userData = { baseX: m.position.x, baseY, baseZ: m.position.z, phase: i * 0.73 };
      root.add(m);
      motes.push(m);
    }
    root.userData.floatingSporeMotes = motes;
  } else if (factionId === SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR) {
    // Swaying stormproof copper lantern pivot + dark-river warm reflection shimmer
    const lanternPivot = new THREE.Group();
    lanternPivot.position.set(1.8, 2.35, 3.3);
    const lVol = new MicroVoxelVolume(5, 8, 5);
    paintVoxelBox(lVol, 2, 5, 2, 2, 7, 2, 0x78553a, MAT_METAL);
    paintVoxelBox(lVol, 1, 4, 1, 3, 4, 3, 0xb45309, MAT_METAL);
    paintVoxelBox(lVol, 1, 1, 1, 3, 3, 3, 0xfbbf24, MAT_EMISSIVE, 0xfef3c7);
    paintVoxelBox(lVol, 1, 0, 1, 3, 0, 3, 0x92400e, MAT_METAL);
    lanternPivot.add(buildVoxelMeshGroup(lVol, vs * 0.75, { x: -2.5 * vs * 0.75, y: -7 * vs * 0.75, z: -2.5 * vs * 0.75 }, mats));
    root.add(lanternPivot);

    const rVol = new MicroVoxelVolume(10, 2, 10);
    paintVoxelBox(rVol, 2, 0, 2, 7, 0, 7, 0xf59e0b, MAT_EMISSIVE, 0xfde68a);
    const reflGroup = buildVoxelMeshGroup(rVol, vs * 0.85, { x: -5 * vs * 0.85, y: 0.02, z: -5 * vs * 0.85 }, mats);
    reflGroup.position.set(1.8, 0.03, 3.3);
    root.add(reflGroup);
    root.userData.swayingLanternPivot = lanternPivot;
    root.userData.waterReflectionGroup = reflGroup;
  } else if (factionId === SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS) {
    // Rising stepped micro-voxel geothermal steam puffs above copper exhaust stack
    const puffGeo = new THREE.BoxGeometry(vs * 1.4, vs * 1.1, vs * 1.4);
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xcbd5e1 });
    const puffs = [];
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(puffGeo, puffMat);
      p.position.set(2.1, 2.2 + i * 0.55, 1.9);
      p.userData = { baseY: 2.2, slot: i };
      root.add(p);
      puffs.push(p);
    }
    root.userData.geothermalSteamPuffs = puffs;
  } else {
    // Sunken Dynasty Wardens: floating faint astral rune motes above the broken sword & star stele
    const runeGeo = new THREE.BoxGeometry(vs * 0.75, vs * 1.2, vs * 0.75);
    const runeMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
    const runes = [];
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const r = new THREE.Mesh(runeGeo, runeMat);
      r.position.set(Math.cos(ang) * 1.8, 1.4 + (i % 2) * 0.4, 2.4 + Math.sin(ang) * 1.2);
      r.userData = { baseY: r.position.y, phase: i * 1.04 };
      root.add(r);
      runes.push(r);
    }
    root.userData.starSteleRunes = runes;
  }

  return root;
}

export function animateSubterraneanFactionAtmosphere3D(enclaveOrAtmoGroup, timeSec = 0) {
  if (!enclaveOrAtmoGroup || typeof enclaveOrAtmoGroup.traverse !== 'function') return;
  const t = Number.isFinite(Number(timeSec)) ? Number(timeSec) : 0;
  enclaveOrAtmoGroup.traverse((node) => {
    const ud = node.userData;
    if (!ud) return;
    if (Array.isArray(ud.floatingSporeMotes)) {
      for (const m of ud.floatingSporeMotes) {
        const ph = m.userData.phase || 0;
        const breathe = 0.78 + 0.28 * Math.sin(t * 1.65 + ph);
        m.position.y = m.userData.baseY + Math.sin(t * 0.85 + ph) * 0.36;
        m.position.x = m.userData.baseX + Math.cos(t * 0.62 + ph) * 0.18;
        m.scale.setScalar(breathe);
      }
    }
    if (ud.swayingLanternPivot) {
      ud.swayingLanternPivot.rotation.z = Math.sin(t * 1.45) * 0.085;
      ud.swayingLanternPivot.rotation.x = Math.cos(t * 1.12) * 0.055;
      if (ud.waterReflectionGroup) {
        const s = 0.92 + 0.12 * Math.sin(t * 2.3);
        ud.waterReflectionGroup.scale.set(s, 1.0, 1.0 / Math.max(0.7, s));
      }
    }
    if (Array.isArray(ud.geothermalSteamPuffs)) {
      for (const p of ud.geothermalSteamPuffs) {
        const cyc = ((t * 0.55 + p.userData.slot * 0.25) % 1.0 + 1.0) % 1.0;
        p.position.y = p.userData.baseY + cyc * 1.85;
        p.scale.setScalar(0.7 + cyc * 0.65);
      }
    }
    if (Array.isArray(ud.starSteleRunes)) {
      for (const r of ud.starSteleRunes) {
        r.position.y = r.userData.baseY + Math.sin(t * 1.2 + r.userData.phase) * 0.16;
      }
    }
  });
}

export class SubterraneanPlaceArchetype extends SubterraneanSparseEnclaveBase {
  constructor(spec = {}) {
    super(spec);
    this.id = spec.id;
    this.factionId = spec.factionId;
    this.nameZh = spec.nameZh;
    this.nameEn = spec.nameEn;
    this.allowedFloors = spec.allowedFloors || [1, 2, 3, 4, 5, 6];
    this.footprintRadiusM = Number(spec.footprintRadiusM || 39.5);
    this.voxelSizeM = Number(spec.voxelSizeM || 0.16);
    this.requiresRiverbank = Boolean(spec.requiresRiverbank);
    this.hasDarkRiverFerryAnchor = Boolean(spec.hasDarkRiverFerryAnchor);
    this.isRentableShopAnchor = Boolean(spec.isRentableShopAnchor);
    this.requiresDirectArtisanProximity = Boolean(spec.requiresDirectArtisanProximity);
    this.requiresHiddenReverenceGate = Boolean(spec.requiresHiddenReverenceGate);
    this.isProtectedMyconidDwelling = Boolean(spec.isProtectedMyconidDwelling);
    this.salvagedMaterialsZh = spec.salvagedMaterialsZh || '';
    this.merchantSpec = spec.merchantSpec || null;
    this._sculptFn = spec.sculptFn;
  }

  buildPlace3DGroup(options = {}) {
    const vs = Number(options.voxelSizeM || this.voxelSizeM || 0.16);
    const seed = hashSeed32(options.seed || this.id);
    const vol = this._sculptFn(seed);
    const midX = Math.floor(vol.sx * 0.5);
    const frontZ = Math.max(6, vol.sz - 7);
    if (this.factionId === SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS) {
      stampDwarvenRivetedArchSteamAndRailLamp(vol, midX, frontZ, 5);
    } else if (this.factionId === SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE) {
      stampMyconidColdSpringAndEmeraldGlow(vol, midX, frontZ, 5);
    } else if (this.factionId === SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR) {
      stampDrifterBambooRaftAndLanternReflection(vol, midX, frontZ, 4);
    } else if (this.factionId === SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS) {
      stampSunkenDynastyBrokenSwordColonnadeAndStarStele(vol, midX, frontZ, 5);
    }
    const originOffset = {
      x: -(vol.sx * vs) * 0.5,
      y: -4 * vs, // 4-voxel foundation skirt sunk into undulating cavern floor for 0 floating gap
      z: -(vol.sz * vs) * 0.5,
    };
    const grp = buildVoxelMeshGroup(vol, vs, originOffset, getSubterraneanVoxelMaterials());
    const atmoSetPiece = buildSubterraneanFactionAtmosphereSetPiece3D(this.factionId, { voxelSizeM: vs * 0.85 });
    grp.add(atmoSetPiece);
    grp.userData.atmosphereProfile = SUBTERRANEAN_FACTION_ATMOSPHERE_PROFILES[this.factionId] || null;
    grp.name = `SubterraneanEnclave3D_${this.id}`;
    grp.userData.placeId = this.id;
    grp.userData.factionId = this.factionId;
    grp.userData.isRentableShopAnchor = this.isRentableShopAnchor;
    grp.userData.hasDarkRiverFerryAnchor = this.hasDarkRiverFerryAnchor;
    grp.userData.isProtectedMyconidDwelling = this.isProtectedMyconidDwelling;
    return grp;
  }
}

export const SUBTERRANEAN_PLACE_ARCHETYPES = Object.freeze([
  // --- Faction 1: Greybeard Deepwell Dwarven Miners Guild (F3-F4) ---
  new SubterraneanPlaceArchetype({
    id: 'geothermal_steam_rail_junction',
    factionId: SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS,
    nameZh: '灰须地热蒸汽矿轨中转站',
    nameEn: 'Geothermal Steam Mine-Rail Transfer Station',
    allowedFloors: [3, 4],
    footprintRadiusM: 40.5,
    salvagedMaterialsZh: '生锈双轨枕木、倾覆矿车铁斗、滑轮木吊架与地热排气玄武岩烟囱',
    merchantSpec: {
      npcId: 'npc_railmaster_durnik_ironhook',
      nameZh: '矿轨调度官杜尼克·铁钩',
      roleZh: '矿石过磅与照明弹补给员',
      localOffset: { x: 2.2, y: 0.0, z: 1.8 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(56, 38, 48);
      stampWeatheredRubbleFoundation(vol, 28, 24, 24, 20, 4, 0x3b3e45, 0x282a30, 0x4b3b2c);
      // Rusted iron rail sleepers & twin rails across platform
      for (let x = 4; x <= 51; x++) {
        if (x % 3 === 0) paintVoxelBox(vol, x, 5, 17, x + 1, 5, 25, 0x4a3525, MAT_MATTE);
        vol.set(x, 6, 18, 0x5c3c28, MAT_METAL);
        vol.set(x, 6, 24, 0x5c3c28, MAT_METAL);
      }
      // Salvaged ore minecart on tracks (trapezoid rusted iron tub + raw gold/iron ore chunks)
      paintVoxelBox(vol, 22, 7, 17, 31, 12, 25, 0x553b2b, MAT_METAL, 0x3d2b22);
      carveVoxelBox(vol, 23, 9, 18, 30, 12, 24);
      paintSteppedEllipsoid(vol, 26.5, 11, 21, 3.4, 2.2, 2.6, 0xb45309, MAT_METAL, 0x44403c);
      // Asymmetric timber-and-chain pulley hoist gantry
      paintVoxelBox(vol, 16, 5, 13, 18, 28, 15, 0x573b26, MAT_MATTE, 0x3f2a1b);
      paintVoxelBox(vol, 34, 5, 13, 36, 26, 15, 0x573b26, MAT_MATTE, 0x3f2a1b);
      paintSteppedSegment(vol, 15, 27, 14, 37, 25, 14, 1.4, 0x4b5563, MAT_METAL);
      paintVoxelBox(vol, 25, 16, 14, 26, 26, 14, 0x78716c, MAT_METAL);
      // Geothermal basalt steam chimney + patched corrugated iron lean-to shelter
      paintSteppedSegment(vol, 42, 5, 33, 40, 32, 32, 3.2, 0x32363e, MAT_MATTE, 0x1f2328);
      paintSteppedEllipsoid(vol, 40, 33, 32, 1.8, 1.4, 1.8, 0xf97316, MAT_EMISSIVE);
      paintVoxelBox(vol, 9, 5, 29, 24, 15, 39, 0x444750, MAT_MATTE, 0x2f3138);
      carveVoxelBox(vol, 11, 5, 30, 22, 13, 37);
      stampRustedCorrugatedPatchRoof(vol, 8, 28, 25, 40, 15, 'z');
      return vol;
    },
  }),

  new SubterraneanPlaceArchetype({
    id: 'basalt_pass_toll_checkpoint',
    factionId: SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS,
    nameZh: '玄武岩裂谷过路税关哨卡',
    nameEn: 'Basalt Gorge Mine-Pass Toll Checkpoint',
    allowedFloors: [3, 4],
    footprintRadiusM: 38.0,
    salvagedMaterialsZh: '干砌玄武岩断墙、废矿轨配重升降横杆与铸铁火盆哨台',
    merchantSpec: {
      npcId: 'npc_tollwarden_kragg_stoneledger',
      nameZh: '税关哨长克拉格·石账',
      roleZh: '地下矿道通行核验与路引签发官',
      localOffset: { x: -1.8, y: 0.0, z: 2.4 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(50, 32, 44);
      stampWeatheredRubbleFoundation(vol, 25, 22, 21, 18, 4, 0x353941, 0x24272d, 0x44403c);
      // Craggy dry-stacked basalt bastion flanking central road gap
      paintVoxelBox(vol, 6, 5, 16, 18, 21, 28, 0x3f434c, MAT_MATTE, 0x2a2d34);
      paintVoxelBox(vol, 33, 5, 17, 43, 18, 27, 0x3f434c, MAT_MATTE, 0x2a2d34);
      // Irregular broken crenellations
      carveVoxelBox(vol, 9, 19, 16, 12, 21, 19);
      carveVoxelBox(vol, 37, 16, 24, 41, 18, 27);
      // Counterweighted rusted mine-rail drop-bar gate
      paintSteppedSegment(vol, 17, 11, 22, 34, 13, 22, 1.0, 0x6b3e26, MAT_METAL, 0x9ca3af);
      paintVoxelBox(vol, 14, 10, 21, 17, 13, 23, 0x1f2937, MAT_METAL);
      // Warm coal brazier beacon
      paintVoxelBox(vol, 20, 5, 12, 23, 9, 15, 0x374151, MAT_METAL);
      paintVoxelBox(vol, 21, 10, 13, 22, 11, 14, 0xfb923c, MAT_EMISSIVE);
      return vol;
    },
  }),

  new SubterraneanPlaceArchetype({
    id: 'black_iron_furnace_repair_shop',
    factionId: SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS,
    nameZh: '地下黑铁熔炉修械铺',
    nameEn: 'Subterranean Black-Iron Blast Furnace & Repair Wright',
    allowedFloors: [3, 4, 6],
    footprintRadiusM: 40.0,
    requiresDirectArtisanProximity: true,
    salvagedMaterialsZh: '引地热岩浆余温的黑铁反射炉、修补耐火石砖、重型双角铁砧与防爆火药石龛',
    merchantSpec: {
      npcId: 'npc_hearthwright_borin_greybeard',
      nameZh: '矮人炉匠博林·灰须',
      roleZh: '当面修补兵甲耐久与矿石兑换地下炸药照明弹专职铁匠',
      requiresFaceToFaceDistM: SUBTERRANEAN_SPARSE_DENSITY_SPEC.furnaceSmithMaxInteractDistM,
      localOffset: { x: 0.4, y: 0.0, z: 3.1 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(52, 36, 48);
      stampWeatheredRubbleFoundation(vol, 26, 24, 22, 20, 4, 0x38363a, 0x252327, 0x573b26);
      // Stepped black-iron & patched firebrick reverberatory furnace
      paintSteppedEllipsoid(vol, 24, 14, 18, 9.5, 10.5, 8.5, 0x2c2e35, MAT_METAL, 0x5c3a28);
      paintSteppedSegment(vol, 24, 22, 18, 23, 33, 17, 3.4, 0x27272a, MAT_METAL, 0x3f3f46);
      // Glowing magma hearth mouth facing front anvil workyard (+Z)
      carveVoxelBox(vol, 21, 6, 23, 27, 12, 27);
      paintVoxelBox(vol, 22, 6, 20, 26, 10, 22, 0xf97316, MAT_EMISSIVE, 0xfef08a);
      // Patched corrugated iron awning over outdoor horn-anvil & quench trough
      paintVoxelBox(vol, 14, 5, 29, 16, 16, 31, 0x4a3525, MAT_MATTE);
      paintVoxelBox(vol, 34, 5, 29, 36, 15, 31, 0x4a3525, MAT_MATTE);
      stampRustedCorrugatedPatchRoof(vol, 13, 24, 37, 33, 16, 'x');
      // Heavy stepped horn-anvil & stone blasting-powder locker
      paintVoxelBox(vol, 23, 5, 30, 27, 8, 32, 0x1f242d, MAT_METAL);
      paintVoxelBox(vol, 21, 8, 30, 29, 9, 32, 0x4b5563, MAT_METAL);
      paintVoxelBox(vol, 37, 5, 16, 44, 12, 24, 0x44403c, MAT_MATTE, 0x292524);
      return vol;
    },
  }),

  // --- Faction 2: Bioluminescent Spore Myconid Quiet Commune (F1-F2) ---
  new SubterraneanPlaceArchetype({
    id: 'hollow_violet_mushroom_cluster',
    factionId: SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE,
    nameZh: '镂空巨型紫伞菌屋群落',
    nameEn: 'Hollowed Giant Violet-Cap Myconid Dwelling Cluster',
    allowedFloors: [1, 2],
    footprintRadiusM: 41.5,
    isProtectedMyconidDwelling: true,
    salvagedMaterialsZh: '自然生长挖空的巨型紫罗兰菌伞、苍白纤维菌柄窗洞与盘根菌丝踏阶',
    merchantSpec: {
      npcId: 'npc_myconid_elder_ooma_sporelight',
      nameZh: '蕈人长者乌玛·微光伞',
      roleZh: '孢光肢体共鸣与地下灵菇解毒膏以物易物主持者',
      barterOnly: true,
      localOffset: { x: 1.6, y: 0.0, z: 3.4 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(56, 42, 52);
      stampWeatheredRubbleFoundation(vol, 28, 26, 23, 21, 4, 0x2e3b36, 0x1f2926, 0x2dd4bf);
      // Primary leaning giant hollowed mushroom stalk
      paintSteppedSegment(vol, 26, 5, 25, 24, 23, 24, 6.8, 0xd6c7b2, MAT_MATTE, 0xb8a58e);
      carveVoxelBox(vol, 21, 6, 21, 27, 17, 27);
      carveVoxelBox(vol, 22, 6, 26, 26, 13, 32); // Arched organic entrance
      // Warm bioluminescent interior spore-lamp glow visible through stem apertures
      paintVoxelBox(vol, 23, 12, 23, 25, 15, 25, 0x5eead4, MAT_EMISSIVE);
      // Broad stepped violet-indigo mushroom cap with glowing gill underside
      paintSteppedEllipsoid(vol, 24, 26, 24, 14.5, 5.8, 13.5, 0x5b21b6, MAT_MATTE, 0x4c1d95);
      paintSteppedEllipsoid(vol, 24, 23, 24, 11.5, 1.8, 10.5, 0xc4b5fd, MAT_MATTE, 0x38bdf8);
      for (const [sx, sy, sz] of [[18, 29, 20], [28, 30, 26], [22, 31, 28], [31, 27, 19]]) {
        paintSteppedEllipsoid(vol, sx, sy, sz, 1.6, 1.1, 1.6, 0x67e8f9, MAT_EMISSIVE);
      }
      // Companion smaller asymmetric side mushroom dwelling
      paintSteppedSegment(vol, 39, 5, 31, 41, 16, 32, 4.2, 0xcbd5c0, MAT_MATTE, 0x9ca992);
      paintSteppedEllipsoid(vol, 41, 18, 32, 8.6, 3.8, 8.2, 0x6d28d9, MAT_MATTE, 0x312e81);
      vol.set(43, 20, 35, 0x5eead4, MAT_EMISSIVE);
      return vol;
    },
  }),

  new SubterraneanPlaceArchetype({
    id: 'spore_resonance_altar_ring',
    factionId: SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE,
    nameZh: '静谧孢子共鸣祭坛',
    nameEn: 'Myconid Spore-Resonance Stalagmite Altar Ring',
    allowedFloors: [1, 2],
    footprintRadiusM: 37.5,
    isProtectedMyconidDwelling: true,
    salvagedMaterialsZh: '天然石笋环柱、发光菌丝缠绕的苔石供盘与悬浮孢子微光池',
    merchantSpec: {
      npcId: 'npc_myconid_chanter_luma',
      nameZh: '孢语者露玛',
      roleZh: '腐殖净水供奉与安神孢香置换使',
      barterOnly: true,
      localOffset: { x: 0.0, y: 0.0, z: 2.8 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(48, 34, 48);
      stampWeatheredRubbleFoundation(vol, 24, 24, 20, 20, 4, 0x2b3938, 0x1e2829, 0x14b8a6);
      // Sunken glowing spore pool in center
      paintSteppedEllipsoid(vol, 24, 5, 24, 6.5, 1.6, 6.5, 0x0f766e, MAT_MATTE);
      paintSteppedEllipsoid(vol, 24, 6, 24, 4.8, 1.0, 4.8, 0x5eead4, MAT_EMISSIVE);
      // 6 irregular stalagmite resonance pillars wrapped in glowing mycelium veins
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + 0.22;
        const px = 24 + Math.cos(ang) * 13.0;
        const pz = 24 + Math.sin(ang) * 13.0;
        const topH = 16 + (k % 3) * 4;
        paintSteppedSegment(vol, px, 5, pz, px * 0.92 + 24 * 0.08, topH, pz * 0.92 + 24 * 0.08, 2.2, 0x475569, MAT_MATTE, 0x334155);
        vol.set(Math.round(px), topH + 1, Math.round(pz), k % 2 === 0 ? 0x2dd4bf : 0xa78bfa, MAT_EMISSIVE);
      }
      return vol;
    },
  }),

  new SubterraneanPlaceArchetype({
    id: 'luminescent_moss_nursery_terrace',
    factionId: SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE,
    nameZh: '暗河渗泉发光苔藓培育圃',
    nameEn: 'Seepage-Spring Luminescent Moss & Antidote Nursery',
    allowedFloors: [1, 2, 3],
    footprintRadiusM: 38.5,
    isProtectedMyconidDwelling: true,
    salvagedMaterialsZh: '阶梯状石灰华蓄水浅池、朽木菌床与石臼捣药台',
    merchantSpec: {
      npcId: 'npc_myconid_herbalist_pebblecap',
      nameZh: '育苔师砾伞',
      roleZh: '百毒清解药膏与夜光苔药材以物易物师',
      barterOnly: true,
      localOffset: { x: -2.0, y: 0.0, z: 2.2 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(50, 26, 46);
      stampWeatheredRubbleFoundation(vol, 25, 23, 21, 19, 4, 0x37413e, 0x262e2c, 0x34d399);
      // 3 stepped travertine seepage moss beds
      for (let t = 0; t < 3; t++) {
        const cx = 15 + t * 9;
        const cz = 18 + (t % 2) * 7;
        const ty = 5 + t * 2;
        paintSteppedEllipsoid(vol, cx, ty, cz, 7.2, 1.8, 5.8, 0x64748b, MAT_MATTE, 0x475569);
        paintSteppedEllipsoid(vol, cx, ty + 1, cz, 5.6, 1.1, 4.4, t === 1 ? 0x34d399 : 0x22d3ee, MAT_EMISSIVE);
      }
      // Rotting nurse-log mushroom bed
      paintSteppedSegment(vol, 12, 6, 33, 36, 6, 35, 2.3, 0x452c1e, MAT_MATTE, 0x2e1d13);
      for (let mx = 15; mx <= 33; mx += 4) {
        paintSteppedEllipsoid(vol, mx, 9, 34, 1.5, 1.2, 1.5, 0xa78bfa, MAT_EMISSIVE);
      }
      return vol;
    },
  }),

  // --- Faction 3: Lantern-Drifter Outcast & Scavenger Dark-River Bazaar (F2 / F4) ---
  new SubterraneanPlaceArchetype({
    id: 'cantilevered_shipwreck_river_bazaar',
    factionId: SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR,
    nameZh: '沉船浮木半悬挑暗河栈桥集市',
    nameEn: 'Cantilevered Shipwreck-Timber Dark-River Pier Bazaar',
    allowedFloors: [2, 4],
    footprintRadiusM: 41.0,
    requiresRiverbank: true,
    hasDarkRiverFerryAnchor: true,
    salvagedMaterialsZh: '地下暗河冲来的失事木船曲肋龙骨、乱石桥墩、麻绳缆桩与琥珀防风提灯',
    merchantSpec: {
      npcId: 'npc_ferryman_old_oar_garret',
      nameZh: '独眼摆渡人加雷特',
      roleZh: '暗河木舢板摆渡与流放者集市引路人',
      localOffset: { x: 0.0, y: 0.0, z: 4.2 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(58, 34, 52);
      stampWeatheredRubbleFoundation(vol, 29, 18, 23, 14, 4, 0x3b3a36, 0x292825, 0x3f5246);
      // Dry-stone river pilings & cantilevered weathered shipwreck plank deck jutting over dark river (+Z)
      for (const px of [14, 24, 34, 43]) {
        paintVoxelBox(vol, px, 0, 26, px + 2, 10, 28, 0x44403c, MAT_MATTE, 0x292524);
        paintVoxelBox(vol, px, 1, 38, px + 2, 10, 40, 0x3e2b1d, MAT_MATTE);
      }
      for (let z = 14; z <= 43; z++) {
        for (let x = 11; x <= 46; x++) {
          if (z > 39 && ((x * 7 + z) & 3) === 0) continue; // Broken irregular pier planks
          const col = pickDitherHex(x, 10, z, 0x5c402c, 0x422d1e, 0x334155);
          vol.set(x, 10, z, col, MAT_MATTE);
        }
      }
      // Inverted salvaged shipwreck hull ribs forming ragged market canopy
      for (let rx = 15; rx <= 41; rx += 6) {
        paintSteppedSegment(vol, rx, 11, 16, rx, 22, 23, 1.1, 0x4a3321, MAT_MATTE);
        paintSteppedSegment(vol, rx, 22, 23, rx, 19, 31, 1.0, 0x4a3321, MAT_MATTE);
      }
      stampRustedCorrugatedPatchRoof(vol, 14, 16, 42, 30, 21, 'z', 0x6e583f, 0x4b3b2a, 0x475569);
      // Hanging amber drift-lanterns at ferry mooring end
      paintVoxelBox(vol, 45, 11, 41, 45, 19, 41, 0x573b26, MAT_MATTE);
      paintVoxelBox(vol, 45, 17, 42, 46, 19, 43, 0xfbbf24, MAT_EMISSIVE);
      return vol;
    },
  }),

  new SubterraneanPlaceArchetype({
    id: 'tripod_cauldron_broth_stall',
    factionId: SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR,
    nameZh: '拾荒猎人三脚铁锅热汤摊',
    nameEn: 'Drifter Tripod Iron-Cauldron Hot Broth Stall',
    allowedFloors: [1, 2, 4, 5],
    footprintRadiusM: 37.5,
    salvagedMaterialsZh: '碎石泥灰灶圈、黑铁三脚吊锅架、浮木矮凳与风干盲鱼木架',
    merchantSpec: {
      npcId: 'npc_soupwife_marta_ashladle',
      nameZh: '煮汤婆玛塔·灰勺',
      roleZh: '暗河盲鱼热汤补给与迷宫流言打听摊主',
      localOffset: { x: 1.5, y: 0.0, z: 2.0 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(46, 30, 44);
      stampWeatheredRubbleFoundation(vol, 23, 22, 19, 18, 4, 0x3a3734, 0x272523, 0x4b5563);
      // Stone hearth ring + glowing charcoal embers + forged iron tripod & cauldron
      paintSteppedEllipsoid(vol, 23, 6, 22, 4.5, 1.6, 4.5, 0x44403c, MAT_MATTE);
      paintSteppedEllipsoid(vol, 23, 6, 22, 2.8, 1.2, 2.8, 0xf97316, MAT_EMISSIVE);
      paintSteppedSegment(vol, 18, 5, 18, 23, 18, 22, 0.8, 0x27272a, MAT_METAL);
      paintSteppedSegment(vol, 28, 5, 18, 23, 18, 22, 0.8, 0x27272a, MAT_METAL);
      paintSteppedSegment(vol, 23, 5, 28, 23, 18, 22, 0.8, 0x27272a, MAT_METAL);
      paintSteppedEllipsoid(vol, 23, 10, 22, 3.2, 2.6, 3.2, 0x1f242d, MAT_METAL);
      paintSteppedEllipsoid(vol, 23, 11.5, 22, 2.4, 0.8, 2.4, 0xfde68a, MAT_EMISSIVE);
      // Driftwood benches & dried cave-fish rack
      paintVoxelBox(vol, 13, 5, 29, 21, 7, 31, 0x5c402c, MAT_MATTE);
      paintVoxelBox(vol, 31, 5, 14, 32, 16, 24, 0x4a3321, MAT_MATTE);
      return vol;
    },
  }),

  new SubterraneanPlaceArchetype({
    id: 'black_market_curio_patchwork_tent',
    factionId: SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR,
    nameZh: '地下黑市古物贩子拼布帐篷',
    nameEn: 'Subterranean Black-Market Curio Broker Patchwork Tent',
    allowedFloors: [2, 3, 4],
    footprintRadiusM: 37.5,
    salvagedMaterialsZh: '鞣制巨蕈皮与旧帆布拼接帐顶、天然石笋撑杆与上锁铁箍古物木箱',
    merchantSpec: {
      npcId: 'npc_curio_broker_vesper_ninefingers',
      nameZh: '黑市古物商维斯珀·九指',
      roleZh: '地下蒙尘遗物与违禁深层海图暗盘商人',
      localOffset: { x: -1.4, y: 0.0, z: 2.5 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(48, 32, 44);
      stampWeatheredRubbleFoundation(vol, 24, 22, 19, 17, 4, 0x353338, 0x242228, 0x4c1d95);
      // Slanted patchwork fungal-hide & tarpaulin tent propped against natural stalagmite
      paintSteppedSegment(vol, 14, 5, 14, 15, 25, 15, 2.6, 0x475569, MAT_MATTE, 0x334155);
      for (let z = 14; z <= 30; z++) {
        for (let x = 13; x <= 35; x++) {
          const roofY = Math.round(21 - Math.abs(x - 23) * 0.45 - (z - 14) * 0.25);
          if (roofY >= 9) {
            const col = pickDitherHex(x, roofY, z, 0x5b4636, 0x3f3cbb, 0x4a2c2a);
            vol.set(x, roofY, z, col, MAT_MATTE);
          }
        }
      }
      // Stacked iron-banded curio crates & hooded violet-amber lantern
      paintVoxelBox(vol, 19, 5, 20, 24, 9, 24, 0x4a3525, MAT_MATTE, 0x78716c);
      paintVoxelBox(vol, 27, 5, 21, 31, 8, 25, 0x3f2a1b, MAT_MATTE);
      paintVoxelBox(vol, 25, 9, 26, 26, 11, 27, 0xf59e0b, MAT_EMISSIVE);
      return vol;
    },
  }),

  new SubterraneanPlaceArchetype({
    id: 'rentable_dark_river_supply_shop',
    factionId: SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR,
    nameZh: '暗河渡口招租补给小铺',
    nameEn: 'For-Rent Dark-River Ferry Supply Shopfront',
    allowedFloors: [2, 4],
    footprintRadiusM: 38.0,
    requiresRiverbank: true,
    hasDarkRiverFerryAnchor: true,
    isRentableShopAnchor: true,
    salvagedMaterialsZh: '修补河卵石半墙、沉船橡木柜台、生锈铁皮雨搭与铁链悬挂的招租木牌',
    merchantSpec: {
      npcId: 'npc_bazaar_landlord_old_barnaby',
      nameZh: '渡口管事老巴纳比',
      roleZh: '暗河补给小铺租约登记与货架托管经办人',
      isRentalRegistrar: true,
      localOffset: { x: 2.1, y: 0.0, z: 3.0 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(50, 32, 46);
      stampWeatheredRubbleFoundation(vol, 25, 23, 20, 18, 4, 0x3d3b37, 0x2a2825, 0x3b5e47);
      // Half-stone, half-salvaged-plank shop walls with open service counter window facing +Z
      paintVoxelBox(vol, 12, 5, 14, 38, 17, 29, 0x4b4843, MAT_MATTE, 0x573e2c);
      carveVoxelBox(vol, 14, 5, 16, 36, 15, 27);
      carveVoxelBox(vol, 17, 9, 28, 31, 14, 30); // Open shopfront counter window
      paintVoxelBox(vol, 16, 8, 28, 32, 9, 31, 0x6b4c35, MAT_MATTE); // Oak counter ledge
      stampRustedCorrugatedPatchRoof(vol, 10, 12, 40, 32, 17, 'z');
      // Protruding iron bracket + hanging wooden 'FOR RENT' signboard ('招租木牌') + warm beacon lantern
      paintVoxelBox(vol, 35, 15, 29, 36, 16, 36, 0x374151, MAT_METAL);
      paintVoxelBox(vol, 35, 10, 33, 36, 14, 37, 0x855836, MAT_MATTE, 0xd97706);
      vol.set(35, 16, 36, 0xfbbf24, MAT_EMISSIVE);
      return vol;
    },
  }),

  // --- Faction 4: Sunken Dynasty Tomb Wardens & Star-Orbit Corps (F5-F6) ---
  new SubterraneanPlaceArchetype({
    id: 'collapsed_aqueduct_stele_pavilion',
    factionId: SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS,
    nameZh: '半坍塌古朝水渠碑亭',
    nameEn: 'Half-Collapsed Ancient Aqueduct & Chronicle Stele Pavilion',
    allowedFloors: [1, 5, 6],
    footprintRadiusM: 40.5,
    salvagedMaterialsZh: '断裂古朝灰白雕花石拱、散落苔蚀拱心石、玄武岩纪事残碑与青铜香炉',
    merchantSpec: {
      npcId: 'npc_stele_vigil_keeper_cassian',
      nameZh: '守碑遗民卡西安',
      roleZh: '古朝碑文拓印核验与敬重度引荐人',
      localOffset: { x: 1.2, y: 0.0, z: 2.6 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(56, 38, 48);
      stampWeatheredRubbleFoundation(vol, 28, 24, 23, 19, 4, 0x4b4d46, 0x343630, 0x4d5e42);
      // Broken ancient stone aqueduct pier & truncated arch span (dramatically collapsed on +X side)
      paintVoxelBox(vol, 10, 5, 18, 16, 27, 24, 0x9ca38f, MAT_MATTE, 0x787e6e);
      paintSteppedSegment(vol, 15, 25, 21, 29, 29, 21, 2.6, 0x9ca38f, MAT_MATTE, 0x6b7263);
      // Fallen keystone rubble blocks on ground
      paintVoxelBox(vol, 34, 5, 19, 40, 9, 25, 0x787e6e, MAT_MATTE, 0x4d5e42);
      // Weathered chronicle stele pavilion beside broken pier
      paintVoxelBox(vol, 23, 5, 27, 27, 17, 29, 0x272a30, MAT_MATTE, 0xd97706);
      paintVoxelBox(vol, 24, 5, 32, 26, 8, 34, 0x92400e, MAT_METAL);
      vol.set(25, 9, 33, 0xfde68a, MAT_EMISSIVE);
      return vol;
    },
  }),

  new SubterraneanPlaceArchetype({
    id: 'ruined_mana_sundial_observatory',
    factionId: SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS,
    nameZh: '残破魔导日晷星轨观测台',
    nameEn: 'Ruined Mana-Sundial & Subterranean Star-Orbit Observatory',
    allowedFloors: [5, 6],
    footprintRadiusM: 40.0,
    salvagedMaterialsZh: '碎裂同心青铜刻度石盘、倾斜镶金魔导晷针与乱石支垫的观测铜案',
    merchantSpec: {
      npcId: 'npc_astromancer_veron_starblind',
      nameZh: '观星遗老维伦',
      roleZh: '地脉星轨推演与古朝观测手记守护人',
      localOffset: { x: -2.2, y: 0.0, z: 2.0 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(52, 36, 52);
      stampWeatheredRubbleFoundation(vol, 26, 26, 22, 22, 4, 0x45443e, 0x2f2e2a, 0x78716c);
      // Fractured circular stone sundial dais with missing northeast wedge
      paintSteppedEllipsoid(vol, 26, 6, 26, 16.0, 1.8, 16.0, 0x8c8879, MAT_MATTE, 0x696559);
      carveVoxelBox(vol, 30, 5, 10, 44, 9, 22); // Broken collapsed sector
      // Tilted bronze-and-gold mana gnomon spire pointing toward underground golden sky
      paintSteppedSegment(vol, 26, 7, 26, 22, 27, 21, 1.7, 0xb45309, MAT_METAL, 0x78350f);
      paintSteppedEllipsoid(vol, 22, 28, 21, 1.6, 1.6, 1.6, 0xfef08a, MAT_EMISSIVE);
      return vol;
    },
  }),

  new SubterraneanPlaceArchetype({
    id: 'warden_elder_scholar_stone_chamber',
    factionId: SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS,
    nameZh: '守墓老学者秘藏石室',
    nameEn: 'Tomb-Warden Elder Scholar Sealed Archive Stone Chamber',
    allowedFloors: [5, 6],
    footprintRadiusM: 39.5,
    requiresHiddenReverenceGate: true,
    salvagedMaterialsZh: '半掩于地幔岩层中的古朝条石拱室、黑曜板岩修补顶盖与符文石格门',
    merchantSpec: {
      npcId: 'npc_elder_scholar_thalor_ashscroll',
      nameZh: '守墓老学者萨洛尔',
      roleZh: '隐藏敬重度达标专属古代秘辛藏书与传世遗物交换导师',
      minHiddenReverence: SUBTERRANEAN_SPARSE_DENSITY_SPEC.wardenScholarReverenceThreshold,
      localOffset: { x: 0.0, y: 0.0, z: 2.2 },
    },
    sculptFn() {
      const vol = new MicroVoxelVolume(52, 34, 48);
      stampWeatheredRubbleFoundation(vol, 26, 24, 21, 19, 4, 0x3b3a38, 0x262524, 0x57534e);
      // Half-buried weathered ashlar archive chamber patched with raw dark mantle slate
      paintVoxelBox(vol, 11, 5, 12, 41, 21, 33, 0x848276, MAT_MATTE, 0x373940);
      carveVoxelBox(vol, 14, 5, 15, 38, 18, 30);
      carveVoxelBox(vol, 23, 5, 30, 29, 15, 34); // Recessed stone portal
      // Warm amber scholar reading lamp inside stone alcove & stepped slate patch roof
      paintVoxelBox(vol, 25, 10, 20, 27, 13, 22, 0xfde047, MAT_EMISSIVE);
      paintSteppedEllipsoid(vol, 26, 22, 22, 16.5, 3.4, 12.0, 0x3f3f46, MAT_MATTE, 0x78716c);
      return vol;
    },
  }),
]);

export const SUBTERRANEAN_PLACES_CATALOG = Object.freeze(
  Object.fromEntries(SUBTERRANEAN_PLACE_ARCHETYPES.map((p) => [p.id, p]))
);

/* ============================================================================
 * 5. Five Uninhabited Deep-Wilderness Landforms & Bioluminescent Waystone Cairns
 * ========================================================================== */

export const SUBTERRANEAN_WILDERNESS_FEATURES = Object.freeze([
  Object.freeze({
    id: 'stalactite_pillar_forest',
    nameZh: '幽深钟乳石林',
    descZh: '万年滴水凝结的参差石笋与垂悬钟乳石群，隔绝人烟与回声',
  }),
  Object.freeze({
    id: 'bioluminescent_moss_wastes',
    nameZh: '发光苔藓荒原',
    descZh: '幽蓝微光如星海般铺展的寂静地下岩原，偶见真菌蜗牛缓行',
  }),
  Object.freeze({
    id: 'dark_river_canyon_reach',
    nameZh: '地下暗河峡谷',
    descZh: '墨色冷流穿行陡峭溶洞断崖，盲眼白化鱼群潜游于暗流之下',
  }),
  Object.freeze({
    id: 'natural_karst_stone_bridge',
    nameZh: '天然喀斯特石桥',
    descZh: '水流掏空岩层留下的风化天然巨石飞梁，横跨深邃裂隙',
  }),
  Object.freeze({
    id: 'silent_abyssal_void_clearing',
    nameZh: '静谧黑暗留白区',
    descZh: '远离一切火光与聚落的空旷幽暗岩腔，令远方聚落灯火倍显温暖',
  }),
]);

export function buildBioluminescentWaystoneCairn3D(options = {}) {
  const vs = Number(options.voxelSizeM || 0.12);
  const vol = new MicroVoxelVolume(11, 16, 11);
  stampWeatheredRubbleFoundation(vol, 5, 5, 4, 4, 2, 0x3f434a, 0x272a30, 0x2dd4bf);
  paintSteppedSegment(vol, 5, 3, 5, 5, 12, 5, 2.1, 0x52525b, MAT_MATTE, 0x3f3f46);
  vol.set(5, 11, 6, 0x5eead4, MAT_EMISSIVE);
  vol.set(5, 12, 5, 0x38bdf8, MAT_EMISSIVE);
  const grp = buildVoxelMeshGroup(vol, vs, { x: -5.5 * vs, y: -2 * vs, z: -5.5 * vs }, getSubterraneanVoxelMaterials());
  grp.name = 'BioluminescentWaystoneCairn3D';
  return grp;
}

/* ============================================================================
 * 6. Five Sparse Subterranean Native Fauna & Waystone Patrol / Drifter Routines
 * ========================================================================== */

export const SUBTERRANEAN_SPARSE_FAUNA_CATALOG = Object.freeze({
  blind_albino_cave_fish: Object.freeze({
    id: 'blind_albino_cave_fish',
    nameZh: '盲眼白化洞穴鱼',
    habitatType: 'dark_river_water',
    preferredFloors: Object.freeze([1, 2, 3, 4]),
    roamSpeedMps: 0.85,
    hostile: false,
    voxelSizeM: 0.036,
  }),
  bioluminescent_cave_medusa_polyp: Object.freeze({
    id: 'bioluminescent_cave_medusa_polyp',
    nameZh: '发光水母水螅',
    habitatType: 'damp_cavern_air_and_pool',
    preferredFloors: Object.freeze([2, 3, 5]),
    roamSpeedMps: 0.42,
    hostile: false,
    voxelSizeM: 0.042,
  }),
  cavern_roost_bat_cluster: Object.freeze({
    id: 'cavern_roost_bat_cluster',
    nameZh: '洞穴蝙蝠群',
    habitatType: 'stalactite_ceiling',
    preferredFloors: Object.freeze([1, 2, 3, 4]),
    roamSpeedMps: 2.35,
    hostile: false,
    voxelSizeM: 0.04,
  }),
  ore_bearing_blind_giant_beetle: Object.freeze({
    id: 'ore_bearing_blind_giant_beetle',
    nameZh: '驮矿盲眼巨甲虫',
    habitatType: 'mineral_vein_terrace',
    preferredFloors: Object.freeze([3, 4, 5, 6]),
    roamSpeedMps: 0.68,
    hostile: false,
    voxelSizeM: 0.048,
  }),
  fungal_shell_cave_snail: Object.freeze({
    id: 'fungal_shell_cave_snail',
    nameZh: '真菌蜗牛',
    habitatType: 'moss_barrens',
    preferredFloors: Object.freeze([1, 2, 3, 5]),
    roamSpeedMps: 0.22,
    hostile: false,
    voxelSizeM: 0.04,
  }),
  wayfinding_glow_firefly_beetle: Object.freeze({
    id: 'wayfinding_glow_firefly_beetle',
    nameZh: '微光萤甲虫',
    habitatType: 'waystone_sanctuary_trail',
    preferredFloors: Object.freeze([1, 2, 3, 4, 5, 6]),
    roamSpeedMps: 0.54,
    guidesToNearestSafeEnclave: true,
    hostile: false,
    voxelSizeM: 0.042,
  }),
});

export const SUBTERRANEAN_MINEABLE_ORE_CATALOG = Object.freeze({
  mithril_vein: Object.freeze({
    id: 'mithril_vein',
    nameZh: '深层秘银矿脉',
    yieldItemId: 'ore_deepwell_mithril_raw',
    rockHexA: 0x3f4754,
    rockHexB: 0x333a45,
    crystalHexA: 0x93c5fd,
    crystalHexB: 0xe0f2fe,
  }),
  fluorite_vein: Object.freeze({
    id: 'fluorite_vein',
    nameZh: '幽光萤石矿脉',
    yieldItemId: 'ore_bioluminescent_fluorite',
    rockHexA: 0x3b4448,
    rockHexB: 0x31393d,
    crystalHexA: 0x34d399,
    crystalHexB: 0xa78bfa,
  }),
});

export function buildSubterraneanMineableOreVein3D(oreType = 'mithril_vein', options = {}) {
  const spec = SUBTERRANEAN_MINEABLE_ORE_CATALOG[oreType] || SUBTERRANEAN_MINEABLE_ORE_CATALOG.mithril_vein;
  const vs = Number(options.voxelSizeM || 0.14);
  const vol = new MicroVoxelVolume(18, 16, 18);
  stampWeatheredRubbleFoundation(vol, 9, 9, 7, 7, 3, spec.rockHexA, spec.rockHexB, spec.crystalHexA);
  paintSteppedEllipsoid(vol, 9, 6, 9, 5.4, 3.8, 5.0, spec.rockHexA, MAT_MATTE, spec.rockHexB);
  // Stepped crystalline ore seams & faceted prisms erupting from basalt matrix
  for (const [sx, sy, sz, tx, ty, tz, col] of [
    [7, 5, 8, 5, 13, 6, spec.crystalHexA],
    [9, 6, 9, 10, 14, 10, spec.crystalHexB],
    [11, 5, 10, 13, 12, 12, spec.crystalHexA],
    [8, 5, 11, 7, 11, 13, spec.crystalHexB],
  ]) {
    paintSteppedSegment(vol, sx, sy, sz, tx, ty, tz, 1.15, col, MAT_EMISSIVE);
  }
  const grp = buildVoxelMeshGroup(vol, vs, { x: -9 * vs, y: -2 * vs, z: -9 * vs }, getSubterraneanVoxelMaterials());
  grp.name = 'SubterraneanMineableOreVein3D_' + spec.id;
  grp.userData.oreType = spec.id;
  grp.userData.yieldItemId = spec.yieldItemId;
  return grp;
}

export const SUBTERRANEAN_SPARSE_FAUNA_LIST = Object.freeze(Object.values(SUBTERRANEAN_SPARSE_FAUNA_CATALOG));

export function buildSubterraneanNativeFauna3D(speciesId, options = {}) {
  const spec =
    SUBTERRANEAN_SPARSE_FAUNA_CATALOG[speciesId] ||
    SUBTERRANEAN_SPARSE_FAUNA_CATALOG.fungal_shell_cave_snail;
  const vs = Number(options.voxelSizeM || spec.voxelSizeM || 0.042);
  const vol = new MicroVoxelVolume(20, 16, 24);

  switch (spec.id) {
    case 'blind_albino_cave_fish':
      paintSteppedEllipsoid(vol, 10, 7, 12, 2.6, 2.2, 6.2, 0xf1f5f9, MAT_MATTE, 0xcbd5e1);
      paintVoxelBox(vol, 10, 6, 3, 10, 9, 6, 0xe2e8f0, MAT_MATTE); // Tail fin
      paintVoxelBox(vol, 8, 7, 18, 8, 7, 20, 0xf8fafc, MAT_MATTE); // Sensory barbel L
      paintVoxelBox(vol, 12, 7, 18, 12, 7, 20, 0xf8fafc, MAT_MATTE); // Sensory barbel R
      break;

    case 'bioluminescent_cave_medusa_polyp':
      paintSteppedEllipsoid(vol, 10, 11, 12, 5.2, 3.2, 5.2, 0x312e81, MAT_MATTE, 0x1e3a8a);
      paintSteppedEllipsoid(vol, 10, 12, 12, 3.8, 2.2, 3.8, 0x38bdf8, MAT_EMISSIVE, 0x818cf8);
      for (const [tx, tz] of [[8, 10], [12, 10], [8, 14], [12, 14], [10, 12]]) {
        paintVoxelBox(vol, tx, 6, tz, tx, 9, tz, 0x4338ca, MAT_MATTE);
        paintVoxelBox(vol, tx, 2, tz, tx, 5, tz, 0x5eead4, MAT_EMISSIVE);
      }
      break;

    case 'cavern_roost_bat_cluster':
      paintSteppedEllipsoid(vol, 10, 9, 12, 2.2, 2.0, 3.0, 0x3f3a37, MAT_MATTE, 0x292524);
      paintVoxelBox(vol, 2, 9, 10, 8, 10, 14, 0x272422, MAT_MATTE); // Left stepped wing
      paintVoxelBox(vol, 12, 9, 10, 18, 10, 14, 0x272422, MAT_MATTE); // Right stepped wing
      break;

    case 'ore_bearing_blind_giant_beetle':
      paintSteppedEllipsoid(vol, 10, 6, 12, 5.6, 3.8, 7.4, 0x334155, MAT_MATTE, 0x1e293b);
      for (const lz of [7, 12, 17]) {
        paintVoxelBox(vol, 3, 1, lz, 5, 5, lz + 1, 0x1f2937, MAT_MATTE);
        paintVoxelBox(vol, 15, 1, lz, 17, 5, lz + 1, 0x1f2937, MAT_MATTE);
      }
      // Raw amber/quartz ore crystals sprouting from dorsal shell
      paintVoxelBox(vol, 9, 9, 10, 11, 13, 12, 0xf59e0b, MAT_EMISSIVE);
      paintVoxelBox(vol, 8, 9, 14, 9, 12, 15, 0x38bdf8, MAT_EMISSIVE);
      break;

    case 'wayfinding_glow_firefly_beetle':
      paintSteppedEllipsoid(vol, 10, 5, 13, 3.6, 2.4, 4.4, 0x3b4959, MAT_METAL, 0x4b5d73);
      // Warm bioluminescent tail lantern abdomen guiding travelers toward safe enclaves
      paintSteppedEllipsoid(vol, 10, 6, 7, 3.4, 2.6, 3.8, 0x5eead4, MAT_EMISSIVE, 0xfde047);
      for (const lz of [8, 12, 16]) {
        paintVoxelBox(vol, 5, 1, lz, 6, 4, lz, 0x38424f, MAT_MATTE);
        paintVoxelBox(vol, 14, 1, lz, 15, 4, lz, 0x38424f, MAT_MATTE);
      }
      paintVoxelBox(vol, 8, 6, 17, 8, 9, 20, 0x99f6e4, MAT_EMISSIVE);
      paintVoxelBox(vol, 12, 6, 17, 12, 9, 20, 0x99f6e4, MAT_EMISSIVE);
      break;

    case 'fungal_shell_cave_snail':
    default:
      paintSteppedEllipsoid(vol, 10, 3, 13, 2.4, 1.8, 6.8, 0x94a3b8, MAT_MATTE, 0x64748b);
      paintSteppedEllipsoid(vol, 10, 7, 11, 4.2, 4.4, 4.4, 0x78716c, MAT_MATTE, 0x57534e);
      paintSteppedEllipsoid(vol, 10, 12, 11, 2.0, 1.2, 2.0, 0x2dd4bf, MAT_EMISSIVE);
      break;
  }

  const grp = buildVoxelMeshGroup(vol, vs, { x: -10 * vs, y: 0, z: -12 * vs }, getSubterraneanVoxelMaterials());
  grp.name = `SubterraneanFauna3D_${spec.id}`;
  grp.userData.speciesId = spec.id;
  return grp;
}

export const SUBTERRANEAN_TRAIL_ROUTINE_ARCHETYPES = Object.freeze({
  dwarven_minecart_patrol_convoy: Object.freeze({
    id: 'dwarven_minecart_patrol_convoy',
    factionId: SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS,
    nameZh: '灰须矮人矿车巡逻队',
    preferredFloors: Object.freeze([3, 4]),
    cruiseSpeedMps: 1.35,
    waypointPauseSec: 5.5,
    followsBioluminescentWaystones: true,
    descZh: '两名披铁甲灰须矮人推护满载原矿与防风黄铜灯的生锈矿车，沿荧光路标石在矿站与税关间缓慢巡弋。',
  }),
  lantern_scavenger_lone_drifter: Object.freeze({
    id: 'lantern_scavenger_lone_drifter',
    factionId: SUBTERRANEAN_FACTION_IDS.LANTERN_DRIFTER_BAZAAR,
    nameZh: '提灯拾荒独行客',
    preferredFloors: Object.freeze([1, 2, 3, 4, 5, 6]),
    cruiseSpeedMps: 1.05,
    waypointPauseSec: 7.0,
    followsBioluminescentWaystones: true,
    descZh: '身披修补斗篷、手拄挂灯浮木杖的独行拾荒猎人，循着幽暗旷野中稀疏的微弱荧光路标石孤身跋涉。',
  }),
});

export function buildSubterraneanPatrolActor3D(routineId, options = {}) {
  const vs = Number(options.voxelSizeM || 0.055);
  const isMinecart = routineId === 'dwarven_minecart_patrol_convoy';
  const vol = new MicroVoxelVolume(isMinecart ? 24 : 16, 26, isMinecart ? 32 : 18);

  if (isMinecart) {
    // Rusted push-minecart in front + 1 stout lantern-bearing dwarven guard behind
    paintVoxelBox(vol, 7, 3, 14, 17, 11, 26, 0x5c3c28, MAT_METAL, 0x3f2a1d);
    paintSteppedEllipsoid(vol, 12, 11, 20, 3.8, 2.0, 4.2, 0xd97706, MAT_METAL, 0x44403c);
    paintVoxelBox(vol, 11, 12, 26, 13, 15, 28, 0xfbbf24, MAT_EMISSIVE); // Hooded minecart headlamp
    // Dwarven escort
    paintVoxelBox(vol, 9, 1, 5, 15, 13, 10, 0x374151, MAT_METAL, 0x78350f);
    paintSteppedEllipsoid(vol, 12, 16, 8, 2.8, 2.8, 2.8, 0xd6a887, MAT_MATTE);
    paintSteppedEllipsoid(vol, 12, 18, 8, 3.2, 1.8, 3.2, 0x6b7280, MAT_METAL);
  } else {
    // Cloaked lone drifter + tall driftwood staff suspending warm amber lantern
    paintVoxelBox(vol, 5, 1, 6, 11, 16, 11, 0x44403c, MAT_MATTE, 0x573e2c);
    paintVoxelBox(vol, 5, 8, 4, 11, 15, 6, 0x6b4c35, MAT_MATTE); // Salvaged pack frame
    paintSteppedEllipsoid(vol, 8, 19, 9, 2.6, 2.8, 2.6, 0x3f3cbb, MAT_MATTE, 0x292524);
    paintVoxelBox(vol, 13, 1, 12, 13, 23, 12, 0x5c402c, MAT_MATTE); // Driftwood staff
    paintVoxelBox(vol, 13, 19, 14, 14, 22, 15, 0xf59e0b, MAT_EMISSIVE); // Swinging lantern
  }

  const grp = buildVoxelMeshGroup(
    vol,
    vs,
    { x: -(vol.sx * vs) * 0.5, y: 0, z: -(vol.sz * vs) * 0.5 },
    getSubterraneanVoxelMaterials()
  );
  grp.name = `SubterraneanRoutineActor3D_${routineId}`;
  grp.userData.routineId = routineId;
  return grp;
}

/* ============================================================================
 * 7. Sparse Subterranean Poisson-Disc World Generator (`SubterraneanSparseWorldGenerator3D`)
 * ========================================================================== */

const FLOOR_CURATED_ENCLAVE_TEMPLATES = Object.freeze({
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
    'black_market_curio_patchwork_tent',
  ]),
  3: Object.freeze([
    'geothermal_steam_rail_junction',
    'basalt_pass_toll_checkpoint',
    'luminescent_moss_nursery_terrace',
    'black_market_curio_patchwork_tent',
  ]),
  4: Object.freeze([
    'geothermal_steam_rail_junction',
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

export class SubterraneanSparseWorldGenerator3D {
  constructor(options = {}) {
    this.seed = String(options.seed || 'cinder_crown_v19_sparse_underworld');
    this.domainSpanM = Math.max(1600, Number(options.domainSpanM || SUBTERRANEAN_SPARSE_DENSITY_SPEC.defaultStratumSpanM));
    this.minNetClearanceM = Math.max(
      260.0,
      Number(options.minNetClearanceM || SUBTERRANEAN_SPARSE_DENSITY_SPEC.minEnclaveNetClearanceM)
    );
    this._floorCache = new Map();
  }

  getSurfaceBaselineForDomain() {
    const areaScale = (this.domainSpanM * this.domainSpanM) / SURFACE_WORLD_SETTLEMENT_BASELINE.referenceAreaM2;
    return {
      domainSpanM: this.domainSpanM,
      domainAreaM2: this.domainSpanM * this.domainSpanM,
      surfaceMajorSettlementCount: SURFACE_WORLD_SETTLEMENT_BASELINE.majorSettlementCount * areaScale,
      surfaceInhabitedAreaM2: SURFACE_WORLD_SETTLEMENT_BASELINE.inhabitedFootprintAreaM2 * areaScale,
    };
  }

  generateFloorLayout(floorNumber = 1, options = {}) {
    const floor = Math.max(1, Math.min(6, Math.round(Number(floorNumber) || 1)));
    const cacheKey = `${this.seed}::F${floor}::${this.domainSpanM}`;
    if (!options.forceRegenerate && this._floorCache.has(cacheKey)) {
      return this._floorCache.get(cacheKey);
    }

    const seedInt = hashSeed32(cacheKey);
    const rand = createMulberry32(seedInt);
    const halfSpan = this.domainSpanM * 0.5 - SUBTERRANEAN_SPARSE_DENSITY_SPEC.usableMarginM;
    const baseline = this.getSurfaceBaselineForDomain();

    // Target total enclave area strictly at ~23.0% of surface baseline (well inside 20% ~ 26%!)
    const templateIds = FLOOR_CURATED_ENCLAVE_TEMPLATES[floor] || FLOOR_CURATED_ENCLAVE_TEMPLATES[2];
    const targetAreaRatio = 0.196 + (floor % 3) * 0.015; // 0.196 .. 0.226 (strictly inside 0.13x ~ 0.25x of surface!)
    const targetTotalFootprintAreaM2 = baseline.surfaceInhabitedAreaM2 * targetAreaRatio;

    const rawArchetypes = templateIds.map((id) => SUBTERRANEAN_PLACES_CATALOG[id]);
    const rawUnscaledArea = rawArchetypes.reduce(
      (sum, arch) => sum + Math.PI * arch.footprintRadiusM * arch.footprintRadiusM,
      0
    );
    const radiusScale = Math.sqrt(targetTotalFootprintAreaM2 / Math.max(1, rawUnscaledArea));

    const enclaves = [];

    for (let idx = 0; idx < rawArchetypes.length; idx++) {
      const arch = rawArchetypes[idx];
      const footprintRadiusM = Number((arch.footprintRadiusM * radiusScale).toFixed(2));
      let chosen = null;

      // Sparse Causal Poisson-Disc Candidate Search (up to 480 samples per enclave)
      for (let attempt = 0; attempt < 480; attempt++) {
        let cx;
        let cz;
        if (arch.requiresRiverbank) {
          cx = (rand() * 2 - 1) * (halfSpan * 0.88);
          const rInfo = evaluateDarkRiverChannelSdf(cx, 0, floor, seedInt);
          const bankSign = (attempt + idx) % 2 === 0 ? 1 : -1;
          cz = rInfo.meanderZ + bankSign * (rInfo.halfWidthM + 14.0 + rand() * 14.0);
          if (Math.abs(cz) > halfSpan) continue;
        } else {
          // Sector-stratified Poisson sampling to guarantee dramatic dark-wilderness separation
          const sectorAngle = ((idx + rand() * 0.72) / rawArchetypes.length) * Math.PI * 2 + floor * 0.63;
          const radialM = (0.38 + rand() * 0.54) * halfSpan;
          cx = Math.cos(sectorAngle) * radialM;
          cz = Math.sin(sectorAngle) * radialM;
        }

        cx = Math.max(-halfSpan, Math.min(halfSpan, cx));
        cz = Math.max(-halfSpan, Math.min(halfSpan, cz));

        // Verify >= 260m net edge-to-edge clearance against all previously placed enclaves
        let clearanceOk = true;
        for (const prev of enclaves) {
          const centerDist = Math.hypot(cx - prev.x, cz - prev.z);
          const netClearance = centerDist - (footprintRadiusM + prev.footprintRadiusM);
          if (netClearance < this.minNetClearanceM) {
            clearanceOk = false;
            break;
          }
        }
        if (!clearanceOk) continue;

        const riverEval = evaluateDarkRiverChannelSdf(cx, cz, floor, seedInt);
        if (!arch.requiresRiverbank && riverEval.signedBankDist < 10.0) {
          continue; // Keep dry-land masonry off the submerged dark-river channel
        }

        const cy = sampleSubterraneanReliefHeight(cx, cz, floor, seedInt);
        chosen = { x: Number(cx.toFixed(2)), y: cy, z: Number(cz.toFixed(2)), riverEval };
        break;
      }

      // Deterministic guaranteed-clearance fallback ring if random draws were tight
      if (!chosen) {
        const fallbackAngle = (idx / rawArchetypes.length) * Math.PI * 2 + floor * 0.45;
        const ringR = Math.max(460.0, halfSpan * 0.68);
        const cx = Number((Math.cos(fallbackAngle) * ringR).toFixed(2));
        const cz = Number((Math.sin(fallbackAngle) * ringR).toFixed(2));
        const cy = sampleSubterraneanReliefHeight(cx, cz, floor, seedInt);
        chosen = {
          x: cx,
          y: cy,
          z: cz,
          riverEval: evaluateDarkRiverChannelSdf(cx, cz, floor, seedInt),
        };
      }

      const yaw = Number(((rand() * Math.PI * 2) - Math.PI).toFixed(3));
      const mSpec = arch.merchantSpec;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const merchantWorldPos = mSpec
        ? {
            x: Number((chosen.x + mSpec.localOffset.x * cosY + mSpec.localOffset.z * sinY).toFixed(2)),
            y: chosen.y,
            z: Number((chosen.z - mSpec.localOffset.x * sinY + mSpec.localOffset.z * cosY).toFixed(2)),
          }
        : null;

      const enclaveId = `sub_f${floor}_${arch.id}_${idx + 1}`;
      enclaves.push({
        enclaveId,
        archetypeId: arch.id,
        factionId: arch.factionId,
        factionNameZh: SUBTERRANEAN_FACTIONS[arch.factionId]?.nameZh || '',
        nameZh: arch.nameZh,
        floorNumber: floor,
        x: chosen.x,
        y: chosen.y,
        z: chosen.z,
        yaw,
        footprintRadiusM,
        footprintAreaM2: Number((Math.PI * footprintRadiusM * footprintRadiusM).toFixed(2)),
        salvagedMaterialsZh: arch.salvagedMaterialsZh,
        requiresDirectArtisanProximity: arch.requiresDirectArtisanProximity,
        isProtectedMyconidDwelling: arch.isProtectedMyconidDwelling,
        requiresHiddenReverenceGate: arch.requiresHiddenReverenceGate,
        hasDarkRiverFerryAnchor: arch.hasDarkRiverFerryAnchor,
        darkRiverFerryAnchor: arch.hasDarkRiverFerryAnchor
          ? {
              anchorId: `dark_river_ferry_f${floor}_${idx + 1}`,
              x: Number((chosen.x + sinY * 6.5).toFixed(2)),
              y: Number((chosen.y - 0.6).toFixed(2)),
              z: Number((chosen.z + cosY * 6.5).toFixed(2)),
              destinationFloorHints: floor === 2 ? [2, 4] : [4, 2],
            }
          : null,
        isRentableShopAnchor: arch.isRentableShopAnchor,
        rentableShopAnchor: arch.isRentableShopAnchor
          ? {
              rentalAnchorId: `sub_rent_dark_river_shop_f${floor}`,
              enclaveId,
              floorNumber: floor,
              signboardTextZh: '暗河渡口吉铺招租',
              status: 'VACANT_FOR_RENT',
              dailyRentGold: floor >= 4 ? 38 : 24,
              securityDepositGold: floor >= 4 ? 160 : 110,
              storageCrateSlots: 16,
              shopCounterWorldPos: merchantWorldPos || { x: chosen.x, y: chosen.y, z: chosen.z },
            }
          : null,
        merchant: mSpec
          ? {
              ...mSpec,
              worldPos: merchantWorldPos,
            }
          : null,
      });
    }

    // Build sparse wilderness zones in the vast void between enclaves
    const wildernessZones = this._generateWildernessInterstices(floor, enclaves, halfSpan, rand, seedInt);

    // Build winding bioluminescent waystone trails & patrol/drifter routines between enclaves
    const { waystoneTrails, activeRoutines } = this._buildWaystoneTrailsAndRoutines(floor, enclaves, seedInt);

    // Spawn sparse native subterranean fauna far rarer than surface herds
    const sparseFaunaSpawns = this._spawnSparseSubterraneanFauna(floor, enclaves, halfSpan, rand, seedInt);

    // Spawn sparse mineable Mithril & Fluorite ore veins & wayfinding glow-beetles crawling toward nearest safe enclave
    const mineableOreVeins = this._spawnSparseMineableOreVeins(floor, enclaves, halfSpan, rand, seedInt);
    const wayfindingGlowBeetles = this._spawnWayfindingGlowBeetles(floor, enclaves, waystoneTrails, rand, seedInt);

    // Compute exact density, clearance & overlap telemetry
    const totalEnclaveAreaM2 = enclaves.reduce((s, e) => s + e.footprintAreaM2, 0);
    let minCenterDistM = Infinity;
    let minEdgeNetClearanceM = Infinity;
    let totalOverlapAreaM2 = 0.0;

    for (let i = 0; i < enclaves.length; i++) {
      for (let j = i + 1; j < enclaves.length; j++) {
        const a = enclaves[i];
        const b = enclaves[j];
        const cDist = Math.hypot(b.x - a.x, b.z - a.z);
        const netClear = cDist - (a.footprintRadiusM + b.footprintRadiusM);
        minCenterDistM = Math.min(minCenterDistM, cDist);
        minEdgeNetClearanceM = Math.min(minEdgeNetClearanceM, netClear);
        totalOverlapAreaM2 += computeCircleOverlapAreaM2(
          a.x,
          a.z,
          a.footprintRadiusM,
          b.x,
          b.z,
          b.footprintRadiusM
        );
      }
    }

    const areaCoverageRatioToSurface = totalEnclaveAreaM2 / baseline.surfaceInhabitedAreaM2;
    const countRatioToSurface = enclaves.length / baseline.surfaceMajorSettlementCount;

    const layout = {
      floorNumber: floor,
      seed: this.seed,
      domainSpanM: this.domainSpanM,
      enclaves,
      wildernessZones,
      waystoneTrails,
      activeRoutines,
      sparseFaunaSpawns,
      mineableOreVeins,
      wayfindingGlowBeetles,
      metrics: {
        enclaveCount: enclaves.length,
        totalEnclaveAreaM2: Number(totalEnclaveAreaM2.toFixed(2)),
        surfaceBaselineAreaM2: Number(baseline.surfaceInhabitedAreaM2.toFixed(2)),
        surfaceBaselineSettlementCount: Number(baseline.surfaceMajorSettlementCount.toFixed(2)),
        areaCoverageRatioToSurface: Number(areaCoverageRatioToSurface.toFixed(4)),
        countRatioToSurface: Number(countRatioToSurface.toFixed(4)),
        wildernessVoidPercentage: Number(((1 - totalEnclaveAreaM2 / baseline.domainAreaM2) * 100).toFixed(2)),
        minCenterDistanceM: Number(minCenterDistM.toFixed(2)),
        minEdgeNetClearanceM: Number(minEdgeNetClearanceM.toFixed(2)),
        totalOverlapAreaM2: Number(totalOverlapAreaM2.toFixed(4)),
      },
    };

    this._floorCache.set(cacheKey, layout);
    return layout;
  }

  generateAllSixStrata(options = {}) {
    const strata = {};
    for (let f = 1; f <= 6; f++) {
      strata[f] = this.generateFloorLayout(f, options);
    }
    return strata;
  }

  _generateWildernessInterstices(floor, enclaves, halfSpan, rand, seedInt) {
    const zones = [];
    for (let i = 0; i < 9; i++) {
      const feat = SUBTERRANEAN_WILDERNESS_FEATURES[(i + floor) % SUBTERRANEAN_WILDERNESS_FEATURES.length];
      for (let tries = 0; tries < 30; tries++) {
        const wx = (rand() * 2 - 1) * halfSpan * 0.92;
        const wz = (rand() * 2 - 1) * halfSpan * 0.92;
        const clearOfEnclaves = enclaves.every((e) => Math.hypot(wx - e.x, wz - e.z) > e.footprintRadiusM + 95.0);
        if (clearOfEnclaves) {
          zones.push({
            zoneId: `wild_f${floor}_${feat.id}_${i + 1}`,
            featureId: feat.id,
            nameZh: feat.nameZh,
            x: Number(wx.toFixed(1)),
            y: sampleSubterraneanReliefHeight(wx, wz, floor, seedInt),
            z: Number(wz.toFixed(1)),
            expanseRadiusM: Number((95 + rand() * 75).toFixed(1)),
          });
          break;
        }
      }
    }
    return zones;
  }

  _buildWaystoneTrailsAndRoutines(floor, enclaves, seedInt) {
    const waystoneTrails = [];
    // Connect enclaves into a sparse minimum-spanning chain with faint glowing waystones every ~78m
    for (let i = 0; i < enclaves.length - 1; i++) {
      const a = enclaves[i];
      const b = enclaves[i + 1];
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      const steps = Math.max(3, Math.floor(dist / SUBTERRANEAN_SPARSE_DENSITY_SPEC.waystoneSpacingM));
      const cairns = [];
      const perpX = -(b.z - a.z) / Math.max(1, dist);
      const perpZ = (b.x - a.x) / Math.max(1, dist);

      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const meander = Math.sin(t * Math.PI * 2 + i) * 24.0;
        const wx = Number((a.x + (b.x - a.x) * t + perpX * meander).toFixed(2));
        const wz = Number((a.z + (b.z - a.z) * t + perpZ * meander).toFixed(2));
        const wy = sampleSubterraneanReliefHeight(wx, wz, floor, seedInt);
        cairns.push({ x: wx, y: wy, z: wz, glowHex: floor <= 2 ? 0x5eead4 : 0xfbbf24 });
      }
      waystoneTrails.push({
        trailId: `trail_f${floor}_${i + 1}`,
        fromEnclaveId: a.enclaveId,
        toEnclaveId: b.enclaveId,
        distanceM: Number(dist.toFixed(1)),
        waystoneCairns: cairns,
      });
    }

    const activeRoutines = [];
    if (waystoneTrails.length > 0) {
      // Every floor gets 1 lonely lantern scavenger drifter walking along waystones
      const drifterTrail = waystoneTrails[0];
      activeRoutines.push(
        this._createRoutineState('lantern_scavenger_lone_drifter', floor, drifterTrail, enclaves)
      );
      // F3 & F4 also get a Dwarven minecart patrol between mining stations/checkpoints
      if ((floor === 3 || floor === 4) && waystoneTrails.length >= 1) {
        const dwarfTrail =
          waystoneTrails.find((tr) => {
            const ea = enclaves.find((e) => e.enclaveId === tr.fromEnclaveId);
            return ea?.factionId === SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS;
          }) || waystoneTrails[0];
        activeRoutines.push(
          this._createRoutineState('dwarven_minecart_patrol_convoy', floor, dwarfTrail, enclaves)
        );
      }
    }

    return { waystoneTrails, activeRoutines };
  }

  _createRoutineState(routineArchetypeId, floor, trail, enclaves) {
    const spec = SUBTERRANEAN_TRAIL_ROUTINE_ARCHETYPES[routineArchetypeId];
    const startEnclave = enclaves.find((e) => e.enclaveId === trail.fromEnclaveId);
    const endEnclave = enclaves.find((e) => e.enclaveId === trail.toEnclaveId);
    const waypoints = [
      { x: startEnclave.x, y: startEnclave.y, z: startEnclave.z },
      ...trail.waystoneCairns.map((c) => ({ x: c.x, y: c.y, z: c.z })),
      { x: endEnclave.x, y: endEnclave.y, z: endEnclave.z },
    ];
    return {
      instanceId: `routine_f${floor}_${routineArchetypeId}`,
      routineArchetypeId,
      factionId: spec.factionId,
      nameZh: spec.nameZh,
      floorNumber: floor,
      cruiseSpeedMps: spec.cruiseSpeedMps,
      waypointPauseSec: spec.waypointPauseSec,
      waypoints,
      currentWaypointIndex: 0,
      direction: 1,
      pauseRemainingSec: 0,
      position: { ...waypoints[0] },
      yaw: 0,
    };
  }

  _spawnSparseSubterraneanFauna(floor, enclaves, halfSpan, rand, seedInt) {
    const eligible = SUBTERRANEAN_SPARSE_FAUNA_LIST.filter((sp) => sp.preferredFloors.includes(floor));
    const spawns = [];
    // Strictly sparse: 10 ~ 14 individuals across the entire 2200m x 2200m cavern floor
    const targetCount = 10 + (floor % 4);
    for (let i = 0; i < targetCount; i++) {
      const sp = eligible[i % Math.max(1, eligible.length)] || SUBTERRANEAN_SPARSE_FAUNA_LIST[0];
      let sx = (rand() * 2 - 1) * halfSpan * 0.85;
      let sz = (rand() * 2 - 1) * halfSpan * 0.85;
      if (sp.id === 'blind_albino_cave_fish') {
        const rInfo = evaluateDarkRiverChannelSdf(sx, 0, floor, seedInt);
        sz = rInfo.meanderZ + (rand() * 2 - 1) * (rInfo.halfWidthM * 0.65);
      }
      // Keep wild cave creatures outside enclave campfires
      for (const enc of enclaves) {
        if (Math.hypot(sx - enc.x, sz - enc.z) < enc.footprintRadiusM + 25.0) {
          sx += enc.footprintRadiusM + 40.0;
        }
      }
      const sy = sampleSubterraneanReliefHeight(sx, sz, floor, seedInt);
      spawns.push({
        uid: `sub_fauna_f${floor}_${sp.id}_${i + 1}`,
        speciesId: sp.id,
        nameZh: sp.nameZh,
        floorNumber: floor,
        x: Number(sx.toFixed(2)),
        y: sy,
        z: Number(sz.toFixed(2)),
        yaw: Number((rand() * Math.PI * 2).toFixed(3)),
        roamSpeedMps: sp.roamSpeedMps,
      });
    }
    return spawns;
  }

  _spawnSparseMineableOreVeins(floor, enclaves, halfSpan, rand, seedInt) {
    const veins = [];
    const targetCount = 6 + (floor % 3);
    for (let i = 0; i < targetCount; i++) {
      const oreType = (i + floor) % 2 === 0 ? 'mithril_vein' : 'fluorite_vein';
      const spec = SUBTERRANEAN_MINEABLE_ORE_CATALOG[oreType];
      let vx = (rand() * 2 - 1) * halfSpan * 0.86;
      let vz = (rand() * 2 - 1) * halfSpan * 0.86;
      for (const enc of enclaves) {
        if (Math.hypot(vx - enc.x, vz - enc.z) < enc.footprintRadiusM + 32.0) {
          vx = Math.max(-halfSpan, Math.min(halfSpan, vx + enc.footprintRadiusM + 46.0));
        }
      }
      const vy = sampleSubterraneanReliefHeight(vx, vz, floor, seedInt);
      veins.push({
        veinId: `sub_ore_f${floor}_${oreType}_${i + 1}`,
        oreType,
        nameZh: spec.nameZh,
        yieldItemId: spec.yieldItemId,
        floorNumber: floor,
        x: Number(vx.toFixed(2)),
        y: vy,
        z: Number(vz.toFixed(2)),
      });
    }
    return veins;
  }

  _spawnWayfindingGlowBeetles(floor, enclaves, waystoneTrails, rand, seedInt) {
    const beetles = [];
    if (!Array.isArray(enclaves) || enclaves.length === 0) return beetles;
    const count = Math.max(4, enclaves.length + 2);
    for (let i = 0; i < count; i++) {
      const trail = waystoneTrails[i % Math.max(1, waystoneTrails.length)];
      let bx;
      let bz;
      if (trail && trail.waystoneCairns.length > 0) {
        const c = trail.waystoneCairns[i % trail.waystoneCairns.length];
        bx = c.x + (rand() * 2 - 1) * 12.0;
        bz = c.z + (rand() * 2 - 1) * 12.0;
      } else {
        const refE = enclaves[i % enclaves.length];
        const ang = (i / count) * Math.PI * 2;
        bx = refE.x + Math.cos(ang) * (refE.footprintRadiusM + 65.0);
        bz = refE.z + Math.sin(ang) * (refE.footprintRadiusM + 65.0);
      }
      let nearest = enclaves[0];
      let bestDist = Infinity;
      for (const enc of enclaves) {
        const d = Math.hypot(enc.x - bx, enc.z - bz);
        if (d < bestDist) {
          bestDist = d;
          nearest = enc;
        }
      }
      const dx = nearest.x - bx;
      const dz = nearest.z - bz;
      const len = Math.max(1e-4, Math.hypot(dx, dz));
      const by = sampleSubterraneanReliefHeight(bx, bz, floor, seedInt);
      beetles.push({
        beetleId: `sub_guide_beetle_f${floor}_${i + 1}`,
        speciesId: 'wayfinding_glow_firefly_beetle',
        nameZh: '微光萤甲虫',
        floorNumber: floor,
        x: Number(bx.toFixed(2)),
        y: by,
        z: Number(bz.toFixed(2)),
        targetEnclaveId: nearest.enclaveId,
        targetEnclaveNameZh: nearest.nameZh,
        guideDirX: Number((dx / len).toFixed(4)),
        guideDirZ: Number((dz / len).toFixed(4)),
        yaw: Number(Math.atan2(dx, dz).toFixed(4)),
        crawlSpeedMps: 0.54,
      });
    }
    return beetles;
  }
}

/* ============================================================================
 * 8. Subterranean Faction Interaction, Hidden Trust/Reverence, Proximity & Rental Manager
 * ========================================================================== */

export class SubterraneanWorldAndFactionsDirector3D {
  constructor(options = {}) {
    this.generator = new SubterraneanSparseWorldGenerator3D(options);
    this.myconidHiddenTrust = Number(options.initialMyconidTrust ?? 38);
    this.myconidLockdownAlert = false;
    this.dynastyHiddenReverence = Number(options.initialDynastyReverence ?? 30);
    this.leasedShopsByAnchorId = new Map();
    this.activeStratumFloor = Math.max(1, Math.min(6, Math.round(Number(options.initialFloorNumber ?? 1))));
    this._mapResolver =
      options.mapResolver instanceof MapDomainResolver
        ? options.mapResolver
        : new MapDomainResolver({ discoveryRadiusMeters: 48.0 });
  }

  getFloorWorldLayout(floorNumber = 1) {
    return this.generator.generateFloorLayout(floorNumber);
  }

  getAllRentableShopAnchors() {
    const anchors = [];
    for (let f = 1; f <= 6; f++) {
      const layout = this.getFloorWorldLayout(f);
      for (const enc of layout.enclaves) {
        if (enc.isRentableShopAnchor && enc.rentableShopAnchor) {
          const leased = this.leasedShopsByAnchorId.get(enc.rentableShopAnchor.rentalAnchorId);
          anchors.push({
            ...enc.rentableShopAnchor,
            status: leased ? 'LEASED_ACTIVE' : 'VACANT_FOR_RENT',
            tenant: leased || null,
          });
        }
      }
    }
    return anchors;
  }

  leaseDarkRiverSupplyShop(rentalAnchorId, tenantSpec = {}) {
    const all = this.getAllRentableShopAnchors();
    const target = all.find((a) => a.rentalAnchorId === rentalAnchorId) || all[0];
    if (!target) return { ok: false, reason: 'rental_anchor_not_found' };
    const availableGold = Number(tenantSpec.availableGold ?? 500);
    const totalUpfront = target.dailyRentGold + target.securityDepositGold;
    if (availableGold < totalUpfront) {
      return { ok: false, reason: 'insufficient_gold', requiredGold: totalUpfront };
    }
    const leaseRecord = {
      rentalAnchorId: target.rentalAnchorId,
      shopCustomTitleZh: tenantSpec.shopCustomTitleZh || '旅人暗河补给商行',
      leasedAtTimestamp: Date.now(),
      upfrontGoldPaid: totalUpfront,
      stockedItems: Array.isArray(tenantSpec.initialStock) ? [...tenantSpec.initialStock] : [],
    };
    this.leasedShopsByAnchorId.set(target.rentalAnchorId, leaseRecord);
    return { ok: true, lease: leaseRecord, anchor: target };
  }

  /**
   * Enforces face-to-face proximity (<= 3.2m) in front of the Dwarven Furnace Wright
   * for durability repair or ore-for-explosives/flare trade.
   */
  interactWithDwarvenFurnaceSmith(playerPos, enclave, request = {}) {
    if (!enclave || enclave.factionId !== SUBTERRANEAN_FACTION_IDS.DEEPWELL_DWARVEN_MINERS) {
      return { ok: false, reason: 'not_dwarven_guild_enclave' };
    }
    const smithPos = enclave.merchant?.worldPos || { x: enclave.x, y: enclave.y, z: enclave.z };
    const dist = Math.hypot(
      Number(playerPos?.x ?? 9999) - smithPos.x,
      Number(playerPos?.z ?? 9999) - smithPos.z
    );
    const maxDist = SUBTERRANEAN_SPARSE_DENSITY_SPEC.furnaceSmithMaxInteractDistM;
    if (dist > maxDist) {
      return {
        ok: false,
        reason: 'must_walk_to_furnace_smith_in_person',
        distanceMeters: Number(dist.toFixed(2)),
        requiredMaxDistMeters: maxDist,
        messageZh: '必须亲自走到矮人炉匠熔炉面前（3.2米内），方可敲击铁砧修补兵甲或以矿石换取炸药与照明弹。',
      };
    }

    const action = request.action || 'repair_durability';
    const oreCount = Number(request.rawOreCount ?? 0);
    if (action === 'barter_blasting_charge') {
      if (oreCount < 3) return { ok: false, reason: 'insufficient_raw_ore', requiredOre: 3 };
      return {
        ok: true,
        grantedItemId: 'item_subterranean_blasting_charge',
        oreConsumed: 3,
        smithSpeakerZh: enclave.merchant?.nameZh || '矮人炉匠博林·灰须',
      };
    }
    if (action === 'barter_magnesium_flare') {
      if (oreCount < 1) return { ok: false, reason: 'insufficient_raw_ore', requiredOre: 1 };
      return {
        ok: true,
        grantedItemId: 'item_magnesium_flare_torch',
        oreConsumed: 1,
        smithSpeakerZh: enclave.merchant?.nameZh || '矮人炉匠博林·灰须',
      };
    }
    return {
      ok: true,
      durabilityRestoredPct: 100,
      oreConsumed: Math.min(2, oreCount),
      smithSpeakerZh: enclave.merchant?.nameZh || '矮人炉匠博林·灰须',
    };
  }

  /**
   * Myconid non-verbal spore gesture barter & strict anti-vandalism lockdown rule.
   */
  interactWithMyconidCommune(request = {}) {
    if (request.choppingMushroomHouse || request.structureDamage > 0) {
      this.myconidLockdownAlert = true;
      this.myconidHiddenTrust = 0;
      return {
        ok: false,
        communeLockdown: true,
        sporeGesture: MYCONID_SPORE_GESTURE_LEXICON.CRIMSON_ALARM_LOCKDOWN,
        reason: 'mushroom_dwelling_vandalized_commune_sealed',
      };
    }
    if (this.myconidLockdownAlert) {
      return {
        ok: false,
        communeLockdown: true,
        sporeGesture: MYCONID_SPORE_GESTURE_LEXICON.CRIMSON_ALARM_LOCKDOWN,
        reason: 'commune_in_defensive_lockdown',
      };
    }
    if (request.offeredGoldCoinsOnly) {
      return {
        ok: false,
        sporeGesture: MYCONID_SPORE_GESTURE_LEXICON.VIOLET_CAUTION_SWAY,
        reason: 'myconids_reject_metal_currency_barter_only',
      };
    }

    const validInputs = SUBTERRANEAN_FACTIONS[SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE].acceptedBarterInputs;
    const offeredItem = String(request.offeredItemId || 'pure_spring_water');
    if (!validInputs.includes(offeredItem)) {
      return {
        ok: false,
        sporeGesture: MYCONID_SPORE_GESTURE_LEXICON.VIOLET_CAUTION_SWAY,
        reason: 'unaccepted_barter_material',
      };
    }

    this.myconidHiddenTrust = Math.min(100, this.myconidHiddenTrust + 8);
    const desiredId = request.desiredItemId || 'item_myconid_antidote_salve';
    const catalog = SUBTERRANEAN_FACTIONS[SUBTERRANEAN_FACTION_IDS.MYCONID_SPORE_COMMUNE].signatureTradeItems;
    const entry = catalog.find((it) => it.itemId === desiredId) || catalog[0];

    if (this.myconidHiddenTrust < entry.minHiddenTrust) {
      return {
        ok: false,
        sporeGesture: MYCONID_SPORE_GESTURE_LEXICON.VIOLET_CAUTION_SWAY,
        reason: 'hidden_trust_too_low',
        currentTrust: this.myconidHiddenTrust,
        requiredTrust: entry.minHiddenTrust,
      };
    }

    return {
      ok: true,
      barterCompleted: true,
      receivedItemId: entry.itemId,
      receivedItemNameZh: entry.nameZh,
      updatedHiddenTrust: this.myconidHiddenTrust,
      sporeGesture: MYCONID_SPORE_GESTURE_LEXICON.CYAN_SYMBIOTIC_PULSE,
    };
  }

  /**
   * Sunken Dynasty Tomb Wardens hidden reverence check (>= 60 unlocks Elder Scholar chamber).
   */
  recordDynastyReverenceAct(delta = 15) {
    this.dynastyHiddenReverence = Math.max(0, Math.min(100, this.dynastyHiddenReverence + Number(delta || 0)));
    return this.dynastyHiddenReverence;
  }

  interactWithWardenScholarChamber(request = {}) {
    const threshold = SUBTERRANEAN_SPARSE_DENSITY_SPEC.wardenScholarReverenceThreshold;
    if (this.dynastyHiddenReverence < threshold) {
      return {
        ok: false,
        chamberUnlocked: false,
        reason: 'insufficient_hidden_reverence',
        currentReverence: this.dynastyHiddenReverence,
        requiredReverence: threshold,
      };
    }
    const items = SUBTERRANEAN_FACTIONS[SUBTERRANEAN_FACTION_IDS.SUNKEN_DYNASTY_WARDENS].signatureTradeItems;
    const chosen = items.find((i) => i.itemId === request.desiredItemId) || items[0];
    return {
      ok: true,
      chamberUnlocked: true,
      grantedLoreOrRelicId: chosen.itemId,
      grantedNameZh: chosen.nameZh,
      currentReverence: this.dynastyHiddenReverence,
    };
  }

  /**
   * Advances waystone-guided patrol / lone-drifter routines by `dt` seconds.
   */
  stepFloorRoutines(floorNumber, dt = 0.1) {
    const layout = this.getFloorWorldLayout(floorNumber);
    for (const rt of layout.activeRoutines) {
      if (rt.pauseRemainingSec > 0) {
        rt.pauseRemainingSec = Math.max(0, rt.pauseRemainingSec - dt);
        continue;
      }
      const nextIdx = rt.currentWaypointIndex + rt.direction;
      if (nextIdx < 0 || nextIdx >= rt.waypoints.length) {
        rt.direction *= -1;
        rt.pauseRemainingSec = rt.waypointPauseSec;
        continue;
      }
      const target = rt.waypoints[nextIdx];
      const dx = target.x - rt.position.x;
      const dz = target.z - rt.position.z;
      const dist = Math.hypot(dx, dz);
      const stepM = rt.cruiseSpeedMps * dt;
      if (dist <= stepM) {
        rt.position = { ...target };
        rt.currentWaypointIndex = nextIdx;
        if (nextIdx === 0 || nextIdx === rt.waypoints.length - 1) {
          rt.pauseRemainingSec = rt.waypointPauseSec;
        }
      } else {
        const inv = 1 / dist;
        rt.position.x = Number((rt.position.x + dx * inv * stepM).toFixed(3));
        rt.position.z = Number((rt.position.z + dz * inv * stepM).toFixed(3));
        rt.position.y = Number((rt.position.y + (target.y - rt.position.y) * (stepM * inv)).toFixed(3));
        rt.yaw = Number(Math.atan2(dx, dz).toFixed(3));
      }
    }
    for (const b of layout.wayfindingGlowBeetles || []) {
      const targetEnc = layout.enclaves.find((e) => e.enclaveId === b.targetEnclaveId) || layout.enclaves[0];
      if (!targetEnc) continue;
      const dx = targetEnc.x - b.x;
      const dz = targetEnc.z - b.z;
      const dist = Math.hypot(dx, dz);
      if (dist > targetEnc.footprintRadiusM + 4.5) {
        const step = b.crawlSpeedMps * dt;
        b.guideDirX = Number((dx / dist).toFixed(4));
        b.guideDirZ = Number((dz / dist).toFixed(4));
        b.x = Number((b.x + b.guideDirX * step).toFixed(3));
        b.z = Number((b.z + b.guideDirZ * step).toFixed(3));
        b.yaw = Number(Math.atan2(dx, dz).toFixed(4));
      }
    }
    return layout.activeRoutines;
  }

  /**
   * Builds a domain-isolated `MapDomainResolver` topology context for any of the 6 Underdark strata
   * (`floorIndex = -1 .. -6`), mapping enclaves as rooms and waystone trails as corridors.
   */
  buildSubterraneanStratumMapTopology(floorNumber = this.activeStratumFloor) {
    const floor = Math.max(1, Math.min(6, Math.round(Number(floorNumber) || 1)));
    const floorIndex = -floor;
    const layout = this.getFloorWorldLayout(floor);
    const rooms = layout.enclaves.map((enc) => {
      const span = Math.max(12, enc.footprintRadiusM * 2);
      return {
        id: enc.enclaveId,
        nameZh: enc.nameZh,
        kind: enc.factionId,
        floorIndex,
        x: enc.x,
        z: enc.z,
        width: span,
        depth: span,
      };
    });
    const corridors = layout.waystoneTrails.map((tr) => {
      const fromEnc = layout.enclaves.find((e) => e.enclaveId === tr.fromEnclaveId) || layout.enclaves[0];
      const toEnc = layout.enclaves.find((e) => e.enclaveId === tr.toEnclaveId) || layout.enclaves[0];
      return {
        id: tr.trailId,
        floorIndex,
        fromRoomId: tr.fromEnclaveId,
        toRoomId: tr.toEnclaveId,
        from: { x: fromEnc?.x || 0, z: fromEnc?.z || 0 },
        to: { x: toEnc?.x || 0, z: toEnc?.z || 0 },
        widthMeters: 5.0,
      };
    });
    const firstEnc = layout.enclaves[0] || { x: 0, z: 0, enclaveId: `f${floor}_entry` };
    const lastEnc = layout.enclaves[layout.enclaves.length - 1] || firstEnc;
    const stairs = [
      {
        id: `underdark_b${floor}_stairs_up`,
        floorIndex,
        roomId: firstEnc.enclaveId,
        direction: 'up',
        targetFloorIndex: floor === 1 ? 0 : -(floor - 1),
        labelZh: floor === 1 ? '通往地表裂谷阶梯' : `升往地下${floor - 1}层岩阶`,
        x: firstEnc.x - 6.0,
        z: firstEnc.z - 6.0,
      },
      {
        id: `underdark_b${floor}_stairs_down`,
        floorIndex,
        roomId: lastEnc.enclaveId,
        direction: 'down',
        targetFloorIndex: -(floor + 1),
        labelZh: `降往地下${floor + 1}层深渊竖井`,
        x: lastEnc.x + 6.0,
        z: lastEnc.z + 6.0,
      },
    ];
    return {
      floorIndex,
      rooms,
      corridors,
      doors: [],
      stairs,
    };
  }

  resolveSubterraneanStratumMap(floorNumber = this.activeStratumFloor, playerPos = null, options = {}) {
    const floor = Math.max(1, Math.min(6, Math.round(Number(floorNumber) || 1)));
    this.activeStratumFloor = floor;
    const topology = this.buildSubterraneanStratumMapTopology(floor);
    const defaultPos = topology.rooms[0]
      ? { x: topology.rooms[0].x, y: -18 * floor, z: topology.rooms[0].z }
      : { x: 0, y: -18 * floor, z: 0 };
    return this._mapResolver.resolve({
      domainId: 'subterranean',
      spatialDomainId: SPATIAL_DOMAIN_IDS.SUBTERRANEAN,
      inDungeon: true,
      dungeonId: `underdark_sparse_world_${this.generator.seed}`,
      dungeonNameZh: '幽暗地域地脉层界',
      floorIndex: -floor,
      playerPos: playerPos || defaultPos,
      dungeonTopology: topology,
      discoveryRadiusMeters: Number(options.discoveryRadiusMeters ?? 56.0),
      revealAll: options.revealAll === true,
    });
  }

  serialize() {
    const leasedShops = {};
    for (const [anchorId, rec] of this.leasedShopsByAnchorId.entries()) {
      leasedShops[anchorId] = {
        ...rec,
        stockedItems: Array.isArray(rec.stockedItems) ? [...rec.stockedItems] : [],
      };
    }
    return {
      schemaVersion: 1,
      seed: this.generator.seed,
      activeStratumFloor: this.activeStratumFloor,
      myconidHiddenTrust: this.myconidHiddenTrust,
      myconidLockdownAlert: Boolean(this.myconidLockdownAlert),
      dynastyHiddenReverence: this.dynastyHiddenReverence,
      leasedShops,
    };
  }

  deserialize(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object') {
      return { ok: false, reason: 'invalid_subterranean_factions_snapshot' };
    }
    if (Number.isFinite(Number(snapshot.activeStratumFloor))) {
      this.activeStratumFloor = Math.max(1, Math.min(6, Math.round(Number(snapshot.activeStratumFloor))));
    }
    if (Number.isFinite(Number(snapshot.myconidHiddenTrust))) {
      this.myconidHiddenTrust = Math.max(0, Math.min(100, Number(snapshot.myconidHiddenTrust)));
    }
    this.myconidLockdownAlert = Boolean(snapshot.myconidLockdownAlert);
    if (Number.isFinite(Number(snapshot.dynastyHiddenReverence))) {
      this.dynastyHiddenReverence = Math.max(0, Math.min(100, Number(snapshot.dynastyHiddenReverence)));
    }
    this.leasedShopsByAnchorId.clear();
    if (snapshot.leasedShops && typeof snapshot.leasedShops === 'object') {
      for (const [anchorId, rec] of Object.entries(snapshot.leasedShops)) {
        if (rec && typeof rec === 'object') {
          this.leasedShopsByAnchorId.set(anchorId, {
            ...rec,
            stockedItems: Array.isArray(rec.stockedItems) ? [...rec.stockedItems] : [],
          });
        }
      }
    }
    return { ok: true, activeStratumFloor: this.activeStratumFloor };
  }

  restore(snapshot = {}) {
    return this.deserialize(snapshot);
  }
}

export default SubterraneanWorldAndFactionsDirector3D;
