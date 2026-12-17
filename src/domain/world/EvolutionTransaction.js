/**
 * @file src/domain/world/EvolutionTransaction.js
 * Synchronous, atomic transaction boundary for permanent evolution commits with
 * explicit authorization, cost verification, LIFO rollback, command deduplication,
 * and decoupled post-commit visual rebinding
 * (docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md section 3.2 & section 7.2).
 *
 * Single budgeted named export:
 * - `createEvolutionTransaction(options)` -> consumed by WP-21AF (`GrowthRuntime`)
 *   and WP-21AG (parley / day-boundary wiring).
 *
 * Guarantees:
 * - Zero external imports, zero mutable module state, zero clocks, zero RNG,
 *   and zero mutation of caller inputs.
 * - Own enumerable data descriptors only on all data records; rejects getters/
 *   accessors, dangerous keys, symbol keys, non-enumerable properties, non-plain
 *   objects, sparse/extra-key arrays, non-finite numbers, thenables, and
 *   async/generator functions or port callbacks.
 * - Strict request whitelist: only `worldId, commandId, actorId, campId, edgeId,
 *   expectedRevision` and optional `titleId`. Caller identity (`issuerId`), day,
 *   and trusted facts are read exclusively from the trusted context, never from
 *   the request payload. Functions and authorization results cannot be supplied
 *   or deserialized from request/context/UI/save/network payloads.
 * - `authorizeNaming({ worldId, issuerId, actorId, edgeId, titleId, day })` must
 *   be read-only and synchronous, returning `{ ok: true, permitId, revision }`
 *   (or `{ ok: false, reason }`). Re-checked at commit time before consumption
 *   in the same ledger. Missing port, throw, thenable, async/generator function,
 *   expiry, exhausted quota, cross-world mismatch, state mutation during check,
 *   or reentrancy all fail closed.
 * - Deduplicates by `(worldId, issuerId, commandId)`: identical canonical
 *   payload replays the recorded receipt without charging or publishing;
 *   differing payload rejects with `command_conflict`.
 * - Commit order: open ledger and inventory savepoints (with deferred publish),
 *   lock member and claim unique/naming slot BEFORE inventory deduction, re-check
 *   naming authorization and consume in the same ledger, deduct exact items and
 *   verify deducted counts, identities, and post-deduction balances, prepare and
 *   commit the member change ticket, and record a bounded receipt.
 * - Any failure before commit completion runs every registered rollback in strict
 *   LIFO order, checks each rollback result (`rollbackOk`, `rollbackErrors`), and
 *   discards deferred events.
 * - Preserves `actorId`, `hpRatio`, equivalent `brokenParts`, `memory`, `bonds`,
 *   ownership/faction, position, and real site `biomeId` (residency stores target
 *   `lookBiomeId` separately without fabricating `biomeId`). Never revives dead
 *   actors, duplicates/drops equipment, or usurps unique T4/title slots.
 * - Post-commit publication and optional async visual rebinding (`onPresentation`)
 *   execute strictly after domain commit and can never flip a committed result to
 *   failure or trigger rollback. Stale late-resolving visual handles are released
 *   automatically, and failed presentation can be retried via `retryPresentation`
 *   without re-charging costs.
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const MAX_ID_LENGTH = 256;
const MAX_JSON_DEPTH = 32;
const MAX_EVIDENCE_SCAN = 4096;
const EMPTY_ARRAY = Object.freeze([]);
const DEFAULT_ALLOWED_AUTHORITIES = Object.freeze(['solo']);
const DEFAULT_EVIDENCE_DEDUPE_BY = Object.freeze(['dedupeKey', 'commandId', 'killId', 'sourceId']);

const LOOK_KEYS = ['familyId', 'rank', 'specialty', 'form', 'regional'];
const LOOK_KEY_SET = new Set(LOOK_KEYS);

const OPTIONS_ALLOWED_KEYS = new Set([
  'rules',
  'members',
  'inventory',
  'ledger',
  'authorizeNaming',
  'worldId',
  'readContext',
  'validateMigration',
  'looks',
  'isLookReachable',
  'allowedAuthorities',
  'onPublish',
  'onPresentation',
  'onPublishError',
]);

const REQUEST_REQUIRED_KEYS = ['worldId', 'commandId', 'actorId', 'campId', 'edgeId', 'expectedRevision'];
const REQUEST_ALLOWED_KEYS = new Set([...REQUEST_REQUIRED_KEYS, 'titleId']);

const CONTEXT_REQUIRED_KEYS = ['issuerId', 'day'];
const CONTEXT_ALLOWED_KEYS = new Set([
  'worldId',
  'issuerId',
  'day',
  'payerActorId',
  'trigger',
  'facts',
  'authority',
  'gameSec',
  'campBiomeId',
  'domainId',
  'issuerDomainId',
  'inRange',
  'itemBindings',
  'expectedInventoryRevision',
  'canFitTargetBody',
  'targetLook',
  'targetLookBiomeId',
  'migration',
]);

const FORBIDDEN_FACT_KEYS = new Set(['naming', 'catalyst']);

const ITEM_BINDING_ALLOWED_KEYS = new Set(['instanceId', 'quality', 'uninstancedOnly']);

const PERMIT_OK_ALLOWED_KEYS = new Set([
  'ok',
  'permitId',
  'revision',
  'worldId',
  'issuerId',
  'actorId',
  'edgeId',
  'titleId',
  'quotaRemaining',
  'expiresAtDay',
  'expiresAtGameSec',
  'expiresAt',
  'source',
]);

const PERMIT_FAIL_ALLOWED_KEYS = new Set(['ok', 'reason', 'code']);

const MIGRATION_ALLOWED_KEYS = new Set([
  'ok',
  'reason',
  'gaps',
  'parts',
  'brokenParts',
  'brokenPartsMap',
  'equippedIds',
  'unequippedIds',
  'footprintOk',
  'roleId',
  'tags',
  'legacyRole',
  'form',
  'look',
  'lookBiomeId',
]);

const PRESENTATION_KEY_FIELDS = ['worldId', 'campId', 'actorId'];

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const normalizeZero = value => (value === 0 ? 0 : value);

function isNonEmptyString(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_ID_LENGTH &&
    value.trim() === value &&
    !CONTROL_CHAR_RE.test(value)
  );
}

function isSafeId(value) {
  return isNonEmptyString(value) && !DANGEROUS_KEYS.has(value);
}

function isNonNegativeSafeInt(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isPositiveSafeInt(value) {
  return Number.isSafeInteger(value) && value >= 1;
}

function isNonNegativeFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isDomainId(value) {
  return isSafeId(value) || isNonNegativeSafeInt(value);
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

function isAsyncOrGeneratorFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag === '[object AsyncFunction]' ||
    tag === '[object GeneratorFunction]' ||
    tag === '[object AsyncGeneratorFunction]'
  );
}

function isSyncFunction(fn) {
  return typeof fn === 'function' && !isAsyncOrGeneratorFunction(fn);
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return false;
  }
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

function readOwnData(obj, key) {
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) {
    return { ok: false, found: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!hasOwn(desc, 'value')) return { ok: false, found: true, value: undefined };
  return { ok: true, found: true, value: desc.value };
}

function inspectRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, key: null };
  }
  if (isThenable(value)) return { ok: false, key: 'then' };
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, key: null };
  }
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) {
      return { ok: false, key: String(key) };
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return { ok: false, key };
    }
  }
  return { ok: true, keys };
}

function isPlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  const ownKeys = Reflect.ownKeys(value);
  if (ownKeys.length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isPureJsonValue(value, seen, depth) {
  if (depth > MAX_JSON_DEPTH) return false;
  if (value === null) return true;
  const type = typeof value;
  if (type === 'string' || type === 'boolean') return true;
  if (type === 'number') return Number.isFinite(value);
  if (type !== 'object') return false;
  if (seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) {
    if (!isPlainArray(value)) {
      seen.delete(value);
      return false;
    }
    for (let i = 0; i < value.length; i += 1) {
      if (!isPureJsonValue(value[i], seen, depth + 1)) {
        seen.delete(value);
        return false;
      }
    }
    seen.delete(value);
    return true;
  }
  const rec = inspectRecord(value);
  if (!rec.ok) {
    seen.delete(value);
    return false;
  }
  for (let i = 0; i < rec.keys.length; i += 1) {
    if (!isPureJsonValue(value[rec.keys[i]], seen, depth + 1)) {
      seen.delete(value);
      return false;
    }
  }
  seen.delete(value);
  return true;
}

function cloneFrozenJson(value) {
  if (value === null || typeof value !== 'object') {
    return typeof value === 'number' ? normalizeZero(value) : value;
  }
  if (Array.isArray(value)) {
    return Object.freeze(value.map(item => cloneFrozenJson(item)));
  }
  const out = {};
  const keys = Object.keys(value).sort(compareCodePoint);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    Object.defineProperty(out, key, {
      value: cloneFrozenJson(value[key]),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return Object.freeze(out);
}

function cloneMutableJson(value) {
  if (value === null || typeof value !== 'object') {
    return typeof value === 'number' ? normalizeZero(value) : value;
  }
  if (Array.isArray(value)) {
    return value.map(item => cloneMutableJson(item));
  }
  const out = {};
  const keys = Object.keys(value).sort(compareCodePoint);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    Object.defineProperty(out, key, {
      value: cloneMutableJson(value[key]),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return out;
}

function canonicalJson(value) {
  if (value === null) return 'null';
  const type = typeof value;
  if (type === 'string' || type === 'boolean') return JSON.stringify(value);
  if (type === 'number') return JSON.stringify(normalizeZero(value));
  if (Array.isArray(value)) {
    return `[${value.map(item => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort(compareCodePoint);
  return `{${keys.map(k => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

function toErrorMessage(err) {
  if (err instanceof Error && typeof err.message === 'string' && err.message.trim().length > 0) {
    return err.message.trim();
  }
  if (typeof err === 'string' && err.trim().length > 0) {
    return err.trim();
  }
  return 'unexpected_error';
}

function safeReason(raw, fallback) {
  if (typeof raw === 'string' && raw.trim().length > 0 && !CONTROL_CHAR_RE.test(raw)) {
    return raw.trim();
  }
  return fallback;
}

function makeFailure(phase, reason, extra = null) {
  return Object.freeze(extra ? { ok: false, phase, reason, ...extra } : { ok: false, phase, reason });
}

function checkRecordKeys(keys, required, allowed) {
  const keySet = new Set(keys);
  for (let i = 0; i < required.length; i += 1) {
    if (!keySet.has(required[i])) return { ok: false, kind: 'missing', key: required[i] };
  }
  for (let i = 0; i < keys.length; i += 1) {
    if (!allowed.has(keys[i])) return { ok: false, kind: 'unknown', key: keys[i] };
  }
  return { ok: true };
}

function callSyncMethod(target, methodName, args, phase, missingReason, asyncReason, throwReason) {
  if (target === null || target === undefined || (typeof target !== 'object' && typeof target !== 'function')) {
    return { ok: false, failure: makeFailure(phase, missingReason) };
  }
  if (isThenable(target)) {
    return { ok: false, failure: makeFailure(phase, asyncReason) };
  }
  const prop = readDataPropertyChain(target, methodName);
  if (!prop.ok) {
    return { ok: false, failure: makeFailure(phase, missingReason) };
  }
  if (!prop.found || prop.value === undefined || prop.value === null) {
    return { ok: false, failure: makeFailure(phase, missingReason) };
  }
  if (isAsyncOrGeneratorFunction(prop.value)) {
    return { ok: false, failure: makeFailure(phase, asyncReason) };
  }
  if (!isSyncFunction(prop.value)) {
    return { ok: false, failure: makeFailure(phase, missingReason) };
  }
  let value;
  try {
    value = prop.value.apply(target, args);
  } catch (err) {
    return { ok: false, failure: makeFailure(phase, throwReason, { error: toErrorMessage(err) }) };
  }
  if (isThenable(value)) {
    return { ok: false, failure: makeFailure(phase, asyncReason) };
  }
  return { ok: true, value };
}

function callOptionalSyncMethod(target, methodName, args, phase, asyncReason, throwReason) {
  if (target === null || target === undefined || (typeof target !== 'object' && typeof target !== 'function')) {
    return { ok: true, present: false, value: undefined };
  }
  const prop = readDataPropertyChain(target, methodName);
  if (!prop.ok) {
    return { ok: false, failure: makeFailure(phase, 'invalid_port_method') };
  }
  if (!prop.found || prop.value === undefined || prop.value === null) {
    return { ok: true, present: false, value: undefined };
  }
  if (isAsyncOrGeneratorFunction(prop.value)) {
    return { ok: false, failure: makeFailure(phase, asyncReason) };
  }
  if (!isSyncFunction(prop.value)) {
    return { ok: false, failure: makeFailure(phase, 'invalid_port_method') };
  }
  let value;
  try {
    value = prop.value.apply(target, args);
  } catch (err) {
    return { ok: false, failure: makeFailure(phase, throwReason, { error: toErrorMessage(err) }) };
  }
  if (isThenable(value)) {
    return { ok: false, failure: makeFailure(phase, asyncReason) };
  }
  return { ok: true, present: true, value };
}

function callSyncFunction(fn, args, phase, missingReason, asyncReason, throwReason) {
  if (fn === undefined || fn === null) {
    return { ok: false, failure: makeFailure(phase, missingReason) };
  }
  if (isAsyncOrGeneratorFunction(fn)) {
    return { ok: false, failure: makeFailure(phase, asyncReason) };
  }
  if (!isSyncFunction(fn)) {
    return { ok: false, failure: makeFailure(phase, missingReason) };
  }
  let value;
  try {
    value = fn(...args);
  } catch (err) {
    return { ok: false, failure: makeFailure(phase, throwReason, { error: toErrorMessage(err) }) };
  }
  if (isThenable(value)) {
    return { ok: false, failure: makeFailure(phase, asyncReason) };
  }
  return { ok: true, value };
}

function parseLookTuple(raw) {
  const rec = inspectRecord(raw);
  if (!rec.ok) return null;
  if (!checkRecordKeys(rec.keys, LOOK_KEYS, LOOK_KEY_SET).ok) return null;
  const { familyId, rank, specialty, form, regional } = raw;
  if (!isSafeId(familyId) || !isSafeId(rank) || !isSafeId(form)) return null;
  if (specialty !== null && !isSafeId(specialty)) return null;
  if (regional !== null && !isSafeId(regional)) return null;
  return Object.freeze({ familyId, rank, specialty, form, regional });
}

function lookTupleKey(look) {
  return JSON.stringify([look.familyId, look.rank, look.specialty, look.form, look.regional]);
}

function parseStringArray(raw, { safeOnly = false, unique = false, nonEmpty = false } = {}) {
  if (!isPlainArray(raw)) return null;
  if (nonEmpty && raw.length === 0) return null;
  const out = [];
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (safeOnly ? !isSafeId(item) : !isNonEmptyString(item)) return null;
    if (unique && seen.has(item)) return null;
    seen.add(item);
    out.push(item);
  }
  return out;
}

function buildMultiset(items) {
  const map = new Map();
  for (let i = 0; i < items.length; i += 1) {
    map.set(items[i], (map.get(items[i]) ?? 0) + 1);
  }
  return map;
}

function multisetsEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const [k, count] of a.entries()) {
    if (b.get(k) !== count) return false;
  }
  return true;
}

function configError(code, message) {
  const err = new TypeError(`EvolutionTransaction (${code}): ${message}`);
  err.code = code;
  return err;
}

function compileLookIndex(rawLooks) {
  if (rawLooks === undefined || rawLooks === null) return null;
  const globalSet = new Set();
  const byFamilyTier = new Map();
  const byFamily = new Map();
  const hasTiersFamilies = new Set();

  if (Array.isArray(rawLooks)) {
    if (!isPlainArray(rawLooks)) {
      throw configError('invalid_looks', 'looks array must be a dense plain array');
    }
    for (let i = 0; i < rawLooks.length; i += 1) {
      const tuple = parseLookTuple(rawLooks[i]);
      if (!tuple) throw configError('invalid_looks', `looks[${i}] is not a valid 5-tuple`);
      globalSet.add(lookTupleKey(tuple));
    }
    return { kind: 'array', globalSet };
  }

  const rec = inspectRecord(rawLooks);
  if (!rec.ok) throw configError('invalid_looks', 'looks must be an array of tuples or family map');
  for (let i = 0; i < rec.keys.length; i += 1) {
    const famId = rec.keys[i];
    const entry = rawLooks[famId];
    const eRec = inspectRecord(entry);
    if (!eRec.ok) throw configError('invalid_looks', `looks.${famId} must be a plain object`);
    const famSet = new Set();
    if (hasOwn(entry, 'looks')) {
      if (!isPlainArray(entry.looks)) {
        throw configError('invalid_looks', `looks.${famId}.looks must be an array`);
      }
      for (let k = 0; k < entry.looks.length; k += 1) {
        const tuple = parseLookTuple(entry.looks[k]);
        if (!tuple) throw configError('invalid_looks', `looks.${famId}.looks[${k}] invalid`);
        famSet.add(lookTupleKey(tuple));
        globalSet.add(lookTupleKey(tuple));
      }
    }
    if (hasOwn(entry, 'tiers')) {
      if (!isPlainArray(entry.tiers)) {
        throw configError('invalid_looks', `looks.${famId}.tiers must be an array`);
      }
      hasTiersFamilies.add(famId);
      for (let t = 0; t < entry.tiers.length; t += 1) {
        const slot = entry.tiers[t];
        if (slot === null) continue;
        const sRec = inspectRecord(slot);
        if (!sRec.ok || !hasOwn(slot, 'looks') || !isPlainArray(slot.looks)) {
          throw configError('invalid_looks', `looks.${famId}.tiers[${t}] invalid`);
        }
        const tSet = new Set();
        for (let k = 0; k < slot.looks.length; k += 1) {
          const tuple = parseLookTuple(slot.looks[k]);
          if (!tuple) throw configError('invalid_looks', `looks.${famId}.tiers[${t}].looks[${k}] invalid`);
          tSet.add(lookTupleKey(tuple));
          famSet.add(lookTupleKey(tuple));
          globalSet.add(lookTupleKey(tuple));
        }
        byFamilyTier.set(`${famId}:${t}`, tSet);
      }
    }
    byFamily.set(famId, famSet);
  }
  return { kind: 'map', globalSet, byFamily, byFamilyTier, hasTiersFamilies };
}

function validateOptions(options) {
  const rec = inspectRecord(options);
  if (!rec.ok) throw configError('invalid_options', 'options must be a plain object');
  const keyCheck = checkRecordKeys(rec.keys, ['rules', 'members', 'ledger'], OPTIONS_ALLOWED_KEYS);
  if (!keyCheck.ok) {
    throw configError(
      keyCheck.kind === 'missing' ? 'missing_option' : 'unknown_option',
      `${keyCheck.kind} option "${keyCheck.key}"`,
    );
  }
  const { rules, members, ledger } = options;
  if (!rules || typeof rules !== 'object' || isThenable(rules)) {
    throw configError('invalid_rules', 'rules port is required');
  }
  if (!members || typeof members !== 'object' || isThenable(members)) {
    throw configError('invalid_members', 'members port is required');
  }
  if (!ledger || typeof ledger !== 'object' || isThenable(ledger)) {
    throw configError('invalid_ledger', 'ledger port is required');
  }

  let boundWorldId = null;
  if (hasOwn(options, 'worldId') && options.worldId !== undefined && options.worldId !== null) {
    if (!isNonEmptyString(options.worldId)) {
      throw configError('invalid_world_id', 'worldId must be a non-empty trimmed string');
    }
    boundWorldId = options.worldId;
  }

  let allowedAuthorities = new Set(DEFAULT_ALLOWED_AUTHORITIES);
  if (hasOwn(options, 'allowedAuthorities') && options.allowedAuthorities !== undefined) {
    const parsed = parseStringArray(options.allowedAuthorities, { safeOnly: true, unique: true, nonEmpty: true });
    if (!parsed) throw configError('invalid_allowed_authorities', 'must be a non-empty array of unique identifiers');
    allowedAuthorities = new Set(parsed);
  }

  const lookIndex = compileLookIndex(hasOwn(options, 'looks') ? options.looks : undefined);

  return {
    rules,
    members,
    ledger,
    inventory: hasOwn(options, 'inventory') ? options.inventory : null,
    authorizeNaming: hasOwn(options, 'authorizeNaming') ? options.authorizeNaming : null,
    boundWorldId,
    readContext: hasOwn(options, 'readContext') ? options.readContext : null,
    validateMigration: hasOwn(options, 'validateMigration') ? options.validateMigration : null,
    lookIndex,
    isLookReachable: hasOwn(options, 'isLookReachable') ? options.isLookReachable : null,
    allowedAuthorities,
    onPublish: hasOwn(options, 'onPublish') ? options.onPublish : null,
    onPresentation: hasOwn(options, 'onPresentation') ? options.onPresentation : null,
    onPublishError: hasOwn(options, 'onPublishError') ? options.onPublishError : null,
  };
}

function parseRequest(rawRequest) {
  const rec = inspectRecord(rawRequest);
  if (!rec.ok) return { ok: false, failure: makeFailure('validate', 'invalid_request') };
  const keyCheck = checkRecordKeys(rec.keys, REQUEST_REQUIRED_KEYS, REQUEST_ALLOWED_KEYS);
  if (!keyCheck.ok) {
    const reason = keyCheck.kind === 'unknown' ? 'unknown_request_field' : 'missing_request_field';
    return { ok: false, failure: makeFailure('validate', reason, { field: keyCheck.key }) };
  }
  const { worldId, commandId, actorId, campId, edgeId, expectedRevision } = rawRequest;
  if (!isNonEmptyString(worldId)) return { ok: false, failure: makeFailure('validate', 'invalid_world_id') };
  if (!isNonEmptyString(commandId)) return { ok: false, failure: makeFailure('validate', 'invalid_command_id') };
  if (!isNonEmptyString(actorId)) return { ok: false, failure: makeFailure('validate', 'invalid_actor_id') };
  if (!isNonEmptyString(campId)) return { ok: false, failure: makeFailure('validate', 'invalid_camp_id') };
  if (!isSafeId(edgeId)) return { ok: false, failure: makeFailure('validate', 'invalid_edge_id') };
  if (!isNonNegativeSafeInt(expectedRevision)) {
    return { ok: false, failure: makeFailure('validate', 'invalid_expected_revision') };
  }
  let titleId = null;
  if (hasOwn(rawRequest, 'titleId') && rawRequest.titleId !== null) {
    if (!isNonEmptyString(rawRequest.titleId)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_title_id') };
    }
    titleId = rawRequest.titleId;
  }
  return {
    ok: true,
    request: Object.freeze({ worldId, commandId, actorId, campId, edgeId, expectedRevision, titleId }),
  };
}

function parseItemBindings(raw) {
  const rec = inspectRecord(raw);
  if (!rec.ok) return null;
  const map = new Map();
  for (let i = 0; i < rec.keys.length; i += 1) {
    const itemId = rec.keys[i];
    if (!isSafeId(itemId)) return null;
    const entry = raw[itemId];
    const eRec = inspectRecord(entry);
    if (!eRec.ok) return null;
    const kc = checkRecordKeys(eRec.keys, [], ITEM_BINDING_ALLOWED_KEYS);
    if (!kc.ok) return null;
    const binding = {};
    if (hasOwn(entry, 'instanceId')) {
      if (!isNonEmptyString(entry.instanceId)) return null;
      binding.instanceId = entry.instanceId;
    }
    if (hasOwn(entry, 'quality')) {
      if (!isNonEmptyString(entry.quality)) return null;
      binding.quality = entry.quality;
    }
    if (hasOwn(entry, 'uninstancedOnly')) {
      if (typeof entry.uninstancedOnly !== 'boolean') return null;
      binding.uninstancedOnly = entry.uninstancedOnly;
    }
    if (binding.instanceId && binding.uninstancedOnly === true) return null;
    map.set(itemId, Object.freeze(binding));
  }
  return map;
}

function parseContext(rawContext, request, allowedAuthorities) {
  const rec = inspectRecord(rawContext);
  if (!rec.ok) return { ok: false, failure: makeFailure('validate', 'invalid_trusted_context') };
  const keyCheck = checkRecordKeys(rec.keys, CONTEXT_REQUIRED_KEYS, CONTEXT_ALLOWED_KEYS);
  if (!keyCheck.ok) {
    const reason = keyCheck.kind === 'unknown' ? 'unknown_context_field' : 'missing_context_field';
    return { ok: false, failure: makeFailure('validate', reason, { field: keyCheck.key }) };
  }
  const { issuerId, day } = rawContext;
  if (!isNonEmptyString(issuerId)) return { ok: false, failure: makeFailure('validate', 'invalid_issuer_id') };
  if (!isNonNegativeSafeInt(day)) return { ok: false, failure: makeFailure('validate', 'invalid_day') };

  if (hasOwn(rawContext, 'worldId') && rawContext.worldId !== null) {
    if (!isNonEmptyString(rawContext.worldId)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_world_id') };
    }
    if (rawContext.worldId !== request.worldId) {
      return { ok: false, failure: makeFailure('validate', 'world_mismatch') };
    }
  }

  let payerActorId = null;
  if (hasOwn(rawContext, 'payerActorId') && rawContext.payerActorId !== null) {
    if (!isNonEmptyString(rawContext.payerActorId)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_payer_actor_id') };
    }
    payerActorId = rawContext.payerActorId;
  }

  let trigger = null;
  if (hasOwn(rawContext, 'trigger') && rawContext.trigger !== null) {
    if (!isSafeId(rawContext.trigger)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_trigger') };
    }
    trigger = rawContext.trigger;
  }

  let facts = {};
  if (hasOwn(rawContext, 'facts') && rawContext.facts !== undefined) {
    const fRec = inspectRecord(rawContext.facts);
    if (!fRec.ok || !isPureJsonValue(rawContext.facts, new Set(), 0)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_facts') };
    }
    for (let i = 0; i < fRec.keys.length; i += 1) {
      if (FORBIDDEN_FACT_KEYS.has(fRec.keys[i])) {
        return { ok: false, failure: makeFailure('validate', 'forbidden_untrusted_fact', { field: fRec.keys[i] }) };
      }
    }
    if (hasOwn(rawContext.facts, 'worldId') && rawContext.facts.worldId !== null) {
      if (rawContext.facts.worldId !== request.worldId) {
        return { ok: false, failure: makeFailure('validate', 'world_mismatch') };
      }
    }
    facts = cloneMutableJson(rawContext.facts);
  }

  let authority = 'solo';
  if (hasOwn(rawContext, 'authority') && rawContext.authority !== undefined) {
    if (!isSafeId(rawContext.authority)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_authority') };
    }
    authority = rawContext.authority;
  }
  if (!allowedAuthorities.has(authority)) {
    return { ok: false, failure: makeFailure('validate', 'authority_not_allowed', { authority }) };
  }

  let gameSec = null;
  if (hasOwn(rawContext, 'gameSec') && rawContext.gameSec !== null) {
    if (!isNonNegativeFinite(rawContext.gameSec)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_game_sec') };
    }
    gameSec = normalizeZero(rawContext.gameSec);
  }

  let campBiomeId = null;
  if (hasOwn(rawContext, 'campBiomeId') && rawContext.campBiomeId !== null) {
    if (!isSafeId(rawContext.campBiomeId)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_camp_biome_id') };
    }
    campBiomeId = rawContext.campBiomeId;
  }

  let domainId = null;
  if (hasOwn(rawContext, 'domainId') && rawContext.domainId !== null) {
    if (!isDomainId(rawContext.domainId)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_domain_id') };
    }
    domainId = rawContext.domainId;
  }

  let issuerDomainId = null;
  if (hasOwn(rawContext, 'issuerDomainId') && rawContext.issuerDomainId !== null) {
    if (!isDomainId(rawContext.issuerDomainId)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_issuer_domain_id') };
    }
    issuerDomainId = rawContext.issuerDomainId;
  }

  let inRange = null;
  if (hasOwn(rawContext, 'inRange') && rawContext.inRange !== null) {
    if (typeof rawContext.inRange !== 'boolean') {
      return { ok: false, failure: makeFailure('validate', 'invalid_in_range') };
    }
    inRange = rawContext.inRange;
  }

  let itemBindings = null;
  if (hasOwn(rawContext, 'itemBindings') && rawContext.itemBindings !== undefined) {
    itemBindings = parseItemBindings(rawContext.itemBindings);
    if (!itemBindings) {
      return { ok: false, failure: makeFailure('validate', 'invalid_item_bindings') };
    }
  }

  let expectedInventoryRevision = undefined;
  if (hasOwn(rawContext, 'expectedInventoryRevision') && rawContext.expectedInventoryRevision !== undefined) {
    if (!isNonNegativeSafeInt(rawContext.expectedInventoryRevision)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_expected_inventory_revision') };
    }
    expectedInventoryRevision = rawContext.expectedInventoryRevision;
  }

  let canFitTargetBody = null;
  if (hasOwn(rawContext, 'canFitTargetBody') && rawContext.canFitTargetBody !== null) {
    if (typeof rawContext.canFitTargetBody !== 'boolean') {
      return { ok: false, failure: makeFailure('validate', 'invalid_can_fit_target_body') };
    }
    canFitTargetBody = rawContext.canFitTargetBody;
  }

  let targetLook = null;
  if (hasOwn(rawContext, 'targetLook') && rawContext.targetLook !== null) {
    targetLook = parseLookTuple(rawContext.targetLook);
    if (!targetLook) {
      return { ok: false, failure: makeFailure('validate', 'invalid_target_look') };
    }
  }

  let targetLookBiomeId = null;
  if (hasOwn(rawContext, 'targetLookBiomeId') && rawContext.targetLookBiomeId !== null) {
    if (!isSafeId(rawContext.targetLookBiomeId)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_target_look_biome_id') };
    }
    targetLookBiomeId = rawContext.targetLookBiomeId;
  }

  let migration = null;
  if (hasOwn(rawContext, 'migration') && rawContext.migration !== undefined && rawContext.migration !== null) {
    const mRec = inspectRecord(rawContext.migration);
    if (!mRec.ok || !isPureJsonValue(rawContext.migration, new Set(), 0)) {
      return { ok: false, failure: makeFailure('validate', 'invalid_migration') };
    }
    migration = rawContext.migration;
  }

  return {
    ok: true,
    context: {
      issuerId,
      day,
      payerActorId,
      trigger,
      facts,
      authority,
      gameSec,
      campBiomeId,
      domainId,
      issuerDomainId,
      inRange,
      itemBindings,
      expectedInventoryRevision,
      canFitTargetBody,
      targetLook,
      targetLookBiomeId,
      migration,
    },
  };
}

function parseMemberSnapshot(raw, request) {
  if (raw === null || raw === undefined) {
    return { ok: false, failure: makeFailure('read', 'member_not_found') };
  }
  const rec = inspectRecord(raw);
  if (!rec.ok) return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };

  let snap = raw;
  if (hasOwn(raw, 'ok')) {
    if (raw.ok === false) {
      return { ok: false, failure: makeFailure('read', safeReason(raw.reason, 'member_not_found')) };
    }
    if (raw.ok === true && hasOwn(raw, 'member')) {
      if (raw.member === null || raw.member === undefined) {
        return { ok: false, failure: makeFailure('read', 'member_not_found') };
      }
      const innerRec = inspectRecord(raw.member);
      if (!innerRec.ok) return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
      snap = raw.member;
    } else if (raw.ok !== true) {
      return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
    }
  }

  if (!isPureJsonValue(snap, new Set(), 0)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (!hasOwn(snap, 'revision') || !isNonNegativeSafeInt(snap.revision)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (!hasOwn(snap, 'alive') || typeof snap.alive !== 'boolean') {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (!hasOwn(snap, 'speciesId') || !isSafeId(snap.speciesId)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'actorId') && snap.actorId !== null && snap.actorId !== request.actorId) {
    return { ok: false, failure: makeFailure('read', 'member_actor_mismatch') };
  }
  if (hasOwn(snap, 'campId') && snap.campId !== null && snap.campId !== request.campId) {
    return { ok: false, failure: makeFailure('read', 'member_camp_mismatch') };
  }
  if (hasOwn(snap, 'worldId') && snap.worldId !== null && snap.worldId !== request.worldId) {
    return { ok: false, failure: makeFailure('read', 'world_mismatch') };
  }
  if (hasOwn(snap, 'familyId') && snap.familyId !== null && !isSafeId(snap.familyId)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'form') && snap.form !== null && !isSafeId(snap.form)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'tier') && snap.tier !== null && (!Number.isInteger(snap.tier) || snap.tier < 0 || snap.tier > 4)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'hpRatio') && (typeof snap.hpRatio !== 'number' || snap.hpRatio < 0 || snap.hpRatio > 1)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'parts') && !parseStringArray(snap.parts, { safeOnly: true })) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'brokenParts') && !parseStringArray(snap.brokenParts, { safeOnly: true })) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'equippedIds') && !parseStringArray(snap.equippedIds)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'usedEvidenceIds') && !parseStringArray(snap.usedEvidenceIds)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'lastEvolutionDay') && snap.lastEvolutionDay !== null && !isNonNegativeSafeInt(snap.lastEvolutionDay)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'titleId') && snap.titleId !== null && !isNonEmptyString(snap.titleId)) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  if (hasOwn(snap, 'tags') && !parseStringArray(snap.tags, { safeOnly: true })) {
    return { ok: false, failure: makeFailure('read', 'invalid_member_snapshot') };
  }
  return { ok: true, member: cloneFrozenJson(snap) };
}

function readOptionalRevision(service) {
  if (!service || (typeof service !== 'object' && typeof service !== 'function')) return null;
  const prop = readDataPropertyChain(service, 'getRevision');
  if (!prop.ok || !prop.found || !isSyncFunction(prop.value)) return null;
  try {
    const rev = prop.value.call(service);
    if (isThenable(rev)) return null;
    return isNonNegativeSafeInt(rev) ? rev : null;
  } catch {
    return null;
  }
}

function checkNamingAuthorization(authorizeNaming, request, context, ledger, inventory) {
  if (authorizeNaming === null || authorizeNaming === undefined) {
    return { ok: false, failure: makeFailure('authorize', 'missing_naming_authorizer') };
  }
  if (isAsyncOrGeneratorFunction(authorizeNaming)) {
    return { ok: false, failure: makeFailure('authorize', 'async_naming_authorizer_not_supported') };
  }
  if (!isSyncFunction(authorizeNaming)) {
    return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorizer') };
  }

  const ledgerRevBefore = readOptionalRevision(ledger);
  const invRevBefore = readOptionalRevision(inventory);
  const arg = Object.freeze({
    worldId: request.worldId,
    issuerId: context.issuerId,
    actorId: request.actorId,
    edgeId: request.edgeId,
    titleId: request.titleId,
    day: context.day,
  });

  const call = callSyncFunction(
    authorizeNaming,
    [arg],
    'authorize',
    'missing_naming_authorizer',
    'async_naming_authorizer_not_supported',
    'authorize_naming_threw',
  );
  if (!call.ok) return call;

  const ledgerRevAfter = readOptionalRevision(ledger);
  const invRevAfter = readOptionalRevision(inventory);
  if (
    (ledgerRevBefore !== null && ledgerRevAfter !== ledgerRevBefore) ||
    (invRevBefore !== null && invRevAfter !== invRevBefore)
  ) {
    return { ok: false, failure: makeFailure('authorize', 'authorize_naming_mutated_state') };
  }

  const out = call.value;
  const rec = inspectRecord(out);
  if (!rec.ok || !hasOwn(out, 'ok') || typeof out.ok !== 'boolean') {
    return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorization') };
  }
  if (out.ok === false) {
    for (let i = 0; i < rec.keys.length; i += 1) {
      if (!PERMIT_FAIL_ALLOWED_KEYS.has(rec.keys[i])) {
        return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorization') };
      }
    }
    return { ok: false, failure: makeFailure('authorize', safeReason(out.reason, 'naming_denied')) };
  }

  const kc = checkRecordKeys(rec.keys, ['ok', 'permitId', 'revision'], PERMIT_OK_ALLOWED_KEYS);
  if (!kc.ok) {
    return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorization') };
  }
  if (!isNonEmptyString(out.permitId) || !isNonNegativeSafeInt(out.revision)) {
    return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorization') };
  }
  if (hasOwn(out, 'worldId') && out.worldId !== request.worldId) {
    return { ok: false, failure: makeFailure('authorize', 'cross_world_permit') };
  }
  if (hasOwn(out, 'issuerId') && out.issuerId !== context.issuerId) {
    return { ok: false, failure: makeFailure('authorize', 'permit_issuer_mismatch') };
  }
  if (hasOwn(out, 'actorId') && out.actorId !== request.actorId) {
    return { ok: false, failure: makeFailure('authorize', 'permit_actor_mismatch') };
  }
  if (hasOwn(out, 'edgeId') && out.edgeId !== request.edgeId) {
    return { ok: false, failure: makeFailure('authorize', 'permit_edge_mismatch') };
  }
  if (hasOwn(out, 'titleId') && out.titleId !== request.titleId) {
    return { ok: false, failure: makeFailure('authorize', 'permit_title_mismatch') };
  }

  if (hasOwn(out, 'expiresAtDay') && out.expiresAtDay !== null) {
    if (!isNonNegativeSafeInt(out.expiresAtDay)) {
      return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorization') };
    }
    if (context.day >= out.expiresAtDay) {
      return { ok: false, failure: makeFailure('authorize', 'permit_expired') };
    }
  }
  if (hasOwn(out, 'expiresAtGameSec') && out.expiresAtGameSec !== null) {
    if (!isNonNegativeFinite(out.expiresAtGameSec)) {
      return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorization') };
    }
    if (context.gameSec === null || context.gameSec >= out.expiresAtGameSec) {
      return { ok: false, failure: makeFailure('authorize', 'permit_expired') };
    }
  }
  if (hasOwn(out, 'expiresAt') && out.expiresAt !== null) {
    if (!isNonNegativeFinite(out.expiresAt)) {
      return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorization') };
    }
    if (context.gameSec === null || context.gameSec >= out.expiresAt) {
      return { ok: false, failure: makeFailure('authorize', 'permit_expired') };
    }
  }

  let quotaRemaining = 1;
  if (hasOwn(out, 'quotaRemaining') && out.quotaRemaining !== undefined) {
    if (!isNonNegativeSafeInt(out.quotaRemaining)) {
      return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorization') };
    }
    if (out.quotaRemaining < 1) {
      return { ok: false, failure: makeFailure('authorize', 'naming_quota_exhausted') };
    }
    quotaRemaining = out.quotaRemaining;
  }

  let source = 'naming_permit';
  if (hasOwn(out, 'source') && out.source !== undefined) {
    if (!isNonEmptyString(out.source)) {
      return { ok: false, failure: makeFailure('authorize', 'invalid_naming_authorization') };
    }
    source = out.source;
  }

  return {
    ok: true,
    permit: Object.freeze({
      permitId: out.permitId,
      revision: out.revision,
      quotaRemaining,
      source,
    }),
  };
}

function dedupeToken(value) {
  if (typeof value === 'string' && value.length > 0 && value.trim() === value) return `s:${value}`;
  if (typeof value === 'number' && Number.isFinite(value)) return `n:${normalizeZero(value)}`;
  return null;
}

function collectEligibleEvidenceFromMember(member, kind, worldId, actorId, day, alreadyUsed) {
  const rows = Array.isArray(member.evidence) ? member.evidence : EMPTY_ARRAY;
  const scoped = [];
  const limit = Math.min(rows.length, MAX_EVIDENCE_SCAN);
  for (let i = 0; i < limit; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
    if (!hasOwn(row, 'id') || !isNonEmptyString(row.id)) continue;
    if (!hasOwn(row, 'kind') || row.kind !== kind) continue;
    if (hasOwn(row, 'actorId') && row.actorId !== null && row.actorId !== actorId) continue;
    if (hasOwn(row, 'worldId') && row.worldId !== null && row.worldId !== worldId) continue;
    scoped.push(row);
  }
  scoped.sort((a, b) => compareCodePoint(a.id, b.id));

  const seenIds = new Set(alreadyUsed);
  const seenByField = new Map();
  for (let f = 0; f < DEFAULT_EVIDENCE_DEDUPE_BY.length; f += 1) {
    seenByField.set(DEFAULT_EVIDENCE_DEDUPE_BY[f], new Set());
  }
  for (let i = 0; i < scoped.length; i += 1) {
    const row = scoped[i];
    const consumed = (hasOwn(row, 'consumed') && row.consumed === true) || alreadyUsed.has(row.id);
    if (!consumed || row.verified !== true) continue;
    seenIds.add(row.id);
    for (let f = 0; f < DEFAULT_EVIDENCE_DEDUPE_BY.length; f += 1) {
      const field = DEFAULT_EVIDENCE_DEDUPE_BY[f];
      if (!hasOwn(row, field)) continue;
      const tok = dedupeToken(row[field]);
      if (tok !== null) seenByField.get(field).add(tok);
    }
  }

  const out = [];
  for (let i = 0; i < scoped.length; i += 1) {
    const row = scoped[i];
    if (row.verified !== true) continue;
    if ((hasOwn(row, 'consumed') && row.consumed === true) || seenIds.has(row.id)) continue;
    if (hasOwn(row, 'day') && row.day !== null && (!isNonNegativeSafeInt(row.day) || row.day > day)) continue;
    let dup = false;
    const tokens = [];
    for (let f = 0; f < DEFAULT_EVIDENCE_DEDUPE_BY.length; f += 1) {
      const field = DEFAULT_EVIDENCE_DEDUPE_BY[f];
      if (!hasOwn(row, field)) continue;
      const tok = dedupeToken(row[field]);
      if (tok === null) continue;
      if (seenByField.get(field).has(tok)) {
        dup = true;
        break;
      }
      tokens.push([field, tok]);
    }
    if (dup) continue;
    seenIds.add(row.id);
    for (let t = 0; t < tokens.length; t += 1) {
      seenByField.get(tokens[t][0]).add(tokens[t][1]);
    }
    out.push(row.id);
  }
  return out;
}

function selectConsumedEvidence(costEvidence, matchedEvidence, member, request, day, ledger) {
  if (!Array.isArray(costEvidence) || costEvidence.length === 0) {
    return { ok: true, evidenceIds: EMPTY_ARRAY };
  }
  const used = new Set(Array.isArray(member.usedEvidenceIds) ? member.usedEvidenceIds : EMPTY_ARRAY);
  const byKind = new Map();
  if (Array.isArray(matchedEvidence)) {
    for (let i = 0; i < matchedEvidence.length; i += 1) {
      const entry = matchedEvidence[i];
      if (!entry || typeof entry !== 'object') continue;
      if (!isNonEmptyString(entry.kind) || !Array.isArray(entry.evidenceIds)) continue;
      let set = byKind.get(entry.kind);
      if (!set) {
        set = new Set();
        byKind.set(entry.kind, set);
      }
      for (let k = 0; k < entry.evidenceIds.length; k += 1) {
        const eid = entry.evidenceIds[k];
        if (isNonEmptyString(eid) && !used.has(eid)) set.add(eid);
      }
    }
  }

  const chosen = [];
  const chosenSet = new Set();
  for (let i = 0; i < costEvidence.length; i += 1) {
    const req = costEvidence[i];
    if (!req || !isNonEmptyString(req.kind) || !isPositiveSafeInt(req.count)) {
      return { ok: false, failure: makeFailure('evaluate', 'invalid_edge_cost') };
    }
    const poolSet = new Set(byKind.get(req.kind) ?? EMPTY_ARRAY);
    if (poolSet.size < req.count) {
      const extra = collectEligibleEvidenceFromMember(
        member,
        req.kind,
        request.worldId,
        request.actorId,
        day,
        new Set([...used, ...chosenSet]),
      );
      for (let k = 0; k < extra.length; k += 1) poolSet.add(extra[k]);
    }
    const sorted = [...poolSet].filter(id => !used.has(id) && !chosenSet.has(id)).sort(compareCodePoint);
    const available = [];
    for (let k = 0; k < sorted.length && available.length < req.count; k += 1) {
      const eid = sorted[k];
      const check = callOptionalSyncMethod(
        ledger,
        'hasConsumedEvidence',
        [{ worldId: request.worldId, actorId: request.actorId, evidenceId: eid }],
        'evaluate',
        'async_ledger_not_supported',
        'ledger_read_threw',
      );
      if (!check.ok) return check;
      if (check.present && check.value === true) continue;
      if (check.present && check.value !== false) {
        return { ok: false, failure: makeFailure('evaluate', 'invalid_ledger_result') };
      }
      available.push(eid);
    }
    if (available.length < req.count) {
      return {
        ok: false,
        failure: makeFailure('evaluate', 'insufficient_evidence', {
          kind: req.kind,
          required: req.count,
          available: available.length,
        }),
      };
    }
    for (let k = 0; k < available.length; k += 1) {
      chosen.push(available[k]);
      chosenSet.add(available[k]);
    }
  }
  chosen.sort(compareCodePoint);
  return { ok: true, evidenceIds: Object.freeze(chosen) };
}

function checkLookReachability(look, targetTier, cfg) {
  if (cfg.isLookReachable !== null && cfg.isLookReachable !== undefined) {
    const res = callSyncFunction(
      cfg.isLookReachable,
      [look, targetTier],
      'migrate',
      'invalid_look_validator',
      'async_look_validator_not_supported',
      'look_validator_threw',
    );
    if (!res.ok) return res;
    if (res.value !== true) {
      return { ok: false, failure: makeFailure('migrate', 'unreachable_target_look') };
    }
  }
  if (cfg.lookIndex !== null) {
    const key = lookTupleKey(look);
    if (cfg.lookIndex.kind === 'array') {
      if (!cfg.lookIndex.globalSet.has(key)) {
        return { ok: false, failure: makeFailure('migrate', 'unreachable_target_look') };
      }
      return { ok: true };
    }
    const famSet = cfg.lookIndex.byFamily.get(look.familyId);
    if (famSet) {
      if (targetTier !== null && cfg.lookIndex.hasTiersFamilies.has(look.familyId)) {
        const tierKey = `${look.familyId}:${targetTier}`;
        const tSet = cfg.lookIndex.byFamilyTier.get(tierKey);
        if (!tSet || !tSet.has(key)) {
          return { ok: false, failure: makeFailure('migrate', 'unreachable_target_look') };
        }
        return { ok: true };
      }
      if (!famSet.has(key)) return { ok: false, failure: makeFailure('migrate', 'unreachable_target_look') };
    }
  }
  return { ok: true };
}

function parseMigrationPayload(raw) {
  const rec = inspectRecord(raw);
  if (!rec.ok) return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
  const kc = checkRecordKeys(rec.keys, [], MIGRATION_ALLOWED_KEYS);
  if (!kc.ok) return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
  if (hasOwn(raw, 'ok')) {
    if (raw.ok === false) {
      const extra = isPlainArray(raw.gaps) ? { gaps: cloneFrozenJson(raw.gaps) } : null;
      return { ok: false, failure: makeFailure('migrate', safeReason(raw.reason, 'migration_rejected'), extra) };
    }
    if (raw.ok !== true) return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
  }
  return { ok: true, data: raw };
}

function resolveMigration(cfg, request, context, member, edge, fromNode, toNode) {
  const isCrossSpecies = toNode.speciesId !== member.speciesId ||
    (toNode.familyId !== null && member.familyId != null && toNode.familyId !== member.familyId);
  const requiresResidency = edge.residency === true || isCrossSpecies;
  const effectiveTier = edge.targetTier !== null && edge.targetTier !== undefined
    ? edge.targetTier
    : (member.tier ?? null);

  let rawMigration = null;
  if (cfg.validateMigration !== null && cfg.validateMigration !== undefined) {
    const call = callSyncFunction(
      cfg.validateMigration,
      [Object.freeze({
        worldId: request.worldId,
        campId: request.campId,
        actorId: request.actorId,
        member,
        edge,
        fromNode,
        toNode,
        targetLook: context.targetLook ?? edge.targetLook ?? toNode.look ?? null,
        targetLookBiomeId: context.targetLookBiomeId ?? edge.targetLookBiomeId ?? toNode.lookBiomeId ?? null,
        targetTier: effectiveTier,
        request,
      })],
      'migrate',
      'invalid_migration_validator',
      'async_migration_validator_not_supported',
      'migration_validator_threw',
    );
    if (!call.ok) return call;
    const parsed = parseMigrationPayload(call.value);
    if (!parsed.ok) return parsed;
    rawMigration = parsed.data;
  } else if (context.migration !== null) {
    const parsed = parseMigrationPayload(context.migration);
    if (!parsed.ok) return parsed;
    rawMigration = parsed.data;
  }

  if (context.canFitTargetBody === false) {
    return { ok: false, failure: makeFailure('migrate', 'unsafe_target_footprint') };
  }
  if (rawMigration && hasOwn(rawMigration, 'footprintOk')) {
    if (typeof rawMigration.footprintOk !== 'boolean') {
      return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
    }
    if (rawMigration.footprintOk === false) {
      return { ok: false, failure: makeFailure('migrate', 'unsafe_target_footprint') };
    }
  } else if (isCrossSpecies && context.canFitTargetBody !== true) {
    return { ok: false, failure: makeFailure('migrate', 'missing_footprint_verification') };
  }

  const candidateLook = (rawMigration && hasOwn(rawMigration, 'look') ? rawMigration.look : undefined) ??
    context.targetLook ??
    edge.targetLook ??
    toNode.look ??
    null;
  if (candidateLook === null) {
    return { ok: false, failure: makeFailure('migrate', 'missing_target_look') };
  }
  const targetLook = parseLookTuple(candidateLook);
  if (!targetLook) {
    return { ok: false, failure: makeFailure('migrate', 'invalid_target_look') };
  }
  if (toNode.familyId !== null && targetLook.familyId !== toNode.familyId) {
    return { ok: false, failure: makeFailure('migrate', 'target_look_family_mismatch') };
  }
  if (toNode.form !== null && targetLook.form !== toNode.form) {
    return { ok: false, failure: makeFailure('migrate', 'target_look_form_mismatch') };
  }
  const reach = checkLookReachability(targetLook, effectiveTier, cfg);
  if (!reach.ok) return reach;

  let targetLookBiomeId = null;
  const rawLookBiome = (rawMigration && hasOwn(rawMigration, 'lookBiomeId') ? rawMigration.lookBiomeId : undefined) ??
    context.targetLookBiomeId ??
    edge.targetLookBiomeId ??
    toNode.lookBiomeId ??
    (hasOwn(member, 'lookBiomeId') ? member.lookBiomeId : null) ??
    null;
  if (rawLookBiome !== null) {
    if (!isSafeId(rawLookBiome)) return { ok: false, failure: makeFailure('migrate', 'invalid_target_look_biome_id') };
    targetLookBiomeId = rawLookBiome;
  }

  const siteBiomeId = context.campBiomeId ?? (hasOwn(member, 'biomeId') ? member.biomeId : null) ?? null;
  if (requiresResidency) {
    if (targetLookBiomeId === null) {
      return { ok: false, failure: makeFailure('migrate', 'missing_target_look_biome') };
    }
    if (siteBiomeId === null) {
      return { ok: false, failure: makeFailure('migrate', 'missing_site_biome') };
    }
  }

  const srcParts = Array.isArray(member.parts) ? member.parts : [];
  const srcBroken = Array.isArray(member.brokenParts) ? member.brokenParts : [];
  const srcEquipped = Array.isArray(member.equippedIds) ? member.equippedIds : [];

  let nextParts;
  let nextBroken;
  let nextEquipped;
  let nextUnequipped = [];

  if (isCrossSpecies) {
    if (!rawMigration) {
      return { ok: false, failure: makeFailure('migrate', 'missing_body_migration') };
    }
    nextParts = hasOwn(rawMigration, 'parts')
      ? parseStringArray(rawMigration.parts, { safeOnly: true, unique: true, nonEmpty: true })
      : null;
    if (!nextParts) {
      return { ok: false, failure: makeFailure('migrate', 'incomplete_part_migration') };
    }
    const targetPartSet = new Set(nextParts);
    if (srcBroken.length > 0) {
      if (!hasOwn(rawMigration, 'brokenPartsMap')) {
        return { ok: false, failure: makeFailure('migrate', 'incomplete_part_migration') };
      }
      const mapRec = inspectRecord(rawMigration.brokenPartsMap);
      if (!mapRec.ok) return { ok: false, failure: makeFailure('migrate', 'incomplete_part_migration') };
      const mapped = new Set();
      for (let i = 0; i < srcBroken.length; i += 1) {
        const part = srcBroken[i];
        if (!hasOwn(rawMigration.brokenPartsMap, part)) {
          return { ok: false, failure: makeFailure('migrate', 'incomplete_part_migration', { part }) };
        }
        const targetPart = rawMigration.brokenPartsMap[part];
        if (!isSafeId(targetPart) || !targetPartSet.has(targetPart)) {
          return { ok: false, failure: makeFailure('migrate', 'invalid_migrated_part', { part }) };
        }
        mapped.add(targetPart);
      }
      nextBroken = [...mapped].sort(compareCodePoint);
    } else if (hasOwn(rawMigration, 'brokenParts')) {
      nextBroken = parseStringArray(rawMigration.brokenParts, { safeOnly: true, unique: true });
      if (!nextBroken) return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
      for (let i = 0; i < nextBroken.length; i += 1) {
        if (!targetPartSet.has(nextBroken[i])) {
          return { ok: false, failure: makeFailure('migrate', 'invalid_migrated_part') };
        }
      }
      nextBroken.sort(compareCodePoint);
    } else {
      nextBroken = [];
    }

    if (srcEquipped.length > 0 && !hasOwn(rawMigration, 'equippedIds') && !hasOwn(rawMigration, 'unequippedIds')) {
      return { ok: false, failure: makeFailure('migrate', 'incomplete_equipment_migration') };
    }
    nextEquipped = hasOwn(rawMigration, 'equippedIds') ? parseStringArray(rawMigration.equippedIds) : [];
    nextUnequipped = hasOwn(rawMigration, 'unequippedIds') ? parseStringArray(rawMigration.unequippedIds) : [];
    if (!nextEquipped || !nextUnequipped) {
      return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
    }
    if (!multisetsEqual(buildMultiset(srcEquipped), buildMultiset([...nextEquipped, ...nextUnequipped]))) {
      return { ok: false, failure: makeFailure('migrate', 'equipment_migration_mismatch') };
    }
  } else {
    nextParts = rawMigration && hasOwn(rawMigration, 'parts')
      ? parseStringArray(rawMigration.parts, { safeOnly: true, unique: true })
      : srcParts.slice();
    if (!nextParts) return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
    const targetPartSet = new Set(nextParts);
    if (rawMigration && hasOwn(rawMigration, 'brokenPartsMap')) {
      const mapRec = inspectRecord(rawMigration.brokenPartsMap);
      if (!mapRec.ok) return { ok: false, failure: makeFailure('migrate', 'incomplete_part_migration') };
      const mapped = new Set();
      for (let i = 0; i < srcBroken.length; i += 1) {
        const part = srcBroken[i];
        if (!hasOwn(rawMigration.brokenPartsMap, part)) {
          return { ok: false, failure: makeFailure('migrate', 'incomplete_part_migration', { part }) };
        }
        const targetPart = rawMigration.brokenPartsMap[part];
        if (!isSafeId(targetPart) || (targetPartSet.size > 0 && !targetPartSet.has(targetPart))) {
          return { ok: false, failure: makeFailure('migrate', 'invalid_migrated_part', { part }) };
        }
        mapped.add(targetPart);
      }
      nextBroken = [...mapped].sort(compareCodePoint);
    } else if (rawMigration && hasOwn(rawMigration, 'brokenParts')) {
      nextBroken = parseStringArray(rawMigration.brokenParts, { safeOnly: true, unique: true });
      if (!nextBroken) return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
      const nextBrokenSet = new Set(nextBroken);
      for (let i = 0; i < srcBroken.length; i += 1) {
        if (!nextBrokenSet.has(srcBroken[i])) {
          return { ok: false, failure: makeFailure('migrate', 'incomplete_part_migration', { part: srcBroken[i] }) };
        }
      }
      nextBroken.sort(compareCodePoint);
    } else {
      nextBroken = [...new Set(srcBroken)].sort(compareCodePoint);
    }
    if (targetPartSet.size > 0) {
      for (let i = 0; i < nextBroken.length; i += 1) {
        if (!targetPartSet.has(nextBroken[i])) {
          return { ok: false, failure: makeFailure('migrate', 'invalid_migrated_part') };
        }
      }
    }
    if (rawMigration && (hasOwn(rawMigration, 'equippedIds') || hasOwn(rawMigration, 'unequippedIds'))) {
      nextEquipped = hasOwn(rawMigration, 'equippedIds') ? parseStringArray(rawMigration.equippedIds) : [];
      nextUnequipped = hasOwn(rawMigration, 'unequippedIds') ? parseStringArray(rawMigration.unequippedIds) : [];
      if (!nextEquipped || !nextUnequipped) {
        return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
      }
      if (!multisetsEqual(buildMultiset(srcEquipped), buildMultiset([...nextEquipped, ...nextUnequipped]))) {
        return { ok: false, failure: makeFailure('migrate', 'equipment_migration_mismatch') };
      }
    } else {
      nextEquipped = srcEquipped.slice();
    }
  }

  let roleId = (hasOwn(member, 'roleId') && isSafeId(member.roleId)) ? member.roleId : 'none';
  if (rawMigration && hasOwn(rawMigration, 'roleId')) {
    if (!isSafeId(rawMigration.roleId)) return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
    roleId = rawMigration.roleId;
  }
  let tags = Array.isArray(member.tags) ? [...new Set(member.tags)].sort(compareCodePoint) : [];
  if (rawMigration && hasOwn(rawMigration, 'tags')) {
    const parsedTags = parseStringArray(rawMigration.tags, { safeOnly: true, unique: true });
    if (!parsedTags) return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
    tags = parsedTags.sort(compareCodePoint);
  }
  let legacyRole = (hasOwn(member, 'legacyRole') && isNonEmptyString(member.legacyRole))
    ? member.legacyRole
    : ((hasOwn(member, 'role') && isNonEmptyString(member.role)) ? member.role : 'DPS');
  if (rawMigration && hasOwn(rawMigration, 'legacyRole')) {
    if (!isNonEmptyString(rawMigration.legacyRole)) {
      return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
    }
    legacyRole = rawMigration.legacyRole;
  }

  let form = toNode.form ?? (hasOwn(member, 'form') ? member.form : null);
  if (rawMigration && hasOwn(rawMigration, 'form') && rawMigration.form !== null) {
    if (!isSafeId(rawMigration.form)) return { ok: false, failure: makeFailure('migrate', 'invalid_migration_result') };
    form = rawMigration.form;
  }

  const residency = requiresResidency
    ? Object.freeze({
      worldId: request.worldId,
      campId: request.campId,
      actorId: request.actorId,
      sourceSpeciesId: member.speciesId,
      sourceFamilyId: hasOwn(member, 'familyId') ? member.familyId : null,
      targetSpeciesId: toNode.speciesId,
      targetFamilyId: toNode.familyId,
      sourceRevision: request.expectedRevision,
      targetRevision: request.expectedRevision + 1,
      edgeId: request.edgeId,
      commandId: request.commandId,
      siteBiomeId,
      lookBiomeId: targetLookBiomeId,
    })
    : null;

  return {
    ok: true,
    migration: Object.freeze({
      isCrossSpecies,
      tier: effectiveTier,
      form,
      look: targetLook,
      lookBiomeId: targetLookBiomeId,
      siteBiomeId,
      parts: Object.freeze(nextParts),
      brokenParts: Object.freeze(nextBroken),
      equippedIds: Object.freeze(nextEquipped),
      unequippedIds: Object.freeze(nextUnequipped),
      roleId,
      tags: Object.freeze(tags),
      legacyRole,
      residency,
    }),
  };
}

function buildItemMatcher(itemId, binding) {
  if (!binding) return itemId;
  return Object.freeze({ itemId, ...binding });
}

function buildRemovalSpec(itemId, count, binding) {
  if (!binding) return { id: itemId, quantity: count };
  return { id: itemId, quantity: count, ...binding };
}

function inspectLedgerOk(value, phase, fallbackReason) {
  if (value === null || value === undefined || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, failure: makeFailure(phase, 'invalid_ledger_result') };
  }
  const okProp = readOwnData(value, 'ok');
  if (!okProp.ok || !okProp.found || typeof okProp.value !== 'boolean') {
    return { ok: false, failure: makeFailure(phase, 'invalid_ledger_result') };
  }
  if (okProp.value === false) {
    const rProp = readOwnData(value, 'reason');
    return { ok: false, failure: makeFailure(phase, safeReason(rProp.ok ? rProp.value : undefined, fallbackReason)) };
  }
  return { ok: true, value };
}

function checkExistingReceipt(ledger, request, issuerId, payloadHash) {
  const call = callSyncMethod(
    ledger,
    'getReceipt',
    [Object.freeze({ worldId: request.worldId, issuerId, commandId: request.commandId })],
    'dedupe',
    'missing_ledger_get_receipt',
    'async_ledger_not_supported',
    'ledger_read_threw',
  );
  if (!call.ok) return call;
  const raw = call.value;
  if (raw === null || raw === undefined) return { ok: true, existing: null };
  const rec = inspectRecord(raw);
  if (!rec.ok || !isPureJsonValue(raw, new Set(), 0)) {
    return { ok: false, failure: makeFailure('dedupe', 'invalid_ledger_receipt') };
  }
  if (!hasOwn(raw, 'payloadHash') || typeof raw.payloadHash !== 'string' || raw.payloadHash.length === 0) {
    return { ok: false, failure: makeFailure('dedupe', 'invalid_ledger_receipt') };
  }
  if (!hasOwn(raw, 'receipt')) {
    return { ok: false, failure: makeFailure('dedupe', 'invalid_ledger_receipt') };
  }
  const rRec = inspectRecord(raw.receipt);
  if (!rRec.ok) {
    return { ok: false, failure: makeFailure('dedupe', 'invalid_ledger_receipt') };
  }
  if (raw.receipt.worldId !== request.worldId ||
      raw.receipt.issuerId !== issuerId ||
      raw.receipt.commandId !== request.commandId) {
    return { ok: false, failure: makeFailure('dedupe', 'invalid_ledger_receipt') };
  }
  if (raw.payloadHash !== payloadHash) {
    return { ok: false, failure: makeFailure('dedupe', 'command_conflict') };
  }
  return { ok: true, existing: cloneFrozenJson(raw.receipt) };
}

function normalizeEdgeCost(rawCost) {
  const rec = inspectRecord(rawCost);
  if (!rec.ok) return null;
  const items = [];
  if (hasOwn(rawCost, 'items')) {
    if (!isPlainArray(rawCost.items)) return null;
    for (let i = 0; i < rawCost.items.length; i += 1) {
      const row = rawCost.items[i];
      const rRec = inspectRecord(row);
      if (!rRec.ok || !isSafeId(row.itemId) || !isPositiveSafeInt(row.count)) return null;
      items.push(Object.freeze({ itemId: row.itemId, count: row.count }));
    }
  }
  const evidence = [];
  if (hasOwn(rawCost, 'evidence')) {
    if (!isPlainArray(rawCost.evidence)) return null;
    for (let i = 0; i < rawCost.evidence.length; i += 1) {
      const row = rawCost.evidence[i];
      const rRec = inspectRecord(row);
      if (!rRec.ok || !isNonEmptyString(row.kind) || !isPositiveSafeInt(row.count)) return null;
      evidence.push(Object.freeze({ kind: row.kind, count: row.count }));
    }
  }
  const namingPermit = hasOwn(rawCost, 'namingPermit') ? rawCost.namingPermit === true : false;
  return Object.freeze({
    items: Object.freeze(items),
    evidence: Object.freeze(evidence),
    namingPermit,
  });
}

function releaseVisualHandle(handle) {
  if (!handle || (typeof handle !== 'object' && typeof handle !== 'function')) return;
  const rel = readDataPropertyChain(handle, 'release');
  if (rel.ok && rel.found && isSyncFunction(rel.value)) {
    try {
      rel.value.call(handle);
    } catch {
      // Isolate handle release failures
    }
    return;
  }
  const disp = readDataPropertyChain(handle, 'dispose');
  if (disp.ok && disp.found && isSyncFunction(disp.value)) {
    try {
      disp.value.call(handle);
    } catch {
      // Isolate handle dispose failures
    }
  }
}

function actorPresentationKey(worldId, campId, actorId) {
  return JSON.stringify([worldId, campId, actorId]);
}

/**
 * Create a synchronous, fail-closed transaction coordinator for permanent
 * evolution edges backed by injected `rules`, `members`, `inventory`, `ledger`,
 * and optional `authorizeNaming` ports.
 *
 * @param {object} options
 * @param {object} options.rules Compiled rules returned by `compileEvolution`.
 * @param {object} options.members `{ readMember, prepareMemberChange }`.
 * @param {object} options.ledger World evolution ledger with savepoints, receipts, locks, naming consumption, and unique slots.
 * @param {object} [options.inventory] Inventory service with `getItemCount`, `removeItems`, `createSavepoint`, `rollbackToSavepoint`, `commitSavepoint?`.
 * @param {Function|null} [options.authorizeNaming] Read-only sync authorizer returning `{ ok: true, permitId, revision }`.
 * @param {string} [options.worldId] Optional bound world ID.
 * @param {Function} [options.readContext] Optional sync trusted context reader; when supplied, call-site context arg is rejected.
 * @param {Function} [options.validateMigration] Optional sync body/part/equipment/role migration validator.
 * @param {Array<object>|object} [options.looks] Optional reachable 5-tuple array or `expansionLooks` map.
 * @param {Function} [options.isLookReachable] Optional sync `(look, tier) => boolean`.
 * @param {Array<string>} [options.allowedAuthorities] Allowed authority tags (default `['solo']`).
 * @param {Function} [options.onPublish] Optional sync post-commit event callback (errors isolated).
 * @param {Function} [options.onPresentation] Optional post-commit visual rebind callback (sync or async; errors isolated).
 * @param {Function} [options.onPublishError] Optional sync observer for isolated post-commit errors.
 * @returns {Readonly<{ preview: Function, commit: Function, retryPresentation: Function, getPresentationState: Function, dispose: Function }>}
 */
export function createEvolutionTransaction(options) {
  const cfg = validateOptions(options);
  let busy = false;
  let disposed = false;

  const presentationStates = new Map();

  function reportPublishError(publishErrors, err, ctx) {
    publishErrors.push(toErrorMessage(err));
    if (cfg.onPublishError && isSyncFunction(cfg.onPublishError)) {
      try {
        cfg.onPublishError(err, ctx);
      } catch {
        // Isolate observer failures after commit
      }
    }
  }

  function invokePresentation(key, payload) {
    let entry = presentationStates.get(key);
    if (!entry) {
      entry = { generation: 0, status: 'idle', retryable: false, lastError: null, lastPayload: null, activeHandle: null };
      presentationStates.set(key, entry);
    }
    entry.generation += 1;
    const gen = entry.generation;
    entry.lastPayload = payload;
    entry.lastError = null;

    if (!cfg.onPresentation) {
      entry.status = 'skipped';
      entry.retryable = false;
      return Object.freeze({ status: 'skipped', retryable: false, generation: gen });
    }
    if (typeof cfg.onPresentation !== 'function') {
      entry.status = 'failed';
      entry.retryable = false;
      entry.lastError = 'invalid_presentation_hook';
      return Object.freeze({ status: 'failed', retryable: false, generation: gen, reason: 'invalid_presentation_hook' });
    }

    const enriched = Object.freeze({ ...payload, visualGeneration: gen });
    let out;
    try {
      out = cfg.onPresentation(enriched);
    } catch (err) {
      entry.status = 'failed';
      entry.retryable = true;
      entry.lastError = toErrorMessage(err);
      return Object.freeze({ status: 'failed', retryable: true, generation: gen, error: entry.lastError });
    }

    if (isThenable(out)) {
      entry.status = 'pending';
      entry.retryable = true;
      Promise.resolve(out).then(
        handle => {
          const current = presentationStates.get(key);
          if (disposed || !current || current.generation !== gen) {
            releaseVisualHandle(handle);
            return;
          }
          if (handle && typeof handle === 'object' && readOwnData(handle, 'ok').value === false) {
            current.status = 'failed';
            current.retryable = true;
            const rProp = readOwnData(handle, 'reason');
            current.lastError = safeReason(rProp.ok ? rProp.value : undefined, 'presentation_rejected');
            return;
          }
          if (current.activeHandle && current.activeHandle !== handle) {
            releaseVisualHandle(current.activeHandle);
          }
          current.activeHandle = handle ?? null;
          current.status = 'rebound';
          current.retryable = false;
          current.lastError = null;
        },
        err => {
          const current = presentationStates.get(key);
          if (!current || current.generation !== gen) return;
          current.status = 'failed';
          current.retryable = true;
          current.lastError = toErrorMessage(err);
        },
      );
      return Object.freeze({ status: 'pending', retryable: true, generation: gen });
    }

    if (out && typeof out === 'object' && readOwnData(out, 'ok').value === false) {
      const rProp = readOwnData(out, 'reason');
      entry.status = 'failed';
      entry.retryable = true;
      entry.lastError = safeReason(rProp.ok ? rProp.value : undefined, 'presentation_rejected');
      return Object.freeze({ status: 'failed', retryable: true, generation: gen, reason: entry.lastError });
    }
    if (entry.activeHandle && entry.activeHandle !== out) {
      releaseVisualHandle(entry.activeHandle);
    }
    entry.activeHandle = out ?? null;
    entry.status = 'rebound';
    entry.retryable = false;
    return Object.freeze({ status: 'rebound', retryable: false, generation: gen });
  }

  function resolveEdgeAndNodes(edgeId) {
    const edgeCall = callSyncMethod(
      cfg.rules,
      'getEdge',
      [edgeId],
      'rules',
      'missing_rules_get_edge',
      'async_rules_not_supported',
      'rules_threw',
    );
    if (!edgeCall.ok) return edgeCall;
    const edge = edgeCall.value;
    if (!edge || typeof edge !== 'object') {
      return { ok: false, failure: makeFailure('rules', 'unknown_edge') };
    }
    const cost = normalizeEdgeCost(edge.cost);
    if (!cost || !isSafeId(edge.from) || !isSafeId(edge.to) || !isSafeId(edge.trigger)) {
      return { ok: false, failure: makeFailure('rules', 'invalid_edge') };
    }

    const fromCall = callSyncMethod(
      cfg.rules,
      'getNode',
      [edge.from],
      'rules',
      'missing_rules_get_node',
      'async_rules_not_supported',
      'rules_threw',
    );
    if (!fromCall.ok) return fromCall;
    const toCall = callSyncMethod(
      cfg.rules,
      'getNode',
      [edge.to],
      'rules',
      'missing_rules_get_node',
      'async_rules_not_supported',
      'rules_threw',
    );
    if (!toCall.ok) return toCall;
    const fromNode = fromCall.value;
    const toNode = toCall.value;
    if (!fromNode || !toNode || !isSafeId(fromNode.speciesId) || !isSafeId(toNode.speciesId)) {
      return { ok: false, failure: makeFailure('rules', 'invalid_node') };
    }
    return {
      ok: true,
      edge: Object.freeze({
        id: edge.id ?? edgeId,
        from: edge.from,
        to: edge.to,
        trigger: edge.trigger,
        cost,
        residency: edge.residency === true,
        targetLook: hasOwn(edge, 'targetLook') ? edge.targetLook : null,
        targetLookBiomeId: hasOwn(edge, 'targetLookBiomeId') ? edge.targetLookBiomeId : null,
        targetTier: hasOwn(edge, 'targetTier') ? edge.targetTier : null,
      }),
      fromNode: Object.freeze({
        id: fromNode.id ?? edge.from,
        speciesId: fromNode.speciesId,
        familyId: hasOwn(fromNode, 'familyId') ? fromNode.familyId : null,
        form: hasOwn(fromNode, 'form') ? fromNode.form : null,
        look: hasOwn(fromNode, 'look') ? fromNode.look : null,
        lookBiomeId: hasOwn(fromNode, 'lookBiomeId') ? fromNode.lookBiomeId : null,
        namingOnly: fromNode.namingOnly === true,
      }),
      toNode: Object.freeze({
        id: toNode.id ?? edge.to,
        speciesId: toNode.speciesId,
        familyId: hasOwn(toNode, 'familyId') ? toNode.familyId : null,
        form: hasOwn(toNode, 'form') ? toNode.form : null,
        look: hasOwn(toNode, 'look') ? toNode.look : null,
        lookBiomeId: hasOwn(toNode, 'lookBiomeId') ? toNode.lookBiomeId : null,
        namingOnly: toNode.namingOnly === true,
      }),
    };
  }

  function readItemCounts(payerActorId, costItems, itemBindings, requireSavepoint) {
    if (costItems.length === 0) return { ok: true, counts: {}, insufficient: null, hasItemCost: false };
    if (!cfg.inventory || typeof cfg.inventory !== 'object' || isThenable(cfg.inventory)) {
      return { ok: false, failure: makeFailure('inventory', 'missing_inventory_port') };
    }
    if (requireSavepoint) {
      const sp = readDataPropertyChain(cfg.inventory, 'createSavepoint');
      const rb = readDataPropertyChain(cfg.inventory, 'rollbackToSavepoint');
      const cs = readDataPropertyChain(cfg.inventory, 'commitSavepoint');
      const rm = readDataPropertyChain(cfg.inventory, 'removeItems');
      if (!sp.ok || !rb.ok || !cs.ok || !rm.ok) {
        return { ok: false, failure: makeFailure('inventory', 'invalid_inventory_port') };
      }
      if (isAsyncOrGeneratorFunction(sp.value) || isAsyncOrGeneratorFunction(rb.value) ||
          isAsyncOrGeneratorFunction(cs.value) || isAsyncOrGeneratorFunction(rm.value)) {
        return { ok: false, failure: makeFailure('inventory', 'async_inventory_not_supported') };
      }
      if (!isSyncFunction(sp.value) || !isSyncFunction(rb.value) || !isSyncFunction(rm.value)) {
        return { ok: false, failure: makeFailure('inventory', 'inventory_missing_savepoint') };
      }
      if (cs.found && cs.value !== undefined && !isSyncFunction(cs.value)) {
        return { ok: false, failure: makeFailure('inventory', 'invalid_inventory_port') };
      }
    }
    const counts = {};
    let insufficient = null;
    for (let i = 0; i < costItems.length; i += 1) {
      const { itemId, count } = costItems[i];
      const binding = itemBindings ? itemBindings.get(itemId) ?? null : null;
      if (binding && binding.instanceId && count !== 1) {
        return { ok: false, failure: makeFailure('inventory', 'invalid_item_binding_count', { itemId }) };
      }
      const matcher = buildItemMatcher(itemId, binding);
      const res = callSyncMethod(
        cfg.inventory,
        'getItemCount',
        [payerActorId, matcher],
        'inventory',
        'missing_inventory_get_count',
        'async_inventory_not_supported',
        'inventory_read_threw',
      );
      if (!res.ok) return res;
      if (!isNonNegativeSafeInt(res.value)) {
        return { ok: false, failure: makeFailure('inventory', 'invalid_inventory_count') };
      }
      Object.defineProperty(counts, itemId, {
        value: res.value,
        enumerable: true,
        writable: true,
        configurable: true,
      });
      if (res.value < count && insufficient === null) {
        insufficient = { itemId, required: count, available: res.value };
      }
    }
    return { ok: true, counts, insufficient, hasItemCost: true };
  }

  function runPreflight(rawRequest, rawContextArg, mode) {
    if (disposed) return { ok: false, failure: makeFailure('validate', 'disposed') };

    const reqRes = parseRequest(rawRequest);
    if (!reqRes.ok) return reqRes;
    const request = reqRes.request;

    if (cfg.boundWorldId !== null && request.worldId !== cfg.boundWorldId) {
      return { ok: false, failure: makeFailure('validate', 'world_mismatch') };
    }
    const ledgerWorldProp = readDataPropertyChain(cfg.ledger, 'worldId');
    if (!ledgerWorldProp.ok) {
      return { ok: false, failure: makeFailure('validate', 'invalid_ledger_world_id') };
    }
    if (ledgerWorldProp.found && ledgerWorldProp.value !== undefined && ledgerWorldProp.value !== null) {
      if (ledgerWorldProp.value !== request.worldId) {
        return { ok: false, failure: makeFailure('validate', 'world_mismatch') };
      }
    }

    let rawContext;
    if (cfg.readContext !== null && cfg.readContext !== undefined) {
      if (rawContextArg !== undefined) {
        return { ok: false, failure: makeFailure('validate', 'unexpected_context_argument') };
      }
      const ctxCall = callSyncFunction(
        cfg.readContext,
        [Object.freeze({
          worldId: request.worldId,
          campId: request.campId,
          actorId: request.actorId,
          edgeId: request.edgeId,
          mode,
        })],
        'validate',
        'invalid_context_reader',
        'async_context_reader_not_supported',
        'context_reader_threw',
      );
      if (!ctxCall.ok) return ctxCall;
      rawContext = ctxCall.value;
    } else {
      if (rawContextArg === undefined) {
        return { ok: false, failure: makeFailure('validate', 'missing_trusted_context') };
      }
      rawContext = rawContextArg;
    }

    const ctxRes = parseContext(rawContext, request, cfg.allowedAuthorities);
    if (!ctxRes.ok) return ctxRes;
    const context = ctxRes.context;

    const payloadHash = `v1:${canonicalJson({
      worldId: request.worldId,
      issuerId: context.issuerId,
      commandId: request.commandId,
      actorId: request.actorId,
      campId: request.campId,
      edgeId: request.edgeId,
      expectedRevision: request.expectedRevision,
      titleId: request.titleId,
    })}`;

    const dedupe = checkExistingReceipt(cfg.ledger, request, context.issuerId, payloadHash);
    if (!dedupe.ok) return dedupe;
    if (dedupe.existing !== null) {
      return { ok: true, replay: true, receipt: dedupe.existing };
    }

    const graph = resolveEdgeAndNodes(request.edgeId);
    if (!graph.ok) return graph;
    const { edge, fromNode, toNode } = graph;

    if (toNode.namingOnly && !edge.cost.namingPermit) {
      return { ok: false, failure: makeFailure('rules', 'naming_only_target_requires_permit') };
    }
    if (context.trigger !== null && context.trigger !== edge.trigger) {
      return { ok: false, failure: makeFailure('validate', 'trigger_mismatch') };
    }
    const trigger = context.trigger ?? edge.trigger;
    const requiresNaming = edge.cost.namingPermit === true || trigger === 'naming' || toNode.namingOnly === true;

    if (requiresNaming && request.titleId === null) {
      return { ok: false, failure: makeFailure('validate', 'missing_title_id') };
    }
    if (!requiresNaming && request.titleId !== null) {
      return { ok: false, failure: makeFailure('validate', 'unexpected_title_id') };
    }

    const memberCall = callSyncMethod(
      cfg.members,
      'readMember',
      [Object.freeze({ campId: request.campId, actorId: request.actorId })],
      'read',
      'missing_members_read',
      'async_members_not_supported',
      'members_read_threw',
    );
    if (!memberCall.ok) return memberCall;
    const memberRes = parseMemberSnapshot(memberCall.value, request);
    if (!memberRes.ok) return memberRes;
    const member = memberRes.member;

    if (!member.alive) {
      return { ok: false, failure: makeFailure('validate', 'member_not_alive') };
    }
    if (member.present === false || member.inCamp === false) {
      return { ok: false, failure: makeFailure('validate', 'member_not_present') };
    }
    if (member.inProgress === true) {
      return { ok: false, failure: makeFailure('validate', 'change_in_progress') };
    }
    if (member.revision !== request.expectedRevision) {
      return {
        ok: false,
        failure: makeFailure('validate', 'revision_mismatch', {
          expectedRevision: request.expectedRevision,
          actualRevision: member.revision,
        }),
      };
    }
    if (hasOwn(member, 'lastEvolutionDay') && member.lastEvolutionDay === context.day) {
      return { ok: false, failure: makeFailure('validate', 'already_evolved_today') };
    }
    if (member.speciesId !== fromNode.speciesId) {
      return { ok: false, failure: makeFailure('validate', 'source_species_mismatch') };
    }
    if (fromNode.form !== null && member.form !== fromNode.form) {
      return { ok: false, failure: makeFailure('validate', 'source_form_mismatch') };
    }
    if (fromNode.familyId !== null && hasOwn(member, 'familyId') && member.familyId !== null &&
        member.familyId !== fromNode.familyId) {
      return { ok: false, failure: makeFailure('validate', 'source_family_mismatch') };
    }

    if (requiresNaming) {
      if (member.inCombat === true) {
        return { ok: false, failure: makeFailure('validate', 'member_in_combat') };
      }
      if (member.sameDomain === false) {
        return { ok: false, failure: makeFailure('validate', 'different_domain') };
      }
      const memberDomain = hasOwn(member, 'domainId') && member.domainId !== null ? member.domainId : context.domainId;
      if (context.issuerDomainId !== null && memberDomain !== null && context.issuerDomainId !== memberDomain) {
        return { ok: false, failure: makeFailure('validate', 'different_domain') };
      }
      if (member.inRange === false || context.inRange === false) {
        return { ok: false, failure: makeFailure('validate', 'out_of_range') };
      }
      if (hasOwn(member, 'titleId') && member.titleId !== null) {
        return { ok: false, failure: makeFailure('validate', 'member_already_named') };
      }
    }

    const payerActorId = context.payerActorId ?? (requiresNaming ? context.issuerId : request.actorId);
    const invCheck = readItemCounts(payerActorId, edge.cost.items, context.itemBindings, mode === 'commit');
    if (!invCheck.ok) return invCheck;

    let permit = null;
    let authFailure = null;
    if (requiresNaming) {
      const auth = checkNamingAuthorization(cfg.authorizeNaming, request, context, cfg.ledger, cfg.inventory);
      if (auth.ok) permit = auth.permit;
      else authFailure = auth.failure;
    }

    const evalFacts = cloneMutableJson(context.facts);
    evalFacts.worldId = request.worldId;
    evalFacts.catalyst = invCheck.counts;
    evalFacts.naming = permit
      ? { authorized: true, quotaRemaining: permit.quotaRemaining, permitId: permit.permitId, revision: permit.revision }
      : { authorized: false, quotaRemaining: 0 };

    const evalCall = callSyncMethod(
      cfg.rules,
      'evaluate',
      [Object.freeze({ member, facts: evalFacts, trigger, day: context.day })],
      'evaluate',
      'missing_rules_evaluate',
      'async_rules_not_supported',
      'rules_threw',
    );
    if (!evalCall.ok) return evalCall;
    const evalOut = evalCall.value;
    if (!evalOut || typeof evalOut !== 'object' || evalOut.ok !== true) {
      return {
        ok: false,
        failure: makeFailure('evaluate', safeReason(evalOut?.reason, 'rules_evaluate_rejected')),
      };
    }

    let edgeEval = null;
    if (Array.isArray(evalOut.evaluations)) {
      for (let i = 0; i < evalOut.evaluations.length; i += 1) {
        if (evalOut.evaluations[i] && evalOut.evaluations[i].edgeId === request.edgeId) {
          edgeEval = evalOut.evaluations[i];
          break;
        }
      }
    }
    if (!edgeEval) {
      return { ok: false, failure: makeFailure('evaluate', safeReason(evalOut.reason, 'edge_not_applicable')) };
    }

    const gaps = Array.isArray(edgeEval.gaps) ? edgeEval.gaps.slice() : [];
    if (authFailure) {
      const hasAuthGap = gaps.some(g => g && g.reason === authFailure.reason);
      if (!hasAuthGap && mode === 'preview') {
        gaps.push(Object.freeze({ reason: authFailure.reason, source: 'authorizeNaming' }));
      }
      if (mode === 'commit') return { ok: false, failure: authFailure };
      return {
        ok: false,
        failure: makeFailure('authorize', authFailure.reason, {
          eligible: false,
          gaps: Object.freeze(gaps),
          ...(authFailure.error ? { error: authFailure.error } : {}),
        }),
      };
    }

    if (edgeEval.eligible !== true) {
      return {
        ok: false,
        failure: makeFailure('evaluate', 'conditions_not_met', {
          eligible: false,
          gaps: Object.freeze(gaps),
        }),
      };
    }

    if (invCheck.insufficient !== null) {
      return {
        ok: false,
        failure: makeFailure('inventory', 'insufficient_items', {
          eligible: false,
          ...invCheck.insufficient,
        }),
      };
    }

    const evSel = selectConsumedEvidence(
      edge.cost.evidence,
      edgeEval.matchedEvidence,
      member,
      request,
      context.day,
      cfg.ledger,
    );
    if (!evSel.ok) return evSel;

    const migRes = resolveMigration(cfg, request, context, member, edge, fromNode, toNode);
    if (!migRes.ok) return migRes;

    return {
      ok: true,
      replay: false,
      request,
      context,
      payloadHash,
      edge,
      fromNode,
      toNode,
      trigger,
      requiresNaming,
      payerActorId,
      hasItemCost: invCheck.hasItemCost,
      beforeCounts: invCheck.counts,
      member,
      permit,
      consumedEvidenceIds: evSel.evidenceIds,
      migration: migRes.migration,
    };
  }

  function executePreview(rawRequest, rawContextArg) {
    const pre = runPreflight(rawRequest, rawContextArg, 'preview');
    if (!pre.ok) return pre.failure;
    if (pre.replay) {
      return Object.freeze({
        ok: true,
        eligible: true,
        mode: 'preview',
        alreadyCommitted: true,
        idempotentReplay: true,
        receipt: pre.receipt,
      });
    }

    const { request, context, edge, fromNode, toNode, requiresNaming, permit, consumedEvidenceIds, migration } = pre;

    const canMember = callOptionalSyncMethod(
      cfg.ledger,
      'canCommitMember',
      [Object.freeze({ worldId: request.worldId, campId: request.campId, actorId: request.actorId, day: context.day })],
      'preview',
      'async_ledger_not_supported',
      'ledger_read_threw',
    );
    if (!canMember.ok) return canMember.failure;
    if (canMember.present) {
      const checked = inspectLedgerOk(canMember.value, 'preview', 'member_cannot_commit');
      if (!checked.ok) return checked.failure;
    }

    if (migration.tier === 4) {
      const slotCheck = callOptionalSyncMethod(
        cfg.ledger,
        'checkUniqueSlot',
        [Object.freeze({
          worldId: request.worldId,
          slotKey: `lord:${toNode.speciesId}`,
          actorId: request.actorId,
          speciesId: toNode.speciesId,
          tier: 4,
        })],
        'preview',
        'async_ledger_not_supported',
        'ledger_read_threw',
      );
      if (!slotCheck.ok) return slotCheck.failure;
      if (slotCheck.present) {
        const checked = inspectLedgerOk(slotCheck.value, 'preview', 'unique_slot_occupied');
        if (!checked.ok) return checked.failure;
      }
    }

    if (requiresNaming) {
      const nameCheck = callOptionalSyncMethod(
        cfg.ledger,
        'checkNaming',
        [Object.freeze({
          worldId: request.worldId,
          issuerId: context.issuerId,
          actorId: request.actorId,
          edgeId: request.edgeId,
          titleId: request.titleId,
          permitId: permit.permitId,
          revision: permit.revision,
          day: context.day,
        })],
        'preview',
        'async_ledger_not_supported',
        'ledger_read_threw',
      );
      if (!nameCheck.ok) return nameCheck.failure;
      if (nameCheck.present) {
        const checked = inspectLedgerOk(nameCheck.value, 'preview', 'naming_unavailable');
        if (!checked.ok) return checked.failure;
      }
    }

    return Object.freeze({
      ok: true,
      eligible: true,
      mode: 'preview',
      alreadyCommitted: false,
      edgeId: edge.id,
      from: fromNode.id,
      to: toNode.id,
      trigger: pre.trigger,
      target: Object.freeze({
        speciesId: toNode.speciesId,
        familyId: toNode.familyId,
        form: migration.form,
        tier: migration.tier,
        look: migration.look,
        lookBiomeId: migration.lookBiomeId,
        residency: migration.residency,
      }),
      cost: edge.cost,
      consumedEvidenceIds,
      naming: requiresNaming
        ? Object.freeze({
          issuerId: context.issuerId,
          titleId: request.titleId,
          permitId: permit.permitId,
          revision: permit.revision,
          quotaRemaining: permit.quotaRemaining,
        })
        : null,
      migration,
      gaps: EMPTY_ARRAY,
    });
  }

  function executeCommit(rawRequest, rawContextArg) {
    const pre = runPreflight(rawRequest, rawContextArg, 'commit');
    if (!pre.ok) return pre.failure;
    if (pre.replay) {
      const r = pre.receipt;
      return Object.freeze({
        ok: true,
        idempotentReplay: true,
        receipt: r,
        committedRevision: r.committedRevision ?? null,
        consumedItems: r.consumedItems ?? EMPTY_ARRAY,
        consumedEvidenceIds: r.consumedEvidenceIds ?? EMPTY_ARRAY,
        naming: r.naming ?? null,
        residency: r.residency ?? null,
        presentation: null,
      });
    }

    const {
      request,
      context,
      payloadHash,
      edge,
      toNode,
      requiresNaming,
      payerActorId,
      hasItemCost,
      beforeCounts,
      member,
      permit: prePermit,
      consumedEvidenceIds,
      migration,
    } = pre;

    const ledgerSpProp = readDataPropertyChain(cfg.ledger, 'createSavepoint');
    const ledgerRbProp = readDataPropertyChain(cfg.ledger, 'rollbackToSavepoint');
    const ledgerCsProp = readDataPropertyChain(cfg.ledger, 'commitSavepoint');
    if (!ledgerSpProp.ok || !ledgerRbProp.ok || !ledgerCsProp.ok) {
      return makeFailure('prepare', 'invalid_ledger_port');
    }
    if (isAsyncOrGeneratorFunction(ledgerSpProp.value) || isAsyncOrGeneratorFunction(ledgerRbProp.value) ||
        isAsyncOrGeneratorFunction(ledgerCsProp.value)) {
      return makeFailure('prepare', 'async_ledger_not_supported');
    }
    if (!isSyncFunction(ledgerSpProp.value) || !isSyncFunction(ledgerRbProp.value)) {
      return makeFailure('prepare', 'ledger_missing_savepoint');
    }
    if (ledgerCsProp.found && ledgerCsProp.value !== undefined && !isSyncFunction(ledgerCsProp.value)) {
      return makeFailure('prepare', 'invalid_ledger_port');
    }

    let orderSeq = 0;
    const nextOrder = () => {
      orderSeq += 1;
      return orderSeq;
    };
    const sharedPublishSink = [];
    const publishErrors = [];
    const undoStack = [];
    const rollbackErrors = [];
    let committed = false;
    let rolledBack = false;

    function pushUndo(target, fn) {
      let done = false;
      undoStack.push(() => {
        if (done) return;
        done = true;
        let out;
        try {
          out = fn();
        } catch (err) {
          rollbackErrors.push(Object.freeze({ target, reason: 'rollback_threw', error: toErrorMessage(err) }));
          return;
        }
        if (isThenable(out)) {
          rollbackErrors.push(Object.freeze({ target, reason: 'async_rollback_not_supported' }));
          return;
        }
        if (out && typeof out === 'object' && readOwnData(out, 'ok').value === false) {
          const rProp = readOwnData(out, 'reason');
          rollbackErrors.push(Object.freeze({
            target,
            reason: safeReason(rProp.ok ? rProp.value : undefined, 'rollback_rejected'),
          }));
        }
      });
    }

    function failWithRollback(phase, reason, extra = null) {
      if (!committed && !rolledBack) {
        rolledBack = true;
        for (let i = undoStack.length - 1; i >= 0; i -= 1) {
          undoStack[i]();
        }
      }
      const payload = extra ? { ...extra } : {};
      payload.rollbackOk = rollbackErrors.length === 0;
      if (rollbackErrors.length > 0) {
        payload.rollbackErrors = Object.freeze(rollbackErrors.slice());
      }
      return makeFailure(phase, reason, payload);
    }

    const spOpts = {
      deferPublish: true,
      sink: sharedPublishSink,
      nextOrder,
      onError: err => reportPublishError(publishErrors, err, { phase: 'service_publish' }),
    };

    const ledgerSpCall = callSyncMethod(
      cfg.ledger,
      'createSavepoint',
      [spOpts],
      'prepare',
      'ledger_missing_savepoint',
      'async_ledger_not_supported',
      'ledger_savepoint_threw',
    );
    if (!ledgerSpCall.ok) {
      return failWithRollback('prepare', ledgerSpCall.failure.reason, ledgerSpCall.failure.error ? { error: ledgerSpCall.failure.error } : null);
    }
    const ledgerSavepoint = ledgerSpCall.value;
    pushUndo('ledger', () => cfg.ledger.rollbackToSavepoint(ledgerSavepoint));

    let invSavepoint = null;
    if (hasItemCost) {
      const invSpCall = callSyncMethod(
        cfg.inventory,
        'createSavepoint',
        [spOpts],
        'prepare',
        'inventory_missing_savepoint',
        'async_inventory_not_supported',
        'inventory_savepoint_threw',
      );
      if (!invSpCall.ok) {
        return failWithRollback('prepare', invSpCall.failure.reason, invSpCall.failure.error ? { error: invSpCall.failure.error } : null);
      }
      invSavepoint = invSpCall.value;
      pushUndo('inventory', () => cfg.inventory.rollbackToSavepoint(invSavepoint));
    }

    // 1. Lock member inside ledger savepoint.
    const lockCall = callSyncMethod(
      cfg.ledger,
      'lockMember',
      [Object.freeze({
        worldId: request.worldId,
        campId: request.campId,
        actorId: request.actorId,
        commandId: request.commandId,
        day: context.day,
      })],
      'lock',
      'missing_ledger_lock',
      'async_ledger_not_supported',
      'ledger_lock_threw',
    );
    if (!lockCall.ok) return failWithRollback('lock', lockCall.failure.reason, lockCall.failure.error ? { error: lockCall.failure.error } : null);
    const lockOk = inspectLedgerOk(lockCall.value, 'lock', 'member_locked');
    if (!lockOk.ok) return failWithRollback('lock', lockOk.failure.reason);

    // 2. Claim unique T4 slot BEFORE deducting inventory.
    let claimedSlotKey = null;
    if (migration.tier === 4) {
      claimedSlotKey = `lord:${toNode.speciesId}`;
      const slotCall = callSyncMethod(
        cfg.ledger,
        'claimUniqueSlot',
        [Object.freeze({
          worldId: request.worldId,
          slotKey: claimedSlotKey,
          actorId: request.actorId,
          speciesId: toNode.speciesId,
          tier: 4,
          commandId: request.commandId,
        })],
        'lock',
        'missing_unique_slot_ledger',
        'async_ledger_not_supported',
        'ledger_slot_threw',
      );
      if (!slotCall.ok) return failWithRollback('lock', slotCall.failure.reason, slotCall.failure.error ? { error: slotCall.failure.error } : null);
      const slotOk = inspectLedgerOk(slotCall.value, 'lock', 'unique_slot_occupied');
      if (!slotOk.ok) return failWithRollback('lock', slotOk.failure.reason);
    }

    // 3. Re-check naming authorization and consume in the same ledger BEFORE deducting inventory.
    let namingRecord = null;
    if (requiresNaming) {
      const recheck = checkNamingAuthorization(cfg.authorizeNaming, request, context, cfg.ledger, cfg.inventory);
      if (!recheck.ok) {
        return failWithRollback('authorize', recheck.failure.reason, recheck.failure.error ? { error: recheck.failure.error } : null);
      }
      if (recheck.permit.permitId !== prePermit.permitId || recheck.permit.revision !== prePermit.revision) {
        return failWithRollback('authorize', 'permit_revision_changed');
      }
      const consumeCall = callSyncMethod(
        cfg.ledger,
        'consumeNaming',
        [Object.freeze({
          worldId: request.worldId,
          issuerId: context.issuerId,
          actorId: request.actorId,
          edgeId: request.edgeId,
          titleId: request.titleId,
          permitId: recheck.permit.permitId,
          revision: recheck.permit.revision,
          day: context.day,
          commandId: request.commandId,
        })],
        'authorize',
        'missing_ledger_consume_naming',
        'async_ledger_not_supported',
        'ledger_consume_naming_threw',
      );
      if (!consumeCall.ok) {
        return failWithRollback('authorize', consumeCall.failure.reason, consumeCall.failure.error ? { error: consumeCall.failure.error } : null);
      }
      const consumeOk = inspectLedgerOk(consumeCall.value, 'authorize', 'naming_consume_rejected');
      if (!consumeOk.ok) return failWithRollback('authorize', consumeOk.failure.reason);
      const claimIdProp = readOwnData(consumeOk.value, 'claimId');
      const remProp = readOwnData(consumeOk.value, 'quotaRemaining');
      namingRecord = Object.freeze({
        issuerId: context.issuerId,
        actorId: request.actorId,
        titleId: request.titleId,
        permitId: recheck.permit.permitId,
        edgeId: request.edgeId,
        source: recheck.permit.source,
        day: context.day,
        commandId: request.commandId,
        ...(claimIdProp.ok && isNonEmptyString(claimIdProp.value) ? { claimId: claimIdProp.value } : {}),
        ...(remProp.ok && isNonNegativeSafeInt(remProp.value) ? { quotaRemaining: remProp.value } : {}),
      });
    }

    // 4. Consume evidence in ledger if ledger tracks evidence consumption.
    if (consumedEvidenceIds.length > 0) {
      const evCall = callOptionalSyncMethod(
        cfg.ledger,
        'consumeEvidence',
        [Object.freeze({
          worldId: request.worldId,
          campId: request.campId,
          actorId: request.actorId,
          evidenceIds: consumedEvidenceIds,
          commandId: request.commandId,
          day: context.day,
        })],
        'cost',
        'async_ledger_not_supported',
        'ledger_consume_evidence_threw',
      );
      if (!evCall.ok) return failWithRollback('cost', evCall.failure.reason, evCall.failure.error ? { error: evCall.failure.error } : null);
      if (evCall.present) {
        const evOk = inspectLedgerOk(evCall.value, 'cost', 'evidence_already_consumed');
        if (!evOk.ok) return failWithRollback('cost', evOk.failure.reason);
      }
    }

    // 5. Deduct exact inventory costs and verify removed entries & balances.
    let consumedItems = EMPTY_ARRAY;
    if (hasItemCost) {
      const removalSpecs = [];
      const expectedByItem = new Map();
      let totalRequested = 0;
      for (let i = 0; i < edge.cost.items.length; i += 1) {
        const { itemId, count } = edge.cost.items[i];
        const binding = context.itemBindings ? context.itemBindings.get(itemId) ?? null : null;
        removalSpecs.push(buildRemovalSpec(itemId, count, binding));
        expectedByItem.set(itemId, { count, binding, matcher: buildItemMatcher(itemId, binding), removed: 0 });
        totalRequested += count;
      }
      const invCommandId = `evo:${JSON.stringify([request.worldId, context.issuerId, request.commandId])}`;
      const removeOpts = { commandId: invCommandId };
      if (context.expectedInventoryRevision !== undefined) {
        removeOpts.expectedRevision = context.expectedInventoryRevision;
      }
      const rmCall = callSyncMethod(
        cfg.inventory,
        'removeItems',
        [payerActorId, removalSpecs, removeOpts],
        'cost',
        'missing_inventory_remove',
        'async_inventory_not_supported',
        'inventory_remove_threw',
      );
      if (!rmCall.ok) return failWithRollback('cost', rmCall.failure.reason, rmCall.failure.error ? { error: rmCall.failure.error } : null);
      const rmOut = rmCall.value;
      if (!rmOut || typeof rmOut !== 'object' || Array.isArray(rmOut)) {
        return failWithRollback('cost', 'invalid_inventory_result');
      }
      const okProp = readOwnData(rmOut, 'ok');
      if (!okProp.ok || okProp.value !== true) {
        const rProp = readOwnData(rmOut, 'reason');
        const cProp = readOwnData(rmOut, 'code');
        const reason = safeReason(rProp.ok ? rProp.value : (cProp.ok ? cProp.value : undefined), 'inventory_remove_rejected');
        return failWithRollback('cost', reason);
      }
      const replayProp = readOwnData(rmOut, 'idempotentReplay');
      if (replayProp.ok && replayProp.value === true) {
        return failWithRollback('cost', 'unexpected_inventory_replay');
      }
      const actorProp = readOwnData(rmOut, 'actorId');
      if (actorProp.ok && actorProp.found && actorProp.value !== payerActorId) {
        return failWithRollback('cost', 'inventory_payer_mismatch');
      }
      const entriesProp = readOwnData(rmOut, 'removedEntries');
      if (!entriesProp.ok || !Array.isArray(entriesProp.value)) {
        return failWithRollback('cost', 'invalid_inventory_result');
      }
      const normalizedRemoved = [];
      let totalRemoved = 0;
      for (let i = 0; i < entriesProp.value.length; i += 1) {
        const entry = entriesProp.value[i];
        if (!entry || typeof entry !== 'object') {
          return failWithRollback('cost', 'invalid_inventory_result');
        }
        const idProp = readOwnData(entry, 'id');
        const itemIdProp = readOwnData(entry, 'itemId');
        const qtyProp = readOwnData(entry, 'quantity');
        const instProp = readOwnData(entry, 'instanceId');
        const metaProp = readOwnData(entry, 'metadata');
        if (!idProp.ok || !itemIdProp.ok || !qtyProp.ok || !instProp.ok || !metaProp.ok) {
          return failWithRollback('cost', 'invalid_inventory_result');
        }
        const removedId = isSafeId(idProp.value) ? idProp.value : (isSafeId(itemIdProp.value) ? itemIdProp.value : null);
        if (!removedId || !isPositiveSafeInt(qtyProp.value)) {
          return failWithRollback('cost', 'invalid_inventory_result');
        }
        const expected = expectedByItem.get(removedId);
        if (!expected) {
          return failWithRollback('cost', 'unexpected_removed_item', { itemId: removedId });
        }
        const removedInstanceId = instProp.found && instProp.value !== undefined ? instProp.value : null;
        if (expected.binding) {
          if (expected.binding.instanceId && removedInstanceId !== expected.binding.instanceId) {
            return failWithRollback('cost', 'unexpected_removed_instance', { itemId: removedId });
          }
          if (expected.binding.uninstancedOnly === true && removedInstanceId !== null) {
            return failWithRollback('cost', 'unexpected_removed_instance', { itemId: removedId });
          }
          if (expected.binding.quality) {
            const q = metaProp.value && typeof metaProp.value === 'object' ? readOwnData(metaProp.value, 'quality').value : null;
            if (q !== expected.binding.quality) {
              return failWithRollback('cost', 'unexpected_removed_quality', { itemId: removedId });
            }
          }
        }
        expected.removed += qtyProp.value;
        totalRemoved += qtyProp.value;
        normalizedRemoved.push(Object.freeze({
          itemId: removedId,
          quantity: qtyProp.value,
          ...(removedInstanceId !== null ? { instanceId: removedInstanceId } : {}),
        }));
      }
      if (totalRemoved !== totalRequested) {
        return failWithRollback('cost', 'inventory_deduction_mismatch');
      }
      for (const [itemId, expected] of expectedByItem.entries()) {
        if (expected.removed !== expected.count) {
          return failWithRollback('cost', 'inventory_deduction_mismatch', { itemId });
        }
        const afterCall = callSyncMethod(
          cfg.inventory,
          'getItemCount',
          [payerActorId, expected.matcher],
          'cost',
          'missing_inventory_get_count',
          'async_inventory_not_supported',
          'inventory_read_threw',
        );
        if (!afterCall.ok) return failWithRollback('cost', afterCall.failure.reason);
        if (afterCall.value !== beforeCounts[itemId] - expected.count) {
          return failWithRollback('cost', 'inventory_balance_mismatch', { itemId });
        }
      }
      consumedItems = Object.freeze(normalizedRemoved);
    }

    // 6. Prepare & commit member change ticket.
    const nextUsedEvidence = [...new Set([
      ...(Array.isArray(member.usedEvidenceIds) ? member.usedEvidenceIds : EMPTY_ARRAY),
      ...consumedEvidenceIds,
    ])].sort(compareCodePoint);

    const nextMember = {
      actorId: request.actorId,
      campId: request.campId,
      worldId: request.worldId,
      alive: true,
      speciesId: toNode.speciesId,
      familyId: toNode.familyId ?? (hasOwn(member, 'familyId') ? member.familyId : null),
      previousSpeciesId: member.speciesId,
      previousForm: hasOwn(member, 'form') ? member.form : null,
      form: migration.form,
      tier: migration.tier,
      look: migration.look,
      lookBiomeId: migration.lookBiomeId,
      biomeId: migration.siteBiomeId,
      parts: migration.parts,
      brokenParts: migration.brokenParts,
      equippedIds: migration.equippedIds,
      unequippedIds: migration.unequippedIds,
      roleId: migration.roleId,
      tags: migration.tags,
      legacyRole: migration.legacyRole,
      titleId: requiresNaming ? request.titleId : (hasOwn(member, 'titleId') ? member.titleId : null),
      naming: namingRecord,
      residency: migration.residency,
      consumedEvidenceIds,
      usedEvidenceIds: Object.freeze(nextUsedEvidence),
      lastEvolutionDay: context.day,
      revision: request.expectedRevision + 1,
      edgeId: request.edgeId,
      commandId: request.commandId,
    };
    const preservedFields = ['hpRatio', 'memory', 'bonds', 'ownerId', 'owner', 'factionId', 'alignment', 'pos', 'position', 'domainId'];
    for (let i = 0; i < preservedFields.length; i += 1) {
      const field = preservedFields[i];
      if (hasOwn(member, field)) {
        nextMember[field] = cloneFrozenJson(member[field]);
      }
    }

    const prepCall = callSyncMethod(
      cfg.members,
      'prepareMemberChange',
      [Object.freeze({
        campId: request.campId,
        actorId: request.actorId,
        expectedRevision: request.expectedRevision,
        next: Object.freeze(nextMember),
      })],
      'member',
      'missing_members_prepare',
      'async_members_not_supported',
      'member_prepare_threw',
    );
    if (!prepCall.ok) {
      return failWithRollback('member', prepCall.failure.reason, prepCall.failure.error ? { error: prepCall.failure.error } : null);
    }
    const ticket = prepCall.value;
    if (!ticket || typeof ticket !== 'object' || Array.isArray(ticket)) {
      return failWithRollback('member', 'invalid_member_ticket');
    }
    const tOkProp = readOwnData(ticket, 'ok');
    if (!tOkProp.ok || typeof tOkProp.value !== 'boolean') {
      return failWithRollback('member', 'invalid_member_ticket');
    }
    if (tOkProp.value === false) {
      const rProp = readOwnData(ticket, 'reason');
      return failWithRollback('member', safeReason(rProp.ok ? rProp.value : undefined, 'member_prepare_rejected'));
    }
    const tCommitProp = readOwnData(ticket, 'commit');
    const tRollbackProp = readOwnData(ticket, 'rollback');
    if (tRollbackProp.ok && isSyncFunction(tRollbackProp.value)) {
      pushUndo('member', () => tRollbackProp.value.call(ticket));
    }
    if (!tCommitProp.ok || !tRollbackProp.ok) {
      return failWithRollback('member', 'invalid_member_ticket');
    }
    if (isAsyncOrGeneratorFunction(tCommitProp.value) || isAsyncOrGeneratorFunction(tRollbackProp.value)) {
      return failWithRollback('member', 'async_member_ticket_not_supported');
    }
    if (!isSyncFunction(tCommitProp.value) || !isSyncFunction(tRollbackProp.value)) {
      return failWithRollback('member', 'invalid_member_ticket');
    }

    let memberCommitOut;
    try {
      memberCommitOut = tCommitProp.value.call(ticket);
    } catch (err) {
      return failWithRollback('member', 'member_commit_threw', { error: toErrorMessage(err) });
    }
    if (isThenable(memberCommitOut)) {
      return failWithRollback('member', 'async_member_ticket_not_supported');
    }
    if (!memberCommitOut || typeof memberCommitOut !== 'object' || Array.isArray(memberCommitOut)) {
      return failWithRollback('member', 'invalid_member_commit_result');
    }
    const mcOkProp = readOwnData(memberCommitOut, 'ok');
    if (!mcOkProp.ok || mcOkProp.value !== true) {
      const rProp = readOwnData(memberCommitOut, 'reason');
      return failWithRollback('member', safeReason(rProp.ok ? rProp.value : undefined, 'member_commit_rejected'));
    }
    const mcRevProp = readOwnData(memberCommitOut, 'revision');
    const committedRevision = mcRevProp.ok && mcRevProp.found
      ? mcRevProp.value
      : request.expectedRevision + 1;
    if (!isNonNegativeSafeInt(committedRevision) || committedRevision <= request.expectedRevision) {
      return failWithRollback('member', 'invalid_committed_revision');
    }

    // 7. Record bounded receipt inside ledger savepoint.
    const finalResidency = migration.residency
      ? Object.freeze({ ...migration.residency, targetRevision: committedRevision })
      : null;

    const receipt = Object.freeze({
      version: 1,
      worldId: request.worldId,
      issuerId: context.issuerId,
      payerActorId: hasItemCost ? payerActorId : null,
      commandId: request.commandId,
      actorId: request.actorId,
      campId: request.campId,
      edgeId: request.edgeId,
      from: edge.from,
      to: edge.to,
      trigger: pre.trigger,
      day: context.day,
      previousRevision: request.expectedRevision,
      committedRevision,
      previousSpeciesId: member.speciesId,
      targetSpeciesId: toNode.speciesId,
      targetForm: migration.form,
      targetTier: migration.tier,
      look: migration.look,
      lookBiomeId: migration.lookBiomeId,
      siteBiomeId: migration.siteBiomeId,
      titleId: request.titleId,
      claimedSlotKey,
      consumedItems,
      consumedEvidenceIds,
      naming: namingRecord,
      residency: finalResidency,
    });

    const recCall = callSyncMethod(
      cfg.ledger,
      'recordReceipt',
      [Object.freeze({
        worldId: request.worldId,
        issuerId: context.issuerId,
        commandId: request.commandId,
        payloadHash,
        receipt,
      })],
      'receipt',
      'missing_ledger_record_receipt',
      'async_ledger_not_supported',
      'ledger_record_receipt_threw',
    );
    if (!recCall.ok) {
      return failWithRollback('receipt', recCall.failure.reason, recCall.failure.error ? { error: recCall.failure.error } : null);
    }
    const recOk = inspectLedgerOk(recCall.value, 'receipt', 'receipt_record_rejected');
    if (!recOk.ok) return failWithRollback('receipt', recOk.failure.reason);

    // Point of no return: member commit and ledger receipt both succeeded.
    committed = true;

    if (hasItemCost) {
      const invCs = readDataPropertyChain(cfg.inventory, 'commitSavepoint');
      if (invCs.ok && invCs.found && isSyncFunction(invCs.value)) {
        try {
          const out = invCs.value.call(cfg.inventory, invSavepoint);
          if (isThenable(out)) {
            reportPublishError(publishErrors, new Error('Inventory commitSavepoint returned thenable'), { phase: 'commit_savepoint' });
          }
        } catch (err) {
          reportPublishError(publishErrors, err, { phase: 'commit_savepoint' });
        }
      }
    }
    if (ledgerCsProp.found && isSyncFunction(ledgerCsProp.value)) {
      try {
        const out = ledgerCsProp.value.call(cfg.ledger, ledgerSavepoint);
        if (isThenable(out)) {
          reportPublishError(publishErrors, new Error('Ledger commitSavepoint returned thenable'), { phase: 'commit_savepoint' });
        }
      } catch (err) {
        reportPublishError(publishErrors, err, { phase: 'commit_savepoint' });
      }
    }

    sharedPublishSink.sort((a, b) => a.order - b.order);
    for (let i = 0; i < sharedPublishSink.length; i += 1) {
      try {
        const out = sharedPublishSink[i].run();
        if (isThenable(out)) {
          reportPublishError(publishErrors, new Error('Deferred publish returned thenable'), { phase: 'service_publish', index: i });
        }
      } catch (err) {
        reportPublishError(publishErrors, err, { phase: 'service_publish', index: i });
      }
    }

    const publishEvent = Object.freeze({
      type: 'evolution.committed',
      worldId: request.worldId,
      campId: request.campId,
      actorId: request.actorId,
      issuerId: context.issuerId,
      commandId: request.commandId,
      edgeId: request.edgeId,
      committedRevision,
      receipt,
    });
    if (cfg.onPublish !== null && cfg.onPublish !== undefined) {
      if (isAsyncOrGeneratorFunction(cfg.onPublish) || !isSyncFunction(cfg.onPublish)) {
        reportPublishError(publishErrors, new Error('onPublish must be a synchronous function'), { phase: 'publish' });
      } else {
        try {
          const out = cfg.onPublish(publishEvent);
          if (isThenable(out)) {
            reportPublishError(publishErrors, new Error('onPublish returned thenable'), { phase: 'publish' });
          }
        } catch (err) {
          reportPublishError(publishErrors, err, { phase: 'publish' });
        }
      }
    }

    const presKey = actorPresentationKey(request.worldId, request.campId, request.actorId);
    const presentationPayload = Object.freeze({
      worldId: request.worldId,
      campId: request.campId,
      actorId: request.actorId,
      edgeId: request.edgeId,
      commandId: request.commandId,
      committedRevision,
      look: migration.look,
      lookBiomeId: migration.lookBiomeId,
      siteBiomeId: migration.siteBiomeId,
      receipt,
    });
    const presentation = invokePresentation(presKey, presentationPayload);

    return Object.freeze({
      ok: true,
      idempotentReplay: false,
      receipt,
      committedRevision,
      consumedItems,
      consumedEvidenceIds,
      naming: namingRecord,
      residency: finalResidency,
      presentation,
      ...(publishErrors.length > 0 ? { publishErrors: Object.freeze(publishErrors) } : {}),
    });
  }

  function preview(request, context) {
    if (busy) return makeFailure('validate', 'reentrant_call');
    busy = true;
    try {
      return executePreview(request, context);
    } finally {
      busy = false;
    }
  }

  function commit(request, context) {
    if (busy) return makeFailure('validate', 'reentrant_call');
    busy = true;
    try {
      return executeCommit(request, context);
    } finally {
      busy = false;
    }
  }

  function parsePresentationTarget(target) {
    const rec = inspectRecord(target);
    if (!rec.ok) return null;
    if (!checkRecordKeys(rec.keys, PRESENTATION_KEY_FIELDS, new Set(PRESENTATION_KEY_FIELDS)).ok) return null;
    if (!isNonEmptyString(target.worldId) || !isNonEmptyString(target.campId) || !isNonEmptyString(target.actorId)) {
      return null;
    }
    return target;
  }

  function retryPresentation(target) {
    if (busy) return makeFailure('presentation', 'reentrant_call');
    if (disposed) return makeFailure('presentation', 'disposed');
    const parsed = parsePresentationTarget(target);
    if (!parsed) return makeFailure('presentation', 'invalid_presentation_target');
    if (cfg.boundWorldId !== null && parsed.worldId !== cfg.boundWorldId) {
      return makeFailure('presentation', 'world_mismatch');
    }
    if (!cfg.onPresentation) return makeFailure('presentation', 'missing_presentation_hook');
    const key = actorPresentationKey(parsed.worldId, parsed.campId, parsed.actorId);
    const entry = presentationStates.get(key);
    if (!entry || !entry.lastPayload) {
      return makeFailure('presentation', 'no_pending_presentation');
    }
    busy = true;
    try {
      const presentation = invokePresentation(key, entry.lastPayload);
      return Object.freeze({ ok: true, presentation });
    } finally {
      busy = false;
    }
  }

  function getPresentationState(target) {
    const parsed = parsePresentationTarget(target);
    if (!parsed) return null;
    const key = actorPresentationKey(parsed.worldId, parsed.campId, parsed.actorId);
    const entry = presentationStates.get(key);
    if (!entry) return null;
    return Object.freeze({
      generation: entry.generation,
      status: entry.status,
      retryable: entry.retryable,
      lastError: entry.lastError,
    });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const entry of presentationStates.values()) {
      if (entry.activeHandle) {
        releaseVisualHandle(entry.activeHandle);
        entry.activeHandle = null;
      }
    }
    presentationStates.clear();
  }

  return Object.freeze({
    preview,
    commit,
    retryPresentation,
    getPresentationState,
    dispose,
  });
}
