import { CANONICAL_DAY_PHASES, enumerateCrossedPhaseBoundaries, SECONDS_PER_DAY } from '../../time/CalendarRules.js';
import { SPECIES, scheduleAt } from './SpeciesEcology.js';
import { rollCamp, promoteSurvivors, appearance, campEligible } from './VariantSpawner.js';
import { allocateSight, cadenceHz, sense } from './CampPerception.js';
import { assignRoles, buildFoodCandidates, decideMonster, resolveMonsterSelf } from './MonsterTactics.js';
import { openParley, resolveParley } from './MonsterParley.js';
import { MOVE_MATRIX } from './MoveRepertoire.js';
import {
  chooseIntent,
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
const PARLEY_MEMORY_TTL_SEC = 1800;
const MAX_KNOWN_RECORDS = 32;
const DISPATCH_HEARING_RANGE_M = 24;
const AMBUSH_ALERT_RANGE_M = 45;
const RETREAT_ANCHOR_KINDS = ['escape', 'den', 'shelter', 'reinforce', 'route'];
const WATCH_HOLD_KINDS = ['lookout', 'route', 'reinforce', 'stores'];
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_EVIDENCE_KINDS = new Set(['sight', 'disguise', 'damage', 'sound', 'horn', 'track', 'territory']);
const VALID_HEARD_KINDS = new Set(['sound', 'horn']);
const VALID_PARLEY_OUTCOMES = new Set([
  'truce', 'surrender', 'leave', 'refused', 'combat', 'exposed', 'expired', 'interrupted', 'payment_refused',
]);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const clampMorale = v => (v < 0 ? 0 : v > 100 ? 100 : v);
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
  if (s.visible === false || s.occlusion || s.hidden === true || s.occluded === true || s.alive === false ||
      s.sightEvidence === false || s.sightStatus === 'unverified' || s.sightStatus === 'probe_failed') {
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
    const keys = Reflect.ownKeys(value);
    for (const k of keys) {
      if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) throw TypeError('Invalid ecology key');
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) throw TypeError('Non-JSON ecology state');
    }
    return Object.fromEntries(keys.sort(compare).map(k => [k, canonical(value[k])]));
  }
  throw TypeError('Non-JSON ecology state');
}

function validParleyOutcome(outcome) {
  if (!outcome || typeof outcome !== 'object' || Array.isArray(outcome)) return false;
  if (!id(outcome.actorId) || !VALID_PARLEY_OUTCOMES.has(outcome.outcome) ||
      !count(outcome.simMs) || !count(outcome.paidGp)) return false;
  if (outcome.choice !== undefined && !id(outcome.choice)) return false;
  if (outcome.consequence !== undefined && !id(outcome.consequence)) return false;
  if (outcome.counterpartId !== undefined && !id(outcome.counterpartId)) return false;
  return true;
}

function validate(data,species) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.camps) || !count(data.cursor) ||
      !ids(data.lords?.map(l => l.family)) ||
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
          (r.memory.evidenceKind !== undefined && !VALID_EVIDENCE_KINDS.has(r.memory.evidenceKind)) ||
          (r.memory.heardKind !== undefined && !VALID_HEARD_KINDS.has(r.memory.heardKind)) ||
          (r.memory.trackOrigin !== undefined && !validPoint(r.memory.trackOrigin)) ||
          (r.memory.lastTrackMs !== undefined && (!Number.isFinite(r.memory.lastTrackMs) || r.memory.lastTrackMs < 0)) ||
          (r.anchorId !== null && !s.anchors.some(anchor => anchor.id === r.anchorId)) ||
          (r.values !== undefined && validateActorValues(r.values).ok === false) ||
          (r.known !== undefined && (!Array.isArray(normalizeKnownList(r.known)) || r.known.length > MAX_KNOWN_RECORDS)) ||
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
        (c.offer.privateState.deceptionDC !== undefined && (!Number.isFinite(c.offer.privateState.deceptionDC) || c.offer.privateState.deceptionDC < 0)) ||
        (c.offer.privateState.weakened !== undefined && typeof c.offer.privateState.weakened !== 'boolean') ||
        (c.offer.privateState.insightMet !== undefined && typeof c.offer.privateState.insightMet !== 'boolean') ||
        (c.offer.privateState.counterpartId !== undefined && !id(c.offer.privateState.counterpartId)) ||
        c.offer.privateState.actorId !== c.offer.dialogue.actorId ||
        !c.actors.some(a => a.actorId === c.offer.dialogue.actorId))) throw RangeError('Invalid offer');
    if (c.lastParleyOutcome !== undefined && !validParleyOutcome(c.lastParleyOutcome)) {
      throw RangeError('Invalid parley outcome');
    }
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
      canParley: spec.canParley === true, tier: look.tier,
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

function finalizeParleyOutcome(c, info, worldId, gameSec, species) {
  const {
    actorId, outcome, consequence, choice, simMs, paidGp = 0,
    moraleDelta = 0, counterpartId, untilDay,
  } = info;
  const safeSimMs = Number.isFinite(simMs) && simMs >= 0 ? Math.floor(simMs) : c.now;
  const safePaid = count(paidGp) ? paidGp : 0;
  const safeGameSec = Number.isFinite(gameSec) && gameSec >= 0 ? gameSec : (c.gameSec ?? Math.floor(safeSimMs / 1000));
  const leaderIdx = c.actors.findIndex(a => a.actorId === actorId);
  const leaderActor = leaderIdx >= 0 ? c.actors[leaderIdx] : null;
  const leaderRec = leaderIdx >= 0 ? c.records[leaderIdx] : null;
  const leaderLook = leaderIdx >= 0 ? c.appearances[leaderIdx] : null;
  const leaderSpec = leaderLook ? species[leaderLook.speciesId] : null;
  const targetId = id(counterpartId) ? counterpartId : (id(leaderRec?.memory?.targetId) ? leaderRec.memory.targetId : null);

  const summary = { actorId, outcome, simMs: safeSimMs, paidGp: safePaid };
  if (id(choice)) summary.choice = choice;
  if (id(consequence)) summary.consequence = consequence;
  if (targetId) summary.counterpartId = targetId;
  c.lastParleyOutcome = summary;

  const closeAll = () => {
    for (const r of c.records) r.offeredFor = ['contact', 'losses', 'wounds'];
  };
  const shiftMorale = (rec, spec, delta) => {
    if (!rec || !Number.isFinite(delta) || delta === 0 || spec?.fearless) return;
    rec.morale = clampMorale(rec.morale + delta);
  };

  if (outcome === 'interrupted') {
    c.alarmed = true;
    closeAll();
  } else if (outcome === 'expired') {
    c.alarmed = true;
    if (leaderRec) leaderRec.reviewMs = Math.max(leaderRec.reviewMs, 8000);
  } else if (outcome === 'payment_refused') {
    c.alarmed = true;
    closeAll();
    if (leaderRec) leaderRec.reviewMs = Math.max(leaderRec.reviewMs, 8000);
  } else if (outcome === 'leave') {
    if (leaderRec) leaderRec.reviewMs = Math.max(leaderRec.reviewMs, 8000);
    for (const r of c.records) {
      if (r.memory.state === 'COMBAT') {
        r.memory = {
          state: 'INVESTIGATE',
          suspicion: 50,
          certainty: Math.min(0.6, r.memory.certainty ?? 0.6),
          lastKnown: r.memory.lastKnown ? point(r.memory.lastKnown) : null,
          targetId: null,
          closeMs: 0,
          searchMs: 0,
          searchDurationMs: r.memory.searchDurationMs,
        };
      }
    }
  } else if (outcome === 'refused') {
    c.alarmed = true;
    if (leaderRec) {
      leaderRec.reviewMs = Math.max(leaderRec.reviewMs, 6000);
      if (!leaderRec.offeredFor.includes('contact')) {
        leaderRec.offeredFor = [...leaderRec.offeredFor, 'contact'].sort();
      }
      shiftMorale(leaderRec, leaderSpec, moraleDelta);
    }
  } else if (outcome === 'combat' && consequence === 'ambush') {
    c.alarmed = true;
    closeAll();
    // Leader's ambush shout alerts nearby allies only to the leader's position, never unseen enemy coords.
    if (leaderActor && validPoint(leaderActor.pos)) {
      for (let i = 0; i < c.actors.length; i += 1) {
        const a = c.actors[i], r = c.records[i];
        if (!a.alive || a.actorId === actorId || r.memory.state === 'COMBAT') continue;
        if (distance(a.pos, leaderActor.pos) > AMBUSH_ALERT_RANGE_M) continue;
        if (r.memory.targetId) continue;
        r.memory.suspicion = Math.min(99, Math.max(r.memory.suspicion, 75));
        r.memory.lastKnown = point(leaderActor.pos);
        r.memory.targetId = null;
        r.memory.evidenceKind = 'sound';
        r.memory.state = 'INVESTIGATE';
        r.memory.certainty = Math.max(r.memory.certainty ?? 0, 0.7);
      }
    }
  } else if (outcome === 'exposed' || consequence === 'ruse_exposed') {
    closeAll();
    if (leaderRec) {
      leaderRec.reviewMs = Math.max(leaderRec.reviewMs, 8000);
      shiftMorale(leaderRec, leaderSpec, moraleDelta || -25);
    }
    if (outcome === 'exposed') {
      for (let i = 0; i < c.actors.length; i += 1) {
        const a = c.actors[i], r = c.records[i], look = c.appearances[i];
        if (!a.alive || a.actorId === actorId) continue;
        shiftMorale(r, species[look.speciesId], -12);
      }
    }
  } else if ((outcome === 'truce' || outcome === 'surrender') && moraleDelta) {
    shiftMorale(leaderRec, leaderSpec, moraleDelta);
  }

  const targetKey = targetId ? toEntityKey(worldId, 'actor', targetId) : null;
  const leaderKey = toEntityKey(worldId, 'actor', actorId);
  if (!targetKey || !leaderRec) return;

  const eventId = 'parley/' + c.spawn.campId + '/' + outcome + '/' + safeSimMs;
  const expiresAt = (outcome === 'truce' || outcome === 'surrender') && count(untilDay)
    ? Math.max(safeGameSec + PARLEY_MEMORY_TTL_SEC, untilDay * SECONDS_PER_DAY)
    : safeGameSec + PARLEY_MEMORY_TTL_SEC;
  const updates = [];
  if (outcome === 'truce' || outcome === 'surrender') {
    updates.push({
      actorId,
      record: {
        key: targetKey, observedAt: safeGameSec, expiresAt,
        kind: 'truce', verb: 'parley', eventId, sourceKey: leaderKey, targetKey,
        role: 'partner', outcome: 'reconciled', relation: 'neutral', weight: 0.9,
      },
    });
  } else if (outcome === 'interrupted') {
    for (let i = 0; i < c.actors.length; i += 1) {
      if (!c.actors[i].alive) continue;
      const memberId = c.actors[i].actorId;
      updates.push({
        actorId: memberId,
        record: {
          key: targetKey, observedAt: safeGameSec, expiresAt,
          kind: 'attack', verb: 'parley', eventId, sourceKey: targetKey,
          targetKey: toEntityKey(worldId, 'actor', memberId),
          role: memberId === actorId ? 'victim' : 'witness',
          outcome: 'interrupted', relation: 'hostile', weight: memberId === actorId ? 1.5 : 1.0,
        },
      });
    }
  } else if (outcome === 'exposed') {
    updates.push({
      actorId,
      record: {
        key: targetKey, observedAt: safeGameSec, expiresAt,
        kind: 'parley', verb: 'parley', eventId, sourceKey: targetKey, targetKey: leaderKey,
        role: 'loser', outcome: 'lost', relation: 'wary', weight: 1.1,
      },
    });
    for (let i = 0; i < c.actors.length; i += 1) {
      if (!c.actors[i].alive || c.actors[i].actorId === actorId) continue;
      updates.push({
        actorId: c.actors[i].actorId,
        record: {
          key: targetKey, observedAt: safeGameSec, expiresAt,
          kind: 'parley', verb: 'parley', eventId, sourceKey: targetKey, targetKey: leaderKey,
          role: 'witness', outcome: 'contested', relation: 'wary', weight: 0.8,
        },
      });
    }
  } else {
    const relation = outcome === 'combat' ? 'hostile' : outcome === 'refused' ? 'rival' : 'wary';
    const weight = outcome === 'combat' ? 1.0 : outcome === 'payment_refused' ? 0.9
      : outcome === 'refused' ? 0.7 : outcome === 'expired' ? 0.6 : 0.5;
    updates.push({
      actorId,
      record: {
        key: targetKey, observedAt: safeGameSec, expiresAt,
        kind: 'parley', verb: 'parley', eventId, sourceKey: targetKey, targetKey: leaderKey,
        role: 'witness', outcome, relation, weight,
      },
    });
  }
  if (updates.length) applyKnownUpdates(c, updates, safeGameSec);
}

function advanceTimers(c, frame, sounds, worldId, frameGameSec, species) {
  const { dtMs, simMs } = frame;
  c.now = simMs;
  c.cooldown = Math.max(0, c.cooldown - dtMs);
  if (c.chat) c.chat.remainingMs = Math.max(0, c.chat.remainingMs - dtMs);
  if (c.offer) {
    c.offer.remainingMs -= dtMs;
    if (c.offer.remainingMs <= 0) {
      const expired = c.offer;
      c.offer = null;
      finalizeParleyOutcome(c, {
        actorId: expired.dialogue.actorId,
        outcome: 'expired',
        consequence: 'timeout',
        simMs,
        paidGp: 0,
        counterpartId: expired.privateState.counterpartId,
      }, worldId, frameGameSec, species);
    } else {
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

function projectEvent(c, event, worldId = 'local', species = SPECIES) {
  const { type, payload: p, actorId } = event;
  if (c.events.includes(event.eventId)) return;
  if (id(event.worldId) && event.worldId !== worldId) return;
  if (id(p.worldId) && p.worldId !== worldId) return;
  if (event.authority === 'guest' || p.authority === 'guest' || p.success === false) return;
  if (event.gameSec !== undefined && (!Number.isFinite(event.gameSec) || event.gameSec < 0)) return;
  if (p.gameSec !== undefined && (!Number.isFinite(p.gameSec) || p.gameSec < 0)) return;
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
          const interrupted = c.offer;
          c.offer = null;
          finalizeParleyOutcome(c, {
            actorId: interrupted.dialogue.actorId,
            outcome: 'interrupted',
            consequence: 'attacked',
            simMs: at,
            paidGp: 0,
            counterpartId: p.sourceId ?? interrupted.privateState.counterpartId ?? r.memory.targetId,
          }, worldId, eventGameSec, species);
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
        if (Number.isFinite(p.hunger)) {
          r.values = { ...(r.values ?? {}), hunger: clamp01(p.hunger) };
        }
        if (Number.isFinite(p.morale)) r.morale = clampMorale(p.morale);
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
    if (record.memory.state !== 'ROUTINE' || record.itemId || m.foodIntent || m.hazard || m.directive || c.offer) continue;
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

function readEffectiveProjection(m, effectivePort, frame) {
  if (typeof effectivePort !== 'function') return { ok: true, value: undefined };
  if (hasOwn(m, 'effectiveRead')) return m.effectiveRead;
  try {
    m.effectiveRead = { ok: true, value: effectivePort(m.actor.actorId, frame) };
  } catch {
    m.effectiveRead = { ok: false, reason: 'invalid_effective' };
  }
  return m.effectiveRead;
}

function ensureMemberSelf(m, worldId, dFrame, effectivePort, frame, moraleOverride) {
  const { actor, record, spec } = m;
  const morale = moraleOverride !== undefined ? moraleOverride : record.morale;
  const cacheKey = moraleOverride !== undefined ? 'threat' : 'base';
  if (m.resolvedSelf && m.resolvedSelfKey === cacheKey) return m.resolvedSelf;
  const eff = readEffectiveProjection(m, effectivePort, frame);
  if (!eff.ok) {
    m.resolvedSelfKey = cacheKey;
    m.resolvedSelf = Object.freeze({ ok: false, reason: eff.reason });
    return m.resolvedSelf;
  }
  const resolved = resolveMonsterSelf(actor, {
    worldId,
    tags: spec.diurnalType ? [spec.diurnalType] : [],
    spec,
    hunger: record.hungry ? 0.85 : 0.25,
    values: record.values ?? null,
    known: record.known ?? [],
    ...(eff.value !== undefined && eff.value !== null ? { effective: eff.value } : {}),
    frame,
  }, worldId, morale, dFrame);
  m.resolvedSelfKey = cacheKey;
  m.resolvedSelf = resolved;
  return resolved;
}

function memberBoldness(m, worldId, dFrame, effectivePort, frame) {
  const resolved = ensureMemberSelf(m, worldId, dFrame, effectivePort, frame);
  if (resolved && resolved.ok !== false && Number.isFinite(resolved.values?.boldness)) {
    return resolved.values.boldness;
  }
  if (Number.isFinite(m.record.values?.boldness)) return clamp01(m.record.values.boldness);
  return m.actor.fearless ? 0.95 : 0.5;
}

function pickRetreatAnchor(m, anchors, reachable, origin, used) {
  const pool = anchorsFor(m, anchors, reachable);
  for (const kind of RETREAT_ANCHOR_KINDS) {
    const matches = pool
      .filter(a => a.kind === kind && !used.has(a.id))
      .sort((a, b) => distance(b.pos, origin) - distance(a.pos, origin) || compare(a.id, b.id));
    if (matches.length) return matches[0];
  }
  for (const kind of RETREAT_ANCHOR_KINDS) {
    const matches = pool
      .filter(a => a.kind === kind)
      .sort((a, b) => distance(b.pos, origin) - distance(a.pos, origin) || compare(a.id, b.id));
    if (matches.length) return matches[0];
  }
  return null;
}

function pickWatchAnchor(m, anchors, reachable, center, used) {
  const pool = anchorsFor(m, anchors, reachable);
  for (const kind of WATCH_HOLD_KINDS) {
    const matches = pool
      .filter(a => a.kind === kind && !used.has(a.id))
      .sort((a, b) => distance(a.pos, center) - distance(b.pos, center) || compare(a.id, b.id));
    if (matches.length) return matches[0];
  }
  return null;
}

function coordinateDirectives(task, reachable, worldId, dFrame, effectivePort, frame) {
  const { c, living, watch, hz } = task;
  if (hz < 5 || c.offer || c.horn) return;
  if (living.some(m => m.record.memory.state === 'COMBAT')) return;
  const alerted = living.filter(m =>
    !m.hazard && m.record.memory.state === 'INVESTIGATE' && m.record.memory.lastKnown && !m.record.memory.targetId,
  );
  if (!alerted.length) return;
  const boldnessOf = m => {
    if (m.boldness === undefined) m.boldness = memberBoldness(m, worldId, dFrame, effectivePort, frame);
    return m.boldness;
  };
  const usedAnchors = new Set();
  const leaders = alerted
    .filter(m =>
      m.spec.canSignal && m.spec.family?.social !== 'solitary' &&
      !m.actor.silenced && !m.actor.brokenParts.includes('throat') &&
      (m.look.tier >= 3 || m.actor.int >= 10),
    )
    .sort((a, b) => b.look.tier - a.look.tier || b.actor.int - a.actor.int || byId(a.actor, b.actor));

  if (leaders.length && living.length >= 2) {
    const leader = leaders[0];
    const origin = leader.record.memory.lastKnown;
    const isTrack = ['track', 'territory'].includes(leader.record.memory.evidenceKind);
    const kind = isTrack ? 'investigate_track' : 'investigate_sound';
    const scouts = living
      .filter(m =>
        m !== leader && !m.hazard && m.record.memory.state !== 'COMBAT' &&
        !m.actor.brokenParts.includes('leg') &&
        distance(m.actor.pos, leader.actor.pos) <= DISPATCH_HEARING_RANGE_M &&
        reachable(m.actor.actorId, origin),
      )
      .sort((a, b) => {
        const aBold = boldnessOf(a), bBold = boldnessOf(b);
        const aSteady = Number(aBold >= 0.35), bSteady = Number(bBold >= 0.35);
        if (bSteady !== aSteady) return bSteady - aSteady;
        if (aSteady && bSteady) {
          const watchDiff = Number(watch.has(b.actor.actorId)) - Number(watch.has(a.actor.actorId));
          if (watchDiff !== 0) return watchDiff;
        }
        return (bBold - aBold) || (distance(a.actor.pos, origin) - distance(b.actor.pos, origin)) ||
          byId(a.actor, b.actor);
      });
    const scout = scouts[0] ?? null;
    if (scout) {
      scout.directive = { kind, destination: point(origin), sourceActorId: leader.actor.actorId };
      const leaderPost = anchorsFor(leader, c.spawn.anchors, reachable)
        .find(a => ['command', 'lookout', 'reinforce', 'route'].includes(a.kind)) ?? null;
      leader.directive = {
        kind: 'dispatch',
        anchorId: leaderPost?.id ?? null,
        destination: null,
        targetActorId: scout.actor.actorId,
      };
    } else {
      leader.directive = {
        kind,
        destination: reachable(leader.actor.actorId, origin) ? point(origin) : null,
      };
    }

    const timid = living
      .filter(m =>
        m !== leader && !m.directive && !m.hazard && m.record.memory.state !== 'COMBAT' &&
        !m.actor.fearless && boldnessOf(m) < 0.4 &&
        (distance(m.actor.pos, leader.actor.pos) <= DISPATCH_HEARING_RANGE_M || m.record.memory.state === 'INVESTIGATE'),
      )
      .sort((a, b) => (boldnessOf(a) - boldnessOf(b)) || byId(a.actor, b.actor));
    for (const m of timid) {
      const retreat = pickRetreatAnchor(m, c.spawn.anchors, reachable, origin, usedAnchors);
      if (retreat) usedAnchors.add(retreat.id);
      m.directive = {
        kind: 'guard_retreat',
        anchorId: retreat?.id ?? null,
        destination: retreat ? point(retreat.pos) : null,
        sourceActorId: leader.actor.actorId,
      };
    }

    const holders = living
      .filter(m =>
        m !== leader && !m.directive && !m.hazard && m.record.memory.state !== 'COMBAT' &&
        distance(m.actor.pos, leader.actor.pos) <= DISPATCH_HEARING_RANGE_M &&
        (watch.has(m.actor.actorId) || (scout && watch.has(scout.actor.actorId))),
      )
      .sort((a, b) =>
        (Number(watch.has(b.actor.actorId)) - Number(watch.has(a.actor.actorId))) || byId(a.actor, b.actor),
      );
    let reliefs = 0;
    for (const holder of holders) {
      const isWatch = watch.has(holder.actor.actorId);
      if (!isWatch && reliefs >= 1) continue;
      const post = pickWatchAnchor(holder, c.spawn.anchors, reachable, c.spawn.center, usedAnchors);
      if (!post) continue;
      usedAnchors.add(post.id);
      holder.directive = { kind: 'hold_watch', anchorId: post.id, destination: point(post.pos) };
      if (!isWatch) reliefs += 1;
    }
  }

  for (const m of alerted) {
    if (m.directive) continue;
    const origin = m.record.memory.lastKnown;
    const isTrack = ['track', 'territory'].includes(m.record.memory.evidenceKind);
    const kind = isTrack ? 'investigate_track' : 'investigate_sound';
    const hasExplicitBoldness = Number.isFinite(m.record.values?.boldness) || typeof effectivePort === 'function';
    if (!m.actor.fearless && hasExplicitBoldness && boldnessOf(m) < 0.3) {
      const retreat = pickRetreatAnchor(m, c.spawn.anchors, reachable, origin, usedAnchors);
      if (retreat) {
        usedAnchors.add(retreat.id);
        m.directive = { kind: 'guard_retreat', anchorId: retreat.id, destination: point(retreat.pos) };
        continue;
      }
    }
    m.directive = {
      kind,
      destination: reachable(m.actor.actorId, origin) ? point(origin) : null,
    };
  }
}

function reserveItems(tasks, camps, reachable, frame, worldId, roll, suppressed, frameGameSec, effectivePort, chooseIntentPort) {
  const reserved = new Set(camps.flatMap(c => [...c.taken, ...c.records.map(r => r.itemId).filter(Boolean)]));
  const requests = [];
  const dFrame = toDecisionFrame(frame);
  const selectIntent = typeof chooseIntentPort === 'function' ? chooseIntentPort : chooseIntent;
  for (const { c, living, watch, hz } of tasks) {
    if (hz < 5) continue;
    for (const m of living) {
      const { actor, record, spec } = m;
      const previous = record.itemId;
      if (previous) reserved.delete(previous);
      record.itemId = null;
      m.foodIntent = null;
      if (m.hazard || m.directive || c.offer || watch.has(actor.actorId) || record.memory.state !== 'ROUTINE') continue;
      const needGear = !actor.equippedIds.length && actor.parts.includes('arm_r') && !actor.brokenParts.includes('arm_r');
      const hungry = record.hungry && spec.eats && actor.int < 12;
      const hasTraitFood = Boolean(spec.eats && (record.hungry || (record.values && Number.isFinite(record.values.hunger)) || record.known?.length || typeof effectivePort === 'function'));
      const canPolicyFood = Boolean(spec.eats && (hasTraitFood || m.drops.some(d => d.kind === 'food' && (d.owned || d.ownerId || d.contested))));
      if (!needGear && !hungry && !canPolicyFood) continue;
      const allyCount = (m.visibleActors ?? []).filter(v => v.kind === 'ally').length;
      const canRoar = actor.availableActions.includes('roar') && !actor.brokenParts.includes('throat') && !actor.silenced;
      for (const item of anchorsFor(m, [...c.spawn.anchors, ...m.drops], reachable)) {
        if (item.kind === 'food' && (item.accessible === false || item.authorized === false ||
            isSiteSuppressed(suppressed, actor.actorId, item.id, frameGameSec))) continue;
        const d = distance(actor.pos, item.pos);
        const isOwnedFood = item.kind === 'food' && Boolean(item.owned || item.ownerId || item.contested);
        const hasPolicyHunger = Boolean(
          (record.values || record.known?.length || typeof effectivePort === 'function') &&
          (record.hungry || (record.values?.hunger >= 0.65) || typeof effectivePort === 'function'),
        );
        const policyFood = item.kind === 'food' && d <= 12 && spec.eats && (isOwnedFood || hasPolicyHunger);
        if (policyFood && !m.foodIntent) {
          const self = ensureMemberSelf(m, worldId, dFrame, effectivePort, frame);
          if (self.ok === false) continue;
          const effHunger = self.values?.hunger ?? 0.5;
          const shouldEvaluate = isOwnedFood || record.hungry || effHunger >= 0.65;
          if (shouldEvaluate) {
            const candidates = buildFoodCandidates(item, worldId, canRoar, allyCount);
            const dRoll = roll ? (purpose, ordinal) => roll(JSON.stringify([actor.actorId, purpose, ordinal])) : undefined;
            const chosen = selectIntent({ self, known: record.known ?? [], candidates, frame: dFrame, roll: dRoll });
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
  const holders = new Map();
  for (const { m, item } of requests) {
    if (reserved.has(item.id) || m.item) continue;
    m.item = item;
    m.record.itemId = item.id;
    holders.set(item.id, m);
    if (m.foodIntent && m.foodIntent.item.id === item.id) m.foodIntent.reserved = true;
    reserved.add(item.id);
  }
  for (const { living } of tasks) {
    for (const m of living) {
      if (!m.foodIntent || m.foodIntent.reserved) continue;
      const holder = holders.get(m.foodIntent.item.id);
      if (holder && holder !== m) {
        m.foodIntent.holderId = holder.actor.actorId;
        m.foodIntent.holderPos = point(holder.actor.pos);
      }
    }
  }
}

function observeMember(m, sight, observe, elapsed, safe, allowSight, frameGameSec, worldId, domainId, floorId, spatialRevision, sightProbe) {
  const { actor, record } = m;
  const queried = sight.has(actor.actorId);
  const observations = queried ? observe(actor.actorId) : [];
  const actorDomain = Number.isSafeInteger(actor.domainId) ? actor.domainId : domainId;
  const actorFloor = Number.isSafeInteger(actor.floorId) ? actor.floorId : floorId;
  m.drops = observations
    .filter(s => ['food', 'weapon', 'item'].includes(s.kind) && validDropCue(s, frameGameSec, worldId, actorDomain, actorFloor))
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
      s.occluded !== true && s.hidden !== true &&
      s.sightEvidence !== false && s.sightStatus !== 'unverified' && s.sightStatus !== 'probe_failed' &&
      !(Number.isSafeInteger(actorDomain) && Number.isSafeInteger(s.domainId) && s.domainId !== actorDomain) &&
      !(Number.isSafeInteger(actorFloor) && Number.isSafeInteger(s.floorId) && s.floorId !== actorFloor) &&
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
  const senseCtx = {
    ...(Number.isSafeInteger(actorDomain) ? { domainId: actorDomain } : {}),
    ...(Number.isSafeInteger(actorFloor) ? { floorId: actorFloor } : {}),
    ...(Number.isSafeInteger(spatialRevision) ? { spatialRevision } : {}),
    gameSec: frameGameSec,
    ...(typeof sightProbe === 'function' ? { sightProbe } : {}),
  };
  const sensed = sense({ ...previous, pos: actor.pos, yaw: record.yaw ?? 0,
    perceptionScale: m.look.tier > 0 ? 1.1 : 1, skippedSight: allowSight && !queried }, stimuli, elapsed, senseCtx);
  record.memory = sensed.memory;
  m.sightReason = sensed.sightReason ?? null;
  if (record.memory.state === 'ROUTINE' && !record.memory.suspicion) {
    record.offeredFor = [];
    record.reviewMs = 0;
  }
  record.reviewMs = Math.max(0, record.reviewMs - elapsed);
}

function buildParleyEvidence(c, living, speaker) {
  const evidence = [];
  if (c.spawn.anchors.some(a => a.active !== false && ['route', 'flank', 'cover', 'escape'].includes(a.kind))) {
    evidence.push({ kind: 'side_route' });
  }
  if (living.some(other => other.actor.actorId !== speaker.actorId &&
      distance(other.actor.pos, speaker.pos) <= 20 && !other.hazard)) {
    evidence.push({ kind: 'flanking_ally' });
  }
  if (speaker.equippedIds.length > 0) {
    evidence.push({ kind: 'weapon_drawn' });
  }
  if (c.horn || living.some(other => other.actor.actorId !== speaker.actorId &&
      other.spec.canSignal && !other.actor.silenced && !other.actor.brokenParts.includes('throat'))) {
    evidence.push({ kind: 'horn_ready' });
  }
  return evidence;
}

function coordinate(task, frame, roll) {
  const { c, living, watch } = task;
  const ratio = 1 - living.length / Math.max(1, c.actors.length);
  task.casualties = ratio;
  const confirmed = living.filter(m => m.record.memory.state === 'COMBAT');
  if (living.every(m => m.record.memory.state === 'ROUTINE')) c.alarmed = false;
  if (c.horn && !confirmed.some(m => m.actor.actorId === c.horn.actorId)) c.horn = null;
  if (c.offer) return;
  const speakers = [...confirmed].sort((a, b) =>
    b.look.tier - a.look.tier || b.actor.int - a.actor.int || byId(a.actor, b.actor),
  );
  for (const { actor, record, spec } of speakers) {
    if (!spec.canParley) continue;
    if (actor.silenced || actor.brokenParts.includes('throat')) continue;
    if (actor.int < 12 || record.reviewMs > 0) continue;
    record.reviewMs = 4000;
    const reasons = ['contact'];
    if (ratio > 0.5) reasons.push('losses');
    if (actor.hpRatio < 0.35) reasons.push('wounds');
    if (reasons.every(key => record.offeredFor.includes(key))) continue;
    const offer = openParley(actor, {
      frame, roll,
      canParley: true,
      firstContact: !record.offeredFor.includes('contact'),
      casualtyRatio: ratio,
      insight: record.insight,
      expectedLoot: record.expectedLoot,
      counterpartId: record.memory.targetId ?? undefined,
      sceneEvidence: buildParleyEvidence(c, living, actor),
    });
    if (offer) {
      c.offer = { ...offer, remainingMs: 8000 };
      c.horn = null;
      record.offeredFor = [...new Set([...record.offeredFor, ...reasons])].sort();
      return;
    }
  }
  if (!c.alarmed && !c.horn) {
    const guard = confirmed.find(m => watch.has(m.actor.actorId) &&
      !m.actor.silenced && !m.actor.brokenParts.includes('throat'));
    if (guard) c.horn = { actorId: guard.actor.actorId, remainingMs: 1400 };
  }
}

function away(pos, threat) {
  const dx = pos.x - threat.x, dz = pos.z - threat.z;
  const length = Math.hypot(dx, dz);
  return { x: pos.x + (length ? dx / length : 1) * 6, y: pos.y, z: pos.z + (length ? dz / length : 0) * 6 };
}

function decide(task, frame, ready, reachable, output, worldId, roll, forage, queried, frameGameSec, effectivePort, chooseIntentPort) {
  const { c, living, casualties, hz } = task;
  const home = c.spawn.center;
  const dFrame = toDecisionFrame(frame);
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
    if (!target && !c.offer && !m.hazard && !m.directive && !m.item && !m.foodIntent && record.known?.length && m.visibleActors?.length) {
      for (const vis of m.visibleActors) {
        const key = toEntityKey(worldId, 'actor', vis.actorId);
        if (key && record.known.some(row => row.key === key)) {
          socialTarget = { actorId: vis.actorId, key, pos: vis.pos };
          break;
        }
      }
    }
    const effRead = typeof effectivePort === 'function' ? readEffectiveProjection(m, effectivePort, frame) : { ok: true, value: undefined };
    const hasEffective = !effRead.ok || (effRead.value !== undefined && effRead.value !== null);
    const hasPolicy = Boolean(
      hasEffective || m.foodIntent || socialTarget ||
      (m.item && (m.item.owned || m.item.ownerId || m.item.contested || record.values || record.known?.length)),
    );
    let decision;
    if (hasPolicy && !effRead.ok && !dialogue) {
      decision = {
        actorId, kind: 'idle', anchorId: null, destination: null,
        clip: actor.availableActions.includes('idle') ? 'idle' : null,
        action: null, dialogue: null, intent: null, fallbackReason: effRead.reason,
      };
    } else {
      const resolvedSelf = hasPolicy ? ensureMemberSelf(m, worldId, dFrame, effectivePort, frame) : null;
      const policyCtx = hasPolicy ? {
        worldId,
        tags: spec.diurnalType ? [spec.diurnalType] : [],
        spec,
        hunger: record.hungry ? 0.85 : 0.25,
        values: record.values ?? null,
        known: record.known ?? [],
        ...(effRead.value !== undefined && effRead.value !== null ? { effective: effRead.value } : {}),
        ...(resolvedSelf && resolvedSelf.ok !== false ? { self: resolvedSelf } : {}),
        allyCount: (m.visibleActors ?? []).filter(v => v.kind === 'ally').length,
        ...(m.foodIntent ? { foodIntent: m.foodIntent } : {}),
        ...(socialTarget ? { socialTarget } : {}),
        ...(roll ? { roll: (purpose, ordinal) => roll(JSON.stringify([actorId, purpose, ordinal])) } : {}),
      } : {};
      decision = decideMonster(actor, {
        frame, target, ready, reachable, role: roles[actorId], positions, home,
        moves: look.tier === 0 ? basicMoves : MOVE_MATRIX,
        morale: threat ? record.morale : 100, casualtyRatio: threat ? casualties : 0,
        escape: threat ? away(pos, threat) : (socialTarget ? away(pos, socialTarget.pos) : null),
        nestDistanceM: distance(pos, home),
        regroup: positions.reinforce ?? home, hazard: m.hazard, item: m.item,
        lastKnown: onDuty && ['INVESTIGATE', 'CURIOUS', 'SEARCH_LKP'].includes(state) ? lastKnown : null,
        curious: state === 'CURIOUS', returning: state === 'RETURN_CAMP',
        signalling: c.horn?.actorId === actorId, parleyManaged: true, hold: !!c.offer, dialogue,
        directive: m.directive ?? null,
        anchor: m.anchor, schedule: m.schedule,
        ...(typeof chooseIntentPort === 'function' ? { chooseIntent: chooseIntentPort } : {}),
        ...policyCtx,
      });
    }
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
  #effective;
  #sightProbe;
  #chooseIntent;
  #forageBatch = { candidates: [], cleared: [] };
  #forageSuppressed = new Map();

  constructor({ roll, duties, species = SPECIES, observe = () => [], reachable = () => true, ready = () => false, loadouts = () => [], worldId = 'local', effective = null, sightProbe = null, chooseIntent: chooseIntentPort = null }) {
    this.#species = species;
    this.#duties = duties;
    this.#roll = roll;
    this.#observe = observe;
    this.#reachable = reachable;
    this.#ready = ready;
    this.#loadouts = loadouts;
    this.#worldId = id(worldId) ? worldId : 'local';
    this.#effective = typeof effective === 'function' ? effective : null;
    this.#sightProbe = typeof sightProbe === 'function' ? sightProbe : null;
    this.#chooseIntent = typeof chooseIntentPort === 'function' ? chooseIntentPort : null;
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

  parleyOutcome(campId) {
    if (!id(campId)) return null;
    const c = this.#data.camps.find(row => row.spawn.campId === campId);
    return c?.lastParleyOutcome ? structuredClone(c.lastParleyOutcome) : null;
  }

  campSummary(campId) {
    if (!id(campId)) return null;
    const c = this.#data.camps.find(row => row.spawn.campId === campId);
    if (!c) return null;
    let livingCount = 0, eaterCount = 0, hungryCount = 0;
    for (let i = 0; i < c.actors.length; i += 1) {
      const a = c.actors[i], r = c.records[i], look = c.appearances[i];
      if (!a.alive) continue;
      livingCount += 1;
      const spec = this.#species[look.speciesId];
      if (spec?.eats) {
        eaterCount += 1;
        if (r.hungry || (Number.isFinite(r.values?.hunger) && r.values.hunger >= 0.65)) hungryCount += 1;
      }
    }
    return Object.freeze({
      campId: c.spawn.campId,
      regionId: c.spawn.regionId,
      livingCount,
      eaterCount,
      hungryCount,
      lastDay: c.lastDay,
      passageUntil: c.passageUntil,
      alarmed: c.alarmed,
      hasOffer: Boolean(c.offer),
    });
  }

  applyCampHunger(campId, hunger01) {
    if (!id(campId)) return Object.freeze({ ok: false, reason: 'invalid_camp_id' });
    if (typeof hunger01 !== 'number' || !Number.isFinite(hunger01) || hunger01 < 0 || hunger01 > 1) {
      return Object.freeze({ ok: false, reason: 'invalid_hunger' });
    }
    const c = this.#data.camps.find(row => row.spawn.campId === campId);
    if (!c) return Object.freeze({ ok: false, reason: 'unknown_camp' });
    const value = hunger01 === 0 ? 0 : hunger01;
    let updated = 0;
    for (let i = 0; i < c.actors.length; i += 1) {
      const a = c.actors[i], r = c.records[i], look = c.appearances[i];
      if (!a.alive || !this.#species[look.speciesId]?.eats) continue;
      r.values = { ...(r.values ?? {}), hunger: value };
      r.hungry = value >= 0.65;
      updated += 1;
    }
    return Object.freeze({ ok: true, updated });
  }

  answer(actorId, choice, context, charge) {
    if (!id(actorId) || !id(choice) || !context || typeof context !== 'object') return null;
    if (context.authority === 'guest' || context.frame?.authority === 'guest') return null;
    const c = this.#data.camps.find(row => row.offer?.dialogue.actorId === actorId);
    if (!c || !c.offer.dialogue.optionIds.includes(choice)) return null;
    const offer = c.offer;
    const simMs = Number.isFinite(context.frame?.simMs) ? context.frame.simMs
      : (Number.isFinite(context.simMs) ? context.simMs : c.now);
    const day = Number.isSafeInteger(context.day) && context.day >= 0 ? context.day
      : (Number.isSafeInteger(context.frame?.date?.day) ? context.frame.date.day : (c.lastDay ?? 0));
    const gameSec = Number.isFinite(context.gameSec) && context.gameSec >= 0 ? context.gameSec
      : (context.frame ? resolveFrameGameSec(context.frame) : (c.gameSec ?? Math.floor(simMs / 1000)));
    const counterpartId = id(context.sourceId) ? context.sourceId
      : (id(context.counterpartId) ? context.counterpartId : offer.privateState.counterpartId);
    const result = resolveParley(offer.privateState, choice, { ...context, simMs });
    if (!result || result.outcome === 'invalid') return null;
    const cost = result.proposal?.goldGp ?? 0;
    if (cost > 0) {
      let paid = false;
      if (typeof charge === 'function') {
        try { paid = charge(cost) === true; } catch { paid = false; }
      }
      if (!paid) {
        c.offer = null;
        finalizeParleyOutcome(c, {
          actorId, outcome: 'payment_refused', consequence: 'payment_declined',
          choice, simMs, paidGp: 0, counterpartId,
        }, this.#worldId, gameSec, this.#species);
        return {
          actorId, lineZh: '拿不出这笔钱，今天别想过去。', optionIds: [], tellZh: null,
          expiresAtMs: null, outcome: 'payment_refused', consequence: 'payment_declined',
        };
      }
    }
    c.offer = null;
    const untilDay = day + (result.proposal?.passageDays ?? 1);
    if (result.outcome === 'truce' || result.outcome === 'surrender') {
      projectEvent(c, {
        eventId: 'peace/' + actorId + '/' + simMs,
        type: 'camp.' + result.outcome,
        payload: { campId: c.spawn.campId, untilDay, simMs },
      }, this.#worldId, this.#species);
    }
    finalizeParleyOutcome(c, {
      actorId,
      outcome: result.outcome,
      consequence: result.consequence,
      choice,
      simMs,
      paidGp: cost,
      moraleDelta: result.moraleDelta,
      counterpartId,
      untilDay,
    }, this.#worldId, gameSec, this.#species);
    return {
      ...result.dialogue,
      outcome: result.outcome,
      ...(result.consequence ? { consequence: result.consequence } : {}),
    };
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
    if (event.authority === 'guest' || event.payload?.authority === 'guest') return;
    if (id(event.worldId) && event.worldId !== this.#worldId) return;
    for (const c of this.#data.camps) projectEvent(c, event, this.#worldId, this.#species);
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
    if (!frame || frame.dtMs <= 0 || frame.paused === true || frame.authority === 'guest' ||
        (data.lastTick !== null && frame.tick <= data.lastTick)) return output;
    data.lastTick = frame.tick;
    const worldId = id(frame.worldId) ? frame.worldId : this.#worldId;
    const hasExplicitGameSec = Number.isFinite(frame.gameSec) || Number.isFinite(frame.gameSeconds);
    const frameGameSec = resolveFrameGameSec(frame);
    const dFrame = toDecisionFrame(frame);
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
      advanceTimers(c, frame, output.sounds, worldId, frameGameSec, this.#species);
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
          observeMember(
            m, queried, this.#observe, elapsed, c.passageUntil > frame.date.day, hz >= 5,
            frameGameSec, worldId, frame.domainId, frame.floorId, frame.spatialRevision, this.#sightProbe,
          );
        }
      }
      coordinate(task, frame, this.#roll);
      coordinateDirectives(task, this.#reachable, worldId, dFrame, this.#effective, frame);
    }
    reserveItems(tasks, data.camps, this.#reachable, frame, worldId, this.#roll, this.#forageSuppressed, frameGameSec, this.#effective, this.#chooseIntent);
    const forage = { candidates: [], cleared: [] };
    for (const task of tasks) {
      const { c, living, watch, hz } = task;
      schedule(c, living, watch, frame, this.#reachable);
      if (this.#effective && hz >= 5) {
        for (const m of living) {
          if (m.record.memory.state !== 'ROUTINE' || m.hazard || m.directive || m.item || m.foodIntent || c.offer) continue;
          const effRead = readEffectiveProjection(m, this.#effective, frame);
          if (!effRead.ok || !effRead.value) continue;
          const self = ensureMemberSelf(m, worldId, dFrame, this.#effective, frame);
          if (!self || self.ok === false) continue;
          const exposure = Math.max(self.values.coldExposure ?? 0, self.values.heatExposure ?? 0);
          if (exposure >= 0.7 && m.schedule?.activity !== 'shelter') {
            const shelterAnchors = anchorsFor(m, c.spawn.anchors, this.#reachable);
            const sheltered = scheduleAt(m.spec, { ...frame, weather: 'rain' }, m.actor.role, shelterAnchors);
            const anchor = shelterAnchors.find(a => a.id === sheltered.anchorId);
            if (anchor) {
              m.schedule = sheltered;
              m.anchor = anchor;
              m.record.anchorId = anchor.id;
            }
          }
        }
      }
      if (hz >= 5) socialize(c, living, frame, this.#roll);
      // Reuse confirmed perception and reservations. Never reroll an alert or replace a tactical decision.
      if (this.#duties && hz>=5 && !c.alarmed && !c.offer && !c.horn &&
          living.every(m=>m.record.memory.state==='ROUTINE' && !m.hazard && !m.directive && !m.item && !m.foodIntent)) {
        const planned=this.#duties(c,frame,this.#reachable);
        for (const duty of planned) {
          const m=living.find(row=>row.actor.actorId===duty.actorId);
          const anchor=c.spawn.anchors.find(a=>a.id===duty.anchorId);
          if (!m || !anchor || !duty.clip || duty.action) continue;
          m.anchor=anchor;
          m.schedule={activity:duty.duty,clip:duty.clip,anchorId:anchor.id};
        }
      }
      decide(task, frame, this.#ready, this.#reachable, output, worldId, this.#roll, forage, queried, frameGameSec, this.#effective, this.#chooseIntent);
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
