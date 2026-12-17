/**
 * @file src/network/routes/RoomCapabilities.js
 * Per-session room admission checker, bounded/unique `plant_dev_v1_<version>_<digest>`
 * capability negotiation across existing `clientCapabilities` and
 * `protocolCapabilities.supportedFeatureIds`, `reviewSeed` handshake verification,
 * snapshot-barrier catch-up vs real disconnect lease-release discrimination, and
 * epoch-scoped rejoin/revocation enforcement
 * (docs/TURN20_SEED_AND_NPC_AI_PLAN.md section 3.2).
 *
 * Guarantees:
 * - Zero mutable module state, zero timers, zero DOM/Three.js dependencies,
 *   zero static circular imports, and zero mutation of caller-supplied objects
 *   or capability lists.
 * - Strict descriptor-only inspection of untrusted plain inputs (never invokes
 *   getters; rejects dangerous keys, symbol keys, non-enumerable properties,
 *   sparse/oversized arrays, non-plain objects, non-finite numbers, and cycles).
 * - Never adds new descriptor, message, contract fields, or stitched world flags.
 *   Legacy rooms without `plant_dev` continue emitting their exact original shape.
 * - M2 digest format (src/app/PlantWorld.js): 32 lowercase hexadecimal characters
 *   (`computeDeterministicHash128`, `/^[0-9a-f]{32}$/`).
 * - Token format: `plant_dev_v1_<version>_<digest>` matched strictly by
 *   `/^plant_dev_v1_([1-9]\d{0,15})_([0-9a-f]{32})$/` with `Number.isSafeInteger(version)`.
 * - Active rooms lock their agreement (`{ worldId, roomId, epoch, version, digest }`
 *   or `null` for legacy) so latecomers never alter an already-active world.
 * - Never masks collision mismatch by stripping `development` from a scene payload.
 *
 * Consumers:
 * - `createRoomAdmission`: `WP-20I` / `WP-23AV` (`src/network/HostAuthoritativeSession.js`).
 * - `reviewHandshakeCompatibility`: `src/network/WorldJoinHandshake.js`.
 * - `matchPlantDevScene`: `src/network/routes/RoomPorts.js`.
 * - Delegates opt-in resident capability negotiation (`residentAgreement`,
 *   `setResidentPort`, `invalidateResident`, `onResidentInvalidation`) to
 *   `src/network/routes/ResidentAdmission.js`.
 */

import { reviewSeed } from '../../world/generation/WorldCompatibility.js';
import { REALM_SCOPES, canPeerEnterOuterWorld } from '../../core/RealmVisibilityPolicy.js';
import { DEFAULT_PROTOCOL_CAPABILITIES, createChallengeNonce } from '../WireProtocol.js';
import {
  checkForgedResidentFields,
  createResidentAdmission,
  inspectResidentCapabilityList,
} from './ResidentAdmission.js';

const PLANT_DEV_ID = 'plant_dev';
const PLANT_DEV_PREFIX = 'plant_dev_';
const PLANT_DEV_TOKEN_RE = /^plant_dev_v1_([1-9]\d{0,15})_([0-9a-f]{32})$/;
const HEX32_RE = /^[0-9a-f]{32}$/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const DEFAULT_OFFICIAL_PRESET_ID = 'standard_01';

const MAX_CAPABILITY_LIST_LENGTH = 256;
const MAX_CAPABILITY_TOKEN_LENGTH = 128;
const MAX_ID_LENGTH = 256;
const MAX_REGION_ID_LENGTH = 128;
const MAX_REGIONS_PER_PEER = 256;
const MAX_SEEN_EPOCHS = 1024;
const MAX_OBJECT_KEYS = 256;
const MAX_DEPTH = 16;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_MODES = new Set(['join', 'reconnect']);
const PLANT_DEV_SPEC_KEYS = new Set(['enabled', 'version', 'digest']);
const REGION_KEY_FIELDS = new Set(['worldId', 'domainId', 'floorId', 'regionId']);
const AGREEMENT_KEYS = ['worldId', 'roomId', 'epoch', 'version', 'digest'];
const VERSION_AXES = [
  'hubTopologyVersion',
  'locationVersion',
  'layoutVersion',
  'plantProfileVersion',
  'rarityPlanVersion',
];
const SUPPORTED_AXIS_KEY = {
  hubTopologyVersion: 'hubTopologyVersions',
  locationVersion: 'locationVersions',
  layoutVersion: 'layoutVersions',
  plantProfileVersion: 'plantProfileVersions',
  rarityPlanVersion: 'rarityPlanVersions',
};

const EMPTY_FROZEN_ARRAY = Object.freeze([]);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason, extra = null) =>
  Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });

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

function isReservedActorId(actorId) {
  return actorId.startsWith('port/') || actorId.startsWith('system/');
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

function isSyncFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag !== '[object AsyncFunction]' &&
    tag !== '[object GeneratorFunction]' &&
    tag !== '[object AsyncGeneratorFunction]'
  );
}

function readOwnData(obj, key) {
  if (obj === null || typeof obj !== 'object') {
    return { ok: false, present: false, reason: 'invalid_object' };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, present: false, value: undefined };
  if (!hasOwn(desc, 'value')) return { ok: false, present: true, reason: 'accessor_property' };
  if (!desc.enumerable) return { ok: false, present: true, reason: 'non_enumerable_property' };
  return { ok: true, present: true, value: desc.value };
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
  return { ok: true, value: out };
}

function sanitizePlainValue(value, depth, ancestors) {
  if (value === null || value === undefined || typeof value === 'boolean') {
    return { ok: true, value };
  }
  if (typeof value === 'string') {
    if (value.length > 4096) return fail('string_too_long');
    return { ok: true, value };
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return fail('non_finite_number');
    return { ok: true, value: value === 0 ? 0 : value };
  }
  if (typeof value !== 'object') return fail('invalid_value_type');
  if (depth > MAX_DEPTH) return fail('max_depth_exceeded');
  if (ancestors.has(value)) return fail('cyclic_input');
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value) !== Array.prototype) return fail('invalid_array');
      if (value.length > 1024) return fail('array_too_long');
      const ownKeys = Reflect.ownKeys(value);
      for (let i = 0; i < ownKeys.length; i += 1) {
        const k = ownKeys[i];
        if (typeof k !== 'string') return fail('invalid_field_key');
        if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
      }
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, i);
        if (!desc) return fail('sparse_array');
        if (!hasOwn(desc, 'value')) return fail('accessor_property');
        if (!desc.enumerable) return fail('non_enumerable_property');
        const child = sanitizePlainValue(desc.value, depth + 1, ancestors);
        if (!child.ok) return child;
        out[i] = child.value;
      }
      if (ownKeys.length !== value.length + 1) return fail('invalid_array');
      return { ok: true, value: out };
    }
    if (!isPlainRecord(value)) return fail('invalid_object');
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.length > MAX_OBJECT_KEYS) return fail('object_too_large');
    const out = {};
    for (let i = 0; i < ownKeys.length; i += 1) {
      const k = ownKeys[i];
      if (typeof k !== 'string') return fail('invalid_field_key');
      if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc) return fail('invalid_object');
      if (!hasOwn(desc, 'value')) return fail('accessor_property');
      if (!desc.enumerable) return fail('non_enumerable_property');
      const child = sanitizePlainValue(desc.value, depth + 1, ancestors);
      if (!child.ok) return child;
      if (child.value !== undefined) {
        out[k] = child.value;
      }
    }
    return { ok: true, value: out };
  } finally {
    ancestors.delete(value);
  }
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

function isPlantDevCandidate(str) {
  const trimmed = str.trim();
  return trimmed === PLANT_DEV_ID || trimmed.startsWith(PLANT_DEV_PREFIX);
}

function formatTokenInternal(spec) {
  if (!spec || !isPositiveSafeInt(spec.version) || typeof spec.digest !== 'string' || !HEX32_RE.test(spec.digest)) {
    return null;
  }
  return `plant_dev_v1_${spec.version}_${spec.digest}`;
}

function parsePlantDevToken(raw) {
  if (typeof raw !== 'string') return fail('invalid_capabilities');
  if (raw.length > MAX_CAPABILITY_TOKEN_LENGTH) return fail('capability_token_too_long');
  if (!isPlantDevCandidate(raw)) {
    return { ok: true, value: null };
  }
  if (raw.trim() !== raw || CONTROL_CHAR_RE.test(raw)) {
    return fail('invalid_plant_dev_token');
  }
  const match = PLANT_DEV_TOKEN_RE.exec(raw);
  if (!match) return fail('invalid_plant_dev_token');
  const version = Number(match[1]);
  if (!Number.isSafeInteger(version) || version < 1) {
    return fail('invalid_plant_dev_token');
  }
  return {
    ok: true,
    value: Object.freeze({
      version,
      digest: match[2],
      token: raw,
    }),
  };
}

function parsePlantDevSpec(raw) {
  if (raw === undefined || raw === null) {
    return { ok: true, value: null, disabled: false };
  }
  if (raw === false) {
    return { ok: true, value: null, disabled: true };
  }
  if (typeof raw === 'string') {
    if (!isPlantDevCandidate(raw)) return fail('invalid_plant_dev_token');
    const parsed = parsePlantDevToken(raw);
    if (!parsed.ok) return parsed;
    return { ok: true, value: parsed.value, disabled: false };
  }
  const scanned = scanShallowRecord(raw, 'invalid_plant_dev_config');
  if (!scanned.ok) return scanned;
  const own = scanned.value;
  for (const key of Object.keys(own)) {
    if (!PLANT_DEV_SPEC_KEYS.has(key)) return fail('unknown_field');
  }
  if (own.enabled !== undefined) {
    if (typeof own.enabled !== 'boolean') return fail('invalid_plant_dev_config');
    if (own.enabled === false) {
      return { ok: true, value: null, disabled: true };
    }
  }
  if (!isPositiveSafeInt(own.version)) return fail('invalid_plant_dev_version');
  if (typeof own.digest !== 'string' || !HEX32_RE.test(own.digest)) {
    return fail('invalid_plant_dev_digest');
  }
  return {
    ok: true,
    value: Object.freeze({
      version: own.version,
      digest: own.digest,
      token: formatTokenInternal(own),
    }),
    disabled: false,
  };
}

function parseCapabilityList(rawList) {
  const arr = readDenseArray(
    rawList,
    MAX_CAPABILITY_LIST_LENGTH,
    'invalid_capabilities',
    'capabilities_too_long'
  );
  if (!arr.ok) return arr;
  const items = arr.value;
  let plantDev = null;
  for (let i = 0; i < items.length; i += 1) {
    const entry = items[i];
    if (typeof entry !== 'string') return fail('invalid_capabilities');
    if (entry.length === 0 || entry.trim() !== entry || CONTROL_CHAR_RE.test(entry)) {
      if (isPlantDevCandidate(entry)) return fail('invalid_plant_dev_token');
      return fail('invalid_capabilities');
    }
    if (entry.length > MAX_CAPABILITY_TOKEN_LENGTH) return fail('capability_token_too_long');
    if (DANGEROUS_KEYS.has(entry)) return fail('dangerous_property');
    const parsed = parsePlantDevToken(entry);
    if (!parsed.ok) return parsed;
    if (parsed.value !== null) {
      if (plantDev !== null) {
        if (plantDev.token === parsed.value.token) {
          return fail('duplicate_plant_dev_token');
        }
        return fail('ambiguous_plant_dev_token');
      }
      plantDev = parsed.value;
    }
  }
  const residentRes = inspectResidentCapabilityList(items);
  if (!residentRes.ok) return residentRes;
  return { ok: true, plantDev, resident: residentRes, items };
}

function inspectProtocolCapabilities(rawCaps) {
  if (rawCaps === undefined) {
    return {
      ok: true,
      present: false,
      wireVersion: undefined,
      hasFeatureList: false,
      plantDev: null,
      resident: null,
    };
  }
  const scanned = scanShallowRecord(rawCaps, 'invalid_protocol_capabilities');
  if (!scanned.ok) return scanned;
  const own = scanned.value;
  const forged = checkForgedResidentFields(own);
  if (!forged.ok) return forged;
  let wireVersion;
  if (hasOwn(own, 'wireVersion') && own.wireVersion !== undefined) {
    if (typeof own.wireVersion === 'number' && !Number.isFinite(own.wireVersion)) {
      return fail('non_finite_number');
    }
    wireVersion = own.wireVersion;
  }
  if (!hasOwn(own, 'supportedFeatureIds') || own.supportedFeatureIds === undefined) {
    return {
      ok: true,
      present: true,
      wireVersion,
      hasFeatureList: false,
      plantDev: null,
      resident: null,
    };
  }
  const listRes = parseCapabilityList(own.supportedFeatureIds);
  if (!listRes.ok) return listRes;
  return {
    ok: true,
    present: true,
    wireVersion,
    hasFeatureList: true,
    plantDev: listRes.plantDev,
    resident: listRes.resident,
    items: listRes.items,
  };
}

function combinePlantDevLists(parsedLists) {
  if (parsedLists.length === 0) {
    return { ok: true, hasAnyList: false, value: null };
  }
  let tokenSpec = null;
  let anyMissing = false;
  for (let i = 0; i < parsedLists.length; i += 1) {
    const spec = parsedLists[i];
    if (spec === null) {
      anyMissing = true;
      continue;
    }
    if (tokenSpec === null) {
      tokenSpec = spec;
    } else if (tokenSpec.token !== spec.token) {
      return fail('conflicting_plant_dev_token');
    }
  }
  if (anyMissing) {
    return { ok: true, hasAnyList: true, value: null };
  }
  return { ok: true, hasAnyList: true, value: tokenSpec };
}

function samePlantDev(a, b) {
  if (a === null || b === null) return a === b;
  return a.version === b.version && a.digest === b.digest;
}

function copyWorldStringField(target, source, key) {
  if (!hasOwn(source, key) || source[key] === undefined || source[key] === null) {
    return { ok: true };
  }
  if (typeof source[key] !== 'string') return fail('invalid_world');
  if (source[key].trim().length === 0) return { ok: true };
  target[key] = source[key];
  return { ok: true };
}

function normalizeRegionToken(raw, expectedWorldId) {
  if (typeof raw === 'string') {
    if (!isNonEmptyTrimmed(raw, MAX_ID_LENGTH) || DANGEROUS_KEYS.has(raw)) {
      return fail('invalid_region_key');
    }
    if (raw.includes('::')) {
      const parts = raw.split('::');
      if (parts.length !== 4) return fail('invalid_region_key');
      const [wId, dStr, fStr, rId] = parts;
      if (!isNonEmptyTrimmed(wId) || !isNonEmptyTrimmed(rId, MAX_REGION_ID_LENGTH)) {
        return fail('invalid_region_key');
      }
      if (!/^-?\d+$/.test(dStr) || !/^-?\d+$/.test(fStr)) return fail('invalid_region_key');
      const domainId = Number(dStr);
      const floorId = Number(fStr);
      if (!Number.isSafeInteger(domainId) || !Number.isSafeInteger(floorId)) {
        return fail('invalid_region_key');
      }
      if (wId !== expectedWorldId) return fail('cross_world_region');
      return {
        ok: true,
        token: `${wId}::${domainId}::${floorId}::${rId}`,
        key: Object.freeze({ worldId: wId, domainId, floorId, regionId: rId }),
      };
    }
    if (raw.length > MAX_REGION_ID_LENGTH) return fail('invalid_region_key');
    return {
      ok: true,
      token: `${expectedWorldId}::0::0::${raw}`,
      key: Object.freeze({ worldId: expectedWorldId, domainId: 0, floorId: 0, regionId: raw }),
    };
  }
  const scanned = scanShallowRecord(raw, 'invalid_region_key');
  if (!scanned.ok) return scanned;
  let rec = scanned.value;
  if (hasOwn(rec, 'regionKey') && rec.regionKey !== undefined) {
    const inner = scanShallowRecord(rec.regionKey, 'invalid_region_key');
    if (!inner.ok) return inner;
    rec = inner.value;
  } else {
    for (const k of Object.keys(rec)) {
      if (!REGION_KEY_FIELDS.has(k)) return fail('invalid_region_key');
    }
  }
  let worldId = expectedWorldId;
  if (hasOwn(rec, 'worldId') && rec.worldId !== undefined && rec.worldId !== null) {
    if (!isNonEmptyTrimmed(rec.worldId)) return fail('invalid_region_key');
    if (rec.worldId !== expectedWorldId) return fail('cross_world_region');
    worldId = rec.worldId;
  }
  let domainId = 0;
  if (hasOwn(rec, 'domainId') && rec.domainId !== undefined) {
    if (typeof rec.domainId !== 'number' || !Number.isSafeInteger(rec.domainId)) {
      return fail('invalid_region_key');
    }
    domainId = rec.domainId;
  }
  let floorId = 0;
  if (hasOwn(rec, 'floorId') && rec.floorId !== undefined) {
    if (typeof rec.floorId !== 'number' || !Number.isSafeInteger(rec.floorId)) {
      return fail('invalid_region_key');
    }
    floorId = rec.floorId;
  }
  if (!hasOwn(rec, 'regionId') || !isNonEmptyTrimmed(rec.regionId, MAX_REGION_ID_LENGTH)) {
    return fail('invalid_region_key');
  }
  const regionId = rec.regionId;
  return {
    ok: true,
    token: `${worldId}::${domainId}::${floorId}::${regionId}`,
    key: Object.freeze({ worldId, domainId, floorId, regionId }),
  };
}

function normalizeRegionList(rawList, expectedWorldId) {
  if (rawList === undefined) return { ok: true, present: false, map: null };
  const arr = readDenseArray(
    rawList,
    MAX_REGIONS_PER_PEER,
    'invalid_region_list',
    'region_list_too_long'
  );
  if (!arr.ok) return arr;
  const map = new Map();
  for (let i = 0; i < arr.value.length; i += 1) {
    const norm = normalizeRegionToken(arr.value[i], expectedWorldId);
    if (!norm.ok) return norm;
    if (!map.has(norm.token)) {
      map.set(norm.token, norm.key);
    }
  }
  return { ok: true, present: true, map };
}

function readOptionalId(rec, key, invalidReason, maxLen = MAX_ID_LENGTH) {
  if (!hasOwn(rec, key) || rec[key] === undefined) {
    return { ok: true, present: false, value: undefined };
  }
  if (rec[key] === null) {
    return { ok: true, present: true, value: null };
  }
  if (!isNonEmptyTrimmed(rec[key], maxLen) || DANGEROUS_KEYS.has(rec[key])) {
    return fail(invalidReason);
  }
  return { ok: true, present: true, value: rec[key] };
}

function readRequiredId(rec, key, invalidReason, maxLen = MAX_ID_LENGTH) {
  const res = readOptionalId(rec, key, invalidReason, maxLen);
  if (!res.ok) return res;
  if (!res.present || res.value === null) return fail(invalidReason);
  return res;
}

function invokeSyncBoolHook(fn, args, errorReason) {
  if (!isSyncFunction(fn)) return { ok: false, reason: 'async_hook_unsupported' };
  let res;
  try {
    res = fn(...args);
  } catch {
    return { ok: false, reason: errorReason };
  }
  if (isThenable(res)) {
    suppressRejection(res);
    return { ok: false, reason: 'async_hook_unsupported' };
  }
  if (res === true) return { ok: true, allowed: true, reason: null };
  if (res === false) return { ok: true, allowed: false, reason: errorReason };
  if (res !== null && typeof res === 'object') {
    const allowedDesc = readOwnData(res, 'allowed');
    if (!allowedDesc.ok || !allowedDesc.present || typeof allowedDesc.value !== 'boolean') {
      return { ok: false, reason: errorReason };
    }
    const reasonDesc = readOwnData(res, 'reason');
    const reason =
      reasonDesc.ok && reasonDesc.present && isNonEmptyTrimmed(reasonDesc.value)
        ? reasonDesc.value
        : errorReason;
    return { ok: true, allowed: allowedDesc.value, reason: allowedDesc.value ? null : reason };
  }
  return { ok: false, reason: errorReason };
}

function mapCompatibilityDecisionCode(reviewResult, clientWorld) {
  const gaps = Array.isArray(reviewResult.gaps) ? reviewResult.gaps : [];
  for (let i = 0; i < gaps.length; i += 1) {
    const g = gaps[i];
    if (!g.blocking) continue;
    if (
      g.module === 'world.ruleset' &&
      Array.isArray(g.path) &&
      (g.path[1] === 'rulesetHash' || g.path[1] === 'rulesetId')
    ) {
      return 'RULESET_MISMATCH';
    }
  }
  for (let i = 0; i < gaps.length; i += 1) {
    const g = gaps[i];
    if (!g.blocking) continue;
    if (
      g.module === 'world.ruleset' &&
      Array.isArray(g.path) &&
      g.path[1] === 'gameplayManifestHash'
    ) {
      return 'GAMEPLAY_MANIFEST_MISMATCH';
    }
  }
  for (let i = 0; i < gaps.length; i += 1) {
    const g = gaps[i];
    if (!g.blocking) continue;
    if (g.module === 'world.generatorVersion') {
      return 'GENERATOR_VERSION_UNSUPPORTED';
    }
  }
  if (
    reviewResult.reason === 'non_finite_number' &&
    clientWorld &&
    hasOwn(clientWorld, 'generatorVersion') &&
    typeof clientWorld.generatorVersion === 'number' &&
    !Number.isFinite(clientWorld.generatorVersion)
  ) {
    return 'GENERATOR_VERSION_UNSUPPORTED';
  }
  return 'POLICY_VIOLATION';
}

function buildCapabilityProjectionList(baseList, targetToken, explicit) {
  if (baseList === undefined) {
    if (targetToken === null || explicit) return undefined;
    return Object.freeze([targetToken]);
  }
  if (!Array.isArray(baseList)) return baseList;
  let hasAnyPlantDev = false;
  let matchingCount = 0;
  for (let i = 0; i < baseList.length; i += 1) {
    const item = baseList[i];
    if (typeof item === 'string' && isPlantDevCandidate(item)) {
      hasAnyPlantDev = true;
      if (targetToken !== null && item === targetToken) {
        matchingCount += 1;
      }
    }
  }
  if (targetToken === null) {
    if (!hasAnyPlantDev) return baseList;
    return Object.freeze(
      baseList.filter((item) => !(typeof item === 'string' && isPlantDevCandidate(item)))
    );
  }
  if (hasAnyPlantDev && matchingCount === 1) {
    let otherCount = 0;
    for (let i = 0; i < baseList.length; i += 1) {
      const item = baseList[i];
      if (typeof item === 'string' && isPlantDevCandidate(item) && item !== targetToken) {
        otherCount += 1;
      }
    }
    if (otherCount === 0) return baseList;
  }
  if (explicit && !hasAnyPlantDev) {
    return baseList;
  }
  const cleaned = baseList.filter((item) => !(typeof item === 'string' && isPlantDevCandidate(item)));
  cleaned.push(targetToken);
  return Object.freeze(cleaned);
}

function buildProtocolCapabilitiesProjection(baseCaps, targetToken, explicit) {
  if (baseCaps === undefined || baseCaps === null || !isPlainRecord(baseCaps)) {
    return baseCaps;
  }
  const featDesc = readOwnData(baseCaps, 'supportedFeatureIds');
  if (!featDesc.ok) return baseCaps;
  const currentList = featDesc.present ? featDesc.value : undefined;
  const nextList = buildCapabilityProjectionList(currentList, targetToken, explicit);
  if (nextList === currentList) return baseCaps;
  return Object.freeze({
    ...baseCaps,
    supportedFeatureIds: nextList,
  });
}

function isValidAgreementRecord(raw) {
  const scanned = scanShallowRecord(raw, 'invalid_agreement');
  if (!scanned.ok) return null;
  const own = scanned.value;
  if (Object.keys(own).length !== AGREEMENT_KEYS.length) return null;
  if (!isNonEmptyTrimmed(own.worldId) || !isNonEmptyTrimmed(own.roomId) || !isNonEmptyTrimmed(own.epoch)) {
    return null;
  }
  if (!isPositiveSafeInt(own.version)) return null;
  if (typeof own.digest !== 'string' || !HEX32_RE.test(own.digest)) return null;
  return Object.freeze({
    worldId: own.worldId,
    roomId: own.roomId,
    epoch: own.epoch,
    version: own.version,
    digest: own.digest,
  });
}

/**
 * Validates that an optional `plants.development` block inside a port scene strictly
 * matches the active room's negotiated plant development agreement.
 * Never strips `development` to mask collision drift: any mismatch, unnegotiated
 * development payload, or malformed descriptor fails closed (`{ ok: false, reason }`).
 *
 * Consumed by `src/network/routes/RoomPorts.js`.
 *
 * @param {unknown} rawPlants
 * @param {unknown} agreement
 * @returns {Readonly<{ ok: boolean, reason?: string }>}
 */
export function matchPlantDevScene(rawPlants, agreement) {
  if (rawPlants === undefined || rawPlants === null) {
    return Object.freeze({ ok: true });
  }
  const plantsScan = scanShallowRecord(rawPlants, 'invalid_plant_scene');
  if (!plantsScan.ok) return fail('invalid_plant_scene');
  const plants = plantsScan.value;
  if (!hasOwn(plants, 'development') || plants.development === undefined || plants.development === null) {
    return Object.freeze({ ok: true });
  }
  const devScan = scanShallowRecord(plants.development, 'invalid_plant_development');
  if (!devScan.ok) return fail('invalid_plant_development');
  const dev = devScan.value;
  if (!isPositiveSafeInt(dev.version) || typeof dev.digest !== 'string' || !HEX32_RE.test(dev.digest)) {
    return fail('invalid_plant_development');
  }
  if (agreement === null || agreement === undefined) {
    return fail('unnegotiated_plant_development');
  }
  const validAgreement = isValidAgreementRecord(agreement);
  if (!validAgreement) {
    return fail('invalid_plant_development_agreement');
  }
  if (dev.version !== validAgreement.version || dev.digest !== validAgreement.digest) {
    return fail('plant_development_mismatch');
  }
  return Object.freeze({ ok: true });
}

/**
 * Reviews a join or reconnect handshake against the host descriptor, separate
 * version axes, and optional `plant_dev_v1_<version>_<digest>` tokens via
 * `WorldCompatibility.reviewSeed`. Never mutates caller-supplied objects or lists.
 *
 * Consumed by `src/network/WorldJoinHandshake.js` and `createRoomAdmission`.
 *
 * @param {object} input
 * @returns {Readonly<{
 *   ok: boolean,
 *   reason?: string,
 *   decisionCode?: string,
 *   compatibility?: Readonly<object>,
 *   clientPlantDevelopment?: Readonly<{ version: number, digest: string, token: string }> | null,
 *   hostPlantDevelopment?: Readonly<{ version: number, digest: string, token: string }> | null,
 *   plantDevelopment?: Readonly<{ version: number, digest: string }> | null,
 *   hasClientCapabilityList?: boolean,
 *   locked?: boolean,
 *   worldSnapshot?: Readonly<object>,
 * }>}
 */
export function reviewHandshakeCompatibility(input) {
  const rootScan = scanShallowRecord(input, 'invalid_input');
  if (!rootScan.ok) return fail(rootScan.reason, { decisionCode: 'POLICY_VIOLATION' });
  const root = rootScan.value;
  const rootForged = checkForgedResidentFields(root);
  if (!rootForged.ok) return fail(rootForged.reason, { decisionCode: 'POLICY_VIOLATION' });

  const mode = hasOwn(root, 'mode') && root.mode !== undefined ? root.mode : 'join';
  if (typeof mode !== 'string' || !VALID_MODES.has(mode)) {
    return fail('invalid_mode', { decisionCode: 'POLICY_VIOLATION' });
  }

  let handshakeOwn = Object.create(null);
  if (hasOwn(root, 'handshake') && root.handshake !== undefined) {
    const hsScan = scanShallowRecord(root.handshake, 'invalid_handshake');
    if (!hsScan.ok) return fail(hsScan.reason, { decisionCode: 'POLICY_VIOLATION' });
    const hsForged = checkForgedResidentFields(hsScan.value);
    if (!hsForged.ok) return fail(hsForged.reason, { decisionCode: 'POLICY_VIOLATION' });
    handshakeOwn = hsScan.value;
  }

  let hostWorldOwn = Object.create(null);
  if (hasOwn(root, 'hostWorldDescriptor') && root.hostWorldDescriptor !== undefined) {
    const hwScan = scanShallowRecord(root.hostWorldDescriptor, 'invalid_host_world');
    if (!hwScan.ok) return fail(hwScan.reason, { decisionCode: 'POLICY_VIOLATION' });
    hostWorldOwn = hwScan.value;
  }

  let clientWorldOwn = Object.create(null);
  let hasClientWorld = false;
  const rawClientWorld =
    hasOwn(root, 'clientWorldDescriptor') && root.clientWorldDescriptor !== undefined
      ? root.clientWorldDescriptor
      : hasOwn(handshakeOwn, 'worldDescriptor') && handshakeOwn.worldDescriptor !== undefined
        ? handshakeOwn.worldDescriptor
        : undefined;
  if (rawClientWorld !== undefined) {
    const cwScan = scanShallowRecord(rawClientWorld, 'invalid_world');
    if (!cwScan.ok) return fail(cwScan.reason, { decisionCode: 'POLICY_VIOLATION' });
    clientWorldOwn = cwScan.value;
    hasClientWorld = true;
  }

  // Inspect client capability lists without mutating caller arrays.
  const clientParsedLists = [];
  if (hasOwn(handshakeOwn, 'clientCapabilities') && handshakeOwn.clientCapabilities !== undefined) {
    const res = parseCapabilityList(handshakeOwn.clientCapabilities);
    if (!res.ok) return fail(res.reason, { decisionCode: 'POLICY_VIOLATION' });
    clientParsedLists.push(res.plantDev);
  }
  if (hasOwn(root, 'clientCapabilities') && root.clientCapabilities !== undefined) {
    const res = parseCapabilityList(root.clientCapabilities);
    if (!res.ok) return fail(res.reason, { decisionCode: 'POLICY_VIOLATION' });
    clientParsedLists.push(res.plantDev);
  }
  const clientProtoCaps = inspectProtocolCapabilities(
    hasOwn(root, 'clientProtocolCapabilities') ? root.clientProtocolCapabilities : undefined
  );
  if (!clientProtoCaps.ok) {
    return fail(clientProtoCaps.reason, { decisionCode: 'POLICY_VIOLATION' });
  }
  if (clientProtoCaps.hasFeatureList) {
    clientParsedLists.push(clientProtoCaps.plantDev);
  }
  const clientCombined = combinePlantDevLists(clientParsedLists);
  if (!clientCombined.ok) {
    return fail(clientCombined.reason, { decisionCode: 'POLICY_VIOLATION' });
  }

  // Inspect host capability requirement (explicit plantDevelopment wins over raw lists).
  let hostPlantDev = null;
  let locked = root.plantDevelopmentLocked === true;
  const hostProtoCaps = inspectProtocolCapabilities(
    hasOwn(root, 'hostProtocolCapabilities') ? root.hostProtocolCapabilities : undefined
  );
  if (!hostProtoCaps.ok) {
    return fail(hostProtoCaps.reason, { decisionCode: 'POLICY_VIOLATION' });
  }

  if (hasOwn(root, 'plantDevelopment') && root.plantDevelopment !== undefined) {
    const rawHostPd = root.plantDevelopment;
    if (rawHostPd === null || rawHostPd === false) {
      hostPlantDev = null;
    } else if (typeof rawHostPd === 'string') {
      const parsed = parsePlantDevSpec(rawHostPd);
      if (!parsed.ok) return fail(parsed.reason, { decisionCode: 'POLICY_VIOLATION' });
      hostPlantDev = parsed.value;
    } else {
      const pdScan = scanShallowRecord(rawHostPd, 'invalid_plant_dev_config');
      if (!pdScan.ok) return fail(pdScan.reason, { decisionCode: 'POLICY_VIOLATION' });
      const pdOwn = pdScan.value;
      for (const k of Object.keys(pdOwn)) {
        if (!PLANT_DEV_SPEC_KEYS.has(k) && k !== 'locked' && k !== 'active') {
          return fail('unknown_field', { decisionCode: 'POLICY_VIOLATION' });
        }
      }
      if (hasOwn(pdOwn, 'locked') && pdOwn.locked !== undefined) {
        if (typeof pdOwn.locked !== 'boolean') {
          return fail('invalid_plant_dev_config', { decisionCode: 'POLICY_VIOLATION' });
        }
        locked = pdOwn.locked;
      }
      if (pdOwn.enabled === false) {
        hostPlantDev = null;
      } else {
        const parsed = parsePlantDevSpec({
          ...(hasOwn(pdOwn, 'enabled') ? { enabled: pdOwn.enabled } : {}),
          version: pdOwn.version,
          digest: pdOwn.digest,
        });
        if (!parsed.ok) return fail(parsed.reason, { decisionCode: 'POLICY_VIOLATION' });
        hostPlantDev = parsed.value;
      }
    }
  } else {
    const hostParsedLists = [];
    if (hasOwn(root, 'hostCapabilities') && root.hostCapabilities !== undefined) {
      const res = parseCapabilityList(root.hostCapabilities);
      if (!res.ok) return fail(res.reason, { decisionCode: 'POLICY_VIOLATION' });
      hostParsedLists.push(res.plantDev);
    }
    if (hostProtoCaps.hasFeatureList) {
      hostParsedLists.push(hostProtoCaps.plantDev);
    }
    const hostCombined = combinePlantDevLists(hostParsedLists);
    if (!hostCombined.ok) return fail(hostCombined.reason, { decisionCode: 'POLICY_VIOLATION' });
    hostPlantDev = hostCombined.value;
  }

  // Construct strict, separate-axis world payload for reviewSeed.
  const reviewWorld = {};
  if (hasOwn(clientWorldOwn, 'generatorVersion') && clientWorldOwn.generatorVersion !== undefined) {
    reviewWorld.generatorVersion = clientWorldOwn.generatorVersion;
  } else {
    reviewWorld.legacySource = 'world_descriptor';
  }
  for (let i = 0; i < VERSION_AXES.length; i += 1) {
    const axis = VERSION_AXES[i];
    if (hasOwn(clientWorldOwn, axis) && clientWorldOwn[axis] !== undefined) {
      reviewWorld[axis] = clientWorldOwn[axis];
    }
  }

  const hasRootProtoVersion = hasOwn(root, 'protocolVersion') && root.protocolVersion !== undefined;
  const hasHsProtoVersion =
    hasOwn(handshakeOwn, 'protocolVersion') && handshakeOwn.protocolVersion !== undefined;
  if (hasRootProtoVersion && hasHsProtoVersion && root.protocolVersion !== handshakeOwn.protocolVersion) {
    return fail('protocol_version_conflict', { decisionCode: 'POLICY_VIOLATION' });
  }
  const rawProtocolVersion = hasRootProtoVersion
    ? root.protocolVersion
    : hasHsProtoVersion
      ? handshakeOwn.protocolVersion
      : undefined;
  if (rawProtocolVersion !== undefined) {
    reviewWorld.protocolVersion = rawProtocolVersion;
  }
  if (clientProtoCaps.wireVersion !== undefined) {
    reviewWorld.wireVersion = clientProtoCaps.wireVersion;
  }

  const stringFields = [
    'worldMode',
    'worldSeed',
    'presetId',
    'officialPresetId',
    'worldPresetId',
    'rarityPresetId',
    'rulesetId',
    'rulesetHash',
    'gameplayManifestHash',
  ];
  for (let i = 0; i < stringFields.length; i += 1) {
    const copied = copyWorldStringField(reviewWorld, clientWorldOwn, stringFields[i]);
    if (!copied.ok) return fail(copied.reason, { decisionCode: 'POLICY_VIOLATION' });
  }

  const hsVisual =
    hasOwn(handshakeOwn, 'visualManifestHash') &&
    typeof handshakeOwn.visualManifestHash === 'string' &&
    handshakeOwn.visualManifestHash.trim().length > 0
      ? handshakeOwn.visualManifestHash
      : undefined;
  const cwVisual =
    hasOwn(clientWorldOwn, 'visualManifestHash') &&
    typeof clientWorldOwn.visualManifestHash === 'string' &&
    clientWorldOwn.visualManifestHash.trim().length > 0
      ? clientWorldOwn.visualManifestHash
      : undefined;
  if (
    hasOwn(handshakeOwn, 'visualManifestHash') &&
    handshakeOwn.visualManifestHash !== undefined &&
    handshakeOwn.visualManifestHash !== null &&
    typeof handshakeOwn.visualManifestHash !== 'string'
  ) {
    return fail('invalid_world', { decisionCode: 'POLICY_VIOLATION' });
  }
  if (
    hasOwn(clientWorldOwn, 'visualManifestHash') &&
    clientWorldOwn.visualManifestHash !== undefined &&
    clientWorldOwn.visualManifestHash !== null &&
    typeof clientWorldOwn.visualManifestHash !== 'string'
  ) {
    return fail('invalid_world', { decisionCode: 'POLICY_VIOLATION' });
  }
  const clientVisual = hsVisual ?? cwVisual;
  if (clientVisual !== undefined) {
    reviewWorld.visualManifestHash = clientVisual;
  }

  // Construct supported projection for reviewSeed without collapsing version axes.
  let supported = {};
  if (hasOwn(root, 'supported') && root.supported !== undefined) {
    const supClean = sanitizePlainValue(root.supported, 0, new Set());
    if (!supClean.ok || !isPlainRecord(supClean.value)) {
      return fail(supClean.ok ? 'invalid_supported' : supClean.reason, {
        decisionCode: 'POLICY_VIOLATION',
      });
    }
    supported = { ...supClean.value };
  }

  if (!hasOwn(supported, 'generatorVersions')) {
    if (hasOwn(root, 'supportedGeneratorVersions') && root.supportedGeneratorVersions !== undefined) {
      const sg = readDenseArray(
        root.supportedGeneratorVersions,
        MAX_CAPABILITY_LIST_LENGTH,
        'invalid_supported',
        'array_too_long'
      );
      if (!sg.ok) return fail(sg.reason, { decisionCode: 'POLICY_VIOLATION' });
      if (sg.value.length > 0) {
        supported.generatorVersions = sg.value;
      }
    }
    if (!hasOwn(supported, 'generatorVersions') && isPositiveSafeInt(hostWorldOwn.generatorVersion)) {
      supported.generatorVersions = [hostWorldOwn.generatorVersion];
    }
  }

  for (let i = 0; i < VERSION_AXES.length; i += 1) {
    const axis = VERSION_AXES[i];
    const supKey = SUPPORTED_AXIS_KEY[axis];
    if (!hasOwn(supported, supKey) && isPositiveSafeInt(hostWorldOwn[axis])) {
      supported[supKey] = [hostWorldOwn[axis]];
    }
  }

  if (!hasOwn(supported, 'wireVersions')) {
    if (isPositiveSafeInt(hostProtoCaps.wireVersion)) {
      supported.wireVersions = [hostProtoCaps.wireVersion];
    } else if (isPositiveSafeInt(DEFAULT_PROTOCOL_CAPABILITIES.wireVersion)) {
      supported.wireVersions = [DEFAULT_PROTOCOL_CAPABILITIES.wireVersion];
    }
  }

  if (
    !hasOwn(supported, 'worldModes') &&
    hasOwn(reviewWorld, 'worldMode') &&
    typeof hostWorldOwn.worldMode === 'string' &&
    hostWorldOwn.worldMode.trim().length > 0
  ) {
    supported.worldModes = [hostWorldOwn.worldMode.trim()];
  }

  if (
    !hasOwn(supported, 'presets') &&
    hostWorldOwn.worldMode === 'official_standard' &&
    hasOwn(reviewWorld, 'worldMode')
  ) {
    const presetId =
      typeof hostWorldOwn.presetId === 'string' && hostWorldOwn.presetId.trim().length > 0
        ? hostWorldOwn.presetId.trim()
        : DEFAULT_OFFICIAL_PRESET_ID;
    const presetEntry = { presetId };
    if (typeof hostWorldOwn.worldSeed === 'string' && hostWorldOwn.worldSeed.trim().length > 0) {
      presetEntry.worldSeed = hostWorldOwn.worldSeed.trim();
    }
    if (isPositiveSafeInt(hostWorldOwn.generatorVersion)) {
      presetEntry.generatorVersion = hostWorldOwn.generatorVersion;
    }
    if (isPositiveSafeInt(hostWorldOwn.hubTopologyVersion)) {
      presetEntry.hubTopologyVersion = hostWorldOwn.hubTopologyVersion;
    }
    if (isPositiveSafeInt(hostWorldOwn.rarityPlanVersion)) {
      presetEntry.rarityPlanVersion = hostWorldOwn.rarityPlanVersion;
    }
    if (typeof hostWorldOwn.rulesetHash === 'string' && hostWorldOwn.rulesetHash.trim().length > 0) {
      presetEntry.rulesetHash = hostWorldOwn.rulesetHash.trim();
    }
    if (
      typeof hostWorldOwn.gameplayManifestHash === 'string' &&
      hostWorldOwn.gameplayManifestHash.trim().length > 0
    ) {
      presetEntry.gameplayManifestHash = hostWorldOwn.gameplayManifestHash.trim();
    }
    supported.presets = { [presetId]: presetEntry };
  }

  if (
    !hasOwn(supported, 'rulesetHash') &&
    !hasOwn(supported, 'rulesetHashes') &&
    typeof hostWorldOwn.rulesetHash === 'string' &&
    hostWorldOwn.rulesetHash.trim().length > 0
  ) {
    supported.rulesetHash = hostWorldOwn.rulesetHash.trim();
  }
  if (
    root.requireGameplayManifestMatch !== false &&
    !hasOwn(supported, 'gameplayManifestHash') &&
    !hasOwn(supported, 'gameplayManifestHashes') &&
    typeof hostWorldOwn.gameplayManifestHash === 'string' &&
    hostWorldOwn.gameplayManifestHash.trim().length > 0
  ) {
    supported.gameplayManifestHash = hostWorldOwn.gameplayManifestHash.trim();
  }
  if (
    !hasOwn(supported, 'visualManifestHash') &&
    !hasOwn(supported, 'visualManifestHashes') &&
    typeof hostWorldOwn.visualManifestHash === 'string' &&
    hostWorldOwn.visualManifestHash.trim().length > 0
  ) {
    supported.visualManifestHash = hostWorldOwn.visualManifestHash.trim();
  }
  if (!hasOwn(supported, 'allowCosmeticFallback')) {
    supported.allowCosmeticFallback = root.allowVisualFallbackOnMissingCosmetic !== false;
  }

  const requirements = [];
  if (hostPlantDev !== null) {
    requirements.push({
      id: PLANT_DEV_ID,
      version: hostPlantDev.version,
      digest: hostPlantDev.digest,
      optional: !locked,
      kind: 'gameplay',
    });
  }
  if (hasOwn(root, 'requirements') && root.requirements !== undefined) {
    const extraReq = sanitizePlainValue(root.requirements, 0, new Set());
    if (!extraReq.ok || !Array.isArray(extraReq.value)) {
      return fail(extraReq.ok ? 'invalid_requirements' : extraReq.reason, {
        decisionCode: 'POLICY_VIOLATION',
      });
    }
    for (let i = 0; i < extraReq.value.length; i += 1) {
      requirements.push(extraReq.value[i]);
    }
  }

  const available = [];
  if (clientCombined.value !== null) {
    available.push({
      id: PLANT_DEV_ID,
      version: clientCombined.value.version,
      digest: clientCombined.value.digest,
      kind: 'gameplay',
    });
  }
  if (hasOwn(root, 'available') && root.available !== undefined) {
    const extraAvail = sanitizePlainValue(root.available, 0, new Set());
    if (!extraAvail.ok || !Array.isArray(extraAvail.value)) {
      return fail(extraAvail.ok ? 'invalid_available' : extraAvail.reason, {
        decisionCode: 'POLICY_VIOLATION',
      });
    }
    for (let i = 0; i < extraAvail.value.length; i += 1) {
      available.push(extraAvail.value[i]);
    }
  }

  const compatibility = reviewSeed({
    mode,
    world: reviewWorld,
    supported,
    requirements,
    available,
  });

  if (!compatibility.ok) {
    return Object.freeze({
      ok: false,
      reason: compatibility.reason || 'incompatible',
      decisionCode: mapCompatibilityDecisionCode(compatibility, clientWorldOwn),
      compatibility,
      clientPlantDevelopment: clientCombined.value,
      hostPlantDevelopment: hostPlantDev,
      plantDevelopment: null,
      hasClientCapabilityList: clientCombined.hasAnyList,
      locked,
    });
  }

  const plantDevEnabled = compatibility.enabled.includes(PLANT_DEV_ID);
  const agreedPair =
    plantDevEnabled && hostPlantDev !== null
      ? Object.freeze({ version: hostPlantDev.version, digest: hostPlantDev.digest })
      : null;

  const worldSnapshot = hasClientWorld
    ? Object.freeze({ ...reviewWorld })
    : undefined;

  return Object.freeze({
    ok: true,
    compatibility,
    clientPlantDevelopment: clientCombined.value,
    hostPlantDevelopment: hostPlantDev,
    plantDevelopment: agreedPair,
    hasClientCapabilityList: clientCombined.hasAnyList,
    locked,
    ...(worldSnapshot ? { worldSnapshot } : {}),
  });
}

/**
 * Creates an isolated, per-session room admission checker for create/open, join,
 * disconnect, snapshot-barrier catch-up, rejoin, leave, and dispose lifecycle steps.
 *
 * @param {object} [options]
 */
export function createRoomAdmission(options = {}) {
  let configError = null;
  let releaseLeaseFn = null;
  let checkOuterWorldAccessFn = canPeerEnterOuterWorld;
  let checkRegionAccessFn = null;
  let nowFn = () => Date.now();
  let defaultSupported = undefined;
  let defaultSupportedGeneratorVersions = undefined;
  let defaultPlantDev = null;
  let defaultExplicitlyDisabled = false;
  let defaultExplicitCapabilities = false;
  let defaultProtoCapsInfo = null;
  let rawDefaultResidents = undefined;
  let rawDefaultProtocolVersion = undefined;

  if (options !== undefined) {
    const optScan = scanShallowRecord(options, 'invalid_options');
    if (!optScan.ok) {
      configError = optScan.reason;
    } else {
      const opt = optScan.value;
      if (hasOwn(opt, 'releaseLease') && opt.releaseLease !== undefined) {
        if (!isSyncFunction(opt.releaseLease)) {
          configError = 'async_hook_unsupported';
        } else {
          releaseLeaseFn = opt.releaseLease;
        }
      } else if (hasOwn(opt, 'ports') && opt.ports !== undefined && opt.ports !== null) {
        if (typeof opt.ports !== 'object' || typeof opt.ports.release !== 'function') {
          configError = 'invalid_ports';
        } else {
          const portsRef = opt.ports;
          releaseLeaseFn = (actorId, reason) => portsRef.release(actorId, reason);
        }
      }

      if (!configError && hasOwn(opt, 'checkOuterWorldAccess') && opt.checkOuterWorldAccess !== undefined) {
        if (!isSyncFunction(opt.checkOuterWorldAccess)) {
          configError = 'async_hook_unsupported';
        } else {
          checkOuterWorldAccessFn = opt.checkOuterWorldAccess;
        }
      }

      if (!configError && hasOwn(opt, 'checkRegionAccess') && opt.checkRegionAccess !== undefined) {
        if (!isSyncFunction(opt.checkRegionAccess)) {
          configError = 'async_hook_unsupported';
        } else {
          checkRegionAccessFn = opt.checkRegionAccess;
        }
      }

      if (!configError && hasOwn(opt, 'now') && opt.now !== undefined) {
        if (!isSyncFunction(opt.now)) {
          configError = 'async_hook_unsupported';
        } else {
          nowFn = opt.now;
        }
      }

      if (!configError && hasOwn(opt, 'explicitCapabilities') && opt.explicitCapabilities !== undefined) {
        if (typeof opt.explicitCapabilities !== 'boolean') {
          configError = 'invalid_options';
        } else {
          defaultExplicitCapabilities = opt.explicitCapabilities;
        }
      }

      if (!configError && hasOwn(opt, 'supported') && opt.supported !== undefined) {
        const cleanSup = sanitizePlainValue(opt.supported, 0, new Set());
        if (!cleanSup.ok || !isPlainRecord(cleanSup.value)) {
          configError = cleanSup.ok ? 'invalid_supported' : cleanSup.reason;
        } else {
          defaultSupported = Object.freeze(cleanSup.value);
        }
      }

      if (
        !configError &&
        hasOwn(opt, 'supportedGeneratorVersions') &&
        opt.supportedGeneratorVersions !== undefined
      ) {
        const sg = readDenseArray(
          opt.supportedGeneratorVersions,
          MAX_CAPABILITY_LIST_LENGTH,
          'invalid_supported',
          'array_too_long'
        );
        if (!sg.ok) configError = sg.reason;
        else defaultSupportedGeneratorVersions = Object.freeze(sg.value);
      }

      if (!configError) {
        const resolved = resolveLocalPlantDevConfig({
          plantDevelopment: hasOwn(opt, 'plantDevelopment') ? opt.plantDevelopment : undefined,
          protocolCapabilities: hasOwn(opt, 'protocolCapabilities')
            ? opt.protocolCapabilities
            : undefined,
          clientCapabilities: hasOwn(opt, 'clientCapabilities') ? opt.clientCapabilities : undefined,
          explicitCapabilities: defaultExplicitCapabilities,
        });
        if (!resolved.ok) {
          configError = resolved.reason;
        } else {
          defaultPlantDev = resolved.value;
          defaultExplicitlyDisabled = resolved.disabled;
          defaultExplicitCapabilities = resolved.explicit;
        }
      }

      if (!configError && hasOwn(opt, 'protocolCapabilities') && opt.protocolCapabilities !== undefined) {
        const inspectedProto = inspectProtocolCapabilities(opt.protocolCapabilities);
        if (!inspectedProto.ok) configError = inspectedProto.reason;
        else defaultProtoCapsInfo = inspectedProto;
      }
      if (!configError && hasOwn(opt, 'residents')) {
        rawDefaultResidents = opt.residents;
      }
      if (!configError && hasOwn(opt, 'protocolVersion')) {
        rawDefaultProtocolVersion = opt.protocolVersion;
      }
    }
  }

  let disposed = false;
  let epochSeq = 0;
  const seenEpochs = new Set();

  let role = 'offline'; // 'offline' | 'host' | 'client'
  let phase = 'offline'; // 'offline' | 'open' | 'joining' | 'connected' | 'reconnecting'
  let worldId = null;
  let roomId = null;
  let epoch = null;
  let hostPeerId = null;
  let localPeerId = null;
  let localActorId = null;
  let localPassportId = null;
  let hostWorldDescriptor = Object.freeze({});
  let hostProtocolCapabilities = undefined;
  let roomSupported = defaultSupported;
  let roomSupportedGeneratorVersions = defaultSupportedGeneratorVersions;
  let localPlantDev = defaultPlantDev;
  let explicitlyDisabled = defaultExplicitlyDisabled;
  let explicitCapabilities = defaultExplicitCapabilities;

  let locked = false;
  let agreement = null; // Frozen { worldId, roomId, epoch, version, digest } | null
  let lastError = configError;

  const resident = createResidentAdmission({
    residents: configError ? undefined : rawDefaultResidents,
    protocolCapabilitiesInfo: configError ? null : defaultProtoCapsInfo,
    protocolVersion: configError ? undefined : rawDefaultProtocolVersion,
    supported: configError ? undefined : defaultSupported,
    explicitCapabilities: defaultExplicitCapabilities,
    onError: (reason) => {
      lastError = reason;
    },
  });
  if (!configError && resident.configError) {
    configError = resident.configError;
    lastError = configError;
  }

  // Host authorization context
  let dualRealmEnforced = false;
  let ownerPassportId = null;
  let accessGrants = EMPTY_FROZEN_ARRAY;
  let partyMemberPassportIds = new Set();
  let partyLeaderPassportId = null;

  // Host peer & revocation tables (isolated to current room/epoch)
  const peers = new Map();
  const revokedPeerIds = new Set();
  const revokedPassportIds = new Set();

  // Client tracking
  let clientRequireMatchingWorldId = false;
  let clientLockedAgreement = null;

  // Epoch-scoped cleanup callbacks
  const epochCallbacks = new Set();

  function readNowMs(overrideNowMs) {
    if (overrideNowMs !== undefined) {
      if (typeof overrideNowMs !== 'number' || !Number.isFinite(overrideNowMs) || overrideNowMs < 0) {
        return { ok: false, reason: 'invalid_timestamp' };
      }
      return { ok: true, value: overrideNowMs === 0 ? 0 : overrideNowMs };
    }
    try {
      const val = nowFn();
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
        return { ok: false, reason: 'invalid_timestamp' };
      }
      return { ok: true, value: val === 0 ? 0 : val };
    } catch {
      return { ok: false, reason: 'invalid_timestamp' };
    }
  }

  function rememberEpoch(ep) {
    if (seenEpochs.size >= MAX_SEEN_EPOCHS) {
      seenEpochs.delete(seenEpochs.values().next().value);
    }
    seenEpochs.add(ep);
  }

  function allocateEpoch(prefix, explicitEpoch) {
    if (explicitEpoch !== undefined && explicitEpoch !== null) {
      if (!isNonEmptyTrimmed(explicitEpoch)) return fail('invalid_epoch');
      if (seenEpochs.has(explicitEpoch)) return fail('stale_epoch');
      rememberEpoch(explicitEpoch);
      return { ok: true, value: explicitEpoch };
    }
    epochSeq += 1;
    let candidate = `${createChallengeNonce(prefix)}_${epochSeq}`;
    while (seenEpochs.has(candidate)) {
      epochSeq += 1;
      candidate = `${createChallengeNonce(prefix)}_${epochSeq}`;
    }
    rememberEpoch(candidate);
    return { ok: true, value: candidate };
  }

  function safeReleaseLease(actorId, reason) {
    if (!releaseLeaseFn || !isNonEmptyTrimmed(actorId)) return false;
    try {
      const res = releaseLeaseFn(actorId, reason);
      if (isThenable(res)) {
        suppressRejection(res);
        lastError = 'async_hook_unsupported';
      }
      return true;
    } catch {
      lastError = 'lease_release_error';
      return false;
    }
  }

  function flushEpochCallbacks() {
    if (epochCallbacks.size === 0) return;
    const list = Array.from(epochCallbacks);
    epochCallbacks.clear();
    for (let i = 0; i < list.length; i += 1) {
      try {
        list[i]();
      } catch {
        lastError = 'epoch_cleanup_error';
      }
    }
  }

  function resetInternal(releaseHostLeases, reason = 'room_reset') {
    if (role !== 'offline') {
      resident.invalidateAll({
        reason,
        worldId,
        roomId,
        epoch,
        requireRenegotiation: false,
      });
    }
    let releasedCount = 0;
    if (releaseHostLeases && role === 'host') {
      for (const peer of peers.values()) {
        if (peer.connected) {
          if (safeReleaseLease(peer.actorId, 'disconnect')) {
            releasedCount += 1;
          }
          peer.connected = false;
        }
      }
    }
    flushEpochCallbacks();
    peers.clear();
    revokedPeerIds.clear();
    revokedPassportIds.clear();
    resident.reset();
    role = 'offline';
    phase = 'offline';
    worldId = null;
    roomId = null;
    epoch = null;
    hostPeerId = null;
    localPeerId = null;
    localActorId = null;
    localPassportId = null;
    hostWorldDescriptor = Object.freeze({});
    hostProtocolCapabilities = undefined;
    roomSupported = defaultSupported;
    roomSupportedGeneratorVersions = defaultSupportedGeneratorVersions;
    localPlantDev = defaultPlantDev;
    explicitlyDisabled = defaultExplicitlyDisabled;
    explicitCapabilities = defaultExplicitCapabilities;
    locked = false;
    agreement = null;
    dualRealmEnforced = false;
    ownerPassportId = null;
    accessGrants = EMPTY_FROZEN_ARRAY;
    partyMemberPassportIds = new Set();
    partyLeaderPassportId = null;
    clientRequireMatchingWorldId = false;
    clientLockedAgreement = null;
    return releasedCount;
  }

  function applyAuthFields(rec) {
    if (hasOwn(rec, 'dualRealmEnforced') && rec.dualRealmEnforced !== undefined) {
      if (typeof rec.dualRealmEnforced !== 'boolean') return fail('invalid_authorization');
      dualRealmEnforced = rec.dualRealmEnforced;
    }
    const owner = readOptionalId(rec, 'ownerPassportId', 'invalid_authorization');
    if (!owner.ok) return owner;
    if (owner.present) ownerPassportId = owner.value;

    const leader = readOptionalId(rec, 'partyLeaderPassportId', 'invalid_authorization');
    if (!leader.ok) return leader;
    if (leader.present) partyLeaderPassportId = leader.value;

    if (hasOwn(rec, 'accessGrants') && rec.accessGrants !== undefined) {
      const grants = readDenseArray(rec.accessGrants, 1024, 'invalid_authorization', 'array_too_long');
      if (!grants.ok) return grants;
      accessGrants = Object.freeze(grants.value.slice());
    }
    if (hasOwn(rec, 'partyMemberPassportIds') && rec.partyMemberPassportIds !== undefined) {
      const rawParty = rec.partyMemberPassportIds;
      const nextSet = new Set();
      if (rawParty instanceof Set) {
        for (const id of rawParty) {
          if (!isNonEmptyTrimmed(id)) return fail('invalid_authorization');
          nextSet.add(id);
        }
      } else {
        const arr = readDenseArray(rawParty, 1024, 'invalid_authorization', 'array_too_long');
        if (!arr.ok) return arr;
        for (let i = 0; i < arr.value.length; i += 1) {
          if (!isNonEmptyTrimmed(arr.value[i])) return fail('invalid_authorization');
          nextSet.add(arr.value[i]);
        }
      }
      partyMemberPassportIds = nextSet;
    }
    return { ok: true };
  }

  function resolveAuthSnapshot(rec) {
    let dr = dualRealmEnforced;
    let owner = ownerPassportId;
    let leader = partyLeaderPassportId;
    let grants = accessGrants;
    let party = partyMemberPassportIds;

    if (hasOwn(rec, 'dualRealmEnforced') && rec.dualRealmEnforced !== undefined) {
      if (typeof rec.dualRealmEnforced !== 'boolean') return fail('invalid_authorization');
      dr = rec.dualRealmEnforced;
    }
    const o = readOptionalId(rec, 'ownerPassportId', 'invalid_authorization');
    if (!o.ok) return o;
    if (o.present) owner = o.value;

    const l = readOptionalId(rec, 'partyLeaderPassportId', 'invalid_authorization');
    if (!l.ok) return l;
    if (l.present) leader = l.value;

    if (hasOwn(rec, 'accessGrants') && rec.accessGrants !== undefined) {
      const g = readDenseArray(rec.accessGrants, 1024, 'invalid_authorization', 'array_too_long');
      if (!g.ok) return g;
      grants = g.value;
    }
    if (hasOwn(rec, 'partyMemberPassportIds') && rec.partyMemberPassportIds !== undefined) {
      const rawParty = rec.partyMemberPassportIds;
      const checkedParty = new Set();
      if (rawParty instanceof Set) {
        if (rawParty.size > 1024) return fail('array_too_long');
        for (const id of rawParty) {
          if (!isNonEmptyTrimmed(id)) return fail('invalid_authorization');
          checkedParty.add(id);
        }
      } else {
        const arr = readDenseArray(rawParty, 1024, 'invalid_authorization', 'array_too_long');
        if (!arr.ok) return arr;
        for (let i = 0; i < arr.value.length; i += 1) {
          if (!isNonEmptyTrimmed(arr.value[i])) return fail('invalid_authorization');
          checkedParty.add(arr.value[i]);
        }
      }
      party = checkedParty;
    }
    return { ok: true, value: { dualRealmEnforced: dr, owner, leader, grants, party } };
  }

  function isRevoked(peerId, passportId, peerRecord) {
    if (peerRecord?.revoked === true) return true;
    if (revokedPeerIds.has(peerId)) return true;
    const pid = passportId ?? peerRecord?.passportId ?? null;
    if (pid !== null && revokedPassportIds.has(pid)) return true;
    return false;
  }

  function evaluateOuterWorldGate(zonePolicy, passportId, auth, nowMs) {
    if (!auth.dualRealmEnforced) return { ok: true };
    if (!zonePolicy) return { ok: true };
    const zpScan = scanShallowRecord(zonePolicy, 'invalid_zone_policy');
    if (!zpScan.ok) return zpScan;
    if (zpScan.value.realmScope !== REALM_SCOPES.PRIVATE_OUTER_WORLD) {
      return { ok: true };
    }
    if (!passportId) {
      return fail('private_world_invite_required');
    }
    const res = invokeSyncBoolHook(
      checkOuterWorldAccessFn,
      [
        {
          worldId,
          ownerPassportId: auth.owner,
          candidatePassportId: passportId,
          accessGrants: auth.grants,
          partyMemberPassportIds: auth.party,
          partyLeaderPassportId: auth.leader,
          nowMs,
        },
      ],
      'private_world_invite_required'
    );
    if (!res.ok) return fail(res.reason);
    if (!res.allowed) return fail(res.reason || 'private_world_invite_required');
    return { ok: true };
  }

  function projectPeer(peer) {
    const regions = peer.grantedRegions
      ? Object.freeze(Array.from(peer.grantedRegions.keys()).sort(compareCodePoint))
      : null;
    return Object.freeze({
      peerId: peer.peerId,
      actorId: peer.actorId,
      passportId: peer.passportId,
      profileId: peer.profileId,
      connected: peer.connected,
      revoked: peer.revoked,
      joinedEpoch: peer.joinedEpoch,
      lastVerifiedEpoch: peer.lastVerifiedEpoch,
      plantDevelopment: peer.plantDevelopment,
      grantedRegions: regions,
    });
  }

  function evaluateAllPeersAgreement() {
    if (localPlantDev === null) {
      return { ok: false, reason: 'host_plant_dev_disabled' };
    }
    for (const peer of peers.values()) {
      if (peer.plantDevelopment === null) {
        return { ok: false, reason: 'peer_capability_missing' };
      }
      if (!samePlantDev(peer.plantDevelopment, localPlantDev)) {
        return { ok: false, reason: 'peer_capability_mismatch' };
      }
    }
    return { ok: true, reason: null };
  }

  function ensureHealthy() {
    if (disposed) return fail('disposed');
    if (configError) return fail(configError);
    return { ok: true };
  }

  function openHostRoom(raw) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    const scan = scanShallowRecord(raw, 'invalid_input');
    if (!scan.ok) return scan;
    const rec = scan.value;

    const wId = readRequiredId(rec, 'worldId', 'invalid_world_id');
    if (!wId.ok) return wId;
    const rId = readRequiredId(rec, 'roomId', 'invalid_room_id');
    if (!rId.ok) return rId;
    const hPeer = readRequiredId(rec, 'hostPeerId', 'invalid_peer_id');
    if (!hPeer.ok) return hPeer;
    const hActor = readOptionalId(rec, 'hostActorId', 'invalid_actor_id');
    if (!hActor.ok) return hActor;
    const actorId = hActor.value ?? `actor_${hPeer.value}`;
    if (isReservedActorId(actorId)) return fail('unauthorized_actor');
    const hPassport = readOptionalId(rec, 'hostPassportId', 'invalid_passport_id');
    if (!hPassport.ok) return hPassport;
    const explicitEp = readOptionalId(rec, 'epoch', 'invalid_epoch');
    if (!explicitEp.ok) return explicitEp;
    if (explicitEp.present && explicitEp.value === null) return fail('invalid_epoch');

    if (hasOwn(rec, 'locked') && rec.locked !== undefined && typeof rec.locked !== 'boolean') {
      return fail('invalid_input');
    }

    let nextWorldDesc = { worldId: wId.value };
    if (hasOwn(rec, 'worldDescriptor') && rec.worldDescriptor !== undefined) {
      const cleanWd = sanitizePlainValue(rec.worldDescriptor, 0, new Set());
      if (!cleanWd.ok || !isPlainRecord(cleanWd.value)) {
        return fail(cleanWd.ok ? 'invalid_world' : cleanWd.reason);
      }
      if (hasOwn(cleanWd.value, 'worldId') && cleanWd.value.worldId !== wId.value) {
        return fail('cross_world_identity');
      }
      nextWorldDesc = { ...cleanWd.value, worldId: wId.value };
    }

    let nextExplicitCaps = defaultExplicitCapabilities;
    if (hasOwn(rec, 'explicitCapabilities') && rec.explicitCapabilities !== undefined) {
      if (typeof rec.explicitCapabilities !== 'boolean') return fail('invalid_input');
      nextExplicitCaps = rec.explicitCapabilities;
    }

    const hasOverrideCaps =
      hasOwn(rec, 'plantDevelopment') ||
      hasOwn(rec, 'protocolCapabilities') ||
      hasOwn(rec, 'clientCapabilities') ||
      hasOwn(rec, 'explicitCapabilities');
    let nextPlantDev = defaultPlantDev;
    let nextDisabled = defaultExplicitlyDisabled;
    if (hasOverrideCaps) {
      const resolved = resolveLocalPlantDevConfig({
        plantDevelopment: hasOwn(rec, 'plantDevelopment')
          ? rec.plantDevelopment
          : defaultExplicitlyDisabled
            ? false
            : defaultPlantDev
              ? { version: defaultPlantDev.version, digest: defaultPlantDev.digest }
              : null,
        protocolCapabilities: hasOwn(rec, 'protocolCapabilities')
          ? rec.protocolCapabilities
          : undefined,
        clientCapabilities: hasOwn(rec, 'clientCapabilities') ? rec.clientCapabilities : undefined,
        explicitCapabilities: nextExplicitCaps,
      });
      if (!resolved.ok) return resolved;
      nextPlantDev = resolved.value;
      nextDisabled = resolved.disabled;
      nextExplicitCaps = resolved.explicit;
    }

    let nextHostProtoCaps = undefined;
    let nextHostProtoInfo = null;
    if (hasOwn(rec, 'protocolCapabilities') && rec.protocolCapabilities !== undefined) {
      const inspected = inspectProtocolCapabilities(rec.protocolCapabilities);
      if (!inspected.ok) return inspected;
      nextHostProtoInfo = inspected;
      const cleanProto = sanitizePlainValue(rec.protocolCapabilities, 0, new Set());
      if (!cleanProto.ok) return cleanProto;
      nextHostProtoCaps = cleanProto.value;
    }

    let nextSupported = defaultSupported;
    if (hasOwn(rec, 'supported') && rec.supported !== undefined) {
      const cleanSup = sanitizePlainValue(rec.supported, 0, new Set());
      if (!cleanSup.ok || !isPlainRecord(cleanSup.value)) {
        return fail(cleanSup.ok ? 'invalid_supported' : cleanSup.reason);
      }
      nextSupported = Object.freeze(cleanSup.value);
    }

    let nextSupGen = defaultSupportedGeneratorVersions;
    if (hasOwn(rec, 'supportedGeneratorVersions') && rec.supportedGeneratorVersions !== undefined) {
      const sg = readDenseArray(
        rec.supportedGeneratorVersions,
        MAX_CAPABILITY_LIST_LENGTH,
        'invalid_supported',
        'array_too_long'
      );
      if (!sg.ok) return sg;
      nextSupGen = Object.freeze(sg.value);
    }

    const hostRegions = normalizeRegionList(
      hasOwn(rec, 'grantedRegions') ? rec.grantedRegions : undefined,
      wId.value
    );
    if (!hostRegions.ok) return hostRegions;

    const authPreview = resolveAuthSnapshot(rec);
    if (!authPreview.ok) return authPreview;

    const residentOpen = resident.prepareHostOpen({
      rawResidents: hasOwn(rec, 'residents') ? rec.residents : undefined,
      rawProtocolVersion: hasOwn(rec, 'protocolVersion') ? rec.protocolVersion : undefined,
      protoCapsInfo: nextHostProtoInfo,
      explicitCaps: nextExplicitCaps,
      supported: nextSupported,
    });
    if (!residentOpen.ok) return residentOpen;

    const alloc = allocateEpoch('adm_ep', explicitEp.value);
    if (!alloc.ok) return alloc;

    resetInternal(true, 'room_switch');
    role = 'host';
    phase = 'open';
    worldId = wId.value;
    roomId = rId.value;
    epoch = alloc.value;
    hostPeerId = hPeer.value;
    localPeerId = hPeer.value;
    localActorId = actorId;
    localPassportId = hPassport.value ?? null;
    hostWorldDescriptor = Object.freeze(nextWorldDesc);
    hostProtocolCapabilities = nextHostProtoCaps;
    roomSupported = nextSupported;
    roomSupportedGeneratorVersions = nextSupGen;
    localPlantDev = nextPlantDev;
    explicitlyDisabled = nextDisabled;
    explicitCapabilities = nextExplicitCaps;
    lastError = null;

    const authApplied = applyAuthFields(rec);
    if (!authApplied.ok) {
      resetInternal(false);
      return authApplied;
    }

    peers.set(hPeer.value, {
      peerId: hPeer.value,
      actorId,
      passportId: localPassportId,
      profileId: null,
      reconnectToken: null,
      connected: true,
      revoked: false,
      joinedEpoch: epoch,
      lastVerifiedEpoch: epoch,
      plantDevelopment: localPlantDev,
      grantedRegions: hostRegions.present ? hostRegions.map : null,
      targetZonePolicy: null,
      worldDescriptor: hostWorldDescriptor,
      disconnectedAtMs: null,
      reconnectExpiresAtMs: null,
    });

    resident.commitHostOpen(residentOpen.plan, {
      worldId,
      roomId,
      epoch,
      hostPeerId,
      hostActorId: actorId,
      hostPassportId: localPassportId,
    });

    if (rec.locked === true) {
      locked = true;
      agreement =
        localPlantDev !== null
          ? Object.freeze({
              worldId,
              roomId,
              epoch,
              version: localPlantDev.version,
              digest: localPlantDev.digest,
            })
          : null;
    }

    return Object.freeze({
      ok: true,
      role: 'host',
      worldId,
      roomId,
      epoch,
      locked,
      agreement,
    });
  }

  function lock() {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'host' || !roomId || !worldId || !epoch) {
      return fail('not_host_room');
    }
    if (locked) {
      return Object.freeze({
        ok: true,
        locked: true,
        enabled: agreement !== null,
        agreement,
        alreadyLocked: true,
      });
    }
    const check = evaluateAllPeersAgreement();
    locked = true;
    if (check.ok && localPlantDev !== null) {
      agreement = Object.freeze({
        worldId,
        roomId,
        epoch,
        version: localPlantDev.version,
        digest: localPlantDev.digest,
      });
      return Object.freeze({
        ok: true,
        locked: true,
        enabled: true,
        agreement,
      });
    }
    agreement = null;
    return Object.freeze({
      ok: true,
      locked: true,
      enabled: false,
      agreement: null,
      reason: check.reason,
    });
  }

  function beginClientJoin(raw) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    const scan = scanShallowRecord(raw, 'invalid_input');
    if (!scan.ok) return scan;
    const rec = scan.value;

    const rId = readRequiredId(rec, 'roomId', 'invalid_room_id');
    if (!rId.ok) return rId;
    const pId = readRequiredId(rec, 'peerId', 'invalid_peer_id');
    if (!pId.ok) return pId;
    const aId = readOptionalId(rec, 'actorId', 'invalid_actor_id');
    if (!aId.ok) return aId;
    const actorId = aId.value ?? `actor_${pId.value}`;
    if (isReservedActorId(actorId)) return fail('unauthorized_actor');
    const passId = readOptionalId(rec, 'passportId', 'invalid_passport_id');
    if (!passId.ok) return passId;
    const hPeer = readOptionalId(rec, 'hostPeerId', 'invalid_peer_id');
    if (!hPeer.ok) return hPeer;
    const wId = readOptionalId(rec, 'worldId', 'invalid_world_id');
    if (!wId.ok) return wId;

    if (
      hasOwn(rec, 'requireMatchingWorldId') &&
      rec.requireMatchingWorldId !== undefined &&
      typeof rec.requireMatchingWorldId !== 'boolean'
    ) {
      return fail('invalid_input');
    }

    let nextExplicitCaps = defaultExplicitCapabilities;
    if (hasOwn(rec, 'explicitCapabilities') && rec.explicitCapabilities !== undefined) {
      if (typeof rec.explicitCapabilities !== 'boolean') return fail('invalid_input');
      nextExplicitCaps = rec.explicitCapabilities;
    }

    const hasOverrideCaps =
      hasOwn(rec, 'plantDevelopment') ||
      hasOwn(rec, 'protocolCapabilities') ||
      hasOwn(rec, 'clientCapabilities') ||
      hasOwn(rec, 'explicitCapabilities');
    let nextPlantDev = defaultPlantDev;
    let nextDisabled = defaultExplicitlyDisabled;
    if (hasOverrideCaps) {
      const resolved = resolveLocalPlantDevConfig({
        plantDevelopment: hasOwn(rec, 'plantDevelopment')
          ? rec.plantDevelopment
          : defaultExplicitlyDisabled
            ? false
            : defaultPlantDev
              ? { version: defaultPlantDev.version, digest: defaultPlantDev.digest }
              : null,
        protocolCapabilities: hasOwn(rec, 'protocolCapabilities')
          ? rec.protocolCapabilities
          : undefined,
        clientCapabilities: hasOwn(rec, 'clientCapabilities') ? rec.clientCapabilities : undefined,
        explicitCapabilities: nextExplicitCaps,
      });
      if (!resolved.ok) return resolved;
      nextPlantDev = resolved.value;
      nextDisabled = resolved.disabled;
      nextExplicitCaps = resolved.explicit;
    }

    let nextClientProtoInfo = null;
    if (hasOwn(rec, 'protocolCapabilities') && rec.protocolCapabilities !== undefined) {
      const inspected = inspectProtocolCapabilities(rec.protocolCapabilities);
      if (!inspected.ok) return inspected;
      nextClientProtoInfo = inspected;
    }

    let nextClientSupported = defaultSupported;
    if (hasOwn(rec, 'supported') && rec.supported !== undefined) {
      const cleanSup = sanitizePlainValue(rec.supported, 0, new Set());
      if (!cleanSup.ok || !isPlainRecord(cleanSup.value)) {
        return fail(cleanSup.ok ? 'invalid_supported' : cleanSup.reason);
      }
      nextClientSupported = Object.freeze(cleanSup.value);
    }

    const residentClientOpen = resident.prepareClientOpen({
      rawResidents: hasOwn(rec, 'residents') ? rec.residents : undefined,
      rawProtocolVersion: hasOwn(rec, 'protocolVersion') ? rec.protocolVersion : undefined,
      protoCapsInfo: nextClientProtoInfo,
      explicitCaps: nextExplicitCaps,
      supported: nextClientSupported,
    });
    if (!residentClientOpen.ok) return residentClientOpen;

    resetInternal(true, 'room_switch');
    role = 'client';
    phase = 'joining';
    roomId = rId.value;
    worldId = wId.value ?? null;
    hostPeerId = hPeer.value ?? null;
    localPeerId = pId.value;
    localActorId = actorId;
    localPassportId = passId.value ?? null;
    roomSupported = nextClientSupported;
    localPlantDev = nextPlantDev;
    explicitlyDisabled = nextDisabled;
    explicitCapabilities = nextExplicitCaps;
    clientRequireMatchingWorldId = rec.requireMatchingWorldId === true && worldId !== null;
    clientLockedAgreement = null;
    resident.commitClientOpen(residentClientOpen.plan);
    lastError = null;

    return Object.freeze({
      ok: true,
      role: 'client',
      roomId,
      worldId,
      localPlantDevelopment: localPlantDev,
    });
  }

  function prepareJoin(raw) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'host' || !roomId || !worldId || !epoch) {
      return fail('not_host_room');
    }
    const scan = scanShallowRecord(raw, 'invalid_input');
    if (!scan.ok) return scan;
    const rec = scan.value;
    const recForged = checkForgedResidentFields(rec);
    if (!recForged.ok) return recForged;

    let handshakeOwn = null;
    if (hasOwn(rec, 'handshake') && rec.handshake !== undefined) {
      const hsScan = scanShallowRecord(rec.handshake, 'invalid_handshake');
      if (!hsScan.ok) return hsScan;
      const hsForged = checkForgedResidentFields(hsScan.value);
      if (!hsForged.ok) return hsForged;
      handshakeOwn = hsScan.value;
    }

    const pId = readRequiredId(rec, 'peerId', 'invalid_peer_id');
    if (!pId.ok) return pId;
    const aId = readRequiredId(rec, 'actorId', 'invalid_actor_id');
    if (!aId.ok) return aId;
    if (isReservedActorId(aId.value)) return fail('unauthorized_actor');

    const reqRoom = readOptionalId(rec, 'roomId', 'invalid_room_id');
    if (!reqRoom.ok) return reqRoom;
    if (reqRoom.present && reqRoom.value !== roomId) return fail('room_mismatch');

    const reqWorld = readOptionalId(rec, 'worldId', 'invalid_world_id');
    if (!reqWorld.ok) return reqWorld;
    if (reqWorld.present && reqWorld.value !== worldId) return fail('cross_world_identity');

    const reqEpoch = readOptionalId(rec, 'epoch', 'invalid_epoch');
    if (!reqEpoch.ok) return reqEpoch;
    if (reqEpoch.present && reqEpoch.value !== epoch) return fail('stale_epoch');

    const passId = readOptionalId(rec, 'passportId', 'invalid_passport_id');
    if (!passId.ok) return passId;
    const profId = readOptionalId(rec, 'profileId', 'invalid_profile_id');
    if (!profId.ok) return profId;
    const token = readOptionalId(rec, 'reconnectToken', 'invalid_reconnect_token');
    if (!token.ok) return token;

    if (pId.value === hostPeerId) return fail('peer_id_reserved');
    const existing = peers.get(pId.value) ?? null;
    if (existing && existing.actorId !== aId.value) return fail('actor_mismatch');
    for (const other of peers.values()) {
      if (other.peerId !== pId.value && other.actorId === aId.value) {
        return fail('actor_in_use');
      }
    }

    if (isRevoked(pId.value, passId.value ?? null, existing)) {
      return fail('access_revoked');
    }

    const nowRes = readNowMs(hasOwn(rec, 'nowMs') ? rec.nowMs : undefined);
    if (!nowRes.ok) return nowRes;

    const authRes = resolveAuthSnapshot(rec);
    if (!authRes.ok) return authRes;
    const auth = authRes.value;

    const zonePolicy = hasOwn(rec, 'targetZonePolicy') ? rec.targetZonePolicy : undefined;
    const outerCheck = evaluateOuterWorldGate(zonePolicy, passId.value ?? null, auth, nowRes.value);
    if (!outerCheck.ok) return outerCheck;

    const grantedRes = normalizeRegionList(
      hasOwn(rec, 'grantedRegions') ? rec.grantedRegions : undefined,
      worldId
    );
    if (!grantedRes.ok) return grantedRes;

    let activeRegionNorm = null;
    if (hasOwn(rec, 'activeRegion') && rec.activeRegion !== undefined) {
      activeRegionNorm = normalizeRegionToken(rec.activeRegion, worldId);
      if (!activeRegionNorm.ok) return activeRegionNorm;
      if (grantedRes.present && !grantedRes.map.has(activeRegionNorm.token)) {
        return fail('region_access_denied');
      }
    }

    if (checkRegionAccessFn) {
      if (grantedRes.present) {
        for (const rk of grantedRes.map.values()) {
          const check = invokeSyncBoolHook(
            checkRegionAccessFn,
            [pId.value, rk, { passportId: passId.value ?? null, nowMs: nowRes.value, mode: 'join' }],
            'region_access_denied'
          );
          if (!check.ok) return fail(check.reason);
          if (!check.allowed) return fail(check.reason || 'region_access_denied');
        }
      } else if (activeRegionNorm) {
        const check = invokeSyncBoolHook(
          checkRegionAccessFn,
          [
            pId.value,
            activeRegionNorm.key,
            { passportId: passId.value ?? null, nowMs: nowRes.value, mode: 'join' },
          ],
          'region_access_denied'
        );
        if (!check.ok) return fail(check.reason);
        if (!check.allowed) return fail(check.reason || 'region_access_denied');
      }
    }

    const isPlantDevLocked = locked && agreement !== null;
    const requiredPlantDev = isPlantDevLocked ? agreement : locked ? null : localPlantDev;

    const joinProtoInfo = inspectProtocolCapabilities(
      hasOwn(rec, 'protocolCapabilities') ? rec.protocolCapabilities : undefined
    );
    if (!joinProtoInfo.ok) {
      return fail(joinProtoInfo.reason, { decisionCode: 'POLICY_VIOLATION' });
    }
    const residentJoin = resident.evaluateHostJoin({
      protoCapsInfo: joinProtoInfo,
      primaryProtocolVersion: hasOwn(rec, 'protocolVersion') ? rec.protocolVersion : undefined,
      secondaryProtocolVersion:
        handshakeOwn && hasOwn(handshakeOwn, 'protocolVersion')
          ? handshakeOwn.protocolVersion
          : undefined,
      hasHandshakeEnvelope: handshakeOwn !== null,
      supportedOverride: hasOwn(rec, 'supported') ? rec.supported : roomSupported,
    });
    if (!residentJoin.ok) {
      return fail(residentJoin.reason, { decisionCode: 'POLICY_VIOLATION' });
    }

    const compat = reviewHandshakeCompatibility({
      mode: 'join',
      handshake: hasOwn(rec, 'handshake') ? rec.handshake : undefined,
      clientWorldDescriptor: hasOwn(rec, 'worldDescriptor') ? rec.worldDescriptor : undefined,
      hostWorldDescriptor,
      clientCapabilities: hasOwn(rec, 'clientCapabilities') ? rec.clientCapabilities : undefined,
      clientProtocolCapabilities: hasOwn(rec, 'protocolCapabilities')
        ? rec.protocolCapabilities
        : undefined,
      hostProtocolCapabilities,
      protocolVersion: hasOwn(rec, 'protocolVersion') ? rec.protocolVersion : undefined,
      plantDevelopment: requiredPlantDev
        ? {
            version: requiredPlantDev.version,
            digest: requiredPlantDev.digest,
            locked: isPlantDevLocked,
          }
        : null,
      plantDevelopmentLocked: isPlantDevLocked,
      supported: hasOwn(rec, 'supported') ? rec.supported : roomSupported,
      supportedGeneratorVersions: hasOwn(rec, 'supportedGeneratorVersions')
        ? rec.supportedGeneratorVersions
        : roomSupportedGeneratorVersions,
    });
    if (!compat.ok) {
      return fail(compat.reason, {
        decisionCode: compat.decisionCode,
        compatibility: compat.compatibility,
      });
    }

    const capturedEpoch = epoch;
    const capturedRoomId = roomId;
    const capturedWorldId = worldId;
    let state = 'pending';
    let cachedCommit = null;
    const savedRegions = grantedRes.present ? new Map(grantedRes.map) : null;
    let savedZonePolicy = null;
    if (zonePolicy !== undefined && zonePolicy !== null) {
      const zpClean = sanitizePlainValue(zonePolicy, 0, new Set());
      if (zpClean.ok && isPlainRecord(zpClean.value)) {
        savedZonePolicy = Object.freeze(zpClean.value);
      }
    }

    const commit = (commitOpts = {}) => {
      if (state === 'committed') return cachedCommit;
      if (state === 'cancelled') return fail('already_cancelled');
      if (disposed) {
        state = 'cancelled';
        return fail('disposed');
      }
      if (role !== 'host' || epoch !== capturedEpoch || roomId !== capturedRoomId || worldId !== capturedWorldId) {
        state = 'cancelled';
        return fail('stale_epoch');
      }
      let finalToken = token.value ?? existing?.reconnectToken ?? null;
      let finalRegions = savedRegions;
      if (commitOpts !== undefined) {
        const cScan = scanShallowRecord(commitOpts, 'invalid_input');
        if (!cScan.ok) return cScan;
        const ct = readOptionalId(cScan.value, 'reconnectToken', 'invalid_reconnect_token');
        if (!ct.ok) return ct;
        if (ct.present) finalToken = ct.value;
        if (hasOwn(cScan.value, 'grantedRegions') && cScan.value.grantedRegions !== undefined) {
          const cr = normalizeRegionList(cScan.value.grantedRegions, capturedWorldId);
          if (!cr.ok) return cr;
          finalRegions = cr.map;
        }
      }

      if (isRevoked(pId.value, passId.value ?? null, peers.get(pId.value))) {
        state = 'cancelled';
        return fail('access_revoked');
      }
      const curExisting = peers.get(pId.value) ?? null;
      if (curExisting && curExisting.actorId !== aId.value) {
        state = 'cancelled';
        return fail('actor_mismatch');
      }
      for (const other of peers.values()) {
        if (other.peerId !== pId.value && other.actorId === aId.value) {
          state = 'cancelled';
          return fail('actor_in_use');
        }
      }
      if (locked && agreement !== null && !samePlantDev(compat.clientPlantDevelopment, agreement)) {
        state = 'cancelled';
        return fail('agreement_locked_mismatch');
      }

      const record = {
        peerId: pId.value,
        actorId: aId.value,
        passportId: passId.value ?? null,
        profileId: profId.value ?? null,
        reconnectToken: finalToken,
        connected: true,
        revoked: false,
        joinedEpoch: capturedEpoch,
        lastVerifiedEpoch: capturedEpoch,
        plantDevelopment: compat.clientPlantDevelopment,
        grantedRegions: finalRegions ? new Map(finalRegions) : null,
        targetZonePolicy: savedZonePolicy,
        worldDescriptor: compat.worldSnapshot ?? null,
        disconnectedAtMs: null,
        reconnectExpiresAtMs: null,
      };
      if (curExisting) {
        resident.invalidatePeer(pId.value, {
          reason: 'renegotiating',
          worldId: capturedWorldId,
          roomId: capturedRoomId,
          epoch: capturedEpoch,
          requireRenegotiation: false,
        });
      }
      peers.set(pId.value, record);
      resident.commitHostJoin(residentJoin.plan, {
        peerId: pId.value,
        actorId: aId.value,
        passportId: passId.value ?? null,
        worldId: capturedWorldId,
        roomId: capturedRoomId,
        epoch: capturedEpoch,
      });
      state = 'committed';
      cachedCommit = Object.freeze({
        ok: true,
        committed: true,
        peer: projectPeer(record),
        agreement,
      });
      return cachedCommit;
    };

    const cancel = () => {
      if (state === 'committed') return fail('already_committed');
      state = 'cancelled';
      return Object.freeze({ ok: true, cancelled: true });
    };

    return Object.freeze({
      ok: true,
      peerId: pId.value,
      actorId: aId.value,
      epoch: capturedEpoch,
      compatibility: compat.compatibility,
      plantDevelopment: compat.clientPlantDevelopment,
      agreed:
        compat.clientPlantDevelopment !== null &&
        requiredPlantDev !== null &&
        samePlantDev(compat.clientPlantDevelopment, requiredPlantDev),
      commit,
      cancel,
    });
  }

  function markDisconnected(peerId, opts = {}) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'host') return fail('not_host_room');
    if (!isNonEmptyTrimmed(peerId)) return fail('invalid_peer_id');
    const scan = opts === undefined ? { ok: true, value: Object.create(null) } : scanShallowRecord(opts, 'invalid_input');
    if (!scan.ok) return scan;
    const rec = scan.value;

    if (hasOwn(rec, 'preserveSession') && rec.preserveSession !== undefined && typeof rec.preserveSession !== 'boolean') {
      return fail('invalid_input');
    }
    const preserveSession = rec.preserveSession !== false;
    if (!preserveSession) {
      return removePeer(peerId, { reason: 'leave' });
    }
    if (peerId === hostPeerId) return fail('cannot_disconnect_host');
    const peer = peers.get(peerId);
    if (!peer) return fail('unknown_peer');

    const nowRes = readNowMs(hasOwn(rec, 'nowMs') ? rec.nowMs : undefined);
    if (!nowRes.ok) return nowRes;

    let expiresAtMs = null;
    if (hasOwn(rec, 'reconnectTtlMs') && rec.reconnectTtlMs !== undefined && rec.reconnectTtlMs !== null) {
      if (typeof rec.reconnectTtlMs !== 'number' || !Number.isFinite(rec.reconnectTtlMs) || rec.reconnectTtlMs < 0) {
        return fail('invalid_ttl');
      }
      expiresAtMs = nowRes.value + rec.reconnectTtlMs;
    }

    let releasedLease = false;
    if (peer.connected) {
      peer.connected = false;
      peer.disconnectedAtMs = nowRes.value;
      resident.invalidatePeer(peerId, {
        reason: 'peer_disconnected',
        worldId,
        roomId,
        epoch,
        requireRenegotiation: false,
      });
      releasedLease = safeReleaseLease(peer.actorId, 'disconnect');
    }
    if (expiresAtMs !== null) {
      peer.reconnectExpiresAtMs = expiresAtMs;
    }

    return Object.freeze({
      ok: true,
      peerId,
      actorId: peer.actorId,
      connected: false,
      preserved: true,
      releasedLease,
    });
  }

  function removePeer(peerId, opts = {}) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'host') return fail('not_host_room');
    if (!isNonEmptyTrimmed(peerId)) return fail('invalid_peer_id');
    if (peerId === hostPeerId) return fail('cannot_remove_host');
    const scan = opts === undefined ? { ok: true, value: Object.create(null) } : scanShallowRecord(opts, 'invalid_input');
    if (!scan.ok) return scan;
    const reason = isNonEmptyTrimmed(scan.value.reason) ? scan.value.reason : 'leave';
    const peer = peers.get(peerId);
    if (!peer) return fail('unknown_peer');

    let releasedLease = false;
    const wasConnected = peer.connected;
    peer.connected = false;
    resident.invalidatePeer(peerId, {
      reason: 'peer_removed',
      worldId,
      roomId,
      epoch,
      requireRenegotiation: false,
    });
    if (wasConnected) {
      releasedLease = safeReleaseLease(peer.actorId, reason);
    }
    peers.delete(peerId);
    resident.deletePeer(peerId);
    return Object.freeze({
      ok: true,
      peerId,
      actorId: peer.actorId,
      removed: true,
      releasedLease,
    });
  }

  function revoke(raw) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'host') return fail('not_host_room');
    const scan = scanShallowRecord(raw, 'invalid_input');
    if (!scan.ok) return scan;
    const rec = scan.value;

    const reqWorld = readOptionalId(rec, 'worldId', 'invalid_world_id');
    if (!reqWorld.ok) return reqWorld;
    if (reqWorld.present && reqWorld.value !== worldId) return fail('cross_world_identity');

    const pId = readOptionalId(rec, 'peerId', 'invalid_peer_id');
    if (!pId.ok) return pId;
    const passId = readOptionalId(rec, 'passportId', 'invalid_passport_id');
    if (!passId.ok) return passId;
    if (!pId.value && !passId.value) return fail('missing_revocation_target');
    if (pId.value === hostPeerId) return fail('cannot_revoke_host');

    if (pId.value) revokedPeerIds.add(pId.value);
    if (passId.value) revokedPassportIds.add(passId.value);

    const affected = [];
    let releasedLease = false;
    for (const peer of peers.values()) {
      if (peer.peerId === hostPeerId) continue;
      const matchesPeer = pId.value && peer.peerId === pId.value;
      const matchesPassport = passId.value && peer.passportId === passId.value;
      if (matchesPeer || matchesPassport) {
        peer.revoked = true;
        const wasConnected = peer.connected;
        peer.connected = false;
        resident.invalidatePeer(peer.peerId, {
          reason: 'access_revoked',
          worldId,
          roomId,
          epoch,
          requireRenegotiation: true,
        });
        if (wasConnected) {
          if (safeReleaseLease(peer.actorId, 'disconnect')) {
            releasedLease = true;
          }
        }
        affected.push(peer.peerId);
      }
    }
    affected.sort(compareCodePoint);
    return Object.freeze({
      ok: true,
      revokedPeerIds: Object.freeze(affected),
      releasedLease,
    });
  }

  function updatePeerRegions(peerId, grantedRegions) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'host' || !worldId) return fail('not_host_room');
    if (!isNonEmptyTrimmed(peerId)) return fail('invalid_peer_id');
    const peer = peers.get(peerId);
    if (!peer) return fail('unknown_peer');
    if (grantedRegions === null) {
      peer.grantedRegions = null;
      return Object.freeze({ ok: true, peerId, grantedRegions: null });
    }
    const norm = normalizeRegionList(grantedRegions, worldId);
    if (!norm.ok) return norm;
    peer.grantedRegions = norm.map;
    return Object.freeze({
      ok: true,
      peerId,
      grantedRegions: Object.freeze(Array.from(norm.map.keys()).sort(compareCodePoint)),
    });
  }

  function updateAuthorization(raw) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'host') return fail('not_host_room');
    const scan = scanShallowRecord(raw, 'invalid_authorization');
    if (!scan.ok) return scan;
    const applied = applyAuthFields(scan.value);
    if (!applied.ok) return applied;
    return Object.freeze({ ok: true });
  }

  function prepareReconnect(raw) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'host' || !roomId || !worldId || !epoch) {
      return fail('not_host_room');
    }
    const scan = scanShallowRecord(raw, 'invalid_input');
    if (!scan.ok) return scan;
    const rec = scan.value;
    const recForged = checkForgedResidentFields(rec);
    if (!recForged.ok) return recForged;

    let pktOwn = Object.create(null);
    if (hasOwn(rec, 'packet') && rec.packet !== undefined) {
      const ps = scanShallowRecord(rec.packet, 'invalid_packet');
      if (!ps.ok) return ps;
      const pktForged = checkForgedResidentFields(ps.value);
      if (!pktForged.ok) return pktForged;
      pktOwn = ps.value;
    }

    const pick = (key) =>
      hasOwn(rec, key) && rec[key] !== undefined
        ? rec[key]
        : hasOwn(pktOwn, key) && pktOwn[key] !== undefined
          ? pktOwn[key]
          : undefined;

    const rawPeerId = pick('peerId');
    if (!isNonEmptyTrimmed(rawPeerId) || DANGEROUS_KEYS.has(rawPeerId)) {
      return fail('invalid_peer_id');
    }
    const peerId = rawPeerId;

    const rawRoomId = pick('roomId');
    if (rawRoomId !== undefined && rawRoomId !== roomId) return fail('room_mismatch');

    const rawEpoch = pick('epoch');
    if (rawEpoch !== undefined && rawEpoch !== epoch) return fail('stale_epoch');

    const rawWorldId = pick('worldId');
    if (rawWorldId !== undefined && rawWorldId !== worldId) return fail('cross_world_identity');

    const rawWorldDesc = pick('worldDescriptor');
    let explicitWorldDesc = undefined;
    if (rawWorldDesc !== undefined) {
      const wdScan = scanShallowRecord(rawWorldDesc, 'invalid_world');
      if (!wdScan.ok) return wdScan;
      if (hasOwn(wdScan.value, 'worldId') && wdScan.value.worldId !== undefined && wdScan.value.worldId !== worldId) {
        return fail('cross_world_identity');
      }
      explicitWorldDesc = rawWorldDesc;
    }

    if (peerId === hostPeerId) return fail('peer_id_reserved');
    const peer = peers.get(peerId);
    if (!peer) return fail('unknown_peer');

    const rawToken = pick('reconnectToken');
    if (peer.reconnectToken !== null) {
      if (typeof rawToken !== 'string' || rawToken !== peer.reconnectToken) {
        return fail('invalid_reconnect_token');
      }
    } else if (rawToken !== undefined && rawToken !== null && typeof rawToken !== 'string') {
      return fail('invalid_reconnect_token');
    }

    const rawActorId = pick('actorId');
    if (rawActorId !== undefined && rawActorId !== peer.actorId) {
      return fail('actor_mismatch');
    }

    const hasIncomingPassport =
      (hasOwn(rec, 'passportId') && rec.passportId !== undefined) ||
      (hasOwn(pktOwn, 'passportId') && pktOwn.passportId !== undefined);
    const rawPassportId = pick('passportId');
    if (peer.passportId !== null) {
      if (rawPassportId !== peer.passportId) {
        return fail('passport_mismatch');
      }
    } else if (hasIncomingPassport && rawPassportId !== null && rawPassportId !== peer.passportId) {
      return fail('passport_mismatch');
    }

    const rawProfileId = pick('profileId');
    if (peer.profileId !== null && rawProfileId !== undefined && rawProfileId !== peer.profileId) {
      return fail('profile_mismatch');
    }

    const nowRes = readNowMs(hasOwn(rec, 'nowMs') ? rec.nowMs : undefined);
    if (!nowRes.ok) return nowRes;

    if (peer.reconnectExpiresAtMs !== null && nowRes.value > peer.reconnectExpiresAtMs) {
      return fail('reconnect_expired');
    }

    if (isRevoked(peerId, peer.passportId, peer)) {
      return fail('access_revoked');
    }

    if (peer.joinedEpoch !== epoch) {
      return fail('stale_epoch');
    }

    const authRes = resolveAuthSnapshot(rec);
    if (!authRes.ok) return authRes;
    const auth = authRes.value;

    const zonePolicy = hasOwn(rec, 'targetZonePolicy')
      ? rec.targetZonePolicy
      : peer.targetZonePolicy;
    const outerCheck = evaluateOuterWorldGate(zonePolicy, peer.passportId, auth, nowRes.value);
    if (!outerCheck.ok) return outerCheck;

    const nextGrantedRes = normalizeRegionList(
      hasOwn(rec, 'grantedRegions') ? rec.grantedRegions : undefined,
      worldId
    );
    if (!nextGrantedRes.ok) return nextGrantedRes;
    const effectiveGranted = nextGrantedRes.present ? nextGrantedRes.map : peer.grantedRegions;

    const reqRegionsRes = normalizeRegionList(
      hasOwn(rec, 'requestedRegions') ? rec.requestedRegions : undefined,
      worldId
    );
    if (!reqRegionsRes.ok) return reqRegionsRes;

    let activeRegionNorm = null;
    if (hasOwn(rec, 'activeRegion') && rec.activeRegion !== undefined) {
      activeRegionNorm = normalizeRegionToken(rec.activeRegion, worldId);
      if (!activeRegionNorm.ok) return activeRegionNorm;
      if (effectiveGranted !== null && !effectiveGranted.has(activeRegionNorm.token)) {
        return fail('region_access_denied');
      }
    }

    if (reqRegionsRes.present && effectiveGranted !== null) {
      for (const tok of reqRegionsRes.map.keys()) {
        if (!effectiveGranted.has(tok)) {
          return fail('region_access_denied');
        }
      }
    }

    const survivingRegions = effectiveGranted !== null ? new Map() : null;
    if (checkRegionAccessFn) {
      if (effectiveGranted !== null) {
        for (const [tok, rk] of effectiveGranted.entries()) {
          const check = invokeSyncBoolHook(
            checkRegionAccessFn,
            [peerId, rk, { passportId: peer.passportId, nowMs: nowRes.value, mode: 'reconnect' }],
            'region_access_denied'
          );
          if (!check.ok) return fail(check.reason);
          if (check.allowed) {
            survivingRegions.set(tok, rk);
          }
        }
        if (activeRegionNorm && !survivingRegions.has(activeRegionNorm.token)) {
          return fail('region_access_denied');
        }
        if (reqRegionsRes.present) {
          for (const tok of reqRegionsRes.map.keys()) {
            if (!survivingRegions.has(tok)) return fail('region_access_denied');
          }
        }
        if (effectiveGranted.size > 0 && survivingRegions.size === 0) {
          return fail('region_access_denied');
        }
      } else {
        const toCheck = [];
        if (activeRegionNorm) toCheck.push(activeRegionNorm.key);
        if (reqRegionsRes.present) {
          for (const rk of reqRegionsRes.map.values()) toCheck.push(rk);
        }
        for (let i = 0; i < toCheck.length; i += 1) {
          const check = invokeSyncBoolHook(
            checkRegionAccessFn,
            [peerId, toCheck[i], { passportId: peer.passportId, nowMs: nowRes.value, mode: 'reconnect' }],
            'region_access_denied'
          );
          if (!check.ok) return fail(check.reason);
          if (!check.allowed) return fail(check.reason || 'region_access_denied');
        }
      }
    } else if (effectiveGranted !== null) {
      for (const [tok, rk] of effectiveGranted.entries()) {
        survivingRegions.set(tok, rk);
      }
    }

    const isPlantDevLocked = locked && agreement !== null;
    const requiredPlantDev = isPlantDevLocked ? agreement : locked ? null : localPlantDev;
    const worldForReview = explicitWorldDesc ?? (peer.worldDescriptor ? { ...peer.worldDescriptor } : undefined);

    const reconnProtoVer = resident.resolveProtocolVersionPair(
      hasOwn(rec, 'protocolVersion') ? rec.protocolVersion : undefined,
      hasOwn(pktOwn, 'protocolVersion') ? pktOwn.protocolVersion : undefined
    );
    if (!reconnProtoVer.ok) {
      resident.invalidatePeer(peerId, {
        reason: reconnProtoVer.reason,
        worldId,
        roomId,
        epoch,
        requireRenegotiation: true,
      });
      return fail(reconnProtoVer.reason, { decisionCode: 'POLICY_VIOLATION' });
    }

    const compat = reviewHandshakeCompatibility({
      mode: 'reconnect',
      clientWorldDescriptor: worldForReview,
      hostWorldDescriptor,
      clientCapabilities: pick('clientCapabilities'),
      clientProtocolCapabilities: pick('protocolCapabilities'),
      hostProtocolCapabilities,
      protocolVersion: reconnProtoVer.value,
      plantDevelopment: requiredPlantDev
        ? {
            version: requiredPlantDev.version,
            digest: requiredPlantDev.digest,
            locked: isPlantDevLocked,
          }
        : null,
      plantDevelopmentLocked: isPlantDevLocked,
      supported: hasOwn(rec, 'supported') ? rec.supported : roomSupported,
      supportedGeneratorVersions: hasOwn(rec, 'supportedGeneratorVersions')
        ? rec.supportedGeneratorVersions
        : roomSupportedGeneratorVersions,
    });
    if (!compat.ok) {
      resident.invalidatePeer(peerId, {
        reason: compat.reason,
        worldId,
        roomId,
        epoch,
        requireRenegotiation: true,
      });
      return fail(compat.reason, {
        decisionCode: compat.decisionCode,
        compatibility: compat.compatibility,
      });
    }

    const explicitKind = hasOwn(rec, 'kind') && rec.kind !== undefined ? rec.kind : undefined;
    if (explicitKind !== undefined && explicitKind !== 'catchup' && explicitKind !== 'rejoin') {
      return fail('invalid_reconnect_kind');
    }
    const isBarrierHint = Boolean(
      explicitKind === 'catchup' ||
        pick('rebuildWorldEffects') === true ||
        pick('snapshotBarrier') === true ||
        pick('catchupOnly') === true
    );
    if (explicitKind === 'catchup' && !peer.connected) {
      return fail('peer_disconnected');
    }
    const resolvedKind = explicitKind === 'rejoin' ? 'rejoin' : isBarrierHint && peer.connected ? 'catchup' : 'rejoin';

    const reconnProtoInfo = inspectProtocolCapabilities(pick('protocolCapabilities'));
    if (!reconnProtoInfo.ok) {
      return fail(reconnProtoInfo.reason, { decisionCode: 'POLICY_VIOLATION' });
    }
    const residentReconn = resident.evaluateHostReconnect({
      peerId,
      kind: resolvedKind,
      protoCapsInfo: reconnProtoInfo,
      protocolVersion: reconnProtoVer.value,
      worldId,
      roomId,
      epoch,
      supportedOverride: hasOwn(rec, 'supported') ? rec.supported : roomSupported,
    });
    if (!residentReconn.ok) {
      return fail(residentReconn.reason, { decisionCode: 'POLICY_VIOLATION' });
    }

    const capturedEpoch = epoch;
    const capturedRoomId = roomId;
    const capturedWorldId = worldId;
    const frozenRegions = survivingRegions
      ? Object.freeze(Array.from(survivingRegions.keys()).sort(compareCodePoint))
      : null;
    let state = 'pending';
    let cachedCommit = null;

    const commit = () => {
      if (state === 'committed') return cachedCommit;
      if (state === 'cancelled') return fail('already_cancelled');
      if (disposed) {
        state = 'cancelled';
        return fail('disposed');
      }
      if (role !== 'host' || epoch !== capturedEpoch || roomId !== capturedRoomId || worldId !== capturedWorldId) {
        state = 'cancelled';
        return fail('stale_epoch');
      }
      const livePeer = peers.get(peerId);
      if (!livePeer || livePeer.joinedEpoch !== capturedEpoch) {
        state = 'cancelled';
        return fail('unknown_peer');
      }
      if (isRevoked(peerId, livePeer.passportId, livePeer)) {
        state = 'cancelled';
        return fail('access_revoked');
      }
      if (locked && agreement !== null && !samePlantDev(compat.clientPlantDevelopment, agreement)) {
        state = 'cancelled';
        return fail('agreement_locked_mismatch');
      }
      if (resolvedKind === 'catchup' && !livePeer.connected) {
        state = 'cancelled';
        return fail('peer_disconnected');
      }
      const resCommit = resident.commitHostReconnect(residentReconn.plan, {
        peerId,
        actorId: livePeer.actorId,
        passportId: livePeer.passportId,
        worldId: capturedWorldId,
        roomId: capturedRoomId,
        epoch: capturedEpoch,
      });
      if (!resCommit.ok) {
        state = 'cancelled';
        return resCommit;
      }

      let releasedLease = false;
      if (resolvedKind === 'rejoin') {
        if (livePeer.connected) {
          // Unannounced transport reconnect while host still held peer connected:
          // evict stale lease so prior occupancy never survives across reconnect.
          releasedLease = safeReleaseLease(livePeer.actorId, 'disconnect');
        }
        livePeer.connected = true;
        livePeer.disconnectedAtMs = null;
        livePeer.reconnectExpiresAtMs = null;
        livePeer.plantDevelopment = compat.clientPlantDevelopment;
      }
      livePeer.lastVerifiedEpoch = capturedEpoch;
      livePeer.grantedRegions = survivingRegions ? new Map(survivingRegions) : null;
      if (compat.worldSnapshot) {
        livePeer.worldDescriptor = compat.worldSnapshot;
      }

      state = 'committed';
      cachedCommit = Object.freeze({
        ok: true,
        committed: true,
        kind: resolvedKind,
        peerId,
        actorId: livePeer.actorId,
        epoch: capturedEpoch,
        releasedLease,
        grantedRegions: frozenRegions,
        agreement,
      });
      return cachedCommit;
    };

    const cancel = () => {
      if (state === 'committed') return fail('already_committed');
      state = 'cancelled';
      return Object.freeze({ ok: true, cancelled: true });
    };

    return Object.freeze({
      ok: true,
      kind: resolvedKind,
      peerId,
      actorId: peer.actorId,
      epoch: capturedEpoch,
      compatibility: compat.compatibility,
      plantDevelopment: compat.clientPlantDevelopment,
      grantedRegions: frozenRegions,
      agreement,
      commit,
      cancel,
    });
  }

  function prepareCatchup(raw) {
    const scan = scanShallowRecord(raw, 'invalid_input');
    if (!scan.ok) return scan;
    return prepareReconnect({ ...scan.value, kind: 'catchup' });
  }

  function prepareClientBundle(raw, mode) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'client' || !roomId) return fail('not_client_room');
    if (mode === 'join' && phase !== 'joining') return fail('invalid_phase');
    if (mode === 'reconnect' && phase !== 'connected' && phase !== 'reconnecting') {
      return fail('not_connected');
    }
    const scan = scanShallowRecord(raw, 'invalid_input');
    if (!scan.ok) return scan;
    const rec = scan.value;
    const recForged = checkForgedResidentFields(rec);
    if (!recForged.ok) return recForged;

    let pktOwn = Object.create(null);
    if (hasOwn(rec, 'packet') && rec.packet !== undefined) {
      const ps = scanShallowRecord(rec.packet, 'invalid_packet');
      if (!ps.ok) return ps;
      const pktForged = checkForgedResidentFields(ps.value);
      if (!pktForged.ok) return pktForged;
      pktOwn = ps.value;
    }

    const pick = (key) =>
      hasOwn(rec, key) && rec[key] !== undefined
        ? rec[key]
        : hasOwn(pktOwn, key) && pktOwn[key] !== undefined
          ? pktOwn[key]
          : undefined;

    const rawRoomId = pick('roomId');
    if (rawRoomId !== roomId) return fail('room_mismatch');

    const rawHostPeerId = pick('hostPeerId');
    if (rawHostPeerId !== undefined && !isNonEmptyTrimmed(rawHostPeerId)) {
      return fail('invalid_peer_id');
    }
    if (hostPeerId !== null && rawHostPeerId !== undefined && rawHostPeerId !== hostPeerId) {
      return fail('host_mismatch');
    }

    const rawWorldDesc = pick('worldDescriptor');
    let descWorldId = null;
    if (rawWorldDesc !== undefined) {
      const wdScan = scanShallowRecord(rawWorldDesc, 'invalid_world');
      if (!wdScan.ok) return wdScan;
      if (hasOwn(wdScan.value, 'worldId') && wdScan.value.worldId !== undefined) {
        if (!isNonEmptyTrimmed(wdScan.value.worldId)) return fail('invalid_world_id');
        descWorldId = wdScan.value.worldId;
      }
    }
    const rawWorldId = pick('worldId');
    if (rawWorldId !== undefined && !isNonEmptyTrimmed(rawWorldId)) {
      return fail('invalid_world_id');
    }
    const incomingWorldId = rawWorldId ?? descWorldId ?? (mode === 'reconnect' ? worldId : null);
    if (!incomingWorldId) return fail('missing_world_id');
    if (rawWorldId !== undefined && descWorldId !== null && rawWorldId !== descWorldId) {
      return fail('cross_world_identity');
    }
    if (mode === 'join') {
      if (clientRequireMatchingWorldId && worldId !== null && incomingWorldId !== worldId) {
        return fail('cross_world_identity');
      }
    } else if (worldId !== null && incomingWorldId !== worldId) {
      return fail('cross_world_identity');
    }

    const rawEpoch = pick('epoch');
    if (rawEpoch !== undefined && rawEpoch !== null && !isNonEmptyTrimmed(rawEpoch)) {
      return fail('invalid_epoch');
    }
    if (mode === 'reconnect' && epoch !== null && rawEpoch !== undefined && rawEpoch !== epoch) {
      return fail('stale_epoch');
    }
    if (mode === 'join' && rawEpoch !== undefined && rawEpoch !== null && seenEpochs.has(rawEpoch)) {
      return fail('stale_epoch');
    }

    const hostProto = inspectProtocolCapabilities(pick('protocolCapabilities'));
    if (!hostProto.ok) return hostProto;
    const hostPlantDev = hostProto.plantDev;

    const bundleProtoVer = resident.resolveProtocolVersionPair(
      hasOwn(rec, 'protocolVersion') ? rec.protocolVersion : undefined,
      hasOwn(pktOwn, 'protocolVersion') ? pktOwn.protocolVersion : undefined
    );
    if (!bundleProtoVer.ok) return bundleProtoVer;

    if (mode === 'reconnect' && clientLockedAgreement !== null) {
      if (!samePlantDev(hostPlantDev, clientLockedAgreement)) {
        return fail('plant_dev_agreement_drift');
      }
    }

    if (hostPlantDev !== null) {
      const compat = reviewSeed({
        mode,
        world: {
          legacySource: 'world_descriptor',
          ...(hostProto.wireVersion !== undefined ? { wireVersion: hostProto.wireVersion } : {}),
        },
        requirements: [
          {
            id: PLANT_DEV_ID,
            version: hostPlantDev.version,
            digest: hostPlantDev.digest,
            optional: false,
            kind: 'gameplay',
          },
        ],
        available:
          !explicitlyDisabled && localPlantDev !== null
            ? [
                {
                  id: PLANT_DEV_ID,
                  version: localPlantDev.version,
                  digest: localPlantDev.digest,
                  kind: 'gameplay',
                },
              ]
            : [],
      });
      if (!compat.ok) {
        return fail(compat.reason || 'incompatible', { compatibility: compat });
      }
    }

    const residentBundle = resident.evaluateClientBundle({
      mode,
      hostProto,
      protocolVersion: bundleProtoVer.value,
      worldId: incomingWorldId,
      roomId,
      epoch: rawEpoch ?? epoch,
    });
    if (!residentBundle.ok) return residentBundle;

    const capturedRoomId = roomId;
    const capturedPeerId = localPeerId;
    let state = 'pending';
    let cachedCommit = null;

    const commit = () => {
      if (state === 'committed') return cachedCommit;
      if (state === 'cancelled') return fail('already_cancelled');
      if (disposed) {
        state = 'cancelled';
        return fail('disposed');
      }
      if (role !== 'client' || roomId !== capturedRoomId || localPeerId !== capturedPeerId) {
        state = 'cancelled';
        return fail('stale_epoch');
      }
      let nextEpoch = epoch;
      if (mode === 'join') {
        const alloc = allocateEpoch('adm_cli', rawEpoch ?? undefined);
        if (!alloc.ok) {
          state = 'cancelled';
          return alloc;
        }
        nextEpoch = alloc.value;
      } else if (nextEpoch === null) {
        const alloc = allocateEpoch('adm_cli', rawEpoch ?? undefined);
        if (!alloc.ok) {
          state = 'cancelled';
          return alloc;
        }
        nextEpoch = alloc.value;
      }

      const nextHostPeerId = rawHostPeerId !== undefined ? rawHostPeerId : hostPeerId;
      const resBundleCommit = resident.commitClientBundle(residentBundle.plan, {
        worldId: incomingWorldId,
        roomId,
        epoch: nextEpoch,
        hostPeerId: nextHostPeerId,
        localPeerId,
        localActorId,
        localPassportId,
      });
      if (!resBundleCommit.ok) {
        state = 'cancelled';
        return resBundleCommit;
      }

      worldId = incomingWorldId;
      epoch = nextEpoch;
      hostPeerId = nextHostPeerId;
      phase = 'connected';

      if (hostPlantDev !== null) {
        const nextAgr = Object.freeze({
          worldId,
          roomId,
          epoch,
          version: hostPlantDev.version,
          digest: hostPlantDev.digest,
        });
        agreement = nextAgr;
        clientLockedAgreement = nextAgr;
        locked = true;
      } else if (mode === 'reconnect' && clientLockedAgreement !== null) {
        agreement = clientLockedAgreement;
        locked = true;
      } else {
        agreement = null;
        if (mode === 'join') locked = false;
      }

      state = 'committed';
      cachedCommit = Object.freeze({
        ok: true,
        committed: true,
        worldId,
        roomId,
        epoch,
        locked,
        agreement,
      });
      return cachedCommit;
    };

    const cancel = () => {
      if (state === 'committed') return fail('already_committed');
      state = 'cancelled';
      return Object.freeze({ ok: true, cancelled: true });
    };

    const previewEpoch = rawEpoch ?? epoch;
    const previewAgreement =
      hostPlantDev !== null && previewEpoch !== null
        ? Object.freeze({
            worldId: incomingWorldId,
            roomId,
            epoch: previewEpoch,
            version: hostPlantDev.version,
            digest: hostPlantDev.digest,
          })
        : null;

    return Object.freeze({
      ok: true,
      worldId: incomingWorldId,
      roomId,
      epoch: previewEpoch,
      agreement: previewAgreement,
      locked: hostPlantDev !== null || clientLockedAgreement !== null,
      commit,
      cancel,
    });
  }

  function markClientDisconnected() {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'client' || !roomId) return fail('not_client_room');
    phase = 'reconnecting';
    agreement = null;
    resident.invalidateAll({
      reason: 'client_disconnected',
      worldId,
      roomId,
      epoch,
      requireRenegotiation: false,
    });
    return Object.freeze({ ok: true, phase });
  }

  function observeHostCapabilities(raw) {
    const healthy = ensureHealthy();
    if (!healthy.ok) return healthy;
    if (role !== 'client' || phase !== 'connected' || !roomId || !worldId || !epoch) {
      return fail('not_connected');
    }
    const scan = scanShallowRecord(raw, 'invalid_input');
    if (!scan.ok) return scan;
    const rec = scan.value;
    const recForged = checkForgedResidentFields(rec);
    if (!recForged.ok) return recForged;

    if (hasOwn(rec, 'roomId') && rec.roomId !== undefined && rec.roomId !== roomId) {
      return fail('room_mismatch');
    }
    if (hasOwn(rec, 'worldId') && rec.worldId !== undefined && rec.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    if (hasOwn(rec, 'epoch') && rec.epoch !== undefined && rec.epoch !== epoch) {
      return fail('stale_epoch');
    }
    if (hasOwn(rec, 'hostPeerId') && rec.hostPeerId !== undefined && hostPeerId !== null && rec.hostPeerId !== hostPeerId) {
      return fail('host_mismatch');
    }
    const hostProto = inspectProtocolCapabilities(
      hasOwn(rec, 'protocolCapabilities') ? rec.protocolCapabilities : undefined
    );
    if (!hostProto.ok) return hostProto;
    const hostPlantDev = hostProto.plantDev;

    if (locked && agreement !== null) {
      if (!samePlantDev(hostPlantDev, agreement)) {
        return fail('plant_dev_agreement_drift');
      }
      const residentObsLocked = resident.observeHostCapabilities({
        hostProto,
        protocolVersion: hasOwn(rec, 'protocolVersion') ? rec.protocolVersion : undefined,
        worldId,
        roomId,
        epoch,
      });
      if (!residentObsLocked.ok) return residentObsLocked;
      return Object.freeze({ ok: true, agreement });
    }
    if (hostPlantDev !== null) {
      if (explicitlyDisabled || localPlantDev === null) {
        return fail('missing_dependency');
      }
      if (localPlantDev.version !== hostPlantDev.version) {
        return fail('version_mismatch');
      }
      if (localPlantDev.digest !== hostPlantDev.digest) {
        return fail('digest_mismatch');
      }
    }
    const residentObs = resident.observeHostCapabilities({
      hostProto,
      protocolVersion: hasOwn(rec, 'protocolVersion') ? rec.protocolVersion : undefined,
      worldId,
      roomId,
      epoch,
    });
    if (!residentObs.ok) return residentObs;
    if (hostPlantDev !== null) {
      agreement = Object.freeze({
        worldId,
        roomId,
        epoch,
        version: hostPlantDev.version,
        digest: hostPlantDev.digest,
      });
      clientLockedAgreement = agreement;
      locked = true;
    }
    return Object.freeze({ ok: true, agreement });
  }

  function canDeliverToPeer(peerId, scope = undefined) {
    if (disposed) return fail('disposed');
    if (configError) return fail(configError);
    if (role !== 'host' || !roomId || !worldId || !epoch) return fail('not_host_room');
    if (!isNonEmptyTrimmed(peerId)) return fail('invalid_peer_id');

    let regionScope = undefined;
    if (scope !== undefined) {
      const scan = scanShallowRecord(scope, 'invalid_scope');
      if (!scan.ok) return scan;
      const s = scan.value;
      if (hasOwn(s, 'roomId') && s.roomId !== undefined && s.roomId !== roomId) {
        return fail('room_mismatch');
      }
      if (hasOwn(s, 'worldId') && s.worldId !== undefined && s.worldId !== worldId) {
        return fail('cross_world_identity');
      }
      if (hasOwn(s, 'epoch') && s.epoch !== undefined && s.epoch !== epoch) {
        return fail('stale_epoch');
      }
      if (hasOwn(s, 'regionKey') && s.regionKey !== undefined) {
        const norm = normalizeRegionToken(s.regionKey, worldId);
        if (!norm.ok) return norm;
        regionScope = norm;
      }
    }

    const peer = peers.get(peerId);
    if (!peer) return fail('unknown_peer');
    if (isRevoked(peerId, peer.passportId, peer)) return fail('access_revoked');
    if (!peer.connected) return fail('peer_disconnected');
    if (peer.lastVerifiedEpoch !== epoch) return fail('stale_epoch');

    if (regionScope && peerId !== hostPeerId) {
      if (peer.grantedRegions !== null && !peer.grantedRegions.has(regionScope.token)) {
        return fail('region_access_denied');
      }
      if (checkRegionAccessFn) {
        const nowRes = readNowMs(undefined);
        const check = invokeSyncBoolHook(
          checkRegionAccessFn,
          [peerId, regionScope.key, { passportId: peer.passportId, nowMs: nowRes.ok ? nowRes.value : 0, mode: 'deliver' }],
          'region_access_denied'
        );
        if (!check.ok || !check.allowed) {
          return fail(check.ok ? check.reason || 'region_access_denied' : check.reason);
        }
      }
    }

    return Object.freeze({ ok: true, peer: projectPeer(peer) });
  }

  function isPeerAdmitted(peerId, scope = undefined) {
    return canDeliverToPeer(peerId, scope).ok === true;
  }

  function isCurrentEpoch(candidateEpoch, candidateRoomId = undefined, candidateWorldId = undefined) {
    if (disposed || epoch === null) return false;
    if (candidateEpoch !== epoch) return false;
    if (candidateRoomId !== undefined && candidateRoomId !== roomId) return false;
    if (candidateWorldId !== undefined && candidateWorldId !== worldId) return false;
    return true;
  }

  function onEpochEnd(fn) {
    if (disposed || epoch === null || typeof fn !== 'function') {
      return () => {};
    }
    epochCallbacks.add(fn);
    return () => {
      epochCallbacks.delete(fn);
    };
  }

  function currentOutboundToken() {
    if (disposed || configError || explicitlyDisabled) return null;
    if (role === 'host') {
      return locked && agreement !== null ? formatTokenInternal(agreement) : null;
    }
    return localPlantDev !== null ? localPlantDev.token : null;
  }

  function readExplicitOpt(opts) {
    if (!opts || typeof opts !== 'object') return explicitCapabilities;
    const desc = readOwnData(opts, 'explicit');
    if (!desc.ok || !desc.present) return explicitCapabilities;
    return desc.value === true;
  }

  function effectiveProtocolCapabilities(baseCaps, opts = {}) {
    const explicit = readExplicitOpt(opts);
    const projected = buildProtocolCapabilitiesProjection(baseCaps, currentOutboundToken(), explicit);
    return resident.projectProtocolCapabilities(projected, explicit);
  }

  function effectiveClientCapabilities(baseList, opts = {}) {
    const explicit = readExplicitOpt(opts);
    const projected = buildCapabilityProjectionList(baseList, currentOutboundToken(), explicit);
    return resident.projectCapabilityList(projected, explicit);
  }

  function formatPlantDevToken(spec) {
    const parsed = parsePlantDevSpec(spec);
    if (!parsed.ok || parsed.disabled || parsed.value === null) return null;
    return parsed.value.token;
  }

  function currentResidentContext() {
    return {
      role,
      phase,
      worldId,
      roomId,
      epoch,
      hostPeerId,
      localPeerId,
      localActorId,
      localPassportId,
    };
  }

  function residentAgreement(peerId, scope = undefined) {
    return resident.queryAgreement(
      peerId,
      scope,
      currentResidentContext(),
      (pid, rk) => canDeliverToPeer(pid, rk !== undefined ? { regionKey: rk } : undefined),
      (_pid, rk) => normalizeRegionToken(rk, worldId)
    );
  }

  function setResidentPort(portOrNull) {
    return resident.setHostPort(portOrNull, {
      worldId,
      roomId,
      epoch,
      hostPeerId,
      hostActorId: localActorId,
      hostPassportId: localPassportId,
    });
  }

  function invalidateResident(opts = undefined) {
    return resident.explicitInvalidate(opts, {
      role,
      worldId,
      roomId,
      epoch,
      localPeerId,
    });
  }

  function onResidentInvalidation(handlers) {
    return resident.onInvalidation(handlers);
  }

  function plantDevelopmentAgreement() {
    if (disposed || configError) return null;
    if (role === 'client' && phase !== 'connected') return null;
    return agreement;
  }

  function canEnablePlantDevelopment() {
    if (disposed || configError || role !== 'host' || localPlantDev === null) return false;
    if (locked) return agreement !== null;
    return evaluateAllPeersAgreement().ok;
  }

  function status() {
    let connectedPeerCount = 0;
    for (const peer of peers.values()) {
      if (peer.connected && !peer.revoked) connectedPeerCount += 1;
    }
    return Object.freeze({
      ok: configError === null && !disposed,
      role,
      phase,
      worldId,
      roomId,
      epoch,
      locked,
      disposed,
      plantDevelopmentEnabled: plantDevelopmentAgreement() !== null,
      localPlantDevelopment: localPlantDev,
      agreement: plantDevelopmentAgreement(),
      peerCount: peers.size,
      connectedPeerCount,
      lastError,
    });
  }

  function leave() {
    const releasedCount = resetInternal(true, 'leave');
    return Object.freeze({ ok: true, releasedCount });
  }

  function dispose() {
    if (disposed) return Object.freeze({ ok: true, disposed: true });
    resetInternal(true, 'disposed');
    disposed = true;
    resident.dispose();
    releaseLeaseFn = null;
    checkOuterWorldAccessFn = canPeerEnterOuterWorld;
    checkRegionAccessFn = null;
    return Object.freeze({ ok: true, disposed: true });
  }

  return Object.freeze({
    get epoch() {
      return epoch;
    },
    get roomId() {
      return roomId;
    },
    get worldId() {
      return worldId;
    },
    get role() {
      return role;
    },
    get phase() {
      return phase;
    },
    get locked() {
      return locked;
    },
    openHostRoom,
    lock,
    beginClientJoin,
    prepareJoin,
    prepareReconnect,
    prepareCatchup,
    prepareWelcome: (raw) => prepareClientBundle(raw, 'join'),
    prepareReconnectBundle: (raw) => prepareClientBundle(raw, 'reconnect'),
    observeHostCapabilities,
    markDisconnected,
    markClientDisconnected,
    removePeer,
    revoke,
    updatePeerRegions,
    updateAuthorization,
    isPeerAdmitted,
    canDeliverToPeer,
    isCurrentEpoch,
    onEpochEnd,
    effectiveProtocolCapabilities,
    effectiveClientCapabilities,
    formatPlantDevToken,
    plantDevelopmentAgreement,
    canEnablePlantDevelopment,
    residentAgreement,
    setResidentPort,
    invalidateResident,
    onResidentInvalidation,
    status,
    leave,
    reset: leave,
    dispose,
  });
}

function resolveLocalPlantDevConfig({
  plantDevelopment,
  protocolCapabilities,
  clientCapabilities,
  explicitCapabilities,
}) {
  const specRes = parsePlantDevSpec(plantDevelopment);
  if (!specRes.ok) return specRes;
  if (specRes.disabled) {
    return { ok: true, value: null, disabled: true, explicit: explicitCapabilities };
  }

  const protoRes = inspectProtocolCapabilities(protocolCapabilities);
  if (!protoRes.ok) return protoRes;

  const listSpecs = [];
  let hasExplicitList = explicitCapabilities;
  if (protoRes.hasFeatureList) {
    listSpecs.push(protoRes.plantDev);
  }
  if (clientCapabilities !== undefined) {
    const cliRes = parseCapabilityList(clientCapabilities);
    if (!cliRes.ok) return cliRes;
    listSpecs.push(cliRes.plantDev);
  }

  const combined = combinePlantDevLists(listSpecs);
  if (!combined.ok) return combined;

  if (specRes.value !== null && combined.value !== null && !samePlantDev(specRes.value, combined.value)) {
    return fail('conflicting_plant_dev_token');
  }
  if (specRes.value !== null && combined.hasAnyList && combined.value === null && explicitCapabilities) {
    // Caller explicitly supplied a capability list omitting plant_dev: preserve explicit omission.
    return { ok: true, value: null, disabled: true, explicit: true };
  }
  if (specRes.value === null && combined.value !== null) {
    return { ok: true, value: combined.value, disabled: false, explicit: hasExplicitList };
  }
  return { ok: true, value: specRes.value, disabled: false, explicit: hasExplicitList };
}
