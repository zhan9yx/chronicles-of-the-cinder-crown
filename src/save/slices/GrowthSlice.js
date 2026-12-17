/**
 * @file src/save/slices/GrowthSlice.js
 * Transactional `SessionSnapshots` slice definition, descriptor-safe raw-bag
 * guard, deterministic `rulesDigest`, cold-read validator with active/dormant
 * world cross-checking, and deferred attach/park/detach lifecycle helper for
 * Turn 21 individual growth, sub-professions, and receipts
 * (docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md section 7.2).
 *
 * Persisted path (registered in `SessionServices` strictly between `seedState`
 * and `atomicWorld`):
 * - `extensions.tier0Services.growth` (legacy alias `tier0Services.growth`)
 * - Version: `1`
 * - Exact top-level shape (omitted completely when there is no policy marker
 *   and no delta, including clearing v1 `priorServices.growth` residue):
 *   `{ version, worldId, generatorVersion, rulesDigest, policy, members, professions, receipts }`
 *
 * Exports and production consumers (5 named exports, mirroring `SeedStateSlice.js`):
 * - `assertSafeGrowthState`: `src/app/SessionServices.js` (`WP-21W`),
 *   `src/app/WorldSystemBinding.js` (`WP-21AG` `validateSeedEntry`)
 * - `createGrowthSlice`: `src/app/SessionServices.js` (`WP-21W`)
 * - `attachGrowthRuntime`: `src/app/SessionServices.js` (`WP-21W` -> `WP-21AG` `WorldSystemBinding` / `main.js`)
 * - `computeGrowthRulesDigest`: `src/app/SeedSession.js` (`WP-21W`),
 *   `src/app/GrowthRuntime.js` (`WP-21AF`)
 * - `validateGrowthSnapshot`: `src/app/SeedSession.js` (`WP-21W`),
 *   `src/app/GrowthRuntime.js` (`WP-21AF`), `src/app/WorldSystemBinding.js` (`WP-21AG`)
 *
 * Guarantees:
 * - Zero mutable module state, zero clocks, zero RNG, zero timers, zero DOM /
 *   Three.js / network / `src/main.js` / `WP-21X` imports, and zero mutation of
 *   caller inputs or borrowed adapters.
 * - Own enumerable data descriptors only; never invokes getters; rejects
 *   dangerous keys, symbol keys, non-enumerable properties, non-plain objects,
 *   sparse or extra-key arrays, non-finite numbers, cycles, depth overflow,
 *   functions, `undefined`, thenables, async/generator adapters, and forbidden
 *   persisted fields (bones, rigs, models, cues, temporary forms, permit
 *   tokens, ports, full observation logs, and duplicated roster/HP/position).
 * - Delegates `professions` and profession `receipts` validation directly to
 *   `createProfessionProgress` (`WP-21P`) for a single source of truth.
 * - Enforces per-world capacity bounds without silent eviction of pending
 *   writes or unique title/slot claims.
 * - Default solo-only authority for live attachment/restore of growth state;
 *   host and guest authorities cannot apply or overwrite parked solo state.
 */

import { computeDeterministicHash128, parseIdentityId } from '../../core/IdentityIds.js';
import { createProfessionProgress } from '../../domain/professions/ProfessionProgress.js';
import { reviewSeed } from '../../world/generation/WorldCompatibility.js';

const GROWTH_SLICE_KEY = 'extensions.tier0Services.growth';
const GROWTH_SLICE_ALIAS = 'tier0Services.growth';
const GROWTH_SLICE_VERSION = 1;
const RULES_DIGEST_VERSION = 1;

const MAX_JSON_DEPTH = 32;
const MAX_ID_LENGTH = 256;
const MAX_SOURCE_ID_LENGTH = 512;
const MAX_WILD_ID_LENGTH = 2048;
const DEFAULT_MAX_MEMBERS = 4096;
const HARD_MAX_MEMBERS = 16384;
const DEFAULT_MAX_RECEIPTS = 4096;
const HARD_MAX_RECEIPTS = 65536;
const DEFAULT_MAX_TITLES = 1024;
const HARD_MAX_TITLES = 16384;
const DEFAULT_MAX_FLOORS = 4096;
const HARD_MAX_FLOORS = 16384;
const DEFAULT_MAX_PENDING_SYNC = 1024;
const HARD_MAX_PENDING_SYNC = 4096;
const MAX_TAGS_PER_MEMBER = 32;
const MAX_EVIDENCE_PER_MEMBER = 512;
const MAX_WATERMARK_EXCEPTIONS = 256;
const MAX_PENDING_ENTRIES = 256;
const MAX_MASTERY_FLAGS = 256;
const MAX_KNOWN_SET_SIZE = 16384;

const HEX32_RE = /^[0-9a-f]{32}$/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const REJECT_TAG = Symbol('growth_slice_reject');

const TOP_KEYS = Object.freeze([
  'version',
  'worldId',
  'generatorVersion',
  'rulesDigest',
  'policy',
  'members',
  'professions',
  'receipts',
]);
const TOP_KEY_SET = new Set(TOP_KEYS);

const AUTHORITATIVE_GROWTH_FLAGS = Object.freeze([
  'evolution',
  'expansion',
  'professions',
  'roles',
]);
const AUTHORITATIVE_GROWTH_FLAG_SET = new Set(AUTHORITATIVE_GROWTH_FLAGS);

const RULES_BASIS_KEYS = new Set([
  'version',
  'policyVersion',
  'poolVersion',
  'rulesVersion',
  'generatorVersion',
  'authorities',
  'growth',
  'roles',
  'evolution',
  'expansion',
  'professions',
  'catalog',
  'policy',
  'digest',
]);

const RULES_IGNORED_KEYS = new Set([
  'motion',
  'trace',
  'traceLimit',
  'tracePolicyVersion',
  'tracePrivateKeys',
  'dialogue',
  'presentation',
  'render',
  'lod',
  'quality',
  'growthPorts',
  'ports',
  'worldPorts',
  'ephemeral',
  'transient',
  'tempSource',
  'cue',
  'cues',
  'observer',
  'observers',
  'chooseIntent',
  'authorizeNaming',
]);

const POLICY_KEYS = new Set([
  'version',
  'policyVersion',
  'poolVersion',
  'rulesVersion',
  'expansion',
  'roles',
  'evolution',
  'professions',
  'adopted',
  'createdAtGeneratorVersion',
]);

const VALID_OWNER_KINDS = new Set(['camp', 'site', 'resident', 'party', 'domestic']);

const MEMBER_KEYS = new Set([
  'actorId',
  'ownerKind',
  'campId',
  'siteId',
  'worldId',
  'revision',
  'roleId',
  'tags',
  'tier',
  'speciesId',
  'baseSpeciesId',
  'permanentForm',
  'residence',
  'usedEvidence',
  'identityKey',
  'lineageRootId',
  'tombstone',
  'alive',
  'evolutionReceiptId',
  'titleId',
  'requiresExpansion',
]);

const PERMANENT_FORM_KEYS = new Set([
  'speciesId',
  'formId',
  'fromExpansion',
  'edgeId',
  'appliedDay',
  'receiptId',
]);

const RESIDENCE_KEYS = new Set([
  'originCampId',
  'campId',
  'siteId',
  'originSpeciesId',
  'speciesId',
  'targetSpeciesId',
  'biomeKey',
  'lookBiomeKey',
  'edgeId',
  'receiptId',
  'version',
  'kind',
  'fromExpansion',
]);

const TOMBSTONE_KEYS = new Set([
  'dead',
  'day',
  'reason',
  'receiptId',
  'speciesId',
  'tier',
  'uniqueSlot',
]);

const PROFESSIONS_KEYS = new Set(['subjects', 'legacyBaselines', 'pendingSync']);

const PENDING_SYNC_KEYS = new Set([
  'worldId',
  'actorId',
  'passportId',
  'targetRevision',
  'entries',
]);

const PASSPORT_ENTRY_KEYS = new Set(['professionId', 'rank', 'experience', 'masteryFlags']);

const RECEIPTS_KEYS = new Set([
  'entries',
  'compactedFloors',
  'evolution',
  'titles',
  'watermarks',
]);

const EVOLUTION_RECEIPT_KEYS = new Set([
  'receiptId',
  'worldId',
  'commandId',
  'issuerId',
  'actorId',
  'campId',
  'siteId',
  'edgeId',
  'fromSpeciesId',
  'toSpeciesId',
  'fromForm',
  'toForm',
  'titleId',
  'permitId',
  'permitRevision',
  'day',
  'revision',
  'status',
  'payloadDigest',
  'uniqueSlot',
  'archived',
]);

const TITLE_CLAIM_KEYS = new Set([
  'titleId',
  'worldId',
  'actorId',
  'issuerId',
  'permitId',
  'receiptId',
  'day',
  'active',
  'unique',
]);

const WATERMARK_KEYS = new Set(['worldId', 'scope', 'key', 'floor', 'exceptions']);

const FORBIDDEN_PERSISTED_KEYS = new Set([
  'bone',
  'bones',
  'skeleton',
  'mesh',
  'meshes',
  'model',
  'geometry',
  'material',
  'materials',
  'texture',
  'textures',
  'rig',
  'rigHandle',
  'scene',
  'object3d',
  'group',
  'handle',
  'handles',
  'joints',
  'jointLimits',
  'basePose',
  'pose',
  'poses',
  'currentPose',
  'activePose',
  'cue',
  'cues',
  'attention',
  'attentionCue',
  'activeCue',
  'temporaryForm',
  'tempForm',
  'animState',
  'clip',
  'timeline',
  'permitToken',
  'token',
  'authToken',
  'secret',
  'secrets',
  'authorizeNaming',
  'authorize',
  'worldSeed',
  'ports',
  'growthPorts',
  'worldPorts',
  'adapter',
  'callback',
  'callbacks',
  'handler',
  'listener',
  'listeners',
  'subscription',
  'subscriptions',
  'session',
  'runtime',
  'store',
  'inventory',
  'clock',
  'rng',
  'roll',
  'chooseIntent',
  'onFact',
  'onOutcome',
  'trace',
  'traces',
  'traceLog',
  'traceLogs',
  'traceEntries',
  'fullTrace',
  'observationLog',
  'observationLogs',
  'observations',
  'decisionLog',
  'decisionLogs',
  'causalTrace',
  'roster',
  'actors',
  'appearances',
  'hp',
  'hpRatio',
  'maxHp',
  'pos',
  'position',
  'positions',
  'equippedIds',
  'inventorySlots',
  'statusEffects',
  'statuses',
  'availableActions',
  'memory',
  'morale',
  'morphHash',
  'appearanceHash',
  'paletteId',
]);

const VALIDATE_OPTIONS_KEYS = new Set([
  'worldId',
  'generatorVersion',
  'supportedGeneratorVersions',
  'expectedRulesDigest',
  'maxMembers',
  'maxReceipts',
  'maxTitles',
  'maxFloors',
  'maxPendingSync',
  'requireSorted',
  'unifiedWorld',
  'worldActors',
  'knownRoleIds',
  'knownTagIds',
  'knownEdgeIds',
  'knownSpeciesIds',
  'knownPolicyVersions',
  'previousSnapshot',
  'enforceRetention',
  'expansionPackApproved',
  'seedConfig',
]);

const SLICE_OPTIONS_KEYS = new Set([
  'expectedRulesDigest',
  'maxMembers',
  'maxReceipts',
  'maxTitles',
  'maxFloors',
  'maxPendingSync',
  'requireSorted',
  'knownRoleIds',
  'knownTagIds',
  'knownEdgeIds',
  'knownSpeciesIds',
  'knownPolicyVersions',
  'expansionPackApproved',
]);

const ATTACH_OPTIONS_KEYS = new Set([
  'park',
  'expectedRulesDigest',
  'unifiedWorld',
  'worldActors',
  'expansionPackApproved',
  'knownRoleIds',
  'knownTagIds',
  'knownEdgeIds',
  'knownSpeciesIds',
  'knownPolicyVersions',
  'requireSorted',
  'maxMembers',
  'maxReceipts',
  'maxTitles',
  'maxFloors',
  'maxPendingSync',
]);

const PREPARE_PHASE_ORDER = Object.freeze([
  'catalog',
  'residence',
  'members',
  'professions',
  'receipts',
  'swap',
]);

const EXPANSION_DISABLED_TOKENS = new Set([
  'growth',
  'seed.growth',
  'growth.expansion',
  'seed.growth.expansion',
  'pack_fauna_creature_families_expansion',
]);

const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const EMPTY_FROZEN_ARRAY = Object.freeze([]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason, extra) =>
  Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isPosSafeInt = (v) => isSafeInt(v) && v >= 1;
const isNonNegSafeInt = (v) => isSafeInt(v) && v >= 0;
const isNonEmptyTrimmed = (v, maxLen = MAX_ID_LENGTH) =>
  typeof v === 'string' &&
  v.length > 0 &&
  v.length <= maxLen &&
  v.trim() === v &&
  !CONTROL_CHAR_RE.test(v) &&
  !DANGEROUS_KEYS.has(v);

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

function compareTuples(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const cmp = compareCodePoint(String(a[i] ?? ''), String(b[i] ?? ''));
    if (cmp !== 0) return cmp;
  }
  return a.length - b.length;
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

function isReject(value) {
  return value !== null && typeof value === 'object' && hasOwn(value, REJECT_TAG);
}

function makeReject(reason, path) {
  return path ? { [REJECT_TAG]: reason, path } : { [REJECT_TAG]: reason };
}

function isValidTypedId(value, expectedKind, maxLen = MAX_ID_LENGTH) {
  if (!isNonEmptyTrimmed(value, maxLen)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === expectedKind;
}

function isValidWorldId(value) {
  return isValidTypedId(value, 'world', MAX_ID_LENGTH);
}

function joinPath(base, key) {
  return base ? `${base}.${key}` : String(key);
}

function readOwnData(obj, key) {
  if (obj === null || typeof obj !== 'object') return { ok: true, found: false, value: undefined };
  if (DANGEROUS_KEYS.has(key)) return { ok: false, reason: 'dangerous_property' };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
  if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
  return { ok: true, found: true, value: desc.value };
}

function readAllowedShallow(value, allowed, invalidReason, path = '', maxKeys = 64) {
  if (!isPlainRecord(value)) return fail(invalidReason, path ? { path } : undefined);
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return fail(invalidReason, path ? { path } : undefined);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key', path ? { path } : undefined);
    const kp = joinPath(path, k);
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property', { path: kp });
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property', { path: kp });
    if (!hasOwn(desc, 'value')) return fail('accessor_property', { path: kp });
    if (FORBIDDEN_PERSISTED_KEYS.has(k) && (!allowed || !allowed.has(k))) {
      return fail('forbidden_persisted_field', { path: kp });
    }
    if (allowed && !allowed.has(k)) return fail('unknown_field', { path: kp });
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function readOptionsShallow(value, allowed, invalidReason, maxKeys = 64) {
  if (!isPlainRecord(value)) return fail(invalidReason);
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

function cloneFrozenJson(value, depth, seen, path = '', checkForbidden = false) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return makeReject('non_finite_number', path);
    return value === 0 ? 0 : value;
  }
  if (typeof value === 'function') return makeReject('function_not_allowed', path);
  if (typeof value !== 'object') return makeReject('invalid_json', path);
  if (depth > MAX_JSON_DEPTH) return makeReject('json_too_deep', path);
  if (seen.has(value)) return makeReject('circular_json', path);
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return makeReject('invalid_json', path);
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const item = cloneFrozenJson(value[i], depth + 1, seen, `${path}[${i}]`, checkForbidden);
        if (isReject(item)) return item;
        out[i] = item;
      }
      return Object.freeze(out);
    }
    if (!isPlainRecord(value)) return makeReject('invalid_json', path);
    const keys = Reflect.ownKeys(value);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string') return makeReject('invalid_field_key', path);
      const kp = joinPath(path, k);
      if (DANGEROUS_KEYS.has(k)) return makeReject('dangerous_property', kp);
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable) return makeReject('non_enumerable_property', kp);
      if (!hasOwn(desc, 'value')) return makeReject('accessor_property', kp);
      if (checkForbidden && FORBIDDEN_PERSISTED_KEYS.has(k)) {
        return makeReject('forbidden_persisted_field', kp);
      }
      const child = cloneFrozenJson(desc.value, depth + 1, seen, kp, checkForbidden);
      if (isReject(child)) return child;
      Object.defineProperty(out, k, {
        value: child,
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

function canonicalizeDigestValue(value, depth, seen, path = '') {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return makeReject('non_finite_number', path);
    return value === 0 ? 0 : value;
  }
  if (value === undefined || typeof value === 'function') return undefined;
  if (typeof value !== 'object') return makeReject('invalid_rules_basis', path);
  if (depth > MAX_JSON_DEPTH) return makeReject('json_too_deep', path);
  if (seen.has(value)) return makeReject('circular_json', path);
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return makeReject('invalid_rules_basis', path);
      const items = [];
      let allStrings = true;
      let allIdRecords = true;
      for (let i = 0; i < value.length; i += 1) {
        const c = canonicalizeDigestValue(value[i], depth + 1, seen, `${path}[${i}]`);
        if (isReject(c)) return c;
        if (c === undefined) continue;
        if (typeof c !== 'string') allStrings = false;
        if (!isPlainRecord(c) || typeof c.id !== 'string') allIdRecords = false;
        items.push(c);
      }
      if (items.length > 1) {
        if (allStrings) {
          items.sort(compareCodePoint);
        } else if (allIdRecords) {
          items.sort((a, b) => {
            const byId = compareCodePoint(a.id, b.id);
            return byId !== 0 ? byId : compareCodePoint(JSON.stringify(a), JSON.stringify(b));
          });
        }
      }
      return items;
    }
    if (!isPlainRecord(value)) return makeReject('invalid_rules_basis', path);
    const rawKeys = Reflect.ownKeys(value);
    const strKeys = [];
    for (let i = 0; i < rawKeys.length; i += 1) {
      const k = rawKeys[i];
      if (typeof k !== 'string') return makeReject('invalid_field_key', path);
      const kp = joinPath(path, k);
      if (DANGEROUS_KEYS.has(k)) return makeReject('dangerous_property', kp);
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable) return makeReject('non_enumerable_property', kp);
      if (!hasOwn(desc, 'value')) return makeReject('accessor_property', kp);
      if (RULES_IGNORED_KEYS.has(k)) continue;
      if (typeof desc.value === 'function' || desc.value === undefined) continue;
      strKeys.push(k);
    }
    strKeys.sort(compareCodePoint);
    const out = {};
    for (let i = 0; i < strKeys.length; i += 1) {
      const k = strKeys[i];
      const c = canonicalizeDigestValue(value[k], depth + 1, seen, joinPath(path, k));
      if (isReject(c)) return c;
      if (c !== undefined) out[k] = c;
    }
    return out;
  } finally {
    seen.delete(value);
  }
}

function normalizeAuthorities(raw, path) {
  const out = { evolution: false, expansion: false, professions: false, roles: false };
  if (raw === undefined || raw === null || raw === false) return { ok: true, value: out };
  if (Array.isArray(raw)) {
    if (!isDensePlainArray(raw) || raw.length > 64) {
      return fail('invalid_rules_basis', { path });
    }
    for (let i = 0; i < raw.length; i += 1) {
      const item = raw[i];
      if (typeof item !== 'string') return fail('invalid_rules_basis', { path: `${path}[${i}]` });
      if (RULES_IGNORED_KEYS.has(item)) continue;
      if (AUTHORITATIVE_GROWTH_FLAG_SET.has(item)) {
        out[item] = true;
      } else {
        return fail('unknown_field', { path: `${path}[${i}]` });
      }
    }
    return { ok: true, value: out };
  }
  if (!isPlainRecord(raw)) return fail('invalid_rules_basis', { path });
  const keys = Reflect.ownKeys(raw);
  if (keys.length > 64) return fail('invalid_rules_basis', { path });
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key', { path });
    const kp = joinPath(path, k);
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property', { path: kp });
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property', { path: kp });
    if (!hasOwn(desc, 'value')) return fail('accessor_property', { path: kp });
    if (k === 'version' || RULES_IGNORED_KEYS.has(k) || typeof desc.value === 'function') continue;
    if (!AUTHORITATIVE_GROWTH_FLAG_SET.has(k)) return fail('unknown_field', { path: kp });
    if (desc.value === undefined) continue;
    if (typeof desc.value !== 'boolean') return fail('invalid_rules_basis', { path: kp });
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function isVersionTag(value) {
  return isPosSafeInt(value) || isNonEmptyTrimmed(value, 128);
}

function isPoolVersionTag(value) {
  return isNonNegSafeInt(value) || isNonEmptyTrimmed(value, 128);
}

/**
 * Computes a deterministic 32-character lowercase hex digest over versioned
 * growth policy, enabled authoritative subset (`roles`, `expansion`,
 * `evolution`, `professions`), and ordered catalogs using the repository's
 * `computeDeterministicHash128`.
 *
 * Pure presentation options (`motion`, `presentation`, `lod`, `quality`,
 * `render`, `dialogue`), `trace` toggles, functions, `growthPorts`, and
 * ephemeral sources/cues are excluded from the digest.
 *
 * Returns frozen `{ ok: true, digest }` or frozen `{ ok: false, reason, path? }`.
 *
 * @param {object} basis
 */
export function computeGrowthRulesDigest(basis) {
  if (!isPlainRecord(basis)) return fail('invalid_rules_basis');
  const rawKeys = Reflect.ownKeys(basis);
  if (rawKeys.length > 64) return fail('invalid_rules_basis');
  const rec = {};
  for (let i = 0; i < rawKeys.length; i += 1) {
    const k = rawKeys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property', { path: k });
    const desc = Object.getOwnPropertyDescriptor(basis, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property', { path: k });
    if (!hasOwn(desc, 'value')) return fail('accessor_property', { path: k });
    if (RULES_IGNORED_KEYS.has(k)) continue;
    if (!RULES_BASIS_KEYS.has(k)) {
      if (typeof desc.value === 'function') continue;
      return fail('unknown_field', { path: k });
    }
    rec[k] = desc.value;
  }

  const version = rec.version === undefined ? RULES_DIGEST_VERSION : rec.version;
  if (!isPosSafeInt(version) || version !== RULES_DIGEST_VERSION) {
    return fail('invalid_version', { path: 'version' });
  }

  if (hasOwn(rec, 'digest') && rec.digest !== undefined && rec.digest !== null) {
    if (typeof rec.digest !== 'string' || !HEX32_RE.test(rec.digest)) {
      return fail('invalid_rules_digest', { path: 'digest' });
    }
    const otherKeys = Object.keys(rec).filter((k) => k !== 'digest' && k !== 'version' && rec[k] !== undefined);
    if (otherKeys.length === 0) {
      return Object.freeze({ ok: true, digest: rec.digest });
    }
  }

  const payload = { version };
  if (hasOwn(rec, 'generatorVersion') && rec.generatorVersion !== undefined && rec.generatorVersion !== null) {
    if (!isPosSafeInt(rec.generatorVersion)) {
      return fail('invalid_generator_version', { path: 'generatorVersion' });
    }
    payload.generatorVersion = rec.generatorVersion;
  }
  if (hasOwn(rec, 'policyVersion') && rec.policyVersion !== undefined && rec.policyVersion !== null) {
    if (!isVersionTag(rec.policyVersion)) return fail('invalid_rules_basis', { path: 'policyVersion' });
    payload.policyVersion = rec.policyVersion;
  }
  if (hasOwn(rec, 'rulesVersion') && rec.rulesVersion !== undefined && rec.rulesVersion !== null) {
    if (!isVersionTag(rec.rulesVersion)) return fail('invalid_rules_basis', { path: 'rulesVersion' });
    payload.rulesVersion = rec.rulesVersion;
  }
  if (hasOwn(rec, 'poolVersion') && rec.poolVersion !== undefined && rec.poolVersion !== null) {
    if (!isPoolVersionTag(rec.poolVersion)) return fail('invalid_rules_basis', { path: 'poolVersion' });
    payload.poolVersion = rec.poolVersion;
  }

  const hasAuth = hasOwn(rec, 'authorities') && rec.authorities !== undefined;
  const hasGrowth = hasOwn(rec, 'growth') && rec.growth !== undefined;
  if (hasAuth || hasGrowth) {
    const authRes = normalizeAuthorities(hasAuth ? rec.authorities : rec.growth, hasAuth ? 'authorities' : 'growth');
    if (!authRes.ok) return authRes;
    if (hasAuth && hasGrowth) {
      const gRes = normalizeAuthorities(rec.growth, 'growth');
      if (!gRes.ok) return gRes;
      for (let i = 0; i < AUTHORITATIVE_GROWTH_FLAGS.length; i += 1) {
        const f = AUTHORITATIVE_GROWTH_FLAGS[i];
        if (authRes.value[f] !== gRes.value[f]) {
          return fail('rules_basis_conflict', { path: `authorities.${f}` });
        }
      }
    }
    payload.authorities = authRes.value;
  }

  for (const field of ['policy', 'roles', 'evolution', 'expansion', 'professions', 'catalog']) {
    if (!hasOwn(rec, field) || rec[field] === undefined || rec[field] === null) continue;
    if (typeof rec[field] === 'function') continue;
    const canon = canonicalizeDigestValue(rec[field], 0, new Set(), field);
    if (isReject(canon)) return fail(canon[REJECT_TAG], canon.path ? { path: canon.path } : undefined);
    if (canon !== undefined) payload[field] = canon;
  }

  const ordered = {};
  const sortedKeys = Object.keys(payload).sort(compareCodePoint);
  for (let i = 0; i < sortedKeys.length; i += 1) {
    ordered[sortedKeys[i]] = payload[sortedKeys[i]];
  }
  const digest = computeDeterministicHash128(JSON.stringify(ordered));

  if (hasOwn(rec, 'digest') && rec.digest !== undefined && rec.digest !== null && rec.digest !== digest) {
    return fail('rules_digest_mismatch', { path: 'digest' });
  }
  return Object.freeze({ ok: true, digest });
}

function readBoundedInt(opt, key, defaultVal, hardMax, allowZero = true) {
  if (!hasOwn(opt, key) || opt[key] === undefined) return { ok: true, value: defaultVal };
  const v = opt[key];
  const valid = allowZero ? isNonNegSafeInt(v) : isPosSafeInt(v);
  if (!valid || v > hardMax) return fail('invalid_options', { path: key });
  return { ok: true, value: v === 0 ? 0 : v };
}

function readKnownSet(opt, key, allowNumbers = false) {
  if (!hasOwn(opt, key) || opt[key] === undefined || opt[key] === null) {
    return { ok: true, value: null };
  }
  const raw = opt[key];
  const set = new Set();
  if (raw instanceof Set) {
    if (raw.size > MAX_KNOWN_SET_SIZE) return fail('invalid_options', { path: key });
    for (const item of raw) {
      if (isNonEmptyTrimmed(item)) set.add(item);
      else if (allowNumbers && isPosSafeInt(item)) set.add(item);
      else return fail('invalid_options', { path: key });
    }
    return { ok: true, value: set };
  }
  if (isDensePlainArray(raw) && raw.length <= MAX_KNOWN_SET_SIZE) {
    for (let i = 0; i < raw.length; i += 1) {
      const item = raw[i];
      if (isNonEmptyTrimmed(item)) set.add(item);
      else if (allowNumbers && isPosSafeInt(item)) set.add(item);
      else return fail('invalid_options', { path: `${key}[${i}]` });
    }
    return { ok: true, value: set };
  }
  return fail('invalid_options', { path: key });
}

function hasPolicyMarker(policy) {
  if (policy === null || policy === undefined || typeof policy !== 'object') return false;
  if (hasOwn(policy, 'poolVersion') && policy.poolVersion !== null && policy.poolVersion !== undefined) return true;
  if (hasOwn(policy, 'policyVersion') && policy.policyVersion !== null && policy.policyVersion !== undefined) return true;
  if (hasOwn(policy, 'rulesVersion') && policy.rulesVersion !== null && policy.rulesVersion !== undefined) return true;
  return Boolean(
    policy.expansion === true ||
      policy.roles === true ||
      policy.evolution === true ||
      policy.professions === true ||
      policy.adopted === true
  );
}

function policyRequiresExpansion(policy) {
  if (!policy || typeof policy !== 'object') return false;
  if (policy.expansion === true) return true;
  if (
    hasOwn(policy, 'poolVersion') &&
    policy.poolVersion !== null &&
    policy.poolVersion !== undefined &&
    policy.poolVersion !== 0 &&
    policy.poolVersion !== 'legacy'
  ) {
    return true;
  }
  return false;
}

function validatePolicy(raw, generatorVersion, knownPolicyVersions) {
  if (raw === null) return { ok: true, value: null };
  const checked = readAllowedShallow(raw, POLICY_KEYS, 'invalid_policy', 'policy', 16);
  if (!checked.ok) return checked;
  const rec = checked.value;
  const out = {};
  if (hasOwn(rec, 'version')) {
    if (!isSafeInt(rec.version)) return fail('invalid_policy', { path: 'policy.version' });
    if (rec.version < 1) return fail('stale_version', { path: 'policy.version' });
    if (rec.version > 1) return fail('unsupported_version', { path: 'policy.version' });
    out.version = 1;
  }
  if (hasOwn(rec, 'policyVersion')) {
    if (rec.policyVersion !== null && !isVersionTag(rec.policyVersion)) {
      return fail('invalid_policy', { path: 'policy.policyVersion' });
    }
    if (knownPolicyVersions && rec.policyVersion !== null && !knownPolicyVersions.has(rec.policyVersion)) {
      return fail('unknown_rule', { path: 'policy.policyVersion' });
    }
    out.policyVersion = rec.policyVersion;
  }
  if (hasOwn(rec, 'rulesVersion')) {
    if (rec.rulesVersion !== null && !isVersionTag(rec.rulesVersion)) {
      return fail('invalid_policy', { path: 'policy.rulesVersion' });
    }
    out.rulesVersion = rec.rulesVersion;
  }
  if (hasOwn(rec, 'poolVersion')) {
    if (rec.poolVersion !== null && !isPoolVersionTag(rec.poolVersion)) {
      return fail('invalid_policy', { path: 'policy.poolVersion' });
    }
    out.poolVersion = rec.poolVersion;
  }
  for (const flag of ['expansion', 'roles', 'evolution', 'professions', 'adopted']) {
    if (hasOwn(rec, flag)) {
      if (typeof rec[flag] !== 'boolean') return fail('invalid_policy', { path: `policy.${flag}` });
      out[flag] = rec[flag];
    }
  }
  if (hasOwn(rec, 'createdAtGeneratorVersion')) {
    if (!isPosSafeInt(rec.createdAtGeneratorVersion)) {
      return fail('invalid_policy', { path: 'policy.createdAtGeneratorVersion' });
    }
    if (rec.createdAtGeneratorVersion > generatorVersion) {
      return fail('invalid_policy', { path: 'policy.createdAtGeneratorVersion' });
    }
    out.createdAtGeneratorVersion = rec.createdAtGeneratorVersion;
  }
  const sorted = {};
  for (const k of Object.keys(out).sort(compareCodePoint)) sorted[k] = out[k];
  return { ok: true, value: Object.freeze(sorted) };
}

function readUniqueStringList(raw, maxLen, path, requireSorted, maxItemLen = MAX_ID_LENGTH) {
  if (!isDensePlainArray(raw) || raw.length > maxLen) {
    return fail('invalid_list', { path });
  }
  const seen = new Set();
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isNonEmptyTrimmed(item, maxItemLen)) {
      return fail('invalid_list', { path: `${path}[${i}]` });
    }
    if (seen.has(item)) return fail('duplicate_entry', { path: `${path}[${i}]` });
    if (requireSorted && i > 0 && compareCodePoint(raw[i - 1], item) >= 0) {
      return fail('unsorted_list', { path: `${path}[${i}]` });
    }
    seen.add(item);
    out[i] = item;
  }
  if (!requireSorted) out.sort(compareCodePoint);
  return { ok: true, value: Object.freeze(out) };
}

function validatePermanentForm(raw, path, known) {
  if (raw === null) return { ok: true, value: null, fromExpansion: false, receiptId: null };
  if (typeof raw === 'string') {
    if (!isNonEmptyTrimmed(raw)) return fail('invalid_member', { path });
    return { ok: true, value: raw, fromExpansion: false, receiptId: null };
  }
  const checked = readAllowedShallow(raw, PERMANENT_FORM_KEYS, 'invalid_member', path, 16);
  if (!checked.ok) return checked;
  const rec = checked.value;
  if (!hasOwn(rec, 'speciesId') || !isNonEmptyTrimmed(rec.speciesId)) {
    return fail('invalid_member', { path: `${path}.speciesId` });
  }
  if (known.species && !known.species.has(rec.speciesId)) {
    return fail('unknown_rule', { path: `${path}.speciesId` });
  }
  const out = { speciesId: rec.speciesId };
  if (hasOwn(rec, 'formId')) {
    if (rec.formId !== null && !isNonEmptyTrimmed(rec.formId)) {
      return fail('invalid_member', { path: `${path}.formId` });
    }
    out.formId = rec.formId;
  }
  if (hasOwn(rec, 'fromExpansion')) {
    if (typeof rec.fromExpansion !== 'boolean') {
      return fail('invalid_member', { path: `${path}.fromExpansion` });
    }
    out.fromExpansion = rec.fromExpansion;
  }
  if (hasOwn(rec, 'edgeId')) {
    if (rec.edgeId !== null && !isNonEmptyTrimmed(rec.edgeId)) {
      return fail('invalid_member', { path: `${path}.edgeId` });
    }
    if (known.edges && rec.edgeId !== null && !known.edges.has(rec.edgeId)) {
      return fail('unknown_rule', { path: `${path}.edgeId` });
    }
    out.edgeId = rec.edgeId;
  }
  if (hasOwn(rec, 'appliedDay')) {
    if (!isNonNegSafeInt(rec.appliedDay)) {
      return fail('invalid_member', { path: `${path}.appliedDay` });
    }
    out.appliedDay = rec.appliedDay;
  }
  if (hasOwn(rec, 'receiptId')) {
    if (rec.receiptId !== null && !isNonEmptyTrimmed(rec.receiptId)) {
      return fail('invalid_member', { path: `${path}.receiptId` });
    }
    out.receiptId = rec.receiptId;
  }
  const sorted = {};
  for (const k of Object.keys(out).sort(compareCodePoint)) sorted[k] = out[k];
  return {
    ok: true,
    value: Object.freeze(sorted),
    fromExpansion: rec.fromExpansion === true,
    receiptId: typeof rec.receiptId === 'string' ? rec.receiptId : null,
  };
}

function validateResidence(raw, path, known) {
  if (raw === null) return { ok: true, value: null, fromExpansion: false, receiptId: null };
  const checked = readAllowedShallow(raw, RESIDENCE_KEYS, 'invalid_member', path, 24);
  if (!checked.ok) return checked;
  const rec = checked.value;
  const out = {};
  for (const f of ['originCampId', 'campId', 'siteId', 'originSpeciesId', 'speciesId', 'targetSpeciesId', 'biomeKey', 'lookBiomeKey', 'edgeId', 'receiptId', 'kind']) {
    if (!hasOwn(rec, f)) continue;
    if (rec[f] !== null && !isNonEmptyTrimmed(rec[f])) {
      return fail('invalid_member', { path: `${path}.${f}` });
    }
    out[f] = rec[f];
  }
  if (hasOwn(rec, 'version')) {
    if (!isPosSafeInt(rec.version)) return fail('invalid_member', { path: `${path}.version` });
    out.version = rec.version;
  }
  if (hasOwn(rec, 'fromExpansion')) {
    if (typeof rec.fromExpansion !== 'boolean') {
      return fail('invalid_member', { path: `${path}.fromExpansion` });
    }
    out.fromExpansion = rec.fromExpansion;
  }
  if (known.edges && typeof rec.edgeId === 'string' && !known.edges.has(rec.edgeId)) {
    return fail('unknown_rule', { path: `${path}.edgeId` });
  }
  if (known.species) {
    for (const sf of ['originSpeciesId', 'speciesId', 'targetSpeciesId']) {
      if (typeof rec[sf] === 'string' && !known.species.has(rec[sf])) {
        return fail('unknown_rule', { path: `${path}.${sf}` });
      }
    }
  }
  if (Object.keys(out).length === 0) return fail('invalid_member', { path });
  const sorted = {};
  for (const k of Object.keys(out).sort(compareCodePoint)) sorted[k] = out[k];
  return {
    ok: true,
    value: Object.freeze(sorted),
    fromExpansion: rec.fromExpansion === true,
    receiptId: typeof rec.receiptId === 'string' ? rec.receiptId : null,
  };
}

function validateTombstone(raw, path, known) {
  if (raw === null) return { ok: true, value: null };
  const checked = readAllowedShallow(raw, TOMBSTONE_KEYS, 'invalid_member', path, 16);
  if (!checked.ok) return checked;
  const rec = checked.value;
  if (rec.dead !== true) return fail('invalid_tombstone', { path: `${path}.dead` });
  const out = { dead: true };
  if (hasOwn(rec, 'day')) {
    if (!isNonNegSafeInt(rec.day)) return fail('invalid_tombstone', { path: `${path}.day` });
    out.day = rec.day;
  }
  if (hasOwn(rec, 'reason')) {
    if (rec.reason !== null && !isNonEmptyTrimmed(rec.reason, 128)) {
      return fail('invalid_tombstone', { path: `${path}.reason` });
    }
    out.reason = rec.reason;
  }
  if (hasOwn(rec, 'receiptId')) {
    if (rec.receiptId !== null && !isNonEmptyTrimmed(rec.receiptId)) {
      return fail('invalid_tombstone', { path: `${path}.receiptId` });
    }
    out.receiptId = rec.receiptId;
  }
  if (hasOwn(rec, 'speciesId')) {
    if (rec.speciesId !== null && !isNonEmptyTrimmed(rec.speciesId)) {
      return fail('invalid_tombstone', { path: `${path}.speciesId` });
    }
    if (known.species && rec.speciesId !== null && !known.species.has(rec.speciesId)) {
      return fail('unknown_rule', { path: `${path}.speciesId` });
    }
    out.speciesId = rec.speciesId;
  }
  if (hasOwn(rec, 'tier')) {
    if (!isSafeInt(rec.tier) || rec.tier < 0 || rec.tier > 4) {
      return fail('invalid_tombstone', { path: `${path}.tier` });
    }
    out.tier = rec.tier;
  }
  if (hasOwn(rec, 'uniqueSlot')) {
    if (rec.uniqueSlot !== null && !isNonEmptyTrimmed(rec.uniqueSlot)) {
      return fail('invalid_tombstone', { path: `${path}.uniqueSlot` });
    }
    out.uniqueSlot = rec.uniqueSlot;
  }
  const sorted = {};
  for (const k of Object.keys(out).sort(compareCodePoint)) sorted[k] = out[k];
  return { ok: true, value: Object.freeze(sorted) };
}

function memberSortTuple(m) {
  const container =
    typeof m.campId === 'string'
      ? `camp:${m.campId}`
      : typeof m.siteId === 'string'
        ? `site:${m.siteId}`
        : `other:${m.ownerKind ?? ''}`;
  return [container, m.actorId];
}

function validateMembers(raw, snapWorldId, maxMembers, requireSorted, known) {
  if (!isDensePlainArray(raw)) return fail('invalid_members', { path: 'members' });
  if (raw.length > maxMembers) {
    return fail('capacity_exceeded', { path: 'members', limit: maxMembers });
  }
  const seenActors = new Map();
  const normalized = [];
  let requiresExpansion = false;
  let prevTuple = null;

  for (let i = 0; i < raw.length; i += 1) {
    const mPath = `members[${i}]`;
    const checked = readAllowedShallow(raw[i], MEMBER_KEYS, 'invalid_member', mPath, 32);
    if (!checked.ok) return checked;
    const rec = checked.value;

    if (!hasOwn(rec, 'actorId') || !isValidTypedId(rec.actorId, 'actor')) {
      return fail('invalid_member', { path: `${mPath}.actorId` });
    }
    if (!hasOwn(rec, 'revision') || !isNonNegSafeInt(rec.revision)) {
      return fail('invalid_member', { path: `${mPath}.revision` });
    }
    if (hasOwn(rec, 'worldId')) {
      if (!isValidWorldId(rec.worldId)) return fail('invalid_world_id', { path: `${mPath}.worldId` });
      if (rec.worldId !== snapWorldId) return fail('cross_world_identity', { path: `${mPath}.worldId` });
    }

    let ownerKind;
    if (hasOwn(rec, 'ownerKind')) {
      if (typeof rec.ownerKind !== 'string' || !VALID_OWNER_KINDS.has(rec.ownerKind)) {
        return fail('invalid_member', { path: `${mPath}.ownerKind` });
      }
      ownerKind = rec.ownerKind;
    }

    const campId = hasOwn(rec, 'campId') ? rec.campId : undefined;
    const siteId = hasOwn(rec, 'siteId') ? rec.siteId : undefined;
    if (campId !== undefined && campId !== null && !isNonEmptyTrimmed(campId)) {
      return fail('invalid_member', { path: `${mPath}.campId` });
    }
    if (siteId !== undefined && siteId !== null && !isNonEmptyTrimmed(siteId)) {
      return fail('invalid_member', { path: `${mPath}.siteId` });
    }
    if (typeof campId === 'string' && typeof siteId === 'string') {
      return fail('invalid_member', { path: mPath });
    }
    if (ownerKind === 'camp' && typeof campId !== 'string' && !hasOwn(rec, 'tombstone')) {
      return fail('invalid_member', { path: `${mPath}.campId` });
    }
    if (ownerKind === 'site' && typeof siteId !== 'string' && !hasOwn(rec, 'tombstone')) {
      return fail('invalid_member', { path: `${mPath}.siteId` });
    }
    const hasContainer = typeof campId === 'string' || typeof siteId === 'string' || ownerKind !== undefined || hasOwn(rec, 'tombstone');
    if (!hasContainer) return fail('invalid_member', { path: mPath });

    const containerKey =
      typeof campId === 'string'
        ? `camp:${campId}`
        : typeof siteId === 'string'
          ? `site:${siteId}`
          : `other:${ownerKind ?? ''}`;
    if (seenActors.has(rec.actorId)) {
      const prevContainer = seenActors.get(rec.actorId);
      if (prevContainer === containerKey) return fail('duplicate_member', { path: mPath });
      return fail('cross_camp_member', { path: mPath });
    }
    seenActors.set(rec.actorId, containerKey);

    const out = { actorId: rec.actorId, revision: rec.revision };
    if (hasOwn(rec, 'worldId')) out.worldId = rec.worldId;
    if (ownerKind !== undefined) out.ownerKind = ownerKind;
    if (campId !== undefined) out.campId = campId;
    if (siteId !== undefined) out.siteId = siteId;

    if (hasOwn(rec, 'roleId')) {
      if (rec.roleId !== null && !isNonEmptyTrimmed(rec.roleId)) {
        return fail('invalid_member', { path: `${mPath}.roleId` });
      }
      if (known.roles && rec.roleId !== null && !known.roles.has(rec.roleId)) {
        return fail('unknown_rule', { path: `${mPath}.roleId` });
      }
      out.roleId = rec.roleId;
    }
    if (hasOwn(rec, 'tags')) {
      const tagsRes = readUniqueStringList(rec.tags, MAX_TAGS_PER_MEMBER, `${mPath}.tags`, requireSorted);
      if (!tagsRes.ok) return tagsRes;
      if (known.tags) {
        for (let t = 0; t < tagsRes.value.length; t += 1) {
          if (!known.tags.has(tagsRes.value[t])) {
            return fail('unknown_rule', { path: `${mPath}.tags[${t}]` });
          }
        }
      }
      out.tags = tagsRes.value;
    }
    if (hasOwn(rec, 'tier')) {
      if (!isSafeInt(rec.tier) || rec.tier < 0 || rec.tier > 4) {
        return fail('invalid_member', { path: `${mPath}.tier` });
      }
      out.tier = rec.tier;
    }
    if (hasOwn(rec, 'speciesId')) {
      if (!isNonEmptyTrimmed(rec.speciesId)) return fail('invalid_member', { path: `${mPath}.speciesId` });
      if (known.species && !known.species.has(rec.speciesId)) {
        return fail('unknown_rule', { path: `${mPath}.speciesId` });
      }
      out.speciesId = rec.speciesId;
    }
    if (hasOwn(rec, 'baseSpeciesId')) {
      if (!isNonEmptyTrimmed(rec.baseSpeciesId)) {
        return fail('invalid_member', { path: `${mPath}.baseSpeciesId` });
      }
      out.baseSpeciesId = rec.baseSpeciesId;
    }
    if (hasOwn(rec, 'permanentForm')) {
      const pfRes = validatePermanentForm(rec.permanentForm, `${mPath}.permanentForm`, known);
      if (!pfRes.ok) return pfRes;
      out.permanentForm = pfRes.value;
      if (pfRes.fromExpansion) requiresExpansion = true;
    }
    if (hasOwn(rec, 'residence')) {
      const resRes = validateResidence(rec.residence, `${mPath}.residence`, known);
      if (!resRes.ok) return resRes;
      out.residence = resRes.value;
      if (resRes.fromExpansion) requiresExpansion = true;
    }
    if (hasOwn(rec, 'usedEvidence')) {
      const evRes = readUniqueStringList(
        rec.usedEvidence,
        MAX_EVIDENCE_PER_MEMBER,
        `${mPath}.usedEvidence`,
        requireSorted,
        MAX_SOURCE_ID_LENGTH
      );
      if (!evRes.ok) return evRes;
      out.usedEvidence = evRes.value;
    }
    for (const sf of ['identityKey', 'lineageRootId']) {
      if (!hasOwn(rec, sf)) continue;
      if (rec[sf] !== null && !isNonEmptyTrimmed(rec[sf], MAX_SOURCE_ID_LENGTH)) {
        return fail('invalid_member', { path: `${mPath}.${sf}` });
      }
      out[sf] = rec[sf];
    }
    if (hasOwn(rec, 'alive')) {
      if (typeof rec.alive !== 'boolean') return fail('invalid_member', { path: `${mPath}.alive` });
      out.alive = rec.alive;
    }
    if (hasOwn(rec, 'tombstone')) {
      const tbRes = validateTombstone(rec.tombstone, `${mPath}.tombstone`, known);
      if (!tbRes.ok) return tbRes;
      out.tombstone = tbRes.value;
      if (tbRes.value !== null && rec.alive === true) {
        return fail('tombstone_conflict', { path: mPath });
      }
    }
    for (const nf of ['evolutionReceiptId', 'titleId']) {
      if (!hasOwn(rec, nf)) continue;
      if (rec[nf] !== null && !isNonEmptyTrimmed(rec[nf])) {
        return fail('invalid_member', { path: `${mPath}.${nf}` });
      }
      out[nf] = rec[nf];
    }
    if (hasOwn(rec, 'requiresExpansion')) {
      if (typeof rec.requiresExpansion !== 'boolean') {
        return fail('invalid_member', { path: `${mPath}.requiresExpansion` });
      }
      out.requiresExpansion = rec.requiresExpansion;
      if (rec.requiresExpansion) requiresExpansion = true;
    }

    const tuple = memberSortTuple(out);
    if (requireSorted && prevTuple !== null && compareTuples(prevTuple, tuple) >= 0) {
      return fail('unsorted_members', { path: mPath });
    }
    prevTuple = tuple;

    const sorted = {};
    for (const k of Object.keys(out).sort(compareCodePoint)) sorted[k] = out[k];
    normalized.push(Object.freeze(sorted));
  }

  if (!requireSorted) {
    normalized.sort((a, b) => compareTuples(memberSortTuple(a), memberSortTuple(b)));
  }
  return { ok: true, value: Object.freeze(normalized), requiresExpansion };
}

function validatePendingSync(raw, snapWorldId, maxPendingSync, requireSorted) {
  if (!isDensePlainArray(raw)) return fail('invalid_pending_sync', { path: 'professions.pendingSync' });
  if (raw.length > maxPendingSync) {
    return fail('capacity_exceeded', { path: 'professions.pendingSync', limit: maxPendingSync });
  }
  const seen = new Set();
  const out = [];
  let prevTuple = null;
  for (let i = 0; i < raw.length; i += 1) {
    const pPath = `professions.pendingSync[${i}]`;
    const checked = readAllowedShallow(raw[i], PENDING_SYNC_KEYS, 'invalid_pending_sync', pPath, 16);
    if (!checked.ok) return checked;
    const rec = checked.value;
    if (!isValidWorldId(rec.worldId)) return fail('invalid_world_id', { path: `${pPath}.worldId` });
    if (rec.worldId !== snapWorldId) return fail('cross_world_identity', { path: `${pPath}.worldId` });
    if (!isValidTypedId(rec.actorId, 'actor')) return fail('invalid_pending_sync', { path: `${pPath}.actorId` });
    if (!isValidTypedId(rec.passportId, 'passport')) {
      return fail('invalid_pending_sync', { path: `${pPath}.passportId` });
    }
    if (!isNonNegSafeInt(rec.targetRevision)) {
      return fail('invalid_pending_sync', { path: `${pPath}.targetRevision` });
    }
    if (!isDensePlainArray(rec.entries) || rec.entries.length > MAX_PENDING_ENTRIES) {
      return fail('invalid_pending_sync', { path: `${pPath}.entries` });
    }
    const key = JSON.stringify([rec.actorId, rec.passportId]);
    if (seen.has(key)) return fail('duplicate_entry', { path: pPath });
    seen.add(key);

    const seenProf = new Set();
    const entries = [];
    for (let j = 0; j < rec.entries.length; j += 1) {
      const ePath = `${pPath}.entries[${j}]`;
      const ec = readAllowedShallow(rec.entries[j], PASSPORT_ENTRY_KEYS, 'invalid_pending_sync', ePath, 8);
      if (!ec.ok) return ec;
      const e = ec.value;
      if (!isNonEmptyTrimmed(e.professionId)) return fail('invalid_pending_sync', { path: `${ePath}.professionId` });
      if (seenProf.has(e.professionId)) return fail('duplicate_entry', { path: ePath });
      seenProf.add(e.professionId);
      if (!isNonNegSafeInt(e.rank) || !isNonNegSafeInt(e.experience)) {
        return fail('invalid_pending_sync', { path: ePath });
      }
      const entryObj = { professionId: e.professionId, rank: e.rank, experience: e.experience };
      if (hasOwn(e, 'masteryFlags')) {
        const mf = readUniqueStringList(e.masteryFlags, MAX_MASTERY_FLAGS, `${ePath}.masteryFlags`, false);
        if (!mf.ok) return mf;
        entryObj.masteryFlags = mf.value;
      }
      entries.push(Object.freeze(entryObj));
    }
    const tuple = [rec.actorId, rec.passportId];
    if (requireSorted && prevTuple !== null && compareTuples(prevTuple, tuple) >= 0) {
      return fail('unsorted_list', { path: pPath });
    }
    prevTuple = tuple;
    out.push(
      Object.freeze({
        worldId: rec.worldId,
        actorId: rec.actorId,
        passportId: rec.passportId,
        targetRevision: rec.targetRevision,
        entries: Object.freeze(entries),
      })
    );
  }
  if (!requireSorted) {
    out.sort((a, b) => compareTuples([a.actorId, a.passportId], [b.actorId, b.passportId]));
  }
  return { ok: true, value: Object.freeze(out) };
}

function validateEvolutionReceipts(raw, snapWorldId, requireSorted, known) {
  if (!isDensePlainArray(raw)) return fail('invalid_receipts', { path: 'receipts.evolution' });
  const byId = new Map();
  const byCmd = new Set();
  const out = [];
  let prevId = null;
  for (let i = 0; i < raw.length; i += 1) {
    const rPath = `receipts.evolution[${i}]`;
    const checked = readAllowedShallow(raw[i], EVOLUTION_RECEIPT_KEYS, 'invalid_receipts', rPath, 32);
    if (!checked.ok) return checked;
    const rec = checked.value;
    if (!isNonEmptyTrimmed(rec.receiptId)) return fail('invalid_receipts', { path: `${rPath}.receiptId` });
    if (!isValidWorldId(rec.worldId)) return fail('invalid_world_id', { path: `${rPath}.worldId` });
    if (rec.worldId !== snapWorldId) return fail('cross_world_identity', { path: `${rPath}.worldId` });
    if (!isNonEmptyTrimmed(rec.commandId)) return fail('invalid_receipts', { path: `${rPath}.commandId` });
    if (!isNonEmptyTrimmed(rec.issuerId)) return fail('invalid_receipts', { path: `${rPath}.issuerId` });
    if (!isValidTypedId(rec.actorId, 'actor')) return fail('invalid_receipts', { path: `${rPath}.actorId` });
    if (!isNonEmptyTrimmed(rec.edgeId)) return fail('invalid_receipts', { path: `${rPath}.edgeId` });
    if (known.edges && !known.edges.has(rec.edgeId)) {
      return fail('unknown_rule', { path: `${rPath}.edgeId` });
    }
    if (byId.has(rec.receiptId)) return fail('duplicate_receipt', { path: rPath });
    const cmdKey = JSON.stringify([rec.worldId, rec.issuerId, rec.commandId]);
    if (byCmd.has(cmdKey)) return fail('duplicate_receipt_command', { path: rPath });
    if (hasOwn(rec, 'status') && rec.status !== 'committed') {
      return fail('uncommitted_receipt', { path: `${rPath}.status` });
    }
    if (hasOwn(rec, 'payloadDigest') && rec.payloadDigest !== null) {
      if (typeof rec.payloadDigest !== 'string' || !HEX32_RE.test(rec.payloadDigest)) {
        return fail('invalid_receipts', { path: `${rPath}.payloadDigest` });
      }
    }
    for (const nf of ['campId', 'siteId', 'fromSpeciesId', 'toSpeciesId', 'fromForm', 'toForm', 'titleId', 'permitId', 'uniqueSlot']) {
      if (hasOwn(rec, nf) && rec[nf] !== null && !isNonEmptyTrimmed(rec[nf])) {
        return fail('invalid_receipts', { path: `${rPath}.${nf}` });
      }
    }
    for (const intF of ['permitRevision', 'day', 'revision']) {
      if (hasOwn(rec, intF) && !isNonNegSafeInt(rec[intF])) {
        return fail('invalid_receipts', { path: `${rPath}.${intF}` });
      }
    }
    if (hasOwn(rec, 'archived') && typeof rec.archived !== 'boolean') {
      return fail('invalid_receipts', { path: `${rPath}.archived` });
    }
    if (requireSorted && prevId !== null && compareCodePoint(prevId, rec.receiptId) >= 0) {
      return fail('unsorted_list', { path: rPath });
    }
    prevId = rec.receiptId;
    const sorted = {};
    for (const k of Object.keys(rec).sort(compareCodePoint)) sorted[k] = rec[k];
    const frozen = Object.freeze(sorted);
    byId.set(rec.receiptId, frozen);
    byCmd.add(cmdKey);
    out.push(frozen);
  }
  if (!requireSorted) {
    out.sort((a, b) => compareCodePoint(a.receiptId, b.receiptId));
  }
  return { ok: true, value: Object.freeze(out), byId };
}

function validateTitles(raw, snapWorldId, maxTitles, requireSorted, evoById) {
  if (!isDensePlainArray(raw)) return fail('invalid_receipts', { path: 'receipts.titles' });
  if (raw.length > maxTitles) {
    return fail('capacity_exceeded', { path: 'receipts.titles', limit: maxTitles });
  }
  const byId = new Map();
  const out = [];
  let prevId = null;
  for (let i = 0; i < raw.length; i += 1) {
    const tPath = `receipts.titles[${i}]`;
    const checked = readAllowedShallow(raw[i], TITLE_CLAIM_KEYS, 'invalid_receipts', tPath, 16);
    if (!checked.ok) return checked;
    const rec = checked.value;
    if (!isNonEmptyTrimmed(rec.titleId)) return fail('invalid_receipts', { path: `${tPath}.titleId` });
    if (!isValidWorldId(rec.worldId)) return fail('invalid_world_id', { path: `${tPath}.worldId` });
    if (rec.worldId !== snapWorldId) return fail('cross_world_identity', { path: `${tPath}.worldId` });
    if (!isValidTypedId(rec.actorId, 'actor')) return fail('invalid_receipts', { path: `${tPath}.actorId` });
    if (!isNonEmptyTrimmed(rec.issuerId)) return fail('invalid_receipts', { path: `${tPath}.issuerId` });
    if (byId.has(rec.titleId)) return fail('duplicate_title_claim', { path: tPath });
    if (hasOwn(rec, 'permitId') && rec.permitId !== null && !isNonEmptyTrimmed(rec.permitId)) {
      return fail('invalid_receipts', { path: `${tPath}.permitId` });
    }
    if (hasOwn(rec, 'receiptId') && rec.receiptId !== null) {
      if (!isNonEmptyTrimmed(rec.receiptId)) return fail('invalid_receipts', { path: `${tPath}.receiptId` });
      const linked = evoById.get(rec.receiptId);
      if (!linked || linked.actorId !== rec.actorId) {
        return fail('dangling_receipt', { path: `${tPath}.receiptId` });
      }
    }
    if (hasOwn(rec, 'day') && !isNonNegSafeInt(rec.day)) {
      return fail('invalid_receipts', { path: `${tPath}.day` });
    }
    if (hasOwn(rec, 'active') && typeof rec.active !== 'boolean') {
      return fail('invalid_receipts', { path: `${tPath}.active` });
    }
    if (hasOwn(rec, 'unique') && typeof rec.unique !== 'boolean') {
      return fail('invalid_receipts', { path: `${tPath}.unique` });
    }
    if (requireSorted && prevId !== null && compareCodePoint(prevId, rec.titleId) >= 0) {
      return fail('unsorted_list', { path: tPath });
    }
    prevId = rec.titleId;
    const sorted = {};
    for (const k of Object.keys(rec).sort(compareCodePoint)) sorted[k] = rec[k];
    const frozen = Object.freeze(sorted);
    byId.set(rec.titleId, frozen);
    out.push(frozen);
  }
  if (!requireSorted) {
    out.sort((a, b) => compareCodePoint(a.titleId, b.titleId));
  }
  return { ok: true, value: Object.freeze(out), byId };
}

function validateWatermarks(raw, snapWorldId, requireSorted) {
  if (!isDensePlainArray(raw)) return fail('invalid_receipts', { path: 'receipts.watermarks' });
  const seen = new Set();
  const out = [];
  let prevTuple = null;
  for (let i = 0; i < raw.length; i += 1) {
    const wPath = `receipts.watermarks[${i}]`;
    const checked = readAllowedShallow(raw[i], WATERMARK_KEYS, 'invalid_receipts', wPath, 16);
    if (!checked.ok) return checked;
    const rec = checked.value;
    if (hasOwn(rec, 'worldId')) {
      if (!isValidWorldId(rec.worldId)) return fail('invalid_world_id', { path: `${wPath}.worldId` });
      if (rec.worldId !== snapWorldId) return fail('cross_world_identity', { path: `${wPath}.worldId` });
    }
    if (!isNonEmptyTrimmed(rec.scope, 128)) return fail('invalid_receipts', { path: `${wPath}.scope` });
    if (!isNonEmptyTrimmed(rec.key, MAX_SOURCE_ID_LENGTH)) {
      return fail('invalid_receipts', { path: `${wPath}.key` });
    }
    if (!isNonNegSafeInt(rec.floor)) return fail('invalid_receipts', { path: `${wPath}.floor` });
    const k = JSON.stringify([rec.scope, rec.key]);
    if (seen.has(k)) return fail('duplicate_watermark', { path: wPath });
    seen.add(k);

    let exceptions;
    if (hasOwn(rec, 'exceptions')) {
      if (!isDensePlainArray(rec.exceptions)) {
        return fail('invalid_receipts', { path: `${wPath}.exceptions` });
      }
      if (rec.exceptions.length > MAX_WATERMARK_EXCEPTIONS) {
        return fail('capacity_exceeded', {
          path: `${wPath}.exceptions`,
          limit: MAX_WATERMARK_EXCEPTIONS,
        });
      }
      const seenEx = new Set();
      exceptions = new Array(rec.exceptions.length);
      for (let j = 0; j < rec.exceptions.length; j += 1) {
        const seq = rec.exceptions[j];
        if (!isNonNegSafeInt(seq)) return fail('invalid_receipts', { path: `${wPath}.exceptions[${j}]` });
        if (seq <= rec.floor) {
          return fail('invalid_watermark_exception', { path: `${wPath}.exceptions[${j}]` });
        }
        if (seenEx.has(seq)) {
          return fail('duplicate_watermark_exception', { path: `${wPath}.exceptions[${j}]` });
        }
        if (requireSorted && j > 0 && rec.exceptions[j - 1] >= seq) {
          return fail('unsorted_list', { path: `${wPath}.exceptions[${j}]` });
        }
        seenEx.add(seq);
        exceptions[j] = seq;
      }
      if (!requireSorted) exceptions.sort((a, b) => a - b);
      exceptions = Object.freeze(exceptions);
    }

    const tuple = [rec.scope, rec.key];
    if (requireSorted && prevTuple !== null && compareTuples(prevTuple, tuple) >= 0) {
      return fail('unsorted_list', { path: wPath });
    }
    prevTuple = tuple;

    const item = { scope: rec.scope, key: rec.key, floor: rec.floor };
    if (hasOwn(rec, 'worldId')) item.worldId = rec.worldId;
    if (exceptions !== undefined) item.exceptions = exceptions;
    out.push(Object.freeze(item));
  }
  if (!requireSorted) {
    out.sort((a, b) => compareTuples([a.scope, a.key], [b.scope, b.key]));
  }
  return { ok: true, value: Object.freeze(out) };
}

function buildWorldIndexFromExplicit(raw) {
  const byActor = new Map();
  const knownDead = new Set();
  const lordsByFamily = new Map();
  if (!isPlainRecord(raw)) return fail('invalid_world_actors');

  const ingestCamp = (camp, state) => {
    if (!isPlainRecord(camp)) return { ok: true };
    const campId = readOwnData(camp, 'campId');
    const cid = campId.ok && isNonEmptyTrimmed(campId.value) ? campId.value : null;
    const actorsD = readOwnData(camp, 'actors');
    if (!actorsD.ok || !Array.isArray(actorsD.value) || !cid) return { ok: true };
    for (let i = 0; i < actorsD.value.length; i += 1) {
      const a = actorsD.value[i];
      if (!isPlainRecord(a)) continue;
      const idD = readOwnData(a, 'actorId');
      if (!idD.ok || !isNonEmptyTrimmed(idD.value)) continue;
      const actorId = idD.value;
      if (byActor.has(actorId)) return fail('duplicate_wild_actor', { path: `worldActors.${actorId}` });
      const aliveD = readOwnData(a, 'alive');
      const spD = readOwnData(a, 'speciesId');
      const tierD = readOwnData(a, 'tier');
      const alive = aliveD.ok && typeof aliveD.value === 'boolean' ? aliveD.value : true;
      if (!alive) knownDead.add(actorId);
      byActor.set(actorId, {
        state,
        kind: 'camp',
        campId: cid,
        siteId: null,
        alive,
        speciesId: spD.ok && isNonEmptyTrimmed(spD.value) ? spD.value : undefined,
        tier: tierD.ok && isSafeInt(tierD.value) ? tierD.value : undefined,
      });
    }
    return { ok: true };
  };

  for (const [field, state] of [['active', 'active'], ['dormant', 'dormant']]) {
    const d = readOwnData(raw, field);
    if (!d.ok) return fail(d.reason);
    if (Array.isArray(d.value)) {
      for (let i = 0; i < d.value.length; i += 1) {
        const res = ingestCamp(d.value[i], state);
        if (!res.ok) return res;
      }
    }
  }
  const sitesD = readOwnData(raw, 'sites');
  if (!sitesD.ok) return fail(sitesD.reason);
  if (Array.isArray(sitesD.value)) {
    for (let i = 0; i < sitesD.value.length; i += 1) {
      const s = sitesD.value[i];
      if (!isPlainRecord(s)) continue;
      const sidD = readOwnData(s, 'siteId');
      const membersD = readOwnData(s, 'members');
      if (!sidD.ok || !isNonEmptyTrimmed(sidD.value) || !membersD.ok || !Array.isArray(membersD.value)) continue;
      for (let j = 0; j < membersD.value.length; j += 1) {
        const m = membersD.value[j];
        if (!isPlainRecord(m)) continue;
        const idD = readOwnData(m, 'actorId');
        if (!idD.ok || !isNonEmptyTrimmed(idD.value)) continue;
        if (byActor.has(idD.value)) return fail('duplicate_wild_actor', { path: `worldActors.${idD.value}` });
        const aliveD = readOwnData(m, 'alive');
        const spD = readOwnData(m, 'speciesId');
        const tierD = readOwnData(m, 'tier');
        const alive = aliveD.ok && typeof aliveD.value === 'boolean' ? aliveD.value : true;
        if (!alive) knownDead.add(idD.value);
        byActor.set(idD.value, {
          state: 'active',
          kind: 'site',
          campId: null,
          siteId: sidD.value,
          alive,
          speciesId: spD.ok && isNonEmptyTrimmed(spD.value) ? spD.value : undefined,
          tier: tierD.ok && isSafeInt(tierD.value) ? tierD.value : undefined,
        });
      }
    }
  }
  const deadD = readOwnData(raw, 'dead');
  if (!deadD.ok) return fail(deadD.reason);
  if (Array.isArray(deadD.value)) {
    for (let i = 0; i < deadD.value.length; i += 1) {
      if (isNonEmptyTrimmed(deadD.value[i])) knownDead.add(deadD.value[i]);
    }
  }
  const lordsD = readOwnData(raw, 'lords');
  if (!lordsD.ok) return fail(lordsD.reason);
  if (Array.isArray(lordsD.value)) {
    for (let i = 0; i < lordsD.value.length; i += 1) {
      const l = lordsD.value[i];
      if (!isPlainRecord(l)) continue;
      const famD = readOwnData(l, 'family');
      const ownD = readOwnData(l, 'owner');
      if (famD.ok && isNonEmptyTrimmed(famD.value) && ownD.ok && isNonEmptyTrimmed(ownD.value)) {
        lordsByFamily.set(famD.value, ownD.value);
      }
    }
  }
  return { ok: true, index: { byActor, knownDead, lordsByFamily } };
}

function checkNoDangerousOwnKeys(value, path) {
  for (const key of DANGEROUS_KEYS) {
    if (hasOwn(value, key)) return fail('dangerous_property', { path: joinPath(path, key) });
  }
  return { ok: true };
}

function checkSafeWorldRecord(value, path) {
  if (!isPlainRecord(value)) return fail('invalid_unified_world', { path });
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key', { path });
    const kp = joinPath(path, k);
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property', { path: kp });
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property', { path: kp });
    if (!hasOwn(desc, 'value')) return fail('accessor_property', { path: kp });
  }
  return { ok: true };
}

function checkSafeWorldArray(value, path) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    return fail('invalid_unified_world', { path });
  }
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (k === 'length') continue;
    if (typeof k !== 'string') return fail('invalid_field_key', { path });
    const kp = joinPath(path, k);
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property', { path: kp });
    const desc = Object.getOwnPropertyDescriptor(value, k);
    const idx = Number(k);
    const isIndex = Number.isSafeInteger(idx) && idx >= 0 && idx < value.length && String(idx) === k;
    const itemPath = isIndex ? `${path}[${k}]` : kp;
    if (!desc || !desc.enumerable) return fail('non_enumerable_property', { path: itemPath });
    if (!hasOwn(desc, 'value')) return fail('accessor_property', { path: itemPath });
    if (!isIndex) return fail('invalid_unified_world', { path: kp });
  }
  if (keys.length !== value.length + 1) {
    return fail('invalid_unified_world', { path });
  }
  return { ok: true };
}

function ingestWildPopulation(pop, byActor, knownDead) {
  const popPath = 'unifiedWorld.wild.population';
  const popOk = checkSafeWorldRecord(pop, popPath);
  if (!popOk.ok) return popOk;

  // Production `FamilyRuntime.serialize()` always wraps `WildPopulation.serialize()`
  // under `population.wild` (with `WildernessStream.serialize()` merging dormant wild
  // sites into `population.wild.data.sites`). Reject erroneous flat `population.data`
  // or dual `wild` + `data` envelopes instead of silently ignoring malformed state.
  if (hasOwn(pop, 'data')) return fail('invalid_unified_world', { path: `${popPath}.data` });
  if (hasOwn(pop, 'schemaVersion')) return fail('invalid_unified_world', { path: `${popPath}.schemaVersion` });
  if (hasOwn(pop, 'version')) {
    const verD = readOwnData(pop, 'version');
    if (!verD.ok) return fail(verD.reason, { path: `${popPath}.version` });
    if (verD.value !== 1) return fail('invalid_unified_world', { path: `${popPath}.version` });
  }
  if (hasOwn(pop, 'domestic')) {
    const domD = readOwnData(pop, 'domestic');
    if (!domD.ok) return fail(domD.reason, { path: `${popPath}.domestic` });
    const domOk = checkSafeWorldRecord(domD.value, `${popPath}.domestic`);
    if (!domOk.ok) return domOk;
  }

  const wildPath = `${popPath}.wild`;
  const popWildD = readOwnData(pop, 'wild');
  if (!popWildD.ok) return fail(popWildD.reason, { path: wildPath });
  if (!popWildD.found) return fail('invalid_unified_world', { path: wildPath });
  const popWild = popWildD.value;
  const popWildOk = checkSafeWorldRecord(popWild, wildPath);
  if (!popWildOk.ok) return popWildOk;

  if (hasOwn(popWild, 'schemaVersion')) {
    const svD = readOwnData(popWild, 'schemaVersion');
    if (!svD.ok) return fail(svD.reason, { path: `${wildPath}.schemaVersion` });
    if (svD.value !== 1) return fail('invalid_unified_world', { path: `${wildPath}.schemaVersion` });
  }
  if (hasOwn(popWild, 'sites')) return fail('invalid_unified_world', { path: `${wildPath}.sites` });

  const dataPath = `${wildPath}.data`;
  const dataD = readOwnData(popWild, 'data');
  if (!dataD.ok) return fail(dataD.reason, { path: dataPath });
  if (!dataD.found) return fail('invalid_unified_world', { path: dataPath });
  const popData = dataD.value;
  const popDataOk = checkSafeWorldRecord(popData, dataPath);
  if (!popDataOk.ok) return popDataOk;

  const sitesPath = `${dataPath}.sites`;
  const sitesD = readOwnData(popData, 'sites');
  if (!sitesD.ok) return fail(sitesD.reason, { path: sitesPath });
  if (!sitesD.found) return fail('invalid_unified_world', { path: sitesPath });
  const sites = sitesD.value;
  const sitesOk = checkSafeWorldArray(sites, sitesPath);
  if (!sitesOk.ok) return sitesOk;

  const seenSiteIds = new Set();
  for (let i = 0; i < sites.length; i += 1) {
    const gPath = `${sitesPath}[${i}]`;
    const g = sites[i];
    const gOk = checkSafeWorldRecord(g, gPath);
    if (!gOk.ok) return gOk;

    const sitePath = `${gPath}.site`;
    const siteD = readOwnData(g, 'site');
    if (!siteD.ok) return fail(siteD.reason, { path: sitePath });
    if (!siteD.found) return fail('invalid_unified_world', { path: sitePath });
    const siteOk = checkSafeWorldRecord(siteD.value, sitePath);
    if (!siteOk.ok) return siteOk;

    const sidD = readOwnData(siteD.value, 'id');
    if (!sidD.ok) return fail(sidD.reason, { path: `${sitePath}.id` });
    if (!sidD.found || !isNonEmptyTrimmed(sidD.value, MAX_WILD_ID_LENGTH)) {
      return fail('invalid_unified_world', { path: `${sitePath}.id` });
    }
    const siteId = sidD.value;

    const membersPath = `${gPath}.members`;
    const membersD = readOwnData(g, 'members');
    if (!membersD.ok) return fail(membersD.reason, { path: membersPath });
    if (!membersD.found) return fail('invalid_unified_world', { path: membersPath });
    const membersOk = checkSafeWorldArray(membersD.value, membersPath);
    if (!membersOk.ok) return membersOk;

    for (let j = 0; j < membersD.value.length; j += 1) {
      const mPath = `${membersPath}[${j}]`;
      const m = membersD.value[j];
      const mOk = checkSafeWorldRecord(m, mPath);
      if (!mOk.ok) return mOk;

      const idD = readOwnData(m, 'actorId');
      if (!idD.ok) return fail(idD.reason, { path: `${mPath}.actorId` });
      if (!idD.found || !isNonEmptyTrimmed(idD.value, MAX_WILD_ID_LENGTH)) {
        return fail('invalid_unified_world', { path: `${mPath}.actorId` });
      }
      const actorId = idD.value;
      if (byActor.has(actorId)) {
        return fail('duplicate_wild_actor', { path: `${mPath}.actorId` });
      }

      const aliveD = readOwnData(m, 'alive');
      if (!aliveD.ok) return fail(aliveD.reason, { path: `${mPath}.alive` });
      if (aliveD.found && typeof aliveD.value !== 'boolean') {
        return fail('invalid_unified_world', { path: `${mPath}.alive` });
      }
      const alive = aliveD.found ? aliveD.value : true;
      if (!alive) knownDead.add(actorId);

      const lookD = readOwnData(m, 'look');
      if (!lookD.ok) return fail(lookD.reason, { path: `${mPath}.look` });
      let lk = null;
      if (lookD.found) {
        const lkOk = checkSafeWorldRecord(lookD.value, `${mPath}.look`);
        if (!lkOk.ok) return lkOk;
        lk = lookD.value;
        const lkIdD = readOwnData(lk, 'actorId');
        if (!lkIdD.ok) return fail(lkIdD.reason, { path: `${mPath}.look.actorId` });
        if (lkIdD.found && lkIdD.value !== actorId) {
          return fail('invalid_unified_world', { path: `${mPath}.look.actorId` });
        }
      }

      const spPath = lk ? `${mPath}.look.speciesId` : `${mPath}.speciesId`;
      const spD = readOwnData(lk ?? m, 'speciesId');
      if (!spD.ok) return fail(spD.reason, { path: spPath });
      if (spD.found && !isNonEmptyTrimmed(spD.value)) {
        return fail('invalid_unified_world', { path: spPath });
      }

      const tierPath = lk ? `${mPath}.look.tier` : `${mPath}.tier`;
      const tierD = readOwnData(lk ?? m, 'tier');
      if (!tierD.ok) return fail(tierD.reason, { path: tierPath });
      if (tierD.found && !isSafeInt(tierD.value)) {
        return fail('invalid_unified_world', { path: tierPath });
      }

      byActor.set(actorId, {
        state: 'active',
        kind: 'site',
        campId: null,
        siteId,
        alive,
        speciesId: spD.found ? spD.value : undefined,
        tier: tierD.found ? tierD.value : undefined,
      });
    }

    if (seenSiteIds.has(siteId)) {
      return fail('invalid_unified_world', { path: `${sitePath}.id` });
    }
    seenSiteIds.add(siteId);
  }
  return { ok: true };
}

function buildWorldIndexFromUnifiedWorld(unifiedWorld) {
  if (unifiedWorld === null || unifiedWorld === undefined) return { ok: true, index: null };
  if (!isPlainRecord(unifiedWorld)) return fail('invalid_unified_world');
  const uwDanger = checkNoDangerousOwnKeys(unifiedWorld, 'unifiedWorld');
  if (!uwDanger.ok) return uwDanger;
  const wildD = readOwnData(unifiedWorld, 'wild');
  if (!wildD.ok) return fail(wildD.reason);
  if (!wildD.found || wildD.value === null || wildD.value === undefined) return { ok: true, index: null };
  const wild = wildD.value;
  if (!isPlainRecord(wild)) return fail('invalid_unified_world');
  const wildDanger = checkNoDangerousOwnKeys(wild, 'unifiedWorld.wild');
  if (!wildDanger.ok) return wildDanger;

  const byActor = new Map();
  const knownDead = new Set();
  const lordsByFamily = new Map();

  const ingestCampRecord = (camp, fallbackCampId, state) => {
    if (!isPlainRecord(camp)) return { ok: true };
    const spawnD = readOwnData(camp, 'spawn');
    const cidD = spawnD.ok && isPlainRecord(spawnD.value) ? readOwnData(spawnD.value, 'campId') : { ok: true, found: false };
    const campId = cidD.ok && isNonEmptyTrimmed(cidD.value) ? cidD.value : fallbackCampId;
    if (!campId) return { ok: true };
    const actorsD = readOwnData(camp, 'actors');
    if (!actorsD.ok) return fail(actorsD.reason);
    const appsD = readOwnData(camp, 'appearances');
    if (!appsD.ok) return fail(appsD.reason);
    const lookByActor = new Map();
    if (Array.isArray(appsD.value)) {
      for (let i = 0; i < appsD.value.length; i += 1) {
        const lk = appsD.value[i];
        if (!isPlainRecord(lk)) continue;
        const idD = readOwnData(lk, 'actorId');
        if (idD.ok && isNonEmptyTrimmed(idD.value)) lookByActor.set(idD.value, lk);
      }
    }
    if (Array.isArray(actorsD.value)) {
      for (let i = 0; i < actorsD.value.length; i += 1) {
        const a = actorsD.value[i];
        if (!isPlainRecord(a)) continue;
        const idD = readOwnData(a, 'actorId');
        if (!idD.ok || !isNonEmptyTrimmed(idD.value)) continue;
        const actorId = idD.value;
        if (byActor.has(actorId)) {
          return fail('duplicate_wild_actor', { path: `unifiedWorld.wild.${actorId}` });
        }
        const aliveD = readOwnData(a, 'alive');
        const alive = aliveD.ok && typeof aliveD.value === 'boolean' ? aliveD.value : true;
        if (!alive) knownDead.add(actorId);
        const lk = lookByActor.get(actorId);
        const spD = lk ? readOwnData(lk, 'speciesId') : readOwnData(a, 'speciesId');
        const tierD = lk ? readOwnData(lk, 'tier') : readOwnData(a, 'tier');
        byActor.set(actorId, {
          state,
          kind: 'camp',
          campId,
          siteId: null,
          alive,
          speciesId: spD.ok && isNonEmptyTrimmed(spD.value) ? spD.value : undefined,
          tier: tierD.ok && isSafeInt(tierD.value) ? tierD.value : undefined,
        });
      }
    }
    return { ok: true };
  };

  const ingestLords = (lords) => {
    if (!Array.isArray(lords)) return;
    for (let i = 0; i < lords.length; i += 1) {
      const l = lords[i];
      if (!isPlainRecord(l)) continue;
      const famD = readOwnData(l, 'family');
      const ownD = readOwnData(l, 'owner');
      if (famD.ok && isNonEmptyTrimmed(famD.value) && ownD.ok && isNonEmptyTrimmed(ownD.value)) {
        lordsByFamily.set(famD.value, ownD.value);
      }
    }
  };

  const activeD = readOwnData(wild, 'active');
  if (!activeD.ok) return fail(activeD.reason);
  if (isPlainRecord(activeD.value)) {
    const dataD = readOwnData(activeD.value, 'data');
    if (!dataD.ok) return fail(dataD.reason);
    if (isPlainRecord(dataD.value)) {
      const campsD = readOwnData(dataD.value, 'camps');
      if (!campsD.ok) return fail(campsD.reason);
      if (Array.isArray(campsD.value)) {
        for (let i = 0; i < campsD.value.length; i += 1) {
          const res = ingestCampRecord(campsD.value[i], null, 'active');
          if (!res.ok) return res;
        }
      }
      const lordsD = readOwnData(dataD.value, 'lords');
      if (!lordsD.ok) return fail(lordsD.reason);
      ingestLords(lordsD.value);
    }
  }

  const dormantD = readOwnData(wild, 'dormant');
  if (!dormantD.ok) return fail(dormantD.reason);
  if (Array.isArray(dormantD.value)) {
    for (let i = 0; i < dormantD.value.length; i += 1) {
      const pair = dormantD.value[i];
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const [cid, entry] = pair;
      if (!isNonEmptyTrimmed(cid) || !isPlainRecord(entry)) continue;
      const dataD = readOwnData(entry, 'data');
      if (dataD.ok && isPlainRecord(dataD.value)) {
        const campsD = readOwnData(dataD.value, 'camps');
        if (campsD.ok && Array.isArray(campsD.value)) {
          for (let j = 0; j < campsD.value.length; j += 1) {
            const res = ingestCampRecord(campsD.value[j], cid, 'dormant');
            if (!res.ok) return res;
          }
        }
        const lordsD = readOwnData(dataD.value, 'lords');
        if (lordsD.ok) ingestLords(lordsD.value);
      } else {
        const res = ingestCampRecord(entry, cid, 'dormant');
        if (!res.ok) return res;
      }
    }
  }

  const popD = readOwnData(wild, 'population');
  if (!popD.ok) return fail(popD.reason, { path: 'unifiedWorld.wild.population' });
  if (popD.found && popD.value !== null && popD.value !== undefined) {
    const popRes = ingestWildPopulation(popD.value, byActor, knownDead);
    if (!popRes.ok) return popRes;
  }

  for (const deadField of ['deaths', 'tombstones', 'dead']) {
    const dd = readOwnData(wild, deadField);
    if (!dd.ok) return fail(dd.reason);
    if (Array.isArray(dd.value)) {
      for (let i = 0; i < dd.value.length; i += 1) {
        const entry = dd.value[i];
        if (isNonEmptyTrimmed(entry)) knownDead.add(entry);
        else if (isPlainRecord(entry)) {
          const aid = readOwnData(entry, 'actorId');
          if (aid.ok && isNonEmptyTrimmed(aid.value)) knownDead.add(aid.value);
        }
      }
    }
  }

  return { ok: true, index: { byActor, knownDead, lordsByFamily } };
}

function crossCheckMembersAndReceipts(members, evoList, evoById, titlesById, worldIndex) {
  const memberByActor = new Map();
  const tombstonedActors = new Set();
  const claimedUniqueSlots = new Map();

  for (let i = 0; i < members.length; i += 1) {
    const m = members[i];
    const mPath = `members[${i}]`;
    memberByActor.set(m.actorId, m);
    if (m.tombstone?.dead === true) tombstonedActors.add(m.actorId);

    const backingEvoIds = [];
    if (typeof m.evolutionReceiptId === 'string') backingEvoIds.push([m.evolutionReceiptId, `${mPath}.evolutionReceiptId`]);
    if (m.permanentForm && typeof m.permanentForm === 'object' && typeof m.permanentForm.receiptId === 'string') {
      backingEvoIds.push([m.permanentForm.receiptId, `${mPath}.permanentForm.receiptId`]);
    }
    if (m.residence && typeof m.residence.receiptId === 'string') {
      backingEvoIds.push([m.residence.receiptId, `${mPath}.residence.receiptId`]);
    }

    let matchedEvo = null;
    for (let j = 0; j < backingEvoIds.length; j += 1) {
      const [rid, rPath] = backingEvoIds[j];
      const evo = evoById.get(rid);
      if (!evo || evo.actorId !== m.actorId) return fail('dangling_receipt', { path: rPath });
      if (typeof m.campId === 'string' && typeof evo.campId === 'string' && evo.campId !== m.campId) {
        return fail('dangling_receipt', { path: rPath });
      }
      if (typeof m.speciesId === 'string' && typeof evo.toSpeciesId === 'string' && evo.toSpeciesId !== m.speciesId) {
        return fail('forged_upgrade', { path: rPath });
      }
      matchedEvo = evo;
    }

    if (m.residence && typeof m.residence === 'object' && typeof m.residence.receiptId !== 'string') {
      const fallbackEvo = evoList.find((e) => e.actorId === m.actorId);
      if (!fallbackEvo) return fail('dangling_receipt', { path: `${mPath}.residence` });
      matchedEvo = fallbackEvo;
    }

    if (typeof m.baseSpeciesId === 'string' && typeof m.speciesId === 'string' && m.baseSpeciesId !== m.speciesId) {
      const evo = matchedEvo ?? evoList.find((e) => e.actorId === m.actorId && e.toSpeciesId === m.speciesId);
      if (!evo) return fail('forged_upgrade', { path: `${mPath}.speciesId` });
      if (typeof evo.fromSpeciesId === 'string' && evo.fromSpeciesId !== m.baseSpeciesId) {
        return fail('forged_upgrade', { path: `${mPath}.baseSpeciesId` });
      }
    }

    if (typeof m.titleId === 'string') {
      const claim = titlesById.get(m.titleId);
      if (!claim || claim.actorId !== m.actorId) {
        return fail('dangling_receipt', { path: `${mPath}.titleId` });
      }
    }

    if (m.tombstone?.uniqueSlot) {
      const slot = m.tombstone.uniqueSlot;
      const prevOwner = claimedUniqueSlots.get(slot);
      if (prevOwner && prevOwner !== m.actorId) {
        return fail('unique_slot_conflict', { path: `${mPath}.tombstone.uniqueSlot` });
      }
      claimedUniqueSlots.set(slot, m.actorId);
    }

    if (worldIndex) {
      const ref = worldIndex.byActor.get(m.actorId);
      if (ref) {
        if (typeof m.campId === 'string' && (ref.kind !== 'camp' || ref.campId !== m.campId)) {
          return fail('cross_camp_member', { path: `${mPath}.campId` });
        }
        if (typeof m.siteId === 'string' && (ref.kind !== 'site' || ref.siteId !== m.siteId)) {
          return fail('cross_site_member', { path: `${mPath}.siteId` });
        }
        if (m.tombstone?.dead === true && ref.alive === true) {
          return fail('tombstone_conflict', { path: `${mPath}.tombstone` });
        }
        if (m.alive === true && ref.alive === false) {
          return fail('dead_member_mismatch', { path: `${mPath}.alive` });
        }
        if (m.alive === false && ref.alive === true) {
          return fail('alive_member_mismatch', { path: `${mPath}.alive` });
        }
        if (m.tier !== undefined && ref.tier !== undefined && m.tier !== ref.tier) {
          return fail('forged_upgrade', { path: `${mPath}.tier` });
        }
        if (m.speciesId !== undefined && ref.speciesId !== undefined && m.speciesId !== ref.speciesId) {
          return fail('species_mismatch', { path: `${mPath}.speciesId` });
        }
        if (m.tier === 4 && worldIndex.lordsByFamily.size > 0) {
          const fam = m.speciesId ?? ref.speciesId;
          if (fam && worldIndex.lordsByFamily.has(fam) && worldIndex.lordsByFamily.get(fam) !== m.actorId) {
            return fail('unique_slot_conflict', { path: `${mPath}.tier` });
          }
        }
      } else {
        const nonWild = m.ownerKind === 'party' || m.ownerKind === 'resident' || m.ownerKind === 'domestic';
        if (!nonWild) {
          if (m.tombstone?.dead === true) {
            // Explicit tombstone for a deceased permanent record; do not fabricate a living actor.
          } else if (worldIndex.knownDead.has(m.actorId)) {
            if (m.alive === true) return fail('dead_member_mismatch', { path: `${mPath}.alive` });
          } else {
            return fail('orphaned_member', { path: mPath });
          }
        }
      }
      if (m.tombstone?.uniqueSlot && m.tombstone.uniqueSlot.startsWith('lord:')) {
        const fam = m.tombstone.uniqueSlot.slice(5);
        const lordOwner = worldIndex.lordsByFamily.get(fam);
        if (lordOwner && lordOwner !== m.actorId) {
          return fail('unique_slot_conflict', { path: `${mPath}.tombstone.uniqueSlot` });
        }
      }
    }
  }

  for (let i = 0; i < evoList.length; i += 1) {
    const evo = evoList[i];
    if (evo.uniqueSlot) {
      const prevOwner = claimedUniqueSlots.get(evo.uniqueSlot);
      if (prevOwner && prevOwner !== evo.actorId) {
        return fail('unique_slot_conflict', { path: `receipts.evolution[${i}].uniqueSlot` });
      }
      claimedUniqueSlots.set(evo.uniqueSlot, evo.actorId);
    }
    if (worldIndex && evo.archived !== true) {
      const ref = worldIndex.byActor.get(evo.actorId);
      if (ref) {
        if (typeof evo.campId === 'string' && ref.kind === 'camp' && ref.campId !== evo.campId) {
          return fail('dangling_receipt', { path: `receipts.evolution[${i}].campId` });
        }
        if (typeof evo.toSpeciesId === 'string' && ref.speciesId && ref.speciesId !== evo.toSpeciesId) {
          return fail('species_mismatch', { path: `receipts.evolution[${i}].toSpeciesId` });
        }
      } else if (!tombstonedActors.has(evo.actorId) && !worldIndex.knownDead.has(evo.actorId)) {
        const m = memberByActor.get(evo.actorId);
        const nonWild = m && (m.ownerKind === 'party' || m.ownerKind === 'resident' || m.ownerKind === 'domestic');
        if (!nonWild) {
          return fail('dangling_receipt', { path: `receipts.evolution[${i}].actorId` });
        }
      }
    }
  }

  return { ok: true };
}

function checkRetention(prevSnap, nextSnap) {
  const prevTitles = prevSnap.receipts?.titles ?? EMPTY_FROZEN_ARRAY;
  const nextTitleIds = new Set((nextSnap.receipts?.titles ?? EMPTY_FROZEN_ARRAY).map((t) => t.titleId));
  for (let i = 0; i < prevTitles.length; i += 1) {
    const t = prevTitles[i];
    if (t.unique !== false && !nextTitleIds.has(t.titleId)) {
      return fail('unique_claim_evicted', { path: `receipts.titles[${i}]` });
    }
  }

  const nextTombSlots = new Set();
  const nextEvoSlots = new Set();
  for (let i = 0; i < nextSnap.members.length; i += 1) {
    const s = nextSnap.members[i].tombstone?.uniqueSlot;
    if (s) nextTombSlots.add(s);
  }
  const nextEvo = nextSnap.receipts?.evolution ?? EMPTY_FROZEN_ARRAY;
  for (let i = 0; i < nextEvo.length; i += 1) {
    if (nextEvo[i].uniqueSlot) nextEvoSlots.add(nextEvo[i].uniqueSlot);
  }
  for (let i = 0; i < prevSnap.members.length; i += 1) {
    const s = prevSnap.members[i].tombstone?.uniqueSlot;
    if (s && !nextTombSlots.has(s) && !nextEvoSlots.has(s)) {
      return fail('unique_claim_evicted', { path: `members[${i}].tombstone.uniqueSlot` });
    }
  }

  const prevFloors = prevSnap.receipts?.compactedFloors ?? EMPTY_FROZEN_ARRAY;
  const nextFloorMap = new Map();
  const nextFloors = nextSnap.receipts?.compactedFloors ?? EMPTY_FROZEN_ARRAY;
  for (let i = 0; i < nextFloors.length; i += 1) {
    const f = nextFloors[i];
    nextFloorMap.set(JSON.stringify([f.scope, f.key]), f.floorRevision);
  }
  for (let i = 0; i < prevFloors.length; i += 1) {
    const f = prevFloors[i];
    const nextVal = nextFloorMap.get(JSON.stringify([f.scope, f.key]));
    if (nextVal !== undefined && nextVal < f.floorRevision) {
      return fail('stale_watermark', { path: `receipts.compactedFloors[${i}]` });
    }
  }

  const prevWm = prevSnap.receipts?.watermarks ?? EMPTY_FROZEN_ARRAY;
  const nextWmMap = new Map();
  const nextWm = nextSnap.receipts?.watermarks ?? EMPTY_FROZEN_ARRAY;
  for (let i = 0; i < nextWm.length; i += 1) {
    const w = nextWm[i];
    nextWmMap.set(JSON.stringify([w.scope, w.key]), w.floor);
  }
  for (let i = 0; i < prevWm.length; i += 1) {
    const w = prevWm[i];
    const nextVal = nextWmMap.get(JSON.stringify([w.scope, w.key]));
    if (nextVal === undefined || nextVal < w.floor) {
      return fail('stale_watermark', { path: `receipts.watermarks[${i}]` });
    }
  }

  const prevPending = prevSnap.professions?.pendingSync ?? EMPTY_FROZEN_ARRAY;
  if (prevPending.length > 0) {
    const nextPendingKeys = new Set(
      (nextSnap.professions?.pendingSync ?? EMPTY_FROZEN_ARRAY).map((p) =>
        JSON.stringify([p.actorId, p.passportId])
      )
    );
    const nextSyncedRev = new Map();
    const nextSubjects = nextSnap.professions?.subjects ?? EMPTY_FROZEN_ARRAY;
    for (let i = 0; i < nextSubjects.length; i += 1) {
      const s = nextSubjects[i];
      if (typeof s.syncedRevision === 'number') nextSyncedRev.set(s.actorId, s.syncedRevision);
    }
    for (let i = 0; i < prevPending.length; i += 1) {
      const p = prevPending[i];
      const pk = JSON.stringify([p.actorId, p.passportId]);
      const synced = nextSyncedRev.get(p.actorId) ?? -1;
      if (!nextPendingKeys.has(pk) && synced < p.targetRevision) {
        return fail('pending_sync_evicted', { path: `professions.pendingSync[${i}]` });
      }
    }
  }
  return { ok: true };
}

function checkExpansionDependencies(requiresExpansion, options) {
  if (!requiresExpansion) return { ok: true };
  if (options.expansionPackApproved === false) {
    return fail('expansion_pack_unapproved', { path: 'policy' });
  }
  if (options.reviewDisabled) {
    for (const token of options.reviewDisabled) {
      if (EXPANSION_DISABLED_TOKENS.has(token)) {
        return fail('missing_expansion_dependency', { path: 'seed.growth.expansion' });
      }
    }
  }
  const seedCfg = options.seedConfig;
  if (seedCfg && isPlainRecord(seedCfg)) {
    const growthD = readOwnData(seedCfg, 'growth');
    if (!growthD.ok) return fail(growthD.reason, { path: 'seed.growth' });
    if (growthD.found && growthD.value !== undefined) {
      if (growthD.value === false) {
        return fail('missing_expansion_dependency', { path: 'seed.growth.expansion' });
      }
      if (isPlainRecord(growthD.value)) {
        const expD = readOwnData(growthD.value, 'expansion');
        if (!expD.ok) return fail(expD.reason, { path: 'seed.growth.expansion' });
        if (expD.value !== true) {
          return fail('missing_expansion_dependency', { path: 'seed.growth.expansion' });
        }
        const ecoD = readOwnData(seedCfg, 'ecology');
        if (!ecoD.ok) return fail(ecoD.reason, { path: 'seed.ecology' });
        if (ecoD.value !== true) {
          return fail('missing_expansion_dependency', { path: 'seed.ecology' });
        }
      }
    } else if (options.requireExplicitExpansionSeed === true) {
      return fail('missing_expansion_dependency', { path: 'seed.growth.expansion' });
    }
  } else if (options.requireExplicitExpansionSeed === true) {
    return fail('missing_expansion_dependency', { path: 'seed.growth.expansion' });
  }
  return { ok: true };
}

function normalizeProfessionReason(reason) {
  if (reason === 'world_mismatch') return 'cross_world_identity';
  return reason;
}

/**
 * Validates a `growth` snapshot against the exact version-1 contract
 * `{ version, worldId, generatorVersion, rulesDigest, policy, members, professions, receipts }`,
 * delegating profession progress & receipt verification to `WP-21P` and
 * optionally cross-checking active/dormant world records, known rules, and
 * retention of pending writes / unique claims / monotonic watermarks.
 *
 * Returns frozen `{ ok: true, value, hasDelta, requiresExpansion }` or
 * frozen `{ ok: false, reason, path?, limit? }`.
 *
 * @param {unknown} raw
 * @param {object} [options]
 */
export function validateGrowthSnapshot(raw, options = {}) {
  const optChecked =
    options === undefined ? { ok: true, value: {} } : readOptionsShallow(options, VALIDATE_OPTIONS_KEYS, 'invalid_options', 32);
  if (!optChecked.ok) return optChecked;
  const opt = optChecked.value;

  let expectedWorldId;
  if (hasOwn(opt, 'worldId') && opt.worldId !== undefined && opt.worldId !== null) {
    if (!isValidWorldId(opt.worldId)) return fail('invalid_world_id', { path: 'options.worldId' });
    expectedWorldId = opt.worldId;
  }
  let expectedGenVersion;
  if (hasOwn(opt, 'generatorVersion') && opt.generatorVersion !== undefined) {
    if (!isPosSafeInt(opt.generatorVersion)) return fail('invalid_options', { path: 'options.generatorVersion' });
    expectedGenVersion = opt.generatorVersion;
  }
  let supportedGenVersions = null;
  if (hasOwn(opt, 'supportedGeneratorVersions') && opt.supportedGeneratorVersions !== undefined) {
    if (!isDensePlainArray(opt.supportedGeneratorVersions) || opt.supportedGeneratorVersions.length === 0) {
      return fail('invalid_options', { path: 'options.supportedGeneratorVersions' });
    }
    supportedGenVersions = new Set();
    for (let i = 0; i < opt.supportedGeneratorVersions.length; i += 1) {
      if (!isPosSafeInt(opt.supportedGeneratorVersions[i])) {
        return fail('invalid_options', { path: 'options.supportedGeneratorVersions' });
      }
      supportedGenVersions.add(opt.supportedGeneratorVersions[i]);
    }
  }
  let expectedRulesDigest = null;
  if (hasOwn(opt, 'expectedRulesDigest') && opt.expectedRulesDigest !== undefined && opt.expectedRulesDigest !== null) {
    if (typeof opt.expectedRulesDigest !== 'string' || !HEX32_RE.test(opt.expectedRulesDigest)) {
      return fail('invalid_rules_digest', { path: 'options.expectedRulesDigest' });
    }
    expectedRulesDigest = opt.expectedRulesDigest;
  }
  if (hasOwn(opt, 'requireSorted') && typeof opt.requireSorted !== 'boolean') {
    return fail('invalid_options', { path: 'options.requireSorted' });
  }
  const requireSorted = opt.requireSorted !== false;
  if (hasOwn(opt, 'enforceRetention') && typeof opt.enforceRetention !== 'boolean') {
    return fail('invalid_options', { path: 'options.enforceRetention' });
  }
  if (hasOwn(opt, 'expansionPackApproved') && opt.expansionPackApproved !== undefined && typeof opt.expansionPackApproved !== 'boolean') {
    return fail('invalid_options', { path: 'options.expansionPackApproved' });
  }

  const maxMembersRes = readBoundedInt(opt, 'maxMembers', DEFAULT_MAX_MEMBERS, HARD_MAX_MEMBERS);
  if (!maxMembersRes.ok) return maxMembersRes;
  const maxReceiptsRes = readBoundedInt(opt, 'maxReceipts', DEFAULT_MAX_RECEIPTS, HARD_MAX_RECEIPTS);
  if (!maxReceiptsRes.ok) return maxReceiptsRes;
  const maxTitlesRes = readBoundedInt(opt, 'maxTitles', DEFAULT_MAX_TITLES, HARD_MAX_TITLES);
  if (!maxTitlesRes.ok) return maxTitlesRes;
  const maxFloorsRes = readBoundedInt(opt, 'maxFloors', DEFAULT_MAX_FLOORS, HARD_MAX_FLOORS);
  if (!maxFloorsRes.ok) return maxFloorsRes;
  const maxPendingRes = readBoundedInt(opt, 'maxPendingSync', DEFAULT_MAX_PENDING_SYNC, HARD_MAX_PENDING_SYNC);
  if (!maxPendingRes.ok) return maxPendingRes;

  const knownRolesRes = readKnownSet(opt, 'knownRoleIds');
  if (!knownRolesRes.ok) return knownRolesRes;
  const knownTagsRes = readKnownSet(opt, 'knownTagIds');
  if (!knownTagsRes.ok) return knownTagsRes;
  const knownEdgesRes = readKnownSet(opt, 'knownEdgeIds');
  if (!knownEdgesRes.ok) return knownEdgesRes;
  const knownSpeciesRes = readKnownSet(opt, 'knownSpeciesIds');
  if (!knownSpeciesRes.ok) return knownSpeciesRes;
  const knownPolicyRes = readKnownSet(opt, 'knownPolicyVersions', true);
  if (!knownPolicyRes.ok) return knownPolicyRes;
  const known = {
    roles: knownRolesRes.value,
    tags: knownTagsRes.value,
    edges: knownEdgesRes.value,
    species: knownSpeciesRes.value,
  };

  if (isThenable(raw)) return fail('invalid_growth_state');
  const cloned = cloneFrozenJson(raw, 0, new Set(), '', true);
  if (isReject(cloned)) return fail(cloned[REJECT_TAG], cloned.path ? { path: cloned.path } : undefined);
  if (!isPlainRecord(cloned)) return fail('invalid_growth_state');

  const keys = Object.keys(cloned);
  for (let i = 0; i < keys.length; i += 1) {
    if (!TOP_KEY_SET.has(keys[i])) return fail('unknown_field', { path: keys[i] });
  }
  for (let i = 0; i < TOP_KEYS.length; i += 1) {
    if (!hasOwn(cloned, TOP_KEYS[i])) return fail('missing_field', { path: TOP_KEYS[i] });
  }

  if (!isSafeInt(cloned.version)) return fail('invalid_version', { path: 'version' });
  if (cloned.version < GROWTH_SLICE_VERSION) return fail('stale_version', { path: 'version' });
  if (cloned.version > GROWTH_SLICE_VERSION) return fail('unsupported_version', { path: 'version' });

  if (!isValidWorldId(cloned.worldId)) return fail('invalid_world_id', { path: 'worldId' });
  if (expectedWorldId !== undefined && cloned.worldId !== expectedWorldId) {
    return fail('cross_world_identity', { path: 'worldId' });
  }

  if (!isPosSafeInt(cloned.generatorVersion)) {
    return fail('invalid_generator_version', { path: 'generatorVersion' });
  }
  if (expectedGenVersion !== undefined) {
    if (cloned.generatorVersion < expectedGenVersion) {
      return fail('stale_generator_version', { path: 'generatorVersion' });
    }
    if (cloned.generatorVersion > expectedGenVersion) {
      return fail('unsupported_generator_version', { path: 'generatorVersion' });
    }
  }
  if (supportedGenVersions && !supportedGenVersions.has(cloned.generatorVersion)) {
    return fail('unsupported_generator_version', { path: 'generatorVersion' });
  }

  if (typeof cloned.rulesDigest !== 'string' || !HEX32_RE.test(cloned.rulesDigest)) {
    return fail('invalid_rules_digest', { path: 'rulesDigest' });
  }
  if (expectedRulesDigest !== null && cloned.rulesDigest !== expectedRulesDigest) {
    return fail('rules_digest_mismatch', { path: 'rulesDigest' });
  }

  const policyRes = validatePolicy(cloned.policy, cloned.generatorVersion, knownPolicyRes.value);
  if (!policyRes.ok) return policyRes;

  const membersRes = validateMembers(
    cloned.members,
    cloned.worldId,
    maxMembersRes.value,
    requireSorted,
    known
  );
  if (!membersRes.ok) return membersRes;

  const profChecked = readAllowedShallow(
    cloned.professions,
    PROFESSIONS_KEYS,
    'invalid_professions',
    'professions',
    8
  );
  if (!profChecked.ok) return profChecked;
  const rawSubjects = hasOwn(profChecked.value, 'subjects') ? profChecked.value.subjects : EMPTY_FROZEN_ARRAY;
  const rawBaselines = hasOwn(profChecked.value, 'legacyBaselines') ? profChecked.value.legacyBaselines : EMPTY_FROZEN_ARRAY;
  if (!isDensePlainArray(rawSubjects)) return fail('invalid_subjects', { path: 'professions.subjects' });
  if (!isDensePlainArray(rawBaselines)) return fail('invalid_legacy_baselines', { path: 'professions.legacyBaselines' });

  let normalizedPendingSync = EMPTY_FROZEN_ARRAY;
  let hasPendingSyncField = false;
  if (hasOwn(profChecked.value, 'pendingSync')) {
    hasPendingSyncField = true;
    const psRes = validatePendingSync(
      profChecked.value.pendingSync,
      cloned.worldId,
      maxPendingRes.value,
      requireSorted
    );
    if (!psRes.ok) return psRes;
    normalizedPendingSync = psRes.value;
  }

  const rcptChecked = readAllowedShallow(
    cloned.receipts,
    RECEIPTS_KEYS,
    'invalid_receipts',
    'receipts',
    16
  );
  if (!rcptChecked.ok) return rcptChecked;
  const rawEntries = hasOwn(rcptChecked.value, 'entries') ? rcptChecked.value.entries : EMPTY_FROZEN_ARRAY;
  const rawFloors = hasOwn(rcptChecked.value, 'compactedFloors') ? rcptChecked.value.compactedFloors : EMPTY_FROZEN_ARRAY;
  if (!isDensePlainArray(rawEntries)) return fail('invalid_receipt_entries', { path: 'receipts.entries' });
  if (!isDensePlainArray(rawFloors)) return fail('invalid_compacted_floors', { path: 'receipts.compactedFloors' });

  const hasEvolutionField = hasOwn(rcptChecked.value, 'evolution');
  const evoRes = hasEvolutionField
    ? validateEvolutionReceipts(rcptChecked.value.evolution, cloned.worldId, requireSorted, known)
    : { ok: true, value: EMPTY_FROZEN_ARRAY, byId: new Map() };
  if (!evoRes.ok) return evoRes;

  const hasTitlesField = hasOwn(rcptChecked.value, 'titles');
  const titlesRes = hasTitlesField
    ? validateTitles(rcptChecked.value.titles, cloned.worldId, maxTitlesRes.value, requireSorted, evoRes.byId)
    : { ok: true, value: EMPTY_FROZEN_ARRAY, byId: new Map() };
  if (!titlesRes.ok) return titlesRes;

  const hasWatermarksField = hasOwn(rcptChecked.value, 'watermarks');
  const wmRes = hasWatermarksField
    ? validateWatermarks(rcptChecked.value.watermarks, cloned.worldId, requireSorted)
    : { ok: true, value: EMPTY_FROZEN_ARRAY };
  if (!wmRes.ok) return wmRes;

  if (rawEntries.length + evoRes.value.length > maxReceiptsRes.value) {
    return fail('capacity_exceeded', { path: 'receipts', limit: maxReceiptsRes.value });
  }
  if (rawFloors.length + wmRes.value.length > maxFloorsRes.value) {
    return fail('capacity_exceeded', { path: 'receipts.compactedFloors', limit: maxFloorsRes.value });
  }

  let normalizedSubjects = rawSubjects;
  let normalizedBaselines = rawBaselines;
  let normalizedEntries = rawEntries;
  let normalizedFloors = rawFloors;

  const hasProfData =
    rawSubjects.length > 0 ||
    rawBaselines.length > 0 ||
    rawEntries.length > 0 ||
    rawFloors.length > 0;
  if (hasProfData) {
    const validator = createProfessionProgress({
      worldId: cloned.worldId,
      maxReceipts: Math.max(1, maxReceiptsRes.value),
    });
    try {
      const profSnap = {
        version: 1,
        worldId: cloned.worldId,
        professions: {
          subjects: rawSubjects,
          legacyBaselines: rawBaselines,
        },
        receipts: {
          entries: rawEntries,
          compactedFloors: rawFloors,
        },
      };
      const vRes = validator.prepareRestore(profSnap, {
        worldId: cloned.worldId,
        requireSorted,
      });
      if (!vRes.ok) {
        const cleanPath = typeof vRes.path === 'string' && vRes.path.startsWith('snapshot.')
          ? vRes.path.slice('snapshot.'.length)
          : vRes.path;
        return fail(normalizeProfessionReason(vRes.reason), cleanPath ? { path: cleanPath } : undefined);
      }
      if (!requireSorted) {
        const applied = vRes.apply();
        if (!applied.ok) return fail(normalizeProfessionReason(applied.reason));
        const canon = cloneFrozenJson(validator.serialize(), 0, new Set(), '', false);
        if (isReject(canon)) return fail(canon[REJECT_TAG]);
        normalizedSubjects = canon.professions.subjects;
        normalizedBaselines = canon.professions.legacyBaselines;
        normalizedEntries = canon.receipts.entries;
        normalizedFloors = canon.receipts.compactedFloors;
      } else {
        vRes.rollback();
      }
    } finally {
      validator.dispose();
    }
  }

  let worldIndex = null;
  if (hasOwn(opt, 'worldActors') && opt.worldActors !== undefined && opt.worldActors !== null) {
    const wiRes = buildWorldIndexFromExplicit(opt.worldActors);
    if (!wiRes.ok) return wiRes;
    worldIndex = wiRes.index;
  } else if (hasOwn(opt, 'unifiedWorld') && opt.unifiedWorld !== undefined && opt.unifiedWorld !== null) {
    const wiRes = buildWorldIndexFromUnifiedWorld(opt.unifiedWorld);
    if (!wiRes.ok) return wiRes;
    worldIndex = wiRes.index;
  }

  const crossRes = crossCheckMembersAndReceipts(
    membersRes.value,
    evoRes.value,
    evoRes.byId,
    titlesRes.byId,
    worldIndex
  );
  if (!crossRes.ok) return crossRes;

  const professionsOut = {
    subjects: normalizedSubjects,
    legacyBaselines: normalizedBaselines,
  };
  if (hasPendingSyncField && normalizedPendingSync.length > 0) {
    professionsOut.pendingSync = normalizedPendingSync;
  } else if (hasPendingSyncField && Array.isArray(profChecked.value.pendingSync)) {
    professionsOut.pendingSync = EMPTY_FROZEN_ARRAY;
  }

  const receiptsOut = {
    entries: normalizedEntries,
    compactedFloors: normalizedFloors,
  };
  if (hasEvolutionField) receiptsOut.evolution = evoRes.value;
  if (hasTitlesField) receiptsOut.titles = titlesRes.value;
  if (hasWatermarksField) receiptsOut.watermarks = wmRes.value;

  const value = Object.freeze({
    version: GROWTH_SLICE_VERSION,
    worldId: cloned.worldId,
    generatorVersion: cloned.generatorVersion,
    rulesDigest: cloned.rulesDigest,
    policy: policyRes.value,
    members: membersRes.value,
    professions: Object.freeze(professionsOut),
    receipts: Object.freeze(receiptsOut),
  });

  if (opt.enforceRetention === true && hasOwn(opt, 'previousSnapshot') && opt.previousSnapshot !== undefined && opt.previousSnapshot !== null) {
    const prevChecked = validateGrowthSnapshot(opt.previousSnapshot, {
      worldId: cloned.worldId,
      requireSorted: false,
      maxMembers: HARD_MAX_MEMBERS,
      maxReceipts: HARD_MAX_RECEIPTS,
      maxTitles: HARD_MAX_TITLES,
      maxFloors: HARD_MAX_FLOORS,
      maxPendingSync: HARD_MAX_PENDING_SYNC,
    });
    if (!prevChecked.ok) return fail('invalid_previous_snapshot', { path: 'options.previousSnapshot' });
    const retRes = checkRetention(prevChecked.value, value);
    if (!retRes.ok) return retRes;
  }

  const hasDelta = Boolean(
    hasPolicyMarker(policyRes.value) ||
      membersRes.value.length > 0 ||
      normalizedSubjects.length > 0 ||
      normalizedBaselines.length > 0 ||
      normalizedPendingSync.length > 0 ||
      normalizedEntries.length > 0 ||
      normalizedFloors.length > 0 ||
      evoRes.value.length > 0 ||
      titlesRes.value.length > 0 ||
      wmRes.value.length > 0
  );
  const requiresExpansion = policyRequiresExpansion(policyRes.value) || membersRes.requiresExpansion;

  const depRes = checkExpansionDependencies(requiresExpansion, {
    expansionPackApproved: opt.expansionPackApproved,
    seedConfig: opt.seedConfig,
  });
  if (!depRes.ok) return depRes;

  return Object.freeze({ ok: true, value, hasDelta, requiresExpansion });
}

/**
 * Inspects a raw `tier0Services` bag passed to `restoreServices` (or preflight)
 * before `JSON.stringify` runs so getters, dangerous keys, symbol keys,
 * functions, `undefined`, non-finite numbers, cycles, non-plain shapes, and
 * forbidden persisted fields on `growth` are rejected without executing
 * accessors or mutating live state.
 *
 * @param {unknown} data
 */
export function assertSafeGrowthState(data) {
  if (!isPlainRecord(data)) {
    throw new Error('Session restore rejected invalid_session_bag');
  }
  if (!hasOwn(data, 'growth')) return;
  const desc = Object.getOwnPropertyDescriptor(data, 'growth');
  if (!desc || !desc.enumerable) {
    throw new Error('Session restore rejected non_enumerable_property');
  }
  if (!hasOwn(desc, 'value')) {
    throw new Error('Session restore rejected accessor_property');
  }
  if (desc.value === undefined || desc.value === null) return;
  const cloned = cloneFrozenJson(desc.value, 0, new Set(), 'growth', true);
  if (isReject(cloned)) {
    throw new Error('Session restore rejected ' + cloned[REJECT_TAG]);
  }
  if (!isPlainRecord(cloned)) {
    throw new Error('Session restore rejected invalid_growth_state');
  }
}

function resolveGame(ctx) {
  if (ctx !== null && typeof ctx === 'object' && ctx.game !== null && typeof ctx.game === 'object') {
    return ctx.game;
  }
  return ctx !== null && typeof ctx === 'object' ? ctx : null;
}

function isWrapperCtx(ctx, game) {
  return ctx !== null && typeof ctx === 'object' && ctx !== game;
}

function readActiveWorldId(game) {
  if (!game || typeof game !== 'object') return null;
  const activeD = readOwnData(game, 'activeWorldId');
  if (activeD.ok && isNonEmptyTrimmed(activeD.value)) return activeD.value;
  const budget = game.worldRarityBudgetManager;
  if (budget && typeof budget === 'object' && isNonEmptyTrimmed(budget.worldId)) {
    return budget.worldId;
  }
  return null;
}

function readSiblingWorldId(game) {
  const ss = game?.seedSession;
  if (ss && typeof ss === 'object' && ss.disposed !== true && isNonEmptyTrimmed(ss.worldId)) {
    return ss.worldId;
  }
  const ws = game?.worldSystems;
  if (ws && typeof ws === 'object' && ws.disposed !== true && isNonEmptyTrimmed(ws.worldId)) {
    return ws.worldId;
  }
  const wc = game?.worldConsequences;
  if (wc && typeof wc === 'object' && typeof wc.snapshot === 'function') {
    try {
      const snap = wc.snapshot();
      if (isNonEmptyTrimmed(snap?.worldId)) return snap.worldId;
    } catch {
      return null;
    }
  }
  return null;
}

function resolveExpectedWorldId(activeWorldId, liveWorldId, ctxWorldId) {
  const explicit = isNonEmptyTrimmed(activeWorldId) ? activeWorldId : null;
  const live = isNonEmptyTrimmed(liveWorldId) ? liveWorldId : null;
  const ctx = isNonEmptyTrimmed(ctxWorldId) ? ctxWorldId : null;
  if (explicit && ctx && explicit !== ctx) return fail('cross_world_identity');
  if (explicit) return { ok: true, worldId: explicit };
  if (live && ctx && live !== ctx) return fail('cross_world_identity');
  return { ok: true, worldId: live ?? ctx ?? null };
}

function recordCtxWorldId(ctx, game, worldId) {
  if (isWrapperCtx(ctx, game) && isNonEmptyTrimmed(worldId) && !isNonEmptyTrimmed(ctx.worldId)) {
    ctx.worldId = worldId;
  }
}

function readSeedPortConfig(game) {
  const portsD = readOwnData(game, 'worldPorts');
  if (!portsD.ok) return portsD;
  if (!portsD.found || portsD.value === undefined || portsD.value === null) {
    return { ok: true, value: null, growthPorts: null };
  }
  if (typeof portsD.value !== 'object' || Array.isArray(portsD.value)) {
    return fail('invalid_world_ports');
  }
  const seedD = readOwnData(portsD.value, 'seed');
  if (!seedD.ok) return seedD;
  const gpD = readOwnData(portsD.value, 'growthPorts');
  if (!gpD.ok) return gpD;
  const seedVal = seedD.found && seedD.value !== undefined && seedD.value !== null ? seedD.value : null;
  if (seedVal !== null && !isPlainRecord(seedVal)) return fail('invalid_seed_config');
  const gpVal = gpD.found && gpD.value !== undefined && gpD.value !== null ? gpD.value : null;
  return { ok: true, value: seedVal, growthPorts: gpVal };
}

function isGrowthRuntimeLike(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.capture !== 'function' && typeof value.snapshot !== 'function') return false;
  if (typeof value.prepareRestore !== 'function' && typeof value.prepare !== 'function') return false;
  if (typeof value.dispose !== 'function') return false;
  if (!isValidWorldId(value.worldId)) return false;
  if (value.generatorVersion !== undefined && !isPosSafeInt(value.generatorVersion)) return false;
  if (value.rulesDigest !== undefined && value.rulesDigest !== null) {
    if (typeof value.rulesDigest !== 'string' || !HEX32_RE.test(value.rulesDigest)) return false;
  }
  if (value.authority !== undefined && (typeof value.authority !== 'string' || !VALID_AUTHORITIES.has(value.authority))) {
    return false;
  }
  return true;
}

function getLiveGrowthRuntime(game) {
  const live = game?.growthRuntime;
  if (!isGrowthRuntimeLike(live) || live.disposed === true) return null;
  return live;
}

function readRuntimeAuthority(runtime) {
  return runtime.authority === undefined ? 'solo' : runtime.authority;
}

function captureFromRuntime(runtime, valOptions) {
  if (typeof runtime.hasDelta === 'function') {
    if (!isSyncFunction(runtime.hasDelta)) return fail('async_growth_adapter');
    let delta;
    try {
      delta = runtime.hasDelta();
    } catch (err) {
      return fail(err?.message || 'growth_snapshot_failed');
    }
    if (isThenable(delta)) {
      swallowThenable(delta);
      return fail('async_growth_adapter');
    }
    if (delta === false) return { ok: true, value: null, hasDelta: false };
  }
  const fn = typeof runtime.capture === 'function' ? runtime.capture : runtime.snapshot;
  if (!isSyncFunction(fn)) return fail('async_growth_adapter');
  let snap;
  try {
    snap = fn.call(runtime);
  } catch (err) {
    return fail(err?.message || 'growth_snapshot_failed');
  }
  if (isThenable(snap)) {
    swallowThenable(snap);
    return fail('async_growth_adapter');
  }
  if (snap === null || snap === undefined) return { ok: true, value: null, hasDelta: false };
  if (snap?.ok === false) return fail(snap.reason || 'growth_snapshot_failed');
  const checked = validateGrowthSnapshot(snap, {
    ...valOptions,
    worldId: runtime.worldId,
    ...(runtime.generatorVersion !== undefined ? { generatorVersion: runtime.generatorVersion } : {}),
    ...(runtime.rulesDigest ? { expectedRulesDigest: runtime.rulesDigest } : {}),
  });
  if (!checked.ok) return checked;
  if (!checked.hasDelta) return { ok: true, value: null, hasDelta: false };
  return { ok: true, value: checked.value, hasDelta: true };
}

function safeRollback(staged) {
  if (!staged || typeof staged.rollback !== 'function') return;
  try {
    const res = staged.rollback();
    if (isThenable(res)) swallowThenable(res);
  } catch {
    // Release staged closures even if rollback throws after a failed apply.
  }
}

function callPrepareRestore(runtime, snap, prepareCtx) {
  let catalogRollback = null;
  if (snap !== null && typeof runtime.prepareCatalog === 'function') {
    if (!isSyncFunction(runtime.prepareCatalog)) return fail('async_growth_adapter');
    let catRes;
    try {
      catRes = runtime.prepareCatalog(snap, prepareCtx);
    } catch (err) {
      return fail(err?.message || 'catalog_prepare_failed');
    }
    if (isThenable(catRes)) {
      swallowThenable(catRes);
      return fail('async_growth_adapter');
    }
    if (!catRes || catRes.ok === false) {
      return fail(catRes?.reason || 'catalog_prepare_failed', catRes?.path ? { path: catRes.path } : undefined);
    }
    if (typeof catRes.rollback === 'function') {
      if (!isSyncFunction(catRes.rollback)) return fail('async_growth_adapter');
      catalogRollback = catRes.rollback;
    }
  }

  const fn = typeof runtime.prepareRestore === 'function' ? runtime.prepareRestore : runtime.prepare;
  if (!isSyncFunction(fn)) {
    if (catalogRollback) safeRollback({ rollback: catalogRollback });
    return fail('async_growth_adapter');
  }
  let staged;
  try {
    staged = fn.call(runtime, snap, prepareCtx);
  } catch (err) {
    if (catalogRollback) safeRollback({ rollback: catalogRollback });
    return fail(err?.message || 'prepare_failed');
  }
  if (isThenable(staged)) {
    swallowThenable(staged);
    if (catalogRollback) safeRollback({ rollback: catalogRollback });
    return fail('async_growth_adapter');
  }
  if (!staged || staged.ok === false) {
    if (catalogRollback) safeRollback({ rollback: catalogRollback });
    return fail(staged?.reason || 'invalid_growth_state', staged?.path ? { path: staged.path } : undefined);
  }
  if (!isSyncFunction(staged.apply) || !isSyncFunction(staged.rollback)) {
    if (catalogRollback) safeRollback({ rollback: catalogRollback });
    return fail('invalid_prepare_state');
  }
  if (staged.commit !== undefined && !isSyncFunction(staged.commit)) {
    if (catalogRollback) safeRollback({ rollback: catalogRollback });
    return fail('async_growth_adapter');
  }

  let applied = false;
  let rolledBack = false;
  let committed = false;

  function apply() {
    if (applied || rolledBack) return fail('invalid_prepare_state');
    let res;
    try {
      res = staged.apply();
    } catch (err) {
      safeRollback(staged);
      if (catalogRollback) safeRollback({ rollback: catalogRollback });
      rolledBack = true;
      return fail(err?.message || 'apply_failed');
    }
    if (isThenable(res)) {
      swallowThenable(res);
      safeRollback(staged);
      if (catalogRollback) safeRollback({ rollback: catalogRollback });
      rolledBack = true;
      return fail('async_growth_adapter');
    }
    if (res === false || res?.ok === false) {
      safeRollback(staged);
      if (catalogRollback) safeRollback({ rollback: catalogRollback });
      rolledBack = true;
      return res === false ? fail('slice_rejected') : fail(res.reason || 'slice_rejected');
    }
    applied = true;
    return Object.freeze({ ok: true });
  }

  function rollback() {
    if (rolledBack || committed) return Object.freeze({ ok: true });
    rolledBack = true;
    let firstError = null;
    if (applied) {
      try {
        const res = staged.rollback();
        if (isThenable(res)) {
          swallowThenable(res);
          firstError = 'async_growth_adapter';
        } else if (res === false || res?.ok === false) {
          firstError = res?.reason || 'rollback_failed';
        }
      } catch (err) {
        firstError = err?.message || 'rollback_failed';
      }
    } else {
      safeRollback(staged);
    }
    if (catalogRollback) {
      try {
        const cr = catalogRollback();
        if (isThenable(cr)) swallowThenable(cr);
      } catch (err) {
        if (!firstError) firstError = err?.message || 'rollback_failed';
      }
      catalogRollback = null;
    }
    applied = false;
    return firstError ? fail(firstError) : Object.freeze({ ok: true });
  }

  function commit() {
    if (!applied || rolledBack || committed) return;
    committed = true;
    catalogRollback = null;
    if (typeof staged.commit === 'function') {
      try {
        const res = staged.commit();
        if (isThenable(res)) swallowThenable(res);
      } catch {
        // Isolate post-commit notification errors.
      }
    }
  }

  return Object.freeze({ ok: true, apply, rollback, commit });
}

function setOrDelete(target, key, existed, value) {
  if (existed) target[key] = value;
  else delete target[key];
}

function stagePendingSlot(game, nextValue, ctx, staleLive, trackDisposeFlag) {
  const trackDispose = isWrapperCtx(ctx, game) && trackDisposeFlag;
  let hadPending = false;
  let prevPending;
  let hadLive = false;
  let prevLive;
  let applied = false;

  function apply() {
    if (applied) return fail('invalid_prepare_state');
    hadPending = hasOwn(game, 'pendingGrowthState');
    prevPending = game.pendingGrowthState;
    game.pendingGrowthState = nextValue;
    if (staleLive !== null) {
      hadLive = hasOwn(game, 'growthRuntime');
      prevLive = game.growthRuntime;
      game.growthRuntime = null;
      if (trackDispose) ctx.disposeGrowthRuntime = staleLive;
    }
    applied = true;
    return Object.freeze({ ok: true });
  }

  function rollback() {
    if (!applied) return Object.freeze({ ok: true });
    setOrDelete(game, 'pendingGrowthState', hadPending, prevPending);
    if (staleLive !== null) {
      setOrDelete(game, 'growthRuntime', hadLive, prevLive);
      if (trackDispose && ctx.disposeGrowthRuntime === staleLive) {
        delete ctx.disposeGrowthRuntime;
      }
    }
    prevPending = undefined;
    prevLive = undefined;
    applied = false;
    return Object.freeze({ ok: true });
  }

  return Object.freeze({ apply, rollback });
}

function wrapLiveTransaction(game, staged, ctx) {
  const trackCommit = isWrapperCtx(ctx, game) && typeof staged.commit === 'function';
  let hadPending = false;
  let prevPending;
  let applied = false;

  function apply() {
    if (applied) return fail('invalid_prepare_state');
    const res = staged.apply();
    if (res === false || res?.ok === false) {
      return res === false ? fail('slice_rejected') : res;
    }
    hadPending = hasOwn(game, 'pendingGrowthState');
    prevPending = game.pendingGrowthState;
    game.pendingGrowthState = null;
    if (trackCommit) ctx.onGrowthStateCommitted = staged.commit;
    applied = true;
    return Object.freeze({ ok: true });
  }

  function rollback() {
    if (!applied) {
      safeRollback(staged);
      return Object.freeze({ ok: true });
    }
    setOrDelete(game, 'pendingGrowthState', hadPending, prevPending);
    if (trackCommit && ctx.onGrowthStateCommitted === staged.commit) {
      delete ctx.onGrowthStateCommitted;
    }
    prevPending = undefined;
    applied = false;
    return staged.rollback();
  }

  return Object.freeze({ apply, rollback, abort: rollback });
}

function safeDisposeRuntime(runtime) {
  if (!runtime || typeof runtime.dispose !== 'function' || runtime.disposed === true) return;
  try {
    const res = runtime.dispose();
    if (isThenable(res)) swallowThenable(res);
  } catch {
    // Isolate disposal errors after active reference swap.
  }
}

function resolveExpansionApproved(explicit, ctx, game, growthPorts) {
  if (explicit === false) return false;
  if (ctx && isPlainRecord(ctx)) {
    const cd = readOwnData(ctx, 'expansionPackApproved');
    if (cd.ok && cd.value === false) return false;
  }
  const ss = game?.seedSession;
  if (ss && !ss.disposed && ss.growth && typeof ss.growth === 'object' && ss.growth.expansionPackApproved === false) {
    return false;
  }
  if (growthPorts && typeof growthPorts === 'object') {
    const gd = readOwnData(growthPorts, 'expansionPackApproved');
    if (gd.ok && gd.value === false) return false;
  }
  return explicit;
}

function extractLimitOptions(opt) {
  const out = {};
  for (const k of ['maxMembers', 'maxReceipts', 'maxTitles', 'maxFloors', 'maxPendingSync', 'knownRoleIds', 'knownTagIds', 'knownEdgeIds', 'knownSpeciesIds', 'knownPolicyVersions', 'requireSorted']) {
    if (hasOwn(opt, k) && opt[k] !== undefined) out[k] = opt[k];
  }
  return out;
}

/**
 * Builds the `SessionSnapshots` slice definition for `growth` at
 * `extensions.tier0Services.growth` (legacy alias `tier0Services.growth`).
 *
 * Returns `undefined` from `read` when there is no policy marker and no delta
 * so `SessionSnapshots` omits the slice completely.
 *
 * @param {object} [options]
 */
export function createGrowthSlice(options = {}) {
  const optChecked =
    options === undefined ? { ok: true, value: {} } : readOptionsShallow(options, SLICE_OPTIONS_KEYS, 'invalid_options', 32);
  if (!optChecked.ok) throw new TypeError(`createGrowthSlice: ${optChecked.reason}`);
  const sliceOpt = optChecked.value;
  const limitOpts = extractLimitOptions(sliceOpt);

  function read(ctx) {
    const game = resolveGame(ctx);
    const live = getLiveGrowthRuntime(game);

    if (live && readRuntimeAuthority(live) === 'solo') {
      const captured = captureFromRuntime(live, limitOpts);
      if (!captured.ok) throw new Error(captured.reason || 'growth_snapshot_failed');
      if (!captured.hasDelta || captured.value === null) return undefined;
      return captured.value;
    }

    if (game?.pendingGrowthState !== undefined && game.pendingGrowthState !== null) {
      const checked = validateGrowthSnapshot(game.pendingGrowthState, limitOpts);
      if (!checked.ok) throw new Error(checked.reason);
      if (!checked.hasDelta) return undefined;
      return checked.value;
    }

    return undefined;
  }

  function prepare(value, ctx) {
    const game = resolveGame(ctx);
    if (!game) return fail('invalid_game');
    const live = getLiveGrowthRuntime(game);
    const activeWorldId = readActiveWorldId(game);
    const disposedLive =
      game.growthRuntime && typeof game.growthRuntime === 'object' && game.growthRuntime.disposed === true
        ? game.growthRuntime
        : null;

    if (value === null) {
      if (live) {
        const wrongWorld = activeWorldId !== null && live.worldId !== activeWorldId;
        if (readRuntimeAuthority(live) !== 'solo' || wrongWorld) {
          return stagePendingSlot(game, null, ctx, live, true);
        }
        const prepareCtx = Object.freeze({ game, worldId: live.worldId, generatorVersion: live.generatorVersion ?? null, unifiedWorld: null, phaseOrder: PREPARE_PHASE_ORDER });
        const staged = callPrepareRestore(live, null, prepareCtx);
        if (!staged.ok) return staged;
        return wrapLiveTransaction(game, staged, ctx);
      }
      return stagePendingSlot(game, null, ctx, disposedLive, false);
    }

    const seedRes = readSeedPortConfig(game);
    if (!seedRes.ok) return seedRes;
    const seedCfg = seedRes.value;
    const growthPorts = seedRes.growthPorts;

    const expectedWorld = resolveExpectedWorldId(
      activeWorldId,
      live?.worldId ?? readSiblingWorldId(game),
      isWrapperCtx(ctx, game) ? ctx.worldId : null
    );
    if (!expectedWorld.ok) return expectedWorld;

    let expectedRulesDigest = null;
    const sameWorldLive = live !== null && (expectedWorld.worldId === null || live.worldId === expectedWorld.worldId);
    if (sameWorldLive && live.rulesDigest) {
      expectedRulesDigest = live.rulesDigest;
    } else if (isWrapperCtx(ctx, game) && hasOwn(ctx, 'growthRulesDigest')) {
      const dD = readOwnData(ctx, 'growthRulesDigest');
      if (!dD.ok) return fail(dD.reason);
      if (dD.value !== undefined && dD.value !== null) expectedRulesDigest = dD.value;
    } else if (game.seedSession && !game.seedSession.disposed && game.seedSession.growthRulesDigest) {
      if (expectedWorld.worldId === null || game.seedSession.worldId === expectedWorld.worldId) {
        expectedRulesDigest = game.seedSession.growthRulesDigest;
      }
    } else if (sliceOpt.expectedRulesDigest !== undefined && sliceOpt.expectedRulesDigest !== null) {
      expectedRulesDigest = sliceOpt.expectedRulesDigest;
    }

    let unifiedWorld;
    let worldActors;
    if (isWrapperCtx(ctx, game)) {
      const waD = readOwnData(ctx, 'worldActors');
      if (!waD.ok) return fail(waD.reason);
      if (waD.found && waD.value !== undefined) {
        worldActors = waD.value;
      } else {
        const uwD = readOwnData(ctx, 'unifiedWorld');
        if (!uwD.ok) return fail(uwD.reason);
        if (uwD.found && uwD.value !== undefined) {
          unifiedWorld = uwD.value;
        }
      }
    }

    const expansionPackApproved = resolveExpansionApproved(
      sliceOpt.expansionPackApproved,
      isWrapperCtx(ctx, game) ? ctx : null,
      game,
      growthPorts
    );

    const validated = validateGrowthSnapshot(value, {
      ...limitOpts,
      ...(expectedWorld.worldId !== null ? { worldId: expectedWorld.worldId } : {}),
      ...(expectedRulesDigest !== null ? { expectedRulesDigest } : {}),
      ...(unifiedWorld !== undefined ? { unifiedWorld } : {}),
      ...(worldActors !== undefined ? { worldActors } : {}),
      ...(expansionPackApproved !== undefined ? { expansionPackApproved } : {}),
      ...(seedCfg !== null ? { seedConfig: seedCfg } : {}),
    });
    if (!validated.ok) return validated;
    const snap = validated.value;

    const review = reviewSeed({
      mode: 'restore',
      world: { generatorVersion: snap.generatorVersion },
      supported: { includeFeatureRegistryDefaults: true },
    });
    if (!review.ok) return fail(review.reason || 'incompatible_growth_state');

    const reviewDisabled =
      game.seedSession && !game.seedSession.disposed && Array.isArray(game.seedSession.disabled)
        ? game.seedSession.disabled
        : review.disabled;
    const depRes = checkExpansionDependencies(validated.requiresExpansion, {
      expansionPackApproved,
      seedConfig: seedCfg,
      reviewDisabled,
    });
    if (!depRes.ok) return depRes;

    const useLive =
      live !== null &&
      readRuntimeAuthority(live) === 'solo' &&
      live.worldId === snap.worldId &&
      (live.generatorVersion === undefined || live.generatorVersion === snap.generatorVersion) &&
      (activeWorldId === null || live.worldId === activeWorldId);

    if (useLive) {
      const prepareCtx = Object.freeze({
        game,
        worldId: snap.worldId,
        generatorVersion: snap.generatorVersion,
        unifiedWorld: unifiedWorld ?? null,
        phaseOrder: PREPARE_PHASE_ORDER,
      });
      const staged = callPrepareRestore(live, snap, prepareCtx);
      if (!staged.ok) return staged;
      recordCtxWorldId(ctx, game, snap.worldId);
      return wrapLiveTransaction(game, staged, ctx);
    }

    recordCtxWorldId(ctx, game, snap.worldId);
    const stale = live ?? disposedLive;
    return stagePendingSlot(game, snap, ctx, stale, Boolean(live));
  }

  return Object.freeze({
    key: GROWTH_SLICE_KEY,
    aliases: [GROWTH_SLICE_ALIAS],
    version: GROWTH_SLICE_VERSION,
    read,
    prepare,
  });
}

/**
 * Attaches a live `GrowthRuntime` (`WP-21AF`) to `game` and applies any staged
 * `game.pendingGrowthState` snapshot at most once in a two-phase transaction.
 * Passing `null` or `undefined` detaches and disposes the active runtime
 * (clearing `game.pendingGrowthState` unless `{ park: true }` preserves the
 * captured solo snapshot).
 *
 * On replacement, the previous runtime is disposed only after the new runtime
 * succeeds. On failure, staged work rolls back and `game` retains its prior
 * `growthRuntime` and `pendingGrowthState`. Non-solo runtimes cannot consume
 * parked solo state or overwrite parked snapshots during detach.
 *
 * @param {object} game
 * @param {object | null | undefined} runtime
 * @param {object} [options]
 */
export function attachGrowthRuntime(game, runtime, options) {
  if (game === null || typeof game !== 'object' || Array.isArray(game)) {
    return fail('invalid_game');
  }
  const optChecked =
    options === undefined ? { ok: true, value: {} } : readOptionsShallow(options, ATTACH_OPTIONS_KEYS, 'invalid_options', 32);
  if (!optChecked.ok) return optChecked;
  const opt = optChecked.value;
  if (hasOwn(opt, 'park') && typeof opt.park !== 'boolean') {
    return fail('invalid_options', { path: 'park' });
  }
  const park = opt.park === true;
  const limitOpts = extractLimitOptions(opt);

  if (runtime === null || runtime === undefined) {
    const prev = game.growthRuntime;
    if (park && isGrowthRuntimeLike(prev) && prev.disposed !== true && readRuntimeAuthority(prev) === 'solo') {
      const captured = captureFromRuntime(prev, limitOpts);
      if (!captured.ok) return fail(captured.reason || 'growth_state_busy');
      game.growthRuntime = null;
      const parked = Boolean(captured.hasDelta && captured.value !== null);
      if (parked) {
        game.pendingGrowthState = captured.value;
      } else if (!game.pendingGrowthState || game.pendingGrowthState.worldId === prev.worldId) {
        game.pendingGrowthState = null;
      }
      safeDisposeRuntime(prev);
      return Object.freeze({ ok: true, applied: false, runtime: null, parked });
    }
    game.growthRuntime = null;
    if (!park) game.pendingGrowthState = null;
    safeDisposeRuntime(prev);
    return Object.freeze({ ok: true, applied: false, runtime: null, parked: false });
  }

  if (!isGrowthRuntimeLike(runtime)) return fail('invalid_growth_runtime');
  if (runtime.disposed === true) {
    if (game.growthRuntime === runtime) game.growthRuntime = null;
    return fail('disposed');
  }

  const activeWorldId = readActiveWorldId(game);
  if (activeWorldId !== null && runtime.worldId !== activeWorldId) {
    return fail('cross_world_identity');
  }
  const seedSession = game.seedSession;
  if (seedSession && !seedSession.disposed && isNonEmptyTrimmed(seedSession.worldId) && seedSession.worldId !== runtime.worldId) {
    return fail('cross_world_identity');
  }

  const pending = game.pendingGrowthState;
  if (game.growthRuntime === runtime && (pending === undefined || pending === null)) {
    return Object.freeze({ ok: true, applied: false, runtime });
  }

  let applied = false;
  let commitFn = null;
  if (pending !== undefined && pending !== null) {
    const authority = readRuntimeAuthority(runtime);
    if (authority === 'guest') return fail('guest_authority');
    if (authority !== 'solo') return fail('room_authority_read_only');

    const seedRes = readSeedPortConfig(game);
    if (!seedRes.ok) return seedRes;
    const expansionPackApproved = resolveExpansionApproved(
      opt.expansionPackApproved,
      null,
      game,
      seedRes.growthPorts
    );
    const expectedRulesDigest =
      opt.expectedRulesDigest ??
      runtime.rulesDigest ??
      (seedSession && !seedSession.disposed && seedSession.worldId === runtime.worldId
        ? seedSession.growthRulesDigest
        : undefined);

    const validated = validateGrowthSnapshot(pending, {
      ...limitOpts,
      worldId: runtime.worldId,
      ...(runtime.generatorVersion !== undefined ? { generatorVersion: runtime.generatorVersion } : {}),
      ...(expectedRulesDigest !== undefined && expectedRulesDigest !== null ? { expectedRulesDigest } : {}),
      ...(opt.unifiedWorld !== undefined ? { unifiedWorld: opt.unifiedWorld } : {}),
      ...(opt.worldActors !== undefined ? { worldActors: opt.worldActors } : {}),
      ...(expansionPackApproved !== undefined ? { expansionPackApproved } : {}),
      ...(seedRes.value !== null ? { seedConfig: seedRes.value } : {}),
    });
    if (!validated.ok) return validated;

    const depRes = checkExpansionDependencies(validated.requiresExpansion, {
      expansionPackApproved,
      seedConfig: seedRes.value,
      reviewDisabled: seedSession && !seedSession.disposed ? seedSession.disabled : null,
    });
    if (!depRes.ok) return depRes;

    const prepareCtx = Object.freeze({
      game,
      worldId: validated.value.worldId,
      generatorVersion: validated.value.generatorVersion,
      unifiedWorld: opt.unifiedWorld ?? null,
      phaseOrder: PREPARE_PHASE_ORDER,
    });
    const staged = callPrepareRestore(runtime, validated.value, prepareCtx);
    if (!staged.ok) return staged;
    const applyRes = staged.apply();
    if (!applyRes.ok) {
      safeRollback(staged);
      return applyRes;
    }
    applied = true;
    commitFn = staged.commit;
  }

  const prev = game.growthRuntime;
  game.growthRuntime = runtime;
  game.pendingGrowthState = null;
  if (commitFn) commitFn();
  if (prev && prev !== runtime) {
    safeDisposeRuntime(prev);
  }
  return Object.freeze({ ok: true, applied, runtime });
}
