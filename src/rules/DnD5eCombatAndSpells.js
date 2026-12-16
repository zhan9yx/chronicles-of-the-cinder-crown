/**
 * 《烬冠之门》(Chronicles of the Cinder Crown)
 * Canonical D&D 5e Ruleset, Character Creation & Baldur's Gate 3 Tactical Combat Engine
 * Pure ES Module — Zero external dependencies, zero system emojis.
 */

import {
  MAX_LEVEL_V10,
  XP_THRESHOLDS_V10,
  ASI_OR_FEAT_LEVELS_V10,
  FULL_CASTER_SLOTS_V10,
  HALF_CASTER_SLOTS_V10,
  WARLOCK_PACT_SLOTS_V10,
  LEVEL_PROGRESSION_V10,
  DIFFICULTY_MODES,
  HIGH_LEVEL_CLASS_SPELL_UNLOCKS_V10,
  getCantripDiceMultiplierV10,
  scaleCantripDiceV10,
  getAttacksPerActionV10,
  buildSpellSlotsForClassV10,
  levelUpCharacterV10,
  grantPartyXPV10,
  resolveDifficultyConfig,
  initializeUnitPoiseV10,
  applyPoiseDamageToTargetV10,
  EQUIPMENT_SET_BONUSES_V10,
  FACTION_LEGENDARY_EQUIPMENT_SETS_12,
  ISEKAI_LEGENDARY_EQUIPMENT_SETS_4,
  LEGENDARY_EQUIPMENT_SETS_16,
  ISEKAI_AND_ECOLOGY_AFFIXES_16,
  equipAffixItemOnUnitV10,
  evaluateEquippedSetBonusesV10,
  evaluateUnitV10CombatModifiers,
  AffixLootGeneratorV10,
  RuneforgeAndAlchemySystem,
  V19_BOUNDED_BALANCE_ENVELOPE,
  applyBoundedMultiplierSoftCap,
  applyBoundedAdditiveSoftCap
} from './CombatMathAndAffixLootV10.js';

import {
  EXPANDED_PHB_SPELLS,
  V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18,
  V19_HIGH_CIRCLE_APEX_SPELLS_7_TO_9,
  ALL_EXPANDED_GRIMOIRE_SPELLS,
  EXPANDED_SPELL_SCROLLS,
  SURFACE_DEFINITIONS,
  ELEMENTAL_SURFACE_COMBOS,
  resolveAdvancedSurfaceCombo,
  V19_EIGHT_VOXEL_VFX_SCHOOL_IDS,
  V19_EIGHT_VFX_POINT_LIGHT_PROFILES,
  FRIENDLY_PROTECTED_CRITTER_IDS_10,
  classifySpellOrActionV19VfxSchool,
  resolveSpellV19VoxelVfxAndCameraProfile,
  shouldProtectFriendlyEntityFromHarm
} from './expansions/ExpandedGrimoireSpells.js';

import {
  TurnProgressionCoordinator,
  createTurnProgressionCoordinator,
  TURN_PHASES,
  TURN_ADVANCE_CODES,
  formatCanonicalTurnId
} from '../combat/TurnProgressionCoordinator.js';
import { lookupSurface } from './expansions/SurfaceRules.js';
import { selectCombatTarget } from '../combat/effects/EncounterConditions.js';

export {
  MAX_LEVEL_V10,
  XP_THRESHOLDS_V10,
  LEVEL_PROGRESSION_V10,
  DIFFICULTY_MODES,
  EQUIPMENT_SET_BONUSES_V10,
  FACTION_LEGENDARY_EQUIPMENT_SETS_12,
  ISEKAI_LEGENDARY_EQUIPMENT_SETS_4,
  LEGENDARY_EQUIPMENT_SETS_16,
  ISEKAI_AND_ECOLOGY_AFFIXES_16,
  equipAffixItemOnUnitV10,
  evaluateEquippedSetBonusesV10,
  AffixLootGeneratorV10,
  RuneforgeAndAlchemySystem,
  V19_BOUNDED_BALANCE_ENVELOPE,
  applyBoundedMultiplierSoftCap,
  applyBoundedAdditiveSoftCap,
  grantPartyXPV10,
  scaleCantripDiceV10,
  getAttacksPerActionV10,
  EXPANDED_PHB_SPELLS,
  V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18,
  V19_HIGH_CIRCLE_APEX_SPELLS_7_TO_9,
  ALL_EXPANDED_GRIMOIRE_SPELLS,
  SURFACE_DEFINITIONS,
  ELEMENTAL_SURFACE_COMBOS,
  resolveAdvancedSurfaceCombo,
  V19_EIGHT_VOXEL_VFX_SCHOOL_IDS,
  V19_EIGHT_VFX_POINT_LIGHT_PROFILES,
  FRIENDLY_PROTECTED_CRITTER_IDS_10,
  classifySpellOrActionV19VfxSchool,
  resolveSpellV19VoxelVfxAndCameraProfile,
  shouldProtectFriendlyEntityFromHarm,
  TurnProgressionCoordinator,
  createTurnProgressionCoordinator,
  TURN_PHASES,
  TURN_ADVANCE_CODES,
  formatCanonicalTurnId
};

export const ICON_KEYS = Object.freeze({
  SWORD: 'icon_sword',
  FIREBALL: 'icon_fireball',
  SHIELD: 'icon_shield',
  BOOT: 'icon_boot',
  EYE: 'icon_eye',
  SCROLL: 'icon_scroll',
  CHALICE: 'icon_chalice',
  SKULL: 'icon_skull',
  LIGHTNING: 'icon_lightning',
  HEAL: 'icon_heal',
  SHOVE: 'icon_shove',
  DIP: 'icon_dip',
  MISTY: 'icon_misty'
});

export const ABILITIES = Object.freeze(['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']);

export const ABILITY_NAMES = Object.freeze({
  STR: '力量',
  DEX: '敏捷',
  CON: '体质',
  INT: '智力',
  WIS: '感知',
  CHA: '魅力'
});

export const SKILLS = Object.freeze({
  察觉: { id: 'perception', name: '察觉', ability: 'WIS', desc: '捕捉阴影中的异响、血迹与远处的埋伏。' },
  洞悉: { id: 'insight', name: '洞悉', ability: 'WIS', desc: '从颤抖的指尖与回避的视线中辨识谎言。' },
  游说: { id: 'persuasion', name: '游说', ability: 'CHA', desc: '以利益、体面或共同立场动摇他人。' },
  欺瞒: { id: 'deception', name: '欺瞒', ability: 'CHA', desc: '面不改色地编织假话与伪造身份。' },
  威吓: { id: 'intimidation', name: '威吓', ability: 'CHA', desc: '借兵刃寒光与杀意迫使对方退让。' },
  奥术: { id: 'arcana', name: '奥术', ability: 'INT', desc: '辨识法术残渣、逆铭符文与位面异象。' },
  调查: { id: 'investigation', name: '调查', ability: 'INT', desc: '检视刮改账册、伪造火漆与机关痕迹。' },
  巧手: { id: 'sleight_of_hand', name: '巧手', ability: 'DEX', desc: '拨开暗锁、夹层机关或悄然取走证物。' },
  隐匿: { id: 'stealth', name: '隐匿', ability: 'DEX', desc: '借石拱阴影与雨声掩盖自身行迹。' },
  运动: { id: 'athletics', name: '运动', ability: 'STR', desc: '推撞敌手坠崖、撬开卡死闸门与跨涧跳跃。' },
  医术: { id: 'medicine', name: '医术', ability: 'WIS', desc: '诊断水银毒症、稳定伤势与检验尸骸。' },
  宗教: { id: 'religion', name: '宗教', ability: 'INT', desc: '通晓古圣堂葬仪、沉钟教规与异端祷文。' }
});

const SKILL_ALIAS_MAP = Object.freeze(
  Object.entries(SKILLS).reduce((acc, [cnName, meta]) => {
    acc[cnName] = cnName;
    acc[meta.id] = cnName;
    acc[meta.id.toUpperCase()] = cnName;
    return acc;
  }, {})
);

export function normalizeSkillName(skillKey) {
  return SKILL_ALIAS_MAP[skillKey] || '察觉';
}

export function getAbilityMod(score) {
  return Math.floor(((Number(score) || 10) - 10) / 2);
}

export function formatSigned(value) {
  return value >= 0 ? `+${value}` : `${value}`;
}

export function getProficiencyBonus(level = 1) {
  const lv = Math.max(1, Number(level) || 1);
  if (lv <= 4) return 2;
  if (lv <= 8) return 3;
  if (lv <= 12) return 4;
  return 5;
}

export const METERS_PER_TACTICAL_CELL = 1.5;
export const FEET_PER_TACTICAL_CELL = 5;
export const METERS_PER_FOOT = 0.3;

export function metersToTacticalFeet(meters) {
  return Number((Math.max(0, Number(meters) || 0) / METERS_PER_FOOT).toFixed(2));
}

export function tacticalFeetToMeters(feet) {
  return Number((Math.max(0, Number(feet) || 0) * METERS_PER_FOOT).toFixed(2));
}

export function metersToTacticalCells(meters) {
  return Number((Math.max(0, Number(meters) || 0) / METERS_PER_TACTICAL_CELL).toFixed(2));
}

export function tacticalCellsToMeters(cells) {
  return Number((Math.max(0, Number(cells) || 0) * METERS_PER_TACTICAL_CELL).toFixed(2));
}

/**
 * Unifies canonical meter movement budget fields on any combatant object:
 * - moveRemainingMeters (canonical)
 * - moveRemaining (rules engine compatibility)
 * - remainingMovement & moveBudget (HUD / tactical preview compatibility)
 * - moveRemainingFeet & moveRemainingCells (exact D&D 5e 5ft = 1.5m = 1 cell conversions)
 * - baseMoveSpeedMeters <-> baseMoveSpeed
 */
export function syncCombatantMovementBudget(unit, initialMeters = undefined) {
  if (!unit || typeof unit !== 'object' || Object.isFrozen(unit)) return unit;

  const rawBase =
    unit.baseMoveSpeedMeters ??
    unit.baseMoveSpeed ??
    (unit.raceId && RACES[unit.raceId] ? RACES[unit.raceId].moveSpeed : 9.0);
  const resolvedBase = Math.max(0, Number((Number(rawBase) || 9.0).toFixed(2)));

  const rawMove =
    initialMeters !== undefined
      ? initialMeters
      : (unit.moveRemainingMeters ??
        unit.moveRemaining ??
        unit.remainingMovement ??
        unit.moveBudget ??
        resolvedBase);
  const resolvedMove = Math.max(0, Number((Number(rawMove) || 0).toFixed(2)));

  if (!Number.isInteger(unit.floorId)) {
    unit.floorId = Number.isInteger(unit.position?.floorId) ? unit.position.floorId : 0;
  }
  if (!unit.position || typeof unit.position !== 'object') {
    unit.position = { x: 0, y: 0, z: 0 };
  } else {
    unit.position = {
      x: Number(unit.position.x) || 0,
      y: Number(unit.position.y) || 0,
      z: Number(unit.position.z) || 0
    };
  }

  if (!unit._canonicalMovementBound) {
    Object.defineProperties(unit, {
      _canonicalMovementBound: {
        value: true,
        writable: false,
        enumerable: false,
        configurable: true
      },
      _moveRemainingMeters: {
        value: resolvedMove,
        writable: true,
        enumerable: false,
        configurable: true
      },
      _baseMoveSpeedMeters: {
        value: resolvedBase,
        writable: true,
        enumerable: false,
        configurable: true
      },
      moveRemainingMeters: {
        get() {
          return this._moveRemainingMeters;
        },
        set(val) {
          this._moveRemainingMeters = Math.max(0, Number((Number(val) || 0).toFixed(2)));
        },
        enumerable: true,
        configurable: true
      },
      moveRemaining: {
        get() {
          return this._moveRemainingMeters;
        },
        set(val) {
          this._moveRemainingMeters = Math.max(0, Number((Number(val) || 0).toFixed(2)));
        },
        enumerable: true,
        configurable: true
      },
      remainingMovement: {
        get() {
          return this._moveRemainingMeters;
        },
        set(val) {
          this._moveRemainingMeters = Math.max(0, Number((Number(val) || 0).toFixed(2)));
        },
        enumerable: true,
        configurable: true
      },
      moveBudget: {
        get() {
          return this._moveRemainingMeters;
        },
        set(val) {
          this._moveRemainingMeters = Math.max(0, Number((Number(val) || 0).toFixed(2)));
        },
        enumerable: true,
        configurable: true
      },
      moveRemainingFeet: {
        get() {
          return metersToTacticalFeet(this._moveRemainingMeters);
        },
        set(val) {
          this._moveRemainingMeters = tacticalFeetToMeters(val);
        },
        enumerable: true,
        configurable: true
      },
      moveRemainingCells: {
        get() {
          return metersToTacticalCells(this._moveRemainingMeters);
        },
        set(val) {
          this._moveRemainingMeters = tacticalCellsToMeters(val);
        },
        enumerable: true,
        configurable: true
      },
      baseMoveSpeedMeters: {
        get() {
          return this._baseMoveSpeedMeters;
        },
        set(val) {
          this._baseMoveSpeedMeters = Math.max(0, Number((Number(val) || 0).toFixed(2)));
        },
        enumerable: true,
        configurable: true
      },
      baseMoveSpeed: {
        get() {
          return this._baseMoveSpeedMeters;
        },
        set(val) {
          this._baseMoveSpeedMeters = Math.max(0, Number((Number(val) || 0).toFixed(2)));
        },
        enumerable: true,
        configurable: true
      }
    });
  } else {
    unit._baseMoveSpeedMeters = resolvedBase;
    if (initialMeters !== undefined) {
      unit._moveRemainingMeters = resolvedMove;
    }
  }

  return unit;
}

let _activeConditionDeltaListener = null;

export function withConditionDeltaObserver(listener, fn) {
  const prev = _activeConditionDeltaListener;
  _activeConditionDeltaListener = typeof listener === 'function' ? listener : null;
  try {
    return fn();
  } finally {
    _activeConditionDeltaListener = prev;
  }
}

/**
 * Canonical 4 Races (D&D 5e PHB / Forgotten Realms)
 */
export const RACES = Object.freeze({
  human: {
    id: 'human',
    name: '人类',
    enName: 'Human',
    moveSpeed: 9.0,
    darkvision: 0,
    abilityBonuses: { STR: 1, DEX: 1, CON: 1, INT: 1, WIS: 1, CHA: 1 },
    bonusSkills: ['察觉'],
    resistances: [],
    innateSpells: [],
    traits: ['边地适应：全属性 +1，额外习得一项技能熟练。'],
    lore: '遍布烬湾海岬与内陆河谷的凡俗旅人，在王朝更迭与灰烬灾年里总能找到活路。'
  },
  high_elf: {
    id: 'high_elf',
    name: '高等精灵',
    enName: 'High Elf',
    moveSpeed: 9.0,
    darkvision: 18.0,
    abilityBonuses: { DEX: 2, INT: 1 },
    bonusSkills: ['察觉'],
    resistances: [],
    innateSpells: ['fire_bolt'],
    immunities: ['magical_sleep'],
    traits: [
      '黑暗视觉 18m',
      '精类血统：对魅惑豁免具有优势，免疫魔法睡眠',
      '高等精灵戏法：天生掌握《火焰箭》'
    ],
    lore: '自银月城邦或古奥术林地远行而来的长寿学者，对奥术残渣与失衡魔网尤为敏锐。'
  },
  shield_dwarf: {
    id: 'shield_dwarf',
    name: '盾矮人',
    enName: 'Shield Dwarf',
    moveSpeed: 7.5,
    darkvision: 18.0,
    abilityBonuses: { CON: 2, STR: 2 },
    bonusSkills: [],
    resistances: ['Poison'],
    innateSpells: [],
    traits: [
      '矮人步幅：基础移动速度 7.5m，穿戴重甲不减速',
      '黑暗视觉 18m',
      '矮人韧性：毒素伤害抗性，对抗中毒豁免具有优势'
    ],
    lore: '北地群山深炉氏族的后裔，熟稔冷铁矿脉的成色，也看得出任何铭文锻造里的猫腻。'
  },
  tiefling: {
    id: 'tiefling',
    name: '提夫林',
    enName: 'Tiefling',
    moveSpeed: 9.0,
    darkvision: 18.0,
    abilityBonuses: { CHA: 2, INT: 1 },
    bonusSkills: [],
    resistances: ['Fire'],
    innateSpells: ['hellish_rebuke'],
    traits: [
      '黑暗视觉 18m',
      '炼狱抗性：火焰伤害抗性',
      '炼狱遗赠：掌握反应法术《炼狱叱喝》（每次长休可免费施展一次）'
    ],
    lore: '额角盘曲旧契血脉的异裔行者，惯于在驿站冷眼旁观凡人的猜忌与伪善。'
  }
});

/**
 * Canonical Spell Slot Progression Tables (Levels 1-12, Spell Circles 1-6)
 */
export const FULL_CASTER_SLOTS = FULL_CASTER_SLOTS_V10;

export const HALF_CASTER_SLOTS = HALF_CASTER_SLOTS_V10;

export const WARLOCK_PACT_SLOTS = WARLOCK_PACT_SLOTS_V10;

/**
 * Canonical 6 Classes (D&D 5e / BG3 Tactical Kit)
 */
export const CLASSES = Object.freeze({
  fighter: {
    id: 'fighter',
    name: '战士 Fighter',
    shortName: '战士',
    enName: 'Fighter',
    icon: ICON_KEYS.SWORD,
    hitDie: 10,
    primaryAbility: 'STR',
    spellcastingAbility: null,
    casterType: 'none',
    savingThrows: ['STR', 'CON'],
    defaultSkills: ['运动', '察觉'],
    recommendedStats: { STR: 16, DEX: 13, CON: 15, INT: 10, WIS: 12, CHA: 8 },
    baseAC: 17, // 链甲衫 + 盾牌或半身板甲
    meleeWeapon: { name: '冷锻长剑', damageDice: '1d8', ability: 'STR', damageType: 'Slashing', range: 1.8 },
    rangedWeapon: { name: '重弩', damageDice: '1d10', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    startingActions: ['act_second_wind', 'act_action_surge', 'cleave_strike', 'menacing_strike'],
    levelUnlocks: {
      2: ['act_action_surge'],
      3: ['menacing_strike'],
      5: ['extra_attack_passive']
    },
    lore: '久经战阵的前线重步兵与断誓剑客，凭《回气》与《动作如潮》在绝境中撕开防线。'
  },
  wizard: {
    id: 'wizard',
    name: '法师 Wizard',
    shortName: '法师',
    enName: 'Wizard',
    icon: ICON_KEYS.FIREBALL,
    hitDie: 6,
    primaryAbility: 'INT',
    spellcastingAbility: 'INT',
    casterType: 'full',
    savingThrows: ['INT', 'WIS'],
    defaultSkills: ['奥术', '调查'],
    recommendedStats: { STR: 8, DEX: 14, CON: 14, INT: 16, WIS: 12, CHA: 10 },
    baseAC: 13, // 法师护甲常驻基底 + DEX
    meleeWeapon: { name: '白蜡法杖', damageDice: '1d6', ability: 'STR', damageType: 'Bludgeoning', range: 1.8 },
    rangedWeapon: { name: '轻弩', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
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
    lore: '以严谨几何与残卷真名编织魔网的奥术学者，能借油腻与烈焰在狭桥上重塑战场。'
  },
  ranger: {
    id: 'ranger',
    name: '游侠 Ranger',
    shortName: '游侠',
    enName: 'Ranger',
    icon: ICON_KEYS.EYE,
    hitDie: 10,
    primaryAbility: 'DEX',
    spellcastingAbility: 'WIS',
    casterType: 'half',
    savingThrows: ['STR', 'DEX'],
    defaultSkills: ['察觉', '隐匿', '调查'],
    recommendedStats: { STR: 12, DEX: 16, CON: 14, INT: 10, WIS: 14, CHA: 8 },
    baseAC: 15, // 镶钉皮甲 + DEX
    meleeWeapon: { name: '巡林短剑', damageDice: '1d6', ability: 'DEX', damageType: 'Piercing', range: 1.8 },
    rangedWeapon: { name: '复合长弓', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    startingActions: ['hunters_mark', 'pinning_shot', 'cure_wounds'],
    levelUnlocks: {
      3: ['misty_step'],
      5: ['lightning_bolt']
    },
    lore: '扼守断崖与雾林古道的猎手，占据高地横梁时每一支冷箭都能封死敌军退路。'
  },
  cleric: {
    id: 'cleric',
    name: '牧师 Cleric',
    shortName: '牧师',
    enName: 'Cleric',
    icon: ICON_KEYS.CHALICE,
    hitDie: 8,
    primaryAbility: 'WIS',
    spellcastingAbility: 'WIS',
    casterType: 'full',
    savingThrows: ['WIS', 'CHA'],
    defaultSkills: ['宗教', '医术'],
    recommendedStats: { STR: 14, DEX: 10, CON: 14, INT: 10, WIS: 16, CHA: 12 },
    baseAC: 17, // 鳞甲 + 圣徽木盾
    meleeWeapon: { name: '沉钟钉头锤', damageDice: '1d6', ability: 'STR', damageType: 'Bludgeoning', range: 1.8 },
    rangedWeapon: { name: '轻弩', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    startingActions: [
      'sacred_flame',
      'guiding_bolt',
      'healing_word',
      'cure_wounds'
    ],
    levelUnlocks: {
      3: ['hold_person', 'shatter'],
      5: ['spirit_guardians']
    },
    lore: '在残破圣徽与灰烬烛火间维持信仰的守夜牧者，既能以真言拉起垂死同伴，亦能召来灵体卫士净除污秽。'
  },
  rogue: {
    id: 'rogue',
    name: '游荡者 Rogue',
    shortName: '游荡者',
    enName: 'Rogue',
    icon: ICON_KEYS.BOOT,
    hitDie: 8,
    primaryAbility: 'DEX',
    spellcastingAbility: null,
    casterType: 'none',
    savingThrows: ['DEX', 'INT'],
    defaultSkills: ['巧手', '隐匿', '欺瞒', '调查'],
    recommendedStats: { STR: 10, DEX: 16, CON: 14, INT: 13, WIS: 12, CHA: 12 },
    baseAC: 15, // 软皮暗甲 + DEX
    meleeWeapon: { name: '细身刺剑', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 1.8 },
    rangedWeapon: { name: '双弦手弩', damageDice: '1d6', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    cunningAction: true, // 疾走 / 撤离 / 隐蔽 仅消耗附赠动作
    startingActions: ['sneak_attack'],
    levelUnlocks: {
      3: ['poison_coating_passive'],
      5: ['uncanny_dodge_passive']
    },
    lore: '混迹暗巷与行会货栈的撬锁人与密探，凭《灵巧动作》穿梭阴影，一击刺穿破绽。'
  },
  warlock: {
    id: 'warlock',
    name: '邪术师 Warlock',
    shortName: '邪术师',
    enName: 'Warlock',
    icon: ICON_KEYS.SKULL,
    hitDie: 8,
    primaryAbility: 'CHA',
    spellcastingAbility: 'CHA',
    casterType: 'pact',
    savingThrows: ['WIS', 'CHA'],
    defaultSkills: ['欺瞒', '奥术'],
    recommendedStats: { STR: 8, DEX: 14, CON: 14, INT: 12, WIS: 10, CHA: 16 },
    baseAC: 14, // 镶钉皮甲 + DEX
    meleeWeapon: { name: '契约短刃', damageDice: '1d6', ability: 'DEX', damageType: 'Piercing', range: 1.8 },
    rangedWeapon: { name: '轻弩', damageDice: '1d8', ability: 'DEX', damageType: 'Piercing', range: 18.0 },
    startingActions: [
      'eldritch_blast',
      'vicious_mockery',
      'poison_spray',
      'hex',
      'hellish_rebuke',
      'burning_hands'
    ],
    levelUnlocks: {
      3: ['misty_step', 'cloud_of_daggers', 'hold_person', 'shatter'],
      5: ['fireball']
    },
    lore: '与深渊旧主或星界残响立下密约的施法者，契约法术位只需一次短休便可重燃，魔能爆可将强敌轰落深涧。'
  }
});

/**
 * Canonical 4 Backgrounds
 */
export const BACKGROUNDS = Object.freeze({
  mercenary_veteran: {
    id: 'mercenary_veteran',
    name: '雇佣老兵',
    enName: 'Mercenary Veteran',
    skills: ['运动', '威吓'],
    feature: '军牌暗语：能一眼认出正规军调防印信的真伪与佣兵团旗号。',
    startingGold: 25,
    lore: '曾在北境封锁线与灰烬战役里替贵族卖命，如今只信手里的冷铁与现结的银币。'
  },
  monastery_scribe: {
    id: 'monastery_scribe',
    name: '修道院抄写员',
    enName: 'Monastery Scribe',
    skills: ['奥术', '宗教'],
    feature: '羊皮纸辨伪：擅长从浮石刮痕与墨迹深浅中还原被篡改的旧卷。',
    startingGold: 18,
    lore: '在沉钟修道院或边地藏经阁抄录过十年税册与圣徒行传，深知字里行间藏得住死人。'
  },
  guild_smith_apprentice: {
    id: 'guild_smith_apprentice',
    name: '行会铁匠学徒',
    enName: 'Guild Smith Apprentice',
    skills: ['调查', '洞悉'],
    feature: '观火辨矿：能分辨冷铁矿渣、官铸银锭模具与退魔铭文的锻造手法。',
    startingGold: 20,
    lore: '自幼在风箱与淬火槽边长大，听得出金属内部的气孔，也看得出委托人眼神里的心虚。'
  },
  wilderness_outlander: {
    id: 'wilderness_outlander',
    name: '荒野巡林客',
    enName: 'Wilderness Outlander',
    skills: ['察觉', '隐匿'],
    feature: '峡谷踏勘：熟知碎石峡谷的暗渠、断崖落脚点与野兽迁徙反常。',
    startingGold: 15,
    lore: '常年独行于霜松岭与黑水河谷之间，比驿站官差更早闻到风里的血腥与硫磺味。'
  }
});

/**
 * Universal BG3 Tactical Actions (Available to all combatants, plus class tactical features)
 */
export const UNIVERSAL_ACTION_IDS = Object.freeze([
  'basic_melee',
  'basic_ranged',
  'act_shove',
  'act_dip',
  'act_jump',
  'act_dash',
  'act_disengage',
  'act_hide'
]);

/**
 * 24+ Authentic D&D 5e PHB Cantrips, Level 1-3 Spells, Universal Actions & Martial Maneuvers
 * Strictly ZERO system emojis; uses custom vector SVG icon keys.
 */
function enrichActionCatalogWithV19VfxAndCamera(rawCatalog = {}) {
  const enriched = {};
  for (const [key, entry] of Object.entries(rawCatalog)) {
    if (!entry || typeof entry !== 'object') continue;
    const v19Meta = resolveSpellV19VoxelVfxAndCameraProfile(entry, {
      castLevel: Number(entry.level) || 0,
      isCrit: false
    });
    enriched[key] = Object.freeze({
      ...entry,
      vfxSchoolId: v19Meta.vfxSchoolId,
      pointLightProfile: v19Meta.pointLightProfile,
      bg3CameraHint: v19Meta.bg3CameraHint
    });
  }
  return Object.freeze(enriched);
}

export const SPELLS_AND_ACTIONS = enrichActionCatalogWithV19VfxAndCamera({
  ...EXPANDED_PHB_SPELLS,
  ...V19_HIGH_CIRCLE_APEX_SPELLS_7_TO_9,
  // ==================== UNIVERSAL & MARTIAL ACTIONS ====================
  basic_melee: {
    id: 'basic_melee',
    name: '近战斩击',
    enName: 'Melee Weapon Attack',
    category: 'universal',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.SWORD,
    range: 1.8,
    targetType: 'enemy',
    concentration: false,
    description: '挥动主手近战武器攻击 1.8m 触及范围内的目标；对麻痹目标必定暴击。'
  },
  basic_ranged: {
    id: 'basic_ranged',
    name: '远程射击',
    enName: 'Ranged Weapon Attack',
    category: 'universal',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.SWORD,
    range: 18.0,
    targetType: 'enemy',
    concentration: false,
    usesElevationRule: true,
    description: '使用弓弩射击目标；受高地优势 (+2) 与低地劣势 (-2) 修正。'
  },
  act_shove: {
    id: 'act_shove',
    name: '推击',
    enName: 'Shove',
    category: 'universal',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.SHOVE,
    range: 1.8,
    targetType: 'enemy',
    knockbackMeters: 3.5,
    concentration: false,
    description: '附赠动作：发起力量（运动）对抗目标力量或敏捷；成功将其推开 3.5m。若推落 2.0m 以上断崖或石桥，每坠落 2.5m 造成 1d6 钝击坠落伤害并使其倒地。'
  },
  act_dip: {
    id: 'act_dip',
    name: '蘸取',
    enName: 'Dip Weapon',
    category: 'universal',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.DIP,
    range: 2.2,
    targetType: 'self_or_surface',
    concentration: false,
    bonusDamageDice: '1d4',
    durationTurns: 3,
    description: '附赠动作：将武器浸入身旁的火盆、火焰地表或毒液中，未来 3 回合武器攻击附加 +1d4 元素伤害。'
  },
  act_jump: {
    id: 'act_jump',
    name: '跳跃',
    enName: 'Jump',
    category: 'universal',
    level: 0,
    actionCost: 'bonus',
    moveCostMeters: 3.0,
    icon: ICON_KEYS.BOOT,
    range: 4.5,
    maxVerticalStep: 2.2,
    targetType: 'ground',
    concentration: false,
    description: '附赠动作 + 3.0m 移动力：依据力量跃过断桥裂隙或登上最高 2.2m 的高低差岩台，不触发借机攻击。'
  },
  act_dash: {
    id: 'act_dash',
    name: '疾走',
    enName: 'Dash',
    category: 'universal',
    level: 0,
    actionCost: 'action',
    rogueBonusAction: true,
    icon: ICON_KEYS.BOOT,
    range: 0,
    targetType: 'self',
    concentration: false,
    description: '使本回合剩余移动距离额外增加一倍基础移速（游荡者借灵巧动作可作为附赠动作施展）。'
  },
  act_disengage: {
    id: 'act_disengage',
    name: '撤离',
    enName: 'Disengage',
    category: 'universal',
    level: 0,
    actionCost: 'action',
    rogueBonusAction: true,
    icon: ICON_KEYS.BOOT,
    range: 0,
    targetType: 'self',
    concentration: false,
    description: '本回合移动离开敌方近战触及范围时不会触发借机攻击（游荡者可作为附赠动作施展）。'
  },
  act_hide: {
    id: 'act_hide',
    name: '隐蔽',
    enName: 'Hide',
    category: 'universal',
    level: 0,
    actionCost: 'action',
    rogueBonusAction: true,
    icon: ICON_KEYS.EYE,
    range: 0,
    targetType: 'self',
    concentration: false,
    description: '进行敏捷（隐匿）检定对抗敌方被动察觉；成功后进入隐蔽状态，下一次攻击掷骰具有优势（游荡者可作为附赠动作施展）。'
  },
  act_second_wind: {
    id: 'act_second_wind',
    name: '回气',
    enName: 'Second Wind',
    category: 'martial',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.HEAL,
    range: 0,
    targetType: 'self',
    healDice: '1d10',
    rechargeOn: 'short_rest',
    concentration: false,
    description: '战士专属附赠动作：稳住呼吸，立即恢复 1d10 + 战士等级的生命值（短休恢复）。'
  },
  act_action_surge: {
    id: 'act_action_surge',
    name: '动作如潮',
    enName: 'Action Surge',
    category: 'martial',
    level: 0,
    actionCost: 'free',
    icon: ICON_KEYS.LIGHTNING,
    range: 0,
    targetType: 'self',
    rechargeOn: 'short_rest',
    concentration: false,
    description: '战士专属爆发：突破极限，本回合立即额外获得 +1 个完整动作（每次短休限一次）。'
  },
  sneak_attack: {
    id: 'sneak_attack',
    name: '偷袭刺击',
    enName: 'Sneak Attack',
    category: 'martial',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.SKULL,
    range: 1.8,
    targetType: 'enemy',
    concentration: false,
    description: '游荡者精准刺击：具有优势或目标 1.8m 内有我方盟友牵制时，额外造成偷袭骰伤害（Lv1: +1d6, Lv3: +2d6, Lv5: +3d6）。'
  },
  cleave_strike: {
    id: 'cleave_strike',
    name: '顺势横扫',
    enName: 'Cleave',
    category: 'martial',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.SWORD,
    range: 2.0,
    aoe: { shape: 'cone', radius: 2.0, maxTargets: 3 },
    targetType: 'enemy',
    concentration: false,
    description: '挥动重刃横扫前方 2.0m 弧线内至多三名敌人，分别进行近战攻击掷骰。'
  },
  menacing_strike: {
    id: 'menacing_strike',
    name: '威慑重击',
    enName: 'Menacing Attack',
    category: 'martial',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.SWORD,
    range: 1.8,
    bonusDamageDice: '1d8',
    saveAbility: 'WIS',
    inflictsCondition: 'frightened',
    targetType: 'enemy',
    concentration: false,
    description: '重刃劈砍附加 1d8 伤害，并迫使目标进行感知豁免，失败则陷入恐慌（攻击掷骰劣势且无法靠近）。'
  },
  pinning_shot: {
    id: 'pinning_shot',
    name: '钉足射击',
    enName: 'Ensnaring Pin Shot',
    category: 'martial',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.EYE,
    range: 18.0,
    bonusDamageDice: '1d4',
    saveAbility: 'STR',
    inflictsCondition: 'pinned',
    usesElevationRule: true,
    targetType: 'enemy',
    concentration: false,
    description: '瞄准踝关节或衣摆钉入冷箭，造成远程武器 +1d4 穿刺伤害；力量豁免失败者下回合移速减半。'
  },

  // ==================== CANTRIPS (LEVEL 0 SPELLS) ====================
  fire_bolt: {
    id: 'fire_bolt',
    name: '火焰箭',
    enName: 'Fire Bolt',
    category: 'cantrip',
    school: '塑能',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.FIREBALL,
    range: 18.0,
    attackType: 'ranged_spell',
    damageDice: '1d10',
    cantripScaleLv5: '2d10',
    damageType: 'Fire',
    ignitesGrease: true,
    usesElevationRule: true,
    targetType: 'enemy',
    concentration: false,
    description: '投出一缕炽热火线，远程法术命中造成 1d10 火焰伤害，可立即引爆油腻地表。'
  },
  ray_of_frost: {
    id: 'ray_of_frost',
    name: '冷冻射线',
    enName: 'Ray of Frost',
    category: 'cantrip',
    school: '塑能',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.LIGHTNING,
    range: 18.0,
    attackType: 'ranged_spell',
    damageDice: '1d8',
    cantripScaleLv5: '2d8',
    damageType: 'Cold',
    slowMeters: 3.0,
    usesElevationRule: true,
    targetType: 'enemy',
    concentration: false,
    description: '蓝白色寒霜光束命中造成 1d8 冷冻伤害，并使目标移速降低 3.0m 直至下回合结束。'
  },
  eldritch_blast: {
    id: 'eldritch_blast',
    name: '魔能爆',
    enName: 'Eldritch Blast',
    category: 'cantrip',
    school: '塑能',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.SKULL,
    range: 18.0,
    attackType: 'ranged_spell',
    damageDice: '1d10',
    addChaBonus: true,
    damageType: 'Force',
    knockbackMeters: 2.5,
    usesElevationRule: true,
    targetType: 'enemy',
    concentration: false,
    description: '迸发裂空力场光束，命中造成 1d10 力场伤害并将目标击退 2.5m（可将石桥边缘敌人直接轰落深渊）。'
  },
  sacred_flame: {
    id: 'sacred_flame',
    name: '圣火术',
    enName: 'Sacred Flame',
    category: 'cantrip',
    school: '塑能',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.FIREBALL,
    range: 18.0,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: false,
    ignoresCoverAndElevation: true,
    damageDice: '1d8',
    cantripScaleLv5: '2d8',
    damageType: 'Radiant',
    targetType: 'enemy',
    concentration: false,
    description: '自天穹垂落净白辉焰，无视掩体与高低差；目标敏捷豁免失败则受 1d8 光耀伤害。'
  },
  vicious_mockery: {
    id: 'vicious_mockery',
    name: '恶言相加',
    enName: 'Vicious Mockery',
    category: 'cantrip',
    school: '惑控',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.SKULL,
    range: 18.0,
    attackType: 'save',
    saveAbility: 'WIS',
    halfOnSave: false,
    damageDice: '1d4',
    cantripScaleLv5: '2d4',
    damageType: 'Psychic',
    inflictsCondition: 'mocked_disadvantage',
    targetType: 'enemy',
    concentration: false,
    description: '吐出刺入心智的诅咒真言，感知豁免失败者受 1d4 心灵伤害，且下一次攻击掷骰具有劣势。'
  },
  poison_spray: {
    id: 'poison_spray',
    name: '毒气喷溅',
    enName: 'Poison Spray',
    category: 'cantrip',
    school: '咒法',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.DIP,
    range: 3.5,
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: false,
    damageDice: '1d12',
    cantripScaleLv5: '2d12',
    damageType: 'Poison',
    targetType: 'enemy',
    concentration: false,
    description: '向近处喷出刺鼻苦杏毒雾，体质豁免失败则承受 1d12 毒素伤害。'
  },

  // ==================== LEVEL 1 SPELLS ====================
  magic_missile: {
    id: 'magic_missile',
    name: '魔法飞弹',
    enName: 'Magic Missile',
    category: 'spell',
    school: '塑能',
    level: 1,
    actionCost: 'action',
    icon: ICON_KEYS.SCROLL,
    range: 18.0,
    attackType: 'auto_hit',
    dartCount: 3,
    dartDice: '1d4+1',
    upcastable: true,
    upcastBonusDartsPerLevel: 1,
    damageType: 'Force',
    targetType: 'enemy',
    concentration: false,
    description: '凝聚 3 枚必中奥术飞弹，每枚造成 1d4+1 力场伤害（升环施法每高一环额外 +1 枚飞弹；仅《护盾术》可拦截）。'
  },
  burning_hands: {
    id: 'burning_hands',
    name: '燃烧之手',
    enName: 'Burning Hands',
    category: 'spell',
    school: '塑能',
    level: 1,
    actionCost: 'action',
    icon: ICON_KEYS.FIREBALL,
    range: 4.5,
    aoe: { shape: 'cone', radius: 4.5 },
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '3d6',
    upcastable: true,
    upcastDiePerLevel: '1d6',
    damageType: 'Fire',
    ignitesGrease: true,
    targetType: 'area_enemy',
    concentration: false,
    description: '双拇指相抵喷出 4.5m 扇形火幕，造成 3d6 火焰伤害（敏捷豁免减半），并引燃区域内油腻地表。'
  },
  thunderwave: {
    id: 'thunderwave',
    name: '雷鸣波',
    enName: 'Thunderwave',
    category: 'spell',
    school: '塑能',
    level: 1,
    actionCost: 'action',
    icon: ICON_KEYS.LIGHTNING,
    range: 4.5,
    aoe: { shape: 'cube', radius: 4.5 },
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    damageDice: '2d8',
    upcastable: true,
    upcastDiePerLevel: '1d8',
    damageType: 'Thunder',
    knockbackMeters: 4.0,
    targetType: 'area_enemy',
    concentration: false,
    description: '震荡气压横扫 4.5m 方域，造成 2d8 雷鸣伤害；体质豁免失败者被猛烈震退 4.0m，若坠下高桥断崖将承受坠落重创与倒地。'
  },
  guiding_bolt: {
    id: 'guiding_bolt',
    name: '导引箭',
    enName: 'Guiding Bolt',
    category: 'spell',
    school: '塑能',
    level: 1,
    actionCost: 'action',
    icon: ICON_KEYS.HEAL,
    range: 18.0,
    attackType: 'ranged_spell',
    damageDice: '4d6',
    upcastable: true,
    upcastDiePerLevel: '1d6',
    damageType: 'Radiant',
    inflictsCondition: 'guided_advantage',
    usesElevationRule: true,
    targetType: 'enemy',
    concentration: false,
    description: '射出铭刻圣徽的辉光长枪，命中造成 4d6 光耀伤害，微光缠绕目标使下一次对其发起的攻击具有优势。'
  },
  healing_word: {
    id: 'healing_word',
    name: '治愈真言',
    enName: 'Healing Word',
    category: 'spell',
    school: '塑能',
    level: 1,
    actionCost: 'bonus',
    icon: ICON_KEYS.HEAL,
    range: 18.0,
    attackType: 'heal',
    healDice: '1d4',
    addSpellMod: true,
    upcastable: true,
    upcastDiePerLevel: '1d4',
    targetType: 'ally',
    concentration: false,
    description: '附赠动作：远距诵出苏生音节，令 18m 内盟友恢复 1d4 + 施法修正生命值，可直接唤醒倒地濒死同伴。'
  },
  cure_wounds: {
    id: 'cure_wounds',
    name: '疗伤术',
    enName: 'Cure Wounds',
    category: 'spell',
    school: '塑能',
    level: 1,
    actionCost: 'action',
    icon: ICON_KEYS.HEAL,
    range: 1.8,
    attackType: 'heal',
    healDice: '1d8',
    addSpellMod: true,
    upcastable: true,
    upcastDiePerLevel: '1d8',
    targetType: 'ally',
    concentration: false,
    description: '掌心覆上创口注入温热圣光，恢复 1d8 + 施法修正生命值（升环每环 +1d8）。'
  },
  grease: {
    id: 'grease',
    name: '油腻术',
    enName: 'Grease',
    category: 'spell',
    school: '咒法',
    level: 1,
    actionCost: 'action',
    icon: ICON_KEYS.DIP,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 3.5 },
    attackType: 'save',
    saveAbility: 'DEX',
    surfaceEffect: 'grease',
    inflictsCondition: 'prone',
    targetType: 'ground',
    concentration: false,
    description: '在地面铺开半径 3.5m 的粘稠黑油（困难地形 2x 移速消耗）；区域内生物敏捷豁免失败即倒地，遇火立即轰燃爆炸。'
  },
  sleep: {
    id: 'sleep',
    name: '睡眠术',
    enName: 'Sleep',
    category: 'spell',
    school: '惑控',
    level: 1,
    actionCost: 'action',
    icon: ICON_KEYS.EYE,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 4.0 },
    attackType: 'hp_pool',
    poolDice: '5d8',
    upcastable: true,
    upcastDiePerLevel: '2d8',
    inflictsCondition: 'asleep',
    targetType: 'area_enemy',
    concentration: false,
    description: '掷出 5d8 生命值池（无需豁免），按当前生命值从低到高令区域内敌军沉入魔法昏睡，直至受击惊醒。'
  },
  hex: {
    id: 'hex',
    name: '脆弱诅咒',
    enName: 'Hex',
    category: 'spell',
    school: '惑控',
    level: 1,
    actionCost: 'bonus',
    icon: ICON_KEYS.SKULL,
    range: 18.0,
    attackType: 'debuff',
    bonusHitDamageDice: '1d6',
    damageType: 'Necrotic',
    inflictsCondition: 'hexed',
    targetType: 'enemy',
    concentration: true,
    description: '【附赠动作，需专注】以暗影咒印标记猎物，你每次命中该目标额外造成 +1d6 黯蚀伤害，并削弱其属性检定。'
  },
  hunters_mark: {
    id: 'hunters_mark',
    name: '猎人印记',
    enName: "Hunter's Mark",
    category: 'spell',
    school: '预言',
    level: 1,
    actionCost: 'bonus',
    icon: ICON_KEYS.EYE,
    range: 18.0,
    attackType: 'debuff',
    bonusHitDamageDice: '1d6',
    damageType: 'Piercing',
    inflictsCondition: 'hunters_marked',
    targetType: 'enemy',
    concentration: true,
    description: '【附赠动作，需专注】锁定猎物破绽，你的武器每次命中该目标均额外造成 +1d6 武器伤害。'
  },
  shield_reaction: {
    id: 'shield_reaction',
    name: '护盾术',
    enName: 'Shield',
    category: 'spell',
    school: '防护',
    level: 1,
    actionCost: 'reaction',
    icon: ICON_KEYS.SHIELD,
    range: 0,
    acBonus: 5,
    blocksMagicMissile: true,
    targetType: 'self',
    concentration: false,
    description: '反应：被攻击命中或成为魔法飞弹目标时瞬间张开无形力场障壁，获得 +5 AC 直至下回合开始，并完全抵消魔法飞弹。'
  },
  hellish_rebuke: {
    id: 'hellish_rebuke',
    name: '炼狱叱喝',
    enName: 'Hellish Rebuke',
    category: 'spell',
    school: '塑能',
    level: 1,
    actionCost: 'reaction',
    icon: ICON_KEYS.FIREBALL,
    range: 18.0,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '2d10',
    upcastable: true,
    upcastDiePerLevel: '1d10',
    damageType: 'Fire',
    targetType: 'attacker',
    concentration: false,
    description: '反应：受伤瞬间指向攻击者迸发硫磺狱火，造成 2d10 火焰伤害（敏捷豁免减半）。'
  },

  // ==================== LEVEL 2 & LEVEL 3 SPELLS ====================
  misty_step: {
    id: 'misty_step',
    name: '迷踪步',
    enName: 'Misty Step',
    category: 'spell',
    school: '咒法',
    level: 2,
    actionCost: 'bonus',
    icon: ICON_KEYS.MISTY,
    range: 12.0,
    attackType: 'teleport',
    targetType: 'ground',
    concentration: false,
    description: '附赠动作：周身化作银灰薄雾，无视高低差与借机攻击瞬间传送至 12.0m 内视线可及的高桥或断崖制高点。'
  },
  scorching_ray: {
    id: 'scorching_ray',
    name: '灼热射线',
    enName: 'Scorching Ray',
    category: 'spell',
    school: '塑能',
    level: 2,
    actionCost: 'action',
    icon: ICON_KEYS.FIREBALL,
    range: 18.0,
    attackType: 'multi_ray',
    rayCount: 3,
    rayDice: '2d6',
    upcastable: true,
    upcastBonusRaysPerLevel: 1,
    damageType: 'Fire',
    ignitesGrease: true,
    usesElevationRule: true,
    targetType: 'enemy',
    concentration: false,
    description: '连续射出 3 道炽白火束，每道独立进行远程法术攻击并造成 2d6 火焰伤害（升环每环 +1 道）。'
  },
  hold_person: {
    id: 'hold_person',
    name: '人类定身术',
    enName: 'Hold Person',
    category: 'spell',
    school: '惑控',
    level: 2,
    actionCost: 'action',
    icon: ICON_KEYS.EYE,
    range: 18.0,
    attackType: 'save',
    saveAbility: 'WIS',
    inflictsCondition: 'paralyzed',
    targetType: 'enemy',
    concentration: true,
    description: '专注：锁死类人敌军的筋肉骨骼；感知豁免失败则陷入麻痹——无法行动，且 1.8m 内近战命中必定暴击。'
  },
  shatter: {
    id: 'shatter',
    name: '粉碎音波',
    enName: 'Shatter',
    category: 'spell',
    school: '塑能',
    level: 2,
    actionCost: 'action',
    icon: ICON_KEYS.LIGHTNING,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 3.0 },
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    damageDice: '3d8',
    upcastable: true,
    upcastDiePerLevel: '1d8',
    damageType: 'Thunder',
    targetType: 'area_enemy',
    concentration: false,
    description: '刺耳高频震鸣在半径 3.0m 空间炸裂，造成 3d8 雷鸣伤害（体质豁免减半；石质与金属构装体豁免劣势）。'
  },
  cloud_of_daggers: {
    id: 'cloud_of_daggers',
    name: '匕首之云',
    enName: 'Cloud of Daggers',
    category: 'spell',
    school: '咒法',
    level: 2,
    actionCost: 'action',
    icon: ICON_KEYS.SWORD,
    range: 18.0,
    aoe: { shape: 'cube', radius: 2.0 },
    attackType: 'hazard',
    damageDice: '4d4',
    upcastable: true,
    upcastDiePerLevel: '2d4',
    damageType: 'Slashing',
    surfaceEffect: 'daggers',
    targetType: 'ground',
    concentration: true,
    description: '专注：在隘口召来半径 2.0m 狂旋飞刃风暴，无需命中或豁免，施放时与回合开始处其中的生物必受 4d4 挥砍伤害。'
  },
  fireball: {
    id: 'fireball',
    name: '火球术',
    enName: 'Fireball',
    category: 'spell',
    school: '塑能',
    level: 3,
    actionCost: 'action',
    icon: ICON_KEYS.FIREBALL,
    range: 24.0,
    aoe: { shape: 'sphere', radius: 4.5 },
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '8d6',
    upcastable: true,
    upcastDiePerLevel: '1d6',
    damageType: 'Fire',
    ignitesGrease: true,
    targetType: 'ground',
    concentration: false,
    description: '炽亮火珠飞抵目标点轰然爆开半径 4.5m 烈焰风暴，造成 8d6 火焰伤害（敏捷豁免减半）并引燃一切油腻地表。'
  },
  lightning_bolt: {
    id: 'lightning_bolt',
    name: '闪电束',
    enName: 'Lightning Bolt',
    category: 'spell',
    school: '塑能',
    level: 3,
    actionCost: 'action',
    icon: ICON_KEYS.LIGHTNING,
    range: 24.0,
    aoe: { shape: 'line', length: 24.0, width: 1.5 },
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '8d6',
    upcastable: true,
    upcastDiePerLevel: '1d6',
    damageType: 'Lightning',
    electrifiesWater: true,
    targetType: 'area_enemy',
    concentration: false,
    description: '贯通 24m 直线轰出刺目雷霆，路径上敌人承受 8d6 闪电伤害（敏捷豁免减半），并使途经水域带电。'
  },
  spirit_guardians: {
    id: 'spirit_guardians',
    name: '灵体卫士',
    enName: 'Spirit Guardians',
    category: 'spell',
    school: '咒法',
    level: 3,
    actionCost: 'action',
    icon: ICON_KEYS.CHALICE,
    range: 4.5,
    aoe: { shape: 'aura', radius: 4.5 },
    attackType: 'aura',
    saveAbility: 'WIS',
    halfOnSave: true,
    damageDice: '3d8',
    upcastable: true,
    upcastDiePerLevel: '1d8',
    damageType: 'Radiant',
    targetType: 'self',
    concentration: true,
    description: '专注：沉钟圣灵环绕周身 4.5m 飞旋，踏入或在其中开始回合的敌人移速减半并受 3d8 光耀伤害（感知豁免减半）。'
  },

  // ==================== LEVEL 4 ~ LEVEL 6 SPELLS (V10 Lv.7-12 UNLOCKS) ====================
  ice_storm: {
    id: 'ice_storm',
    name: '冰风暴',
    enName: 'Ice Storm',
    category: 'spell',
    school: '塑能',
    level: 4,
    actionCost: 'action',
    icon: ICON_KEYS.LIGHTNING,
    range: 24.0,
    aoe: { shape: 'sphere', radius: 6.0 },
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '6d8',
    upcastable: true,
    upcastDiePerLevel: '1d8',
    damageType: 'Cold',
    targetType: 'ground',
    concentration: false,
    description: '召来巨型冰雹轰击半径 6.0m 区域，造成 6d8 冷冻与钝击复合寒潮伤害（敏捷豁免减半）并制造冰面困难地形。'
  },
  wall_of_fire: {
    id: 'wall_of_fire',
    name: '火墙术',
    enName: 'Wall of Fire',
    category: 'spell',
    school: '塑能',
    level: 4,
    actionCost: 'action',
    icon: ICON_KEYS.FIREBALL,
    range: 24.0,
    aoe: { shape: 'sphere', radius: 4.5 },
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '5d8',
    upcastable: true,
    upcastDiePerLevel: '1d8',
    damageType: 'Fire',
    ignitesGrease: true,
    targetType: 'ground',
    concentration: true,
    description: '专注：掀起咆哮烈焰火幕，对区域内敌人造成 5d8 火焰伤害（敏捷豁免减半）并铺设持续灼烧火海。'
  },
  cone_of_cold: {
    id: 'cone_of_cold',
    name: '寒冰锥',
    enName: 'Cone of Cold',
    category: 'spell',
    school: '塑能',
    level: 5,
    actionCost: 'action',
    icon: ICON_KEYS.LIGHTNING,
    range: 18.0,
    aoe: { shape: 'cone', radius: 9.0 },
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    damageDice: '8d8',
    upcastable: true,
    upcastDiePerLevel: '1d8',
    damageType: 'Cold',
    targetType: 'area_enemy',
    concentration: false,
    description: '自指尖喷涌 9.0m 极寒暴风雪扇面，造成 8d8 冷冻伤害（体质豁免减半）。'
  },
  flame_strike: {
    id: 'flame_strike',
    name: '焰击术',
    enName: 'Flame Strike',
    category: 'spell',
    school: '塑能',
    level: 5,
    actionCost: 'action',
    icon: ICON_KEYS.FIREBALL,
    range: 18.0,
    aoe: { shape: 'sphere', radius: 3.5 },
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '8d6',
    upcastable: true,
    upcastDiePerLevel: '1d6',
    damageType: 'Radiant',
    ignitesGrease: true,
    targetType: 'ground',
    concentration: false,
    description: '天穹轰然垂落圣火光柱，对半径 3.5m 内敌群降下 8d6 神圣光耀烈焰伤害（敏捷豁免减半）。'
  },
  chain_lightning: {
    id: 'chain_lightning',
    name: '连锁闪电',
    enName: 'Chain Lightning',
    category: 'spell',
    school: '塑能',
    level: 6,
    actionCost: 'action',
    icon: ICON_KEYS.LIGHTNING,
    range: 24.0,
    aoe: { shape: 'sphere', radius: 9.0 },
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '10d8',
    upcastable: false,
    damageType: 'Lightning',
    electrifiesWater: true,
    targetType: 'area_enemy',
    concentration: false,
    description: '6环奥术极诣：轰出跃迁电弧连续贯穿区域内敌群，造成 10d8 毁灭性闪电伤害（敏捷豁免减半）。'
  },
  sunbeam: {
    id: 'sunbeam',
    name: '阳炎射线',
    enName: 'Sunbeam',
    category: 'spell',
    school: '塑能',
    level: 6,
    actionCost: 'action',
    icon: ICON_KEYS.CHALICE,
    range: 18.0,
    aoe: { shape: 'line', length: 18.0, width: 2.0 },
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    damageDice: '6d8',
    upcastable: false,
    damageType: 'Radiant',
    targetType: 'area_enemy',
    concentration: true,
    description: '6环辉光极诣：迸射耀眼正午烈阳射线，对直线敌群造成 6d8 光耀重创（体质豁免减半，亡灵弱点克制）。'
  },

  // ==================== MOUNT & PACK-BEAST TACTICAL ACTIONS ====================
  act_warhorse_cavalry_charge: {
    id: 'act_warhorse_cavalry_charge',
    name: '铁骑破阵冲锋',
    enName: 'Warhorse Cavalry Charge',
    category: 'mount_tactical',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.SHOVE,
    range: 9.5,
    isDashArt: true,
    autoApproach: true,
    bonusDamageDice: '2d8',
    knockbackMeters: 4.0,
    basePoiseDamage: 28,
    saveAbility: 'STR',
    vfxKey: 'mount_warhorse_charge_shockwave',
    targetType: 'enemy',
    concentration: false,
    description: '骑乘战马或骏马发起破阵冲锋：直抵目标外轮廓切线停步，首击附加 +2d8 冲量伤害、28 点高额削韧与 4.0m 强力击退（力量豁免失败则倒地），随后自动安全下马或转入骑战姿态。'
  },
  act_mounted_road_breakout: {
    id: 'act_mounted_road_breakout',
    name: '策马突围',
    enName: 'Mounted Road Breakout',
    category: 'mount_tactical',
    level: 0,
    actionCost: 'free',
    icon: ICON_KEYS.BOOT,
    range: 0,
    vfxKey: 'mount_road_breakout_dust',
    targetType: 'self',
    concentration: false,
    description: '在官道或车路遭遇伏击且队伍拥有战马或行旅骏马时，一键策马扬尘全员免借机攻击无损脱离伏击战圈。'
  },
  act_pack_donkey_pannier_supply: {
    id: 'act_pack_donkey_pannier_supply',
    name: '驮驴随军百宝囊',
    enName: 'Pack-Donkey Pannier Supply',
    category: 'mount_tactical',
    level: 0,
    actionCost: 'free',
    icon: ICON_KEYS.HEAL,
    range: 24.0,
    usesPerCombat: 1,
    vfxKey: 'mount_pack_donkey_supply',
    targetType: 'ally',
    concentration: false,
    description: '自由动作（不消耗主动作与附赠动作，每战限 1 次）：从战圈安全外缘的随行驮驴或商队驮骡货篓中取用应急行军绷带、解毒药剂或热汤补给。'
  },
  act_aerial_raptor_wingblast: {
    id: 'act_aerial_raptor_wingblast',
    name: '天穹猛禽震翼',
    enName: 'Sky-Raptor Diving Wingblast',
    category: 'mount_tactical',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.LIGHTNING,
    range: 14.0,
    aoe: { shape: 'circle', radius: 5.5 },
    attackType: 'save',
    saveAbility: 'STR',
    halfOnSave: true,
    damageDice: '2d8',
    damageType: 'Thunder',
    knockbackMeters: 2.5,
    basePoiseDamage: 32,
    vfxKey: 'mount_griffon_sky_wingblast',
    targetType: 'area_enemy',
    concentration: false,
    description: '皇家白羽狮鹫或霜翼飞龙高空俯冲切入战场，掀起半径 5.5m 猛禽飓风震翼，造成 2d8 冲击伤害与 32 点巨额范围失衡削韧。'
  },

  // ==================== 5 HOSTILE FACTIONS DARK-DOMAIN TACTICS ====================
  hostile_cinder_obsidian_fissure: {
    id: 'hostile_cinder_obsidian_fissure',
    name: '黑曜余烬地裂咒',
    enName: 'Obsidian Cinder Fissure',
    category: 'hostile_dark_tactic',
    factionKey: 'cinder_crown_cabal',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.FIREBALL,
    range: 16.0,
    aoe: { shape: 'circle', radius: 3.8 },
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '3d8',
    damageType: 'Fire',
    ignitesGrease: true,
    inflictsCondition: 'cinder_scorched',
    basePoiseDamage: 22,
    vfxKey: 'cinder_obsidian_fissure',
    targetType: 'area_enemy',
    concentration: false,
    description: '烬冠深渊教团秘咒：撕裂大地喷涌暗红熔岩黑曜地刺与黑灰余烬，造成 3d8 火焰穿刺伤害（敏捷豁免减半）并留下余烬熔裂带。'
  },
  hostile_redfang_bloodlust_wardrum: {
    id: 'hostile_redfang_bloodlust_wardrum',
    name: '嗜血战鼓咆哮',
    enName: 'Bloodlust Wardrum Roar',
    category: 'hostile_dark_tactic',
    factionKey: 'red_fang_orc_legion',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.SKULL,
    range: 0,
    aoe: { shape: 'ring', radius: 6.5 },
    damageDice: '1d8',
    damageType: 'Thunder',
    saveAbility: 'CON',
    basePoiseDamage: 14,
    vfxKey: 'redfang_bloodlust_wardrum',
    targetType: 'self',
    concentration: false,
    description: '赤牙兽人军团战吼：擂响震地血色气浪环，令周围 6.5m 内兽人与座狼获得嗜血突进（移速 +3.5m、命中与伤害提升并获临时生命），同时震慑近身敌军。'
  },
  hostile_sunken_bell_soul_deathfog: {
    id: 'hostile_sunken_bell_soul_deathfog',
    name: '冥钟摄魂死雾',
    enName: 'Nether-Bell Soul-Reaping Deathfog',
    category: 'hostile_dark_tactic',
    factionKey: 'sunken_bell_undead_scourge',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.MISTY,
    range: 15.0,
    aoe: { shape: 'circle', radius: 4.5 },
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    damageDice: '2d8',
    secondaryDamageDice: '1d6',
    damageType: 'Necrotic',
    secondaryDamageType: 'Cold',
    inflictsCondition: 'blighted_soul_chill',
    basePoiseDamage: 18,
    vfxKey: 'sunken_bell_soul_deathfog',
    targetType: 'area_enemy',
    concentration: false,
    description: '沉钟亡灵天灾死雾：敲响丧钟唤出贴地翻涌的惨绿幽魂雾环，造成 2d8 黯蚀与 1d6 冷冻伤害（体质豁免减半），令受创者陷入寒冷摄魂迟滞并残留死雾地表。'
  },
  hostile_frostbone_glacial_shatter: {
    id: 'hostile_frostbone_glacial_shatter',
    name: '极北冰骸碎地击',
    enName: 'Subzero Frostbone Earth-Shatter',
    category: 'hostile_dark_tactic',
    factionKey: 'frostbone_troll_clan',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.SHOVE,
    range: 5.5,
    aoe: { shape: 'cone', radius: 5.5 },
    attackType: 'save',
    saveAbility: 'CON',
    halfOnSave: true,
    damageDice: '3d8',
    damageType: 'Cold',
    slowMeters: 3.0,
    inflictsCondition: 'frostbone_brittle',
    basePoiseDamage: 26,
    vfxKey: 'frostbone_glacial_shatter',
    targetType: 'area_enemy',
    concentration: false,
    description: '霜骸巨魔氏族重击：猛砸冻土隆起 5.5m 扇形寒冰尖刺，造成 3d8 冷冻伤害、26 点削韧与霜冻减速（移速 -3.0m、护甲脆化），并冻结地面。'
  },
  hostile_blackwake_buckshot_grapple: {
    id: 'hostile_blackwake_buckshot_grapple',
    name: '黑火药霰弹烟幕与钩索',
    enName: 'Blackpowder Buckshot & Grappling Hook',
    category: 'hostile_dark_tactic',
    factionKey: 'blackwake_syndicate',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.DIP,
    range: 10.5,
    attackType: 'save',
    saveAbility: 'STR',
    halfOnSave: true,
    damageDice: '2d6+2',
    damageType: 'Piercing',
    pullMeters: 4.5,
    inflictsCondition: 'blinded_blackpowder',
    basePoiseDamage: 18,
    vfxKey: 'blackwake_buckshot_grapple',
    targetType: 'enemy',
    concentration: false,
    description: '黑帆海盗暗影团奇袭：轰出黑火药霰弹并炸开呛人硝烟幕，同时射出精铁登船钩索将力量豁免失败的目标强行拉拽至身前切线交战位！'
  },

  // ==================== V19 COMBAT ALCHEMY, BLADE OILS & BARDIC WAR-SONGS ====================
  act_drink_alchemy_potion: {
    id: 'act_drink_alchemy_potion',
    name: '饮用炼金药剂',
    enName: 'Drink Self-Brewed Alchemy Potion',
    category: 'combat_consumable',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.CHALICE,
    range: 1.8,
    targetType: 'self',
    attackType: 'heal',
    healDice: '2d4+2',
    vfxSchoolId: 'nature_sylvan',
    concentration: false,
    description: '附赠动作：拔塞饮下自熬炼金药剂（止血草药汤、抗寒暖身煎剂、薄荷醒神嗅盐、解毒清瘴饮或烧伤清凉膏），同源灵药增益按覆盖不叠加规则生效。'
  },
  act_apply_tactical_blade_oil: {
    id: 'act_apply_tactical_blade_oil',
    name: '涂抹战术剑油',
    enName: 'Coat Weapon with Tactical Blade Oil',
    category: 'combat_consumable',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.DIP,
    range: 0,
    targetType: 'self',
    vfxSchoolId: 'radiant_holy',
    concentration: false,
    description: '附赠动作：在兵刃或弓弦涂抹战术剑油（驱魔银粉剑油赋予镀银破邪 +1d4、蟾酥麻痹刃膏附加 +1d4 毒素与迟缓豁免、防锈磨刃油 +1 武器伤害），同源剑油覆盖不叠加。'
  },
  act_throw_pine_resin_fire_flask: {
    id: 'act_throw_pine_resin_fire_flask',
    name: '投掷松脂燃烧瓶',
    enName: 'Throw Pine-Resin Fire Flask',
    category: 'combat_consumable',
    level: 0,
    actionCost: 'action',
    icon: ICON_KEYS.FIREBALL,
    range: 12.0,
    aoe: { shape: 'sphere', radius: 2.5 },
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    damageDice: '2d6',
    damageType: 'Fire',
    surfaceType: 'fire',
    ignitesGrease: true,
    vfxSchoolId: 'fire_cinder',
    targetType: 'ground',
    concentration: false,
    description: '标准动作：投出陶罐松脂燃烧瓶，对半径 2.5m 敌军造成 2d6 火焰伤害（敏捷 DC 12 减半，上限 12 点）并引燃黑油蛛网，自动避开酒馆猫与小羊羔等友好小动物。'
  },
  act_throw_smoke_escape_pellet: {
    id: 'act_throw_smoke_escape_pellet',
    name: '掷地烟雾脱身丸',
    enName: 'Throw Smoke Escape Pellet',
    category: 'combat_consumable',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.MISTY,
    range: 9.0,
    aoe: { shape: 'sphere', radius: 4.5 },
    surfaceType: 'smoke_screen',
    vfxSchoolId: 'shadow_necrotic',
    targetType: 'ground',
    concentration: false,
    description: '附赠动作：摔碎炼金烟雾丸在半径 4.5m 炸开浓密掩护烟幕（持续 2 回合），遮蔽远程视线并令友军脱离近战时不触发借机攻击。'
  },
  act_bard_brass_horn_rally: {
    id: 'act_bard_brass_horn_rally',
    name: '吹响黄铜猎号战歌',
    enName: 'Brass Hunting Horn Morale Rally',
    category: 'martial',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.SHIELD,
    range: 0,
    aoe: { shape: 'sphere', radius: 9.0 },
    vfxSchoolId: 'radiant_holy',
    targetType: 'self',
    concentration: false,
    description: '吟游诗人与领队战歌（黄铜猎号）：吹响嘹亮黄铜猎号鼓舞 9.0m 内友军，赋予有界士气命中与伤害激励及临时护盾（同源战歌覆盖不叠加）。'
  },
  act_bard_lute_valor_ballad: {
    id: 'act_bard_lute_valor_ballad',
    name: '弹奏鲁特琴英勇叙事曲',
    enName: 'Oak Lute Ballad of Valor',
    category: 'martial',
    level: 0,
    actionCost: 'bonus',
    icon: ICON_KEYS.SCROLL,
    range: 0,
    aoe: { shape: 'sphere', radius: 9.0 },
    vfxSchoolId: 'arcane_astral',
    targetType: 'self',
    concentration: false,
    description: '吟游诗人战地弹唱（橡木鲁特琴）：拨动橡木鲁特琴弦鼓舞 9.0m 内全队士气，提升豁免检定与攻击精准度（遵循有界精度法则，同源战歌覆盖不叠加）。'
  }
});

/**
 * Scroll Registry for Loot & Exploration Unlocks
 */
export const SPELL_SCROLLS = Object.freeze({
  ...EXPANDED_SPELL_SCROLLS,
  scroll_finger_of_death: { id: 'scroll_finger_of_death', name: '法术卷轴：死亡一指', spellId: 'finger_of_death', spellLevel: 7, icon: ICON_KEYS.SCROLL, rarity: 'legendary', goldValue: 1800 },
  scroll_fire_storm: { id: 'scroll_fire_storm', name: '法术卷轴：火焰风暴', spellId: 'fire_storm', spellLevel: 7, icon: ICON_KEYS.SCROLL, rarity: 'legendary', goldValue: 1850 },
  scroll_sunburst: { id: 'scroll_sunburst', name: '法术卷轴：阳炎爆', spellId: 'sunburst', spellLevel: 8, icon: ICON_KEYS.SCROLL, rarity: 'legendary', goldValue: 2400 },
  scroll_glacial_cataclysm: { id: 'scroll_glacial_cataclysm', name: '法术卷轴：极寒冰河崩裂', spellId: 'glacial_cataclysm', spellLevel: 8, icon: ICON_KEYS.SCROLL, rarity: 'legendary', goldValue: 2450 },
  scroll_meteor_swarm: { id: 'scroll_meteor_swarm', name: '法术卷轴：流星爆', spellId: 'meteor_swarm', spellLevel: 9, icon: ICON_KEYS.SCROLL, rarity: 'legendary', goldValue: 3600 },
  scroll_mass_heal: { id: 'scroll_mass_heal', name: '法术卷轴：群体医疗术', spellId: 'mass_heal', spellLevel: 9, icon: ICON_KEYS.SCROLL, rarity: 'legendary', goldValue: 3500 },
  scroll_misty_step: { id: 'scroll_misty_step', name: '法术卷轴：迷踪步', spellId: 'misty_step', icon: ICON_KEYS.SCROLL, rarity: 'uncommon' },
  scroll_hold_person: { id: 'scroll_hold_person', name: '法术卷轴：人类定身术', spellId: 'hold_person', icon: ICON_KEYS.SCROLL, rarity: 'uncommon' },
  scroll_fireball: { id: 'scroll_fireball', name: '法术卷轴：火球术', spellId: 'fireball', icon: ICON_KEYS.SCROLL, rarity: 'rare' },
  scroll_lightning_bolt: { id: 'scroll_lightning_bolt', name: '法术卷轴：闪电束', spellId: 'lightning_bolt', icon: ICON_KEYS.SCROLL, rarity: 'rare' },
  scroll_spirit_guardians: { id: 'scroll_spirit_guardians', name: '法术卷轴：灵体卫士', spellId: 'spirit_guardians', icon: ICON_KEYS.SCROLL, rarity: 'rare' }
});

/**
 * Seedable / Standard Tabletop Dice Roller
 */
export class DiceRoller {
  constructor(seed = null) {
    this._seed = seed !== null && seed !== undefined ? this._hashSeed(seed) : null;
  }

  _hashSeed(seed) {
    const str = String(seed);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  nextFloat() {
    if (this._seed === null) return Math.random();
    let t = (this._seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  die(sides) {
    return Math.floor(this.nextFloat() * sides) + 1;
  }

  rollD20({ modifier = 0, advantage = false, disadvantage = false } = {}) {
    const r1 = this.die(20);
    const r2 = this.die(20);
    let natural = r1;
    let state = 'normal';
    if (advantage && !disadvantage) {
      natural = Math.max(r1, r2);
      state = 'advantage';
    } else if (disadvantage && !advantage) {
      natural = Math.min(r1, r2);
      state = 'disadvantage';
    }
    return {
      natural,
      rolls: state === 'normal' ? [r1] : [r1, r2],
      modifier,
      total: natural + modifier,
      advantageState: state,
      isCrit: natural === 20,
      isFumble: natural === 1
    };
  }

  rollFormula(formula = '1d6', { isCrit = false, extraFlat = 0 } = {}) {
    const clean = String(formula).replace(/\s+/g, '');
    const match = clean.match(/^(\d+)d(\d+)([+-]\d+)?$/i);
    if (!match) {
      const flatVal = Number(clean) || 0;
      return { formula, rolls: [], flat: flatVal + extraFlat, total: Math.max(0, flatVal + extraFlat) };
    }
    const baseCount = Number(match[1]);
    const sides = Number(match[2]);
    const flat = (match[3] ? Number(match[3]) : 0) + extraFlat;
    const count = isCrit ? baseCount * 2 : baseCount;
    const rolls = [];
    let sum = 0;
    for (let i = 0; i < count; i += 1) {
      const val = this.die(sides);
      rolls.push(val);
      sum += val;
    }
    return {
      formula,
      sides,
      count,
      rolls,
      flat,
      isCrit,
      total: Math.max(0, sum + flat)
    };
  }
}

/**
 * Compute max spell slots structure for a given class & level
 */
export function buildSpellSlotsForClass(classId, level = 1) {
  return buildSpellSlotsForClassV10(classId, level);
}

/**
 * Character Creation Factory (Player, Companion, or NPC Combatant)
 */
export function createCharacter({
  id = 'pc_protagonist',
  name = '灰途旅人',
  faction = 'party',
  isPlayer = false,
  isCompanion = false,
  raceId = 'human',
  classId = 'fighter',
  backgroundId = 'mercenary_veteran',
  level = 1,
  baseAbilities = null,
  extraSpells = [],
  position = { x: 0, y: 0, z: 0 },
  portraitIcon = null,
  bio = ''
} = {}) {
  const race = RACES[raceId] || RACES.human;
  const cls = CLASSES[classId] || CLASSES.fighter;
  const bg = BACKGROUNDS[backgroundId] || BACKGROUNDS.mercenary_veteran;
  const lv = Math.max(1, Number(level) || 1);

  const rawStats = baseAbilities || cls.recommendedStats;
  const abilities = {};
  for (const ab of ABILITIES) {
    abilities[ab] = (Number(rawStats[ab]) || 10) + (race.abilityBonuses[ab] || 0);
  }

  const conMod = getAbilityMod(abilities.CON);
  const dexMod = getAbilityMod(abilities.DEX);
  const maxHp = Math.max(
    1,
    cls.hitDie + conMod + (lv - 1) * (Math.floor(cls.hitDie / 2) + 1 + conMod)
  );

  const skillSet = new Set([
    ...(cls.defaultSkills || []),
    ...(bg.skills || []),
    ...(race.bonusSkills || [])
  ]);

  const actionSet = new Set([
    ...UNIVERSAL_ACTION_IDS,
    'act_drink_alchemy_potion',
    'act_apply_tactical_blade_oil',
    'act_throw_pine_resin_fire_flask',
    'act_throw_smoke_escape_pellet',
    ...(cls.id === 'bard' ? ['act_bard_brass_horn_rally', 'act_bard_lute_valor_ballad'] : []),
    ...(cls.startingActions || []),
    ...(race.innateSpells || []),
    ...extraSpells
  ]);

  for (const [unlockLv, unlockedList] of Object.entries(cls.levelUnlocks || {})) {
    if (lv >= Number(unlockLv)) {
      for (const actId of unlockedList) {
        if (SPELLS_AND_ACTIONS[actId]) actionSet.add(actId);
      }
    }
  }

  const spellSlotState = buildSpellSlotsForClass(cls.id, lv);
  const ac = cls.id === 'wizard' || cls.id === 'warlock' || cls.id === 'rogue'
    ? 12 + dexMod + (cls.id === 'wizard' ? 1 : 0)
    : cls.baseAC;

  const unitObj = {
    id,
    name,
    faction,
    isPlayer,
    isCompanion,
    raceId: race.id,
    raceName: race.name,
    classId: cls.id,
    className: cls.name,
    classShortName: cls.shortName,
    backgroundId: bg.id,
    backgroundName: bg.name,
    icon: portraitIcon || cls.icon,
    bio: bio || `${race.name}${cls.shortName}（${bg.name}）`,
    level: lv,
    xp: 0,
    proficiencyBonus: getProficiencyBonus(lv),
    abilities,
    savingThrowProficiencies: [...cls.savingThrows],
    skillProficiencies: Array.from(skillSet),
    resistances: [...(race.resistances || [])],
    darkvision: race.darkvision || 0,
    hitDie: cls.hitDie,
    hitDiceRemaining: lv,
    maxHitDice: lv,
    hp: maxHp,
    maxHp,
    tempHp: 0,
    baseAC: ac,
    acBonusTemp: 0,
    baseMoveSpeed: race.moveSpeed,
    meleeWeapon: { ...cls.meleeWeapon },
    rangedWeapon: { ...cls.rangedWeapon },
    spellcastingAbility: cls.spellcastingAbility,
    spellSlots: spellSlotState.slots,
    maxSpellSlots: spellSlotState.maxSlots,
    isPactMagic: spellSlotState.type === 'pact',
    pactSlots: spellSlotState.pactSlots,
    maxPactSlots: spellSlotState.maxPactSlots,
    pactSlotLevel: spellSlotState.pactSlotLevel,
    knownActions: Array.from(actionSet),
    classResources: {
      secondWindCharges: cls.id === 'fighter' ? 1 : 0,
      maxSecondWindCharges: cls.id === 'fighter' ? 1 : 0,
      actionSurgeCharges: cls.id === 'fighter' ? 1 : 0,
      maxActionSurgeCharges: cls.id === 'fighter' ? 1 : 0,
      tieflingRebukeFree: race.id === 'tiefling' ? 1 : 0
    },
    // BG3 Per-Turn Action Economy Resources
    action: 1,
    bonusAction: 1,
    reaction: 1,
    moveRemaining: race.moveSpeed,
    moveRemainingMeters: race.moveSpeed,
    baseMoveSpeedMeters: race.moveSpeed,
    concentratingOn: null,
    disengaged: false,
    hidden: false,
    dippedWeapon: null, // { damageType: 'Fire'|'Poison', dice: '1d4', turnsLeft: 3 }
    conditions: [], // [{ id: 'prone'|'paralyzed'|'asleep'|'frightened'|'pinned'|'guided_advantage'|'hexed'|'hunters_marked'|'mocked_disadvantage', turns: 2, sourceId }]
    floorId: Number.isInteger(position?.floorId) ? position.floorId : 0,
    position: {
      x: Number(position.x) || 0,
      y: Number(position.y) || 0,
      z: Number(position.z) || 0
    },
    attacksPerAction: getAttacksPerActionV10(cls.id, lv),
    hasExtraAttack: getAttacksPerActionV10(cls.id, lv) >= 2,
    cantripDiceMultiplier: getCantripDiceMultiplierV10(lv),
    activeMealBuff: null,
    guildRankBonus: null,
    equippedAffixItems: {
      mainHand: null,
      offHand: null,
      armor: null,
      relic: null
    },
    autoUseShieldReaction: true,
    autoUseHellishRebuke: false
  };
  initializeUnitPoiseV10(unitObj, 'balanced');
  syncCombatantMovementBudget(unitObj, race.moveSpeed);
  return unitObj;
}

/**
 * V19 Canonical Combat Alchemy Potions, Tactical Blade Oils & Sapper Tools
 * Synchronized 1:1 with `src/systems/MiningMetallurgyAndAlchemy3D.js`.
 */
export const COMBAT_ALCHEMY_CATALOG_V19 = Object.freeze({
  potion_styptic_healing_draught: Object.freeze({
    id: 'potion_styptic_healing_draught',
    nameZh: '止血草药汤',
    slotType: 'potion',
    healFormula: '2d4+2',
    maxHealCap: 10,
    removesConditions: Object.freeze(['bleeding'])
  }),
  potion_greater_herbal_restorative: Object.freeze({
    id: 'potion_greater_herbal_restorative',
    nameZh: '强效草本复元灵剂',
    slotType: 'potion',
    healFormula: '4d4+4',
    maxHealCap: 20,
    removesConditions: Object.freeze(['bleeding', 'exhausted'])
  }),
  potion_antidote_miasma_draught: Object.freeze({
    id: 'potion_antidote_miasma_draught',
    nameZh: '清瘴解毒草药饮',
    slotType: 'elixir',
    durationTurns: 6,
    removesConditions: Object.freeze(['poisoned']),
    conSaveBonus: 2,
    resistances: Object.freeze(['Poison'])
  }),
  potion_frostward_warming_decoction: Object.freeze({
    id: 'potion_frostward_warming_decoction',
    nameZh: '抗寒暖身姜桂煎剂',
    slotType: 'elixir',
    durationTurns: 8,
    removesConditions: Object.freeze(['slowed_frost', 'frostbone_brittle']),
    coldFlatReduction: 3,
    acBonus: 1,
    resistances: Object.freeze(['Cold'])
  }),
  potion_peppermint_wakeful_smelling_salts: Object.freeze({
    id: 'potion_peppermint_wakeful_smelling_salts',
    nameZh: '醒神薄荷嗅盐瓶',
    slotType: 'elixir',
    durationTurns: 5,
    removesConditions: Object.freeze(['asleep', 'mocked_disadvantage', 'frightened']),
    wisSaveBonus: 2,
    attackBonus: 1
  }),
  potion_soothing_burn_unguent: Object.freeze({
    id: 'potion_soothing_burn_unguent',
    nameZh: '清凉退火芦荟膏',
    slotType: 'elixir',
    durationTurns: 6,
    removesConditions: Object.freeze(['burning', 'cinder_scorched']),
    fireFlatReduction: 3,
    resistances: Object.freeze(['Fire'])
  }),
  tactical_silver_exorcism_blade_oil: Object.freeze({
    id: 'tactical_silver_exorcism_blade_oil',
    nameZh: '驱魔银粉剑油',
    slotType: 'weapon_oil',
    durationTurns: 5,
    countsAsSilvered: true,
    vsUndeadOrFiendDice: '1d4',
    vsUndeadOrFiendCap: 4,
    damageType: 'Radiant',
    damagePctBonus: 0.08
  }),
  tactical_toad_venom_edge_coating: Object.freeze({
    id: 'tactical_toad_venom_edge_coating',
    nameZh: '蟾酥麻痹刃膏',
    slotType: 'weapon_oil',
    durationTurns: 4,
    bonusPoisonDice: '1d4',
    bonusPoisonCap: 4,
    damageType: 'Poison',
    slowSaveAbility: 'CON',
    slowSaveDC: 12,
    damagePctBonus: 0.06
  }),
  tactical_antirust_honing_oil: Object.freeze({
    id: 'tactical_antirust_honing_oil',
    nameZh: '防锈精磨刃油',
    slotType: 'weapon_oil',
    durationTurns: 10,
    flatDamageBonus: 1,
    attackBonus: 1,
    damagePctBonus: 0.05
  }),
  tactical_waterproof_beeswax_bowstring: Object.freeze({
    id: 'tactical_waterproof_beeswax_bowstring',
    nameZh: '防水蜂蜡护弦膏',
    slotType: 'weapon_oil',
    durationTurns: 10,
    rainRangedAttackBonus: 1,
    attackBonus: 1
  }),
  tactical_pine_resin_fire_flask: Object.freeze({
    id: 'tactical_pine_resin_fire_flask',
    nameZh: '松脂火油燃烧瓶',
    slotType: 'thrown_flask',
    aoeRadiusM: 2.5,
    damageDice: '2d6',
    maxDamageCap: 12,
    saveAbility: 'DEX',
    saveDC: 12,
    damageType: 'Fire',
    surfaceType: 'fire'
  }),
  tactical_smoke_escape_pellet: Object.freeze({
    id: 'tactical_smoke_escape_pellet',
    nameZh: '炼金烟雾脱身丸',
    slotType: 'thrown_smoke',
    aoeRadiusM: 4.5,
    durationTurns: 2,
    preventsOpportunityAttacks: true,
    surfaceType: 'smoke_screen'
  })
});

/**
 * V19 Canonical Bardic Battle War-Songs & Instrument Morale Profiles
 * Synchronized with `src/systems/BardicMusicAndInstruments3D.js` (`brass_hunting_horn`, `oak_lute`, etc.).
 */
export const BARDIC_COMBAT_WAR_SONGS_V19 = Object.freeze({
  brass_hunting_horn_rally: Object.freeze({
    id: 'brass_hunting_horn_rally',
    instrumentId: 'brass_hunting_horn',
    nameZh: '黄铜猎号破阵曲',
    durationTurns: 4,
    attackBonus: 1,
    saveBonus: 1,
    acBonus: 1,
    damageBonus: 2,
    damagePctBonus: 0.1,
    tempHp: 8
  }),
  oak_lute_valor_ballad: Object.freeze({
    id: 'oak_lute_valor_ballad',
    instrumentId: 'oak_lute',
    nameZh: '橡木鲁特琴英勇叙事诗',
    durationTurns: 4,
    attackBonus: 2,
    spellAttackBonus: 1,
    saveBonus: 2,
    acBonus: 0,
    damageBonus: 1,
    damagePctBonus: 0.08,
    tempHp: 5
  }),
  war_drum_iron_march: Object.freeze({
    id: 'war_drum_iron_march',
    instrumentId: 'ironhide_war_drum',
    nameZh: '铁皮战鼓百夫行军令',
    durationTurns: 4,
    attackBonus: 1,
    saveBonus: 1,
    acBonus: 1,
    damageBonus: 2,
    damagePctBonus: 0.12,
    tempHp: 10
  })
});

function _clampNumber(val, minVal, maxVal) {
  const n = Number(val);
  if (!Number.isFinite(n)) return minVal;
  return Math.max(minVal, Math.min(maxVal, n));
}

/**
 * Applies one of the 399 Restaurant Banquet dishes onto a character with STRICT same-source replacement
 * (a character can only benefit from ONE active meal buff at a time; eating a new banquet dish overwrites
 * the previous meal buff instead of stacking) and clamps all stats to D&D 5e bounded envelopes.
 */
export function applyRestaurantBanquetBuffToUnit(unit, dishSpec = {}) {
  if (!unit || typeof unit !== 'object') return null;
  const tier = _clampNumber(dishSpec.tier ?? dishSpec.qualityTier ?? (dishSpec.isRoyalBanquet ? 5 : 3), 1, 5);
  const normalizedMeal = {
    sourceCategory: 'restaurant_banquet_meal_399',
    dishId: String(dishSpec.id || dishSpec.dishId || `banquet_dish_t${tier}`),
    name: String(dishSpec.name || dishSpec.nameZh || '皇室御膳百味宴'),
    tier,
    acBonus: _clampNumber(dishSpec.acBonus ?? (tier >= 4 ? 1 : 0), 0, 1),
    attackBonus: _clampNumber(dishSpec.attackBonus ?? (tier >= 5 ? 2 : 1), 0, 2),
    spellAttackBonus: _clampNumber(dishSpec.spellAttackBonus ?? (tier >= 4 ? 2 : 1), 0, 2),
    spellDcBonus: _clampNumber(dishSpec.spellDcBonus ?? (tier >= 5 ? 1 : 0), 0, 1),
    saveBonus: _clampNumber(dishSpec.saveBonus ?? (tier >= 3 ? 1 : 0), 0, 2),
    damageBonus: _clampNumber(dishSpec.damageBonus ?? Math.min(4, tier), 0, 4),
    damagePctBonus: _clampNumber(dishSpec.damagePctBonus ?? tier * 0.025, 0, 0.15),
    moveSpeedBonus: _clampNumber(dishSpec.moveSpeedBonus ?? (tier >= 3 ? 0.5 : 0), 0, 1.5),
    tempHp: _clampNumber(dishSpec.tempHp ?? tier * 3, 0, 18),
    resistances: Array.isArray(dishSpec.resistances) ? [...dishSpec.resistances].slice(0, 2) : []
  };
  // Same-source replacement: overwrites any prior meal buff rather than stacking!
  unit.activeMealBuff = normalizedMeal;
  if (normalizedMeal.tempHp > 0) {
    unit.tempHp = Math.max(Number(unit.tempHp) || 0, normalizedMeal.tempHp);
  }
  return normalizedMeal;
}

/**
 * Applies a self-brewed Alchemy Potion or Tactical Blade Oil onto a character with STRICT same-source
 * replacement (1 active elixir ward max + 1 active weapon oil max).
 */
export function applyCombatAlchemyToUnit(unit, itemIdOrSpec, { roller = new DiceRoller() } = {}) {
  if (!unit || typeof unit !== 'object') return { ok: false, reason: '无效的角色对象。' };
  const rawId =
    typeof itemIdOrSpec === 'string'
      ? itemIdOrSpec
      : String(itemIdOrSpec?.id || itemIdOrSpec?.itemId || 'potion_styptic_healing_draught');
  const spec =
    COMBAT_ALCHEMY_CATALOG_V19[rawId] ||
    (typeof itemIdOrSpec === 'object' && itemIdOrSpec ? itemIdOrSpec : COMBAT_ALCHEMY_CATALOG_V19.potion_styptic_healing_draught);

  const cleansed = [];
  if (Array.isArray(spec.removesConditions)) {
    for (const condId of spec.removesConditions) {
      if (hasCondition(unit, condId)) {
        removeCondition(unit, condId);
        cleansed.push(condId);
      }
    }
  }

  if (spec.slotType === 'weapon_oil') {
    const oilBuff = {
      sourceCategory: 'alchemy_blade_oil',
      oilId: String(spec.id || rawId),
      name: String(spec.nameZh || spec.name || '驱魔银粉剑油'),
      turnsRemaining: _clampNumber(spec.durationTurns ?? 5, 1, 12),
      countsAsSilvered: Boolean(spec.countsAsSilvered),
      attackBonus: _clampNumber(spec.attackBonus ?? 0, 0, 2),
      rainRangedAttackBonus: _clampNumber(spec.rainRangedAttackBonus ?? 0, 0, 1),
      flatDamageBonus: _clampNumber(spec.flatDamageBonus ?? 0, 0, 2),
      damagePctBonus: _clampNumber(spec.damagePctBonus ?? 0, 0, 0.1),
      vsUndeadOrFiendDice: spec.vsUndeadOrFiendDice || null,
      vsUndeadOrFiendCap: _clampNumber(spec.vsUndeadOrFiendCap ?? 4, 1, 6),
      bonusPoisonDice: spec.bonusPoisonDice || null,
      bonusPoisonCap: _clampNumber(spec.bonusPoisonCap ?? 4, 1, 6),
      slowSaveAbility: spec.slowSaveAbility || null,
      slowSaveDC: _clampNumber(spec.slowSaveDC ?? 12, 10, 15),
      damageType: spec.damageType || null
    };
    // Same-source replacement: overwrites any previous blade oil AND temporary surface dip!
    unit.activeWeaponOil = oilBuff;
    unit.dippedWeapon = null;
    return { ok: true, slotType: 'weapon_oil', appliedOil: oilBuff, cleansed };
  }

  let healed = 0;
  if (spec.healFormula) {
    const roll = roller.rollFormula(spec.healFormula);
    const cappedHeal = Math.min(Number(spec.maxHealCap) || 24, roll.total);
    const before = Number(unit.hp) || 0;
    const maxHp = Math.max(1, Number(unit.maxHp) || 20);
    unit.hp = Math.min(maxHp, before + Math.max(1, cappedHeal));
    healed = unit.hp - before;
  }

  if (spec.slotType === 'elixir' || spec.coldFlatReduction || spec.fireFlatReduction || spec.wisSaveBonus || spec.conSaveBonus) {
    const elixirBuff = {
      sourceCategory: 'alchemy_elixir_ward',
      elixirId: String(spec.id || rawId),
      name: String(spec.nameZh || spec.name || '炼金防护灵药'),
      turnsRemaining: _clampNumber(spec.durationTurns ?? 6, 1, 12),
      acBonus: _clampNumber(spec.acBonus ?? 0, 0, 1),
      attackBonus: _clampNumber(spec.attackBonus ?? 0, 0, 1),
      spellAttackBonus: _clampNumber(spec.spellAttackBonus ?? 0, 0, 1),
      spellDcBonus: _clampNumber(spec.spellDcBonus ?? 0, 0, 1),
      damageBonus: _clampNumber(spec.damageBonus ?? 0, 0, 2),
      damagePctBonus: _clampNumber(spec.damagePctBonus ?? 0, 0, 0.08),
      coldFlatReduction: _clampNumber(spec.coldFlatReduction ?? 0, 0, 4),
      fireFlatReduction: _clampNumber(spec.fireFlatReduction ?? 0, 0, 4),
      wisSaveBonus: _clampNumber(spec.wisSaveBonus ?? 0, 0, 2),
      conSaveBonus: _clampNumber(spec.conSaveBonus ?? 0, 0, 2),
      resistances: Array.isArray(spec.resistances) ? [...spec.resistances] : []
    };
    // Same-source replacement: overwrites any prior elixir!
    unit.activeElixirBuff = elixirBuff;
    return { ok: true, slotType: 'elixir', healed, appliedElixir: elixirBuff, cleansed };
  }

  return { ok: true, slotType: 'potion', healed, cleansed };
}

/**
 * Applies a Bardic War-Song morale inspiration across party allies (brass hunting horn / oak lute / war drum)
 * with STRICT same-source replacement (a unit can hold at most ONE active bardic war-song at a time).
 */
export function applyBardicBattleSongToParty(bardUnit, partyUnits = [], songOrInstrumentSpec = {}) {
  const rawKey =
    typeof songOrInstrumentSpec === 'string'
      ? songOrInstrumentSpec
      : String(songOrInstrumentSpec?.songId || songOrInstrumentSpec?.instrumentId || songOrInstrumentSpec?.id || 'brass_hunting_horn_rally');
  const preset =
    BARDIC_COMBAT_WAR_SONGS_V19[rawKey] ||
    (rawKey.includes('lute')
      ? BARDIC_COMBAT_WAR_SONGS_V19.oak_lute_valor_ballad
      : rawKey.includes('drum')
        ? BARDIC_COMBAT_WAR_SONGS_V19.war_drum_iron_march
        : BARDIC_COMBAT_WAR_SONGS_V19.brass_hunting_horn_rally);
  const custom = typeof songOrInstrumentSpec === 'object' && songOrInstrumentSpec ? songOrInstrumentSpec : {};
  const chaBonus = bardUnit?.abilities?.CHA ? Math.max(0, Math.min(2, Math.floor(getAbilityMod(bardUnit.abilities.CHA) / 3))) : 0;

  const songBuffTemplate = {
    sourceCategory: 'bardic_war_song',
    songId: String(custom.songId || preset.id),
    instrumentId: String(custom.instrumentId || preset.instrumentId || 'brass_hunting_horn'),
    name: String(custom.nameZh || custom.name || preset.nameZh),
    performerId: bardUnit?.id || 'bard',
    turnsRemaining: _clampNumber(custom.durationTurns ?? preset.durationTurns ?? 4, 1, 6),
    acBonus: _clampNumber(custom.acBonus ?? preset.acBonus ?? 0, 0, 1),
    attackBonus: _clampNumber((custom.attackBonus ?? preset.attackBonus ?? 1) + (chaBonus > 1 ? 0 : 0), 0, 2),
    spellAttackBonus: _clampNumber(custom.spellAttackBonus ?? preset.spellAttackBonus ?? 1, 0, 2),
    spellDcBonus: 0,
    saveBonus: _clampNumber(custom.saveBonus ?? preset.saveBonus ?? 1, 0, 2),
    damageBonus: _clampNumber((custom.damageBonus ?? preset.damageBonus ?? 1) + Math.min(1, chaBonus), 0, 3),
    damagePctBonus: _clampNumber(custom.damagePctBonus ?? preset.damagePctBonus ?? 0.1, 0, 0.12),
    tempHp: _clampNumber((custom.tempHp ?? preset.tempHp ?? 6) + chaBonus, 0, 10)
  };

  const recipients = Array.isArray(partyUnits) && partyUnits.length > 0 ? partyUnits : bardUnit ? [bardUnit] : [];
  const inspiredIds = [];
  for (const ally of recipients) {
    if (!ally || ally.hp <= 0 || shouldProtectFriendlyEntityFromHarm(ally)) continue;
    // Same-source replacement: overwrites any previous bardic war-song!
    ally.activeBardicSongBuff = { ...songBuffTemplate };
    if (songBuffTemplate.tempHp > 0) {
      ally.tempHp = Math.max(Number(ally.tempHp) || 0, songBuffTemplate.tempHp);
    }
    inspiredIds.push(ally.id);
  }
  return {
    ok: true,
    songBuff: songBuffTemplate,
    inspiredCount: inspiredIds.length,
    inspiredIds
  };
}

/**
 * Evaluates a character's combined Restaurant Banquet (max 1) + Alchemy Elixir (max 1) +
 * Tactical Blade Oil (max 1) + Bardic War-Song (max 1) under V19 $C^1$ `tanh` bounded soft-caps.
 */
export function evaluateBoundedConsumableAndSongSynergy(unit) {
  const meal = unit?.activeMealBuff && typeof unit.activeMealBuff === 'object' ? unit.activeMealBuff : null;
  const elixir = unit?.activeElixirBuff && typeof unit.activeElixirBuff === 'object' ? unit.activeElixirBuff : null;
  const oil = unit?.activeWeaponOil && typeof unit.activeWeaponOil === 'object' ? unit.activeWeaponOil : null;
  const song = unit?.activeBardicSongBuff && typeof unit.activeBardicSongBuff === 'object' ? unit.activeBardicSongBuff : null;

  const mealAc = _clampNumber(meal?.acBonus ?? 0, 0, 1);
  const songAc = _clampNumber(song?.acBonus ?? 0, 0, 1);
  const rawExtraAc = songAc + mealAc;

  const songAtk = _clampNumber(song?.attackBonus ?? 0, 0, 2);
  const songSpellAtk = _clampNumber(song?.spellAttackBonus ?? 0, 0, 2);
  const songSave = _clampNumber(song?.saveBonus ?? 0, 0, 2);
  const songFlatDmg = _clampNumber(song?.damageBonus ?? 0, 0, 3);
  const oilFlatDmg = _clampNumber(oil?.flatDamageBonus ?? 0, 0, 2);

  const rawDamagePctBonus =
    _clampNumber(meal?.damagePctBonus ?? 0, 0, 0.15) +
    _clampNumber(elixir?.damagePctBonus ?? 0, 0, 0.08) +
    _clampNumber(oil?.damagePctBonus ?? 0, 0, 0.1) +
    _clampNumber(song?.damagePctBonus ?? 0, 0, 0.12);

  const boundedDamageMultiplier = applyBoundedMultiplierSoftCap(
    rawDamagePctBonus,
    V19_BOUNDED_BALANCE_ENVELOPE.multiplierSoftCap.knee,
    V19_BOUNDED_BALANCE_ENVELOPE.multiplierSoftCap.hardCeiling
  );

  return {
    meal,
    elixir,
    oil,
    song,
    songAcBonus: songAc,
    mealExtraAcBonus: mealAc,
    rawExtraAc,
    songAttackBonus: songAtk,
    songSpellAttackBonus: songSpellAtk,
    songSaveBonus: songSave,
    songFlatDamageBonus: songFlatDmg,
    oilFlatDamageBonus: oilFlatDmg,
    spellDcBonus: _clampNumber(meal?.spellDcBonus ?? 0, 0, 1),
    coldFlatReduction: _clampNumber(elixir?.coldFlatReduction ?? 0, 0, 4),
    fireFlatReduction: _clampNumber(elixir?.fireFlatReduction ?? 0, 0, 4),
    wisSaveBonus: _clampNumber(elixir?.wisSaveBonus ?? 0, 0, 2),
    conSaveBonus: _clampNumber(elixir?.conSaveBonus ?? 0, 0, 2),
    rawDamagePctBonus: Number(rawDamagePctBonus.toFixed(4)),
    boundedDamageMultiplier
  };
}

/**
 * Helper calculations on a Character object (Strictly bounded to D&D 5e / V19 `AC <= 26`)
 */
export function getEffectiveAC(unit) {
  if (!unit) return 10;
  const v10Mods = evaluateUnitV10CombatModifiers(unit);
  const synergy = evaluateBoundedConsumableAndSongSynergy(unit);
  const baseArmor = Math.max(8, Math.min(22, Number(unit.baseAC) || 10));

  let additiveBonusPool =
    (Number(unit.acBonusTemp) || 0) +
    v10Mods.totals.acBonus +
    synergy.songAcBonus +
    (v10Mods.meal.acBonus === 0 ? synergy.mealExtraAcBonus : 0) +
    (Number(unit._difficultyAcBonus) || 0);

  if (hasCondition(unit, 'mounted_combat_stance')) additiveBonusPool += 1;
  if ((unit.mountedOn || hasCondition(unit, 'mounted_combat_stance')) && unit.featFlags?.mountedAcBonus) {
    additiveBonusPool += Number(unit.featFlags.mountedAcBonus) || 0;
  }
  if (
    (v10Mods.totals.nightAndEclipseAcBonus || 0) > 0 &&
    (unit.isNightOrEclipse || unit._ambientNightOrEclipse || hasCondition(unit, 'night_or_eclipse_veil'))
  ) {
    additiveBonusPool += Number(v10Mods.totals.nightAndEclipseAcBonus) || 0;
  }

  const dampedBonus =
    additiveBonusPool > 0
      ? Math.round(applyBoundedAdditiveSoftCap(additiveBonusPool, 4, 7, 0))
      : additiveBonusPool;

  let ac = baseArmor + dampedBonus;
  if (hasCondition(unit, 'shielded_reaction')) ac += 5;

  if (hasCondition(unit, 'frostbone_brittle')) ac -= 2;
  if (hasCondition(unit, 'sundered_armor')) ac -= 2;
  if (hasCondition(unit, 'acid_armor_corroded')) ac -= 2;
  if (hasCondition(unit, 'mollusk_loosened_armor')) ac -= 4;
  if (hasCondition(unit, 'mimic_hinge_pinned')) ac -= 3;
  if (hasCondition(unit, 'dullahan_nether_shield_stripped')) ac -= 3;
  if (hasCondition(unit, 'partial_petrification_slow')) ac -= 2;
  if (hasCondition(unit, 'dragon_furnace_ruptured')) ac -= 2;

  return Math.max(8, Math.min(V19_BOUNDED_BALANCE_ENVELOPE.acHardCeiling, Math.round(ac)));
}

export function hasCondition(unit, condId) {
  return Array.isArray(unit?.conditions) && unit.conditions.some((c) => c.id === condId);
}

export function addCondition(unit, condId, turns = 1, sourceId = null, extra = {}) {
  if (!unit) return false;
  const v10Check = evaluateUnitV10CombatModifiers(unit);
  if (
    v10Check.totals.sRankBossPressureImmunity &&
    (condId === 'frightened' || condId === 'boss_aura_suppressed' || condId === 'intimidated_pressure')
  ) {
    return false;
  }
  if (
    (v10Check.totals.sonicScreamImmunity || hasCondition(unit, 'silence_ward')) &&
    (condId === 'sonic_stunned' || condId === 'siren_charmed' || condId === 'mandrake_madness')
  ) {
    return false;
  }
  if (!Array.isArray(unit.conditions)) unit.conditions = [];
  const existed = unit.conditions.some((c) => c.id === condId);
  unit.conditions = unit.conditions.filter((c) => c.id !== condId);
  unit.conditions.push({ id: condId, turns, sourceId, ...extra });
  if (_activeConditionDeltaListener && unit.id) {
    const delta = {
      targetId: String(unit.id),
      conditionId: String(condId),
      operation: existed ? 'refreshed' : 'added'
    };
    if (typeof turns === 'number' && Number.isFinite(turns)) {
      delta.durationRounds = turns;
    }
    _activeConditionDeltaListener(delta);
  }
  return true;
}

export function removeCondition(unit, condId) {
  if (!Array.isArray(unit?.conditions)) return false;
  const existed = unit.conditions.some((c) => c.id === condId);
  if (!existed) return false;
  unit.conditions = unit.conditions.filter((c) => c.id !== condId);
  if (_activeConditionDeltaListener && unit.id) {
    _activeConditionDeltaListener({
      targetId: String(unit.id),
      conditionId: String(condId),
      operation: 'removed'
    });
  }
  return true;
}

export function getSkillBonus(unit, skillKey) {
  const cnSkill = normalizeSkillName(skillKey);
  const meta = SKILLS[cnSkill] || SKILLS.察觉;
  const mod = getAbilityMod(unit.abilities?.[meta.ability] ?? 10);
  const isProf = Array.isArray(unit.skillProficiencies) && unit.skillProficiencies.includes(cnSkill);
  const blessing = Number(unit._narrativeBlessingBonus) || 0;
  return mod + (isProf ? getProficiencyBonus(unit.level) : 0) + blessing;
}

export function getSavingThrowBonus(unit, abilityKey) {
  const mod = getAbilityMod(unit.abilities?.[abilityKey] ?? 10);
  const isProf = Array.isArray(unit.savingThrowProficiencies) && unit.savingThrowProficiencies.includes(abilityKey);
  const v10Mods = evaluateUnitV10CombatModifiers(unit);
  const synergy = evaluateBoundedConsumableAndSongSynergy(unit);
  const auraCond = Array.isArray(unit.conditions) ? unit.conditions.find((c) => c.id === 'aura_of_protection') : null;
  const auraBonus = Number(auraCond?.saveBonus || unit.auraOfProtectionBonus || 0);
  const diffBonus = Number(unit._difficultySaveBonus) || 0;
  const blessing = Number(unit._narrativeBlessingBonus) || 0;
  const gloomWarded = (Number(v10Mods.setBonus?.darkGloomWardPct) || 0) >= 100;
  const chillPenalty = hasCondition(unit, 'blighted_soul_chill') && !gloomWarded ? -2 : 0;
  const featSaveBonus = Number(unit?.featFlags?.allSavesFlatBonus) || 0;
  const alchemyAbilitySave =
    (abilityKey === 'WIS' ? synergy.wisSaveBonus : 0) + (abilityKey === 'CON' ? synergy.conSaveBonus : 0);
  const rawExtraSave =
    v10Mods.totals.saveBonus +
    synergy.songSaveBonus +
    alchemyAbilitySave +
    featSaveBonus +
    auraBonus +
    diffBonus +
    blessing;
  const dampedExtraSave =
    rawExtraSave > 0 ? Math.round(applyBoundedAdditiveSoftCap(rawExtraSave, 5, 8, 0)) : rawExtraSave;
  return mod + (isProf ? getProficiencyBonus(unit.level) : 0) + dampedExtraSave + chillPenalty;
}

export function getSpellSaveDC(unit) {
  if (!unit) return 12;
  const ab = unit.spellcastingAbility || 'INT';
  const v10Mods = evaluateUnitV10CombatModifiers(unit);
  const synergy = evaluateBoundedConsumableAndSongSynergy(unit);
  const equipBonus = Number(unit.spellDcBonus) || 0;
  const baseDc = 8 + getProficiencyBonus(unit.level) + getAbilityMod(unit.abilities?.[ab] ?? 10);
  const extraDcRaw = equipBonus + v10Mods.totals.spellDcBonus + synergy.spellDcBonus;
  const dampedExtraDc =
    extraDcRaw > 0 ? Math.round(applyBoundedAdditiveSoftCap(extraDcRaw, 2, 3, 0)) : extraDcRaw;
  const [, maxDcCeiling] = V19_BOUNDED_BALANCE_ENVELOPE.spellSaveDcRange;
  return Math.max(10, Math.min(maxDcCeiling, baseDc + dampedExtraDc));
}

export function getSpellAttackBonus(unit) {
  if (!unit) return 4;
  const ab = unit.spellcastingAbility || 'INT';
  const v10Mods = evaluateUnitV10CombatModifiers(unit);
  const synergy = evaluateBoundedConsumableAndSongSynergy(unit);
  const equipBonus = Number(unit.spellAttackBonus) || 0;
  const baseBonus = getProficiencyBonus(unit.level) + getAbilityMod(unit.abilities?.[ab] ?? 10);
  const extraAtk = equipBonus + v10Mods.totals.spellAttackBonus + synergy.songSpellAttackBonus;
  const dampedExtra = extraAtk > 0 ? Math.round(applyBoundedAdditiveSoftCap(extraAtk, 3, 5, 0)) : extraAtk;
  return Math.min(V19_BOUNDED_BALANCE_ENVELOPE.attackBonusRange[1], baseBonus + dampedExtra);
}

export function rollSkillCheck(unit, skillKey, dc = 12, { roller = new DiceRoller(), advantage = false, disadvantage = false, narrativeBlessing = 0 } = {}) {
  const cnSkill = normalizeSkillName(skillKey);
  const meta = SKILLS[cnSkill] || SKILLS.察觉;
  const bonus = getSkillBonus(unit, cnSkill) + (Number(narrativeBlessing) || 0);
  const hexDisadv = hasCondition(unit, 'hexed');
  const d20 = roller.rollD20({
    modifier: bonus,
    advantage,
    disadvantage: disadvantage || hexDisadv
  });
  const success = d20.isCrit ? true : d20.isFumble ? false : d20.total >= dc;
  return {
    skill: cnSkill,
    ability: meta.ability,
    abilityName: ABILITY_NAMES[meta.ability],
    dc,
    ...d20,
    success,
    formattedHeader: `[${cnSkill}（${ABILITY_NAMES[meta.ability]} DC ${dc}）]`,
    summary: `${unit.name} 进行 ${cnSkill}(${ABILITY_NAMES[meta.ability]}) 检定：掷出 ${d20.natural} ${formatSigned(bonus)} = ${d20.total} vs DC ${dc} —— ${success ? '成功' : '失败'}`
  };
}

export function levelUpCharacter(unit, options = {}) {
  return levelUpCharacterV10(unit, { ...options, spellsCatalog: SPELLS_AND_ACTIONS });
}

export function learnSpellFromScroll(unit, spellId) {
  const spell = SPELLS_AND_ACTIONS[spellId];
  if (!spell) return { ok: false, reason: '未知的奥术卷轴铭文。' };
  if (!unit.knownActions.includes(spellId)) {
    unit.knownActions.push(spellId);
  }
  return { ok: true, spellName: spell.name, message: `${unit.name} 研读羊皮卷轴，习得了《${spell.name}》。` };
}

/**
 * 4-Tier Adaptive Entity Footprint, Melee Tangent Standoff & Boss 3D Telegraph Scaling Profiles
 * Scales cleanly across 60m~96m (arenaRadius 30m~48m) monumental chambers and 0.6m~8.0m+ entity radii.
 */
export const ENTITY_SIZE_TIER_PROFILES = Object.freeze({
  standard: Object.freeze({
    id: 'standard',
    labelZh: '标准人形',
    minRadius: 0.35,
    maxRadius: 1.49,
    defaultRadius: 0.65,
    telegraphMultiplier: 1.0,
    defaultArenaRadius: 14.0,
    hitCalloutScale: 1.0,
    fontSizePx: 18,
    calloutLiftY: 1.85
  }),
  large_elite: Object.freeze({
    id: 'large_elite',
    labelZh: '大型精英',
    minRadius: 1.5,
    maxRadius: 2.99,
    defaultRadius: 2.2,
    telegraphMultiplier: 1.8,
    defaultArenaRadius: 24.0,
    hitCalloutScale: 1.34,
    fontSizePx: 24,
    calloutLiftY: 3.15
  }),
  huge_boss: Object.freeze({
    id: 'huge_boss',
    labelZh: '巨兽领主',
    minRadius: 3.0,
    maxRadius: 4.99,
    defaultRadius: 4.1,
    telegraphMultiplier: 2.8,
    defaultArenaRadius: 34.0,
    hitCalloutScale: 1.72,
    fontSizePx: 31,
    calloutLiftY: 4.85
  }),
  colossal_titan: Object.freeze({
    id: 'colossal_titan',
    labelZh: '巨神古龙',
    minRadius: 5.0,
    maxRadius: 14.0,
    defaultRadius: 5.8,
    telegraphMultiplier: 4.0,
    defaultArenaRadius: 44.0,
    hitCalloutScale: 2.18,
    fontSizePx: 39,
    calloutLiftY: 6.65
  })
});

function _extractPositiveNumber(...candidates) {
  for (const val of candidates) {
    const n = Number(val);
    if (Number.isFinite(n) && n > 0.05) return n;
  }
  return null;
}

/**
 * Dynamically reads target/attacker hitRadius, footprintRadius, or bossRadius across unit objects & 3D Groups.
 * Defaults: humanoid 0.65m, large elite 1.8m~2.8m, behemoth/titan/dragon 3.6m~6.8m+.
 */
export function resolveEntityFootprintRadius(entity, fallbackRadius = 0.65) {
  if (typeof entity === 'number' && Number.isFinite(entity) && entity > 0) {
    return Number(Math.max(0.25, entity).toFixed(3));
  }
  if (!entity || typeof entity !== 'object') {
    return Number(Math.max(0.25, Number(fallbackRadius) || 0.65).toFixed(3));
  }

  const ud = entity.userData || null;
  const sp = entity.spatialProfile || ud?.spatialProfile || null;
  const unit = entity.unit || ud?.unit || null;

  const explicit = _extractPositiveNumber(
    entity.hitRadius,
    entity.footprintRadius,
    entity.bossRadius,
    entity.collisionRadius,
    entity.bodyRadius,
    sp?.footprintRadius,
    sp?.hitRadius,
    ud?.hitRadius,
    ud?.footprintRadius,
    ud?.bossRadius,
    unit?.hitRadius,
    unit?.footprintRadius,
    unit?.bossRadius,
    entity.capsuleRadius,
    sp?.capsuleRadius
  );
  if (explicit !== null) {
    return Number(Math.max(0.25, explicit).toFixed(3));
  }

  const sizeKey = String(
    entity.sizeCategory ||
      entity.scaleClass ||
      ud?.scaleClass ||
      sp?.scaleClass ||
      unit?.sizeCategory ||
      entity.creatureArchetype ||
      unit?.creatureArchetype ||
      ''
  )
    .toLowerCase()
    .trim();

  const numericScale = _extractPositiveNumber(entity.scale?.x, entity.scale, ud?.scale, unit?.scale) || 1.0;

  if (
    sizeKey.includes('colossal') ||
    sizeKey.includes('gargantuan') ||
    sizeKey.includes('titan') ||
    sizeKey.includes('ancient_dragon') ||
    sizeKey.includes('dragon') ||
    sizeKey.includes('wyrm')
  ) {
    return Number(Math.max(3.6, Math.min(8.5, 5.8 * Math.max(0.85, numericScale >= 2.0 ? numericScale / 2.4 : 1.0))).toFixed(3));
  }
  if (sizeKey.includes('huge') || sizeKey.includes('behemoth') || sizeKey.includes('leviathan')) {
    return Number(Math.max(3.6, Math.min(6.8, 4.1 * Math.max(0.9, numericScale >= 1.7 ? numericScale / 2.0 : 1.0))).toFixed(3));
  }
  if (
    sizeKey.includes('large') ||
    sizeKey.includes('alpha_elite') ||
    sizeKey.includes('elite') ||
    sizeKey.includes('golem') ||
    sizeKey.includes('troll') ||
    sizeKey.includes('ogre')
  ) {
    return Number(Math.max(1.8, Math.min(2.8, 2.15 * Math.max(0.85, numericScale >= 1.3 ? numericScale / 1.5 : 1.0))).toFixed(3));
  }
  if (sizeKey === 'tiny' || sizeKey === 'small' || sizeKey === 'critter') {
    return 0.48;
  }
  if (entity.isBoss || unit?.isBoss || sizeKey === 'boss') {
    return Number(Math.max(1.8, Math.min(6.8, 1.85 * Math.max(1.0, numericScale))).toFixed(3));
  }

  if (numericScale >= 2.25) return Number(Math.min(6.8, 2.2 * numericScale).toFixed(3));
  if (numericScale >= 1.45) return Number(Math.min(2.8, 1.35 * numericScale).toFixed(3));

  return Number(Math.max(0.25, Number(fallbackRadius) || 0.65).toFixed(3));
}

/**
 * Classifies an entity's 4-tier Boss size profile (1.0x -> 1.8x -> 2.8x -> 4.0x) and arena/font scaling.
 */
export function resolveBossSizeTierProfile(entity, options = {}) {
  const footprintRadius = resolveEntityFootprintRadius(entity, options.fallbackRadius ?? 0.65);
  let tier = ENTITY_SIZE_TIER_PROFILES.standard;
  if (footprintRadius >= 5.0) {
    tier = ENTITY_SIZE_TIER_PROFILES.colossal_titan;
  } else if (footprintRadius >= 3.0) {
    tier = ENTITY_SIZE_TIER_PROFILES.huge_boss;
  } else if (footprintRadius >= 1.5) {
    tier = ENTITY_SIZE_TIER_PROFILES.large_elite;
  }

  const ud = entity?.userData || null;
  const sp = entity?.spatialProfile || ud?.spatialProfile || null;
  const rawArenaDiameter = _extractPositiveNumber(options.arenaDiameter, entity?.arenaDiameter, ud?.arenaDiameter);
  const explicitArenaRadius = _extractPositiveNumber(
    options.arenaRadius,
    rawArenaDiameter ? rawArenaDiameter * 0.5 : null,
    entity?.arenaRadius,
    entity?.roomRadius,
    sp?.requiredArenaRadius,
    ud?.arenaRadius
  );
  const arenaRadius = Number(
    Math.max(
      tier.defaultArenaRadius,
      explicitArenaRadius || Math.max(tier.defaultArenaRadius, footprintRadius * 6.5)
    ).toFixed(2)
  );

  // Fine-grained arena resonance factor for 60m~96m (radius 30m~48m) monumental boss arenas
  const arenaFactor =
    tier.id === 'standard'
      ? 1.0
      : Math.max(0.95, Math.min(1.18, arenaRadius / Math.max(18.0, tier.defaultArenaRadius)));

  const effectiveTelegraphMultiplier = Number((tier.telegraphMultiplier * arenaFactor).toFixed(3));

  return {
    tierId: tier.id,
    labelZh: tier.labelZh,
    footprintRadius,
    baseTierMultiplier: tier.telegraphMultiplier,
    telegraphMultiplier: tier.telegraphMultiplier,
    arenaMatchedMultiplier: effectiveTelegraphMultiplier,
    arenaRadius,
    arenaDiameter: Number((arenaRadius * 2).toFixed(2)),
    hitCalloutScale: tier.hitCalloutScale,
    fontSizePx: tier.fontSizePx,
    calloutLiftY: Number(Math.max(tier.calloutLiftY, footprintRadius * 1.08 + 0.65).toFixed(2))
  };
}

/**
 * Melee Engagement Standoff & Outer-Contour Anti-Clipping Solver.
 * Guarantees rush/charge/basic-attack destination stops cleanly on the outer tangent ring:
 *   standoffDistance = attackerRadius + targetFootprintRadius + weaponReachMargin
 * Eliminates 100% of torso penetration into large/colossal Bosses while extending effective melee reach!
 */
export function solveMeleeEngagementStandoff(attacker, target, options = {}) {
  const atkPos = attacker?.position || attacker || { x: 0, y: 0, z: 0 };
  const tgtPos = target?.position || target || { x: 0, y: 0, z: 0 };

  const attackerRadius =
    _extractPositiveNumber(options.attackerRadius) ?? resolveEntityFootprintRadius(attacker, 0.65);
  const targetFootprintRadius =
    _extractPositiveNumber(options.targetFootprintRadius, options.targetRadius) ??
    resolveEntityFootprintRadius(target, 0.65);

  const rawWeaponRange =
    _extractPositiveNumber(
      options.weaponRange,
      attacker?.meleeWeapon?.range,
      attacker?.equippedWeaponCombatProfile?.rangeMeters
    ) ?? 1.8;

  const weaponReachMargin =
    options.weaponReachMargin !== undefined && options.weaponReachMargin !== null
      ? Math.max(0.18, Number(options.weaponReachMargin) || 0.42)
      : Number(Math.max(0.36, Math.min(1.1, 0.42 + Math.max(0, rawWeaponRange - 1.8) * 0.45)).toFixed(3));

  const minNonClippingDistance = Number((attackerRadius + targetFootprintRadius).toFixed(3));
  const standoffDistance = Number((attackerRadius + targetFootprintRadius + weaponReachMargin).toFixed(3));
  const effectiveWeaponReach = Number(
    (Math.max(1.8, rawWeaponRange) + targetFootprintRadius + Math.max(0, attackerRadius - 0.65)).toFixed(3)
  );

  // Direction ray from target center outward toward attacker approach angle
  let dx = (Number(atkPos.x) || 0) - (Number(tgtPos.x) || 0);
  let dz = (Number(atkPos.z) || 0) - (Number(tgtPos.z) || 0);
  const currentCenterDistance = Math.hypot(dx, dz);

  if (currentCenterDistance < 1e-4) {
    const fallbackYaw = Number(options.approachYaw ?? target?.facingAngleRad ?? 0) || 0;
    dx = Math.sin(fallbackYaw) || 0;
    dz = Math.cos(fallbackYaw) || 1;
    const n = Math.hypot(dx, dz) || 1;
    dx /= n;
    dz /= n;
  } else {
    dx /= currentCenterDistance;
    dz /= currentCenterDistance;
  }

  const stopX = Number(((Number(tgtPos.x) || 0) + dx * standoffDistance).toFixed(3));
  const stopZ = Number(((Number(tgtPos.z) || 0) + dz * standoffDistance).toFixed(3));
  const stopY = Number((options.elevationY ?? atkPos.y ?? tgtPos.y ?? 0).toFixed(3));

  const finalCenterDistance = Math.hypot(stopX - (Number(tgtPos.x) || 0), stopZ - (Number(tgtPos.z) || 0));
  const outerContourClearance = Number((finalCenterDistance - minNonClippingDistance).toFixed(3));
  const torsoPenetrationMeters = Number(Math.max(0, minNonClippingDistance - finalCenterDistance).toFixed(4));
  const withinMeleeStrikeBand =
    currentCenterDistance >= minNonClippingDistance - 0.02 &&
    currentCenterDistance <= effectiveWeaponReach + 0.35;

  return {
    attackerRadius,
    targetFootprintRadius,
    weaponReachMargin,
    minNonClippingDistance,
    standoffDistance,
    effectiveWeaponReach,
    currentCenterDistance: Number(currentCenterDistance.toFixed(3)),
    finalCenterDistance: Number(finalCenterDistance.toFixed(3)),
    outerContourClearance,
    torsoPenetrationMeters,
    isClippingPrevented: torsoPenetrationMeters === 0,
    withinMeleeStrikeBand,
    canHitFromStopPoint: finalCenterDistance <= effectiveWeaponReach + 0.35,
    approachDir: { x: Number(dx.toFixed(4)), z: Number(dz.toFixed(4)) },
    stopPosition: { x: stopX, y: stopY, z: stopZ }
  };
}

/**
 * Adaptive 3D Boss Telegraph Geometry & Tactical Hitbox Solver.
 * Scales cleave sectors, dragon-breath cones, meteor stomps, and annular shockwaves by Boss size tier
 * (1.0x -> 1.8x -> 2.8x -> 4.0x) while fitting 60m~96m (arenaRadius 30m~48m) monumental arenas.
 */
export function computeAdaptiveBossTelegraphSpec(bossEntity, skillSpec = {}, arenaContext = {}) {
  const tierProfile = resolveBossSizeTierProfile(bossEntity, {
    arenaRadius: arenaContext.arenaRadius ?? skillSpec.arenaRadius,
    arenaDiameter: arenaContext.arenaDiameter ?? skillSpec.arenaDiameter
  });

  const rawPattern = String(skillSpec.pattern || skillSpec.shape || skillSpec.id || 'meteor_stomp')
    .toLowerCase()
    .trim();

  let pattern = 'meteor_stomp';
  if (rawPattern.includes('cone') || rawPattern.includes('breath')) {
    pattern = 'breath_cone';
  } else if (rawPattern.includes('cleave') || rawPattern.includes('sweep')) {
    pattern = 'cleave';
  } else if (rawPattern.includes('ring') || rawPattern.includes('annular') || rawPattern.includes('shockwave')) {
    pattern = 'shockwave_ring';
  }

  const mult = tierProfile.telegraphMultiplier;
  const arenaCap = Math.max(8.0, tierProfile.arenaRadius * 0.84);
  const bossR = tierProfile.footprintRadius;

  const bossPos = bossEntity?.position || skillSpec.origin || { x: 0, y: 0, z: 0 };
  const targetPt = skillSpec.targetPoint || skillSpec.targetPos || null;

  let yaw = Number(skillSpec.yaw);
  if (!Number.isFinite(yaw)) {
    if (targetPt) {
      const tdx = (Number(targetPt.x) || 0) - (Number(bossPos.x) || 0);
      const tdz = (Number(targetPt.z) || 0) - (Number(bossPos.z) || 0);
      yaw = tdx * tdx + tdz * tdz > 1e-5 ? Math.atan2(tdx, tdz) : Number(bossEntity?.facingAngleRad || 0);
    } else {
      yaw = Number(bossEntity?.facingAngleRad || 0);
    }
  }

  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);

  let innerRadius = 0;
  let outerRadius = 3.5;
  let coneLength = 0;
  let angleDeg = 360;
  let origin = {
    x: Number(bossPos.x) || 0,
    y: Number(bossPos.y) || 0,
    z: Number(bossPos.z) || 0
  };

  if (pattern === 'breath_cone') {
    const baseLen = _extractPositiveNumber(skillSpec.baseLength, skillSpec.baseRadius, skillSpec.length) ?? 6.5;
    angleDeg = Math.max(25, Math.min(150, _extractPositiveNumber(skillSpec.angleDeg, skillSpec.angle) ?? 72));
    // Breath originates at Boss jaw/muzzle rim (bossR * 0.72 forward) and projects mult * baseLen across the arena
    const muzzleOffset = Number((bossR * 0.72).toFixed(3));
    origin = {
      x: Number((origin.x + fwdX * muzzleOffset).toFixed(3)),
      y: origin.y,
      z: Number((origin.z + fwdZ * muzzleOffset).toFixed(3))
    };
    coneLength = Number(Math.min(arenaCap, Math.max(bossR * 1.65, baseLen * mult)).toFixed(3));
    outerRadius = coneLength;
  } else if (pattern === 'cleave') {
    const baseR = _extractPositiveNumber(skillSpec.baseRadius, skillSpec.baseLength) ?? 3.2;
    angleDeg = Math.max(90, Math.min(220, _extractPositiveNumber(skillSpec.angleDeg) ?? 150));
    outerRadius = Number(Math.min(arenaCap, Math.max(bossR + 1.8 * mult, baseR * mult + bossR * 0.45)).toFixed(3));
    coneLength = outerRadius;
  } else if (pattern === 'shockwave_ring') {
    const baseBandWidth = _extractPositiveNumber(skillSpec.bandWidth, skillSpec.baseRadius) ?? 2.8;
    innerRadius = Number(Math.max(1.2, bossR + 0.95).toFixed(3));
    outerRadius = Number(Math.min(arenaCap, innerRadius + baseBandWidth * mult).toFixed(3));
  } else {
    // meteor_stomp / circle AoE
    const baseR = _extractPositiveNumber(skillSpec.baseRadius, skillSpec.radius) ?? 3.6;
    if (targetPt && skillSpec.anchorAtTarget) {
      origin = {
        x: Number(targetPt.x) || 0,
        y: Number(targetPt.y ?? origin.y) || 0,
        z: Number(targetPt.z) || 0
      };
    }
    outerRadius = Number(Math.min(arenaCap, Math.max(bossR * 1.45, baseR * mult)).toFixed(3));
  }

  const halfAngleRad = ((angleDeg * 0.5) * Math.PI) / 180;
  const cosHalfAngle = Math.cos(halfAngleRad);

  const isTargetHit = (candidate) => {
    const cPos = candidate?.position || candidate;
    if (!cPos) return false;
    const cRadius = candidate?.position ? resolveEntityFootprintRadius(candidate, 0.65) : 0;
    const vx = (Number(cPos.x) || 0) - origin.x;
    const vz = (Number(cPos.z) || 0) - origin.z;
    const dist = Math.hypot(vx, vz);

    if (pattern === 'shockwave_ring') {
      return dist + cRadius >= innerRadius && dist - cRadius <= outerRadius;
    }
    if (pattern === 'meteor_stomp') {
      return dist - cRadius <= outerRadius;
    }
    // Directional sector: breath_cone or cleave
    if (dist - cRadius > outerRadius) return false;
    if (dist <= Math.max(0.25, cRadius)) return true;
    const dot = (vx * fwdX + vz * fwdZ) / dist;
    const angularAllowance = Math.min(0.35, cRadius / Math.max(1.0, dist));
    return dot >= cosHalfAngle - angularAllowance;
  };

  return {
    pattern,
    tierId: tierProfile.tierId,
    tierLabelZh: tierProfile.labelZh,
    bossFootprintRadius: bossR,
    telegraphMultiplier: mult,
    arenaMatchedMultiplier: tierProfile.arenaMatchedMultiplier,
    arenaRadius: tierProfile.arenaRadius,
    arenaDiameter: tierProfile.arenaDiameter,
    origin,
    yaw: Number(yaw.toFixed(4)),
    forward: { x: Number(fwdX.toFixed(4)), z: Number(fwdZ.toFixed(4)) },
    innerRadius,
    outerRadius,
    coneLength: coneLength || outerRadius,
    angleDeg,
    hitCalloutScale: tierProfile.hitCalloutScale,
    calloutFontSizePx: tierProfile.fontSizePx,
    calloutLiftY: tierProfile.calloutLiftY,
    isTargetHit
  };
}

/**
 * Computes Boss-size adaptive floating damage / status text typography & world anchor offset.
 */
export function computeAdaptiveHitCalloutStyle(targetEntity, hitContext = {}) {
  const profile = resolveBossSizeTierProfile(targetEntity);
  const isCrit = Boolean(hitContext.isCrit);
  const isBreak = Boolean(hitContext.isBreak);
  const emphasisMult = isBreak ? 1.28 : isCrit ? 1.16 : 1.0;
  const scale = Number((profile.hitCalloutScale * emphasisMult).toFixed(3));
  const fontSizePx = Math.round(profile.fontSizePx * emphasisMult);
  return {
    tierId: profile.tierId,
    targetFootprintRadius: profile.footprintRadius,
    fontScale: scale,
    fontSizePx,
    strokeWidthPx: Number((1.8 * Math.sqrt(scale)).toFixed(2)),
    worldOffsetY: profile.calloutLiftY
  };
}

/**
 * Preset Recruitable Party Companions & Gorge Tactical Enemy Templates
 */
export const PARTY_TEMPLATES = Object.freeze({
  kallen_oathbreaker: () =>
    createCharacter({
      id: 'kallen_oathbreaker',
      name: '凯伦·断誓',
      faction: 'party',
      isCompanion: true,
      raceId: 'human',
      classId: 'fighter',
      backgroundId: 'mercenary_veteran',
      level: 2,
      position: { x: -4.0, y: 0.0, z: 3.5 },
      portraitIcon: ICON_KEYS.SWORD,
      bio: '前王室灰旗卫士，因拒绝封死疫区矿坑而折断纹章长剑，如今在碎石峡谷下层石桥擦拭缺口旧刃。'
    }),
  serina_starash: () =>
    createCharacter({
      id: 'serina_starash',
      name: '瑟琳娜·星灰',
      faction: 'party',
      isCompanion: true,
      raceId: 'high_elf',
      classId: 'wizard',
      backgroundId: 'monastery_scribe',
      level: 2,
      extraSpells: ['misty_step'],
      position: { x: 5.5, y: 0.0, z: -2.0 },
      portraitIcon: ICON_KEYS.FIREBALL,
      bio: '曾任沉钟修道院客座抄写员的高等精灵法师，正蹲在铁匠水车泻槽旁收集泛着水银冷光的异常炉渣。'
    }),
  thorin_copperbeard: () =>
    createCharacter({
      id: 'thorin_copperbeard',
      name: '索林·铜须',
      faction: 'party',
      isCompanion: true,
      raceId: 'shield_dwarf',
      classId: 'ranger',
      backgroundId: 'wilderness_outlander',
      level: 2,
      position: { x: 1.5, y: 3.2, z: -6.0 },
      portraitIcon: ICON_KEYS.EYE,
      bio: '驻守峡谷断崖的老练盾矮人巡林客，在旅店二楼木廊削制重弩箭，追查地精只劫冷铁不抢铜币的怪象。'
    }),
  lyra_cindercandle: () =>
    createCharacter({
      id: 'lyra_cindercandle',
      name: '莱拉·烬烛',
      faction: 'party',
      isCompanion: true,
      raceId: 'tiefling',
      classId: 'cleric',
      backgroundId: 'monastery_scribe',
      level: 2,
      position: { x: -2.0, y: 0.0, z: -5.0 },
      portraitIcon: ICON_KEYS.CHALICE,
      bio: '怀揣裂纹铜铃的提夫林守夜牧师，在橡木桶旅店侧廊看顾火盆，暗中核对修道院失踪朝圣者的名录。'
    })
});

export const ENEMY_TEMPLATES = Object.freeze({
  goblin_iron_raider: (idx = 1, pos = { x: 4, y: 3.5, z: 4 }) =>
    createCharacter({
      id: `goblin_raider_${idx}`,
      name: `劫铁地精哨兵 ${idx}号`,
      faction: 'hostile',
      raceId: 'human',
      classId: 'rogue',
      backgroundId: 'wilderness_outlander',
      level: 1,
      baseAbilities: { STR: 10, DEX: 15, CON: 11, INT: 9, WIS: 10, CHA: 8 },
      position: pos,
      portraitIcon: ICON_KEYS.SKULL,
      bio: '腰间揣着崭新官铸银锭的峡谷地精，专门拦截运往驿站的生冷铁矿车。'
    }),
  goblin_alchemist_bomber: (idx = 1, pos = { x: 6, y: 4.0, z: 2 }) =>
    createCharacter({
      id: `goblin_bomber_${idx}`,
      name: `地精火油投掷手 ${idx}号`,
      faction: 'hostile',
      raceId: 'tiefling',
      classId: 'wizard',
      backgroundId: 'guild_smith_apprentice',
      level: 1,
      baseAbilities: { STR: 8, DEX: 14, CON: 12, INT: 13, WIS: 10, CHA: 10 },
      position: pos,
      portraitIcon: ICON_KEYS.FIREBALL,
      bio: '背负灰蜡火油罐的地精工兵，偏好从石桥高处泼洒黑油再投掷火种。'
    }),
  false_seal_pikeman: (idx = 1, pos = { x: -3, y: 2.5, z: 8 }) =>
    createCharacter({
      id: `pikeman_${idx}`,
      name: `灰蜡哨卡佣兵 ${idx}号`,
      faction: 'hostile',
      raceId: 'human',
      classId: 'fighter',
      backgroundId: 'mercenary_veteran',
      level: 2,
      position: pos,
      portraitIcon: ICON_KEYS.SHIELD,
      bio: '持伪造火漆调令封锁南峡古道的重甲私兵，擅长在断崖边缘以推击逼退来客。'
    }),
  sanctum_quicksilver_acolyte: (idx = 1, pos = { x: 0, y: 4.5, z: 12 }) => {
    const u = createCharacter({
      id: `sanctum_acolyte_${idx}`,
      name: `裂冠银汞司祭 ${idx}号`,
      faction: 'hostile',
      raceId: 'tiefling',
      classId: 'warlock',
      backgroundId: 'monastery_scribe',
      level: 3,
      extraSpells: ['hostile_cinder_obsidian_fissure'],
      position: pos,
      portraitIcon: ICON_KEYS.SKULL,
      bio: '裂冠深渊圣堂的内环秘仪师，指尖萦绕冷焰紫灰，施展黑曜余烬地裂咒与魔能爆镇守高台。'
    });
    u.hostileFactionKey = 'cinder_crown_cabal';
    return u;
  },
  sunken_crypt_skeleton_guard: (idx = 1, pos = { x: 2, y: 0, z: 5 }) => {
    const u = createCharacter({
      id: `crypt_skeleton_${idx}`,
      name: `沉钟墓穴骸骨卫兵 ${idx}号`,
      faction: 'hostile',
      raceId: 'human',
      classId: 'fighter',
      level: 3,
      extraSpells: ['hostile_sunken_bell_soul_deathfog'],
      position: pos,
      portraitIcon: ICON_KEYS.SKULL,
      bio: '沉钟修道院地宫复苏的披甲亡灵，唤起冥钟摄魂死雾，惧怕光耀圣焰与重锤钝击。'
    });
    u.hostileFactionKey = 'sunken_bell_undead_scourge';
    u.creatureArchetype = 'undead';
    u.weaknesses = ['Radiant', 'Bludgeoning'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  copper_anvil_iron_golem: (idx = 1, pos = { x: 0, y: 0, z: 6 }) => {
    const u = createCharacter({
      id: `iron_golem_${idx}`,
      name: `重甲构装魔像 ${idx}号`,
      faction: 'hostile',
      raceId: 'shield_dwarf',
      classId: 'fighter',
      level: 5,
      baseAbilities: { STR: 18, DEX: 9, CON: 18, INT: 6, WIS: 10, CHA: 6 },
      position: pos,
      portraitIcon: ICON_KEYS.SHIELD,
      bio: '失控的矮人深炉重甲魔像，内部核心惧怕雷鸣震荡与高压闪电。'
    });
    u.creatureArchetype = 'heavy_golem';
    u.sizeCategory = 'large';
    u.footprintRadius = 2.15;
    u.weaknesses = ['Thunder', 'Lightning'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  frostridge_cave_troll: (idx = 1, pos = { x: 3, y: 0, z: 7 }) => {
    const u = createCharacter({
      id: `frost_troll_${idx}`,
      name: `冰窟巨魔 ${idx}号`,
      faction: 'hostile',
      raceId: 'shield_dwarf',
      classId: 'fighter',
      level: 5,
      baseAbilities: { STR: 18, DEX: 11, CON: 17, INT: 7, WIS: 9, CHA: 7 },
      extraSpells: ['hostile_frostbone_glacial_shatter'],
      position: pos,
      portraitIcon: ICON_KEYS.SKULL,
      bio: '盘踞霜脊冰窟的再生巨魔，猛砸冻土发动极北冰骸碎地击，唯有灼热火焰与强酸可焚毁其冰甲韧性。'
    });
    u.hostileFactionKey = 'frostbone_troll_clan';
    u.creatureArchetype = 'frost_troll';
    u.sizeCategory = 'large';
    u.footprintRadius = 2.25;
    u.weaknesses = ['Fire', 'Acid'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  redfang_orc_warg_chieftain: (idx = 1, pos = { x: -4, y: 1.5, z: 7 }) => {
    const u = createCharacter({
      id: `redfang_orc_${idx}`,
      name: `赤牙兽人战鼓督军 ${idx}号`,
      faction: 'hostile',
      raceId: 'shield_dwarf',
      classId: 'fighter',
      level: 4,
      baseAbilities: { STR: 17, DEX: 12, CON: 16, INT: 8, WIS: 11, CHA: 12 },
      extraSpells: ['hostile_redfang_bloodlust_wardrum'],
      position: pos,
      portraitIcon: ICON_KEYS.SKULL,
      bio: '统领赤牙荒原座狼骑群的兽人督军，擂响嗜血战鼓激励全军狂暴突进。'
    });
    u.hostileFactionKey = 'red_fang_orc_legion';
    u.creatureArchetype = 'orc_raider';
    u.weaknesses = ['Psychic', 'Fire'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  blackwake_corsair_grappler: (idx = 1, pos = { x: 5, y: 1.0, z: 6 }) => {
    const u = createCharacter({
      id: `blackwake_corsair_${idx}`,
      name: `黑帆暗影钩索私掠手 ${idx}号`,
      faction: 'hostile',
      raceId: 'human',
      classId: 'rogue',
      level: 4,
      baseAbilities: { STR: 14, DEX: 17, CON: 14, INT: 11, WIS: 12, CHA: 12 },
      extraSpells: ['hostile_blackwake_buckshot_grapple'],
      position: pos,
      portraitIcon: ICON_KEYS.DIP,
      bio: '混迹暗河与礁湾的黑帆海盗精锐，一手黑火药霰弹铳炸开烟幕，一手精铁钩索拖拽猎物。'
    });
    u.hostileFactionKey = 'blackwake_syndicate';
    u.creatureArchetype = 'pirate_ambusher';
    u.weaknesses = ['Lightning', 'Radiant'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  sporewood_myconid_brute: (idx = 1, pos = { x: -2, y: 0, z: 5 }) => {
    const u = createCharacter({
      id: `myconid_brute_${idx}`,
      name: `腐林植物蕈人巨兽 ${idx}号`,
      faction: 'hostile',
      raceId: 'human',
      classId: 'fighter',
      level: 4,
      position: pos,
      portraitIcon: ICON_KEYS.DIP,
      bio: '幽暗河谷疯长的菌丝蕈人卫士，惧怕锋锐挥砍与烈焰焚烧。'
    });
    u.creatureArchetype = 'plant_myconid';
    u.weaknesses = ['Slashing', 'Fire'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  vesario_archpriest_boss: (pos = { x: 0, y: 4.5, z: 10 }) => {
    const u = createCharacter({
      id: 'boss_vesario',
      name: '裂冠灾厄大祭司维萨里奥',
      faction: 'hostile',
      raceId: 'tiefling',
      classId: 'warlock',
      level: 8,
      baseAbilities: { STR: 12, DEX: 14, CON: 16, INT: 16, WIS: 14, CHA: 20 },
      extraSpells: ['hostile_cinder_obsidian_fissure'],
      position: pos,
      portraitIcon: ICON_KEYS.SKULL,
      bio: '执掌逆铭权杖的裂冠深渊首领，在荣耀难度下拥有毁灭性的传奇动作与护盾韧性。'
    });
    u.hostileFactionKey = 'cinder_crown_cabal';
    u.isBoss = true;
    u.sizeCategory = 'boss';
    u.bossRadius = 1.85;
    u.creatureArchetype = 'abyss_boss';
    u.weaknesses = ['Radiant', 'Lightning', 'Force'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  gelatinous_mana_slime: (idx = 1, pos = { x: 2, y: 0, z: 4 }) => {
    const u = createCharacter({
      id: `gelatinous_mana_slime_${idx}`,
      name: `凝胶魔力史莱姆 ${idx}号`,
      faction: 'hostile',
      raceId: 'human',
      classId: 'fighter',
      level: 2,
      baseAbilities: { STR: 12, DEX: 8, CON: 16, INT: 3, WIS: 8, CHA: 4 },
      position: pos,
      portraitIcon: ICON_KEYS.POTION,
      bio: '第1至2生态层常见的半透明胶体魔物，利刃劈砍会令其分裂愈合，唯钝击震核或冻结敲击可无损剥离魔核与凝胶面皮。'
    });
    u.monsterSpeciesId = 'gelatinous_mana_slime';
    u.creatureArchetype = 'gelatinous_mana_slime';
    u.baseAC = 11;
    u.resistances = ['Slashing'];
    u.weaknesses = ['Bludgeoning', 'Cold'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  colonial_living_armor: (idx = 1, pos = { x: 3, y: 0, z: 5 }) => {
    const u = createCharacter({
      id: `colonial_living_armor_${idx}`,
      name: `群生软体活动铠甲 ${idx}号`,
      faction: 'hostile',
      raceId: 'human',
      classId: 'fighter',
      level: 4,
      baseAbilities: { STR: 16, DEX: 10, CON: 15, INT: 5, WIS: 10, CHA: 5 },
      position: pos,
      portraitIcon: ICON_KEYS.SHIELD,
      bio: '由数百只拟态软体贝虫吸附古旧全身铠组成的群生魔物，物理重甲极高，却惧怕苦艾热烟、火焰烘烤与沸水灌缝。'
    });
    u.monsterSpeciesId = 'colonial_living_armor';
    u.creatureArchetype = 'colonial_living_armor';
    u.baseAC = 20;
    u.weaknesses = ['Fire'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  basilisk_cockatrice: (idx = 1, pos = { x: -3, y: 0, z: 6 }) => {
    const u = createCharacter({
      id: `basilisk_cockatrice_${idx}`,
      name: `石化鸡蛇兽 ${idx}号`,
      faction: 'hostile',
      raceId: 'human',
      classId: 'rogue',
      level: 4,
      baseAbilities: { STR: 14, DEX: 16, CON: 14, INT: 4, WIS: 12, CHA: 6 },
      position: pos,
      portraitIcon: ICON_KEYS.EYE,
      bio: '冠羽闪烁灰紫微光的双足鸡蛇兽，凝视与啄击皆带石化魔毒，若遇银镜圆盾反折则会令自身陷入局部石化迟缓。'
    });
    u.monsterSpeciesId = 'basilisk_cockatrice';
    u.creatureArchetype = 'basilisk_cockatrice';
    u.baseAC = 15;
    u.weaknesses = ['Piercing', 'Cold'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  screaming_mandrake: (idx = 1, pos = { x: 1, y: 0, z: 5 }) => {
    const u = createCharacter({
      id: `screaming_mandrake_${idx}`,
      name: `尖叫曼德拉草 ${idx}号`,
      faction: 'hostile',
      raceId: 'human',
      classId: 'warlock',
      level: 3,
      baseAbilities: { STR: 8, DEX: 12, CON: 13, INT: 6, WIS: 12, CHA: 14 },
      position: pos,
      portraitIcon: ICON_KEYS.DIP,
      bio: '拔出泥土瞬间会发出致幻音波尖啸的拟人根茎魔物，佩戴隔音绒耳罩或张开静音结界即可无损采收甘甜主根。'
    });
    u.monsterSpeciesId = 'screaming_mandrake';
    u.creatureArchetype = 'screaming_mandrake';
    u.baseAC = 12;
    u.weaknesses = ['Slashing', 'Cold'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  siren_harpy: (idx = 1, pos = { x: -4, y: 2.0, z: 7 }) => {
    const u = createCharacter({
      id: `siren_harpy_${idx}`,
      name: `歌姬鹰身女妖 ${idx}号`,
      faction: 'hostile',
      raceId: 'high_elf',
      classId: 'rogue',
      level: 4,
      baseAbilities: { STR: 12, DEX: 17, CON: 13, INT: 10, WIS: 13, CHA: 16 },
      position: pos,
      portraitIcon: ICON_KEYS.BOOT,
      bio: '盘旋于天井岩檐的歌姬女妖，以高频魅惑咏叹震慑猎物，隔音护具与静音领域可令其音波攻势彻底失效。'
    });
    u.monsterSpeciesId = 'siren_harpy';
    u.creatureArchetype = 'siren_harpy';
    u.baseAC = 14;
    u.weaknesses = ['Piercing', 'Lightning'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  treasure_chest_mimic: (idx = 1, pos = { x: 0, y: 0, z: 4 }) => {
    const u = createCharacter({
      id: `treasure_chest_mimic_${idx}`,
      name: `寄居蟹宝箱怪 ${idx}号`,
      faction: 'hostile',
      raceId: 'shield_dwarf',
      classId: 'fighter',
      level: 5,
      baseAbilities: { STR: 17, DEX: 12, CON: 16, INT: 6, WIS: 11, CHA: 6 },
      position: pos,
      portraitIcon: ICON_KEYS.CHALICE,
      bio: '寄居于樟木铁箍宝箱内的巨型甲壳魔物，先以铁钎或穿刺武器卡死木箱合页即可封锁巨颚并暴露肥美腹下软壳。'
    });
    u.monsterSpeciesId = 'treasure_chest_mimic';
    u.creatureArchetype = 'treasure_chest_mimic';
    u.baseAC = 17;
    u.weaknesses = ['Piercing'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  abyssal_flame_dragon: (pos = { x: 0, y: 1.0, z: 10 }) => {
    const u = createCharacter({
      id: 'boss_abyssal_flame_dragon',
      name: '深渊逆鳞炎龙·伊格尼尔',
      faction: 'hostile',
      raceId: 'tiefling',
      classId: 'fighter',
      level: 9,
      baseAbilities: { STR: 22, DEX: 12, CON: 20, INT: 14, WIS: 15, CHA: 18 },
      position: pos,
      portraitIcon: ICON_KEYS.FIREBALL,
      bio: '盘踞迷宫深层地幔裂谷的巨型炎龙，喉下逆鳞连接高温火炉腔，灌注冰水寒流冲击即可引发毁灭性蒸汽炸膛。'
    });
    u.monsterSpeciesId = 'abyssal_flame_dragon';
    u.creatureArchetype = 'abyssal_flame_dragon';
    u.isBoss = true;
    u.bossRank = 'S';
    u.sizeCategory = 'boss';
    u.bossRadius = 2.45;
    u.baseAC = 19;
    u.resistances = ['Fire'];
    u.weaknesses = ['Cold'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  },
  headless_dullahan: (pos = { x: 0, y: 0.5, z: 9 }) => {
    const u = createCharacter({
      id: 'boss_headless_dullahan',
      name: '魔王军第七干部·无头骑士杜拉汉',
      faction: 'hostile',
      raceId: 'human',
      classId: 'fighter',
      level: 8,
      baseAbilities: { STR: 20, DEX: 14, CON: 18, INT: 13, WIS: 14, CHA: 16 },
      position: pos,
      portraitIcon: ICON_KEYS.SKULL,
      bio: '披挂冥火重铠驻守第五生态层封门回廊的昔日圣骑士将领，唯光耀圣焰与白百合誓约圣物可剥离其幽冥护盾。'
    });
    u.monsterSpeciesId = 'headless_dullahan';
    u.creatureArchetype = 'headless_dullahan';
    u.isBoss = true;
    u.bossRank = 'S';
    u.sizeCategory = 'boss';
    u.bossRadius = 1.9;
    u.baseAC = 19;
    u.resistances = ['Necrotic'];
    u.weaknesses = ['Radiant'];
    initializeUnitPoiseV10(u, 'balanced');
    return u;
  }
});

/**
 * 5 Hostile Factions Dark-Domain Tactical Skill & Visual Aura Registry
 */
export const HOSTILE_FACTION_DARK_TACTICS = Object.freeze({
  cinder_crown_cabal: Object.freeze({
    factionId: 'cinder_crown_cabal',
    factionName: '烬冠深渊教团',
    skillId: 'hostile_cinder_obsidian_fissure',
    skillName: '黑曜余烬地裂咒',
    vfxKey: 'cinder_obsidian_fissure',
    pointLightColorHex: 0xff2600,
    pointLightDistance: 10.8,
    templateKey: 'sanctum_quicksilver_acolyte'
  }),
  red_fang_orc_legion: Object.freeze({
    factionId: 'red_fang_orc_legion',
    factionName: '赤牙兽人军团',
    skillId: 'hostile_redfang_bloodlust_wardrum',
    skillName: '嗜血战鼓咆哮',
    vfxKey: 'redfang_bloodlust_wardrum',
    pointLightColorHex: 0xdc2626,
    pointLightDistance: 10.6,
    templateKey: 'redfang_orc_warg_chieftain'
  }),
  sunken_bell_undead_scourge: Object.freeze({
    factionId: 'sunken_bell_undead_scourge',
    factionName: '沉钟亡灵天灾',
    skillId: 'hostile_sunken_bell_soul_deathfog',
    skillName: '冥钟摄魂死雾',
    vfxKey: 'sunken_bell_soul_deathfog',
    pointLightColorHex: 0x34d399,
    pointLightDistance: 10.2,
    templateKey: 'sunken_crypt_skeleton_guard'
  }),
  frostbone_troll_clan: Object.freeze({
    factionId: 'frostbone_troll_clan',
    factionName: '霜骸巨魔氏族',
    skillId: 'hostile_frostbone_glacial_shatter',
    skillName: '极北冰骸碎地击',
    vfxKey: 'frostbone_glacial_shatter',
    pointLightColorHex: 0x38bdf8,
    pointLightDistance: 10.6,
    templateKey: 'frostridge_cave_troll'
  }),
  blackwake_syndicate: Object.freeze({
    factionId: 'blackwake_syndicate',
    factionName: '黑帆海盗暗影团',
    skillId: 'hostile_blackwake_buckshot_grapple',
    skillName: '黑火药霰弹烟幕与钩索',
    vfxKey: 'blackwake_buckshot_grapple',
    pointLightColorHex: 0xff8c1a,
    pointLightDistance: 9.8,
    templateKey: 'blackwake_corsair_grappler'
  })
});

/**
 * Mount & Pack-Beast Combat Tactical Role Profiles
 */
export const MOUNT_AND_PACK_BEAST_TACTICAL_PROFILES = Object.freeze({
  armored_warhorse: Object.freeze({
    archetypeId: 'armored_warhorse',
    roleCategory: 'cavalry_warhorse',
    nameZh: '披甲重装战马',
    chargeBonusDice: '2d8',
    chargeKnockbackM: 4.2,
    chargePoiseDamage: 30,
    supportsRoadBreakout: true,
    vfxKey: 'mount_warhorse_charge_shockwave'
  }),
  travel_horse: Object.freeze({
    archetypeId: 'travel_horse',
    roleCategory: 'cavalry_warhorse',
    nameZh: '行旅骏马',
    chargeBonusDice: '2d6',
    chargeKnockbackM: 3.5,
    chargePoiseDamage: 24,
    supportsRoadBreakout: true,
    vfxKey: 'mount_warhorse_charge_shockwave'
  }),
  pack_donkey: Object.freeze({
    archetypeId: 'pack_donkey',
    roleCategory: 'perimeter_pack_beast',
    nameZh: '灰耳随行驮驴',
    perimeterSafeDistanceM: 17.5,
    freeSupplyChargesPerCombat: 1,
    vfxKey: 'mount_pack_donkey_supply'
  }),
  caravan_mule: Object.freeze({
    archetypeId: 'caravan_mule',
    roleCategory: 'perimeter_pack_beast',
    nameZh: '商队驮骡',
    perimeterSafeDistanceM: 18.0,
    freeSupplyChargesPerCombat: 1,
    vfxKey: 'mount_pack_donkey_supply'
  }),
  royal_griffon: Object.freeze({
    archetypeId: 'royal_griffon',
    roleCategory: 'aerial_apex_mount',
    nameZh: '皇家白羽狮鹫',
    diveRadiusM: 5.5,
    diveDamageDice: '2d8',
    diveDamageType: 'Thunder',
    divePoiseDamage: 32,
    vfxKey: 'mount_griffon_sky_wingblast'
  }),
  frost_wyvern: Object.freeze({
    archetypeId: 'frost_wyvern',
    roleCategory: 'aerial_apex_mount',
    nameZh: '霜翼飞龙',
    diveRadiusM: 5.8,
    diveDamageDice: '2d8',
    diveDamageType: 'Cold',
    divePoiseDamage: 34,
    vfxKey: 'mount_griffon_sky_wingblast'
  })
});

/**
 * Full Baldur's Gate 3 Tactical Combat Engine
 * Handles Action/Bonus/Reaction/Movement economy, Concentration saves, Z-axis Shove/Thunderwave cliff drops,
 * High/Low Ground, Surface elemental reactions (Grease->Fire, Water->Electrified, Brazier Dip),
 * Opportunity Attacks, Short Rest & Long Rest.
 */
/**
 * V17 Commercial Spatial Tactical Resolver:
 * Computes 3D Elevation (High-Ground >= 1.8m: +2 ranged hit & +8% crit chance; Low-Ground <= -1.8m: -2 hit),
 * Opposite-Side Melee Flanking (>= 135 deg), Rear-Cone Backstab (>= 120 deg / stealth),
 * and Half Cover (+2 AC, +2 DEX save) / Three-Quarters Low-Wall & Prop Cover (+5 AC, +5 DEX save).
 */
export function evaluateSpatialTacticalModifiers(attacker, defender, battlefieldContext = {}) {
  const isRanged = Boolean(battlefieldContext.isRanged);
  const ignoresCover = Boolean(battlefieldContext.ignoresCover);
  const combatantsList = Array.isArray(battlefieldContext.combatants)
    ? battlefieldContext.combatants
    : battlefieldContext.combatants instanceof Map
      ? Array.from(battlefieldContext.combatants.values())
      : [];
  const surfacesList = Array.isArray(battlefieldContext.surfaces) ? battlefieldContext.surfaces : [];
  const coverObstacles = Array.isArray(battlefieldContext.coverObstacles) ? battlefieldContext.coverObstacles : [];
  const getCoverBetween = typeof battlefieldContext.getCoverBetween === 'function' ? battlefieldContext.getCoverBetween : null;

  const atkPos = attacker?.position || { x: 0, y: 0, z: 0 };
  const defPos = defender?.position || { x: 0, y: 0, z: 0 };
  const dist2D = Math.hypot((Number(atkPos.x) || 0) - (Number(defPos.x) || 0), (Number(atkPos.z) || 0) - (Number(defPos.z) || 0));
  const deltaY = Number(((Number(atkPos.y) || 0) - (Number(defPos.y) || 0)).toFixed(3));

  const attackerV10 = attacker ? evaluateUnitV10CombatModifiers(attacker) : null;
  const defenderV10 = defender ? evaluateUnitV10CombatModifiers(defender) : null;

  // 1. 3D Elevation (High Ground >= 1.8m: +2 hit & +8% crit; Low Ground <= -1.8m: -2 hit)
  let elevationHitBonus = 0;
  let elevationCritChanceBonusPct = 0;
  let elevationState = 'level';
  let elevationLabel = null;
  let elevationTermName = null;

  if (isRanged && attacker && defender) {
    if (deltaY >= 1.8) {
      elevationState = 'high_ground';
      elevationHitBonus = 2 + (Number(attacker.featFlags?.highGroundBonusHitExtra) || 0);
      elevationCritChanceBonusPct = 8 + (Number(attacker.featFlags?.highGroundCritBonusExtraPct) || 0);
      elevationLabel = `高地优势 +${elevationHitBonus}命中/+${elevationCritChanceBonusPct}%暴击`;
      elevationTermName = '高地';
    } else if (deltaY <= -1.8) {
      if (attacker.featFlags?.ignoreLowGroundDisadvantage) {
        elevationState = 'low_ground_negated';
        elevationHitBonus = 0;
      } else {
        elevationState = 'low_ground';
        elevationHitBonus = -2;
        elevationLabel = '低地仰射 -2';
        elevationTermName = '低地';
      }
    }
  }

  // 2. Opposite-Side Melee Flanking (>= 135 deg)
  let flankingHitBonus = 0;
  let flanked = false;
  let flankAllyId = null;
  let flankAllyName = null;
  let flankAngleDeg = 0;
  const defenderImmuneToFlanking = Boolean(defender?.featFlags?.immuneToFlanking || defenderV10?.totals?.immuneToFlanking);

  if (!isRanged && attacker && defender && !defenderImmuneToFlanking && combatantsList.length > 0) {
    const atkFoot = resolveEntityFootprintRadius(attacker, 0.65);
    const defFoot = resolveEntityFootprintRadius(defender, 0.65);
    const atkReach = Math.max(2.0, Number(attacker.meleeWeapon?.range) || 1.8) + defFoot + Math.max(0, atkFoot - 0.65);

    if (dist2D <= atkReach + 0.25 && dist2D > 0.001) {
      const v1x = (Number(atkPos.x) || 0) - (Number(defPos.x) || 0);
      const v1z = (Number(atkPos.z) || 0) - (Number(defPos.z) || 0);
      const len1 = Math.hypot(v1x, v1z);

      for (const ally of combatantsList) {
        if (
          !ally ||
          ally.id === attacker.id ||
          ally.hp <= 0 ||
          ally.faction !== attacker.faction ||
          hasCondition(ally, 'paralyzed') ||
          hasCondition(ally, 'asleep') ||
          hasCondition(ally, 'stagger_break')
        ) {
          continue;
        }
        const allyFoot = resolveEntityFootprintRadius(ally, 0.65);
        const allyReach = Math.max(2.0, Number(ally.meleeWeapon?.range) || 1.8) + defFoot + Math.max(0, allyFoot - 0.65);
        const v2x = (Number(ally.position?.x) || 0) - (Number(defPos.x) || 0);
        const v2z = (Number(ally.position?.z) || 0) - (Number(defPos.z) || 0);
        const len2 = Math.hypot(v2x, v2z);
        if (len2 > allyReach + 0.25 || len2 < 0.001) continue;

        const cosAngle = Math.max(-1, Math.min(1, (v1x * v2x + v1z * v2z) / (len1 * len2)));
        const angleDeg = (Math.acos(cosAngle) * 180) / Math.PI;
        if (angleDeg >= 134.95) {
          flanked = true;
          flankAllyId = ally.id;
          flankAllyName = ally.name;
          flankAngleDeg = Math.round(angleDeg);
          flankingHitBonus =
            2 +
            (Number(attacker.featFlags?.flankingExtraHit) || 0) +
            (Number(attackerV10?.setBonus?.flankingBackstabBonusHit) || 0);
          break;
        }
      }
    }
  }

  // 3. Rear-Cone Backstab (>= 120 deg rear blind-spot or stealth/exposed)
  let isBackstab = false;
  let backstabHitBonus = 0;
  let backstabCritChanceBonusPct = 0;

  if (!isRanged && attacker && defender) {
    if (defender.isBackstabExposed) {
      isBackstab = true;
    } else {
      let fx = null;
      let fz = null;
      if (typeof defender.facingAngleRad === 'number') {
        fx = Math.cos(defender.facingAngleRad);
        fz = Math.sin(defender.facingAngleRad);
      } else if (defender.facing && typeof defender.facing === 'object') {
        fx = Number(defender.facing.x) || 0;
        fz = Number(defender.facing.z) || 0;
      }
      if (fx !== null && fz !== null) {
        const flen = Math.hypot(fx, fz);
        const ax = (Number(atkPos.x) || 0) - (Number(defPos.x) || 0);
        const az = (Number(atkPos.z) || 0) - (Number(defPos.z) || 0);
        const alen = Math.hypot(ax, az);
        if (flen > 0.001 && alen > 0.001) {
          const dot = (fx * ax + fz * az) / (flen * alen);
          if (dot <= -0.5) {
            isBackstab = true;
          }
        }
      }
    }
    if (isBackstab) {
      backstabHitBonus =
        2 +
        (Number(attacker.featFlags?.flankingExtraHit) || 0) +
        (Number(attackerV10?.setBonus?.flankingBackstabBonusHit) || 0);
      backstabCritChanceBonusPct = 5 + (Number(attacker.featFlags?.backstabExtraCritPct) || 0);
    }
  }

  // 4. Half Cover (+2 AC / +2 DEX Save) & Three-Quarters Low-Wall / Prop Cover (+5 AC / +5 DEX Save)
  let rawCover = battlefieldContext.coverType ?? defender?.coverState ?? null;
  if (!rawCover && getCoverBetween && attacker && defender) {
    rawCover = getCoverBetween(atkPos, defPos, defender) || null;
  }
  // Check tactical cover surfaces (caravanserai_mirage_barricade -> three_quarters; ancient_oak_thorn_bastion -> half)
  if (!rawCover && defender && surfacesList.length > 0) {
    for (const s of surfacesList) {
      const d = Math.hypot((Number(defPos.x) || 0) - (Number(s.x) || 0), (Number(defPos.z) || 0) - (Number(s.z) || 0));
      if (d <= (Number(s.radius) || 3.0)) {
        if (s.type === 'tactical_barricade' || s.grantsCoverState === 'three_quarters') {
          rawCover = 'three_quarters';
          break;
        }
        if (s.grantsCoverState === 'half') {
          rawCover = 'half';
        }
      }
    }
  }
  // Check 3D cover prop obstacles along attacker -> defender segment
  if (!rawCover && attacker && defender && coverObstacles.length > 0 && dist2D > 1.2) {
    const segX = (Number(defPos.x) || 0) - (Number(atkPos.x) || 0);
    const segZ = (Number(defPos.z) || 0) - (Number(atkPos.z) || 0);
    const segLenSq = segX * segX + segZ * segZ;
    for (const obs of coverObstacles) {
      const ox = (Number(obs.x) || 0) - (Number(atkPos.x) || 0);
      const oz = (Number(obs.z) || 0) - (Number(atkPos.z) || 0);
      const t = Math.max(0, Math.min(1, (ox * segX + oz * segZ) / segLenSq));
      if (t <= 0.08 || t >= 0.98) continue;
      const projX = (Number(atkPos.x) || 0) + t * segX;
      const projZ = (Number(atkPos.z) || 0) + t * segZ;
      const perpDist = Math.hypot((Number(obs.x) || 0) - projX, (Number(obs.z) || 0) - projZ);
      if (perpDist <= (Number(obs.radius) || 1.2)) {
        rawCover = obs.coverType === 'three_quarters' ? 'three_quarters' : 'half';
        if (rawCover === 'three_quarters') break;
      }
    }
  }
  // Check adjacent Heavy Caravan Warden ally granting half cover
  if (!rawCover && defender && combatantsList.length > 0) {
    for (const ally of combatantsList) {
      if (
        ally &&
        ally.id !== defender.id &&
        ally.hp > 0 &&
        ally.faction === defender.faction &&
        ally.featFlags?.adjacentAllyCoverAuraBonus
      ) {
        const dAlly = Math.hypot(
          (Number(ally.position?.x) || 0) - (Number(defPos.x) || 0),
          (Number(ally.position?.z) || 0) - (Number(defPos.z) || 0)
        );
        if (dAlly <= 2.5) {
          rawCover = 'half';
          break;
        }
      }
    }
  }

  let normalizedCoverType = null;
  if (rawCover === 'three_quarters' || rawCover === 5 || rawCover === -5) {
    normalizedCoverType = 'three_quarters';
  } else if (rawCover === 'half' || rawCover === 2 || rawCover === -2) {
    normalizedCoverType = 'half';
  }

  const fullCoverBypass =
    ignoresCover ||
    Boolean(battlefieldContext.isSpell && attacker?.featFlags?.spellCritThreshold === 19);
  const halfCoverBypass =
    fullCoverBypass ||
    (isRanged && Boolean(attackerV10?.totals?.ignoresHalfCover || attacker?.featFlags?.ignoresHalfCover));

  let activeCoverType = normalizedCoverType;
  let coverBypassed = false;
  if (activeCoverType === 'three_quarters' && fullCoverBypass) {
    activeCoverType = null;
    coverBypassed = true;
  } else if (activeCoverType === 'half' && halfCoverBypass) {
    activeCoverType = null;
    coverBypassed = true;
  }

  let coverAcBonus = 0;
  let coverDexSaveBonus = 0;
  let coverTermName = null;
  if (activeCoverType === 'three_quarters') {
    const masteryExtra = Number(defenderV10?.totals?.coverAcExtraBonus) || 0;
    coverAcBonus = 5 + masteryExtra;
    coverDexSaveBonus = 5 + masteryExtra;
    coverTermName = '四分之三掩体';
  } else if (activeCoverType === 'half') {
    const masteryExtra = Number(defenderV10?.totals?.coverAcExtraBonus) || 0;
    coverAcBonus = 2 + masteryExtra;
    coverDexSaveBonus = 2 + masteryExtra;
    coverTermName = '半掩体';
  }

  const weaponObj = battlefieldContext.weapon || (isRanged ? attacker?.rangedWeapon : attacker?.meleeWeapon) || null;
  const gearCritPct =
    (Number(attackerV10?.totals?.critChanceBonusPct) || 0) +
    (Number(weaponObj?.critChanceBonusPct) || 0);
  const totalCritChanceBonusPct = elevationCritChanceBonusPct + backstabCritChanceBonusPct + gearCritPct;
  const baseCritMin = Math.min(20, Math.max(17, Number(weaponObj?.critRangeMin) || 20));
  const effectiveCritThreshold = Math.max(15, baseCritMin - Math.floor(totalCritChanceBonusPct / 5));

  const baseDefenderAC = defender ? getEffectiveAC(defender) : 10;
  const effectiveDefenderAC = baseDefenderAC + coverAcBonus;
  const netAttackerHitDelta = elevationHitBonus + flankingHitBonus + backstabHitBonus;

  return {
    deltaY,
    distance2D: Number(dist2D.toFixed(3)),
    isRanged,
    elevation: {
      state: elevationState,
      deltaY,
      hitBonus: elevationHitBonus,
      critChanceBonusPct: elevationCritChanceBonusPct,
      label: elevationLabel,
      termName: elevationTermName
    },
    flanking: {
      flanked,
      immuneToFlanking: defenderImmuneToFlanking,
      hitBonus: flankingHitBonus,
      angleDeg: flankAngleDeg,
      allyId: flankAllyId,
      allyName: flankAllyName,
      termName: flanked ? '夹击' : null
    },
    backstab: {
      isBackstab,
      hitBonus: backstabHitBonus,
      critChanceBonusPct: backstabCritChanceBonusPct,
      termName: isBackstab ? '背刺' : null
    },
    cover: {
      rawCoverType: normalizedCoverType,
      coverType: activeCoverType,
      coverBypassed,
      acBonus: coverAcBonus,
      dexSaveBonus: coverDexSaveBonus,
      legacyAttackPenalty: -coverAcBonus,
      termName: coverTermName
    },
    elevationHitBonus,
    elevationCritChanceBonusPct,
    flankingHitBonus,
    backstabHitBonus,
    backstabCritChanceBonusPct,
    coverAcBonus,
    coverDexSaveBonus,
    totalCritChanceBonusPct,
    effectiveCritThreshold,
    baseDefenderAC,
    effectiveDefenderAC,
    netAttackerHitDelta
  };
}

/**
 * V17 Elemental Surface & Environmental Chain Reaction Resolver:
 * Executes all 4 core environmental alchemy reactions (+ legacy web/blood/steam combos) on a BG3CombatEngine:
 * 1. Water puddle / Rain ('water' | weather 'rain') + Lightning -> Electrified Paralysis Conduction ('electrified_water' + 'paralyzed')
 * 2. Fire-oil / Pine-resin ('grease' | 'oil' | 'pine_resin') + Fire -> Explosive Sea of Fire ('oil_inferno' + 2d6~3d6 Fire + 'burning')
 * 3. Frost / Ice ('ice' | 'slippery_ice' | 'frozen_blood') + Bludgeoning -> Shatter-Ice Armor Break ('shattered_ice' + 2d6 Cold + 'sundered_armor' -2 AC)
 * 4. Necrotic Miasma / Poison Cloud / Deathfog + Radiant / Thunder (Sacred Bell) -> Purifying Sacred Flame Backlash ('consecrated_ground' + 3d6 Radiant vs foes & 1d8+3 cleanse/heal for allies)
 */
/**
 * V18 Round-3 Dungeon-Meshi Monster Ecological Weakness Counter-Tactics & Pristine Culinary Butchery System
 */
const MANA_CORE_TIER_LADDER = Object.freeze(['F', 'C', 'B', 'A', 'S', 'SSS']);
const MANA_CORE_BY_TIER = Object.freeze({
  F: Object.freeze({ id: 'monster_core_f_cracked_slime_shard', name: 'F阶纯净史莱姆魔核结晶', tier: 'F', baseValue: 28 }),
  C: Object.freeze({ id: 'monster_core_c_living_armor_soulstone', name: 'C阶群生铠甲共鸣魂石', tier: 'C', baseValue: 68 }),
  B: Object.freeze({ id: 'monster_core_b_cockatrice_petrify_gem', name: 'B阶鸡蛇兽凝视灰晶核', tier: 'B', baseValue: 135 }),
  A: Object.freeze({ id: 'monster_core_a_mimic_spatial_heart', name: 'A阶宝箱怪次元胃囊晶心', tier: 'A', baseValue: 260 }),
  S: Object.freeze({ id: 'monster_core_s_dullahan_nether_core', name: 'S阶杜拉汉守夜冥焰圣核', tier: 'S', baseValue: 520 }),
  SSS: Object.freeze({ id: 'monster_core_sss_flame_dragon_heart', name: 'SSS阶深渊炎龙逆鳞炉心', tier: 'SSS', baseValue: 1150 })
});

export const MONSTER_ECOLOGICAL_WEAKNESS_PROFILES = Object.freeze({
  gelatinous_mana_slime: Object.freeze({
    speciesId: 'gelatinous_mana_slime',
    nameZh: '凝胶魔力史莱姆',
    stratumFloors: Object.freeze([1, 2]),
    bruteForcePenaltyDescZh: '利刃挥砍仅使胶体分裂自愈（挥砍伤害减半且破坏凝胶面皮）',
    counterTacticDescZh: '使用钝击震碎悬浮魔核，或先冰霜冻结再敲击触发 CORE_SHATTER_CRIT（伤害 x1.75）',
    baseCoreTier: 'F',
    pristineIngredient: Object.freeze({
      id: 'pristine_slime_gelatin_noodle_skin',
      name: '完好高弹史莱姆凝胶面皮与高纯魔核包衣',
      culinaryGrade: 'S_PRISTINE'
    }),
    damagedIngredient: Object.freeze({
      id: 'ruptured_slime_mucus_scrap',
      name: '碎裂浑浊史莱姆残胶',
      culinaryGrade: 'C_DAMAGED'
    })
  }),
  colonial_living_armor: Object.freeze({
    speciesId: 'colonial_living_armor',
    nameZh: '群生软体活动铠甲',
    stratumFloors: Object.freeze([3, 4]),
    bruteForcePenaltyDescZh: '咬合甲叶物理护甲极高，蛮力砸击会令甲片碎屑刺入贝肉',
    counterTacticDescZh: '以苦艾烟熏、火焰烘烤甲缝或沸水热蒸汽迫使内部软体贝虫松脱（AC -4 且失衡定身 1 回合）',
    baseCoreTier: 'C',
    pristineIngredient: Object.freeze({
      id: 'pristine_living_armor_adductor_scallop',
      name: '鲜活饱满活动铠甲软体贝柱',
      culinaryGrade: 'S_PRISTINE'
    }),
    damagedIngredient: Object.freeze({
      id: 'crushed_armor_mollusk_mince',
      name: '混有铁锈碎甲的烂贝肉',
      culinaryGrade: 'C_DAMAGED'
    })
  }),
  basilisk_cockatrice: Object.freeze({
    speciesId: 'basilisk_cockatrice',
    nameZh: '石化鸡蛇兽',
    stratumFloors: Object.freeze([2, 3]),
    bruteForcePenaltyDescZh: '正面直视易遭石化凝视，强酸或烈焰焚烧会令嫩胸肉焦苦不堪食用',
    counterTacticDescZh: '装备银镜反射圆盾或依托镜面结界反折凝视，令鸡蛇兽自身陷入局部石化迟缓',
    baseCoreTier: 'B',
    pristineIngredient: Object.freeze({
      id: 'pristine_cockatrice_breast_sashimi_cut',
      name: '特级无毒鸡蛇兽霜降嫩胸刺身肉',
      culinaryGrade: 'S_PRISTINE'
    }),
    damagedIngredient: Object.freeze({
      id: 'charred_cockatrice_tough_meat',
      name: '焦硬带毒的鸡蛇兽碎肉',
      culinaryGrade: 'C_DAMAGED'
    })
  }),
  screaming_mandrake: Object.freeze({
    speciesId: 'screaming_mandrake',
    nameZh: '尖叫曼德拉草',
    stratumFloors: Object.freeze([2, 3]),
    bruteForcePenaltyDescZh: '无防护拔取会承受致幻音波震慑，烈焰焚毁会导致根茎碳化失水',
    counterTacticDescZh: '佩戴隔音绒耳罩或处于静音结界自动豁免音波震慑，利落断根采收甘甜主根',
    baseCoreTier: 'C',
    pristineIngredient: Object.freeze({
      id: 'pristine_mandrake_sweet_taproot',
      name: '完好饱满甘甜曼德拉草主根',
      culinaryGrade: 'S_PRISTINE'
    }),
    damagedIngredient: Object.freeze({
      id: 'withered_mandrake_fibrous_root',
      name: '干瘪苦涩的曼德拉草断须',
      culinaryGrade: 'C_DAMAGED'
    })
  }),
  siren_harpy: Object.freeze({
    speciesId: 'siren_harpy',
    nameZh: '歌姬鹰身女妖',
    stratumFloors: Object.freeze([3, 4]),
    bruteForcePenaltyDescZh: '高空魅惑咏叹会持续震慑前排防线',
    counterTacticDescZh: '佩戴隔音绒耳罩或张开静音结界免疫音波魅惑，精准穿刺坠翼收获完好翅根肉',
    baseCoreTier: 'B',
    pristineIngredient: Object.freeze({
      id: 'pristine_harpy_marbled_wing_fillet',
      name: '特级歌姬女妖雪花翅根嫩肉',
      culinaryGrade: 'S_PRISTINE'
    }),
    damagedIngredient: Object.freeze({
      id: 'singed_harpy_sinew_meat',
      name: '焦损女妖粗柴翅肉',
      culinaryGrade: 'C_DAMAGED'
    })
  }),
  treasure_chest_mimic: Object.freeze({
    speciesId: 'treasure_chest_mimic',
    nameZh: '寄居蟹宝箱怪',
    stratumFloors: Object.freeze([2, 4]),
    bruteForcePenaltyDescZh: '直接劈砸铁箍樟木箱易被吞噬巨颚反咬且震碎内部蟹黄',
    counterTacticDescZh: '先以穿刺武器或铁钎卡死木箱合页封锁吞噬巨颚，暴露腹下软壳弱点（AC -3）',
    baseCoreTier: 'A',
    pristineIngredient: Object.freeze({
      id: 'pristine_mimic_king_crab_roe_claw',
      name: '特级宝箱怪膏满巨鳌与金黄蟹膏',
      culinaryGrade: 'S_PRISTINE'
    }),
    damagedIngredient: Object.freeze({
      id: 'splintered_mimic_shell_meat',
      name: '混杂木屑的破碎宝箱怪蟹肉',
      culinaryGrade: 'C_DAMAGED'
    })
  }),
  abyssal_flame_dragon: Object.freeze({
    speciesId: 'abyssal_flame_dragon',
    nameZh: '深渊逆鳞炎龙',
    stratumFloors: Object.freeze([5, 6]),
    bruteForcePenaltyDescZh: '全身龙鳞免疫寻常火焰且物理护甲极厚',
    counterTacticDescZh: '瞄准喉下逆鳞火炉腔灌注冰霜或急流冲击触发蒸汽炸膛（伤害 x1.65 + 3d8 蒸汽内爆并封锁龙息）',
    baseCoreTier: 'SSS',
    pristineIngredient: Object.freeze({
      id: 'pristine_flame_dragon_marbled_sirloin',
      name: '完好深渊炎龙霜降逆鳞厚切里脊',
      culinaryGrade: 'S_PRISTINE'
    }),
    damagedIngredient: Object.freeze({
      id: 'scorched_dragon_flank_chunk',
      name: '焦黑烟熏炎龙腹肉块',
      culinaryGrade: 'C_DAMAGED'
    })
  }),
  headless_dullahan: Object.freeze({
    speciesId: 'headless_dullahan',
    nameZh: '无头骑士杜拉汉',
    stratumFloors: Object.freeze([5]),
    bruteForcePenaltyDescZh: '周身冥火护盾减免常规物理与黯蚀打击',
    counterTacticDescZh: '以光耀圣焰或白百合誓约圣物轰击，彻底剥离杜拉汉冥火护盾（AC -3 且丧失减伤）',
    baseCoreTier: 'S',
    pristineIngredient: Object.freeze({
      id: 'pristine_dullahan_white_lily_ectoplasm_dew',
      name: '纯净白百合镇魂冥露与守夜圣盐',
      culinaryGrade: 'S_PRISTINE'
    }),
    damagedIngredient: Object.freeze({
      id: 'tainted_nether_ash_residue',
      name: '混浊冥火灰烬残渣',
      culinaryGrade: 'C_DAMAGED'
    })
  })
});

export function inferMonsterEcologicalSpeciesId(unit) {
  if (!unit || typeof unit !== 'object') return null;
  const direct = unit.monsterSpeciesId || unit.ecologicalSpeciesId || null;
  if (direct && MONSTER_ECOLOGICAL_WEAKNESS_PROFILES[direct]) return direct;
  const hay = [
    unit.monsterSpeciesId,
    unit.speciesId,
    unit.templateId,
    unit.creatureArchetype,
    unit.id,
    unit.name
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  if (!hay) return null;
  if (hay.includes('gelatinous_mana_slime') || hay.includes('slime') || hay.includes('史莱姆')) return 'gelatinous_mana_slime';
  if (hay.includes('colonial_living_armor') || hay.includes('living_armor') || hay.includes('animated_armor') || hay.includes('活动铠甲')) return 'colonial_living_armor';
  if (hay.includes('basilisk_cockatrice') || hay.includes('cockatrice') || hay.includes('basilisk') || hay.includes('鸡蛇')) return 'basilisk_cockatrice';
  if (hay.includes('screaming_mandrake') || hay.includes('mandrake') || hay.includes('曼德拉')) return 'screaming_mandrake';
  if (hay.includes('siren_harpy') || hay.includes('harpy') || hay.includes('鹰身女妖') || hay.includes('歌姬')) return 'siren_harpy';
  if (hay.includes('treasure_chest_mimic') || hay.includes('mimic') || hay.includes('宝箱怪')) return 'treasure_chest_mimic';
  if (hay.includes('abyssal_flame_dragon') || hay.includes('flame_dragon') || hay.includes('red_dragon') || hay.includes('炎龙')) return 'abyssal_flame_dragon';
  if (hay.includes('headless_dullahan') || hay.includes('dullahan') || hay.includes('无头骑士') || hay.includes('杜拉汉')) return 'headless_dullahan';
  return null;
}

function _unitCarriesItemOrTag(unit, itemIds = []) {
  if (!unit || typeof unit !== 'object') return false;
  const targets = new Set(itemIds.map((x) => String(x).toLowerCase()));
  const checkStr = (s) => typeof s === 'string' && targets.has(s.toLowerCase());

  if (checkStr(unit.equippedOffHandId) || checkStr(unit.equippedRelicId) || checkStr(unit.equippedHelmId)) return true;
  if (checkStr(unit.offHand?.id) || checkStr(unit.offHand?.chassisId)) return true;
  if (checkStr(unit.relic?.id) || checkStr(unit.relic?.chassisId)) return true;
  if (checkStr(unit.meleeWeapon?.id) || checkStr(unit.meleeWeapon?.chassisId)) return true;

  if (unit.equippedAffixItems && typeof unit.equippedAffixItems === 'object') {
    for (const it of Object.values(unit.equippedAffixItems)) {
      if (!it) continue;
      if (checkStr(it.id) || checkStr(it.chassisId) || checkStr(it.setId)) return true;
      if (Array.isArray(it.affixes) && it.affixes.some((a) => checkStr(a.id))) return true;
    }
  }
  for (const listKey of ['equippedRelics', 'inventory', 'equipment', 'items', 'tools', 'tags']) {
    const arr = unit[listKey];
    if (Array.isArray(arr)) {
      for (const entry of arr) {
        if (typeof entry === 'string' && checkStr(entry)) return true;
        if (entry && typeof entry === 'object' && (checkStr(entry.id) || checkStr(entry.itemId) || checkStr(entry.chassisId))) {
          return true;
        }
      }
    }
  }
  return false;
}

function _hasBestiaryUnlockedForSpecies(unit, speciesId, v10Mods = null) {
  if (!unit || !speciesId) return false;
  if (unit.bestiaryUnlockedAll === true) return true;
  if ((v10Mods?.totals?.trueSightAppraisalBonus || 0) >= 5) return true;
  const col = unit.unlockedEcologyBestiary || unit.bestiaryUnlocked || unit.observedMonsters;
  if (!col) return false;
  if (col instanceof Set) return col.has(speciesId) || col.has('all');
  if (Array.isArray(col)) return col.includes(speciesId) || col.includes('all');
  if (typeof col === 'object') return Boolean(col[speciesId] || col.all);
  return false;
}

/**
 * Evaluates Dungeon-Meshi ecological weakness counter-tactics, mirror/earmuff defensive immunities,
 * bestiary & monster-cuisine combat bonuses, and pristine culinary ingredient + mana-core harvest drops.
 * Supports both evaluateMonsterEcologicalWeaknessAndButchery({ attacker, target, ... })
 * and evaluateMonsterEcologicalWeaknessAndButchery(attacker, target, options).
 */
export function evaluateMonsterEcologicalWeaknessAndButchery(arg0 = {}, arg1 = null, arg2 = {}) {
  const ctx =
    arg1 && typeof arg1 === 'object'
      ? { ...(arg2 && typeof arg2 === 'object' ? arg2 : {}), attacker: arg0, target: arg1 }
      : arg0 && typeof arg0 === 'object'
        ? arg0
        : {};

  const attacker = ctx.attacker || null;
  const target = ctx.target || null;
  const weapon = ctx.weapon || attacker?.meleeWeapon || null;
  const actionDef = ctx.actionDef || ctx.spell || null;
  const damageType = String(
    ctx.damageType ||
      actionDef?.damageType ||
      weapon?.damageType ||
      attacker?.dippedWeapon?.damageType ||
      'Physical'
  );
  const surfaces = Array.isArray(ctx.surfaces) ? ctx.surfaces : [];
  const aimedPart = String(ctx.aimedPart || actionDef?.aimedPart || '').toLowerCase();
  const tacticTag = String(ctx.tacticTag || actionDef?.ecologicalTag || actionDef?.id || weapon?.id || '').toLowerCase();
  const applyMutations = ctx.applyStateMutations !== false;
  const isDefeated = Boolean(ctx.isDefeated || ctx.isKillCheck || (target && typeof target.hp === 'number' && target.hp <= 0));

  const attackerV10 = attacker ? evaluateUnitV10CombatModifiers(attacker) : null;
  const targetV10 = target ? evaluateUnitV10CombatModifiers(target) : null;

  const attackerSpecies = inferMonsterEcologicalSpeciesId(attacker);
  const targetSpecies = inferMonsterEcologicalSpeciesId(target);

  const out = {
    matchedSpeciesId: targetSpecies || attackerSpecies || null,
    targetSpeciesId: targetSpecies,
    attackerSpeciesId: attackerSpecies,
    weaknessTriggered: false,
    bruteForceMitigated: false,
    triggerCode: null,
    triggerLabelZh: null,
    attackBonus: 0,
    critChanceBonusPct: 0,
    forceCrit: false,
    grantAdvantage: false,
    damageMultiplier: 1.0,
    extraBurstDice: null,
    extraBurstDamageType: null,
    poiseBonusDamage: 0,
    targetAcDelta: 0,
    inflictedConditions: [],
    reflectedConditionsToAttacker: [],
    defensiveCounterTriggered: false,
    gazeReflected: false,
    sonicAutoExempt: false,
    negateIncomingControl: false,
    autoSaveSuccess: false,
    incomingDamageMultiplier: 1.0,
    bestiaryInsightActive: false,
    monsterCuisineSynergyActive: false,
    ecologicalWeaknessAmpPct: Number(attackerV10?.totals?.ecologicalWeaknessDamagePct) || 0,
    qualifiesPristineButchery: false,
    ruinsPristineIngredient: false,
    pristineCulinaryGrade: false,
    butcheryHarvest: null
  };

  const targetSurfTypes = new Set(surfaces.map((s) => String(s?.type || '').toLowerCase()));

  // A. Defensive Ecological Counter-Tactics (Cockatrice Mirror Reflection & Mandrake/Harpy Sonic Earmuffs / Silence Ward)
  const incomingIsPetrifyGaze =
    attackerSpecies === 'basilisk_cockatrice' ||
    tacticTag.includes('petrify') ||
    tacticTag.includes('cockatrice_gaze') ||
    actionDef?.inflictsCondition === 'petrified';
  if (incomingIsPetrifyGaze && target) {
    const hasMirror =
      Boolean(targetV10?.totals?.petrifyGazeReflect) ||
      hasCondition(target, 'mirror_ward') ||
      hasCondition(target, 'silver_mirror_barrier') ||
      targetSurfTypes.has('mirror_ward') ||
      _unitCarriesItemOrTag(target, [
        'cockatrice_mirror_buckler',
        'pfx_cockatrice_silver_mirror',
        'mirror_buckler',
        'silver_mirror_shield'
      ]);
    if (hasMirror) {
      out.defensiveCounterTriggered = true;
      out.gazeReflected = true;
      out.negateIncomingControl = true;
      out.autoSaveSuccess = true;
      out.incomingDamageMultiplier = 0.25;
      out.triggerCode = 'PETRIFYING_GAZE_REFLECTED';
      out.triggerLabelZh = '银镜反折石化凝视：鸡蛇兽自身陷入局部石化迟缓';
      out.reflectedConditionsToAttacker.push({ id: 'partial_petrification_slow', turns: 2 });
      if (applyMutations && attacker) {
        addCondition(attacker, 'partial_petrification_slow', 2, target.id);
        attacker._ecologicalPristinePrimed = true;
      }
    }
  }

  const incomingIsSonicScream =
    attackerSpecies === 'screaming_mandrake' ||
    attackerSpecies === 'siren_harpy' ||
    tacticTag.includes('mandrake_scream') ||
    tacticTag.includes('siren_song') ||
    tacticTag.includes('sonic_scream') ||
    (damageType === 'Thunder' && (attackerSpecies === 'screaming_mandrake' || attackerSpecies === 'siren_harpy'));
  if (incomingIsSonicScream && target) {
    const hasSonicWard =
      Boolean(targetV10?.totals?.sonicScreamImmunity) ||
      hasCondition(target, 'silence_ward') ||
      hasCondition(target, 'silence') ||
      targetSurfTypes.has('silence_ward') ||
      targetSurfTypes.has('silence') ||
      _unitCarriesItemOrTag(target, [
        'mandrake_soundproof_earmuffs',
        'soundproof_fleece_earmuff_hood',
        'pfx_soundproof_mandrake_fleece',
        'set_golden_country_gourmet'
      ]);
    if (hasSonicWard) {
      out.defensiveCounterTriggered = true;
      out.sonicAutoExempt = true;
      out.negateIncomingControl = true;
      out.autoSaveSuccess = true;
      out.incomingDamageMultiplier = 0.0;
      out.triggerCode = out.triggerCode || 'SONIC_WARD_AUTO_IMMUNITY';
      out.triggerLabelZh = '隔音绒耳与静音结界：完全豁免曼德拉草/女妖音波震慑';
    }
  }

  // B. Offensive Ecological Counter-Tactics & Pristine Culinary Butchery Evaluation
  if (!targetSpecies || !target) {
    return out;
  }

  const profile = MONSTER_ECOLOGICAL_WEAKNESS_PROFILES[targetSpecies];

  // Bestiary Observation Journal & Monster Cuisine Meal Synergy
  if (_hasBestiaryUnlockedForSpecies(attacker, targetSpecies, attackerV10)) {
    out.bestiaryInsightActive = true;
    out.attackBonus += 2;
    out.critChanceBonusPct += 10;
  }
  if (attacker?.activeMealBuff && (attacker.activeMealBuff.isMonsterCuisine || attacker.activeMealBuff.ecologicalWeaknessDamagePct)) {
    out.monsterCuisineSynergyActive = true;
    out.attackBonus += 1;
    out.critChanceBonusPct += 5;
  }

  const ecoAmpMult = 1 + out.ecologicalWeaknessAmpPct / 100;
  const targetFrozenOrChilled =
    hasCondition(target, 'slowed_frost') ||
    hasCondition(target, 'frozen') ||
    hasCondition(target, 'frostbone_brittle') ||
    targetSurfTypes.has('ice') ||
    targetSurfTypes.has('slippery_ice') ||
    targetSurfTypes.has('frozen_blood');
  const hasSolventOil =
    attacker?.activeWeaponOil?.id === 'slime_solvent_oil' ||
    _unitCarriesItemOrTag(attacker, ['slime_solvent_oil']) && tacticTag.includes('solvent');

  if (targetSpecies === 'gelatinous_mana_slime') {
    const isBludgeonOrFreezeShatter =
      damageType === 'Bludgeoning' ||
      damageType === 'Cold' ||
      (targetFrozenOrChilled && damageType !== 'Slashing') ||
      hasSolventOil ||
      tacticTag.includes('core_shatter');
    if (isBludgeonOrFreezeShatter) {
      out.weaknessTriggered = true;
      out.triggerCode = 'CORE_SHATTER_CRIT';
      out.triggerLabelZh = '钝击震核/冰封敲击：触发 CORE_SHATTER_CRIT 粉碎魔核并保全凝胶面皮';
      out.forceCrit = true;
      out.damageMultiplier = Number((1.75 * ecoAmpMult).toFixed(3));
      out.poiseBonusDamage = 18;
      out.qualifiesPristineButchery = true;
      out.inflictedConditions.push({ id: 'core_concussed', turns: 1 });
    } else if (damageType === 'Slashing') {
      out.bruteForceMitigated = true;
      out.triggerCode = 'SLIME_COLLOID_SPLIT_MITIGATED';
      out.triggerLabelZh = '胶体分裂愈合：利刃挥砍伤害减半且割裂史莱姆凝胶面皮';
      out.damageMultiplier = 0.5;
      out.ruinsPristineIngredient = true;
    }
  } else if (targetSpecies === 'colonial_living_armor') {
    const usesSmokeFireOrBoiling =
      damageType === 'Fire' ||
      attacker?.dippedWeapon?.damageType === 'Fire' ||
      tacticTag.includes('wormwood') ||
      tacticTag.includes('smoke') ||
      tacticTag.includes('boiling') ||
      tacticTag.includes('steam') ||
      targetSurfTypes.has('fire') ||
      targetSurfTypes.has('steam_cloud') ||
      targetSurfTypes.has('boiling_water') ||
      _unitCarriesItemOrTag(attacker, ['sfx_living_armor_smoker', 'apothecary_venom_censer']);
    if (usesSmokeFireOrBoiling) {
      out.weaknessTriggered = true;
      out.triggerCode = 'COLONY_MOLLUSK_LOOSENED';
      out.triggerLabelZh = '苦艾熏甲/热焰沸水灌缝：内部软体贝虫松脱（AC -4 且失衡定身 1 回合）';
      out.targetAcDelta = -4;
      out.damageMultiplier = Number((1.35 * ecoAmpMult).toFixed(3));
      out.poiseBonusDamage = 16;
      out.qualifiesPristineButchery = true;
      out.inflictedConditions.push(
        { id: 'mollusk_loosened_armor', turns: 2 },
        { id: 'paralyzed', turns: 1 }
      );
    } else if (hasCondition(target, 'mollusk_loosened_armor')) {
      out.weaknessTriggered = true;
      out.triggerCode = 'COLONY_MOLLUSK_EXPOSED_FOLLOWUP';
      out.triggerLabelZh = '趁甲叶松脱精准挑取软体贝柱';
      out.grantAdvantage = true;
      out.damageMultiplier = Number((1.25 * ecoAmpMult).toFixed(3));
      out.qualifiesPristineButchery = true;
    } else if (damageType === 'Bludgeoning') {
      out.ruinsPristineIngredient = true;
    }
  } else if (targetSpecies === 'basilisk_cockatrice') {
    const isReflectedSlow = hasCondition(target, 'partial_petrification_slow');
    const attackerHasMirror =
      Boolean(attackerV10?.totals?.petrifyGazeReflect) ||
      _unitCarriesItemOrTag(attacker, ['cockatrice_mirror_buckler', 'pfx_cockatrice_silver_mirror']);
    if (isReflectedSlow || (attackerHasMirror && tacticTag.includes('mirror'))) {
      out.weaknessTriggered = true;
      out.triggerCode = 'PETRIFYING_GAZE_REFLECTED';
      out.triggerLabelZh = '银镜反折破绽：对局部石化迟缓的鸡蛇兽精准放血庖丁';
      out.attackBonus += 2;
      out.grantAdvantage = true;
      out.damageMultiplier = Number((1.4 * ecoAmpMult).toFixed(3));
      out.qualifiesPristineButchery = damageType !== 'Acid' && damageType !== 'Fire';
    } else if (damageType === 'Acid' || damageType === 'Fire') {
      out.ruinsPristineIngredient = true;
    } else {
      out.qualifiesPristineButchery = true;
    }
  } else if (targetSpecies === 'screaming_mandrake' || targetSpecies === 'siren_harpy') {
    const protectedFromSonic =
      Boolean(attackerV10?.totals?.sonicScreamImmunity) ||
      hasCondition(attacker, 'silence_ward') ||
      targetSurfTypes.has('silence_ward') ||
      targetSurfTypes.has('silence') ||
      _unitCarriesItemOrTag(attacker, [
        'mandrake_soundproof_earmuffs',
        'soundproof_fleece_earmuff_hood',
        'pfx_soundproof_mandrake_fleece',
        'set_golden_country_gourmet'
      ]);
    if (protectedFromSonic) {
      out.weaknessTriggered = true;
      out.triggerCode = 'SONIC_WARD_CLEAN_HARVEST';
      out.triggerLabelZh = '隔音防护镇定采收：无视音波干扰精准制服目标';
      out.attackBonus += 2;
      out.damageMultiplier = Number((1.35 * ecoAmpMult).toFixed(3));
      out.qualifiesPristineButchery = damageType !== 'Fire' && damageType !== 'Acid';
    }
    if (damageType === 'Fire' || damageType === 'Acid') {
      out.ruinsPristineIngredient = true;
    }
  } else if (targetSpecies === 'treasure_chest_mimic') {
    const pinsHinge =
      damageType === 'Piercing' ||
      tacticTag.includes('skewer') ||
      tacticTag.includes('pinning') ||
      tacticTag.includes('hinge') ||
      _unitCarriesItemOrTag(attacker, ['sfx_mimic_hinge_skewer', 'mimic_detection_tuning_fork']);
    if (pinsHinge && !hasCondition(target, 'mimic_hinge_pinned')) {
      out.weaknessTriggered = true;
      out.triggerCode = 'MIMIC_HINGE_PINNED_BELLY_EXPOSED';
      out.triggerLabelZh = '铁钎锁死合页：封锁宝箱怪吞噬巨颚并暴露腹下肥美软壳（AC -3）';
      out.targetAcDelta = -3;
      out.grantAdvantage = true;
      out.damageMultiplier = Number((1.4 * ecoAmpMult).toFixed(3));
      out.poiseBonusDamage = 14;
      out.qualifiesPristineButchery = true;
      out.inflictedConditions.push({ id: 'mimic_hinge_pinned', turns: 2 });
    } else if (hasCondition(target, 'mimic_hinge_pinned')) {
      out.weaknessTriggered = true;
      out.triggerCode = 'MIMIC_SOFT_ABDOMEN_CRIT';
      out.triggerLabelZh = '宝箱怪合页卡死：直击裸露腹部软壳要害';
      out.grantAdvantage = true;
      out.damageMultiplier = Number((1.45 * ecoAmpMult).toFixed(3));
      out.qualifiesPristineButchery = damageType !== 'Acid';
    }
  } else if (targetSpecies === 'abyssal_flame_dragon') {
    const isColdWaterThermalShock =
      damageType === 'Cold' ||
      tacticTag.includes('boiling_water') ||
      tacticTag.includes('water_jet') ||
      tacticTag.includes('ice_storm') ||
      tacticTag.includes('cone_of_cold') ||
      tacticTag.includes('ray_of_frost') ||
      (aimedPart.includes('reverse_scale') && (damageType === 'Cold' || targetSurfTypes.has('water')));
    if (isColdWaterThermalShock) {
      out.weaknessTriggered = true;
      out.triggerCode = 'DRAGON_FURNACE_STEAM_RUPTURE';
      out.triggerLabelZh = '逆鳞火炉腔冰水冲击：触发【蒸汽炸膛】内爆并封锁炎龙吐息（AC -2）';
      out.targetAcDelta = -2;
      out.damageMultiplier = Number((1.65 * ecoAmpMult).toFixed(3));
      out.extraBurstDice = '3d8';
      out.extraBurstDamageType = 'Force';
      out.poiseBonusDamage = 28;
      out.qualifiesPristineButchery = true;
      out.inflictedConditions.push({ id: 'dragon_furnace_ruptured', turns: 2 });
    } else if (damageType === 'Fire') {
      out.bruteForceMitigated = true;
      out.damageMultiplier = 0.25;
    }
  } else if (targetSpecies === 'headless_dullahan') {
    const hasWhiteLilyRelic = _unitCarriesItemOrTag(attacker, [
      'white_lily_oath_relic',
      'caius_sealed_lily_oath_signet',
      'white_lily_netherflame_greatsword',
      'twilight_oath_lily_aegis',
      'set_dullahan_twilight_oath',
      'set_morningstar_royal_paladin',
      'sfx_dullahan_nether_judgment'
    ]);
    const hasRadiantElement =
      damageType === 'Radiant' ||
      weapon?.onHitElemental?.damageType === 'Radiant' ||
      attacker?.dippedWeapon?.damageType === 'Radiant' ||
      Boolean(attackerV10?.totals?.onHitElementals?.some((e) => e.damageType === 'Radiant'));
    if (hasRadiantElement || hasWhiteLilyRelic) {
      out.weaknessTriggered = true;
      out.triggerCode = 'DULLAHAN_NETHER_AEGIS_SHATTERED';
      out.triggerLabelZh = '白百合誓约与光耀圣焰：削弱并剥离杜拉汉冥火护盾（AC -3）';
      out.targetAcDelta = -3;
      out.damageMultiplier = Number((1.5 * ecoAmpMult).toFixed(3));
      out.poiseBonusDamage = 20;
      out.qualifiesPristineButchery = true;
      out.inflictedConditions.push({ id: 'dullahan_nether_shield_stripped', turns: 2 });
    } else if (!hasCondition(target, 'dullahan_nether_shield_stripped')) {
      out.bruteForceMitigated = true;
      out.triggerCode = 'DULLAHAN_NETHER_AEGIS_GUARD';
      out.triggerLabelZh = '杜拉汉冥火护盾偏折常规攻击';
      out.damageMultiplier = 0.65;
    } else {
      out.qualifiesPristineButchery = true;
    }
  }

  // Persist ecological priming & apply debuff conditions onto live combat target
  if (applyMutations && target) {
    if (out.qualifiesPristineButchery) target._ecologicalPristinePrimed = true;
    if (out.ruinsPristineIngredient) target._ecologicalRuinedByBruteForce = true;
    for (const cond of out.inflictedConditions) {
      addCondition(target, cond.id, cond.turns, attacker?.id || null);
    }
    target.lastEcologicalCounterState = {
      triggerCode: out.triggerCode,
      weaknessTriggered: out.weaknessTriggered,
      qualifiesPristineButchery: out.qualifiesPristineButchery,
      ruinsPristineIngredient: out.ruinsPristineIngredient,
      attackerId: attacker?.id || null
    };
  }

  // C. Pristine Culinary Ingredient & Upgraded Mana-Core Harvest Determination
  const guaranteedByGourmetSet = Boolean(attackerV10?.totals?.pristineButcheryGuaranteed);
  const wasPrimedClean = Boolean(out.qualifiesPristineButchery || target?._ecologicalPristinePrimed);
  const wasRuined = Boolean(out.ruinsPristineIngredient || target?._ecologicalRuinedByBruteForce);

  out.pristineCulinaryGrade = guaranteedByGourmetSet || (wasPrimedClean && !wasRuined);

  if (isDefeated || ctx.previewHarvest) {
    const chosenIng = out.pristineCulinaryGrade ? profile.pristineIngredient : profile.damagedIngredient;
    const baseTierIdx = Math.max(0, MANA_CORE_TIER_LADDER.indexOf(profile.baseCoreTier));
    const qualityUpgrade = Number(attackerV10?.totals?.manaCoreQualityTierBonus) || 0;
    const finalTierIdx = Math.min(MANA_CORE_TIER_LADDER.length - 1, baseTierIdx + qualityUpgrade);
    const finalCoreTier = MANA_CORE_TIER_LADDER[finalTierIdx];
    const coreSpec = MANA_CORE_BY_TIER[finalCoreTier];
    const baseCoreDropChance = out.pristineCulinaryGrade ? 1.0 : 0.55;
    const finalCoreDropChance = Math.min(
      1.0,
      Number((baseCoreDropChance + (Number(attackerV10?.totals?.manaCoreDropRateBonusPct) || 0) / 100).toFixed(2))
    );

    out.butcheryHarvest = {
      speciesId: targetSpecies,
      speciesNameZh: profile.nameZh,
      pristineCulinaryGrade: out.pristineCulinaryGrade,
      guaranteedByGourmetSet,
      finishingTriggerCode: out.triggerCode,
      ingredient: {
        id: chosenIng.id,
        name: chosenIng.name,
        quantity: out.pristineCulinaryGrade && out.bestiaryInsightActive ? 2 : 1,
        pristineCulinaryGrade: out.pristineCulinaryGrade,
        culinaryGrade: chosenIng.culinaryGrade,
        mealPotencyMultiplier: out.pristineCulinaryGrade ? 1.35 : 0.8
      },
      manaCore: {
        id: coreSpec.id,
        name: coreSpec.name,
        baseTier: profile.baseCoreTier,
        tier: finalCoreTier,
        upgradedByOrichalcumSet: qualityUpgrade > 0,
        dropChance: finalCoreDropChance,
        goldValue: coreSpec.baseValue
      }
    };

    if (applyMutations && isDefeated && target) {
      target.harvestedButcheryLoot = out.butcheryHarvest;
    }
  }

  return out;
}

export function resolveElementalSurfaceComboReaction(
  engine,
  impactPoint,
  incomingDamageType,
  sourceId = null,
  blastRadius = 2.5
) {
  if (!engine || !impactPoint || !incomingDamageType) return [];

  const sourceUnit = sourceId && engine.combatants instanceof Map ? engine.combatants.get(sourceId) : null;
  const sourceV10 = sourceUnit ? evaluateUnitV10CombatModifiers(sourceUnit) : null;
  const comboBoostPct = Number(sourceV10?.totals?.surfaceComboDamageBonusPct) || 0;
  const comboDamageMult = 1 + comboBoostPct / 100;

  // Weather interaction: if raining ('rain' or 'storm') and Lightning strikes ground with no water puddle yet, spawn a rain puddle first!
  if (
    (incomingDamageType === 'Lightning' || String(incomingDamageType).toLowerCase() === 'lightning') &&
    (engine.weatherState === 'rain' || engine.weatherState === 'storm')
  ) {
    const hasNearbyWater = engine.surfaces.some(
      (s) =>
        (s.type === 'water' || s.type === 'electrified_water') &&
        engine.distance2D(impactPoint, s) <= (s.radius || 3.0) + blastRadius
    );
    if (!hasNearbyWater) {
      engine.addSurface({
        type: 'rain',
        x: Number(impactPoint.x) || 0,
        y: Number(impactPoint.y) || 0,
        z: Number(impactPoint.z) || 0,
        radius: Math.max(3.2, blastRadius),
        turnsRemaining: 3,
        ownerId: sourceId
      });
    }
  }

  const triggered = [];
  const existingSurfaces = engine.surfaces.slice();
  const removedSurfaces = new Set();
  for (const surf of existingSurfaces) {
    if (!surf) continue;
    if (engine.distance2D(impactPoint, surf) > (Number(surf.radius) || 3.0) + blastRadius) continue;

    const reaction = lookupSurface({ surface: surf.type, trigger: incomingDamageType, context: 'combat' });
    if (!reaction) continue;
    if (reaction.remove) {
      removedSurfaces.add(surf);
      triggered.push({
        comboId: null,
        previousSurface: surf.type,
        resultSurface: null,
        removed: true,
        affectedFoes: [],
        healedAllies: []
      });
      continue;
    }
    const combo = reaction.combo;
    if (!combo) continue;

    const prevType = surf.type;
    surf.type = reaction.next || combo.resultSurface;
    surf.turnsRemaining = combo.durationTurns || 3;
    surf.colorHex = combo.colorHex;
    if (sourceId) surf.ownerId = sourceId;

    const unitsInZone = Array.from(engine.combatants.values()).filter(
      (u) => u && u.hp > 0 && engine.distance2D(surf, u.position) <= (Number(surf.radius) || 3.0) + 0.35
    );

    const affectedFoes = [];
    const healedAllies = [];

    // Case A: Purifying Sacred Flame Backlash (Miasma/Poison/Deathfog + Radiant/Sacred Bell)
    if (combo.purifyingBacklash) {
      const purifySetBoost = 1 + (Number(sourceV10?.setBonus?.purifyingBacklashBonusPct) || 0) / 100;
      const extraBellDice = sourceUnit?.featFlags?.purifyingBacklashExtraDice || null;
      const extraAllyHeal = Number(sourceUnit?.featFlags?.purifyingAllyHealExtra) || 0;

      for (const u of unitsInZone) {
        const isAlly = sourceUnit ? u.faction === sourceUnit.faction : u.faction === 'party';
        if (isAlly) {
          for (const cId of ['poisoned', 'blighted_soul_chill', 'blinded_blackpowder']) {
            removeCondition(u, cId);
          }
          const healBase = engine.roller.rollFormula(combo.allyHealFormula || '1d8+3').total + extraAllyHeal;
          const healed = engine._applyHeal(u, healBase);
          healedAllies.push({ unitId: u.id, name: u.name, healed });
        } else {
          let rawPurify = engine.roller.rollFormula(combo.burstDamageFormula || '3d6').total;
          if (extraBellDice) rawPurify += engine.roller.rollFormula(extraBellDice).total;
          if (u.creatureArchetype === 'undead' || u.creatureArchetype === 'abyss_cultist' || u.creatureArchetype === 'abyss_boss') {
            rawPurify += engine.roller.rollFormula('1d8').total;
          }
          const scaledPurify = Math.max(1, Math.round(rawPurify * comboDamageMult * purifySetBoost));
          const dealt = engine._applyDamage(u, scaledPurify, 'Radiant', sourceId);
          engine._applyPoiseImpact(sourceUnit, u, { damageType: 'Radiant', basePoiseDamage: 18 });
          affectedFoes.push({ unitId: u.id, name: u.name, damage: dealt, condition: 'purified_burn' });
        }
      }

      engine.log(
        `${combo.logText}${affectedFoes.length ? ` 圣炎反噬敌军：${affectedFoes.map((x) => `${x.name}(${x.damage})`).join('、')}；` : ''}${healedAllies.length ? ` 净化治愈友军：${healedAllies.map((x) => `${x.name}(+${x.healed})`).join('、')}！` : ''}`,
        'surface',
        ICON_KEYS.HEAL
      );
      triggered.push({
        comboId: combo.id,
        previousSurface: prevType,
        resultSurface: surf.type,
        affectedFoes,
        healedAllies
      });
      continue;
    }

    // Case B: Offensive / Control Surface Combos (Water+Lightning paralysis, Oil/Resin+Fire inferno, Ice+Bludgeoning shatter-armor)
    for (const u of unitsInZone) {
      const uV10 = evaluateUnitV10CombatModifiers(u);
      const isFriendlyImmune =
        sourceUnit &&
        u.id === sourceUnit.id &&
        Boolean(sourceUnit.featFlags?.immuneToFriendlyElementalSurfaces);
      const isStormwakeImmune =
        surf.type === 'electrified_water' && Boolean(uV10.setBonus?.electrifiedWaterImmunity);

      if (isFriendlyImmune || isStormwakeImmune) continue;

      let dealt = 0;
      if (combo.burstDamageFormula) {
        const rawRoll = engine.roller.rollFormula(combo.burstDamageFormula).total;
        const scaled = Math.max(1, Math.round(rawRoll * comboDamageMult));
        dealt = engine._applyDamage(u, scaled, combo.damageType || incomingDamageType, sourceId);
      }

      let inflicted = null;
      if (combo.applyCondition === 'paralyzed') {
        const dc = sourceUnit ? Math.max(13, getSpellSaveDC(sourceUnit)) : combo.paralysisSaveDC || 13;
        const save = engine._rollSave(u, combo.saveAbility || 'CON', dc);
        if (!save.success) {
          addCondition(u, 'paralyzed', 1, sourceId);
          u.reaction = 0;
          inflicted = 'paralyzed';
        } else if (combo.secondaryCondition) {
          addCondition(u, combo.secondaryCondition, 1, sourceId);
          u.reaction = 0;
          inflicted = combo.secondaryCondition;
        }
      } else if (combo.applyCondition === 'sundered_armor') {
        addCondition(u, 'sundered_armor', 2, sourceId);
        inflicted = 'sundered_armor';
        engine._applyPoiseImpact(sourceUnit, u, {
          damageType: 'Bludgeoning',
          basePoiseDamage: Number(combo.bonusPoiseBreak) || 12
        });
      } else if (combo.applyCondition === 'prone' && combo.saveAbility) {
        const dc = sourceUnit ? getSpellSaveDC(sourceUnit) : 13;
        const save = engine._rollSave(u, combo.saveAbility, dc);
        if (!save.success) {
          addCondition(u, 'prone', 1, sourceId);
          inflicted = 'prone';
        }
      } else if (combo.applyCondition) {
        addCondition(u, combo.applyCondition, 2, sourceId);
        inflicted = combo.applyCondition;
      }

      affectedFoes.push({ unitId: u.id, name: u.name, damage: dealt, condition: inflicted });
    }

    const hitSummary = affectedFoes.length
      ? ` 波及：${affectedFoes.map((f) => `${f.name}(${f.damage}伤${f.condition ? `/${f.condition}` : ''})`).join('、')}`
      : '';
    engine.log(`${combo.logText}${hitSummary}`, 'surface', combo.icon || ICON_KEYS.FIREBALL);

    triggered.push({
      comboId: combo.id,
      previousSurface: prevType,
      resultSurface: surf.type,
      affectedFoes,
      healedAllies
    });
  }

  if (removedSurfaces.size > 0) {
    engine.surfaces = engine.surfaces.filter((s) => !removedSurfaces.has(s));
  }

  return triggered;
}

export class BG3CombatEngine {
  constructor({
    seed = null,
    difficulty = 'balanced',
    getElevationAt = null,
    isDifficultTerrainAt = null,
    getCoverBetween = null,
    getFloorIdAt = null,
    checkPathBlocked = null,
    spatialWorld = null,
    onCombatLog = null,
    onLongRestCampEvent = null
  } = {}) {
    this.roller = new DiceRoller(seed);
    this._customElevationFn = getElevationAt;
    this._customDifficultFn = isDifficultTerrainAt;
    this._customCoverFn = getCoverBetween;
    this._customFloorFn = getFloorIdAt;
    this._customPathBlockedFn = checkPathBlocked;
    this.spatialWorld = spatialWorld;
    this._activeTelemetry = null;
    this.onCombatLog = onCombatLog;
    this.onLongRestCampEvent = onLongRestCampEvent;

    this.inCombat = false;
    this.round = 0;
    this.turnIndex = 0;
    this.turnOrder = [];
    this.combatants = new Map();
    this.surfaces = []; // [{ id, type, x, y, z, radius, turnsRemaining, ownerId, grantsCoverState }]
    this.coverObstacles = []; // [{ id, x, y, z, radius, coverType: 'half' | 'three_quarters', label }]
    this.weatherState = 'clear'; // 'clear' | 'rain' | 'storm'
    this.logs = [];
    this.shortRestsRemaining = 2;
    this.dayCount = 1;

    this.mountTacticalState = {
      activeMountType: null,
      riderId: null,
      roadBreakoutAvailable: false,
      escapedViaMountedBreakout: false,
      packBeastActive: false,
      packBeastName: null,
      packBeastSafePerimeterPos: null,
      packSupplyChargesRemaining: 0,
      aerialMountActive: false,
      vfxEvents: []
    };
    this.lastVfxEvents = [];
    this.ecologicalHarvestDrops = [];

    this.difficultyMode = 'balanced';
    this.difficultyConfig = resolveDifficultyConfig('balanced');
    this.ironmanSingleSave = false;
    this.setDifficulty(difficulty, { silent: true });

    this.turnCoordinator = new TurnProgressionCoordinator({
      isUnitAlive: (actorId) => (this.combatants.get(actorId)?.hp ?? 0) > 0,
      getUnit: (actorId) => this.combatants.get(actorId) || null,
      checkEncounterEnd: () => this._evaluateLiveEncounterEnd(),
      onTurnEnding: (actorId) => {
        const current = this.combatants.get(actorId);
        if (current) this._processEndOfTurnForUnit(current);
      },
      onRoundRollover: ({ round }) => {
        this.round = round;
        this._tickSurfacesOnNewRound();
      },
      onTurnStarted: (actorId, meta) => {
        this.round = meta.round;
        this.turnIndex = meta.turnIndex;
        const nextUnit = this.combatants.get(actorId);
        this._beginTurnForUnit(nextUnit, meta);
      },
      onEncounterEnded: (outcome) => {
        this.inCombat = false;
        this.log(
          `战斗结束：${outcome?.winnerFaction === 'party' ? '敌军溃败，峡谷重归寂静。' : '小队力竭倒下。'}`,
          'system',
          ICON_KEYS.SWORD
        );
      }
    });
  }

  /**
   * Switchable 4-Tier Commercial Difficulty System (story / balanced / tactician / honour)
   */
  setDifficulty(modeId = 'balanced', { silent = false } = {}) {
    const cfg = resolveDifficultyConfig(modeId);
    this.difficultyMode = cfg.id;
    this.difficultyConfig = cfg;
    this.ironmanSingleSave = Boolean(cfg.singleSaveIronman);

    if (cfg.unlimitedShortRests) {
      this.shortRestsRemaining = Math.max(this.shortRestsRemaining, 99);
    } else if (this.shortRestsRemaining > 2) {
      this.shortRestsRemaining = cfg.shortRestsPerLongRest || 2;
    }

    for (const unit of this.combatants.values()) {
      this._applyDifficultyProfileToUnit(unit);
    }

    if (!silent) {
      this.log(
        `游戏难度已切换为【${cfg.name} (${cfg.enName})】${this.ironmanSingleSave ? ' [单存档铁人模式已锁定]' : ''}：${cfg.description}`,
        'system',
        ICON_KEYS.SCROLL
      );
    }
    return cfg;
  }

  _applyDifficultyProfileToUnit(unit) {
    if (!unit || typeof unit !== 'object') return;
    const cfg = this.difficultyConfig;
    if (typeof unit._baseMaxHp !== 'number' || unit._baseMaxHp <= 0) {
      unit._baseMaxHp = Number(unit.maxHp) || 10;
    }

    if (unit.faction === 'hostile') {
      const hpRatio = unit.maxHp > 0 ? Math.min(1, Math.max(0, unit.hp / unit.maxHp)) : 1;
      const scaledMaxHp = Math.max(1, Math.round(unit._baseMaxHp * cfg.enemyHpMultiplier));
      unit.maxHp = scaledMaxHp;
      unit.hp = unit.hp > 0 ? Math.max(1, Math.round(scaledMaxHp * hpRatio)) : 0;
      unit._difficultyAcBonus = cfg.enemyAcBonus;
      unit._difficultySaveBonus = cfg.enemySaveBonus;
      unit._narrativeBlessingBonus = 0;
    } else {
      unit._difficultyAcBonus = 0;
      unit._difficultySaveBonus = 0;
      unit._narrativeBlessingBonus = cfg.partyCheckBonus || 0;
    }

    initializeUnitPoiseV10(unit, this.difficultyMode);
  }

  setTerrainCallbacks({
    getElevationAt,
    isDifficultTerrainAt,
    getCoverBetween,
    getFloorIdAt,
    checkPathBlocked,
    spatialWorld
  } = {}) {
    if (typeof getElevationAt === 'function') this._customElevationFn = getElevationAt;
    if (typeof isDifficultTerrainAt === 'function') this._customDifficultFn = isDifficultTerrainAt;
    if (typeof getCoverBetween === 'function') this._customCoverFn = getCoverBetween;
    if (typeof getFloorIdAt === 'function') this._customFloorFn = getFloorIdAt;
    if (typeof checkPathBlocked === 'function') this._customPathBlockedFn = checkPathBlocked;
    if (spatialWorld !== undefined) this.spatialWorld = spatialWorld;
  }

  getElevationAt(x, z, fallbackY = 0) {
    if (typeof this._customElevationFn === 'function') {
      const val = Number(this._customElevationFn(x, z));
      if (!Number.isNaN(val)) return val;
    }
    if (this.spatialWorld && typeof this.spatialWorld.querySupport === 'function') {
      const hit = this.spatialWorld.querySupport({
        x: Number(x) || 0,
        z: Number(z) || 0,
        feetY: Number(fallbackY) || 0,
        radius: 0.35,
        height: 1.8,
        currentFloorId: 0,
        domainId: 0,
        maxStepUp: 1.3,
        maxSnapDown: 4.0,
        locomotion: 'walk'
      });
      if (hit && Number.isFinite(hit.surfaceY)) {
        return Number(hit.surfaceY);
      }
    }
    return fallbackY;
  }

  getFloorIdAt(x, y, z, fallbackFloorId = 0) {
    const safeFallback = Number.isInteger(fallbackFloorId) ? fallbackFloorId : 0;
    if (typeof this._customFloorFn === 'function') {
      const resolved = this._customFloorFn(x, y, z, safeFallback);
      if (Number.isInteger(resolved)) return resolved;
    }
    if (this.spatialWorld && typeof this.spatialWorld.querySupport === 'function') {
      const hit = this.spatialWorld.querySupport({
        x: Number(x) || 0,
        z: Number(z) || 0,
        feetY: Number(y) || 0,
        radius: 0.35,
        height: 1.8,
        currentFloorId: safeFallback,
        domainId: 0,
        maxStepUp: 1.3,
        maxSnapDown: 2.5,
        locomotion: 'walk'
      });
      if (hit && Number.isInteger(hit.floorId)) {
        return hit.floorId;
      }
    }
    return safeFallback;
  }

  distance2D(a, b) {
    const dx = (Number(a.x) || 0) - (Number(b.x) || 0);
    const dz = (Number(a.z) || 0) - (Number(b.z) || 0);
    return Math.hypot(dx, dz);
  }

  distance3D(a, b) {
    const dx = (Number(a.x) || 0) - (Number(b.x) || 0);
    const dy = (Number(a.y) || 0) - (Number(b.y) || 0);
    const dz = (Number(a.z) || 0) - (Number(b.z) || 0);
    return Math.hypot(dx, dy, dz);
  }

  getUnitFootprintRadius(unitOrId, fallbackRadius = 0.65) {
    const unit = typeof unitOrId === 'string' ? this.combatants.get(unitOrId) : unitOrId;
    return resolveEntityFootprintRadius(unit, fallbackRadius);
  }

  surfaceDistance2D(a, b, radiusA = 0, radiusB = 0) {
    const raw = this.distance2D(a?.position || a, b?.position || b);
    const rA = radiusA > 0 ? radiusA : a?.position ? resolveEntityFootprintRadius(a, 0.65) : 0;
    const rB = radiusB > 0 ? radiusB : b?.position ? resolveEntityFootprintRadius(b, 0.65) : 0;
    return Math.max(0, raw - rA - rB);
  }

  getEffectiveMeleeReach(attacker, target = null, weapon = null, baseOverride = null) {
    const wpn = weapon || attacker?.meleeWeapon || null;
    const baseRange = Math.max(
      1.8,
      Number(baseOverride) || 0,
      Number(wpn?.range) || 1.8,
      Number(attacker?.equippedWeaponCombatProfile?.rangeMeters) <= 4.5
        ? Number(attacker?.equippedWeaponCombatProfile?.rangeMeters) || 0
        : 0
    );
    const targetFootprint = target ? resolveEntityFootprintRadius(target, 0.65) : 0;
    const attackerFootprint = attacker ? resolveEntityFootprintRadius(attacker, 0.65) : 0.65;
    return Number((baseRange + targetFootprint + Math.max(0, attackerFootprint - 0.65)).toFixed(3));
  }

  solveMeleeEngagementPosition(attackerOrId, targetOrId, options = {}) {
    const attacker = typeof attackerOrId === 'string' ? this.combatants.get(attackerOrId) : attackerOrId;
    const target = typeof targetOrId === 'string' ? this.combatants.get(targetOrId) : targetOrId;
    if (!attacker || !target) return null;
    const solved = solveMeleeEngagementStandoff(attacker, target, options);
    const groundY = this.getElevationAt(solved.stopPosition.x, solved.stopPosition.z, attacker.position?.y ?? 0);
    solved.stopPosition.y = Number(groundY.toFixed(3));
    return solved;
  }

  _preventCombatantBodyClipping(movingUnit, candidateDest, engagedTarget = null, weaponReachMargin = null) {
    if (!movingUnit || !candidateDest) return candidateDest;
    const moverR = resolveEntityFootprintRadius(movingUnit, 0.65);
    let outX = Number(candidateDest.x) || 0;
    let outZ = Number(candidateDest.z) || 0;

    for (const other of this.combatants.values()) {
      if (!other || other.id === movingUnit.id || other.hp <= 0) continue;
      const otherR = resolveEntityFootprintRadius(other, 0.65);
      const isEngaged = engagedTarget && other.id === engagedTarget.id;
      const margin = isEngaged
        ? weaponReachMargin !== null && weaponReachMargin !== undefined
          ? Math.max(0.18, Number(weaponReachMargin) || 0.42)
          : 0.42
        : 0.12;
      const minAllowedDist = moverR + otherR + margin;

      const ox = Number(other.position?.x) || 0;
      const oz = Number(other.position?.z) || 0;
      let dx = outX - ox;
      let dz = outZ - oz;
      const dist = Math.hypot(dx, dz);

      if (dist < minAllowedDist - 1e-4) {
        // Project back along approach ray from other.position -> movingUnit.position so character never enters torso
        let rayX = (Number(movingUnit.position?.x) || 0) - ox;
        let rayZ = (Number(movingUnit.position?.z) || 0) - oz;
        const rayLen = Math.hypot(rayX, rayZ);
        if (rayLen > 1e-4) {
          dx = rayX / rayLen;
          dz = rayZ / rayLen;
        } else if (dist > 1e-4) {
          dx /= dist;
          dz /= dist;
        } else {
          dx = 0;
          dz = -1;
        }
        outX = Number((ox + dx * minAllowedDist).toFixed(3));
        outZ = Number((oz + dz * minAllowedDist).toFixed(3));
      }
    }

    const outY = this.getElevationAt(outX, outZ, candidateDest.y ?? movingUnit.position?.y ?? 0);
    return { x: outX, y: outY, z: outZ };
  }

  _resolveActionDefinition(actor, actionId, explicitActionDef = null) {
    if (explicitActionDef && typeof explicitActionDef === 'object') return explicitActionDef;
    if (SPELLS_AND_ACTIONS[actionId]) return SPELLS_AND_ACTIONS[actionId];
    const mainArt = actor?.equippedWeaponSkills?.mainHand;
    if (mainArt && mainArt.id === actionId) return mainArt;
    const offArt = actor?.equippedWeaponSkills?.offHand;
    if (offArt && offArt.id === actionId) return offArt;
    const list = actor?.abilitiesList || actor?.actionsList || null;
    if (Array.isArray(list)) {
      const found = list.find((a) => a && a.id === actionId);
      if (found) return found;
    }
    return null;
  }

  computeBossTelegraph(bossOrId, skillSpec = {}, arenaContext = {}) {
    const boss = typeof bossOrId === 'string' ? this.combatants.get(bossOrId) : bossOrId;
    return computeAdaptiveBossTelegraphSpec(boss, skillSpec, arenaContext);
  }

  log(text, category = 'combat', icon = ICON_KEYS.SWORD) {
    const entry = {
      round: this.round,
      category,
      icon,
      text
    };
    this.logs.push(entry);
    if (typeof this.onCombatLog === 'function') {
      this.onCombatLog(entry);
    }
    return entry;
  }

  addSurface({
    id = null,
    type = 'grease',
    x = 0,
    y = 0,
    z = 0,
    radius = 3.0,
    turnsRemaining = 4,
    ownerId = null
  } = {}) {
    const surf = {
      id: id || `surf_${type}_${this.surfaces.length + 1}_${this.round}`,
      type,
      x,
      y,
      z,
      radius,
      turnsRemaining,
      ownerId
    };
    if (arguments[0]?.grantsCoverState) {
      surf.grantsCoverState = arguments[0].grantsCoverState;
    }
    this.surfaces.push(surf);
    return surf;
  }

  setWeatherState(weather = 'clear') {
    this.weatherState = weather || 'clear';
    const isNightEclipse =
      weather === 'night' || weather === 'eclipse' || weather === 'demon_eclipse' || weather === 'blood_eclipse';
    for (const u of this.combatants.values()) {
      u._ambientNightOrEclipse = isNightEclipse;
    }
    return this.weatherState;
  }

  addCoverObstacle({ id = null, x = 0, y = 0, z = 0, radius = 1.25, coverType = 'half', label = '石质矮墙掩体' } = {}) {
    const obs = {
      id: id || `cover_obs_${this.coverObstacles.length + 1}`,
      x: Number(x) || 0,
      y: Number(y) || 0,
      z: Number(z) || 0,
      radius: Number(radius) || 1.25,
      coverType: coverType === 'three_quarters' ? 'three_quarters' : 'half',
      label
    };
    this.coverObstacles.push(obs);
    return obs;
  }

  evaluateSpatialTacticalModifiers(attacker, defender, options = {}) {
    return evaluateSpatialTacticalModifiers(attacker, defender, {
      combatants: this.combatants,
      surfaces: this.surfaces,
      coverObstacles: this.coverObstacles,
      getCoverBetween: this._customCoverFn,
      ...options
    });
  }

  getSurfacesAt(x, z) {
    return this.surfaces.filter((s) => this.distance2D({ x, z }, s) <= s.radius);
  }

  isDifficultTerrain(x, z) {
    if (typeof this._customDifficultFn === 'function' && this._customDifficultFn(x, z)) {
      return true;
    }
    return this.getSurfacesAt(x, z).some((s) => s.type === 'grease' || s.type === 'ice');
  }

  /**
   * Start tactical turn-based encounter (applies V10 Difficulty, Poise/Weaknesses, Meal & Guild Initiative)
   */
  startEncounter(units = [], initialSurfaces = [], mountContext = null) {
    this.combatants.clear();
    this.lastVfxEvents = [];
    this.ecologicalHarvestDrops = [];
    this.mountTacticalState = {
      activeMountType: null,
      riderId: null,
      roadBreakoutAvailable: false,
      escapedViaMountedBreakout: false,
      packBeastActive: false,
      packBeastName: null,
      packBeastSafePerimeterPos: null,
      packSupplyChargesRemaining: 0,
      aerialMountActive: false,
      vfxEvents: []
    };
    this.surfaces = initialSurfaces.map((s, idx) => ({
      id: s.id || `init_surf_${idx}`,
      turnsRemaining: s.turnsRemaining ?? 99,
      ...s
    }));
    this.round = 1;
    this.inCombat = true;

    const initEntries = [];
    for (const unit of units) {
      syncCombatantMovementBudget(unit);
      this.combatants.set(unit.id, unit);
      this._applyDifficultyProfileToUnit(unit);
      unit.reaction = hasCondition(unit, 'stagger_break') ? 0 : 1;
      unit._lagrangeRerollsUsed = 0;
      unit._undyingNightwatchUsed = false;
      unit._grandmasterPursuitUsedThisTurn = false;
      unit._ambientNightOrEclipse =
        this.weatherState === 'night' ||
        this.weatherState === 'eclipse' ||
        this.weatherState === 'demon_eclipse' ||
        Boolean(unit.isNightOrEclipse);

      const v10Mods = evaluateUnitV10CombatModifiers(unit);
      const dexMod = getAbilityMod(unit.abilities.DEX);
      const extraInit =
        (Number(unit.initiativeBonus) || 0) +
        v10Mods.totals.initiativeBonus +
        (Number(unit._narrativeBlessingBonus) || 0);
      const roll = this.roller.rollD20({ modifier: dexMod + extraInit });
      if ((Number(v10Mods.setBonus?.shieldOverloadTempHp) || 0) > 0) {
        unit.tempHp = Math.max(unit.tempHp || 0, Number(v10Mods.setBonus.shieldOverloadTempHp));
      }
      unit.initiative = roll.total;
      initEntries.push({
        id: unit.id,
        initiative: roll.total,
        dex: unit.abilities.DEX
      });
    }

    initEntries.sort((a, b) => b.initiative - a.initiative || b.dex - a.dex);
    this.turnOrder = initEntries.map((e) => e.id);
    this.turnIndex = 0;

    this.log(
      `先攻掷骰完毕（难度：${this.difficultyConfig.name}），战斗展开：${this.turnOrder
        .map((id) => {
          const u = this.combatants.get(id);
          return `${u.name}(${u.initiative})`;
        })
        .join(' -> ')}`,
      'system',
      ICON_KEYS.SWORD
    );

    this.turnCoordinator.beginEncounter({
      turnOrder: this.turnOrder,
      round: this.round,
      initialTurnIndex: 0
    });
    this.round = this.turnCoordinator.round;
    this.turnIndex = this.turnCoordinator.turnIndex;
    if (mountContext && typeof mountContext === 'object') {
      this.applyMountAndPackBeastTacticalEffects(mountContext);
    }
    return this.getStateSnapshot();
  }

  getActiveCombatant() {
    if (!this.inCombat || this.turnOrder.length === 0) return null;
    return this.combatants.get(this.turnOrder[this.turnIndex]) || null;
  }

  _beginTurnForUnit(unit, turnMeta = null) {
    if (!unit) return;
    syncCombatantMovementBudget(unit);
    const isBroken = hasCondition(unit, 'stagger_break');

    // Reset BG3 Per-Turn Economy (Stagger-Broken targets lose their reaction!)
    unit.action = 1;
    unit.bonusAction = 1;
    unit.reaction = isBroken ? 0 : 1;
    unit.acBonusTemp = 0;
    unit._bloodlustActionGrantedThisTurn = false;
    unit._grandmasterPursuitUsedThisTurn = false;
    unit._turnDamageDealtLedger = 0;
    unit._turnLedgerStamp = `${this.round}:${this.turnIndex}`;
    unit._activeTurnId = turnMeta?.turnId || this.turnCoordinator?.getCurrentTurnId?.() || null;
    unit._activeTurnEpoch = turnMeta?.turnEpoch || this.turnCoordinator?.getCurrentTurnEpoch?.() || 0;
    if (unit.activeWeaponOil && typeof unit.activeWeaponOil.turnsRemaining === 'number') {
      unit.activeWeaponOil.turnsRemaining -= 1;
      if (unit.activeWeaponOil.turnsRemaining <= 0) unit.activeWeaponOil = null;
    }
    if (unit.activeBardicSongBuff && typeof unit.activeBardicSongBuff.turnsRemaining === 'number') {
      unit.activeBardicSongBuff.turnsRemaining -= 1;
      if (unit.activeBardicSongBuff.turnsRemaining <= 0) unit.activeBardicSongBuff = null;
    }
    removeCondition(unit, 'shielded_reaction');
    unit.disengaged = false;

    if (unit.isBoss || unit.sizeCategory === 'boss') {
      unit.legendaryActionsRemaining = isBroken ? 0 : Number(unit.maxLegendaryActions || this.difficultyConfig.bossLegendaryActions || 0);
    }

    // Native Meal Buff + Guild Rank + Affix/Rune/Set Movement Speed integration
    const v10Mods = evaluateUnitV10CombatModifiers(unit);
    const mountedFeatSpeed =
      (unit.mountedOn || hasCondition(unit, 'mounted_combat_stance')) && unit.featFlags?.mountedSpeedBonusMeters
        ? Number(unit.featFlags.mountedSpeedBonusMeters) || 0
        : 0;
    const roundOnePathfinderBonus =
      this.round === 1 && unit.featFlags?.roundOneRushMoveBonusM
        ? Number(unit.featFlags.roundOneRushMoveBonusM) || 0
        : 0;
    const mountMoveBonus =
      (hasCondition(unit, 'mounted_combat_stance') ? 3.0 : 0) +
      (hasCondition(unit, 'warhorse_charge_primed') ? 4.5 : 0) +
      (hasCondition(unit, 'bloodlust_wardrum_rush') ? 3.5 : 0) +
      mountedFeatSpeed +
      roundOnePathfinderBonus;
    const effectiveBaseMove = Math.max(0, (Number(unit.baseMoveSpeed) || 9.0) + v10Mods.totals.moveSpeedBonus + mountMoveBonus);
    const slowed = (hasCondition(unit, 'slowed_frost') ? 3.0 : 0) + (hasCondition(unit, 'blighted_soul_chill') ? 3.0 : 0);
    const pinnedFactor = (hasCondition(unit, 'pinned') || hasCondition(unit, 'partial_petrification_slow')) ? 0.5 : 1.0;
    unit.moveRemaining = Number(Math.max(0, (effectiveBaseMove - slowed) * pinnedFactor).toFixed(2));

    // V18 Set 13 (set_golden_country_gourmet) 4-Piece Bonus: Stew Aroma Ally Heal Aura at turn start
    if (unit.hp > 0 && v10Mods.setBonus?.stewAromaAllyHealDice) {
      const aromaRad = Number(v10Mods.setBonus.stewAromaRadiusM) || 4.5;
      const healedAllies = [];
      for (const ally of this.combatants.values()) {
        if (ally.hp > 0 && ally.hp < ally.maxHp && ally.faction === unit.faction && this.distance2D(unit.position, ally.position) <= aromaRad) {
          const hAmt = this._applyHeal(ally, this.roller.rollFormula(v10Mods.setBonus.stewAromaAllyHealDice).total);
          if (hAmt > 0) healedAllies.push(`${ally.name}(+${hAmt})`);
        }
      }
      if (healedAllies.length > 0) {
        this.log(`【黄金乡百味食神】${unit.name} 背负精金铁锅飘散浓郁炖肉香气，恢复周围友军生命：${healedAllies.join('、')}。`, 'heal', ICON_KEYS.HEAL);
      }
    }

    if (unit.hp <= 0 || hasCondition(unit, 'paralyzed') || hasCondition(unit, 'asleep')) {
      unit.action = 0;
      unit.bonusAction = 0;
      unit.reaction = 0;
      unit.moveRemaining = 0;
    } else if (hasCondition(unit, 'prone')) {
      const standCost = Number((effectiveBaseMove * 0.5).toFixed(2));
      unit.moveRemaining = Math.max(0, Number((unit.moveRemaining - standCost).toFixed(2)));
      removeCondition(unit, 'prone');
      this.log(`${unit.name} 消耗半数移动力从地面撑起身来。`, 'status', ICON_KEYS.BOOT);
    }

    if (isBroken) {
      unit._recoverPoiseOnTurnEnd = true;
    }

    // Apply start-of-turn hazards (Cloud of Daggers, Fire surface, Spirit Guardians aura)
    if (unit.hp > 0) {
      this._processStartOfTurnHazards(unit);
    }
  }

  _processStartOfTurnHazards(unit) {
    if (!unit || shouldProtectFriendlyEntityFromHarm(unit)) return;
    const hereSurfaces = this.getSurfacesAt(unit.position.x, unit.position.z);
    for (const surf of hereSurfaces) {
      if (surf.type === 'daggers') {
        const dmg = this.roller.rollFormula('4d4');
        this.log(`旋转的《匕首之云》割裂 ${unit.name}，造成 ${dmg.total} 点挥砍伤害。`, 'hazard', ICON_KEYS.SWORD);
        this._applyDamage(unit, dmg.total, 'Slashing', surf.ownerId);
      } else if (surf.type === 'fire' || surf.type === 'oil_inferno' || surf.type === 'raging_fire') {
        if (!unit.featFlags?.immuneToFriendlyElementalSurfaces) {
          const dmg = this.roller.rollFormula(surf.type === 'fire' ? '1d4' : '2d4');
          this.log(`脚下烈焰火海灼烧 ${unit.name}，造成 ${dmg.total} 点火焰伤害。`, 'hazard', ICON_KEYS.FIREBALL);
          this._applyDamage(unit, dmg.total, 'Fire', surf.ownerId);
        }
      } else if (surf.type === 'electrified_water') {
        const uV10 = evaluateUnitV10CombatModifiers(unit);
        if (!unit.featFlags?.immuneToFriendlyElementalSurfaces && !uV10.setBonus?.electrifiedWaterImmunity) {
          const dmg = this.roller.rollFormula('2d4');
          this.log(`高压带电积水传导麻痹 ${unit.name}，造成 ${dmg.total} 点闪电伤害。`, 'hazard', ICON_KEYS.LIGHTNING);
          this._applyDamage(unit, dmg.total, 'Lightning', surf.ownerId);
        }
      } else if (surf.type === 'shattered_ice') {
        addCondition(unit, 'sundered_armor', 1, surf.ownerId);
      } else if (surf.type === 'necrotic_miasma' || surf.type === 'poison_cloud') {
        const dmg = this.roller.rollFormula('1d6');
        addCondition(unit, surf.type === 'poison_cloud' ? 'poisoned' : 'blighted_soul_chill', 1, surf.ownerId);
        this._applyDamage(unit, dmg.total, surf.type === 'poison_cloud' ? 'Poison' : 'Necrotic', surf.ownerId);
      } else if (surf.type === 'consecrated_ground') {
        if (unit.faction === 'party') {
          const h = this._applyHeal(unit, this.roller.rollFormula('1d6+2').total);
          if (h > 0) this.log(`神圣涤罪净土沐浴 ${unit.name}，恢复 ${h} 点生命值。`, 'heal', ICON_KEYS.HEAL);
        } else if (unit.creatureArchetype === 'undead' || unit.creatureArchetype === 'abyss_cultist') {
          const b = this.roller.rollFormula('2d6').total;
          this._applyDamage(unit, b, 'Radiant', surf.ownerId);
        }
      } else if (surf.type === 'cinder_fissure') {
        const dmg = this.roller.rollFormula('1d8');
        this.log(`黑曜余烬熔裂带灼刺 ${unit.name}，造成 ${dmg.total} 点火焰伤害。`, 'hazard', ICON_KEYS.FIREBALL);
        this._applyDamage(unit, dmg.total, 'Fire', surf.ownerId);
      } else if (surf.type === 'deathfog' && unit.creatureArchetype !== 'undead') {
        const dmg = this.roller.rollFormula('1d6');
        addCondition(unit, 'blighted_soul_chill', 1, surf.ownerId);
        this.log(`冥钟摄魂死雾侵蚀 ${unit.name}，造成 ${dmg.total} 点寒冷黯蚀伤害并冻结生机。`, 'hazard', ICON_KEYS.MISTY);
        this._applyDamage(unit, dmg.total, 'Necrotic', surf.ownerId);
      } else if (surf.type === 'blackpowder_smoke' && unit.faction === 'party') {
        addCondition(unit, 'blinded_blackpowder', 1, surf.ownerId);
      }
    }

    // Check hostile Spirit Guardians aura (4.5m)
    for (const other of this.combatants.values()) {
      if (
        other.hp > 0 &&
        other.faction !== unit.faction &&
        other.concentratingOn?.spellId === 'spirit_guardians' &&
        this.distance2D(unit.position, other.position) <= 4.5
      ) {
        unit.moveRemaining = Number((unit.moveRemaining * 0.5).toFixed(2));
        const dc = getSpellSaveDC(other);
        const save = this._rollSave(unit, 'WIS', dc);
        const raw = this.roller.rollFormula('3d8').total;
        const finalDmg = save.success ? Math.floor(raw / 2) : raw;
        this.log(
          `${other.name} 周身的《灵体卫士》审讯 ${unit.name}（感知豁免 ${save.total} vs DC ${dc}），造成 ${finalDmg} 点光耀伤害并令其步履迟滞。`,
          'spell',
          ICON_KEYS.CHALICE
        );
        this._applyDamage(unit, finalDmg, 'Radiant', other.id);
      }
    }
  }

  getCurrentTurnId() {
    return this.turnCoordinator ? this.turnCoordinator.getCurrentTurnId() : null;
  }

  getCurrentTurnEpoch() {
    return this.turnCoordinator ? this.turnCoordinator.getCurrentTurnEpoch() : 0;
  }

  isTurnCurrent(turnIdOrEpoch) {
    return this.turnCoordinator ? this.turnCoordinator.isTurnCurrent(turnIdOrEpoch) : false;
  }

  suspendTurnForReaction(options = {}) {
    return this.turnCoordinator.suspendForReaction(options);
  }

  openReactionWindow(options = {}) {
    return this.turnCoordinator.openReactionWindow(options);
  }

  resumeTurnAfterReaction(reactionId = null, resolution = {}) {
    return this.turnCoordinator.resumeAfterReaction(reactionId, resolution);
  }

  resolveReactionWindow(reactionId = null, resolution = {}) {
    return this.turnCoordinator.resolveReactionWindow(reactionId, resolution);
  }

  _processEndOfTurnForUnit(current) {
    if (!current) return;
    if (hasCondition(current, 'paralyzed')) {
      const cond = current.conditions.find((c) => c.id === 'paralyzed');
      const caster = cond?.sourceId ? this.combatants.get(cond.sourceId) : null;
      const dc = caster ? getSpellSaveDC(caster) : 13;
      const save = this._rollSave(current, 'WIS', dc);
      if (save.success) {
        removeCondition(current, 'paralyzed');
        this.log(`${current.name} 在回合结束挣脱了《人类定身术》的束缚（感知豁免 ${save.total} vs DC ${dc}）。`, 'status', ICON_KEYS.EYE);
      }
    }

    if (current.dippedWeapon) {
      current.dippedWeapon.turnsLeft -= 1;
      if (current.dippedWeapon.turnsLeft <= 0) {
        current.dippedWeapon = null;
      }
    }
    if (current.activeWeaponOil && typeof current.activeWeaponOil.turnsLeft === 'number') {
      current.activeWeaponOil.turnsLeft -= 1;
      if (current.activeWeaponOil.turnsLeft <= 0) {
        current.activeWeaponOil = null;
      }
    }

    const hadBreak = hasCondition(current, 'stagger_break');
    current.conditions = (current.conditions || [])
      .map((c) => (typeof c.turns === 'number' ? { ...c, turns: c.turns - 1 } : c))
      .filter((c) => c.turns === undefined || c.turns > 0);

    if (hadBreak && (current._recoverPoiseOnTurnEnd || !hasCondition(current, 'stagger_break'))) {
      removeCondition(current, 'stagger_break');
      current._recoverPoiseOnTurnEnd = false;
      current.poise = current.maxPoise || 45;
      if (current.hp > 0) {
        this.log(`${current.name} 从【破防失衡】中重整架势，韧性恢复至 ${current.poise}/${current.maxPoise}。`, 'status', ICON_KEYS.SHIELD);
      }
    }

    // Honour / Tactician Mode: Boss Legendary Action after a party member finishes their turn!
    if (current.faction === 'party' && this.difficultyConfig.bossLegendaryActions > 0) {
      this._maybeTriggerBossLegendaryAction(current);
    }
  }

  /**
   * Single-Writer Turn Advancement shared by Player and AI.
   * Rejects duplicate commits for the same turnId / turnEpoch and blocks while reaction windows are pending.
   */
  advanceTurnOnce(options = {}) {
    if (!this.inCombat || this.turnOrder.length === 0) {
      const coordRes = this.turnCoordinator.advanceTurnOnce(options);
      return {
        ...coordRes,
        snapshot: this.getStateSnapshot()
      };
    }

    // Sync coordinator if external test mutated engine.inCombat / turnOrder / turnIndex directly
    if (!this.turnCoordinator.inCombat && this.inCombat) {
      this.turnCoordinator.beginEncounter({
        turnOrder: this.turnOrder,
        round: Math.max(1, this.round || 1),
        initialTurnIndex: this.turnIndex
      });
    }

    const res = this.turnCoordinator.advanceTurnOnce(options);
    this.inCombat = this.turnCoordinator.inCombat;
    this.round = this.turnCoordinator.round;
    this.turnIndex = this.turnCoordinator.turnIndex;
    return {
      ...res,
      snapshot: this.getStateSnapshot()
    };
  }

  /**
   * Advance turn via the single-writer TurnProgressionCoordinator (preserving legacy return snapshot).
   */
  endTurn(options = {}) {
    if (!this.inCombat || this.turnOrder.length === 0) return this.getStateSnapshot();
    const isUnscoped = !options?.expectedTurnId && !options?.expectedTurnEpoch;
    this.advanceTurnOnce({
      ...options,
      reason: options?.reason || 'end_turn',
      isLegacyUnscopedEndTurn: isUnscoped
    });
    return this.getStateSnapshot();
  }

  _maybeTriggerBossLegendaryAction(triggeringPartyUnit) {
    for (const boss of this.combatants.values()) {
      if (
        boss.hp > 0 &&
        boss.faction === 'hostile' &&
        (boss.isBoss || boss.sizeCategory === 'boss') &&
        (boss.legendaryActionsRemaining || 0) > 0 &&
        !hasCondition(boss, 'stagger_break') &&
        !hasCondition(boss, 'paralyzed') &&
        !hasCondition(boss, 'asleep')
      ) {
        const partyTargets = Array.from(this.combatants.values()).filter((u) => u.hp > 0 && u.faction === 'party');
        if (partyTargets.length === 0) return;
        const chosen =
          triggeringPartyUnit && triggeringPartyUnit.hp > 0 && this.distance2D(boss.position, triggeringPartyUnit.position) <= Math.max(18.0, this.getUnitFootprintRadius(boss) * 4.0)
            ? triggeringPartyUnit
            : partyTargets[0];

        boss.legendaryActionsRemaining -= 1;
        const dist = this.distance2D(boss.position, chosen.position);
        const bossMeleeReach = this.getEffectiveMeleeReach(boss, chosen, boss.meleeWeapon, 2.0);
        if (dist <= bossMeleeReach + 0.35) {
          this.log(
            `【传奇动作 Legendary Action】${boss.name} 在回合间隙发动《烬冠断罪反击》（剩余传奇动作 ${boss.legendaryActionsRemaining}）！`,
            'reaction',
            ICON_KEYS.SKULL
          );
          this._resolveWeaponAttack(boss, chosen, boss.meleeWeapon);
        } else {
          const pulseRoll = this.roller.rollFormula('2d6+3');
          const dealt = this._applyDamage(chosen, pulseRoll.total, 'Force', boss.id);
          this.log(
            `【传奇动作 Legendary Action】${boss.name} 迸发《逆铭裂空冲击》轰中 ${chosen.name}，造成 ${dealt} 点力场伤害（剩余传奇动作 ${boss.legendaryActionsRemaining}）！`,
            'reaction',
            ICON_KEYS.SKULL
          );
        }
        break;
      }
    }
  }

  _tickSurfacesOnNewRound() {
    this.surfaces = this.surfaces
      .map((s) => ({ ...s, turnsRemaining: s.turnsRemaining - 1 }))
      .filter((s) => s.turnsRemaining > 0);
  }

  _evaluateLiveEncounterEnd() {
    const presentFactions = new Set();
    const aliveFactions = new Set();
    for (const u of this.combatants.values()) {
      presentFactions.add(u.faction);
      if (u.hp > 0) aliveFactions.add(u.faction);
    }
    if (presentFactions.has('hostile') && !aliveFactions.has('hostile')) {
      return { ended: true, winnerFaction: 'party', winner: 'party' };
    }
    if (presentFactions.has('party') && !aliveFactions.has('party')) {
      return { ended: true, winnerFaction: 'hostile', winner: 'hostile' };
    }
    return { ended: false, winnerFaction: null, winner: null };
  }

  checkEncounterEnd() {
    if (this.turnCoordinator?._latchedEncounterOutcome?.ended) {
      const latched = this.turnCoordinator._latchedEncounterOutcome;
      return {
        ended: true,
        winnerFaction: latched.winnerFaction ?? latched.winner ?? null,
        winner: latched.winner ?? latched.winnerFaction ?? null
      };
    }
    const aliveFactions = new Set();
    for (const u of this.combatants.values()) {
      if (u.hp > 0) aliveFactions.add(u.faction);
    }
    if (!aliveFactions.has('hostile')) return { ended: true, winnerFaction: 'party', winner: 'party' };
    if (!aliveFactions.has('party')) return { ended: true, winnerFaction: 'hostile', winner: 'hostile' };
    return { ended: false, winnerFaction: null, winner: null };
  }

  /**
   * Tactical Movement with 2x Difficult Terrain cost & 1.8m Opportunity Attack triggers
   */
  _computeThreatExitFraction(start, dest, foePos, reach) {
    const sx = (Number(start.x) || 0) - (Number(foePos.x) || 0);
    const sz = (Number(start.z) || 0) - (Number(foePos.z) || 0);
    const vx = (Number(dest.x) || 0) - (Number(start.x) || 0);
    const vz = (Number(dest.z) || 0) - (Number(start.z) || 0);
    const a = vx * vx + vz * vz;
    if (a < 1e-8) return 0;
    const b = 2 * (sx * vx + sz * vz);
    const c = sx * sx + sz * sz - reach * reach;
    if (c >= 0) return 0;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return 0;
    const root = (-b + Math.sqrt(disc)) / (2 * a);
    return Math.max(0, Math.min(1, root));
  }

  _evaluateMoveObstruction(unit, start, dest, startFloorId, moveOptions = {}) {
    if (moveOptions.isBlocked === true) {
      return { blocked: true, stopT: 0, reason: '移动路径被障碍物或墙体阻挡。' };
    }

    const customCheck =
      typeof moveOptions.checkPathBlocked === 'function'
        ? moveOptions.checkPathBlocked
        : typeof this._customPathBlockedFn === 'function'
          ? this._customPathBlockedFn
          : null;
    if (customCheck) {
      const res = customCheck(start, dest, unit, startFloorId);
      if (res === true) {
        return { blocked: true, stopT: 0, reason: '移动路径被障碍物或墙体阻挡。' };
      }
      if (res && typeof res === 'object' && res.blocked) {
        return {
          blocked: true,
          stopT: typeof res.stopT === 'number' ? Math.max(0, Math.min(1, res.stopT)) : 0,
          stopPosition: res.stopPosition || null,
          floorId: Number.isInteger(res.floorId) ? res.floorId : startFloorId,
          reason: res.reason || '移动路径被障碍物或墙体阻挡。'
        };
      }
    }

    const wallBoxes = Array.isArray(moveOptions.wallColliders) ? moveOptions.wallColliders : null;
    if (wallBoxes && wallBoxes.length > 0) {
      const pad = Math.min(0.45, Math.max(0.2, this.getUnitFootprintRadius(unit, 0.35) * 0.5));
      let earliest = null;
      for (const box of wallBoxes) {
        const b = box?.bounds || box;
        const minX = Number(b?.minX ?? b?.min?.x) - pad;
        const maxX = Number(b?.maxX ?? b?.max?.x) + pad;
        const minY = Number(b?.minY ?? b?.min?.y ?? -10) - 0.05;
        const maxY = Number(b?.maxY ?? b?.max?.y ?? 20) + 0.05;
        const minZ = Number(b?.minZ ?? b?.min?.z) - pad;
        const maxZ = Number(b?.maxZ ?? b?.max?.z) + pad;
        if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minZ) || !Number.isFinite(maxZ)) {
          continue;
        }
        let tMin = 0;
        let tMax = 1;
        const probeY0 = start.y + 0.6;
        const probeY1 = dest.y + 0.6;
        const axes = [
          [start.x, dest.x - start.x, minX, maxX],
          [probeY0, probeY1 - probeY0, minY, maxY],
          [start.z, dest.z - start.z, minZ, maxZ]
        ];
        let hit = true;
        for (const [orig, dir, lo, hi] of axes) {
          if (Math.abs(dir) < 1e-7) {
            if (orig < lo || orig > hi) {
              hit = false;
              break;
            }
          } else {
            let t1 = (lo - orig) / dir;
            let t2 = (hi - orig) / dir;
            if (t1 > t2) {
              const tmp = t1;
              t1 = t2;
              t2 = tmp;
            }
            tMin = Math.max(tMin, t1);
            tMax = Math.min(tMax, t2);
            if (tMin > tMax) {
              hit = false;
              break;
            }
          }
        }
        if (hit && tMin >= 0 && tMin <= 1) {
          earliest = earliest === null ? tMin : Math.min(earliest, tMin);
        }
      }
      if (earliest !== null) {
        return {
          blocked: true,
          stopT: Math.max(0, earliest - 0.04),
          reason: '移动路径被墙体或掩体阻挡。'
        };
      }
    }

    const world = moveOptions.spatialWorld || this.spatialWorld;
    if (world) {
      const dx = dest.x - start.x;
      const dy = dest.y - start.y;
      const dz = dest.z - start.z;
      const dist3 = Math.hypot(dx, dy, dz);
      if (dist3 > 1e-4) {
        if (typeof world.sweepCapsule === 'function') {
          const hit = world.sweepCapsule(
            { x: start.x, y: start.y, z: start.z },
            { radius: 0.35, height: 1.75, skin: 0.02 },
            { x: dx, y: dy, z: dz }
          );
          if (hit && (hit.startedPenetrating || (typeof hit.toi === 'number' && hit.toi < 0.999))) {
            return {
              blocked: true,
              stopT: hit.startedPenetrating ? 0 : Math.max(0, hit.toi - 0.04),
              reason: '移动胶囊扫掠命中实体碰撞体。'
            };
          }
        } else if (typeof world.raycast === 'function') {
          const hit = world.raycast(
            { x: start.x, y: start.y + 0.6, z: start.z },
            { x: dx / dist3, y: dy / dist3, z: dz / dist3 },
            dist3
          );
          if (hit && typeof hit.distance === 'number' && hit.distance < dist3 - 0.02) {
            return {
              blocked: true,
              stopT: Math.max(0, (hit.distance - 0.35) / dist3),
              reason: '移动射线命中实体障碍物。'
            };
          }
        } else if (typeof world.hasLineOfSight === 'function' && moveOptions.checkWalkLineOfSight !== false) {
          const clear = world.hasLineOfSight(
            { x: start.x, y: start.y + 0.6, z: start.z },
            { x: dest.x, y: dest.y + 0.6, z: dest.z }
          );
          if (!clear) {
            return {
              blocked: true,
              stopT: 0,
              reason: '目标移动位置与当前起点之间无通行视线。'
            };
          }
        }
      }
    }

    return { blocked: false };
  }

  moveCombatant(unitId, targetPos, moveOptions = {}) {
    const unit = this.combatants.get(unitId);
    if (unit) {
      syncCombatantMovementBudget(unit);
    }
    const fallbackPos = unit?.position
      ? { x: Number(unit.position.x) || 0, y: Number(unit.position.y) || 0, z: Number(unit.position.z) || 0 }
      : { x: 0, y: 0, z: 0 };
    const startFloorId = unit && Number.isInteger(unit.floorId) ? unit.floorId : 0;
    const currentRem = unit ? unit.moveRemainingMeters : 0;

    if (
      !unit ||
      unit.hp <= 0 ||
      hasCondition(unit, 'paralyzed') ||
      hasCondition(unit, 'asleep') ||
      hasCondition(unit, 'unconscious')
    ) {
      return {
        ok: false,
        code: 'ACTOR_INCAPACITATED',
        actorId: String(unitId || ''),
        reason: '角色无法行动。',
        position: { ...fallbackPos },
        floorId: startFloorId,
        moveRemaining: currentRem,
        moveRemainingMeters: currentRem
      };
    }

    if (moveOptions.requireInCombat === true && !this.inCombat) {
      return {
        ok: false,
        code: 'OUT_OF_COMBAT',
        actorId: unit.id,
        reason: '当前未处于战斗回合中。',
        position: { ...fallbackPos },
        floorId: startFloorId,
        moveRemaining: unit.moveRemainingMeters,
        moveRemainingMeters: unit.moveRemainingMeters
      };
    }

    if (moveOptions.enforceTurnOrder === true && this.inCombat) {
      const active = this.getActiveCombatant();
      if (!active || active.id !== unit.id) {
        return {
          ok: false,
          code: 'NOT_ACTORS_TURN',
          actorId: unit.id,
          reason: '当前并非该角色的行动回合。',
          position: { ...fallbackPos },
          floorId: startFloorId,
          moveRemaining: unit.moveRemainingMeters,
          moveRemainingMeters: unit.moveRemainingMeters
        };
      }
    }

    if (
      !targetPos ||
      typeof targetPos !== 'object' ||
      !Number.isFinite(Number(targetPos.x)) ||
      !Number.isFinite(Number(targetPos.z))
    ) {
      return {
        ok: false,
        code: 'INVALID_DESTINATION',
        actorId: unit.id,
        reason: '无效的目标移动坐标。',
        position: { ...fallbackPos },
        floorId: startFloorId,
        moveRemaining: unit.moveRemainingMeters,
        moveRemainingMeters: unit.moveRemainingMeters
      };
    }

    const start = { ...fallbackPos };
    const rawDestY =
      targetPos.y !== undefined && Number.isFinite(Number(targetPos.y))
        ? Number(targetPos.y)
        : this.getElevationAt(targetPos.x, targetPos.z, start.y);
    const rawDest = { x: Number(targetPos.x), y: rawDestY, z: Number(targetPos.z) };
    const engagedTarget =
      moveOptions.engagedTarget ||
      (moveOptions.engagedTargetId ? this.combatants.get(moveOptions.engagedTargetId) : null);
    let dest =
      moveOptions.bypassBodyClipping === true
        ? rawDest
        : this._preventCombatantBodyClipping(unit, rawDest, engagedTarget, moveOptions.weaponReachMargin ?? null);

    const obstruction = this._evaluateMoveObstruction(unit, start, dest, startFloorId, moveOptions);
    if (obstruction.blocked) {
      if (moveOptions.clampOnBlock === true) {
        const clamped =
          obstruction.stopPosition ||
          {
            x: Number((start.x + (dest.x - start.x) * (obstruction.stopT || 0)).toFixed(3)),
            y: this.getElevationAt(
              start.x + (dest.x - start.x) * (obstruction.stopT || 0),
              start.z + (dest.z - start.z) * (obstruction.stopT || 0),
              start.y
            ),
            z: Number((start.z + (dest.z - start.z) * (obstruction.stopT || 0)).toFixed(3))
          };
        if (this.distance2D(start, clamped) >= 0.05) {
          dest =
            moveOptions.bypassBodyClipping === true
              ? clamped
              : this._preventCombatantBodyClipping(unit, clamped, engagedTarget, moveOptions.weaponReachMargin ?? null);
        } else {
          return {
            ok: false,
            code: 'PATH_BLOCKED',
            actorId: unit.id,
            reason: obstruction.reason || '移动路径被障碍物阻挡。',
            fromPos: { ...start },
            position: { ...start },
            floorId: startFloorId,
            moveRemaining: unit.moveRemainingMeters,
            moveRemainingMeters: unit.moveRemainingMeters
          };
        }
      } else {
        return {
          ok: false,
          code: 'PATH_BLOCKED',
          actorId: unit.id,
          reason: obstruction.reason || '移动路径被障碍物阻挡。',
          fromPos: { ...start },
          position: { ...start },
          floorId: startFloorId,
          moveRemaining: unit.moveRemainingMeters,
          moveRemainingMeters: unit.moveRemainingMeters
        };
      }
    }

    if (dest.y - start.y > 1.3) {
      return {
        ok: false,
        code: 'ELEVATION_EXCEEDED',
        actorId: unit.id,
        reason: '高低差超过步行攀爬上限，请使用《跳跃》或《迷踪步》登上高台。',
        fromPos: { ...start },
        position: { ...start },
        floorId: startFloorId,
        moveRemaining: unit.moveRemainingMeters,
        moveRemainingMeters: unit.moveRemainingMeters
      };
    }

    let rawDist = this.distance2D(start, dest);
    let difficult =
      this.isDifficultTerrain(dest.x, dest.z) ||
      this.isDifficultTerrain((start.x + dest.x) / 2, (start.z + dest.z) / 2);
    let moveCost = Number((rawDist * (difficult ? 2.0 : 1.0)).toFixed(2));

    if (moveCost > unit.moveRemainingMeters + 0.05) {
      if (moveOptions.clampToBudget === true && unit.moveRemainingMeters > 0.01 && moveCost > 1e-4) {
        const ratio = Math.max(0, Math.min(1, unit.moveRemainingMeters / moveCost));
        const clampedX = Number((start.x + (dest.x - start.x) * ratio).toFixed(3));
        const clampedZ = Number((start.z + (dest.z - start.z) * ratio).toFixed(3));
        const clampedY = this.getElevationAt(clampedX, clampedZ, start.y);
        dest =
          moveOptions.bypassBodyClipping === true
            ? { x: clampedX, y: clampedY, z: clampedZ }
            : this._preventCombatantBodyClipping(
                unit,
                { x: clampedX, y: clampedY, z: clampedZ },
                engagedTarget,
                moveOptions.weaponReachMargin ?? null
              );
        rawDist = this.distance2D(start, dest);
        difficult =
          this.isDifficultTerrain(dest.x, dest.z) ||
          this.isDifficultTerrain((start.x + dest.x) / 2, (start.z + dest.z) / 2);
        moveCost = Math.min(
          unit.moveRemainingMeters,
          Number((rawDist * (difficult ? 2.0 : 1.0)).toFixed(2))
        );
      } else {
        return {
          ok: false,
          code: 'INSUFFICIENT_MOVEMENT',
          actorId: unit.id,
          reason: `剩余移动力不足（需要 ${moveCost.toFixed(1)}m${difficult ? ' [困难地形 2x]' : ''}，剩余 ${unit.moveRemainingMeters.toFixed(1)}m）。`,
          fromPos: { ...start },
          position: { ...start },
          floorId: startFloorId,
          moveRemaining: unit.moveRemainingMeters,
          moveRemainingMeters: unit.moveRemainingMeters,
          requiredMoveCostMeters: moveCost
        };
      }
    }

    const triggeredConditions = [];
    return withConditionDeltaObserver(
      (delta) => triggeredConditions.push(delta),
      () => {
        // Check Opportunity Attacks before leaving 1.8m melee threat reach!
        // Broken (stagger_break), Paralyzed, or Asleep enemies have lost reaction capability and cannot trigger OA!
        const opportunityTriggers = [];
        const inSmokeEscape =
          hasCondition(unit, 'smoke_veil_escape') ||
          this.getSurfacesAt(start.x, start.z).some((s) => s.type === 'smoke_screen' || s.type === 'steam_cloud');
        if (!unit.disengaged && !inSmokeEscape && !shouldProtectFriendlyEntityFromHarm(unit)) {
          for (const foe of this.combatants.values()) {
            if (
              foe.hp > 0 &&
              !shouldProtectFriendlyEntityFromHarm(foe) &&
              foe.faction !== unit.faction &&
              foe.reaction >= 1 &&
              !hasCondition(foe, 'paralyzed') &&
              !hasCondition(foe, 'asleep') &&
              !hasCondition(foe, 'stagger_break')
            ) {
              const reach = this.getEffectiveMeleeReach(foe, unit, foe.meleeWeapon, 1.8);
              const distBefore = this.distance2D(start, foe.position);
              const distAfter = this.distance2D(dest, foe.position);
              const elevGap = Math.abs(start.y - foe.position.y);
              if (distBefore <= reach && distAfter > reach && elevGap <= 1.8) {
                const exitT = this._computeThreatExitFraction(start, dest, foe.position, reach);
                opportunityTriggers.push({ foe, reach, exitT });
              }
            }
          }
        }

        opportunityTriggers.sort((a, b) => a.exitT - b.exitT);

        const opportunityResults = [];
        for (const entry of opportunityTriggers) {
          const { foe, exitT } = entry;
          foe.reaction -= 1;
          this.log(
            `${unit.name} 未施展《撤离》便离开 ${foe.name} 的 1.8m 近战威胁区，触发 ${foe.name} 的借机攻击！`,
            'reaction',
            ICON_KEYS.SWORD
          );
          const oaRes = this._resolveWeaponAttack(foe, unit, foe.meleeWeapon, { isOpportunityAttack: true });
          opportunityResults.push({
            ...oaRes,
            attackerId: String(foe.id),
            attackerName: String(foe.name),
            hit: Boolean(oaRes.hit),
            critical: Boolean(oaRes.isCrit || oaRes.critical),
            damage: Number(oaRes.damage) || 0,
            damageType: String(oaRes.damageType || foe.meleeWeapon?.damageType || 'Physical')
          });
          if (unit.hp <= 0) {
            const rawInterceptX = Number((start.x + (dest.x - start.x) * exitT).toFixed(3));
            const rawInterceptZ = Number((start.z + (dest.z - start.z) * exitT).toFixed(3));
            const rawInterceptY = this.getElevationAt(rawInterceptX, rawInterceptZ, start.y);
            const interceptPos =
              moveOptions.bypassBodyClipping === true
                ? { x: rawInterceptX, y: rawInterceptY, z: rawInterceptZ }
                : this._preventCombatantBodyClipping(
                    unit,
                    { x: rawInterceptX, y: rawInterceptY, z: rawInterceptZ },
                    engagedTarget,
                    moveOptions.weaponReachMargin ?? null
                  );
            const interceptFloorId = this.getFloorIdAt(
              interceptPos.x,
              interceptPos.y,
              interceptPos.z,
              startFloorId
            );
            const interceptMoved = Number(this.distance2D(start, interceptPos).toFixed(2));
            const interceptCost = Math.min(
              unit.moveRemainingMeters,
              Number((interceptMoved * (difficult ? 2.0 : 1.0)).toFixed(2))
            );
            unit.position = { ...interceptPos };
            unit.floorId = interceptFloorId;
            unit.action = 0;
            unit.bonusAction = 0;
            unit.reaction = 0;
            unit.moveRemainingMeters = 0;
            addCondition(unit, 'unconscious', 99, foe.id);
            return {
              ok: true,
              actorId: unit.id,
              fromPos: { ...start },
              position: { ...unit.position },
              floorId: interceptFloorId,
              movedMeters: interceptMoved,
              moveCost: interceptCost,
              moveCostMeters: interceptCost,
              difficultTerrain: difficult,
              moveRemaining: 0,
              moveRemainingMeters: 0,
              interruptedByDowned: true,
              triggeredConditions: [...triggeredConditions],
              opportunityCount: opportunityResults.length,
              opportunityResults
            };
          }
        }

        this.turnCoordinator?.recordTurnActivity?.();
        unit.moveRemainingMeters = Math.max(0, Number((unit.moveRemainingMeters - moveCost).toFixed(2)));
        const resolvedFloorId = Number.isInteger(targetPos.floorId)
          ? targetPos.floorId
          : this.getFloorIdAt(dest.x, dest.y, dest.z, startFloorId);
        unit.position = { ...dest };
        unit.floorId = resolvedFloorId;

        // Entering Grease check
        for (const surf of this.getSurfacesAt(dest.x, dest.z)) {
          if (surf.type === 'grease' && !hasCondition(unit, 'prone') && !shouldProtectFriendlyEntityFromHarm(unit)) {
            const owner = surf.ownerId ? this.combatants.get(surf.ownerId) : null;
            const dc = owner ? getSpellSaveDC(owner) : 13;
            const save = this._rollSave(unit, 'DEX', dc);
            if (!save.success) {
              addCondition(unit, 'prone', 1, surf.ownerId);
              unit.moveRemainingMeters = 0;
              this.log(`${unit.name} 踏入黑油滑倒在地（敏捷豁免 ${save.total} vs DC ${dc}）！`, 'hazard', ICON_KEYS.DIP);
            }
          }
        }

        return {
          ok: true,
          actorId: unit.id,
          fromPos: { ...start },
          position: { ...unit.position },
          floorId: unit.floorId,
          movedMeters: Number(rawDist.toFixed(2)),
          moveCost,
          moveCostMeters: moveCost,
          difficultTerrain: difficult,
          moveRemaining: unit.moveRemainingMeters,
          moveRemainingMeters: unit.moveRemainingMeters,
          ...(triggeredConditions.length > 0 ? { triggeredConditions: [...triggeredConditions] } : {}),
          opportunityCount: opportunityResults.length,
          opportunityResults
        };
      }
    );
  }

  /**
   * Determine actual action cost accounting for Rogue's Cunning Action!
   */
  getEffectiveActionCost(unit, actionDef) {
    if (actionDef.rogueBonusAction && unit.classId === 'rogue') {
      return 'bonus';
    }
    return actionDef.actionCost;
  }

  /**
   * Consume spell slot (Supports Lv.1~6 standard leveled upcasting & Warlock Pact + Lv.11 Mystic Arcanum)
   */
  _consumeSpellSlot(caster, minLevel, requestedSlotLevel = null) {
    if (minLevel <= 0) return { ok: true, castLevel: 0 };

    if (caster.isPactMagic) {
      // Warlock Lv.11+ 6th-circle Mystic Arcanum
      if (minLevel === 6 && (caster.spellSlots?.[6] || 0) > 0) {
        caster.spellSlots[6] -= 1;
        if (this._activeTelemetry) this._activeTelemetry.consumedSpellSlotLevel = 6;
        return { ok: true, castLevel: 6 };
      }
      if (caster.pactSlots <= 0 || caster.pactSlotLevel < minLevel) {
        return { ok: false, code: 'INSUFFICIENT_SPELL_SLOT', reason: '契约法术位已耗尽（需短休恢复）或环阶不足。' };
      }
      caster.pactSlots -= 1;
      caster.spellSlots[caster.pactSlotLevel] = caster.pactSlots;
      if (this._activeTelemetry) this._activeTelemetry.consumedSpellSlotLevel = caster.pactSlotLevel;
      return { ok: true, castLevel: caster.pactSlotLevel };
    }

    const chosen = requestedSlotLevel ? Math.max(minLevel, Number(requestedSlotLevel)) : minLevel;
    const maxCircle = Math.max(9, ...Object.keys(caster.spellSlots || {}).map((k) => Number(k) || 0));
    for (let lv = chosen; lv <= maxCircle; lv += 1) {
      if ((caster.spellSlots?.[lv] || 0) > 0) {
        caster.spellSlots[lv] -= 1;
        if (this._activeTelemetry) this._activeTelemetry.consumedSpellSlotLevel = lv;
        return { ok: true, castLevel: lv };
      }
    }
    return {
      ok: false,
      code: 'INSUFFICIENT_SPELL_SLOT',
      reason: `没有可用的 ${minLevel} 环或更高环阶法术位。`
    };
  }

  /**
   * Primary entry point to execute any Tactical Action, Martial Maneuver, Cantrip, or Spell
   */
  executeAction(params = {}) {
    return this._executeCoreTacticalAction(params);
  }

  _executeCoreTacticalAction({
    actorId,
    actionId,
    targetId = null,
    targetPoint = null,
    upcastSlotLevel = null,
    useScroll = false,
    autoApproach = false,
    weaponReachMargin = null,
    itemId = null,
    itemSpec = null,
    songId = null,
    instrumentId = null,
    actionDef: customActionDef = null
  } = {}) {
    const actor = this.combatants.get(actorId);
    const rawDef = this._resolveActionDefinition(actor, actionId, customActionDef);
    const actionDef = rawDef
      ? {
          ...rawDef,
          actionCost: rawDef.actionCost || rawDef.costType || 'action',
          range:
            typeof rawDef.range === 'number'
              ? rawDef.range
              : Number.parseFloat(String(rawDef.range || '')) || (rawDef.isWeaponArt ? 2.2 : 1.8)
        }
      : null;
    if (actor) syncCombatantMovementBudget(actor);
    if (!actor) return { ok: false, code: 'INVALID_TARGET', reason: '无效的施动者。' };
    if (!actionDef) return { ok: false, code: 'UNKNOWN_ACTION', reason: '未知的战术动作。' };
    if (
      actor.hp <= 0 ||
      hasCondition(actor, 'paralyzed') ||
      hasCondition(actor, 'asleep') ||
      hasCondition(actor, 'unconscious')
    ) {
      return { ok: false, code: 'ACTOR_INCAPACITATED', reason: '失能或濒死角色无法执行动作。' };
    }

    const effectiveCost = this.getEffectiveActionCost(actor, actionDef);
    if (effectiveCost === 'action' && actor.action < 1) {
      return { ok: false, reason: '本回合标准动作（Action）已用尽。' };
    }
    if (effectiveCost === 'bonus' && actor.bonusAction < 1) {
      return { ok: false, reason: '本回合附赠动作（Bonus Action）已用尽。' };
    }
    if (effectiveCost === 'reaction' && actor.reaction < 1) {
      return { ok: false, reason: '本回合反应（Reaction）已用尽。' };
    }
    if (actionDef.moveCostMeters && actor.moveRemaining < actionDef.moveCostMeters) {
      return { ok: false, reason: `执行《${actionDef.name}》需要至少 ${actionDef.moveCostMeters}m 剩余移动力。` };
    }

    // Class resource validation before slot consumption
    if (actionId === 'act_second_wind' && (actor.classResources.secondWindCharges || 0) < 1) {
      return { ok: false, reason: '《回气》次数已用尽，需短休恢复。' };
    }
    if (actionId === 'act_action_surge' && (actor.classResources.actionSurgeCharges || 0) < 1) {
      return { ok: false, reason: '《动作如潮》已用尽，需短休恢复。' };
    }

    const target = targetId ? this.combatants.get(targetId) : null;
    if (
      target &&
      shouldProtectFriendlyEntityFromHarm(target, actor, actionDef) &&
      actionDef.attackType !== 'heal' &&
      actionDef.targetType !== 'ally' &&
      actionDef.targetType !== 'self'
    ) {
      return {
        ok: false,
        protectedFriendlyEntity: true,
        reason: `${target.name} 属于受保护的友好小生物或伙伴宠物，无法对其发动攻击或有害技能。`
      };
    }
    const isWeaponArtAction = Boolean(actionDef.isWeaponArt || String(actionId).startsWith('ws_'));
    const isMeleeLikeAction =
      actionId === 'basic_melee' ||
      actionId === 'melee_strike' ||
      actionId === 'sneak_attack' ||
      actionId === 'menacing_strike' ||
      actionId === 'cleave_strike' ||
      actionId === 'act_shove' ||
      (isWeaponArtAction && actionDef.range <= 6.5 && !String(actionId).includes('shot') && !String(actionId).includes('arrow') && !String(actionId).includes('bolt')) ||
      (actionDef.range > 0 && actionDef.range <= 2.5 && actionDef.targetType !== 'point');

    // Automatic tangent standoff rush for melee charges / dash weapon arts / autoApproach
    let approachResult = null;
    if (
      target &&
      isMeleeLikeAction &&
      (autoApproach || actionDef.isDashArt || actionDef.autoApproach || String(actionId).includes('charge') || String(actionId).includes('lunge') || String(actionId).includes('iai'))
    ) {
      const standoff = this.solveMeleeEngagementPosition(actor, target, {
        weaponRange: Math.max(actionDef.range || 1.8, Number(actor.meleeWeapon?.range) || 1.8),
        weaponReachMargin
      });
      if (standoff && !standoff.withinMeleeStrikeBand) {
        const stepDist = this.distance2D(actor.position, standoff.stopPosition);
        if (isWeaponArtAction && stepDist <= Math.max(6.5, actionDef.range + standoff.targetFootprintRadius)) {
          actor.position = { ...standoff.stopPosition };
          approachResult = { movedToStandoff: true, standoff };
        } else if (actor.moveRemaining > 0.1) {
          const ratio = Math.min(1, actor.moveRemaining / Math.max(0.01, stepDist));
          const tryDest =
            ratio >= 0.999
              ? standoff.stopPosition
              : {
                  x: actor.position.x + (standoff.stopPosition.x - actor.position.x) * ratio,
                  z: actor.position.z + (standoff.stopPosition.z - actor.position.z) * ratio
                };
          const mv = this.moveCombatant(actor.id, tryDest, {
            engagedTarget: target,
            weaponReachMargin: standoff.weaponReachMargin
          });
          approachResult = { movedToStandoff: mv.ok, moveResult: mv, standoff };
        }
      } else if (standoff && standoff.currentCenterDistance < standoff.minNonClippingDistance - 0.02) {
        actor.position = { ...standoff.stopPosition };
        approachResult = { movedToStandoff: true, pushedOutFromTorso: true, standoff };
      }
    }

    const point = targetPoint || (target ? { ...target.position } : { ...actor.position });

    // Range validation (automatically extends melee & touch reach by targetFootprintRadius!)
    const targetFootprint = target ? this.getUnitFootprintRadius(target, 0.65) : 0;
    const attackerFootprintExtra = Math.max(0, this.getUnitFootprintRadius(actor, 0.65) - 0.65);
    const baseEffectiveRange =
      actionId === 'basic_melee' || actionId === 'melee_strike'
        ? Math.max(actionDef.range, Number(actor.meleeWeapon?.range) || 1.8)
        : actionId === 'basic_ranged' || actionId === 'ranged_shot'
          ? Math.max(actionDef.range, Number(actor.rangedWeapon?.range) || 18.0)
          : actionDef.range;
    const actorTeleMult =
      actionDef.aoe && (actor.isBoss || actor.faction === 'hostile')
        ? resolveBossSizeTierProfile(actor).telegraphMultiplier
        : 1.0;
    const effectiveRange = isMeleeLikeAction
      ? Number((baseEffectiveRange + targetFootprint + attackerFootprintExtra).toFixed(3))
      : Number((baseEffectiveRange * actorTeleMult + attackerFootprintExtra + (target ? targetFootprint * 0.5 : 0)).toFixed(3));

    const isDirectionalSelfCone = actionDef.aoe?.shape === 'cone' && !targetId;
    if (effectiveRange > 0 && !isDirectionalSelfCone && actionDef.targetType !== 'self' && actionDef.targetType !== 'self_or_surface') {
      const dist = this.distance2D(actor.position, point);
      if (dist > effectiveRange + 0.35) {
        return {
          ok: false,
          reason: `目标超出《${actionDef.name}》有效交战距离（中心距 ${dist.toFixed(2)}m > 含体型有效触及 ${effectiveRange.toFixed(2)}m）。`,
          effectiveRange,
          targetFootprintRadius: targetFootprint,
          approachResult
        };
      }
    }

    // Jump elevation validation
    if (actionId === 'act_jump') {
      const strMod = Math.max(0, getAbilityMod(actor.abilities.STR));
      const maxJumpDist = 4.5 + strMod * 1.0;
      const maxClimb = (actionDef.maxVerticalStep || 2.2) + strMod * 0.3;
      const destY = targetPoint?.y !== undefined ? Number(targetPoint.y) : this.getElevationAt(point.x, point.z, actor.position.y);
      if (this.distance2D(actor.position, point) > maxJumpDist + 0.2) {
        return { ok: false, reason: `跳跃距离超出力量上限（上限 ${maxJumpDist.toFixed(1)}m）。` };
      }
      if (destY - actor.position.y > maxClimb) {
        return { ok: false, reason: `目标岩台过高（垂直落差 ${(destY - actor.position.y).toFixed(1)}m > 上限 ${maxClimb.toFixed(1)}m）。` };
      }
    }

    // Spell slot validation & consumption
    let castLevel = actionDef.level || 0;
    if (actionDef.level > 0 && !useScroll) {
      if (actionId === 'hellish_rebuke' && actor.classResources.tieflingRebukeFree > 0) {
        actor.classResources.tieflingRebukeFree -= 1;
        castLevel = 1;
      } else {
        const slotRes = this._consumeSpellSlot(actor, actionDef.level, upcastSlotLevel);
        if (!slotRes.ok) return slotRes;
        castLevel = slotRes.castLevel;
      }
    }

    this.turnCoordinator?.recordTurnActivity?.();
    // Deduct action economy
    if (effectiveCost === 'action') actor.action -= 1;
    if (effectiveCost === 'bonus') actor.bonusAction -= 1;
    if (effectiveCost === 'reaction') actor.reaction -= 1;
    if (actionDef.moveCostMeters) {
      actor.moveRemaining = Math.max(0, Number((actor.moveRemaining - actionDef.moveCostMeters).toFixed(2)));
    }

    // Concentration management: casting a new concentration spell ends any active concentration
    if (actionDef.concentration) {
      if (actor.concentratingOn) {
        this.breakConcentration(actor, `改换专注维持《${actionDef.name}》`);
      }
      actor.concentratingOn = {
        spellId: actionId,
        spellName: actionDef.name,
        targetIds: target ? [target.id] : [],
        surfaceId: null
      };
    }

    // Dispatch specific tactical resolution
    switch (actionId) {
      case 'basic_melee':
        return this._resolveMultiAttackAction(actor, target, actor.meleeWeapon, { isRanged: false });
      case 'basic_ranged':
        return this._resolveMultiAttackAction(actor, target, actor.rangedWeapon, { isRanged: true });
      case 'sneak_attack':
        return this._resolveWeaponAttack(actor, target, actor.meleeWeapon, { forceSneakCheck: true });
      case 'cleave_strike':
        return this._resolveCleave(actor, point);
      case 'menacing_strike':
        return this._resolveMenacingStrike(actor, target);
      case 'pinning_shot':
        return this._resolvePinningShot(actor, target);
      case 'act_shove':
        return this._resolveShove(actor, target);
      case 'act_dip':
        return this._resolveDip(actor);
      case 'act_jump':
        return this._resolveJump(actor, point);
      case 'act_dash': {
        const v10Mods = evaluateUnitV10CombatModifiers(actor);
        const effSpeed = (Number(actor.baseMoveSpeed) || 9.0) + v10Mods.totals.moveSpeedBonus;
        actor.moveRemaining = Number((actor.moveRemaining + effSpeed).toFixed(2));
        this.log(`${actor.name} 施展《疾走》，剩余移动距离增至 ${actor.moveRemaining.toFixed(1)}m。`, 'tactical', ICON_KEYS.BOOT);
        return { ok: true, moveRemaining: actor.moveRemaining };
      }
      case 'act_disengage':
        actor.disengaged = true;
        this.log(`${actor.name} 压低重心《撤离》，本回合脱离近战不再触发借机攻击。`, 'tactical', ICON_KEYS.BOOT);
        return { ok: true, disengaged: true };
      case 'act_hide':
        return this._resolveHide(actor);
      case 'act_second_wind':
        return this._resolveSecondWind(actor);
      case 'act_action_surge':
        actor.classResources.actionSurgeCharges -= 1;
        actor.action += 1;
        this.log(`${actor.name} 激发《动作如潮》，本回合额外获得 +1 个标准动作！`, 'tactical', ICON_KEYS.LIGHTNING);
        return { ok: true, action: actor.action };
      case 'melee_strike':
        return this._resolveMultiAttackAction(actor, target, actor.meleeWeapon, { isRanged: false });
      case 'ranged_shot':
        return this._resolveMultiAttackAction(actor, target, actor.rangedWeapon, { isRanged: true });
      case 'misty_step':
        return this._resolveMistyStep(actor, point);
      case 'act_warhorse_cavalry_charge':
        return this._resolveWarhorseCavalryCharge(actor, target);
      case 'act_mounted_road_breakout':
        return this.executeMountedRoadBreakout(actor.id);
      case 'act_pack_donkey_pannier_supply':
        return this.usePackDonkeyFieldSupply(actor.id, { recipientId: target?.id || actor.id });
      case 'act_aerial_raptor_wingblast':
        return this._resolveAerialRaptorWingblast(actor, point);
      case 'act_drink_alchemy_potion':
        return this._resolveCombatAlchemyAction(actor, itemSpec || itemId || 'potion_styptic_healing_draught', {
          target: target || actor,
          point
        });
      case 'act_apply_tactical_blade_oil':
        return this._resolveCombatAlchemyAction(actor, itemSpec || itemId || 'tactical_silver_exorcism_blade_oil', {
          target: actor,
          point
        });
      case 'act_throw_pine_resin_fire_flask':
        return this._resolveCombatAlchemyAction(actor, itemSpec || itemId || 'tactical_pine_resin_fire_flask', {
          target,
          point
        });
      case 'act_throw_smoke_escape_pellet':
        return this._resolveCombatAlchemyAction(actor, itemSpec || itemId || 'tactical_smoke_escape_pellet', {
          target,
          point
        });
      case 'act_bard_brass_horn_rally':
        return this._resolveBardicBattleSongAction(actor, songId || instrumentId || 'brass_hunting_horn_rally');
      case 'act_bard_lute_valor_ballad':
        return this._resolveBardicBattleSongAction(actor, songId || instrumentId || 'oak_lute_valor_ballad');
      case 'hostile_cinder_obsidian_fissure':
      case 'hostile_redfang_bloodlust_wardrum':
      case 'hostile_sunken_bell_soul_deathfog':
      case 'hostile_frostbone_glacial_shatter':
      case 'hostile_blackwake_buckshot_grapple':
        return this._resolveHostileDarkDomainTactic(actor, actionDef, { target, point });
      default:
        if (isWeaponArtAction) {
          return this._resolveWeaponArtExecution(actor, actionDef, { target, point, approachResult });
        }
        return this._resolveSpellExecution(actor, actionDef, { target, point, castLevel });
    }
  }

  /**
   * High-level Melee Charge / Rush & Strike Executor:
   * Automatically computes outer-contour tangent standoff (attackerRadius + targetFootprintRadius + weaponReachMargin),
   * advances character to the exact anti-clipping tangent coordinate, and executes the melee / weapon-art attack.
   */
  executeMeleeRushOrAttack({
    actorId,
    targetId,
    actionId = 'basic_melee',
    weaponReachMargin = null,
    freeChargeMovement = false,
    actionDef = null
  } = {}) {
    const actor = this.combatants.get(actorId);
    const target = this.combatants.get(targetId);
    if (!actor || !target) return { ok: false, reason: '无效的突进角色或目标。' };

    const standoff = this.solveMeleeEngagementPosition(actor, target, {
      weaponReachMargin
    });

    let moveOutcome = null;
    if (
      standoff.currentCenterDistance > standoff.effectiveWeaponReach + 0.25 ||
      standoff.currentCenterDistance < standoff.minNonClippingDistance - 0.01
    ) {
      if (freeChargeMovement || standoff.currentCenterDistance < standoff.minNonClippingDistance) {
        actor.position = { ...standoff.stopPosition };
        moveOutcome = { ok: true, position: { ...actor.position }, snappedToTangent: true };
      } else {
        moveOutcome = this.moveCombatant(actorId, standoff.stopPosition, {
          engagedTarget: target,
          weaponReachMargin: standoff.weaponReachMargin
        });
        if (!moveOutcome.ok) {
          return {
            ok: false,
            reason: moveOutcome.reason,
            standoff,
            moveOutcome
          };
        }
      }
    }

    const postCenterDist = this.distance2D(actor.position, target.position);
    const torsoPenetrationMeters = Number(
      Math.max(0, standoff.minNonClippingDistance - postCenterDist).toFixed(4)
    );

    const useCoreDirect = Boolean(
      (actionDef && !SPELLS_AND_ACTIONS[actionId]) ||
      String(actionId || '').startsWith('ws_')
    );
    const attackOutcome = useCoreDirect
      ? this._executeCoreTacticalAction({
          actorId,
          actionId,
          targetId,
          weaponReachMargin: standoff.weaponReachMargin,
          actionDef
        })
      : this.executeAction({
          actorId,
          actionId,
          targetId,
          weaponReachMargin: standoff.weaponReachMargin,
          actionDef
        });

    return {
      ...attackOutcome,
      standoff: {
        ...standoff,
        finalActorPosition: { ...actor.position },
        finalCenterDistance: Number(postCenterDist.toFixed(3)),
        torsoPenetrationMeters,
        outerContourClearance: Number((postCenterDist - standoff.minNonClippingDistance).toFixed(3))
      },
      moveOutcome
    };
  }

  _resolveWeaponArtExecution(actor, artDef, { target, point, approachResult = null } = {}) {
    const isRangedArt =
      String(artDef.id || '').includes('shot') ||
      String(artDef.id || '').includes('arrow') ||
      String(artDef.id || '').includes('bolt') ||
      (Number(artDef.range) || 0) > 6.5;
    const weapon = isRangedArt ? actor.rangedWeapon : actor.meleeWeapon;
    const chosenTarget =
      target ||
      Array.from(this.combatants.values()).find(
        (u) =>
          u.hp > 0 &&
          !shouldProtectFriendlyEntityFromHarm(u, actor, artDef) &&
          u.faction !== actor.faction &&
          this.distance2D(point, u.position) <= this.getEffectiveMeleeReach(actor, u, weapon, 2.4)
      );
    if (!chosenTarget) {
      return { ok: false, reason: `《${artDef.name || artDef.id}》未命中有效目标。` };
    }
    const baseStrike = this._resolveWeaponAttack(actor, chosenTarget, weapon, { isRanged: isRangedArt });
    let bonusArtDmg = 0;
    if (baseStrike.hit && chosenTarget.hp > 0) {
      const bonusFormula = artDef.bonusDice || (artDef.isHeavyArt ? '1d10' : '1d8');
      const bonusRoll = this.roller.rollFormula(bonusFormula, { isCrit: baseStrike.isCrit });
      bonusArtDmg = this._applyDamage(
        chosenTarget,
        bonusRoll.total,
        artDef.damageType || weapon?.damageType || 'Slashing',
        actor.id
      );
      if (artDef.poiseDamage > 0) {
        this._applyPoiseImpact(actor, chosenTarget, {
          damageType: artDef.damageType || weapon?.damageType || 'Slashing',
          basePoiseDamage: Math.max(8, Number(artDef.poiseDamage) - 16),
          isCrit: baseStrike.isCrit,
          isHeavyWeapon: Boolean(artDef.isHeavyArt)
        });
      }
    }
    const artVfxMeta = resolveSpellV19VoxelVfxAndCameraProfile(artDef, {
      castLevel: Number(artDef.level) || 0,
      isCrit: Boolean(baseStrike.isCrit)
    });
    return {
      ...baseStrike,
      ...artVfxMeta,
      weaponArtId: artDef.id,
      weaponArtName: artDef.name || artDef.id,
      damage: (Number(baseStrike.damage) || 0) + bonusArtDmg,
      approachResult
    };
  }

  /**
   * Executes a Boss adaptive telegraphed AoE skill (cleave / breath_cone / meteor_stomp / shockwave_ring)
   * using Boss size tier scaling (1.0x -> 1.8x -> 2.8x -> 4.0x) and arena-radius adaptation.
   */
  executeBossTelegraphAction({
    bossId,
    pattern = 'breath_cone',
    skillName = '巨龙焚世吐息',
    baseRadius = 3.8,
    baseLength = 6.8,
    bandWidth = 3.0,
    angleDeg = null,
    arenaRadius = null,
    arenaDiameter = null,
    targetPoint = null,
    yaw = null,
    damageDice = '5d8',
    damageType = 'Fire',
    saveAbility = 'DEX',
    halfOnSave = true,
    basePoiseDamage = 26,
    knockbackMeters = 0
  } = {}) {
    const boss = this.combatants.get(bossId);
    if (!boss || boss.hp <= 0) return { ok: false, reason: 'Boss 无法施展技能。' };

    const telegraphSpec = computeAdaptiveBossTelegraphSpec(
      boss,
      {
        pattern,
        baseRadius,
        baseLength,
        bandWidth,
        angleDeg: angleDeg ?? undefined,
        targetPoint,
        yaw: yaw ?? undefined
      },
      { arenaRadius, arenaDiameter }
    );

    const dc = getSpellSaveDC(boss);
    const sharedDmg = this.roller.rollFormula(damageDice).total;
    const victims = Array.from(this.combatants.values()).filter(
      (u) => u.hp > 0 && !shouldProtectFriendlyEntityFromHarm(u, boss) && u.faction !== boss.faction && telegraphSpec.isTargetHit(u)
    );

    const outcomes = [];
    for (const victim of victims) {
      const save = this._rollSave(victim, saveAbility, dc);
      let dealt = 0;
      if (!save.success) {
        dealt = this._applyDamage(victim, sharedDmg, damageType, boss.id);
      } else if (halfOnSave) {
        dealt = this._applyDamage(victim, Math.floor(sharedDmg * 0.5), damageType, boss.id);
      }
      const poiseRes =
        dealt > 0
          ? this._applyPoiseImpact(boss, victim, {
              damageType,
              basePoiseDamage,
              isShoveOrKnockback: Boolean(!save.success && knockbackMeters > 0)
            })
          : null;
      if (!save.success && knockbackMeters > 0 && victim.hp > 0) {
        this.applyForcedDisplacement(boss.position, victim, knockbackMeters, boss.id);
      }
      outcomes.push({
        targetId: victim.id,
        targetName: victim.name,
        saved: save.success,
        saveTotal: save.total,
        damage: dealt,
        calloutStyle: computeAdaptiveHitCalloutStyle(victim, {
          isBreak: Boolean(poiseRes?.triggeredBreak)
        })
      });
    }

    this.log(
      `${boss.name} 发动【${skillName}】（预警倍率 ${telegraphSpec.telegraphMultiplier}x，范围 ${telegraphSpec.outerRadius.toFixed(1)}m，DC ${dc}）：命中 ${outcomes.length} 名目标。`,
      'spell',
      ICON_KEYS.FIREBALL
    );

    return {
      ok: true,
      skillName,
      dc,
      telegraphSpec,
      targetsHit: outcomes.length,
      outcomes
    };
  }

  /**
   * Executes Lv.5 Martial Extra Attack (2x) and Lv.11 Fighter Improved Extra Attack (3x) automatically
   */
  _resolveMultiAttackAction(attacker, primaryTarget, weapon, { isRanged = false } = {}) {
    if (!primaryTarget) return { ok: false, reason: '未指定攻击目标。' };
    const totalStrikes = getAttacksPerActionV10(attacker);
    const wpn = weapon || (isRanged ? attacker.rangedWeapon : attacker.meleeWeapon);
    const reach = isRanged ? Number(wpn?.range || 18.0) : Math.max(1.85, Number(wpn?.range || 1.85));

    const strikeResults = [];
    let currentTarget = primaryTarget;
    let totalDamage = 0;
    let anyHit = false;
    let anyCrit = false;

    for (let strikeIdx = 1; strikeIdx <= totalStrikes; strikeIdx += 1) {
      if (!currentTarget || currentTarget.hp <= 0) {
        currentTarget = Array.from(this.combatants.values()).find(
          (u) =>
            u.hp > 0 &&
            !shouldProtectFriendlyEntityFromHarm(u, attacker) &&
            u.faction !== attacker.faction &&
            this.distance2D(attacker.position, u.position) <= (isRanged ? reach : this.getEffectiveMeleeReach(attacker, u, wpn, reach)) + 0.35
        );
        if (!currentTarget) break;
      }

      if (strikeIdx > 1) {
        this.log(
          `${attacker.name} 发动【额外攻击 第 ${strikeIdx}/${totalStrikes} 击】追斩 ${currentTarget.name}！`,
          'attack',
          ICON_KEYS.SWORD
        );
      }
      const res = this._resolveWeaponAttack(attacker, currentTarget, wpn, { isRanged });
      strikeResults.push(res);
      if (res.hit) anyHit = true;
      if (res.isCrit) anyCrit = true;
      totalDamage += Number(res.damage) || 0;
    }

    const first = strikeResults[0] || { ok: true, hit: false };
    return {
      ...first,
      ok: true,
      hit: anyHit,
      isCrit: anyCrit,
      damage: totalDamage,
      strikesExecuted: strikeResults.length,
      maxStrikes: totalStrikes,
      strikeResults
    };
  }

  /**
   * Poise / Stagger Break Helper (Reduces enemy poise, doubles on Weakness, triggers BREAK! at 0)
   */
  _applyPoiseImpact(
    attacker,
    target,
    {
      damageType = 'Physical',
      basePoiseDamage = 16,
      isCrit = false,
      isShoveOrKnockback = false,
      isHeavyWeapon = false
    } = {}
  ) {
    if (!target || target.hp <= 0) return null;
    const v10Mods = attacker ? evaluateUnitV10CombatModifiers(attacker) : null;
    const bonusPoise = v10Mods ? v10Mods.totals.poiseDamageBonus : 0;

    const poiseRes = applyPoiseDamageToTargetV10(target, {
      damageType,
      basePoiseDamage,
      bonusPoiseDamage: bonusPoise,
      isCrit,
      isShoveOrKnockback,
      isHeavyWeapon
    });

    if (poiseRes.weaknessTriggered && poiseRes.poiseLost > 0) {
      this.log(
        `[弱点克制: ${damageType}] ${target.name} 韧性大幅削减 -${poiseRes.poiseLost}（当前韧性 ${poiseRes.remainingPoise}/${poiseRes.maxPoise}）！`,
        'tactical',
        ICON_KEYS.LIGHTNING
      );
    }

    if (poiseRes.triggeredBreak) {
      addCondition(target, 'stagger_break', 2, attacker?.id || null);
      target.reaction = 0;
      if (target.concentratingOn) {
        this.breakConcentration(target, '架势崩解 BREAK');
      }
      this.log(
        `【破防失衡 BREAK!】${target.name} 韧性归零（0/${poiseRes.maxPoise}）架势彻底崩解！丧失反应能力，承受伤害 +35%，且我方对其近战攻击获得优势！`,
        'status',
        ICON_KEYS.SHOVE
      );
    }

    return poiseRes;
  }

  /**
   * Contested BG3 Shove + Z-axis Cliff / Bridge Fall Damage + Heavy Poise Break!
   */
  _resolveShove(actor, target) {
    if (!target) return { ok: false, reason: '推击需要指定一名邻近目标。' };
    if (shouldProtectFriendlyEntityFromHarm(target, actor)) {
      return { ok: false, protectedFriendlyEntity: true, reason: `${target.name} 为友好小生物或伙伴宠物，无法对其推撞。` };
    }
    const atkAthletics = getSkillBonus(actor, '运动');
    const defAthletics = getSkillBonus(target, '运动');
    const defAcrobatics = getAbilityMod(target.abilities.DEX) + (target.skillProficiencies.includes('巧手') ? getProficiencyBonus(target.level) : 0);
    const defBonus = Math.max(defAthletics, defAcrobatics);

    const atkRoll = this.roller.rollD20({ modifier: atkAthletics, advantage: actor.hidden });
    const defRoll = this.roller.rollD20({ modifier: defBonus });
    actor.hidden = false;

    const success =
      hasCondition(target, 'paralyzed') ||
      hasCondition(target, 'asleep') ||
      hasCondition(target, 'stagger_break') ||
      atkRoll.total >= defRoll.total;

    if (!success) {
      this.log(
        `${actor.name} 试图《推击》${target.name}（运动 ${atkRoll.total} vs 对抗 ${defRoll.total}），被对方稳住下盘挡开。`,
        'tactical',
        ICON_KEYS.SHOVE
      );
      return { ok: true, shoved: false, atkRoll, defRoll };
    }

    const pushRes = this.applyForcedDisplacement(actor.position, target, 3.5, actor.id);
    const poiseRes = this._applyPoiseImpact(actor, target, {
      damageType: 'Bludgeoning',
      basePoiseDamage: 26,
      isShoveOrKnockback: true
    });

    this.log(
      `${actor.name} 猛力《推击》${target.name}（运动 ${atkRoll.total} vs ${defRoll.total}），将其撞退 3.5m${
        pushRes.fellCliff ? ` 并轰落 ${pushRes.dropHeight.toFixed(1)}m 高差断崖，造成 ${pushRes.fallDamage} 点钝击坠落伤害与倒地！` : '！'
      }`,
      'tactical',
      ICON_KEYS.SHOVE
    );
    return { ok: true, shoved: true, poiseResult: poiseRes, ...pushRes };
  }

  /**
   * Shared Z-Axis Forced Displacement & Cliff Drop Physics (Used by Shove, Thunderwave, Eldritch Blast)
   */
  applyForcedDisplacement(originPos, target, distanceMeters, sourceUnitId = null) {
    if (!target || shouldProtectFriendlyEntityFromHarm(target)) {
      return { newPosition: target?.position ? { ...target.position } : null, dropHeight: 0, fellCliff: false, fallDamage: 0, protectedFriendlyEntity: true };
    }
    const start = { ...target.position };
    let dx = start.x - originPos.x;
    let dz = start.z - originPos.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.001) {
      dx = 1;
      dz = 0;
    } else {
      dx /= len;
      dz /= len;
    }

    const nx = Number((start.x + dx * distanceMeters).toFixed(2));
    const nz = Number((start.z + dz * distanceMeters).toFixed(2));
    const newGroundY = this.getElevationAt(nx, nz, start.y);
    const dropHeight = Math.max(0, start.y - newGroundY);

    target.position = { x: nx, y: newGroundY, z: nz };

    let fallDamage = 0;
    let fellCliff = false;
    if (dropHeight >= 2.0) {
      fellCliff = true;
      const diceCount = Math.max(1, Math.floor(dropHeight / 2.5));
      const fallRoll = this.roller.rollFormula(`${diceCount}d6`);
      fallDamage = fallRoll.total;
      addCondition(target, 'prone', 2, sourceUnitId);
      if (hasCondition(target, 'asleep')) removeCondition(target, 'asleep');
      this._applyDamage(target, fallDamage, 'Bludgeoning', sourceUnitId);
    }

    return {
      newPosition: { ...target.position },
      dropHeight,
      fellCliff,
      fallDamage
    };
  }

  _resolveDip(actor) {
    const nearby = this.surfaces.find(
      (s) =>
        (s.type === 'fire' || s.type === 'brazier' || s.type === 'poison') &&
        this.distance2D(actor.position, s) <= s.radius + 2.0
    );
    const element = nearby && nearby.type === 'poison' ? 'Poison' : 'Fire';
    actor.dippedWeapon = {
      damageType: element,
      dice: '1d4',
      turnsLeft: 3
    };
    this.log(
      `${actor.name} 将兵刃《蘸取》${element === 'Poison' ? '苦杏毒液' : '火盆烈焰'}，未来 3 回合攻击附加 +1d4 ${
        element === 'Poison' ? '毒素' : '火焰'
      }伤害。`,
      'tactical',
      ICON_KEYS.DIP
    );
    return { ok: true, dippedWeapon: { ...actor.dippedWeapon } };
  }

  _resolveJump(actor, point) {
    const destY = point.y !== undefined ? Number(point.y) : this.getElevationAt(point.x, point.z, actor.position.y);
    actor.position = this._preventCombatantBodyClipping(actor, { x: Number(point.x), y: destY, z: Number(point.z) });
    this.log(
      `${actor.name} 助跑《跳跃》至 (${actor.position.x.toFixed(1)}, 高程 ${actor.position.y.toFixed(1)}m, ${actor.position.z.toFixed(1)})。`,
      'tactical',
      ICON_KEYS.BOOT
    );
    return { ok: true, position: { ...actor.position } };
  }

  _resolveMistyStep(actor, point) {
    const destY = point.y !== undefined ? Number(point.y) : this.getElevationAt(point.x, point.z, actor.position.y);
    actor.position = this._preventCombatantBodyClipping(actor, { x: Number(point.x), y: destY, z: Number(point.z) });
    this.log(
      `${actor.name} 化作银灰轻雾施展《迷踪步》，瞬移登上 (${actor.position.x.toFixed(1)}, 高程 ${actor.position.y.toFixed(1)}m, ${actor.position.z.toFixed(1)})。`,
      'spell',
      ICON_KEYS.MISTY
    );
    return { ok: true, position: { ...actor.position } };
  }

  _resolveHide(actor) {
    let highestPassive = 10;
    for (const foe of this.combatants.values()) {
      if (foe.hp > 0 && foe.faction !== actor.faction) {
        const passive = 10 + getSkillBonus(foe, '察觉');
        if (passive > highestPassive) highestPassive = passive;
      }
    }
    const check = rollSkillCheck(actor, '隐匿', highestPassive, { roller: this.roller });
    actor.hidden = check.success;
    this.log(
      `${actor.name} 借石影尝试《隐蔽》（隐匿 ${check.total} vs 敌方被动察觉 ${highestPassive}）——${
        check.success ? '身形隐没，下次攻击获得优势！' : '靴底碎石泄了行藏。'
      }`,
      'tactical',
      ICON_KEYS.EYE
    );
    return { ok: true, hidden: actor.hidden, check };
  }

  _resolveSecondWind(actor) {
    actor.classResources.secondWindCharges -= 1;
    const healRoll = this.roller.rollFormula('1d10', { extraFlat: actor.level });
    const healed = this._applyHeal(actor, healRoll.total);
    this.log(`${actor.name} 深吸冷气施展《回气》，恢复 ${healed} 点生命值。`, 'heal', ICON_KEYS.HEAL);
    return { ok: true, healed };
  }

  /**
   * Elevation Bonus Helper (+2 High Ground >= 2.0m, -2 Low Ground <= -2.0m)
   */
  getElevationAttackModifier(attacker, target, isRanged = false) {
    const sp = this.evaluateSpatialTacticalModifiers(attacker, target, { isRanged });
    return {
      bonus: sp.elevation.hitBonus,
      critChanceBonusPct: sp.elevation.critChanceBonusPct,
      deltaY: sp.elevation.deltaY,
      state: sp.elevation.state,
      label: sp.elevation.label,
      termName: sp.elevation.termName
    };
  }

  /**
   * Melee Flanking Helper: Two allies on opposite sides of target (>= 135 deg) within melee reach -> +2 hit!
   */
  getFlankingModifier(attacker, target, isRanged = false) {
    const sp = this.evaluateSpatialTacticalModifiers(attacker, target, { isRanged });
    return {
      bonus: sp.flanking.hitBonus,
      flanked: sp.flanking.flanked,
      immuneToFlanking: sp.flanking.immuneToFlanking,
      angleDeg: sp.flanking.angleDeg,
      allyId: sp.flanking.allyId,
      allyName: sp.flanking.allyName,
      termName: sp.flanking.termName
    };
  }

  /**
   * Cover Modifier Helper: Half Cover (+2 AC / +2 DEX save) or Three-Quarters Cover (+5 AC / +5 DEX save)
   */
  getCoverModifier(attacker, target, { ignoresCover = false, isRanged = true, isSpell = false } = {}) {
    const sp = this.evaluateSpatialTacticalModifiers(attacker, target, { ignoresCover, isRanged, isSpell });
    return {
      bonus: sp.cover.legacyAttackPenalty,
      acBonus: sp.cover.acBonus,
      dexSaveBonus: sp.cover.dexSaveBonus,
      coverType: sp.cover.coverType,
      coverBypassed: sp.cover.coverBypassed,
      termName: sp.cover.termName
    };
  }

  /**
   * Backstab Modifier Helper: Striking from behind target's facing rear cone (>= 120 deg) or stealth ambush -> +2 hit!
   */
  getBackstabModifier(attacker, target, isRanged = false) {
    const sp = this.evaluateSpatialTacticalModifiers(attacker, target, { isRanged });
    return {
      bonus: sp.backstab.hitBonus,
      critChanceBonusPct: sp.backstab.critChanceBonusPct,
      isBackstab: sp.backstab.isBackstab,
      termName: sp.backstab.termName
    };
  }

  _evaluateExtendedCrit(naturalRoll, isFumble, critRangeMin = 20, critChanceBonusPct = 0) {
    if (isFumble || naturalRoll <= 1) return false;
    if (naturalRoll === 20) return true;
    const stepReduction = Math.floor(Math.max(0, Number(critChanceBonusPct) || 0) / 5);
    const threshold = Math.max(15, Math.min(20, Number(critRangeMin) || 20) - stepReduction);
    if (naturalRoll >= threshold) return true;
    const remainderChance = (Math.max(0, Number(critChanceBonusPct) || 0) % 5) / 100;
    if (remainderChance > 0 && this.roller.nextFloat() < remainderChance) return true;
    return false;
  }

  /**
   * Formats explicit dice roll formula breakdown:
   * e.g. "d20(15) + 智力(4) + 熟练(3) + 高地(2) = 24 vs AC 16"
   */
  _formatAttackFormulaBreakdown(naturalRoll, modifierTerms, total, targetAC, advState = 'normal') {
    const advTag = advState === 'advantage' ? '[优势]' : advState === 'disadvantage' ? '[劣势]' : '';
    const parts = [`d20${advTag}(${naturalRoll})`];
    for (const term of modifierTerms) {
      const val = Number(term.value) || 0;
      if (val === 0 && !term.alwaysShow) continue;
      if (val >= 0) {
        parts.push(`+ ${term.label}(${val})`);
      } else {
        parts.push(`- ${term.label}(${Math.abs(val)})`);
      }
    }
    return `${parts.join(' ')} = ${total} vs AC ${targetAC}`;
  }

  _hasSneakAttackEligibility(attacker, target, hasAdv, hasDisadv) {
    if (attacker.classId !== 'rogue' || hasDisadv) return false;
    if (hasAdv) return true;
    for (const ally of this.combatants.values()) {
      if (
        ally.id !== attacker.id &&
        ally.hp > 0 &&
        ally.faction === attacker.faction &&
        !hasCondition(ally, 'paralyzed') &&
        this.distance2D(ally.position, target.position) <= this.getEffectiveMeleeReach(ally, target, ally.meleeWeapon, 1.8) + 0.25
      ) {
        return true;
      }
    }
    return false;
  }

  _resolveWeaponAttack(attacker, target, weapon, { isRanged = false, forceSneakCheck = false, isOpportunityAttack = false } = {}) {
    if (!target) return { ok: false, reason: '未指定攻击目标。' };
    if (shouldProtectFriendlyEntityFromHarm(target, attacker)) {
      return {
        ok: false,
        hit: false,
        damage: 0,
        protectedFriendlyEntity: true,
        reason: `${target.name} 为受保护的友好小生物或伙伴宠物，免受一切武器伤害。`
      };
    }
    const wpn = weapon || attacker.meleeWeapon;
    const abKey = wpn.ability || (isRanged ? 'DEX' : 'STR');
    const abName = ABILITY_NAMES[abKey] || '力量';
    const abMod = getAbilityMod(attacker.abilities[abKey]);
    const profBonus = getProficiencyBonus(attacker.level);

    const spatial = this.evaluateSpatialTacticalModifiers(attacker, target, { isRanged, weapon: wpn });
    const elev = spatial.elevation;
    const flank = spatial.flanking;
    const cover = spatial.cover;
    const backstab = spatial.backstab;

    const v10Mods = evaluateUnitV10CombatModifiers(attacker);
    const wpnAtkBonus = Number(wpn.attackBonus) || 0;
    const blessingBonus = Number(attacker._narrativeBlessingBonus) || 0;
    const otherGearAtk =
      v10Mods.affixGear.attackBonus +
      (v10Mods.setBonus?.attackBonus || 0) +
      (Number(v10Mods.elixir?.attackBonus) || 0) +
      (Number(v10Mods.weaponOil?.attackBonus) || 0);

    const isMounted = Boolean(attacker.mountedOn || hasCondition(attacker, 'mounted_combat_stance'));
    const mountedFeatAtk =
      (isMounted ? Number(attacker.featFlags?.mountedAttackBonus) || 0 : 0) +
      (isMounted && isRanged ? Number(v10Mods.setBonus?.mountedRangedBonus) || 0 : 0);
    const isWitchTarget = Boolean(
      target.concentratingOn ||
        target.creatureArchetype === 'undead' ||
        target.creatureArchetype === 'abyss_cultist' ||
        target.creatureArchetype === 'abyss_boss' ||
        target.hostileFactionKey
    );
    const witchHunterAtk = isWitchTarget ? Number(attacker.featFlags?.antiCasterUndeadAttackBonus) || 0 : 0;

    const targetSurfacesHere = this.getSurfacesAt(target.position.x, target.position.z);
    const ecoPreEval = evaluateMonsterEcologicalWeaknessAndButchery({
      attacker,
      target,
      weapon: wpn,
      damageType: attacker.dippedWeapon?.damageType || wpn.damageType,
      surfaces: targetSurfacesHere,
      applyStateMutations: false
    });
    if (ecoPreEval.defensiveCounterTriggered && (ecoPreEval.gazeReflected || ecoPreEval.sonicAutoExempt)) {
      evaluateMonsterEcologicalWeaknessAndButchery({
        attacker,
        target,
        weapon: wpn,
        damageType: wpn.damageType,
        surfaces: targetSurfacesHere,
        applyStateMutations: true
      });
      this.log(`【生态反制】${target.name} 触发《${ecoPreEval.triggerLabelZh}》，化解 ${attacker.name} 的攻势！`, 'reaction', ICON_KEYS.SHIELD);
      return {
        ok: true,
        hit: false,
        ecologicalCountered: true,
        ecologicalEval: ecoPreEval,
        targetAC: getEffectiveAC(target)
      };
    }

    const synergy = evaluateBoundedConsumableAndSongSynergy(attacker);
    const rainBeeswaxAtk =
      isRanged &&
      (Number(attacker.activeWeaponOil?.rainRangedAttackBonus) || 0) > 0 &&
      (hasCondition(attacker, 'wet') || this.surfaces.some((s) => s.type === 'rain_squall' || s.type === 'water'))
        ? Number(attacker.activeWeaponOil.rainRangedAttackBonus)
        : 0;
    const wardrumAtkBonus = hasCondition(attacker, 'bloodlust_wardrum_rush') ? 2 : 0;
    const cavalryAtkBonus = !isRanged && hasCondition(attacker, 'warhorse_charge_primed') ? 2 : 0;
    const modifierTerms = [
      { label: abName, value: abMod, alwaysShow: true },
      { label: '熟练', value: profBonus, alwaysShow: true },
      { label: '诗人战歌', value: synergy.songAttackBonus },
      { label: '护弦蜡油', value: rainBeeswaxAtk },
      { label: '战鼓嗜血', value: wardrumAtkBonus },
      { label: '铁骑冲势', value: cavalryAtkBonus },
      { label: '骑战专精', value: mountedFeatAtk },
      { label: '猎魔克星', value: witchHunterAtk },
      { label: '武器', value: wpnAtkBonus },
      { label: '词缀符文', value: otherGearAtk },
      { label: elev.termName || '高差', value: elev.hitBonus },
      { label: '夹击', value: flank.hitBonus },
      { label: '背刺', value: backstab.hitBonus },
      { label: '料理', value: v10Mods.meal.attackBonus },
      { label: '公会', value: v10Mods.guild.attackBonus },
      { label: '生态洞悉', value: ecoPreEval.attackBonus },
      { label: '叙事祝福', value: blessingBonus }
    ];

    const rawAtkMod = modifierTerms.reduce((sum, t) => sum + (Number(t.value) || 0), 0);
    const spatialAtkSum = (Number(elev.hitBonus) || 0) + (Number(flank.hitBonus) || 0) + (Number(backstab.hitBonus) || 0);
    const nonSpatialAtk = Math.min(V19_BOUNDED_BALANCE_ENVELOPE.attackBonusRange[1], rawAtkMod - spatialAtkSum);
    const totalAtkMod = nonSpatialAtk + spatialAtkSum;

    const targetParalyzed = hasCondition(target, 'paralyzed') || hasCondition(target, 'asleep');
    const targetProne = hasCondition(target, 'prone');
    const targetGuided = hasCondition(target, 'guided_advantage');
    const targetBroken = hasCondition(target, 'stagger_break');

    const advantage =
      attacker.hidden ||
      targetParalyzed ||
      targetGuided ||
      ecoPreEval.grantAdvantage ||
      hasCondition(target, 'mimic_hinge_pinned') ||
      (!isRanged && hasCondition(attacker, 'warhorse_charge_primed')) ||
      (!isRanged && targetProne) ||
      (!isRanged && targetBroken);
    const disadvantage =
      (hasCondition(attacker, 'frightened') && !v10Mods.totals.sRankBossPressureImmunity) ||
      hasCondition(attacker, 'mocked_disadvantage') ||
      (isRanged && hasCondition(attacker, 'blinded_blackpowder') && !attacker.featFlags?.ignoreBlackpowderBlind) ||
      (isRanged && targetProne && !attacker.featFlags?.pointBlankShotNoDisadvantage);

    const d20 = this.roller.rollD20({ modifier: totalAtkMod, advantage, disadvantage });
    attacker.hidden = false;
    removeCondition(attacker, 'mocked_disadvantage');

    const expandedCrit = this._evaluateExtendedCrit(
      d20.natural,
      d20.isFumble,
      wpn.critRangeMin || 20,
      spatial.totalCritChanceBonusPct + ecoPreEval.critChanceBonusPct
    );
    if (expandedCrit || ecoPreEval.forceCrit) d20.isCrit = true;

    // Check Shield Reaction (+5 AC) on defender! (Broken targets have reaction=0 so cannot shield)
    this._maybeTriggerShieldReaction(target, d20.total, d20.isCrit, false);
    const targetAC = Math.min(V19_BOUNDED_BALANCE_ENVELOPE.acHardCeiling, getEffectiveAC(target) + cover.acBonus);

    // V18 Set 14 (set_otherworlder_stargazer) 4-Piece Bonus: Lagrange Spacetime Damping free D20 reroll on miss
    const maxLagrangeRerolls = Number(v10Mods.totals.lagrangeD20RerollPerEncounter) || 0;
    if (
      !d20.isCrit &&
      (d20.isFumble || d20.total < targetAC) &&
      maxLagrangeRerolls > (Number(attacker._lagrangeRerollsUsed) || 0)
    ) {
      attacker._lagrangeRerollsUsed = (Number(attacker._lagrangeRerollsUsed) || 0) + 1;
      const reroll = this.roller.rollD20({ modifier: totalAtkMod, advantage, disadvantage });
      this.log(
        `【拉格朗日时空阻尼】${attacker.name} 偏折因果重置失手检定（原掷骰 ${d20.natural} -> 重置 ${reroll.natural}）！`,
        'tactical',
        ICON_KEYS.SCROLL
      );
      Object.assign(d20, reroll);
      if (
        this._evaluateExtendedCrit(
          d20.natural,
          d20.isFumble,
          wpn.critRangeMin || 20,
          spatial.totalCritChanceBonusPct + ecoPreEval.critChanceBonusPct
        ) ||
        ecoPreEval.forceCrit
      ) {
        d20.isCrit = true;
      }
    }
    const formulaBreakdown = this._formatAttackFormulaBreakdown(
      d20.natural,
      modifierTerms,
      d20.total,
      targetAC,
      d20.advantageState
    );
    d20.formulaBreakdown = formulaBreakdown;

    const hit = d20.isCrit || (!d20.isFumble && d20.total >= targetAC);

    if (!hit) {
      this.log(
        `${attacker.name}${isOpportunityAttack ? ' [借机攻击]' : ''} 以${wpn.name}攻击 ${target.name}（${formulaBreakdown}${cover.acBonus > 0 ? `，含${cover.termName}+${cover.acBonus}AC` : ''}）——未命中。`,
        'attack',
        ICON_KEYS.SWORD
      );
      const missVfxMeta = resolveSpellV19VoxelVfxAndCameraProfile(
        {
          id: isRanged ? 'basic_ranged' : 'basic_melee',
          category: 'martial',
          level: 0,
          damageType: wpn.damageType
        },
        { isCrit: false, naturalRoll: d20.natural }
      );
      return {
        ok: true,
        hit: false,
        attackRoll: d20,
        targetAC,
        coverAcBonus: cover.acBonus,
        coverType: cover.coverType,
        spatialModifiers: spatial,
        formulaBreakdown,
        flanked: flank.flanked,
        backstab: backstab.isBackstab,
        ...missVfxMeta
      };
    }

    if (targetGuided) removeCondition(target, 'guided_advantage');
    // Melee hits within 1.8m against paralyzed/asleep targets are AUTO-CRITS!
    const autoMeleeCrit = !isRanged && targetParalyzed && this.distance2D(attacker.position, target.position) <= this.getEffectiveMeleeReach(attacker, target, wpn, 1.85) + 0.35;
    const isCrit = d20.isCrit || autoMeleeCrit;

    const wpnFlatDmg = Number(wpn.damageBonus) || 0;
    const baseDmg = this.roller.rollFormula(wpn.damageDice, { isCrit, extraFlat: abMod + wpnFlatDmg });
    let totalDamage = baseDmg.total;
    const breakdown = [`${wpn.name} ${baseDmg.total}`];

    if (v10Mods.meal.damageBonus > 0) {
      totalDamage += v10Mods.meal.damageBonus;
      breakdown.push(`料理 +${v10Mods.meal.damageBonus}`);
    }
    if (v10Mods.guild.damageBonus > 0) {
      totalDamage += v10Mods.guild.damageBonus;
      breakdown.push(`公会 +${v10Mods.guild.damageBonus}`);
    }
    const extraAffixDmg =
      v10Mods.affixGear.damageBonus +
      (v10Mods.setBonus?.damageBonus || 0) +
      (Number(v10Mods.elixir?.damageBonus) || 0);
    if (extraAffixDmg > 0) {
      totalDamage += extraAffixDmg;
      breakdown.push(`词缀共鸣 +${extraAffixDmg}`);
    }

    // Rogue Sneak Attack (Lv.1-12: 1d6 -> 6d6)
    if ((forceSneakCheck || attacker.classId === 'rogue') && this._hasSneakAttackEligibility(attacker, target, advantage, disadvantage)) {
      const sneakCount = Math.ceil(attacker.level / 2);
      const sneakRoll = this.roller.rollFormula(`${sneakCount}d6`, { isCrit });
      totalDamage += sneakRoll.total;
      breakdown.push(`偷袭(${sneakCount}d6) +${sneakRoll.total}`);
    }

    if (synergy.songFlatDamageBonus > 0) {
      totalDamage += synergy.songFlatDamageBonus;
      breakdown.push(`诗人战歌 +${synergy.songFlatDamageBonus}`);
    }

    // Dipped Weapon / V19 Self-Brewed Tactical Blade Oils (Silver Exorcism / Toad Venom / Antirust Honing)
    const isUndeadOrFiendTarget = Boolean(
      target.creatureArchetype === 'undead' ||
        target.creatureArchetype === 'abyss_cultist' ||
        target.creatureArchetype === 'abyss_boss' ||
        target.monsterSpeciesId === 'headless_dullahan' ||
        String(target.hostileFactionKey || '').includes('sunken_bell') ||
        String(target.hostileFactionKey || '').includes('cinder_crown')
    );
    if (attacker.activeWeaponOil) {
      const oil = attacker.activeWeaponOil;
      if (oil.flatDamageBonus > 0) {
        totalDamage += oil.flatDamageBonus;
        breakdown.push(`${oil.name} +${oil.flatDamageBonus}`);
      }
      if (oil.vsUndeadOrFiendDice && isUndeadOrFiendTarget) {
        const silverRoll = this.roller.rollFormula(oil.vsUndeadOrFiendDice, { isCrit });
        const cappedSilver = Math.min(oil.vsUndeadOrFiendCap || 6, silverRoll.total);
        totalDamage += cappedSilver;
        breakdown.push(`驱魔银粉破邪(Radiant) +${cappedSilver}`);
      }
      if (oil.bonusPoisonDice && !(Array.isArray(target.immunities) && target.immunities.includes('Poison'))) {
        const venomRoll = this.roller.rollFormula(oil.bonusPoisonDice, { isCrit });
        const cappedVenom = Math.min(oil.bonusPoisonCap || 6, venomRoll.total);
        totalDamage += cappedVenom;
        breakdown.push(`蟾酥毒刃(Poison) +${cappedVenom}`);
        if (oil.slowSaveAbility) {
          const venomSave = this._rollSave(target, oil.slowSaveAbility, oil.slowSaveDC || 12, { isPoison: true });
          if (!venomSave.success) {
            addCondition(target, 'slowed_frost', 1, attacker.id);
          }
        }
      }
    } else if (attacker.dippedWeapon) {
      const dipRoll = this.roller.rollFormula(attacker.dippedWeapon.dice, { isCrit });
      totalDamage += dipRoll.total;
      breakdown.push(`涂油蘸取(${attacker.dippedWeapon.damageType}) +${dipRoll.total}`);
    }

    // Paperdoll weapon onHitElemental & V10 Affix/Rune/Set onHitElementals
    if (wpn.onHitElemental?.dice) {
      const elemRoll = this.roller.rollFormula(wpn.onHitElemental.dice, { isCrit });
      totalDamage += elemRoll.total;
      breakdown.push(`武器附伤(${wpn.onHitElemental.damageType}) +${elemRoll.total}`);
    }
    for (const elem of v10Mods.totals.onHitElementals) {
      const elemRoll = this.roller.rollFormula(elem.dice, { isCrit });
      totalDamage += elemRoll.total;
      breakdown.push(`${elem.source}(${elem.damageType}) +${elemRoll.total}`);
    }

    // Red-Fang Bloodlust Wardrum bonus ferocity damage
    if (!isRanged && hasCondition(attacker, 'bloodlust_wardrum_rush')) {
      const drumRoll = this.roller.rollFormula('1d4+2', { isCrit });
      totalDamage += drumRoll.total;
      breakdown.push(`嗜血战鼓 +${drumRoll.total}`);
    }

    // Mounted Warhorse Round-1 Opening Cavalry Charge impulse bonus on first melee strike
    let triggeredOpeningHorseCharge = null;
    if (!isRanged && hasCondition(attacker, 'warhorse_charge_primed')) {
      const primeCond = attacker.conditions.find((c) => c.id === 'warhorse_charge_primed') || {};
      const chargeDice = primeCond.bonusDice || '2d8';
      const chargeKnockback = Number(primeCond.knockbackMeters) || 4.0;
      const postStance = primeCond.postChargeStance || 'safe_dismount';
      const chargeRoll = this.roller.rollFormula(chargeDice, { isCrit });
      totalDamage += chargeRoll.total;
      breakdown.push(`铁骑破阵冲量(${chargeDice}) +${chargeRoll.total}`);
      removeCondition(attacker, 'warhorse_charge_primed');
      triggeredOpeningHorseCharge = { chargeDice, bonusDamage: chargeRoll.total, chargeKnockback, postStance };
    }

    // Hex / Hunter's Mark bonus damage
    if (attacker.concentratingOn?.spellId === 'hex' && attacker.concentratingOn.targetIds.includes(target.id)) {
      const hexRoll = this.roller.rollFormula('1d6', { isCrit });
      totalDamage += hexRoll.total;
      breakdown.push(`脆弱诅咒 +${hexRoll.total}`);
    } else if (attacker.concentratingOn?.spellId === 'hunters_mark' && attacker.concentratingOn.targetIds.includes(target.id)) {
      const hmRoll = this.roller.rollFormula('1d6', { isCrit });
      totalDamage += hmRoll.total;
      breakdown.push(`猎人印记 +${hmRoll.total}`);
    }

    const primaryElementForWeakness =
      attacker.dippedWeapon?.damageType && Array.isArray(target.weaknesses) && target.weaknesses.includes(attacker.dippedWeapon.damageType)
        ? attacker.dippedWeapon.damageType
        : v10Mods.totals.onHitElementals.find((e) => Array.isArray(target.weaknesses) && target.weaknesses.includes(e.damageType))?.damageType ||
          wpn.damageType;

    // V17 Tactical Synergy Bonus Damages (High-Ground Nomad, Witch-Hunter, Flanking Shadow, Glacier Shatter, Boss/Construct Execution)
    if (elev.state === 'high_ground' && (v10Mods.setBonus?.highGroundDamageBonus || 0) > 0) {
      totalDamage += v10Mods.setBonus.highGroundDamageBonus;
      breakdown.push(`苍狼高地俯射 +${v10Mods.setBonus.highGroundDamageBonus}`);
    }
    if (isWitchTarget && attacker.featFlags?.antiCasterUndeadRadiantDice) {
      const whRoll = this.roller.rollFormula(attacker.featFlags.antiCasterUndeadRadiantDice, { isCrit });
      totalDamage += whRoll.total;
      breakdown.push(`猎魔裁决 +${whRoll.total}`);
    }
    if ((flank.flanked || backstab.isBackstab) && attacker.featFlags?.flankOrBackstabBonusDice) {
      const fbRoll = this.roller.rollFormula(attacker.featFlags.flankOrBackstabBonusDice, { isCrit });
      totalDamage += fbRoll.total;
      breakdown.push(`影刃要害 +${fbRoll.total}`);
    }
    const targetOnIceOrChilled =
      hasCondition(target, 'slowed_frost') ||
      hasCondition(target, 'frostbone_brittle') ||
      this.getSurfacesAt(target.position.x, target.position.z).some(
        (s) => s.type === 'ice' || s.type === 'slippery_ice' || s.type === 'frozen_blood' || s.type === 'shattered_ice'
      );
    if (targetOnIceOrChilled) {
      if (wpn.damageType === 'Bludgeoning' && attacker.featFlags?.bludgeonShatterBonusDice) {
        const shRoll = this.roller.rollFormula(attacker.featFlags.bludgeonShatterBonusDice, { isCrit });
        totalDamage += shRoll.total;
        breakdown.push(`碎冰重锤 +${shRoll.total}`);
        addCondition(target, 'sundered_armor', 2, attacker.id);
      }
      if ((v10Mods.setBonus?.shatterIceDamageBonus || 0) > 0) {
        totalDamage += v10Mods.setBonus.shatterIceDamageBonus;
        breakdown.push(`霜关破阵 +${v10Mods.setBonus.shatterIceDamageBonus}`);
      }
    }
    if (target.creatureArchetype === 'heavy_golem' && (attacker.featFlags?.constructDamageBonusPct || 0) > 0) {
      const bonusConstruct = Math.max(1, Math.round((totalDamage * attacker.featFlags.constructDamageBonusPct) / 100));
      totalDamage += bonusConstruct;
      breakdown.push(`破拆机关 +${bonusConstruct}`);
    }
    if ((target.isBoss || target.hostileFactionKey) && (v10Mods.totals.bossExecutionDamagePct || 0) > 0) {
      const bonusExec = Math.max(1, Math.round((totalDamage * v10Mods.totals.bossExecutionDamagePct) / 100));
      totalDamage += bonusExec;
      breakdown.push(`猎魔审判 +${bonusExec}`);
    }

    // V18 Ecological Weakness Counter-Tactic & Butchery State Commit
    const ecoHitEval = evaluateMonsterEcologicalWeaknessAndButchery({
      attacker,
      target,
      weapon: wpn,
      damageType: primaryElementForWeakness || wpn.damageType,
      surfaces: targetSurfacesHere,
      applyStateMutations: true
    });
    if (ecoHitEval.damageMultiplier !== 1.0) {
      totalDamage = Math.max(1, Math.round(totalDamage * ecoHitEval.damageMultiplier));
      breakdown.push(`${ecoHitEval.triggerCode || '生态克制'} x${ecoHitEval.damageMultiplier}`);
    }
    if (ecoHitEval.extraBurstDice) {
      const burstRoll = this.roller.rollFormula(ecoHitEval.extraBurstDice, { isCrit });
      totalDamage += burstRoll.total;
      breakdown.push(`蒸汽炸膛(${ecoHitEval.extraBurstDice}) +${burstRoll.total}`);
    }
    if (ecoHitEval.weaknessTriggered && ecoHitEval.triggerLabelZh) {
      this.log(`【魔物生态弱点突破】${attacker.name} -> ${target.name}：${ecoHitEval.triggerLabelZh}！`, 'tactical', ICON_KEYS.SWORD);
    }

    // V18 Set 15 (set_orichalcum_guild_grandmaster) 4-Piece Bonus: Adventurer Grandmaster Combo Pursuit
    let grandmasterPursuitDamage = 0;
    if (v10Mods.setBonus?.grandmasterComboPursuit && !attacker._grandmasterPursuitUsedThisTurn) {
      attacker._grandmasterPursuitUsedThisTurn = true;
      const pursuitDice = v10Mods.setBonus.grandmasterPursuitFollowUpDice || '1d10+3';
      grandmasterPursuitDamage = this.roller.rollFormula(pursuitDice).total;
      totalDamage += grandmasterPursuitDamage;
      breakdown.push(`宗师连携追击(${pursuitDice}) +${grandmasterPursuitDamage}`);
    }

    // Apply damage first (note: if target was ALREADY broken prior to this hit, +35% break vulnerability applies!)
    const applied = this._applyDamage(target, totalDamage, wpn.damageType, attacker.id);

    // Armor sunder from heavy forged builds or V17 Ironvein/Frostgate 4pc sets
    if (target.hp > 0 && ((Number(wpn.onHitTargetAcPenalty) || 0) < 0 || v10Mods.setBonus?.armorSunderOnHit)) {
      addCondition(target, 'sundered_armor', 2, attacker.id);
    }

    // Trigger Elemental Surface Chain Reactions on weapon impact (e.g. Heavy Hammer Bludgeoning on Ice -> Shatter-Ice Armor Break!)
    const surfaceComboTriggers = [];
    for (const dt of new Set([
      wpn.damageType,
      wpn.onHitElemental?.damageType,
      attacker.dippedWeapon?.damageType,
      ...v10Mods.totals.onHitElementals.map((e) => e.damageType)
    ].filter(Boolean))) {
      const resCombo = this._handleSurfaceElementalReactions(target.position, dt, attacker.id, 1.8);
      if (Array.isArray(resCombo) && resCombo.length > 0) {
        surfaceComboTriggers.push(...resCombo);
      }
    }

    // Defender 4-Piece Set Reactive Retaliation (Ancient Oak Thorn Bark / Ironvein Shockwave)
    if (!isRanged && target.hp > 0 && attacker.hp > 0) {
      const defV10 = evaluateUnitV10CombatModifiers(target);
      if (defV10.setBonus?.thornRetaliationDice) {
        const thornDmg = this._applyDamage(attacker, this.roller.rollFormula(defV10.setBonus.thornRetaliationDice).total, 'Piercing', target.id);
        this.log(`${target.name} 的【古橡荆棘共生甲】反刺 ${attacker.name} ${thornDmg} 点穿刺伤害！`, 'reaction', ICON_KEYS.SHIELD);
      }
      if (defV10.setBonus?.shockwaveRetaliationDice) {
        const shockDmg = this._applyDamage(attacker, this.roller.rollFormula(defV10.setBonus.shockwaveRetaliationDice).total, 'Fire', target.id);
        this.log(`${target.name} 的【铁脉赤砧重铠】迸发熔炉震波，反震 ${attacker.name} ${shockDmg} 点火焰伤害！`, 'reaction', ICON_KEYS.FIREBALL);
      }
    }

    // Life-steal from V10 Wraith Siphon / Vampiric Runestone
    if (v10Mods.totals.lifeStealOnHit > 0 && attacker.hp > 0) {
      this._applyHeal(attacker, v10Mods.totals.lifeStealOnHit);
    }

    // Bloodlust Elixir extra action on kill
    if (target.hp <= 0 && v10Mods.elixir?.actionOnKill && !attacker._bloodlustActionGrantedThisTurn) {
      attacker._bloodlustActionGrantedThisTurn = true;
      attacker.action += 1;
      this.log(`${attacker.name} 激发《嗜血狂猎灵药》，斩敌瞬间额外获得 +1 个标准动作！`, 'tactical', ICON_KEYS.LIGHTNING);
    }

    // Apply Poise / Stagger Break reduction! (+ Ecological Counter Poise Break)
    const poiseResult = this._applyPoiseImpact(attacker, target, {
      damageType: primaryElementForWeakness,
      basePoiseDamage: (wpn.isHeavy ? 22 : 16) + (ecoHitEval.poiseBonusDamage || 0),
      isCrit,
      isHeavyWeapon: Boolean(wpn.isHeavy)
    });

    this.log(
      `${attacker.name}${isOpportunityAttack ? ' [借机攻击]' : ''} 的${wpn.name}${isCrit ? '【暴击】' : ''}命中 ${target.name}（${formulaBreakdown}），造成 ${applied} 点伤害（${breakdown.join('，')}）。`,
      'attack',
      ICON_KEYS.SWORD
    );

    if (triggeredOpeningHorseCharge) {
      let pushRes = null;
      if (target.hp > 0) {
        this._applyPoiseImpact(attacker, target, {
          damageType: 'Bludgeoning',
          basePoiseDamage: 20,
          isShoveOrKnockback: true,
          isHeavyWeapon: true
        });
        pushRes = this.applyForcedDisplacement(attacker.position, target, triggeredOpeningHorseCharge.chargeKnockback, attacker.id);
        const dc = 8 + getProficiencyBonus(attacker.level) + getAbilityMod(attacker.abilities.STR);
        const save = this._rollSave(target, 'STR', dc);
        if (!save.success) addCondition(target, 'prone', 1, attacker.id);
      }
      if (triggeredOpeningHorseCharge.postStance === 'mounted_combat') {
        addCondition(attacker, 'mounted_combat_stance', 99, attacker.id);
        this.log(`【铁骑破阵冲锋】${attacker.name} 撞飞敌阵激起火星震波，顺势勒缰转入【骑战姿态】（AC +1，移速 +3.0m）！`, 'tactical', ICON_KEYS.SHIELD);
      } else {
        attacker.mountedOn = null;
        this.log(`【铁骑破阵冲锋】${attacker.name} 重骑冲撞震退 ${target.name}，战马长嘶退至侧翼，骑手稳健【安全下马】切入步战！`, 'tactical', ICON_KEYS.BOOT);
      }
      this._recordTacticalVfxEvent('mount_warhorse_charge_shockwave', attacker.position, target.position, {
        actorId: attacker.id,
        targetId: target.id,
        pushRes
      });
    }

    const hitVfxMeta = resolveSpellV19VoxelVfxAndCameraProfile(
      {
        id: isRanged ? 'basic_ranged' : 'basic_melee',
        category: 'martial',
        level: 0,
        damageType:
          attacker.activeWeaponOil?.oilId === 'tactical_silver_exorcism_blade_oil' && isUndeadOrFiendTarget
            ? 'Radiant'
            : wpn.damageType
      },
      { isCrit, naturalRoll: d20.natural }
    );
    this._recordTacticalVfxEvent(isRanged ? 'weapon_ranged_strike' : 'weapon_melee_strike', attacker.position, target.position, {
      actorId: attacker.id,
      targetId: target.id,
      isCrit,
      ...hitVfxMeta
    });

    return {
      ok: true,
      hit: true,
      isCrit,
      damage: applied,
      attackRoll: d20,
      targetAC,
      coverAcBonus: cover.acBonus,
      coverType: cover.coverType,
      spatialModifiers: spatial,
      surfaceCombos: surfaceComboTriggers,
      formulaBreakdown,
      flanked: flank.flanked,
      backstab: backstab.isBackstab,
      poiseResult,
      ecologicalEval: ecoHitEval,
      grandmasterPursuitDamage,
      butcheryHarvest: target.harvestedButcheryLoot || null,
      ...hitVfxMeta
    };
  }

  _resolveCleave(actor, point) {
    const actorTier = resolveBossSizeTierProfile(actor);
    const cleaveTelegraph =
      actorTier.telegraphMultiplier > 1.05
        ? computeAdaptiveBossTelegraphSpec(actor, { pattern: 'cleave', baseRadius: 2.6, targetPoint: point })
        : null;
    const foes = Array.from(this.combatants.values())
      .filter((u) => {
        if (u.hp <= 0 || u.faction === actor.faction || shouldProtectFriendlyEntityFromHarm(u, actor)) return false;
        if (cleaveTelegraph) return cleaveTelegraph.isTargetHit(u);
        return this.distance2D(actor.position, u.position) <= this.getEffectiveMeleeReach(actor, u, actor.meleeWeapon, 2.2) + 0.35;
      })
      .slice(0, actorTier.telegraphMultiplier > 1.05 ? 6 : 3);
    if (foes.length === 0) return { ok: false, reason: '近战横扫弧线内没有敌人。' };
    const results = foes.map((f) => this._resolveWeaponAttack(actor, f, actor.meleeWeapon));
    return { ok: true, targetsHit: results.filter((r) => r.hit).length, results };
  }

  _resolveMenacingStrike(actor, target) {
    const res = this._resolveWeaponAttack(actor, target, actor.meleeWeapon);
    if (res.hit && target.hp > 0) {
      const extra = this.roller.rollFormula('1d8').total;
      this._applyDamage(target, extra, actor.meleeWeapon.damageType, actor.id);
      const dc = Math.min(21, 8 + getProficiencyBonus(actor.level) + getAbilityMod(actor.abilities.STR));
      const save = this._rollSave(target, 'WIS', dc);
      if (!save.success) {
        addCondition(target, 'frightened', 2, actor.id);
        this.log(`${target.name} 被《威慑重击》震慑胆魄（感知豁免 ${save.total} vs DC ${dc}），陷入恐慌！`, 'status', ICON_KEYS.SKULL);
      }
    }
    return res;
  }

  _resolvePinningShot(actor, target) {
    const res = this._resolveWeaponAttack(actor, target, actor.rangedWeapon, { isRanged: true });
    if (res.hit && target.hp > 0) {
      const extra = this.roller.rollFormula('1d4').total;
      this._applyDamage(target, extra, 'Piercing', actor.id);
      const dc = 8 + getProficiencyBonus(actor.level) + getAbilityMod(actor.abilities.DEX);
      const save = this._rollSave(target, 'STR', dc);
      if (!save.success) {
        addCondition(target, 'pinned', 2, actor.id);
        this.log(`${target.name} 衣摆被冷箭钉入石缝（力量豁免 ${save.total} vs DC ${dc}），移速减半！`, 'status', ICON_KEYS.EYE);
      }
    }
    return res;
  }

  /**
   * Full D&D 5e Spell Resolution (Cantrips with Lv.5 2x & Lv.11 3x scaling, Lv.1~6 Spells + Poise/Weakness + Formula Breakdown)
   */
  _resolveSpellExecution(caster, spell, { target, point, castLevel }) {
    const baseSpellVfxMeta = resolveSpellV19VoxelVfxAndCameraProfile(spell, { castLevel, isCrit: false });
    const finalizeSpellOutcome = (payload, isCritFlag = false) => {
      const resolvedMeta = isCritFlag
        ? resolveSpellV19VoxelVfxAndCameraProfile(spell, { castLevel, isCrit: true })
        : baseSpellVfxMeta;
      this._recordTacticalVfxEvent(
        spell.id,
        caster.position,
        point || (target ? target.position : caster.position),
        {
          actorId: caster.id,
          targetId: target?.id || null,
          castLevel,
          ...resolvedMeta
        }
      );
      return {
        ...payload,
        ...resolvedMeta
      };
    };
    const dc = getSpellSaveDC(caster);
    const spellAb = caster.spellcastingAbility || 'INT';
    const spellAbName = ABILITY_NAMES[spellAb] || '智力';
    const spellMod = getAbilityMod(caster.abilities[spellAb]);
    const profBonus = getProficiencyBonus(caster.level);
    const v10Mods = evaluateUnitV10CombatModifiers(caster);
    const blessingBonus = Number(caster._narrativeBlessingBonus) || 0;
    const levelAbove = Math.max(0, castLevel - spell.level);

    // 1. Healing & Mass-Sanctuary Spells (Healing Word, Cure Wounds, Primal Worldtree Genesis)
    if (spell.attackType === 'heal') {
      let formula = spell.healDice || spell.healFormula || '2d8';
      if (levelAbove > 0 && spell.upcastDiePerLevel) {
        const baseCnt = Number(formula.split('d')[0]) + levelAbove;
        const sides = formula.split('d')[1];
        formula = `${baseCnt}d${sides}`;
      }
      const healMult = 1 + (Number(v10Mods.setBonus?.healingGivenBonusPct) || 0) / 100;
      if (spell.tacticalMechanics?.partyMassHeal && (spell.aoe?.radius || spell.aoeRadius)) {
        const rad = spell.aoe?.radius || spell.aoeRadius || 6.0;
        const center = point || caster.position;
        if (spell.surfaceType) {
          this.addSurface({ type: spell.surfaceType, x: center.x, y: center.y, z: center.z, radius: rad, turnsRemaining: 3, ownerId: caster.id });
        }
        if (spell.purifiesMiasma) {
          this._handleSurfaceElementalReactions(center, 'Radiant', caster.id, rad);
        }
        const allies = Array.from(this.combatants.values()).filter(
          (u) => u.faction === caster.faction && this.distance2D(center, u.position) <= rad + 0.5
        );
        const healedTargets = [];
        for (const ally of allies) {
          if (spell.tacticalMechanics?.cleansesDebuffs) {
            for (const cId of ['poisoned', 'blighted_soul_chill', 'paralyzed', 'blinded_blackpowder']) {
              removeCondition(ally, cId);
            }
          }
          const roll = this.roller.rollFormula(formula, { extraFlat: spell.addSpellMod ? spellMod : 0 });
          const h = this._applyHeal(ally, Math.max(1, Math.round(roll.total * healMult)));
          healedTargets.push({ unitId: ally.id, name: ally.name, healed: h });
        }
        this.log(
          `${caster.name} 施展高阶圣迹《${spell.name}》，治愈 ${healedTargets.map((x) => `${x.name}(+${x.healed})`).join('、')}！`,
          'heal',
          ICON_KEYS.HEAL
        );
        return finalizeSpellOutcome({ ok: true, massHeal: true, healedTargets });
      }

      const recipient = target || caster;
      const roll = this.roller.rollFormula(formula, { extraFlat: spell.addSpellMod ? spellMod : 0 });
      const wasDowned = recipient.hp <= 0;
      const healed = this._applyHeal(recipient, Math.max(1, Math.round(roll.total * healMult)));
      this.log(
        `${caster.name} 施展《${spell.name}》，令 ${recipient.name} 恢复 ${healed} 点生命值${wasDowned ? ' 并从濒死昏迷中重返战线！' : '。'}`,
        'heal',
        ICON_KEYS.HEAL
      );
      return finalizeSpellOutcome({ ok: true, healed, recipientId: recipient.id });
    }

    // 1B. V17 Utility / Cover / Weather Field Spells (Monsoon Rain Squall, Caravanserai Mirage Barricade)
    if (spell.attackType === 'utility_aoe') {
      const center = point || caster.position;
      const rad = spell.aoe?.radius || spell.aoeRadius || 4.0;
      if (spell.tacticalMechanics?.extinguishesOrdinaryFire) {
        this.surfaces = this.surfaces.filter(
          (s) => !((s.type === 'fire' || s.type === 'raging_fire') && this.distance2D(center, s) <= rad + s.radius * 0.5)
        );
      }
      let surf = null;
      if (spell.surfaceType) {
        surf = this.addSurface({
          type: spell.surfaceType,
          x: center.x,
          y: center.y,
          z: center.z,
          radius: rad,
          turnsRemaining: 4,
          ownerId: caster.id,
          grantsCoverState: spell.grantsCoverState || null
        });
      }
      const buffed = [];
      for (const u of this.combatants.values()) {
        if (u.hp <= 0 || this.distance2D(center, u.position) > rad) continue;
        if (spell.applyCondition) addCondition(u, spell.applyCondition, 3, caster.id);
        if (u.faction === caster.faction && spell.tacticalMechanics?.grantsTempHp) {
          const grantTmp = Number(spell.tacticalMechanics.grantsTempHp) + levelAbove * 4;
          u.tempHp = Math.max(u.tempHp || 0, grantTmp);
          buffed.push(`${u.name}(+${grantTmp}护盾)`);
        }
        if (u.faction === caster.faction && spell.grantsCoverState) {
          u.coverState = spell.grantsCoverState;
        }
      }
      this.log(
        `${caster.name} 施展《${spell.name}》，在半径 ${rad}m 构筑【${spell.surfaceType || '战术领域'}】${buffed.length ? `，庇护 ${buffed.join('、')}` : ''}！`,
        'spell',
        spell.icon || ICON_KEYS.SHIELD
      );
      return finalizeSpellOutcome({ ok: true, surfaceId: surf?.id || null, grantsCoverState: spell.grantsCoverState || null, buffed });
    }

    // 2. Shield Reaction
    if (spell.id === 'shield_reaction') {
      addCondition(caster, 'shielded_reaction', 1, caster.id);
      this.log(`${caster.name} 撑开《护盾术》，AC 提升 +5 直至下回合开始！`, 'reaction', ICON_KEYS.SHIELD);
      return finalizeSpellOutcome({ ok: true, effectiveAC: getEffectiveAC(caster) });
    }

    // 3. Magic Missile (Auto-hit darts + Upcast + Shield block check)
    if (spell.attackType === 'auto_hit') {
      if (!target) return { ok: false, reason: '《魔法飞弹》需要指定目标。' };
      this._maybeTriggerShieldReaction(target, 99, false, true);
      if (hasCondition(target, 'shielded_reaction')) {
        this.log(`${caster.name} 射出《魔法飞弹》，却被 ${target.name} 的《护盾术》力场尽数弹开！`, 'spell', ICON_KEYS.SHIELD);
        return finalizeSpellOutcome({ ok: true, blockedByShield: true, damage: 0 });
      }
      const darts = (spell.dartCount || 3) + levelAbove * (spell.upcastBonusDartsPerLevel || 1);
      let totalForce = 0;
      const dartRolls = [];
      for (let i = 0; i < darts; i += 1) {
        const r = this.roller.rollFormula('1d4+1');
        dartRolls.push(r.total);
        totalForce += r.total;
      }
      const applied = this._applyDamage(target, totalForce, 'Force', caster.id);
      this._applyPoiseImpact(caster, target, { damageType: 'Force', basePoiseDamage: 14 });
      this.log(
        `${caster.name} 施展 ${castLevel} 环《魔法飞弹》，${darts} 枚力场飞弹必中 ${target.name}（[${dartRolls.join('+')}]），共造成 ${applied} 点力场伤害。`,
        'spell',
        ICON_KEYS.SCROLL
      );
      return finalizeSpellOutcome({ ok: true, darts, damage: applied });
    }

    // 4. Sleep (5d8 HP Pool, no save!)
    if (spell.attackType === 'hp_pool') {
      const diceCnt = 5 + levelAbove * 2;
      const poolRoll = this.roller.rollFormula(`${diceCnt}d8`);
      let remainingPool = poolRoll.total;
      const candidates = Array.from(this.combatants.values())
        .filter(
          (u) =>
            u.hp > 0 &&
            !shouldProtectFriendlyEntityFromHarm(u, caster, spell) &&
            u.faction !== caster.faction &&
            this.distance2D(point, u.position) <= (spell.aoe?.radius || 4.0) &&
            u.raceId !== 'high_elf'
        )
        .sort((a, b) => a.hp - b.hp);

      const sleptNames = [];
      for (const foe of candidates) {
        if (foe.hp <= remainingPool) {
          remainingPool -= foe.hp;
          addCondition(foe, 'asleep', 2, caster.id);
          if (foe.concentratingOn) this.breakConcentration(foe, '陷入魔法沉睡');
          sleptNames.push(foe.name);
        }
      }
      this.log(
        `${caster.name} 施展《睡眠术》（生命池 ${poolRoll.total}），${
          sleptNames.length > 0 ? `${sleptNames.join('、')} 软倒沉睡！` : '区域内敌人生命值过高，未能催眠。'
        }`,
        'spell',
        ICON_KEYS.EYE
      );
      return finalizeSpellOutcome({ ok: true, pool: poolRoll.total, sleptNames });
    }

    // 5. Debuff Marks (Hex / Hunter's Mark)
    if (spell.attackType === 'debuff') {
      if (!target) return { ok: false, reason: `《${spell.name}》需要指定目标。` };
      addCondition(target, spell.inflictsCondition, 5, caster.id);
      this.log(`${caster.name} 以《${spell.name}》锁定 ${target.name}。`, 'spell', spell.icon);
      return finalizeSpellOutcome({ ok: true, markedTargetId: target.id });
    }

    // 6. Surface / Hazard / Aura Spells (Grease, Cloud of Daggers, Spirit Guardians)
    if (spell.id === 'grease') {
      const surf = this.addSurface({
        type: 'grease',
        x: point.x,
        y: point.y,
        z: point.z,
        radius: 3.5,
        turnsRemaining: 5,
        ownerId: caster.id
      });
      const slipped = [];
      for (const foe of this.combatants.values()) {
        if (foe.hp > 0 && !shouldProtectFriendlyEntityFromHarm(foe, caster, spell) && this.distance2D(point, foe.position) <= 3.5) {
          const save = this._rollSave(foe, 'DEX', dc);
          if (!save.success) {
            addCondition(foe, 'prone', 1, caster.id);
            slipped.push(foe.name);
          }
        }
      }
      this.log(
        `${caster.name} 铺开半径 3.5m《油腻术》地表${slipped.length > 0 ? `，${slipped.join('、')} 立足不稳摔倒在地！` : '。'}`,
        'spell',
        ICON_KEYS.DIP
      );
      return finalizeSpellOutcome({ ok: true, surfaceId: surf.id, slipped });
    }

    if (spell.id === 'cloud_of_daggers') {
      const surf = this.addSurface({
        type: 'daggers',
        x: point.x,
        y: point.y,
        z: point.z,
        radius: 2.0,
        turnsRemaining: 4,
        ownerId: caster.id
      });
      if (caster.concentratingOn) caster.concentratingOn.surfaceId = surf.id;
      const diceCnt = 4 + levelAbove * 2;
      const hitList = [];
      for (const foe of this.combatants.values()) {
        if (foe.hp > 0 && !shouldProtectFriendlyEntityFromHarm(foe, caster, spell) && this.distance2D(point, foe.position) <= 2.0) {
          const dmg = this.roller.rollFormula(`${diceCnt}d4`).total;
          this._applyDamage(foe, dmg, 'Slashing', caster.id);
          this._applyPoiseImpact(caster, foe, { damageType: 'Slashing', basePoiseDamage: 14 });
          hitList.push(`${foe.name}(${dmg})`);
        }
      }
      this.log(
        `${caster.name} 召来狂旋的《匕首之云》封锁隘口${hitList.length ? `，瞬间割伤 ${hitList.join('、')}` : ''}。`,
        'spell',
        ICON_KEYS.SWORD
      );
      return finalizeSpellOutcome({ ok: true, surfaceId: surf.id });
    }

    if (spell.id === 'spirit_guardians') {
      this.log(`${caster.name} 诵响沉钟圣咏，周身 4.5m 浮现《灵体卫士》辉光结界！`, 'spell', ICON_KEYS.CHALICE);
      return finalizeSpellOutcome({ ok: true, auraActive: true });
    }

    // 7. Single/Multi Ranged Spell Attacks (Fire Bolt, Ray of Frost, Eldritch Blast, Guiding Bolt, Scorching Ray, Chile Gale Hawk Volley)
    if (spell.attackType === 'ranged_spell' || spell.attackType === 'multi_ray' || spell.attackType === 'melee_spell') {
      if (!target) return { ok: false, reason: `《${spell.name}》需要指定敌方目标。` };
      const isRangedSpell = spell.attackType !== 'melee_spell';
      const baseRayCnt = spell.rayCount || spell.tacticalMechanics?.rayCount || 3;
      const rays = spell.attackType === 'multi_ray' ? baseRayCnt + levelAbove : 1;
      const spatial = this.evaluateSpatialTacticalModifiers(caster, target, {
        isRanged: isRangedSpell,
        isSpell: true,
        ignoresCover: Boolean(spell.ignoresCoverAndElevation)
      });
      const elev = spell.usesElevationRule ? spatial.elevation : { hitBonus: 0, critChanceBonusPct: 0, termName: null };
      const cover = spatial.cover;
      const equipSpellAtk =
        (Number(caster.spellAttackBonus) || 0) +
        v10Mods.affixGear.spellAttackBonus +
        (v10Mods.setBonus?.spellAttackBonus || 0) +
        (Number(v10Mods.elixir?.spellAttackBonus) || 0);

      const modifierTerms = [
        { label: spellAbName, value: spellMod, alwaysShow: true },
        { label: '熟练', value: profBonus, alwaysShow: true },
        { label: '法器词缀', value: equipSpellAtk },
        { label: elev.termName || '高差', value: elev.hitBonus },
        { label: '料理', value: v10Mods.meal.spellAttackBonus },
        { label: '公会', value: v10Mods.guild.spellAttackBonus },
        { label: '叙事祝福', value: blessingBonus }
      ];
      const totalSpellAtkMod = modifierTerms.reduce((s, t) => s + (Number(t.value) || 0), 0);

      let totalDealt = 0;
      let hits = 0;
      let anyCrit = false;
      const formulaLogs = [];

      for (let r = 0; r < rays; r += 1) {
        if (target.hp <= 0) break;
        const adv = caster.hidden || hasCondition(target, 'paralyzed') || hasCondition(target, 'guided_advantage');
        const disadv = hasCondition(caster, 'frightened') || hasCondition(caster, 'mocked_disadvantage');
        const d20 = this.roller.rollD20({ modifier: totalSpellAtkMod, advantage: adv, disadvantage: disadv });
        caster.hidden = false;

        const spellBaseCritMin = caster.featFlags?.spellCritThreshold || 20;
        if (this._evaluateExtendedCrit(d20.natural, d20.isFumble, spellBaseCritMin, spatial.totalCritChanceBonusPct)) {
          d20.isCrit = true;
        }

        this._maybeTriggerShieldReaction(target, d20.total, d20.isCrit, false);
        const targetAC = Math.min(V19_BOUNDED_BALANCE_ENVELOPE.acHardCeiling, getEffectiveAC(target) + cover.acBonus);
        const formulaStr = this._formatAttackFormulaBreakdown(
          d20.natural,
          modifierTerms,
          d20.total,
          targetAC,
          d20.advantageState
        );
        formulaLogs.push(formulaStr);

        if (d20.isCrit || (!d20.isFumble && d20.total >= targetAC)) {
          hits += 1;
          if (d20.isCrit) anyCrit = true;
          removeCondition(target, 'guided_advantage');
          let formula =
            spell.attackType === 'multi_ray'
              ? spell.rayDice || spell.tacticalMechanics?.rayDice || spell.damageDice || '2d6'
              : spell.damageDice || spell.damageFormula || '1d10';
          if (spell.level === 0) {
            formula = scaleCantripDiceV10(formula, caster.level);
          } else if (levelAbove > 0 && spell.upcastDiePerLevel) {
            const baseCnt = Number(formula.split('d')[0]) + levelAbove;
            formula = `${baseCnt}d${formula.split('d')[1]}`;
          }
          const extraCha = spell.addChaBonus ? Math.max(0, getAbilityMod(caster.abilities.CHA)) : 0;
          const dmgRoll = this.roller.rollFormula(formula, { isCrit: d20.isCrit, extraFlat: extraCha });
          let rayDmg = dmgRoll.total + v10Mods.meal.damageBonus + v10Mods.guild.damageBonus;
          if (v10Mods.setBonus?.astralForceBonusDice) {
            rayDmg += this.roller.rollFormula(v10Mods.setBonus.astralForceBonusDice, { isCrit: d20.isCrit }).total;
          }
          if (caster.concentratingOn?.spellId === 'hex' && caster.concentratingOn.targetIds.includes(target.id)) {
            rayDmg += this.roller.rollFormula('1d6', { isCrit: d20.isCrit }).total;
          }
          const rayEco = evaluateMonsterEcologicalWeaknessAndButchery({
            attacker: caster,
            target,
            spell,
            damageType: spell.damageType,
            surfaces: this.getSurfacesAt(target.position.x, target.position.z),
            applyStateMutations: true
          });
          if (rayEco.forceCrit) anyCrit = true;
          if (rayEco.damageMultiplier !== 1.0) rayDmg = Math.max(1, Math.round(rayDmg * rayEco.damageMultiplier));
          if (rayEco.extraBurstDice) rayDmg += this.roller.rollFormula(rayEco.extraBurstDice).total;
          totalDealt += this._applyDamage(target, rayDmg, spell.damageType, caster.id);
          this._applyPoiseImpact(caster, target, {
            damageType: spell.damageType,
            basePoiseDamage: spell.level === 0 ? 14 : 20,
            isCrit: d20.isCrit,
            isShoveOrKnockback: Boolean(spell.knockbackMeters)
          });

          if (spell.slowMeters) addCondition(target, 'slowed_frost', 1, caster.id);
          if (spell.inflictsCondition) addCondition(target, spell.inflictsCondition, 2, caster.id);
          if (spell.knockbackMeters && target.hp > 0) {
            const push = this.applyForcedDisplacement(caster.position, target, spell.knockbackMeters, caster.id);
            if (push.fellCliff) {
              this.log(`${target.name} 被《${spell.name}》轰落 ${push.dropHeight.toFixed(1)}m 断崖，额外承受 ${push.fallDamage} 点坠落伤害！`, 'spell', spell.icon);
            }
          }
        }
      }

      if (spell.damageType) {
        this._handleSurfaceElementalReactions(target.position, spell.damageType, caster.id, 2.0);
      }
      this.log(
        `${caster.name} 施展《${spell.name}》攻击 ${target.name}（${formulaLogs[0] || ''}）：命中 ${hits}/${rays} 次，共造成 ${totalDealt} 点伤害。`,
        'spell',
        spell.icon
      );
      return finalizeSpellOutcome({ ok: true, hits, rays, isCrit: anyCrit, damage: totalDealt, spatialModifiers: spatial, formulaBreakdown: formulaLogs[0] || null }, anyCrit);
    }

    // 8. Saving Throw Spells (Cantrips + Lv.1~6 AoEs: Sacred Flame, Thunderwave, Shatter, Fireball, Lightning Bolt, Ice Storm, Wall of Fire, Cone of Cold, Flame Strike, Chain Lightning, Sunbeam)
    const affectedTargets = this._collectSpellTargets(caster, spell, target, point);
    let formula = spell.damageDice || null;
    if (formula) {
      if (spell.level === 0) {
        formula = scaleCantripDiceV10(formula, caster.level);
      } else if (levelAbove > 0 && spell.upcastDiePerLevel) {
        const baseCnt = Number(formula.split('d')[0]) + levelAbove;
        formula = `${baseCnt}d${formula.split('d')[1]}`;
      }
    }

    const baseSharedRoll = formula ? this.roller.rollFormula(formula).total : 0;
    const outcomes = [];

    let spawnedSurface = null;
    if (spell.id === 'wall_of_fire') {
      spawnedSurface = this.addSurface({ type: 'fire', x: point.x, y: point.y, z: point.z, radius: 3.5, turnsRemaining: 4, ownerId: caster.id });
      if (caster.concentratingOn) caster.concentratingOn.surfaceId = spawnedSurface.id;
    } else if (spell.id === 'ice_storm') {
      spawnedSurface = this.addSurface({ type: 'ice', x: point.x, y: point.y, z: point.z, radius: 4.5, turnsRemaining: 3, ownerId: caster.id });
    } else if (spell.surfaceType) {
      const surfR = spell.aoe?.radius || spell.aoeRadius || 3.5;
      spawnedSurface = this.addSurface({
        type: spell.surfaceType,
        x: point.x,
        y: point.y,
        z: point.z,
        radius: surfR,
        turnsRemaining: spell.concentration ? 4 : 3,
        ownerId: caster.id,
        grantsCoverState: spell.grantsCoverState || null
      });
      if (caster.concentratingOn) caster.concentratingOn.surfaceId = spawnedSurface.id;
      if (spell.grantsCoverState) {
        for (const ally of this.combatants.values()) {
          if (ally.hp > 0 && ally.faction === caster.faction && this.distance2D(point, ally.position) <= surfR) {
            ally.coverState = spell.grantsCoverState;
          }
        }
      }
    }

    if (spell.tacticalMechanics?.healsAlliesInZone) {
      const hRad = spell.aoe?.radius || spell.aoeRadius || 4.5;
      for (const ally of this.combatants.values()) {
        if (ally.hp > 0 && ally.faction === caster.faction && this.distance2D(point, ally.position) <= hRad) {
          this._applyHeal(ally, this.roller.rollFormula(spell.tacticalMechanics.healsAlliesInZone).total);
        }
      }
    }

    for (const victim of affectedTargets) {
      const saveEco = evaluateMonsterEcologicalWeaknessAndButchery({
        attacker: caster,
        target: victim,
        spell,
        damageType: spell.damageType,
        surfaces: this.getSurfacesAt(victim.position.x, victim.position.z),
        applyStateMutations: true
      });
      if (saveEco.defensiveCounterTriggered && (saveEco.gazeReflected || saveEco.sonicAutoExempt)) {
        outcomes.push(`${victim.name}(生态反制免疫：${saveEco.triggerCode})`);
        continue;
      }
      let save = this._rollSave(victim, spell.saveAbility || 'DEX', dc, {
        coverOrigin: point || caster.position,
        ignoresCover: Boolean(spell.ignoresCoverAndElevation)
      });
      // Boss Legendary Resistance in Tactician / Honour Mode
      if (!save.success && (victim.legendaryResistancesRemaining || 0) > 0 && spell.inflictsCondition) {
        victim.legendaryResistancesRemaining -= 1;
        save = { ...save, success: true, legendaryResisted: true };
        this.log(`【传奇抗性】${victim.name} 燃尽深渊权柄强行豁免《${spell.name}》（剩余传奇抗性 ${victim.legendaryResistancesRemaining}）！`, 'reaction', ICON_KEYS.SKULL);
      }

      let dealt = 0;
      if (formula) {
        let raw = baseSharedRoll + v10Mods.meal.damageBonus + v10Mods.guild.damageBonus;
        if (v10Mods.setBonus?.astralForceBonusDice) {
          raw += this.roller.rollFormula(v10Mods.setBonus.astralForceBonusDice).total;
        }
        if (saveEco.damageMultiplier !== 1.0) {
          raw = Math.max(1, Math.round(raw * saveEco.damageMultiplier));
        }
        if (saveEco.extraBurstDice) {
          raw += this.roller.rollFormula(saveEco.extraBurstDice).total;
        }
        if (!save.success) {
          dealt = this._applyDamage(victim, raw, spell.damageType, caster.id);
        } else if (spell.halfOnSave) {
          dealt = this._applyDamage(victim, Math.floor(raw / 2), spell.damageType, caster.id);
        }
        if (dealt > 0) {
          this._applyPoiseImpact(caster, victim, {
            damageType: spell.damageType,
            basePoiseDamage: spell.level >= 4 ? 26 : spell.level >= 2 ? 20 : 14,
            isShoveOrKnockback: Boolean(!save.success && spell.knockbackMeters)
          });
        }
      }

      if (!save.success) {
        if (spell.inflictsCondition) {
          addCondition(victim, spell.inflictsCondition, spell.concentration ? 4 : 2, caster.id);
        }
        if (spell.knockbackMeters && victim.hp > 0) {
          const push = this.applyForcedDisplacement(caster.position, victim, spell.knockbackMeters, caster.id);
          outcomes.push(
            `${victim.name}(豁免失败 ${dealt}伤${
              push.fellCliff ? ` + 坠崖${push.dropHeight.toFixed(1)}m受${push.fallDamage}伤倒地` : ` 震退${spell.knockbackMeters}m`
            })`
          );
          continue;
        }
      }
      outcomes.push(`${victim.name}(${save.success ? '豁免成功' : '豁免失败'}${formula ? ` ${dealt}伤` : ''})`);
    }

    const reactionRadius = spell.aoe?.length || spell.aoe?.radius || spell.aoeRadius || 3.0;
    const triggeredCombos = [];
    if (spell.ignitesGrease || spell.damageType === 'Fire') {
      triggeredCombos.push(...this._handleSurfaceElementalReactions(point, 'Fire', caster.id, reactionRadius));
    }
    if (spell.electrifiesWater || spell.damageType === 'Lightning') {
      triggeredCombos.push(...this._handleSurfaceElementalReactions(point, 'Lightning', caster.id, reactionRadius));
    }
    if (spell.shattersIce || spell.damageType === 'Bludgeoning') {
      triggeredCombos.push(...this._handleSurfaceElementalReactions(point, 'Bludgeoning', caster.id, reactionRadius));
    }
    if (spell.purifiesMiasma || spell.damageType === 'Radiant' || spell.tacticalMechanics?.sacredBellResonance) {
      triggeredCombos.push(
        ...this._handleSurfaceElementalReactions(
          point,
          spell.damageType === 'Thunder' ? 'Thunder' : 'Radiant',
          caster.id,
          reactionRadius
        )
      );
    }
    if (spell.damageType === 'Cold' && !spell.surfaceType) {
      triggeredCombos.push(...this._handleSurfaceElementalReactions(point, 'Cold', caster.id, reactionRadius));
    }

    if (spell.tacticalMechanics?.breaksHostileConcentrationOnFail) {
      for (const victim of affectedTargets) {
        if (victim.concentratingOn && victim.faction !== caster.faction) {
          this.breakConcentration(victim, `《${spell.name}》星轨封禁`);
        }
      }
    }

    this.log(
      `${caster.name} 施展《${spell.name}》（DC ${dc}${formula ? `，骰式 ${formula}` : ''}）：${outcomes.length > 0 ? outcomes.join('；') : '未波及任何目标'}。`,
      'spell',
      spell.icon
    );
    return finalizeSpellOutcome({ ok: true, dc, formula, outcomes, surfaceId: spawnedSurface?.id || null, surfaceCombos: triggeredCombos });
  }

  _collectSpellTargets(caster, spell, directTarget, point) {
    if (!spell.aoe) {
      if (!directTarget || shouldProtectFriendlyEntityFromHarm(directTarget, caster, spell)) return [];
      return [directTarget];
    }
    const casterProfile = resolveBossSizeTierProfile(caster);
    const baseR = spell.aoe.radius || spell.aoe.length || 4.0;
    const isBossScaledCaster =
      casterProfile.telegraphMultiplier > 1.05 && (caster?.isBoss || caster?.faction === 'hostile');

    if (isBossScaledCaster && spell.aoe.shape === 'cone') {
      const coneSpec = computeAdaptiveBossTelegraphSpec(caster, {
        pattern: 'breath_cone',
        baseLength: baseR,
        targetPoint: point
      });
      return Array.from(this.combatants.values()).filter(
        (u) => u.hp > 0 && !shouldProtectFriendlyEntityFromHarm(u, caster, spell) && u.faction !== caster.faction && coneSpec.isTargetHit(u)
      );
    }

    const r = isBossScaledCaster ? baseR * casterProfile.telegraphMultiplier : baseR;
    return Array.from(this.combatants.values()).filter((u) => {
      if (u.hp <= 0 || shouldProtectFriendlyEntityFromHarm(u, caster, spell)) return false;
      const victimPad = this.getUnitFootprintRadius(u, 0.65) > 0.85 ? this.getUnitFootprintRadius(u, 0.65) : 0;
      if (spell.id === 'fireball' || spell.id === 'shatter' || spell.id === 'ice_storm') {
        return this.distance2D(point, u.position) <= r + victimPad;
      }
      return u.faction !== caster.faction && this.distance2D(point, u.position) <= r + victimPad;
    });
  }

  _handleSurfaceElementalReactions(impactPoint, damageType, sourceId, blastRadius = 2.5) {
    return resolveElementalSurfaceComboReaction(this, impactPoint, damageType, sourceId, blastRadius);
  }

  /**
   * Saving Throw Helper (Handles Paralyzed auto-fail, Cover +2/+5 DEX Save, Dwarven Poison Advantage, Meal/Guild/Set/Feat Save Bonuses)
   */
  _recordSaveTelemetry(unit, abilityKey, dc, naturalRoll, total, success) {
    if (!this._activeTelemetry || !unit?.id) return;
    const normAb = ABILITIES.includes(abilityKey) ? abilityKey : 'DEX';
    this._activeTelemetry.savingThrows.push({
      targetId: String(unit.id),
      ability: normAb,
      dc: Number(dc) || 10,
      roll: Number(naturalRoll) || 1,
      modifier: (Number(total) || 1) - (Number(naturalRoll) || 1),
      total: Number(total) || 1,
      success: Boolean(success)
    });
  }

  _rollSave(unit, abilityKey, dc, { isPoison = false, extraBonus = 0, coverOrigin = null, ignoresCover = false } = {}) {
    if ((abilityKey === 'STR' || abilityKey === 'DEX') && (hasCondition(unit, 'paralyzed') || hasCondition(unit, 'asleep'))) {
      this._recordSaveTelemetry(unit, abilityKey, dc, 1, 1, false);
      return { natural: 1, total: 1, dc, success: false, autoFailed: true, coverDexBonus: 0 };
    }
    let coverDexBonus = 0;
    if (abilityKey === 'DEX' && !ignoresCover) {
      const dummyAttacker = coverOrigin ? { position: coverOrigin } : null;
      const sp = this.evaluateSpatialTacticalModifiers(dummyAttacker, unit, { isRanged: true, ignoresCover });
      coverDexBonus = sp.coverDexSaveBonus;
      if (unit?.featFlags?.trapAndAoeDexSaveBonus) {
        coverDexBonus += Number(unit.featFlags.trapAndAoeDexSaveBonus) || 0;
      }
    }
    const bonus = getSavingThrowBonus(unit, abilityKey) + (Number(extraBonus) || 0) + coverDexBonus;
    const adv =
      (isPoison && unit.raceId === 'shield_dwarf') ||
      (abilityKey === 'CON' && Boolean(unit.concentratingOn) && Boolean(unit.featFlags?.concentrationSaveAdvantage));
    const disadv = abilityKey === 'DEX' && hasCondition(unit, 'partial_petrification_slow');
    let d20 = this.roller.rollD20({ modifier: bonus, advantage: adv, disadvantage: disadv });
    let success = d20.isCrit ? true : d20.isFumble ? false : d20.total >= dc;
    const uV10 = evaluateUnitV10CombatModifiers(unit);
    const maxLagrange = Number(uV10.totals.lagrangeD20RerollPerEncounter) || 0;
    if (!success && maxLagrange > (Number(unit._lagrangeRerollsUsed) || 0)) {
      unit._lagrangeRerollsUsed = (Number(unit._lagrangeRerollsUsed) || 0) + 1;
      const rerolled = this.roller.rollD20({ modifier: bonus, advantage: adv, disadvantage: disadv });
      const rerollSuccess = rerolled.isCrit ? true : rerolled.isFumble ? false : rerolled.total >= dc;
      this.log(
        `【拉格朗日时空阻尼】${unit.name} 重置失败的 ${ABILITY_NAMES[abilityKey] || abilityKey} 豁免（${d20.natural} -> ${rerolled.natural}）！`,
        'reaction',
        ICON_KEYS.SCROLL
      );
      if (rerolled.total >= d20.total || rerollSuccess) {
        d20 = { ...rerolled, lagrangeRerolled: true };
        success = rerollSuccess;
      }
    }
    if (success && (Number(uV10.setBonus?.manaRefluxTempHpOnSave) || 0) > 0) {
      unit.tempHp = Math.max(unit.tempHp || 0, Number(uV10.setBonus.manaRefluxTempHpOnSave));
    }
    this._recordSaveTelemetry(unit, abilityKey, dc, d20.natural, d20.total, success);
    return { ...d20, dc, success, coverDexBonus };
  }

  /**
   * Reaction Triggers: Shield (+5 AC) & Hellish Rebuke (2d10 Fire retaliation)
   */
  _maybeTriggerShieldReaction(defender, incomingAttackTotal, isCrit, isMagicMissile = false) {
    if (!defender || defender.hp <= 0 || !defender.autoUseShieldReaction) return false;
    if (defender.reaction < 1 || hasCondition(defender, 'stagger_break') || !defender.knownActions.includes('shield_reaction')) return false;
    if (hasCondition(defender, 'shielded_reaction') || isCrit) return false;

    const currentAC = getEffectiveAC(defender);
    const wouldBlockAttack = !isMagicMissile && incomingAttackTotal >= currentAC && incomingAttackTotal < currentAC + 5;
    if (!isMagicMissile && !wouldBlockAttack) return false;

    const slotCheck = this._consumeSpellSlot(defender, 1);
    if (!slotCheck.ok) return false;

    defender.reaction -= 1;
    addCondition(defender, 'shielded_reaction', 1, defender.id);
    this.log(`${defender.name} 瞬间触发反应《护盾术》，AC 跃升 +5 挡下攻势！`, 'reaction', ICON_KEYS.SHIELD);
    return true;
  }

  triggerHellishRebukeReaction(defenderId, attackerId) {
    const defender = this.combatants.get(defenderId);
    const attacker = this.combatants.get(attackerId);
    if (!defender || !attacker || defender.hp <= 0 || attacker.hp <= 0) return { ok: false, reason: '无法触发炼狱叱喝。' };
    if (defender.reaction < 1 || hasCondition(defender, 'stagger_break') || !defender.knownActions.includes('hellish_rebuke')) {
      return { ok: false, reason: '无可用反应或未习得《炼狱叱喝》。' };
    }
    return this.executeAction({
      actorId: defenderId,
      actionId: 'hellish_rebuke',
      targetId: attackerId
    });
  }

  /**
   * Damage Application:
   * - Difficulty damage scaling (Story: party 1.25x / enemy 0.70x; Honour: enemy 1.15x)
   * - Stagger Break (+35% damage taken!)
   * - Resistances (unit + Meal + Affix/Rune + Set) & Elemental Adept pierce
   * - Sleep wake-up & Concentration CON Save
   */
  _applyDamage(target, rawAmount, damageType = 'Physical', sourceId = null) {
    const sourceUnit = sourceId ? this.combatants.get(sourceId) : null;
    if (!target || shouldProtectFriendlyEntityFromHarm(target, sourceUnit)) {
      return 0;
    }
    const rawTotal = Math.max(0, Math.round(Number(rawAmount) || 0));
    if (Array.isArray(target.immunities) && target.immunities.includes(damageType)) {
      if (this._activeTelemetry) {
        this._activeTelemetry.damageRolls.push({
          damageType: String(damageType || 'Physical'),
          rawTotal,
          appliedTotal: 0,
          resisted: false,
          vulnerable: false,
          immune: true
        });
      }
      return 0;
    }
    let dmg = Math.max(0, Number(rawAmount) || 0);
    if (dmg <= 0) return 0;

    let diffPctDelta = 0;
    if (sourceUnit && sourceUnit.faction !== target.faction) {
      if (sourceUnit.faction === 'party') {
        diffPctDelta = (Number(this.difficultyConfig.partyDamageMultiplier) || 1.0) - 1.0;
      } else if (sourceUnit.faction === 'hostile') {
        diffPctDelta = (Number(this.difficultyConfig.enemyDamageMultiplier) || 1.0) - 1.0;
      }
    }

    const sourceSynergy = sourceUnit ? evaluateBoundedConsumableAndSongSynergy(sourceUnit) : null;
    const targetSynergy = evaluateBoundedConsumableAndSongSynergy(target);
    const staggerPct = hasCondition(target, 'stagger_break') ? 0.35 : 0;
    const rawPctPool = (sourceSynergy ? sourceSynergy.rawDamagePctBonus : 0) + staggerPct + diffPctDelta;
    const boundedMult =
      rawPctPool >= 0
        ? applyBoundedMultiplierSoftCap(
            rawPctPool,
            V19_BOUNDED_BALANCE_ENVELOPE.multiplierSoftCap.knee,
            V19_BOUNDED_BALANCE_ENVELOPE.multiplierSoftCap.hardCeiling
          )
        : Math.max(0.35, 1 + rawPctPool);
    dmg *= boundedMult;

    dmg = Math.max(1, Math.round(dmg));

    const targetV10 = evaluateUnitV10CombatModifiers(target);
    const allResistances = new Set([
      ...(target.resistances || []),
      ...targetV10.totals.resistances,
      ...(hasCondition(target, 'pack_antidote_ward') ? ['Poison'] : [])
    ]);
    const sourceV10 = sourceUnit ? evaluateUnitV10CombatModifiers(sourceUnit) : null;
    const isPhysicalType = damageType === 'Slashing' || damageType === 'Piercing' || damageType === 'Bludgeoning' || damageType === 'Physical';
    const piercedBySilverOil =
      isPhysicalType &&
      Boolean(sourceUnit?.activeWeaponOil?.countsAsSilvered) &&
      (target.creatureArchetype === 'undead' ||
        target.creatureArchetype === 'abyss_cultist' ||
        target.creatureArchetype === 'abyss_boss' ||
        target.nonMagicalPhysicalResist === true);
    const piercedBySet =
      Boolean(sourceV10?.setBonus?.piercePoisonResistance) && (damageType === 'Poison' || damageType === 'Acid');
    const piercedByAdept =
      piercedBySilverOil ||
      piercedBySet ||
      (Array.isArray(sourceUnit?.featFlags?.ignoreResistances) &&
        sourceUnit.featFlags.ignoreResistances.includes(damageType));

    if (allResistances.has(damageType) && !piercedByAdept) {
      dmg = Math.max(1, Math.floor(dmg / 2));
    }

    if (damageType === 'Cold' && targetSynergy.coldFlatReduction > 0) {
      dmg = Math.max(1, dmg - targetSynergy.coldFlatReduction);
    } else if (damageType === 'Fire' && targetSynergy.fireFlatReduction > 0) {
      dmg = Math.max(1, dmg - targetSynergy.fireFlatReduction);
    }

    // V19 Level-Aware Single-Hit Soft-Cap & Per-Turn Maximum Burst Envelope (< 180 at Lv.20)
    const srcLv = Math.max(1, Math.min(20, Number(sourceUnit?.level) || 1));
    const singleHitCeiling = Math.min(156, Math.round(24 + srcLv * 6.6));
    if (dmg > singleHitCeiling) {
      dmg = singleHitCeiling;
    }
    if (sourceUnit && sourceUnit.id !== target.id) {
      const turnStamp = `${this.round}:${this.turnIndex}:${Number(sourceUnit._manualTurnEpoch) || 0}`;
      if (sourceUnit._turnLedgerStamp !== turnStamp) {
        sourceUnit._turnLedgerStamp = turnStamp;
        sourceUnit._turnDamageDealtLedger = 0;
      }
      const turnBurstHardCeiling = Math.min(
        176,
        V19_BOUNDED_BALANCE_ENVELOPE.maxSingleTurnBurstCeiling || 176
      );
      const alreadyDealt = Number(sourceUnit._turnDamageDealtLedger) || 0;
      const remainingTurnBudget = Math.max(0, turnBurstHardCeiling - alreadyDealt);
      dmg = Math.min(dmg, remainingTurnBudget);
      sourceUnit._turnDamageDealtLedger = alreadyDealt + dmg;
      if (dmg <= 0) return 0;
    }
    if (
      (targetV10.totals.netherfireResistancePct || 0) > 0 &&
      (damageType === 'Netherfire' ||
        (damageType === 'Necrotic' && sourceUnit?.monsterSpeciesId === 'headless_dullahan'))
    ) {
      dmg = Math.max(1, Math.round(dmg * (1 - targetV10.totals.netherfireResistancePct / 100)));
    }

    const wasResisted = allResistances.has(damageType) && !piercedByAdept;
    const wasVulnerable =
      hasCondition(target, 'stagger_break') ||
      (Array.isArray(target.weaknesses) && target.weaknesses.includes(damageType)) ||
      (Array.isArray(target.vulnerabilities) && target.vulnerabilities.includes(damageType));

    let tempAbsorbed = 0;
    if (target.tempHp > 0) {
      tempAbsorbed = Math.min(target.tempHp, dmg);
      target.tempHp -= tempAbsorbed;
      dmg -= tempAbsorbed;
    }

    const hpBeforeHit = target.hp;
    target.hp = Math.max(0, target.hp - dmg);
    const actualAppliedDamage = tempAbsorbed + Math.max(0, hpBeforeHit - target.hp);
    if (this._activeTelemetry) {
      this._activeTelemetry.damageRolls.push({
        damageType: String(damageType || 'Physical'),
        rawTotal,
        appliedTotal: actualAppliedDamage,
        resisted: wasResisted,
        vulnerable: wasVulnerable,
        immune: false
      });
    }

    // V18 Set 16 (set_dullahan_twilight_oath) 4-Piece Bonus: Centennial Undying Nightwatch Cheat-Death & Judgment Counter
    if (
      target.hp <= 0 &&
      hpBeforeHit > 0 &&
      targetV10.setBonus?.undyingNightwatchCheatDeath &&
      !target._undyingNightwatchUsed
    ) {
      target._undyingNightwatchUsed = true;
      target.hp = 1;
      const vigilShield = Number(targetV10.setBonus.undyingNightwatchShieldTempHp) || 12;
      target.tempHp = Math.max(target.tempHp || 0, vigilShield);
      this.log(
        `【百年守夜不屈】${target.name} 燃起白百合誓约冥焰拒绝倒下（锁血 1 HP 并获 +${vigilShield} 守夜护盾）！`,
        'reaction',
        ICON_KEYS.SHIELD
      );
      if (sourceUnit && sourceUnit.hp > 0 && sourceUnit.id !== target.id) {
        const counterDice = targetV10.setBonus.undyingNightwatchCounterDice || '2d10+4';
        const counterType = targetV10.setBonus.undyingNightwatchCounterType || 'Radiant';
        const counterRaw = this.roller.rollFormula(counterDice).total;
        const counterDealt = this._applyDamage(sourceUnit, counterRaw, counterType, target.id);
        this.log(
          `【冥焰圣裁剑气】${target.name} 反手斩出一道白百合冥焰剑芒，重创 ${sourceUnit.name} ${counterDealt} 点${counterType}伤害！`,
          'reaction',
          ICON_KEYS.SWORD
        );
      }
    }

    // V18 Automatic Pristine Culinary Ingredient & Mana-Core Harvest upon defeating an Ecological Monster
    if (target.hp <= 0 && hpBeforeHit > 0 && inferMonsterEcologicalSpeciesId(target)) {
      const harvestEval = evaluateMonsterEcologicalWeaknessAndButchery({
        attacker: sourceUnit,
        target,
        damageType,
        isDefeated: true,
        applyStateMutations: true
      });
      if (harvestEval.butcheryHarvest) {
        this.ecologicalHarvestDrops.push(harvestEval.butcheryHarvest);
        const ing = harvestEval.butcheryHarvest.ingredient;
        const core = harvestEval.butcheryHarvest.manaCore;
        this.log(
          `【庖丁食材收获】击败 ${target.name}，获得${ing.pristineCulinaryGrade ? '【完好特级食材】' : '【受损普通食材】'}《${ing.name}》x${ing.quantity} 与《${core.name}》！`,
          'loot',
          ICON_KEYS.CHALICE
        );
      }
    }

    if (dmg > 0 && hasCondition(target, 'asleep')) {
      removeCondition(target, 'asleep');
      this.log(`${target.name} 在剧痛中从沉睡惊醒！`, 'status', ICON_KEYS.EYE);
    }

    // Concentration CON Saving Throw: DC = max(10, floor(dmg / 2)) (+ Spellbane Oil penalty)
    if (target.concentratingOn) {
      if (target.hp <= 0) {
        this.breakConcentration(target, '重伤倒地');
      } else if (dmg > 0) {
        const spellbanePenalty =
          (Number(sourceUnit?.activeWeaponOil?.breaksCasterFocusBonusDC) || 0) +
          (Number(sourceUnit?.featFlags?.enemyConcentrationDcPenalty) || 0);
        const concDC = Math.max(10, Math.floor(dmg / 2)) + spellbanePenalty;
        const save = this._rollSave(target, 'CON', concDC, {
          extraBonus: targetV10.totals.concentrationSaveBonus
        });
        if (!save.success) {
          this.log(
            `${target.name} 专注检定失败（体质豁免 ${save.total} vs DC ${concDC}），《${target.concentratingOn.spellName}》随之消散！`,
            'concentration',
            ICON_KEYS.SCROLL
          );
          this.breakConcentration(target, '受创失神');
        } else {
          this.log(
            `${target.name} 咬牙维持住《${target.concentratingOn.spellName}》的专注（体质豁免 ${save.total} vs DC ${concDC}）。`,
            'concentration',
            ICON_KEYS.SCROLL
          );
        }
      }
    }

    if (
      dmg > 0 &&
      target.hp > 0 &&
      target.autoUseHellishRebuke &&
      sourceId &&
      sourceId !== target.id &&
      target.reaction >= 1 &&
      !hasCondition(target, 'stagger_break') &&
      target.knownActions.includes('hellish_rebuke')
    ) {
      this.triggerHellishRebukeReaction(target.id, sourceId);
    }

    return dmg;
  }

  _applyHeal(target, amount) {
    const before = target.hp;
    const raw = Math.max(0, Math.floor(amount));
    const effective = hasCondition(target, 'blighted_soul_chill') ? Math.max(1, Math.floor(raw * 0.5)) : raw;
    target.hp = Math.min(target.maxHp, target.hp + effective);
    const gained = target.hp - before;
    if (this._activeTelemetry && gained > 0) {
      this._activeTelemetry.totalHealing += gained;
    }
    return gained;
  }

  breakConcentration(unit, reason = '') {
    if (!unit.concentratingOn) return;
    const prev = unit.concentratingOn;
    unit.concentratingOn = null;

    if (prev.surfaceId) {
      this.surfaces = this.surfaces.filter((s) => s.id !== prev.surfaceId);
    }
    for (const u of this.combatants.values()) {
      u.conditions = (u.conditions || []).filter(
        (c) => !(c.sourceId === unit.id && (c.id === 'paralyzed' || c.id === 'hexed' || c.id === 'hunters_marked'))
      );
    }
    return prev;
  }

  /**
   * Short Rest (短休 — max 2 per Long Rest, or UNLIMITED in Story Mode!)
   */
  shortRest(partyUnits = []) {
    if (this.inCombat) return { ok: false, reason: '交战途中无法进行短休。' };
    const unlimited = Boolean(this.difficultyConfig.unlimitedShortRests);
    if (!unlimited && this.shortRestsRemaining <= 0) {
      return { ok: false, reason: '今日短休次数已耗尽（上限 2 次），请返回营地进行长休。' };
    }

    if (!unlimited) {
      this.shortRestsRemaining -= 1;
    }
    const report = [];

    for (const unit of partyUnits) {
      let healedTotal = 0;
      const conMod = getAbilityMod(unit.abilities.CON);
      if (unit.hp <= 0) unit.hp = 1;

      if (unlimited && unit.hitDiceRemaining <= 0) {
        unit.hitDiceRemaining = Math.max(1, Math.ceil((unit.maxHitDice || unit.level || 1) / 2));
      }

      while (unit.hp < unit.maxHp && unit.hitDiceRemaining > 0) {
        unit.hitDiceRemaining -= 1;
        const gain = Math.max(1, this.roller.die(unit.hitDie) + conMod);
        healedTotal += this._applyHeal(unit, gain);
      }

      let pactRestored = false;
      if (unit.isPactMagic) {
        unit.pactSlots = unit.maxPactSlots;
        unit.spellSlots[unit.pactSlotLevel] = unit.maxPactSlots;
        pactRestored = true;
      }

      if (unit.classId === 'fighter') {
        unit.classResources.secondWindCharges = unit.classResources.maxSecondWindCharges;
        unit.classResources.actionSurgeCharges = unit.classResources.maxActionSurgeCharges;
      }

      if (typeof unit.maxPoise === 'number') {
        unit.poise = unit.maxPoise;
      }

      report.push({
        id: unit.id,
        name: unit.name,
        healed: healedTotal,
        pactRestored
      });
    }

    const hasCampChef = partyUnits.some((u) => Boolean(u?.featFlags?.campRestPartyTempHp));
    if (hasCampChef) {
      for (const u of partyUnits) {
        u.tempHp = Math.max(u.tempHp || 0, 6);
        u.hitDiceRemaining = Math.min(u.maxHitDice || u.level || 1, (u.hitDiceRemaining || 0) + 1);
      }
    }
    const restCounterLabel = unlimited ? '叙事模式不限次' : `剩余短休 ${this.shortRestsRemaining}/2`;
    this.log(`小队在背风断垣旁短休整顿（${restCounterLabel}）${hasCampChef ? '，宿营大厨浓汤赋予全队 +6 临时生命' : ''}。`, 'rest', ICON_KEYS.HEAL);
    return { ok: true, unlimitedShortRests: unlimited, shortRestsRemaining: this.shortRestsRemaining, report };
  }

  /**
   * Long Rest (长休 — Full HP, all Lv.1~6 spell slots, resets Short Rests, clears temporary alchemy elixirs)
   */
  longRest(partyUnits = [], campContext = {}) {
    if (this.inCombat) return { ok: false, reason: '交战途中无法扎营长休。' };

    this.shortRestsRemaining = this.difficultyConfig.unlimitedShortRests
      ? 99
      : this.difficultyConfig.shortRestsPerLongRest || 2;
    this.dayCount += 1;

    for (const unit of partyUnits) {
      unit.hp = unit.maxHp;
      unit.tempHp = 0;
      unit.hitDiceRemaining = Math.min(unit.maxHitDice, unit.hitDiceRemaining + Math.max(1, Math.floor(unit.maxHitDice / 2)));
      unit.spellSlots = { ...unit.maxSpellSlots };
      if (unit.isPactMagic) {
        unit.pactSlots = unit.maxPactSlots;
        unit.spellSlots[unit.pactSlotLevel] = unit.maxPactSlots;
      }
      if (unit.classId === 'fighter') {
        unit.classResources.secondWindCharges = unit.classResources.maxSecondWindCharges;
        unit.classResources.actionSurgeCharges = unit.classResources.maxActionSurgeCharges;
      }
      if (unit.raceId === 'tiefling') {
        unit.classResources.tieflingRebukeFree = 1;
      }
      if (typeof unit.maxPoise === 'number') {
        unit.poise = unit.maxPoise;
      }
      unit.concentratingOn = null;
      unit.dippedWeapon = null;
      unit.activeWeaponOil = null;
      unit.activeElixirBuff = null;
      unit.activeBardicSongBuff = null;
      unit._turnDamageDealtLedger = 0;
      unit.conditions = [];
    }

    let campDialogue = null;
    if (typeof this.onLongRestCampEvent === 'function') {
      campDialogue = this.onLongRestCampEvent({ dayCount: this.dayCount, ...campContext });
    }

    this.log(`篝火燃尽寒夜，第 ${this.dayCount} 日破晓：全员生命值与法术位已完全恢复。`, 'rest', ICON_KEYS.CHALICE);
    return {
      ok: true,
      dayCount: this.dayCount,
      shortRestsRemaining: this.shortRestsRemaining,
      campDialogue
    };
  }

  _computeHostileTurnPlan(actorId, options = null) {
    const actor = this.combatants.get(actorId);
    if (!actor || actor.hp <= 0 || actor.faction === 'party') {
      return {
        noop: true,
        reason: !actor ? 'ACTOR_NOT_FOUND' : actor.faction === 'party' ? 'NOT_HOSTILE_FACTION' : 'ACTOR_DOWNED',
        primaryTargetId: null,
        candidateCount: 0
      };
    }

    const targets = Array.from(this.combatants.values()).filter(
      (u) =>
        u &&
        u.hp > 0 &&
        u.faction === 'party' &&
        u.hidden !== true &&
        u.visible !== false &&
        !shouldProtectFriendlyEntityFromHarm(u, actor)
    );
    if (targets.length === 0) {
      return {
        noop: true,
        reason: 'NO_VALID_TARGETS',
        primaryTargetId: null,
        candidateCount: 0
      };
    }

    const smartCasterFocus = Boolean(this.difficultyConfig.aiFocusSquishyCasters);
    const hasLedgeShove = (u) => {
      if (!this.difficultyConfig.aiSeekLedgeShove || !u?.position || !actor?.position) return false;
      const dx = u.position.x - actor.position.x;
      const dz = u.position.z - actor.position.z;
      const len = Math.max(0.01, Math.hypot(dx, dz));
      const landY = this.getElevationAt(
        u.position.x + (dx / len) * 3.5,
        u.position.z + (dz / len) * 3.5,
        u.position.y
      );
      return u.position.y - landY >= 2.0;
    };

    const opts = options && typeof options === 'object' ? options : null;
    const defaultFrame = {
      worldId: typeof opts?.worldId === 'string' && opts.worldId.trim() ? opts.worldId : 'local',
      gameSec: Math.max(0, (Number(this.round) || 0) * 6),
      tick: Number.isSafeInteger(this.turnIndex) && this.turnIndex >= 0 ? this.turnIndex : 0
    };
    const selection = selectCombatTarget({
      actor,
      targets,
      conditionState: opts?.conditionState ?? null,
      frame: opts?.frame ?? defaultFrame,
      known: opts?.known,
      smartCasterFocus,
      roll: opts?.roll,
      getEffectiveAC,
      hasLedgeShove
    });
    if (!selection || selection.ok === false || !selection.target) {
      return {
        noop: true,
        reason: selection?.ok === false ? selection.reason : 'NO_VALID_TARGETS',
        primaryTargetId: null,
        candidateCount: 0
      };
    }

    const primary = selection.target;
    const prefersRanged =
      actor.classId === 'wizard' || actor.classId === 'warlock' || actor.classId === 'ranger';

    return {
      noop: false,
      primaryTargetId: primary.id,
      candidateCount: selection.candidateCount,
      prefersRanged,
      smartCasterFocus,
      reasons: selection.reasons
    };
  }

  _performHostilePlannedActions(actorId, plan = null) {
    const actor = this.combatants.get(actorId);
    const executedActions = [];
    if (!actor || actor.hp <= 0 || actor.faction === 'party') {
      return { noop: true, executedActions };
    }
    if (plan?.noop) {
      return { noop: true, executedActions };
    }

    const primary =
      (plan?.primaryTargetId && this.combatants.get(plan.primaryTargetId)) ||
      Array.from(this.combatants.values()).find(
        (u) => u.hp > 0 && u.faction === 'party' && !shouldProtectFriendlyEntityFromHarm(u, actor)
      );
    if (!primary || primary.hp <= 0) {
      return { noop: true, executedActions };
    }

    const known = Array.isArray(actor.knownActions) ? actor.knownActions : [];

    // 0. Red-Fang Orc Legion Bonus Action: Bloodlust Wardrum Roar before charging!
    if (
      actor.bonusAction > 0 &&
      known.includes('hostile_redfang_bloodlust_wardrum') &&
      !hasCondition(actor, 'bloodlust_wardrum_rush')
    ) {
      this.executeAction({ actorId: actor.id, actionId: 'hostile_redfang_bloodlust_wardrum' });
      executedActions.push('hostile_redfang_bloodlust_wardrum');
    }

    // 1. Bonus Action: Dip weapon if near fire/brazier
    if (actor.hp > 0 && actor.bonusAction > 0 && !actor.dippedWeapon && (!known.length || known.includes('act_dip'))) {
      const canDip = this.surfaces.some(
        (s) => (s.type === 'fire' || s.type === 'brazier') && this.distance2D(actor.position, s) <= s.radius + 1.8
      );
      if (canDip) {
        this.executeAction({ actorId: actor.id, actionId: 'act_dip' });
        executedActions.push('act_dip');
      }
    }

    const distToPrimary = this.distance2D(actor.position, primary.position);
    const prefersRanged =
      plan?.prefersRanged !== undefined
        ? Boolean(plan.prefersRanged)
        : actor.classId === 'wizard' || actor.classId === 'warlock' || actor.classId === 'ranger';
    const smartCasterFocus =
      plan?.smartCasterFocus !== undefined
        ? Boolean(plan.smartCasterFocus)
        : Boolean(this.difficultyConfig.aiFocusSquishyCasters);

    const standoffToPrimary = this.solveMeleeEngagementPosition(actor, primary);
    const meleeReachToPrimary = this.getEffectiveMeleeReach(actor, primary, actor.meleeWeapon, 1.85);

    // 2. Move closer to outer tangent standoff ring if melee
    if (
      actor.hp > 0 &&
      (!prefersRanged || smartCasterFocus) &&
      standoffToPrimary &&
      distToPrimary > standoffToPrimary.standoffDistance + 0.15 &&
      actor.moveRemaining > 0.5
    ) {
      if (!prefersRanged) {
        const distToStop = this.distance2D(actor.position, standoffToPrimary.stopPosition);
        if (distToStop > 0.08) {
          const stepRatio = Math.min(1, (actor.moveRemaining * 0.95) / distToStop);
          const nx = actor.position.x + (standoffToPrimary.stopPosition.x - actor.position.x) * stepRatio;
          const nz = actor.position.z + (standoffToPrimary.stopPosition.z - actor.position.z) * stepRatio;
          const mv = this.moveCombatant(actor.id, { x: nx, z: nz }, { engagedTarget: primary });
          if (mv.ok) executedActions.push('move');
        }
      }
    }

    // 3. Try Shove off ledge if within effective melee reach and bonus action available
    if (
      actor.hp > 0 &&
      primary.hp > 0 &&
      actor.bonusAction > 0 &&
      (!known.length || known.includes('act_shove')) &&
      this.distance2D(actor.position, primary.position) <= meleeReachToPrimary + 0.25
    ) {
      this.executeAction({ actorId: actor.id, actionId: 'act_shove', targetId: primary.id });
      executedActions.push('act_shove');
    }

    // 4. Standard Action: Signature Hostile Dark-Domain Tactic, Spell, or Weapon Attack
    if (actor.hp > 0 && actor.action > 0 && primary.hp > 0) {
      const curDist = this.distance2D(actor.position, primary.position);
      if (known.includes('hostile_cinder_obsidian_fissure') && curDist <= 16.0 && !actor._usedDarkTacticThisEncounter) {
        actor._usedDarkTacticThisEncounter = true;
        this.executeAction({ actorId: actor.id, actionId: 'hostile_cinder_obsidian_fissure', targetPoint: { ...primary.position } });
        executedActions.push('hostile_cinder_obsidian_fissure');
      } else if (known.includes('hostile_sunken_bell_soul_deathfog') && curDist <= 15.0 && !actor._usedDarkTacticThisEncounter) {
        actor._usedDarkTacticThisEncounter = true;
        this.executeAction({ actorId: actor.id, actionId: 'hostile_sunken_bell_soul_deathfog', targetPoint: { ...primary.position } });
        executedActions.push('hostile_sunken_bell_soul_deathfog');
      } else if (known.includes('hostile_frostbone_glacial_shatter') && curDist <= 5.8 && !actor._usedDarkTacticThisEncounter) {
        actor._usedDarkTacticThisEncounter = true;
        this.executeAction({ actorId: actor.id, actionId: 'hostile_frostbone_glacial_shatter', targetPoint: { ...primary.position } });
        executedActions.push('hostile_frostbone_glacial_shatter');
      } else if (known.includes('hostile_blackwake_buckshot_grapple') && curDist <= 10.5 && !actor._usedDarkTacticThisEncounter) {
        actor._usedDarkTacticThisEncounter = true;
        this.executeAction({ actorId: actor.id, actionId: 'hostile_blackwake_buckshot_grapple', targetId: primary.id });
        executedActions.push('hostile_blackwake_buckshot_grapple');
      } else if (known.includes('eldritch_blast') && curDist <= 18.0) {
        this.executeAction({ actorId: actor.id, actionId: 'eldritch_blast', targetId: primary.id });
        executedActions.push('eldritch_blast');
      } else if (known.includes('grease') && (actor.spellSlots?.[1] || 0) > 0 && this.round === 1) {
        this.executeAction({ actorId: actor.id, actionId: 'grease', targetPoint: { ...primary.position } });
        executedActions.push('grease');
      } else if (known.includes('fire_bolt') && prefersRanged) {
        this.executeAction({ actorId: actor.id, actionId: 'fire_bolt', targetId: primary.id });
        executedActions.push('fire_bolt');
      } else if (this.distance2D(actor.position, primary.position) <= meleeReachToPrimary + 0.35) {
        this.executeAction({ actorId: actor.id, actionId: 'basic_melee', targetId: primary.id });
        executedActions.push('basic_melee');
      } else if (actor.rangedWeapon) {
        this.executeAction({ actorId: actor.id, actionId: 'basic_ranged', targetId: primary.id });
        executedActions.push('basic_ranged');
      }
    }

    return {
      noop: false,
      primaryTargetId: primary.id,
      executedActions
    };
  }

  /**
   * Phase 1 of Hostile AI Turn: Compute tactical plan without mutating initiative order.
   */
  planHostileTurn(actorId, options = null) {
    return this.turnCoordinator.planHostileTurn(actorId, (id) => this._computeHostileTurnPlan(id, options));
  }

  /**
   * Phase 2 of Hostile AI Turn: Execute movement and tactical actions ONLY (never advances turn).
   */
  executeHostileActions(actorId, plan = null) {
    const resolvedPlan = plan || this.planHostileTurn(actorId);
    return this.turnCoordinator.executeHostileActions(actorId, resolvedPlan, (id, p) =>
      this._performHostilePlannedActions(id, p)
    );
  }

  /**
   * Convenience helper for I6 / presentation loops: runs AI planning + action execution without calling endTurn().
   */
  runHostileTurnActionsOnly(actorId) {
    const plan = this.planHostileTurn(actorId);
    return this.executeHostileActions(actorId, plan);
  }

  /**
   * Tactical AI Turn Executor for Hostile Units.
   * Decoupled from `endTurn()` by default (`options.autoEndTurn = false`) so callers such as
   * `main.js` `_advanceIfAiTurn` (`runHostileTurn(id)` followed by `endTurn()` / `advanceTurnOnce()`)
   * advance strictly 1 initiative slot and never skip the next party member's turn.
   * If `options.autoEndTurn === true` is passed explicitly, advances once and installs an idempotent
   * guard absorbing any immediate zero-activity legacy `endTurn()` call.
   */
  runHostileTurn(actorId, options = {}) {
    const turnIdBefore = this.getCurrentTurnId();
    const plan = this.planHostileTurn(actorId);
    this.executeHostileActions(actorId, plan);

    if (options && options.autoEndTurn === true) {
      this.advanceTurnOnce({
        expectedTurnId: turnIdBefore,
        expectedActorId: actorId,
        reason: 'hostile_auto_end'
      });
      this.turnCoordinator.markAutoAdvancedHostileTurn(turnIdBefore, actorId);
    }

    return this.getStateSnapshot();
  }

  _recordTacticalVfxEvent(vfxKey, fromPos, toPos, meta = {}) {
    const evt = {
      vfxKey,
      fromPos: fromPos ? { x: Number(fromPos.x) || 0, y: Number(fromPos.y) || 0, z: Number(fromPos.z) || 0 } : null,
      toPos: toPos ? { x: Number(toPos.x) || 0, y: Number(toPos.y) || 0, z: Number(toPos.z) || 0 } : null,
      round: this.round,
      ...meta
    };
    this.lastVfxEvents.push(evt);
    if (this.mountTacticalState) {
      this.mountTacticalState.vfxEvents.push(evt);
    }
    return evt;
  }

  /**
   * Resolves explicit Warhorse Cavalry Charge Tactical Action (anti-clipping tangent stop + impulse + knockback + dismount/stance)
   */
  _resolveWarhorseCavalryCharge(actor, target) {
    if (!target || target.hp <= 0) return { ok: false, reason: '【铁骑破阵冲锋】需要指定有效敌方目标。' };
    const standoff = this.solveMeleeEngagementPosition(actor, target, {
      weaponRange: Math.max(2.0, Number(actor.meleeWeapon?.range) || 1.8)
    });
    const originPos = { ...actor.position };
    if (standoff) {
      actor.position = { ...standoff.stopPosition };
    }

    const mountType = actor.mountedOn || this.mountTacticalState?.activeMountType || 'armored_warhorse';
    const isHeavyWarhorse = String(mountType).includes('warhorse') || String(mountType).includes('hellsteed');
    const bonusDice = isHeavyWarhorse ? '2d8' : '2d6';
    const knockbackM = isHeavyWarhorse ? 4.2 : 3.5;
    const postStance = actor._preferredPostChargeStance || 'safe_dismount';

    // Temporarily prime if not already primed so _resolveWeaponAttack applies unified formula breakdown
    if (!hasCondition(actor, 'warhorse_charge_primed')) {
      addCondition(actor, 'warhorse_charge_primed', 1, actor.id, {
        bonusDice,
        knockbackMeters: knockbackM,
        postChargeStance: postStance
      });
    }

    const strikeRes = this._resolveWeaponAttack(actor, target, actor.meleeWeapon, { isRanged: false });
    if (!strikeRes.hit) {
      // Even on a glancing shield block, thunderous warhorse momentum shakes poise and transitions stance safely
      removeCondition(actor, 'warhorse_charge_primed');
      const glancePoise = this._applyPoiseImpact(actor, target, {
        damageType: 'Bludgeoning',
        basePoiseDamage: 16,
        isShoveOrKnockback: true
      });
      if (postStance === 'mounted_combat') {
        addCondition(actor, 'mounted_combat_stance', 99, actor.id);
      } else {
        actor.mountedOn = null;
      }
      this._recordTacticalVfxEvent('mount_warhorse_charge_shockwave', originPos, actor.position, {
        actorId: actor.id,
        targetId: target.id,
        glancingCharge: true
      });
      return {
        ...strikeRes,
        damage: 0,
        cavalryCharge: true,
        glancingPoise: glancePoise,
        postChargeStance: postStance,
        standoff
      };
    }

    return {
      ...strikeRes,
      cavalryCharge: true,
      postChargeStance: postStance,
      standoff
    };
  }

  /**
   * One-Click Highway / Wagon-Road Mounted Ambush Breakout (Zero damage, zero OA, immediate clean disengage)
   */
  executeMountedRoadBreakout(actorId = null) {
    if (!this.inCombat) {
      return { ok: false, reason: '当前未处于战斗中。' };
    }
    if (!this.mountTacticalState?.roadBreakoutAvailable) {
      return { ok: false, reason: '【策马突围】仅在官道或车路且拥有骑乘马匹时可用。' };
    }
    const leader = (actorId && this.combatants.get(actorId)) || Array.from(this.combatants.values()).find((u) => u.faction === 'party' && u.hp > 0);
    for (const unit of this.combatants.values()) {
      if (unit.faction === 'party' && unit.hp > 0) {
        unit.disengaged = true;
      }
    }
    this.mountTacticalState.escapedViaMountedBreakout = true;
    this.inCombat = false;
    this.turnCoordinator?.endEncounter?.({ ended: true, winnerFaction: 'party_escaped', winner: 'party_escaped' });
    const vfxEvt = this._recordTacticalVfxEvent(
      'mount_road_breakout_dust',
      leader?.position || { x: 0, y: 0, z: 0 },
      { x: (leader?.position?.x || 0) - 12.0, y: leader?.position?.y || 0, z: (leader?.position?.z || 0) - 12.0 },
      { partyEscapedUnscathed: true }
    );
    this.log(
      '【策马突围】骏马踏碎官道烟尘绝尘而去，全队免受借机攻击，零损伤脱离敌军伏击圈！',
      'tactical',
      ICON_KEYS.BOOT
    );
    return {
      ok: true,
      escapedViaMountedBreakout: true,
      inCombat: false,
      winnerFaction: 'party_escaped',
      vfxEvent: vfxEvt
    };
  }

  /**
   * Free Action (0 main action, 0 bonus action, 1/combat): Retrieve emergency supply from perimeter Pack Donkey / Caravan Mule!
   */
  usePackDonkeyFieldSupply(actorId, { recipientId = null, supplyType = null } = {}) {
    const actor = this.combatants.get(actorId);
    if (!actor || actor.hp <= 0) return { ok: false, reason: '无法取用驮驴随军补给。' };
    if (!this.mountTacticalState?.packBeastActive) {
      return { ok: false, reason: '当前队伍未携带随行驮驴或商队驮骡。' };
    }
    if ((this.mountTacticalState.packSupplyChargesRemaining || 0) <= 0) {
      return { ok: false, reason: '本场战斗【驮驴随军百宝囊】免费补给次数（1/1）已用尽。' };
    }

    const recipient = (recipientId && this.combatants.get(recipientId)) || actor;
    const chosenSupply =
      supplyType ||
      (hasCondition(recipient, 'poisoned') || hasCondition(recipient, 'blighted_soul_chill') || hasCondition(recipient, 'blinded_blackpowder')
        ? 'antidote_draught'
        : recipient.hp <= recipient.maxHp * 0.65
          ? 'field_bandage'
          : 'hot_travel_stew');

    this.mountTacticalState.packSupplyChargesRemaining -= 1;
    const beastName = this.mountTacticalState.packBeastName || '灰耳随行驮驴';
    const donkeyPos = this.mountTacticalState.packBeastSafePerimeterPos || {
      x: recipient.position.x - 14.0,
      y: recipient.position.y,
      z: recipient.position.z - 14.0
    };

    let healed = 0;
    let tempHpGranted = 0;
    let cleansed = [];

    if (chosenSupply === 'antidote_draught') {
      for (const cId of ['poisoned', 'blighted_soul_chill', 'blinded_blackpowder', 'cinder_scorched']) {
        if (hasCondition(recipient, cId)) {
          removeCondition(recipient, cId);
          cleansed.push(cId);
        }
      }
      addCondition(recipient, 'pack_antidote_ward', 3, actor.id);
      const roll = this.roller.rollFormula('1d6+3');
      healed = this._applyHeal(recipient, roll.total);
      this.log(
        `【驮驴随军百宝囊】[自由动作] ${recipient.name} 饮下战圈外缘${beastName}货篓投来的《应急解毒灵剂》，净化负面状态（${cleansed.join('、') || '预防护体'}），恢复 ${healed} 点生命并获 3 回合毒素抗性！`,
        'heal',
        ICON_KEYS.HEAL
      );
    } else if (chosenSupply === 'hot_travel_stew') {
      tempHpGranted = 8;
      recipient.tempHp = Math.max(recipient.tempHp || 0, tempHpGranted);
      for (const cId of ['slowed_frost', 'frightened']) {
        if (hasCondition(recipient, cId)) {
          removeCondition(recipient, cId);
          cleansed.push(cId);
        }
      }
      recipient.moveRemaining = Number(((recipient.moveRemaining || 0) + 3.0).toFixed(2));
      if (typeof recipient.maxPoise === 'number') {
        recipient.poise = Math.min(recipient.maxPoise, (recipient.poise || 0) + 15);
      }
      this.log(
        `【驮驴随军百宝囊】[自由动作] ${recipient.name} 享用${beastName}保温铜罐中的《行军驱寒热汤》，获得 +${tempHpGranted} 临时生命、+3.0m 移速与 +15 韧性恢复！`,
        'heal',
        ICON_KEYS.CHALICE
      );
    } else {
      for (const cId of ['bleeding', 'pinned']) {
        if (hasCondition(recipient, cId)) {
          removeCondition(recipient, cId);
          cleansed.push(cId);
        }
      }
      const roll = this.roller.rollFormula('2d8+4');
      healed = this._applyHeal(recipient, roll.total);
      this.log(
        `【驮驴随军百宝囊】[自由动作] ${recipient.name} 取用${beastName}货篓中的《应急行军绷带》，不消耗主动作立即恢复 ${healed} 点生命值！`,
        'heal',
        ICON_KEYS.HEAL
      );
    }

    const vfxEvt = this._recordTacticalVfxEvent('mount_pack_donkey_supply', donkeyPos, recipient.position, {
      supplyType: chosenSupply,
      recipientId: recipient.id
    });

    return {
      ok: true,
      freeActionUsed: true,
      supplyType: chosenSupply,
      recipientId: recipient.id,
      healed,
      tempHpGranted,
      cleansed,
      remainingCharges: this.mountTacticalState.packSupplyChargesRemaining,
      vfxEvent: vfxEvt
    };
  }

  /**
   * Resolves Royal Griffon / Frost Wyvern High-Altitude Diving Wingblast (AoE Poise Shred + Off-Balance Knockback)
   */
  _resolveAerialRaptorWingblast(actor, landingPoint, mountProfile = null) {
    const center = landingPoint || { ...actor.position };
    const radius = Number(mountProfile?.diveRadiusM) || 5.5;
    const dmgType = mountProfile?.diveDamageType || 'Thunder';
    const dmgDice = mountProfile?.diveDamageDice || '2d8';
    const basePoise = Number(mountProfile?.divePoiseDamage) || 32;
    const mountLabel = mountProfile?.nameZh || '皇家白羽狮鹫';

    // Land rider safely without clipping into any enemy torso
    actor.position = this._preventCombatantBodyClipping(actor, {
      x: Number(center.x) || 0,
      y: this.getElevationAt(center.x, center.z, center.y ?? actor.position.y),
      z: Number(center.z) || 0
    });

    const dc = Math.min(21, 8 + getProficiencyBonus(actor.level) + Math.max(getAbilityMod(actor.abilities.STR), getAbilityMod(actor.abilities.DEX)));
    const sharedDmg = this.roller.rollFormula(dmgDice).total;
    const foes = Array.from(this.combatants.values()).filter(
      (u) => u.hp > 0 && !shouldProtectFriendlyEntityFromHarm(u, actor) && u.faction !== actor.faction && this.distance2D(actor.position, u.position) <= radius + this.getUnitFootprintRadius(u, 0.65)
    );

    const hitOutcomes = [];
    for (const foe of foes) {
      const save = this._rollSave(foe, 'STR', dc);
      const dealt = this._applyDamage(foe, save.success ? Math.max(1, Math.floor(sharedDmg * 0.5)) : sharedDmg, dmgType, actor.id);
      const poiseRes = this._applyPoiseImpact(actor, foe, {
        damageType: dmgType,
        basePoiseDamage: save.success ? Math.round(basePoise * 0.65) : basePoise,
        isShoveOrKnockback: true
      });
      if (!save.success && foe.hp > 0) {
        addCondition(foe, 'off_balance_wingblast', 1, actor.id);
        if (dmgType === 'Cold') addCondition(foe, 'slowed_frost', 1, actor.id);
        this.applyForcedDisplacement(actor.position, foe, 2.5, actor.id);
      }
      hitOutcomes.push({
        targetId: foe.id,
        targetName: foe.name,
        damage: dealt,
        saved: save.success,
        poiseLost: poiseRes?.poiseLost || 0,
        triggeredBreak: Boolean(poiseRes?.triggeredBreak)
      });
    }

    const vfxEvt = this._recordTacticalVfxEvent(
      'mount_griffon_sky_wingblast',
      { x: actor.position.x, y: actor.position.y + 7.5, z: actor.position.z },
      actor.position,
      { mountLabel, radius, targetsHit: hitOutcomes.length }
    );

    this.log(
      `【天穹猛禽震翼】${actor.name} 乘${mountLabel}自高空俯冲切入战场，飓风双翼震击 ${hitOutcomes.length} 名敌军并大幅削减其架势韧性！`,
      'tactical',
      ICON_KEYS.LIGHTNING
    );

    return {
      ok: true,
      mountLabel,
      landingPosition: { ...actor.position },
      targetsHit: hitOutcomes.length,
      outcomes: hitOutcomes,
      vfxEvent: vfxEvt
    };
  }

  /**
   * Resolves all 5 Hostile Faction Dark-Domain Signature Tactics
   */
  useCombatAlchemyItem(actorId, itemIdOrSpec, { targetId = null, targetPoint = null, consumeAction = false } = {}) {
    const actor = this.combatants.get(actorId);
    if (!actor || actor.hp <= 0) return { ok: false, reason: '无效或濒死的使用者。' };
    const rawId = typeof itemIdOrSpec === 'string' ? itemIdOrSpec : String(itemIdOrSpec?.id || 'potion_styptic_healing_draught');
    if (consumeAction) {
      const mappedAction =
        rawId === 'tactical_pine_resin_fire_flask'
          ? 'act_throw_pine_resin_fire_flask'
          : rawId === 'tactical_smoke_escape_pellet'
            ? 'act_throw_smoke_escape_pellet'
            : rawId.startsWith('tactical_')
              ? 'act_apply_tactical_blade_oil'
              : 'act_drink_alchemy_potion';
      return this.executeAction({
        actorId,
        actionId: mappedAction,
        targetId,
        targetPoint,
        itemSpec: itemIdOrSpec
      });
    }
    const target = targetId ? this.combatants.get(targetId) : actor;
    const point = targetPoint || (target ? { ...target.position } : { ...actor.position });
    return this._resolveCombatAlchemyAction(actor, itemIdOrSpec, { target, point });
  }

  performCombatBardicSong(actorId, songOrInstrumentSpec = 'brass_hunting_horn_rally', { consumeAction = false } = {}) {
    const actor = this.combatants.get(actorId);
    if (!actor || actor.hp <= 0) return { ok: false, reason: '无效或濒死的演奏者。' };
    if (consumeAction) {
      const key = typeof songOrInstrumentSpec === 'string' ? songOrInstrumentSpec : String(songOrInstrumentSpec?.instrumentId || '');
      const actionId = key.includes('lute') ? 'act_bard_lute_valor_ballad' : 'act_bard_brass_horn_rally';
      return this.executeAction({
        actorId,
        actionId,
        songId: typeof songOrInstrumentSpec === 'string' ? songOrInstrumentSpec : songOrInstrumentSpec?.id
      });
    }
    return this._resolveBardicBattleSongAction(actor, songOrInstrumentSpec);
  }

  _resolveCombatAlchemyAction(actor, itemIdOrSpec, { target = null, point = null } = {}) {
    const rawId =
      typeof itemIdOrSpec === 'string'
        ? itemIdOrSpec
        : String(itemIdOrSpec?.id || itemIdOrSpec?.itemId || 'potion_styptic_healing_draught');
    const spec =
      COMBAT_ALCHEMY_CATALOG_V19[rawId] ||
      (typeof itemIdOrSpec === 'object' && itemIdOrSpec ? itemIdOrSpec : COMBAT_ALCHEMY_CATALOG_V19.potion_styptic_healing_draught);
    const center = point || (target ? { ...target.position } : { ...actor.position });

    if (spec.slotType === 'thrown_flask' || rawId === 'tactical_pine_resin_fire_flask') {
      const radius = Number(spec.aoeRadiusM) || 2.5;
      const dc = Math.min(21, Number(spec.saveDC) || 12);
      const surf = this.addSurface({
        type: spec.surfaceType || 'fire',
        x: center.x,
        y: center.y,
        z: center.z,
        radius,
        turnsRemaining: 3,
        ownerId: actor.id
      });
      const combos = this._handleSurfaceElementalReactions(center, 'Fire', actor.id, radius);
      const rawRoll = Math.min(Number(spec.maxDamageCap) || 12, this.roller.rollFormula(spec.damageDice || '2d6').total);
      const victims = Array.from(this.combatants.values()).filter(
        (u) =>
          u.hp > 0 &&
          !shouldProtectFriendlyEntityFromHarm(u, actor) &&
          u.faction !== actor.faction &&
          this.distance2D(center, u.position) <= radius + this.getUnitFootprintRadius(u, 0.65)
      );
      const outcomes = [];
      for (const foe of victims) {
        const save = this._rollSave(foe, spec.saveAbility || 'DEX', dc);
        const dealt = this._applyDamage(foe, save.success ? Math.floor(rawRoll * 0.5) : rawRoll, 'Fire', actor.id);
        if (!save.success) addCondition(foe, 'burning', 2, actor.id);
        outcomes.push({ targetId: foe.id, targetName: foe.name, saved: save.success, damage: dealt });
      }
      const vfxMeta = resolveSpellV19VoxelVfxAndCameraProfile(SPELLS_AND_ACTIONS.act_throw_pine_resin_fire_flask);
      this._recordTacticalVfxEvent('act_throw_pine_resin_fire_flask', actor.position, center, {
        actorId: actor.id,
        surfaceId: surf.id,
        ...vfxMeta
      });
      this.log(
        `【炼金火油】${actor.name} 投出《${spec.nameZh || '松脂火油燃烧瓶'}》（半径 ${radius}m，DC ${dc}），轰击 ${outcomes.length} 名敌军并点燃地表！`,
        'tactical',
        ICON_KEYS.FIREBALL
      );
      return { ok: true, slotType: 'thrown_flask', surfaceId: surf.id, surfaceCombos: combos, outcomes, ...vfxMeta };
    }

    if (spec.slotType === 'thrown_smoke' || rawId === 'tactical_smoke_escape_pellet') {
      const radius = Number(spec.aoeRadiusM) || 4.5;
      const surf = this.addSurface({
        type: 'smoke_screen',
        x: center.x,
        y: center.y,
        z: center.z,
        radius,
        turnsRemaining: Number(spec.durationTurns) || 2,
        ownerId: actor.id
      });
      const veiledAllies = [];
      for (const ally of this.combatants.values()) {
        if (ally.hp > 0 && ally.faction === actor.faction && this.distance2D(center, ally.position) <= radius) {
          ally.disengaged = true;
          addCondition(ally, 'smoke_veil_escape', Number(spec.durationTurns) || 2, actor.id);
          veiledAllies.push(ally.name);
        }
      }
      const vfxMeta = resolveSpellV19VoxelVfxAndCameraProfile(SPELLS_AND_ACTIONS.act_throw_smoke_escape_pellet);
      this._recordTacticalVfxEvent('act_throw_smoke_escape_pellet', actor.position, center, {
        actorId: actor.id,
        surfaceId: surf.id,
        ...vfxMeta
      });
      this.log(
        `【烟幕脱身】${actor.name} 摔碎《${spec.nameZh || '炼金烟雾脱身丸'}》，半径 ${radius}m 升起掩护烟雾（${veiledAllies.join('、') || actor.name} 脱离近战不触发借机攻击）！`,
        'tactical',
        ICON_KEYS.MISTY
      );
      return { ok: true, slotType: 'thrown_smoke', surfaceId: surf.id, veiledAllies, ...vfxMeta };
    }

    const recipient = target || actor;
    const res = applyCombatAlchemyToUnit(recipient, spec, { roller: this.roller });
    const actionProto =
      res.slotType === 'weapon_oil'
        ? SPELLS_AND_ACTIONS.act_apply_tactical_blade_oil
        : SPELLS_AND_ACTIONS.act_drink_alchemy_potion;
    const vfxMeta = resolveSpellV19VoxelVfxAndCameraProfile(actionProto);
    this._recordTacticalVfxEvent(actionProto.id, actor.position, recipient.position, {
      actorId: actor.id,
      recipientId: recipient.id,
      itemId: rawId,
      ...vfxMeta
    });
    if (res.slotType === 'weapon_oil') {
      this.log(
        `【战术剑油】${recipient.name} 在兵刃涂抹《${res.appliedOil.name}》（持续 ${res.appliedOil.turnsRemaining} 回合，同源剑油覆盖不叠加）！`,
        'tactical',
        ICON_KEYS.DIP
      );
    } else {
      this.log(
        `【炼金药剂】${recipient.name} 饮下《${spec.nameZh || spec.name || '炼金草药饮'}》${res.healed ? `，恢复 ${res.healed} 点生命` : ''}${res.cleansed?.length ? ` 并解除 ${res.cleansed.join('、')}` : ''}！`,
        'heal',
        ICON_KEYS.CHALICE
      );
    }
    return { ...res, ...vfxMeta };
  }

  _resolveBardicBattleSongAction(actor, songOrInstrumentSpec = 'brass_hunting_horn_rally') {
    const radius = 9.0;
    const allies = Array.from(this.combatants.values()).filter(
      (u) =>
        u.hp > 0 &&
        !shouldProtectFriendlyEntityFromHarm(u) &&
        u.faction === actor.faction &&
        this.distance2D(actor.position, u.position) <= radius
    );
    const res = applyBardicBattleSongToParty(actor, allies.length > 0 ? allies : [actor], songOrInstrumentSpec);
    const isLute = String(res.songBuff.instrumentId || '').includes('lute');
    const actionProto = isLute ? SPELLS_AND_ACTIONS.act_bard_lute_valor_ballad : SPELLS_AND_ACTIONS.act_bard_brass_horn_rally;
    const vfxMeta = resolveSpellV19VoxelVfxAndCameraProfile(actionProto);
    this._recordTacticalVfxEvent(actionProto.id, actor.position, actor.position, {
      actorId: actor.id,
      songId: res.songBuff.songId,
      instrumentId: res.songBuff.instrumentId,
      ...vfxMeta
    });
    this.log(
      `【诗人战歌鼓舞】${actor.name} 奏响《${res.songBuff.name}》，鼓舞 ${res.inspiredCount} 名友军士气（命中 +${res.songBuff.attackBonus}，豁免 +${res.songBuff.saveBonus}，临时生命 +${res.songBuff.tempHp}）！`,
      'tactical',
      actionProto.icon
    );
    return { ...res, ...vfxMeta };
  }

  _resolveHostileDarkDomainTactic(actor, actionDef, { target, point }) {
    const dc = Math.min(21, Math.max(12, 8 + getProficiencyBonus(actor.level) + Math.max(
      getAbilityMod(actor.abilities.STR),
      getAbilityMod(actor.abilities.DEX),
      getAbilityMod(actor.abilities.CHA),
      getAbilityMod(actor.abilities.INT)
    )));

    // 1. Cinder-Crown Abyssal Cult: Obsidian Cinder Fissure (黑曜余烬地裂咒)
    if (actionDef.id === 'hostile_cinder_obsidian_fissure') {
      const center = point || (target ? { ...target.position } : { ...actor.position });
      const radius = actionDef.aoe?.radius || 3.8;
      const surf = this.addSurface({
        type: 'cinder_fissure',
        x: center.x,
        y: center.y,
        z: center.z,
        radius: 3.2,
        turnsRemaining: 3,
        ownerId: actor.id
      });
      this._handleSurfaceElementalReactions(center, 'Fire', actor.id, radius);

      const rawDmg = this.roller.rollFormula(actionDef.damageDice || '3d8').total;
      const victims = Array.from(this.combatants.values()).filter(
        (u) => u.hp > 0 && !shouldProtectFriendlyEntityFromHarm(u, actor) && u.faction !== actor.faction && this.distance2D(center, u.position) <= radius + this.getUnitFootprintRadius(u, 0.65)
      );
      const outcomes = [];
      for (const v of victims) {
        const save = this._rollSave(v, 'DEX', dc);
        const dealt = this._applyDamage(v, save.success ? Math.floor(rawDmg * 0.5) : rawDmg, 'Fire', actor.id);
        this._applyPoiseImpact(actor, v, { damageType: 'Fire', basePoiseDamage: actionDef.basePoiseDamage || 22 });
        if (!save.success) addCondition(v, 'cinder_scorched', 2, actor.id);
        outcomes.push({ targetId: v.id, targetName: v.name, saved: save.success, damage: dealt });
      }
      const vfxEvt = this._recordTacticalVfxEvent('cinder_obsidian_fissure', actor.position, center, {
        pointLightColorHex: 0xff2600,
        surfaceId: surf.id
      });
      this.log(
        `【烬冠深渊教团】${actor.name} 咏唱《黑曜余烬地裂咒》（DC ${dc}），暗红熔岩黑曜地刺破土喷发，重创 ${outcomes.length} 名目标！`,
        'spell',
        ICON_KEYS.FIREBALL
      );
      return { ok: true, actionId: actionDef.id, dc, surfaceId: surf.id, targetsHit: outcomes.length, outcomes, vfxEvent: vfxEvt };
    }

    // 2. Red-Fang Orc Legion: Bloodlust Wardrum Roar (嗜血战鼓咆哮)
    if (actionDef.id === 'hostile_redfang_bloodlust_wardrum') {
      const radius = actionDef.aoe?.radius || 6.5;
      const buffedAllies = [];
      const shakenFoes = [];
      for (const u of this.combatants.values()) {
        if (u.hp <= 0 || shouldProtectFriendlyEntityFromHarm(u, actor)) continue;
        const dist = this.distance2D(actor.position, u.position);
        if (u.faction === actor.faction && dist <= radius) {
          addCondition(u, 'bloodlust_wardrum_rush', 2, actor.id);
          u.moveRemaining = Number(((u.moveRemaining || 0) + 3.5).toFixed(2));
          u.tempHp = Math.max(u.tempHp || 0, 6);
          buffedAllies.push(u.name);
        } else if (u.faction !== actor.faction && dist <= 3.6) {
          const save = this._rollSave(u, 'CON', dc);
          if (!save.success) {
            const dealt = this._applyDamage(u, this.roller.rollFormula('1d8').total, 'Thunder', actor.id);
            this._applyPoiseImpact(actor, u, { damageType: 'Thunder', basePoiseDamage: 14 });
            shakenFoes.push(`${u.name}(${dealt}伤)`);
          }
        }
      }
      const vfxEvt = this._recordTacticalVfxEvent('redfang_bloodlust_wardrum', actor.position, actor.position, {
        buffedCount: buffedAllies.length
      });
      this.log(
        `【赤牙兽人军团】${actor.name} 擂响《嗜血战鼓咆哮》，血色气浪激荡 6.5m：${buffedAllies.join('、')} 获得嗜血狂奔突进（移速 +3.5m、攻伤强化）${shakenFoes.length ? `，并震伤 ${shakenFoes.join('、')}` : ''}！`,
        'tactical',
        ICON_KEYS.SKULL
      );
      return { ok: true, actionId: actionDef.id, buffedAllies, shakenFoes, vfxEvent: vfxEvt };
    }

    // 3. Sunken-Bell Undead Scourge: Nether-Bell Soul-Reaping Deathfog (冥钟摄魂死雾)
    if (actionDef.id === 'hostile_sunken_bell_soul_deathfog') {
      const center = point || (target ? { ...target.position } : { ...actor.position });
      const radius = actionDef.aoe?.radius || 4.5;
      const surf = this.addSurface({
        type: 'deathfog',
        x: center.x,
        y: center.y,
        z: center.z,
        radius: 4.2,
        turnsRemaining: 3,
        ownerId: actor.id
      });
      const necroDmg = this.roller.rollFormula('2d8').total;
      const coldDmg = this.roller.rollFormula('1d6').total;
      const victims = Array.from(this.combatants.values()).filter(
        (u) => u.hp > 0 && !shouldProtectFriendlyEntityFromHarm(u, actor) && u.faction !== actor.faction && this.distance2D(center, u.position) <= radius + this.getUnitFootprintRadius(u, 0.65)
      );
      const outcomes = [];
      for (const v of victims) {
        const save = this._rollSave(v, 'CON', dc);
        const mult = save.success ? 0.5 : 1.0;
        const d1 = this._applyDamage(v, Math.max(1, Math.floor(necroDmg * mult)), 'Necrotic', actor.id);
        const d2 = this._applyDamage(v, Math.max(1, Math.floor(coldDmg * mult)), 'Cold', actor.id);
        this._applyPoiseImpact(actor, v, { damageType: 'Necrotic', basePoiseDamage: 18 });
        if (!save.success) addCondition(v, 'blighted_soul_chill', 2, actor.id);
        outcomes.push({ targetId: v.id, targetName: v.name, saved: save.success, damage: d1 + d2 });
      }
      const vfxEvt = this._recordTacticalVfxEvent('sunken_bell_soul_deathfog', actor.position, center, {
        surfaceId: surf.id
      });
      this.log(
        `【沉钟亡灵天灾】${actor.name} 摇响残破冥钟释出《冥钟摄魂死雾》（DC ${dc}），惨绿幽魂寒雾席卷 ${outcomes.length} 名生者！`,
        'spell',
        ICON_KEYS.MISTY
      );
      return { ok: true, actionId: actionDef.id, dc, surfaceId: surf.id, targetsHit: outcomes.length, outcomes, vfxEvent: vfxEvt };
    }

    // 4. Frostbone Troll Clan: Subzero Frostbone Earth-Shatter (极北冰骸碎地击)
    if (actionDef.id === 'hostile_frostbone_glacial_shatter') {
      const aimPoint = point || (target ? { ...target.position } : { x: actor.position.x, y: actor.position.y, z: actor.position.z + 4.0 });
      const coneSpec = computeAdaptiveBossTelegraphSpec(actor, {
        pattern: 'breath_cone',
        baseLength: actionDef.aoe?.radius || 5.5,
        angleDeg: 75,
        targetPoint: aimPoint
      });
      const surf = this.addSurface({
        type: 'ice',
        x: aimPoint.x,
        y: aimPoint.y,
        z: aimPoint.z,
        radius: 3.5,
        turnsRemaining: 3,
        ownerId: actor.id
      });
      const rawCold = this.roller.rollFormula('3d8').total;
      const victims = Array.from(this.combatants.values()).filter(
        (u) =>
          u.hp > 0 &&
          !shouldProtectFriendlyEntityFromHarm(u, actor) &&
          u.faction !== actor.faction &&
          (coneSpec.isTargetHit(u) || this.distance2D(actor.position, u.position) <= 2.6)
      );
      const outcomes = [];
      for (const v of victims) {
        const save = this._rollSave(v, 'CON', dc);
        const dealt = this._applyDamage(v, save.success ? Math.floor(rawCold * 0.5) : rawCold, 'Cold', actor.id);
        this._applyPoiseImpact(actor, v, { damageType: 'Cold', basePoiseDamage: 26, isHeavyWeapon: true });
        if (!save.success) {
          addCondition(v, 'slowed_frost', 2, actor.id);
          addCondition(v, 'frostbone_brittle', 1, actor.id);
        }
        outcomes.push({ targetId: v.id, targetName: v.name, saved: save.success, damage: dealt });
      }
      const vfxEvt = this._recordTacticalVfxEvent('frostbone_glacial_shatter', actor.position, aimPoint, {
        coneLength: coneSpec.coneLength,
        surfaceId: surf.id
      });
      this.log(
        `【霜骸巨魔氏族】${actor.name} 怒砸冻土发动《极北冰骸碎地击》（扇形 ${coneSpec.coneLength.toFixed(1)}m，DC ${dc}），寒冰尖刺冻结 ${outcomes.length} 名目标！`,
        'tactical',
        ICON_KEYS.SHOVE
      );
      return { ok: true, actionId: actionDef.id, dc, coneSpec, targetsHit: outcomes.length, outcomes, vfxEvent: vfxEvt };
    }

    // 5. Blackwake Pirate Shadow Syndicate: Blackpowder Buckshot Smokescreen & Grappling Hook (黑火药霰弹烟幕与钩索)
    const victim =
      target ||
      Array.from(this.combatants.values()).find(
        (u) => u.hp > 0 && !shouldProtectFriendlyEntityFromHarm(u, actor) && u.faction !== actor.faction && this.distance2D(actor.position, u.position) <= 10.5
      );
    if (!victim) {
      return { ok: false, reason: '《黑火药霰弹烟幕与钩索》射程内无有效目标。' };
    }

    const smokeSurf = this.addSurface({
      type: 'blackpowder_smoke',
      x: actor.position.x,
      y: actor.position.y,
      z: actor.position.z,
      radius: 2.8,
      turnsRemaining: 2,
      ownerId: actor.id
    });
    actor.hidden = true; // Pirate slips into blackpowder gunsmoke veil!

    const shotDmg = this.roller.rollFormula('2d6+2').total;
    const dexSave = this._rollSave(victim, 'DEX', dc);
    const dealt = this._applyDamage(victim, dexSave.success ? Math.floor(shotDmg * 0.5) : shotDmg, 'Piercing', actor.id);
    if (!dexSave.success) {
      addCondition(victim, 'blinded_blackpowder', 1, actor.id);
    }

    const strSave = this._rollSave(victim, 'STR', dc);
    let pulledTo = null;
    let pulledMeters = 0;
    if (!strSave.success && victim.hp > 0) {
      const beforePos = { ...victim.position };
      const standoff = this.solveMeleeEngagementPosition(victim, actor, { weaponRange: 1.8 });
      const pullRatio = Math.min(1.0, (actionDef.pullMeters || 4.5) / Math.max(0.1, this.distance2D(beforePos, standoff.stopPosition)));
      const candidatePos = {
        x: Number((beforePos.x + (standoff.stopPosition.x - beforePos.x) * pullRatio).toFixed(3)),
        y: beforePos.y,
        z: Number((beforePos.z + (standoff.stopPosition.z - beforePos.z) * pullRatio).toFixed(3))
      };
      victim.position = this._preventCombatantBodyClipping(victim, candidatePos, actor, 0.42);
      pulledTo = { ...victim.position };
      pulledMeters = Number(this.distance2D(beforePos, victim.position).toFixed(2));
      this._applyPoiseImpact(actor, victim, {
        damageType: 'Piercing',
        basePoiseDamage: 18,
        isShoveOrKnockback: true
      });
    }

    const vfxEvt = this._recordTacticalVfxEvent('blackwake_buckshot_grapple', actor.position, victim.position, {
      pulledMeters,
      smokeSurfaceId: smokeSurf.id
    });
    this.log(
      `【黑帆海盗暗影团】${actor.name} 轰出《黑火药霰弹烟幕与钩索》命中 ${victim.name}（${dealt} 点穿刺伤害）${
        pulledMeters > 0.05 ? `，精铁钩索将其强行拉拽 ${pulledMeters}m 至身前切线位！` : '，目标奋力挣脱了钩索倒刺！'
      }`,
      'tactical',
      ICON_KEYS.DIP
    );

    return {
      ok: true,
      actionId: actionDef.id,
      dc,
      damage: dealt,
      pulled: !strSave.success,
      pulledMeters,
      pulledTo,
      smokeSurfaceId: smokeSurf.id,
      vfxEvent: vfxEvt
    };
  }

  /**
   * Unified Mount & Pack-Beast Tactical Opening & Turn-Settlement Coordinator
   */
  applyMountAndPackBeastTacticalEffects(mountContext = {}) {
    return applyMountAndPackBeastTacticalEffects(this, mountContext);
  }

  serializeTurnProgression() {
    return this.turnCoordinator.serialize();
  }

  restoreTurnProgression(snapshot) {
    const restored = this.turnCoordinator.restore(snapshot);
    this.inCombat = restored.inCombat;
    this.round = restored.round;
    this.turnIndex = restored.turnIndex;
    this.turnOrder = [...restored.turnOrder];
    return restored;
  }

  serializeCombatState() {
    return {
      schemaVersion: 1,
      rollerSeedState: this.roller ? this.roller._seed : null,
      inCombat: this.inCombat,
      round: this.round,
      turnIndex: this.turnIndex,
      turnOrder: [...this.turnOrder],
      dayCount: this.dayCount,
      difficultyMode: this.difficultyMode,
      ironmanSingleSave: this.ironmanSingleSave,
      shortRestsRemaining: this.shortRestsRemaining,
      weatherState: this.weatherState,
      surfaces: this.surfaces.map((s) => ({ ...s })),
      combatants: Array.from(this.combatants.values()).map((u) => JSON.parse(JSON.stringify(u))),
      turnProgression: this.turnCoordinator.serialize()
    };
  }

  restoreCombatState(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      throw new TypeError('BG3CombatEngine.restoreCombatState requires a valid snapshot object.');
    }
    if (this.roller && snapshot.rollerSeedState !== undefined) {
      this.roller._seed = snapshot.rollerSeedState;
    }
    if (snapshot.difficultyMode) {
      this.setDifficulty(snapshot.difficultyMode, { silent: true });
    }
    this.dayCount = Number(snapshot.dayCount) || 1;
    this.shortRestsRemaining =
      snapshot.shortRestsRemaining !== undefined ? Number(snapshot.shortRestsRemaining) : 2;
    this.weatherState = snapshot.weatherState || 'clear';
    this.surfaces = Array.isArray(snapshot.surfaces) ? snapshot.surfaces.map((s) => ({ ...s })) : [];
    this.combatants.clear();
    if (Array.isArray(snapshot.combatants)) {
      for (const rawUnit of snapshot.combatants) {
        const cloned = JSON.parse(JSON.stringify(rawUnit));
        syncCombatantMovementBudget(cloned);
        this.combatants.set(cloned.id, cloned);
      }
    }
    this.inCombat = Boolean(snapshot.inCombat);
    this.round = Number(snapshot.round) || 0;
    this.turnIndex = Number(snapshot.turnIndex) || 0;
    this.turnOrder = Array.isArray(snapshot.turnOrder) ? [...snapshot.turnOrder] : [];
    if (snapshot.turnProgression) {
      this.restoreTurnProgression(snapshot.turnProgression);
    }
    return this.getStateSnapshot();
  }

  getStateSnapshot() {
    return {
      inCombat: this.inCombat,
      round: this.round,
      turnIndex: this.turnIndex,
      turnId: this.getCurrentTurnId(),
      turnEpoch: this.getCurrentTurnEpoch(),
      turnPhase: this.turnCoordinator ? this.turnCoordinator.turnPhase : 'IDLE',
      pendingReactionCount: this.turnCoordinator ? this.turnCoordinator.getPendingReactions().length : 0,
      dayCount: this.dayCount,
      difficultyMode: this.difficultyMode,
      ironmanSingleSave: this.ironmanSingleSave,
      shortRestsRemaining: this.shortRestsRemaining,
      activeCombatantId: this.getActiveCombatant()?.id || null,
      turnOrder: [...this.turnOrder],
      combatants: Array.from(this.combatants.values()),
      surfaces: [...this.surfaces],
      mountTacticalState: { ...this.mountTacticalState },
      ecologicalHarvestDrops: [...this.ecologicalHarvestDrops],
      lastVfxEvents: this.lastVfxEvents.slice(-12),
      recentLogs: this.logs.slice(-12)
    };
  }
}

/**
 * Applies realistic tactical combat utilities for Warhorses/Travel Horses, Pack Donkeys/Mules,
 * and Royal Griffons/Frost Wyverns during encounter opening and turn settlement.
 *
 * Supports both BG3CombatEngine instances and plain combatState objects.
 */
export function applyMountAndPackBeastTacticalEffects(combatState, mountContext = {}) {
  if (!combatState || !mountContext || typeof mountContext !== 'object') {
    return { ok: false, reason: '缺少有效的 combatState 或 mountContext。' };
  }

  const isEngine = combatState instanceof BG3CombatEngine || typeof combatState.executeAction === 'function';
  const units = isEngine
    ? Array.from(combatState.combatants.values())
    : Array.isArray(combatState.combatants)
      ? combatState.combatants
      : [];

  const partyUnits = units.filter((u) => u && u.hp > 0 && u.faction === 'party');
  const hostileUnits = units.filter((u) => u && u.hp > 0 && u.faction === 'hostile');
  const leader =
    (mountContext.riderId && units.find((u) => u.id === mountContext.riderId)) ||
    partyUnits.find((u) => u.isPlayer) ||
    partyUnits[0] ||
    null;

  if (!combatState.mountTacticalState) {
    combatState.mountTacticalState = {
      activeMountType: null,
      riderId: null,
      roadBreakoutAvailable: false,
      escapedViaMountedBreakout: false,
      packBeastActive: false,
      packBeastName: null,
      packBeastSafePerimeterPos: null,
      packSupplyChargesRemaining: 0,
      aerialMountActive: false,
      vfxEvents: []
    };
  }
  const mState = combatState.mountTacticalState;

  // Normalize mount list from mountContext (supports activeMount, packBeast, aerialMount, or mounts array)
  const rawMounts = [];
  if (mountContext.activeMount) rawMounts.push(mountContext.activeMount);
  if (mountContext.warhorse) rawMounts.push(mountContext.warhorse);
  if (mountContext.packBeast) rawMounts.push(mountContext.packBeast);
  if (mountContext.aerialMount) rawMounts.push(mountContext.aerialMount);
  if (Array.isArray(mountContext.mounts)) rawMounts.push(...mountContext.mounts);

  const resolveArchetypeId = (m) => {
    const raw = typeof m === 'string' ? m : (m?.archetypeId || m?.type || m?.id || '');
    const k = String(raw).toLowerCase();
    if (k.includes('warhorse') || k.includes('hellsteed')) return 'armored_warhorse';
    if (k.includes('horse') || k.includes('stag')) return 'travel_horse';
    if (k.includes('mule') || k.includes('yak')) return 'caravan_mule';
    if (k.includes('donkey') || k.includes('burro')) return 'pack_donkey';
    if (k.includes('wyvern')) return 'frost_wyvern';
    if (k.includes('griffon') || k.includes('pegasus')) return 'royal_griffon';
    return k;
  };

  const normalizedMounts = rawMounts.map((m) => ({
    raw: m,
    archetypeId: resolveArchetypeId(m),
    profile: MOUNT_AND_PACK_BEAST_TACTICAL_PROFILES[resolveArchetypeId(m)] || null
  }));

  const onRoad =
    Boolean(mountContext.onHighwayOrWagonRoad) ||
    ['imperial_highway', 'highway', 'wagon_road', 'cobble', 'ancient_flagstone'].includes(
      String(mountContext.roadTier || mountContext.roadStyle || '').toLowerCase()
    ) ||
    Number(mountContext.roadFactor || 0) >= 0.35;

  const report = {
    ok: true,
    warhorseCharge: null,
    roadBreakoutAvailable: false,
    roadBreakoutExecuted: null,
    packDonkeyPerimeter: null,
    packSupplyExecuted: null,
    aerialDiveWingblast: null,
    vfxEvents: []
  };

  // 1. Pack Donkey / Caravan Mule: Retreat to safe outer perimeter & enable 1/combat Free Action Pannier Supply!
  const packEntry = normalizedMounts.find((m) => m.profile?.roleCategory === 'perimeter_pack_beast');
  if (packEntry && partyUnits.length > 0) {
    const px = partyUnits.reduce((s, u) => s + (Number(u.position?.x) || 0), 0) / partyUnits.length;
    const pz = partyUnits.reduce((s, u) => s + (Number(u.position?.z) || 0), 0) / partyUnits.length;
    const py = partyUnits[0]?.position?.y || 0;

    let hx = px;
    let hz = pz + 8.0;
    if (hostileUnits.length > 0) {
      hx = hostileUnits.reduce((s, u) => s + (Number(u.position?.x) || 0), 0) / hostileUnits.length;
      hz = hostileUnits.reduce((s, u) => s + (Number(u.position?.z) || 0), 0) / hostileUnits.length;
    }
    let awayX = px - hx;
    let awayZ = pz - hz;
    const awayLen = Math.hypot(awayX, awayZ) || 1.0;
    awayX /= awayLen;
    awayZ /= awayLen;

    const safeDist = packEntry.profile.perimeterSafeDistanceM || 17.5;
    const safePos = {
      x: Number((px + awayX * safeDist).toFixed(2)),
      y: isEngine ? combatState.getElevationAt(px + awayX * safeDist, pz + awayZ * safeDist, py) : py,
      z: Number((pz + awayZ * safeDist).toFixed(2))
    };

    mState.packBeastActive = true;
    mState.packBeastName = packEntry.profile.nameZh;
    mState.packBeastSafePerimeterPos = safePos;
    if (!mState._packChargesInitialized) {
      const beastTamerBonus = partyUnits.reduce((acc, u) => acc + (Number(u?.featFlags?.extraPackSupplyCharges) || 0), 0);
      mState.packSupplyChargesRemaining = (packEntry.profile.freeSupplyChargesPerCombat || 1) + beastTamerBonus;
      mState._packChargesInitialized = true;
    }

    for (const ally of partyUnits) {
      if (Array.isArray(ally.knownActions) && !ally.knownActions.includes('act_pack_donkey_pannier_supply')) {
        ally.knownActions.push('act_pack_donkey_pannier_supply');
      }
    }

    if (isEngine && !mState._packPerimeterLogged) {
      mState._packPerimeterLogged = true;
      combatState.log(
        `【随行役畜避险】${packEntry.profile.nameZh}听到兵刃交击，自动小跑退居战圈安全外缘 (${safePos.x}, ${safePos.z}) 避免卷入混战，并为全队开启 1 次免费自由动作【驮驴随军百宝囊】！`,
        'tactical',
        ICON_KEYS.HEAL
      );
    }

    report.packDonkeyPerimeter = {
      beastName: packEntry.profile.nameZh,
      safePerimeterPos: safePos,
      invulnerableNonCombatant: true,
      collisionExcluded: true,
      freeSupplyChargesRemaining: mState.packSupplyChargesRemaining
    };

    if (mountContext.usePackSupply && isEngine && leader) {
      report.packSupplyExecuted = combatState.usePackDonkeyFieldSupply(leader.id, {
        recipientId: mountContext.supplyRecipientId || leader.id,
        supplyType: mountContext.supplyType || null
      });
    }
  }

  // 2. Armored Warhorse / Travel Horse: Round-1 Cavalry Charge & Highway Breakout!
  const horseEntry = normalizedMounts.find((m) => m.profile?.roleCategory === 'cavalry_warhorse');
  if (horseEntry && leader) {
    const prof = horseEntry.profile;
    const postStance = mountContext.postChargeStance || 'safe_dismount';
    mState.activeMountType = prof.archetypeId;
    mState.riderId = leader.id;
    mState.roadBreakoutAvailable = Boolean(onRoad && prof.supportsRoadBreakout);
    report.roadBreakoutAvailable = mState.roadBreakoutAvailable;

    leader.mountedOn = prof.archetypeId;
    leader._preferredPostChargeStance = postStance;
    if (Array.isArray(leader.knownActions)) {
      if (!leader.knownActions.includes('act_warhorse_cavalry_charge')) {
        leader.knownActions.push('act_warhorse_cavalry_charge');
      }
      if (mState.roadBreakoutAvailable && !leader.knownActions.includes('act_mounted_road_breakout')) {
        leader.knownActions.push('act_mounted_road_breakout');
      }
    }

    // Immediate One-Click Highway Breakout if requested
    if (mountContext.triggerRoadBreakout && mState.roadBreakoutAvailable && isEngine) {
      report.roadBreakoutExecuted = combatState.executeMountedRoadBreakout(leader.id);
      report.vfxEvents = [...mState.vfxEvents];
      return report;
    }

    if ((combatState.round || 1) === 1) {
      addCondition(leader, 'warhorse_charge_primed', 1, leader.id, {
        bonusDice: prof.chargeBonusDice,
        knockbackMeters: prof.chargeKnockbackM,
        postChargeStance: postStance
      });
      leader.moveRemaining = Number(((leader.moveRemaining || 9.0) + 4.5).toFixed(2));

      if (mountContext.executeOpeningCharge && isEngine && hostileUnits.length > 0) {
        const chargeTarget =
          (mountContext.chargeTargetId && combatState.combatants.get(mountContext.chargeTargetId)) ||
          hostileUnits[0];
        const chargeRes = combatState._resolveWarhorseCavalryCharge(leader, chargeTarget);
        report.warhorseCharge = {
          mountName: prof.nameZh,
          executedOpeningStrike: true,
          postChargeStance: postStance,
          ...chargeRes
        };
      } else {
        if (isEngine && !mState._horsePrimeLogged) {
          mState._horsePrimeLogged = true;
          combatState.log(
            `【铁骑入阵】${leader.name} 骑乘${prof.nameZh}突入战场，首回合获得【铁骑破阵冲锋】（移速 +4.5m，首击附带 +${prof.chargeBonusDice} 冲量与 ${prof.chargeKnockbackM}m 强力击退）${mState.roadBreakoutAvailable ? '，且当前处于大道可随时一键【策马突围】' : ''}！`,
            'tactical',
            ICON_KEYS.SHOVE
          );
        }
        report.warhorseCharge = {
          mountName: prof.nameZh,
          primed: true,
          bonusDice: prof.chargeBonusDice,
          knockbackMeters: prof.chargeKnockbackM,
          postChargeStance: postStance
        };
      }
    }
  }

  // 3. Royal Griffon / Frost Wyvern: High-Altitude Diving Wingblast Entry!
  const aerialEntry = normalizedMounts.find((m) => m.profile?.roleCategory === 'aerial_apex_mount');
  if (aerialEntry && leader) {
    const prof = aerialEntry.profile;
    mState.aerialMountActive = true;
    if (Array.isArray(leader.knownActions) && !leader.knownActions.includes('act_aerial_raptor_wingblast')) {
      leader.knownActions.push('act_aerial_raptor_wingblast');
    }

    if (mountContext.aerialDiveEntry !== false && isEngine && !mState._aerialDiveExecuted) {
      mState._aerialDiveExecuted = true;
      const diveCenter =
        mountContext.diveTargetPoint ||
        (hostileUnits[0] ? { ...hostileUnits[0].position } : { ...leader.position });
      report.aerialDiveWingblast = combatState._resolveAerialRaptorWingblast(leader, diveCenter, prof);
    }
  }

  report.vfxEvents = [...mState.vfxEvents];
  return report;
}

export { BG3CombatEngine as TacticalCombatEngine };
