/**
 * @file src/network/routes/ResidentAdmission.js
 * Per-session resident capability negotiation, host port verification,
 * reconnect version/capability re-validation, strict two-phase invalidation
 * (freeze requests first, then clear cache), and read-only agreement projection
 * for `createRoomAdmission` (docs/TURN23_WORLD_MODEL_PLAN.md section 3.1).
 *
 * Guarantees:
 * - Zero mutable module state, zero timers, zero randomness, zero DOM/Three.js
 *   or Node-only dependencies, and zero static circular imports.
 * - Opt-in via `RESIDENT_FEATURE` (`resident_actions_v1`) inside
 *   `protocolCapabilities.supportedFeatureIds` only; legacy rooms and peers
 *   without `RESIDENT_FEATURE` preserve exact existing plant_dev and
 *   world_effects behavior and capability references.
 * - Host never advertises or grants `RESIDENT_FEATURE` without a verified,
 *   live, synchronous host resident port (no bare boolean host activation).
 * - Strict descriptor-only inspection of untrusted plain inputs (never invokes
 *   getters; rejects dangerous keys, symbol keys, non-enumerable properties,
 *   sparse/expando arrays, non-plain objects, non-finite numbers, async or
 *   generator hooks, and thenables).
 * - Rejects forged resident switches, self-promotion fields, duplicate or
 *   malformed `resident_actions*` tokens, and `protocolVersion` conflicts.
 * - Never inherits `supportedFeatureIds`, `wireVersion`, or `protocolVersion`
 *   from an earlier handshake across reconnect or catch-up; version or
 *   capability changes require fresh renegotiation.
 * - Invalidation is strictly two-phase: internal freeze flags are set and all
 *   `freezeRequests` hooks finish before internal caches are cleared and any
 *   `clearCache` hook runs; cleanup failures are recorded and never skip cache
 *   clearing.
 * - `queryAgreement` is strictly read-only: it validates live state without
 *   mutating caches or invoking external callbacks, and returns a deeply
 *   frozen result (`{ ok: true, enabled: true, ... }` or
 *   `{ ok: false, enabled: false, reason, frozen? }`).
 * - Note on `getPort`: provider functions must return a stable port object
 *   reference until the host authority is actually replaced or unbound; a
 *   changed object reference is treated as `host_resident_port_changed`.
 *
 * Consumers:
 * - `checkForgedResidentFields`: `src/network/routes/RoomCapabilities.js`.
 * - `inspectResidentCapabilityList`: `src/network/routes/RoomCapabilities.js`.
 * - `createResidentAdmission`: `src/network/routes/RoomCapabilities.js`
 *   (exposed via `createRoomAdmission().residentAgreement(peerId, scope)`,
 *   `setResidentPort`, `invalidateResident`, and `onResidentInvalidation`
 *   for `WP-23AI` `RoomResidents.js` and `WP-23AV` `HostAuthoritativeSession.js`).
 */

import { RESIDENT_FEATURE } from './ResidentProtocol.js';
import { DEFAULT_PROTOCOL_CAPABILITIES, WIRE_PROTOCOL_VERSION } from '../WireProtocol.js';

const RESIDENT_PROTOCOL_VERSION = 1;
const RESIDENT_PREFIX = 'resident_actions_';
const RESIDENT_BARE_ID = 'resident_actions';
const RESIDENT_VERSIONED_TOKEN_RE = /^resident_actions_v[1-9]\d{0,7}$/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const MAX_ID_LENGTH = 256;
const MAX_OBJECT_KEYS = 256;
const MAX_VERSION_LIST_LENGTH = 64;

const VALID_RESIDENT_VERBS = Object.freeze(['fight', 'leave', 'recruit', 'talk', 'trade']);
const VALID_RESIDENT_VERB_SET = new Set(VALID_RESIDENT_VERBS);
const DEFAULT_RESIDENT_VERBS = Object.freeze(['talk']);
const DEFAULT_WIRE_VERSIONS = Object.freeze([DEFAULT_PROTOCOL_CAPABILITIES.wireVersion]);
const DEFAULT_PROTOCOL_VERSIONS = Object.freeze([
  DEFAULT_PROTOCOL_CAPABILITIES.wireVersion,
  WIRE_PROTOCOL_VERSION,
]);
const DEFAULT_BASE_FEATURES = Object.freeze(
  Array.from(new Set(DEFAULT_PROTOCOL_CAPABILITIES.supportedFeatureIds)).sort(compareCodePoint)
);
const EMPTY_FROZEN_ARRAY = Object.freeze([]);
const EMPTY_FROZEN_FEATURES = EMPTY_FROZEN_ARRAY;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const FORGED_RESIDENT_SWITCH_KEYS = new Set([
  'supportsResidents',
  'supportsResidentActions',
  'supportsResidentInteractions',
  'residentsEnabled',
  'residentEnabled',
  'residentActions',
  'residentActionsEnabled',
  'allowResidents',
  'enableResidents',
  'enableResidentActions',
  'forceResidents',
  'bypassResidentCheck',
  'bypassResidents',
  'resident_actions_v1',
  'residentActionsV1',
  'residents',
  'residentCapabilities',
  'residentVerbs',
]);

const SELF_PROMOTION_KEYS = new Set([
  'isHost',
  'isAuthority',
  'authoritative',
  'authority',
  'admin',
  'grant',
  'grantResidents',
  'promote',
  'promoteResidents',
  'trusted',
  'verified',
  'authorized',
  'residentAgreement',
  'residentPort',
  'residentPorts',
  'residentAuthority',
  'residentBinding',
]);

const RESIDENT_OPTION_KEYS = new Set([
  'enabled',
  'port',
  'getPort',
  'verbs',
  'protocolVersion',
  'freezeRequests',
  'clearCache',
]);

const RESIDENT_SCOPE_KEYS = new Set([
  'worldId',
  'roomId',
  'epoch',
  'actorId',
  'passportId',
  'regionKey',
  'protocolVersion',
  'wireVersion',
  'negotiationSeq',
  'verb',
]);

const INVALIDATION_OPTION_KEYS = new Set(['peerId', 'reason', 'requireRenegotiation']);
const INVALIDATION_HANDLER_KEYS = new Set(['freezeRequests', 'clearCache']);

const PORT_INSPECT_FIELDS = [
  'prepare',
  'read',
  'project',
  'disposed',
  'enabled',
  'ready',
  'authority',
  'verbs',
  'supportedVerbs',
  'isReady',
  'available',
];

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function fail(reason, extra = null) {
  return Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
}

function failAgreement(reason, frozen = false) {
  return frozen
    ? Object.freeze({ ok: false, enabled: false, reason, frozen: true })
    : Object.freeze({ ok: false, enabled: false, reason });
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

function isPositiveSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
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

function isValidProtocolVersion(value) {
  return isPositiveSafeInt(value) || isNonEmptyTrimmed(value, 128);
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
  if (value instanceof Promise || Object.prototype.toString.call(value) === '[object Promise]') return true;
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

function suppressRejection(value) {
  if (value instanceof Promise) {
    value.then(
      () => {},
      () => {}
    );
  }
}

function scanShallowRecord(raw, invalidReason = 'invalid_object') {
  if (!isPlainRecord(raw)) return fail(invalidReason);
  const ownKeys = Reflect.ownKeys(raw);
  if (ownKeys.length > MAX_OBJECT_KEYS) return fail('object_too_large');
  const out = Object.create(null);
  for (let i = 0; i < ownKeys.length; i += 1) {
    const k = ownKeys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc) return fail(invalidReason);
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    out[k] = desc.value;
  }
  return { ok: true, value: out, keys: ownKeys };
}

function readDenseArray(raw, maxLen, invalidReason, tooLongReason) {
  if (!Array.isArray(raw) || Object.getPrototypeOf(raw) !== Array.prototype) {
    return fail(invalidReason);
  }
  if (raw.length > maxLen) return fail(tooLongReason);
  const ownKeys = Reflect.ownKeys(raw);
  for (let i = 0; i < ownKeys.length; i += 1) {
    const k = ownKeys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
  }
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(raw, i);
    if (!desc) return fail('sparse_array');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    out[i] = desc.value;
  }
  if (ownKeys.length !== raw.length + 1) return fail(invalidReason);
  return { ok: true, value: out };
}

function readSafeProtoData(obj, key) {
  let cursor = obj;
  let hops = 0;
  while (cursor !== null && cursor !== Object.prototype && hops < 16) {
    const desc = Object.getOwnPropertyDescriptor(cursor, key);
    if (desc) {
      if (!hasOwn(desc, 'value')) return { ok: false, present: true, reason: 'accessor_property' };
      return { ok: true, present: true, value: desc.value };
    }
    cursor = Object.getPrototypeOf(cursor);
    hops += 1;
  }
  return { ok: true, present: false, value: undefined };
}

function parseVerbList(raw, invalidReason = 'invalid_resident_verbs') {
  const arr = readDenseArray(raw, VALID_RESIDENT_VERBS.length + 8, invalidReason, 'array_too_long');
  if (!arr.ok) return arr;
  const seen = new Set();
  for (let i = 0; i < arr.value.length; i += 1) {
    const verb = arr.value[i];
    if (typeof verb !== 'string' || !VALID_RESIDENT_VERB_SET.has(verb)) {
      return fail(invalidReason);
    }
    if (seen.has(verb)) return fail('duplicate_resident_verb');
    seen.add(verb);
  }
  const sorted = Array.from(seen).sort(compareCodePoint);
  return { ok: true, value: Object.freeze(sorted) };
}

function intersectVerbs(a, b) {
  if (a === null) return b;
  if (b === null) return a;
  const setB = new Set(b);
  const out = [];
  for (let i = 0; i < a.length; i += 1) {
    if (setB.has(a[i])) out.push(a[i]);
  }
  out.sort(compareCodePoint);
  return Object.freeze(out);
}

function sameStringArray(a, b) {
  if (a === b) return true;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function normalizeFeatureSet(items) {
  const set = new Set();
  for (let i = 0; i < items.length; i += 1) {
    set.add(items[i]);
  }
  return Object.freeze(Array.from(set).sort(compareCodePoint));
}

function intersectFeatures(a, b) {
  const setB = new Set(b);
  const out = [];
  for (let i = 0; i < a.length; i += 1) {
    if (setB.has(a[i])) out.push(a[i]);
  }
  return Object.freeze(out);
}

function parseVersionList(raw, allowString) {
  const arr = readDenseArray(raw, MAX_VERSION_LIST_LENGTH, 'invalid_supported', 'array_too_long');
  if (!arr.ok) return arr;
  if (arr.value.length === 0) return fail('invalid_supported');
  const seen = new Set();
  const out = [];
  for (let i = 0; i < arr.value.length; i += 1) {
    const v = arr.value[i];
    const valid = allowString ? isValidProtocolVersion(v) : isPositiveSafeInt(v);
    if (!valid) return fail('invalid_supported');
    if (!seen.has(v)) {
      seen.add(v);
      out.push(v);
    }
  }
  return { ok: true, value: Object.freeze(out) };
}

function extractSupportedVersions(supported, protoCapsWireVersion, pinnedProtocolVersion) {
  let wireVersions = DEFAULT_WIRE_VERSIONS;
  let protocolVersions = DEFAULT_PROTOCOL_VERSIONS;
  let requireProtocolVersion = false;

  if (supported !== undefined) {
    const scan = scanShallowRecord(supported, 'invalid_supported');
    if (!scan.ok) return scan;
    const rec = scan.value;
    if (hasOwn(rec, 'wireVersions') && rec.wireVersions !== undefined) {
      const wv = parseVersionList(rec.wireVersions, false);
      if (!wv.ok) return wv;
      wireVersions = wv.value;
    }
    if (hasOwn(rec, 'protocolVersions') && rec.protocolVersions !== undefined) {
      const pv = parseVersionList(rec.protocolVersions, true);
      if (!pv.ok) return pv;
      protocolVersions = pv.value;
      requireProtocolVersion = true;
    }
  }

  if (
    (supported === undefined || !hasOwn(supported, 'wireVersions') || supported.wireVersions === undefined) &&
    isPositiveSafeInt(protoCapsWireVersion)
  ) {
    wireVersions = Object.freeze([protoCapsWireVersion]);
  }

  if (pinnedProtocolVersion !== undefined) {
    if (!isValidProtocolVersion(pinnedProtocolVersion)) return fail('invalid_protocol_version');
    if (requireProtocolVersion && !protocolVersions.includes(pinnedProtocolVersion)) {
      return fail('unsupported_version');
    }
    protocolVersions = Object.freeze([pinnedProtocolVersion]);
    requireProtocolVersion = true;
  }

  return { ok: true, wireVersions, protocolVersions, requireProtocolVersion };
}

function validatePortObjectStructure(port) {
  if (typeof port !== 'object' || port === null || Array.isArray(port)) {
    return fail('invalid_host_resident_port');
  }
  if (isThenable(port)) return fail('async_hook_unsupported');

  const ownKeys = Reflect.ownKeys(port);
  if (ownKeys.length > MAX_OBJECT_KEYS) return fail('object_too_large');
  for (let i = 0; i < ownKeys.length; i += 1) {
    const k = ownKeys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(port, k);
    if (!desc) return fail('invalid_host_resident_port');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
  }

  const fields = Object.create(null);
  for (let i = 0; i < PORT_INSPECT_FIELDS.length; i += 1) {
    const key = PORT_INSPECT_FIELDS[i];
    const read = readSafeProtoData(port, key);
    if (!read.ok) return fail(read.reason);
    if (read.present) fields[key] = read.value;
  }

  if (!isSyncFunction(fields.prepare)) {
    return typeof fields.prepare === 'function'
      ? fail('async_hook_unsupported')
      : fail('invalid_host_resident_port');
  }
  const hasRead = isSyncFunction(fields.read);
  const hasProject = isSyncFunction(fields.project);
  if (!hasRead && !hasProject) {
    if (typeof fields.read === 'function' || typeof fields.project === 'function') {
      return fail('async_hook_unsupported');
    }
    return fail('invalid_host_resident_port');
  }

  if (hasOwn(fields, 'disposed') && fields.disposed !== undefined && typeof fields.disposed !== 'boolean') {
    return fail('invalid_host_resident_port');
  }
  if (hasOwn(fields, 'enabled') && fields.enabled !== undefined && typeof fields.enabled !== 'boolean') {
    return fail('invalid_host_resident_port');
  }
  if (hasOwn(fields, 'ready') && fields.ready !== undefined && typeof fields.ready !== 'boolean') {
    return fail('invalid_host_resident_port');
  }
  if (hasOwn(fields, 'authority') && typeof fields.authority === 'string' && fields.authority !== 'host') {
    return fail('invalid_host_resident_port');
  }
  if (hasOwn(fields, 'isReady') && fields.isReady !== undefined && !isSyncFunction(fields.isReady)) {
    return typeof fields.isReady === 'function'
      ? fail('async_hook_unsupported')
      : fail('invalid_host_resident_port');
  }
  if (hasOwn(fields, 'available') && fields.available !== undefined && !isSyncFunction(fields.available)) {
    return typeof fields.available === 'function'
      ? fail('async_hook_unsupported')
      : fail('invalid_host_resident_port');
  }

  let verbs = null;
  const rawVerbs = hasOwn(fields, 'verbs') && fields.verbs !== undefined
    ? fields.verbs
    : hasOwn(fields, 'supportedVerbs') && fields.supportedVerbs !== undefined
      ? fields.supportedVerbs
      : undefined;
  if (rawVerbs !== undefined) {
    const parsed = parseVerbList(rawVerbs, 'invalid_resident_verbs');
    if (!parsed.ok) return parsed;
    verbs = parsed.value;
  }

  return { ok: true, fields, verbs };
}

function inspectLiveHostPort(portObj, portProvider, configVerbs) {
  let target = portObj;
  if (target === null && portProvider !== null) {
    if (!isSyncFunction(portProvider)) return fail('async_hook_unsupported');
    let supplied;
    try {
      supplied = portProvider();
    } catch {
      return fail('host_resident_port_unavailable');
    }
    if (isThenable(supplied)) {
      suppressRejection(supplied);
      return fail('async_hook_unsupported');
    }
    if (supplied === null || supplied === undefined) {
      return fail('host_resident_port_unavailable');
    }
    target = supplied;
  }
  if (target === null) {
    return fail('host_resident_port_unavailable');
  }

  const struct = validatePortObjectStructure(target);
  if (!struct.ok) {
    return fail(struct.reason === 'async_hook_unsupported' ? 'async_hook_unsupported' : 'host_resident_port_unavailable');
  }

  const { fields, verbs: portVerbs } = struct;
  if (fields.disposed === true || fields.enabled === false || fields.ready === false) {
    return fail('host_resident_port_unavailable');
  }

  const readyFn = isSyncFunction(fields.isReady)
    ? fields.isReady
    : isSyncFunction(fields.available)
      ? fields.available
      : null;
  if (readyFn !== null) {
    let readyVal;
    try {
      readyVal = readyFn.call(target);
    } catch {
      return fail('host_resident_port_unavailable');
    }
    if (isThenable(readyVal)) {
      suppressRejection(readyVal);
      return fail('async_hook_unsupported');
    }
    if (readyVal !== true) {
      return fail('host_resident_port_unavailable');
    }
  }

  const baseVerbs = portVerbs !== null ? portVerbs : DEFAULT_RESIDENT_VERBS;
  const effectiveVerbs = intersectVerbs(baseVerbs, configVerbs);
  if (effectiveVerbs.length === 0) {
    return fail('host_resident_port_unavailable');
  }

  return { ok: true, portRef: target, verbs: effectiveVerbs };
}

function parseResidentConfig(raw, { allowHostPort, allowHooks }) {
  const empty = {
    specified: false,
    portSpecified: false,
    optIn: false,
    disabled: false,
    port: null,
    getPort: null,
    verbs: null,
    protocolVersion: undefined,
    freezeRequests: null,
    clearCache: null,
  };
  if (raw === undefined || raw === null) {
    return { ok: true, value: empty };
  }
  if (raw === false) {
    return { ok: true, value: { ...empty, specified: true, disabled: true } };
  }
  if (raw === true) {
    return { ok: true, value: { ...empty, specified: true, optIn: true } };
  }

  const scanned = scanShallowRecord(raw, 'invalid_resident_config');
  if (!scanned.ok) return scanned;
  const own = scanned.value;
  for (let i = 0; i < scanned.keys.length; i += 1) {
    const key = scanned.keys[i];
    if (SELF_PROMOTION_KEYS.has(key)) return fail('self_promotion_forbidden');
    if (FORGED_RESIDENT_SWITCH_KEYS.has(key)) return fail('forged_resident_switch');
    if (!RESIDENT_OPTION_KEYS.has(key)) return fail('unknown_field');
  }

  let enabled;
  if (hasOwn(own, 'enabled') && own.enabled !== undefined) {
    if (typeof own.enabled !== 'boolean') return fail('invalid_resident_config');
    enabled = own.enabled;
  }

  let port = null;
  let getPort = null;
  const portSpecified = hasOwn(own, 'port') || hasOwn(own, 'getPort');
  const hasPort = hasOwn(own, 'port') && own.port !== undefined && own.port !== null;
  const hasGetPort = hasOwn(own, 'getPort') && own.getPort !== undefined && own.getPort !== null;
  if (hasPort && hasGetPort) return fail('invalid_resident_config');
  if ((hasPort || hasGetPort) && !allowHostPort) return fail('self_promotion_forbidden');
  if (hasPort) {
    const struct = validatePortObjectStructure(own.port);
    if (!struct.ok) return struct;
    port = own.port;
  }
  if (hasGetPort) {
    if (!isSyncFunction(own.getPort)) {
      return typeof own.getPort === 'function'
        ? fail('async_hook_unsupported')
        : fail('invalid_host_resident_port');
    }
    getPort = own.getPort;
  }

  let verbs = null;
  if (hasOwn(own, 'verbs') && own.verbs !== undefined) {
    const parsed = parseVerbList(own.verbs, 'invalid_resident_verbs');
    if (!parsed.ok) return parsed;
    verbs = parsed.value;
  }

  let protocolVersion;
  if (hasOwn(own, 'protocolVersion') && own.protocolVersion !== undefined) {
    if (!isValidProtocolVersion(own.protocolVersion)) return fail('invalid_protocol_version');
    protocolVersion = own.protocolVersion;
  }

  let freezeRequests = null;
  if (hasOwn(own, 'freezeRequests') && own.freezeRequests !== undefined && own.freezeRequests !== null) {
    if (!allowHooks) return fail('invalid_resident_config');
    if (!isSyncFunction(own.freezeRequests)) return fail('async_hook_unsupported');
    freezeRequests = own.freezeRequests;
  }

  let clearCache = null;
  if (hasOwn(own, 'clearCache') && own.clearCache !== undefined && own.clearCache !== null) {
    if (!allowHooks) return fail('invalid_resident_config');
    if (!isSyncFunction(own.clearCache)) return fail('async_hook_unsupported');
    clearCache = own.clearCache;
  }

  const disabled = enabled === false;
  const optIn = !disabled && (enabled === true || port !== null || getPort !== null);

  return {
    ok: true,
    value: {
      specified: true,
      portSpecified,
      optIn,
      disabled,
      port,
      getPort,
      verbs,
      protocolVersion,
      freezeRequests,
      clearCache,
    },
  };
}

function isResidentTokenCandidate(entry) {
  const trimmed = entry.trim();
  return trimmed === RESIDENT_BARE_ID || trimmed.startsWith(RESIDENT_PREFIX);
}

function resolveProtocolVersionPair(primary, secondary) {
  const hasPrimary = primary !== undefined;
  const hasSecondary = secondary !== undefined;
  if (hasPrimary && hasSecondary && primary !== secondary) {
    return fail('protocol_version_conflict');
  }
  const value = hasPrimary ? primary : hasSecondary ? secondary : undefined;
  if (value !== undefined && !isValidProtocolVersion(value)) {
    return fail('unsupported_version');
  }
  return { ok: true, value };
}

function buildIncomingView(protoCapsInfo, protocolVersion, hasHandshakeEnvelope) {
  const hasFeatureList = Boolean(protoCapsInfo && protoCapsInfo.hasFeatureList);
  const residentInfo = hasFeatureList ? protoCapsInfo.resident : null;
  const hasResidentFeature = Boolean(residentInfo && residentInfo.hasResidentFeature);
  const otherVersions = residentInfo ? residentInfo.otherVersions : EMPTY_FROZEN_ARRAY;
  const featureIds = hasFeatureList && Array.isArray(protoCapsInfo.items)
    ? normalizeFeatureSet(protoCapsInfo.items)
    : EMPTY_FROZEN_FEATURES;
  const rawWireVersion = protoCapsInfo && protoCapsInfo.present ? protoCapsInfo.wireVersion : undefined;
  const wireVersion = isPositiveSafeInt(rawWireVersion) ? rawWireVersion : undefined;
  const hasInvalidWireVersion = rawWireVersion !== undefined && wireVersion === undefined;

  return Object.freeze({
    present: Boolean(protoCapsInfo && protoCapsInfo.present),
    hasFeatureList,
    hasResidentFeature,
    otherVersions,
    featureIds,
    wireVersion,
    hasInvalidWireVersion,
    protocolVersion: protocolVersion !== undefined ? protocolVersion : null,
    hasExplicitProtocolVersion: protocolVersion !== undefined,
    hasHandshakeEnvelope: Boolean(hasHandshakeEnvelope),
  });
}

function resolveEffectiveOptIn(cfg, protoCapsInfo, explicitCapabilities) {
  if (cfg.disabled) return { optIn: false, disabled: true };
  const hasFeatureList = Boolean(protoCapsInfo && protoCapsInfo.hasFeatureList);
  const listHasResident = Boolean(hasFeatureList && protoCapsInfo.resident?.hasResidentFeature);
  if (explicitCapabilities && hasFeatureList && !listHasResident) {
    return { optIn: false, disabled: true };
  }
  if (listHasResident) return { optIn: true, disabled: false };
  return { optIn: cfg.optIn, disabled: false };
}

function resolveLocalFeatureList(protoCapsInfo, includeResident) {
  const base =
    protoCapsInfo && protoCapsInfo.hasFeatureList && Array.isArray(protoCapsInfo.items)
      ? protoCapsInfo.items
      : DEFAULT_BASE_FEATURES;
  const set = new Set();
  for (let i = 0; i < base.length; i += 1) {
    if (!includeResident && base[i] === RESIDENT_FEATURE) continue;
    set.add(base[i]);
  }
  if (includeResident) set.add(RESIDENT_FEATURE);
  return Object.freeze(Array.from(set).sort(compareCodePoint));
}

function parseInvalidationScope(raw) {
  if (raw === undefined) {
    return { ok: true, peerId: null, reason: 'resident_invalidated', requireRenegotiation: true };
  }
  const scan = scanShallowRecord(raw, 'invalid_input');
  if (!scan.ok) return scan;
  const own = scan.value;
  for (let i = 0; i < scan.keys.length; i += 1) {
    if (!INVALIDATION_OPTION_KEYS.has(scan.keys[i])) return fail('unknown_field');
  }
  let peerId = null;
  if (hasOwn(own, 'peerId') && own.peerId !== undefined && own.peerId !== null) {
    if (!isNonEmptyTrimmed(own.peerId) || DANGEROUS_KEYS.has(own.peerId)) {
      return fail('invalid_peer_id');
    }
    peerId = own.peerId;
  }
  let reason = 'resident_invalidated';
  if (hasOwn(own, 'reason') && own.reason !== undefined) {
    if (!isNonEmptyTrimmed(own.reason, 128)) return fail('invalid_input');
    reason = own.reason;
  }
  let requireRenegotiation = true;
  if (hasOwn(own, 'requireRenegotiation') && own.requireRenegotiation !== undefined) {
    if (typeof own.requireRenegotiation !== 'boolean') return fail('invalid_input');
    requireRenegotiation = own.requireRenegotiation;
  }
  return { ok: true, peerId, reason, requireRenegotiation };
}

function parseQueryScope(raw) {
  if (raw === undefined) return { ok: true, value: null };
  const scan = scanShallowRecord(raw, 'invalid_scope');
  if (!scan.ok) return scan;
  const own = scan.value;
  for (let i = 0; i < scan.keys.length; i += 1) {
    if (!RESIDENT_SCOPE_KEYS.has(scan.keys[i])) return fail('unknown_field');
  }
  return { ok: true, value: own };
}

/**
 * Checks a shallow-scanned own-data record (from `protocolCapabilities`,
 * handshakes, wire packets, or join/reconnect inputs) for forged resident
 * switches or self-promotion fields.
 *
 * Consumed by `src/network/routes/RoomCapabilities.js`.
 *
 * @param {Record<string, unknown> | null | undefined} rec
 * @returns {Readonly<{ ok: true } | { ok: false, reason: string }>}
 */
export function checkForgedResidentFields(rec) {
  if (!rec || typeof rec !== 'object') return Object.freeze({ ok: true });
  const keys = Object.keys(rec);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (SELF_PROMOTION_KEYS.has(key)) return fail('self_promotion_forbidden');
    if (FORGED_RESIDENT_SWITCH_KEYS.has(key)) return fail('forged_resident_switch');
  }
  return Object.freeze({ ok: true });
}

/**
 * Inspects a validated dense list of trimmed capability tokens for
 * `RESIDENT_FEATURE`, rejecting duplicates or malformed `resident_actions*`
 * tokens and recording other versioned `resident_actions_v<N>` tokens.
 *
 * Consumed by `src/network/routes/RoomCapabilities.js`.
 *
 * @param {readonly string[]} items
 * @returns {Readonly<
 *   | { ok: true, hasResidentFeature: boolean, otherVersions: readonly string[] }
 *   | { ok: false, reason: string }
 * >}
 */
export function inspectResidentCapabilityList(items) {
  let count = 0;
  let otherSet = null;
  for (let i = 0; i < items.length; i += 1) {
    const entry = items[i];
    if (!isResidentTokenCandidate(entry)) continue;
    if (entry === RESIDENT_FEATURE) {
      count += 1;
      if (count > 1) return fail('duplicate_resident_feature');
      continue;
    }
    if (!RESIDENT_VERSIONED_TOKEN_RE.test(entry)) {
      return fail('invalid_resident_feature');
    }
    if (otherSet === null) otherSet = new Set();
    otherSet.add(entry);
  }
  const otherVersions = otherSet
    ? Object.freeze(Array.from(otherSet).sort(compareCodePoint))
    : EMPTY_FROZEN_ARRAY;
  return Object.freeze({
    ok: true,
    hasResidentFeature: count === 1,
    otherVersions,
  });
}

/**
 * Creates an isolated per-session resident admission controller hosted inside
 * `createRoomAdmission`.
 *
 * Consumed by `src/network/routes/RoomCapabilities.js`.
 *
 * @param {object} [options]
 */
export function createResidentAdmission(options = {}) {
  let configError = null;
  const onError = isSyncFunction(options.onError) ? options.onError : () => {};

  const parsedDefault = parseResidentConfig(options.residents, {
    allowHostPort: true,
    allowHooks: true,
  });
  let defaultConfig = parsedDefault.ok ? parsedDefault.value : null;
  if (!parsedDefault.ok) {
    configError = parsedDefault.reason;
  }

  let defaultPinnedProtoVersion;
  if (!configError) {
    const pv = resolveProtocolVersionPair(
      options.protocolVersion,
      defaultConfig ? defaultConfig.protocolVersion : undefined
    );
    if (!pv.ok) configError = pv.reason;
    else defaultPinnedProtoVersion = pv.value;
  }

  const defaultProtoCapsInfo = options.protocolCapabilitiesInfo || null;
  const defaultExplicitCaps = options.explicitCapabilities === true;
  const defaultSupported = options.supported;

  if (!configError) {
    const verCheck = extractSupportedVersions(
      defaultSupported,
      defaultProtoCapsInfo?.wireVersion,
      defaultPinnedProtoVersion
    );
    if (!verCheck.ok) configError = verCheck.reason;
  }

  const optionFreezeHook = defaultConfig ? defaultConfig.freezeRequests : null;
  const optionClearHook = defaultConfig ? defaultConfig.clearCache : null;
  const listeners = new Set();

  let disposed = false;
  let role = 'offline';
  let optIn = false;
  let disabled = false;
  let activeHostPort = null;
  let activeHostPortProvider = null;
  let activeConfigVerbs = null;
  let activeProtoCapsInfo = null;
  let activeExplicitCaps = defaultExplicitCaps;
  let hostPortGeneration = 0;
  let negotiationSeq = 0;
  let activeWireVersions = DEFAULT_WIRE_VERSIONS;
  let activeProtocolVersions = DEFAULT_PROTOCOL_VERSIONS;
  let requireProtocolVersion = false;
  let pinnedProtocolVersion;
  let localFeatureIds = EMPTY_FROZEN_FEATURES;
  let currentHostPeerId = null;

  let allFrozen = false;
  let allFrozenReason = null;
  const frozenPeers = new Map();
  const renegotiationRequiredPeers = new Set();
  const agreementCache = new Map();
  const peerRecords = new Map();
  let invalidatingDepth = 0;

  let clientRecord = null;
  let clientRenegotiationRequired = false;
  let clientInvalidationVersion = 0;

  function reportError(reason) {
    try {
      onError(reason);
    } catch {
      // Never throw from internal error reporting.
    }
  }

  function invokeHook(fn, phase, event, errors) {
    if (!isSyncFunction(fn)) return;
    const errReason = phase === 'freeze' ? 'resident_freeze_error' : 'resident_clear_error';
    try {
      const res = fn(event);
      if (isThenable(res)) {
        suppressRejection(res);
        errors.push(Object.freeze({ phase, reason: 'async_hook_unsupported' }));
        reportError('async_hook_unsupported');
      }
    } catch {
      errors.push(Object.freeze({ phase, reason: errReason }));
      reportError(errReason);
    }
  }

  function runTwoPhaseInvalidation({
    scope,
    peerIds,
    reason,
    worldId,
    roomId,
    epoch,
    clearFn,
    hadCachedCount,
  }) {
    if (invalidatingDepth > 0) return EMPTY_FROZEN_ARRAY;
    invalidatingDepth += 1;
    const errors = [];
    const listenerSnapshot = Array.from(listeners);
    const frozenPeerList = Object.freeze(peerIds.slice().sort(compareCodePoint));

    try {
      // Phase 1: internal freeze flags are already set; notify all freeze hooks
      // before clearing any cached agreement or triggering clear hooks.
      const freezeEvent = Object.freeze({
        phase: 'freeze',
        scope,
        peerIds: frozenPeerList,
        worldId: worldId ?? null,
        roomId: roomId ?? null,
        epoch: epoch ?? null,
        reason,
        cachedCount: hadCachedCount,
      });
      invokeHook(optionFreezeHook, 'freeze', freezeEvent, errors);
      for (let i = 0; i < listenerSnapshot.length; i += 1) {
        invokeHook(listenerSnapshot[i].freezeRequests, 'freeze', freezeEvent, errors);
      }

      // Phase 2: clear internal cache strictly after Phase 1 completes, then
      // notify all clear hooks (even if a freeze hook threw).
      const clearedCount = clearFn();
      const clearEvent = Object.freeze({
        phase: 'clear',
        scope,
        peerIds: frozenPeerList,
        worldId: worldId ?? null,
        roomId: roomId ?? null,
        epoch: epoch ?? null,
        reason,
        clearedCount,
        cachedCount: agreementCache.size,
      });
      invokeHook(optionClearHook, 'clear', clearEvent, errors);
      for (let i = 0; i < listenerSnapshot.length; i += 1) {
        invokeHook(listenerSnapshot[i].clearCache, 'clear', clearEvent, errors);
      }
    } finally {
      invalidatingDepth -= 1;
    }

    return Object.freeze(errors);
  }

  function invalidatePeer(peerId, { reason = 'resident_invalidated', worldId, roomId, epoch, requireRenegotiation = false }) {
    if (!isNonEmptyTrimmed(peerId)) return EMPTY_FROZEN_ARRAY;
    if (requireRenegotiation && peerId !== currentHostPeerId) {
      renegotiationRequiredPeers.add(peerId);
    }
    const alreadyFrozen = allFrozen || frozenPeers.has(peerId);
    const hadCached = agreementCache.has(peerId);
    const rec = peerRecords.get(peerId) || null;
    const hadActive = hadCached || Boolean(rec && rec.hadResidentAgreement);

    if (!hadCached && !hadActive && !requireRenegotiation) {
      return EMPTY_FROZEN_ARRAY;
    }
    if (!frozenPeers.has(peerId) || (invalidatingDepth === 0 && requireRenegotiation)) {
      frozenPeers.set(peerId, reason);
    }
    if (!hadCached && (!hadActive || alreadyFrozen)) {
      return EMPTY_FROZEN_ARRAY;
    }

    return runTwoPhaseInvalidation({
      scope: 'peer',
      peerIds: [peerId],
      reason,
      worldId,
      roomId,
      epoch,
      hadCachedCount: hadCached ? 1 : 0,
      clearFn: () => {
        if (agreementCache.delete(peerId)) return 1;
        return 0;
      },
    });
  }

  function invalidateAll({ reason = 'resident_invalidated', worldId, roomId, epoch, requireRenegotiation = false }) {
    const affectedSet = new Set(agreementCache.keys());
    for (const [pid, rec] of peerRecords.entries()) {
      if (rec.hadResidentAgreement) affectedSet.add(pid);
    }
    if (clientRecord && clientRecord.hadResidentAgreement && clientRecord.peerId) {
      affectedSet.add(clientRecord.peerId);
    }

    if (requireRenegotiation) {
      if (role === 'host') {
        for (const [pid, rec] of peerRecords.entries()) {
          if (pid !== currentHostPeerId && rec.hadResidentAgreement) {
            renegotiationRequiredPeers.add(pid);
          }
        }
        for (const pid of agreementCache.keys()) {
          if (pid !== currentHostPeerId) renegotiationRequiredPeers.add(pid);
        }
      } else if (role === 'client') {
        clientRenegotiationRequired = true;
      }
    }

    clientInvalidationVersion += 1;
    const alreadyAllFrozen = allFrozen;
    const hadCachedCount = agreementCache.size;
    const peerIds = Array.from(affectedSet);
    const hasUnfrozenAffected = peerIds.some((pid) => !frozenPeers.has(pid));

    allFrozen = true;
    allFrozenReason = reason;
    for (let i = 0; i < peerIds.length; i += 1) {
      frozenPeers.set(peerIds[i], reason);
    }

    if (hadCachedCount === 0 && (peerIds.length === 0 || (alreadyAllFrozen && !hasUnfrozenAffected))) {
      return EMPTY_FROZEN_ARRAY;
    }

    return runTwoPhaseInvalidation({
      scope: 'room',
      peerIds,
      reason,
      worldId,
      roomId,
      epoch,
      hadCachedCount,
      clearFn: () => {
        const count = agreementCache.size;
        agreementCache.clear();
        return count;
      },
    });
  }

  function deletePeer(peerId) {
    frozenPeers.delete(peerId);
    renegotiationRequiredPeers.delete(peerId);
    agreementCache.delete(peerId);
    peerRecords.delete(peerId);
  }

  function reset() {
    role = 'offline';
    optIn = false;
    disabled = false;
    activeHostPort = null;
    activeHostPortProvider = null;
    activeConfigVerbs = null;
    activeProtoCapsInfo = null;
    activeExplicitCaps = defaultExplicitCaps;
    hostPortGeneration = 0;
    activeWireVersions = DEFAULT_WIRE_VERSIONS;
    activeProtocolVersions = DEFAULT_PROTOCOL_VERSIONS;
    requireProtocolVersion = false;
    pinnedProtocolVersion = undefined;
    localFeatureIds = EMPTY_FROZEN_FEATURES;
    currentHostPeerId = null;
    allFrozen = false;
    allFrozenReason = null;
    frozenPeers.clear();
    renegotiationRequiredPeers.clear();
    agreementCache.clear();
    peerRecords.clear();
    clientRecord = null;
    clientRenegotiationRequired = false;
    clientInvalidationVersion += 1;
  }

  function dispose() {
    if (disposed) return;
    reset();
    listeners.clear();
    disposed = true;
  }

  function resolveOpenConfig({ rawResidents, rawProtocolVersion, protoCapsInfo, explicitCaps, supported, allowHostPort }) {
    const parsed = parseResidentConfig(rawResidents, { allowHostPort, allowHooks: false });
    if (!parsed.ok) return parsed;
    const baseCfg = defaultConfig || {
      specified: false,
      optIn: false,
      disabled: false,
      port: null,
      getPort: null,
      verbs: null,
      protocolVersion: undefined,
    };
    const mergedCfg = parsed.value.specified
      ? {
          specified: true,
          optIn: parsed.value.optIn,
          disabled: parsed.value.disabled,
          port: allowHostPort
            ? parsed.value.portSpecified
              ? parsed.value.port
              : parsed.value.disabled
                ? null
                : baseCfg.port
            : null,
          getPort: allowHostPort
            ? parsed.value.portSpecified
              ? parsed.value.getPort
              : parsed.value.disabled
                ? null
                : baseCfg.getPort
            : null,
          verbs: parsed.value.verbs !== null ? parsed.value.verbs : baseCfg.verbs,
          protocolVersion:
            parsed.value.protocolVersion !== undefined
              ? parsed.value.protocolVersion
              : baseCfg.protocolVersion,
        }
      : {
          ...baseCfg,
          port: allowHostPort ? baseCfg.port : null,
          getPort: allowHostPort ? baseCfg.getPort : null,
        };

    const pvRes = resolveProtocolVersionPair(
      rawProtocolVersion,
      parsed.value.protocolVersion !== undefined
        ? parsed.value.protocolVersion
        : defaultPinnedProtoVersion
    );
    if (!pvRes.ok) return pvRes;

    const effectiveProtoInfo = protoCapsInfo && protoCapsInfo.present ? protoCapsInfo : defaultProtoCapsInfo;
    const verRes = extractSupportedVersions(
      supported !== undefined ? supported : defaultSupported,
      effectiveProtoInfo?.wireVersion,
      pvRes.value
    );
    if (!verRes.ok) return verRes;

    const eff = resolveEffectiveOptIn(mergedCfg, effectiveProtoInfo, explicitCaps);
    return {
      ok: true,
      plan: {
        cfg: mergedCfg,
        optIn: eff.optIn,
        disabled: eff.disabled,
        protoCapsInfo: effectiveProtoInfo,
        explicitCaps,
        wireVersions: verRes.wireVersions,
        protocolVersions: verRes.protocolVersions,
        requireProtocolVersion: verRes.requireProtocolVersion,
        pinnedProtocolVersion: pvRes.value,
      },
    };
  }

  function buildHostAgreement({
    worldId,
    roomId,
    epoch,
    peerId,
    actorId,
    passportId,
    isHostPeer,
    protocolVersion,
    wireVersion,
    seq,
    supportedFeatureIds,
    verbs,
    portGen,
  }) {
    return Object.freeze({
      ok: true,
      enabled: true,
      feature: RESIDENT_FEATURE,
      version: RESIDENT_PROTOCOL_VERSION,
      worldId,
      roomId,
      epoch,
      peerId,
      actorId,
      passportId: passportId ?? null,
      role: 'host',
      isHostPeer,
      protocolVersion,
      wireVersion,
      negotiationSeq: seq,
      supportedFeatureIds,
      verbs,
      hostPortGeneration: portGen,
    });
  }

  function buildClientAgreement({
    worldId,
    roomId,
    epoch,
    peerId,
    actorId,
    passportId,
    protocolVersion,
    wireVersion,
    seq,
    supportedFeatureIds,
  }) {
    return Object.freeze({
      ok: true,
      enabled: true,
      feature: RESIDENT_FEATURE,
      version: RESIDENT_PROTOCOL_VERSION,
      worldId,
      roomId,
      epoch,
      peerId,
      actorId,
      passportId: passportId ?? null,
      role: 'client',
      isHostPeer: false,
      protocolVersion,
      wireVersion,
      negotiationSeq: seq,
      supportedFeatureIds,
      verbs: null,
      hostPortGeneration: null,
    });
  }

  function canAdvertiseHost() {
    if (disposed || configError || role !== 'host' || disabled || !optIn) return false;
    if (allFrozen && frozenPeers.has(currentHostPeerId)) return false;
    const live = inspectLiveHostPort(activeHostPort, activeHostPortProvider, activeConfigVerbs);
    return live.ok === true;
  }

  function refreshHostLocalAgreement({ worldId, roomId, epoch, hostPeerId, hostActorId, hostPassportId }) {
    agreementCache.delete(hostPeerId);
    peerRecords.delete(hostPeerId);
    if (disabled || !optIn) return { ok: false, reason: 'resident_disabled' };
    const live = inspectLiveHostPort(activeHostPort, activeHostPortProvider, activeConfigVerbs);
    if (!live.ok) return live;
    negotiationSeq += 1;
    const wireVersion = activeWireVersions[0];
    const protocolVersion =
      pinnedProtocolVersion !== undefined ? pinnedProtocolVersion : activeProtocolVersions[0];
    const hostFeatures = resolveLocalFeatureList(activeProtoCapsInfo, true);
    localFeatureIds = hostFeatures;
    const agr = buildHostAgreement({
      worldId,
      roomId,
      epoch,
      peerId: hostPeerId,
      actorId: hostActorId,
      passportId: hostPassportId,
      isHostPeer: true,
      protocolVersion,
      wireVersion,
      seq: negotiationSeq,
      supportedFeatureIds: hostFeatures,
      verbs: live.verbs,
      portGen: hostPortGeneration,
    });
    peerRecords.set(hostPeerId, {
      peerId: hostPeerId,
      actorId: hostActorId,
      passportId: hostPassportId ?? null,
      worldId,
      roomId,
      epoch,
      clientHadResidentFeature: true,
      hadResidentAgreement: true,
      denyReason: null,
      wireVersion,
      protocolVersion,
      hostPortGeneration,
      portRef: live.portRef,
      verbs: live.verbs,
      negotiationSeq,
      supportedFeatureIds: hostFeatures,
    });
    agreementCache.set(hostPeerId, agr);
    return { ok: true, agreement: agr, verbs: live.verbs };
  }

  function prepareHostOpen(args) {
    return resolveOpenConfig({ ...args, allowHostPort: true });
  }

  function commitHostOpen(plan, ctx) {
    role = 'host';
    optIn = plan.optIn;
    disabled = plan.disabled;
    activeHostPort = plan.cfg.port;
    activeHostPortProvider = plan.cfg.getPort;
    activeConfigVerbs = plan.cfg.verbs;
    activeProtoCapsInfo = plan.protoCapsInfo;
    activeExplicitCaps = plan.explicitCaps;
    activeWireVersions = plan.wireVersions;
    activeProtocolVersions = plan.protocolVersions;
    requireProtocolVersion = plan.requireProtocolVersion;
    pinnedProtocolVersion = plan.pinnedProtocolVersion;
    currentHostPeerId = ctx.hostPeerId;
    hostPortGeneration = activeHostPort !== null || activeHostPortProvider !== null ? 1 : 0;
    allFrozen = false;
    allFrozenReason = null;
    frozenPeers.clear();
    renegotiationRequiredPeers.clear();
    agreementCache.clear();
    peerRecords.clear();
    localFeatureIds = resolveLocalFeatureList(
      activeProtoCapsInfo,
      !disabled && optIn && (activeHostPort !== null || activeHostPortProvider !== null)
    );
    refreshHostLocalAgreement(ctx);
  }

  function prepareClientOpen(args) {
    return resolveOpenConfig({ ...args, allowHostPort: false });
  }

  function commitClientOpen(plan) {
    role = 'client';
    optIn = plan.optIn;
    disabled = plan.disabled;
    activeHostPort = null;
    activeHostPortProvider = null;
    activeConfigVerbs = null;
    activeProtoCapsInfo = plan.protoCapsInfo;
    activeExplicitCaps = plan.explicitCaps;
    activeWireVersions = plan.wireVersions;
    activeProtocolVersions = plan.protocolVersions;
    requireProtocolVersion = plan.requireProtocolVersion;
    pinnedProtocolVersion = plan.pinnedProtocolVersion;
    currentHostPeerId = null;
    hostPortGeneration = 0;
    allFrozen = false;
    allFrozenReason = null;
    frozenPeers.clear();
    renegotiationRequiredPeers.clear();
    agreementCache.clear();
    peerRecords.clear();
    clientRecord = null;
    clientRenegotiationRequired = false;
    localFeatureIds = resolveLocalFeatureList(activeProtoCapsInfo, !disabled && optIn);
  }

  function setHostPort(portOrNull, ctx) {
    if (disposed) return fail('disposed');
    if (configError) return fail(configError);
    if (role !== 'host' || !ctx.worldId || !ctx.roomId || !ctx.epoch || !ctx.hostPeerId) {
      return fail('not_host_room');
    }

    if (portOrNull === null || portOrNull === undefined) {
      const hadPort = activeHostPort !== null || activeHostPortProvider !== null;
      const errors = invalidateAll({
        reason: 'host_resident_port_unavailable',
        worldId: ctx.worldId,
        roomId: ctx.roomId,
        epoch: ctx.epoch,
        requireRenegotiation: true,
      });
      activeHostPort = null;
      activeHostPortProvider = null;
      if (hadPort) hostPortGeneration += 1;
      localFeatureIds = resolveLocalFeatureList(activeProtoCapsInfo, false);
      return Object.freeze({
        ok: true,
        enabled: false,
        reason: 'host_resident_port_unavailable',
        verbs: EMPTY_FROZEN_ARRAY,
        hostPortGeneration,
        ...(errors.length > 0 ? { errors } : {}),
      });
    }

    let nextPort = null;
    let nextProvider = null;
    if (typeof portOrNull === 'function') {
      if (!isSyncFunction(portOrNull)) return fail('async_hook_unsupported');
      nextProvider = portOrNull;
    } else {
      const struct = validatePortObjectStructure(portOrNull);
      if (!struct.ok) return struct;
      nextPort = portOrNull;
    }

    const nextLive = inspectLiveHostPort(nextPort, nextProvider, activeConfigVerbs);
    const sameRef =
      nextPort !== null &&
      nextPort === activeHostPort &&
      activeHostPortProvider === null;
    if (sameRef && nextLive.ok && !disabled && optIn && !allFrozen) {
      const hostRec = peerRecords.get(ctx.hostPeerId);
      if (
        hostRec &&
        hostRec.hadResidentAgreement &&
        !frozenPeers.has(ctx.hostPeerId) &&
        sameStringArray(hostRec.verbs, nextLive.verbs)
      ) {
        return Object.freeze({
          ok: true,
          enabled: true,
          verbs: hostRec.verbs,
          hostPortGeneration,
        });
      }
    }

    const hadPriorState =
      activeHostPort !== null ||
      activeHostPortProvider !== null ||
      agreementCache.size > 0 ||
      peerRecords.size > 0;
    const errors = hadPriorState
      ? invalidateAll({
          reason: nextLive.ok ? 'host_resident_port_changed' : nextLive.reason,
          worldId: ctx.worldId,
          roomId: ctx.roomId,
          epoch: ctx.epoch,
          requireRenegotiation: true,
        })
      : EMPTY_FROZEN_ARRAY;

    activeHostPort = nextPort;
    activeHostPortProvider = nextProvider;
    hostPortGeneration += 1;
    if (!disabled) {
      optIn = true;
    }

    if (disabled) {
      localFeatureIds = resolveLocalFeatureList(activeProtoCapsInfo, false);
      return Object.freeze({
        ok: true,
        enabled: false,
        reason: 'resident_disabled',
        verbs: EMPTY_FROZEN_ARRAY,
        hostPortGeneration,
        ...(errors.length > 0 ? { errors } : {}),
      });
    }

    if (!nextLive.ok) {
      localFeatureIds = resolveLocalFeatureList(activeProtoCapsInfo, false);
      return Object.freeze({
        ok: true,
        enabled: false,
        reason: nextLive.reason,
        verbs: EMPTY_FROZEN_ARRAY,
        hostPortGeneration,
        ...(errors.length > 0 ? { errors } : {}),
      });
    }

    // Unfreeze host peer only; remote guests that previously held an agreement
    // keep their renegotiationRequired markers until a fresh join handshake.
    allFrozen = false;
    allFrozenReason = null;
    frozenPeers.delete(ctx.hostPeerId);
    renegotiationRequiredPeers.delete(ctx.hostPeerId);
    for (const [pid, rec] of peerRecords.entries()) {
      if (pid !== ctx.hostPeerId && (rec.hadResidentAgreement || renegotiationRequiredPeers.has(pid))) {
        renegotiationRequiredPeers.add(pid);
        frozenPeers.set(pid, 'resident_renegotiation_required');
      } else if (pid !== ctx.hostPeerId) {
        frozenPeers.delete(pid);
      }
    }

    localFeatureIds = resolveLocalFeatureList(activeProtoCapsInfo, true);
    const refreshed = refreshHostLocalAgreement(ctx);
    return Object.freeze({
      ok: true,
      enabled: refreshed.ok === true,
      verbs: refreshed.ok ? refreshed.verbs : EMPTY_FROZEN_ARRAY,
      hostPortGeneration,
      ...(refreshed.ok ? {} : { reason: refreshed.reason }),
      ...(errors.length > 0 ? { errors } : {}),
    });
  }

  function evaluateHostJoin({
    protoCapsInfo,
    primaryProtocolVersion,
    secondaryProtocolVersion,
    hasHandshakeEnvelope,
    supportedOverride,
  }) {
    const pvRes = resolveProtocolVersionPair(primaryProtocolVersion, secondaryProtocolVersion);
    if (!pvRes.ok) return pvRes;

    let wireVersions = activeWireVersions;
    let protocolVersions = activeProtocolVersions;
    let reqProto = requireProtocolVersion;
    if (supportedOverride !== undefined) {
      const verRes = extractSupportedVersions(
        supportedOverride,
        activeProtoCapsInfo?.wireVersion,
        pinnedProtocolVersion
      );
      if (!verRes.ok) return verRes;
      wireVersions = verRes.wireVersions;
      protocolVersions = verRes.protocolVersions;
      reqProto = reqProto || verRes.requireProtocolVersion;
    }

    const incoming = buildIncomingView(protoCapsInfo, pvRes.value, hasHandshakeEnvelope);
    return {
      ok: true,
      plan: {
        incoming,
        wireVersions,
        protocolVersions,
        requireProtocolVersion: reqProto,
        capturedHostPortGen: hostPortGeneration,
      },
    };
  }

  function commitHostJoin(plan, { peerId, actorId, passportId, worldId, roomId, epoch }) {
    const { incoming, wireVersions, protocolVersions, requireProtocolVersion: reqProto } = plan;
    frozenPeers.delete(peerId);
    renegotiationRequiredPeers.delete(peerId);
    agreementCache.delete(peerId);

    const recordBase = {
      peerId,
      actorId,
      passportId: passportId ?? null,
      worldId,
      roomId,
      epoch,
      clientHadResidentFeature: incoming.hasResidentFeature,
      hadResidentAgreement: false,
      denyReason: 'resident_feature_unsupported',
      wireVersion: incoming.wireVersion ?? null,
      protocolVersion: incoming.protocolVersion,
      hostPortGeneration,
      portRef: null,
      verbs: EMPTY_FROZEN_ARRAY,
      negotiationSeq: 0,
      supportedFeatureIds: EMPTY_FROZEN_FEATURES,
    };

    if (allFrozen) {
      recordBase.denyReason = allFrozenReason || 'requests_frozen';
      peerRecords.set(peerId, recordBase);
      return;
    }

    if (disabled || !optIn) {
      recordBase.denyReason = 'resident_disabled';
      peerRecords.set(peerId, recordBase);
      return;
    }

    const livePort = inspectLiveHostPort(activeHostPort, activeHostPortProvider, activeConfigVerbs);
    if (!livePort.ok) {
      recordBase.denyReason = livePort.reason;
      peerRecords.set(peerId, recordBase);
      return;
    }

    if (hostPortGeneration !== plan.capturedHostPortGen) {
      recordBase.denyReason = 'resident_renegotiation_required';
      renegotiationRequiredPeers.add(peerId);
      peerRecords.set(peerId, recordBase);
      return;
    }

    if (!incoming.hasResidentFeature) {
      recordBase.denyReason =
        incoming.otherVersions.length > 0
          ? 'resident_version_mismatch'
          : 'resident_feature_unsupported';
      peerRecords.set(peerId, recordBase);
      return;
    }

    if (incoming.hasInvalidWireVersion) {
      recordBase.denyReason = 'unsupported_version';
      peerRecords.set(peerId, recordBase);
      return;
    }
    if (incoming.wireVersion === undefined) {
      recordBase.denyReason = 'missing_wire_version';
      peerRecords.set(peerId, recordBase);
      return;
    }
    if (!wireVersions.includes(incoming.wireVersion)) {
      recordBase.denyReason = 'wire_version_mismatch';
      peerRecords.set(peerId, recordBase);
      return;
    }

    const mustHaveProto = reqProto || incoming.hasHandshakeEnvelope;
    if (!incoming.hasExplicitProtocolVersion && mustHaveProto) {
      recordBase.denyReason = 'missing_protocol_version';
      peerRecords.set(peerId, recordBase);
      return;
    }
    if (incoming.hasExplicitProtocolVersion && !protocolVersions.includes(incoming.protocolVersion)) {
      recordBase.denyReason = 'protocol_version_mismatch';
      peerRecords.set(peerId, recordBase);
      return;
    }

    const hostFeatures = resolveLocalFeatureList(activeProtoCapsInfo, true);
    const sharedFeatures = intersectFeatures(hostFeatures, incoming.featureIds);
    if (!sharedFeatures.includes(RESIDENT_FEATURE)) {
      recordBase.denyReason = 'resident_feature_unsupported';
      peerRecords.set(peerId, recordBase);
      return;
    }

    negotiationSeq += 1;
    recordBase.hadResidentAgreement = true;
    recordBase.denyReason = null;
    recordBase.portRef = livePort.portRef;
    recordBase.verbs = livePort.verbs;
    recordBase.negotiationSeq = negotiationSeq;
    recordBase.supportedFeatureIds = sharedFeatures;
    peerRecords.set(peerId, recordBase);

    agreementCache.set(
      peerId,
      buildHostAgreement({
        worldId,
        roomId,
        epoch,
        peerId,
        actorId,
        passportId,
        isHostPeer: false,
        protocolVersion: incoming.protocolVersion,
        wireVersion: incoming.wireVersion,
        seq: negotiationSeq,
        supportedFeatureIds: sharedFeatures,
        verbs: livePort.verbs,
        portGen: hostPortGeneration,
      })
    );
  }

  function evaluateHostReconnect({
    peerId,
    kind,
    protoCapsInfo,
    protocolVersion,
    worldId,
    roomId,
    epoch,
    supportedOverride,
  }) {
    let wireVersions = activeWireVersions;
    let protocolVersions = activeProtocolVersions;
    if (supportedOverride !== undefined) {
      const verRes = extractSupportedVersions(
        supportedOverride,
        activeProtoCapsInfo?.wireVersion,
        pinnedProtocolVersion
      );
      if (!verRes.ok) return verRes;
      wireVersions = verRes.wireVersions;
      protocolVersions = verRes.protocolVersions;
    }

    const incoming = buildIncomingView(protoCapsInfo, protocolVersion, false);
    const prior = peerRecords.get(peerId) || null;
    const hadAgreed = Boolean(prior && prior.hadResidentAgreement);
    const priorClientHad = Boolean(prior && prior.clientHadResidentFeature);
    const hostSupportsResidents =
      !disabled &&
      optIn &&
      inspectLiveHostPort(activeHostPort, activeHostPortProvider, activeConfigVerbs).ok;

    const rejectAndInvalidate = (reason) => {
      invalidatePeer(peerId, {
        reason,
        worldId,
        roomId,
        epoch,
        requireRenegotiation: true,
      });
      return fail(reason);
    };

    if (hadAgreed) {
      if (allFrozen || renegotiationRequiredPeers.has(peerId)) {
        return rejectAndInvalidate('resident_renegotiation_required');
      }
      if (!hostSupportsResidents || hostPortGeneration !== prior.hostPortGeneration) {
        return rejectAndInvalidate('resident_renegotiation_required');
      }
      if (!incoming.hasResidentFeature) {
        return rejectAndInvalidate(
          incoming.otherVersions.length > 0
            ? 'resident_version_changed'
            : 'resident_renegotiation_required'
        );
      }
      if (incoming.hasInvalidWireVersion) {
        return rejectAndInvalidate('unsupported_version');
      }
      if (incoming.wireVersion === undefined) {
        return rejectAndInvalidate('missing_wire_version');
      }
      if (incoming.wireVersion !== prior.wireVersion || !wireVersions.includes(incoming.wireVersion)) {
        return rejectAndInvalidate('resident_version_changed');
      }
      if (prior.protocolVersion !== null) {
        if (!incoming.hasExplicitProtocolVersion) {
          return rejectAndInvalidate('missing_protocol_version');
        }
        if (
          incoming.protocolVersion !== prior.protocolVersion ||
          !protocolVersions.includes(incoming.protocolVersion)
        ) {
          return rejectAndInvalidate('resident_version_changed');
        }
      } else if (incoming.hasExplicitProtocolVersion) {
        return rejectAndInvalidate('resident_version_changed');
      }
      return {
        ok: true,
        plan: {
          willAgree: true,
          kind,
          incoming,
          priorSeq: prior.negotiationSeq,
          capturedHostPortGen: hostPortGeneration,
          wireVersions,
          protocolVersions,
        },
      };
    }

    // Peer did not previously have an agreed resident capability.
    if (!priorClientHad && incoming.hasResidentFeature) {
      if (kind === 'catchup') {
        return fail('self_promotion_forbidden');
      }
      if (hostSupportsResidents || optIn) {
        return fail('resident_renegotiation_required');
      }
    }
    if (priorClientHad && incoming.hasResidentFeature && hostSupportsResidents) {
      return fail(kind === 'catchup' ? 'self_promotion_forbidden' : 'resident_renegotiation_required');
    }

    return {
      ok: true,
      plan: {
        willAgree: false,
        kind,
        incoming,
        priorSeq: 0,
        capturedHostPortGen: hostPortGeneration,
        wireVersions,
        protocolVersions,
      },
    };
  }

  function commitHostReconnect(plan, { peerId, actorId, passportId, worldId, roomId, epoch }) {
    if (!plan.willAgree) {
      if (!renegotiationRequiredPeers.has(peerId)) {
        frozenPeers.delete(peerId);
      }
      const prior = peerRecords.get(peerId);
      if (prior) {
        prior.clientHadResidentFeature = plan.incoming.hasResidentFeature;
        prior.wireVersion = plan.incoming.wireVersion ?? null;
        prior.protocolVersion = plan.incoming.protocolVersion;
        prior.denyReason =
          disabled || !optIn
            ? 'resident_disabled'
            : !inspectLiveHostPort(activeHostPort, activeHostPortProvider, activeConfigVerbs).ok
              ? 'host_resident_port_unavailable'
              : plan.incoming.otherVersions.length > 0
                ? 'resident_version_mismatch'
                : 'resident_feature_unsupported';
      }
      return { ok: true };
    }

    if (allFrozen || renegotiationRequiredPeers.has(peerId)) {
      return fail('resident_renegotiation_required');
    }
    if (disabled || !optIn || hostPortGeneration !== plan.capturedHostPortGen) {
      invalidatePeer(peerId, {
        reason: 'resident_renegotiation_required',
        worldId,
        roomId,
        epoch,
        requireRenegotiation: true,
      });
      return fail('resident_renegotiation_required');
    }

    const livePort = inspectLiveHostPort(activeHostPort, activeHostPortProvider, activeConfigVerbs);
    if (!livePort.ok) {
      invalidatePeer(peerId, {
        reason: 'resident_renegotiation_required',
        worldId,
        roomId,
        epoch,
        requireRenegotiation: true,
      });
      return fail('resident_renegotiation_required');
    }

    const hostFeatures = resolveLocalFeatureList(activeProtoCapsInfo, true);
    const sharedFeatures = intersectFeatures(hostFeatures, plan.incoming.featureIds);
    if (!sharedFeatures.includes(RESIDENT_FEATURE)) {
      return fail('resident_renegotiation_required');
    }

    frozenPeers.delete(peerId);
    const nextSeq = plan.kind === 'catchup' ? plan.priorSeq : (negotiationSeq += 1);
    const record = {
      peerId,
      actorId,
      passportId: passportId ?? null,
      worldId,
      roomId,
      epoch,
      clientHadResidentFeature: true,
      hadResidentAgreement: true,
      denyReason: null,
      wireVersion: plan.incoming.wireVersion,
      protocolVersion: plan.incoming.protocolVersion,
      hostPortGeneration,
      portRef: livePort.portRef,
      verbs: livePort.verbs,
      negotiationSeq: nextSeq,
      supportedFeatureIds: sharedFeatures,
    };
    peerRecords.set(peerId, record);
    agreementCache.set(
      peerId,
      buildHostAgreement({
        worldId,
        roomId,
        epoch,
        peerId,
        actorId,
        passportId,
        isHostPeer: false,
        protocolVersion: plan.incoming.protocolVersion,
        wireVersion: plan.incoming.wireVersion,
        seq: nextSeq,
        supportedFeatureIds: sharedFeatures,
        verbs: livePort.verbs,
        portGen: hostPortGeneration,
      })
    );
    return { ok: true };
  }

  function evaluateClientBundle({ mode, hostProto, protocolVersion, worldId, roomId, epoch }) {
    const incoming = buildIncomingView(hostProto, protocolVersion, false);
    const localWants = !disabled && optIn;
    const prior = clientRecord;
    const hadAgreed = Boolean(prior && prior.hadResidentAgreement);
    const capturedInvalidationVersion = clientInvalidationVersion;

    const rejectAndInvalidate = (reason) => {
      invalidateAll({
        reason,
        worldId,
        roomId,
        epoch,
        requireRenegotiation: true,
      });
      return fail(reason);
    };

    if (mode === 'join') {
      if (localWants && incoming.hasResidentFeature) {
        if (incoming.hasInvalidWireVersion) return fail('unsupported_version');
        if (incoming.wireVersion !== undefined && !activeWireVersions.includes(incoming.wireVersion)) {
          return fail('unsupported_version');
        }
        if (
          incoming.hasExplicitProtocolVersion &&
          !activeProtocolVersions.includes(incoming.protocolVersion)
        ) {
          return fail('unsupported_version');
        }
      }
      return {
        ok: true,
        plan: {
          mode,
          incoming,
          capturedInvalidationVersion,
        },
      };
    }

    // Reconnect bundle validation.
    if (hadAgreed) {
      if (clientRenegotiationRequired) {
        return rejectAndInvalidate('resident_renegotiation_required');
      }
      if (!incoming.hasResidentFeature) {
        return rejectAndInvalidate(
          incoming.otherVersions.length > 0
            ? 'resident_version_changed'
            : 'resident_renegotiation_required'
        );
      }
      if (incoming.hasInvalidWireVersion) {
        return rejectAndInvalidate('unsupported_version');
      }
      if (incoming.wireVersion === undefined) {
        return rejectAndInvalidate('missing_wire_version');
      }
      if (incoming.wireVersion !== prior.wireVersion || !activeWireVersions.includes(incoming.wireVersion)) {
        return rejectAndInvalidate('resident_version_changed');
      }
      if (prior.protocolVersion !== null) {
        if (!incoming.hasExplicitProtocolVersion) {
          return rejectAndInvalidate('missing_protocol_version');
        }
        if (
          incoming.protocolVersion !== prior.protocolVersion ||
          !activeProtocolVersions.includes(incoming.protocolVersion)
        ) {
          return rejectAndInvalidate('resident_version_changed');
        }
      } else if (incoming.hasExplicitProtocolVersion) {
        return rejectAndInvalidate('resident_version_changed');
      }
      return {
        ok: true,
        plan: {
          mode,
          incoming,
          capturedInvalidationVersion,
        },
      };
    }

    if (localWants && incoming.hasResidentFeature) {
      return fail('resident_renegotiation_required');
    }

    return {
      ok: true,
      plan: {
        mode,
        incoming,
        capturedInvalidationVersion,
      },
    };
  }

  function commitClientBundle(plan, { worldId, roomId, epoch, hostPeerId, localPeerId, localActorId, localPassportId }) {
    if (plan.mode === 'reconnect' && clientRenegotiationRequired) {
      return fail('resident_renegotiation_required');
    }
    if (clientInvalidationVersion !== plan.capturedInvalidationVersion) {
      return fail('resident_renegotiation_required');
    }
    const { incoming } = plan;
    const localWants = !disabled && optIn;

    allFrozen = false;
    allFrozenReason = null;
    frozenPeers.clear();
    agreementCache.clear();

    let agreed = false;
    let denyReason = 'resident_feature_unsupported';
    let sharedFeatures = EMPTY_FROZEN_FEATURES;
    if (disabled) {
      denyReason = 'resident_disabled';
    } else if (!localWants) {
      denyReason = 'resident_feature_unsupported';
    } else if (!incoming.hasResidentFeature) {
      denyReason =
        incoming.otherVersions.length > 0
          ? 'resident_version_mismatch'
          : 'resident_feature_unsupported';
    } else if (incoming.wireVersion === undefined) {
      denyReason = 'missing_wire_version';
    } else if (!activeWireVersions.includes(incoming.wireVersion)) {
      denyReason = 'wire_version_mismatch';
    } else if (!incoming.hasExplicitProtocolVersion && requireProtocolVersion) {
      denyReason = 'missing_protocol_version';
    } else if (
      incoming.hasExplicitProtocolVersion &&
      !activeProtocolVersions.includes(incoming.protocolVersion)
    ) {
      denyReason = 'protocol_version_mismatch';
    } else {
      sharedFeatures = intersectFeatures(localFeatureIds, incoming.featureIds);
      if (sharedFeatures.includes(RESIDENT_FEATURE)) {
        agreed = true;
        denyReason = null;
      }
    }

    if (agreed) {
      negotiationSeq += 1;
      clientRecord = {
        peerId: localPeerId,
        actorId: localActorId,
        passportId: localPassportId ?? null,
        hostPeerId: hostPeerId ?? null,
        worldId,
        roomId,
        epoch,
        hadResidentAgreement: true,
        denyReason: null,
        wireVersion: incoming.wireVersion,
        protocolVersion: incoming.protocolVersion,
        negotiationSeq,
        supportedFeatureIds: sharedFeatures,
      };
      agreementCache.set(
        localPeerId,
        buildClientAgreement({
          worldId,
          roomId,
          epoch,
          peerId: localPeerId,
          actorId: localActorId,
          passportId: localPassportId,
          protocolVersion: incoming.protocolVersion,
          wireVersion: incoming.wireVersion,
          seq: negotiationSeq,
          supportedFeatureIds: sharedFeatures,
        })
      );
    } else {
      clientRecord = {
        peerId: localPeerId,
        actorId: localActorId,
        passportId: localPassportId ?? null,
        hostPeerId: hostPeerId ?? null,
        worldId,
        roomId,
        epoch,
        hadResidentAgreement: false,
        denyReason,
        wireVersion: incoming.wireVersion ?? null,
        protocolVersion: incoming.protocolVersion,
        negotiationSeq: 0,
        supportedFeatureIds: EMPTY_FROZEN_FEATURES,
      };
    }

    return { ok: true };
  }

  function observeHostCapabilities({ hostProto, protocolVersion, worldId, roomId, epoch }) {
    if (protocolVersion !== undefined && !isValidProtocolVersion(protocolVersion)) {
      if (clientRecord && clientRecord.hadResidentAgreement) {
        invalidateAll({ reason: 'unsupported_version', worldId, roomId, epoch, requireRenegotiation: true });
      }
      return fail('unsupported_version');
    }
    const incoming = buildIncomingView(hostProto, protocolVersion, false);
    const prior = clientRecord;
    const hadAgreed = Boolean(prior && prior.hadResidentAgreement);

    if (hadAgreed) {
      const rejectAndInvalidate = (reason) => {
        invalidateAll({ reason, worldId, roomId, epoch, requireRenegotiation: true });
        return fail(reason);
      };
      if (!incoming.hasResidentFeature) {
        return rejectAndInvalidate(
          incoming.otherVersions.length > 0
            ? 'resident_version_changed'
            : 'resident_renegotiation_required'
        );
      }
      if (incoming.hasInvalidWireVersion) {
        return rejectAndInvalidate('unsupported_version');
      }
      if (incoming.wireVersion === undefined) {
        return rejectAndInvalidate('missing_wire_version');
      }
      if (incoming.wireVersion !== prior.wireVersion) {
        return rejectAndInvalidate('resident_version_changed');
      }
      if (
        incoming.hasExplicitProtocolVersion &&
        prior.protocolVersion !== null &&
        incoming.protocolVersion !== prior.protocolVersion
      ) {
        return rejectAndInvalidate('resident_version_changed');
      }
      if (incoming.hasExplicitProtocolVersion && prior.protocolVersion === null) {
        return rejectAndInvalidate('resident_version_changed');
      }
      return { ok: true };
    }

    // Never silently promote mid-epoch when host later advertises RESIDENT_FEATURE.
    // Legacy clients (not opted in) stay completely unaffected on base frames.
    if (!disabled && optIn && incoming.hasResidentFeature) {
      clientRenegotiationRequired = true;
    }
    return { ok: true };
  }

  function applyQueryScope(base, scope, ctx, checkRegion) {
    if (scope === null) return base;
    if (hasOwn(scope, 'worldId') && scope.worldId !== undefined) {
      if (!isNonEmptyTrimmed(scope.worldId)) return failAgreement('invalid_world_id');
      if (scope.worldId !== base.worldId) return failAgreement('cross_world_identity');
    }
    if (hasOwn(scope, 'roomId') && scope.roomId !== undefined) {
      if (!isNonEmptyTrimmed(scope.roomId)) return failAgreement('invalid_room_id');
      if (scope.roomId !== base.roomId) return failAgreement('room_mismatch');
    }
    if (hasOwn(scope, 'epoch') && scope.epoch !== undefined) {
      if (!isNonEmptyTrimmed(scope.epoch)) return failAgreement('invalid_epoch');
      if (scope.epoch !== base.epoch) return failAgreement('stale_epoch');
    }
    if (hasOwn(scope, 'actorId') && scope.actorId !== undefined) {
      if (scope.actorId !== base.actorId) return failAgreement('actor_mismatch');
    }
    if (hasOwn(scope, 'passportId') && scope.passportId !== undefined) {
      if (scope.passportId !== base.passportId) return failAgreement('passport_mismatch');
    }
    if (hasOwn(scope, 'protocolVersion') && scope.protocolVersion !== undefined) {
      if (scope.protocolVersion !== base.protocolVersion) return failAgreement('protocol_version_mismatch');
    }
    if (hasOwn(scope, 'wireVersion') && scope.wireVersion !== undefined) {
      if (scope.wireVersion !== base.wireVersion) return failAgreement('wire_version_mismatch');
    }
    if (hasOwn(scope, 'negotiationSeq') && scope.negotiationSeq !== undefined) {
      if (scope.negotiationSeq !== base.negotiationSeq) return failAgreement('stale_negotiation');
    }
    if (hasOwn(scope, 'verb') && scope.verb !== undefined) {
      if (typeof scope.verb !== 'string' || !VALID_RESIDENT_VERB_SET.has(scope.verb)) {
        return failAgreement('invalid_verb');
      }
      if (base.verbs !== null && !base.verbs.includes(scope.verb)) {
        return failAgreement('resident_verb_unsupported');
      }
    }
    if (hasOwn(scope, 'regionKey') && scope.regionKey !== undefined && checkRegion) {
      const regRes = checkRegion(base.peerId, scope.regionKey, ctx);
      if (!regRes.ok) return failAgreement(regRes.reason);
    }
    return base;
  }

  function queryAgreement(peerId, rawScope, ctx, checkPeerDelivery, checkClientRegion) {
    if (disposed) return failAgreement('disposed');
    if (configError) return failAgreement(configError);
    if (!isNonEmptyTrimmed(peerId) || DANGEROUS_KEYS.has(peerId)) {
      return failAgreement('invalid_peer_id');
    }
    const scopeRes = parseQueryScope(rawScope);
    if (!scopeRes.ok) return failAgreement(scopeRes.reason);
    const scope = scopeRes.value;

    if (ctx.role === 'host') {
      if (!ctx.worldId || !ctx.roomId || !ctx.epoch) return failAgreement('not_host_room');
      if (scope !== null) {
        if (hasOwn(scope, 'worldId') && scope.worldId !== undefined) {
          if (!isNonEmptyTrimmed(scope.worldId)) return failAgreement('invalid_world_id');
          if (scope.worldId !== ctx.worldId) return failAgreement('cross_world_identity');
        }
        if (hasOwn(scope, 'roomId') && scope.roomId !== undefined) {
          if (!isNonEmptyTrimmed(scope.roomId)) return failAgreement('invalid_room_id');
          if (scope.roomId !== ctx.roomId) return failAgreement('room_mismatch');
        }
        if (hasOwn(scope, 'epoch') && scope.epoch !== undefined) {
          if (!isNonEmptyTrimmed(scope.epoch)) return failAgreement('invalid_epoch');
          if (scope.epoch !== ctx.epoch) return failAgreement('stale_epoch');
        }
      }

      if (allFrozen) return failAgreement(allFrozenReason || 'requests_frozen', true);
      if (frozenPeers.has(peerId)) return failAgreement(frozenPeers.get(peerId), true);
      if (renegotiationRequiredPeers.has(peerId)) {
        return failAgreement('resident_renegotiation_required');
      }

      const delivery = checkPeerDelivery(peerId);
      if (!delivery.ok) return failAgreement(delivery.reason);
      const livePeer = delivery.peer;

      if (disabled || !optIn) return failAgreement('resident_disabled');
      const livePort = inspectLiveHostPort(activeHostPort, activeHostPortProvider, activeConfigVerbs);
      if (!livePort.ok) return failAgreement(livePort.reason);

      const rec = peerRecords.get(peerId);
      if (!rec) return failAgreement('resident_not_negotiated');
      if (rec.worldId !== ctx.worldId) return failAgreement('cross_world_identity');
      if (rec.roomId !== ctx.roomId) return failAgreement('room_mismatch');
      if (rec.epoch !== ctx.epoch) return failAgreement('stale_epoch');
      if (rec.actorId !== livePeer.actorId) return failAgreement('actor_mismatch');
      if (rec.passportId !== livePeer.passportId) return failAgreement('passport_mismatch');
      if (!rec.hadResidentAgreement) {
        return failAgreement(rec.denyReason || 'resident_feature_unsupported');
      }
      if (
        rec.hostPortGeneration !== hostPortGeneration ||
        rec.portRef !== livePort.portRef ||
        !sameStringArray(rec.verbs, livePort.verbs)
      ) {
        return failAgreement('host_resident_port_changed');
      }

      const cached = agreementCache.get(peerId);
      if (
        !cached ||
        cached.worldId !== ctx.worldId ||
        cached.roomId !== ctx.roomId ||
        cached.epoch !== ctx.epoch ||
        cached.negotiationSeq !== rec.negotiationSeq ||
        cached.hostPortGeneration !== hostPortGeneration ||
        !sameStringArray(cached.verbs, livePort.verbs)
      ) {
        return failAgreement('resident_renegotiation_required');
      }

      return applyQueryScope(cached, scope, ctx, (pid, rk) => checkPeerDelivery(pid, rk));
    }

    if (ctx.role === 'client') {
      if (!ctx.roomId || !ctx.worldId || !ctx.epoch || ctx.phase !== 'connected') {
        if (allFrozen || frozenPeers.has(peerId)) {
          return failAgreement(frozenPeers.get(peerId) || allFrozenReason || 'not_connected', true);
        }
        return failAgreement('not_connected');
      }
      if (peerId !== ctx.localPeerId) return failAgreement('unknown_peer');
      if (allFrozen) return failAgreement(allFrozenReason || 'requests_frozen', true);
      if (frozenPeers.has(peerId)) return failAgreement(frozenPeers.get(peerId), true);
      if (disabled) return failAgreement('resident_disabled');
      if (!optIn) return failAgreement('resident_feature_unsupported');
      if (clientRenegotiationRequired) return failAgreement('resident_renegotiation_required');

      const rec = clientRecord;
      if (!rec) return failAgreement('resident_not_negotiated');
      if (rec.worldId !== ctx.worldId) return failAgreement('cross_world_identity');
      if (rec.roomId !== ctx.roomId) return failAgreement('room_mismatch');
      if (rec.epoch !== ctx.epoch) return failAgreement('stale_epoch');
      if (ctx.hostPeerId !== null && rec.hostPeerId !== null && rec.hostPeerId !== ctx.hostPeerId) {
        return failAgreement('host_mismatch');
      }
      if (rec.actorId !== ctx.localActorId) return failAgreement('actor_mismatch');
      if (rec.passportId !== ctx.localPassportId) return failAgreement('passport_mismatch');
      if (!rec.hadResidentAgreement) {
        return failAgreement(rec.denyReason || 'resident_feature_unsupported');
      }

      const cached = agreementCache.get(peerId);
      if (
        !cached ||
        cached.worldId !== ctx.worldId ||
        cached.roomId !== ctx.roomId ||
        cached.epoch !== ctx.epoch ||
        cached.negotiationSeq !== rec.negotiationSeq
      ) {
        return failAgreement('resident_renegotiation_required');
      }

      return applyQueryScope(cached, scope, ctx, checkClientRegion);
    }

    return failAgreement('not_connected');
  }

  function explicitInvalidate(rawOpts, ctx) {
    if (disposed) return fail('disposed');
    if (configError) return fail(configError);
    const parsed = parseInvalidationScope(rawOpts);
    if (!parsed.ok) return parsed;
    if (parsed.peerId !== null) {
      if (ctx.role === 'client' && parsed.peerId !== ctx.localPeerId) {
        return fail('unknown_peer');
      }
      const errors = invalidatePeer(parsed.peerId, {
        reason: parsed.reason,
        worldId: ctx.worldId,
        roomId: ctx.roomId,
        epoch: ctx.epoch,
        requireRenegotiation: parsed.requireRenegotiation,
      });
      return Object.freeze({
        ok: true,
        frozen: true,
        cleared: true,
        reason: parsed.reason,
        peerIds: Object.freeze([parsed.peerId]),
        ...(errors.length > 0 ? { errors } : {}),
      });
    }
    const targetIds = Array.from(
      new Set([
        ...agreementCache.keys(),
        ...Array.from(peerRecords.keys()).filter((pid) => peerRecords.get(pid)?.hadResidentAgreement),
        ...(clientRecord?.hadResidentAgreement && clientRecord.peerId ? [clientRecord.peerId] : []),
      ])
    ).sort(compareCodePoint);
    const errors = invalidateAll({
      reason: parsed.reason,
      worldId: ctx.worldId,
      roomId: ctx.roomId,
      epoch: ctx.epoch,
      requireRenegotiation: parsed.requireRenegotiation,
    });
    return Object.freeze({
      ok: true,
      frozen: true,
      cleared: true,
      reason: parsed.reason,
      peerIds: Object.freeze(targetIds),
      ...(errors.length > 0 ? { errors } : {}),
    });
  }

  function onInvalidation(rawHandlers) {
    if (disposed) return () => {};
    const scan = scanShallowRecord(rawHandlers, 'invalid_input');
    if (!scan.ok) {
      reportError(scan.reason);
      return () => {};
    }
    const own = scan.value;
    for (let i = 0; i < scan.keys.length; i += 1) {
      if (!INVALIDATION_HANDLER_KEYS.has(scan.keys[i])) {
        reportError('unknown_field');
        return () => {};
      }
    }
    let freezeRequests = null;
    let clearCache = null;
    if (hasOwn(own, 'freezeRequests') && own.freezeRequests !== undefined && own.freezeRequests !== null) {
      if (!isSyncFunction(own.freezeRequests)) {
        reportError('async_hook_unsupported');
        return () => {};
      }
      freezeRequests = own.freezeRequests;
    }
    if (hasOwn(own, 'clearCache') && own.clearCache !== undefined && own.clearCache !== null) {
      if (!isSyncFunction(own.clearCache)) {
        reportError('async_hook_unsupported');
        return () => {};
      }
      clearCache = own.clearCache;
    }
    if (freezeRequests === null && clearCache === null) return () => {};
    const entry = Object.freeze({ freezeRequests, clearCache });
    listeners.add(entry);
    return () => {
      listeners.delete(entry);
    };
  }

  function outboundMode() {
    if (disposed || configError || disabled) return 'strip';
    if (role === 'host') return canAdvertiseHost() ? 'include' : 'strip';
    if (role === 'client') return optIn ? 'include' : 'strip';
    return 'strip';
  }

  function projectCapabilityList(baseList, explicit) {
    const mode = outboundMode();
    if (baseList === undefined) {
      if (mode === 'strip' || explicit) return undefined;
      return Object.freeze([RESIDENT_FEATURE]);
    }
    if (!Array.isArray(baseList)) return baseList;
    let count = 0;
    for (let i = 0; i < baseList.length; i += 1) {
      if (baseList[i] === RESIDENT_FEATURE) count += 1;
    }
    if (mode === 'strip') {
      if (count === 0) return baseList;
      return Object.freeze(baseList.filter((item) => item !== RESIDENT_FEATURE));
    }
    if (count === 1) return baseList;
    if (explicit && count === 0) return baseList;
    const cleaned = baseList.filter((item) => item !== RESIDENT_FEATURE);
    cleaned.push(RESIDENT_FEATURE);
    return Object.freeze(cleaned);
  }

  function projectProtocolCapabilities(baseCaps, explicit) {
    if (baseCaps === undefined || baseCaps === null || !isPlainRecord(baseCaps)) {
      return baseCaps;
    }
    const desc = Object.getOwnPropertyDescriptor(baseCaps, 'supportedFeatureIds');
    if (desc && (!hasOwn(desc, 'value') || !desc.enumerable)) return baseCaps;
    const currentList = desc ? desc.value : undefined;
    const nextList = projectCapabilityList(currentList, explicit);
    if (nextList === currentList) return baseCaps;
    return Object.freeze({
      ...baseCaps,
      supportedFeatureIds: nextList,
    });
  }

  return Object.freeze({
    get configError() {
      return configError;
    },
    resolveProtocolVersionPair,
    prepareHostOpen,
    commitHostOpen,
    prepareClientOpen,
    commitClientOpen,
    setHostPort,
    evaluateHostJoin,
    commitHostJoin,
    evaluateHostReconnect,
    commitHostReconnect,
    evaluateClientBundle,
    commitClientBundle,
    observeHostCapabilities,
    invalidatePeer,
    invalidateAll,
    explicitInvalidate,
    onInvalidation,
    deletePeer,
    queryAgreement,
    projectCapabilityList,
    projectProtocolCapabilities,
    reset,
    dispose,
  });
}
