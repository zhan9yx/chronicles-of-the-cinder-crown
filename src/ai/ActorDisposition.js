/**
 * @file src/ai/ActorDisposition.js
 * Pure, deterministic, entity-reference-free actor disposition synthesis for
 * Turn 20 (docs/TURN20_SEED_AND_NPC_AI_PLAN.md section 3.3).
 *
 * `decisionSelf({ base, effective, known, frame })` produces a single frozen
 * 4-key subject `{ key, kind, tags, values }` matching `DecisionPolicy`'s
 * existing subject whitelist, or a frozen `{ ok: false, reason }` rejection.
 *
 * Layering order (lowest to highest precedence):
 * 1. Neutral defaults from `DecisionPolicy.deriveActorValues`.
 * 2. Optional `base.family` baseline (pure ecology/species descriptor).
 * 3. Optional `base.professionId` baseline (grounded settlement craft/role).
 * 4. Optional `base.temperamentTag` profile (via `deriveActorValues`).
 * 5. Optional `base.values` (explicit baseline numeric values).
 * 6. Optional `base.overrides` (explicit individual numeric overrides).
 * 7. Optional `effective` (already-synthesized `systems.inspect` projection
 *    or 4-key subject for the exact same subject; overlaid verbatim without
 *    ever re-applying temperature, meal, or combat status effects).
 * 8. Canonical clamping: `boldness`, `sociability`, `hunger`, `morale` in
 *    `[0, 1]`; `coldExposure`, `heatExposure` in `[0, 2]` (when present);
 *    `intelligence` in `[0, 30]`.
 * 9. Short-term mood modifiers (`tension`, `trust`, `fear` in `(0, 1]`)
 *    derived strictly from recent valid (non-expired, non-future) `known`
 *    facts decayed by absolute seconds `frame.gameSec - entry.observedAt`,
 *    replacing any inherited mood fields so they never stick or accumulate
 *    per frame. Omitted when 0 (or when `known` is omitted/empty/expired).
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js imports,
 *   zero RNG draws, zero input mutation.
 * - Strict pure-data validation using own enumerable data descriptors only
 *   (never invokes getters); rejects dangerous keys, non-finite numbers,
 *   sparse or oversized lists, deep/cyclic structures, and cross-world or
 *   mismatched-subject inputs.
 */

import { CANONICAL_DAY_PHASES } from '../time/CalendarRules.js';
import { subjectKey } from '../domain/world/WorldContext.js';
import { deriveActorValues } from './DecisionPolicy.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_PHASES = new Set(CANONICAL_DAY_PHASES);
const CIRCADIAN_TAGS = new Set(['diurnal', 'nocturnal', 'crepuscular']);
const VALID_DIURNAL_TYPES = new Set(['diurnal', 'nocturnal', 'crepuscular', 'tireless']);
const VALID_SOCIAL_TYPES = new Set(['camp', 'pack', 'herd', 'solitary', 'colony', 'domestic']);
const DERIVED_MOOD_FIELDS = new Set(['tension', 'trust', 'fear']);

const INPUT_ALLOWED_KEYS = new Set(['base', 'effective', 'known', 'frame']);
const SUBJECT_KEYS = ['key', 'kind', 'tags', 'values'];
const BASE_ALLOWED_KEYS = new Set([
  'key',
  'worldId',
  'id',
  'kind',
  'tags',
  'values',
  'temperamentTag',
  'professionId',
  'family',
  'overrides',
]);
const FAMILY_ALLOWED_KEYS = new Set([
  'social',
  'diurnalType',
  'int',
  'intelligence',
  'fearless',
  'eats',
  'canSignal',
  'canParley',
]);
const EFFECTIVE_ALLOWED_KEYS = new Set([
  'key',
  'kind',
  'tags',
  'values',
  'active',
  'subject',
  'environment',
  'revision',
  'gameSec',
]);
const KNOWN_ALLOWED_KEYS = new Set([
  'key',
  'observedAt',
  'expiresAt',
  'kind',
  'verb',
  'eventId',
  'sourceKey',
  'targetKey',
  'actorId',
  'role',
  'outcome',
  'relation',
  'valence',
  'weight',
  'visible',
  'tags',
]);
const KNOWN_STRING_FIELDS = new Set([
  'kind',
  'verb',
  'eventId',
  'sourceKey',
  'targetKey',
  'actorId',
  'role',
  'outcome',
  'relation',
]);
const KNOWN_CANONICAL_KEY_FIELDS = new Set(['key', 'sourceKey', 'targetKey']);
const HEARSAY_ROLES = new Set(['hearsay', 'rumor', 'secondhand']);
const TEMPERAMENT_FIELDS = ['intelligence', 'morale', 'boldness', 'sociability'];

const SOCIAL_SOCIABILITY = Object.freeze({
  pack: 0.6,
  herd: 0.55,
  camp: 0.6,
  colony: 0.65,
  domestic: 0.65,
  solitary: 0.4,
});

const PROFESSION_PROFILES = Object.freeze({
  miller: Object.freeze({ intelligence: 10, morale: 0.54, boldness: 0.48, sociability: 0.52 }),
  stone_oven_baker: Object.freeze({ intelligence: 10, morale: 0.56, boldness: 0.46, sociability: 0.58 }),
  vegetable_grower: Object.freeze({ intelligence: 10, morale: 0.5, boldness: 0.44, sociability: 0.48 }),
  orchard_grower: Object.freeze({ intelligence: 10, morale: 0.54, boldness: 0.48, sociability: 0.52 }),
  plant_dyer: Object.freeze({ intelligence: 11, morale: 0.52, boldness: 0.45, sociability: 0.5 }),
  retired_tailor: Object.freeze({ intelligence: 11, morale: 0.54, boldness: 0.4, sociability: 0.56 }),
  apprentice_tailor: Object.freeze({ intelligence: 10, morale: 0.52, boldness: 0.46, sociability: 0.54 }),
  salt_worker: Object.freeze({ intelligence: 10, morale: 0.5, boldness: 0.54, sociability: 0.46 }),
  ferry_boatman: Object.freeze({ intelligence: 10, morale: 0.56, boldness: 0.56, sociability: 0.54 }),
  caravan_drover: Object.freeze({ intelligence: 10, morale: 0.56, boldness: 0.6, sociability: 0.52 }),
  blacksmith: Object.freeze({ intelligence: 10, morale: 0.58, boldness: 0.62, sociability: 0.48 }),
  beast_healer: Object.freeze({ intelligence: 11, morale: 0.56, boldness: 0.52, sociability: 0.58 }),
  herbalist: Object.freeze({ intelligence: 12, morale: 0.54, boldness: 0.46, sociability: 0.46 }),
  tavern_keeper: Object.freeze({ intelligence: 10, morale: 0.6, boldness: 0.54, sociability: 0.72 }),
  brewer: Object.freeze({ intelligence: 10, morale: 0.56, boldness: 0.5, sociability: 0.6 }),
  forest_hunter: Object.freeze({ intelligence: 10, morale: 0.56, boldness: 0.64, sociability: 0.4 }),
  stonemason: Object.freeze({ intelligence: 10, morale: 0.56, boldness: 0.6, sociability: 0.46 }),
  clock_tinker: Object.freeze({ intelligence: 12, morale: 0.54, boldness: 0.45, sociability: 0.44 }),
  guard: Object.freeze({ intelligence: 10, morale: 0.6, boldness: 0.66, sociability: 0.5 }),
  merchant: Object.freeze({ intelligence: 11, morale: 0.56, boldness: 0.48, sociability: 0.64 }),
});

const NEUTRAL_BASELINE = Object.freeze(deriveActorValues());

const MAX_TAGS = 128;
const MAX_VALUE_KEYS = 128;
const MAX_KNOWN_INPUT = 256;
const MAX_ACTIVE_KNOWN = 32;
const MAX_ACTIVE_EFFECTS = 128;
const MAX_RECORD_KEYS = 256;
const MAX_ARRAY_LEN = 256;
const MAX_JSON_DEPTH = 16;
const MAX_LABEL_LEN = 256;
const MAX_KEY_LEN = 2048;

const MEMORY_HALF_LIFE_SEC = 1800;
const HEARSAY_WEIGHT_SCALE = 0.4;
const MOOD_EPSILON = 1e-12;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const cleanZero = (v) => (v === 0 ? 0 : v);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const clamp01 = (v) => clamp(v, 0, 1);
const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const isNonNegativeFinite = (v) => isFiniteNumber(v) && v >= 0;
const isNonEmptyTrimmed = (v, maxLen = MAX_KEY_LEN) =>
  typeof v === 'string' && v.length > 0 && v.length <= maxLen && v.trim() === v;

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

function inspectPlainRecord(value, maxKeys = MAX_RECORD_KEYS) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return null;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  return keys;
}

function inspectDenseArray(value, maxLen) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    return { ok: false, reason: 'invalid' };
  }
  if (value.length > maxLen) return { ok: false, reason: 'oversized' };
  if (Reflect.ownKeys(value).length !== value.length + 1) {
    return { ok: false, reason: 'invalid' };
  }
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return { ok: false, reason: 'invalid' };
    }
  }
  return { ok: true };
}

function isPureJson(value, depth, seen) {
  if (value === null) return true;
  const t = typeof value;
  if (t === 'string') return value.length <= MAX_KEY_LEN;
  if (t === 'boolean') return true;
  if (t === 'number') return Number.isFinite(value);
  if (t !== 'object' || depth > MAX_JSON_DEPTH || seen.has(value)) return false;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!inspectDenseArray(value, MAX_ARRAY_LEN).ok) return false;
      for (let i = 0; i < value.length; i += 1) {
        if (!isPureJson(value[i], depth + 1, seen)) return false;
      }
      return true;
    }
    const keys = inspectPlainRecord(value, MAX_RECORD_KEYS);
    if (!keys) return false;
    for (let i = 0; i < keys.length; i += 1) {
      if (!isPureJson(value[keys[i]], depth + 1, seen)) return false;
    }
    return true;
  } finally {
    seen.delete(value);
  }
}

function parseCanonicalSubjectKey(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw.length > MAX_KEY_LEN) return null;
  if (raw[0] !== '[' || raw[raw.length - 1] !== ']') return null;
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

function parseStringTags(raw, invalidReason, oversizedReason) {
  const arrCheck = inspectDenseArray(raw, MAX_TAGS);
  if (!arrCheck.ok) {
    return fail(arrCheck.reason === 'oversized' ? oversizedReason : invalidReason);
  }
  const set = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    if (!isNonEmptyTrimmed(raw[i], MAX_LABEL_LEN)) return fail(invalidReason);
    set.add(raw[i]);
  }
  return { ok: true, tags: [...set].sort(compareCodePoint) };
}

function parseNumericMap(raw, invalidReason, oversizedReason) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return fail(invalidReason);
  const proto = Object.getPrototypeOf(raw);
  if (proto !== Object.prototype && proto !== null) return fail(invalidReason);
  const rawKeys = Reflect.ownKeys(raw);
  if (rawKeys.length > MAX_VALUE_KEYS) return fail(oversizedReason);
  const keys = new Array(rawKeys.length);
  for (let i = 0; i < rawKeys.length; i += 1) {
    const k = rawKeys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k) || hasOwn(Object.prototype, k)) {
      return fail(invalidReason);
    }
    if (!isNonEmptyTrimmed(k, MAX_LABEL_LEN)) return fail(invalidReason);
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail(invalidReason);
    if (!isFiniteNumber(desc.value)) return fail(invalidReason);
    keys[i] = k;
  }
  keys.sort(compareCodePoint);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    Object.defineProperty(out, k, {
      value: cleanZero(raw[k]),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return { ok: true, values: out };
}

function hasExactKeys(keys, expected) {
  if (keys.length !== expected.length) return false;
  const set = new Set(keys);
  for (let i = 0; i < expected.length; i += 1) {
    if (!set.has(expected[i])) return false;
  }
  return true;
}

function sameStringList(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function sameNumericMap(a, b) {
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (let i = 0; i < ka.length; i += 1) {
    if (ka[i] !== kb[i] || !Object.is(a[ka[i]], b[kb[i]])) return false;
  }
  return true;
}

function parseFamily(raw) {
  const keys = inspectPlainRecord(raw, FAMILY_ALLOWED_KEYS.size);
  if (!keys) return fail('invalid_family');
  for (let i = 0; i < keys.length; i += 1) {
    if (!FAMILY_ALLOWED_KEYS.has(keys[i])) return fail('invalid_family');
  }
  const values = {};
  let social = null;
  let diurnalType = null;
  let fearless = false;
  let canSignal = false;
  let canParley = false;

  if (hasOwn(raw, 'social') && raw.social !== undefined) {
    if (typeof raw.social !== 'string' || !VALID_SOCIAL_TYPES.has(raw.social)) {
      return fail('invalid_family');
    }
    social = raw.social;
    values.sociability = SOCIAL_SOCIABILITY[social];
  }
  if (hasOwn(raw, 'diurnalType') && raw.diurnalType !== undefined) {
    if (typeof raw.diurnalType !== 'string' || !VALID_DIURNAL_TYPES.has(raw.diurnalType)) {
      return fail('invalid_family');
    }
    diurnalType = raw.diurnalType;
  }
  const hasInt = hasOwn(raw, 'int') && raw.int !== undefined;
  const hasIntelligence = hasOwn(raw, 'intelligence') && raw.intelligence !== undefined;
  if (hasInt && !isFiniteNumber(raw.int)) return fail('invalid_family');
  if (hasIntelligence && !isFiniteNumber(raw.intelligence)) return fail('invalid_family');
  if (hasInt && hasIntelligence && cleanZero(raw.int) !== cleanZero(raw.intelligence)) {
    return fail('invalid_family');
  }
  if (hasInt) values.intelligence = cleanZero(raw.int);
  else if (hasIntelligence) values.intelligence = cleanZero(raw.intelligence);

  if (hasOwn(raw, 'fearless') && raw.fearless !== undefined) {
    if (typeof raw.fearless !== 'boolean') return fail('invalid_family');
    fearless = raw.fearless;
    if (fearless) values.boldness = 0.95;
  }
  if (hasOwn(raw, 'eats') && raw.eats !== undefined) {
    if (typeof raw.eats !== 'boolean') return fail('invalid_family');
    if (!raw.eats) values.hunger = 0;
  }
  if (hasOwn(raw, 'canSignal') && raw.canSignal !== undefined) {
    if (typeof raw.canSignal !== 'boolean') return fail('invalid_family');
    canSignal = raw.canSignal;
  }
  if (hasOwn(raw, 'canParley') && raw.canParley !== undefined) {
    if (typeof raw.canParley !== 'boolean') return fail('invalid_family');
    canParley = raw.canParley;
  }
  return { ok: true, values, social, diurnalType, fearless, canSignal, canParley };
}

function parseBase(raw) {
  const keys = inspectPlainRecord(raw, BASE_ALLOWED_KEYS.size);
  if (!keys) return fail('invalid_base');
  for (let i = 0; i < keys.length; i += 1) {
    if (!BASE_ALLOWED_KEYS.has(keys[i])) return fail('invalid_base');
  }

  let key;
  let worldId;
  let kind;
  let id;

  if (hasOwn(raw, 'key') && raw.key !== undefined) {
    const parsedKey = parseCanonicalSubjectKey(raw.key);
    if (!parsedKey) return fail('invalid_subject_key');
    if (hasOwn(raw, 'worldId') && raw.worldId !== undefined && raw.worldId !== parsedKey.worldId) {
      return fail('invalid_base');
    }
    if (hasOwn(raw, 'kind') && raw.kind !== undefined && raw.kind !== parsedKey.kind) {
      return fail('invalid_base');
    }
    if (hasOwn(raw, 'id') && raw.id !== undefined && raw.id !== parsedKey.id) {
      return fail('invalid_base');
    }
    key = raw.key;
    worldId = parsedKey.worldId;
    kind = parsedKey.kind;
    id = parsedKey.id;
  } else {
    if (!hasOwn(raw, 'id') || !isNonEmptyTrimmed(raw.id)) return fail('invalid_base');
    id = raw.id;
    worldId = hasOwn(raw, 'worldId') && raw.worldId !== undefined ? raw.worldId : 'local';
    if (!isNonEmptyTrimmed(worldId)) return fail('invalid_world_id');
    kind = hasOwn(raw, 'kind') && raw.kind !== undefined ? raw.kind : 'actor';
    if (!isNonEmptyTrimmed(kind, MAX_LABEL_LEN)) return fail('invalid_base');
    const encoded = subjectKey({ worldId, kind, id });
    if (typeof encoded !== 'string') return encoded;
    key = encoded;
  }

  let tags = [];
  if (hasOwn(raw, 'tags') && raw.tags !== undefined) {
    const parsedTags = parseStringTags(raw.tags, 'invalid_tags', 'oversized_tags');
    if (!parsedTags.ok) return parsedTags;
    tags = parsedTags.tags;
  }

  let values = {};
  if (hasOwn(raw, 'values') && raw.values !== undefined) {
    const parsedValues = parseNumericMap(raw.values, 'invalid_values', 'oversized_values');
    if (!parsedValues.ok) return parsedValues;
    values = parsedValues.values;
  }

  let overrides = null;
  if (hasOwn(raw, 'overrides') && raw.overrides !== undefined && raw.overrides !== null) {
    const parsedOverrides = parseNumericMap(raw.overrides, 'invalid_overrides', 'oversized_values');
    if (!parsedOverrides.ok) return parsedOverrides;
    overrides = parsedOverrides.values;
  }

  let temperamentTag = null;
  if (hasOwn(raw, 'temperamentTag') && raw.temperamentTag !== undefined && raw.temperamentTag !== null) {
    if (!isNonEmptyTrimmed(raw.temperamentTag, MAX_LABEL_LEN)) return fail('invalid_base');
    temperamentTag = raw.temperamentTag;
  }

  let professionId = null;
  if (hasOwn(raw, 'professionId') && raw.professionId !== undefined && raw.professionId !== null) {
    if (!isNonEmptyTrimmed(raw.professionId, MAX_LABEL_LEN)) return fail('invalid_base');
    professionId = raw.professionId;
  }

  let family = null;
  if (hasOwn(raw, 'family') && raw.family !== undefined && raw.family !== null) {
    const parsedFamily = parseFamily(raw.family);
    if (!parsedFamily.ok) return parsedFamily;
    family = parsedFamily;
  }

  return { ok: true, key, worldId, kind, id, tags, values, overrides, temperamentTag, professionId, family };
}

function parseEffective(raw, base) {
  if (raw === undefined || raw === null) return { ok: true, effective: null };
  const keys = inspectPlainRecord(raw, EFFECTIVE_ALLOWED_KEYS.size);
  if (!keys) return fail('invalid_effective');
  for (let i = 0; i < keys.length; i += 1) {
    if (!EFFECTIVE_ALLOWED_KEYS.has(keys[i])) return fail('invalid_effective');
  }
  for (let i = 0; i < SUBJECT_KEYS.length; i += 1) {
    if (!hasOwn(raw, SUBJECT_KEYS[i])) return fail('invalid_effective');
  }
  const parsedKey = parseCanonicalSubjectKey(raw.key);
  if (!parsedKey || parsedKey.kind !== raw.kind) return fail('invalid_effective');
  if (parsedKey.worldId !== base.worldId) return fail('cross_world_identity');
  if (raw.key !== base.key || raw.kind !== base.kind) return fail('subject_mismatch');

  const parsedTags = parseStringTags(raw.tags, 'invalid_effective', 'oversized_tags');
  if (!parsedTags.ok) return parsedTags;
  const parsedValues = parseNumericMap(raw.values, 'invalid_effective', 'oversized_values');
  if (!parsedValues.ok) return parsedValues;

  if (hasOwn(raw, 'subject') && raw.subject !== undefined) {
    const subKeys = inspectPlainRecord(raw.subject, SUBJECT_KEYS.length);
    if (!subKeys || !hasExactKeys(subKeys, SUBJECT_KEYS)) return fail('invalid_effective');
    if (raw.subject.key !== raw.key || raw.subject.kind !== raw.kind) return fail('invalid_effective');
    const subTags = parseStringTags(raw.subject.tags, 'invalid_effective', 'oversized_tags');
    if (!subTags.ok) return subTags;
    const subValues = parseNumericMap(raw.subject.values, 'invalid_effective', 'oversized_values');
    if (!subValues.ok) return subValues;
    if (!sameStringList(subTags.tags, parsedTags.tags) || !sameNumericMap(subValues.values, parsedValues.values)) {
      return fail('invalid_effective');
    }
  }
  if (hasOwn(raw, 'active') && raw.active !== undefined) {
    const actCheck = inspectDenseArray(raw.active, MAX_ACTIVE_EFFECTS);
    if (!actCheck.ok) {
      return fail(actCheck.reason === 'oversized' ? 'oversized_effective' : 'invalid_effective');
    }
    for (let i = 0; i < raw.active.length; i += 1) {
      const row = raw.active[i];
      if (!inspectPlainRecord(row, MAX_RECORD_KEYS) || !isPureJson(row, 0, new Set())) {
        return fail('invalid_effective');
      }
    }
  }
  if (hasOwn(raw, 'environment') && raw.environment !== undefined && raw.environment !== null) {
    if (!inspectPlainRecord(raw.environment, MAX_RECORD_KEYS) || !isPureJson(raw.environment, 0, new Set())) {
      return fail('invalid_effective');
    }
  }
  if (hasOwn(raw, 'revision') && raw.revision !== undefined) {
    if (!Number.isSafeInteger(raw.revision) || raw.revision < 0) return fail('invalid_effective');
  }
  if (hasOwn(raw, 'gameSec') && raw.gameSec !== undefined) {
    if (!isNonNegativeFinite(raw.gameSec)) return fail('invalid_effective');
  }

  return { ok: true, effective: { tags: parsedTags.tags, values: parsedValues.values } };
}

function parseFrame(raw, worldId) {
  const keys = inspectPlainRecord(raw, MAX_RECORD_KEYS);
  if (!keys || !isPureJson(raw, 0, new Set())) return fail('invalid_frame');
  if (!hasOwn(raw, 'gameSec') || !isNonNegativeFinite(raw.gameSec)) return fail('invalid_frame');
  if (hasOwn(raw, 'paused') && typeof raw.paused !== 'boolean') return fail('invalid_frame');
  if (hasOwn(raw, 'hour')) {
    if (!isFiniteNumber(raw.hour) || raw.hour < 0 || raw.hour >= 24) return fail('invalid_frame');
  }
  if (hasOwn(raw, 'phase')) {
    if (typeof raw.phase !== 'string' || !VALID_PHASES.has(raw.phase)) return fail('invalid_frame');
  }
  if (hasOwn(raw, 'worldId')) {
    if (!isNonEmptyTrimmed(raw.worldId)) return fail('invalid_frame');
    if (raw.worldId !== worldId) return fail('cross_world_identity');
  }
  return { ok: true, gameSec: cleanZero(raw.gameSec) };
}

function parseKnownRecord(raw, worldId) {
  const keys = inspectPlainRecord(raw, KNOWN_ALLOWED_KEYS.size);
  if (!keys) return fail('invalid_known_record');
  for (let i = 0; i < keys.length; i += 1) {
    if (!KNOWN_ALLOWED_KEYS.has(keys[i])) return fail('invalid_known_record');
  }
  if (!hasOwn(raw, 'key') || !hasOwn(raw, 'observedAt') || !hasOwn(raw, 'expiresAt')) {
    return fail('invalid_known_record');
  }
  if (!isNonEmptyTrimmed(raw.key)) return fail('invalid_known_record');
  if (!isNonNegativeFinite(raw.observedAt)) return fail('invalid_known_record');
  if (raw.expiresAt !== null && (!isNonNegativeFinite(raw.expiresAt) || raw.expiresAt < raw.observedAt)) {
    return fail('invalid_known_record');
  }

  const out = {
    key: raw.key,
    observedAt: cleanZero(raw.observedAt),
    expiresAt: raw.expiresAt === null ? null : cleanZero(raw.expiresAt),
  };
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (k === 'key' || k === 'observedAt' || k === 'expiresAt') continue;
    const v = raw[k];
    if (KNOWN_STRING_FIELDS.has(k)) {
      if (v === null) {
        if (k !== 'sourceKey' && k !== 'targetKey' && k !== 'actorId') {
          return fail('invalid_known_record');
        }
        out[k] = null;
      } else if (isNonEmptyTrimmed(v)) {
        out[k] = v;
      } else {
        return fail('invalid_known_record');
      }
    } else if (k === 'valence') {
      if (!isFiniteNumber(v)) return fail('invalid_known_record');
      out.valence = cleanZero(clamp(v, -1, 1));
    } else if (k === 'weight') {
      if (!isNonNegativeFinite(v)) return fail('invalid_known_record');
      out.weight = cleanZero(clamp(v, 0, 2));
    } else if (k === 'visible') {
      if (typeof v !== 'boolean') return fail('invalid_known_record');
      out.visible = v;
    } else if (k === 'tags') {
      const parsedTags = parseStringTags(v, 'invalid_known_record', 'oversized_tags');
      if (!parsedTags.ok) return parsedTags;
      out.tags = parsedTags.tags;
    }
  }

  for (const field of KNOWN_CANONICAL_KEY_FIELDS) {
    const val = out[field];
    if (typeof val !== 'string') continue;
    const parsedKey = parseCanonicalSubjectKey(val);
    if (parsedKey && parsedKey.worldId !== worldId) {
      return fail('cross_world_identity');
    }
  }
  return { ok: true, entry: out };
}

function compareKnown(a, b) {
  return (
    a.observedAt - b.observedAt ||
    compareCodePoint(a.key, b.key) ||
    compareCodePoint(a.eventId ?? '', b.eventId ?? '') ||
    compareCodePoint(a.kind ?? '', b.kind ?? '') ||
    compareCodePoint(a.role ?? '', b.role ?? '') ||
    compareCodePoint(a.outcome ?? '', b.outcome ?? '') ||
    compareCodePoint(a.targetKey ?? '', b.targetKey ?? '')
  );
}

function parseKnownList(raw, worldId) {
  if (raw === undefined) return { ok: true, list: [] };
  const arrCheck = inspectDenseArray(raw, MAX_KNOWN_INPUT);
  if (!arrCheck.ok) {
    return fail(arrCheck.reason === 'oversized' ? 'oversized_known' : 'invalid_known');
  }
  const seen = new Set();
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const parsed = parseKnownRecord(raw[i], worldId);
    if (!parsed.ok) return parsed;
    const entry = parsed.entry;
    if (entry.eventId !== undefined) {
      const dedupeKey = JSON.stringify([entry.key, entry.eventId, entry.role ?? '']);
      if (seen.has(dedupeKey)) return fail('duplicate_known_record');
      seen.add(dedupeKey);
    }
    out[i] = entry;
  }
  out.sort(compareKnown);
  return { ok: true, list: out };
}

function assignValuesWithoutDerivedMood(target, source) {
  const keys = Object.keys(source);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (DERIVED_MOOD_FIELDS.has(k)) continue;
    Object.defineProperty(target, k, {
      value: source[k],
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
}

function deriveShortTermMood(knownList, gameSec, fearless) {
  const active = [];
  for (let i = 0; i < knownList.length; i += 1) {
    const entry = knownList[i];
    if (entry.observedAt > gameSec) continue;
    if (entry.expiresAt !== null && gameSec >= entry.expiresAt) continue;
    active.push(entry);
  }
  if (active.length === 0) return { tension: 0, trust: 0, fear: 0 };

  const recent = active.length > MAX_ACTIVE_KNOWN
    ? active.slice(active.length - MAX_ACTIVE_KNOWN)
    : active;

  let rawTension = 0;
  let rawTrust = 0;
  let rawFear = 0;

  for (let i = 0; i < recent.length; i += 1) {
    const e = recent[i];
    const ageSec = gameSec - e.observedAt;
    const expDecay = Math.pow(0.5, ageSec / MEMORY_HALF_LIFE_SEC);
    const windowDecay =
      e.expiresAt !== null && e.expiresAt > e.observedAt
        ? (e.expiresAt - gameSec) / (e.expiresAt - e.observedAt)
        : 1;
    const roleScale = e.role !== undefined && HEARSAY_ROLES.has(e.role) ? HEARSAY_WEIGHT_SCALE : 1;
    const w = (e.weight ?? 1) * expDecay * windowDecay * roleScale;
    if (w <= MOOD_EPSILON) continue;

    if (e.valence !== undefined) {
      if (e.valence < 0) {
        rawTension += -e.valence * 0.45 * w;
        rawFear += -e.valence * 0.25 * w;
      } else if (e.valence > 0) {
        rawTrust += e.valence * 0.5 * w;
      }
      continue;
    }

    const { role, outcome, relation, kind } = e;
    if (outcome === 'reconciled' || kind === 'truce') {
      rawTension = Math.max(0, rawTension - 0.5 * w);
      rawFear = Math.max(0, rawFear - 0.5 * w);
      rawTrust += 0.25 * w;
      continue;
    }
    if (
      outcome === 'shared' ||
      outcome === 'helped' ||
      outcome === 'rescued' ||
      relation === 'ally' ||
      relation === 'cooperative' ||
      relation === 'friendly' ||
      kind === 'share' ||
      kind === 'help' ||
      kind === 'gift' ||
      kind === 'rescue'
    ) {
      rawTrust += 0.55 * w;
      continue;
    }
    if (role === 'winner' && (kind === 'ration_contest' || outcome === 'won')) {
      rawTrust += 0.15 * w;
      continue;
    }
    if (
      kind === 'assault' ||
      kind === 'assaulted' ||
      kind === 'attack' ||
      kind === 'combat' ||
      kind === 'majorCrime'
    ) {
      const direct = role === 'victim' || role === 'loser';
      rawTension += (direct ? 0.65 : 0.5) * w;
      rawFear += (direct ? 0.75 : 0.4) * w;
      continue;
    }
    if (
      kind === 'theft' ||
      kind === 'trespass' ||
      kind === 'crime' ||
      outcome === 'stolen' ||
      outcome === 'forced'
    ) {
      const direct = role === 'victim' || role === 'loser';
      rawTension += (direct ? 0.6 : 0.45) * w;
      rawFear += (direct ? 0.35 : 0.2) * w;
      continue;
    }
    if (role === 'loser' && (outcome === 'lost' || outcome === 'rejected' || kind === 'ration_contest')) {
      rawTension += 0.45 * w;
      rawFear += 0.2 * w;
      continue;
    }
    if (
      role === 'witness' &&
      (kind === 'ration_contest' || outcome === 'contested' || kind === 'threat' || kind === 'alarm')
    ) {
      rawTension += 0.4 * w;
      rawFear += 0.2 * w;
      continue;
    }
    if (relation === 'hostile' || outcome === 'hostile' || kind === 'threat' || kind === 'alarm') {
      rawTension += 0.5 * w;
      rawFear += 0.45 * w;
      continue;
    }
    if (relation === 'rival' || relation === 'wary') {
      rawTension += 0.3 * w;
      rawFear += 0.15 * w;
    }
  }

  const finish = (raw) => {
    const clamped = clamp01(raw);
    return clamped <= MOOD_EPSILON ? 0 : cleanZero(clamped);
  };
  return {
    tension: finish(rawTension),
    trust: finish(rawTrust),
    fear: fearless ? 0 : finish(rawFear),
  };
}

function hasAnyTag(tagSet, candidates) {
  for (const tag of candidates) {
    if (tagSet.has(tag)) return true;
  }
  return false;
}

/**
 * Builds a unified, frozen, entity-reference-free 4-key actor subject
 * `{ key, kind, tags, values }` by combining baseline defaults, optional
 * already-synthesized `effective` projection from `systems.inspect`, and
 * short-term mood modifiers decayed from recent valid `known` facts.
 *
 * Returns frozen `{ ok: false, reason }` on malformed or mismatched input
 * without throwing or mutating any argument.
 *
 * @param {object} input
 * @param {object} input.base Canonical 4-key subject or plain baseline descriptor.
 * @param {object | null} [input.effective] Optional same-subject `systems.inspect` projection or 4-key subject.
 * @param {ReadonlyArray<object>} [input.known] Optional bounded list of `DecisionPolicy` known records.
 * @param {object} [input.frame] Frame with non-negative finite `gameSec` (required when `known` is non-empty).
 * @returns {Readonly<{
 *   key: string,
 *   kind: string,
 *   tags: ReadonlyArray<string>,
 *   values: Readonly<Record<string, number>>
 * }> | Readonly<{ ok: false, reason: string }>}
 */
export function decisionSelf(input) {
  const keys = inspectPlainRecord(input, INPUT_ALLOWED_KEYS.size);
  if (!keys) return fail('invalid_input');
  for (let i = 0; i < keys.length; i += 1) {
    if (!INPUT_ALLOWED_KEYS.has(keys[i])) return fail('unknown_field');
  }
  if (!hasOwn(input, 'base')) return fail('invalid_base');

  const parsedBase = parseBase(input.base);
  if (!parsedBase.ok) return parsedBase;

  const parsedEffective = parseEffective(
    hasOwn(input, 'effective') ? input.effective : undefined,
    parsedBase,
  );
  if (!parsedEffective.ok) return parsedEffective;

  const parsedKnown = parseKnownList(
    hasOwn(input, 'known') ? input.known : undefined,
    parsedBase.worldId,
  );
  if (!parsedKnown.ok) return parsedKnown;

  const hasFrame = hasOwn(input, 'frame') && input.frame !== undefined;
  let gameSec = null;
  if (hasFrame) {
    const parsedFrame = parseFrame(input.frame, parsedBase.worldId);
    if (!parsedFrame.ok) return parsedFrame;
    gameSec = parsedFrame.gameSec;
  } else if (parsedKnown.list.length > 0) {
    return fail('invalid_frame');
  }

  const out = deriveActorValues();
  if (parsedBase.family) {
    assignValuesWithoutDerivedMood(out, parsedBase.family.values);
  }
  if (parsedBase.professionId !== null && hasOwn(PROFESSION_PROFILES, parsedBase.professionId)) {
    assignValuesWithoutDerivedMood(out, PROFESSION_PROFILES[parsedBase.professionId]);
  }
  if (parsedBase.temperamentTag !== null) {
    const withTemp = deriveActorValues({ temperamentTag: parsedBase.temperamentTag });
    const recognized = TEMPERAMENT_FIELDS.some((field) => withTemp[field] !== NEUTRAL_BASELINE[field]);
    if (recognized) {
      for (let i = 0; i < TEMPERAMENT_FIELDS.length; i += 1) {
        const field = TEMPERAMENT_FIELDS[i];
        out[field] = withTemp[field];
      }
    }
  }
  assignValuesWithoutDerivedMood(out, parsedBase.values);
  if (parsedBase.overrides !== null) {
    assignValuesWithoutDerivedMood(out, parsedBase.overrides);
  }
  if (parsedEffective.effective !== null) {
    assignValuesWithoutDerivedMood(out, parsedEffective.effective.values);
  }

  out.intelligence = cleanZero(clamp(out.intelligence, 0, 30));
  out.morale = cleanZero(clamp01(out.morale));
  out.hunger = cleanZero(clamp01(out.hunger));
  out.boldness = cleanZero(clamp01(out.boldness));
  out.sociability = cleanZero(clamp01(out.sociability));
  if (hasOwn(out, 'coldExposure')) {
    out.coldExposure = cleanZero(clamp(out.coldExposure, 0, 2));
  }
  if (hasOwn(out, 'heatExposure')) {
    out.heatExposure = cleanZero(clamp(out.heatExposure, 0, 2));
  }

  const tagSet = new Set(parsedBase.tags);
  if (parsedBase.family) {
    const fam = parsedBase.family;
    if (fam.diurnalType && CIRCADIAN_TAGS.has(fam.diurnalType) && !hasAnyTag(tagSet, CIRCADIAN_TAGS)) {
      tagSet.add(fam.diurnalType);
    }
    if (fam.social && !hasAnyTag(tagSet, VALID_SOCIAL_TYPES)) {
      tagSet.add(fam.social);
    }
    if (fam.fearless) tagSet.add('fearless');
    if (fam.canParley) tagSet.add('can_parley');
    if (fam.canSignal) tagSet.add('can_signal');
  }
  if (parsedEffective.effective !== null) {
    const effTags = parsedEffective.effective.tags;
    for (let i = 0; i < effTags.length; i += 1) {
      tagSet.add(effTags[i]);
    }
  }
  if (tagSet.size > MAX_TAGS) return fail('oversized_tags');

  if (parsedKnown.list.length > 0 && gameSec !== null) {
    const mood = deriveShortTermMood(parsedKnown.list, gameSec, tagSet.has('fearless'));
    if (mood.fear > 0) out.fear = mood.fear;
    if (mood.tension > 0) out.tension = mood.tension;
    if (mood.trust > 0) out.trust = mood.trust;
  }

  const sortedValueKeys = Object.keys(out).sort(compareCodePoint);
  if (sortedValueKeys.length > MAX_VALUE_KEYS) return fail('oversized_values');
  const frozenValues = {};
  for (let i = 0; i < sortedValueKeys.length; i += 1) {
    const vk = sortedValueKeys[i];
    Object.defineProperty(frozenValues, vk, {
      value: cleanZero(out[vk]),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  Object.freeze(frozenValues);

  const frozenTags = Object.freeze([...tagSet].sort(compareCodePoint));
  return Object.freeze({
    key: parsedBase.key,
    kind: parsedBase.kind,
    tags: frozenTags,
    values: frozenValues,
  });
}
