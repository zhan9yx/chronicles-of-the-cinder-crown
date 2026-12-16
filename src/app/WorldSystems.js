/**
 * @file src/app/WorldSystems.js
 * Session-scoped Turn 18 world simulation coordinator (Plan section 4.4).
 *
 * Composes pure upstream contracts without owning a scheduler, extra clock, or
 * rendering dependency:
 * - WorldContext (A): canonical subjectKey / worldFact validation.
 * - StatusEffects (B): compiled status registry, sparse per-target reduction and query.
 * - EnvironmentSample (C): read-only environment samples mapped to actor exposure.
 * - ContactRules (E): bounded BFS directed-contact resolution.
 * - MealEffects (F): meal.consumed translation and optional ephemeral mealRows projection.
 * - EncounterConditions (J): combat effect definitions and optional ephemeral combatRows projection.
 * - CalendarRules: O(1) telescoping phase-boundary crossing counts on long jumps.
 *
 * Guarantees:
 * - Zero mutable module state, zero timers/loops, never calls clock.tick.
 * - Guest authority and paused frames are rejected on accept/advance without mutation.
 * - Empty frames with no due pending facts, queued intents, retries, or expiring rows
 *   execute in O(1) and never scan the world or invoke port callbacks.
 * - Ephemeral effects (food.warm, food.chilled, combat.*) are query-only and rejected
 *   from persistent rows and snapshots.
 * - Feedback intents produced during a step are queued and dispatched no earlier than
 *   the following advance() call.
 * - Receipt ledger combines monotonic per-stream sequence watermarks (with out-of-order
 *   ahead sets and bounded compaction) with non-evicting unsequenced exception entries
 *   and payload digest conflict checks.
 * - Consumer failures in onCommitted keep the committed state intact and retain the
 *   exact fact credential for retry across frames and save/load.
 * - Display callback (onCue) errors are isolated and never roll back committed state.
 * - Snapshot contract is pure JSON (version 1) with prepare() returning synchronous
 *   reversible { ok: true, apply, rollback } compatible with SessionSnapshots.
 */

import { computeDeterministicHash128 } from '../core/IdentityIds.js';
import {
  DAY_PHASE_WINDOWS,
  countCrossedDailyThreshold,
} from '../time/CalendarRules.js';
import { subjectKey, worldFact } from '../domain/world/WorldContext.js';
import { compileStatuses } from '../domain/world/StatusEffects.js';
import {
  CONTACT_PRIORITY,
  CONTACT_TYPES,
  contactEffects,
  resolveContacts,
} from '../domain/world/ContactRules.js';
import {
  consumptionEdits,
  mealEffects,
  mealRows,
} from '../domain/dining/MealEffects.js';
import {
  combatEffects,
  combatRows,
} from '../combat/effects/EncounterConditions.js';

export const WORLD_SYSTEMS_VERSION = 1;

export const DEFAULT_LIMITS = Object.freeze({
  maxDepth: 4,
  maxVisits: 32,
  maxPending: 256,
  maxQueuedIntents: 128,
  maxPendingCommitted: 256,
  maxReceipts: 4096,
  maxExceptions: 16384,
});

export const DEFAULT_STATUS_DEFINITIONS = Object.freeze([
  ...mealEffects,
  ...contactEffects,
  ...combatEffects,
]);

export const DEFAULT_PUBLIC_VALUE_FIELDS = Object.freeze([
  'burning01',
  'coldExposure',
  'flammability',
  'heatC',
  'heatExposure',
  'moisture01',
]);

const COLD_ONSET_C = 14;
const COLD_SPAN_C = 20;
const RAIN_CHILL_TOP_C = 20;
const RAIN_CHILL_SPAN_C = 14;
const RAIN_COLD_WEIGHT = 0.45;
const HEAT_ONSET_C = 28;
const HEAT_SPAN_C = 18;
const MAX_EXPOSURE = 2;
const MAX_JSON_DEPTH = 32;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const CONTACT_TYPE_SET = new Set(CONTACT_TYPES);
const EPHEMERAL_FIXED_IDS = new Set(['food.warm', 'food.chilled']);
const PRIVATE_TAGS = new Set(['hidden', 'invisible', 'private', 'secret', 'stealth', 'unloaded', 'occluded']);
const DIGEST_PATTERN = /^[0-9a-f]{32}$/;

const CREATE_ALLOWED_KEYS = new Set([
  'worldId',
  'authority',
  'subjects',
  'neighbors',
  'environment',
  'request',
  'onCommitted',
  'onCue',
  'ephemeralRows',
  'regionOf',
  'definitions',
  'consumptionRules',
  'limits',
  'publicValueFields',
  'publicTags',
]);

const LIMITS_ALLOWED_KEYS = new Set(Object.keys(DEFAULT_LIMITS));
const ENV_KEYS = new Set(['ambientC', 'rain01', 'shelter01', 'wind', 'heatC']);
const VEC2_KEYS = new Set(['x', 'z']);
const SUBJECT_KEYS = ['key', 'kind', 'tags', 'values'];
const SNAPSHOT_KEYS = [
  'version',
  'worldId',
  'revision',
  'clock',
  'rows',
  'pending',
  'pendingIntents',
  'pendingCommitted',
  'watermarks',
  'receipts',
  'regions',
];
const CLOCK_KEYS = ['gameSec', 'tick', 'simMs'];
const PENDING_ENTRY_KEYS = ['fact', 'digest', 'stream', 'sequence'];
const PENDING_COMMITTED_KEYS = ['fact', 'settledAtGameSec', 'attempts', 'lastError'];
const WATERMARK_KEYS = ['contiguousSeq', 'compactedSeq', 'ahead', 'lastGameSec'];
const RECEIPT_KEYS = ['eventId', 'digest', 'stream', 'sequence', 'gameSec'];

const INSPECT_OPTIONS_KEYS = new Set([
  'ephemeralRows',
  'mealStatus',
  'unit',
  'conditionState',
  'environment',
  'includeEnvironment',
]);

const EMPTY_ARRAY = Object.freeze([]);
const CLONE_ERROR_TAG = Symbol('world_systems_clone_error');

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const cleanZero = (v) => (v === 0 ? 0 : v);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const clamp01 = (v) => clamp(v, 0, 1);
const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const isNonNegativeFinite = (v) => isFiniteNumber(v) && v >= 0;
const isNonNegativeSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const isPositiveSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 1;
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;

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

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function inspectPlainRecord(value, invalidReason = 'invalid_input') {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    out[k] = desc.value;
  }
  return { ok: true, keys, value: out };
}

function readExactRecord(raw, expectedKeys, invalidReason) {
  const inspected = inspectPlainRecord(raw, invalidReason);
  if (!inspected.ok) return inspected;
  if (inspected.keys.length !== expectedKeys.length) {
    return fail(inspected.keys.length < expectedKeys.length ? 'missing_field' : 'unknown_field');
  }
  const keySet = new Set(inspected.keys);
  for (let i = 0; i < expectedKeys.length; i += 1) {
    if (!keySet.has(expectedKeys[i])) return fail('missing_field');
  }
  return inspected.value;
}

function readAllowedRecord(raw, allowedKeys, invalidReason) {
  const inspected = inspectPlainRecord(raw, invalidReason);
  if (!inspected.ok) return inspected;
  for (let i = 0; i < inspected.keys.length; i += 1) {
    if (!allowedKeys.has(inspected.keys[i])) return fail('unknown_field');
  }
  return inspected.value;
}

function cloneFrozenJson(value, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { [CLONE_ERROR_TAG]: 'non_finite_number' };
    return cleanZero(value);
  }
  if (typeof value !== 'object') return { [CLONE_ERROR_TAG]: 'invalid_json' };
  if (depth > MAX_JSON_DEPTH) return { [CLONE_ERROR_TAG]: 'json_too_deep' };
  if (seen.has(value)) return { [CLONE_ERROR_TAG]: 'circular_json' };
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return { [CLONE_ERROR_TAG]: 'invalid_json' };
      const arr = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const cloned = cloneFrozenJson(value[i], depth + 1, seen);
        if (cloned !== null && typeof cloned === 'object' && hasOwn(cloned, CLONE_ERROR_TAG)) {
          return cloned;
        }
        arr[i] = cloned;
      }
      return Object.freeze(arr);
    }
    const inspected = inspectPlainRecord(value, 'invalid_json');
    if (!inspected.ok) return { [CLONE_ERROR_TAG]: inspected.reason };
    const entries = [];
    for (let i = 0; i < inspected.keys.length; i += 1) {
      const k = inspected.keys[i];
      if (!isNonEmptyTrimmed(k)) return { [CLONE_ERROR_TAG]: 'invalid_json' };
      const cloned = cloneFrozenJson(inspected.value[k], depth + 1, seen);
      if (cloned !== null && typeof cloned === 'object' && hasOwn(cloned, CLONE_ERROR_TAG)) {
        return cloned;
      }
      entries.push([k, cloned]);
    }
    entries.sort((a, b) => compareCodePoint(a[0], b[0]));
    const out = {};
    for (let i = 0; i < entries.length; i += 1) {
      Object.defineProperty(out, entries[i][0], {
        value: entries[i][1],
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    return Object.freeze(out);
  } finally {
    seen.delete(value);
  }
}

function isValidWorldId(value) {
  if (!isNonEmptyTrimmed(value)) return false;
  return typeof subjectKey({ worldId: value, kind: 'world_probe', id: 'probe' }) === 'string';
}

function parseCanonicalSubjectKey(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw[0] !== '[' || raw[raw.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 3) return null;
  const [worldId, kind, id] = parts;
  if (!isNonEmptyTrimmed(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) {
    return null;
  }
  if (JSON.stringify(parts) !== raw) return null;
  const canonical = subjectKey({ worldId, kind, id });
  if (typeof canonical !== 'string' || canonical !== raw) return null;
  return { worldId, kind, id };
}

function parseEmbeddedRegionKey(parsedKey) {
  if (!parsedKey || (parsedKey.kind !== 'site' && parsedKey.kind !== 'cell')) return null;
  const rawId = parsedKey.id;
  if (rawId.length < 9 || rawId[0] !== '[' || rawId[rawId.length - 1] !== ']') return null;
  let parts;
  try {
    parts = JSON.parse(rawId);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length < 4) return null;
  const domainId = parts[1];
  const floorId = parts[2];
  const regionId = parts[3];
  if (!Number.isSafeInteger(domainId) || !Number.isSafeInteger(floorId) || !isNonEmptyTrimmed(regionId)) {
    return null;
  }
  return JSON.stringify([parsedKey.worldId, domainId, floorId, regionId]);
}

function isEphemeralEffectId(effectId) {
  return EPHEMERAL_FIXED_IDS.has(effectId) || effectId.startsWith('combat.');
}

function collectPublicTags(definitions) {
  const tags = new Set();
  for (let i = 0; i < definitions.length; i += 1) {
    const def = definitions[i];
    if (!def || !Array.isArray(def.tags)) continue;
    for (let t = 0; t < def.tags.length; t += 1) {
      const tag = def.tags[t];
      if (isNonEmptyTrimmed(tag) && !PRIVATE_TAGS.has(tag)) tags.add(tag);
    }
  }
  return tags;
}

const DEFAULT_COMPILED_STATUSES = compileStatuses(DEFAULT_STATUS_DEFINITIONS);
const DEFAULT_PUBLIC_TAGS = collectPublicTags(DEFAULT_STATUS_DEFINITIONS);

function rowTupleKey(effectId, sourceKey) {
  return JSON.stringify([effectId, sourceKey]);
}

function seqTupleKey(stream, sequence) {
  return JSON.stringify([stream, sequence]);
}

function compareRow(a, b) {
  return (
    compareCodePoint(a.targetKey, b.targetKey) ||
    compareCodePoint(a.effectId, b.effectId) ||
    compareCodePoint(a.sourceKey, b.sourceKey)
  );
}

function factPriorityRank(fact) {
  if (hasOwn(CONTACT_PRIORITY, fact.type)) return CONTACT_PRIORITY[fact.type];
  if (fact.type === 'meal.consumed') return 10;
  return 0;
}

function comparePendingForSettlement(a, b) {
  if (a.fact.gameSec !== b.fact.gameSec) return a.fact.gameSec < b.fact.gameSec ? -1 : 1;
  const rankDiff = factPriorityRank(b.fact) - factPriorityRank(a.fact);
  if (rankDiff !== 0) return rankDiff;
  if (a.stream !== null && b.stream !== null) {
    const sCmp = compareCodePoint(a.stream, b.stream);
    if (sCmp !== 0) return sCmp;
    if (a.sequence !== b.sequence) return a.sequence < b.sequence ? -1 : 1;
  } else if (a.stream !== null || b.stream !== null) {
    return a.stream !== null ? -1 : 1;
  }
  return compareCodePoint(a.fact.eventId, b.fact.eventId);
}

function comparePendingForSnapshot(a, b) {
  if (a.fact.gameSec !== b.fact.gameSec) return a.fact.gameSec < b.fact.gameSec ? -1 : 1;
  return compareCodePoint(a.fact.eventId, b.fact.eventId);
}

function comparePendingCommitted(a, b) {
  if (a.settledAtGameSec !== b.settledAtGameSec) {
    return a.settledAtGameSec < b.settledAtGameSec ? -1 : 1;
  }
  return compareCodePoint(a.fact.eventId, b.fact.eventId);
}

function compareIntents(a, b) {
  const aExt = a.verb === 'extinguish' ? 0 : 1;
  const bExt = b.verb === 'extinguish' ? 0 : 1;
  if (aExt !== bExt) return aExt - bExt;
  const aTarget = typeof a.targetKey === 'string' ? a.targetKey : '';
  const bTarget = typeof b.targetKey === 'string' ? b.targetKey : '';
  return compareCodePoint(aTarget, bTarget) || compareCodePoint(a.id, b.id);
}

function computeFactDigest(cleanFact) {
  return computeDeterministicHash128(JSON.stringify(cleanFact));
}

function extractStreamSequence(cleanFact) {
  const payload = cleanFact.payload;
  if (!hasOwn(payload, 'sequence')) return { stream: null, sequence: null };
  const seq = payload.sequence;
  if (!isPositiveSafeInt(seq)) return { error: 'invalid_sequence' };
  let stream;
  if (hasOwn(payload, 'streamId')) {
    if (!isNonEmptyTrimmed(payload.streamId)) return { error: 'invalid_stream_id' };
    stream = payload.streamId;
  } else if (cleanFact.actorId !== null) {
    stream = JSON.stringify([cleanFact.type, 'actor', cleanFact.actorId]);
  } else if (cleanFact.sourceKey !== null) {
    stream = JSON.stringify([cleanFact.type, 'source', cleanFact.sourceKey]);
  } else {
    stream = JSON.stringify([cleanFact.type, 'global']);
  }
  return { stream, sequence: seq };
}

function parseEnvironmentSample(raw) {
  const fields = readAllowedRecord(raw, ENV_KEYS, 'invalid_environment');
  if (fields.ok === false) return fail('invalid_environment');
  if (
    !hasOwn(raw, 'ambientC') ||
    !hasOwn(raw, 'rain01') ||
    !hasOwn(raw, 'shelter01') ||
    !hasOwn(raw, 'wind') ||
    !hasOwn(raw, 'heatC')
  ) {
    return fail('invalid_environment');
  }
  const { ambientC, rain01, shelter01, wind, heatC } = fields;
  if (
    !isFiniteNumber(ambientC) ||
    !isFiniteNumber(rain01) ||
    rain01 < 0 ||
    rain01 > 1 ||
    !isFiniteNumber(shelter01) ||
    shelter01 < 0 ||
    shelter01 > 1 ||
    !isFiniteNumber(heatC)
  ) {
    return fail('invalid_environment');
  }
  const wf = readAllowedRecord(wind, VEC2_KEYS, 'invalid_environment');
  if (
    wf.ok === false ||
    !hasOwn(wind, 'x') ||
    !hasOwn(wind, 'z') ||
    !isFiniteNumber(wf.x) ||
    !isFiniteNumber(wf.z)
  ) {
    return fail('invalid_environment');
  }
  return Object.freeze({
    ambientC: cleanZero(ambientC),
    rain01: cleanZero(rain01),
    shelter01: cleanZero(shelter01),
    wind: Object.freeze({ x: cleanZero(wf.x), z: cleanZero(wf.z) }),
    heatC: cleanZero(heatC),
  });
}

function parseSubjectRecord(raw, expectedKey, expectedKind) {
  const fields = readExactRecord(raw, SUBJECT_KEYS, 'invalid_subject');
  if (fields.ok === false) return fail('invalid_subject');
  if (fields.key !== expectedKey || fields.kind !== expectedKind) return fail('invalid_subject');
  if (!isDensePlainArray(fields.tags)) return fail('invalid_subject');
  const tagSet = new Set();
  for (let i = 0; i < fields.tags.length; i += 1) {
    if (!isNonEmptyTrimmed(fields.tags[i])) return fail('invalid_subject');
    tagSet.add(fields.tags[i]);
  }
  const valRec = inspectPlainRecord(fields.values, 'invalid_subject');
  if (!valRec.ok) return fail('invalid_subject');
  const values = {};
  const sortedValKeys = valRec.keys.slice().sort(compareCodePoint);
  for (let i = 0; i < sortedValKeys.length; i += 1) {
    const k = sortedValKeys[i];
    if (!isNonEmptyTrimmed(k) || hasOwn(Object.prototype, k)) return fail('invalid_subject');
    const v = valRec.value[k];
    if (!isFiniteNumber(v)) return fail('invalid_subject');
    Object.defineProperty(values, k, {
      value: cleanZero(v),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return Object.freeze({
    key: expectedKey,
    kind: expectedKind,
    tags: Object.freeze([...tagSet].sort(compareCodePoint)),
    values: Object.freeze(values),
  });
}

function parseFrame(raw, requireWorldId) {
  const cloned = cloneFrozenJson(raw, 0, new Set());
  if (cloned !== null && typeof cloned === 'object' && hasOwn(cloned, CLONE_ERROR_TAG)) {
    return fail('invalid_frame');
  }
  if (!isPlainRecord(cloned)) return fail('invalid_frame');
  if (!hasOwn(cloned, 'gameSec') || !isNonNegativeFinite(cloned.gameSec)) {
    return fail('invalid_frame');
  }
  let worldId = null;
  if (hasOwn(cloned, 'worldId')) {
    if (!isValidWorldId(cloned.worldId)) return fail('invalid_frame');
    worldId = cloned.worldId;
  } else if (requireWorldId) {
    return fail('invalid_frame');
  }
  let authority;
  if (hasOwn(cloned, 'authority')) {
    if (typeof cloned.authority !== 'string' || !VALID_AUTHORITIES.has(cloned.authority)) {
      return fail('invalid_frame');
    }
    authority = cloned.authority;
  }
  let paused = false;
  if (hasOwn(cloned, 'paused')) {
    if (typeof cloned.paused !== 'boolean') return fail('invalid_frame');
    paused = cloned.paused;
  }
  let tick;
  if (hasOwn(cloned, 'tick')) {
    if (!isNonNegativeSafeInt(cloned.tick)) return fail('invalid_frame');
    tick = cloned.tick;
  }
  let simMs;
  if (hasOwn(cloned, 'simMs')) {
    if (!isNonNegativeFinite(cloned.simMs)) return fail('invalid_frame');
    simMs = cloned.simMs;
  }
  if (hasOwn(cloned, 'round') && cloned.round !== null && !isNonNegativeSafeInt(cloned.round)) {
    return fail('invalid_frame');
  }
  if (hasOwn(cloned, 'phase') && !isNonEmptyTrimmed(cloned.phase)) {
    return fail('invalid_frame');
  }
  if (hasOwn(cloned, 'hour') && (!isFiniteNumber(cloned.hour) || cloned.hour < 0 || cloned.hour >= 24)) {
    return fail('invalid_frame');
  }
  return {
    ok: true,
    raw: cloned,
    worldId,
    authority,
    paused,
    gameSec: cloned.gameSec,
    tick,
    simMs,
  };
}

function isUnloadedOrInvisible(subj) {
  for (let i = 0; i < subj.tags.length; i += 1) {
    const t = subj.tags[i];
    if (t === 'invisible' || t === 'hidden' || t === 'occluded' || t === 'unseen' || t === 'unloaded') {
      return true;
    }
  }
  if (hasOwn(subj.values, 'visible') && subj.values.visible <= 0) return true;
  if (hasOwn(subj.values, 'loaded') && subj.values.loaded <= 0) return true;
  if (hasOwn(subj.values, 'occluded') && subj.values.occluded > 0) return true;
  return false;
}

function countCrossedPhasesO1(fromSec, toSec) {
  if (toSec <= fromSec) return 0;
  let total = 0;
  for (let i = 0; i < DAY_PHASE_WINDOWS.length; i += 1) {
    total += countCrossedDailyThreshold(fromSec, toSec, DAY_PHASE_WINDOWS[i].startSec);
  }
  return total;
}

class ExpiryMinHeap {
  constructor() {
    this._items = [];
  }

  get size() {
    return this._items.length;
  }

  peek() {
    return this._items.length > 0 ? this._items[0] : null;
  }

  push(entry) {
    const items = this._items;
    let idx = items.length;
    items.push(entry);
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (compareHeapNode(items[idx], items[parent]) >= 0) break;
      const tmp = items[parent];
      items[parent] = items[idx];
      items[idx] = tmp;
      idx = parent;
    }
  }

  pop() {
    const items = this._items;
    const len = items.length;
    if (len === 0) return null;
    const top = items[0];
    const last = items.pop();
    if (len > 1) {
      items[0] = last;
      let idx = 0;
      const half = (len - 1) >> 1;
      while (idx < half) {
        const left = (idx << 1) + 1;
        const right = left + 1;
        let smallest = left;
        if (right < len - 1 && compareHeapNode(items[right], items[left]) < 0) {
          smallest = right;
        }
        if (compareHeapNode(items[idx], items[smallest]) <= 0) break;
        const tmp = items[idx];
        items[idx] = items[smallest];
        items[smallest] = tmp;
        idx = smallest;
      }
    }
    return top;
  }

  clear() {
    this._items = [];
  }
}

function compareHeapNode(a, b) {
  if (a.expiresAt !== b.expiresAt) return a.expiresAt < b.expiresAt ? -1 : 1;
  return compareCodePoint(a.targetKey, b.targetKey) || compareCodePoint(a.tupleKey, b.tupleKey);
}

function parseLimits(rawLimits) {
  if (rawLimits === undefined) return { ...DEFAULT_LIMITS };
  const fields = readAllowedRecord(rawLimits, LIMITS_ALLOWED_KEYS, 'invalid_limits');
  if (fields.ok === false) throw new TypeError(`WorldSystems limits: ${fields.reason}`);
  const out = { ...DEFAULT_LIMITS };
  const keys = Object.keys(fields);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    const v = fields[k];
    if (!isNonNegativeSafeInt(v)) {
      throw new RangeError(`WorldSystems limits.${k}: must be a non-negative safe integer`);
    }
    if ((k === 'maxPending' || k === 'maxQueuedIntents' || k === 'maxPendingCommitted' || k === 'maxExceptions') && v < 1) {
      throw new RangeError(`WorldSystems limits.${k}: must be >= 1`);
    }
    out[k] = v;
  }
  return out;
}

function readOptionalFunction(value, name) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'function') {
    throw new TypeError(`WorldSystems ${name}: must be a function`);
  }
  return value;
}

function createEmptyState() {
  return {
    revision: 0,
    lastGameSec: null,
    lastTick: null,
    lastSimMs: null,
    rowsByTarget: new Map(),
    regionByTarget: new Map(),
    expiryHeap: new ExpiryMinHeap(),
    timedRowCount: 0,
    pending: [],
    pendingById: new Map(),
    pendingSeqIndex: new Map(),
    pendingUnsequencedCount: 0,
    minPendingGameSec: Infinity,
    queuedIntents: [],
    queuedIntentIds: new Set(),
    pendingCommitted: [],
    pendingCommittedById: new Map(),
    watermarks: new Map(),
    receipts: new Map(),
    seqIndex: new Map(),
    sequencedReceiptCount: 0,
    unsequencedReceiptCount: 0,
  };
}

function rebuildExpiryHeap(state) {
  state.expiryHeap.clear();
  let timed = 0;
  for (const [targetKey, targetMap] of state.rowsByTarget.entries()) {
    for (const [tupleKey, row] of targetMap.entries()) {
      if (row.expiresAt !== null) {
        state.expiryHeap.push({ expiresAt: row.expiresAt, targetKey, tupleKey });
        timed += 1;
      }
    }
  }
  state.timedRowCount = timed;
}

function rebuildPendingIndices(state) {
  state.pendingById.clear();
  state.pendingSeqIndex.clear();
  let unseq = 0;
  let minSec = Infinity;
  for (let i = 0; i < state.pending.length; i += 1) {
    const entry = state.pending[i];
    state.pendingById.set(entry.fact.eventId, entry);
    if (entry.stream !== null) {
      state.pendingSeqIndex.set(seqTupleKey(entry.stream, entry.sequence), entry.fact.eventId);
    } else {
      unseq += 1;
    }
    if (entry.fact.gameSec < minSec) minSec = entry.fact.gameSec;
  }
  state.pendingUnsequencedCount = unseq;
  state.minPendingGameSec = minSec;
}

function cloneInternalState(src) {
  const dst = createEmptyState();
  dst.revision = src.revision;
  dst.lastGameSec = src.lastGameSec;
  dst.lastTick = src.lastTick;
  dst.lastSimMs = src.lastSimMs;
  for (const [tk, map] of src.rowsByTarget.entries()) {
    dst.rowsByTarget.set(tk, new Map(map));
  }
  for (const [tk, rk] of src.regionByTarget.entries()) {
    dst.regionByTarget.set(tk, rk);
  }
  rebuildExpiryHeap(dst);
  dst.pending = src.pending.slice();
  rebuildPendingIndices(dst);
  dst.queuedIntents = src.queuedIntents.slice();
  dst.queuedIntentIds = new Set(src.queuedIntentIds);
  dst.pendingCommitted = src.pendingCommitted.slice();
  for (let i = 0; i < dst.pendingCommitted.length; i += 1) {
    dst.pendingCommittedById.set(dst.pendingCommitted[i].fact.eventId, dst.pendingCommitted[i]);
  }
  for (const [stream, wm] of src.watermarks.entries()) {
    dst.watermarks.set(stream, {
      contiguousSeq: wm.contiguousSeq,
      compactedSeq: wm.compactedSeq,
      ahead: new Set(wm.ahead),
      lastGameSec: wm.lastGameSec,
    });
  }
  dst.receipts = new Map(src.receipts);
  dst.seqIndex = new Map(src.seqIndex);
  dst.sequencedReceiptCount = src.sequencedReceiptCount;
  dst.unsequencedReceiptCount = src.unsequencedReceiptCount;
  return dst;
}

function parseSnapshotIntoState(rawSnapshot, { expectedWorldId, statuses, limits, consumptionRules }) {
  const fields = readExactRecord(rawSnapshot, SNAPSHOT_KEYS, 'invalid_snapshot');
  if (fields.ok === false) return fields;

  if (fields.version !== WORLD_SYSTEMS_VERSION) return fail('unsupported_version');
  if (!isValidWorldId(fields.worldId)) return fail('invalid_world_id');
  if (expectedWorldId !== undefined && expectedWorldId !== null && fields.worldId !== expectedWorldId) {
    return fail('cross_world_identity');
  }
  const worldId = fields.worldId;
  if (!isNonNegativeSafeInt(fields.revision)) return fail('invalid_revision');

  const clock = readExactRecord(fields.clock, CLOCK_KEYS, 'invalid_clock');
  if (clock.ok === false) return fail('invalid_clock');
  if (clock.gameSec !== null && !isNonNegativeFinite(clock.gameSec)) return fail('invalid_clock');
  if (clock.tick !== null && !isNonNegativeSafeInt(clock.tick)) return fail('invalid_clock');
  if (clock.simMs !== null && !isNonNegativeFinite(clock.simMs)) return fail('invalid_clock');

  const validatedRows = statuses.validate(fields.rows);
  if (!Array.isArray(validatedRows)) return validatedRows;

  const next = createEmptyState();
  next.revision = fields.revision;
  next.lastGameSec = clock.gameSec === null ? null : cleanZero(clock.gameSec);
  next.lastTick = clock.tick === null ? null : clock.tick;
  next.lastSimMs = clock.simMs === null ? null : cleanZero(clock.simMs);

  const rowTargetSet = new Set();
  for (let i = 0; i < validatedRows.length; i += 1) {
    const row = validatedRows[i];
    if (isEphemeralEffectId(row.effectId)) return fail('ephemeral_effect_not_persistable');
    const parsedTarget = parseCanonicalSubjectKey(row.targetKey);
    if (!parsedTarget) return fail('invalid_row_target');
    if (parsedTarget.worldId !== worldId) return fail('cross_world_identity');
    let map = next.rowsByTarget.get(row.targetKey);
    if (!map) {
      map = new Map();
      next.rowsByTarget.set(row.targetKey, map);
    }
    map.set(rowTupleKey(row.effectId, row.sourceKey), row);
    rowTargetSet.add(row.targetKey);
    if (row.expiresAt !== null) {
      next.expiryHeap.push({
        expiresAt: row.expiresAt,
        targetKey: row.targetKey,
        tupleKey: rowTupleKey(row.effectId, row.sourceKey),
      });
      next.timedRowCount += 1;
    }
  }

  // Watermarks
  const wmRec = inspectPlainRecord(fields.watermarks, 'invalid_watermarks');
  if (!wmRec.ok) return fail('invalid_watermarks');
  for (let i = 0; i < wmRec.keys.length; i += 1) {
    const stream = wmRec.keys[i];
    if (!isNonEmptyTrimmed(stream)) return fail('invalid_watermarks');
    const wm = readExactRecord(wmRec.value[stream], WATERMARK_KEYS, 'invalid_watermarks');
    if (wm.ok === false) return fail('invalid_watermarks');
    if (!isNonNegativeSafeInt(wm.contiguousSeq) || !isNonNegativeSafeInt(wm.compactedSeq)) {
      return fail('invalid_watermarks');
    }
    if (wm.compactedSeq > wm.contiguousSeq) return fail('invalid_watermarks');
    if (!isNonNegativeFinite(wm.lastGameSec)) return fail('invalid_watermarks');
    if (!isDensePlainArray(wm.ahead)) return fail('invalid_watermarks');
    const aheadSet = new Set();
    let prev = wm.contiguousSeq + 1;
    for (let a = 0; a < wm.ahead.length; a += 1) {
      const seq = wm.ahead[a];
      if (!isPositiveSafeInt(seq) || seq <= prev) return fail('invalid_watermarks');
      aheadSet.add(seq);
      prev = seq;
    }
    next.watermarks.set(stream, {
      contiguousSeq: wm.contiguousSeq,
      compactedSeq: wm.compactedSeq,
      ahead: aheadSet,
      lastGameSec: cleanZero(wm.lastGameSec),
    });
  }

  // Receipts
  if (!isDensePlainArray(fields.receipts)) return fail('invalid_receipts');
  const uncompactedCountByStream = new Map();
  for (let i = 0; i < fields.receipts.length; i += 1) {
    const r = readExactRecord(fields.receipts[i], RECEIPT_KEYS, 'invalid_receipts');
    if (r.ok === false) return fail('invalid_receipts');
    if (!isNonEmptyTrimmed(r.eventId) || typeof r.digest !== 'string' || !DIGEST_PATTERN.test(r.digest)) {
      return fail('invalid_receipts');
    }
    if (!isNonNegativeFinite(r.gameSec)) return fail('invalid_receipts');
    if (next.receipts.has(r.eventId)) return fail('duplicate_receipt');
    let stream = null;
    let sequence = null;
    if (r.stream !== null) {
      if (!isNonEmptyTrimmed(r.stream) || !isPositiveSafeInt(r.sequence)) return fail('invalid_receipts');
      stream = r.stream;
      sequence = r.sequence;
      const wm = next.watermarks.get(stream);
      if (!wm || (sequence > wm.contiguousSeq && !wm.ahead.has(sequence))) {
        return fail('invalid_receipts');
      }
      if (sequence <= wm.compactedSeq) return fail('invalid_receipts');
      const sk = seqTupleKey(stream, sequence);
      if (next.seqIndex.has(sk)) return fail('sequence_conflict');
      next.seqIndex.set(sk, r.eventId);
      next.sequencedReceiptCount += 1;
      uncompactedCountByStream.set(stream, (uncompactedCountByStream.get(stream) ?? 0) + 1);
    } else {
      if (r.sequence !== null) return fail('invalid_receipts');
      next.unsequencedReceiptCount += 1;
    }
    next.receipts.set(
      r.eventId,
      Object.freeze({
        eventId: r.eventId,
        digest: r.digest,
        stream,
        sequence,
        gameSec: cleanZero(r.gameSec),
      })
    );
  }
  for (const [stream, wm] of next.watermarks.entries()) {
    const expectedUncompacted = wm.contiguousSeq - wm.compactedSeq + wm.ahead.size;
    const actualUncompacted = uncompactedCountByStream.get(stream) ?? 0;
    if (actualUncompacted !== expectedUncompacted) return fail('invalid_watermarks');
  }
  if (next.unsequencedReceiptCount > limits.maxExceptions) return fail('receipt_ledger_full');

  // Pending facts
  if (!isDensePlainArray(fields.pending)) return fail('invalid_pending');
  if (fields.pending.length > limits.maxPending) return fail('pending_queue_full');
  for (let i = 0; i < fields.pending.length; i += 1) {
    const entry = readExactRecord(fields.pending[i], PENDING_ENTRY_KEYS, 'invalid_pending');
    if (entry.ok === false) return fail('invalid_pending');
    const cleanFact = worldFact(entry.fact);
    if (cleanFact.ok === false) return fail('invalid_pending');
    if (cleanFact.sourceKey !== null && parseCanonicalSubjectKey(cleanFact.sourceKey)?.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    if (cleanFact.targetKey !== null && parseCanonicalSubjectKey(cleanFact.targetKey)?.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    if (hasOwn(cleanFact.payload, 'worldId') && cleanFact.payload.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    if (cleanFact.type === 'meal.consumed') {
      const mealCheck = consumptionEdits(cleanFact, consumptionRules);
      if (mealCheck?.ok === false) return fail('invalid_pending');
    }
    if (CONTACT_TYPE_SET.has(cleanFact.type) && cleanFact.targetKey === null) {
      return fail('invalid_pending');
    }
    const digest = computeFactDigest(cleanFact);
    if (entry.digest !== digest) return fail('invalid_pending');
    const ss = extractStreamSequence(cleanFact);
    if (ss.error || ss.stream !== entry.stream || ss.sequence !== entry.sequence) {
      return fail('invalid_pending');
    }
    if (next.pendingById.has(cleanFact.eventId) || next.receipts.has(cleanFact.eventId)) {
      return fail('duplicate_pending');
    }
    if (ss.stream !== null) {
      const sk = seqTupleKey(ss.stream, ss.sequence);
      const wm = next.watermarks.get(ss.stream);
      if (
        next.pendingSeqIndex.has(sk) ||
        next.seqIndex.has(sk) ||
        (wm && (ss.sequence <= wm.contiguousSeq || wm.ahead.has(ss.sequence)))
      ) {
        return fail('sequence_conflict');
      }
      next.pendingSeqIndex.set(sk, cleanFact.eventId);
    } else {
      next.pendingUnsequencedCount += 1;
    }
    const normalized = Object.freeze({
      fact: cleanFact,
      digest,
      stream: ss.stream,
      sequence: ss.sequence,
    });
    next.pending.push(normalized);
    next.pendingById.set(cleanFact.eventId, normalized);
    if (cleanFact.gameSec < next.minPendingGameSec) next.minPendingGameSec = cleanFact.gameSec;
  }
  if (next.unsequencedReceiptCount + next.pendingUnsequencedCount > limits.maxExceptions) {
    return fail('receipt_ledger_full');
  }
  next.pending.sort(comparePendingForSnapshot);

  // Pending feedback intents
  if (!isDensePlainArray(fields.pendingIntents)) return fail('invalid_pending_intents');
  if (fields.pendingIntents.length > limits.maxQueuedIntents) return fail('pending_intents_full');
  for (let i = 0; i < fields.pendingIntents.length; i += 1) {
    const clonedIntent = cloneFrozenJson(fields.pendingIntents[i], 0, new Set());
    if (
      !isPlainRecord(clonedIntent) ||
      hasOwn(clonedIntent, CLONE_ERROR_TAG) ||
      !isNonEmptyTrimmed(clonedIntent.id)
    ) {
      return fail('invalid_pending_intents');
    }
    if (next.queuedIntentIds.has(clonedIntent.id)) return fail('duplicate_pending_intent');
    next.queuedIntentIds.add(clonedIntent.id);
    next.queuedIntents.push(clonedIntent);
  }
  next.queuedIntents.sort(compareIntents);

  // Pending committed retries
  if (!isDensePlainArray(fields.pendingCommitted)) return fail('invalid_pending_committed');
  if (fields.pendingCommitted.length > limits.maxPendingCommitted) {
    return fail('committed_retry_queue_full');
  }
  for (let i = 0; i < fields.pendingCommitted.length; i += 1) {
    const item = readExactRecord(fields.pendingCommitted[i], PENDING_COMMITTED_KEYS, 'invalid_pending_committed');
    if (item.ok === false) return fail('invalid_pending_committed');
    const cleanFact = worldFact(item.fact);
    if (cleanFact.ok === false) return fail('invalid_pending_committed');
    if (!isNonNegativeFinite(item.settledAtGameSec) || !isPositiveSafeInt(item.attempts)) {
      return fail('invalid_pending_committed');
    }
    if (typeof item.lastError !== 'string') return fail('invalid_pending_committed');
    if (next.pendingCommittedById.has(cleanFact.eventId)) return fail('duplicate_pending_committed');
    const receipt = next.receipts.get(cleanFact.eventId);
    if (!receipt || receipt.digest !== computeFactDigest(cleanFact)) {
      return fail('invalid_pending_committed');
    }
    const normalized = Object.freeze({
      fact: cleanFact,
      settledAtGameSec: cleanZero(item.settledAtGameSec),
      attempts: item.attempts,
      lastError: item.lastError,
    });
    next.pendingCommitted.push(normalized);
    next.pendingCommittedById.set(cleanFact.eventId, normalized);
  }
  next.pendingCommitted.sort(comparePendingCommitted);

  // Region index (sparse mapping regionKey -> sorted unique targetKeys backed by rows)
  const regRec = inspectPlainRecord(fields.regions, 'invalid_regions');
  if (!regRec.ok) return fail('invalid_regions');
  const assignedTargets = new Set();
  for (let i = 0; i < regRec.keys.length; i += 1) {
    const regionKey = regRec.keys[i];
    if (!isNonEmptyTrimmed(regionKey)) return fail('invalid_regions');
    const list = regRec.value[regionKey];
    if (!isDensePlainArray(list) || list.length === 0) return fail('invalid_regions');
    let prevKey = null;
    for (let j = 0; j < list.length; j += 1) {
      const tk = list[j];
      const parsed = parseCanonicalSubjectKey(tk);
      if (!parsed) return fail('invalid_regions');
      if (parsed.worldId !== worldId) return fail('cross_world_identity');
      if (!rowTargetSet.has(tk)) return fail('invalid_regions');
      if (prevKey !== null && compareCodePoint(tk, prevKey) <= 0) return fail('invalid_regions');
      if (assignedTargets.has(tk)) return fail('invalid_regions');
      prevKey = tk;
      assignedTargets.add(tk);
      next.regionByTarget.set(tk, regionKey);
    }
  }

  return { ok: true, state: next };
}

/**
 * Derives non-negative base `coldExposure` and `heatExposure` values strictly
 * from a canonical `sampleEnvironment` (C) record. Modifiers such as
 * `actor.warmth` and `actor.heat_relief` are applied afterward via
 * `StatusEffects.query` (B), and consumer-side clamping happens after query.
 *
 * @param {object} environmentSample Frozen 5-key result from `sampleEnvironment`.
 * @returns {Readonly<{ coldExposure: number, heatExposure: number }> | Readonly<{ ok: false, reason: string }>}
 */
export function deriveExposure(environmentSample) {
  const parsed = parseEnvironmentSample(environmentSample);
  if (parsed.ok === false) return parsed;
  const { ambientC, rain01 } = parsed;
  const thermalCold = ambientC < COLD_ONSET_C ? (COLD_ONSET_C - ambientC) / COLD_SPAN_C : 0;
  const rainChillFactor =
    ambientC < RAIN_CHILL_TOP_C ? clamp01((RAIN_CHILL_TOP_C - ambientC) / RAIN_CHILL_SPAN_C) : 0;
  const rainCold = rain01 * RAIN_COLD_WEIGHT * rainChillFactor;
  const coldExposure = cleanZero(thermalCold + rainCold);
  const heatExposure = ambientC > HEAT_ONSET_C ? cleanZero((ambientC - HEAT_ONSET_C) / HEAT_SPAN_C) : 0;
  return Object.freeze({ coldExposure, heatExposure });
}

/**
 * Validates a serialized `WorldSystems` snapshot without instantiating a live
 * world coordinator (used by save-slice pre-validation before world creation).
 *
 * @param {unknown} snapshot
 * @param {{ worldId?: string, definitions?: ReadonlyArray<object>, limits?: object, consumptionRules?: object }} [options]
 * @returns {Readonly<{ ok: true }> | Readonly<{ ok: false, reason: string }>}
 */
export function validateWorldSystemsSnapshot(snapshot, options = {}) {
  let opts = {};
  if (options !== undefined && options !== null) {
    const read = readAllowedRecord(
      options,
      new Set(['worldId', 'definitions', 'limits', 'consumptionRules']),
      'invalid_options'
    );
    if (read.ok === false) return read;
    opts = read;
  }
  let statuses = DEFAULT_COMPILED_STATUSES;
  if (opts.definitions !== undefined) {
    try {
      statuses = compileStatuses(opts.definitions);
    } catch {
      return fail('invalid_definitions');
    }
  }
  let limits;
  try {
    limits = parseLimits(opts.limits);
  } catch {
    return fail('invalid_limits');
  }
  const parsed = parseSnapshotIntoState(snapshot, {
    expectedWorldId: opts.worldId,
    statuses,
    limits,
    consumptionRules: opts.consumptionRules,
  });
  return parsed.ok ? Object.freeze({ ok: true }) : parsed;
}

function invokeConsumer(fn, fact) {
  let res;
  try {
    res = fn(fact);
  } catch (error) {
    return { ok: false, reason: typeof error?.message === 'string' && error.message ? error.message : 'consumer_error' };
  }
  if (res !== null && (typeof res === 'object' || typeof res === 'function') && typeof res.then === 'function') {
    Promise.resolve(res).catch(() => {});
    return { ok: false, reason: 'async_consumer_unsupported' };
  }
  if (res === false) return { ok: false, reason: 'consumer_rejected' };
  if (res !== null && typeof res === 'object' && res.ok === false) {
    return { ok: false, reason: typeof res.reason === 'string' && res.reason ? res.reason : 'consumer_rejected' };
  }
  return { ok: true };
}

/**
 * Creates one session-scoped world simulation coordinator (Plan section 4.4).
 *
 * @param {object} config
 * @param {string} config.worldId Canonical world identifier.
 * @param {'solo' | 'host' | 'guest'} config.authority Session authority mode.
 * @param {(key: string) => object | null} [config.subjects] Lookup live subject by canonical key.
 * @param {(key: string) => ReadonlyArray<string>} [config.neighbors] Same-domain reachable neighbor keys.
 * @param {(key: string) => object | null} [config.environment] Read-only C environment sample at key.
 * @param {(intent: object) => object} [config.request] Domain authorization gateway for queued intents.
 * @param {(fact: object) => unknown} [config.onCommitted] Independent idempotent downstream fact consumer.
 */
export function createWorldSystems(config) {
  const fields = readAllowedRecord(config, CREATE_ALLOWED_KEYS, 'invalid_config');
  if (fields.ok === false) {
    throw new TypeError(`createWorldSystems: ${fields.reason}`);
  }
  const { worldId, authority } = fields;
  if (!isValidWorldId(worldId)) {
    throw new TypeError('createWorldSystems: invalid worldId');
  }
  if (typeof authority !== 'string' || !VALID_AUTHORITIES.has(authority)) {
    throw new TypeError('createWorldSystems: authority must be solo, host, or guest');
  }

  let subjectsPort = readOptionalFunction(fields.subjects, 'subjects') ?? (() => null);
  let neighborsPort = readOptionalFunction(fields.neighbors, 'neighbors') ?? (() => EMPTY_ARRAY);
  let environmentPort = readOptionalFunction(fields.environment, 'environment') ?? (() => null);
  let requestPort = readOptionalFunction(fields.request, 'request');
  let onCommittedPort = readOptionalFunction(fields.onCommitted, 'onCommitted');
  let onCuePort = readOptionalFunction(fields.onCue, 'onCue');
  let ephemeralRowsPort = readOptionalFunction(fields.ephemeralRows, 'ephemeralRows');
  let regionOfPort = readOptionalFunction(fields.regionOf, 'regionOf');

  const definitions = fields.definitions === undefined ? DEFAULT_STATUS_DEFINITIONS : fields.definitions;
  const statuses = definitions === DEFAULT_STATUS_DEFINITIONS ? DEFAULT_COMPILED_STATUSES : compileStatuses(definitions);
  const limits = parseLimits(fields.limits);
  const consumptionRules = fields.consumptionRules;

  const publicValueFields = new Set(DEFAULT_PUBLIC_VALUE_FIELDS);
  if (fields.publicValueFields !== undefined) {
    if (!isDensePlainArray(fields.publicValueFields)) {
      throw new TypeError('createWorldSystems: publicValueFields must be a plain array');
    }
    publicValueFields.clear();
    for (let i = 0; i < fields.publicValueFields.length; i += 1) {
      const f = fields.publicValueFields[i];
      if (!isNonEmptyTrimmed(f) || DANGEROUS_KEYS.has(f)) {
        throw new TypeError('createWorldSystems: invalid publicValueFields entry');
      }
      publicValueFields.add(f);
    }
  }

  const publicTags =
    definitions === DEFAULT_STATUS_DEFINITIONS ? new Set(DEFAULT_PUBLIC_TAGS) : collectPublicTags(definitions);
  if (fields.publicTags !== undefined) {
    if (!isDensePlainArray(fields.publicTags)) {
      throw new TypeError('createWorldSystems: publicTags must be a plain array');
    }
    for (let i = 0; i < fields.publicTags.length; i += 1) {
      const t = fields.publicTags[i];
      if (!isNonEmptyTrimmed(t) || PRIVATE_TAGS.has(t)) {
        throw new TypeError('createWorldSystems: invalid publicTags entry');
      }
      publicTags.add(t);
    }
  }

  let state = createEmptyState();
  let stateEpoch = 0;
  let busy = false;
  let disposed = false;
  let disposeRequested = false;
  let lastCueError = null;

  function performDispose() {
    if (disposed) return;
    disposed = true;
    disposeRequested = false;
    state = createEmptyState();
    stateEpoch += 1;
    subjectsPort = null;
    neighborsPort = null;
    environmentPort = null;
    requestPort = null;
    onCommittedPort = null;
    onCuePort = null;
    ephemeralRowsPort = null;
    regionOfPort = null;
  }

  function getRowsForTarget(targetKey) {
    const map = state.rowsByTarget.get(targetKey);
    if (!map || map.size === 0) return EMPTY_ARRAY;
    return Array.from(map.values()).sort(compareRow);
  }

  function resolveRegionKey(targetKey) {
    if (regionOfPort) {
      try {
        const raw = regionOfPort(targetKey);
        if (isNonEmptyTrimmed(raw)) return raw;
      } catch {
        // Ignore region resolver error; fall back to cached or embedded region key.
      }
    }
    const cached = state.regionByTarget.get(targetKey);
    if (cached) return cached;
    return parseEmbeddedRegionKey(parseCanonicalSubjectKey(targetKey));
  }

  function applyEditsAtomically(edits, factFrame) {
    if (edits.length === 0) return { ok: true, changes: EMPTY_ARRAY };
    const affectedSet = new Set();
    for (let i = 0; i < edits.length; i += 1) {
      const edit = edits[i];
      if (!edit || typeof edit !== 'object') return fail('invalid_edit');
      if (edit.op === 'apply' && isEphemeralEffectId(edit.effectId)) {
        return fail('ephemeral_effect_not_persistable');
      }
      const parsedTarget = parseCanonicalSubjectKey(edit.targetKey);
      if (!parsedTarget) return fail('invalid_target_key');
      if (parsedTarget.worldId !== worldId) return fail('cross_world_identity');
      affectedSet.add(edit.targetKey);
    }
    const affectedKeys = Array.from(affectedSet).sort(compareCodePoint);
    const currentRows = [];
    let prevTimed = 0;
    const prevExpiryByKey = new Map();
    for (let i = 0; i < affectedKeys.length; i += 1) {
      const tk = affectedKeys[i];
      const map = state.rowsByTarget.get(tk);
      if (!map) continue;
      for (const [tuple, row] of map.entries()) {
        currentRows.push(row);
        if (row.expiresAt !== null) {
          prevTimed += 1;
          prevExpiryByKey.set(tk + '\0' + tuple, row.expiresAt);
        }
      }
    }
    const reduced = statuses.reduce(currentRows, edits, factFrame);
    if (reduced.ok === false) return reduced;

    const grouped = new Map();
    let nextTimed = 0;
    for (let i = 0; i < reduced.rows.length; i += 1) {
      const row = reduced.rows[i];
      let map = grouped.get(row.targetKey);
      if (!map) {
        map = new Map();
        grouped.set(row.targetKey, map);
      }
      const tuple = rowTupleKey(row.effectId, row.sourceKey);
      map.set(tuple, row);
      if (row.expiresAt !== null) {
        nextTimed += 1;
        const prevExp = prevExpiryByKey.get(row.targetKey + '\0' + tuple);
        if (prevExp !== row.expiresAt) {
          state.expiryHeap.push({ expiresAt: row.expiresAt, targetKey: row.targetKey, tupleKey: tuple });
        }
      }
    }

    for (let i = 0; i < affectedKeys.length; i += 1) {
      const tk = affectedKeys[i];
      const nextMap = grouped.get(tk);
      if (nextMap && nextMap.size > 0) {
        state.rowsByTarget.set(tk, nextMap);
        if (!state.regionByTarget.has(tk)) {
          const rk = resolveRegionKey(tk);
          if (rk) state.regionByTarget.set(tk, rk);
        }
      } else {
        state.rowsByTarget.delete(tk);
        state.regionByTarget.delete(tk);
      }
    }
    state.timedRowCount += nextTimed - prevTimed;
    if (state.expiryHeap.size > state.timedRowCount * 4 + 64) {
      rebuildExpiryHeap(state);
    }
    return { ok: true, changes: reduced.changes };
  }

  function expireUpTo(cutoffSec, expiredOut, allChangesOut) {
    const heap = state.expiryHeap;
    const dueTargets = new Set();
    while (heap.size > 0 && heap.peek().expiresAt <= cutoffSec) {
      const node = heap.pop();
      const map = state.rowsByTarget.get(node.targetKey);
      const current = map ? map.get(node.tupleKey) : undefined;
      if (!current || current.expiresAt !== node.expiresAt) continue;
      dueTargets.add(node.targetKey);
    }
    if (dueTargets.size === 0) return false;

    const sortedTargets = Array.from(dueTargets).sort(compareCodePoint);
    const frame = { worldId, gameSec: cutoffSec };
    let changed = false;
    for (let i = 0; i < sortedTargets.length; i += 1) {
      const tk = sortedTargets[i];
      const map = state.rowsByTarget.get(tk);
      if (!map || map.size === 0) continue;
      const rows = Array.from(map.values()).sort(compareRow);
      let prevTimed = 0;
      for (let r = 0; r < rows.length; r += 1) {
        if (rows[r].expiresAt !== null) prevTimed += 1;
      }
      const reduced = statuses.reduce(rows, EMPTY_ARRAY, frame);
      if (reduced.ok === false || reduced.changes.length === 0) continue;
      changed = true;
      for (let c = 0; c < reduced.changes.length; c += 1) {
        const ch = reduced.changes[c];
        allChangesOut.push(ch);
        if (ch.operation === 'expired') expiredOut.push(ch);
      }
      let nextTimed = 0;
      if (reduced.rows.length === 0) {
        state.rowsByTarget.delete(tk);
        state.regionByTarget.delete(tk);
      } else {
        const nextMap = new Map();
        for (let r = 0; r < reduced.rows.length; r += 1) {
          const row = reduced.rows[r];
          nextMap.set(rowTupleKey(row.effectId, row.sourceKey), row);
          if (row.expiresAt !== null) nextTimed += 1;
        }
        state.rowsByTarget.set(tk, nextMap);
      }
      state.timedRowCount += nextTimed - prevTimed;
    }
    if (state.expiryHeap.size > state.timedRowCount * 4 + 64) {
      rebuildExpiryHeap(state);
    }
    return changed;
  }

  function compactSequencedReceipts() {
    while (state.sequencedReceiptCount > limits.maxReceipts) {
      let bestStream = null;
      let bestWm = null;
      let bestSeq = -1;
      let bestEventId = null;
      let bestGameSec = Infinity;

      for (const [stream, wm] of state.watermarks.entries()) {
        const candidateSeq = wm.compactedSeq + 1;
        if (candidateSeq > wm.contiguousSeq) continue;
        const evId = state.seqIndex.get(seqTupleKey(stream, candidateSeq));
        if (!evId) continue;
        if (state.pendingCommittedById.has(evId)) continue;
        const rec = state.receipts.get(evId);
        const gs = rec ? rec.gameSec : 0;
        if (
          gs < bestGameSec ||
          (gs === bestGameSec && (bestStream === null || compareCodePoint(stream, bestStream) < 0))
        ) {
          bestStream = stream;
          bestWm = wm;
          bestSeq = candidateSeq;
          bestEventId = evId;
          bestGameSec = gs;
        }
      }

      if (bestStream === null) break;
      bestWm.compactedSeq = bestSeq;
      state.seqIndex.delete(seqTupleKey(bestStream, bestSeq));
      state.receipts.delete(bestEventId);
      state.sequencedReceiptCount -= 1;
    }
  }

  function commitReceipt(fact, digest, stream, sequence) {
    state.receipts.set(
      fact.eventId,
      Object.freeze({
        eventId: fact.eventId,
        digest,
        stream,
        sequence,
        gameSec: fact.gameSec,
      })
    );
    if (stream !== null) {
      let wm = state.watermarks.get(stream);
      if (!wm) {
        wm = { contiguousSeq: 0, compactedSeq: 0, ahead: new Set(), lastGameSec: fact.gameSec };
        state.watermarks.set(stream, wm);
      } else if (fact.gameSec > wm.lastGameSec) {
        wm.lastGameSec = fact.gameSec;
      }
      if (sequence === wm.contiguousSeq + 1) {
        wm.contiguousSeq += 1;
        while (wm.ahead.has(wm.contiguousSeq + 1)) {
          wm.ahead.delete(wm.contiguousSeq + 1);
          wm.contiguousSeq += 1;
        }
      } else if (sequence > wm.contiguousSeq + 1) {
        wm.ahead.add(sequence);
      }
      state.seqIndex.set(seqTupleKey(stream, sequence), fact.eventId);
      state.sequencedReceiptCount += 1;
      compactSequencedReceipts();
    } else {
      state.unsequencedReceiptCount += 1;
    }
  }

  function runContactRule(fact, factFrame) {
    const contactLimits = { maxDepth: limits.maxDepth, maxVisits: limits.maxVisits };
    const neighborCache = new Map();
    const envCache = new Map();
    const collected = new Map();
    const localRows = [];
    const seenProbed = new Set();
    const maxProbes = Math.max(64, (contactLimits.maxVisits + 1) * 8);
    let probes = 0;

    const readSubject = (key) => {
      if (collected.has(key)) return collected.get(key);
      if (seenProbed.has(key) || probes >= maxProbes) return null;
      seenProbed.add(key);
      probes += 1;
      const parsed = parseCanonicalSubjectKey(key);
      if (!parsed || parsed.worldId !== worldId) return null;
      let raw;
      try {
        raw = subjectsPort(key);
      } catch {
        return { ok: false, reason: 'subjects_error' };
      }
      if (raw === null || raw === undefined) return null;
      const clean = parseSubjectRecord(raw, key, parsed.kind);
      if (clean.ok === false) return clean;
      if (isUnloadedOrInvisible(clean)) return null;

      const rows = getRowsForTarget(key);
      let projected = clean;
      if (rows.length > 0) {
        const q = statuses.query(clean, rows, factFrame);
        if (q.ok === false) return q;
        projected = Object.freeze({
          key: clean.key,
          kind: clean.kind,
          tags: q.tags,
          values: q.values,
        });
        for (let i = 0; i < rows.length; i += 1) {
          localRows.push(rows[i]);
        }
      }
      collected.set(key, projected);
      return projected;
    };

    const readNeighbors = (key) => {
      if (neighborCache.has(key)) return neighborCache.get(key);
      const raw = neighborsPort(key);
      if (raw === null || raw === undefined) {
        neighborCache.set(key, EMPTY_ARRAY);
        return EMPTY_ARRAY;
      }
      if (!isDensePlainArray(raw)) {
        neighborCache.set(key, raw);
        return raw;
      }
      const unique = new Set();
      for (let i = 0; i < raw.length; i += 1) {
        if (typeof raw[i] !== 'string') {
          neighborCache.set(key, raw);
          return raw;
        }
        unique.add(raw[i]);
      }
      const sorted = Array.from(unique).sort(compareCodePoint);
      neighborCache.set(key, sorted);
      return sorted;
    };

    const root = readSubject(fact.targetKey);
    if (root && root.ok === false) return root;
    if (root && contactLimits.maxVisits > 0 && fact.payload.spread !== false) {
      let frontier = [fact.targetKey];
      let depth = 0;
      let expanded = 0;
      const visited = new Set([fact.targetKey]);
      while (frontier.length > 0 && depth <= contactLimits.maxDepth && expanded <= contactLimits.maxVisits) {
        const nextSet = new Set();
        for (let i = 0; i < frontier.length && expanded <= contactLimits.maxVisits; i += 1) {
          const cur = frontier[i];
          expanded += 1;
          let nbrs;
          try {
            nbrs = readNeighbors(cur);
          } catch {
            return fail('neighbors_error');
          }
          if (!isDensePlainArray(nbrs)) return fail('invalid_neighbors');
          const needed = depth < contactLimits.maxDepth ? contactLimits.maxVisits + 1 : 1;
          let found = 0;
          for (let n = 0; n < nbrs.length && found < needed; n += 1) {
            const nk = nbrs[n];
            if (typeof nk !== 'string') return fail('invalid_neighbors');
            if (visited.has(nk) || nk === fact.sourceKey) continue;
            const sub = readSubject(nk);
            if (sub && sub.ok === false) return sub;
            if (!sub) continue;
            visited.add(nk);
            found += 1;
            if (depth < contactLimits.maxDepth) {
              nextSet.add(nk);
            }
          }
        }
        if (nextSet.size === 0) break;
        frontier = Array.from(nextSet).sort(compareCodePoint);
        depth += 1;
      }
    }

    const subjectList = Array.from(collected.values()).sort((a, b) => compareCodePoint(a.key, b.key));
    localRows.sort(compareRow);

    const cachedEnvironment = (key) => {
      if (envCache.has(key)) return envCache.get(key);
      const raw = environmentPort(key);
      envCache.set(key, raw);
      return raw;
    };

    return resolveContacts({
      fact,
      frame: factFrame,
      subjects: subjectList,
      neighbors: readNeighbors,
      environment: cachedEnvironment,
      limits: contactLimits,
      rows: localRows,
    });
  }

  function inspectInternal(key, parsedFrame, opts, skipEnvironment) {
    const parsedKey = parseCanonicalSubjectKey(key);
    if (!parsedKey) return fail('invalid_subject_key');
    if (parsedKey.worldId !== worldId) return fail('cross_world_identity');

    let rawSubj;
    try {
      rawSubj = subjectsPort(key);
    } catch {
      return fail('subjects_error');
    }
    if (rawSubj === null || rawSubj === undefined) return null;
    const baseSubj = parseSubjectRecord(rawSubj, key, parsedKey.kind);
    if (baseSubj.ok === false) return baseSubj;

    let envSample = null;
    if (!skipEnvironment) {
      if (hasOwn(opts, 'environment')) {
        if (opts.environment !== false && opts.environment !== null) {
          const parsedEnv = parseEnvironmentSample(opts.environment);
          if (parsedEnv.ok === false) return parsedEnv;
          envSample = parsedEnv;
        }
      } else if (baseSubj.kind === 'actor' || opts.includeEnvironment === true) {
        let rawEnv = null;
        try {
          rawEnv = environmentPort(key);
        } catch {
          return fail('environment_error');
        }
        if (rawEnv !== null && rawEnv !== undefined) {
          const parsedEnv = parseEnvironmentSample(rawEnv);
          if (parsedEnv.ok === false) return parsedEnv;
          envSample = parsedEnv;
        }
      }
    }

    let querySubject = baseSubj;
    if (baseSubj.kind === 'actor' && envSample !== null) {
      const exposure = deriveExposure(envSample);
      if (exposure.ok === false) return exposure;
      const merged = { ...baseSubj.values };
      const baseCold = hasOwn(merged, 'coldExposure') ? Math.max(0, merged.coldExposure) : 0;
      const baseHeat = hasOwn(merged, 'heatExposure') ? Math.max(0, merged.heatExposure) : 0;
      merged.coldExposure = cleanZero(baseCold + exposure.coldExposure);
      merged.heatExposure = cleanZero(baseHeat + exposure.heatExposure);
      querySubject = Object.freeze({
        key: baseSubj.key,
        kind: baseSubj.kind,
        tags: baseSubj.tags,
        values: Object.freeze(merged),
      });
    }

    const persistentRows = getRowsForTarget(key);
    const ephemeralMap = new Map();
    const pushEphemeral = (rows) => {
      if (!Array.isArray(rows)) return;
      for (let i = 0; i < rows.length; i += 1) {
        const r = rows[i];
        if (!r || typeof r !== 'object') return fail('invalid_row');
        if (r.targetKey !== key) continue;
        const tk = rowTupleKey(r.effectId, r.sourceKey);
        if (!ephemeralMap.has(tk)) ephemeralMap.set(tk, r);
      }
      return null;
    };

    const queryFrame = { worldId, gameSec: parsedFrame.gameSec };
    if (ephemeralRowsPort) {
      let portRows;
      try {
        portRows = ephemeralRowsPort(key, baseSubj, queryFrame);
      } catch {
        portRows = null;
      }
      if (portRows && portRows.ok === false) return portRows;
      const err = pushEphemeral(portRows);
      if (err) return err;
    }
    if (hasOwn(opts, 'ephemeralRows') && opts.ephemeralRows !== undefined) {
      if (!isDensePlainArray(opts.ephemeralRows)) return fail('invalid_rows');
      const err = pushEphemeral(opts.ephemeralRows);
      if (err) return err;
    }
    if (hasOwn(opts, 'mealStatus') && opts.mealStatus !== undefined) {
      const mr = mealRows(baseSubj, opts.mealStatus, queryFrame);
      if (!Array.isArray(mr)) return mr;
      const err = pushEphemeral(mr);
      if (err) return err;
    }
    if (hasOwn(opts, 'unit') && opts.unit !== undefined && opts.unit !== null) {
      const cr = combatRows(opts.unit, opts.conditionState ?? null, queryFrame);
      if (!Array.isArray(cr)) return cr;
      const err = pushEphemeral(cr);
      if (err) return err;
    }

    const combinedRows = persistentRows.slice();
    const persistentTuples = new Set();
    for (let i = 0; i < persistentRows.length; i += 1) {
      persistentTuples.add(rowTupleKey(persistentRows[i].effectId, persistentRows[i].sourceKey));
    }
    for (const [tk, row] of ephemeralMap.entries()) {
      if (!persistentTuples.has(tk)) combinedRows.push(row);
    }

    const projected = statuses.query(querySubject, combinedRows, queryFrame);
    if (projected.ok === false) return projected;

    let finalValues = projected.values;
    if (
      baseSubj.kind === 'actor' &&
      (hasOwn(projected.values, 'coldExposure') || hasOwn(projected.values, 'heatExposure'))
    ) {
      const clamped = {};
      const vKeys = Object.keys(projected.values);
      for (let i = 0; i < vKeys.length; i += 1) {
        const vk = vKeys[i];
        const rawVal = projected.values[vk];
        const val =
          vk === 'coldExposure' || vk === 'heatExposure'
            ? cleanZero(clamp(rawVal, 0, MAX_EXPOSURE))
            : rawVal;
        Object.defineProperty(clamped, vk, {
          value: val,
          enumerable: true,
          writable: true,
          configurable: true,
        });
      }
      finalValues = Object.freeze(clamped);
    }

    const projectedSubject = Object.freeze({
      key: baseSubj.key,
      kind: baseSubj.kind,
      tags: projected.tags,
      values: finalValues,
    });

    return Object.freeze({
      key: baseSubj.key,
      kind: baseSubj.kind,
      tags: projected.tags,
      values: finalValues,
      active: projected.active,
      subject: projectedSubject,
      environment: envSample,
      revision: state.revision,
      gameSec: parsedFrame.gameSec,
      baseTags: baseSubj.tags,
    });
  }

  function accept(rawFact) {
    if (disposed) return fail('disposed');
    if (authority === 'guest') return fail('guest_read_only');

    const clean = worldFact(rawFact);
    if (clean.ok === false) return clean;

    if (clean.sourceKey !== null && parseCanonicalSubjectKey(clean.sourceKey)?.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    if (clean.targetKey !== null && parseCanonicalSubjectKey(clean.targetKey)?.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    if (hasOwn(clean.payload, 'worldId') && clean.payload.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    if (clean.type === 'meal.consumed') {
      const mealCheck = consumptionEdits(clean, consumptionRules);
      if (mealCheck?.ok === false) return mealCheck;
    }
    if (CONTACT_TYPE_SET.has(clean.type) && clean.targetKey === null) {
      return fail('missing_target_key');
    }

    const ss = extractStreamSequence(clean);
    if (ss.error) return fail(ss.error);
    const { stream, sequence } = ss;
    const digest = computeFactDigest(clean);

    const dup = () =>
      Object.freeze({
        ok: true,
        accepted: false,
        duplicate: true,
        eventId: clean.eventId,
      });

    const pendingHit = state.pendingById.get(clean.eventId);
    if (pendingHit) {
      return pendingHit.digest === digest ? dup() : fail('conflicting_fact');
    }
    const receiptHit = state.receipts.get(clean.eventId);
    if (receiptHit) {
      return receiptHit.digest === digest ? dup() : fail('conflicting_fact');
    }

    if (stream !== null) {
      const sk = seqTupleKey(stream, sequence);
      if (state.pendingSeqIndex.has(sk) || state.seqIndex.has(sk)) {
        return fail('sequence_conflict');
      }
      const wm = state.watermarks.get(stream);
      if (wm && (sequence <= wm.contiguousSeq || wm.ahead.has(sequence))) {
        return sequence <= wm.compactedSeq ? dup() : fail('sequence_conflict');
      }
    }

    if (state.pendingCommitted.length >= limits.maxPendingCommitted) {
      return fail('committed_retry_queue_full');
    }
    if (state.pending.length >= limits.maxPending) {
      return fail('pending_queue_full');
    }
    if (stream === null && state.unsequencedReceiptCount + state.pendingUnsequencedCount >= limits.maxExceptions) {
      return fail('receipt_ledger_full');
    }

    const entry = Object.freeze({ fact: clean, digest, stream, sequence });
    state.pending.push(entry);
    state.pendingById.set(clean.eventId, entry);
    if (stream !== null) {
      state.pendingSeqIndex.set(seqTupleKey(stream, sequence), clean.eventId);
    } else {
      state.pendingUnsequencedCount += 1;
    }
    if (clean.gameSec < state.minPendingGameSec) {
      state.minPendingGameSec = clean.gameSec;
    }
    stateEpoch += 1;

    return Object.freeze({
      ok: true,
      accepted: true,
      duplicate: false,
      eventId: clean.eventId,
    });
  }

  function advance(rawFrame) {
    if (disposed) return fail('disposed');
    if (busy) return fail('busy');
    if (authority === 'guest') return fail('guest_read_only');

    const parsedFrame = parseFrame(rawFrame, true);
    if (!parsedFrame.ok) return parsedFrame;
    if (parsedFrame.worldId !== worldId) return fail('cross_world_identity');
    if (parsedFrame.authority === 'guest') return fail('guest_read_only');
    if (parsedFrame.authority !== undefined && parsedFrame.authority !== authority) {
      return fail('authority_mismatch');
    }
    if (parsedFrame.paused === true) return fail('paused');

    if (state.lastGameSec !== null && parsedFrame.gameSec < state.lastGameSec) {
      return fail('clock_regression');
    }
    if (state.lastTick !== null && parsedFrame.tick !== undefined && parsedFrame.tick < state.lastTick) {
      return fail('tick_regression');
    }
    if (state.lastSimMs !== null && parsedFrame.simMs !== undefined && parsedFrame.simMs < state.lastSimMs) {
      return fail('sim_ms_regression');
    }

    const crossedPhases =
      state.lastGameSec !== null ? countCrossedPhasesO1(state.lastGameSec, parsedFrame.gameSec) : 0;

    while (state.expiryHeap.size > 0 && state.expiryHeap.peek().expiresAt <= parsedFrame.gameSec) {
      const top = state.expiryHeap.peek();
      const map = state.rowsByTarget.get(top.targetKey);
      const current = map ? map.get(top.tupleKey) : undefined;
      if (current && current.expiresAt === top.expiresAt) break;
      state.expiryHeap.pop();
    }
    const hasDueExpiry = state.expiryHeap.size > 0 && state.expiryHeap.peek().expiresAt <= parsedFrame.gameSec;
    const hasDuePending = state.pending.length > 0 && state.minPendingGameSec <= parsedFrame.gameSec;
    const hasIntents = state.queuedIntents.length > 0;
    const hasRetries = state.pendingCommitted.length > 0 && onCommittedPort !== null;

    if (!hasDueExpiry && !hasDuePending && !hasIntents && !hasRetries) {
      state.lastGameSec = parsedFrame.gameSec;
      if (parsedFrame.tick !== undefined) state.lastTick = parsedFrame.tick;
      if (parsedFrame.simMs !== undefined) state.lastSimMs = parsedFrame.simMs;
      return Object.freeze({
        ok: true,
        revision: state.revision,
        gameSec: parsedFrame.gameSec,
        idle: true,
        settled: EMPTY_ARRAY,
        rejected: EMPTY_ARRAY,
        expired: EMPTY_ARRAY,
        changes: EMPTY_ARRAY,
        dispatchedIntents: EMPTY_ARRAY,
        queuedIntents: EMPTY_ARRAY,
        committed: EMPTY_ARRAY,
        failedCommitted: EMPTY_ARRAY,
        cues: EMPTY_ARRAY,
        truncated: false,
        truncatedEvents: EMPTY_ARRAY,
        crossedPhases,
        pendingCount: state.pending.length,
        pendingCommittedCount: state.pendingCommitted.length,
        pendingIntentCount: state.queuedIntents.length,
      });
    }

    busy = true;
    try {
      const settledIds = [];
      const rejectedRecords = [];
      const expiredChanges = [];
      const allChanges = [];
      const dispatchedIntents = [];
      const newlyQueuedIntents = [];
      const committedIds = [];
      const failedCommitted = [];
      const allCues = [];
      const truncatedEvents = [];
      const newlySettled = [];
      let anyTruncated = false;
      let mutated = false;

      // Step A: Dispatch intents produced in previous steps (never same-step feedback).
      if (state.queuedIntents.length > 0) {
        const toDispatch = state.queuedIntents.slice().sort(compareIntents);
        state.queuedIntents = [];
        state.queuedIntentIds.clear();
        mutated = true;
        for (let i = 0; i < toDispatch.length; i += 1) {
          const intent = toDispatch[i];
          let result;
          if (!requestPort) {
            result = fail('missing_request_port');
          } else {
            try {
              const rawRes = requestPort(intent);
              if (
                rawRes !== null &&
                (typeof rawRes === 'object' || typeof rawRes === 'function') &&
                typeof rawRes.then === 'function'
              ) {
                Promise.resolve(rawRes).catch(() => {});
                result = fail('async_request_unsupported');
              } else {
                const clonedRes = cloneFrozenJson(rawRes, 0, new Set());
                result =
                  clonedRes !== null && typeof clonedRes === 'object' && hasOwn(clonedRes, CLONE_ERROR_TAG)
                    ? Object.freeze({ ok: Boolean(rawRes?.ok), reason: rawRes?.reason ?? null })
                    : clonedRes;
              }
            } catch (error) {
              result = Object.freeze({
                ok: false,
                reason: 'request_error',
                detail: typeof error?.message === 'string' ? error.message : 'request_failed',
              });
            }
          }
          dispatchedIntents.push(Object.freeze({ intent, result }));
        }
      }

      // Step B: Snapshot due pending facts (gameSec <= frame.gameSec).
      const duePending = [];
      const futurePending = [];
      for (let i = 0; i < state.pending.length; i += 1) {
        const entry = state.pending[i];
        if (entry.fact.gameSec <= parsedFrame.gameSec) duePending.push(entry);
        else futurePending.push(entry);
      }
      if (duePending.length > 0) {
        state.pending = futurePending;
        rebuildPendingIndices(state);
        duePending.sort(comparePendingForSettlement);
        mutated = true;
      }

      // Step C & D: Sparse expiry before each event time, then settle each due fact.
      for (let i = 0; i < duePending.length; i += 1) {
        const entry = duePending[i];
        const { fact, digest, stream, sequence } = entry;
        if (expireUpTo(fact.gameSec, expiredChanges, allChanges)) mutated = true;

        const factFrame = {
          worldId,
          authority,
          gameSec: fact.gameSec,
          paused: false,
        };

        if (fact.type === 'meal.consumed') {
          const edits = consumptionEdits(fact, consumptionRules);
          if (edits.ok === false) {
            rejectedRecords.push(Object.freeze({ eventId: fact.eventId, reason: edits.reason }));
            continue;
          }
          const applied = applyEditsAtomically(edits, factFrame);
          if (!applied.ok) {
            rejectedRecords.push(Object.freeze({ eventId: fact.eventId, reason: applied.reason }));
            continue;
          }
          for (let c = 0; c < applied.changes.length; c += 1) allChanges.push(applied.changes[c]);
        } else if (CONTACT_TYPE_SET.has(fact.type)) {
          const resolved = runContactRule(fact, factFrame);
          if (resolved.ok === false) {
            rejectedRecords.push(Object.freeze({ eventId: fact.eventId, reason: resolved.reason }));
            continue;
          }
          const applied = applyEditsAtomically(resolved.edits, factFrame);
          if (!applied.ok) {
            rejectedRecords.push(Object.freeze({ eventId: fact.eventId, reason: applied.reason }));
            continue;
          }
          for (let c = 0; c < applied.changes.length; c += 1) allChanges.push(applied.changes[c]);

          let factTruncated = resolved.truncated === true;
          for (let k = 0; k < resolved.intents.length; k += 1) {
            const intent = resolved.intents[k];
            if (state.queuedIntentIds.has(intent.id)) continue;
            if (state.queuedIntents.length >= limits.maxQueuedIntents) {
              factTruncated = true;
              continue;
            }
            state.queuedIntentIds.add(intent.id);
            state.queuedIntents.push(intent);
            newlyQueuedIntents.push(intent);
          }
          for (let c = 0; c < resolved.cues.length; c += 1) allCues.push(resolved.cues[c]);
          if (factTruncated) {
            anyTruncated = true;
            truncatedEvents.push(fact.eventId);
          }
        }

        commitReceipt(fact, digest, stream, sequence);
        settledIds.push(fact.eventId);
        newlySettled.push({ fact, settledAtGameSec: parsedFrame.gameSec, attempts: 0 });
      }

      // Step E: Final sparse expiry sweep up to frame.gameSec.
      if (expireUpTo(parsedFrame.gameSec, expiredChanges, allChanges)) mutated = true;

      // Step F: Commit clock watermark and revision prior to downstream notifications.
      state.lastGameSec = parsedFrame.gameSec;
      if (parsedFrame.tick !== undefined) state.lastTick = parsedFrame.tick;
      if (parsedFrame.simMs !== undefined) state.lastSimMs = parsedFrame.simMs;
      if (mutated) {
        state.revision += 1;
        stateEpoch += 1;
      }

      // Step G: Deliver onCommitted (retries first, then newly settled facts).
      if (onCommittedPort !== null && (state.pendingCommitted.length > 0 || newlySettled.length > 0)) {
        const queue = state.pendingCommitted.slice().sort(comparePendingCommitted);
        for (let i = 0; i < newlySettled.length; i += 1) queue.push(newlySettled[i]);
        state.pendingCommitted = [];
        state.pendingCommittedById.clear();

        let consumerStateChanged = false;
        for (let i = 0; i < queue.length; i += 1) {
          const item = queue[i];
          const outcome = invokeConsumer(onCommittedPort, item.fact);
          if (outcome.ok) {
            committedIds.push(item.fact.eventId);
            if (item.attempts > 0) consumerStateChanged = true;
          } else {
            const nextAttempts = item.attempts + 1;
            const retained = Object.freeze({
              fact: item.fact,
              settledAtGameSec: item.settledAtGameSec,
              attempts: nextAttempts,
              lastError: outcome.reason,
            });
            state.pendingCommitted.push(retained);
            state.pendingCommittedById.set(item.fact.eventId, retained);
            failedCommitted.push(
              Object.freeze({
                eventId: item.fact.eventId,
                reason: outcome.reason,
                attempts: nextAttempts,
              })
            );
            consumerStateChanged = true;
          }
        }
        state.pendingCommitted.sort(comparePendingCommitted);
        compactSequencedReceipts();
        if (consumerStateChanged && !mutated) {
          state.revision += 1;
          stateEpoch += 1;
        }
      }

      // Step H: Pure display cues (isolated from committed state).
      if (onCuePort !== null && allCues.length > 0 && !disposeRequested) {
        for (let i = 0; i < allCues.length; i += 1) {
          try {
            onCuePort(allCues[i]);
          } catch (error) {
            lastCueError = typeof error?.message === 'string' ? error.message : 'cue_error';
          }
        }
      }

      if (state.queuedIntents.length > 1) state.queuedIntents.sort(compareIntents);

      return Object.freeze({
        ok: true,
        revision: state.revision,
        gameSec: parsedFrame.gameSec,
        idle: false,
        settled: Object.freeze(settledIds),
        rejected: Object.freeze(rejectedRecords),
        expired: Object.freeze(expiredChanges),
        changes: Object.freeze(allChanges),
        dispatchedIntents: Object.freeze(dispatchedIntents),
        queuedIntents: Object.freeze(newlyQueuedIntents),
        committed: Object.freeze(committedIds),
        failedCommitted: Object.freeze(failedCommitted),
        cues: Object.freeze(allCues),
        truncated: anyTruncated,
        truncatedEvents: Object.freeze(truncatedEvents),
        crossedPhases,
        pendingCount: state.pending.length,
        pendingCommittedCount: state.pendingCommitted.length,
        pendingIntentCount: state.queuedIntents.length,
      });
    } finally {
      busy = false;
      if (disposeRequested) performDispose();
    }
  }

  function inspect(key, rawFrame, options) {
    if (disposed) return fail('disposed');
    let opts = {};
    if (options !== undefined) {
      const read = readAllowedRecord(options, INSPECT_OPTIONS_KEYS, 'invalid_options');
      if (read.ok === false) return read;
      opts = read;
    }
    const frameInput =
      rawFrame === undefined && state.lastGameSec !== null
        ? { worldId, gameSec: state.lastGameSec }
        : rawFrame;
    const parsedFrame = parseFrame(frameInput, false);
    if (!parsedFrame.ok) return parsedFrame;
    if (parsedFrame.worldId !== null && parsedFrame.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    const info = inspectInternal(key, parsedFrame, opts, false);
    if (info === null || info.ok === false) return info;
    return Object.freeze({
      key: info.key,
      kind: info.kind,
      tags: info.tags,
      values: info.values,
      active: info.active,
      subject: info.subject,
      environment: info.environment,
      revision: info.revision,
      gameSec: info.gameSec,
    });
  }

  function view(keys, rawFrame) {
    if (disposed) return fail('disposed');
    if (!isDensePlainArray(keys)) return fail('invalid_keys');
    const uniqueKeys = new Set();
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      const parsed = parseCanonicalSubjectKey(k);
      if (!parsed) return fail('invalid_subject_key');
      if (parsed.worldId !== worldId) return fail('cross_world_identity');
      uniqueKeys.add(k);
    }
    const frameInput =
      rawFrame === undefined ? { worldId, gameSec: state.lastGameSec ?? 0 } : rawFrame;
    const parsedFrame = parseFrame(frameInput, false);
    if (!parsedFrame.ok) return parsedFrame;
    if (parsedFrame.worldId !== null && parsedFrame.worldId !== worldId) {
      return fail('cross_world_identity');
    }

    const sortedKeys = Array.from(uniqueKeys).sort(compareCodePoint);
    const outSubjects = [];
    for (let i = 0; i < sortedKeys.length; i += 1) {
      const k = sortedKeys[i];
      const info = inspectInternal(k, parsedFrame, {}, false);
      if (info === null) continue;
      if (info.ok === false) return info;
      if (
        info.baseTags.some((t) => PRIVATE_TAGS.has(t)) ||
        (hasOwn(info.values, 'visible') && info.values.visible <= 0) ||
        (hasOwn(info.values, 'loaded') && info.values.loaded <= 0)
      ) {
        continue;
      }

      const visibleTags = [];
      for (let t = 0; t < info.tags.length; t += 1) {
        const tag = info.tags[t];
        if (!PRIVATE_TAGS.has(tag) && publicTags.has(tag)) visibleTags.push(tag);
      }

      const visibleValues = {};
      const vKeys = Object.keys(info.values).sort(compareCodePoint);
      for (let v = 0; v < vKeys.length; v += 1) {
        const vk = vKeys[v];
        if (!publicValueFields.has(vk)) continue;
        Object.defineProperty(visibleValues, vk, {
          value: info.values[vk],
          enumerable: true,
          writable: true,
          configurable: true,
        });
      }

      outSubjects.push(
        Object.freeze({
          key: k,
          tags: Object.freeze(visibleTags),
          values: Object.freeze(visibleValues),
        })
      );
    }

    return Object.freeze({
      version: WORLD_SYSTEMS_VERSION,
      worldId,
      revision: state.revision,
      subjects: Object.freeze(outSubjects),
    });
  }

  function snapshot() {
    if (disposed) return fail('disposed');
    if (busy) return fail('busy');

    const rows = [];
    for (const map of state.rowsByTarget.values()) {
      for (const row of map.values()) rows.push(row);
    }
    rows.sort(compareRow);

    const pending = state.pending.slice().sort(comparePendingForSnapshot);
    const pendingIntents = state.queuedIntents.slice().sort(compareIntents);
    const pendingCommitted = state.pendingCommitted.slice().sort(comparePendingCommitted);

    const watermarks = {};
    const wmKeys = Array.from(state.watermarks.keys()).sort(compareCodePoint);
    for (let i = 0; i < wmKeys.length; i += 1) {
      const stream = wmKeys[i];
      const wm = state.watermarks.get(stream);
      const ahead = Array.from(wm.ahead).sort((a, b) => a - b);
      Object.defineProperty(watermarks, stream, {
        value: Object.freeze({
          contiguousSeq: wm.contiguousSeq,
          compactedSeq: wm.compactedSeq,
          ahead: Object.freeze(ahead),
          lastGameSec: wm.lastGameSec,
        }),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }

    const receipts = Array.from(state.receipts.values()).sort((a, b) =>
      compareCodePoint(a.eventId, b.eventId)
    );

    const regionMap = new Map();
    for (const tk of state.rowsByTarget.keys()) {
      const rk = resolveRegionKey(tk);
      if (!rk) continue;
      let list = regionMap.get(rk);
      if (!list) {
        list = [];
        regionMap.set(rk, list);
      }
      list.push(tk);
    }
    const regions = {};
    const regKeys = Array.from(regionMap.keys()).sort(compareCodePoint);
    for (let i = 0; i < regKeys.length; i += 1) {
      const rk = regKeys[i];
      const list = regionMap.get(rk).sort(compareCodePoint);
      Object.defineProperty(regions, rk, {
        value: Object.freeze(list),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }

    return Object.freeze({
      version: WORLD_SYSTEMS_VERSION,
      worldId,
      revision: state.revision,
      clock: Object.freeze({
        gameSec: state.lastGameSec,
        tick: state.lastTick,
        simMs: state.lastSimMs,
      }),
      rows: Object.freeze(rows),
      pending: Object.freeze(pending),
      pendingIntents: Object.freeze(pendingIntents),
      pendingCommitted: Object.freeze(pendingCommitted),
      watermarks: Object.freeze(watermarks),
      receipts: Object.freeze(receipts),
      regions: Object.freeze(regions),
    });
  }

  function prepare(rawSnapshot) {
    if (disposed) return fail('disposed');
    if (busy) return fail('busy');
    if (authority === 'guest') return fail('guest_read_only');

    const parsed = parseSnapshotIntoState(rawSnapshot, {
      expectedWorldId: worldId,
      statuses,
      limits,
      consumptionRules,
    });
    if (!parsed.ok) return parsed;

    const preparedEpoch = stateEpoch;
    const stagedState = parsed.state;
    let status = 'prepared'; // 'prepared' | 'applied' | 'rolled_back'
    let beforeState = null;

    function apply() {
      if (disposed) return fail('disposed');
      if (busy) return fail('busy');
      if (status !== 'prepared') return fail('invalid_prepare_state');
      if (stateEpoch !== preparedEpoch) return fail('stale_prepare');
      beforeState = cloneInternalState(state);
      state = cloneInternalState(stagedState);
      stateEpoch += 1;
      lastCueError = null;
      status = 'applied';
      return Object.freeze({ ok: true });
    }

    function rollback() {
      if (status !== 'applied') {
        status = 'rolled_back';
        beforeState = null;
        return Object.freeze({ ok: true });
      }
      if (disposed) return fail('disposed');
      if (busy) return fail('busy');
      state = beforeState;
      beforeState = null;
      stateEpoch += 1;
      status = 'rolled_back';
      return Object.freeze({ ok: true });
    }

    return Object.freeze({ ok: true, apply, rollback });
  }

  function dispose() {
    if (disposed) return Object.freeze({ ok: true, disposed: true });
    if (busy) {
      disposeRequested = true;
      return Object.freeze({ ok: true, deferred: true });
    }
    performDispose();
    return Object.freeze({ ok: true, disposed: true });
  }

  return Object.freeze({
    accept,
    advance,
    inspect,
    snapshot,
    prepare,
    view,
    dispose,
    get worldId() {
      return worldId;
    },
    get authority() {
      return authority;
    },
    get revision() {
      return state.revision;
    },
    get disposed() {
      return disposed;
    },
    get lastCueError() {
      return lastCueError;
    },
  });
}
