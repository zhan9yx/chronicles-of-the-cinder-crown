// Project after CombatActionPipeline settles. CombatService owns the action,
// including damage, healing and costs. The pipeline still owns part/poise/link.
const id = s => typeof s === 'string' && s.length > 0 && s.trim() === s;
const positive = n => Number.isSafeInteger(n) && n > 0;
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const fields = ['skillId', 'effectId', 'kind', 'amount', 'stackPolicy', 'maxStacks', 'duration'];
const exact = (o, keys) => o && Object.getPrototypeOf(o) === Object.prototype &&
  Object.keys(o).length === keys.length && keys.every(k => Object.hasOwn(o, k));

function definition(row) {
  if (!exact(row, fields)) throw TypeError('Invalid effect fields');
  const { skillId, effectId, kind, amount, stackPolicy, maxStacks, duration } = row;
  // Only timed conditions have a ConditionDelta consumer. The effect ID is
  // the condition ID. Content cannot supply handlers or extra action costs.
  if (!id(skillId) || !id(effectId) || kind !== 'condition' ||
      !Number.isFinite(amount) || amount <= 0 || !positive(maxStacks) ||
      !Number.isFinite(amount * maxStacks) ||
      !(stackPolicy === 'stack' || (stackPolicy === 'refresh' && maxStacks === 1)) ||
      !exact(duration, ['unit', 'value']) || !['simMs', 'round'].includes(duration.unit) ||
      !positive(duration.value)) throw TypeError('Invalid effect definition');
  return Object.freeze({ skillId, effectId, kind, amount, stackPolicy, maxStacks,
    duration: Object.freeze({ unit: duration.unit, value: duration.value }) });
}

// A raw CombatActionResult carries the command on its resolved event. Never
// guess the skill from actionId (opening and sunder share the same action).
function resolvedEvent(result) {
  if (!Array.isArray(result.events)) return null;
  const facts = result.events.filter(e => e?.type === 'combat/action_resolved');
  if (facts.length !== 1) return null;
  const [fact] = facts;
  const { payload, causedByCommandId, sessionId, actorId, revision } = fact;
  if (![fact.eventId, sessionId, causedByCommandId, actorId, result.actionId].every(id) ||
      !positive(revision) || revision !== result.committedRevision ||
      result.actorId !== actorId || payload?.actorId !== actorId ||
      result.actionId !== payload.actionId || payload.totalDamage !== result.totalDamage ||
      (payload.hit !== undefined && payload.hit !== result.hit) ||
      (result.commandId !== undefined && result.commandId !== causedByCommandId) ||
      (result.sessionId !== undefined && result.sessionId !== sessionId) ||
      !Array.isArray(result.targetIds) || !Array.isArray(payload.targetIds) ||
      payload.targetIds.length !== result.targetIds.length ||
      !Array.from(result.targetIds).every((t, i) => id(t) && payload.targetIds[i] === t)) return null;
  return fact;
}

// The service can add and remove the same condition within one resolution.
// Preserve that order and index only the last operation per target and ID.
function conditionIndex(deltas = []) {
  if (!Array.isArray(deltas)) return null;
  const index = new Map();
  for (const delta of deltas) {
    if (!id(delta?.targetId) || !id(delta.conditionId) ||
        !['added', 'refreshed', 'removed'].includes(delta.operation)) return null;
    if (!index.has(delta.targetId)) index.set(delta.targetId, new Map());
    index.get(delta.targetId).set(delta.conditionId, delta.operation);
  }
  return index;
}

// Host snapshots only. Repeated observations must agree, including immunity.
function indexTargets(targets) {
  if (!Array.isArray(targets)) return null;
  const byId = new Map();
  for (const target of targets) {
    if (!id(target?.targetId)) return null;
    const { targetId, hit, immune = false, immunities = [] } = target;
    if ((hit !== undefined && typeof hit !== 'boolean') || typeof immune !== 'boolean' ||
        !Array.isArray(immunities) || !immunities.every(id)) return null;
    const blocked = new Set(immunities);
    const prior = byId.get(targetId);
    if (prior && (prior.hit !== hit || prior.immune !== immune ||
        prior.blocked.size !== blocked.size || immunities.some(k => !prior.blocked.has(k)))) return null;
    byId.set(targetId, { hit, immune, blocked });
  }
  return byId;
}

/**
 * lookupSkill reads the host's compiled HybridSkillCatalog. Pass either
 * HybridEncounter.resolveTurn's result or the settled service receipt with
 * skillId supplied by the pipeline intent. Host targets carry targetId and
 * optional hit, immune and immunities. A proposal is not a confirmed event.
 */
export function compileEffectPlan(rows, lookupSkill) {
  if (!Array.isArray(rows) || typeof lookupSkill !== 'function') throw TypeError('Invalid effect plan');
  const skills = new Map(), rules = new Map();
  for (const input of rows) {
    const row = definition(input);
    const { skillId, effectId } = row;
    if (!skills.has(skillId)) {
      const skill = lookupSkill(skillId);
      if (skill?.skillId !== skillId || !id(skill.actionId)) throw RangeError('Unknown skill ' + skillId);
      skills.set(skillId, { actionId: skill.actionId, effects: new Map() });
    }
    const { effects } = skills.get(skillId);
    if (effects.has(effectId)) throw RangeError('Duplicate effect ' + effectId);
    const prior = rules.get(effectId);
    if (prior && (prior.stackPolicy !== row.stackPolicy || prior.maxStacks !== row.maxStacks ||
        prior.amount !== row.amount)) throw RangeError('Conflicting effect ' + effectId);
    rules.set(effectId, row);
    effects.set(effectId, row);
  }
  for (const entry of skills.values()) {
    entry.effects = [...entry.effects.values()].sort((a, b) => compare(a.effectId, b.effectId));
  }

  function resolve(receipt, targets) {
    const result = receipt?.receipt ?? receipt;
    const timeline = receipt?.timeline;
    if (receipt?.ok !== true || result?.ok !== true || receipt.cancelled || result.cancelled ||
        result.phase === 'CANCELLED' || result.settled === false || result.hit === false ||
        (timeline && (timeline.settled !== true || !['ACTIVE', 'RECOVERY', 'DONE'].includes(timeline.phase))) ||
        !Number.isFinite(result.totalDamage) || result.totalDamage <= 0) return [];
    const skillId = timeline?.skillId ?? result.skillId;
    const skill = skills.get(skillId);
    if (!skill) return [];
    const fact = resolvedEvent(result);
    const conditions = conditionIndex(result.appliedConditions);
    if (!fact || !conditions || skill.actionId !== result.actionId ||
        (result.hit !== undefined && result.hit !== true) ||
        (result.damageRolls !== undefined && (!Array.isArray(result.damageRolls) ||
          !result.damageRolls.some(r => r && !r.immune && Number.isFinite(r.appliedTotal) && r.appliedTotal > 0))) ||
        (timeline && (timeline.commandId !== fact.causedByCommandId ||
          timeline.actorId !== result.actorId || timeline.actionId !== result.actionId ||
          (result.skillId !== undefined && result.skillId !== skillId)))) {
      return { ok: false, reason: 'invalid_receipt' };
    }
    const byId = indexTargets(targets);
    if (!byId) return { ok: false, reason: 'invalid_targets' };
    const ids = [...new Set(result.targetIds)].sort();
    const proposals = [];
    for (const targetId of ids) {
      const target = byId.get(targetId);
      if (!target || target.immune || target.hit === false) continue;
      // Aggregate damage cannot identify the victims of an area action.
      // A matching added/refreshed condition is also target-specific evidence.
      for (const rule of skill.effects) {
        const operation = conditions.get(targetId)?.get(rule.effectId);
        if (target.blocked.has(rule.effectId) || target.blocked.has(rule.kind) || operation === 'removed') continue;
        if (ids.length > 1 && target.hit !== true && operation !== 'added' && operation !== 'refreshed') continue;
        proposals.push(Object.freeze({ sessionId: fact.sessionId, commandId: fact.causedByCommandId,
          targetId, ...rule }));
      }
    }
    return proposals;
  }
  return Object.freeze({ resolve });
}
