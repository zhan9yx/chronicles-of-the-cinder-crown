/**
 * @file src/domain/rewards/MechanicAffixRegistry.js
 * Authoritative MechanicAffix registry, approved effect whitelist, per-item slot budget
 * validator (at most 1 core + 2 support affixes), exclusiveGroup mutual exclusion resolver,
 * V19_ANTI_INFLATION_CAPS bounded power-budget clamping, and anti-recursion trigger guard
 * (maxTriggerDepth <= 2, selfTriggerAllowed === false).
 *
 * Strictly zero Unicode emoji, zero spaced middle-dots, zero Three.js/DOM dependencies,
 * and zero static circular imports.
 */

import {
  REWARD_POWER_BUDGET_CAPS,
  createDefaultRewardCatalog,
  validateRewardPowerBudget,
} from '../../core/RewardCatalog.js';
import { validateTextHygiene } from '../../contracts/validators.js';

export const V19_ANTI_INFLATION_CAPS = Object.freeze({
  maxEnhancementPlus: REWARD_POWER_BUDGET_CAPS.maxEnhancementPlus,
  maxSingleSourceAttackBonus: REWARD_POWER_BUDGET_CAPS.maxSingleSourceAttackBonus,
  maxSingleSourceDamageBonus: REWARD_POWER_BUDGET_CAPS.maxSingleSourceDamageBonus,
  maxCombinedUpgradeAttackBonus: REWARD_POWER_BUDGET_CAPS.maxCombinedUpgradeAttackBonus,
  maxCombinedUpgradeDamageBonus: REWARD_POWER_BUDGET_CAPS.maxCombinedUpgradeDamageBonus,
  maxShieldAndCoreAcBonus: REWARD_POWER_BUDGET_CAPS.maxShieldAndCoreAcBonus,
  maxWeaponSpellDcBonus: REWARD_POWER_BUDGET_CAPS.maxWeaponSpellDcBonus,
  maxCritChanceBonusPct: REWARD_POWER_BUDGET_CAPS.maxCritChanceBonusPct,
  maxPoiseBreakTotal: REWARD_POWER_BUDGET_CAPS.maxPoiseBreakTotal,
});

export const MECHANIC_AFFIX_LIMITS = Object.freeze({
  maxCoreAffixesPerItem: REWARD_POWER_BUDGET_CAPS.maxCoreMechanicAffixesPerItem, // 1
  maxSupportAffixesPerItem: REWARD_POWER_BUDGET_CAPS.maxSupportAffixesPerItem, // 2
  maxTotalAffixesPerItem:
    REWARD_POWER_BUDGET_CAPS.maxCoreMechanicAffixesPerItem +
    REWARD_POWER_BUDGET_CAPS.maxSupportAffixesPerItem, // 3
  maxTriggerDepth: REWARD_POWER_BUDGET_CAPS.maxAffixChainDepth, // 2
});

export const APPROVED_MECHANIC_EFFECT_IDS = Object.freeze([
  'eff_afx_shallow_stride',
  'eff_afx_ally_ward_step',
  'eff_afx_brine_surface_crystallize',
  'eff_wpn_hook_pull_basic',
  'eff_wpn_shallow_water_vault',
  'eff_wpn_brine_refraction_thrust',
  'eff_wpn_bell_resonance_guard',
  'eff_rel_shallow_footing',
  'eff_rel_brace_shove_guard',
  'eff_rel_elemental_surface_hold',
  'eff_rel_draft_sense_and_ally_ward',
]);

const APPROVED_EFFECT_SET = new Set(APPROVED_MECHANIC_EFFECT_IDS);

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function clampNonNegative(val, maxVal) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(n, maxVal);
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

/**
 * Built-in baseline mechanic affixes covering both standalone rare_affix rewards
 * and signature weapon/relic tactical interaction hooks.
 */
export const BUILTIN_MECHANIC_AFFIXES = deepFreeze([
  {
    affixId: 'afx_shallow_stride',
    role: 'support',
    triggerEvent: 'on_move_enter_shallow_water',
    conditionId: 'cond_terrain_shallow_water',
    effectId: 'eff_afx_shallow_stride',
    oncePerTurn: true,
    internalCooldown: 1,
    exclusiveGroup: 'terrain_stride',
    budgetCost: 2,
    maxTriggerDepth: 1,
    selfTriggerAllowed: false,
    statModifiers: {
      sustainedDpsUpliftPct: 3,
    },
  },
  {
    affixId: 'afx_companion_ward_echo',
    role: 'core',
    triggerEvent: 'on_ally_protected',
    conditionId: 'cond_adjacent_ally',
    effectId: 'eff_afx_ally_ward_step',
    oncePerTurn: true,
    internalCooldown: 1,
    exclusiveGroup: 'ally_protection_reaction',
    budgetCost: 3,
    maxTriggerDepth: 2,
    selfTriggerAllowed: false,
    statModifiers: {
      acBonus: 1,
      sustainedDpsUpliftPct: 4,
    },
  },
  {
    affixId: 'afx_saltwind_surface_shift',
    role: 'core',
    triggerEvent: 'on_elemental_surface_contact',
    conditionId: 'cond_surface_wet_or_brine',
    effectId: 'eff_afx_brine_surface_crystallize',
    oncePerTurn: true,
    internalCooldown: 1,
    exclusiveGroup: 'surface_alteration',
    budgetCost: 4,
    maxTriggerDepth: 2,
    selfTriggerAllowed: false,
    statModifiers: {
      sustainedDpsUpliftPct: 8,
    },
  },
  {
    affixId: 'afx_marsh_reed_vault',
    role: 'core',
    triggerEvent: 'on_shallow_water_dash',
    conditionId: 'cond_terrain_shallow_water',
    effectId: 'eff_wpn_shallow_water_vault',
    oncePerTurn: true,
    internalCooldown: 1,
    exclusiveGroup: 'terrain_stride',
    budgetCost: 3,
    maxTriggerDepth: 1,
    selfTriggerAllowed: false,
    statModifiers: {
      attackBonus: 1,
      damageBonus: 2,
      poiseBreakTotal: 12,
      sustainedDpsUpliftPct: 6,
    },
  },
  {
    affixId: 'afx_cinder_bell_parry',
    role: 'core',
    triggerEvent: 'on_timed_parry',
    conditionId: 'cond_target_heavy_charging',
    effectId: 'eff_wpn_bell_resonance_guard',
    oncePerTurn: true,
    internalCooldown: 1,
    exclusiveGroup: 'parry_stance_interrupt',
    budgetCost: 4,
    maxTriggerDepth: 2,
    selfTriggerAllowed: false,
    statModifiers: {
      attackBonus: 2,
      damageBonus: 3,
      poiseBreakTotal: 20,
      sustainedDpsUpliftPct: 10,
    },
  },
  {
    affixId: 'afx_steady_ferry_footing',
    role: 'support',
    triggerEvent: 'on_mud_or_ford_step',
    conditionId: 'cond_terrain_mud_or_ford',
    effectId: 'eff_rel_shallow_footing',
    oncePerTurn: true,
    internalCooldown: 1,
    exclusiveGroup: 'mud_footing',
    budgetCost: 1,
    maxTriggerDepth: 1,
    selfTriggerAllowed: false,
    statModifiers: {
      acBonus: 1,
    },
  },
  {
    affixId: 'afx_ember_surface_linger',
    role: 'support',
    triggerEvent: 'on_surface_created',
    conditionId: 'cond_surface_fire_or_steam',
    effectId: 'eff_rel_elemental_surface_hold',
    oncePerTurn: true,
    internalCooldown: 2,
    exclusiveGroup: 'surface_duration',
    budgetCost: 2,
    maxTriggerDepth: 1,
    selfTriggerAllowed: false,
    statModifiers: {
      spellDcBonus: 1,
      sustainedDpsUpliftPct: 5,
    },
  },
]);

/**
 * Validates a single MechanicAffix specification against Section 2.7C & 2.10 redlines.
 */
export function validateMechanicAffixSpec(spec, options = {}) {
  const errors = [];
  const push = (path, code, message) => errors.push(Object.freeze({ path, code, message }));

  if (!isPlainObject(spec)) {
    push('affix', 'INVALID_AFFIX_OBJECT', 'MechanicAffix must be a plain object');
    return Object.freeze({ ok: false, valid: false, errors: Object.freeze(errors) });
  }

  if (!isNonEmptyString(spec.affixId)) {
    push('affixId', 'MISSING_AFFIX_ID', 'affixId is required');
  }
  if (!isNonEmptyString(spec.triggerEvent)) {
    push('triggerEvent', 'MISSING_TRIGGER_EVENT', 'triggerEvent is required');
  }
  if (!isNonEmptyString(spec.conditionId)) {
    push('conditionId', 'MISSING_CONDITION_ID', 'conditionId is required');
  }
  if (!isNonEmptyString(spec.effectId)) {
    push('effectId', 'MISSING_EFFECT_ID', 'effectId is required');
  } else {
    const allowedSet = options.approvedEffectSet instanceof Set ? options.approvedEffectSet : APPROVED_EFFECT_SET;
    if (options.enforceApprovedEffects !== false && !allowedSet.has(spec.effectId.trim())) {
      push(
        'effectId',
        'UNAPPROVED_EFFECT_ID',
        `Effect "${spec.effectId}" is not in the approved MechanicAffix effect registry`
      );
    }
  }

  if (spec.selfTriggerAllowed === true) {
    push('selfTriggerAllowed', 'SELF_TRIGGER_LOOP_FORBIDDEN', 'Self-trigger recursion is strictly forbidden');
  }

  if (
    !Number.isInteger(spec.maxTriggerDepth) ||
    spec.maxTriggerDepth < 1 ||
    spec.maxTriggerDepth > MECHANIC_AFFIX_LIMITS.maxTriggerDepth
  ) {
    push(
      'maxTriggerDepth',
      'AFFIX_CHAIN_DEPTH_EXCEEDED',
      `maxTriggerDepth must be an integer in 1..${MECHANIC_AFFIX_LIMITS.maxTriggerDepth}`
    );
  }

  if (spec.oncePerTurn !== true && !(Number(spec.internalCooldown) > 0)) {
    push(
      'oncePerTurn',
      'UNBOUNDED_AFFIX_TRIGGER',
      'MechanicAffix must enforce oncePerTurn=true or internalCooldown > 0'
    );
  }

  if (!isNonEmptyString(spec.exclusiveGroup)) {
    push('exclusiveGroup', 'MISSING_EXCLUSIVE_GROUP', 'exclusiveGroup is required');
  }

  const budgetCost = Number(spec.budgetCost ?? 1);
  if (!Number.isFinite(budgetCost) || budgetCost < 0) {
    push('budgetCost', 'INVALID_BUDGET_COST', 'budgetCost must be a non-negative finite number');
  }

  const mods = isPlainObject(spec.statModifiers) ? spec.statModifiers : {};
  const syntheticRewardDef = {
    category: 'rare_affix',
    affixSpec: {
      affixId: spec.affixId || 'afx_temp',
      triggerEvent: spec.triggerEvent || 'on_event',
      conditionId: spec.conditionId || 'cond_default',
      effectId: spec.effectId || 'eff_afx_shallow_stride',
      oncePerTurn: Boolean(spec.oncePerTurn),
      internalCooldown: Number(spec.internalCooldown ?? 0),
      exclusiveGroup: spec.exclusiveGroup || '',
      budgetCost: Number.isFinite(budgetCost) ? budgetCost : 1,
      maxTriggerDepth: spec.maxTriggerDepth,
      selfTriggerAllowed: spec.selfTriggerAllowed === true,
    },
    powerBudget: mods,
  };
  const pbCheck = validateRewardPowerBudget(syntheticRewardDef);
  for (const err of pbCheck.errors) {
    if (!errors.some((e) => e.code === err.code)) {
      errors.push(err);
    }
  }

  const hygiene = validateTextHygiene(spec, 'mechanicAffix');
  if (!hygiene.ok) {
    errors.push(...hygiene.errors);
  }

  return Object.freeze({
    ok: errors.length === 0,
    valid: errors.length === 0,
    errors: Object.freeze(errors),
  });
}

export function inferAffixRole(spec) {
  if (spec?.role === 'core' || spec?.role === 'support') {
    return spec.role;
  }
  return Number(spec?.budgetCost ?? 1) >= 3 ? 'core' : 'support';
}

/**
 * Clamps combined item + affix stat bonuses strictly within V19_ANTI_INFLATION_CAPS
 * and REWARD_POWER_BUDGET_CAPS so rare affixes NEVER create an unbounded tier above +3/+5.
 */
export function computeBoundedAffixStatBudget(affixSpecs = [], basePowerBudget = {}) {
  const base = isPlainObject(basePowerBudget) ? basePowerBudget : {};
  let enhancementPlus = Number(base.enhancementPlus ?? 0) || 0;
  let rawAttack = Number(base.attackBonus ?? 0) || 0;
  let rawDamage = Number(base.damageBonus ?? 0) || 0;
  let rawAc = Number(base.acBonus ?? 0) || 0;
  let rawSpellDc = Number(base.spellDcBonus ?? 0) || 0;
  let rawCritPct = Number(base.critChanceBonusPct ?? 0) || 0;
  let rawPoise = Number(base.poiseBreakTotal ?? 0) || 0;
  let rawSustainedDpsPct = Number(base.sustainedDpsUpliftPct ?? 0) || 0;

  for (const spec of affixSpecs) {
    if (!isPlainObject(spec) || !isPlainObject(spec.statModifiers)) continue;
    const m = spec.statModifiers;
    enhancementPlus = Math.max(enhancementPlus, Number(m.enhancementPlus ?? 0) || 0);
    rawAttack += clampNonNegative(m.attackBonus, V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus);
    rawDamage += clampNonNegative(m.damageBonus, V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus);
    rawAc += clampNonNegative(m.acBonus, V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus);
    rawSpellDc += clampNonNegative(m.spellDcBonus, V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus);
    rawCritPct += clampNonNegative(m.critChanceBonusPct, V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct);
    rawPoise += clampNonNegative(m.poiseBreakTotal, V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal);
    rawSustainedDpsPct += clampNonNegative(
      m.sustainedDpsUpliftPct,
      REWARD_POWER_BUDGET_CAPS.maxSustainedDpsUpliftPct
    );
  }

  return Object.freeze({
    enhancementPlus: clampNonNegative(enhancementPlus, V19_ANTI_INFLATION_CAPS.maxEnhancementPlus),
    combinedAttackBonus: clampNonNegative(rawAttack, V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus),
    combinedDamageBonus: clampNonNegative(rawDamage, V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus),
    acBonus: clampNonNegative(rawAc, V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus),
    spellDcBonus: clampNonNegative(rawSpellDc, V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus),
    critChanceBonusPct: clampNonNegative(rawCritPct, V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct),
    poiseBreakTotal: clampNonNegative(rawPoise, V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal),
    sustainedDpsUpliftPct: clampNonNegative(
      rawSustainedDpsPct,
      REWARD_POWER_BUDGET_CAPS.maxSustainedDpsUpliftPct
    ),
  });
}

export class MechanicAffixRegistry {
  constructor(options = {}) {
    this._byId = new Map();
    this._approvedEffects = new Set([
      ...APPROVED_MECHANIC_EFFECT_IDS,
      ...(Array.isArray(options.extraApprovedEffectIds) ? options.extraApprovedEffectIds : []),
    ]);

    for (const builtin of BUILTIN_MECHANIC_AFFIXES) {
      this.register(builtin);
    }

    const catalog = options.rewardCatalog || createDefaultRewardCatalog();
    for (const entry of catalog.getByCategory('rare_affix')) {
      if (entry.affixSpec && !this._byId.has(entry.affixSpec.affixId)) {
        this.register({
          ...entry.affixSpec,
          role: inferAffixRole(entry.affixSpec),
          statModifiers: entry.powerBudget || {},
        });
      }
    }

    if (Array.isArray(options.extraAffixes)) {
      for (const extra of options.extraAffixes) {
        this.register(extra);
      }
    }
  }

  approveEffectId(effectId) {
    if (!isNonEmptyString(effectId)) {
      throw new TypeError('effectId must be a non-empty string');
    }
    this._approvedEffects.add(effectId.trim());
    return this;
  }

  register(rawSpec) {
    const check = validateMechanicAffixSpec(rawSpec, {
      approvedEffectSet: this._approvedEffects,
      enforceApprovedEffects: true,
    });
    if (!check.ok) {
      const detail = check.errors.map((e) => `${e.path}[${e.code}]: ${e.message}`).join('; ');
      throw new RangeError(`Invalid MechanicAffix "${rawSpec?.affixId ?? 'unknown'}": ${detail}`);
    }
    const normalized = deepFreeze({
      affixId: rawSpec.affixId.trim(),
      role: inferAffixRole(rawSpec),
      triggerEvent: rawSpec.triggerEvent.trim(),
      conditionId: rawSpec.conditionId.trim(),
      effectId: rawSpec.effectId.trim(),
      oncePerTurn: Boolean(rawSpec.oncePerTurn),
      internalCooldown: Math.max(0, Number(rawSpec.internalCooldown ?? 0)),
      exclusiveGroup: rawSpec.exclusiveGroup.trim(),
      budgetCost: Math.max(0, Number(rawSpec.budgetCost ?? 1)),
      maxTriggerDepth: rawSpec.maxTriggerDepth,
      selfTriggerAllowed: false,
      statModifiers: isPlainObject(rawSpec.statModifiers) ? { ...rawSpec.statModifiers } : {},
    });
    this._byId.set(normalized.affixId, normalized);
    return normalized;
  }

  has(affixId) {
    return isNonEmptyString(affixId) && this._byId.has(affixId.trim());
  }

  get(affixId) {
    if (!isNonEmptyString(affixId)) return null;
    return this._byId.get(affixId.trim()) ?? null;
  }

  listAll() {
    return Object.freeze(Array.from(this._byId.values()));
  }

  /**
   * Validates an item's attached mechanicAffixIds against:
   * - <= 1 core mechanic affix
   * - <= 2 support affixes
   * - 0 duplicate affixIds or conflicting exclusiveGroup on the same item
   * - V19_ANTI_INFLATION_CAPS bounded total stat budget
   */
  validateItemAffixLoadout(affixIds = [], basePowerBudget = {}) {
    const errors = [];
    const push = (code, message) => errors.push(Object.freeze({ code, message }));

    if (!Array.isArray(affixIds)) {
      push('INVALID_AFFIX_LIST', 'mechanicAffixIds must be an array');
      return Object.freeze({ ok: false, errors: Object.freeze(errors), coreCount: 0, supportCount: 0 });
    }

    let coreCount = 0;
    let supportCount = 0;
    const seenIds = new Set();
    const seenGroups = new Map();
    const resolvedSpecs = [];

    for (const rawId of affixIds) {
      const id = isNonEmptyString(rawId) ? rawId.trim() : '';
      const spec = this.get(id);
      if (!spec) {
        push('UNKNOWN_MECHANIC_AFFIX', `Unregistered mechanic affix "${String(rawId)}"`);
        continue;
      }
      if (seenIds.has(spec.affixId)) {
        push('DUPLICATE_MECHANIC_AFFIX', `Duplicate mechanic affix "${spec.affixId}" on item`);
        continue;
      }
      seenIds.add(spec.affixId);

      if (seenGroups.has(spec.exclusiveGroup)) {
        push(
          'EXCLUSIVE_GROUP_CONFLICT',
          `Affixes "${seenGroups.get(spec.exclusiveGroup)}" and "${spec.affixId}" share exclusiveGroup "${spec.exclusiveGroup}"`
        );
      } else {
        seenGroups.set(spec.exclusiveGroup, spec.affixId);
      }

      if (spec.role === 'core') coreCount += 1;
      else supportCount += 1;
      resolvedSpecs.push(spec);
    }

    if (coreCount > MECHANIC_AFFIX_LIMITS.maxCoreAffixesPerItem) {
      push(
        'TOO_MANY_CORE_AFFIXES',
        `Item has ${coreCount} core mechanic affixes; maximum allowed is ${MECHANIC_AFFIX_LIMITS.maxCoreAffixesPerItem}`
      );
    }
    if (supportCount > MECHANIC_AFFIX_LIMITS.maxSupportAffixesPerItem) {
      push(
        'TOO_MANY_SUPPORT_AFFIXES',
        `Item has ${supportCount} support affixes; maximum allowed is ${MECHANIC_AFFIX_LIMITS.maxSupportAffixesPerItem}`
      );
    }

    const boundedBudget = computeBoundedAffixStatBudget(resolvedSpecs, basePowerBudget);

    return Object.freeze({
      ok: errors.length === 0,
      coreCount,
      supportCount,
      resolvedSpecs: Object.freeze(resolvedSpecs),
      boundedBudget,
      errors: Object.freeze(errors),
    });
  }

  /**
   * Attaches a validated MechanicAffix onto a PortableItem copy without mutating the input item.
   */
  attachAffixToPortableItem(portableItem, affixId, basePowerBudget = {}) {
    if (!isPlainObject(portableItem)) {
      return Object.freeze({ ok: false, code: 'INVALID_ITEM', message: 'portableItem must be an object' });
    }
    const existing = Array.isArray(portableItem.mechanicAffixIds)
      ? [...portableItem.mechanicAffixIds]
      : [];
    const nextIds = [...existing, String(affixId || '').trim()];
    const check = this.validateItemAffixLoadout(nextIds, basePowerBudget);
    if (!check.ok) {
      return Object.freeze({
        ok: false,
        code: check.errors[0].code,
        message: check.errors[0].message,
        errors: check.errors,
      });
    }

    const updatedItem = {
      ...portableItem,
      mechanicAffixIds: nextIds,
      metadata: {
        ...(isPlainObject(portableItem.metadata) ? portableItem.metadata : {}),
        boundedAffixBudget: { ...check.boundedBudget },
      },
    };
    return Object.freeze({
      ok: true,
      item: updatedItem,
      boundedBudget: check.boundedBudget,
      coreCount: check.coreCount,
      supportCount: check.supportCount,
    });
  }

  /**
   * Resolves active mechanic affixes across all equipped items on a character,
   * deduplicating shared `exclusiveGroup` entries (at most 1 active per group)
   * and clamping total stat contributions to V19_ANTI_INFLATION_CAPS.
   */
  resolveEquippedLoadout(equippedItems = []) {
    const activeByGroup = new Map();
    const suppressedAffixIds = [];

    for (const item of equippedItems) {
      if (!isPlainObject(item) || !Array.isArray(item.mechanicAffixIds)) continue;
      for (const rawId of item.mechanicAffixIds) {
        const spec = this.get(rawId);
        if (!spec) continue;
        const current = activeByGroup.get(spec.exclusiveGroup);
        if (!current) {
          activeByGroup.set(spec.exclusiveGroup, spec);
        } else if (spec.budgetCost > current.budgetCost) {
          suppressedAffixIds.push(current.affixId);
          activeByGroup.set(spec.exclusiveGroup, spec);
        } else {
          suppressedAffixIds.push(spec.affixId);
        }
      }
    }

    const activeSpecs = Array.from(activeByGroup.values());
    const boundedBudget = computeBoundedAffixStatBudget(activeSpecs);

    return Object.freeze({
      activeSpecs: Object.freeze(activeSpecs),
      activeAffixIds: Object.freeze(activeSpecs.map((s) => s.affixId)),
      suppressedAffixIds: Object.freeze(suppressedAffixIds),
      boundedBudget,
    });
  }
}

/**
 * Runtime trigger guard preventing infinite affix recursion, enforcing maxTriggerDepth <= 2,
 * oncePerTurn locks, and internalCooldown turn tracking.
 */
export class MechanicAffixTriggerGuard {
  constructor(registry = new MechanicAffixRegistry()) {
    this._registry = registry;
    this._currentTurn = 1;
    /** @type {Map<string, number>} key = `${actorId}::${affixId}` -> lastTriggeredTurn */
    this._lastTriggeredTurn = new Map();
    /** @type {Set<string>} key = `${actorId}::${affixId}::${turn}` */
    this._firedThisTurn = new Set();
  }

  advanceTurn(nextTurnNumber = null) {
    this._currentTurn =
      Number.isInteger(nextTurnNumber) && nextTurnNumber > this._currentTurn
        ? nextTurnNumber
        : this._currentTurn + 1;
    this._firedThisTurn.clear();
    return this._currentTurn;
  }

  /**
   * Evaluates and executes a mechanic affix trigger within a bounded causal chain.
   *
   * @param {object} params
   * @param {string} params.actorId
   * @param {string} params.affixId
   * @param {string} params.eventType
   * @param {number} [params.currentDepth=1]
   * @param {ReadonlyArray<string>} [params.causalAffixChain=[]]
   * @param {ReadonlyArray<string>} [params.causalExclusiveGroups=[]]
   */
  tryTrigger(params = {}) {
    const actorId = isNonEmptyString(params.actorId) ? params.actorId.trim() : 'actor_default';
    const spec = this._registry.get(params.affixId);
    if (!spec) {
      return Object.freeze({ allowed: false, reasonCode: 'UNKNOWN_AFFIX' });
    }
    if (params.eventType && params.eventType !== spec.triggerEvent) {
      return Object.freeze({ allowed: false, reasonCode: 'EVENT_MISMATCH' });
    }

    const depth = Number.isInteger(params.currentDepth) ? params.currentDepth : 1;
    const maxAllowedDepth = Math.min(spec.maxTriggerDepth, MECHANIC_AFFIX_LIMITS.maxTriggerDepth);
    if (depth < 1 || depth > maxAllowedDepth) {
      return Object.freeze({
        allowed: false,
        reasonCode: 'MAX_TRIGGER_DEPTH_EXCEEDED',
        depth,
        maxAllowedDepth,
      });
    }

    const chain = Array.isArray(params.causalAffixChain) ? params.causalAffixChain : [];
    const groupChain = Array.isArray(params.causalExclusiveGroups) ? params.causalExclusiveGroups : [];
    if (chain.includes(spec.affixId)) {
      return Object.freeze({ allowed: false, reasonCode: 'SELF_TRIGGER_RECURSION_BLOCKED' });
    }
    if (groupChain.includes(spec.exclusiveGroup)) {
      return Object.freeze({ allowed: false, reasonCode: 'EXCLUSIVE_GROUP_CHAIN_BLOCKED' });
    }

    const turnKey = `${actorId}::${spec.affixId}::${this._currentTurn}`;
    if (spec.oncePerTurn && this._firedThisTurn.has(turnKey)) {
      return Object.freeze({ allowed: false, reasonCode: 'ONCE_PER_TURN_EXHAUSTED' });
    }

    const cdKey = `${actorId}::${spec.affixId}`;
    if (spec.internalCooldown > 0 && this._lastTriggeredTurn.has(cdKey)) {
      const lastTurn = this._lastTriggeredTurn.get(cdKey);
      if (this._currentTurn - lastTurn < spec.internalCooldown) {
        return Object.freeze({
          allowed: false,
          reasonCode: 'INTERNAL_COOLDOWN_ACTIVE',
          turnsRemaining: spec.internalCooldown - (this._currentTurn - lastTurn),
        });
      }
    }

    this._firedThisTurn.add(turnKey);
    this._lastTriggeredTurn.set(cdKey, this._currentTurn);

    return Object.freeze({
      allowed: true,
      affixId: spec.affixId,
      effectId: spec.effectId,
      depth,
      turn: this._currentTurn,
      nextContext: Object.freeze({
        currentDepth: depth + 1,
        causalAffixChain: Object.freeze([...chain, spec.affixId]),
        causalExclusiveGroups: Object.freeze([...groupChain, spec.exclusiveGroup]),
      }),
    });
  }
}

export default MechanicAffixRegistry;
