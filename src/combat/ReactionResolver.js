/**
 * @file src/combat/ReactionResolver.js
 * V20 Wave 6 (W6-B3 / Combat P0-3): Event-Driven Reaction Window & Single-Deduction Adjudicator.
 *
 * Replaces legacy pre-turn blind 16m reaction guessing (`main.js:14086-14151`) and unifies
 * rule-layer vs. presentation-layer reaction handling into a single deterministic contract:
 *   1. Unified reaction normalization (`actionCost === 'reaction'` and `cost === 'reaction'`).
 *   2. Exact event-driven triggers:
 *      - Shield (`shield` / `shield_reaction`) on `attack_hit_pending` (only when reversible or Magic Missile, never on Nat 20 crit or futile hits).
 *      - Counterspell (`counterspell`) on `spell_cast_declared` (interrupts spellcast via slot/check, never adds +5 AC).
 *      - Hellish Rebuke / Retaliation (`hellish_rebuke`, `spell_silver_mirror_aegis`) on `damage_taken`.
 *      - Opportunity Attack (`opportunity_attack`) on `leave_threat_reach` (without Disengage or forced movement).
 *      - Feather Fall (`feather_fall`) on `fall_imminent`.
 *      - Absorb Elements (`absorb_elements`) on `elemental_damage_pending`.
 *      - Uncanny Dodge (`uncanny_dodge` / `uncanny_dodge_passive`) on `attack_damage_halve`.
 *   3. Standard `ReactionWindow` schema with independent per-actor, per-reaction `'never' | 'ask' | 'auto'` policy.
 *   4. Strict single-deduction idempotency bound to `(encounterId, triggerEventId, actorId)`, `resumeToken`,
 *      and per-round unit `reactionAvailable` lifecycle.
 */

import { t, resolveTerm } from '../i18n/index.js';

export const REACTION_TRIGGER_TYPES = Object.freeze({
  ATTACK_HIT_PENDING: 'attack_hit_pending',
  SPELL_CAST_DECLARED: 'spell_cast_declared',
  DAMAGE_TAKEN: 'damage_taken',
  LEAVE_THREAT_REACH: 'leave_threat_reach',
  FALL_IMMINENT: 'fall_imminent',
  ELEMENTAL_DAMAGE_PENDING: 'elemental_damage_pending',
  ATTACK_DAMAGE_HALVE: 'attack_damage_halve',
});

export const VALID_TRIGGER_TYPE_SET = new Set(Object.values(REACTION_TRIGGER_TYPES));

export const REACTION_POLICIES = Object.freeze({
  NEVER: 'never',
  ASK: 'ask',
  AUTO: 'auto',
});

export const VALID_REACTION_POLICY_SET = new Set(Object.values(REACTION_POLICIES));

export const ELEMENTAL_ABSORB_DAMAGE_TYPES = Object.freeze([
  'Acid',
  'Cold',
  'Fire',
  'Lightning',
  'Thunder',
]);

const ELEMENTAL_ABSORB_LOOKUP = new Map(
  ELEMENTAL_ABSORB_DAMAGE_TYPES.map((dt) => [dt.toLowerCase(), dt])
);

export const REACTION_BLOCKING_CONDITIONS = Object.freeze([
  'incapacitated',
  'unconscious',
  'paralyzed',
  'petrified',
  'stunned',
  'stagger_break',
  'shocked_no_reaction',
  'hypnotized_incapacitated',
  'asleep',
  'dead',
]);

const REACTION_BLOCKING_SET = new Set(REACTION_BLOCKING_CONDITIONS);

/**
 * Canonical fallback definitions for core D&D 5e / V20 reactions so any combatant referencing
 * reaction IDs in `knownActions` resolves cleanly even when only a partial catalog is passed.
 */
const RAW_BUILTIN_REACTIONS = Object.freeze({
  shield: Object.freeze({
    id: 'shield',
    name: '护盾术',
    enName: 'Shield',
    category: 'spell',
    school: '防护',
    level: 1,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 0,
    acBonus: 5,
    blocksMagicMissile: true,
    targetType: 'self',
    reactionKind: 'shield',
    triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING]),
    description: '反应：被攻击即将命中或成为魔法飞弹目标时张开力场护壁，获得 +5 AC 直至下回合开始，并完全抵消魔法飞弹。',
  }),
  shield_reaction: Object.freeze({
    id: 'shield_reaction',
    name: '护盾术',
    enName: 'Shield',
    category: 'spell',
    school: '防护',
    level: 1,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 0,
    acBonus: 5,
    blocksMagicMissile: true,
    targetType: 'self',
    reactionKind: 'shield',
    triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING]),
    description: '反应：被攻击即将命中或成为魔法飞弹目标时张开力场护壁，获得 +5 AC 直至下回合开始，并完全抵消魔法飞弹。',
  }),
  counterspell: Object.freeze({
    id: 'counterspell',
    name: '法术反制',
    enName: 'Counterspell',
    category: 'spell',
    school: '防护',
    level: 3,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 18.0,
    targetType: 'enemy',
    attackType: 'reaction_counter',
    reactionKind: 'counterspell',
    triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.SPELL_CAST_DECLARED]),
    tacticalMechanics: Object.freeze({ interruptsEnemySpellcast: true, autoCounterMaxLevel: 3 }),
    description: '反应：当 18.0m 内可见敌方宣告施法时斩断魔网回路，自动反制不高于所耗环阶的法术，对更高环法术进行施法属性检定（DC = 10 + 法术环阶）。',
  }),
  hellish_rebuke: Object.freeze({
    id: 'hellish_rebuke',
    name: '炼狱叱喝',
    enName: 'Hellish Rebuke',
    category: 'spell',
    school: '塑能',
    level: 1,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 18.0,
    attackType: 'save',
    saveAbility: 'DEX',
    halfOnSave: true,
    saveHalf: true,
    damageDice: '2d10',
    damageFormula: '2d10',
    upcastable: true,
    upcastDiePerLevel: '1d10',
    damageType: 'Fire',
    targetType: 'attacker',
    reactionKind: 'hellish_rebuke',
    triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.DAMAGE_TAKEN]),
    description: '反应：受到 18.0m 内可见敌人伤害后指向攻击者迸发狱火，造成 2d10 火焰伤害（敏捷豁免减半，升环每环 +1d10）。',
  }),
  opportunity_attack: Object.freeze({
    id: 'opportunity_attack',
    name: '借机攻击',
    enName: 'Opportunity Attack',
    category: 'martial_reaction',
    school: '武技',
    level: 0,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 1.8,
    consumesSpellSlot: false,
    targetType: 'enemy',
    attackType: 'melee_weapon',
    reactionKind: 'opportunity_attack',
    triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.LEAVE_THREAT_REACH]),
    description: '反应：当可见敌方未执行撤离动作而主动离开你的近战威胁范围时，对其发动一次近战武器攻击。',
  }),
  feather_fall: Object.freeze({
    id: 'feather_fall',
    name: '羽落术',
    enName: 'Feather Fall',
    category: 'spell',
    school: '变化',
    level: 1,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 18.0,
    aoeRadius: 9.0,
    targetType: 'ally',
    attackType: 'buff',
    applyCondition: 'feather_fall_immune',
    reactionKind: 'feather_fall',
    triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.FALL_IMMINENT]),
    tacticalMechanics: Object.freeze({ negatesCliffFallDamage: true, preventsFallProne: true, durationTurns: 10 }),
    description: '反应：在自身或 18.0m 内同伴即将从高处坠落时托起风垫，完全免除坠落伤害并防止落地倒地。',
  }),
  absorb_elements: Object.freeze({
    id: 'absorb_elements',
    name: '吸收元素',
    enName: 'Absorb Elements',
    category: 'spell',
    school: '防护',
    level: 1,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 0,
    targetType: 'self',
    attackType: 'buff',
    upcastable: true,
    upcastDiePerLevel: '1d6',
    reactionKind: 'absorb_elements',
    triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.ELEMENTAL_DAMAGE_PENDING]),
    description: '反应：即将承受强酸、冷冻、火焰、闪电或雷鸣伤害时获得该元素抗性使本次伤害减半，并令下回合首次近战命中额外附带 1d6 同元素伤害（升环每环 +1d6）。',
  }),
  uncanny_dodge: Object.freeze({
    id: 'uncanny_dodge',
    name: '直觉闪避',
    enName: 'Uncanny Dodge',
    category: 'class_action',
    school: '游荡者特性',
    level: 0,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 0,
    consumesSpellSlot: false,
    targetType: 'self',
    reactionKind: 'uncanny_dodge',
    triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.ATTACK_DAMAGE_HALVE]),
    description: '反应：当你能看见的攻击者以攻击命中你时，卸去劲力使本次攻击伤害减半。',
  }),
  uncanny_dodge_passive: Object.freeze({
    id: 'uncanny_dodge_passive',
    name: '直觉闪避',
    enName: 'Uncanny Dodge',
    category: 'class_action',
    school: '游荡者特性',
    level: 0,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 0,
    consumesSpellSlot: false,
    targetType: 'self',
    reactionKind: 'uncanny_dodge',
    triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.ATTACK_DAMAGE_HALVE]),
    description: '反应：当你能看见的攻击者以攻击命中你时，卸去劲力使本次攻击伤害减半。',
  }),
  spell_silver_mirror_aegis: Object.freeze({
    id: 'spell_silver_mirror_aegis',
    name: '水银镜盾',
    enName: 'Silver-Mirror Gaze & Ray Reflector',
    category: 'spell',
    school: '防护',
    level: 2,
    cost: 'reaction',
    actionCost: 'reaction',
    range: 6.0,
    aoeRadius: 3.0,
    acBonus: 4,
    damageDice: '2d8',
    damageFormula: '2d8',
    damageType: 'Radiant',
    upcastable: true,
    upcastDiePerLevel: '1d8',
    targetType: 'self',
    reactionKind: 'retaliation_shield',
    triggerTypes: Object.freeze([
      REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
      REACTION_TRIGGER_TYPES.DAMAGE_TAKEN,
    ]),
    tacticalMechanics: Object.freeze({
      acBonusReaction: 4,
      grantsPetrificationImmunity: true,
      reflectsGazeAndRayAttacks: true,
      reflectedDamageDice: '2d8',
    }),
    description: '反应：在凝视射线、飞弹或攻击袭来时凝结水银镜盾，赋予 +4 AC 与石化凝视免疫，并对射线施术者折射 2d8 光耀反伤。',
  }),
});

/**
 * Checks whether an action/spell/feature definition is a reaction under either `actionCost` or `cost`.
 * Fixes the dual-schema bug where `main.js` only inspected `def.cost === 'reaction'` and missed
 * `shield_reaction`, `hellish_rebuke`, `cutting_words`, `warding_flare`, and `iron_wok_parry_riposte`.
 *
 * @param {object | null | undefined} def
 * @returns {boolean}
 */
export function isReactionDefinition(def) {
  if (!def || typeof def !== 'object') return false;
  const cost = String(def.cost || '').trim().toLowerCase();
  const actionCost = String(def.actionCost || '').trim().toLowerCase();
  return cost === 'reaction' || actionCost === 'reaction';
}

/**
 * Infers canonical `reactionKind` and `triggerTypes` from a reaction definition.
 *
 * @param {object} def
 * @returns {{ reactionKind: string, triggerTypes: readonly string[] }}
 */
export function inferReactionKindAndTriggers(def) {
  const id = String(def?.id || '').trim();
  const lowerId = id.toLowerCase();

  if (Array.isArray(def?.triggerTypes) && def.triggerTypes.length > 0) {
    const valid = def.triggerTypes.filter((tr) => VALID_TRIGGER_TYPE_SET.has(tr));
    if (valid.length > 0) {
      return {
        reactionKind: String(def.reactionKind || inferKindById(lowerId, def)),
        triggerTypes: Object.freeze([...new Set(valid)]),
      };
    }
  }

  if (typeof def?.triggerType === 'string' && VALID_TRIGGER_TYPE_SET.has(def.triggerType)) {
    return {
      reactionKind: String(def.reactionKind || inferKindById(lowerId, def)),
      triggerTypes: Object.freeze([def.triggerType]),
    };
  }

  const kind = inferKindById(lowerId, def);
  switch (kind) {
    case 'shield':
      return {
        reactionKind: 'shield',
        triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING]),
      };
    case 'counterspell':
      return {
        reactionKind: 'counterspell',
        triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.SPELL_CAST_DECLARED]),
      };
    case 'hellish_rebuke':
    case 'retaliation':
      return {
        reactionKind: kind,
        triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.DAMAGE_TAKEN]),
      };
    case 'retaliation_shield':
      return {
        reactionKind: 'retaliation_shield',
        triggerTypes: Object.freeze([
          REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
          REACTION_TRIGGER_TYPES.DAMAGE_TAKEN,
        ]),
      };
    case 'opportunity_attack':
      return {
        reactionKind: 'opportunity_attack',
        triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.LEAVE_THREAT_REACH]),
      };
    case 'feather_fall':
      return {
        reactionKind: 'feather_fall',
        triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.FALL_IMMINENT]),
      };
    case 'absorb_elements':
      return {
        reactionKind: 'absorb_elements',
        triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.ELEMENTAL_DAMAGE_PENDING]),
      };
    case 'uncanny_dodge':
      return {
        reactionKind: 'uncanny_dodge',
        triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.ATTACK_DAMAGE_HALVE]),
      };
    case 'damage_mitigation':
      return {
        reactionKind: 'damage_mitigation',
        triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.DAMAGE_TAKEN]),
      };
    default:
      return {
        reactionKind: kind,
        triggerTypes: Object.freeze([REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING]),
      };
  }
}

function inferKindById(lowerId, def) {
  if (def?.reactionKind) return String(def.reactionKind);
  if (lowerId === 'shield' || lowerId === 'shield_reaction') return 'shield';
  if (lowerId === 'counterspell' || def?.attackType === 'reaction_counter' || def?.tacticalMechanics?.interruptsEnemySpellcast) {
    return 'counterspell';
  }
  if (lowerId === 'hellish_rebuke') return 'hellish_rebuke';
  if (lowerId === 'spell_silver_mirror_aegis') return 'retaliation_shield';
  if (lowerId === 'opportunity_attack') return 'opportunity_attack';
  if (lowerId === 'feather_fall' || def?.tacticalMechanics?.negatesCliffFallDamage) return 'feather_fall';
  if (lowerId === 'absorb_elements') return 'absorb_elements';
  if (lowerId === 'uncanny_dodge' || lowerId === 'uncanny_dodge_passive') return 'uncanny_dodge';
  if (def?.attackType === 'reaction_mitigation' || lowerId === 'stones_endurance') return 'damage_mitigation';
  if (def?.targetType === 'attacker') return 'retaliation';
  return 'defensive_reaction';
}

function inferDefaultRangeMeters(id, kind) {
  if (kind === 'counterspell' || kind === 'hellish_rebuke' || kind === 'feather_fall') return 18.0;
  if (kind === 'opportunity_attack') return 1.8;
  if (id === 'spell_silver_mirror_aegis') return 6.0;
  return 0;
}

/**
 * Normalizes a reaction definition so both `cost === 'reaction'` and `actionCost === 'reaction'`
 * are guaranteed present alongside canonical trigger and resource metadata.
 *
 * Returns `null` if `def` is not a reaction definition.
 *
 * @param {object | null | undefined} def
 * @returns {object | null}
 */
export function normalizeReactionEntry(def) {
  if (!isReactionDefinition(def)) return null;

  const id = String(def.id || '').trim();
  if (!id) return null;

  const level = Math.max(0, Number(def.level ?? def.spellLevel ?? 0) || 0);
  const { reactionKind, triggerTypes } = inferReactionKindAndTriggers(def);
  const rawRange = Number(def.range ?? def.rangeMeters);
  const rangeMeters = Number.isFinite(rawRange) ? rawRange : inferDefaultRangeMeters(id, reactionKind);
  const acBonus = Number(def.acBonus ?? def.tacticalMechanics?.acBonusReaction ?? 0) || 0;
  const requiresSpellSlot =
    def.consumesSpellSlot !== undefined
      ? Boolean(def.consumesSpellSlot)
      : level > 0 && String(def.category || 'spell') === 'spell';

  const rawName = String(def.name || def.nameZh || id);
  const localizedName = resolveTerm(rawName) || t(`spell.${id}.name`, {}, '') || rawName;

  return Object.freeze({
    ...def,
    id,
    name: localizedName,
    enName: String(def.enName || def.nameEn || id),
    level,
    cost: 'reaction',
    actionCost: 'reaction',
    range: rangeMeters,
    rangeMeters,
    acBonus,
    blocksMagicMissile: Boolean(
      def.blocksMagicMissile ?? (reactionKind === 'shield')
    ),
    damageDice: def.damageDice ?? def.damageFormula ?? null,
    damageFormula: def.damageFormula ?? def.damageDice ?? null,
    requiresSpellSlot,
    minSlotLevel: requiresSpellSlot ? Math.max(1, level) : 0,
    reactionKind,
    triggerTypes,
  });
}

export const BUILTIN_REACTION_CATALOG = Object.freeze(
  Object.fromEntries(
    Object.entries(RAW_BUILTIN_REACTIONS).map(([key, val]) => [key, normalizeReactionEntry(val)])
  )
);

/**
 * Extracts and normalizes all reaction definitions from an arbitrary spell/action catalog,
 * merged over `BUILTIN_REACTION_CATALOG`.
 *
 * @param {Record<string, object> | Iterable<object> | null | undefined} catalog
 * @returns {Record<string, object>}
 */
export function normalizeReactionCatalog(catalog = null) {
  const merged = { ...BUILTIN_REACTION_CATALOG };
  if (!catalog) return Object.freeze(merged);

  const entries = Array.isArray(catalog)
    ? catalog
    : catalog instanceof Map
      ? Array.from(catalog.values())
      : typeof catalog === 'object'
        ? Object.values(catalog)
        : [];

  for (const raw of entries) {
    if (!raw || typeof raw !== 'object') continue;
    const isBuiltinPassiveReaction =
      (raw.id === 'uncanny_dodge' || raw.id === 'uncanny_dodge_passive') &&
      !isReactionDefinition(raw);
    const candidate = isBuiltinPassiveReaction ? { ...raw, actionCost: 'reaction', cost: 'reaction' } : raw;
    const norm = normalizeReactionEntry(candidate);
    if (norm) {
      merged[norm.id] = norm;
    }
  }

  return Object.freeze(merged);
}

/**
 * Collects all normalized reaction definitions currently known or available to `actor`.
 *
 * @param {object} actor
 * @param {Record<string, object>} [normalizedCatalog]
 * @param {{ includeDefaultOpportunityAttack?: boolean }} [options]
 * @returns {object[]}
 */
export function getActorKnownReactions(actor, normalizedCatalog = BUILTIN_REACTION_CATALOG, options = {}) {
  if (!actor || typeof actor !== 'object') return [];
  const catalog =
    normalizedCatalog && normalizedCatalog.opportunity_attack?.actionCost === 'reaction'
      ? normalizedCatalog
      : normalizeReactionCatalog(normalizedCatalog);

  const includeDefaultOA = options.includeDefaultOpportunityAttack !== false;
  const collectedIds = [];
  const seen = new Set();

  const pushId = (rawId) => {
    const id = String(rawId || '').trim();
    if (!id || seen.has(id)) return;
    seen.add(id);
    collectedIds.push(id);
  };

  for (const list of [actor.knownActions, actor.reactions, actor.passives, actor.features]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item === 'string') {
        pushId(item);
      } else if (item && typeof item === 'object' && item.id) {
        pushId(item.id);
      }
    }
  }

  if (includeDefaultOA && actor.canOpportunityAttack !== false) {
    pushId('opportunity_attack');
  }

  const results = [];
  for (const id of collectedIds) {
    if (catalog[id]) {
      results.push(catalog[id]);
      continue;
    }
    const inlineObj = findInlineActionDef(actor, id);
    if (inlineObj) {
      const norm = normalizeReactionEntry(inlineObj);
      if (norm) results.push(norm);
    }
  }

  return results;
}

function findInlineActionDef(actor, actionId) {
  for (const list of [actor.knownActions, actor.reactions, actor.actions]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (item && typeof item === 'object' && String(item.id) === actionId) {
        return item;
      }
    }
  }
  return null;
}

/**
 * Validates that a window object conforms strictly to the P0-3 `ReactionWindow` contract.
 *
 * @param {object} win
 * @returns {boolean}
 */
export function isValidReactionWindow(win) {
  if (!win || typeof win !== 'object') return false;
  return (
    typeof win.id === 'string' &&
    win.id.length > 0 &&
    typeof win.encounterId === 'string' &&
    win.encounterId.length > 0 &&
    typeof win.turnId === 'string' &&
    win.turnId.length > 0 &&
    typeof win.triggerEventId === 'string' &&
    win.triggerEventId.length > 0 &&
    typeof win.actorId === 'string' &&
    win.actorId.length > 0 &&
    Array.isArray(win.eligibleActions) &&
    win.eligibleActions.every((a) => typeof a === 'string' && a.length > 0) &&
    VALID_REACTION_POLICY_SET.has(win.policy) &&
    typeof win.resumeToken === 'string' &&
    win.resumeToken.length > 0
  );
}

// ============================================================================
// Internal Combat Math, Condition, Distance & Dice Helpers
// ============================================================================

function actorHasCondition(actor, condId) {
  if (!actor || !Array.isArray(actor.conditions)) return false;
  return actor.conditions.some((c) => (typeof c === 'string' ? c === condId : c?.id === condId));
}

function addActorCondition(actor, condId, turns = 1, sourceId = null, extra = {}) {
  if (!actor || typeof actor !== 'object') return;
  if (!Array.isArray(actor.conditions)) {
    actor.conditions = [];
  }
  actor.conditions = actor.conditions.filter((c) => (typeof c === 'string' ? c !== condId : c?.id !== condId));
  actor.conditions.push({
    id: condId,
    turns,
    sourceId: sourceId ?? actor.id ?? null,
    ...extra,
  });
}

function removeActorCondition(actor, condId) {
  if (!actor || !Array.isArray(actor.conditions)) return;
  actor.conditions = actor.conditions.filter((c) => (typeof c === 'string' ? c !== condId : c?.id !== condId));
}

function computeDistance2D(posA, posB) {
  if (!posA || !posB) return 0;
  const dx = (Number(posA.x) || 0) - (Number(posB.x) || 0);
  const dz = (Number(posA.z) || 0) - (Number(posB.z) || 0);
  return Math.hypot(dx, dz);
}

function computeAbilityMod(score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return 0;
  return Math.floor((n - 10) / 2);
}

function getActorSpellcastingMod(actor) {
  if (Number.isFinite(Number(actor?.spellAttackMod))) {
    const prof = Number(actor?.proficiencyBonus) || 2;
    return Number(actor.spellAttackMod) - prof;
  }
  if (Number.isFinite(Number(actor?.spellcastingMod))) {
    return Number(actor.spellcastingMod);
  }
  const key = String(actor?.spellcastingAbility || 'INT').toUpperCase();
  const abilities = actor?.abilities || actor?.stats || null;
  if (abilities && Number.isFinite(Number(abilities[key]))) {
    return computeAbilityMod(abilities[key]);
  }
  return 3;
}

function getActorSpellSaveDC(actor) {
  if (Number.isFinite(Number(actor?.spellSaveDC))) {
    return Number(actor.spellSaveDC);
  }
  const prof = Number(actor?.proficiencyBonus) || 2;
  return 8 + prof + getActorSpellcastingMod(actor);
}

function getActorAbilitySaveBonus(actor, abilityKey) {
  const key = String(abilityKey || 'DEX').toUpperCase();
  if (actor?.savingThrowBonuses && Number.isFinite(Number(actor.savingThrowBonuses[key]))) {
    return Number(actor.savingThrowBonuses[key]);
  }
  const abilities = actor?.abilities || actor?.stats || null;
  if (abilities && Number.isFinite(Number(abilities[key]))) {
    return computeAbilityMod(abilities[key]);
  }
  return 0;
}

function defaultComputeEffectiveAC(actor) {
  if (!actor) return 10;
  const explicitBase =
    actor.ac !== undefined
      ? Number(actor.ac)
      : actor.armorClass !== undefined
        ? Number(actor.armorClass)
        : Number(actor.baseAC) || 10;
  let ac = explicitBase + (Number(actor.acBonusTemp) || 0);
  if (actorHasCondition(actor, 'shielded_reaction')) ac += 5;
  if (actorHasCondition(actor, 'silver_mirror_reflecting')) ac += 4;
  if (actorHasCondition(actor, 'frostbone_brittle')) ac -= 2;
  if (actorHasCondition(actor, 'sundered_armor')) ac -= 2;
  if (actorHasCondition(actor, 'acid_armor_corroded')) ac -= 2;
  return Math.max(1, Math.round(ac));
}

/**
 * Inspects whether `actor` has at least one spell slot >= `minLevel` without mutating state.
 * Supports standard `spellSlots: { 1: 2, 3: 1 }`, `{ lv1: 2 }`, `{ 1: { current: 2 } }`,
 * and Warlock `isPactMagic` (`pactSlots` + `pactSlotLevel`).
 *
 * @param {object} actor
 * @param {number} minLevel
 * @param {number | null} [preferredSlotLevel]
 * @returns {{ available: boolean, slotLevel: number | null, slotKey: string | number | null, isPactSlot: boolean }}
 */
export function inspectAvailableSpellSlot(actor, minLevel, preferredSlotLevel = null) {
  const required = Math.max(0, Number(minLevel) || 0);
  if (required <= 0) {
    return { available: true, slotLevel: 0, slotKey: null, isPactSlot: false };
  }
  if (!actor || typeof actor !== 'object') {
    return { available: false, slotLevel: null, slotKey: null, isPactSlot: false };
  }

  const startLevel = preferredSlotLevel ? Math.max(required, Number(preferredSlotLevel)) : required;

  if (actor.isPactMagic) {
    if (startLevel === 6 && readSlotCount(actor.spellSlots, 6).count > 0) {
      return { available: true, slotLevel: 6, slotKey: readSlotCount(actor.spellSlots, 6).key, isPactSlot: false };
    }
    const pactSlots = Number(actor.pactSlots) || 0;
    const pactLevel = Number(actor.pactSlotLevel) || 0;
    if (pactSlots > 0 && pactLevel >= startLevel) {
      return { available: true, slotLevel: pactLevel, slotKey: pactLevel, isPactSlot: true };
    }
    return { available: false, slotLevel: null, slotKey: null, isPactSlot: false };
  }

  const slots = actor.spellSlots;
  if (!slots || typeof slots !== 'object') {
    return { available: false, slotLevel: null, slotKey: null, isPactSlot: false };
  }

  for (let lv = startLevel; lv <= 9; lv += 1) {
    const info = readSlotCount(slots, lv);
    if (info.count > 0) {
      return { available: true, slotLevel: lv, slotKey: info.key, isPactSlot: false };
    }
  }

  return { available: false, slotLevel: null, slotKey: null, isPactSlot: false };
}

function readSlotCount(slots, level) {
  if (!slots || typeof slots !== 'object') return { count: 0, key: null };
  const candidateKeys = [level, String(level), `lv${level}`, `level${level}`];
  for (const k of candidateKeys) {
    if (Object.prototype.hasOwnProperty.call(slots, k)) {
      const val = slots[k];
      if (typeof val === 'number') {
        return { count: val, key: k };
      }
      if (val && typeof val === 'object' && typeof val.current === 'number') {
        return { count: val.current, key: k };
      }
    }
  }
  return { count: 0, key: null };
}

function deductSpellSlotOnce(actor, minLevel, preferredSlotLevel = null, combatEngine = null) {
  const required = Math.max(0, Number(minLevel) || 0);
  if (required <= 0) {
    return { ok: true, castLevel: 0 };
  }

  if (combatEngine && typeof combatEngine._consumeSpellSlot === 'function') {
    const res = combatEngine._consumeSpellSlot(actor, required, preferredSlotLevel);
    if (res && res.ok) {
      return { ok: true, castLevel: Number(res.castLevel) || required };
    }
    return {
      ok: false,
      code: res?.code || 'INSUFFICIENT_SPELL_SLOT',
      reason: res?.reason || `没有可用的 ${required} 环或更高环阶法术位。`,
    };
  }

  const check = inspectAvailableSpellSlot(actor, required, preferredSlotLevel);
  if (!check.available || check.slotLevel === null) {
    return {
      ok: false,
      code: 'INSUFFICIENT_SPELL_SLOT',
      reason: `没有可用的 ${required} 环或更高环阶法术位。`,
    };
  }

  if (check.isPactSlot) {
    actor.pactSlots = Math.max(0, (Number(actor.pactSlots) || 0) - 1);
    if (actor.spellSlots && typeof actor.spellSlots === 'object') {
      actor.spellSlots[check.slotLevel] = actor.pactSlots;
    }
    return { ok: true, castLevel: check.slotLevel };
  }

  const slotEntry = actor.spellSlots[check.slotKey];
  if (typeof slotEntry === 'number') {
    actor.spellSlots[check.slotKey] = Math.max(0, slotEntry - 1);
  } else if (slotEntry && typeof slotEntry === 'object' && typeof slotEntry.current === 'number') {
    slotEntry.current = Math.max(0, slotEntry.current - 1);
  }

  return { ok: true, castLevel: check.slotLevel };
}

function parseAndRollDiceFormula(formula, roller = null, rng = Math.random) {
  if (!formula) return { total: 0, rolls: [] };
  if (roller && typeof roller.rollFormula === 'function') {
    const r = roller.rollFormula(String(formula));
    if (r && Number.isFinite(Number(r.total))) {
      return { total: Number(r.total), rolls: Array.isArray(r.rolls) ? r.rolls : [] };
    }
  }
  const str = String(formula).trim();
  if (/^\d+$/.test(str)) {
    return { total: Number(str), rolls: [Number(str)] };
  }
  const match = /^(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?$/i.exec(str);
  if (!match) {
    return { total: Number(str) || 0, rolls: [] };
  }
  const count = Number(match[1]);
  const sides = Number(match[2]);
  const sign = match[3] === '-' ? -1 : 1;
  const flat = match[4] ? sign * Number(match[4]) : 0;
  const rolls = [];
  let sum = flat;
  for (let i = 0; i < count; i += 1) {
    const die = Math.min(sides, Math.max(1, Math.floor(rng() * sides) + 1));
    rolls.push(die);
    sum += die;
  }
  return { total: Math.max(0, sum), rolls };
}

function rollD20WithRoller(modifier = 0, roller = null, rng = Math.random) {
  if (roller && typeof roller.rollD20 === 'function') {
    const r = roller.rollD20({ modifier });
    if (r && Number.isFinite(Number(r.total))) {
      return {
        natural: Number(r.natural) || Number(r.total) - modifier,
        total: Number(r.total),
        isCrit: Boolean(r.isCrit || r.natural === 20),
        isFumble: Boolean(r.isFumble || r.natural === 1),
      };
    }
  }
  const natural = Math.min(20, Math.max(1, Math.floor(rng() * 20) + 1));
  return {
    natural,
    total: natural + modifier,
    isCrit: natural === 20,
    isFumble: natural === 1,
  };
}

// ============================================================================
// ReactionResolver Class
// ============================================================================

export class ReactionResolver {
  /**
   * @param {object} [options]
   * @param {Record<string, object>} [options.catalog]
   * @param {object} [options.combatEngine]
   * @param {object} [options.roller]
   * @param {() => number} [options.rng]
   * @param {(actorId: string) => object | null} [options.getActorById]
   * @param {() => Iterable<object>} [options.getActors]
   * @param {(actor: object) => number} [options.getEffectiveAC]
   * @param {'never' | 'ask' | 'auto'} [options.defaultPartyPolicy='ask']
   * @param {'never' | 'ask' | 'auto'} [options.defaultHostilePolicy='auto']
   * @param {(window: object) => void} [options.onWindowOpened]
   * @param {(receipt: object) => void} [options.onReactionResolved]
   */
  constructor(options = {}) {
    this._catalog = normalizeReactionCatalog(options.catalog || null);
    this._combatEngine = options.combatEngine || null;
    this._roller = options.roller || options.combatEngine?.roller || null;
    this._rng = typeof options.rng === 'function' ? options.rng : Math.random;
    this._getActorByIdFn = typeof options.getActorById === 'function' ? options.getActorById : null;
    this._getActorsFn = typeof options.getActors === 'function' ? options.getActors : null;
    this._getEffectiveACFn =
      typeof options.getEffectiveAC === 'function' ? options.getEffectiveAC : defaultComputeEffectiveAC;

    this._defaultPartyPolicy = VALID_REACTION_POLICY_SET.has(options.defaultPartyPolicy)
      ? options.defaultPartyPolicy
      : REACTION_POLICIES.ASK;
    this._defaultHostilePolicy = VALID_REACTION_POLICY_SET.has(options.defaultHostilePolicy)
      ? options.defaultHostilePolicy
      : REACTION_POLICIES.AUTO;

    this._onWindowOpened = typeof options.onWindowOpened === 'function' ? options.onWindowOpened : null;
    this._onReactionResolved =
      typeof options.onReactionResolved === 'function' ? options.onReactionResolved : null;

    /** @type {Map<string, 'never' | 'ask' | 'auto'>} key: `${actorId}::${actionId}` */
    this._policies = new Map();
    /** @type {Map<string, 'never' | 'ask' | 'auto'>} key: `${actorId}` */
    this._actorDefaultPolicies = new Map();

    /** @type {Map<string, number>} key: actorId -> monotonically increasing turn-cycle counter */
    this._actorReactionCycle = new Map();
    /** @type {Map<string, number>} key: actorId -> cycle index in which reaction was already spent */
    this._actorSpentCycle = new Map();

    /** @type {Map<string, object>} key: resumeToken -> pending window entry */
    this._pendingWindows = new Map();
    /** @type {Map<string, string>} key: `${encounterId}::${triggerEventId}::${actorId}` -> resumeToken */
    this._triggerActorToToken = new Map();
    /** @type {Map<string, object>} key: resumeToken -> frozen resolution receipt */
    this._settledByResumeToken = new Map();
    /** @type {Set<string>} re-entrancy lock on resumeToken */
    this._inFlightTokens = new Set();

    this._windowSeq = 0;
  }

  /**
   * Updates or merges additional action definitions into the normalized reaction catalog.
   *
   * @param {Record<string, object>} catalog
   */
  updateCatalog(catalog) {
    this._catalog = normalizeReactionCatalog({
      ...this._catalog,
      ...(catalog || {}),
    });
  }

  /**
   * Returns normalized reaction entry by action ID.
   *
   * @param {string} actionId
   * @returns {object | null}
   */
  getReactionDefinition(actionId) {
    const id = String(actionId || '').trim();
    return this._catalog[id] || null;
  }

  /**
   * Configures independent per-actor, per-reaction policy (`'never' | 'ask' | 'auto'`).
   * Also registers canonical alias pairs (`shield` <-> `shield_reaction`,
   * `uncanny_dodge` <-> `uncanny_dodge_passive`) when `syncAliases !== false`.
   *
   * @param {string} actorId
   * @param {string} actionId
   * @param {'never' | 'ask' | 'auto'} policy
   * @param {{ syncAliases?: boolean }} [options]
   */
  setReactionPolicy(actorId, actionId, policy, options = {}) {
    const aid = String(actorId || '').trim();
    const rid = String(actionId || '').trim();
    const normPolicy = String(policy || '').trim().toLowerCase();
    if (!aid || !rid) {
      throw new Error('ReactionResolver.setReactionPolicy requires non-empty actorId and actionId');
    }
    if (!VALID_REACTION_POLICY_SET.has(normPolicy)) {
      throw new Error(`Invalid reaction policy "${policy}". Expected 'never' | 'ask' | 'auto'.`);
    }
    this._policies.set(`${aid}::${rid}`, normPolicy);

    if (options.syncAliases !== false) {
      if (rid === 'shield') this._policies.set(`${aid}::shield_reaction`, normPolicy);
      if (rid === 'shield_reaction') this._policies.set(`${aid}::shield`, normPolicy);
      if (rid === 'uncanny_dodge') this._policies.set(`${aid}::uncanny_dodge_passive`, normPolicy);
      if (rid === 'uncanny_dodge_passive') this._policies.set(`${aid}::uncanny_dodge`, normPolicy);
    }
  }

  setPolicy(actorId, actionId, policy, options) {
    return this.setReactionPolicy(actorId, actionId, policy, options);
  }

  /**
   * Sets a fallback reaction policy for all reactions of a specific actor.
   *
   * @param {string} actorId
   * @param {'never' | 'ask' | 'auto'} policy
   */
  setActorDefaultPolicy(actorId, policy) {
    const aid = String(actorId || '').trim();
    const normPolicy = String(policy || '').trim().toLowerCase();
    if (!aid || !VALID_REACTION_POLICY_SET.has(normPolicy)) {
      throw new Error(`Invalid actorId or policy "${policy}"`);
    }
    this._actorDefaultPolicies.set(aid, normPolicy);
  }

  /**
   * Resolves the effective policy (`'never' | 'ask' | 'auto'`) for `(actorId, actionId)`.
   *
   * @param {string} actorId
   * @param {string} actionId
   * @param {object | null} [actorObj]
   * @returns {'never' | 'ask' | 'auto'}
   */
  getReactionPolicy(actorId, actionId, actorObj = null) {
    const aid = String(actorId || '').trim();
    const rid = String(actionId || '').trim();
    const direct = this._policies.get(`${aid}::${rid}`);
    if (direct) return direct;

    const actor = actorObj || this._resolveActor(aid);
    const inlinePolicy = actor?.reactionPolicies?.[rid];
    if (VALID_REACTION_POLICY_SET.has(inlinePolicy)) {
      return inlinePolicy;
    }

    const actorDefault = this._actorDefaultPolicies.get(aid);
    if (actorDefault) return actorDefault;

    if (actor) {
      if ((rid === 'shield' || rid === 'shield_reaction') && actor.autoUseShieldReaction === true) {
        return REACTION_POLICIES.AUTO;
      }
      if (rid === 'hellish_rebuke' && actor.autoUseHellishRebuke === true) {
        return REACTION_POLICIES.AUTO;
      }
      if (actor.faction === 'hostile') {
        return this._defaultHostilePolicy;
      }
    }

    return this._defaultPartyPolicy;
  }

  getPolicy(actorId, actionId, actorObj = null) {
    return this.getReactionPolicy(actorId, actionId, actorObj);
  }

  exportPolicies() {
    const out = {};
    for (const [key, val] of this._policies.entries()) {
      out[key] = val;
    }
    return out;
  }

  importPolicies(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return;
    for (const [key, val] of Object.entries(snapshot)) {
      const idx = key.indexOf('::');
      if (idx > 0 && VALID_REACTION_POLICY_SET.has(val)) {
        this._policies.set(key, val);
      }
    }
  }

  /**
   * Called at the start of a combatant's own turn (per D&D 5e reaction economy):
   * - Restores `actor.reaction = 1`
   * - Advances actor's reaction cycle so a new reaction can be spent this round
   * - Expires 1-round until-start-of-next-turn reaction buffs (`shielded_reaction`,
   *   `silver_mirror_reflecting`, `absorb_elements_ward`)
   *
   * @param {object | string} actorOrId
   * @returns {{ ok: boolean, actorId: string | null, cycle: number }}
   */
  onUnitTurnStart(actorOrId) {
    const actor = typeof actorOrId === 'string' ? this._resolveActor(actorOrId) : actorOrId;
    const actorId = String(actor?.id ?? (typeof actorOrId === 'string' ? actorOrId : '')).trim();
    if (!actorId) return { ok: false, actorId: null, cycle: 0 };

    const nextCycle = (this._actorReactionCycle.get(actorId) ?? 0) + 1;
    this._actorReactionCycle.set(actorId, nextCycle);

    if (actor && typeof actor === 'object') {
      if ((Number(actor.hp) ?? 1) > 0) {
        actor.reaction = 1;
      }
      removeActorCondition(actor, 'shielded_reaction');
      removeActorCondition(actor, 'silver_mirror_reflecting');
      removeActorCondition(actor, 'absorb_elements_ward');
    }

    return { ok: true, actorId, cycle: nextCycle };
  }

  resetUnitReactionOnTurnStart(actorOrId) {
    return this.onUnitTurnStart(actorOrId);
  }

  /**
   * Resets window state and per-round locks for a fresh encounter.
   */
  resetEncounter() {
    this._pendingWindows.clear();
    this._triggerActorToToken.clear();
    this._settledByResumeToken.clear();
    this._inFlightTokens.clear();
    this._actorReactionCycle.clear();
    this._actorSpentCycle.clear();
  }

  /**
   * Checks whether `actor` is alive, unblocked by incapacitating conditions,
   * has `actor.reaction >= 1`, and has not already spent their single reaction in the current cycle.
   *
   * @param {object} actor
   * @returns {{ ok: boolean, reason?: string }}
   */
  canActorSpendReaction(actor) {
    if (!actor || typeof actor !== 'object') {
      return { ok: false, reason: '无效角色。' };
    }
    if ((Number(actor.hp) ?? 0) <= 0) {
      return { ok: false, reason: '角色已倒地，无法执行反应。' };
    }
    const reactionCount = actor.reaction === undefined ? 1 : Number(actor.reaction);
    if (!Number.isFinite(reactionCount) || reactionCount < 1) {
      return { ok: false, reason: '本轮反应已耗尽。' };
    }
    const actorId = String(actor.id || '').trim();
    if (actorId && this._hasSpentReactionInCurrentCycle(actorId)) {
      return { ok: false, reason: '本轮唯一反应预算已锁定消耗。' };
    }
    if (Array.isArray(actor.conditions)) {
      for (const cond of actor.conditions) {
        const cid = typeof cond === 'string' ? cond : cond?.id;
        if (cid && REACTION_BLOCKING_SET.has(cid)) {
          return { ok: false, reason: `处于失能或受控状态（${cid}），无法反应。` };
        }
      }
    }
    return { ok: true };
  }

  _getCurrentCycle(actorId) {
    if (!this._actorReactionCycle.has(actorId)) {
      this._actorReactionCycle.set(actorId, 1);
    }
    return this._actorReactionCycle.get(actorId);
  }

  _hasSpentReactionInCurrentCycle(actorId) {
    const cur = this._getCurrentCycle(actorId);
    return this._actorSpentCycle.get(actorId) === cur;
  }

  _markSpentInCurrentCycle(actorId) {
    const cur = this._getCurrentCycle(actorId);
    this._actorSpentCycle.set(actorId, cur);
  }

  _resolveActor(actorOrId, eventActors = null) {
    if (actorOrId && typeof actorOrId === 'object') return actorOrId;
    const id = String(actorOrId || '').trim();
    if (!id) return null;

    if (eventActors) {
      if (eventActors instanceof Map && eventActors.has(id)) return eventActors.get(id);
      if (Array.isArray(eventActors)) {
        const found = eventActors.find((a) => String(a?.id) === id);
        if (found) return found;
      } else if (typeof eventActors === 'object' && eventActors[id]) {
        return eventActors[id];
      }
    }

    if (this._getActorByIdFn) {
      const found = this._getActorByIdFn(id);
      if (found) return found;
    }

    if (this._combatEngine?.combatants instanceof Map && this._combatEngine.combatants.has(id)) {
      return this._combatEngine.combatants.get(id);
    }

    if (this._getActorsFn) {
      for (const candidate of this._getActorsFn() || []) {
        if (String(candidate?.id) === id) return candidate;
      }
    }

    return null;
  }

  /**
   * Evaluates a discrete combat trigger event for a specific candidate reactor (or auto-discovered
   * primary candidate from `event.reactor` / `event.actor` / `event.defender` / `event.candidates`).
   *
   * Never blindly opens a modal before an enemy acts: only opens or auto-resolves a `ReactionWindow`
   * when both the exact trigger timing and mechanical effectiveness checks succeed.
   *
   * @param {object} event
   * @returns {object}
   */
  evaluateTrigger(event = {}) {
    const triggerType = String(event.type || event.triggerType || '').trim();
    if (!VALID_TRIGGER_TYPE_SET.has(triggerType)) {
      return {
        triggered: false,
        status: 'invalid_trigger_type',
        reason: `Unsupported triggerType "${triggerType}"`,
        window: null,
      };
    }

    const encounterId = String(
      event.encounterId || this._combatEngine?.encounterId || 'enc_default'
    ).trim();
    const turnId = String(
      event.turnId ||
        (this._combatEngine?.round !== undefined
          ? `round_${this._combatEngine.round}_turn_${this._combatEngine.turnIndex ?? 0}`
          : 'turn_0')
    ).trim();
    const triggerEventId = String(event.triggerEventId || event.eventId || '').trim();
    if (!triggerEventId) {
      return {
        triggered: false,
        status: 'missing_trigger_event_id',
        reason: 'evaluateTrigger requires a deterministic triggerEventId',
        window: null,
      };
    }

    const candidateActors = this._collectCandidateReactorsForEvent(triggerType, event);
    if (candidateActors.length === 0) {
      return {
        triggered: false,
        status: 'no_candidate_actor',
        window: null,
      };
    }

    let skippedByPolicyResult = null;
    let lastIneligibleReason = 'no_eligible_reaction';

    for (const actor of candidateActors) {
      const actorId = String(actor?.id || '').trim();
      if (!actorId) continue;

      const dedupKey = `${encounterId}::${triggerEventId}::${actorId}`;
      const existingToken = this._triggerActorToToken.get(dedupKey);
      if (existingToken) {
        if (this._settledByResumeToken.has(existingToken)) {
          const settled = this._settledByResumeToken.get(existingToken);
          return {
            triggered: Boolean(settled.accepted),
            status: 'already_resolved',
            window: settled.window,
            resolution: settled,
            idempotentReplay: true,
          };
        }
        const pendingEntry = this._pendingWindows.get(existingToken);
        if (pendingEntry) {
          return {
            triggered: true,
            status: 'awaiting_decision',
            window: pendingEntry.window,
            idempotentReplay: true,
          };
        }
      }

      const reactCheck = this.canActorSpendReaction(actor);
      if (!reactCheck.ok) {
        lastIneligibleReason = reactCheck.reason;
        continue;
      }

      const knownReactions = getActorKnownReactions(actor, this._catalog, {
        includeDefaultOpportunityAttack: event.includeDefaultOpportunityAttack !== false,
      });

      const matchingDefs = [];
      for (const def of knownReactions) {
        if (!def.triggerTypes.includes(triggerType)) continue;
        const elig = this._checkReactionEligibility(def, actor, triggerType, event);
        if (elig.eligible) {
          matchingDefs.push({ def, context: elig });
        } else if (elig.reason) {
          lastIneligibleReason = elig.reason;
        }
      }

      if (matchingDefs.length === 0) {
        continue;
      }

      const activeMatches = [];
      let autoMatch = null;
      for (const item of matchingDefs) {
        const pol = this.getReactionPolicy(actorId, item.def.id, actor);
        if (pol === REACTION_POLICIES.NEVER) {
          continue;
        }
        activeMatches.push({ ...item, policy: pol });
        if (pol === REACTION_POLICIES.AUTO && !autoMatch) {
          autoMatch = { ...item, policy: pol };
        }
      }

      if (activeMatches.length === 0) {
        skippedByPolicyResult = {
          triggered: false,
          status: 'skipped_by_policy',
          actorId,
          policy: REACTION_POLICIES.NEVER,
          suppressedActions: matchingDefs.map((m) => m.def.id),
          window: null,
        };
        continue;
      }

      this._windowSeq += 1;
      const windowId = `rw_${encounterId}_${this._windowSeq}`;
      const resumeToken = `rt_${encounterId}_${triggerEventId}_${actorId}_${this._windowSeq}`;
      const effectivePolicy = autoMatch ? REACTION_POLICIES.AUTO : REACTION_POLICIES.ASK;
      const eligibleActions = Object.freeze(activeMatches.map((m) => m.def.id));

      /** @type {ReactionWindow} */
      const reactionWindow = Object.freeze({
        id: windowId,
        encounterId,
        turnId,
        triggerEventId,
        actorId,
        eligibleActions,
        policy: effectivePolicy,
        resumeToken,
      });

      const pendingRecord = {
        window: reactionWindow,
        triggerType,
        actor,
        actorId,
        dedupKey,
        event,
        matchesById: new Map(activeMatches.map((m) => [m.def.id, m])),
        createdAtSeq: this._windowSeq,
      };

      this._pendingWindows.set(resumeToken, pendingRecord);
      this._triggerActorToToken.set(dedupKey, resumeToken);

      if (this._onWindowOpened) {
        this._onWindowOpened(reactionWindow);
      }

      if (effectivePolicy === REACTION_POLICIES.AUTO) {
        const resolution = this.resolveWindow(resumeToken, {
          accepted: true,
          actionId: autoMatch.def.id,
        });
        return {
          triggered: true,
          status: 'auto_resolved',
          window: reactionWindow,
          resolution,
          idempotentReplay: false,
        };
      }

      return {
        triggered: true,
        status: 'awaiting_decision',
        window: reactionWindow,
        idempotentReplay: false,
      };
    }

    if (skippedByPolicyResult) {
      return skippedByPolicyResult;
    }

    return {
      triggered: false,
      status: 'not_eligible',
      reason: lastIneligibleReason,
      window: null,
    };
  }

  _collectCandidateReactorsForEvent(triggerType, event) {
    const actorsPool = event.actors || null;
    const explicit = [];

    if (Array.isArray(event.candidates) && event.candidates.length > 0) {
      for (const c of event.candidates) {
        const resolved = this._resolveActor(c, actorsPool);
        if (resolved) explicit.push(resolved);
      }
      return explicit;
    }

    const directActor =
      this._resolveActor(event.reactor || event.reactorId, actorsPool) ||
      this._resolveActor(event.actor || event.actorId, actorsPool);
    if (directActor) {
      return [directActor];
    }

    if (
      triggerType === REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING ||
      triggerType === REACTION_TRIGGER_TYPES.DAMAGE_TAKEN ||
      triggerType === REACTION_TRIGGER_TYPES.ELEMENTAL_DAMAGE_PENDING ||
      triggerType === REACTION_TRIGGER_TYPES.ATTACK_DAMAGE_HALVE
    ) {
      const defender = this._resolveActor(
        event.defender || event.defenderId || event.target || event.targetId,
        actorsPool
      );
      return defender ? [defender] : [];
    }

    const allUnits = this._listAllKnownActors(actorsPool);
    if (triggerType === REACTION_TRIGGER_TYPES.SPELL_CAST_DECLARED) {
      const caster = this._resolveActor(event.caster || event.casterId, actorsPool);
      return allUnits.filter((u) => u && (!caster || (u.id !== caster.id && u.faction !== caster.faction)));
    }

    if (triggerType === REACTION_TRIGGER_TYPES.LEAVE_THREAT_REACH) {
      const mover = this._resolveActor(event.mover || event.moverId, actorsPool);
      return allUnits.filter((u) => u && (!mover || (u.id !== mover.id && u.faction !== mover.faction)));
    }

    if (triggerType === REACTION_TRIGGER_TYPES.FALL_IMMINENT) {
      const fallingUnit = this._resolveActor(
        event.fallingUnit || event.fallingUnitId || event.target || event.targetId,
        actorsPool
      );
      if (allUnits.length === 0 && fallingUnit) return [fallingUnit];
      return allUnits.filter(
        (u) => u && (!fallingUnit || !u.faction || !fallingUnit.faction || u.faction === fallingUnit.faction)
      );
    }

    return allUnits;
  }

  _listAllKnownActors(actorsPool) {
    if (Array.isArray(actorsPool)) return actorsPool;
    if (actorsPool instanceof Map) return Array.from(actorsPool.values());
    if (this._getActorsFn) return Array.from(this._getActorsFn() || []);
    if (this._combatEngine?.combatants instanceof Map) {
      return Array.from(this._combatEngine.combatants.values());
    }
    return [];
  }

  /**
   * Fine-grained mechanical trigger & effectiveness predicate per reaction type.
   */
  _checkReactionEligibility(def, actor, triggerType, event) {
    const actorsPool = event.actors || null;

    // 1. Spell slot pre-check if reaction requires a spell slot
    if (def.requiresSpellSlot && def.minSlotLevel > 0) {
      const slotInfo = inspectAvailableSpellSlot(actor, def.minSlotLevel, event.preferredSlotLevel || null);
      if (!slotInfo.available) {
        return {
          eligible: false,
          reason: `缺少施展《${def.name}》所需的 ${def.minSlotLevel} 环及以上法术位。`,
        };
      }
    }

    switch (def.reactionKind) {
      case 'shield': {
        if (triggerType !== REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING) {
          return { eligible: false, reason: '护盾术仅在攻击即将命中时触发。' };
        }
        const defenderId = String(
          event.defender?.id ?? event.defenderId ?? event.target?.id ?? event.targetId ?? actor.id
        );
        if (defenderId !== String(actor.id)) {
          return { eligible: false, reason: '护盾术仅对自身受击生效。' };
        }
        if (actorHasCondition(actor, 'shielded_reaction')) {
          return { eligible: false, reason: '护盾术已处于激活状态。' };
        }

        const isMagicMissile = Boolean(
          event.isMagicMissile ||
            event.spellId === 'magic_missile' ||
            event.actionId === 'magic_missile'
        );
        if (isMagicMissile && def.blocksMagicMissile) {
          return {
            eligible: true,
            isMagicMissile: true,
            currentAC: this._getEffectiveACFn(actor),
            acBonus: def.acBonus || 5,
          };
        }

        const isCrit = Boolean(event.isCrit || event.critical || Number(event.naturalRoll) === 20);
        if (isCrit) {
          return { eligible: false, reason: '自然 20 暴击必定命中，+5 AC 无法逆转。' };
        }

        const attackTotal = Number(event.attackTotal ?? event.attackRollTotal);
        if (!Number.isFinite(attackTotal)) {
          return { eligible: false, reason: '敌人尚未完成攻击检定，禁止提前盲弹护盾术窗口。' };
        }

        const currentAC = Number.isFinite(Number(event.currentAC))
          ? Number(event.currentAC)
          : this._getEffectiveACFn(actor);
        const bonus = Number(def.acBonus) || 5;

        if (attackTotal < currentAC) {
          return { eligible: false, reason: '本次攻击原本即未命中，无需浪费护盾术。' };
        }
        if (attackTotal >= currentAC + bonus) {
          return {
            eligible: false,
            reason: `攻击检定 ${attackTotal} 不低于提升后 AC ${currentAC + bonus}，护盾术无法改变命中结果。`,
          };
        }

        return {
          eligible: true,
          isMagicMissile: false,
          attackTotal,
          currentAC,
          acBonus: bonus,
        };
      }

      case 'counterspell': {
        if (triggerType !== REACTION_TRIGGER_TYPES.SPELL_CAST_DECLARED) {
          return { eligible: false, reason: '法术反制仅在敌方宣告施法时触发。' };
        }
        if (event.alreadyResolved) {
          return { eligible: false, reason: '敌方法术已结算完毕，反制窗口已关闭。' };
        }
        if (event.isSpell === false) {
          return { eligible: false, reason: '目标动作并非法术，不可反制。' };
        }

        const caster = this._resolveActor(event.caster || event.casterId, actorsPool);
        if (caster && String(caster.id) === String(actor.id)) {
          return { eligible: false, reason: '不能反制自身施法。' };
        }
        if (caster && actor.faction && caster.faction && actor.faction === caster.faction && !event.allowFriendlyCounter) {
          return { eligible: false, reason: '默认不反制友方施法。' };
        }
        if (event.hasLineOfSight === false || (event.casterInvisible && !actor.seeInvisibility)) {
          return { eligible: false, reason: '无法看见施法者或视线受阻，不能发动法术反制。' };
        }

        const maxRange = Number(def.rangeMeters) || 18.0;
        const dist = Number.isFinite(Number(event.distanceM))
          ? Number(event.distanceM)
          : caster
            ? computeDistance2D(actor.position, caster.position)
            : 0;
        if (dist > maxRange + 1e-6) {
          return { eligible: false, reason: `施法者距离 ${dist.toFixed(1)}m 超出法术反制射程 ${maxRange}m。` };
        }

        return {
          eligible: true,
          caster,
          distanceM: dist,
          enemySpellId: String(event.spellId || event.actionId || 'unknown_spell'),
          enemySpellLevel: Math.max(0, Number(event.spellLevel ?? 0) || 0),
        };
      }

      case 'hellish_rebuke':
      case 'retaliation': {
        if (triggerType !== REACTION_TRIGGER_TYPES.DAMAGE_TAKEN) {
          return { eligible: false, reason: '反击类反应仅在角色受到伤害后触发。' };
        }
        const defenderId = String(
          event.defender?.id ?? event.defenderId ?? event.target?.id ?? event.targetId ?? actor.id
        );
        if (defenderId !== String(actor.id)) {
          return { eligible: false, reason: '非受击者本人。' };
        }
        const dmg = Number(event.damageAmount ?? event.damageDealt ?? 0);
        if (!Number.isFinite(dmg) || dmg <= 0) {
          return { eligible: false, reason: '未受到有效伤害，不触发炼狱叱喝。' };
        }
        const attacker = this._resolveActor(event.attacker || event.attackerId || event.sourceId, actorsPool);
        if (!attacker || (Number(attacker.hp) ?? 1) <= 0 || String(attacker.id) === String(actor.id)) {
          return { eligible: false, reason: '无合法存活攻击者可反击。' };
        }
        if (event.attackerVisible === false || actorHasCondition(actor, 'blinded')) {
          return { eligible: false, reason: '无法看见攻击者。' };
        }
        const maxRange = Number(def.rangeMeters) || 18.0;
        const dist = Number.isFinite(Number(event.distanceM))
          ? Number(event.distanceM)
          : computeDistance2D(actor.position, attacker.position);
        if (dist > maxRange + 1e-6) {
          return { eligible: false, reason: `攻击者距离 ${dist.toFixed(1)}m 超出反击射程 ${maxRange}m。` };
        }
        return {
          eligible: true,
          attacker,
          distanceM: dist,
          incomingDamage: dmg,
        };
      }

      case 'retaliation_shield': {
        if (triggerType === REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING) {
          const isGazeOrRay = Boolean(event.isGazeOrRay || event.isMagicMissile);
          const currentAC = Number.isFinite(Number(event.currentAC))
            ? Number(event.currentAC)
            : this._getEffectiveACFn(actor);
          const bonus = Number(def.acBonus) || 4;
          const isCrit = Boolean(event.isCrit || event.critical || Number(event.naturalRoll) === 20);
          const attackTotal = Number(event.attackTotal ?? event.attackRollTotal);
          const canReverseHit =
            !isCrit && Number.isFinite(attackTotal) && attackTotal >= currentAC && attackTotal < currentAC + bonus;
          if (!isGazeOrRay && !canReverseHit) {
            return { eligible: false, reason: '水银镜盾无法阻挡此次攻击且并非射线凝视。' };
          }
          const attacker = this._resolveActor(event.attacker || event.attackerId, actorsPool);
          return { eligible: true, attacker, currentAC, acBonus: bonus, isGazeOrRay };
        }
        if (triggerType === REACTION_TRIGGER_TYPES.DAMAGE_TAKEN && event.isGazeOrRay) {
          const attacker = this._resolveActor(event.attacker || event.attackerId, actorsPool);
          if (!attacker || (Number(attacker.hp) ?? 1) <= 0) {
            return { eligible: false, reason: '无有效射线攻击者可折射。' };
          }
          return { eligible: true, attacker, isGazeOrRay: true };
        }
        return { eligible: false, reason: '不满足水银镜盾触发条件。' };
      }

      case 'opportunity_attack': {
        if (triggerType !== REACTION_TRIGGER_TYPES.LEAVE_THREAT_REACH) {
          return { eligible: false, reason: '借机攻击仅在敌方离开近战威胁范围时触发。' };
        }
        if (event.isDisengage || event.bypassesOpportunityAttacks) {
          return { eligible: false, reason: '目标已执行撤离或具备免借机位移，不触发借机攻击。' };
        }
        if (event.isForcedMovement || event.isTeleport) {
          return { eligible: false, reason: '强制位移或传送不触发借机攻击。' };
        }
        const mover = this._resolveActor(event.mover || event.moverId, actorsPool);
        if (!mover || (Number(mover.hp) ?? 1) <= 0 || String(mover.id) === String(actor.id)) {
          return { eligible: false, reason: '无合法移动敌方目标。' };
        }
        if (mover.disengaged || actorHasCondition(mover, 'disengaged')) {
          return { eligible: false, reason: '目标处于撤离状态，不触发借机攻击。' };
        }
        if (actor.faction && mover.faction && actor.faction === mover.faction) {
          return { eligible: false, reason: '友军移动不触发借机攻击。' };
        }
        if (event.moverVisible === false || actorHasCondition(actor, 'blinded') || actorHasCondition(mover, 'invisible')) {
          return { eligible: false, reason: '无法看见离开威胁范围的目标。' };
        }

        const meleeReachM = Number(
          event.meleeReachM ?? actor.meleeWeapon?.range ?? def.rangeMeters ?? 1.8
        );
        const fromDist = Number.isFinite(Number(event.fromDistanceM))
          ? Number(event.fromDistanceM)
          : event.fromPosition
            ? computeDistance2D(actor.position, event.fromPosition)
            : meleeReachM;
        const toDist = Number.isFinite(Number(event.toDistanceM))
          ? Number(event.toDistanceM)
          : event.toPosition
            ? computeDistance2D(actor.position, event.toPosition)
            : meleeReachM + 1.0;

        if (!(fromDist <= meleeReachM + 1e-6 && toDist > meleeReachM + 1e-6)) {
          return { eligible: false, reason: '目标未从近战威胁范围内跨出边界。' };
        }

        return {
          eligible: true,
          mover,
          meleeReachM,
          fromDistanceM: fromDist,
          toDistanceM: toDist,
        };
      }

      case 'feather_fall': {
        if (triggerType !== REACTION_TRIGGER_TYPES.FALL_IMMINENT) {
          return { eligible: false, reason: '羽落术仅在坠落发生前触发。' };
        }
        const fallingUnit =
          this._resolveActor(
            event.fallingUnit || event.fallingUnitId || event.target || event.targetId,
            actorsPool
          ) || actor;
        if (actorHasCondition(fallingUnit, 'feather_fall_immune')) {
          return { eligible: false, reason: '目标已受羽落术保护。' };
        }
        const minFallHeightM = Number(event.minFallHeightM ?? 3.0);
        const fallHeightM = Number(event.fallHeightM ?? 0);
        const pendingFallDamage = Number(event.pendingFallDamage ?? 0);
        if (fallHeightM < minFallHeightM && pendingFallDamage <= 0) {
          return { eligible: false, reason: '高差不足以构成坠落伤害，不触发羽落术。' };
        }
        const maxRange = Number(def.rangeMeters) || 18.0;
        const dist = Number.isFinite(Number(event.distanceM))
          ? Number(event.distanceM)
          : computeDistance2D(actor.position, fallingUnit.position);
        if (dist > maxRange + 1e-6) {
          return { eligible: false, reason: `坠落同伴超出羽落术射程 ${maxRange}m。` };
        }
        return {
          eligible: true,
          fallingUnit,
          fallHeightM,
          pendingFallDamage,
        };
      }

      case 'absorb_elements': {
        if (triggerType !== REACTION_TRIGGER_TYPES.ELEMENTAL_DAMAGE_PENDING) {
          return { eligible: false, reason: '吸收元素仅在即将承受元素伤害时触发。' };
        }
        const defenderId = String(
          event.defender?.id ?? event.defenderId ?? event.target?.id ?? event.targetId ?? actor.id
        );
        if (defenderId !== String(actor.id)) {
          return { eligible: false, reason: '吸收元素仅在自身受元素伤害时触发。' };
        }
        const dmg = Number(event.damageAmount ?? 0);
        if (!Number.isFinite(dmg) || dmg <= 0) {
          return { eligible: false, reason: '元素伤害为零，无需触发吸收元素。' };
        }
        const canonicalElement = ELEMENTAL_ABSORB_LOOKUP.get(
          String(event.damageType || '').trim().toLowerCase()
        );
        if (!canonicalElement) {
          return {
            eligible: false,
            reason: `伤害类型 ${event.damageType || '未知'} 不属于可吸收的五种元素类型。`,
          };
        }
        return {
          eligible: true,
          absorbedElement: canonicalElement,
          incomingDamage: dmg,
        };
      }

      case 'uncanny_dodge': {
        if (triggerType !== REACTION_TRIGGER_TYPES.ATTACK_DAMAGE_HALVE) {
          return { eligible: false, reason: '直觉闪避仅在被可见攻击命中即将结算伤害时触发。' };
        }
        const defenderId = String(
          event.defender?.id ?? event.defenderId ?? event.target?.id ?? event.targetId ?? actor.id
        );
        if (defenderId !== String(actor.id)) {
          return { eligible: false, reason: '直觉闪避仅对自身受击生效。' };
        }
        if (event.isAttack === false) {
          return { eligible: false, reason: '直觉闪避仅适用于攻击命中伤害，不适用于纯豁免环境伤害。' };
        }
        const dmg = Number(event.damageAmount ?? 0);
        if (!Number.isFinite(dmg) || dmg <= 0) {
          return { eligible: false, reason: '攻击伤害为零，无需直觉闪避。' };
        }
        if (event.attackerVisible === false || actorHasCondition(actor, 'blinded')) {
          return { eligible: false, reason: '无法看见攻击者，不能发动直觉闪避。' };
        }
        return {
          eligible: true,
          incomingDamage: dmg,
        };
      }

      default: {
        return { eligible: true };
      }
    }
  }

  /**
   * Resolves a pending (or auto-triggered) `ReactionWindow` identified by `resumeToken`.
   *
   * Guarantees strict single-deduction idempotency:
   * - Duplicate sequential calls, concurrent `Promise.all` calls, or re-entrant callbacks with
   *   the same `resumeToken` return the exact first settlement receipt (`idempotentReplay: true`)
   *   and NEVER deduct `actor.reaction` or `actor.spellSlots` more than once.
   *
   * @param {string} resumeToken
   * @param {{ accepted?: boolean, actionId?: string, slotLevel?: number, counterCheckRoll?: number }} [decision]
   * @returns {object}
   */
  resolveWindow(resumeToken, decision = {}) {
    const token = String(resumeToken || '').trim();
    if (!token) {
      return { ok: false, code: 'MISSING_RESUME_TOKEN', idempotentReplay: false };
    }

    if (this._settledByResumeToken.has(token)) {
      const cached = this._settledByResumeToken.get(token);
      return {
        ...cached,
        idempotentReplay: true,
      };
    }

    if (this._inFlightTokens.has(token)) {
      return {
        ok: false,
        code: 'REENTRANT_RESOLUTION_LOCKED',
        resumeToken: token,
        idempotentReplay: true,
      };
    }

    const pending = this._pendingWindows.get(token);
    if (!pending) {
      return {
        ok: false,
        code: 'UNKNOWN_RESUME_TOKEN',
        resumeToken: token,
        idempotentReplay: false,
      };
    }

    this._inFlightTokens.add(token);
    try {
      const { window: reactionWindow, actor, actorId, triggerType, event, matchesById } = pending;
      const accepted = decision.accepted !== false;

      if (!accepted) {
        this._pendingWindows.delete(token);
        const declinedReceipt = Object.freeze({
          ok: true,
          accepted: false,
          actionId: null,
          actorId,
          triggerType,
          triggerEventId: reactionWindow.triggerEventId,
          resumeToken: token,
          window: reactionWindow,
          reactionSpent: 0,
          spellSlotConsumed: null,
          acDelta: 0,
          idempotentReplay: false,
        });
        this._settledByResumeToken.set(token, declinedReceipt);
        if (this._onReactionResolved) {
          this._onReactionResolved(declinedReceipt);
        }
        return declinedReceipt;
      }

      const chosenId = decision.actionId
        ? String(decision.actionId).trim()
        : reactionWindow.eligibleActions[0];
      const matchEntry = matchesById.get(chosenId);
      if (!matchEntry) {
        return {
          ok: false,
          code: 'ACTION_NOT_ELIGIBLE_IN_WINDOW',
          actionId: chosenId,
          resumeToken: token,
          idempotentReplay: false,
        };
      }

      const { def, context } = matchEntry;

      // Re-verify single per-round reaction availability right before atomic deduction
      const spendCheck = this.canActorSpendReaction(actor);
      if (!spendCheck.ok) {
        this._pendingWindows.delete(token);
        const exhaustedReceipt = Object.freeze({
          ok: false,
          code: 'REACTION_ALREADY_SPENT',
          reason: spendCheck.reason,
          accepted: false,
          actionId: chosenId,
          actorId,
          triggerType,
          triggerEventId: reactionWindow.triggerEventId,
          resumeToken: token,
          window: reactionWindow,
          reactionSpent: 0,
          spellSlotConsumed: null,
          acDelta: 0,
          idempotentReplay: false,
        });
        this._settledByResumeToken.set(token, exhaustedReceipt);
        return exhaustedReceipt;
      }

      // 1. Validate & consume spell slot FIRST (so failed slot never burns reaction)
      let consumedSlotLevel = null;
      if (def.requiresSpellSlot && def.minSlotLevel > 0) {
        const slotRes = deductSpellSlotOnce(
          actor,
          def.minSlotLevel,
          decision.slotLevel || event.preferredSlotLevel || null,
          this._combatEngine
        );
        if (!slotRes.ok) {
          this._pendingWindows.delete(token);
          const noSlotReceipt = Object.freeze({
            ok: false,
            code: slotRes.code || 'INSUFFICIENT_SPELL_SLOT',
            reason: slotRes.reason,
            accepted: false,
            actionId: chosenId,
            actorId,
            triggerType,
            triggerEventId: reactionWindow.triggerEventId,
            resumeToken: token,
            window: reactionWindow,
            reactionSpent: 0,
            spellSlotConsumed: null,
            acDelta: 0,
            idempotentReplay: false,
          });
          this._settledByResumeToken.set(token, noSlotReceipt);
          return noSlotReceipt;
        }
        consumedSlotLevel = slotRes.castLevel;
      }

      // 2. Atomically spend unit's 1 reaction for this round cycle
      const prevReaction = actor.reaction === undefined ? 1 : Number(actor.reaction);
      actor.reaction = Math.max(0, prevReaction - 1);
      this._markSpentInCurrentCycle(actorId);
      this._pendingWindows.delete(token);

      // 3. Apply specific reaction mechanical effect
      const effectOutcome = this._applyReactionEffect(
        def,
        actor,
        triggerType,
        event,
        context,
        consumedSlotLevel,
        decision
      );

      const receipt = Object.freeze({
        ok: true,
        accepted: true,
        actionId: def.id,
        actionName: def.name,
        reactionKind: def.reactionKind,
        actorId,
        triggerType,
        triggerEventId: reactionWindow.triggerEventId,
        resumeToken: token,
        window: reactionWindow,
        reactionSpent: 1,
        spellSlotConsumed: consumedSlotLevel,
        ...effectOutcome,
        idempotentReplay: false,
      });

      this._settledByResumeToken.set(token, receipt);

      if (this._onReactionResolved) {
        this._onReactionResolved(receipt);
      }

      return receipt;
    } finally {
      this._inFlightTokens.delete(token);
    }
  }

  /**
   * Async-compatible wrapper around `resolveWindow` so concurrent `Promise.all` callers
   * receive identical single-deduction guarantees.
   */
  async resolveWindowAsync(resumeToken, decision = {}) {
    return this.resolveWindow(resumeToken, decision);
  }

  _applyReactionEffect(def, actor, triggerType, event, context, castSlotLevel, decision) {
    switch (def.reactionKind) {
      case 'shield': {
        const acBonus = Number(def.acBonus) || 5;
        addActorCondition(actor, 'shielded_reaction', 1, actor.id, { acBonus });
        const newEffectiveAC = this._getEffectiveACFn(actor);
        if (event.attackState && typeof event.attackState === 'object') {
          event.attackState.hit = false;
          event.attackState.blockedByShield = true;
        }
        this._logCombat(`${actor.name || actor.id} 触发反应《${def.name}》，AC +${acBonus} 化解本次攻击！`);
        return {
          acDelta: acBonus,
          effectiveAC: newEffectiveAC,
          hitReversed: true,
          finalHit: false,
          magicMissileNegated: Boolean(context.isMagicMissile),
          enemySpellInterrupted: false,
        };
      }

      case 'counterspell': {
        // STRICT INVARIANT: Counterspell NEVER adds +5 AC or modifies acBonusTemp!
        const enemySpellLevel = context.enemySpellLevel ?? 0;
        const slotUsed = Math.max(3, Number(castSlotLevel) || 3);
        let countered = false;
        let autoCountered = false;
        let checkRoll = null;
        const checkDC = 10 + enemySpellLevel;

        if (slotUsed >= enemySpellLevel) {
          countered = true;
          autoCountered = true;
        } else {
          const mod = getActorSpellcastingMod(actor);
          if (Number.isFinite(Number(decision.counterCheckRoll))) {
            const nat = Number(decision.counterCheckRoll);
            checkRoll = { natural: nat, modifier: mod, total: nat + mod, dc: checkDC };
          } else if (Number.isFinite(Number(event.counterCheckRoll))) {
            const nat = Number(event.counterCheckRoll);
            checkRoll = { natural: nat, modifier: mod, total: nat + mod, dc: checkDC };
          } else {
            const d20 = rollD20WithRoller(mod, this._roller, this._rng);
            checkRoll = { natural: d20.natural, modifier: mod, total: d20.total, dc: checkDC };
          }
          countered = checkRoll.total >= checkDC;
        }

        if (countered && event.spellCastState && typeof event.spellCastState === 'object') {
          event.spellCastState.countered = true;
          event.spellCastState.interrupted = true;
        }

        this._logCombat(
          countered
            ? `${actor.name || actor.id} 施展《${def.name}》，成功打断敌方法术！`
            : `${actor.name || actor.id} 施展《${def.name}》，但未能瓦解高环法术回路。`
        );

        return {
          acDelta: 0,
          countered,
          autoCountered,
          enemySpellInterrupted: countered,
          enemySpellId: context.enemySpellId,
          enemySpellLevel,
          counterCheck: checkRoll,
        };
      }

      case 'hellish_rebuke':
      case 'retaliation': {
        const attacker = context.attacker;
        const baseLevel = Math.max(1, Number(def.level) || 1);
        const slotUsed = Math.max(baseLevel, Number(castSlotLevel) || baseLevel);
        const upcastLevels = Math.max(0, slotUsed - baseLevel);

        const baseFormula = def.damageFormula || def.damageDice || '2d10';
        const baseRoll = parseAndRollDiceFormula(baseFormula, this._roller, this._rng);
        let rawDamage = baseRoll.total;
        if (upcastLevels > 0 && def.upcastDiePerLevel) {
          const m = /^(\d+)d(\d+)$/i.exec(String(def.upcastDiePerLevel).trim());
          const extraFormula = m ? `${Number(m[1]) * upcastLevels}d${m[2]}` : def.upcastDiePerLevel;
          rawDamage += parseAndRollDiceFormula(extraFormula, this._roller, this._rng).total;
        }

        const saveAbility = String(def.saveAbility || 'DEX').toUpperCase();
        const saveDC = getActorSpellSaveDC(actor);
        const saveBonus = getActorAbilitySaveBonus(attacker, saveAbility);
        const saveRoll = Number.isFinite(Number(event.attackerSaveRoll))
          ? {
              natural: Number(event.attackerSaveRoll),
              total: Number(event.attackerSaveRoll) + saveBonus,
            }
          : rollD20WithRoller(saveBonus, this._roller, this._rng);
        const saveSucceeded = saveRoll.natural === 20 ? true : saveRoll.natural === 1 ? false : saveRoll.total >= saveDC;
        const halfOnSave = Boolean(def.halfOnSave ?? def.saveHalf ?? true);
        const finalDamage = saveSucceeded
          ? halfOnSave
            ? Math.floor(rawDamage / 2)
            : 0
          : rawDamage;

        const damageType = String(def.damageType || 'Fire');
        const dealt = this._inflictDamageOnUnit(attacker, finalDamage, damageType, actor.id);

        this._logCombat(
          `${actor.name || actor.id} 以《${def.name}》反击 ${attacker.name || attacker.id}，造成 ${dealt} 点伤害！`
        );

        return {
          acDelta: 0,
          targetId: String(attacker.id),
          damageType,
          rawDamage,
          retaliationDamage: dealt,
          saveResult: {
            ability: saveAbility,
            dc: saveDC,
            natural: saveRoll.natural,
            total: saveRoll.total,
            success: saveSucceeded,
          },
        };
      }

      case 'retaliation_shield': {
        const acBonus = Number(def.acBonus) || 4;
        addActorCondition(actor, 'silver_mirror_reflecting', 1, actor.id, { acBonus });
        let reflectedDamage = 0;
        if (context.isGazeOrRay && context.attacker && (Number(context.attacker.hp) ?? 1) > 0) {
          const baseRoll = parseAndRollDiceFormula(def.damageFormula || '2d8', this._roller, this._rng);
          reflectedDamage = this._inflictDamageOnUnit(
            context.attacker,
            baseRoll.total,
            def.damageType || 'Radiant',
            actor.id
          );
        }
        return {
          acDelta: acBonus,
          hitReversed: triggerType === REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
          finalHit: triggerType === REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING ? false : undefined,
          retaliationDamage: reflectedDamage,
        };
      }

      case 'opportunity_attack': {
        const mover = context.mover;
        if (
          this._combatEngine &&
          typeof this._combatEngine._resolveWeaponAttack === 'function' &&
          actor.meleeWeapon
        ) {
          const oaRes = this._combatEngine._resolveWeaponAttack(actor, mover, actor.meleeWeapon, {
            isOpportunityAttack: true,
          });
          return {
            acDelta: 0,
            targetId: String(mover.id),
            hit: Boolean(oaRes?.hit),
            critical: Boolean(oaRes?.isCrit || oaRes?.critical),
            damageDealt: Number(oaRes?.damage) || 0,
            damageType: String(oaRes?.damageType || actor.meleeWeapon?.damageType || 'Physical'),
          };
        }

        const weapon = actor.meleeWeapon || {
          name: '近战兵刃',
          damageDice: '1d8',
          ability: 'STR',
          damageType: 'Slashing',
        };
        const abilityKey = String(weapon.ability || 'STR').toUpperCase();
        const abilities = actor.abilities || actor.stats || null;
        const abilityMod = abilities && Number.isFinite(Number(abilities[abilityKey]))
          ? computeAbilityMod(abilities[abilityKey])
          : Number(actor.attackModBonus) || 3;
        const prof = Number(actor.proficiencyBonus) || 2;
        const attackBonus = Number.isFinite(Number(actor.meleeAttackBonus))
          ? Number(actor.meleeAttackBonus)
          : abilityMod + prof;

        const d20 = Number.isFinite(Number(event.opportunityAttackRoll))
          ? {
              natural: Number(event.opportunityAttackRoll),
              total: Number(event.opportunityAttackRoll) + attackBonus,
              isCrit: Number(event.opportunityAttackRoll) === 20,
              isFumble: Number(event.opportunityAttackRoll) === 1,
            }
          : rollD20WithRoller(attackBonus, this._roller, this._rng);

        const moverAC = this._getEffectiveACFn(mover);
        const hit = d20.isCrit ? true : d20.isFumble ? false : d20.total >= moverAC;
        let damageDealt = 0;
        if (hit) {
          const diceRoll = parseAndRollDiceFormula(weapon.damageDice || '1d8', this._roller, this._rng);
          const critRoll = d20.isCrit
            ? parseAndRollDiceFormula(weapon.damageDice || '1d8', this._roller, this._rng).total
            : 0;
          const rawTotal = Math.max(1, diceRoll.total + critRoll + abilityMod);
          damageDealt = this._inflictDamageOnUnit(mover, rawTotal, weapon.damageType || 'Slashing', actor.id);
        }

        this._logCombat(
          hit
            ? `${actor.name || actor.id} 借机攻击命中离开威胁范围的 ${mover.name || mover.id}，造成 ${damageDealt} 点伤害！`
            : `${actor.name || actor.id} 对离开威胁范围的 ${mover.name || mover.id} 发动借机攻击但未命中。`
        );

        return {
          acDelta: 0,
          targetId: String(mover.id),
          attackRoll: d20,
          targetAC: moverAC,
          hit,
          critical: d20.isCrit,
          damageDealt,
          damageType: String(weapon.damageType || 'Slashing'),
        };
      }

      case 'feather_fall': {
        const fallingUnit = context.fallingUnit || actor;
        addActorCondition(fallingUnit, 'feather_fall_immune', 10, actor.id);
        if (event.fallState && typeof event.fallState === 'object') {
          event.fallState.fallDamage = 0;
          event.fallState.negatedByFeatherFall = true;
          event.fallState.prone = false;
        }
        this._logCombat(`${actor.name || actor.id} 施展《${def.name}》，免除坠落伤害并平稳着陆！`);
        return {
          acDelta: 0,
          protectedUnitId: String(fallingUnit.id),
          fallDamageNegated: true,
          finalFallDamage: 0,
          preventsFallProne: true,
        };
      }

      case 'absorb_elements': {
        const element = context.absorbedElement;
        const slotUsed = Math.max(1, Number(castSlotLevel) || 1);
        const incoming = context.incomingDamage;
        const finalDamage = Math.floor(incoming / 2);
        const damageReduced = incoming - finalDamage;
        const bonusDice = `${slotUsed}d6`;

        addActorCondition(actor, 'absorb_elements_ward', 1, actor.id, {
          resistedElement: element,
          bonusMeleeElementalDice: bonusDice,
        });

        if (event.damageState && typeof event.damageState === 'object') {
          event.damageState.finalDamage = finalDamage;
          event.damageState.resistedByAbsorbElements = true;
        }

        this._logCombat(
          `${actor.name || actor.id} 施展《${def.name}》，减半 ${element} 伤害并凝聚 ${bonusDice} 元素附魔！`
        );

        return {
          acDelta: 0,
          absorbedElement: element,
          incomingDamage: incoming,
          finalDamage,
          damageReduced,
          bonusMeleeElementalDice: bonusDice,
        };
      }

      case 'uncanny_dodge': {
        const incoming = context.incomingDamage;
        const finalDamage = Math.floor(incoming / 2);
        const damageReduced = incoming - finalDamage;
        if (event.damageState && typeof event.damageState === 'object') {
          event.damageState.finalDamage = finalDamage;
          event.damageState.halvedByUncannyDodge = true;
        }
        this._logCombat(`${actor.name || actor.id} 发动《${def.name}》，将本次攻击伤害减半至 ${finalDamage} 点！`);
        return {
          acDelta: 0,
          incomingDamage: incoming,
          finalDamage,
          damageReduced,
        };
      }

      default: {
        return { acDelta: 0 };
      }
    }
  }

  _inflictDamageOnUnit(target, amount, damageType, sourceActorId) {
    const cleanAmount = Math.max(0, Math.round(Number(amount) || 0));
    if (!target || cleanAmount <= 0) return 0;
    if (this._combatEngine && typeof this._combatEngine._applyDamage === 'function') {
      return this._combatEngine._applyDamage(target, cleanAmount, damageType, sourceActorId);
    }
    let remaining = cleanAmount;
    const temp = Math.max(0, Number(target.tempHp) || 0);
    if (temp > 0) {
      const absorbed = Math.min(temp, remaining);
      target.tempHp = temp - absorbed;
      remaining -= absorbed;
    }
    if (remaining > 0 && typeof target.hp === 'number') {
      target.hp = Math.max(0, target.hp - remaining);
    }
    return cleanAmount;
  }

  _logCombat(message) {
    if (this._combatEngine && typeof this._combatEngine.log === 'function') {
      this._combatEngine.log(message, 'reaction');
    }
  }
}

export function createReactionResolver(options = {}) {
  return new ReactionResolver(options);
}

export default ReactionResolver;
