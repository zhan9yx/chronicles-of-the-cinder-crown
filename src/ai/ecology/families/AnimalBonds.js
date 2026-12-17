import { sourcesFor } from '../../../domain/world/WorldSources.js';
import { CANONICAL_DAY_PHASES, DEFAULT_DAYS_PER_SEASON } from '../../../time/CalendarRules.js';
import { familyLook } from '../FamilyProfile.js';
import { scheduleAt } from '../SpeciesEcology.js';
import { activityMatrix } from './ActivityMatrix.js';

const familiar = 2, maxTrust = 5;
const minSearchMs = 8000, maxSearchMs = 14000;
const CUE_ENTER_MS = 200;
const CUE_EXIT_MS = 250;
const REACTION_DURATION_MS = Object.freeze({
  soothe: 1900,
  care: 1900,
});
const MOBILE_WORK_ACTIVITIES = new Set(['carry', 'unload', 'haul']);
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const jobs = { hound: ['track', 'guard'], horse: ['haul'], donkey: ['carry', 'unload'], cattle: ['plow'] };
const cycles = {
  milking: { days: 1, phases: ['dawn', 'morning', 'dusk'] },
  shearing: { days: DEFAULT_DAYS_PER_SEASON, seasons: ['spring', 'autumn'] },
  egg_laying: { days: 1, phases: ['dawn', 'morning'] },
};
const id = value => typeof value === 'string' && !!value.trim();
const count = n => Number.isSafeInteger(n) && n >= 0;
const point = p => p && [p.x, p.y, p.z].every(Number.isFinite);
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const fail = reason => ({ ok: false, reason });
const success = (...events) => ({ ok: true, events });

function check(condition) {
  if (!condition) throw RangeError('Invalid domestic animal state');
}

function computeCuePhase(simMs, startSimMs, endSimMs) {
  const elapsed = Math.max(0, simMs - startSimMs);
  if (endSimMs !== null && Number.isFinite(endSimMs)) {
    const duration = Math.max(1, endSimMs - startSimMs);
    const edge = Math.min(CUE_ENTER_MS, duration * 0.2);
    const exitEdge = Math.min(CUE_EXIT_MS, duration * 0.2);
    if (elapsed < edge) return 'enter';
    if (simMs >= endSimMs - exitEdge) return 'exit';
    return 'hold';
  }
  return elapsed < CUE_ENTER_MS ? 'enter' : 'hold';
}

function lookupMatrixEntry(familyId, activity) {
  if (!id(familyId) || !id(activity) || !hasOwn(activityMatrix, familyId)) return null;
  const row = activityMatrix[familyId];
  for (const list of [row.reactions, row.routines]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (item?.activity === activity) return item;
    }
  }
  return null;
}

function attachDomesticCue(decision, r, spec, actor, frame, verifyTarget, reaction, nextReactions, nextCueStarts, activeCueKeys) {
  if (!decision || decision.clip === null) return;
  const { actorId } = r;
  let activeReaction = reaction ?? null;
  if (activeReaction && activeReaction.endSimMs !== null && frame.simMs >= activeReaction.endSimMs) {
    nextReactions.delete(actorId);
    activeReaction = null;
  }
  const familyId = spec.family?.id ?? r.speciesId;
  const anchorId = decision.anchorId ?? null;
  let sourceId = null;
  let startSimMs = frame.simMs;
  let endSimMs = null;
  let targetId = null;
  let primitive = null;

  if (r.frightened || actor.danger) {
    const entry = lookupMatrixEntry(familyId, decision.activity);
    if (activeReaction && (activeReaction.type === 'startle' || activeReaction.type === 'hurt')) {
      sourceId = `bond:${activeReaction.type}:${activeReaction.eventId}`;
      startSimMs = activeReaction.startSimMs;
    } else {
      sourceId = `bond:${decision.activity}:${actorId}:${anchorId ?? 'none'}`;
    }
    const needsAnchor = entry?.anchor?.contact === true && !anchorId;
    primitive = needsAnchor
      ? (entry.fallback?.primitive ?? null)
      : (entry?.primitive ?? (decision.activity === 'refuse' ? 'refuse' : 'startle'));
  } else if (activeReaction && (activeReaction.type === 'soothe' || activeReaction.type === 'care')) {
    const entry = lookupMatrixEntry(familyId, activeReaction.type);
    targetId = verifyTarget(activeReaction.ownerId);
    const needsCaretaker = entry?.requires?.includes('caretaker_reachable') === true && !targetId;
    primitive = needsCaretaker
      ? (entry.fallback?.primitive ?? 'look')
      : (entry?.primitive ?? 'relax');
    sourceId = `bond:${activeReaction.type}:${activeReaction.eventId}`;
    startSimMs = activeReaction.startSimMs;
    endSimMs = activeReaction.endSimMs;
  } else {
    const entry = lookupMatrixEntry(familyId, decision.activity);
    if (!entry || entry.primitive === null) return;
    targetId = verifyTarget(decision.targetId);
    const ownerReachable = Boolean(r.ownerId && verifyTarget(r.ownerId));
    const needsAnchor = entry.anchor?.contact === true && !anchorId && !MOBILE_WORK_ACTIVITIES.has(decision.activity);
    const needsOwner = entry.requires?.includes('owner_bound') === true && !ownerReachable;
    const needsCaretaker = entry.requires?.includes('caretaker_reachable') === true && !ownerReachable;
    primitive = (needsAnchor || needsOwner || needsCaretaker)
      ? (entry.fallback?.primitive ?? null)
      : entry.primitive;
    sourceId = `bond:${decision.activity}:${actorId}:${anchorId ?? targetId ?? 'none'}`;
  }

  if (!id(primitive) || !id(sourceId)) return;
  const startKey = JSON.stringify([actorId, sourceId]);
  if (nextCueStarts.has(startKey)) {
    startSimMs = nextCueStarts.get(startKey);
  } else {
    nextCueStarts.set(startKey, startSimMs);
  }
  activeCueKeys.add(startKey);
  decision.cue = Object.freeze({
    sourceId,
    startSimMs,
    endSimMs,
    anchorId,
    targetId,
    phase: computeCuePhase(frame.simMs, startSimMs, endSimMs),
    primitive,
  });
}

function record(actorId, speciesId) {
  return { actorId, speciesId, ownerId: null, trust: new Map(), frightened: false,
    partySlot: null, rideSlot: null, pending: null, following: false, work: null,
    lostAtMs: null, nextProductDay: 0 };
}

function signal(r, type, cause, fields = {}) {
  return { eventId: JSON.stringify(['animal', r.actorId, type, cause]), type, actorId: r.actorId,
    payload: { ownerId: r.ownerId, ...fields } };
}

function interrupt(r, cause, leave) {
  const events = [];
  if (r.pending) events.push(signal(r, 'requestCancelled', cause, r.pending));
  r.pending = null;
  if (r.rideSlot) events.push(signal(r, 'slotReleased', cause, { kind: 'mount', slotId: r.rideSlot }));
  r.rideSlot = null;
  if (leave) {
    if (r.partySlot) events.push(signal(r, 'slotReleased', [cause, 'party'], { kind: 'recruit', slotId: r.partySlot }));
    r.partySlot = r.work = r.lostAtMs = null;
    r.following = false;
  }
  return events;
}

function produce(r, actor, date, type) {
  const cycle = cycles[type];
  if (date.day < r.nextProductDay) return fail('cooldown');
  if ((cycle.seasons && !cycle.seasons.includes(date.season)) ||
      (cycle.phases && !cycle.phases.includes(date.phase))) return fail('out_of_season_or_phase');
  const source = { via: 'drop', from: [r.speciesId], where: actor.habitatId, event: type };
  if (!sourcesFor(source).length) return fail('no_matching_source');
  r.nextProductDay = date.day + cycle.days;
  // One source per animal and cycle, independent of the owner or the input receipt.
  return success(signal(r, 'yieldOpportunity', [type, date.day], source));
}

function interact(r, actor, date, { type, eventId, payload }) {
  const { ownerId, duty } = payload;
  const trust = r.trust.get(ownerId) ?? 0;
  if (type === 'startle' || type === 'hurt') {
    r.frightened = true;
    if (type === 'hurt' && trust) r.trust.set(ownerId, Math.max(0, trust - 2));
    return success(...interrupt(r, eventId, false));
  }
  if (type === 'care') {
    r.trust.set(ownerId, Math.min(maxTrust, trust + 1));
    return success();
  }
  if (r.ownerId && r.ownerId !== ownerId) return fail('not_owner');
  if (type === 'leave' || type === 'release') {
    if (!r.ownerId) return fail('untamed');
    const events = interrupt(r, eventId, true);
    if (type === 'release') r.ownerId = null;
    return success(...events);
  }
  if (type === 'dismount') {
    if (!r.rideSlot) return fail('not_mounted');
    const slotId = r.rideSlot;
    r.rideSlot = null;
    return success(signal(r, 'slotReleased', eventId, { kind: 'mount', slotId }));
  }
  if (trust < familiar) return fail('unfamiliar');
  if (type === 'soothe') {
    if (actor.danger) return fail('danger');
    r.frightened = false;
    return success();
  }
  if (type === 'slotResult') {
    if (!r.pending || r.pending.requestId !== payload.requestId || typeof payload.accepted !== 'boolean')
      return fail('stale_request');
    if (payload.accepted) {
      if (r.frightened || actor.danger) return fail('frightened');
      if (!id(payload.slotId)) return fail('missing_slot');
      if (r.pending.kind === 'mount') r.rideSlot = payload.slotId;
      else {
        r.partySlot = payload.slotId;
        r.following = true;
      }
    }
    r.pending = null;
    return success();
  }
  if (r.frightened || actor.danger) return fail('frightened');
  if (type === 'tame') {
    if (r.ownerId) return fail('already_owned');
    r.ownerId = ownerId;
    return success();
  }
  if (!r.ownerId) return fail('untamed');
  if (type === 'recruit' || type === 'mount') {
    if (r.pending || (type === 'recruit' ? r.partySlot : r.rideSlot)) return fail('occupied');
    if (type === 'mount' && r.speciesId !== 'horse') return fail('not_rideable');
    r.pending = { kind: type, requestId: eventId };
    return success(signal(r, type === 'mount' ? 'mountRequested' : 'recruitRequested', eventId, r.pending));
  }
  if (type === 'stay' || type === 'follow' || type === 'recall') {
    if (!r.partySlot || (type === 'recall' && r.speciesId !== 'hound')) return fail('cannot_follow');
    r.following = type !== 'stay';
    if (!r.following) r.lostAtMs = null;
  } else if (type === 'work') {
    if (!jobs[r.speciesId]?.includes(duty) || (duty === 'unload' && r.work !== 'carry'))
      return fail('unsupported_work');
    r.work = duty;
  } else if (type === 'stopWork') r.work = null;
  else if (Object.hasOwn(cycles, type)) return produce(r, actor, date, type);
  else return fail('unsupported_action');
  return success();
}

function decide(r, spec, actor, frame, connected, anchors, occupied) {
  const { actorId, speciesId, ownerId } = r;
  const clips = actor.availableActions ?? spec.availableActions;
  function choose(activity, anchorId = null, targetId = null) {
    const clip = spec.animationMap[activity];
    if (!spec.availableActions.includes(clip) || !clips.includes(clip) ||
        (actor.brokenParts?.includes('leg') && ['walk', 'run', 'prowl', 'swim'].includes(clip))) {
      return { actorId, activity: 'wait', anchorId: null, targetId: null, clip: clips.includes('idle') ? 'idle' : null };
    }
    if (anchorId) occupied.set(anchorId, (occupied.get(anchorId) ?? 0) + 1);
    return { actorId, activity, anchorId, targetId, clip };
  }
  const open = anchors.filter(a => (occupied.get(a.id) ?? 0) < a.slots);
  const find = kind => open.find(a => a.kind === kind);
  if ((r.frightened || actor.danger) && speciesId === 'donkey') return choose('refuse');
  if (r.frightened || actor.danger) {
    if (speciesId === 'sheep' && find('herd')) return choose('huddle', find('herd').id);
    const refuge = find('shelter') ?? find('bed');
    return choose(speciesId === 'cat' && refuge ? 'hide' : 'avoid', refuge?.id);
  }
  if ((r.following || r.work || r.rideSlot) && !connected)
    return choose(r.lostAtMs !== null && frame.simMs >= r.lostAtMs ? 'lost' : 'wait');
  if (r.rideSlot) return choose('ridden', null, ownerId);
  const routine = scheduleAt(spec, frame, null, open);
  if (routine.activity !== 'shelter') {
    if (r.work) {
      const kind = { track: 'trail', guard: 'gate', plow: 'field' }[r.work];
      if (kind) return find(kind) ? choose(r.work, find(kind).id) : choose('wait');
      return choose(r.work, null, ownerId);
    }
    if (r.following) return choose(speciesId === 'hound' ? 'recall' : 'follow', null, ownerId);
    if (speciesId === 'cat' && connected && r.trust.get(ownerId) >= familiar && routine.activity === 'bask')
      return choose('approach', null, ownerId);
    const contest = routine.activity === 'crowd' ? 'gate' : routine.activity === 'feed' ? 'trough' : null;
    if (contest && !find(contest) && anchors.some(a => a.kind === contest))
      return choose(contest === 'gate' ? 'yield' : 'compete');
  }
  return routine.anchorId ? choose(routine.activity, routine.anchorId) : choose('wait');
}

function readSave(save, profiles) {
  check(save?.schemaVersion === 1 && count(save.simMs) && count(save.day) &&
    Array.isArray(save.records) && Array.isArray(save.seen) && save.seen.every(id));
  const seen = new Set(save.seen), records = new Map(), pending = new Set();
  check(seen.size === save.seen.length && !seen.has(undefined));
  for (const row of save.records) {
    const { actorId, speciesId, ownerId, partySlot, rideSlot, following, work, lostAtMs, nextProductDay } = row;
    check(id(actorId) && !records.has(actorId) && profiles.has(speciesId) && Array.isArray(row.trust));
    const trust = new Map();
    for (const pair of row.trust) {
      check(Array.isArray(pair) && pair.length === 2 && id(pair[0]) && pair[0] !== actorId &&
        !trust.has(pair[0]) && count(pair[1]) && pair[1] <= maxTrust);
      trust.set(pair[0], pair[1]);
    }
    check((ownerId === null || trust.has(ownerId)) && typeof row.frightened === 'boolean' &&
      (partySlot === null || (ownerId && id(partySlot))) && typeof following === 'boolean' && (!following || partySlot) &&
      (rideSlot === null || (ownerId && speciesId === 'horse' && !row.frightened && id(rideSlot))) &&
      (work === null || (ownerId && jobs[speciesId]?.includes(work))) &&
      (lostAtMs === null || (following && count(lostAtMs) && lostAtMs <= save.simMs + maxSearchMs)) &&
      count(nextProductDay) && nextProductDay <= save.day + DEFAULT_DAYS_PER_SEASON);
    const r = record(actorId, speciesId);
    check(Object.keys(row).every(k => Object.hasOwn(r, k)));
    if (row.pending !== null) {
      const { kind, requestId } = row.pending;
      check(ownerId && !row.frightened && trust.get(ownerId) >= familiar &&
        seen.has(requestId) && !pending.has(requestId) &&
        ((kind === 'mount' && speciesId === 'horse' && !rideSlot) || (kind === 'recruit' && !partySlot)));
      pending.add(requestId);
      r.pending = { kind, requestId };
    }
    records.set(actorId, { ...r, ownerId, trust, frightened: row.frightened, partySlot, rideSlot,
      following, work, lostAtMs, nextProductDay });
  }
  return { seen, records };
}

/**
 * Host input only. step receives animals (actorId, speciesId or appearance, pos,
 * habitatId, optional anchors/danger) and nearby people (actorId, pos) in metres.
 * Call step again after loading to supply live positions. No scene objects are saved.
 *
 * apply targets the animal, with payload.ownerId identifying the person. The host
 * verifies care, site conditions and slot receipts via canCare(animalId, ownerId,
 * type, payload). canReach(animalId, pos, targetId) must also approve contact.
 * Both entry points return their own events exactly once. Answer a recruit/mount
 * request with slotResult {ownerId, requestId, accepted, slotId?} after allocation.
 */
export class AnimalBonds {
  #profiles;
  #roll;
  #canReach;
  #canCare;
  #cuesEnabled;
  #records = new Map();
  #seen = new Set();
  #live = new Map();
  #reactions = new Map();
  #cueStarts = new Map();
  #date = null;
  #day = 0;
  #simMs = 0;
  #busy = false;

  constructor({ profiles, roll, canReach, canCare, cues = false, motion = false, growth = null }) {
    this.#profiles = new Map(Object.entries(profiles));
    for (const [key, spec] of this.#profiles) {
      check(spec.speciesId === key && spec.family?.id === key && spec.family.social === 'domestic' &&
        spec.family.relation === 'friendly');
    }
    check([roll, canReach, canCare].every(fn => typeof fn === 'function'));
    this.#roll = roll;
    this.#canReach = canReach;
    this.#canCare = canCare;
    this.#cuesEnabled = Boolean(cues === true || motion === true || growth?.motion === true);
  }

  #reachable(actorId, target, targetId) {
    return target && target.alive !== false && point(target.pos) &&
      this.#canReach(actorId, target.pos, targetId) === true;
  }

  apply(event) {
    if (this.#busy || !this.#profiles) return fail('unavailable');
    const { eventId, type, actorId, payload } = event ?? {};
    const r = this.#records.get(actorId);
    if (!r || !id(eventId) || !id(type) || !payload || typeof payload !== 'object' || Array.isArray(payload))
      return fail('invalid_event');
    if (this.#seen.has(eventId)) return fail('duplicate_event');
    const { ownerId, duty, requestId, accepted, slotId } = payload;
    const fact = type === 'hurt' || type === 'startle';
    const remote = ['leave', 'release', 'dismount'].includes(type) ||
      (type === 'slotResult' && accepted === false);
    if ((!fact || ownerId != null) && (!id(ownerId) || ownerId === actorId)) return fail('invalid_owner');
    const actor = this.#live.get(actorId);
    this.#busy = true;
    try {
      if (!fact && this.#canCare(actorId, ownerId, type, { ...payload }) !== true) return fail('denied');
      if (!remote && (!actor || actor.alive === false ||
          (!fact && !this.#reachable(actorId, this.#live.get(ownerId), ownerId)))) return fail('unreachable');
      const result = interact(r, actor, this.#date, { eventId, type, payload: { ownerId, duty, requestId, accepted, slotId } });
      if (result.ok) {
        this.#seen.add(eventId);
        if (this.#cuesEnabled) {
          if (type === 'startle' || type === 'hurt') {
            this.#reactions.set(actorId, {
              type, eventId, ownerId: null, startSimMs: this.#simMs,
              endSimMs: null,
            });
          } else if (type === 'soothe') {
            this.#reactions.set(actorId, {
              type, eventId, ownerId, startSimMs: this.#simMs,
              endSimMs: this.#simMs + REACTION_DURATION_MS.soothe,
            });
          } else if (type === 'care' && !r.frightened) {
            this.#reactions.set(actorId, {
              type, eventId, ownerId, startSimMs: this.#simMs,
              endSimMs: this.#simMs + REACTION_DURATION_MS.care,
            });
          } else if (type === 'leave' || type === 'release') {
            this.#reactions.delete(actorId);
          }
        }
      }
      return result;
    } finally {
      this.#busy = false;
    }
  }

  #separation(r, connected, simMs, events) {
    if (!r.following) return;
    if (connected) {
      if (r.lostAtMs !== null && this.#simMs >= r.lostAtMs) events.push(signal(r, 'found', r.lostAtMs));
      r.lostAtMs = null;
    } else if (r.lostAtMs === null) {
      const sample = this.#roll(JSON.stringify([r.actorId, r.ownerId, simMs, 'search']));
      check(Number.isFinite(sample) && sample >= 0 && sample < 1);
      r.lostAtMs = simMs + minSearchMs + Math.floor(sample * (maxSearchMs - minSearchMs + 1));
    } else if (this.#simMs < r.lostAtMs && simMs >= r.lostAtMs) {
      events.push(signal(r, 'lost', r.lostAtMs));
    }
  }

  step(frame, actors) {
    check(this.#profiles && !this.#busy && count(frame.simMs) && frame.simMs >= this.#simMs &&
      count(frame.date.day) && frame.date.day >= this.#day && CANONICAL_DAY_PHASES.includes(frame.date.phase));
    const live = new Map(), animals = new Map(), next = new Map(this.#records), occupied = new Map();
    const emitCues = this.#cuesEnabled && frame.paused !== true;
    const nextReactions = emitCues ? new Map(this.#reactions) : null;
    const nextCueStarts = emitCues ? new Map(this.#cueStarts) : null;
    const activeCueKeys = emitCues ? new Set() : null;
    const decisions = [], events = [];
    this.#busy = true;
    try {
      for (const actor of actors) {
        const { actorId, appearance, pos, alive, danger, habitatId } = actor;
        const speciesId = actor.speciesId ?? appearance?.speciesId;
        check(id(actorId) && !live.has(actorId) && point(pos));
        if (next.has(actorId)) check(next.get(actorId).speciesId === speciesId);
        if (this.#profiles.has(speciesId)) {
          const spec = this.#profiles.get(speciesId);
          if (appearance) {
            check(appearance.actorId === actorId && id(appearance.paletteId) &&
              id(appearance.appearanceHash) && Array.isArray(appearance.equippedIds));
            familyLook(spec, appearance);
          }
          if (!next.has(actorId)) next.set(actorId, record(actorId, speciesId));
          animals.set(actorId, actor);
        }
        live.set(actorId, { pos: { x: pos.x, y: pos.y, z: pos.z }, alive, danger, habitatId });
      }
      for (const actorId of [...next.keys()].sort()) {
        const actor = animals.get(actorId);
        const r = { ...next.get(actorId) };
        next.set(actorId, r);
        if (actor?.alive === false) {
          events.push(...interrupt(r, frame.simMs, true));
          nextReactions?.delete(actorId);
          continue;
        }
        const connected = actor && r.ownerId && this.#reachable(actorId, live.get(r.ownerId), r.ownerId);
        this.#separation(r, connected, frame.simMs, events);
        if (!actor) {
          nextReactions?.delete(actorId);
          continue;
        }
        const anchors = (actor.anchors ?? frame.anchors ?? []).filter(a =>
          id(a.id) && a.active !== false && count(a.slots) && a.slots > 0 && this.#reachable(actorId, a, a.id))
          .sort((a, b) => compare(a.id, b.id));
        const spec = this.#profiles.get(r.speciesId);
        const decision = decide(r, spec, actor, frame, connected, anchors, occupied);
        if (emitCues) {
          const verifyTarget = tid => (id(tid) && this.#reachable(actorId, live.get(tid), tid) ? tid : null);
          attachDomesticCue(
            decision, r, spec, actor, frame, verifyTarget,
            nextReactions.get(actorId), nextReactions, nextCueStarts, activeCueKeys,
          );
          if (!r.frightened && !actor.danger) {
            const cur = nextReactions.get(actorId);
            if (cur && (cur.type === 'startle' || cur.type === 'hurt')) nextReactions.delete(actorId);
          }
        }
        decisions.push(decision);
      }
      this.#date = { day: frame.date.day, phase: frame.date.phase, season: frame.date.season };
      this.#day = frame.date.day;
      this.#simMs = frame.simMs;
      this.#live = live;
      this.#records = next;
      if (emitCues) {
        this.#reactions = nextReactions;
        for (const key of nextCueStarts.keys()) {
          if (!activeCueKeys.has(key)) nextCueStarts.delete(key);
        }
        this.#cueStarts = nextCueStarts;
      }
      return { decisions, events };
    } finally {
      this.#busy = false;
    }
  }

  relationship(actorId, ownerId) {
    const r = this.#records.get(actorId);
    if (!r || !id(ownerId)) return null;
    const owned = ownerId === r.ownerId;
    return { owned, trust: r.trust.get(ownerId) ?? 0, frightened: r.frightened,
      joined: owned && !!r.partySlot, mounted: owned && !!r.rideSlot, following: owned && r.following,
      work: owned ? r.work : null, lost: owned && r.lostAtMs !== null && this.#simMs >= r.lostAtMs,
      nextProductDay: owned ? r.nextProductDay : null };
  }

  // Only a live, owned domestic animal may contribute a saddle reservation.
  // A saved relationship without a fresh world sample is insufficient.
  rideFacts(actorId, ownerId) {
    const r = this.#records.get(actorId), actor = this.#live.get(actorId);
    if (!this.#profiles || !r || r.speciesId !== 'horse' || r.ownerId !== ownerId ||
        !actor || actor.alive === false || actor.danger || r.frightened ||
        !this.#reachable(actorId,this.#live.get(ownerId),ownerId)) return null;
    return {ownerId,trusted:(r.trust.get(ownerId) ?? 0) >= familiar,slotId:r.rideSlot,
      requestId:r.pending?.kind === 'mount' ? r.pending.requestId : null};
  }

  // Lease cleanup must still work after distance, trust or care permission changes.
  releaseRide(actorId, ownerId, slotId) {
    const r = this.#records.get(actorId);
    if (!r || r.ownerId !== ownerId || !id(slotId) || r.rideSlot !== slotId) return false;
    r.rideSlot = null;
    return true;
  }

  serialize() {
    check(this.#profiles);
    const records = [...this.#records.values()].sort((a, b) => compare(a.actorId, b.actorId)).map(r => ({
      ...r, pending: r.pending && { ...r.pending }, trust: [...r.trust].sort(([a], [b]) => compare(a, b)),
    }));
    return { schemaVersion: 1, day: this.#day, simMs: this.#simMs, seen: [...this.#seen].sort(), records };
  }

  restore(save) {
    check(this.#profiles && !this.#busy);
    const { records, seen } = readSave(save, this.#profiles);
    this.#records = records;
    this.#seen = seen;
    this.#day = save.day;
    this.#simMs = save.simMs;
    this.#date = null;
    this.#live.clear();
    this.#reactions.clear();
    this.#cueStarts.clear();
  }

  dispose() {
    check(!this.#busy);
    this.#profiles = this.#roll = this.#canCare = this.#canReach = this.#date = null;
    this.#records.clear();
    this.#live.clear();
    this.#seen.clear();
    this.#reactions.clear();
    this.#cueStarts.clear();
  }
}
