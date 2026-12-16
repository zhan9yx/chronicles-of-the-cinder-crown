import { CANONICAL_DAY_PHASES, enumerateCrossedPhaseBoundaries, SECONDS_PER_DAY } from '../../time/CalendarRules.js';
import { SPECIES, scheduleAt } from './SpeciesEcology.js';
import { rollCamp, promoteSurvivors, appearance, campEligible } from './VariantSpawner.js';
import { allocateSight, cadenceHz, sense } from './CampPerception.js';
import { assignRoles, decideMonster } from './MonsterTactics.js';
import { openParley, resolveParley } from './MonsterParley.js';
import { MOVE_MATRIX } from './MoveRepertoire.js';
import {
  buildActorSubject,
  chooseIntent,
  deriveActorValues,
  deriveFactMemoryUpdates,
  normalizeKnownList,
  pruneKnownFacts,
  recordKnownFact,
  resolveFrameGameSec,
  toDecisionFrame,
  toEntityKey,
  validateActorValues,
} from '../DecisionPolicy.js';
import { isForageVerb, parseSiteSubjectKey } from './ForageRequests.js';

const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byId = (a, b) => compare(a.actorId, b.actorId);
const byCamp = (a, b) => compare(a.spawn.regionId, b.spawn.regionId) || compare(a.spawn.campId, b.spawn.campId);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const point = ({ x, y, z }) => ({ x, y, z });
const validPoint = p => p && [p.x, p.y, p.z].every(Number.isFinite);
const id = value => typeof value === 'string' && !!value.trim();
const count = value => Number.isSafeInteger(value) && value >= 0;
const ids = list => Array.isArray(list) && list.every(id) && new Set(list).size === list.length;
const empty = () => ({ decisions: [], sounds: [], appearances: [] });
const FORAGE_GRANT_TTL_SEC = 600;
const FORAGE_REJECT_TTL_SEC = 300;
const FORAGE_MEMORY_REASONS = new Set([
  'denied', 'unauthorized', 'no_access', 'forbidden', 'unsupported', 'unbound', 'unbound_source',
  'depleted', 'already_claimed', 'already_committed', 'not_ready', 'missing_source',
  'no_matching_source', 'unavailable',
]);

function isSiteSuppressed(suppressed, actorId, siteKey, gameSec) {
  const entries = suppressed.get(actorId);
  if (!entries) return false;
  const row = entries.get(siteKey);
  if (!row) return false;
  if (gameSec >= row.untilSec) {
    entries.delete(siteKey);
    if (!entries.size) suppressed.delete(actorId);
    return false;
  }
  return true;
}

function suppressSite(suppressed, actorId, siteKey, untilSec, reason) {
  if (!Number.isFinite(untilSec)) return;
  let entries = suppressed.get(actorId);
  if (!entries) {
    entries = new Map();
    suppressed.set(actorId, entries);
  }
  const prev = entries.get(siteKey);
  if (!prev || untilSec > prev.untilSec) entries.set(siteKey, { untilSec, reason });
}

function validDropCue(s, gameSec, worldId, domainId, floorId) {
  if (s.visible === false || s.occlusion || s.hidden === true || s.occluded === true || s.alive === false) {
    return false;
  }
  if (s.kind !== 'food') return true;
  if (s.available === false || s.bound === false) return false;
  const parsedSite = parseSiteSubjectKey(s.sourceId);
  if (parsedSite && worldId && parsedSite.worldId !== worldId) return false;
  const cueDomain = Number.isSafeInteger(s.domainId) ? s.domainId : parsedSite?.domainId;
  const cueFloor = Number.isSafeInteger(s.floorId) ? s.floorId : parsedSite?.floorId;
  if (Number.isSafeInteger(domainId) && cueDomain !== undefined && cueDomain !== domainId) return false;
  if (Number.isSafeInteger(floorId) && cueFloor !== undefined && cueFloor !== floorId) return false;
  if (s.observedAt !== undefined && (!Number.isFinite(s.observedAt) || s.observedAt < 0 || s.observedAt > gameSec)) {
    return false;
  }
  if (s.expiresAt !== undefined && s.expiresAt !== null && (!Number.isFinite(s.expiresAt) || gameSec >= s.expiresAt)) {
    return false;
  }
  return true;
}
// A veteran learns one additional manoeuvre compatible with its existing anatomy.
const basicMoves = Object.values(MOVE_MATRIX).flat().filter(move =>
  move.skillId !== 'unarmed_guard_parry' && move.skillId !== 'claw_leap');

function canonical(value) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean' || Number.isFinite(value)) return value;
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
  }
  throw TypeError('Non-JSON ecology state');
}

function validate(data,species) {
  if (!Array.isArray(data.camps) || !count(data.cursor) || !ids(data.lords?.map(l => l.family)) ||
      data.lords.some(l => !id(l.owner)) || !(data.lastTick === null || count(data.lastTick)) ||
      !ids(data.camps.map(c => c.spawn.campId))) throw RangeError('Invalid camp index');
  const assigned = new Set();
  for (const c of data.camps) {
    const s = c.spawn;
    if (!validPoint(s.center) || !id(s.regionId) || !id(s.biomeId) || !count(s.capacity) ||
        !Array.isArray(s.allowedTiers) || !ids(s.anchors.map(a => a.id)) ||
        s.anchors.some(a => !validPoint(a.pos) || !count(a.slots)) ||
        !ids(c.events) || !ids(c.taken) || !count(c.elapsed) || !count(c.cooldown) || !count(c.now) ||
        !count(c.coarseMs) || !Number.isSafeInteger(c.intervalSequence) ||
        !(c.phase === null || CANONICAL_DAY_PHASES.includes(c.phase)) ||
        !(c.passageUntil === null || count(c.passageUntil)) || typeof c.alarmed !== 'boolean' ||
        !Array.isArray(c.actors) || c.actors.length > s.capacity ||
        c.actors.length !== c.records.length || c.actors.length !== c.appearances.length ||
        !(c.lastDay === null || count(c.lastDay)) ||
        !(c.gameSec === undefined || (typeof c.gameSec === 'number' && Number.isFinite(c.gameSec) && c.gameSec >= 0))) {
      throw RangeError('Invalid camp');
    }
    for (const [i, a] of c.actors.entries()) {
      const r = c.records[i], look = c.appearances[i];
      if (!id(a.actorId) || assigned.has(a.actorId) || !validPoint(a.pos) || typeof a.alive !== 'boolean' ||
          !Number.isFinite(a.hpRatio) || a.hpRatio < 0 || a.hpRatio > 1 ||
          !ids(a.parts) || !ids(a.brokenParts) || !ids(a.equippedIds) || !ids(a.availableActions) ||
          r.actorId !== a.actorId || !count(r.survivalWins) || !count(r.reviewMs) ||
          !Number.isSafeInteger(r.lastSightTick) || !ids(r.offeredFor) ||
          !(r.itemId === null || id(r.itemId)) || !Number.isFinite(r.morale) ||
          !Array.isArray(r.pending) || r.pending.some(s => !validPoint(s.origin) || !id(s.sourceId)) ||
          !['ROUTINE', 'CURIOUS', 'INVESTIGATE', 'COMBAT', 'SEARCH_LKP', 'RETURN_CAMP'].includes(r.memory?.state) ||
          !Number.isFinite(r.memory.suspicion) || r.memory.suspicion < 0 || r.memory.suspicion > 100 ||
          !count(r.memory.searchDurationMs) || !count(r.memory.searchMs ?? 0) ||
          (r.memory.state === 'COMBAT' && (!id(r.memory.targetId) || !validPoint(r.memory.lastKnown))) ||
          (r.memory.lastKnown && !validPoint(r.memory.lastKnown)) ||
          (r.anchorId !== null && !s.anchors.some(anchor => anchor.id === r.anchorId)) ||
          (r.values !== undefined && validateActorValues(r.values).ok === false) ||
          (r.known !== undefined && !Array.isArray(normalizeKnownList(r.known))) ||
          look.actorId !== a.actorId || !Object.hasOwn(species, look.speciesId) ||
          !count(look.tier) || look.tier > 4 || !campEligible(species[look.speciesId],look.tier) || !id(look.morphHash) || !id(look.appearanceHash) ||
          !ids(look.equippedIds) || !id(look.paletteId) || !id(look.biomeId)) throw RangeError('Invalid camp actor');
      assigned.add(a.actorId);
      if (look.tier === 4 && !data.lords.some(l => l.family === look.speciesId && l.owner === a.actorId)) {
        throw RangeError('Unclaimed lord');
      }
    }
    if (c.horn && (!c.actors.some(a => a.actorId === c.horn.actorId) || !count(c.horn.remainingMs) ||
        c.horn.remainingMs > 1400)) throw RangeError('Invalid horn');
    if (c.offer && (!count(c.offer.remainingMs) || c.offer.remainingMs > 8000 ||
        !ids(c.offer.dialogue.optionIds) || !id(c.offer.dialogue.lineZh) ||
        !(c.offer.dialogue.tellZh === null || id(c.offer.dialogue.tellZh)) ||
        typeof c.offer.privateState.bluff !== 'boolean' || !count(c.offer.privateState.toll) ||
        c.offer.privateState.actorId !== c.offer.dialogue.actorId ||
        !c.actors.some(a => a.actorId === c.offer.dialogue.actorId))) throw RangeError('Invalid offer');
    if (c.chat && (!count(c.chat.remainingMs) || !ids(c.chat.ids) || c.chat.ids.length < 2 ||
        c.chat.ids.length > 4 || c.chat.ids.some(key => !c.actors.some(a => a.actorId === key)))) {
      throw RangeError('Invalid social group');
    }
  }
}

function readSave(save,species) {
  if (save?.schemaVersion !== 1) throw RangeError('Unknown ecology save version');
  const data = canonical(save.data);
  validate(data,species);
  data.camps.sort(byCamp);
  data.lords.sort((a, b) => compare(a.family, b.family));
  for (const c of data.camps) {
    c.actors.sort(byId);
    c.records.sort(byId);
    c.appearances.sort(byId);
    c.spawn.anchors.sort((a, b) => compare(a.id, b.id));
    c.events.sort();
    c.taken.sort();
    for (const r of c.records) {
      if (r.known !== undefined) {
        const sorted = normalizeKnownList(r.known);
        if (Array.isArray(sorted) && sorted.length) r.known = sorted;
        else delete r.known;
      }
    }
  }
  return data;
}

function createCamp(spawn, roster, roll) {
  const actors = structuredClone(roster.actors).sort(byId);
  const appearances = structuredClone(roster.appearances).sort(byId);
  const records = actors.map(a => {
    const base = {
      actorId: a.actorId, survivalWins: 0, anchorId: null, itemId: null, reviewMs: 0, lastSightTick: -1,
      offeredFor: [], pending: [], hungry: false, morale: 100,
      memory: { state: 'ROUTINE', suspicion: 0, searchDurationMs: 8000 + Math.floor(roll(a.actorId + '/search') * 6001) },
      ...roster.records?.find(r => r.actorId === a.actorId),
    };
    if (base.known !== undefined) {
      const normalized = normalizeKnownList(base.known);
      if (Array.isArray(normalized) && normalized.length) base.known = normalized;
      else if (Array.isArray(normalized)) delete base.known;
    }
    return base;
  });
  const site = structuredClone(spawn);
  site.anchors.sort((a, b) => compare(a.id, b.id));
  site.allowedTiers.sort((a, b) => a - b);
  return canonical({
    spawn: site, actors, appearances, records, lastDay: roster.lastDay ?? null,
    phase: null, intervalSequence: -1, elapsed: 0, coarseMs: 0, now: 0, events: [], taken: [],
    horn: null, alarmed: false, offer: null, chat: null, cooldown: 0, passageUntil: null,
  });
}

function members(c,species) {
  return c.actors.flatMap((actor, i) => {
    if (!actor.alive) return [];
    const look = c.appearances[i], record = c.records[i], spec = species[look.speciesId];
    const int = record.int ?? actor.int ?? (spec.canParley && look.tier >= 3 ? Math.max(12, spec.int) : spec.int);
    const brain = { ...actor, int, fearless: spec.fearless, weaponClasses: spec.weaponClasses,
      cunning: record.cunning ?? actor.cunning ?? (look.tier >= 3 ? 0.65 : 0) };
    return [{ actor: brain, record, spec, look }];
  });
}

function watchFor(living, date) {
  const eligible = living.filter(m => m.spec.canSignal);
  const first = (date.day * 2 + (date.phase === 'night' ? 1 : 0)) % eligible.length;
  const watch = new Set();
  if (eligible.length) watch.add(eligible[first].actor.actorId);
  if (eligible.length >= 8) watch.add(eligible[(first + 1) % eligible.length].actor.actorId);
  return watch;
}

function advanceWorld(camp, frame, loadouts, species, replay) {
  let c = camp;
  const interval = frame.interval;
  const dates = [];
  if (interval && interval.sequence > c.intervalSequence) {
    const epoch = frame.date.day - Math.floor(interval.toSec / SECONDS_PER_DAY);
    const boundaries = enumerateCrossedPhaseBoundaries(interval.fromSec, interval.toSec, epoch);
    for (const boundary of boundaries) dates.push(boundary.date);
    c.intervalSequence = interval.sequence;
    if (c.lastDay === null) c.lastDay = epoch + Math.floor(interval.fromSec / SECONDS_PER_DAY);
  }
  if (dates.at(-1)?.phase !== frame.date.phase || dates.at(-1)?.day !== frame.date.day) dates.push(frame.date);
  let changed = false;
  for (const date of dates) {
    if (c.lastDay === null) c.lastDay = date.day;
    if (date.day < c.lastDay) continue;
    if (date.day > c.lastDay) {
      c = promoteSurvivors(c, { nextDay: date.day }, { loadouts, species }).camp;
      changed = true;
    }
    if (changed || date.phase !== c.phase) {
      c.phase = date.phase;
      changed = true;
      if (date !== dates.at(-1)) replay(c, date);
    }
  }
  return { camp: c, changed };
}

function cancelHorn(c, actorId, at) {
  if (c.horn?.actorId === actorId && at < c.now + c.horn.remainingMs) {
    c.horn = null;
    c.alarmed = true;
  }
}

function advanceTimers(c, frame, sounds) {
  const { dtMs, simMs } = frame;
  c.now = simMs;
  c.cooldown = Math.max(0, c.cooldown - dtMs);
  if (c.chat) c.chat.remainingMs = Math.max(0, c.chat.remainingMs - dtMs);
  if (c.offer) {
    c.offer.remainingMs -= dtMs;
    if (c.offer.remainingMs <= 0) c.offer = null;
    else {
      c.offer.dialogue.expiresAtMs = simMs + c.offer.remainingMs;
      c.offer.privateState.expiresAtMs = c.offer.dialogue.expiresAtMs;
    }
  }
  if (!c.horn) return;
  c.horn.remainingMs -= dtMs;
  if (c.horn.remainingMs <= 0) {
    const a = c.actors.find(a => a.actorId === c.horn.actorId);
    sounds.push({ kind: 'horn', origin: point(a.pos), sourceId: a.actorId,
      simMs: simMs + c.horn.remainingMs, strength: 45, occlusion: 0 });
    c.alarmed = true;
    c.horn = null;
  }
}

function publicLook({ actorId, speciesId, biomeId, tier, morphHash, paletteId, equippedIds, appearanceHash }) {
  return { actorId, speciesId, biomeId, tier, morphHash, paletteId, equippedIds: [...equippedIds], appearanceHash };
}

const FACT_EVENT_TYPES = new Set([
  'ration.contested', 'ration.claimed', 'ration.shared', 'item.taken', 'item.shared', 'meal.consumed', 'crime.theft',
]);

function applyKnownUpdates(c, updates, observedAt) {
  let matched = false;
  for (const u of updates) {
    const rec = c.records.find(r => r.actorId === u.actorId);
    if (!rec) continue;
    rec.known = recordKnownFact(rec.known ?? [], u.record);
    matched = true;
  }
  if (matched && c.records.some(r => r.known?.length)) {
    c.gameSec = Math.max(c.gameSec ?? 0, observedAt);
  }
  return matched;
}

function projectEvent(c, event, worldId = 'local') {
  const { type, payload: p, actorId } = event;
  if (c.events.includes(event.eventId)) return;
  const eventGameSec = Number.isFinite(event.gameSec)
    ? event.gameSec
    : Number.isFinite(p.gameSec)
      ? p.gameSec
      : Number.isFinite(c.gameSec)
        ? c.gameSec
        : c.lastDay !== null && c.phase
          ? resolveFrameGameSec({ date: { day: c.lastDay, phase: c.phase }, simMs: p.simMs ?? c.now })
          : Math.floor((p.simMs ?? c.now) / 1000);
  if (FACT_EVENT_TYPES.has(type)) {
    if (p.campId && p.campId !== c.spawn.campId) return;
    const updates = deriveFactMemoryUpdates(event, { worldId, gameSec: eventGameSec });
    const matched = applyKnownUpdates(c, updates, eventGameSec);
    if (!matched && p.campId !== c.spawn.campId) return;
    if ((type === 'ration.contested' || type === 'ration.claimed' || type === 'item.taken') && id(p.itemId)) {
      if (!c.taken.includes(p.itemId)) {
        c.taken.push(p.itemId);
        c.taken.sort();
      }
      for (const member of c.records) if (member.itemId === p.itemId) member.itemId = null;
    }
    c.events.push(event.eventId);
    c.events.sort();
    return;
  }
  const index = c.actors.findIndex(a => a.actorId === (p.targetId ?? p.actorId ?? actorId));
  if (p.campId ? p.campId !== c.spawn.campId : index < 0) return;
  if (type === 'camp.defended') {
    for (const [i, a] of c.actors.entries()) {
      if (a.alive && [1, 2].includes(c.appearances[i].tier) &&
          (!p.survivorIds || p.survivorIds.includes(a.actorId))) c.records[i].survivalWins++;
    }
  } else if (type === 'camp.truce' || type === 'camp.surrender') {
    c.passageUntil = p.untilDay ?? (c.lastDay ?? 0) + 1;
    c.offer = c.horn = null;
    for (const r of c.records) {
      r.pending = [];
      r.memory = { state: 'ROUTINE', suspicion: 0, searchDurationMs: r.memory.searchDurationMs };
    }
  } else if (type === 'anchor.changed') {
    const a = c.spawn.anchors.find(a => a.id === p.anchorId);
    if (!a) return;
    for (const k of ['lit', 'active']) if (typeof p[k] === 'boolean') a[k] = p[k];
  } else {
    if (index < 0) return;
    const a = c.actors[index], r = c.records[index], look = c.appearances[index];
    const at = p.simMs ?? c.now;
    switch (type) {
      case 'combat.interrupt':
        cancelHorn(c, a.actorId, at);
        break;
      case 'combat.damage':
      case 'combat.death':
        cancelHorn(c, a.actorId, at);
        // A broken negotiation stays closed for this encounter. An ambush only
        // consumes first contact; a later rout can still prompt surrender.
        if (c.offer) {
          for (const member of c.records) member.offeredFor = ['contact', 'losses', 'wounds'];
        } else if (!r.offeredFor.includes('contact')) {
          r.offeredFor.push('contact');
          r.reviewMs = 4000;
        }
        c.offer = null;
        c.passageUntil = null;
        if (Number.isFinite(p.hpRatio)) a.hpRatio = p.hpRatio;
        if (type === 'combat.death' || a.hpRatio <= 0) {
          a.alive = false;
          r.itemId = r.anchorId = null;
        } else if (validPoint(p.origin) && id(p.sourceId)) {
          r.pending.push({ kind: 'damage', sourceId: p.sourceId, origin: point(p.origin),
            simMs: at, strength: 1, occlusion: 0 });
        }
        break;
      case 'combat.partBroken':
        if (a.parts.includes(p.partId) && !a.brokenParts.includes(p.partId)) a.brokenParts.push(p.partId);
        a.brokenParts.sort();
        if (p.partId === 'throat') cancelHorn(c, a.actorId, at);
        break;
      case 'actor.moved':
        a.pos = point(p.pos);
        if (Number.isFinite(p.yaw)) r.yaw = p.yaw;
        break;
      case 'actor.needs':
        if (typeof p.hungry === 'boolean') r.hungry = p.hungry;
        if (Number.isFinite(p.morale)) r.morale = p.morale;
        break;
      case 'item.rejected':
      case 'item.equipped':
      case 'item.disarmed': {
        if (type !== 'item.disarmed' && !c.taken.includes(p.itemId)) c.taken.push(p.itemId);
        if (type === 'item.disarmed') c.taken = c.taken.filter(key => key !== p.itemId);
        c.taken.sort();
        for (const member of c.records) if (member.itemId === p.itemId) member.itemId = null;
        if (type === 'item.rejected') {
          applyKnownUpdates(c, deriveFactMemoryUpdates(event, { worldId, gameSec: eventGameSec }), eventGameSec);
          break;
        }
        const items = new Set(a.equippedIds);
        if (type === 'item.equipped') items.add(p.itemId);
        else items.delete(p.itemId);
        a.equippedIds = [...items].sort();
        c.appearances[index] = appearance(a.actorId, look.speciesId, look.biomeId, look.tier, look.morphHash, a.equippedIds);
        break;
      }
      default: return;
    }
  }
  c.events.push(event.eventId);
  c.events.sort();
}

function anchorsFor(member, anchors, reachable) {
  const { actorId, pos } = member.actor;
  return anchors.filter(a => a.active !== false && a.slots && reachable(actorId, a.pos))
    .sort((a, b) => distance(pos, a.pos) - distance(pos, b.pos) || compare(a.id, b.id));
}

function schedule(c, living, watch, frame, reachable) {
  const seats = new Map();
  // Give the watch first use of lookouts. Resolve all other ties by actor ID.
  const ordered = [...living].sort((a, b) => Number(watch.has(b.actor.actorId)) - Number(watch.has(a.actor.actorId)));
  for (const m of ordered) {
    const { actor, record, spec } = m;
    record.anchorId = null;
    if (record.memory.state !== 'ROUTINE' || record.itemId || m.foodIntent || m.hazard || c.offer) continue;
    const anchors = anchorsFor(m, c.spawn.anchors, reachable).filter(a => (seats.get(a.id) ?? 0) < a.slots);
    m.schedule = scheduleAt(spec, frame, watch.has(actor.actorId) ? 'sentry' : actor.role, anchors);
    m.anchor = anchors.find(a => a.id === m.schedule.anchorId);
    if (m.anchor) {
      record.anchorId = m.anchor.id;
      const seat = seats.get(m.anchor.id) ?? 0;
      seats.set(m.anchor.id, seat + 1);
      if (m.anchor.slots > 1) {
        const a = Math.PI*2*seat/m.anchor.slots;
        const pos = point(m.anchor.pos);
        pos.x += 1.6*Math.cos(a);
        pos.z += 1.6*Math.sin(a);
        m.anchor = {...m.anchor,pos};
      }
    }
  }
}

function socialize(c, living, frame, roll) {
  const eligible = living.filter(m => m.schedule?.activity === 'chat' && m.anchor?.kind === 'fire' &&
    m.record.memory.suspicion < 20);
  if (c.chat && (!c.chat.remainingMs || c.chat.ids.some(key =>
    !eligible.some(m => m.actor.actorId === key && m.anchor.id === c.chat.fire)))) {
    c.cooldown = 45000;
    c.chat = null;
  }
  if (!c.chat && !c.cooldown) {
    for (const m of eligible) {
      const fire = m.anchor.id;
      const group = eligible.filter(other => other.anchor.id === fire).slice(0, 4);
      if (group.length < 2) continue;
      const key = JSON.stringify([c.spawn.campId, 'chat', frame.simMs]);
      c.chat = { fire, ids: group.map(g => g.actor.actorId), remainingMs: 12000 + Math.floor(roll(key) * 14001) };
      break;
    }
  }
  for (const m of eligible) {
    if (c.chat?.ids[0] === m.actor.actorId) m.schedule.clip = 'roar';
  }
}

function buildCampFoodCandidates(item, worldId, canRoar, allyCount) {
  const isOwned = Boolean(item.owned || item.ownerId);
  const itemKey = toEntityKey(worldId, 'item', item.id) ?? item.id;
  const ownerKey = item.ownerId ? toEntityKey(worldId, 'actor', item.ownerId) : null;
  const candidates = [
    {
      id: 'contest_food', verb: 'contest_food', targetKey: ownerKey ?? itemKey, score: 0,
      features: { food: 1, owned: isOwned ? 1 : 0, risk: isOwned ? 0.6 : 0.1, active: 1, allyCount },
    },
    {
      id: 'yield_food', verb: 'yield_food', targetKey: ownerKey ?? itemKey, score: 0,
      features: { food: 1, owned: isOwned ? 1 : 0, risk: 0, yield: 1, restful: 0.8 },
    },
  ];
  if (allyCount > 0 || ownerKey) {
    candidates.push({
      id: 'share_food', verb: 'share_food', targetKey: ownerKey ?? itemKey, score: 0,
      features: { food: 1, share: 1, owned: isOwned ? 1 : 0, risk: isOwned ? 0.3 : 0.05, allyCount },
    });
  }
  if (canRoar) {
    candidates.push({
      id: 'warn', verb: 'warn', targetKey: ownerKey ?? itemKey, score: 0,
      features: { alert: 1, owned: isOwned ? 1 : 0, risk: 0.2, allyCount },
    });
  }
  if (isOwned || ownerKey) {
    candidates.push({
      id: 'confront', verb: 'confront', targetKey: ownerKey ?? itemKey, score: 0,
      features: { conflict: 1, food: 0.6, owned: 1, risk: 0.9, active: 1, allyCount },
    });
  }
  return candidates;
}

function reserveItems(tasks, camps, reachable, frame, worldId, roll, suppressed, frameGameSec) {
  const reserved = new Set(camps.flatMap(c => [...c.taken, ...c.records.map(r => r.itemId).filter(Boolean)]));
  const requests = [];
  const dFrame = toDecisionFrame(frame);
  for (const { c, living, watch, hz } of tasks) {
    if (hz < 5) continue;
    for (const m of living) {
      const { actor, record, spec } = m;
      const previous = record.itemId;
      if (previous) reserved.delete(previous);
      record.itemId = null;
      m.foodIntent = null;
      if (m.hazard || c.offer || watch.has(actor.actorId) || record.memory.state !== 'ROUTINE') continue;
      const needGear = !actor.equippedIds.length && actor.parts.includes('arm_r') && !actor.brokenParts.includes('arm_r');
      const hungry = record.hungry && spec.eats && actor.int < 12;
      const hasTraitFood = Boolean(spec.eats && (record.hungry || (record.values && Number.isFinite(record.values.hunger)) || record.known?.length));
      const canPolicyFood = Boolean(spec.eats && (hasTraitFood || m.drops.some(d => d.kind === 'food' && (d.owned || d.ownerId || d.contested))));
      if (!needGear && !hungry && !canPolicyFood) continue;
      const allyCount = (m.visibleActors ?? []).filter(v => v.kind === 'ally').length;
      const canRoar = actor.availableActions.includes('roar') && !actor.brokenParts.includes('throat') && !actor.silenced;
      for (const item of anchorsFor(m, [...c.spawn.anchors, ...m.drops], reachable)) {
        if (item.kind === 'food' && (item.accessible === false || item.authorized === false ||
            isSiteSuppressed(suppressed, actor.actorId, item.id, frameGameSec))) continue;
        const d = distance(actor.pos, item.pos);
        const isOwnedFood = item.kind === 'food' && Boolean(item.owned || item.ownerId || item.contested);
        const policyFood = item.kind === 'food' && d <= 12 && spec.eats &&
          (isOwnedFood || ((record.values || record.known?.length) && (record.hungry || (record.values?.hunger >= 0.65))));
        if (policyFood && !m.foodIntent) {
          const self = buildActorSubject({
            worldId, actorId: actor.actorId, kind: 'actor',
            tags: spec.diurnalType ? [spec.diurnalType] : [],
            values: deriveActorValues({
              intelligence: actor.int,
              morale: Math.max(0, Math.min(1, record.morale / 100)),
              hunger: record.hungry ? 0.85 : 0.25,
              boldness: actor.fearless ? 0.95 : 0.5,
            }, record.values ?? null),
          });
          const candidates = buildCampFoodCandidates(item, worldId, canRoar, allyCount);
          const dRoll = roll ? (purpose, ordinal) => roll(JSON.stringify([actor.actorId, purpose, ordinal])) : undefined;
          const chosen = self.ok !== false
            ? chooseIntent({ self, known: record.known ?? [], candidates, frame: dFrame, roll: dRoll })
            : null;
          if (chosen && chosen.ok !== false) {
            const candidate = candidates.find(row => row.id === chosen.id);
            if (candidate) {
              m.foodIntent = { chosen, candidate, item, reserved: false };
              if (candidate.verb === 'contest_food' || candidate.verb === 'share_food') {
                requests.push({ m, item, d, renew: previous === item.id, bid: candidate.verb === 'contest_food' ? 1 : 0 });
              }
              continue;
            }
          }
        }
        if ((hungry && item.kind === 'food' && d <= 12) ||
            (needGear && ['rack', 'weapon', 'item'].includes(item.kind) && d <= 10)) {
          requests.push({ m, item, d, renew: previous === item.id, bid: 0 });
        }
      }
    }
  }
  requests.sort((a, b) => Number(b.renew) - Number(a.renew) || (b.bid - a.bid) || a.d - b.d ||
    compare(a.item.id, b.item.id) || byId(a.m.actor, b.m.actor));
  for (const { m, item } of requests) {
    if (reserved.has(item.id) || m.item) continue;
    m.item = item;
    m.record.itemId = item.id;
    if (m.foodIntent && m.foodIntent.item.id === item.id) m.foodIntent.reserved = true;
    reserved.add(item.id);
  }
}

function observeMember(m, sight, observe, elapsed, safe, allowSight, frameGameSec, worldId, domainId, floorId) {
  const { actor, record } = m;
  const queried = sight.has(actor.actorId);
  const observations = queried ? observe(actor.actorId) : [];
  m.drops = observations
    .filter(s => ['food', 'weapon', 'item'].includes(s.kind) && validDropCue(s, frameGameSec, worldId, domainId, floorId))
    .map(s => ({
      id: s.sourceId, kind: s.kind, pos: point(s.origin), slots: 1,
      ...(s.owned ? { owned: true } : {}),
      ...(id(s.ownerId) ? { ownerId: s.ownerId } : {}),
      ...(s.contested ? { contested: true } : {}),
      ...(validPoint(s.ownerPos) ? { ownerPos: point(s.ownerPos) } : {}),
      ...(Number.isFinite(s.observedAt) && s.observedAt >= 0 ? { observedAt: s.observedAt } : {}),
      ...(s.expiresAt !== undefined ? { expiresAt: s.expiresAt } : {}),
      ...(typeof s.accessible === 'boolean' ? { accessible: s.accessible } : {}),
      ...(typeof s.authorized === 'boolean' ? { authorized: s.authorized } : {}),
      ...(Number.isSafeInteger(s.domainId) ? { domainId: s.domainId } : {}),
      ...(Number.isSafeInteger(s.floorId) ? { floorId: s.floorId } : {}),
    }));
  m.visibleActors = observations
    .filter(s => ['sight', 'ally'].includes(s.kind) && s.visible !== false && !s.occlusion &&
      id(s.sourceId) && s.sourceId !== actor.actorId && validPoint(s.origin))
    .map(s => ({ actorId: s.sourceId, kind: s.kind, pos: point(s.origin) }))
    .sort((a, b) => compare(a.actorId, b.actorId));
  m.hazard = observations.find(s => ['hazard', 'conductive'].includes(s.kind) && distance(s.origin, actor.pos) <= 4);
  // A host acoustic projection for this listener takes precedence over free-field propagation.
  const pending = record.pending.filter(s => s.kind !== 'horn' || !observations.some(o =>
    ['sound', 'horn'].includes(o.kind) && o.sourceId === s.sourceId && o.simMs === s.simMs));
  const stimuli = safe ? [] : [...pending, ...observations];
  record.pending = [];
  const previous = record.memory;
  record.memory = sense({ ...previous, pos: actor.pos, yaw: record.yaw ?? 0,
    perceptionScale: m.look.tier > 0 ? 1.1 : 1, skippedSight: allowSight && !queried }, stimuli, elapsed).memory;
  if (record.memory.state === 'ROUTINE' && !record.memory.suspicion) {
    record.offeredFor = [];
    record.reviewMs = 0;
  }
  record.reviewMs = Math.max(0, record.reviewMs - elapsed);
}

function coordinate(task, frame, roll) {
  const { c, living, watch } = task;
  const ratio = 1 - living.length / Math.max(1, c.actors.length);
  task.casualties = ratio;
  const confirmed = living.filter(m => m.record.memory.state === 'COMBAT');
  if (living.every(m => m.record.memory.state === 'ROUTINE')) c.alarmed = false;
  if (c.horn && !confirmed.some(m => m.actor.actorId === c.horn.actorId)) c.horn = null;
  if (c.offer) return;
  for (const { actor, record, spec } of confirmed) {
    if (!spec.canParley) continue;
    if (actor.int < 12 || record.reviewMs > 0) continue;
    record.reviewMs = 4000;
    const reasons = ['contact'];
    if (ratio > 0.5) reasons.push('losses');
    if (actor.hpRatio < 0.35) reasons.push('wounds');
    if (reasons.every(key => record.offeredFor.includes(key))) continue;
    const offer = openParley(actor, { frame, roll, firstContact: !record.offeredFor.includes('contact'),
      casualtyRatio: ratio, insight: record.insight, expectedLoot: record.expectedLoot });
    if (offer) {
      c.offer = { ...offer, remainingMs: 8000 };
      c.horn = null;
      record.offeredFor = [...new Set([...record.offeredFor, ...reasons])].sort();
      return;
    }
  }
  if (!c.alarmed && !c.horn) {
    const guard = confirmed.find(m => watch.has(m.actor.actorId) && !m.actor.brokenParts.includes('throat'));
    if (guard) c.horn = { actorId: guard.actor.actorId, remainingMs: 1400 };
  }
}

function away(pos, threat) {
  const dx = pos.x - threat.x, dz = pos.z - threat.z;
  const length = Math.hypot(dx, dz);
  return { x: pos.x + (length ? dx / length : 1) * 6, y: pos.y, z: pos.z + (length ? dz / length : 0) * 6 };
}

function decide(task, frame, ready, reachable, output, worldId, roll, forage, queried, frameGameSec) {
  const { c, living, casualties, hz } = task;
  const home = c.spawn.center;
  const roles = assignRoles(living.map(m => m.actor), c.spawn.anchors);
  for (const m of living) {
    const { actor, record, look, spec } = m;
    const { actorId, pos } = actor;
    const { state, lastKnown, targetId } = record.memory;
    const onDuty = hz >= 5;
    const target = onDuty && state === 'COMBAT' && targetId && lastKnown
      ? { actorId: targetId, pos: lastKnown } : null;
    const threat = m.hazard?.origin ?? target?.pos;
    const positions = {};
    if (target && actor.int >= 6) {
      for (const a of anchorsFor(m, c.spawn.anchors, reachable)) {
        if (['flank', 'cover', 'sapper', 'reinforce'].includes(a.kind)) positions[a.kind] ??= a.pos;
      }
    }
    const dialogue = c.offer?.dialogue.actorId === actorId ? c.offer.dialogue : null;
    let socialTarget = null;
    if (!target && !c.offer && !m.hazard && !m.item && !m.foodIntent && record.known?.length && m.visibleActors?.length) {
      for (const vis of m.visibleActors) {
        const key = toEntityKey(worldId, 'actor', vis.actorId);
        if (key && record.known.some(row => row.key === key)) {
          socialTarget = { actorId: vis.actorId, key, pos: vis.pos };
          break;
        }
      }
    }
    const hasPolicy = Boolean(
      m.foodIntent || socialTarget ||
      (m.item && (m.item.owned || m.item.ownerId || m.item.contested || record.values || record.known?.length))
    );
    const policyCtx = hasPolicy ? {
      worldId,
      tags: spec.diurnalType ? [spec.diurnalType] : [],
      values: deriveActorValues({
        intelligence: actor.int,
        morale: Math.max(0, Math.min(1, record.morale / 100)),
        hunger: record.hungry ? 0.85 : 0.25,
        boldness: actor.fearless ? 0.95 : 0.5,
      }, record.values ?? null),
      known: record.known ?? [],
      allyCount: (m.visibleActors ?? []).filter(v => v.kind === 'ally').length,
      ...(m.foodIntent ? { foodIntent: m.foodIntent } : {}),
      ...(socialTarget ? { socialTarget } : {}),
      ...(roll ? { roll: (purpose, ordinal) => roll(JSON.stringify([actorId, purpose, ordinal])) } : {}),
    } : {};
    const decision = decideMonster(actor, {
      frame, target, ready, reachable, role: roles[actorId], positions, home,
      moves: look.tier === 0 ? basicMoves : MOVE_MATRIX,
      morale: threat ? record.morale : 100, casualtyRatio: threat ? casualties : 0,
      escape: threat ? away(pos, threat) : (socialTarget ? away(pos, socialTarget.pos) : null),
      nestDistanceM: distance(pos, home),
      regroup: positions.reinforce ?? home, hazard: m.hazard, item: m.item,
      lastKnown: onDuty && ['INVESTIGATE', 'CURIOUS', 'SEARCH_LKP'].includes(state) ? lastKnown : null,
      curious: state === 'CURIOUS', returning: state === 'RETURN_CAMP',
      signalling: c.horn?.actorId === actorId, parleyManaged: true, hold: !!c.offer, dialogue,
      anchor: m.anchor, schedule: m.schedule,
      ...policyCtx,
    });
    if (target && !c.offer) decision.engaged = true;
    output.decisions.push(decision);
    output.appearances.push(publicLook(look));
    let forageItem = null;
    let forageVerb = null;
    if (m.foodIntent && decision.intent?.verb === m.foodIntent.candidate.verb && isForageVerb(m.foodIntent.candidate.verb)) {
      forageItem = m.foodIntent.item;
      forageVerb = m.foodIntent.candidate.verb;
    } else if (!m.foodIntent && m.item?.kind === 'food' && decision.kind === 'interact' && decision.anchorId === m.item.id) {
      forageItem = m.item;
      forageVerb = 'forage';
    }
    if (onDuty && forageItem && parseSiteSubjectKey(forageItem.id)) {
      forage.candidates.push({
        actorId,
        siteKey: forageItem.id,
        observedAt: Number.isFinite(forageItem.observedAt) && forageItem.observedAt >= 0 ? forageItem.observedAt : frameGameSec,
        ...(forageItem.expiresAt !== undefined ? { expiresAt: forageItem.expiresAt } : {}),
        distanceM: distance(pos, forageItem.pos),
        ...(Number.isFinite(actor.moveSpeedMeters) && actor.moveSpeedMeters > 0 ? { moveSpeedMeters: actor.moveSpeedMeters } : {}),
        verb: forageVerb,
        ...(typeof forageItem.accessible === 'boolean' ? { accessible: forageItem.accessible } : {}),
        ...(typeof forageItem.authorized === 'boolean' ? { authorized: forageItem.authorized } : {}),
        ...(Number.isSafeInteger(forageItem.domainId) ? { siteDomainId: forageItem.domainId } : {}),
        ...(Number.isSafeInteger(forageItem.floorId) ? { siteFloorId: forageItem.floorId } : {}),
        ...(Number.isSafeInteger(actor.domainId) ? { actorDomainId: actor.domainId } : {}),
        ...(Number.isSafeInteger(actor.floorId) ? { actorFloorId: actor.floorId } : {}),
        reachable: true,
        visible: true,
        alive: true,
        loaded: true,
        mounted: true,
      });
    } else if (queried.has(actorId) || m.hazard || c.offer || state !== 'ROUTINE' ||
        (m.foodIntent && !isForageVerb(m.foodIntent.candidate.verb))) {
      forage.cleared.push(actorId);
    }
  }
}

/**
 * Host-only owner of camp deltas. Mount accepts rollCamp's roster or a single-camp
 * unmount save. Domain events use payload.campId or targetId and payload.simMs
 * (event.timestampMs belongs to the host, not necessarily the simulation clock).
 */
export class CampSimulation {
  #data = { camps: [], cursor: 0, lords: [], lastTick: null };
  #roll;
  #observe;
  #reachable;
  #ready;
  #loadouts;
  #species;
  #duties;
  #worldId;
  #forageBatch = { candidates: [], cleared: [] };
  #forageSuppressed = new Map();

  constructor({ roll, duties, species = SPECIES, observe = () => [], reachable = () => true, ready = () => false, loadouts = () => [], worldId = 'local' }) {
    this.#species = species;
    this.#duties = duties;
    this.#roll = roll;
    this.#observe = observe;
    this.#reachable = reachable;
    this.#ready = ready;
    this.#loadouts = loadouts;
    this.#worldId = id(worldId) ? worldId : 'local';
  }

  mount(spawn, roster) {
    const data = this.#data;
    const saved = roster?.schemaVersion !== undefined ? readSave(roster,this.#species) : null;
    const c = saved ? saved.camps[0] : createCamp(spawn, roster ?? rollCamp(spawn, {
      roll: this.#roll, species: this.#species, loadouts: this.#loadouts,
      worldRarity: { claimedWorldUniques: data.lords.map(l => l.family) },
    }), this.#roll);
    if (c.spawn.campId !== spawn.campId || (saved && saved.camps.length !== 1)) throw RangeError('Camp mismatch');
    const lords = [...data.lords];
    for (const look of c.appearances.filter(a => a.tier === 4)) {
      const claim = lords.find(l => l.family === look.speciesId);
      if (claim && (claim.owner !== look.actorId || !saved)) throw RangeError('Duplicate lord');
      if (!claim) lords.push({ family: look.speciesId, owner: look.actorId });
    }
    lords.sort((a, b) => compare(a.family, b.family));
    const next = { ...data, camps: [...data.camps, c].sort(byCamp), lords };
    if (saved && !data.camps.length && data.lastTick === null) {
      next.cursor = saved.cursor;
      next.lastTick = saved.lastTick;
    }
    validate(next,this.#species);
    this.#data = next;
  }

  // Projection for the scene. Keep offers, rolls, pending sounds and AI memory private.
  actors(center,radius=Infinity) {
    const result=[];
    for (const c of this.#data.camps) for (const [i,a] of c.actors.entries()) {
      if (center && (!a.alive || distance(center,a.pos)>=radius)) continue;
      result.push({...structuredClone(a),appearance:publicLook(c.appearances[i]),campId:c.spawn.campId});
    }
    return result;
  }

  answer(actorId,choice,context,charge) {
    const c = this.#data.camps.find(c=>c.offer?.dialogue.actorId===actorId);
    if (!c || !c.offer.dialogue.optionIds.includes(choice)) return null;
    const result = resolveParley(c.offer.privateState,choice,context);
    const cost = result.proposal?.goldGp ?? 0;
    if (cost && !charge(cost)) return null;
    c.offer = null;
    if (['truce','surrender'].includes(result.outcome)) {
      projectEvent(c,{eventId:'peace/'+actorId+'/'+context.simMs,type:'camp.'+result.outcome,
        payload:{campId:c.spawn.campId,untilDay:context.day+1}}, this.#worldId);
    }
    return result.dialogue;
  }

  updatePose(actorId,pos,yaw) {
    if (!validPoint(pos)) return;
    for (const c of this.#data.camps) {
      const i = c.actors.findIndex(a => a.actorId === actorId);
      if (i < 0) continue;
      c.actors[i].pos = point(pos);
      if (Number.isFinite(yaw)) c.records[i].yaw = yaw;
      return;
    }
  }

  consume(event) {
    if (!id(event?.eventId) || event.ok === false || event.payload?.ok === false || !event.payload) return;
    for (const c of this.#data.camps) projectEvent(c, event, this.#worldId);
  }

  hasActor(actorId) {
    if (!id(actorId)) return false;
    return this.#data.camps.some(c => c.actors.some(a => a.actorId === actorId && a.alive));
  }

  drainForageCandidates() {
    const batch = this.#forageBatch;
    this.#forageBatch = { candidates: [], cleared: [] };
    return batch;
  }

  applyForageFeedback(feedback) {
    if (!feedback || typeof feedback !== 'object' || !id(feedback.actorId) || !id(feedback.siteKey) ||
        !id(feedback.commandId) || typeof feedback.ok !== 'boolean') return false;
    const { actorId, siteKey, commandId, ok, reason, winnerId, loserIds, witnessIds, remaining } = feedback;
    let foundCamp = null;
    let foundRecord = null;
    for (const c of this.#data.camps) {
      const idx = c.actors.findIndex(a => a.actorId === actorId && a.alive);
      if (idx >= 0) {
        foundCamp = c;
        foundRecord = c.records[idx];
        break;
      }
    }
    if (!foundCamp || !foundRecord) return false;
    const worldId = id(feedback.worldId) ? feedback.worldId : this.#worldId;
    const gameSec = Number.isFinite(feedback.gameSec) && feedback.gameSec >= 0 ? feedback.gameSec : (foundCamp.gameSec ?? 0);
    const defaultTtl = ok ? FORAGE_GRANT_TTL_SEC : FORAGE_REJECT_TTL_SEC;
    const ttlSec = Number.isFinite(feedback.ttlSec) && feedback.ttlSec > 0 ? feedback.ttlSec : defaultTtl;
    const eventId = id(feedback.eventId) ? feedback.eventId : 'forage_result:' + commandId;
    if (foundRecord.itemId === siteKey) foundRecord.itemId = null;
    if (ok) {
      if (remaining === undefined || remaining === 0) {
        suppressSite(this.#forageSuppressed, actorId, siteKey, gameSec + ttlSec, 'granted');
      }
      if ((Array.isArray(loserIds) && loserIds.length) || (Array.isArray(witnessIds) && witnessIds.length)) {
        const updates = deriveFactMemoryUpdates({
          eventId, type: 'ration.claimed', actorId, gameSec,
          payload: {
            itemId: siteKey, itemKey: siteKey, winnerId: actorId, ttlSec,
            ...(Array.isArray(loserIds) ? { loserIds } : {}),
            ...(Array.isArray(witnessIds) ? { witnessIds } : {}),
          },
        }, { worldId, gameSec, defaultTtlSec: ttlSec });
        for (const c of this.#data.camps) applyKnownUpdates(c, updates, gameSec);
      }
      return true;
    }
    suppressSite(this.#forageSuppressed, actorId, siteKey, gameSec + ttlSec, id(reason) ? reason : 'rejected');
    if (id(winnerId) && winnerId !== actorId) {
      const updates = deriveFactMemoryUpdates({
        eventId, type: 'item.rejected', actorId, gameSec,
        payload: {
          itemId: siteKey, itemKey: siteKey, targetId: actorId, holderId: winnerId, ttlSec,
          ...(Array.isArray(witnessIds) ? { witnessIds } : {}),
        },
      }, { worldId, gameSec, defaultTtlSec: ttlSec });
      for (const c of this.#data.camps) applyKnownUpdates(c, updates, gameSec);
    } else if (FORAGE_MEMORY_REASONS.has(reason)) {
      const actorKey = toEntityKey(worldId, 'actor', actorId);
      applyKnownUpdates(foundCamp, [{
        actorId,
        record: {
          key: siteKey, observedAt: gameSec, expiresAt: gameSec + ttlSec,
          kind: 'ration_contest', verb: 'forage', eventId,
          sourceKey: siteKey, targetKey: actorKey,
          role: 'loser', outcome: 'rejected', relation: 'wary', weight: 1,
        },
      }], gameSec);
    }
    return true;
  }

  step(frame, players) {
    const data = this.#data;
    const output = empty();
    if (frame.dtMs <= 0 || (data.lastTick !== null && frame.tick <= data.lastTick)) return output;
    data.lastTick = frame.tick;
    const worldId = id(frame.worldId) ? frame.worldId : this.#worldId;
    const hasExplicitGameSec = Number.isFinite(frame.gameSec) || Number.isFinite(frame.gameSeconds);
    const frameGameSec = resolveFrameGameSec(frame);
    const tasks = [];
    for (const [index, previous] of data.camps.entries()) {
      const { camp: c, changed } = advanceWorld(previous, frame, this.#loadouts, this.#species, (camp, date) => {
        const group = members(camp,this.#species);
        schedule(camp, group, watchFor(group, date), { ...frame, date }, this.#reachable);
      });
      data.camps[index] = c;
      if (hasExplicitGameSec || c.gameSec !== undefined || c.records.some(r => r.known?.length)) {
        for (const r of c.records) {
          if (r.known?.length) {
            const kept = pruneKnownFacts(r.known, frameGameSec);
            if (kept.length) r.known = kept;
            else delete r.known;
          }
        }
        if (hasExplicitGameSec || c.records.some(r => r.known?.length)) c.gameSec = frameGameSec;
        else delete c.gameSec;
      }
      advanceTimers(c, frame, output.sounds);
      const living = members(c,this.#species);
      if (!living.length) continue;
      const nearest = players.reduce((min, p) => p.alive === false ? min :
        Math.min(min, distance(c.spawn.center, p.pos)), Infinity);
      const fighting = c.horn || c.offer || living.some(m => m.record.memory.state === 'COMBAT' ||
        m.record.pending.some(s => s.kind === 'damage'));
      const hz = cadenceHz(nearest, fighting);
      const period = hz ? 1000 / hz : 0;
      // Distant time can age memories, but never count it as fresh visual exposure.
      if (hz < 5) c.coarseMs += frame.dtMs;
      else if (c.coarseMs) {
        for (const m of living) {
          m.record.memory = sense(m.record.memory, [], c.coarseMs).memory;
        }
        c.coarseMs = 0;
      }
      if (hz >= 5) c.elapsed += frame.dtMs;
      const timer = hz >= 5 ? 'elapsed' : 'coarseMs';
      if (hz ? c[timer] < period : !changed && !living.some(m => m.record.pending.length)) continue;
      const elapsed = hz ? c[timer] - c[timer] % period : c[timer];
      c[timer] -= elapsed;
      tasks.push({ c, living, hz, elapsed, watch: watchFor(living, frame.date) });
    }
    // Preserve rotation across mixed LODs: a smaller intervening pool must not reset
    // the cursor and starve a 5 Hz group that happens to sort after the 20 Hz group.
    const pool = tasks.filter(t => t.hz >= 5).flatMap(t => t.living.map(m => m.record));
    pool.sort((a, b) => a.lastSightTick - b.lastSightTick || byId(a, b));
    const queried = new Set();
    while (pool.length && queried.size < 4) {
      const end = pool.findIndex(r => r.lastSightTick !== pool[0].lastSightTick);
      const bucket = pool.splice(0, end === -1 ? pool.length : end);
      const batch = allocateSight(bucket, data.cursor);
      const selected = batch.ids.slice(0, 4 - queried.size);
      for (const r of bucket) {
        if (selected.includes(r.actorId)) {
          r.lastSightTick = frame.tick;
          queried.add(r.actorId);
        }
      }
      data.cursor = (data.cursor + selected.length) % bucket.length;
    }
    for (const sound of output.sounds) {
      for (const c of data.camps) {
        for (const [i, a] of c.actors.entries()) {
          if (a.alive && a.actorId !== sound.sourceId && distance(a.pos, sound.origin) <= sound.strength) {
            c.records[i].pending.push(structuredClone(sound));
          }
        }
      }
    }
    for (const task of tasks) {
      const { c, living, elapsed, hz } = task;
      for (const m of living) {
        if (hz >= 5 || m.record.pending.length || m.record.memory.state !== 'ROUTINE') {
          observeMember(m, queried, this.#observe, elapsed, c.passageUntil > frame.date.day, hz >= 5, frameGameSec, worldId, frame.domainId, frame.floorId);
        }
      }
      coordinate(task, frame, this.#roll);
    }
    reserveItems(tasks, data.camps, this.#reachable, frame, worldId, this.#roll, this.#forageSuppressed, frameGameSec);
    const forage = { candidates: [], cleared: [] };
    for (const task of tasks) {
      const { c, living, watch, hz } = task;
      schedule(c, living, watch, frame, this.#reachable);
      if (hz >= 5) socialize(c, living, frame, this.#roll);
      // Reuse confirmed perception and reservations. Never reroll an alert or replace a tactical decision.
      if (this.#duties && hz>=5 && !c.alarmed && !c.offer && !c.horn &&
          living.every(m=>m.record.memory.state==='ROUTINE' && !m.hazard && !m.item && !m.foodIntent)) {
        const planned=this.#duties(c,frame,this.#reachable);
        for (const duty of planned) {
          const m=living.find(row=>row.actor.actorId===duty.actorId);
          const anchor=c.spawn.anchors.find(a=>a.id===duty.anchorId);
          if (!m || !anchor || !duty.clip || duty.action) continue;
          m.anchor=anchor;
          m.schedule={activity:duty.duty,clip:duty.clip,anchorId:anchor.id};
        }
      }
      decide(task, frame, this.#ready, this.#reachable, output, worldId, this.#roll, forage, queried, frameGameSec);
    }
    this.#forageBatch = forage;
    output.decisions.sort(byId);
    output.appearances.sort(byId);
    output.sounds.sort((a, b) => compare(a.sourceId, b.sourceId));
    return output;
  }

  serialize() {
    return { schemaVersion: 1, data: canonical(this.#data) };
  }

  restore(save) {
    this.#data = readSave(save,this.#species);
    this.#forageBatch = { candidates: [], cleared: [] };
    this.#forageSuppressed.clear();
  }

  unmount(campId) {
    const data = this.#data;
    const index = data.camps.findIndex(c => c.spawn.campId === campId);
    if (index < 0) throw RangeError('Unknown camp');
    const removedIds = new Set(data.camps[index].actors.map(a => a.actorId));
    const snapshot = canonical({ ...data, camps: [data.camps[index]] });
    data.camps.splice(index, 1);
    for (const actorId of removedIds) {
      this.#forageSuppressed.delete(actorId);
      this.#forageBatch.cleared.push(actorId);
    }
    this.#forageBatch.candidates = this.#forageBatch.candidates.filter(row => !removedIds.has(row.actorId));
    return { schemaVersion: 1, data: snapshot };
  }

  dispose() {
    this.#data = { camps: [], cursor: 0, lords: [], lastTick: null };
    this.#forageBatch = { candidates: [], cleared: [] };
    this.#forageSuppressed.clear();
  }
}
