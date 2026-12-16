/**
 * 《烬冠之门》(Chronicles of the Cinder Crown)
 * Neon Steam-1.0 RPG Progression, Loot Economy, Explosive Hazards & Multi-Phase Boss Director
 * Pure ES Module — Zero external dependencies, STRICTLY ZERO Unicode emojis.
 */

import {
  ABILITIES,
  CLASSES,
  SPELLS_AND_ACTIONS,
  DiceRoller,
  getAbilityMod,
  getProficiencyBonus,
  getSkillBonus,
  getSavingThrowBonus,
  buildSpellSlotsForClass,
  createCharacter,
  levelUpCharacter,
  learnSpellFromScroll,
  addCondition,
  removeCondition,
  hasCondition,
  formatSigned
} from './DnD5eCombatAndSpells.js';
import { lookupSurface } from './expansions/SurfaceRules.js';
import {
  FASHION_GARMENTS_140_LIST,
  FASHION_DYES_36_LIST,
} from '../systems/WardrobeFashionAndDyeSystem3D.js';
import {
  V19_EXPANDED_FOOD_AND_DRINK_399,
  TABLEWARE_VESSELS_24_LIST,
} from '../systems/TablewareAndDiningPlating3D.js';
import {
  MUSICAL_INSTRUMENTS_12_CATALOG,
  BARDIC_SONGS_36_REPERTOIRE,
} from '../systems/BardicMusicAndInstruments3D.js';
import {
  MINERAL_VEINS_24_CATALOG,
  METALLURGY_CASTING_16_CATALOG,
  ALCHEMY_68_RECIPES_CATALOG,
  REAGENT_ACQUISITION_LEDGER,
  ALCHEMY_BASE_SOLVENTS,
} from '../systems/MiningMetallurgyAndAlchemy3D.js';
import {
  CROP_LIST,
  LIVESTOCK_LIST,
  FERTILIZER_CATALOG,
  FARMING_TOOLS_CATALOG,
  HUSBANDRY_TOOLS_CATALOG,
  HOMESTEAD_ARTISAN_RECIPES,
  MOUNT_TAMING_FODDER_ITEM_ID,
  MOUNT_TAMING_FODDER_SPEC,
  CAMEL_AND_COURSER_FODDER_ITEM_ID,
  CAMEL_AND_COURSER_FODDER_SPEC,
} from '../systems/FarmingAndHusbandry3D.js';
import {
  CANONICAL_32_AQUATIC_SPECIES_CATALOG,
  FISH_ENCYCLOPEDIA,
  FISHING_BAIT_LIST,
  COOKING_INGREDIENT_LIST,
  MONSTER_CULINARY_INGREDIENT_LIST,
  OAK_CASK_BEVERAGE_CATALOG,
} from '../systems/FishingAndCookingSystem.js';
import {
  FURNISHING_LIST,
  V19_SPECIALIZED_PREMISES_FIXTURES_LIST,
} from '../systems/LeasablePremisesAndShopkeeping3D.js';
import {
  SEAFARING_VESSELS_CATALOG,
  MARITIME_SPECIALTY_CARGO_CATALOG,
  MARITIME_PROVISIONS_PRICING,
  PELAGIC_DEEP_SEA_FISH_CATALOG,
  PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG,
} from '../systems/MaritimeSeafaringAndShips3D.js';
import {
  LEGENDARY_EQUIPMENT_SETS_16,
  CRAFTING_MATERIALS_V10,
} from './CombatMathAndAffixLootV10.js';

import {
  QUEST_CHAINS_GROUP_A,
} from '../quests/MultiStageQuestChainsA.js';
import {
  QUEST_CHAINS_GROUP_B,
  QUEST_GROUP_B_RELICS,
} from '../quests/MultiStageQuestChainsB.js';
import {
  BOUNTY_TROPHY_ITEMS,
} from '../narrative/BooksRumorsAndBounties.js';
import {
  WILDERNESS_ITEMS,
} from '../narrative/LivingWorldAndEndings.js';
import {
  EXHIBITS,
  SIDE_QUESTS,
  V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS,
} from '../narrative/EmergentQuestsAndLore.js';
import {
  FACTION_HEIRLOOM_TREASURES,
} from '../factions/FactionTerritoriesAndDiplomacy.js';

import {
  WORLD_ENCOUNTERS_CATALOG,
  V18_ISEKAI_WORLD_EVENTS,
  V19_DYNAMIC_WORLD_EVENTS_18,
} from '../systems/LogHorizonEncountersAndWorldEvents.js';
import {
  PET_FOOD_ITEMS_CATALOG,
  PET_GIFT_TYPES_CATALOG,
} from '../systems/PetCompanionsAndBonding3D.js';
import {
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12,
  POLITY_STYLE_IDS,
  POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES,
  RUSTIC_HAMLET_BASIC_STAPLES_ONLY,
} from '../world/SpecializedCivicAndCommercialBuildings3D.js';
import {
  SUBTERRANEAN_FACTION_LIST,
} from '../systems/SubterraneanWorldAndFactions3D.js';
import {
  HiddenAffinityEngine,
  resolveShichenFromHour,
  normalizeRoutineHour,
} from '../systems/HiddenAffinityAndNpcLifeAI.js';

/**
 * Canonical Vector SVG Icon Keys (Strictly Zero Unicode Emojis)
 */
export const VECTOR_ICONS = Object.freeze({
  SWORD: 'icon_sword',
  BOW: 'icon_bow',
  FIREBALL: 'icon_fireball',
  FROST: 'icon_frost',
  LIGHTNING: 'icon_lightning',
  ELDRITCH: 'icon_eldritch',
  SHIELD: 'icon_shield',
  HEAL: 'icon_heal',
  PACK: 'icon_pack',
  ANVIL: 'icon_anvil',
  SCROLL: 'icon_scroll',
  POTION: 'icon_potion',
  CROWN: 'icon_crown',
  SKULL: 'icon_skull',
  D20: 'icon_d20',
  ARMOR: 'icon_shield',
  CLOAK: 'icon_pack',
  CROSSBOW: 'icon_bow',
  CRYSTAL: 'icon_eldritch',
  POUCH: 'icon_pack',
  MONOCLE: 'icon_d20'
});

// ============================================================================
// 1. D&D 5e XP, LEVEL-UP (Lv.1 -> Lv.6) & BG3 FEAT SELECTION (ProgressionSystem)
// ============================================================================

export const XP_THRESHOLDS = Object.freeze({
  1: 0,
  2: 300,
  3: 900,
  4: 2700,
  5: 6500,
  6: 14000
});

export const MAX_PARTY_LEVEL = 6;

/**
 * 8 Iconic Dawncrest 3 / D&D 5e Feats (Selectable at Lv.4 or Milestone)
 */
export const DND5E_FEATS = Object.freeze({
  war_caster: {
    id: 'war_caster',
    name: '战地施法者',
    enName: 'War Caster',
    icon: VECTOR_ICONS.ELDRITCH,
    shortEffect: '维持专注体质豁免获优势，借机攻击可释放电爪或火焰箭。',
    description:
      '久经血火洗礼的战线奥术师：遭受伤害进行维持专注的体质豁免检定时获得优势；当敌军离开近战触及范围触发借机攻击时，可改用反应释放《电爪》或《火焰箭》。',
    modifiers: {
      concentrationSaveAdvantage: true,
      opportunitySpellIds: ['shocking_grasp', 'fire_bolt']
    }
  },
  sharpshooter: {
    id: 'sharpshooter',
    name: '神射手',
    enName: 'Sharpshooter',
    icon: VECTOR_ICONS.BOW,
    shortEffect: '忽略低地劣势，远程武器伤害 +4。',
    description:
      '自断崖迷雾与城垛箭孔间磨砺出的致命眼力：远程武器射击完全忽略低地仰射劣势，且每一次远程武器命中额外附加 +4 点穿刺杀伤。',
    modifiers: {
      ignoreLowGroundDisadvantage: true,
      rangedDamageBonus: 4
    }
  },
  great_weapon_master: {
    id: 'great_weapon_master',
    name: '巨武器大师',
    enName: 'Great Weapon Master',
    icon: VECTOR_ICONS.SWORD,
    shortEffect: '近战击杀或暴击后立即获得额外近战斩击，重武伤害 +4。',
    description:
      '以双手重刃撕裂铁甲防线：使用重型或双手近战武器命中时伤害额外 +4；每当近战攻击达成暴击或斩杀敌军时，本回合可借附赠动作立即追加一次额外近战斩击。',
    modifiers: {
      heavyMeleeDamageBonus: 4,
      bonusMeleeAttackOnCritOrKill: true
    }
  },
  alert: {
    id: 'alert',
    name: '警觉',
    enName: 'Alert',
    icon: VECTOR_ICONS.D20,
    shortEffect: '先攻检定 +5，免疫突袭。',
    description:
      '常年在夜雨暗巷与峡谷伏击圈中死里逃生：先攻检定恒定获得 +5 加值，永远不会在遭遇战首轮陷入受突袭状态，隐匿暗处的刺客亦无法借此获得命中优势。',
    modifiers: {
      initiativeBonus: 5,
      immuneToSurprise: true
    }
  },
  tough: {
    id: 'tough',
    name: '健壮',
    enName: 'Tough',
    icon: VECTOR_ICONS.SHIELD,
    shortEffect: '每级生命上限额外 +2。',
    description:
      '筋骨如深炉冷铁般坚韧：立即按当前角色等级获得每级 +2 点最大生命值，此后每提升一级亦额外增加 +2 点生命上限。',
    modifiers: {
      hpPerLevel: 2
    }
  },
  elemental_adept: {
    id: 'elemental_adept',
    name: '元素导师',
    enName: 'Elemental Adept',
    icon: VECTOR_ICONS.FIREBALL,
    shortEffect: '无视敌方火焰与闪电抗性，元素伤害骰掷出 1 视为 2。',
    description:
      '洞悉魔网塑能本源：施展火焰或闪电法术及元素附伤时，直接穿透并无视目标的火焰抗性与闪电抗性，且所有火焰与闪电伤害骰掷出的 1 均自动视为 2。',
    modifiers: {
      ignoreResistances: ['Fire', 'Lightning'],
      minDieValue: 2
    }
  },
  lucky: {
    id: 'lucky',
    name: '幸运',
    enName: 'Lucky',
    icon: VECTOR_ICONS.D20,
    shortEffect: '每日 3 枚幸运骰重投检定。',
    description:
      '命运女神提摩拉的隐秘垂青：每次长休后获得 3 枚幸运骰，可在攻击掷骰、属性检定或豁免检定失利时消耗 1 枚重投 d20 并取较优结果。',
    modifiers: {
      luckyPointsPerLongRest: 3
    }
  },
  savage_attacker: {
    id: 'savage_attacker',
    name: '凶蛮打手',
    enName: 'Savage Attacker',
    icon: VECTOR_ICONS.SWORD,
    shortEffect: '近战武器伤害取两次投骰较高值。',
    description:
      '每一记劈砍皆倾注碎骨凶威：进行近战武器攻击并投掷武器伤害骰时，自动投掷两组伤害骰并取其中总值较高的一组结算杀伤。',
    modifiers: {
      rerollMeleeDamageTakeHigher: true
    }
  }
});

/**
 * Level-5 Milestone Class Unlocks (Extra Attack & Iconic Level-3 Spells)
 */
export const LEVEL_5_CLASS_UNLOCKS = Object.freeze({
  fighter: {
    grantsExtraAttack: true,
    spells: []
  },
  ranger: {
    grantsExtraAttack: true,
    spells: ['lightning_bolt']
  },
  wizard: {
    grantsExtraAttack: false,
    spells: ['fireball', 'lightning_bolt']
  },
  cleric: {
    grantsExtraAttack: false,
    spells: ['spirit_guardians']
  },
  warlock: {
    grantsExtraAttack: false,
    spells: ['fireball']
  },
  rogue: {
    grantsExtraAttack: false,
    spells: []
  }
});

export function getLevelForXP(xp = 0) {
  const numericXp = Math.max(0, Math.floor(Number(xp) || 0));
  let resolvedLevel = 1;
  for (let lv = 1; lv <= MAX_PARTY_LEVEL; lv += 1) {
    if (numericXp >= XP_THRESHOLDS[lv]) {
      resolvedLevel = lv;
    }
  }
  return resolvedLevel;
}

export function getXPProgressForUnit(unit) {
  const lv = Math.min(MAX_PARTY_LEVEL, Math.max(1, Number(unit?.level) || 1));
  const xp = Math.max(0, Math.floor(Number(unit?.xp) || 0));
  const currentFloor = XP_THRESHOLDS[lv] || 0;
  const nextThreshold = lv >= MAX_PARTY_LEVEL ? XP_THRESHOLDS[MAX_PARTY_LEVEL] : XP_THRESHOLDS[lv + 1];
  const span = Math.max(1, nextThreshold - currentFloor);
  const ratio = lv >= MAX_PARTY_LEVEL ? 1 : Math.min(1, Math.max(0, (xp - currentFloor) / span));
  return {
    level: lv,
    xp,
    currentFloor,
    nextThreshold,
    xpToNextLevel: lv >= MAX_PARTY_LEVEL ? 0 : Math.max(0, nextThreshold - xp),
    progressRatio: Number(ratio.toFixed(4)),
    isMaxLevel: lv >= MAX_PARTY_LEVEL
  };
}

function ensureUnitProgressionFields(unit) {
  if (!Array.isArray(unit.feats)) unit.feats = [];
  if (!unit.featFlags || typeof unit.featFlags !== 'object') {
    unit.featFlags = {
      concentrationSaveAdvantage: false,
      opportunitySpellIds: [],
      ignoreLowGroundDisadvantage: false,
      rangedDamageBonus: 0,
      heavyMeleeDamageBonus: 0,
      bonusMeleeAttackOnCritOrKill: false,
      initiativeBonus: 0,
      immuneToSurprise: false,
      hpPerLevel: 0,
      ignoreResistances: [],
      minElementalDieRoll: 1,
      luckyPointsPerLongRest: 0,
      rerollMeleeDamageTakeHigher: false
    };
  }
  if (typeof unit.pendingFeatSelections !== 'number') {
    unit.pendingFeatSelections = 0;
  }
  if (!unit.classResources || typeof unit.classResources !== 'object') {
    unit.classResources = {};
  }
}

/**
 * Grants XP across party members, processes Lv.1 -> Lv.6 level-ups,
 * unlocks Lv.5 Extra Attack & Level-3 Spells (fireball, lightning_bolt, spirit_guardians),
 * and queues Lv.4 BG3 Feat choices.
 */
export function grantPartyXP(party, amount, reason = '战术交锋与秘境探索') {
  const members = Array.isArray(party)
    ? party
    : Array.isArray(party?.members)
      ? party.members
      : [];
  const xpDelta = Math.max(0, Math.floor(Number(amount) || 0));
  const leveledUpUnits = [];
  const pendingFeatChoices = [];
  const logs = [];

  if (xpDelta <= 0 || members.length === 0) {
    return {
      xpGranted: 0,
      reason,
      leveledUpUnits,
      pendingFeatChoices,
      logs
    };
  }

  for (const unit of members) {
    if (!unit || typeof unit !== 'object') continue;
    ensureUnitProgressionFields(unit);

    const prevLevel = Math.max(1, Number(unit.level) || 1);
    const floorXp = XP_THRESHOLDS[prevLevel] || 0;
    unit.xp = Math.max(floorXp, Math.floor(Number(unit.xp) || 0)) + xpDelta;

    const unitUnlocks = [];
    let totalHpGain = 0;
    let extraAttackUnlocked = false;

    while (unit.level < MAX_PARTY_LEVEL && unit.xp >= XP_THRESHOLDS[unit.level + 1]) {
      const res = levelUpCharacter(unit);
      if (!res.leveledUp) break;

      let stepHpGain = res.hpGain || 0;
      // Apply Tough (+2 HP per level) on every newly gained level if already chosen
      if (unit.feats.includes('tough')) {
        unit.maxHp += 2;
        unit.hp += 2;
        stepHpGain += 2;
        if (unit._nakedBaseStats) {
          unit._nakedBaseStats.maxHp = (unit._nakedBaseStats.maxHp || unit.maxHp - 2) + 2;
        }
      }
      totalHpGain += stepHpGain;

      if (Array.isArray(res.newlyUnlocked)) {
        for (const name of res.newlyUnlocked) {
          if (!unitUnlocks.includes(name)) unitUnlocks.push(name);
        }
      }

      // Lv.4 Milestone: Queue BG3 Feat Selection
      if (res.level === 4) {
        unit.pendingFeatSelections += 1;
      }

      // Lv.5 Milestone: Extra Attack & Canonical Level-3 Spells
      if (res.level === 5) {
        const lv5Rule = LEVEL_5_CLASS_UNLOCKS[unit.classId] || { grantsExtraAttack: false, spells: [] };
        if (lv5Rule.grantsExtraAttack) {
          unit.hasExtraAttack = true;
          unit.attacksPerAction = 2;
          extraAttackUnlocked = true;
          if (!unitUnlocks.includes('额外攻击')) unitUnlocks.push('额外攻击');
        }
        for (const spId of lv5Rule.spells) {
          if (SPELLS_AND_ACTIONS[spId] && !unit.knownActions.includes(spId)) {
            unit.knownActions.push(spId);
          }
          if (SPELLS_AND_ACTIONS[spId]) {
            const spName = SPELLS_AND_ACTIONS[spId].name;
            if (!unitUnlocks.includes(spName)) unitUnlocks.push(spName);
          }
        }
        const refreshedSlots = buildSpellSlotsForClass(unit.classId, unit.level);
        unit.spellSlots = { ...refreshedSlots.slots };
        unit.maxSpellSlots = { ...refreshedSlots.maxSlots };
        unit.pactSlots = refreshedSlots.pactSlots;
        unit.maxPactSlots = refreshedSlots.maxPactSlots;
        unit.pactSlotLevel = refreshedSlots.pactSlotLevel;
      }
    }

    if (unit._nakedBaseStats && unit.level > prevLevel) {
      unit._nakedBaseStats.abilities = { ...unit.abilities };
      recomputeUnitEquipmentStats(unit);
    }

    if (unit.level > prevLevel) {
      const unlockSummary = unitUnlocks.length > 0 ? `，领悟【${unitUnlocks.join('、')}】` : '';
      const entryText = `[晋升] ${unit.name} 因「${reason}」获授 ${xpDelta} XP，等级提升至 Lv.${unit.level}（生命上限 +${totalHpGain}${unlockSummary}）。`;
      logs.push({
        icon: VECTOR_ICONS.CROWN,
        category: 'progression',
        text: entryText
      });

      leveledUpUnits.push({
        unitId: unit.id,
        unitName: unit.name,
        previousLevel: prevLevel,
        newLevel: unit.level,
        hpGained: totalHpGain,
        extraAttackUnlocked,
        newlyUnlocked: unitUnlocks
      });
    } else {
      logs.push({
        icon: VECTOR_ICONS.D20,
        category: 'xp',
        text: `${unit.name} 获得 ${xpDelta} 点历练经验（来源：${reason}，当前 ${unit.xp} XP）。`
      });
    }

    if (unit.pendingFeatSelections > 0) {
      const availableFeats = Object.values(DND5E_FEATS)
        .filter((f) => !unit.feats.includes(f.id))
        .map((f) => ({
          id: f.id,
          name: f.name,
          icon: f.icon,
          shortEffect: f.shortEffect
        }));
      pendingFeatChoices.push({
        unitId: unit.id,
        unitName: unit.name,
        level: unit.level,
        selectionsRemaining: unit.pendingFeatSelections,
        availableFeats
      });
    }
  }

  return {
    xpGranted: xpDelta,
    reason,
    leveledUpUnits,
    pendingFeatChoices,
    logs
  };
}

/**
 * Applies one of the 8 D&D 5e / BG3 Feats to a character and updates combat modifiers.
 */
export function applyFeatToCharacter(unit, featId, { requirePendingSlot = false } = {}) {
  if (!unit || typeof unit !== 'object') {
    return { ok: false, reason: '无效的角色单位，无法铭刻专长。' };
  }
  const feat = DND5E_FEATS[featId];
  if (!feat) {
    return { ok: false, reason: `未知的专长标识：${featId}。` };
  }

  ensureUnitProgressionFields(unit);

  if (unit.feats.includes(featId)) {
    return { ok: false, reason: `${unit.name} 已习得专长《${feat.name}》，不可重复选取。` };
  }
  if (requirePendingSlot && unit.pendingFeatSelections <= 0) {
    return { ok: false, reason: `${unit.name} 当前没有待分配的专长槽位。` };
  }

  unit.feats.push(featId);
  if (unit.pendingFeatSelections > 0) {
    unit.pendingFeatSelections -= 1;
  }

  switch (featId) {
    case 'war_caster': {
      unit.featFlags.concentrationSaveAdvantage = true;
      unit.featFlags.opportunitySpellIds = ['shocking_grasp', 'fire_bolt'];
      if (!unit.knownActions.includes('fire_bolt')) {
        unit.knownActions.push('fire_bolt');
      }
      break;
    }
    case 'sharpshooter': {
      unit.featFlags.ignoreLowGroundDisadvantage = true;
      unit.featFlags.rangedDamageBonus = (unit.featFlags.rangedDamageBonus || 0) + 4;
      break;
    }
    case 'great_weapon_master': {
      unit.featFlags.heavyMeleeDamageBonus = (unit.featFlags.heavyMeleeDamageBonus || 0) + 4;
      unit.featFlags.bonusMeleeAttackOnCritOrKill = true;
      break;
    }
    case 'alert': {
      unit.featFlags.initiativeBonus = (unit.featFlags.initiativeBonus || 0) + 5;
      unit.featFlags.immuneToSurprise = true;
      unit.initiativeBonus = (unit.initiativeBonus || 0) + 5;
      break;
    }
    case 'tough': {
      const bonusHp = Math.max(1, Number(unit.level) || 1) * 2;
      unit.featFlags.hpPerLevel = 2;
      unit.maxHp += bonusHp;
      unit.hp += bonusHp;
      if (unit._nakedBaseStats) {
        unit._nakedBaseStats.maxHp = (unit._nakedBaseStats.maxHp || unit.maxHp - bonusHp) + bonusHp;
      }
      break;
    }
    case 'elemental_adept': {
      unit.featFlags.ignoreResistances = ['Fire', 'Lightning'];
      unit.featFlags.minElementalDieRoll = 2;
      break;
    }
    case 'lucky': {
      unit.featFlags.luckyPointsPerLongRest = 3;
      unit.classResources.luckyDice = 3;
      unit.classResources.maxLuckyDice = 3;
      break;
    }
    case 'savage_attacker': {
      unit.featFlags.rerollMeleeDamageTakeHigher = true;
      break;
    }
    default:
      break;
  }

  recomputeUnitEquipmentStats(unit);

  const summary = `${unit.name} 习得专长《${feat.name}》：${feat.shortEffect}`;
  return {
    ok: true,
    unitId: unit.id,
    feat,
    pendingFeatSelections: unit.pendingFeatSelections,
    summary,
    logEntry: {
      icon: feat.icon,
      category: 'feat',
      text: summary
    }
  };
}

/**
 * Evaluates active feat & equipment modifiers during combat rolls.
 */
export function evaluateUnitFeatCombatProfile(unit) {
  ensureUnitProgressionFields(unit);
  return {
    feats: [...unit.feats],
    hasExtraAttack: Boolean(unit.hasExtraAttack),
    attacksPerAction: unit.hasExtraAttack ? 2 : 1,
    initiativeBonus: (unit.featFlags.initiativeBonus || 0) + (unit.equipmentInitiativeBonus || 0),
    immuneToSurprise: Boolean(unit.featFlags.immuneToSurprise),
    concentrationSaveAdvantage: Boolean(unit.featFlags.concentrationSaveAdvantage),
    ignoreLowGroundDisadvantage: Boolean(unit.featFlags.ignoreLowGroundDisadvantage),
    rangedFlatDamageBonus: (unit.featFlags.rangedDamageBonus || 0) + (unit.rangedWeapon?.damageBonus || 0),
    heavyMeleeFlatDamageBonus: unit.featFlags.heavyMeleeDamageBonus || 0,
    bonusMeleeAttackOnCritOrKill: Boolean(unit.featFlags.bonusMeleeAttackOnCritOrKill),
    rerollMeleeDamageTakeHigher: Boolean(unit.featFlags.rerollMeleeDamageTakeHigher),
    ignoreResistances: [...(unit.featFlags.ignoreResistances || [])],
    minElementalDieRoll: unit.featFlags.minElementalDieRoll || 1,
    luckyDiceRemaining: unit.classResources?.luckyDice || 0
  };
}

export class ProgressionSystem {
  constructor() {
    this.xpThresholds = XP_THRESHOLDS;
    this.feats = DND5E_FEATS;
  }

  getLevelForXP(xp) {
    return getLevelForXP(xp);
  }

  getXPProgress(unit) {
    return getXPProgressForUnit(unit);
  }

  grantPartyXP(party, amount, reason) {
    return grantPartyXP(party, amount, reason);
  }

  applyFeatToCharacter(unit, featId, options) {
    return applyFeatToCharacter(unit, featId, options);
  }

  consumeLuckyDie(unit, roller = new DiceRoller()) {
    ensureUnitProgressionFields(unit);
    const current = unit.classResources?.luckyDice || 0;
    if (!unit.feats.includes('lucky') || current <= 0) {
      return { ok: false, reason: '无可用幸运骰。' };
    }
    unit.classResources.luckyDice = current - 1;
    const reroll = roller.die(20);
    return {
      ok: true,
      rerollNatural: reroll,
      remainingLuckyDice: unit.classResources.luckyDice,
      logEntry: {
        icon: VECTOR_ICONS.D20,
        category: 'feat',
        text: `${unit.name} 拈碎一枚《幸运》吉兆骰重投检定，掷出自然值 ${reroll}（剩余幸运骰 ${unit.classResources.luckyDice}/3）。`
      }
    };
  }
}

// ============================================================================
// 2. 41 HANDCRAFTED ITEMS, PAPERDOLL EQUIPMENT, 4 MERCHANTS & 16 3D CHESTS
// ============================================================================

export const ITEM_RARITIES = Object.freeze({
  common: { id: 'common', labelZh: '普通', priceMultiplier: 1.0 },
  uncommon: { id: 'uncommon', labelZh: '精良', priceMultiplier: 1.8 },
  rare: { id: 'rare', labelZh: '稀有', priceMultiplier: 3.4 },
  legendary: { id: 'legendary', labelZh: '传奇', priceMultiplier: 7.5 }
});

/**
 * 41 Handcrafted Items across mainHand, offHand, armor, relic, consumable & material.
 * Strictly zero Unicode emojis — uses VECTOR_ICONS keys only.
 */
// ============================================================================
// 2A. V18 ISEKAI ADVENTURER GUILD: 42 SIGNATURE CORES, SPATIAL POUCHES,
//     EXPLORATION CURIOS, UNAPPRAISED RELICS & UNDERGROUND PEDDLER SCROLLS
//     (+ 14 TRUE-EYE REVEALED LEGENDARY / RARE ISEKAI ARTIFACTS)
// ============================================================================

export const ISEKAI_MONSTER_CORES_CATALOG = Object.freeze({
  monster_core_f_cracked_slime_shard: Object.freeze({
    id: 'monster_core_f_cracked_slime_shard',
    name: '《F阶灰铁级碎魔晶·史莱姆凝核》',
    slot: 'material',
    category: 'monster_core',
    isekaiGroup: 'monster_core',
    coreRank: 'F',
    droppedByMonsters: ['slime', 'emerald_slime', 'crimson_slime'],
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'common',
    icon: VECTOR_ICONS.CRYSTAL,
    baseValue: 22,
    guildExchangeGold: 18,
    guildExchangeGp: 8,
    stackable: true,
    weaponInlayBonus: { damageBonus: 1, elementType: 'Acid', descZh: '镶嵌百兵：武器攻击附加 +1 酸蚀微芒伤害' },
    lore: '击败迷宫水渠翠露史莱姆后析出的半透明六棱碎魔晶，可在冒险者公会柜台即时兑换现银与灰铁功勋。'
  }),
  monster_core_e_spore_shroom_stone: Object.freeze({
    id: 'monster_core_e_spore_shroom_stone',
    name: '《E阶青铜级翠孢魔石·走路菇灵核》',
    slot: 'material',
    category: 'monster_core',
    isekaiGroup: 'monster_core',
    coreRank: 'E',
    droppedByMonsters: ['walking_mushroom', 'giant_spore_shroom', 'myconid'],
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'common',
    icon: VECTOR_ICONS.CRYSTAL,
    baseValue: 48,
    guildExchangeGold: 42,
    guildExchangeGp: 18,
    stackable: true,
    weaponInlayBonus: { poisonSaveBonus: 2, shortRestHealBonus: 3, descZh: '镶嵌护具：毒素豁免 +2，短休额外恢复 3 点生命' },
    lore: '迷宫潮湿砖廊中成群漫步的走路菇菌柄深处凝结的翠绿魔石，散发淡淡松茸清香。'
  }),
  monster_core_d_crimson_fang_core: Object.freeze({
    id: 'monster_core_d_crimson_fang_core',
    name: '《D阶赤钢级兽魔石·狂狼血晶》',
    slot: 'material',
    category: 'monster_core',
    isekaiGroup: 'monster_core',
    coreRank: 'D',
    droppedByMonsters: ['dire_wolf', 'goblin_warg_raider', 'orc_marauder'],
    supplyChainOrigin: 'creature_den',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 96,
    guildExchangeGold: 88,
    guildExchangeGp: 36,
    stackable: true,
    weaponInlayBonus: { attackBonus: 1, damageBonus: 1, descZh: '镶嵌百兵：武器命中 +1，物理杀伤 +1' },
    lore: '凶暴魔狼与兽人掠袭者心脏处搏动的赤色棱晶，是锻造赤钢级冒险者武具的标准动力源。'
  }),
  monster_core_c_living_armor_soulstone: Object.freeze({
    id: 'monster_core_c_living_armor_soulstone',
    name: '《C阶精银级魂核·活动铠甲中枢石》',
    slot: 'material',
    category: 'monster_core',
    isekaiGroup: 'monster_core',
    coreRank: 'C',
    droppedByMonsters: ['living_armor', 'animated_armor', 'gargoyle_sentinel'],
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 195,
    guildExchangeGold: 175,
    guildExchangeGp: 72,
    stackable: true,
    weaponInlayBonus: { acBonus: 1, poiseBonus: 12, descZh: '镶嵌重甲或盾牌：护甲 AC +1，架势韧性 +12' },
    lore: '维持迷宫走廊活动铠甲群体拟态运作的苍白符文核，击碎寄宿群体软体虫后方可完整剥离。'
  }),
  monster_core_b_cockatrice_petrify_gem: Object.freeze({
    id: 'monster_core_b_cockatrice_petrify_gem',
    name: '《B阶耀金级石化魔眼晶·鸡蛇兽宝珠》',
    slot: 'material',
    category: 'monster_core',
    isekaiGroup: 'monster_core',
    coreRank: 'B',
    droppedByMonsters: ['cockatrice', 'basilisk', 'gorgon_serpent'],
    supplyChainOrigin: 'creature_den',
    rarity: 'rare',
    icon: VECTOR_ICONS.ELDRITCH,
    baseValue: 380,
    guildExchangeGold: 340,
    guildExchangeGp: 135,
    stackable: true,
    weaponInlayBonus: { onHitDice: '1d4', elementType: 'Thunder', petrifyImmune: true, descZh: '镶嵌武具：免疫石化凝视并附加 1d4 震荡伤害' },
    lore: '讨伐迷宫中层灾害魔物鸡蛇兽所得的琥珀色瞳晶，公会炼金司常以高额金镑与功勋长期悬赏收购。'
  }),
  monster_core_a_mimic_spatial_heart: Object.freeze({
    id: 'monster_core_a_mimic_spatial_heart',
    name: '《A阶青纹银级次元魔核·黄金宝箱怪心晶》',
    slot: 'material',
    category: 'monster_core',
    isekaiGroup: 'monster_core',
    coreRank: 'A',
    droppedByMonsters: ['golden_mimic', 'elder_mimic', 'labyrinth_chimera'],
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'rare',
    icon: VECTOR_ICONS.PACK,
    baseValue: 680,
    guildExchangeGold: 620,
    guildExchangeGp: 240,
    stackable: true,
    weaponInlayBonus: { carryCapacityBonusKg: 35, goldDropBonusPct: 25, descZh: '镶嵌行囊或奇物：额外扩容 +35kg 且战利品金币 +25%' },
    lore: '黄金乡深层拟态宝箱怪体内折叠空间的青纹银魔核，是缝制高阶次元收纳袋的核心奇材。'
  }),
  monster_core_s_dullahan_nether_core: Object.freeze({
    id: 'monster_core_s_dullahan_nether_core',
    name: '《S阶精金级冥焰魔核·无头骑士魂炉》',
    slot: 'material',
    category: 'monster_core',
    isekaiGroup: 'monster_core',
    coreRank: 'S',
    droppedByMonsters: ['dullahan', 'headless_horseman', 'wight_death_knight', 'death_knight_commander'],
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'legendary',
    icon: VECTOR_ICONS.SKULL,
    baseValue: 1280,
    guildExchangeGold: 1150,
    guildExchangeGp: 450,
    stackable: true,
    weaponInlayBonus: { attackBonus: 2, onHitDice: '1d8', elementType: 'Necrotic', descZh: '镶嵌百兵：命中 +2，斩击附带 1d8 苍蓝冥焰伤害' },
    lore: '迷宫深层领主无头骑士胸甲内燃烧不息的幽蓝魂炉结晶，呈交公会总堂可直接折算巨额精金级升阶功勋。'
  }),
  monster_core_sss_flame_dragon_heart: Object.freeze({
    id: 'monster_core_sss_flame_dragon_heart',
    name: '《SSS阶神代山铜级·炎龙炉心真魔核》',
    slot: 'material',
    category: 'monster_core',
    isekaiGroup: 'monster_core',
    coreRank: 'SSS',
    droppedByMonsters: ['labyrinth_flame_dragon', 'crimson_wyrm_cinderwing', 'ancient_red_dragon', 'obsidian_calamity_avatar'],
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 2600,
    guildExchangeGold: 2400,
    guildExchangeGp: 950,
    stackable: true,
    weaponInlayBonus: { attackBonus: 3, damageBonus: 3, onHitDice: '2d6', elementType: 'Fire', descZh: '神代镶嵌：命中 +3、伤害 +3，附带 2d6 龙炎爆燃' },
    lore: '唯有讨伐盘踞迷宫底层黄金乡的太古炎龙方可夺取的太阳般炽热魔核，足以令整座冒险者公会鸣钟震动。'
  })
});

export const ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG = Object.freeze({
  spatial_storage_pouch_tier1: Object.freeze({
    id: 'spatial_storage_pouch_tier1',
    name: '《次元收纳皮囊·初阶》',
    slot: 'relic',
    category: 'spatial_storage',
    isekaiGroup: 'spatial_and_exploration',
    spatialTier: 1,
    rarity: 'uncommon',
    icon: VECTOR_ICONS.POUCH,
    baseValue: 280,
    carryCapacityBonusKg: 65,
    carryWeightBonusKg: 65,
    worksFromInventoryOrEquipped: true,
    preservesMonsterIngredients: true,
    spoilageRateMultiplier: 0.0,
    lore: '内壁刻印基础空间折叠卢恩阵的小巧鹿皮腰囊，装备或置于行囊中即可额外提升队伍负重上限 +65kg，并令袋内魔物鲜肉与蔬果持久保鲜。'
  }),
  spatial_storage_pouch_tier2: Object.freeze({
    id: 'spatial_storage_pouch_tier2',
    name: '《青纹银纹章次元行囊·二阶》',
    slot: 'relic',
    category: 'spatial_storage',
    isekaiGroup: 'spatial_and_exploration',
    spatialTier: 2,
    rarity: 'rare',
    icon: VECTOR_ICONS.POUCH,
    baseValue: 640,
    carryCapacityBonusKg: 130,
    carryWeightBonusKg: 130,
    worksFromInventoryOrEquipped: true,
    preservesMonsterIngredients: true,
    spoilageRateMultiplier: 0.0,
    initiativeBonus: 1,
    lore: '以宝箱怪空间魔核与青纹银丝线编织的异界冒险者主力行囊，装备或持有即可提升队伍负重上限 +130kg，自带冰霜恒温保鲜隔层。'
  }),
  spatial_storage_pouch_tier3: Object.freeze({
    id: 'spatial_storage_pouch_tier3',
    name: '《四次元无尽万象秘袋·三阶》',
    slot: 'relic',
    category: 'spatial_storage',
    isekaiGroup: 'spatial_and_exploration',
    spatialTier: 3,
    rarity: 'legendary',
    icon: VECTOR_ICONS.POUCH,
    baseValue: 1480,
    carryCapacityBonusKg: 220,
    carryWeightBonusKg: 220,
    worksFromInventoryOrEquipped: true,
    preservesMonsterIngredients: true,
    spoilageRateMultiplier: 0.0,
    moveSpeedBonus: 0.5,
    initiativeBonus: 1,
    lore: '传说级异界四次元收纳秘宝，哪怕塞入整头炎龙肋排与全套露营铁锅亦轻若鸿毛；装备或持有立增 +220kg 队伍负重且时间静止级永久锁鲜。'
  }),
  return_wing_feather_talisman: Object.freeze({
    id: 'return_wing_feather_talisman',
    name: '《归还翼羽护符》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'spatial_and_exploration',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 135,
    stackable: true,
    consumableEffect: {
      type: 'dungeon_safe_return_teleport',
      destinationAnchorId: 'anchor_mill_gorge',
      destinationLabelZh: '地表灰星冒险者公会正门广场',
      requiresSafeRoomOrOutOfCombat: true
    },
    lore: '封存着狮鹫风羽与空间道标的羊皮护符；在迷宫深层安全屋或非战斗状态下捏碎，即可化作白光瞬间传送回地表公会大门。'
  }),
  mandrake_soundproof_earmuffs: Object.freeze({
    id: 'mandrake_soundproof_earmuffs',
    name: '《炼金隔音绒耳罩》',
    slot: 'relic',
    category: 'relic',
    isekaiGroup: 'spatial_and_exploration',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 190,
    acBonus: 1,
    resistances: ['Thunder'],
    autoPassMandrakeHarvest: true,
    autoPassSonicScreamSave: true,
    lore: '厚实雪兔绒内嵌静音软木炼金层，佩戴后采集尖叫曼德拉草或遭遇报丧女妖尖啸冲击时豁免检定必定自动通过。'
  }),
  appraisal_monocle_lens: Object.freeze({
    id: 'appraisal_monocle_lens',
    name: '《真眼鉴定单片镜》',
    slot: 'relic',
    category: 'relic',
    isekaiGroup: 'spatial_and_exploration',
    rarity: 'rare',
    icon: VECTOR_ICONS.MONOCLE,
    baseValue: 390,
    appraisalSkillBonus: 4,
    passiveTrapPerceptionBonus: 2,
    spellAttackBonus: 1,
    lore: '金丝镜框镶嵌星陨透魔水晶的单片眼镜，可洞穿蒙尘遗物表层伪装，在野外与迷宫施展自主【真眼鉴定】时技能检定恒定 +4。'
  }),
  cockatrice_mirror_buckler: Object.freeze({
    id: 'cockatrice_mirror_buckler',
    name: '《银镜反射圆盾》',
    slot: 'offHand',
    category: 'offHand',
    isekaiGroup: 'spatial_and_exploration',
    rarity: 'rare',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 440,
    acBonus: 2,
    immuneToPetrificationGaze: true,
    reflectsPetrificationGaze: true,
    lore: '以水银抛光精银锻造的镜面小圆盾，不仅完全免疫鸡蛇兽与蛇发妖的石化凝视，更能将灰白石化射线原路折射回施术魔物身上。'
  }),
  slime_solvent_oil: Object.freeze({
    id: 'slime_solvent_oil',
    name: '《史莱姆强效融甲润滑油》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'spatial_and_exploration',
    rarity: 'common',
    icon: VECTOR_ICONS.POTION,
    baseValue: 55,
    stackable: true,
    consumableEffect: {
      type: 'slime_solvent_splash',
      armorAcPenalty: 2,
      damageDice: '1d8',
      damageType: 'Acid',
      unlocksRustedMechanisms: true
    },
    lore: '提纯自酸液史莱姆消化核的特制溶剂，投掷可蚀穿活动铠甲护甲（AC -2），涂抹于迷宫锈死齿轮石门亦可顺滑解锁。'
  }),
  holy_purification_salt: Object.freeze({
    id: 'holy_purification_salt',
    name: '《圣堂净邪退魔岩盐》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'spatial_and_exploration',
    rarity: 'common',
    icon: VECTOR_ICONS.POTION,
    baseValue: 45,
    stackable: true,
    consumableEffect: {
      type: 'purify_salt_ward',
      undeadRadiantDice: '2d6',
      cleansesCurseAndMiasma: true,
      gourmetSeasoningBonusPct: 12
    },
    lore: '经晨曦圣堂祝圣的高山雪白岩盐，撒向幽灵与不死族可激起净白灼焰，亦是迷宫野炊烤制魔物肉排不可或缺的去腥调味绝品。'
  }),
  portable_camp_iron_pot_kit: Object.freeze({
    id: 'portable_camp_iron_pot_kit',
    name: '《便携迷宫铸铁锅炊具组》',
    slot: 'relic',
    category: 'relic',
    isekaiGroup: 'spatial_and_exploration',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.PACK,
    baseValue: 220,
    enablesDungeonSafeRoomCooking: true,
    mealBuffPotencyBonusPct: 15,
    shortRestHealBonus: 4,
    lore: '久经烟熏养锅的黑亮铸铁深锅、折叠三脚架与调味木盒套装；无论身处迷宫第几层安全屋，都能把刚猎获的魔物烹成热气腾腾的盛宴。'
  }),
  mana_condenser_flask: Object.freeze({
    id: 'mana_condenser_flask',
    name: '《魔力凝缩以太露滴瓶》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'spatial_and_exploration',
    rarity: 'rare',
    icon: VECTOR_ICONS.POTION,
    baseValue: 215,
    stackable: true,
    consumableEffect: {
      type: 'restore_spell_slot',
      maxSlotLevel: 2,
      tempSpellAttackBonus: 1
    },
    lore: '以迷宫灵脉朝露与微光碎魔晶蒸馏而成的湛蓝魔力药剂，饮下后立时充盈干涸魔网，恢复 1 个二环以内已消耗的法术位。'
  }),
  mimic_detection_tuning_fork: Object.freeze({
    id: 'mimic_detection_tuning_fork',
    name: '《识破宝箱怪共鸣音叉》',
    slot: 'relic',
    category: 'relic',
    isekaiGroup: 'spatial_and_exploration',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.D20,
    baseValue: 245,
    initiativeBonus: 1,
    autoDetectMimicDisguise: true,
    passiveTrapPerceptionBonus: 3,
    lore: '青纹银锻打的高频探宝音叉，轻敲宝箱锁扣时若箱内藏有拟态宝箱怪，音叉便会发出刺耳颤音警示全队免遭吞噬突袭。'
  })
});

export const ISEKAI_UNAPPRAISED_RELICS_CATALOG = Object.freeze({
  unappraised_relic_mossy_pocketwatch: Object.freeze({
    id: 'unappraised_relic_mossy_pocketwatch',
    name: '《覆盖泥苔的异界怀表（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'labyrinth_treasure',
    dropOriginZh: '迷宫第一层沉没钟表屋书桌抽屉',
    rarity: 'rare',
    icon: VECTOR_ICONS.D20,
    baseValue: 95,
    stackable: true,
    appraisalDifficultyDC: 14,
    guildCrystalFeeGold: 65,
    revealedRelicId: 'relic_isekai_traveler_star_pocketwatch',
    appraisalPool: ['relic_isekai_traveler_star_pocketwatch'],
    surfaceHintZh: '表壳缝隙间隐约透出精密擒纵齿轮声，内盖刻着四国罕见的古星门数字与铭文。',
    lore: '自迷宫沉没民居橡木书桌寻获的黄铜怀表，玻璃表蒙覆满青苔，却在无魔力驱动下依旧微弱走动。'
  }),
  unappraised_relic_kana_blackiron_ring: Object.freeze({
    id: 'unappraised_relic_kana_blackiron_ring',
    name: '《刻有异界假名与卢恩纹的黑铁指环（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'labyrinth_treasure',
    dropOriginZh: '迷宫暗黑礼拜堂宝箱怪胃囊',
    rarity: 'rare',
    icon: VECTOR_ICONS.ELDRITCH,
    baseValue: 110,
    stackable: true,
    appraisalDifficultyDC: 15,
    guildCrystalFeeGold: 75,
    revealedRelicId: 'relic_demon_general_seventh_hellfire_ring',
    appraisalPool: ['relic_demon_general_seventh_hellfire_ring'],
    surfaceHintZh: '指环内圈蚀刻着奇异的折线表音符号与逆五芒卢恩暗纹，握紧时掌心微烫。',
    lore: '表面暗淡如凡铁的神秘指环，内壁铭刻着唯有异界转生者或高阶真眼方能解读的双重咒文。'
  }),
  unappraised_relic_rusted_broken_holy_blade: Object.freeze({
    id: 'unappraised_relic_rusted_broken_holy_blade',
    name: '《锈蚀断刃圣剑胚（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'ancient_ruin',
    dropOriginZh: '地下沉没王城近卫武器库石台',
    rarity: 'rare',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 150,
    stackable: true,
    appraisalDifficultyDC: 17,
    guildCrystalFeeGold: 110,
    revealedRelicId: 'relic_sealed_hero_holy_sword_dawn_fragment',
    appraisalPool: ['relic_sealed_hero_holy_sword_dawn_fragment'],
    surfaceHintZh: '厚重红锈之下隐约可见神代光辉金线，靠近亡灵魔石时会发出清越嗡鸣。',
    lore: '看似被岁月腐蚀殆尽的断折直剑残胚，寻常铁匠只道是废铁，唯具真眼者能窥见剑心封存的破晓圣光。'
  }),
  unappraised_relic_mad_mage_armillary: Object.freeze({
    id: 'unappraised_relic_mad_mage_armillary',
    name: '《狂乱魔导士的停摆星象仪（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'labyrinth_treasure',
    dropOriginZh: '迷宫深层魔导书库青纹银宝箱',
    rarity: 'rare',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 140,
    stackable: true,
    appraisalDifficultyDC: 16,
    guildCrystalFeeGold: 95,
    revealedRelicId: 'relic_mad_archmage_dungeon_core_orrery',
    appraisalPool: ['relic_mad_archmage_dungeon_core_orrery'],
    surfaceHintZh: '三层咬合铜环卡着干涸封蜡，轴心镶有一粒仍在折射迷宫灵脉的紫晶。',
    lore: '在地下迷宫书斋残骸中拾得的多环金属仪具，似乎与整座地下城的空间折叠法则息息相关。'
  }),
  unappraised_relic_tarnished_golden_spoon: Object.freeze({
    id: 'unappraised_relic_tarnished_golden_spoon',
    name: '《沾满灰垢的纯金汤匙（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'labyrinth_treasure',
    dropOriginZh: '沉没旧街面包房砖炉暗格',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.PACK,
    baseValue: 75,
    stackable: true,
    appraisalDifficultyDC: 12,
    guildCrystalFeeGold: 45,
    revealedRelicId: 'relic_golden_kingdom_everfull_spoon',
    appraisalPool: ['relic_golden_kingdom_everfull_spoon'],
    surfaceHintZh: '柄端浮雕着麦穗与丰饶羊角徽记，浸入清水时竟泛起奶油浓汤的香气。',
    lore: '从迷宫沉没民居厨房灶台灰烬里扒出的旧餐勺，沉甸甸的分量绝非寻常铜锡器皿。'
  }),
  unappraised_relic_cracked_crimson_eyepatch: Object.freeze({
    id: 'unappraised_relic_cracked_crimson_eyepatch',
    name: '《裂纹绯红独眼罩（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'ancient_ruin',
    dropOriginZh: '古战场焦土石龛遗物匣',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 85,
    stackable: true,
    appraisalDifficultyDC: 13,
    guildCrystalFeeGold: 55,
    revealedRelicId: 'relic_crimson_demon_explosion_eyepatch',
    appraisalPool: ['relic_crimson_demon_explosion_eyepatch'],
    surfaceHintZh: '绯红天鹅绒背面用金线绣着极其夸张的爆裂咏唱诗句，魔力波动却货真价实。',
    lore: '造型颇具异界轻小说中二风范的金色十字绯红眼罩，封存着纯粹而狂暴的火系塑能增幅回路。'
  }),
  unappraised_relic_petrified_feather_cloak: Object.freeze({
    id: 'unappraised_relic_petrified_feather_cloak',
    name: '《石化的灰白羽织披肩（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'creature_den',
    dropOriginZh: '鸡蛇兽岩窟巢穴石像群旁',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.CLOAK,
    baseValue: 90,
    stackable: true,
    appraisalDifficultyDC: 13,
    guildCrystalFeeGold: 55,
    revealedRelicId: 'relic_sylph_windwalker_feather_mantle',
    appraisalPool: ['relic_sylph_windwalker_feather_mantle'],
    surfaceHintZh: '外层石壳薄如蛋衣，微风拂过裂隙时内部传来清灵的风元素絮语。',
    lore: '在鸡蛇兽巢穴拾得的半石化织物，若经真眼找准魔力节点剥去灰壳，或能重现精灵织造的风之羽衣。'
  }),
  unappraised_relic_muddy_porcelain_teacup: Object.freeze({
    id: 'unappraised_relic_muddy_porcelain_teacup',
    name: '《泥封裂釉白瓷茶盏（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'ancient_ruin',
    dropOriginZh: '沉钟地宫修女祈祷室木柜',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.HEAL,
    baseValue: 68,
    stackable: true,
    appraisalDifficultyDC: 11,
    guildCrystalFeeGold: 40,
    revealedRelicId: 'relic_saintess_morning_dew_chalice',
    appraisalPool: ['relic_saintess_morning_dew_chalice'],
    surfaceHintZh: '泥垢掩盖的杯底烧制着银白百合圣印，杯壁触之温润生辉。',
    lore: '完好保存在坍塌修女院橱柜中的薄胎白瓷盏，似乎曾受异界召唤圣女常年祈祷祝圣。'
  }),
  unappraised_relic_charred_cookbook_manuscript: Object.freeze({
    id: 'unappraised_relic_charred_cookbook_manuscript',
    name: '《焦边油渍羊皮手稿（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'labyrinth_treasure',
    dropOriginZh: '迷宫第三层废弃矮人野炊营地',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 82,
    stackable: true,
    appraisalDifficultyDC: 12,
    guildCrystalFeeGold: 48,
    revealedRelicId: 'relic_senshi_labyrinth_gourmet_codex',
    appraisalPool: ['relic_senshi_labyrinth_gourmet_codex'],
    surfaceHintZh: '书页夹着风干香草碎末，密密麻麻画着魔物解剖部位与铁锅炖煮火候图。',
    lore: '沾着烤肉油脂与香料气息的厚羊皮笔记，封皮被火苗燎去半角，字迹却工整笃实。'
  }),
  unappraised_relic_verdigris_compass_box: Object.freeze({
    id: 'unappraised_relic_verdigris_compass_box',
    name: '《铜绿锈死的罗盘方匣（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'labyrinth_treasure',
    dropOriginZh: '迷宫断层竖井骸骨背包',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.D20,
    baseValue: 92,
    stackable: true,
    appraisalDifficultyDC: 13,
    guildCrystalFeeGold: 52,
    revealedRelicId: 'relic_abyss_seeker_relic_compass',
    appraisalPool: ['relic_abyss_seeker_relic_compass'],
    surfaceHintZh: '盒内磁针并不指向北方，而是始终朝向地下深处魔力最浓郁的秘宝方位偏转。',
    lore: '前辈探窟家遗留在断崖岩缝中的八角黄铜方匣，铰链虽被铜绿锈死，内部磁轴依旧灵动。'
  }),
  unappraised_relic_silent_silver_bell: Object.freeze({
    id: 'unappraised_relic_silent_silver_bell',
    name: '《失声的铅封小银铃（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'ancient_ruin',
    dropOriginZh: '千年精灵古冢花田石碑前',
    rarity: 'rare',
    icon: VECTOR_ICONS.ELDRITCH,
    baseValue: 135,
    stackable: true,
    appraisalDifficultyDC: 15,
    guildCrystalFeeGold: 85,
    revealedRelicId: 'relic_elf_archmage_grimoire_bell',
    appraisalPool: ['relic_elf_archmage_grimoire_bell'],
    surfaceHintZh: '铅封锁住了银舌，铃壁内侧镌刻着跨越千年的精灵语安魂诗篇。',
    lore: '一串被蜂蜡与铅封堵住铃舌的古雅银铃，隐约散发着令躁动亡魂瞬间平息的澄澈魔力。'
  }),
  unappraised_relic_iron_collar_shackle: Object.freeze({
    id: 'unappraised_relic_iron_collar_shackle',
    name: '《断裂的古神代封魔项圈（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'ancient_ruin',
    dropOriginZh: '北境巨神荒原古祭坛石棺',
    rarity: 'rare',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 145,
    stackable: true,
    appraisalDifficultyDC: 16,
    guildCrystalFeeGold: 95,
    revealedRelicId: 'relic_fenrir_familiar_oath_collar',
    appraisalPool: ['relic_fenrir_familiar_oath_collar'],
    surfaceHintZh: '看似粗糙铁环，实则为青纹银与山铜交融的神代眷属誓约具，残留苍狼灵威。',
    lore: '布满爪痕的古老金属颈环，唯有以真眼解开表层封印咒，方能唤醒其中缔结神兽眷属的誓约伟力。'
  }),
  unappraised_relic_blackened_buckler_plate: Object.freeze({
    id: 'unappraised_relic_blackened_buckler_plate',
    name: '《焦黑凹陷的圆盾残片（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'labyrinth_treasure',
    dropOriginZh: '迷宫炎龙巢穴焦岩宝堆',
    rarity: 'rare',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 148,
    stackable: true,
    appraisalDifficultyDC: 16,
    guildCrystalFeeGold: 98,
    revealedRelicId: 'relic_shield_hero_wrath_aegis_buckler',
    appraisalPool: ['relic_shield_hero_wrath_aegis_buckler'],
    surfaceHintZh: '焦黑龙息烟垢下嵌着一颗翠绿灵核，受击时会自动展开六角蜂巢守护障壁。',
    lore: '在迷宫深层龙巢角落寻获的小圆盾，历经龙炎正面灼烧竟未熔毁分毫。'
  }),
  unappraised_relic_crystal_music_box: Object.freeze({
    id: 'unappraised_relic_crystal_music_box',
    name: '《卡死的八音盒机芯（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    isekaiGroup: 'unappraised_relic',
    supplyChainOrigin: 'labyrinth_treasure',
    dropOriginZh: '地下沉没礼拜堂彩窗阁楼',
    rarity: 'rare',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 138,
    stackable: true,
    appraisalDifficultyDC: 15,
    guildCrystalFeeGold: 88,
    revealedRelicId: 'relic_isekai_hometown_lullaby_musicbox',
    appraisalPool: ['relic_isekai_hometown_lullaby_musicbox'],
    surfaceHintZh: '音梳齿列采用长湾海岸罕见的十二平均律音阶，发条柄刻着落花纹样。',
    lore: '覆满灰尘的水晶玻璃八音盒机芯，只需鉴定师清理卡齿上的蜡垢即可重奏异界故乡的夜曲。'
  })
});

export const ISEKAI_DUNGEON_PEDDLER_SCROLLS_CATALOG = Object.freeze({
  scroll_isekai_spatial_expansion_stitch: Object.freeze({
    id: 'scroll_isekai_spatial_expansion_stitch',
    name: '《地下游商秘传·次元缝纫扩容图谱》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'dungeon_peddler_scroll',
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'rare',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 320,
    stackable: true,
    consumableEffect: {
      type: 'permanent_spatial_carry_upgrade',
      carryCapacityBonusKg: 25
    },
    lore: '迷宫地下游商「夜枭」独家兜售的空间扩容缝纫阵图，研读施展后可永久加固队伍行囊，额外提升 +25kg 负重上限。'
  }),
  scroll_isekai_familiar_slime_pact: Object.freeze({
    id: 'scroll_isekai_familiar_slime_pact',
    name: '《从魔契约卷轴·翠露史莱姆清道夫》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'dungeon_peddler_scroll',
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 195,
    stackable: true,
    consumableEffect: {
      type: 'summon_familiar_slime_helper',
      carryCapacityBonusKg: 15,
      grantsAcidResistance: true
    },
    lore: '异界驯魔师风靡的入门从魔契卷，签订后召唤一只温顺的荷叶帽小史莱姆随队搬运杂物（+15kg 负重）并吸收地面酸液。'
  }),
  scroll_isekai_safe_zone_ward_chalk: Object.freeze({
    id: 'scroll_isekai_safe_zone_ward_chalk',
    name: '《迷宫安全屋结界白垩粉契卷》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'dungeon_peddler_scroll',
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 160,
    stackable: true,
    consumableEffect: {
      type: 'erect_dungeon_safe_camp_barrier',
      preventsAmbushOnRest: true,
      restHealBonus: 10
    },
    lore: '混合龙骨粉与圣银碎屑压制的结界契卷，在迷宫空室门框画下闭合符印即可隔绝魔物嗅觉，安心架锅野炊与短休。'
  }),
  scroll_isekai_cockatrice_sashimi_recipe: Object.freeze({
    id: 'scroll_isekai_cockatrice_sashimi_recipe',
    name: '《异界奇食谱·去毒鸡蛇兽刺身与魔眼清汤》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'dungeon_peddler_scroll',
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'rare',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 240,
    stackable: true,
    consumableEffect: {
      type: 'unlock_isekai_recipe_and_buff',
      recipeId: 'recipe_cockatrice_sashimi_clear_soup',
      tempHpGranted: 14,
      grantsPetrifyImmunity: true
    },
    lore: '地下美食猎人手抄的禁忌食谱，详述如何挑除鸡蛇兽石化腺体切出弹牙白肉刺身，食用后全队获得 +14 临时生命并免疫石化。'
  }),
  scroll_isekai_dragon_steak_flambe_recipe: Object.freeze({
    id: 'scroll_isekai_dragon_steak_flambe_recipe',
    name: '《异界奇食谱·迷宫炎龙厚切白兰地烈焰炙烤》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'dungeon_peddler_scroll',
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'legendary',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 480,
    stackable: true,
    consumableEffect: {
      type: 'unlock_isekai_recipe_and_buff',
      recipeId: 'recipe_flame_dragon_thick_steak_flambe',
      tempHpGranted: 26,
      grantsFireResistance: true
    },
    lore: '唯有突破迷宫深层者方有缘品尝的梦幻食谱，借炎龙自身余温炙烤霜降龙排，赐予全队 +26 临时生命与火焰抗性。'
  }),
  scroll_isekai_weapon_core_inlay_manual: Object.freeze({
    id: 'scroll_isekai_weapon_core_inlay_manual',
    name: '《百兵魔核镶嵌秘传锻卷》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'dungeon_peddler_scroll',
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'rare',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 350,
    stackable: true,
    consumableEffect: {
      type: 'inlay_monster_core_to_mainhand',
      attackBonus: 1,
      damageBonus: 2
    },
    lore: '记载异界冒险者将 F~SSS 阶魔石嵌入剑锷魔导槽的工匠秘卷，无需返城开炉即可在营地为随身主武器激活魔核共鸣。'
  }),
  scroll_isekai_true_sight_appraisal_tome: Object.freeze({
    id: 'scroll_isekai_true_sight_appraisal_tome',
    name: '《真眼鉴定术·高阶秘传奥义书》',
    slot: 'consumable',
    category: 'consumable',
    isekaiGroup: 'dungeon_peddler_scroll',
    supplyChainOrigin: 'ancient_ruin',
    rarity: 'rare',
    icon: VECTOR_ICONS.MONOCLE,
    baseValue: 410,
    stackable: true,
    consumableEffect: {
      type: 'permanent_appraisal_skill_tome',
      appraisalBonusGain: 3
    },
    lore: '异界贤者撰写的魔眼修习秘典，研读后永久开启灵视回路，使角色自主【真眼鉴定】检定永久 +3。'
  }),
  scroll_isekai_black_market_vip_writ: Object.freeze({
    id: 'scroll_isekai_black_market_vip_writ',
    name: '《迷宫地下黑市游商·夜枭通行金契》',
    slot: 'relic',
    category: 'relic',
    isekaiGroup: 'dungeon_peddler_scroll',
    supplyChainOrigin: 'caravan_specialty',
    rarity: 'rare',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 360,
    initiativeBonus: 1,
    appraisalSkillBonus: 1,
    undergroundPeddlerDiscountPct: 15,
    lore: '压印夜枭双瞳暗金火漆的地下游商贵宾契卷，持有者在迷宫奇货行商处享八五折优待，且侦测密室暗门眼光更敏锐。'
  })
});

// Exact 42 Flagship V18 Isekai Items, Monster Cores, Spatial Curios, Unappraised Relics & Scrolls (8 + 12 + 14 + 8 = 42)
export const ISEKAI_ITEMS_AND_RELICS_CATALOG = Object.freeze({
  ...ISEKAI_MONSTER_CORES_CATALOG,
  ...ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG,
  ...ISEKAI_UNAPPRAISED_RELICS_CATALOG,
  ...ISEKAI_DUNGEON_PEDDLER_SCROLLS_CATALOG
});

// 14 Revealed High-Value Light-Novel Legendary & Rare Relics unlocked via True-Eye / Guild Crystal Appraisal
export const ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG = Object.freeze({
  relic_isekai_traveler_star_pocketwatch: Object.freeze({
    id: 'relic_isekai_traveler_star_pocketwatch',
    name: '《异界穿越者的机械星辰怀表》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.D20,
    baseValue: 780,
    initiativeBonus: 3,
    moveSpeedBonus: 0.75,
    acBonus: 1,
    hiddenOriginNoteZh: '表盖夹层藏有一张褪色的异界电车月票，背面写着“一定要吃着热腾腾的炖菜活下去”。',
    lore: '拂去泥苔后显露真容的双盖精密机械怀表，表盘镶嵌星辰夜光石，内盖镌刻异界罗马数字；滴答走动间能令佩戴者提前半拍看穿敌军杀招轨迹。'
  }),
  relic_demon_general_seventh_hellfire_ring: Object.freeze({
    id: 'relic_demon_general_seventh_hellfire_ring',
    name: '《魔王军第七干部冥火戒》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 820,
    spellDcBonus: 2,
    spellAttackBonus: 2,
    resistances: ['Fire', 'Necrotic'],
    hiddenOriginNoteZh: '指环内圈的异界假名实为第七干部自嘲的签名：“明明只想在边境种田养老却被迫守迷宫”。',
    lore: '旧纪元异界魔王军第七军团长统御魔焰精锐的黑曜指环，紫黑戒面封存着不灭冥火，大幅增幅佩戴者的咒法穿透力并免疫烈焰余威。'
  }),
  relic_sealed_hero_holy_sword_dawn_fragment: Object.freeze({
    id: 'relic_sealed_hero_holy_sword_dawn_fragment',
    name: '《封印勇者圣剑·晓光残章》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 960,
    damageDice: '1d10',
    damageAbility: 'STR',
    damageType: 'Slashing',
    range: 1.9,
    isHeavy: false,
    attackBonus: 3,
    damageBonus: 3,
    onHitElemental: { dice: '1d8', damageType: 'Radiant' },
    hiddenOriginNoteZh: '剑锷卢恩真名为「阿斯特莱亚之晓光」，每当守护同伴撤退时剑身圣焰便明亮一分。',
    lore: '经真眼唤醒神代铭文后铁锈尽褪的白金圣剑残章，虽断去三寸剑尖，却凝聚着前代异界勇者斩破长夜的凛然圣辉。'
  }),
  relic_mad_archmage_dungeon_core_orrery: Object.freeze({
    id: 'relic_mad_archmage_dungeon_core_orrery',
    name: '《狂乱魔导士的迷宫中枢星象仪》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 850,
    spellDcBonus: 2,
    spellAttackBonus: 1,
    appraisalSkillBonus: 3,
    grantedSpellId: 'misty_step',
    hiddenOriginNoteZh: '星象仪底部刻着宫廷魔导士希斯特尔的批注：“愿黄金乡的餐桌永远丰盛”。',
    lore: '统御地下百层迷宫空间脉络的青纹银星象副仪，三环重新运转后可借迷宫灵脉随时施展《迷踪步》，并赋予看穿迷宫机关的灵视真眼。'
  }),
  relic_golden_kingdom_everfull_spoon: Object.freeze({
    id: 'relic_golden_kingdom_everfull_spoon',
    name: '《黄金乡免饥饿丰饶餐勺》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'rare',
    icon: VECTOR_ICONS.PACK,
    baseValue: 460,
    acBonus: 1,
    dailyFreeRationAura: true,
    mealBuffPotencyBonusPct: 20,
    hiddenOriginNoteZh: '汤匙背面的黄金乡王室家训：“唯有吃饱喝足的冒险者才不会在深渊里绝望”。',
    lore: '古黄金乡鼎盛时期由宫廷炼金师铸造的纯金汤匙，舀取寻常溪水煮沸亦能化作奶香浓郁的麦粥，令队伍野炊增益效果提升 20%。'
  }),
  relic_crimson_demon_explosion_eyepatch: Object.freeze({
    id: 'relic_crimson_demon_explosion_eyepatch',
    name: '《红魔族爆裂咏唱眼罩》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'rare',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 510,
    spellAttackBonus: 2,
    spellDcBonus: 1,
    damageBonus: 2,
    hiddenOriginNoteZh: '标签小字写着：“纯粹为了帅气而佩戴，但确实刻了三层极效塑能增幅阵！”',
    lore: '异界红魔之里天才爆裂法师钟爱的绯红金十字眼罩，能在咏唱塑能咒文时强行收束魔力焦点，令火球与雷霆的轰击威力倍增。'
  }),
  relic_sylph_windwalker_feather_mantle: Object.freeze({
    id: 'relic_sylph_windwalker_feather_mantle',
    name: '《风精灵希尔芙轻羽斗篷》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'rare',
    icon: VECTOR_ICONS.CLOAK,
    baseValue: 520,
    acBonus: 1,
    moveSpeedBonus: 1.25,
    initiativeBonus: 2,
    hiddenOriginNoteZh: '剥离石化壳的瞬间，一缕翠绿旋风绕肩三匝，仿佛在向解救它的旅人致谢。',
    lore: '褪去石化灰衣后重绽翠银光泽的风精灵羽织，轻盈得如同山谷晨风，披挂者疾行跳跃皆有微风托举。'
  }),
  relic_saintess_morning_dew_chalice: Object.freeze({
    id: 'relic_saintess_morning_dew_chalice',
    name: '《圣女朝露净毒白瓷盏》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'rare',
    icon: VECTOR_ICONS.HEAL,
    baseValue: 430,
    acBonus: 1,
    resistances: ['Poison'],
    shortRestHealBonus: 8,
    hiddenOriginNoteZh: '瓷盏内壁映出异界圣女温柔的祈愿：“愿远征地下城的旅人不再受瘴毒折磨”。',
    lore: '异界召唤圣女每日晨祷盛接朝露的圣洁白瓷盏，随身携行即可令瘴气与剧毒无法近身，短休饮水更可大幅抚平伤痛。'
  }),
  relic_senshi_labyrinth_gourmet_codex: Object.freeze({
    id: 'relic_senshi_labyrinth_gourmet_codex',
    name: '《迷宫矮人食客的魔物料理手札》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'rare',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 490,
    appraisalSkillBonus: 2,
    mealBuffPotencyBonusPct: 25,
    carryCapacityBonusKg: 20,
    hiddenOriginNoteZh: '扉页粗犷的矮人胡须涂鸦旁写着：“营养均衡、按时吃饭、好好睡觉，这就是迷宫生存的全部奥义！”',
    lore: '一位常年独居迷宫深层的大胡子矮人美食家亲笔绘录的魔物食谱全集，详列上百种魔物的可食部位、去毒刀工与营养搭配。'
  }),
  relic_abyss_seeker_relic_compass: Object.freeze({
    id: 'relic_abyss_seeker_relic_compass',
    name: '《深渊探窟家的指北遗物罗盘》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'rare',
    icon: VECTOR_ICONS.D20,
    baseValue: 495,
    initiativeBonus: 2,
    appraisalSkillBonus: 2,
    passiveTrapPerceptionBonus: 4,
    hiddenOriginNoteZh: '罗盘底盖刻着白笛级探窟家的誓言：“向着未知的最深层，愿憧憬永不止步”。',
    lore: '清洗千年铜绿后重焕琉璃光彩的探窟罗盘，悬浮晶针能敏锐感应迷宫暗门、未鉴定秘宝与致命陷阱的魔力涡流。'
  }),
  relic_elf_archmage_grimoire_bell: Object.freeze({
    id: 'relic_elf_archmage_grimoire_bell',
    name: '《千年精灵葬送使的安魂银铃》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.ELDRITCH,
    baseValue: 790,
    spellDcBonus: 2,
    spellAttackBonus: 1,
    resistances: ['Necrotic'],
    hiddenOriginNoteZh: '银铃旁附着一张收集民间无用魔法的便签：“把酸葡萄变甜的魔法，他在路上一定喜欢”。',
    lore: '曾随一位活过千年的白发精灵大魔法使踏遍大陆的净魂银铃，轻摇时清音如苍月流泻，令死灵邪祟闻声溃散。'
  }),
  relic_fenrir_familiar_oath_collar: Object.freeze({
    id: 'relic_fenrir_familiar_oath_collar',
    name: '《神狼芬里尔的从魔誓约颈环》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 860,
    attackBonus: 2,
    damageBonus: 2,
    carryCapacityBonusKg: 45,
    carryWeightBonusKg: 45,
    moveSpeedBonus: 0.5,
    hiddenOriginNoteZh: '神狼残魂在鉴定光芒中轻嗅了一下你的行囊：“只要每天管三顿烤红龙肉排，本大爷就勉为其难罩着你们”。',
    lore: '解开古神代封印后绽放银蓝星辉的从魔誓约环，蕴含传说贪吃神狼芬里尔的加护，同时提升全队猛攻锋芒与 +45kg 负重气力。'
  }),
  relic_shield_hero_wrath_aegis_buckler: Object.freeze({
    id: 'relic_shield_hero_wrath_aegis_buckler',
    name: '《盾之勇者·不屈反击圆盾》',
    slot: 'offHand',
    category: 'offHand',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 890,
    acBonus: 3,
    attackBonus: 1,
    resistances: ['Fire', 'Acid'],
    hiddenOriginNoteZh: '盾心翠玉吸收过无数魔石与药草，铭刻着誓死护住身后同伴的不灭壁垒术式。',
    lore: '剥落焦黑龙息外壳后显露青纹银盾面与翠玉核心的异界四圣勇者遗盾，具备随魔核共鸣成长的绝对守护力。'
  }),
  relic_isekai_hometown_lullaby_musicbox: Object.freeze({
    id: 'relic_isekai_hometown_lullaby_musicbox',
    name: '《异界故乡八音盒·星空夜曲》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 810,
    acBonus: 1,
    spellAttackBonus: 2,
    spellDcBonus: 1,
    initiativeBonus: 2,
    hiddenOriginNoteZh: '机芯底座用细小钢针刻着“Made in Tokyo”字样，在异界篝火旁听来令人眼眶微热。',
    lore: '修复发条后流淌出澄澈十二平均律星空夜曲的水晶八音盒，跨越次元的温柔乡愁能涤荡迷宫狂气，大幅凝聚施法专注与先攻灵觉。'
  })
});

// ============================================================================
// V19 R2-08: 18 Grounded Cold Weapons & Offhands + 30 Practical Daily, Maritime,
// Medical, Camping, Pet-Taming & Shopkeeping Supplies (Anti-Inflation Calibrated)
// ============================================================================

export const V19_EQUIPMENT_STAT_CAPS = Object.freeze({
  maxEffectiveBaseAC: 24,
  maxEquipmentAttackBonus: 5,
  maxEquipmentDamageBonus: 6,
  maxWeaponAttackBonus: 5,
  maxWeaponDamageBonus: 8,
  maxSpellDcBonus: 3,
  maxSpellAttackBonus: 4,
  maxMoveSpeedBonus: 4.5
});

export const V19_PRACTICAL_WEAPONS_18_CATALOG = Object.freeze({
  duelist_rapier: Object.freeze({
    id: 'duelist_rapier',
    name: '《护手细刺剑》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'rapiers',
    visualSculptId: 'duelist_rapier',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 32,
    priceGold: 32,
    damageDice: '1d8',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 1.8,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 0,
    usageDescZh: '镂空钢碗护指灵巧细刺剑，专精护甲缝隙突刺。',
    lore: '镂空钢碗护指灵巧细刺剑，专精护甲缝隙突刺。'
  }),
  boarding_cutlass: Object.freeze({
    id: 'boarding_cutlass',
    name: '《水手新月弯刀》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'longswords',
    visualSculptId: 'boarding_cutlass',
    rarity: 'common',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 26,
    priceGold: 26,
    damageDice: '1d6',
    damageAbility: 'DEX',
    damageType: 'Slashing',
    range: 1.6,
    isHeavy: false,
    attackBonus: 0,
    damageBonus: 1,
    usageDescZh: '黄铜半篮护手短弯刀，适合甲板接舷肉搏与斩断索网。',
    lore: '黄铜半篮护手短弯刀，适合甲板接舷肉搏与斩断索网。'
  }),
  steel_halberd: Object.freeze({
    id: 'steel_halberd',
    name: '《重装长柄战戟》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'polearms',
    visualSculptId: 'steel_halberd',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 48,
    priceGold: 48,
    damageDice: '1d10',
    damageAbility: 'STR',
    damageType: 'Slashing',
    range: 3.0,
    isHeavy: true,
    attackBonus: 1,
    damageBonus: 1,
    usageDescZh: '斧刃枪尖与背钩兼具的步兵双手长戟，适合三米外封锁阵线。',
    lore: '斧刃枪尖与背钩兼具的步兵双手长戟，适合三米外封锁阵线。'
  }),
  spiked_flail: Object.freeze({
    id: 'spiked_flail',
    name: '《铁刺链枷》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'warhammers_maces',
    visualSculptId: 'spiked_flail',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 36,
    priceGold: 36,
    damageDice: '1d8',
    damageAbility: 'STR',
    damageType: 'Bludgeoning',
    range: 1.8,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 1,
    usageDescZh: '三环铁链连接棱刺重球的单手钝器，摆击可绕过敌方盾缘。',
    lore: '三环铁链连接棱刺重球的单手钝器，摆击可绕过敌方盾缘。'
  }),
  woodsman_broadaxe: Object.freeze({
    id: 'woodsman_broadaxe',
    name: '《双刃伐木战斧》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'battleaxes_greataxes',
    visualSculptId: 'woodsman_broadaxe',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 34,
    priceGold: 34,
    damageDice: '1d10',
    damageAbility: 'STR',
    damageType: 'Slashing',
    range: 2.0,
    isHeavy: true,
    attackBonus: 0,
    damageBonus: 1,
    usageDescZh: '对称双面宽弧双手重斧，兼具破栅拆障与正面重劈威力。',
    lore: '对称双面宽弧双手重斧，兼具破栅拆障与正面重劈威力。'
  }),
  bec_de_corbin: Object.freeze({
    id: 'bec_de_corbin',
    name: '《破甲鹤嘴锤》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'polearms',
    visualSculptId: 'bec_de_corbin',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 52,
    priceGold: 52,
    damageDice: '1d10',
    damageAbility: 'STR',
    damageType: 'Piercing',
    range: 2.8,
    isHeavy: true,
    attackBonus: 1,
    damageBonus: 1,
    usageDescZh: '淬火下弯钢喙配四齿锤头的双手长锤，专为凿穿重装板甲而设。',
    lore: '淬火下弯钢喙配四齿锤头的双手长锤，专为凿穿重装板甲而设。'
  }),
  boar_hunting_spear: Object.freeze({
    id: 'boar_hunting_spear',
    name: '《猎人分叉野猪矛》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'polearms',
    visualSculptId: 'boar_hunting_spear',
    rarity: 'common',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 24,
    priceGold: 24,
    damageDice: '1d8',
    damageAbility: 'STR',
    damageType: 'Piercing',
    range: 2.6,
    isHeavy: false,
    attackBonus: 0,
    damageBonus: 1,
    usageDescZh: '矛头根部设止冲横翼的猎兽长矛，架矛可抵御凶兽扑击。',
    lore: '矛头根部设止冲横翼的猎兽长矛，架矛可抵御凶兽扑击。'
  }),
  throwing_hatchet: Object.freeze({
    id: 'throwing_hatchet',
    name: '《短柄投掷手斧》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'battleaxes_greataxes',
    visualSculptId: 'throwing_hatchet',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 14,
    priceGold: 14,
    damageDice: '1d6',
    damageAbility: 'STR',
    damageType: 'Slashing',
    range: 6.0,
    isHeavy: false,
    attackBonus: 0,
    damageBonus: 0,
    usageDescZh: '重心前移的白蜡短柄轻便手斧，既可近身劈砍亦可六米旋掷。',
    lore: '重心前移的白蜡短柄轻便手斧，既可近身劈砍亦可六米旋掷。'
  }),
  oak_quarterstaff: Object.freeze({
    id: 'oak_quarterstaff',
    name: '《橡木齐眉棍》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'staves',
    visualSculptId: 'oak_quarterstaff',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 10,
    priceGold: 10,
    damageDice: '1d8',
    damageAbility: 'STR',
    damageType: 'Bludgeoning',
    range: 2.2,
    isHeavy: false,
    attackBonus: 0,
    damageBonus: 0,
    usageDescZh: '首尾包铁箍的桐油陈年橡木长棍，攻守平衡且坚固耐用。',
    lore: '首尾包铁箍的桐油陈年橡木长棍，攻守平衡且坚固耐用。'
  }),
  mariner_dirk: Object.freeze({
    id: 'mariner_dirk',
    name: '《水手登船短剑》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'twin_daggers',
    visualSculptId: 'mariner_dirk',
    rarity: 'common',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 16,
    priceGold: 16,
    damageDice: '1d4',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 1.5,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 0,
    usageDescZh: '鲨鱼皮防滑握柄配窄直双刃的水手短剑，适合攀桅割索与贴身防卫。',
    lore: '鲨鱼皮防滑握柄配窄直双刃的水手短剑，适合攀桅割索与贴身防卫。'
  }),
  hand_crossbow: Object.freeze({
    id: 'hand_crossbow',
    name: '《轻便单手手弩》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'ranged',
    weaponFamilyId: 'crossbows',
    visualSculptId: 'hand_crossbow',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.BOW,
    baseValue: 45,
    priceGold: 45,
    damageDice: '1d6',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 12.0,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 0,
    usageDescZh: '单手即可举射的紧凑胡桃木短弩，可腾出副手提灯或持盾。',
    lore: '单手即可举射的紧凑胡桃木短弩，可腾出副手提灯或持盾。'
  }),
  shepherd_sling: Object.freeze({
    id: 'shepherd_sling',
    name: '《牧羊人皮革投石索》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'ranged',
    weaponFamilyId: 'bows',
    visualSculptId: 'shepherd_sling',
    rarity: 'common',
    icon: VECTOR_ICONS.BOW,
    baseValue: 8,
    priceGold: 8,
    damageDice: '1d4',
    damageAbility: 'DEX',
    damageType: 'Bludgeoning',
    range: 10.0,
    isHeavy: false,
    attackBonus: 0,
    damageBonus: 0,
    usageDescZh: '麻绳编织配牛皮石兜的轻便投石索，以河卵石即可十米外打击目标。',
    lore: '麻绳编织配牛皮石兜的轻便投石索，以河卵石即可十米外打击目标。'
  }),
  yew_hunting_bow: Object.freeze({
    id: 'yew_hunting_bow',
    name: '《加固紫衫复合猎弓》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'ranged',
    weaponFamilyId: 'bows',
    visualSculptId: 'yew_hunting_bow',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.BOW,
    baseValue: 42,
    priceGold: 42,
    damageDice: '1d8',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 20.0,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 0,
    usageDescZh: '贴有牛角腹片与熟鹿筋的紫衫木猎弓，二十米内远射强劲稳定。',
    lore: '贴有牛角腹片与熟鹿筋的紫衫木猎弓，二十米内远射强劲稳定。'
  }),
  iron_rimmed_buckler: Object.freeze({
    id: 'iron_rimmed_buckler',
    name: '《包铁圆木盾》',
    slot: 'offHand',
    category: 'offHand',
    visualSculptId: 'iron_rimmed_buckler',
    rarity: 'common',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 18,
    priceGold: 18,
    acBonus: 1,
    usageDescZh: '熟铁包边配半球盾脐的橡木小圆盾，装备副手提供 +1 AC。',
    lore: '熟铁包边配半球盾脐的橡木小圆盾，装备副手提供 +1 AC。'
  }),
  pavise_tower_shield: Object.freeze({
    id: 'pavise_tower_shield',
    name: '《重步兵塔盾》',
    slot: 'offHand',
    category: 'offHand',
    visualSculptId: 'pavise_tower_shield',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 58,
    priceGold: 58,
    acBonus: 2,
    usageDescZh: '木胎覆钢板的高耸重步兵方塔盾，装备副手提供 +2 AC 与防箭掩护。',
    lore: '木胎覆钢板的高耸重步兵方塔盾，装备副手提供 +2 AC 与防箭掩护。'
  }),
  storm_oil_lantern: Object.freeze({
    id: 'storm_oil_lantern',
    name: '《防风提灯副手》',
    slot: 'offHand',
    category: 'offHand',
    visualSculptId: 'storm_oil_lantern',
    rarity: 'common',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 22,
    priceGold: 22,
    lightRadiusMeters: 12.0,
    onHitElemental: { dice: '1d4', damageType: 'Fire' },
    usageDescZh: '黄铜储油防风玻璃提灯，副手持握在暴风雨与洞窟中提供十二米恒亮照明。',
    lore: '黄铜储油防风玻璃提灯，副手持握在暴风雨与洞窟中提供十二米恒亮照明。'
  }),
  pitch_pine_torch: Object.freeze({
    id: 'pitch_pine_torch',
    name: '《探险火把副手》',
    slot: 'offHand',
    category: 'offHand',
    visualSculptId: 'pitch_pine_torch',
    rarity: 'common',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 4,
    priceGold: 4,
    lightRadiusMeters: 9.0,
    onHitElemental: { dice: '1d4', damageType: 'Fire' },
    usageDescZh: '铁箍扎紧浸油松脂麻头的木柄火把，副手照明九米并可驱兽引火。',
    lore: '铁箍扎紧浸油松脂麻头的木柄火把，副手照明九米并可驱兽引火。'
  }),
  bamboo_angler_rod: Object.freeze({
    id: 'bamboo_angler_rod',
    name: '《老渔夫精竹钓竿》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    weaponFamilyId: 'polearms',
    visualSculptId: 'bamboo_angler_rod',
    doublesAsFishingRod: true,
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 12,
    priceGold: 12,
    damageDice: '1d4',
    damageAbility: 'DEX',
    damageType: 'Bludgeoning',
    range: 3.5,
    isHeavy: false,
    attackBonus: 0,
    damageBonus: 0,
    usageDescZh: '配黄铜手摇线轮与浮漂的三年陈苦竹钓竿，可在河岸与船舷抛竿垂钓。',
    lore: '配黄铜手摇线轮与浮漂的三年陈苦竹钓竿，可在河岸与船舷抛竿垂钓。'
  })
});

export const V19_PRACTICAL_TOOLS_AND_SUPPLIES_30_CATALOG = Object.freeze({
  // -------------------- A. 9 GATHERING, HUNTING & ARTISAN TOOLS --------------------
  refined_iron_pickaxe: Object.freeze({
    id: 'refined_iron_pickaxe',
    name: '《精铁矿镐》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'gathering_work',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 12,
    priceGold: 12,
    stackable: true,
    practicalEffect: { action: 'mine_ore', yieldBonusPct: 20 },
    usageDescZh: '用于露天矿脉与岩洞敲采铁矿石、煤块及晶簇。',
    lore: '用于露天矿脉与岩洞敲采铁矿石、煤块及晶簇。'
  }),
  two_man_felling_saw: Object.freeze({
    id: 'two_man_felling_saw',
    name: '《双人伐木锯》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'gathering_work',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 14,
    priceGold: 14,
    stackable: true,
    practicalEffect: { action: 'fell_timber', yieldBonusPct: 25 },
    usageDescZh: '用于山林采伐松木、橡木与造船硬木原材。',
    lore: '用于山林采伐松木、橡木与造船硬木原材。'
  }),
  curved_reaping_sickle: Object.freeze({
    id: 'curved_reaping_sickle',
    name: '《割草弯镰》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'gathering_work',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 6,
    priceGold: 6,
    stackable: true,
    practicalEffect: { action: 'harvest_crop_herb', yieldBonusPct: 15 },
    usageDescZh: '用于农田收割麦穗、牧草及野外草药植株。',
    lore: '用于农田收割麦穗、牧草及野外草药植株。'
  }),
  fine_mesh_bug_net: Object.freeze({
    id: 'fine_mesh_bug_net',
    name: '《细纱捕虫网》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'gathering_work',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 7,
    priceGold: 7,
    stackable: true,
    practicalEffect: { action: 'catch_insects', successBonusPct: 25 },
    usageDescZh: '用于林间草甸捕捉萤火虫、蜜蜂与炼金甲虫。',
    lore: '用于林间草甸捕捉萤火虫、蜜蜂与炼金甲虫。'
  }),
  hunter_spring_snare_trap: Object.freeze({
    id: 'hunter_spring_snare_trap',
    name: '《猎人弹簧捕兽夹》',
    slot: 'consumable',
    category: 'consumable',
    toolSubgroup: 'gathering_work',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 11,
    priceGold: 11,
    stackable: true,
    consumableEffect: { type: 'deploy_snare_trap', restrainTurns: 1, damageDice: '1d6' },
    usageDescZh: '布设于兽径可捕获野兔山雉或夹住追兵限制其移动。',
    lore: '布设于兽径可捕获野兔山雉或夹住追兵限制其移动。'
  }),
  grappling_hemp_rope_coil: Object.freeze({
    id: 'grappling_hemp_rope_coil',
    name: '《飞爪麻绳卷》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'gathering_work',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 15,
    priceGold: 15,
    stackable: true,
    practicalEffect: { action: 'climb_or_board', maxReachMeters: 10 },
    usageDescZh: '抛挂岩壁或船舷实施十米内攀爬、索降与接舷。',
    lore: '抛挂岩壁或船舷实施十米内攀爬、索降与接舷。'
  }),
  double_grit_bluestone_whetstone: Object.freeze({
    id: 'double_grit_bluestone_whetstone',
    name: '《双层青石磨刀石》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'gathering_work',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 8,
    priceGold: 8,
    stackable: true,
    practicalEffect: { action: 'sharpen_blade', durabilityRestore: 25 },
    usageDescZh: '营地打磨冷兵器刃口以恢复武器耐久并维持锋利。',
    lore: '营地打磨冷兵器刃口以恢复武器耐久并维持锋利。'
  }),
  anti_rust_blade_oil: Object.freeze({
    id: 'anti_rust_blade_oil',
    name: '《防锈剑油》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'gathering_work',
    rarity: 'common',
    icon: VECTOR_ICONS.POTION,
    baseValue: 6,
    priceGold: 6,
    stackable: true,
    practicalEffect: { action: 'coat_blade_antirust', saltCorrosionImmuneDays: 3 },
    usageDescZh: '涂抹金属兵刃表面以隔绝海雾盐蚀与雨水锈损。',
    lore: '涂抹金属兵刃表面以隔绝海雾盐蚀与雨水锈损。'
  }),
  carpenter_roofing_toolbox: Object.freeze({
    id: 'carpenter_roofing_toolbox',
    name: '《木工修屋工具箱》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'gathering_work',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 15,
    priceGold: 15,
    stackable: true,
    practicalEffect: { action: 'repair_homestead_woodwork', buildSpeedBonusPct: 20 },
    usageDescZh: '内含刨锤墨斗，用于农庄修缮屋顶栅栏与木作家具。',
    lore: '内含刨锤墨斗，用于农庄修缮屋顶栅栏与木作家具。'
  }),

  // -------------------- B. 7 MARITIME & WAYFARING INSTRUMENTS --------------------
  brass_monocular_spyglass: Object.freeze({
    id: 'brass_monocular_spyglass',
    name: '《黄铜单筒望远镜》',
    slot: 'relic',
    category: 'relic',
    toolSubgroup: 'maritime_navigation',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.MONOCLE,
    baseValue: 42,
    priceGold: 42,
    initiativeBonus: 1,
    practicalEffect: { action: 'far_recon_sight', visionBonusMeters: 45 },
    usageDescZh: '登高或立于桅楼可远距侦察海岛礁石与敌船动向。',
    lore: '登高或立于桅楼可远距侦察海岛礁石与敌船动向。'
  }),
  marine_brass_sextant: Object.freeze({
    id: 'marine_brass_sextant',
    name: '《航海黄铜六分仪》',
    slot: 'relic',
    category: 'relic',
    toolSubgroup: 'maritime_navigation',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.D20,
    baseValue: 64,
    priceGold: 64,
    practicalEffect: { action: 'calibrate_sea_chart', navigationDriftReductionPct: 50 },
    usageDescZh: '观测日月仰角以精准校准远洋海图经纬坐标。',
    lore: '观测日月仰角以精准校准远洋海图经纬坐标。'
  }),
  magnetic_needle_compass: Object.freeze({
    id: 'magnetic_needle_compass',
    name: '《磁针罗盘》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'maritime_navigation',
    rarity: 'common',
    icon: VECTOR_ICONS.D20,
    baseValue: 24,
    priceGold: 24,
    stackable: true,
    practicalEffect: { action: 'hold_heading_in_fog', fogHeadingStable: true },
    usageDescZh: '在浓雾阴雨与无星海域中稳定指示正北航向。',
    lore: '在浓雾阴雨与无星海域中稳定指示正北航向。'
  }),
  shipwright_pitch_caulking_kit: Object.freeze({
    id: 'shipwright_pitch_caulking_kit',
    name: '《船工沥青修补锤包》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'maritime_navigation',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 18,
    priceGold: 18,
    stackable: true,
    practicalEffect: { action: 'repair_ship_hull', hullRestorePoints: 45 },
    usageDescZh: '航行途中填塞麻絮沥青以即时修复受损船壳耐久。',
    lore: '航行途中填塞麻絮沥青以即时修复受损船壳耐久。'
  }),
  pickled_lemon_antiscurvy_cask: Object.freeze({
    id: 'pickled_lemon_antiscurvy_cask',
    name: '《防败血腌柠檬干桶》',
    slot: 'consumable',
    category: 'consumable',
    toolSubgroup: 'maritime_navigation',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 14,
    priceGold: 14,
    stackable: true,
    consumableEffect: { type: 'heal', healDice: '1d4+2', preventsScurvyDays: 7 },
    usageDescZh: '远洋航行配给船员食用以预防坏血病并恢复 1d4+2 点生命。',
    lore: '远洋航行配给船员食用以预防坏血病并恢复 1d4+2 点生命。'
  }),
  freshwater_oak_keg: Object.freeze({
    id: 'freshwater_oak_keg',
    name: '《淡水橡木小桶》',
    slot: 'consumable',
    category: 'consumable',
    toolSubgroup: 'maritime_navigation',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 9,
    priceGold: 9,
    stackable: true,
    consumableEffect: { type: 'heal', healDice: '1d4+1', restoresThirst: true },
    usageDescZh: '密封储运洁净饮用淡水以支撑长途航海与荒漠跋涉。',
    lore: '密封储运洁净饮用淡水以支撑长途航海与荒漠跋涉。'
  }),
  coarse_hemp_sailcloth_roll: Object.freeze({
    id: 'coarse_hemp_sailcloth_roll',
    name: '《粗麻补帆布》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'maritime_navigation',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 12,
    priceGold: 12,
    stackable: true,
    practicalEffect: { action: 'patch_torn_sail', sailIntegrityRestorePct: 40 },
    usageDescZh: '暴风撕裂船帆后用于紧急缝补主帆以恢复航速。',
    lore: '暴风撕裂船帆后用于紧急缝补主帆以恢复航速。'
  }),

  // -------------------- C. 14 MEDICAL, CAMPING, PET & COMMERCE SUPPLIES --------------------
  linen_hemostatic_bandage: Object.freeze({
    id: 'linen_hemostatic_bandage',
    name: '《亚麻止血绷带》',
    slot: 'consumable',
    category: 'consumable',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.HEAL,
    baseValue: 3,
    priceGold: 3,
    stackable: true,
    consumableEffect: { type: 'heal', healDice: '1d6+2' },
    usageDescZh: '洁净煮沸亚麻布卷，包扎外伤立即恢复 1d6+2 点生命值。',
    lore: '洁净煮沸亚麻布卷，包扎外伤立即恢复 1d6+2 点生命值。'
  }),
  hundred_herb_poultice: Object.freeze({
    id: 'hundred_herb_poultice',
    name: '《百草跌打膏》',
    slot: 'consumable',
    category: 'consumable',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.POTION,
    baseValue: 16,
    priceGold: 16,
    stackable: true,
    consumableEffect: { type: 'heal', healDice: '2d8+4' },
    usageDescZh: '山野百草熬制的活血敷膏，涂抹伤处立即恢复 2d8+4 点生命值。',
    lore: '山野百草熬制的活血敷膏，涂抹伤处立即恢复 2d8+4 点生命值。'
  }),
  bamboo_charcoal_antidote_powder: Object.freeze({
    id: 'bamboo_charcoal_antidote_powder',
    name: '《竹炭解毒散》',
    slot: 'consumable',
    category: 'consumable',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.POTION,
    baseValue: 8,
    priceGold: 8,
    stackable: true,
    consumableEffect: { type: 'cure_poison', clearsConditions: ['poisoned'] },
    usageDescZh: '温水冲服后吸附体内毒质并立即解除中毒状态。',
    lore: '温水冲服后吸附体内毒质并立即解除中毒状态。'
  }),
  mugwort_insect_repellent_sachet: Object.freeze({
    id: 'mugwort_insect_repellent_sachet',
    name: '《艾草驱虫香囊》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.POUCH,
    baseValue: 5,
    priceGold: 5,
    stackable: true,
    practicalEffect: { action: 'repel_swamp_insects', durationHours: 12 },
    usageDescZh: '佩挂腰间可在沼泽密林中驱避毒蚊与水蛭侵扰。',
    lore: '佩挂腰间可在沼泽密林中驱避毒蚊与水蛭侵扰。'
  }),
  oilcloth_camping_tent_roll: Object.freeze({
    id: 'oilcloth_camping_tent_roll',
    name: '《防雨油布露营帐篷卷》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 22,
    priceGold: 22,
    stackable: true,
    practicalEffect: { action: 'pitch_rainproof_camp', rainShelter: true },
    usageDescZh: '野外扎营撑起防雨庇护所，保障雨夜长休体力恢复。',
    lore: '野外扎营撑起防雨庇护所，保障雨夜长休体力恢复。'
  }),
  flint_and_steel_tinderbox: Object.freeze({
    id: 'flint_and_steel_tinderbox',
    name: '《燧石火镰匣》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 4,
    priceGold: 4,
    stackable: true,
    practicalEffect: { action: 'kindling_campfire', worksInDampAir: true },
    usageDescZh: '击石取火引燃艾绒，用于野外生火野炊与点燃火把。',
    lore: '击石取火引燃艾绒，用于野外生火野炊与点燃火把。'
  }),
  empty_glass_apothecary_vial: Object.freeze({
    id: 'empty_glass_apothecary_vial',
    name: '《空玻璃药瓶》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.POTION,
    baseValue: 2,
    priceGold: 2,
    stackable: true,
    practicalEffect: { action: 'bottle_potion_or_springwater' },
    usageDescZh: '耐热吹制玻璃小瓶，用于分装自熬草药露、泉水或油脂。',
    lore: '耐热吹制玻璃小瓶，用于分装自熬草药露、泉水或油脂。'
  }),
  dried_beef_pet_bait_jerky: Object.freeze({
    id: 'dried_beef_pet_bait_jerky',
    name: '《风干牛肉宠物诱饵干》',
    slot: 'consumable',
    category: 'consumable',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 5,
    priceGold: 5,
    stackable: true,
    consumableEffect: { type: 'pet_taming_feed', targetSpecies: 'canine_beast', affinityGain: 15 },
    usageDescZh: '投喂猎犬、狼崽或野外走兽以提升亲密度并辅助驯养。',
    lore: '投喂猎犬、狼崽或野外走兽以提升亲密度并辅助驯养。'
  }),
  smoked_salmon_cat_treats: Object.freeze({
    id: 'smoked_salmon_cat_treats',
    name: '《三文鱼猫零食》',
    slot: 'consumable',
    category: 'consumable',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 6,
    priceGold: 6,
    stackable: true,
    consumableEffect: { type: 'pet_taming_feed', targetSpecies: 'feline', affinityGain: 18 },
    usageDescZh: '烘烤三文鱼小鱼干，专用于投喂街巷猫咪增进亲密羁绊。',
    lore: '烘烤三文鱼小鱼干，专用于投喂街巷猫咪增进亲密羁绊。'
  }),
  woven_bamboo_fish_creel: Object.freeze({
    id: 'woven_bamboo_fish_creel',
    name: '《精编竹鱼篓》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 8,
    priceGold: 8,
    stackable: true,
    practicalEffect: { action: 'store_fresh_catch', fishFreshnessSlots: 24 },
    usageDescZh: '透气沥水青竹鱼篓，垂钓时保鲜收纳各类河海渔获。',
    lore: '透气沥水青竹鱼篓，垂钓时保鲜收纳各类河海渔获。'
  }),
  camphor_moistureproof_chest: Object.freeze({
    id: 'camphor_moistureproof_chest',
    name: '《樟木防潮储物匣》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 19,
    priceGold: 19,
    stackable: true,
    practicalEffect: { action: 'dry_cargo_storage', preventsMoldAndMoths: true },
    usageDescZh: '天然樟木防虫防潮木匣，适合妥善存放卷轴茶叶与干货。',
    lore: '天然樟木防虫防潮木匣，适合妥善存放卷轴茶叶与干货。'
  }),
  shopfront_crimson_pennant_cloth: Object.freeze({
    id: 'shopfront_crimson_pennant_cloth',
    name: '《店招红绸幌子布》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 11,
    priceGold: 11,
    stackable: true,
    practicalEffect: { action: 'hang_shop_banner', customerTrafficBonusPct: 12 },
    usageDescZh: '悬挂于自营商铺檐前以醒目招揽过往行商与城镇顾客。',
    lore: '悬挂于自营商铺檐前以醒目招揽过往行商与城镇顾客。'
  }),
  wax_sealed_blank_contract_parchment: Object.freeze({
    id: 'wax_sealed_blank_contract_parchment',
    name: '《封蜡空白契约纸》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 7,
    priceGold: 7,
    stackable: true,
    practicalEffect: { action: 'draft_trade_or_lease_contract' },
    usageDescZh: '用于签订商队货运协议、雇佣契书与城镇铺面租约。',
    lore: '用于签订商队货运协议、雇佣契书与城镇铺面租约。'
  }),
  brass_merchant_abacus: Object.freeze({
    id: 'brass_merchant_abacus',
    name: '《黄铜算盘》',
    slot: 'material',
    category: 'practical_tool',
    toolSubgroup: 'medical_camping_pet_commerce',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 16,
    priceGold: 16,
    stackable: true,
    practicalEffect: { action: 'ledger_accounting', tariffCalcBonusPct: 5 },
    usageDescZh: '十三档黄铜算珠账具，随身核算大宗贸易成本与税率。',
    lore: '十三档黄铜算珠账具，随身核算大宗贸易成本与税率。'
  })
});

export const ITEM_CATALOG = Object.freeze({
  ...ISEKAI_ITEMS_AND_RELICS_CATALOG,
  ...ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  ...V19_PRACTICAL_WEAPONS_18_CATALOG,
  ...V19_PRACTICAL_TOOLS_AND_SUPPLIES_30_CATALOG,
  // -------------------- MAIN HAND WEAPONS (10) --------------------
  cold_iron_armorbreaker_longsword: {
    id: 'cold_iron_armorbreaker_longsword',
    name: '《冷铁破甲长剑》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 145,
    damageDice: '1d8',
    damageAbility: 'STR',
    damageType: 'Slashing',
    range: 1.8,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 1,
    onHitElemental: { dice: '1d4', damageType: 'Cold' },
    lore: '以北境深井生冷铁反复折叠锻打的制式破甲剑，剑脊血槽凝结微霜，劈开链甲时带有刺骨寒意。'
  },
  frostpine_recurve_bow: {
    id: 'frostpine_recurve_bow',
    name: '《霜松反曲猎弓》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'ranged',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.BOW,
    baseValue: 160,
    damageDice: '1d8',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 18.0,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 1,
    onHitElemental: { dice: '1d4', damageType: 'Cold' },
    lore: '霜松岭巡林卫取百年阴坡老松与雪鹿筋鞣制的反曲长弓，离弦冷箭带有冻结血脉的寒霜余劲。'
  },
  sunken_bell_silver_mace: {
    id: 'sunken_bell_silver_mace',
    name: '《沉钟圣银钉头锤》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    rarity: 'rare',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 320,
    damageDice: '1d8',
    damageAbility: 'STR',
    damageType: 'Bludgeoning',
    range: 1.8,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 2,
    grantedSpellId: 'guiding_bolt',
    onHitElemental: { dice: '1d6', damageType: 'Radiant' },
    lore: '熔铸沉钟修道院旧钟残银铸成的六棱钉头锤，挥击时隐有晨钟低鸣，可引净白辉光灼穿邪祟。'
  },
  starash_channeling_staff: {
    id: 'starash_channeling_staff',
    name: '《星灰导流法杖》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    rarity: 'rare',
    icon: VECTOR_ICONS.ELDRITCH,
    baseValue: 340,
    damageDice: '1d6',
    damageAbility: 'INT',
    damageType: 'Bludgeoning',
    range: 1.8,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 0,
    spellDcBonus: 1,
    spellAttackBonus: 1,
    grantedSpellId: 'scorching_ray',
    lore: '杖首镶嵌陨星灰烬晶核的焦白长杖，能稳固动荡魔网回路，令塑能火束的准星与穿透力倍增。'
  },
  ashforged_greatsword: {
    id: 'ashforged_greatsword',
    name: '《灰炉断誓巨剑》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    rarity: 'rare',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 365,
    damageDice: '2d6',
    damageAbility: 'STR',
    damageType: 'Slashing',
    range: 2.0,
    isHeavy: true,
    attackBonus: 1,
    damageBonus: 2,
    onHitElemental: { dice: '1d4', damageType: 'Fire' },
    lore: '灰旗重步兵团覆灭前留下的双手斩舰巨剑，剑锷暗刻炉火余温，唯有巨力猛士方可挥动自如。'
  },
  whispering_quicksilver_rapier: {
    id: 'whispering_quicksilver_rapier',
    name: '《水银低语刺剑》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    rarity: 'rare',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 330,
    damageDice: '1d8',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 1.8,
    isHeavy: false,
    attackBonus: 2,
    damageBonus: 2,
    initiativeBonus: 1,
    lore: '中空剑脊内封存一缕流动水银，刺出瞬间重心骤然前移，在暗巷决斗中快得连雨滴都追之不及。'
  },
  gorge_iron_handaxe: {
    id: 'gorge_iron_handaxe',
    name: '《峡谷冷锻手斧》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 48,
    damageDice: '1d6',
    damageAbility: 'STR',
    damageType: 'Slashing',
    range: 1.8,
    isHeavy: false,
    attackBonus: 0,
    damageBonus: 1,
    lore: '碎石峡谷水车锻坊出品的厚背实用短斧，既能劈断地精木栅，也能在近身肉搏时顺手砸碎盾缘。'
  },
  silverwatch_heavy_crossbow: {
    id: 'silverwatch_heavy_crossbow',
    name: '《白银守望重弩》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'ranged',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.BOW,
    baseValue: 175,
    damageDice: '1d10',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 18.0,
    isHeavy: true,
    attackBonus: 1,
    damageBonus: 1,
    lore: '白银守望军塞城垛标配的钢臂绞盘重弩，百步之内足以将重甲私兵连人带盾钉在岩壁上。'
  },
  cinder_pact_ritual_dagger: {
    id: 'cinder_pact_ritual_dagger',
    name: '《余烬密约祭刃》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SKULL,
    baseValue: 155,
    damageDice: '1d6',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 1.8,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 1,
    spellAttackBonus: 1,
    onHitElemental: { dice: '1d4', damageType: 'Necrotic' },
    lore: '蛇形曲刃上蚀刻着逆铭契文，划破血肉时会汲取一丝温热生机反哺持刃者的契约魔网。'
  },
  vesario_abyssal_scepter: {
    id: 'vesario_abyssal_scepter',
    name: '《维萨里奥逆铭权杖》',
    slot: 'mainHand',
    category: 'mainHand',
    weaponKind: 'melee',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 880,
    damageDice: '1d8',
    damageAbility: 'CHA',
    damageType: 'Bludgeoning',
    range: 1.8,
    isHeavy: false,
    attackBonus: 2,
    damageBonus: 2,
    spellDcBonus: 2,
    spellAttackBonus: 2,
    grantedSpellId: 'lightning_bolt',
    onHitElemental: { dice: '1d6', damageType: 'Force' },
    lore: '裂冠灾厄祭司维萨里奥执掌的黑曜银汞权杖，杖端悬浮碎裂王冠虚影，每一次挥落皆伴随撕裂空间的雷暴轰鸣。'
  },

  // -------------------- OFF-HAND SHIELDS & IMPLEMENTS (5) --------------------
  ravencrown_nightwatch_shield: {
    id: 'ravencrown_nightwatch_shield',
    name: '《鸦冠守夜人重盾》',
    slot: 'offHand',
    category: 'offHand',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 165,
    acBonus: 2,
    resistances: ['Necrotic'],
    lore: '鸦冠高城墓园守夜卫队的黑铁鸢盾，盾面浮雕敛翼渡鸦与退魔银线，可抵御墓穴阴寒侵蚀。'
  },
  silverwatch_tower_aegis: {
    id: 'silverwatch_tower_aegis',
    name: '《白银军塞塔盾》',
    slot: 'offHand',
    category: 'offHand',
    rarity: 'rare',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 350,
    acBonus: 3,
    grantedSpellId: 'shield_reaction',
    lore: '白银指挥主堡亲卫队长所持的厚重符文塔盾，危急关头轻叩盾心即可激发出无形奥术障壁。'
  },
  goblin_oil_lantern_targe: {
    id: 'goblin_oil_lantern_targe',
    name: '《劫铁火油圆盾》',
    slot: 'offHand',
    category: 'offHand',
    rarity: 'common',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 55,
    acBonus: 1,
    onHitElemental: { dice: '1d4', damageType: 'Fire' },
    lore: '地精工兵在铁箍木盾中央焊了一盏防风火油小灯，格挡之余可顺势给主手兵刃裹上一层烈焰。'
  },
  abbey_bell_censer: {
    id: 'abbey_bell_censer',
    name: '《沉钟残响香炉》',
    slot: 'offHand',
    category: 'offHand',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.HEAL,
    baseValue: 180,
    acBonus: 1,
    spellDcBonus: 1,
    grantedSpellId: 'healing_word',
    lore: '以青铜锁链悬于副手的镂空圣香炉，燃起苦艾与白蜡时能稳固牧者祷言并唤醒垂危盟友。'
  },
  shadow_twin_hand_crossbow: {
    id: 'shadow_twin_hand_crossbow',
    name: '《暗巷双弦副弩》',
    slot: 'offHand',
    category: 'offHand',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.BOW,
    baseValue: 170,
    attackBonus: 1,
    damageBonus: 1,
    initiativeBonus: 1,
    lore: '鸦冠城盗贼行会秘制的折叠腕弩，扣于左腕袖口之下，专为近距离补射咽喉而设。'
  },

  // -------------------- ARMOR & VESTMENTS (6) --------------------
  quicksilver_tempered_chainmail: {
    id: 'quicksilver_tempered_chainmail',
    name: '《水银淬火锁子甲》',
    slot: 'armor',
    category: 'armor',
    rarity: 'rare',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 360,
    baseArmorAC: 16,
    dexCap: 0,
    acBonus: 1,
    resistances: ['Fire'],
    lore: '每一枚冷铁锁环皆在混入青纹银汞齐的油槽中二次淬火，甲叶泛着冷冽镜光，烈焰舔舐亦难伤分毫。'
  },
  frostpine_ranger_brigandine: {
    id: 'frostpine_ranger_brigandine',
    name: '《霜松巡林镶钉甲》',
    slot: 'armor',
    category: 'armor',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.PACK,
    baseValue: 168,
    baseArmorAC: 13,
    dexCap: 99,
    acBonus: 1,
    moveSpeedBonus: 1.5,
    lore: '内衬轻薄冷铁鳞片的鞣制狼皮甲，丝毫不碍攀援断崖与高桥腾跃，令穿戴者步履如风。'
  },
  starweave_arcanist_vestment: {
    id: 'starweave_arcanist_vestment',
    name: '《星纹奥术法袍》',
    slot: 'armor',
    category: 'armor',
    rarity: 'rare',
    icon: VECTOR_ICONS.ELDRITCH,
    baseValue: 345,
    baseArmorAC: 13,
    dexCap: 99,
    acBonus: 1,
    spellDcBonus: 1,
    spellAttackBonus: 1,
    lore: '白桦城流亡织法者以夜光蛛丝混编奥术银线缝制的深青长袍，衣摆经纬如同活态星图般自行偏转飞矢。'
  },
  sunken_abbey_vigil_halfplate: {
    id: 'sunken_abbey_vigil_halfplate',
    setId: 'set_sunkenbell_vigil_inquisitor',
    visualArmorSetId: 'set_sunkenbell_vigil_inquisitor',
    cloakCrestId: 'sunken_bell',
    name: '《沉钟守夜半身板甲》',
    slot: 'armor',
    category: 'armor',
    rarity: 'rare',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 375,
    baseArmorAC: 15,
    dexCap: 2,
    acBonus: 1,
    resistances: ['Radiant'],
    lore: '胸甲铭刻沉钟修道院守夜圣咏的半身钢甲，肩甲边缘虽有岁月斑驳，却依旧坚不可摧。'
  },
  weathered_mercenary_leather: {
    id: 'weathered_mercenary_leather',
    name: '《旧驿风蚀皮甲》',
    slot: 'armor',
    category: 'armor',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 45,
    baseArmorAC: 12,
    dexCap: 99,
    acBonus: 0,
    lore: '浸透峡谷雨水与烟熏火油味的厚牛皮护甲，虽无华美纹饰，却替无数行商挡下过暗箭。'
  },
  cinder_crown_blacksteel_plate: {
    id: 'cinder_crown_blacksteel_plate',
    setId: 'set_cinder_crown_quenched_sovereign',
    visualArmorSetId: 'set_cinder_crown_quenched_sovereign',
    cloakCrestId: 'cinder_crown',
    name: '《烬冠黑钢全身甲》',
    slot: 'armor',
    category: 'armor',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 920,
    baseArmorAC: 18,
    dexCap: 0,
    acBonus: 1,
    resistances: ['Fire', 'Slashing'],
    lore: '昔日烬冠王朝禁卫统领的仪式黑钢重铠，甲缝流淌暗红微光，寻常刀剑与硫磺烈火皆无法撼动其分毫。'
  },

  // -------------------- RELICS, AMULETS & RINGS (7) --------------------
  split_crown_forged_amulet: {
    id: 'split_crown_forged_amulet',
    name: '《裂冠秘铸护符》',
    slot: 'relic',
    category: 'relic',
    rarity: 'rare',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 380,
    acBonus: 1,
    spellDcBonus: 1,
    grantedSpellId: 'misty_step',
    lore: '裂冠秘铸司内环信物，半枚断裂铁冠嵌于银汞晶石之中；握紧护符默诵真名即可化作银雾瞬移至高处。'
  },
  shattered_cinder_crown_true_seal: {
    id: 'shattered_cinder_crown_true_seal',
    name: '《破碎烬冠真印》',
    slot: 'relic',
    category: 'relic',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 1200,
    acBonus: 2,
    attackBonus: 2,
    damageBonus: 2,
    spellDcBonus: 2,
    spellAttackBonus: 2,
    resistances: ['Fire', 'Force'],
    grantedSpellId: 'fireball',
    lore: '自裂冠灾厄祭司维萨里奥胸前夺回的王朝正统真印残冕，蕴藏失落王座的炽白余烬与统御万钧之力。'
  },
  bell_ward_copper_ring: {
    id: 'bell_ward_copper_ring',
    name: '《沉钟镇魂铜戒》',
    slot: 'relic',
    category: 'relic',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.HEAL,
    baseValue: 135,
    acBonus: 1,
    grantedSpellId: 'sacred_flame',
    lore: '沉钟地宫守墓修士世代相传的青铜指环，戒面刻有微缩钟锤，抬手可引天穹圣火涤荡尸骸。'
  },
  quicksilver_eye_brooch: {
    id: 'quicksilver_eye_brooch',
    name: '《银汞窥视胸针》',
    slot: 'relic',
    category: 'relic',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.D20,
    baseValue: 150,
    attackBonus: 1,
    initiativeBonus: 2,
    lore: '形如竖瞳的银质斗篷扣针，瞳仁由凝固水银打磨而成，总能在杀机临身前半息微微震颤示警。'
  },
  thundercliff_iron_boots: {
    id: 'thundercliff_iron_boots',
    name: '《断崖镇雷铁靴》',
    slot: 'relic',
    category: 'relic',
    rarity: 'rare',
    icon: VECTOR_ICONS.LIGHTNING,
    baseValue: 310,
    acBonus: 1,
    moveSpeedBonus: 1.5,
    resistances: ['Lightning'],
    grantedSpellId: 'thunderwave',
    lore: '靴底钉有导雷紫铜铆钉的重型战靴，重踏石桥时可迸发狂暴雷鸣气压将周遭敌军震落深涧。'
  },
  blind_pilgrim_rosary: {
    id: 'blind_pilgrim_rosary',
    name: '《盲眼朝圣者骨珠》',
    slot: 'relic',
    category: 'relic',
    rarity: 'rare',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 355,
    spellDcBonus: 1,
    grantedSpellId: 'spirit_guardians',
    lore: '二十七枚温润古圣徒指骨串成的念珠，指尖捻过珠串时，旧日守夜英灵便会应召环绕护主。'
  },
  gorge_smuggler_cloak: {
    id: 'gorge_smuggler_cloak',
    name: '《黑水走私客斗篷》',
    slot: 'relic',
    category: 'relic',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.PACK,
    baseValue: 140,
    acBonus: 1,
    initiativeBonus: 1,
    lore: '染成湿岩灰黑色的油布短披风，内衬缝有消音铅坠，在夜雨石拱下几乎与阴影融为一体。'
  },

  // -------------------- CONSUMABLES, ELIXIRS & SCROLLS (9) --------------------
  alchemist_fire_flask: {
    id: 'alchemist_fire_flask',
    name: '《炼金火油瓶》',
    slot: 'consumable',
    category: 'consumable',
    rarity: 'common',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 40,
    stackable: true,
    consumableEffect: {
      type: 'throwable_aoe',
      damageDice: '2d6',
      damageType: 'Fire',
      radius: 2.5,
      spawnsSurface: 'fire',
      surfaceTurns: 3
    },
    lore: '封有白磷与精炼岩油的脆薄陶瓶，掷碎瞬间轰然爆开 2d6 火焰杀伤并铺开半径 2.5m 烈焰火海，亦可直接引爆火酒桶。'
  },
  elixir_of_hill_giant_strength: {
    id: 'elixir_of_hill_giant_strength',
    name: '《巨力灵药》',
    slot: 'consumable',
    category: 'consumable',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.POTION,
    baseValue: 110,
    stackable: true,
    consumableEffect: {
      type: 'set_ability_until_long_rest',
      ability: 'STR',
      score: 19,
      conditionId: 'elixir_giant_strength'
    },
    lore: '悬浮着赤金骨粉的浓稠灵药，饮下后双臂青筋暴起，力量属性直接跃升并恒定维持在 19 直至下一次长休。'
  },
  potion_of_speed: {
    id: 'potion_of_speed',
    name: '《速度药水》',
    slot: 'consumable',
    category: 'consumable',
    rarity: 'rare',
    icon: VECTOR_ICONS.POTION,
    baseValue: 210,
    stackable: true,
    consumableEffect: {
      type: 'haste_buff',
      durationTurns: 3,
      extraActions: 1,
      acBonus: 2,
      moveSpeedBonus: 3.0,
      conditionId: 'hasted'
    },
    lore: '瓶中跃动着电蓝色气泡的珍稀炼金秘药，饮下后进入持续 3 回合的《加速术》状态：每回合额外获得 +1 完整动作、+2 AC 且移速暴涨。'
  },
  potion_of_healing: {
    id: 'potion_of_healing',
    name: '《治疗药水》',
    slot: 'consumable',
    category: 'consumable',
    rarity: 'common',
    icon: VECTOR_ICONS.POTION,
    baseValue: 35,
    stackable: true,
    consumableEffect: {
      type: 'heal',
      healDice: '2d4+2'
    },
    lore: '鸦羽药剂铺熬制的绯红草药露，附赠动作饮用即可迅速止血，恢复 2d4+2 点生命值。'
  },
  potion_of_greater_healing: {
    id: 'potion_of_greater_healing',
    name: '《强效治疗药水》',
    slot: 'consumable',
    category: 'consumable',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.POTION,
    baseValue: 95,
    stackable: true,
    consumableEffect: {
      type: 'heal',
      healDice: '4d4+4'
    },
    lore: '掺入晨曦礼拜堂祝圣露水的浓缩圣愈药剂，饮下后温热白光流遍全身，立即恢复 4d4+4 点生命值。'
  },
  scroll_speak_with_dead: {
    id: 'scroll_speak_with_dead',
    name: '《死者交谈卷轴》',
    slot: 'consumable',
    category: 'consumable',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 120,
    stackable: true,
    consumableEffect: {
      type: 'ritual_speak_with_dead',
      grantsSkillAdvantage: ['调查', '宗教'],
      durationTurns: 5
    },
    lore: '以灰鸦骨墨抄写的通灵羊皮卷，可撬开古冢遗骸或遇害信使凝固的牙关，追问生前最后目睹的真凶线索。'
  },
  scroll_lightning_bolt_lv3: {
    id: 'scroll_lightning_bolt_lv3',
    name: '《三环闪电束卷轴》',
    slot: 'consumable',
    category: 'consumable',
    rarity: 'rare',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 230,
    stackable: true,
    grantedSpellId: 'lightning_bolt',
    consumableEffect: {
      type: 'spell_scroll',
      spellId: 'lightning_bolt',
      spellLevel: 3
    },
    lore: '封印着三环塑能狂雷的紫铜扣羊皮卷轴：既可在激战中直接撕开轰出 24m 贯通雷霆，亦可由施法者研读永久铭刻于法术书。'
  },
  scroll_misty_step_lv2: {
    id: 'scroll_misty_step_lv2',
    name: '《二环迷踪步卷轴》',
    slot: 'consumable',
    category: 'consumable',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 115,
    stackable: true,
    grantedSpellId: 'misty_step',
    consumableEffect: {
      type: 'spell_scroll',
      spellId: 'misty_step',
      spellLevel: 2
    },
    lore: '边缘泛着银雾微光的二环咒法卷轴，撕开后可无视高低差瞬间跃迁至 12m 内断崖高台，或供施法者研读习得。'
  },
  scroll_fireball_lv3: {
    id: 'scroll_fireball_lv3',
    name: '《三环火球术卷轴》',
    slot: 'consumable',
    category: 'consumable',
    rarity: 'rare',
    icon: VECTOR_ICONS.SCROLL,
    baseValue: 240,
    stackable: true,
    grantedSpellId: 'fireball',
    consumableEffect: {
      type: 'spell_scroll',
      spellId: 'fireball',
      spellLevel: 3
    },
    lore: '以赤金硫磺墨迹封存的三环塑能禁卷，诵出末句音节即可在敌阵中央掀起半径 4.5m 的毁灭烈焰风暴。'
  },

  // -------------------- CRAFTING & CONSPIRACY MATERIALS (4) --------------------
  raw_cold_iron_ingot: {
    id: 'raw_cold_iron_ingot',
    name: '《生冷铁矿锭》',
    slot: 'material',
    category: 'material',
    rarity: 'common',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 28,
    stackable: true,
    lore: '产自北境寒脉的未精炼冷铁锭，表面压着灰铁行商同盟的火印，正是峡谷地精奉命疯狂劫掠的矿材。'
  },
  quicksilver_slag_vial: {
    id: 'quicksilver_slag_vial',
    name: '《银汞逆铭炉渣》',
    slot: 'material',
    category: 'material',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.POTION,
    baseValue: 65,
    stackable: true,
    lore: '自水车锻坊泻槽与深渊铸炉采集的诡异金属残渣，靠近奥术火种时会自行逆向蠕动。'
  },
  abyssal_obsidian_shard: {
    id: 'abyssal_obsidian_shard',
    name: '《深渊黑曜棱晶》',
    slot: 'material',
    category: 'material',
    rarity: 'rare',
    icon: VECTOR_ICONS.ELDRITCH,
    baseValue: 140,
    stackable: true,
    lore: '剥落自裂冠黑曜祭坛共鸣方尖碑的锋利晶簇，内部封存着高频震颤的虚空残响。'
  },
  counterfeit_royal_wax_seal: {
    id: 'counterfeit_royal_wax_seal',
    name: '《伪造灰蜡官印残片》',
    slot: 'material',
    category: 'material',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 75,
    stackable: true,
    lore: '私兵哨卡用以封锁商道的伪造王室灰蜡印鉴，边缘刻痕暴露了裂冠秘铸司私铸银锭的暗记。'
  },

  // -------------------- V17 12-FAMILY WEAPON EXPANSIONS (FLINTLOCK, HALBERD, TWIN BLADES, WARHAMMER) --------------------
  dwarven_flintlock_arquebus: {
    id: 'dwarven_flintlock_arquebus',
    name: '《铜砧八棱冷铁燧发火铳》',
    slot: 'mainHand',
    category: 'weapon',
    weaponKind: 'ranged',
    weaponFamilyId: 'flintlock_arquebus',
    visualSculptId: 'flintlock_dwarven_arquebus',
    rarity: 'rare',
    icon: VECTOR_ICONS.CROSSBOW,
    baseValue: 460,
    damageDice: '2d8',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 20.0,
    isHeavy: true,
    attackBonus: 2,
    damageBonus: 2,
    setId: 'set_greyharbor_freeport_corsair',
    lore: '以胡桃木枪托与八棱冷锻青纹银铳管合铸的燧发长火铳，铅弹初速足以洞穿百步外的黑铁重盾。'
  },
  greyharbor_duelist_flintlock: {
    id: 'greyharbor_duelist_flintlock',
    name: '《灰港海狼黄铜短火铳》',
    slot: 'mainHand',
    category: 'weapon',
    weaponKind: 'ranged',
    weaponFamilyId: 'flintlock_arquebus',
    visualSculptId: 'flintlock_duelist_pistol',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.CROSSBOW,
    baseValue: 265,
    damageDice: '1d10',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 14.0,
    isHeavy: false,
    attackBonus: 1,
    damageBonus: 2,
    initiativeBonus: 1,
    setId: 'set_greyharbor_freeport_corsair',
    lore: '灰港自由海商船长随身佩挂的燧发短铳，黄铜击锤经防潮涂油调校，拔枪迅捷无伦。'
  },
  morningstar_suncrest_halberd: {
    id: 'morningstar_suncrest_halberd',
    name: '《晨星耀卫破阵长戟》',
    slot: 'mainHand',
    category: 'weapon',
    weaponKind: 'melee',
    weaponFamilyId: 'polearm_halberd',
    visualSculptId: 'polearm_halberd_heavy',
    rarity: 'rare',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 410,
    damageDice: '1d10',
    damageAbility: 'STR',
    damageType: 'Slashing',
    range: 3.2,
    isHeavy: true,
    attackBonus: 2,
    damageBonus: 2,
    setId: 'set_morningstar_suncrest_paladin',
    lore: '晨星王都禁卫方阵制式重型长戟，斧刃与破甲背钩兼备，挥舞时可封锁整段城门甬道。'
  },
  nightcrow_twin_fang_daggers: {
    id: 'nightcrow_twin_fang_daggers',
    name: '《瀚海夜鸦双持猎刃》',
    slot: 'mainHand',
    category: 'weapon',
    weaponKind: 'melee',
    weaponFamilyId: 'twin_blades',
    visualSculptId: 'dagger_rondel_heavy_main',
    offhandSculptId: 'dagger_sai_heavy_off',
    rarity: 'rare',
    icon: VECTOR_ICONS.SWORD,
    baseValue: 380,
    damageDice: '2d4',
    damageAbility: 'DEX',
    damageType: 'Piercing',
    range: 2.0,
    isHeavy: false,
    attackBonus: 2,
    damageBonus: 2,
    initiativeBonus: 2,
    setId: 'set_dune_caravan_nomad_scale',
    lore: '正副双刃子母同鞘的沙海护商短剑，格挡反刺一气呵成。'
  },
  copperanvil_runeforge_warhammer: {
    id: 'copperanvil_runeforge_warhammer',
    name: '《铜砧裂岩符文重锤》',
    slot: 'mainHand',
    category: 'weapon',
    weaponKind: 'melee',
    weaponFamilyId: 'flanged_warhammer',
    visualSculptId: 'hammer_siege_heavy',
    rarity: 'rare',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 430,
    damageDice: '1d12',
    damageAbility: 'STR',
    damageType: 'Bludgeoning',
    range: 2.4,
    isHeavy: true,
    attackBonus: 2,
    damageBonus: 3,
    setId: 'set_copperanvil_runeforge_ironclad',
    lore: '锤头錾刻山岳矮人破甲符印的双手重战锤，一击可震裂重装构装体的胸甲铆钉。'
  },

  // -------------------- V17 12 FOUR-KINGDOM & NEUTRAL-ENCLAVE LEGENDARY ARMOR SETS --------------------
  armor_set_morningstar_paladin: {
    id: 'armor_set_morningstar_paladin',
    name: '《晨星王冠·耀金圣卫全身铠》',
    slot: 'armor',
    category: 'armor',
    rarity: 'legendary',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 680,
    baseArmorAC: 18,
    dexCap: 0,
    acBonus: 1,
    resistances: ['Radiant'],
    setId: 'set_morningstar_suncrest_paladin',
    visualArmorSetId: 'set_morningstar_suncrest_paladin',
    cloakCrestId: 'sun_star',
    lore: '暗金黄铜镶边与冷锻青纹银胸甲相映的王冠圣卫重铠，背披古陶红褐耀日纹章披风。'
  },
  armor_set_copperanvil_ironclad: {
    id: 'armor_set_copperanvil_ironclad',
    name: '《铜砧山岳·冷锻青纹银重甲》',
    slot: 'armor',
    category: 'armor',
    rarity: 'legendary',
    icon: VECTOR_ICONS.ANVIL,
    baseValue: 710,
    baseArmorAC: 18,
    dexCap: 0,
    acBonus: 1,
    resistances: ['Fire'],
    setId: 'set_copperanvil_runeforge_ironclad',
    visualArmorSetId: 'set_copperanvil_runeforge_ironclad',
    cloakCrestId: 'anvil_hammer',
    lore: '铜砧矮人宗师千锤百炼的青纹银板链复合重甲，披风织有冷银锻锤族徽。'
  },
  armor_set_emeraldbough_warden: {
    id: 'armor_set_emeraldbough_warden',
    name: '《翠枝森盟·古橡鞣皮游侠甲》',
    slot: 'armor',
    category: 'armor',
    rarity: 'rare',
    icon: VECTOR_ICONS.CLOAK,
    baseValue: 520,
    baseArmorAC: 15,
    dexCap: 3,
    moveSpeedBonus: 1.0,
    initiativeBonus: 2,
    setId: 'set_emeraldbough_sylvan_warden',
    visualArmorSetId: 'set_emeraldbough_sylvan_warden',
    cloakCrestId: 'sylvan_leaf',
    lore: '以深褐古橡树皮鞣制的轻韧皮甲，配苔绿双叶纹章披风，穿行密林悄无声息。'
  },
  armor_set_ironthorn_vanguard: {
    id: 'armor_set_ironthorn_vanguard',
    name: '《铁荆边疆·玄铁破阵重铠》',
    slot: 'armor',
    category: 'armor',
    rarity: 'legendary',
    icon: VECTOR_ICONS.ARMOR,
    baseValue: 690,
    baseArmorAC: 18,
    dexCap: 0,
    damageBonus: 2,
    setId: 'set_ironthorn_obsidian_vanguard',
    visualArmorSetId: 'set_ironthorn_obsidian_vanguard',
    cloakCrestId: 'thorn_chevron',
    lore: '铁荆边塞冲锋营披挂的沼铁重甲，战损披风上绣有暗金破阵荆棘纹章。'
  },
  armor_set_greyharbor_corsair: {
    id: 'armor_set_greyharbor_corsair',
    name: '《灰港自由盟·海狼涂油风衣甲》',
    slot: 'armor',
    category: 'armor',
    rarity: 'rare',
    icon: VECTOR_ICONS.CLOAK,
    baseValue: 495,
    baseArmorAC: 14,
    dexCap: 4,
    attackBonus: 1,
    initiativeBonus: 2,
    setId: 'set_greyharbor_freeport_corsair',
    visualArmorSetId: 'set_greyharbor_freeport_corsair',
    cloakCrestId: 'anchor_compass',
    lore: '灰港远洋私掠船长的防风涂油牛皮长衣，矿物靛蓝披风绣有黄铜海锚罗盘徽记。'
  },
  armor_set_dune_nomad_scale: {
    id: 'armor_set_dune_nomad_scale',
    name: '《瀚海驼铃盟·沙金鳞甲披挂》',
    slot: 'armor',
    category: 'armor',
    rarity: 'rare',
    icon: VECTOR_ICONS.ARMOR,
    baseValue: 530,
    baseArmorAC: 16,
    dexCap: 2,
    moveSpeedBonus: 0.75,
    resistances: ['Fire'],
    setId: 'set_dune_caravan_nomad_scale',
    visualArmorSetId: 'set_dune_caravan_nomad_scale',
    cloakCrestId: 'caravan_camel',
    lore: '瀚海绿洲护商卫队的赭金细鳞甲与古陶防沙斗篷，背印双峰驼铃盟徽。'
  },
  armor_set_frostspine_stalker: {
    id: 'armor_set_frostspine_stalker',
    name: '《霜脊猎龙寨·寒铁狼裘猎甲》',
    slot: 'armor',
    category: 'armor',
    rarity: 'rare',
    icon: VECTOR_ICONS.ARMOR,
    baseValue: 545,
    baseArmorAC: 16,
    dexCap: 2,
    damageBonus: 1,
    resistances: ['Cold'],
    setId: 'set_frostspine_highland_stalker',
    visualArmorSetId: 'set_frostspine_highland_stalker',
    cloakCrestId: 'frost_horn',
    lore: '内衬青灰锁子甲、外覆霜狼厚裘的高山猎龙战衣，御寒且不碍挥斧发力。'
  },
  armor_set_starfall_magister: {
    id: 'armor_set_starfall_magister',
    name: '《星陨观星院·浑仪秘法长袍》',
    slot: 'armor',
    category: 'armor',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CLOAK,
    baseValue: 660,
    baseArmorAC: 14,
    dexCap: 99,
    spellDcBonus: 2,
    spellAttackBonus: 2,
    setId: 'set_starfall_astrolabe_magister',
    visualArmorSetId: 'set_starfall_astrolabe_magister',
    cloakCrestId: 'astrolabe_ring',
    lore: '矿物深靛羊毛与古金星轨丝线织就的首席占星师礼袍，披风背面绣有双环浑仪图腾。'
  },
  armor_set_ashen_alchemist: {
    id: 'armor_set_ashen_alchemist',
    name: '《灰燧炼金坊·铆铜防爆皮铠》',
    slot: 'armor',
    category: 'armor',
    rarity: 'rare',
    icon: VECTOR_ICONS.ARMOR,
    baseValue: 510,
    baseArmorAC: 15,
    dexCap: 3,
    resistances: ['Fire', 'Acid'],
    setId: 'set_ashen_alchemist_guild_vest',
    visualArmorSetId: 'set_ashen_alchemist_guild_vest',
    cloakCrestId: 'alembic_flask',
    lore: '胡桃厚牛皮与铜绿护胸铆合的炼金工坊防护甲，可抵御强酸飞溅与火药爆燃。'
  },
  armor_set_greystar_orichalcum: {
    id: 'armor_set_greystar_orichalcum',
    name: '《灰星公会·奥哈钢王牌征讨铠》',
    slot: 'armor',
    category: 'armor',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 760,
    baseArmorAC: 18,
    dexCap: 1,
    acBonus: 1,
    attackBonus: 1,
    setId: 'set_greystar_orichalcum_champion',
    visualArmorSetId: 'set_greystar_orichalcum_champion',
    cloakCrestId: 'greystar_swords',
    lore: '唯灰星冒险者公会 S 阶王牌讨伐团方可授勋披挂的奥哈钢战铠，背负双剑星芒披风。'
  },

  // -------------------- V17 CROSS-SYSTEM VALUE CHAIN: LABYRINTH RELICS, FORAGE, FARM & CARAVAN GOODS --------------------
  labyrinth_core_relic_unidentified: {
    id: 'labyrinth_core_relic_unidentified',
    name: '《蒙尘封蜡迷宫秘宝匣（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    supplyChainOrigin: 'labyrinth_treasure',
    rarity: 'rare',
    icon: VECTOR_ICONS.ELDRITCH,
    baseValue: 160,
    stackable: true,
    appraisalPool: [
      'identified_astral_astrolabe_relic',
      'identified_elder_dragon_heartstone',
      'armor_set_starfall_magister',
      'dwarven_flintlock_arquebus'
    ],
    lore: '自深井迷宫深层石室带出的铅封古匣，需交由古遗迹奇物鉴定师破译真容。'
  },
  ruin_sealed_astrolabe_unidentified: {
    id: 'ruin_sealed_astrolabe_unidentified',
    name: '《古墓青铜星轨残盘（未鉴定）》',
    slot: 'material',
    category: 'unidentified_relic',
    supplyChainOrigin: 'ancient_ruin',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 110,
    stackable: true,
    appraisalPool: [
      'identified_astral_astrolabe_relic',
      'split_crown_forged_amulet',
      'morningstar_suncrest_halberd'
    ],
    lore: '覆满铜绿与泥垢的古代机械圆盘，经专业清洗鉴定后往往价值连城。'
  },
  identified_astral_astrolabe_relic: {
    id: 'identified_astral_astrolabe_relic',
    name: '《星陨真传·赤金浑天星盘》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.CROWN,
    baseValue: 580,
    spellDcBonus: 2,
    spellAttackBonus: 1,
    initiativeBonus: 2,
    setId: 'set_starfall_astrolabe_magister',
    lore: '经奇物鉴定师拂去千年铜锈后显露真容的古代星盘，佩戴者举手投足皆契合星轨律动。'
  },
  identified_elder_dragon_heartstone: {
    id: 'identified_elder_dragon_heartstone',
    name: '《太古龙骸余烬晶核》',
    slot: 'relic',
    category: 'relic',
    supplyChainOrigin: 'appraised_artifact',
    rarity: 'legendary',
    icon: VECTOR_ICONS.FIREBALL,
    baseValue: 640,
    acBonus: 1,
    attackBonus: 2,
    damageBonus: 2,
    resistances: ['Fire'],
    setId: 'set_greystar_orichalcum_champion',
    lore: '鉴定确认产自巨神古战场的古龙心脉结晶，蕴藏澎湃不息的锻钢热流。'
  },
  sunbend_golden_saffron_bale: {
    id: 'sunbend_golden_saffron_bale',
    name: '《向阳农庄·金星藏红花捆》',
    slot: 'material',
    category: 'trade_commodity',
    supplyChainOrigin: 'homestead_harvest',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.POTION,
    baseValue: 125,
    stackable: true,
    lore: '向阳河湾农庄温室精耕收获的金星香料作物，深受各大盟邦药师与游方货郎追捧。'
  },
  homestead_aged_goat_cheese_wheel: {
    id: 'homestead_aged_goat_cheese_wheel',
    name: '《河湾牧场·窖藏高山羊酪轮》',
    slot: 'material',
    category: 'trade_commodity',
    supplyChainOrigin: 'homestead_harvest',
    rarity: 'common',
    icon: VECTOR_ICONS.PACK,
    baseValue: 68,
    stackable: true,
    lore: '满羁绊高山绒羊鲜奶凝制并经地窖熟化的金黄奶酪轮，是边塞军需官大宗采购的耐储军粮。'
  },
  wild_frostpine_amber_resin: {
    id: 'wild_frostpine_amber_resin',
    name: '《霜松古林·千年凝脂琥珀》',
    slot: 'material',
    category: 'trade_commodity',
    supplyChainOrigin: 'wild_forage',
    rarity: 'uncommon',
    icon: VECTOR_ICONS.POTION,
    baseValue: 95,
    stackable: true,
    lore: '野外采集自北境千年霜松树干裂隙的澄黄琥珀树脂，是炼金防爆涂层的核心原料。'
  },
  creature_den_wyvern_scale: {
    id: 'creature_den_wyvern_scale',
    name: '《霜脊巢穴·双足飞龙坚鳞》',
    slot: 'material',
    category: 'trade_commodity',
    supplyChainOrigin: 'creature_den',
    rarity: 'rare',
    icon: VECTOR_ICONS.SHIELD,
    baseValue: 185,
    stackable: true,
    lore: '深入野外立体生物巢穴收集的成年双足飞龙背鳞，轻若柳木却坚胜冷铁。'
  },
  dune_caravan_spice_coffer: {
    id: 'dune_caravan_spice_coffer',
    name: '《瀚海商路·龙涎香与胡椒锦匣》',
    slot: 'material',
    category: 'trade_commodity',
    supplyChainOrigin: 'caravan_specialty',
    rarity: 'rare',
    icon: VECTOR_ICONS.PACK,
    baseValue: 260,
    stackable: true,
    lore: '双峰重装驼队跨越大漠运抵长湾海岸的高溢价远方香料锦匣，跨城行商获利颇丰。'
  },
  bactrian_camel_heavy_saddle_deed: {
    id: 'bactrian_camel_heavy_saddle_deed',
    name: '《瀚海双峰重装驮驼鞍具契卷》',
    slot: 'relic',
    category: 'mount_gear',
    supplyChainOrigin: 'neutral_enclave_barter',
    rarity: 'legendary',
    icon: VECTOR_ICONS.PACK,
    baseValue: 620,
    carryCapacityBonusKg: 105,
    moveSpeedBonus: 0.5,
    setId: 'set_dune_caravan_nomad_scale',
    lore: '瀚海驼铃盟秘授的双峰重装驮鞍契卷，启用后为远征商队提供高达 105 千克的大宗行囊负重上限。'
  }
});

export const MERCHANT_SPECIALIZATION_LINEAGES = Object.freeze({
  kingdom_guild_quartermaster: Object.freeze({
    id: 'kingdom_guild_quartermaster',
    nameZh: '王国行会军需官',
    refreshCadenceDays: 2,
    preferredSupplyOrigins: ['homestead_harvest', 'caravan_specialty'],
    originSellBonusMultiplier: 1.12,
    supportsBarter: true,
    supportsRelicAppraisal: false,
  }),
  neutral_enclave_treasure_broker: Object.freeze({
    id: 'neutral_enclave_treasure_broker',
    nameZh: '中立盟邦镇寨秘宝商',
    refreshCadenceDays: 3,
    preferredSupplyOrigins: ['creature_den', 'wild_forage', 'homestead_harvest'],
    originSellBonusMultiplier: 1.16,
    supportsBarter: true,
    supportsRelicAppraisal: false,
  }),
  ancient_relic_appraiser: Object.freeze({
    id: 'ancient_relic_appraiser',
    nameZh: '古遗迹奇物鉴定师',
    refreshCadenceDays: 3,
    preferredSupplyOrigins: ['labyrinth_treasure', 'ancient_ruin', 'appraised_artifact'],
    originSellBonusMultiplier: 1.22,
    supportsBarter: true,
    supportsRelicAppraisal: true,
    appraisalFeeSilver: 45,
  }),
  wandering_peddler: Object.freeze({
    id: 'wandering_peddler',
    nameZh: '四方游方货郎',
    refreshCadenceDays: 1,
    preferredSupplyOrigins: ['homestead_harvest', 'wild_forage', 'caravan_specialty'],
    originSellBonusMultiplier: 1.15,
    supportsBarter: true,
    supportsRelicAppraisal: false,
    roamingStops: [
      'anchor_mill_gorge',
      'anchor_high_town',
      'anchor_faction_keep',
      'enclave_greyharbor_dock',
      'enclave_dune_oasis_bazaar',
      'enclave_starfall_terrace',
    ],
  }),
  dungeon_underground_peddler: Object.freeze({
    id: 'dungeon_underground_peddler',
    nameZh: '迷宫地下奇货游商',
    refreshCadenceDays: 1,
    preferredSupplyOrigins: ['labyrinth_treasure', 'ancient_ruin', 'appraised_artifact'],
    originSellBonusMultiplier: 1.24,
    supportsBarter: true,
    supportsRelicAppraisal: true,
    appraisalFeeSilver: 38,
  }),
});

export const REPUTATION_DISCOUNT_TIERS = Object.freeze([
  Object.freeze({ tierId: 'hostile_embargo', nameZh: '敌视戒严', minRep: -100, maxRep: -36, buyMultiplier: 1.42, sellMultiplier: 0.26, unlocksEnclaveVault: false }),
  Object.freeze({ tierId: 'wary_stranger', nameZh: '冷淡疏离', minRep: -35, maxRep: -6, buyMultiplier: 1.24, sellMultiplier: 0.36, unlocksEnclaveVault: false }),
  Object.freeze({ tierId: 'neutral_wayfarer', nameZh: '中立行客', minRep: -5, maxRep: 24, buyMultiplier: 1.12, sellMultiplier: 0.44, unlocksEnclaveVault: false }),
  Object.freeze({ tierId: 'cordial_factor', nameZh: '友善通商', minRep: 25, maxRep: 54, buyMultiplier: 0.98, sellMultiplier: 0.52, unlocksEnclaveVault: true }),
  Object.freeze({ tierId: 'honored_ally', nameZh: '崇敬盟友', minRep: 55, maxRep: 79, buyMultiplier: 0.88, sellMultiplier: 0.60, unlocksEnclaveVault: true }),
  Object.freeze({ tierId: 'sworn_covenant', nameZh: '生死契盟', minRep: 80, maxRep: 100, buyMultiplier: 0.78, sellMultiplier: 0.66, unlocksEnclaveVault: true }),
]);

export function resolveReputationDiscountTier(reputation = 0) {
  const rep = Math.max(-100, Math.min(100, Math.round(Number(reputation) || 0)));
  for (let i = REPUTATION_DISCOUNT_TIERS.length - 1; i >= 0; i--) {
    const t = REPUTATION_DISCOUNT_TIERS[i];
    if (rep >= t.minRep) return t;
  }
  return REPUTATION_DISCOUNT_TIERS[2];
}

export const FACTION_LEGENDARY_SET_BONUSES_V17 = Object.freeze({
  set_morningstar_suncrest_paladin: Object.freeze({ setId: 'set_morningstar_suncrest_paladin', nameZh: '晨星耀金圣卫共鸣', cloakCrestId: 'sun_star', twoPiece: { acBonus: 1, attackBonus: 1, damageBonus: 2 }, fullAwakening: { acBonus: 2, attackBonus: 2, damageBonus: 3, resistances: ['Radiant'] } }),
  set_copperanvil_runeforge_ironclad: Object.freeze({ setId: 'set_copperanvil_runeforge_ironclad', nameZh: '铜砧冷锻青纹银共鸣', cloakCrestId: 'anvil_hammer', twoPiece: { acBonus: 1, damageBonus: 2 }, fullAwakening: { acBonus: 2, attackBonus: 1, damageBonus: 4, resistances: ['Fire'] } }),
  set_emeraldbough_sylvan_warden: Object.freeze({ setId: 'set_emeraldbough_sylvan_warden', nameZh: '翠枝古橡游侠共鸣', cloakCrestId: 'sylvan_leaf', twoPiece: { attackBonus: 1, moveSpeedBonus: 0.75 }, fullAwakening: { attackBonus: 2, damageBonus: 2, initiativeBonus: 2, moveSpeedBonus: 1.5 } }),
  set_ironthorn_obsidian_vanguard: Object.freeze({ setId: 'set_ironthorn_obsidian_vanguard', nameZh: '铁荆玄铁破阵共鸣', cloakCrestId: 'thorn_chevron', twoPiece: { attackBonus: 1, damageBonus: 2 }, fullAwakening: { acBonus: 1, attackBonus: 2, damageBonus: 4 } }),
  set_greyharbor_freeport_corsair: Object.freeze({ setId: 'set_greyharbor_freeport_corsair', nameZh: '灰港海狼火铳共鸣', cloakCrestId: 'anchor_compass', twoPiece: { attackBonus: 1, initiativeBonus: 2 }, fullAwakening: { acBonus: 1, attackBonus: 2, damageBonus: 3, initiativeBonus: 3 } }),
  set_sunkenbell_vigil_inquisitor: Object.freeze({ setId: 'set_sunkenbell_vigil_inquisitor', nameZh: '沉钟古铜守夜共鸣', cloakCrestId: 'sunken_bell', twoPiece: { acBonus: 1, spellDcBonus: 1 }, fullAwakening: { acBonus: 2, spellDcBonus: 2, resistances: ['Necrotic'] } }),
  set_dune_caravan_nomad_scale: Object.freeze({ setId: 'set_dune_caravan_nomad_scale', nameZh: '瀚海沙金驼铃共鸣', cloakCrestId: 'caravan_camel', twoPiece: { acBonus: 1, moveSpeedBonus: 0.75 }, fullAwakening: { acBonus: 2, attackBonus: 2, moveSpeedBonus: 1.25, resistances: ['Fire'] } }),
  set_frostspine_highland_stalker: Object.freeze({ setId: 'set_frostspine_highland_stalker', nameZh: '霜脊寒铁猎龙共鸣', cloakCrestId: 'frost_horn', twoPiece: { damageBonus: 2 }, fullAwakening: { acBonus: 1, attackBonus: 2, damageBonus: 3, resistances: ['Cold'] } }),
  set_starfall_astrolabe_magister: Object.freeze({ setId: 'set_starfall_astrolabe_magister', nameZh: '星陨浑仪秘法共鸣', cloakCrestId: 'astrolabe_ring', twoPiece: { spellDcBonus: 1, spellAttackBonus: 1 }, fullAwakening: { acBonus: 1, spellDcBonus: 2, spellAttackBonus: 2, initiativeBonus: 2 } }),
  set_ashen_alchemist_guild_vest: Object.freeze({ setId: 'set_ashen_alchemist_guild_vest', nameZh: '灰燧铆铜匠师共鸣', cloakCrestId: 'alembic_flask', twoPiece: { acBonus: 1, attackBonus: 1 }, fullAwakening: { acBonus: 2, attackBonus: 2, resistances: ['Fire', 'Acid'] } }),
  set_greystar_orichalcum_champion: Object.freeze({ setId: 'set_greystar_orichalcum_champion', nameZh: '灰星奥哈钢王牌共鸣', cloakCrestId: 'greystar_swords', twoPiece: { acBonus: 1, attackBonus: 1, damageBonus: 1 }, fullAwakening: { acBonus: 2, attackBonus: 2, damageBonus: 3 } }),
  set_cinder_crown_quenched_sovereign: Object.freeze({ setId: 'set_cinder_crown_quenched_sovereign', nameZh: '余烬熄冕王卫共鸣', cloakCrestId: 'cinder_crown', twoPiece: { acBonus: 1, damageBonus: 2 }, fullAwakening: { acBonus: 2, attackBonus: 2, damageBonus: 3, resistances: ['Fire'] } }),
});

export const BARTER_EXCHANGE_RECIPES = Object.freeze([
  Object.freeze({
    recipeId: 'barter_camel_heavy_saddle',
    merchantLineage: 'neutral_enclave_treasure_broker',
    factionId: 'enclave_dune_caravan',
    minReputation: 15,
    requiredItems: [
      { itemId: 'sunbend_golden_saffron_bale', quantity: 2 },
      { itemId: 'homestead_aged_goat_cheese_wheel', quantity: 2 },
      { itemId: 'raw_cold_iron_ingot', quantity: 2 },
    ],
    rewardItemId: 'bactrian_camel_heavy_saddle_deed',
    rewardQuantity: 1,
    descZh: '以农庄金星藏红花、窖藏羊酪与生冷铁锭换取瀚海双峰重装驮驼鞍具契卷（+105kg 负重）。',
  }),
  Object.freeze({
    recipeId: 'barter_dwarven_flintlock_arquebus',
    merchantLineage: 'neutral_enclave_treasure_broker',
    factionId: 'enclave_greyharbor_freeport',
    minReputation: 10,
    requiredItems: [
      { itemId: 'raw_cold_iron_ingot', quantity: 3 },
      { itemId: 'wild_frostpine_amber_resin', quantity: 2 },
    ],
    rewardItemId: 'dwarven_flintlock_arquebus',
    rewardQuantity: 1,
    descZh: '以北境冷铁锭与霜松凝脂琥珀向灰港海商换取铜砧八棱冷铁燧发火铳。',
  }),
  Object.freeze({
    recipeId: 'barter_frostspine_stalker_armor',
    merchantLineage: 'neutral_enclave_treasure_broker',
    factionId: 'enclave_frostspine_hunters',
    minReputation: 20,
    requiredItems: [
      { itemId: 'creature_den_wyvern_scale', quantity: 2 },
      { itemId: 'wild_frostpine_amber_resin', quantity: 1 },
    ],
    rewardItemId: 'armor_set_frostspine_stalker',
    rewardQuantity: 1,
    descZh: '以巢穴双足飞龙坚鳞与霜松琥珀向霜脊猎龙寨易物换取寒铁狼裘猎甲。',
  }),
  Object.freeze({
    recipeId: 'barter_quartermaster_morningstar_plate',
    merchantLineage: 'kingdom_guild_quartermaster',
    factionId: 'border_wardens',
    minReputation: 25,
    requiredItems: [
      { itemId: 'dune_caravan_spice_coffer', quantity: 1 },
      { itemId: 'homestead_aged_goat_cheese_wheel', quantity: 3 },
      { itemId: 'counterfeit_royal_wax_seal', quantity: 1 },
    ],
    rewardItemId: 'armor_set_morningstar_paladin',
    rewardQuantity: 1,
    descZh: '以商队香料锦匣、牧场军粮羊酪与缴获伪印残片向军需官申领晨星耀金圣卫全身铠。',
  }),
]);

export const VALUE_CHAIN_PRODUCE_RATES = Object.freeze({
  labyrinth_treasure: Object.freeze({ labelZh: '迷宫深层秘宝', silverPerUnit: 165, voucherPoints: 4 }),
  ancient_ruin: Object.freeze({ labelZh: '古遗迹封蜡奇物', silverPerUnit: 140, voucherPoints: 3 }),
  creature_den: Object.freeze({ labelZh: '野外生物巢穴猎获', silverPerUnit: 155, voucherPoints: 3 }),
  wild_forage: Object.freeze({ labelZh: '荒野山林采集素材', silverPerUnit: 88, voucherPoints: 2 }),
  homestead_harvest: Object.freeze({ labelZh: '向阳农庄牧场收获', silverPerUnit: 96, voucherPoints: 2 }),
  caravan_specialty: Object.freeze({ labelZh: '跨邦商队特产货箱', silverPerUnit: 215, voucherPoints: 5 }),
});

/**
 * 12 Regional & Specialized Merchants across Kingdom Guild Quartermasters,
 * Six Neutral Enclave Treasure Brokers, Ancient Ruin Relic Appraiser & Wandering Peddler
 */
export const MERCHANT_CATALOG = Object.freeze({
  merchant_durgan_smith: {
    id: 'merchant_durgan_smith',
    lineageId: 'kingdom_guild_quartermaster',
    name: '铁砧炉主德尔甘',
    title: '碎石峡谷冷铁匠师',
    anchorId: 'anchor_mill_gorge',
    poiId: 'poi_blacksmith_forge',
    factionId: 'wayfarer_guild',
    icon: VECTOR_ICONS.ANVIL,
    goldReserve: 680,
    greeting: '风箱还没停，冷铁就断不了脊梁。要挑趁手的破甲家伙，还是把手头捡来的矿渣折成现银？',
    stock: [
      { itemId: 'cold_iron_armorbreaker_longsword', quantity: 2 },
      { itemId: 'gorge_iron_handaxe', quantity: 4 },
      { itemId: 'ashforged_greatsword', quantity: 1 },
      { itemId: 'ravencrown_nightwatch_shield', quantity: 2 },
      { itemId: 'weathered_mercenary_leather', quantity: 3 },
      { itemId: 'quicksilver_tempered_chainmail', quantity: 1 },
      { itemId: 'alchemist_fire_flask', quantity: 5 },
      { itemId: 'raw_cold_iron_ingot', quantity: 6 },
      { itemId: 'refined_iron_pickaxe', quantity: 5 },
      { itemId: 'two_man_felling_saw', quantity: 3 },
      { itemId: 'double_grit_bluestone_whetstone', quantity: 6 },
      { itemId: 'anti_rust_blade_oil', quantity: 6 },
      { itemId: 'carpenter_roofing_toolbox', quantity: 3 },
      { itemId: 'woodsman_broadaxe', quantity: 2 },
      { itemId: 'spiked_flail', quantity: 2 },
      { itemId: 'throwing_hatchet', quantity: 4 },
      { itemId: 'iron_rimmed_buckler', quantity: 3 },
      { itemId: 'cured_oxhide', quantity: 6 }
    ]
  },
  merchant_vera_apothecary: {
    id: 'merchant_vera_apothecary',
    lineageId: 'neutral_enclave_treasure_broker',
    name: '鸦羽药师薇拉',
    title: '鸦冠高城秘药与卷轴商',
    anchorId: 'anchor_high_town',
    poiId: 'poi_crow_apothecary',
    factionId: 'wayfarer_guild',
    icon: VECTOR_ICONS.POTION,
    goldReserve: 820,
    greeting: '城墙外的雨带着水银腥气，喝口止血露再上路吧。若是看得懂高环羊皮卷，柜台暗格里也有真货。',
    stock: [
      { itemId: 'potion_of_healing', quantity: 8 },
      { itemId: 'potion_of_greater_healing', quantity: 4 },
      { itemId: 'elixir_of_hill_giant_strength', quantity: 3 },
      { itemId: 'potion_of_speed', quantity: 2 },
      { itemId: 'alchemist_fire_flask', quantity: 6 },
      { itemId: 'scroll_misty_step_lv2', quantity: 3 },
      { itemId: 'scroll_speak_with_dead', quantity: 2 },
      { itemId: 'starweave_arcanist_vestment', quantity: 1 },
      { itemId: 'quicksilver_eye_brooch', quantity: 1 },
      { itemId: 'linen_hemostatic_bandage', quantity: 16 },
      { itemId: 'hundred_herb_poultice', quantity: 8 },
      { itemId: 'bamboo_charcoal_antidote_powder', quantity: 8 },
      { itemId: 'mugwort_insect_repellent_sachet', quantity: 6 },
      { itemId: 'empty_glass_apothecary_vial', quantity: 12 }
    ]
  },
  merchant_valens_quartermaster: {
    id: 'merchant_valens_quartermaster',
    lineageId: 'kingdom_guild_quartermaster',
    name: '白银军需官瓦伦斯',
    title: '白银守望军塞军械总管',
    anchorId: 'anchor_faction_keep',
    poiId: 'poi_silverwatch_hall',
    factionId: 'border_wardens',
    icon: VECTOR_ICONS.SHIELD,
    goldReserve: 950,
    greeting: '军塞只把精钢配发给敢去南峡拔除伪印哨卡的盟友。若有巡林卫声望背书，军需价目好商量。',
    stock: [
      { itemId: 'silverwatch_heavy_crossbow', quantity: 3 },
      { itemId: 'frostpine_recurve_bow', quantity: 2 },
      { itemId: 'whispering_quicksilver_rapier', quantity: 1 },
      { itemId: 'silverwatch_tower_aegis', quantity: 1 },
      { itemId: 'frostpine_ranger_brigandine', quantity: 2 },
      { itemId: 'thundercliff_iron_boots', quantity: 1 },
      { itemId: 'gorge_smuggler_cloak', quantity: 2 },
      { itemId: 'scroll_fireball_lv3', quantity: 1 },
      { itemId: 'potion_of_greater_healing', quantity: 4 },
      { itemId: 'duelist_rapier', quantity: 2 },
      { itemId: 'steel_halberd', quantity: 2 },
      { itemId: 'bec_de_corbin', quantity: 2 },
      { itemId: 'hand_crossbow', quantity: 2 },
      { itemId: 'yew_hunting_bow', quantity: 2 },
      { itemId: 'pavise_tower_shield', quantity: 2 },
      { itemId: 'linen_hemostatic_bandage', quantity: 12 }
    ]
  },
  merchant_blind_pilgrim: {
    id: 'merchant_blind_pilgrim',
    name: '盲眼朝圣行商奥尔温',
    title: '沉钟地宫圣遗物看守人',
    anchorId: 'anchor_sunken_abbey',
    poiId: 'poi_scholar_camp',
    factionId: 'sunken_bell_abbey',
    icon: VECTOR_ICONS.SCROLL,
    goldReserve: 760,
    greeting: '双目虽盲，却听得清谁身上的银币沾着裂冠邪火，谁又怀着替沉钟亡魂鸣冤的诚意。',
    stock: [
      { itemId: 'sunken_bell_silver_mace', quantity: 1 },
      { itemId: 'starash_channeling_staff', quantity: 1 },
      { itemId: 'abbey_bell_censer', quantity: 2 },
      { itemId: 'sunken_abbey_vigil_halfplate', quantity: 1 },
      { itemId: 'bell_ward_copper_ring', quantity: 2 },
      { itemId: 'blind_pilgrim_rosary', quantity: 1 },
      { itemId: 'split_crown_forged_amulet', quantity: 1 },
      { itemId: 'scroll_speak_with_dead', quantity: 3 },
      { itemId: 'scroll_lightning_bolt_lv3', quantity: 2 }
    ],
    lineageId: 'neutral_enclave_treasure_broker',
    rotatingPool: ['sunken_abbey_vigil_halfplate', 'abbey_bell_censer', 'ruin_sealed_astrolabe_unidentified']
  },
  merchant_morningstar_commissary: {
    id: 'merchant_morningstar_commissary',
    name: '王冠总军需官赫克托',
    title: '晨辉王都行会与禁卫军需总管',
    lineageId: 'kingdom_guild_quartermaster',
    anchorId: 'v11_settlement_kingdom_morningstar_grand_city_1',
    poiId: 'poi_royal_quartermaster',
    factionId: 'kingdom_morningstar',
    icon: VECTOR_ICONS.CROWN,
    goldReserve: 1650,
    greeting: '四大王国的军械库只向立下讨伐战功或运来紧缺军粮香料的行会团敞开。',
    stock: [
      { itemId: 'morningstar_suncrest_halberd', quantity: 2 },
      { itemId: 'copperanvil_runeforge_warhammer', quantity: 1 },
      { itemId: 'armor_set_morningstar_paladin', quantity: 1, minRepRequired: 25 },
      { itemId: 'armor_set_copperanvil_ironclad', quantity: 1, minRepRequired: 25 },
      { itemId: 'armor_set_ironthorn_vanguard', quantity: 1, minRepRequired: 25 },
      { itemId: 'armor_set_greystar_orichalcum', quantity: 1, minRepRequired: 45 },
      { itemId: 'potion_of_greater_healing', quantity: 6 }
    ],
    rotatingPool: ['ashforged_greatsword', 'silverwatch_tower_aegis', 'armor_set_emeraldbough_warden']
  },
  merchant_greyharbor_corsair_factor: {
    id: 'merchant_greyharbor_corsair_factor',
    name: '海狼掌柜洛伦佐',
    title: '灰港自由盟镇寨军火秘宝商',
    lineageId: 'neutral_enclave_treasure_broker',
    anchorId: 'enclave_greyharbor_dock',
    poiId: 'poi_freeport_arsenal',
    factionId: 'enclave_greyharbor_freeport',
    icon: VECTOR_ICONS.CROSSBOW,
    goldReserve: 1280,
    greeting: '灰港不问出身，只认冷铁、霜松琥珀与现银。想换最新式的八棱燧发火铳？拿好货来易！',
    stock: [
      { itemId: 'greyharbor_duelist_flintlock', quantity: 3 },
      { itemId: 'dwarven_flintlock_arquebus', quantity: 1, minRepRequired: 15 },
      { itemId: 'armor_set_greyharbor_corsair', quantity: 1, minRepRequired: 20 },
      { itemId: 'dune_caravan_spice_coffer', quantity: 2 },
      { itemId: 'alchemist_fire_flask', quantity: 6 },
      { itemId: 'boarding_cutlass', quantity: 4 },
      { itemId: 'mariner_dirk', quantity: 5 },
      { itemId: 'bamboo_angler_rod', quantity: 4 },
      { itemId: 'storm_oil_lantern', quantity: 4 },
      { itemId: 'brass_monocular_spyglass', quantity: 2 },
      { itemId: 'marine_brass_sextant', quantity: 2 },
      { itemId: 'magnetic_needle_compass', quantity: 4 },
      { itemId: 'shipwright_pitch_caulking_kit', quantity: 5 },
      { itemId: 'pickled_lemon_antiscurvy_cask', quantity: 6 },
      { itemId: 'freshwater_oak_keg', quantity: 8 },
      { itemId: 'coarse_hemp_sailcloth_roll', quantity: 5 },
      { itemId: 'grappling_hemp_rope_coil', quantity: 4 }
    ],
    rotatingPool: ['whispering_quicksilver_rapier', 'potion_of_speed', 'dwarven_flintlock_arquebus']
  },
  merchant_dune_camel_caravaneer: {
    id: 'merchant_dune_camel_caravaneer',
    name: '驼铃大掌柜哈桑',
    title: '瀚海双峰驼铃盟镇寨秘宝商',
    lineageId: 'neutral_enclave_treasure_broker',
    anchorId: 'enclave_dune_oasis_bazaar',
    poiId: 'poi_camel_caravanserai',
    factionId: 'enclave_dune_caravan',
    icon: VECTOR_ICONS.PACK,
    goldReserve: 1420,
    greeting: '没有双峰重装驮驼的商队走不出百里风沙。拿你们农庄的藏红花与熟羊酪来，重装驼鞍好说！',
    stock: [
      { itemId: 'dune_caravan_spice_coffer', quantity: 4 },
      { itemId: 'nightcrow_twin_fang_daggers', quantity: 2 },
      { itemId: 'armor_set_dune_nomad_scale', quantity: 1, minRepRequired: 20 },
      { itemId: 'bactrian_camel_heavy_saddle_deed', quantity: 1, minRepRequired: 25 }
    ],
    rotatingPool: ['elixir_of_hill_giant_strength', 'dune_caravan_spice_coffer', 'sunbend_golden_saffron_bale']
  },
  merchant_frostspine_beast_trader: {
    id: 'merchant_frostspine_beast_trader',
    name: '猎龙司库乌尔芙',
    title: '霜脊猎龙古寨秘宝皮货商',
    lineageId: 'neutral_enclave_treasure_broker',
    anchorId: 'enclave_frostspine_lodge',
    poiId: 'poi_wyvern_trophy_rack',
    factionId: 'enclave_frostspine_hunters',
    icon: VECTOR_ICONS.SHIELD,
    goldReserve: 1120,
    greeting: '敢钻进双足飞龙巢穴带回完整坚鳞的猎手，就是霜脊古寨的座上宾。',
    stock: [
      { itemId: 'armor_set_frostspine_stalker', quantity: 1, minRepRequired: 20 },
      { itemId: 'frostpine_recurve_bow', quantity: 2 },
      { itemId: 'creature_den_wyvern_scale', quantity: 3 },
      { itemId: 'wild_frostpine_amber_resin', quantity: 4 }
    ],
    rotatingPool: ['copperanvil_runeforge_warhammer', 'elixir_of_hill_giant_strength']
  },
  merchant_starfall_astrolabe_curator: {
    id: 'merchant_starfall_astrolabe_curator',
    name: '星轨司书塞拉斯',
    title: '星陨观星秘法院镇寨秘宝商',
    lineageId: 'neutral_enclave_treasure_broker',
    anchorId: 'enclave_starfall_terrace',
    poiId: 'poi_astrolabe_vault',
    factionId: 'enclave_starfall_observatory',
    icon: VECTOR_ICONS.SCROLL,
    goldReserve: 1340,
    greeting: '星轨早已预言远征者携古墓残盘而来。若得观星院信赖，浑仪秘法长袍亦可授汝。',
    stock: [
      { itemId: 'armor_set_starfall_magister', quantity: 1, minRepRequired: 25 },
      { itemId: 'starash_channeling_staff', quantity: 1 },
      { itemId: 'scroll_lightning_bolt_lv3', quantity: 3 },
      { itemId: 'scroll_fireball_lv3', quantity: 3 },
      { itemId: 'abyssal_obsidian_shard', quantity: 3 },
      { itemId: 'aether_crystal', quantity: 4 }
    ],
    rotatingPool: ['scroll_misty_step_lv2', 'identified_astral_astrolabe_relic']
  },
  merchant_ashen_alchemist_factor: {
    id: 'merchant_ashen_alchemist_factor',
    name: '灰燧炉长格里姆',
    title: '灰燧炼金工匠盟镇寨秘宝商',
    lineageId: 'neutral_enclave_treasure_broker',
    anchorId: 'enclave_ashen_kilns',
    poiId: 'poi_alembic_depot',
    factionId: 'enclave_ashen_alchemists',
    icon: VECTOR_ICONS.POTION,
    goldReserve: 1190,
    greeting: '霜松琥珀、银汞炉渣和黑曜棱晶，全按公道高价收！防爆皮铠与火油瓶管够！',
    stock: [
      { itemId: 'armor_set_ashen_alchemist', quantity: 1, minRepRequired: 20 },
      { itemId: 'alchemist_fire_flask', quantity: 10 },
      { itemId: 'potion_of_speed', quantity: 4 },
      { itemId: 'quicksilver_slag_vial', quantity: 5 }
    ],
    rotatingPool: ['greyharbor_duelist_flintlock', 'potion_of_greater_healing']
  },
  merchant_solon_relic_appraiser: {
    id: 'merchant_solon_relic_appraiser',
    name: '博古鉴真师索伦',
    title: '古遗迹与迷宫奇物首席鉴定师',
    lineageId: 'ancient_relic_appraiser',
    anchorId: 'anchor_high_town',
    poiId: 'poi_antiquarian_study',
    factionId: 'wayfarer_guild',
    icon: VECTOR_ICONS.ELDRITCH,
    goldReserve: 1800,
    greeting: '迷宫深层与沉钟古墓带出的铅封奇物切莫当废铜贱卖！老夫替你刮去封蜡，是传世星盘还是龙心晶核一验便知。',
    stock: [
      { itemId: 'ruin_sealed_astrolabe_unidentified', quantity: 2 },
      { itemId: 'labyrinth_core_relic_unidentified', quantity: 1 },
      { itemId: 'identified_astral_astrolabe_relic', quantity: 1, minRepRequired: 30 },
      { itemId: 'scroll_speak_with_dead', quantity: 4 }
    ],
    rotatingPool: ['identified_elder_dragon_heartstone', 'split_crown_forged_amulet', 'labyrinth_core_relic_unidentified']
  },
  merchant_bramble_wandering_peddler: {
    id: 'merchant_bramble_wandering_peddler',
    name: '摇铃游方货郎荆棘叔',
    title: '跨邦巡回百货奇珍行脚商',
    lineageId: 'wandering_peddler',
    anchorId: 'anchor_mill_gorge',
    poiId: 'poi_roadside_peddler_cart',
    factionId: 'wayfarer_guild',
    icon: VECTOR_ICONS.PACK,
    goldReserve: 920,
    greeting: '铜铃一响，南北奇货开箱！农庄种出的藏红花、山里采的松脂琥珀都能抵银子换稀罕百货喽！',
    stock: [
      { itemId: 'potion_of_healing', quantity: 6 },
      { itemId: 'wild_frostpine_amber_resin', quantity: 3 },
      { itemId: 'sunbend_golden_saffron_bale', quantity: 2 },
      { itemId: 'homestead_aged_goat_cheese_wheel', quantity: 4 },
      { itemId: 'ruin_sealed_astrolabe_unidentified', quantity: 1 },
      { itemId: 'greyharbor_duelist_flintlock', quantity: 1 },
      { itemId: 'oak_quarterstaff', quantity: 3 },
      { itemId: 'boar_hunting_spear', quantity: 2 },
      { itemId: 'shepherd_sling', quantity: 4 },
      { itemId: 'pitch_pine_torch', quantity: 10 },
      { itemId: 'curved_reaping_sickle', quantity: 4 },
      { itemId: 'fine_mesh_bug_net', quantity: 4 },
      { itemId: 'hunter_spring_snare_trap', quantity: 4 },
      { itemId: 'oilcloth_camping_tent_roll', quantity: 3 },
      { itemId: 'flint_and_steel_tinderbox', quantity: 6 },
      { itemId: 'dried_beef_pet_bait_jerky', quantity: 8 },
      { itemId: 'smoked_salmon_cat_treats', quantity: 8 },
      { itemId: 'woven_bamboo_fish_creel', quantity: 4 },
      { itemId: 'camphor_moistureproof_chest', quantity: 2 },
      { itemId: 'shopfront_crimson_pennant_cloth', quantity: 3 },
      { itemId: 'wax_sealed_blank_contract_parchment', quantity: 6 },
      { itemId: 'brass_merchant_abacus', quantity: 2 },
      { itemId: 'fiber_retted_flax_tow', quantity: 8 }
    ],
    rotatingPool: [
      'dune_caravan_spice_coffer',
      'nightcrow_twin_fang_daggers',
      'labyrinth_core_relic_unidentified',
      'potion_of_speed',
      'armor_set_emeraldbough_warden',
      'spatial_storage_pouch_tier1',
      'return_wing_feather_talisman'
    ]
  },
  merchant_labyrinth_owl_peddler: {
    id: 'merchant_labyrinth_owl_peddler',
    name: '迷宫地下游商「夜枭」席德',
    title: '深层安全屋次元奇货与秘传卷轴商',
    lineageId: 'dungeon_underground_peddler',
    anchorId: 'anchor_sunken_abbey',
    poiId: 'poi_labyrinth_safe_room_bazaar',
    factionId: 'wayfarer_guild',
    icon: VECTOR_ICONS.POUCH,
    goldReserve: 2600,
    greeting: '嘘——别把走廊里的活动铠甲引过来。次元收纳袋、归还翼羽、隔音耳罩，还有前代异界旅人留下的秘传食谱契卷，只要魔石管够通通好说！',
    stock: [
      { itemId: 'spatial_storage_pouch_tier1', quantity: 2 },
      { itemId: 'spatial_storage_pouch_tier2', quantity: 1 },
      { itemId: 'spatial_storage_pouch_tier3', quantity: 1, minRepRequired: 20 },
      { itemId: 'return_wing_feather_talisman', quantity: 6 },
      { itemId: 'mandrake_soundproof_earmuffs', quantity: 2 },
      { itemId: 'appraisal_monocle_lens', quantity: 2 },
      { itemId: 'cockatrice_mirror_buckler', quantity: 1 },
      { itemId: 'portable_camp_iron_pot_kit', quantity: 2 },
      { itemId: 'slime_solvent_oil', quantity: 6 },
      { itemId: 'holy_purification_salt', quantity: 8 },
      { itemId: 'mana_condenser_flask', quantity: 4 },
      { itemId: 'scroll_isekai_spatial_expansion_stitch', quantity: 2 },
      { itemId: 'scroll_isekai_familiar_slime_pact', quantity: 2 },
      { itemId: 'scroll_isekai_safe_zone_ward_chalk', quantity: 4 },
      { itemId: 'scroll_isekai_cockatrice_sashimi_recipe', quantity: 2 },
      { itemId: 'scroll_isekai_dragon_steak_flambe_recipe', quantity: 1 },
      { itemId: 'scroll_isekai_weapon_core_inlay_manual', quantity: 2 },
      { itemId: 'scroll_isekai_true_sight_appraisal_tome', quantity: 1 },
      { itemId: 'scroll_isekai_black_market_vip_writ', quantity: 1 }
    ],
    rotatingPool: [
      'unappraised_relic_mossy_pocketwatch',
      'unappraised_relic_kana_blackiron_ring',
      'unappraised_relic_rusted_broken_holy_blade',
      'unappraised_relic_charred_cookbook_manuscript',
      'mimic_detection_tuning_fork'
    ]
  }
});

/**
 * 16 Hidden 3D Treasure Chests & Ancient Sarcophagi across all 6 World Anchors
 */
export const WORLD_TREASURE_CONTAINERS = Object.freeze([
  // 1-3: anchor_mill_gorge (碎石水车峡谷)
  {
    id: 'chest_mill_sluice_smuggler',
    name: '水车泻槽走私铁箱',
    containerType: 'chest',
    anchorId: 'anchor_mill_gorge',
    position: { x: -17.0, y: 5.8, z: -7.5 },
    tier: 1,
    lockDC: 11,
    trapDC: 0,
    guaranteedItemIds: ['raw_cold_iron_ingot']
  },
  {
    id: 'chest_mill_watch_ruin_cache',
    name: '断垣瞭望台巡林军械匣',
    containerType: 'chest',
    anchorId: 'anchor_mill_gorge',
    position: { x: -16.5, y: 9.6, z: -20.2 },
    tier: 2,
    lockDC: 13,
    trapDC: 0,
    guaranteedItemIds: ['frostpine_recurve_bow']
  },
  {
    id: 'chest_mill_inn_cellar_strongbox',
    name: '橡木桶地窖暗锁钱箱',
    containerType: 'chest',
    anchorId: 'anchor_mill_gorge',
    position: { x: 19.8, y: 3.5, z: -3.2 },
    tier: 2,
    lockDC: 14,
    trapDC: 12,
    guaranteedItemIds: ['gorge_smuggler_cloak']
  },
  // 4-6: anchor_high_town (鸦冠高城)
  {
    id: 'chest_town_battlement_armory',
    name: '南门雉堞守夜军备箱',
    containerType: 'chest',
    anchorId: 'anchor_high_town',
    position: { x: 2.5, y: 10.0, z: 31.0 },
    tier: 2,
    lockDC: 13,
    trapDC: 0,
    guaranteedItemIds: ['ravencrown_nightwatch_shield']
  },
  {
    id: 'sarcophagus_town_chapel_undercroft',
    name: '晨曦礼拜堂地下圣徒石棺',
    containerType: 'sarcophagus',
    anchorId: 'anchor_high_town',
    position: { x: 16.5, y: 5.0, z: -15.5 },
    tier: 3,
    lockDC: 0,
    trapDC: 14,
    guaranteedItemIds: ['scroll_speak_with_dead']
  },
  {
    id: 'chest_town_apothecary_vault',
    name: '鸦羽药铺秘铅药匣',
    containerType: 'chest',
    anchorId: 'anchor_high_town',
    position: { x: -19.2, y: 7.0, z: -9.5 },
    tier: 2,
    lockDC: 15,
    trapDC: 13,
    guaranteedItemIds: ['elixir_of_hill_giant_strength']
  },
  // 7-9: anchor_sunken_abbey (沉钟修道院)
  {
    id: 'sarcophagus_abbey_bellkeeper',
    name: '沉钟地宫司钟长石棺',
    containerType: 'sarcophagus',
    anchorId: 'anchor_sunken_abbey',
    position: { x: 0.5, y: 2.8, z: -14.0 },
    tier: 3,
    lockDC: 0,
    trapDC: 14,
    guaranteedItemIds: ['sunken_bell_silver_mace']
  },
  {
    id: 'sarcophagus_abbey_standing_stone_reliquary',
    name: '古环符文立石祭仪骨瓮',
    containerType: 'sarcophagus',
    anchorId: 'anchor_sunken_abbey',
    position: { x: -20.5, y: 4.0, z: 10.8 },
    tier: 3,
    lockDC: 14,
    trapDC: 15,
    guaranteedItemIds: ['starash_channeling_staff']
  },
  {
    id: 'chest_abbey_scribe_trunk',
    name: '藏经阁残卷樟木箱',
    containerType: 'chest',
    anchorId: 'anchor_sunken_abbey',
    position: { x: 17.5, y: 5.5, z: 13.5 },
    tier: 2,
    lockDC: 12,
    trapDC: 0,
    guaranteedItemIds: ['scroll_misty_step_lv2']
  },
  // 10-11: anchor_goblin_watch (地精断桥前哨)
  {
    id: 'chest_goblin_sniper_plunder',
    name: '地精高架哨塔劫掠箱',
    containerType: 'chest',
    anchorId: 'anchor_goblin_watch',
    position: { x: 1.2, y: 9.5, z: -0.8 },
    tier: 2,
    lockDC: 12,
    trapDC: 13,
    guaranteedItemIds: ['counterfeit_royal_wax_seal', 'alchemist_fire_flask']
  },
  {
    id: 'chest_goblin_bridge_munitions',
    name: '断桥跳板工兵火药匣',
    containerType: 'chest',
    anchorId: 'anchor_goblin_watch',
    position: { x: -2.4, y: 6.0, z: 1.8 },
    tier: 1,
    lockDC: 10,
    trapDC: 12,
    guaranteedItemIds: ['goblin_oil_lantern_targe']
  },
  // 12-13: anchor_faction_keep (白银守望军塞)
  {
    id: 'chest_keep_command_reliquary',
    name: '白银主堡统帅封存铁柜',
    containerType: 'chest',
    anchorId: 'anchor_faction_keep',
    position: { x: -1.5, y: 8.5, z: -13.5 },
    tier: 3,
    lockDC: 16,
    trapDC: 0,
    guaranteedItemIds: ['quicksilver_tempered_chainmail']
  },
  {
    id: 'chest_keep_parapet_supply',
    name: '军塞望楼高台箭匣',
    containerType: 'chest',
    anchorId: 'anchor_faction_keep',
    position: { x: 18.2, y: 11.5, z: 17.5 },
    tier: 2,
    lockDC: 13,
    trapDC: 0,
    guaranteedItemIds: ['silverwatch_heavy_crossbow']
  },
  // 14-16: anchor_abyss_cathedral (深渊裂冠大圣堂)
  {
    id: 'sarcophagus_abyss_nave_inquisitor',
    name: '深渊肋拱圣殿异端石棺',
    containerType: 'sarcophagus',
    anchorId: 'anchor_abyss_cathedral',
    position: { x: -6.5, y: 11.5, z: 8.5 },
    tier: 3,
    lockDC: 0,
    trapDC: 16,
    guaranteedItemIds: ['split_crown_forged_amulet']
  },
  {
    id: 'sarcophagus_abyss_east_kingguard',
    name: '裂冠王卫黑钢葬棺',
    containerType: 'sarcophagus',
    anchorId: 'anchor_abyss_cathedral',
    position: { x: 6.5, y: 11.5, z: 8.5 },
    tier: 4,
    lockDC: 17,
    trapDC: 16,
    guaranteedItemIds: ['cinder_crown_blacksteel_plate']
  },
  {
    id: 'chest_abyss_altar_arcana_coffer',
    name: '黑曜祭坛秘仪圣匣',
    containerType: 'chest',
    anchorId: 'anchor_abyss_cathedral',
    position: { x: 0.0, y: 12.5, z: -16.0 },
    tier: 4,
    lockDC: 16,
    trapDC: 17,
    guaranteedItemIds: ['potion_of_speed', 'scroll_lightning_bolt_lv3']
  }
]);

const LOOT_POOLS_BY_RARITY = Object.freeze({
  common: Object.values(ITEM_CATALOG)
    .filter((it) => it.rarity === 'common')
    .map((it) => it.id),
  uncommon: Object.values(ITEM_CATALOG)
    .filter((it) => it.rarity === 'uncommon')
    .map((it) => it.id),
  rare: Object.values(ITEM_CATALOG)
    .filter((it) => it.rarity === 'rare')
    .map((it) => it.id),
  legendary: Object.values(ITEM_CATALOG)
    .filter((it) => it.rarity === 'legendary' && it.id !== 'shattered_cinder_crown_true_seal')
    .map((it) => it.id)
});

function coerceRngRoller(seedRng) {
  if (seedRng instanceof DiceRoller) return seedRng;
  if (typeof seedRng === 'function') {
    const wrapper = new DiceRoller();
    wrapper.nextFloat = () => {
      const v = Number(seedRng());
      return Number.isFinite(v) ? Math.min(0.999999, Math.max(0, v)) : Math.random();
    };
    return wrapper;
  }
  if (seedRng && typeof seedRng.nextFloat === 'function') {
    const wrapper = new DiceRoller();
    wrapper.nextFloat = () => seedRng.nextFloat();
    return wrapper;
  }
  return new DiceRoller(seedRng ?? null);
}

/**
 * Generates randomized D&D 5e treasure chest / sarcophagus contents by tier (1..4 or rarity string)
 */
export function generateLootChestContents(tier = 1, seedRng = null, options = {}) {
  const roller = coerceRngRoller(seedRng);
  const tierMap = { common: 1, uncommon: 2, rare: 3, sarcophagus: 3, legendary: 4, boss: 4 };
  const numericTier =
    typeof tier === 'string'
      ? tierMap[tier.toLowerCase()] || 2
      : Math.min(4, Math.max(1, Math.floor(Number(tier) || 1)));

  const goldFormulas = {
    1: '3d10+12',
    2: '6d10+35',
    3: '10d12+80',
    4: '16d12+180'
  };
  const gold = roller.rollFormula(goldFormulas[numericTier]).total;

  const pickedMap = new Map();
  const addLootItem = (itemId, qty = 1) => {
    const proto = ITEM_CATALOG[itemId];
    if (!proto) return;
    const prev = pickedMap.get(itemId);
    if (prev) {
      prev.quantity += qty;
    } else {
      pickedMap.set(itemId, {
        itemId: proto.id,
        name: proto.name,
        slot: proto.slot,
        rarity: proto.rarity,
        icon: proto.icon,
        baseValue: proto.baseValue,
        quantity: qty
      });
    }
  };

  if (Array.isArray(options.guaranteedItemIds)) {
    for (const gId of options.guaranteedItemIds) {
      addLootItem(gId, 1);
    }
  }

  const pickFromPool = (rarityKey) => {
    const pool = LOOT_POOLS_BY_RARITY[rarityKey] || LOOT_POOLS_BY_RARITY.common;
    const idx = Math.floor(roller.nextFloat() * pool.length);
    return pool[Math.min(pool.length - 1, Math.max(0, idx))];
  };

  if (numericTier === 1) {
    addLootItem(pickFromPool('common'), 1);
    if (roller.nextFloat() < 0.65) addLootItem('potion_of_healing', 1);
    if (roller.nextFloat() < 0.35) addLootItem(pickFromPool('uncommon'), 1);
  } else if (numericTier === 2) {
    addLootItem(pickFromPool('uncommon'), 1);
    addLootItem(roller.nextFloat() < 0.5 ? 'alchemist_fire_flask' : 'potion_of_healing', 1);
    if (roller.nextFloat() < 0.35) addLootItem(pickFromPool('uncommon'), 1);
  } else if (numericTier === 3) {
    addLootItem(pickFromPool('rare'), 1);
    addLootItem(pickFromPool('uncommon'), 1);
    if (roller.nextFloat() < 0.6) addLootItem('potion_of_greater_healing', 1);
  } else {
    addLootItem(pickFromPool('legendary'), 1);
    addLootItem(pickFromPool('rare'), 1);
    addLootItem('potion_of_speed', 1);
  }

  const items = Array.from(pickedMap.values());
  const itemLabel = items.map((it) => `${it.name}x${it.quantity}`).join('、');

  return {
    tier: numericTier,
    gold,
    items,
    summary: `开启宝匣获得 ${gold} 枚银币与战利品：${itemLabel || '无'}。`
  };
}

/**
 * Snapshot naked baseline attributes on a character so paperdoll equipment recalculations never drift.
 */
function ensureUnitPaperdollState(unit) {
  ensureUnitProgressionFields(unit);
  if (!unit._nakedBaseStats) {
    unit._nakedBaseStats = {
      abilities: { ...unit.abilities },
      baseAC: unit.baseAC,
      baseMoveSpeed: unit.baseMoveSpeed,
      meleeWeapon: { ...unit.meleeWeapon },
      rangedWeapon: { ...unit.rangedWeapon },
      resistances: [...(unit.resistances || [])],
      innateActions: [...(unit.knownActions || [])],
      maxHp: unit.maxHp
    };
  }
  if (!unit.equipment || typeof unit.equipment !== 'object') {
    unit.equipment = {
      mainHand: null,
      offHand: null,
      armor: null,
      relic: null
    };
  }
  if (!Array.isArray(unit._equipmentGrantedSpells)) {
    unit._equipmentGrantedSpells = [];
  }
}

/**
 * Recomputes a unit's real weapon damage, attack bonus, AC, spell save DC bonus,
 * resistances, movement speed, and item-granted spells from equipped items & feats!
 */
export function recomputeUnitEquipmentStats(unit) {
  if (!unit || typeof unit !== 'object') return null;
  ensureUnitPaperdollState(unit);

  const base = unit._nakedBaseStats;
  const cls = CLASSES[unit.classId] || CLASSES.fighter;

  // 1. Restore ability scores (applying active Elixir of Hill Giant Strength if active until Long Rest)
  for (const ab of ABILITIES) {
    unit.abilities[ab] = base.abilities[ab];
  }
  if (hasCondition(unit, 'elixir_giant_strength')) {
    unit.abilities.STR = Math.max(unit.abilities.STR, 19);
  }

  const dexMod = getAbilityMod(unit.abilities.DEX);

  // 2. Collect equipped items across paperdoll slots
  const equippedItems = ['mainHand', 'offHand', 'armor', 'relic']
    .map((slot) => (unit.equipment[slot] ? ITEM_CATALOG[unit.equipment[slot]] : null))
    .filter(Boolean);

  let acBonusTotal = 0;
  let attackBonusTotal = 0;
  let damageBonusTotal = 0;
  let spellDcBonusTotal = 0;
  let spellAttackBonusTotal = 0;
  let initiativeBonusTotal = 0;
  let moveSpeedBonusTotal = 0;
  let carryCapacityBonusKgTotal = 0;
  let appraisalSkillBonusTotal = Number(unit.innateAppraisalBonus) || 0;
  const resistanceSet = new Set(base.resistances || []);
  const newGrantedSpells = [];

  for (const item of equippedItems) {
    acBonusTotal += Number(item.acBonus) || 0;
    attackBonusTotal += Number(item.attackBonus) || 0;
    damageBonusTotal += Number(item.damageBonus) || 0;
    spellDcBonusTotal += Number(item.spellDcBonus) || 0;
    spellAttackBonusTotal += Number(item.spellAttackBonus) || 0;
    initiativeBonusTotal += Number(item.initiativeBonus) || 0;
    moveSpeedBonusTotal += Number(item.moveSpeedBonus) || 0;
    carryCapacityBonusKgTotal += Number(item.carryCapacityBonusKg ?? item.carryWeightBonusKg) || 0;
    appraisalSkillBonusTotal += Number(item.appraisalSkillBonus) || 0;

    if (Array.isArray(item.resistances)) {
      for (const r of item.resistances) resistanceSet.add(r);
    }
    if (item.grantedSpellId && SPELLS_AND_ACTIONS[item.grantedSpellId]) {
      newGrantedSpells.push(item.grantedSpellId);
    }
  }

  // 3. Recompute Real Armor Class (AC)
  const armorItem = unit.equipment.armor ? ITEM_CATALOG[unit.equipment.armor] : null;
  if (armorItem && typeof armorItem.baseArmorAC === 'number') {
    const allowedDex =
      armorItem.dexCap === 0 ? 0 : Math.min(dexMod, Number(armorItem.dexCap ?? 99));
    unit.baseAC = armorItem.baseArmorAC + allowedDex + acBonusTotal;
  } else {
    const nakedBase =
      cls.id === 'wizard' || cls.id === 'warlock' || cls.id === 'rogue'
        ? 12 + dexMod + (cls.id === 'wizard' ? 1 : 0)
        : base.baseAC;
    unit.baseAC = nakedBase + acBonusTotal;
  }

  // 4. Recompute MainHand / Ranged Weapons + Feat Synergy (GWM +4 / Sharpshooter +4)
  const mainItem = unit.equipment.mainHand ? ITEM_CATALOG[unit.equipment.mainHand] : null;
  const offItem = unit.equipment.offHand ? ITEM_CATALOG[unit.equipment.offHand] : null;
  const offElemental = offItem?.onHitElemental || null;

  const gwmBonus = unit.featFlags?.heavyMeleeDamageBonus || 0;
  const sharpshooterBonus = unit.featFlags?.rangedDamageBonus || 0;
  const nonMainAttackBonus =
    (Number(offItem?.attackBonus) || 0) +
    (Number(unit.equipment.relic ? ITEM_CATALOG[unit.equipment.relic]?.attackBonus : 0) || 0);
  const nonMainDamageBonus =
    (Number(offItem?.damageBonus) || 0) +
    (Number(unit.equipment.relic ? ITEM_CATALOG[unit.equipment.relic]?.damageBonus : 0) || 0);

  if (mainItem && mainItem.weaponKind === 'melee') {
    const heavyExtra = mainItem.isHeavy ? gwmBonus : 0;
    unit.meleeWeapon = {
      id: mainItem.id,
      name: mainItem.name,
      damageDice: mainItem.damageDice || base.meleeWeapon.damageDice,
      ability: mainItem.damageAbility || base.meleeWeapon.ability,
      damageType: mainItem.damageType || base.meleeWeapon.damageType,
      range: mainItem.range || base.meleeWeapon.range,
      isHeavy: Boolean(mainItem.isHeavy),
      attackBonus: (Number(mainItem.attackBonus) || 0) + nonMainAttackBonus,
      damageBonus: (Number(mainItem.damageBonus) || 0) + nonMainDamageBonus + heavyExtra,
      onHitElemental: mainItem.onHitElemental || offElemental || null
    };
    unit.rangedWeapon = {
      ...base.rangedWeapon,
      attackBonus: nonMainAttackBonus,
      damageBonus: nonMainDamageBonus + sharpshooterBonus,
      onHitElemental: offElemental
    };
  } else if (mainItem && mainItem.weaponKind === 'ranged') {
    unit.rangedWeapon = {
      id: mainItem.id,
      name: mainItem.name,
      damageDice: mainItem.damageDice || base.rangedWeapon.damageDice,
      ability: mainItem.damageAbility || 'DEX',
      damageType: mainItem.damageType || 'Piercing',
      range: mainItem.range || 18.0,
      isHeavy: Boolean(mainItem.isHeavy),
      attackBonus: (Number(mainItem.attackBonus) || 0) + nonMainAttackBonus,
      damageBonus: (Number(mainItem.damageBonus) || 0) + nonMainDamageBonus + sharpshooterBonus,
      onHitElemental: mainItem.onHitElemental || offElemental || null
    };
    unit.meleeWeapon = {
      ...base.meleeWeapon,
      attackBonus: nonMainAttackBonus,
      damageBonus: nonMainDamageBonus,
      onHitElemental: offElemental
    };
  } else {
    unit.meleeWeapon = {
      ...base.meleeWeapon,
      attackBonus: nonMainAttackBonus,
      damageBonus: nonMainDamageBonus,
      onHitElemental: offElemental
    };
    unit.rangedWeapon = {
      ...base.rangedWeapon,
      attackBonus: nonMainAttackBonus,
      damageBonus: nonMainDamageBonus + sharpshooterBonus,
      onHitElemental: offElemental
    };
  }

  // 5. Movement Speed, Resistances, Spell DC & Granted Spells
  unit.baseMoveSpeed = Number((base.baseMoveSpeed + moveSpeedBonusTotal).toFixed(2));
  unit.resistances = Array.from(resistanceSet);
  unit.spellDcBonus = spellDcBonusTotal;
  unit.spellAttackBonus = spellAttackBonusTotal;
  unit.equipmentAttackBonus = attackBonusTotal;
  unit.equipmentDamageBonus = damageBonusTotal;
  unit.equipmentInitiativeBonus = initiativeBonusTotal;
  unit.carryCapacityBonusKg = carryCapacityBonusKgTotal;
  unit.appraisalSkillBonus = appraisalSkillBonusTotal;

  // Remove old equipment-only spells that are no longer granted
  for (const prevSp of unit._equipmentGrantedSpells) {
    if (!newGrantedSpells.includes(prevSp) && !base.innateActions.includes(prevSp)) {
      unit.knownActions = unit.knownActions.filter((id) => id !== prevSp);
    }
  }
  for (const sp of newGrantedSpells) {
    if (!unit.knownActions.includes(sp)) {
      unit.knownActions.push(sp);
    }
  }
  unit._equipmentGrantedSpells = newGrantedSpells;

  // 6. V17 Faction Legendary Armor Set Awakening & Real-Time Paperdoll Visual Loadout
  const setCounts = new Map();
  for (const item of equippedItems) {
    if (item.setId && FACTION_LEGENDARY_SET_BONUSES_V17[item.setId]) {
      setCounts.set(item.setId, (setCounts.get(item.setId) || 0) + 1);
    }
  }
  if (armorItem?.setId && FACTION_LEGENDARY_SET_BONUSES_V17[armorItem.setId]) {
    // Full-suit legendary faction armor counts as 2 core set pieces on its own; pairing matching weapon/relic awakens full resonance!
    setCounts.set(armorItem.setId, Math.max(2, (setCounts.get(armorItem.setId) || 0) + 1));
  }

  let activeArmorSetAwakening = null;
  for (const [sId, count] of setCounts.entries()) {
    const def = FACTION_LEGENDARY_SET_BONUSES_V17[sId];
    if (!def || count < 2) continue;
    const isFull = count >= 3;
    const bonus = isFull ? def.fullAwakening : def.twoPiece;
    unit.baseAC += Number(bonus.acBonus) || 0;
    unit.equipmentAttackBonus += Number(bonus.attackBonus) || 0;
    unit.equipmentDamageBonus += Number(bonus.damageBonus) || 0;
    unit.spellDcBonus += Number(bonus.spellDcBonus) || 0;
    unit.spellAttackBonus += Number(bonus.spellAttackBonus) || 0;
    unit.equipmentInitiativeBonus += Number(bonus.initiativeBonus) || 0;
    if (bonus.moveSpeedBonus) {
      unit.baseMoveSpeed = Number((unit.baseMoveSpeed + bonus.moveSpeedBonus).toFixed(2));
    }
    if (unit.meleeWeapon) {
      unit.meleeWeapon.attackBonus = (Number(unit.meleeWeapon.attackBonus) || 0) + (Number(bonus.attackBonus) || 0);
      unit.meleeWeapon.damageBonus = (Number(unit.meleeWeapon.damageBonus) || 0) + (Number(bonus.damageBonus) || 0);
    }
    if (unit.rangedWeapon) {
      unit.rangedWeapon.attackBonus = (Number(unit.rangedWeapon.attackBonus) || 0) + (Number(bonus.attackBonus) || 0);
      unit.rangedWeapon.damageBonus = (Number(unit.rangedWeapon.damageBonus) || 0) + (Number(bonus.damageBonus) || 0);
    }
    if (Array.isArray(bonus.resistances)) {
      for (const r of bonus.resistances) {
        if (!unit.resistances.includes(r)) unit.resistances.push(r);
      }
    }
    activeArmorSetAwakening = {
      setId: sId,
      nameZh: def.nameZh,
      pieceCount: count,
      tier: isFull ? 'full_awakening' : 'two_piece',
      cloakCrestId: def.cloakCrestId,
      appliedBonuses: { ...bonus },
    };
    break;
  }

  // V19 R2-08: Enforce bounded D&D 5e anti-inflation caps across all combined equipment slots
  unit.baseAC = Math.min(V19_EQUIPMENT_STAT_CAPS.maxEffectiveBaseAC, unit.baseAC);
  unit.equipmentAttackBonus = Math.min(V19_EQUIPMENT_STAT_CAPS.maxEquipmentAttackBonus, unit.equipmentAttackBonus);
  unit.equipmentDamageBonus = Math.min(V19_EQUIPMENT_STAT_CAPS.maxEquipmentDamageBonus, unit.equipmentDamageBonus);
  unit.spellDcBonus = Math.min(V19_EQUIPMENT_STAT_CAPS.maxSpellDcBonus, unit.spellDcBonus);
  unit.spellAttackBonus = Math.min(V19_EQUIPMENT_STAT_CAPS.maxSpellAttackBonus, unit.spellAttackBonus);
  if (unit.meleeWeapon) {
    unit.meleeWeapon.attackBonus = Math.min(V19_EQUIPMENT_STAT_CAPS.maxWeaponAttackBonus, Number(unit.meleeWeapon.attackBonus) || 0);
    unit.meleeWeapon.damageBonus = Math.min(V19_EQUIPMENT_STAT_CAPS.maxWeaponDamageBonus, Number(unit.meleeWeapon.damageBonus) || 0);
  }
  if (unit.rangedWeapon) {
    unit.rangedWeapon.attackBonus = Math.min(V19_EQUIPMENT_STAT_CAPS.maxWeaponAttackBonus, Number(unit.rangedWeapon.attackBonus) || 0);
    unit.rangedWeapon.damageBonus = Math.min(V19_EQUIPMENT_STAT_CAPS.maxWeaponDamageBonus, Number(unit.rangedWeapon.damageBonus) || 0);
  }

  unit.activeArmorSetAwakening = activeArmorSetAwakening;
  unit.cloakCrestId = armorItem?.cloakCrestId || activeArmorSetAwakening?.cloakCrestId || unit.cloakCrestId || null;
  unit.paperdollVisualLoadout = {
    armorSetId: armorItem?.visualArmorSetId || armorItem?.setId || activeArmorSetAwakening?.setId || null,
    cloakCrest: unit.cloakCrestId,
    weaponFamilyId: mainItem?.weaponFamilyId || null,
    mainHand: mainItem?.visualSculptId || mainItem?.id || null,
    offHand: offItem?.visualSculptId || mainItem?.offhandSculptId || offItem?.id || null,
  };

  return {
    unitId: unit.id,
    effectiveBaseAC: unit.baseAC,
    meleeWeapon: unit.meleeWeapon,
    rangedWeapon: unit.rangedWeapon,
    spellDcBonus: unit.spellDcBonus,
    spellAttackBonus: unit.spellAttackBonus,
    resistances: unit.resistances,
    grantedSpells: [...newGrantedSpells],
    activeArmorSetAwakening,
    paperdollVisualLoadout: unit.paperdollVisualLoadout,
  };
}

/**
 * Equips an item onto a character's paperdoll slot (`mainHand`, `offHand`, `armor`, `relic`),
 * swaps any previously equipped item back into partyInventory, and recomputes real combat stats.
 */
function _normalizeLegacyPaperdollSlot(rawSlot) {
  const s = String(rawSlot || '').trim();
  if (s === 'mainHand' || s === 'weapon' || s === 'dualHands' || s === 'ranged') return 'mainHand';
  if (s === 'offHand' || s === 'offhand' || s === 'shield') return 'offHand';
  if (s === 'armor') return 'armor';
  if (
    s === 'relic' ||
    s === 'headwear_hat' ||
    s === 'face_accessory' ||
    s === 'upper_outfit' ||
    s === 'lower_outfit' ||
    s === 'footwear_shoes' ||
    s === 'cloak_backpiece' ||
    s === 'waist_ornament'
  ) {
    return 'relic';
  }
  return null;
}

export function equipItemOnUnit(unit, itemId, partyInventory = null) {
  const rawItem = ITEM_CATALOG[itemId] || resolveUnifiedMerchantOrLootItem(itemId);
  if (!rawItem) {
    return { ok: false, reason: `未找到物品定义：${itemId}。` };
  }
  const normalizedPaperdollSlot = _normalizeLegacyPaperdollSlot(rawItem.slot);
  if (!normalizedPaperdollSlot) {
    return { ok: false, reason: `${rawItem.name} 属于消耗品或材料，无法穿戴至装备栏。` };
  }
  const item = rawItem.slot === normalizedPaperdollSlot ? rawItem : { ...rawItem, slot: normalizedPaperdollSlot };

  ensureUnitPaperdollState(unit);

  if (partyInventory && typeof partyInventory === 'object') {
    const bag = partyInventory.items || partyInventory;
    if (bag instanceof Map) {
      const have = bag.get(itemId) || 0;
      if (have <= 0) return { ok: false, reason: `行囊中并无 ${item.name}。` };
      bag.set(itemId, have - 1);
      if (bag.get(itemId) <= 0) bag.delete(itemId);
    } else if (typeof bag === 'object' && !Array.isArray(bag) && itemId in bag) {
      if ((bag[itemId] || 0) <= 0) return { ok: false, reason: `行囊中并无 ${item.name}。` };
      bag[itemId] -= 1;
      if (bag[itemId] <= 0) delete bag[itemId];
    }
  }

  // Two-handed heavy mainHand clears offHand shield if needed; equipping offHand with heavy 2H swaps cleanly
  const unequippedIds = [];
  const prevInSlot = unit.equipment[item.slot];
  if (prevInSlot) {
    unequippedIds.push(prevInSlot);
  }
  if (item.slot === 'mainHand' && item.isHeavy && item.weaponKind === 'melee' && unit.equipment.offHand) {
    unequippedIds.push(unit.equipment.offHand);
    unit.equipment.offHand = null;
  }

  unit.equipment[item.slot] = item.id;

  if (partyInventory && unequippedIds.length > 0) {
    const bag = partyInventory.items || partyInventory;
    for (const oldId of unequippedIds) {
      if (bag instanceof Map) {
        bag.set(oldId, (bag.get(oldId) || 0) + 1);
      } else if (typeof bag === 'object' && !Array.isArray(bag)) {
        bag[oldId] = (bag[oldId] || 0) + 1;
      }
    }
  }

  const profile = recomputeUnitEquipmentStats(unit);
  return {
    ok: true,
    unitId: unit.id,
    slot: item.slot,
    equippedItem: item,
    unequippedIds,
    profile,
    logEntry: {
      icon: item.icon,
      category: 'equipment',
      text: `${unit.name} 装备了 ${item.name}（当前基础 AC ${unit.baseAC}${
        item.grantedSpellId ? `，习得附魔技艺《${SPELLS_AND_ACTIONS[item.grantedSpellId]?.name || item.grantedSpellId}》` : ''
      }）。`
    }
  };
}

export function unequipItemFromUnit(unit, slot, partyInventory = null) {
  ensureUnitPaperdollState(unit);
  const currentId = unit.equipment[slot];
  if (!currentId) return { ok: false, reason: '该装备栏位当前为空。' };

  unit.equipment[slot] = null;
  if (partyInventory) {
    const bag = partyInventory.items || partyInventory;
    if (bag instanceof Map) {
      bag.set(currentId, (bag.get(currentId) || 0) + 1);
    } else if (typeof bag === 'object' && !Array.isArray(bag)) {
      bag[currentId] = (bag[currentId] || 0) + 1;
    }
  }

  const profile = recomputeUnitEquipmentStats(unit);
  const item = ITEM_CATALOG[currentId];
  return {
    ok: true,
    unequippedItemId: currentId,
    profile,
    logEntry: {
      icon: item?.icon || VECTOR_ICONS.PACK,
      category: 'equipment',
      text: `${unit.name} 卸下了 ${item?.name || currentId}。`
    }
  };
}

/**
 * Computes buy/sell prices factoring Faction Reputation (-100..+100) and CHA / Persuasion bonus!
 * Guarantees buyPrice > sellPrice at all times so economy cannot be arbitraged.
 */
/* ============================================================================
 * V19 R6-10: Unified 1,810-Item Specialist Merchant Buyback & Anti-Arbitrage Bridge
 * ========================================================================== */

export const V19_ON_SITE_COUNTER_MAX_DISTANCE_M = 4.5;
export const V19_ANTI_ARBITRAGE_MAX_SELL_RATIO = 0.75;

export const MERCHANT_BUYBACK_DOMAIN_RULES = Object.freeze({
  wine_and_cuisine: Object.freeze({
    domainId: 'wine_and_cuisine',
    labelZh: '佳酿美食与宴饮食材',
    acceptedBuildingRoles: Object.freeze(['banquet', 'coaching', 'tavern', 'rustic_stall', 'general']),
    specialistRoles: Object.freeze(['banquet', 'tavern']),
  }),
  alchemy_and_dye: Object.freeze({
    domainId: 'alchemy_and_dye',
    labelZh: '炼金药水、草木染膏与香草试剂',
    acceptedBuildingRoles: Object.freeze(['florist', 'fashion', 'apothecary', 'auction', 'general']),
    specialistRoles: Object.freeze(['florist', 'apothecary', 'fashion']),
  }),
  metallurgy_and_weaponry: Object.freeze({
    domainId: 'metallurgy_and_weaponry',
    labelZh: '冶金合金锭、矿石与百兵甲胄',
    acceptedBuildingRoles: Object.freeze(['armory', 'materials', 'prison', 'auction', 'deepwell_miners', 'general']),
    specialistRoles: Object.freeze(['armory', 'materials', 'deepwell_miners']),
  }),
  textile_and_fashion: Object.freeze({
    domainId: 'textile_and_fashion',
    labelZh: '新剪羊毛、亚麻织物与裁缝华服',
    acceptedBuildingRoles: Object.freeze(['fashion', 'auction', 'florist', 'general']),
    specialistRoles: Object.freeze(['fashion', 'auction']),
  }),
  husbandry_and_crops: Object.freeze({
    domainId: 'husbandry_and_crops',
    labelZh: '农庄鲜果谷物、蜂蜜牛奶与良种',
    acceptedBuildingRoles: Object.freeze(['banquet', 'florist', 'coaching', 'pet_shop', 'rustic_stall', 'general']),
    specialistRoles: Object.freeze(['florist', 'banquet', 'coaching']),
  }),
  aquatic_and_maritime: Object.freeze({
    domainId: 'aquatic_and_maritime',
    labelZh: '河海鲜鱼、海胆珍珠与远洋货箱',
    acceptedBuildingRoles: Object.freeze(['banquet', 'coaching', 'harbor', 'auction', 'pet_shop', 'general']),
    specialistRoles: Object.freeze(['harbor', 'banquet', 'auction']),
  }),
  ecological_critter_and_honey: Object.freeze({
    domainId: 'ecological_critter_and_honey',
    labelZh: '非杀生采集蜂蜜萤露与小型生态材料',
    acceptedBuildingRoles: Object.freeze(['florist', 'pet_shop', 'banquet', 'apothecary', 'drifter_bazaar', 'general']),
    specialistRoles: Object.freeze(['florist', 'pet_shop', 'apothecary']),
  }),
  furnishing_and_tableware: Object.freeze({
    domainId: 'furnishing_and_tableware',
    labelZh: '巧匠木器家具、建材与瓷木餐具酒器',
    acceptedBuildingRoles: Object.freeze(['furniture', 'materials', 'banquet', 'auction', 'general']),
    specialistRoles: Object.freeze(['furniture', 'materials']),
  }),
  bardic_music: Object.freeze({
    domainId: 'bardic_music',
    labelZh: '天籁三维乐器与吟游曲谱卷轴',
    acceptedBuildingRoles: Object.freeze(['luthier', 'auction', 'banquet', 'general']),
    specialistRoles: Object.freeze(['luthier', 'auction']),
  }),
  relic_and_curio: Object.freeze({
    domainId: 'relic_and_curio',
    labelZh: '异界遗物、魔核与古朝典籍',
    acceptedBuildingRoles: Object.freeze(['auction', 'prison', 'armory', 'sunken_wardens', 'drifter_bazaar', 'general']),
    specialistRoles: Object.freeze(['auction', 'sunken_wardens', 'drifter_bazaar']),
  }),
});

export const V19_UNIFIED_MERCHANT_ITEM_REGISTRY = new Map();

export function classifyV19ItemBuybackDomain(itemOrId) {
  const it = typeof itemOrId === 'object' && itemOrId
    ? itemOrId
    : ITEM_CATALOG[itemOrId] || V19_UNIFIED_MERCHANT_ITEM_REGISTRY.get(String(itemOrId || ''));
  const id = String(it?.id || itemOrId || '').toLowerCase();
  const cat = String(it?.domainCategory || it?.category || '').toLowerCase();

  if (
    cat.includes('fashion') ||
    id.startsWith('hat_') ||
    id.startsWith('coat_') ||
    id.startsWith('gown_') ||
    id.startsWith('boots_') ||
    id.includes('wool') ||
    id.includes('fleece') ||
    id.includes('flax')
  ) {
    return 'textile_and_fashion';
  }
  if (
    cat.includes('dye') ||
    cat.includes('alchemy') ||
    cat.includes('potion') ||
    cat.includes('reagent') ||
    cat.includes('solvent') ||
    id.startsWith('potion_') ||
    id.startsWith('dye_') ||
    id.startsWith('herb_')
  ) {
    return 'alchemy_and_dye';
  }
  if (
    cat.includes('beverage') ||
    cat.includes('gourmet') ||
    cat.includes('wine') ||
    cat.includes('oak_cask') ||
    id.startsWith('v19_') ||
    id.startsWith('recipe_') ||
    id.startsWith('vintage_')
  ) {
    return 'wine_and_cuisine';
  }
  if (
    cat.includes('instrument') ||
    cat.includes('bardic') ||
    id.startsWith('song_')
  ) {
    return 'bardic_music';
  }
  if (
    cat.includes('furnishing') ||
    cat.includes('tableware') ||
    id.startsWith('vessel_')
  ) {
    return 'furnishing_and_tableware';
  }
  if (
    cat.includes('weapon') ||
    cat.includes('metallurgy') ||
    cat.includes('mineral') ||
    cat.includes('ore') ||
    cat === 'mainhand' ||
    cat === 'offhand' ||
    cat === 'armor' ||
    id.startsWith('wpn_') ||
    id.startsWith('ingot_') ||
    id.startsWith('ore_')
  ) {
    return 'metallurgy_and_weaponry';
  }
  if (
    cat.includes('aquatic') ||
    cat.includes('maritime') ||
    cat.includes('pelagic') ||
    id.startsWith('fish_') ||
    id.includes('urchin') ||
    id.includes('pearl') ||
    id.startsWith('vessel_charter_')
  ) {
    return 'aquatic_and_maritime';
  }
  if (
    cat.includes('critter') ||
    cat.includes('pet_') ||
    id.includes('firefly') ||
    id.includes('honey') ||
    id.includes('beeswax')
  ) {
    return 'ecological_critter_and_honey';
  }
  if (
    cat.includes('crop') ||
    cat.includes('husbandry') ||
    cat.includes('seed') ||
    cat.includes('fertilizer') ||
    cat.includes('culinary') ||
    id.startsWith('crop_') ||
    id.startsWith('seed_') ||
    id.startsWith('produce_') ||
    id.startsWith('ing_')
  ) {
    return 'husbandry_and_crops';
  }
  return 'relic_and_curio';
}

function _inferEquipmentServiceSlotMeta(cleanId, rawSlot, domainCategory, extra = {}) {
  const s = String(rawSlot || '').trim();
  const dom = String(domainCategory || '').trim();
  const lowerId = cleanId.toLowerCase();
  const twoHanded = Boolean(
    extra.twoHanded === true ||
      s === 'dualHands' ||
      extra.handedness === 'two_handed' ||
      extra.isTwoHanded === true
  );
  if (s === 'mainHand' || s === 'weapon' || s === 'dualHands') {
    return { equipServiceSlot: 'mainHand', twoHanded };
  }
  if (s === 'offHand' || s === 'offhand' || s === 'shield') {
    return { equipServiceSlot: 'offHand', twoHanded: false };
  }
  if (s === 'ranged') {
    return { equipServiceSlot: 'ranged', twoHanded: false };
  }
  if (s === 'armor') {
    return { equipServiceSlot: 'armor', twoHanded: false };
  }
  const fashionSlots = [
    'headwear_hat',
    'face_accessory',
    'upper_outfit',
    'lower_outfit',
    'footwear_shoes',
    'cloak_backpiece',
    'waist_ornament',
  ];
  for (const fs of fashionSlots) {
    if (s === fs || dom === `fashion_${fs}`) {
      return { equipServiceSlot: fs, twoHanded: false };
    }
  }
  if (s === 'relic') {
    if (lowerId.includes('cloak') || lowerId.includes('cape') || lowerId.includes('mantle')) {
      return { equipServiceSlot: 'cloak_backpiece', twoHanded: false };
    }
    if (lowerId.includes('boot') || lowerId.includes('shoe') || lowerId.includes('greave')) {
      return { equipServiceSlot: 'footwear_shoes', twoHanded: false };
    }
    if (lowerId.includes('monocle') || lowerId.includes('mask') || lowerId.includes('eyepatch')) {
      return { equipServiceSlot: 'face_accessory', twoHanded: false };
    }
    if (lowerId.includes('crown') || lowerId.includes('hat') || lowerId.includes('earmuff') || lowerId.includes('helm') || lowerId.includes('mitre')) {
      return { equipServiceSlot: 'headwear_hat', twoHanded: false };
    }
    return { equipServiceSlot: 'waist_ornament', twoHanded: false };
  }
  return { equipServiceSlot: null, twoHanded: false };
}

function registerSeedV19Entry(id, nameZh, baseValue, rarity = 'common', category = 'material', extra = {}) {
  const cleanId = String(id || '').trim();
  if (!cleanId || V19_UNIFIED_MERCHANT_ITEM_REGISTRY.has(cleanId)) return;
  const cleanName = String(nameZh || cleanId).replace(/\u00b7/g, '、');
  const bv = Math.max(1, Math.round(Number(baseValue) || 10));
  const rawSlot = typeof extra.slot === 'string' && extra.slot.trim() ? extra.slot.trim() : 'material';
  const domCat = extra.domainCategory || category;
  const { equipServiceSlot, twoHanded } = _inferEquipmentServiceSlotMeta(cleanId, rawSlot, domCat, extra);
  const isEquip = equipServiceSlot !== null;
  const entry = Object.freeze({
    id: cleanId,
    name: cleanName,
    nameZh: cleanName,
    slot: equipServiceSlot && !['relic', 'mainHand', 'offHand', 'armor'].includes(rawSlot) ? equipServiceSlot : rawSlot,
    equipServiceSlot,
    twoHanded,
    category,
    domainCategory: domCat,
    rarity: rarity || 'common',
    icon: extra.icon || VECTOR_ICONS.PACK,
    baseValue: bv,
    buyPrice: bv,
    sellPrice: bv <= 1 ? 0.5 : Math.max(1, Math.floor(bv * 0.62)),
    stackable: extra.stackable !== undefined ? Boolean(extra.stackable) : !isEquip,
    maxStack: isEquip ? 1 : 99,
    buybackDomain: classifyV19ItemBuybackDomain({ id: cleanId, domainCategory: domCat, category }),
  });
  V19_UNIFIED_MERCHANT_ITEM_REGISTRY.set(cleanId, entry);
}

function bootstrapV19LeafCatalogsIntoMerchantRegistry() {
  for (const [id, it] of Object.entries(ITEM_CATALOG)) {
    registerSeedV19Entry(id, it.name, it.baseValue ?? it.priceGold ?? 16, it.rarity, it.category, {
      slot: it.slot,
      icon: it.icon,
    });
  }
  for (const g of FASHION_GARMENTS_140_LIST) {
    const chPrices = (g.acquisitionChannels || []).map((c) => Number(c.priceGp || c.startingBidGp || 0)).filter((p) => p > 0);
    registerSeedV19Entry(g.id, g.nameZh, chPrices.length ? Math.min(...chPrices) : 56, g.rarity, 'fashion_garment', {
      domainCategory: `fashion_${g.slot}`,
    });
  }
  for (const d of FASHION_DYES_36_LIST) {
    registerSeedV19Entry(d.id, d.nameZh, d.priceGp || 16, 'uncommon', 'natural_fashion_dye');
  }
  for (const f of V19_EXPANDED_FOOD_AND_DRINK_399) {
    registerSeedV19Entry(
      f.id,
      f.nameZh || f.name,
      f.priceGp || 16,
      f.tier >= 3 ? 'rare' : f.tier === 2 ? 'uncommon' : 'common',
      'consumable',
      { domainCategory: f.isBeverage ? 'beverage_and_wine' : 'plated_gourmet_dish' }
    );
  }
  for (const v of TABLEWARE_VESSELS_24_LIST) {
    registerSeedV19Entry(v.id, v.nameZh, 12, 'common', 'tableware_vessel_3d');
  }
  for (const inst of MUSICAL_INSTRUMENTS_12_CATALOG) {
    registerSeedV19Entry(inst.id, inst.titleZh || inst.name, inst.priceGold || 95, 'rare', 'musical_instrument_3d');
  }
  for (const song of BARDIC_SONGS_36_REPERTOIRE) {
    registerSeedV19Entry(song.id, song.titleZh || song.name, 48, 'uncommon', 'bardic_song_score_scroll');
  }
  for (const vein of MINERAL_VEINS_24_CATALOG) {
    const p = 8 + (Number(vein.minPickaxeRank) || 1) * 9;
    registerSeedV19Entry(vein.primaryItemId, vein.primaryItemNameZh || vein.nameZh, p, 'common', 'raw_mineral_ore');
    if (vein.companionItemId) {
      registerSeedV19Entry(vein.companionItemId, `${vein.nameZh}伴生矿晶`, p + 8, 'uncommon', 'companion_mineral_gem');
    }
  }
  for (const cast of METALLURGY_CASTING_16_CATALOG) {
    const outId = cast.outputItemId || cast.id;
    const isHi = String(cast.thermalZoneId).includes('1350') || String(cast.thermalZoneId).includes('1550');
    registerSeedV19Entry(outId, cast.nameZh, outId === 'empty_glass_vial' ? 4 : (isHi ? 58 : 28), isHi ? 'rare' : 'uncommon', 'metallurgy_ingot');
    for (const concId of [...Object.keys(cast.requiredConcentrates || {}), ...Object.keys(cast.optionalConcentrates || {})]) {
      registerSeedV19Entry(concId, `精矿粉（${concId}）`, 19, 'uncommon', 'beneficiated_ore_concentrate');
    }
  }
  for (const [rid, reag] of Object.entries(REAGENT_ACQUISITION_LEDGER || {})) {
    registerSeedV19Entry(rid, reag.nameZh, 11, 'common', 'alchemy_raw_reagent');
  }
  for (const [sid, solv] of Object.entries(ALCHEMY_BASE_SOLVENTS || {})) {
    registerSeedV19Entry(sid, solv.nameZh, 4, 'common', 'alchemy_base_solvent');
  }
  for (const alch of ALCHEMY_68_RECIPES_CATALOG) {
    registerSeedV19Entry(
      alch.id,
      alch.nameZh,
      alch.category === 'garment_dye' ? 18 : 34,
      alch.category === 'garment_dye' ? 'uncommon' : 'rare',
      'consumable',
      { domainCategory: `alchemy_${alch.category}` }
    );
  }
  for (const crop of CROP_LIST) {
    registerSeedV19Entry(crop.id, crop.name, crop.harvestPriceGp || 9, 'common', 'homestead_harvest_crop');
    registerSeedV19Entry(crop.seedItemId, crop.seedName, crop.seedPriceGp || 5, 'common', 'homestead_crop_seed_packet');
    if (crop.cookingIngredientId) registerSeedV19Entry(crop.cookingIngredientId, crop.name, crop.harvestPriceGp || 8, 'common', 'crop_culinary_ingredient');
    if (crop.secondaryCookingIngredientId) registerSeedV19Entry(crop.secondaryCookingIngredientId, `${crop.name}副产`, crop.harvestPriceGp || 8, 'common', 'crop_secondary_ingredient');
  }
  for (const lv of LIVESTOCK_LIST) {
    registerSeedV19Entry(lv.productItemId, lv.productName, lv.productBaseValueGp || 12, 'common', 'husbandry_animal_produce');
    if (lv.supremeProductItemId) registerSeedV19Entry(lv.supremeProductItemId, lv.supremeProductName, lv.supremeProductValueGp || 28, 'rare', 'husbandry_supreme_produce');
    if (lv.cookingIngredientId) registerSeedV19Entry(lv.cookingIngredientId, lv.productName, lv.productBaseValueGp || 12, 'common', 'husbandry_culinary_ingredient');
  }
  for (const [fid, fert] of Object.entries(FERTILIZER_CATALOG)) {
    registerSeedV19Entry(fid, fert.name, fert.priceGp || 8, 'common', 'homestead_fertilizer');
  }
  for (const tool of [...Object.values(FARMING_TOOLS_CATALOG), ...Object.values(HUSBANDRY_TOOLS_CATALOG)]) {
    registerSeedV19Entry(tool.id, tool.nameZh, 18, 'common', 'homestead_tool');
  }
  registerSeedV19Entry(MOUNT_TAMING_FODDER_ITEM_ID, MOUNT_TAMING_FODDER_SPEC?.name || '特级良驹驯养草料包', MOUNT_TAMING_FODDER_SPEC?.valueGp || 24, 'uncommon', 'mount_taming_fodder');
  registerSeedV19Entry(CAMEL_AND_COURSER_FODDER_ITEM_ID, CAMEL_AND_COURSER_FODDER_SPEC?.name || '沙棘甜苜蓿驼料', CAMEL_AND_COURSER_FODDER_SPEC?.valueGp || 26, 'uncommon', 'mount_taming_fodder');
  for (const art of Object.values(HOMESTEAD_ARTISAN_RECIPES)) {
    if (art.outputItemId) registerSeedV19Entry(art.outputItemId, art.name, 26, 'uncommon', 'homestead_artisan_product');
  }
  for (const aq of CANONICAL_32_AQUATIC_SPECIES_CATALOG) {
    registerSeedV19Entry(aq.fishId, aq.nameZh, 16, 'uncommon', 'aquatic_fish');
  }
  for (const fish of FISH_ENCYCLOPEDIA) {
    registerSeedV19Entry(fish.id, fish.name, fish.marketPriceGp || 14, fish.rarity || 'common', 'aquatic_species');
  }
  for (const bait of FISHING_BAIT_LIST) {
    registerSeedV19Entry(bait.id, bait.name, bait.priceGp || 5, 'common', 'fishing_bait');
  }
  for (const ing of COOKING_INGREDIENT_LIST) {
    registerSeedV19Entry(ing.id, ing.name, ing.priceGp || 8, ing.rarity || 'common', 'culinary_base_ingredient');
  }
  for (const ming of MONSTER_CULINARY_INGREDIENT_LIST) {
    registerSeedV19Entry(ming.id, ming.name, ming.priceGp || 18, ming.rarity || 'uncommon', 'monster_culinary_ingredient');
  }
  for (const cask of Object.values(OAK_CASK_BEVERAGE_CATALOG || {})) {
    registerSeedV19Entry(cask.id, cask.nameZh, cask.basePriceGp || 28, 'rare', 'oak_cask_aged_beverage');
  }
  for (const furn of FURNISHING_LIST) {
    registerSeedV19Entry(furn.id, furn.nameZh || furn.name, furn.costGp || 35, 'uncommon', 'premises_furnishing');
  }
  for (const ship of SEAFARING_VESSELS_CATALOG) {
    registerSeedV19Entry(`vessel_charter_${ship.id}`, `${ship.nameZh || ship.name}船契`, ship.purchasePriceGold || 260, 'rare', 'seafaring_vessel_charter');
  }
  for (const cargo of MARITIME_SPECIALTY_CARGO_CATALOG) {
    registerSeedV19Entry(cargo.id, cargo.nameZh, Math.ceil((Number(cargo.mainlandBaseSellGold) || 80) * 1.45), 'rare', 'maritime_specialty_cargo');
  }
  for (const [pid, prov] of Object.entries(MARITIME_PROVISIONS_PRICING)) {
    registerSeedV19Entry(pid, prov.nameZh, prov.unitGold || 6, 'common', 'maritime_voyage_provision');
  }
  for (const pfish of PELAGIC_DEEP_SEA_FISH_CATALOG) {
    registerSeedV19Entry(pfish.id, pfish.nameZh, Math.round((Number(pfish.baseSellGold) || 48) * 1.45), pfish.rarity || 'rare', 'pelagic_deep_sea_fish');
  }
  for (const [pfId, pf] of Object.entries(PET_FOOD_ITEMS_CATALOG)) {
    registerSeedV19Entry(pfId, pf.nameZh, 8, 'common', 'pet_taming_food');
  }
  for (const [pgId, pg] of Object.entries(PET_GIFT_TYPES_CATALOG)) {
    registerSeedV19Entry(pgId, pg.nameZh, 12, 'uncommon', 'pet_bonding_souvenir_gift');
  }
  for (const b of SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12) {
    for (const ware of b.standardWares) {
      registerSeedV19Entry(ware.id, ware.nameZh, ware.priceGold || 15, ware.rarity || 'common', `civic_ware_${b.roleCategory}`);
    }
  }
  for (const staple of RUSTIC_HAMLET_BASIC_STAPLES_ONLY) {
    registerSeedV19Entry(staple.id, staple.nameZh, staple.priceGold || 3, 'common', 'rustic_hamlet_basic_staple');
  }
  for (const pid of POLITY_STYLE_IDS) {
    const st = POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[pid];
    for (const [rk, arr] of Object.entries(st.exclusiveSpecialtiesByRole || {})) {
      for (const sp of arr) {
        registerSeedV19Entry(sp.id, sp.nameZh, sp.priceGold || 85, sp.rarity || 'rare', `polity_exclusive_${rk}`);
      }
    }
  }
  for (const sf of SUBTERRANEAN_FACTION_LIST) {
    for (const ti of sf.signatureTradeItems || []) {
      if (ti.itemId && !String(ti.itemId).startsWith('service_')) {
        const gp = Number(ti.goldCost || ti.goldFallbackCost || (ti.requiredBarterUnits || 1) * 32);
        registerSeedV19Entry(ti.itemId, ti.nameZh, gp, 'rare', `subterranean_${sf.id}`);
      }
    }
  }
  for (const fix of V19_SPECIALIZED_PREMISES_FIXTURES_LIST || []) {
    registerSeedV19Entry(fix.id, fix.nameZh || fix.name, fix.costGp || 38, 'uncommon', 'premises_furnishing');
  }
  for (const node of PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG || []) {
    if (node.yieldItemId) {
      registerSeedV19Entry(node.yieldItemId, node.yieldNameZh || node.yieldItemId, 58, 'rare', 'pelagic_island_specialty');
    }
    for (const bId of node.bonusYieldIds || []) {
      registerSeedV19Entry(bId, bId, 76, 'rare', 'pelagic_island_specialty');
    }
  }
  for (const [unId, unRel] of Object.entries(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {})) {
    registerSeedV19Entry(unId, unRel.name || unRel.nameZh, unRel.baseValue || 95, unRel.rarity || 'rare', 'unidentified_relic');
  }
  for (const [revId, revRel] of Object.entries(ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG || {})) {
    registerSeedV19Entry(revId, revRel.name || revRel.nameZh, revRel.baseValue || 420, revRel.rarity || 'epic', 'appraised_isekai_relic', {
      slot: revRel.slot || 'relic',
    });
  }
  const coreSmithingSeeds = [
    ['cured_oxhide', '油鞣重韧牛皮', 16, 'common', 'smithing_material', null],
    ['iron_ingot', '锻造熟铁锭', 18, 'common', 'smithing_material', null],
    ['mithral_ingot', '深井青纹银锭', 96, 'rare', 'smithing_material', null],
    ['seasoned_ash', '风干韧白蜡木柄材', 16, 'common', 'smithing_material', null],
    ['aether_crystal', '以太共鸣魔晶簇', 68, 'rare', 'smithing_material', null],
    ['crimson_fang', '赤鳞飞龙尖牙', 74, 'rare', 'smithing_material', null],
    ['hostile_boss_trophy', '敌对首领战利徽记', 180, 'epic', 'smithing_material', null],
    ['tack_light_gale_travel_saddle', '轻风游骑熟皮行鞍', 240, 'rare', 'mount_tack', 'relic'],
    ['tack_donkey_reinforced_leather_panniers', '四方驿道加固牛皮驮囊', 220, 'uncommon', 'mount_tack', 'relic'],
    ['tack_morningstar_mithral_barding', '晨星青纹银链甲战马具装', 460, 'epic', 'mount_tack', 'relic'],
    ['tack_royal_griffon_windrider_gold_saddle', '王室狮鹫御风金鞍', 620, 'legendary', 'mount_tack', 'relic'],
  ];
  for (const [sId, sName, sVal, sRar, sCat, sSlot] of coreSmithingSeeds) {
    registerSeedV19Entry(sId, sName, sVal, sRar, sCat, sSlot ? { slot: sSlot, stackable: false } : {});
  }
  for (const [mId, mObj] of Object.entries(CRAFTING_MATERIALS_V10 || {})) {
    registerSeedV19Entry(mId, mObj.name || mObj.nameZh || mId, mObj.baseValue || mObj.priceGp || 22, 'uncommon', 'v10_crafting_material');
  }
  for (const [setId, setDef] of Object.entries(LEGENDARY_EQUIPMENT_SETS_16 || {})) {
    for (const piece of setDef.pieces || []) {
      const pid = piece.id || `${setId}_${piece.slot}`;
      registerSeedV19Entry(pid, piece.pieceTitle || piece.name || pid, 520, 'legendary', `legendary_set_${piece.slot}`, {
        slot: piece.slot || 'relic',
        stackable: false,
      });
    }
  }
  for (const [rId, rel] of Object.entries(QUEST_GROUP_B_RELICS || {})) {
    registerSeedV19Entry(rId, rel.name || rel.nameZh || rId, rel.value || 320, rel.rarity || 'very_rare', 'quest_relic', {
      slot: rel.slot || 'relic',
      stackable: false,
    });
  }
  for (const [hId, hObj] of Object.entries(FACTION_HEIRLOOM_TREASURES || {})) {
    const hSlot = hObj.slot === 'weapon' ? 'mainHand' : hObj.slot === 'offhand' ? 'offHand' : (hObj.slot || 'relic');
    registerSeedV19Entry(hId, hObj.nameZh || hObj.name || hId, hObj.basePriceGold || 480, hObj.rarity || 'legendary', 'faction_heirloom', {
      slot: hSlot,
      stackable: false,
    });
  }
  for (const [bId, bObj] of Object.entries(BOUNTY_TROPHY_ITEMS || {})) {
    registerSeedV19Entry(bId, bObj.name || bObj.nameZh || bId, bObj.value || bObj.goldValue || 95, bObj.rarity || 'rare', 'bounty_trophy', {
      slot: bObj.slot && ['mainHand', 'offHand', 'armor', 'relic'].includes(bObj.slot) ? bObj.slot : 'material',
    });
  }
  for (const [wId, wObj] of Object.entries(WILDERNESS_ITEMS || {})) {
    registerSeedV19Entry(wId, wObj.name || wObj.nameZh || wId, wObj.value || 75, wObj.rarity || 'rare', 'wilderness_item', {
      slot: wObj.slot && ['mainHand', 'offHand', 'armor', 'relic'].includes(wObj.slot) ? wObj.slot : 'consumable',
    });
  }
  const canonicalEcologicalTools9 = [
    ['wormwood_incense_bundle', '陈年苦艾驱虫熏香束', 32],
    ['true_eye_tuning_fork', '真眼辨音共鸣音叉', 65],
    ['glowing_spore_bran_pouch', '微光孢子麦麸引路袋', 28],
    ['brass_canal_sluice_lever', '黄铜暗渠水闸扳手', 48],
    ['sheepwool_beeswax_earmuffs', '双层蜂蜡绵羊绒隔音耳罩', 52],
    ['dwarven_brass_folding_ruler', '矮人黄铜鲁班折尺', 44],
    ['warm_ceylon_honey_tea', '温热锡兰蜂蜜红茶壶', 24],
    ['hoshino_1924_pocketwatch', '星野一九二四擒纵怀表', 180],
    ['quicksilver_concave_mirror', '三寸水银偏振凹面镜', 125],
    ['chilchuck_iron_piton', '佩恩探针铁楔套组', 42],
  ];
  for (const [tId, tName, tVal] of canonicalEcologicalTools9) {
    registerSeedV19Entry(tId, tName, tVal, 'uncommon', 'ecological_tool');
  }
  for (const q of [...(QUEST_CHAINS_GROUP_A || []), ...(QUEST_CHAINS_GROUP_B || [])]) {
    const qTitle = String(q.name || q.id).replace(/[《》]/g, '');
    for (const exId of q.yieldsExhibitIds || []) {
      registerSeedV19Entry(exId, `案卷证物（${qTitle.slice(0, 8)}）`, 25, 'uncommon', 'quest_exhibit');
    }
    for (const st of q.stages || []) {
      for (const ch of st.choices || []) {
        if (ch.yieldsExhibitId) {
          registerSeedV19Entry(ch.yieldsExhibitId, `勘验证物（${qTitle.slice(0, 8)}）`, 25, 'uncommon', 'quest_exhibit');
        }
        const rIds = [
          ch.itemRewardId,
          ...(Array.isArray(ch.itemRewards) ? ch.itemRewards.map((x) => (typeof x === 'string' ? x : x?.itemId || x?.id)) : []),
        ].filter(Boolean);
        for (const rId of rIds) {
          const isRel = rId.startsWith('relic_') || rId.startsWith('heirloom_') || rId.startsWith('itm_');
          registerSeedV19Entry(rId, `${qTitle.slice(0, 8)}特授信物`, isRel ? 180 : 95, 'rare', isRel ? 'quest_reward_gear' : 'quest_reward_token', {
            slot: rId.includes('blade') || rId.includes('hammer') || rId.includes('sword') ? 'mainHand' : rId.includes('cloak') ? 'cloak_backpiece' : 'material',
          });
        }
      }
    }
  }
  const seedEventRewards = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const el of node) seedEventRewards(el);
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (['rewardItems', 'items', 'lootItems', 'grantedItems', 'bonusItems'].includes(k) && Array.isArray(v)) {
        for (const entry of v) {
          const rId = typeof entry === 'string' ? entry : entry?.id || entry?.itemId;
          const label = (typeof entry === 'object' && (entry?.nameZh || entry?.name)) || rId;
          if (rId) registerSeedV19Entry(rId, label, 75, 'rare', 'world_event_reward');
        }
      } else if (['rewardItemId', 'itemRewardId', 'dropItemId', 'grantedItemId'].includes(k) && typeof v === 'string') {
        registerSeedV19Entry(v, node.nameZh || node.itemNameZh || v, 75, 'rare', 'world_event_reward');
      } else if (typeof v === 'object') {
        seedEventRewards(v);
      }
    }
  };
  seedEventRewards(WORLD_ENCOUNTERS_CATALOG);
  seedEventRewards(V19_DYNAMIC_WORLD_EVENTS_18);
  seedEventRewards(V18_ISEKAI_WORLD_EVENTS);
  for (const [exId, ex] of Object.entries(EXHIBITS || {})) {
    registerSeedV19Entry(exId, ex.title || ex.name || exId, 30, 'uncommon', 'quest_exhibit');
  }
  for (const sq of Object.values(SIDE_QUESTS || {})) {
    seedEventRewards(sq);
  }
  for (const comm of V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS || []) {
    for (const rId of comm.rewardItemIds || []) {
      registerSeedV19Entry(rId, `${comm.titleZh || comm.id}馈礼`, 42, 'rare', 'emergent_commission_reward');
    }
  }
}

bootstrapV19LeafCatalogsIntoMerchantRegistry();

/**
 * Synchronizes any remaining unified catalog entries (such as the 91 3D weapons, 42 small-critter
 * ecological drops & 236 pantry seasonings from ItemReachabilityGraphAuditor) into the live buyback registry.
 */
export function registerUnifiedV19ReachableItemsCatalog(entries = []) {
  const list = Array.isArray(entries)
    ? entries
    : entries instanceof Map
      ? Array.from(entries.values())
      : Object.values(entries || {});
  let added = 0;
  for (const raw of list) {
    if (!raw || !raw.id) continue;
    if (!V19_UNIFIED_MERCHANT_ITEM_REGISTRY.has(raw.id)) {
      const rawRef = raw.rawSourceRef && typeof raw.rawSourceRef === 'object' ? raw.rawSourceRef : {};
      const inferredSlot =
        raw.domainCategory === 'weapon_3d_blueprint'
          ? (rawRef.slot === 'offHand' ? 'offHand' : 'mainHand')
          : typeof raw.slot === 'string' && !/^\d+$/.test(raw.slot)
            ? raw.slot
            : typeof rawRef.slot === 'string' && !/^\d+$/.test(rawRef.slot)
              ? rawRef.slot
              : undefined;
      registerSeedV19Entry(
        raw.id,
        raw.nameZh || raw.name || raw.id,
        raw.buyPrice ?? raw.baseValue ?? 12,
        raw.rarity || 'common',
        raw.domainCategory || raw.category || 'material',
        {
          domainCategory: raw.domainCategory,
          slot: inferredSlot,
          twoHanded: rawRef.slot === 'dualHands' || Boolean(raw.twoHanded || rawRef.twoHanded || rawRef.isTwoHanded),
        }
      );
      added++;
    }
  }
  return { totalRegistered: V19_UNIFIED_MERCHANT_ITEM_REGISTRY.size, newlyAdded: added };
}

const V19_BUYBACK_COMMON_ALIASES = Object.freeze({
  produce_cloud_white_wool: 'prod_prime_white_wool',
  wool_fleece: 'prod_prime_white_wool',
  produce_wildflower_comb_honey: 'wild_forest_honey_jar',
  iron_ingot: 'ingot_cast_pig_iron',
  cold_iron_ingot: 'raw_cold_iron_ingot',
  ore_cold_iron_ingot: 'raw_cold_iron_ingot',
  mithral_ingot: 'ingot_deepwell_mithril_alloy',
  mithril_ingot: 'ingot_deepwell_mithril_alloy',
  seasoned_ash: 'eb_seasoned_cedar_heartwood_beams',
  aether_crystal: 'gem_amethyst_crystal',
  crimson_fang: 'monster_core_c_wyvern_flame_heart',
  hostile_boss_trophy: 'monster_core_a_abyssal_behemoth_orb',
  cured_hide: 'ing_cured_boar_hide_leather',
  empty_glass_apothecary_vial: 'empty_glass_vial',
  flax_fiber: 'crop_silverstream_flax',
  crop_linen_flax: 'crop_silverstream_flax',
  ing_farm_eggs: 'ing_golden_hen_egg',
  ing_goldensheaf_wheat: 'ing_goldensheaf_flour',
  ing_slime_gelatin: 'monster_core_f_cracked_slime_shard',
  ing_undine_spring: 'undine_pure_mana_spring_water',
  lateen_merchant_cutter: 'vessel_charter_lateen_merchant_cutter',
  twin_mast_armed_caravel: 'vessel_charter_twin_mast_armed_caravel',
  coastal_wooden_skiff: 'vessel_charter_coastal_wooden_skiff',
  dwarven_steam_paddle_barge: 'vessel_charter_dwarven_steam_paddle_barge',
  timber: 'seasoned_oak_plank_bundle',
  ashlar_stone: 'cut_ashlar_granite_pallet',
  stone: 'cut_ashlar_granite_pallet',
  roof_tiles: 'kiln_slate_roof_tile_crate',
  tile: 'kiln_slate_roof_tile_crate',
});

export function resolveUnifiedMerchantOrLootItem(itemId) {
  const key = String(itemId || '').trim();
  if (!key) return null;
  const direct = ITEM_CATALOG[key] || V19_UNIFIED_MERCHANT_ITEM_REGISTRY.get(key);
  if (direct) return direct;
  const aliased = V19_BUYBACK_COMMON_ALIASES[key];
  return aliased ? (ITEM_CATALOG[aliased] || V19_UNIFIED_MERCHANT_ITEM_REGISTRY.get(aliased) || null) : null;
}

export function canMerchantAcceptBuybackDomain(buildingRoleOrLineage = 'general', itemOrId = null) {
  const role = String(buildingRoleOrLineage || 'general').trim().toLowerCase();
  if (role === 'myconid' || role === 'myconid_spore_grove_commune') return false; // Barter-only, refuses gold
  if (role === 'general' || role === 'town_general_storekeeper' || role === 'highway_donkey_peddler' || role === 'cross_polity_caravan_leader') {
    return true;
  }
  const domain = classifyV19ItemBuybackDomain(itemOrId);
  const rule = MERCHANT_BUYBACK_DOMAIN_RULES[domain];
  if (!rule) return true;
  if (role === 'rustic_stall' || role === 'rustic_village_barter_stall_and_well') {
    const resolved = resolveUnifiedMerchantOrLootItem(typeof itemOrId === 'object' ? itemOrId?.id : itemOrId);
    return (resolved?.baseValue || 99) <= 24 && (domain === 'husbandry_and_crops' || domain === 'wine_and_cuisine' || domain === 'ecological_critter_and_honey');
  }
  return rule.acceptedBuildingRoles.some((r) => role.includes(r) || r.includes(role));
}

export function calculateMerchantTradePrice(
  itemId,
  {
    isBuying = true,
    speakerUnit = null,
    factionReputation = 0,
    merchantLineageId = null,
    buildingRole = null,
  } = {}
) {
  const item = resolveUnifiedMerchantOrLootItem(itemId);
  if (!item) return 0;

  const baseVal = Math.max(1, Number(item.baseValue ?? item.buyPrice ?? item.priceGold ?? 10));
  const rep = Math.max(-100, Math.min(100, Number(factionReputation) || 0));
  const persuasionBonus = speakerUnit ? getSkillBonus(speakerUnit, '游说') : 0;
  const chaMod = speakerUnit ? getAbilityMod(speakerUnit.abilities?.CHA ?? 10) : 0;
  const socialScore = Math.max(-4, Math.min(12, Math.max(persuasionBonus, chaMod)));

  // Global minimum possible buy price at maximum reputation (+100) & maximum persuasion (+12)
  const minPossibleBuy = baseVal === 1 ? 1 : Math.max(2, Math.round(baseVal * 0.82));

  if (isBuying) {
    if (baseVal === 1) return 1;
    const discountFactor = 1.15 - rep * 0.0016 - socialScore * 0.016;
    const clampedFactor = Math.max(0.82, Math.min(1.55, discountFactor));
    return Math.max(minPossibleBuy, Math.round(baseVal * clampedFactor));
  }

  // Strict Anti-Arbitrage Law: sellPrice <= 0.75 * min(sameContextBuyPrice, minPossibleBuy)
  if (minPossibleBuy <= 1) return 0.5;
  const sameContextBuy = calculateMerchantTradePrice(itemId, {
    isBuying: true,
    speakerUnit,
    factionReputation: rep,
    merchantLineageId,
  });
  const hardAntiArbitrageCap = Math.max(
    1,
    Math.floor(Math.min(minPossibleBuy, sameContextBuy) * V19_ANTI_ARBITRAGE_MAX_SELL_RATIO)
  );

  const lineage = merchantLineageId ? MERCHANT_SPECIALIZATION_LINEAGES[merchantLineageId] : null;
  const lineageBoost =
    lineage && item.supplyChainOrigin && lineage.preferredSupplyOrigins.includes(item.supplyChainOrigin)
      ? (lineage.originSellBonusMultiplier - 1.0) * 0.35
      : 0;
  const domain = classifyV19ItemBuybackDomain(item);
  const domainRule = MERCHANT_BUYBACK_DOMAIN_RULES[domain];
  const roleStr = String(buildingRole || merchantLineageId || '').toLowerCase();
  const isDomainSpecialist = Boolean(
    domainRule && roleStr && domainRule.specialistRoles.some((r) => roleStr.includes(r))
  );
  const domainBoost = isDomainSpecialist ? 0.08 : 0;

  const sellFactor = 0.44 + rep * 0.0009 + socialScore * 0.009 + lineageBoost + domainBoost;
  const clampedSellFactor = Math.max(0.24, Math.min(0.61, sellFactor));
  return Math.max(1, Math.min(hardAntiArbitrageCap, Math.round(baseVal * clampedSellFactor)));
}

/**
 * Evaluates a V19 specialist counter buy/sell quote with opaque hidden-affinity perks
 * (small-change wipe, friendly shortfall tab, under-counter unlock) and ZERO numeric affinity leakage.
 */
export function evaluateOnSiteSpecialistBuybackQuote({
  merchantId = 'specialist_counter',
  npcId = null,
  npcNameZh = '坐堂老掌柜',
  buildingRole = 'general',
  itemId,
  action = 'sell',
  quantity = 1,
  hiddenAffinityEngine = null,
} = {}) {
  const item = resolveUnifiedMerchantOrLootItem(itemId);
  if (!item) return { ok: false, reasonCode: 'UNKNOWN_V19_ITEM', itemId };
  const qty = Math.max(1, Math.floor(Number(quantity) || 1));
  const act = String(action || 'sell').toLowerCase();
  const role = String(buildingRole || 'general').toLowerCase();

  if (role === 'myconid' || role === 'myconid_spore_grove_commune') {
    return {
      ok: false,
      reasonCode: 'MYCONID_BARTER_ONLY_NO_GOLD',
      hint: '蕈人孢子林公社不识世俗金币，唯以发光孢子晶簇、地表花种或清冽山泉以物易物',
    };
  }

  const engine = hiddenAffinityEngine instanceof HiddenAffinityEngine ? hiddenAffinityEngine : null;
  const demeanor = engine
    ? engine.evaluateOrganicNpcDemeanor(npcId || merchantId, { npcNameZh, occupationId: role })
    : null;
  if (demeanor?.tradeDisposition?.refusesTrade) {
    return {
      ok: false,
      reasonCode: 'MERCHANT_REFUSES_HOSTILE_PATRON',
      shopkeeperLineZh: demeanor.tradeDisposition.merchantMannerZh,
    };
  }

  const baseBuyUnit = calculateMerchantTradePrice(item.id, { isBuying: true, buildingRole: role });
  const minFloorUnit = baseBuyUnit <= 2 ? baseBuyUnit : Math.max(2, Math.ceil(baseBuyUnit * 0.90));

  if (act === 'buy') {
    const rawTotal = baseBuyUnit * qty;
    let finalTotal = rawTotal;
    let smallChangeWiped = false;
    if (demeanor?.tradeDisposition?.roundsDownSmallChange && rawTotal >= 5) {
      const floorTotal = minFloorUnit * qty;
      const wipe = Math.max(1, Math.min(6, Math.floor(rawTotal * 0.06)));
      finalTotal = Math.max(floorTotal, rawTotal - wipe);
      smallChangeWiped = finalTotal < rawTotal;
    }
    return {
      ok: true,
      action: 'buy',
      itemId: item.id,
      itemNameZh: item.nameZh || item.name,
      quantity: qty,
      unitPriceGold: Number((finalTotal / qty).toFixed(2)),
      totalGold: finalTotal,
      smallChangeWiped,
      attitudeKey: demeanor?.tradeDisposition?.attitudeKey || 'neutral_polite',
      shopkeeperLineZh: smallChangeWiped
        ? `${npcNameZh}拨回两颗算珠笑道：“老街坊常来照顾生意，零头替你抹去了！”`
        : (demeanor?.tradeDisposition?.merchantMannerZh || `${npcNameZh}按柜上明码牌价点清货物递与你。`),
    };
  }

  if (!canMerchantAcceptBuybackDomain(role, item)) {
    return {
      ok: false,
      reasonCode: 'MERCHANT_OUTSIDE_TRADE_DOMAIN',
      itemId: item.id,
      buildingRole: role,
      hint: `${npcNameZh}摆手道：“小店不做这一行的买卖，请拿去对口的专精店铺掌柜那儿问价吧。”`,
    };
  }

  const hardUnitCap = minFloorUnit <= 1
    ? 0.5
    : Math.max(1, Math.floor(minFloorUnit * V19_ANTI_ARBITRAGE_MAX_SELL_RATIO));
  let unitSell = calculateMerchantTradePrice(item.id, { isBuying: false, buildingRole: role });
  if (demeanor?.tradeDisposition?.roundsDownSmallChange && minFloorUnit > 1) {
    unitSell = Math.min(hardUnitCap, Math.round(unitSell * 1.05));
  } else {
    unitSell = Math.min(hardUnitCap, unitSell);
  }
  const totalPayout = minFloorUnit <= 1 ? Number((0.5 * qty).toFixed(2)) : unitSell * qty;

  return {
    ok: true,
    action: 'sell',
    itemId: item.id,
    itemNameZh: item.nameZh || item.name,
    buybackDomain: classifyV19ItemBuybackDomain(item),
    quantity: qty,
    unitPriceGold: Number((totalPayout / qty).toFixed(2)),
    totalGold: totalPayout,
    antiArbitrageCeilingUnitGold: hardUnitCap,
    attitudeKey: demeanor?.tradeDisposition?.attitudeKey || 'neutral_polite',
    shopkeeperLineZh: `${npcNameZh}细验成色后颔首道：“成色地道，按咱们行当公道价现钱收进柜里了。”`,
  };
}

/**
 * Stateful Economy, Inventory, Consumable & Merchant Manager
 */
export class EquipmentAndEconomyManager {
  constructor({ initialGold = 120, initialItems = {}, seed = 'cinder_economy_v7', hiddenAffinityEngine = null } = {}) {
    this.roller = new DiceRoller(seed);
    this.gold = Math.max(0, Math.floor(Number(initialGold) || 0));
    this.items = new Map();
    this.hiddenAffinityEngine =
      hiddenAffinityEngine instanceof HiddenAffinityEngine
        ? hiddenAffinityEngine
        : new HiddenAffinityEngine({ seed: `${seed}_hidden_bonds` });

    for (const [id, qty] of Object.entries(initialItems)) {
      if (resolveUnifiedMerchantOrLootItem(id) && qty > 0) {
        this.items.set(id, Math.floor(qty));
      }
    }

    // Clone regional merchants so stock & finite merchantPurseGold / goldReserve mutate cleanly during gameplay
    this.merchants = new Map();
    for (const [mId, meta] of Object.entries(MERCHANT_CATALOG)) {
      const purse = Math.max(85, Number(meta.merchantPurseGold ?? meta.goldReserve ?? 420));
      this.merchants.set(mId, {
        ...meta,
        goldReserve: purse,
        merchantPurseGold: purse,
        tabsByPlayer: new Map(),
        stock: meta.stock.map((s) => ({ ...s }))
      });
    }

    // Track opened state for the 16 3D world chests & sarcophagi
    this.containers = new Map();
    for (const c of WORLD_TREASURE_CONTAINERS) {
      this.containers.set(c.id, { ...c, opened: false });
    }
  }

  addItem(itemId, quantity = 1) {
    if (!resolveUnifiedMerchantOrLootItem(itemId) || quantity <= 0) return false;
    this.items.set(itemId, (this.items.get(itemId) || 0) + Math.floor(quantity));
    return true;
  }

  removeItem(itemId, quantity = 1) {
    const have = this.items.get(itemId) || 0;
    if (have < quantity) return false;
    const next = have - Math.floor(quantity);
    if (next <= 0) this.items.delete(itemId);
    else this.items.set(itemId, next);
    return true;
  }

  getItemQuantity(itemId) {
    return this.items.get(itemId) || 0;
  }

  _verifyOptionalCounterProximity(merchant, options = {}) {
    if (!options || (!options.playerState && !options.enforceOnSiteProximity)) return null;
    const pState = options.playerState;
    if (!pState || pState.isRemoteUiCall === true || pState.remoteCloudAttempt === true) {
      return {
        ok: false,
        reasonCode: 'REQUIRES_PHYSICAL_MERCHANT_PROXIMITY',
        reason: '需走到实体商店柜台前（4.5m 内）与掌柜当面交易。',
      };
    }
    const pPos = pState.position || pState.worldPos || pState;
    const mPos = options.merchantWorldPos || merchant?.worldPos || merchant?.position;
    if (!mPos || !Number.isFinite(Number(pPos?.x)) || !Number.isFinite(Number(pPos?.z))) {
      return {
        ok: false,
        reasonCode: 'REQUIRES_PHYSICAL_MERCHANT_PROXIMITY',
        reason: '缺少角色或柜台三维空间坐标，拒绝远程云交易。',
      };
    }
    const dy = Number.isFinite(Number(pPos.y)) && Number.isFinite(Number(mPos.y)) ? Number(pPos.y) - Number(mPos.y) : 0;
    const dist = Math.hypot(Number(pPos.x) - Number(mPos.x), dy, Number(pPos.z) - Number(mPos.z));
    if (!Number.isFinite(dist) || dist > V19_ON_SITE_COUNTER_MAX_DISTANCE_M) {
      return {
        ok: false,
        reasonCode: 'REQUIRES_PHYSICAL_MERCHANT_PROXIMITY',
        distanceMeters: Number.isFinite(dist) ? Number(dist.toFixed(3)) : null,
        maxAllowedMeters: V19_ON_SITE_COUNTER_MAX_DISTANCE_M,
        reason: '距离店铺柜台超过 4.5m，请走近掌柜后再行当面交易。',
      };
    }
    if (options.worldClock !== undefined && !merchant?.allNightOpen) {
      const hour = normalizeRoutineHour(options.worldClock);
      const shichen = resolveShichenFromHour(hour);
      if (shichen.id === 'hai' || shichen.id === 'zi' || shichen.id === 'chou' || shichen.id === 'yin') {
        return {
          ok: false,
          reasonCode: 'MERCHANT_CLOSED_FOR_NIGHT_SLEEP',
          reason: '夜深铺面已落闩打烊，请待天明开市再来。',
        };
      }
    }
    return null;
  }

  getMerchantCatalogView(merchantId, { speakerUnit = null, factionReputations = {}, hideNumericReputation = false } = {}) {
    const merchant = this.merchants.get(merchantId);
    if (!merchant) return null;
    const rep = Number(factionReputations[merchant.factionId]) || 0;
    const repTier = resolveReputationDiscountTier(rep);
    const lineage = MERCHANT_SPECIALIZATION_LINEAGES[merchant.lineageId] || MERCHANT_SPECIALIZATION_LINEAGES.kingdom_guild_quartermaster;
    const barterRecipes = BARTER_EXCHANGE_RECIPES.filter(
      (r) => r.factionId === merchant.factionId || r.merchantLineage === merchant.lineageId
    );
    const view = {
      id: merchant.id,
      name: merchant.name,
      title: merchant.title,
      lineageId: lineage.id,
      lineageNameZh: lineage.nameZh,
      anchorId: merchant.anchorId,
      factionId: merchant.factionId,
      icon: merchant.icon,
      goldReserve: merchant.goldReserve,
      merchantPurseGold: merchant.merchantPurseGold ?? merchant.goldReserve,
      greeting: merchant.greeting,
      supportsBarter: Boolean(lineage.supportsBarter),
      supportsRelicAppraisal: Boolean(lineage.supportsRelicAppraisal),
      barterRecipes,
      stock: merchant.stock
        .filter((entry) => entry.quantity > 0 && resolveUnifiedMerchantOrLootItem(entry.itemId) && rep >= Number(entry.minRepRequired ?? -100))
        .map((entry) => {
          const item = resolveUnifiedMerchantOrLootItem(entry.itemId);
          return {
            ...item,
            stockQuantity: entry.quantity,
            buyPrice: calculateMerchantTradePrice(item.id, {
              isBuying: true,
              speakerUnit,
              factionReputation: rep
            }),
            sellPrice: calculateMerchantTradePrice(item.id, {
              isBuying: false,
              speakerUnit,
              factionReputation: rep,
              merchantLineageId: merchant.lineageId
            })
          };
        })
    };
    if (!hideNumericReputation) {
      view.reputation = rep;
      view.reputationTier = repTier;
    }
    return view;
  }

  buyItem(merchantId, itemId, quantity = 1, options = {}) {
    const { speakerUnit = null, factionReputations = {} } = options;
    const merchant = this.merchants.get(merchantId);
    if (!merchant) return { ok: false, reason: `未找到行商：${merchantId}。` };
    const gateErr = this._verifyOptionalCounterProximity(merchant, options);
    if (gateErr) return gateErr;

    const item = resolveUnifiedMerchantOrLootItem(itemId);
    if (!item) return { ok: false, reason: `未知商品：${itemId}。` };
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));

    const stockEntry = merchant.stock.find((s) => s.itemId === itemId);
    if (!stockEntry || stockEntry.quantity < qty) {
      return { ok: false, reason: `${merchant.name} 处 ${item.name} 库存不足。` };
    }

    const rep = Number(factionReputations[merchant.factionId]) || 0;
    const unitPrice = calculateMerchantTradePrice(itemId, {
      isBuying: true,
      speakerUnit,
      factionReputation: rep
    });
    const totalCost = unitPrice * qty;

    if (this.gold < totalCost) {
      return {
        ok: false,
        reason: `银币不足：购买 ${item.name}x${qty} 需 ${totalCost} 银币（当前持有 ${this.gold} 银币）。`
      };
    }

    this.gold = Number((this.gold - totalCost).toFixed(2));
    merchant.goldReserve = Number((merchant.goldReserve + totalCost).toFixed(2));
    merchant.merchantPurseGold = merchant.goldReserve;
    stockEntry.quantity -= qty;
    this.addItem(itemId, qty);

    return {
      ok: true,
      merchantId,
      itemId,
      quantity: qty,
      unitPrice,
      totalCost,
      merchantPurseGold: merchant.merchantPurseGold,
      remainingPartyGold: this.gold,
      logEntry: {
        icon: item.icon || VECTOR_ICONS.PACK,
        category: 'trade',
        text: `向 ${merchant.name} 购入 ${item.name}x${qty}，支付 ${totalCost} 枚银币（单价 ${unitPrice}）。`
      }
    };
  }

  sellItem(merchantId, itemId, quantity = 1, options = {}) {
    const { speakerUnit = null, factionReputations = {}, buildingRole = null } = options;
    const merchant = this.merchants.get(merchantId);
    if (!merchant) return { ok: false, reason: `未找到行商：${merchantId}。` };
    const gateErr = this._verifyOptionalCounterProximity(merchant, options);
    if (gateErr) return gateErr;

    const item = resolveUnifiedMerchantOrLootItem(itemId);
    if (!item) return { ok: false, reason: `未知物品：${itemId}。` };
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));

    if (this.getItemQuantity(itemId) < qty) {
      return { ok: false, reason: `行囊中 ${item.name} 数量不足 ${qty} 件。` };
    }

    const roleKey = buildingRole || merchant.buildingRole || 'general';
    if (buildingRole && !canMerchantAcceptBuybackDomain(roleKey, item)) {
      return {
        ok: false,
        reasonCode: 'MERCHANT_OUTSIDE_TRADE_DOMAIN',
        reason: `${merchant.name} 摆手道：本店只收对口行当的货物。`,
      };
    }

    const rep = Number(factionReputations[merchant.factionId]) || 0;
    const unitPrice = calculateMerchantTradePrice(itemId, {
      isBuying: false,
      speakerUnit,
      factionReputation: rep,
      merchantLineageId: merchant.lineageId,
      buildingRole: roleKey,
    });
    const totalEarned = Number((unitPrice * qty).toFixed(2));

    const purseAvail = Number(merchant.merchantPurseGold ?? merchant.goldReserve ?? 0);
    if (purseAvail < totalEarned) {
      return {
        ok: false,
        reasonCode: 'INSUFFICIENT_MERCHANT_PURSE_GOLD',
        merchantPurseGold: purseAvail,
        reason: `${merchant.name} 手头周转现银不足（仅剩 ${purseAvail} 银币）。`,
      };
    }

    this.removeItem(itemId, qty);
    merchant.goldReserve = Number((purseAvail - totalEarned).toFixed(2));
    merchant.merchantPurseGold = merchant.goldReserve;
    this.gold = Number((this.gold + totalEarned).toFixed(2));

    const existingStock = merchant.stock.find((s) => s.itemId === itemId);
    if (existingStock) existingStock.quantity += qty;
    else merchant.stock.push({ itemId, quantity: qty });

    return {
      ok: true,
      merchantId,
      itemId,
      buybackDomain: classifyV19ItemBuybackDomain(item),
      quantity: qty,
      unitPrice,
      totalEarned,
      merchantPurseGold: merchant.merchantPurseGold,
      remainingPartyGold: this.gold,
      logEntry: {
        icon: item.icon || VECTOR_ICONS.PACK,
        category: 'trade',
        text: `向 ${merchant.name} 出售 ${item.name}x${qty}，换得 ${totalEarned} 枚银币。`
      }
    };
  }

  equipItemOnUnit(unit, itemId) {
    return equipItemOnUnit(unit, itemId, this);
  }

  unequipItemFromUnit(unit, slot) {
    return unequipItemFromUnit(unit, slot, this);
  }

  /**
   * Executes consumable items (Alchemist's Fire Flask, Elixir of Hill Giant Strength,
   * Potion of Speed, Healing Potions, Speak with Dead Scroll, and Spell Scrolls!)
   */
  useConsumableOnUnit(
    actorUnit,
    itemId,
    {
      targetUnit = null,
      targetPoint = null,
      mode = 'use',
      allUnits = [],
      hazards = [],
      combatEngine = null
    } = {}
  ) {
    const item = ITEM_CATALOG[itemId];
    if (!item || item.category !== 'consumable') {
      return { ok: false, reason: '该物品并非可用消耗品或卷轴。' };
    }
    if (this.getItemQuantity(itemId) <= 0) {
      return { ok: false, reason: `行囊中已无 ${item.name}。` };
    }

    const eff = item.consumableEffect || {};
    const recipient = targetUnit || actorUnit;
    this.removeItem(itemId, 1);

    // 1A. V19 Antidote Powder / Poison Cure
    if (eff.type === 'cure_poison') {
      const cleared = [];
      for (const condId of eff.clearsConditions || ['poisoned']) {
        if (hasCondition(recipient, condId)) {
          removeCondition(recipient, condId);
          cleared.push(condId);
        }
      }
      return {
        ok: true,
        effectType: 'cure_poison',
        clearedConditions: cleared,
        recipientId: recipient.id,
        logEntry: {
          icon: VECTOR_ICONS.POTION,
          category: 'consumable',
          text: `${actorUnit.name} 为 ${recipient.name} 服下 ${item.name}，已吸附毒质并解除中毒不适。`
        }
      };
    }

    // 1B. V19 Pet-Taming Jerky & Cat Treats
    if (eff.type === 'pet_taming_feed') {
      const gain = Number(eff.affinityGain) || 15;
      recipient.petAffinity = Math.min(100, (Number(recipient.petAffinity) || 0) + gain);
      return {
        ok: true,
        effectType: 'pet_taming_feed',
        affinityGain: gain,
        newAffinity: recipient.petAffinity,
        targetSpecies: eff.targetSpecies || 'beast',
        recipientId: recipient.id,
        logEntry: {
          icon: VECTOR_ICONS.PACK,
          category: 'consumable',
          text: `${actorUnit.name} 投喂 ${item.name}，目标亲密度提升 +${gain}（当前 ${recipient.petAffinity}/100）。`
        }
      };
    }

    // 1C. V19 Hunter Spring Snare Trap
    if (eff.type === 'deploy_snare_trap') {
      const pt = targetPoint || actorUnit.position || { x: 0, y: 0, z: 0 };
      return {
        ok: true,
        effectType: 'deploy_snare_trap',
        trapPoint: { x: pt.x || 0, y: pt.y || 0, z: pt.z || 0 },
        restrainTurns: eff.restrainTurns || 1,
        damageDice: eff.damageDice || '1d6',
        logEntry: {
          icon: VECTOR_ICONS.ANVIL,
          category: 'consumable',
          text: `${actorUnit.name} 在地面布设了 ${item.name}。`
        }
      };
    }

    // 1. Healing Potions & Bandages / Poultices
    if (eff.type === 'heal') {
      const roll = this.roller.rollFormula(eff.healDice || '2d4+2');
      const before = recipient.hp;
      recipient.hp = Math.min(recipient.maxHp, recipient.hp + roll.total);
      const healed = recipient.hp - before;
      return {
        ok: true,
        effectType: 'heal',
        healed,
        recipientId: recipient.id,
        logEntry: {
          icon: VECTOR_ICONS.POTION,
          category: 'consumable',
          text: `${actorUnit.name} 使用 ${item.name}，令 ${recipient.name} 恢复 ${healed} 点生命值。`
        }
      };
    }

    // 2. Elixir of Hill Giant Strength (STR = 19 until Long Rest)
    if (eff.type === 'set_ability_until_long_rest') {
      ensureUnitPaperdollState(recipient);
      addCondition(recipient, eff.conditionId || 'elixir_giant_strength', 999, actorUnit.id, {
        untilLongRest: true
      });
      recomputeUnitEquipmentStats(recipient);
      return {
        ok: true,
        effectType: 'elixir_strength',
        newSTR: recipient.abilities.STR,
        recipientId: recipient.id,
        logEntry: {
          icon: VECTOR_ICONS.POTION,
          category: 'consumable',
          text: `${recipient.name} 饮下 ${item.name}，周身筋肉如铁铸般暴涨，力量属性恒定升至 ${recipient.abilities.STR} 直至长休！`
        }
      };
    }

    // 3. Potion of Speed (Haste: +1 Action, +2 AC, +3.0m move for 3 turns)
    if (eff.type === 'haste_buff') {
      addCondition(recipient, 'hasted', eff.durationTurns || 3, actorUnit.id, {
        extraActions: eff.extraActions || 1,
        acBonus: eff.acBonus || 2,
        moveSpeedBonus: eff.moveSpeedBonus || 3.0
      });
      recipient.action = (Number(recipient.action) || 0) + (eff.extraActions || 1);
      recipient.acBonusTemp = (Number(recipient.acBonusTemp) || 0) + (eff.acBonus || 2);
      recipient.moveRemaining = (Number(recipient.moveRemaining) || 0) + (eff.moveSpeedBonus || 3.0);
      return {
        ok: true,
        effectType: 'haste',
        durationTurns: eff.durationTurns || 3,
        recipientId: recipient.id,
        logEntry: {
          icon: VECTOR_ICONS.POTION,
          category: 'consumable',
          text: `${recipient.name} 饮下 ${item.name} 进入《加速术》状态（3 回合）：立即获得 +1 完整动作、+2 AC 与 +3.0m 移动力！`
        }
      };
    }

    // 4. Throwable Alchemist's Fire Flask (2d6 Fire AoE + fire surface + barrel chain detonation!)
    if (eff.type === 'throwable_aoe') {
      const impact = targetPoint || targetUnit?.position || actorUnit.position;
      const radius = eff.radius || 2.5;
      const hitVictims = [];
      for (const u of allUnits) {
        if (!u || u.hp <= 0) continue;
        const dx = (u.position?.x || 0) - (impact.x || 0);
        const dz = (u.position?.z || 0) - (impact.z || 0);
        if (Math.hypot(dx, dz) <= radius) {
          const dmg = this.roller.rollFormula(eff.damageDice || '2d6').total;
          const finalDmg = Array.isArray(u.resistances) && u.resistances.includes('Fire')
            ? Math.max(1, Math.floor(dmg / 2))
            : dmg;
          u.hp = Math.max(0, u.hp - finalDmg);
          hitVictims.push({ unitId: u.id, name: u.name, damage: finalDmg });
        }
      }
      let spawnedSurface = {
        type: eff.spawnsSurface || 'fire',
        x: impact.x || 0,
        y: impact.y || 0,
        z: impact.z || 0,
        radius,
        turnsRemaining: eff.surfaceTurns || 3,
        ownerId: actorUnit.id
      };
      if (combatEngine && typeof combatEngine.addSurface === 'function') {
        spawnedSurface = combatEngine.addSurface(spawnedSurface);
      }

      let barrelChain = null;
      if (Array.isArray(hazards) && hazards.length > 0) {
        barrelChain = checkBarrelDetonation(hazards, impact, radius, 'Fire', allUnits, {
          roller: this.roller,
          combatEngine
        });
      }

      return {
        ok: true,
        effectType: 'throwable_aoe',
        impactPoint: impact,
        hitVictims,
        spawnedSurface,
        barrelChain,
        logEntry: {
          icon: VECTOR_ICONS.FIREBALL,
          category: 'consumable',
          text: `${actorUnit.name} 掷碎 ${item.name}，烈焰在半径 ${radius}m 内爆燃${
            hitVictims.length > 0 ? `，灼伤 ${hitVictims.map((v) => `${v.name}(${v.damage})`).join('、')}` : ''
          }！`
        }
      };
    }

    // 5. Speak with Dead Scroll
    if (eff.type === 'ritual_speak_with_dead') {
      addCondition(actorUnit, 'corpse_whisper_insight', eff.durationTurns || 5, actorUnit.id);
      return {
        ok: true,
        effectType: 'speak_with_dead',
        grantedClueTag: 'corpse_testimony_unlocked',
        logEntry: {
          icon: VECTOR_ICONS.SCROLL,
          category: 'consumable',
          text: `${actorUnit.name} 展开 ${item.name}，惨绿灵光自亡者唇齿间浮起，死者生前目睹的秘铸司暗记尽数显现。`
        }
      };
    }

    // 5B. V18 Isekai Return Wing Feather Talisman, Mana Condenser & Peddler Scrolls
    if (eff.type === 'dungeon_safe_return_teleport') {
      return {
        ok: true,
        effectType: 'dungeon_safe_return_teleport',
        destinationAnchorId: eff.destinationAnchorId || 'anchor_mill_gorge',
        destinationLabelZh: eff.destinationLabelZh || '地表灰星冒险者公会正门广场',
        logEntry: {
          icon: VECTOR_ICONS.SCROLL,
          category: 'consumable',
          text: `${actorUnit.name} 捏碎 ${item.name}，空间白羽法阵包裹全队，自迷宫安全屋瞬移返回【${eff.destinationLabelZh || '地表公会大门'}】！`
        }
      };
    }

    if (eff.type === 'restore_spell_slot') {
      const maxLv = eff.maxSlotLevel || 2;
      let restoredLevel = 0;
      if (recipient.spellSlots && recipient.maxSpellSlots) {
        for (let lv = maxLv; lv >= 1; lv--) {
          const cur = Number(recipient.spellSlots[lv] || 0);
          const mx = Number(recipient.maxSpellSlots[lv] || 0);
          if (cur < mx) {
            recipient.spellSlots[lv] = cur + 1;
            restoredLevel = lv;
            break;
          }
        }
      }
      return {
        ok: true,
        effectType: 'restore_spell_slot',
        restoredSlotLevel: restoredLevel,
        recipientId: recipient.id,
        logEntry: {
          icon: VECTOR_ICONS.POTION,
          category: 'consumable',
          text: `${recipient.name} 饮下 ${item.name}，以太灵流充盈识海${restoredLevel > 0 ? `，恢复了 1 个 ${restoredLevel} 环法术位` : '，施法精神焕然一新'}！`
        }
      };
    }

    if (eff.type === 'permanent_spatial_carry_upgrade' || eff.type === 'summon_familiar_slime_helper') {
      const kgGain = Number(eff.carryCapacityBonusKg || 25);
      this.permanentSpatialCarryBonusKg = (Number(this.permanentSpatialCarryBonusKg) || 0) + kgGain;
      if (eff.grantsAcidResistance && Array.isArray(recipient.resistances) && !recipient.resistances.includes('Acid')) {
        recipient.resistances.push('Acid');
      }
      return {
        ok: true,
        effectType: eff.type,
        carryCapacityBonusKgAdded: kgGain,
        totalPermanentSpatialBonusKg: this.permanentSpatialCarryBonusKg,
        logEntry: {
          icon: VECTOR_ICONS.POUCH,
          category: 'consumable',
          text: `${actorUnit.name} 施展 ${item.name}，队伍次元行囊负重上限额外提升 +${kgGain}kg！`
        }
      };
    }

    if (eff.type === 'permanent_appraisal_skill_tome') {
      const gain = Number(eff.appraisalBonusGain || 3);
      recipient.innateAppraisalBonus = (Number(recipient.innateAppraisalBonus) || 0) + gain;
      recomputeUnitEquipmentStats(recipient);
      return {
        ok: true,
        effectType: 'permanent_appraisal_skill_tome',
        appraisalBonusGain: gain,
        newAppraisalBonus: recipient.appraisalSkillBonus,
        logEntry: {
          icon: VECTOR_ICONS.MONOCLE,
          category: 'consumable',
          text: `${recipient.name} 参悟 ${item.name}，灵视真眼觉醒，自主【真眼鉴定】加值永久 +${gain}！`
        }
      };
    }

    if (
      eff.type === 'slime_solvent_splash' ||
      eff.type === 'purify_salt_ward' ||
      eff.type === 'erect_dungeon_safe_camp_barrier' ||
      eff.type === 'unlock_isekai_recipe_and_buff' ||
      eff.type === 'inlay_monster_core_to_mainhand'
    ) {
      if (eff.tempHpGranted && recipient) {
        recipient.tempHp = Math.max(Number(recipient.tempHp) || 0, Number(eff.tempHpGranted));
      }
      if (eff.type === 'inlay_monster_core_to_mainhand' && recipient?.meleeWeapon) {
        recipient.meleeWeapon.attackBonus = (Number(recipient.meleeWeapon.attackBonus) || 0) + (eff.attackBonus || 1);
        recipient.meleeWeapon.damageBonus = (Number(recipient.meleeWeapon.damageBonus) || 0) + (eff.damageBonus || 2);
      }
      return {
        ok: true,
        effectType: eff.type,
        recipeUnlocked: eff.recipeId || null,
        tempHpGranted: eff.tempHpGranted || 0,
        logEntry: {
          icon: item.icon || VECTOR_ICONS.SCROLL,
          category: 'consumable',
          text: `${actorUnit.name} 使用了异界秘物 ${item.name}，效果已即时生效！`
        }
      };
    }

    // 6. Spell Scrolls (scribe permanently if mode === 'scribe', or cast immediately)
    if (eff.type === 'spell_scroll') {
      if (mode === 'scribe') {
        const learned = learnSpellFromScroll(actorUnit, eff.spellId);
        if (actorUnit._nakedBaseStats && learned.ok && !actorUnit._nakedBaseStats.innateActions.includes(eff.spellId)) {
          actorUnit._nakedBaseStats.innateActions.push(eff.spellId);
        }
        return {
          ok: learned.ok,
          effectType: 'scribe_scroll',
          spellId: eff.spellId,
          logEntry: {
            icon: VECTOR_ICONS.SCROLL,
            category: 'scroll',
            text: learned.message || `${actorUnit.name} 抄录了 ${item.name}。`
          }
        };
      }
      const sp = SPELLS_AND_ACTIONS[eff.spellId];
      return {
        ok: true,
        effectType: 'cast_scroll',
        spellId: eff.spellId,
        spellLevel: eff.spellLevel || sp?.level || 1,
        logEntry: {
          icon: VECTOR_ICONS.SCROLL,
          category: 'scroll',
          text: `${actorUnit.name} 撕开 ${item.name}，免耗法术位直接引导 ${eff.spellLevel} 环《${sp?.name || eff.spellId}》！`
        }
      };
    }

    return { ok: true, effectType: 'generic' };
  }

  /**
   * Opens one of the 16 3D World Treasure Chests or Sarcophagi (with optional lockpicking check)
   */
  openWorldContainer(containerId, openerUnit = null) {
    const container = this.containers.get(containerId);
    if (!container) return { ok: false, reason: `未找到宝箱或石棺：${containerId}。` };
    if (container.opened) return { ok: false, reason: `${container.name} 已被搜刮一空。` };

    if (container.lockDC > 0 && openerUnit) {
      const sleightBonus = getSkillBonus(openerUnit, '巧手');
      const d20 = this.roller.rollD20({ modifier: sleightBonus });
      if (!d20.isCrit && (d20.isFumble || d20.total < container.lockDC)) {
        return {
          ok: false,
          locked: true,
          lockDC: container.lockDC,
          rollTotal: d20.total,
          reason: `${openerUnit.name} 尝试拨开【${container.name}】暗锁失手（巧手 ${d20.total} vs DC ${container.lockDC}）。`
        };
      }
    }

    container.opened = true;
    const loot = generateLootChestContents(container.tier, this.roller, {
      guaranteedItemIds: container.guaranteedItemIds
    });

    this.gold += loot.gold;
    for (const entry of loot.items) {
      this.addItem(entry.itemId, entry.quantity);
    }

    return {
      ok: true,
      containerId: container.id,
      containerName: container.name,
      anchorId: container.anchorId,
      loot,
      totalPartyGold: this.gold,
      logEntry: {
        icon: VECTOR_ICONS.PACK,
        category: 'loot',
        text: `开启【${container.name}】：${loot.summary}`
      }
    };
  }

  /**
   * V17 Differentiated Merchant Stock Refresh & Wandering Peddler Route Progression:
   * Replenishes gold reserves and rotates lineage-specific stock pools across Kingdom Quartermasters,
   * Six Neutral Enclave Brokers, Ancient Relic Appraisers, and the Roaming Peddler.
   */
  refreshMerchantStockForDay(dayCount = 1, worldContext = {}) {
    const day = Math.max(1, Math.floor(Number(dayCount) || 1));
    const refreshedIds = [];
    let peddlerAnchorId = null;

    for (const [mId, merchant] of this.merchants.entries()) {
      const baseDef = MERCHANT_CATALOG[mId];
      const lineage =
        MERCHANT_SPECIALIZATION_LINEAGES[merchant.lineageId] ||
        MERCHANT_SPECIALIZATION_LINEAGES.kingdom_guild_quartermaster;
      if (day > 1 && day % lineage.refreshCadenceDays !== 0 && lineage.id !== 'wandering_peddler') {
        continue;
      }

      const targetGold = Number(baseDef?.goldReserve || 900);
      merchant.goldReserve = Math.max(merchant.goldReserve, targetGold) + Math.round(targetGold * 0.18);

      // Restore baseline stock minimums
      if (baseDef && Array.isArray(baseDef.stock)) {
        for (const baseEntry of baseDef.stock) {
          const cur = merchant.stock.find((s) => s.itemId === baseEntry.itemId);
          if (!cur) {
            merchant.stock.push({ ...baseEntry });
          } else if (cur.quantity < baseEntry.quantity) {
            cur.quantity = baseEntry.quantity;
          }
        }
      }

      // Inject 1-2 deterministic rotating specialty items from merchant's rotatingPool
      const pool = merchant.rotatingPool || baseDef?.rotatingPool || [];
      if (pool.length > 0) {
        const pickIdx = (day + mId.length) % pool.length;
        const rotItemId = pool[pickIdx];
        if (ITEM_CATALOG[rotItemId]) {
          const existing = merchant.stock.find((s) => s.itemId === rotItemId);
          if (existing) {
            existing.quantity = Math.min(existing.quantity + 1, 4);
          } else {
            merchant.stock.push({ itemId: rotItemId, quantity: 1 });
          }
        }
      }

      // Advance wandering peddler roaming stop across settlements & enclaves
      if (lineage.id === 'wandering_peddler' && Array.isArray(lineage.roamingStops)) {
        const stopIdx = (day - 1 + Number(worldContext.routeOffset || 0)) % lineage.roamingStops.length;
        merchant.anchorId = lineage.roamingStops[stopIdx];
        peddlerAnchorId = merchant.anchorId;
      }

      refreshedIds.push(mId);
    }

    this.lastRefreshedDay = day;
    return {
      ok: true,
      dayCount: day,
      refreshedMerchantIds: refreshedIds,
      wanderingPeddlerAnchorId: peddlerAnchorId,
    };
  }

  /**
   * V17 Item-for-Item Barter System:
   * Supports both structured enclave barter recipes (`recipeId`) and flexible value-equivalent
   * commodity barter (farm harvests, wild forage, creature den trophies, caravan goods) with optional silver balance.
   */
  barterItemsWithMerchant(
    merchantId,
    offerItems = [],
    targetItemId = null,
    { recipeId = null, speakerUnit = null, factionReputations = {}, targetQuantity = 1 } = {}
  ) {
    const merchant = this.merchants.get(merchantId);
    if (!merchant) return { ok: false, reason: `未找到行商：${merchantId}。` };
    const rep = Number(factionReputations[merchant.factionId]) || 0;

    // Mode A: Canonical Enclave / Quartermaster Barter Recipe
    if (recipeId) {
      const recipe = BARTER_EXCHANGE_RECIPES.find((r) => r.recipeId === recipeId);
      if (!recipe) return { ok: false, reason: `未知易物契约配方：${recipeId}。` };
      if (rep < recipe.minReputation) {
        return { ok: false, reason: `阵营声望不足（需 ${recipe.minReputation}，当前 ${rep}）。` };
      }
      for (const req of recipe.requiredItems) {
        if (this.getItemQuantity(req.itemId) < req.quantity) {
          const nm = ITEM_CATALOG[req.itemId]?.name || req.itemId;
          return { ok: false, reason: `易物素材不足：缺少 ${nm}x${req.quantity}。` };
        }
      }
      for (const req of recipe.requiredItems) {
        this.removeItem(req.itemId, req.quantity);
        const st = merchant.stock.find((s) => s.itemId === req.itemId);
        if (st) st.quantity += req.quantity;
        else merchant.stock.push({ itemId: req.itemId, quantity: req.quantity });
      }
      this.addItem(recipe.rewardItemId, recipe.rewardQuantity);
      const rewardProto = ITEM_CATALOG[recipe.rewardItemId];
      this.barterDealsCompleted = (this.barterDealsCompleted || 0) + 1;
      return {
        ok: true,
        mode: 'recipe_barter',
        merchantId,
        recipeId,
        rewardItemId: recipe.rewardItemId,
        rewardQuantity: recipe.rewardQuantity,
        silverDelta: 0,
        remainingPartyGold: this.gold,
        logEntry: {
          icon: rewardProto?.icon || VECTOR_ICONS.PACK,
          category: 'trade',
          text: `与 ${merchant.name} 完成契约易物，换得 ${rewardProto?.name || recipe.rewardItemId}x${recipe.rewardQuantity}。`,
        },
      };
    }

    // Mode B: Value-Equivalent Commodity Barter against Merchant Stock
    const targetProto = ITEM_CATALOG[targetItemId];
    if (!targetProto) return { ok: false, reason: `未知易物目标商品：${targetItemId}。` };
    const wantQty = Math.max(1, Math.floor(Number(targetQuantity) || 1));
    const stockEntry = merchant.stock.find((s) => s.itemId === targetItemId);
    if (!stockEntry || stockEntry.quantity < wantQty) {
      return { ok: false, reason: `${merchant.name} 处 ${targetProto.name} 库存不足。` };
    }

    if (!Array.isArray(offerItems) || offerItems.length === 0) {
      return { ok: false, reason: '未放入任何用于折价易物的物资。' };
    }

    let totalOfferCredit = 0;
    for (const off of offerItems) {
      const oId = off?.itemId;
      const oQty = Math.max(1, Math.floor(Number(off?.quantity) || 1));
      if (!ITEM_CATALOG[oId] || this.getItemQuantity(oId) < oQty) {
        return { ok: false, reason: `行囊中用于易物的 ${ITEM_CATALOG[oId]?.name || oId} 数量不足。` };
      }
      // Barter grants +14% premium over raw cash liquidation when trading physical goods!
      const unitSell = calculateMerchantTradePrice(oId, {
        isBuying: false,
        speakerUnit,
        factionReputation: rep,
        merchantLineageId: merchant.lineageId,
      });
      totalOfferCredit += Math.round(unitSell * 1.14) * oQty;
    }

    const targetUnitBuy = calculateMerchantTradePrice(targetItemId, {
      isBuying: true,
      speakerUnit,
      factionReputation: rep,
      merchantLineageId: merchant.lineageId,
    });
    const totalTargetCost = targetUnitBuy * wantQty;
    const netSilverNeeded = totalTargetCost - totalOfferCredit;

    if (netSilverNeeded > 0 && this.gold < netSilverNeeded) {
      return {
        ok: false,
        reason: `物资折抵 ${totalOfferCredit} 银币后仍需补足 ${netSilverNeeded} 银币（当前持有 ${this.gold} 银币）。`,
      };
    }

    for (const off of offerItems) {
      const oQty = Math.max(1, Math.floor(Number(off.quantity) || 1));
      this.removeItem(off.itemId, oQty);
      const st = merchant.stock.find((s) => s.itemId === off.itemId);
      if (st) st.quantity += oQty;
      else merchant.stock.push({ itemId: off.itemId, quantity: oQty });
    }

    let silverChange = 0;
    if (netSilverNeeded > 0) {
      this.gold -= netSilverNeeded;
      merchant.goldReserve += netSilverNeeded;
      silverChange = -netSilverNeeded;
    } else if (netSilverNeeded < 0) {
      const refund = Math.min(merchant.goldReserve, Math.abs(netSilverNeeded));
      this.gold += refund;
      merchant.goldReserve -= refund;
      silverChange = refund;
    }

    stockEntry.quantity -= wantQty;
    this.addItem(targetItemId, wantQty);
    this.barterDealsCompleted = (this.barterDealsCompleted || 0) + 1;

    return {
      ok: true,
      mode: 'commodity_barter',
      merchantId,
      targetItemId,
      targetQuantity: wantQty,
      offerCreditSilver: totalOfferCredit,
      targetCostSilver: totalTargetCost,
      silverDelta: silverChange,
      remainingPartyGold: this.gold,
      logEntry: {
        icon: targetProto.icon,
        category: 'trade',
        text: `以物资折抵 ${totalOfferCredit} 银币向 ${merchant.name} 易得 ${targetProto.name}x${wantQty}。`,
      },
    };
  }

  /**
   * V17 Ancient Ruin & Labyrinth Mystery Relic Appraisal:
   * Appraises an unidentified sealed dungeon curio at an `ancient_relic_appraiser` into a high-value
   * rare/legendary artifact or faction set piece.
   */
  appraiseUnidentifiedRelic(merchantId, unidentifiedItemId, { factionReputations = {} } = {}) {
    const merchant = this.merchants.get(merchantId);
    if (!merchant) return { ok: false, reason: `未找到鉴定师：${merchantId}。` };
    const lineage = MERCHANT_SPECIALIZATION_LINEAGES[merchant.lineageId];
    if (!lineage || !lineage.supportsRelicAppraisal) {
      return { ok: false, reason: `${merchant.name} 并非古遗迹奇物鉴定师，无法破译封蜡圣物。` };
    }

    const rawProto = ITEM_CATALOG[unidentifiedItemId];
    if (!rawProto || rawProto.category !== 'unidentified_relic') {
      return { ok: false, reason: `${rawProto?.name || unidentifiedItemId} 并非待鉴定古遗物。` };
    }
    if (this.getItemQuantity(unidentifiedItemId) <= 0) {
      return { ok: false, reason: `行囊中并无 ${rawProto.name}。` };
    }

    const rep = Number(factionReputations[merchant.factionId]) || 0;
    const tier = resolveReputationDiscountTier(rep);
    const fee = Math.max(15, Math.round((lineage.appraisalFeeSilver || 45) * tier.buyMultiplier));
    if (this.gold < fee) {
      return { ok: false, reason: `鉴定润笔费不足（需 ${fee} 银币，当前持有 ${this.gold} 银币）。` };
    }

    const pool = Array.isArray(rawProto.appraisalPool) && rawProto.appraisalPool.length > 0
      ? rawProto.appraisalPool
      : ['identified_astral_astrolabe_relic'];
    const pickIdx = Math.floor(this.roller.nextFloat() * pool.length);
    const revealedId = pool[Math.min(pool.length - 1, Math.max(0, pickIdx))];
    const revealedProto = ITEM_CATALOG[revealedId] || ITEM_CATALOG.identified_astral_astrolabe_relic;

    this.gold -= fee;
    merchant.goldReserve += fee;
    this.removeItem(unidentifiedItemId, 1);
    this.addItem(revealedProto.id, 1);

    return {
      ok: true,
      merchantId,
      unidentifiedItemId,
      appraisedItemId: revealedProto.id,
      appraisedItem: revealedProto,
      feePaid: fee,
      netValueGain: revealedProto.baseValue - rawProto.baseValue - fee,
      remainingPartyGold: this.gold,
      logEntry: {
        icon: revealedProto.icon,
        category: 'loot',
        text: `${merchant.name} 破译了 ${rawProto.name}，鉴定出传世真品 ${revealedProto.name}（支付润笔费 ${fee} 银币）！`,
      },
    };
  }

  /**
   * V17 Closed-Loop Cross-System Produce Value Converter:
   * Converts Labyrinth Treasures, Wild Foraged Materials, Homestead Golden Harvests, Creature Den Trophies,
   * and Caravan Specialties into Silver & Guild Supply Vouchers with multi-origin synergy bonuses.
   */
  convertCrossSystemProduceToTradeBundle(produceInputs = {}, { merchantId = null, factionReputations = {} } = {}) {
    const merchant = merchantId ? this.merchants.get(merchantId) : null;
    const lineage = merchant ? MERCHANT_SPECIALIZATION_LINEAGES[merchant.lineageId] : null;
    const rep = merchant ? Number(factionReputations[merchant.factionId]) || 0 : 0;
    const repTier = resolveReputationDiscountTier(rep);

    let baseSilverTotal = 0;
    let voucherPointsTotal = 0;
    const distinctOrigins = new Set();
    const breakdown = [];

    for (const [key, rawQty] of Object.entries(produceInputs || {})) {
      const qty = Math.max(0, Math.floor(Number(rawQty) || 0));
      if (qty <= 0) continue;

      let originKey = key;
      let unitSilver = 0;
      let unitVouchers = 1;

      if (VALUE_CHAIN_PRODUCE_RATES[key]) {
        unitSilver = VALUE_CHAIN_PRODUCE_RATES[key].silverPerUnit;
        unitVouchers = VALUE_CHAIN_PRODUCE_RATES[key].voucherPoints;
      } else if (ITEM_CATALOG[key]) {
        const item = ITEM_CATALOG[key];
        const have = this.getItemQuantity(key);
        const consumeQty = Math.min(have, qty);
        if (consumeQty <= 0) continue;
        this.removeItem(key, consumeQty);
        originKey = item.supplyChainOrigin || 'wild_forage';
        unitSilver = calculateMerchantTradePrice(key, {
          isBuying: false,
          factionReputation: rep,
          merchantLineageId: merchant?.lineageId || null,
        });
        unitVouchers = VALUE_CHAIN_PRODUCE_RATES[originKey]?.voucherPoints || 2;
        distinctOrigins.add(originKey);
        const lineSilver = Math.round(unitSilver * consumeQty);
        baseSilverTotal += lineSilver;
        voucherPointsTotal += unitVouchers * consumeQty;
        breakdown.push({ key, originKey, quantity: consumeQty, silver: lineSilver });
        continue;
      } else {
        continue;
      }

      const lineageMult =
        lineage && lineage.preferredSupplyOrigins.includes(originKey)
          ? lineage.originSellBonusMultiplier
          : 1.0;
      const repMult = 0.85 + repTier.sellMultiplier * 0.5;
      const lineSilver = Math.round(unitSilver * qty * lineageMult * repMult);
      distinctOrigins.add(originKey);
      baseSilverTotal += lineSilver;
      voucherPointsTotal += unitVouchers * qty;
      breakdown.push({ key, originKey, quantity: qty, silver: lineSilver });
    }

    // Multi-system closed-loop synergy bonus (+8% per extra distinct supply pillar beyond the first, up to +24%)
    const synergyMultiplier = 1.0 + Math.min(3, Math.max(0, distinctOrigins.size - 1)) * 0.08;
    const finalSilverEarned = Math.round(baseSilverTotal * synergyMultiplier);

    this.gold += finalSilverEarned;
    if (merchant) {
      merchant.goldReserve = Math.max(0, merchant.goldReserve - Math.min(merchant.goldReserve, Math.round(finalSilverEarned * 0.35)));
    }

    return {
      ok: finalSilverEarned > 0,
      distinctSupplyPillars: distinctOrigins.size,
      synergyMultiplier: Number(synergyMultiplier.toFixed(2)),
      silverEarned: finalSilverEarned,
      guildVoucherPoints: voucherPointsTotal,
      breakdown,
      totalPartyGold: this.gold,
    };
  }

  /**
   * V18 Isekai True-Eye & Guild Crystal Orb Appraisal Wrapper on EquipmentAndEconomyManager
   */
  appraiseMysteryItem(itemId, appraiserBonus = 0, useGuildCrystal = false, options = {}) {
    return appraiseMysteryItem(itemId, appraiserBonus, useGuildCrystal, {
      ...options,
      economyManager: this,
      roller: options.roller || this.roller,
    });
  }

  /**
   * V18 Spatial Storage Pouch & Party Carry Capacity Calculator (equipped OR held in bag!)
   */
  getPartyCarryCapacitySummary(partyUnits = [], baseCarryKg = 60) {
    return computePartySpatialCarryBonusKg(this, partyUnits, { baseCarryKg });
  }
}

/**
 * Computes total carry-weight bonus (`+65kg / +130kg / +220kg` + deeds/collars/scrolls)
 * and monster-ingredient preservation aura from held OR equipped Spatial Storage Pouches (`spatial_storage_pouch_tier1..3`).
 *Note: Distinct spatial pouch tiers stack or best-pouch-per-tier applies cleanly without double-counting the same equipped+bagged instance.
 */
export function computePartySpatialCarryBonusKg(inventoryOrEconomy = null, partyUnits = [], options = {}) {
  const baseCarryKg = Math.max(0, Number(options.baseCarryKg ?? 60));
  const countedSpatialItems = new Map();
  let permanentScrollBonusKg = 0;

  const recordItemCount = (id, qty = 1) => {
    const n = Math.max(0, Math.floor(Number(qty) || 0));
    if (!id || n <= 0 || !ITEM_CATALOG[id]) return;
    countedSpatialItems.set(id, (countedSpatialItems.get(id) || 0) + n);
  };

  if (inventoryOrEconomy) {
    if (typeof inventoryOrEconomy.permanentSpatialCarryBonusKg === 'number') {
      permanentScrollBonusKg += inventoryOrEconomy.permanentSpatialCarryBonusKg;
    }
    const bag = inventoryOrEconomy.items || inventoryOrEconomy;
    if (bag instanceof Map) {
      for (const [id, qty] of bag.entries()) recordItemCount(id, qty);
    } else if (Array.isArray(bag)) {
      for (const entry of bag) {
        if (typeof entry === 'string') recordItemCount(entry, 1);
        else if (entry && typeof entry === 'object') {
          recordItemCount(entry.itemId || entry.id, entry.quantity ?? entry.count ?? 1);
        }
      }
    } else if (typeof bag === 'object') {
      for (const [id, qty] of Object.entries(bag)) {
        if (typeof qty === 'number') recordItemCount(id, qty);
      }
    }
  }

  const units = Array.isArray(partyUnits) ? partyUnits : [];
  for (const u of units) {
    if (!u || !u.equipment) continue;
    for (const slot of ['mainHand', 'offHand', 'armor', 'relic']) {
      const eqId = u.equipment[slot];
      if (eqId) recordItemCount(eqId, 1);
    }
  }

  let spatialPouchBonusKg = 0;
  let otherRelicCarryBonusKg = 0;
  let preservesMonsterIngredients = false;
  let highestSpatialTier = 0;
  const activeSpatialPouches = [];

  for (const [id, qty] of countedSpatialItems.entries()) {
    const proto = ITEM_CATALOG[id];
    if (!proto) continue;
    const itemCarryKg = Number(proto.carryCapacityBonusKg ?? proto.carryWeightBonusKg) || 0;
    if (proto.category === 'spatial_storage' || id.startsWith('spatial_storage_pouch_tier')) {
      // Each distinct spatial pouch tier contributes its full spatial expansion (+65 / +130 / +220kg) when held or equipped
      spatialPouchBonusKg += itemCarryKg * Math.min(qty, 2);
      if (proto.preservesMonsterIngredients) preservesMonsterIngredients = true;
      highestSpatialTier = Math.max(highestSpatialTier, Number(proto.spatialTier || 1));
      activeSpatialPouches.push({
        itemId: id,
        name: proto.name,
        quantity: qty,
        bonusKgEach: itemCarryKg,
        preservesMonsterIngredients: Boolean(proto.preservesMonsterIngredients),
      });
    } else if (itemCarryKg > 0) {
      otherRelicCarryBonusKg += itemCarryKg;
    }
  }

  const totalBonusKg = spatialPouchBonusKg + otherRelicCarryBonusKg + permanentScrollBonusKg;
  return {
    baseCarryKg,
    spatialPouchBonusKg,
    otherRelicCarryBonusKg,
    permanentScrollBonusKg,
    totalCarryBonusKg: totalBonusKg,
    carryWeightBonusKg: totalBonusKg,
    maxCarryWeightKg: baseCarryKg + totalBonusKg,
    preservesMonsterIngredients,
    spoilageRateMultiplier: preservesMonsterIngredients ? 0.0 : 1.0,
    highestSpatialTier,
    activeSpatialPouches,
  };
}

export function applySpatialStorageCarryBonus(partyState = {}, inventoryOrEconomy = null, partyUnits = []) {
  const summary = computePartySpatialCarryBonusKg(
    inventoryOrEconomy || partyState?.inventory || partyState,
    partyUnits,
    { baseCarryKg: Number(partyState?.baseCarryWeightKg ?? 60) }
  );
  if (partyState && typeof partyState === 'object') {
    const prevApplied = Number(partyState._appliedSpatialCarryBonusKg || 0);
    partyState.carryWeightBonusKg =
      Math.max(0, Number(partyState.carryWeightBonusKg || 0) - prevApplied) + summary.totalCarryBonusKg;
    partyState.carryCapacityBonusKg =
      Math.max(0, Number(partyState.carryCapacityBonusKg || 0) - prevApplied) + summary.totalCarryBonusKg;
    partyState.maxCarryWeightKg = Number(partyState.baseCarryWeightKg ?? 60) + partyState.carryWeightBonusKg;
    partyState._appliedSpatialCarryBonusKg = summary.totalCarryBonusKg;
    partyState.preservesMonsterIngredients = summary.preservesMonsterIngredients;
    partyState.spoilageRateMultiplier = summary.spoilageRateMultiplier;
  }
  return summary;
}

/**
 * Computes effective True-Eye Appraisal bonus from character INT/Arcana + equipped/held `appraisal_monocle_lens` (+4)
 * and appraised scholar relics.
 */
export function computeEffectiveAppraisalBonus(baseAppraiserBonus = 0, options = {}) {
  let bonus = Number(baseAppraiserBonus) || 0;
  const unit = options.appraiserUnit || null;
  if (unit) {
    bonus += Number(unit.innateAppraisalBonus) || 0;
    const intMod = getAbilityMod(unit.abilities?.INT ?? 10);
    if (!Number.isFinite(Number(baseAppraiserBonus)) || baseAppraiserBonus === 0) {
      bonus += Math.max(0, intMod);
    }
  }

  const hasItemInContext = (targetId) => {
    if (unit?.equipment && Object.values(unit.equipment).includes(targetId)) return true;
    const inv = options.economyManager || options.inventory || null;
    if (!inv) return false;
    if (typeof inv.getItemQuantity === 'function') return inv.getItemQuantity(targetId) > 0;
    const bag = inv.items || inv;
    if (bag instanceof Map) return (bag.get(targetId) || 0) > 0;
    if (Array.isArray(bag)) return bag.some((x) => x === targetId || x?.itemId === targetId || x?.id === targetId);
    if (typeof bag === 'object') return Number(bag[targetId] || 0) > 0;
    return false;
  };

  if (options.hasMonocle || hasItemInContext('appraisal_monocle_lens')) {
    bonus += Number(ITEM_CATALOG.appraisal_monocle_lens?.appraisalSkillBonus || 4);
  }
  if (hasItemInContext('relic_mad_archmage_dungeon_core_orrery')) {
    bonus += 3;
  }
  if (hasItemInContext('relic_senshi_labyrinth_gourmet_codex')) {
    bonus += 2;
  }
  if (hasItemInContext('scroll_isekai_black_market_vip_writ')) {
    bonus += 1;
  }
  return bonus;
}

/**
 * V18 Light-Novel Isekai Mystery Relic Appraisal Engine:
 *   `appraiseMysteryItem(itemId, appraiserBonus = 0, useGuildCrystal = false, options = {})`
 *
 * Supports two authentic Isekai appraisal paths:
 *   1) Self / Field 【真眼鉴定】 (`useGuildCrystal = false`): Rolls `1d20 + effectiveBonus`
 *      (automatically adding +4 when equipped/holding `appraisal_monocle_lens`) against `appraisalDifficultyDC`.
 *      Never destroys the item on failure — returns a surface hint & suggests Guild Crystal Orb appraisal.
 *   2) Guild Counter 【鉴定水晶球台】 (`useGuildCrystal = true`): Paid official crystal orb service,
 *      100% guaranteed reveal into a high-value light-novel legendary/rare artifact with full backstory text!
 */
export function appraiseMysteryItem(
  itemId,
  appraiserBonus = 0,
  useGuildCrystal = false,
  options = {}
) {
  const rawProto = ITEM_CATALOG[itemId];
  if (!rawProto || rawProto.category !== 'unidentified_relic') {
    return {
      ok: false,
      appraised: false,
      reason: 'NOT_UNAPPRAISED_RELIC',
      messageZh: `${rawProto?.name || itemId} 并非蒙尘未鉴定的异界遗物。`,
    };
  }

  const econ = options.economyManager || null;
  if (econ && typeof econ.getItemQuantity === 'function' && econ.getItemQuantity(itemId) <= 0) {
    return {
      ok: false,
      appraised: false,
      reason: 'ITEM_NOT_IN_INVENTORY',
      messageZh: `行囊中并无待鉴定的 ${rawProto.name}。`,
    };
  }

  const roller =
    options.roller instanceof DiceRoller
      ? options.roller
      : new DiceRoller(options.seed ?? `appraise_${itemId}_v18`);

  const dc = Number(rawProto.appraisalDifficultyDC || 13);
  const effectiveBonus = computeEffectiveAppraisalBonus(appraiserBonus, options);

  const resolveRevealedArtifact = () => {
    if (rawProto.revealedRelicId && ITEM_CATALOG[rawProto.revealedRelicId]) {
      return ITEM_CATALOG[rawProto.revealedRelicId];
    }
    const pool =
      Array.isArray(rawProto.appraisalPool) && rawProto.appraisalPool.length > 0
        ? rawProto.appraisalPool
        : ['relic_isekai_traveler_star_pocketwatch'];
    const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(roller.nextFloat() * pool.length)));
    return ITEM_CATALOG[pool[idx]] || ITEM_CATALOG.relic_isekai_traveler_star_pocketwatch;
  };

  const swapInventoryRelic = (revealedId) => {
    if (econ && typeof econ.removeItem === 'function' && typeof econ.addItem === 'function') {
      econ.removeItem(itemId, 1);
      econ.addItem(revealedId, 1);
    } else if (options.inventory && typeof options.inventory === 'object') {
      const bag = options.inventory.items || options.inventory;
      if (bag instanceof Map) {
        const cur = bag.get(itemId) || 0;
        if (cur > 1) bag.set(itemId, cur - 1);
        else bag.delete(itemId);
        bag.set(revealedId, (bag.get(revealedId) || 0) + 1);
      } else if (!Array.isArray(bag)) {
        if ((bag[itemId] || 0) > 1) bag[itemId] -= 1;
        else delete bag[itemId];
        bag[revealedId] = (bag[revealedId] || 0) + 1;
      }
    }
  };

  // Path 1: Official Guild Crystal Orb Paid Appraisal (100% Guaranteed Reveal)
  if (useGuildCrystal) {
    const baseFee = Number(options.customFeeGold ?? rawProto.guildCrystalFeeGold ?? 60);
    const discountMult = Number.isFinite(Number(options.guildDiscountMultiplier))
      ? Math.max(0.5, Number(options.guildDiscountMultiplier))
      : 1.0;
    const feeGold = Math.max(10, Math.round(baseFee * discountMult));

    if (econ && typeof econ.gold === 'number' && econ.gold < feeGold) {
      return {
        ok: false,
        appraised: false,
        method: 'guild_crystal_orb',
        reason: 'INSUFFICIENT_GOLD_FOR_CRYSTAL_APPRAISAL',
        feeRequired: feeGold,
        currentGold: econ.gold,
        messageZh: `公会鉴定水晶球启动费不足：鉴定 ${rawProto.name} 需 ${feeGold} 金镑（当前持有 ${econ.gold}）。`,
      };
    }
    if (options.partyState && typeof options.partyState.gold === 'number' && options.partyState.gold < feeGold) {
      return {
        ok: false,
        appraised: false,
        method: 'guild_crystal_orb',
        reason: 'INSUFFICIENT_GOLD_FOR_CRYSTAL_APPRAISAL',
        feeRequired: feeGold,
        currentGold: options.partyState.gold,
        messageZh: `公会鉴定水晶球启动费不足：需 ${feeGold} 金镑（当前持有 ${options.partyState.gold}）。`,
      };
    }

    if (econ && typeof econ.gold === 'number') {
      econ.gold -= feeGold;
    } else if (options.partyState && typeof options.partyState.gold === 'number') {
      options.partyState.gold -= feeGold;
    }

    const revealed = resolveRevealedArtifact();
    swapInventoryRelic(revealed.id);

    return {
      ok: true,
      appraised: true,
      guaranteed: true,
      method: 'guild_crystal_orb',
      unappraisedItemId: itemId,
      unappraisedName: rawProto.name,
      revealedItemId: revealed.id,
      revealedItem: revealed,
      rarity: revealed.rarity,
      feePaid: feeGold,
      dc,
      rollNatural: null,
      rollTotal: null,
      effectiveBonus,
      loreZh: revealed.lore,
      hiddenOriginNoteZh: revealed.hiddenOriginNoteZh || null,
      netValueGain: revealed.baseValue - rawProto.baseValue - feeGold,
      messageZh: `【公会鉴定水晶球共鸣】澄澈星芒扫过 ${rawProto.name}，尘垢与封蜡尽数剥落，揭晓异界秘宝真名——${revealed.name}（支付官方鉴定费 ${feeGold} 金镑）！`,
    };
  }

  // Path 2: Player / Field Self 【真眼鉴定】 Check
  const natural =
    typeof options.fixedNaturalRoll === 'number'
      ? Math.max(1, Math.min(20, Math.round(options.fixedNaturalRoll)))
      : roller.die(20);
  const rollTotal = natural + effectiveBonus;
  const succeeded = natural === 20 || (natural !== 1 && rollTotal >= dc);

  if (!succeeded) {
    return {
      ok: false,
      appraised: false,
      guaranteed: false,
      method: 'true_eye_skill',
      reason: 'APPRAISAL_DC_NOT_MET',
      unappraisedItemId: itemId,
      unappraisedName: rawProto.name,
      dc,
      rollNatural: natural,
      effectiveBonus,
      rollTotal,
      surfaceHintZh: rawProto.surfaceHintZh || '表层古代封魔锈迹过厚，暂时无法看穿核心铭文。',
      canRetryAtGuildCrystal: true,
      recommendedCrystalFeeGold: rawProto.guildCrystalFeeGold || 60,
      messageZh: `【真眼鉴定未破译】检定 ${rollTotal}（自然骰 ${natural} + 加值 ${effectiveBonus} < DC ${dc}）：仅窥见线索「${rawProto.surfaceHintZh || '内蕴奇异异界魔力'}」。可佩戴《真眼鉴定单片镜》再试，或携往公会【鉴定水晶球台】稳妥破译！`,
    };
  }

  const revealed = resolveRevealedArtifact();
  const isGreatInsight = natural === 20 || rollTotal >= dc + 5;
  swapInventoryRelic(revealed.id);

  return {
    ok: true,
    appraised: true,
    guaranteed: false,
    isGreatInsight,
    method: 'true_eye_skill',
    unappraisedItemId: itemId,
    unappraisedName: rawProto.name,
    revealedItemId: revealed.id,
    revealedItem: revealed,
    rarity: revealed.rarity,
    feePaid: 0,
    dc,
    rollNatural: natural,
    effectiveBonus,
    rollTotal,
    loreZh: revealed.lore,
    hiddenOriginNoteZh: isGreatInsight ? (revealed.hiddenOriginNoteZh || revealed.lore) : null,
    netValueGain: revealed.baseValue - rawProto.baseValue,
    messageZh: `【真眼鉴定大成功】灵视穿透千年尘封（检定 ${rollTotal} vs DC ${dc}），${rawProto.name} 绽放异界真容——正是传奇秘宝 ${revealed.name}！`,
  };
}

// ============================================================================
// 3. 3D TACTICAL ENVIRONMENTAL HAZARDS & TWO-PHASE FINALE BOSS DIRECTOR
// ============================================================================

export const HAZARD_TYPES = Object.freeze({
  firewine_barrel: {
    id: 'firewine_barrel',
    name: '炼金火酒桶',
    enName: 'Firewine Barrel',
    icon: VECTOR_ICONS.FIREBALL,
    maxHp: 10,
    hitRadius: 0.75,
    blastRadius: 3.5,
    damageDice: '3d6',
    damageType: 'Fire',
    saveAbility: 'DEX',
    saveDC: 13,
    halfOnSave: true,
    knockbackMeters: 2.5,
    spawnsSurface: 'fire',
    surfaceRadius: 3.5,
    surfaceTurns: 3,
    chainDamageType: 'Fire',
    triggerDamageTypes: ['Fire', 'Lightning', 'Thunder', 'Force', 'Slashing', 'Piercing', 'Bludgeoning'],
    description: '封存高浓度矮人火酒与硫磺渣的橡木桶，受击破裂即掀起半径 3.5m 爆燃火海（3d6 火焰伤害 + 震退 2.5m）。'
  },
  oil_cask: {
    id: 'oil_cask',
    name: '岩油木桶',
    enName: 'Rock-Oil Cask',
    icon: VECTOR_ICONS.POTION,
    maxHp: 8,
    hitRadius: 0.75,
    blastRadius: 3.5,
    damageDice: '3d6',
    damageType: 'Fire',
    saveAbility: 'DEX',
    saveDC: 12,
    halfOnSave: true,
    knockbackMeters: 2.5,
    spawnsSurfaceOnIgnite: 'fire',
    spawnsSurfaceOnShatter: 'oil',
    surfaceRadius: 3.5,
    surfaceTurns: 4,
    igniteDamageTypes: ['Fire', 'Lightning', 'Thunder', 'Force'],
    triggerDamageTypes: ['Fire', 'Lightning', 'Thunder', 'Force', 'Slashing', 'Piercing', 'Bludgeoning'],
    description: '满载粘稠黑岩油的木桶：遭兵刃劈碎时铺开半径 3.5m 滑腻岩油地表；若遇火焰、雷电或雷鸣冲击则直接轰然殉爆（3d6 火焰伤害）。'
  },
  frost_urn: {
    id: 'frost_urn',
    name: '寒霜符瓮',
    enName: 'Frost-Rune Urn',
    icon: VECTOR_ICONS.FROST,
    maxHp: 8,
    hitRadius: 0.7,
    blastRadius: 3.5,
    damageDice: '2d6',
    damageType: 'Cold',
    saveAbility: 'CON',
    saveDC: 13,
    halfOnSave: true,
    knockbackMeters: 1.5,
    spawnsSurface: 'ice',
    surfaceRadius: 3.5,
    surfaceTurns: 3,
    inflictsCondition: 'slowed_frost',
    chainDamageType: 'Cold',
    triggerDamageTypes: ['Fire', 'Cold', 'Lightning', 'Thunder', 'Force', 'Slashing', 'Piercing', 'Bludgeoning'],
    description: '沉钟地宫用以镇压尸火的寒霜灰瓮，碎裂时释放半径 3.5m 刺骨冰雾（2d6 冷冻伤害 + 冻结滑倒冰面并扑灭火焰）。'
  },
  hanging_brazier: {
    id: 'hanging_brazier',
    name: '悬吊火盆',
    enName: 'Hanging Iron Brazier',
    icon: VECTOR_ICONS.FIREBALL,
    maxHp: 6,
    hitRadius: 0.85,
    isOverhead: true,
    blastRadius: 3.5,
    damageDice: '3d6',
    impactBludgeoningDice: '1d6',
    damageType: 'Fire',
    saveAbility: 'DEX',
    saveDC: 13,
    halfOnSave: true,
    knockbackMeters: 2.0,
    spawnsSurface: 'fire',
    surfaceRadius: 3.5,
    surfaceTurns: 3,
    chainDamageType: 'Fire',
    triggerDamageTypes: ['Piercing', 'Slashing', 'Fire', 'Lightning', 'Thunder', 'Force', 'Bludgeoning'],
    description: '高悬于石拱梁架与圣殿穹顶下的赤红铸铁火盆，射断吊链即可令其砸落地面，造成 3d6 火焰与坠击重创并引燃下方火酒桶。'
  }
});

/**
 * Tactical Environmental Hazard Presets for the 4 Major Battlegrounds
 * (Stone Arch Bridge, Goblin Outpost, Silverwatch Courtyard, Abyssal Sanctum)
 */
export const BATTLEFIELD_HAZARD_PRESETS = Object.freeze({
  stone_arch_bridge: [
    { id: 'hz_bridge_oil_1', type: 'oil_cask', position: { x: -1.8, y: 5.5, z: 3.8 } },
    { id: 'hz_bridge_firewine_1', type: 'firewine_barrel', position: { x: 0.8, y: 5.5, z: 5.2 } },
    { id: 'hz_bridge_brazier_1', type: 'hanging_brazier', position: { x: 0.0, y: 8.8, z: 4.5 }, groundY: 5.5 }
  ],
  goblin_outpost: [
    { id: 'hz_goblin_firewine_1', type: 'firewine_barrel', position: { x: -2.2, y: 6.0, z: 1.0 } },
    { id: 'hz_goblin_firewine_2', type: 'firewine_barrel', position: { x: 0.4, y: 6.0, z: 2.1 } },
    { id: 'hz_goblin_oil_1', type: 'oil_cask', position: { x: 2.0, y: 6.0, z: 0.6 } },
    { id: 'hz_goblin_brazier_tower', type: 'hanging_brazier', position: { x: 0.2, y: 9.8, z: 1.4 }, groundY: 6.0 }
  ],
  silverwatch_courtyard: [
    { id: 'hz_keep_firewine_west', type: 'firewine_barrel', position: { x: -4.2, y: 8.5, z: -8.0 } },
    { id: 'hz_keep_oil_center', type: 'oil_cask', position: { x: -1.8, y: 8.5, z: -7.2 } },
    { id: 'hz_keep_frost_east', type: 'frost_urn', position: { x: 3.6, y: 8.5, z: -8.4 } },
    { id: 'hz_keep_brazier_gate', type: 'hanging_brazier', position: { x: -2.8, y: 12.0, z: -7.6 }, groundY: 8.5 }
  ],
  abyssal_sanctum: [
    { id: 'hz_abyss_firewine_left', type: 'firewine_barrel', position: { x: -5.0, y: 12.0, z: -8.5 } },
    { id: 'hz_abyss_oil_left', type: 'oil_cask', position: { x: -2.6, y: 12.0, z: -9.2 } },
    { id: 'hz_abyss_frost_right', type: 'frost_urn', position: { x: 4.8, y: 12.0, z: -8.5 } },
    { id: 'hz_abyss_brazier_west', type: 'hanging_brazier', position: { x: -3.5, y: 16.0, z: -9.0 }, groundY: 12.0 },
    { id: 'hz_abyss_brazier_east', type: 'hanging_brazier', position: { x: 3.5, y: 16.0, z: -9.0 }, groundY: 12.0 }
  ]
});

const ARENA_ALIAS_TO_PRESET = Object.freeze({
  stone_arch_bridge: 'stone_arch_bridge',
  anchor_mill_gorge: 'stone_arch_bridge',
  goblin_outpost: 'goblin_outpost',
  anchor_goblin_watch: 'goblin_outpost',
  silverwatch_courtyard: 'silverwatch_courtyard',
  anchor_faction_keep: 'silverwatch_courtyard',
  abyssal_sanctum: 'abyssal_sanctum',
  anchor_abyss_cathedral: 'abyssal_sanctum'
});

export function spawnBattlefieldHazards(arenaKey = 'stone_arch_bridge') {
  const canonicalKey = ARENA_ALIAS_TO_PRESET[arenaKey] || 'stone_arch_bridge';
  const list = BATTLEFIELD_HAZARD_PRESETS[canonicalKey] || [];
  return list.map((entry) => {
    const proto = HAZARD_TYPES[entry.type] || HAZARD_TYPES.firewine_barrel;
    return {
      id: entry.id,
      type: proto.id,
      name: proto.name,
      icon: proto.icon,
      hp: proto.maxHp,
      maxHp: proto.maxHp,
      detonated: false,
      isOverhead: Boolean(proto.isOverhead),
      groundY: entry.groundY ?? entry.position.y,
      position: { ...entry.position }
    };
  });
}

function dist2D(a, b) {
  return Math.hypot((Number(a?.x) || 0) - (Number(b?.x) || 0), (Number(a?.z) || 0) - (Number(b?.z) || 0));
}

/**
 * Resolves interactive 3D barrel / brazier / frost-urn hits and recursive chain-detonations!
 * Supports Fire/Lightning/Thunder/Force elemental triggers AND physical weapon/arrow strikes.
 */
export function checkBarrelDetonation(
  hazards = [],
  impactPoint = { x: 0, y: 0, z: 0 },
  radius = 1.5,
  damageType = 'Fire',
  units = [],
  options = {}
) {
  const roller = options.roller instanceof DiceRoller ? options.roller : new DiceRoller(options.seed ?? null);
  const combatEngine = options.combatEngine || null;
  const unitList = Array.isArray(units)
    ? units
    : units instanceof Map
      ? Array.from(units.values())
      : [];

  const hitRadius = Math.max(0.1, Number(radius) || 0.5);
  const queue = [];

  for (const hz of hazards) {
    if (!hz || hz.detonated) continue;
    const proto = HAZARD_TYPES[hz.type];
    if (!proto) continue;
    if (!proto.triggerDamageTypes.includes(damageType) && damageType !== 'Physical') continue;

    const d = dist2D(impactPoint, hz.position);
    if (d <= hitRadius + (proto.hitRadius || 0.75)) {
      queue.push({ hazard: hz, triggerType: damageType, chainDepth: 0, triggeredBy: 'initial_impact' });
    }
  }

  const detonatedBarrels = [];
  const chainEvents = [];
  const spawnedSurfaces = [];
  const damagedUnitMap = new Map();
  const casualties = [];
  const combatLogs = [];

  while (queue.length > 0) {
    const { hazard, triggerType, chainDepth, triggeredBy } = queue.shift();
    if (!hazard || hazard.detonated) continue;

    const proto = HAZARD_TYPES[hazard.type] || HAZARD_TYPES.firewine_barrel;
    hazard.detonated = true;
    hazard.hp = 0;

    // Hanging brazier drops to groundY on detonation!
    const blastCenter = {
      x: hazard.position.x,
      y: hazard.isOverhead ? (hazard.groundY ?? 0) : hazard.position.y,
      z: hazard.position.z
    };
    if (hazard.isOverhead) {
      hazard.position.y = blastCenter.y;
    }

    const isOilColdSplit =
      proto.id === 'oil_cask' && !proto.igniteDamageTypes.includes(triggerType);

    const blastRadius = proto.blastRadius || 3.5;
    const surfaceType = isOilColdSplit
      ? proto.spawnsSurfaceOnShatter || 'oil'
      : proto.spawnsSurface || proto.spawnsSurfaceOnIgnite || 'fire';

    const surfaceObj = {
      id: `surf_${hazard.id}_d${chainDepth}`,
      type: surfaceType,
      x: blastCenter.x,
      y: blastCenter.y,
      z: blastCenter.z,
      radius: proto.surfaceRadius || 3.5,
      turnsRemaining: proto.surfaceTurns || 3,
      ownerId: hazard.id
    };
    spawnedSurfaces.push(surfaceObj);

    if (combatEngine && typeof combatEngine.addSurface === 'function') {
      // Single-pass hazard lookup preserves legacy frost-urn extinguish and oil/grease ignition semantics.
      if (Array.isArray(combatEngine.surfaces) && (proto.id === 'frost_urn' || surfaceType === 'fire')) {
        const isFrostUrn = proto.id === 'frost_urn';
        const hazardTrigger = isFrostUrn ? 'frost_urn' : 'fire';
        const nextSurfaces = [];
        for (const s of combatEngine.surfaces) {
          const inRange = s
            ? isFrostUrn
              ? dist2D(s, blastCenter) <= blastRadius
              : dist2D(s, blastCenter) <= blastRadius + s.radius
            : false;
          const reaction = inRange
            ? lookupSurface({ surface: s.type, trigger: hazardTrigger, context: 'hazard' })
            : null;
          if (reaction?.remove) continue;
          if (reaction?.next) {
            s.type = reaction.next;
            s.turnsRemaining = 3;
          }
          nextSurfaces.push(s);
        }
        combatEngine.surfaces = nextSurfaces;
      }
      combatEngine.addSurface(surfaceObj);
    }

    const eventVictims = [];

    for (const unit of unitList) {
      if (!unit || unit.hp <= 0) continue;
      const dist = dist2D(blastCenter, unit.position);
      if (dist > blastRadius) continue;

      if (isOilColdSplit) {
        // Unignited oil cask splashes oil slick & knocks off-balance units prone
        const saveBonus = getSavingThrowBonus(unit, 'DEX');
        const saveRoll = roller.rollD20({ modifier: saveBonus });
        const slipped = !saveRoll.isCrit && (saveRoll.isFumble || saveRoll.total < proto.saveDC);
        if (slipped) {
          addCondition(unit, 'prone', 1, hazard.id);
        }
        eventVictims.push({
          unitId: unit.id,
          unitName: unit.name,
          damage: 0,
          damageType: 'None',
          saved: !slipped,
          knockedBackMeters: 0,
          inflictedCondition: slipped ? 'prone' : null,
          slain: false
        });
        continue;
      }

      // Explosive Firewine / Ignited Oil Cask / Frost Urn / Falling Hanging Brazier
      const baseDmgRoll = roller.rollFormula(proto.damageDice || '3d6');
      const extraImpact = proto.impactBludgeoningDice
        ? roller.rollFormula(proto.impactBludgeoningDice).total
        : 0;
      const saveBonus = getSavingThrowBonus(unit, proto.saveAbility || 'DEX');
      const saveRoll = roller.rollD20({ modifier: saveBonus });
      const saved = saveRoll.isCrit ? true : saveRoll.isFumble ? false : saveRoll.total >= (proto.saveDC || 13);

      let rawDmg = baseDmgRoll.total + extraImpact;
      if (saved && proto.halfOnSave) {
        rawDmg = Math.floor(rawDmg / 2);
      }

      if (Array.isArray(unit.resistances) && unit.resistances.includes(proto.damageType)) {
        rawDmg = Math.max(1, Math.floor(rawDmg / 2));
      }

      let remaining = rawDmg;
      if ((unit.tempHp || 0) > 0) {
        const absorbed = Math.min(unit.tempHp, remaining);
        unit.tempHp -= absorbed;
        remaining -= absorbed;
      }
      unit.hp = Math.max(0, unit.hp - remaining);

      // Apply knockback radially away from barrel center on failed save
      let pushedMeters = 0;
      if (!saved && proto.knockbackMeters > 0 && unit.hp > 0) {
        const pushDist = proto.knockbackMeters;
        if (combatEngine && typeof combatEngine.applyForcedDisplacement === 'function') {
          combatEngine.applyForcedDisplacement(blastCenter, unit, pushDist, hazard.id);
        } else {
          const dx = (unit.position.x || 0) - blastCenter.x;
          const dz = (unit.position.z || 0) - blastCenter.z;
          const len = Math.hypot(dx, dz) || 1;
          unit.position.x = Number(((unit.position.x || 0) + (dx / len) * pushDist).toFixed(2));
          unit.position.z = Number(((unit.position.z || 0) + (dz / len) * pushDist).toFixed(2));
        }
        pushedMeters = pushDist;
      }

      let appliedCond = null;
      if (!saved && proto.inflictsCondition && unit.hp > 0) {
        addCondition(unit, proto.inflictsCondition, 2, hazard.id);
        appliedCond = proto.inflictsCondition;
      }
      if (!saved && proto.id === 'frost_urn' && unit.hp > 0) {
        addCondition(unit, 'prone', 1, hazard.id);
        appliedCond = 'prone';
      }

      const slain = unit.hp <= 0;
      if (slain && !casualties.some((c) => c.unitId === unit.id)) {
        casualties.push({
          unitId: unit.id,
          unitName: unit.name,
          faction: unit.faction,
          killedByHazardId: hazard.id,
          killedByHazardName: proto.name
        });
      }

      const prevDamageEntry = damagedUnitMap.get(unit.id) || {
        unitId: unit.id,
        unitName: unit.name,
        totalDamage: 0,
        hits: 0,
        remainingHp: unit.hp
      };
      prevDamageEntry.totalDamage += rawDmg;
      prevDamageEntry.hits += 1;
      prevDamageEntry.remainingHp = unit.hp;
      damagedUnitMap.set(unit.id, prevDamageEntry);

      eventVictims.push({
        unitId: unit.id,
        unitName: unit.name,
        damage: rawDmg,
        damageType: proto.damageType,
        saved,
        knockedBackMeters: pushedMeters,
        inflictedCondition: appliedCond,
        slain
      });
    }

    detonatedBarrels.push({
      hazardId: hazard.id,
      type: proto.id,
      name: proto.name,
      chainDepth,
      triggeredBy,
      blastCenter,
      blastRadius,
      surfaceSpawned: surfaceType
    });

    chainEvents.push({
      hazardId: hazard.id,
      hazardName: proto.name,
      chainDepth,
      mode: isOilColdSplit ? 'oil_spill' : 'detonation',
      victims: eventVictims
    });

    const victimSummary =
      eventVictims.length > 0
        ? `，波及 ${eventVictims
            .map((v) =>
              isOilColdSplit
                ? `${v.unitName}(${v.inflictedCondition ? '滑倒' : '稳住'})`
                : `${v.unitName}(${v.damage}伤${v.slain ? '，阵亡' : v.knockedBackMeters > 0 ? `，震退${v.knockedBackMeters}m` : ''})`
            )
            .join('、')}`
        : '';

    const logText = isOilColdSplit
      ? `[环境机关] 【${proto.name}】木箍崩裂，半径 ${blastRadius}m 内泼满粘稠黑岩油${victimSummary}！`
      : `[连锁爆燃${chainDepth > 0 ? ` #${chainDepth + 1}` : ''}] 【${proto.name}】轰然炸裂（半径 ${blastRadius}m，铺开 ${surfaceType} 地表）${victimSummary}！`;

    const logObj = {
      icon: proto.icon,
      category: 'hazard',
      text: logText
    };
    combatLogs.push(logObj);
    if (combatEngine && typeof combatEngine.log === 'function') {
      combatEngine.log(logText, 'hazard', proto.icon);
    }

    // Queue adjacent barrels within blastRadius for chain explosion!
    if (!isOilColdSplit) {
      const propagateType = proto.chainDamageType || 'Fire';
      for (const neighbor of hazards) {
        if (!neighbor || neighbor.detonated) continue;
        if (dist2D(blastCenter, neighbor.position) <= blastRadius + 0.35) {
          queue.push({
            hazard: neighbor,
            triggerType: propagateType,
            chainDepth: chainDepth + 1,
            triggeredBy: hazard.id
          });
        }
      }
    }
  }

  return {
    triggered: detonatedBarrels.length > 0,
    detonationCount: detonatedBarrels.length,
    detonatedBarrels,
    chainEvents,
    spawnedSurfaces,
    damagedUnits: Array.from(damagedUnitMap.values()),
    casualties,
    combatLogs
  };
}

/**
 * Factory for the Abyssal Sanctum Finale Boss: 裂冠灾厄祭司维萨里奥
 */
export function createAbyssalBossVesario(position = { x: 0.0, y: 12.5, z: -13.5 }) {
  const boss = createCharacter({
    id: 'boss_vesario',
    name: '裂冠灾厄祭司维萨里奥',
    faction: 'hostile',
    raceId: 'tiefling',
    classId: 'warlock',
    backgroundId: 'monastery_scribe',
    level: 6,
    baseAbilities: { STR: 12, DEX: 14, CON: 16, INT: 16, WIS: 14, CHA: 18 },
    extraSpells: ['misty_step', 'hold_person', 'shatter', 'fireball', 'lightning_bolt'],
    position,
    portraitIcon: VECTOR_ICONS.CROWN,
    bio: '昔日沉钟修道院叛逃的首席秘仪抄写员，如今执掌裂冠秘铸司祭坛，企图以银汞逆流重铸失落烬冠。'
  });

  boss.isBoss = true;
  boss.maxHp = 112;
  boss.hp = 112;
  boss.baseAC = 17;
  boss.bossPhase = 1;
  boss.phaseName = 'Phase 1: 逆铭银汞圣咏';
  boss.summonedPylons = [];
  boss.pylonShieldActive = false;
  boss._finaleDropAwarded = false;
  return boss;
}

/**
 * Factory for the 2 Obsidian Resonance Pylons summoned in Vesario's Phase 2
 */
export function createObsidianResonancePylon(index = 1, position = { x: -4.5, y: 12.5, z: -11.5 }) {
  const label = index === 1 ? '左翼' : '右翼';
  return {
    id: `obsidian_pylon_${index}`,
    name: `黑曜共鸣方尖碑（${label}）`,
    enName: `Obsidian Resonance Pylon (${index})`,
    faction: 'hostile',
    isConstructPylon: true,
    icon: VECTOR_ICONS.ELDRITCH,
    level: 4,
    hp: 24,
    maxHp: 24,
    tempHp: 0,
    baseAC: 14,
    acBonusTemp: 0,
    abilities: { STR: 16, DEX: 6, CON: 16, INT: 3, WIS: 10, CHA: 3 },
    savingThrowProficiencies: ['CON'],
    resistances: ['Poison', 'Psychic', 'Piercing'],
    vulnerabilities: ['Force', 'Thunder'],
    baseMoveSpeed: 0,
    moveRemaining: 0,
    action: 0,
    bonusAction: 0,
    reaction: 0,
    knownActions: [],
    conditions: [],
    position: { ...position },
    bio: '自深渊黑曜祭坛升起的逆铭共鸣柱，以银汞力场护持维萨里奥；唯有将其击碎或以力场与雷鸣绕过共鸣，方可破除祭司护盾。'
  };
}

/**
 * Two-Phase Abyssal Sanctum Finale Boss Director (`updateBossPhase(bossUnit, round, helpers)`)
 * - Below 50% HP: triggers Phase 2: 烬冠逆流觉醒
 *   * Grants +24 Temp HP
 *   * Summons 2 Obsidian Resonance Pylons shielding Vesario until shattered or bypassed
 *   * Casts AoE 《水银风暴》(Quicksilver Tempest) across the altar
 * - Upon Defeat (HP <= 0): shatters remaining pylons & drops legendary 《破碎烬冠真印》!
 */
export function updateBossPhase(bossUnit, round = 1, helpers = {}) {
  if (!bossUnit || typeof bossUnit !== 'object') {
    return { phaseChanged: false, bossPhase: 1, logs: [] };
  }

  const roller = helpers.roller instanceof DiceRoller ? helpers.roller : new DiceRoller(helpers.seed ?? null);
  const logs = [];
  const emitLog = (text, icon = VECTOR_ICONS.CROWN, category = 'boss') => {
    const entry = { round, icon, category, text };
    logs.push(entry);
    if (typeof helpers.onLog === 'function') helpers.onLog(entry);
    if (helpers.combatEngine && typeof helpers.combatEngine.log === 'function') {
      helpers.combatEngine.log(text, category, icon);
    }
  };

  // Collect all active combatants from helpers for AoE / pylon registration
  const allUnits = Array.isArray(helpers.units)
    ? helpers.units
    : Array.isArray(helpers.partyUnits)
      ? helpers.partyUnits
      : helpers.combatEngine?.combatants instanceof Map
        ? Array.from(helpers.combatEngine.combatants.values())
        : [];

  // 1. Defeat & Legendary Loot Drop Check
  if (bossUnit.hp <= 0) {
    let droppedLoot = null;
    if (!bossUnit._finaleDropAwarded) {
      bossUnit._finaleDropAwarded = true;
      bossUnit.pylonShieldActive = false;
      removeCondition(bossUnit, 'obsidian_resonance_shield');

      if (Array.isArray(bossUnit.summonedPylons)) {
        for (const p of bossUnit.summonedPylons) {
          p.hp = 0;
        }
      }

      const crownSeal = ITEM_CATALOG.shattered_cinder_crown_true_seal;
      const bossScepter = ITEM_CATALOG.vesario_abyssal_scepter;
      droppedLoot = {
        gold: 350,
        items: [
          {
            itemId: crownSeal.id,
            name: crownSeal.name,
            rarity: crownSeal.rarity,
            icon: crownSeal.icon,
            quantity: 1
          },
          {
            itemId: bossScepter.id,
            name: bossScepter.name,
            rarity: bossScepter.rarity,
            icon: bossScepter.icon,
            quantity: 1
          }
        ]
      };

      if (helpers.economyManager && typeof helpers.economyManager.addItem === 'function') {
        helpers.economyManager.gold += droppedLoot.gold;
        for (const it of droppedLoot.items) {
          helpers.economyManager.addItem(it.itemId, it.quantity);
        }
      }
      if (typeof helpers.onDropLoot === 'function') {
        helpers.onDropLoot(droppedLoot);
      }

      emitLog(
        `[终局陨落] ${bossUnit.name} 胸前的逆铭法环寸寸崩碎，黑曜共鸣随之湮灭！祭坛上遗落下传奇圣遗物 ${crownSeal.name} 与 ${bossScepter.name}！`,
        VECTOR_ICONS.CROWN,
        'boss_defeat'
      );
    }

    return {
      phaseChanged: false,
      defeated: true,
      bossPhase: bossUnit.bossPhase || 2,
      phaseName: bossUnit.phaseName || '已陨落',
      pylonShieldActive: false,
      droppedLoot,
      logs
    };
  }

  // 2. Phase 1 -> Phase 2 Transition (< 50% Max HP: 烬冠逆流觉醒)
  const hpRatio = bossUnit.hp / Math.max(1, bossUnit.maxHp);
  if ((bossUnit.bossPhase || 1) < 2 && hpRatio <= 0.5) {
    bossUnit.bossPhase = 2;
    bossUnit.phaseName = 'Phase 2: 烬冠逆流觉醒';
    bossUnit.tempHp = (Number(bossUnit.tempHp) || 0) + 24;

    const basePos = bossUnit.position || { x: 0, y: 12.5, z: -13.5 };
    const pylonWest = createObsidianResonancePylon(1, {
      x: Number((basePos.x - 4.2).toFixed(2)),
      y: basePos.y,
      z: Number((basePos.z + 2.5).toFixed(2))
    });
    const pylonEast = createObsidianResonancePylon(2, {
      x: Number((basePos.x + 4.2).toFixed(2)),
      y: basePos.y,
      z: Number((basePos.z + 2.5).toFixed(2))
    });

    bossUnit.summonedPylons = [pylonWest, pylonEast];
    bossUnit.pylonShieldActive = true;
    bossUnit.baseAC += 3;
    bossUnit._pylonShieldAcBonusApplied = 3;
    addCondition(bossUnit, 'obsidian_resonance_shield', 99, bossUnit.id, {
      damageReductionFactor: 0.25,
      requiresPylonShatterOrBypass: true
    });

    for (const pylon of bossUnit.summonedPylons) {
      if (typeof helpers.spawnUnit === 'function') {
        helpers.spawnUnit(pylon);
      }
      if (helpers.combatEngine?.combatants instanceof Map) {
        helpers.combatEngine.combatants.set(pylon.id, pylon);
      }
    }

    emitLog(
      `[二阶段觉醒：烬冠逆流觉醒] ${bossUnit.name} 撕裂祭袍引动深渊炉心，获得 +24 临时生命值，并召出两座【黑曜共鸣方尖碑】构筑逆铭护盾（击碎双碑或以力场秘术绕过前，维萨里奥 AC +3 且受护盾庇护）！`,
      VECTOR_ICONS.CROWN,
      'boss_phase'
    );

    // Execute AoE Signature Ability: 《水银风暴》(Quicksilver Tempest)
    const tempestResult = executeQuicksilverTempest(bossUnit, allUnits, {
      roller,
      combatEngine: helpers.combatEngine,
      emitLog
    });

    return {
      phaseChanged: true,
      defeated: false,
      bossPhase: 2,
      phaseName: bossUnit.phaseName,
      tempHpGranted: 24,
      summonedPylons: bossUnit.summonedPylons,
      pylonShieldActive: bossUnit.pylonShieldActive,
      quicksilverTempest: tempestResult,
      logs
    };
  }

  // 3. Ongoing Phase 2 Check: Pylon Shatter / Bypass & Periodic Quicksilver Tempest Pulse
  if (bossUnit.bossPhase === 2) {
    const alivePylons = (bossUnit.summonedPylons || []).filter((p) => p && p.hp > 0);
    const bypassed = Boolean(helpers.bypassResonanceShield);

    if (bossUnit.pylonShieldActive && (alivePylons.length === 0 || bypassed)) {
      bossUnit.pylonShieldActive = false;
      if (bossUnit._pylonShieldAcBonusApplied) {
        bossUnit.baseAC -= bossUnit._pylonShieldAcBonusApplied;
        bossUnit._pylonShieldAcBonusApplied = 0;
      }
      removeCondition(bossUnit, 'obsidian_resonance_shield');
      addCondition(bossUnit, 'resonance_backlash_stagger', 1, bossUnit.id);

      emitLog(
        bypassed
          ? `[共鸣瓦解] 逆铭回路被强行绕过，${bossUnit.name} 周身的黑曜护盾骤然崩解，露出致命破绽！`
          : `[双碑尽碎] 两座黑曜共鸣方尖碑轰然坍塌，${bossUnit.name} 遭受魔网反噬，逆铭护盾彻底破碎！`,
        VECTOR_ICONS.ELDRITCH,
        'boss_mechanic'
      );
    }

    let periodicTempest = null;
    if (round > 1 && round % 3 === 0 && helpers.allowPeriodicTempest !== false) {
      periodicTempest = executeQuicksilverTempest(bossUnit, allUnits, {
        roller,
        combatEngine: helpers.combatEngine,
        emitLog
      });
    }

    return {
      phaseChanged: false,
      defeated: false,
      bossPhase: 2,
      phaseName: bossUnit.phaseName,
      alivePylonCount: alivePylons.length,
      pylonShieldActive: bossUnit.pylonShieldActive,
      quicksilverTempest: periodicTempest,
      logs
    };
  }

  return {
    phaseChanged: false,
    defeated: false,
    bossPhase: bossUnit.bossPhase || 1,
    phaseName: bossUnit.phaseName || 'Phase 1: 逆铭银汞圣咏',
    pylonShieldActive: false,
    logs
  };
}

function executeQuicksilverTempest(bossUnit, candidateUnits = [], { roller, combatEngine, emitLog }) {
  const center = bossUnit.position || { x: 0, y: 12.5, z: -13.5 };
  const radius = 6.0;
  const saveDC = 15;
  const hitResults = [];

  for (const target of candidateUnits) {
    if (!target || target.hp <= 0 || target.faction === bossUnit.faction) continue;
    if (dist2D(center, target.position) > radius) continue;

    const conSaveBonus = getSavingThrowBonus(target, 'CON');
    const saveRoll = roller.rollD20({ modifier: conSaveBonus });
    const saved = saveRoll.isCrit ? true : saveRoll.isFumble ? false : saveRoll.total >= saveDC;

    const lightningDmg = roller.rollFormula('2d8').total;
    const forceDmg = roller.rollFormula('2d6').total;
    let totalRaw = lightningDmg + forceDmg;
    if (saved) totalRaw = Math.floor(totalRaw / 2);

    let remaining = totalRaw;
    if ((target.tempHp || 0) > 0) {
      const absorbed = Math.min(target.tempHp, remaining);
      target.tempHp -= absorbed;
      remaining -= absorbed;
    }
    target.hp = Math.max(0, target.hp - remaining);

    if (!saved && target.hp > 0) {
      if (combatEngine && typeof combatEngine.applyForcedDisplacement === 'function') {
        combatEngine.applyForcedDisplacement(center, target, 2.5, bossUnit.id);
      } else if (target.position) {
        const dx = (target.position.x || 0) - center.x;
        const dz = (target.position.z || 0) - center.z;
        const len = Math.hypot(dx, dz) || 1;
        target.position.x = Number(((target.position.x || 0) + (dx / len) * 2.5).toFixed(2));
        target.position.z = Number(((target.position.z || 0) + (dz / len) * 2.5).toFixed(2));
      }
    }

    hitResults.push({
      unitId: target.id,
      unitName: target.name,
      saved,
      damage: totalRaw,
      remainingHp: target.hp
    });
  }

  const hitSummary =
    hitResults.length > 0
      ? hitResults
          .map((h) => `${h.unitName}(${h.saved ? '豁免减半' : '豁免失败，震退2.5m'} ${h.damage}伤)`)
          .join('、')
      : '祭坛周遭暂无敌军受创';

  emitLog(
    `[灾厄秘仪：水银风暴] ${bossUnit.name} 振杖掀起半径 ${radius}m 的沸腾银汞雷暴（体质豁免 DC ${saveDC}）：${hitSummary}！`,
    VECTOR_ICONS.LIGHTNING,
    'boss_spell'
  );

  return {
    abilityId: 'quicksilver_tempest',
    abilityName: '水银风暴',
    radius,
    saveDC,
    hitResults
  };
}

/**
 * Facade Director managing Battlefield Explosive Hazards & Abyssal Boss Phases
 */
export class TacticalHazardAndBossDirector {
  constructor({ arenaKey = 'stone_arch_bridge', seed = 'cinder_hazards_v7' } = {}) {
    this.roller = new DiceRoller(seed);
    this.arenaKey = arenaKey;
    this.hazards = spawnBattlefieldHazards(arenaKey);
  }

  loadArenaHazards(arenaKey) {
    this.arenaKey = arenaKey;
    this.hazards = spawnBattlefieldHazards(arenaKey);
    return this.hazards;
  }

  checkBarrelDetonation(impactPoint, radius, damageType, units, options = {}) {
    return checkBarrelDetonation(this.hazards, impactPoint, radius, damageType, units, {
      roller: this.roller,
      ...options
    });
  }

  createFinaleBoss(position) {
    return createAbyssalBossVesario(position);
  }

  updateBossPhase(bossUnit, round, helpers = {}) {
    return updateBossPhase(bossUnit, round, {
      roller: this.roller,
      ...helpers
    });
  }
}
