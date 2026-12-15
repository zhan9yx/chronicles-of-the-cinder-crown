import { composeDialogue } from './NpcKnowledge.js';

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
  if (shelter && ['heavy_rain', 'storm', 'snow_frost'].includes(context.frame?.weather)) {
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

export function decideNpc(npc, context) {
  const { actorId } = npc;
  const { frame, schedule, threatId, skillId } = context;
  const decision = { actorId, kind: 'idle', anchorId: null, destination: null, clip: 'idle', action: null, dialogue: null };
  const step = planNpc(npc, context, context.limits).steps[0];
  if (step === 'defend' && validId(threatId) && validId(skillId)) {
    decision.kind = 'combat';
    decision.clip = 'attack';
    decision.action = {
      commandId: `npc:${frame.tick}:${actorId}`, actorId, skillId, targetIds: [threatId],
      targetPoint: null, simMs: frame.simMs, priority: 100, expectedRevision: frame.revision,
    };
  } else if (step === 'report') {
    decision.kind = 'signal';
    decision.clip = 'call';
  } else if (step === 'gossip') {
    decision.kind = 'talk';
    decision.clip = 'talk';
    decision.dialogue = composeDialogue(npc, context);
  } else if (step === 'trade') {
    decision.kind = 'interact';
    decision.clip = 'trade';
  } else if (['routine', 'return', 'approach', 'shelter', 'flee'].includes(step)) {
    const anchor = step === 'approach' ? context.guardAnchorId
      : step === 'shelter' ? context.shelter?.id
      : step === 'flee' ? context.safeAnchorId : schedule?.locationSlotId;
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
  return decision;
}
