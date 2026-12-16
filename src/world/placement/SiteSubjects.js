/**
 * @file src/world/placement/SiteSubjects.js
 * Canonical Turn 18 deterministic site identity, frozen `site` subject projection,
 * named-stream RNG rolling, local neighborhood food projection, and authoritative
 * `resource.gathered` fact derivation (docs/UNIVERSAL_WORLD_FRAMEWORK_PLAN.md 4.1, 4.3).
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js dependencies.
 * - Strict pure-data validation using own enumerable data descriptors (never invokes getters).
 * - Rejects malformed inputs, dangerous keys, cross-world/region/actor mismatches, replays,
 *   guest authority (for gatherFact), and bare damage/request results with frozen `{ ok: false, reason }`.
 * - Does NOT own regrowth, inventory, or harvest persistence (PlantSource/ResourceActions remain sole owners).
 */

import { parseIdentityId } from '../../core/IdentityIds.js';
import { SpatialDomainId } from '../../physics/SurfaceTypes.js';
import {
  entityRoll,
  subject,
  subjectKey,
  worldFact,
} from '../../domain/world/WorldContext.js';
import { sampleEnvironment } from '../EnvironmentSample.js';
import {
  WORLD_RNG_STREAM_NAMES,
  createRegionRngStreams,
} from '../generation/WorldRngStreams.js';
import {
  formatRegionKeyToken,
  normalizeRegionKey,
} from '../regions/RegionCheckpointManager.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const AUTHORITATIVE_MODES = new Set(['solo', 'host']);
const VALID_STREAMS = new Set(WORLD_RNG_STREAM_NAMES);
const VALID_STAGES = new Set(['ready', 'cut', 'spent', 'wild', 'hidden']);

const REGION_KEY_FIELDS = new Set(['worldId', 'domainId', 'floorId', 'regionId', 'token', 'encoded']);
const SUBJECT_KEYS = ['key', 'kind', 'tags', 'values'];
const SITE_CONTEXT_KEYS = new Set([
  'worldId',
  'frame',
  'regionKey',
  'domainId',
  'floorId',
  'generatorVersion',
  'environment',
  'environmentInput',
  'state',
  'stage',
  'simMs',
  'bound',
  'authorized',
  'edible',
  'food',
  'itemCategory',
  'capabilities',
  'tags',
  'values',
  'authority',
]);
const SITE_STATE_KEYS = new Set([
  'generation',
  'durability',
  'remaining',
  'readyAtMs',
  'stage',
  'identity',
]);
const ENV_RESULT_KEYS = new Set(['ambientC', 'rain01', 'shelter01', 'wind', 'heatC']);
const GATHER_CONTEXT_KEYS = new Set([
  'frame',
  'site',
  'actor',
  'actorId',
  'siteId',
  'hostId',
  'portId',
  'itemId',
  'cardId',
  'species',
  'credited',
  'inventoryReceipt',
  'itemIndex',
  'from',
  'conditions',
]);
const YIELD_EVENT_KEYS = new Set(['eventId', 'type', 'actorId', 'payload']);
const YIELD_PAYLOAD_KEYS = new Set([
  'hostId',
  'portId',
  'verb',
  'via',
  'from',
  'conditions',
  'items',
  'where',
  'event',
  'credited',
]);
const INV_RECEIPT_KEYS = new Set([
  'ok',
  'commandId',
  'idempotentReplay',
  'replay',
  'actorId',
  'addedEntries',
  'itemsAdded',
  'committedRevision',
  'events',
]);
const ENVELOPE_KEYS = new Set([
  'ok',
  'replay',
  'idempotentReplay',
  'commandId',
  'sequence',
  'revision',
  'events',
  'credited',
]);
const SOURCE_COMMIT_KEYS = new Set([
  'ok',
  'replay',
  'idempotentReplay',
  'committed',
  'credited',
  'eventId',
  'actorId',
  'hostId',
  'portId',
  'verb',
  'via',
  'itemId',
  'quantity',
  'remaining',
  'generation',
  'readyAtMs',
  'from',
  'conditions',
  'commandId',
  'revision',
]);
const ITEM_AMOUNT_KEYS = new Set(['itemId', 'quantity', 'quality']);

// Unverified site tags/values cannot spoof authoritative capability or state flags.
const RESERVED_SITE_TAGS = new Set([
  'site',
  'resource',
  'gatherable',
  'available',
  'food',
  'food_available',
  'edible',
  'unbound',
  'depleted',
  'cooling_down',
  'perennial',
  'requires_cut',
]);
const RESERVED_SITE_VALUES = new Set([
  'domainId',
  'floorId',
  'generatorVersion',
  'bound',
  'gatherable',
  'available',
  'edible',
  'food',
  'remaining',
  'durability',
  'maxDurability',
  'generation',
  'readyAtMs',
  'ambientC',
  'rain01',
  'shelter01',
  'heatC',
  'windX',
  'windZ',
]);

const DEFAULT_FOOD_RADIUS_M = 24;
const DEFAULT_FOOD_TTL_SEC = 600;
const MAX_JSON_DEPTH = 16;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const cleanZero = (v) => (v === 0 ? 0 : v);
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;
const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const isNonNegativeFinite = (v) => isFiniteNumber(v) && v >= 0;
const isNonNegativeSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const isPositiveSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 1;
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isValidWorldId = (v) => {
  if (!isNonEmptyTrimmed(v)) return false;
  const parsed = parseIdentityId(v);
  return !parsed.valid || parsed.kind === 'world';
};
const isValidActorId = (v) => {
  if (!isNonEmptyTrimmed(v) || v.startsWith('port/')) return false;
  if (parseCanonicalSubjectKey(v) !== null) return false;
  const parsed = parseIdentityId(v);
  return !parsed.valid || parsed.kind !== 'world';
};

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

function inspectPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  return keys;
}

function readAllowedRecord(value, allowed, invalidReason, unknownReason = 'unknown_field') {
  const keys = inspectPlainRecord(value);
  if (!keys) return fail(invalidReason);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (!allowed.has(k)) return fail(unknownReason);
    out[k] = value[k];
  }
  return { ok: true, value: out, keys };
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

function hasExactKeys(keys, expected) {
  if (keys.length !== expected.length) return false;
  const set = new Set(keys);
  for (let i = 0; i < expected.length; i += 1) {
    if (!set.has(expected[i])) return false;
  }
  return true;
}

function parseStringList(raw, { requireUnique = false } = {}) {
  if (!isDensePlainArray(raw)) return null;
  const out = [];
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isNonEmptyTrimmed(item)) return null;
    if (requireUnique && seen.has(item)) return null;
    seen.add(item);
    out.push(item);
  }
  return out;
}

function parseNumericMap(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys) return null;
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (!isNonEmptyTrimmed(k) || hasOwn(Object.prototype, k)) return null;
    const v = raw[k];
    if (!isFiniteNumber(v)) return null;
    out[k] = cleanZero(v);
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

function parseSubject(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys || !hasExactKeys(keys, SUBJECT_KEYS)) return null;
  const { key, kind, tags, values } = raw;
  const parsedKey = parseCanonicalSubjectKey(key);
  if (!parsedKey || parsedKey.kind !== kind) return null;
  if (!parseStringList(tags)) return null;
  if (!parseNumericMap(values)) return null;
  return { subject: raw, worldId: parsedKey.worldId, kind: parsedKey.kind, id: parsedKey.id };
}

function parsePosition(raw) {
  if (Array.isArray(raw)) {
    if (!isDensePlainArray(raw) || raw.length !== 3) return null;
    if (!isFiniteNumber(raw[0]) || !isFiniteNumber(raw[1]) || !isFiniteNumber(raw[2])) return null;
    return { x: cleanZero(raw[0]), y: cleanZero(raw[1]), z: cleanZero(raw[2]) };
  }
  const keys = inspectPlainRecord(raw);
  if (!keys) return null;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (k !== 'x' && k !== 'y' && k !== 'z') return null;
  }
  if (!isFiniteNumber(raw.x) || !isFiniteNumber(raw.z)) return null;
  const y = raw.y === undefined ? 0 : raw.y;
  if (!isFiniteNumber(y)) return null;
  return { x: cleanZero(raw.x), y: cleanZero(y), z: cleanZero(raw.z) };
}

function parseEnvironmentResult(raw) {
  const checked = readAllowedRecord(raw, ENV_RESULT_KEYS, 'invalid_environment', 'invalid_environment');
  if (!checked.ok) return checked;
  const { ambientC, rain01, shelter01, wind, heatC } = checked.value;
  if (
    !isFiniteNumber(ambientC) ||
    !isFiniteNumber(rain01) ||
    !isFiniteNumber(shelter01) ||
    !isFiniteNumber(heatC)
  ) {
    return fail('invalid_environment');
  }
  let windX = 0;
  let windZ = 0;
  if (wind !== undefined) {
    const wKeys = inspectPlainRecord(wind);
    if (!wKeys || !hasExactKeys(wKeys, ['x', 'z']) || !isFiniteNumber(wind.x) || !isFiniteNumber(wind.z)) {
      return fail('invalid_environment');
    }
    windX = cleanZero(wind.x);
    windZ = cleanZero(wind.z);
  }
  return {
    ok: true,
    value: {
      ambientC: cleanZero(ambientC),
      rain01: cleanZero(rain01),
      shelter01: cleanZero(shelter01),
      heatC: cleanZero(heatC),
      windX,
      windZ,
    },
  };
}

function parseFrame(raw, requireAuthority) {
  const keys = inspectPlainRecord(raw);
  if (!keys || !isPureJson(raw, 0, new Set())) return fail('invalid_frame');
  if (requireAuthority && (!hasOwn(raw, 'gameSec') || !isNonNegativeFinite(raw.gameSec))) {
    return fail('invalid_frame');
  }
  if (hasOwn(raw, 'gameSec') && !isNonNegativeFinite(raw.gameSec)) {
    return fail('invalid_frame');
  }
  if (hasOwn(raw, 'simMs') && !isNonNegativeFinite(raw.simMs)) {
    return fail('invalid_frame');
  }
  if (hasOwn(raw, 'paused') && typeof raw.paused !== 'boolean') {
    return fail('invalid_frame');
  }
  let worldId = null;
  if (hasOwn(raw, 'worldId')) {
    if (!isValidWorldId(raw.worldId)) return fail('invalid_frame');
    worldId = raw.worldId;
  } else if (requireAuthority) {
    return fail('invalid_frame');
  }
  let authority = null;
  if (hasOwn(raw, 'authority')) {
    if (typeof raw.authority !== 'string' || !VALID_AUTHORITIES.has(raw.authority)) {
      return fail('invalid_frame');
    }
    authority = raw.authority;
    if (requireAuthority && !AUTHORITATIVE_MODES.has(authority)) {
      return fail('guest_authority');
    }
  } else if (requireAuthority) {
    return fail('invalid_frame');
  }
  return {
    ok: true,
    worldId,
    authority,
    gameSec: hasOwn(raw, 'gameSec') ? cleanZero(raw.gameSec) : null,
    simMs: hasOwn(raw, 'simMs') ? cleanZero(raw.simMs) : null,
  };
}

function resolveConsistent(values, mismatchReason, validator, invalidReason) {
  let chosen;
  for (let i = 0; i < values.length; i += 1) {
    const v = values[i];
    if (v === undefined) continue;
    if (!validator(v)) return fail(invalidReason);
    const norm = typeof v === 'number' ? cleanZero(v) : v;
    if (chosen === undefined) chosen = norm;
    else if (chosen !== norm) return fail(mismatchReason);
  }
  return { ok: true, value: chosen };
}

function decodeSiteTupleId(encoded) {
  if (typeof encoded !== 'string' || encoded.length < 2 || encoded[0] !== '[' || encoded[encoded.length - 1] !== ']') {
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
  return { generatorVersion, domainId, floorId, regionId, siteId };
}

function isReservedPrefixedTag(tag) {
  return (
    RESERVED_SITE_TAGS.has(tag) ||
    tag.startsWith('domain:') ||
    tag.startsWith('floor:') ||
    tag.startsWith('stage:') ||
    tag.startsWith('capability:')
  );
}

/**
 * Normalizes a region key into `{ worldId, domainId, floorId, regionId, token, encoded }`.
 * Delegates directly to `RegionCheckpointManager.normalizeRegionKey` / `formatRegionKeyToken`
 * when `worldId` is a canonical `world_*` identity, and preserves the exact same token shape
 * for valid legacy `WorldContext` world IDs (returning `token: null` only if a legacy ID contains `|`).
 *
 * @param {object} input
 * @param {string} [expectedWorldId]
 */
export function canonicalRegionKey(input, expectedWorldId) {
  if (expectedWorldId !== undefined && !isValidWorldId(expectedWorldId)) {
    return fail('invalid_world_id');
  }
  const checked = readAllowedRecord(input, REGION_KEY_FIELDS, 'invalid_region_key', 'invalid_region_key');
  if (!checked.ok) return checked;
  const raw = checked.value;
  const worldId = raw.worldId !== undefined ? raw.worldId : expectedWorldId;
  if (!isValidWorldId(worldId)) return fail('invalid_world_id');
  if (expectedWorldId !== undefined && worldId !== expectedWorldId) {
    return fail('cross_world_identity');
  }
  const domainId = raw.domainId === undefined ? SpatialDomainId.OVERWORLD : raw.domainId;
  const floorId = raw.floorId === undefined ? 0 : raw.floorId;
  if (!isSafeInt(domainId)) return fail('invalid_domain_id');
  if (!isSafeInt(floorId)) return fail('invalid_floor_id');
  if (!isNonEmptyTrimmed(raw.regionId)) return fail('invalid_region_id');

  const normDomain = cleanZero(domainId);
  const normFloor = cleanZero(floorId);
  const parsedWorld = parseIdentityId(worldId);
  let normalized;
  let token;
  if (parsedWorld.valid && parsedWorld.kind === 'world') {
    try {
      normalized = normalizeRegionKey(
        { worldId, domainId: normDomain, floorId: normFloor, regionId: raw.regionId },
        expectedWorldId
      );
      token = formatRegionKeyToken(normalized);
    } catch {
      return fail('invalid_region_key');
    }
  } else {
    normalized = {
      worldId,
      domainId: normDomain,
      floorId: normFloor,
      regionId: raw.regionId,
    };
    token = worldId.includes('|')
      ? null
      : `${worldId}|d:${normDomain}|f:${normFloor}|r:${raw.regionId}`;
  }

  const encoded = JSON.stringify([
    normalized.worldId,
    normalized.domainId,
    normalized.floorId,
    normalized.regionId,
  ]);
  if (raw.token !== undefined && raw.token !== token) return fail('invalid_region_key');
  if (raw.encoded !== undefined && raw.encoded !== encoded) return fail('invalid_region_key');

  return Object.freeze({
    worldId: normalized.worldId,
    domainId: normalized.domainId,
    floorId: normalized.floorId,
    regionId: normalized.regionId,
    token,
    encoded,
  });
}

/**
 * Encodes a collision-free local site identifier incorporating generation version,
 * spatial domain, floor, region, and placement/site ID (plan section 4.1).
 */
export function siteSubjectId(input) {
  const checked = readAllowedRecord(
    input,
    new Set(['generatorVersion', 'domainId', 'floorId', 'regionId', 'siteId']),
    'invalid_site_id_input',
    'invalid_site_id_input'
  );
  if (!checked.ok) return checked;
  const {
    generatorVersion = 1,
    domainId = SpatialDomainId.OVERWORLD,
    floorId = 0,
    regionId,
    siteId,
  } = checked.value;
  if (!isPositiveSafeInt(generatorVersion)) return fail('invalid_generator_version');
  if (!isSafeInt(domainId)) return fail('invalid_domain_id');
  if (!isSafeInt(floorId)) return fail('invalid_floor_id');
  if (!isNonEmptyTrimmed(regionId)) return fail('invalid_region_id');
  if (!isNonEmptyTrimmed(siteId)) return fail('invalid_site_id');
  return JSON.stringify([generatorVersion, cleanZero(domainId), cleanZero(floorId), regionId, siteId]);
}

/**
 * Creates an order-invariant roll adapter backed by `WorldRngStreams` and `WorldContext.entityRoll`.
 * Never advances parent domain stream counters. Returns a frozen `{ roll, streams, stream, regionKey }`,
 * or frozen `{ ok: false, reason }` on invalid inputs.
 */
export function createSiteRoll(options) {
  const checked = readAllowedRecord(
    options,
    new Set([
      'worldId',
      'worldSeed',
      'generatorVersion',
      'domainId',
      'floorId',
      'regionId',
      'stream',
      'streams',
      'scope',
    ]),
    'invalid_roll_config',
    'invalid_roll_config'
  );
  if (!checked.ok) return checked;
  const {
    worldId,
    worldSeed,
    generatorVersion = 1,
    domainId = SpatialDomainId.OVERWORLD,
    floorId = 0,
    regionId,
    stream = 'ecology',
    streams = null,
    scope = 'site_plan',
  } = checked.value;

  if (!isValidWorldId(worldId)) return fail('invalid_world_id');
  if (!isPositiveSafeInt(generatorVersion)) return fail('invalid_generator_version');
  if (!isSafeInt(domainId)) return fail('invalid_domain_id');
  if (!isSafeInt(floorId)) return fail('invalid_floor_id');
  if (!isNonEmptyTrimmed(regionId)) return fail('invalid_region_id');
  if (typeof stream !== 'string' || !VALID_STREAMS.has(stream)) return fail('invalid_stream');
  if (!isNonEmptyTrimmed(scope)) return fail('invalid_scope');

  const normDomain = cleanZero(domainId);
  const normFloor = cleanZero(floorId);
  const regionKey = canonicalRegionKey({ worldId, domainId: normDomain, floorId: normFloor, regionId });
  if (regionKey.ok === false) return regionKey;

  let bundle = streams;
  if (bundle !== null && bundle !== undefined) {
    if (typeof bundle !== 'object' || typeof bundle.forkEntityStream !== 'function') {
      return fail('invalid_streams');
    }
  } else {
    if (!isNonEmptyTrimmed(worldSeed)) return fail('invalid_world_seed');
    try {
      bundle = createRegionRngStreams({
        worldSeed,
        generatorVersion,
        domainId: normDomain,
        floorId: normFloor,
        regionId,
      });
    } catch {
      return fail('invalid_streams');
    }
  }

  function roll(key, purpose = 'sample', ordinal = 0) {
    if (!isNonEmptyTrimmed(key)) return fail('invalid_key');
    const cellId = JSON.stringify([scope, generatorVersion, normDomain, normFloor, key]);
    const cellKey = subjectKey({ worldId, kind: 'cell', id: cellId });
    if (typeof cellKey !== 'string') return cellKey;
    return entityRoll(bundle, stream, cellKey, purpose, ordinal);
  }

  return Object.freeze({ roll, streams: bundle, stream, regionKey });
}

/**
 * Projects a wilderness or plant site into a frozen canonical `WorldContext.subject`
 * with `kind: 'site'`, capability tags derived strictly from authorized bindings/state
 * (never from asset names or unverified tags), and canonical finite numeric values.
 *
 * @param {object} site
 * @param {object} [context={}]
 * @returns {Readonly<{
 *   key: string,
 *   kind: 'site',
 *   tags: ReadonlyArray<string>,
 *   values: Readonly<Record<string, number>>
 * }> | Readonly<{ ok: false, reason: string }>}
 */
export function siteSubject(site, context = {}) {
  const siteKeys = inspectPlainRecord(site);
  if (!siteKeys) return fail('invalid_site');
  const ctxChecked = readAllowedRecord(context, SITE_CONTEXT_KEYS, 'invalid_context', 'unknown_context_field');
  if (!ctxChecked.ok) return ctxChecked;
  const ctx = ctxChecked.value;

  let parsedFrame = null;
  if (ctx.frame !== undefined) {
    parsedFrame = parseFrame(ctx.frame, false);
    if (!parsedFrame.ok) return parsedFrame;
  }

  let parsedRegionKey = null;
  if (ctx.regionKey !== undefined) {
    const rk = canonicalRegionKey(ctx.regionKey);
    if (rk.ok === false) return rk;
    parsedRegionKey = rk;
  }

  const worldCheck = resolveConsistent(
    [
      ctx.worldId,
      parsedFrame?.worldId ?? undefined,
      parsedRegionKey?.worldId,
      site.worldId,
    ],
    'cross_world_identity',
    isValidWorldId,
    'invalid_world_id'
  );
  if (!worldCheck.ok) return worldCheck;
  if (worldCheck.value === undefined) return fail('missing_world_id');
  const worldId = worldCheck.value;

  const regionCheck = resolveConsistent(
    [parsedRegionKey?.regionId, site.regionId],
    'region_mismatch',
    isNonEmptyTrimmed,
    'invalid_region_id'
  );
  if (!regionCheck.ok) return regionCheck;
  if (regionCheck.value === undefined) return fail('missing_region_id');
  const regionId = regionCheck.value;

  const domainCheck = resolveConsistent(
    [parsedRegionKey?.domainId, ctx.domainId, site.domainId],
    'region_mismatch',
    isSafeInt,
    'invalid_domain_id'
  );
  if (!domainCheck.ok) return domainCheck;
  const domainId = domainCheck.value === undefined ? SpatialDomainId.OVERWORLD : domainCheck.value;

  const floorCheck = resolveConsistent(
    [parsedRegionKey?.floorId, ctx.floorId, site.floorId],
    'region_mismatch',
    isSafeInt,
    'invalid_floor_id'
  );
  if (!floorCheck.ok) return floorCheck;
  const floorId = floorCheck.value === undefined ? 0 : floorCheck.value;

  const genCheck = resolveConsistent(
    [ctx.generatorVersion, site.generatorVersion],
    'generator_version_mismatch',
    isPositiveSafeInt,
    'invalid_generator_version'
  );
  if (!genCheck.ok) return genCheck;
  const generatorVersion = genCheck.value === undefined ? 1 : genCheck.value;

  const rawLocalId = site.siteId ?? site.instanceId ?? site.id ?? site.campId ?? site.placementId;
  if (!isNonEmptyTrimmed(rawLocalId)) return fail('missing_site_id');
  if (site.assetId !== undefined) {
    if (!isNonEmptyTrimmed(site.assetId)) return fail('invalid_asset_id');
    const explicitInstance = site.siteId ?? site.instanceId;
    if (explicitInstance === undefined && rawLocalId === site.assetId) {
      return fail('asset_id_not_instance_id');
    }
  }

  let position = null;
  const rawPos = site.center ?? site.position ?? site.at;
  if (rawPos !== undefined) {
    position = parsePosition(rawPos);
    if (!position) return fail('invalid_position');
  }

  let env = null;
  if (ctx.environment !== undefined) {
    const parsedEnv = parseEnvironmentResult(ctx.environment);
    if (!parsedEnv.ok) return parsedEnv;
    env = parsedEnv.value;
  } else if (ctx.environmentInput !== undefined) {
    const inputKeys = inspectPlainRecord(ctx.environmentInput);
    if (!inputKeys) return fail('invalid_environment');
    const query = position && !hasOwn(ctx.environmentInput, 'position')
      ? { position, ...ctx.environmentInput }
      : ctx.environmentInput;
    const sampled = sampleEnvironment(query);
    if (sampled?.ok === false) return sampled;
    const parsedEnv = parseEnvironmentResult(sampled);
    if (!parsedEnv.ok) return parsedEnv;
    env = parsedEnv.value;
  }

  let authority = parsedFrame?.authority ?? null;
  if (ctx.authority !== undefined) {
    if (typeof ctx.authority !== 'string' || !VALID_AUTHORITIES.has(ctx.authority)) {
      return fail('invalid_authority');
    }
    if (authority !== null && authority !== ctx.authority) return fail('authority_mismatch');
    authority = ctx.authority;
  }

  let state = null;
  if (ctx.state !== undefined && ctx.state !== null) {
    const stChecked = readAllowedRecord(ctx.state, SITE_STATE_KEYS, 'invalid_state', 'invalid_state');
    if (!stChecked.ok) return stChecked;
    state = stChecked.value;
    if (state.remaining !== undefined && !isNonNegativeSafeInt(state.remaining)) return fail('invalid_state');
    if (state.durability !== undefined && !isNonNegativeSafeInt(state.durability)) return fail('invalid_state');
    if (state.generation !== undefined && !isNonNegativeSafeInt(state.generation)) return fail('invalid_state');
    if (state.readyAtMs !== undefined && !isNonNegativeFinite(state.readyAtMs)) return fail('invalid_state');
  }

  const rawStage = ctx.stage ?? state?.stage ?? site.stage;
  let stage = null;
  if (rawStage !== undefined && rawStage !== null) {
    if (typeof rawStage !== 'string' || !VALID_STAGES.has(rawStage)) return fail('invalid_stage');
    stage = rawStage;
  }

  let simMs = parsedFrame?.simMs ?? null;
  if (ctx.simMs !== undefined) {
    if (!isNonNegativeFinite(ctx.simMs)) return fail('invalid_sim_ms');
    simMs = cleanZero(ctx.simMs);
  }

  const hasOptionalToken = (val) => val === undefined || val === null || isNonEmptyTrimmed(val);
  if (
    !hasOptionalToken(site.biomeId) ||
    !hasOptionalToken(site.ring) ||
    !hasOptionalToken(site.use) ||
    !hasOptionalToken(site.species) ||
    !hasOptionalToken(site.hostId) ||
    !hasOptionalToken(site.portId) ||
    !hasOptionalToken(site.itemId) ||
    !hasOptionalToken(site.cardId)
  ) {
    return fail('invalid_site');
  }

  const hasResource = Boolean(
    isNonEmptyTrimmed(site.itemId) ||
    (isNonEmptyTrimmed(site.hostId) && isNonEmptyTrimmed(site.portId)) ||
    site.use === 'forage' ||
    site.use === 'resource'
  );

  let bound;
  if (ctx.bound !== undefined || ctx.authorized !== undefined) {
    if (ctx.bound !== undefined && typeof ctx.bound !== 'boolean') return fail('invalid_context');
    if (ctx.authorized !== undefined && typeof ctx.authorized !== 'boolean') return fail('invalid_context');
    bound = (ctx.bound !== false) && (ctx.authorized !== false);
  } else if (stage === 'wild' || stage === 'hidden') {
    bound = false;
  } else if (authority === 'guest') {
    bound = hasResource && (stage === 'ready' || stage === 'cut' || stage === 'spent');
  } else if (site.bound !== undefined) {
    if (typeof site.bound !== 'boolean') return fail('invalid_site');
    bound = site.bound;
  } else {
    bound = hasResource && isNonEmptyTrimmed(site.itemId);
  }

  if (site.remaining !== undefined && !isNonNegativeSafeInt(site.remaining)) return fail('invalid_site');
  if (site.portions !== undefined && !isPositiveSafeInt(site.portions)) return fail('invalid_site');
  if (site.durability !== undefined && !isNonNegativeSafeInt(site.durability)) return fail('invalid_site');
  if (site.readyAtMs !== undefined && !isNonNegativeFinite(site.readyAtMs)) return fail('invalid_site');
  if (site.radiusM !== undefined && !isNonNegativeFinite(site.radiusM)) return fail('invalid_site');
  if (site.slope !== undefined && !isNonNegativeFinite(site.slope)) return fail('invalid_site');
  if (site.moisture01 !== undefined && (!isFiniteNumber(site.moisture01) || site.moisture01 < 0 || site.moisture01 > 1)) {
    return fail('invalid_site');
  }
  if (site.clearanceM !== undefined && !isNonNegativeFinite(site.clearanceM)) return fail('invalid_site');
  if (site.capacity !== undefined && !isNonNegativeSafeInt(site.capacity)) return fail('invalid_site');

  const remaining = state?.remaining !== undefined
    ? state.remaining
    : site.remaining !== undefined
      ? site.remaining
      : stage === 'spent' || stage === 'hidden'
        ? 0
        : bound && hasResource
          ? (site.portions ?? 1)
          : 0;
  const readyAtMs = state?.readyAtMs ?? site.readyAtMs ?? null;
  const ready = Boolean(
    bound &&
    hasResource &&
    stage !== 'spent' &&
    stage !== 'hidden' &&
    stage !== 'wild' &&
    remaining > 0 &&
    (readyAtMs === null || simMs === null || simMs >= readyAtMs)
  );
  const gatherable = Boolean(bound && hasResource);
  const available = Boolean(gatherable && ready);

  let edible = false;
  if (ctx.edible !== undefined || ctx.food !== undefined) {
    if (ctx.edible !== undefined && typeof ctx.edible !== 'boolean') return fail('invalid_context');
    if (ctx.food !== undefined && typeof ctx.food !== 'boolean') return fail('invalid_context');
    edible = Boolean(ctx.edible ?? ctx.food);
  } else if (ctx.itemCategory !== undefined) {
    if (!isNonEmptyTrimmed(ctx.itemCategory)) return fail('invalid_context');
    const cat = ctx.itemCategory.toLowerCase();
    edible = cat === 'food' || cat === 'meal' || cat === 'ration';
  } else if (authority !== 'guest') {
    edible = site.edible === true || site.food === true;
  }

  let capabilities = [];
  if (ctx.capabilities !== undefined) {
    capabilities = parseStringList(ctx.capabilities);
    if (!capabilities) return fail('invalid_capabilities');
  } else if (authority !== 'guest' && site.capabilities !== undefined) {
    capabilities = parseStringList(site.capabilities);
    if (!capabilities) return fail('invalid_capabilities');
  }

  const tags = ['site', `domain:${domainId}`, `floor:${floorId}`];
  if (isNonEmptyTrimmed(site.biomeId)) tags.push(`biome:${site.biomeId}`);
  if (isNonEmptyTrimmed(site.ring)) tags.push(`ring:${site.ring}`);
  if (isNonEmptyTrimmed(site.use)) tags.push(`use:${site.use}`);
  if (isNonEmptyTrimmed(site.species)) tags.push(`species:${site.species}`);

  for (const [field, prefix] of [
    ['features', ''],
    ['ruleIds', 'rule:'],
    ['from', 'habitat:'],
    ['conditions', 'condition:'],
  ]) {
    if (site[field] === undefined) continue;
    const list = parseStringList(site[field]);
    if (!list) return fail('invalid_site');
    for (let i = 0; i < list.length; i += 1) {
      const entry = list[i];
      if (!prefix && isReservedPrefixedTag(entry)) continue;
      tags.push(prefix + entry);
    }
  }

  if (authority !== 'guest' && site.tags !== undefined) {
    const rawSiteTags = parseStringList(site.tags);
    if (!rawSiteTags) return fail('invalid_site');
    for (let i = 0; i < rawSiteTags.length; i += 1) {
      if (!isReservedPrefixedTag(rawSiteTags[i])) tags.push(rawSiteTags[i]);
    }
  }
  if (ctx.tags !== undefined) {
    const rawCtxTags = parseStringList(ctx.tags);
    if (!rawCtxTags) return fail('invalid_tags');
    for (let i = 0; i < rawCtxTags.length; i += 1) {
      if (!isReservedPrefixedTag(rawCtxTags[i])) tags.push(rawCtxTags[i]);
    }
  }

  if (hasResource) {
    if (bound) {
      tags.push('resource', 'gatherable');
      if (available) tags.push('available');
      else if (remaining === 0 || stage === 'spent') tags.push('depleted');
      else if (remaining > 0 && stage !== 'hidden') tags.push('cooling_down');
    } else {
      tags.push('unbound');
    }
  }
  if (stage !== null) tags.push(`stage:${stage}`);
  if (edible && bound) tags.push('edible');
  if (edible && available) tags.push('food', 'food_available');
  if (site.perennial === true) tags.push('perennial');
  if (site.requiresCut === true) tags.push('requires_cut');
  if (bound) {
    for (let i = 0; i < capabilities.length; i += 1) {
      tags.push(`capability:${capabilities[i]}`);
    }
  }

  const values = {};
  if (authority !== 'guest' && site.values !== undefined) {
    const extra = parseNumericMap(site.values);
    if (!extra) return fail('invalid_values');
    for (const [k, v] of Object.entries(extra)) {
      if (!RESERVED_SITE_VALUES.has(k)) values[k] = v;
    }
  }
  if (ctx.values !== undefined) {
    const extra = parseNumericMap(ctx.values);
    if (!extra) return fail('invalid_values');
    for (const [k, v] of Object.entries(extra)) {
      if (!RESERVED_SITE_VALUES.has(k)) values[k] = v;
    }
  }

  values.domainId = domainId;
  values.floorId = floorId;
  values.generatorVersion = generatorVersion;
  if (position) {
    values.x = position.x;
    values.y = position.y;
    values.z = position.z;
  }
  if (site.radiusM !== undefined) values.radiusM = cleanZero(site.radiusM);
  if (site.slope !== undefined) values.slope = cleanZero(site.slope);
  if (site.moisture01 !== undefined) values.moisture01 = cleanZero(site.moisture01);
  if (site.clearanceM !== undefined) values.clearanceM = cleanZero(site.clearanceM);
  if (site.capacity !== undefined) values.capacity = cleanZero(site.capacity);

  values.bound = bound ? 1 : 0;
  values.gatherable = gatherable ? 1 : 0;
  values.available = available ? 1 : 0;
  values.edible = edible && bound ? 1 : 0;
  values.food = edible && available ? 1 : 0;
  if (hasResource || state?.remaining !== undefined || site.remaining !== undefined) {
    values.remaining = cleanZero(remaining);
  }
  const durability = state?.durability ?? site.durability;
  if (durability !== undefined) values.durability = cleanZero(durability);
  if (site.durability !== undefined) values.maxDurability = cleanZero(site.durability);
  if (state?.generation !== undefined) values.generation = cleanZero(state.generation);
  else if (hasResource && bound) values.generation = 0;
  if (readyAtMs !== null) values.readyAtMs = cleanZero(readyAtMs);
  if (env) {
    values.ambientC = env.ambientC;
    values.rain01 = env.rain01;
    values.shelter01 = env.shelter01;
    values.heatC = env.heatC;
    values.windX = env.windX;
    values.windZ = env.windZ;
  }

  const encodedId = siteSubjectId({
    generatorVersion,
    domainId,
    floorId,
    regionId,
    siteId: rawLocalId,
  });
  if (typeof encodedId !== 'string') return encodedId;

  return subject({ worldId, kind: 'site', id: encodedId, tags, values });
}

function parseItemAmountList(raw) {
  if (!isDensePlainArray(raw) || raw.length === 0) return null;
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const checked = readAllowedRecord(raw[i], ITEM_AMOUNT_KEYS, 'invalid_items', 'invalid_items');
    if (!checked.ok) return null;
    const { itemId, quantity } = checked.value;
    if (!isNonEmptyTrimmed(itemId) || !isPositiveSafeInt(quantity)) return null;
    out.push({ itemId, quantity });
  }
  return out;
}

function parseYieldEvent(raw) {
  const checked = readAllowedRecord(raw, YIELD_EVENT_KEYS, 'invalid_receipt', 'invalid_receipt');
  if (!checked.ok) return checked;
  const { eventId, type, actorId, payload } = checked.value;
  if (type !== 'world.yield_collected') return fail('unsupported_event_type');
  if (!isNonEmptyTrimmed(eventId)) return fail('invalid_receipt');
  if (!isValidActorId(actorId)) return fail('invalid_actor_id');

  const pChecked = readAllowedRecord(payload, YIELD_PAYLOAD_KEYS, 'invalid_receipt', 'invalid_receipt');
  if (!pChecked.ok) return pChecked;
  const p = pChecked.value;
  if (!isNonEmptyTrimmed(p.hostId) || !isNonEmptyTrimmed(p.portId)) return fail('invalid_receipt');
  if (p.verb !== 'gather' || p.via !== 'gather') return fail('unsupported_gather_verb');
  const from = parseStringList(p.from);
  if (!from || from.length !== 1) return fail('invalid_receipt');
  const conditions = p.conditions === undefined ? [] : parseStringList(p.conditions);
  if (!conditions) return fail('invalid_receipt');
  const items = parseItemAmountList(p.items);
  if (!items) return fail('invalid_receipt');
  if (p.credited !== undefined && typeof p.credited !== 'boolean') return fail('invalid_receipt');

  return {
    ok: true,
    value: {
      source: 'yield_event',
      baseReceiptId: eventId,
      receiptEventId: eventId,
      actorId,
      hostId: p.hostId,
      portId: p.portId,
      from,
      conditions,
      items,
      credited: p.credited,
    },
  };
}

function parseInventoryReceipt(raw) {
  const checked = readAllowedRecord(raw, INV_RECEIPT_KEYS, 'invalid_receipt', 'invalid_receipt');
  if (!checked.ok) return checked;
  const r = checked.value;
  if (r.ok !== true) return fail('unsuccessful_receipt');
  if (r.idempotentReplay === true || r.replay === true) return fail('idempotent_replay');
  if (r.idempotentReplay !== false) return fail('invalid_receipt');
  if (r.replay !== undefined && r.replay !== false) return fail('invalid_receipt');
  if (!isNonEmptyTrimmed(r.commandId)) return fail('invalid_receipt');
  if (!isValidActorId(r.actorId)) return fail('invalid_actor_id');
  if (!isPositiveSafeInt(r.committedRevision)) return fail('invalid_receipt');
  const items = parseItemAmountList(r.itemsAdded);
  if (!items) return fail('invalid_receipt');
  if (!isDensePlainArray(r.events) || r.events.length === 0) return fail('missing_inventory_event');

  let matched = false;
  for (let i = 0; i < r.events.length; i += 1) {
    const ev = r.events[i];
    if (!inspectPlainRecord(ev)) return fail('invalid_receipt');
    if (ev.type !== 'inventory.items_added') continue;
    const expectedNullCmd = r.commandId === `inv_add_${r.committedRevision}`;
    const cmdMatches = ev.causedByCommandId === r.commandId || (expectedNullCmd && ev.causedByCommandId === null);
    if (ev.actorId !== r.actorId || ev.revision !== r.committedRevision || !cmdMatches) continue;
    if (!inspectPlainRecord(ev.payload) || ev.payload.actorId !== r.actorId) continue;
    const evItems = parseItemAmountList(ev.payload.itemsAdded);
    if (!evItems || evItems.length !== items.length) continue;
    const same = evItems.every((e, idx) => e.itemId === items[idx].itemId && e.quantity === items[idx].quantity);
    if (same) {
      matched = true;
      break;
    }
  }
  if (!matched) return fail('missing_inventory_event');

  return {
    ok: true,
    value: {
      source: 'inventory_receipt',
      baseReceiptId: r.commandId,
      commandId: r.commandId,
      revision: r.committedRevision,
      actorId: r.actorId,
      items,
      credited: true,
    },
  };
}

function parseSourceCommitReceipt(raw) {
  const checked = readAllowedRecord(raw, SOURCE_COMMIT_KEYS, 'invalid_receipt', 'invalid_receipt');
  if (!checked.ok) return checked;
  const r = checked.value;
  if (r.ok !== true) return fail('unsuccessful_receipt');
  if (r.replay === true || r.idempotentReplay === true) return fail('idempotent_replay');
  if (r.replay !== undefined && r.replay !== false) return fail('invalid_receipt');
  if (r.idempotentReplay !== undefined && r.idempotentReplay !== false) return fail('invalid_receipt');
  if (r.committed !== true || r.credited !== false) return fail('invalid_receipt');
  if (
    !isNonEmptyTrimmed(r.eventId) ||
    !isValidActorId(r.actorId) ||
    !isNonEmptyTrimmed(r.hostId) ||
    !isNonEmptyTrimmed(r.portId) ||
    r.verb !== 'gather' ||
    r.via !== 'gather' ||
    !isNonEmptyTrimmed(r.itemId) ||
    !isPositiveSafeInt(r.quantity) ||
    !isNonNegativeSafeInt(r.remaining)
  ) {
    return fail('invalid_receipt');
  }
  if (r.generation !== undefined && !isNonNegativeSafeInt(r.generation)) return fail('invalid_receipt');
  if (r.readyAtMs !== undefined && !isNonNegativeFinite(r.readyAtMs)) return fail('invalid_receipt');
  if (r.commandId !== undefined && !isNonEmptyTrimmed(r.commandId)) return fail('invalid_receipt');
  if (r.revision !== undefined && !isNonNegativeSafeInt(r.revision)) return fail('invalid_receipt');
  const from = r.from === undefined ? undefined : parseStringList(r.from);
  if (r.from !== undefined && (!from || from.length !== 1)) return fail('invalid_receipt');
  const conditions = r.conditions === undefined ? undefined : parseStringList(r.conditions);
  if (r.conditions !== undefined && !conditions) return fail('invalid_receipt');

  return {
    ok: true,
    value: {
      source: 'source_commit',
      baseReceiptId: r.eventId,
      receiptEventId: r.eventId,
      actorId: r.actorId,
      hostId: r.hostId,
      portId: r.portId,
      items: [{ itemId: r.itemId, quantity: r.quantity }],
      credited: false,
      ...(from !== undefined ? { from } : {}),
      ...(conditions !== undefined ? { conditions } : {}),
      ...(r.commandId !== undefined ? { commandId: r.commandId } : {}),
      ...(r.revision !== undefined ? { revision: r.revision } : {}),
    },
  };
}

function extractGatherReceipt(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys) return fail('invalid_receipt');
  if (hasOwn(raw, 'ok') && raw.ok !== true) return fail('unsuccessful_receipt');
  if (raw.replay === true || raw.idempotentReplay === true) return fail('idempotent_replay');
  if (hasOwn(raw, 'replay') && raw.replay !== false) return fail('invalid_receipt');
  if (hasOwn(raw, 'idempotentReplay') && raw.idempotentReplay !== false) return fail('invalid_receipt');

  if (!hasOwn(raw, 'ok') && raw.type === 'world.yield_collected') {
    return parseYieldEvent(raw);
  }
  if (hasOwn(raw, 'ok')) {
    if (hasOwn(raw, 'committedRevision') || hasOwn(raw, 'itemsAdded')) {
      return parseInventoryReceipt(raw);
    }
    if (raw.committed === true && raw.credited === false) {
      return parseSourceCommitReceipt(raw);
    }
    if (hasOwn(raw, 'events')) {
      const envChecked = readAllowedRecord(raw, ENVELOPE_KEYS, 'invalid_receipt', 'invalid_receipt');
      if (!envChecked.ok) return envChecked;
      const env = envChecked.value;
      if (env.commandId !== undefined && !isNonEmptyTrimmed(env.commandId)) return fail('invalid_receipt');
      if (env.sequence !== undefined && !isPositiveSafeInt(env.sequence)) return fail('invalid_receipt');
      if (env.revision !== undefined && !isNonNegativeSafeInt(env.revision)) return fail('invalid_receipt');
      if (env.credited !== undefined && typeof env.credited !== 'boolean') return fail('invalid_receipt');
      if (!isDensePlainArray(env.events) || env.events.length === 0) return fail('missing_yield_event');
      const yields = [];
      for (let i = 0; i < env.events.length; i += 1) {
        const ev = env.events[i];
        if (!inspectPlainRecord(ev)) return fail('invalid_receipt');
        if (ev.type === 'world.yield_collected') yields.push(ev);
      }
      if (yields.length === 0) return fail('missing_yield_event');
      if (yields.length > 1) return fail('ambiguous_yield_events');
      const parsed = parseYieldEvent(yields[0]);
      if (!parsed.ok) return parsed;
      if (
        parsed.value.credited !== undefined &&
        env.credited !== undefined &&
        parsed.value.credited !== env.credited
      ) {
        return fail('credited_mismatch');
      }
      return {
        ok: true,
        value: {
          ...parsed.value,
          credited: parsed.value.credited ?? env.credited,
          ...(env.commandId !== undefined ? { commandId: env.commandId } : {}),
          ...(env.revision !== undefined ? { revision: env.revision } : {}),
        },
      };
    }
  }
  return fail('invalid_receipt');
}

/**
 * Derives an authoritative frozen `resource.gathered` `worldFact` (plan section 4.3)
 * strictly from a committed resource-yield or inventory receipt.
 *
 * Accepts:
 * - `ResourceActions` / `InteractionAuthority` envelope with a `world.yield_collected` event.
 * - A standalone `world.yield_collected` event (`verb === 'gather'`, `via === 'gather'`).
 * - A committed `InventoryService.addItems` / `collectWorldYield` receipt (`idempotentReplay === false`).
 * - An explicit pending-credit source-commit receipt (`committed: true, credited: false`).
 *
 * Rejects bare `{ ok: true }` results, `PlantSource.damage` hits, replays, guest authority,
 * empty/missing yield events, and any identity mismatch against `context`.
 */
export function gatherFact(receipt, context) {
  const extracted = extractGatherReceipt(receipt);
  if (!extracted.ok) return extracted;
  const core = extracted.value;

  const ctxChecked = readAllowedRecord(context, GATHER_CONTEXT_KEYS, 'invalid_context', 'unknown_context_field');
  if (!ctxChecked.ok) return ctxChecked;
  const ctx = ctxChecked.value;

  if (!hasOwn(ctx, 'frame') || !hasOwn(ctx, 'site')) return fail('invalid_context');
  const parsedFrame = parseFrame(ctx.frame, true);
  if (!parsedFrame.ok) return parsedFrame;

  const parsedSite = parseSubject(ctx.site);
  if (!parsedSite || parsedSite.kind !== 'site') return fail('invalid_site_subject');
  if (parsedSite.worldId !== parsedFrame.worldId) return fail('cross_world_identity');

  let parsedActor = null;
  if (ctx.actor !== undefined) {
    parsedActor = parseSubject(ctx.actor);
    if (!parsedActor || parsedActor.kind !== 'actor') return fail('invalid_actor_subject');
    if (parsedActor.worldId !== parsedFrame.worldId) return fail('cross_world_identity');
  }
  let actorId = ctx.actorId;
  if (actorId !== undefined) {
    if (!isValidActorId(actorId)) return fail('invalid_actor_id');
    if (parsedActor && parsedActor.id !== actorId) return fail('actor_mismatch');
  } else if (parsedActor) {
    if (!isValidActorId(parsedActor.id)) return fail('invalid_actor_id');
    actorId = parsedActor.id;
  } else {
    return fail('invalid_actor_id');
  }
  if (core.actorId !== actorId) return fail('actor_mismatch');

  const actorKey = parsedActor
    ? parsedActor.subject.key
    : subjectKey({ worldId: parsedFrame.worldId, kind: 'actor', id: actorId });
  if (typeof actorKey !== 'string') return actorKey;

  const decodedTuple = decodeSiteTupleId(parsedSite.id);
  const localSiteId = decodedTuple ? decodedTuple.siteId : parsedSite.id;
  if (ctx.siteId !== undefined) {
    if (!isNonEmptyTrimmed(ctx.siteId)) return fail('invalid_site_id');
    if (ctx.siteId !== localSiteId && ctx.siteId !== parsedSite.id) return fail('site_mismatch');
  }

  let hostId = core.hostId;
  if (ctx.hostId !== undefined) {
    if (!isNonEmptyTrimmed(ctx.hostId)) return fail('invalid_host_id');
    if (hostId !== undefined && hostId !== ctx.hostId) return fail('host_mismatch');
    hostId = ctx.hostId;
  } else if (hostId !== undefined && hostId !== localSiteId) {
    return fail('site_mismatch');
  }

  let portId = core.portId;
  if (ctx.portId !== undefined) {
    if (!isNonEmptyTrimmed(ctx.portId)) return fail('invalid_port_id');
    if (portId !== undefined && portId !== ctx.portId) return fail('port_mismatch');
    portId = ctx.portId;
  }

  let itemIndex = 0;
  if (ctx.itemIndex !== undefined) {
    if (!isNonNegativeSafeInt(ctx.itemIndex) || ctx.itemIndex >= core.items.length) {
      return fail('invalid_item_index');
    }
    itemIndex = ctx.itemIndex;
  } else if (core.items.length > 1) {
    return fail('ambiguous_multi_item_receipt');
  }
  const chosen = core.items[itemIndex];

  if (ctx.itemId !== undefined) {
    if (!isNonEmptyTrimmed(ctx.itemId)) return fail('invalid_item_id');
    if (ctx.itemId !== chosen.itemId) return fail('item_mismatch');
  }
  if (!decodedTuple && localSiteId === chosen.itemId) {
    return fail('asset_id_not_instance_id');
  }

  if (ctx.credited !== undefined && typeof ctx.credited !== 'boolean') {
    return fail('invalid_credited');
  }

  let invParsed = null;
  if (ctx.inventoryReceipt !== undefined) {
    const checkedInv = parseInventoryReceipt(ctx.inventoryReceipt);
    if (!checkedInv.ok) return checkedInv;
    invParsed = checkedInv.value;
    if (invParsed.actorId !== actorId) return fail('actor_mismatch');
    if (core.source === 'yield_event') {
      const expectedCmd = `port/yield/${core.baseReceiptId}`;
      if (invParsed.commandId !== expectedCmd && invParsed.commandId !== core.commandId) {
        return fail('inventory_receipt_mismatch');
      }
    } else if (core.source === 'inventory_receipt' && invParsed.commandId !== core.commandId) {
      return fail('inventory_receipt_mismatch');
    } else if (core.source === 'source_commit') {
      return fail('credited_mismatch');
    }
    const matching = invParsed.items.find(
      (row) => row.itemId === chosen.itemId && row.quantity === chosen.quantity
    );
    if (!matching) return fail('inventory_receipt_mismatch');
  }

  let credited;
  if (core.source === 'inventory_receipt') {
    if (ctx.credited === false) return fail('credited_mismatch');
    credited = true;
  } else if (core.source === 'source_commit') {
    if (ctx.credited === true) return fail('credited_mismatch');
    credited = false;
  } else {
    if (core.credited !== undefined && ctx.credited !== undefined && core.credited !== ctx.credited) {
      return fail('credited_mismatch');
    }
    credited = ctx.credited ?? core.credited ?? true;
    if (invParsed && credited !== true) return fail('credited_mismatch');
  }

  const from = core.from ?? (ctx.from === undefined ? undefined : parseStringList(ctx.from));
  if (ctx.from !== undefined && core.from === undefined && (!from || from.length !== 1)) {
    return fail('invalid_context');
  }
  const conditions = core.conditions ?? (ctx.conditions === undefined ? undefined : parseStringList(ctx.conditions));
  if (ctx.conditions !== undefined && core.conditions === undefined && !conditions) {
    return fail('invalid_context');
  }
  if (ctx.cardId !== undefined && !isNonEmptyTrimmed(ctx.cardId)) return fail('invalid_context');
  if (ctx.species !== undefined && !isNonEmptyTrimmed(ctx.species)) return fail('invalid_context');

  const revision = core.revision ?? invParsed?.revision;
  const commandId = core.commandId ?? invParsed?.commandId;
  const payload = {
    credited,
    itemId: chosen.itemId,
    quantity: chosen.quantity,
    siteId: localSiteId,
    via: 'gather',
  };
  if (ctx.cardId !== undefined) payload.cardId = ctx.cardId;
  if (commandId !== undefined) payload.commandId = commandId;
  if (conditions !== undefined) payload.conditions = conditions;
  if (from !== undefined) payload.from = from;
  if (hostId !== undefined) payload.hostId = hostId;
  if (portId !== undefined) payload.portId = portId;
  if (core.receiptEventId !== undefined) payload.receiptEventId = core.receiptEventId;
  if (revision !== undefined) payload.revision = revision;
  if (ctx.species !== undefined) payload.species = ctx.species;

  const eventId = `resource.gathered:${JSON.stringify([
    core.baseReceiptId,
    'gather',
    parsedSite.id,
    itemIndex,
  ])}`;

  return worldFact({
    eventId,
    type: 'resource.gathered',
    actorId,
    sourceKey: parsedSite.subject.key,
    targetKey: actorKey,
    gameSec: parsedFrame.gameSec,
    payload,
  });
}

/**
 * Projects a bounded local set of site subjects into `DecisionPolicy`-compatible
 * `known` records and `CampSimulation`/`WildPopulation` food observation cues.
 * Includes only bound, currently available, edible sites in the same domain/floor
 * within `maxDistanceM` (and passing optional `canSee`). Never scans globally.
 */
export function knownFoodFromSites(sites, context = {}) {
  if (!sites || typeof sites[Symbol.iterator] !== 'function') return fail('invalid_sites');
  const ctxKeys = inspectPlainRecord(context);
  if (!ctxKeys) return fail('invalid_context');
  const origin = parsePosition(context.origin);
  if (!origin) return fail('invalid_origin');
  const maxDistanceM = context.maxDistanceM === undefined ? DEFAULT_FOOD_RADIUS_M : context.maxDistanceM;
  if (!isNonNegativeFinite(maxDistanceM)) return fail('invalid_distance');
  const maxVerticalM = context.maxVerticalM;
  if (maxVerticalM !== undefined && !isNonNegativeFinite(maxVerticalM)) return fail('invalid_distance');
  const domainId = context.domainId;
  const floorId = context.floorId;
  if (domainId !== undefined && !isSafeInt(domainId)) return fail('invalid_domain_id');
  if (floorId !== undefined && !isSafeInt(floorId)) return fail('invalid_floor_id');
  const canSee = context.canSee;
  if (canSee !== undefined && typeof canSee !== 'function') return fail('invalid_can_see');
  const suppressed = context.suppressedKeys instanceof Set ? context.suppressedKeys : null;

  let observedAt = context.observedAt;
  if (observedAt === undefined) {
    observedAt = isNonNegativeFinite(context.frame?.gameSec)
      ? context.frame.gameSec
      : isNonNegativeFinite(context.frame?.gameSeconds)
        ? context.frame.gameSeconds
        : 0;
  }
  if (!isNonNegativeFinite(observedAt)) return fail('invalid_observed_at');
  observedAt = cleanZero(observedAt);

  let expiresAt;
  if (context.expiresAt !== undefined) {
    if (context.expiresAt !== null && (!isNonNegativeFinite(context.expiresAt) || context.expiresAt < observedAt)) {
      return fail('invalid_expires_at');
    }
    expiresAt = context.expiresAt === null ? null : cleanZero(context.expiresAt);
  } else {
    const ttl = context.ttlSec === undefined ? DEFAULT_FOOD_TTL_SEC : context.ttlSec;
    if (!isNonNegativeFinite(ttl)) return fail('invalid_ttl');
    expiresAt = cleanZero(observedAt + ttl);
  }
  const simMs = isNonNegativeFinite(context.simMs)
    ? cleanZero(context.simMs)
    : isNonNegativeFinite(context.frame?.simMs)
      ? cleanZero(context.frame.simMs)
      : 0;

  const seen = new Set();
  const entries = [];
  for (const item of sites) {
    if (!item || typeof item !== 'object') continue;
    const rawSubj = item.kind === 'site' && item.key ? item : item.subject;
    const parsed = parseSubject(rawSubj);
    if (!parsed || parsed.kind !== 'site') continue;
    const subj = parsed.subject;
    if (seen.has(subj.key) || suppressed?.has(subj.key)) continue;
    seen.add(subj.key);

    if (
      subj.values.bound !== 1 ||
      subj.values.available !== 1 ||
      subj.values.food !== 1 ||
      !subj.tags.includes('food_available')
    ) {
      continue;
    }
    if (domainId !== undefined && subj.values.domainId !== domainId) continue;
    if (floorId !== undefined && subj.values.floorId !== floorId) continue;

    const pos = item.position
      ? parsePosition(item.position)
      : item.center
        ? parsePosition(item.center)
        : isFiniteNumber(subj.values.x) && isFiniteNumber(subj.values.z)
          ? { x: cleanZero(subj.values.x), y: cleanZero(subj.values.y ?? 0), z: cleanZero(subj.values.z) }
          : null;
    if (!pos) continue;
    const dist = Math.hypot(pos.x - origin.x, pos.z - origin.z);
    if (!Number.isFinite(dist) || dist > maxDistanceM) continue;
    if (maxVerticalM !== undefined && Math.abs(pos.y - origin.y) > maxVerticalM) continue;
    if (canSee) {
      try {
        if (canSee(pos, item) !== true) continue;
      } catch {
        continue;
      }
    }

    const tuple = decodeSiteTupleId(parsed.id);
    const knownRecord = Object.freeze({
      key: subj.key,
      observedAt,
      expiresAt,
      kind: 'food',
      verb: 'forage',
      sourceKey: subj.key,
      visible: true,
      tags: Object.freeze(['available', 'food', 'site']),
    });
    const cue = Object.freeze({
      kind: 'food',
      sourceId: subj.key,
      origin: Object.freeze({ x: pos.x, y: pos.y, z: pos.z }),
      simMs,
      visible: true,
      occlusion: false,
      ...(item.owned === true ? { owned: true } : {}),
      ...(isNonEmptyTrimmed(item.ownerId) ? { ownerId: item.ownerId } : {}),
    });
    entries.push(
      Object.freeze({
        key: subj.key,
        siteId: tuple ? tuple.siteId : parsed.id,
        position: Object.freeze({ x: pos.x, y: pos.y, z: pos.z }),
        distanceM: cleanZero(dist),
        subject: subj,
        known: knownRecord,
        cue,
      })
    );
  }

  entries.sort((a, b) => a.distanceM - b.distanceM || compareCodePoint(a.key, b.key));
  return Object.freeze({
    entries: Object.freeze(entries),
    known: Object.freeze(entries.map((e) => e.known)),
    cues: Object.freeze(entries.map((e) => e.cue)),
  });
}
