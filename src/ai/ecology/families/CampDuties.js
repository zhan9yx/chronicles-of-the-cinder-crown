import { createEncounterCatalog } from '../../../combat/hybrid/EncounterSkills.js';
import { sense } from '../CampPerception.js';
import { openParley } from '../MonsterParley.js';
import { assignRoles, decideMonster } from '../MonsterTactics.js';
import { MOVE_MATRIX } from '../MoveRepertoire.js';
import { scheduleAt } from '../SpeciesEcology.js';
import { campEligible, specialtyFor } from '../VariantSpawner.js';

const skills = createEncounterCatalog();
const basicMoves = Object.values(MOVE_MATRIX).flat().filter(m =>
  m.skillId !== 'unarmed_guard_parry' && m.skillId !== 'claw_leap');
const roles = { archer: 'cover', heavy: 'pin', mage: 'sapper', shaman: 'reinforce' };
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byActor = (a, b) => compare(a.actorId, b.actorId);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const byDistance = p => (a, b) => distance(p, a.pos) - distance(p, b.pos) || compare(a.id, b.id);
const intact = (a, part) => a.parts.includes(part) && !a.brokenParts.includes(part);
const index = rows => new Map(rows?.map(row => [row.actorId, row]));
const nearest = (list, ...kinds) => kinds.map(k => list.find(a => a.kind === k)).find(Boolean);
const reachable = (frame, id, pos) => !frame.reachable || frame.reachable(id, pos) === true;
const wait = m => ({ actorId: m.actorId, duty: 'idle', anchorId: null,
  clip: m.actor.availableActions.includes('idle') ? 'idle' : null, action: null });

function observationsFor(observations, actorId) {
  if (typeof observations === 'function') return observations(actorId);
  if (Array.isArray(observations)) return observations.filter(o =>
    (o.observerId ?? o.actorId) === actorId || o.shared === true);
  return observations instanceof Map ? observations.get(actorId) : observations?.[actorId];
}

function observe(actor, tier, record, input, frame) {
  const visible = (input ?? []).filter(o => o.active !== false && o.alive !== false && o.sourceId && o.origin &&
    (['sound', 'horn'].includes(o.kind) || (o.visible !== false && !o.occlusion)))
    .sort((a, b) => compare(a.sourceId, b.sourceId) || compare(a.kind, b.kind));
  // No sample means the host has already evaluated this member's perception this tick.
  const memory = input == null ? record.memory ?? {} : sense({
    ...record.memory, pos: actor.pos, yaw: record.yaw ?? 0, perceptionScale: tier ? 1.1 : 1,
  }, visible, frame.dtMs ?? 0).memory;
  const target = memory.state === 'COMBAT' && memory.targetId && memory.lastKnown
    ? { actorId: memory.targetId, pos: memory.lastKnown } : null;
  const hazard = visible.some(o => ['hazard', 'conductive'].includes(o.kind) && distance(actor.pos, o.origin) <= 4);
  return { visible, memory, target, hazard };
}

function membersFor(spec, roster, frame, observations) {
  const looks = index(roster.appearances), records = index(roster.records);
  const group = [];
  for (const a of [...roster.actors].sort(byActor)) {
    const { actorId } = a, look = looks.get(actorId);
    if (!a.alive || a.hpRatio <= 0 || look?.speciesId !== spec.speciesId || !Number.isInteger(look.tier) || look.tier < 0 ||
        !campEligible(spec, look.tier) || !spec.biomes.includes(look.biomeId)) continue;
    const { tier } = look, record = records.get(actorId) ?? {};
    const actor = {
      ...a, fearless: spec.fearless, weaponClasses: spec.weaponClasses,
      int: record.int ?? a.int ?? (spec.canParley && tier >= 3 ? Math.max(12, spec.int) : spec.int),
      availableActions: a.availableActions.filter(k => spec.availableActions.includes(k)),
      parts: a.parts.filter(k => spec.parts.includes(k)),
    };
    const input = observationsFor(observations, actorId);
    const perception = observe(actor, tier, record, input, frame);
    const specialty = specialtyFor(spec, tier, actorId);
    const voice = intact(actor, 'throat') && !actor.silenced && !actor.interrupted;
    const canSignal = spec.canSignal && voice && actor.availableActions.includes('roar');
    const canSpeak = spec.canParley === true && voice && actor.availableActions.includes('idle');
    group.push({ actorId, actor, record, tier, specialty, canSignal, canSpeak, ...perception });
  }
  return group;
}

function speaker(group, roster, frame, roll) {
  const eligible = group.filter(m => m.canSpeak && m.actor.int >= 12 && !m.hazard);
  // A running camp owns the eight-second offer, including cancellation and cooldown.
  if (Object.hasOwn(roster, 'offer')) {
    const offer = roster.offer;
    return offer?.remainingMs > 0 && offer.dialogue.expiresAtMs > frame.simMs
      ? eligible.find(m => m.actorId === offer.dialogue.actorId) : null;
  }
  return eligible.sort((a, b) => b.tier - a.tier || byActor(a, b)).find(m =>
    m.target && !m.record.reviewMs && openParley(m.actor, {
      frame, roll, attacked: m.visible.some(o => o.kind === 'damage'),
      firstContact: !m.record.offeredFor?.includes('contact'), casualtyRatio: m.record.casualtyRatio,
    }));
}

function reserveDrops(group, roster, free, put, spec, frame) {
  const reserved = new Set(roster.taken);
  const requests = [];
  for (const m of group) {
    if (m.plan) continue;
    const { actor, record, actorId } = m;
    const hungry = spec.eats && record.hungry && actor.int < 12;
    const unarmed = !actor.equippedIds.length && intact(actor, 'arm_r') &&
      spec.weaponClasses.some(k => !['unarmed', 'bite', 'tail'].includes(k));
    if (!hungry && !unarmed) continue;
    const drops = m.visible.filter(o => ['food', 'weapon', 'item'].includes(o.kind) &&
      o.reachable !== false && reachable(frame, actorId, o.origin))
      .map(o => ({ id: o.sourceId, pos: o.origin, kind: o.kind }));
    for (const item of [...free(m), ...drops]) {
      if (item.visible === false || item.occlusion) continue;
      const d = distance(actor.pos, item.pos);
      const food = item.kind === 'food';
      if (food ? hungry && d <= 12 : unarmed && ['rack', 'weapon', 'item'].includes(item.kind) && d <= 10) {
        requests.push({ m, item, d, food, renew: record.itemId === item.id });
      }
    }
  }
  requests.sort((a, b) => Number(b.renew) - Number(a.renew) || a.d - b.d ||
    compare(a.item.id, b.item.id) || byActor(a.m, b.m));
  for (const { m, item, food } of requests) {
    if (m.plan || reserved.has(item.id)) continue;
    if (put(m, food ? 'feed' : 'scavenge', 'idle', item)) reserved.add(item.id);
  }
}

function combatRole(m, group) {
  if (m.specialty) return roles[m.specialty];
  if (m.actor.int <= 5) return 'attack';
  const allies = new Set(m.visible.filter(o => o.kind === 'ally').map(o => o.sourceId));
  const known = group.filter(other => other === m || allies.has(other.actorId));
  return assignRoles(known.map(other => other.actor), m.visible)[m.actorId];
}

function confront(m, spec, frame, roster, seats, group, put) {
  const { actor, actorId, target, record, visible, memory } = m;
  const { center, radiusM } = roster.spawn ?? frame;
  const family = spec.family.id;
  const home = family === 'skeleton' ? nearest(seats, 'alcove', 'lookout', 'route')
    : nearest(seats, 'den', 'reinforce', 'shelter', 'route');
  const outside = p => center && distance(p, center) > radiusM;
  const recall = visible.some(o => o.kind === 'recall');
  if (memory.state === 'RETURN_CAMP' || (family === 'skeleton' &&
      (recall || outside(actor.pos) || (memory.lastKnown && outside(memory.lastKnown))))) {
    return put(m, 'return', 'walk', home);
  }
  if (!target) {
    if (!memory.lastKnown || !['INVESTIGATE', 'SEARCH_LKP', 'CURIOUS'].includes(memory.state)) return;
    const sound = visible.find(o => ['sound', 'horn'].includes(o.kind) && o.simMs === memory.lastHeardMs &&
      distance(o.origin, memory.lastKnown) === 0);
    if (sound?.reachable === false || !reachable(frame, actorId, memory.lastKnown)) {
      return put(m, 'blocked', 'idle');
    }
    if (family === 'orc' && sound?.kind === 'horn') return put(m, 'regroup', 'run', home);
    const point = sound?.anchorId ? seats.find(a => a.id === sound.anchorId)
      : seats.filter(a => ['route', 'lookout'].includes(a.kind)).sort(byDistance(memory.lastKnown))[0];
    if (!point) return put(m, 'blocked', 'idle');
    return put(m, family === 'zombie' && sound ? 'follow_sound' : 'investigate', 'walk', point);
  }
  if (!reachable(frame, actorId, target.pos) || visible.some(o => o.sourceId === target.actorId &&
      (o.reachable === false || o.protected))) return put(m, 'hold', 'idle');
  const role = combatRole(m, group);
  const escape = nearest(seats, 'escape', 'den', 'shelter');
  const regroup = nearest(seats, 'reinforce', 'den', 'shelter', 'route');
  const decision = decideMonster(actor, {
    frame, target, role, parleyManaged: true, moves: m.tier ? MOVE_MATRIX : basicMoves,
    morale: record.morale, casualtyRatio: record.casualtyRatio,
    nestDistanceM: center ? distance(actor.pos, center) : undefined,
    regroup: regroup?.pos, escape: escape?.pos,
    ready: (id, key) => {
      const skill = skills.get(key);
      return skill && (!actor.knownActions || actor.knownActions.includes(skill.actionId)) &&
        frame.ready?.(id, key) === true;
    },
  });
  if (decision.action) return put(m, m.specialty ?? role, decision.clip, null, decision.action);
  // A wounded creature can retreat at a walk. Match the chosen destination as well as the gait.
  if (decision.kind === 'move' && actor.int <= 5 && escape && !actor.fearless &&
      record.morale < 25 && distance(decision.destination, escape.pos) === 0) {
    return put(m, 'retreat', decision.clip, escape);
  }
  if (decision.kind === 'move' && decision.clip === 'run') {
    return put(m, 'regroup', 'run', regroup);
  }
  if (family === 'skeleton') return put(m, 'guard', 'idle', nearest(seats, 'lookout', 'route'));
  if (family === 'ogre') return put(m, 'drive_off', intact(actor, 'throat') && !actor.silenced ? 'roar' : 'idle');
  const post = nearest(seats, role, 'route');
  return post && decision.kind === 'move' ? put(m, m.specialty ?? role, 'walk', post) : put(m, 'hold', 'idle');
}

/**
 * Read one rollCamp roster or current CampSimulation camp. Host observations are
 * per-observer stimulus lists (lookup by actorId, or rows tagged with observerId).
 * frame.ready and frame.reachable are the host's synchronous queries. Only the
 * host advances timers, confirms equipment, commits passage and submits intents.
 */
export function planCampDuties({ spec, roster, frame, anchors, observations, roll }) {
  if (!spec.family || !campEligible(spec, 0)) return [];
  const group = membersFor(spec, roster, frame, observations);
  const used = new Map();
  const tide = frame.highTide || frame.weather?.highTide;
  function free(m) {
    m.accessible ??= anchors.filter(a => a.active !== false && a.slots > 0 && a.reachable !== false &&
      !(tide && a.kind === 'shallows') && reachable(frame, m.actorId, a.pos)).sort(byDistance(m.actor.pos));
    return m.accessible.filter(a => (used.get(a.id) ?? 0) < a.slots);
  }
  function put(m, duty, clip, anchor, action = null) {
    if (!m.actor.availableActions.includes(clip)) return false;
    if (anchor) used.set(anchor.id, (used.get(anchor.id) ?? 0) + 1);
    m.plan = { actorId: m.actorId, duty, anchorId: anchor?.id ?? null, clip, action };
    return true;
  }
  const { day = 0, phase } = frame.date;
  const peace = roster.passageUntil > day;
  const leader = !peace && speaker(group, roster, frame, roll);
  const guards = group.filter(m => m.canSignal && !m.hazard);
  const start = guards.length ? (day * 2 + Number(phase === 'night')) % guards.length : 0;
  const rotation = [...guards.slice(start), ...guards.slice(0, start)];
  const watchCount = guards.length >= 8 ? 2 : 1;
  const caller = Object.hasOwn(roster, 'horn') ? guards.find(m => m.actorId === roster.horn?.actorId)
    : !roster.alarmed && rotation.slice(0, watchCount).find(m => m.target);
  for (const m of group) {
    if (m.actor.interrupted) m.plan = wait(m);
    else if (m.hazard) put(m, 'evade', 'run', nearest(free(m), 'escape', 'shelter', 'den'));
    else if (peace || leader) put(m, m === leader ? 'parley' : 'hold', 'idle');
    else if (m === caller) put(m, 'signal', 'roar');
    else if (confront(m, spec, frame, roster, free(m), group, put) === undefined) continue;
    // A missing emergency clip cannot release a threatened member back to scavenging.
    m.plan ??= wait(m);
  }

  // A vacated post goes to the next living member able to reach it and sound the alarm.
  let staffed = 0;
  for (const m of rotation) {
    if (m.plan || staffed >= watchCount) continue;
    const seats = free(m);
    const watch = scheduleAt(spec, frame, 'sentry', seats);
    const post = (tide && spec.family.id === 'lizardfolk' && nearest(seats, 'reeds')) ||
      seats.find(a => a.id === watch.anchorId);
    if (post && put(m, watch.activity, watch.clip, post)) staffed++;
  }
  reserveDrops(group, roster, free, put, spec, frame);
  const chats = new Map();
  for (const m of group) {
    if (m.plan) continue;
    const seats = free(m);
    const { activity, anchorId, clip } = scheduleAt(spec, frame, m.actor.role, seats);
    const anchor = seats.find(a => a.id === anchorId);
    if (!['sleep', 'shelter', 'dormant'].includes(activity)) {
      const post = m.specialty && nearest(seats, roles[m.specialty]);
      if (post && put(m, m.specialty, 'idle', post)) continue;
      const command = m.tier >= 3 && nearest(seats, 'command');
      if (command && put(m, 'command', 'idle', command)) continue;
    }
    if (!anchor) continue;
    if (activity === 'wade' && anchor.kind !== 'shallows') put(m, 'hide', 'prowl', anchor);
    else if (activity === 'maintain_bell' && (anchor.kind !== 'bell' || !intact(m.actor, 'arm_r'))) {
      const route = nearest(seats, 'route', 'den');
      if (route) put(m, 'patrol', spec.animationMap.patrol, route);
    } else if (activity === 'chat') {
      const invited = !Object.hasOwn(roster, 'chat') ||
        (roster.chat?.fire === anchor.id && roster.chat.ids.includes(m.actorId) && roster.chat.remainingMs > 0);
      const count = chats.get(anchor.id) ?? 0;
      if (invited && !roster.cooldown && m.canSpeak && anchor.kind === 'fire' &&
          !(m.memory.suspicion >= 20) && count < 4 && put(m, 'chat', clip, anchor)) {
        chats.set(anchor.id, count + 1);
      } else put(m, 'idle', 'idle', anchor);
    } else put(m, activity, clip, anchor);
  }
  return group.map(m => {
    const plan = m.plan ?? wait(m);
    return plan.duty === 'chat' && chats.get(plan.anchorId) < 2 ? { ...plan, duty: 'idle' } : plan;
  });
}
