/**
 * src/rules/expansions/PlayableRacesAndMorphs.js
 * Chronicles of the Cinder Crown (《烬冠之门》)
 * CC-BY-4.0 SRD 5.1 & Original World Lexicon Playable Races (17 Races, 29 Subraces),
 * Tactical Racial Innate Actions, and 0.07m 3D Micro-Voxel Anatomical Head & Stature Morphs.
 *
 * Strict compliance: ZERO Unicode emojis anywhere; vector SVG icon keys only.
 */

import {
  RaceAndSubraceBase,
  GLOBAL_CONTENT_REGISTRY
} from '../../registry/PolymorphicBaseClasses.js';
import {
  defaultI18n,
  resolveTerm
} from '../../i18n/index.js';

// Register canonical subrace & lineage lexicon aliases on defaultI18n (read-only on src/i18n/**)
defaultI18n.registerLexiconAlias('race.deep_gnome', 'race.saltcave_gnome');
defaultI18n.registerLexiconAlias('deep_gnome', 'race.saltcave_gnome');
defaultI18n.registerLexiconAlias('clifferry_folk', 'race.clifferry_folk');
defaultI18n.registerLexiconAlias('lampborn', 'race.lampborn');
defaultI18n.registerLexiconAlias('ridgeborn', 'race.ridgeborn');
defaultI18n.registerLexiconAlias('catfolk', 'race.catfolk');
defaultI18n.registerLexiconAlias('woodland_giant', 'race.woodland_giant');
defaultI18n.registerLexiconAlias('veinsilver', 'material.veinsilver');
defaultI18n.registerLexiconAlias('mithral', 'material.veinsilver');
defaultI18n.registerLexiconAlias('mithral_ingot', 'material.veinsilver');

export const RACIAL_VOXEL_SIZE = 0.07;

// Packed micro-voxel material channel flags matching src/engine/VoxelMesherAndShaders.js
const MAT_MATTE = 0;
const MAT_METAL = 1;
const MAT_EMISSIVE = 2;

export const ALLOWED_VECTOR_ICONS = Object.freeze({
  CROWN: 'icon_crown',
  FIREBALL: 'icon_fireball',
  FROST: 'icon_frost',
  LIGHTNING: 'icon_lightning',
  ELDRITCH: 'icon_eldritch',
  SHIELD: 'icon_shield',
  SWORD: 'icon_sword',
  BOW: 'icon_bow',
  HEAL: 'icon_heal',
  EYE: 'icon_eye',
  ANVIL: 'icon_anvil',
  MISTY: 'icon_misty'
});

/**
 * Extended Playable Race polymorphic subclass (`instanceof RaceAndSubraceBase === true`)
 * Adds defensive characterSheet field initialization, Gold Dwarf +HP/level scaling,
 * racial skill proficiencies, and D&D 5e / BG3 passive combat hooks (Lucky, Savage Attacks,
 * Relentless Endurance, Gnome Cunning, Fey Ancestry, Astral Knowledge).
 */
export class PlayableRaceDefinition extends RaceAndSubraceBase {
  constructor(config = {}) {
    super(config);
    this.nameZh = config.nameZh || this.name;
    this.lexiconKey = config.lexiconKey || null;
    this.bonusSkills = Array.isArray(config.bonusSkills) ? [...config.bonusSkills] : [];
    this.bonusHpPerLevel = Number(config.bonusHpPerLevel ?? 0);
    this.mechanics = { ...(config.mechanics || {}) };
    if (Array.isArray(this.subraces)) {
      for (const sr of this.subraces) {
        if (sr && typeof sr === 'object' && !sr.nameZh) {
          sr.nameZh = sr.name;
        }
      }
    }
  }

  applyToCharacter(characterSheet, subraceId = null) {
    if (!characterSheet || typeof characterSheet !== 'object') {
      return characterSheet;
    }
    if (!characterSheet.abilities || typeof characterSheet.abilities !== 'object') {
      characterSheet.abilities = { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 };
    }
    if (!Array.isArray(characterSheet.resistances)) characterSheet.resistances = [];
    if (!Array.isArray(characterSheet.knownActions)) characterSheet.knownActions = [];
    if (!Array.isArray(characterSheet.dialogueTags)) characterSheet.dialogueTags = [];
    if (!Array.isArray(characterSheet.skills)) characterSheet.skills = [];

    const effectiveSubraceId = subraceId || characterSheet.subraceId || null;
    super.applyToCharacter(characterSheet, effectiveSubraceId);

    const sub = this.subraces.find((s) => s.id === effectiveSubraceId) || null;
    characterSheet.raceId = this.id;
    characterSheet.subraceId = sub ? sub.id : null;
    characterSheet.raceName = sub ? `${sub.name}` : this.name;

    const mergedSkills = [
      ...this.bonusSkills,
      ...(Array.isArray(sub?.bonusSkills) ? sub.bonusSkills : [])
    ];
    for (const sk of mergedSkills) {
      if (!characterSheet.skills.includes(sk)) {
        characterSheet.skills.push(sk);
      }
    }

    const hpPerLv = this.bonusHpPerLevel + Number(sub?.bonusHpPerLevel ?? 0);
    if (hpPerLv > 0 && typeof characterSheet.maxHp === 'number') {
      const lv = Math.max(1, Number(characterSheet.level) || 1);
      const bonusHp = hpPerLv * lv;
      characterSheet.maxHp += bonusHp;
      if (typeof characterSheet.hp === 'number') {
        characterSheet.hp = Math.min(characterSheet.maxHp, characterSheet.hp + bonusHp);
      }
    }

    characterSheet.racialMechanics = {
      ...(characterSheet.racialMechanics || {}),
      ...this.mechanics,
      ...(sub?.mechanics || {})
    };

    if (characterSheet.racialMechanics.relentlessEndurance) {
      characterSheet.classResources = characterSheet.classResources || {};
      characterSheet.classResources.relentlessEnduranceCharges = 1;
    }
    if (characterSheet.racialMechanics.stonesEndurance) {
      characterSheet.classResources = characterSheet.classResources || {};
      characterSheet.classResources.stonesEnduranceCharges = 1;
    }

    const rm = characterSheet.racialMechanics;
    if (rm.otherworldLanguageComprehension) {
      if (!Array.isArray(characterSheet.knownLanguages)) characterSheet.knownLanguages = [];
      for (const lang of ['通用语', '精灵语', '矮人语', '古黄金乡铭文', '古星门通译']) {
        if (!characterSheet.knownLanguages.includes(lang)) {
          characterSheet.knownLanguages.push(lang);
        }
      }
    }
    if (
      rm.nightHearingPerceptionBonus ||
      rm.scentTrackingBonus ||
      rm.sleightOfHandLockpickBonus ||
      rm.mimicDetectionBonus ||
      rm.ironPotCookingCheckBonus ||
      rm.trueEyeAppraisalIntuitionBonus
    ) {
      characterSheet.racialSkillBonuses = {
        ...(characterSheet.racialSkillBonuses || {}),
        ...(rm.nightHearingPerceptionBonus ? { perceptionNightHearing: rm.nightHearingPerceptionBonus, scentTracking: rm.scentTrackingBonus || rm.nightHearingPerceptionBonus } : null),
        ...(rm.sleightOfHandLockpickBonus ? { lockpicking: rm.sleightOfHandLockpickBonus, mimicDetection: rm.mimicDetectionBonus || rm.sleightOfHandLockpickBonus } : null),
        ...(rm.ironPotCookingCheckBonus ? { ironPotCooking: rm.ironPotCookingCheckBonus } : null),
        ...(rm.trueEyeAppraisalIntuitionBonus ? { trueEyeAppraisal: rm.trueEyeAppraisalIntuitionBonus } : null)
      };
    }

    return characterSheet;
  }
}

/**
 * 2. RACIAL_INNATE_ACTIONS
 * Matches SPELLS_AND_ACTIONS schema:
 * { id, name, icon, level: 0, cost, range, aoeRadius, damageFormula, damageType, saveAbility, description }
 * plus full combat-engine compatibility fields (enName, category, actionCost, aoe, damageDice, halfOnSave, targetType).
 */
export const RACIAL_INNATE_ACTIONS = Object.freeze({
  dragon_breath_fire: Object.freeze({
    id: 'dragon_breath_fire',
    name: '红龙火焰吐息',
    enName: 'Fire Breath Weapon',
    icon: ALLOWED_VECTOR_ICONS.FIREBALL,
    category: 'racial',
    level: 0,
    cost: 'action',
    actionCost: 'action',
    cooldown: 'short_rest',
    range: 4.5,
    aoeRadius: 4.5,
    aoe: Object.freeze({ shape: 'cone', radius: 4.5 }),
    attackType: 'save',
    damageFormula: '2d6',
    damageDice: '2d6',
    damageType: 'Fire',
    saveAbility: 'DEX',
    halfOnSave: true,
    ignitesGrease: true,
    targetType: 'area_enemy',
    concentration: false,
    description: '鼓动红龙火囊向前方 4.5m 锥形区域喷吐炽烈龙炎，造成 2d6 火焰伤害（敏捷豁免成功减半），并引燃区域内油腻地表（短休恢复）。'
  }),

  dragon_breath_lightning: Object.freeze({
    id: 'dragon_breath_lightning',
    name: '巨龙雷电吐息',
    enName: 'Lightning Breath Weapon',
    icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
    category: 'racial',
    level: 0,
    cost: 'action',
    actionCost: 'action',
    cooldown: 'short_rest',
    range: 9.0,
    aoeRadius: 9.0,
    aoe: Object.freeze({ shape: 'line', radius: 9.0, width: 1.5 }),
    attackType: 'save',
    damageFormula: '2d6',
    damageDice: '2d6',
    damageType: 'Lightning',
    saveAbility: 'DEX',
    halfOnSave: true,
    electrifiesWater: true,
    targetType: 'area_enemy',
    concentration: false,
    description: '蓝龙与青铜龙风暴血脉迸发，轰出贯通前方 9.0m 的高压雷弧光束，造成 2d6 闪电伤害（敏捷豁免成功减半），可导电浅水区域（短休恢复）。'
  }),

  dragon_breath_cold: Object.freeze({
    id: 'dragon_breath_cold',
    name: '银龙寒霜吐息',
    enName: 'Cold Breath Weapon',
    icon: ALLOWED_VECTOR_ICONS.FROST,
    category: 'racial',
    level: 0,
    cost: 'action',
    actionCost: 'action',
    cooldown: 'short_rest',
    range: 4.5,
    aoeRadius: 4.5,
    aoe: Object.freeze({ shape: 'cone', radius: 4.5 }),
    attackType: 'save',
    damageFormula: '2d6',
    damageDice: '2d6',
    damageType: 'Cold',
    saveAbility: 'CON',
    halfOnSave: true,
    slowMeters: 3.0,
    targetType: 'area_enemy',
    concentration: false,
    description: '吐出凛冽银龙冰雾席卷前方 4.5m 锥形区域，造成 2d6 冷冻伤害（体质豁免成功减半），冻结湿润地面并令失手者移速降低 3.0m（短休恢复）。'
  }),

  aasimar_radiant_soul: Object.freeze({
    id: 'aasimar_radiant_soul',
    name: '光耀羽翼形态',
    enName: 'Radiant Soul',
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    category: 'racial',
    level: 0,
    cost: 'bonus',
    actionCost: 'bonus',
    cooldown: 'long_rest',
    range: 0,
    aoeRadius: 3.0,
    aoe: Object.freeze({ shape: 'aura', radius: 3.0 }),
    attackType: 'self_buff',
    damageFormula: '1d8',
    damageDice: '1d8',
    damageType: 'Radiant',
    saveAbility: null,
    grantsCondition: 'radiant_wings',
    durationTurns: 10,
    targetType: 'self',
    concentration: false,
    description: '附赠动作：唤醒灯裔心灯本源，背后展开无形璀璨光翼持续 10 回合，免疫地形跌落阻碍，且每回合首次攻击或法术额外迸发 1d8 光耀伤害（长休恢复）。'
  }),

  stones_endurance: Object.freeze({
    id: 'stones_endurance',
    name: '石之坚韧',
    enName: 'Stone\'s Endurance',
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    category: 'racial',
    level: 0,
    cost: 'reaction',
    actionCost: 'reaction',
    cooldown: 'short_rest',
    range: 0,
    aoeRadius: 0,
    attackType: 'reaction_mitigation',
    damageFormula: '1d12+CON',
    mitigationDice: '1d12',
    addConMod: true,
    damageType: 'Bludgeoning',
    saveAbility: null,
    targetType: 'self',
    concentration: false,
    description: '反应：遭受敌方命中受伤瞬间，唤醒山岭巨裔岩肤，立即减免 1d12 + 体质调整值点即将承受的伤害（短休恢复）。'
  }),

  duergar_enlarge: Object.freeze({
    id: 'duergar_enlarge',
    name: '灰矮人变巨术',
    enName: 'Duergar Enlarge',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    category: 'racial',
    level: 0,
    cost: 'bonus',
    actionCost: 'bonus',
    cooldown: 'long_rest',
    range: 0,
    aoeRadius: 0,
    attackType: 'self_buff',
    damageFormula: '1d4',
    bonusWeaponDice: '1d4',
    damageType: 'Bludgeoning',
    saveAbility: null,
    grantsCondition: 'enlarged',
    durationTurns: 10,
    targetType: 'self',
    concentration: true,
    description: '附赠动作：激发下界灰矮人灵能使躯体倍增，力量检定、推击与力量豁免获得优势，且一切近战武器命中额外造成 +1d4 伤害（长休恢复）。'
  }),

  drow_faerie_fire: Object.freeze({
    id: 'drow_faerie_fire',
    name: '卓尔妖火术',
    enName: 'Drow Faerie Fire',
    icon: ALLOWED_VECTOR_ICONS.EYE,
    category: 'racial',
    level: 0,
    cost: 'action',
    actionCost: 'action',
    cooldown: 'long_rest',
    range: 18.0,
    aoeRadius: 6.0,
    aoe: Object.freeze({ shape: 'cube', radius: 6.0 }),
    attackType: 'save',
    damageFormula: '0',
    damageDice: '0',
    damageType: 'Radiant',
    saveAbility: 'DEX',
    inflictsCondition: 'faerie_fire_outlined',
    durationTurns: 10,
    targetType: 'area_enemy',
    concentration: true,
    description: '以幽紫磷火勾勒 6.0m 区域内所有目标轮廓；敏捷豁免失败者无法享受隐形，且我方对其发起的一切攻击掷骰均具有优势（长休恢复）。'
  }),

  drow_darkness: Object.freeze({
    id: 'drow_darkness',
    name: '卓尔黑暗术',
    enName: 'Drow Darkness',
    icon: ALLOWED_VECTOR_ICONS.MISTY,
    category: 'racial',
    level: 0,
    cost: 'action',
    actionCost: 'action',
    cooldown: 'long_rest',
    range: 18.0,
    aoeRadius: 4.5,
    aoe: Object.freeze({ shape: 'sphere', radius: 4.5 }),
    attackType: 'zone',
    damageFormula: '0',
    damageDice: '0',
    damageType: 'Necrotic',
    saveAbility: null,
    inflictsCondition: 'blinded_in_darkness',
    durationTurns: 10,
    targetType: 'area',
    concentration: true,
    description: '唤出半径 4.5m 的深渊魔法浓雾，隔绝远程视线并令普通黑暗视觉失效，令范围内无魔眼敌军陷入目盲（长休恢复）。'
  }),

  duergar_invisibility: Object.freeze({
    id: 'duergar_invisibility',
    name: '灰矮人隐形术',
    enName: 'Duergar Invisibility',
    icon: ALLOWED_VECTOR_ICONS.MISTY,
    category: 'racial',
    level: 0,
    cost: 'action',
    actionCost: 'action',
    cooldown: 'short_rest',
    range: 0,
    aoeRadius: 0,
    attackType: 'self_buff',
    damageFormula: '0',
    damageDice: '0',
    damageType: 'Psychic',
    saveAbility: null,
    grantsCondition: 'invisible',
    durationTurns: 10,
    targetType: 'self',
    concentration: true,
    description: '扭曲周身光线与心智感知进入隐形状态，移动不触发借机攻击，首次破隐一击具有优势（攻击或施法后解除）。'
  }),

  zariel_wrathful_smite: Object.freeze({
    id: 'zariel_wrathful_smite',
    name: '裂烬忿怒斩',
    enName: 'Riftcinder Wrathful Smite',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    category: 'racial',
    level: 0,
    cost: 'action',
    actionCost: 'action',
    cooldown: 'long_rest',
    range: 1.8,
    aoeRadius: 0,
    attackType: 'melee_smite',
    damageFormula: '1d6',
    bonusDamageDice: '1d6',
    damageType: 'Psychic',
    saveAbility: 'WIS',
    inflictsCondition: 'frightened',
    targetType: 'enemy',
    concentration: true,
    description: '灰烬裂隙古约战技：近战重劈附加 1d6 心灵灼痛伤害，并迫使目标进行感知豁免，失败者陷入恐慌且无法靠近（长休恢复）。'
  }),

  gith_psionic_jump: Object.freeze({
    id: 'gith_psionic_jump',
    name: '乘风纵跃',
    enName: 'Clifferry Windleap',
    icon: ALLOWED_VECTOR_ICONS.MISTY,
    category: 'racial',
    level: 0,
    cost: 'bonus',
    actionCost: 'bonus',
    cooldown: 'long_rest',
    range: 13.5,
    aoeRadius: 0,
    attackType: 'mobility',
    damageFormula: '0',
    damageDice: '0',
    damageType: 'Force',
    saveAbility: null,
    jumpMultiplier: 3.0,
    targetType: 'self',
    concentration: false,
    description: '附赠动作：以崖渡秘传念力强化双腿，本次跳跃距离翻至三倍（最高直跃 13.5m 高台、断桥或钟楼横梁，长休恢复）。'
  }),

  aasimar_healing_hands: Object.freeze({
    id: 'aasimar_healing_hands',
    name: '治愈之手',
    enName: 'Healing Hands',
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    category: 'racial',
    level: 0,
    cost: 'action',
    actionCost: 'action',
    cooldown: 'long_rest',
    range: 1.8,
    aoeRadius: 0,
    attackType: 'heal',
    damageFormula: '2d4',
    healDice: '2d4',
    damageType: 'Radiant',
    saveAbility: null,
    targetType: 'ally',
    concentration: false,
    description: '掌心流溢天界暖金圣辉抚平盟友创伤，立即恢复 2d4 + 等级加值点生命值并唤醒濒死同伴（长休恢复）。'
  }),

  silverwolf_gale_dash: Object.freeze({
    id: 'silverwolf_gale_dash',
    name: '银狼疾风突步',
    enName: 'Silverwolf Gale Dash',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    category: 'racial',
    level: 0,
    cost: 'bonus',
    actionCost: 'bonus',
    cooldown: 'short_rest',
    range: 0,
    aoeRadius: 0,
    attackType: 'self_buff',
    damageFormula: '1d6',
    bonusWeaponDice: '1d6',
    damageType: 'Piercing',
    saveAbility: null,
    speedBonusMeters: 4.5,
    grantsCondition: 'silverwolf_sprint',
    durationTurns: 2,
    targetType: 'self',
    concentration: false,
    description: '附赠动作：激发北境银狼夜猎血统，持续 2 回合移动速度爆发提升 +4.5m，夜间听音与嗅觉锁定使下一次近战攻击附带 +1d6 穿刺伤害（短休恢复）。'
  }),

  ambercat_nimble_pounce: Object.freeze({
    id: 'ambercat_nimble_pounce',
    name: '琥珀猫影轻跃',
    enName: 'Ambercat Nimble Pounce',
    icon: ALLOWED_VECTOR_ICONS.MISTY,
    category: 'racial',
    level: 0,
    cost: 'bonus',
    actionCost: 'bonus',
    cooldown: 'short_rest',
    range: 6.0,
    aoeRadius: 0,
    attackType: 'mobility',
    damageFormula: '0',
    damageDice: '0',
    damageType: 'Slashing',
    saveAbility: null,
    grantsCondition: 'cat_lightfoot_grace',
    durationTurns: 2,
    targetType: 'self',
    concentration: false,
    description: '附赠动作：猫耳兽人无声轻跃至 6.0m 内位置且不触发借机攻击，2 回合内免疫坠落倒地且《巧手》拆锁与偷袭检定获得优势（短休恢复）。'
  }),

  leyline_aurora_harmony: Object.freeze({
    id: 'leyline_aurora_harmony',
    name: '星叶魔素极光调律',
    enName: 'Starleaf Mana-Aurora Attunement',
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    category: 'racial',
    level: 0,
    cost: 'bonus',
    actionCost: 'bonus',
    cooldown: 'short_rest',
    range: 0,
    aoeRadius: 3.0,
    aoe: Object.freeze({ shape: 'aura', radius: 3.0 }),
    attackType: 'self_buff',
    damageFormula: '1d4',
    damageDice: '1d4',
    damageType: 'Force',
    saveAbility: null,
    grantsCondition: 'leyline_aurora_focus',
    durationTurns: 3,
    targetType: 'self',
    concentration: false,
    description: '附赠动作：修长星叶尖耳共鸣周身大气与地脉魔素，3 回合内一切奥术与生活魔法专注豁免获得优势，且法术命中额外附带 1d4 极光力场伤害（短休恢复）。'
  }),

  hearth_ironpot_flame_ward: Object.freeze({
    id: 'hearth_ironpot_flame_ward',
    name: '岩炉铁锅真火炙护',
    enName: 'Hearth-Forge Iron-Pot Flame Ward',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    category: 'racial',
    level: 0,
    cost: 'bonus',
    actionCost: 'bonus',
    cooldown: 'short_rest',
    range: 0,
    aoeRadius: 3.0,
    aoe: Object.freeze({ shape: 'aura', radius: 3.0 }),
    attackType: 'heal',
    damageFormula: '1d6',
    healDice: '1d6',
    damageType: 'Fire',
    saveAbility: null,
    grantsCondition: 'hearth_gourmet_warmth',
    durationTurns: 3,
    targetType: 'self',
    concentration: false,
    description: '附赠动作：唤醒岩炉矮人猎厨的炉火热汤气血，为自身及 3.0m 内盟友赋予 1d6 + 体质调整值点临时生命值，并强化毒素与高温龙炎耐受（短休恢复）。'
  }),

  star_traveler_true_eye: Object.freeze({
    id: 'star_traveler_true_eye',
    name: '星门洞微直觉',
    enName: 'Stargate True-Eye Appraisal',
    icon: ALLOWED_VECTOR_ICONS.EYE,
    category: 'racial',
    level: 0,
    cost: 'bonus',
    actionCost: 'bonus',
    cooldown: 'short_rest',
    range: 12.0,
    aoeRadius: 0,
    attackType: 'self_buff',
    damageFormula: '0',
    damageDice: '0',
    damageType: 'Psychic',
    saveAbility: null,
    grantsCondition: 'true_eye_appraised',
    durationTurns: 3,
    targetType: 'enemy',
    concentration: false,
    description: '附赠动作：发动星门旅人的真眼鉴定直觉，瞬间解析 12.0m 内目标生态弱点、宝箱拟态伪装或遗物铭文，令下一次针对该目标的攻击获得优势（短休恢复）。'
  })
});

/**
 * 1. EXPANDED_PLAYABLE_RACES
 * 12 Canonical Forgotten Realms / BG3 Playable Races with 24 Subraces:
 *   human (2) + elf (3) + dwarf (3) + tiefling (3) + dragonborn (4) +
 *   half_orc (0) + halfling (2) + gnome (3) + half_elf (3) +
 *   githyanki (0) + aasimar (1) + goliath (0) = 12 Races, 24 Subraces.
 */
const RAW_RACE_DEFINITIONS = {
  // 1. 人类 (2 Subraces: 河谷民 / 王畿世家)
  human: new PlayableRaceDefinition({
    id: 'human',
    lexiconKey: 'race.human',
    name: resolveTerm('race.human'),
    nameEn: resolveTerm('race.human', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    tags: ['humanoid', 'longbay_coast', 'versatile'],
    moveSpeed: 9.0,
    darkvision: 0,
    abilityBonuses: { STR: 1, DEX: 1, CON: 1, INT: 1, WIS: 1, CHA: 1 },
    bonusSkills: ['察觉'],
    resistances: [],
    innateActions: [],
    dialogueTag: `[${resolveTerm('race.human')}]`,
    passiveTraits: [
      '凡俗适应：六项基础属性各 +1，额外习得一项技能熟练项。',
      '边城卫戍素养：受过边地卫戍训练，通晓轻甲、盾牌与长柄军械，行囊负重上限提升 25%。'
    ],
    mechanics: { carryWeightMultiplier: 1.25, extraSkillChoice: 1 },
    lore: `遍布${resolveTerm('region.longbay_coast')}诸港、${resolveTerm('region.seven_river_vales')}与${resolveTerm('city.dawncrest')}周边的凡俗子民，寿命虽短却在乱世中最具韧性与闯劲。`,
    voxelMorph: {
      heightScale: 1.0,
      widthScale: 1.0,
      skinHex: 0xd9a982,
      hairHex: 0x3b2c20,
      eyeHex: 0x334155,
      earType: 'human',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'heartlands_human',
        parentRaceId: 'human',
        name: '河谷民',
        nameEn: 'Rivervale Folk',
        icon: ALLOWED_VECTOR_ICONS.BOW,
        abilityBonuses: {},
        bonusSkills: ['察觉', '运动'],
        dialogueTag: '[河谷民]',
        passiveTraits: [
          '河谷拓荒韧性：常年与霜松峡谷的洪峰和匪帮周旋，额外精通《运动》，短休额外恢复 +2 生命值。'
        ],
        mechanics: { shortRestBonusHp: 2 },
        voxelMorph: { skinHex: 0xd5a07a, hairHex: 0x4a3525 }
      },
      {
        id: 'cormyr_noble_human',
        parentRaceId: 'human',
        name: '王畿世家',
        nameEn: 'Crownlands Noble',
        icon: ALLOWED_VECTOR_ICONS.CROWN,
        abilityBonuses: { CHA: 2 },
        bonusSkills: ['游说', '洞悉'],
        dialogueTag: '[王畿世家]',
        passiveTraits: [
          '晨辉门第家训：魅力提升至 +2，精通《游说》与《洞悉》，面对城邦官吏、骑士团与大商行交涉具有门第威信。'
        ],
        mechanics: { nobleEtiquetteBonus: 2 },
        voxelMorph: { skinHex: 0xe6be9a, hairHex: 0x1e1b18 }
      }
    ]
  }),

  // 2. 精灵 (3 Subraces: high_elf / wood_elf / drow)
  elf: new PlayableRaceDefinition({
    id: 'elf',
    lexiconKey: 'race.elf',
    name: resolveTerm('race.elf'),
    nameEn: resolveTerm('race.elf', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.BOW,
    tags: ['humanoid', 'elf', 'fey_ancestry'],
    moveSpeed: 9.0,
    darkvision: 18.0,
    abilityBonuses: { DEX: 2 },
    bonusSkills: ['察觉'],
    resistances: [],
    innateActions: [],
    dialogueTag: '[精灵]',
    passiveTraits: [
      '黑暗视觉 18m：在微光与无光环境下清晰辨物。',
      '精类血统：对抗魅惑豁免检定具有优势，且免疫一切魔法睡眠。',
      '敏锐感官：天生获得《察觉》技能熟练项；4 小时出神冥想即可完成长休。'
    ],
    mechanics: { feyAncestry: true, immuneMagicalSleep: true, charmSaveAdvantage: true },
    lore: '流淌古老森林余韵的长寿种族，感官敏锐如林间清风，对灵脉涟漪与岁月遗迹有着超然洞察。',
    voxelMorph: {
      heightScale: 1.0,
      widthScale: 0.96,
      skinHex: 0xebd0b3,
      hairHex: 0xd4af37,
      eyeHex: 0x10b981,
      earType: 'elf_long',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'high_elf',
        parentRaceId: 'elf',
        name: '高等精灵',
        nameEn: 'High Elf',
        icon: ALLOWED_VECTOR_ICONS.FIREBALL,
        abilityBonuses: { INT: 1 },
        moveSpeed: 9.0,
        darkvision: 18.0,
        bonusSkills: ['奥术'],
        innateActions: ['fire_bolt'],
        dialogueTag: '[高等精灵]',
        passiveTraits: [
          '高等精灵戏法：智力 +1，天生掌握塑能戏法《火焰箭》，对上古奥术铭文了如指掌。'
        ],
        voxelMorph: { skinHex: 0xf1d9c0, hairHex: 0xeab308, eyeHex: 0x38bdf8, earType: 'elf_long' }
      },
      {
        id: 'wood_elf',
        parentRaceId: 'elf',
        name: '木精灵',
        nameEn: 'Wood Elf',
        icon: ALLOWED_VECTOR_ICONS.BOW,
        abilityBonuses: { WIS: 1 },
        moveSpeed: 10.5,
        darkvision: 18.0,
        bonusSkills: ['隐匿'],
        innateActions: [],
        dialogueTag: '[木精灵]',
        passiveTraits: [
          '迅捷步履：感知 +1，基础移动速度提升至 10.5m。',
          '自然掩护：天生获得《隐匿》熟练，身处雨雾、灌木等轻度自然遮蔽中即可潜藏。'
        ],
        mechanics: { maskOfTheWild: true },
        voxelMorph: { skinHex: 0xd4a373, hairHex: 0x3f6212, eyeHex: 0x22c55e, earType: 'elf_long' }
      },
      {
        id: 'drow',
        parentRaceId: 'elf',
        lexiconKey: 'race.drow',
        name: resolveTerm('race.drow'),
        nameEn: resolveTerm('race.drow', { locale: 'en-US' }),
        icon: ALLOWED_VECTOR_ICONS.EYE,
        abilityBonuses: { CHA: 1 },
        moveSpeed: 9.0,
        darkvision: 24.0,
        bonusSkills: ['威吓'],
        innateActions: ['drow_faerie_fire', 'drow_darkness'],
        dialogueTag: `[${resolveTerm('race.drow')}]`,
        passiveTraits: [
          `高级黑暗视觉 24m：看穿${resolveTerm('region.underlands')}最深邃的黑暗。`,
          '卓尔天生魔法：魅力 +1，掌握《卓尔妖火术》与《卓尔黑暗术》。',
          `${resolveTerm('region.underlands')}威慑：解锁专属 [${resolveTerm('race.drow')}] 威慑对话标签，地表匪帮与地精闻风胆寒。`
        ],
        mechanics: { underdarkIntimidationAdvantage: true },
        voxelMorph: { skinHex: 0x524c68, hairHex: 0xf1f5f9, eyeHex: 0xef4444, earType: 'drow_long' }
      }
    ]
  }),

  // 3. 矮人 (3 Subraces: shield_dwarf / gold_dwarf / duergar)
  dwarf: new PlayableRaceDefinition({
    id: 'dwarf',
    lexiconKey: 'race.dwarf',
    name: resolveTerm('race.dwarf'),
    nameEn: resolveTerm('race.dwarf', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    tags: ['humanoid', 'dwarf', 'stout'],
    moveSpeed: 7.5,
    darkvision: 18.0,
    abilityBonuses: { CON: 2 },
    bonusSkills: [],
    resistances: ['Poison'],
    innateActions: [],
    dialogueTag: '[矮人]',
    passiveTraits: [
      '矮人步幅：基础移动速度 7.5m，穿戴重甲从不降低移速。',
      '黑暗视觉 18m：适应地底矿脉与幽深熔炉。',
      '矮人韧性：拥有毒素伤害抗性，对抗中毒状态的豁免检定具有优势。'
    ],
    mechanics: { poisonSaveAdvantage: true, heavyArmorNoSpeedPenalty: true },
    lore: '由群山花岗岩与深炉烈火锤炼出的坚毅氏族，重诺如铁，对矿脉、石拱与冷锻兵器拥有本能直觉。',
    voxelMorph: {
      heightScale: 0.86,
      widthScale: 0.96,
      skinHex: 0xd49b72,
      hairHex: 0x9a3412,
      eyeHex: 0x451a03,
      earType: 'human',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'dwarf_braided',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'shield_dwarf',
        parentRaceId: 'dwarf',
        name: '山地矮人',
        nameEn: 'Mountain Dwarf',
        icon: ALLOWED_VECTOR_ICONS.SHIELD,
        abilityBonuses: { STR: 2 },
        darkvision: 18.0,
        dialogueTag: '[盾矮人]',
        passiveTraits: [
          '山岳武备：力量 +2，通晓轻甲与中甲，手持战锤与重盾据守隘口时稳若磐石。'
        ],
        voxelMorph: { heightScale: 0.86, widthScale: 0.96, hairHex: 0x7c2d12, beardType: 'dwarf_braided' }
      },
      {
        id: 'gold_dwarf',
        parentRaceId: 'dwarf',
        name: '丘陵矮人',
        nameEn: 'Hill Dwarf',
        icon: ALLOWED_VECTOR_ICONS.CROWN,
        abilityBonuses: { WIS: 1 },
        bonusHpPerLevel: 1,
        darkvision: 18.0,
        dialogueTag: '[丘陵矮人]',
        passiveTraits: [
          '丘陵坚韧：感知 +1，初始最大生命值 +1，且每升一级额外再获得 +1 最大生命值。'
        ],
        mechanics: { dwarvenToughnessHpPerLevel: 1 },
        voxelMorph: { heightScale: 0.86, widthScale: 0.96, skinHex: 0xc68b59, hairHex: 0x1c1917, beardType: 'dwarf_braided' }
      },
      {
        id: 'duergar',
        parentRaceId: 'dwarf',
        lexiconKey: 'race.duergar',
        name: resolveTerm('race.duergar'),
        nameEn: resolveTerm('race.duergar', { locale: 'en-US' }),
        icon: ALLOWED_VECTOR_ICONS.ANVIL,
        abilityBonuses: { STR: 1 },
        darkvision: 24.0,
        innateActions: ['duergar_enlarge', 'duergar_invisibility'],
        dialogueTag: '[灰矮人]',
        passiveTraits: [
          '高级黑暗视觉 24m & 灰矮人心智壁垒：力量 +1，对抗幻术、魅惑与麻痹豁免具有优势。',
          '深渊熔炉魔法：天生掌握《灰矮人变巨术》与《灰矮人隐形术》，解锁专属 [灰矮人] 熔炉密语对话标签。'
        ],
        mechanics: { illusionCharmParalysisSaveAdvantage: true },
        voxelMorph: {
          heightScale: 0.86,
          widthScale: 0.96,
          skinHex: 0x64748b,
          hairHex: 0xd4d4d8,
          eyeHex: 0xe2e8f0,
          beardType: 'dwarf_braided'
        }
      }
    ]
  }),

  // 4. 提夫林 (3 Subraces: 烬渊提夫林 / 霜烬提夫林 / 裂锋提夫林)
  tiefling: new PlayableRaceDefinition({
    id: 'tiefling',
    lexiconKey: 'race.tiefling',
    name: resolveTerm('race.tiefling'),
    nameEn: resolveTerm('race.tiefling', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    tags: ['humanoid', 'tiefling', 'infernal_legacy'],
    moveSpeed: 9.0,
    darkvision: 18.0,
    abilityBonuses: { CHA: 2 },
    bonusSkills: [],
    resistances: ['Fire'],
    innateActions: [],
    dialogueTag: `[${resolveTerm('race.tiefling')}]`,
    passiveTraits: [
      '黑暗视觉 18m：双眸映照余烬微光，无惧暗夜。',
      '余烬抗性：天生拥有火焰伤害抗性，所受火焰伤害减半。'
    ],
    mechanics: { infernalBloodline: true },
    lore: '额生盘角、血脉烙印灰烬裂隙与烬渊古约的异裔旅者，在世人偏见的夹缝中淬炼出冷冽风采与余烬秘火。',
    voxelMorph: {
      heightScale: 1.0,
      widthScale: 1.0,
      skinHex: 0xb91c1c,
      hairHex: 0x18181b,
      eyeHex: 0xfbbf24,
      earType: 'elf_long',
      hornType: 'tiefling_swept',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'asmodeus_tiefling',
        parentRaceId: 'tiefling',
        name: '烬渊提夫林',
        nameEn: 'Cindervault Tiefling',
        icon: ALLOWED_VECTOR_ICONS.FIREBALL,
        abilityBonuses: { INT: 1 },
        innateActions: ['hellish_rebuke'],
        dialogueTag: '[烬渊提夫林]',
        passiveTraits: [
          '烬渊古约遗赠：智力 +1，天生掌握反应法术《炼狱叱喝》（每次长休可免费触发一次火焰反噬）。'
        ],
        voxelMorph: { skinHex: 0xb91c1c, hornType: 'tiefling_swept', eyeHex: 0xfbbf24 }
      },
      {
        id: 'mephistopheles_tiefling',
        parentRaceId: 'tiefling',
        name: '霜烬提夫林',
        nameEn: 'Frostcinder Tiefling',
        icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
        abilityBonuses: { INT: 1 },
        innateActions: ['fire_bolt', 'scorching_ray'],
        dialogueTag: '[霜烬提夫林]',
        passiveTraits: [
          '裂隙奥火遗赠：智力 +1，天生习得《火焰箭》与三发《灼热射线》，精研烬渊秘法。'
        ],
        voxelMorph: { skinHex: 0x6d28d9, hornType: 'tiefling_ram', eyeHex: 0x38bdf8 }
      },
      {
        id: 'zariel_tiefling',
        parentRaceId: 'tiefling',
        name: '裂锋提夫林',
        nameEn: 'Riftblade Tiefling',
        icon: ALLOWED_VECTOR_ICONS.SWORD,
        abilityBonuses: { STR: 1 },
        bonusSkills: ['威吓'],
        innateActions: ['zariel_wrathful_smite'],
        dialogueTag: '[裂锋提夫林]',
        passiveTraits: [
          '灰烬裂隙遗武：力量 +1，获得《威吓》熟练，天生掌握震慑心魄的《裂烬忿怒斩》。'
        ],
        voxelMorph: { skinHex: 0x991b1b, hornType: 'tiefling_ram', eyeHex: 0xff5722 }
      }
    ]
  }),

  // 5. 龙裔 (4 Subraces: red_dragonborn / blue_dragonborn / silver_dragonborn / bronze_dragonborn)
  dragonborn: new PlayableRaceDefinition({
    id: 'dragonborn',
    lexiconKey: 'race.dragonborn',
    name: resolveTerm('race.dragonborn'),
    nameEn: resolveTerm('race.dragonborn', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.FIREBALL,
    tags: ['humanoid', 'dragonborn', 'draconic'],
    moveSpeed: 9.0,
    darkvision: 0,
    abilityBonuses: { STR: 2, CHA: 1 },
    bonusSkills: [],
    resistances: [],
    innateActions: [],
    dialogueTag: '[龙裔]',
    passiveTraits: [
      '巨龙宗族血脉：力量 +2，魅力 +1，依宗族龙鳞获得对应元素伤害抗性与战术龙息武器。',
      '氏族誓言：在荣誉对峙与军团交涉中展现巨龙血裔的凛然威严。'
    ],
    mechanics: { draconicAncestry: true },
    lore: '披覆刚硬龙鳞、昂首阔步的远古巨龙血裔，将氏族荣誉看得重于性命，胸腔中蕴藏毁天灭地的元素龙息。',
    voxelMorph: {
      heightScale: 1.12,
      widthScale: 1.12,
      skinHex: 0xb91c1c,
      hairHex: 0x450a0a,
      eyeHex: 0xfacc15,
      earType: 'human',
      hornType: 'dragon_crest',
      snoutType: 'dragonborn',
      beardType: 'none',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'red_dragonborn',
        parentRaceId: 'dragonborn',
        name: '红龙裔',
        nameEn: 'Red Dragonborn',
        icon: ALLOWED_VECTOR_ICONS.FIREBALL,
        abilityBonuses: {},
        resistances: ['Fire'],
        innateActions: ['dragon_breath_fire'],
        dialogueTag: '[红龙裔]',
        passiveTraits: [
          '赤焰龙鳞：拥有火焰伤害抗性，获得战术吐息动作《红龙火焰吐息》（4.5m 锥形 2d6 火焰）。'
        ],
        voxelMorph: {
          heightScale: 1.12,
          widthScale: 1.12,
          skinHex: 0xb91c1c,
          hornType: 'dragon_crest',
          snoutType: 'dragonborn',
          eyeHex: 0xfbbf24
        }
      },
      {
        id: 'blue_dragonborn',
        parentRaceId: 'dragonborn',
        name: '蓝龙裔',
        nameEn: 'Blue Dragonborn',
        icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
        abilityBonuses: {},
        resistances: ['Lightning'],
        innateActions: ['dragon_breath_lightning'],
        dialogueTag: '[蓝龙裔]',
        passiveTraits: [
          '苍雷龙鳞：拥有闪电伤害抗性，获得战术吐息动作《巨龙雷电吐息》（9.0m 直线 2d6 闪电）。'
        ],
        voxelMorph: {
          heightScale: 1.12,
          widthScale: 1.12,
          skinHex: 0x1d4ed8,
          hornType: 'dragon_crest',
          snoutType: 'dragonborn',
          eyeHex: 0x38bdf8
        }
      },
      {
        id: 'silver_dragonborn',
        parentRaceId: 'dragonborn',
        name: '银龙裔',
        nameEn: 'Silver Dragonborn',
        icon: ALLOWED_VECTOR_ICONS.FROST,
        abilityBonuses: {},
        resistances: ['Cold'],
        innateActions: ['dragon_breath_cold'],
        dialogueTag: '[银龙裔]',
        passiveTraits: [
          '青纹霜鳞：拥有冷冻伤害抗性，获得战术吐息动作《银龙寒霜吐息》（4.5m 锥形 2d6 冷冻）。'
        ],
        voxelMorph: {
          heightScale: 1.12,
          widthScale: 1.12,
          skinHex: 0xcbd5e1,
          hornType: 'dragon_crest',
          snoutType: 'dragonborn',
          eyeHex: 0xe0f2fe
        }
      },
      {
        id: 'bronze_dragonborn',
        parentRaceId: 'dragonborn',
        name: '青铜龙裔',
        nameEn: 'Bronze Dragonborn',
        icon: ALLOWED_VECTOR_ICONS.LIGHTNING,
        abilityBonuses: {},
        resistances: ['Lightning'],
        innateActions: ['dragon_breath_lightning'],
        dialogueTag: '[青铜龙裔]',
        passiveTraits: [
          '海暴青铜鳞：拥有闪电伤害抗性，伴随雷霆咆哮释放 9.0m 直线《巨龙雷电吐息》（2d6 闪电）。'
        ],
        voxelMorph: {
          heightScale: 1.12,
          widthScale: 1.12,
          skinHex: 0xb45309,
          hornType: 'dragon_crest',
          snoutType: 'dragonborn',
          eyeHex: 0x34d399
        }
      }
    ]
  }),

  // 6. 半兽人 (Savage Attacks + Relentless Endurance, 0 Subraces)
  half_orc: new PlayableRaceDefinition({
    id: 'half_orc',
    lexiconKey: 'race.half_orc',
    name: resolveTerm('race.half_orc'),
    nameEn: resolveTerm('race.half_orc', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    tags: ['humanoid', 'half_orc', 'relentless'],
    moveSpeed: 9.0,
    darkvision: 18.0,
    abilityBonuses: { STR: 2, CON: 1 },
    bonusSkills: ['威吓'],
    resistances: [],
    innateActions: [],
    dialogueTag: '[半兽人]',
    passiveTraits: [
      '黑暗视觉 18m & 狰狞威压：力量 +2，体质 +1，天生获得《威吓》技能熟练项。',
      '凶蛮重击 Savage Attacks：近战武器攻击掷出暴击时，额外多投一枚武器伤害骰并计入总伤害。',
      '不屈 Relentless Endurance：生命值归 0 且未当场即死时，自动锁在 1 点生命值继续作战（每次长休一次）。'
    ],
    mechanics: {
      savageAttacksExtraCritDie: 1,
      relentlessEndurance: true,
      relentlessEnduranceLockHp: 1
    },
    lore: '兼具荒原战吼与凡人纪律的前线猛士，哪怕身负致命重创也会咬紧獠牙挥出碎骨一击。',
    voxelMorph: {
      heightScale: 1.12,
      widthScale: 1.12,
      skinHex: 0x5c7a52,
      hairHex: 0x1c1917,
      eyeHex: 0xd97706,
      earType: 'half_elf_pointed',
      hornType: 'none',
      snoutType: 'orc_tusks',
      beardType: 'none',
      auraType: 'none'
    },
    subraces: []
  }),

  // 7. 半身人 (2 Subraces: lightfoot_halfling / strongheart_halfling)
  halfling: new PlayableRaceDefinition({
    id: 'halfling',
    lexiconKey: 'race.halfling',
    name: resolveTerm('race.halfling'),
    nameEn: resolveTerm('race.halfling', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.MISTY,
    tags: ['humanoid', 'halfling', 'small', 'lucky'],
    moveSpeed: 7.5,
    darkvision: 0,
    abilityBonuses: { DEX: 2 },
    bonusSkills: [],
    resistances: [],
    innateActions: [],
    dialogueTag: '[半身人]',
    passiveTraits: [
      '半身人幸运 Lucky：攻击掷骰、属性检定或豁免检定掷出自然 1 大失败时，自动重投并采用新骰值。',
      '勇敢：对抗恐慌状态的豁免检定具有优势。',
      '半身人灵巧：基础移速 7.5m，可自如穿越大体型敌军占据的格位。'
    ],
    mechanics: {
      halflingLuckyRerollNat1: true,
      frightenedSaveAdvantage: true,
      halflingNimbleness: true
    },
    lore: '身材娇小却胆识过人的乐天旅人，总能在刀锋擦过鼻尖的刹那凭离奇好运化险为夷。',
    voxelMorph: {
      heightScale: 0.78,
      widthScale: 0.78,
      skinHex: 0xe2b48f,
      hairHex: 0x78350f,
      eyeHex: 0x15803d,
      earType: 'gnomish',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'lightfoot_halfling',
        parentRaceId: 'halfling',
        name: '轻足半身人',
        nameEn: 'Lightfoot Halfling',
        icon: ALLOWED_VECTOR_ICONS.MISTY,
        abilityBonuses: { CHA: 1 },
        bonusSkills: ['隐匿'],
        dialogueTag: '[轻足半身人]',
        passiveTraits: [
          '天生隐匿：魅力 +1，获得《隐匿》熟练，仅借一名中等体型队友侧影遮挡即可潜行。'
        ],
        mechanics: { naturallyStealthy: true },
        voxelMorph: { heightScale: 0.78, widthScale: 0.78, hairHex: 0x92400e }
      },
      {
        id: 'strongheart_halfling',
        parentRaceId: 'halfling',
        name: '壮实半身人',
        nameEn: 'Strongheart Halfling',
        icon: ALLOWED_VECTOR_ICONS.SHIELD,
        abilityBonuses: { CON: 1 },
        resistances: ['Poison'],
        dialogueTag: '[壮实半身人]',
        passiveTraits: [
          '壮实韧血：体质 +1，拥有毒素伤害抗性，且对抗中毒豁免检定具有优势。'
        ],
        mechanics: { poisonSaveAdvantage: true },
        voxelMorph: { heightScale: 0.78, widthScale: 0.78, hairHex: 0x57534e }
      }
    ]
  }),

  // 8. 侏儒 (3 Subraces: rock_gnome / forest_gnome / deep_gnome)
  gnome: new PlayableRaceDefinition({
    id: 'gnome',
    lexiconKey: 'race.gnome',
    name: resolveTerm('race.gnome'),
    nameEn: resolveTerm('race.gnome', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.EYE,
    tags: ['humanoid', 'gnome', 'small', 'cunning'],
    moveSpeed: 7.5,
    darkvision: 18.0,
    abilityBonuses: { INT: 2 },
    bonusSkills: [],
    resistances: [],
    innateActions: [],
    dialogueTag: '[侏儒]',
    passiveTraits: [
      '黑暗视觉 18m & 灵巧身形：智力 +2，基础移动速度 7.5m。',
      '侏儒狡黠 Gnome Cunning：对抗一切法术与魔法效果的智力（INT）、感知（WIS）、魅力（CHA）豁免检定均具有优势。'
    ],
    mechanics: {
      gnomeCunningMagicSaveAdvantage: ['INT', 'WIS', 'CHA']
    },
    lore: '思维如齿轮般飞旋的奇巧学者与幻术行家，心智防线滴水不漏，任何惑控咒文都难以撼动其分毫。',
    voxelMorph: {
      heightScale: 0.78,
      widthScale: 0.78,
      skinHex: 0xe5b899,
      hairHex: 0xd97706,
      eyeHex: 0x0284c7,
      earType: 'gnomish',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'rock_gnome',
        parentRaceId: 'gnome',
        name: '岩侏儒',
        nameEn: 'Rock Gnome',
        icon: ALLOWED_VECTOR_ICONS.ANVIL,
        abilityBonuses: { CON: 1 },
        darkvision: 18.0,
        bonusSkills: ['调查', '奥术'],
        dialogueTag: '[岩石侏儒]',
        passiveTraits: [
          '发条工匠学识：体质 +1，检视机械锁芯、炼金残留与古代奇物时享有双倍熟练敏锐度。'
        ],
        mechanics: { artificerLoreExpertise: true },
        voxelMorph: { heightScale: 0.78, widthScale: 0.78, hairHex: 0xb45309 }
      },
      {
        id: 'forest_gnome',
        parentRaceId: 'gnome',
        name: '林地侏儒',
        nameEn: 'Forest Gnome',
        icon: ALLOWED_VECTOR_ICONS.BOW,
        abilityBonuses: { DEX: 1 },
        darkvision: 18.0,
        bonusSkills: ['隐匿'],
        dialogueTag: '[森林侏儒]',
        passiveTraits: [
          '林间幻术师：敏捷 +1，获得《隐匿》熟练，能与小型林地走兽低语并编织逼真幻影。'
        ],
        voxelMorph: { heightScale: 0.78, widthScale: 0.78, hairHex: 0x4d7c0f }
      },
      {
        id: 'deep_gnome',
        parentRaceId: 'gnome',
        lexiconKey: 'race.saltcave_gnome',
        name: resolveTerm('race.deep_gnome'),
        nameEn: resolveTerm('race.deep_gnome', { locale: 'en-US' }),
        icon: ALLOWED_VECTOR_ICONS.EYE,
        abilityBonuses: { DEX: 1 },
        darkvision: 24.0,
        bonusSkills: ['隐匿'],
        dialogueTag: `[${resolveTerm('race.deep_gnome')}]`,
        passiveTraits: [
          '高级黑暗视觉 24m & 岩色伪装：敏捷 +1，在岩石峡谷与地下城潜行时《隐匿》检定具有优势。'
        ],
        mechanics: { stoneCamouflageStealthAdvantage: true },
        voxelMorph: {
          heightScale: 0.78,
          widthScale: 0.78,
          skinHex: 0x71717a,
          hairHex: 0xe4e4e7,
          eyeHex: 0xa855f7
        }
      }
    ]
  }),

  // 9. 半精灵 (3 Subraces: high_half_elf / wood_half_elf / drow_half_elf)
  half_elf: new PlayableRaceDefinition({
    id: 'half_elf',
    lexiconKey: 'race.half_elf',
    name: resolveTerm('race.half_elf'),
    nameEn: resolveTerm('race.half_elf', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.HEAL,
    tags: ['humanoid', 'half_elf', 'fey_ancestry'],
    moveSpeed: 9.0,
    darkvision: 18.0,
    abilityBonuses: { CHA: 2, DEX: 1, CON: 1 },
    bonusSkills: ['游说', '洞悉'],
    resistances: [],
    innateActions: [],
    dialogueTag: '[半精灵]',
    passiveTraits: [
      '黑暗视觉 18m & 妖精血统：对抗魅惑豁免检定具有优势，且免疫魔法睡眠。',
      '双界多才：魅力 +2、敏捷 +1、体质 +1，并额外获得《游说》与《洞悉》双技能熟练项。'
    ],
    mechanics: { feyAncestry: true, immuneMagicalSleep: true, charmSaveAdvantage: true, extraSkillsCount: 2 },
    lore: '游走于精灵林地与人类城邦之间的天成外交家，既怀凡人热忱，亦承妖精血脉的优雅与警觉。',
    voxelMorph: {
      heightScale: 1.0,
      widthScale: 0.98,
      skinHex: 0xe6be9a,
      hairHex: 0x451a03,
      eyeHex: 0x0d9488,
      earType: 'half_elf_pointed',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'high_half_elf',
        parentRaceId: 'half_elf',
        name: '高等半精灵',
        nameEn: 'High Half-Elf',
        icon: ALLOWED_VECTOR_ICONS.FIREBALL,
        abilityBonuses: {},
        innateActions: ['fire_bolt'],
        dialogueTag: '[高等半精灵]',
        passiveTraits: [
          '白桦奥术余韵：继承高等精灵血统，天生掌握塑能戏法《火焰箭》。'
        ],
        voxelMorph: { hairHex: 0xd97706, earType: 'half_elf_pointed' }
      },
      {
        id: 'wood_half_elf',
        parentRaceId: 'half_elf',
        name: '木半精灵',
        nameEn: 'Wood Half-Elf',
        icon: ALLOWED_VECTOR_ICONS.BOW,
        abilityBonuses: {},
        moveSpeed: 10.5,
        dialogueTag: '[木半精灵]',
        passiveTraits: [
          '林地疾行血统：继承木精灵轻盈步履，基础移动速度提升至 10.5m。'
        ],
        voxelMorph: { hairHex: 0x365314, earType: 'half_elf_pointed' }
      },
      {
        id: 'drow_half_elf',
        parentRaceId: 'half_elf',
        name: '卓尔半精灵',
        nameEn: 'Drow Half-Elf',
        icon: ALLOWED_VECTOR_ICONS.EYE,
        abilityBonuses: {},
        innateActions: ['drow_faerie_fire'],
        dialogueTag: '[卓尔半精灵]',
        passiveTraits: [
          '幽暗星辉血统：继承卓尔魔法天赋，天生掌握《卓尔妖火术》。'
        ],
        voxelMorph: { skinHex: 0x8b859e, hairHex: 0xe2e8f0, earType: 'half_elf_pointed' }
      }
    ]
  }),

  // 10. 崖渡人 (Clifferry Folk: Windleap + Misty Step, 0 Subraces)
  githyanki: new PlayableRaceDefinition({
    id: 'githyanki',
    lexiconKey: 'race.clifferry_folk',
    name: resolveTerm('race.clifferry_folk'),
    nameEn: resolveTerm('race.clifferry_folk', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    tags: ['humanoid', 'clifferry_folk', 'psionic'],
    moveSpeed: 9.0,
    darkvision: 0,
    abilityBonuses: { STR: 2, INT: 1 },
    bonusSkills: ['奥术', '运动'],
    resistances: ['Psychic'],
    innateActions: ['gith_psionic_jump', 'misty_step'],
    dialogueTag: `[${resolveTerm('race.clifferry_folk')}]`,
    passiveTraits: [
      `潮崖古识：可汲取${resolveTerm('city.clifferry')}历代航海与剑谱记忆，随时切换获得任一属性名下全部技能的熟练加成。`,
      '崖渡念力：力量 +2，智力 +1，拥有心灵伤害抗性，天生掌握《乘风纵跃》与空间折跃《迷踪步》。',
      '海崖剑士武艺：通晓轻甲、中甲以及短剑、长剑与巨剑。'
    ],
    mechanics: {
      astralKnowledgeAllSkillsSwitch: true,
      psionicMobility: true
    },
    lore: `世居${resolveTerm('region.longbay_coast')}${resolveTerm('city.clifferry')}绝壁栈道的冷峻剑士氏族，常年猎杀深雾中的${resolveTerm('creature.dreammoth')}，念动之间即可借风折跃千仞高崖。`,
    voxelMorph: {
      heightScale: 1.02,
      widthScale: 0.94,
      skinHex: 0xa3a858,
      hairHex: 0x451a03,
      eyeHex: 0xfacc15,
      earType: 'gith_serrated',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'gith_psionic'
    },
    subraces: []
  }),

  // 11. 灯裔 (Lampborn: Radiant Resistance + Healing Hands + Radiant Wings, 1 Subrace)
  aasimar: new PlayableRaceDefinition({
    id: 'aasimar',
    lexiconKey: 'race.lampborn',
    name: resolveTerm('race.lampborn'),
    nameEn: resolveTerm('race.lampborn', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.CROWN,
    tags: ['humanoid', 'lampborn', 'celestial'],
    moveSpeed: 9.0,
    darkvision: 18.0,
    abilityBonuses: { CHA: 2, WIS: 1 },
    bonusSkills: ['宗教'],
    resistances: ['Radiant', 'Necrotic'],
    innateActions: ['aasimar_healing_hands', 'aasimar_radiant_soul'],
    dialogueTag: `[${resolveTerm('race.lampborn')}]`,
    passiveTraits: [
      '黑暗视觉 18m & 心灯抗性：同时拥有光耀伤害抗性与死灵伤害抗性（所受伤害减半）。',
      '治愈之手：触碰盟友注入暖金灯辉恢复生命值并唤醒濒死同伴。',
      '光耀之魂：可展开《光耀羽翼形态》，化出辉光双翼并在每回合首次命中时附带额外光耀伤害。'
    ],
    mechanics: {
      celestialResistance: true,
      radiantSoulTransformation: true
    },
    lore: '血脉中流淌着古灯塔余晖的守夜后裔，额顶隐现暖金光环，在至暗寒夜中化作不灭明灯。',
    voxelMorph: {
      heightScale: 1.02,
      widthScale: 1.0,
      skinHex: 0xf5e1c8,
      hairHex: 0xfef08a,
      eyeHex: 0xfbbf24,
      earType: 'human',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'aasimar_halo'
    },
    subraces: [
      {
        id: 'protector_aasimar',
        parentRaceId: 'aasimar',
        name: '守夜灯裔',
        nameEn: 'Nightwatch Lampborn',
        icon: ALLOWED_VECTOR_ICONS.HEAL,
        abilityBonuses: {},
        innateActions: ['aasimar_healing_hands', 'aasimar_radiant_soul'],
        dialogueTag: '[守夜灯裔]',
        passiveTraits: [
          '守夜辉翼：呼唤心灯辉光化为双翼，滑翔越过深涧并以净白圣火涤荡邪魔与不死生物。'
        ],
        voxelMorph: { auraType: 'aasimar_halo', eyeHex: 0xfef08a }
      }
    ]
  }),

  // 12. 山岭巨裔 (Ridgeborn: Mountain Born + Stone's Endurance 1d12+CON, 0 Subraces)
  goliath: new PlayableRaceDefinition({
    id: 'goliath',
    lexiconKey: 'race.ridgeborn',
    name: resolveTerm('race.ridgeborn'),
    nameEn: resolveTerm('race.ridgeborn', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.SHIELD,
    tags: ['humanoid', 'ridgeborn', 'giant_kin', 'mountain_born'],
    moveSpeed: 9.0,
    darkvision: 0,
    abilityBonuses: { STR: 2, CON: 1 },
    bonusSkills: ['运动'],
    resistances: ['Cold'],
    innateActions: ['stones_endurance'],
    dialogueTag: `[${resolveTerm('race.ridgeborn')}]`,
    passiveTraits: [
      '高山巨裔 Mountain Born：力量 +2，体质 +1，拥有冷冻伤害抗性，天生精通《运动》且负重与推举能力翻倍。',
      '石之坚韧 Stone\'s Endurance：受伤时以反应触发《石之坚韧》，立即减免 1d12 + CON 点伤害（短休恢复）。'
    ],
    mechanics: {
      powerfulBuildCarryMultiplier: 2.0,
      stonesEndurance: true
    },
    lore: '自云端冰峰走下的巨人血裔游牧战士，肌肤遍布宛如山岩脉络的石纹，视每一场险恶死斗为值得铭记的试炼。',
    voxelMorph: {
      heightScale: 1.12,
      widthScale: 1.12,
      skinHex: 0x94a3b8,
      hairHex: 0x1e293b,
      eyeHex: 0x38bdf8,
      earType: 'human',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'goliath_lithoderm'
    },
    subraces: []
  })
};

/**
 * V18 Light-Anime Isekai & Dungeon-Ecology Racial Lineages (5 New Lineages):
 *   1. beastkin_silverwolf_vanguard (异界银狼兽人族)
 *   2. beastkin_ambercat_scout (异界琥珀猫耳兽人族)
 *   3. half_elf_leyline_scholar (星叶半精灵魔导裔)
 *   4. hearth_dwarf_gourmet_smith (岩炉矮人猎厨裔)
 *   5. otherworld_star_traveler (异界星门迷途旅人 / 穿越者血统)
 */
export const ISEKAI_RACE_LINEAGES_V18 = Object.freeze({
  beastkin_silverwolf_vanguard: new PlayableRaceDefinition({
    id: 'beastkin_silverwolf_vanguard',
    name: '霜原狼族',
    nameEn: 'Froststeppe Wolfkin',
    icon: ALLOWED_VECTOR_ICONS.SWORD,
    tags: ['humanoid', 'beastkin', 'wolf_ears', 'isekai_v18', 'vanguard'],
    moveSpeed: 10.5,
    darkvision: 18.0,
    abilityBonuses: { DEX: 2, STR: 1 },
    bonusSkills: ['察觉', '生存'],
    resistances: ['Cold'],
    innateActions: ['silverwolf_gale_dash'],
    dialogueTag: '[银狼兽人]',
    passiveTraits: [
      '银狼夜猎听嗅：挺拔毛绒狼耳与敏锐嗅觉令气味追踪与夜间听音《察觉》检定常驻 +2。',
      '疾风爆发脚力：基础移速提升至 10.5m，疾跑爆发移速额外 +1.5m，天生掌握《银狼疾风突步》。'
    ],
    mechanics: {
      isekaiLineage: true,
      scentTrackingBonus: 2,
      nightHearingPerceptionBonus: 2,
      perceptionFlatBonus: 2,
      sprintBurstSpeedBonusM: 1.5
    },
    lore: '源自北境苍风雪原的银狼猎族，头顶挺拔毛绒狼耳、身后蓬松银尾随步履轻摆，能在黑夜风雪中隔百步听辨猎物心跳。',
    voxelMorph: {
      heightScale: 1.04,
      widthScale: 1.01,
      chestDepthScale: 1.01,
      skinHex: 0xebd2b9,
      hairHex: 0xc8d2de,
      earInnerHex: 0xdfa7ab,
      tailHex: 0xc8d2de,
      eyeHex: 0x38bdf8,
      earType: 'beastkin_wolf_ears',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      tailType: 'wolf_fluffy_tail',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'frostfang_silverwolf',
        parentRaceId: 'beastkin_silverwolf_vanguard',
        name: '霜牙银狼猎裔',
        nameEn: 'Frostfang Silverwolf',
        icon: ALLOWED_VECTOR_ICONS.FROST,
        abilityBonuses: {},
        moveSpeed: 10.5,
        darkvision: 18.0,
        bonusSkills: ['察觉', '运动'],
        innateActions: ['silverwolf_gale_dash'],
        dialogueTag: '[霜牙银狼]',
        passiveTraits: [
          '霜原狼群先锋：雪地与夜间行军不受困难地形减速，嗅觉追踪与夜间听音察觉 +2。'
        ],
        mechanics: { ignoreSnowDifficultTerrain: true, nightHearingPerceptionBonus: 2, scentTrackingBonus: 2 },
        voxelMorph: {
          heightScale: 1.04,
          widthScale: 1.01,
          hairHex: 0xd6dfe8,
          earType: 'beastkin_wolf_ears',
          tailType: 'wolf_fluffy_tail'
        }
      }
    ]
  }),

  beastkin_ambercat_scout: new PlayableRaceDefinition({
    id: 'beastkin_ambercat_scout',
    lexiconKey: 'race.catfolk',
    name: resolveTerm('race.catfolk'),
    nameEn: resolveTerm('race.catfolk', { locale: 'en-US' }),
    icon: ALLOWED_VECTOR_ICONS.MISTY,
    tags: ['humanoid', 'beastkin', 'catfolk', 'cat_ears', 'scout'],
    moveSpeed: 9.5,
    darkvision: 18.0,
    abilityBonuses: { DEX: 2, CHA: 1 },
    bonusSkills: ['巧手', '隐匿', '察觉'],
    resistances: [],
    innateActions: ['ambercat_nimble_pounce'],
    dialogueTag: `[${resolveTerm('race.catfolk')}]`,
    passiveTraits: [
      '猫步轻灵落地：从高台或竖井跃下时在半空旋身缓冲，坠落伤害减免 +50% 且不会因坠落倒地。',
      '拟态破绽听辨：灵动三角猫耳与微翘长尾对细微箱锁震动极度敏感，巧手开锁与识破宝箱怪检定常驻 +2。'
    ],
    mechanics: {
      isekaiLineage: true,
      fallDamageReductionPct: 50,
      preventFallProne: true,
      sleightOfHandLockpickBonus: 2,
      mimicDetectionBonus: 2
    },
    lore: '活跃于迷宫探险小队最前线的琥珀猫耳斥候，三角绒耳随风轻抖、长尾微翘保持绝佳平衡，任何伪装成木箱的寄居魔物都逃不过她们的耳朵。',
    voxelMorph: {
      heightScale: 0.96,
      widthScale: 0.94,
      chestDepthScale: 0.94,
      skinHex: 0xf1d5ba,
      hairHex: 0xc9823b,
      earInnerHex: 0xe6adb0,
      tailHex: 0xc9823b,
      eyeHex: 0xeab308,
      earType: 'beastkin_cat_ears',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      tailType: 'cat_curled_tail',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'sunwhisker_ambercat',
        parentRaceId: 'beastkin_ambercat_scout',
        name: '日须琥珀猫裔',
        nameEn: 'Sunwhisker Ambercat',
        icon: ALLOWED_VECTOR_ICONS.EYE,
        abilityBonuses: {},
        moveSpeed: 9.5,
        darkvision: 18.0,
        bonusSkills: ['巧手', '调查'],
        innateActions: ['ambercat_nimble_pounce'],
        dialogueTag: '[琥珀猫裔]',
        passiveTraits: [
          '迷宫斥候直觉：坠落减伤 +50%，巧手开锁与识破拟态宝箱怪 +2。'
        ],
        mechanics: { fallDamageReductionPct: 50, sleightOfHandLockpickBonus: 2, mimicDetectionBonus: 2 },
        voxelMorph: {
          heightScale: 0.96,
          widthScale: 0.94,
          hairHex: 0xd48c42,
          earType: 'beastkin_cat_ears',
          tailType: 'cat_curled_tail'
        }
      }
    ]
  }),

  half_elf_leyline_scholar: new PlayableRaceDefinition({
    id: 'half_elf_leyline_scholar',
    name: '星叶半精灵魔导裔',
    nameEn: 'Starleaf Half-Elf Leyline Scholar',
    icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
    tags: ['humanoid', 'half_elf', 'fey_ancestry', 'isekai_v18', 'leyline_scholar'],
    moveSpeed: 9.0,
    darkvision: 18.0,
    abilityBonuses: { INT: 2, CHA: 1, DEX: 1 },
    bonusSkills: ['奥术', '自然'],
    resistances: [],
    innateActions: ['leyline_aurora_harmony'],
    dialogueTag: '[星叶半精灵]',
    passiveTraits: [
      '魔素极光亲和：修长微倾的星叶精灵尖耳可感应大气极光与地下魔脉流向，魔素富集区法术命中与奥术检定 +1。',
      '双轨咏唱专注：施展奥术法术及照明、净水、恒温、烘干等生活魔法时，专注体质豁免常驻具有优势。'
    ],
    mechanics: {
      isekaiLineage: true,
      feyAncestry: true,
      immuneMagicalSleep: true,
      charmSaveAdvantage: true,
      manaAuroraAffinity: true,
      arcaneAndLifeMagicConcentrationAdvantage: true,
      concentrationSaveAdvantage: true
    },
    lore: '兼承古代星叶精灵魔脉感官与人类求知热忱的魔导学者血统，修长微倾的双耳佩戴星辉耳扣，最擅长将艰深奥术化为旅途温饱的实用生活魔法。',
    voxelMorph: {
      heightScale: 1.02,
      widthScale: 0.95,
      chestDepthScale: 0.95,
      skinHex: 0xf2dac4,
      hairHex: 0xdbe5ef,
      eyeHex: 0x2dd4bf,
      earType: 'half_elf_slender_tilted',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      tailType: 'none',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'aurora_starleaf_half_elf',
        parentRaceId: 'half_elf_leyline_scholar',
        name: '极光星叶咏唱裔',
        nameEn: 'Aurora Starleaf Chanter',
        icon: ALLOWED_VECTOR_ICONS.ELDRITCH,
        abilityBonuses: {},
        darkvision: 18.0,
        bonusSkills: ['奥术', '历史'],
        innateActions: ['leyline_aurora_harmony'],
        dialogueTag: '[极光半精灵]',
        passiveTraits: [
          '极光咏唱回路：极光与魔素孢子天气下短休额外恢复 1 枚一环法术位，专注豁免常驻优势。'
        ],
        mechanics: { manaAuroraAffinity: true, arcaneAndLifeMagicConcentrationAdvantage: true },
        voxelMorph: {
          heightScale: 1.02,
          widthScale: 0.95,
          hairHex: 0xe3ecf4,
          earType: 'half_elf_slender_tilted'
        }
      }
    ]
  }),

  hearth_dwarf_gourmet_smith: new PlayableRaceDefinition({
    id: 'hearth_dwarf_gourmet_smith',
    name: '岩炉矮人猎厨裔',
    nameEn: 'Hearth-Forge Dwarf Gourmet Smith',
    icon: ALLOWED_VECTOR_ICONS.ANVIL,
    tags: ['humanoid', 'dwarf', 'gourmet_chef', 'isekai_v18', 'stout'],
    moveSpeed: 7.5,
    darkvision: 18.0,
    abilityBonuses: { CON: 2, WIS: 1, STR: 1 },
    bonusSkills: ['生存', '自然'],
    resistances: ['Poison', 'Fire'],
    innateActions: ['hearth_ironpot_flame_ward'],
    dialogueTag: '[岩炉矮人猎厨]',
    passiveTraits: [
      '铁锅掌勺宗师：敦实宽肩稳持秘锻黑铁锅，一切铁锅烹饪火候、魔物食材去毒与野炊料理检定常驻 +3。',
      '毒腺与龙炎双抗：熟稔地下迷宫毒蕈与地热炉火，天生同时拥有毒素抗性与炎龙高温火焰伤害抗性，背负重锅重甲不降移速。'
    ],
    mechanics: {
      isekaiLineage: true,
      ironPotCookingCheckBonus: 3,
      monsterIngredientPrepBonus: 3,
      dragonHeatFireResistance: true,
      poisonSaveAdvantage: true,
      heavyArmorNoSpeedPenalty: true
    },
    lore: '笃信“吃饱穿暖方能活着走出深渊”的地下生态猎厨氏族，三股铜箍编辫浓髯油亮整洁，背上那口养护十年的黑铁锅既能挡下龙息也能炖出绝世浓汤。',
    voxelMorph: {
      heightScale: 0.82,
      widthScale: 1.26,
      chestDepthScale: 1.26,
      skinHex: 0xd2976e,
      hairHex: 0x6b3a1e,
      eyeHex: 0x451a03,
      earType: 'human',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'dwarf_gourmet_braided_full',
      tailType: 'none',
      auraType: 'none'
    },
    subraces: [
      {
        id: 'adamant_wok_hearth_dwarf',
        parentRaceId: 'hearth_dwarf_gourmet_smith',
        name: '黑铁锅岩炉裔',
        nameEn: 'Blackiron-Skillet Hearth Dwarf',
        icon: ALLOWED_VECTOR_ICONS.ANVIL,
        abilityBonuses: {},
        bonusHpPerLevel: 1,
        darkvision: 18.0,
        resistances: ['Poison', 'Fire'],
        innateActions: ['hearth_ironpot_flame_ward'],
        dialogueTag: '[秘锅岩炉裔]',
        passiveTraits: [
          '百味滋养强健：每级额外 +1 最大生命值，铁锅烹饪火候检定 +3，兼具毒素与炎龙高温抗性。'
        ],
        mechanics: { ironPotCookingCheckBonus: 3, dragonHeatFireResistance: true },
        voxelMorph: {
          heightScale: 0.82,
          widthScale: 1.26,
          chestDepthScale: 1.26,
          hairHex: 0x5c3018,
          beardType: 'dwarf_gourmet_braided_full'
        }
      }
    ]
  }),

  otherworld_star_traveler: new PlayableRaceDefinition({
    id: 'otherworld_star_traveler',
    name: '星门旅人',
    nameEn: 'Stargate Wayfarer',
    icon: ALLOWED_VECTOR_ICONS.EYE,
    tags: ['humanoid', 'stargate_wayfarer', 'star_traveler'],
    moveSpeed: 9.0,
    darkvision: 9.0,
    abilityBonuses: { INT: 1, WIS: 1, CHA: 1, DEX: 1 },
    bonusSkills: ['调查', '洞悉', '奥术'],
    resistances: [],
    innateActions: ['star_traveler_true_eye'],
    dialogueTag: '[星门旅人]',
    passiveTraits: [
      '万语通晓印记：穿过古六芒星门时铭刻通译印记，能听懂并辨识诸邦语言与古代黄金乡碑文。',
      '洞微鉴定直觉 +2：眼力敏锐，鉴别未知魔物弱点、古代遗物真伪、食材毒性与机关破绽时检定常驻 +2。'
    ],
    mechanics: {
      isekaiLineage: true,
      otherworldLanguageComprehension: true,
      allCommonAndAncientLanguages: true,
      trueEyeAppraisalIntuitionBonus: 2,
      investigationAppraisalBonus: 2
    },
    lore: `自古星门裂隙偶然跌落${resolveTerm('region.longbay_coast')}六芒星断柱遗迹的远方旅人，虽无巨龙鳞角，却凭通晓诸邦古语的印记与洞悉器物本质的直觉闯出名号。`,
    voxelMorph: {
      heightScale: 1.0,
      widthScale: 0.99,
      chestDepthScale: 0.99,
      skinHex: 0xedd0b8,
      hairHex: 0x232730,
      eyeHex: 0x4f7cac,
      earType: 'human',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      tailType: 'none',
      auraType: 'star_traveler_glint'
    },
    subraces: [
      {
        id: 'summoned_star_drifter',
        parentRaceId: 'otherworld_star_traveler',
        name: '星门漂流观测者',
        nameEn: 'Star-Gate Drifter Observer',
        icon: ALLOWED_VECTOR_ICONS.EYE,
        abilityBonuses: {},
        darkvision: 9.0,
        bonusSkills: ['调查', '历史'],
        innateActions: ['star_traveler_true_eye'],
        dialogueTag: '[星门观测者]',
        passiveTraits: [
          '古碑博物笔记：自带万语通晓与洞微鉴定直觉 +2，首次阅读古碑铭文即可破译隐藏坐标。'
        ],
        mechanics: { otherworldLanguageComprehension: true, trueEyeAppraisalIntuitionBonus: 2 },
        voxelMorph: {
          heightScale: 1.0,
          widthScale: 0.99,
          auraType: 'star_traveler_glint'
        }
      }
    ]
  })
});

Object.assign(RAW_RACE_DEFINITIONS, ISEKAI_RACE_LINEAGES_V18);

// Support both dictionary lookup (`EXPANDED_PLAYABLE_RACES.elf`) and iterable (`for (const r of EXPANDED_PLAYABLE_RACES)`)
Object.defineProperty(RAW_RACE_DEFINITIONS, Symbol.iterator, {
  enumerable: false,
  configurable: false,
  value: function* iteratePlayableRaces() {
    for (const race of Object.values(RAW_RACE_DEFINITIONS)) {
      yield race;
    }
  }
});

export const EXPANDED_PLAYABLE_RACES = Object.freeze(RAW_RACE_DEFINITIONS);

/**
 * Helper to resolve either a parent raceId + subraceId OR a flat subraceId (e.g. 'high_elf', 'drow', 'red_dragonborn').
 */
/**
 * Read-only legacy & lexicon race/subrace ID alias map preserving 100% compatibility
 * with V1-V19 save files while mapping new world lexicon IDs cleanly onto internal keys.
 */
export const LEGACY_RACE_ID_ALIASES = Object.freeze({
  // Primary playable race aliases (new lexicon keys <-> internal persistent keys)
  clifferry_folk: 'githyanki',
  'race.clifferry_folk': 'githyanki',
  githyanki: 'githyanki',
  崖渡人: 'githyanki',

  lampborn: 'aasimar',
  'race.lampborn': 'aasimar',
  aasimar: 'aasimar',
  灯裔: 'aasimar',

  ridgeborn: 'goliath',
  'race.ridgeborn': 'goliath',
  goliath: 'goliath',
  山岭巨裔: 'goliath',

  woodland_giant: 'goliath',
  'race.woodland_giant': 'goliath',
  firbolg: 'goliath',
  林地巨人: 'goliath',

  catfolk: 'beastkin_ambercat_scout',
  'race.catfolk': 'beastkin_ambercat_scout',
  tabaxi: 'beastkin_ambercat_scout',
  猫族: 'beastkin_ambercat_scout',

  wolfkin: 'beastkin_silverwolf_vanguard',
  霜原狼族: 'beastkin_silverwolf_vanguard',

  cinder_human: 'human',
  longbay_human: 'human',
  人类: 'human',
  精灵: 'elf',
  矮人: 'dwarf',
  提夫林: 'tiefling',
  龙裔: 'dragonborn',
  半兽人: 'half_orc',
  半身人: 'halfling',
  侏儒: 'gnome',
  半精灵: 'half_elf',

  // Subrace aliases (SRD 5.1 & lexicon aliases -> persistent subrace IDs)
  saltcave_gnome: 'deep_gnome',
  'race.saltcave_gnome': 'deep_gnome',
  'race.deep_gnome': 'deep_gnome',
  svirfneblin: 'deep_gnome',
  盐洞侏儒: 'deep_gnome',

  mountain_dwarf: 'shield_dwarf',
  山地矮人: 'shield_dwarf',
  hill_dwarf: 'gold_dwarf',
  丘陵矮人: 'gold_dwarf',

  crownlands_noble_human: 'cormyr_noble_human',
  variant_human: 'cormyr_noble_human',
  rivervale_human: 'heartlands_human',

  cindervault_tiefling: 'asmodeus_tiefling',
  frostcinder_tiefling: 'mephistopheles_tiefling',
  riftblade_tiefling: 'zariel_tiefling',
  nightwatch_lampborn: 'protector_aasimar',
  protector_lampborn: 'protector_aasimar',

  'race.drow': 'drow',
  卓尔: 'drow',
  'race.duergar': 'duergar',
  灰矮人: 'duergar'
});

/**
 * Resolves any legacy save race/subrace ID, lexicon term key, or localized label
 * to its canonical internal race or subrace identifier without mutating save payloads.
 */
export function resolveLegacyRaceAlias(raceIdOrAlias) {
  if (typeof raceIdOrAlias !== 'string') return 'human';
  const trimmed = raceIdOrAlias.trim();
  if (!trimmed) return 'human';
  if (LEGACY_RACE_ID_ALIASES[trimmed]) return LEGACY_RACE_ID_ALIASES[trimmed];
  const lower = trimmed.toLowerCase();
  if (LEGACY_RACE_ID_ALIASES[lower]) return LEGACY_RACE_ID_ALIASES[lower];
  return trimmed;
}

/**
 * Resolves any race alias or subrace alias directly to its canonical top-level parent `raceId`
 * in `EXPANDED_PLAYABLE_RACES`.
 */
export function resolveCanonicalRaceId(raceIdOrAlias) {
  const mapped = resolveLegacyRaceAlias(raceIdOrAlias);
  if (EXPANDED_PLAYABLE_RACES[mapped]) return mapped;
  for (const race of Object.values(EXPANDED_PLAYABLE_RACES)) {
    if (race.subraces.some((s) => s.id === mapped)) {
      return race.id;
    }
  }
  return 'human';
}

export function resolveRaceAndSubrace(raceOrSubraceId, explicitSubraceId = null) {
  if (!raceOrSubraceId) {
    return { race: EXPANDED_PLAYABLE_RACES.human, subrace: EXPANDED_PLAYABLE_RACES.human.subraces[0] };
  }
  const normalizedPrimary = resolveLegacyRaceAlias(raceOrSubraceId);
  const normalizedSub = explicitSubraceId ? resolveLegacyRaceAlias(explicitSubraceId) : null;

  const direct = EXPANDED_PLAYABLE_RACES[normalizedPrimary];
  if (direct) {
    const sub = normalizedSub
      ? direct.subraces.find((s) => s.id === normalizedSub) || null
      : direct.subraces[0] || null;
    return { race: direct, subrace: sub };
  }
  for (const race of Object.values(EXPANDED_PLAYABLE_RACES)) {
    const matchedSub = race.subraces.find((s) => s.id === normalizedPrimary);
    if (matchedSub) {
      return { race, subrace: matchedSub };
    }
  }
  return { race: EXPANDED_PLAYABLE_RACES.human, subrace: null };
}

/**
 * Resolves height & width scales for racial stature morphing:
 * - 0.78 for Halfling / Gnome
 * - 0.86 for Dwarf
 * - 1.12 for Dragonborn / Half-Orc / Goliath
 * - Custom or 1.0 default otherwise
 */
function resolveRacialStatureScales(voxelMorph = {}) {
  const raceHint = String(voxelMorph.raceId || '').toLowerCase();
  let defaultScale = 1.0;
  if (
    raceHint === 'halfling' ||
    raceHint === 'gnome' ||
    voxelMorph.earType === 'gnomish'
  ) {
    defaultScale = 0.78;
  } else if (
    raceHint === 'hearth_dwarf_gourmet_smith' ||
    raceHint === 'adamant_wok_hearth_dwarf' ||
    voxelMorph.beardType === 'dwarf_gourmet_braided_full'
  ) {
    return {
      heightScale: Number(voxelMorph.heightScale ?? 0.82),
      widthScale: Number(voxelMorph.widthScale ?? 1.26)
    };
  } else if (
    raceHint === 'beastkin_silverwolf_vanguard' ||
    voxelMorph.earType === 'beastkin_wolf_ears'
  ) {
    return {
      heightScale: Number(voxelMorph.heightScale ?? 1.04),
      widthScale: Number(voxelMorph.widthScale ?? 1.01)
    };
  } else if (
    raceHint === 'beastkin_ambercat_scout' ||
    voxelMorph.earType === 'beastkin_cat_ears'
  ) {
    return {
      heightScale: Number(voxelMorph.heightScale ?? 0.96),
      widthScale: Number(voxelMorph.widthScale ?? 0.94)
    };
  } else if (
    raceHint === 'dwarf' ||
    raceHint === 'shield_dwarf' ||
    raceHint === 'gold_dwarf' ||
    raceHint === 'duergar' ||
    voxelMorph.beardType === 'dwarf_braided'
  ) {
    defaultScale = 0.86;
  } else if (
    raceHint === 'dragonborn' ||
    raceHint === 'half_orc' ||
    raceHint === 'goliath' ||
    voxelMorph.snoutType === 'dragonborn' ||
    voxelMorph.snoutType === 'orc_tusks' ||
    voxelMorph.auraType === 'goliath_lithoderm'
  ) {
    defaultScale = 1.12;
  }

  const heightScale = Number(voxelMorph.heightScale ?? defaultScale);
  const widthScale = Number(voxelMorph.widthScale ?? defaultScale);
  return { heightScale, widthScale };
}

function darkenHex(hex, factor = 0.78) {
  const c = Number(hex) & 0xffffff;
  const r = Math.max(0, Math.min(255, Math.round(((c >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((c >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((c & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

/**
 * 3. applyRacial3DVoxelMorph(characterThreeGroup, voxelMorph, MicroVoxelVolume, buildVoxelMeshGroup, mats)
 *
 * Sculpts and attaches crisp 0.07m 3D micro-voxel racial anatomical head features:
 * - Swept & Ram Tiefling horns (`tiefling_swept`, `tiefling_ram`)
 * - Dragonborn scaled snout, fangs & backward draconic crest horns (`dragonborn`, `dragon_crest`)
 * - Long pointed Elf / Drow / Half-Elf / Gnomish / Clifferry Folk ears (`elf_long`, `drow_long`, `half_elf_pointed`, `gnomish`, `gith_serrated`)
 * - Twin-braided Dwarf beard with forged metal clasps (`dwarf_braided`)
 * - Half-Orc lower ivory tusks & rugged brow ridge (`orc_tusks`)
 * - Aasimar golden radiant halo crest (`aasimar_halo`)
 * - Clifferry Folk ornate astral silver psionic circlet (`gith_psionic`)
 * - Goliath mountain lithoderm brow crest (`goliath_lithoderm`)
 *
 * Attaches directly onto `characterThreeGroup.headPivot || characterThreeGroup.headMesh`
 * and scales `characterThreeGroup` height/width (`0.78` Halfling/Gnome, `0.86` Dwarf, `1.12` Dragonborn/Half-Orc/Goliath).
 */
export function applyRacial3DVoxelMorph(
  characterThreeGroup,
  voxelMorph = {},
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  mats = {}
) {
  if (!characterThreeGroup) return null;

  const morph = voxelMorph || {};
  const { heightScale, widthScale } = resolveRacialStatureScales(morph);

  // Apply racial stature scaling (0.78 Halfling/Gnome, 0.86 Dwarf, 1.12 Dragonborn/Half-Orc/Goliath)
  if (characterThreeGroup.scale) {
    if (typeof characterThreeGroup.scale.set === 'function') {
      characterThreeGroup.scale.set(widthScale, heightScale, widthScale);
    } else {
      characterThreeGroup.scale.x = widthScale;
      characterThreeGroup.scale.y = heightScale;
      characterThreeGroup.scale.z = widthScale;
    }
  }

  const headTarget =
    characterThreeGroup.headPivot ||
    characterThreeGroup.headMesh ||
    characterThreeGroup?.userData?.rig?.headPivot ||
    characterThreeGroup?.userData?.rig?.headMesh ||
    characterThreeGroup;

  // Idempotently remove any existing racial voxel morph attachment before rebuilding
  if (Array.isArray(headTarget.children)) {
    for (let i = headTarget.children.length - 1; i >= 0; i--) {
      const child = headTarget.children[i];
      if (child && child.name === 'racialVoxelMorphGroup') {
        if (typeof headTarget.remove === 'function') {
          headTarget.remove(child);
        } else {
          headTarget.children.splice(i, 1);
        }
      }
    }
  }

  if (typeof MicroVoxelVolume !== 'function' || typeof buildVoxelMeshGroup !== 'function') {
    return null;
  }

  // Head coordinate frame at 0.07m voxel scale:
  // Center X = 9, Chin Y = 4 (0.0m), Center Z = 9 (+Z is forward face, Z=13 is face plane, X=5 & X=13 are cheeks)
  const vs = RACIAL_VOXEL_SIZE; // 0.07m
  const vol = new MicroVoxelVolume(19, 20, 19);
  const originOffset = { x: -9.5 * vs, y: -4.0 * vs, z: -9.5 * vs };

  const skinHex = Number(morph.skinHex ?? 0xd9a982);
  const skinShade = darkenHex(skinHex, 0.8);
  const hairHex = Number(morph.hairHex ?? 0x3b2c20);
  const hairShade = darkenHex(hairHex, 0.76);
  const eyeHex = Number(morph.eyeHex ?? 0xfbbf24);

  let featureCount = 0;

  // 1. Ears: Long pointed Elf / Drow ears, Half-Elf, Gnomish/Halfling, Clifferry Folk serrated ears
  if (morph.earType === 'elf_long' || morph.earType === 'drow_long') {
    const tipCol = morph.earType === 'drow_long' ? darkenHex(skinHex, 0.88) : skinHex;
    // Left (-X) & Right (+X) swept pointed elven ears
    vol.box(3, 7, 8, 5, 8, 10, skinHex, MAT_MATTE);
    vol.box(1, 8, 7, 3, 9, 9, tipCol, MAT_MATTE);
    vol.set(0, 9, 6, skinShade, MAT_MATTE);

    vol.box(13, 7, 8, 15, 8, 10, skinHex, MAT_MATTE);
    vol.box(15, 8, 7, 17, 9, 9, tipCol, MAT_MATTE);
    vol.set(18, 9, 6, skinShade, MAT_MATTE);
    featureCount++;
  } else if (morph.earType === 'half_elf_pointed' || morph.earType === 'half_elf_slender_tilted') {
    const isTilted = morph.earType === 'half_elf_slender_tilted';
    vol.box(3, 7, 8, 5, 8, 9, skinHex, MAT_MATTE);
    vol.set(2, 8, 7, skinShade, MAT_MATTE);
    vol.box(13, 7, 8, 15, 8, 9, skinHex, MAT_MATTE);
    vol.set(16, 8, 7, skinShade, MAT_MATTE);
    if (isTilted) {
      vol.set(1, 9, 6, skinHex, MAT_MATTE);
      vol.set(17, 9, 6, skinHex, MAT_MATTE);
      vol.set(3, 7, 9, 0xd4af48, MAT_METAL);
      vol.set(15, 7, 9, 0xd4af48, MAT_METAL);
    }
    featureCount++;
  } else if (morph.earType === 'beastkin_wolf_ears') {
    const innerEar = Number(morph.earInnerHex ?? 0xdfa7ab);
    const tipFur = darkenHex(hairHex, 0.72);
    // Erect fluffy silverwolf ears on upper crown (x = 5..7 and 11..13, y = 12..17)
    for (const ex of [6, 12]) {
      vol.box(ex - 1, 12, 8, ex + 1, 14, 10, hairHex, MAT_MATTE);
      vol.box(ex - 1, 15, 8, ex, 16, 9, hairShade, MAT_MATTE);
      vol.set(ex, 17, 9, tipFur, MAT_MATTE);
      vol.box(ex, 13, 10, ex, 15, 10, innerEar, MAT_MATTE);
    }
    featureCount++;
  } else if (morph.earType === 'beastkin_cat_ears') {
    const innerEar = Number(morph.earInnerHex ?? 0xe6adb0);
    // Alert triangular feline ears angled slightly outward on crown
    vol.box(4, 12, 8, 7, 14, 10, hairHex, MAT_MATTE);
    vol.box(4, 15, 9, 5, 16, 10, hairShade, MAT_MATTE);
    vol.set(5, 13, 10, innerEar, MAT_MATTE);
    vol.box(11, 12, 8, 14, 14, 10, hairHex, MAT_MATTE);
    vol.box(13, 15, 9, 14, 16, 10, hairShade, MAT_MATTE);
    vol.set(13, 13, 10, innerEar, MAT_MATTE);
    featureCount++;
  } else if (morph.earType === 'gnomish') {
    vol.box(3, 7, 8, 5, 9, 10, skinHex, MAT_MATTE);
    vol.set(2, 8, 9, skinShade, MAT_MATTE);
    vol.box(13, 7, 8, 15, 9, 10, skinHex, MAT_MATTE);
    vol.set(16, 8, 9, skinShade, MAT_MATTE);
    featureCount++;
  } else if (morph.earType === 'gith_serrated') {
    vol.box(3, 7, 8, 5, 9, 9, skinHex, MAT_MATTE);
    vol.set(2, 9, 7, skinShade, MAT_MATTE);
    vol.set(2, 7, 7, skinShade, MAT_MATTE);
    vol.box(13, 7, 8, 15, 9, 9, skinHex, MAT_MATTE);
    vol.set(16, 9, 7, skinShade, MAT_MATTE);
    vol.set(16, 7, 7, skinShade, MAT_MATTE);
    featureCount++;
  }

  // 2. Horns: Swept Tiefling horns, Coiled Ram Tiefling horns, Dragonborn backward crest horns
  if (morph.hornType === 'tiefling_swept') {
    const hornBase = 0x27272a;
    const hornMid = 0x3f3f46;
    // Left swept horn arching from brow (5,10,12) up & back to (2,17,5)
    vol.line(5, 10, 12, 3, 14, 9, 1.05, hornBase, MAT_MATTE);
    vol.line(3, 14, 9, 2, 17, 5, 0.7, hornMid, MAT_MATTE);
    vol.set(2, 17, 5, 0xff5722, MAT_EMISSIVE);
    // Right swept horn
    vol.line(13, 10, 12, 15, 14, 9, 1.05, hornBase, MAT_MATTE);
    vol.line(15, 14, 9, 16, 17, 5, 0.7, hornMid, MAT_MATTE);
    vol.set(16, 17, 5, 0xff5722, MAT_EMISSIVE);
    featureCount++;
  } else if (morph.hornType === 'tiefling_ram') {
    const hornDark = 0x18181b;
    const hornRidge = 0x52525b;
    // Left curled ram horn: brow -> out/up -> back/down -> forward curl tip
    vol.line(5, 10, 11, 2, 13, 9, 1.05, hornDark, MAT_MATTE);
    vol.line(2, 13, 9, 1, 9, 6, 0.9, hornRidge, MAT_MATTE);
    vol.line(1, 9, 6, 3, 7, 10, 0.65, hornDark, MAT_METAL);
    // Right curled ram horn
    vol.line(13, 10, 11, 16, 13, 9, 1.05, hornDark, MAT_MATTE);
    vol.line(16, 13, 9, 17, 9, 6, 0.9, hornRidge, MAT_MATTE);
    vol.line(17, 9, 6, 15, 7, 10, 0.65, hornDark, MAT_METAL);
    featureCount++;
  } else if (morph.hornType === 'dragon_crest') {
    const hornBone = 0xd6c7b2;
    const scaleRidge = skinShade;
    // Upper draconic brow horns sweeping back
    vol.line(6, 10, 11, 4, 14, 4, 0.85, hornBone, MAT_MATTE);
    vol.line(12, 10, 11, 14, 14, 4, 0.85, hornBone, MAT_MATTE);
    // Lower jaw & cheek frill spines
    vol.line(5, 7, 9, 3, 9, 4, 0.65, scaleRidge, MAT_MATTE);
    vol.line(13, 7, 9, 15, 9, 4, 0.65, scaleRidge, MAT_MATTE);
    // Central dorsal crest spines
    vol.line(9, 11, 10, 9, 13, 4, 0.65, scaleRidge, MAT_MATTE);
    featureCount++;
  }

  // 3. Snout & Tusks: Dragonborn scaled snout & fangs, Half-Orc lower ivory tusks
  if (morph.snoutType === 'dragonborn') {
    // Upper draconic muzzle & nasal bridge
    vol.box(6, 6, 13, 12, 8, 16, skinHex, MAT_MATTE);
    vol.box(7, 8, 13, 11, 9, 15, skinShade, MAT_MATTE);
    // Lower articulated draconic jaw
    vol.box(7, 4, 13, 11, 5, 16, skinShade, MAT_MATTE);
    // Nostrils & gleaming ivory fangs
    vol.set(7, 8, 16, 0x18181b, MAT_MATTE);
    vol.set(11, 8, 16, 0x18181b, MAT_MATTE);
    vol.set(7, 5, 16, 0xf8fafc, MAT_MATTE);
    vol.set(11, 5, 16, 0xf8fafc, MAT_MATTE);
    // Glowing draconic eye ridges
    vol.set(6, 9, 13, eyeHex, MAT_EMISSIVE);
    vol.set(12, 9, 13, eyeHex, MAT_EMISSIVE);
    featureCount++;
  } else if (morph.snoutType === 'orc_tusks') {
    // Heavy lower jaw & rugged brow ridge
    vol.box(6, 4, 13, 12, 5, 14, skinShade, MAT_MATTE);
    vol.box(6, 9, 13, 12, 9, 13, skinShade, MAT_MATTE);
    // Prominent jutting ivory lower tusks
    vol.box(7, 5, 14, 7, 7, 14, 0xfef3c7, MAT_MATTE);
    vol.box(11, 5, 14, 11, 7, 14, 0xfef3c7, MAT_MATTE);
    featureCount++;
  }

  // 4. Beard: Braided Dwarf beard & Hearth-Dwarf Gourmet Smith Triple-Braided Full Beard
  if (morph.beardType === 'dwarf_braided' || morph.beardType === 'dwarf_gourmet_braided_full') {
    const isGourmetFull = morph.beardType === 'dwarf_gourmet_braided_full';
    vol.box(5, 5, 13, 13, 6, 15, hairHex, MAT_MATTE);
    vol.box(5, 3, 12, 13, 5, 14, hairHex, MAT_MATTE);
    vol.box(6, 0, 13, 8, 3, 14, hairShade, MAT_MATTE);
    vol.box(10, 0, 13, 12, 3, 14, hairShade, MAT_MATTE);
    vol.box(8, isGourmetFull ? 0 : 2, 13, 10, 4, isGourmetFull ? 15 : 14, hairHex, MAT_MATTE);
    vol.box(6, 1, 13, 8, 1, 14, 0xd4af37, MAT_METAL);
    vol.box(10, 1, 13, 12, 1, 14, 0xd4af37, MAT_METAL);
    if (isGourmetFull) {
      vol.box(8, 1, 14, 10, 1, 15, 0xb87333, MAT_METAL);
    }
    featureCount++;
  }

  // 5. Celestial Halo, Clifferry Folk Ornate Circlet & Goliath Lithoderm Crest
  if (morph.auraType === 'aasimar_halo') {
    // Floating golden radiant halo ring & solar crest above crown (y = 14..16)
    const goldMetal = 0xd97706;
    const solarGlow = 0xfef08a;
    for (let deg = 0; deg < 360; deg += 20) {
      const rad = (deg * Math.PI) / 180;
      const hx = Math.round(9 + Math.cos(rad) * 4.2);
      const hz = Math.round(9 + Math.sin(rad) * 4.2);
      const isCardinal = deg % 90 === 0;
      vol.set(hx, 15, hz, isCardinal ? solarGlow : goldMetal, isCardinal ? MAT_EMISSIVE : MAT_METAL);
      if (isCardinal) {
        vol.set(hx, 16, hz, solarGlow, MAT_EMISSIVE);
      }
    }
    // Forehead celestial sun-crest jewel
    vol.set(9, 10, 13, solarGlow, MAT_EMISSIVE);
    featureCount++;
  } else if (morph.auraType === 'gith_psionic') {
    // Clifferry Folk ornate forged silver-astral brow circlet with tall blade prongs & psionic gem
    const astralSilver = 0xcbd5e1;
    vol.box(5, 10, 13, 13, 10, 13, astralSilver, MAT_METAL);
    vol.box(5, 10, 6, 5, 10, 13, astralSilver, MAT_METAL);
    vol.box(13, 10, 6, 13, 10, 13, astralSilver, MAT_METAL);
    // Ornate upward psionic prongs
    vol.box(6, 11, 13, 6, 12, 13, astralSilver, MAT_METAL);
    vol.box(12, 11, 13, 12, 12, 13, astralSilver, MAT_METAL);
    vol.box(9, 11, 13, 9, 13, 13, astralSilver, MAT_METAL);
    vol.set(9, 10, 14, 0x38bdf8, MAT_EMISSIVE);
    featureCount++;
  } else if (morph.auraType === 'goliath_lithoderm') {
    // Goliath mountain-stone lithoderm brow & temple war-markings
    const slateMark = 0x334155;
    vol.box(6, 10, 13, 7, 11, 13, slateMark, MAT_MATTE);
    vol.box(11, 10, 13, 12, 11, 13, slateMark, MAT_MATTE);
    vol.set(9, 10, 13, 0x38bdf8, MAT_METAL);
    featureCount++;
  } else if (morph.auraType === 'star_traveler_glint') {
    // Star-Gate Traveler subtle brass True-Eye appraisal rim & astral glint over right eye
    vol.box(10, 8, 13, 12, 10, 13, 0xc99c42, MAT_METAL);
    vol.set(11, 9, 14, 0x8cd4e8, MAT_EMISSIVE);
    featureCount++;
  }

  // Optional Torso-Mounted 3D Micro-Voxel Beastkin Tail when characterThreeGroup lacks native tailPivot
  const torsoTarget =
    characterThreeGroup.torsoMesh ||
    characterThreeGroup?.userData?.rig?.torsoMesh ||
    null;
  if (
    torsoTarget &&
    !characterThreeGroup?.userData?.rig?.tailPivot &&
    (morph.tailType === 'wolf_fluffy_tail' || morph.tailType === 'cat_curled_tail')
  ) {
    if (Array.isArray(torsoTarget.children)) {
      for (let i = torsoTarget.children.length - 1; i >= 0; i--) {
        if (torsoTarget.children[i]?.name === 'racialVoxelTailGroup') {
          if (typeof torsoTarget.remove === 'function') torsoTarget.remove(torsoTarget.children[i]);
          else torsoTarget.children.splice(i, 1);
        }
      }
    }
    const tVol = new MicroVoxelVolume(11, 14, 14);
    const tailCol = Number(morph.tailHex ?? hairHex);
    const tailDark = darkenHex(tailCol, 0.76);
    if (morph.tailType === 'wolf_fluffy_tail') {
      tVol.line(5, 10, 11, 5, 6, 5, 1.65, tailCol, MAT_MATTE);
      tVol.line(5, 6, 5, 5, 4, 2, 1.25, 0xf1f5f9, MAT_MATTE);
    } else {
      tVol.line(5, 10, 11, 6, 6, 5, 0.95, tailCol, MAT_MATTE);
      tVol.line(6, 6, 5, 7, 9, 2, 0.85, tailDark, MAT_MATTE);
      tVol.set(7, 10, 2, 0xf5efe6, MAT_MATTE);
    }
    const tailGrp = buildVoxelMeshGroup(tVol, vs, { x: -5.5 * vs, y: -10 * vs, z: -13 * vs }, mats);
    tailGrp.name = 'racialVoxelTailGroup';
    if (typeof torsoTarget.add === 'function') torsoTarget.add(tailGrp);
    else if (Array.isArray(torsoTarget.children)) torsoTarget.children.push(tailGrp);
  }

  if (featureCount === 0) {
    return null;
  }

  const morphMeshGroup = buildVoxelMeshGroup(vol, vs, originOffset, mats);
  morphMeshGroup.name = 'racialVoxelMorphGroup';
  morphMeshGroup.userData = {
    ...(morphMeshGroup.userData || {}),
    voxelSize: vs,
    featureCount,
    heightScale,
    widthScale,
    voxelMorph: { ...morph }
  };

  if (typeof headTarget.add === 'function') {
    headTarget.add(morphMeshGroup);
  } else if (Array.isArray(headTarget.children)) {
    headTarget.children.push(morphMeshGroup);
  }

  if (characterThreeGroup.userData && typeof characterThreeGroup.userData === 'object') {
    characterThreeGroup.userData.racialVoxelMorphGroup = morphMeshGroup;
  }

  return morphMeshGroup;
}

/**
 * 4. registerAllRaces(registry = GLOBAL_CONTENT_REGISTRY)
 * Registers all racial tactical actions and all 12 playable races (with 24 subraces)
 * into the polymorphic WorldContentRegistry. Auto-called on module load.
 */
export function registerAllRaces(registry = GLOBAL_CONTENT_REGISTRY) {
  if (!registry) return null;

  for (const actionDef of Object.values(RACIAL_INNATE_ACTIONS)) {
    if (typeof registry.registerSpellOrAction === 'function') {
      registry.registerSpellOrAction(actionDef);
    }
  }

  let subracesCount = 0;
  for (const raceInst of Object.values(EXPANDED_PLAYABLE_RACES)) {
    subracesCount += Array.isArray(raceInst.subraces) ? raceInst.subraces.length : 0;
    if (typeof registry.registerRace === 'function') {
      registry.registerRace(raceInst);
    }
  }

  return {
    racesCount: Object.keys(EXPANDED_PLAYABLE_RACES).length,
    subracesCount,
    actionsCount: Object.keys(RACIAL_INNATE_ACTIONS).length
  };
}

// Auto-register on module load
registerAllRaces(GLOBAL_CONTENT_REGISTRY);

export default EXPANDED_PLAYABLE_RACES;
