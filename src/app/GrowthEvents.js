/**
 * @file src/app/GrowthEvents.js
 * Session-scoped confirmed world-event adapter for Turn 21 individual growth
 * and sub-professions (docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md
 * section 7.1).
 *
 * Adapts the three authorized outer confirmation sources plus camp day-boundary
 * callbacks without creating any global event bus:
 * 1. `UnifiedWorldRuntime.finishEncounter` -> `camp.defended` (`onCampDefended`)
 * 2. `WildernessStream` confirmed forage feedback (`onForageFeedback`)
 * 3. Life/production completion & reward unlock receipts (`onCompletion`, `onReward`)
 * 4. Camp day-boundary evaluation hook (`onDayBoundary`)
 *
 * Single budgeted named export (Plan section 9.1):
 * - `createGrowthEvents(options)` -> consumed by `src/app/GrowthRuntime.js`
 *   (`WP-21AF`).
 *
 * Guarantees:
 * - Zero mutable module state, zero clocks, zero RNG, zero timers, zero DOM /
 *   Three.js / network / `src/main.js` imports, and zero mutation of caller inputs.
 * - Own enumerable data descriptors only on all incoming event payloads; rejects
 *   getters/accessors, dangerous keys, symbol keys, non-enumerable keys,
 *   non-plain objects, sparse/extra-key arrays, non-finite numbers, unknown keys,
 *   thenables, and async/generator handlers or callbacks.
 * - Verifies world identity, solo write authority, enabled feature gates,
 *   explicit participant/survivor lists (never crediting non-participating camp
 *   members), valid day bounds, receipt presence, and idempotent deduplication
 *   with payload-conflict detection and bounded capacity (fail closed, no silent
 *   eviction).
 * - Strict fault isolation: downstream throws are caught and returned as frozen
 *   `{ ok: false, reason }` (or recorded in bounded diagnostics) without crashing
 *   outer world steps or leaving partial dedupe watermarks.
 */

import { computeDeterministicHash128, parseIdentityId } from '../core/IdentityIds.js';

const MAX_ID_LENGTH = 256;
const MAX_SOURCE_ID_LENGTH = 512;
const MAX_LIST_LENGTH = 1024;
const MAX_WATERMARK_EXCEPTIONS = 256;
const DEFAULT_MAX_FORAGE_DEDUPE = 8192;
const DEFAULT_MAX_GAPS = 256;
const MAX_TEXT_LENGTH = 512;

const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const VALID_FORAGE_KINDS = new Set(['forage_receipt', 'forage.confirmed']);
const EMPTY_ARRAY = Object.freeze([]);

const OPTIONS_KEYS = new Set([
  'worldId',
  'isWritable',
  'getAuthority',
  'isFeatureEnabled',
  'readDay',
  'readGameSec',
  'getCamps',
  'verifyForageReceipt',
  'onRecordCompletion',
  'onRecordReward',
  'onHandleDayBoundary',
  'onError',
  'onGap',
  'checkWatermark',
  'recordWatermark',
  'maxForageDedupe',
  'maxGaps',
]);

const CAMP_DEFENDED_KEYS = new Set([
  'worldId',
  'authority',
  'eventId',
  'campId',
  'epoch',
  'day',
  'gameSec',
  'winner',
  'ok',
  'verified',
  'faction',
  'survivorIds',
  'participantIds',
  'commandId',
  'killId',
  'sourceId',
  'dedupeKey',
]);

const FORAGE_FEEDBACK_KEYS = new Set([
  'worldId',
  'authority',
  'actorId',
  'campId',
  'siteKey',
  'commandId',
  'receiptId',
  'sourceId',
  'eventId',
  'kind',
  'ok',
  'committed',
  'outcome',
  'verified',
  'suppressed',
  'replay',
  'idempotentReplay',
  'animationOnly',
  'quantity',
  'amount',
  'remaining',
  'day',
  'gameSec',
  'reason',
  'winnerId',
  'holderId',
  'ownerId',
  'loserIds',
  'witnessIds',
  'ttlSec',
  'deliveredToCamp',
]);

const DAY_BOUNDARY_KEYS = new Set([
  'worldId',
  'campId',
  'day',
  'previousDay',
  'members',
  'candidates',
  'evaluations',
  'readMember',
  'prepareMemberChange',
]);

const COMPLETION_META_KEYS = new Set(['outerOk', 'committed', 'rolledBack', 'authority']);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason, extra) =>
  Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isNonNegSafeInt = (v) => isSafeInt(v) && v >= 0;
const isNonNegFinite = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const normalizeZero = (v) => (v === 0 ? 0 : v);

function isNonEmptyTrimmed(value, maxLen = MAX_ID_LENGTH) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value.trim() === value &&
    !CONTROL_CHAR_RE.test(value) &&
    !DANGEROUS_KEYS.has(value)
  );
}

function isValidTypedId(value, expectedKind, maxLen = MAX_ID_LENGTH) {
  if (!isNonEmptyTrimmed(value, maxLen)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === expectedKind;
}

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

function isDensePlainArray(value, maxLen = MAX_LIST_LENGTH) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isSyncFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag !== '[object AsyncFunction]' &&
    tag !== '[object GeneratorFunction]' &&
    tag !== '[object AsyncGeneratorFunction]'
  );
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
  let cursor = value;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
    if (desc) {
      if (!hasOwn(desc, 'value')) return true;
      return typeof desc.value === 'function';
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return false;
}

function swallowThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  try {
    let cursor = value;
    while (cursor !== null) {
      const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
      if (desc) {
        if (hasOwn(desc, 'value') && typeof desc.value === 'function') {
          desc.value.call(value, () => {}, () => {});
        }
        return;
      }
      cursor = Object.getPrototypeOf(cursor);
    }
  } catch {
    // Isolate malformed thenables.
  }
}

function readShallowPlain(value, allowed, invalidReason, maxKeys = 64) {
  if (!isPlainRecord(value) || isThenable(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return fail(invalidReason);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property', { path: k });
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property', { path: k });
    if (!hasOwn(desc, 'value')) return fail('accessor_property', { path: k });
    if (allowed && !allowed.has(k)) return fail('unknown_field', { path: k });
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function readDataPropertyChain(obj, key) {
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) {
    return { ok: false, found: false, value: undefined };
  }
  let cursor = obj;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, key);
    if (desc) {
      if (!hasOwn(desc, 'value')) return { ok: false, found: true, value: undefined };
      return { ok: true, found: true, value: desc.value };
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return { ok: true, found: false, value: undefined };
}

function callSyncMethod(target, methodName, args) {
  if (!target || (typeof target !== 'object' && typeof target !== 'function') || isThenable(target)) {
    return { ok: false, reason: 'missing_port' };
  }
  const prop = readDataPropertyChain(target, methodName);
  if (!prop.ok || !prop.found || !isSyncFunction(prop.value)) {
    return { ok: false, reason: typeof prop.value === 'function' ? 'async_port_not_supported' : 'missing_port_method' };
  }
  let value;
  try {
    value = prop.value.apply(target, args);
  } catch (err) {
    return { ok: false, reason: 'port_threw', error: toErrorMessage(err) };
  }
  if (isThenable(value)) {
    swallowThenable(value);
    return { ok: false, reason: 'async_port_not_supported' };
  }
  return { ok: true, value };
}

function toErrorMessage(err) {
  if (err instanceof Error && typeof err.message === 'string' && err.message.trim().length > 0) {
    return err.message.trim().slice(0, MAX_TEXT_LENGTH);
  }
  if (typeof err === 'string' && err.trim().length > 0) {
    return err.trim().slice(0, MAX_TEXT_LENGTH);
  }
  return 'unexpected_error';
}

function parseActorIdList(raw, path) {
  if (!isDensePlainArray(raw, MAX_LIST_LENGTH)) return fail('invalid_actor_list', { path });
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const aid = raw[i];
    if (!isValidTypedId(aid, 'actor')) return fail('invalid_actor_id', { path: `${path}[${i}]` });
    seen.add(aid);
  }
  return { ok: true, ids: [...seen].sort(compareCodePoint), set: seen };
}

function extractWorldIdFromKey(key) {
  if (typeof key !== 'string' || key.length < 5 || key[0] !== '[' || key[key.length - 1] !== ']') {
    return null;
  }
  try {
    const parsed = JSON.parse(key);
    if (Array.isArray(parsed) && parsed.length >= 2 && isNonEmptyTrimmed(parsed[0])) {
      return parsed[0];
    }
  } catch {
    return null;
  }
  return null;
}

function canonicalDigest(value) {
  return computeDeterministicHash128(JSON.stringify(value));
}

function sanitizeGap(rawGap) {
  if (typeof rawGap === 'string') {
    const msg = rawGap.trim().slice(0, MAX_TEXT_LENGTH);
    return Object.freeze({ reason: msg || 'unknown_gap' });
  }
  if (!isPlainRecord(rawGap)) return Object.freeze({ reason: 'unknown_gap' });
  const out = {};
  const keys = Reflect.ownKeys(rawGap).filter((k) => typeof k === 'string' && !DANGEROUS_KEYS.has(k));
  for (let i = 0; i < keys.length && i < 16; i += 1) {
    const k = keys[i];
    const desc = Object.getOwnPropertyDescriptor(rawGap, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) continue;
    const v = desc.value;
    if (typeof v === 'string') {
      out[k] = v.slice(0, MAX_TEXT_LENGTH);
    } else if (typeof v === 'number' && Number.isFinite(v)) {
      out[k] = normalizeZero(v);
    } else if (typeof v === 'boolean' || v === null) {
      out[k] = v;
    }
  }
  if (!hasOwn(out, 'reason') && !hasOwn(out, 'code')) {
    out.reason = 'unknown_gap';
  }
  return Object.freeze(out);
}

function configError(code, path, message) {
  const err = new TypeError(`GrowthEvents (${code}) at ${path}: ${message}`);
  err.code = code;
  err.path = path;
  return err;
}

function requireSyncOpt(opt, key) {
  if (!hasOwn(opt, key) || !isSyncFunction(opt[key])) {
    throw configError('invalid_option', key, `${key} must be a synchronous function`);
  }
  return opt[key];
}

function optionalSyncOpt(opt, key) {
  if (!hasOwn(opt, key) || opt[key] === undefined || opt[key] === null) return null;
  if (!isSyncFunction(opt[key])) {
    throw configError('invalid_option', key, `${key} must be a synchronous function`);
  }
  return opt[key];
}

/**
 * Creates a strictly scoped, fail-closed confirmed-event adapter bound to a
 * single `GrowthRuntime` world session.
 *
 * @param {object} options
 * @returns {Readonly<object>}
 */
export function createGrowthEvents(options) {
  const optRes = readShallowPlain(options, OPTIONS_KEYS, 'invalid_options', 32);
  if (!optRes.ok) {
    throw configError(optRes.reason, optRes.path || 'options', 'options must be a plain object');
  }
  const opt = optRes.value;
  if (!isValidTypedId(opt.worldId, 'world')) {
    throw configError('invalid_world_id', 'worldId', 'worldId must be a valid world identifier');
  }
  const worldId = opt.worldId;
  const isWritable = requireSyncOpt(opt, 'isWritable');
  const getAuthority = requireSyncOpt(opt, 'getAuthority');
  const isFeatureEnabled = requireSyncOpt(opt, 'isFeatureEnabled');
  const readDay = optionalSyncOpt(opt, 'readDay');
  const readGameSec = optionalSyncOpt(opt, 'readGameSec');
  const getCamps = optionalSyncOpt(opt, 'getCamps');
  const verifyForageReceipt = optionalSyncOpt(opt, 'verifyForageReceipt');
  const onRecordCompletion = optionalSyncOpt(opt, 'onRecordCompletion');
  const onRecordReward = optionalSyncOpt(opt, 'onRecordReward');
  const onHandleDayBoundary = optionalSyncOpt(opt, 'onHandleDayBoundary');
  const onError = optionalSyncOpt(opt, 'onError');
  const onGapCb = optionalSyncOpt(opt, 'onGap');
  const checkWatermark = optionalSyncOpt(opt, 'checkWatermark');
  const recordWatermark = optionalSyncOpt(opt, 'recordWatermark');

  const maxForageDedupe =
    hasOwn(opt, 'maxForageDedupe') && opt.maxForageDedupe !== undefined
      ? opt.maxForageDedupe
      : DEFAULT_MAX_FORAGE_DEDUPE;
  if (!isNonNegSafeInt(maxForageDedupe) || maxForageDedupe < 1 || maxForageDedupe > 65536) {
    throw configError('invalid_option', 'maxForageDedupe', 'must be an integer between 1 and 65536');
  }
  const maxGaps =
    hasOwn(opt, 'maxGaps') && opt.maxGaps !== undefined ? opt.maxGaps : DEFAULT_MAX_GAPS;
  if (!isNonNegSafeInt(maxGaps) || maxGaps < 1 || maxGaps > 4096) {
    throw configError('invalid_option', 'maxGaps', 'must be an integer between 1 and 4096');
  }

  let disposed = false;
  let busy = false;
  let defendedSeen = new Map();
  let forageByToken = new Map();
  let forageByCommand = new Map();
  let gaps = [];
  let lastError = null;
  const externalUnsubscribers = new Set();

  function reportError(reason, detail) {
    const entry = Object.freeze({ reason, ...(detail ? { detail } : {}) });
    lastError = entry;
    if (onError) {
      try {
        const res = onError(entry);
        if (isThenable(res)) swallowThenable(res);
      } catch {
        // Isolate observer failures.
      }
    }
  }

  function recordGap(rawGap) {
    if (disposed) return fail('disposed');
    const entry = sanitizeGap(rawGap);
    if (gaps.length >= maxGaps) {
      gaps.shift();
    }
    gaps.push(entry);
    if (onGapCb) {
      try {
        const res = onGapCb(entry);
        if (isThenable(res)) swallowThenable(res);
      } catch {
        // Isolate gap observer failures.
      }
    }
    return Object.freeze({ ok: true, gap: entry });
  }

  function resolveAuthority(rawAuthority) {
    const liveAuth = getAuthority();
    if (rawAuthority !== undefined && rawAuthority !== null) {
      if (typeof rawAuthority !== 'string' || !VALID_AUTHORITIES.has(rawAuthority)) {
        return fail('invalid_authority', { path: 'authority' });
      }
      if (rawAuthority === 'guest') return fail('guest_authority');
      if (rawAuthority !== liveAuth && rawAuthority !== 'solo') {
        return fail('room_authority_read_only');
      }
      if (rawAuthority !== 'solo') return fail('room_authority_read_only');
    }
    return { ok: true, authority: liveAuth };
  }

  function resolveEventDay(rawDay) {
    if (rawDay !== undefined && rawDay !== null) {
      if (!isNonNegSafeInt(rawDay)) return fail('invalid_day', { path: 'day' });
      return { ok: true, day: rawDay };
    }
    if (readDay) {
      try {
        const d = readDay();
        if (isThenable(d)) {
          swallowThenable(d);
          return fail('async_clock_not_supported');
        }
        if (isNonNegSafeInt(d)) return { ok: true, day: d };
      } catch (err) {
        reportError('clock_read_threw', toErrorMessage(err));
        return fail('invalid_day');
      }
    }
    return fail('missing_day', { path: 'day' });
  }

  function resolveEventGameSec(rawGameSec) {
    if (rawGameSec !== undefined && rawGameSec !== null) {
      if (!isNonNegFinite(rawGameSec)) return fail('invalid_game_sec', { path: 'gameSec' });
      return { ok: true, gameSec: normalizeZero(rawGameSec) };
    }
    if (readGameSec) {
      try {
        const s = readGameSec();
        if (isThenable(s)) {
          swallowThenable(s);
          return { ok: true, gameSec: null };
        }
        if (isNonNegFinite(s)) return { ok: true, gameSec: normalizeZero(s) };
      } catch {
        return { ok: true, gameSec: null };
      }
    }
    return { ok: true, gameSec: null };
  }

  function resolveCampsPort() {
    if (!getCamps) return null;
    try {
      const port = getCamps();
      if (isThenable(port)) {
        swallowThenable(port);
        return null;
      }
      return port && typeof port === 'object' ? port : null;
    } catch (err) {
      reportError('camps_reader_threw', toErrorMessage(err));
      return null;
    }
  }

  function guardWrite(feature) {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call');
    if (feature && !isFeatureEnabled(feature)) return fail(`${feature}_disabled`);
    const writable = isWritable(feature);
    if (!writable || writable.ok !== true) return fail(writable?.reason || 'not_writable');
    return { ok: true };
  }

  function onCampDefended(rawEvent) {
    const gate = guardWrite('evolution');
    if (!gate.ok) return gate;
    const parsed = readShallowPlain(rawEvent, CAMP_DEFENDED_KEYS, 'invalid_event', 32);
    if (!parsed.ok) return parsed;
    const ev = parsed.value;

    if (!hasOwn(ev, 'worldId') || !isValidTypedId(ev.worldId, 'world')) {
      return fail('invalid_world_id', { path: 'worldId' });
    }
    if (ev.worldId !== worldId) return fail('cross_world_identity', { path: 'worldId' });

    const authRes = resolveAuthority(ev.authority);
    if (!authRes.ok) return authRes;

    if (hasOwn(ev, 'ok')) {
      if (typeof ev.ok !== 'boolean') return fail('invalid_event', { path: 'ok' });
      if (ev.ok === false) return Object.freeze({ ok: true, applied: false, reason: 'encounter_not_ok', acceptedActorIds: EMPTY_ARRAY });
    }
    if (hasOwn(ev, 'winner')) {
      if (!isNonEmptyTrimmed(ev.winner, 64)) return fail('invalid_event', { path: 'winner' });
      if (ev.winner !== 'hostile') {
        return Object.freeze({ ok: true, applied: false, reason: 'camp_did_not_defend', acceptedActorIds: EMPTY_ARRAY });
      }
    }
    if (hasOwn(ev, 'verified')) {
      if (typeof ev.verified !== 'boolean') return fail('invalid_event', { path: 'verified' });
      if (ev.verified === false) return fail('unverified_event', { path: 'verified' });
    }

    if (!hasOwn(ev, 'campId') || !isNonEmptyTrimmed(ev.campId)) {
      return fail('invalid_camp_id', { path: 'campId' });
    }
    const campId = ev.campId;

    let epochToken = null;
    let numericEpoch = null;
    if (hasOwn(ev, 'epoch') && ev.epoch !== undefined && ev.epoch !== null) {
      if (isNonNegSafeInt(ev.epoch)) {
        numericEpoch = ev.epoch;
        epochToken = String(ev.epoch);
      } else if (isNonEmptyTrimmed(ev.epoch, 128) && !ev.epoch.includes('/')) {
        epochToken = ev.epoch;
      } else {
        return fail('invalid_epoch', { path: 'epoch' });
      }
    }

    if (epochToken === null && isNonEmptyTrimmed(ev.eventId, MAX_SOURCE_ID_LENGTH)) {
      const prefix = 'defended/';
      const suffix = `/${campId}`;
      if (ev.eventId.startsWith(prefix) && ev.eventId.endsWith(suffix) && ev.eventId.length > prefix.length + suffix.length) {
        const inner = ev.eventId.slice(prefix.length, ev.eventId.length - suffix.length);
        if (inner.length > 0 && !inner.includes('/')) {
          epochToken = inner;
          if (/^(?:0|[1-9][0-9]*)$/.test(inner)) {
            const n = Number(inner);
            if (isNonNegSafeInt(n)) numericEpoch = n;
          }
        }
      }
    }
    if (epochToken === null) return fail('missing_epoch', { path: 'epoch' });

    const canonicalEventId = `defended/${epochToken}/${campId}`;
    if (hasOwn(ev, 'eventId') && ev.eventId !== undefined && ev.eventId !== null) {
      if (ev.eventId !== canonicalEventId) {
        return fail('event_id_mismatch', { path: 'eventId' });
      }
    }
    if (hasOwn(ev, 'dedupeKey') && ev.dedupeKey !== undefined && ev.dedupeKey !== null) {
      if (ev.dedupeKey !== canonicalEventId) {
        return fail('dedupe_key_mismatch', { path: 'dedupeKey' });
      }
    }

    if (!hasOwn(ev, 'survivorIds')) return fail('missing_survivors', { path: 'survivorIds' });
    const survRes = parseActorIdList(ev.survivorIds, 'survivorIds');
    if (!survRes.ok) return survRes;

    let eligibleIds = survRes.ids;
    let participantIds = null;
    if (hasOwn(ev, 'participantIds') && ev.participantIds !== undefined) {
      const partRes = parseActorIdList(ev.participantIds, 'participantIds');
      if (!partRes.ok) return partRes;
      participantIds = partRes.ids;
      eligibleIds = survRes.ids.filter((aid) => partRes.set.has(aid));
    }

    for (const optStr of ['faction', 'commandId', 'killId', 'sourceId']) {
      if (hasOwn(ev, optStr) && ev[optStr] !== undefined && ev[optStr] !== null) {
        const maxLen = optStr === 'sourceId' ? MAX_SOURCE_ID_LENGTH : MAX_ID_LENGTH;
        if (!isNonEmptyTrimmed(ev[optStr], maxLen)) {
          return fail('invalid_event', { path: optStr });
        }
      }
    }

    const dayRes = resolveEventDay(ev.day);
    if (!dayRes.ok) return dayRes;
    const gsRes = resolveEventGameSec(ev.gameSec);
    if (!gsRes.ok) return gsRes;

    const digest = canonicalDigest({
      worldId,
      campId,
      epochToken,
      day: dayRes.day,
      survivorIds: eligibleIds,
      faction: ev.faction ?? null,
      commandId: ev.commandId ?? null,
      killId: ev.killId ?? null,
      sourceId: ev.sourceId ?? null,
    });

    if (defendedSeen.has(canonicalEventId)) {
      if (defendedSeen.get(canonicalEventId) !== digest) {
        return fail('event_conflict', { eventId: canonicalEventId });
      }
      return Object.freeze({
        ok: true,
        applied: false,
        idempotentReplay: true,
        eventId: canonicalEventId,
        acceptedActorIds: EMPTY_ARRAY,
      });
    }
    if (numericEpoch !== null && checkWatermark) {
      const wmSeen = checkWatermark('camp_defended', campId, numericEpoch);
      if (wmSeen === true) {
        return Object.freeze({
          ok: true,
          applied: false,
          idempotentReplay: true,
          eventId: canonicalEventId,
          acceptedActorIds: EMPTY_ARRAY,
        });
      }
    }

    if (defendedSeen.size >= maxForageDedupe) {
      return fail('capacity_exceeded', { path: 'events.defended', limit: maxForageDedupe });
    }

    if (eligibleIds.length === 0) {
      return Object.freeze({
        ok: true,
        applied: false,
        idempotentReplay: false,
        eventId: canonicalEventId,
        acceptedActorIds: EMPTY_ARRAY,
      });
    }

    const camps = resolveCampsPort();
    if (!camps) return fail('missing_members_port');

    // Verify camp & surviving actors before crediting if readMember is available.
    let verifiedActorIds = eligibleIds;
    const readProp = readDataPropertyChain(camps, 'readMember');
    if (readProp.ok && readProp.found && isSyncFunction(readProp.value)) {
      const filtered = [];
      for (let i = 0; i < eligibleIds.length; i += 1) {
        const aid = eligibleIds[i];
        const mCall = callSyncMethod(camps, 'readMember', [Object.freeze({ campId, actorId: aid })]);
        if (!mCall.ok) return fail(mCall.reason, mCall.error ? { error: mCall.error } : undefined);
        const snap = mCall.value;
        if (!snap || typeof snap !== 'object') continue;
        if (snap.worldId !== undefined && snap.worldId !== worldId) {
          return fail('cross_world_identity', { actorId: aid });
        }
        if (snap.alive === true) filtered.push(aid);
      }
      verifiedActorIds = filtered;
      if (verifiedActorIds.length === 0) {
        return Object.freeze({
          ok: true,
          applied: false,
          idempotentReplay: false,
          eventId: canonicalEventId,
          acceptedActorIds: EMPTY_ARRAY,
        });
      }
    }

    const campEvent = {
      eventId: canonicalEventId,
      worldId,
      authority: authRes.authority,
      type: 'camp.defended',
      day: dayRes.day,
      ...(gsRes.gameSec !== null ? { gameSec: gsRes.gameSec } : {}),
      payload: {
        campId,
        epoch: numericEpoch !== null ? numericEpoch : epochToken,
        day: dayRes.day,
        verified: true,
        dedupeKey: canonicalEventId,
        survivorIds: verifiedActorIds,
        ...(participantIds !== null ? { participantIds } : {}),
        ...(ev.faction !== undefined && ev.faction !== null ? { faction: ev.faction } : {}),
        ...(ev.commandId !== undefined && ev.commandId !== null ? { commandId: ev.commandId } : {}),
        ...(ev.killId !== undefined && ev.killId !== null ? { killId: ev.killId } : {}),
        ...(ev.sourceId !== undefined && ev.sourceId !== null ? { sourceId: ev.sourceId } : {}),
      },
    };

    if (numericEpoch !== null && recordWatermark) {
      const wmPre = recordWatermark('camp_defended', campId, numericEpoch, MAX_WATERMARK_EXCEPTIONS, true);
      if (!wmPre || wmPre.ok !== true) {
        return fail(wmPre?.reason || 'watermark_rejected', wmPre?.limit ? { limit: wmPre.limit } : undefined);
      }
    }

    busy = true;
    try {
      const call = callSyncMethod(camps, 'consume', [campEvent]);
      if (!call.ok) {
        reportError(call.reason, call.error);
        return fail('camp_consume_failed', call.error ? { error: call.error } : undefined);
      }
      if (numericEpoch !== null && recordWatermark) {
        const wmRes = recordWatermark('camp_defended', campId, numericEpoch, MAX_WATERMARK_EXCEPTIONS, false);
        if (!wmRes || wmRes.ok !== true) {
          return fail(wmRes?.reason || 'watermark_rejected', wmRes?.limit ? { limit: wmRes.limit } : undefined);
        }
      }
      defendedSeen.set(canonicalEventId, digest);
    } finally {
      busy = false;
    }

    return Object.freeze({
      ok: true,
      applied: true,
      idempotentReplay: false,
      eventId: canonicalEventId,
      acceptedActorIds: Object.freeze(verifiedActorIds),
    });
  }

  function onForageFeedback(rawFeedback) {
    const gate = guardWrite('evolution');
    if (!gate.ok) return gate;
    const parsed = readShallowPlain(rawFeedback, FORAGE_FEEDBACK_KEYS, 'invalid_event', 64);
    if (!parsed.ok) return parsed;
    const fb = parsed.value;

    if (!hasOwn(fb, 'worldId') || !isValidTypedId(fb.worldId, 'world')) {
      return fail('invalid_world_id', { path: 'worldId' });
    }
    if (fb.worldId !== worldId) return fail('cross_world_identity', { path: 'worldId' });

    const authRes = resolveAuthority(fb.authority);
    if (!authRes.ok) return authRes;

    if (!hasOwn(fb, 'actorId') || !isValidTypedId(fb.actorId, 'actor')) {
      return fail('invalid_actor_id', { path: 'actorId' });
    }
    const actorId = fb.actorId;
    if (!hasOwn(fb, 'siteKey') || !isNonEmptyTrimmed(fb.siteKey, MAX_SOURCE_ID_LENGTH)) {
      return fail('invalid_site_key', { path: 'siteKey' });
    }
    const siteWorld = extractWorldIdFromKey(fb.siteKey);
    if (siteWorld !== null && siteWorld !== worldId) {
      return fail('cross_world_identity', { path: 'siteKey' });
    }
    if (!hasOwn(fb, 'commandId') || !isNonEmptyTrimmed(fb.commandId)) {
      return fail('missing_command_id', { path: 'commandId' });
    }
    const commandId = fb.commandId;
    if (!hasOwn(fb, 'ok') || typeof fb.ok !== 'boolean') {
      return fail('invalid_event', { path: 'ok' });
    }

    if (hasOwn(fb, 'kind') && fb.kind !== undefined && fb.kind !== null) {
      if (typeof fb.kind !== 'string' || !VALID_FORAGE_KINDS.has(fb.kind)) {
        return fail('invalid_event', { path: 'kind' });
      }
    }
    if (hasOwn(fb, 'campId') && fb.campId !== undefined && fb.campId !== null) {
      if (!isNonEmptyTrimmed(fb.campId)) return fail('invalid_camp_id', { path: 'campId' });
    }
    for (const key of ['receiptId', 'sourceId', 'eventId', 'reason', 'winnerId', 'holderId', 'ownerId', 'outcome']) {
      if (hasOwn(fb, key) && fb[key] !== undefined && fb[key] !== null) {
        const maxLen = key === 'sourceId' || key === 'eventId' ? MAX_SOURCE_ID_LENGTH : MAX_ID_LENGTH;
        if (!isNonEmptyTrimmed(fb[key], maxLen)) return fail('invalid_event', { path: key });
      }
    }
    for (const key of ['committed', 'verified', 'suppressed', 'replay', 'idempotentReplay', 'animationOnly', 'deliveredToCamp']) {
      if (hasOwn(fb, key) && fb[key] !== undefined && typeof fb[key] !== 'boolean') {
        return fail('invalid_event', { path: key });
      }
    }

    // Zero-progress paths: failed, contested loss, suppressed, animation-only, uncommitted, or zero yield.
    if (fb.replay === true || fb.idempotentReplay === true) {
      return Object.freeze({ ok: true, applied: false, idempotentReplay: true, evidenceId: null });
    }
    if (fb.ok !== true) {
      return Object.freeze({
        ok: true,
        applied: false,
        idempotentReplay: false,
        reason: fb.reason ?? 'forage_not_granted',
        evidenceId: null,
      });
    }
    if (fb.committed === false) {
      return Object.freeze({ ok: true, applied: false, idempotentReplay: false, reason: 'forage_uncommitted', evidenceId: null });
    }
    if (fb.outcome !== undefined && fb.outcome !== null && fb.outcome !== 'granted') {
      return Object.freeze({ ok: true, applied: false, idempotentReplay: false, reason: `forage_${fb.outcome}`, evidenceId: null });
    }
    if (fb.suppressed === true) {
      return Object.freeze({ ok: true, applied: false, idempotentReplay: false, reason: 'forage_suppressed', evidenceId: null });
    }
    if (fb.animationOnly === true) {
      return Object.freeze({ ok: true, applied: false, idempotentReplay: false, reason: 'animation_only', evidenceId: null });
    }
    if (fb.verified === false) {
      return Object.freeze({ ok: true, applied: false, idempotentReplay: false, reason: 'unverified_forage', evidenceId: null });
    }
    const holder = fb.winnerId ?? fb.holderId ?? fb.ownerId ?? null;
    if (holder !== null && holder !== actorId) {
      return Object.freeze({ ok: true, applied: false, idempotentReplay: false, reason: 'forage_lost_contest', evidenceId: null });
    }

    const qty = hasOwn(fb, 'quantity') ? fb.quantity : (hasOwn(fb, 'amount') ? fb.amount : undefined);
    if (qty !== undefined && qty !== null) {
      if (typeof qty !== 'number' || !Number.isFinite(qty) || qty < 0) {
        return fail('invalid_quantity', { path: hasOwn(fb, 'quantity') ? 'quantity' : 'amount' });
      }
      if (qty === 0) {
        return Object.freeze({ ok: true, applied: false, idempotentReplay: false, reason: 'zero_quantity', evidenceId: null });
      }
    }

    const receiptToken = fb.receiptId ?? fb.sourceId ?? fb.eventId ?? null;
    if (receiptToken === null) {
      return fail('missing_forage_receipt', { path: 'receiptId' });
    }

    const dayRes = resolveEventDay(fb.day);
    if (!dayRes.ok) return dayRes;
    const gsRes = resolveEventGameSec(fb.gameSec);
    if (!gsRes.ok) return gsRes;

    const tokenKey = JSON.stringify([worldId, actorId, receiptToken]);
    const cmdKey = JSON.stringify([worldId, actorId, commandId]);
    const digest = canonicalDigest({
      worldId,
      actorId,
      campId: fb.campId ?? null,
      siteKey: fb.siteKey,
      commandId,
      receiptToken,
      day: dayRes.day,
    });
    if (forageByToken.has(tokenKey)) {
      if (forageByToken.get(tokenKey) !== digest) return fail('event_conflict');
      return Object.freeze({
        ok: true,
        applied: false,
        idempotentReplay: true,
        evidenceId: `ev:forage:${receiptToken}:${actorId}`,
      });
    }
    if (forageByCommand.has(cmdKey)) {
      if (forageByCommand.get(cmdKey) !== digest) return fail('event_conflict');
      return Object.freeze({
        ok: true,
        applied: false,
        idempotentReplay: true,
        evidenceId: `ev:forage:${receiptToken}:${actorId}`,
      });
    }

    if (forageByToken.size >= maxForageDedupe || forageByCommand.size >= maxForageDedupe) {
      return fail('capacity_exceeded', { path: 'events.forage', limit: maxForageDedupe });
    }

    if (verifyForageReceipt) {
      let verified;
      try {
        verified = verifyForageReceipt(Object.freeze({ ...fb, day: dayRes.day }));
      } catch (err) {
        reportError('forage_verify_threw', toErrorMessage(err));
        return fail('forage_verification_failed');
      }
      if (isThenable(verified)) {
        swallowThenable(verified);
        return fail('async_port_not_supported');
      }
      if (verified === false || (verified && typeof verified === 'object' && verified.ok === false)) {
        return fail(verified?.reason || 'forage_receipt_unverified');
      }
      if (verified !== true && !(verified && typeof verified === 'object' && verified.ok === true)) {
        return fail('forage_receipt_unverified');
      }
    }

    const evidenceId = `ev:forage:${receiptToken}:${actorId}`;
    if (fb.deliveredToCamp !== true) {
      const camps = resolveCampsPort();
      if (!camps) return fail('missing_members_port');
      if (fb.campId) {
        const readProp = readDataPropertyChain(camps, 'readMember');
        if (readProp.ok && readProp.found && isSyncFunction(readProp.value)) {
          const mCall = callSyncMethod(camps, 'readMember', [Object.freeze({ campId: fb.campId, actorId })]);
          if (!mCall.ok) return fail(mCall.reason, mCall.error ? { error: mCall.error } : undefined);
          if (!mCall.value || mCall.value.alive !== true) {
            return fail('actor_not_found', { actorId });
          }
        }
      }
      const normalizedFeedback = {
        worldId,
        authority: authRes.authority,
        actorId,
        siteKey: fb.siteKey,
        commandId,
        receiptId: receiptToken,
        sourceId: fb.sourceId ?? `forage/${receiptToken}`,
        eventId: fb.eventId ?? `forage_result:${commandId}`,
        ok: true,
        verified: true,
        suppressed: false,
        day: dayRes.day,
        ...(qty !== undefined && qty !== null ? { quantity: qty } : {}),
        ...(gsRes.gameSec !== null ? { gameSec: gsRes.gameSec } : {}),
        ...(fb.remaining !== undefined ? { remaining: fb.remaining } : {}),
        ...(fb.ttlSec !== undefined ? { ttlSec: fb.ttlSec } : {}),
        ...(Array.isArray(fb.loserIds) ? { loserIds: fb.loserIds } : {}),
        ...(Array.isArray(fb.witnessIds) ? { witnessIds: fb.witnessIds } : {}),
      };
      busy = true;
      try {
        const call = callSyncMethod(camps, 'applyForageFeedback', [normalizedFeedback]);
        if (!call.ok) {
          reportError(call.reason, call.error);
          return fail('forage_delivery_failed', call.error ? { error: call.error } : undefined);
        }
        if (call.value === false) {
          return fail('actor_not_found', { actorId });
        }
      } finally {
        busy = false;
      }
    }

    forageByToken.set(tokenKey, digest);
    forageByCommand.set(cmdKey, digest);
    return Object.freeze({
      ok: true,
      applied: true,
      idempotentReplay: false,
      evidenceId,
    });
  }

  function dispatchProfessionReceipt(kind, rawReceipt, rawMeta, handler) {
    const gate = guardWrite('professions');
    if (!gate.ok) return gate;
    if (!handler) return fail('missing_profession_progress');
    if (!isPlainRecord(rawReceipt) || isThenable(rawReceipt)) {
      return fail('invalid_receipt');
    }
    if (rawMeta !== undefined && rawMeta !== null) {
      const mRes = readShallowPlain(rawMeta, COMPLETION_META_KEYS, 'invalid_meta', 8);
      if (!mRes.ok) return mRes;
      const meta = mRes.value;
      if (meta.authority !== undefined) {
        const authRes = resolveAuthority(meta.authority);
        if (!authRes.ok) return authRes;
      }
      if (meta.outerOk === false || meta.committed === false || meta.rolledBack === true) {
        return fail('outer_transaction_not_committed');
      }
    }
    const worldDesc = Object.getOwnPropertyDescriptor(rawReceipt, 'worldId');
    if (!worldDesc || !worldDesc.enumerable || !hasOwn(worldDesc, 'value')) {
      return fail(worldDesc ? 'invalid_world_id' : 'missing_world_id', { path: 'worldId' });
    }
    if (worldDesc.value !== worldId) {
      return fail('cross_world_identity', { path: 'worldId' });
    }
    busy = true;
    try {
      const res = handler(rawReceipt);
      if (isThenable(res)) {
        swallowThenable(res);
        reportError('async_port_not_supported', kind);
        return fail('async_port_not_supported');
      }
      if (!res || typeof res !== 'object') {
        return fail(`${kind}_rejected`);
      }
      return res;
    } catch (err) {
      reportError(`${kind}_threw`, toErrorMessage(err));
      return fail(`${kind}_threw`, { error: toErrorMessage(err) });
    } finally {
      busy = false;
    }
  }

  function onCompletion(rawReceipt, rawMeta) {
    return dispatchProfessionReceipt('completion', rawReceipt, rawMeta, onRecordCompletion);
  }

  function onReward(rawReceipt, rawMeta) {
    return dispatchProfessionReceipt('reward', rawReceipt, rawMeta, onRecordReward);
  }

  function onDayBoundary(rawPayload) {
    if (disposed) return Object.freeze({ ok: false, reason: 'disposed', holdActorIds: EMPTY_ARRAY });
    if (busy) return Object.freeze({ ok: false, reason: 'reentrant_call', holdActorIds: EMPTY_ARRAY });
    const parsed = readShallowPlain(rawPayload, DAY_BOUNDARY_KEYS, 'invalid_event', 16);
    if (!parsed.ok) return Object.freeze({ ...parsed, holdActorIds: EMPTY_ARRAY });
    const ev = parsed.value;

    if (!isValidTypedId(ev.worldId, 'world')) {
      return Object.freeze({ ok: false, reason: 'invalid_world_id', path: 'worldId', holdActorIds: EMPTY_ARRAY });
    }
    if (ev.worldId !== worldId) {
      return Object.freeze({ ok: false, reason: 'cross_world_identity', path: 'worldId', holdActorIds: EMPTY_ARRAY });
    }
    if (!isNonEmptyTrimmed(ev.campId)) {
      return Object.freeze({ ok: false, reason: 'invalid_camp_id', path: 'campId', holdActorIds: EMPTY_ARRAY });
    }
    if (!isNonNegSafeInt(ev.day)) {
      return Object.freeze({ ok: false, reason: 'invalid_day', path: 'day', holdActorIds: EMPTY_ARRAY });
    }
    if (ev.previousDay !== undefined && ev.previousDay !== null) {
      if (!isNonNegSafeInt(ev.previousDay)) {
        return Object.freeze({ ok: false, reason: 'invalid_day', path: 'previousDay', holdActorIds: EMPTY_ARRAY });
      }
      if (ev.day < ev.previousDay) {
        return Object.freeze({ ok: false, reason: 'stale_day_boundary', path: 'day', holdActorIds: EMPTY_ARRAY });
      }
    }
    if (!isFeatureEnabled('evolution')) {
      return Object.freeze({ ok: false, reason: 'evolution_disabled', holdActorIds: EMPTY_ARRAY });
    }
    const writable = isWritable('evolution');
    if (!writable || writable.ok !== true) {
      return Object.freeze({ ok: false, reason: writable?.reason || 'not_writable', holdActorIds: EMPTY_ARRAY });
    }
    if (!onHandleDayBoundary) {
      return Object.freeze({ ok: true, applied: false, holdActorIds: EMPTY_ARRAY });
    }

    if (checkWatermark && checkWatermark('day_boundary', ev.campId, ev.day) === true) {
      return Object.freeze({
        ok: true,
        applied: false,
        idempotentReplay: true,
        campId: ev.campId,
        day: ev.day,
        committed: EMPTY_ARRAY,
        rejected: EMPTY_ARRAY,
        holdActorIds: EMPTY_ARRAY,
      });
    }

    busy = true;
    try {
      const res = onHandleDayBoundary(ev);
      if (isThenable(res)) {
        swallowThenable(res);
        reportError('async_port_not_supported', 'day_boundary');
        return Object.freeze({ ok: false, reason: 'async_port_not_supported', holdActorIds: EMPTY_ARRAY });
      }
      if (res && res.ok === true && recordWatermark) {
        const wmRes = recordWatermark('day_boundary', ev.campId, ev.day, MAX_WATERMARK_EXCEPTIONS);
        if (!wmRes || wmRes.ok !== true) {
          reportError('watermark_rejected', wmRes?.reason);
        }
      }
      return res && typeof res === 'object' ? res : Object.freeze({ ok: true, holdActorIds: EMPTY_ARRAY });
    } catch (err) {
      reportError('day_boundary_threw', toErrorMessage(err));
      return Object.freeze({
        ok: false,
        reason: 'day_boundary_threw',
        error: toErrorMessage(err),
        holdActorIds: EMPTY_ARRAY,
      });
    } finally {
      busy = false;
    }
  }

  function registerUnsubscribe(fn) {
    if (disposed || !isSyncFunction(fn)) return () => {};
    externalUnsubscribers.add(fn);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      externalUnsubscribers.delete(fn);
      try {
        fn();
      } catch {
        // Isolate unsubscribe errors.
      }
    };
  }

  function snapshotTransient() {
    return {
      defendedSeen: new Map(defendedSeen),
      forageByToken: new Map(forageByToken),
      forageByCommand: new Map(forageByCommand),
      gaps: gaps.slice(),
      lastError,
    };
  }

  function restoreTransient(saved) {
    defendedSeen = saved ? new Map(saved.defendedSeen) : new Map();
    forageByToken = saved ? new Map(saved.forageByToken) : new Map();
    forageByCommand = saved ? new Map(saved.forageByCommand) : new Map();
    gaps = saved ? saved.gaps.slice() : [];
    lastError = saved ? saved.lastError : null;
  }

  function resetTransient() {
    defendedSeen.clear();
    forageByToken.clear();
    forageByCommand.clear();
    lastError = null;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const unsub of Array.from(externalUnsubscribers)) {
      try {
        unsub();
      } catch {
        // Isolate teardown errors.
      }
    }
    externalUnsubscribers.clear();
    defendedSeen.clear();
    forageByToken.clear();
    forageByCommand.clear();
    gaps = [];
    lastError = null;
  }

  return Object.freeze({
    worldId,
    get disposed() {
      return disposed;
    },
    get lastError() {
      return lastError;
    },
    getGaps: () => Object.freeze(gaps.slice()),
    onCampDefended,
    onForageFeedback,
    onCompletion,
    onReward,
    onGap: recordGap,
    onDayBoundary,
    registerUnsubscribe,
    snapshotTransient,
    restoreTransient,
    resetTransient,
    dispose,
  });
}
