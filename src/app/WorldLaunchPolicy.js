/**
 * @file src/app/WorldLaunchPolicy.js
 * Pure, descriptor-safe launch policy resolver for Turn 23
 * (docs/TURN23_WORLD_MODEL_PLAN.md section 2).
 *
 * Exports and production consumers (1 named export):
 * - `resolveWorldLaunch({ mode, saved, requested, capabilities })`:
 *   Consumed by `WP-23AM` (`src/app/SessionPlayControls.js`) and referenced by
 *   `WP-23S` (`src/ui/hud/WorldOptionsView.js`).
 *
 * Guarantees:
 * - Zero mutable module state, zero clocks, zero timers, zero RNG, zero DOM,
 *   zero network/fs I/O, zero reverse imports of `src/main.js`, and zero
 *   mutation or installation side effects on caller inputs.
 * - Strict descriptor-only inspection of all inputs (never invokes getters;
 *   rejects dangerous keys, symbol keys, non-enumerable properties, non-plain
 *   objects, sparse/extra-key arrays, non-finite numbers, implicit numeric or
 *   boolean coercions, cycles, depth overflow, and unknown or untrusted keys).
 * - Separates saveable simulation options (`seed`) from ephemeral per-session
 *   permissions and availability (`local`). When unconfigured (or when all
 *   saveable options are omitted/disabled), `seed` remains `undefined` and no
 *   empty object or omitted subtree is synthesized.
 * - Never emits functions, service instances, URLs, endpoints, tokens, or
 *   model identifiers in `seed` or `local`.
 * - Treats `capabilities` (application implementation, host negotiation, and
 *   verified dependencies) as the sole source of authorization; URL/save/client
 *   booleans cannot grant capabilities. Expansion pack remains double-gated on
 *   `expansionPackApproved === true && expansionPackEnabled === true`.
 * - Delegates final compatibility, version-axis, digest, growth, and room
 *   admission checks to `createSeedSession` (disposing every probe immediately).
 * - Returns a deeply frozen `{ ok: true, mode, seed, local, blocked }` on
 *   success, or a deeply frozen `{ ok: false, reason, ... }` on rejection.
 */

import { LocalNpcLlmAdapter } from '../ai/npc/LocalNpcLlmAdapter.js';
import { parseIdentityId } from '../core/IdentityIds.js';
import { createSeedSession } from './SeedSession.js';

const GROWTH_CONFIG_VERSION = 1;
const DEFAULT_NEW_GENERATOR_VERSION = 2;
const HARD_MAX_REGIONS = 4096;
const MAX_TRACE_LIMIT = 16384;
const MAX_DELEGATED_IDS = 256;
const MAX_FEATURE_IDS = 256;
const MAX_REQUIRED_FEATURES = 64;
const MAX_ID_LENGTH = 256;
const MAX_MODEL_LENGTH = 128;
const MAX_ENDPOINT_LENGTH = 512;
const MAX_OBJECT_KEYS = 128;
const MAX_ARRAY_LENGTH = 256;
const MAX_JSON_DEPTH = 32;

const RESIDENT_FEATURE = 'resident_actions_v1';
const OLLAMA_PROVIDER = 'ollama';
const OLLAMA_GENERATE_PATH = '/api/generate';
const DEFAULT_SUPPORTED_PROVIDERS = Object.freeze([OLLAMA_PROVIDER]);
const PROBE_WORLD_ID = 'world_00000000000000000000';

const HEX32_RE = /^[0-9a-f]{32}$/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const LITERAL_LOOPBACK_RE =
  /^https?:\/\/(127\.0\.0\.1|\[::1\]):([1-9]\d{0,4})(\/[a-zA-Z0-9_./-]*)?$/;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_MODES = new Set(['new', 'restore', 'room']);
const VALID_ROOM_ROLES = new Set(['host', 'guest']);
const VALID_ROOM_ACTIONS = new Set(['create', 'host', 'join', 'reconnect']);

const TOP_LEVEL_KEYS = new Set(['mode', 'saved', 'requested', 'capabilities']);

const UNTRUSTED_AUTHORITY_KEYS = new Set([
  'capabilities',
  'supported',
  'available',
  'authority',
  'role',
  'expansionPackApproved',
  'expansionPackEnabled',
  'negotiated',
  'negotiatedFeatures',
  'residentAgreement',
  'admitted',
  'hostServices',
  'profile',
  'profileDigest',
  'requirements',
  'growthRules',
  'migrations',
  'url',
  'query',
  'search',
  'params',
  'services',
  'functions',
  'transport',
  'fetchImpl',
  'workerFactory',
  'worldSystems',
]);

const LOCAL_ONLY_SEED_KEYS = new Set([
  'trace',
  'traceLimit',
  'tracePolicyVersion',
  'tracePrivateKeys',
  'dialogue',
  'llm',
  'endpoint',
  'url',
  'model',
  'provider',
  'transport',
  'surfaceFrame',
  'plants',
  'worker',
  'streaming',
  'multiplayer',
  'avatarExpressions',
  'roomResidents',
  'local',
]);

const SAVED_UNTRUSTED_KEYS = new Set([
  ...UNTRUSTED_AUTHORITY_KEYS,
  ...LOCAL_ONLY_SEED_KEYS,
  'residents',
  'ecology',
  'tactics',
  'dormant',
  'delegatedTurnIds',
  'maxRegions',
]);

const SEED_BOOL_FLAGS = Object.freeze(['residents', 'ecology', 'tactics', 'dormant']);
const GROWTH_BOOL_FLAGS = Object.freeze(['roles', 'expansion', 'evolution', 'professions', 'motion']);
const SAVEABLE_SEED_KEYS = new Set([...SEED_BOOL_FLAGS, 'growth', 'delegatedTurnIds', 'maxRegions']);
const GROWTH_CONFIG_KEYS = new Set(['version', ...GROWTH_BOOL_FLAGS]);
const MIGRATABLE_SEED_KEYS = new Set([...SEED_BOOL_FLAGS, 'delegatedTurnIds', 'maxRegions']);
const MIGRATABLE_GROWTH_KEYS = new Set(GROWTH_BOOL_FLAGS);

const SAVED_KEYS = new Set([
  'worldId',
  'profileId',
  'world',
  'generatorVersion',
  'legacy',
  'legacySource',
  'schemaVersion',
  'migratedFromLegacy',
  'legacySourceVersion',
  'migratedFromSchemaVersion',
  'v19Fidelity',
  'worldMode',
  'presetId',
  'seed',
  'seedState',
  'growth',
  'unifiedWorld',
  'extensions',
  'tier0Services',
  'worldInstanceRef',
  'version',
  'contractVersion',
]);

const REQUESTED_KEYS = new Set([
  'worldId',
  'profileId',
  'world',
  'generatorVersion',
  'seed',
  'local',
  'room',
  'migration',
  'revoke',
]);

const REQUESTED_LOCAL_KEYS = new Set([
  'dialogue',
  'trace',
  'multiplayer',
  'roomResidents',
  'surfaceFrame',
  'plants',
  'worker',
  'avatarExpressions',
]);

const REQUESTED_DIALOGUE_KEYS = new Set([
  'enabled',
  'consent',
  'revoked',
  'provider',
  'model',
  'endpoint',
  'remote',
]);

const REQUESTED_TRACE_KEYS = new Set(['enabled', 'limit']);
const SURFACE_SUB_KEYS = Object.freeze([
  'atmosphereThermal',
  'cloudWind',
  'secondaryRainbow',
  'curtainTier',
]);
const REQUESTED_SURFACE_KEYS = new Set(['enabled', ...SURFACE_SUB_KEYS]);
const PLANT_SUB_KEYS = Object.freeze(['hybrid', 'development', 'forage']);
const REQUESTED_PLANTS_KEYS = new Set(PLANT_SUB_KEYS);

const REQUESTED_ROOM_KEYS = new Set([
  'worldId',
  'roomId',
  'epoch',
  'role',
  'action',
  'residents',
  'requiredFeatures',
  'plantDevelopment',
]);

const REQUESTED_MIGRATION_KEYS = new Set(['confirmed', 'mappingId']);

const REVOCABLE_LOCAL_KEYS = new Set([
  'local.dialogue',
  'local.trace',
  'local.multiplayer',
  'local.roomResidents',
  'local.surfaceFrame',
  'local.plants.hybrid',
  'local.plants.development',
  'local.plants.forage',
  'local.worker',
  'local.avatarExpressions',
]);

const CAPABILITIES_KEYS = new Set([
  'worldId',
  'worldSystems',
  'seed',
  'local',
  'room',
  'supported',
  'requirements',
  'available',
  'profile',
  'profileDigest',
  'growthRules',
  'expansionPackApproved',
  'expansionPackEnabled',
  'migrations',
]);

const CAP_SEED_KEYS = new Set([...SEED_BOOL_FLAGS, 'growth']);
const CAP_GROWTH_KEYS = new Set(GROWTH_BOOL_FLAGS);

const CAP_LOCAL_KEYS = new Set([
  'dialogue',
  'trace',
  'multiplayer',
  'surfaceFrame',
  'plants',
  'worker',
  'avatarExpressions',
]);

const CAP_DIALOGUE_KEYS = new Set([
  'available',
  'transport',
  'providers',
  'explicitlyDisabled',
  'allowedByPolicy',
  'hasModel',
]);

const CAP_SURFACE_KEYS = new Set([
  'available',
  'isSoftwareRenderer',
  'hasStandardDerivatives',
  ...SURFACE_SUB_KEYS,
]);

const CAP_PLANTS_KEYS = new Set(['hybrid', 'development', 'storageSupported', 'forage']);

const CAP_WORKER_KEYS = new Set([
  'available',
  'isHeadless',
  'isSoftwareRenderer',
  'microVegetationEvidence',
]);

const CAP_ROOM_KEYS = new Set([
  'role',
  'action',
  'worldId',
  'roomId',
  'epoch',
  'admitted',
  'world',
  'generatorVersion',
  'negotiatedFeatures',
  'residentAgreement',
  'hostServices',
  'plantDevelopment',
]);

const CAP_ROOM_AGREEMENT_KEYS = new Set(['ok', 'reason', 'worldId', 'roomId', 'epoch']);
const CAP_HOST_SERVICES_KEYS = new Set(['residents', 'trade', 'party']);
const CAP_ROOM_PLANT_DEV_KEYS = new Set(['version', 'digest']);
const CAP_MIGRATION_ENTRY_KEYS = new Set([
  'verified',
  'allowSeedKeys',
  'allowGrowthKeys',
  'fromGeneratorVersions',
]);

const SLICE_REASON_NAME = Object.freeze({
  seedState: 'seed_state',
  growth: 'growth',
  unifiedWorld: 'unified_world',
});
const REQS_ECOLOGY = Object.freeze(['seed.ecology']);
const REQS_EXPANSION = Object.freeze(['seed.ecology', 'expansionPackApproved', 'expansionPackEnabled']);
const EMPTY_FROZEN_ARRAY = Object.freeze([]);
const REJECT_TAG = Symbol('world_launch_reject');

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isPosSafeInt = (v) => isSafeInt(v) && v >= 1;
const isNonNegSafeInt = (v) => isSafeInt(v) && v >= 0;

function fail(reason, extra = null) {
  return Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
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

function isDensePlainArray(value, maxLen = MAX_ARRAY_LENGTH) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isNonEmptyTrimmed(value, maxLen = MAX_ID_LENGTH) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value.trim() === value &&
    !CONTROL_CHAR_RE.test(value)
  );
}

function isValidTypedId(value, expectedKind) {
  if (!isNonEmptyTrimmed(value, MAX_ID_LENGTH)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === expectedKind;
}

function isReject(value) {
  return value !== null && typeof value === 'object' && hasOwn(value, REJECT_TAG);
}

function joinPath(prefix, key) {
  return prefix ? `${prefix}.${key}` : key;
}

function readShallowPlain(value, allowed, invalidReason, pathPrefix, options = {}) {
  const {
    maxKeys = MAX_OBJECT_KEYS,
    untrustedKeys = null,
    localOnlyKeys = null,
  } = options;
  if (!isPlainRecord(value)) {
    return fail(invalidReason, pathPrefix ? { path: pathPrefix } : null);
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) {
    return fail(invalidReason, pathPrefix ? { path: pathPrefix } : null);
  }
  const out = {};
  const present = new Set();
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') {
      return fail('invalid_field_key', pathPrefix ? { path: pathPrefix } : null);
    }
    const kp = joinPath(pathPrefix, k);
    if (DANGEROUS_KEYS.has(k)) {
      return fail('dangerous_property', { path: kp });
    }
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable) {
      return fail('non_enumerable_property', { path: kp });
    }
    if (!hasOwn(desc, 'value')) {
      return fail('accessor_property', { path: kp });
    }
    if (allowed && !allowed.has(k)) {
      if (localOnlyKeys && localOnlyKeys.has(k)) {
        return fail('local_only_field_in_seed', { path: kp });
      }
      if (untrustedKeys && untrustedKeys.has(k)) {
        return fail('untrusted_field', { path: kp });
      }
      return fail('unknown_field', { path: kp });
    }
    out[k] = desc.value;
    present.add(k);
  }
  return { ok: true, value: out, present };
}

function cloneFrozenPlain(value, depth, seen, pathPrefix, options = {}) {
  const maxKeys = options.maxKeys ?? 512;
  const maxArray = options.maxArray ?? 4096;
  if (value === null || value === undefined || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { [REJECT_TAG]: fail('non_finite_number', pathPrefix ? { path: pathPrefix } : null) };
    return value === 0 ? 0 : value;
  }
  if (typeof value !== 'object') {
    return { [REJECT_TAG]: fail('invalid_value_type', pathPrefix ? { path: pathPrefix } : null) };
  }
  if (depth > MAX_JSON_DEPTH) {
    return { [REJECT_TAG]: fail('max_depth_exceeded', pathPrefix ? { path: pathPrefix } : null) };
  }
  if (seen.has(value)) {
    return { [REJECT_TAG]: fail('cyclic_input', pathPrefix ? { path: pathPrefix } : null) };
  }
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value, maxArray)) {
        return { [REJECT_TAG]: fail('invalid_array', pathPrefix ? { path: pathPrefix } : null) };
      }
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const child = cloneFrozenPlain(value[i], depth + 1, seen, `${pathPrefix}[${i}]`, options);
        if (isReject(child)) return child;
        out[i] = child;
      }
      return Object.freeze(out);
    }
    if (!isPlainRecord(value)) {
      return { [REJECT_TAG]: fail('invalid_object', pathPrefix ? { path: pathPrefix } : null) };
    }
    const keys = Reflect.ownKeys(value);
    if (keys.length > maxKeys) {
      return { [REJECT_TAG]: fail('max_keys_exceeded', pathPrefix ? { path: pathPrefix } : null) };
    }
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string') {
        return { [REJECT_TAG]: fail('invalid_field_key', pathPrefix ? { path: pathPrefix } : null) };
      }
      const kp = joinPath(pathPrefix, k);
      if (DANGEROUS_KEYS.has(k)) {
        return { [REJECT_TAG]: fail('dangerous_property', { path: kp }) };
      }
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable) {
        return { [REJECT_TAG]: fail('non_enumerable_property', { path: kp }) };
      }
      if (!hasOwn(desc, 'value')) {
        return { [REJECT_TAG]: fail('accessor_property', { path: kp }) };
      }
      const child = cloneFrozenPlain(desc.value, depth + 1, seen, kp, options);
      if (isReject(child)) return child;
      if (child !== undefined) {
        Object.defineProperty(out, k, {
          value: child,
          enumerable: true,
          writable: true,
          configurable: true,
        });
      }
    }
    return Object.freeze(out);
  } finally {
    seen.delete(value);
  }
}

function inspectOwnDescriptors(value, pathPrefix, maxKeys = 512) {
  if (!isPlainRecord(value)) return fail('invalid_object', pathPrefix ? { path: pathPrefix } : null);
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return fail('max_keys_exceeded', pathPrefix ? { path: pathPrefix } : null);
  const out = Object.create(null);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key', pathPrefix ? { path: pathPrefix } : null);
    const kp = joinPath(pathPrefix, k);
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property', { path: kp });
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property', { path: kp });
    if (!hasOwn(desc, 'value')) return fail('accessor_property', { path: kp });
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function parseUniqueStringList(raw, pathPrefix, invalidReason, maxLen, allowedSet = null) {
  if (raw === undefined) return { ok: true, value: [] };
  if (!isDensePlainArray(raw, maxLen)) return fail(invalidReason, { path: pathPrefix });
  const seen = new Set();
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isNonEmptyTrimmed(item, MAX_ID_LENGTH) || DANGEROUS_KEYS.has(item)) {
      return fail(invalidReason, { path: `${pathPrefix}[${i}]` });
    }
    if (allowedSet && !allowedSet.has(item)) {
      return fail(invalidReason, { path: `${pathPrefix}[${i}]` });
    }
    if (seen.has(item)) {
      return fail(`duplicate_${invalidReason.replace(/^invalid_/, '')}`, { path: `${pathPrefix}[${i}]` });
    }
    seen.add(item);
    out.push(item);
  }
  return { ok: true, value: out };
}

function readOptionalBool(rec, key, pathPrefix, invalidReason, defaultValue = undefined) {
  if (!hasOwn(rec, key) || rec[key] === undefined) return { ok: true, present: false, value: defaultValue };
  if (typeof rec[key] !== 'boolean') {
    return fail(invalidReason, { path: joinPath(pathPrefix, key) });
  }
  return { ok: true, present: true, value: rec[key] };
}

function parseGrowthConfig(raw, pathPrefix) {
  if (raw === undefined) return { ok: true, mode: 'omit', value: null, explicitFlags: new Set() };
  if (raw === false) return { ok: true, mode: 'disabled', value: false, explicitFlags: new Set() };
  const checked = readShallowPlain(raw, GROWTH_CONFIG_KEYS, 'invalid_growth_config', pathPrefix, {
    maxKeys: 16,
    untrustedKeys: UNTRUSTED_AUTHORITY_KEYS,
  });
  if (!checked.ok) return checked;
  const rec = checked.value;
  if (!hasOwn(rec, 'version') || !isSafeInt(rec.version)) {
    return fail('invalid_growth_version', { path: `${pathPrefix}.version` });
  }
  if (rec.version < GROWTH_CONFIG_VERSION) {
    return fail('stale_growth_version', { path: `${pathPrefix}.version` });
  }
  if (rec.version > GROWTH_CONFIG_VERSION) {
    return fail('unsupported_growth_version', { path: `${pathPrefix}.version` });
  }
  const out = { version: GROWTH_CONFIG_VERSION };
  const explicitFlags = new Set();
  for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
    const flag = GROWTH_BOOL_FLAGS[i];
    const b = readOptionalBool(rec, flag, pathPrefix, 'invalid_growth_flag', false);
    if (!b.ok) return b;
    out[flag] = b.value;
    if (b.present) explicitFlags.add(flag);
  }
  return { ok: true, mode: 'enabled', value: out, explicitFlags };
}

function parseSaveableSeed(raw, pathPrefix) {
  if (raw === undefined || raw === null) {
    return {
      ok: true,
      provided: false,
      flags: { residents: false, ecology: false, tactics: false, dormant: false },
      explicitFlags: new Set(),
      growth: { mode: 'omit', value: null, explicitFlags: new Set() },
      delegatedTurnIds: undefined,
      maxRegions: undefined,
    };
  }
  const checked = readShallowPlain(raw, SAVEABLE_SEED_KEYS, 'invalid_seed_config', pathPrefix, {
    maxKeys: 32,
    untrustedKeys: UNTRUSTED_AUTHORITY_KEYS,
    localOnlyKeys: LOCAL_ONLY_SEED_KEYS,
  });
  if (!checked.ok) return checked;
  const rec = checked.value;
  const flags = {};
  const explicitFlags = new Set();
  for (let i = 0; i < SEED_BOOL_FLAGS.length; i += 1) {
    const flag = SEED_BOOL_FLAGS[i];
    const b = readOptionalBool(rec, flag, pathPrefix, 'invalid_seed_flag', false);
    if (!b.ok) return b;
    flags[flag] = b.value;
    if (b.present) explicitFlags.add(flag);
  }
  let delegatedTurnIds;
  if (hasOwn(rec, 'delegatedTurnIds') && rec.delegatedTurnIds !== undefined) {
    const listRes = parseUniqueStringList(
      rec.delegatedTurnIds,
      `${pathPrefix}.delegatedTurnIds`,
      'invalid_delegated_turn_ids',
      MAX_DELEGATED_IDS
    );
    if (!listRes.ok) {
      const reason = listRes.reason === 'duplicate_delegated_turn_ids'
        ? 'duplicate_delegated_turn_id'
        : listRes.reason;
      return fail(reason, { path: listRes.path });
    }
    delegatedTurnIds = listRes.value;
  }
  let maxRegions;
  if (hasOwn(rec, 'maxRegions') && rec.maxRegions !== undefined) {
    if (!isNonNegSafeInt(rec.maxRegions) || rec.maxRegions > HARD_MAX_REGIONS) {
      return fail('invalid_max_regions', { path: `${pathPrefix}.maxRegions` });
    }
    maxRegions = rec.maxRegions === 0 ? 0 : rec.maxRegions;
  }
  const growthRes = hasOwn(rec, 'growth')
    ? parseGrowthConfig(rec.growth, `${pathPrefix}.growth`)
    : { ok: true, mode: 'omit', value: null, explicitFlags: new Set() };
  if (!growthRes.ok) return growthRes;

  return {
    ok: true,
    provided: true,
    flags,
    explicitFlags,
    growth: {
      mode: growthRes.mode,
      value: growthRes.value,
      explicitFlags: growthRes.explicitFlags,
    },
    delegatedTurnIds,
    maxRegions,
  };
}

function isStrictLoopbackEndpoint(endpoint, provider) {
  if (typeof endpoint !== 'string' || endpoint.length === 0 || endpoint.length > MAX_ENDPOINT_LENGTH) {
    return false;
  }
  if (!LocalNpcLlmAdapter.isLoopbackEndpoint(endpoint)) return false;
  const match = LITERAL_LOOPBACK_RE.exec(endpoint);
  if (!match) return false;
  const rawHost = match[1];
  const rawPort = match[2];
  const rawPath = match[3] ?? '';
  const port = Number(rawPort);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) return false;
  if (rawPath.includes('..') || rawPath.includes('//')) return false;
  let parsed;
  try {
    parsed = new URL(endpoint);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
  if (parsed.username !== '' || parsed.password !== '') return false;
  if (parsed.search !== '' || parsed.hash !== '') return false;
  if (parsed.hostname !== rawHost) return false;
  if (parsed.port !== rawPort && !((parsed.protocol === 'http:' && rawPort === '80') || (parsed.protocol === 'https:' && rawPort === '443'))) {
    return false;
  }
  const expectedParsedPath = rawPath === '' ? '/' : rawPath;
  if (parsed.pathname !== expectedParsedPath) return false;
  if (provider === OLLAMA_PROVIDER && rawPath !== OLLAMA_GENERATE_PATH) return false;
  return true;
}

function extractNestedWorldFields(worldObj) {
  const out = { worldId: null, generatorVersion: null, worldSeed: null, worldMode: null, presetId: null };
  if (!worldObj || typeof worldObj !== 'object') return { ok: true, value: out };
  const sources = [worldObj];
  for (const nestedKey of ['generation', 'worldDescriptor', 'world']) {
    if (hasOwn(worldObj, nestedKey) && worldObj[nestedKey] !== null && isPlainRecord(worldObj[nestedKey])) {
      sources.push(worldObj[nestedKey]);
    }
  }
  for (let i = 0; i < sources.length; i += 1) {
    const src = sources[i];
    if (hasOwn(src, 'worldId') && src.worldId !== null) {
      if (!isValidTypedId(src.worldId, 'world')) return fail('invalid_world_id');
      if (out.worldId !== null && out.worldId !== src.worldId) return fail('cross_world_identity');
      out.worldId = src.worldId;
    }
    if (hasOwn(src, 'generatorVersion') && src.generatorVersion !== null) {
      if (!isPosSafeInt(src.generatorVersion)) return fail('invalid_generator_version');
      if (out.generatorVersion !== null && out.generatorVersion !== src.generatorVersion) {
        return fail('version_conflict');
      }
      out.generatorVersion = src.generatorVersion;
    }
    for (const seedKey of ['worldSeed', 'seed']) {
      if (hasOwn(src, seedKey) && src[seedKey] !== null) {
        if (!isNonEmptyTrimmed(src[seedKey], MAX_ID_LENGTH)) continue;
        if (out.worldSeed !== null && out.worldSeed !== src[seedKey]) return fail('world_seed_conflict');
        out.worldSeed = src[seedKey];
      }
    }
    if (hasOwn(src, 'worldMode') && src.worldMode !== null && isNonEmptyTrimmed(src.worldMode, 64)) {
      if (out.worldMode !== null && out.worldMode !== src.worldMode) return fail('world_mode_conflict');
      out.worldMode = src.worldMode;
    }
    for (const pKey of ['officialPresetId', 'presetId', 'worldPresetId']) {
      if (hasOwn(src, pKey) && src[pKey] !== null && isNonEmptyTrimmed(src[pKey], 128)) {
        if (out.presetId !== null && out.presetId !== src[pKey]) return fail('preset_conflict');
        out.presetId = src[pKey];
      }
    }
  }
  return { ok: true, value: out };
}

function checkIdentitySlot(current, next, reason, path) {
  if (next === null || next === undefined) return { ok: true, value: current };
  if (current !== null && current !== undefined && current !== next) {
    return fail(reason, path ? { path } : null);
  }
  return { ok: true, value: next };
}

function parseSaved(raw) {
  if (raw === undefined || raw === null) {
    return {
      ok: true,
      provided: false,
      empty: true,
      worldId: null,
      profileId: null,
      generatorVersion: null,
      worldSeed: null,
      worldMode: null,
      presetId: null,
      world: null,
      hasWorldPayload: false,
      seed: parseSaveableSeed(undefined, 'saved.seed'),
      seedState: null,
      growthState: null,
      unifiedWorld: null,
    };
  }
  const checked = readShallowPlain(raw, SAVED_KEYS, 'invalid_saved', 'saved', {
    maxKeys: 64,
    untrustedKeys: SAVED_UNTRUSTED_KEYS,
  });
  if (!checked.ok) return checked;
  const rec = checked.value;

  let worldId = null;
  let profileId = null;
  let generatorVersion = null;
  let worldSeed = null;
  let worldMode = null;
  let presetId = null;

  if (hasOwn(rec, 'worldId') && rec.worldId !== undefined && rec.worldId !== null) {
    if (!isValidTypedId(rec.worldId, 'world')) return fail('invalid_world_id', { path: 'saved.worldId' });
    worldId = rec.worldId;
  }
  if (hasOwn(rec, 'profileId') && rec.profileId !== undefined && rec.profileId !== null) {
    if (!isValidTypedId(rec.profileId, 'profile')) return fail('invalid_profile_id', { path: 'saved.profileId' });
    profileId = rec.profileId;
  }
  if (hasOwn(rec, 'generatorVersion') && rec.generatorVersion !== undefined && rec.generatorVersion !== null) {
    if (!isPosSafeInt(rec.generatorVersion)) return fail('invalid_generator_version', { path: 'saved.generatorVersion' });
    generatorVersion = rec.generatorVersion;
  }
  const legacyRes = readOptionalBool(rec, 'legacy', 'saved', 'invalid_saved');
  if (!legacyRes.ok) return legacyRes;
  const migFlagRes = readOptionalBool(rec, 'migratedFromLegacy', 'saved', 'invalid_saved');
  if (!migFlagRes.ok) return migFlagRes;
  if (hasOwn(rec, 'legacySource') && rec.legacySource !== undefined && rec.legacySource !== null) {
    if (!isNonEmptyTrimmed(rec.legacySource, 128)) return fail('invalid_saved', { path: 'saved.legacySource' });
  }
  for (const intKey of ['schemaVersion', 'legacySourceVersion', 'migratedFromSchemaVersion', 'version', 'contractVersion']) {
    if (hasOwn(rec, intKey) && rec[intKey] !== undefined && rec[intKey] !== null) {
      if (!isPosSafeInt(rec[intKey])) return fail('invalid_saved', { path: `saved.${intKey}` });
    }
  }
  if (hasOwn(rec, 'worldMode') && rec.worldMode !== undefined && rec.worldMode !== null) {
    if (!isNonEmptyTrimmed(rec.worldMode, 64)) return fail('invalid_saved', { path: 'saved.worldMode' });
    worldMode = rec.worldMode;
  }
  if (hasOwn(rec, 'presetId') && rec.presetId !== undefined && rec.presetId !== null) {
    if (!isNonEmptyTrimmed(rec.presetId, 128)) return fail('invalid_saved', { path: 'saved.presetId' });
    presetId = rec.presetId;
  }

  let worldDraft = {};
  let hasWorldPayload = false;
  if (hasOwn(rec, 'world') && rec.world !== undefined && rec.world !== null) {
    const cloned = cloneFrozenPlain(rec.world, 0, new Set(), 'saved.world');
    if (isReject(cloned)) return cloned[REJECT_TAG];
    if (!isPlainRecord(cloned)) return fail('invalid_world', { path: 'saved.world' });
    const nested = extractNestedWorldFields(cloned);
    if (!nested.ok) return fail(nested.reason, { path: 'saved.world' });
    const wIdChk = checkIdentitySlot(worldId, nested.value.worldId, 'cross_world_identity', 'saved.world.worldId');
    if (!wIdChk.ok) return wIdChk;
    worldId = wIdChk.value;
    const gChk = checkIdentitySlot(generatorVersion, nested.value.generatorVersion, 'version_conflict', 'saved.world.generatorVersion');
    if (!gChk.ok) return gChk;
    generatorVersion = gChk.value;
    worldSeed = nested.value.worldSeed;
    const wmChk = checkIdentitySlot(worldMode, nested.value.worldMode, 'world_mode_conflict', 'saved.world.worldMode');
    if (!wmChk.ok) return wmChk;
    worldMode = wmChk.value;
    const pChk = checkIdentitySlot(presetId, nested.value.presetId, 'preset_conflict', 'saved.world.presetId');
    if (!pChk.ok) return pChk;
    presetId = pChk.value;
    worldDraft = { ...cloned };
    hasWorldPayload = true;
  }

  if (hasOwn(rec, 'worldInstanceRef') && rec.worldInstanceRef !== undefined && rec.worldInstanceRef !== null) {
    const refRes = inspectOwnDescriptors(rec.worldInstanceRef, 'saved.worldInstanceRef', 32);
    if (!refRes.ok) return refRes;
    if (hasOwn(refRes.value, 'id') && refRes.value.id !== undefined && refRes.value.id !== null) {
      if (!isValidTypedId(refRes.value.id, 'world')) return fail('invalid_world_id', { path: 'saved.worldInstanceRef.id' });
      const wChk = checkIdentitySlot(worldId, refRes.value.id, 'cross_world_identity', 'saved.worldInstanceRef.id');
      if (!wChk.ok) return wChk;
      worldId = wChk.value;
    }
  }

  if (hasOwn(rec, 'v19Fidelity') && rec.v19Fidelity !== undefined && rec.v19Fidelity !== null) {
    const clonedF = cloneFrozenPlain(rec.v19Fidelity, 0, new Set(), 'saved.v19Fidelity');
    if (isReject(clonedF)) return clonedF[REJECT_TAG];
    if (!isPlainRecord(clonedF)) return fail('invalid_saved', { path: 'saved.v19Fidelity' });
    if (!hasOwn(worldDraft, 'v19Fidelity')) worldDraft.v19Fidelity = clonedF;
    hasWorldPayload = true;
  }

  for (const field of ['legacy', 'legacySource', 'schemaVersion', 'migratedFromLegacy', 'legacySourceVersion', 'migratedFromSchemaVersion']) {
    if (hasOwn(rec, field) && rec[field] !== undefined && rec[field] !== null) {
      if (!hasOwn(worldDraft, field)) worldDraft[field] = rec[field];
      hasWorldPayload = true;
    }
  }
  if (worldMode !== null && !hasOwn(worldDraft, 'worldMode')) worldDraft.worldMode = worldMode;
  if (presetId !== null && !hasOwn(worldDraft, 'presetId') && !hasOwn(worldDraft, 'officialPresetId')) {
    worldDraft.presetId = presetId;
  }
  if (generatorVersion !== null && !hasOwn(worldDraft, 'generatorVersion')) {
    worldDraft.generatorVersion = generatorVersion;
    hasWorldPayload = true;
  }

  // Extract optional seedState / growth / unifiedWorld from direct fields, extensions.tier0Services, or tier0Services.
  const sliceCandidates = { seedState: [], growth: [], unifiedWorld: [] };
  const recordSlice = (name, val, path) => {
    if (val === undefined || val === null) return { ok: true };
    const cloned = cloneFrozenPlain(val, 0, new Set(), path, { maxKeys: 16384, maxArray: 16384 });
    if (isReject(cloned)) return cloned[REJECT_TAG];
    if (!isPlainRecord(cloned)) return fail(`invalid_${SLICE_REASON_NAME[name]}`, { path });
    sliceCandidates[name].push({ value: cloned, path });
    return { ok: true };
  };

  for (const name of ['seedState', 'growth', 'unifiedWorld']) {
    if (hasOwn(rec, name)) {
      const r = recordSlice(name, rec[name], `saved.${name}`);
      if (!r.ok) return r;
    }
  }

  const readTier0Bag = (bag, basePath) => {
    if (bag === undefined || bag === null) return { ok: true };
    const bagRes = inspectOwnDescriptors(bag, basePath, 256);
    if (!bagRes.ok) return bagRes;
    for (const name of ['seedState', 'growth', 'unifiedWorld']) {
      if (hasOwn(bagRes.value, name)) {
        const r = recordSlice(name, bagRes.value[name], `${basePath}.${name}`);
        if (!r.ok) return r;
      }
    }
    return { ok: true };
  };

  if (hasOwn(rec, 'tier0Services')) {
    const r = readTier0Bag(rec.tier0Services, 'saved.tier0Services');
    if (!r.ok) return r;
  }
  if (hasOwn(rec, 'extensions') && rec.extensions !== undefined && rec.extensions !== null) {
    const extRes = inspectOwnDescriptors(rec.extensions, 'saved.extensions', 256);
    if (!extRes.ok) return extRes;
    if (hasOwn(extRes.value, 'tier0Services')) {
      const r = readTier0Bag(extRes.value.tier0Services, 'saved.extensions.tier0Services');
      if (!r.ok) return r;
    }
    if (hasOwn(extRes.value, 'wave8Refs') && extRes.value.wave8Refs !== undefined && extRes.value.wave8Refs !== null) {
      const refsRes = inspectOwnDescriptors(extRes.value.wave8Refs, 'saved.extensions.wave8Refs', 64);
      if (!refsRes.ok) return refsRes;
      if (hasOwn(refsRes.value, 'worldId') && refsRes.value.worldId !== undefined && refsRes.value.worldId !== null) {
        if (!isValidTypedId(refsRes.value.worldId, 'world')) {
          return fail('invalid_world_id', { path: 'saved.extensions.wave8Refs.worldId' });
        }
        const wChk = checkIdentitySlot(worldId, refsRes.value.worldId, 'cross_world_identity', 'saved.extensions.wave8Refs.worldId');
        if (!wChk.ok) return wChk;
        worldId = wChk.value;
      }
    }
    if (hasOwn(extRes.value, 'portabilityV1') && extRes.value.portabilityV1 !== undefined && extRes.value.portabilityV1 !== null) {
      const portCloned = cloneFrozenPlain(extRes.value.portabilityV1, 0, new Set(), 'saved.extensions.portabilityV1');
      if (isReject(portCloned)) return portCloned[REJECT_TAG];
      if (!isPlainRecord(portCloned)) return fail('invalid_saved', { path: 'saved.extensions.portabilityV1' });
      if (hasOwn(portCloned, 'worldId') && portCloned.worldId !== null) {
        if (!isValidTypedId(portCloned.worldId, 'world')) {
          return fail('invalid_world_id', { path: 'saved.extensions.portabilityV1.worldId' });
        }
        const wChk = checkIdentitySlot(worldId, portCloned.worldId, 'cross_world_identity', 'saved.extensions.portabilityV1.worldId');
        if (!wChk.ok) return wChk;
        worldId = wChk.value;
      }
      if (!hasOwn(worldDraft, 'extensions')) {
        worldDraft.extensions = { portabilityV1: portCloned };
        hasWorldPayload = true;
      }
    }
  }

  for (const name of ['seedState', 'growth', 'unifiedWorld']) {
    if (sliceCandidates[name].length > 1) {
      return fail(`duplicate_${SLICE_REASON_NAME[name]}`, { path: sliceCandidates[name][1].path });
    }
  }
  const seedState = sliceCandidates.seedState[0]?.value ?? null;
  const seedStatePath = sliceCandidates.seedState[0]?.path ?? 'saved.seedState';
  const growthState = sliceCandidates.growth[0]?.value ?? null;
  const growthStatePath = sliceCandidates.growth[0]?.path ?? 'saved.growth';
  const unifiedWorld = sliceCandidates.unifiedWorld[0]?.value ?? null;

  let sliceGenVer = generatorVersion;
  if (seedState !== null) {
    if (hasOwn(seedState, 'worldId') && isNonEmptyTrimmed(seedState.worldId, MAX_ID_LENGTH) && isValidTypedId(seedState.worldId, 'world')) {
      const wChk = checkIdentitySlot(worldId, seedState.worldId, 'cross_world_identity', `${seedStatePath}.worldId`);
      if (!wChk.ok) return wChk;
      worldId = wChk.value;
    }
    if (hasOwn(seedState, 'generatorVersion') && isPosSafeInt(seedState.generatorVersion)) {
      const gChk = checkIdentitySlot(sliceGenVer, seedState.generatorVersion, 'version_conflict', `${seedStatePath}.generatorVersion`);
      if (!gChk.ok) return gChk;
      sliceGenVer = gChk.value;
    }
  }
  if (growthState !== null) {
    if (hasOwn(growthState, 'worldId') && isNonEmptyTrimmed(growthState.worldId, MAX_ID_LENGTH) && isValidTypedId(growthState.worldId, 'world')) {
      const wChk = checkIdentitySlot(worldId, growthState.worldId, 'cross_world_identity', `${growthStatePath}.worldId`);
      if (!wChk.ok) return wChk;
      worldId = wChk.value;
    }
    if (hasOwn(growthState, 'generatorVersion') && isPosSafeInt(growthState.generatorVersion)) {
      const gChk = checkIdentitySlot(sliceGenVer, growthState.generatorVersion, 'version_conflict', `${growthStatePath}.generatorVersion`);
      if (!gChk.ok) return gChk;
    }
  }

  const seedRes = parseSaveableSeed(hasOwn(rec, 'seed') ? rec.seed : undefined, 'saved.seed');
  if (!seedRes.ok) return seedRes;

  const hasContent = Boolean(
    worldId !== null ||
      profileId !== null ||
      hasWorldPayload ||
      seedRes.provided ||
      seedState !== null ||
      growthState !== null ||
      unifiedWorld !== null
  );

  return {
    ok: true,
    provided: true,
    empty: !hasContent,
    worldId,
    profileId,
    generatorVersion,
    worldSeed,
    worldMode,
    presetId,
    world: hasWorldPayload ? worldDraft : null,
    hasWorldPayload,
    seed: seedRes,
    seedState,
    growthState,
    unifiedWorld,
  };
}

function parseRequestedDialogue(raw) {
  const path = 'requested.local.dialogue';
  if (raw === undefined) {
    return {
      ok: true,
      provided: false,
      enabled: false,
      consent: false,
      revoked: false,
      provider: OLLAMA_PROVIDER,
      providerExplicit: false,
      model: null,
      endpoint: null,
      remote: false,
    };
  }
  if (typeof raw === 'boolean') {
    return {
      ok: true,
      provided: true,
      enabled: raw,
      consent: false,
      revoked: raw === false,
      provider: OLLAMA_PROVIDER,
      providerExplicit: false,
      model: null,
      endpoint: null,
      remote: false,
    };
  }
  const checked = readShallowPlain(raw, REQUESTED_DIALOGUE_KEYS, 'invalid_local_dialogue', path, {
    maxKeys: 16,
    untrustedKeys: UNTRUSTED_AUTHORITY_KEYS,
  });
  if (!checked.ok) return checked;
  const rec = checked.value;
  const en = readOptionalBool(rec, 'enabled', path, 'invalid_local_dialogue', false);
  if (!en.ok) return en;
  const co = readOptionalBool(rec, 'consent', path, 'invalid_local_dialogue', false);
  if (!co.ok) return co;
  const rv = readOptionalBool(rec, 'revoked', path, 'invalid_local_dialogue', false);
  if (!rv.ok) return rv;
  const rm = readOptionalBool(rec, 'remote', path, 'invalid_local_dialogue', false);
  if (!rm.ok) return rm;

  let provider = OLLAMA_PROVIDER;
  let providerExplicit = false;
  if (hasOwn(rec, 'provider') && rec.provider !== undefined) {
    if (!isNonEmptyTrimmed(rec.provider, 64)) return fail('invalid_local_dialogue', { path: `${path}.provider` });
    provider = rec.provider.toLowerCase();
    providerExplicit = true;
  }
  let model = null;
  if (hasOwn(rec, 'model') && rec.model !== undefined) {
    if (!isNonEmptyTrimmed(rec.model, MAX_MODEL_LENGTH)) return fail('invalid_local_dialogue', { path: `${path}.model` });
    model = rec.model;
  }
  let endpoint = null;
  if (hasOwn(rec, 'endpoint') && rec.endpoint !== undefined) {
    if (typeof rec.endpoint !== 'string') return fail('invalid_local_dialogue', { path: `${path}.endpoint` });
    endpoint = rec.endpoint;
  }
  return {
    ok: true,
    provided: true,
    enabled: en.value,
    consent: co.value,
    revoked: rv.value,
    provider,
    providerExplicit,
    model,
    endpoint,
    remote: rm.value,
  };
}

function parseRequested(raw) {
  if (raw === undefined || raw === null) {
    return {
      ok: true,
      worldId: null,
      profileId: null,
      generatorVersion: null,
      worldSeed: null,
      world: null,
      seed: parseSaveableSeed(undefined, 'requested.seed'),
      local: {
        dialogue: parseRequestedDialogue(undefined),
        trace: { enabled: false, limit: undefined },
        multiplayer: { present: false, value: false },
        roomResidents: { present: false, value: false },
        surfaceFrame: {
          enabled: false,
          options: { atmosphereThermal: false, cloudWind: false, secondaryRainbow: false, curtainTier: false },
        },
        plants: {
          hybrid: { present: false, value: false },
          development: { present: false, value: false },
          forage: { present: false, value: false },
        },
        worker: false,
        avatarExpressions: false,
      },
      room: null,
      migration: null,
      revoke: new Set(),
    };
  }
  const checked = readShallowPlain(raw, REQUESTED_KEYS, 'invalid_requested', 'requested', {
    maxKeys: 32,
    untrustedKeys: UNTRUSTED_AUTHORITY_KEYS,
  });
  if (!checked.ok) return checked;
  const rec = checked.value;

  let worldId = null;
  let profileId = null;
  let generatorVersion = null;
  let worldSeed = null;
  if (hasOwn(rec, 'worldId') && rec.worldId !== undefined && rec.worldId !== null) {
    if (!isValidTypedId(rec.worldId, 'world')) return fail('invalid_world_id', { path: 'requested.worldId' });
    worldId = rec.worldId;
  }
  if (hasOwn(rec, 'profileId') && rec.profileId !== undefined && rec.profileId !== null) {
    if (!isValidTypedId(rec.profileId, 'profile')) return fail('invalid_profile_id', { path: 'requested.profileId' });
    profileId = rec.profileId;
  }
  if (hasOwn(rec, 'generatorVersion') && rec.generatorVersion !== undefined && rec.generatorVersion !== null) {
    if (!isPosSafeInt(rec.generatorVersion)) return fail('invalid_generator_version', { path: 'requested.generatorVersion' });
    generatorVersion = rec.generatorVersion;
  }

  let worldDraft = null;
  if (hasOwn(rec, 'world') && rec.world !== undefined && rec.world !== null) {
    const cloned = cloneFrozenPlain(rec.world, 0, new Set(), 'requested.world');
    if (isReject(cloned)) return cloned[REJECT_TAG];
    if (!isPlainRecord(cloned)) return fail('invalid_world', { path: 'requested.world' });
    const nested = extractNestedWorldFields(cloned);
    if (!nested.ok) return fail(nested.reason, { path: 'requested.world' });
    const wChk = checkIdentitySlot(worldId, nested.value.worldId, 'cross_world_identity', 'requested.world.worldId');
    if (!wChk.ok) return wChk;
    worldId = wChk.value;
    const gChk = checkIdentitySlot(generatorVersion, nested.value.generatorVersion, 'version_conflict', 'requested.world.generatorVersion');
    if (!gChk.ok) return gChk;
    generatorVersion = gChk.value;
    worldSeed = nested.value.worldSeed;
    worldDraft = { ...cloned };
  }

  const seedRes = parseSaveableSeed(hasOwn(rec, 'seed') ? rec.seed : undefined, 'requested.seed');
  if (!seedRes.ok) return seedRes;

  const localOut = {
    dialogue: parseRequestedDialogue(undefined),
    trace: { enabled: false, limit: undefined },
    multiplayer: { present: false, value: false },
    roomResidents: { present: false, value: false },
    surfaceFrame: {
      enabled: false,
      options: { atmosphereThermal: false, cloudWind: false, secondaryRainbow: false, curtainTier: false },
    },
    plants: {
      hybrid: { present: false, value: false },
      development: { present: false, value: false },
      forage: { present: false, value: false },
    },
    worker: false,
    avatarExpressions: false,
  };

  if (hasOwn(rec, 'local') && rec.local !== undefined && rec.local !== null) {
    const locRes = readShallowPlain(rec.local, REQUESTED_LOCAL_KEYS, 'invalid_local_options', 'requested.local', {
      maxKeys: 32,
      untrustedKeys: UNTRUSTED_AUTHORITY_KEYS,
    });
    if (!locRes.ok) return locRes;
    const lr = locRes.value;

    const dlg = parseRequestedDialogue(hasOwn(lr, 'dialogue') ? lr.dialogue : undefined);
    if (!dlg.ok) return dlg;
    localOut.dialogue = dlg;

    if (hasOwn(lr, 'trace') && lr.trace !== undefined) {
      if (typeof lr.trace === 'boolean') {
        localOut.trace = { enabled: lr.trace, limit: undefined };
      } else {
        const tRes = readShallowPlain(lr.trace, REQUESTED_TRACE_KEYS, 'invalid_trace_options', 'requested.local.trace', { maxKeys: 8 });
        if (!tRes.ok) return tRes;
        const en = readOptionalBool(tRes.value, 'enabled', 'requested.local.trace', 'invalid_trace_options', false);
        if (!en.ok) return en;
        let limit;
        if (hasOwn(tRes.value, 'limit') && tRes.value.limit !== undefined) {
          if (!isPosSafeInt(tRes.value.limit) || tRes.value.limit > MAX_TRACE_LIMIT) {
            return fail('invalid_trace_options', { path: 'requested.local.trace.limit' });
          }
          limit = tRes.value.limit;
        }
        localOut.trace = { enabled: en.value, limit };
      }
    }

    const mp = readOptionalBool(lr, 'multiplayer', 'requested.local', 'invalid_local_options', false);
    if (!mp.ok) return mp;
    localOut.multiplayer = { present: mp.present, value: mp.value };

    const rr = readOptionalBool(lr, 'roomResidents', 'requested.local', 'invalid_local_options', false);
    if (!rr.ok) return rr;
    localOut.roomResidents = { present: rr.present, value: rr.value };

    if (hasOwn(lr, 'surfaceFrame') && lr.surfaceFrame !== undefined) {
      if (typeof lr.surfaceFrame === 'boolean') {
        localOut.surfaceFrame.enabled = lr.surfaceFrame;
      } else {
        const sRes = readShallowPlain(lr.surfaceFrame, REQUESTED_SURFACE_KEYS, 'invalid_local_options', 'requested.local.surfaceFrame', { maxKeys: 16 });
        if (!sRes.ok) return sRes;
        const en = readOptionalBool(sRes.value, 'enabled', 'requested.local.surfaceFrame', 'invalid_local_options', false);
        if (!en.ok) return en;
        localOut.surfaceFrame.enabled = en.value;
        for (let i = 0; i < SURFACE_SUB_KEYS.length; i += 1) {
          const sk = SURFACE_SUB_KEYS[i];
          const sb = readOptionalBool(sRes.value, sk, 'requested.local.surfaceFrame', 'invalid_local_options', false);
          if (!sb.ok) return sb;
          localOut.surfaceFrame.options[sk] = sb.value;
        }
      }
    }

    if (hasOwn(lr, 'plants') && lr.plants !== undefined) {
      const pRes = readShallowPlain(lr.plants, REQUESTED_PLANTS_KEYS, 'invalid_local_options', 'requested.local.plants', { maxKeys: 8 });
      if (!pRes.ok) return pRes;
      for (let i = 0; i < PLANT_SUB_KEYS.length; i += 1) {
        const pk = PLANT_SUB_KEYS[i];
        const pb = readOptionalBool(pRes.value, pk, 'requested.local.plants', 'invalid_local_options', false);
        if (!pb.ok) return pb;
        localOut.plants[pk] = { present: pb.present, value: pb.value };
      }
    }

    const wk = readOptionalBool(lr, 'worker', 'requested.local', 'invalid_local_options', false);
    if (!wk.ok) return wk;
    localOut.worker = wk.value;

    const ae = readOptionalBool(lr, 'avatarExpressions', 'requested.local', 'invalid_local_options', false);
    if (!ae.ok) return ae;
    localOut.avatarExpressions = ae.value;
  }

  let roomOut = null;
  if (hasOwn(rec, 'room') && rec.room !== undefined && rec.room !== null) {
    const rRes = readShallowPlain(rec.room, REQUESTED_ROOM_KEYS, 'invalid_room_request', 'requested.room', { maxKeys: 16 });
    if (!rRes.ok) return rRes;
    const rr = rRes.value;
    let rWorldId = null;
    if (hasOwn(rr, 'worldId') && rr.worldId !== undefined && rr.worldId !== null) {
      if (!isValidTypedId(rr.worldId, 'world')) return fail('invalid_world_id', { path: 'requested.room.worldId' });
      rWorldId = rr.worldId;
    }
    let rRoomId = null;
    if (hasOwn(rr, 'roomId') && rr.roomId !== undefined && rr.roomId !== null) {
      if (!isValidTypedId(rr.roomId, 'room')) return fail('invalid_room_id', { path: 'requested.room.roomId' });
      rRoomId = rr.roomId;
    }
    let rEpoch = null;
    if (hasOwn(rr, 'epoch') && rr.epoch !== undefined && rr.epoch !== null) {
      if (!isNonNegSafeInt(rr.epoch)) return fail('invalid_room_epoch', { path: 'requested.room.epoch' });
      rEpoch = rr.epoch;
    }
    let rRole = null;
    if (hasOwn(rr, 'role') && rr.role !== undefined && rr.role !== null) {
      if (typeof rr.role !== 'string' || !VALID_ROOM_ROLES.has(rr.role)) {
        return fail('invalid_room_role', { path: 'requested.room.role' });
      }
      rRole = rr.role;
    }
    let rAction = null;
    if (hasOwn(rr, 'action') && rr.action !== undefined && rr.action !== null) {
      if (typeof rr.action !== 'string' || !VALID_ROOM_ACTIONS.has(rr.action)) {
        return fail('invalid_room_action', { path: 'requested.room.action' });
      }
      rAction = rr.action;
    }
    const rResidents = readOptionalBool(rr, 'residents', 'requested.room', 'invalid_room_request', false);
    if (!rResidents.ok) return rResidents;
    const rPlantDev = readOptionalBool(rr, 'plantDevelopment', 'requested.room', 'invalid_room_request', false);
    if (!rPlantDev.ok) return rPlantDev;
    const reqFeatRes = parseUniqueStringList(
      rr.requiredFeatures,
      'requested.room.requiredFeatures',
      'invalid_required_features',
      MAX_REQUIRED_FEATURES
    );
    if (!reqFeatRes.ok) return reqFeatRes;

    if (rResidents.present && localOut.roomResidents.present && rResidents.value !== localOut.roomResidents.value) {
      return fail('conflicting_request', { path: 'requested.room.residents' });
    }
    if (rResidents.present) localOut.roomResidents = { present: true, value: rResidents.value };

    if (rPlantDev.present && localOut.plants.development.present && rPlantDev.value !== localOut.plants.development.value) {
      return fail('conflicting_request', { path: 'requested.room.plantDevelopment' });
    }
    if (rPlantDev.present) localOut.plants.development = { present: true, value: rPlantDev.value };

    roomOut = {
      worldId: rWorldId,
      roomId: rRoomId,
      epoch: rEpoch,
      role: rRole,
      action: rAction,
      requiredFeatures: reqFeatRes.value,
    };
  }

  let migrationOut = null;
  if (hasOwn(rec, 'migration') && rec.migration !== undefined && rec.migration !== null) {
    const mRes = readShallowPlain(rec.migration, REQUESTED_MIGRATION_KEYS, 'invalid_migration_request', 'requested.migration', { maxKeys: 8 });
    if (!mRes.ok) return mRes;
    const mr = mRes.value;
    if (!hasOwn(mr, 'confirmed') || typeof mr.confirmed !== 'boolean') {
      return fail('invalid_migration_request', { path: 'requested.migration.confirmed' });
    }
    if (!hasOwn(mr, 'mappingId') || !isNonEmptyTrimmed(mr.mappingId, 128) || DANGEROUS_KEYS.has(mr.mappingId)) {
      return fail('invalid_migration_request', { path: 'requested.migration.mappingId' });
    }
    migrationOut = { confirmed: mr.confirmed, mappingId: mr.mappingId };
  }

  let revokeSet = new Set();
  if (hasOwn(rec, 'revoke') && rec.revoke !== undefined) {
    if (!isDensePlainArray(rec.revoke, 32)) {
      return fail('invalid_revoke', { path: 'requested.revoke' });
    }
    for (let i = 0; i < rec.revoke.length; i += 1) {
      const k = rec.revoke[i];
      if (!isNonEmptyTrimmed(k, 128)) {
        return fail('invalid_revoke', { path: `requested.revoke[${i}]` });
      }
      if (k.startsWith('seed.')) {
        return fail('cannot_revoke_seed_option', { path: `requested.revoke[${i}]` });
      }
      if (!REVOCABLE_LOCAL_KEYS.has(k)) {
        return fail('invalid_revoke_key', { path: `requested.revoke[${i}]` });
      }
      if (revokeSet.has(k)) {
        return fail('duplicate_revoke_key', { path: `requested.revoke[${i}]` });
      }
      revokeSet.add(k);
    }
  }

  return {
    ok: true,
    worldId,
    profileId,
    generatorVersion,
    worldSeed,
    world: worldDraft,
    seed: seedRes,
    local: localOut,
    room: roomOut,
    migration: migrationOut,
    revoke: revokeSet,
  };
}

function parseCapabilities(raw) {
  const out = {
    worldId: null,
    worldSystems: true,
    seed: {
      residents: false,
      ecology: false,
      tactics: false,
      dormant: false,
      growth: { roles: false, expansion: false, evolution: false, professions: false, motion: false },
    },
    local: {
      dialogue: {
        available: false,
        transport: false,
        providers: [],
        explicitlyDisabled: false,
        allowedByPolicy: true,
        hasModel: false,
      },
      trace: false,
      multiplayer: false,
      surfaceFrame: {
        available: false,
        isSoftwareRenderer: false,
        hasStandardDerivatives: true,
        atmosphereThermal: false,
        cloudWind: false,
        secondaryRainbow: false,
        curtainTier: false,
      },
      plants: { hybrid: false, development: false, storageSupported: false, forage: false },
      worker: { available: false, isHeadless: false, isSoftwareRenderer: false, microVegetationEvidence: false },
      avatarExpressions: false,
    },
    room: null,
    supported: undefined,
    requirements: undefined,
    available: undefined,
    profile: undefined,
    profileDigest: undefined,
    growthRules: undefined,
    expansionPackApproved: false,
    expansionPackEnabled: false,
    migrations: new Map(),
  };

  if (raw === undefined || raw === null) return { ok: true, value: out };
  const checked = readShallowPlain(raw, CAPABILITIES_KEYS, 'invalid_capabilities', 'capabilities', { maxKeys: 32 });
  if (!checked.ok) return checked;
  const rec = checked.value;

  if (hasOwn(rec, 'worldId') && rec.worldId !== undefined && rec.worldId !== null) {
    if (!isValidTypedId(rec.worldId, 'world')) return fail('invalid_world_id', { path: 'capabilities.worldId' });
    out.worldId = rec.worldId;
  }
  const ws = readOptionalBool(rec, 'worldSystems', 'capabilities', 'invalid_capability', true);
  if (!ws.ok) return ws;
  out.worldSystems = ws.value;

  const epa = readOptionalBool(rec, 'expansionPackApproved', 'capabilities', 'invalid_capability', false);
  if (!epa.ok) return epa;
  out.expansionPackApproved = epa.value;

  const epe = readOptionalBool(rec, 'expansionPackEnabled', 'capabilities', 'invalid_capability', false);
  if (!epe.ok) return epe;
  out.expansionPackEnabled = epe.value;

  if (hasOwn(rec, 'seed') && rec.seed !== undefined && rec.seed !== null) {
    const cs = readShallowPlain(rec.seed, CAP_SEED_KEYS, 'invalid_capability', 'capabilities.seed', { maxKeys: 16 });
    if (!cs.ok) return cs;
    for (let i = 0; i < SEED_BOOL_FLAGS.length; i += 1) {
      const f = SEED_BOOL_FLAGS[i];
      const b = readOptionalBool(cs.value, f, 'capabilities.seed', 'invalid_capability', false);
      if (!b.ok) return b;
      out.seed[f] = b.value;
    }
    if (hasOwn(cs.value, 'growth') && cs.value.growth !== undefined && cs.value.growth !== null) {
      const cg = readShallowPlain(cs.value.growth, CAP_GROWTH_KEYS, 'invalid_capability', 'capabilities.seed.growth', { maxKeys: 16 });
      if (!cg.ok) return cg;
      for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
        const gf = GROWTH_BOOL_FLAGS[i];
        const b = readOptionalBool(cg.value, gf, 'capabilities.seed.growth', 'invalid_capability', false);
        if (!b.ok) return b;
        out.seed.growth[gf] = b.value;
      }
    }
  }

  if (hasOwn(rec, 'local') && rec.local !== undefined && rec.local !== null) {
    const cl = readShallowPlain(rec.local, CAP_LOCAL_KEYS, 'invalid_capability', 'capabilities.local', { maxKeys: 16 });
    if (!cl.ok) return cl;
    const lv = cl.value;

    if (hasOwn(lv, 'dialogue') && lv.dialogue !== undefined && lv.dialogue !== null) {
      if (typeof lv.dialogue === 'boolean') {
        if (lv.dialogue === true) {
          out.local.dialogue.available = true;
          out.local.dialogue.transport = true;
          out.local.dialogue.providers = [...DEFAULT_SUPPORTED_PROVIDERS];
        }
      } else {
        const cd = readShallowPlain(lv.dialogue, CAP_DIALOGUE_KEYS, 'invalid_capability', 'capabilities.local.dialogue', { maxKeys: 16 });
        if (!cd.ok) return cd;
        const dv = cd.value;
        const av = readOptionalBool(dv, 'available', 'capabilities.local.dialogue', 'invalid_capability', false);
        if (!av.ok) return av;
        const tr = readOptionalBool(dv, 'transport', 'capabilities.local.dialogue', 'invalid_capability', false);
        if (!tr.ok) return tr;
        const ed = readOptionalBool(dv, 'explicitlyDisabled', 'capabilities.local.dialogue', 'invalid_capability', false);
        if (!ed.ok) return ed;
        const ap = readOptionalBool(dv, 'allowedByPolicy', 'capabilities.local.dialogue', 'invalid_capability', true);
        if (!ap.ok) return ap;
        const hm = readOptionalBool(dv, 'hasModel', 'capabilities.local.dialogue', 'invalid_capability', false);
        if (!hm.ok) return hm;
        out.local.dialogue.available = av.value;
        out.local.dialogue.transport = tr.value;
        out.local.dialogue.explicitlyDisabled = ed.value;
        out.local.dialogue.allowedByPolicy = ap.value;
        out.local.dialogue.hasModel = hm.value;
        if (hasOwn(dv, 'providers') && dv.providers !== undefined) {
          if (!isDensePlainArray(dv.providers, 16)) {
            return fail('invalid_capability', { path: 'capabilities.local.dialogue.providers' });
          }
          const provs = [];
          const seen = new Set();
          for (let i = 0; i < dv.providers.length; i += 1) {
            const p = dv.providers[i];
            if (!isNonEmptyTrimmed(p, 64)) {
              return fail('invalid_capability', { path: `capabilities.local.dialogue.providers[${i}]` });
            }
            const lower = p.toLowerCase();
            if (!LocalNpcLlmAdapter.isAllowedProvider(lower)) {
              return fail('invalid_capability', { path: `capabilities.local.dialogue.providers[${i}]` });
            }
            if (!seen.has(lower)) {
              seen.add(lower);
              provs.push(lower);
            }
          }
          out.local.dialogue.providers = provs;
        } else if (av.value && tr.value) {
          out.local.dialogue.providers = [...DEFAULT_SUPPORTED_PROVIDERS];
        }
      }
    }

    const ct = readOptionalBool(lv, 'trace', 'capabilities.local', 'invalid_capability', false);
    if (!ct.ok) return ct;
    out.local.trace = ct.value;

    const cm = readOptionalBool(lv, 'multiplayer', 'capabilities.local', 'invalid_capability', false);
    if (!cm.ok) return cm;
    out.local.multiplayer = cm.value;

    if (hasOwn(lv, 'surfaceFrame') && lv.surfaceFrame !== undefined && lv.surfaceFrame !== null) {
      if (typeof lv.surfaceFrame === 'boolean') {
        out.local.surfaceFrame.available = lv.surfaceFrame;
      } else {
        const csf = readShallowPlain(lv.surfaceFrame, CAP_SURFACE_KEYS, 'invalid_capability', 'capabilities.local.surfaceFrame', { maxKeys: 16 });
        if (!csf.ok) return csf;
        const sv = csf.value;
        const av = readOptionalBool(sv, 'available', 'capabilities.local.surfaceFrame', 'invalid_capability', false);
        if (!av.ok) return av;
        const sw = readOptionalBool(sv, 'isSoftwareRenderer', 'capabilities.local.surfaceFrame', 'invalid_capability', false);
        if (!sw.ok) return sw;
        const sd = readOptionalBool(sv, 'hasStandardDerivatives', 'capabilities.local.surfaceFrame', 'invalid_capability', true);
        if (!sd.ok) return sd;
        out.local.surfaceFrame.available = av.value;
        out.local.surfaceFrame.isSoftwareRenderer = sw.value;
        out.local.surfaceFrame.hasStandardDerivatives = sd.value;
        for (let i = 0; i < SURFACE_SUB_KEYS.length; i += 1) {
          const sk = SURFACE_SUB_KEYS[i];
          const sb = readOptionalBool(sv, sk, 'capabilities.local.surfaceFrame', 'invalid_capability', false);
          if (!sb.ok) return sb;
          out.local.surfaceFrame[sk] = sb.value;
        }
      }
    }

    if (hasOwn(lv, 'plants') && lv.plants !== undefined && lv.plants !== null) {
      if (lv.plants === false) {
        // Already all false.
      } else {
        const cp = readShallowPlain(lv.plants, CAP_PLANTS_KEYS, 'invalid_capability', 'capabilities.local.plants', { maxKeys: 8 });
        if (!cp.ok) return cp;
        for (const pk of ['hybrid', 'development', 'storageSupported', 'forage']) {
          const pb = readOptionalBool(cp.value, pk, 'capabilities.local.plants', 'invalid_capability', false);
          if (!pb.ok) return pb;
          out.local.plants[pk] = pb.value;
        }
      }
    }

    if (hasOwn(lv, 'worker') && lv.worker !== undefined && lv.worker !== null) {
      if (typeof lv.worker === 'boolean') {
        out.local.worker.available = lv.worker;
      } else {
        const cw = readShallowPlain(lv.worker, CAP_WORKER_KEYS, 'invalid_capability', 'capabilities.local.worker', { maxKeys: 8 });
        if (!cw.ok) return cw;
        for (const wk of ['available', 'isHeadless', 'isSoftwareRenderer', 'microVegetationEvidence']) {
          const wb = readOptionalBool(cw.value, wk, 'capabilities.local.worker', 'invalid_capability', false);
          if (!wb.ok) return wb;
          out.local.worker[wk] = wb.value;
        }
      }
    }

    const cae = readOptionalBool(lv, 'avatarExpressions', 'capabilities.local', 'invalid_capability', false);
    if (!cae.ok) return cae;
    out.local.avatarExpressions = cae.value;
  }

  if (hasOwn(rec, 'room') && rec.room !== undefined && rec.room !== null) {
    const cr = readShallowPlain(rec.room, CAP_ROOM_KEYS, 'invalid_room_capabilities', 'capabilities.room', { maxKeys: 32 });
    if (!cr.ok) return cr;
    const rv = cr.value;
    if (!hasOwn(rv, 'role') || typeof rv.role !== 'string' || !VALID_ROOM_ROLES.has(rv.role)) {
      return fail('invalid_room_role', { path: 'capabilities.room.role' });
    }
    let action = rv.role === 'host' ? 'host' : 'join';
    if (hasOwn(rv, 'action') && rv.action !== undefined) {
      if (typeof rv.action !== 'string' || !VALID_ROOM_ACTIONS.has(rv.action)) {
        return fail('invalid_room_action', { path: 'capabilities.room.action' });
      }
      if (rv.role === 'guest' && (rv.action === 'create' || rv.action === 'host')) {
        return fail('invalid_room_action', { path: 'capabilities.room.action' });
      }
      action = rv.action;
    }
    let rWorldId = null;
    if (hasOwn(rv, 'worldId') && rv.worldId !== undefined && rv.worldId !== null) {
      if (!isValidTypedId(rv.worldId, 'world')) return fail('invalid_world_id', { path: 'capabilities.room.worldId' });
      rWorldId = rv.worldId;
    }
    let rRoomId = null;
    if (hasOwn(rv, 'roomId') && rv.roomId !== undefined && rv.roomId !== null) {
      if (!isValidTypedId(rv.roomId, 'room')) return fail('invalid_room_id', { path: 'capabilities.room.roomId' });
      rRoomId = rv.roomId;
    }
    let rEpoch = null;
    if (hasOwn(rv, 'epoch') && rv.epoch !== undefined && rv.epoch !== null) {
      if (!isNonNegSafeInt(rv.epoch)) return fail('invalid_room_epoch', { path: 'capabilities.room.epoch' });
      rEpoch = rv.epoch;
    }
    const adm = readOptionalBool(rv, 'admitted', 'capabilities.room', 'invalid_room_capabilities', false);
    if (!adm.ok) return adm;

    let rGenVer = null;
    if (hasOwn(rv, 'generatorVersion') && rv.generatorVersion !== undefined && rv.generatorVersion !== null) {
      if (!isPosSafeInt(rv.generatorVersion)) return fail('invalid_generator_version', { path: 'capabilities.room.generatorVersion' });
      rGenVer = rv.generatorVersion;
    }
    let rWorld = null;
    if (hasOwn(rv, 'world') && rv.world !== undefined && rv.world !== null) {
      const cloned = cloneFrozenPlain(rv.world, 0, new Set(), 'capabilities.room.world');
      if (isReject(cloned)) return cloned[REJECT_TAG];
      if (!isPlainRecord(cloned)) return fail('invalid_world', { path: 'capabilities.room.world' });
      const nested = extractNestedWorldFields(cloned);
      if (!nested.ok) return fail(nested.reason, { path: 'capabilities.room.world' });
      const wChk = checkIdentitySlot(rWorldId, nested.value.worldId, 'cross_world_identity', 'capabilities.room.world.worldId');
      if (!wChk.ok) return wChk;
      rWorldId = wChk.value;
      const gChk = checkIdentitySlot(rGenVer, nested.value.generatorVersion, 'version_conflict', 'capabilities.room.world.generatorVersion');
      if (!gChk.ok) return gChk;
      rGenVer = gChk.value;
      rWorld = { ...cloned };
    }

    let negotiatedFeatures = null;
    if (hasOwn(rv, 'negotiatedFeatures') && rv.negotiatedFeatures !== undefined) {
      const nfRes = parseUniqueStringList(
        rv.negotiatedFeatures,
        'capabilities.room.negotiatedFeatures',
        'invalid_negotiated_features',
        MAX_FEATURE_IDS
      );
      if (!nfRes.ok) return nfRes;
      negotiatedFeatures = new Set(nfRes.value);
    }

    let residentAgreement = null;
    if (hasOwn(rv, 'residentAgreement') && rv.residentAgreement !== undefined) {
      if (typeof rv.residentAgreement === 'boolean') {
        residentAgreement = { ok: rv.residentAgreement, reason: rv.residentAgreement ? null : 'unnegotiated_capability', worldId: null, roomId: null, epoch: null };
      } else {
        const ra = readShallowPlain(rv.residentAgreement, CAP_ROOM_AGREEMENT_KEYS, 'invalid_room_capabilities', 'capabilities.room.residentAgreement', { maxKeys: 8 });
        if (!ra.ok) return ra;
        if (typeof ra.value.ok !== 'boolean') return fail('invalid_room_capabilities', { path: 'capabilities.room.residentAgreement.ok' });
        let aReason = null;
        if (hasOwn(ra.value, 'reason') && ra.value.reason !== undefined && ra.value.reason !== null) {
          if (!isNonEmptyTrimmed(ra.value.reason, 128)) {
            return fail('invalid_room_capabilities', { path: 'capabilities.room.residentAgreement.reason' });
          }
          aReason = ra.value.reason;
        }
        let aWorldId = null;
        if (hasOwn(ra.value, 'worldId') && ra.value.worldId !== undefined && ra.value.worldId !== null) {
          if (!isValidTypedId(ra.value.worldId, 'world')) return fail('invalid_world_id', { path: 'capabilities.room.residentAgreement.worldId' });
          aWorldId = ra.value.worldId;
        }
        let aRoomId = null;
        if (hasOwn(ra.value, 'roomId') && ra.value.roomId !== undefined && ra.value.roomId !== null) {
          if (!isValidTypedId(ra.value.roomId, 'room')) return fail('invalid_room_id', { path: 'capabilities.room.residentAgreement.roomId' });
          aRoomId = ra.value.roomId;
        }
        let aEpoch = null;
        if (hasOwn(ra.value, 'epoch') && ra.value.epoch !== undefined && ra.value.epoch !== null) {
          if (!isNonNegSafeInt(ra.value.epoch)) return fail('invalid_room_epoch', { path: 'capabilities.room.residentAgreement.epoch' });
          aEpoch = ra.value.epoch;
        }
        if (ra.value.ok) {
          if (aWorldId !== null && rWorldId !== null && aWorldId !== rWorldId) {
            return fail('room_agreement_mismatch', { path: 'capabilities.room.residentAgreement.worldId' });
          }
          if (aRoomId !== null && rRoomId !== null && aRoomId !== rRoomId) {
            return fail('room_agreement_mismatch', { path: 'capabilities.room.residentAgreement.roomId' });
          }
          if (aEpoch !== null && rEpoch !== null && aEpoch !== rEpoch) {
            return fail('room_agreement_mismatch', { path: 'capabilities.room.residentAgreement.epoch' });
          }
        }
        residentAgreement = { ok: ra.value.ok, reason: aReason, worldId: aWorldId, roomId: aRoomId, epoch: aEpoch };
      }
    }

    const hostServices = { residents: false, trade: false, party: false };
    if (hasOwn(rv, 'hostServices') && rv.hostServices !== undefined && rv.hostServices !== null) {
      const hs = readShallowPlain(rv.hostServices, CAP_HOST_SERVICES_KEYS, 'invalid_room_capabilities', 'capabilities.room.hostServices', { maxKeys: 8 });
      if (!hs.ok) return hs;
      for (const hk of ['residents', 'trade', 'party']) {
        const hb = readOptionalBool(hs.value, hk, 'capabilities.room.hostServices', 'invalid_room_capabilities', false);
        if (!hb.ok) return hb;
        hostServices[hk] = hb.value;
      }
    }

    let plantDevelopment = null;
    if (hasOwn(rv, 'plantDevelopment') && rv.plantDevelopment !== undefined && rv.plantDevelopment !== null) {
      if (rv.plantDevelopment === false) {
        plantDevelopment = false;
      } else {
        const pd = readShallowPlain(rv.plantDevelopment, CAP_ROOM_PLANT_DEV_KEYS, 'invalid_plant_development', 'capabilities.room.plantDevelopment', { maxKeys: 8 });
        if (!pd.ok) return pd;
        if (!isPosSafeInt(pd.value.version) || typeof pd.value.digest !== 'string' || !HEX32_RE.test(pd.value.digest)) {
          return fail('invalid_plant_development', { path: 'capabilities.room.plantDevelopment' });
        }
        plantDevelopment = Object.freeze({ version: pd.value.version, digest: pd.value.digest });
      }
    }

    out.room = {
      role: rv.role,
      action,
      worldId: rWorldId,
      roomId: rRoomId,
      epoch: rEpoch,
      admitted: adm.value,
      world: rWorld,
      generatorVersion: rGenVer,
      negotiatedFeatures,
      residentAgreement,
      hostServices,
      plantDevelopment,
    };
  }

  for (const passKey of ['supported', 'requirements', 'available', 'profile', 'growthRules']) {
    if (hasOwn(rec, passKey) && rec[passKey] !== undefined) {
      const cloned = cloneFrozenPlain(rec[passKey], 0, new Set(), `capabilities.${passKey}`);
      if (isReject(cloned)) return cloned[REJECT_TAG];
      out[passKey] = cloned;
    }
  }
  if (hasOwn(rec, 'profileDigest') && rec.profileDigest !== undefined && rec.profileDigest !== null) {
    if (typeof rec.profileDigest !== 'string' || !HEX32_RE.test(rec.profileDigest)) {
      return fail('invalid_profile_digest', { path: 'capabilities.profileDigest' });
    }
    out.profileDigest = rec.profileDigest;
  }

  if (hasOwn(rec, 'migrations') && rec.migrations !== undefined && rec.migrations !== null) {
    const mRes = readShallowPlain(rec.migrations, null, 'invalid_capability', 'capabilities.migrations', { maxKeys: 64 });
    if (!mRes.ok) return mRes;
    const ids = Object.keys(mRes.value);
    for (let i = 0; i < ids.length; i += 1) {
      const id = ids[i];
      const ep = `capabilities.migrations.${id}`;
      const entryRes = readShallowPlain(mRes.value[id], CAP_MIGRATION_ENTRY_KEYS, 'invalid_capability', ep, { maxKeys: 8 });
      if (!entryRes.ok) return entryRes;
      const ev = entryRes.value;
      const ver = readOptionalBool(ev, 'verified', ep, 'invalid_capability', false);
      if (!ver.ok) return ver;
      const asRes = parseUniqueStringList(ev.allowSeedKeys, `${ep}.allowSeedKeys`, 'invalid_capability', 16, MIGRATABLE_SEED_KEYS);
      if (!asRes.ok) return asRes;
      const agRes = parseUniqueStringList(ev.allowGrowthKeys, `${ep}.allowGrowthKeys`, 'invalid_capability', 16, MIGRATABLE_GROWTH_KEYS);
      if (!agRes.ok) return agRes;
      let fromVers = null;
      if (hasOwn(ev, 'fromGeneratorVersions') && ev.fromGeneratorVersions !== undefined) {
        if (!isDensePlainArray(ev.fromGeneratorVersions, 16)) {
          return fail('invalid_capability', { path: `${ep}.fromGeneratorVersions` });
        }
        fromVers = new Set();
        for (let j = 0; j < ev.fromGeneratorVersions.length; j += 1) {
          if (!isPosSafeInt(ev.fromGeneratorVersions[j])) {
            return fail('invalid_capability', { path: `${ep}.fromGeneratorVersions[${j}]` });
          }
          fromVers.add(ev.fromGeneratorVersions[j]);
        }
      }
      out.migrations.set(id, {
        verified: ver.value,
        allowSeedKeys: new Set(asRes.value),
        allowGrowthKeys: new Set(agRes.value),
        fromGeneratorVersions: fromVers,
      });
    }
  }

  return { ok: true, value: out };
}

function addBlocked(list, seen, key, reason) {
  const token = `${key}\0${reason}`;
  if (seen.has(token)) return;
  seen.add(token);
  list.push(Object.freeze({ key, reason }));
}

function finalizeBlocked(list) {
  list.sort((a, b) => compareCodePoint(a.key, b.key) || compareCodePoint(a.reason, b.reason));
  return Object.freeze(list);
}

function sameStringArray(a, b) {
  if (a === undefined && b === undefined) return true;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function hasExplicitLegacyMarker(worldObj) {
  if (!worldObj || typeof worldObj !== 'object') return false;
  if (worldObj.legacy === true || worldObj.migratedFromLegacy === true) return true;
  if (typeof worldObj.legacySource === 'string' && worldObj.legacySource.length > 0) return true;
  if (typeof worldObj.migrationSource === 'string' && worldObj.migrationSource.length > 0) return true;
  return false;
}

function buildProbeSeedInput(flags, growth, delegatedTurnIds, maxRegions) {
  const hasAnyFlag = SEED_BOOL_FLAGS.some((f) => flags[f] === true);
  const hasGrowth = growth !== null && GROWTH_BOOL_FLAGS.some((gf) => growth[gf] === true);
  const hasDelegated = Array.isArray(delegatedTurnIds) && delegatedTurnIds.length > 0;
  const hasMaxRegions = maxRegions !== undefined;
  if (!hasAnyFlag && !hasGrowth && !hasDelegated && !hasMaxRegions) return undefined;
  const out = {
    residents: flags.residents === true,
    ecology: flags.ecology === true,
    tactics: flags.tactics === true,
    dormant: flags.dormant === true,
  };
  if (hasGrowth) {
    out.growth = Object.freeze({
      version: GROWTH_CONFIG_VERSION,
      roles: growth.roles === true,
      expansion: growth.expansion === true,
      evolution: growth.evolution === true,
      professions: growth.professions === true,
      motion: growth.motion === true,
    });
  }
  if (hasDelegated) {
    out.delegatedTurnIds = Object.freeze([...delegatedTurnIds]);
  }
  if (hasMaxRegions) {
    out.maxRegions = maxRegions;
  }
  return Object.freeze(out);
}

function hasEnabledGrowth(growth) {
  return Boolean(growth && typeof growth === 'object' && GROWTH_BOOL_FLAGS.some((gf) => growth[gf] === true));
}

function runSeedProbe({
  worldId,
  sessionMode,
  authority,
  world,
  generatorVersion,
  seed,
  caps,
  seedState,
  growthState,
  unifiedWorld,
}) {
  const expansionDoubleGate = caps.expansionPackApproved === true && caps.expansionPackEnabled === true;
  const probeGame = {
    activeWorldId: worldId,
    worldPorts: {},
  };
  const probeOpts = {
    mode: sessionMode,
    authority,
    worldId,
    world: world ? { ...world } : {},
    dialogue: false,
    expansionPackApproved: expansionDoubleGate,
  };
  if (generatorVersion !== null && generatorVersion !== undefined) {
    probeOpts.generatorVersion = generatorVersion;
  }
  if (seed !== undefined) {
    probeOpts.seed = seed;
  }
  if (caps.supported !== undefined) probeOpts.supported = caps.supported;
  if (caps.requirements !== undefined) probeOpts.requirements = caps.requirements;
  if (caps.available !== undefined) probeOpts.available = caps.available;
  if (caps.profile !== undefined) probeOpts.profile = caps.profile;
  if (caps.profileDigest !== undefined) probeOpts.profileDigest = caps.profileDigest;
  if (caps.growthRules !== undefined) probeOpts.growthRules = caps.growthRules;
  if (seedState !== null && seedState !== undefined) probeOpts.initialSeedState = seedState;
  if (growthState !== null && growthState !== undefined) probeOpts.initialGrowthState = growthState;
  if (unifiedWorld !== null && unifiedWorld !== undefined) probeOpts.initialUnifiedWorld = unifiedWorld;
  return createSeedSession(probeGame, probeOpts);
}

function growthDiagReason(diagnostics, flag) {
  const target = `seed.growth.${flag}`;
  for (let i = 0; i < diagnostics.length; i += 1) {
    const d = diagnostics[i];
    if (d && d.path === target && d.severity === 'disabled' && typeof d.code === 'string') {
      return d.code;
    }
  }
  return 'disabled_by_review';
}

function isGrowthDisabledBySet(disabledSet, flag) {
  return (
    disabledSet.has('growth') ||
    disabledSet.has('seed.growth') ||
    disabledSet.has(`growth.${flag}`) ||
    disabledSet.has(`seed.growth.${flag}`) ||
    (flag === 'expansion' && disabledSet.has('pack_fauna_creature_families_expansion'))
  );
}

/**
 * Resolves launch options for a new solo world, restored save, or multiplayer room.
 *
 * @param {object} input
 * @param {'new' | 'restore' | 'room'} input.mode
 * @param {object | null} [input.saved]
 * @param {object | null} [input.requested]
 * @param {object | null} [input.capabilities]
 * @returns {Readonly<{
 *   ok: true,
 *   mode: 'new' | 'restore' | 'room',
 *   seed: Readonly<object> | undefined,
 *   local: Readonly<object>,
 *   blocked: ReadonlyArray<Readonly<{ key: string, reason: string }>>,
 * }> | Readonly<{
 *   ok: false,
 *   reason: string,
 *   path?: string,
 *   gaps?: ReadonlyArray<Readonly<object>>,
 *   blocked?: ReadonlyArray<Readonly<{ key: string, reason: string }>>,
 * }>}
 */
export function resolveWorldLaunch(input) {
  const topRes = readShallowPlain(input, TOP_LEVEL_KEYS, 'invalid_input', '', { maxKeys: 8 });
  if (!topRes.ok) return topRes;
  const top = topRes.value;

  if (!hasOwn(top, 'mode') || typeof top.mode !== 'string' || !VALID_MODES.has(top.mode)) {
    return fail('invalid_mode', { path: 'mode' });
  }
  const mode = top.mode;

  const savedRes = parseSaved(hasOwn(top, 'saved') ? top.saved : undefined);
  if (!savedRes.ok) return savedRes;
  const saved = savedRes;

  const reqRes = parseRequested(hasOwn(top, 'requested') ? top.requested : undefined);
  if (!reqRes.ok) return reqRes;
  const req = reqRes;

  const capRes = parseCapabilities(hasOwn(top, 'capabilities') ? top.capabilities : undefined);
  if (!capRes.ok) return capRes;
  const caps = capRes.value;

  // Mode-level structural checks.
  if (mode === 'new' && !saved.empty) {
    return fail('unexpected_saved', { path: 'saved' });
  }
  if (mode === 'restore' && !saved.provided) {
    return fail('missing_saved', { path: 'saved' });
  }
  if (req.room !== null && mode !== 'room') {
    return fail('room_request_not_allowed', { path: 'requested.room' });
  }
  if (req.migration !== null && mode !== 'restore') {
    return fail('migration_not_allowed', { path: 'requested.migration' });
  }

  // Apply explicit local revocations (revocation always wins).
  const revokedKeys = [...req.revoke].sort(compareCodePoint);
  const isRevoked = (key) => req.revoke.has(key);
  if (isRevoked('local.dialogue')) {
    req.local.dialogue = { ...req.local.dialogue, enabled: false, consent: false, revoked: true };
  }
  if (isRevoked('local.trace')) {
    req.local.trace = { enabled: false, limit: undefined };
  }
  if (isRevoked('local.multiplayer')) {
    req.local.multiplayer = { present: true, value: false };
  }
  if (isRevoked('local.roomResidents')) {
    req.local.roomResidents = { present: true, value: false };
  }
  if (isRevoked('local.surfaceFrame')) {
    req.local.surfaceFrame = {
      enabled: false,
      options: { atmosphereThermal: false, cloudWind: false, secondaryRainbow: false, curtainTier: false },
    };
  }
  for (let i = 0; i < PLANT_SUB_KEYS.length; i += 1) {
    const pk = PLANT_SUB_KEYS[i];
    if (isRevoked(`local.plants.${pk}`)) {
      req.local.plants[pk] = { present: true, value: false };
    }
  }
  if (isRevoked('local.worker')) req.local.worker = false;
  if (isRevoked('local.avatarExpressions')) req.local.avatarExpressions = false;

  // Profile identity conflict check.
  if (saved.profileId !== null && req.profileId !== null && saved.profileId !== req.profileId) {
    return fail('cross_profile_identity', { path: 'requested.profileId' });
  }

  // Room mode structural and authority checks.
  let roomCap = null;
  let visitingOtherWorld = false;
  let roomWorldId = null;
  let roomNegotiatedSet = new Set();
  if (mode === 'room') {
    if (caps.room === null) {
      return fail('missing_room_capabilities', { path: 'capabilities.room' });
    }
    if (caps.local.multiplayer !== true) {
      return fail('multiplayer_disabled', { path: 'capabilities.local.multiplayer' });
    }
    if (req.local.multiplayer.present && req.local.multiplayer.value === false) {
      return fail('multiplayer_disabled', { path: 'requested.local.multiplayer' });
    }
    roomCap = caps.room;
    roomNegotiatedSet = roomCap.negotiatedFeatures ? new Set(roomCap.negotiatedFeatures) : new Set();

    if (req.room !== null) {
      if (req.room.role !== null && req.room.role !== roomCap.role) {
        return fail('authority_conflict', { path: 'requested.room.role' });
      }
      if (req.room.action !== null && req.room.action !== roomCap.action) {
        return fail('room_action_conflict', { path: 'requested.room.action' });
      }
      if (req.room.roomId !== null && roomCap.roomId !== null && req.room.roomId !== roomCap.roomId) {
        return fail('cross_room_identity', { path: 'requested.room.roomId' });
      }
      if (req.room.epoch !== null && roomCap.epoch !== null && req.room.epoch !== roomCap.epoch) {
        return fail('room_epoch_mismatch', { path: 'requested.room.epoch' });
      }
    }

    roomWorldId = roomCap.worldId ?? (roomCap.role === 'host' ? saved.worldId : null);
    if (roomWorldId === null) {
      return fail('missing_world_id', { path: 'capabilities.room.worldId' });
    }
    if (
      roomCap.residentAgreement?.ok === true &&
      roomCap.residentAgreement.worldId !== null &&
      roomCap.residentAgreement.worldId !== roomWorldId
    ) {
      return fail('room_agreement_mismatch', { path: 'capabilities.room.residentAgreement.worldId' });
    }
    if (req.room !== null && req.room.worldId !== null && req.room.worldId !== roomWorldId) {
      return fail('cross_world_identity', { path: 'requested.room.worldId' });
    }
    if (req.worldId !== null && req.worldId !== roomWorldId) {
      return fail('cross_world_identity', { path: 'requested.worldId' });
    }
    if (roomCap.role === 'host' && saved.worldId !== null && saved.worldId !== roomWorldId) {
      return fail('cross_world_identity', { path: 'saved.worldId' });
    }
    if (roomCap.role === 'guest' && saved.worldId !== null && saved.worldId !== roomWorldId) {
      visitingOtherWorld = true;
    }

    // Check explicit required room features against negotiated capabilities.
    if (req.room !== null && req.room.requiredFeatures.length > 0) {
      const missingReq = [];
      const missingSeen = new Set();
      for (let i = 0; i < req.room.requiredFeatures.length; i += 1) {
        const fid = req.room.requiredFeatures[i];
        const agreedResident =
          fid === RESIDENT_FEATURE &&
          roomCap.admitted === true &&
          roomCap.residentAgreement?.ok === true &&
          (roomCap.negotiatedFeatures === null || roomNegotiatedSet.has(RESIDENT_FEATURE));
        const hasFeature =
          fid === RESIDENT_FEATURE
            ? agreedResident ||
              (roomCap.admitted === true &&
                roomCap.residentAgreement === null &&
                roomNegotiatedSet.has(RESIDENT_FEATURE))
            : roomCap.admitted === true && roomNegotiatedSet.has(fid);
        if (!hasFeature) {
          const reason = roomCap.admitted !== true
            ? 'room_not_admitted'
            : (fid === RESIDENT_FEATURE && roomCap.residentAgreement?.ok === false && roomCap.residentAgreement.reason)
              ? roomCap.residentAgreement.reason
              : 'unnegotiated_capability';
          addBlocked(missingReq, missingSeen, `room.feature.${fid}`, reason);
        }
      }
      if (missingReq.length > 0) {
        return fail('unnegotiated_room_capability', {
          path: 'requested.room.requiredFeatures',
          blocked: finalizeBlocked(missingReq),
        });
      }
    }
  }

  // Non-room identity & version cross-checks.
  let effectiveWorldId = null;
  let effectiveGenVer = null;
  let effectiveWorld = null;
  if (mode === 'new') {
    const wChk = checkIdentitySlot(req.worldId, caps.worldId, 'cross_world_identity', 'capabilities.worldId');
    if (!wChk.ok) return wChk;
    effectiveWorldId = wChk.value ?? PROBE_WORLD_ID;
    effectiveWorld = req.world ? { ...req.world } : {};
    if (req.generatorVersion !== null) {
      effectiveGenVer = req.generatorVersion;
    } else if (!hasExplicitLegacyMarker(effectiveWorld)) {
      effectiveGenVer = DEFAULT_NEW_GENERATOR_VERSION;
    }
  } else if (mode === 'restore') {
    let wId = saved.worldId;
    const rwChk = checkIdentitySlot(wId, req.worldId, 'cross_world_identity', 'requested.worldId');
    if (!rwChk.ok) return rwChk;
    wId = rwChk.value;
    const cwChk = checkIdentitySlot(wId, caps.worldId, 'cross_world_identity', 'capabilities.worldId');
    if (!cwChk.ok) return cwChk;
    effectiveWorldId = cwChk.value ?? PROBE_WORLD_ID;

    if (saved.worldSeed !== null && req.worldSeed !== null && saved.worldSeed !== req.worldSeed) {
      return fail('world_seed_conflict', { path: 'requested.world' });
    }
    const gChk = checkIdentitySlot(saved.generatorVersion, req.generatorVersion, 'version_conflict', 'requested.generatorVersion');
    if (!gChk.ok) return gChk;
    effectiveGenVer = saved.generatorVersion;
    effectiveWorld = saved.world ? { ...saved.world } : {};
  } else {
    // mode === 'room'
    effectiveWorldId = roomWorldId;
    if (roomCap.role === 'host' && !saved.empty) {
      const gChk = checkIdentitySlot(saved.generatorVersion, roomCap.generatorVersion, 'version_conflict', 'capabilities.room.generatorVersion');
      if (!gChk.ok) return gChk;
      if (roomCap.world !== null) {
        const rNested = extractNestedWorldFields(roomCap.world);
        if (!rNested.ok) return fail(rNested.reason, { path: 'capabilities.room.world' });
        const wsChk = checkIdentitySlot(saved.worldSeed, rNested.value.worldSeed, 'world_seed_conflict', 'capabilities.room.world');
        if (!wsChk.ok) return wsChk;
        const wmChk = checkIdentitySlot(saved.worldMode, rNested.value.worldMode, 'world_mode_conflict', 'capabilities.room.world');
        if (!wmChk.ok) return wmChk;
        const pChk = checkIdentitySlot(saved.presetId, rNested.value.presetId, 'preset_conflict', 'capabilities.room.world');
        if (!pChk.ok) return pChk;
      }
      effectiveGenVer = gChk.value;
      effectiveWorld = roomCap.world ? { ...(saved.world || {}), ...roomCap.world } : (saved.world ? { ...saved.world } : {});
    } else if (roomCap.role === 'host') {
      const gChk = checkIdentitySlot(roomCap.generatorVersion, req.generatorVersion, 'version_conflict', 'requested.generatorVersion');
      if (!gChk.ok) return gChk;
      effectiveWorld = roomCap.world ? { ...roomCap.world } : (req.world ? { ...req.world } : {});
      if (gChk.value !== null) {
        effectiveGenVer = gChk.value;
      } else if (!hasExplicitLegacyMarker(effectiveWorld)) {
        effectiveGenVer = DEFAULT_NEW_GENERATOR_VERSION;
      }
    } else {
      // guest
      effectiveWorld = roomCap.world ? { ...roomCap.world } : {};
      effectiveGenVer = roomCap.generatorVersion;
    }
  }

  // Validate saved.growth vs worldSystems before probing (matches WorldSystemBinding.validateSeedEntry).
  const hasSavedGrowthSlice = saved.growthState !== null && !(mode === 'room' && visitingOtherWorld);
  if (hasSavedGrowthSlice && caps.worldSystems === false) {
    return fail('missing_growth_dependency', { path: 'saved.growth' });
  }

  // Explicit migration review for restore mode (run base compatibility review first).
  let activeMigration = null;
  if (mode === 'restore' && req.migration !== null) {
    if (req.migration.confirmed !== true) {
      return fail('migration_unconfirmed', { path: 'requested.migration.confirmed' });
    }
    const mapping = caps.migrations.get(req.migration.mappingId);
    if (!mapping || mapping.verified !== true) {
      return fail('unverified_migration_mapping', { path: 'requested.migration.mappingId' });
    }
    const baseSeedInput = buildProbeSeedInput(
      saved.seed.flags,
      saved.seed.growth.mode === 'enabled' ? saved.seed.growth.value : null,
      saved.seed.delegatedTurnIds,
      saved.seed.maxRegions
    );
    const baseProbe = runSeedProbe({
      worldId: effectiveWorldId,
      sessionMode: 'restore',
      authority: 'solo',
      world: effectiveWorld,
      generatorVersion: effectiveGenVer,
      seed: baseSeedInput,
      caps,
      seedState: saved.seedState,
      growthState: saved.growthState,
      unifiedWorld: saved.unifiedWorld,
    });
    if (!baseProbe.ok) {
      return fail(baseProbe.reason, {
        ...(baseProbe.path ? { path: baseProbe.path } : {}),
        ...(baseProbe.gaps?.length ? { gaps: baseProbe.gaps } : {}),
      });
    }
    const resolvedBaseGen = baseProbe.generatorVersion;
    baseProbe.dispose();
    if (mapping.fromGeneratorVersions !== null && !mapping.fromGeneratorVersions.has(resolvedBaseGen)) {
      return fail('migration_version_mismatch', { path: 'requested.migration.mappingId' });
    }
    activeMigration = { mappingId: req.migration.mappingId, ...mapping };
  }

  const blocked = [];
  const blockedSeen = new Set();
  const expansionDoubleGate = caps.expansionPackApproved === true && caps.expansionPackEnabled === true;

  const isGuestRoom = mode === 'room' && roomCap.role === 'guest';
  const preservesSavedSeed = mode === 'restore' || (mode === 'room' && roomCap.role === 'host' && !saved.empty);

  // Determine desired saveable seed flags before capability gating.
  const desiredFlags = { residents: false, ecology: false, tactics: false, dormant: false };
  const savedOwnedFlags = new Set();
  let desiredGrowth = null;
  const savedOwnedGrowth = new Set();
  let desiredDelegated;
  let desiredMaxRegions;

  if (isGuestRoom) {
    for (let i = 0; i < SEED_BOOL_FLAGS.length; i += 1) {
      const f = SEED_BOOL_FLAGS[i];
      if (req.seed.flags[f] === true) {
        addBlocked(blocked, blockedSeen, `seed.${f}`, 'guest_authority');
      }
    }
    if (req.seed.growth.mode === 'enabled') {
      for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
        const gf = GROWTH_BOOL_FLAGS[i];
        if (req.seed.growth.value[gf] === true) {
          addBlocked(blocked, blockedSeen, `seed.growth.${gf}`, 'guest_authority');
        }
      }
    }
    if (req.seed.delegatedTurnIds !== undefined && req.seed.delegatedTurnIds.length > 0) {
      addBlocked(blocked, blockedSeen, 'seed.delegatedTurnIds', 'guest_authority');
    }
    if (req.seed.maxRegions !== undefined) {
      addBlocked(blocked, blockedSeen, 'seed.maxRegions', 'guest_authority');
    }
  } else if (preservesSavedSeed) {
    for (let i = 0; i < SEED_BOOL_FLAGS.length; i += 1) {
      const f = SEED_BOOL_FLAGS[i];
      const savedVal = saved.seed.flags[f] === true;
      desiredFlags[f] = savedVal;
      if (savedVal) savedOwnedFlags.add(f);
      if (req.seed.explicitFlags.has(f) && req.seed.flags[f] !== savedVal) {
        if (activeMigration !== null) {
          if (!activeMigration.allowSeedKeys.has(f)) {
            return fail('migration_key_not_allowed', { path: `requested.seed.${f}` });
          }
          desiredFlags[f] = req.seed.flags[f];
          savedOwnedFlags.delete(f);
        } else {
          addBlocked(blocked, blockedSeen, `seed.${f}`, 'restore_preserves_saved_seed');
        }
      }
    }

    const savedGrowth = saved.seed.growth.mode === 'enabled' ? saved.seed.growth.value : null;
    if (savedGrowth !== null) {
      desiredGrowth = { ...savedGrowth };
      for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
        if (savedGrowth[GROWTH_BOOL_FLAGS[i]] === true) savedOwnedGrowth.add(GROWTH_BOOL_FLAGS[i]);
      }
    }
    if (req.seed.growth.mode === 'enabled') {
      for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
        const gf = GROWTH_BOOL_FLAGS[i];
        const savedGVal = savedGrowth ? savedGrowth[gf] === true : false;
        const reqGVal = req.seed.growth.value[gf] === true;
        if (req.seed.growth.explicitFlags.has(gf) && reqGVal !== savedGVal) {
          if (activeMigration !== null) {
            if (!activeMigration.allowGrowthKeys.has(gf)) {
              return fail('migration_key_not_allowed', { path: `requested.seed.growth.${gf}` });
            }
            if (!desiredGrowth) {
              desiredGrowth = { version: GROWTH_CONFIG_VERSION, roles: false, expansion: false, evolution: false, professions: false, motion: false };
            }
            desiredGrowth[gf] = reqGVal;
            savedOwnedGrowth.delete(gf);
          } else {
            addBlocked(blocked, blockedSeen, `seed.growth.${gf}`, 'restore_preserves_saved_seed');
          }
        }
      }
    } else if (req.seed.growth.mode === 'disabled' && hasEnabledGrowth(savedGrowth)) {
      if (activeMigration !== null) {
        for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
          const gf = GROWTH_BOOL_FLAGS[i];
          if (savedGrowth[gf] === true && !activeMigration.allowGrowthKeys.has(gf)) {
            return fail('migration_key_not_allowed', { path: `requested.seed.growth.${gf}` });
          }
        }
        desiredGrowth = null;
        savedOwnedGrowth.clear();
      } else {
        addBlocked(blocked, blockedSeen, 'seed.growth', 'restore_preserves_saved_seed');
      }
    }

    desiredDelegated = saved.seed.delegatedTurnIds;
    if (req.seed.delegatedTurnIds !== undefined && !sameStringArray(req.seed.delegatedTurnIds, saved.seed.delegatedTurnIds)) {
      if (activeMigration !== null) {
        if (!activeMigration.allowSeedKeys.has('delegatedTurnIds')) {
          return fail('migration_key_not_allowed', { path: 'requested.seed.delegatedTurnIds' });
        }
        desiredDelegated = req.seed.delegatedTurnIds;
      } else {
        addBlocked(blocked, blockedSeen, 'seed.delegatedTurnIds', 'restore_preserves_saved_seed');
      }
    }

    desiredMaxRegions = saved.seed.maxRegions;
    if (req.seed.maxRegions !== undefined && req.seed.maxRegions !== saved.seed.maxRegions) {
      if (activeMigration !== null) {
        if (!activeMigration.allowSeedKeys.has('maxRegions')) {
          return fail('migration_key_not_allowed', { path: 'requested.seed.maxRegions' });
        }
        desiredMaxRegions = req.seed.maxRegions;
      } else {
        addBlocked(blocked, blockedSeen, 'seed.maxRegions', 'restore_preserves_saved_seed');
      }
    }
  } else {
    // New solo world or host creating an unsaved room.
    for (let i = 0; i < SEED_BOOL_FLAGS.length; i += 1) {
      desiredFlags[SEED_BOOL_FLAGS[i]] = req.seed.flags[SEED_BOOL_FLAGS[i]] === true;
    }
    if (req.seed.growth.mode === 'enabled') {
      desiredGrowth = { ...req.seed.growth.value };
    }
    desiredDelegated = req.seed.delegatedTurnIds;
    desiredMaxRegions = req.seed.maxRegions;
  }

  // Gate saveable simulation flags against application capabilities.
  const candidateFlags = { residents: false, ecology: false, tactics: false, dormant: false };
  const savedDowngradeBlocked = [];
  const savedDowngradeSeen = new Set();

  for (let i = 0; i < SEED_BOOL_FLAGS.length; i += 1) {
    const f = SEED_BOOL_FLAGS[i];
    if (desiredFlags[f] !== true) continue;
    let denyReason = null;
    if (caps.worldSystems === false) {
      denyReason = 'world_systems_disabled';
    } else if (caps.seed[f] !== true) {
      denyReason = 'capability_unavailable';
    }
    if (denyReason !== null) {
      if (savedOwnedFlags.has(f)) {
        addBlocked(savedDowngradeBlocked, savedDowngradeSeen, `seed.${f}`, denyReason);
      } else {
        addBlocked(blocked, blockedSeen, `seed.${f}`, denyReason);
      }
    } else {
      candidateFlags[f] = true;
    }
  }

  const candidateGrowth = desiredGrowth
    ? { version: GROWTH_CONFIG_VERSION, roles: false, expansion: false, evolution: false, professions: false, motion: false }
    : null;
  const growthBlockReasons = Object.create(null);

  if (desiredGrowth && candidateGrowth) {
    for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
      const gf = GROWTH_BOOL_FLAGS[i];
      if (desiredGrowth[gf] !== true) continue;
      let denyReason = null;
      if (caps.worldSystems === false) {
        denyReason = 'world_systems_disabled';
      } else if (gf === 'expansion' && caps.expansionPackApproved !== true) {
        denyReason = 'expansion_pack_unapproved';
      } else if (gf === 'expansion' && caps.expansionPackEnabled !== true) {
        denyReason = 'expansion_pack_disabled';
      } else if (caps.seed.growth[gf] !== true) {
        denyReason = 'capability_unavailable';
      } else if ((gf === 'roles' || gf === 'expansion' || gf === 'evolution') && candidateFlags.ecology !== true) {
        denyReason = 'missing_ecology_dependency';
      }
      if (denyReason !== null) {
        growthBlockReasons[gf] = denyReason;
        if (savedOwnedGrowth.has(gf)) {
          addBlocked(savedDowngradeBlocked, savedDowngradeSeen, `seed.growth.${gf}`, denyReason);
        } else {
          addBlocked(blocked, blockedSeen, `seed.growth.${gf}`, denyReason);
        }
      } else {
        candidateGrowth[gf] = true;
      }
    }
  }

  // Never silently downgrade and overwrite an existing saved world.
  if (savedDowngradeBlocked.length > 0) {
    const sorted = finalizeBlocked(savedDowngradeBlocked);
    const primary = sorted.length === 1 && (sorted[0].reason === 'expansion_pack_unapproved' || sorted[0].reason === 'expansion_pack_disabled')
      ? sorted[0].reason
      : 'saved_capability_unavailable';
    return fail(primary, { blocked: sorted });
  }

  // Delegate final validation to SeedSession (and immediately dispose probe).
  const candidateSeedInput = buildProbeSeedInput(
    candidateFlags,
    candidateGrowth,
    desiredDelegated,
    desiredMaxRegions
  );
  const probeSessionMode =
    mode === 'new'
      ? 'create'
      : mode === 'restore'
        ? 'restore'
        : roomCap.action === 'reconnect'
          ? 'reconnect'
          : (roomCap.role === 'guest' || roomCap.action === 'join'
            ? 'join'
            : (!saved.empty ? 'restore' : 'create'));
  const probeAuthority = mode === 'room' ? roomCap.role : 'solo';

  const probe = runSeedProbe({
    worldId: effectiveWorldId,
    sessionMode: probeSessionMode,
    authority: probeAuthority,
    world: effectiveWorld,
    generatorVersion: effectiveGenVer,
    seed: candidateSeedInput,
    caps,
    seedState: isGuestRoom ? null : saved.seedState,
    growthState: isGuestRoom ? null : saved.growthState,
    unifiedWorld: isGuestRoom ? null : saved.unifiedWorld,
  });

  if (!probe.ok) {
    return fail(probe.reason, {
      ...(probe.path ? { path: probe.path } : {}),
      ...(probe.gaps?.length ? { gaps: probe.gaps } : {}),
    });
  }

  let disabledSet;
  let growthDiagnostics;
  let probeGaps;
  let crossSpeciesReady = false;
  let probeGrowthEnabled = false;
  let probeSeedSnapshot;
  let parkLocalGrowth = false;

  try {
    disabledSet = new Set(probe.disabled);
    growthDiagnostics = probe.growthDiagnostics || EMPTY_FROZEN_ARRAY;
    probeGaps = probe.gaps || EMPTY_FROZEN_ARRAY;
    probeSeedSnapshot = probe.seed;
    probeGrowthEnabled = Boolean(probe.growth && probe.growth.enabled);
    crossSpeciesReady = Boolean(probe.growth && probe.growth.crossSpeciesReady);

    if (mode === 'room' && !isGuestRoom) {
      const admission = probe.reviewRoomAdmission({
        action: roomCap.action === 'create' ? 'create' : 'host',
        role: 'host',
        worldId: effectiveWorldId,
        ...(saved.growthState !== null ? { growthState: saved.growthState } : {}),
      });
      if (!admission.ok) {
        return fail(admission.reason, {
          ...(admission.path ? { path: admission.path } : {}),
        });
      }
      parkLocalGrowth = admission.parkLocal === true;
    }
  } finally {
    probe.dispose();
  }

  // For guest room launches with a local solo save, run SeedSession room admission on the local world.
  if (isGuestRoom && !saved.empty) {
    const soloSeedInput = buildProbeSeedInput(
      saved.seed.flags,
      saved.seed.growth.mode === 'enabled' ? saved.seed.growth.value : null,
      saved.seed.delegatedTurnIds,
      saved.seed.maxRegions
    );
    const soloProbe = runSeedProbe({
      worldId: saved.worldId ?? PROBE_WORLD_ID,
      sessionMode: 'restore',
      authority: 'solo',
      world: saved.world ? { ...saved.world } : {},
      generatorVersion: saved.generatorVersion,
      seed: soloSeedInput,
      caps,
      seedState: saved.seedState,
      growthState: saved.growthState,
      unifiedWorld: saved.unifiedWorld,
    });
    if (!soloProbe.ok) {
      return fail(soloProbe.reason, {
        ...(soloProbe.path ? { path: soloProbe.path } : {}),
        ...(soloProbe.gaps?.length ? { gaps: soloProbe.gaps } : {}),
      });
    }
    try {
      const admission = soloProbe.reviewRoomAdmission({
        action: 'join',
        role: 'guest',
        worldId: effectiveWorldId,
        ...(saved.growthState !== null && !visitingOtherWorld ? { growthState: saved.growthState } : {}),
      });
      if (!admission.ok) {
        return fail(admission.reason, {
          ...(admission.path ? { path: admission.path } : {}),
        });
      }
      parkLocalGrowth = admission.parkLocal === true;
    } finally {
      soloProbe.dispose();
    }
  }

  // Reconcile SeedSession review outcomes (optional disabled features / growth diagnostics).
  const finalFlags = { ...candidateFlags };
  const finalGrowth = candidateGrowth ? { ...candidateGrowth } : null;
  const reviewDowngrade = [];
  const reviewDowngradeSeen = new Set();

  for (let i = 0; i < SEED_BOOL_FLAGS.length; i += 1) {
    const f = SEED_BOOL_FLAGS[i];
    if (candidateFlags[f] === true && probeSeedSnapshot[f] !== true) {
      finalFlags[f] = false;
      if (savedOwnedFlags.has(f)) {
        addBlocked(reviewDowngrade, reviewDowngradeSeen, `seed.${f}`, 'disabled_by_review');
      } else {
        addBlocked(blocked, blockedSeen, `seed.${f}`, 'disabled_by_review');
      }
    }
  }

  if (candidateGrowth && finalGrowth) {
    const probeG = probeSeedSnapshot.growth && typeof probeSeedSnapshot.growth === 'object'
      ? probeSeedSnapshot.growth
      : null;
    for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
      const gf = GROWTH_BOOL_FLAGS[i];
      if (candidateGrowth[gf] === true && (!probeG || probeG[gf] !== true)) {
        finalGrowth[gf] = false;
        const reason = growthDiagReason(growthDiagnostics, gf);
        growthBlockReasons[gf] = reason;
        if (savedOwnedGrowth.has(gf)) {
          addBlocked(reviewDowngrade, reviewDowngradeSeen, `seed.growth.${gf}`, reason);
        } else {
          addBlocked(blocked, blockedSeen, `seed.growth.${gf}`, reason);
        }
      }
    }
  }

  if (reviewDowngrade.length > 0) {
    return fail('saved_capability_unavailable', {
      blocked: finalizeBlocked(reviewDowngrade),
      ...(probeGaps.length ? { gaps: probeGaps } : {}),
    });
  }

  // Align with WorldSystemBinding.prepareGrowth: a persisted growth slice requires an active growth flag.
  if (hasSavedGrowthSlice && !probeGrowthEnabled) {
    return fail('missing_growth_dependency', { path: 'saved.growth' });
  }

  const finalSeed = buildProbeSeedInput(finalFlags, finalGrowth, desiredDelegated, desiredMaxRegions);

  // Resolve ephemeral per-session `local` permissions and availability.
  // 1. Local dialogue (strictly offline, explicit consent, loopback-only, verified provider).
  const dlgCap = caps.local.dialogue;
  const dlgReq = req.local.dialogue;
  const dialogueReviewDisabled = disabledSet.has('dialogue') || disabledSet.has('seed.dialogue');
  const dlgBaseUnavailableReason =
    mode === 'room'
      ? 'disabled_while_online'
      : dlgCap.explicitlyDisabled === true || dialogueReviewDisabled
        ? 'dialogue_explicitly_disabled'
        : dlgCap.available !== true
          ? 'capability_unavailable'
          : dlgCap.transport !== true
            ? 'missing_dialogue_transport'
            : dlgCap.allowedByPolicy === false
              ? 'policy_blocked'
              : null;
  const dlgAvailable = dlgBaseUnavailableReason === null;

  let dlgEnabled = false;
  let dlgReason = dlgBaseUnavailableReason;
  let dlgProvider = null;
  const dlgModelConfigured = dlgReq.model !== null || dlgCap.hasModel === true;

  if (dlgReq.enabled === true) {
    if (dlgReq.remote === true) {
      dlgReason = 'remote_provider_disallowed';
      addBlocked(blocked, blockedSeen, 'local.dialogue', dlgReason);
    } else if (dlgReq.consent !== true) {
      dlgReason = 'consent_required';
      addBlocked(blocked, blockedSeen, 'local.dialogue', dlgReason);
    } else if (dlgBaseUnavailableReason !== null) {
      dlgReason = dlgBaseUnavailableReason;
      addBlocked(blocked, blockedSeen, 'local.dialogue', dlgReason);
    } else if (!LocalNpcLlmAdapter.isAllowedProvider(dlgReq.provider)) {
      dlgReason = 'unsupported_provider';
      addBlocked(blocked, blockedSeen, 'local.dialogue', dlgReason);
    } else if (!dlgCap.providers.includes(dlgReq.provider)) {
      dlgReason = 'provider_parser_unavailable';
      addBlocked(blocked, blockedSeen, 'local.dialogue', dlgReason);
    } else if (!dlgModelConfigured) {
      dlgReason = 'missing_model';
      addBlocked(blocked, blockedSeen, 'local.dialogue', dlgReason);
    } else if (dlgReq.endpoint !== null && !isStrictLoopbackEndpoint(dlgReq.endpoint, dlgReq.provider)) {
      dlgReason = 'disallowed_endpoint';
      addBlocked(blocked, blockedSeen, 'local.dialogue', dlgReason);
    } else {
      dlgEnabled = true;
      dlgProvider = dlgReq.provider;
      dlgReason = null;
    }
  } else if (dlgReq.revoked === true) {
    dlgReason = 'revoked';
  } else if (dlgReason === null) {
    dlgReason = 'not_enabled';
  }

  const localDialogue = Object.freeze({
    enabled: dlgEnabled,
    available: dlgAvailable,
    consented: dlgReq.consent === true && dlgReq.revoked !== true,
    revoked: dlgReq.revoked === true,
    provider: dlgProvider,
    modelConfigured: dlgModelConfigured,
    reason: dlgReason,
  });

  // 2. Local causal trace.
  const traceReviewDisabled = disabledSet.has('trace') || disabledSet.has('seed.trace');
  const traceUnavailReason =
    caps.worldSystems === false
      ? 'world_systems_disabled'
      : traceReviewDisabled
        ? 'disabled_by_review'
        : caps.local.trace !== true
          ? 'capability_unavailable'
          : null;
  const traceAvailable = traceUnavailReason === null;
  let traceEnabled = false;
  let traceReason = traceUnavailReason;
  if (req.local.trace.enabled === true) {
    if (traceAvailable) {
      traceEnabled = true;
      traceReason = null;
    } else {
      addBlocked(blocked, blockedSeen, 'local.trace', traceUnavailReason);
    }
  } else if (isRevoked('local.trace')) {
    traceReason = 'revoked';
  } else if (traceReason === null) {
    traceReason = 'not_enabled';
  }
  const localTraceObj = {
    enabled: traceEnabled,
    available: traceAvailable,
    reason: traceReason,
  };
  if (traceEnabled && req.local.trace.limit !== undefined) {
    localTraceObj.limit = req.local.trace.limit;
  }
  const localTrace = Object.freeze(localTraceObj);

  // 3. Multiplayer experimental gate.
  const mpAvailable = caps.local.multiplayer === true;
  let mpEnabled = false;
  let mpReason = mpAvailable ? 'not_enabled' : 'multiplayer_disabled';
  if (mode === 'room') {
    mpEnabled = true;
    mpReason = null;
  } else if (req.local.multiplayer.value === true) {
    if (mpAvailable) {
      mpEnabled = true;
      mpReason = null;
    } else {
      addBlocked(blocked, blockedSeen, 'local.multiplayer', 'multiplayer_disabled');
    }
  } else if (isRevoked('local.multiplayer')) {
    mpReason = 'revoked';
  }
  const localMultiplayer = Object.freeze({
    enabled: mpEnabled,
    available: mpAvailable,
    experimentalDefault: false,
    reason: mpReason,
  });

  // 4. Room residents (Turn 23 section 3).
  let rrNegotiated = false;
  let rrUnavailReason = null;
  if (mode !== 'room') {
    rrUnavailReason = 'requires_room_mode';
  } else if (roomCap.admitted !== true) {
    rrUnavailReason = 'room_not_admitted';
  } else if (roomCap.residentAgreement?.ok === false) {
    rrUnavailReason = roomCap.residentAgreement.reason || 'unnegotiated_capability';
  } else if (roomCap.residentAgreement?.ok === true) {
    if (roomCap.negotiatedFeatures !== null && !roomNegotiatedSet.has(RESIDENT_FEATURE)) {
      rrUnavailReason = 'unnegotiated_capability';
    } else {
      rrNegotiated = true;
    }
  } else if (roomNegotiatedSet.has(RESIDENT_FEATURE)) {
    rrNegotiated = true;
  } else {
    rrUnavailReason = 'unnegotiated_capability';
  }

  if (rrUnavailReason === null && roomCap.hostServices.residents !== true) {
    rrUnavailReason = 'missing_host_service';
  }
  const rrAvailable = rrUnavailReason === null;
  let rrEnabled = false;
  let rrReason = rrUnavailReason;
  if (req.local.roomResidents.value === true) {
    if (rrAvailable) {
      rrEnabled = true;
      rrReason = null;
    } else {
      addBlocked(blocked, blockedSeen, 'local.roomResidents', rrUnavailReason);
    }
  } else if (isRevoked('local.roomResidents')) {
    rrReason = 'revoked';
  } else if (rrReason === null) {
    rrReason = 'not_enabled';
  }
  const hasHostResidents = rrEnabled && roomCap.hostServices.residents === true;
  const hasHostTrade = hasHostResidents && roomCap.hostServices.trade === true;
  const hasHostParty = hasHostResidents && roomCap.hostServices.party === true;
  const localRoomResidents = Object.freeze({
    enabled: rrEnabled,
    available: rrAvailable,
    negotiated: rrNegotiated,
    verbs: Object.freeze({
      talk: hasHostResidents,
      trade: hasHostTrade,
      recruit: hasHostParty,
      leave: hasHostParty,
      fight: hasHostParty,
    }),
    reason: rrReason,
  });

  // 5. Surface frame (Turn 23 section 7).
  const sfCap = caps.local.surfaceFrame;
  const sfReq = req.local.surfaceFrame;
  const sfUnavailReason =
    caps.worldSystems === false
      ? 'world_systems_disabled'
      : isGuestRoom
        ? 'guest_surface_frame_unsupported'
        : sfCap.available !== true
          ? 'capability_unavailable'
          : null;
  const sfAvailable = sfUnavailReason === null;
  let sfEnabled = false;
  let sfReason = sfUnavailReason;
  const sfSubOut = {};
  const anySubRequested = SURFACE_SUB_KEYS.some((sk) => sfReq.options[sk] === true);
  if (sfReq.enabled === true) {
    if (sfAvailable) {
      sfEnabled = true;
      sfReason = null;
    } else {
      addBlocked(blocked, blockedSeen, 'local.surfaceFrame', sfUnavailReason);
    }
  } else if (isRevoked('local.surfaceFrame')) {
    sfReason = 'revoked';
  } else if (sfReason === null) {
    sfReason = 'not_enabled';
  }
  for (let i = 0; i < SURFACE_SUB_KEYS.length; i += 1) {
    const sk = SURFACE_SUB_KEYS[i];
    if (sfReq.options[sk] !== true) {
      sfSubOut[sk] = false;
      continue;
    }
    if (!sfEnabled) {
      sfSubOut[sk] = false;
      const reason = sfReq.enabled ? (sfUnavailReason || 'capability_unavailable') : 'missing_surface_frame_dependency';
      if (anySubRequested) addBlocked(blocked, blockedSeen, `local.surfaceFrame.${sk}`, reason);
    } else if (sfCap[sk] !== true) {
      sfSubOut[sk] = false;
      addBlocked(blocked, blockedSeen, `local.surfaceFrame.${sk}`, 'capability_unavailable');
    } else {
      sfSubOut[sk] = true;
    }
  }
  const sfTier = sfCap.isSoftwareRenderer || sfCap.hasStandardDerivatives === false ? 'LOW' : 'DEFAULT';
  const localSurfaceFrame = Object.freeze({
    enabled: sfEnabled,
    available: sfAvailable,
    tier: sfTier,
    options: Object.freeze(sfSubOut),
    reason: sfReason,
  });

  // 6. Plants (hybrid, development, forage).
  const plCap = caps.local.plants;
  const plReq = req.local.plants;

  const hybridUnavail = plCap.hybrid !== true ? 'capability_unavailable' : null;
  let hybridEnabled = false;
  let hybridReason = hybridUnavail;
  if (plReq.hybrid.value === true) {
    if (hybridUnavail === null) { hybridEnabled = true; hybridReason = null; }
    else addBlocked(blocked, blockedSeen, 'local.plants.hybrid', hybridUnavail);
  } else if (isRevoked('local.plants.hybrid')) hybridReason = 'revoked';
  else if (hybridReason === null) hybridReason = 'not_enabled';

  const plantDevNegotiated = mode === 'room' ? Boolean(roomCap.plantDevelopment && roomCap.plantDevelopment !== false) : true;
  const devUnavail =
    plCap.development !== true
      ? 'capability_unavailable'
      : plCap.storageSupported !== true
        ? 'missing_storage_support'
        : mode === 'room' && !plantDevNegotiated
          ? 'unnegotiated_capability'
          : null;
  let devEnabled = false;
  let devReason = devUnavail;
  if (plReq.development.value === true) {
    if (devUnavail === null) { devEnabled = true; devReason = null; }
    else addBlocked(blocked, blockedSeen, 'local.plants.development', devUnavail);
  } else if (isRevoked('local.plants.development')) devReason = 'revoked';
  else if (devReason === null) devReason = 'not_enabled';

  const forageUnavail =
    isGuestRoom
      ? 'guest_authority'
      : plCap.forage !== true
        ? 'capability_unavailable'
        : null;
  let forageEnabled = false;
  let forageReason = forageUnavail;
  if (plReq.forage.value === true) {
    if (forageUnavail === null) { forageEnabled = true; forageReason = null; }
    else addBlocked(blocked, blockedSeen, 'local.plants.forage', forageUnavail);
  } else if (isRevoked('local.plants.forage')) forageReason = 'revoked';
  else if (forageReason === null) forageReason = 'not_enabled';

  const localPlants = Object.freeze({
    hybrid: Object.freeze({ enabled: hybridEnabled, available: hybridUnavail === null, reason: hybridReason }),
    development: Object.freeze({
      enabled: devEnabled,
      available: devUnavail === null,
      negotiated: mode === 'room' ? plantDevNegotiated : false,
      reason: devReason,
    }),
    forage: Object.freeze({ enabled: forageEnabled, available: forageUnavail === null, reason: forageReason }),
  });

  // 7. Chunk streaming worker.
  const wkCap = caps.local.worker;
  const wkUnavail =
    wkCap.available !== true
      ? 'capability_unavailable'
      : wkCap.isHeadless === true
        ? 'headless_renderer'
        : wkCap.isSoftwareRenderer === true
          ? 'software_renderer'
          : wkCap.microVegetationEvidence !== true
            ? 'missing_micro_vegetation_evidence'
            : null;
  let wkEnabled = false;
  let wkReason = wkUnavail;
  if (req.local.worker === true) {
    if (wkUnavail === null) { wkEnabled = true; wkReason = null; }
    else addBlocked(blocked, blockedSeen, 'local.worker', wkUnavail);
  } else if (isRevoked('local.worker')) wkReason = 'revoked';
  else if (wkReason === null) wkReason = 'not_enabled';
  const localWorker = Object.freeze({
    enabled: wkEnabled,
    available: wkUnavail === null,
    reason: wkReason,
  });

  // 8. Avatar expressions.
  const aeUnavail = caps.local.avatarExpressions !== true ? 'capability_unavailable' : null;
  let aeEnabled = false;
  let aeReason = aeUnavail;
  if (req.local.avatarExpressions === true) {
    if (aeUnavail === null) { aeEnabled = true; aeReason = null; }
    else addBlocked(blocked, blockedSeen, 'local.avatarExpressions', aeUnavail);
  } else if (isRevoked('local.avatarExpressions')) aeReason = 'revoked';
  else if (aeReason === null) aeReason = 'not_enabled';
  const localAvatarExpressions = Object.freeze({
    enabled: aeEnabled,
    available: aeUnavail === null,
    reason: aeReason,
  });

  // 9. Growth status summary (read-only availability & dependency descriptors for UI).
  const growthSummary = {};
  for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
    const gf = GROWTH_BOOL_FLAGS[i];
    const enabled = Boolean(finalGrowth && finalGrowth[gf] === true);
    const reqList = gf === 'expansion'
      ? REQS_EXPANSION
      : (gf === 'roles' || gf === 'evolution' ? REQS_ECOLOGY : EMPTY_FROZEN_ARRAY);
    let availReason = null;
    if (caps.worldSystems === false) availReason = 'world_systems_disabled';
    else if (mode === 'room' && gf !== 'motion') availReason = 'growth_room_unsupported';
    else if (isGrowthDisabledBySet(disabledSet, gf)) availReason = 'disabled_by_review';
    else if (gf === 'expansion' && caps.expansionPackApproved !== true) availReason = 'expansion_pack_unapproved';
    else if (gf === 'expansion' && caps.expansionPackEnabled !== true) availReason = 'expansion_pack_disabled';
    else if (caps.seed.growth[gf] !== true) availReason = 'capability_unavailable';
    const available = availReason === null;
    const reason = enabled ? null : (growthBlockReasons[gf] || availReason || 'not_enabled');
    const entry = { enabled, available, requires: reqList, reason };
    if (gf === 'evolution') entry.crossSpeciesReady = enabled && crossSpeciesReady && expansionDoubleGate;
    growthSummary[gf] = Object.freeze(entry);
  }
  const localGrowth = Object.freeze(growthSummary);

  // 10. Room status summary (null when solo).
  const localRoom = mode === 'room'
    ? Object.freeze({
        role: roomCap.role,
        action: roomCap.action,
        worldId: effectiveWorldId,
        roomId: roomCap.roomId,
        epoch: roomCap.epoch,
        admitted: roomCap.admitted,
        negotiatedFeatures: Object.freeze([...roomNegotiatedSet].sort(compareCodePoint)),
        growthWritable: false,
        parkLocalGrowth,
      })
    : null;

  // 11. Migration summary (null when no migration requested).
  let localMigration = null;
  if (activeMigration !== null) {
    let anyChanged = false;
    let anyBlocked = false;
    for (let i = 0; i < SEED_BOOL_FLAGS.length; i += 1) {
      const f = SEED_BOOL_FLAGS[i];
      if ((finalFlags[f] === true) !== (saved.seed.flags[f] === true)) anyChanged = true;
      if (req.seed.explicitFlags.has(f) && (req.seed.flags[f] === true) !== (finalFlags[f] === true)) anyBlocked = true;
    }
    const savedG = saved.seed.growth.mode === 'enabled' ? saved.seed.growth.value : null;
    for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
      const gf = GROWTH_BOOL_FLAGS[i];
      const before = savedG ? savedG[gf] === true : false;
      const after = finalGrowth ? finalGrowth[gf] === true : false;
      if (before !== after) anyChanged = true;
      if (req.seed.growth.mode === 'enabled' && req.seed.growth.explicitFlags.has(gf) && (req.seed.growth.value[gf] === true) !== after) {
        anyBlocked = true;
      }
    }
    if (!sameStringArray(desiredDelegated, saved.seed.delegatedTurnIds) || desiredMaxRegions !== saved.seed.maxRegions) {
      anyChanged = true;
    }
    localMigration = Object.freeze({
      applied: anyChanged && !anyBlocked,
      partial: anyChanged && anyBlocked,
      mappingId: activeMigration.mappingId,
    });
  }

  const finalLocal = Object.freeze({
    dialogue: localDialogue,
    trace: localTrace,
    multiplayer: localMultiplayer,
    roomResidents: localRoomResidents,
    surfaceFrame: localSurfaceFrame,
    plants: localPlants,
    worker: localWorker,
    avatarExpressions: localAvatarExpressions,
    growth: localGrowth,
    room: localRoom,
    migration: localMigration,
    revoked: Object.freeze(revokedKeys),
  });

  return Object.freeze({
    ok: true,
    mode,
    seed: finalSeed,
    local: finalLocal,
    blocked: finalizeBlocked(blocked),
  });
}
