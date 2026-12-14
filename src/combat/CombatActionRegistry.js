/**
 * @file src/combat/CombatActionRegistry.js
 * Canonical normalization registry for all 213+ combat actions, spells, weapon skills,
 * class features, consumables, and reaction abilities (V20 Wave 6 W6-B2 / P0-2).
 *
 * Architectural guarantees:
 * 1. Normalizes heterogeneous legacy fields (`actionCost` vs `cost`, `targetType`,
 *    `aoe` vs `aoeRadius` vs `radius`, `range` vs `rangeM`, `healDice` vs `healFormula`,
 *    `damageDice` vs `damageFormula`, `moveCostMeters`, `concentration`, etc.) once at
 *    catalog load time into deeply frozen `CombatActionDefinition` records.
 * 2. Zero runtime display-name guessing: targeting semantics (`kind`, `shape`, `rangeM`,
 *    `radiusM`, `requiresLOS`, `allowDowned`, `allowSelf`) are derived strictly from
 *    structured rule fields and explicit action metadata overrides.
 * 3. Safe against circular ESM import ordering with `UnifiedRulesAndNarrativeBridge.js`
 *    via idempotent lazy-ready initialization.
 * 4. Strict hygiene: zero Unicode Emoji, zero spaced middle-dots, zero external IP terms.
 */

import {
  ALL_SPELLS_AND_ACTIONS,
  registerCombatActionRegistryBridge,
} from '../rules/UnifiedRulesAndNarrativeBridge.js';
import { resolveTerm } from '../i18n/index.js';

export const ACTION_CATEGORIES = Object.freeze([
  'common_action',
  'weapon_skill',
  'cantrip',
  'leveled_spell',
  'class_feature',
  'item_action',
  'reaction_skill',
]);

export const ACTION_COSTS = Object.freeze([
  'action',
  'bonus',
  'reaction',
  'free',
]);

export const TARGETING_KINDS = Object.freeze([
  'self',
  'ally',
  'enemy',
  'creature',
  'ground',
  'surface',
  'object',
]);

export const TARGETING_SHAPES = Object.freeze([
  'single',
  'circle',
  'cone',
  'line',
]);

const ACTION_CATEGORY_SET = new Set(ACTION_CATEGORIES);
const ACTION_COST_SET = new Set(ACTION_COSTS);
const TARGETING_KIND_SET = new Set(TARGETING_KINDS);
const TARGETING_SHAPE_SET = new Set(TARGETING_SHAPES);

const DICE_EXPR_RE = /\b\d+d\d+(?:\s*[+-]\s*\d+)?\b/i;

/**
 * Built-in extended canonical tactical actions supplementing `ALL_SPELLS_AND_ACTIONS`
 * so standard D&D 5e help/stabilize, opportunity attack, object interaction, and
 * dying-ally cantrip stabilization are first-class normalized entries.
 */
export const EXTENDED_CANONICAL_ACTIONS = Object.freeze({
  act_help: Object.freeze({
    id: 'act_help',
    name: '协助与急救',
    enName: 'Help',
    category: 'universal',
    level: 0,
    actionCost: 'action',
    range: 1.8,
    targetType: 'ally',
    concentration: false,
    tacticalMechanics: Object.freeze({
      stabilizesDownedAlly: true,
      grantsAllyNextAttackAdvantage: true,
    }),
    targeting: Object.freeze({
      kind: 'ally',
      shape: 'single',
      rangeM: 1.8,
      requiresLOS: true,
      allowDowned: true,
      allowSelf: false,
    }),
    description: '标准动作：扶起或稳定 1.8m 内濒死倒地队友的伤势，或协助存活队友使其下一次攻击检定获得优势。',
  }),
  act_opportunity_attack: Object.freeze({
    id: 'act_opportunity_attack',
    name: '借机攻击',
    enName: 'Opportunity Attack',
    category: 'martial',
    level: 0,
    actionCost: 'reaction',
    range: 1.8,
    targetType: 'enemy',
    attackType: 'melee_weapon',
    damageDice: '1d8',
    damageType: 'Slashing',
    concentration: false,
    description: '反应：当可见敌方单位主动离开你的近战触及范围时，立即挥出一次近战武器斩击。',
  }),
  act_interact_object: Object.freeze({
    id: 'act_interact_object',
    name: '操作战场物件',
    enName: 'Interact with Object',
    category: 'universal',
    level: 0,
    actionCost: 'action',
    range: 2.2,
    targetType: 'object',
    concentration: false,
    description: '标准动作：拉动机关拉杆、推倒火盆、启闭铁门或引爆近处战术容器。',
  }),
  act_inspect_creature: Object.freeze({
    id: 'act_inspect_creature',
    name: '洞察生物生态',
    enName: 'Inspect Creature',
    category: 'universal',
    level: 0,
    actionCost: 'free',
    range: 18,
    targetType: 'creature',
    concentration: false,
    targeting: Object.freeze({
      kind: 'creature',
      shape: 'single',
      rangeM: 18,
      requiresLOS: true,
      allowDowned: true,
      allowSelf: true,
    }),
    description: '自由动作：观察视野内任意敌我生物的护甲、状态与生态弱点。',
  }),
  spare_the_dying: Object.freeze({
    id: 'spare_the_dying',
    name: '维生术',
    enName: 'Spare the Dying',
    category: 'cantrip',
    school: '死灵',
    level: 0,
    actionCost: 'action',
    range: 1.8,
    targetType: 'ally',
    attackType: 'heal',
    concentration: false,
    tacticalMechanics: Object.freeze({
      stabilizesDownedAlly: true,
    }),
    targeting: Object.freeze({
      kind: 'ally',
      shape: 'single',
      rangeM: 1.8,
      requiresLOS: true,
      allowDowned: true,
      allowSelf: false,
    }),
    description: '戏法：轻触 0 生命值的濒死同伴，使其伤势立刻稳定，无需再进行死亡豁免。',
  }),
});

/**
 * Explicit structural overrides for specific IDs where legacy catalog records lacked
 * fine-grained `allowSelf` / `allowDowned` / `requiresStandableDestination` flags.
 * Keyed strictly by immutable action ID — NEVER by localized display name.
 */
const EXPLICIT_ACTION_METADATA_BY_ID = Object.freeze({
  act_jump: Object.freeze({
    category: 'common_action',
    cost: 'bonus',
    movementCostM: 3,
    requiresStandableDestination: true,
    maxVerticalStepM: 2.2,
    targeting: Object.freeze({
      kind: 'ground',
      shape: 'single',
      rangeM: 4.5,
      requiresLOS: false,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  misty_step: Object.freeze({
    requiresStandableDestination: true,
    ignoresVerticalStepLimit: true,
    targeting: Object.freeze({
      kind: 'ground',
      shape: 'single',
      rangeM: 12,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  shadow_step: Object.freeze({
    requiresStandableDestination: true,
    ignoresVerticalStepLimit: true,
    targeting: Object.freeze({
      kind: 'ground',
      shape: 'single',
      rangeM: 18,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  tempestuous_flight: Object.freeze({
    requiresStandableDestination: true,
    ignoresVerticalStepLimit: true,
    targeting: Object.freeze({
      kind: 'ground',
      shape: 'single',
      rangeM: 6,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  healing_word: Object.freeze({
    cost: 'bonus',
    healDice: '1d4',
    targeting: Object.freeze({
      kind: 'ally',
      shape: 'single',
      rangeM: 18,
      requiresLOS: true,
      allowDowned: true,
      allowSelf: true,
    }),
  }),
  cure_wounds: Object.freeze({
    cost: 'action',
    healDice: '1d8',
    targeting: Object.freeze({
      kind: 'ally',
      shape: 'single',
      rangeM: 1.8,
      requiresLOS: true,
      allowDowned: true,
      allowSelf: true,
    }),
  }),
  revivify: Object.freeze({
    cost: 'action',
    healDice: '2d8',
    allowDead: true,
    targeting: Object.freeze({
      kind: 'ally',
      shape: 'single',
      rangeM: 9,
      requiresLOS: true,
      allowDowned: true,
      allowSelf: false,
    }),
  }),
  haste: Object.freeze({
    cost: 'action',
    concentration: true,
    targeting: Object.freeze({
      kind: 'ally',
      shape: 'single',
      rangeM: 9,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: true,
    }),
  }),
  bardic_inspiration: Object.freeze({
    targeting: Object.freeze({
      kind: 'ally',
      shape: 'single',
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  act_dip: Object.freeze({
    category: 'common_action',
    targeting: Object.freeze({
      kind: 'surface',
      shape: 'single',
      rangeM: 2.0,
      requiresLOS: false,
      allowDowned: false,
      allowSelf: true,
    }),
  }),
});

function toFiniteNonNegative(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

/**
 * Normalizes legacy `actionCost` / `cost` fields into canonical `'action' | 'bonus' | 'reaction' | 'free'`.
 * Inspects BOTH fields and prioritizes `'reaction'` when either marks a reaction skill/spell.
 */
export function normalizeActionCost(raw = {}) {
  const candidates = [raw.actionCost, raw.cost]
    .filter((v) => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim().toLowerCase());

  if (candidates.includes('reaction')) {
    return 'reaction';
  }
  for (let i = 0; i < candidates.length; i += 1) {
    const c = candidates[i];
    if (c === 'bonus' || c === 'bonus_action') return 'bonus';
    if (c === 'free' || c === 'free_action' || c === 'none') return 'free';
    if (c === 'action' || c === 'standard') return 'action';
  }
  return 'action';
}

/**
 * Normalizes legacy `category` + `level` + `cost` into one of the 7 canonical categories.
 */
export function normalizeActionCategory(raw = {}, normalizedCost = 'action') {
  if (typeof raw.normalizedCategory === 'string' && ACTION_CATEGORY_SET.has(raw.normalizedCategory)) {
    return raw.normalizedCategory;
  }
  const rawCat = String(raw.category || '').trim().toLowerCase();
  const spellLevel = Number.isFinite(Number(raw.level)) ? Number(raw.level) : 0;

  if (rawCat === 'universal' || rawCat === 'common_action') {
    return 'common_action';
  }
  if (rawCat === 'combat_consumable' || rawCat === 'item_action' || rawCat === 'consumable') {
    return 'item_action';
  }
  if (rawCat === 'cantrip' || (rawCat === 'spell' && spellLevel === 0)) {
    return 'cantrip';
  }
  if (rawCat === 'spell' && spellLevel >= 1) {
    return 'leveled_spell';
  }
  if (normalizedCost === 'reaction') {
    return 'reaction_skill';
  }
  if (
    rawCat === 'weapon_skill' ||
    raw.attackType === 'melee_weapon' ||
    raw.attackType === 'ranged_weapon'
  ) {
    return 'weapon_skill';
  }
  if (rawCat === 'martial' || rawCat === 'mount_tactical') {
    const isWeaponTechnique =
      String(raw.targetType || '').toLowerCase() === 'enemy' ||
      Boolean(raw.bonusDamageDice) ||
      Boolean(raw.bonusHitDamageDice) ||
      Boolean(raw.bonusWeaponDice) ||
      Boolean(raw.damageDice) ||
      Boolean(raw.damageFormula) ||
      Number(raw.knockbackMeters) > 0;
    return isWeaponTechnique ? 'weapon_skill' : 'class_feature';
  }
  return 'class_feature';
}

/**
 * Extracts normalized AoE shape & dimensions from `raw.aoe`, `raw.aoeRadius`, `raw.radius`.
 */
export function normalizeTargetingShapeAndDimensions(raw = {}, rangeM = 0) {
  const explicitShape = String(raw.targeting?.shape || '').trim().toLowerCase();
  const aoeObj = raw.aoe && typeof raw.aoe === 'object' ? raw.aoe : null;
  const rawShape = explicitShape || String(aoeObj?.shape || raw.aoeShape || '').trim().toLowerCase();
  const rawRadius = toFiniteNonNegative(
    raw.targeting?.radiusM ?? aoeObj?.radius ?? raw.aoeRadius ?? raw.radius,
    0
  );

  if (rawShape === 'cone') {
    const coneRadius = rawRadius > 0 ? rawRadius : Math.max(1.5, rangeM || 4.5);
    return {
      shape: 'cone',
      radiusM: coneRadius,
      coneAngleDeg: toFiniteNonNegative(raw.targeting?.coneAngleDeg ?? aoeObj?.angleDeg, 60) || 60,
    };
  }

  if (rawShape === 'line') {
    const lineLengthM = toFiniteNonNegative(
      raw.targeting?.lineLengthM ?? aoeObj?.length ?? aoeObj?.radius ?? rangeM,
      Math.max(3.0, rangeM || 9.0)
    );
    const lineWidthM = toFiniteNonNegative(
      raw.targeting?.lineWidthM ?? aoeObj?.width,
      1.5
    ) || 1.5;
    return {
      shape: 'line',
      radiusM: Number((lineWidthM * 0.5).toFixed(3)),
      lineLengthM,
      lineWidthM,
    };
  }

  if (
    rawShape === 'circle' ||
    rawShape === 'sphere' ||
    rawShape === 'cube' ||
    rawShape === 'aura' ||
    rawShape === 'ring' ||
    rawShape === 'cylinder' ||
    rawRadius > 0
  ) {
    return {
      shape: 'circle',
      radiusM: rawRadius > 0 ? rawRadius : Math.max(1.5, rangeM || 3.0),
    };
  }

  return {
    shape: 'single',
  };
}

function extractCanonicalHealDice(raw = {}) {
  if (typeof raw.healDice === 'string' && raw.healDice.trim().length > 0) {
    return raw.healDice.trim();
  }
  if (typeof raw.healFormula === 'string' && raw.healFormula.trim().length > 0) {
    const trimmed = raw.healFormula.trim();
    if (/^\d+$/.test(trimmed)) {
      return trimmed;
    }
    const diceMatch = DICE_EXPR_RE.exec(trimmed);
    if (diceMatch) {
      return diceMatch[0].replace(/\s+/g, '');
    }
  }
  return null;
}

function extractCanonicalDamageDice(raw = {}) {
  if (typeof raw.damageDice === 'string' && raw.damageDice.trim().length > 0) {
    return raw.damageDice.trim();
  }
  if (typeof raw.damageFormula === 'string' && raw.damageFormula.trim().length > 0) {
    return raw.damageFormula.trim();
  }
  if (typeof raw.dartDice === 'string' && raw.dartDice.trim().length > 0) {
    const count = Math.max(1, Number(raw.dartCount) || 3);
    return `${count}x(${raw.dartDice.trim()})`;
  }
  if (typeof raw.rayDice === 'string' && raw.rayDice.trim().length > 0) {
    const count = Math.max(1, Number(raw.rayCount) || 3);
    return `${count}x(${raw.rayDice.trim()})`;
  }
  for (const bonusKey of ['bonusDamageDice', 'bonusHitDamageDice', 'bonusWeaponDice']) {
    if (typeof raw[bonusKey] === 'string' && raw[bonusKey].trim().length > 0) {
      return raw[bonusKey].trim();
    }
  }
  return null;
}

/**
 * Normalizes targeting descriptor strictly from structured rule fields and ID overrides.
 */
export function normalizeActionTargeting(raw = {}, override = null, healDice = null, damageDice = null) {
  const ovTarget = override?.targeting || raw.targeting || null;
  const rawTargetType = String(ovTarget?.kind || raw.targetType || 'enemy').trim().toLowerCase();

  const rawRange =
    ovTarget?.rangeM !== undefined
      ? ovTarget.rangeM
      : raw.rangeM !== undefined
        ? raw.rangeM
        : raw.range;
  const baseRangeM = toFiniteNonNegative(rawRange, rawTargetType === 'self' ? 0 : 1.8);
  const shapeInfo = normalizeTargetingShapeAndDimensions(
    ovTarget ? { ...raw, targeting: ovTarget } : raw,
    baseRangeM
  );

  let kind = 'enemy';
  if (TARGETING_KIND_SET.has(rawTargetType)) {
    kind = rawTargetType;
    // Distinguish pure ground-surface creation spells from direct movement/blast ground spells
    if (
      kind === 'ground' &&
      !ovTarget?.kind &&
      Boolean(raw.surfaceType || raw.surfaceEffect) &&
      !damageDice &&
      !healDice &&
      raw.attackType !== 'teleport'
    ) {
      kind = 'surface';
    }
  } else if (rawTargetType === 'self_or_surface') {
    kind = 'surface';
  } else if (rawTargetType === 'attacker' || rawTargetType === 'area_enemy') {
    kind = 'enemy';
  } else if (rawTargetType === 'area' || rawTargetType === 'point') {
    kind = Boolean(raw.surfaceType || raw.surfaceEffect) && !damageDice ? 'surface' : 'ground';
  }

  const rangeM = kind === 'self' ? toFiniteNonNegative(rawRange, 0) : Math.max(0, baseRangeM);

  const resurrectsFallen = Boolean(
    override?.allowDead ||
    raw.tacticalMechanics?.resurrectsFallenAlly ||
    raw.tacticalMechanics?.stabilizesDownedAlly
  );
  const isDirectAllyHeal =
    kind === 'ally' &&
    (resurrectsFallen || (Boolean(healDice) && (raw.attackType === 'heal' || !damageDice)));

  const allowDowned =
    ovTarget?.allowDowned !== undefined
      ? Boolean(ovTarget.allowDowned)
      : Boolean(resurrectsFallen || isDirectAllyHeal);

  const allowSelf =
    ovTarget?.allowSelf !== undefined
      ? Boolean(ovTarget.allowSelf)
      : kind === 'self'
        ? true
        : kind === 'ally'
          ? !resurrectsFallen
          : false;

  const requiresLOS =
    ovTarget?.requiresLOS !== undefined
      ? Boolean(ovTarget.requiresLOS)
      : raw.ignoresCoverAndElevation === true
        ? false
        : kind !== 'self';

  const targeting = {
    kind,
    shape: shapeInfo.shape,
    rangeM,
    requiresLOS,
    allowDowned,
    allowSelf,
  };

  if (shapeInfo.radiusM !== undefined) {
    targeting.radiusM = shapeInfo.radiusM;
  }
  if (shapeInfo.lineLengthM !== undefined) {
    targeting.lineLengthM = shapeInfo.lineLengthM;
    targeting.lineWidthM = shapeInfo.lineWidthM;
  }
  if (shapeInfo.coneAngleDeg !== undefined) {
    targeting.coneAngleDeg = shapeInfo.coneAngleDeg;
  }

  return Object.freeze(targeting);
}

/**
 * Builds normalized frozen `EffectDefinition[]` array for a `CombatActionDefinition`.
 */
export function buildNormalizedActionEffects(raw = {}, targeting = {}, healDice = null, damageDice = null) {
  const effects = [];

  if (damageDice) {
    effects.push(
      Object.freeze({
        type: 'damage',
        dice: damageDice,
        damageType: String(raw.damageType || 'Force'),
        saveAbility: raw.saveAbility || null,
        halfOnSave: Boolean(raw.halfOnSave ?? raw.saveHalf ?? false),
      })
    );
  }

  if (typeof raw.secondaryDamageDice === 'string' && raw.secondaryDamageDice.trim()) {
    effects.push(
      Object.freeze({
        type: 'damage',
        dice: raw.secondaryDamageDice.trim(),
        damageType: String(raw.secondaryDamageType || raw.damageType || 'Force'),
        isSecondary: true,
      })
    );
  }

  if (healDice) {
    effects.push(
      Object.freeze({
        type: 'heal',
        dice: healDice,
        addSpellMod: Boolean(raw.addSpellMod),
        resurrectsFallenAlly: Boolean(raw.tacticalMechanics?.resurrectsFallenAlly),
      })
    );
  }

  const condId = raw.applyCondition || raw.inflictsCondition || raw.grantsCondition || null;
  if (typeof condId === 'string' && condId.trim()) {
    effects.push(
      Object.freeze({
        type: 'condition',
        conditionId: condId.trim(),
        durationTurns: Math.max(
          1,
          Number(raw.durationTurns ?? raw.tacticalMechanics?.durationTurns ?? 1) || 1
        ),
      })
    );
  }

  const surfaceType = raw.surfaceType || raw.surfaceEffect || null;
  if (typeof surfaceType === 'string' && surfaceType.trim()) {
    effects.push(
      Object.freeze({
        type: 'surface',
        surfaceType: surfaceType.trim(),
        radiusM: toFiniteNonNegative(targeting.radiusM, 1.5) || 1.5,
      })
    );
  }

  if (raw.attackType === 'teleport') {
    effects.push(
      Object.freeze({
        type: 'displacement',
        mode: 'teleport',
        rangeM: targeting.rangeM,
      })
    );
  } else if (
    targeting.kind === 'ground' &&
    (Number(raw.moveCostMeters) > 0 || Number(raw.maxVerticalStep) > 0 || Number(raw.jumpMultiplier) > 0)
  ) {
    effects.push(
      Object.freeze({
        type: 'displacement',
        mode: 'jump',
        maxVerticalStepM: toFiniteNonNegative(raw.maxVerticalStep, 2.2) || 2.2,
      })
    );
  }

  if (toFiniteNonNegative(raw.knockbackMeters, 0) > 0) {
    effects.push(
      Object.freeze({
        type: 'displacement',
        mode: 'knockback',
        distanceM: toFiniteNonNegative(raw.knockbackMeters, 0),
      })
    );
  }

  if (toFiniteNonNegative(raw.pullMeters, 0) > 0) {
    effects.push(
      Object.freeze({
        type: 'displacement',
        mode: 'pull',
        distanceM: toFiniteNonNegative(raw.pullMeters, 0),
      })
    );
  }

  if (raw.cleansesPoison || Array.isArray(raw.tacticalMechanics?.cleansesConditions)) {
    effects.push(
      Object.freeze({
        type: 'cleanse',
        conditions: Object.freeze(
          Array.isArray(raw.tacticalMechanics?.cleansesConditions)
            ? [...raw.tacticalMechanics.cleansesConditions]
            : ['poisoned']
        ),
      })
    );
  }

  if (
    raw.tacticalMechanics?.stabilizesDownedAlly &&
    !effects.some((e) => e.type === 'heal')
  ) {
    effects.push(
      Object.freeze({
        type: 'stabilize',
        clearsDyingState: true,
      })
    );
  }

  if (effects.length === 0) {
    effects.push(
      Object.freeze({
        type: 'utility',
        tag: String(raw.attackType || raw.category || 'tactical_action'),
      })
    );
  }

  return Object.freeze(effects);
}

/**
 * Converts a single raw catalog record into a deeply frozen `CombatActionDefinition`.
 */
export function normalizeCombatActionDefinition(id, rawRecord = {}) {
  const cleanId = String(id || rawRecord?.id || '').trim();
  if (!cleanId) {
    throw new TypeError('normalizeCombatActionDefinition requires a non-empty action id');
  }
  const override = EXPLICIT_ACTION_METADATA_BY_ID[cleanId] || null;
  const merged = override ? { ...rawRecord, ...override, id: cleanId } : { ...rawRecord, id: cleanId };

  const cost = override?.cost || normalizeActionCost(merged);
  const category = override?.category || normalizeActionCategory(merged, cost);
  const healDice = override?.healDice || extractCanonicalHealDice(merged);
  const damageDice = extractCanonicalDamageDice(merged);
  const targeting = normalizeActionTargeting(rawRecord, override, healDice, damageDice);
  const movementCostM = toFiniteNonNegative(
    override?.movementCostM ?? merged.movementCostM ?? merged.moveCostMeters,
    0
  );
  const concentration = Boolean(override?.concentration ?? merged.concentration);
  const effects = buildNormalizedActionEffects(merged, targeting, healDice, damageDice);

  const rawNameZh = String(merged.nameZh || merged.name || resolveTerm(cleanId, { fallback: cleanId })).trim();
  const nameEn = String(merged.enName || merged.nameEn || cleanId).trim();
  const spellLevel = Number.isFinite(Number(merged.level)) ? Math.max(0, Number(merged.level)) : 0;

  const requiresStandableDestination = Boolean(
    override?.requiresStandableDestination ||
    merged.attackType === 'teleport' ||
    effects.some((e) => e.type === 'displacement' && (e.mode === 'jump' || e.mode === 'teleport'))
  );
  const maxVerticalStepM =
    override?.ignoresVerticalStepLimit === true || merged.attackType === 'teleport'
      ? null
      : toFiniteNonNegative(override?.maxVerticalStepM ?? merged.maxVerticalStep, 0) || null;

  return Object.freeze({
    id: cleanId,
    nameZh: rawNameZh,
    nameEn,
    category,
    level: spellLevel,
    school: merged.school ? String(merged.school) : null,
    cost,
    targeting,
    movementCostM,
    concentration,
    effects,
    healDice: healDice || null,
    damageDice: damageDice || null,
    damageType: merged.damageType ? String(merged.damageType) : null,
    saveAbility: merged.saveAbility ? String(merged.saveAbility) : null,
    allyImmune: Boolean(merged.allyImmune),
    allowDead: Boolean(override?.allowDead || merged.tacticalMechanics?.resurrectsFallenAlly),
    requiresStandableDestination,
    maxVerticalStepM,
    rogueBonusAction: Boolean(merged.rogueBonusAction),
    moonDruidBonusAction: Boolean(merged.moonDruidBonusAction),
    upcastable: Boolean(merged.upcastable || merged.upcastBonus),
    icon: merged.icon ? String(merged.icon) : 'icon_action',
    descriptionZh: String(merged.description || '').trim(),
  });
}

/**
 * Validates a normalized `CombatActionDefinition` against the P0-2 contract schema.
 */
export function validateActionDefinition(def) {
  const errors = [];
  if (!def || typeof def !== 'object') {
    return { ok: false, errors: ['Definition is not an object'] };
  }
  if (typeof def.id !== 'string' || !def.id.trim()) {
    errors.push('Missing non-empty id');
  }
  if (typeof def.nameZh !== 'string' || !def.nameZh.trim()) {
    errors.push(`Action "${def.id}": missing non-empty nameZh`);
  }
  if (!ACTION_CATEGORY_SET.has(def.category)) {
    errors.push(`Action "${def.id}": invalid category "${def.category}"`);
  }
  if (!ACTION_COST_SET.has(def.cost)) {
    errors.push(`Action "${def.id}": invalid cost "${def.cost}"`);
  }
  if (!Number.isFinite(def.movementCostM) || def.movementCostM < 0) {
    errors.push(`Action "${def.id}": invalid movementCostM "${def.movementCostM}"`);
  }
  if (typeof def.concentration !== 'boolean') {
    errors.push(`Action "${def.id}": concentration must be boolean`);
  }
  if (!Array.isArray(def.effects) || def.effects.length === 0) {
    errors.push(`Action "${def.id}": effects must be a non-empty array`);
  }

  const t = def.targeting;
  if (!t || typeof t !== 'object') {
    errors.push(`Action "${def.id}": missing targeting object`);
  } else {
    if (!TARGETING_KIND_SET.has(t.kind)) {
      errors.push(`Action "${def.id}": invalid targeting.kind "${t.kind}"`);
    }
    if (!TARGETING_SHAPE_SET.has(t.shape)) {
      errors.push(`Action "${def.id}": invalid targeting.shape "${t.shape}"`);
    }
    if (!Number.isFinite(t.rangeM) || t.rangeM < 0) {
      errors.push(`Action "${def.id}": invalid targeting.rangeM "${t.rangeM}"`);
    }
    if (t.shape !== 'single' && (!Number.isFinite(t.radiusM) || t.radiusM <= 0)) {
      errors.push(`Action "${def.id}": AoE shape "${t.shape}" requires radiusM > 0`);
    }
    if (typeof t.requiresLOS !== 'boolean') {
      errors.push(`Action "${def.id}": targeting.requiresLOS must be boolean`);
    }
    if (typeof t.allowDowned !== 'boolean') {
      errors.push(`Action "${def.id}": targeting.allowDowned must be boolean`);
    }
    if (typeof t.allowSelf !== 'boolean') {
      errors.push(`Action "${def.id}": targeting.allowSelf must be boolean`);
    }
  }

  if (!Object.isFrozen(def) || (t && !Object.isFrozen(t))) {
    errors.push(`Action "${def.id}": definition and targeting must be frozen`);
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

export class CombatActionRegistry {
  constructor(options = {}) {
    this._includeExtended = options.includeExtendedActions !== false;
    this._explicitCatalog = options.catalog || null;
    /** @type {Map<string, Readonly<object>>} */
    this._actionsById = new Map();
    this._initialized = false;

    if (this._explicitCatalog) {
      this._loadFromCatalog(this._explicitCatalog);
    } else {
      this._tryAutoInitialize();
    }
  }

  _tryAutoInitialize() {
    if (this._initialized) return true;
    try {
      if (ALL_SPELLS_AND_ACTIONS && typeof ALL_SPELLS_AND_ACTIONS === 'object') {
        const keys = Object.keys(ALL_SPELLS_AND_ACTIONS);
        if (keys.length > 0) {
          this._loadFromCatalog(ALL_SPELLS_AND_ACTIONS);
          return true;
        }
      }
    } catch (_tdzErr) {
      // Safe deferral during circular ESM evaluation; will initialize on first query
    }
    return false;
  }

  _ensureReady() {
    if (!this._initialized) {
      if (this._explicitCatalog) {
        this._loadFromCatalog(this._explicitCatalog);
      } else {
        this._loadFromCatalog(ALL_SPELLS_AND_ACTIONS);
      }
    }
  }

  _loadFromCatalog(rawCatalog) {
    this._actionsById.clear();
    if (rawCatalog && typeof rawCatalog === 'object') {
      for (const [id, raw] of Object.entries(rawCatalog)) {
        if (!raw || typeof raw !== 'object') continue;
        const normalized = normalizeCombatActionDefinition(id, raw);
        this._actionsById.set(normalized.id, normalized);
      }
    }
    if (this._includeExtended) {
      for (const [extId, extRaw] of Object.entries(EXTENDED_CANONICAL_ACTIONS)) {
        if (!this._actionsById.has(extId)) {
          const normalized = normalizeCombatActionDefinition(extId, extRaw);
          this._actionsById.set(normalized.id, normalized);
        }
      }
    }
    this._initialized = true;
  }

  registerAction(rawOrId, maybeRaw = null) {
    this._ensureReady();
    const raw = typeof rawOrId === 'string' ? { ...maybeRaw, id: rawOrId } : rawOrId;
    const normalized = normalizeCombatActionDefinition(raw?.id, raw);
    this._actionsById.set(normalized.id, normalized);
    return normalized;
  }

  get size() {
    this._ensureReady();
    return this._actionsById.size;
  }

  hasAction(actionId) {
    this._ensureReady();
    if (typeof actionId !== 'string') return false;
    return this._actionsById.has(actionId.trim());
  }

  getAction(actionId) {
    this._ensureReady();
    if (typeof actionId !== 'string') return null;
    return this._actionsById.get(actionId.trim()) || null;
  }

  listAll() {
    this._ensureReady();
    return Object.freeze(Array.from(this._actionsById.values()));
  }

  /**
   * When `category` is supplied, returns a frozen array of matching actions.
   * When omitted, returns a frozen dictionary grouping all actions across the 7 categories.
   */
  listByCategory(category = null) {
    this._ensureReady();
    if (typeof category === 'string' && category.trim().length > 0) {
      const key = category.trim();
      const filtered = [];
      for (const def of this._actionsById.values()) {
        if (def.category === key) filtered.push(def);
      }
      return Object.freeze(filtered);
    }

    const grouped = {};
    for (let i = 0; i < ACTION_CATEGORIES.length; i += 1) {
      grouped[ACTION_CATEGORIES[i]] = [];
    }
    for (const def of this._actionsById.values()) {
      if (!grouped[def.category]) {
        grouped[def.category] = [];
      }
      grouped[def.category].push(def);
    }
    for (const catKey of Object.keys(grouped)) {
      grouped[catKey] = Object.freeze(grouped[catKey]);
    }
    return Object.freeze(grouped);
  }

  /**
   * Lists every reaction action (`cost === 'reaction'`), unifying both legacy
   * `cost: 'reaction'` and `actionCost: 'reaction'` entries.
   */
  listReactions() {
    this._ensureReady();
    const out = [];
    for (const def of this._actionsById.values()) {
      if (def.cost === 'reaction') {
        out.push(def);
      }
    }
    return Object.freeze(out);
  }

  listConcentrationActions() {
    this._ensureReady();
    const out = [];
    for (const def of this._actionsById.values()) {
      if (def.concentration === true) {
        out.push(def);
      }
    }
    return Object.freeze(out);
  }

  validateCatalog() {
    this._ensureReady();
    const errors = [];
    const categoryCounts = {};
    const costCounts = {};
    const targetingKindCounts = {};
    const shapeCounts = {};
    let reactionCount = 0;
    let concentrationCount = 0;

    for (const cat of ACTION_CATEGORIES) categoryCounts[cat] = 0;
    for (const c of ACTION_COSTS) costCounts[c] = 0;
    for (const k of TARGETING_KINDS) targetingKindCounts[k] = 0;
    for (const s of TARGETING_SHAPES) shapeCounts[s] = 0;

    for (const def of this._actionsById.values()) {
      const check = validateActionDefinition(def);
      if (!check.ok) {
        errors.push(...check.errors);
      }
      categoryCounts[def.category] = (categoryCounts[def.category] || 0) + 1;
      costCounts[def.cost] = (costCounts[def.cost] || 0) + 1;
      if (def.targeting) {
        targetingKindCounts[def.targeting.kind] =
          (targetingKindCounts[def.targeting.kind] || 0) + 1;
        shapeCounts[def.targeting.shape] = (shapeCounts[def.targeting.shape] || 0) + 1;
      }
      if (def.cost === 'reaction') reactionCount += 1;
      if (def.concentration) concentrationCount += 1;
    }

    return Object.freeze({
      ok: errors.length === 0 && this._actionsById.size >= 213,
      totalCount: this._actionsById.size,
      reactionCount,
      concentrationCount,
      categoryCounts: Object.freeze(categoryCounts),
      costCounts: Object.freeze(costCounts),
      targetingKindCounts: Object.freeze(targetingKindCounts),
      shapeCounts: Object.freeze(shapeCounts),
      errors: Object.freeze(errors),
    });
  }
}

export const defaultCombatActionRegistry = new CombatActionRegistry();

export function createCombatActionRegistry(options = {}) {
  return new CombatActionRegistry(options);
}

export function getAction(actionId) {
  return defaultCombatActionRegistry.getAction(actionId);
}

export function hasAction(actionId) {
  return defaultCombatActionRegistry.hasAction(actionId);
}

export function listAllActions() {
  return defaultCombatActionRegistry.listAll();
}

export function listByCategory(category = null) {
  return defaultCombatActionRegistry.listByCategory(category);
}

export function listReactions() {
  return defaultCombatActionRegistry.listReactions();
}

export function listConcentrationActions() {
  return defaultCombatActionRegistry.listConcentrationActions();
}

export function validateCatalog() {
  return defaultCombatActionRegistry.validateCatalog();
}

registerCombatActionRegistryBridge({
  defaultCombatActionRegistry,
  getAction,
  listByCategory,
  listReactions,
  validateCatalog,
});

export default CombatActionRegistry;
