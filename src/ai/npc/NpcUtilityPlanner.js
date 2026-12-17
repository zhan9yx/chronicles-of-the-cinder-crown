import { composeDialogue } from './NpcKnowledge.js';
import { decisionSelf } from '../ActorDisposition.js';
import {
  chooseIntent,
  toDecisionFrame,
  toEntityKey,
} from '../DecisionPolicy.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const HEARSAY_ROLES = new Set(['hearsay', 'rumor', 'secondhand']);
const DIRECT_ADVERSE_ROLES = new Set(['victim', 'loser', 'witness']);
const ADVERSE_RELATIONS = new Set(['hostile', 'rival', 'wary']);
const DEFAULT_MAX_DEPTH = 5;
const DEFAULT_MAX_NODES = 48;
const DEFAULT_MAX_PATH_NODES = 180;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const validId = id => typeof id === 'string' && id.length > 0 && id.trim().length > 0;
const validTrimmed = id => typeof id === 'string' && id.length > 0 && id.trim() === id;
const safeInt = value => typeof value === 'number' && Number.isSafeInteger(value);

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, value: undefined };
  return { ok: true, value: desc.value };
}

function readPlain(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[k] = desc.value;
  }
  return out;
}

function readPosition(raw) {
  const p = readPlain(raw);
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) return null;
  return { x: p.x === 0 ? 0 : p.x, y: p.y === 0 ? 0 : p.y, z: p.z === 0 ? 0 : p.z };
}

function parseCanonicalKey(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw[0] !== '[' || raw[raw.length - 1] !== ']') return null;
  try {
    const parts = JSON.parse(raw);
    if (!Array.isArray(parts) || parts.length !== 3 || !parts.every(validTrimmed)) return null;
    if (JSON.stringify(parts) !== raw) return null;
    return { worldId: parts[0], kind: parts[1], id: parts[2] };
  } catch {
    return null;
  }
}

function inferWorldId(actorId, context, frame, effectiveRaw) {
  if (validTrimmed(context.worldId)) return context.worldId;
  if (validTrimmed(frame?.worldId)) return frame.worldId;
  const effKey = readOwnData(effectiveRaw, 'key');
  if (effKey.ok && typeof effKey.value === 'string') {
    const parsed = parseCanonicalKey(effKey.value);
    if (parsed && parsed.id === actorId) return parsed.worldId;
  }
  return 'local';
}

function readResidentsFlag(source) {
  const direct = readOwnData(source, 'residentsEnabled');
  if (direct.ok && typeof direct.value === 'boolean') return direct.value;
  const seed = readOwnData(source, 'seed');
  if (seed.ok && seed.value && typeof seed.value === 'object') {
    const res = readOwnData(seed.value, 'residents');
    if (res.ok && typeof res.value === 'boolean') return res.value;
  }
  return undefined;
}

function isValidChoiceResult(chosen) {
  return chosen === null || (typeof chosen === 'object' && !Array.isArray(chosen)
    && (chosen.ok === false || (validId(chosen.id) && Array.isArray(chosen.reasons))));
}

function invokeChooseIntent(context, input) {
  const desc = readOwnData(context, 'chooseIntent');
  const selector = desc.ok && typeof desc.value === 'function' ? desc.value : chooseIntent;
  if (selector === chooseIntent) return chooseIntent(input);
  try {
    const result = selector(input);
    if (isValidChoiceResult(result)) return result;
  } catch {
    // Isolate observer/wrapper failures and preserve the authoritative decision.
  }
  return chooseIntent(input);
}

function readExposure(context, field) {
  const fromSelf = readOwnData(readOwnData(context.self, 'values').value, field);
  if (fromSelf.ok && Number.isFinite(fromSelf.value)) return fromSelf.value;
  if (readResidentsFlag(context) !== false) {
    const fromEff = readOwnData(readOwnData(context.effective, 'values').value, field);
    if (fromEff.ok && Number.isFinite(fromEff.value)) return fromEff.value;
  }
  const fromValues = readOwnData(context.values, field);
  if (fromValues.ok && Number.isFinite(fromValues.value)) return fromValues.value;
  return 0;
}

function readCourage(context) {
  const fromSelf = readOwnData(readOwnData(context.self, 'values').value, 'boldness');
  if (fromSelf.ok && Number.isFinite(fromSelf.value)) return fromSelf.value;
  return Number.isFinite(context.courage) ? context.courage : 0.5;
}

function hasExplicitBoldness(context) {
  if (readOwnData(context.values, 'boldness').value !== undefined) return true;
  if (readOwnData(readOwnData(context.self, 'values').value, 'boldness').value !== undefined) return true;
  if (readResidentsFlag(context) !== false && readOwnData(readOwnData(context.effective, 'values').value, 'boldness').value !== undefined) return true;
  return false;
}

export function rankGoals(npc, context) {
  const { schedule, threatId, reportId, shelter, trade, gossip, relayTarget, interrupt } = context;
  const courage = readCourage(context);
  const danger = validId(threatId) && npc.stance === 'HOSTILE';
  const goals = [{ goalId: 'idle', score: 0 }];
  if (danger || npc.stance === 'FLEE') {
    goals.push({ goalId: danger && courage >= 0.35 && validId(context.skillId) ? 'defend' : 'flee', score: 100 });
  }
  if (reportId) goals.push({ goalId: 'report', score: 90 });
  const coldExposure = readExposure(context, 'coldExposure');
  const heatExposure = readExposure(context, 'heatExposure');
  const envRain = Number.isFinite(context.environment?.rain01) ? context.environment.rain01 : 0;
  const harshWeather = ['heavy_rain', 'storm', 'snow_frost'].includes(context.frame?.weather)
    || envRain >= 0.35 || coldExposure >= 0.5 || heatExposure >= 0.5;
  if (shelter && shelter.reachable !== false && harshWeather) {
    goals.push({ goalId: 'shelter', score: 80 });
  }
  const residentsDisabled = readResidentsFlag(context) === false;
  if (!residentsDisabled && interrupt?.kind === 'investigate' && (validId(interrupt.anchorId) || readPosition(interrupt.location))) {
    goals.push({ goalId: 'investigate', score: 75 });
  }
  if (!residentsDisabled && relayTarget && validId(relayTarget.actorId) && (relayTarget.inPerson === true || relayTarget.reachable !== false)) {
    goals.push({ goalId: 'relay', score: 70 });
  }
  if (trade && schedule?.availableForInteraction !== false) goals.push({ goalId: 'trade', score: 60 });
  if (gossip && schedule?.availableForInteraction !== false) goals.push({ goalId: 'gossip', score: 40 });
  if (schedule?.locationSlotId) goals.push({ goalId: 'routine', score: schedule.isWorking ? 50 : 20 });
  return goals.sort((a, b) => b.score - a.score || compareCodePoint(a.goalId, b.goalId));
}

// Actions are symbolic { id, requires, add, remove }. Facts live only in a search node.
// In particular, planning "report" or "relay" cannot open a bounty or mark a journey complete.
function defaults(goalId, context) {
  if (goalId === 'report' && validId(context.guardAnchorId)) {
    return [
      { id: 'approach', add: ['atGuard'] },
      { id: 'report', requires: ['atGuard'], add: ['reported'] },
      { id: 'return', requires: ['reported'], add: ['report'] },
    ];
  }
  if (goalId === 'relay' && context.relayTarget
      && (validId(context.relayTarget.anchorId) || readPosition(context.relayTarget.pos) || context.relayTarget.inPerson === true)) {
    return [
      { id: 'approach_relay', add: ['atRelay'] },
      { id: 'relay', requires: ['atRelay'], add: ['relayed'] },
      { id: 'return', requires: ['relayed'], add: ['relay'] },
    ];
  }
  return [{ id: goalId, add: [goalId] }];
}

function needsSearch(goal, context) {
  if (context.actions) return true;
  if (goal === 'report' && validId(context.guardAnchorId)) return true;
  if (goal === 'relay' && context.relayTarget
      && (validId(context.relayTarget.anchorId) || readPosition(context.relayTarget.pos) || context.relayTarget.inPerson === true)) {
    return true;
  }
  return false;
}

export function planNpc(npc, context, { maxDepth = DEFAULT_MAX_DEPTH, maxNodes = DEFAULT_MAX_NODES } = {}) {
  const goal = context.goalId ?? rankGoals(npc, context)[0].goalId;
  // Routine residents have a single unconditional operator. Avoid a queue and
  // fact-set allocations for each resident on every simulation step.
  if (!needsSearch(goal, context)) {
    return { steps: [goal], expanded: 0 };
  }
  const actions = [...(context.actions ?? defaults(goal, context))].sort((a, b) => compareCodePoint(a.id, b.id));
  const initial = new Set(context.state ?? []);
  if (!context.actions && readResidentsFlag(context) !== false) {
    if (goal === 'report' && validId(context.guardAnchorId)
        && context.currentAnchorId === context.guardAnchorId && !initial.has('reported')) {
      initial.add('atGuard');
    }
    if (goal === 'relay' && context.relayTarget && !initial.has('relayed')
        && (context.relayTarget.inPerson === true
          || (validId(context.relayTarget.anchorId) && context.currentAnchorId === context.relayTarget.anchorId))) {
      initial.add('atRelay');
    }
  }
  const key = facts => JSON.stringify([...facts].sort(compareCodePoint));
  const seen = new Set([key(initial)]);
  const queue = [{ facts: initial, steps: [] }];
  const applicable = (a, facts) => (a.requires ?? []).every(f => facts.has(f));
  const fallback = actions.find(a => applicable(a, initial))?.id ?? 'idle';
  const limit = Number.isInteger(maxNodes) ? Math.min(256, Math.max(0, maxNodes)) : 0;
  const depth = Number.isInteger(maxDepth) ? Math.min(16, Math.max(0, maxDepth)) : 0;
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

function summarizeAdverseFacts(known, targetKey, gameSec) {
  if (!targetKey || !Array.isArray(known)) return { adverse: false, direct: false, hearsayOnly: false };
  let latestAdverseAt = -1;
  let latestDirectAt = -1;
  let latestTruceAt = -1;
  for (let i = 0; i < known.length; i += 1) {
    const k = known[i];
    if (!k || k.key !== targetKey) continue;
    const obsAt = typeof k.observedAt === 'number' ? k.observedAt : 0;
    if (obsAt > gameSec) continue;
    if (k.expiresAt !== null && typeof k.expiresAt === 'number' && gameSec >= k.expiresAt) continue;
    if (k.kind === 'truce' || k.outcome === 'reconciled') {
      if (obsAt > latestTruceAt) latestTruceAt = obsAt;
      continue;
    }
    const isHearsay = HEARSAY_ROLES.has(k.role);
    const isAdverse = k.role === 'loser' || k.role === 'victim'
      || (k.role === 'witness' && k.outcome !== 'shared' && k.relation !== 'ally' && k.kind !== 'share')
      || ADVERSE_RELATIONS.has(k.relation)
      || (typeof k.valence === 'number' && k.valence < 0);
    if (!isAdverse) continue;
    if (obsAt > latestAdverseAt) latestAdverseAt = obsAt;
    if (!isHearsay && (DIRECT_ADVERSE_ROLES.has(k.role) || k.relation === 'hostile' || (typeof k.valence === 'number' && k.valence < 0))) {
      if (obsAt > latestDirectAt) latestDirectAt = obsAt;
    }
  }
  if (latestAdverseAt < 0 || latestTruceAt >= latestAdverseAt) {
    return { adverse: false, direct: false, hearsayOnly: false };
  }
  const direct = latestDirectAt >= 0 && latestDirectAt > latestTruceAt;
  return { adverse: true, direct, hearsayOnly: !direct };
}

function buildGoalCandidates(npc, context, targetKey, known, dFrame, hasExplicitPolicy) {
  const { schedule, threatId, reportId, skillId, trade, gossip } = context;
  const allyCount = Number.isFinite(context.allyCount) ? Math.max(0, context.allyCount) : 0;
  const ranked = rankGoals(npc, context);
  const byId = new Map();
  const nullTargetIds = new Set(['idle', 'routine', 'shelter', 'investigate', 'relay']);
  const push = (id, verb, score, features) => {
    if (!byId.has(id)) {
      byId.set(id, { id, verb, targetKey: nullTargetIds.has(id) ? null : targetKey, score, features });
    }
  };
  for (const g of ranked) {
    if (g.goalId === 'defend') push('defend', 'defend', g.score, { conflict: 1, risk: 0.7, allyCount });
    else if (g.goalId === 'flee') push('flee', 'flee', g.score, { yield: 1, restful: 0.5 });
    else if (g.goalId === 'report') push('report', 'report', g.score, { alert: 1, allyCount: Math.max(1, allyCount) });
    else if (g.goalId === 'shelter') push('shelter', 'shelter', g.score, { shelter: 1, restful: 0.8 });
    else if (g.goalId === 'investigate') push('investigate', 'investigate', g.score, { alert: 0.5, active: 0.5 });
    else if (g.goalId === 'relay') push('relay', 'relay', g.score, { share: 0.6, alert: 0.6, allyCount: Math.max(1, allyCount) });
    else if (g.goalId === 'trade') push('trade', 'trade', g.score, { share: 1, allyCount });
    else if (g.goalId === 'gossip') push('gossip', 'gossip', g.score, { share: 1, allyCount: Math.max(1, allyCount) });
    else if (g.goalId === 'routine') push('routine', 'routine', g.score, { active: schedule?.isWorking ? 0.5 : 0 });
    else push('idle', 'idle', g.score, {});
  }
  if (hasExplicitPolicy && validId(threatId) && npc.stance === 'HOSTILE' && validId(skillId)) {
    if (byId.has('defend') && !byId.has('flee')) {
      byId.get('defend').score = 100.5;
      push('flee', 'flee', 99.5, { yield: 1, restful: 0.5 });
    } else if (byId.has('flee') && !byId.has('defend') && hasExplicitBoldness(context)) {
      byId.get('flee').score = 99.5;
      push('defend', 'defend', 100.5, { conflict: 1, risk: 0.7, allyCount });
    }
  }
  if (hasExplicitPolicy && (trade || gossip)) {
    const adverse = summarizeAdverseFacts(known, targetKey, dFrame.gameSec);
    if (adverse.adverse) {
      const socialScore = trade ? 60 : 40;
      push('yield', 'yield', socialScore, { yield: 1 });
      if (!reportId) push('warn', 'warn', socialScore, { alert: 1, allyCount: Math.max(1, allyCount) });
      // Hearsay only prompts vigilance or caution, never confrontation.
      if (adverse.direct) push('confront', 'confront', socialScore, { conflict: 1, risk: 0.7 });
    }
  }
  return [...byId.values()];
}

function buildBaseDescriptor(actorId, worldId, context) {
  const tags = Array.isArray(context.tags) ? context.tags : ['diurnal'];
  let values;
  if (context.values !== undefined) {
    const plainValues = readPlain(context.values);
    if (!plainValues) {
      // Forward malformed values unchanged so decisionSelf rejects without invoking getters.
      values = context.values;
    } else {
      values = { ...plainValues };
    }
  } else {
    values = {};
  }
  if (values && typeof values === 'object' && Object.getPrototypeOf(values) === Object.prototype) {
    if (Number.isFinite(context.courage) && !hasOwn(values, 'boldness')) values.boldness = context.courage;
    if (Number.isFinite(context.boldness) && !hasOwn(values, 'boldness')) values.boldness = context.boldness;
    if (Number.isFinite(context.intelligence) && !hasOwn(values, 'intelligence')) values.intelligence = context.intelligence;
    if (Number.isFinite(context.sociability) && !hasOwn(values, 'sociability')) values.sociability = context.sociability;
    if (Number.isFinite(context.hunger) && !hasOwn(values, 'hunger')) values.hunger = context.hunger;
    if (Number.isFinite(context.morale) && !hasOwn(values, 'morale')) values.morale = context.morale;
  }
  const base = { worldId, id: actorId, kind: 'actor', tags, values };
  if (context.temperamentTag !== undefined) base.temperamentTag = context.temperamentTag;
  if (context.professionId !== undefined) base.professionId = context.professionId;
  if (context.family !== undefined) base.family = context.family;
  if (context.overrides !== undefined) base.overrides = context.overrides;
  return base;
}

function makeRevalidate(context, schedule, interrupt) {
  return {
    expectedRevision: Number.isSafeInteger(context.frame?.revision) ? context.frame.revision : 0,
    spatialRevision: safeInt(context.spatialRevision) ? context.spatialRevision : null,
    shiftSlotId: validId(schedule?.locationSlotId) ? schedule.locationSlotId : null,
    domainId: safeInt(context.domainId) ? context.domainId : null,
    floorId: safeInt(context.floorId) ? context.floorId : null,
    expiresAt: interrupt && Number.isFinite(interrupt.expiresAt) ? interrupt.expiresAt : null,
  };
}

function makeInterruptSummary(interrupt) {
  if (!interrupt || typeof interrupt !== 'object' || !validId(interrupt.kind)) return null;
  return {
    kind: interrupt.kind,
    eventId: validId(interrupt.eventId) ? interrupt.eventId : null,
    reportId: validId(interrupt.reportId) ? interrupt.reportId : null,
    startedAt: Number.isFinite(interrupt.startedAt) ? interrupt.startedAt : 0,
    expiresAt: Number.isFinite(interrupt.expiresAt) ? interrupt.expiresAt : null,
  };
}

function resolveMaxPathNodes(context) {
  const raw = context.maxPathNodes ?? context.budget?.maxPathNodes ?? DEFAULT_MAX_PATH_NODES;
  if (!Number.isSafeInteger(raw) || raw < 1) return DEFAULT_MAX_PATH_NODES;
  return Math.min(DEFAULT_MAX_PATH_NODES, raw);
}

function makeRejectedDecision(decision, goal, context, schedule, code, reason, reasonZh, wantsExecution, hasExplicitPolicy) {
  const out = { ...decision };
  if (hasExplicitPolicy) out.intent = null;
  if (wantsExecution) {
    out.execution = {
      phase: 'rejected',
      goal,
      step: 'idle',
      planSteps: ['idle'],
      expanded: 0,
      move: null,
      arrival: null,
      signal: null,
      rejection: { code, ...(reason ? { reason } : {}), reasonZh },
      interrupt: makeInterruptSummary(context.interrupt),
      revalidate: makeRevalidate(context, schedule, context.interrupt),
    };
  }
  return out;
}

export function decideNpc(npc, context) {
  const { actorId } = npc;
  const { frame, schedule, threatId, skillId } = context;
  const decision = { actorId, kind: 'idle', anchorId: null, destination: null, clip: 'idle', action: null, dialogue: null };
  const residentsFlag = readResidentsFlag(context);
  const residentsDisabled = residentsFlag === false;
  const hasExplicitPolicy = Boolean(
    Array.isArray(context.candidates) ||
    context.self !== undefined ||
    (!residentsDisabled && context.effective !== undefined) ||
    context.values !== undefined ||
    (Array.isArray(context.known) && context.known.length > 0) ||
    context.environment !== undefined ||
    typeof context.roll === 'function' ||
    context.includeIntent === true
  );
  const hasExecutionContext = !residentsDisabled && context.includeExecution !== false && (
    context.includeExecution === true ||
    (residentsFlag === true && Boolean(
      context.effective !== undefined ||
      context.interrupt ||
      context.relayTarget ||
      context.pathBlocked === true ||
      context.deferred === true ||
      context.spatialRevision !== undefined ||
      context.domainId !== undefined ||
      context.floorId !== undefined ||
      context.reachable === false ||
      context.guardReachable === false ||
      context.maxPathNodes !== undefined
    ))
  );
  const usePolicy = !context.goalId && (
    hasExplicitPolicy ||
    typeof context.temperamentTag === 'string' ||
    (!residentsDisabled && typeof context.professionId === 'string')
  );

  let plan = null;
  let goal = context.goalId ?? null;
  let intent = undefined;
  let synthesizedSelf = null;

  if (usePolicy) {
    if (!residentsDisabled && context.effective !== undefined && context.effective !== null
        && context.self !== undefined && context.self !== null) {
      const ek = readOwnData(context.effective, 'key');
      const sk = readOwnData(context.self, 'key');
      if (!ek.ok || !sk.ok || (ek.value !== undefined && sk.value !== undefined && ek.value !== sk.value)) {
        return makeRejectedDecision(
          decision, 'idle', context, schedule,
          'INVALID_SUBJECT', 'subject_mismatch', '主体状态不一致，暂缓行动。',
          hasExecutionContext, hasExplicitPolicy,
        );
      }
    }
    const effectiveRaw = !residentsDisabled && context.effective !== undefined ? context.effective : context.self;
    const worldId = inferWorldId(actorId, context, frame, effectiveRaw);
    const dFrame = toDecisionFrame(frame);
    const known = Array.isArray(context.known) ? context.known : [];
    const base = buildBaseDescriptor(actorId, worldId, context);
    const dsInput = { base, frame: dFrame };
    if (effectiveRaw !== undefined && effectiveRaw !== null) dsInput.effective = effectiveRaw;
    if (known.length > 0) dsInput.known = known;
    synthesizedSelf = decisionSelf(dsInput);
    if (!synthesizedSelf || synthesizedSelf.ok === false) {
      return makeRejectedDecision(
        decision, 'idle', context, schedule,
        'INVALID_SUBJECT', synthesizedSelf?.reason ?? 'invalid_self', '主体状态无效，暂缓行动。',
        hasExecutionContext, hasExplicitPolicy,
      );
    }

    const planCtx = { ...context, self: synthesizedSelf };
    const rawTarget = validId(context.targetKey) ? context.targetKey
      : (validId(context.partnerId) ? toEntityKey(worldId, 'actor', context.partnerId)
      : (validId(threatId) ? toEntityKey(worldId, 'actor', threatId) : null));
    const candidates = Array.isArray(context.candidates)
      ? context.candidates
      : buildGoalCandidates(npc, planCtx, rawTarget, known, dFrame, hasExplicitPolicy);
    const chosen = invokeChooseIntent(context, { self: synthesizedSelf, known, candidates, frame: dFrame, roll: context.roll });
    if (chosen === null) {
      if (Array.isArray(context.candidates) || hasExecutionContext) {
        const out = { ...decision };
        if (hasExplicitPolicy) out.intent = null;
        if (hasExecutionContext) {
          out.execution = {
            phase: 'idle',
            goal: 'idle',
            step: 'idle',
            planSteps: ['idle'],
            expanded: 0,
            move: null,
            arrival: null,
            signal: null,
            rejection: null,
            interrupt: makeInterruptSummary(context.interrupt),
            revalidate: makeRevalidate(context, schedule, context.interrupt),
          };
        }
        return out;
      }
    } else if (chosen.ok === false) {
      return makeRejectedDecision(
        decision, 'idle', context, schedule,
        'INVALID_INTENT', chosen.reason, '决策输入无效，暂缓行动。',
        hasExecutionContext, hasExplicitPolicy,
      );
    } else {
      const orig = candidates.find(c => c.id === chosen.id);
      if (orig) {
        goal = orig.verb;
        plan = planNpc(npc, { ...planCtx, goalId: orig.verb }, context.limits);
        if (hasExplicitPolicy) {
          intent = { id: chosen.id, verb: orig.verb, targetKey: orig.targetKey, reasons: [...chosen.reasons] };
        }
      }
    }
  }

  if (plan === null) {
    const planCtx = synthesizedSelf ? { ...context, self: synthesizedSelf } : context;
    goal = goal ?? rankGoals(npc, planCtx)[0].goalId;
    plan = planNpc(npc, { ...planCtx, goalId: goal }, context.limits);
  }
  const step = plan.steps[0];
  const execution = hasExecutionContext ? {
    phase: 'idle',
    goal: goal ?? step,
    step,
    planSteps: [...plan.steps],
    expanded: plan.expanded,
    move: null,
    arrival: null,
    signal: null,
    rejection: null,
    interrupt: makeInterruptSummary(context.interrupt),
    revalidate: makeRevalidate(context, schedule, context.interrupt),
  } : null;

  if ((step === 'defend' || (step === 'confront' && npc.stance === 'HOSTILE')) && validId(threatId) && validId(skillId)) {
    decision.kind = 'combat';
    decision.clip = 'attack';
    decision.action = {
      commandId: `npc:${frame.tick}:${actorId}`,
      actorId,
      skillId,
      targetIds: [threatId],
      targetPoint: null,
      simMs: frame.simMs,
      priority: 100,
      expectedRevision: frame.revision,
    };
    if (execution) execution.phase = 'combat';
  } else if (step === 'report') {
    const atGuard = Boolean(
      context.state?.includes('atGuard')
      || (validId(context.guardAnchorId) && context.currentAnchorId === context.guardAnchorId)
      || (!validId(context.guardAnchorId) && validId(context.guardId)),
    );
    const hasGuardTarget = validId(context.guardAnchorId) || validId(context.guardId);
    decision.kind = 'signal';
    decision.clip = 'call';
    if (!residentsDisabled && validId(context.guardAnchorId)) decision.anchorId = context.guardAnchorId;
    if (execution) {
      execution.phase = hasGuardTarget ? 'signal' : 'rejected';
      if (atGuard && validId(context.guardAnchorId)) {
        execution.arrival = {
          anchorId: context.guardAnchorId,
          activityTag: 'report',
          verified: true,
          shiftSlotId: validId(schedule?.locationSlotId) ? schedule.locationSlotId : null,
        };
      }
      execution.signal = hasGuardTarget ? {
        kind: 'report',
        reportId: validId(context.reportId) ? context.reportId : null,
        eventId: validId(context.interrupt?.eventId) ? context.interrupt.eventId : null,
        targetActorId: validId(context.interrupt?.targetId) ? context.interrupt.targetId : null,
        guardAnchorId: validId(context.guardAnchorId) ? context.guardAnchorId : null,
        guardId: validId(context.guardId) ? context.guardId : null,
        edgeId: null,
      } : null;
      if (!hasGuardTarget) {
        execution.rejection = { code: 'NO_GUARD', reasonZh: '还没找到巡卫。' };
      }
    }
  } else if (step === 'relay') {
    const rt = context.relayTarget;
    const inPerson = Boolean(
      rt && (rt.inPerson === true
        || context.state?.includes('atRelay')
        || (validId(rt.anchorId) && context.currentAnchorId === rt.anchorId)),
    );
    if (rt && inPerson) {
      decision.kind = 'signal';
      decision.clip = 'talk';
      if (validId(rt.anchorId)) decision.anchorId = rt.anchorId;
      if (execution) {
        execution.phase = 'signal';
        execution.arrival = {
          anchorId: validId(rt.anchorId) ? rt.anchorId : null,
          activityTag: 'relay',
          verified: true,
          shiftSlotId: validId(schedule?.locationSlotId) ? schedule.locationSlotId : null,
        };
        execution.signal = {
          kind: 'relay',
          reportId: null,
          eventId: validId(rt.eventId) ? rt.eventId : null,
          targetActorId: validId(rt.actorId) ? rt.actorId : null,
          guardAnchorId: null,
          guardId: null,
          edgeId: validId(rt.edgeId) ? rt.edgeId : null,
        };
      }
    } else if (execution) {
      execution.phase = 'blocked';
      execution.rejection = { code: 'NOT_REACHABLE', reasonZh: '没能当面碰上，不好传话。' };
    }
  } else if (step === 'warn' || step === 'confront') {
    decision.kind = 'signal';
    decision.clip = 'call';
    if (execution) {
      execution.phase = 'signal';
      execution.signal = {
        kind: step,
        reportId: null,
        eventId: validId(context.interrupt?.eventId) ? context.interrupt.eventId : null,
        targetActorId: validId(context.partnerId) ? context.partnerId : (validId(threatId) ? threatId : null),
        guardAnchorId: null,
        guardId: null,
        edgeId: null,
      };
    }
  } else if (step === 'gossip') {
    decision.kind = 'talk';
    decision.clip = 'talk';
    decision.dialogue = composeDialogue(npc, context);
    if (execution) execution.phase = 'interact';
  } else if (step === 'trade' || step === 'cooperate' || step === 'share_food') {
    decision.kind = 'interact';
    decision.clip = step === 'trade' || context.trade ? 'trade' : 'talk';
    if (execution) execution.phase = 'interact';
  } else if (step === 'contest_food' || step === 'grab') {
    decision.kind = 'interact';
    decision.clip = 'idle';
    if (execution) execution.phase = 'interact';
  } else if (['routine', 'return', 'approach', 'approach_relay', 'shelter', 'flee', 'yield', 'investigate'].includes(step)) {
    const anchor = step === 'approach' ? context.guardAnchorId
      : step === 'approach_relay' ? context.relayTarget?.anchorId
      : step === 'shelter' ? context.shelter?.id
      : (step === 'flee' || step === 'yield') ? context.safeAnchorId
      : step === 'investigate' ? context.interrupt?.anchorId
      : schedule?.locationSlotId;
    const anchorObj = validId(anchor) ? context.anchors?.find(a => a?.id === anchor) : null;
    const destPos = readPosition(anchorObj?.pos)
      ?? (!residentsDisabled && step === 'shelter' ? readPosition(context.shelter?.pos) : null)
      ?? (!residentsDisabled && step === 'investigate' ? readPosition(context.interrupt?.location) : null)
      ?? (!residentsDisabled && step === 'approach_relay' ? readPosition(context.relayTarget?.pos) : null);
    const destDomain = safeInt(anchorObj?.domainId) ? anchorObj.domainId
      : (step === 'investigate' && safeInt(context.interrupt?.domainId) ? context.interrupt.domainId
      : (step === 'approach_relay' && safeInt(context.relayTarget?.domainId) ? context.relayTarget.domainId : null));
    const destFloor = safeInt(anchorObj?.floorId) ? anchorObj.floorId
      : (step === 'investigate' && safeInt(context.interrupt?.floorId) ? context.interrupt.floorId
      : (step === 'approach_relay' && safeInt(context.relayTarget?.floorId) ? context.relayTarget.floorId : null));

    const hasTarget = validId(anchor) || destPos !== null;
    const domainMismatch = safeInt(context.domainId) && destDomain !== null && context.domainId !== destDomain;
    const floorMismatch = safeInt(context.floorId) && destFloor !== null && context.floorId !== destFloor;
    const blocked = context.pathBlocked === true
      || context.reachable === false
      || anchorObj?.reachable === false
      || (step === 'approach' && context.guardReachable === false)
      || (step === 'approach_relay' && context.relayTarget?.reachable === false);
    const here = (validId(anchor) && context.currentAnchorId === anchor)
      || (step === 'investigate' && context.arrived === true)
      || (step === 'approach_relay' && context.relayTarget?.inPerson === true);

    if (domainMismatch || floorMismatch) {
      if (execution) {
        execution.phase = 'rejected';
        execution.rejection = domainMismatch
          ? { code: 'DOMAIN_MISMATCH', reasonZh: '目标不在同一区域。' }
          : { code: 'FLOOR_MISMATCH', reasonZh: '目标不在同一楼层。' };
      }
    } else if (blocked && !here) {
      if (validId(anchor)) decision.anchorId = anchor;
      if (execution) {
        execution.phase = 'blocked';
        execution.rejection = { code: 'PATH_BLOCKED', reasonZh: '去路受阻，暂时停步。' };
      }
    } else if (hasTarget) {
      if (validId(anchor)) decision.anchorId = anchor;
      const speed = step === 'flee' ? 'run' : 'walk';
      if (here) {
        decision.kind = 'interact';
        decision.clip = step === 'investigate' ? 'inspect' : (schedule?.activityTag ?? 'idle');
        if (execution) {
          execution.phase = 'arrive';
          execution.arrival = {
            anchorId: validId(anchor) ? anchor : null,
            activityTag: step === 'investigate' ? 'inspect' : (schedule?.activityTag ?? null),
            verified: true,
            shiftSlotId: validId(schedule?.locationSlotId) ? schedule.locationSlotId : null,
          };
        }
      } else {
        decision.kind = 'move';
        decision.clip = speed;
        if (destPos) decision.destination = { x: destPos.x, y: destPos.y, z: destPos.z };
        if (execution) {
          execution.move = {
            anchorId: validId(anchor) ? anchor : null,
            destination: destPos ? { x: destPos.x, y: destPos.y, z: destPos.z } : null,
            domainId: destDomain,
            floorId: destFloor,
            maxPathNodes: resolveMaxPathNodes(context),
            speed,
            spatialRevision: safeInt(context.spatialRevision) ? context.spatialRevision : null,
          };
          if (destPos) {
            execution.phase = 'move';
          } else {
            execution.phase = 'rejected';
            execution.arrival = {
              anchorId: validId(anchor) ? anchor : null,
              activityTag: null,
              verified: false,
              shiftSlotId: validId(schedule?.locationSlotId) ? schedule.locationSlotId : null,
            };
            execution.rejection = { code: 'MISSING_COORDINATES', reasonZh: '缺少可达坐标，无法到岗。' };
          }
        }
      }
    } else if (step === 'flee') {
      decision.kind = 'signal';
      decision.clip = 'call';
      if (execution) {
        execution.phase = 'signal';
        execution.signal = {
          kind: 'alarm',
          reportId: null,
          eventId: validId(context.interrupt?.eventId) ? context.interrupt.eventId : null,
          targetActorId: validId(threatId) ? threatId : null,
          guardAnchorId: null,
          guardId: null,
          edgeId: null,
        };
      }
    } else if (execution) {
      execution.phase = 'rejected';
      execution.rejection = { code: 'NO_DESTINATION', reasonZh: '缺少可行去处。' };
    }
  }

  if (intent !== undefined) decision.intent = intent;
  if (execution !== null) decision.execution = execution;
  return decision;
}
