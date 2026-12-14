/**
 * @file src/domain/combat/CrystalSkillModificationService.js
 * Wave 8 Track B Round B7 (W8-B7-07): Aether Prism Socket Skill Modification Engine
 * and 22-Class Resonance Ultimate Combat Bridge.
 *
 * Original Chronicles of the Cinder Crown terminology:
 * - 星髓棱晶 (Aether Prism): Subterranean mana-bearing crystal mined across the Four Realms & Deepwell strata.
 * - 棱晶嵌槽 (Prism Socket): 1 to 3 sockets on weapons, holy relics, and arcane foci.
 * - 共鸣槽 (Resonance Gauge): Active-only tactical gauge (0..100), zero passive/AFK gain.
 * - 共鸣终极技 (Resonance Ultimate): 22 class-defining signature abilities with prism modification support.
 *
 * Architectural guarantees:
 * - Strictly zero modification to CombatService.js; bridges losslessly onto CombatService.resolveAction().
 * - Maximum prism link/trigger depth strictly <= 2 (mechanic sub-link depth <= 1, selfTriggerAllowed = false).
 * - Energy conservation on shape_morph (especially ricochet_chain <= 2 bounces: sum(weights) <= 1.0,
 *   zero single-target DPS inflation).
 * - Strict V19_ANTI_INFLATION_CAPS clamping across all prism bonuses.
 * - T0/T1 prisms 100% available across worlds; T2-T4 rare prisms deterministically filtered per worldSeed
 *   via WorldLootAvailability with tradeEligibility: 'tradeable_future'.
 */

import {
  DEFAULT_WORLD_SUBSET_RATIOS,
  classifyRewardTradeEligibility,
  filterRewardsForWorld,
  generateWorldLootAvailability,
  isRewardAvailableInWorld,
} from '../../core/WorldLootAvailability.js';
import { V19_ANTI_INFLATION_CAPS } from '../../rules/CombatMathAndAffixLootV10.js';
import {
  SPELLS_AND_ACTIONS,
  addCondition,
  getAbilityMod,
  getProficiencyBonus,
  hasCondition,
  removeCondition,
  shouldProtectFriendlyEntityFromHarm,
  syncCombatantMovementBudget,
} from '../../rules/DnD5eCombatAndSpells.js';
import { validateTextHygiene } from '../../contracts/validators.js';

export const MIN_PRISM_SOCKETS_PER_ITEM = 1;
export const MAX_PRISM_SOCKETS_PER_ITEM = 3;
export const MAX_PRISM_LINK_DEPTH = 2;
export const MAX_MECHANIC_SUBLINK_DEPTH = 1;
export const MAX_RICOCHET_BOUNCES = 2;

export const RESONANCE_GAUGE_RESOURCE_KEY = 'resonanceGauge';
export const RESONANCE_GAUGE_MAX = 100;
export const DEFAULT_ULTIMATE_RESONANCE_COST = 100;

export const PRISM_SOCKET_LIMITS = Object.freeze({
  minSockets: MIN_PRISM_SOCKETS_PER_ITEM,
  maxSockets: MAX_PRISM_SOCKETS_PER_ITEM,
  maxLinkDepth: MAX_PRISM_LINK_DEPTH,
  maxMechanicSublinkDepth: MAX_MECHANIC_SUBLINK_DEPTH,
  maxRicochetBounces: MAX_RICOCHET_BOUNCES,
});

export const PRISM_DIMENSIONS = Object.freeze([
  'element_shift',
  'shape_morph',
  'mechanic_link',
]);

export const PRISM_ELEMENT_SHIFT_TYPES = Object.freeze([
  'fire',
  'cold',
  'lightning',
  'thunder',
  'radiant',
  'necrotic',
  'acid',
  'force',
]);

export const PRISM_SHAPE_MORPH_TYPES = Object.freeze([
  'cleave_arc',
  'piercing_line',
  'ring_pulse',
  'ricochet_chain',
]);

export const PRISM_COMPATIBLE_EQUIPMENT_TYPES = Object.freeze([
  'weapon',
  'holy_relic',
  'arcane_focus',
]);

const EQUIPMENT_TYPE_ALIASES = Object.freeze({
  weapon: 'weapon',
  melee_weapon: 'weapon',
  ranged_weapon: 'weapon',
  main_hand: 'weapon',
  off_hand: 'weapon',
  blade: 'weapon',
  bow: 'weapon',
  holy_relic: 'holy_relic',
  relic: 'holy_relic',
  censer: 'holy_relic',
  shield_relic: 'holy_relic',
  emblem: 'holy_relic',
  talisman: 'holy_relic',
  arcane_focus: 'arcane_focus',
  focus: 'arcane_focus',
  staff: 'arcane_focus',
  wand: 'arcane_focus',
  grimoire: 'arcane_focus',
  orb: 'arcane_focus',
  instrument: 'arcane_focus',
});

const ELEMENT_KEY_TO_ENGINE_DAMAGE_TYPE = Object.freeze({
  fire: 'Fire',
  cold: 'Cold',
  lightning: 'Lightning',
  thunder: 'Thunder',
  radiant: 'Radiant',
  necrotic: 'Necrotic',
  acid: 'Acid',
  force: 'Force',
});

const ELEMENT_LABEL_ZH = Object.freeze({
  fire: '烈焰',
  cold: '凛霜',
  lightning: '雷霆',
  thunder: '音波震鸣',
  radiant: '圣辉',
  necrotic: '黯蚀',
  acid: '强酸',
  force: '星轨力场',
});

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return value;
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function clampNumber(val, minVal, maxVal) {
  const n = Number(val);
  if (!Number.isFinite(n)) return minVal;
  return Math.max(minVal, Math.min(maxVal, n));
}

function distance2D(a, b) {
  const ax = Number(a?.x) || 0;
  const az = Number(a?.z) || 0;
  const bx = Number(b?.x) || 0;
  const bz = Number(b?.z) || 0;
  return Math.hypot(bx - ax, bz - az);
}

/**
 * Normalizes an equipment category or slot alias to one of the 3 socketable equipment types.
 *
 * @param {unknown} rawType
 * @returns {'weapon' | 'holy_relic' | 'arcane_focus' | null}
 */
export function normalizePrismEquipmentType(rawType) {
  if (!isNonEmptyString(rawType)) return null;
  const key = rawType.trim().toLowerCase();
  return EQUIPMENT_TYPE_ALIASES[key] ?? null;
}

// ============================================================================
// 1. AETHER PRISM MASTER CATALOG (T0-T4, 3 DIMENSIONS, WORLD LOOT COMPATIBLE)
// ============================================================================

const RAW_AETHER_PRISM_DEFINITIONS = [
  // --- T0 Basic Prisms (100% Universally Available) ---
  {
    prismId: 'prism_elem_fire_t0',
    nameZh: '赤烬炎髓晶',
    nameEn: 'Cinderflame Aether Prism',
    loreZh: '铜砧浅层暖炉矿脉出产的基础赤晶，可将兵刃或法术转化为炽焰并引燃地表油脂。',
    dimension: 'element_shift',
    rarityTier: 0,
    tierCode: 'T0',
    line: 'adventure',
    element: 'fire',
    surfaceInteraction: { spawnsSurface: 'fire', reactionType: 'Fire', radiusM: 2.2 },
    statModifiers: { damageBonus: 1 },
    tradeoffs: { moveCostDeltaM: 0, noteZh: '对火焰抗性目标收益降低' },
    visualProfileId: 'vfx_prism_cinder_fire',
  },
  {
    prismId: 'prism_elem_cold_t0',
    nameZh: '凛霜寒髓晶',
    nameEn: 'Frostvein Aether Prism',
    loreZh: '铁棘山口冰窖与储粮库常用的寒脉棱晶，命中时凝结薄霜并冻结浅水地表。',
    dimension: 'element_shift',
    rarityTier: 0,
    tierCode: 'T0',
    line: 'adventure',
    element: 'cold',
    surfaceInteraction: { spawnsSurface: 'ice', reactionType: 'Cold', radiusM: 2.3 },
    statModifiers: { damageBonus: 1 },
    tradeoffs: { moveCostDeltaM: 0, noteZh: '生成冰面同样影响近身步法' },
    visualProfileId: 'vfx_prism_frost_ice',
  },
  {
    prismId: 'prism_elem_lightning_t0',
    nameZh: '紫电雷髓晶',
    nameEn: 'Sparkvein Aether Prism',
    loreZh: '深井浅层晶脉采掘的导能棱晶，可将攻击转化为雷电并传导潮湿地表。',
    dimension: 'element_shift',
    rarityTier: 0,
    tierCode: 'T0',
    line: 'adventure',
    element: 'lightning',
    surfaceInteraction: { electrifiesWater: true, reactionType: 'Lightning', radiusM: 2.4 },
    statModifiers: { attackBonus: 1 },
    tradeoffs: { moveCostDeltaM: 0, noteZh: '在干燥岩面无额外传导加成' },
    visualProfileId: 'vfx_prism_arc_lightning',
  },
  {
    prismId: 'prism_shape_cleave_t0',
    nameZh: '断岳弧光晶',
    nameEn: 'Arcsweep Morph Prism',
    loreZh: '折射剑气与法术锋芒的基础塑形晶，将单体招式化为前方扇形横扫且不膨胀单点伤害。',
    dimension: 'shape_morph',
    rarityTier: 0,
    tierCode: 'T0',
    line: 'adventure',
    shape: 'cleave_arc',
    shapeParams: {
      angleDeg: 100,
      radiusM: 3.4,
      maxTargets: 3,
      singleTargetMultiplier: 0.9,
      multiTargetWeights: [0.72, 0.48, 0.42],
    },
    statModifiers: {},
    tradeoffs: { singleTargetScale: 0.9, noteZh: '单目标直击倍率收敛至九成以换取扇形覆盖' },
    visualProfileId: 'vfx_prism_cleave_arc',
  },

  // --- T1 Standard Prisms (100% Universally Available) ---
  {
    prismId: 'prism_elem_thunder_t1',
    nameZh: '沉钟震髓晶',
    nameEn: 'Bellquake Thunder Prism',
    loreZh: '灰港潮汐钟坊调校的共鸣棱晶，将冲击化为音波震鸣并震碎冻结冰层。',
    dimension: 'element_shift',
    rarityTier: 1,
    tierCode: 'T1',
    line: 'adventure',
    element: 'thunder',
    surfaceInteraction: { shattersIce: true, reactionType: 'Thunder', radiusM: 2.5 },
    statModifiers: { poiseBreakBonus: 8 },
    tradeoffs: { noteZh: '声波震鸣会暴露潜行方位' },
    visualProfileId: 'vfx_prism_bell_thunder',
  },
  {
    prismId: 'prism_elem_radiant_t1',
    nameZh: '破晓辉髓晶',
    nameEn: 'Dawnlight Radiant Prism',
    loreZh: '晨星街灯与圣域吊灯同源的净光棱晶，赋予招式圣辉属性并驱散毒瘴死雾。',
    dimension: 'element_shift',
    rarityTier: 1,
    tierCode: 'T1',
    line: 'adventure',
    element: 'radiant',
    surfaceInteraction: { purifiesMiasma: true, reactionType: 'Radiant', radiusM: 2.6 },
    statModifiers: { damageBonus: 1 },
    tradeoffs: { noteZh: '圣辉光芒令施放者本回合无法隐匿' },
    visualProfileId: 'vfx_prism_dawn_radiant',
  },
  {
    prismId: 'prism_elem_necrotic_t1',
    nameZh: '冥渊黯髓晶',
    nameEn: 'Gloomvein Necrotic Prism',
    loreZh: '沉钟古墓岩层析出的幽暗棱晶，将攻击转化为黯蚀能量并压制目标生机恢复。',
    dimension: 'element_shift',
    rarityTier: 1,
    tierCode: 'T1',
    line: 'adventure',
    element: 'necrotic',
    surfaceInteraction: { spawnsSurface: 'blight_mist', reactionType: 'Necrotic', radiusM: 2.2 },
    statModifiers: { damageBonus: 1 },
    tradeoffs: { noteZh: '对构装与不死族效果受限' },
    visualProfileId: 'vfx_prism_gloom_necrotic',
  },
  {
    prismId: 'prism_elem_acid_t1',
    nameZh: '雾沼蚀髓晶',
    nameEn: 'Mistfen Acid Prism',
    loreZh: '雾沼菌脉结晶打磨的酸蚀棱晶，令招式附带强酸侵蚀并在地面留下短时酸液。',
    dimension: 'element_shift',
    rarityTier: 1,
    tierCode: 'T1',
    line: 'adventure',
    element: 'acid',
    surfaceInteraction: { spawnsSurface: 'acid_pool', reactionType: 'Acid', radiusM: 2.2 },
    statModifiers: { attackBonus: 1 },
    tradeoffs: { noteZh: '酸液区域需留意友军走位' },
    visualProfileId: 'vfx_prism_mistfen_acid',
  },
  {
    prismId: 'prism_shape_line_t1',
    nameZh: '穿云贯线晶',
    nameEn: 'Skyline Piercing Prism',
    loreZh: '收束魔力束流的狭长棱晶，将单体技能重塑为贯通直线以穿刺纵列敌阵。',
    dimension: 'shape_morph',
    rarityTier: 1,
    tierCode: 'T1',
    line: 'adventure',
    shape: 'piercing_line',
    shapeParams: {
      lengthM: 8.5,
      widthM: 1.8,
      maxTargets: 3,
      singleTargetMultiplier: 0.88,
      lineFalloffWeights: [0.85, 0.58, 0.42],
    },
    statModifiers: {},
    tradeoffs: { singleTargetScale: 0.88, noteZh: '纵列穿透按距离递减且不抬高单点上限' },
    visualProfileId: 'vfx_prism_piercing_line',
  },
  {
    prismId: 'prism_shape_ring_t1',
    nameZh: '回响环震晶',
    nameEn: 'Echoing Ring Prism',
    loreZh: '环形琢面的扩域棱晶，将单体冲击或恢复扩散为周身环形波纹。',
    dimension: 'shape_morph',
    rarityTier: 1,
    tierCode: 'T1',
    line: 'hybrid',
    shape: 'ring_pulse',
    shapeParams: {
      radiusM: 3.6,
      maxTargets: 4,
      singleTargetMultiplier: 0.78,
      perTargetMultiplier: 0.72,
    },
    statModifiers: {},
    tradeoffs: { singleTargetScale: 0.78, noteZh: '环状扩散降低单点集中度以换取周身控场' },
    visualProfileId: 'vfx_prism_ring_pulse',
  },
  {
    prismId: 'prism_shape_ricochet_t1',
    nameZh: '折跃棱镜晶',
    nameEn: 'Refraction Ricochet Prism',
    loreZh: '多面折射星髓晶，命中首名敌人后可在邻近敌群间进行至多两次能量守恒弹射。',
    dimension: 'shape_morph',
    rarityTier: 1,
    tierCode: 'T1',
    line: 'adventure',
    shape: 'ricochet_chain',
    shapeParams: {
      maxBounces: 2,
      bounceRadiusM: 6.5,
      weightsByTargetCount: {
        1: [1.0],
        2: [0.64, 0.36],
        3: [0.55, 0.27, 0.18],
      },
    },
    statModifiers: {},
    tradeoffs: { energyConserved: true, noteZh: '总伤害严格守恒分配，绝不膨胀单目标输出' },
    visualProfileId: 'vfx_prism_ricochet_chain',
  },
  {
    prismId: 'prism_link_parry_pulse_t1',
    nameZh: '卸力反震晶',
    nameEn: 'Parry Counterpulse Prism',
    loreZh: '观星修院武者偏爱的辅槽联动晶，出招后凝成卸力架势并向贴身敌手回敬震脉冲。',
    dimension: 'mechanic_link',
    rarityTier: 1,
    tierCode: 'T1',
    line: 'adventure',
    mechanicId: 'parry_counter_pulse',
    mechanicParams: {
      acWardBonus: 2,
      counterPulseFlatDamage: 3,
      counterRadiusM: 2.6,
      maxSublinkDepth: 1,
    },
    statModifiers: { acBonus: 2, damageBonus: 3 },
    tradeoffs: { oncePerTurn: true, noteZh: '每回合限触发一次深度一反震脉冲' },
    visualProfileId: 'vfx_prism_parry_pulse',
  },
  {
    prismId: 'prism_link_poise_shield_t1',
    nameZh: '破势凝盾晶',
    nameEn: 'Poiseward Feedback Prism',
    loreZh: '铜砧卫队嵌于重兵的护脉晶，冲击敌方架势时将反震力转化为自身临时护盾。',
    dimension: 'mechanic_link',
    rarityTier: 1,
    tierCode: 'T1',
    line: 'adventure',
    mechanicId: 'poise_break_shield',
    mechanicParams: {
      bonusPoiseDamage: 12,
      baseTempHpGrant: 5,
      maxTempHpGrant: 8,
      maxSublinkDepth: 1,
    },
    statModifiers: { poiseBreakBonus: 12 },
    tradeoffs: { oncePerTurn: true, noteZh: '护盾值取较高者覆盖，不无限叠层' },
    visualProfileId: 'vfx_prism_poise_shield',
  },

  // --- T2 Rare Regional Prisms (WorldSeed Partial Subset, Tradeable Future) ---
  {
    prismId: 'prism_elem_force_t2',
    nameZh: '星轨力髓晶',
    nameEn: 'Astral Force Prism',
    loreZh: '深井七十二层星轨矿带析出的纯净力场棱晶，可将招式转化为无视寻常元素抗性的力场冲击。',
    dimension: 'element_shift',
    rarityTier: 2,
    tierCode: 'T2',
    line: 'adventure',
    element: 'force',
    surfaceInteraction: { reactionType: 'Force', radiusM: 2.0, piercesHalfCover: true },
    statModifiers: { attackBonus: 1, damageBonus: 2 },
    tradeoffs: { noteZh: '纯力场不生成残留元素地表' },
    visualProfileId: 'vfx_prism_astral_force',
  },
  {
    prismId: 'prism_elem_hellfire_t2',
    nameZh: '深炉熔炎晶',
    nameEn: 'Deepforge Magma Prism',
    loreZh: '铜砧深炉地脉高压结晶的稀世赤晶，赋予技能熔岩烈焰并强化灼烧地表半径。',
    dimension: 'element_shift',
    rarityTier: 2,
    tierCode: 'T2',
    line: 'adventure',
    element: 'fire',
    surfaceInteraction: { spawnsSurface: 'fire', reactionType: 'Fire', radiusM: 2.8 },
    statModifiers: { damageBonus: 2, spellDcBonus: 1 },
    tradeoffs: { noteZh: '在潮湿暴雨环境下地表持续回合缩短' },
    visualProfileId: 'vfx_prism_deepforge_fire',
  },
  {
    prismId: 'prism_shape_lance_line_t2',
    nameZh: '铜砧轨穿晶',
    nameEn: 'Railpiercer Line Prism',
    loreZh: '发条遗迹远征队精磨的导轨塑形晶，将射程拉长为远距贯通束流并保持能量有界衰减。',
    dimension: 'shape_morph',
    rarityTier: 2,
    tierCode: 'T2',
    line: 'adventure',
    shape: 'piercing_line',
    shapeParams: {
      lengthM: 10.0,
      widthM: 2.0,
      maxTargets: 3,
      singleTargetMultiplier: 0.92,
      lineFalloffWeights: [0.88, 0.62, 0.45],
    },
    statModifiers: { attackBonus: 1 },
    tradeoffs: { singleTargetScale: 0.92, noteZh: '狭长束流需精准对齐敌阵走位轴线' },
    visualProfileId: 'vfx_prism_rail_line',
  },
  {
    prismId: 'prism_link_mark_detonate_t2',
    nameZh: '星印共鸣晶',
    nameEn: 'Starbrand Detonation Prism',
    loreZh: '命中目标时烙下星髓印记并在共鸣冲击下引爆一次受控脉冲，绝不触发二次自激循环。',
    dimension: 'mechanic_link',
    rarityTier: 2,
    tierCode: 'T2',
    line: 'adventure',
    mechanicId: 'elemental_mark_detonate',
    mechanicParams: {
      markConditionId: 'aether_prism_mark',
      detonateBonusDamage: 4,
      maxSublinkDepth: 1,
    },
    statModifiers: { damageBonus: 4 },
    tradeoffs: { oncePerTurn: true, noteZh: '引爆伤害受反膨胀单源上限严格钳制' },
    visualProfileId: 'vfx_prism_starbrand',
  },
  {
    prismId: 'prism_link_healing_mist_t2',
    nameZh: '翠环甘露晶',
    nameEn: 'Emerald Dewmist Prism',
    loreZh: '翡翠枝净水温室培育的温润棱晶，施展技能时向邻近伤员散逸一缕甘露薄雾。',
    dimension: 'mechanic_link',
    rarityTier: 2,
    tierCode: 'T2',
    line: 'life',
    mechanicId: 'ember_healing_mist',
    mechanicParams: {
      healBase: 5,
      healMax: 8,
      mistRadiusM: 3.5,
      cleansesMinorCondition: true,
      maxSublinkDepth: 1,
    },
    statModifiers: {},
    tradeoffs: { oncePerTurn: true, noteZh: '偏向团队续航支援，不附加额外攻击词缀' },
    visualProfileId: 'vfx_prism_emerald_mist',
  },

  // --- T3 Masterwork Prisms (WorldSeed Partial Subset, Provenance & Tradeable Future) ---
  {
    prismId: 'prism_elem_fulgur_t3',
    nameZh: '闪熔弧光晶',
    nameEn: 'Fulgurite Arcstorm Prism',
    loreZh: '雷击沙丘核心凝成的琉璃雷晶，赋予技能高穿透雷霆转化与水域感电连锁。',
    dimension: 'element_shift',
    rarityTier: 3,
    tierCode: 'T3',
    line: 'adventure',
    element: 'lightning',
    surfaceInteraction: { electrifiesWater: true, reactionType: 'Lightning', radiusM: 3.0 },
    statModifiers: { attackBonus: 2, critChanceBonusPct: 5 },
    tradeoffs: { noteZh: '高导能电弧不可与静音潜袭同时生效' },
    visualProfileId: 'vfx_prism_fulgur_storm',
    provenanceEligible: true,
  },
  {
    prismId: 'prism_elem_suncrest_t3',
    nameZh: '晨星圣辉晶',
    nameEn: 'Suncrest Sanctum Prism',
    loreZh: '晨辉城大圣堂历代封存的礼仪棱晶，转化圣辉能量并大范围净化污秽毒雾地表。',
    dimension: 'element_shift',
    rarityTier: 3,
    tierCode: 'T3',
    line: 'hybrid',
    element: 'radiant',
    surfaceInteraction: {
      spawnsSurface: 'sanctuary_light',
      purifiesMiasma: true,
      reactionType: 'Radiant',
      radiusM: 3.0,
    },
    statModifiers: { damageBonus: 3, spellDcBonus: 1 },
    tradeoffs: { noteZh: '圣域辉光会照亮半径三米内一切隐匿单位' },
    visualProfileId: 'vfx_prism_suncrest_radiant',
    provenanceEligible: true,
  },
  {
    prismId: 'prism_shape_wide_cleave_t3',
    nameZh: '阔刃裂阵晶',
    nameEn: 'Broadarc Cleave Prism',
    loreZh: '铁棘边疆重装统领佩剑镶嵌的宽弧棱晶，扩展前扫扇角以压制多路突袭。',
    dimension: 'shape_morph',
    rarityTier: 3,
    tierCode: 'T3',
    line: 'adventure',
    shape: 'cleave_arc',
    shapeParams: {
      angleDeg: 120,
      radiusM: 3.8,
      maxTargets: 4,
      singleTargetMultiplier: 0.94,
      multiTargetWeights: [0.76, 0.52, 0.45, 0.38],
    },
    statModifiers: { poiseBreakBonus: 10 },
    tradeoffs: { singleTargetScale: 0.94, noteZh: '宽弧重击仍严守单目标不超原倍率红线' },
    visualProfileId: 'vfx_prism_wide_cleave',
    provenanceEligible: true,
  },
  {
    prismId: 'prism_shape_sanctum_ring_t3',
    nameZh: '圣域环波晶',
    nameEn: 'Sanctum Ringwave Prism',
    loreZh: '白桦星光圣所琢制的环波晶，令守护或冲击技能化为均衡环域脉动。',
    dimension: 'shape_morph',
    rarityTier: 3,
    tierCode: 'T3',
    line: 'life',
    shape: 'ring_pulse',
    shapeParams: {
      radiusM: 4.2,
      maxTargets: 4,
      singleTargetMultiplier: 0.82,
      perTargetMultiplier: 0.75,
    },
    statModifiers: { acBonus: 1 },
    tradeoffs: { singleTargetScale: 0.82, noteZh: '侧重阵地环护而非单点狙击' },
    visualProfileId: 'vfx_prism_sanctum_ring',
    provenanceEligible: true,
  },
  {
    prismId: 'prism_link_zephyr_step_t3',
    nameZh: '风行折步晶',
    nameEn: 'Zephyr Sidestep Prism',
    loreZh: '长湾海猎船长珍藏的风脉联动晶，出招收势时借气流滑步脱离贴身缠斗。',
    dimension: 'mechanic_link',
    rarityTier: 3,
    tierCode: 'T3',
    line: 'adventure',
    mechanicId: 'tactical_step_ward',
    mechanicParams: {
      grantsDisengage: true,
      bonusMoveMeters: 1.5,
      tempHpWard: 5,
      maxSublinkDepth: 1,
    },
    statModifiers: { acBonus: 1 },
    tradeoffs: { oncePerTurn: true, noteZh: '束缚或失能状态下无法获得滑步位移加成' },
    visualProfileId: 'vfx_prism_zephyr_step',
    provenanceEligible: true,
  },

  // --- T4 Heirloom Prisms (WorldSeed Dual-Line Partial Subset, Provenance & Tradeable Future) ---
  {
    prismId: 'prism_elem_astral_crown_t4',
    nameZh: '星穹冠冕晶',
    nameEn: 'Astral Crown Prism',
    loreZh: '深井八十层核心晶洞罕见孕育的星穹棱晶，凝练纯净星轨力场并稳固施法专注。',
    dimension: 'element_shift',
    rarityTier: 4,
    tierCode: 'T4',
    line: 'adventure',
    element: 'force',
    surfaceInteraction: { reactionType: 'Force', radiusM: 2.6, piercesHalfCover: true },
    statModifiers: { attackBonus: 2, damageBonus: 3, spellDcBonus: 1 },
    tradeoffs: { noteZh: '数值增益严格受全游统一反膨胀上限封顶' },
    visualProfileId: 'vfx_prism_astral_crown',
    provenanceEligible: true,
  },
  {
    prismId: 'prism_shape_prism_cascade_t4',
    nameZh: '万象折光晶',
    nameEn: 'Omnia Cascade Prism',
    loreZh: '万象学院秘藏的十二面折光晶，在至多两次弹射间精准分配守恒魔力束流。',
    dimension: 'shape_morph',
    rarityTier: 4,
    tierCode: 'T4',
    line: 'adventure',
    shape: 'ricochet_chain',
    shapeParams: {
      maxBounces: 2,
      bounceRadiusM: 7.5,
      weightsByTargetCount: {
        1: [1.0],
        2: [0.62, 0.38],
        3: [0.54, 0.28, 0.18],
      },
    },
    statModifiers: { critChanceBonusPct: 5 },
    tradeoffs: { energyConserved: true, noteZh: '弹射总能量严格等于单发基数，零单点膨胀' },
    visualProfileId: 'vfx_prism_omnia_cascade',
    provenanceEligible: true,
  },
  {
    prismId: 'prism_link_hearth_bloom_t4',
    nameZh: '晨露生机晶',
    nameEn: 'Dawnbloom Hearth Prism',
    loreZh: '融合翡翠枝古树晨露与温泉地脉的传世生活棱晶，战斗与日常皆可温养同伴生机。',
    dimension: 'mechanic_link',
    rarityTier: 4,
    tierCode: 'T4',
    line: 'life',
    mechanicId: 'ember_healing_mist',
    mechanicParams: {
      healBase: 6,
      healMax: 8,
      mistRadiusM: 4.2,
      cleansesMinorCondition: true,
      grantsComfortTempHp: 4,
      maxSublinkDepth: 1,
    },
    statModifiers: { acBonus: 1 },
    tradeoffs: { oncePerTurn: true, noteZh: '专注团队生机庇护，零攻击倍率叠加' },
    visualProfileId: 'vfx_prism_hearth_bloom',
    provenanceEligible: true,
  },
  {
    prismId: 'prism_link_chronicle_aegis_t4',
    nameZh: '烬冠圣护晶',
    nameEn: 'Cindercrown Aegis Prism',
    loreZh: '铭刻四国古盟约纹章的传世护脉棱晶，兼顾破势冲击与邻近战友护盾回馈。',
    dimension: 'mechanic_link',
    rarityTier: 4,
    tierCode: 'T4',
    line: 'life',
    mechanicId: 'poise_break_shield',
    mechanicParams: {
      bonusPoiseDamage: 16,
      baseTempHpGrant: 6,
      maxTempHpGrant: 8,
      allyShareRadiusM: 3.5,
      maxSublinkDepth: 1,
    },
    statModifiers: { acBonus: 2, poiseBreakBonus: 16 },
    tradeoffs: { oncePerTurn: true, noteZh: '护甲与破韧总值严格服从反膨胀硬顶' },
    visualProfileId: 'vfx_prism_cindercrown_aegis',
    provenanceEligible: true,
  },
];

export const AETHER_PRISM_CATALOG = deepFreeze(
  RAW_AETHER_PRISM_DEFINITIONS.map((def) => {
    const entry = {
      ...def,
      id: def.prismId,
      rewardId: def.prismId,
      category: 'rare_affix',
      binding: 'tradable',
      provenanceEligible: Boolean(def.provenanceEligible || def.rarityTier >= 3),
      compatibleEquipmentTypes: [...PRISM_COMPATIBLE_EQUIPMENT_TYPES],
      compatibleActionTags: ['attack', 'spell', 'weapon_art', 'ultimate', 'heal', 'ward'],
      maxTriggerDepth: def.dimension === 'mechanic_link' ? MAX_MECHANIC_SUBLINK_DEPTH : MAX_PRISM_LINK_DEPTH,
      selfTriggerAllowed: false,
    };
    entry.tradeEligibility = classifyRewardTradeEligibility(entry);
    return entry;
  })
);

export const AETHER_PRISMS_BY_ID = deepFreeze(
  Object.fromEntries(AETHER_PRISM_CATALOG.map((p) => [p.prismId, p]))
);

// ============================================================================
// 2. WORLD LOOT AVAILABILITY INTEGRATION (T0/T1 100%, T2-T4 WORLD SUBSET)
// ============================================================================

/**
 * Generates deterministic per-world Aether Prism availability using WorldLootAvailability.
 * Guarantees 100% of T0 & T1 prisms in every world seed while restricting T2-T4 rare prisms
 * to a deterministic partial subset per worldSeed with `tradeEligibility: 'tradeable_future'`.
 *
 * @param {object} params
 * @param {string | number} params.worldSeed
 * @param {string} [params.worldId]
 * @param {string} [params.worldMode='free_random']
 * @param {object} [params.subsetRatios]
 */
export function resolveAvailablePrismsForWorld(params = {}) {
  const worldSeed = params?.worldSeed ?? 'default_cinder_world_seed';
  const availability = generateWorldLootAvailability({
    worldSeed,
    worldId: params?.worldId,
    worldMode: params?.worldMode || 'free_random',
    subsetRatios: params?.subsetRatios || DEFAULT_WORLD_SUBSET_RATIOS,
    masterCatalog: AETHER_PRISM_CATALOG,
  });

  const availablePrisms = filterRewardsForWorld(availability, AETHER_PRISM_CATALOG);
  const availablePrismIds = availablePrisms.map((p) => p.prismId);

  return deepFreeze({
    worldId: availability.worldId,
    worldMode: availability.worldMode,
    originWorldDigest: availability.originWorldDigest,
    subsetRatios: availability.subsetRatios,
    availability,
    availablePrisms,
    availablePrismIds,
    byTier: availability.availableByTier,
    tradeMetadataById: availability.tradeMetadataById,
    isChecklistExposedToPlayer: false,
  });
}

/**
 * Checks whether a specific prismId is available in a given worldSeed or availability table.
 *
 * @param {string | number | object} worldSeedOrAvailability
 * @param {string} prismId
 * @returns {boolean}
 */
export function isPrismAvailableInWorld(worldSeedOrAvailability, prismId) {
  if (!isNonEmptyString(prismId) || !AETHER_PRISMS_BY_ID[prismId]) return false;
  const prism = AETHER_PRISMS_BY_ID[prismId];
  if (prism.rarityTier <= 1) {
    if (isPlainObject(worldSeedOrAvailability) && worldSeedOrAvailability.availability) {
      return isRewardAvailableInWorld(worldSeedOrAvailability.availability, prismId);
    }
    if (isPlainObject(worldSeedOrAvailability) && worldSeedOrAvailability.availableRewardIds) {
      return isRewardAvailableInWorld(worldSeedOrAvailability, prismId);
    }
    return true;
  }

  const availObj =
    isPlainObject(worldSeedOrAvailability) && worldSeedOrAvailability.availability
      ? worldSeedOrAvailability.availability
      : isPlainObject(worldSeedOrAvailability) && worldSeedOrAvailability.availableRewardIds
        ? worldSeedOrAvailability
        : resolveAvailablePrismsForWorld({ worldSeed: worldSeedOrAvailability }).availability;

  return isRewardAvailableInWorld(availObj, prismId);
}

// ============================================================================
// 3. 22-CLASS RESONANCE ULTIMATE CATALOG & CANONICAL ALIAS MAPPING
// ============================================================================

export const CANONICAL_CLASS_IDS_22 = Object.freeze([
  // 12 Core SRD Classes
  'fighter',
  'paladin',
  'barbarian',
  'ranger',
  'rogue',
  'cleric',
  'druid',
  'wizard',
  'sorcerer',
  'warlock',
  'bard',
  'monk',
  // 10 Expanded V20 Cinder Crown Classes
  'artificer',
  'alchemist',
  'runesmith',
  'bladesinger',
  'inquisitor',
  'corsair',
  'beastmaster',
  'astrologian',
  'necromancer',
  'culinarian',
]);

export const CLASS_ID_ALIASES = Object.freeze({
  // 12 Core SRD & Pack C2 IDs
  fighter: 'fighter',
  c2_rc_class_anvil_fighter: 'fighter',
  tactical_fighter: 'fighter',
  paladin: 'paladin',
  c2_rc_class_bastion_paladin: 'paladin',
  oath_paladin: 'paladin',
  barbarian: 'barbarian',
  c2_rc_class_frost_barbarian: 'barbarian',
  totem_barbarian: 'barbarian',
  ranger: 'ranger',
  c2_rc_class_bough_ranger: 'ranger',
  warden_ranger: 'ranger',
  rogue: 'rogue',
  c2_rc_class_shadow_rogue: 'rogue',
  shadow_rogue: 'rogue',
  cleric: 'cleric',
  c2_rc_class_dawn_cleric: 'cleric',
  sanctuary_cleric: 'cleric',
  druid: 'druid',
  c2_rc_class_mistfen_druid: 'druid',
  naturalist_druid: 'druid',
  wizard: 'wizard',
  c2_rc_class_astral_wizard: 'wizard',
  astral_wizard: 'wizard',
  sorcerer: 'sorcerer',
  c2_rc_class_cinder_sorcerer: 'sorcerer',
  cinder_sorcerer: 'sorcerer',
  warlock: 'warlock',
  c2_rc_class_abyssal_warlock: 'warlock',
  pact_warlock: 'warlock',
  bard: 'bard',
  c2_rc_class_luthier_bard: 'bard',
  luthier_bard: 'bard',
  monk: 'monk',
  c2_rc_class_monastic_monk: 'monk',
  astral_monk: 'monk',

  // 10 Expanded V20 Classes & World Role Aliases
  artificer: 'artificer',
  clockwork_artificer: 'artificer',
  veinsilver_artificer: 'artificer',
  mechanist: 'artificer',
  alchemist: 'alchemist',
  apothecary: 'alchemist',
  mistfen_apothecary: 'alchemist',
  combat_alchemist: 'alchemist',
  runesmith: 'runesmith',
  blacksmith: 'runesmith',
  runeforger: 'runesmith',
  forge_master: 'runesmith',
  bladesinger: 'bladesinger',
  spellblade: 'bladesinger',
  magus: 'bladesinger',
  arcane_duelist: 'bladesinger',
  inquisitor: 'inquisitor',
  inquisitor_justiciar: 'inquisitor',
  justiciar: 'inquisitor',
  templar: 'inquisitor',
  corsair: 'corsair',
  buccaneer: 'corsair',
  swashbuckler: 'corsair',
  stormwake_corsair: 'corsair',
  mariner: 'corsair',
  beastmaster: 'beastmaster',
  tamer: 'beastmaster',
  warden_tamer: 'beastmaster',
  falconer: 'beastmaster',
  astrologian: 'astrologian',
  stargazer: 'astrologian',
  astromancer: 'astrologian',
  monastic_scholar: 'astrologian',
  scholar: 'astrologian',
  necromancer: 'necromancer',
  deathcaller: 'necromancer',
  soulbinder: 'necromancer',
  gravewarden: 'necromancer',
  culinarian: 'culinarian',
  tavern_chef: 'culinarian',
  gourmet_chef: 'culinarian',
  field_cook: 'culinarian',
});

/**
 * Resolves a raw class identifier or pack/archetype alias into one of the 22 canonical class IDs.
 *
 * @param {unknown} classIdOrAlias
 * @returns {string | null}
 */
export function resolveCanonicalClassId(classIdOrAlias) {
  if (!isNonEmptyString(classIdOrAlias)) return null;
  const key = classIdOrAlias.trim().toLowerCase();
  return CLASS_ID_ALIASES[key] ?? null;
}

const RAW_CLASS_ULTIMATES_22 = [
  {
    id: 'ult_fighter_copperanvil_phalanx',
    classId: 'fighter',
    classNameZh: '战士',
    nameZh: '铜砧破阵连斩',
    nameEn: 'Copperanvil Phalanx Breaker',
    descriptionZh: '凝聚百战军阵之势发动重刃突击，粉碎目标架势并为自身披挂铁壁护盾。',
    primaryAbility: 'STR',
    actionCost: 'action',
    range: 4.5,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '2d10',
    damageType: 'Slashing',
    basePoiseDamage: 38,
    inflictsCondition: 'stagger_break',
    selfTempHpGrant: 8,
    visualProfileId: 'vfx_ult_fighter_phalanx',
    cinematicDurationSec: 1.25,
  },
  {
    id: 'ult_paladin_dawncrest_verdict',
    classId: 'paladin',
    classNameZh: '圣武士',
    nameZh: '晨星圣裁誓光',
    nameEn: 'Dawncrest Oath Verdict',
    descriptionZh: '高举圣徽降下破晓誓光，灼烧敌阵污秽并为周身战友赋予圣冠护盾。',
    primaryAbility: 'STR',
    actionCost: 'action',
    range: 6.0,
    attackType: 'save',
    saveAbility: 'WIS',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 3.6 },
    damageDice: '2d8',
    damageType: 'Radiant',
    surfaceType: 'sanctuary_light',
    purifiesMiasma: true,
    basePoiseDamage: 30,
    partyTempHpRadiusM: 4.5,
    partyTempHpAmount: 8,
    visualProfileId: 'vfx_ult_paladin_dawncrest',
    cinematicDurationSec: 1.45,
  },
  {
    id: 'ult_barbarian_frostspine_avalanche',
    classId: 'barbarian',
    classNameZh: '野蛮人',
    nameZh: '霜脊裂地怒击',
    nameEn: 'Frostspine Avalanche Slam',
    descriptionZh: '挟北境冰原图腾怒火重砸大地，掀起霜岩震波击倒周围强敌。',
    primaryAbility: 'STR',
    actionCost: 'action',
    range: 4.0,
    attackType: 'save',
    saveAbility: 'STR',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 3.5 },
    damageDice: '2d10',
    damageType: 'Cold',
    surfaceType: 'ice',
    inflictsCondition: 'prone',
    basePoiseDamage: 42,
    selfTempHpGrant: 10,
    visualProfileId: 'vfx_ult_barbarian_avalanche',
    cinematicDurationSec: 1.35,
  },
  {
    id: 'ult_ranger_emeraldbough_starvolley',
    classId: 'ranger',
    classNameZh: '游侠',
    nameZh: '翠环追猎箭雨',
    nameEn: 'Emerald Bough Quarry Volley',
    descriptionZh: '引弓齐射翠林追猎箭簇，封锁敌军落脚之地并洞穿猎物破绽。',
    primaryAbility: 'DEX',
    actionCost: 'action',
    range: 18.0,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 3.5 },
    damageDice: '2d8',
    damageType: 'Piercing',
    surfaceType: 'entangling_vines',
    inflictsCondition: 'guided_advantage',
    basePoiseDamage: 24,
    visualProfileId: 'vfx_ult_ranger_volley',
    cinematicDurationSec: 1.2,
  },
  {
    id: 'ult_rogue_greyharbor_phantom_strike',
    classId: 'rogue',
    classNameZh: '游荡者',
    nameZh: '灰港影袭绝杀',
    nameEn: 'Greyharbor Shadow Ambush',
    descriptionZh: '借暗巷烟幕切入死角刺击要害，并在落刃瞬间脱身敛息。',
    primaryAbility: 'DEX',
    actionCost: 'action',
    range: 5.5,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '2d10',
    damageType: 'Piercing',
    surfaceType: 'smoke_screen',
    grantsSelfDisengage: true,
    basePoiseDamage: 26,
    visualProfileId: 'vfx_ult_rogue_phantom',
    cinematicDurationSec: 1.1,
  },
  {
    id: 'ult_cleric_sanctuary_dawn_chorus',
    classId: 'cleric',
    classNameZh: '牧师',
    nameZh: '破晓圣域礼赞',
    nameEn: 'Sanctuary Dawn Chorus',
    descriptionZh: '咏唱破晓圣歌净化战场毒瘴，大幅治愈范围内全体友军并解除异常状态。',
    primaryAbility: 'WIS',
    actionCost: 'action',
    range: 12.0,
    targetType: 'self_or_surface',
    attackType: 'heal',
    aoe: { shape: 'sphere', radius: 6.0 },
    healDice: '3d8',
    addSpellMod: true,
    damageType: 'Radiant',
    surfaceType: 'sanctuary_light',
    purifiesMiasma: true,
    tacticalMechanics: { partyMassHeal: true, cleansesDebuffs: true },
    partyTempHpRadiusM: 6.0,
    partyTempHpAmount: 6,
    visualProfileId: 'vfx_ult_cleric_chorus',
    cinematicDurationSec: 1.5,
  },
  {
    id: 'ult_druid_mistfen_primordial_tide',
    classId: 'druid',
    classNameZh: '德鲁伊',
    nameZh: '雾沼万木苏生',
    nameEn: 'Mistfen Primordial Surge',
    descriptionZh: '唤醒古林菌脉与雷雨生机，重创区域内敌军并同步滋养林间战友。',
    primaryAbility: 'WIS',
    actionCost: 'action',
    range: 14.0,
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 4.2 },
    damageDice: '2d8',
    damageType: 'Lightning',
    surfaceType: 'water',
    tacticalMechanics: { healsAlliesInZone: '2d6' },
    inflictsCondition: 'slowed_frost',
    basePoiseDamage: 24,
    visualProfileId: 'vfx_ult_druid_primordial',
    cinematicDurationSec: 1.45,
  },
  {
    id: 'ult_wizard_astral_orrery_collapse',
    classId: 'wizard',
    classNameZh: '法师',
    nameZh: '星陨天球坍缩',
    nameEn: 'Astral Orrery Convergence',
    descriptionZh: '推演星陨魔导书终极公式，令局部引力力场坍缩并打断敌方施法专注。',
    primaryAbility: 'INT',
    actionCost: 'action',
    range: 18.0,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 4.0 },
    damageDice: '2d10',
    damageType: 'Force',
    ignoresCoverAndElevation: true,
    tacticalMechanics: { breaksHostileConcentrationOnFail: true },
    basePoiseDamage: 28,
    visualProfileId: 'vfx_ult_wizard_orrery',
    cinematicDurationSec: 1.55,
  },
  {
    id: 'ult_sorcerer_cinderblood_nova',
    classId: 'sorcerer',
    classNameZh: '术士',
    nameZh: '烬脉双生星焰',
    nameEn: 'Cinderblood Twin Nova',
    descriptionZh: '解放血脉深处的原生火种，在目标脚下掀起双生烈焰风暴并引爆地表反应。',
    primaryAbility: 'CHA',
    actionCost: 'action',
    range: 16.0,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 3.8 },
    damageDice: '2d10',
    damageType: 'Fire',
    surfaceType: 'fire',
    ignitesGrease: true,
    inflictsCondition: 'burning',
    basePoiseDamage: 26,
    visualProfileId: 'vfx_ult_sorcerer_nova',
    cinematicDurationSec: 1.4,
  },
  {
    id: 'ult_warlock_starvoid_eclipse',
    classId: 'warlock',
    classNameZh: '邪术师',
    nameZh: '古契星渊蚀刻',
    nameEn: 'Starvoid Pact Eclipse',
    descriptionZh: '开启古老星渊契印轰击目标灵魂，汲取逸散魔力化为自身护身障壁。',
    primaryAbility: 'CHA',
    actionCost: 'action',
    range: 16.0,
    attackType: 'save',
    saveAbility: 'WIS',
    halfOnSave: true,
    damageDice: '2d10',
    damageType: 'Necrotic',
    inflictsCondition: 'blighted_soul_chill',
    selfTempHpGrant: 8,
    basePoiseDamage: 26,
    visualProfileId: 'vfx_ult_warlock_eclipse',
    cinematicDurationSec: 1.35,
  },
  {
    id: 'ult_bard_omnia_epic_symphony',
    classId: 'bard',
    classNameZh: '吟游诗人',
    nameZh: '万象史诗谐律',
    nameEn: 'Omnia Chronicle Symphony',
    descriptionZh: '奏响四国流传的英雄谐律，以震鸣和弦挫败敌军并鼓舞全队昂扬斗志。',
    primaryAbility: 'CHA',
    actionCost: 'action',
    range: 14.0,
    attackType: 'save',
    saveAbility: 'WIS',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 4.5 },
    damageDice: '2d8',
    damageType: 'Thunder',
    inflictsCondition: 'mocked_disadvantage',
    tacticalMechanics: { healsAlliesInZone: '1d8' },
    partyTempHpRadiusM: 6.0,
    partyTempHpAmount: 7,
    basePoiseDamage: 22,
    visualProfileId: 'vfx_ult_bard_symphony',
    cinematicDurationSec: 1.4,
  },
  {
    id: 'ult_monk_astral_seven_palms',
    classId: 'monk',
    classNameZh: '武僧',
    nameZh: '观星七曜破势掌',
    nameEn: 'Astral Seven-Star Palm',
    descriptionZh: '循周天星轨踏步贴身连击七掌，重创敌手内息架势并顺势卸力脱身。',
    primaryAbility: 'DEX',
    actionCost: 'action',
    range: 4.5,
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    damageDice: '2d10',
    damageType: 'Force',
    inflictsCondition: 'stagger_break',
    grantsSelfDisengage: true,
    basePoiseDamage: 40,
    visualProfileId: 'vfx_ult_monk_palms',
    cinematicDurationSec: 1.2,
  },
  {
    id: 'ult_artificer_orrery_rail_salvo',
    classId: 'artificer',
    classNameZh: '奇械师',
    nameZh: '发条星轨齐射',
    nameEn: 'Clockwork Orrery Salvo',
    descriptionZh: '展开青纹银齿轮导轨炮台轰出电弧齐射，并为邻近盟友撑开偏折力场。',
    primaryAbility: 'INT',
    actionCost: 'action',
    range: 16.0,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 3.5 },
    damageDice: '2d8',
    damageType: 'Lightning',
    electrifiesWater: true,
    grantsCoverState: 'half',
    partyTempHpRadiusM: 4.0,
    partyTempHpAmount: 7,
    basePoiseDamage: 26,
    visualProfileId: 'vfx_ult_artificer_salvo',
    cinematicDurationSec: 1.35,
  },
  {
    id: 'ult_alchemist_panacea_catalyst',
    classId: 'alchemist',
    classNameZh: '炼金术士',
    nameZh: '百草触媒爆裂',
    nameEn: 'Panacea Catalyst Detonation',
    descriptionZh: '投掷双腔炼金触媒瓶，以强酸蚀雾瓦解敌甲并向友军散播百草愈合蒸汽。',
    primaryAbility: 'INT',
    actionCost: 'action',
    range: 14.0,
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 3.8 },
    damageDice: '2d8',
    damageType: 'Acid',
    surfaceType: 'acid_pool',
    tacticalMechanics: { healsAlliesInZone: '2d6' },
    basePoiseDamage: 22,
    visualProfileId: 'vfx_ult_alchemist_catalyst',
    cinematicDurationSec: 1.25,
  },
  {
    id: 'ult_runesmith_deepforge_seal',
    classId: 'runesmith',
    classNameZh: '符文锻匠',
    nameZh: '深炉符文镇印',
    nameEn: 'Deepforge Anvil Seal',
    descriptionZh: '重锤敲响赤铜符文铁砧，迸发熔火雷鸣震碎冰岩并淬炼全队护甲。',
    primaryAbility: 'STR',
    actionCost: 'action',
    range: 5.0,
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 3.5 },
    damageDice: '2d10',
    damageType: 'Fire',
    shattersIce: true,
    partyTempHpRadiusM: 4.5,
    partyTempHpAmount: 8,
    basePoiseDamage: 36,
    visualProfileId: 'vfx_ult_runesmith_seal',
    cinematicDurationSec: 1.35,
  },
  {
    id: 'ult_bladesinger_whitebirch_moonarc',
    classId: 'bladesinger',
    classNameZh: '剑咏者',
    nameZh: '白桦月弧剑咏',
    nameEn: 'Whitebirch Moonarc Aria',
    descriptionZh: '踏出轻灵剑舞咏叹调斩落星辉月弧，在破敌同时凝成灵巧护身剑幕。',
    primaryAbility: 'DEX',
    actionCost: 'action',
    range: 6.0,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '2d10',
    damageType: 'Force',
    grantsSelfDisengage: true,
    selfTempHpGrant: 7,
    basePoiseDamage: 28,
    visualProfileId: 'vfx_ult_bladesinger_moonarc',
    cinematicDurationSec: 1.2,
  },
  {
    id: 'ult_inquisitor_ironcrown_verdict',
    classId: 'inquisitor',
    classNameZh: '审判官',
    nameZh: '铁冠破妄裁决',
    nameEn: 'Ironcrown Heresy Verdict',
    descriptionZh: '降下灼热破妄光柱锁死强敌，粉碎其法术专注并暴露弱点供全队集火。',
    primaryAbility: 'WIS',
    actionCost: 'action',
    range: 15.0,
    attackType: 'save',
    saveAbility: 'WIS',
    halfOnSave: true,
    damageDice: '2d10',
    damageType: 'Radiant',
    purifiesMiasma: true,
    inflictsCondition: 'guided_advantage',
    tacticalMechanics: { breaksHostileConcentrationOnFail: true },
    basePoiseDamage: 30,
    visualProfileId: 'vfx_ult_inquisitor_verdict',
    cinematicDurationSec: 1.3,
  },
  {
    id: 'ult_corsair_greysail_broadside',
    classId: 'corsair',
    classNameZh: '海猎私掠者',
    nameZh: '灰帆怒潮齐射',
    nameEn: 'Greysail Tidal Broadside',
    descriptionZh: '吹响灰帆海猎哨号轰出破浪震击，击退敌阵并泼洒潮汐水幕以备雷电连携。',
    primaryAbility: 'DEX',
    actionCost: 'action',
    range: 12.0,
    attackType: 'save',
    saveAbility: 'STR',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 3.6 },
    damageDice: '2d8',
    damageType: 'Thunder',
    surfaceType: 'water',
    knockbackMeters: 2.5,
    basePoiseDamage: 28,
    visualProfileId: 'vfx_ult_corsair_broadside',
    cinematicDurationSec: 1.25,
  },
  {
    id: 'ult_beastmaster_steppe_stampede',
    classId: 'beastmaster',
    classNameZh: '驯兽猎主',
    nameZh: '荒原百兽合围',
    nameEn: 'Steppe Alpha Pincer Rush',
    descriptionZh: '与猎伴默契呼应发起合围扑击，撞翻目标并激励周身同伴迅捷突进。',
    primaryAbility: 'DEX',
    actionCost: 'action',
    range: 10.0,
    attackType: 'save',
    saveAbility: 'STR',
    halfOnSave: true,
    damageDice: '2d10',
    damageType: 'Piercing',
    inflictsCondition: 'prone',
    grantsSelfDisengage: true,
    basePoiseDamage: 32,
    visualProfileId: 'vfx_ult_beastmaster_stampede',
    cinematicDurationSec: 1.3,
  },
  {
    id: 'ult_astrologian_celestial_conjunction',
    classId: 'astrologian',
    classNameZh: '占星学者',
    nameZh: '星穹命轨交汇',
    nameEn: 'Celestial Orbit Conjunction',
    descriptionZh: '转动浑天星盘对齐双星命轨，在星环内灼伤敌军并为同伴织就星辉护盾与治愈。',
    primaryAbility: 'WIS',
    actionCost: 'action',
    range: 16.0,
    attackType: 'save',
    saveAbility: 'WIS',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 4.2 },
    damageDice: '2d8',
    damageType: 'Radiant',
    tacticalMechanics: { healsAlliesInZone: '2d6' },
    partyTempHpRadiusM: 4.5,
    partyTempHpAmount: 6,
    basePoiseDamage: 22,
    visualProfileId: 'vfx_ult_astrologian_conjunction',
    cinematicDurationSec: 1.5,
  },
  {
    id: 'ult_necromancer_sunken_bell_requiem',
    classId: 'necromancer',
    classNameZh: '死灵法师',
    nameZh: '沉钟挽歌魂缚',
    nameEn: 'Sunken-Bell Soul Requiem',
    descriptionZh: '摇响幽冥铜铃释放寒魂挽歌，迟滞敌军步伐并将汲取的魂力凝为护身骨盾。',
    primaryAbility: 'INT',
    actionCost: 'action',
    range: 15.0,
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 3.8 },
    damageDice: '2d8',
    damageType: 'Necrotic',
    inflictsCondition: 'slowed_frost',
    selfTempHpGrant: 9,
    basePoiseDamage: 24,
    visualProfileId: 'vfx_ult_necromancer_requiem',
    cinematicDurationSec: 1.4,
  },
  {
    id: 'ult_culinarian_hearthfire_banquet',
    classId: 'culinarian',
    classNameZh: '战地庖厨',
    nameZh: '暖炉百味盛宴',
    nameEn: 'Hearthfire Morale Banquet',
    descriptionZh: '抡起铸铁重锅震退近敌并掀开沸腾浓汤香气，为全队恢复生命与饱满士气护盾。',
    primaryAbility: 'CON',
    actionCost: 'action',
    range: 8.0,
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    aoe: { shape: 'sphere', radius: 4.0 },
    damageDice: '2d8',
    damageType: 'Fire',
    tacticalMechanics: { healsAlliesInZone: '2d6' },
    partyTempHpRadiusM: 5.0,
    partyTempHpAmount: 8,
    basePoiseDamage: 26,
    visualProfileId: 'vfx_ult_culinarian_banquet',
    cinematicDurationSec: 1.35,
  },
];

export const CLASS_ULTIMATE_SKILLS_22 = deepFreeze(
  RAW_CLASS_ULTIMATES_22.map((u) => ({
    ...u,
    name: u.nameZh,
    level: 0,
    isResonanceUltimate: true,
    prismCompatible: true,
    resourceKey: RESONANCE_GAUGE_RESOURCE_KEY,
    resourceCost: DEFAULT_ULTIMATE_RESONANCE_COST,
    tags: ['ultimate', 'resonance_ultimate', u.classId, u.attackType],
    cinematicProfile: {
      durationSec: u.cinematicDurationSec,
      fullOnFirstCastInEncounter: true,
      autoSimplifySubsequent: true,
      allowDisableCinematicCamera: true,
      decoupledFromRuleResolution: true,
    },
  }))
);

export const CLASS_ULTIMATES_BY_CLASS_ID = deepFreeze(
  Object.fromEntries(CLASS_ULTIMATE_SKILLS_22.map((u) => [u.classId, u]))
);

export const CLASS_ULTIMATES_BY_ACTION_ID = deepFreeze(
  Object.fromEntries(CLASS_ULTIMATE_SKILLS_22.map((u) => [u.id, u]))
);

/**
 * Looks up a Resonance Ultimate definition by classId (or alias) or by ultimate actionId.
 *
 * @param {string} classIdOrActionId
 * @returns {object | null}
 */
export function getClassUltimateSkill(classIdOrActionId) {
  if (!isNonEmptyString(classIdOrActionId)) return null;
  const trimmed = classIdOrActionId.trim();
  if (CLASS_ULTIMATES_BY_ACTION_ID[trimmed]) {
    return CLASS_ULTIMATES_BY_ACTION_ID[trimmed];
  }
  const canonicalClass = resolveCanonicalClassId(trimmed);
  if (canonicalClass && CLASS_ULTIMATES_BY_CLASS_ID[canonicalClass]) {
    return CLASS_ULTIMATES_BY_CLASS_ID[canonicalClass];
  }
  return null;
}

// ============================================================================
// 4. ACTIVE TACTICAL RESONANCE GAUGE ACCUMULATION (ZERO PASSIVE/AFK GAIN)
// ============================================================================

export const ACTIVE_RESONANCE_EVENT_GAINS = Object.freeze({
  weakness_hit: 24,
  poise_break: 30,
  parry_counter: 25,
  perfect_dodge: 22,
  ally_shield_or_heal: 20,
  surface_combo: 22,
  tactical_strike: 14,
});

export const PASSIVE_REJECTED_RESONANCE_EVENTS = Object.freeze(
  new Set([
    'idle_tick',
    'afk_wait',
    'turn_pass',
    'wait',
    'out_of_combat_regen',
    'camp_idle',
    'time_tick',
    'ambient_tick',
  ])
);

/**
 * Reads the actor's current Resonance Gauge (`0..100`).
 *
 * @param {object} actor
 * @returns {number}
 */
export function getResonanceGauge(actor) {
  if (!actor || typeof actor !== 'object') return 0;
  const raw = Number(actor.classResources?.[RESONANCE_GAUGE_RESOURCE_KEY]) || 0;
  return clampNumber(Math.round(raw), 0, RESONANCE_GAUGE_MAX);
}

/**
 * Records a tactical interaction to accumulate Resonance Gauge on `actor.classResources.resonanceGauge`.
 * Strictly rejects passive / AFK / idle tick events with 0 gain.
 *
 * @param {object} actor
 * @param {string} eventType
 * @param {object} [context]
 */
export function recordTacticalResonanceEvent(actor, eventType, context = {}) {
  if (!actor || typeof actor !== 'object') {
    return deepFreeze({
      ok: false,
      code: 'INVALID_ACTOR',
      previousGauge: 0,
      currentGauge: 0,
      delta: 0,
      readyForUltimate: false,
    });
  }

  if (!actor.classResources || typeof actor.classResources !== 'object') {
    actor.classResources = {};
  }

  const previousGauge = getResonanceGauge(actor);
  const key = isNonEmptyString(eventType) ? eventType.trim().toLowerCase() : '';

  if (
    !key ||
    PASSIVE_REJECTED_RESONANCE_EVENTS.has(key) ||
    context?.inCombat === false ||
    actor.hp <= 0
  ) {
    actor.classResources[RESONANCE_GAUGE_RESOURCE_KEY] = previousGauge;
    return deepFreeze({
      ok: true,
      eventType: key || 'unknown',
      rejectedPassive: true,
      previousGauge,
      currentGauge: previousGauge,
      delta: 0,
      readyForUltimate: previousGauge >= DEFAULT_ULTIMATE_RESONANCE_COST,
    });
  }

  const baseGain = Number(ACTIVE_RESONANCE_EVENT_GAINS[key]) || 0;
  if (baseGain <= 0) {
    actor.classResources[RESONANCE_GAUGE_RESOURCE_KEY] = previousGauge;
    return deepFreeze({
      ok: false,
      code: 'UNRECOGNIZED_RESONANCE_TRIGGER',
      eventType: key,
      rejectedPassive: false,
      previousGauge,
      currentGauge: previousGauge,
      delta: 0,
      readyForUltimate: previousGauge >= DEFAULT_ULTIMATE_RESONANCE_COST,
    });
  }

  const critBonus = context?.isCrit ? 6 : 0;
  const nextGauge = clampNumber(previousGauge + baseGain + critBonus, 0, RESONANCE_GAUGE_MAX);
  const delta = nextGauge - previousGauge;
  actor.classResources[RESONANCE_GAUGE_RESOURCE_KEY] = nextGauge;

  return deepFreeze({
    ok: true,
    eventType: key,
    rejectedPassive: false,
    previousGauge,
    currentGauge: nextGauge,
    delta,
    readyForUltimate: nextGauge >= DEFAULT_ULTIMATE_RESONANCE_COST,
  });
}

// ============================================================================
// 5. PRISM SOCKET LOADOUT VALIDATOR, ANTI-INFLATION CLAMP & ENERGY CONSERVATION
// ============================================================================

/**
 * Clamps aggregated prism stat bonuses strictly to V19_ANTI_INFLATION_CAPS.
 *
 * @param {object} rawModifiers
 * @param {object} [baseContext]
 */
export function clampPrismModifiersToV19Caps(rawModifiers = {}, baseContext = {}) {
  const singleAtk = clampNumber(
    rawModifiers.singleSourceAttackBonus ?? rawModifiers.attackBonus ?? 0,
    0,
    V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus
  );
  const combinedAtk = clampNumber(
    rawModifiers.attackBonus ?? 0,
    0,
    V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus
  );

  const singleDmg = clampNumber(
    rawModifiers.singleSourceDamageBonus ?? rawModifiers.damageBonus ?? 0,
    0,
    V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus
  );
  const combinedDmg = clampNumber(
    rawModifiers.damageBonus ?? 0,
    0,
    V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus
  );

  const acBonus = clampNumber(
    rawModifiers.acBonus ?? 0,
    0,
    V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus
  );
  const spellDcBonus = clampNumber(
    rawModifiers.spellDcBonus ?? 0,
    0,
    V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus
  );
  const critChanceBonusPct = clampNumber(
    rawModifiers.critChanceBonusPct ?? 0,
    0,
    V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct
  );

  const basePoise = Math.max(0, Number(baseContext.basePoiseDamage) || 0);
  const rawPoiseTotal = basePoise + Math.max(0, Number(rawModifiers.poiseBreakBonus) || 0);
  const poiseBreakTotal = clampNumber(rawPoiseTotal, 0, V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal);
  const poiseBreakBonus = Math.max(0, poiseBreakTotal - basePoise);

  return deepFreeze({
    attackBonus: Math.min(combinedAtk, Math.max(singleAtk, combinedAtk)),
    singleSourceAttackCapApplied:
      (Number(rawModifiers.singleSourceAttackBonus ?? 0) || 0) >
      V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus,
    damageBonus: Math.min(combinedDmg, Math.max(singleDmg, combinedDmg)),
    acBonus,
    spellDcBonus,
    critChanceBonusPct,
    poiseBreakBonus,
    poiseBreakTotal,
    wasClamped:
      (Number(rawModifiers.attackBonus) || 0) > V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus ||
      (Number(rawModifiers.damageBonus) || 0) > V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus ||
      (Number(rawModifiers.acBonus) || 0) > V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus ||
      (Number(rawModifiers.spellDcBonus) || 0) > V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus ||
      (Number(rawModifiers.critChanceBonusPct) || 0) > V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct ||
      rawPoiseTotal > V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal,
  });
}

/**
 * Conserves total raw energy across multi-hit bounces (e.g. ricochet_chain <= 2 bounces).
 *
 * @param {number} totalRawEnergy
 * @param {ReadonlyArray<number>} weights
 * @returns {ReadonlyArray<number>}
 */
export function partitionConservedEnergy(totalRawEnergy, weights = [1.0]) {
  const budget = Math.max(0, Math.floor(Number(totalRawEnergy) || 0));
  if (!Array.isArray(weights) || weights.length === 0) return Object.freeze([]);
  if (budget === 0) return Object.freeze(weights.map(() => 0));

  const cleanWeights = weights.map((w) => Math.max(0, Number(w) || 0));
  const weightSum = cleanWeights.reduce((acc, w) => acc + w, 0);
  if (weightSum <= 0) return Object.freeze(cleanWeights.map(() => 0));

  const scale = weightSum > 1.0 ? 1.0 / weightSum : 1.0;
  const effWeights = cleanWeights.map((w) => w * scale);

  const exactShares = effWeights.map((w) => budget * w);
  const floors = exactShares.map((s) => Math.floor(s));
  const targetTotal = Math.min(budget, Math.round(budget * Math.min(1.0, weightSum)));
  let remainder = Math.max(0, targetTotal - floors.reduce((a, b) => a + b, 0));

  const order = exactShares
    .map((s, idx) => ({ idx, frac: s - floors[idx] }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx);

  for (let i = 0; i < order.length && remainder > 0; i += 1) {
    floors[order[i].idx] += 1;
    remainder -= 1;
  }

  return Object.freeze(floors);
}

/**
 * Validates and builds an immutable 1-3 Prism Socket equipment configuration for a
 * weapon, holy relic, or arcane focus.
 *
 * @param {object} equipmentSpec
 * @param {ReadonlyArray<string | object>} socketPrisms
 * @param {object} [options]
 */
export function configureEquipmentPrismSockets(equipmentSpec = {}, socketPrisms = [], options = {}) {
  const errors = [];
  const equipmentId = isNonEmptyString(equipmentSpec?.equipmentId || equipmentSpec?.id)
    ? String(equipmentSpec.equipmentId || equipmentSpec.id).trim()
    : 'eq_default_prism_carrier';
  const equipmentType = normalizePrismEquipmentType(
    equipmentSpec?.equipmentType || equipmentSpec?.slotType || equipmentSpec?.category || 'weapon'
  );

  if (!equipmentType) {
    errors.push({
      code: 'UNSUPPORTED_EQUIPMENT_TYPE',
      message: '棱晶嵌槽仅支持武器、圣物与奥术法器三类载体。',
    });
  }

  const rawCapacity =
    equipmentSpec?.socketCapacity !== undefined ? Number(equipmentSpec.socketCapacity) : 3;
  if (
    !Number.isInteger(rawCapacity) ||
    rawCapacity < MIN_PRISM_SOCKETS_PER_ITEM ||
    rawCapacity > MAX_PRISM_SOCKETS_PER_ITEM
  ) {
    errors.push({
      code: 'SOCKET_CAPACITY_OUT_OF_RANGE',
      message: `装备棱晶嵌槽上限必须介于 ${MIN_PRISM_SOCKETS_PER_ITEM} 至 ${MAX_PRISM_SOCKETS_PER_ITEM} 槽之间。`,
    });
  }
  const socketCapacity = clampNumber(
    Math.floor(Number.isFinite(rawCapacity) ? rawCapacity : 3),
    MIN_PRISM_SOCKETS_PER_ITEM,
    MAX_PRISM_SOCKETS_PER_ITEM
  );

  const prismList = Array.isArray(socketPrisms) ? socketPrisms.filter(Boolean) : [];
  if (prismList.length > socketCapacity || prismList.length > MAX_PRISM_SOCKETS_PER_ITEM) {
    errors.push({
      code: 'TOO_MANY_SOCKETED_PRISMS',
      message: `镶嵌棱晶数量超出嵌槽容量上限（最多 ${socketCapacity} 枚）。`,
    });
  }

  const resolvedSockets = [];
  const seenPrismIds = new Set();

  for (let idx = 0; idx < Math.min(prismList.length, MAX_PRISM_SOCKETS_PER_ITEM); idx += 1) {
    const item = prismList[idx];
    const prismId = typeof item === 'string' ? item.trim() : String(item?.prismId || item?.id || '').trim();
    const catalogDef = AETHER_PRISMS_BY_ID[prismId];
    const customPrism =
      !catalogDef && isPlainObject(item) && isNonEmptyString(item.dimension) ? item : null;
    const prismDef = catalogDef || customPrism;

    if (!prismDef) {
      errors.push({
        code: 'UNKNOWN_PRISM_ID',
        message: `未注册的星髓棱晶标识：${prismId || '空'}。`,
      });
      continue;
    }

    if (seenPrismIds.has(prismId)) {
      errors.push({
        code: 'DUPLICATE_PRISM_IN_LOADOUT',
        message: '同一件装备不可重复镶嵌相同星髓棱晶，以杜绝同源循环触发。',
      });
      continue;
    }
    seenPrismIds.add(prismId);

    if (options?.worldAvailability || options?.worldSeed !== undefined) {
      const worldRef = options.worldAvailability || options.worldSeed;
      if (catalogDef && !isPrismAvailableInWorld(worldRef, prismId)) {
        errors.push({
          code: 'PRISM_NOT_IN_WORLD_SUBSET',
          message: `该世界未产出此稀有星髓棱晶：${prismDef.nameZh || prismId}。`,
        });
        continue;
      }
    }

    resolvedSockets.push({
      socketIndex: idx,
      role: idx === 0 ? 'primary' : 'auxiliary',
      prismId,
      prism: prismDef,
    });
  }

  return deepFreeze({
    ok: errors.length === 0,
    errors,
    equipmentId,
    equipmentType: equipmentType || 'weapon',
    socketCapacity,
    socketsUsed: resolvedSockets.length,
    sockets: resolvedSockets,
  });
}

export function validatePrismSocketLoadout(loadoutOrEquipment, socketPrisms = null, options = {}) {
  if (isPlainObject(loadoutOrEquipment) && Array.isArray(loadoutOrEquipment.sockets) && socketPrisms === null) {
    return configureEquipmentPrismSockets(
      {
        equipmentId: loadoutOrEquipment.equipmentId,
        equipmentType: loadoutOrEquipment.equipmentType,
        socketCapacity: loadoutOrEquipment.socketCapacity,
      },
      loadoutOrEquipment.sockets.map((s) => s.prism || s.prismId || s),
      options
    );
  }
  return configureEquipmentPrismSockets(loadoutOrEquipment, socketPrisms || [], options);
}

// ============================================================================
// 6. SKILL TRANSFORMATION COMPILER & MAX-DEPTH <= 2 ANTI-RECURSION ENGINE
// ============================================================================

function resolveBaseSkillObject(baseSkillOrId, actor = null) {
  if (isPlainObject(baseSkillOrId) && isNonEmptyString(baseSkillOrId.id)) {
    return baseSkillOrId;
  }
  const skillId = isNonEmptyString(baseSkillOrId) ? baseSkillOrId.trim() : '';
  if (!skillId) return null;

  const ult = getClassUltimateSkill(skillId);
  if (ult) return ult;

  if (SPELLS_AND_ACTIONS[skillId]) {
    return { id: skillId, ...SPELLS_AND_ACTIONS[skillId] };
  }

  const mainArt = actor?.equippedWeaponSkills?.mainHand;
  if (mainArt && mainArt.id === skillId) return mainArt;
  const offArt = actor?.equippedWeaponSkills?.offHand;
  if (offArt && offArt.id === skillId) return offArt;

  const list = actor?.abilitiesList || actor?.actionsList;
  if (Array.isArray(list)) {
    const hit = list.find((a) => a && a.id === skillId);
    if (hit) return hit;
  }
  return null;
}

/**
 * Evaluates a prism link trigger chain (primary + auxiliary linked prisms or synthetic recursive
 * trigger graphs) and enforces:
 *   - Maximum link/trigger depth strictly `<= MAX_PRISM_LINK_DEPTH (2)`
 *   - Mechanic sub-link depth strictly `<= MAX_MECHANIC_SUBLINK_DEPTH (1)`
 *   - Zero cycle / self-reentrant loops (`visitedSet` cycle breaker)
 *
 * @param {ReadonlyArray<object>} socketEntries
 * @param {object} [chainContext]
 */
export function resolveBoundedPrismLinkChain(socketEntries = [], chainContext = {}) {
  const startDepth = Math.max(0, Math.floor(Number(chainContext.initialDepth) || 0));
  const visited = new Set(Array.isArray(chainContext.visitedIds) ? chainContext.visitedIds : []);
  const steps = [];
  let maxDepthReached = startDepth;
  let depthClamped = false;
  let cyclePrevented = false;

  const queue = [];
  for (let i = 0; i < socketEntries.length; i += 1) {
    const entry = socketEntries[i];
    const prism = entry?.prism || AETHER_PRISMS_BY_ID[entry?.prismId || entry] || entry;
    if (!prism || typeof prism !== 'object') continue;
    const pid = String(prism.prismId || prism.id || `prism_${i}`);
    const stepDepth =
      i === 0
        ? startDepth + 1
        : Math.min(startDepth + 2, startDepth + 1 + (prism.dimension === 'mechanic_link' ? 1 : 0));
    queue.push({
      prism,
      prismId: pid,
      depth: stepDepth,
      sublinkDepth: prism.dimension === 'mechanic_link' ? 1 : 0,
    });
  }

  while (queue.length > 0) {
    const node = queue.shift();
    if (visited.has(node.prismId)) {
      cyclePrevented = true;
      continue;
    }
    if (node.depth > MAX_PRISM_LINK_DEPTH || node.sublinkDepth > MAX_MECHANIC_SUBLINK_DEPTH) {
      depthClamped = true;
      continue;
    }

    visited.add(node.prismId);
    maxDepthReached = Math.max(maxDepthReached, node.depth);
    steps.push({
      prismId: node.prismId,
      dimension: node.prism.dimension,
      depth: node.depth,
      sublinkDepth: node.sublinkDepth,
      prism: node.prism,
    });

    const downstream = Array.isArray(node.prism.linkedTriggers)
      ? node.prism.linkedTriggers
      : Array.isArray(node.prism.triggersPrismIds)
        ? node.prism.triggersPrismIds
        : [];
    for (const nextRef of downstream) {
      const nextPrism =
        typeof nextRef === 'string'
          ? AETHER_PRISMS_BY_ID[nextRef] || { prismId: nextRef, dimension: 'mechanic_link' }
          : nextRef;
      const nextId = String(nextPrism?.prismId || nextPrism?.id || 'linked_unknown');
      if (visited.has(nextId) || nextId === node.prismId) {
        cyclePrevented = true;
        continue;
      }
      const nextDepth = node.depth + 1;
      const nextSublink =
        node.sublinkDepth + (nextPrism?.dimension === 'mechanic_link' ? 1 : 0);
      if (nextDepth > MAX_PRISM_LINK_DEPTH || nextSublink > MAX_MECHANIC_SUBLINK_DEPTH) {
        depthClamped = true;
        continue;
      }
      queue.push({
        prism: nextPrism,
        prismId: nextId,
        depth: nextDepth,
        sublinkDepth: nextSublink,
      });
    }
  }

  return deepFreeze({
    steps,
    maxDepthReached: Math.min(MAX_PRISM_LINK_DEPTH, maxDepthReached),
    depthClamped,
    cyclePrevented,
    recursionHalted: depthClamped || cyclePrevented,
  });
}

/**
 * Compiles a base skill (or any of the 22 Class Resonance Ultimates) with 1-3 socketed Aether Prisms
 * into a deterministic, anti-inflation-clamped modified skill descriptor compatible with `CombatService`.
 *
 * @param {string | object} baseSkillOrId
 * @param {object | ReadonlyArray<string | object>} prismLoadoutOrList
 * @param {object} [options]
 */
export function compileModifiedSkill(baseSkillOrId, prismLoadoutOrList = [], options = {}) {
  const actor = options?.actor || null;
  const baseSkill = resolveBaseSkillObject(baseSkillOrId, actor);
  if (!baseSkill) {
    throw new Error(`compileModifiedSkill: 无法解析基础技能 ${String(baseSkillOrId)}`);
  }

  const loadout = Array.isArray(prismLoadoutOrList)
    ? configureEquipmentPrismSockets(
        options?.equipmentSpec || { equipmentType: 'weapon', socketCapacity: 3 },
        prismLoadoutOrList,
        options
      )
    : validatePrismSocketLoadout(prismLoadoutOrList, null, options);

  if (!loadout.ok) {
    return deepFreeze({
      ok: false,
      errors: loadout.errors,
      baseSkillId: baseSkill.id,
      compiledSkill: null,
    });
  }

  const linkChain = resolveBoundedPrismLinkChain(loadout.sockets, options?.chainContext || {});

  let activeElementShift = null;
  let activeShapeMorph = null;
  const activeMechanicLinks = [];

  const rawBonusTotals = {
    attackBonus: 0,
    singleSourceAttackBonus: 0,
    damageBonus: 0,
    singleSourceDamageBonus: 0,
    acBonus: 0,
    spellDcBonus: 0,
    critChanceBonusPct: 0,
    poiseBreakBonus: 0,
  };

  for (const step of linkChain.steps) {
    const p = step.prism;
    const mods = p.statModifiers || {};
    const atk = Math.max(0, Number(mods.attackBonus) || 0);
    const dmg = Math.max(0, Number(mods.damageBonus) || 0);
    rawBonusTotals.attackBonus += atk;
    rawBonusTotals.singleSourceAttackBonus = Math.max(
      rawBonusTotals.singleSourceAttackBonus,
      Math.min(atk, V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus)
    );
    rawBonusTotals.damageBonus += dmg;
    rawBonusTotals.singleSourceDamageBonus = Math.max(
      rawBonusTotals.singleSourceDamageBonus,
      Math.min(dmg, V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus)
    );
    rawBonusTotals.acBonus += Math.max(0, Number(mods.acBonus) || 0);
    rawBonusTotals.spellDcBonus += Math.max(0, Number(mods.spellDcBonus) || 0);
    rawBonusTotals.critChanceBonusPct += Math.max(0, Number(mods.critChanceBonusPct) || 0);
    rawBonusTotals.poiseBreakBonus += Math.max(0, Number(mods.poiseBreakBonus) || 0);

    if (p.dimension === 'element_shift' && PRISM_ELEMENT_SHIFT_TYPES.includes(p.element)) {
      activeElementShift = {
        prismId: p.prismId,
        element: p.element,
        damageType: ELEMENT_KEY_TO_ENGINE_DAMAGE_TYPE[p.element],
        elementLabelZh: ELEMENT_LABEL_ZH[p.element],
        surfaceInteraction: p.surfaceInteraction ? { ...p.surfaceInteraction } : null,
        depth: step.depth,
      };
    } else if (p.dimension === 'shape_morph' && PRISM_SHAPE_MORPH_TYPES.includes(p.shape)) {
      const params = p.shapeParams || {};
      const maxBounces =
        p.shape === 'ricochet_chain'
          ? clampNumber(Math.floor(Number(params.maxBounces) || 2), 1, MAX_RICOCHET_BOUNCES)
          : 0;
      activeShapeMorph = {
        prismId: p.prismId,
        shape: p.shape,
        maxBounces,
        bounceRadiusM: Number(params.bounceRadiusM) || 6.5,
        angleDeg: Number(params.angleDeg) || 100,
        radiusM: Number(params.radiusM) || 3.5,
        lengthM: Number(params.lengthM) || 8.5,
        widthM: Number(params.widthM) || 1.8,
        maxTargets: clampNumber(Math.floor(Number(params.maxTargets) || 3), 1, 6),
        singleTargetMultiplier: clampNumber(
          Number(params.singleTargetMultiplier ?? 1.0),
          0.5,
          1.0
        ),
        weightsByTargetCount: params.weightsByTargetCount || {
          1: [1.0],
          2: [0.64, 0.36],
          3: [0.55, 0.27, 0.18],
        },
        lineFalloffWeights: params.lineFalloffWeights || [0.85, 0.58, 0.42],
        multiTargetWeights: params.multiTargetWeights || [0.72, 0.48, 0.42],
        perTargetMultiplier: clampNumber(Number(params.perTargetMultiplier ?? 0.72), 0.4, 1.0),
        energyConserved: true,
        depth: step.depth,
      };
    } else if (p.dimension === 'mechanic_link' && isNonEmptyString(p.mechanicId)) {
      activeMechanicLinks.push({
        prismId: p.prismId,
        mechanicId: p.mechanicId,
        params: p.mechanicParams ? { ...p.mechanicParams } : {},
        depth: step.depth,
        sublinkDepth: step.sublinkDepth,
      });
    }
  }

  const clampedModifiers = clampPrismModifiersToV19Caps(rawBonusTotals, {
    basePoiseDamage: baseSkill.basePoiseDamage || baseSkill.poiseDamage || 16,
  });

  const isBuiltinBasicAttack =
    baseSkill.id === 'basic_melee' ||
    baseSkill.id === 'melee_strike' ||
    baseSkill.id === 'basic_ranged' ||
    baseSkill.id === 'ranged_shot';
  const isRangedBasic = baseSkill.id === 'basic_ranged' || baseSkill.id === 'ranged_shot';

  const prismSuffix =
    linkChain.steps.length > 0
      ? `__prism_${linkChain.steps.map((s) => s.prismId.replace(/^prism_/, '')).join('_')}`
      : '';
  const compiledActionId = prismSuffix ? `${baseSkill.id}${prismSuffix}` : baseSkill.id;

  const baseWeapon = isRangedBasic ? actor?.rangedWeapon : actor?.meleeWeapon;
  const effectiveDamageType = activeElementShift
    ? activeElementShift.damageType
    : baseSkill.damageType || baseWeapon?.damageType || (isRangedBasic ? 'Piercing' : 'Slashing');

  const baseNameZh = baseSkill.nameZh || baseSkill.name || baseSkill.id;
  const compiledNameZh =
    activeElementShift && !baseNameZh.includes(activeElementShift.elementLabelZh)
      ? `${activeElementShift.elementLabelZh}${baseNameZh}`
      : baseNameZh;

  const compiledActionDef = {
    ...baseSkill,
    id: compiledActionId,
    baseSkillId: baseSkill.id,
    name: compiledNameZh,
    nameZh: baseSkill.nameZh || baseNameZh,
    actionCost: baseSkill.actionCost || baseSkill.costType || 'action',
    level: Number(baseSkill.level) || 0,
    damageType: effectiveDamageType,
    basePoiseDamage: clampedModifiers.poiseBreakTotal,
    poiseDamage: clampedModifiers.poiseBreakTotal,
    range:
      activeShapeMorph?.shape === 'piercing_line'
        ? Math.max(Number(baseSkill.range) || 2.2, activeShapeMorph.lengthM)
        : isBuiltinBasicAttack
          ? isRangedBasic
            ? Math.max(Number(baseWeapon?.range) || 18.0, 18.0)
            : Math.max(Number(baseWeapon?.range) || 2.2, 2.2)
          : typeof baseSkill.range === 'number'
            ? baseSkill.range
            : Number.parseFloat(String(baseSkill.range || '')) || 4.0,
  };

  if (isBuiltinBasicAttack && prismSuffix) {
    compiledActionDef.attackType = isRangedBasic ? 'ranged_spell' : 'melee_spell';
    compiledActionDef.damageDice = baseWeapon?.damageDice || '1d8';
    compiledActionDef.primaryAbility = baseWeapon?.ability || (isRangedBasic ? 'DEX' : 'STR');
  }

  if (compiledActionDef.attackType === 'auto_hit' && activeElementShift) {
    compiledActionDef.attackType = 'multi_ray';
    compiledActionDef.rayCount = Number(baseSkill.dartCount) || 3;
    compiledActionDef.rayDice = '1d4+1';
  }

  if (activeElementShift?.surfaceInteraction) {
    const si = activeElementShift.surfaceInteraction;
    if (
      si.spawnsSurface &&
      compiledActionDef.attackType !== 'ranged_spell' &&
      compiledActionDef.attackType !== 'melee_spell'
    ) {
      compiledActionDef.surfaceType = si.spawnsSurface;
    }
    if (si.purifiesMiasma) compiledActionDef.purifiesMiasma = true;
    if (si.electrifiesWater) compiledActionDef.electrifiesWater = true;
    if (si.shattersIce) compiledActionDef.shattersIce = true;
    if (si.piercesHalfCover) compiledActionDef.ignoresCoverAndElevation = true;
  }

  if (activeShapeMorph) {
    if (activeShapeMorph.shape === 'ring_pulse') {
      compiledActionDef.aoe = { shape: 'sphere', radius: activeShapeMorph.radiusM };
      if (compiledActionDef.attackType === 'heal') {
        compiledActionDef.tacticalMechanics = {
          ...(compiledActionDef.tacticalMechanics || {}),
          partyMassHeal: true,
        };
      }
    } else if (activeShapeMorph.shape === 'ricochet_chain') {
      delete compiledActionDef.aoe;
    }
  }

  return deepFreeze({
    ok: true,
    errors: [],
    baseSkillId: baseSkill.id,
    compiledActionId,
    compiledSkill: compiledActionDef,
    elementShift: activeElementShift,
    shapeMorph: activeShapeMorph,
    mechanicLinks: activeMechanicLinks,
    clampedModifiers,
    linkChain: {
      appliedPrismIds: linkChain.steps.map((s) => s.prismId),
      maxDepthReached: linkChain.maxDepthReached,
      depthClamped: linkChain.depthClamped,
      cyclePrevented: linkChain.cyclePrevented,
      recursionHalted: linkChain.recursionHalted,
    },
  });
}

// ============================================================================
// 7. GEOMETRIC SHAPE-MORPH TARGET RESOLVERS & MECHANIC-LINK EXECUTOR
// ============================================================================

function collectRicochetBounceTargets(engine, actor, primaryTarget, bounceRadiusM, maxBounces) {
  if (!primaryTarget || maxBounces <= 0) return [];
  const visitedIds = new Set([actor.id, primaryTarget.id]);
  const bounces = [];
  let origin = primaryTarget.position;

  for (let b = 0; b < Math.min(maxBounces, MAX_RICOCHET_BOUNCES); b += 1) {
    const candidates = Array.from(engine.combatants.values())
      .filter(
        (u) =>
          u &&
          u.hp > 0 &&
          !visitedIds.has(u.id) &&
          u.faction !== actor.faction &&
          !shouldProtectFriendlyEntityFromHarm(u, actor) &&
          distance2D(origin, u.position) <= bounceRadiusM + 0.5
      )
      .sort(
        (a, c) =>
          distance2D(origin, a.position) - distance2D(origin, c.position) ||
          String(a.id).localeCompare(String(c.id))
      );

    if (candidates.length === 0) break;
    const chosen = candidates[0];
    visitedIds.add(chosen.id);
    bounces.push(chosen);
    origin = chosen.position;
  }

  return bounces;
}

function collectCleaveArcSecondaryTargets(engine, actor, primaryTarget, point, shapeMorph) {
  const aim = primaryTarget?.position || point || actor.position;
  const dirX = (Number(aim.x) || 0) - (Number(actor.position?.x) || 0);
  const dirZ = (Number(aim.z) || 0) - (Number(actor.position?.z) || 0);
  const dirLen = Math.hypot(dirX, dirZ);
  const fwdX = dirLen > 1e-4 ? dirX / dirLen : 0;
  const fwdZ = dirLen > 1e-4 ? dirZ / dirLen : 1;
  const halfCos = Math.cos(((shapeMorph.angleDeg * 0.5) * Math.PI) / 180);

  return Array.from(engine.combatants.values())
    .filter((u) => {
      if (!u || u.hp <= 0 || u.id === actor.id || u.id === primaryTarget?.id) return false;
      if (u.faction === actor.faction || shouldProtectFriendlyEntityFromHarm(u, actor)) return false;
      const vx = (Number(u.position?.x) || 0) - (Number(actor.position?.x) || 0);
      const vz = (Number(u.position?.z) || 0) - (Number(actor.position?.z) || 0);
      const dist = Math.hypot(vx, vz);
      if (dist > shapeMorph.radiusM + 0.65) return false;
      if (dist < 0.05) return true;
      const dot = (vx / dist) * fwdX + (vz / dist) * fwdZ;
      return dot >= halfCos - 0.05;
    })
    .sort(
      (a, b) =>
        distance2D(actor.position, a.position) - distance2D(actor.position, b.position) ||
        String(a.id).localeCompare(String(b.id))
    )
    .slice(0, Math.max(0, shapeMorph.maxTargets - 1));
}

function collectPiercingLineSecondaryTargets(engine, actor, primaryTarget, point, shapeMorph) {
  const aim = primaryTarget?.position || point || actor.position;
  const ox = Number(actor.position?.x) || 0;
  const oz = Number(actor.position?.z) || 0;
  const dx = (Number(aim.x) || 0) - ox;
  const dz = (Number(aim.z) || 0) - oz;
  const dLen = Math.hypot(dx, dz);
  const ux = dLen > 1e-4 ? dx / dLen : 0;
  const uz = dLen > 1e-4 ? dz / dLen : 1;
  const halfWidth = shapeMorph.widthM * 0.5 + 0.55;

  return Array.from(engine.combatants.values())
    .filter((u) => {
      if (!u || u.hp <= 0 || u.id === actor.id || u.id === primaryTarget?.id) return false;
      if (u.faction === actor.faction || shouldProtectFriendlyEntityFromHarm(u, actor)) return false;
      const rx = (Number(u.position?.x) || 0) - ox;
      const rz = (Number(u.position?.z) || 0) - oz;
      const proj = rx * ux + rz * uz;
      if (proj < -0.2 || proj > shapeMorph.lengthM + 0.5) return false;
      const perp = Math.abs(rx * -uz + rz * ux);
      return perp <= halfWidth;
    })
    .sort((a, b) => {
      const pa = ((Number(a.position?.x) || 0) - ox) * ux + ((Number(a.position?.z) || 0) - oz) * uz;
      const pb = ((Number(b.position?.x) || 0) - ox) * ux + ((Number(b.position?.z) || 0) - oz) * uz;
      return pa - pb || String(a.id).localeCompare(String(b.id));
    })
    .slice(0, Math.max(0, shapeMorph.maxTargets - 1));
}

function applyUltimateSignatureSideEffects(engine, actor, compiledSkill) {
  if (!compiledSkill.isResonanceUltimate) return [];
  const notes = [];

  if (compiledSkill.selfTempHpGrant > 0 && actor.hp > 0) {
    const grant = Math.round(compiledSkill.selfTempHpGrant);
    actor.tempHp = Math.max(Number(actor.tempHp) || 0, grant);
    notes.push(`自身护盾+${grant}`);
  }

  if (compiledSkill.partyTempHpAmount > 0) {
    const rad = Number(compiledSkill.partyTempHpRadiusM) || 4.5;
    const amt = Math.round(compiledSkill.partyTempHpAmount);
    for (const ally of engine.combatants.values()) {
      if (ally && ally.hp > 0 && ally.faction === actor.faction && distance2D(actor.position, ally.position) <= rad) {
        ally.tempHp = Math.max(Number(ally.tempHp) || 0, amt);
      }
    }
    notes.push(`团队护盾+${amt}`);
  }

  if (compiledSkill.grantsSelfDisengage && actor.hp > 0) {
    actor.disengaged = true;
    addCondition(actor, 'prism_fluid_footwork', 1, actor.id);
    notes.push('灵巧脱离');
  }

  return notes;
}

function executeBoundedMechanicLinks({
  engine,
  actor,
  primaryTarget,
  impactPoint,
  compiled,
  origApplyDamage,
}) {
  const outcomes = [];
  const executedMechanicIds = new Set();

  for (const link of compiled.mechanicLinks) {
    if (
      link.depth > MAX_PRISM_LINK_DEPTH ||
      link.sublinkDepth > MAX_MECHANIC_SUBLINK_DEPTH ||
      executedMechanicIds.has(link.mechanicId)
    ) {
      continue;
    }
    executedMechanicIds.add(link.mechanicId);

    const params = link.params || {};
    const dmgType = compiled.compiledSkill.damageType || 'Force';

    if (link.mechanicId === 'parry_counter_pulse') {
      addCondition(actor, 'prism_parry_stance', 1, actor.id);
      let pulseDealt = 0;
      const counterTarget =
        primaryTarget && primaryTarget.hp > 0
          ? primaryTarget
          : Array.from(engine.combatants.values()).find(
              (u) =>
                u &&
                u.hp > 0 &&
                u.faction !== actor.faction &&
                !shouldProtectFriendlyEntityFromHarm(u, actor) &&
                distance2D(actor.position, u.position) <= (Number(params.counterRadiusM) || 2.6)
            );
      if (counterTarget) {
        const rawPulse = clampNumber(
          Number(params.counterPulseFlatDamage) || 3,
          1,
          V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus
        );
        pulseDealt = origApplyDamage.call(engine, counterTarget, rawPulse, dmgType, actor.id);
      }
      engine.log(
        `【棱晶联动】${actor.name} 触发卸力反震架势${pulseDealt > 0 ? `，回敬 ${pulseDealt} 点反震伤害` : ''}。`,
        'tactical'
      );
      outcomes.push({
        prismId: link.prismId,
        mechanicId: link.mechanicId,
        depth: link.depth,
        pulseDamage: pulseDealt,
        grantedCondition: 'prism_parry_stance',
      });
    } else if (link.mechanicId === 'poise_break_shield') {
      const prof = getProficiencyBonus(actor.level || 1);
      const shieldAmt = clampNumber(
        (Number(params.baseTempHpGrant) || 5) + Math.floor(prof * 0.5),
        1,
        Number(params.maxTempHpGrant) || 8
      );
      actor.tempHp = Math.max(Number(actor.tempHp) || 0, shieldAmt);
      if (params.allyShareRadiusM) {
        for (const ally of engine.combatants.values()) {
          if (
            ally &&
            ally.id !== actor.id &&
            ally.hp > 0 &&
            ally.faction === actor.faction &&
            distance2D(actor.position, ally.position) <= Number(params.allyShareRadiusM)
          ) {
            ally.tempHp = Math.max(Number(ally.tempHp) || 0, Math.max(2, shieldAmt - 2));
          }
        }
      }
      if (primaryTarget && primaryTarget.hp > 0 && typeof engine._applyPoiseImpact === 'function') {
        const bonusPoise = clampNumber(
          Number(params.bonusPoiseDamage) || 12,
          0,
          V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal
        );
        engine._applyPoiseImpact(actor, primaryTarget, {
          damageType: dmgType,
          basePoiseDamage: Math.min(20, bonusPoise),
        });
      }
      engine.log(`【棱晶联动】${actor.name} 借破势反馈凝成 ${shieldAmt} 点临时护盾。`, 'tactical');
      outcomes.push({
        prismId: link.prismId,
        mechanicId: link.mechanicId,
        depth: link.depth,
        tempHpGranted: shieldAmt,
      });
    } else if (link.mechanicId === 'elemental_mark_detonate') {
      const markCond = params.markConditionId || 'aether_prism_mark';
      let detonateDealt = 0;
      if (primaryTarget && primaryTarget.hp > 0) {
        const bonusRaw = clampNumber(
          Number(params.detonateBonusDamage) || 4,
          1,
          V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus
        );
        addCondition(primaryTarget, markCond, 2, actor.id);
        detonateDealt = origApplyDamage.call(engine, primaryTarget, bonusRaw, dmgType, actor.id);
      }
      engine.log(
        `【棱晶联动】${actor.name} 引爆星髓共鸣印记${detonateDealt > 0 ? `，追加 ${detonateDealt} 点伤害` : ''}。`,
        'tactical'
      );
      outcomes.push({
        prismId: link.prismId,
        mechanicId: link.mechanicId,
        depth: link.depth,
        detonateDamage: detonateDealt,
        markConditionId: markCond,
      });
    } else if (link.mechanicId === 'ember_healing_mist') {
      const mistRadius = Number(params.mistRadiusM) || 3.5;
      const center = impactPoint || actor.position;
      const allies = Array.from(engine.combatants.values())
        .filter(
          (u) =>
            u &&
            u.hp > 0 &&
            u.faction === actor.faction &&
            (distance2D(actor.position, u.position) <= mistRadius ||
              distance2D(center, u.position) <= mistRadius)
        )
        .sort((a, b) => a.hp / Math.max(1, a.maxHp) - b.hp / Math.max(1, b.maxHp));
      const recipient = allies[0] || actor;
      const spellAb = actor.spellcastingAbility || 'WIS';
      const mod = Math.max(0, getAbilityMod(actor.abilities?.[spellAb] ?? 12));
      const healRaw = clampNumber(
        (Number(params.healBase) || 5) + mod,
        1,
        Number(params.healMax) || 8
      );
      const healed =
        typeof engine._applyHeal === 'function' ? engine._applyHeal(recipient, healRaw) : 0;
      if (params.cleansesMinorCondition) {
        removeCondition(recipient, 'burning');
        removeCondition(recipient, 'poisoned');
      }
      if (params.grantsComfortTempHp) {
        recipient.tempHp = Math.max(
          Number(recipient.tempHp) || 0,
          Number(params.grantsComfortTempHp) || 4
        );
      }
      engine.log(
        `【棱晶联动】甘露薄雾抚平 ${recipient.name} 伤势（恢复 ${healed} 点生命）。`,
        'heal'
      );
      outcomes.push({
        prismId: link.prismId,
        mechanicId: link.mechanicId,
        depth: link.depth,
        recipientId: recipient.id,
        healed,
      });
    } else if (link.mechanicId === 'tactical_step_ward') {
      if (!hasCondition(actor, 'paralyzed') && !hasCondition(actor, 'prone')) {
        if (params.grantsDisengage) {
          actor.disengaged = true;
        }
        const extraMove = clampNumber(Number(params.bonusMoveMeters) || 1.5, 0, 3.0);
        actor.moveRemaining = Number(((Number(actor.moveRemaining) || 0) + extraMove).toFixed(2));
        actor.moveRemainingMeters = actor.moveRemaining;
        syncCombatantMovementBudget(actor);
      }
      if (params.tempHpWard) {
        actor.tempHp = Math.max(Number(actor.tempHp) || 0, Number(params.tempHpWard) || 5);
      }
      addCondition(actor, 'prism_zephyr_ward', 1, actor.id);
      engine.log(`【棱晶联动】${actor.name} 借风脉滑步脱离缠斗并构筑轻风护壁。`, 'tactical');
      outcomes.push({
        prismId: link.prismId,
        mechanicId: link.mechanicId,
        depth: link.depth,
        disengaged: Boolean(actor.disengaged),
      });
    }
  }

  return outcomes;
}

// ============================================================================
// 8. LOSSLESS COMBATSERVICE EXECUTION BRIDGE
// ============================================================================

const ENCOUNTER_ULTIMATE_CAST_MEMORY = new WeakMap();

function resolveCinematicPlaybackState(engine, ultimateSkill, options = {}) {
  if (!ultimateSkill?.isResonanceUltimate) return null;
  let seenSet = ENCOUNTER_ULTIMATE_CAST_MEMORY.get(engine);
  if (!seenSet) {
    seenSet = new Set();
    ENCOUNTER_ULTIMATE_CAST_MEMORY.set(engine, seenSet);
  }
  const roundTag = Number(engine?.round) || 1;
  if (roundTag <= 1 && Array.isArray(engine?.logs) && engine.logs.length === 0) {
    seenSet.clear();
  }
  const key = ultimateSkill.baseSkillId || ultimateSkill.id;
  const isFirstCast = !seenSet.has(key);
  seenSet.add(key);

  const cameraDisabled = Boolean(options?.disableCinematicCamera);
  return deepFreeze({
    ultimateId: key,
    isFirstCastInEncounter: isFirstCast,
    presentationMode: cameraDisabled
      ? 'camera_disabled_fast'
      : isFirstCast
        ? 'full_signature_cinematic'
        : 'auto_simplified_repeat',
    durationSec: cameraDisabled
      ? 0.35
      : isFirstCast
        ? ultimateSkill.cinematicProfile.durationSec
        : Number((ultimateSkill.cinematicProfile.durationSec * 0.5).toFixed(2)),
    decoupledFromRuleResolution: true,
  });
}

/**
 * Executes any base skill or Resonance Ultimate modified by 1-3 socketed Aether Prisms
 * directly through an authoritative `CombatService` instance without modifying `CombatService.js`.
 *
 * @param {object} combatService
 * @param {object} request
 */
export function executeCrystalModifiedSkill(combatService, request = {}) {
  if (!combatService || typeof combatService.resolveAction !== 'function') {
    throw new TypeError('executeCrystalModifiedSkill requires a valid CombatService instance');
  }

  const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : '';
  const actor = combatService.getCombatant(actorId);
  if (!actor) {
    return combatService.resolveAction({
      commandId: request.commandId || null,
      actorId,
      actionId: String(request.actionId || request.skillId || 'unknown_skill'),
    });
  }

  const baseRef = request.baseSkillDef || request.actionDef || request.skillId || request.actionId;
  const prismInput = request.prismLoadout || request.prisms || request.socketPrismIds || [];

  let compiled;
  try {
    compiled = compileModifiedSkill(baseRef, prismInput, {
      actor,
      equipmentSpec: request.equipmentSpec,
      worldAvailability: request.worldAvailability,
      worldSeed: request.worldSeed,
      chainContext: request.chainContext,
    });
  } catch (_err) {
    return combatService.resolveAction({
      commandId: request.commandId || null,
      actorId,
      actionId: String(request.actionId || request.skillId || ''),
    });
  }

  if (!compiled.ok) {
    return deepFreeze({
      ok: false,
      code: compiled.errors[0]?.code || 'INVALID_PRISM_LOADOUT',
      reason: sanitizeReason(compiled.errors[0]?.message || '棱晶嵌槽配置校验未通过。'),
      actorId,
      actionId: compiled.baseSkillId,
      errors: compiled.errors,
      budgetAfter: combatService.getBudgetSnapshot(actor),
      committedRevision: combatService.getRevision(),
      events: [],
    });
  }

  const engine = combatService._engine;
  const compiledSkill = compiled.compiledSkill;
  const primaryTarget = isNonEmptyString(request.targetId)
    ? combatService.getCombatant(request.targetId)
    : null;
  const impactPoint = request.targetPoint || primaryTarget?.position || actor.position;
  const logsBefore = Array.isArray(engine?.logs) ? engine.logs.length : 0;

  const bridgeTelemetry = {
    shapeTargetsHit: [],
    ricochetBounces: [],
    conservedRawEnergyBudget: null,
    allocatedEnergyShares: null,
    surfaceReactions: [],
    mechanicLinkOutcomes: [],
    ultimateNotes: [],
  };

  const protoExecuteAction = engine.executeAction;
  const protoApplyDamage = engine._applyDamage;
  const savedSpellAbility = actor.spellcastingAbility;
  const needsTempAbility = !savedSpellAbility && isNonEmptyString(compiledSkill.primaryAbility);

  try {
    if (needsTempAbility) {
      actor.spellcastingAbility = compiledSkill.primaryAbility;
    }

    engine.executeAction = function bridgedExecuteAction(execParams) {
      const shape = compiled.shapeMorph;
      let bounceTargets = [];
      let secondaryShapeTargets = [];

      if (shape?.shape === 'ricochet_chain' && primaryTarget) {
        bounceTargets = collectRicochetBounceTargets(
          engine,
          actor,
          primaryTarget,
          shape.bounceRadiusM,
          shape.maxBounces
        );
      } else if (shape?.shape === 'cleave_arc') {
        secondaryShapeTargets = collectCleaveArcSecondaryTargets(
          engine,
          actor,
          primaryTarget,
          impactPoint,
          shape
        );
      } else if (shape?.shape === 'piercing_line') {
        secondaryShapeTargets = collectPiercingLineSecondaryTargets(
          engine,
          actor,
          primaryTarget,
          impactPoint,
          shape
        );
      }

      let primaryImpactIntercepted = false;

      if (
        shape &&
        (shape.shape === 'ricochet_chain' ||
          shape.shape === 'cleave_arc' ||
          shape.shape === 'piercing_line' ||
          shape.shape === 'ring_pulse')
      ) {
        engine._applyDamage = function bridgedApplyDamage(target, rawAmount, damageType, sourceId) {
          const effectiveType = compiled.elementShift ? compiled.elementShift.damageType : damageType;

          if (
            shape.shape === 'ricochet_chain' &&
            !primaryImpactIntercepted &&
            primaryTarget &&
            target?.id === primaryTarget.id &&
            sourceId === actor.id
          ) {
            primaryImpactIntercepted = true;
            const totalHits = 1 + bounceTargets.length;
            const weights =
              shape.weightsByTargetCount[totalHits] ||
              (totalHits === 1 ? [1.0] : totalHits === 2 ? [0.64, 0.36] : [0.55, 0.27, 0.18]);
            const rawBudget = Math.max(
              0,
              Math.round((Number(rawAmount) || 0) + compiled.clampedModifiers.damageBonus)
            );
            const shares = partitionConservedEnergy(rawBudget, weights);
            bridgeTelemetry.conservedRawEnergyBudget = rawBudget;
            bridgeTelemetry.allocatedEnergyShares = [...shares];

            const primaryDealt = protoApplyDamage.call(
              engine,
              primaryTarget,
              shares[0] ?? rawBudget,
              effectiveType,
              actor.id
            );
            bridgeTelemetry.shapeTargetsHit.push(primaryTarget.id);

            for (let i = 0; i < bounceTargets.length; i += 1) {
              const bTarget = bounceTargets[i];
              const bRaw = shares[i + 1] ?? 0;
              const bDealt =
                bRaw > 0 ? protoApplyDamage.call(engine, bTarget, bRaw, effectiveType, actor.id) : 0;
              bridgeTelemetry.shapeTargetsHit.push(bTarget.id);
              bridgeTelemetry.ricochetBounces.push({
                bounceIndex: i + 1,
                targetId: bTarget.id,
                rawShare: bRaw,
                appliedDamage: bDealt,
              });
            }
            if (bounceTargets.length > 0) {
              engine.log(
                `【棱晶折跃】《${compiledSkill.name}》在敌群间完成 ${bounceTargets.length} 次能量守恒弹射！`,
                'tactical'
              );
            }
            return primaryDealt;
          }

          if (
            (shape.shape === 'cleave_arc' || shape.shape === 'piercing_line') &&
            !compiledSkill.aoe &&
            !primaryImpactIntercepted &&
            primaryTarget &&
            target?.id === primaryTarget.id &&
            sourceId === actor.id
          ) {
            primaryImpactIntercepted = true;
            const baseRaw = Math.max(
              0,
              Math.round((Number(rawAmount) || 0) + compiled.clampedModifiers.damageBonus)
            );
            const weights =
              shape.shape === 'piercing_line' ? shape.lineFalloffWeights : shape.multiTargetWeights;
            const primaryMult =
              secondaryShapeTargets.length === 0
                ? shape.singleTargetMultiplier
                : Math.min(shape.singleTargetMultiplier, weights[0] ?? 0.8);
            const primaryScaled = Math.max(1, Math.floor(baseRaw * primaryMult));
            const primaryDealt = protoApplyDamage.call(
              engine,
              primaryTarget,
              primaryScaled,
              effectiveType,
              actor.id
            );
            bridgeTelemetry.shapeTargetsHit.push(primaryTarget.id);

            for (let i = 0; i < secondaryShapeTargets.length; i += 1) {
              const secTarget = secondaryShapeTargets[i];
              const secWeight = weights[i + 1] ?? 0.42;
              const secRaw = Math.max(1, Math.floor(baseRaw * secWeight));
              protoApplyDamage.call(engine, secTarget, secRaw, effectiveType, actor.id);
              bridgeTelemetry.shapeTargetsHit.push(secTarget.id);
            }
            return primaryDealt;
          }

          if (shape.shape === 'ring_pulse' && sourceId === actor.id) {
            const baseRaw = Math.max(
              0,
              Math.round((Number(rawAmount) || 0) + compiled.clampedModifiers.damageBonus)
            );
            const scaled = Math.max(1, Math.floor(baseRaw * shape.perTargetMultiplier));
            if (target?.id && !bridgeTelemetry.shapeTargetsHit.includes(target.id)) {
              bridgeTelemetry.shapeTargetsHit.push(target.id);
            }
            return protoApplyDamage.call(engine, target, scaled, effectiveType, actor.id);
          }

          return protoApplyDamage.call(engine, target, rawAmount, effectiveType, sourceId);
        };
      } else if (compiled.elementShift || compiled.clampedModifiers.damageBonus > 0) {
        engine._applyDamage = function shiftedApplyDamage(target, rawAmount, damageType, sourceId) {
          const effectiveType =
            sourceId === actor.id && compiled.elementShift
              ? compiled.elementShift.damageType
              : damageType;
          const boosted =
            sourceId === actor.id
              ? Math.max(0, Math.round((Number(rawAmount) || 0) + compiled.clampedModifiers.damageBonus))
              : rawAmount;
          return protoApplyDamage.call(engine, target, boosted, effectiveType, sourceId);
        };
      }

      const rawOutcome = protoExecuteAction.call(engine, execParams);
      if (!rawOutcome || rawOutcome.ok === false) {
        return rawOutcome;
      }

      engine._applyDamage = protoApplyDamage;

      if (compiled.elementShift?.surfaceInteraction) {
        const si = compiled.elementShift.surfaceInteraction;
        const surfCenter = primaryTarget?.position || impactPoint || actor.position;
        if (si.spawnsSurface && typeof engine.addSurface === 'function') {
          engine.addSurface({
            type: si.spawnsSurface,
            x: Number(surfCenter.x) || 0,
            y: Number(surfCenter.y) || 0,
            z: Number(surfCenter.z) || 0,
            radius: Number(si.radiusM) || 2.2,
            turnsRemaining: 3,
            ownerId: actor.id,
          });
        }
        if (si.reactionType && typeof engine._handleSurfaceElementalReactions === 'function') {
          const reactions = engine._handleSurfaceElementalReactions(
            surfCenter,
            si.reactionType,
            actor.id,
            Number(si.radiusM) || 2.4
          );
          if (Array.isArray(reactions) && reactions.length > 0) {
            bridgeTelemetry.surfaceReactions.push(...reactions);
          }
        }
      }

      bridgeTelemetry.ultimateNotes = applyUltimateSignatureSideEffects(
        engine,
        actor,
        compiledSkill
      );

      if (compiled.mechanicLinks.length > 0) {
        bridgeTelemetry.mechanicLinkOutcomes = executeBoundedMechanicLinks({
          engine,
          actor,
          primaryTarget,
          impactPoint,
          compiled,
          origApplyDamage: protoApplyDamage,
        });
      }

      return rawOutcome;
    };

    const combatResult = combatService.resolveAction({
      commandId: request.commandId || null,
      actorId,
      actionId: compiled.compiledActionId,
      targetId: request.targetId || null,
      targetPoint: request.targetPoint || null,
      upcastSlotLevel: request.upcastSlotLevel ?? null,
      useScroll: Boolean(request.useScroll),
      autoApproach: Boolean(request.autoApproach),
      enforceTurnOrder: request.enforceTurnOrder,
      hasLineOfSightFn: request.hasLineOfSightFn,
      actionDef: compiledSkill,
    });

    if (!combatResult.ok) {
      return combatResult;
    }

    let resonanceGain = null;
    if (!compiledSkill.isResonanceUltimate && request.autoAccumulateResonance !== false) {
      if (bridgeTelemetry.surfaceReactions.length > 0) {
        resonanceGain = recordTacticalResonanceEvent(actor, 'surface_combo', {
          inCombat: true,
          isCrit: Boolean(combatResult.critical),
        });
      } else if (combatResult.totalHealing > 0) {
        resonanceGain = recordTacticalResonanceEvent(actor, 'ally_shield_or_heal', {
          inCombat: true,
        });
      } else if (combatResult.totalDamage > 0) {
        resonanceGain = recordTacticalResonanceEvent(
          actor,
          combatResult.critical ? 'weakness_hit' : 'tactical_strike',
          { inCombat: true, isCrit: Boolean(combatResult.critical) }
        );
      }
    }

    const cinematicPlayback = resolveCinematicPlaybackState(engine, compiledSkill, request);
    const logsAfter = Array.isArray(engine?.logs) ? engine.logs.slice(logsBefore) : [];

    return deepFreeze({
      ...combatResult,
      crystalBridge: {
        baseSkillId: compiled.baseSkillId,
        compiledActionId: compiled.compiledActionId,
        appliedPrismIds: compiled.linkChain.appliedPrismIds,
        elementShift: compiled.elementShift,
        shapeMorph: compiled.shapeMorph,
        mechanicLinks: compiled.mechanicLinks,
        clampedModifiers: compiled.clampedModifiers,
        linkDepthReached: compiled.linkChain.maxDepthReached,
        depthClamped: compiled.linkChain.depthClamped,
        cyclePrevented: compiled.linkChain.cyclePrevented,
        recursionHalted: compiled.linkChain.recursionHalted,
        shapeTargetsHit: bridgeTelemetry.shapeTargetsHit,
        ricochetBounces: bridgeTelemetry.ricochetBounces,
        conservedRawEnergyBudget: bridgeTelemetry.conservedRawEnergyBudget,
        allocatedEnergyShares: bridgeTelemetry.allocatedEnergyShares,
        surfaceReactions: bridgeTelemetry.surfaceReactions,
        mechanicLinkOutcomes: bridgeTelemetry.mechanicLinkOutcomes,
        ultimateNotes: bridgeTelemetry.ultimateNotes,
        resonanceGain,
        resonanceGaugeAfter: getResonanceGauge(actor),
        cinematicPlayback,
        combatLogsAdded: logsAfter.map((entry) => String(entry?.text || '')),
      },
    });
  } finally {
    delete engine.executeAction;
    delete engine._applyDamage;
    if (engine.executeAction !== protoExecuteAction) {
      engine.executeAction = protoExecuteAction;
    }
    if (engine._applyDamage !== protoApplyDamage) {
      engine._applyDamage = protoApplyDamage;
    }
    if (needsTempAbility) {
      actor.spellcastingAbility = savedSpellAbility;
    }
  }
}

/**
 * Executes the actor's (or specified class's) 22-Class Resonance Ultimate through `CombatService`,
 * optionally modified by 1-3 socketed Aether Prisms.
 *
 * @param {object} combatService
 * @param {object} request
 */
export function executeClassUltimate(combatService, request = {}) {
  if (!combatService || typeof combatService.resolveAction !== 'function') {
    throw new TypeError('executeClassUltimate requires a valid CombatService instance');
  }

  const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : '';
  const actor = combatService.getCombatant(actorId);
  const rawClassOrUlt =
    request.ultimateId ||
    request.classId ||
    actor?.classId ||
    resolveTopClassFromLevels(actor?.classLevels);
  const ultimateSkill = getClassUltimateSkill(rawClassOrUlt);

  if (!ultimateSkill) {
    return deepFreeze({
      ok: false,
      code: 'UNKNOWN_ACTION',
      reason: `未找到对应的职业共鸣终极技：${String(rawClassOrUlt || '未知职业')}。`,
      actorId,
      actionId: String(rawClassOrUlt || ''),
      budgetAfter: combatService.getBudgetSnapshot(actor || actorId),
      committedRevision: combatService.getRevision(),
      events: [],
    });
  }

  return executeCrystalModifiedSkill(combatService, {
    ...request,
    actorId,
    baseSkillDef: ultimateSkill,
    autoAccumulateResonance: false,
  });
}

function resolveTopClassFromLevels(classLevels) {
  if (!isPlainObject(classLevels)) return null;
  const entries = Object.entries(classLevels).sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0));
  return entries.length > 0 ? entries[0][0] : null;
}

function sanitizeReason(text) {
  const str = isNonEmptyString(text) ? text.trim() : '棱晶技能裁决未通过。';
  const check = validateTextHygiene(str, 'combat.prism.reason');
  if (check.ok) return str;
  return str.replace(/\s*\u00b7\s*/g, '、');
}

// ============================================================================
// 9. STATEFUL DOMAIN SERVICE WRAPPER (CrystalSkillModificationService)
// ============================================================================

export class CrystalSkillModificationService {
  /**
   * @param {object} [options]
   * @param {object} [options.combatService]
   * @param {string | number} [options.worldSeed]
   * @param {string} [options.worldId]
   * @param {string} [options.worldMode='free_random']
   */
  constructor(options = {}) {
    this._combatService = options.combatService || null;
    this._worldSeed = options.worldSeed ?? null;
    this._worldPrismPool =
      options.worldSeed !== undefined && options.worldSeed !== null
        ? resolveAvailablePrismsForWorld({
            worldSeed: options.worldSeed,
            worldId: options.worldId,
            worldMode: options.worldMode || 'free_random',
          })
        : null;
    this._actorSocketLoadouts = new Map();
  }

  attachCombatService(combatService) {
    this._combatService = combatService;
    return this;
  }

  setWorldSeed(worldSeed, meta = {}) {
    this._worldSeed = worldSeed;
    this._worldPrismPool = resolveAvailablePrismsForWorld({
      worldSeed,
      worldId: meta.worldId,
      worldMode: meta.worldMode || 'free_random',
    });
    return this._worldPrismPool;
  }

  getWorldPrismPool() {
    return this._worldPrismPool;
  }

  isPrismAvailable(prismId) {
    if (!this._worldPrismPool) return Boolean(AETHER_PRISMS_BY_ID[prismId]);
    return isPrismAvailableInWorld(this._worldPrismPool, prismId);
  }

  equipActorPrismSockets(actorId, equipmentSpec, socketPrismIds) {
    if (!isNonEmptyString(actorId)) {
      throw new TypeError('equipActorPrismSockets requires a non-empty actorId');
    }
    const loadout = configureEquipmentPrismSockets(equipmentSpec, socketPrismIds, {
      worldAvailability: this._worldPrismPool?.availability || null,
    });
    if (loadout.ok) {
      this._actorSocketLoadouts.set(actorId.trim(), loadout);
    }
    return loadout;
  }

  getActorPrismLoadout(actorId) {
    return this._actorSocketLoadouts.get(String(actorId || '').trim()) || null;
  }

  compileSkill(baseSkillOrId, prismLoadoutOrIds = null, options = {}) {
    const actorId = options?.actor?.id || options?.actorId || null;
    const effectiveLoadout =
      prismLoadoutOrIds !== null
        ? prismLoadoutOrIds
        : (actorId && this.getActorPrismLoadout(actorId)) || [];
    return compileModifiedSkill(baseSkillOrId, effectiveLoadout, {
      ...options,
      worldAvailability: options.worldAvailability || this._worldPrismPool?.availability || null,
    });
  }

  recordResonanceEvent(actorOrId, eventType, context = {}) {
    const actor =
      typeof actorOrId === 'string' && this._combatService
        ? this._combatService.getCombatant(actorOrId)
        : actorOrId;
    return recordTacticalResonanceEvent(actor, eventType, context);
  }

  getResonanceGauge(actorOrId) {
    const actor =
      typeof actorOrId === 'string' && this._combatService
        ? this._combatService.getCombatant(actorOrId)
        : actorOrId;
    return getResonanceGauge(actor);
  }

  executeModifiedSkill(request = {}) {
    const cs = request.combatService || this._combatService;
    const actorLoadout =
      request.prismLoadout ||
      request.prisms ||
      request.socketPrismIds ||
      this.getActorPrismLoadout(request.actorId) ||
      [];
    return executeCrystalModifiedSkill(cs, {
      ...request,
      prismLoadout: actorLoadout,
      worldAvailability: request.worldAvailability || this._worldPrismPool?.availability || null,
    });
  }

  executeUltimate(request = {}) {
    const cs = request.combatService || this._combatService;
    const actorLoadout =
      request.prismLoadout ||
      request.prisms ||
      request.socketPrismIds ||
      this.getActorPrismLoadout(request.actorId) ||
      [];
    return executeClassUltimate(cs, {
      ...request,
      prismLoadout: actorLoadout,
      worldAvailability: request.worldAvailability || this._worldPrismPool?.availability || null,
    });
  }

  dispose() {
    this._actorSocketLoadouts.clear();
    this._combatService = null;
  }
}

export function createCrystalSkillModificationService(options = {}) {
  return new CrystalSkillModificationService(options);
}

export default CrystalSkillModificationService;
