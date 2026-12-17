/**
 * @file src/world/generation/WorldCompatibility.js
 * Executable, pure-data compatibility review for world seeds, generator/layout/
 * location/plant/protocol versions, official preset locks, rule/manifest hashes,
 * and capability dependency graphs (docs/TURN20_SEED_AND_NPC_AI_PLAN.md section 3.2).
 *
 * Guarantees:
 * - Zero mutable module state, zero RNG draws, zero eager content-pack imports,
 *   zero DOM/Three.js dependencies, and zero mutation of caller inputs.
 * - Strict descriptor-only inspection (never invokes getters; rejects dangerous
 *   keys, non-enumerable/symbol keys, sparse/oversized arrays, oversized objects,
 *   non-finite numbers, non-plain objects, and cyclic references).
 * - Keeps generatorVersion, hubTopologyVersion, locationVersion, layoutVersion,
 *   plantProfileVersion, rarityPlanVersion, protocolVersion, and wireVersion
 *   strictly separate (never collapses axes, never auto-upgrades 1 -> 2).
 * - Recognizes only explicit known legacy migration entries when generatorVersion
 *   is omitted, resolving them to the existing repository default (1).
 * - Reuses `FeaturePlan.evaluateFeatureGraph` / `FeatureRegistry` for deterministic
 *   dependency sorting, cycle detection, and optional `DEFAULT_FEATURE_DEFINITIONS`
 *   dependency inheritance.
 * - Never infers eligibility from display name, filename, model presence, or
 *   self-reported `passed` flags.
 * - Returns a deeply frozen `{ ok, enabled, disabled, gaps, ...(reason ? { reason } : {}) }`.
 *
 * Consumers:
 * - Wave 1 (active): `src/app/CampaignFactory.js` (`CampaignFactory.create`).
 * - Downstream: `WP-20F` (`WorldJoinHandshake` / `RoomCapabilities`),
 *   `WP-20S` (`PrototypeLibrary` / `ComplexWorld` / `check-complex-plans`),
 *   `WP-20T` (`SeedSession` / `SessionServices`).
 */

import {
  GRAND_HUB_TOPOLOGY_VERSION,
  getOfficialWorldPreset,
} from '../../core/GrandHubTopologySpec.js';
import { RARITY_PLAN_VERSION } from '../../core/RarityTuningConfig.js';
import { evaluateFeatureGraph } from '../../features/FeaturePlan.js';
import { DEFAULT_FEATURE_DEFINITIONS } from '../../features/FeatureRegistry.js';
import {
  DEFAULT_PROTOCOL_CAPABILITIES,
  WIRE_PROTOCOL_VERSION,
} from '../../network/WireProtocol.js';

const VALID_MODES = new Set(['create', 'restore', 'join', 'reconnect']);
const VALID_WORLD_MODES = new Set(['free_random', 'official_standard']);
const VALID_CAPABILITY_KINDS = new Set(['gameplay', 'cosmetic', 'protocol', 'content', 'feature']);
const VALID_STATUS_VALUES = new Set([
  'untested',
  'failed',
  'passed',
  'verified',
  'missing_description',
  'undescribed',
]);
const VALID_VERIFICATION_STATUSES = new Set(['verified', 'passed', 'failed', 'untested']);
const KNOWN_LEGACY_SOURCES = new Set([
  'legacy_save_adapter',
  'portable_save_migration',
  'world_descriptor',
  'pack_hydrator',
  'legacy_envelope',
]);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const TOP_LEVEL_KEYS = new Set(['mode', 'world', 'supported', 'requirements', 'available']);
const SUPPORTED_KEYS = new Set([
  'generatorVersions',
  'hubTopologyVersions',
  'locationVersions',
  'layoutVersions',
  'plantProfileVersions',
  'rarityPlanVersions',
  'protocolVersions',
  'wireVersions',
  'rulesetId',
  'rulesetIds',
  'rulesetHash',
  'rulesetHashes',
  'gameplayManifestHash',
  'gameplayManifestHashes',
  'visualManifestHash',
  'visualManifestHashes',
  'worldModes',
  'worldPresetIds',
  'presets',
  'combinations',
  'allowCosmeticFallback',
  'includeFeatureRegistryDefaults',
  'requireVerified',
  'trustedReviewers',
  'reviews',
]);
const REQUIREMENT_KEYS = new Set([
  'id',
  'version',
  'requires',
  'optional',
  'conflicts',
  'kind',
  'digest',
  'requireVerified',
  'allowCosmeticFallback',
]);
const AVAILABLE_KEYS = new Set([
  'id',
  'version',
  'requires',
  'optional',
  'conflicts',
  'kind',
  'digest',
  'described',
  'hasDescription',
  'status',
  'verification',
  // Untrusted metadata accepted so raw projections cannot crash or spoof eligibility.
  'passed',
  'displayName',
  'name',
  'label',
  'filename',
  'fileName',
  'modelPresent',
  'hasModel',
  'meshPresent',
]);
const VERIFICATION_KEYS = new Set([
  'status',
  'digest',
  'reviewDigest',
  'reviewer',
  'author',
  'findings',
  'version',
  'selfReported',
]);
const PRESET_KEYS = new Set([
  'presetId',
  'worldSeed',
  'generatorVersion',
  'hubTopologyVersion',
  'rarityPlanVersion',
  'defaultRarityPresetId',
  'rulesetHash',
  'gameplayManifestHash',
]);
const COMBINATION_KEYS = new Set([
  'generatorVersion',
  'hubTopologyVersion',
  'locationVersion',
  'layoutVersion',
  'plantProfileVersion',
  'rarityPlanVersion',
  'protocolVersion',
  'wireVersion',
  'rulesetId',
  'rulesetHash',
  'gameplayManifestHash',
  'worldMode',
  'presetId',
]);

const DEFAULT_SUPPORTED_VERSIONS = Object.freeze({
  generatorVersion: Object.freeze([1, 2, 3]),
  hubTopologyVersion: Object.freeze([GRAND_HUB_TOPOLOGY_VERSION]),
  locationVersion: Object.freeze([1]),
  layoutVersion: Object.freeze([1]),
  plantProfileVersion: Object.freeze([1]),
  rarityPlanVersion: Object.freeze([RARITY_PLAN_VERSION]),
  protocolVersion: Object.freeze([DEFAULT_PROTOCOL_CAPABILITIES.wireVersion, WIRE_PROTOCOL_VERSION]),
  wireVersion: Object.freeze([DEFAULT_PROTOCOL_CAPABILITIES.wireVersion]),
});

const VERSION_AXES = Object.freeze([
  Object.freeze({
    field: 'generatorVersion',
    supportedKey: 'generatorVersions',
    allowString: false,
    module: 'world.generatorVersion',
  }),
  Object.freeze({
    field: 'hubTopologyVersion',
    supportedKey: 'hubTopologyVersions',
    allowString: false,
    module: 'world.hubTopologyVersion',
  }),
  Object.freeze({
    field: 'locationVersion',
    supportedKey: 'locationVersions',
    allowString: false,
    module: 'world.locationVersion',
  }),
  Object.freeze({
    field: 'layoutVersion',
    supportedKey: 'layoutVersions',
    allowString: false,
    module: 'world.layoutVersion',
  }),
  Object.freeze({
    field: 'plantProfileVersion',
    supportedKey: 'plantProfileVersions',
    allowString: false,
    module: 'world.plantProfileVersion',
  }),
  Object.freeze({
    field: 'rarityPlanVersion',
    supportedKey: 'rarityPlanVersions',
    allowString: false,
    module: 'world.rarityPlanVersion',
  }),
  Object.freeze({
    field: 'protocolVersion',
    supportedKey: 'protocolVersions',
    allowString: true,
    module: 'world.protocolVersion',
  }),
  Object.freeze({
    field: 'wireVersion',
    supportedKey: 'wireVersions',
    allowString: false,
    module: 'world.wireVersion',
  }),
]);

const VERSION_AXIS_BY_FIELD = new Map(VERSION_AXES.map((axis) => [axis.field, axis]));

const LEGACY_GENERATOR_DEFAULT = 1;
const LEGACY_SCHEMA_MAX = 19;
const DEFAULT_OFFICIAL_PRESET_ID = 'standard_01';

const MAX_LIST_LENGTH = 1024;
const MAX_OBJECT_KEYS = 256;
const MAX_STRING_LENGTH = 4096;
const MAX_ID_LENGTH = 128;
const MAX_HASH_LENGTH = 256;
const MAX_DEPTH = 16;

const HEX_DIGEST_PATTERN = /^[0-9a-f]{8,128}$/;
const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;

const REASON_PRIORITY = new Map([
  ['duplicate', 10],
  ['cycle', 20],
  ['invalid_world_mode', 30],
  ['unknown_official_preset', 40],
  ['preset_lock_mismatch', 50],
  ['version_conflict', 60],
  ['missing_version', 70],
  ['invalid_version', 80],
  ['unsupported_version', 90],
  ['unsupported_combination', 100],
  ['rule_conflict', 110],
  ['conflict', 120],
  ['missing_description', 130],
  ['missing_dependency', 140],
  ['version_mismatch', 150],
  ['digest_mismatch', 160],
  ['verified_failed', 170],
  ['untested', 180],
  ['cosmetic_mismatch', 190],
]);

const EMPTY_FROZEN_ARRAY = Object.freeze([]);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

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

function compareStringArrays(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const cmp = compareCodePoint(a[i], b[i]);
    if (cmp !== 0) return cmp;
  }
  return a.length < b.length ? -1 : a.length > b.length ? 1 : 0;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isPositiveSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function isNonEmptyTrimmed(value, maxLen = MAX_HASH_LENGTH) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value.trim() === value &&
    !CONTROL_CHAR_PATTERN.test(value)
  );
}

function isStableId(value) {
  return (
    isNonEmptyTrimmed(value, MAX_ID_LENGTH) &&
    !DANGEROUS_KEYS.has(value) &&
    !/\s/.test(value)
  );
}

function isValidVersionValue(value, allowString = true) {
  if (isPositiveSafeInt(value)) return true;
  if (allowString && isNonEmptyTrimmed(value, MAX_ID_LENGTH)) return true;
  return false;
}

function isValidDigest(value) {
  return isNonEmptyTrimmed(value, MAX_HASH_LENGTH) && !/\s/.test(value);
}

function isValidReviewDigest(value) {
  return typeof value === 'string' && HEX_DIGEST_PATTERN.test(value);
}

function rejectInput(reason) {
  return Object.freeze({
    ok: false,
    enabled: EMPTY_FROZEN_ARRAY,
    disabled: EMPTY_FROZEN_ARRAY,
    gaps: EMPTY_FROZEN_ARRAY,
    reason,
  });
}

function makeGap(module, path, reason, blocking, extra = null) {
  const gap = {
    module,
    path: Object.freeze([...path]),
    reason,
    blocking: Boolean(blocking),
  };
  if (extra && extra.detail) gap.detail = extra.detail;
  if (extra && extra.fallback) gap.fallback = extra.fallback;
  return Object.freeze(gap);
}

function sanitizePlainValue(value, depth, ancestors) {
  if (value === null || value === undefined || typeof value === 'boolean') {
    return { ok: true, value };
  }
  if (typeof value === 'string') {
    if (value.length > MAX_STRING_LENGTH) {
      return { ok: false, reason: 'string_too_long' };
    }
    return { ok: true, value };
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return { ok: false, reason: 'non_finite_number' };
    }
    return { ok: true, value: value === 0 ? 0 : value };
  }
  if (typeof value !== 'object') {
    return { ok: false, reason: 'invalid_value_type' };
  }
  if (depth > MAX_DEPTH) {
    return { ok: false, reason: 'max_depth_exceeded' };
  }
  if (ancestors.has(value)) {
    return { ok: false, reason: 'cyclic_input' };
  }
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value) !== Array.prototype) {
        return { ok: false, reason: 'invalid_array' };
      }
      if (value.length > MAX_LIST_LENGTH) {
        return { ok: false, reason: 'array_too_long' };
      }
      const ownKeys = Reflect.ownKeys(value);
      for (let i = 0; i < ownKeys.length; i += 1) {
        const k = ownKeys[i];
        if (typeof k !== 'string') return { ok: false, reason: 'invalid_field_key' };
        if (DANGEROUS_KEYS.has(k)) return { ok: false, reason: 'dangerous_property' };
      }
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, i);
        if (!desc) return { ok: false, reason: 'sparse_array' };
        if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
        if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
        const child = sanitizePlainValue(desc.value, depth + 1, ancestors);
        if (!child.ok) return child;
        out[i] = child.value;
      }
      if (ownKeys.length !== value.length + 1) {
        return { ok: false, reason: 'invalid_array' };
      }
      return { ok: true, value: out };
    }
    if (!isPlainRecord(value)) {
      return { ok: false, reason: 'invalid_object' };
    }
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.length > MAX_OBJECT_KEYS) {
      return { ok: false, reason: 'object_too_large' };
    }
    const out = Object.create(null);
    for (let i = 0; i < ownKeys.length; i += 1) {
      const k = ownKeys[i];
      if (typeof k !== 'string') return { ok: false, reason: 'invalid_field_key' };
      if (DANGEROUS_KEYS.has(k)) return { ok: false, reason: 'dangerous_property' };
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc) return { ok: false, reason: 'invalid_object' };
      if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
      if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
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

function checkAllowedKeys(record, allowedKeys) {
  const keys = Object.keys(record);
  for (let i = 0; i < keys.length; i += 1) {
    if (!allowedKeys.has(keys[i])) {
      return { ok: false, reason: 'unknown_field' };
    }
  }
  return { ok: true };
}

function readStringAllowlist(record, singleKey, listKey, invalidReason) {
  const hasSingle = singleKey && hasOwn(record, singleKey);
  const hasList = listKey && hasOwn(record, listKey);
  if (!hasSingle && !hasList) return { ok: true, value: null };
  const set = new Set();
  if (hasSingle) {
    const single = record[singleKey];
    if (!isNonEmptyTrimmed(single, MAX_HASH_LENGTH)) {
      return { ok: false, reason: invalidReason };
    }
    set.add(single);
  }
  if (hasList) {
    const list = record[listKey];
    if (!Array.isArray(list)) {
      return { ok: false, reason: invalidReason };
    }
    for (let i = 0; i < list.length; i += 1) {
      if (!isNonEmptyTrimmed(list[i], MAX_HASH_LENGTH)) {
        return { ok: false, reason: invalidReason };
      }
      set.add(list[i]);
    }
  }
  return { ok: true, value: set };
}

function parseVerificationRecord(raw, invalidReason) {
  if (!isPlainRecord(raw)) return { ok: false, reason: invalidReason };
  const keyCheck = checkAllowedKeys(raw, VERIFICATION_KEYS);
  if (!keyCheck.ok) return keyCheck;
  if (!hasOwn(raw, 'status') || typeof raw.status !== 'string' || !VALID_VERIFICATION_STATUSES.has(raw.status)) {
    return { ok: false, reason: invalidReason };
  }
  const digest = hasOwn(raw, 'digest')
    ? raw.digest
    : hasOwn(raw, 'reviewDigest')
      ? raw.reviewDigest
      : undefined;
  if (digest !== undefined && typeof digest !== 'string') {
    return { ok: false, reason: invalidReason };
  }
  if (hasOwn(raw, 'reviewer') && typeof raw.reviewer !== 'string') {
    return { ok: false, reason: invalidReason };
  }
  if (hasOwn(raw, 'author') && typeof raw.author !== 'string') {
    return { ok: false, reason: invalidReason };
  }
  if (hasOwn(raw, 'selfReported') && typeof raw.selfReported !== 'boolean') {
    return { ok: false, reason: invalidReason };
  }
  if (hasOwn(raw, 'version') && !isValidVersionValue(raw.version, true)) {
    return { ok: false, reason: invalidReason };
  }
  let findings = EMPTY_FROZEN_ARRAY;
  if (hasOwn(raw, 'findings')) {
    if (!Array.isArray(raw.findings)) return { ok: false, reason: invalidReason };
    findings = raw.findings;
  }
  return {
    ok: true,
    value: {
      status: raw.status,
      digest: digest ?? null,
      reviewer: hasOwn(raw, 'reviewer') ? raw.reviewer : null,
      author: hasOwn(raw, 'author') ? raw.author : null,
      selfReported: raw.selfReported === true,
      version: hasOwn(raw, 'version') ? raw.version : undefined,
      findings,
    },
  };
}

function parsePresetRecord(raw, fallbackId) {
  if (!isPlainRecord(raw)) return { ok: false, reason: 'invalid_supported' };
  const keyCheck = checkAllowedKeys(raw, PRESET_KEYS);
  if (!keyCheck.ok) return keyCheck;
  if (hasOwn(raw, 'presetId') && !isStableId(raw.presetId)) {
    return { ok: false, reason: 'invalid_supported' };
  }
  if (hasOwn(raw, 'worldSeed') && !isNonEmptyTrimmed(raw.worldSeed, MAX_HASH_LENGTH)) {
    return { ok: false, reason: 'invalid_supported' };
  }
  for (const field of ['generatorVersion', 'hubTopologyVersion', 'rarityPlanVersion']) {
    if (hasOwn(raw, field) && !isPositiveSafeInt(raw[field])) {
      return { ok: false, reason: 'invalid_supported' };
    }
  }
  for (const field of ['defaultRarityPresetId', 'rulesetHash', 'gameplayManifestHash']) {
    if (hasOwn(raw, field) && !isNonEmptyTrimmed(raw[field], MAX_HASH_LENGTH)) {
      return { ok: false, reason: 'invalid_supported' };
    }
  }
  return {
    ok: true,
    value: {
      presetId: hasOwn(raw, 'presetId') ? raw.presetId : fallbackId,
      worldSeed: raw.worldSeed,
      generatorVersion: raw.generatorVersion,
      hubTopologyVersion: raw.hubTopologyVersion,
      rarityPlanVersion: raw.rarityPlanVersion,
      defaultRarityPresetId: raw.defaultRarityPresetId,
      rulesetHash: raw.rulesetHash,
      gameplayManifestHash: raw.gameplayManifestHash,
    },
  };
}

function parseSupported(raw) {
  if (raw === undefined) {
    const versions = new Map();
    for (const axis of VERSION_AXES) {
      versions.set(axis.field, new Set(DEFAULT_SUPPORTED_VERSIONS[axis.field]));
    }
    return {
      ok: true,
      value: {
        versions,
        rulesetIds: null,
        rulesetHashes: null,
        gameplayManifestHashes: null,
        visualManifestHashes: null,
        worldModes: null,
        worldPresetIds: null,
        presets: null,
        combinations: null,
        allowCosmeticFallback: true,
        includeFeatureRegistryDefaults: false,
        requireVerified: false,
        trustedReviewers: null,
        reviews: new Map(),
      },
    };
  }
  if (!isPlainRecord(raw)) return { ok: false, reason: 'invalid_supported' };
  const keyCheck = checkAllowedKeys(raw, SUPPORTED_KEYS);
  if (!keyCheck.ok) return keyCheck;

  const versions = new Map();
  for (const axis of VERSION_AXES) {
    if (!hasOwn(raw, axis.supportedKey)) {
      versions.set(axis.field, new Set(DEFAULT_SUPPORTED_VERSIONS[axis.field]));
      continue;
    }
    const list = raw[axis.supportedKey];
    if (!Array.isArray(list)) return { ok: false, reason: 'invalid_supported' };
    const set = new Set();
    for (let i = 0; i < list.length; i += 1) {
      if (!isValidVersionValue(list[i], axis.allowString)) {
        return { ok: false, reason: 'invalid_supported' };
      }
      set.add(list[i]);
    }
    versions.set(axis.field, set);
  }

  const rulesetIds = readStringAllowlist(raw, 'rulesetId', 'rulesetIds', 'invalid_supported');
  if (!rulesetIds.ok) return rulesetIds;
  const rulesetHashes = readStringAllowlist(raw, 'rulesetHash', 'rulesetHashes', 'invalid_supported');
  if (!rulesetHashes.ok) return rulesetHashes;
  const gameplayManifestHashes = readStringAllowlist(
    raw,
    'gameplayManifestHash',
    'gameplayManifestHashes',
    'invalid_supported'
  );
  if (!gameplayManifestHashes.ok) return gameplayManifestHashes;
  const visualManifestHashes = readStringAllowlist(
    raw,
    'visualManifestHash',
    'visualManifestHashes',
    'invalid_supported'
  );
  if (!visualManifestHashes.ok) return visualManifestHashes;
  const worldModes = readStringAllowlist(raw, null, 'worldModes', 'invalid_supported');
  if (!worldModes.ok) return worldModes;
  if (worldModes.value) {
    for (const wm of worldModes.value) {
      if (!VALID_WORLD_MODES.has(wm)) return { ok: false, reason: 'invalid_supported' };
    }
  }
  const worldPresetIds = readStringAllowlist(raw, null, 'worldPresetIds', 'invalid_supported');
  if (!worldPresetIds.ok) return worldPresetIds;
  const trustedReviewers = readStringAllowlist(raw, null, 'trustedReviewers', 'invalid_supported');
  if (!trustedReviewers.ok) return trustedReviewers;

  for (const flag of ['allowCosmeticFallback', 'includeFeatureRegistryDefaults', 'requireVerified']) {
    if (hasOwn(raw, flag) && typeof raw[flag] !== 'boolean') {
      return { ok: false, reason: 'invalid_supported' };
    }
  }

  let presets = null;
  if (hasOwn(raw, 'presets')) {
    if (!isPlainRecord(raw.presets)) return { ok: false, reason: 'invalid_supported' };
    presets = new Map();
    for (const pid of Object.keys(raw.presets).sort(compareCodePoint)) {
      if (!isStableId(pid)) return { ok: false, reason: 'invalid_supported' };
      const parsed = parsePresetRecord(raw.presets[pid], pid);
      if (!parsed.ok) return parsed;
      presets.set(pid, parsed.value);
    }
  }

  let combinations = null;
  if (hasOwn(raw, 'combinations')) {
    if (!Array.isArray(raw.combinations)) return { ok: false, reason: 'invalid_supported' };
    combinations = [];
    for (let i = 0; i < raw.combinations.length; i += 1) {
      const row = raw.combinations[i];
      if (!isPlainRecord(row)) return { ok: false, reason: 'invalid_supported' };
      const rowKeys = Object.keys(row);
      if (rowKeys.length === 0) return { ok: false, reason: 'invalid_supported' };
      const rowCheck = checkAllowedKeys(row, COMBINATION_KEYS);
      if (!rowCheck.ok) return rowCheck;
      const entry = Object.create(null);
      for (let j = 0; j < rowKeys.length; j += 1) {
        const k = rowKeys[j];
        const axis = VERSION_AXIS_BY_FIELD.get(k);
        if (axis) {
          if (!isValidVersionValue(row[k], axis.allowString)) {
            return { ok: false, reason: 'invalid_supported' };
          }
          entry[k] = row[k];
        } else if (k === 'worldMode') {
          if (!VALID_WORLD_MODES.has(row[k])) return { ok: false, reason: 'invalid_supported' };
          entry[k] = row[k];
        } else if (!isNonEmptyTrimmed(row[k], MAX_HASH_LENGTH)) {
          return { ok: false, reason: 'invalid_supported' };
        } else {
          entry[k] = row[k];
        }
      }
      combinations.push(entry);
    }
  }

  const reviews = new Map();
  if (hasOwn(raw, 'reviews')) {
    if (!isPlainRecord(raw.reviews)) return { ok: false, reason: 'invalid_supported' };
    for (const id of Object.keys(raw.reviews).sort(compareCodePoint)) {
      if (!isStableId(id)) return { ok: false, reason: 'invalid_supported' };
      const parsed = parseVerificationRecord(raw.reviews[id], 'invalid_supported');
      if (!parsed.ok) return parsed;
      reviews.set(id, parsed.value);
    }
  }

  return {
    ok: true,
    value: {
      versions,
      rulesetIds: rulesetIds.value,
      rulesetHashes: rulesetHashes.value,
      gameplayManifestHashes: gameplayManifestHashes.value,
      visualManifestHashes: visualManifestHashes.value,
      worldModes: worldModes.value,
      worldPresetIds: worldPresetIds.value,
      presets,
      combinations,
      allowCosmeticFallback: raw.allowCosmeticFallback !== false,
      includeFeatureRegistryDefaults: raw.includeFeatureRegistryDefaults === true,
      requireVerified: raw.requireVerified === true,
      trustedReviewers: trustedReviewers.value,
      reviews,
    },
  };
}

function parseIdList(raw, ownerId, invalidReason, gaps) {
  if (raw === undefined) return { ok: true, value: [] };
  if (!Array.isArray(raw)) return { ok: false, reason: invalidReason };
  const seen = new Set();
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isStableId(item)) return { ok: false, reason: invalidReason };
    if (seen.has(item)) {
      gaps.push(makeGap(ownerId, [ownerId, item], 'duplicate', true));
      continue;
    }
    seen.add(item);
    out.push(item);
  }
  out.sort(compareCodePoint);
  return { ok: true, value: out };
}

function parseRequirements(raw, gaps) {
  if (raw === undefined) return { ok: true, value: new Map() };
  if (!Array.isArray(raw)) return { ok: false, reason: 'invalid_requirements' };
  const map = new Map();
  for (let i = 0; i < raw.length; i += 1) {
    const row = raw[i];
    if (!isPlainRecord(row)) return { ok: false, reason: 'invalid_requirement' };
    const keyCheck = checkAllowedKeys(row, REQUIREMENT_KEYS);
    if (!keyCheck.ok) return keyCheck;
    if (!hasOwn(row, 'id') || !isStableId(row.id)) {
      return { ok: false, reason: 'invalid_requirement' };
    }
    const id = row.id;
    if (map.has(id)) {
      gaps.push(makeGap(id, [id], 'duplicate', true, { detail: 'duplicate_requirement' }));
      continue;
    }
    if (hasOwn(row, 'version') && !isValidVersionValue(row.version, true)) {
      return { ok: false, reason: 'invalid_requirement' };
    }
    if (hasOwn(row, 'optional') && typeof row.optional !== 'boolean') {
      return { ok: false, reason: 'invalid_requirement' };
    }
    if (hasOwn(row, 'kind') && !VALID_CAPABILITY_KINDS.has(row.kind)) {
      return { ok: false, reason: 'invalid_requirement' };
    }
    if (hasOwn(row, 'digest') && !isValidDigest(row.digest)) {
      return { ok: false, reason: 'invalid_requirement' };
    }
    if (hasOwn(row, 'requireVerified') && typeof row.requireVerified !== 'boolean') {
      return { ok: false, reason: 'invalid_requirement' };
    }
    if (hasOwn(row, 'allowCosmeticFallback') && typeof row.allowCosmeticFallback !== 'boolean') {
      return { ok: false, reason: 'invalid_requirement' };
    }
    const requires = parseIdList(row.requires, id, 'invalid_requirement', gaps);
    if (!requires.ok) return requires;
    const conflicts = parseIdList(row.conflicts, id, 'invalid_requirement', gaps);
    if (!conflicts.ok) return conflicts;

    map.set(id, {
      id,
      version: hasOwn(row, 'version') ? row.version : undefined,
      requires: requires.value,
      optional: row.optional === true,
      conflicts: conflicts.value,
      kind: hasOwn(row, 'kind') ? row.kind : 'gameplay',
      digest: hasOwn(row, 'digest') ? row.digest : undefined,
      requireVerified: row.requireVerified === true,
      allowCosmeticFallback: hasOwn(row, 'allowCosmeticFallback')
        ? row.allowCosmeticFallback
        : undefined,
    });
  }
  return { ok: true, value: map };
}

function parseAvailable(raw, gaps) {
  if (raw === undefined) return { ok: true, value: new Map() };
  if (!Array.isArray(raw)) return { ok: false, reason: 'invalid_available' };
  const map = new Map();
  for (let i = 0; i < raw.length; i += 1) {
    const row = raw[i];
    if (!isPlainRecord(row)) return { ok: false, reason: 'invalid_capability' };
    const keyCheck = checkAllowedKeys(row, AVAILABLE_KEYS);
    if (!keyCheck.ok) return keyCheck;
    if (!hasOwn(row, 'id') || !isStableId(row.id)) {
      return { ok: false, reason: 'missing_description' };
    }
    const id = row.id;
    if (map.has(id)) {
      gaps.push(makeGap(id, ['available', id], 'duplicate', true, { detail: 'duplicate_available' }));
      continue;
    }
    let missingDescription = false;
    let version;
    if (!hasOwn(row, 'version') || row.version === null) {
      missingDescription = true;
    } else if (!isValidVersionValue(row.version, true)) {
      return { ok: false, reason: 'invalid_capability' };
    } else {
      version = row.version;
    }
    if (hasOwn(row, 'optional') && typeof row.optional !== 'boolean') {
      return { ok: false, reason: 'invalid_capability' };
    }
    if (hasOwn(row, 'kind') && !VALID_CAPABILITY_KINDS.has(row.kind)) {
      return { ok: false, reason: 'invalid_capability' };
    }
    if (hasOwn(row, 'digest') && !isValidDigest(row.digest)) {
      return { ok: false, reason: 'invalid_capability' };
    }
    if (hasOwn(row, 'described')) {
      if (typeof row.described !== 'boolean') return { ok: false, reason: 'invalid_capability' };
      if (row.described === false) missingDescription = true;
    }
    if (hasOwn(row, 'hasDescription')) {
      if (typeof row.hasDescription !== 'boolean') return { ok: false, reason: 'invalid_capability' };
      if (row.hasDescription === false) missingDescription = true;
    }
    if (hasOwn(row, 'status')) {
      if (typeof row.status !== 'string' || !VALID_STATUS_VALUES.has(row.status)) {
        return { ok: false, reason: 'invalid_capability' };
      }
      if (row.status === 'missing_description' || row.status === 'undescribed') {
        missingDescription = true;
      }
    }
    if (hasOwn(row, 'passed') && typeof row.passed !== 'boolean') {
      return { ok: false, reason: 'invalid_capability' };
    }
    let verification = null;
    if (hasOwn(row, 'verification')) {
      const parsed = parseVerificationRecord(row.verification, 'invalid_capability');
      if (!parsed.ok) return parsed;
      verification = parsed.value;
    }
    const requires = parseIdList(row.requires, id, 'invalid_capability', gaps);
    if (!requires.ok) return requires;
    const conflicts = parseIdList(row.conflicts, id, 'invalid_capability', gaps);
    if (!conflicts.ok) return conflicts;

    map.set(id, {
      id,
      version,
      missingDescription,
      requires: requires.value,
      conflicts: conflicts.value,
      kind: hasOwn(row, 'kind') ? row.kind : null,
      digest: hasOwn(row, 'digest') ? row.digest : undefined,
      status: hasOwn(row, 'status') ? row.status : null,
      hasPassedFlag: hasOwn(row, 'passed'),
      passedFlag: row.passed === true,
      verification,
    });
  }
  return { ok: true, value: map };
}

function collectWorldField(sources, names, { allowNull = false, trim = false } = {}) {
  let found = false;
  let value;
  let conflict = false;
  for (let i = 0; i < sources.length; i += 1) {
    const src = sources[i];
    for (let j = 0; j < names.length; j += 1) {
      const name = names[j];
      if (!hasOwn(src, name)) continue;
      let candidate = src[name];
      if (candidate === null && allowNull) continue;
      if (trim && typeof candidate === 'string') candidate = candidate.trim();
      if (!found) {
        found = true;
        value = candidate;
      } else if (candidate !== value) {
        conflict = true;
      }
    }
  }
  return { found, value, conflict };
}

function detectLegacyEntry(world, sources, mode) {
  let explicitLegacySource = null;
  for (let i = 0; i < sources.length; i += 1) {
    const src = sources[i];
    for (const key of ['legacySource', 'migrationSource']) {
      if (!hasOwn(src, key) || src[key] === null) continue;
      if (typeof src[key] !== 'string' || !KNOWN_LEGACY_SOURCES.has(src[key])) {
        return { ok: false, reason: 'unknown_legacy_source' };
      }
      explicitLegacySource = src[key];
    }
  }
  if (explicitLegacySource) {
    return { ok: true, isLegacy: true, source: explicitLegacySource };
  }
  const allowsImplicitLegacy = mode === 'restore' || mode === 'join' || mode === 'reconnect';
  if (hasOwn(world, 'legacy')) {
    if (typeof world.legacy !== 'boolean') return { ok: false, reason: 'invalid_world' };
    if (world.legacy === true && allowsImplicitLegacy) {
      return { ok: true, isLegacy: true, source: 'legacy_flag' };
    }
  }
  if (world.migratedFromLegacy === true) {
    return { ok: true, isLegacy: true, source: 'migrated_flag' };
  }
  if (isPlainRecord(world.v19Fidelity)) {
    if (world.v19Fidelity.migratedFromLegacy === true) {
      return { ok: true, isLegacy: true, source: 'v19_fidelity' };
    }
    const lsv = world.v19Fidelity.legacySourceVersion;
    if (isPositiveSafeInt(lsv) && lsv <= LEGACY_SCHEMA_MAX) {
      return { ok: true, isLegacy: true, source: 'v19_fidelity' };
    }
  }
  for (const field of ['schemaVersion', 'migratedFromSchemaVersion', 'legacySourceVersion']) {
    const val = world[field];
    if (isPositiveSafeInt(val) && val <= LEGACY_SCHEMA_MAX) {
      return { ok: true, isLegacy: true, source: field };
    }
  }
  if (
    isPlainRecord(world.extensions) &&
    isPlainRecord(world.extensions.portabilityV1) &&
    isPositiveSafeInt(world.extensions.portabilityV1.migratedFromSchemaVersion) &&
    world.extensions.portabilityV1.migratedFromSchemaVersion <= LEGACY_SCHEMA_MAX
  ) {
    return { ok: true, isLegacy: true, source: 'portable_save_migration' };
  }
  return { ok: true, isLegacy: false, source: null };
}

function lookupOfficialPreset(presetId, supported) {
  if (!isStableId(presetId)) return null;
  if (supported.presets) {
    return supported.presets.get(presetId) ?? null;
  }
  return getOfficialWorldPreset(presetId);
}

function reviewWorld(mode, world, supported, gaps) {
  if (!isPlainRecord(world)) return { ok: false, reason: 'invalid_world' };
  const sources = [world];
  for (const nestedKey of ['generation', 'worldDescriptor', 'world']) {
    if (!hasOwn(world, nestedKey) || world[nestedKey] === null) continue;
    if (!isPlainRecord(world[nestedKey])) return { ok: false, reason: 'invalid_world' };
    sources.push(world[nestedKey]);
  }

  const legacy = detectLegacyEntry(world, sources, mode);
  if (!legacy.ok) return legacy;

  const resolvedVersions = Object.create(null);
  for (const axis of VERSION_AXES) {
    const collected = collectWorldField(sources, [axis.field]);
    if (collected.conflict) {
      gaps.push(
        makeGap(axis.module, ['world', axis.field], 'version_conflict', true)
      );
      continue;
    }
    if (!collected.found) {
      if (axis.field === 'generatorVersion') {
        if (legacy.isLegacy) {
          resolvedVersions.generatorVersion = LEGACY_GENERATOR_DEFAULT;
        } else {
          gaps.push(
            makeGap(axis.module, ['world', axis.field], 'missing_version', true)
          );
          continue;
        }
      } else {
        continue;
      }
    } else if (!isValidVersionValue(collected.value, axis.allowString)) {
      gaps.push(
        makeGap(axis.module, ['world', axis.field], 'invalid_version', true)
      );
      continue;
    } else {
      resolvedVersions[axis.field] = collected.value;
    }

    const allowed = supported.versions.get(axis.field);
    if (!allowed.has(resolvedVersions[axis.field])) {
      gaps.push(
        makeGap(axis.module, ['world', axis.field], 'unsupported_version', true)
      );
    }
  }

  const worldModeField = collectWorldField(sources, ['worldMode'], { allowNull: true, trim: true });
  let worldMode = 'free_random';
  if (worldModeField.conflict) {
    gaps.push(makeGap('world.worldMode', ['world', 'worldMode'], 'conflict', true));
  } else if (worldModeField.found) {
    if (!VALID_WORLD_MODES.has(worldModeField.value)) {
      gaps.push(makeGap('world.worldMode', ['world', 'worldMode'], 'invalid_world_mode', true));
    } else {
      worldMode = worldModeField.value;
    }
  }
  if (supported.worldModes && !supported.worldModes.has(worldMode)) {
    gaps.push(makeGap('world.worldMode', ['world', 'worldMode'], 'conflict', true));
  }

  const seedField = collectWorldField(sources, ['worldSeed', 'seed'], { allowNull: true, trim: true });
  if (seedField.conflict) {
    gaps.push(makeGap('world.seed', ['world', 'worldSeed'], 'conflict', true));
  } else if (seedField.found && !isNonEmptyTrimmed(seedField.value, MAX_HASH_LENGTH)) {
    gaps.push(makeGap('world.seed', ['world', 'worldSeed'], 'missing_description', true));
  }

  const worldPresetField = collectWorldField(sources, ['worldPresetId'], { allowNull: true, trim: true });
  if (worldPresetField.conflict) {
    gaps.push(makeGap('world.preset', ['world', 'worldPresetId'], 'conflict', true));
  } else if (
    worldPresetField.found &&
    supported.worldPresetIds &&
    !supported.worldPresetIds.has(worldPresetField.value)
  ) {
    gaps.push(makeGap('world.preset', ['world', 'worldPresetId'], 'conflict', true));
  }

  const presetIdField = collectWorldField(sources, ['officialPresetId', 'presetId'], {
    allowNull: true,
    trim: true,
  });
  if (presetIdField.conflict) {
    gaps.push(makeGap('world.preset', ['world', 'presetId'], 'conflict', true));
  }

  const rarityPresetField = collectWorldField(sources, ['rarityPresetId'], {
    allowNull: true,
    trim: true,
  });
  if (rarityPresetField.conflict) {
    gaps.push(makeGap('world.rarityPreset', ['world', 'rarityPresetId'], 'conflict', true));
  }

  const rulesetIdField = collectWorldField(sources, ['rulesetId'], { allowNull: true, trim: true });
  if (rulesetIdField.conflict) {
    gaps.push(makeGap('world.ruleset', ['world', 'rulesetId'], 'rule_conflict', true));
  } else if (
    rulesetIdField.found &&
    supported.rulesetIds &&
    !supported.rulesetIds.has(rulesetIdField.value)
  ) {
    gaps.push(makeGap('world.ruleset', ['world', 'rulesetId'], 'rule_conflict', true));
  }

  const rulesetHashField = collectWorldField(sources, ['rulesetHash'], { allowNull: true, trim: true });
  if (rulesetHashField.conflict) {
    gaps.push(makeGap('world.ruleset', ['world', 'rulesetHash'], 'rule_conflict', true));
  } else if (
    rulesetHashField.found &&
    supported.rulesetHashes &&
    !supported.rulesetHashes.has(rulesetHashField.value)
  ) {
    gaps.push(makeGap('world.ruleset', ['world', 'rulesetHash'], 'rule_conflict', true));
  }

  const gameplayHashField = collectWorldField(sources, ['gameplayManifestHash'], {
    allowNull: true,
    trim: true,
  });
  if (gameplayHashField.conflict) {
    gaps.push(makeGap('world.ruleset', ['world', 'gameplayManifestHash'], 'rule_conflict', true));
  } else if (
    gameplayHashField.found &&
    supported.gameplayManifestHashes &&
    !supported.gameplayManifestHashes.has(gameplayHashField.value)
  ) {
    gaps.push(makeGap('world.ruleset', ['world', 'gameplayManifestHash'], 'rule_conflict', true));
  }

  const visualHashField = collectWorldField(sources, ['visualManifestHash'], {
    allowNull: true,
    trim: true,
  });
  if (visualHashField.conflict) {
    gaps.push(makeGap('world.visual', ['world', 'visualManifestHash'], 'conflict', true));
  } else if (
    visualHashField.found &&
    supported.visualManifestHashes &&
    !supported.visualManifestHashes.has(visualHashField.value)
  ) {
    if (supported.allowCosmeticFallback) {
      gaps.push(
        makeGap('world.visual', ['world', 'visualManifestHash'], 'cosmetic_fallback', false, {
          detail: 'visual_manifest_mismatch',
          fallback: 'compatible_visual_fallback',
        })
      );
    } else {
      gaps.push(
        makeGap('world.visual', ['world', 'visualManifestHash'], 'cosmetic_mismatch', true)
      );
    }
  }

  if (worldMode === 'official_standard') {
    const targetPresetId = presetIdField.found
      ? presetIdField.value
      : worldPresetField.found
        ? worldPresetField.value
        : DEFAULT_OFFICIAL_PRESET_ID;
    if (
      presetIdField.found &&
      worldPresetField.found &&
      presetIdField.value !== worldPresetField.value
    ) {
      gaps.push(
        makeGap('world.preset', ['world', 'preset', String(targetPresetId), 'worldPresetId'], 'preset_lock_mismatch', true)
      );
    }
    const preset = lookupOfficialPreset(targetPresetId, supported);
    if (!preset) {
      gaps.push(
        makeGap('world.preset', ['world', 'preset', String(targetPresetId)], 'unknown_official_preset', true)
      );
    } else {
      if (preset.worldSeed !== undefined) {
        if (!seedField.found) {
          gaps.push(
            makeGap('world.preset', ['world', 'preset', preset.presetId, 'worldSeed'], 'preset_lock_mismatch', true, {
              detail: 'missing_seed',
            })
          );
        } else if (!seedField.conflict && seedField.value !== preset.worldSeed) {
          gaps.push(
            makeGap('world.preset', ['world', 'preset', preset.presetId, 'worldSeed'], 'preset_lock_mismatch', true)
          );
        }
      }
      if (
        preset.generatorVersion !== undefined &&
        resolvedVersions.generatorVersion !== undefined &&
        resolvedVersions.generatorVersion !== preset.generatorVersion
      ) {
        gaps.push(
          makeGap('world.preset', ['world', 'preset', preset.presetId, 'generatorVersion'], 'preset_lock_mismatch', true)
        );
      }
      if (
        preset.hubTopologyVersion !== undefined &&
        resolvedVersions.hubTopologyVersion !== undefined &&
        resolvedVersions.hubTopologyVersion !== preset.hubTopologyVersion
      ) {
        gaps.push(
          makeGap('world.preset', ['world', 'preset', preset.presetId, 'hubTopologyVersion'], 'preset_lock_mismatch', true)
        );
      }
      if (
        preset.rarityPlanVersion !== undefined &&
        resolvedVersions.rarityPlanVersion !== undefined &&
        resolvedVersions.rarityPlanVersion !== preset.rarityPlanVersion
      ) {
        gaps.push(
          makeGap('world.preset', ['world', 'preset', preset.presetId, 'rarityPlanVersion'], 'preset_lock_mismatch', true)
        );
      }
      if (
        preset.defaultRarityPresetId !== undefined &&
        rarityPresetField.found &&
        !rarityPresetField.conflict &&
        rarityPresetField.value !== preset.defaultRarityPresetId
      ) {
        gaps.push(
          makeGap('world.preset', ['world', 'preset', preset.presetId, 'rarityPresetId'], 'preset_lock_mismatch', true)
        );
      }
      if (
        preset.rulesetHash !== undefined &&
        rulesetHashField.found &&
        !rulesetHashField.conflict &&
        rulesetHashField.value !== preset.rulesetHash
      ) {
        gaps.push(
          makeGap('world.preset', ['world', 'preset', preset.presetId, 'rulesetHash'], 'preset_lock_mismatch', true)
        );
      }
      if (
        preset.gameplayManifestHash !== undefined &&
        gameplayHashField.found &&
        !gameplayHashField.conflict &&
        gameplayHashField.value !== preset.gameplayManifestHash
      ) {
        gaps.push(
          makeGap('world.preset', ['world', 'preset', preset.presetId, 'gameplayManifestHash'], 'preset_lock_mismatch', true)
        );
      }
    }
  }

  if (supported.combinations !== null) {
    const actual = Object.create(null);
    for (const axis of VERSION_AXES) {
      if (resolvedVersions[axis.field] !== undefined) {
        actual[axis.field] = resolvedVersions[axis.field];
      }
    }
    actual.worldMode = worldMode;
    if (rulesetIdField.found && !rulesetIdField.conflict) actual.rulesetId = rulesetIdField.value;
    if (rulesetHashField.found && !rulesetHashField.conflict) actual.rulesetHash = rulesetHashField.value;
    if (gameplayHashField.found && !gameplayHashField.conflict) {
      actual.gameplayManifestHash = gameplayHashField.value;
    }
    if (presetIdField.found && !presetIdField.conflict) actual.presetId = presetIdField.value;
    else if (worldPresetField.found && !worldPresetField.conflict) actual.presetId = worldPresetField.value;

    const matched = supported.combinations.some((combo) => {
      const keys = Object.keys(combo);
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (!hasOwn(actual, k)) continue;
        if (actual[k] !== combo[k]) return false;
      }
      return true;
    });
    if (!matched) {
      gaps.push(
        makeGap('world.combination', ['world', 'combination'], 'unsupported_combination', true)
      );
    }
  }

  return { ok: true };
}

function evaluateReceipt(receipt, availVersion, supported) {
  if (receipt.status === 'failed' || receipt.findings.length > 0) {
    return { status: 'verified_failed', detail: receipt.findings.length > 0 ? 'review_findings' : null };
  }
  if (receipt.status === 'untested') {
    return { status: 'untested', detail: null };
  }
  // Only 'passed' or 'verified' with a valid digest and independent reviewer is accepted.
  if (receipt.selfReported) {
    return { status: 'untested', detail: 'self_reported_passed' };
  }
  if (!isValidReviewDigest(receipt.digest)) {
    return { status: 'untested', detail: 'missing_review_digest' };
  }
  if (!isNonEmptyTrimmed(receipt.reviewer, MAX_ID_LENGTH)) {
    return { status: 'untested', detail: 'missing_reviewer' };
  }
  if (receipt.author !== null && receipt.author === receipt.reviewer) {
    return { status: 'untested', detail: 'self_reviewed' };
  }
  if (supported.trustedReviewers && !supported.trustedReviewers.has(receipt.reviewer)) {
    return { status: 'untested', detail: 'untrusted_reviewer' };
  }
  if (receipt.version !== undefined && receipt.version !== availVersion) {
    return { status: 'untested', detail: 'stale_verification' };
  }
  return { status: 'verified', detail: null };
}

function evaluateVerification(id, req, avail, supported) {
  const requireVerified = (req ? req.requireVerified : false) || supported.requireVerified;
  const trustedReceipt = supported.reviews.get(id) ?? null;

  if (trustedReceipt) {
    const res = evaluateReceipt(trustedReceipt, avail.version, supported);
    return res.status === 'verified' ? { ok: true } : { ok: false, reason: res.status, detail: res.detail };
  }
  if (avail.hasPassedFlag && !avail.passedFlag) {
    return { ok: false, reason: 'verified_failed', detail: null };
  }
  if (avail.status === 'failed') {
    return { ok: false, reason: 'verified_failed', detail: null };
  }
  if (avail.verification) {
    const res = evaluateReceipt(avail.verification, avail.version, supported);
    return res.status === 'verified' ? { ok: true } : { ok: false, reason: res.status, detail: res.detail };
  }
  if (avail.status === 'untested') {
    return { ok: false, reason: 'untested', detail: null };
  }
  if (avail.hasPassedFlag && avail.passedFlag) {
    return { ok: false, reason: 'untested', detail: 'self_reported_passed' };
  }
  if (avail.status === 'passed' || avail.status === 'verified') {
    return { ok: false, reason: 'untested', detail: 'self_reported_passed' };
  }
  if (requireVerified) {
    return { ok: false, reason: 'untested', detail: 'verification_required' };
  }
  return { ok: true };
}

function allowCosmeticFor(req, supported) {
  if (req && req.allowCosmeticFallback !== undefined) return req.allowCosmeticFallback;
  return supported.allowCosmeticFallback;
}

function bfsParents(startId, depsOf) {
  const parent = new Map();
  parent.set(startId, null);
  const queue = [startId];
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head];
    head += 1;
    const deps = depsOf(cur);
    for (let i = 0; i < deps.length; i += 1) {
      const next = deps[i];
      if (!parent.has(next)) {
        parent.set(next, cur);
        queue.push(next);
      }
    }
  }
  return parent;
}

function reconstructPath(parent, targetId) {
  const path = [];
  let cur = targetId;
  while (cur !== null && cur !== undefined) {
    path.push(cur);
    cur = parent.get(cur);
  }
  path.reverse();
  return path;
}

function rotateCycle(cycle, entryId) {
  const ring = cycle.length > 1 && cycle[0] === cycle[cycle.length - 1]
    ? cycle.slice(0, -1)
    : [...cycle];
  const idx = ring.indexOf(entryId);
  if (idx < 0) return [...ring, ring[0]];
  const rotated = [...ring.slice(idx), ...ring.slice(0, idx), entryId];
  return rotated;
}

function reviewCapabilities(reqById, availById, supported, gaps) {
  const reqIds = [...reqById.keys()].sort(compareCodePoint);
  if (reqIds.length === 0) {
    return { enabled: [], disabled: [] };
  }

  const defaultDepsFor = (id) => {
    if (!supported.includeFeatureRegistryDefaults) return EMPTY_FROZEN_ARRAY;
    return hasOwn(DEFAULT_FEATURE_DEFINITIONS, id)
      ? DEFAULT_FEATURE_DEFINITIONS[id].dependencies
      : EMPTY_FROZEN_ARRAY;
  };
  const defaultTierFor = (id) => {
    if (!supported.includeFeatureRegistryDefaults) return 1;
    return hasOwn(DEFAULT_FEATURE_DEFINITIONS, id) ? DEFAULT_FEATURE_DEFINITIONS[id].tier : 1;
  };

  const depsCache = new Map();
  const depsOf = (id) => {
    const cached = depsCache.get(id);
    if (cached) return cached;
    const set = new Set();
    const req = reqById.get(id);
    const avail = availById.get(id);
    if (req) for (const d of req.requires) set.add(d);
    if (avail && !avail.missingDescription) for (const d of avail.requires) set.add(d);
    for (const d of defaultDepsFor(id)) set.add(d);
    const sorted = [...set].sort(compareCodePoint);
    depsCache.set(id, sorted);
    return sorted;
  };

  const conflictsOf = (id) => {
    const set = new Set();
    const req = reqById.get(id);
    const avail = availById.get(id);
    if (req) for (const c of req.conflicts) set.add(c);
    if (avail && !avail.missingDescription) for (const c of avail.conflicts) set.add(c);
    return [...set].sort(compareCodePoint);
  };

  // Collect reachable closure from declared requirements.
  const reachable = new Set();
  const requiredNodes = new Set();
  const bfsAdd = (startIds, targetSet) => {
    const queue = [];
    for (const id of startIds) {
      if (!targetSet.has(id)) {
        targetSet.add(id);
        queue.push(id);
      }
    }
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head];
      head += 1;
      for (const dep of depsOf(cur)) {
        if (!targetSet.has(dep)) {
          targetSet.add(dep);
          queue.push(dep);
        }
      }
    }
  };

  bfsAdd(reqIds, reachable);
  const hardReqIds = reqIds.filter((id) => {
    const req = reqById.get(id);
    if (req.optional) return false;
    if (req.kind === 'cosmetic' && allowCosmeticFor(req, supported)) return false;
    return true;
  });
  bfsAdd(hardReqIds, requiredNodes);

  // Feed declared nodes into FeaturePlan.evaluateFeatureGraph / FeatureRegistry.
  const graphEntries = [];
  for (const id of [...reachable].sort(compareCodePoint)) {
    const hasDef =
      reqById.has(id) ||
      availById.has(id) ||
      (supported.includeFeatureRegistryDefaults && hasOwn(DEFAULT_FEATURE_DEFINITIONS, id));
    if (!hasDef) continue;
    graphEntries.push({
      id,
      tier: defaultTierFor(id),
      dependencies: depsOf(id),
    });
  }
  const graph = evaluateFeatureGraph(graphEntries, { includeDefaults: false });

  // Index direct defects on each reachable node.
  const directDefects = new Map();
  const addDefect = (id, defect) => {
    let list = directDefects.get(id);
    if (!list) {
      list = [];
      directDefects.set(id, list);
    }
    list.push(defect);
  };

  const tierViolations = new Map();
  const cyclesByNode = new Map();
  for (const [id, err] of graph.errorsById.entries()) {
    if (err.code === 'CIRCULAR_DEPENDENCY' && Array.isArray(err.cycle) && err.cycle.length >= 2) {
      cyclesByNode.set(id, err.cycle);
    } else if (err.code === 'TIER_VIOLATION' && err.offendingDependencyId) {
      tierViolations.set(err.featureId || id, err.offendingDependencyId);
    }
  }
  for (const reqId of reqIds) {
    if (cyclesByNode.has(reqId)) continue;
    const detected = graph.registry.detectCycles(reqId);
    if (detected.hasCycle && detected.cycle.length >= 2) {
      cyclesByNode.set(reqId, detected.cycle);
    }
  }

  for (const id of [...reachable].sort(compareCodePoint)) {
    const req = reqById.get(id) ?? null;
    const avail = availById.get(id) ?? null;
    const isCosmeticNode = req !== null && req.kind === 'cosmetic' && allowCosmeticFor(req, supported);

    if (tierViolations.has(id)) {
      addDefect(id, {
        reason: 'conflict',
        detail: 'tier_violation',
        targetSuffix: tierViolations.get(id),
        structural: true,
        cosmetic: false,
      });
    }
    if (!avail) {
      addDefect(id, {
        reason: isCosmeticNode ? 'cosmetic_fallback' : 'missing_dependency',
        detail: isCosmeticNode ? 'missing_dependency' : null,
        rawReason: 'missing_dependency',
        fallback: isCosmeticNode ? 'compatible_cosmetic_fallback' : null,
        structural: false,
        cosmetic: isCosmeticNode,
      });
      continue;
    }
    if (avail.missingDescription) {
      addDefect(id, {
        reason: 'missing_description',
        detail: null,
        structural: false,
        cosmetic: false,
      });
      continue;
    }
    if (req && req.version !== undefined && avail.version !== req.version) {
      addDefect(id, {
        reason: isCosmeticNode ? 'cosmetic_fallback' : 'version_mismatch',
        detail: isCosmeticNode ? 'version_mismatch' : null,
        rawReason: 'version_mismatch',
        fallback: isCosmeticNode ? 'compatible_cosmetic_fallback' : null,
        structural: false,
        cosmetic: isCosmeticNode,
      });
    }
    if (req && req.digest !== undefined && avail.digest !== req.digest) {
      addDefect(id, {
        reason: isCosmeticNode ? 'cosmetic_fallback' : 'digest_mismatch',
        detail: isCosmeticNode ? 'digest_mismatch' : null,
        rawReason: 'digest_mismatch',
        fallback: isCosmeticNode ? 'compatible_cosmetic_fallback' : null,
        structural: false,
        cosmetic: isCosmeticNode,
      });
    }
    const ver = evaluateVerification(id, req, avail, supported);
    if (!ver.ok) {
      addDefect(id, {
        reason: ver.reason,
        detail: ver.detail,
        structural: false,
        cosmetic: false,
      });
    }
  }

  // Evaluate each declared requirement using bounded per-root BFS.
  const disabledReqs = new Set();
  const parentsByReq = new Map();
  for (const reqId of reqIds) {
    const req = reqById.get(reqId);
    const isOptional = req.optional;
    const isCosmetic = req.kind === 'cosmetic' && allowCosmeticFor(req, supported);
    const parent = bfsParents(reqId, depsOf);
    parentsByReq.set(reqId, parent);

    // Check cycle reachable from reqId.
    const cycle = cyclesByNode.get(reqId);
    if (cycle) {
      const entryNode = cycle[0];
      const prefix = parent.has(entryNode) ? reconstructPath(parent, entryNode) : [reqId];
      const rotated = rotateCycle(cycle, entryNode);
      const fullPath =
        prefix[prefix.length - 1] === rotated[0]
          ? [...prefix.slice(0, -1), ...rotated]
          : [...prefix, ...rotated];
      gaps.push(makeGap(reqId, fullPath, 'cycle', true));
      disabledReqs.add(reqId);
    }

    // Check all defective nodes reachable from reqId.
    const visitedSorted = [...parent.keys()].sort(compareCodePoint);
    for (const nodeId of visitedSorted) {
      const defects = directDefects.get(nodeId);
      if (!defects) continue;
      const basePath = reconstructPath(parent, nodeId);
      for (const defect of defects) {
        const path = defect.targetSuffix ? [...basePath, defect.targetSuffix] : basePath;
        const applyCosmetic = isCosmetic && defect.cosmetic && !requiredNodes.has(reqId);
        const reason = applyCosmetic ? defect.reason : defect.rawReason ?? defect.reason;
        const blocking = defect.structural
          ? true
          : applyCosmetic
            ? false
            : !isOptional || requiredNodes.has(reqId);
        const extra = applyCosmetic
          ? { detail: defect.detail, fallback: defect.fallback }
          : defect.detail && reason !== 'cosmetic_fallback'
            ? { detail: defect.detail }
            : null;
        gaps.push(makeGap(reqId, path, reason, blocking, extra));
        disabledReqs.add(reqId);
      }
    }
  }

  // Propagate disabled state across optional requirements if a dependency requirement failed.
  const survivingReqs = new Set(reqIds.filter((id) => !disabledReqs.has(id)));
  const buildClosure = (roots) => {
    const ownersByNode = new Map();
    for (const r of [...roots].sort(compareCodePoint)) {
      const parent = parentsByReq.get(r);
      for (const nodeId of parent.keys()) {
        let owners = ownersByNode.get(nodeId);
        if (!owners) {
          owners = [];
          ownersByNode.set(nodeId, owners);
        }
        owners.push(r);
      }
    }
    return ownersByNode;
  };

  let ownersByNode = buildClosure(survivingReqs);

  // Symmetric conflict detection among surviving candidate-enabled nodes.
  const conflictPairs = new Set();
  const conflictDisableNodes = new Set();
  for (const u of [...ownersByNode.keys()].sort(compareCodePoint)) {
    for (const v of conflictsOf(u)) {
      if (!ownersByNode.has(v)) continue;
      const key = compareCodePoint(u, v) <= 0 ? `${u}\0${v}` : `${v}\0${u}`;
      if (conflictPairs.has(key)) continue;
      conflictPairs.add(key);

      const uHard = requiredNodes.has(u);
      const vHard = requiredNodes.has(v);
      const emitForOwners = (node, other, blocking) => {
        for (const owner of ownersByNode.get(node)) {
          const parent = parentsByReq.get(owner);
          const p = reconstructPath(parent, node);
          gaps.push(makeGap(owner, [...p, other], 'conflict', blocking));
        }
      };

      if (uHard && vHard) {
        emitForOwners(u, v, true);
        if (u !== v) emitForOwners(v, u, true);
        conflictDisableNodes.add(u);
        conflictDisableNodes.add(v);
      } else if (uHard && !vHard) {
        emitForOwners(v, u, false);
        conflictDisableNodes.add(v);
      } else if (!uHard && vHard) {
        emitForOwners(u, v, false);
        conflictDisableNodes.add(u);
      } else {
        emitForOwners(u, v, false);
        if (u !== v) emitForOwners(v, u, false);
        conflictDisableNodes.add(u);
        conflictDisableNodes.add(v);
      }
    }
  }

  if (conflictDisableNodes.size > 0) {
    for (const node of conflictDisableNodes) {
      for (const owner of ownersByNode.get(node) ?? EMPTY_FROZEN_ARRAY) {
        disabledReqs.add(owner);
        survivingReqs.delete(owner);
      }
    }
  }

  // Produce deterministic topological enabled list for surviving requirements only.
  const enabled = [];
  const enabledSet = new Set();
  for (const reqId of [...survivingReqs].sort(compareCodePoint)) {
    const chain = graph.orderById.get(reqId);
    if (!chain) continue;
    for (const id of chain) {
      if (!enabledSet.has(id)) {
        enabledSet.add(id);
        enabled.push(id);
      }
    }
  }
  const disabled = [...disabledReqs].sort(compareCodePoint);
  return { enabled, disabled };
}

function finalizeGaps(rawGaps) {
  const seen = new Set();
  const unique = [];
  for (let i = 0; i < rawGaps.length; i += 1) {
    const g = rawGaps[i];
    const sig = `${g.blocking ? 1 : 0}\0${g.module}\0${g.reason}\0${g.path.join('\x1f')}\0${g.detail ?? ''}\0${g.fallback ?? ''}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    unique.push(g);
  }
  unique.sort((a, b) => {
    if (a.blocking !== b.blocking) return a.blocking ? -1 : 1;
    const modCmp = compareCodePoint(a.module, b.module);
    if (modCmp !== 0) return modCmp;
    const rsnCmp = compareCodePoint(a.reason, b.reason);
    if (rsnCmp !== 0) return rsnCmp;
    const pathCmp = compareStringArrays(a.path, b.path);
    if (pathCmp !== 0) return pathCmp;
    const detCmp = compareCodePoint(a.detail ?? '', b.detail ?? '');
    if (detCmp !== 0) return detCmp;
    return compareCodePoint(a.fallback ?? '', b.fallback ?? '');
  });
  return Object.freeze(unique);
}

function pickPrimaryReason(gaps) {
  let best = null;
  let bestRank = Infinity;
  for (let i = 0; i < gaps.length; i += 1) {
    const g = gaps[i];
    if (!g.blocking) continue;
    const rank = REASON_PRIORITY.get(g.reason) ?? 1000;
    if (rank < bestRank || (rank === bestRank && best !== null && compareCodePoint(g.reason, best) < 0)) {
      bestRank = rank;
      best = g.reason;
    }
  }
  return best ?? 'incompatible';
}

/**
 * Reviews seed, world version axes, official preset locks, rule/manifest hashes,
 * and capability dependency compatibility for create, restore, join, or reconnect.
 *
 * @param {object} input
 * @param {'create' | 'restore' | 'join' | 'reconnect'} input.mode
 * @param {object} input.world
 * @param {object} [input.supported]
 * @param {ReadonlyArray<object>} [input.requirements]
 * @param {ReadonlyArray<object>} [input.available]
 * @returns {Readonly<{
 *   ok: boolean,
 *   enabled: ReadonlyArray<string>,
 *   disabled: ReadonlyArray<string>,
 *   gaps: ReadonlyArray<Readonly<{
 *     module: string,
 *     path: ReadonlyArray<string>,
 *     reason: string,
 *     blocking: boolean,
 *     detail?: string,
 *     fallback?: string,
 *   }>>,
 *   reason?: string,
 * }>}
 */
export function reviewSeed(input) {
  if (!isPlainRecord(input)) {
    return rejectInput('invalid_input');
  }
  const sanitized = sanitizePlainValue(input, 0, new Set());
  if (!sanitized.ok) {
    return rejectInput(sanitized.reason);
  }
  const root = sanitized.value;
  const topKeyCheck = checkAllowedKeys(root, TOP_LEVEL_KEYS);
  if (!topKeyCheck.ok) {
    return rejectInput(topKeyCheck.reason);
  }
  if (!hasOwn(root, 'mode') || typeof root.mode !== 'string' || !VALID_MODES.has(root.mode)) {
    return rejectInput('invalid_mode');
  }
  if (!hasOwn(root, 'world') || !isPlainRecord(root.world)) {
    return rejectInput('invalid_world');
  }

  const supported = parseSupported(root.supported);
  if (!supported.ok) {
    return rejectInput(supported.reason);
  }

  const rawGaps = [];
  const requirements = parseRequirements(root.requirements, rawGaps);
  if (!requirements.ok) {
    return rejectInput(requirements.reason);
  }
  const available = parseAvailable(root.available, rawGaps);
  if (!available.ok) {
    return rejectInput(available.reason);
  }

  const worldCheck = reviewWorld(root.mode, root.world, supported.value, rawGaps);
  if (!worldCheck.ok) {
    return rejectInput(worldCheck.reason);
  }

  const { enabled, disabled } = reviewCapabilities(
    requirements.value,
    available.value,
    supported.value,
    rawGaps
  );
  const gaps = finalizeGaps(rawGaps);
  const hasBlocking = gaps.some((g) => g.blocking);

  if (hasBlocking) {
    const allReqDisabled = Object.freeze([...requirements.value.keys()].sort(compareCodePoint));
    return Object.freeze({
      ok: false,
      enabled: EMPTY_FROZEN_ARRAY,
      disabled: allReqDisabled,
      gaps,
      reason: pickPrimaryReason(gaps),
    });
  }

  return Object.freeze({
    ok: true,
    enabled: Object.freeze(enabled),
    disabled: Object.freeze(disabled),
    gaps,
  });
}
