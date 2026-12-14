/**
 * 《烬冠之门》(Chronicles of the Cinder Crown)
 * Wave-3 Expansion: D&D 5e 12 Canonical Classes, 24 Tactical Subclasses, Signature Actions & Feats (Lv.1-6)
 *
 * Pure ES Module — Zero external dependencies, STRICTLY ZERO Unicode emojis anywhere.
 * Uses only canonical vector SVG icon keys and registers all classes & actions into GLOBAL_CONTENT_REGISTRY.
 */

import {
  ClassAndSubclassBase,
  GLOBAL_CONTENT_REGISTRY
} from '../../registry/PolymorphicBaseClasses.js';
import {
  resolveTerm
} from '../../i18n/index.js';

import {
  ABILITIES,
  RACES,
  BACKGROUNDS,
  UNIVERSAL_ACTION_IDS,
  SPELLS_AND_ACTIONS,
  FULL_CASTER_SLOTS,
  HALF_CASTER_SLOTS,
  WARLOCK_PACT_SLOTS,
  BG3CombatEngine,
  DiceRoller,
  createCharacter,
  getAbilityMod,
  getProficiencyBonus,
  getEffectiveAC,
  getSavingThrowBonus,
  getSpellSaveDC,
  getSpellAttackBonus,
  addCondition,
  removeCondition,
  hasCondition
} from '../DnD5eCombatAndSpells.js';

import { DND5E_FEATS } from '../ProgressionLootAndMerchants.js';
import { EXPANDED_PHB_SPELLS } from './ExpandedGrimoireSpells.js';

// ============================================================================
// 0. STRICT VECTOR SVG ICON WHITELIST (ZERO UNICODE EMOJIS)
// ============================================================================

export const ALLOWED_VECTOR_ICONS = Object.freeze({
  SWORD: 'icon_sword',
  SHIELD: 'icon_shield',
  BOW: 'icon_bow',
  FIREBALL: 'icon_fireball',
  FROST: 'icon_frost',
  LIGHTNING: 'icon_lightning',
  ELDRITCH: 'icon_eldritch',
  HEAL: 'icon_heal',
  CROWN: 'icon_crown',
  HIDE: 'icon_hide',
  SCROLL: 'icon_scroll',
  D20: 'icon_d20',
  ANVIL: 'icon_anvil'
});

/**
 * Third-Caster Spell Slots (Lv.1-6) for Fighter: Eldritch Knight
 */
export const THIRD_CASTER_SLOTS = Object.freeze({
  1: { 1: 0, 2: 0, 3: 0 },
  2: { 1: 0, 2: 0, 3: 0 },
  3: { 1: 2, 2: 0, 3: 0 },
  4: { 1: 3, 2: 0, 3: 0 },
  5: { 1: 3, 2: 0, 3: 0 },
  6: { 1: 3, 2: 0, 3: 0 }
});

// ============================================================================
// 1. DRUID 3D WILD SHAPE MORPH & INDEPENDENT BEAST HP POOL SYSTEM
// ============================================================================

export const WILD_SHAPE_BEAST_FORMS = Object.freeze({
  direwolf: {
    id: 'direwolf',
    name: '荒野形态：霜牙恐狼',
    enName: 'Wild Shape: Dire Wolf',
    creatureSculptId: 'direwolf',
    rigCategory: 'quadruped',
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    baseBeastHp: 20,
    hpPerDruidLevel: 3,
    ac: 14,
    moveSpeed: 12.0,
    physicalAbilities: { STR: 17, DEX: 15, CON: 15 },
    meleeWeapon: {
      name: '恐狼裂喉利齿',
      damageDice: '2d6',
      ability: 'STR',
      damageType: 'Piercing',
      range: 2.0,
      inflictsProneSaveDC: 13
    },
    grantedActions: ['owlbear_crushing_flight', 'wild_shape_dismiss'],
    packTactics: true,
    voxelMorph3D: {
      formId: 'direwolf',
      rigCategory: 'quadruped',
      heightScale: 0.92,
      widthScale: 1.35,
      lengthScale: 1.55,
      furPrimaryHex: 0x4b5563,
      furUnderbellyHex: 0x9ca3af,
      eyeGlowHex: 0xf59e0b,
      fangHex: 0xf3f4f6
    },
    description:
      '化身为灰脊巨型恐狼：移速跃升至 12.0m，获得独立兽形态生命条、集群战术（盟友邻近目标时近战攻击自动获优势）与扑咬击倒。'
  },
  owlbear: {
    id: 'owlbear',
    name: '荒野形态：铁羽枭熊',
    enName: 'Wild Shape: Owlbear',
    creatureSculptId: 'owlbear',
    rigCategory: 'colossus',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    baseBeastHp: 32,
    hpPerDruidLevel: 4,
    ac: 15,
    moveSpeed: 10.5,
    physicalAbilities: { STR: 20, DEX: 12, CON: 17 },
    meleeWeapon: {
      name: '枭熊碎甲巨爪',
      damageDice: '2d8',
      ability: 'STR',
      damageType: 'Slashing',
      range: 2.2
    },
    grantedActions: ['owlbear_crushing_flight', 'wild_shape_dismiss'],
    packTactics: false,
    crushingLeapUnlock: true,
    voxelMorph3D: {
      formId: 'owlbear',
      rigCategory: 'quadruped',
      heightScale: 1.48,
      widthScale: 1.62,
      lengthScale: 1.5,
      furPrimaryHex: 0x5c4033,
      featherCrestHex: 0xd6d3d1,
      beakHex: 0xd97706,
      eyeGlowHex: 0xfbbf24
    },
    description:
      '实时变形为重装铁羽枭熊：力量跃升至 20，获得高额独立野兽生命条、2d8+5 碎甲巨爪及《枭熊扑击震地》范围跳砸击倒战技！'
  }
});

/**
 * Applies real-time 3D Wild Shape model morph + independent Beast HP bar to a Druid unit.
 */
export function applyWildShape3DMorph(unit, formId = 'owlbear', { materials = null } = {}) {
  const form = WILD_SHAPE_BEAST_FORMS[formId] || WILD_SHAPE_BEAST_FORMS.direwolf;
  if (!unit) return { ok: false, reason: '无效的角色实体。' };

  if (unit.wildShapeState?.active) {
    revertWildShape3DMorph(unit, '切换荒野形态');
  }

  const lv = Math.max(1, Number(unit.level) || 1);
  const beastMaxHp = form.baseBeastHp + lv * form.hpPerDruidLevel;

  unit._preWildShapeSnapshot = {
    STR: unit.abilities.STR,
    DEX: unit.abilities.DEX,
    CON: unit.abilities.CON,
    baseAC: unit.baseAC,
    baseMoveSpeed: unit.baseMoveSpeed,
    meleeWeapon: { ...unit.meleeWeapon },
    voxelMorph: unit.voxelMorph ? { ...unit.voxelMorph } : null,
    addedActions: []
  };

  unit.abilities.STR = Math.max(unit.abilities.STR, form.physicalAbilities.STR);
  unit.abilities.DEX = form.physicalAbilities.DEX;
  unit.abilities.CON = Math.max(unit.abilities.CON, form.physicalAbilities.CON);
  unit.baseAC = form.ac;
  unit.baseMoveSpeed = form.moveSpeed;
  unit.moveRemaining = Math.max(unit.moveRemaining || 0, form.moveSpeed);
  unit.meleeWeapon = { ...form.meleeWeapon };

  // Magical beast strikes at Lv.6 Circle of the Moon
  if (unit.subclassId === 'circle_of_the_moon' && lv >= 6) {
    unit.meleeWeapon.isMagical = true;
  }

  for (const actId of form.grantedActions) {
    if (!unit.knownActions.includes(actId)) {
      unit.knownActions.push(actId);
      unit._preWildShapeSnapshot.addedActions.push(actId);
    }
  }

  unit.wildShapeState = {
    active: true,
    formId: form.id,
    formName: form.name,
    creatureSculptId: form.creatureSculptId,
    beastHp: beastMaxHp,
    beastMaxHp,
    packTactics: Boolean(form.packTactics),
    voxelMorph3D: { ...form.voxelMorph3D }
  };

  unit.wildShapeForm = form.id;
  unit.voxelMorph = {
    ...(unit.voxelMorph || {}),
    ...form.voxelMorph3D,
    activeWildShape: form.id
  };

  // Real-time 3D Three.js Object3D morph hook if live 3D actor rig is bound
  const rig3D = unit.mesh3D || unit.threeGroup || unit.actorRig3D || null;
  if (rig3D) {
    if (!rig3D.userData) rig3D.userData = {};
    if (!rig3D.userData._savedHumanoidScale && rig3D.scale?.clone) {
      rig3D.userData._savedHumanoidScale = rig3D.scale.clone();
    }
    if (rig3D.scale?.set) {
      rig3D.scale.set(
        form.voxelMorph3D.widthScale,
        form.voxelMorph3D.heightScale,
        form.voxelMorph3D.lengthScale || form.voxelMorph3D.widthScale
      );
    }
    rig3D.userData.wildShapeForm = form.id;
    const sculptEntry = GLOBAL_CONTENT_REGISTRY.creatureSculpts.get(form.creatureSculptId);
    if (sculptEntry && typeof sculptEntry.buildThreeRig === 'function' && typeof rig3D.add === 'function') {
      const beastMesh = sculptEntry.buildThreeRig(materials, 0);
      if (beastMesh) {
        beastMesh.name = 'wild_shape_3d_rig';
        if (Array.isArray(rig3D.children)) {
          for (const ch of rig3D.children) {
            ch.visible = false;
          }
        }
        rig3D.add(beastMesh);
        rig3D.userData._wildShapeMesh = beastMesh;
      }
    }
  }

  if (typeof unit.onWildShape3DMorph === 'function') {
    unit.onWildShape3DMorph({ unit, form, active: true });
  }

  return {
    ok: true,
    formId: form.id,
    formName: form.name,
    beastHp: beastMaxHp,
    beastMaxHp,
    ac: unit.baseAC,
    moveSpeed: unit.baseMoveSpeed,
    voxelMorph3D: { ...form.voxelMorph3D }
  };
}

/**
 * Reverts Druid from 3D Wild Shape beast form back to humanoid rig and restores stats.
 */
export function revertWildShape3DMorph(unit, reason = '荒野形态解除') {
  if (!unit || !unit.wildShapeState?.active) {
    return { ok: false, reverted: false };
  }

  const prevFormName = unit.wildShapeState.formName;
  const snap = unit._preWildShapeSnapshot;
  if (snap) {
    unit.abilities.STR = snap.STR;
    unit.abilities.DEX = snap.DEX;
    unit.abilities.CON = snap.CON;
    unit.baseAC = snap.baseAC;
    unit.baseMoveSpeed = snap.baseMoveSpeed;
    unit.meleeWeapon = { ...snap.meleeWeapon };
    if (snap.voxelMorph) {
      unit.voxelMorph = { ...snap.voxelMorph };
    }
    if (Array.isArray(snap.addedActions) && Array.isArray(unit.knownActions)) {
      unit.knownActions = unit.knownActions.filter((id) => !snap.addedActions.includes(id));
    }
  }

  unit._preWildShapeSnapshot = null;
  unit.wildShapeState = {
    active: false,
    formId: null,
    formName: null,
    beastHp: 0,
    beastMaxHp: 0
  };
  unit.wildShapeForm = null;

  const rig3D = unit.mesh3D || unit.threeGroup || unit.actorRig3D || null;
  if (rig3D) {
    if (rig3D.userData?._wildShapeMesh && typeof rig3D.remove === 'function') {
      rig3D.remove(rig3D.userData._wildShapeMesh);
      rig3D.userData._wildShapeMesh = null;
    }
    if (Array.isArray(rig3D.children)) {
      for (const ch of rig3D.children) {
        ch.visible = true;
      }
    }
    if (rig3D.userData?._savedHumanoidScale && rig3D.scale?.copy) {
      rig3D.scale.copy(rig3D.userData._savedHumanoidScale);
    } else if (rig3D.scale?.set) {
      rig3D.scale.set(1, 1, 1);
    }
    if (rig3D.userData) rig3D.userData.wildShapeForm = null;
  }

  if (typeof unit.onWildShape3DMorph === 'function') {
    unit.onWildShape3DMorph({ unit, form: null, active: false, reason });
  }

  return { ok: true, reverted: true, prevFormName, reason };
}

// ============================================================================
// 2. CLASS_SIGNATURE_ACTIONS (34 Authentic D&D 5e / BG3 Tactical Actions & Spells)
//    Formatted identically to SPELLS_AND_ACTIONS for BG3CombatEngine & DiegeticHudController
// ============================================================================

export const CLASS_SIGNATURE_ACTIONS = Object.freeze({
  // -------------------- PALADIN & OATHS --------------------
  divine_smite: {
    id: 'divine_smite',
    name: '至圣斩',
    enName: 'Divine Smite',
    category: 'class_action',
    school: '圣誓爆发',
    level: 1,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    range: 1.8,
    attackType: 'melee_smite',
    damageDice: '2d8',
    damageFormula: '武器 + 2d8',
    upcastable: true,
    upcastDiePerLevel: '1d8',
    bonusVsUndeadOrFiend: '1d8',
    damageType: 'Radiant',
    targetType: 'enemy',
    concentration: false,
    description:
      '圣武士核心爆发：将一环或更高法术位灌注兵刃劈下，在近战武器伤害之外额外迸发 +2d8 光耀伤害（升环每环 +1d8；对不死生物与邪魔额外 +1d8）。'
  },
  lay_on_hands: {
    id: 'lay_on_hands',
    name: '圣疗术',
    enName: 'Lay on Hands',
    category: 'class_action',
    school: '神圣抚愈',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    range: 1.8,
    attackType: 'heal',
    healDice: '2d6',
    healFormula: '圣疗池注入',
    resourceCost: { key: 'layOnHandsPool', minAmount: 5 },
    cleansesPoison: true,
    targetType: 'ally',
    concentration: false,
    description:
      '消耗圣武士圣疗池（等级 × 5 点）触碰盟友或自身，立即恢复生命值并净除中毒或麻痹余毒（长休恢复）。'
  },
  sacred_weapon: {
    id: 'sacred_weapon',
    name: '神圣武器',
    enName: 'Sacred Weapon',
    category: 'class_action',
    school: '奉献之誓（引导神力）',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    range: 0,
    attackType: 'buff',
    damageFormula: '+CHA 命中，附光耀刃',
    resourceCost: { key: 'channelDivinityCharges', amount: 1 },
    inflictsCondition: 'sacred_weapon_blessed',
    targetType: 'self',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '奉献之誓引导神力：令主手兵刃燃起金色圣辉，持续 5 回合内攻击检定额外附加 +魅力调整值（至少 +1），且每击附带 +1d4 光耀伤害。'
  },
  vow_of_enmity: {
    id: 'vow_of_enmity',
    name: '仇敌誓言',
    enName: 'Vow of Enmity',
    category: 'class_action',
    school: '复仇之誓（引导神力）',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    range: 4.5,
    attackType: 'debuff',
    damageFormula: '持续攻击优势',
    resourceCost: { key: 'channelDivinityCharges', amount: 1 },
    inflictsCondition: 'vow_of_enmity_marked',
    targetType: 'enemy',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '复仇之誓附赠动作：以铁血誓约宣判 4.5m 内一名强敌，未来 5 回合你对该目标发起的一切攻击检定均自动获得优势！'
  },
  aura_of_protection_pulse: {
    id: 'aura_of_protection_pulse',
    name: '守护灵光圣咏',
    enName: 'Aura of Protection',
    category: 'class_action',
    school: '圣武士六级灵光',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    range: 3.0,
    aoe: { shape: 'aura', radius: 3.0 },
    aoeRadius: 3.0,
    attackType: 'buff',
    healFormula: '+CHA 全豁免护盾',
    targetType: 'self',
    concentration: false,
    description:
      '激荡 3.0m 守护灵光：使范围内所有盟友获得等同于圣武士魅力调整值的全豁免检定加值与 +4 点圣光临时生命。'
  },

  // -------------------- BARBARIAN & PATHS --------------------
  barbarian_rage: {
    id: 'barbarian_rage',
    name: '狂暴',
    enName: 'Rage',
    category: 'class_action',
    school: '蛮荒怒火',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    range: 0,
    attackType: 'buff',
    damageFormula: '物理减半，近战 +2',
    resourceCost: { key: 'rageCharges', amount: 1 },
    inflictsCondition: 'raging',
    targetType: 'self',
    rechargeOn: 'long_rest',
    concentration: false,
    description:
      '野蛮人附赠动作：血脉沸腾进入狂暴（持续 10 回合）！所受钝击、穿刺、挥砍物理伤害减半（野性之心熊灵扩展至除心灵外全抗），所有近战武器攻击伤害恒定 +2，力量检定与力量豁免获得优势。'
  },
  reckless_attack: {
    id: 'reckless_attack',
    name: '鲁莽攻击',
    enName: 'Reckless Attack',
    category: 'class_action',
    school: '野蛮战技',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    range: 1.8,
    attackType: 'melee_weapon',
    damageDice: '1d12',
    damageFormula: '1d12+STR (必享优势)',
    damageType: 'Slashing',
    targetType: 'enemy',
    concentration: false,
    description:
      '抛却防守倾力重劈：本次近战武器攻击无条件获得优势，更易触发碎颅暴击；作为代价，直至下回合开始敌方对你的攻击亦获优势。'
  },
  frenzied_strike: {
    id: 'frenzied_strike',
    name: '狂乱斩',
    enName: 'Frenzied Strike',
    category: 'class_action',
    school: '狂战士专精',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    range: 1.8,
    attackType: 'melee_weapon',
    damageDice: '1d12',
    damageFormula: '1d12+STR+2',
    damageType: 'Slashing',
    targetType: 'enemy',
    concentration: false,
    description:
      '狂战士附赠动作：处于狂暴状态时，无需消耗标准动作即可借附赠动作额外挥出一次全力重武器劈砍！'
  },
  wildheart_bear_roar: {
    id: 'wildheart_bear_roar',
    name: '熊灵咆哮',
    enName: 'Bear Heart Roar',
    category: 'class_action',
    school: '野性之心（熊灵）',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    range: 4.5,
    aoe: { shape: 'sphere', radius: 4.5 },
    aoeRadius: 4.5,
    attackType: 'heal',
    healDice: '1d8',
    healFormula: '1d8+CON 自愈，全抗护体',
    addSpellMod: false,
    targetType: 'self',
    concentration: false,
    description:
      '野性之心熊灵爆发：恢复 1d8 + 体质修正生命值，强化除心灵外全元素与物理抗性，并震慑周身 4.5m 敌军吸引火力。'
  },

  // -------------------- BARD & COLLEGES --------------------
  bardic_inspiration: {
    id: 'bardic_inspiration',
    name: '诗人激励',
    enName: 'Bardic Inspiration',
    category: 'class_action',
    school: '吟游诗篇',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    range: 18.0,
    attackType: 'buff',
    damageFormula: '+1d6/+1d8 激励骰',
    resourceCost: { key: 'bardicInspirationCharges', amount: 1 },
    inflictsCondition: 'bardic_inspired',
    targetType: 'ally',
    concentration: false,
    description:
      '吟游诗人附赠动作：拨响鲁特琴弦激励 18m 内一名盟友，赋予其一枚诗人激励骰（Lv.1 为 +1d6，Lv.5 升为 +1d8），自动加值于下一次攻击检定、属性检定或豁免检定！'
  },
  cutting_words: {
    id: 'cutting_words',
    name: '切言反制',
    enName: 'Cutting Words',
    category: 'class_action',
    school: '逸闻学院（反应）',
    level: 0,
    actionCost: 'reaction',
    icon: ALLOWED_VECTOR_ICONS.SCROLL,
    range: 18.0,
    attackType: 'save',
    saveAbility: 'WIS',
    halfOnSave: false,
    damageDice: '1d6',
    damageFormula: '-1d6 敌方检定，心灵反挫',
    damageType: 'Psychic',
    resourceCost: { key: 'bardicInspirationCharges', amount: 1 },
    inflictsCondition: 'cutting_words_debuff',
    targetType: 'enemy',
    concentration: false,
    description:
      '逸闻学院专属反应：消耗 1 枚诗人激励骰吐出辛辣嘲弄，令 18m 内敌人的攻击检定与伤害削减 1d6（Lv.5 为 1d8），并造成等额心灵反挫。'
  },
  blade_flourish: {
    id: 'blade_flourish',
    name: '剑舞挥砍',
    enName: 'Defensive Blade Flourish',
    category: 'class_action',
    school: '剑刃学院（剑舞）',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    range: 2.0,
    aoe: { shape: 'cone', radius: 2.0, maxTargets: 2 },
    aoeRadius: 2.0,
    attackType: 'melee_weapon',
    damageDice: '1d8',
    damageFormula: '武器 +1d6，护甲 +1d6',
    damageType: 'Slashing',
    resourceCost: { key: 'bardicInspirationCharges', amount: 1 },
    targetType: 'enemy',
    concentration: false,
    description:
      '剑刃学院绝技：消耗 1 枚诗人激励施展防御与挥砍双合剑舞，本回合移速 +3.0m，命中额外附加 +1d6（Lv.5 为 +1d8）挥砍伤害，并将该骰值同步加至自身 AC 直至下回合开始！'
  },
  dissonant_whispers: {
    id: 'dissonant_whispers',
    name: '不谐低语',
    enName: 'Dissonant Whispers',
    category: 'spell',
    school: '惑控',
    level: 1,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    range: 18.0,
    attackType: 'save',
    saveAbility: 'WIS',
    halfOnSave: true,
    damageDice: '3d6',
    damageFormula: '3d6 心灵',
    upcastable: true,
    upcastDiePerLevel: '1d6',
    damageType: 'Psychic',
    knockbackMeters: 3.0,
    inflictsCondition: 'frightened',
    targetType: 'enemy',
    concentration: false,
    description:
      '向目标脑海灌入刺耳异界低语，造成 3d6 心灵伤害（感知豁免减半）；豁免失败者因精神剧痛恐慌退避 3.0m。'
  },

  // -------------------- DRUID & CIRCLES (3D WILD SHAPE) --------------------
  wild_shape_direwolf: {
    id: 'wild_shape_direwolf',
    name: '荒野形态：恐狼',
    enName: 'Wild Shape: Dire Wolf',
    category: 'class_action',
    school: '荒野变形',
    level: 0,
    actionCost: 'action',
    moonDruidBonusAction: true,
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    range: 0,
    attackType: 'wild_shape',
    wildShapeFormId: 'direwolf',
    healFormula: '独立恐狼血条，集群优势',
    resourceCost: { key: 'wildShapeCharges', amount: 1 },
    targetType: 'self',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '实时将角色 3D 模型变形为霜牙恐狼（月之结社仅需附赠动作）：获得 20 + 3×等级 独立野兽生命条、12.0m 疾速、集群战术优势及 2d6+3 扑咬击倒！'
  },
  wild_shape_owlbear: {
    id: 'wild_shape_owlbear',
    name: '荒野形态：枭熊',
    enName: 'Wild Shape: Owlbear',
    category: 'class_action',
    school: '荒野变形（巨兽）',
    level: 0,
    actionCost: 'action',
    moonDruidBonusAction: true,
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    range: 0,
    attackType: 'wild_shape',
    wildShapeFormId: 'owlbear',
    healFormula: '独立枭熊血条，扑击震地',
    resourceCost: { key: 'wildShapeCharges', amount: 1 },
    targetType: 'self',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '实时将角色 3D 模型变形为重装铁羽枭熊（月之结社仅需附赠动作）：力量升至 20，获得 32 + 4×等级 独立巨兽生命条、AC 15、2d8+5 碎甲巨爪与《枭熊扑击震地》战技！'
  },
  owlbear_crushing_flight: {
    id: 'owlbear_crushing_flight',
    name: '枭熊扑击震地',
    enName: 'Crushing Flight',
    category: 'class_action',
    school: '荒野兽技',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    range: 7.5,
    aoe: { shape: 'sphere', radius: 3.0 },
    aoeRadius: 3.0,
    attackType: 'save',
    saveAbility: 'STR',
    halfOnSave: true,
    damageDice: '2d8',
    damageFormula: '2d8+STR 钝击，范围击倒',
    damageType: 'Bludgeoning',
    inflictsCondition: 'prone',
    targetType: 'ground',
    concentration: false,
    description:
      '荒野形态附赠扑击：跃起飞扑至 7.5m 内目标点重砸地面，对落点半径 3.0m 内敌军造成 2d8 + 力量修正钝击伤害，力量豁免失败者直接震翻倒地！'
  },
  wild_shape_dismiss: {
    id: 'wild_shape_dismiss',
    name: '解除荒野形态',
    enName: 'Dismiss Wild Shape',
    category: 'class_action',
    school: '荒野变形',
    level: 0,
    actionCost: 'free',
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    range: 0,
    attackType: 'buff',
    damageFormula: '恢复人形施法',
    targetType: 'self',
    concentration: false,
    description: '自由动作：主动散去野兽形态，将 3D 角色模型恢复为原本人形并重获完整语言施法能力。'
  },
  spike_growth: {
    id: 'spike_growth',
    name: '荆棘丛生',
    enName: 'Spike Growth',
    category: 'spell',
    school: '变化',
    level: 2,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.BOW,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 4.5 },
    aoeRadius: 4.5,
    attackType: 'hazard',
    damageDice: '2d4',
    damageFormula: '2d4 穿刺，困难地形',
    damageType: 'Piercing',
    surfaceEffect: 'spikes',
    targetType: 'ground',
    concentration: true,
    description:
      '专注：令半径 4.5m 大地爆出狰狞铁刺化为困难地形（2×移速消耗），施放时与踏入其中的敌军承受 2d4 穿刺割伤并步履迟缓。'
  },
  moonbeam: {
    id: 'moonbeam',
    name: '月华之光',
    enName: 'Moonbeam',
    category: 'spell',
    school: '塑能',
    level: 2,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.FROST,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 2.2 },
    aoeRadius: 2.2,
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    damageDice: '2d10',
    damageFormula: '2d10 光耀',
    upcastable: true,
    upcastDiePerLevel: '1d10',
    damageType: 'Radiant',
    targetType: 'ground',
    concentration: true,
    description:
      '专注：自夜穹垂落半径 2.2m 凛冽银白月柱，灼烧区域内敌人造成 2d10 光耀伤害（体质豁免减半；变形生物豁免具有劣势）。'
  },
  natural_recovery: {
    id: 'natural_recovery',
    name: '自然恢复',
    enName: 'Natural Recovery',
    category: 'class_action',
    school: '大地结社',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    range: 0,
    attackType: 'buff',
    healFormula: '恢复法术环位',
    resourceCost: { key: 'naturalRecoveryCharges', amount: 1 },
    targetType: 'self',
    rechargeOn: 'long_rest',
    concentration: false,
    description:
      '大地结社秘传：汲取山川地脉灵气，立即恢复总环阶不超过德鲁伊等级一半的已消耗法术位（每次长休限一次）。'
  },

  // -------------------- MONK & MONASTIC TRADITIONS --------------------
  flurry_of_blows: {
    id: 'flurry_of_blows',
    name: '疾风连击',
    enName: 'Flurry of Blows',
    category: 'class_action',
    school: '武僧气功',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
    range: 1.8,
    attackType: 'monk_flurry',
    damageDice: '1d6',
    damageFormula: '2×(1d6+DEX) 双拳',
    damageType: 'Bludgeoning',
    resourceCost: { key: 'kiPoints', amount: 1 },
    targetType: 'enemy',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '武僧附赠动作（消耗 1 点气）：瞬间轰出两记迅雷徒手连拳 2×(1d6 + 敏捷修正)！散打宗武僧命中时额外迫使目标敏捷/力量豁免，失败则被击倒或震飞 3.5m！'
  },
  stunning_strike: {
    id: 'stunning_strike',
    name: '震慑拳',
    enName: 'Stunning Strike',
    category: 'class_action',
    school: '武僧绝技',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.D20,
    range: 1.8,
    attackType: 'monk_stun',
    saveAbility: 'CON',
    damageDice: '1d6',
    damageFormula: '1d6+DEX，震慑封锁',
    damageType: 'Bludgeoning',
    resourceCost: { key: 'kiPoints', amount: 1 },
    inflictsCondition: 'paralyzed',
    targetType: 'enemy',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '武僧五级核心控制（消耗 1 点气）：真气贯入敌方经脉造成武艺打击，并迫使其进行体质豁免——失败则陷入震慑（跳过整个回合、自动失手力量/敏捷豁免，且受攻击具优势）！'
  },
  shadow_step: {
    id: 'shadow_step',
    name: '暗影步',
    enName: 'Shadow Step',
    category: 'class_action',
    school: '暗影宗身法',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    range: 18.0,
    attackType: 'teleport',
    damageFormula: '18m 暗影跃迁，下击优势',
    targetType: 'ground',
    concentration: false,
    description:
      '暗影宗附赠动作（零气耗）：踏入石影瞬间跃迁至 18.0m 内任意阴影落点，无视高低差与借机攻击，且本回合下一次近战攻击自动获得优势！'
  },
  wholeness_of_body: {
    id: 'wholeness_of_body',
    name: '混元体',
    enName: 'Wholeness of Body',
    category: 'class_action',
    school: '散打宗内功',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    range: 0,
    attackType: 'heal',
    healDice: '3d6',
    healFormula: '3×等级 生命 + 回气',
    resourceCost: { key: 'wholenessCharges', amount: 1 },
    targetType: 'self',
    rechargeOn: 'long_rest',
    concentration: false,
    description:
      '散打宗高阶吐纳：立即恢复等同于 3 × 武僧等级的生命值，并重聚 2 点气（每次长休限一次）。'
  },
  step_of_the_wind: {
    id: 'step_of_the_wind',
    name: '乘风步',
    enName: 'Step of the Wind',
    category: 'class_action',
    school: '武僧轻功',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    range: 0,
    attackType: 'buff',
    damageFormula: '移速翻倍，免遭借机',
    resourceCost: { key: 'kiPoints', amount: 1 },
    targetType: 'self',
    concentration: false,
    description:
      '消耗 1 点气施展轻功：本回合同时获得《疾走》与《撤离》效果，剩余移动力增加一倍基础移速且脱离近战不触发借机攻击。'
  },

  // -------------------- SORCERER & ORIGINS (METAMAGIC) --------------------
  metamagic_twinned: {
    id: 'metamagic_twinned',
    name: '超魔：成双法术',
    enName: 'Metamagic: Twinned Spell',
    category: 'class_action',
    school: '术士超魔',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    range: 18.0,
    attackType: 'sorcerer_twinned',
    damageDice: '2d10',
    damageFormula: '双目标同步轰击',
    damageType: 'Fire',
    resourceCost: { key: 'sorceryPoints', amount: 1 },
    targetType: 'enemy',
    concentration: false,
    description:
      '术士超魔技艺（消耗 1 点术法点）：裂分魔网奥流，将《火焰箭》《冷冻射线》或单体射线同步复刻轰向射程内第二名敌人，一击双杀！'
  },
  metamagic_quickened: {
    id: 'metamagic_quickened',
    name: '超魔：瞬发法术',
    enName: 'Metamagic: Quickened Spell',
    category: 'class_action',
    school: '术士超魔',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.FIREBALL,
    range: 24.0,
    aoe: { shape: 'sphere', radius: 4.0 },
    aoeRadius: 4.0,
    attackType: 'sorcerer_quickened',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '6d6',
    damageFormula: '附赠瞬发烈焰/射线爆发',
    damageType: 'Fire',
    ignitesGrease: true,
    resourceCost: { key: 'sorceryPoints', amount: 2 },
    targetType: 'enemy',
    concentration: false,
    description:
      '术士王牌超魔（消耗 2 点术法点）：将原本需标准动作的火球爆破或灼热射线压缩至附赠动作瞬间轰出，实现单回合双法术毁天灭地连发！'
  },
  tempestuous_flight: {
    id: 'tempestuous_flight',
    name: '风暴飞行跃迁',
    enName: 'Tempestuous Magic',
    category: 'class_action',
    school: '风暴术法',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
    range: 6.0,
    attackType: 'teleport',
    damageFormula: '6.0m 御风飞跃，雷弧震击',
    targetType: 'ground',
    concentration: false,
    description:
      '风暴术法附赠御风：旋风裹挟身躯低空飞行跃迁至 6.0m 内任意高台且完全免疫借机攻击；Lv.6 风暴之心起跳瞬间对周身 3.0m 敌军迸发雷电脉冲！'
  },

  // -------------------- EXISTING 6 CLASSES' SUBCLASS SIGNATURE ACTIONS --------------------
  precision_attack: {
    id: 'precision_attack',
    name: '精准缴械战技',
    enName: 'Precision & Disarming Attack',
    category: 'class_action',
    school: '战斗大师（卓越战技）',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    range: 1.8,
    attackType: 'melee_weapon',
    saveAbility: 'STR',
    damageDice: '1d8',
    damageFormula: '武器 +1d8 卓越骰，附缴械',
    damageType: 'Slashing',
    resourceCost: { key: 'superiorityDice', amount: 1 },
    inflictsCondition: 'disarmed_weakened',
    targetType: 'enemy',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '战斗大师战技（消耗 1 枚 d8 卓越骰）：将 1d8 同时叠加至命中检定与武器伤害，并迫使目标力量豁免，失败则兵刃震脱（下回合造成伤害减半）！'
  },
  weapon_bond: {
    id: 'weapon_bond',
    name: '奥法武器绑定斩',
    enName: 'Weapon Bond Eldritch Strike',
    category: 'class_action',
    school: '奥法骑士',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    range: 1.8,
    attackType: 'melee_weapon',
    damageDice: '1d8',
    damageFormula: '武器 + 1d6 奥术力场',
    damageType: 'Force',
    inflictsCondition: 'eldritch_undercut',
    targetType: 'enemy',
    concentration: false,
    description:
      '奥法骑士契约兵刃：永不可被缴械，挥剑斩出附带 +1d6 力场奥术冲击，且令目标下一次对抗你法术的豁免检定承受劣势。'
  },
  sculpt_spells_fireball: {
    id: 'sculpt_spells_fireball',
    name: '塑形烈焰爆',
    enName: 'Sculpted Evocation Blast',
    category: 'spell',
    school: '塑能学派（塑形免伤）',
    level: 1,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.FIREBALL,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 4.0 },
    aoeRadius: 4.0,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    allyImmune: true,
    damageDice: '4d6',
    damageFormula: '4d6 火焰，友军免伤',
    upcastable: true,
    upcastDiePerLevel: '2d6',
    damageType: 'Fire',
    ignitesGrease: true,
    targetType: 'ground',
    concentration: false,
    description:
      '塑能学派《塑形法术》：在混战人群中精准镂空安全气穴，对半径 4.0m 内敌军造成 4d6 火焰爆炸（三环升环达 8d6），范围内我方盟友完全免受波及！'
  },
  arcane_ward: {
    id: 'arcane_ward',
    name: '奥术守御护盾',
    enName: 'Arcane Ward',
    category: 'class_action',
    school: '防护学派',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    range: 0,
    attackType: 'buff',
    healFormula: '2×等级+INT 奥术护盾',
    resourceCost: { key: 'arcaneWardCharges', amount: 1 },
    targetType: 'self',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '防护学派附赠结界：编织多层几何防护矩阵，立即获得等同于 2 × 法师等级 + 智力修正的奥术守御护盾值与 +1 临时 AC。'
  },
  gloom_dread_ambusher: {
    id: 'gloom_dread_ambusher',
    name: '幽域恐惧伏击',
    enName: 'Dread Ambusher',
    category: 'class_action',
    school: '幽域追踪者',
    level: 0,
    actionCost: 'free',
    icon: ALLOWED_VECTOR_ICONS.BOW,
    range: 18.0,
    attackType: 'gloom_ambush',
    damageDice: '1d8',
    damageFormula: '武器 + 1d8 伏击穿刺',
    damageType: 'Piercing',
    usesElevationRule: true,
    resourceCost: { key: 'dreadAmbusherAvailable', amount: 1 },
    targetType: 'enemy',
    concentration: false,
    description:
      '幽域追踪者首轮免费绝杀：遭遇战第一回合免费获得 +3.0m 移速与一次不耗动作的疾袭冷箭，命中额外附加 +1d8 穿刺伤害！'
  },
  colossus_slayer_strike: {
    id: 'colossus_slayer_strike',
    name: '巨像屠夫破绽箭',
    enName: 'Colossus Slayer Shot',
    category: 'class_action',
    school: '猎人专精',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.BOW,
    range: 18.0,
    attackType: 'hunter_colossus',
    damageDice: '1d8',
    damageFormula: '武器 + 1d8 (伤敌追击)',
    damageType: 'Piercing',
    usesElevationRule: true,
    targetType: 'enemy',
    concentration: false,
    description:
      '猎人《巨像屠夫》：瞄准旧伤未愈的猎物射击或挥砍；只要目标当前生命值低于上限，命中即额外撕开 +1d8 致命创口！'
  },
  warding_flare: {
    id: 'warding_flare',
    name: '守御闪光',
    enName: 'Warding Flare',
    category: 'class_action',
    school: '光明领域（反应）',
    level: 0,
    actionCost: 'reaction',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    range: 9.0,
    attackType: 'buff',
    damageFormula: '致盲强光，敌方劣势',
    resourceCost: { key: 'wardingFlareCharges', amount: 1 },
    targetType: 'self',
    rechargeOn: 'long_rest',
    concentration: false,
    description:
      '光明领域反应：在敌军挥刃瞬间于其眼前爆开刺目日冕，令攻击者陷入目眩劣势并为你提升 +3 闪避 AC 直至回合结束。'
  },
  radiance_of_the_dawn: {
    id: 'radiance_of_the_dawn',
    name: '破晓光辉',
    enName: 'Radiance of the Dawn',
    category: 'class_action',
    school: '光明领域（引导神力）',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.FIREBALL,
    range: 9.0,
    aoe: { shape: 'sphere', radius: 9.0 },
    aoeRadius: 9.0,
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    damageDice: '2d10',
    damageFormula: '2d10+等级 光耀净除',
    damageType: 'Radiant',
    resourceCost: { key: 'channelDivinityCharges', amount: 1 },
    targetType: 'area_enemy',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '光明领域引导神力：高举圣徽驱散一切魔法黑暗，对周身 9.0m 内所有敌军降下 2d10 + 牧师等级的光耀审判（体质豁免减半，绝不误伤友军）。'
  },
  tempest_destructive_wrath: {
    id: 'tempest_destructive_wrath',
    name: '毁灭神怒雷暴',
    enName: 'Destructive Wrath',
    category: 'class_action',
    school: '风暴领域（满骰神怒）',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 3.5 },
    aoeRadius: 3.5,
    attackType: 'tempest_max_wrath',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '3d8',
    damageFormula: '满骰 24–48 雷电爆发',
    damageType: 'Lightning',
    electrifiesWater: true,
    resourceCost: { key: 'channelDivinityCharges', amount: 1 },
    targetType: 'ground',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '风暴领域引导神力：无需投掷随机伤害骰，直接以【最大满骰值】轰出毁灭雷霆（Lv.1-4 满额 24 点，Lv.5+ 满额 36 点闪电伤害，敏捷豁免减半）并令水域带电！'
  },
  assassinate_ambush: {
    id: 'assassinate_ambush',
    name: '刺客暗杀必暴斩',
    enName: 'Assassinate',
    category: 'class_action',
    school: '刺客专精',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    range: 18.0,
    attackType: 'assassin_strike',
    damageDice: '1d8',
    damageFormula: '必享优势，受惊必暴击',
    damageType: 'Piercing',
    targetType: 'enemy',
    concentration: false,
    description:
      '刺客夺命绝杀：对首轮尚未行动的敌人自动获得优势；若你处于隐蔽或目标受突袭/未行动，命中瞬间直接判定为【必定暴击】，双倍引爆全部偷袭骰！'
  },
  dark_ones_blessing_blast: {
    id: 'dark_ones_blessing_blast',
    name: '邪魔赐福夺魂爆',
    enName: "Dark One's Blessing Blast",
    category: 'cantrip',
    school: '邪魔宗主（塑能）',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.FIREBALL,
    range: 18.0,
    attackType: 'ranged_spell',
    damageDice: '1d10',
    cantripScaleLv5: '2d10',
    damageFormula: '1d10+CHA 力场，击杀汲命',
    addChaBonus: true,
    damageType: 'Force',
    knockbackMeters: 2.5,
    usesElevationRule: true,
    targetType: 'enemy',
    concentration: false,
    description:
      '缠绕炼狱硫磺的魔能光束，命中造成 1d10 + 魅力修正力场伤害并击退 2.5m；若击杀目标，立即触发《黑暗魔君的祝福》获得 等级 + 魅力修正 临时生命！'
  },
  mortal_reminder_gaze: {
    id: 'mortal_reminder_gaze',
    name: '旧日支配者恐慌凝视',
    enName: 'Mortal Reminder',
    category: 'class_action',
    school: '旧日支配者',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 3.0 },
    aoeRadius: 3.0,
    attackType: 'save',
    saveAbility: 'WIS',
    halfOnSave: true,
    damageDice: '2d8',
    damageFormula: '2d8 心灵，范围恐慌',
    damageType: 'Psychic',
    inflictsCondition: 'frightened',
    targetType: 'area_enemy',
    concentration: false,
    description:
      '撕开星界帷幕的一角冲击半径 3.0m 敌群心智，造成 2d8 心灵伤害，感知豁免失败者陷入旧日恐慌而无法靠近！'
  },

  // -------------------- V18 4 ISEKAI & DELICIOUS-IN-DUNGEON SUBCLASS SIGNATURE ACTIONS --------------------
  iron_wok_parry_riposte: {
    id: 'iron_wok_parry_riposte',
    name: '精钢大铁锅格挡反震',
    enName: 'Adamantite Wok Parry & Riposte',
    category: 'class_action',
    school: '迷宫生态猎厨（反应）',
    level: 0,
    actionCost: 'reaction',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    range: 2.0,
    attackType: 'melee_weapon',
    damageDice: '1d8',
    damageFormula: '+3 AC 挡吐息，1d8+STR 拍晕反击',
    damageType: 'Bludgeoning',
    targetType: 'self',
    concentration: false,
    description:
      '深井猎厨招牌反应：抡起养得油光锃亮的黑铁青纹银大炒锅横挡身前，本回合获得 +3 AC 并减免半数火焰/酸液吐息冲击，若敌方近战失手则顺势一锅底拍回 1d8 + 力量修正钝击！'
  },
  combat_hot_soup_ladle: {
    id: 'combat_hot_soup_ladle',
    name: '战地滚烫魔物浓汤投喂',
    enName: 'Battlefield Hot Monster-Broth Ladle',
    category: 'class_action',
    school: '迷宫生态猎厨（急救）',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    range: 6.0,
    attackType: 'heal',
    healDice: '2d6',
    healFormula: '2d6+WIS 热汤急救 +5 护盾',
    resourceCost: { key: 'gourmetBrothServings', amount: 1 },
    cleansesPoison: true,
    targetType: 'ally',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '迷宫生态猎厨附赠动作：从保温行军锅舀起滚烫鲜美的大蝎走路菇高汤喂予 6.0m 内友军，立即恢复 2d6 + 感知修正生命值、净除中毒/冻僵/饥饿并赋予 +5 临时生命！'
  },
  ecological_weakpoint_cleave: {
    id: 'ecological_weakpoint_cleave',
    name: '庖丁顺纹破核斩',
    enName: 'Ecological Seam & Mana-Core Cleave',
    category: 'class_action',
    school: '迷宫生态猎厨（庖丁）',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    range: 2.0,
    attackType: 'melee_weapon',
    damageDice: '2d6',
    damageFormula: '武器 + 2d6 破甲解剖伤害',
    damageType: 'Slashing',
    inflictsCondition: 'sundered_armor',
    targetType: 'enemy',
    concentration: false,
    description:
      '顺应《百味魔物本草》记载的甲壳缝隙与软体肌腱精准下刀：无视目标物理护甲抗性，命中额外造成 +2d6 解剖杀伤并削减其 -2 AC，若以此击倒魔物必掉双倍完整鲜肉食材！'
  },
  chantless_calculus_surge: {
    id: 'chantless_calculus_surge',
    name: '微积分无咏唱瞬构',
    enName: 'Chantless Calculus Matrix Surge',
    category: 'class_action',
    school: '异界无咏唱星算魔导士',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    range: 18.0,
    attackType: 'ranged_spell',
    damageDice: '2d8',
    damageFormula: '2d8+INT 无咏唱瞬发星束',
    damageType: 'Force',
    resourceCost: { key: 'astrolabeCalculusCharges', amount: 1 },
    targetType: 'enemy',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '异界星算魔导士附赠绝技：用微积分向量方程直接编译魔网，无需开口咏唱即以附赠动作瞬发一道 2d8 + 智力修正力场星束（无视沉默术与法术反制），并令本回合下一道法术豁免 DC +2！'
  },
  astrolabe_mana_refraction: {
    id: 'astrolabe_mana_refraction',
    name: '星盘魔素极光折跃',
    enName: 'Astrolabe Mana-Aurora Refraction',
    category: 'class_action',
    school: '异界无咏唱星算魔导士',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 3.2 },
    aoeRadius: 3.2,
    attackType: 'save',
    saveAbility: 'INT',
    halfOnSave: true,
    damageDice: '3d8',
    damageFormula: '3d8 力场折射 + 魔素潮共鸣',
    damageType: 'Force',
    allyImmune: true,
    targetType: 'ground',
    concentration: false,
    description:
      '展开立体黄铜星盘折射天地魔素（友军免伤），对半径 3.2m 敌群造成 3d8 力场伤害；在【魔素极光孢子潮】天象下伤害骰自动额外 +1d8 并为自身恢复 1 枚一环法术位！'
  },
  true_eye_weakness_expose: {
    id: 'true_eye_weakness_expose',
    name: '万象真眼破绽洞悉',
    enName: 'Omniscient True-Eye Weakness Expose',
    category: 'class_action',
    school: '真眼万象鉴定师',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.D20,
    range: 18.0,
    attackType: 'debuff',
    damageFormula: '看破拟态/隐形，全队攻击优势',
    resourceCost: { key: 'trueEyeAppraisalCharges', amount: 1 },
    inflictsCondition: 'vow_of_enmity_marked',
    targetType: 'enemy',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '真眼万象鉴定师附赠动作：金瞳看穿宝箱怪伪装、幻术隐形与诅咒真名，直接剥除目标隐匿状态，并在 4 回合内令全队对其攻击自动获得优势且触发偷袭！'
  },
  dawn_covenant_heroic_pursuit: {
    id: 'dawn_covenant_heroic_pursuit',
    name: '破邪晓光誓约追击',
    enName: 'Dawn-Covenant Heroic Smite Pursuit',
    category: 'class_action',
    school: '晓光圣剑誓约勇者',
    level: 0,
    actionCost: 'action',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    range: 2.2,
    attackType: 'melee_weapon',
    damageDice: '2d8',
    damageFormula: '武器 + 2d8 晓光 (魔王军再追击 +1d8)',
    damageType: 'Radiant',
    resourceCost: { key: 'dawnHeroicCovenantCharges', amount: 1 },
    targetType: 'enemy',
    rechargeOn: 'short_rest',
    concentration: false,
    description:
      '晓光圣剑誓约勇者秘剑：圣剑绽放纯净破晓辉光劈斩强敌，在近战武器伤害外追加 +2d8 光耀爆发；若目标为魔王军干部、亡灵邪魔或狂暴首领，剑光自动二段追击再斩 +1d8 光耀伤害！'
  },
  aegis_against_eclipse_miasma: {
    id: 'aegis_against_eclipse_miasma',
    name: '勇者圣徽·蚀日净瘴庇护',
    enName: 'Heroic Crest: Eclipse Miasma Ward',
    category: 'class_action',
    school: '晓光圣剑誓约勇者',
    level: 0,
    actionCost: 'bonus',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    range: 4.5,
    aoe: { shape: 'aura', radius: 4.5 },
    aoeRadius: 4.5,
    attackType: 'buff',
    healFormula: '驱散蚀日瘴雾，全队 +6 圣盾',
    targetType: 'self',
    concentration: false,
    description:
      '【附赠动作】激荡半径 4.5m 晓光誓约圣域，令全队彻底免受【魔王蚀日绯红瘴雾】与死灵毒瘴侵蚀，立即解除中毒/恐慌并赋予全队 6 + 魅力修正点圣光护盾！'
  }
});

// Register all CLASS_SIGNATURE_ACTIONS into GLOBAL_CONTENT_REGISTRY immediately
for (const actionDef of Object.values(CLASS_SIGNATURE_ACTIONS)) {
  GLOBAL_CONTENT_REGISTRY.registerSpellOrAction(actionDef);
}

export const MERGED_SPELLS_AND_ACTIONS = Object.freeze({
  ...SPELLS_AND_ACTIONS,
  ...EXPANDED_PHB_SPELLS,
  ...CLASS_SIGNATURE_ACTIONS
});

// ============================================================================
// 3. EXPANDED_CLASSES (All 12 Canonical D&D 5e / BG3 Classes + 24 Subclasses)
// ============================================================================

function defineExpandedClass(config) {
  const inst = new ClassAndSubclassBase(config);
  inst.shortName = config.shortName || config.name;
  inst.enName = config.nameEn || config.enName || '';
  inst.casterType = config.casterProgression || 'none';
  inst.recommendedStats = { ...(config.recommendedStats || {}) };
  inst.meleeWeapon = { ...(config.meleeWeapon || {}) };
  inst.rangedWeapon = { ...(config.rangedWeapon || {}) };
  inst.armorProficiencies = [...(config.armorProficiencies || [])];
  inst.weaponProficiencies = [...(config.weaponProficiencies || [])];
  inst.unarmoredDefense = config.unarmoredDefense || null;
  inst.dialogueTag = config.dialogueTag || `[${inst.shortName}]`;
  inst.levelFeatures = { ...(config.levelFeatures || {}) };
  inst.grantsExtraAttackAt = config.grantsExtraAttackAt || null;
  GLOBAL_CONTENT_REGISTRY.registerClass(inst);
  return inst;
}

const RAW_CLASS_CONFIGS = [
  // ==================== 1. FIGHTER (战士) ====================
  {
    id: 'fighter',
    name: resolveTerm('class.fighter'),
    nameZh: resolveTerm('class.fighter'),
    shortName: '战士',
    nameEn: resolveTerm('class.fighter', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    tags: ['martial', 'frontline', 'weapon_master'],
    hitDie: 10,
    primaryAbility: 'STR',
    spellcastingAbility: null,
    casterProgression: 'none',
    savingThrows: ['STR', 'CON'],
    defaultSkills: ['运动', '察觉'],
    recommendedStats: { STR: 16, DEX: 13, CON: 15, INT: 10, WIS: 12, CHA: 8 },
    baseAC: 17,
    resourceKey: 'superiorityDice',
    resourceName: '战技卓越骰 / 动作如潮',
    meleeWeapon: { name: '冷锻长剑', damageDice: '1d8', ability: 'STR', damageType: 'Slashing', range: 1.8 },
    rangedWeapon: { name: '重弩', damageDice: '1d10', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    armorProficiencies: ['轻甲', '中甲', '重甲', '盾牌'],
    weaponProficiencies: ['简易武器', '军用武器'],
    grantsExtraAttackAt: 5,
    startingActions: ['act_second_wind', 'cleave_strike'],
    levelUnlocks: {
      2: ['act_action_surge'],
      3: ['menacing_strike'],
      5: []
    },
    levelFeatures: {
      1: ['战斗风格：防御/巨武器战斗', '回气 Second Wind (1d10+等级)'],
      2: ['动作如潮 Action Surge (+1 额外完整动作)'],
      3: ['武术范型子职觉醒'],
      4: ['属性值提升或专长选择'],
      5: ['额外攻击 Extra Attack (每动作双斩)'],
      6: ['战士额外专长 / 属性精进']
    },
    lore: '久经战阵的前线重步兵与断誓剑客，凭《回气》与《动作如潮》在绝境峡谷中正面撕碎敌阵。',
    subclasses: [
      {
        id: 'battle_master',
        parentClassId: 'fighter',
        name: '战斗大师 Battle Master',
        shortName: '战斗大师',
        nameEn: 'Battle Master',
        icon: ALLOWED_VECTOR_ICONS.SWORD,
        unlockLevel: 3,
        resourceKey: 'superiorityDice',
        resourceName: '卓越骰 (4×d8)',
        passiveTraits: ['战技大师：每次短休拥有 4 枚 d8 卓越骰，可施展精准攻击、缴械攻击与威慑重击。'],
        levelUnlocks: {
          1: ['precision_attack'],
          3: ['precision_attack', 'menacing_strike']
        },
        lore: '将剑术拆解为严密力学与心理博弈的战术宗师，一记挑腕即可震飞敌军主武器。'
      },
      {
        id: 'eldritch_knight',
        parentClassId: 'fighter',
        name: '奥法骑士 Eldritch Knight',
        shortName: '奥法骑士',
        nameEn: 'Eldritch Knight',
        icon: ALLOWED_VECTOR_ICONS.SHIELD,
        unlockLevel: 3,
        spellcastingAbility: 'INT',
        casterProgression: 'third',
        passiveTraits: ['武器绑定：契约主武器不可被缴械且附带力场震击；掌握《护盾术》与塑能戏法。'],
        levelUnlocks: {
          1: ['weapon_bond', 'shield_reaction'],
          3: ['weapon_bond', 'fire_bolt', 'shield_reaction', 'thunderwave'],
          5: ['magic_missile']
        },
        lore: '在重甲内衬铭刻防护奥术符文的魔武卫士，既能挥剑斩铁，亦能瞬开《护盾术》弹开飞弹。'
      }
    ]
  },

  // ==================== 2. WIZARD (法师) ====================
  {
    id: 'wizard',
    name: resolveTerm('class.wizard'),
    nameZh: resolveTerm('class.wizard'),
    shortName: '法师',
    nameEn: resolveTerm('class.wizard', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.FIREBALL,
    tags: ['arcane', 'full_caster', 'scholar'],
    hitDie: 6,
    primaryAbility: 'INT',
    spellcastingAbility: 'INT',
    casterProgression: 'full',
    savingThrows: ['INT', 'WIS'],
    defaultSkills: ['奥术', '调查'],
    recommendedStats: { STR: 8, DEX: 14, CON: 14, INT: 16, WIS: 12, CHA: 10 },
    baseAC: 13,
    resourceKey: 'arcaneRecovery',
    resourceName: '奥术回想',
    meleeWeapon: { name: '白蜡法杖', damageDice: '1d6', ability: 'STR', damageType: 'Bludgeoning', range: 1.8 },
    rangedWeapon: { name: '轻弩', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    armorProficiencies: ['法师护甲'],
    weaponProficiencies: ['法杖', '匕首', '轻弩'],
    startingActions: [
      'fire_bolt',
      'ray_of_frost',
      'magic_missile',
      'burning_hands',
      'thunderwave',
      'grease',
      'sleep',
      'shield_reaction'
    ],
    levelUnlocks: {
      3: ['misty_step', 'scorching_ray', 'hold_person', 'shatter', 'cloud_of_daggers'],
      5: ['fireball', 'lightning_bolt']
    },
    levelFeatures: {
      1: ['奥术施法与法术书抄录', '奥术回想 Arcane Recovery'],
      2: ['奥术传统学派专精'],
      3: ['二环塑能与控场法术解锁'],
      4: ['属性值提升或专长选择'],
      5: ['三环毁灭法术：火球术 & 闪电束'],
      6: ['学派高阶奥秘（强力戏法 / 投射守御）']
    },
    lore: '以严谨几何与残卷真名编织魔网的奥术学者，能借黑油与烈焰在狭桥上重塑生杀棋局。',
    subclasses: [
      {
        id: 'evocation',
        parentClassId: 'wizard',
        name: '塑能学派 School of Evocation',
        shortName: '塑能学派',
        nameEn: 'School of Evocation',
        icon: ALLOWED_VECTOR_ICONS.FIREBALL,
        unlockLevel: 2,
        passiveTraits: [
          '塑形法术 Sculpt Spells：你的火球术、燃烧之手、雷鸣波与粉碎音波自动在盟友周身塑出安全空腔，友军零误伤！',
          '强力戏法（Lv.6）：敌方即使通过戏法豁免仍承受一半伤害。'
        ],
        levelUnlocks: {
          1: ['sculpt_spells_fireball'],
          2: ['sculpt_spells_fireball']
        },
        lore: '专精高能元素塑形的战场炮台，敢在贴身肉搏的同伴头顶直接引爆八骰火球而不伤友军分毫。'
      },
      {
        id: 'abjuration',
        parentClassId: 'wizard',
        name: '防护学派 School of Abjuration',
        shortName: '防护学派',
        nameEn: 'School of Abjuration',
        icon: ALLOWED_VECTOR_ICONS.SHIELD,
        unlockLevel: 2,
        resourceKey: 'arcaneWardCharges',
        resourceName: '奥术守御护盾',
        passiveTraits: [
          '奥术守御 Arcane Ward：开战与施展防护法术时自动充能 2×等级+INT 的吸收护盾，优先抵消伤害并保护专注！',
          '投射守御（Lv.6）：可用反应将自身奥术守御投射替邻近盟友承伤。'
        ],
        levelUnlocks: {
          1: ['arcane_ward'],
          2: ['arcane_ward']
        },
        lore: '精研力场屏障与反制结界的防护大师，在箭雨与利刃围攻下依然稳如磐石维持法术专注。'
      },
      {
        id: 'subclass_otherworld_astrolabe_savant',
        parentClassId: 'wizard',
        name: '星算魔导士',
        shortName: '星算魔导士',
        nameEn: 'Astrolabe Savant',
        icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
        unlockLevel: 2,
        isekaiOrigin: true,
        resourceKey: 'astrolabeCalculusCharges',
        resourceName: '无咏唱星算矩阵 (3次/短休)',
        passiveTraits: [
          '无咏唱几何术式重构：以异界微积分与解析几何替代繁琐音节，所有生活/空间魔法可瞬发且无视沉默术封锁！',
          '魔素极光潮共鸣：处于【异界魔素极光孢子潮】天象或夜间观星时，法术豁免 DC +1、奥术伤害骰自动重投 1 点。'
        ],
        levelUnlocks: {
          1: ['chantless_calculus_surge', 'spell_isekai_clean_and_purify_water', 'spell_spatial_pocket_retrieve'],
          2: ['chantless_calculus_surge', 'astrolabe_mana_refraction'],
          3: ['spell_almiraj_gale_blink_step', 'spell_living_armor_shell_requiem'],
          5: ['spell_lagrange_hexagram_stasis', 'spell_mana_aurora_starfall_choir']
        },
        lore: '带着数理思维穿越异界的星算奇才，将咒文拆解为拉格朗日几何矩阵，举手投足间瞬发空间收纳与六芒星陨。'
      }
    ]
  },

  // ==================== 3. RANGER (游侠) ====================
  {
    id: 'ranger',
    name: resolveTerm('class.ranger'),
    nameZh: resolveTerm('class.ranger'),
    shortName: '游侠',
    nameEn: resolveTerm('class.ranger', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.BOW,
    tags: ['martial', 'half_caster', 'ranged', 'scout'],
    hitDie: 10,
    primaryAbility: 'DEX',
    spellcastingAbility: 'WIS',
    casterProgression: 'half',
    savingThrows: ['STR', 'DEX'],
    defaultSkills: ['察觉', '隐匿', '调查'],
    recommendedStats: { STR: 12, DEX: 16, CON: 14, INT: 10, WIS: 14, CHA: 8 },
    baseAC: 15,
    resourceKey: 'favoredEnemyMarks',
    resourceName: '宿敌狩猎印记',
    meleeWeapon: { name: '巡林短剑', damageDice: '1d6', ability: 'DEX', damageType: 'Piercing', range: 1.8 },
    rangedWeapon: { name: '复合长弓', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    armorProficiencies: ['轻甲', '中甲', '盾牌'],
    weaponProficiencies: ['简易武器', '军用武器'],
    grantsExtraAttackAt: 5,
    startingActions: ['hunters_mark', 'pinning_shot', 'cure_wounds'],
    levelUnlocks: {
      2: ['spike_growth'],
      3: ['misty_step'],
      5: ['lightning_bolt']
    },
    levelFeatures: {
      1: ['宿敌与自然探索者', '猎人印记 (+1d6 追猎伤害)'],
      2: ['战斗风格：箭术 (+2 远程命中) & 自然半施法'],
      3: ['游侠范型子职觉醒'],
      4: ['属性值提升或专长选择'],
      5: ['额外攻击 Extra Attack (双箭齐发)'],
      6: ['荒野漫步与宿敌抗性强化']
    },
    lore: '扼守断崖与雾林古道的猎手，占据高地横梁时每一支冷箭都能封死敌军退路。',
    subclasses: [
      {
        id: 'gloom_stalker',
        parentClassId: 'ranger',
        name: '幽域追踪者 Gloom Stalker',
        shortName: '幽域追踪者',
        nameEn: 'Gloom Stalker',
        icon: ALLOWED_VECTOR_ICONS.HIDE,
        unlockLevel: 3,
        resourceKey: 'dreadAmbusherAvailable',
        resourceName: '恐惧伏击者',
        passiveTraits: [
          '恐惧伏击者 Dread Ambusher：先攻检定常驻 +感知修正，遭遇战首轮移速 +3.0m，且可免费射出一记附带 +1d8 伤害的额外伏击！',
          '幽影伪装：黑暗视觉增至 27m，在阴影中对依赖黑暗视觉的敌人形同隐形。'
        ],
        levelUnlocks: {
          1: ['gloom_dread_ambusher'],
          3: ['gloom_dread_ambusher', 'misty_step']
        },
        lore: `潜行于${resolveTerm('region.underlands')}与无月峡谷的猎杀者，往往在敌军哨兵看清火光前便已完成首轮点杀。`
      },
      {
        id: 'hunter',
        parentClassId: 'ranger',
        name: '猎人 Hunter',
        shortName: '猎人',
        nameEn: 'Hunter',
        icon: ALLOWED_VECTOR_ICONS.BOW,
        unlockLevel: 3,
        passiveTraits: [
          '巨像屠夫 Colossus Slayer：你的武器命中任何当前生命值未满的敌人时，每回合自动额外造成 +1d8 武器杀伤！'
        ],
        levelUnlocks: {
          1: ['colossus_slayer_strike'],
          3: ['colossus_slayer_strike']
        },
        lore: '专精猎杀巨兽与重甲首领的荒野射手，每一箭都精准撕裂猎物尚未愈合的伤口。'
      },
      {
        id: 'subclass_dungeon_ecological_gourmet',
        parentClassId: 'ranger',
        compatibleClassIds: ['ranger', 'fighter'],
        name: '深井生态猎厨',
        shortName: '深井生态猎厨',
        nameEn: 'Underland Ecological Cook',
        icon: ALLOWED_VECTOR_ICONS.ANVIL,
        unlockLevel: 3,
        isekaiOrigin: true,
        resourceKey: 'gourmetBrothServings',
        resourceName: '保温魔物浓汤锅 (3勺/短休)',
        passiveTraits: [
          '魔物庖丁与铁锅护身：随身背负精钢青纹银大炒锅（常驻 +1 AC，火焰与强酸抗性），攻击已记录生态弱点的魔物时命中 +2 且战利品必出双倍鲜肉！',
          '战地热汤急救：战斗中可用附赠动作向队友投喂滚烫魔物高汤恢复生命并驱散麻痹毒寒。'
        ],
        levelUnlocks: {
          1: ['iron_wok_parry_riposte', 'combat_hot_soup_ladle', 'spell_isekai_camp_stove_ember'],
          3: ['ecological_weakpoint_cleave', 'spell_wormwood_pacify_cloud', 'spell_mandrake_slumber_lullaby'],
          5: ['spell_ancient_floating_cookbook_ward']
        },
        lore: '深信“唯有吃饱穿暖才能走完迷宫最底层”的生态料理猎人，一口大铁锅既能弹开炎龙吐息，亦能炖出救命鲜汤。'
      }
    ]
  },

  // ==================== 4. CLERIC (牧师) ====================
  {
    id: 'cleric',
    name: resolveTerm('class.cleric'),
    nameZh: resolveTerm('class.cleric'),
    shortName: '牧师',
    nameEn: resolveTerm('class.cleric', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    tags: ['divine', 'full_caster', 'support', 'radiant'],
    hitDie: 8,
    primaryAbility: 'WIS',
    spellcastingAbility: 'WIS',
    casterProgression: 'full',
    savingThrows: ['WIS', 'CHA'],
    defaultSkills: ['宗教', '医术'],
    recommendedStats: { STR: 14, DEX: 10, CON: 14, INT: 10, WIS: 16, CHA: 12 },
    baseAC: 17,
    resourceKey: 'channelDivinityCharges',
    resourceName: '引导神力',
    meleeWeapon: { name: '沉钟钉头锤', damageDice: '1d6', ability: 'STR', damageType: 'Bludgeoning', range: 1.8 },
    rangedWeapon: { name: '轻弩', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    armorProficiencies: ['轻甲', '中甲', '盾牌'],
    weaponProficiencies: ['简易武器'],
    startingActions: ['sacred_flame', 'guiding_bolt', 'healing_word', 'cure_wounds'],
    levelUnlocks: {
      3: ['hold_person', 'shatter'],
      5: ['spirit_guardians']
    },
    levelFeatures: {
      1: ['神圣领域觉醒与领域常备神术'],
      2: ['引导神力 Channel Divinity (1次/短休)'],
      3: ['二环神术：人类定身术 & 粉碎音波'],
      4: ['属性值提升或专长选择'],
      5: ['三环核心神术：灵体卫士 Spirit Guardians'],
      6: ['引导神力增至 2 次/短休 & 领域强化']
    },
    lore: '在残破圣徽与灰烬烛火间维持信仰的守夜牧者，既能以真言拉起垂死同伴，亦能召来灵体卫士净除污秽。',
    subclasses: [
      {
        id: 'light_domain',
        parentClassId: 'cleric',
        name: '光明领域 Light Domain',
        shortName: '光明领域',
        nameEn: 'Light Domain',
        icon: ALLOWED_VECTOR_ICONS.FIREBALL,
        unlockLevel: 1,
        resourceKey: 'wardingFlareCharges',
        resourceName: '守御闪光 / 破晓光辉',
        passiveTraits: [
          '守御闪光 Warding Flare：被攻击时用反应绽放强光令攻击者劣势。',
          '光明领域常备法术：额外掌握《燃烧之手》《灼热射线》与《火球术》，并可施展引导神力《破晓光辉》！'
        ],
        levelUnlocks: {
          1: ['burning_hands', 'warding_flare'],
          2: ['radiance_of_the_dawn'],
          3: ['scorching_ray'],
          5: ['fireball']
        },
        lore: '侍奉晨曦与净火之神的光辉祭司，以《破晓光辉》与《火球术》将阴影中的邪祟连同黑油一并焚尽。'
      },
      {
        id: 'tempest_domain',
        parentClassId: 'cleric',
        name: '风暴领域 Tempest Domain',
        shortName: '风暴领域',
        nameEn: 'Tempest Domain',
        icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
        unlockLevel: 1,
        resourceKey: 'channelDivinityCharges',
        resourceName: '毁灭神怒 (雷电满骰)',
        passiveTraits: [
          '重甲与军用武器熟练：风暴领域牧师身披重甲（AC 18）。',
          '毁灭神怒 Destructive Wrath：消耗引导神力令雷鸣或闪电伤害直接取【最大满骰值】爆发！Lv.6 雷霆打击可将受闪电伤害敌人击退 3.0m。'
        ],
        levelUnlocks: {
          1: ['thunderwave', 'tempest_destructive_wrath'],
          3: ['shatter'],
          5: ['lightning_bolt']
        },
        lore: '执掌狂雷与怒涛的重甲战祭，一记满骰《毁灭神怒》便可将涉水渡河的整队敌军电成焦炭。'
      }
    ]
  },

  // ==================== 5. ROGUE (游荡者) ====================
  {
    id: 'rogue',
    name: resolveTerm('class.rogue'),
    nameZh: resolveTerm('class.rogue'),
    shortName: '游荡者',
    nameEn: resolveTerm('class.rogue', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    tags: ['martial', 'stealth', 'skill_expert'],
    hitDie: 8,
    primaryAbility: 'DEX',
    spellcastingAbility: null,
    casterProgression: 'none',
    savingThrows: ['DEX', 'INT'],
    defaultSkills: ['巧手', '隐匿', '欺瞒', '调查'],
    recommendedStats: { STR: 10, DEX: 16, CON: 14, INT: 13, WIS: 12, CHA: 12 },
    baseAC: 15,
    resourceKey: 'sneakAttackDice',
    resourceName: '偷袭骰 (1d6–3d6)',
    meleeWeapon: { name: '细身刺剑', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 1.8 },
    rangedWeapon: { name: '双弦手弩', damageDice: '1d6', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    armorProficiencies: ['轻甲'],
    weaponProficiencies: ['简易武器', '手弩', '刺剑', '短剑'],
    startingActions: ['sneak_attack'],
    levelUnlocks: {
      3: [],
      5: []
    },
    levelFeatures: {
      1: ['技能专精 Expertise & 偷袭 Sneak Attack (+1d6)'],
      2: ['灵巧动作 Cunning Action (附赠疾走/撤离/隐蔽)'],
      3: ['游荡者范型子职觉醒 & 偷袭升至 +2d6'],
      4: ['属性值提升或专长选择'],
      5: ['直觉闪避 Uncanny Dodge (受击伤害减半) & 偷袭 +3d6'],
      6: ['额外技能双倍熟练专精']
    },
    lore: '混迹暗巷与行会货栈的撬锁人与密探，凭《灵巧动作》穿梭阴影，一击刺穿破绽。',
    subclasses: [
      {
        id: 'thief',
        parentClassId: 'rogue',
        name: '盗贼 Thief',
        shortName: '盗贼',
        nameEn: 'Thief',
        icon: ALLOWED_VECTOR_ICONS.HIDE,
        unlockLevel: 3,
        passiveTraits: [
          '快手 Fast Hands：每回合拥有【2 个附赠动作】！可在同一回合内连续完成隐蔽、疾走、蘸取、跳跃或推击！',
          '二楼行者 Second-Story Work：攀爬与跳跃距离显著提升，坠落抗衡更稳健。'
        ],
        levelUnlocks: {
          1: [],
          3: []
        },
        lore: `${resolveTerm('city.dawncrest')}与${resolveTerm('region.seven_river_vales')}暗巷里最滑不留手的飞贼，双附赠动作《快手》令其机动性与连招冠绝全场。`
      },
      {
        id: 'assassin',
        parentClassId: 'rogue',
        name: '刺客 Assassin',
        shortName: '刺客',
        nameEn: 'Assassin',
        icon: ALLOWED_VECTOR_ICONS.SWORD,
        unlockLevel: 3,
        passiveTraits: [
          '暗杀 Assassinate：对尚未在首轮行动的敌人发起攻击自动获得优势；对受突袭或未察觉目标的任何命中【必定暴击】！'
        ],
        levelUnlocks: {
          1: ['assassinate_ambush'],
          3: ['assassinate_ambush']
        },
        lore: '淬毒短刃只出鞘一次的无声死神，抢占先攻后首轮必暴偷袭足以瞬秒敌方施法主脑。'
      },
      {
        id: 'subclass_true_eye_relic_appraiser',
        parentClassId: 'rogue',
        compatibleClassIds: ['rogue', 'bard'],
        name: '洞微遗物鉴定师',
        shortName: '真眼万象鉴定师',
        nameEn: 'True-Eye Relic Appraiser',
        icon: ALLOWED_VECTOR_ICONS.D20,
        unlockLevel: 3,
        isekaiOrigin: true,
        spellcastingAbility: 'INT',
        casterProgression: 'third',
        resourceKey: 'trueEyeAppraisalCharges',
        resourceName: '万象真眼洞悉 (3次/短休)',
        passiveTraits: [
          '真眼破伪与遗物直觉：一眼看破寄居蟹宝箱怪、拟态砖甲虫与诅咒遗物真名，迷宫机关解除、撬锁与调查检定常驻 +4 且自动享有优势！',
          '魔核要害标定：被你以真眼锁定的目标无法隐形，全队对其暴击率与偷袭命中显著提升。'
        ],
        levelUnlocks: {
          1: ['true_eye_weakness_expose', 'spell_true_eye_divination', 'spell_spatial_pocket_retrieve'],
          3: ['true_eye_weakness_expose', 'spell_silver_mirror_aegis'],
          5: ['spell_living_armor_shell_requiem']
        },
        lore: '天生拥有异界【万物鉴定真眼】的秘宝猎人与博学者，世间无不可解之机关，亦无能逃过其法眼的宝箱怪与魔核破绽。'
      }
    ]
  },

  // ==================== 6. WARLOCK (邪术师) ====================
  {
    id: 'warlock',
    name: resolveTerm('class.warlock'),
    nameZh: resolveTerm('class.warlock'),
    shortName: '邪术师',
    nameEn: resolveTerm('class.warlock', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    tags: ['arcane', 'pact_caster', 'eldritch'],
    hitDie: 8,
    primaryAbility: 'CHA',
    spellcastingAbility: 'CHA',
    casterProgression: 'pact',
    savingThrows: ['WIS', 'CHA'],
    defaultSkills: ['欺瞒', '奥术'],
    recommendedStats: { STR: 8, DEX: 14, CON: 14, INT: 12, WIS: 10, CHA: 16 },
    baseAC: 14,
    resourceKey: 'pactSlots',
    resourceName: '契约法术位 (短休恢复)',
    meleeWeapon: { name: '契约短刃', damageDice: '1d6', ability: 'DEX', damageType: 'Piercing', range: 1.8 },
    rangedWeapon: { name: '轻弩', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    armorProficiencies: ['轻甲'],
    weaponProficiencies: ['简易武器'],
    startingActions: ['eldritch_blast', 'hex', 'hellish_rebuke', 'poison_spray'],
    levelUnlocks: {
      3: ['misty_step', 'cloud_of_daggers', 'hold_person', 'shatter'],
      5: ['fireball']
    },
    levelFeatures: {
      1: ['异界宗主立约 & 契约魔法 Pact Magic'],
      2: ['魔能祈唤：苦痛魔能爆 (+CHA 伤害) & 斥力魔能爆 (击退 2.5m)'],
      3: ['魔契恩泽（刃之魔契 / 链之魔契 / 书之魔契）& 二环契约位'],
      4: ['属性值提升或专长选择'],
      5: ['三环高阶契约位 & 双束魔能爆 (2d10)'],
      6: ['宗主六级赐福（黑暗魔君的幸运 / 熵能护盾）']
    },
    lore: '与深渊旧主或星界残响立下密约的施法者，契约法术位只需一次短休便可重燃，魔能爆可将强敌轰落深涧。',
    subclasses: [
      {
        id: 'fiend',
        parentClassId: 'warlock',
        name: '邪魔宗主 The Fiend',
        shortName: '邪魔宗主',
        nameEn: 'The Fiend',
        icon: ALLOWED_VECTOR_ICONS.FIREBALL,
        unlockLevel: 1,
        passiveTraits: [
          '黑暗魔君的祝福：每当你将一名敌军生命值降至 0 时，立即获得等同于 邪术师等级 + 魅力修正 的临时生命值！',
          '炼狱扩展法术：掌握《燃烧之手》《灼热射线》与《火球术》。'
        ],
        levelUnlocks: {
          1: ['burning_hands', 'dark_ones_blessing_blast'],
          3: ['scorching_ray'],
          5: ['fireball']
        },
        lore: '与灰烬裂隙缔结烬渊古约的契约者，在收割强敌的同时不断汲取滚烫余烬护盾。'
      },
      {
        id: 'great_old_one',
        parentClassId: 'warlock',
        name: '旧日支配者 The Great Old One',
        shortName: '旧日支配者',
        nameEn: 'The Great Old One',
        icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
        unlockLevel: 1,
        passiveTraits: [
          '致命提醒 Mortal Reminder：每当你的攻击掷骰达成暴击时，目标及其周身 3.0m 敌军须进行感知豁免，失败则陷入恐慌！',
          '星界精神侵蚀：掌握《恶言相加》《不谐低语》与《旧日支配者恐慌凝视》。'
        ],
        levelUnlocks: {
          1: ['vicious_mockery', 'dissonant_whispers', 'mortal_reminder_gaze'],
          3: ['hold_person']
        },
        lore: '倾听遥远星海盲目呓语的秘术师，每一次魔能爆暴击都会在敌群心智中掀起不可名状的恐慌。'
      }
    ]
  },

  // ==================== 7. PALADIN (圣武士 — NEW!) ====================
  {
    id: 'paladin',
    name: resolveTerm('class.paladin'),
    nameZh: resolveTerm('class.paladin'),
    shortName: '圣武士',
    nameEn: resolveTerm('class.paladin', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    tags: ['martial', 'divine', 'half_caster', 'frontline', 'smite'],
    hitDie: 10,
    primaryAbility: 'STR',
    spellcastingAbility: 'CHA',
    casterProgression: 'half',
    savingThrows: ['WIS', 'CHA'],
    defaultSkills: ['游说', '宗教', '威吓'],
    recommendedStats: { STR: 16, DEX: 10, CON: 14, INT: 8, WIS: 12, CHA: 16 },
    baseAC: 18, // 链甲 + 纹章重盾
    resourceKey: 'layOnHandsPool',
    resourceName: '圣疗池 & 引导神誓',
    meleeWeapon: { name: '白银誓约长剑', damageDice: '1d8', ability: 'STR', damageType: 'Slashing', range: 1.8 },
    rangedWeapon: { name: '投枪', damageDice: '1d6', ability: 'STR', damageType: 'Piercing', range: 12.0 },
    armorProficiencies: ['轻甲', '中甲', '重甲', '盾牌'],
    weaponProficiencies: ['简易武器', '军用武器'],
    grantsExtraAttackAt: 5,
    startingActions: ['lay_on_hands', 'divine_smite', 'cure_wounds'],
    levelUnlocks: {
      2: ['divine_smite', 'guiding_bolt'],
      3: ['hold_person'],
      5: ['spirit_guardians'],
      6: ['aura_of_protection_pulse']
    },
    levelFeatures: {
      1: ['神圣感知 & 圣疗术 Lay on Hands (等级×5 治疗池)'],
      2: ['至圣斩 Divine Smite (+2d8 光耀爆发) & 战斗风格'],
      3: ['神圣誓言觉醒 & 引导神力 Channel Divinity'],
      4: ['属性值提升或专长选择'],
      5: ['额外攻击 Extra Attack (双发至圣斩爆发)'],
      6: ['守护灵光 Aura of Protection (3.0m 内全队全豁免 +CHA)']
    },
    lore: '以不灭誓言铸就圣光的重甲骑士，一记灌注法术位的《至圣斩》便能在深渊邪魔胸膛炸开璀璨金芒。',
    subclasses: [
      {
        id: 'oath_of_devotion',
        parentClassId: 'paladin',
        name: '奉献之誓 Oath of Devotion',
        shortName: '奉献之誓',
        nameEn: 'Oath of Devotion',
        icon: ALLOWED_VECTOR_ICONS.SHIELD,
        unlockLevel: 1,
        resourceKey: 'channelDivinityCharges',
        resourceName: '引导神誓：神圣武器',
        passiveTraits: [
          '神圣武器 Sacred Weapon：引导神力令兵刃附加 +魅力修正命中与 +1d4 光耀伤害，照亮幽暗战线。'
        ],
        levelUnlocks: {
          1: ['sacred_weapon'],
          3: ['sacred_flame']
        },
        lore: '恪守公义、怜悯与荣耀的白银圣骑士，手中长剑既是庇护弱者的盾墙，亦是涤荡邪祟的晨星。'
      },
      {
        id: 'oath_of_vengeance',
        parentClassId: 'paladin',
        name: '复仇之誓 Oath of Vengeance',
        shortName: '复仇之誓',
        nameEn: 'Oath of Vengeance',
        icon: ALLOWED_VECTOR_ICONS.SWORD,
        unlockLevel: 1,
        resourceKey: 'channelDivinityCharges',
        resourceName: '引导神誓：仇敌誓言',
        passiveTraits: [
          '仇敌誓言 Vow of Enmity：附赠动作宣判宿敌，对其所有攻击持续获得优势，大幅提升《至圣斩》暴击率！',
          '誓言追猎法术：额外掌握《猎人印记》《迷踪步》与《人类定身术》。'
        ],
        levelUnlocks: {
          1: ['vow_of_enmity', 'hunters_mark'],
          3: ['misty_step', 'hold_person']
        },
        lore: '以以血还血讨伐大恶的灰烬审判官，为斩断祸首绝不留情，《仇敌誓言》配双发《至圣斩》无人能挡。'
      },
      {
        id: 'subclass_holy_sword_covenant_hero',
        parentClassId: 'paladin',
        name: '晓光圣剑誓卫',
        shortName: '晓光圣剑誓约勇者',
        nameEn: 'Holy-Sword Covenant Hero',
        icon: ALLOWED_VECTOR_ICONS.CROWN,
        unlockLevel: 1,
        isekaiOrigin: true,
        resourceKey: 'dawnHeroicCovenantCharges',
        resourceName: '晓光圣剑誓约 (2次/短休)',
        passiveTraits: [
          '破邪晓光追击：攻击魔王军干部（如无头骑士杜拉汉）、亡灵邪魔与狂暴首领时，圣剑自动迸发 +1d8 破邪晓光追击！',
          '蚀日净瘴灵光：周身 4.5m 内全队免疫【魔王蚀日绯红瘴雾】侵蚀，并常驻获得黯蚀抗性。'
        ],
        levelUnlocks: {
          1: ['dawn_covenant_heroic_pursuit', 'aegis_against_eclipse_miasma'],
          3: ['spell_silver_mirror_aegis', 'spell_almiraj_gale_blink_step'],
          5: ['spell_holy_sword_dawn_breaker']
        },
        lore: '受异界晓光圣剑拣选的誓约勇者，即便魔王蚀日令天地陷入绯红瘴雾，其剑锋所指之处亦必重现破晓晴空。'
      }
    ]
  },

  // ==================== 8. BARBARIAN (野蛮人 — NEW!) ====================
  {
    id: 'barbarian',
    name: resolveTerm('class.barbarian'),
    nameZh: resolveTerm('class.barbarian'),
    shortName: '野蛮人',
    nameEn: resolveTerm('class.barbarian', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    tags: ['martial', 'frontline', 'rage', 'high_hp'],
    hitDie: 12,
    primaryAbility: 'STR',
    spellcastingAbility: null,
    casterProgression: 'none',
    savingThrows: ['STR', 'CON'],
    defaultSkills: ['运动', '威吓', '察觉'],
    recommendedStats: { STR: 16, DEX: 14, CON: 16, INT: 8, WIS: 12, CHA: 8 },
    baseAC: 15, // 无甲防御 10 + DEX(2) + CON(3)
    unarmoredDefense: '10+DEX+CON',
    resourceKey: 'rageCharges',
    resourceName: '狂暴次数',
    meleeWeapon: { name: '寒铁巨斧', damageDice: '1d12', ability: 'STR', damageType: 'Slashing', range: 1.8 },
    rangedWeapon: { name: '重投斧', damageDice: '1d6', ability: 'STR', damageType: 'Slashing', range: 10.0 },
    armorProficiencies: ['轻甲', '中甲', '盾牌', '无甲防御(10+DEX+CON)'],
    weaponProficiencies: ['简易武器', '军用武器'],
    grantsExtraAttackAt: 5,
    startingActions: ['barbarian_rage', 'cleave_strike'],
    levelUnlocks: {
      2: ['reckless_attack'],
      3: [],
      5: []
    },
    levelFeatures: {
      1: ['狂暴 Rage (物理伤害减半 +2 近战伤害) & 无甲防御 (10+DEX+CON)'],
      2: ['鲁莽攻击 Reckless Attack (近战必获优势) & 险境感知 (敏捷豁免优势)'],
      3: ['原初道途子职觉醒 & 狂暴次数增至 3 次'],
      4: ['属性值提升或专长选择'],
      5: ['额外攻击 Extra Attack & 快速移动 (+3.0m 基础移速)'],
      6: ['道途六级图腾/无思怒火专精 & 狂暴次数增至 4 次']
    },
    lore: '自霜松雪岭踏出的豪迈狂战勇士，以 d12 雄浑体魄与《狂暴》硬扛刀剑洪流，借《鲁莽攻击》一斧劈碎重甲。',
    subclasses: [
      {
        id: 'berserker',
        parentClassId: 'barbarian',
        name: '狂战士道途 Path of the Berserker',
        shortName: '狂战士',
        nameEn: 'Berserker',
        icon: ALLOWED_VECTOR_ICONS.SWORD,
        unlockLevel: 3,
        passiveTraits: [
          '狂乱 Frenzy：狂暴期间可借附赠动作施展《狂乱斩》额外劈出一记满额巨斧重击！',
          '无思怒火（Lv.6）：狂暴期间完全免疫魅惑与恐慌。'
        ],
        levelUnlocks: {
          1: ['frenzied_strike'],
          3: ['frenzied_strike']
        },
        lore: '将痛觉尽数化为杀意的血怒猛士，一旦开启狂暴便可每回合连劈三斧横扫千军。'
      },
      {
        id: 'wildheart',
        parentClassId: 'barbarian',
        name: '野性之心 Path of the Wildheart',
        shortName: '野性之心',
        nameEn: 'Wildheart',
        icon: ALLOWED_VECTOR_ICONS.SHIELD,
        unlockLevel: 3,
        passiveTraits: [
          '熊灵之心 Bear Heart：开启狂暴时获得除心灵伤害外的【全属性伤害抗性】（火焰、闪电、冷冻、毒素、光耀、力场及物理全部减半）！',
          '熊灵咆哮：狂暴中可用附赠动作自愈并震慑周围敌军。'
        ],
        levelUnlocks: {
          1: ['wildheart_bear_roar'],
          3: ['wildheart_bear_roar']
        },
        lore: '与荒野巨熊图腾共鸣的不朽壁垒，即便站在火球爆心与雷霆积水中亦能屹立不倒。'
      }
    ]
  },

  // ==================== 9. BARD (吟游诗人 — NEW!) ====================
  {
    id: 'bard',
    name: resolveTerm('class.bard'),
    nameZh: resolveTerm('class.bard'),
    shortName: '吟游诗人',
    nameEn: resolveTerm('class.bard', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.SCROLL,
    tags: ['arcane', 'full_caster', 'support', 'charisma'],
    hitDie: 8,
    primaryAbility: 'CHA',
    spellcastingAbility: 'CHA',
    casterProgression: 'full',
    savingThrows: ['DEX', 'CHA'],
    defaultSkills: ['游说', '欺瞒', '察觉', '洞悉'],
    recommendedStats: { STR: 8, DEX: 15, CON: 14, INT: 12, WIS: 10, CHA: 16 },
    baseAC: 14,
    resourceKey: 'bardicInspirationCharges',
    resourceName: '诗人激励骰',
    meleeWeapon: { name: '银弦细刺剑', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 1.8 },
    rangedWeapon: { name: '精工手弩', damageDice: '1d6', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    armorProficiencies: ['轻甲'],
    weaponProficiencies: ['简易武器', '手弩', '长剑', '刺剑', '短剑'],
    startingActions: ['bardic_inspiration', 'vicious_mockery', 'healing_word', 'dissonant_whispers', 'thunderwave', 'sleep'],
    levelUnlocks: {
      3: ['hold_person', 'shatter', 'cloud_of_daggers'],
      5: []
    },
    levelFeatures: {
      1: ['诗人激励 Bardic Inspiration (+1d6) & 完整音律施法'],
      2: ['万事通 Jack of All Trades (未熟练检定 +半熟练) & 休憩曲 (+1d6 短休恢复)'],
      3: ['诗人学院子职觉醒 & 技能双倍专精'],
      4: ['属性值提升或专长选择'],
      5: ['激励源泉 Font of Inspiration (诗人激励升至 +1d8 且短休全部恢复)'],
      6: ['反魅惑曲 Countercharm & 学院六级绝学']
    },
    lore: '游走于酒馆暗桩与古战场遗迹的歌者，一句《治愈真言》可挽救同伴，一声《恶言相加》便令强敌失手。',
    subclasses: [
      {
        id: 'college_of_lore',
        parentClassId: 'bard',
        name: '逸闻学院 College of Lore',
        shortName: '逸闻学院',
        nameEn: 'College of Lore',
        icon: ALLOWED_VECTOR_ICONS.SCROLL,
        unlockLevel: 3,
        passiveTraits: [
          '切言 Cutting Words：用反应消耗诗人激励削减敌方攻击检定与伤害！',
          '额外魔法奥秘（Lv.6）：跨职业偷师掌握《火球术》与《灵体卫士》！'
        ],
        levelUnlocks: {
          1: ['cutting_words'],
          3: ['cutting_words'],
          6: ['fireball', 'spirit_guardians']
        },
        lore: '通晓诸国秘史与禁忌真名的博学诗哲，既能以辛辣切言瓦解杀招，亦能跨界施展塑能火球。'
      },
      {
        id: 'college_of_swords',
        parentClassId: 'bard',
        name: '剑刃学院 College of Swords',
        shortName: '剑刃学院',
        nameEn: 'College of Swords',
        icon: ALLOWED_VECTOR_ICONS.SWORD,
        unlockLevel: 3,
        grantsExtraAttackAt: 6,
        passiveTraits: [
          '中甲熟练与剑舞大师：基础护甲提升至 16，可将诗人激励化为《剑舞挥砍》同时提高挥砍杀伤与自身 AC！',
          '额外攻击（Lv.6）：剑刃学院在六级解锁每动作两次武器斩击。'
        ],
        levelUnlocks: {
          1: ['blade_flourish'],
          3: ['blade_flourish']
        },
        lore: '将剑锋破风声化作战歌的潇洒剑客，攻守一体的防御剑舞令其在刀尖起舞而毫发无伤。'
      }
    ]
  },

  // ==================== 10. DRUID (德鲁伊 — NEW! 3D WILD SHAPE!) ====================
  {
    id: 'druid',
    name: resolveTerm('class.druid'),
    nameZh: resolveTerm('class.druid'),
    shortName: '德鲁伊',
    nameEn: resolveTerm('class.druid', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    tags: ['divine', 'nature', 'full_caster', 'wild_shape', 'shapeshifter'],
    hitDie: 8,
    primaryAbility: 'WIS',
    spellcastingAbility: 'WIS',
    casterProgression: 'full',
    savingThrows: ['INT', 'WIS'],
    defaultSkills: ['察觉', '医术', '洞悉'],
    recommendedStats: { STR: 10, DEX: 14, CON: 15, INT: 10, WIS: 16, CHA: 10 },
    baseAC: 16, // 铁木皮甲 + 橡木盾 + DEX
    resourceKey: 'wildShapeCharges',
    resourceName: '荒野形态 (2次/短休)',
    meleeWeapon: { name: '铁橡木弯刀', damageDice: '1d8', ability: 'WIS', damageType: 'Slashing', range: 1.8 },
    rangedWeapon: { name: '投石索', damageDice: '1d4', ability: 'DEX', damageType: 'Bludgeoning', range: 12.0 },
    armorProficiencies: ['轻甲', '中甲(非金属)', '木盾'],
    weaponProficiencies: ['木棒', '匕首', '弯刀', '法杖', '投石索'],
    startingActions: ['poison_spray', 'thunderwave', 'healing_word', 'cure_wounds', 'wild_shape_direwolf'],
    levelUnlocks: {
      2: ['wild_shape_direwolf', 'wild_shape_owlbear'],
      3: ['spike_growth', 'moonbeam', 'hold_person'],
      5: ['lightning_bolt']
    },
    levelFeatures: {
      1: ['德鲁伊语 & 自然原初施法 (铁橡棍以感知驱动近战)'],
      2: ['荒野形态 Wild Shape (2次/短休，实时 3D 模型化为恐狼/枭熊并获独立血条) & 德鲁伊结社'],
      3: ['二环自然控场：荆棘丛生 Spike Growth & 月华之光 Moonbeam'],
      4: ['荒野形态体魄强化 & 属性值提升/专长'],
      5: ['三环天象神威：召雷闪电束'],
      6: ['结社六级蜕变（原始魔法兽爪 / 大地行者）']
    },
    lore: '倾听霜松林海与地下暗河脉搏的荒野守望者，既能铺开荆棘与月华封锁峡谷，亦能瞬间化作咆哮枭熊扑碎敌阵。',
    subclasses: [
      {
        id: 'circle_of_the_moon',
        parentClassId: 'druid',
        name: '月之结社 Circle of the Moon',
        shortName: '月之结社',
        nameEn: 'Circle of the Moon',
        icon: ALLOWED_VECTOR_ICONS.ANVIL,
        unlockLevel: 2,
        passiveTraits: [
          '战斗荒野形态 Combat Wild Shape：施展《荒野形态：枭熊》与《荒野形态：恐狼》仅消耗【附赠动作】，变形当回合即可立刻挥爪撕裂或跳砸敌群！',
          '原始打击（Lv.6）：兽形态巨爪与利齿视为魔法攻击，无视非魔法物理抗性。'
        ],
        levelUnlocks: {
          1: ['wild_shape_owlbear', 'wild_shape_direwolf'],
          2: ['wild_shape_owlbear', 'wild_shape_direwolf']
        },
        lore: '承沐银月野性本源的变形宗师，眨眼间由持杖智者化为千钧铁羽枭熊从高崖轰然扑落。'
      },
      {
        id: 'circle_of_the_land',
        parentClassId: 'druid',
        name: '大地结社 Circle of the Land',
        shortName: '大地结社',
        nameEn: 'Circle of the Land',
        icon: ALLOWED_VECTOR_ICONS.FROST,
        unlockLevel: 2,
        resourceKey: 'naturalRecoveryCharges',
        resourceName: '自然恢复',
        passiveTraits: [
          '自然恢复 Natural Recovery：每次长休可恢复法术环位，施法续航媲美奥术大法师。',
          '山岳与森林结社常备法术：额外掌握《迷踪步》《荆棘丛生》与《闪电束》；Lv.6 大地行者无视非魔法困难地形。'
        ],
        levelUnlocks: {
          1: ['natural_recovery', 'ray_of_frost'],
          2: ['natural_recovery'],
          3: ['misty_step', 'spike_growth'],
          5: ['lightning_bolt']
        },
        lore: '守护古石环与山川灵脉的自然祭司，借地脉回流源源不断降下荆棘、寒霜与天雷。'
      }
    ]
  },

  // ==================== 11. MONK (武僧 — NEW!) ====================
  {
    id: 'monk',
    name: resolveTerm('class.monk'),
    nameZh: resolveTerm('class.monk'),
    shortName: '武僧',
    nameEn: resolveTerm('class.monk', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
    tags: ['martial', 'unarmed', 'ki', 'mobility', 'control'],
    hitDie: 8,
    primaryAbility: 'DEX',
    spellcastingAbility: null,
    casterProgression: 'none',
    savingThrows: ['STR', 'DEX'],
    defaultSkills: ['运动', '隐匿', '洞悉'],
    recommendedStats: { STR: 12, DEX: 16, CON: 14, INT: 10, WIS: 16, CHA: 8 },
    baseAC: 16, // 无甲防御 10 + DEX(3) + WIS(3)
    unarmoredDefense: '10+DEX+WIS',
    resourceKey: 'kiPoints',
    resourceName: '气（Ki，短休恢复）',
    meleeWeapon: { name: '真气拳脚', damageDice: '1d6', ability: 'DEX', damageType: 'Bludgeoning', range: 1.8 },
    rangedWeapon: { name: '飞镖', damageDice: '1d4', ability: 'DEX', damageType: 'Piercing', range: 12.0 },
    armorProficiencies: ['无甲防御(10+DEX+WIS)'],
    weaponProficiencies: ['简易武器', '短剑', '武僧徒手武艺'],
    grantsExtraAttackAt: 5,
    startingActions: ['flurry_of_blows'],
    levelUnlocks: {
      2: ['flurry_of_blows', 'step_of_the_wind'],
      3: [],
      5: ['stunning_strike'],
      6: []
    },
    levelFeatures: {
      1: ['无甲防御 (10+DEX+WIS) & 武艺 Martial Arts (敏捷驱动 1d6 拳脚)'],
      2: ['气 Ki (等同等级，短休全满)：疾风连击 Flurry of Blows 2×(1d6+DEX) & 乘风步 & 无甲移动 (+3.0m)'],
      3: ['武道宗派觉醒 & 拨挡飞弹 Deflect Missiles'],
      4: ['缓落术 Slow Fall & 属性值提升/专长'],
      5: ['额外攻击 Extra Attack & 震慑拳 Stunning Strike (体质豁免否则跳过回合)'],
      6: ['真气击 Ki-Empowered Strikes (徒手视为魔法武器) & 宗派六级身法']
    },
    lore: '苦修内息与筋骨极境的沉钟苦行僧，无需寸铁甲胄，凭疾风双拳与《震慑拳》便可封死巨魔咽喉。',
    subclasses: [
      {
        id: 'way_of_open_hand',
        parentClassId: 'monk',
        name: '散打宗 Way of the Open Hand',
        shortName: '散打宗',
        nameEn: 'Way of the Open Hand',
        icon: ALLOWED_VECTOR_ICONS.D20,
        unlockLevel: 3,
        passiveTraits: [
          '散打技巧 Open Hand Technique：每当《疾风连击》命中敌人时，自动迫使其进行豁免——敏捷豁免失败直接摔倒在地，力量豁免失败被震飞 3.5m（可轰落悬崖）！',
          '混元体（Lv.6）：附赠动作自愈 3×等级生命值并回气。'
        ],
        levelUnlocks: {
          1: ['flurry_of_blows'],
          3: ['flurry_of_blows'],
          6: ['wholeness_of_body']
        },
        lore: '臻至刚柔并济之境的拳法大家，一记疾风双掌既能震碎护心镜，亦能将桥上强敌凌空轰入深谷。'
      },
      {
        id: 'way_of_shadow',
        parentClassId: 'monk',
        name: '暗影宗 Way of Shadow',
        shortName: '暗影宗',
        nameEn: 'Way of Shadow',
        icon: ALLOWED_VECTOR_ICONS.HIDE,
        unlockLevel: 3,
        passiveTraits: [
          '暗影步 Shadow Step：零气耗附赠动作瞬移 18.0m 至阴影高台，并令下一次近战或震慑拳自动获得优势！'
        ],
        levelUnlocks: {
          1: ['shadow_step'],
          3: ['shadow_step'],
          6: ['shadow_step']
        },
        lore: '隐于残垣夜影的禅门影卫，瞬息跨越十八米直取后排法师，一记带优势的《震慑拳》令敌手连吟唱都来不及吐出。'
      }
    ]
  },

  // ==================== 12. SORCERER (术士 — NEW!) ====================
  {
    id: 'sorcerer',
    name: resolveTerm('class.sorcerer'),
    nameZh: resolveTerm('class.sorcerer'),
    shortName: '术士',
    nameEn: resolveTerm('class.sorcerer', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
    tags: ['arcane', 'full_caster', 'metamagic', 'charisma'],
    hitDie: 6,
    primaryAbility: 'CHA',
    spellcastingAbility: 'CHA',
    casterProgression: 'full',
    savingThrows: ['CON', 'CHA'],
    defaultSkills: ['奥术', '游说', '威吓'],
    recommendedStats: { STR: 8, DEX: 14, CON: 14, INT: 10, WIS: 10, CHA: 16 },
    baseAC: 13,
    resourceKey: 'sorceryPoints',
    resourceName: '术法点 (Sorcery Points)',
    meleeWeapon: { name: '龙晶短匕', damageDice: '1d4', ability: 'DEX', damageType: 'Piercing', range: 1.8 },
    rangedWeapon: { name: '轻弩', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    armorProficiencies: ['血脉护体'],
    weaponProficiencies: ['匕首', '法杖', '轻弩'],
    startingActions: [
      'fire_bolt',
      'ray_of_frost',
      'magic_missile',
      'burning_hands',
      'thunderwave',
      'shield_reaction',
      'metamagic_twinned'
    ],
    levelUnlocks: {
      2: ['metamagic_twinned'],
      3: ['metamagic_quickened', 'scorching_ray', 'misty_step', 'shatter', 'hold_person'],
      5: ['fireball', 'lightning_bolt']
    },
    levelFeatures: {
      1: ['术法起源血脉觉醒 & 体质豁免熟练 (天生稳固专注)'],
      2: ['魔力源泉 Font of Magic (术法点 = 术士等级)'],
      3: ['超魔 Metamagic：成双法术 Twinned Spell & 瞬发法术 Quickened Spell'],
      4: ['属性值提升或专长选择'],
      5: ['三环天灾奥术：火球术 & 闪电束 (可配合瞬发超魔单回合双轰)'],
      6: ['起源六级血脉升华（龙族元素亲和 +CHA / 风暴之心雷鸣脉冲）']
    },
    lore: '无需死记古卷、血管中直接奔涌着远古巨龙或天穹雷暴本源的天生施法者，凭《超魔》打破施法动作铁律。',
    subclasses: [
      {
        id: 'draconic_bloodline',
        parentClassId: 'sorcerer',
        name: '龙族血脉 Draconic Bloodline',
        shortName: '龙族血脉',
        nameEn: 'Draconic Bloodline',
        icon: ALLOWED_VECTOR_ICONS.FIREBALL,
        unlockLevel: 1,
        unarmoredDefense: '13+DEX',
        passiveTraits: [
          '龙族韧性 Draconic Resilience：无需施展法师护甲，细密龙鳞令基础无甲 AC 恒为 13 + 敏捷修正，且每级最大生命值额外 +1！',
          '元素亲和（Lv.6）：施展火焰法术时所有命中目标额外承受 +魅力修正火焰伤害，并获得火焰抗性。'
        ],
        levelUnlocks: {
          1: ['burning_hands'],
          3: ['scorching_ray', 'metamagic_quickened'],
          5: ['fireball']
        },
        lore: '承袭赤红古龙血裔的炎脉术士，龙鳞护体、血厚耐战，瞬发双火球的烈焰威能令寻常学派法师望尘莫及。'
      },
      {
        id: 'storm_sorcery',
        parentClassId: 'sorcerer',
        name: '风暴术法 Storm Sorcery',
        shortName: '风暴术法',
        nameEn: 'Storm Sorcery',
        icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
        unlockLevel: 1,
        passiveTraits: [
          '风暴狂风 Tempestuous Magic：可借附赠动作施展《风暴飞行跃迁》御风飞掠 6.0m 且完全不触发借机攻击！',
          '风暴之心（Lv.6）：获得闪电与雷鸣双重伤害抗性，且风暴跃迁与雷电法术附带周身雷弧反震。'
        ],
        levelUnlocks: {
          1: ['tempestuous_flight', 'thunderwave'],
          3: ['shatter', 'metamagic_quickened'],
          5: ['lightning_bolt']
        },
        lore: '降生于元素气旋之夜的驭风者，施法后借狂风飘然掠上高桥断崖，俯瞰脚下雷霆撕裂敌群。'
      }
    ]
  }
];

const _expandedClassesObj = {};
const _expandedSubclassesObj = {};

for (const cfg of RAW_CLASS_CONFIGS) {
  const clsInst = defineExpandedClass(cfg);
  _expandedClassesObj[clsInst.id] = clsInst;
  for (const sub of clsInst.subclasses) {
    _expandedSubclassesObj[sub.id] = {
      ...sub,
      parentClassId: clsInst.id,
      parentClassName: clsInst.shortName
    };
  }
}

// Non-enumerable iterator so both `EXPANDED_CLASSES.paladin` and `for (const cls of EXPANDED_CLASSES)` work!
Object.defineProperty(_expandedClassesObj, Symbol.iterator, {
  enumerable: false,
  configurable: false,
  value: function* iterateExpandedClasses() {
    for (const key of Object.keys(_expandedClassesObj)) {
      yield _expandedClassesObj[key];
    }
  }
});

export const EXPANDED_CLASSES = Object.freeze(_expandedClassesObj);
export const EXPANDED_CLASS_LIST = Object.freeze(Object.values(_expandedClassesObj));
export const EXPANDED_SUBCLASSES_BY_ID = Object.freeze(_expandedSubclassesObj);
export const ISEKAI_SUBCLASSES_V18 = Object.freeze([
  EXPANDED_SUBCLASSES_BY_ID.subclass_dungeon_ecological_gourmet,
  EXPANDED_SUBCLASSES_BY_ID.subclass_otherworld_astrolabe_savant,
  EXPANDED_SUBCLASSES_BY_ID.subclass_true_eye_relic_appraiser,
  EXPANDED_SUBCLASSES_BY_ID.subclass_holy_sword_covenant_hero
]);

// ============================================================================
// 4. EXPANDED FEATS (16 Canonical D&D 5e / BG3 Tactical Feats)
// ============================================================================

const WAVE3_CORE_EXPANDED_FEATS = {
  ...DND5E_FEATS,
  sentinel: {
    id: 'sentinel',
    name: '哨兵',
    enName: 'Sentinel',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    shortEffect: '借机攻击命中令目标移速归零，无视敌方撤离。',
    description:
      '铁壁封锁大师：即使敌军施展《撤离》离开你的触及范围仍会触发借机攻击；且每当你的借机攻击命中敌人时，该敌人本回合剩余移动速度立即降至 0。',
    modifiers: {
      ignoreDisengageOnOA: true,
      oaStopsMovement: true
    }
  },
  polearm_master: {
    id: 'polearm_master',
    name: '长柄武器大师',
    enName: 'Polearm Master',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    shortEffect: '近战触及增至 2.4m，敌军踏入触及范围即触发借机攻击。',
    description:
      '精通长戟、长杖与重长兵：近战交锋距离延伸至 2.4m，当敌军主动踏入你的武器触及范围时立即触发一次借机攻击。',
    modifiers: {
      meleeReachBonus: 0.6,
      enterReachTriggersOA: true
    }
  },
  tavern_brawler: {
    id: 'tavern_brawler',
    name: '酒馆殴斗者',
    enName: 'Tavern Brawler',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    shortEffect: '力量或体质 +1，徒手拳脚与德鲁伊荒野兽爪命中及伤害附加双倍力量修正！',
    description:
      `${resolveTerm('city.dawncrest')}酒馆肉搏专长：力量或体质提升 +1（上限 20）；当你进行武僧徒手打击、推击或处于德鲁伊《荒野形态》挥爪撕咬时，攻击检定与伤害额外再加一次力量调整值！`,
    modifiers: {
      abilityBoost: { STR: 1 },
      doubleStrOnUnarmedAndWildShape: true
    }
  },
  mobile: {
    id: 'mobile',
    name: '机动',
    enName: 'Mobile',
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    shortEffect: '基础移动速度 +3.0m，出招后脱离目标免受借机攻击。',
    description:
      '疾如山风：基础移动速度永久提升 +3.0m，《疾走》期间完全无视困难地形，且对目标发起过近战攻击的当回合离开其身边不会触发借机攻击。',
    modifiers: {
      speedBonusMeters: 3.0,
      freeDisengageOnAttackedTarget: true
    }
  },
  inspiring_leader: {
    id: 'inspiring_leader',
    name: '激励领袖',
    enName: 'Inspiring Leader',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    shortEffect: '每次短休或长休后赋予全队 等级 + 魅力修正 点临时生命值。',
    description:
      '振奋军心的战前誓师：每次完成短休或长休后，全队所有伙伴自动获得等同于 你的角色等级 + 魅力调整值（至少 3 点）的临时生命护盾。',
    modifiers: {
      restPartyTempHpFormula: 'level_plus_cha'
    }
  },
  resilient_con: {
    id: 'resilient_con',
    name: '坚韧：体质',
    enName: 'Resilient: Constitution',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    shortEffect: '体质 +1，并获得体质豁免检定熟练项。',
    description:
      '千锤百炼的抗打击体魄：体质属性 +1（上限 20），并永久获得体质豁免熟练加值，大幅提升施法者维持专注及抵御毒素、震慑与寒霜的能力。',
    modifiers: {
      abilityBoost: { CON: 1 },
      grantSaveProficiency: 'CON'
    }
  },
  spell_sniper: {
    id: 'spell_sniper',
    name: '法术狙击手',
    enName: 'Spell Sniper',
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    shortEffect: '远程攻击法术射程 +9.0m、暴击阈值降至 19-20，且额外习得《魔能爆》。',
    description:
      '精确锁死远方魔网节点：所有需要攻击检定的法术射程提升 +9.0m，忽略半身与四分之三掩体，法术暴击所需骰面降低 1 点（19–20 即可暴击），并立即习得《魔能爆》。',
    modifiers: {
      spellRangeBonus: 9.0,
      spellCritThreshold: 19,
      grantSpellId: 'eldritch_blast'
    }
  },
  dual_wielder: {
    id: 'dual_wielder',
    name: '双持客',
    enName: 'Dual Wielder',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    shortEffect: '护甲等级常驻 +1 AC，近战伤害 +1。',
    description:
      '左右双刃格挡反击：双剑交错形成严密剑网，常驻获得 +1 AC 护甲加值，且近战武器交锋额外造成 +1 点副手追击伤害。',
    modifiers: {
      acFlatBonus: 1,
      meleeFlatDamageBonus: 1
    }
  }
};

/**
 * V17 Wave-11 Expansion: 16 Open-World Exploration, Faction Warfare & Tactical Synergy Feats
 */
export const V17_OPEN_WORLD_TACTICAL_FEATS_16 = Object.freeze({
  mounted_cavalry_skirmisher: Object.freeze({
    id: 'mounted_cavalry_skirmisher',
    name: '骑战突击手',
    enName: 'Mounted Cavalry Skirmisher',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    shortEffect: '骑乘攻击命中 +2，骑战移速 +2.0m、护甲 +1 AC，冲锋削韧 +10 且骑乘脱离免受借机攻击。',
    description:
      '敕勒汗庭与王室铁骑秘传骑术：处于骑乘或骑战姿态时，近战与骑射攻击检定 +2、护甲等级 +1 AC、移动速度额外 +2.0m，铁骑破阵冲锋额外造成 +10 架势削韧，且策马游走免受借机攻击。',
    modifiers: Object.freeze({
      mountedAttackBonus: 2,
      mountedAcBonus: 1,
      mountedSpeedBonusMeters: 2.0,
      cavalryChargePoiseBonus: 10,
      mountedFreeDisengage: true
    })
  }),

  beast_whisperer_tamer: Object.freeze({
    id: 'beast_whisperer_tamer',
    name: '百兽语者',
    enName: 'Beast Whisperer & Packmaster',
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    shortEffect: '驯兽与自然检定 +3，随行驮驴/双峰驼战术补给次数 +1，召唤兽与荒野兽化生命 +12。',
    description:
      '通晓荒野万灵吐息：自然与驯兽互动亲和力提升 +25%（技能加值 +3），随行灰耳驮驴或双峰驼每场战斗免费【随军百宝囊】补给次数 +1，且德鲁伊荒野形态与召唤兽伙伴最大生命值 +12。',
    modifiers: Object.freeze({
      skillBonuses: { 自然: 3, 察觉: 2 },
      extraPackSupplyCharges: 1,
      tamingAffinityBonusPct: 25,
      summonAndWildShapeHpBonus: 12
    })
  }),

  ancient_ruin_mechanist: Object.freeze({
    id: 'ancient_ruin_mechanist',
    name: '古遗迹机关师',
    enName: 'Ancient Ruin Mechanist',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    shortEffect: '机关解除与调查 +3，对魔像构装体伤害 +25%，陷阱敏捷豁免 +2，无视碎冰与废墟困难地形。',
    description:
      '精通矮人深炉齿轮与裂冠古遗迹机关：调查与巧手检定 +3，对抗陷阱与范围爆炸敏捷豁免 +2，攻击构装魔像与攻城器械时伤害提升 +25%，且踏过碎冰碴与断垣残砾时不受困难地形减速。',
    modifiers: Object.freeze({
      skillBonuses: { 调查: 3, 巧手: 3 },
      constructDamageBonusPct: 25,
      trapAndAoeDexSaveBonus: 2,
      ignoreRubbleAndIceDifficultTerrain: true
    })
  }),

  heavy_caravan_warden: Object.freeze({
    id: 'heavy_caravan_warden',
    name: '重装行商护卫',
    enName: 'Heavy Caravan Warden',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    shortEffect: '最大生命 +10，护甲 +1 AC，全队行囊负重 +35kg，自身免疫侧翼夹击且掩护身旁友军。',
    description:
      '自由商栈驿盟金牌镖头历练：常驻护甲等级 +1 AC、生命上限 +10、队伍负重上限提升 +35kg；持盾或重甲屹立战线时完全免疫敌方【侧翼夹击】命中加成，并为 2.5m 内友军提供半身护卫掩护。',
    modifiers: Object.freeze({
      acFlatBonus: 1,
      flatMaxHpBonus: 10,
      partyCarryWeightBonusKg: 35,
      immuneToFlanking: true,
      adjacentAllyCoverAuraBonus: 1
    })
  }),

  witch_hunter_inquisitor: Object.freeze({
    id: 'witch_hunter_inquisitor',
    name: '猎魔审判克星',
    enName: 'Witch-Hunter Inquisitor',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    shortEffect: '对施法者、亡灵与暗域教徒命中 +2 并附带 1d6 光耀伤害，令目标维持专注 DC +4。',
    description:
      '沉钟审判庭与裂渊猎魔人铁律：攻击正在维持专注的施法者、亡灵邪祟或五大暗域势力精英时，攻击命中 +2 并额外迸发 1d6 光耀裁决伤害；受你创伤的施法者专注体质豁免 DC 额外提高 +4！',
    modifiers: Object.freeze({
      antiCasterUndeadAttackBonus: 2,
      antiCasterUndeadRadiantDice: '1d6',
      enemyConcentrationDcPenalty: 4
    })
  }),

  highland_eagle_sniper: Object.freeze({
    id: 'highland_eagle_sniper',
    name: '高地鹰眼狙击',
    enName: 'Highland Eagle Sniper',
    icon: ALLOWED_VECTOR_ICONS.EYE,
    shortEffect: '消除低地仰射 -2 劣势，高地优势额外 +1 命中与 +5% 暴击率（总计 +3 命中/+13% 暴击），射程 +6.0m。',
    description:
      '盘踞山脊哨塔的绝世神射：远程武器与射线射程延长 +6.0m，彻底免疫低地仰射的 -2 命中惩罚；占据 >=1.8m 高地俯射时，在基础高地优势之上再获 +1 命中与 +5% 暴击率（合计 +3 命中、+13% 暴击率）！',
    modifiers: Object.freeze({
      ignoreLowGroundDisadvantage: true,
      highGroundBonusHitExtra: 1,
      highGroundCritBonusExtraPct: 5,
      rangedRangeBonusMeters: 6.0
    })
  }),

  elemental_surface_savant: Object.freeze({
    id: 'elemental_surface_savant',
    name: '元素地表宗师',
    enName: 'Elemental Surface Savant',
    icon: ALLOWED_VECTOR_ICONS.FIREBALL,
    shortEffect: '触发水雷、油火、碎冰、圣炎四类元素地表连锁时爆发伤害 +35%，法术豁免 DC +1，免疫己方地表灼电。',
    description:
      '洞悉天地元素相生相克：法术豁免 DC 提升 +1；每当你引爆导电麻痹、火油爆燃、重锤碎冰或净化圣炎等元素地表连锁反应时，连锁爆发伤害提升 +35%，且自身踏入带电水域与油火海免受持续环境伤害。',
    modifiers: Object.freeze({
      spellDcFlatBonus: 1,
      surfaceComboDamageBonusPct: 35,
      immuneToFriendlyElementalSurfaces: true
    })
  }),

  tactical_cover_specialist: Object.freeze({
    id: 'tactical_cover_specialist',
    name: '掩体战术大师',
    enName: 'Tactical Cover Specialist',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    shortEffect: '依托半身/四分之三掩体时额外再获 +1 AC 与 +1 敏捷豁免，且自身远程攻击无视敌方半身掩体。',
    description:
      '熟稔城垛胸墙与街巷掩体攻防：当你处于半身掩体或四分之三矮墙掩体后方时，额外获得 +1 AC 与 +1 敏捷豁免（达 +3/+6）；同时你发起的远程射击与法术可精巧绕过敌方半身掩体！',
    modifiers: Object.freeze({
      coverBonusExtra: 1,
      ignoresHalfCover: true
    })
  }),

  glacier_shatter_mauler: Object.freeze({
    id: 'glacier_shatter_mauler',
    name: '碎冰重锤破甲手',
    enName: 'Glacier-Shatter Mauler',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    shortEffect: '力量 +1，钝击命中冰面或霜冻目标额外造成 1d8 寒冰爆裂、削韧 +12 并施加 -2 AC 破甲。',
    description:
      '霜关破阵重锤绝技：力量属性 +1（上限 20）；使用战锤、链锤或钝击武技命中处于冰霜地表或受寒冷减速的目标时，额外炸裂 1d8 碎冰伤害、追加 +12 削韧并必定震裂其护甲（AC -2，持续 2 回合）！',
    modifiers: Object.freeze({
      abilityBoost: { STR: 1 },
      bludgeonShatterBonusDice: '1d8',
      bludgeonShatterPoiseBonus: 12,
      forceSunderArmorOnColdTarget: true
    })
  }),

  mistfen_toxicologist: Object.freeze({
    id: 'mistfen_toxicologist',
    name: '草泽毒理学者',
    enName: 'Mistfen Master Toxicologist',
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    shortEffect: '获得毒素与强酸抗性，造成的毒酸伤害无视敌方抗性，武器涂油持续回合 +2 且附伤 +2。',
    description:
      '草泽百草炼金真传：常驻获得毒素与强酸双抗性，你造成的毒素与强酸伤害直接穿透敌方抗性；此外武器淬毒涂油与蘸取持续时间延长 2 回合且每次命中额外 +2 腐蚀伤害。',
    modifiers: Object.freeze({
      grantResistances: ['Poison', 'Acid'],
      ignoreResistances: ['Poison', 'Acid'],
      weaponOilBonusDamage: 2,
      weaponOilExtraTurns: 2
    })
  }),

  astral_bell_exorcist: Object.freeze({
    id: 'astral_bell_exorcist',
    name: '云顶梵音镇魂师',
    enName: 'Astral Bell Exorcist',
    icon: ALLOWED_VECTOR_ICONS.SCROLL,
    shortEffect: '感知 +1，光耀与雷鸣音律净化毒瘴死雾时反噬伤害额外 +2d6，全豁免检定 +1。',
    description:
      '云顶星穹殿守钟苦修：感知属性 +1（上限 20），全属性豁免常驻 +1；每当你以光耀或雷鸣圣钟净化死灵瘴气、冥钟死雾与毒云时，【净化圣炎反噬】对敌军额外追加 2d6 光耀伤害并为友军多恢复 4 点生命！',
    modifiers: Object.freeze({
      abilityBoost: { WIS: 1 },
      allSavesFlatBonus: 1,
      purifyingBacklashExtraDice: '2d6',
      purifyingAllyHealExtra: 4
    })
  }),

  flanking_shadow_executioner: Object.freeze({
    id: 'flanking_shadow_executioner',
    name: '侧翼背袭影刃',
    enName: 'Flanking Shadow Executioner',
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    shortEffect: '侧翼夹击或后方背刺时额外 +1 命中、+8% 暴击率，并追加 1d6 要害穿刺伤害。',
    description:
      '灰港暗影行会杀招：每当你与盟友形成 135 度侧翼夹击，或从目标身后 120 度盲区发起背刺时，在基础夹击/背刺优势之上再获 +1 命中、+8% 暴击率，并额外刺入 1d6 要害精准伤害！',
    modifiers: Object.freeze({
      flankingExtraHit: 1,
      backstabExtraCritPct: 8,
      flankOrBackstabBonusDice: '1d6'
    })
  }),

  steppe_caravan_pathfinder: Object.freeze({
    id: 'steppe_caravan_pathfinder',
    name: '双峰驼帮远征家',
    enName: 'Steppe Camel-Caravan Pathfinder',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    shortEffect: '基础移速 +1.5m，先攻 +2，荒原雪山远征耐力消耗 -30%，开战首回合额外获得 +3.0m 急行步幅。',
    description:
      '纵横万里瀚海与霜脊商道的行脚宗师：基础移动速度永久 +1.5m，先攻检定 +2，跨越沙丘、冻土与沼泽的远征消耗降低 30%，且进入遭遇战的首个回合额外获得 +3.0m 抢占高地步幅。',
    modifiers: Object.freeze({
      speedBonusMeters: 1.5,
      initiativeFlatBonus: 2,
      overlandStaminaDiscountPct: 30,
      roundOneRushMoveBonusM: 3.0
    })
  }),

  bedrock_runesmith_savant: Object.freeze({
    id: 'bedrock_runesmith_savant',
    name: '矮人母岩锻魂师',
    enName: 'Bedrock Runesmith Savant',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    shortEffect: '体质 +1，执握母岩铭文淬炼兵器时命中 +1、伤害 +2、削韧 +8，且套装共鸣激活所需件数 -1（最低 2 件）。',
    description:
      '铁脉赤砧宗师秘传：体质属性 +1（上限 20）；使用经【母岩铭文淬炼】的锻造兵刃时额外激发 +1 命中、+2 伤害与 +8 架势削韧，并令该兵器的阵营套装共鸣点数额外 +1（搭配 3 件阵营防具即可圆满激活 4 件套史诗共鸣）！',
    modifiers: Object.freeze({
      abilityBoost: { CON: 1 },
      bedrockWeaponAttackBonus: 1,
      bedrockWeaponDamageBonus: 2,
      bedrockWeaponPoiseBonus: 8,
      bedrockSetPieceBonus: 1
    })
  }),

  corsair_pistol_duelist: Object.freeze({
    id: 'corsair_pistol_duelist',
    name: '海湾火器剑客',
    enName: 'Bay Corsair Pistol-Duelist',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    shortEffect: '敏捷 +1，免疫黑火药烟幕目盲劣势，近身射击无劣势且剑铳连携额外造成 1d6 雷火穿刺伤害。',
    description:
      '灰港自由舰队甲板决斗术：敏捷属性 +1（上限 20），完全免疫黑火药烟幕造成的远程目盲劣势，近战贴身射击不受干扰，且主手刺剑与副手短铳/远程武器交替出击时额外附加 1d6 雷鸣穿刺伤害。',
    modifiers: Object.freeze({
      abilityBoost: { DEX: 1 },
      ignoreBlackpowderBlind: true,
      pointBlankShotNoDisadvantage: true,
      duelistFollowupBonusDice: '1d6'
    })
  }),

  wilderness_cauldron_chef: Object.freeze({
    id: 'wilderness_cauldron_chef',
    name: '荒野宿营大厨',
    enName: 'Wilderness Cauldron Master-Chef',
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    shortEffect: '短休与长休炖煮营地热汤，令全队获得 +6 临时生命、全豁免 +1 并额外恢复 1 枚生命骰。',
    description:
      '篝火铜锅里的士气源泉：每次小队执行短休或长休整顿时，自动烹制浓香行军肉汤，赋予全队每位成员 +6 临时生命值、+1 全属性豁免料理增益，并免费多恢复 1 枚生命骰。',
    modifiers: Object.freeze({
      campRestPartyTempHp: 6,
      campRestSaveBonus: 1,
      campRestExtraHitDie: 1
    })
  })
});

/**
 * V18 Wave-1 Expansion: 12 Classic Isekai & Delicious-in-Dungeon Feats
 * Brings total EXPANDED_FEATS catalog from 32 -> 44 Feats!
 */
export const ISEKAI_FEATS_V18 = Object.freeze({
  feat_monster_butcher_anatomy: Object.freeze({
    id: 'feat_monster_butcher_anatomy',
    name: '庖丁解魔',
    enName: 'Monster Butcher Anatomy',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    shortEffect: '魔物食材预处理检定自动优势，战利品必出双倍鲜肉与凝胶，对魔物解剖弱点伤害 +2。',
    description:
      '熟稔百种迷宫魔物的筋膜走向与毒腺剥离手法：进行一切魔物食材宰割与去毒预处理检定时自动获得优势，狩猎击败魔物必产出双倍高品质鲜肉或史莱姆凝胶，且武器命中野兽与怪兽时伤害常驻 +2。',
    modifiers: Object.freeze({
      monsterButcheryAdvantage: true,
      doubleMonsterMeatAndGelDrops: true,
      meleeFlatDamageBonus: 2,
      skillBonuses: { 自然: 3, 医术: 2 }
    })
  }),

  feat_true_eye_omniscient: Object.freeze({
    id: 'feat_true_eye_omniscient',
    name: '万物真眼',
    enName: 'Omniscient True-Eye',
    icon: ALLOWED_VECTOR_ICONS.D20,
    shortEffect: '免费无限次施展真眼鉴定，识破宝箱怪拟态、幻象与隐形检定 +5，额外习得《真眼洞悉术》。',
    description:
      '双眸铭刻异界高维鉴定术式：可零消耗无限次鉴定未知古遗物与魔物生态弱点，察觉与调查检定对抗拟态宝箱怪、隐形生物与幻术时常驻 +5，并立即习得《真眼洞悉术》。',
    modifiers: Object.freeze({
      freeUnlimitedTrueEyeAppraisal: true,
      mimicAndInvisibilityDetectBonus: 5,
      skillBonuses: { 察觉: 5, 调查: 5 },
      grantSpellId: 'spell_true_eye_divination'
    })
  }),

  feat_chantless_spellcasting: Object.freeze({
    id: 'feat_chantless_spellcasting',
    name: '无咏唱缩短术式',
    enName: 'Chantless Spell-Shortening',
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    shortEffect: '每场战斗首道标准动作法术降为附赠动作，且施法免疫言语沉默封锁与敌方法术反制！',
    description:
      '以心象几何模型跳过一切咒文咏唱：每场遭遇战你的第一道标准动作法术自动缩短为【附赠动作】瞬发，且你施展的所有法术均无需言语成分（无视沉默术）并免疫敌方《法术反制》！',
    modifiers: Object.freeze({
      firstSpellPerCombatBonusAction: true,
      immuneToCounterspell: true,
      ignoresSilenceVerbalBlock: true
    })
  }),

  feat_iron_stomach_gourmet: Object.freeze({
    id: 'feat_iron_stomach_gourmet',
    name: '铁胃百味食客',
    enName: 'Iron-Stomach Hundred-Flavor Gourmet',
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    shortEffect: '体质 +1，食用任何魔物料理额外获得生命上限 +12% 增益，完全免疫生食麻痹残毒与腐败疾病。',
    description:
      `敢把宝箱怪蟹膏、大蝎高汤与凝胶粉条吃出满足感的天生老饕：体质属性 +1（上限 20），食用任何${resolveTerm('system.underland_cooking')}大餐时额外获得最大生命值上限 +12% 的饱足强化，且永久免疫食源性中毒、生食麻痹残毒与疾病！`,
    modifiers: Object.freeze({
      abilityBoost: { CON: 1 },
      monsterCuisineMaxHpBonusPct: 12,
      grantResistances: ['Poison'],
      immuneToFoodPoisonAndParalysis: true
    })
  }),

  feat_spatial_bag_quartermaster: Object.freeze({
    id: 'feat_spatial_bag_quartermaster',
    name: '四次元行囊统筹官',
    enName: '4D Spatial-Bag Quartermaster',
    icon: ALLOWED_VECTOR_ICONS.SCROLL,
    shortEffect: '队伍总负重 +95kg，战斗中取用药剂、卷轴与料理炊具不消耗标准动作，习得《次元收纳召唤》。',
    description:
      '将折叠行囊整理得井井有条的后勤大师：全队行囊总负重上限永久 +95kg，所有食材永不腐坏，战斗中饮用药剂、阅读卷轴或架设铁锅炊具均不消耗标准动作，并额外习得《次元收纳召唤》。',
    modifiers: Object.freeze({
      partyCarryWeightBonusKg: 95,
      freeActionConsumableAndCookware: true,
      grantSpellId: 'spell_spatial_pocket_retrieve'
    })
  }),

  feat_mimic_and_trap_sixth_sense: Object.freeze({
    id: 'feat_mimic_and_trap_sixth_sense',
    name: `${resolveTerm('npc.penn_alder')}的听锁直觉`,
    enName: "Penn Alder's Trap & Mimic Sixth-Sense",
    icon: ALLOWED_VECTOR_ICONS.HIDE,
    shortEffect: '巧手撬锁与解除机关 +4，全队免疫宝箱怪与陷阱首轮突袭，机关敏捷豁免自动获得优势。',
    description:
      '半身人锁匠宗师级的耳廓微风听辨术：巧手与调查检定常驻 +4，能在十步外听出宝箱内的寄居蟹呼吸与墙砖后的毒针簧片，使全队完全免疫突袭，且对抗一切迷宫机关陷阱的豁免自动享有优势！',
    modifiers: Object.freeze({
      skillBonuses: { 巧手: 4, 调查: 4, 察觉: 3 },
      partyImmuneToSurprise: true,
      trapSaveAdvantage: true,
      initiativeFlatBonus: 2
    })
  }),

  feat_slime_tamer_affinity: Object.freeze({
    id: 'feat_slime_tamer_affinity',
    name: '史莱姆亲和体质',
    enName: 'Gelatinous Slime Tamer Affinity',
    icon: ALLOWED_VECTOR_ICONS.FROST,
    shortEffect: '常驻强酸抗性，野外史莱姆默认对你友善可无损换取凝胶净水，凝胶类补给恢复量 +25%。',
    description:
      '身上常备果皮与烤麦麸的净水史莱姆挚友：常驻获得强酸伤害抗性，大世界与迷宫浅层的史莱姆群落不会主动攻击你且愿无损赠予凝胶粉条与净水，食用史莱姆芭菲与凝胶料理时恢复量提升 +25%。',
    modifiers: Object.freeze({
      grantResistances: ['Acid'],
      wildSlimesFriendlyByDefault: true,
      slimeGelHealingBonusPct: 25
    })
  }),

  feat_mandrake_choir_conductor: Object.freeze({
    id: 'feat_mandrake_choir_conductor',
    name: '本草安魂曲',
    enName: 'Mandrake Choir Herbal Conductor',
    icon: ALLOWED_VECTOR_ICONS.SCROLL,
    shortEffect: '永久免疫曼德拉草尖啸精神震荡与音波耳聋，采集曼德拉草与走路菇必获最高品质与双倍孢子。',
    description:
      '深谙薇薇安花房温红茶采药秘传与草木音律：永久免疫曼德拉草拔根尖啸、雷鸣耳聋与精神震荡，即使未佩戴隔音耳罩亦可无伤采出 S 级饱满曼德拉块根，且野外修剪走路菇孢子产量翻倍！',
    modifiers: Object.freeze({
      immuneToMandrakeScreamAndDeafen: true,
      grantResistances: ['Psychic', 'Thunder'],
      doubleBotanicalAndSporeYield: true
    })
  }),

  feat_orichalcum_vanguard_prestige: Object.freeze({
    id: 'feat_orichalcum_vanguard_prestige',
    name: '山铜冒险者威仪',
    enName: 'Orichalcum-Rank Vanguard Prestige',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    shortEffect: '力量或魅力 +1，先攻 +2，冒险者公会委托赏金与声望 +20%，抵抗魔王军恐慌威压自动优势。',
    description:
      '佩戴灰星冒险者公会山铜级纹章的传奇先锋：力量属性 +1（上限 20）、先攻检定 +2、最大生命值 +8；交付公会讨伐与采集委托时赏金与声望额外 +20%，且全队抵抗魔王军干部死亡威压时豁免自动获得优势！',
    modifiers: Object.freeze({
      abilityBoost: { STR: 1 },
      initiativeFlatBonus: 2,
      flatMaxHpBonus: 8,
      guildBountyRewardBonusPct: 20,
      fearSaveAdvantageVsBosses: true
    })
  }),

  feat_campfire_hearth_chef: Object.freeze({
    id: 'feat_campfire_hearth_chef',
    name: '地下壁炉掌勺大师',
    enName: 'Dungeon Hearth Wok Master',
    icon: ALLOWED_VECTOR_ICONS.FIREBALL,
    shortEffect: '短休与长休烹制魔物热食时全队额外恢复 1d8 生命与 1 枚一环法术位，习得《恒温魔导炉火》。',
    description:
      '无论身处深渊第几层都能支起铁锅端出热腾腾全席的料理主心骨：短休或长休掌勺时，全队成员额外多恢复 1d8 生命值与 1 枚已消耗的一环法术位、立即清除一级力竭，并免费习得《生活魔法·恒温魔导炉火》。',
    modifiers: Object.freeze({
      campRestExtraHealDice: '1d8',
      campRestRestoreLevel1Slot: true,
      campRestClearsExhaustion: 1,
      grantSpellId: 'spell_isekai_camp_stove_ember'
    })
  }),

  feat_mirror_gaze_deflector: Object.freeze({
    id: 'feat_mirror_gaze_deflector',
    name: '银镜折射步',
    enName: 'Silver-Mirror Gaze Deflector',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    shortEffect: `敏捷 +1，完全免疫鸡蛇兽与${resolveTerm('creature.glassback')}石化凝视，对抗射线与凝视豁免 +3，护甲 +1 AC。`,
    description:
      `将盾面与护腕打磨如水银明镜的灵巧步法：敏捷属性 +1（上限 20）、护甲等级常驻 +1 AC，永久免疫一切石化凝视状态，对抗${resolveTerm('creature.glassback')}射线与魅惑凝视豁免检定 +3。`,
    modifiers: Object.freeze({
      abilityBoost: { DEX: 1 },
      acFlatBonus: 1,
      immuneToPetrification: true,
      gazeAndRaySaveBonus: 3
    })
  }),

  feat_mana_core_overclock: Object.freeze({
    id: 'feat_mana_core_overclock',
    name: '魔核共鸣超频',
    enName: 'Mana-Core Resonance Overclock',
    icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
    shortEffect: '智力 +1，法术豁免 DC +1，法术暴击阈值降至 19-20，在魔素极光潮或持有高阶魔石时法伤 +15%。',
    description:
      '将异界魔物八面体魔核嵌于法杖焦点实现超频导魔：智力属性 +1（上限 20）、法术豁免 DC +1、法术暴击阈值扩展至 19-20，且在【魔素极光孢子潮】或消耗魔石增幅时一切法术伤害提升 +15%！',
    modifiers: Object.freeze({
      abilityBoost: { INT: 1 },
      spellDcFlatBonus: 1,
      spellCritThreshold: 19,
      manaCoreSpellDamageBonusPct: 15
    })
  })
});

export const EXPANDED_FEATS = Object.freeze({
  ...WAVE3_CORE_EXPANDED_FEATS,
  ...V17_OPEN_WORLD_TACTICAL_FEATS_16,
  ...ISEKAI_FEATS_V18
});

/**
 * Applies any of the EXPANDED_FEATS (including all 16 V17 Open-World & Tactical Feats) to a character sheet.
 */
export function applyExpandedFeatToCharacter(unit, featId) {
  const feat = EXPANDED_FEATS[featId];
  if (!unit || !feat) return { ok: false, reason: '未知的专长 ID。' };
  if (!Array.isArray(unit.feats)) unit.feats = [];
  if (unit.feats.includes(featId)) return { ok: false, reason: '已拥有该专长。' };

  unit.feats.push(featId);
  if (!unit.featFlags) unit.featFlags = {};
  Object.assign(unit.featFlags, feat.modifiers || {});

  const mods = feat.modifiers || {};
  if (mods.hpPerLevel) {
    const bonusHp = mods.hpPerLevel * Math.max(1, unit.level || 1);
    unit.maxHp += bonusHp;
    unit.hp += bonusHp;
  }
  if (mods.abilityBoost) {
    for (const [ab, delta] of Object.entries(mods.abilityBoost)) {
      unit.abilities[ab] = Math.min(20, (unit.abilities[ab] || 10) + delta);
    }
  }
  if (mods.grantSaveProficiency && !unit.savingThrowProficiencies.includes(mods.grantSaveProficiency)) {
    unit.savingThrowProficiencies.push(mods.grantSaveProficiency);
  }
  if (mods.speedBonusMeters) {
    unit.baseMoveSpeed = Number(((unit.baseMoveSpeed || 9.0) + mods.speedBonusMeters).toFixed(2));
    unit.moveRemaining = unit.baseMoveSpeed;
  }
  if (mods.acFlatBonus) {
    unit.baseAC = (unit.baseAC || 12) + mods.acFlatBonus;
  }
  if (mods.meleeReachBonus && unit.meleeWeapon) {
    unit.meleeWeapon.range = Number(((unit.meleeWeapon.range || 1.8) + mods.meleeReachBonus).toFixed(2));
  }
  if (mods.flatMaxHpBonus) {
    unit.maxHp = (Number(unit.maxHp) || 10) + mods.flatMaxHpBonus;
    unit.hp = (Number(unit.hp) || 10) + mods.flatMaxHpBonus;
  }
  if (mods.rangedRangeBonusMeters && unit.rangedWeapon) {
    unit.rangedWeapon.range = Number(((unit.rangedWeapon.range || 18.0) + mods.rangedRangeBonusMeters).toFixed(2));
  }
  if (mods.spellDcFlatBonus) {
    unit.spellDcBonus = (Number(unit.spellDcBonus) || 0) + mods.spellDcFlatBonus;
  }
  if (mods.initiativeFlatBonus) {
    unit.initiativeBonus = (Number(unit.initiativeBonus) || 0) + mods.initiativeFlatBonus;
  }
  if (Array.isArray(mods.grantResistances)) {
    if (!Array.isArray(unit.resistances)) unit.resistances = [];
    for (const r of mods.grantResistances) {
      if (!unit.resistances.includes(r)) unit.resistances.push(r);
    }
  }
  if (mods.grantSpellId && Array.isArray(unit.knownActions) && !unit.knownActions.includes(mods.grantSpellId)) {
    unit.knownActions.push(mods.grantSpellId);
  }

  return { ok: true, featId: feat.id, featName: feat.name, modifiersApplied: { ...mods } };
}

// ============================================================================
// 5. SPELL SLOTS, RESOURCES & CHARACTER BUILDER FOR ALL 12 CLASSES + 24 SUBCLASSES
// ============================================================================

export const EXPANDED_LEVEL_5_UNLOCKS = Object.freeze({
  fighter: { grantsExtraAttack: true, spells: [] },
  wizard: { grantsExtraAttack: false, spells: ['fireball', 'lightning_bolt'] },
  ranger: { grantsExtraAttack: true, spells: ['lightning_bolt'] },
  cleric: { grantsExtraAttack: false, spells: ['spirit_guardians'] },
  rogue: { grantsExtraAttack: false, spells: [] },
  warlock: { grantsExtraAttack: false, spells: ['fireball'] },
  paladin: { grantsExtraAttack: true, spells: ['spirit_guardians'] },
  barbarian: { grantsExtraAttack: true, spells: [], speedBonusMeters: 3.0 },
  bard: { grantsExtraAttack: false, spells: [] },
  druid: { grantsExtraAttack: false, spells: ['lightning_bolt'] },
  monk: { grantsExtraAttack: true, spells: ['stunning_strike'] },
  sorcerer: { grantsExtraAttack: false, spells: ['fireball', 'lightning_bolt'] }
});

/**
 * Computes Spell Slots for all 12 classes & 24 subclasses (Full, Half, Third/Eldritch Knight, Pact, None).
 */
export function buildExpandedSpellSlots(classId, level = 1, subclassId = null) {
  const cls = EXPANDED_CLASSES[classId] || EXPANDED_CLASSES.fighter;
  const sub =
    cls.subclasses.find((s) => s.id === subclassId) ||
    (subclassId && EXPANDED_SUBCLASSES_BY_ID[subclassId]?.compatibleClassIds?.includes(cls.id)
      ? EXPANDED_SUBCLASSES_BY_ID[subclassId]
      : null);
  const lv = Math.min(6, Math.max(1, Number(level) || 1));
  const progression = sub?.casterProgression || cls.casterProgression || 'none';

  if (progression === 'none') {
    return {
      type: 'none',
      slots: { 1: 0, 2: 0, 3: 0 },
      maxSlots: { 1: 0, 2: 0, 3: 0 },
      pactSlots: 0,
      maxPactSlots: 0,
      pactSlotLevel: 0,
      rechargesOnShortRest: false
    };
  }

  if (progression === 'pact') {
    const pact = WARLOCK_PACT_SLOTS[lv] || WARLOCK_PACT_SLOTS[1];
    const slotsObj = { 1: 0, 2: 0, 3: 0 };
    slotsObj[pact.slotLevel] = pact.slots;
    return {
      type: 'pact',
      slots: { ...slotsObj },
      maxSlots: { ...slotsObj },
      pactSlots: pact.slots,
      maxPactSlots: pact.slots,
      pactSlotLevel: pact.slotLevel,
      rechargesOnShortRest: true
    };
  }

  const table =
    progression === 'full'
      ? FULL_CASTER_SLOTS
      : progression === 'third'
        ? THIRD_CASTER_SLOTS
        : HALF_CASTER_SLOTS;
  const row = table[lv] || table[1];
  return {
    type: progression,
    slots: { ...row },
    maxSlots: { ...row },
    pactSlots: 0,
    maxPactSlots: 0,
    pactSlotLevel: 0,
    rechargesOnShortRest: false
  };
}

/**
 * Builds canonical D&D 5e / BG3 class & subclass resource pools for Lv.1-6.
 */
export function buildExpandedClassResources(classId, subclassId, level = 1, abilities = {}, raceId = 'human') {
  const lv = Math.min(6, Math.max(1, Number(level) || 1));
  const chaMod = Math.max(1, getAbilityMod(abilities.CHA ?? 10));
  const wisMod = Math.max(1, getAbilityMod(abilities.WIS ?? 10));
  const intMod = Math.max(1, getAbilityMod(abilities.INT ?? 10));

  const rageMax = classId === 'barbarian' ? (lv >= 6 ? 4 : lv >= 3 ? 3 : 2) : 0;
  const channelMax =
    classId === 'paladin'
      ? 1
      : classId === 'cleric'
        ? lv >= 6
          ? 2
          : lv >= 2
            ? 1
            : 1
        : 0;
  const superiorityMax = classId === 'fighter' && subclassId === 'battle_master' ? 4 : 0;
  const kiMax = classId === 'monk' ? Math.max(2, lv) : 0;
  const sorceryMax = classId === 'sorcerer' ? Math.max(2, lv) : 0;
  const wildShapeMax = classId === 'druid' ? 2 : 0;
  const bardicMax = classId === 'bard' ? Math.max(2, chaMod) : 0;
  const layOnHandsMax = classId === 'paladin' ? lv * 5 : 0;
  const wardingFlareMax = classId === 'cleric' && subclassId === 'light_domain' ? wisMod : 0;
  const arcaneWardMax = classId === 'wizard' && subclassId === 'abjuration' ? lv * 2 + intMod : 0;

  return {
    secondWindCharges: classId === 'fighter' ? 1 : 0,
    maxSecondWindCharges: classId === 'fighter' ? 1 : 0,
    actionSurgeCharges: classId === 'fighter' && lv >= 2 ? 1 : 0,
    maxActionSurgeCharges: classId === 'fighter' && lv >= 2 ? 1 : 0,

    superiorityDice: superiorityMax,
    maxSuperiorityDice: superiorityMax,
    superiorityDieSize: '1d8',

    arcaneWardCharges: classId === 'wizard' && subclassId === 'abjuration' ? 1 : 0,
    maxArcaneWardCharges: classId === 'wizard' && subclassId === 'abjuration' ? 1 : 0,
    arcaneWardMaxHp: arcaneWardMax,

    dreadAmbusherAvailable: classId === 'ranger' && subclassId === 'gloom_stalker' ? 1 : 0,

    channelDivinityCharges: channelMax,
    maxChannelDivinityCharges: channelMax,
    wardingFlareCharges: wardingFlareMax,
    maxWardingFlareCharges: wardingFlareMax,

    layOnHandsPool: layOnHandsMax,
    maxLayOnHandsPool: layOnHandsMax,

    rageCharges: rageMax,
    maxRageCharges: rageMax,
    rageDamageBonus: classId === 'barbarian' ? 2 : 0,

    bardicInspirationCharges: bardicMax,
    maxBardicInspirationCharges: bardicMax,
    bardicInspirationDie: lv >= 5 ? '1d8' : '1d6',
    bardicShortRestRecharge: lv >= 5,

    wildShapeCharges: wildShapeMax,
    maxWildShapeCharges: wildShapeMax,
    naturalRecoveryCharges: classId === 'druid' && subclassId === 'circle_of_the_land' ? 1 : 0,
    maxNaturalRecoveryCharges: classId === 'druid' && subclassId === 'circle_of_the_land' ? 1 : 0,

    kiPoints: kiMax,
    maxKiPoints: kiMax,
    martialArtsDie: lv >= 5 ? '1d6' : '1d6',
    wholenessCharges: classId === 'monk' && subclassId === 'way_of_open_hand' && lv >= 6 ? 1 : 0,
    maxWholenessCharges: classId === 'monk' && subclassId === 'way_of_open_hand' && lv >= 6 ? 1 : 0,

    sorceryPoints: sorceryMax,
    maxSorceryPoints: sorceryMax,

    gourmetBrothServings: subclassId === 'subclass_dungeon_ecological_gourmet' ? 3 : 0,
    maxGourmetBrothServings: subclassId === 'subclass_dungeon_ecological_gourmet' ? 3 : 0,
    astrolabeCalculusCharges: subclassId === 'subclass_otherworld_astrolabe_savant' ? 3 : 0,
    maxAstrolabeCalculusCharges: subclassId === 'subclass_otherworld_astrolabe_savant' ? 3 : 0,
    trueEyeAppraisalCharges: subclassId === 'subclass_true_eye_relic_appraiser' ? 3 : 0,
    maxTrueEyeAppraisalCharges: subclassId === 'subclass_true_eye_relic_appraiser' ? 3 : 0,
    dawnHeroicCovenantCharges: subclassId === 'subclass_holy_sword_covenant_hero' ? 2 : 0,
    maxDawnHeroicCovenantCharges: subclassId === 'subclass_holy_sword_covenant_hero' ? 2 : 0,

    tieflingRebukeFree: raceId === 'tiefling' ? 1 : 0
  };
}

/**
 * Primary Factory: Builds a full playable or companion character for ANY of the 12 Classes + 24 Subclasses!
 * Extends `createCharacter` while preserving 100% schema compatibility with BG3CombatEngine & DiegeticHudController.
 */
export function buildExpandedClassCharacter({
  id = 'pc_expanded_hero',
  name = '灰途誓约者',
  faction = 'party',
  isPlayer = false,
  isCompanion = false,
  raceId = 'human',
  subraceId = null,
  classId = 'paladin',
  subclassId = null,
  backgroundId = 'mercenary_veteran',
  level = 1,
  baseAbilities = null,
  featIds = [],
  extraSpells = [],
  position = { x: 0, y: 0, z: 0 },
  portraitIcon = null,
  bio = ''
} = {}) {
  const cls = EXPANDED_CLASSES[classId] || EXPANDED_CLASSES.fighter;
  const sub =
    cls.subclasses.find((s) => s.id === subclassId) ||
    (subclassId && EXPANDED_SUBCLASSES_BY_ID[subclassId]?.compatibleClassIds?.includes(cls.id)
      ? EXPANDED_SUBCLASSES_BY_ID[subclassId]
      : cls.subclasses[0]);
  const lv = Math.min(6, Math.max(1, Number(level) || 1));

  // Delegate baseline sheet creation to canonical createCharacter
  const fallbackBaseClassId = ['fighter', 'wizard', 'ranger', 'cleric', 'rogue', 'warlock'].includes(cls.id)
    ? cls.id
    : 'fighter';

  const unit = createCharacter({
    id,
    name,
    faction,
    isPlayer,
    isCompanion,
    raceId,
    classId: fallbackBaseClassId,
    backgroundId,
    level: lv,
    baseAbilities: baseAbilities || cls.recommendedStats,
    extraSpells: [],
    position,
    portraitIcon: portraitIcon || sub?.icon || cls.icon,
    bio
  });

  // Apply polymorphic Race registration if an expanded race is registered in GLOBAL_CONTENT_REGISTRY
  const regRace = GLOBAL_CONTENT_REGISTRY.races.get(raceId);
  const stdRace = RACES[raceId] || RACES.human;
  if (regRace && !RACES[raceId]) {
    const raw = baseAbilities || cls.recommendedStats;
    for (const ab of ABILITIES) {
      unit.abilities[ab] = Number(raw[ab]) || 10;
    }
    regRace.applyToCharacter(unit, subraceId);
    unit.raceId = regRace.id;
    unit.raceName = regRace.name;
  }

  // Recompute Hit Die & HP accurately for d6 / d8 / d10 / d12 + Draconic Sorcerer (+1 HP/level)
  const conMod = getAbilityMod(unit.abilities.CON);
  const dexMod = getAbilityMod(unit.abilities.DEX);
  const wisMod = getAbilityMod(unit.abilities.WIS);
  const draconicBonusPerLv = cls.id === 'sorcerer' && sub?.id === 'draconic_bloodline' ? 1 : 0;

  const maxHp = Math.max(
    1,
    cls.hitDie +
      conMod +
      draconicBonusPerLv +
      (lv - 1) * (Math.floor(cls.hitDie / 2) + 1 + conMod + draconicBonusPerLv)
  );

  // Compute AC including Barbarian (10+DEX+CON), Monk (10+DEX+WIS), Draconic Sorcerer (13+DEX), Tempest Heavy Armor, Swords Bard Medium Armor
  let resolvedAC = cls.baseAC;
  if (cls.id === 'barbarian') {
    resolvedAC = Math.max(14, 10 + dexMod + conMod);
  } else if (cls.id === 'monk') {
    resolvedAC = Math.max(14, 10 + dexMod + wisMod);
  } else if (cls.id === 'sorcerer') {
    resolvedAC = sub?.id === 'draconic_bloodline' ? 13 + dexMod : 12 + dexMod;
  } else if (cls.id === 'wizard') {
    resolvedAC = 13 + dexMod;
  } else if (cls.id === 'warlock' || cls.id === 'bard') {
    resolvedAC = sub?.id === 'college_of_swords' ? 14 + Math.min(2, dexMod) : 12 + dexMod;
  } else if (cls.id === 'rogue') {
    resolvedAC = 12 + dexMod;
  } else if (cls.id === 'cleric' && sub?.id === 'tempest_domain') {
    resolvedAC = 18;
  }

  // Build Skills & Dialogue Tags
  const bg = BACKGROUNDS[backgroundId] || BACKGROUNDS.mercenary_veteran;
  const skillSet = new Set([
    ...(cls.defaultSkills || []),
    ...(bg.skills || []),
    ...(stdRace.bonusSkills || [])
  ]);

  // Build Unlocked Actions across Class + Subclass (including cross-class compatible V18 subclasses) + Universal + Innate + Extra
  const unlockedClassActions = [...cls.getUnlockedActionsForLevel(lv, sub?.id)];
  if (sub && sub.levelUnlocks) {
    for (const [reqLv, actList] of Object.entries(sub.levelUnlocks)) {
      if (lv >= Number(reqLv) && Array.isArray(actList)) {
        for (const aId of actList) {
          if (!unlockedClassActions.includes(aId)) unlockedClassActions.push(aId);
        }
      }
    }
  }
  const actionSet = new Set([
    ...UNIVERSAL_ACTION_IDS,
    ...unlockedClassActions,
    ...(unit.knownActions || []).filter((a) => UNIVERSAL_ACTION_IDS.includes(a) || (stdRace.innateSpells || []).includes(a)),
    ...extraSpells
  ]);
  // Filter to valid registered actions
  const validActions = Array.from(actionSet).filter((actId) => Boolean(MERGED_SPELLS_AND_ACTIONS[actId]));

  // Spell Slots (supports Eldritch Knight third-caster, Paladin/Ranger half-caster, Warlock pact, Full casters)
  const slotState = buildExpandedSpellSlots(cls.id, lv, sub?.id);

  // Override class identity & tactical metadata
  unit.classId = cls.id;
  unit.className = cls.name;
  unit.classShortName = cls.shortName;
  unit.subclassId = sub?.id || null;
  unit.subclassName = sub?.shortName || sub?.name || '';
  unit.subclassEnName = sub?.nameEn || '';
  unit.icon = portraitIcon || sub?.icon || cls.icon;
  unit.bio =
    bio ||
    `${unit.raceName}${cls.shortName}${sub ? `（${sub.shortName}）` : ''} | 出身：${bg.name}`;
  unit.dialogueTags = Array.from(
    new Set([...(unit.dialogueTags || []), `[${unit.raceName}]`, cls.dialogueTag, ...(sub ? [`[${sub.shortName}]`] : [])])
  );

  unit.hitDie = cls.hitDie;
  unit.maxHp = maxHp;
  unit.hp = maxHp;
  unit.baseAC = resolvedAC;
  unit.savingThrowProficiencies = [...cls.savingThrows];
  unit.skillProficiencies = Array.from(skillSet);
  unit.meleeWeapon = { ...cls.meleeWeapon };
  unit.rangedWeapon = { ...cls.rangedWeapon };

  // Monk & Barbarian mobility bonuses
  let baseSpeed = unit.baseMoveSpeed || stdRace.moveSpeed || 9.0;
  if (cls.id === 'monk' && lv >= 2) baseSpeed += 3.0;
  if (cls.id === 'barbarian' && lv >= 5) baseSpeed += 3.0;
  unit.baseMoveSpeed = Number(baseSpeed.toFixed(2));
  unit.moveRemaining = unit.baseMoveSpeed;

  // Subclass passive resistances & darkvision
  if (cls.id === 'ranger' && sub?.id === 'gloom_stalker') {
    unit.darkvision = Math.max(unit.darkvision || 0, 27.0);
    unit.initiativeBonus = (unit.initiativeBonus || 0) + Math.max(1, wisMod);
  }
  if (cls.id === 'sorcerer' && sub?.id === 'draconic_bloodline' && lv >= 6) {
    if (!unit.resistances.includes('Fire')) unit.resistances.push('Fire');
  }
  if (cls.id === 'sorcerer' && sub?.id === 'storm_sorcery' && lv >= 6) {
    if (!unit.resistances.includes('Lightning')) unit.resistances.push('Lightning');
    if (!unit.resistances.includes('Thunder')) unit.resistances.push('Thunder');
  }
  if (sub?.id === 'subclass_dungeon_ecological_gourmet') {
    unit.baseAC += 1;
    if (!unit.resistances.includes('Fire')) unit.resistances.push('Fire');
    if (!unit.resistances.includes('Acid')) unit.resistances.push('Acid');
  }
  if (sub?.id === 'subclass_holy_sword_covenant_hero') {
    if (!unit.resistances.includes('Necrotic')) unit.resistances.push('Necrotic');
    unit.immuneToEclipseCrimsonMiasma = true;
  }

  // Extra Attack check (Lv.5 for Fighter/Paladin/Barbarian/Ranger/Monk, Lv.6 for Swords Bard)
  const extraAtkLv = sub?.grantsExtraAttackAt || cls.grantsExtraAttackAt || null;
  unit.hasExtraAttack = Boolean(extraAtkLv && lv >= extraAtkLv);
  unit.attacksPerAction = unit.hasExtraAttack ? 2 : 1;

  // Rogue Thief Fast Hands: 2 Bonus Actions per turn!
  unit.maxBonusActions = cls.id === 'rogue' && sub?.id === 'thief' && lv >= 3 ? 2 : 1;
  if (cls.id === 'rogue' && sub?.id === 'thief') {
    // Allow Thief created at any level with explicit subclassId to showcase Fast Hands if lv >= 3 (or flagged)
    unit.fastHandsTwoBonusActions = true;
    if (lv >= 3) unit.bonusAction = 2;
  }

  // Bard Jack of All Trades & Paladin Lv.6 Aura of Protection
  unit.jackOfAllTrades = cls.id === 'bard' && lv >= 2;
  unit.auraOfProtectionBonus =
    cls.id === 'paladin' && lv >= 6 ? Math.max(1, getAbilityMod(unit.abilities.CHA)) : 0;

  // Spellcasting & Resources
  unit.spellcastingAbility = sub?.spellcastingAbility || cls.spellcastingAbility || null;
  unit.spellSlots = { ...slotState.slots };
  unit.maxSpellSlots = { ...slotState.maxSlots };
  unit.isPactMagic = slotState.type === 'pact';
  unit.pactSlots = slotState.pactSlots;
  unit.maxPactSlots = slotState.maxPactSlots;
  unit.pactSlotLevel = slotState.pactSlotLevel;

  unit.knownActions = validActions;
  unit.classResources = buildExpandedClassResources(cls.id, sub?.id, lv, unit.abilities, unit.raceId);

  // Abjuration Wizard starts with Arcane Ward active!
  if (cls.id === 'wizard' && sub?.id === 'abjuration' && lv >= 2) {
    unit.tempHp = Math.max(unit.tempHp || 0, unit.classResources.arcaneWardMaxHp);
  }

  // Druid Wild Shape state container
  unit.wildShapeForm = null;
  unit.wildShapeState = {
    active: false,
    formId: null,
    formName: null,
    beastHp: 0,
    beastMaxHp: 0
  };

  // Apply optional starting feats
  unit.feats = [];
  unit.featFlags = {};
  for (const fId of featIds) {
    applyExpandedFeatToCharacter(unit, fId);
  }

  return unit;
}

/**
 * Levels up an Expanded 12-Class character by +1 level (up to Lv.6), unlocking class & subclass features.
 */
export function levelUpExpandedCharacter(unit, { chosenFeatId = null } = {}) {
  if (!unit) return { leveledUp: false };
  const nextLv = Math.min(6, (Number(unit.level) || 1) + 1);
  if (nextLv === unit.level) return { leveledUp: false, level: unit.level };

  const cls = EXPANDED_CLASSES[unit.classId] || EXPANDED_CLASSES.fighter;
  const crossSub = unit.subclassId ? EXPANDED_SUBCLASSES_BY_ID[unit.subclassId] : null;
  const sub =
    cls.subclasses.find((s) => s.id === unit.subclassId) ||
    (crossSub && Array.isArray(crossSub.compatibleClassIds) && crossSub.compatibleClassIds.includes(cls.id)
      ? crossSub
      : cls.subclasses[0]);
  const conMod = getAbilityMod(unit.abilities.CON);
  const draconicBonus = cls.id === 'sorcerer' && sub?.id === 'draconic_bloodline' ? 1 : 0;
  const toughBonus = Array.isArray(unit.feats) && unit.feats.includes('tough') ? 2 : 0;
  const hpGain = Math.max(1, Math.floor(cls.hitDie / 2) + 1 + conMod + draconicBonus + toughBonus);

  unit.level = nextLv;
  unit.proficiencyBonus = getProficiencyBonus(nextLv);
  unit.maxHp += hpGain;
  unit.hp += hpGain;
  unit.maxHitDice = nextLv;
  unit.hitDiceRemaining = Math.min(nextLv, (unit.hitDiceRemaining || 0) + 1);

  if (nextLv === 4) {
    if (chosenFeatId && EXPANDED_FEATS[chosenFeatId]) {
      applyExpandedFeatToCharacter(unit, chosenFeatId);
    } else {
      const primary = cls.primaryAbility || 'STR';
      unit.abilities[primary] = Math.min(20, (unit.abilities[primary] || 16) + 2);
    }
  }

  // Mobility & Extra Attack milestones
  if (cls.id === 'monk' && nextLv === 2) unit.baseMoveSpeed += 3.0;
  if (cls.id === 'barbarian' && nextLv === 5) unit.baseMoveSpeed += 3.0;

  const extraAtkLv = sub?.grantsExtraAttackAt || cls.grantsExtraAttackAt || null;
  if (extraAtkLv && nextLv >= extraAtkLv) {
    unit.hasExtraAttack = true;
    unit.attacksPerAction = 2;
  }
  if (cls.id === 'rogue' && sub?.id === 'thief' && nextLv >= 3) {
    unit.maxBonusActions = 2;
  }
  if (cls.id === 'paladin' && nextLv >= 6) {
    unit.auraOfProtectionBonus = Math.max(1, getAbilityMod(unit.abilities.CHA));
  }

  const slotState = buildExpandedSpellSlots(cls.id, nextLv, sub?.id);
  unit.spellSlots = { ...slotState.slots };
  unit.maxSpellSlots = { ...slotState.maxSlots };
  unit.pactSlots = slotState.pactSlots;
  unit.maxPactSlots = slotState.maxPactSlots;
  unit.pactSlotLevel = slotState.pactSlotLevel;
  unit.classResources = buildExpandedClassResources(cls.id, sub?.id, nextLv, unit.abilities, unit.raceId);

  const newlyUnlocked = [];
  const candidateUnlockIds = [...cls.getUnlockedActionsForLevel(nextLv, sub?.id)];
  if (sub?.levelUnlocks) {
    for (let l = 1; l <= nextLv; l += 1) {
      if (Array.isArray(sub.levelUnlocks[l])) {
        candidateUnlockIds.push(...sub.levelUnlocks[l]);
      }
    }
  }
  for (const actId of candidateUnlockIds) {
    const def = MERGED_SPELLS_AND_ACTIONS[actId];
    if (def && !unit.knownActions.includes(actId)) {
      unit.knownActions.push(actId);
      newlyUnlocked.push(def.name);
    }
  }

  return {
    leveledUp: true,
    level: nextLv,
    hpGain,
    hasExtraAttack: unit.hasExtraAttack,
    newlyUnlocked
  };
}

// ============================================================================
// 6. TACTICAL EXECUTION ENGINE HOOKS FOR BG3CombatEngine
//    Seamlessly wires all 12 classes, 24 subclasses, 3D Wild Shape & 34 signature actions!
// ============================================================================

export function executeExpandedClassAction(
  engine,
  { actorId, actionId, targetId = null, targetPoint = null, upcastSlotLevel = null, useScroll = false } = {}
) {
  const actor = engine.combatants.get(actorId);
  const actionDef = MERGED_SPELLS_AND_ACTIONS[actionId];
  if (!actor || !actionDef) return { ok: false, reason: '无效的施动者或职业战术动作。' };
  if (actor.hp <= 0) return { ok: false, reason: '濒死角色无法执行动作。' };

  const effectiveCost = engine.getEffectiveActionCost(actor, actionDef);
  if (effectiveCost === 'action' && actor.action < 1) {
    return { ok: false, reason: '本回合标准动作（Action）已用尽。' };
  }
  if (effectiveCost === 'bonus' && actor.bonusAction < 1) {
    return { ok: false, reason: '本回合附赠动作（Bonus Action）已用尽。' };
  }
  if (effectiveCost === 'reaction' && actor.reaction < 1) {
    return { ok: false, reason: '本回合反应（Reaction）已用尽。' };
  }

  // Validate class resource cost
  const resReq = actionDef.resourceCost;
  if (resReq && actor.classResources) {
    const curVal = Number(actor.classResources[resReq.key] || 0);
    const needed = resReq.minAmount || resReq.amount || 1;
    if (curVal < needed) {
      return { ok: false, reason: `《${actionDef.name}》所需职业资源不足。` };
    }
  }

  const target = targetId ? engine.combatants.get(targetId) : null;
  const point = targetPoint || (target ? { ...target.position } : { ...actor.position });

  // Range check (accounting for Spell Sniper bonus)
  const rangeBonus = actor.featFlags?.spellRangeBonus && actionDef.category === 'spell' ? actor.featFlags.spellRangeBonus : 0;
  const maxRange = (actionDef.range || 0) + rangeBonus;
  if (maxRange > 0 && actionDef.targetType !== 'self') {
    const dist = engine.distance2D(actor.position, point);
    if (dist > maxRange + 0.45) {
      return { ok: false, reason: `目标超出《${actionDef.name}》射程（${dist.toFixed(1)}m > ${maxRange}m）。` };
    }
  }

  // Spell slot validation if leveled spell/smite
  let castLevel = actionDef.level || 0;
  if (actionDef.level > 0 && !useScroll) {
    const slotRes = engine._consumeSpellSlot(actor, actionDef.level, upcastSlotLevel);
    if (!slotRes.ok) return slotRes;
    castLevel = slotRes.castLevel;
  }

  // Deduct action economy & class resource
  if (effectiveCost === 'action') actor.action -= 1;
  if (effectiveCost === 'bonus') actor.bonusAction -= 1;
  if (effectiveCost === 'reaction') actor.reaction -= 1;
  if (resReq && actor.classResources && resReq.amount) {
    actor.classResources[resReq.key] = Math.max(0, (actor.classResources[resReq.key] || 0) - resReq.amount);
  }

  // Concentration management
  if (actionDef.concentration) {
    if (actor.concentratingOn) {
      engine.breakConcentration(actor, `改换专注维持《${actionDef.name}》`);
    }
    actor.concentratingOn = {
      spellId: actionId,
      spellName: actionDef.name,
      targetIds: target ? [target.id] : [],
      surfaceId: null
    };
  }

  const roller = engine.roller || new DiceRoller();
  const prof = getProficiencyBonus(actor.level);

  // -------------------- DISPATCH SPECIFIC CLASS MECHANICS --------------------

  // 1. PALADIN: Divine Smite (+2d8 Radiant + weapon hit, +1d8 per upcast, +1d8 vs undead/fiend)
  if (actionId === 'divine_smite') {
    if (!target) return { ok: false, reason: '《至圣斩》需要指定近战目标。' };
    const hitRes = engine._resolveWeaponAttack(actor, target, actor.meleeWeapon);
    if (!hitRes.hit) return hitRes;
    const extraDice = 2 + Math.max(0, castLevel - 1) + (target.isUndeadOrFiend ? 1 : 0);
    const smiteRoll = roller.rollFormula(`${extraDice}d8`, { isCrit: hitRes.isCrit });
    const radiantDealt = engine._applyDamage(target, smiteRoll.total, 'Radiant', actor.id);
    engine.log(
      `${actor.name} 剑锋轰然炸开 ${castLevel} 环《至圣斩》圣光（${extraDice}d8），对 ${target.name} 额外造成 ${radiantDealt} 点光耀伤害！`,
      'spell',
      ALLOWED_VECTOR_ICONS.CROWN
    );
    return { ok: true, hit: true, isCrit: hitRes.isCrit, damage: (hitRes.damage || 0) + radiantDealt, smiteDamage: radiantDealt };
  }

  // 2. PALADIN: Lay on Hands
  if (actionId === 'lay_on_hands') {
    const recipient = target || actor;
    const pool = actor.classResources.layOnHandsPool || 0;
    const missing = Math.max(5, recipient.maxHp - recipient.hp);
    const spend = Math.min(pool, Math.max(5, Math.min(actor.level * 5, missing)));
    actor.classResources.layOnHandsPool = Math.max(0, pool - spend);
    removeCondition(recipient, 'poisoned');
    const healed = engine._applyHeal(recipient, spend);
    engine.log(
      `${actor.name} 掌心绽放温热圣徽施展《圣疗术》，消耗 ${spend} 点圣疗池为 ${recipient.name} 恢复 ${healed} 点生命值（剩余圣疗池 ${actor.classResources.layOnHandsPool}）。`,
      'heal',
      ALLOWED_VECTOR_ICONS.HEAL
    );
    return { ok: true, healed, remainingPool: actor.classResources.layOnHandsPool };
  }

  // 3. PALADIN: Sacred Weapon & Vow of Enmity & Aura of Protection
  if (actionId === 'sacred_weapon') {
    const chaBonus = Math.max(1, getAbilityMod(actor.abilities.CHA));
    addCondition(actor, 'sacred_weapon_blessed', 5, actor.id, { attackBonus: chaBonus });
    engine.log(`${actor.name} 诵念奉献圣誓，《神圣武器》赋予主手兵刃 +${chaBonus} 命中与光耀圣焰！`, 'spell', ALLOWED_VECTOR_ICONS.CROWN);
    return { ok: true, attackBonus: chaBonus };
  }

  if (actionId === 'vow_of_enmity') {
    if (!target) return { ok: false, reason: '《仇敌誓言》需要指定敌方目标。' };
    addCondition(target, 'vow_of_enmity_marked', 5, actor.id);
    engine.log(`${actor.name} 剑指 ${target.name} 立下《仇敌誓言》，对其一切攻击检定持续获得优势！`, 'tactical', ALLOWED_VECTOR_ICONS.SWORD);
    return { ok: true, markedTargetId: target.id };
  }

  if (actionId === 'aura_of_protection_pulse') {
    const chaBonus = Math.max(1, getAbilityMod(actor.abilities.CHA));
    const shieldedAllies = [];
    for (const ally of engine.combatants.values()) {
      if (ally.hp > 0 && ally.faction === actor.faction && engine.distance2D(actor.position, ally.position) <= 3.2) {
        ally.tempHp = Math.max(ally.tempHp || 0, 4 + chaBonus);
        addCondition(ally, 'aura_of_protection', 4, actor.id, { saveBonus: chaBonus });
        shieldedAllies.push(ally.name);
      }
    }
    engine.log(`${actor.name} 激荡《守护灵光》，为 ${shieldedAllies.join('、')} 赋予 +${chaBonus} 全豁免加值与圣光护盾！`, 'spell', ALLOWED_VECTOR_ICONS.SHIELD);
    return { ok: true, saveBonus: chaBonus, shieldedAllies };
  }

  // 4. BARBARIAN: Rage, Reckless Attack, Frenzied Strike, Bear Roar
  if (actionId === 'barbarian_rage') {
    addCondition(actor, 'raging', 10, actor.id);
    const physTypes = ['Bludgeoning', 'Piercing', 'Slashing', 'Physical'];
    const bearTypes = ['Fire', 'Cold', 'Lightning', 'Thunder', 'Poison', 'Radiant', 'Necrotic', 'Force', 'Acid'];
    const grantList = actor.subclassId === 'wildheart' ? [...physTypes, ...bearTypes] : physTypes;
    for (const r of grantList) {
      if (!actor.resistances.includes(r)) actor.resistances.push(r);
    }
    engine.log(
      `${actor.name} 仰天怒吼开启《狂暴》！${
        actor.subclassId === 'wildheart' ? '【野性之心：熊灵】除心灵外全属性伤害减半' : '一切物理伤害减半'
      }，近战伤害 +2，力量检定获优势！`,
      'tactical',
      ALLOWED_VECTOR_ICONS.ANVIL
    );
    return { ok: true, raging: true, wildheartBear: actor.subclassId === 'wildheart' };
  }

  if (actionId === 'reckless_attack') {
    if (!target) return { ok: false, reason: '《鲁莽攻击》需要指定近战目标。' };
    addCondition(actor, 'reckless_stance', 1, actor.id);
    return engine._resolveWeaponAttack(actor, target, actor.meleeWeapon, { forceAdvantage: true });
  }

  if (actionId === 'frenzied_strike') {
    if (!target) return { ok: false, reason: '《狂乱斩》需要指定近战目标。' };
    return engine._resolveWeaponAttack(actor, target, actor.meleeWeapon);
  }

  if (actionId === 'wildheart_bear_roar') {
    const conMod = Math.max(1, getAbilityMod(actor.abilities.CON));
    const healRoll = roller.rollFormula('1d8', { extraFlat: conMod });
    const healed = engine._applyHeal(actor, healRoll.total);
    engine.log(`${actor.name} 迸发《熊灵咆哮》，恢复 ${healed} 点生命值并震慑周身敌群！`, 'heal', ALLOWED_VECTOR_ICONS.SHIELD);
    return { ok: true, healed };
  }

  // 5. BARD: Bardic Inspiration, Cutting Words, Blade Flourish
  if (actionId === 'bardic_inspiration') {
    const recipient = target || actor;
    const die = actor.classResources.bardicInspirationDie || (actor.level >= 5 ? '1d8' : '1d6');
    addCondition(recipient, 'bardic_inspired', 5, actor.id, { die });
    engine.log(`${actor.name} 奏响《诗人激励》，赋予 ${recipient.name} 一枚 +${die} 激励骰！`, 'spell', ALLOWED_VECTOR_ICONS.CROWN);
    return { ok: true, recipientId: recipient.id, die };
  }

  if (actionId === 'cutting_words') {
    if (!target) return { ok: false, reason: '《切言反制》需要指定敌方目标。' };
    const die = actor.classResources.bardicInspirationDie || '1d6';
    const roll = roller.rollFormula(die);
    addCondition(target, 'cutting_words_debuff', 1, actor.id, { penalty: roll.total });
    const dealt = engine._applyDamage(target, roll.total, 'Psychic', actor.id);
    engine.log(`${actor.name} 施展《切言反制》，令 ${target.name} 下次检定与伤害扣减 -${roll.total}，并造成 ${dealt} 点心灵伤害！`, 'reaction', ALLOWED_VECTOR_ICONS.SCROLL);
    return { ok: true, penalty: roll.total, damage: dealt };
  }

  if (actionId === 'blade_flourish') {
    if (!target) return { ok: false, reason: '《剑舞挥砍》需要指定目标。' };
    actor.moveRemaining = Number(((actor.moveRemaining || 0) + 3.0).toFixed(2));
    const die = actor.classResources.bardicInspirationDie || '1d6';
    const flourishRoll = roller.rollFormula(die);
    actor.acBonusTemp = (actor.acBonusTemp || 0) + flourishRoll.total;
    const hitRes = engine._resolveWeaponAttack(actor, target, actor.meleeWeapon);
    let extraDealt = 0;
    if (hitRes.hit && target.hp > 0) {
      extraDealt = engine._applyDamage(target, flourishRoll.total, 'Slashing', actor.id);
    }
    engine.log(
      `${actor.name} 施展《剑舞挥砍》，护甲等级跃升 +${flourishRoll.total} AC（当前 AC ${getEffectiveAC(actor)}）${
        hitRes.hit ? `，剑花额外割裂 ${extraDealt} 点挥砍伤害` : ''
      }！`,
      'tactical',
      ALLOWED_VECTOR_ICONS.SWORD
    );
    return { ok: true, hit: hitRes.hit, acBonus: flourishRoll.total, damage: (hitRes.damage || 0) + extraDealt };
  }

  // 6. DRUID: 3D Wild Shape (Direwolf & Owlbear), Crushing Flight, Spike Growth, Natural Recovery
  if (actionId === 'wild_shape_direwolf' || actionId === 'wild_shape_owlbear') {
    const formId = actionDef.wildShapeFormId || (actionId === 'wild_shape_owlbear' ? 'owlbear' : 'direwolf');
    const morphRes = applyWildShape3DMorph(actor, formId);
    engine.log(
      `${actor.name} 引导荒野本源，3D 身躯实时变形为【${morphRes.formName}】（独立野兽生命条 ${morphRes.beastHp}/${morphRes.beastMaxHp}，AC ${morphRes.ac}，移速 ${morphRes.moveSpeed}m）！`,
      'spell',
      actionDef.icon
    );
    return morphRes;
  }

  if (actionId === 'wild_shape_dismiss') {
    const rev = revertWildShape3DMorph(actor, '主动解除变形');
    engine.log(`${actor.name} 散去野兽皮毛，恢复人形姿态。`, 'tactical', ALLOWED_VECTOR_ICONS.HIDE);
    return rev;
  }

  if (actionId === 'owlbear_crushing_flight') {
    const destY = point.y !== undefined ? Number(point.y) : engine.getElevationAt(point.x, point.z, actor.position.y);
    actor.position = { x: Number(point.x), y: destY, z: Number(point.z) };
    const strMod = Math.max(2, getAbilityMod(actor.abilities.STR));
    const dc = 8 + prof + strMod;
    const victims = Array.from(engine.combatants.values()).filter(
      (u) => u.hp > 0 && u.faction !== actor.faction && engine.distance2D(point, u.position) <= 3.0
    );
    const hitLog = [];
    for (const foe of victims) {
      const save = engine._rollSave(foe, 'STR', dc);
      const raw = roller.rollFormula('2d8', { extraFlat: strMod }).total;
      const dealt = engine._applyDamage(foe, save.success ? Math.floor(raw / 2) : raw, 'Bludgeoning', actor.id);
      if (!save.success) addCondition(foe, 'prone', 1, actor.id);
      hitLog.push(`${foe.name}(${dealt}伤${!save.success ? '，震倒' : ''})`);
    }
    engine.log(
      `${actor.name} 腾空施展《枭熊扑击震地》重砸 (${point.x.toFixed(1)}, ${point.z.toFixed(1)})！${
        hitLog.length ? hitLog.join('、') : '震裂石板'
      }`,
      'tactical',
      ALLOWED_VECTOR_ICONS.ANVIL
    );
    return { ok: true, position: { ...actor.position }, hitCount: victims.length };
  }

  if (actionId === 'spike_growth') {
    const surf = engine.addSurface({
      type: 'spikes',
      x: point.x,
      y: point.y,
      z: point.z,
      radius: 4.5,
      turnsRemaining: 5,
      ownerId: actor.id
    });
    if (actor.concentratingOn) actor.concentratingOn.surfaceId = surf.id;
    const hitNames = [];
    for (const foe of engine.combatants.values()) {
      if (foe.hp > 0 && foe.faction !== actor.faction && engine.distance2D(point, foe.position) <= 4.5) {
        const dmg = roller.rollFormula('2d4').total;
        engine._applyDamage(foe, dmg, 'Piercing', actor.id);
        addCondition(foe, 'pinned', 1, actor.id);
        hitNames.push(`${foe.name}(${dmg})`);
      }
    }
    engine.log(
      `${actor.name} 唤起半径 4.5m《荆棘丛生》困难地形${hitNames.length ? `，刺伤 ${hitNames.join('、')}` : ''}！`,
      'spell',
      ALLOWED_VECTOR_ICONS.BOW
    );
    return { ok: true, surfaceId: surf.id };
  }

  if (actionId === 'natural_recovery') {
    let budget = Math.max(1, Math.ceil(actor.level / 2));
    const restored = [];
    for (let sl = 2; sl >= 1; sl -= 1) {
      while (budget >= sl && (actor.spellSlots[sl] || 0) < (actor.maxSpellSlots[sl] || 0)) {
        actor.spellSlots[sl] += 1;
        budget -= sl;
        restored.push(`${sl}环`);
      }
    }
    engine.log(`${actor.name} 汲取山川地脉施展《自然恢复》，重获法术位：${restored.join('、') || '灵力盈满'}。`, 'spell', ALLOWED_VECTOR_ICONS.HEAL);
    return { ok: true, restored };
  }

  // 7. MONK: Flurry of Blows, Stunning Strike, Shadow Step, Wholeness of Body, Step of the Wind
  if (actionId === 'flurry_of_blows') {
    if (!target) return { ok: false, reason: '《疾风连击》需要指定近战目标。' };
    const dexOrStr = Math.max(getAbilityMod(actor.abilities.DEX), getAbilityMod(actor.abilities.STR));
    const tbBonus = actor.featFlags?.doubleStrOnUnarmedAndWildShape ? Math.max(0, getAbilityMod(actor.abilities.STR)) : 0;
    const fistWeapon = {
      name: '疾风双拳',
      damageDice: '1d6',
      ability: getAbilityMod(actor.abilities.DEX) >= getAbilityMod(actor.abilities.STR) ? 'DEX' : 'STR',
      damageType: 'Bludgeoning',
      range: 1.8
    };
    let totalDamage = 0;
    let hits = 0;
    for (let i = 0; i < 2; i += 1) {
      if (target.hp <= 0) break;
      const r = engine._resolveWeaponAttack(actor, target, fistWeapon);
      if (r.hit) {
        hits += 1;
        totalDamage += r.damage || 0;
        if (tbBonus > 0 && target.hp > 0) {
          totalDamage += engine._applyDamage(target, tbBonus, 'Bludgeoning', actor.id);
        }
      }
    }
    // Way of the Open Hand knockdown / knockback!
    if (hits > 0 && target.hp > 0 && actor.subclassId === 'way_of_open_hand') {
      const kiDC = 8 + prof + Math.max(getAbilityMod(actor.abilities.WIS), dexOrStr);
      const dexSave = engine._rollSave(target, 'DEX', kiDC);
      if (!dexSave.success) {
        addCondition(target, 'prone', 1, actor.id);
        const push = engine.applyForcedDisplacement(actor.position, target, 3.5, actor.id);
        engine.log(
          `${actor.name} 的【散打宗：崩山劲】震飞并击倒 ${target.name}（敏捷豁免 ${dexSave.total} vs DC ${kiDC}）${
            push.fellCliff ? `，将其轰落 ${push.dropHeight.toFixed(1)}m 高崖！` : '！'
          }`,
          'tactical',
          ALLOWED_VECTOR_ICONS.LIGHTNING
        );
      }
    }
    return { ok: true, hits, damage: totalDamage };
  }

  if (actionId === 'stunning_strike') {
    if (!target) return { ok: false, reason: '《震慑拳》需要指定近战目标。' };
    const hitRes = engine._resolveWeaponAttack(actor, target, actor.meleeWeapon);
    if (hitRes.hit && target.hp > 0) {
      const kiDC = 8 + prof + Math.max(getAbilityMod(actor.abilities.WIS), getAbilityMod(actor.abilities.DEX));
      const conSave = engine._rollSave(target, 'CON', kiDC);
      if (!conSave.success) {
        addCondition(target, 'paralyzed', 1, actor.id, { isStunned: true });
        if (target.concentratingOn) engine.breakConcentration(target, '遭震慑拳封住经脉');
        engine.log(
          `${actor.name} 的《震慑拳》真气贯体（体质豁免 ${conSave.total} vs DC ${kiDC}），${target.name} 陷入【震慑】跳过下回合！`,
          'status',
          ALLOWED_VECTOR_ICONS.D20
        );
      } else {
        engine.log(`${target.name} 强行抗住《震慑拳》气劲（体质豁免 ${conSave.total} vs DC ${kiDC}）。`, 'status', ALLOWED_VECTOR_ICONS.D20);
      }
    }
    return hitRes;
  }

  if (actionId === 'shadow_step') {
    const destY = point.y !== undefined ? Number(point.y) : engine.getElevationAt(point.x, point.z, actor.position.y);
    actor.position = { x: Number(point.x), y: destY, z: Number(point.z) };
    addCondition(actor, 'shadow_step_advantage', 1, actor.id);
    engine.log(
      `${actor.name} 融入暗影施展《暗影步》，瞬移 18m 至 (${actor.position.x.toFixed(1)}, 高程 ${actor.position.y.toFixed(1)}m, ${actor.position.z.toFixed(1)})，下次近战攻击必享优势！`,
      'tactical',
      ALLOWED_VECTOR_ICONS.HIDE
    );
    return { ok: true, position: { ...actor.position }, nextMeleeAdvantage: true };
  }

  if (actionId === 'wholeness_of_body') {
    const healed = engine._applyHeal(actor, actor.level * 3);
    actor.classResources.kiPoints = Math.min(actor.classResources.maxKiPoints, (actor.classResources.kiPoints || 0) + 2);
    engine.log(`${actor.name} 运转《混元体》，恢复 ${healed} 点生命值并重聚 2 点真气！`, 'heal', ALLOWED_VECTOR_ICONS.HEAL);
    return { ok: true, healed, kiPoints: actor.classResources.kiPoints };
  }

  if (actionId === 'step_of_the_wind') {
    actor.disengaged = true;
    actor.moveRemaining = Number(((actor.moveRemaining || 0) + actor.baseMoveSpeed).toFixed(2));
    engine.log(`${actor.name} 施展《乘风步》，移速翻倍至 ${actor.moveRemaining.toFixed(1)}m 且完全免疫借机攻击！`, 'tactical', ALLOWED_VECTOR_ICONS.HIDE);
    return { ok: true, moveRemaining: actor.moveRemaining, disengaged: true };
  }

  // 8. SORCERER: Twinned Spell, Quickened Spell, Tempestuous Flight
  if (actionId === 'metamagic_twinned') {
    const foes = Array.from(engine.combatants.values())
      .filter((u) => u.hp > 0 && u.faction !== actor.faction && engine.distance2D(actor.position, u.position) <= 18.5)
      .sort((a, b) => (a.id === target?.id ? -1 : b.id === target?.id ? 1 : a.hp - b.hp))
      .slice(0, 2);
    if (foes.length === 0) return { ok: false, reason: '射程内无可用敌方目标。' };
    const dice = actor.level >= 5 ? '2d10' : '1d10';
    const draconicCha = actor.subclassId === 'draconic_bloodline' && actor.level >= 6 ? Math.max(1, getAbilityMod(actor.abilities.CHA)) : 0;
    const spellAtk = getSpellAttackBonus(actor);
    const hitReport = [];
    let totalDamage = 0;
    for (const foe of foes) {
      const d20 = roller.rollD20({ modifier: spellAtk });
      const ac = getEffectiveAC(foe);
      if (d20.isCrit || (!d20.isFumble && d20.total >= ac)) {
        const dmg = roller.rollFormula(dice, { isCrit: d20.isCrit, extraFlat: draconicCha }).total;
        const dealt = engine._applyDamage(foe, dmg, 'Fire', actor.id);
        totalDamage += dealt;
        hitReport.push(`${foe.name}(${dealt}伤)`);
      } else {
        hitReport.push(`${foe.name}(未命中)`);
      }
    }
    engine.log(`${actor.name} 发动《超魔：成双法术》，双发赤焰光束分击：${hitReport.join('、')}！`, 'spell', ALLOWED_VECTOR_ICONS.ELDRITCH);
    return { ok: true, targetsCount: foes.length, damage: totalDamage };
  }

  if (actionId === 'metamagic_quickened') {
    const dc = getSpellSaveDC(actor);
    const draconicCha = actor.subclassId === 'draconic_bloodline' && actor.level >= 6 ? Math.max(1, getAbilityMod(actor.abilities.CHA)) : 0;
    const dice = actor.level >= 5 ? '8d6' : '5d6';
    const raw = roller.rollFormula(dice, { extraFlat: draconicCha }).total;
    const victims = Array.from(engine.combatants.values()).filter(
      (u) => u.hp > 0 && u.faction !== actor.faction && engine.distance2D(point, u.position) <= 4.0
    );
    const targetsList = victims.length > 0 ? victims : target && target.hp > 0 ? [target] : [];
    let totalDamage = 0;
    const hitLog = [];
    for (const v of targetsList) {
      const save = engine._rollSave(v, 'DEX', dc);
      const dealt = engine._applyDamage(v, save.success ? Math.floor(raw / 2) : raw, 'Fire', actor.id);
      totalDamage += dealt;
      hitLog.push(`${v.name}(${dealt}伤)`);
    }
    engine._handleSurfaceElementalReactions(point, 'Fire', actor.id, 4.0);
    engine.log(
      `${actor.name} 以附赠动作发动《超魔：瞬发法术》轰出烈焰爆破（${dice}，DC ${dc}）：${hitLog.join('、') || '引燃地表'}！`,
      'spell',
      ALLOWED_VECTOR_ICONS.FIREBALL
    );
    return { ok: true, damage: totalDamage, hitCount: targetsList.length };
  }

  if (actionId === 'tempestuous_flight') {
    actor.disengaged = true;
    const destY = point.y !== undefined ? Number(point.y) : engine.getElevationAt(point.x, point.z, actor.position.y);
    if (actor.level >= 6) {
      const pulseDmg = Math.max(2, Math.floor(actor.level / 2) + getAbilityMod(actor.abilities.CHA));
      for (const foe of engine.combatants.values()) {
        if (foe.hp > 0 && foe.faction !== actor.faction && engine.distance2D(actor.position, foe.position) <= 3.0) {
          engine._applyDamage(foe, pulseDmg, 'Lightning', actor.id);
        }
      }
    }
    actor.position = { x: Number(point.x), y: destY, z: Number(point.z) };
    engine.log(
      `${actor.name} 御风施展《风暴飞行跃迁》，无视借机攻击飘然飞抵 (${actor.position.x.toFixed(1)}, 高程 ${actor.position.y.toFixed(1)}m, ${actor.position.z.toFixed(1)})！`,
      'spell',
      ALLOWED_VECTOR_ICONS.LIGHTNING
    );
    return { ok: true, position: { ...actor.position } };
  }

  // 9. EXISTING 6 SUBCLASS SPECIALIZATIONS
  if (actionId === 'precision_attack') {
    if (!target) return { ok: false, reason: '需要指定近战目标。' };
    const supRoll = roller.rollFormula('1d8');
    addCondition(actor, 'precision_bonus_temp', 1, actor.id, { bonus: supRoll.total });
    const hitRes = engine._resolveWeaponAttack(actor, target, actor.meleeWeapon);
    removeCondition(actor, 'precision_bonus_temp');
    if (hitRes.hit && target.hp > 0) {
      const extra = engine._applyDamage(target, supRoll.total, actor.meleeWeapon.damageType, actor.id);
      const dc = 8 + prof + getAbilityMod(actor.abilities.STR);
      const save = engine._rollSave(target, 'STR', dc);
      if (!save.success) {
        addCondition(target, 'disarmed_weakened', 2, actor.id);
        engine.log(`${target.name} 遭《精准缴械战技》挑飞主兵刃（力量豁免失败），额外受 ${extra} 伤且攻势受挫！`, 'tactical', ALLOWED_VECTOR_ICONS.SWORD);
      }
    }
    return hitRes;
  }

  if (actionId === 'weapon_bond') {
    if (!target) return { ok: false, reason: '需要指定近战目标。' };
    const hitRes = engine._resolveWeaponAttack(actor, target, actor.meleeWeapon);
    if (hitRes.hit && target.hp > 0) {
      const forceExtra = engine._applyDamage(target, roller.rollFormula('1d6').total, 'Force', actor.id);
      addCondition(target, 'eldritch_undercut', 2, actor.id);
      engine.log(`${actor.name} 的《奥法武器绑定斩》贯入 +${forceExtra} 点力场伤害，削弱 ${target.name} 的法术豁免！`, 'spell', ALLOWED_VECTOR_ICONS.ELDRITCH);
    }
    return hitRes;
  }

  if (actionId === 'arcane_ward') {
    const wardHp = actor.level * 2 + Math.max(1, getAbilityMod(actor.abilities.INT));
    actor.tempHp = Math.max(actor.tempHp || 0, wardHp);
    actor.acBonusTemp = (actor.acBonusTemp || 0) + 1;
    engine.log(`${actor.name} 激活《奥术守御护盾》，获得 ${wardHp} 点奥术吸收护盾与 +1 AC！`, 'spell', ALLOWED_VECTOR_ICONS.SHIELD);
    return { ok: true, wardHp };
  }

  if (actionId === 'gloom_dread_ambusher') {
    if (!target) return { ok: false, reason: '《幽域恐惧伏击》需要指定目标。' };
    actor.moveRemaining = Number(((actor.moveRemaining || 0) + 3.0).toFixed(2));
    const isMelee = engine.distance2D(actor.position, target.position) <= 2.2;
    const wpn = isMelee ? actor.meleeWeapon : actor.rangedWeapon;
    const hitRes = engine._resolveWeaponAttack(actor, target, wpn, { isRanged: !isMelee });
    let extra = 0;
    if (hitRes.hit && target.hp > 0) {
      extra = engine._applyDamage(target, roller.rollFormula('1d8', { isCrit: hitRes.isCrit }).total, wpn.damageType, actor.id);
    }
    engine.log(`${actor.name} 首轮免费发动《幽域恐惧伏击》${hitRes.hit ? `，额外贯入 +${extra} 点伏击杀伤` : ''}！`, 'tactical', ALLOWED_VECTOR_ICONS.BOW);
    return { ok: true, hit: hitRes.hit, damage: (hitRes.damage || 0) + extra };
  }

  if (actionId === 'colossus_slayer_strike') {
    if (!target) return { ok: false, reason: '需要指定目标。' };
    const wasWounded = target.hp < target.maxHp;
    const isMelee = engine.distance2D(actor.position, target.position) <= 2.2;
    const wpn = isMelee ? actor.meleeWeapon : actor.rangedWeapon;
    const hitRes = engine._resolveWeaponAttack(actor, target, wpn, { isRanged: !isMelee });
    let extra = 0;
    if (hitRes.hit && wasWounded && target.hp > 0) {
      extra = engine._applyDamage(target, roller.rollFormula('1d8', { isCrit: hitRes.isCrit }).total, wpn.damageType, actor.id);
      engine.log(`${actor.name} 触发《巨像屠夫》，撕裂已受伤的 ${target.name} 额外 +${extra} 点伤害！`, 'attack', ALLOWED_VECTOR_ICONS.BOW);
    }
    return { ok: true, hit: hitRes.hit, damage: (hitRes.damage || 0) + extra };
  }

  if (actionId === 'warding_flare') {
    actor.acBonusTemp = (actor.acBonusTemp || 0) + 3;
    engine.log(`${actor.name} 绽放《守御闪光》，刺目圣辉致盲来袭攻势，AC 提升 +3！`, 'reaction', ALLOWED_VECTOR_ICONS.CROWN);
    return { ok: true, ac: getEffectiveAC(actor) };
  }

  if (actionId === 'tempest_destructive_wrath') {
    const dc = getSpellSaveDC(actor);
    const maxLightning = actor.level >= 5 ? 36 : 24;
    const victims = Array.from(engine.combatants.values()).filter(
      (u) => u.hp > 0 && u.faction !== actor.faction && engine.distance2D(point, u.position) <= 3.5
    );
    const targetsList = victims.length > 0 ? victims : target && target.hp > 0 ? [target] : [];
    const hitLog = [];
    let totalDamage = 0;
    for (const v of targetsList) {
      const save = engine._rollSave(v, 'DEX', dc);
      const dealt = engine._applyDamage(v, save.success ? Math.floor(maxLightning / 2) : maxLightning, 'Lightning', actor.id);
      totalDamage += dealt;
      if (actor.level >= 6 && v.hp > 0) {
        engine.applyForcedDisplacement(point, v, 3.0, actor.id);
      }
      hitLog.push(`${v.name}(${dealt}满骰雷伤)`);
    }
    engine._handleSurfaceElementalReactions(point, 'Lightning', actor.id, 4.0);
    engine.log(
      `${actor.name} 引导风暴神力降下【满骰爆发】《毁灭神怒雷暴》（满骰基数 ${maxLightning}，DC ${dc}）：${hitLog.join('、') || '雷击大地'}！`,
      'spell',
      ALLOWED_VECTOR_ICONS.LIGHTNING
    );
    return { ok: true, maxRollDamage: maxLightning, totalDamage };
  }

  if (actionId === 'assassinate_ambush') {
    if (!target) return { ok: false, reason: '《刺客暗杀》需要指定目标。' };
    const surprisedOrFirstRound = engine.round <= 1 || actor.hidden;
    const isMelee = engine.distance2D(actor.position, target.position) <= 2.2;
    const wpn = isMelee ? actor.meleeWeapon : actor.rangedWeapon;
    return engine._resolveWeaponAttack(actor, target, wpn, {
      isRanged: !isMelee,
      forceSneakCheck: true,
      forceAdvantage: surprisedOrFirstRound,
      forceAutoCrit: surprisedOrFirstRound
    });
  }

  // 10. V18 ISEKAI & DUNGEON ECOLOGY 4 SUBCLASSES SIGNATURE ACTIONS
  if (actionId === 'iron_wok_parry_riposte') {
    actor.acBonusTemp = (actor.acBonusTemp || 0) + 3;
    let counterDamage = 0;
    if (target && target.hp > 0 && engine.distance2D(actor.position, target.position) <= 2.5) {
      const mod = Math.max(getAbilityMod(actor.abilities.STR), getAbilityMod(actor.abilities.DEX));
      const bludgeon = roller.rollFormula('1d8', { extraFlat: Math.max(1, mod) }).total;
      const fireExtra = roller.rollFormula('1d4').total;
      counterDamage += engine._applyDamage(target, bludgeon, 'Bludgeoning', actor.id);
      if (target.hp > 0) counterDamage += engine._applyDamage(target, fireExtra, 'Fire', actor.id);
    }
    engine.log(
      `${actor.name} 横起精钢大铁锅施展《精钢大铁锅格挡反击》，AC 提升 +3${
        counterDamage > 0 && target ? `，滚烫锅底反震 ${target.name} ${counterDamage} 点复合伤害` : ''
      }！`,
      'reaction',
      ALLOWED_VECTOR_ICONS.SHIELD
    );
    return { ok: true, ac: getEffectiveAC(actor), counterDamage };
  }

  if (actionId === 'combat_hot_soup_ladle') {
    const recipient = target || actor;
    const wisBonus = Math.max(1, getAbilityMod(actor.abilities.WIS));
    const gourmetBonus = actor.featFlags?.gourmetMealStatBonus ? 4 : 0;
    const rawHeal = roller.rollFormula('2d6', { extraFlat: wisBonus + gourmetBonus }).total;
    removeCondition(recipient, 'poisoned');
    removeCondition(recipient, 'frightened');
    const healed = engine._applyHeal(recipient, rawHeal);
    recipient.tempHp = Math.max(recipient.tempHp || 0, 4 + wisBonus);
    engine.log(
      `${actor.name} 舀起滚烫魔物高汤发动《战地热汤急救投喂》，为 ${recipient.name} 恢复 ${healed} 点生命值、驱散异常并赋予 ${4 + wisBonus} 点暖胃护盾！`,
      'heal',
      ALLOWED_VECTOR_ICONS.HEAL
    );
    return { ok: true, recipientId: recipient.id, healed, tempHp: recipient.tempHp };
  }

  if (actionId === 'ecological_weakpoint_cleave') {
    if (!target) return { ok: false, reason: '《庖丁解魔弱点斩》需要指定目标。' };
    const isMelee = engine.distance2D(actor.position, target.position) <= 2.4;
    const wpn = isMelee ? actor.meleeWeapon : actor.rangedWeapon;
    const hitRes = engine._resolveWeaponAttack(actor, target, wpn, { isRanged: !isMelee, forceAdvantage: true });
    let anatomyDamage = 0;
    if (hitRes.hit && target.hp > 0) {
      const dice = actor.featFlags?.monsterButcherBonusDamage ? '3d8' : '2d8';
      anatomyDamage = engine._applyDamage(
        target,
        roller.rollFormula(dice, { isCrit: hitRes.isCrit }).total,
        wpn.damageType || 'Slashing',
        actor.id
      );
      addCondition(target, 'sundered_armor', 2, actor.id, { acPenalty: -2 });
    }
    engine.log(
      `${actor.name} 顺着甲壳筋膜缝隙施展《庖丁解魔弱点斩》${
        hitRes.hit ? `，精准卸甲（AC -2）并追加 +${anatomyDamage} 点生态解剖重创` : ''
      }！`,
      'tactical',
      ALLOWED_VECTOR_ICONS.SWORD
    );
    return { ok: true, hit: hitRes.hit, damage: (hitRes.damage || 0) + anatomyDamage, anatomyDamage };
  }

  if (actionId === 'chantless_calculus_surge') {
    const intBonus = Math.max(2, getAbilityMod(actor.abilities.INT));
    addCondition(actor, 'chantless_calculus_ready', 2, actor.id, { spellBonus: 2, bonusForceDamage: intBonus });
    let dealt = 0;
    if (target && target.hp > 0) {
      const beamDmg = roller.rollFormula('2d8', { extraFlat: intBonus }).total;
      dealt = engine._applyDamage(target, beamDmg, 'Force', actor.id);
    }
    actor.tempHp = Math.max(actor.tempHp || 0, actor.level + intBonus);
    engine.log(
      `${actor.name} 展开微积分星算矩阵瞬发《微积分无咏唱瞬构》${
        dealt > 0 && target ? `，力场星束贯穿 ${target.name} ${dealt} 点伤害，` : '，'
      }下一道法术 DC +2！`,
      'spell',
      ALLOWED_VECTOR_ICONS.ELDRITCH
    );
    return { ok: true, damage: dealt, tempHp: actor.tempHp, spellBonus: 2 };
  }

  if (actionId === 'astrolabe_mana_refraction') {
    const dc = getSpellSaveDC(actor) + (hasCondition(actor, 'chantless_calculus_ready') ? 2 : 0);
    const isAurora = engine.weatherState === 'mana_aurora_tide';
    const dice = isAurora ? '4d8' : '3d8';
    const raw = roller.rollFormula(dice).total;
    const foes = Array.from(engine.combatants.values()).filter(
      (u) => u.hp > 0 && u.faction !== actor.faction && engine.distance2D(point, u.position) <= 3.4
    );
    let totalDamage = 0;
    for (const foe of foes) {
      const save = engine._rollSave(foe, 'INT', dc);
      totalDamage += engine._applyDamage(foe, save.success ? Math.floor(raw / 2) : raw, 'Force', actor.id);
    }
    let restoredSlotLevel = 0;
    if ((actor.spellSlots?.[1] || 0) < (actor.maxSpellSlots?.[1] || 0)) {
      actor.spellSlots[1] += 1;
      restoredSlotLevel = 1;
    }
    engine.log(
      `${actor.name} 展开立体星盘施展《星盘魔素极光折跃》（${dice}，DC ${dc}），对 ${foes.length} 名敌军共造成 ${totalDamage} 点力场折射伤害${
        restoredSlotLevel > 0 ? '并回收 1 枚一环法术位' : ''
      }！`,
      'spell',
      ALLOWED_VECTOR_ICONS.LIGHTNING
    );
    return { ok: true, hitCount: foes.length, damage: totalDamage, restoredSlotLevel };
  }

  if (actionId === 'true_eye_weakness_expose') {
    if (!target) return { ok: false, reason: '《真眼破绽洞悉》需要指定敌方目标。' };
    removeCondition(target, 'invisible');
    addCondition(target, 'true_eye_exposed', 3, actor.id, { acPenalty: -2 });
    addCondition(target, 'vow_of_enmity_marked', 2, actor.id);
    const insightDmg = engine._applyDamage(
      target,
      roller.rollFormula('1d8', { extraFlat: Math.max(1, getAbilityMod(actor.abilities.INT)) }).total,
      'Psychic',
      actor.id
    );
    engine.log(
      `${actor.name} 凝视发动《真眼破绽洞悉》，彻底看破 ${target.name} 的魔核弱点与伪装（全队对其攻击获优势，精神震慑 ${insightDmg} 伤）！`,
      'tactical',
      ALLOWED_VECTOR_ICONS.D20
    );
    return { ok: true, exposedTargetId: target.id, damage: insightDmg };
  }

  if (actionId === 'dawn_covenant_heroic_pursuit') {
    if (!target) return { ok: false, reason: '《破邪晓光勇者追击》需要指定敌方目标。' };
    actor.disengaged = true;
    const dx = target.position.x - actor.position.x;
    const dz = target.position.z - actor.position.z;
    const dist = Math.hypot(dx, dz) || 1;
    const landX = dist > 1.6 ? target.position.x - (dx / dist) * 1.4 : actor.position.x;
    const landZ = dist > 1.6 ? target.position.z - (dz / dist) * 1.4 : actor.position.z;
    const landY = engine.getElevationAt(landX, landZ, target.position.y);
    actor.position = { x: Number(landX.toFixed(2)), y: landY, z: Number(landZ.toFixed(2)) };
    const hitRes = engine._resolveWeaponAttack(actor, target, actor.meleeWeapon, { forceAdvantage: true });
    let radiantDmg = 0;
    if (hitRes.hit && target.hp > 0) {
      const dice = target.isUndeadOrFiend ? '3d8' : '2d8';
      radiantDmg = engine._applyDamage(target, roller.rollFormula(dice, { isCrit: hitRes.isCrit }).total, 'Radiant', actor.id);
    }
    engine.log(
      `${actor.name} 化作金色流星突进至 ${target.name} 身前发动《破邪晓光勇者追击》${
        hitRes.hit ? `，圣剑迸发 +${radiantDmg} 点破邪晓光伤害` : ''
      }！`,
      'spell',
      ALLOWED_VECTOR_ICONS.CROWN
    );
    return { ok: true, position: { ...actor.position }, hit: hitRes.hit, damage: (hitRes.damage || 0) + radiantDmg };
  }

  if (actionId === 'aegis_against_eclipse_miasma') {
    const chaBonus = Math.max(2, getAbilityMod(actor.abilities.CHA));
    const cleansedAllies = [];
    for (const ally of engine.combatants.values()) {
      if (ally.hp > 0 && ally.faction === actor.faction && engine.distance2D(actor.position, ally.position) <= 4.8) {
        removeCondition(ally, 'poisoned');
        removeCondition(ally, 'frightened');
        ally.tempHp = Math.max(ally.tempHp || 0, 6 + chaBonus);
        addCondition(ally, 'aura_of_protection', 4, actor.id, { saveBonus: chaBonus });
        cleansedAllies.push(ally.name);
      }
    }
    if (Array.isArray(engine.surfaces)) {
      for (const surf of engine.surfaces) {
        if (
          ['necrotic_miasma', 'deathfog', 'poison_cloud'].includes(surf.type) &&
          engine.distance2D(actor.position, surf) <= 5.5
        ) {
          surf.type = 'consecrated_ground';
          surf.turnsRemaining = 3;
        }
      }
    }
    engine.log(
      `${actor.name} 高举晓光圣剑展开《破瘴誓约圣域》，涤清蚀日死瘴并为 ${cleansedAllies.join('、')} 赋予 +${chaBonus} 豁免圣护与 ${6 + chaBonus} 点护盾！`,
      'spell',
      ALLOWED_VECTOR_ICONS.SHIELD
    );
    return { ok: true, saveBonus: chaBonus, cleansedAllies };
  }

  // Fallback to standard spell resolution (Moonbeam, Dissonant Whispers, Sculpted Fireball, Radiance of the Dawn, V18 Grimoire Spells, etc.)
  return engine._resolveSpellExecution(actor, actionDef, { target, point, castLevel });
}

/**
 * Installs unobtrusive polymorphic hooks onto BG3CombatEngine so all 12 classes, 24 subclasses,
 * 3D Wild Shape HP bars, Thief 2x Bonus Actions, Barbarian Rage, Paladin Smite/Aura, Monk Ki,
 * Bardic Inspiration, and Sorcerer Metamagic run seamlessly out of the box!
 */
export function installExpandedClassCombatHooks(CombatEngineClass = BG3CombatEngine) {
  if (!CombatEngineClass?.prototype || CombatEngineClass.prototype._expanded12ClassesInstalled) {
    return CombatEngineClass;
  }

  const proto = CombatEngineClass.prototype;
  proto._expanded12ClassesInstalled = true;

  const origGetEffectiveCost = proto.getEffectiveActionCost;
  proto.getEffectiveActionCost = function patchedGetEffectiveActionCost(unit, actionDef) {
    if (actionDef?.moonDruidBonusAction && unit?.classId === 'druid' && unit?.subclassId === 'circle_of_the_moon') {
      return 'bonus';
    }
    if (
      actionDef?.actionCost === 'action' &&
      (unit?.featFlags?.chantlessLifestyleAndLv1BonusAction || hasCondition(unit, 'chantless_calculus_ready')) &&
      (String(actionDef?.isekaiCategory || '').startsWith('lifestyle') || (actionDef?.category === 'spell' && Number(actionDef?.level || 0) <= 1)) &&
      Number(unit?.action || 0) === 0 &&
      Number(unit?.bonusAction || 0) >= 1
    ) {
      return 'bonus';
    }
    return origGetEffectiveCost.call(this, unit, actionDef);
  };

  const origBeginTurn = proto._beginTurnForUnit;
  proto._beginTurnForUnit = function patchedBeginTurnForUnit(unit) {
    origBeginTurn.call(this, unit);
    if (!unit || unit.hp <= 0) return;
    // Thief Fast Hands: 2 Bonus Actions every turn!
    if (unit.classId === 'rogue' && unit.subclassId === 'thief' && (unit.level >= 3 || unit.fastHandsTwoBonusActions)) {
      if (!hasCondition(unit, 'paralyzed') && !hasCondition(unit, 'asleep')) {
        unit.bonusAction = 2;
      }
    }
    // Gloom Stalker round-1 Dread Ambusher reset
    if (this.round === 1 && unit.classId === 'ranger' && unit.subclassId === 'gloom_stalker' && unit.classResources) {
      unit.classResources.dreadAmbusherAvailable = 1;
    }
    // Spike Growth surface tick
    for (const surf of this.getSurfacesAt(unit.position.x, unit.position.z)) {
      if (surf.type === 'spikes') {
        const dmg = this.roller.rollFormula('2d4').total;
        this.log(`狰狞的《荆棘丛生》刺穿 ${unit.name} 双足，造成 ${dmg} 点穿刺伤害。`, 'hazard', ALLOWED_VECTOR_ICONS.BOW);
        this._applyDamage(unit, dmg, 'Piercing', surf.ownerId);
      }
    }
  };

  const origExecuteAction = proto.executeAction;
  proto.executeAction = function patchedExecuteAction(params = {}) {
    const { actionId } = params;
    if (actionId && (CLASS_SIGNATURE_ACTIONS[actionId] || EXPANDED_PHB_SPELLS[actionId]) && !SPELLS_AND_ACTIONS[actionId]) {
      return executeExpandedClassAction(this, params);
    }
    return origExecuteAction.call(this, params);
  };

  const origResolveWeaponAttack = proto._resolveWeaponAttack;
  proto._resolveWeaponAttack = function patchedResolveWeaponAttack(attacker, target, weapon, opts = {}) {
    if (!attacker || !target) return origResolveWeaponAttack.call(this, attacker, target, weapon, opts);

    // Grant temporary advantage for Reckless Attack, Vow of Enmity, Shadow Step, Direwolf Pack Tactics, or Assassin Ambush
    const hadHidden = attacker.hidden;
    const vowMarked = hasCondition(target, 'vow_of_enmity_marked');
    const shadowAdv = hasCondition(attacker, 'shadow_step_advantage');
    const packAdv =
      attacker.wildShapeState?.active &&
      attacker.wildShapeState.packTactics &&
      Array.from(this.combatants.values()).some(
        (ally) =>
          ally.id !== attacker.id &&
          ally.hp > 0 &&
          ally.faction === attacker.faction &&
          this.distance2D(ally.position, target.position) <= 2.0
      );
    if (opts.forceAdvantage || vowMarked || shadowAdv || packAdv) {
      attacker.hidden = true;
    }
    if (shadowAdv) removeCondition(attacker, 'shadow_step_advantage');

    const wasWounded = target.hp < target.maxHp;
    const res = origResolveWeaponAttack.call(this, attacker, target, weapon, opts);
    if (!hadHidden && !res.hit) attacker.hidden = false;

    if (res.hit) {
      let bonusDmg = 0;
      const isCrit = res.isCrit || Boolean(opts.forceAutoCrit);

      if (opts.forceAutoCrit && !res.isCrit && target.hp > 0) {
        const critExtra = this.roller.rollFormula((weapon || attacker.meleeWeapon).damageDice).total;
        bonusDmg += this._applyDamage(target, critExtra, (weapon || attacker.meleeWeapon).damageType, attacker.id);
        res.isCrit = true;
      }

      // Barbarian Rage +2 melee damage
      if (!opts.isRanged && hasCondition(attacker, 'raging') && target.hp > 0) {
        bonusDmg += this._applyDamage(target, 2, (weapon || attacker.meleeWeapon).damageType, attacker.id);
      }

      // Sacred Weapon +1d4 Radiant
      if (!opts.isRanged && hasCondition(attacker, 'sacred_weapon_blessed') && target.hp > 0) {
        bonusDmg += this._applyDamage(target, this.roller.rollFormula('1d4', { isCrit }).total, 'Radiant', attacker.id);
      }

      // Hunter Ranger passive Colossus Slayer (+1d8 once per turn against wounded targets)
      if (attacker.classId === 'ranger' && attacker.subclassId === 'hunter' && wasWounded && target.hp > 0 && attacker._colossusTurn !== this.round) {
        attacker._colossusTurn = this.round;
        const colDmg = this.roller.rollFormula('1d8', { isCrit }).total;
        bonusDmg += this._applyDamage(target, colDmg, (weapon || attacker.meleeWeapon).damageType, attacker.id);
        this.log(`${attacker.name} 被动触发《巨像屠夫》，追加 +${colDmg} 点重创！`, 'attack', ALLOWED_VECTOR_ICONS.BOW);
      }

      // Fiend Warlock Dark One's Blessing temp HP on kill
      if (target.hp <= 0 && attacker.classId === 'warlock' && attacker.subclassId === 'fiend') {
        const gain = attacker.level + Math.max(1, getAbilityMod(attacker.abilities.CHA));
        attacker.tempHp = Math.max(attacker.tempHp || 0, gain);
        this.log(`${attacker.name} 触发《黑暗魔君的祝福》，汲取亡魂获得 ${gain} 点临时生命！`, 'spell', ALLOWED_VECTOR_ICONS.FIREBALL);
      }

      // Great Old One Warlock Mortal Reminder AoE fear on Crit
      if (res.isCrit && attacker.classId === 'warlock' && attacker.subclassId === 'great_old_one' && target.hp > 0) {
        addCondition(target, 'frightened', 2, attacker.id);
        this.log(`${attacker.name} 暴击触发《致命提醒》，旧日低语令 ${target.name} 陷入恐慌！`, 'status', ALLOWED_VECTOR_ICONS.ELDRITCH);
      }

      res.damage = (res.damage || 0) + bonusDmg;
    }

    return res;
  };

  // Evocation Wizard Sculpt Spells: Allies excluded from AoE Fireball / Shatter / Burning Hands / Thunderwave!
  const origCollectTargets = proto._collectSpellTargets;
  proto._collectSpellTargets = function patchedCollectSpellTargets(caster, spell, directTarget, point) {
    const rawList = origCollectTargets.call(this, caster, spell, directTarget, point);
    if (spell?.allyImmune || (caster?.classId === 'wizard' && caster?.subclassId === 'evocation')) {
      return rawList.filter((u) => u.faction !== caster.faction);
    }
    return rawList;
  };

  // Druid 3D Wild Shape Independent Beast HP Bar absorption + auto-revert on depletion!
  const origApplyDamage = proto._applyDamage;
  proto._applyDamage = function patchedApplyDamage(target, rawAmount, damageType = 'Physical', sourceId = null) {
    if (target?.wildShapeState?.active && target.wildShapeState.beastHp > 0) {
      let dmg = Math.max(0, Math.floor(Number(rawAmount) || 0));
      if (Array.isArray(target.resistances) && target.resistances.includes(damageType)) {
        dmg = Math.max(1, Math.floor(dmg / 2));
      }
      if (dmg <= target.wildShapeState.beastHp) {
        target.wildShapeState.beastHp -= dmg;
        if (target.wildShapeState.beastHp === 0) {
          const rev = revertWildShape3DMorph(target, '野兽形态生命耗尽');
          this.log(`${target.name} 的【${rev.prevFormName}】承受重创耗尽生命，自动解除变形恢复人形！`, 'status', ALLOWED_VECTOR_ICONS.HIDE);
        }
        return dmg;
      }
      const overflow = dmg - target.wildShapeState.beastHp;
      const absorbed = target.wildShapeState.beastHp;
      const rev = revertWildShape3DMorph(target, '野兽形态击破溢出');
      this.log(`${target.name} 的【${rev.prevFormName}】被击破（抵消 ${absorbed} 点伤害），溢出伤害贯入本体！`, 'status', ALLOWED_VECTOR_ICONS.HIDE);
      return absorbed + origApplyDamage.call(this, target, overflow, damageType, sourceId);
    }

    const dealt = origApplyDamage.call(this, target, rawAmount, damageType, sourceId);
    if (target?.hp <= 0 && sourceId) {
      const killer = this.combatants.get(sourceId);
      if (killer && killer.classId === 'warlock' && killer.subclassId === 'fiend') {
        const gain = killer.level + Math.max(1, getAbilityMod(killer.abilities.CHA));
        killer.tempHp = Math.max(killer.tempHp || 0, gain);
      }
    }
    return dealt;
  };

  // Short Rest & Long Rest restoration for all 12 classes' resources
  const origShortRest = proto.shortRest;
  proto.shortRest = function patchedShortRest(partyUnits = []) {
    const res = origShortRest.call(this, partyUnits);
    if (!res.ok) return res;
    for (const u of partyUnits) {
      if (!u?.classResources) continue;
      const cr = u.classResources;
      if (cr.maxKiPoints) cr.kiPoints = cr.maxKiPoints;
      if (cr.maxWildShapeCharges) cr.wildShapeCharges = cr.maxWildShapeCharges;
      if (cr.maxChannelDivinityCharges) cr.channelDivinityCharges = cr.maxChannelDivinityCharges;
      if (cr.maxSuperiorityDice) cr.superiorityDice = cr.maxSuperiorityDice;
      if (cr.bardicShortRestRecharge && cr.maxBardicInspirationCharges) {
        cr.bardicInspirationCharges = cr.maxBardicInspirationCharges;
      }
      if (cr.maxGourmetBrothServings) cr.gourmetBrothServings = cr.maxGourmetBrothServings;
      if (cr.maxAstrolabeCalculusCharges) cr.astrolabeCalculusCharges = cr.maxAstrolabeCalculusCharges;
      if (cr.maxTrueEyeAppraisalCharges) cr.trueEyeAppraisalCharges = cr.maxTrueEyeAppraisalCharges;
      if (cr.maxDawnHeroicCovenantCharges) cr.dawnHeroicCovenantCharges = cr.maxDawnHeroicCovenantCharges;
    }
    return res;
  };

  const origLongRest = proto.longRest;
  proto.longRest = function patchedLongRest(partyUnits = [], campContext = {}) {
    for (const u of partyUnits) {
      if (u?.wildShapeState?.active) revertWildShape3DMorph(u, '长休恢复人形');
    }
    const res = origLongRest.call(this, partyUnits, campContext);
    if (!res.ok) return res;
    for (const u of partyUnits) {
      if (!u) continue;
      u.classResources = buildExpandedClassResources(u.classId, u.subclassId, u.level, u.abilities, u.raceId);
      if (u.classId === 'wizard' && u.subclassId === 'abjuration' && u.level >= 2) {
        u.tempHp = Math.max(u.tempHp || 0, u.classResources.arcaneWardMaxHp);
      }
    }
    return res;
  };

  return CombatEngineClass;
}

// Auto-install hooks onto BG3CombatEngine upon module load
installExpandedClassCombatHooks(BG3CombatEngine);

export default {
  ALLOWED_VECTOR_ICONS,
  WILD_SHAPE_BEAST_FORMS,
  CLASS_SIGNATURE_ACTIONS,
  MERGED_SPELLS_AND_ACTIONS,
  EXPANDED_CLASSES,
  EXPANDED_CLASS_LIST,
  EXPANDED_SUBCLASSES_BY_ID,
  EXPANDED_FEATS,
  V17_OPEN_WORLD_TACTICAL_FEATS_16,
  ISEKAI_FEATS_V18,
  ISEKAI_SUBCLASSES_V18,
  EXPANDED_LEVEL_5_UNLOCKS,
  applyWildShape3DMorph,
  revertWildShape3DMorph,
  applyExpandedFeatToCharacter,
  buildExpandedSpellSlots,
  buildExpandedClassResources,
  buildExpandedClassCharacter,
  levelUpExpandedCharacter,
  executeExpandedClassAction,
  installExpandedClassCombatHooks
};
