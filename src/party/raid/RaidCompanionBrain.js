const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byActor = (a, b) => compare(a.actorId, b.actorId);
const byHealth = (a, b) => a.hpRatio - b.hpRatio || byActor(a, b);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const alive = a => a.alive && a.hpRatio > 0;
const severity = { CRITICAL: 3, HIGH: 2, INFO: 1 };
const offset = (p, angle, r) => ({ x: p.x + Math.cos(angle)*r, y: p.y, z: p.z + Math.sin(angle)*r });

export function requiredParticipants(base, living) {
  return Math.max(0, Math.min(Math.trunc(base), Math.trunc(living)));
}

function decision(actor, kind = 'idle', destination = null, action = null) {
  return {
    actorId: actor.actorId, kind, anchorId: null,
    destination: destination && { x: destination.x, y: destination.y, z: destination.z },
    clip: action?.skillId ?? (destination ? 'walk' : 'idle'), action, dialogue: null,
  };
}

// Return possible exits in the XZ plane. The origin of a line is its near end.
function exits(t, p) {
  const o = t.origin;
  const d = distance(o, p);
  const theta = Math.atan2(p.z - o.z, p.x - o.x);
  const r = t.radiusM;
  const inner = t.innerM;
  const margin = 0.25;
  if (t.shape === 'line') {
    const axis = Math.atan2(t.dir.z, t.dir.x);
    const along = d * Math.cos(theta - axis);
    const across = d * Math.sin(theta - axis);
    if (along < -1e-8 || along > inner + 1e-8 || Math.abs(across) > r + 1e-8) return [];
    return [
      offset(p, axis, -along - margin), offset(p, axis, inner - along + margin),
      offset(p, axis + Math.PI/2, r - across + margin),
      offset(p, axis + Math.PI/2, -r - across - margin),
    ];
  }
  if (d > r || (t.shape === 'ring' && d < inner)) return [];
  const choices = [offset(o, theta, r + margin)];
  if (t.shape === 'ring' && inner > 0) choices.push(offset(o, theta, Math.max(0, inner - margin)));
  if (t.shape === 'cone' && t.angleRad < 2*Math.PI) {
    const axis = Math.atan2(t.dir.z, t.dir.x);
    const half = t.angleRad / 2;
    if (d > 0 && Math.cos(theta - axis) < Math.cos(half) - 1e-8) return [];
    for (const sign of [-1, 1]) {
      const edge = axis + sign*half;
      const foot = offset(o, edge, Math.max(0, d * Math.cos(theta - edge)));
      choices.push(offset(foot, edge + sign*Math.PI/2, margin));
    }
  }
  return choices;
}

function survival(actor, group, telegraphs, callouts) {
  const calls = new Map(callouts.map(c => [c.telegraphId, c]));
  const rank = t => severity[calls.get(t.id)?.severity] ?? 0;
  const sorted = [...telegraphs].sort((a, b) =>
    a.resolvesAtMs - b.resolvesAtMs || rank(b) - rank(a) || compare(a.id, b.id));
  const hazards = sorted.filter(t => !['stack', 'spread', 'tether'].includes(t.shape));
  const safe = p => !hazards.some(t => exits(t, p).length);
  const move = p => decision(actor, 'move', p);
  const options = hazards.flatMap(t => exits(t, actor.pos));
  if (options.length) {
    options.sort((a, b) => distance(actor.pos, a) - distance(actor.pos, b));
    const nearest = options.find(safe);
    if (nearest) return move(nearest);
    // Overlapping hazards can cover all direct exits.
    for (let r = 1; r <= 128; r *= 2) {
      for (let i = 0; i < 16; i++) {
        const pos = offset(actor.pos, i * Math.PI/8, r);
        if (safe(pos)) return move(pos);
      }
    }
    return move(options.at(-1));
  }
  for (const t of sorted) {
    if (!['stack', 'spread', 'tether'].includes(t.shape)) continue;
    const call = calls.get(t.id);
    const ids = t.targetActorIds?.length ? t.targetActorIds : call?.targetActorIds;
    const members = group.filter(a => (!ids?.length || ids.includes(a.actorId))
      && (!call?.targetSquads?.length || a.squadIndex == null || call.targetSquads.includes(a.squadIndex)));
    const index = members.findIndex(a => a.actorId === actor.actorId);
    if (index < 0) continue;
    let goal = t.origin;
    if (t.shape === 'spread') {
      // Chord between adjacent slots is at least 4.5 m even for a full raid.
      const count = members.length;
      if (count === 1) continue;
      const radius = Math.max(4.6, t.radiusM + 0.5, 4.6 / (2 * Math.sin(Math.PI / count)));
      goal = offset(t.origin, 2 * Math.PI * index / count, radius);
    } else if (t.shape === 'tether') {
      goal = offset(t.origin, 2 * Math.PI * index / members.length, t.radiusM + 0.5);
    }
    if (safe(goal)) return distance(actor.pos, goal) <= 0.02 ? decision(actor) : move(goal);
  }
  return null;
}

function roleAction(actor, group, fallen, enemies, target, cast, threat, stance) {
  const tanks = group.filter(a => a.role === 'TANK');
  const score = a => threat?.score?.(a.actorId) ?? threat?.[a.actorId] ?? 0;
  const main = tanks.find(a => a.actorId === target?.targetActorId)
    ?? tanks.sort((a, b) => score(b) - score(a) || byActor(a, b))[0];
  const loose = enemies.find(e => group.some(a => a.role === 'HEALER' && e.targetActorId === a.actorId));
  if (actor.role === 'HEALER') {
    const patients = [...group].sort(byHealth);
    const squad = patients.filter(a => a.squadIndex === actor.squadIndex && a.hpRatio < 0.75);
    const rescue = cast('heal', patients.find(a => a.role === 'TANK' && a.hpRatio < 0.45), 95)
      ?? cast('cleanse', patients.find(a => a.lethalDebuff || a.activeDebuffs?.some(d => d.lethal)), 90)
      ?? (squad.length >= 3 ? cast('group_heal', squad[0], 85) : null)
      ?? cast('heal', patients.find(a => a.hpRatio < 1), 80)
      ?? cast('resurrect', fallen[0], 75);
    if (rescue || (actor.resourceRatio ?? 1) < 0.35) return rescue;
  }
  if (actor.role === 'TANK' && target) {
    const swap = group.find(a => a.role === 'TANK' && a.actorId !== actor.actorId
      && (a.vulnerabilityStacks ?? a.tankBusterStacks ?? 0) >= 2
      && (!target.targetActorId || target.targetActorId === a.actorId));
    const taunt = cast('taunt', swap ? target : loose, 95);
    if (taunt) return taunt;
    if (main === actor && group.length > 1 && target.targetActorId === actor.actorId) {
      const others = group.filter(a => a !== actor);
      const dx = others.reduce((n, a) => n + target.pos.x - a.pos.x, 0);
      const dz = others.reduce((n, a) => n + target.pos.z - a.pos.z, 0);
      const goal = offset(target.pos, Math.atan2(dz, dx), 2);
      if (Math.hypot(dx, dz) > 0 && distance(actor.pos, goal) > 0.5) return decision(actor, 'move', goal);
    }
  }
  if (actor.role === 'SUPPORT' || actor.role === 'CC') {
    const priority = e => severity[e.cast?.priority] ?? 0;
    const caster = enemies.filter(e => e.cast?.interruptible && priority(e) >= severity.HIGH)
      .sort((a, b) => priority(b) - priority(a) || byActor(a, b))[0];
    const utility = cast('interrupt', caster, 99)
      ?? cast('mitigation', group.find(a => a.needsMitigation), 82)
      ?? cast('haste', group.find(a => a.needsHaste), 81)
      ?? cast('restore_mana', group.find(a => a.role === 'HEALER' && a.resourceRatio < 0.35), 80)
      ?? cast('root', loose, 78);
    if (utility) return utility;
  }
  if (!target || stance === 'DEFENSIVE' && !group.some(a => a.actorId === target.targetActorId)) return null;
  if (actor.role === 'DPS') {
    const mine = threat?.myThreat ?? score(actor);
    const tank = threat?.mainTankThreat ?? (main ? score(main) : null);
    if (tank != null && mine > 0.85 * tank) return cast('reduce_threat', actor, 70);
    const part = [...(target.exposedParts ?? [])].sort()
      .find(p => target.parts.includes(p) && !target.brokenParts.includes(p));
    const strike = stance !== 'CONSERVE' && cast('burst', target, 55, part);
    return strike || cast('attack', target, 50, part);
  }
  return cast('attack', target, 40);
}

// Stateless host decision step. A coalesced frame makes one proposal for
// the latest 100 ms boundary. A paused frame consumes no interval.
export function decideCompanion({
  frame, actor, allies = [], enemies = [], order, telegraphs = [], callouts = [], threat, ready,
}) {
  const idle = decision(actor);
  if (!alive(actor) || actor.controller === 'human' || frame.simMs % 100 >= frame.dtMs) return idle;
  const members = [actor, ...allies.filter(a => a.actorId !== actor.actorId)].sort(byActor);
  const group = members.filter(alive);
  const active = telegraphs.filter(t => t.resolvesAtMs > frame.simMs);
  const escape = survival(actor, group, active, callouts);
  if (escape) return escape;
  const squadOrder = actor.squadIndex == null || order?.targetSquads.includes(actor.squadIndex) ? order : null;
  const { stance, flagPos, focusTargetId } = squadOrder ?? {};
  const unsafe = p => active.some(t => !['stack', 'spread', 'tether'].includes(t.shape) && exits(t, p).length);
  if (stance === 'DISENGAGE' || stance === 'HOLD_FLAG') {
    return flagPos && !unsafe(flagPos) && distance(actor.pos, flagPos) > 0.5
      ? decision(actor, 'move', flagPos) : idle;
  }
  const foes = enemies.filter(alive).sort(byActor);
  const target = foes.find(e => e.actorId === focusTargetId) ?? foes.find(e => e.isBoss) ?? foes[0];
  const cast = (skillId, recipient, priority, partId) => {
    if (!recipient || !(actor.skillIds ?? actor.availableActions).includes(skillId) || !ready(actor.actorId, skillId)) return null;
    return decision(actor, 'combat', null, {
      commandId: `raid:${actor.actorId}:${Math.floor(frame.simMs / 100)}`,
      actorId: actor.actorId, skillId, targetIds: [recipient.actorId], targetPoint: null,
      ...(partId ? { partId } : {}), simMs: frame.simMs, priority, expectedRevision: frame.revision,
    });
  };
  const proposal = roleAction(actor, group, members.filter(a => !alive(a)), foes, target, cast, threat, stance);
  return proposal?.destination && unsafe(proposal.destination) ? idle : proposal ?? idle;
}
