import { CANONICAL_DAY_PHASES, enumerateCrossedPhaseBoundaries, SECONDS_PER_DAY } from '../../time/CalendarRules.js';
import { SPECIES, getSpeciesDoctrine, resolveSpeciesClip, scheduleAt } from './SpeciesEcology.js';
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
import { activityMatrix } from './families/ActivityMatrix.js';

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
const MAX_EVIDENCE_PER_MEMBER = 256;
const MAX_JSON_DEPTH = 16;
const CUE_ENTER_MS = 300;
const CUE_EXIT_MS = 300;
const TIER_RINGS = Object.freeze({ R0: [], R1: [0], R2: [0, 1, 2], R3: [0, 1, 2, 3, 4] });
const VALID_LEGACY_ROLES = new Set(['DPS', 'TANK', 'HEALER', 'CC', 'SUPPORT']);
const ROLE_SEATS = Object.freeze({
  archer: 'cover',
  tank: 'pin',
  warrior: 'pin',
  assassin: 'flank',
  mage: 'sapper',
  healer: 'reinforce',
});
const PUBLIC_TELL_KINDS = new Set(['side_route', 'cover', 'flanking_ally', 'weapon_drawn', 'horn_ready']);
const GLANCE_TELL_KINDS = new Set(['side_route', 'cover', 'flanking_ally']);
const SELECTION_KEYS = new Set(['actorId', 'roleId', 'tags']);
const IDENTITY_KEYS = new Set([
  'actorId', 'revision', 'form', 'regional', 'specialty', 'lookBiomeId',
  'lastPermanentChangeDay', 'usedEvidenceIds', 'evidence', 'residency', 'naming',
]);
const NAMING_KEYS = new Set(['titleId', 'issuerId', 'source', 'edgeId', 'day']);
const EVIDENCE_KEYS = new Set([
  'id', 'kind', 'actorId', 'worldId', 'verified', 'day', 'consumed',
  'dedupeKey', 'commandId', 'killId', 'sourceId', 'siteKey',
]);
const EVIDENCE_DEDUPE_FIELDS = ['dedupeKey', 'commandId', 'killId', 'sourceId'];
const TUPLE_FIELDS = ['familyId', 'rank', 'specialty', 'form', 'regional'];
const FOOD_CUE_PRIMITIVES = Object.freeze({
  offer_share: 'offer',
  yield_food: 'yield',
  contest_food: 'claim',
  dispute: 'brace',
  warn: 'signal',
});
let speciesToFamilyCache = null;

function isPlainRecord(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return false;
  for (const key of DANGEROUS_KEYS) if (hasOwn(value, key)) return false;
  return true;
}

function readOwnData(obj, key) {
  if (!isPlainRecord(obj) || DANGEROUS_KEYS.has(key)) return { ok: false, present: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, present: false, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, present: true, value: undefined };
  return { ok: true, present: true, value: desc.value };
}

function isSafeJsonValue(value, seen = new Set(), depth = 0) {
  if (depth > MAX_JSON_DEPTH) return false;
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'object' || seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      if (!hasOwn(value, i) || !isSafeJsonValue(value[i], seen, depth + 1)) return false;
    }
    seen.delete(value);
    return true;
  }
  if (!isPlainRecord(value)) return false;
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return false;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
    if (!isSafeJsonValue(desc.value, seen, depth + 1)) return false;
  }
  seen.delete(value);
  return true;
}

function hasOnlyKeys(obj, allowed) {
  if (!isPlainRecord(obj)) return false;
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || !allowed.has(k)) return false;
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const item of Object.values(value)) deepFreeze(item);
  return Object.freeze(value);
}

function hash8(...values) {
  const text = JSON.stringify(values);
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}

function tierLimits(spawn) {
  const n = spawn.capacity;
  const caps = [n, Math.floor(n * 0.30), Math.ceil(n / 3), 1, 1];
  const ring = spawn.ring ? (TIER_RINGS[spawn.ring] ?? []) : [0, 1, 2, 3, 4];
  const allowed = Array.isArray(spawn.allowedTiers) ? spawn.allowedTiers : [];
  return caps.map((cap, t) => (ring.includes(t) && allowed.includes(t) ? cap : 0));
}

function isPublicAnchor(anchor) {
  return Boolean(
    anchor && anchor.active !== false && anchor.visible !== false &&
    anchor.hidden !== true && anchor.occluded !== true && !anchor.occlusion &&
    anchor.isPublic !== false && anchor.publicEvidence !== false &&
    anchor.sightEvidence !== false && anchor.sightStatus !== 'unverified' && anchor.sightStatus !== 'probe_failed',
  );
}

function isPublicAlly(member) {
  const a = member?.actor;
  return Boolean(
    a && (a.isPublic === true || a.publicEvidence === true ||
      (a.visible === true && a.hidden !== true && a.occluded !== true && !a.occlusion)),
  );
}

function isValidPublicTell(tell) {
  if (!isPlainRecord(tell)) return false;
  const keys = Reflect.ownKeys(tell);
  const allowed = new Set(['kind', 'isPublic', 'anchorId', 'targetId']);
  for (const k of keys) if (typeof k !== 'string' || !allowed.has(k)) return false;
  return tell.isPublic === true && PUBLIC_TELL_KINDS.has(tell.kind) &&
    (tell.anchorId === null || id(tell.anchorId)) &&
    (tell.targetId === null || id(tell.targetId));
}

function isValidResidency(entry, { actorId, campId, fromSpeciesId, toSpeciesId, targetSpec, requireLookBiome = true }) {
  if (!isPlainRecord(entry)) return false;
  const verified = readOwnData(entry, 'verified');
  const rActor = readOwnData(entry, 'actorId');
  const rCamp = readOwnData(entry, 'campId');
  const rFrom = readOwnData(entry, 'fromSpeciesId');
  const rTo = readOwnData(entry, 'toSpeciesId');
  const rVer = readOwnData(entry, 'version');
  const rReceipt = readOwnData(entry, 'receiptId');
  const rEdge = readOwnData(entry, 'edgeId');
  const rLookBiome = readOwnData(entry, 'lookBiomeId');
  if (!verified.ok || verified.value !== true) return false;
  if (!rActor.ok || rActor.value !== actorId) return false;
  if (!rCamp.ok || rCamp.value !== campId) return false;
  if (!rFrom.ok || !id(rFrom.value)) return false;
  if (fromSpeciesId !== undefined && rFrom.value !== fromSpeciesId) return false;
  if (!rTo.ok || rTo.value !== toSpeciesId) return false;
  if (!rVer.ok || !Number.isSafeInteger(rVer.value) || rVer.value < 1) return false;
  if (!((rReceipt.ok && id(rReceipt.value)) || (rEdge.ok && id(rEdge.value)))) return false;
  if (!rLookBiome.ok) return false;
  if (rLookBiome.present && rLookBiome.value !== null) {
    if (!id(rLookBiome.value)) return false;
    if (Array.isArray(targetSpec?.biomes) && !targetSpec.biomes.includes(rLookBiome.value)) return false;
  } else if (requireLookBiome && Array.isArray(targetSpec?.biomes) && targetSpec.biomes.length > 0) {
    return false;
  }
  return true;
}

function validEvidenceRow(row, expectedActorId) {
  if (!hasOnlyKeys(row, EVIDENCE_KEYS)) return false;
  if (!id(row.id) || !id(row.kind) || row.actorId !== expectedActorId || !id(row.worldId) ||
      row.verified !== true || !count(row.day)) return false;
  if (row.consumed !== undefined && typeof row.consumed !== 'boolean') return false;
  for (const field of ['dedupeKey', 'commandId', 'killId', 'sourceId', 'siteKey']) {
    if (row[field] !== undefined && !id(row[field])) return false;
  }
  return true;
}

function validSelectionRow(row, actorIdSet) {
  if (!hasOnlyKeys(row, SELECTION_KEYS)) return false;
  return id(row.actorId) && actorIdSet.has(row.actorId) &&
    (row.roleId === null || id(row.roleId)) &&
    Array.isArray(row.tags) && ids(row.tags);
}

function validIdentityRow(row, c, species) {
  if (!hasOnlyKeys(row, IDENTITY_KEYS)) return false;
  if (!id(row.actorId) || !count(row.revision)) return false;
  const idx = c.actors.findIndex(a => a.actorId === row.actorId);
  if (idx < 0) return false;
  const look = c.appearances[idx];
  const spec = species[look.speciesId];
  for (const field of ['form', 'regional', 'specialty']) {
    if (row[field] !== undefined && row[field] !== null && !id(row[field])) return false;
  }
  if (row.lookBiomeId !== undefined && row.lookBiomeId !== null) {
    if (!id(row.lookBiomeId)) return false;
    if (Array.isArray(spec?.biomes) && !spec.biomes.includes(row.lookBiomeId)) return false;
  }
  if (row.lastPermanentChangeDay !== undefined && row.lastPermanentChangeDay !== null &&
      !count(row.lastPermanentChangeDay)) return false;
  if (row.usedEvidenceIds !== undefined && !ids(row.usedEvidenceIds)) return false;
  if (row.evidence !== undefined) {
    if (!Array.isArray(row.evidence) || row.evidence.length > MAX_EVIDENCE_PER_MEMBER) return false;
    if (!ids(row.evidence.map(e => e?.id))) return false;
    if (row.evidence.some(e => !validEvidenceRow(e, row.actorId))) return false;
  }
  if (row.residency !== undefined && row.residency !== null) {
    if (!isValidResidency(row.residency, {
      actorId: row.actorId, campId: c.spawn.campId, toSpeciesId: look.speciesId, targetSpec: spec,
    })) return false;
  }
  if (row.naming !== undefined && row.naming !== null) {
    if (!hasOnlyKeys(row.naming, NAMING_KEYS)) return false;
    if (!id(row.naming.titleId) || !id(row.naming.issuerId) || !id(row.naming.source)) return false;
    if (row.naming.edgeId !== undefined && !id(row.naming.edgeId)) return false;
    if (row.naming.day !== undefined && !count(row.naming.day)) return false;
  }
  return true;
}

function indexSelections(c) {
  const map = new Map();
  if (!Array.isArray(c?.selections)) return map;
  for (let i = 0; i < c.selections.length; i += 1) {
    const row = c.selections[i];
    if (row && id(row.actorId)) map.set(row.actorId, row);
  }
  return map;
}

function findIdentity(c, actorId) {
  if (!Array.isArray(c?.identities)) return null;
  for (let i = 0; i < c.identities.length; i += 1) {
    if (c.identities[i].actorId === actorId) return c.identities[i];
  }
  return null;
}

function ensureIdentity(c, actorId) {
  let existing = findIdentity(c, actorId);
  if (existing) return existing;
  if (!Array.isArray(c.identities)) c.identities = [];
  existing = { actorId, revision: 0 };
  c.identities.push(existing);
  c.identities.sort(byId);
  return existing;
}

function appendEvidenceRow(identity, row) {
  if (!Array.isArray(identity.evidence)) identity.evidence = [];
  const used = new Set(identity.usedEvidenceIds ?? []);
  if (used.has(row.id)) return false;
  for (let i = 0; i < identity.evidence.length; i += 1) {
    const prev = identity.evidence[i];
    if (prev.id === row.id) return false;
    if (prev.kind !== row.kind) continue;
    for (let f = 0; f < EVIDENCE_DEDUPE_FIELDS.length; f += 1) {
      const field = EVIDENCE_DEDUPE_FIELDS[f];
      if (row[field] !== undefined && prev[field] !== undefined && prev[field] === row[field]) {
        return false;
      }
    }
  }
  if (identity.evidence.length >= MAX_EVIDENCE_PER_MEMBER) return false;
  identity.evidence.push(row);
  identity.evidence.sort((a, b) => compare(a.id, b.id));
  return true;
}

function getFamilyIdForSpecies(speciesId) {
  if (!id(speciesId)) return null;
  if (!speciesToFamilyCache) {
    speciesToFamilyCache = new Map();
    for (const [familyId, row] of Object.entries(activityMatrix)) {
      if (row && typeof row.speciesId === 'string' && !speciesToFamilyCache.has(row.speciesId)) {
        speciesToFamilyCache.set(row.speciesId, familyId);
      }
    }
  }
  return speciesToFamilyCache.get(speciesId) ?? null;
}

function lookupMatrixEntry(spec, activity, socialRole = null) {
  if (!id(activity)) return null;
  const familyId = spec?.family?.id ?? getFamilyIdForSpecies(spec?.speciesId);
  if (!familyId || !hasOwn(activityMatrix, familyId)) return null;
  const row = activityMatrix[familyId];
  const buckets = [row.social, row.routines, row.reactions];
  let fallback = null;
  for (let b = 0; b < buckets.length; b += 1) {
    const list = buckets[b];
    if (!Array.isArray(list)) continue;
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (item.activity !== activity) continue;
      if (socialRole !== null) {
        if (item.trigger?.role === socialRole) return item;
        if (!fallback && !item.trigger?.role) fallback = item;
      } else {
        return item;
      }
    }
  }
  return fallback;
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
        (c.offer.publicTell !== undefined && c.offer.publicTell !== null && !isValidPublicTell(c.offer.publicTell)) ||
        !c.actors.some(a => a.actorId === c.offer.dialogue.actorId))) throw RangeError('Invalid offer');
    if (c.lastParleyOutcome !== undefined && !validParleyOutcome(c.lastParleyOutcome)) {
      throw RangeError('Invalid parley outcome');
    }
    if (c.chat && (!count(c.chat.remainingMs) || !ids(c.chat.ids) || c.chat.ids.length < 2 ||
        c.chat.ids.length > 4 || c.chat.ids.some(key => !c.actors.some(a => a.actorId === key)))) {
      throw RangeError('Invalid social group');
    }
    const campActorIds = new Set(c.actors.map(a => a.actorId));
    if (c.selections !== undefined) {
      if (!Array.isArray(c.selections) || !ids(c.selections.map(row => row?.actorId)) ||
          c.selections.some(row => !validSelectionRow(row, campActorIds))) {
        throw RangeError('Invalid camp selections');
      }
    }
    if (c.identities !== undefined) {
      if (!Array.isArray(c.identities) || !ids(c.identities.map(row => row?.actorId)) ||
          c.identities.some(row => !validIdentityRow(row, c, species))) {
        throw RangeError('Invalid camp identities');
      }
      const idByActor = new Map(c.identities.map(row => [row.actorId, row]));
      for (let i = 0; i < c.actors.length; i += 1) {
        const look = c.appearances[i];
        const spec = species[look.speciesId];
        if (Array.isArray(spec?.biomes) && !spec.biomes.includes(look.biomeId)) {
          const row = idByActor.get(look.actorId);
          if (!row?.residency || !isValidResidency(row.residency, {
            actorId: look.actorId, campId: c.spawn.campId, toSpeciesId: look.speciesId, targetSpec: spec,
          })) {
            throw RangeError('Missing residency proof');
          }
        }
      }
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
    if (Array.isArray(c.selections)) {
      for (const row of c.selections) row.tags.sort(compare);
      c.selections.sort(byId);
    }
    if (Array.isArray(c.identities)) {
      for (const row of c.identities) {
        if (Array.isArray(row.usedEvidenceIds)) row.usedEvidenceIds.sort(compare);
        if (Array.isArray(row.evidence)) row.evidence.sort((a, b) => compare(a.id, b.id));
      }
      c.identities.sort(byId);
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
  const selections = roster.selections !== undefined ? structuredClone(roster.selections) : undefined;
  const identities = roster.identities !== undefined ? structuredClone(roster.identities) : undefined;
  if (Array.isArray(selections)) {
    for (const row of selections) if (Array.isArray(row?.tags)) row.tags.sort(compare);
    selections.sort((a, b) => compare(String(a?.actorId ?? ''), String(b?.actorId ?? '')));
  }
  if (Array.isArray(identities)) {
    identities.sort((a, b) => compare(String(a?.actorId ?? ''), String(b?.actorId ?? '')));
  }
  return canonical({
    spawn: site, actors, appearances, records, lastDay: roster.lastDay ?? null,
    phase: null, intervalSequence: -1, elapsed: 0, coarseMs: 0, now: 0, events: [], taken: [],
    horn: null, alarmed: false, offer: null, chat: null, cooldown: 0, passageUntil: null,
    ...(selections !== undefined && (!Array.isArray(selections) || selections.length > 0) ? { selections } : {}),
    ...(identities !== undefined && (!Array.isArray(identities) || identities.length > 0) ? { identities } : {}),
  });
}

function members(c,species) {
  const selMap = indexSelections(c);
  return c.actors.flatMap((actor, i) => {
    if (!actor.alive) return [];
    const look = c.appearances[i], record = c.records[i], spec = species[look.speciesId];
    const int = record.int ?? actor.int ?? (spec.canParley && look.tier >= 3 ? Math.max(12, spec.int) : spec.int);
    const brain = { ...actor, int, fearless: spec.fearless, weaponClasses: spec.weaponClasses,
      canParley: spec.canParley === true, tier: look.tier,
      cunning: record.cunning ?? actor.cunning ?? (look.tier >= 3 ? 0.65 : 0) };
    return [{ actor: brain, record, spec, look, selection: selMap.get(actor.actorId) ?? null }];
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

function advanceWorld(camp, frame, loadouts, species, replay, onDayCross = null) {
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
      c = typeof onDayCross === 'function'
        ? onDayCross(c, date)
        : promoteSurvivors(c, { nextDay: date.day }, { loadouts, species }).camp;
      if (!c) return { camp: null, changed: true };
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

function projectEvent(c, event, worldId = 'local', species = SPECIES, evolutionEnabled = false) {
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
    if (!evolutionEnabled) {
      for (const [i, a] of c.actors.entries()) {
        if (a.alive && [1, 2].includes(c.appearances[i].tier) &&
            (!p.survivorIds || p.survivorIds.includes(a.actorId))) c.records[i].survivalWins++;
      }
    } else {
      const epochToken = count(p.epoch) ? String(p.epoch) : (id(p.epoch) ? p.epoch.trim() : null);
      const dedupeKey = epochToken !== null
        ? `defended/${epochToken}/${c.spawn.campId}`
        : (id(p.dedupeKey) && p.dedupeKey.startsWith('defended/')
          ? p.dedupeKey.trim()
          : (event.eventId.startsWith('defended/') && event.eventId.endsWith('/' + c.spawn.campId)
            ? event.eventId
            : null));
      const factionOk = p.faction === undefined || c.spawn.faction === undefined || p.faction === c.spawn.faction;
      const verified = p.verified !== false && dedupeKey !== null && factionOk && Array.isArray(p.survivorIds);
      const participants = Array.isArray(p.participantIds) ? new Set(p.participantIds) : null;
      const evDay = count(p.day) ? p.day : (count(event.day) ? event.day : (c.lastDay ?? Math.floor(eventGameSec / SECONDS_PER_DAY)));
      for (const [i, a] of c.actors.entries()) {
        if (!a.alive) continue;
        if (p.survivorIds && !p.survivorIds.includes(a.actorId)) continue;
        if (participants && !participants.has(a.actorId)) continue;
        let duplicate = false;
        if (verified) {
          const ident = ensureIdentity(c, a.actorId);
          const row = {
            id: `ev:defend:${dedupeKey}:${a.actorId}`,
            kind: 'camp.defended',
            actorId: a.actorId,
            worldId,
            verified: true,
            day: evDay,
            dedupeKey,
            ...(id(p.commandId) ? { commandId: p.commandId.trim() } : {}),
            ...(id(p.killId) ? { killId: p.killId.trim() } : {}),
            ...(id(p.sourceId) ? { sourceId: p.sourceId.trim() } : {}),
          };
          if (!appendEvidenceRow(ident, row)) duplicate = true;
        }
        if ([1, 2].includes(c.appearances[i].tier) && !duplicate && p.verified !== false && factionOk) {
          c.records[i].survivalWins++;
        }
      }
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

function assignSeat(m, anchor, seats) {
  m.record.anchorId = anchor.id;
  const seat = seats.get(anchor.id) ?? 0;
  seats.set(anchor.id, seat + 1);
  if (anchor.slots > 1) {
    const a = Math.PI * 2 * seat / anchor.slots;
    const pos = point(anchor.pos);
    pos.x += 1.6 * Math.cos(a);
    pos.z += 1.6 * Math.sin(a);
    m.anchor = { ...anchor, pos };
  } else {
    m.anchor = anchor;
  }
}

function schedule(c, living, watch, frame, reachable) {
  const seats = new Map();
  const commandIds = new Set(c.spawn.anchors.filter(a => a.active !== false && a.kind === 'command').map(a => a.id));
  const assigned = new Set();
  for (const m of living) {
    if (m.selection && m.directive?.kind === 'dispatch' && m.directive.anchorId && commandIds.has(m.directive.anchorId)) {
      const cmd = c.spawn.anchors.find(a => a.id === m.directive.anchorId && a.active !== false);
      if (cmd && (seats.get(cmd.id) ?? 0) < cmd.slots) {
        m.record.anchorId = cmd.id;
        seats.set(cmd.id, (seats.get(cmd.id) ?? 0) + 1);
        assigned.add(m.actor.actorId);
        continue;
      }
    }
    m.record.anchorId = null;
  }
  const canSchedule = m => m.record.memory.state === 'ROUTINE' && !m.record.itemId &&
    !m.foodIntent && !m.hazard && !m.directive && !c.offer;
  // Give the watch first use of lookouts. Resolve all other ties by actor ID.
  const ordered = [...living].sort((a, b) => Number(watch.has(b.actor.actorId)) - Number(watch.has(a.actor.actorId)));
  for (const m of ordered) {
    if (!watch.has(m.actor.actorId) || !canSchedule(m) || assigned.has(m.actor.actorId)) continue;
    const anchors = anchorsFor(m, c.spawn.anchors, reachable).filter(a => (seats.get(a.id) ?? 0) < a.slots);
    m.schedule = scheduleAt(m.spec, frame, 'sentry', anchors);
    const anchor = anchors.find(a => a.id === m.schedule.anchorId);
    if (anchor) assignSeat(m, anchor, seats);
    assigned.add(m.actor.actorId);
  }
  // Arbitrate the camp-wide command seat for awake, off-watch commanders before general posts.
  const commanders = living
    .filter(m => !assigned.has(m.actor.actorId) && !watch.has(m.actor.actorId) &&
      canSchedule(m) && m.selection?.tags.includes('commander'))
    .sort((a, b) => b.look.tier - a.look.tier || byId(a.actor, b.actor));
  for (const m of commanders) {
    const anchors = anchorsFor(m, c.spawn.anchors, reachable).filter(a => (seats.get(a.id) ?? 0) < a.slots);
    const base = scheduleAt(m.spec, frame, m.actor.role, anchors);
    if (['sleep', 'shelter', 'dormant'].includes(base.activity)) continue;
    const cmd = anchors.find(a => a.kind === 'command');
    if (cmd && m.actor.availableActions.includes('idle')) {
      m.schedule = { activity: 'command', clip: 'idle', anchorId: cmd.id };
      assignSeat(m, cmd, seats);
      assigned.add(m.actor.actorId);
    }
  }
  for (const m of ordered) {
    if (assigned.has(m.actor.actorId) || !canSchedule(m)) continue;
    const { actor, spec } = m;
    const anchors = anchorsFor(m, c.spawn.anchors, reachable).filter(a => (seats.get(a.id) ?? 0) < a.slots);
    m.schedule = scheduleAt(spec, frame, actor.role, anchors);
    if (m.selection && m.selection.roleId && m.selection.roleId !== 'none' &&
        !['sleep', 'shelter', 'dormant'].includes(m.schedule.activity)) {
      const seatKind = ROLE_SEATS[m.selection.roleId];
      const post = seatKind && anchors.find(a => a.kind === seatKind);
      if (post && actor.availableActions.includes('idle')) {
        m.schedule = { activity: m.selection.roleId, clip: 'idle', anchorId: post.id };
        assignSeat(m, post, seats);
        continue;
      }
    }
    const anchor = anchors.find(a => a.id === m.schedule.anchorId);
    if (anchor) assignSeat(m, anchor, seats);
  }
}

function socialize(c, living, frame, roll, cuesEnabled = false) {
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
    if (c.chat?.ids[0] !== m.actor.actorId) continue;
    if (!cuesEnabled) m.schedule.clip = 'roar';
    else if (m.schedule.clip === 'roar') m.schedule.clip = 'idle';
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
  const commandIds = new Set(c.spawn.anchors.filter(a => a.active !== false && a.kind === 'command').map(a => a.id));
  const leaders = alerted
    .filter(m => {
      if (!m.spec.canSignal || m.spec.family?.social === 'solitary' ||
          m.actor.silenced || m.actor.brokenParts.includes('throat')) return false;
      if (m.selection) {
        return m.selection.tags.includes('commander') && !watch.has(m.actor.actorId) &&
          m.record.anchorId !== null && commandIds.has(m.record.anchorId);
      }
      return m.look.tier >= 3 || m.actor.int >= 10;
    })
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
  const routes = c.spawn.anchors
    .filter(a => a.active !== false && ['route', 'flank', 'cover', 'escape'].includes(a.kind))
    .sort((a, b) => compare(a.id, b.id));
  if (routes.length) {
    const pubRoute = routes.find(isPublicAnchor);
    if (pubRoute) evidence.push({ kind: 'side_route', anchorId: pubRoute.id, isPublic: true });
    else evidence.push({ kind: 'side_route', isPublic: false });
  }
  const nearby = living
    .filter(other => other.actor.actorId !== speaker.actorId &&
      distance(other.actor.pos, speaker.pos) <= 20 && !other.hazard)
    .sort((a, b) => byId(a.actor, b.actor));
  if (nearby.length) {
    const pubAlly = nearby.find(isPublicAlly);
    if (pubAlly) evidence.push({ kind: 'flanking_ally', targetId: pubAlly.actor.actorId, isPublic: true });
    else evidence.push({ kind: 'flanking_ally', isPublic: false });
  }
  if (speaker.equippedIds.length > 0) {
    evidence.push({ kind: 'weapon_drawn', isPublic: true });
  }
  if (c.horn || living.some(other => other.actor.actorId !== speaker.actorId &&
      other.spec.canSignal && !other.actor.silenced && !other.actor.brokenParts.includes('throat'))) {
    evidence.push({ kind: 'horn_ready', isPublic: Boolean(c.horn) });
  }
  return evidence;
}

function coordinate(task, frame, roll, cuesEnabled = false) {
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
      const { publicTell, ...rest } = offer;
      c.offer = { ...rest, ...(cuesEnabled && publicTell ? { publicTell } : {}), remainingMs: 8000 };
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

function resolveVerifiedPublicTell(c, living, offer) {
  const tell = offer?.publicTell;
  if (!isValidPublicTell(tell) || tell.isPublic !== true || !GLANCE_TELL_KINDS.has(tell.kind)) return null;
  const anchorId = tell.anchorId && c.spawn.anchors.some(a => a.id === tell.anchorId && isPublicAnchor(a))
    ? tell.anchorId : null;
  const targetId = tell.targetId && living.some(x => x.actor.actorId === tell.targetId && isPublicAlly(x))
    ? tell.targetId : null;
  if (!anchorId && !targetId) return null;
  return { kind: tell.kind, isPublic: true, anchorId, targetId };
}

function attachDecisionCue(decision, m, c, livingSet, activeAnchors, frame, verifiedTell, beats, cueCtx) {
  const { actor, record, spec } = m;
  const { actorId } = actor;
  const campId = c.spawn.campId;
  const visibleIds = new Set((m.visibleActors ?? []).map(v => v.actorId));
  const verifiedAnchor = aid => (id(aid) && activeAnchors.has(aid) ? aid : null);
  const visibleTarget = tid => (id(tid) && (visibleIds.has(tid) || livingSet.has(tid)) ? tid : null);
  if (decision.clip === 'death') return;

  let activity = decision.activity ?? null;
  let specCue = null;

  if (c.offer?.dialogue.actorId === actorId && decision.kind === 'talk') {
    const offerBeat = beats.offer;
    const endSimMs = frame.simMs + c.offer.remainingMs;
    if (verifiedTell) {
      activity = 'parley_tell';
      specCue = {
        sourceId: `parley:${campId}:${offerBeat}`,
        endSimMs,
        anchorId: verifiedTell.anchorId,
        targetId: verifiedTell.targetId,
        primitive: 'glance',
        isPublic: true,
        publicEvidence: true,
        tellKind: verifiedTell.kind,
      };
    } else {
      activity = 'parley';
      const cp = c.offer.privateState?.counterpartId;
      const cpVisible = id(cp) && (visibleIds.has(cp) || (record.memory.state === 'COMBAT' && record.memory.targetId === cp))
        ? cp : null;
      specCue = {
        sourceId: `parley:${campId}:${offerBeat}`,
        endSimMs,
        anchorId: verifiedAnchor(m.anchor?.id),
        targetId: cpVisible,
        primitive: 'parley',
      };
    }
  } else if (c.horn?.actorId === actorId && decision.kind === 'signal') {
    activity = 'horn';
    const seenThreat = id(record.memory.targetId) && visibleIds.has(record.memory.targetId) ? record.memory.targetId : null;
    specCue = {
      sourceId: `horn:${campId}:${beats.horn}`,
      endSimMs: frame.simMs + c.horn.remainingMs,
      anchorId: verifiedAnchor(m.anchor?.id),
      targetId: seenThreat,
      primitive: 'horn',
    };
  } else if (m.directive) {
    const dir = m.directive;
    if (dir.kind === 'dispatch') {
      activity = 'dispatch';
      specCue = {
        sourceId: `dispatch:${campId}:${actorId}:${dir.targetActorId ?? 'camp'}`,
        endSimMs: null,
        anchorId: verifiedAnchor(dir.anchorId),
        targetId: visibleTarget(dir.targetActorId),
        primitive: 'signal',
      };
    } else if (dir.kind === 'guard_retreat') {
      activity = 'guard_retreat';
      specCue = {
        sourceId: `directive:guard_retreat:${campId}:${actorId}`,
        endSimMs: null,
        anchorId: verifiedAnchor(dir.anchorId),
        targetId: visibleTarget(dir.sourceActorId),
        primitive: 'glance',
      };
    } else if (dir.kind === 'investigate_sound' || dir.kind === 'investigate_track') {
      activity = dir.kind;
      const entry = lookupMatrixEntry(spec, activity);
      const stamp = dir.kind === 'investigate_track' ? (record.memory.lastTrackMs ?? 0) : (record.memory.lastHeardMs ?? 0);
      specCue = {
        sourceId: `directive:${dir.kind}:${campId}:${actorId}:${stamp}`,
        endSimMs: null,
        anchorId: null,
        targetId: null,
        primitive: entry?.primitive ?? (dir.kind === 'investigate_track' ? 'sniff' : 'glance'),
      };
    } else if (dir.kind === 'hold_watch') {
      activity = 'guard';
      const entry = lookupMatrixEntry(spec, 'guard');
      specCue = {
        sourceId: `directive:hold_watch:${campId}:${actorId}:${dir.anchorId ?? 'post'}`,
        endSimMs: null,
        anchorId: verifiedAnchor(dir.anchorId),
        targetId: null,
        primitive: entry?.primitive ?? 'scan',
      };
    } else if (dir.kind === 'regroup') {
      activity = 'regroup';
    }
  } else if (m.foodIntent && id(decision.activity) && hasOwn(FOOD_CUE_PRIMITIVES, decision.activity)) {
    activity = decision.activity;
    const item = m.foodIntent.item;
    const peer = activity === 'offer_share'
      ? (visibleTarget(item.partnerId) ?? visibleTarget(item.ownerId) ?? (m.visibleActors?.find(v => v.kind === 'ally')?.actorId ?? null))
      : (visibleTarget(m.foodIntent.holderId) ?? visibleTarget(item.ownerId));
    const entry = lookupMatrixEntry(spec, activity);
    specCue = {
      sourceId: `food:${activity}:${campId}:${actorId}:${item.id}`,
      endSimMs: null,
      anchorId: verifiedAnchor(item.id),
      targetId: peer,
      primitive: entry?.primitive ?? FOOD_CUE_PRIMITIVES[activity],
    };
  } else if (c.chat && c.chat.ids.includes(actorId) && m.schedule?.activity === 'chat') {
    const isSpeaker = c.chat.ids[0] === actorId;
    const socialRole = isSpeaker ? 'speaker' : 'listener';
    const peerId = isSpeaker
      ? (c.chat.ids.find(key => key !== actorId && livingSet.has(key)) ?? null)
      : (livingSet.has(c.chat.ids[0]) ? c.chat.ids[0] : null);
    activity = 'chat';
    if (decision.clip === 'roar') decision.clip = actor.availableActions.includes('idle') ? 'idle' : null;
    if (peerId) {
      const entry = lookupMatrixEntry(spec, 'chat', socialRole);
      specCue = {
        sourceId: `chat:${campId}:${beats.chat}`,
        endSimMs: frame.simMs + c.chat.remainingMs,
        anchorId: verifiedAnchor(c.chat.fire),
        targetId: peerId,
        primitive: entry?.primitive ?? (isSpeaker ? 'speak' : 'nod'),
        socialRole,
      };
    }
  } else if (c.offer && actorId !== c.offer.dialogue.actorId && decision.kind === 'idle') {
    activity = 'hold';
    specCue = {
      sourceId: `hold:${campId}:${actorId}:${beats.offer}`,
      endSimMs: frame.simMs + c.offer.remainingMs,
      anchorId: null,
      targetId: visibleTarget(c.offer.dialogue.actorId),
      primitive: 'look',
    };
  } else if (m.item && decision.kind === 'interact') {
    activity = m.item.kind === 'food' ? 'feed' : 'scavenge';
    const entry = lookupMatrixEntry(spec, activity);
    const aid = verifiedAnchor(m.item.id);
    const prim = (entry?.anchor?.contact && !aid)
      ? (entry.fallback?.primitive ?? null)
      : (entry?.primitive ?? (activity === 'feed' ? 'chew' : 'check'));
    if (prim) {
      specCue = {
        sourceId: `item:${activity}:${campId}:${actorId}:${m.item.id}`,
        endSimMs: null,
        anchorId: aid,
        targetId: null,
        primitive: prim,
      };
    }
  } else if (m.schedule?.activity) {
    if (m.schedule.activity === 'chat') {
      activity = 'idle';
    } else {
      activity = m.schedule.activity;
      const entry = lookupMatrixEntry(spec, activity);
      const aid = verifiedAnchor(m.anchor?.id);
      if (entry) {
        const prim = (entry.anchor?.contact && !aid) ? (entry.fallback?.primitive ?? null) : entry.primitive;
        if (prim) {
          specCue = {
            sourceId: `routine:${activity}:${campId}:${actorId}:${aid ?? 'none'}`,
            endSimMs: null,
            anchorId: aid,
            targetId: null,
            primitive: prim,
          };
        }
      } else if (activity === 'command' && aid) {
        specCue = {
          sourceId: `command:${campId}:${actorId}:${aid}`,
          endSimMs: null,
          anchorId: aid,
          targetId: null,
          primitive: 'signal',
        };
      }
    }
  }

  if (activity) decision.activity = activity;
  if (!specCue) return;
  const resolvedSpClip = activity && spec?.speciesClipMap && hasOwn(spec.speciesClipMap, activity)
    ? resolveSpeciesClip(spec, activity)
    : null;
  if (resolvedSpClip && resolvedSpClip !== 'idle' && resolvedSpClip !== decision.clip) {
    specCue.speciesClip = resolvedSpClip;
  }
  const dedupeKey = JSON.stringify([actorId, specCue.sourceId]);
  if (cueCtx.seenTick.has(dedupeKey)) return;
  cueCtx.seenTick.add(dedupeKey);
  const startKey = JSON.stringify([campId, actorId, specCue.sourceId]);
  if (!cueCtx.starts.has(startKey)) cueCtx.starts.set(startKey, frame.simMs);
  const startSimMs = cueCtx.starts.get(startKey);
  cueCtx.activeKeys.add(startKey);
  const phase = computeCuePhase(frame.simMs, startSimMs, specCue.endSimMs);
  decision.cue = Object.freeze({
    sourceId: specCue.sourceId,
    startSimMs,
    endSimMs: specCue.endSimMs,
    anchorId: specCue.anchorId,
    targetId: specCue.targetId,
    phase,
    ...(specCue.primitive ? { primitive: specCue.primitive } : {}),
    ...(specCue.socialRole ? { socialRole: specCue.socialRole } : {}),
    ...(specCue.isPublic === true ? { isPublic: true, publicEvidence: true } : {}),
    ...(specCue.tellKind ? { tellKind: specCue.tellKind } : {}),
  });
}

function decide(task, frame, ready, reachable, output, worldId, roll, forage, queried, frameGameSec, effectivePort, chooseIntentPort, cueCtx = null) {
  const { c, living, casualties, hz } = task;
  const home = c.spawn.center;
  const dFrame = toDecisionFrame(frame);
  const selMap = Array.isArray(c.selections) && c.selections.length ? indexSelections(c) : null;
  const roles = assignRoles(living.map(m => m.actor), c.spawn.anchors, selMap);
  const emitCues = Boolean(cueCtx);
  const livingSet = emitCues ? new Set(living.map(m => m.actor.actorId)) : null;
  const activeAnchors = emitCues ? new Map(c.spawn.anchors.filter(a => a.active !== false).map(a => [a.id, a])) : null;
  const verifiedTell = emitCues && c.offer ? resolveVerifiedPublicTell(c, living, c.offer) : null;
  const beats = emitCues ? cueCtx.beatsForCamp(c.spawn.campId) : null;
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
        ...(m.selection ? { selection: m.selection } : {}),
        ...(emitCues ? { emitCues: true, ...(dialogue && verifiedTell ? { publicTell: verifiedTell } : {}) } : {}),
        ...(typeof chooseIntentPort === 'function' ? { chooseIntent: chooseIntentPort } : {}),
        ...policyCtx,
      });
    }
    if (emitCues) attachDecisionCue(decision, m, c, livingSet, activeAnchors, frame, dialogue ? verifiedTell : null, beats, cueCtx);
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
  #rolePolicy;
  #rolesEnabled;
  #capabilitiesFor;
  #verifyLoadout;
  #groupPermit;
  #evolutionRules;
  #onDayBoundary;
  #evolutionEnabled;
  #cuesEnabled;
  #forageBatch = { candidates: [], cleared: [] };
  #forageSuppressed = new Map();
  #epoch = 0;
  #mountGenerations = new Map();
  #activeLocks = new Map();
  #cueStarts = new Map();
  #beatSeq = 0;
  #chatBeats = new Map();
  #offerBeats = new Map();
  #hornBeats = new Map();

  constructor({
    roll, duties, species = SPECIES, observe = () => [], reachable = () => true, ready = () => false,
    loadouts = () => [], worldId = 'local', effective = null, sightProbe = null,
    chooseIntent: chooseIntentPort = null,
    rolePolicy = null, capabilitiesFor = null, verifyLoadout = null, groupPermit = undefined,
    evolutionRules = null, onDayBoundary = null, cues = false, motion = false, growth = null,
  }) {
    if (rolePolicy !== null && (typeof rolePolicy !== 'object' || typeof rolePolicy.resolve !== 'function')) {
      throw TypeError('Invalid rolePolicy');
    }
    if (evolutionRules !== null && (typeof evolutionRules !== 'object' || typeof evolutionRules.evaluate !== 'function')) {
      throw TypeError('Invalid evolutionRules');
    }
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
    this.#rolePolicy = rolePolicy;
    this.#rolesEnabled = Boolean(rolePolicy && growth?.roles !== false);
    this.#capabilitiesFor = typeof capabilitiesFor === 'function' ? capabilitiesFor : null;
    this.#verifyLoadout = typeof verifyLoadout === 'function' ? verifyLoadout : null;
    this.#groupPermit = typeof groupPermit === 'boolean' ? groupPermit : undefined;
    this.#evolutionRules = evolutionRules;
    this.#onDayBoundary = typeof onDayBoundary === 'function' ? onDayBoundary : null;
    this.#evolutionEnabled = Boolean(
      (evolutionRules || this.#onDayBoundary || growth?.evolution === true) && growth?.evolution !== false,
    );
    this.#cuesEnabled = Boolean(cues === true || motion === true || growth?.motion === true);
  }

  #clearRuntime() {
    this.#activeLocks.clear();
    this.#cueStarts.clear();
    this.#chatBeats.clear();
    this.#offerBeats.clear();
    this.#hornBeats.clear();
  }

  #clearCampRuntime(campId) {
    const campPrefix = '[' + JSON.stringify(campId) + ',';
    for (const key of [...this.#activeLocks.keys()]) {
      if (key.startsWith(campPrefix)) this.#activeLocks.delete(key);
    }
    for (const key of [...this.#cueStarts.keys()]) {
      if (key.startsWith(campPrefix)) this.#cueStarts.delete(key);
    }
    this.#chatBeats.delete(campId);
    this.#offerBeats.delete(campId);
    this.#hornBeats.delete(campId);
  }

  #clearActorCues(campId, actorId) {
    const prefix = '[' + JSON.stringify(campId) + ',' + JSON.stringify(actorId) + ',';
    for (const key of [...this.#cueStarts.keys()]) {
      if (key.startsWith(prefix)) this.#cueStarts.delete(key);
    }
  }

  #purgeBeatSource(campId, prefix) {
    const campPrefix = '[' + JSON.stringify(campId) + ',';
    const needle = JSON.stringify(prefix);
    for (const key of [...this.#cueStarts.keys()]) {
      if (key.startsWith(campPrefix) && key.endsWith(',' + needle + ']')) this.#cueStarts.delete(key);
    }
  }

  #syncBeat(map, kind, campId, sig, endSimMs) {
    const prev = map.get(campId);
    if (sig === null || endSimMs === null) {
      if (prev) {
        map.delete(campId);
        this.#purgeBeatSource(campId, `${kind}:${campId}:${prev.seq}`);
      }
      return null;
    }
    if (prev && prev.sig === sig && Math.abs(prev.endSimMs - endSimMs) <= 1) {
      return prev.seq;
    }
    if (prev) this.#purgeBeatSource(campId, `${kind}:${campId}:${prev.seq}`);
    this.#beatSeq += 1;
    map.set(campId, { seq: this.#beatSeq, sig, endSimMs });
    return this.#beatSeq;
  }

  #syncCampBeats(c, simMs) {
    const campId = c.spawn.campId;
    const chat = this.#syncBeat(
      this.#chatBeats, 'chat', campId,
      c.chat ? JSON.stringify([c.chat.fire, c.chat.ids[0]]) : null,
      c.chat ? simMs + c.chat.remainingMs : null,
    );
    const offer = this.#syncBeat(
      this.#offerBeats, 'parley', campId,
      c.offer ? c.offer.dialogue.actorId : null,
      c.offer ? simMs + c.offer.remainingMs : null,
    );
    const horn = this.#syncBeat(
      this.#hornBeats, 'horn', campId,
      c.horn ? c.horn.actorId : null,
      c.horn ? simMs + c.horn.remainingMs : null,
    );
    return { chat, offer, horn };
  }

  #hasActiveLock(campId, actorId) {
    return this.#activeLocks.has(JSON.stringify([campId, actorId]));
  }

  #readMemberInternal(c, i) {
    const a = c.actors[i], r = c.records[i], look = c.appearances[i];
    const spec = this.#species[look.speciesId] ?? null;
    const ident = findIdentity(c, a.actorId);
    const sel = indexSelections(c).get(a.actorId) ?? null;
    const usedIds = Array.isArray(ident?.usedEvidenceIds) ? [...ident.usedEvidenceIds].sort(compare) : [];
    const usedSet = new Set(usedIds);
    const availableEvidence = Array.isArray(ident?.evidence)
      ? ident.evidence.filter(e => e.consumed !== true && !usedSet.has(e.id)).map(e => structuredClone(e))
      : [];
    const domainId = Number.isSafeInteger(a.domainId)
      ? a.domainId : (Number.isSafeInteger(c.spawn.domainId) ? c.spawn.domainId : null);
    const floorId = Number.isSafeInteger(a.floorId)
      ? a.floorId : (Number.isSafeInteger(c.spawn.floorId) ? c.spawn.floorId : null);
    return deepFreeze({
      worldId: this.#worldId,
      campId: c.spawn.campId,
      regionId: c.spawn.regionId,
      actorId: a.actorId,
      revision: ident?.revision ?? 0,
      alive: a.alive,
      hpRatio: a.hpRatio,
      inCombat: r.memory.state === 'COMBAT',
      pendingChange: this.#hasActiveLock(c.spawn.campId, a.actorId),
      speciesId: look.speciesId,
      familyId: spec?.family?.id ?? null,
      form: ident?.form ?? null,
      regional: ident?.regional ?? null,
      specialty: ident?.specialty ?? null,
      biomeId: look.biomeId,
      lookBiomeId: ident?.lookBiomeId ?? null,
      tier: look.tier,
      role: a.role,
      roleId: sel?.roleId ?? null,
      tags: sel ? [...sel.tags].sort(compare) : [],
      parts: [...a.parts],
      brokenParts: [...a.brokenParts],
      equippedIds: [...a.equippedIds],
      pos: point(a.pos),
      domainId,
      floorId,
      survivalWins: r.survivalWins,
      usedEvidenceIds: usedIds,
      evidence: availableEvidence,
      lastPermanentChangeDay: ident?.lastPermanentChangeDay ?? null,
      residency: ident?.residency ? structuredClone(ident.residency) : null,
      naming: ident?.naming ? structuredClone(ident.naming) : null,
      appearanceHash: look.appearanceHash,
      morphHash: look.morphHash,
    });
  }

  readMember(query) {
    if (!isPlainRecord(query)) return null;
    const campField = readOwnData(query, 'campId');
    const actorField = readOwnData(query, 'actorId');
    if (!campField.ok || !actorField.ok || !id(campField.value) || !id(actorField.value)) return null;
    const c = this.#data.camps.find(row => row.spawn.campId === campField.value);
    if (!c) return null;
    const i = c.actors.findIndex(a => a.actorId === actorField.value);
    return i >= 0 ? this.#readMemberInternal(c, i) : null;
  }

  #validateMemberChange(c, i, opts) {
    const a = c.actors[i], r = c.records[i], look = c.appearances[i];
    const ident = findIdentity(c, a.actorId);
    const campId = c.spawn.campId;
    if ((ident?.revision ?? 0) !== opts.expectedRevision) return { ok: false, reason: 'revision_mismatch' };
    if (!a.alive || a.hpRatio <= 0) return { ok: false, reason: 'actor_dead' };
    const domainId = Number.isSafeInteger(a.domainId)
      ? a.domainId : (Number.isSafeInteger(c.spawn.domainId) ? c.spawn.domainId : null);
    const floorId = Number.isSafeInteger(a.floorId)
      ? a.floorId : (Number.isSafeInteger(c.spawn.floorId) ? c.spawn.floorId : null);
    if (opts.expectedDomainId !== undefined && domainId !== opts.expectedDomainId) {
      return { ok: false, reason: 'domain_mismatch' };
    }
    if (opts.expectedFloorId !== undefined && floorId !== opts.expectedFloorId) {
      return { ok: false, reason: 'floor_mismatch' };
    }
    const { next, changeDay } = opts;
    if (next.requireNonCombat === true && r.memory.state === 'COMBAT') return { ok: false, reason: 'actor_in_combat' };
    if (hasOwn(next, 'actorId') && next.actorId !== a.actorId) return { ok: false, reason: 'cannot_change_actor_id' };
    if (hasOwn(next, 'alive') && next.alive !== a.alive) return { ok: false, reason: 'cannot_change_alive' };
    if (hasOwn(next, 'hpRatio') && next.hpRatio !== a.hpRatio) return { ok: false, reason: 'cannot_reset_hp' };
    if (hasOwn(next, 'biomeId') && next.biomeId !== look.biomeId) return { ok: false, reason: 'cannot_forge_biome' };

    const targetSpeciesId = hasOwn(next, 'speciesId') ? next.speciesId : look.speciesId;
    if (!id(targetSpeciesId) || !hasOwn(this.#species, targetSpeciesId)) {
      return { ok: false, reason: 'unknown_species' };
    }
    const targetSpec = this.#species[targetSpeciesId];
    const speciesChanged = targetSpeciesId !== look.speciesId;

    const targetTier = hasOwn(next, 'tier') ? next.tier : look.tier;
    if (!count(targetTier) || targetTier > 4) return { ok: false, reason: 'invalid_tier' };
    if (!campEligible(targetSpec, targetTier)) return { ok: false, reason: 'ineligible_tier' };
    if (targetTier !== look.tier) {
      const caps = tierLimits(c.spawn);
      const livingAtTier = c.actors.filter((row, idx) => row.alive && c.appearances[idx].tier === targetTier).length;
      if (livingAtTier >= caps[targetTier]) return { ok: false, reason: 'tier_slot_occupied' };
    }
    if (targetTier === 4) {
      const claim = this.#data.lords.find(l => l.family === targetSpeciesId);
      if (claim && claim.owner !== a.actorId) return { ok: false, reason: 'lord_already_claimed' };
    }

    if (speciesChanged && next.footprintOk === false) return { ok: false, reason: 'unsafe_footprint' };
    let targetLookTuple = null;
    if (hasOwn(next, 'targetLook') && next.targetLook !== null) {
      if (!hasOnlyKeys(next.targetLook, new Set(TUPLE_FIELDS))) return { ok: false, reason: 'invalid_target_tuple' };
      if (!id(next.targetLook.familyId) || !id(next.targetLook.rank) || !id(next.targetLook.form)) {
        return { ok: false, reason: 'invalid_target_tuple' };
      }
      if (next.targetLook.specialty !== null && !id(next.targetLook.specialty)) {
        return { ok: false, reason: 'invalid_target_tuple' };
      }
      if (next.targetLook.regional !== null && !id(next.targetLook.regional)) {
        return { ok: false, reason: 'invalid_target_tuple' };
      }
      if (targetSpec.family?.id && next.targetLook.familyId !== targetSpec.family.id) {
        return { ok: false, reason: 'invalid_target_tuple' };
      }
      targetLookTuple = next.targetLook;
    }

    const nextForm = hasOwn(next, 'form')
      ? next.form
      : (targetLookTuple ? targetLookTuple.form : (speciesChanged ? null : (ident?.form ?? null)));
    if (nextForm !== null && !id(nextForm)) return { ok: false, reason: 'invalid_form' };
    if (targetLookTuple && nextForm !== null && targetLookTuple.form !== nextForm) {
      return { ok: false, reason: 'invalid_target_tuple' };
    }
    if (nextForm !== null && Array.isArray(targetSpec.family?.forms) && !targetSpec.family.forms.includes(nextForm)) {
      return { ok: false, reason: 'invalid_form' };
    }
    const tierSlotForms = targetSpec.family?.lookTable?.tiers?.[targetTier]?.forms;
    if (nextForm !== null && Array.isArray(tierSlotForms) && !tierSlotForms.includes(nextForm)) {
      return { ok: false, reason: 'invalid_form' };
    }

    const nextRegional = hasOwn(next, 'regional')
      ? next.regional : (targetLookTuple ? targetLookTuple.regional : (speciesChanged ? null : (ident?.regional ?? null)));
    if (nextRegional !== null && !id(nextRegional)) return { ok: false, reason: 'invalid_regional' };
    const nextSpecialty = hasOwn(next, 'specialty')
      ? next.specialty : (targetLookTuple ? targetLookTuple.specialty : (speciesChanged ? null : (ident?.specialty ?? null)));
    if (nextSpecialty !== null && !id(nextSpecialty)) return { ok: false, reason: 'invalid_specialty' };

    const isPermanent = speciesChanged || targetTier !== look.tier ||
      nextForm !== (ident?.form ?? null) || next.permanent === true;
    if (isPermanent && changeDay !== null && ident?.lastPermanentChangeDay === changeDay) {
      return { ok: false, reason: 'daily_change_limit' };
    }

    const naturalBiome = !Array.isArray(targetSpec.biomes) || targetSpec.biomes.includes(look.biomeId);
    let nextResidency = speciesChanged ? null : (ident?.residency ?? null);
    let nextLookBiomeId = hasOwn(next, 'lookBiomeId')
      ? next.lookBiomeId : (speciesChanged ? null : (ident?.lookBiomeId ?? null));
    if (!naturalBiome) {
      const candidateRes = hasOwn(next, 'residency') ? next.residency : (speciesChanged ? null : ident?.residency);
      const effectiveLookBiome = nextLookBiomeId ?? (isPlainRecord(candidateRes) ? candidateRes.lookBiomeId : null);
      if (!candidateRes || !isValidResidency(candidateRes, {
        actorId: a.actorId,
        campId,
        fromSpeciesId: speciesChanged ? look.speciesId : undefined,
        toSpeciesId: targetSpeciesId,
        targetSpec,
        requireLookBiome: false,
      })) return { ok: false, reason: 'invalid_residency' };
      if (!id(effectiveLookBiome) || !targetSpec.biomes.includes(effectiveLookBiome)) {
        return { ok: false, reason: 'invalid_residency' };
      }
      nextLookBiomeId = effectiveLookBiome;
      nextResidency = { ...candidateRes, lookBiomeId: effectiveLookBiome };
    } else if (nextLookBiomeId !== null) {
      if (!id(nextLookBiomeId) || (Array.isArray(targetSpec.biomes) && !targetSpec.biomes.includes(nextLookBiomeId))) {
        return { ok: false, reason: 'invalid_look_biome' };
      }
      if (hasOwn(next, 'residency') && next.residency !== null) {
        if (!isValidResidency(next.residency, {
          actorId: a.actorId, campId, fromSpeciesId: speciesChanged ? look.speciesId : undefined,
          toSpeciesId: targetSpeciesId, targetSpec, requireLookBiome: false,
        })) return { ok: false, reason: 'invalid_residency' };
        nextResidency = { ...next.residency, lookBiomeId: nextLookBiomeId };
      }
    } else if (hasOwn(next, 'residency') && next.residency !== null) {
      return { ok: false, reason: 'invalid_residency' };
    }

    // Broken part migration: never silently heal an injury on species change.
    let nextBrokenParts = [...a.brokenParts];
    if (speciesChanged || hasOwn(next, 'partMap')) {
      const partMap = hasOwn(next, 'partMap') ? next.partMap : null;
      if (partMap !== null && !isPlainRecord(partMap)) return { ok: false, reason: 'incomplete_part_migration' };
      const mapped = new Set();
      for (const broken of a.brokenParts) {
        let dest = null;
        if (partMap && hasOwn(partMap, broken)) dest = partMap[broken];
        else if (targetSpec.parts.includes(broken)) dest = broken;
        if (!id(dest) || !targetSpec.parts.includes(dest)) {
          return { ok: false, reason: 'incomplete_part_migration' };
        }
        mapped.add(dest);
      }
      nextBrokenParts = [...mapped].sort(compare);
    }

    // Equipment migration: never duplicate equipment or drop unmapped gear silently.
    let nextEquippedIds = [...a.equippedIds];
    const hasEqList = hasOwn(next, 'equippedIds');
    const hasEqMap = hasOwn(next, 'equipmentMap');
    if (hasEqList) {
      if (!Array.isArray(next.equippedIds) || !next.equippedIds.every(id)) {
        return { ok: false, reason: 'invalid_equipment' };
      }
      if (new Set(next.equippedIds).size !== next.equippedIds.length) {
        return { ok: false, reason: 'duplicate_equipment' };
      }
      nextEquippedIds = [...next.equippedIds].sort(compare);
    }
    if (hasEqMap) {
      if (!isPlainRecord(next.equipmentMap)) return { ok: false, reason: 'incomplete_equipment_migration' };
      const mappedOut = new Set();
      for (const item of a.equippedIds) {
        if (!hasOwn(next.equipmentMap, item)) return { ok: false, reason: 'incomplete_equipment_migration' };
        const dest = next.equipmentMap[item];
        if (dest === null) continue;
        if (!id(dest)) return { ok: false, reason: 'incomplete_equipment_migration' };
        if (mappedOut.has(dest)) return { ok: false, reason: 'duplicate_equipment' };
        mappedOut.add(dest);
      }
      if (!hasEqList) {
        nextEquippedIds = [...mappedOut].sort(compare);
      } else {
        for (const dest of mappedOut) {
          if (!nextEquippedIds.includes(dest)) return { ok: false, reason: 'incomplete_equipment_migration' };
        }
      }
    } else if (!hasEqList && speciesChanged && a.equippedIds.length > 0 && !targetSpec.parts.includes('arm_r')) {
      return { ok: false, reason: 'incomplete_equipment_migration' };
    }

    // Orthogonal role / tags / legacy role.
    const prevSel = indexSelections(c).get(a.actorId) ?? null;
    const hasRoleId = hasOwn(next, 'roleId');
    const hasTags = hasOwn(next, 'tags');
    let nextRoleId = hasRoleId ? next.roleId : (prevSel?.roleId ?? undefined);
    let nextTags = hasTags ? next.tags : (prevSel ? [...prevSel.tags] : undefined);
    if (hasRoleId && nextRoleId !== null) {
      if (!id(nextRoleId)) return { ok: false, reason: 'unknown_role' };
      if (this.#rolePolicy && !hasOwn(this.#rolePolicy.roles, nextRoleId)) return { ok: false, reason: 'unknown_role' };
    }
    if (hasTags) {
      if (!Array.isArray(nextTags) || !ids(nextTags)) return { ok: false, reason: 'unknown_tag' };
      if (this.#rolePolicy && nextTags.some(t => !hasOwn(this.#rolePolicy.tags, t))) {
        return { ok: false, reason: 'unknown_tag' };
      }
      nextTags = [...nextTags].sort(compare);
    }
    let nextLegacyRole = a.role;
    if (hasOwn(next, 'role')) {
      if (!VALID_LEGACY_ROLES.has(next.role)) return { ok: false, reason: 'invalid_role' };
      nextLegacyRole = next.role;
    } else if (hasRoleId && nextRoleId !== null && typeof this.#rolePolicy?.legacyRoleFor === 'function') {
      nextLegacyRole = this.#rolePolicy.legacyRoleFor(nextRoleId) ?? a.role;
    }

    // Evidence consumption.
    let consumeIds = [];
    const hasConsume = hasOwn(next, 'consumeEvidenceIds');
    const hasUsed = hasOwn(next, 'usedEvidenceIds');
    if (hasConsume && hasUsed && JSON.stringify(next.consumeEvidenceIds) !== JSON.stringify(next.usedEvidenceIds)) {
      return { ok: false, reason: 'conflicting_evidence_ids' };
    }
    const rawConsume = hasConsume ? next.consumeEvidenceIds : (hasUsed ? next.usedEvidenceIds : null);
    if (rawConsume !== null) {
      if (!Array.isArray(rawConsume) || !rawConsume.every(id)) return { ok: false, reason: 'invalid_evidence_ids' };
      if (new Set(rawConsume).size !== rawConsume.length) return { ok: false, reason: 'duplicate_evidence_id' };
      consumeIds = [...rawConsume].sort(compare);
      const alreadyUsed = new Set(ident?.usedEvidenceIds ?? []);
      const evMap = new Map((ident?.evidence ?? []).map(e => [e.id, e]));
      for (const eid of consumeIds) {
        const row = evMap.get(eid);
        if (alreadyUsed.has(eid) || row?.consumed === true) {
          return { ok: false, reason: 'evidence_already_used' };
        }
        if (next.requireCampEvidence === true && !row) {
          return { ok: false, reason: 'missing_evidence' };
        }
      }
    }

    const consumeWins = hasOwn(next, 'consumeSurvivalWins') ? next.consumeSurvivalWins : 0;
    if (!count(consumeWins) || consumeWins > r.survivalWins) {
      return { ok: false, reason: 'insufficient_survival_wins' };
    }

    let nextNaming = ident?.naming ?? null;
    if (hasOwn(next, 'naming')) {
      if (next.naming === null) {
        nextNaming = null;
      } else {
        if (!hasOnlyKeys(next.naming, NAMING_KEYS) || !id(next.naming.titleId) ||
            !id(next.naming.issuerId) || !id(next.naming.source) ||
            (next.naming.edgeId !== undefined && !id(next.naming.edgeId)) ||
            (next.naming.day !== undefined && !count(next.naming.day))) {
          return { ok: false, reason: 'invalid_naming' };
        }
        nextNaming = structuredClone(next.naming);
      }
    }

    const formOrBiomeChanged = speciesChanged || nextForm !== (ident?.form ?? null) ||
      nextLookBiomeId !== (ident?.lookBiomeId ?? null);
    let nextMorphHash = look.morphHash;
    if (hasOwn(next, 'morphHash')) {
      if (!id(next.morphHash)) return { ok: false, reason: 'invalid_morph_hash' };
      nextMorphHash = next.morphHash;
    } else if (formOrBiomeChanged) {
      nextMorphHash = hash8(look.morphHash, targetSpeciesId, nextForm ?? '', nextLookBiomeId ?? '');
    }

    return {
      ok: true,
      targetSpeciesId, targetSpec, speciesChanged, targetTier,
      nextForm, nextRegional, nextSpecialty, nextLookBiomeId, nextResidency,
      nextBrokenParts, nextEquippedIds, nextLegacyRole, nextMorphHash,
      hasSelectionUpdate: hasRoleId || hasTags || prevSel !== null,
      nextRoleId: nextRoleId ?? null,
      nextTags: nextTags ?? [],
      consumeIds, consumeWins, nextNaming, isPermanent, changeDay, domainId, floorId,
    };
  }

  prepareMemberChange(request) {
    const reject = reason => Object.freeze({ ok: false, reason });
    if (!isPlainRecord(request)) return reject('invalid_request');
    const fCamp = readOwnData(request, 'campId');
    const fActor = readOwnData(request, 'actorId');
    const fRev = readOwnData(request, 'expectedRevision');
    const fNext = readOwnData(request, 'next');
    const fWorld = readOwnData(request, 'expectedWorldId');
    const fDay = readOwnData(request, 'day');
    const fDom = readOwnData(request, 'expectedDomainId');
    const fFloor = readOwnData(request, 'expectedFloorId');
    if (!fCamp.ok || !fActor.ok || !fRev.ok || !fNext.ok || !fWorld.ok || !fDay.ok || !fDom.ok || !fFloor.ok) {
      return reject('invalid_request');
    }
    if (!id(fCamp.value) || !id(fActor.value) || !count(fRev.value)) return reject('invalid_request');
    if (fWorld.present && fWorld.value !== undefined && fWorld.value !== this.#worldId) return reject('world_mismatch');
    if (!isPlainRecord(fNext.value) || !isSafeJsonValue(fNext.value)) return reject('invalid_next');
    if (Object.keys(fNext.value).length === 0) return reject('empty_change');
    const campId = fCamp.value;
    const actorId = fActor.value;
    const expectedRevision = fRev.value;
    const next = structuredClone(fNext.value);
    const changeDay = fDay.present && fDay.value !== undefined
      ? fDay.value : (hasOwn(next, 'day') && next.day !== undefined ? next.day : null);
    if (changeDay !== null && !count(changeDay)) return reject('invalid_day');
    const expectedDomainId = fDom.present ? fDom.value : undefined;
    const expectedFloorId = fFloor.present ? fFloor.value : undefined;

    const c = this.#data.camps.find(row => row.spawn.campId === campId);
    if (!c) return reject('unknown_camp');
    const i = c.actors.findIndex(a => a.actorId === actorId);
    if (i < 0) return reject('unknown_actor');
    const lockKey = JSON.stringify([campId, actorId]);
    if (this.#activeLocks.has(lockKey)) return reject('member_locked');

    const opts = { expectedRevision, next, changeDay, expectedDomainId, expectedFloorId };
    const plan = this.#validateMemberChange(c, i, opts);
    if (!plan.ok) return reject(plan.reason);

    const preparedDomainId = plan.domainId;
    const preparedFloorId = plan.floorId;
    const simEpoch = this.#epoch;
    const mountGen = this.#mountGenerations.get(campId) ?? 0;
    const state = { status: 'prepared', invalidReason: null, backup: null };
    this.#activeLocks.set(lockKey, state);

    const commit = () => {
      if (state.status === 'committed') return reject('ticket_consumed');
      if (state.status === 'rolled_back') return reject('ticket_rolled_back');
      if (state.status === 'invalidated') return reject(state.invalidReason ?? 'ticket_invalidated');
      const fail = reason => {
        state.status = 'invalidated';
        state.invalidReason = reason;
        if (this.#activeLocks.get(lockKey) === state) this.#activeLocks.delete(lockKey);
        return reject(reason);
      };
      if (this.#epoch !== simEpoch) return fail('session_reset');
      const curCamp = this.#data.camps.find(row => row.spawn.campId === campId);
      if (!curCamp || (this.#mountGenerations.get(campId) ?? 0) !== mountGen) return fail('camp_unmounted');
      if (this.#activeLocks.get(lockKey) !== state) return fail('lock_lost');
      const curIdx = curCamp.actors.findIndex(a => a.actorId === actorId);
      if (curIdx < 0) return fail('unknown_actor');
      const curPlan = this.#validateMemberChange(curCamp, curIdx, {
        expectedRevision, next, changeDay,
        expectedDomainId: preparedDomainId,
        expectedFloorId: preparedFloorId,
      });
      if (!curPlan.ok) return fail(curPlan.reason);

      const committedRevision = expectedRevision + 1;
      state.backup = {
        actor: structuredClone(curCamp.actors[curIdx]),
        appearance: structuredClone(curCamp.appearances[curIdx]),
        record: structuredClone(curCamp.records[curIdx]),
        hadSelections: hasOwn(curCamp, 'selections'),
        selections: curCamp.selections ? structuredClone(curCamp.selections) : undefined,
        hadIdentities: hasOwn(curCamp, 'identities'),
        identities: curCamp.identities ? structuredClone(curCamp.identities) : undefined,
        lords: structuredClone(this.#data.lords),
        committedRevision,
      };

      const actor = curCamp.actors[curIdx];
      const rec = curCamp.records[curIdx];
      const look = curCamp.appearances[curIdx];
      if (curPlan.speciesChanged) {
        actor.parts = [...curPlan.targetSpec.parts].sort(compare);
        actor.availableActions = [...(curPlan.targetSpec.availableActions ?? ['idle', 'walk', 'attack'])].sort(compare);
      }
      actor.brokenParts = curPlan.nextBrokenParts;
      actor.equippedIds = curPlan.nextEquippedIds;
      actor.role = curPlan.nextLegacyRole;
      if (curPlan.consumeWins > 0) rec.survivalWins -= curPlan.consumeWins;
      curCamp.appearances[curIdx] = appearance(
        actorId, curPlan.targetSpeciesId, look.biomeId, curPlan.targetTier,
        curPlan.nextMorphHash, curPlan.nextEquippedIds,
      );
      if (curPlan.hasSelectionUpdate) {
        if (!Array.isArray(curCamp.selections)) curCamp.selections = [];
        const sIdx = curCamp.selections.findIndex(row => row.actorId === actorId);
        const selRow = { actorId, roleId: curPlan.nextRoleId, tags: [...curPlan.nextTags].sort(compare) };
        if (sIdx >= 0) curCamp.selections[sIdx] = selRow;
        else curCamp.selections.push(selRow);
        curCamp.selections.sort(byId);
      }
      const ident = ensureIdentity(curCamp, actorId);
      ident.revision = committedRevision;
      if (curPlan.nextForm !== null) ident.form = curPlan.nextForm;
      else delete ident.form;
      if (curPlan.nextRegional !== null) ident.regional = curPlan.nextRegional;
      else delete ident.regional;
      if (curPlan.nextSpecialty !== null) ident.specialty = curPlan.nextSpecialty;
      else delete ident.specialty;
      if (curPlan.nextLookBiomeId !== null) ident.lookBiomeId = curPlan.nextLookBiomeId;
      else delete ident.lookBiomeId;
      if (curPlan.nextResidency !== null) ident.residency = structuredClone(curPlan.nextResidency);
      else delete ident.residency;
      if (curPlan.nextNaming !== null) ident.naming = structuredClone(curPlan.nextNaming);
      else delete ident.naming;
      if (curPlan.isPermanent && changeDay !== null) ident.lastPermanentChangeDay = changeDay;
      if (curPlan.consumeIds.length > 0) {
        const used = new Set(ident.usedEvidenceIds ?? []);
        for (const eid of curPlan.consumeIds) used.add(eid);
        ident.usedEvidenceIds = [...used].sort(compare);
        if (Array.isArray(ident.evidence)) {
          for (const ev of ident.evidence) if (used.has(ev.id)) ev.consumed = true;
        }
      }
      if (curPlan.targetTier === 4 && !this.#data.lords.some(l => l.family === curPlan.targetSpeciesId)) {
        this.#data.lords.push({ family: curPlan.targetSpeciesId, owner: actorId });
        this.#data.lords.sort((a, b) => compare(a.family, b.family));
      }
      this.#clearActorCues(campId, actorId);
      state.status = 'committed';
      if (this.#activeLocks.get(lockKey) === state) this.#activeLocks.delete(lockKey);
      return Object.freeze({
        ok: true,
        campId,
        actorId,
        revision: committedRevision,
        member: this.#readMemberInternal(curCamp, curIdx),
      });
    };

    const rollback = () => {
      if (state.status === 'rolled_back' || state.status === 'invalidated') {
        return Object.freeze({ ok: true, noop: true });
      }
      if (state.status === 'prepared') {
        if (this.#activeLocks.get(lockKey) === state) this.#activeLocks.delete(lockKey);
        state.status = 'rolled_back';
        return Object.freeze({ ok: true });
      }
      if (this.#epoch !== simEpoch) return reject('session_reset');
      const curCamp = this.#data.camps.find(row => row.spawn.campId === campId);
      if (!curCamp || (this.#mountGenerations.get(campId) ?? 0) !== mountGen) return reject('camp_unmounted');
      const curIdx = curCamp.actors.findIndex(a => a.actorId === actorId);
      if (curIdx < 0) return reject('unknown_actor');
      const curRev = findIdentity(curCamp, actorId)?.revision ?? 0;
      if (curRev !== state.backup.committedRevision) return reject('revision_superseded');
      curCamp.actors[curIdx] = state.backup.actor;
      curCamp.appearances[curIdx] = state.backup.appearance;
      curCamp.records[curIdx] = state.backup.record;
      if (state.backup.hadSelections) curCamp.selections = state.backup.selections;
      else delete curCamp.selections;
      if (state.backup.hadIdentities) curCamp.identities = state.backup.identities;
      else delete curCamp.identities;
      this.#data.lords = state.backup.lords;
      this.#clearActorCues(campId, actorId);
      state.status = 'rolled_back';
      state.backup = null;
      return Object.freeze({ ok: true });
    };

    return Object.freeze({
      ok: true,
      campId,
      actorId,
      expectedRevision,
      nextRevision: expectedRevision + 1,
      commit,
      rollback,
    });
  }

  #advanceCampDay(camp, date, worldId) {
    const campId = camp.spawn.campId;
    const locate = () => this.#data.camps.findIndex(row => row.spawn.campId === campId);
    const prevDay = camp.lastDay;
    const idx0 = locate();
    if (idx0 >= 0) this.#data.camps[idx0] = camp;
    const frozenMembers = camp.actors.map((_, i) => this.#readMemberInternal(camp, i));
    const candidatesByActor = [];
    const evaluationsByActor = [];
    const eligibleActors = new Set();
    if (this.#evolutionRules) {
      for (const member of frozenMembers) {
        if (!member.alive) continue;
        const evalRes = this.#evolutionRules.evaluate({
          member,
          facts: { worldId },
          trigger: 'day_boundary',
          day: date.day,
        });
        if (evalRes?.ok) {
          evaluationsByActor.push(Object.freeze({ actorId: member.actorId, ...evalRes }));
          if (evalRes.candidates.length > 0) {
            eligibleActors.add(member.actorId);
            candidatesByActor.push(Object.freeze({ actorId: member.actorId, candidates: evalRes.candidates }));
          }
        }
      }
    }
    const holdIds = new Set();
    let hookThrew = false;
    if (this.#onDayBoundary) {
      let hookRes = null;
      try {
        hookRes = this.#onDayBoundary(Object.freeze({
          worldId,
          campId,
          day: date.day,
          previousDay: prevDay,
          members: Object.freeze(frozenMembers),
          candidates: Object.freeze(candidatesByActor),
          evaluations: Object.freeze(evaluationsByActor),
          readMember: q => this.readMember(q),
          prepareMemberChange: req => this.prepareMemberChange(req),
        }));
      } catch {
        hookThrew = true;
      }
      if (Array.isArray(hookRes?.holdActorIds)) for (const aid of hookRes.holdActorIds) if (id(aid)) holdIds.add(aid);
      if (Array.isArray(hookRes?.reservedActorIds)) for (const aid of hookRes.reservedActorIds) if (id(aid)) holdIds.add(aid);
      if (hookRes?.reserveAllEligible === true || hookThrew) {
        for (const aid of eligibleActors) holdIds.add(aid);
      }
    } else if (this.#evolutionRules) {
      // Without a host approval hook, never let ordinary promotion preempt an eligible evolution candidate.
      for (const aid of eligibleActors) holdIds.add(aid);
    }

    const idx1 = locate();
    if (idx1 < 0) return null;
    const current = this.#data.camps[idx1];
    for (const a of current.actors) {
      const ident = findIdentity(current, a.actorId);
      if (ident?.lastPermanentChangeDay === date.day || this.#hasActiveLock(campId, a.actorId)) {
        holdIds.add(a.actorId);
      }
    }
    const stashedWins = new Map();
    for (const r of current.records) {
      if (holdIds.has(r.actorId) && r.survivalWins > 0) {
        stashedWins.set(r.actorId, r.survivalWins);
        r.survivalWins = 0;
      }
    }
    const oldTiers = new Map(current.appearances.map(look => [look.actorId, look.tier]));
    const promoOpts = {
      loadouts: this.#loadouts,
      species: this.#species,
      ...(this.#rolesEnabled ? {
        rolePolicy: this.#rolePolicy,
        worldId,
        roll: this.#roll,
        ...(this.#capabilitiesFor ? { capabilitiesFor: this.#capabilitiesFor } : {}),
        ...(this.#verifyLoadout ? { verifyLoadout: this.#verifyLoadout } : {}),
        ...(this.#groupPermit !== undefined ? { groupPermit: this.#groupPermit } : {}),
      } : {}),
    };
    const promoted = promoteSurvivors(current, { nextDay: date.day }, promoOpts).camp;
    for (const r of promoted.records) {
      if (stashedWins.has(r.actorId)) r.survivalWins = stashedWins.get(r.actorId);
    }
    for (const look of promoted.appearances) {
      if (look.tier !== oldTiers.get(look.actorId)) {
        const ident = ensureIdentity(promoted, look.actorId);
        ident.revision += 1;
        ident.lastPermanentChangeDay = date.day;
        this.#clearActorCues(campId, look.actorId);
      }
    }
    this.#data.camps[idx1] = promoted;
    return promoted;
  }

  mount(spawn, roster) {
    const data = this.#data;
    const saved = roster?.schemaVersion !== undefined ? readSave(roster,this.#species) : null;
    const c = saved ? saved.camps[0] : createCamp(spawn, roster ?? rollCamp(spawn, {
      roll: this.#roll, species: this.#species, loadouts: this.#loadouts,
      worldRarity: {
        claimedWorldUniques: data.lords.map(l => l.family),
        ...(this.#groupPermit !== undefined ? { groupPermit: this.#groupPermit } : {}),
      },
      ...(this.#rolesEnabled ? {
        rolePolicy: this.#rolePolicy,
        worldId: this.#worldId,
        ...(this.#capabilitiesFor ? { capabilitiesFor: this.#capabilitiesFor } : {}),
        ...(this.#verifyLoadout ? { verifyLoadout: this.#verifyLoadout } : {}),
      } : {}),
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
    this.#mountGenerations.set(spawn.campId, (this.#mountGenerations.get(spawn.campId) ?? 0) + 1);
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
    for (const c of this.#data.camps) projectEvent(c, event, this.#worldId, this.#species, this.#evolutionEnabled);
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
    if (feedback.authority === 'guest') return false;
    if (id(feedback.worldId) && feedback.worldId !== this.#worldId) return false;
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
      if (this.#evolutionEnabled && feedback.verified !== false && feedback.suppressed !== true &&
          (feedback.quantity === undefined || (Number.isFinite(feedback.quantity) && feedback.quantity > 0))) {
        const evDay = count(feedback.day) ? feedback.day : (foundCamp.lastDay ?? Math.floor(gameSec / SECONDS_PER_DAY));
        const token = id(feedback.receiptId) ? feedback.receiptId.trim() : commandId.trim();
        appendEvidenceRow(ensureIdentity(foundCamp, actorId), {
          id: `ev:forage:${token}:${actorId}`,
          kind: 'forage.confirmed',
          actorId,
          worldId,
          verified: true,
          day: evDay,
          sourceId: id(feedback.sourceId) ? feedback.sourceId.trim() : `forage/${token}`,
          commandId: commandId.trim(),
          dedupeKey: `forage/${token}`,
          siteKey: siteKey.trim(),
        });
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
    const useDayCross = this.#rolesEnabled || this.#evolutionEnabled;
    const campIds = data.camps.map(c => c.spawn.campId);
    for (const campId of campIds) {
      const index = data.camps.findIndex(row => row.spawn.campId === campId);
      if (index < 0) continue;
      const previous = data.camps[index];
      const { camp: c, changed } = advanceWorld(
        previous, frame, this.#loadouts, this.#species,
        (camp, date) => {
          const group = members(camp, this.#species);
          schedule(camp, group, watchFor(group, date), { ...frame, date }, this.#reachable);
        },
        useDayCross ? (camp, date) => this.#advanceCampDay(camp, date, worldId) : null,
      );
      if (!c) continue;
      const curIndex = data.camps.findIndex(row => row.spawn.campId === campId);
      if (curIndex >= 0) data.camps[curIndex] = c;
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
      if (this.#cuesEnabled) this.#syncCampBeats(c, frame.simMs);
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
      coordinate(task, frame, this.#roll, this.#cuesEnabled);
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
      if (hz >= 5) socialize(c, living, frame, this.#roll, this.#cuesEnabled);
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
      const cueCtx = this.#cuesEnabled ? {
        starts: this.#cueStarts,
        seenTick: new Set(),
        activeKeys: new Set(),
        beatsForCamp: cid => this.#syncCampBeats(data.camps.find(row => row.spawn.campId === cid), frame.simMs),
      } : null;
      decide(task, frame, this.#ready, this.#reachable, output, worldId, this.#roll, forage, queried, frameGameSec, this.#effective, this.#chooseIntent, cueCtx);
      if (cueCtx) {
        const campPrefix = '[' + JSON.stringify(c.spawn.campId) + ',';
        for (const key of [...this.#cueStarts.keys()]) {
          if (key.startsWith(campPrefix) && !cueCtx.activeKeys.has(key)) this.#cueStarts.delete(key);
        }
      }
    }
    this.#forageBatch = forage;
    output.decisions.sort(byId);
    output.appearances.sort(byId);
    output.sounds.sort((a, b) => compare(a.sourceId, b.sourceId));
    return output;
  }

  speciesDoctrineFor(actorId) {
    if (!id(actorId)) return null;
    for (const c of this.#data.camps) {
      const idx = c.actors.findIndex(a => a.actorId === actorId);
      if (idx < 0) continue;
      const look = c.appearances[idx];
      const spec = look ? this.#species[look.speciesId] : null;
      return getSpeciesDoctrine(spec ?? look?.speciesId);
    }
    return null;
  }

  serialize() {
    return { schemaVersion: 1, data: canonical(this.#data) };
  }

  restore(save) {
    this.#data = readSave(save,this.#species);
    this.#epoch += 1;
    this.#clearRuntime();
    this.#mountGenerations.clear();
    for (const c of this.#data.camps) this.#mountGenerations.set(c.spawn.campId, 1);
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
    this.#mountGenerations.set(campId, (this.#mountGenerations.get(campId) ?? 0) + 1);
    this.#clearCampRuntime(campId);
    for (const actorId of removedIds) {
      this.#forageSuppressed.delete(actorId);
      this.#forageBatch.cleared.push(actorId);
    }
    this.#forageBatch.candidates = this.#forageBatch.candidates.filter(row => !removedIds.has(row.actorId));
    return { schemaVersion: 1, data: snapshot };
  }

  dispose() {
    this.#data = { camps: [], cursor: 0, lords: [], lastTick: null };
    this.#epoch += 1;
    this.#clearRuntime();
    this.#mountGenerations.clear();
    this.#forageBatch = { candidates: [], cleared: [] };
    this.#forageSuppressed.clear();
  }
}
