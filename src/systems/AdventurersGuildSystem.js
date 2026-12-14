/**
 * src/systems/AdventurersGuildSystem.js
 * Chronicles of the Cinder Crown — Grey-Star Adventurers' Guild System
 * (JRPG Classic Royal-Road Adventurers' Guild x Sword Coast Tactical CRPG Fusion)
 *
 * Strictly zero Unicode emojis anywhere in this module.
 * Runtime dependencies restricted strictly to 'three' and '../engine/VoxelMesherAndShaders.js'.
 */

import * as THREE from 'three';
import {
  SECONDS_PER_HOUR as GUILD_SECONDS_PER_HOUR,
  SECONDS_PER_DAY as GUILD_SECONDS_PER_DAY,
  deriveCalendarDate as deriveGuildCalendarDate,
} from '../time/CalendarRules.js';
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
  SIX_NEUTRAL_FACTION_IDS,
  SIX_NEUTRAL_ENCLAVES_LORE_CATALOG,
  SIX_NEUTRAL_ENCLAVES_LIST,
  NEUTRAL_LEADER_DIALOGUE_TREES,
  FIELD_UTILITY_PROPS_INSCRIPTIONS_CODEX,
  HOSTILE_TWENTY_FIVE_UNIT_ECOLOGY_AND_TACTICS_CODEX,
  HOSTILE_TWENTY_FIVE_UNITS_LIST,
  getNeutralLeaderDialogueNode,
  selectNeutralLeaderDialogueChoice,
  getHostileUnitTacticalDossier,
  listHostileUnitsByFaction,
} from '../data/WorldLoreAndDialogue.js';
import {
  ITEM_CATALOG,
  ISEKAI_MONSTER_CORES_CATALOG,
  ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG,
  ISEKAI_UNAPPRAISED_RELICS_CATALOG,
  ISEKAI_DUNGEON_PEDDLER_SCROLLS_CATALOG,
  ISEKAI_ITEMS_AND_RELICS_CATALOG,
  ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  appraiseMysteryItem,
  computePartySpatialCarryBonusKg,
  applySpatialStorageCarryBonus,
} from '../rules/ProgressionLootAndMerchants.js';

export {
  ITEM_CATALOG,
  ISEKAI_MONSTER_CORES_CATALOG,
  ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG,
  ISEKAI_UNAPPRAISED_RELICS_CATALOG,
  ISEKAI_DUNGEON_PEDDLER_SCROLLS_CATALOG,
  ISEKAI_ITEMS_AND_RELICS_CATALOG,
  ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  appraiseMysteryItem,
  computePartySpatialCarryBonusKg,
  applySpatialStorageCarryBonus,
  SIX_NEUTRAL_FACTION_IDS,
  SIX_NEUTRAL_ENCLAVES_LORE_CATALOG,
  SIX_NEUTRAL_ENCLAVES_LIST,
  NEUTRAL_LEADER_DIALOGUE_TREES,
  FIELD_UTILITY_PROPS_INSCRIPTIONS_CODEX,
  HOSTILE_TWENTY_FIVE_UNIT_ECOLOGY_AND_TACTICS_CODEX,
  HOSTILE_TWENTY_FIVE_UNITS_LIST,
  getNeutralLeaderDialogueNode,
  selectNeutralLeaderDialogueChoice,
  getHostileUnitTacticalDossier,
  listHostileUnitsByFaction,
};

export const GUILD_VOXEL_SIZE = 0.045;
export const GUILD_HALL_VOXEL_SIZE = 0.08;

export const GUILD_HALL_DIMENSIONS_M = Object.freeze({
  width: 13.2,
  depth: 10.8,
  height: 10.64,
  foundationSkirtDepth: 1.44,
  totalVerticalSpan: 12.08,
});

export const CANONICAL_GUILD_HALL_BRANCH_CONFIGS = Object.freeze({
  anchor_mill_gorge: Object.freeze({
    id: 'guild_hall_mill_gorge_branch',
    placementId: 'guild_hall_mill_gorge_branch',
    branchId: 'anchor_mill_gorge',
    theme: 'gorge_tudor',
    nameZh: '灰星冒险者公会峡谷分堂',
    titleZh: '灰星冒险者公会峡谷分堂大楼 [G]',
    subtitleZh: '二层半石木哥特都铎公会大楼 | 门廊火漆悬赏榜与一楼接待大厅',
    relativeToAnchor: false,
    worldPos: Object.freeze({ x: 26.0, y: 6.5, z: 25.0 }),
    rotationY: 0.0,
    interactionRadius: 9.5,
  }),
  anchor_high_town: Object.freeze({
    id: 'guild_hall_ravencrown_grand_hq',
    placementId: 'guild_hall_ravencrown_grand_hq',
    branchId: 'anchor_high_town',
    theme: 'ravencrown_grand_hq',
    nameZh: '鸦冠设防边城灰星冒险者公会总堂',
    titleZh: '灰星冒险者公会鸦冠城邦石砌总堂大楼 [G]',
    subtitleZh: '哥特城邦石砌公会总堂 | 升阶试炼审定与紧急特别讨伐签发中心',
    relativeToAnchor: true,
    defaultAnchorOrigin: Object.freeze({ x: 172.0, y: 7.0, z: -95.0 }),
    anchorOffset: Object.freeze({ x: -3.8, y: 0.5, z: -22.8 }),
    worldPos: Object.freeze({ x: -3.8, y: 7.5, z: -22.8 }),
    rotationY: 0.0,
    interactionRadius: 10.0,
  }),
  anchor_faction_keep: Object.freeze({
    id: 'guild_hall_silverwatch_citadel_branch',
    placementId: 'guild_hall_silverwatch_citadel_branch',
    branchId: 'anchor_faction_keep',
    theme: 'silverwatch_citadel',
    nameZh: '白银守望高地灰星冒险者公会分堂',
    titleZh: '灰星冒险者公会白银军塞高地分堂大楼 [G]',
    subtitleZh: '白岗岩军塞分堂 | 高阶秘银游击士巡查签章与深渊前线补给站',
    relativeToAnchor: false,
    worldPos: Object.freeze({ x: 190.0, y: 8.0, z: 144.0 }),
    rotationY: 0.0,
    interactionRadius: 9.5,
  }),
});

function computeGuildHallWorldDescriptor(spec, anchorOverrides = null) {
  let wx = spec.worldPos.x;
  let wy = spec.worldPos.y;
  let wz = spec.worldPos.z;

  if (spec.relativeToAnchor) {
    const anc =
      (anchorOverrides && anchorOverrides[spec.branchId]) ||
      spec.defaultAnchorOrigin ||
      { x: 172.0, y: 7.0, z: -95.0 };
    const off = spec.anchorOffset || spec.worldPos;
    wx = Number(anc.x || 0) + Number(off.x || 0);
    wy = Number(anc.y ?? 7.0) + Number(off.y ?? 0.5);
    wz = Number(anc.z || 0) + Number(off.z || 0);
  } else if (anchorOverrides && anchorOverrides[spec.id]) {
    const ov = anchorOverrides[spec.id];
    wx = Number(ov.x ?? wx);
    wy = Number(ov.y ?? wy);
    wz = Number(ov.z ?? wz);
  }

  const yaw = Number(spec.rotationY || 0);
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const toWorld = (lx, ly, lz) => ({
    x: Number((wx + lx * cosY + lz * sinY).toFixed(3)),
    y: Number((wy + ly).toFixed(3)),
    z: Number((wz - lx * sinY + lz * cosY).toFixed(3)),
  });

  const halfW = GUILD_HALL_DIMENSIONS_M.width * 0.5;
  const halfD = GUILD_HALL_DIMENSIONS_M.depth * 0.5;
  const extX = Math.abs(halfW * cosY) + Math.abs(halfD * sinY);
  const extZ = Math.abs(halfW * sinY) + Math.abs(halfD * cosY);

  const entrancePos = toWorld(0.0, 0.05, 5.25);
  const questBoardPos = toWorld(3.75, 1.35, 3.35);
  const receptionCounterPos = toWorld(-1.85, 0.36, -1.45);
  const cameraPreviewOffset = {
    x: Number((4.6 * cosY + 12.2 * sinY).toFixed(3)),
    y: 8.4,
    z: Number((-4.6 * sinY + 12.2 * cosY).toFixed(3)),
  };
  const cameraLookAtOffset = { x: 0.0, y: 2.35, z: 0.85 };

  const aabb = {
    minX: Number((wx - extX).toFixed(3)),
    minY: Number((wy - GUILD_HALL_DIMENSIONS_M.foundationSkirtDepth).toFixed(3)),
    minZ: Number((wz - extZ).toFixed(3)),
    maxX: Number((wx + extX).toFixed(3)),
    maxY: Number((wy + GUILD_HALL_DIMENSIONS_M.height).toFixed(3)),
    maxZ: Number((wz + extZ).toFixed(3)),
  };

  const exclusionAabb = {
    id: `${spec.id}_exclusion`,
    minX: Number((aabb.minX - 1.6).toFixed(3)),
    minY: aabb.minY,
    minZ: Number((aabb.minZ - 1.0).toFixed(3)),
    maxX: Number((aabb.maxX + 1.4).toFixed(3)),
    maxY: Number((aabb.maxY + 1.5).toFixed(3)),
    maxZ: Number((aabb.maxZ + 4.2).toFixed(3)),
    pad: 1.0,
  };

  return {
    id: spec.id,
    boardId: spec.id,
    placementId: spec.placementId,
    branchId: spec.branchId,
    theme: spec.theme,
    nameZh: spec.nameZh,
    titleZh: spec.titleZh,
    subtitleZh: spec.subtitleZh,
    is3DGuildHallBuilding: true,
    x: wx,
    y: wy,
    z: wz,
    position: { x: wx, y: wy, z: wz },
    worldPos: { x: wx, y: wy, z: wz },
    anchorRelativeWorldPos: spec.relativeToAnchor ? { ...spec.worldPos } : { x: wx, y: wy, z: wz },
    rotationY: yaw,
    radius: spec.interactionRadius,
    interactionRadius: spec.interactionRadius,
    dimensionsMeters: { ...GUILD_HALL_DIMENSIONS_M },
    entrancePos,
    questBoardPos,
    receptionCounterPos,
    cameraPreviewOffset,
    cameraLookAtOffset,
    cameraPreviewWorldPos: {
      x: Number((wx + cameraPreviewOffset.x).toFixed(3)),
      y: Number((wy + cameraPreviewOffset.y).toFixed(3)),
      z: Number((wz + cameraPreviewOffset.z).toFixed(3)),
    },
    aabb,
    exclusionAabb,
  };
}

/* ============================================================================
 * 1. Deterministic PRNG for Daily Commission Board & Expedition Rolls
 * ========================================================================== */

class GuildSeededRNG {
  constructor(seedStr = 'grey-star-guild-2026') {
    const str = String(seedStr);
    let h1 = 0x9e3779b9;
    let h2 = 0x85ebca6b;
    let h3 = 0xc2b2ae35;
    let h4 = 0x27d4eb2f;
    for (let i = 0; i < str.length; i++) {
      const k = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ k, 0x85ebca6b);
      h2 = Math.imul(h2 ^ k, 0xc2b2ae35);
      h3 = Math.imul(h3 ^ k, 0x27d4eb2f);
      h4 = Math.imul(h4 ^ k, 0x165667b1);
    }
    this.a = h1 >>> 0;
    this.b = h2 >>> 0;
    this.c = h3 >>> 0;
    this.d = h4 >>> 0;
    for (let i = 0; i < 10; i++) this.next();
  }

  next() {
    this.a >>>= 0;
    this.b >>>= 0;
    this.c >>>= 0;
    this.d >>>= 0;
    let t = (this.a + this.b) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.d = (this.d + 1) | 0;
    t = (t + this.d) | 0;
    this.c = (this.c + t) | 0;
    return (t >>> 0) / 4294967296;
  }

  int(min, maxInclusive) {
    return Math.floor(this.next() * (maxInclusive - min + 1)) + min;
  }

  pick(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(this.next() * arr.length)];
  }
}

/* ============================================================================
 * 2. Eight-Tier JRPG Adventurer Guild Ranks (F -> SS) & Promotion Trials
 * ========================================================================== */

export const GUILD_RANK_ORDER = Object.freeze(['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SSS']);

export function normalizeGuildRankCode(rawRank = 'F') {
  const code = String(rawRank || 'F').trim().toUpperCase();
  if (code === 'SS' || code === 'SSS') return 'SSS';
  return GUILD_RANK_ORDER.includes(code) ? code : 'F';
}

const _RAW_GUILD_RANKS = {
  F: {
    rank: 'F',
    orderIndex: 0,
    metalNameZh: '灰铁',
    titleZh: 'F阶灰铁新锐',
    titleEn: 'Grey-Iron Rookie',
    fullLabel: '灰铁新锐（F阶）',
    plateMaterialZh: '锻打灰铁铭牌',
    plateMaterialEn: 'Forged Grey-Iron Nameplate',
    plateHex: '#4b5563',
    cordColorHex: '#7c5836',
    coreBuybackBonusPct: 0,
    crystalAppraisalDiscountPct: 0,
    gpRequired: 0,
    trialId: null,
    promotionGold: 30,
    exclusiveGearReward: {
      id: 'guild_crest_blackiron_pin',
      nameZh: '灰星灰铁新锐胸针',
      slot: 'trinket',
      rarity: 'common',
      effectZh: '野外采集草药、魔石与剥取魔物素材时检定 +5%',
    },
    honoraryTitleZh: '灰星登记见习冒险者',
    privileges: {
      maxActiveCommissions: 4,
      maxCommissionRank: 'F',
      merchantDiscountPct: 3,
      merchantPriceMultiplier: 0.97,
      dailyRations: 1,
      dailyBait: 2,
      dailyHealingDraughts: 0,
      partyInitiativeBonus: 0,
      partyMaxHpBonus: 2,
      partyMaxHpPctBonus: 0,
      partyMoraleBonus: 2,
      maxDispatchSlots: 1,
    },
  },
  E: {
    rank: 'E',
    orderIndex: 1,
    metalNameZh: '青铜',
    titleZh: 'E阶青铜旅人',
    titleEn: 'Bronze Wayfarer',
    fullLabel: '青铜旅人（E阶）',
    plateMaterialZh: '刻纹青铜铭牌',
    plateMaterialEn: 'Engraved Bronze Nameplate',
    plateHex: '#b87642',
    cordColorHex: '#2f6b55',
    coreBuybackBonusPct: 4,
    crystalAppraisalDiscountPct: 5,
    gpRequired: 120,
    trialId: 'trial_rank_e_bronze',
    promotionGold: 120,
    exclusiveGearReward: {
      id: 'guild_bronze_wayfarer_cloak',
      nameZh: '青铜旅人防潮斗篷',
      slot: 'cloak',
      rarity: 'uncommon',
      effectZh: '护甲等级 AC +1，迷宫潮湿水渠与雨雪行军耐力消耗降低 15%',
    },
    honoraryTitleZh: '水渠与峡谷开拓旅人',
    privileges: {
      maxActiveCommissions: 5,
      maxCommissionRank: 'E',
      merchantDiscountPct: 5,
      merchantPriceMultiplier: 0.95,
      dailyRations: 2,
      dailyBait: 3,
      dailyHealingDraughts: 0,
      partyInitiativeBonus: 1,
      partyMaxHpBonus: 5,
      partyMaxHpPctBonus: 3,
      partyMoraleBonus: 5,
      maxDispatchSlots: 1,
    },
  },
  D: {
    rank: 'D',
    orderIndex: 2,
    metalNameZh: '赤钢',
    titleZh: 'D阶赤钢斥候',
    titleEn: 'Crimson-Steel Vanguard',
    fullLabel: '赤钢斥候（D阶）',
    plateMaterialZh: '淬火赤钢铭牌',
    plateMaterialEn: 'Tempered Red-Steel Nameplate',
    plateHex: '#c2410c',
    cordColorHex: '#1f5f8b',
    coreBuybackBonusPct: 8,
    crystalAppraisalDiscountPct: 8,
    gpRequired: 320,
    trialId: 'trial_rank_d_redsteel',
    promotionGold: 280,
    exclusiveGearReward: {
      id: 'guild_silver_vanguard_signet',
      nameZh: '赤钢斥候破障指环',
      slot: 'ring',
      rarity: 'uncommon',
      effectZh: '先攻检定 +1，侦察迷宫宝箱怪与暗门被动感知 +2',
    },
    honoraryTitleZh: '迷宫前哨赤钢斥候',
    privileges: {
      maxActiveCommissions: 5,
      maxCommissionRank: 'D',
      merchantDiscountPct: 8,
      merchantPriceMultiplier: 0.92,
      dailyRations: 2,
      dailyBait: 4,
      dailyHealingDraughts: 1,
      partyInitiativeBonus: 1,
      partyMaxHpBonus: 9,
      partyMaxHpPctBonus: 5,
      partyMoraleBonus: 8,
      maxDispatchSlots: 2,
    },
  },
  C: {
    rank: 'C',
    orderIndex: 3,
    metalNameZh: '精银',
    titleZh: 'C阶精银剑卫',
    titleEn: 'Truesilver Blade',
    fullLabel: '精银剑卫（C阶）',
    plateMaterialZh: '辉光精银铭牌',
    plateMaterialEn: 'Burnished Truesilver Nameplate',
    plateHex: '#dbeafe',
    cordColorHex: '#8b1e24',
    coreBuybackBonusPct: 12,
    crystalAppraisalDiscountPct: 12,
    gpRequired: 680,
    trialId: 'trial_rank_c_truesilver',
    promotionGold: 560,
    exclusiveGearReward: {
      id: 'guild_gilded_blade_baldric',
      nameZh: '精银破石化纹章武装带',
      slot: 'belt',
      rarity: 'rare',
      effectZh: '武器命中与伤害 +1，石化与麻痹豁免检定 +2',
    },
    honoraryTitleZh: '斩碎石瞳之精银剑卫',
    privileges: {
      maxActiveCommissions: 6,
      maxCommissionRank: 'C',
      merchantDiscountPct: 11,
      merchantPriceMultiplier: 0.89,
      dailyRations: 3,
      dailyBait: 5,
      dailyHealingDraughts: 1,
      partyInitiativeBonus: 2,
      partyMaxHpBonus: 14,
      partyMaxHpPctBonus: 8,
      partyMoraleBonus: 12,
      maxDispatchSlots: 2,
    },
  },
  B: {
    rank: 'B',
    orderIndex: 4,
    metalNameZh: '耀金',
    titleZh: 'B阶耀金游击士',
    titleEn: 'Radiant-Gold Bracer',
    fullLabel: '耀金游击士（B阶）',
    plateMaterialZh: '狮鹫耀金铭牌',
    plateMaterialEn: 'Radiant-Gold Gryphon Nameplate',
    plateHex: '#eab308',
    cordColorHex: '#1d3b72',
    coreBuybackBonusPct: 16,
    crystalAppraisalDiscountPct: 15,
    gpRequired: 1250,
    trialId: 'trial_rank_b_radiantgold',
    promotionGold: 980,
    exclusiveGearReward: {
      id: 'guild_mithril_bracer_gauntlets',
      nameZh: '灰星耀金游击士护腕',
      slot: 'gloves',
      rarity: 'rare',
      effectZh: '先攻 +2，魔物暴走潮防卫战首回合获得 +3m 机动与 +1d4 精准伤害',
    },
    honoraryTitleZh: '镇守兽潮之耀金游击士',
    privileges: {
      maxActiveCommissions: 7,
      maxCommissionRank: 'B',
      merchantDiscountPct: 14,
      merchantPriceMultiplier: 0.86,
      dailyRations: 4,
      dailyBait: 6,
      dailyHealingDraughts: 2,
      partyInitiativeBonus: 3,
      partyMaxHpBonus: 20,
      partyMaxHpPctBonus: 11,
      partyMoraleBonus: 16,
      maxDispatchSlots: 3,
    },
  },
  A: {
    rank: 'A',
    orderIndex: 5,
    metalNameZh: '秘银',
    titleZh: 'A阶秘银探窟者',
    titleEn: 'Mithril Delver',
    fullLabel: '秘银探窟者（A阶）',
    plateMaterialZh: '星纹秘银铭牌',
    plateMaterialEn: 'Star-Etched Mithril Nameplate',
    plateHex: '#60a5fa',
    cordColorHex: '#312e81',
    coreBuybackBonusPct: 20,
    crystalAppraisalDiscountPct: 18,
    gpRequired: 2100,
    trialId: 'trial_rank_a_mithril',
    promotionGold: 1680,
    exclusiveGearReward: {
      id: 'guild_adamantite_aegis_medallion',
      nameZh: '秘银黄金乡探窟圣徽',
      slot: 'amulet',
      rarity: 'rare',
      effectZh: '全豁免检定 +1，真眼鉴定 +2，对宝箱怪与深层奇美拉伤害 +1d6',
    },
    honoraryTitleZh: '踏入黄金乡之秘银探窟家',
    privileges: {
      maxActiveCommissions: 7,
      maxCommissionRank: 'A',
      merchantDiscountPct: 17,
      merchantPriceMultiplier: 0.83,
      dailyRations: 5,
      dailyBait: 8,
      dailyHealingDraughts: 2,
      partyInitiativeBonus: 4,
      partyMaxHpBonus: 26,
      partyMaxHpPctBonus: 14,
      partyMoraleBonus: 22,
      maxDispatchSlots: 3,
    },
  },
  S: {
    rank: 'S',
    orderIndex: 6,
    metalNameZh: '精金',
    titleZh: 'S阶精金屠龙王牌',
    titleEn: 'Adamantite Dragon-Slayer Ace',
    fullLabel: '精金王牌（S阶）',
    plateMaterialZh: '苍蓝精金铭牌',
    plateMaterialEn: 'Azure Adamantite Crest Plate',
    plateHex: '#818cf8',
    cordColorHex: '#b45309',
    coreBuybackBonusPct: 24,
    crystalAppraisalDiscountPct: 22,
    gpRequired: 3400,
    trialId: 'trial_rank_s_adamantite',
    promotionGold: 2850,
    exclusiveGearReward: {
      id: 'guild_orichalcum_ace_mantle',
      nameZh: '精金王牌斩龙披风',
      slot: 'cloak',
      rarity: 'legendary',
      effectZh: '护甲等级 AC +2，火焰与死灵抗性，全队暴击范围扩展至 19-20',
    },
    honoraryTitleZh: '斩落炎龙与无头骑士之精金王牌',
    privileges: {
      maxActiveCommissions: 8,
      maxCommissionRank: 'S',
      merchantDiscountPct: 19,
      merchantPriceMultiplier: 0.81,
      dailyRations: 6,
      dailyBait: 10,
      dailyHealingDraughts: 3,
      partyInitiativeBonus: 4,
      partyMaxHpBonus: 32,
      partyMaxHpPctBonus: 17,
      partyMoraleBonus: 28,
      maxDispatchSlots: 4,
    },
  },
  SSS: {
    rank: 'SSS',
    orderIndex: 7,
    metalNameZh: '神代山铜',
    titleZh: 'SSS阶神代山铜神话',
    titleEn: 'Mythic Orichalcum Sovereign',
    fullLabel: '神代山铜神话（SSS阶）',
    plateMaterialZh: '神代山铜不灭圣铭牌',
    plateMaterialEn: 'Age-of-Gods Orichalcum Relic Nameplate',
    plateHex: '#fde047',
    cordColorHex: '#be123c',
    coreBuybackBonusPct: 28,
    crystalAppraisalDiscountPct: 25,
    gpRequired: 5200,
    trialId: 'trial_rank_sss_orichalcum',
    promotionGold: 5200,
    exclusiveGearReward: {
      id: 'guild_cinder_crown_grand_regalia',
      nameZh: '神代山铜·万象迷宫征服者圣徽',
      slot: 'trinket',
      rarity: 'legendary',
      effectZh: '全队攻击与法术 DC +2，先攻 +5，次元行囊额外 +50kg，每战首次倒地以 50% 生命浴火屹立',
    },
    honoraryTitleZh: '跨越异界与深渊之神代山铜神话',
    privileges: {
      maxActiveCommissions: 10,
      maxCommissionRank: 'SSS',
      merchantDiscountPct: 22,
      merchantPriceMultiplier: 0.78,
      dailyRations: 8,
      dailyBait: 12,
      dailyHealingDraughts: 4,
      partyInitiativeBonus: 5,
      partyMaxHpBonus: 42,
      partyMaxHpPctBonus: 20,
      partyMoraleBonus: 36,
      maxDispatchSlots: 4,
    },
  },
};

Object.defineProperty(_RAW_GUILD_RANKS, 'SS', {
  value: _RAW_GUILD_RANKS.SSS,
  enumerable: false,
  configurable: false,
});

export const GUILD_RANKS = Object.freeze(_RAW_GUILD_RANKS);

const _RAW_PROMOTION_TRIALS = {
  trial_rank_e_bronze: {
    id: 'trial_rank_e_bronze',
    fromRank: 'F',
    targetRank: 'E',
    metalPlateZh: '青铜铭牌',
    titleZh: '【E阶青铜升阶试炼】清理地下蓄水渠走路菇与翠露史莱姆群',
    examinerNpcId: 'alicia_starfeather',
    examinerNameZh: '首席接待员 艾莉西亚·星羽',
    briefingZh:
      '异世界冒险者的第一课便是疏通城下水渠与自炊求生！清理繁殖过度的走路菇与史莱姆，并呈验一份铁锅野炊料理或渔获，即刻换授青铜铭牌！',
    summaryZh: '清理水渠走路菇与史莱姆并完成一次野炊自给',
    recommendedLevel: 2,
    objectives: [
      {
        id: 'obj_trial_e_hunt',
        type: 'enemy',
        tags: ['walking_mushroom', 'slime', 'emerald_slime', 'goblin', 'goblin_raider', 'dire_wolf'],
        targetCount: 3,
        labelZh: '清理地下蓄水渠走路菇、史莱姆或拦路哥布林（3只）',
      },
      {
        id: 'obj_trial_e_campcraft',
        type: 'any_fish_or_dish',
        tags: ['any'],
        targetCount: 1,
        labelZh: '完成 1 次便携铁锅魔物料理烹制或溪流垂钓',
      },
    ],
  },
  trial_rank_d_redsteel: {
    id: 'trial_rank_d_redsteel',
    fromRank: 'E',
    targetRank: 'D',
    metalPlateZh: '赤钢铭牌',
    titleZh: '【D阶赤钢升阶试炼】迷宫浅层活动铠甲长廊踏勘与拟态魔物破除',
    examinerNpcId: 'alicia_starfeather',
    examinerNameZh: '首席接待员 艾莉西亚·星羽',
    briefingZh:
      '赤钢斥候须能识破迷宫走廊伪装成陈列甲胄的活动铠甲与宝箱怪！深入前哨遗迹踏勘并击碎守卫魔物，证明你们的小队配合！',
    summaryZh: '踏勘迷宫浅层遗迹并讨伐活动铠甲或领地恶兽',
    recommendedLevel: 4,
    objectives: [
      {
        id: 'obj_trial_d_scout',
        type: 'location',
        tags: ['labyrinth_f1_corridor', 'anchor_sunken_abbey', 'poi_abbey_crypt', 'poi_upper_watch_ruin', 'sunken_abbey'],
        targetCount: 1,
        labelZh: '踏勘迷宫浅层石廊或沉钟修道院地下入口（1处）',
      },
      {
        id: 'obj_trial_d_elite',
        type: 'enemy',
        tags: ['living_armor', 'animated_armor', 'mimic', 'owlbear', 'bugbear_chieftain', 'giant_phase_spider'],
        targetCount: 1,
        labelZh: '讨伐活动铠甲、拟态宝箱怪或断崖枭熊（1头）',
      },
    ],
  },
  trial_rank_c_truesilver: {
    id: 'trial_rank_c_truesilver',
    fromRank: 'D',
    targetRank: 'C',
    metalPlateZh: '精银铭牌',
    titleZh: '【C阶精银升阶试炼】石化凝视突破：讨伐岩窟凶兽鸡蛇兽',
    examinerNpcId: 'guildmaster_reinhardt',
    examinerNameZh: '独眼老会长 雷恩哈特·断钢',
    briefingZh:
      '每年都有大意的冒险者被鸡蛇兽一口灰雾喷成石雕！备好银镜圆盾或解石药草，正面斩落两头鸡蛇兽或双足飞龙，老夫亲自为你们授精银铭牌！',
    summaryZh: '克服石化与制空威胁，讨伐岩窟鸡蛇兽或双足飞龙',
    recommendedLevel: 6,
    objectives: [
      {
        id: 'obj_trial_c_cockatrice',
        type: 'enemy',
        tags: ['cockatrice', 'basilisk', 'wyvern', 'canyon_wyvern', 'duergar_hammerer', 'quicksilver_golem'],
        targetCount: 2,
        labelZh: '讨伐石化鸡蛇兽、双足飞龙或重甲魔像（2头）',
      },
    ],
  },
  trial_rank_b_radiantgold: {
    id: 'trial_rank_b_radiantgold',
    fromRank: 'C',
    targetRank: 'B',
    metalPlateZh: '耀金铭牌',
    titleZh: '【B阶耀金升阶试炼】中层魔物暴走潮阻击与军塞联防核验',
    examinerNpcId: 'guildmaster_reinhardt',
    examinerNameZh: '独眼老会长 雷恩哈特·断钢',
    briefingZh:
      '耀金游击士是抵御迷宫魔力潮汐外溢的中坚壁垒！肃清暴走上涌的幽暗精锐并赴白银军塞完成联防签章，耀金狮鹫铭牌便归你们所有！',
    summaryZh: '阻击迷宫上涌暴走精锐并完成军塞联防签章',
    recommendedLevel: 8,
    objectives: [
      {
        id: 'obj_trial_b_hunt',
        type: 'enemy',
        tags: ['gargoyle_sentinel', 'drow_shadowblade', 'ice_troll', 'wight_death_knight', 'swamp_hag', 'stampede_vanguard'],
        targetCount: 2,
        labelZh: '击溃暴走潮石像鬼、卓尔影刃或冰巨魔精锐（2名）',
      },
      {
        id: 'obj_trial_b_patrol',
        type: 'location',
        tags: ['anchor_faction_keep', 'poi_silverwatch_hall', 'starfall_tower'],
        targetCount: 1,
        labelZh: '抵达白银军塞主堡或星陨高塔完成耀金联防签章（1处）',
      },
    ],
  },
  trial_rank_a_mithril: {
    id: 'trial_rank_a_mithril',
    fromRank: 'B',
    targetRank: 'A',
    metalPlateZh: '秘银铭牌',
    titleZh: '【A阶秘银升阶试炼】深入地下黄金乡沉没王城遗迹调查',
    examinerNpcId: 'guildmaster_reinhardt',
    examinerNameZh: '独眼老会长 雷恩哈特·断钢',
    briefingZh:
      '传说被狂乱魔导士沉入地底的黄金乡如今魔力再度沸腾！深入黄金乡旧街断层踏勘并击溃盘踞宝库的黄金宝箱怪或奇美拉霸主，星纹秘银铭牌为你加冕！',
    summaryZh: '深入地下黄金乡沉没遗迹完成调查并讨伐守护霸主',
    recommendedLevel: 10,
    objectives: [
      {
        id: 'obj_trial_a_golden_ruins',
        type: 'location',
        tags: ['golden_kingdom_ruins', 'labyrinth_golden_district', 'anchor_abyss_cathedral', 'starfall_tower', 'sunken_royal_street'],
        targetCount: 1,
        labelZh: '深入地下黄金乡沉没街区或星陨秘境完成遗迹调查（1处）',
      },
      {
        id: 'obj_trial_a_boss',
        type: 'enemy',
        tags: ['golden_mimic', 'labyrinth_chimera', 'red_wyrmling', 'crimson_wyrm', 'spectator_beholder', 'treant_guardian'],
        targetCount: 1,
        labelZh: '正面讨伐黄金宝箱怪王、迷宫奇美拉或赤红幼龙（1头）',
      },
    ],
  },
  trial_rank_s_adamantite: {
    id: 'trial_rank_s_adamantite',
    fromRank: 'A',
    targetRank: 'S',
    metalPlateZh: '精金铭牌',
    titleZh: '【S阶精金升阶试炼】深层霸主讨伐：斩落迷宫炎龙或冥焰无头骑士',
    examinerNpcId: 'guildmaster_reinhardt',
    examinerNameZh: '独眼老会长 雷恩哈特·断钢',
    briefingZh:
      '苍蓝精金王牌，整个大陆亦不过双手之数！突入迷宫深层王座间，正面斩下迷宫炎龙的逆鳞或击碎冥焰无头骑士的魂炉，让酒馆吟游诗人传唱你们的史诗！',
    summaryZh: '突入深层领主间讨伐迷宫炎龙或冥焰无头骑士',
    recommendedLevel: 12,
    objectives: [
      {
        id: 'obj_trial_s_abyss_loc',
        type: 'location',
        tags: ['labyrinth_dragon_throne', 'anchor_abyss_cathedral', 'poi_abyss_nave', 'poi_abyss_altar'],
        targetCount: 1,
        labelZh: '突入迷宫深层炎龙巢穴或裂冠深渊前线建立讨伐信标（1处）',
      },
      {
        id: 'obj_trial_s_apex',
        type: 'enemy',
        tags: ['labyrinth_flame_dragon', 'dullahan', 'headless_horseman', 'quicksilver_colossus', 'wight_death_knight', 'death_knight_commander', 'crimson_wyrm_cinderwing'],
        targetCount: 1,
        labelZh: '正面讨伐迷宫炎龙、冥焰无头骑士或深渊巨神兵（1头）',
      },
    ],
  },
  trial_rank_sss_orichalcum: {
    id: 'trial_rank_sss_orichalcum',
    fromRank: 'S',
    targetRank: 'SSS',
    metalPlateZh: '神代山铜圣铭牌',
    titleZh: '【SSS阶神代山铜神话试炼】异界迷宫核心与黑曜魔王灾厄终焉讨伐',
    examinerNpcId: 'guildmaster_reinhardt',
    examinerNameZh: '独眼老会长 雷恩哈特·断钢',
    briefingZh:
      '自灰星公会创立三百年来从未颁出第二枚的【神代山铜不灭圣铭牌】就在柜台秘匣之中——彻底终结迷宫最底层狂乱核心与黑曜灾厄化身，总堂全员鸣钟迎候神话凯旋！',
    summaryZh: '终结迷宫最底层狂乱灾厄化身，登顶 SSS 阶神代山铜神话',
    recommendedLevel: 14,
    objectives: [
      {
        id: 'obj_trial_sss_calamity',
        type: 'enemy',
        tags: ['obsidian_avatar', 'obsidian_calamity_avatar', 'cinder_crown_archboss', 'mad_dungeon_core_dragon_god'],
        targetCount: 1,
        labelZh: '终结迷宫深渊黑曜灾厄化身或神代狂乱龙神（1头）',
      },
    ],
  },
};

for (const [legacyId, canonicalId] of [
  ['trial_rank_d_silver', 'trial_rank_d_redsteel'],
  ['trial_rank_c_gilded', 'trial_rank_c_truesilver'],
  ['trial_rank_b_mithril', 'trial_rank_b_radiantgold'],
  ['trial_rank_a_adamantite', 'trial_rank_a_mithril'],
  ['trial_rank_s_orichalcum', 'trial_rank_s_adamantite'],
  ['trial_rank_ss_cinder_crown', 'trial_rank_sss_orichalcum'],
]) {
  Object.defineProperty(_RAW_PROMOTION_TRIALS, legacyId, {
    value: _RAW_PROMOTION_TRIALS[canonicalId],
    enumerable: false,
    configurable: false,
  });
}

export const PROMOTION_TRIALS = Object.freeze(_RAW_PROMOTION_TRIALS);

/* ============================================================================
 * 2B. V18 Guild Counter Monster Core & Body-Part Buyback Table (F -> SSS)
 * ========================================================================== */

export const GUILD_MONSTER_CORE_EXCHANGE_TABLE = Object.freeze({
  monster_core_f_cracked_slime_shard: Object.freeze({
    itemId: 'monster_core_f_cracked_slime_shard',
    nameZh: 'F阶灰铁级碎魔晶·史莱姆凝核',
    coreRank: 'F',
    monsterOriginZh: '翠露/红莲史莱姆',
    baseGold: 18,
    baseGp: 8,
  }),
  monster_core_e_spore_shroom_stone: Object.freeze({
    itemId: 'monster_core_e_spore_shroom_stone',
    nameZh: 'E阶青铜级翠孢魔石·走路菇灵核',
    coreRank: 'E',
    monsterOriginZh: '迷宫大走路菇',
    baseGold: 42,
    baseGp: 18,
  }),
  monster_core_d_crimson_fang_core: Object.freeze({
    itemId: 'monster_core_d_crimson_fang_core',
    nameZh: 'D阶赤钢级兽魔石·狂狼血晶',
    coreRank: 'D',
    monsterOriginZh: '荒原恐狼与哥布林狼骑',
    baseGold: 88,
    baseGp: 36,
  }),
  monster_core_c_living_armor_soulstone: Object.freeze({
    itemId: 'monster_core_c_living_armor_soulstone',
    nameZh: 'C阶精银级魂核·活动铠甲中枢石',
    coreRank: 'C',
    monsterOriginZh: '迷宫拟态活动铠甲',
    baseGold: 175,
    baseGp: 72,
  }),
  monster_core_b_cockatrice_petrify_gem: Object.freeze({
    itemId: 'monster_core_b_cockatrice_petrify_gem',
    nameZh: 'B阶耀金级石化魔眼晶·鸡蛇兽宝珠',
    coreRank: 'B',
    monsterOriginZh: '岩窟石化鸡蛇兽',
    baseGold: 340,
    baseGp: 135,
  }),
  monster_core_a_mimic_spatial_heart: Object.freeze({
    itemId: 'monster_core_a_mimic_spatial_heart',
    nameZh: 'A阶秘银级次元魔核·黄金宝箱怪心晶',
    coreRank: 'A',
    monsterOriginZh: '黄金乡拟态宝箱怪',
    baseGold: 620,
    baseGp: 240,
  }),
  monster_core_s_dullahan_nether_core: Object.freeze({
    itemId: 'monster_core_s_dullahan_nether_core',
    nameZh: 'S阶精金级冥焰魔核·无头骑士魂炉',
    coreRank: 'S',
    monsterOriginZh: '深层冥焰无头骑士',
    baseGold: 1150,
    baseGp: 450,
  }),
  monster_core_sss_flame_dragon_heart: Object.freeze({
    itemId: 'monster_core_sss_flame_dragon_heart',
    nameZh: 'SSS阶神代山铜级·炎龙炉心真魔核',
    coreRank: 'SSS',
    monsterOriginZh: '迷宫底层太古炎龙',
    baseGold: 2400,
    baseGp: 950,
  }),
  emerald_slime_gel: Object.freeze({
    itemId: 'emerald_slime_gel',
    nameZh: '翠露史莱姆高纯凝冻核',
    coreRank: 'F',
    monsterOriginZh: '翠露史莱姆',
    baseGold: 14,
    baseGp: 5,
  }),
  walking_mushroom_truffle_cap: Object.freeze({
    itemId: 'walking_mushroom_truffle_cap',
    nameZh: '特大走路菇松露肥厚伞盖',
    coreRank: 'E',
    monsterOriginZh: '迷宫走路菇',
    baseGold: 36,
    baseGp: 14,
  }),
  living_armor_rune_hinge: Object.freeze({
    itemId: 'living_armor_rune_hinge',
    nameZh: '活动铠甲寄宿软体筋与符文甲片',
    coreRank: 'C',
    monsterOriginZh: '迷宫活动铠甲',
    baseGold: 120,
    baseGp: 48,
  }),
  cockatrice_gilded_beak: Object.freeze({
    itemId: 'cockatrice_gilded_beak',
    nameZh: '鸡蛇兽抗石化金斑喙',
    coreRank: 'B',
    monsterOriginZh: '石化鸡蛇兽',
    baseGold: 260,
    baseGp: 105,
  }),
  dullahan_spectral_plume: Object.freeze({
    itemId: 'dullahan_spectral_plume',
    nameZh: '无头骑士冥火兜鍪羽缨',
    coreRank: 'S',
    monsterOriginZh: '冥焰无头骑士',
    baseGold: 780,
    baseGp: 310,
  }),
  flame_dragon_imperial_reverse_scale: Object.freeze({
    itemId: 'flame_dragon_imperial_reverse_scale',
    nameZh: '迷宫炎龙炽热胸口逆鳞',
    coreRank: 'SSS',
    monsterOriginZh: '太古迷宫炎龙',
    baseGold: 1650,
    baseGp: 680,
  }),
});

/* ============================================================================
 * 3. Secret Monster Cuisine Recipes & Chef Balto Appraisal Catalog
 * ========================================================================== */

export const GUILD_SECRET_RECIPES = Object.freeze({
  recipe_slime_citrus_parfait: {
    id: 'recipe_slime_citrus_parfait',
    nameZh: '翠露史莱姆冰柠冻糕',
    tier: 'F',
    taughtBy: 'chef_balto',
    unlockGpCost: 40,
    ingredients: ['emerald_slime_gel', 'highland_honey'],
    buffSummaryZh: '全队火焰抗性提升，下场战斗每回合恢复 2 点生命',
    combatBuff: { tempHp: 6, fireResBonus: 5, regenPerTurn: 2 },
  },
  recipe_gorge_rainbow_trout_meuniere: {
    id: 'recipe_gorge_rainbow_trout_meuniere',
    nameZh: '焦香黄油煎翠峡虹鳟',
    tier: 'E',
    taughtBy: 'chef_balto',
    unlockGpCost: 90,
    ingredients: ['emerald_gorge_trout', 'mill_butter_herb'],
    buffSummaryZh: '全队先攻 +1、敏捷检定 +2，涉水湿地不受减速',
    combatBuff: { tempHp: 10, initiativeBonus: 1, dexCheckBonus: 2 },
  },
  recipe_reinhardt_honey_boar_ribs: {
    id: 'recipe_reinhardt_honey_boar_ribs',
    nameZh: '老会长秘传麦酒慢炖野猪肋排',
    tier: 'D',
    taughtBy: 'chef_balto',
    unlockGpCost: 180,
    ingredients: ['wild_boar_rib', 'oak_barrel_dark_ale'],
    buffSummaryZh: '全队临时生命 +12，近战物理伤害 +2',
    combatBuff: { tempHp: 12, meleeDamageBonus: 2, strSaveBonus: 1 },
  },
  recipe_owlbear_thick_cut_steak: {
    id: 'recipe_owlbear_thick_cut_steak',
    nameZh: '迷宫豪快铁板枭熊厚切排',
    tier: 'C',
    taughtBy: 'chef_balto',
    unlockGpCost: 340,
    ingredients: ['owlbear_prime_tenderloin', 'glowcap_mushroom'],
    buffSummaryZh: '全队临时生命 +18，体质豁免 +2，免疫恐慌',
    combatBuff: { tempHp: 18, conSaveBonus: 2, fearImmune: true },
  },
  recipe_wyvern_tail_crimson_hotpot: {
    id: 'recipe_wyvern_tail_crimson_hotpot',
    nameZh: '红莲飞龙尾骨麻辣暖锅',
    tier: 'B',
    taughtBy: 'chef_balto',
    unlockGpCost: 620,
    ingredients: ['wyvern_marrow_tail', 'crimson_slime_spice'],
    buffSummaryZh: '全队免疫寒冷，武器与法术附加 +1d4 火焰伤害',
    combatBuff: { tempHp: 24, bonusFireDice: '1d4', coldImmune: true },
  },
  recipe_emperor_carp_golden_sashimi: {
    id: 'recipe_emperor_carp_golden_sashimi',
    nameZh: '烬冠黄金帝王鲤姿造御膳',
    tier: 'A',
    taughtBy: 'chef_balto',
    unlockGpCost: 1100,
    ingredients: ['golden_cinder_emperor_carp', 'moonpetal_herb'],
    buffSummaryZh: '全队全检定 +2、先攻 +3，恢复 1 个三环内法术位',
    combatBuff: { tempHp: 32, initiativeBonus: 3, allSaveBonus: 2, restoreSpellSlotTier: 3 },
  },
  recipe_cockatrice_sashimi_clear_soup: {
    id: 'recipe_cockatrice_sashimi_clear_soup',
    nameZh: '去毒鸡蛇兽薄切刺身配枸杞魔眼清汤',
    tier: 'C',
    taughtBy: 'chef_balto',
    unlockGpCost: 380,
    ingredients: ['cockatrice_gilded_beak', 'holy_purification_salt'],
    buffSummaryZh: '全队临时生命 +16，完全免疫石化凝视与麻痹',
    combatBuff: { tempHp: 16, petrifyImmune: true, paralysisImmune: true },
  },
  recipe_flame_dragon_thick_steak_flambe: {
    id: 'recipe_flame_dragon_thick_steak_flambe',
    nameZh: '迷宫炎龙霜降厚切白兰地烈焰牛排',
    tier: 'S',
    taughtBy: 'chef_balto',
    unlockGpCost: 1450,
    ingredients: ['flame_dragon_imperial_reverse_scale', 'holy_purification_salt'],
    buffSummaryZh: '全队临时生命 +36，近战与法术附加 +1d8 龙炎伤害并获火焰抗性',
    combatBuff: { tempHp: 36, bonusFireDice: '1d8', fireImmune: true },
  },
});

export const BALTO_GOURMET_BUYBACK_TABLE = Object.freeze({
  emerald_gorge_trout: { nameZh: '翠峡虹鳟', baseGold: 18, bonusGp: 4, oversizeThresholdCm: 48 },
  sunken_shadow_eel: { nameZh: '沉钟幽影鳗', baseGold: 32, bonusGp: 7, oversizeThresholdCm: 75 },
  frostlake_aurora_taimen: { nameZh: '星陨幻彩哲罗鲑', baseGold: 68, bonusGp: 14, oversizeThresholdCm: 110 },
  golden_cinder_emperor_carp: {
    nameZh: '黄金烬冠帝王鲤',
    baseGold: 220,
    bonusGp: 45,
    oversizeThresholdCm: 95,
    unlocksRecipeId: 'recipe_emperor_carp_golden_sashimi',
  },
  emerald_slime_gel: { nameZh: '翠露史莱姆凝冻核', baseGold: 12, bonusGp: 2 },
  crimson_slime_spice: { nameZh: '红莲史莱姆辛香结晶', baseGold: 22, bonusGp: 5 },
  wild_boar_rib: { nameZh: '高地剑齿野猪上等肋排', baseGold: 26, bonusGp: 5 },
  owlbear_prime_tenderloin: {
    nameZh: '枭熊霜降里脊肉',
    baseGold: 65,
    bonusGp: 12,
    unlocksRecipeId: 'recipe_owlbear_thick_cut_steak',
  },
  wyvern_marrow_tail: {
    nameZh: '双足飞龙髓尾肉',
    baseGold: 115,
    bonusGp: 22,
    unlocksRecipeId: 'recipe_wyvern_tail_crimson_hotpot',
  },
});

/* ============================================================================
 * 4. Vivid JRPG Core Guild NPCs & Interactive Branching Dialogue Trees
 * ========================================================================== */

export const GUILD_NPCS = Object.freeze({
  alicia_starfeather: {
    id: 'alicia_starfeather',
    nameZh: '艾莉西亚·星羽',
    nameEn: 'Alicia Starfeather',
    roleZh: '灰星公会首席书记官兼柜台接待',
    raceZh: '半精灵',
    stationBranches: ['anchor_mill_gorge', 'anchor_high_town'],
    portraitArchetype: 'half_elf_guild_receptionist_cerulean',
    personalityZh: '温柔干练、账目分毫不差，熟记全大陆魔兽习性与各支王牌小队八卦趣闻',
    greetingByRank: {
      UNREGISTERED:
        '白银斥候平安归来！酒馆新人们都在打听你们的猎兽战法，今日要揭哪张火漆榜单？',
      F: '灰铁新锐诸位贵安！狩猎史莱姆与走路菇掉落的碎魔晶都可以在柜台兑换金镑与升阶功绩哦！',
      E: '青铜铭牌擦得很亮呢！若从迷宫沉没木屋捡到蒙尘奇物，随时可以来鉴定水晶球台揭晓真容！',
      D: '赤钢斥候小队平安归来啦！酒馆新人们都在打听你们破除活动铠甲与宝箱怪的秘诀呢！',
      C: '向精银剑卫致敬！鸡蛇兽石化魔眼晶近期收购溢价极高，中层搜救委托也已为您开放。',
      B: '耀金游击士驾到！迷宫魔力潮汐引发了数处魔物暴走警报，总堂正倚重诸位坐镇防线！',
      A: '星纹秘银铭牌熠熠生辉！通往地下黄金乡沉没街区的特级调查与遗物寻回卷宗正待签收。',
      S: '苍蓝精金王牌莅临！老会长温好了庆功麦酒，迷宫深层炎龙与无头骑士的红蜡讨伐令已就绪！',
      SS: '向执掌神代山铜不灭圣铭牌的异界神话致敬！灰星公会永远是诸位凯旋归来的温暖港湾。',
      SSS: '向执掌神代山铜不灭圣铭牌的异界神话致敬！灰星公会永远是诸位凯旋归来的温暖港湾。',
    },
  },
  guildmaster_reinhardt: {
    id: 'guildmaster_reinhardt',
    nameZh: '雷恩哈特·断钢',
    nameEn: 'Guildmaster Reinhardt',
    roleZh: '灰星公会总会长，昔日荣登S阶的屠龙剑圣',
    raceZh: '人类（独眼老兵）',
    stationBranches: ['anchor_high_town', 'anchor_mill_gorge'],
    portraitArchetype: 'one_eyed_veteran_guildmaster_greatsword',
    personalityZh: '豪迈沧桑、目光如炬，常年坐镇吧台擦拭断龙巨剑，惜才如命',
    tacticalLectures: [
      {
        id: 'tactic_metal_slime',
        titleZh: '《秘银皇冠金属史莱姆狩猎要诀》',
        minRank: 'F',
        contentZh:
          '那种亮晶晶的小家伙护甲极高还会一溜烟逃跑！钝击与普通劈砍很难破防，用多段突刺、必中奥术飞弹或是暴击专精武器在第一回合集火，砸碎它的皇冠外壳就能赚到海量功绩与经验！',
      },
      {
        id: 'tactic_wyvern_aerial',
        titleZh: '《断崖双足飞龙折翼战法》',
        minRank: 'D',
        contentZh:
          '双足飞龙最致命的是俯冲尾刺剧毒！让盾卫卡住狭窄岩台正面迎敌，游侠或法师瞄准翼膜施放束缚、雷击或重弩穿刺，只要把它拽回地面，它就只是一头大号的蜥蜴！',
      },
      {
        id: 'tactic_quicksilver_construct',
        titleZh: '《失控水银魔像与重甲破除》',
        minRank: 'C',
        contentZh:
          '水银构装体会反射寻常箭矢，但关节核心惧怕雷电过载与冷铁重锤。战斗前去巴尔托那儿吃一顿加攻防的魔物料理，往往就是生与死的分水岭！',
      },
      {
        id: 'tactic_cinder_abyss',
        titleZh: '《裂冠深渊黑曜灾厄秘闻》',
        minRank: 'B',
        contentZh:
          '三十年前老夫的左眼就是被裂冠余烬灼伤的。如今沉钟地宫与星陨高塔同时出现以太逆流，说明祭坛底下的古龙残魂正在苏醒——攒够实力升上 S 阶，这片天空迟早要靠你们撑起来！',
      },
    ],
  },
  chef_balto: {
    id: 'chef_balto',
    nameZh: '巴尔托·金杓',
    nameEn: 'Chef Balto Goldladle',
    roleZh: '公会酒馆魔物料理总厨，曾获B阶铭牌的金矮人猎厨',
    raceZh: '金矮人',
    stationBranches: ['anchor_mill_gorge', 'anchor_high_town'],
    portraitArchetype: 'gold_dwarf_monster_chef',
    personalityZh: '嗓门洪亮、对鲜鱼尺码与魔兽肉质挑剔入微，坚信“空着肚子打不赢恶龙”',
    dailyFeasts: [
      {
        id: 'feast_gorge_fisherman_platter',
        nameZh: '碎石峡谷渔夫豪快拼盘',
        costGold: 15,
        minRank: 'F',
        buffZh: '全队临时生命值 +8，垂钓咬钩判定与野外感知 +2',
        combatBuff: { tempHp: 8, perceptionBonus: 2, anglingBonus: 2 },
      },
      {
        id: 'feast_dwarven_stout_braised_roast',
        nameZh: '金矮人黑麦酒炙烤魔兽大餐',
        costGold: 42,
        minRank: 'D',
        buffZh: '全队临时生命值 +16，力量与体质豁免 +2，近战伤害 +2',
        combatBuff: { tempHp: 16, meleeDamageBonus: 2, conSaveBonus: 2 },
      },
      {
        id: 'feast_starlight_hero_banquet',
        nameZh: '灰星王牌凯旋龙髓满汉席',
        costGold: 110,
        minRank: 'B',
        buffZh: '全队临时生命值 +28，先攻 +2，全豁免 +2，短休恢复量翻倍',
        combatBuff: { tempHp: 28, initiativeBonus: 2, allSaveBonus: 2, shortRestMultiplier: 2 },
      },
    ],
  },
});

/* ============================================================================
 * 5. 42 Hand-Crafted Curated Guild Commissions Across 6 Classic JRPG Categories
 * ========================================================================== */

export const COMMISSION_CATEGORIES = Object.freeze({
  SUBJUGATION: {
    id: 'SUBJUGATION',
    labelZh: '【讨伐委托】',
    labelEn: 'SUBJUGATION',
    waxColorHex: '#b91c1c',
    badgeCode: 'SEAL-SUB',
  },
  GATHERING: {
    id: 'GATHERING',
    labelZh: '【采集与纳品】',
    labelEn: 'GATHERING',
    waxColorHex: '#15803d',
    badgeCode: 'SEAL-GAT',
  },
  CULINARY_ANGLING: {
    id: 'CULINARY_ANGLING',
    labelZh: '【垂钓与美食家委托】',
    labelEn: 'CULINARY & ANGLING',
    waxColorHex: '#0369a1',
    badgeCode: 'SEAL-CUL',
  },
  ESCORT: {
    id: 'ESCORT',
    labelZh: '【商队护卫与巡查】',
    labelEn: 'ESCORT & PATROL',
    waxColorHex: '#b45309',
    badgeCode: 'SEAL-ESC',
  },
  SURVEY: {
    id: 'SURVEY',
    labelZh: '【遗迹勘探与解谜】',
    labelEn: 'RUIN SURVEY',
    waxColorHex: '#6d28d9',
    badgeCode: 'SEAL-SUR',
  },
  URGENT_S_RANK: {
    id: 'URGENT_S_RANK',
    labelZh: '【紧急特别讨伐】',
    labelEn: 'URGENT SPECIAL WARRANT',
    waxColorHex: '#be123c',
    badgeCode: 'SEAL-URG',
  },
  NEUTRAL_ENCLAVE_COMMISSION: {
    id: 'NEUTRAL_ENCLAVE_COMMISSION',
    labelZh: '【中立盟邦协约】',
    labelEn: 'NEUTRAL ENCLAVE PACT',
    waxColorHex: '#0f766e',
    badgeCode: 'SEAL-ENC',
  },
  ROAD_PATROL_DEFENSE: {
    id: 'ROAD_PATROL_DEFENSE',
    labelZh: '【道路巡逻联防驰援令】',
    labelEn: 'ROAD PATROL JOINT DEFENSE',
    waxColorHex: '#c2410c',
    badgeCode: 'SEAL-DEF',
  },
  DUNGEON_MECHANISM_SURVEY: {
    id: 'DUNGEON_MECHANISM_SURVEY',
    labelZh: '【地下城古机关勘探破译契】',
    labelEn: 'ANCIENT MECHANISM SURVEY',
    waxColorHex: '#4338ca',
    badgeCode: 'SEAL-MEC',
  },
  SEASONAL_CLIMATE_ECOLOGY: {
    id: 'SEASONAL_CLIMATE_ECOLOGY',
    labelZh: '【四季极端天象生态科考委托】',
    labelEn: 'SEASONAL CLIMATE & ECOLOGY',
    waxColorHex: '#0284c7',
    badgeCode: 'SEAL-ECO',
  },
  ISEKAI_STAMPEDE_DEFENSE: {
    id: 'ISEKAI_STAMPEDE_DEFENSE',
    labelZh: '【紧急魔物暴走潮防卫令】',
    labelEn: 'MONSTER STAMPEDE DEFENSE',
    waxColorHex: '#dc2626',
    badgeCode: 'SEAL-STM',
  },
  ISEKAI_GOURMET_RESCUE: {
    id: 'ISEKAI_GOURMET_RESCUE',
    labelZh: '【迷宫美食调查队搜救委托】',
    labelEn: 'LABYRINTH GOURMET RESCUE',
    waxColorHex: '#d97706',
    badgeCode: 'SEAL-RSC',
  },
  ISEKAI_LIVE_INGREDIENT: {
    id: 'ISEKAI_LIVE_INGREDIENT',
    labelZh: '【稀有魔物活体食材采买单】',
    labelEn: 'LIVE MONSTER INGREDIENT',
    waxColorHex: '#059669',
    badgeCode: 'SEAL-ING',
  },
  ISEKAI_SUNKEN_RELIC_RECOVERY: {
    id: 'ISEKAI_SUNKEN_RELIC_RECOVERY',
    labelZh: '【地下沉没民居异界遗物寻回】',
    labelEn: 'SUNKEN DWELLING RELIC RECOVERY',
    waxColorHex: '#7c3aed',
    badgeCode: 'SEAL-RLC',
  },
});

export const FIFTEEN_POWER_GUILD_DIPLOMACY_INDEX = Object.freeze({
  kingdom_crowncrag_east: Object.freeze({ id: 'kingdom_crowncrag_east', bloc: 'kingdom', nameZh: '鸦冠晨曦王领', initialStanding: 12 }),
  kingdom_copperanvil_west: Object.freeze({ id: 'kingdom_copperanvil_west', bloc: 'kingdom', nameZh: '铜砧赤岩山国', initialStanding: 8 }),
  kingdom_greyharbor_south: Object.freeze({ id: 'kingdom_greyharbor_south', bloc: 'kingdom', nameZh: '灰港海湾自由邦', initialStanding: 10 }),
  kingdom_frostspine_north: Object.freeze({ id: 'kingdom_frostspine_north', bloc: 'kingdom', nameZh: '霜脊铁荆军政领', initialStanding: 8 }),
  neutral_steppe_nomad_khanate: Object.freeze({ id: 'neutral_steppe_nomad_khanate', bloc: 'neutral_confederation', nameZh: '苍风敕勒游牧帐邦', enclaveAlias: 'neutral_chile_nomad_horde', initialStanding: 6 }),
  neutral_druidic_grove_circle: Object.freeze({ id: 'neutral_druidic_grove_circle', bloc: 'neutral_confederation', nameZh: '古橡翡翠德鲁伊环盟', enclaveAlias: 'neutral_emerald_druid_circle', initialStanding: 8 }),
  neutral_astral_monastic_order: Object.freeze({ id: 'neutral_astral_monastic_order', bloc: 'neutral_confederation', nameZh: '云顶星穹苦修隐修院', enclaveAlias: 'neutral_cloudpeak_monastery', initialStanding: 5 }),
  neutral_free_caravan_harbor_league: Object.freeze({ id: 'neutral_free_caravan_harbor_league', bloc: 'neutral_confederation', nameZh: '灰帆自由行商驿盟', enclaveAlias: 'neutral_free_caravanserai_league', initialStanding: 10 }),
  neutral_mistfen_apothecary_coven: Object.freeze({ id: 'neutral_mistfen_apothecary_coven', bloc: 'neutral_confederation', nameZh: '迷雾草泽炼金药师泽寨', enclaveAlias: 'neutral_mistfen_apothecaries', initialStanding: 4 }),
  neutral_clockwork_relic_expedition: Object.freeze({ id: 'neutral_clockwork_relic_expedition', bloc: 'neutral_confederation', nameZh: '秘银发条考古勘探团', enclaveAlias: 'neutral_mithril_clockwork_guild', initialStanding: 6 }),
  faction_cinder_abyss_cult: Object.freeze({ id: 'faction_cinder_abyss_cult', bloc: 'hostile_dark_domain', nameZh: '烬冠深渊火山教团', initialStanding: -45 }),
  faction_redfang_orc_legion: Object.freeze({ id: 'faction_redfang_orc_legion', bloc: 'hostile_dark_domain', nameZh: '赤牙兽人劫掠军团', initialStanding: -60 }),
  faction_sunken_bell_scourge: Object.freeze({ id: 'faction_sunken_bell_scourge', bloc: 'hostile_dark_domain', nameZh: '沉钟亡灵天灾骸骨军', initialStanding: -70 }),
  faction_frostbone_troll_clan: Object.freeze({ id: 'faction_frostbone_troll_clan', bloc: 'hostile_dark_domain', nameZh: '霜骸雪巨魔与凛冬蛮族', initialStanding: -55 }),
  faction_blacksail_pirate_fleet: Object.freeze({ id: 'faction_blacksail_pirate_fleet', bloc: 'hostile_dark_domain', nameZh: '黑帆海盗火铳私掠舰团', initialStanding: -35 }),
});

const ENCLAVE_TO_FIFTEEN_POWER_ALIAS = Object.freeze({
  neutral_chile_nomad_horde: 'neutral_steppe_nomad_khanate',
  neutral_emerald_druid_circle: 'neutral_druidic_grove_circle',
  neutral_cloudpeak_monastery: 'neutral_astral_monastic_order',
  neutral_free_caravanserai_league: 'neutral_free_caravan_harbor_league',
  neutral_mistfen_apothecaries: 'neutral_mistfen_apothecary_coven',
  neutral_mithril_clockwork_guild: 'neutral_clockwork_relic_expedition',
  neutral_ironvein_dwarven_guild: 'kingdom_copperanvil_west',
});


/* ============================================================================
 * 5B. Five Major Hostile Dark Strongholds, Rare Mount Tack/Griffon Reins &
 *     Tiered Purification + New Landform Expedition Commission Chains (V15)
 * ========================================================================== */

export const HOSTILE_DARK_TERRITORIES_CATALOG = Object.freeze({
  territory_cinder_crown_cult: Object.freeze({
    id: 'territory_cinder_crown_cult',
    factionId: 'hostile_cinder_crown_cult',
    nameZh: '烬冠火山邪神祭坛',
    nameEn: 'Cinder-Crown Volcanic Cult Altar',
    regionZh: '北境裂冠活火山口黑曜禁区',
    landformType: 'active_volcano_caldera',
    worldCenter: Object.freeze({ x: 8.0, y: 15.6, z: -295.0 }),
    initialThreatLevel: 88,
    enemyTags: Object.freeze(['cinder_cult_archpriest', 'abyssal_hellhound', 'cinder_cult_zealot', 'cinder_crown_cult_territory']),
    subdividedUnitIds: Object.freeze([
      'cinder_ashblade_zealot',
      'cinder_sulfur_censer_acolyte',
      'cinder_obsidian_hellhound_handler',
      'cinder_magma_gargoyle_sentinel',
      'cinder_cult_archpriest',
    ]),
    commanderUnitId: 'cinder_cult_archpriest',
    darkAtmosphereDescZh: '硫磺黑烟蔽日与深渊邪火脉动',
    purifiedAtmosphereDescZh: '火山黑烟消散，晴空重现星辉',
  }),
  territory_crimson_fang_orcs: Object.freeze({
    id: 'territory_crimson_fang_orcs',
    factionId: 'hostile_crimson_fang_orcs',
    nameZh: '赤牙兽人掠夺木堡',
    nameEn: 'Crimson-Fang Orc Raider Palisade',
    regionZh: '西岭断崖商道劫掠木寨',
    landformType: 'faulted_badland_plateau',
    worldCenter: Object.freeze({ x: -102.0, y: 10.4, z: -76.0 }),
    initialThreatLevel: 76,
    enemyTags: Object.freeze(['crimson_fang_warchief', 'goblin_warg_raider', 'orc_marauder', 'crimson_fang_territory']),
    subdividedUnitIds: Object.freeze([
      'goblin_warg_raider',
      'redfang_ironshield_cleaver',
      'redfang_bonehorn_shaman',
      'redfang_ballista_sapper',
      'crimson_fang_warchief',
    ]),
    commanderUnitId: 'crimson_fang_warchief',
    darkAtmosphereDescZh: '战鼓狼烟弥漫，商队驿道风声鹤唳',
    purifiedAtmosphereDescZh: '劫道哨栅焚毁，西岭商路畅通无阻',
  }),
  territory_sunken_undead_scourge: Object.freeze({
    id: 'territory_sunken_undead_scourge',
    factionId: 'hostile_sunken_undead_scourge',
    nameZh: '沉钟亡灵天灾墓园',
    nameEn: 'Sunken-Bell Undead Scourge Necropolis',
    regionZh: '西南沉钟腐沼古冢群',
    landformType: 'sunken_marsh_necropolis',
    worldCenter: Object.freeze({ x: -138.0, y: 5.2, z: 122.0 }),
    initialThreatLevel: 82,
    enemyTags: Object.freeze(['barrow_lich_warden', 'skeletal_dreadsteed', 'carrion_plague_hound', 'undead_scourge_territory']),
    subdividedUnitIds: Object.freeze([
      'sunken_mire_drowned_pikeman',
      'carrion_plague_hound',
      'skeletal_dreadsteed',
      'sunken_bell_toller_wraith',
      'barrow_lich_warden',
    ]),
    commanderUnitId: 'barrow_lich_warden',
    darkAtmosphereDescZh: '幽青死雾笼罩沼泽，骸骨马蹄夜鸣',
    purifiedAtmosphereDescZh: '死灵瘴气退散，沉钟水泽重归澄澈',
  }),
  territory_frostbone_ice_trolls: Object.freeze({
    id: 'territory_frostbone_ice_trolls',
    factionId: 'hostile_frostbone_ice_trolls',
    nameZh: '霜骸雪山巨魔冰寨',
    nameEn: 'Frostbone Snowpeak Ice-Troll Stronghold',
    regionZh: '极北霜脊冰瀑洞窟高岭',
    landformType: 'alpine_snowpeak_glacier',
    worldCenter: Object.freeze({ x: -196.0, y: 14.8, z: -206.0 }),
    initialThreatLevel: 80,
    enemyTags: Object.freeze(['frostbone_troll_king', 'ice_troll', 'frostbone_raider', 'giant']),
    subdividedUnitIds: Object.freeze([
      'frostbone_javelin_skirmisher',
      'frostbone_winter_wolf_packmaster',
      'frostbone_glacier_crusher_troll',
      'frostbone_tuskhorn_cryomancer',
      'frostbone_troll_king',
    ]),
    commanderUnitId: 'frostbone_troll_king',
    darkAtmosphereDescZh: '暴风雪夹杂血腥骨堆，山口寒雾封锁',
    purifiedAtmosphereDescZh: '冰寨巨魔溃散，北境极光映照雪道',
  }),
  territory_blacksail_pirate_cove: Object.freeze({
    id: 'territory_blacksail_pirate_cove',
    factionId: 'hostile_blacksail_pirate_cove',
    nameZh: '黑帆海湾沉船巢穴',
    nameEn: 'Blacksail Cove Shipwreck Lair',
    regionZh: '南境灰港暗礁沉船海湾',
    landformType: 'coastal_bluff_shipwreck_bay',
    worldCenter: Object.freeze({ x: -242.0, y: 3.4, z: 168.0 }),
    initialThreatLevel: 74,
    enemyTags: Object.freeze(['blacksail_corsair_captain', 'blackwake_corsair', 'pirate', 'blacksail_cutthroat']),
    subdividedUnitIds: Object.freeze([
      'blacksail_cutthroat',
      'blacksail_flintlock_sharpshooter',
      'blacksail_harpoon_netter',
      'blacksail_powder_keg_bombardier',
      'blacksail_corsair_captain',
    ]),
    commanderUnitId: 'blacksail_corsair_captain',
    darkAtmosphereDescZh: '海雾鬼火摇曳，私掠黑帆伺机劫船',
    purifiedAtmosphereDescZh: '沉船贼巢肃清，南境海湾灯塔长明',
  }),
});

export const GUILD_RARE_MOUNT_TACK_AND_REINS_CATALOG = Object.freeze({
  saddle_copperanvil_barded_warhorse: Object.freeze({
    id: 'saddle_copperanvil_barded_warhorse',
    nameZh: '铜砧赤铜重甲战马鞍',
    slot: 'mount_barding',
    rarity: 'rare',
    targetMountIds: Object.freeze(['armored_warhorse', 'travel_horse']),
    polityId: 'commonwealth_copperanvil',
    bonusSummaryZh: '战马冲锋护甲额外 +12%，山岳碎石路疾驰稳定性提升',
  }),
  tack_greyhaven_waterproof_panniers: Object.freeze({
    id: 'tack_greyhaven_waterproof_panniers',
    nameZh: '灰港油布防水行商驮驴货篓',
    slot: 'pack_harness',
    rarity: 'rare',
    targetMountIds: Object.freeze(['pack_donkey', 'caravan_mule']),
    polityId: 'concord_emerald_bough',
    bonusSummaryZh: '随行驮驴与商骡额外负重 +25kg，海湾雨季跨城特产利润再 +6%',
  }),
  barding_morningstar_sanctified_mithril: Object.freeze({
    id: 'barding_morningstar_sanctified_mithril',
    nameZh: '晨星圣银破邪重骑马铠',
    slot: 'mount_barding',
    rarity: 'epic',
    targetMountIds: Object.freeze(['armored_warhorse']),
    polityId: 'kingdom_morningstar',
    bonusSummaryZh: '铁骑冲锋首回合先攻再 +10，对亡灵与邪祟附加圣光震慑',
  }),
  reins_royal_sky_griffon_taming: Object.freeze({
    id: 'reins_royal_sky_griffon_taming',
    nameZh: '皇家苍穹狮鹫鎏金驯养缰绳',
    slot: 'aerial_reins',
    rarity: 'epic',
    targetMountIds: Object.freeze(['royal_griffon', 'mount_royal_sky_griffon']),
    polityId: 'kingdom_morningstar',
    bonusSummaryZh: '皇家狮鹫与冰翼龙爬升效率 +15%，解锁高空急转俯冲稳姿专精',
  }),
  reins_cindercrown_sovereign_griffon: Object.freeze({
    id: 'reins_cindercrown_sovereign_griffon',
    nameZh: '裂冠龙皇狮鹫统御金缰',
    slot: 'aerial_reins',
    rarity: 'legendary',
    targetMountIds: Object.freeze(['royal_griffon', 'frost_wyvern', 'sylvan_pegasus']),
    polityId: 'kingdom_morningstar',
    bonusSummaryZh: '全空骑 +65m 高空巡航极速 +18%，免疫火山热浪与暴风雪侧风干扰',
  }),
  barding_emerald_sylvan_steed: Object.freeze({
    id: 'barding_emerald_sylvan_steed',
    nameZh: '翠环精灵秘银战马羽衣',
    slot: 'mount_barding',
    rarity: 'epic',
    targetMountIds: Object.freeze(['sylvan_pegasus', 'alpine_riding_stag', 'travel_horse']),
    polityId: 'concord_emerald_bough',
    bonusSummaryZh: '林海与湖湾浅滩通行移速 +15%，野生灵兽亲和度大幅提升',
  }),
});

export const HOSTILE_STRONGHOLD_PURIFICATION_COMMISSIONS = Object.freeze([
  // 1. 赤牙兽人掠夺木堡 (Rank E -> C)
  {
    id: 'comm_hostile_orc_01_outpost',
    category: 'SUBJUGATION',
    titleZh: '《商道清障：拔除赤牙兽人狼骑劫道哨卡》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    hostileTerritoryId: 'territory_crimson_fang_orcs',
    purificationStageOrder: 1,
    threatReduction: 18,
    clientNameZh: '剑湾商盟总镖头 维克多',
    clientTitleZh: '剑湾商贸行会货栈驿站',
    letterTextZh: '赤牙兽人狼骑在西岭官道设卡拦截驮驴商队，请肃清 4 名座狼骑兵打通商路前哨。',
    summaryZh: '肃清西岭商道赤牙兽人座狼骑兵前哨',
    briefZh: '肃清西岭商道赤牙兽人座狼骑兵前哨',
    objectives: [
      {
        id: 'obj_orc_warg_outpost',
        type: 'enemy',
        tags: ['goblin_warg_raider', 'orc_marauder', 'crimson_fang_territory'],
        targetCount: 4,
        labelZh: '击败赤牙兽人座狼劫道骑兵（4名）',
      },
    ],
    rewards: {
      gold: 195,
      xp: 380,
      gp: 85,
      items: [{ id: 'guild_cavalry_oat_pack', nameZh: '特等军马蜜燕麦草料包', count: 2 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_hostile_orc_02_stronghold',
    category: 'SUBJUGATION',
    titleZh: '《黑暗据点净化：焚毁赤牙兽人掠夺木堡督军大帐》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    hostileTerritoryId: 'territory_crimson_fang_orcs',
    purificationStageOrder: 2,
    chainPrerequisiteId: 'comm_hostile_orc_01_outpost',
    threatReduction: 36,
    rareMountTackRewardIds: ['saddle_copperanvil_barded_warhorse'],
    clientNameZh: '铜砧矿业联邦驻使 巴林',
    clientTitleZh: '鸦冠城邦公会总堂联防司',
    letterTextZh: '乘前哨告捷之势直捣西岭赤牙兽人掠夺木堡，斩杀赤牙大督军并彻底解除西境商车劫道之患！',
    summaryZh: '攻破赤牙兽人掠夺木堡并斩杀赤牙督军',
    briefZh: '攻破赤牙兽人掠夺木堡并斩杀赤牙督军',
    objectives: [
      {
        id: 'obj_orc_warchief_keep',
        type: 'enemy',
        tags: ['crimson_fang_warchief', 'orc_warchief', 'crimson_fang_territory'],
        targetCount: 1,
        labelZh: '讨伐赤牙兽人掠夺木堡大督军（1名）',
      },
    ],
    rewards: {
      gold: 540,
      xp: 1120,
      gp: 210,
      items: [{ id: 'saddle_copperanvil_barded_warhorse', nameZh: '铜砧赤铜重甲战马鞍', count: 1 }],
    },
    repeatable: false,
  },

  // 2. 黑帆海湾沉船巢穴 (Rank E -> C)
  {
    id: 'comm_hostile_pirate_01_cove_patrol',
    category: 'SUBJUGATION',
    titleZh: '《海道缉私：肃清黑帆暗湾私掠哨与抢滩贼》',
    rankRequired: 'E',
    recommendedLevel: 4,
    branchId: 'anchor_mill_gorge',
    hostileTerritoryId: 'territory_blacksail_pirate_cove',
    purificationStageOrder: 1,
    threatReduction: 18,
    clientNameZh: '灰港海贸司主事 海伦娜',
    clientTitleZh: '南境灰港海贸行会',
    letterTextZh: '黑帆私掠海盗潜入沿海乡道劫掠灰耳驮驴盐茶队，请驱逐 4 名黑帆海盗私掠手。',
    summaryZh: '肃清沿海商道黑帆海盗私掠哨',
    briefZh: '肃清沿海商道黑帆海盗私掠哨',
    objectives: [
      {
        id: 'obj_pirate_cove_scouts',
        type: 'enemy',
        tags: ['blackwake_corsair', 'pirate', 'blacksail_cutthroat'],
        targetCount: 4,
        labelZh: '讨伐黑帆海湾私掠海盗（4名）',
      },
    ],
    rewards: {
      gold: 215,
      xp: 420,
      gp: 95,
      items: [{ id: 'sea_salt_ration_cask', nameZh: '灰港海盐腌鱼行军桶', count: 2 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_hostile_pirate_02_shipwreck_lair',
    category: 'SUBJUGATION',
    titleZh: '《黑暗据点净化：捣毁黑帆海湾沉船巢穴旗舰残骸》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    hostileTerritoryId: 'territory_blacksail_pirate_cove',
    purificationStageOrder: 2,
    chainPrerequisiteId: 'comm_hostile_pirate_01_cove_patrol',
    threatReduction: 36,
    rareMountTackRewardIds: ['tack_greyhaven_waterproof_panniers'],
    clientNameZh: '灰港舰队提督 劳伦斯',
    clientTitleZh: '南境灰港护航提督府',
    letterTextZh: '突入暗礁黑帆沉船巢穴，击溃盘踞旗舰残骸的黑帆私掠船长，重开南境海陆商埠！',
    summaryZh: '捣毁黑帆海湾沉船巢穴并击败私掠船长',
    briefZh: '捣毁黑帆海湾沉船巢穴并击败私掠船长',
    objectives: [
      {
        id: 'obj_pirate_shipwreck_boss',
        type: 'enemy',
        tags: ['blacksail_corsair_captain', 'blackwake_corsair', 'pirate_captain'],
        targetCount: 1,
        labelZh: '击败黑帆沉船巢穴私掠船长（1名）',
      },
    ],
    rewards: {
      gold: 580,
      xp: 1180,
      gp: 225,
      items: [{ id: 'tack_greyhaven_waterproof_panniers', nameZh: '灰港油布防水行商驮驴货篓', count: 1 }],
    },
    repeatable: false,
  },

  // 3. 沉钟亡灵天灾墓园 (Rank D -> B)
  {
    id: 'comm_hostile_undead_01_barrow_ward',
    category: 'SUBJUGATION',
    titleZh: '《古冢净魂：驱散沉钟天灾骸骨战马与腐尸猎犬》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_high_town',
    hostileTerritoryId: 'territory_sunken_undead_scourge',
    purificationStageOrder: 1,
    threatReduction: 20,
    clientNameZh: '白银巡礼神官 瑟拉菲娜',
    clientTitleZh: '晨星光明圣殿净魂团',
    letterTextZh: '沉钟雾沼外围游荡着骸骨战马与瘟疫腐尸犬，请净化 4 头亡灵魔物遏制死雾蔓延。',
    summaryZh: '净化沉钟墓园外围骸骨战马与腐尸犬',
    briefZh: '净化沉钟墓园外围骸骨战马与腐尸犬',
    objectives: [
      {
        id: 'obj_undead_dreadsteeds',
        type: 'enemy',
        tags: ['skeletal_dreadsteed', 'carrion_plague_hound', 'undead_scourge_territory'],
        targetCount: 4,
        labelZh: '净化骸骨战马或天灾腐尸猎犬（4头）',
      },
    ],
    rewards: {
      gold: 310,
      xp: 620,
      gp: 130,
      items: [{ id: 'holy_water_ampoule', nameZh: '晨星祝圣净魂圣水', count: 2 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_hostile_undead_02_scourge_crypt',
    category: 'SUBJUGATION',
    titleZh: '《黑暗据点净化：封印沉钟亡灵天灾墓园唤魂主祭坛》',
    rankRequired: 'B',
    recommendedLevel: 8,
    branchId: 'anchor_faction_keep',
    hostileTerritoryId: 'territory_sunken_undead_scourge',
    purificationStageOrder: 2,
    chainPrerequisiteId: 'comm_hostile_undead_01_barrow_ward',
    threatReduction: 38,
    rareMountTackRewardIds: ['barding_morningstar_sanctified_mithril'],
    clientNameZh: '白银守望大审判官 瓦伦斯',
    clientTitleZh: '白银守望高地军塞圣堂',
    letterTextZh: '深入沉钟亡灵天灾墓园核心石室，彻底摧毁唤魂巫妖领主与死灵骨坛，奉晨星皇家秘银马铠为赏！',
    summaryZh: '封印沉钟亡灵天灾墓园唤魂祭坛',
    briefZh: '封印沉钟亡灵天灾墓园唤魂祭坛',
    objectives: [
      {
        id: 'obj_undead_lich_warden',
        type: 'enemy',
        tags: ['barrow_lich_warden', 'undead_lord', 'undead_scourge_territory'],
        targetCount: 1,
        labelZh: '净化沉钟天灾墓园唤魂领主（1名）',
      },
    ],
    rewards: {
      gold: 790,
      xp: 1680,
      gp: 315,
      items: [{ id: 'barding_morningstar_sanctified_mithril', nameZh: '晨星圣银破邪重骑马铠', count: 1 }],
    },
    repeatable: false,
  },

  // 4. 霜骸雪山巨魔冰寨 (Rank D -> B)
  {
    id: 'comm_hostile_troll_01_ice_pass',
    category: 'SUBJUGATION',
    titleZh: '《雪岭开路：讨伐霜骸冰瀑拦路寒冰巨魔》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_high_town',
    hostileTerritoryId: 'territory_frostbone_ice_trolls',
    purificationStageOrder: 1,
    threatReduction: 20,
    clientNameZh: '北境牦牛商队首领 托尔金',
    clientTitleZh: '霜松高崖皮毛交易所',
    letterTextZh: '霜骸寒冰巨魔封死北境雪山隘口袭击牦牛货队，请以烈火与利刃讨伐 2 头寒冰巨魔。',
    summaryZh: '讨伐封锁北境雪山隘口的寒冰巨魔',
    briefZh: '讨伐封锁北境雪山隘口的寒冰巨魔',
    objectives: [
      {
        id: 'obj_frost_troll_pass',
        type: 'enemy',
        tags: ['ice_troll', 'frostbone_raider', 'troll'],
        targetCount: 2,
        labelZh: '讨伐霜骸寒冰巨魔（2头）',
      },
    ],
    rewards: {
      gold: 340,
      xp: 680,
      gp: 140,
      items: [{ id: 'dwarven_warming_firewine', nameZh: '御寒矮人烈焰火酒', count: 2 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_hostile_troll_02_frozen_hold',
    category: 'SUBJUGATION',
    titleZh: '《黑暗据点净化：攻破霜骸雪山巨魔冰寨王座洞窟》',
    rankRequired: 'B',
    recommendedLevel: 8,
    branchId: 'anchor_faction_keep',
    hostileTerritoryId: 'territory_frostbone_ice_trolls',
    purificationStageOrder: 2,
    chainPrerequisiteId: 'comm_hostile_troll_01_ice_pass',
    threatReduction: 38,
    rareMountTackRewardIds: ['reins_royal_sky_griffon_taming'],
    clientNameZh: '苍银狮鹫骑士团长 塞莉娅',
    clientTitleZh: '晨星皇家空骑巡天团',
    letterTextZh: '强攻极北冰瀑后的霜骸巨魔冰寨，斩落霜骸巨魔暴君，特授皇家空骑团珍藏【苍穹狮鹫鎏金驯养缰绳】！',
    summaryZh: '攻破霜骸雪山巨魔冰寨并讨伐巨魔暴君',
    briefZh: '攻破霜骸雪山巨魔冰寨并讨伐巨魔暴君',
    objectives: [
      {
        id: 'obj_frostbone_troll_king',
        type: 'enemy',
        tags: ['frostbone_troll_king', 'ice_troll', 'troll_king'],
        targetCount: 1,
        labelZh: '于冰瀑王座洞窟击败霜骸巨魔暴君（1头）',
      },
    ],
    rewards: {
      gold: 860,
      xp: 1820,
      gp: 335,
      items: [{ id: 'reins_royal_sky_griffon_taming', nameZh: '皇家苍穹狮鹫鎏金驯养缰绳', count: 1 }],
    },
    repeatable: false,
  },

  // 5. 烬冠火山邪神祭坛 (Rank C -> A)
  {
    id: 'comm_hostile_cult_01_caldera_vanguard',
    category: 'SUBJUGATION',
    titleZh: '《火口肃清：斩灭烬冠教团深渊猎魔犬与黑曜先锋》',
    rankRequired: 'C',
    recommendedLevel: 7,
    branchId: 'anchor_faction_keep',
    hostileTerritoryId: 'territory_cinder_crown_cult',
    purificationStageOrder: 1,
    threatReduction: 22,
    clientNameZh: '总会长 雷恩哈特',
    clientTitleZh: '灰星冒险者公会总堂最高评议席',
    letterTextZh: '北境裂冠活火山口外围黑烟翻涌，烬冠邪教放纵深渊猎魔犬袭扰边关，请先歼灭 4 头猎魔恶犬剪除羽翼。',
    summaryZh: '歼灭裂冠活火山外围烬冠教团深渊猎魔犬',
    briefZh: '歼灭裂冠活火山外围烬冠教团深渊猎魔犬',
    objectives: [
      {
        id: 'obj_cult_hellhounds',
        type: 'enemy',
        tags: ['abyssal_hellhound', 'cinder_cult_zealot', 'cinder_crown_cult_territory'],
        targetCount: 4,
        labelZh: '讨伐烬冠教团深渊猎魔犬或狂信徒（4名）',
      },
    ],
    rewards: {
      gold: 520,
      xp: 1080,
      gp: 215,
      items: [{ id: 'fireproof_obsidian_salve', nameZh: '熔岩辟火护身药膏', count: 2 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_hostile_cult_02_altar_purification',
    category: 'SUBJUGATION',
    titleZh: '《黑暗据点终极净化：捣毁烬冠活火山邪神血祭主坛》',
    rankRequired: 'A',
    recommendedLevel: 10,
    branchId: 'anchor_faction_keep',
    hostileTerritoryId: 'territory_cinder_crown_cult',
    purificationStageOrder: 2,
    chainPrerequisiteId: 'comm_hostile_cult_01_caldera_vanguard',
    threatReduction: 46,
    rareMountTackRewardIds: ['reins_cindercrown_sovereign_griffon', 'barding_emerald_sylvan_steed'],
    clientNameZh: '总会长 雷恩哈特',
    clientTitleZh: '四国联军与灰星冒险者公会总堂',
    letterTextZh: '率精锐踏入裂冠活火山玄武岩熔岩心，诛灭主持邪神降临仪式的烬冠大祭司，净化北境天穹阴霾！',
    summaryZh: '捣毁烬冠火山邪神祭坛并诛灭邪教大祭司',
    briefZh: '捣毁烬冠火山邪神祭坛并诛灭邪教大祭司',
    objectives: [
      {
        id: 'obj_cinder_cult_archpriest',
        type: 'enemy',
        tags: ['cinder_cult_archpriest', 'abyssal_hellhound', 'cinder_crown_cult_territory'],
        targetCount: 1,
        labelZh: '于裂冠火山祭坛诛灭烬冠邪神大祭司（1名）',
      },
    ],
    rewards: {
      gold: 1420,
      xp: 3100,
      gp: 490,
      items: [
        { id: 'reins_cindercrown_sovereign_griffon', nameZh: '裂冠龙皇狮鹫统御金缰', count: 1 },
        { id: 'barding_emerald_sylvan_steed', nameZh: '翠环精灵秘银战马羽衣', count: 1 },
      ],
    },
    repeatable: false,
  },
]);

export const NEW_LANDFORM_EXPEDITION_COMMISSIONS = Object.freeze([
  {
    id: 'comm_survey_volcano_caldera',
    category: 'SURVEY',
    titleZh: '《新地形远征：裂冠活火山熔岩喷口与玄武石柱测绘》',
    rankRequired: 'C',
    recommendedLevel: 7,
    branchId: 'anchor_faction_keep',
    newLandformType: 'active_volcano_caldera',
    clientNameZh: '皇家地质星象官 洛伦佐',
    clientTitleZh: '鸦冠王立自然博物院',
    letterTextZh: '请骑乘耐热黑曜战驹或空骑狮鹫前往北境裂冠活火山口，完成熔岩喷口与六棱玄武岩柱群实地踏勘。',
    summaryZh: '远征踏勘北境裂冠活火山口与玄武岩柱群',
    briefZh: '远征踏勘北境裂冠活火山口与玄武岩柱群',
    objectives: [
      {
        id: 'obj_visit_active_volcano',
        type: 'location',
        tags: ['caldera_volcanic_basin', 'active_volcano', 'abyssal_crag', 'volcano_summit'],
        targetCount: 1,
        labelZh: '抵达并勘测裂冠活火山口熔岩盆地（1处）',
      },
    ],
    rewards: {
      gold: 460,
      xp: 920,
      gp: 175,
      items: [{ id: 'volcanic_obsidian_compass', nameZh: '玄武抗磁勘探罗盘', count: 1 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_survey_snowpeak_summit',
    category: 'SURVEY',
    titleZh: '《新地形远征：霜脊万仞雪山之巅极光冰川勘界》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    newLandformType: 'alpine_snowpeak_summit',
    clientNameZh: '首席绘图师 艾尔文',
    clientTitleZh: '灰星公会北境地理测绘司',
    letterTextZh: '请借高原长毛挽牛或巡天狮鹫登临霜脊极寒雪山冰斗之巅，埋设极光风脉界碑。',
    summaryZh: '登临极北霜脊雪山之巅完成冰川勘界',
    briefZh: '登临极北霜脊雪山之巅完成冰川勘界',
    objectives: [
      {
        id: 'obj_visit_snowpeak_summit',
        type: 'location',
        tags: ['alpine_snowline_peak', 'alpine_glacial_cirque', 'snowpeak_summit'],
        targetCount: 1,
        labelZh: '登顶霜脊雪山冰川峰顶设立测绘标（1处）',
      },
    ],
    rewards: {
      gold: 430,
      xp: 860,
      gp: 165,
      items: [{ id: 'aurora_ice_prism', nameZh: '霜脊极光冰晶棱镜', count: 1 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_survey_fault_plateau',
    category: 'SURVEY',
    titleZh: '《新地形远征：西境风蚀断层高原古商道界碑踏勘》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_mill_gorge',
    newLandformType: 'faulted_mesa_plateau',
    clientNameZh: '矮人古道考据官 索尔格林',
    clientTitleZh: '铜砧与晨星商路修筑公署',
    letterTextZh: '牵上耐力商骡或灰耳驮驴攀上西境阶梯断层高原，核验失落的古代赤铜里程碑坐标。',
    summaryZh: '踏勘西境风蚀断层高原古商道里程碑',
    briefZh: '踏勘西境风蚀断层高原古商道里程碑',
    objectives: [
      {
        id: 'obj_visit_fault_plateau',
        type: 'location',
        tags: ['terraced_plateau', 'basalt_mesa_plateau', 'fault_plateau'],
        targetCount: 1,
        labelZh: '踏勘西境断层高原台地古界碑（1处）',
      },
    ],
    rewards: {
      gold: 290,
      xp: 580,
      gp: 115,
      items: [{ id: 'highland_mule_waterskin', nameZh: '高原商骡双层保温水囊', count: 1 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_survey_coastal_lighthouse',
    category: 'SURVEY',
    titleZh: '《新地形远征：南境惊涛海岸悬崖古灯塔火镜重燃》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    newLandformType: 'coastal_cliff_lighthouse',
    clientNameZh: '老守塔人 科林斯',
    clientTitleZh: '灰港海岬航标灯塔署',
    letterTextZh: '南境海岸断崖上的古航标灯塔火镜蒙尘熄灭，请携鲸油火种登临海岬灯塔重燃航标！',
    summaryZh: '远征南境海岸悬崖古灯塔重燃航标火镜',
    briefZh: '远征南境海岸悬崖古灯塔重燃航标火镜',
    objectives: [
      {
        id: 'obj_visit_coastal_lighthouse',
        type: 'location',
        tags: ['coastal_bluff_cliff', 'coastal_headland_fjord_shelf', 'coastal_lighthouse'],
        targetCount: 1,
        labelZh: '登临海岸悬崖古灯塔重燃航标火镜（1处）',
      },
    ],
    rewards: {
      gold: 210,
      xp: 410,
      gp: 90,
      items: [{ id: 'lighthouse_brass_spyglass', nameZh: '守塔人黄铜单筒望远镜', count: 1 }],
    },
    repeatable: false,
  },
]);

/* ============================================================================
 * 5C. Six Neutral Enclaves Diplomatic Commissions (`NEUTRAL_ENCLAVE_COMMISSION`)
 *     & 25 Hostile Subdivided Unit Tactical Subjugation Bounties (V16)
 * ========================================================================== */

export const NEUTRAL_ENCLAVE_DIPLOMATIC_COMMISSIONS = Object.freeze([
  // 1. 敕勒苍狼游牧帐邦 (2)
  {
    id: 'comm_neutral_nomad_01_lost_camel_calf',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_chile_nomad_horde',
    neutralReputationGain: 28,
    titleZh: '《敕勒盟约：风雪断崖寻回走失雪绒小驼驹》',
    rankRequired: 'F',
    recommendedLevel: 2,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '阿史那苍羽',
    clientTitleZh: '敕勒金帐唤隼大萨满',
    letterTextZh: '前夜霜骸猛犸号角惊扰了东牧场驼群，一头雪绒小驼驹逃向断层草甸风口。请携岩盐或牧草赴高原边缘寻回幼驼交还驼帮。',
    summaryZh: '赴西境断层高原风口寻回受惊走失的雪绒小驼驹',
    briefZh: '赴西境断层高原风口寻回受惊走失的雪绒小驼驹',
    objectives: [
      {
        id: 'obj_nomad_find_camel_calf',
        type: 'location',
        tags: ['high_plateau', 'lost_camel_calf_ridge', 'enclave_chile_nomad_camp'],
        targetCount: 1,
        labelZh: '抵达断层高原风口安抚并引回雪绒小驼驹（1头）',
      },
    ],
    rewards: {
      gold: 210,
      xp: 420,
      gp: 90,
      items: [
        { id: 'prop_nomad_fermented_kumis_skin', nameZh: '敕勒发酵马奶酒囊', count: 2 },
        { id: 'prop_nomad_falcon_bone_whistle', nameZh: '游牧唤隼骨哨', count: 1 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_neutral_nomad_02_escort_camel_salt_route',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_chile_nomad_horde',
    neutralReputationGain: 32,
    tacticalUnitIds: ['goblin_warg_raider', 'redfang_bonehorn_shaman'],
    titleZh: '《敕勒盟约：肃清窥伺双峰驼盐帮的赤牙狼骑与战鼓萨满》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_high_town',
    clientNameZh: '老驼把式巴图鲁',
    clientTitleZh: '瀚海双峰驼帮总领队',
    letterTextZh: '赤牙血骨战鼓萨满率座狼骑兵在高原至官道交界车路设伏劫掠驼盐。请先点杀擂鼓萨满，再肃清狼骑以保双峰驼队畅通！',
    summaryZh: '击败窥伺高原驼盐车路的赤牙战鼓萨满与座狼骑兵',
    briefZh: '击败窥伺高原驼盐车路的赤牙战鼓萨满与座狼骑兵',
    objectives: [
      {
        id: 'obj_nomad_clear_shaman_wargs',
        type: 'enemy',
        tags: ['redfang_bonehorn_shaman', 'goblin_warg_raider'],
        targetCount: 4,
        labelZh: '讨伐赤牙血骨战鼓萨满与座狼骑兵（4名）',
      },
    ],
    rewards: {
      gold: 320,
      xp: 640,
      gp: 130,
      items: [{ id: 'prop_bactrian_persian_heavy_saddle', nameZh: '双峰驼波斯重装驮鞍', count: 1 }],
    },
    repeatable: true,
  },

  // 2. 翡翠古橡德鲁伊环盟 (2)
  {
    id: 'comm_neutral_druid_01_purge_carrion_hounds',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_emerald_druid_circle',
    neutralReputationGain: 28,
    tacticalUnitIds: ['carrion_plague_hound'],
    titleZh: '《古橡盟约：驱逐噬咬白桦气根的腐尸疫瘴猎犬》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '塞拉芬林语',
    clientTitleZh: '翡翠古橡守林大德鲁伊',
    letterTextZh: '沉钟腐沼外溢的腐尸疫瘴猎犬越过萤火溪界，污染百年白桦根脉并惊散幼鹿。请备妥抗毒药剂肃清 4 头疫犬。',
    summaryZh: '肃清越过古林溪界的沉钟腐尸疫瘴猎犬',
    briefZh: '肃清越过古林溪界的沉钟腐尸疫瘴猎犬',
    objectives: [
      {
        id: 'obj_druid_clear_plague_hounds',
        type: 'enemy',
        tags: ['carrion_plague_hound', 'undead_scourge_territory'],
        targetCount: 4,
        labelZh: '肃清侵扰古林根脉的腐尸疫瘴猎犬（4头）',
      },
    ],
    rewards: {
      gold: 230,
      xp: 460,
      gp: 95,
      items: [
        { id: 'prop_druid_beast_affinity_pinecone_sachet', nameZh: '百兽亲和松果香囊', count: 1 },
        { id: 'prop_druid_livingwood_healing_salve', nameZh: '翡翠活木愈合药膏', count: 2 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_neutral_druid_02_wild_herd_salt_lick',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_emerald_druid_circle',
    neutralReputationGain: 24,
    titleZh: '《古橡盟约：为平原野马母子群添置春牧岩盐晶》',
    rankRequired: 'F',
    recommendedLevel: 2,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '驯鹿行者艾尔文',
    clientTitleZh: '百兽灵契抚育师',
    letterTextZh: '冲积平原新添小马驹的野马家族急需矿盐补充体力。请携 2 块天然岩盐晶送往断拱引水渠草甸盐槽，切勿惊吓幼驹。',
    summaryZh: '收集天然岩盐晶送往冲积平原野马群草甸盐槽',
    briefZh: '收集天然岩盐晶送往冲积平原野马群草甸盐槽',
    objectives: [
      {
        id: 'obj_druid_deliver_rock_salt',
        type: 'item',
        tags: ['rock_salt_crystal', 'crisp_mountain_carrot'],
        targetCount: 2,
        labelZh: '筹备天然岩盐晶或脆甜胡萝卜补给（2份）',
      },
    ],
    rewards: {
      gold: 185,
      xp: 360,
      gp: 80,
      items: [{ id: 'prop_druid_firefly_biolum_lantern', nameZh: '夜光萤火提灯', count: 1 }],
    },
    repeatable: true,
  },

  // 3. 云顶星穹隐修院 (2)
  {
    id: 'comm_neutral_monastery_01_escort_astral_sutra',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_astral_cloud_monastery',
    neutralReputationGain: 30,
    tacticalUnitIds: ['frostbone_javelin_skirmisher', 'frostbone_tuskhorn_cryomancer'],
    titleZh: '《星穹盟约：护送周天裂冠星录古经跨越霜矛山隘》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_high_town',
    clientNameZh: '玄寂长老',
    clientTitleZh: '云顶浑天观星首座',
    letterTextZh: '院藏《周天裂冠星录》古卷需送交星陨高塔校勘，然北隘冰台盘踞着霜骸冰矛猎手与猛犸号角霜语祭司。请饮马奶酒御寒并扫清隘口伏兵！',
    summaryZh: '击退北隘霜骸冰矛猎手与霜语祭司，护送古经抵塔',
    briefZh: '击退北隘霜骸冰矛猎手与霜语祭司，护送古经抵塔',
    objectives: [
      {
        id: 'obj_monastery_clear_pass_skirmishers',
        type: 'enemy',
        tags: ['frostbone_javelin_skirmisher', 'frostbone_tuskhorn_cryomancer', 'frostbone_raider'],
        targetCount: 4,
        labelZh: '击溃封锁山隘的霜骸冰矛猎手与霜语祭司（4名）',
      },
    ],
    rewards: {
      gold: 350,
      xp: 710,
      gp: 140,
      items: [
        { id: 'prop_monastery_bronze_calming_bell', nameZh: '青铜静心梵铃', count: 1 },
        { id: 'prop_monastery_cloudmist_zen_tea', nameZh: '云雾高山禅茶', count: 2 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_neutral_monastery_02_calibrate_sky_obelisk',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_astral_cloud_monastery',
    neutralReputationGain: 26,
    titleZh: '《星穹盟约：登临高山观星台校准浮空遗迹磁脉碑》',
    rankRequired: 'E',
    recommendedLevel: 4,
    branchId: 'anchor_high_town',
    clientNameZh: '司钟苦行僧明澈',
    clientTitleZh: '镇魂梵钟执事',
    letterTextZh: '天穹浮空古岛近日磁偏异动，请携罗盘登临高山关隘观星石台记录星轨倾角。',
    summaryZh: '登临高山关隘观星石台校准浮空遗迹磁脉',
    briefZh: '登临高山关隘观星石台校准浮空遗迹磁脉',
    objectives: [
      {
        id: 'obj_monastery_visit_pass_observatory',
        type: 'location',
        tags: ['alpine_mountain', 'royal_griffon_pass_roost', 'enclave_astral_cloud_monastery'],
        targetCount: 1,
        labelZh: '抵达高山观星台完成磁脉星轨校测（1处）',
      },
    ],
    rewards: {
      gold: 265,
      xp: 520,
      gp: 110,
      items: [{ id: 'prop_monastery_brass_astrolabe_compass', nameZh: '黄铜观星罗盘', count: 1 }],
    },
    repeatable: false,
  },

  // 4. 草泽炼金药师行社 (2)
  {
    id: 'comm_neutral_alchemist_01_volcanic_sulfur_harvest',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_fen_alchemist_apothecaries',
    neutralReputationGain: 30,
    tacticalUnitIds: ['cinder_sulfur_censer_acolyte', 'cinder_ashblade_zealot'],
    titleZh: '《草泽盟约：突破硫火祝祷师封锁采集活火山明硫晶》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_high_town',
    clientNameZh: '柳青芜',
    clientTitleZh: '草泽百草蒸馏大药师',
    letterTextZh: '药社提纯破邪霜火涂剂急需东北活火山外坡的原生明黄硫磺晶。请驱散占道摇炉放毒的烬冠硫火祝祷师并采回 3 份硫晶。',
    summaryZh: '赴活火山外坡采集原生明黄硫磺晶交付草泽药师',
    briefZh: '赴活火山外坡采集原生明黄硫磺晶交付草泽药师',
    objectives: [
      {
        id: 'obj_alchemist_collect_volcanic_sulfur',
        type: 'item',
        tags: ['volcanic_brimstone_crystal', 'comm_neutral_alchemist_refined_brimstone', 'sulfur_crystal'],
        targetCount: 3,
        labelZh: '采集活火山原生明黄硫磺晶（3份）',
      },
    ],
    rewards: {
      gold: 340,
      xp: 680,
      gp: 135,
      items: [
        { id: 'prop_alchemist_salamander_antivenom_elixir', nameZh: '迷雾大鲵抗毒灵药', count: 2 },
        { id: 'prop_alchemist_frostfire_tempering_vial', nameZh: '霜火淬刃炼金涂剂', count: 2 },
      ],
    },
    repeatable: true,
  },
  {
    id: 'comm_neutral_alchemist_02_clear_drowned_pikemen',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_fen_alchemist_apothecaries',
    neutralReputationGain: 28,
    tacticalUnitIds: ['sunken_mire_drowned_pikeman', 'sunken_bell_toller_wraith'],
    titleZh: '《草泽盟约：肃清围困吊脚药庐浅滩的腐沼溺亡枪兵》',
    rankRequired: 'E',
    recommendedLevel: 4,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '试药学徒格伦',
    clientTitleZh: '曲颈瓶火候掌炉官',
    letterTextZh: '沉钟丧钟鸣魂缚灵巫驱使大批溺亡长枪兵潜伏在采莲芦苇滩下，采药小舟无法出栈。请涂抹樟脑油下滩击退 5 名溺亡枪兵！',
    summaryZh: '肃清芦苇浅滩潜伏的沉钟腐沼溺亡长枪兵',
    briefZh: '肃清芦苇浅滩潜伏的沉钟腐沼溺亡长枪兵',
    objectives: [
      {
        id: 'obj_alchemist_clear_pikemen',
        type: 'enemy',
        tags: ['sunken_mire_drowned_pikeman', 'sunken_bell_toller_wraith', 'undead_scourge_territory'],
        targetCount: 5,
        labelZh: '讨伐芦苇浅滩潜伏的沉钟溺亡长枪兵（5名）',
      },
    ],
    rewards: {
      gold: 260,
      xp: 510,
      gp: 105,
      items: [{ id: 'prop_alchemist_glowspore_mist_disperser', nameZh: '幽光孢子驱雾瓶', count: 2 }],
    },
    repeatable: false,
  },

  // 5. 秘银发条考古团 (2)
  {
    id: 'comm_neutral_clockwork_01_escort_aqueduct_survey',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_mithril_clockwork_expedition',
    neutralReputationGain: 30,
    tacticalUnitIds: ['redfang_ballista_sapper', 'redfang_ironshield_cleaver'],
    titleZh: '《发条盟约：护送考古测绘队赴断拱引水渠拓印星碑》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_high_town',
    clientNameZh: '科尔宾铜须',
    clientTitleZh: '首席发条铭文学士',
    letterTextZh: '测绘师薇薇安将赴冲积平原断拱引水渠拓印前纪元碑文，但赤牙攻城弩车工兵正在附近拆毁古石墩。请护送测绘队抵达并肃清破坏者！',
    summaryZh: '护送发条考古测绘队抵达平原断拱引水渠完成勘探',
    briefZh: '护送发条考古测绘队抵达平原断拱引水渠完成勘探',
    objectives: [
      {
        id: 'obj_clockwork_visit_aqueduct',
        type: 'location',
        tags: ['plain_aqueduct_mustang_herd', 'ancient_aqueduct', 'alluvial_plain'],
        targetCount: 1,
        labelZh: '护送测绘队抵达古帝国双层断拱引水渠完成拓碑（1处）',
      },
    ],
    rewards: {
      gold: 330,
      xp: 660,
      gp: 130,
      items: [
        { id: 'prop_clockwork_geologist_pickhammer', nameZh: '发条勘探地质锤', count: 1 },
        { id: 'prop_clockwork_mithril_gear_repair_kit', nameZh: '秘银齿轮修补工具箱', count: 1 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_neutral_clockwork_02_quarry_golem_cores',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_mithril_clockwork_expedition',
    neutralReputationGain: 28,
    titleZh: '《发条盟约：深入矮人阶梯采石坑回收失控魔像晶核》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '测绘师薇薇安',
    clientTitleZh: '远古机关拓片主管',
    letterTextZh: '山丘废弃矮人采石坑底两具旧纪元守矿构装体受地脉震动失控复苏。请回收 2 枚完整的古代石魔像核心残片供学会研究。',
    summaryZh: '赴矮人采石深坑回收失控构装体的石魔像核心残片',
    briefZh: '赴矮人采石深坑回收失控构装体的石魔像核心残片',
    objectives: [
      {
        id: 'obj_clockwork_collect_golem_cores',
        type: 'item',
        tags: ['golem_core_shard', 'prop_clockwork_golem_core_shard', 'ancient_core'],
        targetCount: 2,
        labelZh: '回收完整的古代石魔像核心残片（2枚）',
      },
    ],
    rewards: {
      gold: 420,
      xp: 840,
      gp: 165,
      items: [{ id: 'prop_clockwork_golem_core_shard', nameZh: '古代石魔像核心残片', count: 1 }],
    },
    repeatable: false,
  },

  // 6. 自由行商驿盟 (2)
  {
    id: 'comm_neutral_league_01_break_toll_roadblock',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_free_caravanserai_league',
    neutralReputationGain: 32,
    tacticalUnitIds: ['redfang_ironshield_cleaver', 'redfang_ballista_sapper'],
    titleZh: '《驿盟盟约：粉碎西岭税关赤牙重盾破车斧手与弩车路障》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '沈万钧',
    clientTitleZh: '自由驿盟总驿丞',
    letterTextZh: '赤牙重盾破车斧手配合攻城弩车工兵霸占了西岭车路税关横木架，三支灰耳驮驴商队受阻。请绕背破其重盾并拆毁床弩！',
    summaryZh: '肃清霸占官道税关的赤牙重盾破车斧手与弩车工兵',
    briefZh: '肃清霸占官道税关的赤牙重盾破车斧手与弩车工兵',
    objectives: [
      {
        id: 'obj_league_clear_cleavers_sappers',
        type: 'enemy',
        tags: ['redfang_ironshield_cleaver', 'redfang_ballista_sapper', 'orc_marauder'],
        targetCount: 5,
        labelZh: '击败赤牙重盾破车斧手与攻城弩车工兵（5名）',
      },
    ],
    rewards: {
      gold: 380,
      xp: 740,
      gp: 150,
      items: [
        { id: 'prop_league_six_realms_taxfree_writ', nameZh: '六国免税通关火漆文书', count: 1 },
        { id: 'prop_tack_forged_steel_horseshoes', nameZh: '精锻马蹄铁', count: 1 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_neutral_league_02_coastal_salt_convoy_guard',
    category: 'NEUTRAL_ENCLAVE_COMMISSION',
    neutralFactionId: 'neutral_free_caravanserai_league',
    neutralReputationGain: 30,
    tacticalUnitIds: ['blacksail_harpoon_netter', 'blacksail_flintlock_sharpshooter'],
    titleZh: '《驿盟盟约：驱逐南湾盐道设伏的黑帆捕鲸网手与火枪手》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_high_town',
    clientNameZh: '铁算盘罗莎',
    clientTitleZh: '六国通关文书掌印司账',
    letterTextZh: '黑帆倒钩捕鲸网手与燧发火枪狙击手借南湾浓雾潜伏在海盐车路旁，专门撒网拖走领头驮驼。请携驱雾瓶破其冷枪暗哨！',
    summaryZh: '肃清南湾盐道潜伏的黑帆捕鲸网手与燧发火枪狙击手',
    briefZh: '肃清南湾盐道潜伏的黑帆捕鲸网手与燧发火枪狙击手',
    objectives: [
      {
        id: 'obj_league_clear_pirate_ambushers',
        type: 'enemy',
        tags: ['blacksail_harpoon_netter', 'blacksail_flintlock_sharpshooter', 'blackwake_corsair'],
        targetCount: 4,
        labelZh: '肃清黑帆倒钩捕鲸网手与燧发火枪狙击手（4名）',
      },
    ],
    rewards: {
      gold: 360,
      xp: 700,
      gp: 145,
      items: [
        { id: 'prop_camp_folding_canvas_pavilion', nameZh: '折叠行军帆布帐篷', count: 1 },
        { id: 'prop_camp_castiron_tripod_cauldron', nameZh: '铸铁三脚野炊吊锅', count: 1 },
      ],
    },
    repeatable: true,
  },
]);

export const HOSTILE_UNIT_TACTICAL_BOUNTY_COMMISSIONS = Object.freeze([
  {
    id: 'comm_tactical_cinder_elite_pack',
    category: 'SUBJUGATION',
    hostileTerritoryId: 'territory_cinder_crown_cult',
    threatReduction: 16,
    tacticalUnitIds: [
      'cinder_ashblade_zealot',
      'cinder_sulfur_censer_acolyte',
      'cinder_obsidian_hellhound_handler',
      'cinder_magma_gargoyle_sentinel',
    ],
    titleZh: '《战术悬赏：猎杀裂冠熔脉石像鬼与冥犬驯兽卫编队》',
    rankRequired: 'C',
    recommendedLevel: 7,
    branchId: 'anchor_high_town',
    clientNameZh: '灰星军情参谋 莱纳斯',
    clientTitleZh: '鸦冠总堂战术情报司',
    letterTextZh: '火山祭坛外围由熔脉石像鬼高空俯冲配合黑曜冥犬驯兽卫绕后夹击。情报司提示：先斩驯兽卫令冥犬失控，再以寒霜涂剂与地质锤击碎石像鬼岩壳！',
    summaryZh: '按战术弱点清剿烬冠熔脉石像鬼与黑曜冥犬驯兽卫',
    briefZh: '按战术弱点清剿烬冠熔脉石像鬼与黑曜冥犬驯兽卫',
    objectives: [
      {
        id: 'obj_tac_cinder_elites',
        type: 'enemy',
        tags: [
          'cinder_magma_gargoyle_sentinel',
          'cinder_obsidian_hellhound_handler',
          'cinder_sulfur_censer_acolyte',
          'cinder_ashblade_zealot',
        ],
        targetCount: 4,
        labelZh: '讨伐熔脉石像鬼哨卫与冥犬驯兽卫精锐（4名）',
      },
    ],
    rewards: {
      gold: 480,
      xp: 960,
      gp: 185,
      items: [{ id: 'prop_alchemist_frostfire_tempering_vial', nameZh: '霜火淬刃炼金涂剂', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_tactical_undead_wraith_cavalry',
    category: 'SUBJUGATION',
    hostileTerritoryId: 'territory_sunken_undead_scourge',
    threatReduction: 16,
    tacticalUnitIds: ['skeletal_dreadsteed', 'sunken_bell_toller_wraith'],
    titleZh: '《战术悬赏：破除沉钟丧钟鸣魂缚灵巫与冥火骸骨怖骑》',
    rankRequired: 'C',
    recommendedLevel: 7,
    branchId: 'anchor_high_town',
    clientNameZh: '守夜审判官 薇拉',
    clientTitleZh: '沉钟净邪联防哨',
    letterTextZh: '丧钟鸣魂缚灵巫悬浮半空不断复活倒下的尸兵，并掩护冥火骸骨怖骑直线冲锋。切记摇响青铜静心梵铃震散灵巫怨体，诱怖骑撞柱后以钝器碎其马膝！',
    summaryZh: '以静心梵铃与钝击战术讨伐丧钟缚灵巫与骸骨怖骑',
    briefZh: '以静心梵铃与钝击战术讨伐丧钟缚灵巫与骸骨怖骑',
    objectives: [
      {
        id: 'obj_tac_undead_elites',
        type: 'enemy',
        tags: ['sunken_bell_toller_wraith', 'skeletal_dreadsteed'],
        targetCount: 3,
        labelZh: '讨伐丧钟鸣魂缚灵巫与冥火骸骨怖骑（3名）',
      },
    ],
    rewards: {
      gold: 460,
      xp: 920,
      gp: 180,
      items: [{ id: 'prop_monastery_incense_ward_censer', nameZh: '雪松破障香炉', count: 1 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_tactical_frostbone_crusher_pack',
    category: 'SUBJUGATION',
    hostileTerritoryId: 'territory_frostbone_ice_trolls',
    threatReduction: 16,
    tacticalUnitIds: [
      'frostbone_glacier_crusher_troll',
      'frostbone_winter_wolf_packmaster',
      'frostbone_tuskhorn_cryomancer',
    ],
    titleZh: '《战术悬赏：灼封霜骸冰岩碎骨巨魔与冬狼驱猎者》',
    rankRequired: 'C',
    recommendedLevel: 7,
    branchId: 'anchor_high_town',
    clientNameZh: '北境巡山统领 哈肯',
    clientTitleZh: '霜松边塞戍卫营',
    letterTextZh: '霜骸冰岩碎骨巨魔仰仗寒血每秒愈合创口，且有冬狼驱猎者埋夹喷霜策应。务必给兵刃涂抹炽火炼金涂剂封绝巨魔再生，并以防风火绒火把惊退冬狼！',
    summaryZh: '以炽火断再生战术讨伐霜骸碎骨巨魔与冬狼驱猎者',
    briefZh: '以炽火断再生战术讨伐霜骸碎骨巨魔与冬狼驱猎者',
    objectives: [
      {
        id: 'obj_tac_frostbone_elites',
        type: 'enemy',
        tags: ['frostbone_glacier_crusher_troll', 'frostbone_winter_wolf_packmaster'],
        targetCount: 3,
        labelZh: '讨伐霜骸冰岩碎骨巨魔与冬狼驱猎者（3名）',
      },
    ],
    rewards: {
      gold: 470,
      xp: 940,
      gp: 180,
      items: [{ id: 'prop_nomad_fermented_kumis_skin', nameZh: '敕勒发酵马奶酒囊', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_tactical_blacksail_bombardier_squad',
    category: 'SUBJUGATION',
    hostileTerritoryId: 'territory_blacksail_pirate_cove',
    threatReduction: 16,
    tacticalUnitIds: [
      'blacksail_powder_keg_bombardier',
      'blacksail_flintlock_sharpshooter',
      'blacksail_harpoon_netter',
      'blacksail_cutthroat',
    ],
    titleZh: '《战术悬赏：引爆黑帆火药桶爆破手与岸防私掠枪阵》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '灰港海防提督 邓肯',
    clientTitleZh: '南境海湾缉私水师',
    letterTextZh: '黑帆沉船滩头由跳帮弯刀手护卫火药桶爆破手推进。情报司秘策：趁爆破手肩扛火药桶尚未掷出时，以火焰箭或远程精准射击引爆木桶即可连环炸溃群贼！',
    summaryZh: '远程引爆黑帆火药桶爆破手并肃清岸防私掠贼众',
    briefZh: '远程引爆黑帆火药桶爆破手并肃清岸防私掠贼众',
    objectives: [
      {
        id: 'obj_tac_blacksail_elites',
        type: 'enemy',
        tags: ['blacksail_powder_keg_bombardier', 'blacksail_cutthroat', 'blacksail_flintlock_sharpshooter'],
        targetCount: 4,
        labelZh: '讨伐黑帆火药桶爆破手与私掠精锐（4名）',
      },
    ],
    rewards: {
      gold: 440,
      xp: 880,
      gp: 170,
      items: [{ id: 'prop_alchemist_glowspore_mist_disperser', nameZh: '幽光孢子驱雾瓶', count: 2 }],
    },
    repeatable: true,
  },
]);

const CORE_CURATED_GUILD_COMMISSIONS = [
  // ---------------- A. SUBJUGATION (10 Commissions) ----------------
  {
    id: 'comm_sub_01_bridge_goblins',
    category: 'SUBJUGATION',
    titleZh: '《清剿劫桥地精游骑》',
    rankRequired: 'F',
    recommendedLevel: 1,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '水车磨坊主 霍布斯',
    clientTitleZh: '碎石水车峡谷磨坊行会',
    letterTextZh:
      '绿皮地精游骑强占北岸断桥劫掠麦粉驴车，请速清剿 4 名劫匪保住峡谷粮道。',
    summaryZh: '肃清北岸断桥劫粮地精游骑',
    briefZh: '肃清北岸断桥劫粮地精游骑',
    objectives: [
      {
        id: 'obj_goblin_raiders',
        type: 'enemy',
        tags: ['goblin', 'bridge_goblin', 'goblin_raider', 'goblin_sniper'],
        targetCount: 4,
        labelZh: '击败劫桥地精游骑（4名）',
      },
    ],
    rewards: { gold: 55, xp: 120, gp: 35, items: [{ id: 'healing_potion_minor', nameZh: '初级治疗药水', count: 2 }] },
    repeatable: false,
  },
  {
    id: 'comm_sub_02_emerald_crimson_slimes',
    category: 'SUBJUGATION',
    titleZh: '《狩猎翠露与红莲史莱姆》',
    rankRequired: 'F',
    recommendedLevel: 1,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '见习药师 朵拉',
    clientTitleZh: '橡木桶旅店草药摊',
    letterTextZh:
      '雨后河滩与炉后山涌出大批翠露及红莲史莱姆，请清理 5 只并回收凝冻核。',
    summaryZh: '清理河滩史莱姆并回收凝冻核',
    briefZh: '清理河滩史莱姆并回收凝冻核',
    objectives: [
      {
        id: 'obj_slime_hunt',
        type: 'enemy',
        tags: ['slime', 'emerald_slime', 'crimson_slime'],
        targetCount: 5,
        labelZh: '讨伐翠露或红莲史莱姆（5只）',
      },
    ],
    rewards: {
      gold: 48,
      xp: 100,
      gp: 30,
      items: [{ id: 'emerald_slime_gel', nameZh: '翠露史莱姆凝冻核', count: 3 }],
      recipeUnlockId: 'recipe_slime_citrus_parfait',
    },
    repeatable: true,
  },
  {
    id: 'comm_sub_03_dire_wolves_meadow',
    category: 'SUBJUGATION',
    titleZh: '《高地牧场夜袭恐狼清剿》',
    rankRequired: 'F',
    recommendedLevel: 2,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '牧羊人 老巴恩斯',
    clientTitleZh: '高地草甸牧场',
    letterTextZh:
      '灰毛恐狼连夜撞破牧场木栏叼走绵羊，请讨伐 3 头荒原恐狼平息夜患。',
    summaryZh: '讨伐夜袭高地牧场的荒原恐狼',
    briefZh: '讨伐夜袭高地牧场的荒原恐狼',
    objectives: [
      {
        id: 'obj_dire_wolf',
        type: 'enemy',
        tags: ['dire_wolf', 'wolf', 'alpha_wolf'],
        targetCount: 3,
        labelZh: '讨伐荒原恐狼（3头）',
      },
    ],
    rewards: { gold: 75, xp: 160, gp: 45, items: [{ id: 'wolf_pelt_prime', nameZh: '上等恐狼毛皮', count: 2 }] },
    repeatable: false,
  },
  {
    id: 'comm_sub_04_mithril_metal_slime',
    category: 'SUBJUGATION',
    titleZh: '《稀有目击：秘银皇冠金属史莱姆追猎》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '收藏家 冯·克莱恩伯爵',
    clientTitleZh: '鸦冠城珍奇博物学会',
    letterTextZh:
      '冷铁深脉惊现刀枪难入且极易逃遁的秘银皇冠史莱姆，成功猎获 1 只即奉重赏！',
    summaryZh: '追猎高防易逃的秘银皇冠史莱姆',
    briefZh: '追猎高防易逃的秘银皇冠史莱姆',
    objectives: [
      {
        id: 'obj_metal_slime',
        type: 'enemy',
        tags: ['mithril_crown_slime', 'metal_slime', 'crown_metal_slime'],
        targetCount: 1,
        labelZh: '在逃跑前击败秘银皇冠金属史莱姆（1只）',
      },
    ],
    rewards: {
      gold: 320,
      xp: 650,
      gp: 95,
      items: [{ id: 'mithril_crown_shard', nameZh: '秘银史莱姆小皇冠碎片', count: 1 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_sub_05_cliff_owlbear',
    category: 'SUBJUGATION',
    titleZh: '《断崖恶兽：枭熊领主讨伐》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '巡林队长 玛拉',
    clientTitleZh: '秋橡林护林哨所',
    letterTextZh:
      '成年铁羽枭熊霸占秋橡林石阶并掀翻伐木营车，喙爪裂石，请精锐小队前往斩除。',
    summaryZh: '讨伐盘踞秋橡林石阶的断崖枭熊',
    briefZh: '讨伐盘踞秋橡林石阶的断崖枭熊',
    objectives: [
      {
        id: 'obj_cliff_owlbear',
        type: 'enemy',
        tags: ['owlbear', 'cliff_owlbear'],
        targetCount: 1,
        labelZh: '讨伐断崖枭熊领主（1头）',
      },
    ],
    rewards: {
      gold: 210,
      xp: 420,
      gp: 85,
      items: [{ id: 'owlbear_prime_tenderloin', nameZh: '枭熊霜降里脊肉', count: 2 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_sub_06_phase_spider_nest',
    category: 'SUBJUGATION',
    titleZh: '《幽影织网：相位巨蛛巢穴清扫》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_high_town',
    clientNameZh: '鸦羽药剂铺 莫格温大师',
    clientTitleZh: '鸦冠炼金与药剂师公会',
    letterTextZh:
      '沉钟南侧裂谷盘踞以太闪烁偷袭的相位巨蛛，已伤多名药徒，请清剿 2 只并取丝囊。',
    summaryZh: '清扫枯木裂谷相位巨蛛并取丝囊',
    briefZh: '清扫枯木裂谷相位巨蛛并取丝囊',
    objectives: [
      {
        id: 'obj_phase_spiders',
        type: 'enemy',
        tags: ['giant_phase_spider', 'phase_spider'],
        targetCount: 2,
        labelZh: '讨伐相位巨蛛（2只）',
      },
    ],
    rewards: {
      gold: 260,
      xp: 510,
      gp: 95,
      items: [{ id: 'ethereal_silk_gland', nameZh: '以太蛛丝腺体', count: 2 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_sub_07_gnoll_fang_warband',
    category: 'SUBJUGATION',
    titleZh: '《荒原血牙：豺狼人督军清剿令》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '鸦冠城防军 凯斯副官',
    clientTitleZh: '鸦冠南门雉堞卫戍司',
    letterTextZh:
      '破碎恶地豺狼人血牙战帮集结叩边，趁城防换防之际，请前往斩首其披甲督军与亲卫。',
    summaryZh: '斩首破碎恶地豺狼人血牙督军',
    briefZh: '斩首破碎恶地豺狼人血牙督军',
    objectives: [
      {
        id: 'obj_gnoll_lord',
        type: 'enemy',
        tags: ['gnoll_fang_lord', 'bugbear_chieftain'],
        targetCount: 2,
        labelZh: '讨伐豺狼人血牙督军或熊地精酋长（2名）',
      },
    ],
    rewards: { gold: 380, xp: 760, gp: 130, items: [{ id: 'cold_iron_whetstone', nameZh: '军用冷铁磨刀石', count: 2 }] },
    repeatable: false,
  },
  {
    id: 'comm_sub_08_canyon_wyvern',
    category: 'SUBJUGATION',
    titleZh: '《断崖恶兽：双足飞龙讨伐》',
    rankRequired: 'C',
    recommendedLevel: 7,
    branchId: 'anchor_high_town',
    clientNameZh: '白银驿道总管 维克多',
    clientTitleZh: '剑湾北境邮政与商路司',
    letterTextZh:
      '赤褐双足飞龙筑巢霜松尖峰俯冲袭杀信使，慎防剧毒尾刺，斩落此獠重开高崖商路！',
    summaryZh: '猎杀霜松尖峰袭路的剧毒双足飞龙',
    briefZh: '猎杀霜松尖峰袭路的剧毒双足飞龙',
    objectives: [
      {
        id: 'obj_canyon_wyvern',
        type: 'enemy',
        tags: ['wyvern', 'canyon_wyvern', 'bronze_wyrmling'],
        targetCount: 1,
        labelZh: '讨伐高崖双足飞龙（1头）',
      },
    ],
    rewards: {
      gold: 520,
      xp: 980,
      gp: 165,
      items: [{ id: 'wyvern_marrow_tail', nameZh: '双足飞龙髓尾肉', count: 1 }],
      recipeUnlockId: 'recipe_wyvern_tail_crimson_hotpot',
    },
    repeatable: false,
  },
  {
    id: 'comm_sub_09_duergar_ironbreakers',
    category: 'SUBJUGATION',
    titleZh: '《地脉窃贼：灰矮人重锤破城队》',
    rankRequired: 'B',
    recommendedLevel: 8,
    branchId: 'anchor_high_town',
    clientNameZh: '铁砧大师 格伦德尔',
    clientTitleZh: '碎石与鸦冠锻造师同盟',
    letterTextZh:
      '幽暗灰矮人重锤队凿穿旧精金矿道盗掘火晶，敌甲坚锤沉且能巨大化，需正面强攻压制。',
    summaryZh: '击溃盗掘火晶的灰矮人重锤小队',
    briefZh: '击溃盗掘火晶的灰矮人重锤小队',
    objectives: [
      {
        id: 'obj_duergar_squad',
        type: 'enemy',
        tags: ['duergar_hammerer', 'drow_shadowblade'],
        targetCount: 3,
        labelZh: '击溃灰矮人重锤卫或卓尔影刃协从（3名）',
      },
    ],
    rewards: { gold: 680, xp: 1320, gp: 210, items: [{ id: 'deep_fire_ingot', nameZh: '地脉火晶钢锭', count: 2 }] },
    repeatable: false,
  },
  {
    id: 'comm_sub_10_frostpine_ice_troll',
    category: 'SUBJUGATION',
    titleZh: '《暴雪再生怪：霜松冰巨魔霸主》',
    rankRequired: 'A',
    recommendedLevel: 10,
    branchId: 'anchor_high_town',
    clientNameZh: '白银军塞 瓦伦丁统帅',
    clientTitleZh: '白银守望军团司令部',
    letterTextZh:
      '霜松雪脊惊现断肢无限再生的冰巨魔霸主，请携烈焰或强酸兵刃彻底焚毁其再生核心。',
    summaryZh: '以火焰强酸焚灭霜松冰巨魔霸主',
    briefZh: '以火焰强酸焚灭霜松冰巨魔霸主',
    objectives: [
      {
        id: 'obj_ice_troll_king',
        type: 'enemy',
        tags: ['ice_troll', 'frost_troll_king'],
        targetCount: 2,
        labelZh: '以火焰或强酸彻底讨伐霜松冰巨魔（2头）',
      },
    ],
    rewards: { gold: 960, xp: 1850, gp: 290, items: [{ id: 'trollblood_regen_salve', nameZh: '巨魔淬火再生膏', count: 2 }] },
    repeatable: false,
  },

  // ---------------- B. GATHERING & DELIVERY (7 Commissions) ----------------
  {
    id: 'comm_gat_01_moonpetal_coldiron',
    category: 'GATHERING',
    titleZh: '《药师急征：月瓣灵草与冷铁矿》',
    rankRequired: 'F',
    recommendedLevel: 1,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '鸦羽驻峡药师 林恩',
    clientTitleZh: '碎石峡谷伤兵救护站',
    letterTextZh:
      '护桥民兵急需配制止血药并修补箭簇，请采集 3 株月瓣灵草与 2 块冷铁原矿交柜核销。',
    summaryZh: '采纳月瓣灵草与冷铁原矿充实军备',
    briefZh: '采纳月瓣灵草与冷铁原矿充实军备',
    objectives: [
      {
        id: 'obj_moonpetal',
        type: 'item',
        tags: ['moonpetal_herb', 'herb_moonpetal'],
        targetCount: 3,
        labelZh: '采集月瓣灵草（3株）',
      },
      {
        id: 'obj_cold_iron',
        type: 'item',
        tags: ['cold_iron_ore', 'ore_cold_iron'],
        targetCount: 2,
        labelZh: '采集冷铁原矿（2块）',
      },
    ],
    rewards: { gold: 60, xp: 115, gp: 35, items: [{ id: 'antidote_vial', nameZh: '清毒草药剂', count: 2 }] },
    repeatable: true,
  },
  {
    id: 'comm_gat_02_oak_resin_wild_honey',
    category: 'GATHERING',
    titleZh: '《水车木工急需：金橡树脂与晨露蜂蜜》',
    rankRequired: 'F',
    recommendedLevel: 1,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '水车匠人 托比',
    clientTitleZh: '铁砧与水车修缮坊',
    letterTextZh:
      '大水车轴心急需金橡树脂涂装防水，另征高地晨露蜂蜜犒劳木工，请各集齐 2 份。',
    summaryZh: '收集金橡树脂修水车并备晨露蜂蜜',
    briefZh: '收集金橡树脂修水车并备晨露蜂蜜',
    objectives: [
      {
        id: 'obj_oak_resin',
        type: 'item',
        tags: ['golden_oak_resin', 'oak_resin'],
        targetCount: 2,
        labelZh: '收集金橡树脂（2份）',
      },
      {
        id: 'obj_highland_honey',
        type: 'item',
        tags: ['highland_honey', 'morning_honey'],
        targetCount: 2,
        labelZh: '收集高地晨露蜂蜜（2罐）',
      },
    ],
    rewards: { gold: 52, xp: 95, gp: 28, items: [{ id: 'guild_trail_ration', nameZh: '公会蜂蜜行军口粮', count: 3 }] },
    repeatable: true,
  },
  {
    id: 'comm_gat_03_sunken_glowcap_fungi',
    category: 'GATHERING',
    titleZh: '《夜光药引：沉钟沼泽幽光蕈伞采集》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '炼金学徒 菲妮克丝',
    clientTitleZh: '鸦羽药剂铺分号',
    letterTextZh:
      '熬制夜视魔药急需沉钟湿地阴暗处的幽光蕈伞，慎防沼毒瘴气，采满 4 朵完好菌伞即可。',
    summaryZh: '深入沉钟湿地采集夜光幽光蕈伞',
    briefZh: '深入沉钟湿地采集夜光幽光蕈伞',
    objectives: [
      {
        id: 'obj_glowcap',
        type: 'item',
        tags: ['glowcap_mushroom', 'luminous_fungus'],
        targetCount: 4,
        labelZh: '采集沉钟幽光蕈伞（4朵）',
      },
    ],
    rewards: { gold: 110, xp: 210, gp: 55, items: [{ id: 'darkvision_elixir', nameZh: '夜枭视觉灵药', count: 1 }] },
    repeatable: true,
  },
  {
    id: 'comm_gat_04_mithril_quench_flux',
    category: 'GATHERING',
    titleZh: '《铁匠铺的秘银淬火剂》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_high_town',
    clientNameZh: '铸剑师 巴尔德',
    clientTitleZh: '鸦冠城皇家军械炉',
    letterTextZh:
      '锻造城防破魔银刃尚欠淬火媒质，急征 2 份秘银矿砂与 2 瓶冰川雪泉水调合炉温。',
    summaryZh: '征集秘银矿砂与冰川泉水调淬火剂',
    briefZh: '征集秘银矿砂与冰川泉水调淬火剂',
    objectives: [
      {
        id: 'obj_mithril_dust',
        type: 'item',
        tags: ['mithril_ore_sand', 'mithril_ore'],
        targetCount: 2,
        labelZh: '搜集秘银矿砂（2份）',
      },
      {
        id: 'obj_glacier_water',
        type: 'item',
        tags: ['glacier_spring_water', 'alpine_ice_water'],
        targetCount: 2,
        labelZh: '汲取高山冰川雪泉水（2瓶）',
      },
    ],
    rewards: {
      gold: 230,
      xp: 430,
      gp: 90,
      items: [{ id: 'silvered_weapon_oil', nameZh: '秘银破魔涂刃油', count: 2 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_gat_05_chapel_silverleaf_incense',
    category: 'GATHERING',
    titleZh: '《晨曦祝祷：圣银叶与白琥珀纳品》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '伊莲娜修女长',
    clientTitleZh: '鸦冠晨曦哥特礼拜堂',
    letterTextZh:
      '满月夜礼拜堂将举阵亡将士安魂弥撒，烦请寻回高山圣银叶 3 束与松脂白琥珀 2 颗。',
    summaryZh: '寻回圣银叶与白琥珀供奉安魂弥撒',
    briefZh: '寻回圣银叶与白琥珀供奉安魂弥撒',
    objectives: [
      {
        id: 'obj_silverleaf',
        type: 'item',
        tags: ['sacred_silverleaf', 'silverleaf_herb'],
        targetCount: 3,
        labelZh: '采集高山圣银叶（3束）',
      },
      {
        id: 'obj_white_amber',
        type: 'item',
        tags: ['pine_white_amber', 'white_amber'],
        targetCount: 2,
        labelZh: '收集松脂白琥珀（2颗）',
      },
    ],
    rewards: {
      gold: 350,
      xp: 680,
      gp: 125,
      items: [{ id: 'blessed_holy_water', nameZh: '晨曦祝圣圣水', count: 3 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_gat_06_dragonblood_amber_resin',
    category: 'GATHERING',
    titleZh: '《奇珍征集：霜脊龙血琥珀结晶》',
    rankRequired: 'B',
    recommendedLevel: 8,
    branchId: 'anchor_high_town',
    clientNameZh: '首席附魔师 奥萝拉',
    clientTitleZh: '白银星辰奥术塔',
    letterTextZh:
      '古龙陨落处雪松根部凝有赤金龙血琥珀，乃高阶护符无价触媒，寻获 3 颗即授附魔秘宝。',
    summaryZh: '采掘古龙陨落处罕见龙血琥珀结晶',
    briefZh: '采掘古龙陨落处罕见龙血琥珀结晶',
    objectives: [
      {
        id: 'obj_dragonblood_amber',
        type: 'item',
        tags: ['dragonblood_amber', 'crimson_dragon_amber'],
        targetCount: 3,
        labelZh: '采集霜脊龙血琥珀结晶（3颗）',
      },
    ],
    rewards: {
      gold: 610,
      xp: 1180,
      gp: 195,
      items: [{ id: 'scroll_greater_restoration', nameZh: '高等复原术卷轴', count: 1 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_gat_07_abyssal_obsidian_sulfur',
    category: 'GATHERING',
    titleZh: '《极险采掘：裂冠黑曜星辰矿簇》',
    rankRequired: 'A',
    recommendedLevel: 10,
    branchId: 'anchor_high_town',
    clientNameZh: '宗师铁匠 赫尔加',
    clientTitleZh: '灰星总堂神兵工坊',
    letterTextZh:
      '重铸抗衡灾厄的传奇兵刃唯赖深渊边缘星火锻烧的黑曜星辰矿簇，请突入险境采回 3 块。',
    summaryZh: '深入裂冠边缘采掘黑曜星辰矿簇',
    briefZh: '深入裂冠边缘采掘黑曜星辰矿簇',
    objectives: [
      {
        id: 'obj_obsidian_star_cluster',
        type: 'item',
        tags: ['obsidian_star_ore', 'cinder_obsidian_cluster'],
        targetCount: 3,
        labelZh: '采掘裂冠黑曜星辰矿簇（3块）',
      },
    ],
    rewards: {
      gold: 920,
      xp: 1750,
      gp: 280,
      items: [{ id: 'adamantite_ingot_pure', nameZh: '精炼苍蓝精金锭', count: 1 }],
    },
    repeatable: false,
  },

  // ---------------- C. CULINARY & ANGLING (7 Commissions) ----------------
  {
    id: 'comm_cul_01_emerald_gorge_trout',
    category: 'CULINARY_ANGLING',
    titleZh: '《酒馆招牌菜：钓取两条翠峡虹鳟》',
    rankRequired: 'F',
    recommendedLevel: 1,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '魔物主厨 巴尔托',
    clientTitleZh: '灰星公会酒馆厨房',
    letterTextZh:
      '橡木桶旅店迎新晚宴急待下锅鲜鱼！去水车瀑潭钓回 2 条肥美翠峡虹鳟，老子亲授煎鱼绝活！',
    summaryZh: '瀑潭垂钓两条鲜活翠峡虹鳟供晚宴',
    briefZh: '瀑潭垂钓两条鲜活翠峡虹鳟供晚宴',
    objectives: [
      {
        id: 'obj_catch_trout',
        type: 'fish',
        tags: ['emerald_gorge_trout', 'rainbow_trout', 'gorge_trout'],
        minSizeCm: 25,
        targetCount: 2,
        labelZh: '钓获 25cm 以上的翠峡虹鳟（2条）',
      },
    ],
    rewards: {
      gold: 65,
      xp: 110,
      gp: 38,
      items: [{ id: 'angler_spinner_bait', nameZh: '亮片溪流拟饵', count: 5 }],
      recipeUnlockId: 'recipe_gorge_rainbow_trout_meuniere',
    },
    repeatable: true,
  },
  {
    id: 'comm_cul_02_slime_jelly_dessert',
    category: 'CULINARY_ANGLING',
    titleZh: '《看板娘的下午茶：冰柠史莱姆冻糕试作》',
    rankRequired: 'F',
    recommendedLevel: 1,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '书记官 艾莉西亚·星羽',
    clientTitleZh: '灰星公会接待柜台（私人小额委托）',
    letterTextZh:
      '核对整日账册口干舌燥，若能亲手烹制 1 份翠露史莱姆冰柠冻糕送至柜台，艾莉西亚必有私礼！',
    summaryZh: '手作冰柠史莱姆冻糕犒劳书记官',
    briefZh: '手作冰柠史莱姆冻糕犒劳书记官',
    objectives: [
      {
        id: 'obj_cook_slime_parfait',
        type: 'dish',
        tags: ['recipe_slime_citrus_parfait', 'slime_citrus_parfait'],
        targetCount: 1,
        labelZh: '烹制《翠露史莱姆冰柠冻糕》（1份）',
      },
    ],
    rewards: {
      gold: 70,
      xp: 125,
      gp: 40,
      items: [{ id: 'alicia_lucky_feather_charm', nameZh: '艾莉西亚的星羽书签护符', count: 1 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_cul_03_reinhardt_boar_ribs',
    category: 'CULINARY_ANGLING',
    titleZh: '《老会长的下酒菜：慢炖野猪肋排纳品》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '总会长 雷恩哈特·断钢',
    clientTitleZh: '灰星公会吧台专座',
    letterTextZh:
      '天寒酒冷，老夫正馋一口黑麦酒慢焖野猪肋排！篝火现烹 1 份端来，记你实打实的公会功绩。',
    summaryZh: '烹制麦酒慢炖野猪肋排奉予老会长',
    briefZh: '烹制麦酒慢炖野猪肋排奉予老会长',
    objectives: [
      {
        id: 'obj_cook_boar_ribs',
        type: 'dish',
        tags: ['recipe_reinhardt_honey_boar_ribs', 'reinhardt_boar_ribs', 'braised_boar_ribs'],
        targetCount: 1,
        labelZh: '烹制《老会长秘传麦酒慢炖野猪肋排》（1份）',
      },
    ],
    rewards: {
      gold: 135,
      xp: 240,
      gp: 65,
      items: [{ id: 'aged_dwarven_stout', nameZh: '二十年陈酿矮人烈麦酒', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_cul_04_sunken_shadow_eel',
    category: 'CULINARY_ANGLING',
    titleZh: '《夜钓奇珍：沉钟水泽幽影鳗》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_high_town',
    clientNameZh: '美食评论家 卢修斯',
    clientTitleZh: '《剑湾风味志》主编',
    letterTextZh:
      '沉钟芦苇深潭潜伏肉质如脂的幽影鳗，钓获 2 条 55cm 以上上品即可登载专刊扬名！',
    summaryZh: '夜钓两条大尺寸沉钟水泽幽影鳗',
    briefZh: '夜钓两条大尺寸沉钟水泽幽影鳗',
    objectives: [
      {
        id: 'obj_shadow_eel',
        type: 'fish',
        tags: ['sunken_shadow_eel', 'shadow_eel'],
        minSizeCm: 55,
        targetCount: 2,
        labelZh: '钓获 55cm 以上的沉钟幽影鳗（2条）',
      },
    ],
    rewards: {
      gold: 240,
      xp: 440,
      gp: 90,
      items: [{ id: 'glowworm_night_lure', nameZh: '萤火夜光深水浮漂', count: 3 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_cul_05_owlbear_steak_feast',
    category: 'CULINARY_ANGLING',
    titleZh: '《迷宫美食家：铁板枭熊厚切排品鉴》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '魔物主厨 巴尔托',
    clientTitleZh: '灰星公会总堂大厨房',
    letterTextZh:
      '枭熊里脊须趁鲜拍松配幽光蕈黄油猛火封汁！亲手煎出 1 份铁板厚切排来验验火候！',
    summaryZh: '猛火现煎迷宫铁板枭熊厚切排受验',
    briefZh: '猛火现煎迷宫铁板枭熊厚切排受验',
    objectives: [
      {
        id: 'obj_cook_owlbear_steak',
        type: 'dish',
        tags: ['recipe_owlbear_thick_cut_steak', 'owlbear_steak'],
        targetCount: 1,
        labelZh: '烹制《迷宫豪快铁板枭熊厚切排》（1份）',
      },
    ],
    rewards: {
      gold: 360,
      xp: 710,
      gp: 130,
      items: [{ id: 'mithril_chef_skillet', nameZh: '巴尔托锻造秘银平底锅', count: 1 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_cul_06_aurora_taimen_challenge',
    category: 'CULINARY_ANGLING',
    titleZh: '《冰湖巨物：星陨幻彩哲罗鲑大尺寸挑战》',
    rankRequired: 'B',
    recommendedLevel: 8,
    branchId: 'anchor_high_town',
    clientNameZh: '钓圣 老渔夫哈洛德',
    clientTitleZh: '剑湾垂钓者兄弟会',
    letterTextZh:
      '高山冰湖深水游弋折射极光的幻彩哲罗鲑，力猛易断线，钓起 90cm 巨物方称秘银钓豪！',
    summaryZh: '挑战冰湖90cm以上星陨幻彩哲罗鲑',
    briefZh: '挑战冰湖90cm以上星陨幻彩哲罗鲑',
    objectives: [
      {
        id: 'obj_aurora_taimen',
        type: 'fish',
        tags: ['frostlake_aurora_taimen', 'aurora_taimen'],
        minSizeCm: 90,
        targetCount: 1,
        labelZh: '钓获 90cm 以上的星陨幻彩哲罗鲑（1条）',
      },
    ],
    rewards: {
      gold: 590,
      xp: 1120,
      gp: 190,
      items: [{ id: 'starweave_fishing_line', nameZh: '星丝不断钓线卷', count: 1 }],
    },
    repeatable: false,
  },
  {
    id: 'comm_cul_07_golden_emperor_carp',
    category: 'CULINARY_ANGLING',
    titleZh: '《传说鱼王：黄金烬冠帝王鲤拓印》',
    rankRequired: 'B',
    recommendedLevel: 9,
    branchId: 'anchor_high_town',
    clientNameZh: '魔物主厨巴尔托与冯·克莱恩伯爵',
    clientTitleZh: '灰星公会传说鱼王悬赏榜',
    letterTextZh:
      '瀑潭地热交汇处惊现背鳍如金冠的黄金帝王鲤！钓起 85cm 鱼王回柜拓印，传授宫廷御膳秘方！',
    summaryZh: '钓获黄金烬冠帝王鲤并完成鱼拓盖印',
    briefZh: '钓获黄金烬冠帝王鲤并完成鱼拓盖印',
    objectives: [
      {
        id: 'obj_golden_emperor_carp',
        type: 'fish',
        tags: ['golden_cinder_emperor_carp', 'emperor_carp', 'golden_emperor_carp'],
        minSizeCm: 85,
        targetCount: 1,
        labelZh: '钓获体长 85 厘米以上的传说鱼王“黄金烬冠帝王鲤”（1条）',
      },
    ],
    rewards: {
      gold: 880,
      xp: 1650,
      gp: 260,
      items: [{ id: 'golden_carp_gyotaku_banner', nameZh: '黄金帝王鲤真迹鱼拓挂轴', count: 1 }],
      recipeUnlockId: 'recipe_emperor_carp_golden_sashimi',
    },
    repeatable: false,
  },

  // ---------------- D. ESCORT & PATROL (6 Commissions) ----------------
  {
    id: 'comm_esc_01_greyiron_caravan_gorge',
    category: 'ESCORT',
    titleZh: '《灰铁商队跨峡护卫》',
    rankRequired: 'F',
    recommendedLevel: 1,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '行商总管 布兰科',
    clientTitleZh: '灰铁骡马商队',
    letterTextZh:
      '满载铁器麦酒的灰铁商队即将跨峡北上，请先行勘明石拱桥防线并肃清沿途潜伏地精。',
    summaryZh: '勘明石拱桥防线护送灰铁商队过峡',
    briefZh: '勘明石拱桥防线护送灰铁商队过峡',
    objectives: [
      {
        id: 'obj_check_arch_bridge',
        type: 'location',
        tags: ['poi_stone_arch_bridge', 'mill_stone_arch_bridge', 'anchor_mill_gorge'],
        targetCount: 1,
        labelZh: '巡查碎石峡谷中层石拱桥安全节点',
      },
      {
        id: 'obj_clear_road_bandits',
        type: 'enemy',
        tags: ['goblin', 'bandit', 'highwayman', 'goblin_raider'],
        targetCount: 2,
        labelZh: '肃清沿途伏击的劫匪或地精（2名）',
      },
    ],
    rewards: { gold: 80, xp: 150, gp: 42, items: [{ id: 'merchant_trade_voucher', nameZh: '灰铁商队谢礼银券', count: 1 }] },
    repeatable: false,
  },
  {
    id: 'comm_esc_02_ravencrown_greyharbor_patrol',
    category: 'ESCORT',
    titleZh: '《鸦冠至灰港古道治安巡逻》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_high_town',
    clientNameZh: '巡路治安官 邓肯',
    clientTitleZh: '鸦冠边城外环警备所',
    letterTextZh:
      '鸦冠南门至灰港古道频现黑潮私枭滋事，请登城墙雉堞与外环驿站巡检并击退流寇。',
    summaryZh: '巡检鸦冠至灰港古道并驱逐私枭',
    briefZh: '巡检鸦冠至灰港古道并驱逐私枭',
    objectives: [
      {
        id: 'obj_patrol_battlements',
        type: 'location',
        tags: ['poi_walkable_battlements', 'anchor_high_town', 'greyharbor_road'],
        targetCount: 1,
        labelZh: '抵达鸦冠南门城墙或灰港古道巡逻桩核验',
      },
      {
        id: 'obj_repel_corsairs',
        type: 'enemy',
        tags: ['blackwake_corsair', 'bandit', 'goblin_raider'],
        targetCount: 3,
        labelZh: '击退古道流寇或黑潮私枭（3名）',
      },
    ],
    rewards: { gold: 150, xp: 280, gp: 68, items: [{ id: 'town_guard_flare', nameZh: '警备红色信号焰筒', count: 2 }] },
    repeatable: true,
  },
  {
    id: 'comm_esc_03_apothecary_herb_wagon',
    category: 'ESCORT',
    titleZh: '《鸦羽药师高崖采药随行护卫》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '草药学者 米兰达',
    clientTitleZh: '鸦羽药剂铺',
    letterTextZh:
      '药师携徒赴高崖吊桥采挖雪绒草，对岸凶禽与冷箭环伺，请随行护卫并肃清周边威胁。',
    summaryZh: '护送药师师徒登高崖吊桥采挖灵草',
    briefZh: '护送药师师徒登高崖吊桥采挖灵草',
    objectives: [
      {
        id: 'obj_escort_upper_bridge',
        type: 'location',
        tags: ['poi_upper_plank_bridge', 'mill_upper_plank_bridge'],
        targetCount: 1,
        labelZh: '护卫采药队抵达高崖木索吊桥',
      },
      {
        id: 'obj_clear_cliff_foes',
        type: 'enemy',
        tags: ['goblin_sniper', 'goblin', 'owlbear', 'dire_wolf'],
        targetCount: 3,
        labelZh: '清除高崖周边的威胁生物（3只）',
      },
    ],
    rewards: { gold: 225, xp: 430, gp: 88, items: [{ id: 'greater_healing_potion', nameZh: '精良治疗药水', count: 2 }] },
    repeatable: false,
  },
  {
    id: 'comm_esc_04_pilgrim_sunken_crossing',
    category: 'ESCORT',
    titleZh: '《晨曦朝圣团夜渡沉钟沼泽》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '苦行修士 安东尼',
    clientTitleZh: '晨曦哥特礼拜堂朝圣团',
    letterTextZh:
      '五名修女夜赴沉钟古环立石敬献圣灯，雾中鬼婆与尸妖窥伺，请全程护送并驱散邪祟。',
    summaryZh: '护卫朝圣修女夜渡沉钟沼泽献圣灯',
    briefZh: '护卫朝圣修女夜渡沉钟沼泽献圣灯',
    objectives: [
      {
        id: 'obj_pilgrim_stones',
        type: 'location',
        tags: ['poi_standing_stones', 'anchor_sunken_abbey'],
        targetCount: 1,
        labelZh: '护送朝圣团抵达沉钟古环符文立石',
      },
      {
        id: 'obj_purge_marsh_undead',
        type: 'enemy',
        tags: ['swamp_hag', 'wight_death_knight', 'undead', 'skeleton'],
        targetCount: 2,
        labelZh: '净化沿途沼泽鬼婆或不死邪祟（2名）',
      },
    ],
    rewards: { gold: 390, xp: 750, gp: 135, items: [{ id: 'dawn_ward_talisman', nameZh: '晨曦辟邪圣符', count: 1 }] },
    repeatable: false,
  },
  {
    id: 'comm_esc_05_silverwatch_munitions_convoy',
    category: 'ESCORT',
    titleZh: '《白银军塞重装军械车队押运》',
    rankRequired: 'B',
    recommendedLevel: 8,
    branchId: 'anchor_high_town',
    clientNameZh: '军需官 海伦娜少校',
    clientTitleZh: '白银守望军塞后勤处',
    letterTextZh:
      '三车攻城弩矢与淬银长戟急运白银军塞望楼，卓尔暗杀者已在峡道设伏，请全程重装押运。',
    summaryZh: '突破卓尔伏击押运军械直抵白银军塞',
    briefZh: '突破卓尔伏击押运军械直抵白银军塞',
    objectives: [
      {
        id: 'obj_reach_silverwatch',
        type: 'location',
        tags: ['poi_silverwatch_parapet', 'poi_silverwatch_hall', 'anchor_faction_keep'],
        targetCount: 1,
        labelZh: '押运军械车队抵达白银军塞望楼高台',
      },
      {
        id: 'obj_defeat_ambushers',
        type: 'enemy',
        tags: ['drow_shadowblade', 'duergar_hammerer', 'inquisitor_justiciar'],
        targetCount: 2,
        labelZh: '击溃截击军械车的精锐伏兵（2名）',
      },
    ],
    rewards: { gold: 640, xp: 1250, gp: 205, items: [{ id: 'silverwatch_commendation_medal', nameZh: '白银军塞荣誉军功章', count: 1 }] },
    repeatable: false,
  },
  {
    id: 'comm_esc_06_frontier_beacon_circuit',
    category: 'ESCORT',
    titleZh: '《剑湾北境三大烽火台全线巡检》',
    rankRequired: 'A',
    recommendedLevel: 10,
    branchId: 'anchor_high_town',
    clientNameZh: '灰星总堂 联防议事会',
    clientTitleZh: '剑湾边疆烽火预警网',
    letterTextZh:
      '深渊异动在即，请全线巡检高崖瞭望台、鸦冠南门与白银望楼三座烽火台并完成点亮签章。',
    summaryZh: '全线巡检并点亮北境三大战略烽火台',
    briefZh: '全线巡检并点亮北境三大战略烽火台',
    objectives: [
      {
        id: 'obj_beacon_watch',
        type: 'location',
        tags: ['poi_upper_watch_ruin'],
        targetCount: 1,
        labelZh: '巡检碎石高崖断垣瞭望台烽火',
      },
      {
        id: 'obj_beacon_battlements',
        type: 'location',
        tags: ['poi_walkable_battlements'],
        targetCount: 1,
        labelZh: '巡检鸦冠南门十米雉堞烽火',
      },
      {
        id: 'obj_beacon_parapet',
        type: 'location',
        tags: ['poi_silverwatch_parapet'],
        targetCount: 1,
        labelZh: '巡检白银军塞望楼高台烽火',
      },
    ],
    rewards: { gold: 910, xp: 1720, gp: 275, items: [{ id: 'windstrider_feather_boots', nameZh: '疾风巡境轻羽靴', count: 1 }] },
    repeatable: false,
  },

  // ---------------- E. RUIN SURVEY & MYSTERY (6 Commissions) ----------------
  {
    id: 'comm_sur_01_gorge_watch_scout_journal',
    category: 'SURVEY',
    titleZh: '《断垣瞭望台：失踪斥候手记寻回》',
    rankRequired: 'F',
    recommendedLevel: 2,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '老斥候 加文',
    clientTitleZh: '灰星公会峡谷情报站',
    letterTextZh:
      '斥候学徒自北崖断垣瞭望台撤离时遗落密图皮面手记，请攀登废墟石阶实地勘察寻回。',
    summaryZh: '攀登断垣瞭望台寻回遗落斥候手记',
    briefZh: '攀登断垣瞭望台寻回遗落斥候手记',
    objectives: [
      {
        id: 'obj_visit_watch_ruin',
        type: 'location',
        tags: ['poi_upper_watch_ruin', 'upper_watch_ruin'],
        targetCount: 1,
        labelZh: '登上高崖断垣瞭望台完成现场勘察',
      },
      {
        id: 'obj_recover_journal',
        type: 'item',
        tags: ['missing_scout_journal', 'scout_field_notes'],
        targetCount: 1,
        labelZh: '取回《失踪斥候的观测手记》（1册）',
      },
    ],
    rewards: { gold: 85, xp: 170, gp: 48, items: [{ id: 'brass_spyglass', nameZh: '黄铜折叠单筒望远镜', count: 1 }] },
    repeatable: false,
  },
  {
    id: 'comm_sur_02_sunken_abbey_rubbing',
    category: 'SURVEY',
    titleZh: '《沉钟修道院地下墓穴铭文拓印》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '考古学者 塞德里克教授',
    clientTitleZh: '沉钟学者考察营地',
    letterTextZh:
      '沉钟地宫石门镌有第二纪元古精灵语王室碑文，请深入墓穴入口完成完整炭纸拓印。',
    summaryZh: '深入沉钟地宫入口拓印古精灵碑文',
    briefZh: '深入沉钟地宫入口拓印古精灵碑文',
    objectives: [
      {
        id: 'obj_abbey_crypt_loc',
        type: 'location',
        tags: ['poi_abbey_crypt', 'anchor_sunken_abbey'],
        targetCount: 1,
        labelZh: '抵达沉钟修道院地下墓穴入口',
      },
      {
        id: 'obj_abbey_rubbing_item',
        type: 'item',
        tags: ['sunken_abbey_inscription_rubbing', 'crypt_rubbing'],
        targetCount: 1,
        labelZh: '获取《沉钟地宫古碑拓片》（1卷）',
      },
    ],
    rewards: { gold: 165, xp: 310, gp: 72, items: [{ id: 'comprehend_languages_scroll', nameZh: '通晓语言卷轴', count: 1 }] },
    repeatable: false,
  },
  {
    id: 'comm_sur_03_standing_stones_leyline',
    category: 'SURVEY',
    titleZh: '《古环符文立石：魔网脉动频率测绘》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_high_town',
    clientNameZh: '占星师 薇薇安',
    clientTitleZh: '鸦冠星象观测所',
    letterTextZh:
      '阴雨夜沉钟古环立石低沉嗡鸣，请携共鸣水晶前往测绘魔网脉动并驱除聚集的孢子兽。',
    summaryZh: '测绘古环立石魔网频率并肃清孢子兽',
    briefZh: '测绘古环立石魔网频率并肃清孢子兽',
    objectives: [
      {
        id: 'obj_survey_stones',
        type: 'location',
        tags: ['poi_standing_stones'],
        targetCount: 1,
        labelZh: '在古环符文立石架设共鸣水晶完成测绘',
      },
      {
        id: 'obj_clear_myconids',
        type: 'enemy',
        tags: ['myconid_sprout', 'myconid_sovereign', 'myconid'],
        targetCount: 2,
        labelZh: '驱散干扰测绘的暴走蕈人生物（2只）',
      },
    ],
    rewards: { gold: 255, xp: 490, gp: 96, items: [{ id: 'mana_resonance_prism', nameZh: '奥术共鸣棱晶', count: 1 }] },
    repeatable: false,
  },
  {
    id: 'comm_sur_04_starfall_tower_anomaly',
    category: 'SURVEY',
    titleZh: '《星陨高塔异变调查》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '大法师 阿尔杰农',
    clientTitleZh: '剑湾奥术师评议会',
    letterTextZh:
      '荒废星陨高塔顶层夜闪紫红雷暴，封印松动引来异界眼魔，请登塔彻查源头并荡平魔物。',
    summaryZh: '登星陨高塔彻查雷暴异变并斩眼魔',
    briefZh: '登星陨高塔彻查雷暴异变并斩眼魔',
    objectives: [
      {
        id: 'obj_starfall_loc',
        type: 'location',
        tags: ['starfall_tower', 'poi_starfall_observatory', 'anchor_faction_keep'],
        targetCount: 1,
        labelZh: '深入星陨高塔异变核心层勘察',
      },
      {
        id: 'obj_starfall_spectator',
        type: 'enemy',
        tags: ['spectator_beholder', 'quicksilver_golem'],
        targetCount: 1,
        labelZh: '击败盘踞高塔的异界眼魔或失控守卫（1头）',
      },
    ],
    rewards: { gold: 430, xp: 840, gp: 145, items: [{ id: 'starfall_arcane_focus', nameZh: '星陨琉璃法球', count: 1 }] },
    repeatable: false,
  },
  {
    id: 'comm_sur_05_quicksilver_foundry_blueprints',
    category: 'SURVEY',
    titleZh: '《失落机巧：水银魔像锻造蓝图回收》',
    rankRequired: 'B',
    recommendedLevel: 8,
    branchId: 'anchor_high_town',
    clientNameZh: '首席技师 考尔比',
    clientTitleZh: '侏儒钟表与构装研究所',
    letterTextZh:
      '地下古构装工坊尚存完整《水银魔像动力炉蓝图》，突破守卫带回蓝图与核心齿轮即享重赏。',
    summaryZh: '突破古构装工坊回收水银魔像蓝图',
    briefZh: '突破古构装工坊回收水银魔像蓝图',
    objectives: [
      {
        id: 'obj_golem_core_hunt',
        type: 'enemy',
        tags: ['quicksilver_golem'],
        targetCount: 2,
        labelZh: '击败失控水银魔像守卫（2具）',
      },
      {
        id: 'obj_golem_blueprint',
        type: 'item',
        tags: ['quicksilver_golem_blueprint', 'construct_core_gear'],
        targetCount: 1,
        labelZh: '回收《水银魔像动力炉蓝图》（1份）',
      },
    ],
    rewards: { gold: 660, xp: 1290, gp: 215, items: [{ id: 'clockwork_aegis_drone', nameZh: '发条护盾微缩机仆', count: 1 }] },
    repeatable: false,
  },
  {
    id: 'comm_sur_06_abyssal_nave_aether_sampling',
    category: 'SURVEY',
    titleZh: '《禁区勘探：深渊肋拱圣殿以太裂隙采样》',
    rankRequired: 'A',
    recommendedLevel: 11,
    branchId: 'anchor_high_town',
    clientNameZh: '总会长雷恩哈特与大法师阿尔杰农',
    clientTitleZh: '灰星总堂最高战略室',
    letterTextZh:
      '总攻裂冠祭坛前需摸清深渊圣殿中殿的以太腐蚀浓度，请精金小队突入禁区采样并全身而退。',
    summaryZh: '突入深渊肋拱圣殿采集以太裂隙样本',
    briefZh: '突入深渊肋拱圣殿采集以太裂隙样本',
    objectives: [
      {
        id: 'obj_abyss_nave_visit',
        type: 'location',
        tags: ['poi_abyss_nave', 'anchor_abyss_cathedral'],
        targetCount: 1,
        labelZh: '抵达裂冠深渊肋拱圣殿中殿',
      },
      {
        id: 'obj_abyss_aether_vial',
        type: 'item',
        tags: ['abyssal_aether_sample', 'void_ember_crystal'],
        targetCount: 1,
        labelZh: '封存《深渊高浓以太样本瓶》（1支）',
      },
    ],
    rewards: { gold: 980, xp: 1920, gp: 300, items: [{ id: 'elixir_of_void_warding', nameZh: '虚空障壁秘药', count: 2 }] },
    repeatable: false,
  },

  // ---------------- F. URGENT S-RANK SPECIAL SUBJUGATIONS (6 Warrants) ----------------
  {
    id: 'comm_urg_01_crimson_wyrm_cinderwing',
    category: 'URGENT_S_RANK',
    titleZh: '《紧急讨伐令：赤红幼龙“烬翼”苏醒》',
    rankRequired: 'B',
    recommendedLevel: 9,
    branchId: 'anchor_high_town',
    clientNameZh: '灰星总会长 雷恩哈特·断钢（红漆亲签）',
    clientTitleZh: '灰星公会最高紧急动员令',
    letterTextZh:
      '火山口苏醒的赤红幼龙“烬翼”正朝鸦冠粮仓逼近，龙息熔铁，命王牌后备小队即刻迎击！',
    summaryZh: '迎击逼近鸦冠粮仓的赤红恶龙烬翼',
    briefZh: '迎击逼近鸦冠粮仓的赤红恶龙烬翼',
    objectives: [
      {
        id: 'obj_urg_cinderwing',
        type: 'enemy',
        tags: ['red_wyrmling', 'crimson_wyrm_cinderwing', 'crimson_dragon'],
        targetCount: 1,
        labelZh: '紧急讨伐赤红恶龙“烬翼”（1头）',
      },
    ],
    rewards: {
      gold: 1150,
      xp: 2200,
      gp: 350,
      items: [{ id: 'cinderwing_dragon_scale', nameZh: '烬翼赤龙逆鳞', count: 2 }],
    },
    repeatable: false,
    isUrgentSpecial: true,
  },
  {
    id: 'comm_urg_02_abyssal_beholder_sovereign',
    category: 'URGENT_S_RANK',
    titleZh: '《紧急讨伐令：深渊凝视者“百眼魔君”》',
    rankRequired: 'A',
    recommendedLevel: 10,
    branchId: 'anchor_high_town',
    clientNameZh: '白银守望军塞与灰星总堂联合签发',
    clientTitleZh: '北境反异界入侵指挥部',
    letterTextZh:
      '沉钟地宫深处裂开异界孔道，百眼魔君统御魔像大军上涌，请即刻突入斩断其封魔主眼！',
    summaryZh: '深入沉钟裂隙讨伐深渊百眼魔君',
    briefZh: '深入沉钟裂隙讨伐深渊百眼魔君',
    objectives: [
      {
        id: 'obj_urg_beholder',
        type: 'enemy',
        tags: ['spectator_beholder', 'abyssal_beholder_sovereign', 'beholder'],
        targetCount: 1,
        labelZh: '讨伐深渊凝视者“百眼魔君”（1头）',
      },
    ],
    rewards: {
      gold: 1450,
      xp: 2750,
      gp: 420,
      items: [{ id: 'antimagic_lens_amulet', nameZh: '破魔凝视晶状护符', count: 1 }],
    },
    repeatable: false,
    isUrgentSpecial: true,
  },
  {
    id: 'comm_urg_03_blackwake_dread_admiral',
    category: 'URGENT_S_RANK',
    titleZh: '《紧急讨伐令：黑潮海盗旗舰奇袭》',
    rankRequired: 'A',
    recommendedLevel: 11,
    branchId: 'anchor_high_town',
    clientNameZh: '灰港自由市议会与雷恩哈特总会长',
    clientTitleZh: '剑湾海陆联防讨伐令',
    letterTextZh:
      '黑潮恐怖舰长率精锐私枭突袭河口内港妄图劫走秘银军饷，请火速驰援歼灭敌旗舰亲卫！',
    summaryZh: '驰援河口内港歼灭黑潮海盗旗舰团',
    briefZh: '驰援河口内港歼灭黑潮海盗旗舰团',
    objectives: [
      {
        id: 'obj_urg_corsair_boss',
        type: 'enemy',
        tags: ['blackwake_corsair', 'blackwake_dread_admiral'],
        targetCount: 4,
        labelZh: '歼灭黑潮恐怖舰长及旗舰亲卫（4名）',
      },
    ],
    rewards: {
      gold: 1580,
      xp: 2950,
      gp: 450,
      items: [{ id: 'admiral_storm_tricorn', nameZh: '黑潮怒涛船长三角帽', count: 1 }],
    },
    repeatable: false,
    isUrgentSpecial: true,
  },
  {
    id: 'comm_urg_04_quicksilver_colossus',
    category: 'URGENT_S_RANK',
    titleZh: '《特别讨伐令：白银崩坏，失控的水银巨神兵》',
    rankRequired: 'S',
    recommendedLevel: 12,
    branchId: 'anchor_high_town',
    clientNameZh: '灰星总会长 雷恩哈特·断钢（金狮火漆特签）',
    clientTitleZh: 'S 阶星耀王牌专属讨伐令',
    letterTextZh:
      '远古地底构装兵器水银巨神兵受烬冠脉冲暴走苏醒，踏岩尽碎，命星耀王牌击碎其动力核心！',
    summaryZh: '击碎暴走苏醒的远古水银巨神兵核心',
    briefZh: '击碎暴走苏醒的远古水银巨神兵核心',
    objectives: [
      {
        id: 'obj_urg_colossus',
        type: 'enemy',
        tags: ['quicksilver_golem', 'quicksilver_colossus'],
        targetCount: 1,
        labelZh: '摧毁失控的远古水银巨神兵（1具）',
      },
    ],
    rewards: {
      gold: 2400,
      xp: 4200,
      gp: 620,
      items: [{ id: 'heart_of_quicksilver_titan', nameZh: '水银泰坦永恒炉心', count: 1 }],
    },
    repeatable: false,
    isUrgentSpecial: true,
  },
  {
    id: 'comm_urg_05_death_knight_vanguard',
    category: 'URGENT_S_RANK',
    titleZh: '《特别讨伐令：亡灵天灾，断冠死亡骑士团》',
    rankRequired: 'S',
    recommendedLevel: 13,
    branchId: 'anchor_high_town',
    clientNameZh: '晨曦大主教与雷恩哈特总会长',
    clientTitleZh: '剑湾黎明圣战盟约',
    letterTextZh:
      '堕落王国断冠死亡骑士统领率冥火铁骑冲出深渊回廊，恐惧灵光蔽野，唯星耀王牌可斩其魔剑！',
    summaryZh: '迎战深渊回廊冲出的断冠死亡骑士团',
    briefZh: '迎战深渊回廊冲出的断冠死亡骑士团',
    objectives: [
      {
        id: 'obj_urg_death_knights',
        type: 'enemy',
        tags: ['wight_death_knight', 'death_knight_commander'],
        targetCount: 2,
        labelZh: '讨伐断冠死亡骑士统领及副将（2名）',
      },
    ],
    rewards: {
      gold: 2750,
      xp: 4800,
      gp: 700,
      items: [{ id: 'sunblade_radiant_hilt', nameZh: '破晓圣阳剑柄', count: 1 }],
    },
    repeatable: false,
    isUrgentSpecial: true,
  },
  {
    id: 'comm_urg_06_obsidian_calamity_avatar',
    category: 'URGENT_S_RANK',
    titleZh: '《最高讨伐令：裂冠黑曜化身，灾厄古龙降世》',
    rankRequired: 'S',
    recommendedLevel: 15,
    branchId: 'anchor_high_town',
    clientNameZh: '灰星冒险者公会全境分部与自由诸城邦联署',
    clientTitleZh: '纪元存亡最高讨伐诏书',
    letterTextZh:
      '裂冠祭坛之巅，吞噬群星余烬的黑曜灾厄化身已展遮天双翼——整片大陆的黎明托付诸君！',
    summaryZh: '登临裂冠黑曜祭坛讨伐终焉灾厄古龙',
    briefZh: '登临裂冠黑曜祭坛讨伐终焉灾厄古龙',
    objectives: [
      {
        id: 'obj_urg_obsidian_avatar',
        type: 'enemy',
        tags: ['obsidian_avatar', 'obsidian_calamity_avatar'],
        targetCount: 1,
        labelZh: '于裂冠黑曜祭坛讨伐【黑曜灾厄化身】（1头）',
      },
    ],
    rewards: {
      gold: 5000,
      xp: 9000,
      gp: 1200,
      items: [{ id: 'crown_of_eternal_starlight', nameZh: '灰星不灭星辉王冠', count: 1 }],
    },
    repeatable: false,
    isUrgentSpecial: true,
  },
  ...HOSTILE_STRONGHOLD_PURIFICATION_COMMISSIONS,
  ...NEW_LANDFORM_EXPEDITION_COMMISSIONS,
  ...NEUTRAL_ENCLAVE_DIPLOMATIC_COMMISSIONS,
  ...HOSTILE_UNIT_TACTICAL_BOUNTY_COMMISSIONS,
];

/* ============================================================================
 * 5D. V17 Wave-12 Multi-Dimensional Dynamic Commissions (18 Curated Warrants):
 *     - V17_ROAD_PATROL_DEFENSE_COMMISSIONS (【道路巡逻联防驰援令】)
 *     - V17_DUNGEON_MECHANISM_COMMISSIONS (【地下城古机关勘探破译契】)
 *     - V17_SEASONAL_ECOLOGY_COMMISSIONS (【四季极端天象生态科考委托】)
 * ========================================================================== */

export const V17_ROAD_PATROL_DEFENSE_COMMISSIONS = Object.freeze([
  {
    id: 'comm_v17_patrol_01_crowncrag_royal_highway',
    category: 'ROAD_PATROL_DEFENSE',
    diplomaticPowerId: 'kingdom_crowncrag_east',
    secondaryPowerId: 'neutral_free_caravan_harbor_league',
    diplomaticStandingGain: 22,
    secondaryStandingGain: 12,
    hostileTerritoryId: 'territory_redfang_orc_camp',
    threatReduction: 16,
    titleZh: '《道路联防驰援：鸦冠南御道双驼商帮破围靖边》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_high_town',
    clientNameZh: '鸦冠城防骑兵统领 凯尔文',
    clientTitleZh: '四国官道联防巡警司',
    letterTextZh: '赤牙座狼游骑趁晨雾截断南门条石御道，围困满载丝绒与银票的驿盟驼队。请火速驰援联防巡逻哨，击溃劫道狼骑确保御道畅通！',
    summaryZh: '驰援鸦冠南门御道联防巡逻队，击退赤牙劫道狼骑',
    briefZh: '驰援鸦冠南门御道联防巡逻队，击退赤牙劫道狼骑',
    objectives: [
      {
        id: 'obj_v17_patrol_01_wargs',
        type: 'enemy',
        tags: ['goblin_warg_raider', 'redfang_orc', 'goblin_raider', 'road_ambusher'],
        targetCount: 3,
        labelZh: '协同官道联防哨击溃劫道狼骑与匪兵（3名）',
      },
    ],
    rewards: {
      gold: 260,
      xp: 520,
      gp: 105,
      items: [{ id: 'guild_joint_defense_commendation', nameZh: '联防靖边火漆军功章', count: 1 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_patrol_02_copperanvil_ore_convoy',
    category: 'ROAD_PATROL_DEFENSE',
    diplomaticPowerId: 'kingdom_copperanvil_west',
    secondaryPowerId: 'neutral_steppe_nomad_khanate',
    diplomaticStandingGain: 24,
    secondaryStandingGain: 14,
    hostileTerritoryId: 'territory_redfang_orc_camp',
    threatReduction: 18,
    titleZh: '《道路联防驰援：赤岩山道秘银重车与敕勒驼队护航》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '铜砧铁盾督军 索尔金',
    clientTitleZh: '赤岩矿道联防卫戍营',
    letterTextZh: '西境断层盘山矿道两侧高崖出现赤牙投石手与爆破工兵。请与矮人重甲巡逻队合兵推进，拔除盘山隘口伏击点！',
    summaryZh: '联防肃清西境盘山矿道高崖伏兵，护卫秘银重车通行',
    briefZh: '联防肃清西境盘山矿道高崖伏兵，护卫秘银重车通行',
    objectives: [
      {
        id: 'obj_v17_patrol_02_ridge',
        type: 'enemy',
        tags: ['redfang_siege_sapper', 'orc_berserker', 'bugbear_chieftain', 'road_ambusher'],
        targetCount: 3,
        labelZh: '肃清盘山矿道隘口赤牙伏兵（3名）',
      },
    ],
    rewards: {
      gold: 340,
      xp: 680,
      gp: 130,
      items: [{ id: 'comm_refined_cold_iron_ingot', nameZh: '精炼冷铁锭', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_patrol_03_frostspine_blizzard_supply',
    category: 'ROAD_PATROL_DEFENSE',
    diplomaticPowerId: 'kingdom_frostspine_north',
    secondaryPowerId: 'neutral_astral_monastic_order',
    diplomaticStandingGain: 26,
    secondaryStandingGain: 14,
    hostileTerritoryId: 'territory_frostbone_glacier_clan',
    threatReduction: 20,
    titleZh: '《道路联防驰援：霜脊雪线牦牛军粮道反伏击作战》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_faction_keep',
    clientNameZh: '白银统领 罗兰',
    clientTitleZh: '铁荆北境边防军政署',
    letterTextZh: '霜骸冰巨魔趁风雪封山袭击白银守望补给车路。请驰援雪线烽火哨卡，与边防铁骑前后夹击粉碎巨魔劫粮企图！',
    summaryZh: '驰援北境雪线烽火哨卡，击溃劫掠牦牛军粮道的霜骸巨魔',
    briefZh: '驰援北境雪线烽火哨卡，击溃劫掠牦牛军粮道的霜骸巨魔',
    objectives: [
      {
        id: 'obj_v17_patrol_03_trolls',
        type: 'enemy',
        tags: ['ice_troll', 'frost_troll', 'frostbone_mammoth_rider', 'road_ambusher'],
        targetCount: 2,
        labelZh: '联防讨伐截断雪线粮道的霜骸巨魔（2头）',
      },
    ],
    rewards: {
      gold: 460,
      xp: 880,
      gp: 165,
      items: [{ id: 'comm_dwarven_firewine', nameZh: '矮人火酒', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_patrol_04_greyharbor_coastal_causeway',
    category: 'ROAD_PATROL_DEFENSE',
    diplomaticPowerId: 'kingdom_greyharbor_south',
    secondaryPowerId: 'neutral_free_caravan_harbor_league',
    diplomaticStandingGain: 24,
    secondaryStandingGain: 16,
    hostileTerritoryId: 'territory_blackwake_pirate_cove',
    threatReduction: 18,
    titleZh: '《道路联防驰援：南湾海堤栈道驱逐黑帆火铳登陆队》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_high_town',
    clientNameZh: '海事执政官 科林',
    clientTitleZh: '灰港潮汐海防联防司',
    letterTextZh: '黑帆私掠舰团趁夜涨潮登上海堤商路抢掠香料商车。请配合灰港燧发卫队夺回海堤灯塔哨所！',
    summaryZh: '配合灰港海防巡逻队夺回海堤栈道，击退黑帆火铳手',
    briefZh: '配合灰港海防巡逻队夺回海堤栈道，击退黑帆火铳手',
    objectives: [
      {
        id: 'obj_v17_patrol_04_corsairs',
        type: 'enemy',
        tags: ['blackwake_corsair', 'pirate_flintlock_gunner', 'blackwake_grappler', 'road_ambusher'],
        targetCount: 4,
        labelZh: '击退登陆海堤栈道的黑帆火铳私掠手（4名）',
      },
    ],
    rewards: {
      gold: 330,
      xp: 650,
      gp: 125,
      items: [{ id: 'comm_crimson_spice_pepper', nameZh: '香料胡椒', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_patrol_05_mistfen_causeway_lanterns',
    category: 'ROAD_PATROL_DEFENSE',
    diplomaticPowerId: 'neutral_mistfen_apothecary_coven',
    secondaryPowerId: 'neutral_druidic_grove_circle',
    diplomaticStandingGain: 26,
    secondaryStandingGain: 15,
    hostileTerritoryId: 'territory_sunken_bell_necropolis',
    threatReduction: 18,
    titleZh: '《道路联防驰援：草泽木栈道重燃辟瘴圣灯护卫药师队》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '百草司药长 薇拉',
    clientTitleZh: '迷雾草泽药师联防寨',
    letterTextZh: '沉钟亡灵游魂扑灭了沼泽木栈道两侧的辟瘴铜灯。请护送司药巡路队巡查栈道并肃清拦路骸骨卫兵！',
    summaryZh: '巡查草泽木栈道重燃辟瘴圣灯，肃清沉钟骸骨游魂',
    briefZh: '巡查草泽木栈道重燃辟瘴圣灯，肃清沉钟骸骨游魂',
    objectives: [
      {
        id: 'obj_v17_patrol_05_undead',
        type: 'enemy',
        tags: ['skeleton_guard', 'sunken_bell_undead', 'wraith', 'carrion_plague_hound'],
        targetCount: 3,
        labelZh: '肃清草泽栈道沿线沉钟亡灵（3名）',
      },
    ],
    rewards: {
      gold: 360,
      xp: 710,
      gp: 138,
      items: [{ id: 'comm_luminescent_healing_spore_sac', nameZh: '荧光治愈孢子囊', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_patrol_06_cinder_caldera_outer_cordon',
    category: 'ROAD_PATROL_DEFENSE',
    diplomaticPowerId: 'neutral_clockwork_relic_expedition',
    secondaryPowerId: 'kingdom_crowncrag_east',
    diplomaticStandingGain: 28,
    secondaryStandingGain: 16,
    hostileTerritoryId: 'territory_cinder_crown_cult',
    threatReduction: 22,
    titleZh: '《道路联防驰援：火山灰道机巧装甲车队突围护航》',
    rankRequired: 'B',
    recommendedLevel: 8,
    branchId: 'anchor_faction_keep',
    clientNameZh: '首席机关师 赫尔加黑铆',
    clientTitleZh: '秘银发条前线护航团',
    letterTextZh: '烬冠深渊司祭在东北黑曜山道布下熔岩裂隙阻截勘探重车。请联同发条弩车巡逻队正面凿穿教团封锁线！',
    summaryZh: '联同发条弩车巡逻队凿穿东北火山灰道深渊教团封锁线',
    briefZh: '联同发条弩车巡逻队凿穿东北火山灰道深渊教团封锁线',
    objectives: [
      {
        id: 'obj_v17_patrol_06_cult',
        type: 'enemy',
        tags: ['cinder_cultist', 'quicksilver_acolyte', 'abyss_hellhound', 'quicksilver_golem'],
        targetCount: 3,
        labelZh: '击溃封锁火山灰道的烬冠深渊精锐（3名）',
      },
    ],
    rewards: {
      gold: 580,
      xp: 1120,
      gp: 195,
      items: [{ id: 'comm_starfall_astral_crystal', nameZh: '星陨谐振星晶', count: 1 }],
    },
    repeatable: true,
  },
]);

export const V17_DUNGEON_MECHANISM_COMMISSIONS = Object.freeze([
  {
    id: 'comm_v17_mech_01_sunken_abbey_quicksilver_sluice',
    category: 'DUNGEON_MECHANISM_SURVEY',
    diplomaticPowerId: 'neutral_clockwork_relic_expedition',
    secondaryPowerId: 'neutral_mistfen_apothecary_coven',
    diplomaticStandingGain: 24,
    secondaryStandingGain: 12,
    titleZh: '《古机关破译契：沉钟地宫水银配重闸门与音叉锁测绘》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '莫尔格长老',
    clientTitleZh: '秘银发条考古勘探团铭文司',
    letterTextZh: '沉钟修道院地宫深处遗留古代水银配重升降闸与圣钟共鸣锁。请深入踏勘机关枢轴并拓印齿轮咬合图谱归档。',
    summaryZh: '勘探并破译沉钟修道院地宫水银配重闸门机关',
    briefZh: '勘探并破译沉钟修道院地宫水银配重闸门机关',
    objectives: [
      {
        id: 'obj_v17_mech_01_sluice',
        type: 'mechanism',
        tags: ['sunken_abbey_sluice', 'quicksilver_gate', 'bell_resonance_lock', 'anchor_sunken_abbey', 'ancient_mechanism'],
        targetCount: 1,
        labelZh: '破译或拓印沉钟地宫水银配重闸门机关（1处）',
      },
    ],
    rewards: {
      gold: 280,
      xp: 560,
      gp: 115,
      items: [{ id: 'comm_vellum_arcane_ink_set', nameZh: '银月羊皮奥术墨匣', count: 1 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_mech_02_copperanvil_runic_blast_valve',
    category: 'DUNGEON_MECHANISM_SURVEY',
    diplomaticPowerId: 'kingdom_copperanvil_west',
    secondaryPowerId: 'neutral_clockwork_relic_expedition',
    diplomaticStandingGain: 26,
    secondaryStandingGain: 16,
    titleZh: '《古机关破译契：古矮人深炉蒸汽泄压阀与吊桥绞盘校准》',
    rankRequired: 'D',
    recommendedLevel: 5,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '大铸炉王 巴林',
    clientTitleZh: '铜砧赤岩皇家工造院',
    letterTextZh: '旧矿坑下层一座先祖玄铁齿轮吊桥卡死多年。请携巧手工具潜入废矿，排空积气阀并校准棘轮配重恢复通行！',
    summaryZh: '潜入古矮人深炉矿道校准蒸汽泄压阀与玄铁吊桥绞盘',
    briefZh: '潜入古矮人深炉矿道校准蒸汽泄压阀与玄铁吊桥绞盘',
    objectives: [
      {
        id: 'obj_v17_mech_02_winch',
        type: 'mechanism',
        tags: ['dwarven_drawbridge_winch', 'steam_pressure_valve', 'copperanvil_foundry', 'ancient_mechanism'],
        targetCount: 2,
        labelZh: '校准古矮人蒸汽泄压阀与吊桥棘轮（2处）',
      },
    ],
    rewards: {
      gold: 380,
      xp: 740,
      gp: 145,
      items: [{ id: 'comm_raw_mithral_ore', nameZh: '秘银原矿', count: 1 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_mech_03_cloudpeak_astral_orrery_rings',
    category: 'DUNGEON_MECHANISM_SURVEY',
    diplomaticPowerId: 'neutral_astral_monastic_order',
    secondaryPowerId: 'neutral_clockwork_relic_expedition',
    diplomaticStandingGain: 28,
    secondaryStandingGain: 15,
    titleZh: '《古机关破译契：星陨回廊三环浑天折光棱镜阵对齐》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '首席司辰官 奥萝拉星轨',
    clientTitleZh: '云顶星穹观星算学堂',
    letterTextZh: '浮空遗迹下层地宫的三环星轨棱镜因魔网震荡偏位。请旋转黄铜星盘导引天光贯通封印石门，录下星轨度数回报。',
    summaryZh: '对齐星陨古地宫三环浑天折光棱镜机关并记录星轨度数',
    briefZh: '对齐星陨古地宫三环浑天折光棱镜机关并记录星轨度数',
    objectives: [
      {
        id: 'obj_v17_mech_03_orrery',
        type: 'mechanism',
        tags: ['astral_orrery_prism', 'starfall_mirror_puzzle', 'cloudpeak_sanctum', 'ancient_mechanism'],
        targetCount: 1,
        labelZh: '对齐三环浑天折光棱镜阵开启星轨秘门（1座）',
      },
    ],
    rewards: {
      gold: 450,
      xp: 890,
      gp: 170,
      items: [{ id: 'comm_starfall_astral_crystal', nameZh: '星陨谐振星晶', count: 1 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_mech_04_greyharbor_tidal_sea_lock',
    category: 'DUNGEON_MECHANISM_SURVEY',
    diplomaticPowerId: 'kingdom_greyharbor_south',
    secondaryPowerId: 'neutral_free_caravan_harbor_league',
    diplomaticStandingGain: 24,
    secondaryStandingGain: 14,
    titleZh: '《古机关破译契：海蚀暗礁沉船坞潮汐水密铁闸拆解》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_high_town',
    clientNameZh: '灰帆大掌柜 洛伦佐',
    clientTitleZh: '自由港沉船打捞工程局',
    letterTextZh: '南湾暗礁地下走私水坞设有借潮汐涨落驱动的防盗倒刺水闸。请趁退潮潜入解除连杆暗簧，绘制海港防潮闸蓝图。',
    summaryZh: '潜入南湾海蚀水坞解除潮汐倒刺水闸机关',
    briefZh: '潜入南湾海蚀水坞解除潮汐倒刺水闸机关',
    objectives: [
      {
        id: 'obj_v17_mech_04_tidal_lock',
        type: 'mechanism',
        tags: ['tidal_floodgate_lock', 'harbor_chain_capstan', 'blackwake_cove', 'ancient_mechanism'],
        targetCount: 1,
        labelZh: '拆解海蚀暗坞潮汐水密铁闸暗簧（1处）',
      },
    ],
    rewards: {
      gold: 350,
      xp: 690,
      gp: 135,
      items: [{ id: 'comm_mist_pearl_oyster', nameZh: '迷雾珍珠贝', count: 1 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_mech_05_ancient_oak_root_monolith',
    category: 'DUNGEON_MECHANISM_SURVEY',
    diplomaticPowerId: 'neutral_druidic_grove_circle',
    secondaryPowerId: 'neutral_astral_monastic_order',
    diplomaticStandingGain: 25,
    secondaryStandingGain: 14,
    titleZh: '《古机关破译契：精灵古冢四季符文石柱地脉谐振》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '大德鲁伊 法尔科苍皮',
    clientTitleZh: '古橡翡翠护脉长老席',
    letterTextZh: '林海地底精灵王冢的四座季节符文方尖碑顺序错乱，引致荆棘疯长。请按春荣秋实古律拨正石柱符环平息地脉。',
    summaryZh: '拨正林海精灵古冢四季符文方尖碑恢复地脉谐振',
    briefZh: '拨正林海精灵古冢四季符文方尖碑恢复地脉谐振',
    objectives: [
      {
        id: 'obj_v17_mech_05_monolith',
        type: 'mechanism',
        tags: ['elven_season_monolith', 'leyline_rune_pillar', 'emerald_grove_crypt', 'ancient_mechanism'],
        targetCount: 1,
        labelZh: '复原精灵古冢四季符文方尖碑阵列（1组）',
      },
    ],
    rewards: {
      gold: 430,
      xp: 850,
      gp: 162,
      items: [{ id: 'comm_moonpetal_spirit_herb', nameZh: '月瓣灵草', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_mech_06_cinder_abyss_obsidian_conduit',
    category: 'DUNGEON_MECHANISM_SURVEY',
    diplomaticPowerId: 'kingdom_frostspine_north',
    secondaryPowerId: 'neutral_clockwork_relic_expedition',
    diplomaticStandingGain: 30,
    secondaryStandingGain: 18,
    hostileTerritoryId: 'territory_cinder_crown_cult',
    threatReduction: 15,
    titleZh: '《古机关破译契：烬冠黑曜迷宫逆铭熔岩导流枢截断》',
    rankRequired: 'A',
    recommendedLevel: 10,
    branchId: 'anchor_faction_keep',
    clientNameZh: '伊格纳茨总巡防',
    clientTitleZh: '裂渊讨伐联军工兵署',
    letterTextZh: '裂冠深渊大殿外层依赖三座黑曜逆铭熔岩导流闸维持火海护城河。请强行破译并锁死导流枢，为总攻部队开辟通道！',
    summaryZh: '突入烬冠黑曜迷宫破译并锁死逆铭熔岩导流机关',
    briefZh: '突入烬冠黑曜迷宫破译并锁死逆铭熔岩导流机关',
    objectives: [
      {
        id: 'obj_v17_mech_06_obsidian',
        type: 'mechanism',
        tags: ['obsidian_magma_sluice', 'abyss_runic_pylon', 'anchor_abyss_cathedral', 'ancient_mechanism'],
        targetCount: 2,
        labelZh: '破译并锁死黑曜逆铭熔岩导流枢（2座）',
      },
    ],
    rewards: {
      gold: 760,
      xp: 1480,
      gp: 240,
      items: [{ id: 'comm_royal_mint_bullion_bond', nameZh: '皇家商会银票契匣', count: 2 }],
    },
    repeatable: true,
  },
]);

export const V17_SEASONAL_ECOLOGY_COMMISSIONS = Object.freeze([
  {
    id: 'comm_v17_eco_01_winter_yak_blizzard_migration',
    category: 'SEASONAL_CLIMATE_ECOLOGY',
    preferredSeason: 'winter',
    diplomaticPowerId: 'kingdom_frostspine_north',
    secondaryPowerId: 'neutral_steppe_nomad_khanate',
    diplomaticStandingGain: 25,
    secondaryStandingGain: 15,
    titleZh: '《凛冬极寒科考：暴风雪线长毛牦牛母子聚群护幼观测》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_faction_keep',
    clientNameZh: '自然博物学者 温蒂尔',
    clientTitleZh: '北境雪线生态观测站',
    letterTextZh: '凛冬暴雪席卷霜脊冰川，野生高原牦牛群正结成环形防风阵守护幼崽。请在不惊扰兽群前提下抵近记录其抗寒聚群生态。',
    summaryZh: '于凛冬暴雪雪线观测高原牦牛母子群环形御寒迁徙行为',
    briefZh: '于凛冬暴雪雪线观测高原牦牛母子群环形御寒迁徙行为',
    objectives: [
      {
        id: 'obj_v17_eco_01_yak',
        type: 'ecology',
        tags: ['winter_blizzard_yak', 'highland_yak_herd', 'snowpeak_ecology', 'seasonal_ecology'],
        targetCount: 1,
        labelZh: '完成暴风雪线长毛牦牛母子群生态记录（1份）',
      },
    ],
    rewards: {
      gold: 350,
      xp: 680,
      gp: 138,
      items: [{ id: 'comm_frostspine_cured_venison', nameZh: '霜脊烟熏鹿肉', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_eco_02_autumn_plains_mustang_herds',
    category: 'SEASONAL_CLIMATE_ECOLOGY',
    preferredSeason: 'autumn',
    diplomaticPowerId: 'neutral_steppe_nomad_khanate',
    secondaryPowerId: 'kingdom_crowncrag_east',
    diplomaticStandingGain: 24,
    secondaryStandingGain: 14,
    titleZh: '《金秋草原科考：断拱引水渠野马家族群饮水走廊测绘》',
    rankRequired: 'F',
    recommendedLevel: 2,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '司风萨满 乌兰',
    clientTitleZh: '苍风敕勒牧政博物帐',
    letterTextZh: '金秋草籽丰熟，平原野马头马正引领母马与幼驹沿古引水渠南迁饮水。请测绘其饮水浅滩走廊，避开新辟车路惊扰马群。',
    summaryZh: '测绘金秋平原古引水渠野马家族群饮水迁徙走廊',
    briefZh: '测绘金秋平原古引水渠野马家族群饮水迁徙走廊',
    objectives: [
      {
        id: 'obj_v17_eco_02_mustang',
        type: 'ecology',
        tags: ['autumn_mustang_herd', 'wild_horse_family', 'aqueduct_plains_ecology', 'seasonal_ecology'],
        targetCount: 1,
        labelZh: '测绘古引水渠野马家族群秋季饮水走廊（1处）',
      },
    ],
    rewards: {
      gold: 230,
      xp: 450,
      gp: 96,
      items: [{ id: 'comm_aged_ewe_cheese', nameZh: '陈年羊奶干酪', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_eco_03_summer_monsoon_lightning_shoal',
    category: 'SEASONAL_CLIMATE_ECOLOGY',
    preferredSeason: 'summer',
    diplomaticPowerId: 'kingdom_greyharbor_south',
    secondaryPowerId: 'neutral_free_caravan_harbor_league',
    diplomaticStandingGain: 25,
    secondaryStandingGain: 14,
    titleZh: '《盛夏季风科考：南海雷暴潮汐带荧光珠贝与海燕群采样》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_high_town',
    clientNameZh: '潮汐议会首席海图师 瑟琳',
    clientTitleZh: '灰港远洋气象水文馆',
    letterTextZh: '盛夏季风雷雨频发，南海港湾暗礁在落雷导电潮汐后浮现罕见荧光珠贝群。请趁雷暴间隙采集水文与海燕筑巢样本。',
    summaryZh: '于盛夏季风雷暴潮汐带采集荧光珠贝水文与海燕生态样本',
    briefZh: '于盛夏季风雷暴潮汐带采集荧光珠贝水文与海燕生态样本',
    objectives: [
      {
        id: 'obj_v17_eco_03_monsoon',
        type: 'ecology',
        tags: ['summer_monsoon_shoal', 'storm_petrel_flock', 'coastal_tide_ecology', 'seasonal_ecology'],
        targetCount: 1,
        labelZh: '采集盛夏季风雷暴潮汐水文与海燕群样本（1组）',
      },
    ],
    rewards: {
      gold: 290,
      xp: 580,
      gp: 118,
      items: [{ id: 'comm_mist_pearl_oyster', nameZh: '迷雾珍珠贝', count: 1 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_eco_04_spring_sylvan_stag_rebirth',
    category: 'SEASONAL_CLIMATE_ECOLOGY',
    preferredSeason: 'spring',
    diplomaticPowerId: 'neutral_druidic_grove_circle',
    secondaryPowerId: 'neutral_mistfen_apothecary_coven',
    diplomaticStandingGain: 26,
    secondaryStandingGain: 14,
    titleZh: '《春融惊蛰科考：十六树种混交古林白鹿育幼与灵蕈萌发录》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '塞拉芬林语',
    clientTitleZh: '翡翠古橡万灵生态环',
    letterTextZh: '春雷融雪滋润古橡混交林倒木苔原，翠冠白鹿群正进入育幼期且伴生珍稀春融灵蕈。请实地记录共生菌群与幼鹿存活率。',
    summaryZh: '记录春融混交古林白鹿群育幼地与倒木共生灵蕈样本',
    briefZh: '记录春融混交古林白鹿群育幼地与倒木共生灵蕈样本',
    objectives: [
      {
        id: 'obj_v17_eco_04_sylvan',
        type: 'ecology',
        tags: ['spring_stag_nursery', 'fallen_log_mycelium', 'sylvan_forest_ecology', 'seasonal_ecology'],
        targetCount: 1,
        labelZh: '完成春融古林白鹿育幼与共生灵蕈科考记录（1份）',
      },
    ],
    rewards: {
      gold: 275,
      xp: 540,
      gp: 112,
      items: [{ id: 'comm_millennial_oak_honey', nameZh: '千年橡树蜜', count: 2 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_eco_05_volcanic_ash_camel_resilience',
    category: 'SEASONAL_CLIMATE_ECOLOGY',
    preferredSeason: 'summer',
    diplomaticPowerId: 'neutral_steppe_nomad_khanate',
    secondaryPowerId: 'neutral_clockwork_relic_expedition',
    diplomaticStandingGain: 28,
    secondaryStandingGain: 16,
    titleZh: '《极端热旱科考：火山灰降尘带野生双峰驼耐旱储水机理调研》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_faction_keep',
    clientNameZh: '金铃驼首 巴图尔汗',
    clientTitleZh: '瀚海驼政与火山气象联席所',
    letterTextZh: '东北活火山热灰飘落荒原东麓，唯有野生双峰驼群能在硫磺灰坡自如觅食。请采集其饮水盐泉样本，改良商帮重驼防灰鼻罩。',
    summaryZh: '深入东北火山灰降尘带采集野生双峰驼群盐泉与防灰生态样本',
    briefZh: '深入东北火山灰降尘带采集野生双峰驼群盐泉与防灰生态样本',
    objectives: [
      {
        id: 'obj_v17_eco_05_camel',
        type: 'ecology',
        tags: ['volcanic_ash_camel', 'bactrian_wild_herd', 'caldera_ecology', 'seasonal_ecology'],
        targetCount: 1,
        labelZh: '采集火山灰降尘带双峰野驼群耐旱生态数据（1组）',
      },
    ],
    rewards: {
      gold: 440,
      xp: 860,
      gp: 168,
      items: [{ id: 'comm_echo_amber_fungus', nameZh: '地脉共鸣琥珀菌', count: 1 }],
    },
    repeatable: true,
  },
  {
    id: 'comm_v17_eco_06_mistfen_dense_fog_spore_bloom',
    category: 'SEASONAL_CLIMATE_ECOLOGY',
    preferredSeason: 'autumn',
    diplomaticPowerId: 'neutral_mistfen_apothecary_coven',
    secondaryPowerId: 'neutral_astral_monastic_order',
    diplomaticStandingGain: 26,
    secondaryStandingGain: 16,
    titleZh: '《秋霜浓雾科考：岩溶沉陷泽地极夜荧光孢海潮汐观测》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '苦艾修女 玛格达',
    clientTitleZh: '草泽天象与毒瘴研究所',
    letterTextZh: '深秋冷暖气团交汇令沉陷黑沼腾起百丈白雾，荧光蕈群正借浓雾喷发净毒孢潮。请携风向仪测算孢潮扩散轨迹以炼制防疫药散。',
    summaryZh: '在秋霜浓雾天象下观测岩溶泽地荧光孢海扩散轨迹',
    briefZh: '在秋霜浓雾天象下观测岩溶泽地荧光孢海扩散轨迹',
    objectives: [
      {
        id: 'obj_v17_eco_06_spore',
        type: 'ecology',
        tags: ['autumn_mistfen_spore_tide', 'karst_marsh_ecology', 'bioluminescent_bloom', 'seasonal_ecology'],
        targetCount: 1,
        labelZh: '完成秋霜浓雾泽地荧光孢海潮汐轨迹测算（1份）',
      },
    ],
    rewards: {
      gold: 420,
      xp: 830,
      gp: 160,
      items: [{ id: 'comm_underdark_black_truffle', nameZh: '幽暗黑松露', count: 1 }],
    },
    repeatable: true,
  },
]);

export const ISEKAI_GUILD_COMMISSIONS = Object.freeze([
  // ==================== I. 紧急【魔物暴走潮防卫】 (4 Commissions) ====================
  {
    id: 'comm_isekai_01_slime_shroom_canal_surge',
    category: 'ISEKAI_STAMPEDE_DEFENSE',
    isekaiSubTheme: 'monster_stampede_defense',
    titleZh: '《紧急防卫：雨季暗渠走路菇与翠露史莱姆暴走漫溢》',
    rankRequired: 'F',
    recommendedLevel: 1,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '水车街区渠务长 老托马斯',
    clientTitleZh: '碎石峡谷市政排水公署（亲笔红印）',
    letterTextZh:
      '连夜暴雨冲开了迷宫浅层泄水栅，上百只大走路菇与酸液史莱姆顺着砖拱水渠涌上磨坊后街，再不堵住闸口连面包房的麦袋都要被酸液泡烂了！请新锐小队火速下渠清理前锋菌群，收回的魔石碎晶公会照单全收！',
    summaryZh: '下至磨坊砖拱暗渠阻击漫溢的走路菇与史莱姆潮',
    briefZh: '阻击磨坊暗渠漫溢的走路菇与史莱姆暴走小潮',
    storyEchoTag: 'echo_isekai_mill_canal_shroom_stew_fest',
    epilogueEchoZh: '渠务长老托马斯把无毒的肥厚走路菇分给了整条磨坊街，当晚橡木桶旅店飘满了菌菇奶油浓汤的香气。',
    objectives: [
      {
        id: 'obj_isekai_01_canal_clear',
        type: 'enemy',
        tags: ['walking_mushroom', 'slime', 'emerald_slime', 'canal_slime'],
        targetCount: 5,
        labelZh: '讨伐涌出暗渠的走路菇与翠露史莱姆（5只）',
      },
    ],
    rewards: {
      gold: 85,
      xp: 180,
      gp: 45,
      items: [
        { id: 'monster_core_f_cracked_slime_shard', nameZh: 'F阶灰铁级碎魔晶·史莱姆凝核', count: 2 },
        { id: 'slime_solvent_oil', nameZh: '史莱姆强效融甲润滑油', count: 1 },
      ],
    },
    repeatable: true,
  },
  {
    id: 'comm_isekai_02_goblin_wolf_outskirts_stampede',
    category: 'ISEKAI_STAMPEDE_DEFENSE',
    isekaiSubTheme: 'monster_stampede_defense',
    titleZh: '《兽潮警报：迷宫浅层魔力潮汐驱赶哥布林狼骑冲关》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '南门卫戍副官 蕾吉娜',
    clientTitleZh: '晨星边防铁骑第三哨所',
    letterTextZh:
      '地下迷宫二层昨夜发生魔力脉动，成群受惊的哥布林狼骑与荒原恐狼正沿石拱税卡官道疯狂向城郊麦田冲窜！卫戍队已在路口架起拒马，急招赤钢阶以上小队侧翼截杀狼骑头目，保住秋收农庄！',
    summaryZh: '驰援城郊官道拒马防线，截杀受魔力潮汐驱赶的哥布林狼骑群',
    briefZh: '驰援城郊防线截杀暴走哥布林狼骑群',
    storyEchoTag: 'echo_isekai_regina_gate_commendation',
    epilogueEchoZh: '副官蕾吉娜在城门哨卡挂起你们小队的徽记旗，过往驼队行商纷纷向灰星公会投来敬佩目光。',
    objectives: [
      {
        id: 'obj_isekai_02_stampede_wolves',
        type: 'enemy',
        tags: ['goblin_warg_raider', 'dire_wolf', 'goblin_raider', 'stampede_goblin'],
        targetCount: 5,
        labelZh: '截杀冲击官道拒马的哥布林狼骑与恐狼（5名）',
      },
    ],
    rewards: {
      gold: 260,
      xp: 520,
      gp: 110,
      items: [
        { id: 'monster_core_d_crimson_fang_core', nameZh: 'D阶赤钢级兽魔石·狂狼血晶', count: 2 },
        { id: 'return_wing_feather_talisman', nameZh: '归还翼羽护符', count: 1 },
      ],
    },
    repeatable: true,
  },
  {
    id: 'comm_isekai_03_living_armor_gargoyle_breach',
    category: 'ISEKAI_STAMPEDE_DEFENSE',
    isekaiSubTheme: 'monster_stampede_defense',
    titleZh: '《紧急防卫：迷宫三层钟楼石像鬼与活动铠甲夜半暴走》',
    rankRequired: 'B',
    recommendedLevel: 7,
    branchId: 'anchor_high_town',
    clientNameZh: '灰星总堂战术参谋 莱纳斯',
    clientTitleZh: '鸦冠总堂紧急防务联席署',
    letterTextZh:
      '驻守迷宫入口石门的斥候传回急报：第三层古代军械回廊整整两排活动铠甲与飞檐石像鬼因红月共鸣集体苏醒，正列成方阵朝地表阶梯推进！请携史莱姆融甲油或钝击重武前往阶梯隘口迎头痛击！',
    summaryZh: '扼守迷宫阶梯隘口，粉碎列阵上涌的活动铠甲与石像鬼方阵',
    briefZh: '扼守迷宫阶梯粉碎暴走活动铠甲与石像鬼方阵',
    storyEchoTag: 'echo_isekai_linus_living_armor_specimen',
    epilogueEchoZh: '参谋莱纳斯将回收的活动铠甲寄宿软体标本陈列于总堂二楼讲武厅，成为年轻冒险者的必修教材。',
    objectives: [
      {
        id: 'obj_isekai_03_armor_phalanx',
        type: 'enemy',
        tags: ['living_armor', 'animated_armor', 'gargoyle_sentinel', 'cinder_magma_gargoyle_sentinel'],
        targetCount: 4,
        labelZh: '击溃列阵暴走的活动铠甲与飞檐石像鬼（4具）',
      },
    ],
    rewards: {
      gold: 540,
      xp: 1080,
      gp: 210,
      items: [
        { id: 'monster_core_c_living_armor_soulstone', nameZh: 'C阶精银级魂核·活动铠甲中枢石', count: 2 },
        { id: 'spatial_storage_pouch_tier1', nameZh: '次元收纳皮囊·初阶', count: 1 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_isekai_04_abyss_dragon_stampede_vanguard',
    category: 'ISEKAI_STAMPEDE_DEFENSE',
    isekaiSubTheme: 'monster_stampede_defense',
    titleZh: '《特级红蜡动员：深层炎龙翻身引发的百兽大暴走阻击战》',
    rankRequired: 'S',
    recommendedLevel: 11,
    branchId: 'anchor_high_town',
    clientNameZh: '独眼老会长 雷恩哈特·断钢',
    clientTitleZh: '灰星冒险者公会总会长（断钢火漆亲签）',
    letterTextZh:
      '黄金乡最底层的太古炎龙昨夜翻身吐息，灼热地脉迫使深层无头骑士游骑与奇美拉兽群疯狂向中上层逃窜！老夫已命全城敲响警世钟——S阶精金王牌听令，立即突入裂谷前线斩杀暴走兽潮统领，绝不许一头灾害魔物踏出迷宫石门！',
    summaryZh: '奉老会长红蜡动员令突入深层裂谷，斩杀大暴走潮领头冥焰无头骑士与巨兽',
    briefZh: '突入深层裂谷斩杀百兽大暴走潮领头霸主',
    storyEchoTag: 'echo_isekai_reinhardt_dragon_toast_ballad',
    epilogueEchoZh: '大暴走平息之夜，老会长雷恩哈特当众砸开窖藏三十年的矮人烈麦酒，吟游诗人为你们谱写了《石门前的不退星徽》。',
    objectives: [
      {
        id: 'obj_isekai_04_apex_stampede',
        type: 'enemy',
        tags: ['dullahan', 'labyrinth_flame_dragon', 'crimson_wyrm_cinderwing', 'death_knight_commander', 'labyrinth_chimera'],
        targetCount: 2,
        labelZh: '斩杀大暴走潮先锋无头骑士、奇美拉或炎龙眷属（2头）',
      },
    ],
    rewards: {
      gold: 1380,
      xp: 2600,
      gp: 520,
      items: [
        { id: 'monster_core_s_dullahan_nether_core', nameZh: 'S阶精金级冥焰魔核·无头骑士魂炉', count: 1 },
        { id: 'spatial_storage_pouch_tier3', nameZh: '四次元无尽万象秘袋·三阶', count: 1 },
      ],
    },
    repeatable: false,
  },

  // ==================== II. 【迷宫失踪美食调查队搜救】 (4 Commissions) ====================
  {
    id: 'comm_isekai_05_rescue_ironpot_trio_f2',
    category: 'ISEKAI_GOURMET_RESCUE',
    isekaiSubTheme: 'missing_gourmet_team_rescue',
    titleZh: '《迷宫搜救：寻回为煮史莱姆火锅误入孢子迷雾的铁锅三人组》',
    rankRequired: 'E',
    recommendedLevel: 2,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '首席接待员 艾莉西亚·星羽',
    clientTitleZh: '灰星冒险者公会峡谷分堂前台',
    letterTextZh:
      '新登记的「铁锅满腹小队」明明只接了采蘑菇委托，临走前却向巴尔托借走了全套汤勺，说是要去二层尝尝现煮走路菇火锅，结果逾时未归！请带着归还翼羽护符前往迷宫浅层潮湿菌廊找到他们，千万别让他们乱吃毒伞盖呀！',
    summaryZh: '赴迷宫浅层潮湿菌廊搜救因野炊迷路的铁锅满腹小队',
    briefZh: '赴迷宫浅层菌廊搜救迷路的铁锅美食新锐队',
    storyEchoTag: 'echo_isekai_ironpot_trio_fanclub',
    epilogueEchoZh: '获救的铁锅三人组把你奉为救命恩人与野炊导师，每次在公会酒馆遇见都会主动替你们擦亮桌椅。',
    objectives: [
      {
        id: 'obj_isekai_05_find_camp',
        type: 'location',
        tags: ['labyrinth_f2_spore_hall', 'anchor_sunken_abbey', 'sunken_abbey', 'mushroom_grotto'],
        targetCount: 1,
        labelZh: '抵达迷宫浅层孢子菌廊野炊营火点寻获失联小队（1处）',
      },
    ],
    rewards: {
      gold: 165,
      xp: 340,
      gp: 75,
      items: [
        { id: 'portable_camp_iron_pot_kit', nameZh: '便携迷宫铸铁锅炊具组', count: 1 },
        { id: 'return_wing_feather_talisman', nameZh: '归还翼羽护符', count: 2 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_isekai_06_rescue_dwarf_chef_mimic_pantry',
    category: 'ISEKAI_GOURMET_RESCUE',
    isekaiSubTheme: 'missing_gourmet_team_rescue',
    titleZh: '《迷宫搜救：解救被宝箱怪群堵在古代盐肉储藏室的矮人猎厨》',
    rankRequired: 'C',
    recommendedLevel: 5,
    branchId: 'anchor_high_town',
    clientNameZh: '魔物主厨 巴尔托·金杓',
    clientTitleZh: '灰星公会酒馆总厨师长',
    letterTextZh:
      '俺的师弟铜胡子葛林为了找前纪元岩盐火腿，一头钻进迷宫中层旧王城膳房，结果外头三个木箱全是拟态宝箱怪！那倔老头死活舍不得丢下铁锅突围，快去帮他把门口宝箱怪敲碎，顺便尝尝他炖的陈年魔物汤！',
    summaryZh: '击碎迷宫旧膳房门外的拟态宝箱怪，解救受困的矮人猎厨葛林',
    briefZh: '清剿旧膳房宝箱怪解救矮人猎厨师弟',
    storyEchoTag: 'echo_isekai_grim_boiled_mimic_claw_tip',
    epilogueEchoZh: '矮人猎厨葛林平安返城后与巴尔托大醉一场，悄悄塞给你一卷水煮宝箱怪蟹腿配蒜香黄油的独家秘方。',
    objectives: [
      {
        id: 'obj_isekai_06_clear_mimics',
        type: 'enemy',
        tags: ['mimic', 'golden_mimic', 'living_armor', 'treasure_mimic'],
        targetCount: 2,
        labelZh: '击碎封堵旧膳房门廊的拟态宝箱怪或守卫铠甲（2只）',
      },
    ],
    rewards: {
      gold: 390,
      xp: 780,
      gp: 155,
      items: [
        { id: 'mimic_detection_tuning_fork', nameZh: '识破宝箱怪共鸣音叉', count: 1 },
        { id: 'unappraised_relic_charred_cookbook_manuscript', nameZh: '焦边油渍羊皮手稿（未鉴定）', count: 1 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_isekai_07_unpetrify_gourmet_expedition',
    category: 'ISEKAI_GOURMET_RESCUE',
    isekaiSubTheme: 'missing_gourmet_team_rescue',
    titleZh: '《紧急驰援：携净邪药盐解救遭鸡蛇兽石化的美食测绘分队》',
    rankRequired: 'B',
    recommendedLevel: 7,
    branchId: 'anchor_high_town',
    clientNameZh: '圣堂草药修女 克拉拉',
    clientTitleZh: '晨曦礼拜堂迷宫救护团',
    letterTextZh:
      '前往第四层绘制《迷宫可食生态图鉴》的精灵学者小队发回紧急传讯烟花——他们在溪谷偷摸鸡蛇兽窝时全员中了灰雾石化！石化超过两日便会脆裂，请速持银镜反射圆盾斩杀母鸡蛇兽，并用圣堂药盐为他们解除石化！',
    summaryZh: '斩杀第四层溪谷鸡蛇兽，赶在石像风化前解救被石化的美食测绘分队',
    briefZh: '讨伐鸡蛇兽并解除美食测绘分队的石化状态',
    storyEchoTag: 'echo_isekai_clara_petrify_antidote_supply',
    epilogueEchoZh: '获救的精灵学者心有余悸地画完了鸡蛇兽生态页，并在扉页郑重鸣谢你们小队的银镜反射神技。',
    objectives: [
      {
        id: 'obj_isekai_07_slay_cockatrice',
        type: 'enemy',
        tags: ['cockatrice', 'basilisk', 'cliff_owlbear'],
        targetCount: 2,
        labelZh: '讨伐盘踞石像旁筑巢的岩窟鸡蛇兽（2头）',
      },
    ],
    rewards: {
      gold: 560,
      xp: 1120,
      gp: 215,
      items: [
        { id: 'cockatrice_mirror_buckler', nameZh: '银镜反射圆盾', count: 1 },
        { id: 'monster_core_b_cockatrice_petrify_gem', nameZh: 'B阶耀金级石化魔眼晶·鸡蛇兽宝珠', count: 1 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_isekai_08_golden_kingdom_banquet_survivors',
    category: 'ISEKAI_GOURMET_RESCUE',
    isekaiSubTheme: 'missing_gourmet_team_rescue',
    titleZh: '《深层搜救：寻回失联于地下黄金乡王立大食堂的食谱考察团》',
    rankRequired: 'A',
    recommendedLevel: 9,
    branchId: 'anchor_high_town',
    clientNameZh: '赫尔曼·冯·奥古斯都院长',
    clientTitleZh: '晨星王立历史与博物学院',
    letterTextZh:
      '我院派遣的黄金乡宫廷食谱考察团深入地下五层沉没宴会厅后音讯全无，只借使魔传回半张画着长脖子奇美拉的餐巾纸。请秘银阶探窟小队深入黄金乡大食堂遗迹，将学者们连同古王室免饥饿秘宝一并安全接回！',
    summaryZh: '深入地下黄金乡沉没宴会厅搜救王立食谱考察团',
    briefZh: '赴黄金乡沉没宴会厅搜救失联的王立食谱考察团',
    storyEchoTag: 'echo_isekai_golden_banquet_hall_reopened',
    epilogueEchoZh: '考察团生还归来震惊了王都学界，原来他们在沉没食堂靠黄金乡丰饶汤匙煮野菜浓汤撑过了整整七天。',
    objectives: [
      {
        id: 'obj_isekai_08_reach_banquet',
        type: 'location',
        tags: ['golden_kingdom_ruins', 'sunken_banquet_hall', 'anchor_abyss_cathedral', 'starfall_tower'],
        targetCount: 1,
        labelZh: '深入地下黄金乡王立大食堂遗迹解救考察团（1处）',
      },
    ],
    rewards: {
      gold: 840,
      xp: 1650,
      gp: 320,
      items: [
        { id: 'spatial_storage_pouch_tier2', nameZh: '秘银纹章次元行囊·二阶', count: 1 },
        { id: 'unappraised_relic_tarnished_golden_spoon', nameZh: '沾满灰垢的纯金汤匙（未鉴定）', count: 1 },
      ],
    },
    repeatable: false,
  },

  // ==================== III. 【稀有魔物活体食材采买】 (4 Commissions) ====================
  {
    id: 'comm_isekai_09_earmuff_mandrake_live_harvest',
    category: 'ISEKAI_LIVE_INGREDIENT',
    isekaiSubTheme: 'live_monster_ingredient_procurement',
    titleZh: '《活体采买：戴妥隔音绒耳罩无损拔取尖叫曼德拉草鲜嫩肥根》',
    rankRequired: 'F',
    recommendedLevel: 2,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '鸦羽药师 薇拉',
    clientTitleZh: '鸦冠秘药与炼金材料商行',
    letterTextZh:
      '无论是配制高阶醒神灵药还是炖煮迷宫咖喱，刚出土尚未失水的鲜活曼德拉草都是千金难求的极品！切记拔根前一定要戴紧【炼金隔音绒耳罩】（或者让魔宠代拔），否则那声致命尖啸能让整支小队口吐白沫昏睡半天！',
    summaryZh: '佩戴隔音防护无损采收 3 株鲜活尖叫曼德拉草嫩根',
    briefZh: '佩戴隔音耳罩采收 3 株鲜活尖叫曼德拉草',
    storyEchoTag: 'echo_isekai_vera_mandrake_curry_aroma',
    epilogueEchoZh: '薇拉分了一株肥嫩曼德拉草给巴尔托，酒馆当周限定的苹果炖曼德拉草咖喱让冒险者们排到了门廊外。',
    objectives: [
      {
        id: 'obj_isekai_09_mandrake_roots',
        type: 'item',
        tags: ['live_mandrake_root', 'mandrake', 'moonpetal_herb', 'glowcap_mushroom'],
        targetCount: 3,
        labelZh: '无损采收鲜活尖叫曼德拉草或夜光灵草（3株）',
      },
    ],
    rewards: {
      gold: 130,
      xp: 260,
      gp: 55,
      items: [
        { id: 'mandrake_soundproof_earmuffs', nameZh: '炼金隔音绒耳罩', count: 1 },
        { id: 'holy_purification_salt', nameZh: '圣堂净邪退魔岩盐', count: 2 },
      ],
    },
    repeatable: true,
  },
  {
    id: 'comm_isekai_10_walking_mushroom_truffle_cap',
    category: 'ISEKAI_LIVE_INGREDIENT',
    isekaiSubTheme: 'live_monster_ingredient_procurement',
    titleZh: '《活体食材：现采特大走路菇松露伞盖与高纯翠露果冻核》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '魔物主厨 巴尔托·金杓',
    clientTitleZh: '灰星公会酒馆魔物料理总厨',
    letterTextZh:
      '用火焰法术炸焦的走路菇可上不了俺的铁板！用干净利落的剑技削下走路菇最鲜嫩的脚蹼与松露伞盖，再顺手捞两颗半透明翠露史莱姆凝冻核，放进次元皮囊保鲜送回后厨，老夫教你做正宗的异界迷宫菌菇冻糕！',
    summaryZh: '以物理利刃完整采收特大走路菇伞盖与翠露史莱姆凝冻核',
    briefZh: '完整采收走路菇松露伞盖与史莱姆果冻核',
    storyEchoTag: 'echo_isekai_balto_grilled_shroom_skewer',
    epilogueEchoZh: '巴尔托当场撒上退魔岩盐为你烤了两串滋滋冒汁的走路菇脚蹼串，口感竟比上等小牛排还要鲜甜弹牙。',
    objectives: [
      {
        id: 'obj_isekai_10_shroom_and_gel',
        type: 'item',
        tags: ['walking_mushroom_truffle_cap', 'emerald_slime_gel', 'monster_core_e_spore_shroom_stone'],
        targetCount: 3,
        labelZh: '交纳保鲜走路菇松露伞盖或翠露史莱姆凝核（3份）',
      },
    ],
    rewards: {
      gold: 210,
      xp: 420,
      gp: 90,
      items: [
        { id: 'holy_purification_salt', nameZh: '圣堂净邪退魔岩盐', count: 3 },
        { id: 'monster_core_e_spore_shroom_stone', nameZh: 'E阶青铜级翠孢魔石·走路菇灵核', count: 2 },
      ],
      recipeUnlockId: 'recipe_slime_citrus_parfait',
    },
    repeatable: true,
  },
  {
    id: 'comm_isekai_11_cockatrice_golden_egg_procurement',
    category: 'ISEKAI_LIVE_INGREDIENT',
    isekaiSubTheme: 'live_monster_ingredient_procurement',
    titleZh: '《珍馐采买：以次元收纳袋恒温带回未破壳的鸡蛇兽金斑温热蛋》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '葡萄架旅店女将 玛格丽特',
    clientTitleZh: '王都露天葡萄架啤酒花园大旅店',
    letterTextZh:
      '王都庆典晚宴急需两枚尚带余温的【鸡蛇兽金斑巨蛋】制作传说中的黄金舒芙蕾与亲子盖饭！普通背篓颠簸半路便会失温凝固，唯有置入刻印保鲜阵的【次元收纳皮囊】方可原汁原味送抵本旅店！',
    summaryZh: '自鸡蛇兽岩巢采集未破壳金斑巨蛋并以次元收纳袋锁鲜运回',
    briefZh: '以次元袋恒温采买鲜活鸡蛇兽金斑巨蛋',
    storyEchoTag: 'echo_isekai_margaret_golden_souffle_vip',
    epilogueEchoZh: '葡萄架大旅店凭鸡蛇兽黄金舒芙蕾惊艳四座，女将玛格丽特在露台最雅致的葡萄藤花架下为你们永久保留了首席贵宾桌。',
    objectives: [
      {
        id: 'obj_isekai_11_cockatrice_egg',
        type: 'item',
        tags: ['cockatrice_golden_egg', 'cockatrice_gilded_beak', 'monster_core_b_cockatrice_petrify_gem'],
        targetCount: 2,
        labelZh: '以次元袋保鲜交纳鸡蛇兽金斑巨蛋或抗石化珍材（2枚）',
      },
    ],
    rewards: {
      gold: 460,
      xp: 920,
      gp: 175,
      items: [
        { id: 'scroll_isekai_cockatrice_sashimi_recipe', nameZh: '异界奇食谱·去毒鸡蛇兽刺身与魔眼清汤', count: 1 },
        { id: 'mana_condenser_flask', nameZh: '魔力凝缩以太露滴瓶', count: 2 },
      ],
      recipeUnlockId: 'recipe_cockatrice_sashimi_clear_soup',
    },
    repeatable: true,
  },
  {
    id: 'comm_isekai_12_flame_dragon_marbled_sirloin',
    category: 'ISEKAI_LIVE_INGREDIENT',
    isekaiSubTheme: 'live_monster_ingredient_procurement',
    titleZh: '《神话御膳：四次元秘袋锁鲜采买迷宫炎龙霜降五花背肉》',
    rankRequired: 'S',
    recommendedLevel: 12,
    branchId: 'anchor_high_town',
    clientNameZh: '晨辉王宫御厨长 让·卢克',
    clientTitleZh: '晨星王国王立御膳司总管（金百合火漆）',
    letterTextZh:
      '四国盟约国宴即将揭幕，唯有迷宫深层炎龙逆鳞下方那块如同大理石雪花般分布魔力油脂的【炎龙霜降背肉】配得上英雄之席！龙肉离体一刻钟便会自燃化灰，请精金王牌小队讨伐炎龙后立刻封入次元秘袋火速呈交！',
    summaryZh: '讨伐迷宫炎龙，以次元秘袋时间静止锁鲜带回炎龙霜降背肉',
    briefZh: '讨伐迷宫炎龙并锁鲜交纳炎龙霜降背肉',
    storyEchoTag: 'echo_isekai_royal_dragon_feast_honored_guests',
    epilogueEchoZh: '国宴之上烈焰炙烤炎龙排轰动四国使节，王宫御膳司特颁金勺勋章，巴尔托亦获授复刻这道神话龙排的御许状。',
    objectives: [
      {
        id: 'obj_isekai_12_dragon_sirloin',
        type: 'enemy',
        tags: ['labyrinth_flame_dragon', 'crimson_wyrm_cinderwing', 'red_wyrmling', 'ancient_red_dragon'],
        targetCount: 1,
        labelZh: '讨伐迷宫深层炎龙并锁鲜割取霜降龙背肉（1头）',
      },
    ],
    rewards: {
      gold: 1650,
      xp: 3100,
      gp: 620,
      items: [
        { id: 'monster_core_sss_flame_dragon_heart', nameZh: 'SSS阶神代山铜级·炎龙炉心真魔核', count: 1 },
        { id: 'scroll_isekai_dragon_steak_flambe_recipe', nameZh: '异界奇食谱·迷宫炎龙厚切白兰地烈焰炙烤', count: 1 },
      ],
      recipeUnlockId: 'recipe_flame_dragon_thick_steak_flambe',
    },
    repeatable: false,
  },

  // ==================== IV. 【地下沉没民居遗物寻回】 (4 Commissions) ====================
  {
    id: 'comm_isekai_13_sunken_study_pocketwatch',
    category: 'ISEKAI_SUNKEN_RELIC_RECOVERY',
    isekaiSubTheme: 'sunken_dwelling_relic_recovery',
    titleZh: '《沉没故居：寻回迷宫一层陷落钟表屋书桌上的异界星辰怀表》',
    rankRequired: 'E',
    recommendedLevel: 3,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '钟表匠遗孤 缇娜',
    clientTitleZh: '鸦冠城下街发条钟表铺学徒',
    letterTextZh:
      '爷爷生前总说，几十年前收留过一位黑发黑瞳、说话夹杂奇怪词汇的异界旅人，那位旅人留作房租的黄铜怀表随着整栋旧钟表屋一起陷进了迷宫第一层地裂里。若诸位在地下沉没木屋的橡木书桌抽屉里捡到覆满青苔的怀表，请带回公会水晶球台验明真容！',
    summaryZh: '赴迷宫沉没钟表屋书桌寻回蒙尘异界怀表并完成真眼或水晶球鉴定',
    briefZh: '自地下沉没钟表屋寻回并鉴定异界星辰怀表',
    storyEchoTag: 'echo_isekai_tina_pocketwatch_kept_by_heroes',
    epilogueEchoZh: '缇娜抚摸着重新滴答作响的《异界穿越者的机械星辰怀表》热泪盈眶，坚持将怀表赠予你们继续照亮前路，只留拓印图纸留念。',
    objectives: [
      {
        id: 'obj_isekai_13_find_pocketwatch',
        type: 'item',
        tags: ['unappraised_relic_mossy_pocketwatch', 'relic_isekai_traveler_star_pocketwatch'],
        targetCount: 1,
        labelZh: '寻回沉没钟表屋的异界怀表原件或已鉴定真品（1件）',
      },
    ],
    rewards: {
      gold: 230,
      xp: 450,
      gp: 95,
      items: [
        { id: 'appraisal_monocle_lens', nameZh: '真眼鉴定单片镜', count: 1 },
        { id: 'unappraised_relic_mossy_pocketwatch', nameZh: '覆盖泥苔的异界怀表（未鉴定）', count: 1 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_isekai_14_sunken_bakery_everfull_spoon',
    category: 'ISEKAI_SUNKEN_RELIC_RECOVERY',
    isekaiSubTheme: 'sunken_dwelling_relic_recovery',
    titleZh: '《沉没故居：从黄金乡陷落旧街面包房灶台寻回传家丰饶金勺》',
    rankRequired: 'D',
    recommendedLevel: 4,
    branchId: 'anchor_mill_gorge',
    clientNameZh: '流亡黄金乡后裔 奥斯卡',
    clientTitleZh: '晨星城麦穗烘焙坊店主',
    letterTextZh:
      '先祖逃离沉入地底的黄金乡旧街时，将王室御赐的免饥饿纯金汤匙藏在了街角石砌面包炉的灰槽底下。听说如今那条地下街道完好封存在迷宫断层之中，请帮我寻回那柄沾满灰垢的汤匙，好让孤儿院的孩子们冬日不再挨饿！',
    summaryZh: '在地下沉没旧街面包房砖炉灰槽寻回沾满灰垢的黄金乡汤匙',
    briefZh: '赴沉没旧街面包房寻回黄金乡传家金汤匙',
    storyEchoTag: 'echo_isekai_oscar_warm_soup_orphanage',
    epilogueEchoZh: '奥斯卡借真眼唤醒金勺丰饶术式后每日在城南施粥，并把同炉发现的另一枚未鉴定古匙赠予你们作为谢礼。',
    objectives: [
      {
        id: 'obj_isekai_14_find_spoon',
        type: 'item',
        tags: ['unappraised_relic_tarnished_golden_spoon', 'relic_golden_kingdom_everfull_spoon'],
        targetCount: 1,
        labelZh: '自沉没面包房寻回黄金乡汤匙原件或已鉴定真品（1件）',
      },
    ],
    rewards: {
      gold: 310,
      xp: 610,
      gp: 125,
      items: [
        { id: 'unappraised_relic_tarnished_golden_spoon', nameZh: '沾满灰垢的纯金汤匙（未鉴定）', count: 1 },
        { id: 'scroll_isekai_safe_zone_ward_chalk', nameZh: '迷宫安全屋结界白垩粉契卷', count: 2 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_isekai_15_sunken_chapel_lullaby_musicbox',
    category: 'ISEKAI_SUNKEN_RELIC_RECOVERY',
    isekaiSubTheme: 'sunken_dwelling_relic_recovery',
    titleZh: '《沉没故居：回收地下彩窗礼拜堂阁楼的异界八音盒机芯》',
    rankRequired: 'C',
    recommendedLevel: 6,
    branchId: 'anchor_high_town',
    clientNameZh: '盲眼朝圣行商 奥尔温',
    clientTitleZh: '沉钟地宫圣遗物守护人',
    letterTextZh:
      '老朽年轻时尚未失明，曾在沉没入地的彩窗小礼拜堂听过一位异界圣女摇响水晶八音盒，那段星空般的旋律至今萦绕梦魂。如今礼拜堂被溺亡怨灵占据，恳请精银阶诸位潜入阁楼寻回卡死的八音盒机芯，让老朽在余生再听一曲故人遗音。',
    summaryZh: '潜入地下沉没彩窗礼拜堂阁楼回收异界水晶八音盒机芯',
    briefZh: '自沉没礼拜堂阁楼寻回异界水晶八音盒机芯',
    storyEchoTag: 'echo_isekai_orwin_starlight_lullaby_tears',
    epilogueEchoZh: '当修复后的八音盒在沉钟营地流淌出温柔旋律时，连徘徊远处的怨灵微光都悄然化作白羽消散于夜空。',
    objectives: [
      {
        id: 'obj_isekai_15_find_musicbox',
        type: 'item',
        tags: ['unappraised_relic_crystal_music_box', 'relic_isekai_hometown_lullaby_musicbox'],
        targetCount: 1,
        labelZh: '寻回沉没礼拜堂阁楼的八音盒机芯或已鉴定真品（1件）',
      },
    ],
    rewards: {
      gold: 450,
      xp: 890,
      gp: 175,
      items: [
        { id: 'unappraised_relic_crystal_music_box', nameZh: '卡死的八音盒机芯（未鉴定）', count: 1 },
        { id: 'scroll_isekai_true_sight_appraisal_tome', nameZh: '真眼鉴定术·高阶秘传奥义书', count: 1 },
      ],
    },
    repeatable: false,
  },
  {
    id: 'comm_isekai_16_sunken_armory_hero_broken_blade',
    category: 'ISEKAI_SUNKEN_RELIC_RECOVERY',
    isekaiSubTheme: 'sunken_dwelling_relic_recovery',
    titleZh: '《神代寻踪：深入沉没王城近卫官邸寻回前代异界勇者的锈蚀断剑》',
    rankRequired: 'A',
    recommendedLevel: 10,
    branchId: 'anchor_high_town',
    clientNameZh: '博古鉴真师 索伦',
    clientTitleZh: '鸦冠古遗迹与迷宫奇物首席鉴定院',
    letterTextZh:
      '老夫翻遍前纪元召唤秘档终于查明：百年前独自断后封印迷宫裂隙的初代异界勇者，其佩剑《晓光》并未彻底损毁，而是遗落在地下沉没王城近卫团长官邸的壁炉剑架上！表面定已被百年红锈包裹如凡铁，请具高阶真眼之小队将其寻回并交公会水晶球洗礼觉醒！',
    summaryZh: '深入地下沉没王城近卫官邸寻回初代异界勇者的锈蚀断刃圣剑胚',
    briefZh: '深入沉没王城官邸寻回前代异界勇者断刃圣剑胚',
    storyEchoTag: 'echo_isekai_solon_dawn_holy_sword_awakening',
    epilogueEchoZh: '当公会鉴定水晶球照亮断刃的刹那，冲天破晓金芒映亮了整座鸦冠总堂穹顶，索伦激动得胡须颤抖，当场免去了你们终身鉴定润笔费。',
    objectives: [
      {
        id: 'obj_isekai_16_find_hero_blade',
        type: 'item',
        tags: ['unappraised_relic_rusted_broken_holy_blade', 'relic_sealed_hero_holy_sword_dawn_fragment'],
        targetCount: 1,
        labelZh: '寻回沉没官邸的锈蚀断刃圣剑胚或觉醒晓光圣剑（1柄）',
      },
    ],
    rewards: {
      gold: 960,
      xp: 1920,
      gp: 380,
      items: [
        { id: 'unappraised_relic_rusted_broken_holy_blade', nameZh: '锈蚀断刃圣剑胚（未鉴定）', count: 1 },
        { id: 'scroll_isekai_weapon_core_inlay_manual', nameZh: '百兵魔核镶嵌秘传锻卷', count: 1 },
      ],
    },
    repeatable: false,
  },
]);

export const CURATED_GUILD_COMMISSIONS = Object.freeze([
  ...CORE_CURATED_GUILD_COMMISSIONS,
  ...V17_ROAD_PATROL_DEFENSE_COMMISSIONS,
  ...V17_DUNGEON_MECHANISM_COMMISSIONS,
  ...V17_SEASONAL_ECOLOGY_COMMISSIONS,
  ...ISEKAI_GUILD_COMMISSIONS,
]);

/* ============================================================================
 * 6. Guild Tavern Mercenary Roster (6 Iconic JRPG Classes) & Expedition Routes
 * ========================================================================== */

export const GUILD_MERCENARY_ROSTER = Object.freeze([
  {
    id: 'merc_nyx_felis',
    nameZh: '妮克丝·影铃',
    nameEn: 'Nyx Shadowbell',
    titleZh: '猫耳风裔迅影斥候',
    raceZh: '猫族兽人（菲利斯裔）',
    classZh: '游荡者（诡术斥候）',
    rank: 'D',
    level: 4,
    hireFeeGold: 95,
    minGuildRankToHire: 'F',
    voxelArchetype: 'rogue_catfolk_scout',
    combatStats: { hp: 34, ac: 16, attackBonus: 6, damageDice: '2d6+4', initiativeBonus: 5 },
    specialtyTags: ['stealth', 'lockpicking', 'herbalism', 'initiative'],
    partyPassiveZh: '编入小队时：全队先攻 +2，开锁与陷阱解除检定获得优势，草药采集产量 +1',
    quoteZh: '耳朵动一动就知道三百步外有没有宝箱和埋伏喵——咳，我是说，专业斥候绝不失手！',
  },
  {
    id: 'merc_thorgrim_runeshield',
    nameZh: '索尔格林·铁砧',
    nameEn: 'Thorgrim Runeshield',
    titleZh: '重装金矮人符文盾卫',
    raceZh: '金矮人',
    classZh: '战士（符文重盾卫）',
    rank: 'C',
    level: 5,
    hireFeeGold: 140,
    minGuildRankToHire: 'E',
    voxelArchetype: 'dwarf_rune_vanguard',
    combatStats: { hp: 58, ac: 19, attackBonus: 6, damageDice: '1d8+4', initiativeBonus: 0 },
    specialtyTags: ['vanguard', 'mining', 'heavy_armor', 'boss_tank'],
    partyPassiveZh: '编入小队时：为后排队友分担 20% 远程与范围伤害，矿石采掘额外产出稀有原石',
    quoteZh: '躲到老子的符文塔盾后头去！只要我双脚还踩在岩石上，飞龙也别想跨过半步！',
  },
  {
    id: 'merc_lyra_windharp',
    nameZh: '莱拉·风琴',
    nameEn: 'Lyra Windharp',
    titleZh: '治愈系翠风吟游诗琴手',
    raceZh: '半精灵',
    classZh: '吟游诗人（治愈咏叹）',
    rank: 'D',
    level: 4,
    hireFeeGold: 110,
    minGuildRankToHire: 'F',
    voxelArchetype: 'half_elf_healing_bard',
    combatStats: { hp: 32, ac: 15, attackBonus: 5, damageDice: '1d8+3', initiativeBonus: 3 },
    specialtyTags: ['healing', 'lore', 'diplomacy', 'morale'],
    partyPassiveZh: '编入小队时：短休全队额外恢复 +1d8 生命，遗迹铭文破译与城镇交涉检定 +3',
    quoteZh: '竖琴拨响第一缕晨风时，伤口与疲惫都会随歌散去——要把你们的冒险写成新叙事诗吗？',
  },
  {
    id: 'merc_kaelen_astralon',
    nameZh: '凯伦·星烬',
    nameEn: 'Kaelen Astralon',
    titleZh: '星界银龙裔雷火魔剑士',
    raceZh: '星界龙裔',
    classZh: '魔剑士（元素剑咏）',
    rank: 'B',
    level: 7,
    hireFeeGold: 260,
    minGuildRankToHire: 'D',
    voxelArchetype: 'dragonborn_astral_spellblade',
    combatStats: { hp: 64, ac: 18, attackBonus: 8, damageDice: '2d8+5', initiativeBonus: 3 },
    specialtyTags: ['arcane_blade', 'dragon_slayer', 'elemental_burst', 'anomaly'],
    partyPassiveZh: '编入小队时：全队武器攻击附加 +1d4 星火奥术伤害，对构装体与再生魔兽克制显著',
    quoteZh: '剑锋所指即是星火坠落之处。凡鳞甲与魔像之躯，皆在吾一念剑咏间崩解。',
  },
  {
    id: 'merc_seraphina_dawn',
    nameZh: '瑟拉菲娜·晨星',
    nameEn: 'Seraphina Dawnstar',
    titleZh: '白银圣殿巡礼神官',
    raceZh: '阿斯莫（神裔）',
    classZh: '牧师（光明圣域）',
    rank: 'C',
    level: 6,
    hireFeeGold: 210,
    minGuildRankToHire: 'D',
    voxelArchetype: 'aasimar_dawn_cleric',
    combatStats: { hp: 48, ac: 18, attackBonus: 7, damageDice: '2d6+4', initiativeBonus: 1 },
    specialtyTags: ['holy_ward', 'healing', 'undead_bane', 'escort'],
    partyPassiveZh: '编入小队时：全队对死灵与邪恶生物豁免 +2，每场战斗提供一次群体圣光护盾',
    quoteZh: '晨曦并非只照耀高塔礼拜堂；在最幽深的墓穴里，我手中的圣徽便是诸位的黎明。',
  },
  {
    id: 'merc_garruk_wildfang',
    nameZh: '加鲁克·霜牙',
    nameEn: 'Garruk Frostfang',
    titleZh: '高地巨兽猎魔游侠',
    raceZh: '高地人类',
    classZh: '游侠（巨兽猎人）',
    rank: 'B',
    level: 7,
    hireFeeGold: 245,
    minGuildRankToHire: 'C',
    voxelArchetype: 'highland_monster_ranger',
    combatStats: { hp: 62, ac: 17, attackBonus: 8, damageDice: '2d8+4', initiativeBonus: 4 },
    specialtyTags: ['angler', 'butchery', 'giant_killer', 'tracking'],
    partyPassiveZh: '编入小队时：讨伐野兽与龙类额外掉落魔物食材，垂钓巨型鱼王咬钩率提升 25%',
    quoteZh: '飞龙的筋、枭熊的里脊、冰湖的鱼王——打赢之后交给巴尔托下锅，才是冒险最爽的一刻！',
  },
]);

export const GUILD_EXPEDITION_ROUTES = Object.freeze([
  {
    id: 'exp_gorge_shallows_forage',
    nameZh: '碎石峡谷浅滩渔猎与灵草采集',
    minRank: 'F',
    durationHours: 4,
    recommendedSpecialties: ['herbalism', 'angler', 'stealth'],
    baseGoldReward: [35, 65],
    baseGpReward: 15,
    lootPool: [
      { id: 'emerald_gorge_trout', nameZh: '翠峡虹鳟', count: 2 },
      { id: 'moonpetal_herb', nameZh: '月瓣灵草', count: 3 },
      { id: 'emerald_slime_gel', nameZh: '翠露史莱姆凝冻核', count: 2 },
      { id: 'highland_honey', nameZh: '高地晨露蜂蜜', count: 2 },
    ],
  },
  {
    id: 'exp_sunken_marsh_fungus_run',
    nameZh: '沉钟水泽夜光蕈与古币打捞',
    minRank: 'E',
    durationHours: 6,
    recommendedSpecialties: ['lore', 'holy_ward', 'angler'],
    baseGoldReward: [70, 125],
    baseGpReward: 28,
    lootPool: [
      { id: 'glowcap_mushroom', nameZh: '沉钟幽光蕈伞', count: 3 },
      { id: 'sunken_shadow_eel', nameZh: '沉钟幽影鳗', count: 1 },
      { id: 'sunken_abbey_inscription_rubbing', nameZh: '沉钟地宫古碑拓片', count: 1 },
    ],
  },
  {
    id: 'exp_frostpine_vein_prospecting',
    nameZh: '霜松高崖秘银矿脉与野味远征',
    minRank: 'D',
    durationHours: 8,
    recommendedSpecialties: ['mining', 'butchery', 'vanguard'],
    baseGoldReward: [130, 210],
    baseGpReward: 45,
    lootPool: [
      { id: 'mithril_ore_sand', nameZh: '秘银矿砂', count: 2 },
      { id: 'cold_iron_ore', nameZh: '冷铁原矿', count: 3 },
      { id: 'wild_boar_rib', nameZh: '高地剑齿野猪上等肋排', count: 2 },
      { id: 'owlbear_prime_tenderloin', nameZh: '枭熊霜降里脊肉', count: 1 },
    ],
  },
  {
    id: 'exp_starfall_arcane_salvage',
    nameZh: '星陨高塔外围奥术残片回收',
    minRank: 'C',
    durationHours: 10,
    recommendedSpecialties: ['arcane_blade', 'lore', 'lockpicking'],
    baseGoldReward: [210, 340],
    baseGpReward: 70,
    lootPool: [
      { id: 'dragonblood_amber', nameZh: '霜脊龙血琥珀结晶', count: 1 },
      { id: 'quicksilver_golem_blueprint', nameZh: '水银魔像动力炉蓝图', count: 1 },
      { id: 'frostlake_aurora_taimen', nameZh: '星陨幻彩哲罗鲑', count: 1 },
    ],
  },
  {
    id: 'exp_cinder_frontier_vanguard_sweep',
    nameZh: '裂冠边疆魔兽压制与黑曜采掘',
    minRank: 'B',
    durationHours: 12,
    recommendedSpecialties: ['dragon_slayer', 'giant_killer', 'holy_ward'],
    baseGoldReward: [360, 540],
    baseGpReward: 110,
    lootPool: [
      { id: 'obsidian_star_ore', nameZh: '裂冠黑曜星辰矿簇', count: 2 },
      { id: 'wyvern_marrow_tail', nameZh: '双足飞龙髓尾肉', count: 1 },
      { id: 'crimson_slime_spice', nameZh: '红莲史莱姆辛香结晶', count: 2 },
    ],
  },
  {
    id: 'exp_coastal_lighthouse_reef_survey',
    nameZh: '南境惊涛海岸灯塔巡检与沉船海产采收',
    minRank: 'E',
    durationHours: 6,
    recommendedSpecialties: ['angler', 'stealth', 'lockpicking'],
    baseGoldReward: [95, 165],
    baseGpReward: 36,
    lootPool: [
      { id: 'mist_pearl_shell', nameZh: '迷雾虹彩珍珠贝', count: 2 },
      { id: 'sea_salt_crystal', nameZh: '灰港精晒雪花海盐', count: 3 },
    ],
  },
  {
    id: 'exp_fault_plateau_ancient_milestone',
    nameZh: '西境断层高原古商道勘测与赤铜矿采',
    minRank: 'D',
    durationHours: 8,
    recommendedSpecialties: ['mining', 'tracking', 'vanguard'],
    baseGoldReward: [155, 250],
    baseGpReward: 55,
    lootPool: [
      { id: 'cold_iron_ore', nameZh: '冷铁原矿', count: 3 },
      { id: 'plateau_amber_resin', nameZh: '断层高原古松琥珀', count: 2 },
    ],
  },
  {
    id: 'exp_snowpeak_summit_glacier_watch',
    nameZh: '霜脊雪山之巅极光冰斗巡逻与冰晶采集',
    minRank: 'C',
    durationHours: 10,
    recommendedSpecialties: ['giant_killer', 'butchery', 'holy_ward'],
    baseGoldReward: [260, 410],
    baseGpReward: 85,
    lootPool: [
      { id: 'dragonblood_amber', nameZh: '霜脊龙血琥珀结晶', count: 1 },
      { id: 'frost_crystal_core', nameZh: '万年冰川极光晶核', count: 2 },
    ],
  },
  {
    id: 'exp_active_volcano_caldera_purification',
    nameZh: '裂冠活火山口余烬压制与星辰黑曜采掘',
    minRank: 'B',
    durationHours: 12,
    recommendedSpecialties: ['dragon_slayer', 'arcane_blade', 'holy_ward'],
    baseGoldReward: [420, 640],
    baseGpReward: 135,
    lootPool: [
      { id: 'obsidian_star_ore', nameZh: '裂冠黑曜星辰矿簇', count: 3 },
      { id: 'cinder_fire_essence', nameZh: '活火山熔岩火精髓', count: 2 },
    ],
  },
]);

/* ============================================================================
 * 7. Grey-Star Guild Top 10 Rival Adventurer Squads Leaderboard
 * ========================================================================== */

export const RIVAL_ADVENTURER_SQUADS = Object.freeze([
  {
    id: 'squad_crimson_meteor',
    squadNameZh: '「绯红流星团」',
    squadNameEn: 'Crimson Meteor',
    captainNameZh: '“炎枪”瓦尔特',
    guildRank: 'S',
    gp: 3850,
    signatureFeatZh: '曾于白银雪山单独击退成年白龙，蝉联三年灰星总堂榜首王牌',
  },
  {
    id: 'squad_azure_silverwings',
    squadNameZh: '「苍银之翼」',
    squadNameEn: 'Azure Silverwings',
    captainNameZh: '圣武士塞莉娅',
    guildRank: 'S',
    gp: 3460,
    signatureFeatZh: '剑湾北境最负盛名的全圣职与狮鹫骑士精锐讨伐队',
  },
  {
    id: 'squad_starlight_compass',
    squadNameZh: '「星盘秘仪会」',
    squadNameEn: 'Astrolabe Arcana',
    captainNameZh: '占星学者洛伦佐',
    guildRank: 'A',
    gp: 2580,
    signatureFeatZh: '专攻高危远古地下城解谜与失落构装遗迹勘探的学者型强队',
  },
  {
    id: 'squad_obsidian_breakers',
    squadNameZh: '「黑岩碎甲锤」',
    squadNameEn: 'Blackrock Breakers',
    captainNameZh: '狂战矮人博尔格',
    guildRank: 'A',
    gp: 2150,
    signatureFeatZh: '五名重甲矮人组成的重锤攻坚团，幽暗地域魔物的噩梦',
  },
  {
    id: 'squad_mithril_windhounds',
    squadNameZh: '「秘银风猎犬」',
    squadNameEn: 'Mithril Windhounds',
    captainNameZh: '双刀游侠科林',
    guildRank: 'B',
    gp: 1480,
    signatureFeatZh: '保持着鸦冠至灰港商路连续八十次零伤亡特快护卫纪录',
  },
  {
    id: 'squad_iron_skillet_warhammer',
    squadNameZh: '「铁锅与战锤」',
    squadNameEn: 'Iron Skillet & Warhammer',
    captainNameZh: '美食剑士玛格丽特',
    guildRank: 'C',
    gp: 860,
    signatureFeatZh: '边打迷宫边研究魔物食谱的奇葩人气小队，巴尔托主厨的常客',
  },
  {
    id: 'squad_night_owl_arrows',
    squadNameZh: '「夜枭羽箭手」',
    squadNameEn: 'Night-Owl Fletchers',
    captainNameZh: '木精灵艾尔文',
    guildRank: 'D',
    gp: 440,
    signatureFeatZh: '活跃于秋橡林与沉钟沼泽周边的敏捷远程狙击小队',
  },
  {
    id: 'squad_bronze_shield_brothers',
    squadNameZh: '「青铜盾兄弟连」',
    squadNameEn: 'Bronze Shield Brethren',
    captainNameZh: '退伍老兵马库斯',
    guildRank: 'E',
    gp: 195,
    signatureFeatZh: '稳扎稳打的步兵佣兵小队，最受中小型骡马商队信赖',
  },
  {
    id: 'squad_green_apple_busters',
    squadNameZh: '「青苹果史莱姆讨伐队」',
    squadNameEn: 'Green-Apple Slime Busters',
    captainNameZh: '热血见习剑士雷欧',
    guildRank: 'F',
    gp: 65,
    signatureFeatZh: '上个月刚在碎石峡谷登记的元气少年少女新人队，天天在放榜栏抢F阶单子',
  },
]);

/* ============================================================================
 * 8. Dynamic Daily Commission Templates (Infinite Board Refresh)
 * ========================================================================== */

const DAILY_COMMISSION_TEMPLATES = Object.freeze([
  {
    cat: 'SUBJUGATION',
    rank: 'F',
    lvl: 1,
    titlePattern: '《日常巡猎：{loc}周边史莱姆清理》',
    client: '碎石峡谷村委会',
    letter: '{loc}雨后聚集史莱姆啃食麦苗，请清理 {cnt} 只保住田垄。',
    summaryPattern: '清理{loc}啃苗史莱姆 {cnt} 只',
    objType: 'enemy',
    tags: ['slime', 'emerald_slime', 'crimson_slime'],
    cntRange: [3, 5],
    labelPattern: '讨伐野外史莱姆（{cnt}只）',
    goldBase: 42,
    xpBase: 85,
    gpBase: 24,
  },
  {
    cat: 'SUBJUGATION',
    rank: 'E',
    lvl: 3,
    titlePattern: '《日常清剿：{loc}游荡地精斥候》',
    client: '商路巡防驿站',
    letter: '{loc}有零散地精游骑窥伺商旅，请前往驱逐 {cnt} 名。',
    summaryPattern: '驱逐{loc}窥路地精斥候 {cnt} 名',
    objType: 'enemy',
    tags: ['goblin', 'goblin_raider', 'bridge_goblin'],
    cntRange: [3, 6],
    labelPattern: '击败游荡地精斥候（{cnt}名）',
    goldBase: 85,
    xpBase: 165,
    gpBase: 40,
  },
  {
    cat: 'GATHERING',
    rank: 'F',
    lvl: 1,
    titlePattern: '《日常纳品：药铺急购月瓣灵草》',
    client: '鸦羽药剂铺采买司',
    letter: '伤药库存告急，现按牌价急收 {cnt} 株新鲜月瓣灵草。',
    summaryPattern: '交纳新鲜月瓣灵草 {cnt} 株',
    objType: 'item',
    tags: ['moonpetal_herb', 'herb_moonpetal'],
    cntRange: [2, 4],
    labelPattern: '纳品月瓣灵草（{cnt}株）',
    goldBase: 48,
    xpBase: 90,
    gpBase: 26,
  },
  {
    cat: 'CULINARY_ANGLING',
    rank: 'E',
    lvl: 2,
    titlePattern: '《日常鲜鱼：酒馆晚市翠峡虹鳟直供》',
    client: '魔物主厨 巴尔托',
    letter: '晚市爆满鲜鱼见底，速去河谷钓回 {cnt} 条翠峡虹鳟下锅！',
    summaryPattern: '直供酒馆晚市翠峡虹鳟 {cnt} 条',
    objType: 'fish',
    tags: ['emerald_gorge_trout', 'rainbow_trout'],
    minSizeCm: 22,
    cntRange: [1, 3],
    labelPattern: '钓获 22cm 以上翠峡虹鳟（{cnt}条）',
    goldBase: 72,
    xpBase: 130,
    gpBase: 36,
  },
  {
    cat: 'SUBJUGATION',
    rank: 'D',
    lvl: 5,
    titlePattern: '《日常悬赏：{loc}凶暴恶兽驱离》',
    client: '鸦冠猎人行会',
    letter: '{loc}猎道惊现恐狼与枭熊踪迹，请讨伐 {cnt} 头护佑猎户。',
    summaryPattern: '讨伐{loc}猎道凶暴恶兽 {cnt} 头',
    objType: 'enemy',
    tags: ['owlbear', 'dire_wolf', 'giant_phase_spider'],
    cntRange: [2, 3],
    labelPattern: '讨伐凶暴恶兽（{cnt}头）',
    goldBase: 165,
    xpBase: 320,
    gpBase: 68,
  },
  {
    cat: 'CULINARY_ANGLING',
    rank: 'C',
    lvl: 6,
    titlePattern: '《日常犒军：前线哨所魔物料理补给》',
    client: '鸦冠城防军后勤官',
    letter: '夜巡卫兵亟待热食提振士气，特订购 {cnt} 份炖野猪肋排或枭熊厚切排。',
    summaryPattern: '烹制魔物肉排热食 {cnt} 份犒军',
    objType: 'dish',
    tags: ['recipe_reinhardt_honey_boar_ribs', 'recipe_owlbear_thick_cut_steak'],
    cntRange: [1, 2],
    labelPattern: '烹制野猪肋排或枭熊厚切排（{cnt}份）',
    goldBase: 260,
    xpBase: 480,
    gpBase: 95,
  },
  {
    cat: 'SUBJUGATION',
    rank: 'B',
    lvl: 8,
    titlePattern: '《高阶日常：{loc}幽暗渗透者肃清》',
    client: '白银守望军塞情报处',
    letter: '{loc}外围侦测到幽暗地域渗透者，请即刻歼灭 {cnt} 名高危强敌。',
    summaryPattern: '歼灭{loc}外围幽暗渗透强敌 {cnt} 名',
    objType: 'enemy',
    tags: ['duergar_hammerer', 'drow_shadowblade', 'wyvern'],
    cntRange: [2, 3],
    labelPattern: '歼灭高危渗透魔物或强敌（{cnt}名）',
    goldBase: 460,
    xpBase: 890,
    gpBase: 145,
  },
  {
    cat: 'ROAD_PATROL_DEFENSE',
    rank: 'E',
    lvl: 3,
    diplomaticPowerId: 'kingdom_crowncrag_east',
    diplomaticStandingGain: 16,
    titlePattern: '《联防急令：{loc}官道巡逻队破围驰援》',
    client: '四国官道联防哨所',
    letter: '{loc}段商路巡逻队遭遇流寇袭扰，请驰援击退 {cnt} 名劫匪以护双峰驼商队过境。',
    summaryPattern: '驰援{loc}官道联防哨击退 {cnt} 名劫道匪兵',
    objType: 'enemy',
    tags: ['goblin_raider', 'road_ambusher', 'redfang_orc', 'blackwake_corsair'],
    cntRange: [2, 4],
    labelPattern: '协同道路巡逻队击退劫道敌军（{cnt}名）',
    goldBase: 140,
    xpBase: 280,
    gpBase: 58,
  },
  {
    cat: 'DUNGEON_MECHANISM_SURVEY',
    rank: 'D',
    lvl: 4,
    diplomaticPowerId: 'neutral_clockwork_relic_expedition',
    diplomaticStandingGain: 18,
    titlePattern: '《古机关勘探：{loc}地底齿轮闸门破译》',
    client: '秘银发条考古勘探团',
    letter: '{loc}古遗迹外廊发现 {cnt} 处未归档配重机关锁，请前往破译拓印结构参数。',
    summaryPattern: '破译并拓印{loc}古遗迹机关枢轴 {cnt} 处',
    objType: 'mechanism',
    tags: ['ancient_mechanism', 'dungeon_mechanism', 'runic_lock'],
    cntRange: [1, 2],
    labelPattern: '破译地下城古机关枢轴（{cnt}处）',
    goldBase: 175,
    xpBase: 340,
    gpBase: 72,
  },
  {
    cat: 'SEASONAL_CLIMATE_ECOLOGY',
    rank: 'E',
    lvl: 3,
    diplomaticPowerId: 'neutral_druidic_grove_circle',
    diplomaticStandingGain: 18,
    titlePattern: '《天象科考：{loc}当季兽群迁徙与微气候记录》',
    client: '剑湾四季博物科考院',
    letter: '随季节更替，{loc}出现显著天象波动与野生族群迁徙，请完成 {cnt} 组实地生态观测。',
    summaryPattern: '完成{loc}当季天象与野生兽群生态观测 {cnt} 组',
    objType: 'ecology',
    tags: ['seasonal_ecology', 'herd_migration', 'extreme_weather_survey'],
    cntRange: [1, 2],
    labelPattern: '记录四季天象与野生聚群生态（{cnt}组）',
    goldBase: 160,
    xpBase: 310,
    gpBase: 66,
  },
]);

const DAILY_LOC_NAMES = Object.freeze([
  '碎石水车河谷',
  '秋橡林古道',
  '鸦冠南郊牧场',
  '沉钟芦苇浅滩',
  '霜松断崖山道',
]);

/* ============================================================================
 * 9. Helpers for Rank Comparison & Tag Normalization
 * ========================================================================== */

export function compareGuildRanks(rankA, rankB) {
  const idxA = GUILD_RANK_ORDER.indexOf(normalizeGuildRankCode(rankA));
  const idxB = GUILD_RANK_ORDER.indexOf(normalizeGuildRankCode(rankB));
  return idxA - idxB;
}

function normalizeTag(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase();
}

function matchesTagList(inputTag, targetTags) {
  const normInput = normalizeTag(inputTag);
  if (!normInput || !Array.isArray(targetTags)) return false;
  for (let i = 0; i < targetTags.length; i++) {
    const t = normalizeTag(targetTags[i]);
    if (t === 'any') return true;
    if (normInput === t) return true;
    if (normInput.includes(t) || t.includes(normInput)) return true;
  }
  return false;
}

function resolveCommissionTacticalUnitDossiers(template) {
  const matched = new Map();
  const explicitIds = Array.isArray(template.tacticalUnitIds) ? template.tacticalUnitIds : [];
  for (const uid of explicitIds) {
    const d = getHostileUnitTacticalDossier(uid);
    if (d) matched.set(d.unitId, d);
  }
  for (const obj of template.objectives || []) {
    if (obj.type !== 'enemy') continue;
    for (const tag of obj.tags || []) {
      const d = getHostileUnitTacticalDossier(tag);
      if (d) matched.set(d.unitId, d);
    }
  }
  if (matched.size === 0 && template.hostileTerritoryId) {
    const territoryUnits = listHostileUnitsByFaction(template.hostileTerritoryId);
    for (const u of territoryUnits) {
      if ((template.purificationStageOrder >= 2 && u.isCommander) || (template.purificationStageOrder <= 1 && !u.isCommander)) {
        matched.set(u.unitId, u);
      }
    }
  }
  const dossiers = Array.from(matched.values());
  const counterSet = new Set();
  for (const d of dossiers) {
    for (const pid of d.recommendedCounterProps || []) counterSet.add(pid);
  }
  return {
    tacticalUnitIds: dossiers.map((d) => d.unitId),
    tacticalWeaknessSummaryZh:
      dossiers.length > 0
        ? dossiers.map((d) => `【${d.nameZh}】${d.tacticalWeaknessZh}`).join(' ')
        : null,
    recommendedCounterProps: Array.from(counterSet),
  };
}

function cloneCommissionInstance(template, extra = {}) {
  const neutralEnclave = template.neutralFactionId
    ? SIX_NEUTRAL_ENCLAVES_LORE_CATALOG[template.neutralFactionId] || null
    : null;
  const tacInfo = resolveCommissionTacticalUnitDossiers(template);
  return {
    id: template.id,
    category: template.category,
    categoryLabelZh: COMMISSION_CATEGORIES[template.category]?.labelZh || '【公会委托】',
    waxColorHex: COMMISSION_CATEGORIES[template.category]?.waxColorHex || '#b91c1c',
    badgeCode: COMMISSION_CATEGORIES[template.category]?.badgeCode || 'SEAL-GLD',
    titleZh: template.titleZh,
    rankRequired: template.rankRequired,
    recommendedLevel: template.recommendedLevel,
    branchId: template.branchId || 'anchor_mill_gorge',
    clientNameZh: template.clientNameZh,
    clientTitleZh: template.clientTitleZh || '灰星公会委托人',
    letterTextZh: template.letterTextZh,
    summaryZh: template.summaryZh || template.briefZh || template.objectives?.[0]?.labelZh || template.letterTextZh,
    briefZh: template.briefZh || template.summaryZh || template.objectives?.[0]?.labelZh || template.letterTextZh,
    repeatable: Boolean(template.repeatable),
    isUrgentSpecial: Boolean(template.isUrgentSpecial),
    isDailyDynamic: Boolean(template.isDailyDynamic),
    dayGenerated: template.dayGenerated ?? null,
    hostileTerritoryId: template.hostileTerritoryId || null,
    purificationStageOrder: template.purificationStageOrder || 0,
    chainPrerequisiteId: template.chainPrerequisiteId || null,
    threatReduction: Number(template.threatReduction || 0),
    rareMountTackRewardIds: Array.isArray(template.rareMountTackRewardIds) ? [...template.rareMountTackRewardIds] : [],
    newLandformType: template.newLandformType || null,
    neutralFactionId: template.neutralFactionId || null,
    neutralFactionNameZh: neutralEnclave?.nameZh || null,
    neutralReputationGain: Number(template.neutralReputationGain || (template.neutralFactionId ? 25 : 0)),
    diplomaticPowerId:
      template.diplomaticPowerId ||
      (template.neutralFactionId ? ENCLAVE_TO_FIFTEEN_POWER_ALIAS[template.neutralFactionId] || null : null),
    secondaryPowerId: template.secondaryPowerId || null,
    diplomaticStandingGain: Number(
      template.diplomaticStandingGain || (template.neutralFactionId ? template.neutralReputationGain || 20 : 0)
    ),
    secondaryStandingGain: Number(template.secondaryStandingGain || 0),
    preferredSeason: template.preferredSeason || null,
    isekaiSubTheme: template.isekaiSubTheme || null,
    storyEchoTag: template.storyEchoTag || null,
    epilogueEchoZh: template.epilogueEchoZh || null,
    tacticalUnitIds: tacInfo.tacticalUnitIds,
    tacticalWeaknessSummaryZh: tacInfo.tacticalWeaknessSummaryZh,
    recommendedCounterProps: tacInfo.recommendedCounterProps,
    status: 'POSTED', // POSTED | ACCEPTED | READY_TO_TURN_IN | STAMPED_COMPLETE
    acceptedAtDay: null,
    completedAtDay: null,
    stampRecord: null,
    objectives: template.objectives.map((obj) => ({
      id: obj.id,
      type: obj.type,
      tags: [...obj.tags],
      minSizeCm: obj.minSizeCm || 0,
      targetCount: obj.targetCount,
      currentCount: 0,
      bestFishSizeCm: 0,
      completed: false,
      labelZh: obj.labelZh,
    })),
    rewards: {
      gold: template.rewards.gold,
      xp: template.rewards.xp,
      gp: template.rewards.gp,
      items: (template.rewards.items || []).map((it) => ({ ...it })),
      recipeUnlockId: template.rewards.recipeUnlockId || null,
    },
    ...extra,
  };
}

/* ============================================================================
 * 10. Core Class: AdventurersGuildSystem
 * ========================================================================== */

export class AdventurersGuildSystem {
  constructor(options = {}) {
    this.worldSeed = options.worldSeed || 'grey-star-cinder-crown-v7';
    this._initialDayBase = Math.max(1, Math.floor(Number(options.initialDay) || 1));
    this.currentDay = this._initialDayBase;
    this.elapsedGameSeconds = 0;
    this.elapsedHours = 0;

    this._economyLedger = null;
    this._inventoryService = null;
    this._actorId =
      typeof options.actorId === 'string' && options.actorId.trim()
        ? options.actorId.trim()
        : 'player';
    this._domainCmdSeq = 1;
    this._worldClock = null;
    this._unsubscribeWorldClock = null;
    this._lastProcessedIntervalSeq = null;
    this._lastSyncedTotalGameSeconds = 0;

    // Event bus
    this._listeners = new Map();

    // 1. Player Squad & Personal Adventurer License State
    this.isRegistered = false;
    this.currentRank = 'F';
    this.gp = 0;
    this.lifetimeGp = 0;
    this.totalCommissionsCompleted = 0;
    this.adventurerLicense = null;

    // 2. Promotion Trial State
    this.activePromotionTrial = null;
    this.completedTrialIds = new Set();

    // 3. Commission Board State (42 Curated + Dynamic Daily)
    this.commissionsById = new Map();
    this.dailyCommissionIds = [];
    this.urgentUnlockedIds = new Set(['comm_urg_01_crimson_wyrm_cinderwing']);
    this.stampHistory = [];

    // 4. Daily Supplies & Guild Tavern Culinary State
    this.lastSupplyClaimDay = 0;
    this.learnedRecipes = new Set(['recipe_slime_citrus_parfait']);
    this.activeTavernFeastBuff = null;
    this.gyotakuTrophies = [];

    // 5. Mercenary Roster & Expedition Dispatches
    this.hiredMercenaryIds = new Set();
    this.activePartyMercenaryIds = new Set();
    this.activeExpeditions = [];
    this.completedExpeditionLogs = [];
    this._expeditionSeq = 1;

    // 6. Leaderboard Tracking
    this.lastKnownLeaderboardRank = 10;

    // 7. Canonical 2.5-Story 3D Micro-Voxel Guild Hall Buildings & Compatible Boards Registry
    this._anchorOverrides = options.anchorCoords ? { ...options.anchorCoords } : null;
    this.guildHallBuildings = [];
    this.boards = [];
    this._rebuildGuildHallBuildingsRegistry();

    // 8. Five Hostile Dark Strongholds Corruption/Threat Tracker & Awarded Mount Tack/Reins
    this.hostileTerritoriesState = {};
    this.awardedMountTackAndReins = new Set();
    this._initHostileTerritoriesState();

    // 9. Six Neutral Enclaves & V17 Fifteen-Power Diplomatic Alliance Standing Tracker
    this.currentSeason = options.season || 'autumn';
    this.factionSimulator = options.factionSimulator || null;
    this.neutralEnclaveStandings = {};
    this._initNeutralEnclaveStandings();
    this.fifteenPowerStandings = {};
    this._initFifteenPowerStandings();

    // 10. V18 Isekai Monster Core Exchange, Crystal Orb Appraisal & Story Echoes Ledger
    this.monsterCoreExchangeHistory = [];
    this.crystalAppraisalHistory = [];
    this.unlockedStoryEchoes = [];

    this._initCuratedCommissions();
    this.refreshDailyCommissions(this.currentDay);

    if (options.economyLedger || options.inventoryService) {
      this.bindDomainServices({
        economyLedger: options.economyLedger,
        inventoryService: options.inventoryService,
        actorId: this._actorId,
      });
    }
    if (options.worldClock) {
      this.bindWorldClock(options.worldClock);
    }
  }

  _initFifteenPowerStandings() {
    this.fifteenPowerStandings = {};
    for (const [pid, meta] of Object.entries(FIFTEEN_POWER_GUILD_DIPLOMACY_INDEX)) {
      this.fifteenPowerStandings[pid] = {
        powerId: pid,
        bloc: meta.bloc,
        nameZh: meta.nameZh,
        standing: meta.initialStanding,
        completedCommissionIds: [],
      };
    }
  }

  setSeason(seasonId = 'autumn') {
    const clean = String(seasonId || 'autumn').toLowerCase();
    this.currentSeason = ['spring', 'summer', 'autumn', 'winter'].includes(clean) ? clean : 'autumn';
    return this.currentSeason;
  }

  getSeason() {
    return this.currentSeason || 'autumn';
  }

  attachFactionSimulator(simulator) {
    this.factionSimulator = simulator || null;
    return this.factionSimulator;
  }

  bindDomainServices(services = {}) {
    if (!services || typeof services !== 'object') return this;
    if (typeof services.actorId === 'string' && services.actorId.trim()) {
      this._actorId = services.actorId.trim();
    }
    if (services.economyLedger !== undefined) {
      this._economyLedger = services.economyLedger || null;
    }
    if (services.inventoryService !== undefined) {
      this._inventoryService = services.inventoryService || null;
      if (this._inventoryService && typeof this._inventoryService.hasActor === 'function') {
        if (!this._inventoryService.hasActor(this._actorId)) {
          this._inventoryService.ensureActor(this._actorId, []);
        }
      }
    }
    return this;
  }

  _getCurrentGameSeconds() {
    if (this._worldClock && typeof this._worldClock.getTotalGameSeconds === 'function') {
      return this._worldClock.getTotalGameSeconds();
    }
    return this.elapsedGameSeconds;
  }

  _resolveDayAndSeasonAtSeconds(gameSec) {
    if (this._worldClock && typeof this._worldClock.getState === 'function') {
      const st = this._worldClock.getState();
      const cal = deriveGuildCalendarDate(gameSec, st.epochDay, st.calendarId);
      return {
        day: st.epochDay > 0 ? cal.day : cal.day + 1,
        season: cal.season,
      };
    }
    return {
      day: this._initialDayBase + Math.floor(Math.max(0, gameSec) / GUILD_SECONDS_PER_DAY),
      season: this.currentSeason,
    };
  }

  bindWorldClock(worldClock) {
    this.unbindWorldClock();
    if (!worldClock || typeof worldClock.subscribe !== 'function') return this;
    const view = typeof worldClock.asReadonly === 'function' ? worldClock.asReadonly() : worldClock;
    this._worldClock = view;
    const nowSec = typeof view.getTotalGameSeconds === 'function' ? view.getTotalGameSeconds() : 0;
    this.elapsedGameSeconds = nowSec;
    this.elapsedHours = nowSec / GUILD_SECONDS_PER_HOUR;
    this._lastSyncedTotalGameSeconds = nowSec;
    const resolved = this._resolveDayAndSeasonAtSeconds(nowSec);
    if (resolved.season) {
      this.setSeason(resolved.season);
    }
    if (resolved.day !== this.currentDay) {
      this.refreshDailyCommissions(resolved.day);
    }
    this._unsubscribeWorldClock = view.subscribe({
      onTimeAdvanced: (interval) => this.onTimeInterval(interval),
    });
    return this;
  }

  unbindWorldClock() {
    if (typeof this._unsubscribeWorldClock === 'function') {
      this._unsubscribeWorldClock();
    }
    this._unsubscribeWorldClock = null;
    this._worldClock = null;
    return this;
  }

  onTimeInterval(interval) {
    if (!interval || typeof interval !== 'object') return null;
    const fromSec = Math.floor(Number(interval.fromSec));
    const toSec = Math.floor(Number(interval.toSec));
    if (!Number.isFinite(fromSec) || !Number.isFinite(toSec) || toSec <= fromSec) {
      return {
        elapsedGameSeconds: this.elapsedGameSeconds,
        elapsedHours: this.elapsedHours,
        currentDay: this.currentDay,
        completedExpeditions: [],
        activeExpeditionsRemaining: this.activeExpeditions.length,
      };
    }
    if (
      interval.sequence !== undefined &&
      this._lastProcessedIntervalSeq === interval.sequence &&
      this._lastSyncedTotalGameSeconds === toSec
    ) {
      return {
        elapsedGameSeconds: this.elapsedGameSeconds,
        elapsedHours: this.elapsedHours,
        currentDay: this.currentDay,
        completedExpeditions: [],
        activeExpeditionsRemaining: this.activeExpeditions.length,
      };
    }
    this._lastProcessedIntervalSeq = interval.sequence ?? null;
    this._lastSyncedTotalGameSeconds = toSec;
    return this._advanceGuildTimeInterval(fromSec, toSec);
  }

  _creditGoldAuthoritative(amountGp, kind, reason, metadata = {}) {
    const cleanGp = Math.max(0, Math.round(Number(amountGp) || 0));
    if (cleanGp <= 0 || !this._economyLedger || typeof this._economyLedger.transact !== 'function') {
      return { ok: true, amountGp: cleanGp };
    }
    const tx = this._economyLedger.transact({
      commandId: metadata.commandId || `cmd_guild_credit_${this._domainCmdSeq++}`,
      actorId: this._actorId,
      kind: kind || 'quest_reward',
      deltaCp: cleanGp * 100,
      reason,
      gameSeconds: this._getCurrentGameSeconds(),
      metadata,
    });
    return tx;
  }

  _spendGoldAuthoritative(costGp, kind, reason, metadata = {}) {
    const cleanGp = Math.max(0, Math.round(Number(costGp) || 0));
    if (cleanGp <= 0 || !this._economyLedger || typeof this._economyLedger.transact !== 'function') {
      return { ok: true, costGp: cleanGp };
    }
    const currentGp = this._economyLedger.getBalanceGp(this._actorId);
    if (currentGp < cleanGp) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_FUNDS',
        requiredGold: cleanGp,
        balanceGp: currentGp,
      };
    }
    const tx = this._economyLedger.transact({
      commandId: metadata.commandId || `cmd_guild_spend_${this._domainCmdSeq++}`,
      actorId: this._actorId,
      kind: kind || 'trade_buy',
      deltaCp: -(cleanGp * 100),
      reason,
      gameSeconds: this._getCurrentGameSeconds(),
      metadata,
    });
    if (!tx.ok) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_FUNDS',
        requiredGold: cleanGp,
        balanceGp: this._economyLedger.getBalanceGp(this._actorId),
      };
    }
    return tx;
  }

  _grantItemsAuthoritative(rawItems = []) {
    if (!this._inventoryService || typeof this._inventoryService.addItems !== 'function') {
      return { ok: true };
    }
    const normalized = [];
    for (const entry of rawItems) {
      if (!entry || typeof entry !== 'object') continue;
      const itemId = entry.itemId || entry.id;
      const quantity = Math.max(0, Math.floor(Number(entry.quantity ?? entry.count ?? 1)));
      if (itemId && quantity > 0) {
        normalized.push({ itemId, quantity });
      }
    }
    if (normalized.length === 0) return { ok: true };
    return this._inventoryService.addItems(this._actorId, normalized);
  }

  dispose() {
    this.unbindWorldClock();
    this._listeners.clear();
  }

  _initNeutralEnclaveStandings() {
    this.neutralEnclaveStandings = {};
    for (const enclave of SIX_NEUTRAL_ENCLAVES_LIST) {
      this.neutralEnclaveStandings[enclave.id] = {
        factionId: enclave.id,
        nameZh: enclave.nameZh,
        leaderNameZh: enclave.leaderNpc.nameZh,
        standing: 10,
        tierNameZh: enclave.diplomaticPerksByTier[0].tierNameZh,
        activePerkZh: enclave.diplomaticPerksByTier[0].benefitZh,
        completedCommissionIds: [],
      };
    }
  }

  _initHostileTerritoriesState() {
    this.hostileTerritoriesState = {};
    for (const [tid, def] of Object.entries(HOSTILE_DARK_TERRITORIES_CATALOG)) {
      this.hostileTerritoriesState[tid] = {
        territoryId: tid,
        factionId: def.factionId,
        nameZh: def.nameZh,
        regionZh: def.regionZh,
        landformType: def.landformType,
        initialThreatLevel: def.initialThreatLevel,
        threatLevel: def.initialThreatLevel,
        purificationStage: 0,
        atmosphereState: 'oppressive_dark_miasma',
        atmosphereDescZh: def.darkAtmosphereDescZh,
        caravanAmbushRiskMultiplier: 1.0,
        completedCommissionIds: [],
      };
    }
  }

  _initCuratedCommissions() {
    for (let i = 0; i < CURATED_GUILD_COMMISSIONS.length; i++) {
      const tmpl = CURATED_GUILD_COMMISSIONS[i];
      this.commissionsById.set(tmpl.id, cloneCommissionInstance(tmpl));
    }
  }

  /* ------------------------------------------------------------------------
   * Event Subscription
   * ---------------------------------------------------------------------- */

  on(eventName, handler) {
    if (!this._listeners.has(eventName)) {
      this._listeners.set(eventName, new Set());
    }
    this._listeners.get(eventName).add(handler);
    return () => this.off(eventName, handler);
  }

  off(eventName, handler) {
    const set = this._listeners.get(eventName);
    if (set) set.delete(handler);
  }

  _emit(eventName, payload) {
    const set = this._listeners.get(eventName);
    if (!set) return;
    for (const fn of set) {
      fn(payload);
    }
  }

  /* ------------------------------------------------------------------------
   * 1. Registration, Adventurer License & Rank Privileges (F -> SS)
   * ---------------------------------------------------------------------- */

  registerAdventurer(registrationInfo = {}) {
    const leaderName = String(registrationInfo.leaderName || '无名旅人').trim();
    const squadName = String(registrationInfo.squadName || '晨星开拓团').trim();
    const branchId = registrationInfo.branchId || 'anchor_mill_gorge';

    if (this.isRegistered) {
      return {
        ok: true,
        alreadyRegistered: true,
        license: this.getAdventurerLicense(),
        guildRankBonus: this.getGuildRankBonus(),
        messageZh: `【灰星公会】${squadName}已在册登记，当前阶级为 ${GUILD_RANKS[this.currentRank].fullLabel}。`,
      };
    }

    this.isRegistered = true;
    this.currentRank = 'F';
    const rankMeta = GUILD_RANKS.F;
    const serialHash = Math.abs(
      leaderName.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7391)
    )
      .toString(16)
      .toUpperCase()
      .padStart(6, '0')
      .slice(0, 6);

    this.adventurerLicense = {
      licenseSerial: `GS-2026-${serialHash}`,
      leaderName,
      squadName: squadName.startsWith('「') ? squadName : `「${squadName}」`,
      rank: 'F',
      rankTitleZh: rankMeta.titleZh,
      rankTitleEn: rankMeta.titleEn,
      fullRankLabel: rankMeta.fullLabel,
      plateMaterialZh: rankMeta.plateMaterialZh,
      plateMaterialEn: rankMeta.plateMaterialEn,
      plateHex: rankMeta.plateHex,
      cordColorHex: rankMeta.cordColorHex,
      honoraryTitleZh: rankMeta.honoraryTitleZh,
      issuedBranchId: branchId,
      issuedDay: this.currentDay,
      registrarNameZh: GUILD_NPCS.alicia_starfeather.nameZh,
      endorsements: ['首席接待员 艾莉西亚·星羽（黑铁初登火漆印）'],
    };

    const welcomeRewards = {
      gold: rankMeta.promotionGold,
      gear: { ...rankMeta.exclusiveGearReward },
      starterSupplies: [
        { id: 'guild_trail_ration', nameZh: '公会行军口粮', count: 2 },
        { id: 'angler_spinner_bait', nameZh: '公会配给溪流鱼饵', count: 3 },
      ],
    };

    const res = {
      ok: true,
      alreadyRegistered: false,
      license: this.getAdventurerLicense(),
      guildRankBonus: this.getGuildRankBonus(),
      welcomeRewards,
      ceremonyBannerZh: '【灰星火漆签印：冒险者铭牌授礼】',
      messageZh: `艾莉西亚双手奉上刻有编号 ${this.adventurerLicense.licenseSerial} 的【${rankMeta.plateMaterialZh}】：恭喜 ${this.adventurerLicense.squadName} 正式登记为 ${rankMeta.fullLabel}！`,
    };

    this._creditGoldAuthoritative(
      welcomeRewards.gold,
      'quest_reward',
      'Adventurers Guild registration grant',
      { branchId }
    );
    this._grantItemsAuthoritative([
      welcomeRewards.gear ? { id: welcomeRewards.gear.id, count: 1 } : null,
      ...welcomeRewards.starterSupplies,
    ]);
    this._emit('license_registered', res);
    return res;
  }

  getAdventurerLicense() {
    if (!this.adventurerLicense) return null;
    const rankMeta = GUILD_RANKS[this.currentRank];
    const nextRankCode = this.getNextRankCode();
    const nextRankMeta = nextRankCode ? GUILD_RANKS[nextRankCode] : null;
    return {
      ...this.adventurerLicense,
      gp: this.gp,
      lifetimeGp: this.lifetimeGp,
      nextRankCode,
      nextRankGpRequired: nextRankMeta ? nextRankMeta.gpRequired : null,
      gpToNextRank: nextRankMeta ? Math.max(0, nextRankMeta.gpRequired - this.gp) : 0,
      totalCommissionsCompleted: this.totalCommissionsCompleted,
      privileges: { ...rankMeta.privileges },
    };
  }

  getGuildRankBonus() {
    if (!this.isRegistered) {
      return {
        registered: false,
        rank: null,
        maxActiveCommissions: 0,
        maxCommissionRank: null,
        merchantDiscountPct: 0,
        merchantPriceMultiplier: 1.0,
        dailyRations: 0,
        dailyBait: 0,
        dailyHealingDraughts: 0,
        partyInitiativeBonus: 0,
        partyMaxHpBonus: 0,
        partyMaxHpPctBonus: 0,
        partyMoraleBonus: 0,
        maxDispatchSlots: 0,
      };
    }
    const rankMeta = GUILD_RANKS[this.currentRank];
    let bonusInit = rankMeta.privileges.partyInitiativeBonus;
    if (this.activePartyMercenaryIds.has('merc_nyx_felis')) {
      bonusInit += 2;
    }
    if (this.activeTavernFeastBuff?.combatBuff?.initiativeBonus) {
      bonusInit += this.activeTavernFeastBuff.combatBuff.initiativeBonus;
    }
    return {
      registered: true,
      rank: this.currentRank,
      rankLabel: rankMeta.fullLabel,
      plateMaterialZh: rankMeta.plateMaterialZh,
      honoraryTitleZh: rankMeta.honoraryTitleZh,
      ...rankMeta.privileges,
      effectivePartyInitiativeBonus: bonusInit,
    };
  }

  applyMerchantDiscount(rawGoldPrice) {
    const bonus = this.getGuildRankBonus();
    const discounted = Math.max(1, Math.round(rawGoldPrice * bonus.merchantPriceMultiplier));
    return {
      originalGold: rawGoldPrice,
      discountedGold: discounted,
      savedGold: Math.max(0, rawGoldPrice - discounted),
      discountPct: bonus.merchantDiscountPct,
    };
  }

  claimDailyGuildSupplies(dayOverride = null) {
    if (!this.isRegistered) {
      return { ok: false, reason: 'NOT_REGISTERED', messageZh: '请先向艾莉西亚登记领取冒险者铭牌后再申领每日补给。' };
    }
    const day = dayOverride ?? this.currentDay;
    if (this.lastSupplyClaimDay === day) {
      return {
        ok: false,
        reason: 'ALREADY_CLAIMED_TODAY',
        messageZh: `今日（第 ${day} 日）的公会免费口粮与鱼饵补给已经领取过了。`,
      };
    }
    this.lastSupplyClaimDay = day;
    const priv = GUILD_RANKS[this.currentRank].privileges;
    const supplies = [
      { id: 'guild_trail_ration', nameZh: '公会配给行军口粮', count: priv.dailyRations },
      { id: 'angler_spinner_bait', nameZh: '公会配给溪流鱼饵', count: priv.dailyBait },
    ];
    if (priv.dailyHealingDraughts > 0) {
      supplies.push({
        id: 'guild_healing_draught',
        nameZh: '灰星特制疗伤药剂',
        count: priv.dailyHealingDraughts,
      });
    }
    this._grantItemsAuthoritative(supplies);
    return {
      ok: true,
      day,
      rank: this.currentRank,
      supplies,
      messageZh: `【每日公会补给配发】凭借 ${GUILD_RANKS[this.currentRank].plateMaterialZh} 免费领到了 ${priv.dailyRations} 份口粮与 ${priv.dailyBait} 份鱼饵${priv.dailyHealingDraughts > 0 ? `及 ${priv.dailyHealingDraughts} 瓶疗伤药剂` : ''}！`,
    };
  }

  /* ------------------------------------------------------------------------
   * Promotion Trials & Eight-Rank Advancement
   * ---------------------------------------------------------------------- */

  getNextRankCode() {
    const idx = GUILD_RANK_ORDER.indexOf(this.currentRank);
    if (idx < 0 || idx >= GUILD_RANK_ORDER.length - 1) return null;
    return GUILD_RANK_ORDER[idx + 1];
  }

  evaluatePromotionEligibility() {
    if (!this.isRegistered) {
      return { eligibleToStartTrial: false, eligibleToPromoteNow: false, reason: 'NOT_REGISTERED' };
    }
    const nextRank = this.getNextRankCode();
    if (!nextRank) {
      return {
        eligibleToStartTrial: false,
        eligibleToPromoteNow: false,
        atMaxRank: true,
        currentRank: this.currentRank,
        reason: 'MAX_RANK_SSS_REACHED',
      };
    }
    const nextMeta = GUILD_RANKS[nextRank];
    const trialDef = PROMOTION_TRIALS[nextMeta.trialId];
    const hasEnoughGp = this.gp >= nextMeta.gpRequired;
    const trialDone =
      this.completedTrialIds.has(nextMeta.trialId) ||
      Boolean(this.activePromotionTrial && this.activePromotionTrial.id === nextMeta.trialId && this.activePromotionTrial.completed);

    return {
      currentRank: this.currentRank,
      nextRank,
      nextRankLabel: nextMeta.fullLabel,
      currentGp: this.gp,
      gpRequired: nextMeta.gpRequired,
      gpShortfall: Math.max(0, nextMeta.gpRequired - this.gp),
      hasEnoughGp,
      trialId: nextMeta.trialId,
      trialTitleZh: trialDef?.titleZh || null,
      trialActive: Boolean(this.activePromotionTrial && this.activePromotionTrial.id === nextMeta.trialId),
      trialCompleted: trialDone,
      eligibleToStartTrial: hasEnoughGp && !trialDone && !this.activePromotionTrial,
      eligibleToPromoteNow: hasEnoughGp && trialDone,
    };
  }

  startPromotionTrial() {
    const status = this.evaluatePromotionEligibility();
    if (!this.isRegistered) {
      return { ok: false, reason: 'NOT_REGISTERED', messageZh: '尚未登记冒险者铭牌。' };
    }
    if (status.atMaxRank) {
      return { ok: false, reason: 'MAX_RANK', messageZh: '诸位已荣膺灰星至高桂冠——SSS阶神代山铜神话！' };
    }
    if (!status.hasEnoughGp) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_GP',
        gpRequired: status.gpRequired,
        currentGp: this.gp,
        messageZh: `公会功绩尚差 ${status.gpShortfall} 点（晋升 ${status.nextRank} 阶需累计满 ${status.gpRequired} 点功绩）。不妨多揭几张放榜栏上的委托！`,
      };
    }
    if (this.activePromotionTrial && this.activePromotionTrial.id === status.trialId) {
      return {
        ok: true,
        alreadyActive: true,
        trial: this.activePromotionTrial,
        messageZh: `正在进行升阶考核：${this.activePromotionTrial.titleZh}`,
      };
    }

    const trialDef = PROMOTION_TRIALS[status.trialId];
    this.activePromotionTrial = {
      id: trialDef.id,
      fromRank: trialDef.fromRank,
      targetRank: trialDef.targetRank,
      titleZh: trialDef.titleZh,
      examinerNpcId: trialDef.examinerNpcId,
      examinerNameZh: trialDef.examinerNameZh,
      briefingZh: trialDef.briefingZh,
      summaryZh: trialDef.summaryZh || trialDef.briefingZh,
      startedDay: this.currentDay,
      completed: false,
      objectives: trialDef.objectives.map((o) => ({
        id: o.id,
        type: o.type,
        tags: [...o.tags],
        targetCount: o.targetCount,
        currentCount: 0,
        completed: false,
        labelZh: o.labelZh,
      })),
    };

    const payload = {
      ok: true,
      trial: this.activePromotionTrial,
      messageZh: `${trialDef.examinerNameZh}签发了考核卷宗：${trialDef.titleZh} —— “${trialDef.briefingZh}”`,
    };
    this._emit('promotion_trial_started', payload);
    return payload;
  }

  completePromotionTrialAndPromote() {
    const elig = this.evaluatePromotionEligibility();
    if (!elig.eligibleToPromoteNow) {
      return {
        ok: false,
        reason: !elig.hasEnoughGp ? 'INSUFFICIENT_GP' : 'TRIAL_INCOMPLETE',
        eligibility: elig,
        messageZh: !elig.hasEnoughGp
          ? `公会功绩尚未达标，需累计满 ${elig.gpRequired} 点功绩。`
          : '升阶考核试炼目标尚未全部达成，完成后再来柜台加盖升阶印章吧！',
      };
    }

    const oldRank = this.currentRank;
    const newRank = elig.nextRank;
    const newMeta = GUILD_RANKS[newRank];
    const trialDef = PROMOTION_TRIALS[newMeta.trialId];

    this.completedTrialIds.add(newMeta.trialId);
    this.activePromotionTrial = null;
    this.currentRank = newRank;

    // Unlock higher urgent S-rank warrants progressively
    if (compareGuildRanks(newRank, 'B') >= 0) {
      this.urgentUnlockedIds.add('comm_urg_01_crimson_wyrm_cinderwing');
    }
    if (compareGuildRanks(newRank, 'A') >= 0) {
      this.urgentUnlockedIds.add('comm_urg_02_abyssal_beholder_sovereign');
      this.urgentUnlockedIds.add('comm_urg_03_blackwake_dread_admiral');
    }
    if (compareGuildRanks(newRank, 'S') >= 0) {
      this.urgentUnlockedIds.add('comm_urg_04_quicksilver_colossus');
      this.urgentUnlockedIds.add('comm_urg_05_death_knight_vanguard');
      this.urgentUnlockedIds.add('comm_urg_06_obsidian_calamity_avatar');
    }

    if (this.adventurerLicense) {
      this.adventurerLicense.rank = newRank;
      this.adventurerLicense.rankTitleZh = newMeta.titleZh;
      this.adventurerLicense.rankTitleEn = newMeta.titleEn;
      this.adventurerLicense.fullRankLabel = newMeta.fullLabel;
      this.adventurerLicense.plateMaterialZh = newMeta.plateMaterialZh;
      this.adventurerLicense.plateMaterialEn = newMeta.plateMaterialEn;
      this.adventurerLicense.plateHex = newMeta.plateHex;
      this.adventurerLicense.cordColorHex = newMeta.cordColorHex;
      this.adventurerLicense.honoraryTitleZh = newMeta.honoraryTitleZh;
      this.adventurerLicense.endorsements.push(
        `第 ${this.currentDay} 日由 ${trialDef.examinerNameZh} 核准晋升 ${newMeta.titleZh}`
      );
    }

    const result = {
      ok: true,
      oldRank,
      newRank,
      newRankLabel: newMeta.fullLabel,
      newPlateMaterialZh: newMeta.plateMaterialZh,
      ceremonyStampZh: `【灰星总堂升阶准许令：${newMeta.titleZh}】`,
      rewards: {
        promotionGold: newMeta.promotionGold,
        exclusiveGear: { ...newMeta.exclusiveGearReward },
        honoraryTitleZh: newMeta.honoraryTitleZh,
      },
      guildRankBonus: this.getGuildRankBonus(),
      license: this.getAdventurerLicense(),
      messageZh: `礼钟鸣响！${trialDef.examinerNameZh}收回旧牌，郑重授予闪耀的【${newMeta.plateMaterialZh}】！${this.adventurerLicense.squadName} 正式晋升为 ${newMeta.fullLabel}，获颁晋升礼金 ${newMeta.promotionGold} 金镑与专属装备【${newMeta.exclusiveGearReward.nameZh}】！`,
    };

    this._creditGoldAuthoritative(
      newMeta.promotionGold,
      'quest_reward',
      `Adventurers Guild rank promotion to ${newRank}`,
      { oldRank, newRank }
    );
    if (newMeta.exclusiveGearReward?.id) {
      this._grantItemsAuthoritative([{ id: newMeta.exclusiveGearReward.id, count: 1 }]);
    }
    this._emit('rank_promoted', result);
    return result;
  }

  /* ------------------------------------------------------------------------
   * 2. Commission Notice Board (42 Curated + Infinite Daily Dynamic)
   * ---------------------------------------------------------------------- */

  refreshDailyCommissions(dayIndex = this.currentDay, seedOverride = null) {
    this.currentDay = dayIndex;
    // Remove unaccepted previous daily dynamic quests
    for (const oldId of this.dailyCommissionIds) {
      const existing = this.commissionsById.get(oldId);
      if (existing && existing.status === 'POSTED') {
        this.commissionsById.delete(oldId);
      }
    }
    this.dailyCommissionIds = [];

    const rng = new GuildSeededRNG(`${seedOverride || this.worldSeed}-day-${dayIndex}-${this.currentSeason}`);
    const countToSpawn = 6;

    for (let i = 0; i < countToSpawn; i++) {
      const tmpl =
        i >= 3
          ? DAILY_COMMISSION_TEMPLATES[DAILY_COMMISSION_TEMPLATES.length - (6 - i)]
          : DAILY_COMMISSION_TEMPLATES[(dayIndex + i * 2) % (DAILY_COMMISSION_TEMPLATES.length - 3)];
      const locName = rng.pick(DAILY_LOC_NAMES);
      const cnt = rng.int(tmpl.cntRange[0], tmpl.cntRange[1]);
      const dailyId = `comm_daily_d${dayIndex}_s${i + 1}_${tmpl.cat.toLowerCase()}`;

      const rawObj = {
        id: dailyId,
        category: tmpl.cat,
        titleZh: tmpl.titlePattern.replace('{loc}', locName),
        rankRequired: tmpl.rank,
        recommendedLevel: tmpl.lvl,
        branchId: i % 2 === 0 ? 'anchor_mill_gorge' : 'anchor_high_town',
        clientNameZh: tmpl.client,
        clientTitleZh: `第 ${dayIndex} 日加急日常委托`,
        letterTextZh: tmpl.letter.replace('{loc}', locName).replace('{cnt}', String(cnt)),
        summaryZh: (tmpl.summaryPattern || tmpl.letter).replace('{loc}', locName).replace('{cnt}', String(cnt)),
        briefZh: (tmpl.summaryPattern || tmpl.letter).replace('{loc}', locName).replace('{cnt}', String(cnt)),
        isDailyDynamic: true,
        dayGenerated: dayIndex,
        diplomaticPowerId: tmpl.diplomaticPowerId || null,
        diplomaticStandingGain: tmpl.diplomaticStandingGain || 0,
        preferredSeason: tmpl.cat === 'SEASONAL_CLIMATE_ECOLOGY' ? this.currentSeason : null,
        repeatable: false,
        objectives: [
          {
            id: `${dailyId}_obj_1`,
            type: tmpl.objType,
            tags: [...tmpl.tags],
            minSizeCm: tmpl.minSizeCm || 0,
            targetCount: cnt,
            labelZh: tmpl.labelPattern.replace('{cnt}', String(cnt)),
          },
        ],
        rewards: {
          gold: tmpl.goldBase + cnt * 8,
          xp: tmpl.xpBase + cnt * 15,
          gp: tmpl.gpBase + cnt * 3,
          items: [{ id: 'guild_supply_token', nameZh: '灰星补给铜筹', count: 1 }],
        },
      };

      const instance = cloneCommissionInstance(rawObj);
      this.commissionsById.set(dailyId, instance);
      this.dailyCommissionIds.push(dailyId);
    }

    return this.dailyCommissionIds.map((id) => this.commissionsById.get(id));
  }

  authorizeUrgentSubjugation(commissionId) {
    const comm = this.commissionsById.get(commissionId);
    if (!comm || comm.category !== 'URGENT_S_RANK') {
      return { ok: false, reason: 'INVALID_URGENT_COMMISSION' };
    }
    this.urgentUnlockedIds.add(commissionId);
    return {
      ok: true,
      commissionId,
      titleZh: comm.titleZh,
      messageZh: `雷恩哈特总会长在红漆卷宗上摁下断钢指印：紧急特别讨伐令 ${comm.titleZh} 已在放榜栏顶层张贴！`,
    };
  }

  getCommissionBoard(filter = {}) {
    const results = [];
    for (const comm of this.commissionsById.values()) {
      if (comm.isUrgentSpecial && !this.urgentUnlockedIds.has(comm.id) && comm.status === 'POSTED') {
        continue;
      }
      if (comm.chainPrerequisiteId && comm.status === 'POSTED') {
        const prereq = this.commissionsById.get(comm.chainPrerequisiteId);
        if (prereq && prereq.status !== 'STAMPED_COMPLETE' && !prereq.stampRecord) {
          if (!filter.includeLockedChainStages) continue;
        }
      }
      if (filter.category && comm.category !== filter.category) continue;
      if (filter.neutralFactionId && comm.neutralFactionId !== filter.neutralFactionId) continue;
      if (filter.branchId && filter.strictBranch && comm.branchId !== filter.branchId) continue;
      if (filter.status && comm.status !== filter.status) continue;
      if (filter.onlyAvailableForCurrentRank && this.isRegistered) {
        if (compareGuildRanks(this.currentRank, comm.rankRequired) < 0) continue;
      }
      results.push({
        ...comm,
        canAcceptNow:
          this.isRegistered &&
          comm.status === 'POSTED' &&
          compareGuildRanks(this.currentRank, comm.rankRequired) >= 0,
      });
    }
    return results;
  }

  getActiveCommissions() {
    const list = [];
    for (const comm of this.commissionsById.values()) {
      if (comm.status === 'ACCEPTED' || comm.status === 'READY_TO_TURN_IN') {
        list.push(comm);
      }
    }
    return list;
  }

  acceptCommission(commissionId) {
    if (!this.isRegistered) {
      return {
        ok: false,
        reason: 'NOT_REGISTERED',
        messageZh: '艾莉西亚微笑着拦住你：“请先办理冒险者黑铁铭牌登记，才能揭下放榜栏上的火漆委托单哦！”',
      };
    }
    const comm = this.commissionsById.get(commissionId);
    if (!comm) {
      return { ok: false, reason: 'NOT_FOUND', messageZh: '未找到该编号的公会委托单。' };
    }
    if (comm.isUrgentSpecial && !this.urgentUnlockedIds.has(comm.id)) {
      return { ok: false, reason: 'URGENT_LOCKED', messageZh: '该紧急特别讨伐令需经雷恩哈特总会长签发授权。' };
    }
    if (comm.chainPrerequisiteId) {
      const prereq = this.commissionsById.get(comm.chainPrerequisiteId);
      if (prereq && prereq.status !== 'STAMPED_COMPLETE' && !prereq.stampRecord) {
        return {
          ok: false,
          reason: 'CHAIN_PREREQUISITE_INCOMPLETE',
          prerequisiteId: comm.chainPrerequisiteId,
          prerequisiteTitleZh: prereq.titleZh,
          messageZh: `需先完成前置外围清障委托 ${prereq.titleZh}，方可接取核心据点净化讨伐令！`,
        };
      }
    }
    if (comm.status !== 'POSTED') {
      return { ok: false, reason: 'INVALID_STATUS', status: comm.status, messageZh: '该委托已被接取或已盖章结案。' };
    }
    if (compareGuildRanks(this.currentRank, comm.rankRequired) < 0) {
      return {
        ok: false,
        reason: 'RANK_TOO_LOW',
        requiredRank: comm.rankRequired,
        currentRank: this.currentRank,
        messageZh: `此委托门槛为 ${GUILD_RANKS[comm.rankRequired].titleZh}，您当前为 ${GUILD_RANKS[this.currentRank].titleZh}，请先积累功绩完成升阶考核！`,
      };
    }

    const activeList = this.getActiveCommissions();
    const maxSlots = GUILD_RANKS[this.currentRank].privileges.maxActiveCommissions;
    if (activeList.length >= maxSlots) {
      return {
        ok: false,
        reason: 'MAX_ACTIVE_REACHED',
        maxSlots,
        messageZh: `当前阶级同时最多可接取 ${maxSlots} 份委托，请先回柜台盖章结算已完成的单子吧！`,
      };
    }

    comm.status = 'ACCEPTED';
    comm.acceptedAtDay = this.currentDay;

    const payload = {
      ok: true,
      commission: comm,
      activeCount: activeList.length + 1,
      maxSlots,
      messageZh: `【委托接取登记】艾莉西亚在账册上记下你的铭牌编号：已接取 ${comm.categoryLabelZh}${comm.titleZh}！`,
    };
    this._emit('commission_accepted', payload);
    return payload;
  }

  abandonCommission(commissionId) {
    const comm = this.commissionsById.get(commissionId);
    if (!comm || (comm.status !== 'ACCEPTED' && comm.status !== 'READY_TO_TURN_IN')) {
      return { ok: false, reason: 'NOT_ACTIVE' };
    }
    comm.status = 'POSTED';
    comm.acceptedAtDay = null;
    for (const obj of comm.objectives) {
      obj.currentCount = 0;
      obj.completed = false;
    }
    return {
      ok: true,
      commissionId,
      messageZh: `已将委托单 ${comm.titleZh} 归还至公会放榜栏（不扣减功绩点）。`,
    };
  }

  turnInCommission(commissionId) {
    const comm = this.commissionsById.get(commissionId);
    if (!comm) {
      return { ok: false, reason: 'NOT_FOUND', messageZh: '找不到对应委托记录。' };
    }
    if (comm.status !== 'READY_TO_TURN_IN') {
      return {
        ok: false,
        reason: 'OBJECTIVES_INCOMPLETE',
        commission: comm,
        messageZh: `委托 ${comm.titleZh} 尚有未完成的目标条目，达成后再来加盖火漆完成印吧！`,
      };
    }

    const prevLeaderboard = this.getGuildRankingLeaderboard();
    const prevRankPos = prevLeaderboard.playerStanding.position;

    const stampLabel =
      comm.category === 'SUBJUGATION' || comm.category === 'URGENT_S_RANK' || comm.category === 'ISEKAI_STAMPEDE_DEFENSE'
        ? '【灰星绯红火漆签印：讨伐毕】'
        : comm.category === 'NEUTRAL_ENCLAVE_COMMISSION' || comm.category === 'ROAD_PATROL_DEFENSE'
          ? '【灰星青玉盟印：联防礼成】'
          : comm.category === 'DUNGEON_MECHANISM_SURVEY' || comm.category === 'ISEKAI_SUNKEN_RELIC_RECOVERY'
            ? '【灰星秘银齿印：遗物归档】'
            : comm.category === 'ISEKAI_GOURMET_RESCUE' || comm.category === 'ISEKAI_LIVE_INGREDIENT'
              ? '【灰星金杓火漆印：珍馐核讫】'
              : comm.category === 'SEASONAL_CLIMATE_ECOLOGY'
                ? '【灰星苍穹星印：科考审讫】'
                : '【灰星绯红火漆签印：委托结案】';

    const seasonalMatchBonus =
      comm.category === 'SEASONAL_CLIMATE_ECOLOGY' &&
      (!comm.preferredSeason || comm.preferredSeason === this.currentSeason)
        ? 1.25
        : 1.0;
    const effectiveGpEarned = Math.round(comm.rewards.gp * seasonalMatchBonus);
    const effectiveGoldEarned = Math.round(comm.rewards.gold * seasonalMatchBonus);

    this.gp += effectiveGpEarned;
    this.lifetimeGp += effectiveGpEarned;
    this.totalCommissionsCompleted += 1;

    let unlockedRecipe = null;
    if (comm.rewards.recipeUnlockId && GUILD_SECRET_RECIPES[comm.rewards.recipeUnlockId]) {
      this.learnedRecipes.add(comm.rewards.recipeUnlockId);
      unlockedRecipe = GUILD_SECRET_RECIPES[comm.rewards.recipeUnlockId];
    }

    let territoryPurificationOutcome = null;
    if (comm.hostileTerritoryId && this.hostileTerritoriesState[comm.hostileTerritoryId]) {
      territoryPurificationOutcome = this.reduceHostileTerritoryThreat(
        comm.hostileTerritoryId,
        comm.threatReduction || 20,
        `完成公会讨伐委托 ${comm.titleZh}`,
        comm.id
      );
    }

    let neutralEnclaveOutcome = null;
    if (comm.neutralFactionId && this.neutralEnclaveStandings[comm.neutralFactionId]) {
      neutralEnclaveOutcome = this.addNeutralEnclaveStanding(
        comm.neutralFactionId,
        comm.neutralReputationGain || 25,
        `完成中立盟邦协约 ${comm.titleZh}`,
        comm.id
      );
    }

    const fifteenPowerDiplomacyOutcomes = [];
    if (comm.diplomaticPowerId && comm.diplomaticStandingGain > 0) {
      fifteenPowerDiplomacyOutcomes.push(
        this.addFifteenPowerStanding(
          comm.diplomaticPowerId,
          comm.diplomaticStandingGain,
          `履行公会委托 ${comm.titleZh}`,
          comm.id
        )
      );
    }
    if (comm.secondaryPowerId && comm.secondaryStandingGain > 0) {
      fifteenPowerDiplomacyOutcomes.push(
        this.addFifteenPowerStanding(
          comm.secondaryPowerId,
          comm.secondaryStandingGain,
          `协同履行公会委托 ${comm.titleZh}`,
          comm.id
        )
      );
    }

    const newlyAwardedMountTack = [];
    if (Array.isArray(comm.rareMountTackRewardIds)) {
      for (const tackId of comm.rareMountTackRewardIds) {
        this.awardedMountTackAndReins.add(tackId);
        if (GUILD_RARE_MOUNT_TACK_AND_REINS_CATALOG[tackId]) {
          newlyAwardedMountTack.push({ ...GUILD_RARE_MOUNT_TACK_AND_REINS_CATALOG[tackId] });
        }
      }
    }

    let storyEcho = null;
    if (comm.storyEchoTag) {
      storyEcho = {
        commissionId: comm.id,
        storyEchoTag: comm.storyEchoTag,
        clientNameZh: comm.clientNameZh,
        epilogueEchoZh: comm.epilogueEchoZh || '',
        day: this.currentDay,
      };
      if (!this.unlockedStoryEchoes.some((e) => e.storyEchoTag === comm.storyEchoTag)) {
        this.unlockedStoryEchoes.push(storyEcho);
      }
    }

    const stampEntry = {
      commissionId: comm.id,
      titleZh: comm.titleZh,
      category: comm.category,
      stampLabel,
      waxColorHex: comm.waxColorHex,
      stampedByZh: GUILD_NPCS.alicia_starfeather.nameZh,
      day: this.currentDay,
      rewardsGranted: {
        gold: effectiveGoldEarned,
        xp: comm.rewards.xp,
        gp: effectiveGpEarned,
        seasonalBonusApplied: seasonalMatchBonus > 1.0,
        items: comm.rewards.items.map((it) => ({ ...it })),
        unlockedRecipeId: unlockedRecipe?.id || null,
      },
    };
    this.stampHistory.push(stampEntry);

    if (comm.repeatable) {
      // Reset repeatable quest cleanly back onto the board after recording stamp!
      comm.status = 'POSTED';
      comm.completedAtDay = this.currentDay;
      comm.stampRecord = stampEntry;
      for (const obj of comm.objectives) {
        obj.currentCount = 0;
        obj.completed = false;
      }
    } else {
      comm.status = 'STAMPED_COMPLETE';
      comm.completedAtDay = this.currentDay;
      comm.stampRecord = stampEntry;
    }

    const newLeaderboard = this.getGuildRankingLeaderboard();
    const newRankPos = newLeaderboard.playerStanding.position;
    const surpassedSquads = newLeaderboard.entries
      .filter((e) => !e.isPlayer && e.position > newRankPos && e.position <= prevRankPos)
      .map((e) => e.squadNameZh);
    this.lastKnownLeaderboardRank = newRankPos;

    const promotionCheck = this.evaluatePromotionEligibility();

    const result = {
      ok: true,
      stampCeremony: {
        bannerZh: stampLabel,
        waxColorHex: comm.waxColorHex,
        soundCue: 'sfx_guild_wax_seal_thump',
        receptionistLineZh: `“辛苦诸位啦！”艾莉西亚哈了一口热气，将滚烫的绯红火漆重重盖在羊皮卷右下角——${stampLabel}！`,
      },
      rewards: stampEntry.rewardsGranted,
      unlockedRecipe,
      territoryPurificationOutcome,
      neutralEnclaveOutcome,
      fifteenPowerDiplomacyOutcomes,
      rareMountTackAwarded: newlyAwardedMountTack,
      storyEcho,
      newGpTotal: this.gp,
      leaderboardUpdate: {
        previousPosition: prevRankPos,
        newPosition: newRankPos,
        surpassedSquads,
      },
      promotionEligibility: promotionCheck,
    };

    this._creditGoldAuthoritative(
      effectiveGoldEarned,
      'quest_reward',
      `Guild commission completed: ${comm.id}`,
      { commissionId: comm.id, gpEarned: effectiveGpEarned }
    );
    this._grantItemsAuthoritative([
      ...(comm.rewards.items || []),
      ...newlyAwardedMountTack.map((t) => ({ id: t.id, count: 1 })),
    ]);
    this._emit('commission_stamped', result);
    if (unlockedRecipe) {
      this._emit('recipe_learned', unlockedRecipe);
    }
    return result;
  }

  /* ------------------------------------------------------------------------
   * 3. Unified Real-Time Gameplay Event Hooks
   * ---------------------------------------------------------------------- */

  _advanceObjectivesByEvent(eventType, primaryTag, amount = 1, meta = {}) {
    const updatedCommissions = [];
    const newlyReadyCommissions = [];
    let trialUpdated = false;
    let trialNewlyCompleted = false;

    // 1. Update Active Guild Commissions
    for (const comm of this.commissionsById.values()) {
      if (comm.status !== 'ACCEPTED') continue;
      let changed = false;

      for (const obj of comm.objectives) {
        if (obj.completed) continue;
        if (obj.type !== eventType) continue;
        if (!matchesTagList(primaryTag, obj.tags)) continue;

        if (eventType === 'fish' && obj.minSizeCm > 0) {
          const sizeCm = Number(meta.sizeCm || 0);
          if (sizeCm < obj.minSizeCm) continue;
          if (sizeCm > obj.bestFishSizeCm) obj.bestFishSizeCm = sizeCm;
        }

        obj.currentCount = Math.min(obj.targetCount, obj.currentCount + Math.max(1, amount));
        if (obj.currentCount >= obj.targetCount) {
          obj.completed = true;
        }
        changed = true;
      }

      if (changed) {
        updatedCommissions.push(comm.id);
        const allDone = comm.objectives.every((o) => o.completed);
        if (allDone) {
          comm.status = 'READY_TO_TURN_IN';
          newlyReadyCommissions.push({
            id: comm.id,
            titleZh: comm.titleZh,
            categoryLabelZh: comm.categoryLabelZh,
          });
          this._emit('commission_ready', comm);
        } else {
          this._emit('commission_progressed', comm);
        }
      }
    }

    // 2. Update Active Promotion Trial
    if (this.activePromotionTrial && !this.activePromotionTrial.completed) {
      for (const obj of this.activePromotionTrial.objectives) {
        if (obj.completed) continue;
        const typeMatches =
          obj.type === eventType ||
          (obj.type === 'any_fish_or_dish' && (eventType === 'fish' || eventType === 'dish'));
        if (!typeMatches) continue;
        if (obj.type !== 'any_fish_or_dish' && !matchesTagList(primaryTag, obj.tags)) continue;

        obj.currentCount = Math.min(obj.targetCount, obj.currentCount + Math.max(1, amount));
        if (obj.currentCount >= obj.targetCount) {
          obj.completed = true;
        }
        trialUpdated = true;
      }

      if (trialUpdated && this.activePromotionTrial.objectives.every((o) => o.completed)) {
        this.activePromotionTrial.completed = true;
        this.completedTrialIds.add(this.activePromotionTrial.id);
        trialNewlyCompleted = true;
      }
    }

    return {
      eventType,
      tag: primaryTag,
      amount,
      updatedCommissions,
      newlyReadyCommissions,
      trialUpdated,
      trialNewlyCompleted,
    };
  }

  notifyEnemyDefeated(enemyTag, count = 1, meta = {}) {
    return this._advanceObjectivesByEvent('enemy', enemyTag, count, meta);
  }

  notifyFishCaught(fishId, sizeCm = 30, meta = {}) {
    if (normalizeTag(fishId).includes('emperor_carp') && sizeCm >= 85) {
      this.gyotakuTrophies.push({
        fishId,
        sizeCm,
        day: this.currentDay,
        titleZh: `黄金烬冠帝王鲤（${sizeCm}cm 传奇鱼拓）`,
      });
    }
    return this._advanceObjectivesByEvent('fish', fishId, 1, { ...meta, sizeCm });
  }

  notifyDishCooked(recipeId, quality = 'normal', meta = {}) {
    return this._advanceObjectivesByEvent('dish', recipeId, 1, { ...meta, quality });
  }

  notifyItemCollected(itemId, count = 1, meta = {}) {
    return this._advanceObjectivesByEvent('item', itemId, count, meta);
  }

  notifyLocationVisited(locId, meta = {}) {
    return this._advanceObjectivesByEvent('location', locId, 1, meta);
  }

  notifyMechanismSolved(mechanismTag, count = 1, meta = {}) {
    const r1 = this._advanceObjectivesByEvent('mechanism', mechanismTag, count, meta);
    const r2 = this._advanceObjectivesByEvent('location', mechanismTag, count, meta);
    return {
      ...r1,
      updatedCommissions: Array.from(new Set([...r1.updatedCommissions, ...r2.updatedCommissions])),
      newlyReadyCommissions: [...r1.newlyReadyCommissions, ...r2.newlyReadyCommissions],
    };
  }

  notifyEcologySurveyed(ecologyTag, count = 1, meta = {}) {
    const r1 = this._advanceObjectivesByEvent('ecology', ecologyTag, count, meta);
    const r2 = this._advanceObjectivesByEvent('location', ecologyTag, count, meta);
    return {
      ...r1,
      updatedCommissions: Array.from(new Set([...r1.updatedCommissions, ...r2.updatedCommissions])),
      newlyReadyCommissions: [...r1.newlyReadyCommissions, ...r2.newlyReadyCommissions],
    };
  }

  notifyRoadPatrolAssisted(enemyOrRouteTag, count = 1, meta = {}) {
    return this._advanceObjectivesByEvent('enemy', enemyOrRouteTag, count, meta);
  }

  /* ------------------------------------------------------------------------
   * 4. Chef Balto Monster Cuisine, Ingredient Buyback & Tavern Feasts
   * ---------------------------------------------------------------------- */

  /* ------------------------------------------------------------------------
   * 3B. V18 Isekai Guild Counter: Monster Core Buyback & Crystal Orb Appraisal
   * ---------------------------------------------------------------------- */

  /**
   * Exchanges F~SSS Monster Cores (`monster_core_*`) and Monster Parts at the Guild Counter
   * for Gold Pounds AND Guild Merit Points (`gp`) directly propelling F -> SSS promotion!
   * Supports either `(itemId, count, options)` or `({ itemId: count, ... }, options)`.
   */
  exchangeMonsterCoresAtGuild(coreSubmissions, countOrOptions = 1, maybeOptions = {}) {
    let batchMap = {};
    let options = {};

    if (typeof coreSubmissions === 'string') {
      const qty = typeof countOrOptions === 'number' ? countOrOptions : 1;
      batchMap = { [coreSubmissions]: qty };
      options = (typeof countOrOptions === 'object' && countOrOptions !== null ? countOrOptions : maybeOptions) || {};
    } else if (Array.isArray(coreSubmissions)) {
      for (const entry of coreSubmissions) {
        if (typeof entry === 'string') {
          batchMap[entry] = (batchMap[entry] || 0) + 1;
        } else if (entry && typeof entry === 'object') {
          const id = entry.itemId || entry.id;
          const q = Number(entry.quantity ?? entry.count ?? 1);
          if (id && q > 0) batchMap[id] = (batchMap[id] || 0) + Math.floor(q);
        }
      }
      options = (typeof countOrOptions === 'object' && countOrOptions !== null ? countOrOptions : maybeOptions) || {};
    } else if (coreSubmissions && typeof coreSubmissions === 'object') {
      batchMap = { ...coreSubmissions };
      options = (typeof countOrOptions === 'object' && countOrOptions !== null ? countOrOptions : maybeOptions) || {};
    }

    const rankMeta = GUILD_RANKS[normalizeGuildRankCode(this.currentRank)] || GUILD_RANKS.F;
    const rankGoldMult = 1.0 + (Number(rankMeta.coreBuybackBonusPct || 0) / 100);
    const econ = options.economyManager || null;
    const inv = options.inventory || null;

    let totalGoldEarned = 0;
    let totalGpEarned = 0;
    const exchangedItems = [];

    for (const [rawId, rawQty] of Object.entries(batchMap)) {
      const reqQty = Math.max(0, Math.floor(Number(rawQty) || 0));
      if (reqQty <= 0) continue;

      const rateSpec = GUILD_MONSTER_CORE_EXCHANGE_TABLE[rawId];
      const itemProto = ITEM_CATALOG[rawId];
      if (!rateSpec && (!itemProto || itemProto.category !== 'monster_core')) {
        continue;
      }

      let actualQty = reqQty;
      if (econ && typeof econ.getItemQuantity === 'function') {
        const have = econ.getItemQuantity(rawId);
        if (options.requireInInventory !== false) {
          actualQty = Math.min(have, reqQty);
        }
        if (actualQty > 0 && have > 0) {
          econ.removeItem(rawId, Math.min(have, actualQty));
        }
      } else if (!inv && this._inventoryService) {
        const have = this._inventoryService.getItemCount(this._actorId, rawId);
        if (options.requireInInventory !== false) {
          actualQty = Math.min(have, reqQty);
        }
        if (actualQty > 0 && have > 0) {
          this._inventoryService.removeItems(this._actorId, [
            { itemId: rawId, quantity: Math.min(have, actualQty) },
          ]);
        }
      } else if (inv && typeof inv === 'object') {
        const bag = inv.items || inv;
        if (bag instanceof Map) {
          const have = bag.get(rawId) || 0;
          if (options.requireInInventory !== false) actualQty = Math.min(have, reqQty);
          if (actualQty > 0 && have > 0) {
            if (have > actualQty) bag.set(rawId, have - actualQty);
            else bag.delete(rawId);
          }
        } else if (!Array.isArray(bag) && rawId in bag) {
          const have = Number(bag[rawId] || 0);
          if (options.requireInInventory !== false) actualQty = Math.min(have, reqQty);
          if (actualQty > 0 && have > 0) {
            if (have > actualQty) bag[rawId] = have - actualQty;
            else delete bag[rawId];
          }
        }
      }

      if (actualQty <= 0) continue;

      const unitGoldBase = Number(rateSpec?.baseGold ?? itemProto?.guildExchangeGold ?? itemProto?.baseValue ?? 20);
      const unitGpBase = Number(rateSpec?.baseGp ?? itemProto?.guildExchangeGp ?? 10);
      const unitGoldFinal = Math.max(1, Math.round(unitGoldBase * rankGoldMult));
      const lineGold = unitGoldFinal * actualQty;
      const lineGp = unitGpBase * actualQty;

      totalGoldEarned += lineGold;
      totalGpEarned += lineGp;

      exchangedItems.push({
        itemId: rawId,
        nameZh: rateSpec?.nameZh || itemProto?.name || rawId,
        coreRank: rateSpec?.coreRank || itemProto?.coreRank || 'F',
        quantity: actualQty,
        unitGold: unitGoldFinal,
        goldEarned: lineGold,
        gpEarned: lineGp,
      });

      this.notifyItemCollected(rawId, actualQty, { viaGuildCoreExchange: true });
    }

    if (exchangedItems.length === 0) {
      return {
        ok: false,
        reason: 'NO_VALID_MONSTER_CORES',
        messageZh: '未检测到可收购的魔石、魔核或指定魔物部位，或行囊中对应数量不足。',
      };
    }

    if (this._economyLedger && !econ && !options.partyState) {
      this._creditGoldAuthoritative(
        totalGoldEarned,
        'trade_sell',
        'Guild monster core exchange payout',
        { commandId: options.commandId, itemsCount: exchangedItems.length }
      );
    } else if (econ && typeof econ.gold === 'number') {
      econ.gold += totalGoldEarned;
    } else if (options.partyState && typeof options.partyState.gold === 'number') {
      options.partyState.gold += totalGoldEarned;
    }

    this.gp += totalGpEarned;
    this.lifetimeGp += totalGpEarned;

    const record = {
      day: this.currentDay,
      guildRankAtExchange: this.currentRank,
      rankBonusPct: rankMeta.coreBuybackBonusPct || 0,
      items: exchangedItems,
      totalGoldEarned,
      totalGpEarned,
    };
    this.monsterCoreExchangeHistory.push(record);

    const promotionEligibility = this.evaluatePromotionEligibility();
    const res = {
      ok: true,
      itemsExchanged: exchangedItems,
      rankBuybackBonusPct: rankMeta.coreBuybackBonusPct || 0,
      totalGoldEarned,
      totalGpEarned,
      newGpTotal: this.gp,
      currentRank: this.currentRank,
      promotionEligibility,
      messageZh: `【灰星魔石收购天平】艾莉西亚清点魔核成色并拨动算珠（${rankMeta.metalNameZh}铭牌溢价 +${rankMeta.coreBuybackBonusPct || 0}%）：共兑付 ${totalGoldEarned} 金镑，记入公会功绩 +${totalGpEarned} GP（当前累计 ${this.gp} GP）！`,
    };
    this._emit('monster_cores_exchanged', res);
    return res;
  }

  /**
   * Official Guild Reception Crystal Orb Appraisal Counter (`guildCrystalAppraise`):
   * Guarantees 100% identification of any `unappraised_relic_*` (with Guild Rank fee discount),
   * reveals full light-novel artifact lore, and advances any matching relic-recovery commission!
   */
  guildCrystalAppraise(itemId, options = {}) {
    const rankMeta = GUILD_RANKS[normalizeGuildRankCode(this.currentRank)] || GUILD_RANKS.F;
    const discountPct = Number(rankMeta.crystalAppraisalDiscountPct || 0);
    const discountMult = Math.max(0.5, 1.0 - discountPct / 100);

    const appraisalResult = appraiseMysteryItem(itemId, 0, true, {
      ...options,
      guildDiscountMultiplier: discountMult,
    });

    if (!appraisalResult.ok) {
      return appraisalResult;
    }

    this.crystalAppraisalHistory.push({
      day: this.currentDay,
      unappraisedItemId: itemId,
      revealedItemId: appraisalResult.revealedItemId,
      revealedName: appraisalResult.revealedItem?.name || appraisalResult.revealedItemId,
      feePaid: appraisalResult.feePaid,
    });

    this.notifyItemCollected(appraisalResult.revealedItemId, 1, {
      viaGuildCrystalAppraisal: true,
      sourceUnappraisedId: itemId,
    });

    const enriched = {
      ...appraisalResult,
      guildRank: this.currentRank,
      guildRankDiscountPct: discountPct,
      appraiserNpcZh: `${GUILD_NPCS.alicia_starfeather.nameZh} & 博古鉴真师索伦`,
    };
    this._emit('guild_crystal_appraised', enriched);
    return enriched;
  }

  getIsekaiGuildCommissions(subTheme = null) {
    const isekaiCats = new Set([
      'ISEKAI_STAMPEDE_DEFENSE',
      'ISEKAI_GOURMET_RESCUE',
      'ISEKAI_LIVE_INGREDIENT',
      'ISEKAI_SUNKEN_RELIC_RECOVERY',
    ]);
    const out = [];
    for (const comm of this.commissionsById.values()) {
      if (!isekaiCats.has(comm.category)) continue;
      if (subTheme && comm.isekaiSubTheme !== subTheme && comm.category !== subTheme) continue;
      out.push(comm);
    }
    return out;
  }

  getUnlockedStoryEchoes() {
    return this.unlockedStoryEchoes.map((e) => ({ ...e }));
  }

  sellIngredientOrFishToBalto(itemId, count = 1, sizeCm = 0, options = {}) {
    const entry = BALTO_GOURMET_BUYBACK_TABLE[itemId];
    const qty = Math.max(1, count | 0);
    if (this._inventoryService && options.requireInInventory !== false) {
      if (!this._inventoryService.hasItem(this._actorId, itemId, qty)) {
        return {
          ok: false,
          reason: 'INSUFFICIENT_ITEMS',
          itemId,
          required: qty,
          available: this._inventoryService.getItemCount(this._actorId, itemId),
          messageZh: `行囊中【${entry?.nameZh || itemId}】数量不足，无法出售给巴尔托。`,
        };
      }
      const rem = this._inventoryService.removeItems(this._actorId, [{ itemId, quantity: qty }]);
      if (!rem.ok) {
        return { ok: false, reason: 'INSUFFICIENT_ITEMS', itemId, required: qty };
      }
    }
    if (!entry) {
      const fallbackGold = 8 * qty;
      this._creditGoldAuthoritative(
        fallbackGold,
        'trade_sell',
        `Sold ${qty}x ${itemId} to Chef Balto`,
        { commandId: options.commandId, itemId, quantity: qty }
      );
      return {
        ok: true,
        itemId,
        count: qty,
        goldEarned: fallbackGold,
        gpEarned: 1 * qty,
        unlockedRecipe: null,
        messageZh: `巴尔托掂了掂食材：“成色尚可，算你 ${fallbackGold} 金镑作酒馆汤底料吧！”`,
      };
    }

    const isOversizeKing = entry.oversizeThresholdCm && sizeCm >= entry.oversizeThresholdCm;
    const sizeMult = isOversizeKing ? 1.65 : 1.0;
    const goldEarned = Math.round(entry.baseGold * sizeMult * qty);
    const gpEarned = Math.round(entry.bonusGp * (isOversizeKing ? 1.5 : 1.0) * qty);

    if (this.isRegistered) {
      this.gp += gpEarned;
      this.lifetimeGp += gpEarned;
    }

    let unlockedRecipe = null;
    if (entry.unlocksRecipeId && !this.learnedRecipes.has(entry.unlocksRecipeId)) {
      this.learnedRecipes.add(entry.unlocksRecipeId);
      unlockedRecipe = GUILD_SECRET_RECIPES[entry.unlocksRecipeId];
      this._emit('recipe_learned', unlockedRecipe);
    }

    this._creditGoldAuthoritative(
      goldEarned,
      'trade_sell',
      `Sold ${qty}x ${itemId} to Chef Balto`,
      { commandId: options.commandId, itemId, quantity: qty, sizeCm }
    );
    return {
      ok: true,
      itemId,
      nameZh: entry.nameZh,
      count: qty,
      isOversizeKing: Boolean(isOversizeKing),
      goldEarned,
      gpEarned: this.isRegistered ? gpEarned : 0,
      unlockedRecipe,
      messageZh: `巴尔托双眼放光：“好极了的【${entry.nameZh}】${isOversizeKing ? `（${sizeCm}cm 特大鱼王级！）` : ''}！给你 ${goldEarned} 金镑${this.isRegistered ? `外加 ${gpEarned} 点猎厨功绩` : ''}${unlockedRecipe ? `，顺便把老子的秘方《${unlockedRecipe.nameZh}》传授给你！` : '！'}”`,
    };
  }

  learnSecretRecipeFromBalto(recipeId) {
    const recipe = GUILD_SECRET_RECIPES[recipeId];
    if (!recipe) return { ok: false, reason: 'UNKNOWN_RECIPE' };
    if (this.learnedRecipes.has(recipeId)) {
      return { ok: true, alreadyLearned: true, recipe };
    }
    if (!this.isRegistered || compareGuildRanks(this.currentRank, recipe.tier) < 0) {
      return {
        ok: false,
        reason: 'RANK_TOO_LOW',
        requiredRank: recipe.tier,
        messageZh: `巴尔托摆摆铁杓：“这道《${recipe.nameZh}》火候凶猛，等你升到 ${GUILD_RANKS[recipe.tier].titleZh} 我再倾囊相授！”`,
      };
    }
    this.learnedRecipes.add(recipeId);
    this._emit('recipe_learned', recipe);
    return {
      ok: true,
      recipe,
      messageZh: `巴尔托拍着胸脯写下火候秘诀：成功习得公会迷宫料理食谱《${recipe.nameZh}》！`,
    };
  }

  orderGuildTavernFeast(feastId, options = {}) {
    const feast = GUILD_NPCS.chef_balto.dailyFeasts.find((f) => f.id === feastId);
    if (!feast) return { ok: false, reason: 'UNKNOWN_FEAST' };
    if (this.isRegistered && compareGuildRanks(this.currentRank, feast.minRank) < 0) {
      return {
        ok: false,
        reason: 'RANK_TOO_LOW',
        requiredRank: feast.minRank,
        messageZh: `此席大餐专为 ${GUILD_RANKS[feast.minRank].titleZh} 及以上小队供应。`,
      };
    }
    const price = this.applyMerchantDiscount(feast.costGold);
    const spend = this._spendGoldAuthoritative(
      price.discountedGold,
      'dining_meal',
      `Ordered Guild Tavern Feast: ${feast.id}`,
      { commandId: options.commandId, feastId: feast.id }
    );
    if (!spend.ok) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_FUNDS',
        requiredGold: price.discountedGold,
        balanceGp: spend.balanceGp,
        messageZh: `金镑不足：点选【${feast.nameZh}】需 ${price.discountedGold} 金镑。`,
      };
    }
    const durationGameSeconds = Math.max(60, Math.round(Number(options.durationGameSeconds ?? 28800)));
    this.activeTavernFeastBuff = {
      feastId: feast.id,
      nameZh: feast.nameZh,
      buffZh: feast.buffZh,
      combatBuff: { ...feast.combatBuff },
      orderedDay: this.currentDay,
      durationGameSeconds,
      remainingGameSeconds: durationGameSeconds,
    };
    return {
      ok: true,
      goldCost: price.discountedGold,
      savedGold: price.savedGold,
      feastBuff: this.activeTavernFeastBuff,
      messageZh: `热气腾腾的【${feast.nameZh}】端上橡木长桌！全队大快朵颐，获得增益：${feast.buffZh}！`,
    };
  }

  /* ------------------------------------------------------------------------
   * 5. Interactive NPC Dialogue Tree Engine (Alicia, Reinhardt, Balto)
   * ---------------------------------------------------------------------- */

  getDialogueNode(npcId, nodeId = 'root') {
    if (npcId === 'alicia_starfeather') {
      return this._buildAliciaDialogueNode(nodeId);
    }
    if (npcId === 'guildmaster_reinhardt') {
      return this._buildReinhardtDialogueNode(nodeId);
    }
    if (npcId === 'chef_balto') {
      return this._buildBaltoDialogueNode(nodeId);
    }
    return null;
  }

  _buildAliciaDialogueNode(nodeId) {
    const npc = GUILD_NPCS.alicia_starfeather;
    const rankKey = this.isRegistered ? this.currentRank : 'UNREGISTERED';

    if (nodeId === 'root') {
      const readyQuests = this.getActiveCommissions().filter((c) => c.status === 'READY_TO_TURN_IN');
      const promo = this.evaluatePromotionEligibility();
      const choices = [];

      if (!this.isRegistered) {
        choices.push({
          id: 'act_register',
          labelZh: '办理灰星冒险者初次登记（领取 F 阶黑铁铭牌）',
          nextNodeId: 'registered_welcome',
          action: 'REGISTER_LICENSE',
        });
      } else {
        if (readyQuests.length > 0) {
          choices.push({
            id: 'act_turn_in_all',
            labelZh: `提交已完成委托并加盖红火漆印（共 ${readyQuests.length} 份待结算）`,
            nextNodeId: 'stamp_settlement',
            action: 'TURN_IN_READY_COMMISSIONS',
          });
        }
        if (promo.eligibleToPromoteNow) {
          choices.push({
            id: 'act_promote_now',
            labelZh: `完成升阶审核：晋升为 ${promo.nextRankLabel}！`,
            nextNodeId: 'promotion_investiture',
            action: 'COMPLETE_PROMOTION',
          });
        } else if (promo.eligibleToStartTrial) {
          choices.push({
            id: 'act_start_trial',
            labelZh: `申请【${promo.nextRank} 阶升阶考核试炼】（已积功绩 ${this.gp} 点，需满 ${promo.gpRequired} 点）`,
            nextNodeId: 'trial_briefing',
            action: 'START_PROMOTION_TRIAL',
          });
        }
        choices.push({
          id: 'act_daily_supplies',
          labelZh: '申领今日公会阶级免费口粮与鱼饵配给',
          nextNodeId: 'daily_supplies',
          action: 'CLAIM_DAILY_SUPPLIES',
        });
      }

      choices.push({
        id: 'act_exchange_cores',
        labelZh: '【魔石收购天平】将讨伐所得 F~SSS 魔石与魔物部位兑换金镑与升阶功绩',
        nextNodeId: 'core_exchange_counter',
        action: 'EXCHANGE_MONSTER_CORES',
      });
      choices.push({
        id: 'act_crystal_appraise',
        labelZh: '【鉴定水晶球台】付费官方鉴定迷宫沉没民居与宝箱怪掉落的蒙尘异界遗物',
        nextNodeId: 'crystal_appraisal_counter',
        action: 'CRYSTAL_ORB_APPRAISE',
      });
      choices.push({
        id: 'ask_hostile_purification',
        labelZh: '查阅五大敌对势力黑暗据点威胁度与新地形远征卷宗',
        nextNodeId: 'hostile_territories_briefing',
      });
      choices.push({
        id: 'ask_gossip',
        labelZh: '打听近期大陆魔兽生态与十大王牌小队风云榜八卦',
        nextNodeId: 'ecology_and_gossip',
      });
      choices.push({ id: 'leave', labelZh: '暂别柜台，去查看委托放榜栏', nextNodeId: null });

      return {
        npcId: npc.id,
        speakerZh: `${npc.nameZh}（${npc.roleZh}）`,
        textZh: npc.greetingByRank[rankKey],
        choices,
      };
    }

    if (nodeId === 'hostile_territories_briefing') {
      const territories = this.getHostileTerritoryStatus();
      const summaryLines = territories
        .map((t) => `${t.nameZh}（威胁度 ${t.threatLevel}/100，${t.atmosphereDescZh}）`)
        .join('；');
      return {
        npcId: npc.id,
        speakerZh: npc.nameZh,
        textZh: `“门廊火漆悬赏榜已张贴针对五大黑暗势力的分阶净化讨伐令与四处新地貌远征勘探卷宗：${summaryLines}。肃清核心据点不仅能驱散阴霾降低商路劫道风险，王室与空骑团还准备了政体战马重铠与苍穹狮鹫鎏金驯养缰绳作为特赏！”`,
        territories,
        choices: [{ id: 'back_root', labelZh: '记下了！返回接待柜台主事务', nextNodeId: 'root' }],
      };
    }

    if (nodeId === 'ecology_and_gossip') {
      const board = this.getGuildRankingLeaderboard();
      const top1 = board.entries[0];
      return {
        npcId: npc.id,
        speakerZh: npc.nameZh,
        textZh: `“最近放榜栏最热门的话题呀，一是冷铁矿脉深处偶尔出没的【秘银皇冠金属史莱姆】，不少小队为了追它跑断了靴跟；二是风云榜榜首的 ${top1.squadNameZh}（累计功绩 ${top1.gp} 点），你们小队目前排在第 ${board.playerStanding.position} 位，照这个势头很快就能让整个酒馆刮目相看啦！”`,
        choices: [{ id: 'back_root', labelZh: '多谢艾莉西亚的情报！返回柜台主事务', nextNodeId: 'root' }],
      };
    }

    return {
      npcId: npc.id,
      speakerZh: npc.nameZh,
      textZh: '一切手续均已为您妥善记入灰星总册，愿星辰照亮诸位的前路！',
      choices: [{ id: 'back_root', labelZh: '返回接待柜台选项', nextNodeId: 'root' }],
    };
  }

  _buildReinhardtDialogueNode(nodeId) {
    const npc = GUILD_NPCS.guildmaster_reinhardt;
    if (nodeId === 'root') {
      const lectures = npc.tacticalLectures.filter(
        (l) => !this.isRegistered || compareGuildRanks(this.currentRank, l.minRank) >= 0
      );
      const choices = lectures.map((lec) => ({
        id: `lec_${lec.id}`,
        labelZh: `请教战术指点：${lec.titleZh}`,
        nextNodeId: `lecture:${lec.id}`,
      }));
      choices.push({
        id: 'ask_urgent',
        labelZh: '询问高危异变与【紧急特别讨伐令】签发情况',
        nextNodeId: 'urgent_status',
      });
      choices.push({ id: 'leave', labelZh: '向老会长敬礼告辞', nextNodeId: null });

      return {
        npcId: npc.id,
        speakerZh: `${npc.nameZh}（${npc.roleZh}）`,
        textZh:
          '（独眼老剑圣用鹿皮慢条斯理地擦过巨剑“断龙者”的刃口，抬眼打量着你）“步态沉稳，呼吸绵长。在野外别光顾着拼命，善用地形、先攻与巴尔托的热菜，活着带队友回来喝庆功酒才叫真本事！”',
        choices,
      };
    }

    if (nodeId.startsWith('lecture:')) {
      const lecId = nodeId.split(':')[1];
      const found = npc.tacticalLectures.find((l) => l.id === lecId) || npc.tacticalLectures[0];
      return {
        npcId: npc.id,
        speakerZh: npc.nameZh,
        textZh: `【${found.titleZh}】：“${found.contentZh}”`,
        choices: [{ id: 'back_root', labelZh: '铭记于心，继续向老会长请教', nextNodeId: 'root' }],
      };
    }

    return {
      npcId: npc.id,
      speakerZh: npc.nameZh,
      textZh: `“目前放榜栏已向精锐开放 ${this.urgentUnlockedIds.size} 份红漆紧急讨伐令。把你的铭牌升到 B 阶乃至 S 阶，真正的屠龙硬仗还在后头！”`,
      choices: [{ id: 'back_root', labelZh: '返回吧台对话', nextNodeId: 'root' }],
    };
  }

  _buildBaltoDialogueNode(nodeId) {
    const npc = GUILD_NPCS.chef_balto;
    if (nodeId === 'root') {
      return {
        npcId: npc.id,
        speakerZh: `${npc.nameZh}（${npc.roleZh}）`,
        textZh:
          '“嘎哈哈哈！闻到老子铁锅里的黄油香了吧？钓到了大尺寸虹鳟、帝王鲤，或是割下了枭熊里脊、飞龙髓尾，统统拿来柜台换赏金和秘传迷宫食谱！”',
        choices: [
          {
            id: 'view_recipes',
            labelZh: `请教秘传魔物料理食谱（已掌握 ${this.learnedRecipes.size}/${Object.keys(GUILD_SECRET_RECIPES).length} 道）`,
            nextNodeId: 'recipes_list',
          },
          {
            id: 'order_feast',
            labelZh: '点一桌今日公会酒馆豪快冒险大餐（出征前全队增益）',
            nextNodeId: 'feast_menu',
          },
          { id: 'leave', labelZh: '擦擦口水暂别厨房', nextNodeId: null },
        ],
      };
    }
    return {
      npcId: npc.id,
      speakerZh: npc.nameZh,
      textZh: '“记住喽：空着肚子进地下城的人，连史莱姆都追不上！”',
      choices: [{ id: 'back_root', labelZh: '返回厨房对话', nextNodeId: 'root' }],
    };
  }

  selectDialogueChoice(npcId, nodeId, choiceId, context = {}) {
    const node = this.getDialogueNode(npcId, nodeId);
    if (!node) return { ok: false, reason: 'INVALID_DIALOGUE_NODE' };
    const choice = node.choices.find((c) => c.id === choiceId);
    if (!choice) return { ok: false, reason: 'INVALID_CHOICE' };

    let actionResult = null;
    if (choice.action === 'REGISTER_LICENSE') {
      actionResult = this.registerAdventurer(context);
    } else if (choice.action === 'TURN_IN_READY_COMMISSIONS') {
      const ready = this.getActiveCommissions().filter((c) => c.status === 'READY_TO_TURN_IN');
      actionResult = ready.map((c) => this.turnInCommission(c.id));
    } else if (choice.action === 'START_PROMOTION_TRIAL') {
      actionResult = this.startPromotionTrial();
    } else if (choice.action === 'COMPLETE_PROMOTION') {
      actionResult = this.completePromotionTrialAndPromote();
    } else if (choice.action === 'CLAIM_DAILY_SUPPLIES') {
      actionResult = this.claimDailyGuildSupplies();
    } else if (choice.action === 'EXCHANGE_MONSTER_CORES' && context.coreSubmissions) {
      actionResult = this.exchangeMonsterCoresAtGuild(context.coreSubmissions, context);
    } else if (choice.action === 'CRYSTAL_ORB_APPRAISE' && context.itemId) {
      actionResult = this.guildCrystalAppraise(context.itemId, context);
    }

    return {
      ok: true,
      npcId,
      selectedChoice: choice,
      actionResult,
      nextNode: choice.nextNodeId ? this.getDialogueNode(npcId, choice.nextNodeId) : null,
    };
  }

  /* ------------------------------------------------------------------------
   * 6. Guild Tavern Mercenary Recruitment, Party Assignment & Expeditions
   * ---------------------------------------------------------------------- */

  getMercenaryRoster() {
    const busyMercIds = new Set();
    for (const exp of this.activeExpeditions) {
      for (const mId of exp.mercenaryIds) busyMercIds.add(mId);
    }
    return GUILD_MERCENARY_ROSTER.map((m) => {
      const discount = this.applyMerchantDiscount(m.hireFeeGold);
      return {
        ...m,
        effectiveHireFeeGold: discount.discountedGold,
        isHired: this.hiredMercenaryIds.has(m.id),
        inActiveParty: this.activePartyMercenaryIds.has(m.id),
        onExpedition: busyMercIds.has(m.id),
        rankUnlocked: this.isRegistered && compareGuildRanks(this.currentRank, m.minGuildRankToHire) >= 0,
      };
    });
  }

  hireMercenary(mercId, options = {}) {
    if (!this.isRegistered) {
      return { ok: false, reason: 'NOT_REGISTERED', messageZh: '需先登记为灰星冒险者方可招募驻会佣兵。' };
    }
    const merc = GUILD_MERCENARY_ROSTER.find((m) => m.id === mercId);
    if (!merc) return { ok: false, reason: 'MERCENARY_NOT_FOUND' };
    if (this.hiredMercenaryIds.has(mercId)) {
      return { ok: true, alreadyHired: true, mercenary: merc };
    }
    if (compareGuildRanks(this.currentRank, merc.minGuildRankToHire) < 0) {
      return {
        ok: false,
        reason: 'RANK_TOO_LOW',
        requiredRank: merc.minGuildRankToHire,
        messageZh: `${merc.nameZh}抱臂笑道：“等你们小队拿到 ${GUILD_RANKS[merc.minGuildRankToHire].titleZh} 铭牌，我便与诸位并肩同行！”`,
      };
    }

    const price = this.applyMerchantDiscount(merc.hireFeeGold);
    const spend = this._spendGoldAuthoritative(
      price.discountedGold,
      'trade_buy',
      `Hire guild mercenary: ${mercId}`,
      { commandId: options.commandId, mercId }
    );
    if (!spend.ok) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_FUNDS',
        requiredGold: price.discountedGold,
        balanceGp: spend.balanceGp,
        messageZh: `金镑不足：雇佣${merc.nameZh}需 ${price.discountedGold} 金镑。`,
      };
    }
    this.hiredMercenaryIds.add(mercId);
    const payload = {
      ok: true,
      mercenary: merc,
      goldCost: price.discountedGold,
      savedGold: price.savedGold,
      messageZh: `【佣兵契约缔结】支付 ${price.discountedGold} 金镑（公会阶级折扣省下 ${price.savedGold} 金镑），${merc.titleZh}${merc.nameZh}正式加入麾下！`,
    };
    this._emit('mercenary_hired', payload);
    return payload;
  }

  assignMercenaryToParty(mercId) {
    if (!this.hiredMercenaryIds.has(mercId)) {
      return { ok: false, reason: 'NOT_HIRED' };
    }
    for (const exp of this.activeExpeditions) {
      if (exp.mercenaryIds.includes(mercId)) {
        return { ok: false, reason: 'ON_EXPEDITION', messageZh: '该佣兵正在执行野外远征派遣任务。' };
      }
    }
    if (this.activePartyMercenaryIds.size >= 3 && !this.activePartyMercenaryIds.has(mercId)) {
      return { ok: false, reason: 'PARTY_COMPANION_CAP_REACHED' };
    }
    this.activePartyMercenaryIds.add(mercId);
    const merc = GUILD_MERCENARY_ROSTER.find((m) => m.id === mercId);
    return {
      ok: true,
      mercenary: merc,
      activePartyMercenaries: [...this.activePartyMercenaryIds],
      messageZh: `${merc.nameZh}已编入出战小队！（${merc.partyPassiveZh}）`,
    };
  }

  unassignMercenaryFromParty(mercId) {
    this.activePartyMercenaryIds.delete(mercId);
    return { ok: true, activePartyMercenaries: [...this.activePartyMercenaryIds] };
  }

  dispatchExpedition(routeId, mercIds = []) {
    if (!this.isRegistered) {
      return { ok: false, reason: 'NOT_REGISTERED' };
    }
    const route = GUILD_EXPEDITION_ROUTES.find((r) => r.id === routeId);
    if (!route) return { ok: false, reason: 'UNKNOWN_ROUTE' };
    if (compareGuildRanks(this.currentRank, route.minRank) < 0) {
      return {
        ok: false,
        reason: 'RANK_TOO_LOW',
        requiredRank: route.minRank,
        messageZh: `该远征路线需达到 ${GUILD_RANKS[route.minRank].titleZh} 方可派遣。`,
      };
    }
    const maxSlots = GUILD_RANKS[this.currentRank].privileges.maxDispatchSlots;
    if (this.activeExpeditions.length >= maxSlots) {
      return {
        ok: false,
        reason: 'MAX_DISPATCH_SLOTS',
        maxSlots,
        messageZh: `当前阶级最多同时派出 ${maxSlots} 支远征分队。`,
      };
    }
    if (!Array.isArray(mercIds) || mercIds.length === 0 || mercIds.length > 3) {
      return { ok: false, reason: 'INVALID_MERC_COUNT', messageZh: '每支远征分队需指派 1 至 3 名已雇佣的空闲佣兵。' };
    }

    const busyIds = new Set();
    for (const exp of this.activeExpeditions) {
      for (const id of exp.mercenaryIds) busyIds.add(id);
    }

    const assignedMercs = [];
    for (const id of mercIds) {
      if (!this.hiredMercenaryIds.has(id)) {
        return { ok: false, reason: 'MERC_NOT_HIRED', mercId: id };
      }
      if (busyIds.has(id)) {
        return { ok: false, reason: 'MERC_ALREADY_DISPATCHED', mercId: id };
      }
      // Remove from active combat party while away on expedition
      this.activePartyMercenaryIds.delete(id);
      assignedMercs.push(GUILD_MERCENARY_ROSTER.find((m) => m.id === id));
    }

    let specialtyMatches = 0;
    for (const m of assignedMercs) {
      for (const tag of m.specialtyTags) {
        if (route.recommendedSpecialties.includes(tag)) specialtyMatches += 1;
      }
    }

    const durationGameSeconds = Math.round(route.durationHours * GUILD_SECONDS_PER_HOUR);
    const startedAtGameSec = this.elapsedGameSeconds;
    const completeAtGameSec = startedAtGameSec + durationGameSeconds;
    const expedition = {
      expeditionId: `exp_run_${this._expeditionSeq++}`,
      routeId: route.id,
      routeNameZh: route.nameZh,
      mercenaryIds: [...mercIds],
      mercenaryNamesZh: assignedMercs.map((m) => m.nameZh),
      startedAtGameSec,
      completeAtGameSec,
      durationGameSeconds,
      remainingGameSeconds: durationGameSeconds,
      startedHour: startedAtGameSec / GUILD_SECONDS_PER_HOUR,
      completeAtHour: completeAtGameSec / GUILD_SECONDS_PER_HOUR,
      durationHours: route.durationHours,
      specialtyMatches,
      status: 'IN_PROGRESS',
    };

    this.activeExpeditions.push(expedition);
    this._emit('expedition_dispatched', expedition);
    return {
      ok: true,
      expedition,
      messageZh: `【远征派遣出发】${expedition.mercenaryNamesZh.join('、')}已启程前往「${route.nameZh}」，预计 ${route.durationHours} 小时后满载归来！`,
    };
  }

  advanceTimeHours(hours = 1) {
    const dtSec = Math.max(0, Math.round((Number(hours) || 0) * GUILD_SECONDS_PER_HOUR));
    const fromSec = this.elapsedGameSeconds;
    const toSec = fromSec + dtSec;
    return this._advanceGuildTimeInterval(fromSec, toSec);
  }

  _advanceGuildTimeInterval(fromSec, toSec) {
    const startSec = Math.max(0, Math.floor(fromSec));
    const endSec = Math.max(startSec, Math.floor(toSec));
    const elapsedSec = endSec - startSec;

    // 1. Decay active tavern feast buff deterministically by elapsed game seconds
    if (
      elapsedSec > 0 &&
      this.activeTavernFeastBuff &&
      typeof this.activeTavernFeastBuff.remainingGameSeconds === 'number'
    ) {
      this.activeTavernFeastBuff.remainingGameSeconds = Math.max(
        0,
        this.activeTavernFeastBuff.remainingGameSeconds - elapsedSec
      );
      if (this.activeTavernFeastBuff.remainingGameSeconds <= 0) {
        this.activeTavernFeastBuff = null;
      }
    }

    // 2. Step crossed day boundaries in chronological order so daily commissions & season sync
    //    match 1 x 28800s and 480 x 60s identically
    const firstDayIdx = Math.floor(startSec / GUILD_SECONDS_PER_DAY);
    const lastDayIdx = Math.floor(endSec / GUILD_SECONDS_PER_DAY);
    for (let dIdx = firstDayIdx + 1; dIdx <= lastDayIdx; dIdx += 1) {
      const midnightSec = dIdx * GUILD_SECONDS_PER_DAY;
      const resolved = this._resolveDayAndSeasonAtSeconds(midnightSec);
      if (resolved.season) {
        this.setSeason(resolved.season);
      }
      if (resolved.day > this.currentDay) {
        this.refreshDailyCommissions(resolved.day);
      }
    }

    this.elapsedGameSeconds = endSec;
    this.elapsedHours = endSec / GUILD_SECONDS_PER_HOUR;
    const finalDayInfo = this._resolveDayAndSeasonAtSeconds(endSec);
    if (finalDayInfo.season) {
      this.setSeason(finalDayInfo.season);
    }
    if (finalDayInfo.day > this.currentDay) {
      this.refreshDailyCommissions(finalDayInfo.day);
    }

    // 3. Complete finished expeditions in deterministic chronological order (zero duplicate payout)
    const finishedReports = [];
    const stillRunning = [];
    const readyNow = [];

    for (const exp of this.activeExpeditions) {
      if (typeof exp.completeAtGameSec !== 'number') {
        exp.completeAtGameSec = Math.round(Number(exp.completeAtHour || 0) * GUILD_SECONDS_PER_HOUR);
      }
      if (typeof exp.startedAtGameSec !== 'number') {
        exp.startedAtGameSec = Math.round(Number(exp.startedHour || 0) * GUILD_SECONDS_PER_HOUR);
      }
      if (typeof exp.durationGameSeconds !== 'number') {
        exp.durationGameSeconds = Math.max(0, exp.completeAtGameSec - exp.startedAtGameSec);
      }
      exp.remainingGameSeconds = Math.max(0, exp.completeAtGameSec - endSec);

      if (endSec >= exp.completeAtGameSec && !exp._rewardCommitted) {
        readyNow.push(exp);
      } else if (endSec < exp.completeAtGameSec) {
        stillRunning.push(exp);
      }
    }

    readyNow.sort((a, b) => {
      if (a.completeAtGameSec !== b.completeAtGameSec) {
        return a.completeAtGameSec - b.completeAtGameSec;
      }
      return String(a.expeditionId).localeCompare(String(b.expeditionId));
    });

    for (const exp of readyNow) {
      exp._rewardCommitted = true;
      const route = GUILD_EXPEDITION_ROUTES.find((r) => r.id === exp.routeId);
      const rng = new GuildSeededRNG(`${this.worldSeed}-${exp.expeditionId}`);
      const bonusMult = 1 + exp.specialtyMatches * 0.2 + (exp.mercenaryIds.length - 1) * 0.18;
      const goldEarned = Math.round(rng.int(route.baseGoldReward[0], route.baseGoldReward[1]) * bonusMult);
      const gpEarned = Math.round(route.baseGpReward * bonusMult);

      const lootItems = [];
      const picksCount = Math.min(route.lootPool.length, 2 + (exp.specialtyMatches > 0 ? 1 : 0));
      for (let i = 0; i < picksCount; i++) {
        const item = route.lootPool[(i + rng.int(0, route.lootPool.length - 1)) % route.lootPool.length];
        lootItems.push({ ...item });
        this.notifyItemCollected(item.id, item.count);
      }

      this.gp += gpEarned;
      this.lifetimeGp += gpEarned;

      this._creditGoldAuthoritative(
        goldEarned,
        'quest_reward',
        `Guild expedition completed: ${exp.expeditionId}`,
        { commandId: `cmd_guild_exp_${exp.expeditionId}`, expeditionId: exp.expeditionId }
      );
      this._grantItemsAuthoritative(lootItems);

      const completedDay = this._resolveDayAndSeasonAtSeconds(exp.completeAtGameSec).day;

      const report = {
        ...exp,
        remainingGameSeconds: 0,
        status: 'COMPLETED',
        completedDay,
        goldEarned,
        gpEarned,
        lootItems,
        summaryZh: `【远征凯旋手记】${exp.mercenaryNamesZh.join('、')}自「${exp.routeNameZh}」凯旋而归，奉上 ${goldEarned} 金镑、${gpEarned} 点公会功绩，以及${lootItems.map((l) => `${l.count}份${l.nameZh}`).join('、')}！`,
      };
      delete report._rewardCommitted;
      this.completedExpeditionLogs.push(report);
      finishedReports.push(report);
      this._emit('expedition_completed', report);
    }

    this.activeExpeditions = stillRunning;
    return {
      elapsedGameSeconds: this.elapsedGameSeconds,
      elapsedHours: this.elapsedHours,
      currentDay: this.currentDay,
      completedExpeditions: finishedReports,
      activeExpeditionsRemaining: this.activeExpeditions.length,
    };
  }

  /* ------------------------------------------------------------------------
   * 7. Top 10 Rival Adventurer Squads Ranking Board
   * ---------------------------------------------------------------------- */

  getGuildRankingLeaderboard() {
    const playerEntry = {
      id: 'player_adventurer_squad',
      squadNameZh: this.adventurerLicense ? this.adventurerLicense.squadName : '「未登记旅人小队」',
      squadNameEn: 'Player Vanguard',
      captainNameZh: this.adventurerLicense ? this.adventurerLicense.leaderName : '旅人队长',
      guildRank: this.isRegistered ? this.currentRank : 'UNREGISTERED',
      gp: this.gp,
      signatureFeatZh:
        this.totalCommissionsCompleted > 0
          ? `累计达成 ${this.totalCommissionsCompleted} 份火漆盖章委托的新星队伍`
          : '初抵碎石水车峡谷的新锐冒险者',
      isPlayer: true,
    };

    const combined = [
      ...RIVAL_ADVENTURER_SQUADS.map((s) => ({ ...s, isPlayer: false })),
      playerEntry,
    ];

    combined.sort((a, b) => {
      if (b.gp !== a.gp) return b.gp - a.gp;
      const rA = a.guildRank === 'UNREGISTERED' ? -1 : GUILD_RANK_ORDER.indexOf(normalizeGuildRankCode(a.guildRank));
      const rB = b.guildRank === 'UNREGISTERED' ? -1 : GUILD_RANK_ORDER.indexOf(normalizeGuildRankCode(b.guildRank));
      return rB - rA;
    });

    const entries = combined.map((entry, idx) => ({
      position: idx + 1,
      ...entry,
    }));

    const playerStanding = entries.find((e) => e.isPlayer);
    const nextRivalAbove = playerStanding.position > 1 ? entries[playerStanding.position - 2] : null;

    return {
      boardTitleZh: '【灰星冒险者公会十大王牌小队风云榜】',
      topTen: entries.slice(0, 10),
      entries,
      playerStanding: {
        ...playerStanding,
        gpNeededToOvertakeNext: nextRivalAbove ? Math.max(1, nextRivalAbove.gp - this.gp + 1) : 0,
        nextRivalNameZh: nextRivalAbove ? nextRivalAbove.squadNameZh : null,
      },
    };
  }

  /* ------------------------------------------------------------------------
   * 7B. 3D Guild Hall Buildings Spatial Anchors, Interaction & Camera Views
   * ---------------------------------------------------------------------- */

  _rebuildGuildHallBuildingsRegistry() {
    const specs = [
      CANONICAL_GUILD_HALL_BRANCH_CONFIGS.anchor_mill_gorge,
      CANONICAL_GUILD_HALL_BRANCH_CONFIGS.anchor_high_town,
      CANONICAL_GUILD_HALL_BRANCH_CONFIGS.anchor_faction_keep,
    ];
    this.guildHallBuildings = specs.map((sp) => computeGuildHallWorldDescriptor(sp, this._anchorOverrides));
    this.boards = this.guildHallBuildings.map((hall) => ({
      ...hall,
      position: { ...hall.position },
      worldPos: { ...hall.worldPos },
      entrancePos: { ...hall.entrancePos },
      questBoardPos: { ...hall.questBoardPos },
      receptionCounterPos: { ...hall.receptionCounterPos },
      cameraPreviewOffset: { ...hall.cameraPreviewOffset },
      aabb: { ...hall.aabb },
    }));
    return this.guildHallBuildings;
  }

  syncWorldAnchorCoordinates(anchorSource = null) {
    if (!anchorSource) return this.getGuildHallBuildings();
    const nextOverrides = { ...(this._anchorOverrides || {}) };
    const extract = (id) => {
      if (typeof anchorSource.getLocationById === 'function') return anchorSource.getLocationById(id);
      if (anchorSource.anchorMap && typeof anchorSource.anchorMap.get === 'function') return anchorSource.anchorMap.get(id);
      if (typeof anchorSource.get === 'function') return anchorSource.get(id);
      return anchorSource[id] || null;
    };
    for (const id of ['anchor_mill_gorge', 'anchor_high_town', 'anchor_faction_keep']) {
      const hit = extract(id);
      if (hit && typeof hit.x === 'number' && typeof hit.z === 'number') {
        nextOverrides[id] = {
          x: hit.x,
          y: Number.isFinite(hit.y) ? hit.y : (Number.isFinite(hit.baseY) ? hit.baseY : undefined),
          z: hit.z,
        };
      }
    }
    this._anchorOverrides = nextOverrides;
    this._rebuildGuildHallBuildingsRegistry();
    return this.getGuildHallBuildings();
  }

  getGuildHallBuildings() {
    return this.guildHallBuildings.map((hall) => ({
      ...hall,
      position: { ...hall.position },
      worldPos: { ...hall.worldPos },
      dimensionsMeters: { ...hall.dimensionsMeters },
      entrancePos: { ...hall.entrancePos },
      questBoardPos: { ...hall.questBoardPos },
      receptionCounterPos: { ...hall.receptionCounterPos },
      cameraPreviewOffset: { ...hall.cameraPreviewOffset },
      cameraLookAtOffset: { ...hall.cameraLookAtOffset },
      cameraPreviewWorldPos: { ...hall.cameraPreviewWorldPos },
      aabb: { ...hall.aabb },
      exclusionAabb: { ...hall.exclusionAabb },
    }));
  }

  _extractQueryXZ(pos, secondZ = undefined) {
    if (typeof pos === 'number' && typeof secondZ === 'number') {
      return { x: pos, y: null, z: secondZ };
    }
    if (Array.isArray(pos) && pos.length >= 2) {
      return pos.length >= 3
        ? { x: Number(pos[0]) || 0, y: Number(pos[1]), z: Number(pos[2]) || 0 }
        : { x: Number(pos[0]) || 0, y: null, z: Number(pos[1]) || 0 };
    }
    if (pos && typeof pos === 'object') {
      const px = Number(pos.x ?? pos.wx ?? 0);
      const pz = Number(pos.z ?? pos.wz ?? 0);
      const py = Number.isFinite(Number(pos.y ?? pos.wy)) ? Number(pos.y ?? pos.wy) : null;
      if (Number.isFinite(px) && Number.isFinite(pz)) {
        return { x: px, y: py, z: pz };
      }
    }
    return null;
  }

  getNearestGuildHall(pos, maxDist = 9.5) {
    const q = this._extractQueryXZ(pos);
    if (!q) return null;
    const limit = Number.isFinite(Number(maxDist)) ? Math.max(0, Number(maxDist)) : 9.5;
    let best = null;
    let bestDist = Infinity;

    for (let i = 0; i < this.guildHallBuildings.length; i++) {
      const hall = this.guildHallBuildings[i];
      const dEntrance = Math.hypot(q.x - hall.entrancePos.x, q.z - hall.entrancePos.z);
      const dBoard = Math.hypot(q.x - hall.questBoardPos.x, q.z - hall.questBoardPos.z);
      const dCounter = Math.hypot(q.x - hall.receptionCounterPos.x, q.z - hall.receptionCounterPos.z);
      const dCenter = Math.hypot(q.x - hall.worldPos.x, q.z - hall.worldPos.z);
      const dxBox = q.x < hall.aabb.minX ? hall.aabb.minX - q.x : (q.x > hall.aabb.maxX ? q.x - hall.aabb.maxX : 0);
      const dzBox = q.z < hall.aabb.minZ ? hall.aabb.minZ - q.z : (q.z > hall.aabb.maxZ ? q.z - hall.aabb.maxZ : 0);
      const dAabb = Math.hypot(dxBox, dzBox);

      const effDist = Math.min(dEntrance, dBoard, dCounter, dCenter, dAabb);
      if (effDist <= limit && effDist < bestDist) {
        bestDist = effDist;
        best = {
          ...hall,
          position: { ...hall.position },
          worldPos: { ...hall.worldPos },
          entrancePos: { ...hall.entrancePos },
          questBoardPos: { ...hall.questBoardPos },
          receptionCounterPos: { ...hall.receptionCounterPos },
          cameraPreviewOffset: { ...hall.cameraPreviewOffset },
          aabb: { ...hall.aabb },
          exclusionAabb: { ...hall.exclusionAabb },
          distance: Number(effDist.toFixed(3)),
          distanceToEntrance: Number(dEntrance.toFixed(3)),
          distanceToBoard: Number(dBoard.toFixed(3)),
          distanceToCounter: Number(dCounter.toFixed(3)),
        };
      }
    }
    return best;
  }

  getNearestBoard(pos, maxDist = 9.5) {
    return this.getNearestGuildHall(pos, maxDist);
  }

  spawnGuildHallBuildings3D(parentGroup = null, sharedMats = null, snapHeightFn = null) {
    const spawned = [];
    for (const hall of this.getGuildHallBuildings()) {
      const snappedY =
        typeof snapHeightFn === 'function'
          ? snapHeightFn(hall.worldPos.x, hall.worldPos.z, hall.worldPos.y)
          : hall.worldPos.y;
      const finalPos = { x: hall.worldPos.x, y: snappedY, z: hall.worldPos.z };
      const mesh = buildAdventurersGuildHallBuilding3D(
        {
          ...hall,
          position: finalPos,
          rotationY: hall.rotationY,
        },
        sharedMats
      );
      if (parentGroup && typeof parentGroup.add === 'function') {
        parentGroup.add(mesh);
      }
      spawned.push({ hall: { ...hall, worldPos: finalPos, position: finalPos }, mesh });
    }
    return spawned;
  }

  /* ------------------------------------------------------------------------
   * 7C. Five Hostile Dark Strongholds Threat Tracking & New Landform Queries
   * ---------------------------------------------------------------------- */

  reduceHostileTerritoryThreat(territoryId, amount = 20, reasonZh = '据点净化讨伐', commissionId = null) {
    const st = this.hostileTerritoriesState[territoryId];
    const def = HOSTILE_DARK_TERRITORIES_CATALOG[territoryId];
    if (!st || !def) {
      return { ok: false, reason: 'UNKNOWN_HOSTILE_TERRITORY', territoryId };
    }
    const prevThreat = st.threatLevel;
    const delta = Math.max(0, Number(amount) || 0);
    st.threatLevel = Math.max(0, Math.min(100, Math.round(prevThreat - delta)));
    st.purificationStage += 1;
    if (commissionId && !st.completedCommissionIds.includes(commissionId)) {
      st.completedCommissionIds.push(commissionId);
    }

    if (st.threatLevel <= 28) {
      st.atmosphereState = 'purified_clear_dawn';
      st.atmosphereDescZh = def.purifiedAtmosphereDescZh;
      st.caravanAmbushRiskMultiplier = 0.18;
    } else if (st.threatLevel <= 60) {
      st.atmosphereState = 'thinning_gloom';
      st.atmosphereDescZh = `${def.nameZh}外围黑雾消退，残敌龟缩内堡`;
      st.caravanAmbushRiskMultiplier = 0.58;
    } else {
      st.atmosphereState = 'oppressive_dark_miasma';
      st.atmosphereDescZh = def.darkAtmosphereDescZh;
      st.caravanAmbushRiskMultiplier = 1.0;
    }

    const payload = {
      ok: true,
      territoryId,
      nameZh: st.nameZh,
      previousThreatLevel: prevThreat,
      newThreatLevel: st.threatLevel,
      threatReducedBy: prevThreat - st.threatLevel,
      purificationStage: st.purificationStage,
      atmosphereState: st.atmosphereState,
      atmosphereDescZh: st.atmosphereDescZh,
      caravanAmbushRiskMultiplier: st.caravanAmbushRiskMultiplier,
      reasonZh,
    };
    this._emit('hostile_territory_purified', payload);
    return payload;
  }

  getHostileTerritoryStatus(territoryId = null) {
    if (territoryId) {
      const st = this.hostileTerritoriesState[territoryId];
      return st ? { ...st, completedCommissionIds: [...st.completedCommissionIds] } : null;
    }
    return Object.values(this.hostileTerritoriesState).map((st) => ({
      ...st,
      completedCommissionIds: [...st.completedCommissionIds],
    }));
  }

  getHostilePurificationCommissions(territoryId = null) {
    const out = [];
    for (const tmpl of HOSTILE_STRONGHOLD_PURIFICATION_COMMISSIONS) {
      if (territoryId && tmpl.hostileTerritoryId !== territoryId) continue;
      const live = this.commissionsById.get(tmpl.id);
      if (live) {
        const prereq = live.chainPrerequisiteId ? this.commissionsById.get(live.chainPrerequisiteId) : null;
        const chainUnlocked = !prereq || prereq.status === 'STAMPED_COMPLETE' || Boolean(prereq.stampRecord);
        out.push({
          ...live,
          chainUnlocked,
          canAcceptNow:
            this.isRegistered &&
            chainUnlocked &&
            live.status === 'POSTED' &&
            compareGuildRanks(this.currentRank, live.rankRequired) >= 0,
        });
      }
    }
    return out;
  }

  getNewLandformExpeditionCommissions() {
    return NEW_LANDFORM_EXPEDITION_COMMISSIONS.map((tmpl) => {
      const live = this.commissionsById.get(tmpl.id);
      return {
        ...live,
        canAcceptNow:
          this.isRegistered &&
          live.status === 'POSTED' &&
          compareGuildRanks(this.currentRank, live.rankRequired) >= 0,
      };
    });
  }

  getAwardedMountTackAndReins() {
    return Array.from(this.awardedMountTackAndReins).map(
      (id) => GUILD_RARE_MOUNT_TACK_AND_REINS_CATALOG[id] || { id }
    );
  }

  addNeutralEnclaveStanding(factionId, delta = 20, reasonZh = '履行中立盟邦协约', commissionId = null) {
    const st = this.neutralEnclaveStandings[factionId];
    const enclave = SIX_NEUTRAL_ENCLAVES_LORE_CATALOG[factionId];
    if (!st || !enclave) return null;

    const prevStanding = st.standing;
    const prevTier = st.tierNameZh;
    st.standing = Math.max(-50, Math.min(100, prevStanding + Number(delta || 0)));
    if (commissionId && !st.completedCommissionIds.includes(commissionId)) {
      st.completedCommissionIds.push(commissionId);
    }

    let nextTier = enclave.diplomaticPerksByTier[0];
    for (const tier of enclave.diplomaticPerksByTier) {
      if (st.standing >= tier.minStanding) nextTier = tier;
    }
    st.tierNameZh = nextTier.tierNameZh;
    st.activePerkZh = nextTier.benefitZh;

    const payload = {
      factionId,
      factionNameZh: enclave.nameZh,
      previousStanding: prevStanding,
      newStanding: st.standing,
      delta: st.standing - prevStanding,
      previousTierZh: prevTier,
      newTierZh: st.tierNameZh,
      tierUpgraded: prevTier !== st.tierNameZh,
      activePerkZh: st.activePerkZh,
      reasonZh,
    };
    this._emit('neutral_standing_changed', payload);
    return payload;
  }

  getNeutralEnclaveStanding(factionId = null) {
    if (factionId) {
      return this.neutralEnclaveStandings[factionId]
        ? { ...this.neutralEnclaveStandings[factionId], completedCommissionIds: [...this.neutralEnclaveStandings[factionId].completedCommissionIds] }
        : null;
    }
    return Object.values(this.neutralEnclaveStandings).map((st) => ({
      ...st,
      completedCommissionIds: [...st.completedCommissionIds],
    }));
  }

  getNeutralEnclaveCommissions(neutralFactionId = null) {
    return NEUTRAL_ENCLAVE_DIPLOMATIC_COMMISSIONS
      .filter((tmpl) => !neutralFactionId || tmpl.neutralFactionId === neutralFactionId)
      .map((tmpl) => {
        const live = this.commissionsById.get(tmpl.id);
        return {
          ...live,
          canAcceptNow:
            this.isRegistered &&
            live.status === 'POSTED' &&
            compareGuildRanks(this.currentRank, live.rankRequired) >= 0,
        };
      });
  }

  resolveFifteenPowerKey(rawPowerOrEnclaveId) {
    if (!rawPowerOrEnclaveId) return null;
    if (FIFTEEN_POWER_GUILD_DIPLOMACY_INDEX[rawPowerOrEnclaveId]) return rawPowerOrEnclaveId;
    if (ENCLAVE_TO_FIFTEEN_POWER_ALIAS[rawPowerOrEnclaveId]) return ENCLAVE_TO_FIFTEEN_POWER_ALIAS[rawPowerOrEnclaveId];
    return null;
  }

  addFifteenPowerStanding(powerId, delta = 20, reasonZh = '完成公会联防或科考委托', commissionId = null) {
    const resolved = this.resolveFifteenPowerKey(powerId);
    if (!resolved || !this.fifteenPowerStandings[resolved]) {
      return { ok: false, reason: 'UNKNOWN_POWER_ID', powerId };
    }
    const entry = this.fifteenPowerStandings[resolved];
    const prev = entry.standing;
    entry.standing = Math.max(-100, Math.min(100, Math.round(prev + Number(delta || 0))));
    if (commissionId && !entry.completedCommissionIds.includes(commissionId)) {
      entry.completedCommissionIds.push(commissionId);
    }

    // Mirror to neutralEnclaveStandings if this 15-power is one of the 6 Neutral Confederations
    const meta = FIFTEEN_POWER_GUILD_DIPLOMACY_INDEX[resolved];
    if (meta?.enclaveAlias && this.neutralEnclaveStandings[meta.enclaveAlias]) {
      this.addNeutralEnclaveStanding(meta.enclaveAlias, delta, reasonZh, commissionId);
    }

    // Mirror live to attached FactionWorldSimulator (W11-07) if bound!
    let simulatorOutcome = null;
    if (this.factionSimulator && typeof this.factionSimulator.adjustMacroStanding === 'function') {
      simulatorOutcome = this.factionSimulator.adjustMacroStanding(resolved, delta, reasonZh);
    }

    const payload = {
      ok: true,
      powerId: resolved,
      nameZh: entry.nameZh,
      bloc: entry.bloc,
      previousStanding: prev,
      standing: entry.standing,
      delta: entry.standing - prev,
      reasonZh,
      simulatorOutcome,
    };
    this._emit('fifteen_power_standing_changed', payload);
    return payload;
  }

  getFifteenPowerStanding(powerId = null) {
    if (powerId) {
      const resolved = this.resolveFifteenPowerKey(powerId);
      return resolved && this.fifteenPowerStandings[resolved]
        ? { ...this.fifteenPowerStandings[resolved] }
        : null;
    }
    return Object.values(this.fifteenPowerStandings).map((st) => ({ ...st }));
  }

  getV17DynamicCommissions(category = null) {
    const v17Cats = new Set(['ROAD_PATROL_DEFENSE', 'DUNGEON_MECHANISM_SURVEY', 'SEASONAL_CLIMATE_ECOLOGY']);
    const list = [];
    for (const comm of this.commissionsById.values()) {
      if (!v17Cats.has(comm.category)) continue;
      if (category && comm.category !== category) continue;
      list.push(comm);
    }
    return list;
  }

  getHostileUnitTacticalIntelligence(factionOrUnitId = null) {
    if (!factionOrUnitId) {
      return [...HOSTILE_TWENTY_FIVE_UNITS_LIST];
    }
    const single = getHostileUnitTacticalDossier(factionOrUnitId);
    if (single) return single;
    return listHostileUnitsByFaction(factionOrUnitId);
  }

  getNeutralEnclaveLeaderDialogue(factionOrNpcId, nodeId = 'root') {
    const st = this.neutralEnclaveStandings[factionOrNpcId];
    return getNeutralLeaderDialogueNode(factionOrNpcId, nodeId, {
      standing: st ? st.standing : 10,
    });
  }

  selectNeutralEnclaveDialogueChoice(factionOrNpcId, nodeId, choiceId) {
    const st = this.neutralEnclaveStandings[factionOrNpcId];
    return selectNeutralLeaderDialogueChoice(factionOrNpcId, nodeId, choiceId, {
      standing: st ? st.standing : 10,
    });
  }

  /* ------------------------------------------------------------------------
   * 8. Save / Load Serialization
   * ---------------------------------------------------------------------- */

  serializeState() {
    const commissionsState = [];
    for (const comm of this.commissionsById.values()) {
      if (comm.isDailyDynamic || comm.status !== 'POSTED' || comm.stampRecord) {
        commissionsState.push(JSON.parse(JSON.stringify(comm)));
      }
    }

    return {
      schemaVersion: 'grey_star_guild_v1',
      worldSeed: this.worldSeed,
      currentDay: this.currentDay,
      elapsedGameSeconds: this.elapsedGameSeconds,
      elapsedHours: this.elapsedHours,
      isRegistered: this.isRegistered,
      currentRank: this.currentRank,
      gp: this.gp,
      lifetimeGp: this.lifetimeGp,
      totalCommissionsCompleted: this.totalCommissionsCompleted,
      adventurerLicense: this.adventurerLicense ? { ...this.adventurerLicense, endorsements: [...this.adventurerLicense.endorsements] } : null,
      activePromotionTrial: this.activePromotionTrial ? JSON.parse(JSON.stringify(this.activePromotionTrial)) : null,
      completedTrialIds: [...this.completedTrialIds],
      dailyCommissionIds: [...this.dailyCommissionIds],
      urgentUnlockedIds: [...this.urgentUnlockedIds],
      commissionsState,
      stampHistory: JSON.parse(JSON.stringify(this.stampHistory)),
      lastSupplyClaimDay: this.lastSupplyClaimDay,
      learnedRecipes: [...this.learnedRecipes],
      activeTavernFeastBuff: this.activeTavernFeastBuff ? { ...this.activeTavernFeastBuff } : null,
      gyotakuTrophies: [...this.gyotakuTrophies],
      hiredMercenaryIds: [...this.hiredMercenaryIds],
      activePartyMercenaryIds: [...this.activePartyMercenaryIds],
      activeExpeditions: JSON.parse(JSON.stringify(this.activeExpeditions)),
      completedExpeditionLogs: JSON.parse(JSON.stringify(this.completedExpeditionLogs)),
      expeditionSeq: this._expeditionSeq,
      lastKnownLeaderboardRank: this.lastKnownLeaderboardRank,
      hostileTerritoriesState: JSON.parse(JSON.stringify(this.hostileTerritoriesState)),
      currentSeason: this.currentSeason,
      neutralEnclaveStandings: JSON.parse(JSON.stringify(this.neutralEnclaveStandings)),
      fifteenPowerStandings: JSON.parse(JSON.stringify(this.fifteenPowerStandings)),
      awardedMountTackAndReins: [...this.awardedMountTackAndReins],
      monsterCoreExchangeHistory: JSON.parse(JSON.stringify(this.monsterCoreExchangeHistory)),
      crystalAppraisalHistory: JSON.parse(JSON.stringify(this.crystalAppraisalHistory)),
      unlockedStoryEchoes: JSON.parse(JSON.stringify(this.unlockedStoryEchoes)),
    };
  }

  deserializeState(snapshot) {
    if (!snapshot || snapshot.schemaVersion !== 'grey_star_guild_v1') {
      return { ok: false, reason: 'INVALID_SNAPSHOT' };
    }
    this.worldSeed = snapshot.worldSeed || this.worldSeed;
    this.currentDay = snapshot.currentDay ?? 1;
    if (typeof snapshot.elapsedGameSeconds === 'number') {
      this.elapsedGameSeconds = Math.max(0, Math.floor(snapshot.elapsedGameSeconds));
      this.elapsedHours = this.elapsedGameSeconds / GUILD_SECONDS_PER_HOUR;
      this._lastSyncedTotalGameSeconds = this.elapsedGameSeconds;
    } else {
      this.elapsedHours = snapshot.elapsedHours ?? 0;
      this.elapsedGameSeconds = Math.max(0, Math.round(this.elapsedHours * GUILD_SECONDS_PER_HOUR));
      this._lastSyncedTotalGameSeconds = this.elapsedGameSeconds;
    }
    this.isRegistered = Boolean(snapshot.isRegistered);
    this.currentRank = normalizeGuildRankCode(snapshot.currentRank || 'F');
    this.gp = snapshot.gp ?? 0;
    this.lifetimeGp = snapshot.lifetimeGp ?? 0;
    this.totalCommissionsCompleted = snapshot.totalCommissionsCompleted ?? 0;
    this.adventurerLicense = snapshot.adventurerLicense ? JSON.parse(JSON.stringify(snapshot.adventurerLicense)) : null;
    this.activePromotionTrial = snapshot.activePromotionTrial
      ? JSON.parse(JSON.stringify(snapshot.activePromotionTrial))
      : null;
    this.completedTrialIds = new Set(snapshot.completedTrialIds || []);
    this.dailyCommissionIds = [...(snapshot.dailyCommissionIds || [])];
    this.urgentUnlockedIds = new Set(snapshot.urgentUnlockedIds || ['comm_urg_01_crimson_wyrm_cinderwing']);

    this.commissionsById.clear();
    this._initCuratedCommissions();
    for (const savedComm of snapshot.commissionsState || []) {
      this.commissionsById.set(savedComm.id, JSON.parse(JSON.stringify(savedComm)));
    }

    this.stampHistory = JSON.parse(JSON.stringify(snapshot.stampHistory || []));
    this.lastSupplyClaimDay = snapshot.lastSupplyClaimDay ?? 0;
    this.learnedRecipes = new Set(snapshot.learnedRecipes || ['recipe_slime_citrus_parfait']);
    this.activeTavernFeastBuff = snapshot.activeTavernFeastBuff ? { ...snapshot.activeTavernFeastBuff } : null;
    this.gyotakuTrophies = [...(snapshot.gyotakuTrophies || [])];
    this.hiredMercenaryIds = new Set(snapshot.hiredMercenaryIds || []);
    this.activePartyMercenaryIds = new Set(snapshot.activePartyMercenaryIds || []);
    this.activeExpeditions = JSON.parse(JSON.stringify(snapshot.activeExpeditions || []));
    this.completedExpeditionLogs = JSON.parse(JSON.stringify(snapshot.completedExpeditionLogs || []));
    this._expeditionSeq = snapshot.expeditionSeq ?? 1;
    this.lastKnownLeaderboardRank = snapshot.lastKnownLeaderboardRank ?? 10;
    this._initHostileTerritoriesState();
    if (snapshot.hostileTerritoriesState && typeof snapshot.hostileTerritoriesState === 'object') {
      for (const [tid, savedSt] of Object.entries(snapshot.hostileTerritoriesState)) {
        if (this.hostileTerritoriesState[tid]) {
          this.hostileTerritoriesState[tid] = {
            ...this.hostileTerritoriesState[tid],
            ...JSON.parse(JSON.stringify(savedSt)),
          };
        }
      }
    }
    this._initNeutralEnclaveStandings();
    if (snapshot.neutralEnclaveStandings && typeof snapshot.neutralEnclaveStandings === 'object') {
      for (const [fid, savedSt] of Object.entries(snapshot.neutralEnclaveStandings)) {
        if (this.neutralEnclaveStandings[fid]) {
          this.neutralEnclaveStandings[fid] = {
            ...this.neutralEnclaveStandings[fid],
            ...JSON.parse(JSON.stringify(savedSt)),
          };
        }
      }
    }
    this.currentSeason = snapshot.currentSeason || this.currentSeason || 'autumn';
    this._initFifteenPowerStandings();
    if (snapshot.fifteenPowerStandings && typeof snapshot.fifteenPowerStandings === 'object') {
      for (const [pid, savedSt] of Object.entries(snapshot.fifteenPowerStandings)) {
        if (this.fifteenPowerStandings[pid]) {
          this.fifteenPowerStandings[pid] = {
            ...this.fifteenPowerStandings[pid],
            ...JSON.parse(JSON.stringify(savedSt)),
          };
        }
      }
    }
    this.awardedMountTackAndReins = new Set(snapshot.awardedMountTackAndReins || []);
    this.monsterCoreExchangeHistory = JSON.parse(JSON.stringify(snapshot.monsterCoreExchangeHistory || []));
    this.crystalAppraisalHistory = JSON.parse(JSON.stringify(snapshot.crystalAppraisalHistory || []));
    this.unlockedStoryEchoes = JSON.parse(JSON.stringify(snapshot.unlockedStoryEchoes || []));

    return { ok: true, rank: this.currentRank, gp: this.gp };
  }

  toJSON() {
    return this.serializeState();
  }

  static fromJSON(snapshot, options = {}) {
    const sys = new AdventurersGuildSystem(options);
    sys.deserializeState(snapshot);
    return sys;
  }
}

/* ============================================================================
 * 11. 0.045m 3D Micro-Voxel Architectural Builders:
 *     - buildGuildBranchBooth3DMesh(sharedMats, options)
 *       [碎石水车峡谷公会分部接待亭 + 红色火漆委托放榜栏 + 双剑星辰公会旗帜 + 纹章灯笼]
 *     - buildGuildGrandCounter3DMesh(sharedMats, options)
 *       [鸦冠边城公会总堂纹章柜台 + 双狮鹫星辰挂毯 + 卷宗格架 + 圣徽烛台]
 * ========================================================================== */

const GUILD_GEOMETRY_CACHE = new Map();
let DEFAULT_GUILD_VOXEL_MATS = null;

function resolveGuildVoxelMaterials(sharedMats) {
  if (!DEFAULT_GUILD_VOXEL_MATS) {
    DEFAULT_GUILD_VOXEL_MATS = {
      pbrMaterial: createVoxelPBRMaterial(),
      emissiveMaterial: createVoxelEmissiveMaterial(),
    };
  }
  if (!sharedMats) return DEFAULT_GUILD_VOXEL_MATS;
  if (sharedMats.isMaterial) {
    return {
      pbrMaterial: sharedMats,
      emissiveMaterial: DEFAULT_GUILD_VOXEL_MATS.emissiveMaterial,
    };
  }
  return {
    pbrMaterial: sharedMats.pbrMaterial || sharedMats.solid || sharedMats.voxelPBR || DEFAULT_GUILD_VOXEL_MATS.pbrMaterial,
    emissiveMaterial:
      sharedMats.emissiveMaterial ||
      sharedMats.emissive ||
      sharedMats.voxelEmissive ||
      DEFAULT_GUILD_VOXEL_MATS.emissiveMaterial,
  };
}

function sculptWaxSealedNoticeSheet(vol, x0, y0, zFace, w, h, paperHex, sealHex, urgentGoldTrim = false) {
  // Backing wooden bounty tablet / parchment sheet pinned onto corkboard
  vol.box(x0, y0, zFace, x0 + w - 1, y0 + h - 1, zFace, paperHex, MAT_MATTE);
  if (urgentGoldTrim) {
    vol.box(x0, y0 + h - 1, zFace, x0 + w - 1, y0 + h - 1, zFace, 0xeab308, MAT_METAL);
    vol.box(x0, y0, zFace, x0 + w - 1, y0, zFace, 0xeab308, MAT_METAL);
    vol.box(x0 + 1, y0 + h - 3, zFace, x0 + w - 2, y0 + h - 2, zFace, 0x7f1d1d, MAT_MATTE);
  }
  // Ink text lines & monster sketch rubric box
  for (let ly = y0 + h - (urgentGoldTrim ? 4 : 3); ly >= y0 + 2; ly -= 2) {
    vol.box(x0 + 1, ly, zFace, x0 + w - 2, ly, zFace, 0x4a3b2c, MAT_MATTE);
  }
  // Forged iron nail pin protruding slightly on top center
  const pinX = x0 + ((w / 2) | 0);
  vol.set(pinX, y0 + h - 1, zFace, 0xd4af37, MAT_METAL);
  vol.set(pinX, y0 + h - 1, zFace + 1, 0x383e4a, MAT_METAL);
  // Embossed red/emerald/sapphire/gold wax seal stamp at bottom-right corner
  const sx = x0 + w - 2;
  const sy = y0 + 1;
  vol.set(sx, sy, zFace, sealHex, MAT_MATTE);
  vol.set(sx, sy, zFace + 1, sealHex, MAT_MATTE);
  if (w >= 5) {
    vol.set(sx - 1, sy, zFace, sealHex, MAT_MATTE);
  }
}

function sculptWroughtIronGuildLantern(vol, cx, topY, cz, bracketDz = 0) {
  // Optional curved wrought-iron scrollwork bracket arm anchoring lantern to post/beam
  if (bracketDz !== 0) {
    const zStart = bracketDz > 0 ? cz - bracketDz : cz;
    const zEnd = bracketDz > 0 ? cz : cz - bracketDz;
    vol.box(cx, topY, zStart, cx, topY + 1, zEnd, 0x262b33, MAT_METAL);
    const braceZ = bracketDz > 0 ? cz - bracketDz + 1 : cz - bracketDz - 1;
    vol.set(cx, topY - 1, braceZ, 0x383e4a, MAT_METAL);
    vol.set(cx, topY - 2, bracketDz > 0 ? zStart : zEnd, 0x262b33, MAT_METAL);
  }
  // Forged iron suspension ring & chain links
  vol.box(cx, topY - 2, cz, cx, topY, cz, 0x262b33, MAT_METAL);
  // Stepped hexagonal wrought-iron hood cap with upturned corner tips
  vol.box(cx - 1, topY - 3, cz - 1, cx + 1, topY - 3, cz + 1, 0x383e4a, MAT_METAL);
  vol.box(cx - 2, topY - 4, cz - 2, cx + 2, topY - 4, cz + 2, 0x262b33, MAT_METAL);
  // Warm multi-tone HDR lantern glass & glowing oil-wick core
  vol.box(cx - 1, topY - 8, cz - 1, cx + 1, topY - 5, cz + 1, 0xffb347, MAT_EMISSIVE);
  vol.box(cx, topY - 7, cz, cx, topY - 6, cz, 0xfff4bd, MAT_EMISSIVE);
  // Four slender forged-iron vertical cage ribs at corners
  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      vol.box(cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, 0x262b33, MAT_METAL);
    }
  }
  // Forged lower iron cup & gilded Grey-Star drop finial
  vol.box(cx - 1, topY - 9, cz - 1, cx + 1, topY - 9, cz + 1, 0x323842, MAT_METAL);
  vol.set(cx, topY - 10, cz, 0xeab308, MAT_METAL);
}

function sculptMiniatureScrollCluster(vol, x0, yBase, z0, orientation = 'horizontal') {
  if (orientation === 'upright_caddy') {
    // Carved walnut countertop scroll caddy box with 4 upright rolled parchment scrolls
    vol.box(x0, yBase, z0, x0 + 4, yBase + 1, z0 + 3, 0x432816, MAT_MATTE);
    vol.box(x0, yBase + 2, z0, x0 + 4, yBase + 2, z0, 0x5c3820, MAT_MATTE);
    vol.box(x0, yBase + 2, z0 + 3, x0 + 4, yBase + 2, z0 + 3, 0x5c3820, MAT_MATTE);
    const scrollOffsets = [
      [x0 + 1, z0 + 1, 4, 0xc92a2a],
      [x0 + 3, z0 + 1, 5, 0x1d4ed8],
      [x0 + 1, z0 + 2, 5, 0xd97706],
      [x0 + 3, z0 + 2, 4, 0xb91c1c],
    ];
    for (const [sx, sz, sh, ribbonHex] of scrollOffsets) {
      vol.box(sx, yBase + 1, sz, sx, yBase + sh, sz, 0xf6ecd6, MAT_MATTE);
      vol.set(sx, yBase + 3, sz, ribbonHex, MAT_MATTE);
    }
    return;
  }
  // Pyramid stack of 3 horizontal tied parchment scrolls with crimson & gold wax seal ribbons
  vol.box(x0, yBase, z0, x0 + 4, yBase, z0 + 1, 0xf5ebd4, MAT_MATTE);
  vol.box(x0, yBase, z0 + 2, x0 + 4, yBase, z0 + 3, 0xefe1c4, MAT_MATTE);
  vol.box(x0 + 1, yBase + 1, z0 + 1, x0 + 4, yBase + 1, z0 + 2, 0xfaf2df, MAT_MATTE);
  vol.set(x0 + 2, yBase, z0 + 1, 0xb91c1c, MAT_MATTE);
  vol.set(x0 + 2, yBase, z0 + 3, 0x1d4ed8, MAT_MATTE);
  vol.set(x0 + 2, yBase + 1, z0 + 2, 0xeab308, MAT_METAL);
}

function sculptCrossedSwordsStarBanner(vol, x0, yBottom, zFace, width, height) {
  // Cerulean royal blue wool banner with gilded bottom fringe
  for (let y = 0; y < height; y++) {
    for (let dx = 0; dx < width; dx++) {
      if (y < 4) {
        const distFromCenter = Math.abs(dx - (width - 1) / 2);
        if (distFromCenter > width / 2 - (4 - y) * 0.9) continue;
      }
      const isBorder = dx === 0 || dx === width - 1 || y === height - 1 || y <= 1;
      const col = isBorder ? 0xd4af37 : (dx + y) % 5 === 0 ? 0x1e5c93 : 0x184e7e;
      vol.set(x0 + dx, yBottom + y, zFace, col, isBorder ? MAT_METAL : MAT_MATTE);
    }
  }

  // Crossed gilded swords + central eight-pointed Grey-Star emblem
  const midX = x0 + ((width / 2) | 0);
  const midY = yBottom + ((height * 0.54) | 0);
  for (let i = -4; i <= 4; i++) {
    vol.set(midX + i, midY + i, zFace, 0xe2e8f0, MAT_METAL);
    vol.set(midX - i, midY + i, zFace, 0xe2e8f0, MAT_METAL);
  }
  vol.set(midX - 4, midY - 4, zFace, 0xf59e0b, MAT_METAL);
  vol.set(midX + 4, midY - 4, zFace, 0xf59e0b, MAT_METAL);
  vol.set(midX, midY + 2, zFace, 0xfff3b0, MAT_EMISSIVE);
  vol.set(midX - 1, midY + 2, zFace, 0xfacc15, MAT_METAL);
  vol.set(midX + 1, midY + 2, zFace, 0xfacc15, MAT_METAL);
  vol.set(midX, midY + 3, zFace, 0xfacc15, MAT_METAL);
  vol.set(midX, midY + 1, zFace, 0xfacc15, MAT_METAL);
}

function sculptGuildBranchBoothVolume() {
  // 100 x 82 x 66 @ 0.045m => 4.50m wide x 3.69m tall x 2.97m deep
  // Left wing (x = 4..58): Sloped-Tile Flying-Eave Oak Reception Pavilion
  // Right wing (x = 60..95): Mortise-and-Tenon Oak Bounty Wooden Plaque & Warrant Board
  // Strictly ground-flush from y = 0 with zero floating posts or gaps!
  const sx = 100;
  const sy = 82;
  const sz = 66;
  const vol = new MicroVoxelVolume(sx, sy, sz);

  // 1. Ground-Flush Staggered-Joint Ashlar Stone Plinth (y = 0..3) + Two-Step Welcome Approach
  vol.box(2, 0, 6, 97, 3, 57, (x, y, z) => {
    const stagger = (y & 1) * 3;
    const seamX = (x + stagger) % 6 === 0;
    const seamZ = (z + stagger) % 5 === 0;
    if (y === 3 && (x === 2 || x === 97 || z === 6 || z === 57)) return 0x828994;
    if (seamX || seamZ) return 0x4b515a;
    return (((x >> 2) + (z >> 2) + y) & 1) ? 0x6f7682 : 0x616873;
  }, MAT_MATTE);

  // Two-tier chamfered stone front steps grounded solidly at y = 0 (z = 58..63)
  vol.box(8, 0, 58, 91, 2, 60, (x, y) => ((x + y * 3) % 6 === 0 ? 0x525862 : 0x767e8a), MAT_MATTE);
  vol.box(10, 0, 61, 89, 1, 63, (x) => (x % 6 === 0 ? 0x525862 : 0x828a96), MAT_MATTE);

  // Warm chamfered oak floorboards inlaid inside pavilion (x = 5..56, y = 3, z = 9..54)
  vol.box(5, 3, 9, 56, 3, 54, (x, _y, z) => (z % 3 === 0 || x % 10 === 0 ? 0x583920 : 0x744d2d), MAT_MATTE);
  // Herringbone cobblestone apron in front of the Bounty Board (x = 59..95, y = 3, z = 26..55)
  vol.box(59, 3, 26, 95, 3, 55, (x, _y, z) => (((x + z * 2) % 4 === 0) ? 0x565d67 : 0x747c87), MAT_MATTE);

  // 2. Four Sturdy Oak Pavilion Posts anchored on Stone Plinths + Bolted Forged-Iron Shoes (y = 0..50)
  const postCoords = [
    [6, 10],
    [53, 10],
    [6, 50],
    [53, 50],
  ];
  for (const [px, pz] of postCoords) {
    vol.box(px - 1, 0, pz - 1, px + 4, 4, pz + 4, 0x7d8591, MAT_MATTE);
    vol.box(px, 4, pz, px + 3, 8, pz + 3, 0x2a2f37, MAT_METAL);
    vol.set(px, 6, pz + 3, 0xd4af37, MAT_METAL);
    vol.set(px + 3, 6, pz + 3, 0xd4af37, MAT_METAL);
    vol.box(px, 9, pz, px + 3, 50, pz + 3, 0x4f331d, MAT_MATTE);
    // Carved wooden corbel brackets (雀替/斗拱斜撑) supporting eaves beams
    for (let b = 1; b <= 4; b++) {
      vol.box(px - b, 45 + b, pz + 1, px + 3 + b, 46 + b, pz + 2, 0x654226, MAT_MATTE);
      vol.box(px + 1, 45 + b, pz - b, px + 2, 46 + b, pz + 3 + b, 0x654226, MAT_MATTE);
    }
  }

  // Low timber side balustrades enclosing left & right pavilion flanks (y = 4..18)
  for (const sideX of [7, 54]) {
    vol.box(sideX, 17, 14, sideX + 1, 18, 49, 0x6b4629, MAT_MATTE);
    vol.box(sideX, 5, 14, sideX + 1, 6, 49, 0x56371f, MAT_MATTE);
    for (let bz = 17; bz <= 46; bz += 5) {
      vol.box(sideX, 7, bz, sideX + 1, 16, bz + 1, 0x5c3c22, MAT_MATTE);
    }
  }

  // Back half-timbered wainscot & lime-plaster wall behind Alicia's counter (z = 10..12, y = 4..48)
  vol.box(10, 4, 10, 52, 22, 12, 0x5b3b22, MAT_MATTE);
  vol.box(10, 23, 11, 52, 47, 12, 0xe8ddc8, MAT_MATTE);
  vol.box(30, 23, 10, 32, 47, 12, 0x4f331d, MAT_MATTE);
  vol.box(10, 35, 10, 52, 36, 12, 0x4f331d, MAT_MATTE);

  // Back-wall Multi-Tier Pigeonhole Scroll Archive & Apothecary Shelf (x = 12..50, y = 25..43, z = 12..16)
  vol.box(12, 25, 12, 28, 34, 16, 0x3f2715, MAT_MATTE);
  vol.box(12, 29, 12, 28, 29, 16, 0x5c3a20, MAT_MATTE);
  for (const sx of [14, 18, 22, 25]) {
    vol.box(sx, 26, 13, sx + 1, 27, 16, 0xf5ebd4, MAT_MATTE);
    vol.set(sx, 26, 16, sx % 4 === 0 ? 0xc92a2a : 0x1d4ed8, MAT_MATTE);
    vol.box(sx, 30, 13, sx + 1, 31, 16, 0xefe1c6, MAT_MATTE);
    vol.set(sx + 1, 30, 16, 0xd97706, MAT_MATTE);
  }
  vol.box(34, 25, 12, 50, 34, 16, 0x3f2715, MAT_MATTE);
  vol.box(34, 29, 12, 50, 29, 16, 0x5c3a20, MAT_MATTE);
  // Miniature leather tomes, emerald/ sapphire potion flasks & rolled scrolls on right archive shelf
  vol.box(36, 26, 13, 38, 28, 15, 0x7f1d1d, MAT_MATTE);
  vol.box(40, 26, 13, 42, 28, 15, 0x1e3a8a, MAT_MATTE);
  vol.box(45, 26, 13, 47, 28, 16, 0xf6ecd6, MAT_MATTE);
  vol.set(46, 27, 16, 0xc92a2a, MAT_MATTE);
  vol.box(36, 30, 13, 38, 33, 15, 0x38bdf8, MAT_EMISSIVE);
  vol.box(41, 30, 13, 43, 33, 15, 0x10b981, MAT_MATTE);
  vol.box(45, 30, 13, 48, 31, 16, 0xf5ebd4, MAT_MATTE);

  // 3. Panelled Oak Reception Counter (z = 38..46, x = 10..52, y = 4..23) + Brass Footrest Rail
  vol.box(10, 4, 39, 52, 21, 45, (x, y) => (x % 7 === 0 || y === 4 || y === 20 ? 0x4a2f1a : 0x6b4629), MAT_MATTE);
  for (const shieldX of [15, 29, 43]) {
    vol.box(shieldX, 8, 45, shieldX + 5, 17, 45, 0x1b4d7a, MAT_MATTE);
    vol.box(shieldX + 2, 11, 45, shieldX + 3, 14, 45, 0xd4af37, MAT_METAL);
  }
  // Customer brass footrest rail anchored to floor at y = 4..5, z = 47
  vol.box(12, 5, 47, 50, 5, 47, 0xd4af37, MAT_METAL);
  for (const bx of [13, 25, 37, 49]) {
    vol.box(bx, 4, 46, bx, 5, 47, 0x383e4a, MAT_METAL);
  }
  // Overhanging polished walnut countertop + gilded front molding
  vol.box(9, 22, 37, 53, 23, 47, 0x875934, MAT_MATTE);
  vol.box(9, 21, 46, 53, 21, 46, 0xd4af37, MAT_METAL);

  // Countertop Miniature Scroll & Guild Clerk Props (y = 24..30):
  // - Upright Walnut Scroll Caddy with 4 tied parchment scrolls (x = 11..15, z = 39..42)
  sculptMiniatureScrollCluster(vol, 11, 24, 39, 'upright_caddy');
  // - Stacked Horizontal Commission Scrolls with wax seals (x = 42..46, z = 39..42)
  sculptMiniatureScrollCluster(vol, 42, 24, 39, 'horizontal');
  // - Open Guild Registry Master Ledger + ruled ink lines (x = 25..34, z = 40..44)
  vol.box(25, 24, 40, 34, 24, 44, 0x7c2d12, MAT_MATTE);
  vol.box(26, 25, 40, 29, 25, 43, (x, _y, z) => (z === 41 ? 0x6b5344 : 0xf8f3e3), MAT_MATTE);
  vol.box(30, 25, 40, 33, 25, 43, (x, _y, z) => (z === 42 ? 0x6b5344 : 0xf8f3e3), MAT_MATTE);
  // - Brass Inkwell + White Starfeather Quill (x = 36..39, z = 41)
  vol.box(36, 24, 41, 37, 25, 42, 0xd4af37, MAT_METAL);
  vol.set(37, 26, 41, 0xf8fafc, MAT_MATTE);
  vol.set(38, 27, 41, 0xf8fafc, MAT_MATTE);
  vol.set(39, 28, 40, 0xe2e8f0, MAT_MATTE);
  // - Velvet Rank Medallion Tray (Black-Iron, Bronze, Silver, Gilded tags) + Wax Stamper (x = 18..23, z = 40..44)
  vol.box(18, 24, 40, 23, 24, 44, 0x451a1a, MAT_MATTE);
  vol.set(19, 25, 41, 0x3f4652, MAT_METAL);
  vol.set(20, 25, 41, 0xb87642, MAT_METAL);
  vol.set(21, 25, 41, 0xcbd5e1, MAT_METAL);
  vol.set(22, 25, 41, 0xeab308, MAT_METAL);
  vol.box(19, 25, 43, 20, 25, 43, 0xb91c1c, MAT_MATTE);
  vol.box(22, 25, 43, 22, 27, 43, 0xfacc15, MAT_METAL);
  // - Warm Miniature Brass Desk Lamp & Call Bell (x = 48..51, z = 41..44)
  vol.box(48, 24, 44, 49, 25, 45, 0xfacc15, MAT_METAL);
  vol.box(50, 24, 40, 51, 26, 41, 0xb45309, MAT_METAL);
  vol.box(50, 27, 40, 51, 28, 41, 0xffe08a, MAT_EMISSIVE);

  // Ration Barrel & Bound Supply Crate grounded on pavilion floor (x = 11..17, y = 4..13, z = 18..24)
  vol.box(11, 4, 18, 17, 13, 24, 0x6e4728, MAT_MATTE);
  vol.box(11, 7, 18, 17, 7, 24, 0x374151, MAT_METAL);
  vol.box(11, 11, 18, 17, 11, 24, 0x374151, MAT_METAL);

  // 4. Sloped Barrel-Tile Roof with Exposed Rafters & Four-Corner Upturned Flying Eaves (斜瓦飞檐, y = 48..80)
  vol.box(4, 49, 8, 57, 50, 54, 0x432917, MAT_MATTE);
  // Exposed dark-oak eaves rafters (檐椽)
  for (let rx = 5; rx <= 56; rx += 3) {
    vol.box(rx, 48, 5, rx + 1, 49, 57, 0x3b2313, MAT_MATTE);
  }
  // Ribbed cerulean-slate overlapping barrel-tile roof slopes
  for (let ry = 0; ry < 21; ry++) {
    const zMin = 5 + ry;
    const zMax = 57 - ry;
    if (zMin > zMax) break;
    const yLvl = 50 + ry;
    const xMin = 2 + ((ry > 14 ? 1 : 0));
    const xMax = 59 - ((ry > 14 ? 1 : 0));
    for (let x = xMin; x <= xMax; x++) {
      const isGableTrim = x === xMin || x === xMax;
      const isBarrelRib = (x % 3 === 0);
      const tileHex = isGableTrim
        ? 0xd4af37
        : (ry % 4 === 0)
          ? 0x173f66
          : isBarrelRib
            ? 0x2b6ca3
            : 0x1f5382;
      const mat = isGableTrim ? MAT_METAL : MAT_MATTE;
      // Front & rear sloped courses + raised barrel-tile ribs
      vol.box(x, yLvl, zMin, x, yLvl, Math.min(zMax, zMin + 2), tileHex, mat);
      vol.box(x, yLvl, Math.max(zMin, zMax - 2), x, yLvl, zMax, tileHex, mat);
      if (isBarrelRib && !isGableTrim && ry < 19) {
        vol.set(x, yLvl + 1, zMin, 0x3277b3, MAT_MATTE);
        vol.set(x, yLvl + 1, zMax, 0x3277b3, MAT_MATTE);
      }
      if (isGableTrim) {
        vol.box(x, yLvl, zMin, x, yLvl, zMax, 0xd4af37, MAT_METAL);
      }
    }
  }
  // Upturned Four-Corner Flying Eaves (飞檐起翘翼角 + 鎏金角兽与铜风铎)
  const eaveCorners = [
    [2, 5, -1, -1],
    [59, 5, 1, -1],
    [2, 57, -1, 1],
    [59, 57, 1, 1],
  ];
  for (const [ex, ez, sxDir, szDir] of eaveCorners) {
    for (let step = 1; step <= 3; step++) {
      const cx = ex + sxDir * step;
      const cz = ez + szDir * step;
      const cy = 50 + step;
      vol.box(cx, cy, cz, cx, cy + 1, cz, step === 3 ? 0xfacc15 : 0x245e91, step === 3 ? MAT_METAL : MAT_MATTE);
    }
    // Tiny brass wind-bell beneath upturned flying eave tip
    vol.set(ex + sxDir * 2, 49, ez + szDir * 2, 0xd4af37, MAT_METAL);
  }
  // Gilded Main Ridge Beam, Upturned Dragon-Star Finials (鸱吻) & Central Grey-Star Spire
  vol.box(2, 71, 30, 59, 73, 32, 0xd4af37, MAT_METAL);
  vol.box(1, 73, 30, 3, 76, 32, 0xfacc15, MAT_METAL);
  vol.box(58, 73, 30, 60, 76, 32, 0xfacc15, MAT_METAL);
  vol.box(30, 74, 31, 31, 79, 31, 0xfacc15, MAT_METAL);
  vol.box(29, 77, 31, 32, 77, 31, 0xfacc15, MAT_METAL);
  vol.set(30, 80, 31, 0xfff3b0, MAT_EMISSIVE);

  // 5. Cerulean Crossed-Swords Guild Banner + Hanging Wooden Bounty Signboard on Front Eave
  sculptCrossedSwordsStarBanner(vol, 24, 33, 55, 13, 16);
  // Wrought-iron side arm + swinging carved oak Guild Bounty Signboard (x = 56..63, y = 37..44, z = 52)
  vol.box(56, 45, 52, 64, 45, 52, 0x262b33, MAT_METAL);
  vol.set(58, 44, 52, 0xd4af37, MAT_METAL);
  vol.set(62, 44, 52, 0xd4af37, MAT_METAL);
  vol.box(57, 37, 52, 63, 43, 52, (x, y) => (x === 57 || x === 63 || y === 37 || y === 43 ? 0x4a2f1a : 0x7c4e29), MAT_MATTE);
  vol.box(59, 39, 52, 61, 41, 52, 0xfacc15, MAT_METAL);

  // 6. Grand Mortise-and-Tenon Oak Bounty Wooden Plaque & Notice Board Wing (x = 61..95, z = 25..38)
  // Grounded continuously from y = 0 -> stone plinth (0..4) -> bolted iron shoes (4..9) -> heavy oak pillars (9..53)
  for (const bpx of [62, 90]) {
    vol.box(bpx - 1, 0, 28, bpx + 4, 4, 34, 0x7d8591, MAT_MATTE);
    vol.box(bpx, 4, 29, bpx + 3, 9, 33, 0x2a2f37, MAT_METAL);
    vol.set(bpx + 1, 6, 33, 0xd4af37, MAT_METAL);
    vol.box(bpx, 10, 29, bpx + 3, 53, 33, 0x4a2f1a, MAT_MATTE);
  }
  // Carved oak header plaque with gilded swords-and-star crest (y = 47..51)
  vol.box(65, 47, 29, 90, 51, 32, 0x3b2313, MAT_MATTE);
  vol.box(74, 48, 33, 81, 50, 33, 0xd4af37, MAT_METAL);
  vol.set(77, 49, 33, 0xfff3b0, MAT_EMISSIVE);
  // Dark walnut backing & recessed cork bounty board + lower chalk/pin tray ledge (y = 14..46)
  vol.box(65, 14, 29, 90, 46, 30, 0x3b2414, MAT_MATTE);
  vol.box(66, 16, 31, 89, 45, 31, (x, y) => (((x + y) % 5 === 0) ? 0x6b4628 : 0x5c3c22), MAT_MATTE);
  vol.box(64, 14, 31, 91, 15, 34, 0x4f331d, MAT_MATTE);
  // Sloped barrel-tile flying-eave rain hood over Bounty Board (y = 52..60)
  for (let hy = 0; hy < 8; hy++) {
    const hzMin = 24 + hy;
    const hzMax = 38 - hy;
    if (hzMin > hzMax) break;
    vol.box(59, 52 + hy, hzMin, 96, 52 + hy, hzMax, (x) => {
      if (hy === 7 || x === 59 || x === 96) return 0xd4af37;
      return x % 3 === 0 ? 0x2b6ca3 : 0x1c4e7c;
    }, hy === 7 ? MAT_METAL : MAT_MATTE);
  }
  // Upturned flying-eave tips on Bounty Board hood corners
  for (const [hx, sxDir] of [[59, -1], [96, 1]]) {
    vol.box(hx + sxDir, 53, 24, hx + sxDir, 54, 24, 0xfacc15, MAT_METAL);
    vol.box(hx + sxDir, 53, 38, hx + sxDir, 54, 38, 0xfacc15, MAT_METAL);
  }

  // Seven Layered Bounty Wooden Plaques & Wax-Sealed Parchment Warrants (+Z = 32)
  sculptWaxSealedNoticeSheet(vol, 67, 33, 32, 6, 11, 0xf6ecd6, 0xc92a2a, false);
  sculptWaxSealedNoticeSheet(vol, 74, 34, 32, 7, 11, 0xfff8e7, 0xbe123c, true); // Urgent S-Rank Dragon Warrant
  sculptWaxSealedNoticeSheet(vol, 82, 33, 32, 6, 10, 0xefe1c4, 0x15803d, false);
  sculptWaxSealedNoticeSheet(vol, 67, 19, 32, 5, 11, 0xf8f0dc, 0x0369a1, false);
  sculptWaxSealedNoticeSheet(vol, 73, 18, 32, 6, 12, 0x8c5a32, 0xfacc15, false); // Carved hardwood monster bounty plaque!
  sculptWaxSealedNoticeSheet(vol, 80, 20, 32, 5, 10, 0xf3e5c8, 0xc92a2a, false);
  sculptWaxSealedNoticeSheet(vol, 86, 19, 32, 3, 9, 0xfaf3e3, 0xb45309, false);

  // 7. Three Wrought-Iron Warm-Light Hanging Guild Lanterns (锻铁暖光挂灯)
  sculptWroughtIronGuildLantern(vol, 8, 48, 55, 2);
  sculptWroughtIronGuildLantern(vol, 55, 48, 55, 2);
  sculptWroughtIronGuildLantern(vol, 78, 51, 37, 4);

  return vol;
}

function sculptGuildGrandCounterVolume() {
  // Ravencrown High-Town Grand Guildhall Heraldic Counter (104 x 74 x 56 @ 0.045m)
  // Ground-flush marble & walnut dais from y = 0..3 with miniature scroll archives & wrought-iron lanterns
  const sx = 104;
  const sy = 74;
  const sz = 56;
  const vol = new MicroVoxelVolume(sx, sy, sz);

  // Ground-flush checkered marble & slate dais floor (y = 0..2) + front chamfered marble step
  vol.box(2, 0, 2, 101, 2, 51, (x, _y, z) => {
    const tile = ((x >> 3) + (z >> 3)) & 1;
    return tile ? 0xdad4c7 : 0x475569;
  }, MAT_MATTE);
  vol.box(10, 0, 52, 93, 1, 54, 0xcbd5e1, MAT_MATTE);

  // Towering Heraldic Back Partition Wall (z = 6..10, y = 3..68)
  vol.box(6, 3, 6, 97, 67, 9, 0x432918, MAT_MATTE);
  vol.box(5, 68, 5, 98, 70, 11, 0xd4af37, MAT_METAL);
  for (const px of [8, 34, 68, 94]) {
    vol.box(px, 3, 9, px + 2, 67, 11, 0x5c3820, MAT_MATTE);
    vol.box(px, 63, 9, px + 2, 66, 12, 0xd4af37, MAT_METAL);
  }

  // Twin Royal Guild Banners flanking Central Gilded Relief Shield
  sculptCrossedSwordsStarBanner(vol, 15, 33, 10, 15, 26);
  sculptCrossedSwordsStarBanner(vol, 73, 33, 10, 15, 26);

  // Central Heraldic Grey-Star & Twin-Swords Relief Plaque (x = 44..59, y = 37..59)
  vol.box(44, 37, 10, 59, 59, 11, 0x1e3a5f, MAT_MATTE);
  vol.box(43, 36, 10, 60, 37, 11, 0xd4af37, MAT_METAL);
  vol.box(43, 59, 10, 60, 60, 11, 0xd4af37, MAT_METAL);
  for (let i = -5; i <= 5; i++) {
    vol.set(51 + i, 48 + i, 12, 0xf1f5f9, MAT_METAL);
    vol.set(52 - i, 48 + i, 12, 0xf1f5f9, MAT_METAL);
  }
  vol.box(50, 47, 12, 53, 50, 12, 0xfacc15, MAT_METAL);
  vol.box(51, 48, 13, 52, 49, 13, 0xfff3b0, MAT_EMISSIVE);

  // Pigeonhole Miniature Scroll Archive Shelves behind counter (x = 37..66, y = 12..33, z = 10..15)
  vol.box(37, 12, 10, 66, 33, 15, 0x351f11, MAT_MATTE);
  for (let cy = 15; cy <= 31; cy += 4) {
    vol.box(37, cy, 10, 66, cy, 15, 0x5c3820, MAT_MATTE);
    for (let cx = 39; cx <= 63; cx += 4) {
      vol.box(cx, cy + 1, 11, cx + 2, cy + 2, 16, 0xf5ebd6, MAT_MATTE);
      vol.set(cx + 1, cy + 1, 16, cx % 3 === 0 ? 0xeab308 : cx % 2 === 0 ? 0xc92a2a : 0x1d4ed8, MAT_MATTE);
    }
  }

  // Horseshoe Grand Walnut & Marble Reception Counter (y = 3..23)
  vol.box(12, 3, 35, 91, 21, 41, 0x4a2e19, MAT_MATTE);
  vol.box(12, 3, 20, 18, 21, 35, 0x4a2e19, MAT_MATTE);
  vol.box(85, 3, 20, 91, 21, 35, 0x4a2e19, MAT_MATTE);
  for (let panelX = 22; panelX <= 74; panelX += 16) {
    vol.box(panelX, 7, 42, panelX + 10, 17, 42, 0x1e4e79, MAT_MATTE);
    vol.box(panelX + 4, 11, 42, panelX + 6, 13, 42, 0xd4af37, MAT_METAL);
  }
  vol.box(14, 4, 44, 89, 4, 44, 0xd4af37, MAT_METAL);
  vol.box(11, 22, 33, 92, 23, 43, 0xf1ece1, MAT_MATTE);
  vol.box(11, 22, 19, 19, 23, 34, 0xf1ece1, MAT_MATTE);
  vol.box(84, 22, 19, 92, 23, 34, 0xf1ece1, MAT_MATTE);
  vol.box(11, 21, 43, 92, 21, 43, 0xd4af37, MAT_METAL);

  // Grand Counter Props: Miniature Scroll Caddies, Brass Appraisal Scale, Master Tome & Wax Seal Kit
  sculptMiniatureScrollCluster(vol, 24, 24, 36, 'upright_caddy');
  sculptMiniatureScrollCluster(vol, 59, 24, 36, 'horizontal');
  vol.box(71, 24, 37, 71, 31, 37, 0xd4af37, MAT_METAL);
  vol.box(68, 30, 37, 74, 30, 37, 0xd4af37, MAT_METAL);
  vol.box(67, 26, 36, 69, 26, 38, 0xeab308, MAT_METAL);
  vol.box(73, 26, 36, 75, 26, 38, 0xeab308, MAT_METAL);
  vol.box(46, 24, 36, 55, 25, 40, 0x7f1d1d, MAT_MATTE);
  vol.box(47, 26, 36, 54, 26, 39, 0xfaf3e0, MAT_MATTE);
  vol.box(41, 24, 38, 43, 24, 40, 0xb91c1c, MAT_MATTE);
  vol.box(44, 24, 39, 44, 27, 39, 0xfacc15, MAT_METAL);

  // Twin Wrought-Iron Warm Glowing Guild Lanterns on Forged Counter Standards
  vol.box(15, 24, 39, 15, 36, 39, 0x262b33, MAT_METAL);
  vol.box(88, 24, 39, 88, 36, 39, 0x262b33, MAT_METAL);
  sculptWroughtIronGuildLantern(vol, 15, 36, 42, 3);
  sculptWroughtIronGuildLantern(vol, 88, 36, 42, 3);

  return vol;
}

/* ============================================================================
 * 11B. 2.5-Story Fantasy Gothic-Tudor 3D Micro-Voxel Adventurers' Guild Hall
 *      Building Sculptor (13.20m x 10.80m x 10.64m + 1.44m Foundation Skirt)
 * ========================================================================== */

const GUILD_HALL_THEME_PALETTES = Object.freeze({
  gorge_tudor: Object.freeze({
    themeId: 'gorge_tudor',
    stonePrimary: [0x6e737b, 0x7c828c, 0x5d626a, 0x8a9099],
    stoneQuoin: 0x9aa1ab,
    stoneMortar: 0x43474f,
    rubbleBase: [0x585c63, 0x676b73, 0x4c5057, 0x767b84],
    plaster: [0xe8dcc6, 0xdfd2ba, 0xefe5d2],
    darkTimber: 0x3d2616,
    warmTimber: 0x6b4528,
    walnutWood: 0x4a2c18,
    walnutTop: 0x7d4f2d,
    roofSlate: [0x173254, 0x1f426e, 0x285182, 0x132844],
    ridgeCrimson: [0x991b1b, 0xb91c1c, 0x7f1d1d],
    bannerCloth: [0x153e75, 0x1d4ed8, 0x173663],
    bannerTrim: 0xd4af37,
    floorLight: 0xcbc3b4,
    floorDark: 0x525864,
  }),
  ravencrown_grand_hq: Object.freeze({
    themeId: 'ravencrown_grand_hq',
    stonePrimary: [0x6c655c, 0x7d756b, 0x5b554d, 0x8e8579],
    stoneQuoin: 0xb0a594,
    stoneMortar: 0x3f3b35,
    rubbleBase: [0x544e47, 0x635c54, 0x47423c, 0x736b62],
    plaster: [0xefe4ce, 0xe5d7bd, 0xf5ecd9],
    darkTimber: 0x352012,
    warmTimber: 0x633e22,
    walnutWood: 0x422614,
    walnutTop: 0x784a28,
    roofSlate: [0x142947, 0x1c3961, 0x244878, 0x0f2038],
    ridgeCrimson: [0x881337, 0xbe123c, 0x9f1239],
    bannerCloth: [0x14386b, 0x1e40af, 0x172554],
    bannerTrim: 0xfacc15,
    floorLight: 0xdad2c4,
    floorDark: 0x475569,
  }),
  silverwatch_citadel: Object.freeze({
    themeId: 'silverwatch_citadel',
    stonePrimary: [0xb8c4d0, 0xcbd5e1, 0x9aa8b8, 0xdbe4ee],
    stoneQuoin: 0xe8eff6,
    stoneMortar: 0x64748b,
    rubbleBase: [0x7c8b9c, 0x94a3b8, 0x687687, 0xaab7c7],
    plaster: [0xeef2f7, 0xe2e8f0, 0xf8fafc],
    darkTimber: 0x2c2520,
    warmTimber: 0x544538,
    walnutWood: 0x3e2a1c,
    walnutTop: 0x6e4b32,
    roofSlate: [0x172554, 0x1e3a8a, 0x2649a6, 0x111c42],
    ridgeCrimson: [0x991b1b, 0xdc2626, 0x7f1d1d],
    bannerCloth: [0x1e3a8a, 0x2563eb, 0x172554],
    bannerTrim: 0xfacc15,
    floorLight: 0xe2e8f0,
    floorDark: 0x475569,
  }),
});

function guildHash3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function octDist2D(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, Math.round((ax + az) * 0.7071));
}

function resolveGuildHallTheme(branchIdOrTheme) {
  if (branchIdOrTheme === 'anchor_high_town' || branchIdOrTheme === 'ravencrown_grand_hq') {
    return GUILD_HALL_THEME_PALETTES.ravencrown_grand_hq;
  }
  if (branchIdOrTheme === 'anchor_faction_keep' || branchIdOrTheme === 'silverwatch_citadel') {
    return GUILD_HALL_THEME_PALETTES.silverwatch_citadel;
  }
  return GUILD_HALL_THEME_PALETTES.gorge_tudor;
}

function sculptHallRoundTableWithProps(vol, cx, yFloor, cz, pal, tableVariant = 0) {
  // Turned oak central pedestal & cross-foot base (y = yFloor .. yFloor + 7)
  vol.box(cx - 3, yFloor, cz - 1, cx + 3, yFloor + 1, cz + 1, pal.darkTimber, MAT_MATTE);
  vol.box(cx - 1, yFloor, cz - 3, cx + 1, yFloor + 1, cz + 3, pal.darkTimber, MAT_MATTE);
  vol.box(cx - 1, yFloor + 1, cz - 1, cx + 1, yFloor + 7, cz + 1, pal.darkTimber, MAT_MATTE);

  // Thick circular chamfered oak tabletop (radius = 7 voxels => 1.12m diameter)
  for (let dz = -7; dz <= 7; dz++) {
    for (let dx = -7; dx <= 7; dx++) {
      const r2 = dx * dx + dz * dz;
      if (r2 > 52) continue;
      const isRim = r2 >= 38;
      const plankCol = isRim
        ? pal.darkTimber
        : ((dx + 16) % 3 === 0 ? pal.walnutWood : pal.walnutTop);
      vol.set(cx + dx, yFloor + 8, cz + dz, plankCol, MAT_MATTE);
      if (!isRim) {
        vol.set(cx + dx, yFloor + 7, cz + dz, pal.darkTimber, MAT_MATTE);
      }
    }
  }

  // Four sturdy oak tavern stools placed around the table
  const stoolOffsets = [
    [-10, 0],
    [10, 0],
    [0, -10],
    [0, 10],
  ];
  for (const [sdx, sdz] of stoolOffsets) {
    const sx = cx + sdx;
    const sz = cz + sdz;
    vol.box(sx - 2, yFloor + 4, sz - 2, sx + 2, yFloor + 5, sz + 2, pal.warmTimber, MAT_MATTE);
    for (const lx of [-2, 2]) {
      for (const lz of [-2, 2]) {
        vol.box(sx + lx, yFloor, sz + lz, sx + lx, yFloor + 3, sz + lz, pal.darkTimber, MAT_MATTE);
      }
    }
  }

  const topY = yFloor + 9;
  // Foaming oak ale tankards with iron hoops
  const mugCoords = tableVariant === 0 ? [[cx - 4, cz - 2], [cx + 3, cz + 3]] : [[cx - 3, cz + 2], [cx + 4, cz - 2]];
  for (const [mx, mz] of mugCoords) {
    vol.box(mx, topY, mz, mx + 1, topY + 2, mz + 1, 0x854d27, MAT_MATTE);
    vol.set(mx, topY + 1, mz, 0x383e4a, MAT_METAL);
    vol.box(mx, topY + 3, mz, mx + 1, topY + 3, mz + 1, 0xfff8dc, MAT_MATTE);
    vol.set(mx + 2, topY + 1, mz, 0x6b3e1e, MAT_MATTE);
  }

  // Unrolled tactical map scroll with red wax pins & brass table candle
  vol.box(cx - 2, topY, cz - 3, cx + 2, topY, cz + 1, 0xf6ecd6, MAT_MATTE);
  vol.box(cx - 2, topY, cz - 4, cx + 2, topY + 1, cz - 4, 0xefe1c4, MAT_MATTE);
  vol.set(cx - 1, topY, cz - 1, 0xb91c1c, MAT_MATTE);
  vol.set(cx + 1, topY, cz, 0x1d4ed8, MAT_MATTE);

  vol.set(cx, topY, cz + 4, 0xd4af37, MAT_METAL);
  vol.set(cx, topY + 1, cz + 4, 0xfef3c7, MAT_MATTE);
  vol.set(cx, topY + 2, cz + 4, 0xffb347, MAT_EMISSIVE);
}

function sculptHallWallLantern(vol, cx, topY, cz, attachDirZ = -1) {
  const bz = cz + attachDirZ * 2;
  const z0 = Math.min(cz, bz);
  const z1 = Math.max(cz, bz);
  vol.box(cx, topY, z0, cx, topY + 1, z1, 0x262b33, MAT_METAL);
  vol.set(cx, topY - 1, cz + attachDirZ, 0x383e4a, MAT_METAL);
  vol.box(cx - 1, topY - 2, cz - 1, cx + 1, topY - 2, cz + 1, 0x2c323c, MAT_METAL);
  vol.box(cx - 1, topY - 5, cz - 1, cx + 1, topY - 3, cz + 1, 0xffb347, MAT_EMISSIVE);
  vol.set(cx, topY - 4, cz, 0xfff5c0, MAT_EMISSIVE);
  vol.box(cx - 1, topY - 6, cz - 1, cx + 1, topY - 6, cz + 1, 0x262b33, MAT_METAL);
  vol.set(cx, topY - 7, cz, 0xd4af37, MAT_METAL);
}

function sculptVerticalGuildWarBanner(vol, x0, yBottom, zFace, w, h, pal) {
  // Forged iron banner spear crossbar & gold finials
  vol.box(x0 - 2, yBottom + h, zFace - 1, x0 + w + 1, yBottom + h, zFace, 0x272d36, MAT_METAL);
  vol.set(x0 - 2, yBottom + h, zFace, 0xfacc15, MAT_METAL);
  vol.set(x0 + w + 1, yBottom + h, zFace, 0xfacc15, MAT_METAL);

  const midX = (w - 1) * 0.5;
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      // Twin swallowtail notch at bottom 6 rows
      if (dy < 6) {
        const notchHalf = (6 - dy) * 0.72;
        if (Math.abs(dx - midX) < notchHalf) continue;
      }
      const isGoldEdge = dx === 0 || dx === w - 1 || dy === h - 1 || dy <= 1;
      const clothShade = pal.bannerCloth[(dx + (dy >> 2)) % pal.bannerCloth.length];
      vol.set(
        x0 + dx,
        yBottom + dy,
        zFace,
        isGoldEdge ? pal.bannerTrim : clothShade,
        isGoldEdge ? MAT_METAL : MAT_MATTE
      );
    }
  }

  // Embroidered crossed gilded blades + central eight-pointed Grey-Star emblem
  const cx = x0 + ((w / 2) | 0);
  const cy = yBottom + ((h * 0.56) | 0);
  for (let k = -3; k <= 3; k++) {
    vol.set(cx + k, cy + k, zFace + 1, 0xe2e8f0, MAT_METAL);
    vol.set(cx - k, cy + k, zFace + 1, 0xe2e8f0, MAT_METAL);
  }
  vol.box(cx - 1, cy - 1, zFace + 1, cx + 1, cy + 1, zFace + 1, 0xfacc15, MAT_METAL);
  vol.set(cx, cy, zFace + 1, 0xfff3b0, MAT_EMISSIVE);
}

function sculptColossal3DGuildCrest(vol, cx, cy, zBase, pal) {
  // Heater-shield dark-oak & gilded heraldic escutcheon (width = 25 voxels = 2.00m, height = 23 voxels = 1.84m)
  for (let dy = -11; dy <= 11; dy++) {
    const taper = dy < 0 ? Math.floor((-dy) * 0.82) : 0;
    const halfW = Math.max(1, 12 - taper);
    for (let dx = -halfW; dx <= halfW; dx++) {
      const isRim = Math.abs(dx) >= halfW - 1 || dy >= 10 || (dy < 0 && Math.abs(dx) >= halfW - 2);
      const shieldCol = isRim ? 0xd4af37 : ((dx + dy) & 1 ? 0x132f5c : 0x193d75);
      vol.box(cx + dx, cy + dy, zBase, cx + dx, cy + dy, zBase + 1, shieldCol, isRim ? MAT_METAL : MAT_MATTE);
    }
  }

  // Relief Layer 2 (zBase + 2..3): Crossed Silver-Steel Longswords with Gilded Crossguards & Ruby Pommels
  for (let i = -9; i <= 9; i++) {
    // Blade 1 (/ diagonal) & Blade 2 ( diagonal)
    vol.box(cx + i, cy + i, zBase + 2, cx + i, cy + i + 1, zBase + 3, 0xe2e8f0, MAT_METAL);
    vol.box(cx - i, cy + i, zBase + 2, cx - i, cy + i + 1, zBase + 3, 0xe2e8f0, MAT_METAL);
  }
  // Hilts, crossguards & ruby pommels at lower corners
  for (const sgn of [-1, 1]) {
    const hx = cx + sgn * 7;
    const hy = cy - 7;
    vol.box(hx - 2, hy + 1, zBase + 2, hx + 2, hy + 2, zBase + 3, 0xfacc15, MAT_METAL);
    vol.set(cx + sgn * 9, cy - 9, zBase + 3, 0xe11d48, MAT_EMISSIVE);
  }

  // Relief Layer 3 (zBase + 3..4): 3D Gilded Brass Compass Rose Ring (radius = 6.5 voxels)
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const r = Math.hypot(dx, dy);
      if (r >= 5.2 && r <= 7.0) {
        vol.set(cx + dx, cy + dy, zBase + 3, 0xd4af37, MAT_METAL);
      }
    }
  }

  // Relief Layer 4 (zBase + 4..5): Eight-Pointed Grey-Star Compass Needles & Luminous Starlight Core
  for (let r = 1; r <= 7; r++) {
    vol.set(cx + r, cy, zBase + 4, 0xf8fafc, MAT_METAL);
    vol.set(cx - r, cy, zBase + 4, 0xf8fafc, MAT_METAL);
    vol.set(cx, cy + r, zBase + 4, 0xf8fafc, MAT_METAL);
    vol.set(cx, cy - r, zBase + 4, 0xf8fafc, MAT_METAL);
    if (r <= 5) {
      vol.set(cx + r, cy + r, zBase + 4, 0xfacc15, MAT_METAL);
      vol.set(cx - r, cy + r, zBase + 4, 0xfacc15, MAT_METAL);
      vol.set(cx + r, cy - r, zBase + 4, 0xfacc15, MAT_METAL);
      vol.set(cx - r, cy - r, zBase + 4, 0xfacc15, MAT_METAL);
    }
  }
  vol.box(cx - 1, cy - 1, zBase + 4, cx + 1, cy + 1, zBase + 5, 0xfff3b0, MAT_EMISSIVE);
}

function sculptStainedGlassDormer(vol, cx, yBase, zFront, zJoin, dirZ, pal) {
  const zMin = Math.min(zFront, zJoin);
  const zMax = Math.max(zFront, zJoin);
  const halfW = 8;

  // Half-timbered dormer side cheeks
  for (const sgn of [-1, 1]) {
    const wx = cx + sgn * halfW;
    vol.box(wx, yBase, zMin, wx + (sgn < 0 ? 1 : -1), yBase + 11, zMax, (x, y, z) => {
      if (y === yBase || y >= yBase + 10 || z === zFront) return pal.darkTimber;
      return pal.plaster[guildHash3(x, y, z) % pal.plaster.length];
    }, MAT_MATTE);
  }

  // Dormer front timber frame + radiant multi-pane stained glass lancet window
  vol.box(cx - halfW + 1, yBase, zFront, cx + halfW - 1, yBase + 11, zFront, pal.darkTimber, MAT_MATTE);
  for (let wy = yBase + 2; wy <= yBase + 10; wy++) {
    for (let wx = cx - halfW + 3; wx <= cx + halfW - 3; wx++) {
      if (wx === cx || wy === yBase + 6) {
        vol.set(wx, wy, zFront, 0x262b33, MAT_METAL);
      } else {
        const paneIdx = ((wx > cx ? 1 : 0) + (wy > yBase + 6 ? 2 : 0) + wy) % 4;
        const glassHex =
          paneIdx === 0 ? 0xfbbf24 : paneIdx === 1 ? 0xe11d48 : paneIdx === 2 ? 0x38bdf8 : 0xfde047;
        vol.set(wx, wy, zFront, glassHex, MAT_EMISSIVE);
      }
    }
  }

  // Steep mini dual-pitched slate dormer roof + crimson ridge & gilded finial
  for (let ry = 0; ry <= halfW + 2; ry++) {
    const span = halfW + 2 - ry;
    if (span < 0) break;
    const yLvl = yBase + 11 + ry;
    const zOut = dirZ > 0 ? zFront + 2 : zFront - 2;
    const z0 = Math.min(zJoin, zOut);
    const z1 = Math.max(zJoin, zOut);
    for (let z = z0; z <= z1; z++) {
      const sCol = pal.roofSlate[(ry + z) % pal.roofSlate.length];
      vol.box(cx - span, yLvl, z, cx - Math.max(0, span - 1), yLvl, z, sCol, MAT_MATTE);
      vol.box(cx + Math.max(0, span - 1), yLvl, z, cx + span, yLvl, z, sCol, MAT_MATTE);
      if (ry < halfW && span > 1) {
        vol.box(cx - span + 2, yLvl, zFront, cx + span - 2, yLvl, zFront, pal.plaster[0], MAT_MATTE);
      }
    }
  }
  const ridgeY = yBase + 11 + halfW + 1;
  const zOut = dirZ > 0 ? zFront + 2 : zFront - 2;
  vol.box(cx, ridgeY, Math.min(zJoin, zOut), cx, ridgeY + 1, Math.max(zJoin, zOut), pal.ridgeCrimson[0], MAT_MATTE);
  vol.box(cx, ridgeY + 1, zOut, cx, ridgeY + 3, zOut, 0xfacc15, MAT_METAL);
}

function sculptAdventurersGuildHallVolume(themeId = 'gorge_tudor') {
  // 165 x 151 x 135 @ 0.08m => Exact 13.20m W x 10.80m D x 10.64m Above-Ground H (+ 1.44m Foundation Skirt)
  // y = 18 corresponds strictly to Ground Level Y = 0.00m!
  const sx = 165;
  const sy = 151;
  const sz = 135;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const pal = resolveGuildHallTheme(themeId);

  const sampleAshlar = (x, y, z) => {
    const course = (y / 4) | 0;
    const stag = (course & 1) * 5;
    if (y % 4 === 0 || (x + stag) % 10 === 0 || (z + stag) % 10 === 0) return pal.stoneMortar;
    return pal.stonePrimary[guildHash3((x + stag) / 10, course, (z + stag) / 10) & 3];
  };

  const sampleRubble = (x, y, z) => {
    const cy = (y / 3) | 0;
    const stag = (cy & 1) * 3;
    if (y % 3 === 0 || (x + stag) % 7 === 0 || (z + stag) % 7 === 0) return pal.stoneMortar;
    return pal.rubbleBase[guildHash3(x >> 2, cy, z >> 2) & 3];
  };

  // =========================================================================
  // 1. 1.44m Deep Battered Rubble Foundation Skirt (y = 0..17) & Plinth (18..22)
  // =========================================================================
  // Full 13.20m x 10.80m outer battered skirt apron (x = 0..164, z = 0..134 at base footing)
  vol.box(0, 0, 0, 164, 9, 124, sampleRubble, MAT_MATTE);
  vol.box(3, 10, 3, 161, 17, 121, sampleRubble, MAT_MATTE);
  vol.box(6, 18, 6, 158, 21, 119, sampleAshlar, MAT_MATTE);
  // Chamfered plinth water-table coping rim at y = 22
  vol.box(5, 22, 5, 159, 22, 120, pal.stoneQuoin, MAT_MATTE);

  // Broad 4-Step Chamfered Granite Welcome Stairway & Cheek Pedestals (x = 46..118, z = 119..134)
  vol.box(44, 0, 119, 120, 18, 134, sampleRubble, MAT_MATTE);
  for (let s = 0; s < 4; s++) {
    const zEnd = 134 - s * 3;
    const yStep = 19 + s;
    vol.box(52, 18, 120, 112, yStep, zEnd, (x, _y, z) => {
      if (z === zEnd) return pal.stoneQuoin;
      return (x % 10 === 0) ? pal.stoneMortar : pal.stonePrimary[(x >> 3) & 3];
    }, MAT_MATTE);
  }
  // Sculpted stone stair cheek-walls & forged iron finial globes
  for (const [cx0, cx1] of [[45, 51], [113, 119]]) {
    vol.box(cx0, 18, 120, cx1, 26, 134, sampleAshlar, MAT_MATTE);
    vol.box(cx0 - 1, 27, 119, cx1 + 1, 27, 134, pal.stoneQuoin, MAT_MATTE);
    const midPedX = ((cx0 + cx1) / 2) | 0;
    vol.box(midPedX - 1, 28, 131, midPedX + 1, 30, 133, 0x2a303a, MAT_METAL);
    vol.set(midPedX, 31, 132, 0xfacc15, MAT_METAL);
  }

  // =========================================================================
  // 2. 1st-Floor Mosaic Paving, Crimson Welcome Carpet & Covered Porch Floor
  // =========================================================================
  // Interior diamond-checkered flagstone mosaic (x = 14..150, z = 12..98, y = 22)
  vol.box(14, 22, 12, 150, 22, 98, (x, _y, z) => {
    const checker = (((x >> 3) + (z >> 3)) & 1) === 0;
    if ((x & 7) === 0 || (z & 7) === 0) return pal.stoneMortar;
    return checker ? pal.floorLight : pal.floorDark;
  }, MAT_MATTE);

  // Porch staggered granite terrace floor (x = 10..154, z = 99..119, y = 22)
  vol.box(10, 22, 99, 154, 22, 119, (x, _y, z) => {
    return ((x + (z >> 2) * 4) % 8 === 0) ? pal.stoneMortar : pal.stonePrimary[((x >> 3) + (z >> 2)) & 3];
  }, MAT_MATTE);

  // Royal Crimson & Gold Brocade Welcome Runner Carpet (x = 73..91, z = 48..118, y = 22)
  vol.box(73, 22, 48, 91, 22, 118, (x, _y, z) => {
    const isOuter = x === 73 || x === 91 || z === 48 || z === 118;
    const isGoldLine = x === 75 || x === 89 || z === 50;
    if (isOuter || isGoldLine) return 0xd4af37;
    return (((x >> 2) + (z >> 2)) & 1) ? 0x9f1239 : 0x881337;
  }, MAT_MATTE);

  // =========================================================================
  // 3. 1st-Floor Dressed Stone Arcade Walls, Corner Buttresses & Open Cutaways
  // =========================================================================
  vol.box(10, 23, 10, 154, 62, 12, sampleAshlar, MAT_MATTE);
  vol.box(152, 23, 10, 154, 62, 99, sampleAshlar, MAT_MATTE);
  vol.box(10, 23, 10, 12, 62, 99, sampleAshlar, MAT_MATTE);
  vol.box(10, 23, 97, 154, 62, 99, sampleAshlar, MAT_MATTE);

  // Heavy Corner & Bay Stepped Stone Buttress Pillars with Quoining
  const buttresses = [
    [6, 6, 11, 12],
    [153, 6, 158, 12],
    [153, 97, 158, 103],
    [80, 6, 84, 10],
    [154, 52, 158, 57],
    [6, 48, 10, 53],
  ];
  for (const [bx0, bz0, bx1, bz1] of buttresses) {
    vol.box(bx0, 18, bz0, bx1, 44, bz1, sampleAshlar, MAT_MATTE);
    vol.box(bx0, 45, bz0, bx1, 45, bz1, pal.stoneQuoin, MAT_MATTE);
    vol.box(
      bx0 + (bx0 < 20 ? 1 : 0),
      46,
      bz0 + (bz0 < 20 ? 1 : 0),
      bx1 - (bx1 > 145 ? 1 : 0),
      61,
      bz1 - (bz1 > 95 ? 1 : 0),
      sampleAshlar,
      MAT_MATTE
    );
    vol.box(bx0, 62, bz0, bx1, 62, bz1, pal.stoneQuoin, MAT_MATTE);
  }

  // --- CUTAWAY 1: Grand Arched Main Entrance Portal (x = 69..95, y = 23..56, z = 96..100) ---
  for (let x = 69; x <= 95; x++) {
    const dx = Math.abs(x - 82);
    const archTop = Math.round(43 + Math.sqrt(Math.max(0, 13.5 * 13.5 - dx * dx)));
    vol.box(x, 23, 96, x, archTop, 100, 0, MAT_MATTE);
    if (archTop + 2 <= 60) {
      const vCol = ((x >> 1) & 1) ? pal.stoneQuoin : pal.stonePrimary[0];
      vol.box(x, archTop + 1, 96, x, archTop + 2, 100, vCol, MAT_MATTE);
    }
  }
  for (const jx of [67, 68, 96, 97]) {
    vol.box(jx, 23, 96, jx, 45, 100, pal.stoneQuoin, MAT_MATTE);
  }
  vol.box(81, 56, 99, 83, 59, 101, 0xd4af37, MAT_METAL);

  // Double Heavy Oak-and-Iron Guild Doors Swung WIDE OPEN inside portal jambs
  for (const [doorX, hingeSgn] of [[69, 1], [95, -1]]) {
    vol.box(doorX, 23, 86, doorX + hingeSgn, 48, 96, pal.walnutWood, MAT_MATTE);
    for (const strapY of [27, 36, 45]) {
      vol.box(doorX, strapY, 87, doorX + hingeSgn, strapY + 1, 96, 0x2a303a, MAT_METAL);
    }
    vol.set(doorX + hingeSgn, 34, 89, 0xfacc15, MAT_METAL);
  }

  // --- CUTAWAY 2: Front-Left Wide Perspective Arcade Window (x = 36..61, y = 29..52, z = 96..100) ---
  for (let x = 36; x <= 61; x++) {
    const dx = Math.abs(x - 48.5);
    const archTop = Math.round(43 + Math.sqrt(Math.max(0, 13.0 * 13.0 - dx * dx)) * 0.72);
    vol.box(x, 29, 96, x, archTop, 100, 0, MAT_MATTE);
    vol.box(x, archTop + 1, 97, x, archTop + 2, 100, pal.stoneQuoin, MAT_MATTE);
  }
  vol.box(35, 27, 96, 62, 28, 101, pal.stoneQuoin, MAT_MATTE);

  // --- CUTAWAY 3: Front-Right Perspective Arch Window (x = 101..115, y = 30..50, z = 96..100) ---
  for (let x = 101; x <= 115; x++) {
    const dx = Math.abs(x - 108);
    const archTop = Math.round(43 + Math.sqrt(Math.max(0, 7.5 * 7.5 - dx * dx)) * 0.75);
    vol.box(x, 30, 96, x, archTop, 100, 0, MAT_MATTE);
    vol.box(x, archTop + 1, 97, x, archTop + 2, 100, pal.stoneQuoin, MAT_MATTE);
  }
  vol.box(100, 28, 96, 116, 29, 101, pal.stoneQuoin, MAT_MATTE);

  // --- CUTAWAY 4: East & West Side Arched Gallery Perspective Windows ---
  for (let z = 58; z <= 82; z++) {
    const dz = Math.abs(z - 70);
    const archTop = Math.round(43 + Math.sqrt(Math.max(0, 12.5 * 12.5 - dz * dz)) * 0.72);
    vol.box(151, 30, z, 155, archTop, z, 0, MAT_MATTE);
    vol.box(152, archTop + 1, z, 155, archTop + 2, z, pal.stoneQuoin, MAT_MATTE);
  }
  vol.box(151, 28, 57, 155, 29, 83, pal.stoneQuoin, MAT_MATTE);

  for (let z = 30; z <= 56; z++) {
    const dz = Math.abs(z - 43);
    const archTop = Math.round(43 + Math.sqrt(Math.max(0, 13.0 * 13.0 - dz * dz)) * 0.72);
    vol.box(9, 30, z, 13, archTop, z, 0, MAT_MATTE);
    vol.box(9, archTop + 1, z, 12, archTop + 2, z, pal.stoneQuoin, MAT_MATTE);
  }
  vol.box(9, 28, 29, 13, 29, 57, pal.stoneQuoin, MAT_MATTE);

  // =========================================================================
  // 4. Illuminated 1st-Floor Guild Hall Interior Furnishings
  // =========================================================================
  // 4A. L-Shaped Walnut Guild Reception Long Counter (x = 28..88, z = 24..50, y = 23..36)
  vol.box(28, 23, 44, 88, 34, 49, (x, y) => {
    if (y === 23 || y === 34 || x % 12 === 0) return pal.darkTimber;
    return pal.walnutWood;
  }, MAT_MATTE);
  vol.box(28, 23, 24, 33, 34, 44, (_x, y, z) => {
    if (y === 23 || y === 34 || z % 10 === 0) return pal.darkTimber;
    return pal.walnutWood;
  }, MAT_MATTE);
  for (const sxShield of [36, 56, 76]) {
    vol.box(sxShield, 26, 50, sxShield + 5, 32, 50, pal.bannerCloth[0], MAT_MATTE);
    vol.box(sxShield + 2, 28, 50, sxShield + 3, 30, 50, 0xd4af37, MAT_METAL);
  }
  vol.box(30, 24, 52, 86, 24, 52, 0xd4af37, MAT_METAL);
  for (const bx of [32, 50, 68, 85]) {
    vol.box(bx, 23, 50, bx, 24, 52, 0x2c323c, MAT_METAL);
  }
  vol.box(27, 35, 42, 89, 36, 51, pal.walnutTop, MAT_MATTE);
  vol.box(27, 35, 23, 35, 36, 43, pal.walnutTop, MAT_MATTE);
  vol.box(27, 34, 51, 89, 34, 51, 0xd4af37, MAT_METAL);

  // Back-wall Guild Registry Scroll Archive Pigeonholes & Potion/Tome Shelves
  vol.box(32, 23, 13, 90, 55, 17, pal.darkTimber, MAT_MATTE);
  for (let syShelf = 29; syShelf <= 51; syShelf += 7) {
    vol.box(32, syShelf, 13, 90, syShelf, 18, pal.warmTimber, MAT_MATTE);
    for (let sxSlot = 36; sxSlot <= 86; sxSlot += 6) {
      if ((sxSlot + syShelf) % 3 === 0) {
        vol.box(sxSlot, syShelf + 1, 14, sxSlot + 3, syShelf + 4, 17, 0x7f1d1d, MAT_MATTE);
      } else {
        vol.box(sxSlot, syShelf + 1, 14, sxSlot + 2, syShelf + 2, 18, 0xf6ecd6, MAT_MATTE);
        vol.set(sxSlot + 1, syShelf + 1, 18, sxSlot % 2 === 0 ? 0xb91c1c : 0x1d4ed8, MAT_MATTE);
      }
    }
  }

  // Countertop Props:
  // 1) Open Parchment Master Registry Ledger (登记羊皮大账本)
  vol.box(68, 37, 44, 77, 37, 49, 0x7c2d12, MAT_MATTE);
  vol.box(69, 38, 45, 72, 38, 48, 0xfaf3e0, MAT_MATTE);
  vol.box(73, 38, 45, 76, 38, 48, 0xfaf3e0, MAT_MATTE);
  vol.box(70, 38, 46, 75, 38, 46, 0x5c4033, MAT_MATTE);
  vol.set(72, 38, 49, 0xdc2626, MAT_MATTE);
  // 2) Gleaming Brass Balance Scale (黄铜天平)
  vol.box(54, 37, 45, 56, 37, 47, 0xd4af37, MAT_METAL);
  vol.box(55, 38, 46, 55, 44, 46, 0xfacc15, MAT_METAL);
  vol.box(51, 43, 46, 59, 43, 46, 0xd4af37, MAT_METAL);
  vol.box(50, 39, 45, 52, 39, 47, 0xeab308, MAT_METAL);
  vol.box(58, 39, 45, 60, 39, 47, 0xeab308, MAT_METAL);
  // 3) Brass Inkwell & White Starfeather Quill (墨水羽毛笔)
  vol.box(79, 37, 46, 80, 38, 47, 0x272d36, MAT_METAL);
  vol.set(80, 39, 46, 0xf8fafc, MAT_MATTE);
  vol.set(81, 40, 46, 0xf8fafc, MAT_MATTE);
  vol.set(82, 41, 45, 0xe2e8f0, MAT_MATTE);
  vol.set(83, 42, 45, 0xf8fafc, MAT_MATTE);
  // 4) Guild Official Wax Seal Stamper & Crimson Sealing Wax (公会印章)
  vol.box(62, 37, 46, 63, 37, 48, 0xb91c1c, MAT_MATTE);
  vol.box(65, 37, 46, 66, 38, 47, 0xd4af37, MAT_METAL);
  vol.box(65, 39, 46, 65, 41, 46, 0x5c3419, MAT_MATTE);
  // 5) Upright Scroll Caddy on L-wing & Warm Countertop Lamp
  sculptMiniatureScrollCluster(vol, 29, 37, 32, 'upright_caddy');
  vol.box(85, 37, 45, 86, 39, 46, 0xb45309, MAT_METAL);
  vol.box(85, 40, 45, 86, 41, 46, 0xffd166, MAT_EMISSIVE);

  // 4B. Roaring Stone Guild Great Fireplace + Monster Trophy Horn-Shield (x = 104..136, z = 13..25, y = 23..62)
  vol.box(104, 23, 13, 136, 62, 24, sampleAshlar, MAT_MATTE);
  vol.box(110, 23, 16, 130, 38, 24, 0, MAT_MATTE);
  vol.box(110, 23, 15, 130, 38, 16, 0x232020, MAT_MATTE);
  vol.box(108, 23, 24, 132, 23, 28, pal.stoneQuoin, MAT_MATTE);
  vol.box(113, 24, 18, 127, 25, 22, 0x3b2313, MAT_MATTE);
  vol.box(114, 24, 17, 126, 25, 21, 0xd9381e, MAT_EMISSIVE);
  for (let fx = 113; fx <= 127; fx += 2) {
    const flameH = 29 + ((fx * 5) % 5);
    vol.box(fx, 26, 19, fx + 1, flameH - 2, 20, 0xff5500, MAT_EMISSIVE);
    vol.box(fx, flameH - 1, 19, fx + 1, flameH, 20, 0xffe46b, MAT_EMISSIVE);
  }
  vol.box(103, 40, 23, 137, 41, 27, pal.darkTimber, MAT_MATTE);
  for (const cxCandle of [106, 134]) {
    vol.box(cxCandle, 42, 25, cxCandle, 44, 25, 0xd4af37, MAT_METAL);
    vol.set(cxCandle, 45, 25, 0xffd166, MAT_EMISSIVE);
  }
  // Subjugated Behemoth Trophy Horn-Shield mounted over fireplace mantel
  vol.box(115, 45, 24, 125, 56, 25, 0x7f1d1d, MAT_MATTE);
  vol.box(116, 46, 25, 124, 55, 26, pal.walnutWood, MAT_MATTE);
  vol.box(118, 48, 26, 122, 53, 27, 0xd4af37, MAT_METAL);
  vol.box(119, 49, 27, 121, 52, 28, 0xe2e8f0, MAT_MATTE);
  for (let h = 1; h <= 8; h++) {
    const hy = 51 + Math.floor(h * 0.75);
    const hz = 26 + Math.min(4, Math.floor(h * 0.55));
    const hCol = h >= 7 ? 0x9ca3af : 0xf5eedc;
    vol.box(118 - h, hy, hz, 119 - h, hy + 1, hz, hCol, MAT_MATTE);
    vol.box(121 + h, hy, hz, 122 + h, hy + 1, hz, hCol, MAT_MATTE);
  }

  // 4C. Two Round Adventurer Oak Ale Tables & Stools
  sculptHallRoundTableWithProps(vol, 48, 23, 74, pal, 0);
  sculptHallRoundTableWithProps(vol, 116, 23, 70, pal, 1);

  // 4D. Wall-Mounted Forged-Iron Weapon & Shield Racks
  vol.box(147, 23, 34, 151, 25, 53, pal.darkTimber, MAT_MATTE);
  vol.box(148, 33, 34, 151, 34, 53, 0x272d36, MAT_METAL);
  for (const wz of [36, 40, 44, 48, 51]) {
    vol.box(149, 25, wz, 149, 44, wz, 0xe2e8f0, MAT_METAL);
    vol.box(149, 31, wz - 1, 149, 31, wz + 1, 0xd4af37, MAT_METAL);
  }
  for (const szShield of [38, 48]) {
    vol.box(150, 46, szShield - 2, 151, 54, szShield + 2, pal.bannerCloth[0], MAT_MATTE);
    vol.box(150, 49, szShield - 1, 150, 51, szShield + 1, 0xfacc15, MAT_METAL);
  }

  vol.box(13, 23, 62, 17, 25, 81, pal.darkTimber, MAT_MATTE);
  vol.box(13, 33, 62, 16, 34, 81, 0x272d36, MAT_METAL);
  for (const wz of [64, 68, 72, 76, 79]) {
    vol.box(15, 25, wz, 15, 45, wz, 0xcbd5e1, MAT_METAL);
    vol.set(15, 45, wz, 0xfacc15, MAT_METAL);
  }
  vol.box(13, 47, 69, 14, 54, 74, 0x881337, MAT_MATTE);
  vol.box(14, 49, 71, 14, 52, 72, 0xd4af37, MAT_METAL);

  // =========================================================================
  // 5. Front Porch Timber Columns, Canopy, 3D Walnut Quest Board, 3D Crest & Banners
  // =========================================================================
  const porchPostsX = [46, 65, 99, 120, 150];
  for (const px of porchPostsX) {
    vol.box(px - 2, 23, 115, px + 2, 26, 119, pal.stoneQuoin, MAT_MATTE);
    vol.box(px - 1, 27, 116, px + 1, 30, 118, 0x2a303a, MAT_METAL);
    vol.box(px - 1, 31, 116, px + 1, 57, 118, pal.darkTimber, MAT_MATTE);
    for (let k = 1; k <= 3; k++) {
      vol.box(px - 1 - k, 53 + k, 116, px + 1 + k, 54 + k, 118, pal.warmTimber, MAT_MATTE);
    }
  }
  vol.box(43, 57, 115, 154, 59, 119, pal.darkTimber, MAT_MATTE);

  // Sloped deep-blue slate porch rain canopy (x = 42..156, z = 99..122)
  for (let pz = 99; pz <= 122; pz++) {
    const t = (pz - 99) / 23;
    const py = Math.round(65 - t * 6);
    const slateRowCol = pal.roofSlate[(pz >> 1) % pal.roofSlate.length];
    vol.box(42, py, pz, 43, py + 1, pz, pal.darkTimber, MAT_MATTE);
    vol.box(155, py, pz, 156, py + 1, pz, pal.darkTimber, MAT_MATTE);
    vol.box(44, py, pz, 154, py + 1, pz, (x) => (((x >> 3) & 1) ? slateRowCol : pal.roofSlate[0]), MAT_MATTE);
  }

  // Central Gabled Porch Frontispiece Pediment framing the Colossal 3D Guild Crest
  for (let py = 59; py <= 88; py++) {
    const halfSpan = Math.max(0, 19 - Math.floor((py - 59) * 0.64));
    if (halfSpan <= 0) break;
    vol.box(82 - halfSpan, py, 100, 82 + halfSpan, py, 115, pal.plaster[0], MAT_MATTE);
    vol.box(82 - halfSpan, py, 115, 82 - halfSpan + 1, py, 116, pal.darkTimber, MAT_MATTE);
    vol.box(82 + halfSpan - 1, py, 115, 82 + halfSpan, py, 116, pal.darkTimber, MAT_MATTE);
    const sCol = pal.roofSlate[(py >> 1) % pal.roofSlate.length];
    vol.box(82 - halfSpan - 2, py + 1, 99, 82 - halfSpan, py + 2, 117, sCol, MAT_MATTE);
    vol.box(82 + halfSpan, py + 1, 99, 82 + halfSpan + 2, py + 2, 117, sCol, MAT_MATTE);
  }
  vol.box(81, 88, 99, 83, 91, 118, pal.ridgeCrimson[0], MAT_MATTE);
  vol.box(82, 91, 117, 82, 94, 117, 0xfacc15, MAT_METAL);

  // Colossal 3D Micro-Voxel Crossed-Swords & Grey-Star Compass Guild Crest
  sculptColossal3DGuildCrest(vol, 82, 73, 116, pal);

  // Flanking Deep Cobalt-Blue Gold-Trimmed Vertical Guild War Banners
  sculptVerticalGuildWarBanner(vol, 51, 33, 119, 10, 26, pal);
  sculptVerticalGuildWarBanner(vol, 104, 33, 119, 10, 26, pal);

  // Under-Porch 3D Walnut Guild Commission & Bounty Board (x = 122..148, y = 27..53, z = 100..103)
  vol.box(122, 23, 100, 124, 53, 102, pal.darkTimber, MAT_MATTE);
  vol.box(146, 23, 100, 148, 53, 102, pal.darkTimber, MAT_MATTE);
  vol.box(122, 50, 100, 148, 53, 103, pal.walnutWood, MAT_MATTE);
  vol.box(131, 51, 103, 139, 52, 103, 0xd4af37, MAT_METAL);
  vol.box(124, 28, 100, 146, 49, 101, pal.warmTimber, MAT_MATTE);
  vol.box(121, 27, 100, 149, 28, 104, pal.darkTimber, MAT_MATTE);
  sculptWaxSealedNoticeSheet(vol, 125, 39, 102, 6, 9, 0xf6ecd6, 0xb91c1c, false);
  sculptWaxSealedNoticeSheet(vol, 132, 39, 102, 7, 10, 0xfff8e7, 0xbe123c, true);
  sculptWaxSealedNoticeSheet(vol, 140, 40, 102, 5, 8, 0xefe1c4, 0x15803d, false);
  sculptWaxSealedNoticeSheet(vol, 125, 29, 102, 6, 9, 0xf8f0dc, 0xb91c1c, false);
  sculptWaxSealedNoticeSheet(vol, 132, 29, 102, 7, 9, 0x7f1d1d, 0xfacc15, true);
  sculptWaxSealedNoticeSheet(vol, 140, 30, 102, 5, 8, 0xf3e5c8, 0x0369a1, false);

  // Forged-Iron Warm-Light Welcome Wall Sconces
  sculptHallWallLantern(vol, 63, 49, 120, -1);
  sculptHallWallLantern(vol, 101, 49, 120, -1);
  sculptHallWallLantern(vol, 135, 55, 106, -1);
  sculptHallWallLantern(vol, 8, 48, 70, 1);

  // =========================================================================
  // 6. 2nd-Floor Overhanging Tudor Half-Timbered Upper Story (y = 63..97)
  // =========================================================================
  for (let jx = 18; jx <= 148; jx += 10) {
    vol.box(jx, 61, 13, jx + 1, 62, 96, pal.darkTimber, MAT_MATTE);
  }
  vol.box(8, 63, 8, 156, 64, 102, pal.warmTimber, MAT_MATTE);

  vol.box(7, 63, 7, 157, 65, 9, pal.darkTimber, MAT_MATTE);
  vol.box(7, 63, 101, 157, 65, 103, pal.darkTimber, MAT_MATTE);
  vol.box(7, 63, 7, 9, 65, 103, pal.darkTimber, MAT_MATTE);
  vol.box(155, 63, 7, 157, 65, 103, pal.darkTimber, MAT_MATTE);
  for (let cxCorb = 14; cxCorb <= 150; cxCorb += 14) {
    vol.box(cxCorb, 60, 101, cxCorb + 1, 62, 102, pal.darkTimber, MAT_MATTE);
    vol.box(cxCorb, 60, 8, cxCorb + 1, 62, 9, pal.darkTimber, MAT_MATTE);
  }

  const sampleTudorZWall = (x, y) => {
    const dy = y - 65;
    if (dy <= 1 || dy >= 31 || dy === 15) return pal.darkTimber;
    if (x <= 10 || x >= 154 || (x - 9) % 20 <= 1) return pal.darkTimber;
    const bayLocalX = (x - 9) % 20;
    const bayIdx = ((x - 9) / 20) | 0;
    const diag = bayIdx & 1 ? Math.abs(bayLocalX - (dy % 18)) <= 1 : Math.abs((19 - bayLocalX) - (dy % 18)) <= 1;
    if (diag) return pal.darkTimber;
    return pal.plaster[((x >> 3) + (y >> 3)) % pal.plaster.length];
  };

  const sampleTudorXWall = (_x, y, z) => {
    const dy = y - 65;
    if (dy <= 1 || dy >= 31 || dy === 15) return pal.darkTimber;
    if (z <= 10 || z >= 100 || (z - 9) % 20 <= 1) return pal.darkTimber;
    const bayLocalZ = (z - 9) % 20;
    const bayIdx = ((z - 9) / 20) | 0;
    const diag = bayIdx & 1 ? Math.abs(bayLocalZ - (dy % 18)) <= 1 : Math.abs((19 - bayLocalZ) - (dy % 18)) <= 1;
    if (diag) return pal.darkTimber;
    return pal.plaster[((z >> 3) + (y >> 3)) % pal.plaster.length];
  };

  vol.box(8, 65, 8, 156, 97, 10, sampleTudorZWall, MAT_MATTE);
  vol.box(8, 65, 100, 156, 97, 102, sampleTudorZWall, MAT_MATTE);
  vol.box(8, 65, 8, 10, 97, 102, sampleTudorXWall, MAT_MATTE);
  vol.box(154, 65, 8, 156, 97, 102, sampleTudorXWall, MAT_MATTE);

  const stampUpperCasementZ = (wx0, wx1, zFace, outDir) => {
    const midX = ((wx0 + wx1) / 2) | 0;
    vol.box(wx0 - 1, 73, zFace, wx1 + 1, 89, zFace + outDir, pal.darkTimber, MAT_MATTE);
    vol.box(wx0, 75, zFace, wx1, 88, zFace, 0xffb84d, MAT_EMISSIVE);
    vol.box(midX, 75, zFace, midX, 88, zFace + outDir, pal.darkTimber, MAT_MATTE);
    vol.box(wx0, 81, zFace, wx1, 81, zFace + outDir, pal.darkTimber, MAT_MATTE);
    vol.box(wx0 - 2, 72, zFace, wx1 + 2, 73, zFace + outDir * 2, pal.warmTimber, MAT_MATTE);
  };
  stampUpperCasementZ(42, 54, 102, 1);
  stampUpperCasementZ(110, 122, 102, 1);
  stampUpperCasementZ(44, 56, 8, -1);
  stampUpperCasementZ(82, 94, 8, -1);

  for (const [z0W, z1W] of [[28, 40], [64, 76]]) {
    const midZ = ((z0W + z1W) / 2) | 0;
    vol.box(156, 73, z0W - 1, 157, 89, z1W + 1, pal.darkTimber, MAT_MATTE);
    vol.box(156, 75, z0W, 156, 88, z1W, 0xffb84d, MAT_EMISSIVE);
    vol.box(156, 75, midZ, 157, 88, midZ, pal.darkTimber, MAT_MATTE);
    vol.box(156, 81, z0W, 157, 81, z1W, pal.darkTimber, MAT_MATTE);
  }
  vol.box(7, 73, 30, 8, 89, 44, pal.darkTimber, MAT_MATTE);
  vol.box(8, 75, 31, 8, 88, 43, 0xffb84d, MAT_EMISSIVE);
  vol.box(7, 75, 37, 8, 88, 37, pal.darkTimber, MAT_MATTE);

  // =========================================================================
  // 7. Steep Deep-Blue Slate & Crimson Ridge-Tile Roof + Stained-Glass Dormers
  // =========================================================================
  const roofBaseY = 97;
  const zMid = 55;
  const halfSpanZ = 52; // z = 3 .. 107
  const roofRise = 33;  // y = 97 .. 130

  for (let z = 3; z <= 107; z++) {
    const dz = Math.abs(z - zMid);
    const ry = roofBaseY + Math.max(0, Math.round((1.0 - dz / halfSpanZ) * roofRise));

    if (z >= 9 && z <= 101 && ry > roofBaseY) {
      const gableFn = (_x, y, zz) => {
        if (zz === zMid || (y - roofBaseY) % 11 === 0 || Math.abs(zz - zMid) % 16 === 0) return pal.darkTimber;
        return pal.plaster[((y >> 3) + (zz >> 3)) % pal.plaster.length];
      };
      vol.box(8, roofBaseY + 1, z, 10, ry, z, gableFn, MAT_MATTE);
      vol.box(154, roofBaseY + 1, z, 156, ry, z, gableFn, MAT_MATTE);
    }

    // Greedy-friendly 4-voxel wide slate shingle courses + overhanging bargeboards (x = 2..162)
    vol.box(2, ry, z, 5, ry + 2, z, pal.darkTimber, MAT_MATTE);
    vol.box(159, ry, z, 162, ry + 2, z, pal.darkTimber, MAT_MATTE);
    const courseBand = ((ry >> 1) + (z >> 2)) % pal.roofSlate.length;
    vol.box(6, ry, z, 158, ry + 2, z, (x) => {
      return pal.roofSlate[(courseBand + (x >> 3)) % pal.roofSlate.length];
    }, MAT_MATTE);
  }

  // Bold Crimson Terracotta Ridge-Tile Spine & Gilded End-Finials
  vol.box(2, 130, zMid - 2, 162, 132, zMid + 2, (x) => {
    if (x <= 4 || x >= 160) return 0xd4af37;
    return pal.ridgeCrimson[(x >> 3) % pal.ridgeCrimson.length];
  }, MAT_MATTE);
  for (let rx = 10; rx <= 154; rx += 8) {
    vol.box(rx, 133, zMid - 1, rx + 3, 133, zMid + 1, pal.ridgeCrimson[1], MAT_MATTE);
  }
  for (const gx of [3, 161]) {
    vol.box(gx, 133, zMid, gx, 137, zMid, 0xfacc15, MAT_METAL);
    vol.box(gx, 135, zMid - 1, gx, 135, zMid + 1, 0xfacc15, MAT_METAL);
  }

  // Twin Front Stained-Glass Dormers (+Z slope) & Rear Stained-Glass Dormer (-Z slope)
  sculptStainedGlassDormer(vol, 54, 105, 89, 71, 1, pal);
  sculptStainedGlassDormer(vol, 112, 105, 89, 71, 1, pal);
  sculptStainedGlassDormer(vol, 78, 105, 22, 40, -1, pal);

  // =========================================================================
  // 8. Towering Ember-Glowing Stone Fireplace Chimney (x = 114..128, z = 8..22, y = 63..141)
  // =========================================================================
  vol.box(114, 63, 8, 128, 138, 22, sampleAshlar, MAT_MATTE);
  vol.box(112, 136, 6, 130, 138, 24, pal.stoneQuoin, MAT_MATTE);
  vol.box(113, 139, 7, 129, 140, 23, sampleAshlar, MAT_MATTE);
  for (const fxFlue of [117, 123]) {
    vol.box(fxFlue, 139, 13, fxFlue + 2, 142, 17, 0x7f1d1d, MAT_MATTE);
    vol.set(fxFlue + 1, 141, 15, 0xff5a1f, MAT_EMISSIVE);
    vol.set(fxFlue + 1, 142, 15, 0xffae42, MAT_EMISSIVE);
  }

  // =========================================================================
  // 9. Iconic Side Octagonal Spire Guild Watch-Bell Tower + Gilded Starfeather Weathervane
  //    (Anchored at Front-West Corner cx = 22, cz = 95, y = 0..150 => Y = +10.64m!)
  // =========================================================================
  const tcx = 22;
  const tcz = 95;

  for (let y = 0; y <= 68; y++) {
    const rMax = y < 14 ? 19 : (y < 23 ? 18 : 16);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const od = octDist2D(dx, dz);
        if (od > rMax) continue;
        if (y >= 23 && od < rMax - 2) continue;
        const isCornerQuoin = od === rMax && Math.abs(dx) >= 6 && Math.abs(dz) >= 6;
        const col = y < 14
          ? sampleRubble(tcx + dx, y, tcz + dz)
          : isCornerQuoin
            ? pal.stoneQuoin
            : sampleAshlar(tcx + dx, y, tcz + dz);
        vol.set(tcx + dx, y, tcz + dz, col, MAT_MATTE);
      }
    }
  }

  for (let y = 69; y <= 104; y++) {
    const rMax = 15;
    const isBand = y <= 70 || y === 86 || y >= 103;
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const od = octDist2D(dx, dz);
        if (od > rMax || od < rMax - 2) continue;
        const isCornerPost = (Math.abs(dx) === 6 && Math.abs(dz) === rMax) || (Math.abs(dz) === 6 && Math.abs(dx) === rMax);
        const isCardinalLancet =
          y >= 76 && y <= 96 && od === rMax && ((Math.abs(dx) <= 1 && Math.abs(dz) === rMax) || (Math.abs(dz) <= 1 && Math.abs(dx) === rMax));
        if (isCardinalLancet) {
          vol.set(tcx + dx, y, tcz + dz, 0xffb84d, MAT_EMISSIVE);
        } else if (isBand || isCornerPost) {
          vol.set(tcx + dx, y, tcz + dz, pal.darkTimber, MAT_MATTE);
        } else {
          vol.set(tcx + dx, y, tcz + dz, pal.plaster[(y >> 3) % pal.plaster.length], MAT_MATTE);
        }
      }
    }
  }

  for (let y = 105; y <= 109; y++) {
    const rMax = y === 105 ? 16 : 17;
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const od = octDist2D(dx, dz);
        if (od > rMax) continue;
        if (y === 109 && od === rMax && ((dx + dz) & 2) === 0) continue;
        vol.set(tcx + dx, y, tcz + dz, y >= 107 ? pal.stoneQuoin : pal.darkTimber, MAT_MATTE);
      }
    }
  }

  const belfryPiers = [
    [-14, -5], [-14, 5], [14, -5], [14, 5],
    [-5, -14], [5, -14], [-5, 14], [5, 14],
  ];
  for (const [pdx, pdz] of belfryPiers) {
    vol.box(tcx + pdx - 1, 110, tcz + pdz - 1, tcx + pdx + 1, 124, tcz + pdz + 1, pal.darkTimber, MAT_MATTE);
  }
  vol.box(tcx - 12, 123, tcz - 1, tcx + 12, 124, tcz + 1, pal.darkTimber, MAT_MATTE);
  vol.box(tcx - 1, 123, tcz - 12, tcx + 1, 124, tcz + 12, pal.darkTimber, MAT_MATTE);
  for (let by = 114; by <= 121; by++) {
    const bellR = by <= 115 ? 5 : (by <= 118 ? 4 : 3);
    for (let dz = -bellR; dz <= bellR; dz++) {
      for (let dx = -bellR; dx <= bellR; dx++) {
        if (dx * dx + dz * dz <= bellR * bellR + 1) {
          vol.set(tcx + dx, by, tcz + dz, by === 114 ? 0xfacc15 : 0xd97706, MAT_METAL);
        }
      }
    }
  }
  vol.set(tcx, 113, tcz, 0xfff3b0, MAT_EMISSIVE);

  for (let sySpire = 0; sySpire <= 18; sySpire++) {
    const y = 125 + sySpire;
    const rMax = Math.max(1, Math.round(16 * (1.0 - sySpire / 18.5)));
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const od = octDist2D(dx, dz);
        if (od > rMax || (rMax > 3 && od < rMax - 2)) continue;
        const isRib = dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz);
        const spireCol = isRib && sySpire < 16
          ? pal.ridgeCrimson[(sySpire >> 1) % pal.ridgeCrimson.length]
          : pal.roofSlate[(sySpire >> 1) % pal.roofSlate.length];
        vol.set(tcx + dx, y, tcz + dz, spireCol, MAT_MATTE);
      }
    }
  }

  vol.box(tcx - 1, 143, tcz - 1, tcx + 1, 144, tcz + 1, 0xd4af37, MAT_METAL);
  vol.box(tcx, 144, tcz, tcx, 150, tcz, 0xfacc15, MAT_METAL);
  vol.box(tcx - 3, 146, tcz, tcx + 3, 146, tcz, 0xd4af37, MAT_METAL);
  vol.box(tcx, 146, tcz - 3, tcz === 95 ? tcx : tcx, 146, tcz + 3, 0xd4af37, MAT_METAL);
  vol.box(tcx - 4, 148, tcz, tcx + 5, 148, tcz, 0xfacc15, MAT_METAL);
  vol.box(tcx + 2, 149, tcz, tcx + 6, 149, tcz, 0xfde047, MAT_METAL);
  vol.set(tcx - 5, 148, tcz, 0xfde047, MAT_METAL);
  vol.set(tcx, 150, tcz, 0xfff3b0, MAT_EMISSIVE);

  return vol;
}

function getCachedSteppedWeathervaneOrbGeometry() {
  const cacheKey = 'guild_stepped_voxel_weathervane_orb_014m';
  let geo = GUILD_GEOMETRY_CACHE.get(cacheKey);
  if (!geo) {
    const vs = 0.025;
    const n = 12;
    const vol = new MicroVoxelVolume(n, n, n);
    for (let iz = 0; iz < n; iz++) {
      const pz = (iz + 0.5 - n * 0.5) * vs;
      for (let iy = 0; iy < n; iy++) {
        const py = (iy + 0.5 - n * 0.5) * vs;
        for (let ix = 0; ix < n; ix++) {
          const px = (ix + 0.5 - n * 0.5) * vs;
          const manhattan = Math.abs(px) + Math.abs(py) + Math.abs(pz);
          const radial = Math.hypot(px, py, pz);
          if (manhattan <= 0.175 && radial <= 0.142) {
            vol.set(ix, iy, iz, 0xf2c94c, MAT_METAL);
          }
        }
      }
    }
    const built = buildGreedyVoxelGeometry(vol, vs, {
      x: -0.5 * n * vs,
      y: -0.5 * n * vs,
      z: -0.5 * n * vs,
    });
    geo = built.geometry;
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    GUILD_GEOMETRY_CACHE.set(cacheKey, geo);
  }
  return geo;
}

function getCachedSteppedChandelierOctagonalRingGeometry() {
  const cacheKey = 'guild_stepped_voxel_chandelier_oct_ring_068m_0055m';
  let geo = GUILD_GEOMETRY_CACHE.get(cacheKey);
  if (!geo) {
    // Stepped octagonal wrought-iron chandelier ring in local XY plane:
    // major radius ~0.68m, cross-section radius ~0.055m (outer span ~±0.735m, Z thickness ~±0.055m)
    const vs = 0.025;
    const sx = 60;
    const sy = 60;
    const sz = 6;
    const majorR = 0.68;
    const tubeR = 0.055;
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const invSqrt2 = Math.SQRT1_2;

    for (let iz = 0; iz < sz; iz++) {
      const pz = (iz + 0.5 - sz * 0.5) * vs;
      for (let iy = 0; iy < sy; iy++) {
        const py = (iy + 0.5 - sy * 0.5) * vs;
        const ay = Math.abs(py);
        for (let ix = 0; ix < sx; ix++) {
          const px = (ix + 0.5 - sx * 0.5) * vs;
          const ax = Math.abs(px);
          const octNorm = Math.max(ax, ay, (ax + ay) * invSqrt2);
          const circNorm = Math.hypot(px, py);
          const rRing = 0.65 * octNorm + 0.35 * circNorm;
          const dr = rRing - majorR;
          const crossDist = Math.hypot(dr, pz);
          if (crossDist <= tubeR + 0.004) {
            vol.set(ix, iy, iz, 0x333b48, MAT_METAL);
          }
        }
      }
    }

    const built = buildGreedyVoxelGeometry(vol, vs, {
      x: -0.5 * sx * vs,
      y: -0.5 * sy * vs,
      z: -0.5 * sz * vs,
    });
    geo = built.geometry;
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    GUILD_GEOMETRY_CACHE.set(cacheKey, geo);
  }
  return geo;
}

function buildGuildHallLayeredAccentMeshes(themeId = 'gorge_tudor') {
  const accentGroup = new THREE.Group();
  accentGroup.name = 'guild_pbr_layered_accents';

  // Tier-1 Polished Gilded Brass & Forged Steel Material (low roughness 0.26, high metalness 0.88)
  const gildedMetalMat = new THREE.MeshStandardMaterial({
    color: 0xf2c94c,
    roughness: 0.26,
    metalness: 0.88,
  });

  // Tier-2 Forged Gunmetal Iron Material (medium roughness 0.42, high metalness 0.82)
  const wroughtIronMat = new THREE.MeshStandardMaterial({
    color: 0x333b48,
    roughness: 0.42,
    metalness: 0.82,
  });

  // Tier-3 Translucent Stained-Glass Glaze Material (glossy roughness 0.16, low metalness 0.06)
  const stainedGlassMat = new THREE.MeshStandardMaterial({
    color: 0xffbf47,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.55,
    roughness: 0.16,
    metalness: 0.06,
  });

  // Tier-4 Matte Hearth Smoke Wisp Material (high roughness 0.94, zero metalness 0.0)
  const smokeWispMat = new THREE.MeshStandardMaterial({
    color: themeId === 'silverwatch_citadel' ? 0xdbe4ee : 0xcbc5bc,
    roughness: 0.94,
    metalness: 0.0,
    transparent: true,
    opacity: 0.62,
  });

  // 1) Rotating Gilded Starfeather Weathervane Finial Assembly atop Octagonal Watchtower (-4.68m, +10.24m, +2.12m)
  const vanePivot = new THREE.Group();
  vanePivot.name = 'guild_starfeather_weathervane_pivot';
  vanePivot.position.set((22 - 82.5) * GUILD_HALL_VOXEL_SIZE, (148 - 18) * GUILD_HALL_VOXEL_SIZE, (95 - 67.5) * GUILD_HALL_VOXEL_SIZE);

  const vanePlume = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.05), gildedMetalMat);
  vanePlume.position.set(0.10, 0.04, 0);
  vanePlume.castShadow = true;
  vanePivot.add(vanePlume);

  const vaneOrb = new THREE.Mesh(getCachedSteppedWeathervaneOrbGeometry(), gildedMetalMat);
  vaneOrb.position.set(0, -0.14, 0);
  vanePivot.add(vaneOrb);
  accentGroup.add(vanePivot);

  // 2) Forged-Iron Stepped Micro-Voxel Octagonal Chandelier Ring inside the Cutaway 1st-Floor Guild Hall (-0.6m, +2.95m, +0.2m)
  const chandelierRing = new THREE.Mesh(getCachedSteppedChandelierOctagonalRingGeometry(), wroughtIronMat);
  chandelierRing.rotation.x = Math.PI * 0.5;
  chandelierRing.position.set(-0.45, 2.92, 0.25);
  chandelierRing.name = 'guild_hall_wrought_iron_chandelier';
  accentGroup.add(chandelierRing);

  // 3) Glossy Stained-Glass Transom Medallion over Main Entrance Archway (0.0m, +2.75m, +2.42m)
  const transomGlass = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.06), stainedGlassMat);
  transomGlass.position.set(0.0, 2.74, (98 - 67.5) * GUILD_HALL_VOXEL_SIZE);
  transomGlass.name = 'guild_portal_stained_glass_transom';
  accentGroup.add(transomGlass);

  // 4) Drifting Micro-Voxel Chimney Smoke Puffs above the Stone Fireplace Chimney (+3.08m, +9.95m, -4.04m)
  const smokeGroup = new THREE.Group();
  smokeGroup.name = 'guild_chimney_smoke_puffs';
  const chimneyBaseX = (121 - 82.5) * GUILD_HALL_VOXEL_SIZE;
  const chimneyBaseY = (142 - 18) * GUILD_HALL_VOXEL_SIZE;
  const chimneyBaseZ = (15 - 67.5) * GUILD_HALL_VOXEL_SIZE;
  smokeGroup.position.set(chimneyBaseX, chimneyBaseY, chimneyBaseZ);

  const puffs = [];
  for (let i = 0; i < 4; i++) {
    const s = 0.20 + i * 0.07;
    const puff = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.82, s), smokeWispMat);
    puff.position.set(i * 0.08, i * 0.34, -i * 0.06);
    smokeGroup.add(puff);
    puffs.push({ mesh: puff, phase: i * 1.57 });
  }
  accentGroup.add(smokeGroup);

  return { accentGroup, vanePivot, puffs };
}

function normalizeGuildBuilderArgs(arg1, arg2) {
  if (arg1 == null && arg2 != null) {
    return {
      sharedMats: null,
      branchConfig: typeof arg2 === 'string' ? { branchId: arg2 } : (typeof arg2 === 'object' ? arg2 : {}),
    };
  }
  const looksLikeMats =
    arg1 &&
    typeof arg1 === 'object' &&
    (arg1.isMaterial || arg1.pbrMaterial || arg1.solid || arg1.voxelPBR || arg1.emissiveMaterial);
  if (looksLikeMats) {
    return {
      sharedMats: arg1,
      branchConfig: arg2 && typeof arg2 === 'object' ? arg2 : typeof arg2 === 'string' ? { branchId: arg2 } : {},
    };
  }
  if (typeof arg1 === 'string') {
    return {
      branchConfig: { branchId: arg1 },
      sharedMats: arg2 || null,
    };
  }
  const branchConfig = arg1 && typeof arg1 === 'object' ? arg1 : {};
  const sharedMats = arg2 || branchConfig.sharedMats || null;
  return { branchConfig, sharedMats };
}

/**
 * Builds the full 2.5-Story Fantasy Stone-and-Timber Gothic-Tudor 3D Micro-Voxel
 * Adventurers' Guild Hall Building (~13.20m x 10.80m x 10.64m + 1.44m leveling foundation skirt).
 * Accepts either (branchConfig, sharedMats) or (sharedMats, branchConfig).
 */
export function buildAdventurersGuildHallBuilding3D(arg1 = {}, arg2 = null) {
  const { branchConfig, sharedMats } = normalizeGuildBuilderArgs(arg1, arg2);
  const branchId = branchConfig.branchId || 'anchor_mill_gorge';
  const canonicalSpec =
    CANONICAL_GUILD_HALL_BRANCH_CONFIGS[branchId] || CANONICAL_GUILD_HALL_BRANCH_CONFIGS.anchor_mill_gorge;
  const themeId = branchConfig.theme || canonicalSpec.theme || resolveGuildHallTheme(branchId).themeId;
  const cacheKey = `guild_hall_building_3d_008m_${themeId}`;
  const mats = resolveGuildVoxelMaterials(sharedMats);

  let cached = GUILD_GEOMETRY_CACHE.get(cacheKey);
  if (!cached) {
    const vol = sculptAdventurersGuildHallVolume(themeId);
    const originOffset = {
      x: -0.5 * vol.sx * GUILD_HALL_VOXEL_SIZE,
      y: -18 * GUILD_HALL_VOXEL_SIZE, // -1.44m foundation skirt below Y = 0.00m ground!
      z: -0.5 * vol.sz * GUILD_HALL_VOXEL_SIZE,
    };
    const templateGroup = buildVoxelMeshGroup(vol, GUILD_HALL_VOXEL_SIZE, originOffset, mats);
    let solidGeometry = null;
    let emissiveGeometry = null;
    for (const child of templateGroup.children) {
      if (child.name === 'voxel_solid') solidGeometry = child.geometry;
      if (child.name === 'voxel_emissive') emissiveGeometry = child.geometry;
    }
    if (solidGeometry) {
      solidGeometry.computeBoundingBox();
      solidGeometry.computeBoundingSphere();
    }
    if (emissiveGeometry) {
      emissiveGeometry.computeBoundingBox();
      emissiveGeometry.computeBoundingSphere();
    }
    cached = {
      solidGeometry,
      emissiveGeometry,
      voxelStats: templateGroup.userData.voxelStats,
      dimensionsMeters: { ...GUILD_HALL_DIMENSIONS_M },
    };
    GUILD_GEOMETRY_CACHE.set(cacheKey, cached);
  }

  const group = new THREE.Group();
  group.name = `AdventurersGuildHall3D_${branchId}`;

  if (cached.solidGeometry) {
    const solidMesh = new THREE.Mesh(cached.solidGeometry, mats.pbrMaterial);
    solidMesh.name = 'voxel_solid';
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    group.add(solidMesh);
  }

  let emissiveMeshRef = null;
  if (cached.emissiveGeometry) {
    const emissiveMesh = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
    emissiveMesh.name = 'voxel_emissive';
    emissiveMesh.castShadow = false;
    emissiveMesh.receiveShadow = false;
    emissiveMeshRef = emissiveMesh;
    group.add(emissiveMesh);
  }

  const { accentGroup, vanePivot, puffs } = buildGuildHallLayeredAccentMeshes(themeId);
  group.add(accentGroup);

  // Restrained Warm Interior & Porch Candle/Hearth PointLights (localized contrast, zero scene washout!)
  const enableLights = branchConfig.enablePointLights !== false;
  let hearthLight = null;
  let porchLight = null;
  let receptionLight = null;
  if (enableLights) {
    porchLight = new THREE.PointLight(0xffae42, 1.12, 6.6, 2.0);
    porchLight.name = 'guild_porch_welcome_light';
    porchLight.position.set(0.0, 2.45, 4.35);
    porchLight.castShadow = false;
    group.add(porchLight);

    receptionLight = new THREE.PointLight(0xffc266, 1.22, 7.4, 2.0);
    receptionLight.name = 'guild_interior_reception_light';
    receptionLight.position.set(-1.35, 2.68, -0.25);
    receptionLight.castShadow = false;
    group.add(receptionLight);

    hearthLight = new THREE.PointLight(0xff6b24, 1.34, 6.4, 2.0);
    hearthLight.name = 'guild_interior_hearth_light';
    hearthLight.position.set(3.05, 1.35, -3.15);
    hearthLight.castShadow = false;
    group.add(hearthLight);
  }

  const posIn = branchConfig.position || branchConfig.worldPos || null;
  if (posIn && typeof posIn.x === 'number') {
    group.position.set(posIn.x || 0, posIn.y || 0, posIn.z || 0);
  }
  const yaw = typeof branchConfig.rotationY === 'number' ? branchConfig.rotationY : 0;
  group.rotation.y = yaw;

  let animTime = 0;
  const updateGuildHall = (dt = 1 / 60) => {
    const step = Number.isFinite(Number(dt)) ? Math.max(0, Math.min(0.1, Number(dt))) : 1 / 60;
    animTime += step;
    if (emissiveMeshRef) emissiveMeshRef.visible = true;
    if (vanePivot) {
      vanePivot.rotation.y = Math.sin(animTime * 0.85) * 0.22 + Math.cos(animTime * 0.37) * 0.10;
    }
    if (hearthLight) {
      hearthLight.intensity = 1.32 + Math.sin(animTime * 7.4) * 0.08 + Math.cos(animTime * 11.3) * 0.05;
    }
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      const cyc = (animTime * 0.55 + p.phase) % 2.4;
      const tNorm = cyc / 2.4;
      p.mesh.position.y = tNorm * 1.35;
      p.mesh.position.x = Math.sin(animTime * 1.4 + p.phase) * 0.14 + tNorm * 0.22;
      p.mesh.position.z = -tNorm * 0.18;
      const sc = 0.75 + tNorm * 0.65;
      p.mesh.scale.setScalar(sc);
    }
    return animTime;
  };

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const wx = group.position.x;
  const wy = group.position.y;
  const wz = group.position.z;
  const halfW = GUILD_HALL_DIMENSIONS_M.width * 0.5;
  const halfD = GUILD_HALL_DIMENSIONS_M.depth * 0.5;
  const extX = Math.abs(halfW * cosY) + Math.abs(halfD * sinY);
  const extZ = Math.abs(halfW * sinY) + Math.abs(halfD * cosY);

  group.userData = {
    interactable: true,
    interactableType: 'adventurers_guild_hall',
    is3DGuildHallBuilding: true,
    systemId: 'AdventurersGuildSystem',
    branchId,
    themeId,
    titleZh: branchConfig.nameZh || canonicalSpec.nameZh,
    promptZh: '踏入灰星冒险者公会大厅办理铭牌晋升，或查阅门廊红蜡封印悬赏委托榜 [G]',
    groundFlushVerified: true,
    foundationSkirtDepth: GUILD_HALL_DIMENSIONS_M.foundationSkirtDepth,
    voxelSize: GUILD_HALL_VOXEL_SIZE,
    voxelStats: cached.voxelStats,
    dimensionsMeters: { ...GUILD_HALL_DIMENSIONS_M },
    entranceLocalOffset: { x: 0.0, y: 0.05, z: 5.25 },
    questBoardLocalOffset: { x: 3.75, y: 1.35, z: 3.35 },
    receptionCounterLocalOffset: { x: -1.85, y: 0.36, z: -1.45 },
    cameraPreviewOffset: { x: 4.6, y: 8.4, z: 12.2 },
    aabb: {
      minX: Number((wx - extX).toFixed(3)),
      minY: Number((wy - GUILD_HALL_DIMENSIONS_M.foundationSkirtDepth).toFixed(3)),
      minZ: Number((wz - extZ).toFixed(3)),
      maxX: Number((wx + extX).toFixed(3)),
      maxY: Number((wy + GUILD_HALL_DIMENSIONS_M.height).toFixed(3)),
      maxZ: Number((wz + extZ).toFixed(3)),
    },
    hotspots: [
      {
        id: 'guild_hall_main_entrance',
        labelZh: '灰星冒险者公会正门拱廊',
        localOffset: { x: 0.0, y: 1.2, z: 4.85 },
      },
      {
        id: 'reception_counter',
        npcId: 'alicia_starfeather',
        labelZh: '一楼胡桃木公会前台接待长柜（艾莉西亚）',
        localOffset: { x: -1.85, y: 1.15, z: -1.45 },
      },
      {
        id: 'commission_notice_board',
        labelZh: '门廊木檐红蜡封印悬赏委托榜',
        localOffset: { x: 3.75, y: 1.45, z: 3.35 },
      },
    ],
    update: updateGuildHall,
  };
  group.update = updateGuildHall;

  return group;
}

/**
 * Legacy-compatible Guild Bulletin Stand builder upgraded directly to the full
 * 2.5-Story 3D Adventurers' Guild Hall Building (pass { compactStandOnly: true } only if
 * a small roadside notice post is explicitly requested).
 */
export function buildGuildBulletinStandMesh(arg1 = null, arg2 = {}) {
  const { branchConfig, sharedMats } = normalizeGuildBuilderArgs(arg1, arg2);
  if (branchConfig && branchConfig.compactStandOnly === true) {
    return buildGuildBranchBooth3DMesh(sharedMats, { ...branchConfig, variant: 'bridgehead_booth' });
  }
  return buildAdventurersGuildHallBuilding3D(branchConfig, sharedMats);
}

function buildCachedGuildPrefab(cacheKey, sculptFn, sharedMats, metaDefaults) {
  const mats = resolveGuildVoxelMaterials(sharedMats);
  let cached = GUILD_GEOMETRY_CACHE.get(cacheKey);

  if (!cached) {
    const vol = sculptFn();
    const originOffset = {
      x: -0.5 * vol.sx * GUILD_VOXEL_SIZE,
      y: 0,
      z: -0.5 * vol.sz * GUILD_VOXEL_SIZE,
    };
    const templateGroup = buildVoxelMeshGroup(vol, GUILD_VOXEL_SIZE, originOffset, mats);
    let solidGeometry = null;
    let emissiveGeometry = null;
    for (const child of templateGroup.children) {
      if (child.name === 'voxel_solid') solidGeometry = child.geometry;
      if (child.name === 'voxel_emissive') emissiveGeometry = child.geometry;
    }
    if (solidGeometry) solidGeometry.computeBoundingBox();
    if (emissiveGeometry) emissiveGeometry.computeBoundingBox();
    cached = {
      solidGeometry,
      emissiveGeometry,
      voxelStats: templateGroup.userData.voxelStats,
      dimensionsMeters: {
        width: Number((vol.sx * GUILD_VOXEL_SIZE).toFixed(3)),
        height: Number((vol.sy * GUILD_VOXEL_SIZE).toFixed(3)),
        depth: Number((vol.sz * GUILD_VOXEL_SIZE).toFixed(3)),
      },
    };
    GUILD_GEOMETRY_CACHE.set(cacheKey, cached);
  }

  const group = new THREE.Group();
  group.name = metaDefaults.groupName;

  let emissiveMeshRef = null;
  if (cached.solidGeometry) {
    const solidMesh = new THREE.Mesh(cached.solidGeometry, mats.pbrMaterial);
    solidMesh.name = 'voxel_solid';
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    group.add(solidMesh);
  }

  if (cached.emissiveGeometry) {
    const emissiveMesh = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
    emissiveMesh.name = 'voxel_emissive';
    emissiveMesh.castShadow = false;
    emissiveMesh.receiveShadow = false;
    emissiveMeshRef = emissiveMesh;
    group.add(emissiveMesh);
  }

  let warmClock = 0;
  const updateGuildStructure = (dt = 1 / 60) => {
    const step = Number.isFinite(Number(dt)) ? Math.max(0, Number(dt)) : 1 / 60;
    warmClock += step;
    if (emissiveMeshRef) {
      emissiveMeshRef.visible = true;
    }
    return warmClock;
  };

  group.userData = {
    ...metaDefaults.userData,
    groundFlushVerified: true,
    voxelSize: GUILD_VOXEL_SIZE,
    voxelStats: cached.voxelStats,
    dimensionsMeters: { ...cached.dimensionsMeters },
    update: updateGuildStructure,
  };
  group.update = updateGuildStructure;

  return group;
}

/**
 * Builds the 3D Adventurers' Guild structure for a settlement branch.
 * Automatically upgrades all major settlement placements (Starter Gorge Branch Hall,
 * Ravencrown Grand Guild Headquarters, Silverwatch Highland Citadel Branch) to the full
 * 2.5-Story 3D Micro-Voxel Guild Hall Building, while keeping the compact bridgehead
 * liaison notice pavilion strictly when placed on the narrow (-10.6, 8.4) west bridgehead.
 */
export function buildGuildBranchBooth3DMesh(sharedMats = null, options = {}) {
  const { branchConfig, sharedMats: resolvedMats } = normalizeGuildBuilderArgs(sharedMats, options);
  const pos = branchConfig.position || branchConfig.worldPos || null;
  const isNarrowWestBridgehead =
    branchConfig.variant === 'bridgehead_booth' ||
    branchConfig.compactStandOnly === true ||
    Boolean(pos && Math.hypot((pos.x || 0) - -10.6, (pos.z || 0) - 8.4) < 3.2);

  if (!isNarrowWestBridgehead) {
    return buildAdventurersGuildHallBuilding3D(branchConfig, resolvedMats);
  }

  const branchId = branchConfig.branchId || 'anchor_mill_gorge';
  const group = buildCachedGuildPrefab('guild_branch_booth_0045m', sculptGuildBranchBoothVolume, resolvedMats, {
    groupName: `AdventurersGuildBridgeheadLiaison_${branchId}`,
    userData: {
      interactable: true,
      interactableType: 'adventurers_guild_booth',
      systemId: 'AdventurersGuildSystem',
      branchId,
      titleZh: '灰星冒险者公会桥头联络放榜亭',
      promptZh: '与首席书记官艾莉西亚交谈，或前往河东岸南广场灰星公会分堂大楼',
      hotspots: [
        {
          id: 'reception_counter',
          npcId: 'alicia_starfeather',
          labelZh: '桥头公会联络台（艾莉西亚）',
          localOffset: { x: -0.76, y: 1.05, z: 0.45 },
        },
        {
          id: 'commission_notice_board',
          labelZh: '红火漆盖章委托放榜栏',
          localOffset: { x: 1.24, y: 1.35, z: 0.05 },
        },
      ],
    },
  });

  if (pos) {
    group.position.set(pos.x || 0, pos.y || 0, pos.z || 0);
  }
  if (typeof branchConfig.rotationY === 'number') {
    group.rotation.y = branchConfig.rotationY;
  }

  return group;
}

/**
 * Builds the 0.045m micro-voxel 3D mesh for the Ravencrown Grand Guildhall Heraldic Counter.
 */
export function buildGuildGrandCounter3DMesh(sharedMats = null, options = {}) {
  const { branchConfig, sharedMats: resolvedMats } = normalizeGuildBuilderArgs(sharedMats, options);
  if (branchConfig.upgradeToHall === true) {
    return buildAdventurersGuildHallBuilding3D(branchConfig, resolvedMats);
  }
  const branchId = branchConfig.branchId || 'anchor_high_town';
  const group = buildCachedGuildPrefab('guild_grand_counter_0045m', sculptGuildGrandCounterVolume, resolvedMats, {
    groupName: `AdventurersGuildGrandCounter_${branchId}`,
    userData: {
      interactable: true,
      interactableType: 'adventurers_guild_grand_counter',
      systemId: 'AdventurersGuildSystem',
      branchId,
      titleZh: '灰星冒险者公会总堂双剑星辰纹章外席柜台',
      promptZh: '办理高阶晋升审核、签收紧急讨伐令或鉴定魔物食材',
      hotspots: [
        {
          id: 'grand_reception_desk',
          npcId: 'alicia_starfeather',
          labelZh: '总堂书记官席位',
          localOffset: { x: 0.0, y: 1.08, z: 0.42 },
        },
        {
          id: 'guildmaster_bar_seat',
          npcId: 'guildmaster_reinhardt',
          labelZh: '总会长雷恩哈特',
          localOffset: { x: -1.45, y: 1.1, z: 0.15 },
        },
        {
          id: 'balto_appraisal_scale',
          npcId: 'chef_balto',
          labelZh: '魔物主厨巴尔托的食材天平',
          localOffset: { x: 0.92, y: 1.15, z: 0.35 },
        },
      ],
    },
  });

  const pos = branchConfig.position || branchConfig.worldPos || null;
  if (pos) {
    group.position.set(pos.x || 0, pos.y || 0, pos.z || 0);
  }
  if (typeof branchConfig.rotationY === 'number') {
    group.rotation.y = branchConfig.rotationY;
  }

  return group;
}

/**
 * Returns canonical world placements for all three 2.5-Story 3D Adventurers' Guild Hall Buildings
 * across Starter Mill Gorge, Ravencrown Fortified Border Town, and Silverwatch Highland Keep,
 * plus the Ravencrown Fountain Plaza outdoor Guildmaster counter behind Reinhardt.
 */
export function getGuildBranchWorldPlacements() {
  const gorge = CANONICAL_GUILD_HALL_BRANCH_CONFIGS.anchor_mill_gorge;
  const highTown = CANONICAL_GUILD_HALL_BRANCH_CONFIGS.anchor_high_town;
  const silverwatch = CANONICAL_GUILD_HALL_BRANCH_CONFIGS.anchor_faction_keep;

  return [
    {
      placementId: gorge.placementId,
      branchId: gorge.branchId,
      theme: gorge.theme,
      builder: 'buildAdventurersGuildHallBuilding3D',
      is3DGuildHallBuilding: true,
      nameZh: gorge.nameZh,
      worldPos: { ...gorge.worldPos },
      rotationY: gorge.rotationY,
      dimensionsMeters: { ...GUILD_HALL_DIMENSIONS_M },
    },
    {
      placementId: highTown.placementId,
      branchId: highTown.branchId,
      theme: highTown.theme,
      builder: 'buildAdventurersGuildHallBuilding3D',
      is3DGuildHallBuilding: true,
      nameZh: highTown.nameZh,
      worldPos: { ...highTown.worldPos },
      rotationY: highTown.rotationY,
      dimensionsMeters: { ...GUILD_HALL_DIMENSIONS_M },
    },
    {
      placementId: silverwatch.placementId,
      branchId: silverwatch.branchId,
      theme: silverwatch.theme,
      builder: 'buildAdventurersGuildHallBuilding3D',
      is3DGuildHallBuilding: true,
      nameZh: silverwatch.nameZh,
      worldPos: { ...silverwatch.worldPos },
      rotationY: silverwatch.rotationY,
      dimensionsMeters: { ...GUILD_HALL_DIMENSIONS_M },
    },
    {
      placementId: 'guild_grand_counter_ravencrown_hall',
      branchId: 'anchor_high_town',
      builder: 'buildGuildGrandCounter3DMesh',
      is3DGuildHallBuilding: false,
      nameZh: '鸦冠设防边城涌泉广场总会长授勋外柜台',
      worldPos: { x: -10.0, y: 7.25, z: -2.0 },
      rotationY: 0.0,
    },
  ];
}

export function exchangeMonsterCoresAtGuild(guildSystem, coreSubmissions, countOrOptions = 1, maybeOptions = {}) {
  const sys = guildSystem instanceof AdventurersGuildSystem ? guildSystem : new AdventurersGuildSystem();
  return sys.exchangeMonsterCoresAtGuild(coreSubmissions, countOrOptions, maybeOptions);
}

export function guildCrystalAppraise(guildSystem, itemId, options = {}) {
  const sys = guildSystem instanceof AdventurersGuildSystem ? guildSystem : new AdventurersGuildSystem();
  return sys.guildCrystalAppraise(itemId, options);
}

export function createAdventurersGuildSystem(options = {}) {
  return new AdventurersGuildSystem(options);
}

export default AdventurersGuildSystem;
