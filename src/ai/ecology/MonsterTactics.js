import { selectMove } from './MoveRepertoire.js';
import { openParley } from './MonsterParley.js';

const roles = ['pin', 'flank', 'cover', 'sapper', 'reinforce'];
const point = ({ x, y, z }) => ({ x, y, z });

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
  if (context.item) return decision('interact', 'idle', context.item.pos, context.item.id);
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
  if (context.lastKnown) return moveTo(context.lastKnown, context.curious ? 'prowl' : 'walk');
  if (context.returning) return moveTo(context.home);
  const { schedule, anchor } = context;
  if (!anchor || !schedule) return decision('idle', 'idle');
  const moving = ['walk', 'swim', 'prowl', 'run'].includes(schedule.clip);
  return decision(moving ? 'move' : 'interact', schedule.clip, anchor.pos, anchor.id);
}
