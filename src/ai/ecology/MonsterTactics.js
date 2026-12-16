import { selectMove } from './MoveRepertoire.js';
import { openParley } from './MonsterParley.js';
import {
  buildActorSubject,
  chooseIntent,
  deriveActorValues,
  toDecisionFrame,
  toEntityKey,
} from '../DecisionPolicy.js';

const roles = ['pin', 'flank', 'cover', 'sapper', 'reinforce'];
const point = ({ x, y, z }) => ({ x, y, z });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const wrapIntent = (id, verb, targetKey, reasons) => ({ id, verb, targetKey, reasons: [...reasons] });

function resolveSelf(actor, context, worldId, morale) {
  if (context.self) return context.self;
  const tags = [...(Array.isArray(context.tags) ? context.tags : [])];
  if (actor.fearless && !tags.includes('fearless')) tags.push('fearless');
  const values = deriveActorValues({
    intelligence: actor.int ?? 1,
    morale: Math.max(0, Math.min(1, morale / 100)),
    boldness: actor.fearless ? 0.95 : 0.5,
  }, context.values ?? null);
  return buildActorSubject({ worldId, actorId: actor.actorId, kind: 'actor', tags, values });
}

function buildFoodCandidates(item, worldId, canRoar, allyCount) {
  const isFood = item.kind === 'food';
  const isOwned = Boolean(item.owned || item.ownerId);
  const itemKey = toEntityKey(worldId, 'item', item.id) ?? item.id;
  const ownerKey = item.ownerId ? toEntityKey(worldId, 'actor', item.ownerId) : null;
  const partnerKey = item.partnerId ? toEntityKey(worldId, 'actor', item.partnerId) : null;
  const candidates = [
    {
      id: isFood ? 'contest_food' : 'grab',
      verb: isFood ? 'contest_food' : 'grab',
      targetKey: ownerKey ?? itemKey,
      score: 0,
      features: {
        food: isFood ? 1 : 0,
        owned: isOwned ? 1 : 0,
        risk: isOwned ? 0.6 : 0.1,
        active: 1,
        allyCount,
      },
    },
    {
      id: isFood ? 'yield_food' : 'yield',
      verb: isFood ? 'yield_food' : 'yield',
      targetKey: ownerKey ?? itemKey,
      score: 0,
      features: {
        food: isFood ? 1 : 0,
        owned: isOwned ? 1 : 0,
        risk: 0,
        yield: 1,
        restful: 0.8,
      },
    },
  ];
  if (isFood && (allyCount > 0 || ownerKey || partnerKey)) {
    candidates.push({
      id: 'share_food',
      verb: 'share_food',
      targetKey: partnerKey ?? ownerKey ?? itemKey,
      score: 0,
      features: {
        food: 1,
        share: 1,
        owned: isOwned ? 1 : 0,
        risk: isOwned ? 0.3 : 0.05,
        allyCount,
      },
    });
  }
  if (canRoar) {
    candidates.push({
      id: 'warn',
      verb: 'warn',
      targetKey: ownerKey ?? itemKey,
      score: 0,
      features: {
        alert: 1,
        owned: isOwned ? 1 : 0,
        risk: 0.2,
        allyCount,
      },
    });
  }
  if (isOwned || ownerKey) {
    candidates.push({
      id: 'confront',
      verb: 'confront',
      targetKey: ownerKey ?? itemKey,
      score: 0,
      features: {
        conflict: 1,
        food: isFood ? 0.6 : 0,
        owned: 1,
        risk: 0.9,
        active: 1,
        allyCount,
      },
    });
  }
  return candidates;
}

function mapFoodDecision(verb, item, reserved, decision, moveTo, context, canRoar) {
  if (verb === 'contest_food' || verb === 'grab') {
    return reserved ? decision('interact', 'idle', item.pos, item.id) : decision('idle', 'idle');
  }
  if (verb === 'share_food') {
    return reserved ? decision('interact', 'idle', item.pos, item.id) : decision('idle', 'idle');
  }
  if (verb === 'warn') return decision('signal', canRoar ? 'roar' : 'idle');
  if (verb === 'yield_food' || verb === 'yield') return moveTo(context.escape ?? context.home, 'walk');
  if (verb === 'confront') {
    return item.ownerPos ? moveTo(item.ownerPos, 'walk') : decision('signal', canRoar ? 'roar' : 'idle');
  }
  return decision('idle', 'idle');
}

export function assignRoles(members, observations = []) {
  const living = members.filter(a => a.alive).sort((a, b) => a.actorId < b.actorId ? -1 : 1);
  const unused = new Set(roles);
  return Object.fromEntries(living.map(a => {
    if (!unused.size) roles.forEach(r => unused.add(r));
    const preferred = a.role === 'TANK' ? 'pin' : a.role === 'CC' ? 'sapper'
      : a.role === 'HEALER' || a.role === 'SUPPORT' ? 'reinforce'
      : observations.some(o => o.kind === 'cover') || a.equippedIds.includes('bow') ? 'cover' : 'flank';
    const role = unused.has(preferred) ? preferred : unused.values().next().value;
    unused.delete(role);
    return [a.actorId, role];
  }));
}

export function decideMonster(actor, context) {
  const { frame, ready, moves, target, role, morale = 100, casualtyRatio = 0 } = context;
  const { actorId, int = 1 } = actor;
  const decision = (kind, clip, destination = null, anchorId = null) => ({
    actorId, kind, anchorId, destination: destination && point(destination),
    clip: actor.availableActions.includes(clip) ? clip : 'idle', action: null, dialogue: null,
  });
  const moveTo = (pos, clip = 'walk') => pos && (!context.reachable || context.reachable(actorId, pos))
    ? decision('move', clip, pos) : decision('idle', 'idle');
  if (!actor.alive) return decision('idle', 'death');
  if (context.hazard) return moveTo(context.escape, 'run');
  if (context.signalling) return decision('signal', 'roar');
  const offer = context.dialogue ?? (int >= 12 && !context.parleyManaged
    ? openParley(actor, context)?.dialogue : null);
  if (offer) {
    const { lineZh, optionIds, tellZh, expiresAtMs } = offer;
    return { ...decision('talk', 'idle'), dialogue: { actorId, lineZh, optionIds: [...optionIds], tellZh, expiresAtMs } };
  }
  if (context.hold) return decision('idle', 'idle');
  let stance = role;
  if (!actor.fearless && int <= 5 && morale < 25) {
    if ((context.nestDistanceM ?? Infinity) >= 12 && context.escape) {
      const flee = moveTo(context.escape, actor.hpRatio < 0.25 ? 'walk' : 'run');
      if (flee.kind === 'move') return flee;
    }
    stance = 'cornered';
    if (!target) return decision('idle', 'roar');
  }
  if (int >= 6 && int <= 11 && ((!actor.fearless && morale < 30) || casualtyRatio >= 0.4)) {
    return moveTo(context.regroup ?? context.home, 'run');
  }
  const canRoar = actor.availableActions.includes('roar') &&
    (!actor.brokenParts || !actor.brokenParts.includes('throat')) && !actor.silenced;
  const usePolicy = Boolean(
    Array.isArray(context.candidates) ||
    Array.isArray(context.targets) ||
    context.socialTarget ||
    context.foodIntent ||
    context.self ||
    context.values ||
    (Array.isArray(context.known) && context.known.length > 0) ||
    (context.item && (context.item.owned || context.item.ownerId || context.item.contested))
  );
  const worldId = context.worldId ?? frame?.worldId ?? 'local';
  const dFrame = usePolicy ? toDecisionFrame(frame) : null;
  const known = usePolicy && Array.isArray(context.known) ? context.known : [];
  const self = usePolicy ? resolveSelf(actor, context, worldId, morale) : null;
  const allyCount = Number.isFinite(context.allyCount) ? Math.max(0, context.allyCount) : 0;

  if (usePolicy && Array.isArray(context.candidates)) {
    const chosen = self && self.ok !== false
      ? chooseIntent({ self, known, candidates: context.candidates, frame: dFrame, roll: context.roll })
      : null;
    if (!chosen || chosen.ok === false) return { ...decision('idle', 'idle'), intent: null };
    const orig = context.candidates.find(c => c.id === chosen.id);
    if (!orig) return { ...decision('idle', 'idle'), intent: null };
    const base = ['warn', 'alert', 'signal'].includes(orig.verb) && canRoar
      ? decision('signal', 'roar')
      : decision('idle', 'idle');
    return { ...base, intent: wrapIntent(chosen.id, orig.verb, orig.targetKey, chosen.reasons) };
  }
  if (context.foodIntent && context.foodIntent.chosen && context.foodIntent.candidate && context.foodIntent.item) {
    const { chosen, candidate, item, reserved } = context.foodIntent;
    const base = mapFoodDecision(candidate.verb, item, reserved !== false, decision, moveTo, context, canRoar);
    return { ...base, intent: wrapIntent(chosen.id, candidate.verb, candidate.targetKey, chosen.reasons) };
  }
  if (context.item) {
    if (usePolicy && self && self.ok !== false && (context.item.kind === 'food' || context.item.owned || context.item.ownerId || context.item.contested)) {
      const candidates = buildFoodCandidates(context.item, worldId, canRoar, allyCount);
      const chosen = chooseIntent({ self, known, candidates, frame: dFrame, roll: context.roll });
      if (chosen && chosen.ok !== false) {
        const orig = candidates.find(c => c.id === chosen.id);
        if (orig) {
          const base = mapFoodDecision(orig.verb, context.item, true, decision, moveTo, context, canRoar);
          return { ...base, intent: wrapIntent(chosen.id, orig.verb, orig.targetKey, chosen.reasons) };
        }
      }
    }
    return decision('interact', 'idle', context.item.pos, context.item.id);
  }
  if (usePolicy && self && self.ok !== false && (Array.isArray(context.targets) || (target && context.includeTactics))) {
    const rawTargets = Array.isArray(context.targets) ? context.targets : [target];
    const visible = rawTargets.filter(t => t && typeof t.actorId === 'string' && t.actorId.trim() &&
      t.alive !== false && t.visible !== false && !t.occlusion && !t.hidden && t.pos);
    const candidates = [];
    const byId = new Map();
    for (let i = 0; i < visible.length; i += 1) {
      const t = visible[i];
      const tKey = toEntityKey(worldId, 'actor', t.actorId);
      if (!tKey) continue;
      const move = selectMove({ actor, target: t, moves, ready, role: stance });
      const d = actor.pos ? dist(actor.pos, t.pos) : 0;
      const extra = t.features && typeof t.features === 'object' ? t.features : {};
      const features = {
        conflict: 1,
        distance: d,
        power: Number.isFinite(t.power) ? t.power : 0.5,
        weakness: Number.isFinite(t.weakness) ? t.weakness : (Number.isFinite(t.hpRatio) ? Math.max(0, 1 - t.hpRatio) : 0),
        healer: t.healer ? 1 : 0,
        caster: t.caster ? 1 : 0,
        priorityTarget: Number.isFinite(t.priorityTarget) ? t.priorityTarget : 0,
        lookahead: Number.isFinite(t.lookahead) ? t.lookahead : 0,
        counterRisk: Number.isFinite(t.counterRisk) ? t.counterRisk : 0,
        ...extra,
      };
      if (move) {
        const cid = `attack:${t.actorId}`;
        if (!byId.has(cid)) {
          candidates.push({ id: cid, verb: 'attack', targetKey: tKey, score: 2 + (t.score ?? 0) + (move.score ?? 0), features });
          byId.set(cid, { kind: 'attack', target: t, move });
        }
      } else if (t.reachable !== false && (!context.reachable || context.reachable(actorId, t.pos))) {
        const cid = `approach:${t.actorId}`;
        if (!byId.has(cid)) {
          candidates.push({ id: cid, verb: 'confront', targetKey: tKey, score: (t.score ?? 0), features });
          byId.set(cid, { kind: 'approach', target: t });
        }
      }
    }
    const primaryKey = visible[0] ? toEntityKey(worldId, 'actor', visible[0].actorId) : null;
    if (context.includeTactics) {
      if (!actor.fearless && context.escape && (!context.reachable || context.reachable(actorId, context.escape))) {
        candidates.push({ id: 'retreat', verb: 'retreat', targetKey: primaryKey, score: 0, features: { yield: 1, restful: 0.5 } });
        byId.set('retreat', { kind: 'retreat' });
      }
      if (context.regroup && (!context.reachable || context.reachable(actorId, context.regroup))) {
        candidates.push({ id: 'regroup', verb: 'flank', targetKey: primaryKey, score: 0, features: { conflict: 1, coordination: 1, allyCount: Math.max(1, allyCount) } });
        byId.set('regroup', { kind: 'regroup' });
      }
      if (canRoar) {
        candidates.push({ id: 'warn', verb: 'warn', targetKey: primaryKey, score: 0, features: { alert: 1, allyCount: Math.max(1, allyCount) } });
        byId.set('warn', { kind: 'warn' });
      }
    }
    const chosen = chooseIntent({ self, known, candidates, frame: dFrame, roll: context.roll });
    if (!chosen || chosen.ok === false) return { ...decision('idle', 'idle'), intent: null };
    const orig = candidates.find(c => c.id === chosen.id);
    const meta = byId.get(chosen.id);
    if (!orig || !meta) return { ...decision('idle', 'idle'), intent: null };
    const intent = wrapIntent(chosen.id, orig.verb, orig.targetKey, chosen.reasons);
    if (meta.kind === 'attack') {
      const { simMs, revision } = frame;
      return {
        ...decision('combat', meta.move.clip),
        action: {
          commandId: JSON.stringify(['camp', actorId, frame.tick, simMs]), actorId,
          skillId: meta.move.skillId, targetIds: [meta.target.actorId], targetPoint: null,
          simMs, priority: stance === 'cornered' ? 90 : 70, expectedRevision: revision,
        },
        intent,
      };
    }
    if (meta.kind === 'approach') return { ...moveTo(meta.target.pos), intent };
    if (meta.kind === 'retreat') return { ...moveTo(context.escape, actor.hpRatio < 0.25 ? 'walk' : 'run'), intent };
    if (meta.kind === 'regroup') return { ...moveTo(context.regroup, 'run'), intent };
    if (meta.kind === 'warn') return { ...decision('signal', 'roar'), intent };
  }
  if (target) {
    const move = selectMove({ actor, target, moves, ready, role: stance });
    if (move) {
      const { simMs, revision } = frame;
      return { ...decision('combat', move.clip), action: {
        commandId: JSON.stringify(['camp', actorId, frame.tick, simMs]), actorId,
        skillId: move.skillId, targetIds: [target.actorId], targetPoint: null,
        simMs, priority: stance === 'cornered' ? 90 : 70, expectedRevision: revision,
      } };
    }
    if (stance === 'cornered') return decision('idle', 'roar');
    const position = int >= 6 ? context.positions?.[role] : null;
    return moveTo(position ?? target.pos);
  }
  if (usePolicy && self && self.ok !== false && context.socialTarget && context.socialTarget.key) {
    const sKey = context.socialTarget.key;
    const candidates = [
      { id: 'cooperate', verb: 'cooperate', targetKey: sKey, score: 0, features: { share: 1, allyCount: Math.max(1, allyCount) } },
      { id: 'yield', verb: 'yield', targetKey: sKey, score: 0, features: { yield: 1 } },
      { id: 'confront', verb: 'confront', targetKey: sKey, score: 0, features: { conflict: 1, risk: 0.7 } },
    ];
    if (canRoar) {
      candidates.push({ id: 'warn', verb: 'warn', targetKey: sKey, score: 0, features: { alert: 1, allyCount: Math.max(1, allyCount) } });
    }
    const chosen = chooseIntent({ self, known, candidates, frame: dFrame, roll: context.roll });
    if (chosen && chosen.ok !== false) {
      const orig = candidates.find(c => c.id === chosen.id);
      if (orig) {
        const intent = wrapIntent(chosen.id, orig.verb, orig.targetKey, chosen.reasons);
        if (orig.verb === 'cooperate') {
          return { ...decision('interact', 'idle', context.socialTarget.pos ?? null, context.socialTarget.actorId ?? null), intent };
        }
        if (orig.verb === 'yield') {
          const base = context.escape ? moveTo(context.escape, 'walk') : context.home ? moveTo(context.home, 'walk') : decision('idle', 'idle');
          return { ...base, intent };
        }
        if (orig.verb === 'warn') return { ...decision('signal', canRoar ? 'roar' : 'idle'), intent };
        if (orig.verb === 'confront') {
          const base = context.socialTarget.pos ? moveTo(context.socialTarget.pos, 'walk') : decision('signal', canRoar ? 'roar' : 'idle');
          return { ...base, intent };
        }
      }
    }
  }
  if (context.lastKnown) return moveTo(context.lastKnown, context.curious ? 'prowl' : 'walk');
  if (context.returning) return moveTo(context.home);
  const { schedule, anchor } = context;
  if (!anchor || !schedule) return decision('idle', 'idle');
  const moving = ['walk', 'swim', 'prowl', 'run'].includes(schedule.clip);
  return decision(moving ? 'move' : 'interact', schedule.clip, anchor.pos, anchor.id);
}
