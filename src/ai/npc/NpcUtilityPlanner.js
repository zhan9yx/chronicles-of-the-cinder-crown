import { composeDialogue } from './NpcKnowledge.js';
import {
  buildActorSubject,
  chooseIntent,
  deriveActorValues,
  toDecisionFrame,
  toEntityKey,
} from '../DecisionPolicy.js';

const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const validId = id => typeof id === 'string' && !!id.trim();

export function rankGoals(npc, context) {
  const { schedule, threatId, reportId, shelter, trade, gossip, courage = 0.5 } = context;
  const danger = validId(threatId) && npc.stance === 'HOSTILE';
  const goals = [{ goalId: 'idle', score: 0 }];
  if (danger || npc.stance === 'FLEE') {
    goals.push({ goalId: danger && courage >= 0.35 && validId(context.skillId) ? 'defend' : 'flee', score: 100 });
  }
  if (reportId) goals.push({ goalId: 'report', score: 90 });
  const coldExposure = context.self?.values?.coldExposure ?? context.values?.coldExposure ?? 0;
  const heatExposure = context.self?.values?.heatExposure ?? context.values?.heatExposure ?? 0;
  const envRain = context.environment?.rain01 ?? 0;
  const harshWeather = ['heavy_rain', 'storm', 'snow_frost'].includes(context.frame?.weather)
    || envRain >= 0.35 || coldExposure >= 0.5 || heatExposure >= 0.5;
  if (shelter && harshWeather) {
    goals.push({ goalId: 'shelter', score: 80 });
  }
  if (trade && schedule?.availableForInteraction !== false) goals.push({ goalId: 'trade', score: 60 });
  if (gossip && schedule?.availableForInteraction !== false) goals.push({ goalId: 'gossip', score: 40 });
  if (schedule?.locationSlotId) goals.push({ goalId: 'routine', score: schedule.isWorking ? 50 : 20 });
  return goals.sort((a, b) => b.score - a.score || compare(a.goalId, b.goalId));
}

// Actions are symbolic { id, requires, add, remove }. Facts live only in a search node.
// In particular, planning "report" cannot open a bounty or mark a journey complete.
function defaults(goalId, context) {
  if (goalId === 'report' && context.guardAnchorId) {
    return [
      { id: 'approach', add: ['atGuard'] },
      { id: 'report', requires: ['atGuard'], add: ['reported'] },
      { id: 'return', requires: ['reported'], add: ['report'] },
    ];
  }
  return [{ id: goalId, add: [goalId] }];
}

export function planNpc(npc, context, { maxDepth = 5, maxNodes = 48 } = {}) {
  const goal = context.goalId ?? rankGoals(npc, context)[0].goalId;
  // Routine residents have a single unconditional operator. Avoid a queue and
  // fact-set allocations for each resident on every simulation step.
  if (!context.actions && !(goal === 'report' && context.guardAnchorId)) {
    return { steps: [goal], expanded: 0 };
  }
  const actions = [...(context.actions ?? defaults(goal, context))].sort((a, b) => compare(a.id, b.id));
  const initial = new Set(context.state ?? []);
  const key = facts => JSON.stringify([...facts].sort());
  const seen = new Set([key(initial)]);
  const queue = [{ facts: initial, steps: [] }];
  const applicable = (a, facts) => (a.requires ?? []).every(f => facts.has(f));
  const fallback = actions.find(a => applicable(a, initial))?.id ?? 'idle';
  const limit = Number.isInteger(maxNodes) ? Math.min(256, Math.max(0, maxNodes)) : 0;
  const depth = Number.isInteger(maxDepth) ? Math.min(16, maxDepth) : 0;
  let expanded = 0;
  while (expanded < queue.length && expanded < limit) {
    const { facts, steps } = queue[expanded++];
    if (steps.length >= depth) continue;
    for (const action of actions) {
      if (!applicable(action, facts)) continue;
      const next = new Set(facts);
      for (const f of action.remove ?? []) next.delete(f);
      for (const f of action.add ?? []) next.add(f);
      const path = [...steps, action.id];
      if (next.has(goal)) return { steps: path, expanded };
      const signature = key(next);
      if (queue.length >= limit || seen.has(signature)) continue;
      seen.add(signature);
      queue.push({ facts: next, steps: path });
    }
  }
  return { steps: [fallback], expanded };
}

function hasActiveAdverseFact(known, targetKey, gameSec) {
  if (!targetKey || !Array.isArray(known)) return false;
  for (let i = 0; i < known.length; i += 1) {
    const k = known[i];
    if (!k || k.key !== targetKey) continue;
    if (typeof k.observedAt === 'number' && k.observedAt > gameSec) continue;
    if (k.expiresAt !== null && typeof k.expiresAt === 'number' && gameSec >= k.expiresAt) continue;
    if (k.role === 'loser' ||
        (k.role === 'witness' && k.outcome !== 'shared' && k.relation !== 'ally' && k.kind !== 'share') ||
        ['hostile', 'rival', 'wary'].includes(k.relation) ||
        (typeof k.valence === 'number' && k.valence < 0)) {
      return true;
    }
  }
  return false;
}

function buildGoalCandidates(npc, context, targetKey, known, dFrame, hasExplicitPolicy) {
  const { schedule, threatId, reportId, skillId, trade, gossip } = context;
  const allyCount = Number.isFinite(context.allyCount) ? Math.max(0, context.allyCount) : 0;
  const ranked = rankGoals(npc, context);
  const byId = new Map();
  const push = (id, verb, score, features) => {
    if (!byId.has(id)) byId.set(id, { id, verb, targetKey: id === 'idle' || id === 'routine' || id === 'shelter' ? null : targetKey, score, features });
  };
  for (const g of ranked) {
    if (g.goalId === 'defend') push('defend', 'defend', g.score, { conflict: 1, risk: 0.7, allyCount });
    else if (g.goalId === 'flee') push('flee', 'flee', g.score, { yield: 1, restful: 0.5 });
    else if (g.goalId === 'report') push('report', 'report', g.score, { alert: 1, allyCount: Math.max(1, allyCount) });
    else if (g.goalId === 'shelter') push('shelter', 'shelter', g.score, { shelter: 1, restful: 0.8 });
    else if (g.goalId === 'trade') push('trade', 'trade', g.score, { share: 1, allyCount });
    else if (g.goalId === 'gossip') push('gossip', 'gossip', g.score, { share: 1, allyCount: Math.max(1, allyCount) });
    else if (g.goalId === 'routine') push('routine', 'routine', g.score, { active: schedule?.isWorking ? 0.5 : 0 });
    else push('idle', 'idle', g.score, {});
  }
  if (hasExplicitPolicy && validId(threatId) && npc.stance === 'HOSTILE' && validId(skillId)) {
    if (byId.has('defend') && !byId.has('flee')) {
      byId.get('defend').score = 100.5;
      push('flee', 'flee', 99.5, { yield: 1, restful: 0.5 });
    } else if (byId.has('flee') && !byId.has('defend') && (context.values?.boldness !== undefined || context.self?.values?.boldness !== undefined)) {
      byId.get('flee').score = 99.5;
      push('defend', 'defend', 100.5, { conflict: 1, risk: 0.7, allyCount });
    }
  }
  if (hasExplicitPolicy && (trade || gossip) && hasActiveAdverseFact(known, targetKey, dFrame.gameSec)) {
    const socialScore = trade ? 60 : 40;
    push('yield', 'yield', socialScore, { yield: 1 });
    if (!reportId) push('warn', 'warn', socialScore, { alert: 1, allyCount: Math.max(1, allyCount) });
    push('confront', 'confront', socialScore, { conflict: 1, risk: 0.7 });
  }
  return [...byId.values()];
}

export function decideNpc(npc, context) {
  const { actorId } = npc;
  const { frame, schedule, threatId, skillId } = context;
  const decision = { actorId, kind: 'idle', anchorId: null, destination: null, clip: 'idle', action: null, dialogue: null };
  const hasExplicitPolicy = Boolean(
    Array.isArray(context.candidates) ||
    context.self ||
    context.values ||
    (Array.isArray(context.known) && context.known.length > 0) ||
    context.environment ||
    typeof context.roll === 'function' ||
    context.includeIntent === true
  );
  const usePolicy = !context.goalId && (hasExplicitPolicy || typeof context.temperamentTag === 'string');

  let step;
  let intent = undefined;
  if (usePolicy) {
    const worldId = validId(context.worldId) ? context.worldId : (validId(frame?.worldId) ? frame.worldId : 'local');
    const dFrame = toDecisionFrame(frame);
    const known = Array.isArray(context.known) ? context.known : [];
    const self = context.self ?? buildActorSubject({
      worldId, actorId, kind: 'actor',
      tags: Array.isArray(context.tags) ? context.tags : ['diurnal'],
      values: deriveActorValues({
        temperamentTag: context.temperamentTag,
        boldness: Number.isFinite(context.courage) ? context.courage : undefined,
        intelligence: Number.isFinite(context.intelligence) ? context.intelligence : undefined,
      }, context.values ?? null),
    });
    const rawTarget = validId(context.targetKey) ? context.targetKey
      : (validId(context.partnerId) ? toEntityKey(worldId, 'actor', context.partnerId)
      : (validId(threatId) ? toEntityKey(worldId, 'actor', threatId) : null));
    const candidates = Array.isArray(context.candidates)
      ? context.candidates
      : buildGoalCandidates(npc, context, rawTarget, known, dFrame, hasExplicitPolicy);
    const chosen = self && self.ok !== false
      ? chooseIntent({ self, known, candidates, frame: dFrame, roll: context.roll })
      : null;
    if (chosen === null && Array.isArray(context.candidates)) {
      return { ...decision, intent: null };
    }
    if (chosen && chosen.ok !== false) {
      const orig = candidates.find(c => c.id === chosen.id);
      if (orig) {
        step = planNpc(npc, { ...context, goalId: orig.verb }, context.limits).steps[0];
        if (hasExplicitPolicy) {
          intent = { id: chosen.id, verb: orig.verb, targetKey: orig.targetKey, reasons: [...chosen.reasons] };
        }
      }
    }
  }
  if (step === undefined) {
    step = planNpc(npc, context, context.limits).steps[0];
  }

  if ((step === 'defend' || (step === 'confront' && npc.stance === 'HOSTILE')) && validId(threatId) && validId(skillId)) {
    decision.kind = 'combat';
    decision.clip = 'attack';
    decision.action = {
      commandId: `npc:${frame.tick}:${actorId}`, actorId, skillId, targetIds: [threatId],
      targetPoint: null, simMs: frame.simMs, priority: 100, expectedRevision: frame.revision,
    };
  } else if (step === 'report' || step === 'warn' || step === 'confront') {
    decision.kind = 'signal';
    decision.clip = 'call';
  } else if (step === 'gossip') {
    decision.kind = 'talk';
    decision.clip = 'talk';
    decision.dialogue = composeDialogue(npc, context);
  } else if (step === 'trade' || step === 'cooperate' || step === 'share_food') {
    decision.kind = 'interact';
    decision.clip = step === 'trade' || context.trade ? 'trade' : 'talk';
  } else if (step === 'contest_food' || step === 'grab') {
    decision.kind = 'interact';
    decision.clip = 'idle';
  } else if (['routine', 'return', 'approach', 'shelter', 'flee', 'yield'].includes(step)) {
    const anchor = step === 'approach' ? context.guardAnchorId
      : step === 'shelter' ? context.shelter?.id
      : (step === 'flee' || step === 'yield') ? context.safeAnchorId : schedule?.locationSlotId;
    if (validId(anchor)) {
      decision.anchorId = anchor;
      const here = context.currentAnchorId === anchor;
      decision.kind = here ? 'interact' : 'move';
      decision.clip = here ? schedule?.activityTag ?? 'idle' : step === 'flee' ? 'run' : 'walk';
      const pos = context.anchors?.find(a => a.id === anchor)?.pos;
      if (!here && pos && [pos.x, pos.y, pos.z].every(Number.isFinite)) {
        decision.destination = { x: pos.x, y: pos.y, z: pos.z };
      }
    } else if (step === 'flee') {
      decision.kind = 'signal';
      decision.clip = 'call';
    }
  }
  if (intent !== undefined) decision.intent = intent;
  return decision;
}
