/**
 * @file src/ai/ecology/ForageRequests.js
 * Pure, deterministic forage request builder for Turn 19 shared ecology authority
 * (docs/TURN19_SEED_PLAN.md section 2.4).
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js dependencies.
 * - Strict pure-data validation using own enumerable data descriptors (never invokes getters).
 * - Rejects malformed top-level inputs, dangerous/unknown/symbol keys, non-finite numbers,
 *   guest authority, invalid limits, and conflicting `commandId` bindings with frozen
 *   `{ ok: false, reason }`.
 * - Filters ineligible candidates (hidden, occluded, invisible, expired, future-dated,
 *   non-site keys, cross-world, cross-domain/floor, inaccessible, unauthorized, unreachable,
 *   unavailable, unbound, dead, unloaded, unmounted, or non-forage verbs).
 * - Orders deterministically by arrival instant, stable `siteKey`, `actorId`, `observedAt`,
 *   and `commandId` (Unicode code point order), deduplicates duplicate decisions, and
 *   truncates to `limit` after sorting and deduplication.
 * - Emits a frozen array of frozen `{ actorId, siteKey, observedAt, commandId }` entries
 *   whose `commandId` is <= 256 ASCII chars and stays stable across retries of the same
 *   decision (`commandId` or `decisionId`).
 * - Consumers: `src/app/WildernessStream.js`, `src/ai/ecology/CampSimulation.js`,
 *   `src/ai/ecology/families/WildPopulation.js`, and downstream `WP-19M` (`PlantWorld.js`).
 */

import { computeDeterministicHash128, parseIdentityId } from '../../core/IdentityIds.js';
import { subjectKey } from '../../domain/world/WorldContext.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const INPUT_KEYS = new Set(['frame', 'candidates', 'limit']);
const CANDIDATE_KEYS = new Set([
  'actorId',
  'siteKey',
  'observedAt',
  'expiresAt',
  'arrivalAt',
  'decisionId',
  'commandId',
  'verb',
  'worldId',
  'domainId',
  'floorId',
  'actorDomainId',
  'actorFloorId',
  'siteDomainId',
  'siteFloorId',
  'visible',
  'hidden',
  'occluded',
  'accessible',
  'authorized',
  'reachable',
  'available',
  'bound',
  'alive',
  'loaded',
  'mounted',
]);
const FORAGE_VERBS = new Set([
  'forage',
  'gather',
  'contest_food',
  'claim_food',
  'share_food',
  'grab',
  'take',
  'scavenge',
]);
const DEFAULT_LIMIT = 16;
const MAX_LIMIT = 256;
const MAX_CANDIDATES = 1024;
const MAX_ID_LENGTH = 256;
const MAX_SITE_KEY_LENGTH = 2048;
const MAX_JSON_DEPTH = 16;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const cleanZero = (v) => (v === 0 ? 0 : v);
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;
const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const isNonNegativeFinite = (v) => isFiniteNumber(v) && v >= 0;
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isNonNegativeSafeInt = (v) => isSafeInt(v) && v >= 0;
const isPositiveSafeInt = (v) => isSafeInt(v) && v >= 1;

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

function inspectPlainRecord(value) {
  if (!isPlainRecord(value)) return null;
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  return keys;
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

function isPureJson(value, depth, seen) {
  if (value === null) return true;
  const t = typeof value;
  if (t === 'string' || t === 'boolean') return true;
  if (t === 'number') return Number.isFinite(value);
  if (t !== 'object' || depth > MAX_JSON_DEPTH || seen.has(value)) return false;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return false;
      for (let i = 0; i < value.length; i += 1) {
        if (!isPureJson(value[i], depth + 1, seen)) return false;
      }
      return true;
    }
    const keys = inspectPlainRecord(value);
    if (!keys) return false;
    for (let i = 0; i < keys.length; i += 1) {
      if (!isPureJson(value[keys[i]], depth + 1, seen)) return false;
    }
    return true;
  } finally {
    seen.delete(value);
  }
}

function isValidWorldId(value) {
  if (!isNonEmptyTrimmed(value) || value.length > MAX_ID_LENGTH) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'world';
}

function parseCanonicalSubjectKey(raw) {
  if (
    typeof raw !== 'string' ||
    raw.length < 7 ||
    raw.length > MAX_SITE_KEY_LENGTH ||
    raw[0] !== '[' ||
    raw[raw.length - 1] !== ']'
  ) {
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
  const canonical = subjectKey({ worldId, kind, id });
  if (typeof canonical !== 'string' || canonical !== raw) return null;
  return { worldId, kind, id };
}

function decodeSiteTupleId(encoded) {
  if (
    typeof encoded !== 'string' ||
    encoded.length < 2 ||
    encoded[0] !== '[' ||
    encoded[encoded.length - 1] !== ']'
  ) {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(encoded);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 5 || JSON.stringify(parts) !== encoded) {
    return null;
  }
  const [generatorVersion, domainId, floorId, regionId, siteId] = parts;
  if (
    !isPositiveSafeInt(generatorVersion) ||
    !isSafeInt(domainId) ||
    !isSafeInt(floorId) ||
    !isNonEmptyTrimmed(regionId) ||
    !isNonEmptyTrimmed(siteId)
  ) {
    return null;
  }
  return {
    generatorVersion,
    domainId: cleanZero(domainId),
    floorId: cleanZero(floorId),
    regionId,
    siteId,
  };
}

function isValidActorId(value) {
  if (!isNonEmptyTrimmed(value) || value.length > MAX_ID_LENGTH || value.startsWith('port/')) {
    return false;
  }
  if (parseCanonicalSubjectKey(value) !== null) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind !== 'world';
}

function readAllowedFields(raw, allowedKeys, invalidReason) {
  if (!isPlainRecord(raw)) return fail(invalidReason);
  const out = {};
  const keys = Reflect.ownKeys(raw);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail(invalidReason);
    if (!allowedKeys.has(k)) return fail('unknown_field');
    out[k] = desc.value;
  }
  return out;
}

function parseFrame(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys || !isPureJson(raw, 0, new Set())) return fail('invalid_frame');
  if (!hasOwn(raw, 'worldId') || !isValidWorldId(raw.worldId)) return fail('invalid_frame');
  if (!hasOwn(raw, 'gameSec') || !isNonNegativeFinite(raw.gameSec)) return fail('invalid_frame');

  let authority = null;
  if (hasOwn(raw, 'authority') && raw.authority !== undefined) {
    if (typeof raw.authority !== 'string' || !VALID_AUTHORITIES.has(raw.authority)) {
      return fail('invalid_frame');
    }
    if (raw.authority === 'guest') return fail('guest_authority');
    authority = raw.authority;
  }

  let tick = 0;
  if (hasOwn(raw, 'tick') && raw.tick !== undefined) {
    if (!isNonNegativeSafeInt(raw.tick)) return fail('invalid_frame');
    tick = cleanZero(raw.tick);
  }

  if (hasOwn(raw, 'simMs') && raw.simMs !== undefined && !isNonNegativeFinite(raw.simMs)) {
    return fail('invalid_frame');
  }

  let paused = false;
  if (hasOwn(raw, 'paused') && raw.paused !== undefined) {
    if (typeof raw.paused !== 'boolean') return fail('invalid_frame');
    paused = raw.paused;
  }

  let domainId;
  if (hasOwn(raw, 'domainId') && raw.domainId !== undefined) {
    if (!isSafeInt(raw.domainId)) return fail('invalid_frame');
    domainId = cleanZero(raw.domainId);
  }

  let floorId;
  if (hasOwn(raw, 'floorId') && raw.floorId !== undefined) {
    if (!isSafeInt(raw.floorId)) return fail('invalid_frame');
    floorId = cleanZero(raw.floorId);
  }

  return {
    ok: true,
    worldId: raw.worldId,
    authority,
    tick,
    gameSec: cleanZero(raw.gameSec),
    paused,
    domainId,
    floorId,
  };
}

function deriveCommandId(worldId, actorId, siteKey, decisionToken) {
  return (
    'forage_v1_' +
    computeDeterministicHash128(
      JSON.stringify(['cinder:forage_request:v1', worldId, actorId, siteKey, decisionToken])
    )
  );
}

function readOptionalBool(obj, key) {
  if (!hasOwn(obj, key) || obj[key] === undefined) return { ok: true, value: undefined };
  if (typeof obj[key] !== 'boolean') return { ok: false, value: undefined };
  return { ok: true, value: obj[key] };
}

function readOptionalSafeInt(obj, key) {
  if (!hasOwn(obj, key) || obj[key] === undefined) return { ok: true, value: undefined };
  if (!isSafeInt(obj[key])) return { ok: false, value: undefined };
  return { ok: true, value: cleanZero(obj[key]) };
}

function parseCandidate(raw, frame) {
  const fields = readAllowedFields(raw, CANDIDATE_KEYS, 'invalid_candidate');
  if (fields.ok === false) return fields;

  if (!isValidActorId(fields.actorId)) return fail('invalid_candidate');
  const parsedKey = parseCanonicalSubjectKey(fields.siteKey);
  if (!parsedKey) return fail('invalid_candidate');
  if (!isNonNegativeFinite(fields.observedAt)) return fail('invalid_candidate');
  const observedAt = cleanZero(fields.observedAt);

  let expiresAt = null;
  if (fields.expiresAt !== undefined) {
    if (fields.expiresAt !== null) {
      if (!isNonNegativeFinite(fields.expiresAt) || fields.expiresAt < observedAt) {
        return fail('invalid_candidate');
      }
      expiresAt = cleanZero(fields.expiresAt);
    }
  }

  let arrivalAt = observedAt;
  if (fields.arrivalAt !== undefined) {
    if (!isNonNegativeFinite(fields.arrivalAt)) return fail('invalid_candidate');
    arrivalAt = cleanZero(fields.arrivalAt);
  }

  let decisionId;
  if (fields.decisionId !== undefined) {
    if (!isNonEmptyTrimmed(fields.decisionId) || fields.decisionId.length > MAX_ID_LENGTH) {
      return fail('invalid_candidate');
    }
    decisionId = fields.decisionId;
  }

  let explicitCommandId;
  if (fields.commandId !== undefined) {
    if (!isNonEmptyTrimmed(fields.commandId) || fields.commandId.length > MAX_ID_LENGTH) {
      return fail('invalid_candidate');
    }
    explicitCommandId = fields.commandId;
  }

  let verb = 'forage';
  if (fields.verb !== undefined) {
    if (!isNonEmptyTrimmed(fields.verb) || fields.verb.length > MAX_ID_LENGTH) {
      return fail('invalid_candidate');
    }
    verb = fields.verb;
  }

  let candidateWorldId;
  if (fields.worldId !== undefined) {
    if (!isValidWorldId(fields.worldId)) return fail('invalid_candidate');
    candidateWorldId = fields.worldId;
  }

  const domainId = readOptionalSafeInt(fields, 'domainId');
  const floorId = readOptionalSafeInt(fields, 'floorId');
  const actorDomainId = readOptionalSafeInt(fields, 'actorDomainId');
  const actorFloorId = readOptionalSafeInt(fields, 'actorFloorId');
  const siteDomainId = readOptionalSafeInt(fields, 'siteDomainId');
  const siteFloorId = readOptionalSafeInt(fields, 'siteFloorId');
  if (
    !domainId.ok ||
    !floorId.ok ||
    !actorDomainId.ok ||
    !actorFloorId.ok ||
    !siteDomainId.ok ||
    !siteFloorId.ok
  ) {
    return fail('invalid_candidate');
  }

  const visible = readOptionalBool(fields, 'visible');
  const hidden = readOptionalBool(fields, 'hidden');
  const occluded = readOptionalBool(fields, 'occluded');
  const accessible = readOptionalBool(fields, 'accessible');
  const authorized = readOptionalBool(fields, 'authorized');
  const reachable = readOptionalBool(fields, 'reachable');
  const available = readOptionalBool(fields, 'available');
  const bound = readOptionalBool(fields, 'bound');
  const alive = readOptionalBool(fields, 'alive');
  const loaded = readOptionalBool(fields, 'loaded');
  const mounted = readOptionalBool(fields, 'mounted');
  if (
    !visible.ok ||
    !hidden.ok ||
    !occluded.ok ||
    !accessible.ok ||
    !authorized.ok ||
    !reachable.ok ||
    !available.ok ||
    !bound.ok ||
    !alive.ok ||
    !loaded.ok ||
    !mounted.ok
  ) {
    return fail('invalid_candidate');
  }

  // Eligibility filters: skip ineligible candidates without rejecting sibling entries.
  if (parsedKey.kind !== 'site') return { ok: true, entry: null };
  if (parsedKey.worldId !== frame.worldId) return { ok: true, entry: null };
  if (candidateWorldId !== undefined && candidateWorldId !== frame.worldId) {
    return { ok: true, entry: null };
  }
  if (!FORAGE_VERBS.has(verb)) return { ok: true, entry: null };
  if (
    visible.value === false ||
    hidden.value === true ||
    occluded.value === true ||
    accessible.value === false ||
    authorized.value === false ||
    reachable.value === false ||
    available.value === false ||
    bound.value === false ||
    alive.value === false ||
    loaded.value === false ||
    mounted.value === false
  ) {
    return { ok: true, entry: null };
  }
  if (observedAt > frame.gameSec) return { ok: true, entry: null };
  if (expiresAt !== null && frame.gameSec >= expiresAt) return { ok: true, entry: null };

  const tuple = decodeSiteTupleId(parsedKey.id);
  if (tuple && siteDomainId.value !== undefined && siteDomainId.value !== tuple.domainId) {
    return { ok: true, entry: null };
  }
  if (tuple && siteFloorId.value !== undefined && siteFloorId.value !== tuple.floorId) {
    return { ok: true, entry: null };
  }
  const resolvedSiteDomain = siteDomainId.value ?? tuple?.domainId;
  const resolvedSiteFloor = siteFloorId.value ?? tuple?.floorId;
  const resolvedActorDomain = actorDomainId.value ?? domainId.value ?? frame.domainId;
  const resolvedActorFloor = actorFloorId.value ?? floorId.value ?? frame.floorId;

  if (
    resolvedSiteDomain !== undefined &&
    resolvedActorDomain !== undefined &&
    resolvedSiteDomain !== resolvedActorDomain
  ) {
    return { ok: true, entry: null };
  }
  if (
    resolvedSiteFloor !== undefined &&
    resolvedActorFloor !== undefined &&
    resolvedSiteFloor !== resolvedActorFloor
  ) {
    return { ok: true, entry: null };
  }
  if (frame.domainId !== undefined && resolvedSiteDomain !== undefined && resolvedSiteDomain !== frame.domainId) {
    return { ok: true, entry: null };
  }
  if (frame.floorId !== undefined && resolvedSiteFloor !== undefined && resolvedSiteFloor !== frame.floorId) {
    return { ok: true, entry: null };
  }
  if (frame.domainId !== undefined && resolvedActorDomain !== undefined && resolvedActorDomain !== frame.domainId) {
    return { ok: true, entry: null };
  }
  if (frame.floorId !== undefined && resolvedActorFloor !== undefined && resolvedActorFloor !== frame.floorId) {
    return { ok: true, entry: null };
  }

  const commandId =
    explicitCommandId ??
    deriveCommandId(
      frame.worldId,
      fields.actorId,
      fields.siteKey,
      decisionId !== undefined ? ['decision', decisionId] : ['observed', observedAt, verb]
    );

  return {
    ok: true,
    entry: {
      actorId: fields.actorId,
      siteKey: fields.siteKey,
      observedAt,
      arrivalAt,
      commandId,
    },
  };
}

function compareEntries(a, b) {
  return (
    a.arrivalAt - b.arrivalAt ||
    compareCodePoint(a.siteKey, b.siteKey) ||
    compareCodePoint(a.actorId, b.actorId) ||
    a.observedAt - b.observedAt ||
    compareCodePoint(a.commandId, b.commandId)
  );
}

/**
 * Returns true if `verb` is a forage-acquiring decision verb that initiates a
 * resource request (as opposed to yield, warn, confront, or guard_food).
 */
export function isForageVerb(verb) {
  return typeof verb === 'string' && FORAGE_VERBS.has(verb);
}

/**
 * Parses a canonical `WorldContext.subjectKey` of kind `'site'`, including the
 * optional 5-tuple local site ID (`[generatorVersion, domainId, floorId, regionId, siteId]`).
 * Returns a frozen descriptor or `null` when invalid or of another kind.
 */
export function parseSiteSubjectKey(raw) {
  const parsed = parseCanonicalSubjectKey(raw);
  if (!parsed || parsed.kind !== 'site') return null;
  const tuple = decodeSiteTupleId(parsed.id);
  return Object.freeze({
    worldId: parsed.worldId,
    kind: 'site',
    id: parsed.id,
    ...(tuple
      ? {
          generatorVersion: tuple.generatorVersion,
          domainId: tuple.domainId,
          floorId: tuple.floorId,
          regionId: tuple.regionId,
          siteId: tuple.siteId,
        }
      : {}),
  });
}

/**
 * Produces a bounded, deterministically ordered, frozen array of traceable
 * forage requests for one simulation step (`docs/TURN19_SEED_PLAN.md` section 2.4).
 *
 * Returns frozen `Array<{ actorId, siteKey, observedAt, commandId }>` on success,
 * or frozen `{ ok: false, reason }` on invalid input.
 *
 * @param {object} input
 * @param {object} input.frame Authoritative clock frame containing `worldId` and `gameSec`.
 * @param {ReadonlyArray<object>} input.candidates Forage candidate proposals for this step.
 * @param {number} [input.limit=16] Maximum emitted requests (`0..256`).
 */
export function forageRequests(input) {
  const fields = readAllowedFields(input, INPUT_KEYS, 'invalid_input');
  if (fields.ok === false) return fields;

  const frame = parseFrame(fields.frame);
  if (frame.ok === false) return frame;

  if (!isDensePlainArray(fields.candidates)) return fail('invalid_candidates');
  if (fields.candidates.length > MAX_CANDIDATES) return fail('too_many_candidates');

  let limit = DEFAULT_LIMIT;
  if (fields.limit !== undefined) {
    if (!isNonNegativeSafeInt(fields.limit) || fields.limit > MAX_LIMIT) {
      return fail('invalid_limit');
    }
    limit = cleanZero(fields.limit);
  }

  const eligible = [];
  for (let i = 0; i < fields.candidates.length; i += 1) {
    const parsed = parseCandidate(fields.candidates[i], frame);
    if (parsed.ok === false) return parsed;
    if (parsed.entry !== null) eligible.push(parsed.entry);
  }

  if (frame.paused || limit === 0 || eligible.length === 0) {
    return Object.freeze([]);
  }

  eligible.sort(compareEntries);

  const seenCommands = new Map();
  const seenActors = new Set();
  const deduped = [];
  for (let i = 0; i < eligible.length; i += 1) {
    const entry = eligible[i];
    const prior = seenCommands.get(entry.commandId);
    if (prior !== undefined) {
      if (prior.actorId !== entry.actorId || prior.siteKey !== entry.siteKey) {
        return fail('command_conflict');
      }
      continue;
    }
    seenCommands.set(entry.commandId, entry);
    if (seenActors.has(entry.actorId)) continue;
    seenActors.add(entry.actorId);
    deduped.push(entry);
  }

  const count = deduped.length > limit ? limit : deduped.length;
  const out = new Array(count);
  for (let i = 0; i < count; i += 1) {
    const item = deduped[i];
    out[i] = Object.freeze({
      actorId: item.actorId,
      siteKey: item.siteKey,
      observedAt: item.observedAt,
      commandId: item.commandId,
    });
  }
  return Object.freeze(out);
}
