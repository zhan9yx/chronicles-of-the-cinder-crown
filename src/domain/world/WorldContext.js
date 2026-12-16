/**
 * @file src/domain/world/WorldContext.js
 * Canonical Turn 18 shared identity, frozen subject, world clock frame,
 * deterministic entity RNG sampling, and authoritative world fact primitives
 * (docs/UNIVERSAL_WORLD_FRAMEWORK_PLAN.md section 4.1).
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js dependencies.
 * - Pure-data validation using own enumerable data descriptors only (never invokes getters).
 * - Rejects non-finite numbers, dangerous prototype keys, malformed or cross-world identities.
 * - All five runtime exports return frozen `{ ok: false, reason }` on rejection without throwing.
 */

import { parseIdentityId } from '../../core/IdentityIds.js';
import {
  DEFAULT_CALENDAR_ID,
  deriveCalendarDate,
  deriveHourOfDayFloat,
} from '../../time/CalendarRules.js';
import { assertReadonlyWorldClock } from '../../time/WorldTimeAdapters.js';
import { WORLD_RNG_STREAM_NAMES } from '../../world/generation/WorldRngStreams.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const VALID_STREAM_NAMES = new Set(WORLD_RNG_STREAM_NAMES);
const SUBJECT_KEY_FIELDS = new Set(['worldId', 'kind', 'id']);
const SUBJECT_FIELDS = new Set(['worldId', 'kind', 'id', 'tags', 'values']);
const FRAME_FIELDS = new Set(['worldId', 'authority', 'clock', 'tick', 'simMs', 'round', 'paused']);
const FACT_FIELDS = new Set([
  'eventId',
  'type',
  'actorId',
  'sourceKey',
  'targetKey',
  'gameSec',
  'payload',
]);
const FACT_TYPE_PATTERN = /^[a-zA-Z0-9_][\w.:/-]*$/;
const MAX_JSON_DEPTH = 32;
const REJECT_TAG = Symbol('world_context_reject');

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function fail(reason) {
  return Object.freeze({ ok: false, reason });
}

function cloneErr(reason) {
  return { [REJECT_TAG]: reason };
}

function compareCodeUnit(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function isNonEmptyTrimmed(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value) {
  return (
    Array.isArray(value) &&
    Object.getPrototypeOf(value) === Array.prototype &&
    Reflect.ownKeys(value).length === value.length + 1
  );
}

function isValidWorldId(value) {
  if (!isNonEmptyTrimmed(value)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'world';
}

function isNonNegativeSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isNonNegativeFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function readAllowedFields(input, allowedKeys, invalidReason) {
  if (!isPlainRecord(input)) return fail(invalidReason);
  const out = {};
  const keys = Reflect.ownKeys(input);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    if (!allowedKeys.has(k)) return fail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(input, k);
    if (!desc) return fail(invalidReason);
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    out[k] = desc.value;
  }
  return out;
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
  if (!isValidWorldId(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) {
    return null;
  }
  if (JSON.stringify(parts) !== raw) return null;
  return { worldId, kind, id };
}

function clonePureJson(value, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return cloneErr('non_finite_number');
    return value === 0 ? 0 : value;
  }
  if (typeof value !== 'object') {
    return cloneErr('invalid_payload');
  }
  if (depth > MAX_JSON_DEPTH) {
    return cloneErr('payload_too_deep');
  }
  if (seen.has(value)) {
    return cloneErr('circular_payload');
  }

  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return cloneErr('invalid_payload');
      const arr = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, i);
        if (!desc) return cloneErr('invalid_payload');
        if (!hasOwn(desc, 'value')) return cloneErr('accessor_property');
        if (!desc.enumerable) return cloneErr('non_enumerable_property');
        const cloned = clonePureJson(desc.value, depth + 1, seen);
        if (cloned !== null && typeof cloned === 'object' && hasOwn(cloned, REJECT_TAG)) {
          return cloned;
        }
        arr[i] = cloned;
      }
      return Object.freeze(arr);
    }

    if (!isPlainRecord(value)) return cloneErr('invalid_payload');
    const ownKeys = Reflect.ownKeys(value);
    const entries = [];
    for (let i = 0; i < ownKeys.length; i += 1) {
      const k = ownKeys[i];
      if (typeof k !== 'string') return cloneErr('invalid_field_key');
      if (DANGEROUS_KEYS.has(k) || hasOwn(Object.prototype, k)) {
        return cloneErr('dangerous_property');
      }
      if (!isNonEmptyTrimmed(k)) return cloneErr('invalid_payload_key');
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc) return cloneErr('invalid_payload');
      if (!hasOwn(desc, 'value')) return cloneErr('accessor_property');
      if (!desc.enumerable) return cloneErr('non_enumerable_property');
      const cloned = clonePureJson(desc.value, depth + 1, seen);
      if (cloned !== null && typeof cloned === 'object' && hasOwn(cloned, REJECT_TAG)) {
        return cloned;
      }
      entries.push([k, cloned]);
    }

    entries.sort((a, b) => compareCodeUnit(a[0], b[0]));
    const out = {};
    for (let i = 0; i < entries.length; i += 1) {
      out[entries[i][0]] = entries[i][1];
    }
    return Object.freeze(out);
  } finally {
    seen.delete(value);
  }
}

function readOwnClockField(obj, key) {
  if (!isPlainRecord(obj)) return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !hasOwn(desc, 'value')) return undefined;
  return desc.value;
}

/**
 * Encodes a canonical world-scoped subject key as `JSON.stringify([worldId, kind, id])`.
 * Separator characters inside any segment remain collision-free under JSON array encoding.
 * Nested identities (such as cells or host ports) must be JSON-array-encoded strings in `id`.
 *
 * @param {object} input
 * @param {string} input.worldId
 * @param {string} input.kind
 * @param {string} input.id
 * @returns {string | Readonly<{ ok: false, reason: string }>}
 */
export function subjectKey(input) {
  const fields = readAllowedFields(input, SUBJECT_KEY_FIELDS, 'invalid_subject_key_input');
  if (fields.ok === false) return fields;
  const { worldId, kind, id } = fields;
  if (!isValidWorldId(worldId)) return fail('invalid_world_id');
  if (!isNonEmptyTrimmed(kind)) return fail('invalid_kind');
  if (!isNonEmptyTrimmed(id)) return fail('invalid_id');
  return JSON.stringify([worldId, kind, id]);
}

/**
 * Builds a frozen, pure subject snapshot `{ key, kind, tags, values }`.
 * `tags` are deduplicated and sorted by code unit; `values` maps safe field names
 * to finite numbers with keys sorted by code unit and `-0` normalized to `0`.
 *
 * @param {object} input
 * @param {string} input.worldId
 * @param {string} input.kind
 * @param {string} input.id
 * @param {ReadonlyArray<string>} [input.tags]
 * @param {Record<string, number>} [input.values]
 * @returns {Readonly<{
 *   key: string,
 *   kind: string,
 *   tags: ReadonlyArray<string>,
 *   values: Readonly<Record<string, number>>
 * }> | Readonly<{ ok: false, reason: string }>}
 */
export function subject(input) {
  const fields = readAllowedFields(input, SUBJECT_FIELDS, 'invalid_subject_input');
  if (fields.ok === false) return fields;

  const key = subjectKey({
    worldId: fields.worldId,
    kind: fields.kind,
    id: fields.id,
  });
  if (typeof key !== 'string') return key;

  let cleanTags;
  if (fields.tags === undefined) {
    cleanTags = Object.freeze([]);
  } else {
    if (!isDensePlainArray(fields.tags)) return fail('invalid_tags');
    const tagSet = new Set();
    for (let i = 0; i < fields.tags.length; i += 1) {
      const desc = Object.getOwnPropertyDescriptor(fields.tags, i);
      if (!desc) return fail('invalid_tags');
      if (!hasOwn(desc, 'value')) return fail('accessor_property');
      if (!desc.enumerable) return fail('non_enumerable_property');
      if (!isNonEmptyTrimmed(desc.value)) return fail('invalid_tags');
      tagSet.add(desc.value);
    }
    cleanTags = Object.freeze(Array.from(tagSet).sort(compareCodeUnit));
  }

  let cleanValues;
  if (fields.values === undefined) {
    cleanValues = Object.freeze({});
  } else {
    if (!isPlainRecord(fields.values)) return fail('invalid_values');
    const ownKeys = Reflect.ownKeys(fields.values);
    const entries = [];
    for (let i = 0; i < ownKeys.length; i += 1) {
      const k = ownKeys[i];
      if (typeof k !== 'string') return fail('invalid_field_key');
      if (DANGEROUS_KEYS.has(k) || hasOwn(Object.prototype, k)) {
        return fail('dangerous_property');
      }
      if (!isNonEmptyTrimmed(k)) return fail('invalid_value_key');
      const desc = Object.getOwnPropertyDescriptor(fields.values, k);
      if (!desc) return fail('invalid_values');
      if (!hasOwn(desc, 'value')) return fail('accessor_property');
      if (!desc.enumerable) return fail('non_enumerable_property');
      if (typeof desc.value !== 'number' || !Number.isFinite(desc.value)) {
        return fail('invalid_values');
      }
      entries.push([k, desc.value === 0 ? 0 : desc.value]);
    }
    entries.sort((a, b) => compareCodeUnit(a[0], b[0]));
    const valuesObj = {};
    for (let i = 0; i < entries.length; i += 1) {
      valuesObj[entries[i][0]] = entries[i][1];
    }
    cleanValues = Object.freeze(valuesObj);
  }

  return Object.freeze({
    key,
    kind: fields.kind,
    tags: cleanTags,
    values: cleanValues,
  });
}

/**
 * Reads an immutable canonical frame snapshot from an existing authoritative or
 * read-only `WorldClock` without mutating or advancing the clock.
 *
 * When `paused` is explicitly passed as a boolean, that caller-adjudicated flag is
 * preserved (matching `SessionFrame` during `combat_freeze`); when omitted, it is
 * read from `clock.isPaused()` (defaulting to `false` if absent).
 *
 * @param {object} input
 * @param {string} input.worldId
 * @param {'solo' | 'host' | 'guest'} input.authority
 * @param {object} input.clock
 * @param {number} input.tick
 * @param {number} input.simMs
 * @param {number | null} [input.round=0]
 * @param {boolean} [input.paused]
 * @returns {Readonly<{
 *   worldId: string,
 *   authority: 'solo' | 'host' | 'guest',
 *   tick: number,
 *   gameSec: number,
 *   simMs: number,
 *   round: number | null,
 *   paused: boolean,
 *   phase: string,
 *   hour: number
 * }> | Readonly<{ ok: false, reason: string }>}
 */
export function readFrame(input) {
  const fields = readAllowedFields(input, FRAME_FIELDS, 'invalid_frame_input');
  if (fields.ok === false) return fields;

  const { worldId, authority, clock, tick, simMs, round, paused } = fields;
  if (!isValidWorldId(worldId)) return fail('invalid_world_id');
  if (typeof authority !== 'string' || !VALID_AUTHORITIES.has(authority)) {
    return fail('invalid_authority');
  }
  if (!isNonNegativeSafeInt(tick)) return fail('invalid_tick');
  if (!isNonNegativeFinite(simMs)) return fail('invalid_sim_ms');

  let normalizedRound;
  if (round === undefined) {
    normalizedRound = 0;
  } else if (round === null) {
    normalizedRound = null;
  } else if (isNonNegativeSafeInt(round)) {
    normalizedRound = round === 0 ? 0 : round;
  } else {
    return fail('invalid_round');
  }

  if (paused !== undefined && typeof paused !== 'boolean') {
    return fail('invalid_paused');
  }

  try {
    assertReadonlyWorldClock(clock, 'clock');
  } catch {
    return fail('invalid_clock');
  }

  let state;
  let date;
  let rawTotalSec;
  let clockPaused = false;
  try {
    state = clock.getState();
    date = clock.getCalendarDate();
    rawTotalSec = clock.getTotalGameSeconds();
    if (paused === undefined && typeof clock.isPaused === 'function') {
      const rawPaused = clock.isPaused();
      if (typeof rawPaused !== 'boolean') return fail('invalid_clock_state');
      clockPaused = rawPaused;
    }
  } catch {
    return fail('invalid_clock_state');
  }

  const totalGameSeconds = readOwnClockField(state, 'totalGameSeconds');
  const fractionalSecond = readOwnClockField(state, 'fractionalSecond');
  const epochDay = readOwnClockField(state, 'epochDay');
  const calendarIdRaw = readOwnClockField(state, 'calendarId');

  if (!isNonNegativeSafeInt(totalGameSeconds) || rawTotalSec !== totalGameSeconds) {
    return fail('invalid_clock_state');
  }
  if (
    typeof fractionalSecond !== 'number' ||
    !Number.isFinite(fractionalSecond) ||
    fractionalSecond < 0 ||
    fractionalSecond >= 1
  ) {
    return fail('invalid_clock_state');
  }
  if (!isNonNegativeSafeInt(epochDay)) {
    return fail('invalid_clock_state');
  }
  const calendarId = calendarIdRaw === undefined ? DEFAULT_CALENDAR_ID : calendarIdRaw;
  if (!isNonEmptyTrimmed(calendarId)) {
    return fail('invalid_clock_state');
  }

  let expectedDate;
  try {
    expectedDate = deriveCalendarDate(totalGameSeconds, epochDay, calendarId);
  } catch {
    return fail('invalid_clock_state');
  }

  const dateDay = readOwnClockField(date, 'day');
  const dateSecondOfDay = readOwnClockField(date, 'secondOfDay');
  const datePhase = readOwnClockField(date, 'phase');
  if (
    dateDay !== expectedDate.day ||
    dateSecondOfDay !== expectedDate.secondOfDay ||
    datePhase !== expectedDate.phase
  ) {
    return fail('invalid_clock_state');
  }

  const rawHour = deriveHourOfDayFloat(totalGameSeconds, fractionalSecond);
  if (!Number.isFinite(rawHour) || rawHour < 0 || rawHour >= 24) {
    return fail('invalid_clock_state');
  }

  return Object.freeze({
    worldId,
    authority,
    tick: tick === 0 ? 0 : tick,
    gameSec: totalGameSeconds === 0 ? 0 : totalGameSeconds,
    simMs: simMs === 0 ? 0 : simMs,
    round: normalizedRound,
    paused: paused !== undefined ? paused : clockPaused,
    phase: expectedDate.phase,
    hour: rawHour === 0 ? 0 : rawHour,
  });
}

/**
 * Draws a deterministic uniform float in `[0, 1)` by forking the named stream
 * for `key` (a canonical `subjectKey`) and then forking again by `[purpose, ordinal]`.
 * Never advances or mutates the parent named stream; O(1) for any safe integer ordinal.
 *
 * @param {object} streams Bundle exposing `forkEntityStream(streamName, stableEntityId)`
 * @param {string} stream One of `WORLD_RNG_STREAM_NAMES`
 * @param {string} key Canonical `subjectKey` returned by `subjectKey()`
 * @param {string} purpose Non-empty trimmed decision purpose label
 * @param {number} ordinal Non-negative safe integer committed decision ordinal
 * @returns {number | Readonly<{ ok: false, reason: string }>}
 */
export function entityRoll(streams, stream, key, purpose, ordinal) {
  if (!streams || typeof streams !== 'object' || typeof streams.forkEntityStream !== 'function') {
    return fail('invalid_streams');
  }
  if (typeof stream !== 'string' || !VALID_STREAM_NAMES.has(stream)) {
    return fail('invalid_stream');
  }
  if (!parseCanonicalSubjectKey(key)) {
    return fail('invalid_subject_key');
  }
  if (!isNonEmptyTrimmed(purpose)) {
    return fail('invalid_purpose');
  }
  if (!isNonNegativeSafeInt(ordinal)) {
    return fail('invalid_ordinal');
  }

  const normalizedOrdinal = ordinal === 0 ? 0 : ordinal;
  let value;
  try {
    const entityStream = streams.forkEntityStream(stream, key);
    if (!entityStream || typeof entityStream !== 'object' || typeof entityStream.fork !== 'function') {
      return fail('invalid_streams');
    }
    const decisionStream = entityStream.fork(JSON.stringify([purpose, normalizedOrdinal]));
    if (
      !decisionStream ||
      typeof decisionStream !== 'object' ||
      typeof decisionStream.nextFloat !== 'function'
    ) {
      return fail('invalid_streams');
    }
    value = decisionStream.nextFloat();
  } catch (err) {
    if (err && err.code === 'ERR_ENCOUNTER_STREAM_HOST_ONLY') {
      return fail('redacted_stream');
    }
    return fail('rng_stream_error');
  }

  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value >= 1) {
    return fail('invalid_roll_value');
  }
  return value === 0 ? 0 : value;
}

/**
 * Validates, deep-clones, and deep-freezes an authoritative world fact with
 * exact fields `{ eventId, type, actorId, sourceKey, targetKey, gameSec, payload }`.
 * Rejects cross-world `sourceKey`/`targetKey` pairs, non-canonical subject keys,
 * `subjectKey` or `world_*` IDs passed as `actorId`, getters, dangerous keys,
 * non-finite numbers, cycles, and non-JSON values in `payload`.
 *
 * @param {object} input
 * @param {string} input.eventId
 * @param {string} input.type
 * @param {string | null} input.actorId
 * @param {string | null} input.sourceKey
 * @param {string | null} input.targetKey
 * @param {number} input.gameSec
 * @param {Record<string, unknown>} input.payload
 * @returns {Readonly<{
 *   eventId: string,
 *   type: string,
 *   actorId: string | null,
 *   sourceKey: string | null,
 *   targetKey: string | null,
 *   gameSec: number,
 *   payload: Readonly<Record<string, unknown>>
 * }> | Readonly<{ ok: false, reason: string }>}
 */
export function worldFact(input) {
  const fields = readAllowedFields(input, FACT_FIELDS, 'invalid_fact_input');
  if (fields.ok === false) return fields;

  const { eventId, type, actorId, sourceKey, targetKey, gameSec, payload } = fields;
  if (!isNonEmptyTrimmed(eventId)) return fail('invalid_event_id');
  if (
    !isNonEmptyTrimmed(type) ||
    !FACT_TYPE_PATTERN.test(type) ||
    DANGEROUS_KEYS.has(type) ||
    hasOwn(Object.prototype, type)
  ) {
    return fail('invalid_fact_type');
  }

  if (actorId !== null) {
    if (!isNonEmptyTrimmed(actorId) || parseCanonicalSubjectKey(actorId) !== null) {
      return fail('invalid_actor_id');
    }
    const parsedActor = parseIdentityId(actorId);
    if (parsedActor.valid && parsedActor.kind === 'world') {
      return fail('invalid_actor_id');
    }
  }

  let parsedSource = null;
  if (sourceKey !== null) {
    parsedSource = parseCanonicalSubjectKey(sourceKey);
    if (!parsedSource) return fail('invalid_source_key');
  }

  let parsedTarget = null;
  if (targetKey !== null) {
    parsedTarget = parseCanonicalSubjectKey(targetKey);
    if (!parsedTarget) return fail('invalid_target_key');
  }

  if (parsedSource && parsedTarget && parsedSource.worldId !== parsedTarget.worldId) {
    return fail('cross_world_identity');
  }

  if (!isNonNegativeFinite(gameSec)) return fail('invalid_game_sec');
  if (!isPlainRecord(payload)) return fail('invalid_payload');

  const cleanPayload = clonePureJson(payload, 0, new Set());
  if (cleanPayload !== null && typeof cleanPayload === 'object' && hasOwn(cleanPayload, REJECT_TAG)) {
    return fail(cleanPayload[REJECT_TAG]);
  }

  return Object.freeze({
    eventId,
    type,
    actorId,
    sourceKey,
    targetKey,
    gameSec: gameSec === 0 ? 0 : gameSec,
    payload: cleanPayload,
  });
}
