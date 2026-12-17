/**
 * @file src/app/ResidentTradePort.js
 * Host-authoritative private resident quote issuance and atomic two-phase
 * personal trade settlement port (Turn 23 WP-23AJ,
 * `docs/TURN23_WORLD_MODEL_PLAN.md` sections 1, 3.1, and 3.2).
 *
 * Guarantees:
 * - Zero mutable module state, zero timers, zero randomness, zero DOM/Three.js
 *   or Node-only dependencies, and zero static circular imports.
 * - Strict own enumerable data descriptor inspection on external plain records
 *   (never invokes getters or reads inherited properties); rejects custom
 *   prototypes, symbol keys, non-enumerable properties, dangerous keys
 *   (`__proto__`, `constructor`, `prototype`), cycles, sparse or expando
 *   arrays, async/generator hooks, Promises/thenables, implicit numeric
 *   coercions, and override/bypass fields.
 * - Reuses existing currency precision (`gpToCp`, `cpToGp`, `CP_PER_GP = 100`,
 *   `CURRENCY_UNIT`, `CURRENCY_MINOR_UNIT` from `EconomyLedger.js`), canonical
 *   intent parsing (`readResidentIntent` from `ResidentProtocol.js`), typed
 *   identity checks (`parseIdentityId` from `IdentityIds.js`), and canonical
 *   interaction range (`RESIDENT_INTERACT_RANGE_M` from `ResidentAuthority.js`).
 * - Private quotes never reserve or fabricate stock, inventory containers, or
 *   ledger accounts, and bind strictly to `(worldId, roomId, epoch, actorId,
 *   buyerId, sellerId, npcId, side, itemId, instanceId?, quantity,
 *   unitPriceCp, totalCostCp, inventoryRevision, ledgerRevision,
 *   spatialRevision, priceRevision?, npcRevision, bindingEpoch, domainId,
 *   floorId, issuedAtSec, expiresAtSec)`.
 * - Regional markets stay on their original entry; this port settles personal
 *   NPC trades only.
 * - Synchronous two-phase `prepare()` returning `{ ok: true, commit, rollback,
 *   abort, privateResult, ... }` compatible with `ResidentAuthority.js`:
 *   - All fallible checks (scope, actor/NPC binding, expiry/clock regression,
 *     revisions, live stock/instance, live price, quota, authorization, and a
 *     fully rolled-back, event-suppressed dry-run across `TransactionCoordinator`
 *     for slot/weight capacity and funds) run before `commit()`.
 *   - `commit()` is single-use, re-verifies liveness/scope/expiry/revisions/
 *     stock/price/quota/authorization, and executes across a shared savepoint
 *     spanning `economyLedger`, `inventoryService`, `transactionCoordinator`
 *     (with `includeDependencies: false`), and optional `affinityService`.
 *   - Any failure in `executeTrade` or post-trade `affinityService` write rolls
 *     back every acquired savepoint in strict LIFO order (`affinity` ->
 *     `coordinator` -> `inventory` -> `ledger`), discards deferred domain
 *     events, and reports any `cleanupErrors` alongside the original failure.
 *   - Any missing or non-reversible service (lacking synchronous
 *     `createSavepoint` and `rollbackToSavepoint`, including a mutating or
 *     unwrapped `affinityService` without savepoints) disables trading via a
 *     fail-closed handle.
 *   - `dispose()` automatically aborts pending prepared transactions in LIFO
 *     order, clears internal quote/replay maps, preserves committed facts, and
 *     never disposes borrowed domain services.
 * - `TransactionCoordinator` and `EconomyLedger` receive an injective scoped
 *   command key derived from `(worldId, roomId, epoch, actorId, commandId)` so
 *   distinct actors or room epochs cannot collide on the same raw `commandId`.
 *
 * Named exports:
 * - `createResidentTradePort`: constructs the revocable narrow host trade port
 *   `{ quote, prepare, invalidate, dispose, canTrade }` (`canTrade` is the
 *   optional live predicate consumed by `ResidentAuthority.js:1379,2040`).
 *   Planned downstream consumer: `WP-23AW` (`src/app/RoomResidentBinding.js`),
 *   which passes the handle into `ResidentInteractions.bindRoomAuthority`.
 */

import { parseIdentityId } from '../core/IdentityIds.js';
import {
  CP_PER_GP,
  CURRENCY_MINOR_UNIT,
  CURRENCY_UNIT,
  cpToGp,
  gpToCp,
} from '../domain/economy/EconomyLedger.js';
import { readResidentIntent } from '../network/routes/ResidentProtocol.js';
import { RESIDENT_INTERACT_RANGE_M } from './ResidentAuthority.js';

const DEFAULT_QUOTE_TTL_SEC = 60;
const MAX_QUOTE_TTL_SEC = 86400;
const DEFAULT_MAX_QUOTES = 128;
const MAX_QUOTES_CEILING = 1024;
const DEFAULT_MAX_EXECUTED = 256;
const MAX_EXECUTED_CEILING = 4096;
const DEFAULT_MAX_PENDING = 64;
const MAX_PENDING_CEILING = 1024;
const MAX_TRADE_QUANTITY = 9999;
const MAX_ID_LENGTH = 256;
const MAX_RECORD_KEYS = 64;
const MAX_OFFERS_SCAN = 512;
const MAX_INVENTORY_SCAN = 2048;
const MAX_COORD_M = 1e7;

const TOKEN_ID_RE = /^[^\s\u0000-\u001f\u007f-\u009f]+$/;
const HEX64_RE = /^[0-9a-f]{64}$/;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const RESERVED_ACTOR_PREFIXES = ['port/', 'system/'];
const FORBIDDEN_IDENTITY_PREFIXES = ['pass_', 'prof_', 'peer_'];

const FORBIDDEN_NPC_IDENTITY_KINDS = new Set([
  'profile',
  'passport',
  'peer',
  'world',
  'room',
  'instance',
]);
const FORBIDDEN_ACTOR_IDENTITY_KINDS = new Set([
  'profile',
  'passport',
  'world',
  'room',
  'instance',
]);
const FORBIDDEN_OVERRIDE_KEYS = new Set([
  'bypass',
  'skipChecks',
  'skipRange',
  'skipSight',
  'skipProtection',
  'skipRollback',
  'skipSavepoint',
  'ignoreRange',
  'ignoreRevision',
  'ignoreExpiry',
  'ignorePrice',
  'ignoreCapacity',
  'force',
  'override',
  'allowSolo',
  'fakeSolo',
  'solo',
  'authorized',
  'authoritative',
  'approved',
  'trusted',
  'admin',
  'grant',
  'allow',
  'sudo',
  'godMode',
]);

const VALID_TRADE_SIDES = new Set(['buy', 'sell']);
const VALID_OFFER_SIDES = new Set(['buy', 'sell', 'both']);

const ALLOWED_SERVICES_KEYS = new Set([
  'worldId',
  'roomId',
  'epoch',
  'scope',
  'getRoomScope',
  'transactionCoordinator',
  'economyLedger',
  'inventoryService',
  'affinityService',
  'priceFor',
  'resolveNpc',
  'canTrade',
  'authorizeTrade',
  'isTradeRefused',
  'checkQuota',
  'maxTradeTotalCp',
  'clock',
  'getSpatialRevision',
  'getPriceRevision',
  'quoteTtlSec',
  'maxQuotes',
  'maxExecutedQuotes',
  'maxPendingPrepared',
  'maxRangeM',
  'onPublishError',
  'onDispose',
]);

const ALLOWED_SCOPE_KEYS = new Set(['worldId', 'roomId', 'epoch']);

const ALLOWED_CTX_KEYS = new Set([
  'commandId',
  'scope',
  'actor',
  'npcId',
  'residentId',
  'inventoryId',
  'intent',
  'intentDigest',
  'eligibility',
  'npc',
  'tick',
  'gameSec',
  'nowMs',
]);

const ALLOWED_ACTOR_KEYS = new Set([
  'actorId',
  'peerId',
  'domainId',
  'floorId',
  'position',
]);

const ALLOWED_INVALIDATE_KEYS = new Set([
  'quoteId',
  'actorId',
  'npcId',
  'sellerId',
  'buyerId',
  'itemId',
  'worldId',
  'roomId',
  'epoch',
  'scope',
  'nowSec',
  'beforeGameSec',
  'expiredOnly',
  'reason',
]);

const ALLOWED_PRICE_KEYS = new Set([
  'unitPriceCp',
  'priceCp',
  'unitPriceGp',
  'priceGp',
  'side',
]);

const ALLOWED_OFFER_KEYS = new Set([
  'itemId',
  'instanceId',
  'unitPriceCp',
  'priceCp',
  'unitPriceGp',
  'priceGp',
  'side',
]);

const MUTATING_AFFINITY_METHODS = [
  'recordTrade',
  'applyTrade',
  'recordPlayerInteractionDeed',
  'recordDeed',
  'adjustAffinity',
  'updateAffinity',
  'setAffinity',
  'recordInteraction',
];

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const cleanZero = value => (value === 0 ? 0 : value);
const isFiniteNum = value => typeof value === 'number' && Number.isFinite(value);
const isSafeInt = value => typeof value === 'number' && Number.isSafeInteger(value);
const isNonNegSafeInt = value => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const isPosSafeInt = value => typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
const isNonNegFinite = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isFiniteCoord = value => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= MAX_COORD_M;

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

function isAsyncOrGeneratorFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag === '[object AsyncFunction]'
    || tag === '[object GeneratorFunction]'
    || tag === '[object AsyncGeneratorFunction]'
  );
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return false;
  }
  let cursor = value;
  let depth = 0;
  while (cursor !== null && depth < 16) {
    const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
    if (desc) {
      if (!hasOwn(desc, 'value')) return true;
      return typeof desc.value === 'function';
    }
    cursor = Object.getPrototypeOf(cursor);
    depth += 1;
  }
  return false;
}

function hasAnyPrefix(value, prefixes) {
  for (let i = 0; i < prefixes.length; i += 1) {
    if (value.startsWith(prefixes[i])) return true;
  }
  return false;
}

function isWellFormedString(value) {
  return typeof value.isWellFormed !== 'function' || value.isWellFormed();
}

function isCanonicalId(value, maxLen = MAX_ID_LENGTH) {
  return (
    typeof value === 'string'
    && value.length >= 1
    && value.length <= maxLen
    && !DANGEROUS_KEYS.has(value)
    && isWellFormedString(value)
    && TOKEN_ID_RE.test(value)
  );
}

function isValidWorldId(value) {
  if (!isCanonicalId(value) || value.includes('::') || value.includes('|')) return false;
  if (hasAnyPrefix(value, FORBIDDEN_IDENTITY_PREFIXES)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'world';
}

function isValidRoomId(value) {
  if (!isCanonicalId(value)) return false;
  if (hasAnyPrefix(value, FORBIDDEN_IDENTITY_PREFIXES)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'room';
}

function isValidNpcId(value) {
  if (!isCanonicalId(value)) return false;
  if (hasAnyPrefix(value, RESERVED_ACTOR_PREFIXES)) return false;
  if (hasAnyPrefix(value, FORBIDDEN_IDENTITY_PREFIXES)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || !FORBIDDEN_NPC_IDENTITY_KINDS.has(parsed.kind);
}

function isValidActorId(value) {
  if (!isCanonicalId(value)) return false;
  if (hasAnyPrefix(value, RESERVED_ACTOR_PREFIXES)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || !FORBIDDEN_ACTOR_IDENTITY_KINDS.has(parsed.kind);
}

function isValidInventoryId(value) {
  if (!isCanonicalId(value)) return false;
  if (hasAnyPrefix(value, RESERVED_ACTOR_PREFIXES)) return false;
  if (hasAnyPrefix(value, FORBIDDEN_IDENTITY_PREFIXES)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || !FORBIDDEN_NPC_IDENTITY_KINDS.has(parsed.kind);
}

function toErrorMessage(err) {
  if (err instanceof Error && typeof err.message === 'string' && err.message.trim().length > 0) {
    return err.message.trim().slice(0, 256);
  }
  if (typeof err === 'string' && err.trim().length > 0) {
    return err.trim().slice(0, 256);
  }
  return 'unexpected_error';
}

function fail(code, reason, reasonZh, extra = null) {
  if (extra) {
    return Object.freeze({ ok: false, code, reason, reasonZh, ...extra });
  }
  return Object.freeze({ ok: false, code, reason, reasonZh });
}

function makeFrozenRecord(entries) {
  entries.sort((a, b) => compareCodePoint(a[0], b[0]));
  const out = {};
  for (let i = 0; i < entries.length; i += 1) {
    Object.defineProperty(out, entries[i][0], {
      value: entries[i][1],
      enumerable: true,
      writable: false,
      configurable: false,
    });
  }
  return Object.freeze(out);
}

function hasDangerousOwnKey(obj) {
  if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return false;
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    if (typeof keys[i] === 'string' && DANGEROUS_KEYS.has(keys[i])) return true;
  }
  return false;
}

function hasOwnAccessorKey(obj, name) {
  if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return false;
  const desc = Object.getOwnPropertyDescriptor(obj, name);
  return Boolean(desc && !hasOwn(desc, 'value'));
}

function scanPlainRecord(value, invalidReason, maxKeys = MAX_RECORD_KEYS, ancestors = null) {
  if (value !== null && typeof value === 'object' && ancestors && ancestors.has(value)) {
    return { ok: false, reason: 'cyclic_input' };
  }
  if (isThenable(value)) return { ok: false, reason: 'async_input_unsupported' };
  if (!isPlainRecord(value)) return { ok: false, reason: invalidReason };
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return { ok: false, reason: 'object_too_large' };
  const out = Object.create(null);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return { ok: false, reason: 'invalid_field_key' };
    if (DANGEROUS_KEYS.has(key)) return { ok: false, reason: 'dangerous_property' };
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc) return { ok: false, reason: invalidReason };
    if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
    if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
    out[key] = desc.value;
  }
  return { ok: true, value: out, keys };
}

function readDenseArray(value, maxLen, invalidReason, tooLongReason, ancestors = null) {
  if (value !== null && typeof value === 'object' && ancestors && ancestors.has(value)) {
    return { ok: false, reason: 'cyclic_input' };
  }
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    return { ok: false, reason: invalidReason };
  }
  if (value.length > maxLen) return { ok: false, reason: tooLongReason };
  const ownKeys = Reflect.ownKeys(value);
  for (let i = 0; i < ownKeys.length; i += 1) {
    const key = ownKeys[i];
    if (typeof key !== 'string') return { ok: false, reason: 'invalid_field_key' };
    if (DANGEROUS_KEYS.has(key)) return { ok: false, reason: 'dangerous_property' };
  }
  const out = new Array(value.length);
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc) return { ok: false, reason: 'sparse_array' };
    if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
    if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
    out[i] = desc.value;
  }
  if (ownKeys.length !== value.length + 1) return { ok: false, reason: invalidReason };
  return { ok: true, value: out };
}

function readOwnData(obj, key) {
  if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) {
    return { ok: true, found: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!hasOwn(desc, 'value')) return { ok: false, found: true, value: undefined, reason: 'accessor_property' };
  if (!desc.enumerable) return { ok: false, found: true, value: undefined, reason: 'non_enumerable_property' };
  return { ok: true, found: true, value: desc.value };
}

function readServiceMethod(service, name) {
  if (!service || (typeof service !== 'object' && typeof service !== 'function')) {
    return { ok: true, present: false, fn: null };
  }
  let cursor = service;
  let depth = 0;
  while (cursor !== null && depth < 16) {
    const desc = Object.getOwnPropertyDescriptor(cursor, name);
    if (desc) {
      if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
      if (desc.value === undefined) return { ok: true, present: false, fn: null };
      if (typeof desc.value !== 'function') return { ok: false, reason: 'invalid_service_method' };
      if (isAsyncOrGeneratorFunction(desc.value)) return { ok: false, reason: 'async_hook_unsupported' };
      return { ok: true, present: true, fn: desc.value.bind(service) };
    }
    cursor = Object.getPrototypeOf(cursor);
    depth += 1;
  }
  return { ok: true, present: false, fn: null };
}

function readServiceMemberRef(service, name) {
  if (!service || typeof service !== 'object') return { ok: true, present: false, value: undefined };
  if (hasOwnAccessorKey(service, name)) return { ok: false, reason: 'accessor_property' };
  const ownDesc = Object.getOwnPropertyDescriptor(service, name);
  if (ownDesc) {
    if (!ownDesc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
    return { ok: true, present: ownDesc.value !== undefined, value: ownDesc.value };
  }
  let cursor = Object.getPrototypeOf(service);
  let depth = 0;
  while (cursor !== null && cursor !== Object.prototype && depth < 16) {
    const desc = Object.getOwnPropertyDescriptor(cursor, name);
    if (desc) {
      if (hasOwn(desc, 'value')) {
        return { ok: true, present: desc.value !== undefined, value: desc.value };
      }
      if (typeof desc.get === 'function') {
        try {
          const val = desc.get.call(service);
          return { ok: true, present: val !== undefined, value: val };
        } catch {
          return { ok: false, reason: 'invalid_service' };
        }
      }
      return { ok: false, reason: 'accessor_property' };
    }
    cursor = Object.getPrototypeOf(cursor);
    depth += 1;
  }
  return { ok: true, present: false, value: undefined };
}

function isServiceDisposed(service) {
  const ref = readServiceMemberRef(service, 'disposed');
  if (!ref.ok) return true;
  return ref.present && ref.value === true;
}

function checkAllowedKeys(keys, allowedSet, classifyUnknown) {
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!allowedSet.has(key)) {
      return classifyUnknown(key);
    }
  }
  return null;
}

function readScopeRecord(raw, ancestors, requireAll = true) {
  const rec = scanPlainRecord(raw, 'invalid_scope', 8, ancestors);
  if (!rec.ok) return rec;
  const bad = checkAllowedKeys(rec.keys, ALLOWED_SCOPE_KEYS, key =>
    (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_field'));
  if (bad) return { ok: false, reason: bad };
  const v = rec.value;
  const out = Object.create(null);
  if (hasOwn(v, 'worldId')) {
    if (!isValidWorldId(v.worldId)) return { ok: false, reason: 'invalid_world_id' };
    out.worldId = v.worldId;
  } else if (requireAll) {
    return { ok: false, reason: 'missing_scope_field' };
  }
  if (hasOwn(v, 'roomId')) {
    if (!isValidRoomId(v.roomId)) return { ok: false, reason: 'invalid_room_id' };
    out.roomId = v.roomId;
  } else if (requireAll) {
    return { ok: false, reason: 'missing_scope_field' };
  }
  if (hasOwn(v, 'epoch')) {
    if (!isCanonicalId(v.epoch)) return { ok: false, reason: 'invalid_epoch' };
    out.epoch = v.epoch;
  } else if (requireAll) {
    return { ok: false, reason: 'missing_scope_field' };
  }
  if (!requireAll) {
    return { ok: true, value: out };
  }
  return {
    ok: true,
    value: makeFrozenRecord([
      ['epoch', out.epoch],
      ['roomId', out.roomId],
      ['worldId', out.worldId],
    ]),
  };
}

function readPositionStrict(raw, ancestors) {
  const rec = scanPlainRecord(raw, 'invalid_position', 8, ancestors);
  if (!rec.ok) return rec;
  for (let i = 0; i < rec.keys.length; i += 1) {
    const k = rec.keys[i];
    if (k !== 'x' && k !== 'y' && k !== 'z') return { ok: false, reason: 'invalid_position' };
  }
  const v = rec.value;
  if (!hasOwn(v, 'x') || !hasOwn(v, 'z')) return { ok: false, reason: 'invalid_position' };
  const y = hasOwn(v, 'y') ? v.y : 0;
  if (!isFiniteCoord(v.x) || !isFiniteCoord(y) || !isFiniteCoord(v.z)) {
    return { ok: false, reason: 'invalid_position' };
  }
  return {
    ok: true,
    value: makeFrozenRecord([
      ['x', cleanZero(v.x)],
      ['y', cleanZero(y)],
      ['z', cleanZero(v.z)],
    ]),
  };
}

function parseOfferPriceCp(raw, requestedSide, allowedKeys = ALLOWED_PRICE_KEYS, defaultSide = null) {
  if (raw === null || raw === undefined) return { ok: true, present: false, cp: null };
  const rec = scanPlainRecord(raw, 'invalid_price', 16);
  if (!rec.ok) return { ok: false, reason: rec.reason };
  const bad = checkAllowedKeys(rec.keys, allowedKeys, () => 'invalid_price');
  if (bad) return { ok: false, reason: bad };
  const v = rec.value;
  for (let i = 0; i < rec.keys.length; i += 1) {
    if (v[rec.keys[i]] === undefined) return { ok: false, reason: 'invalid_price' };
  }
  let offerSide = defaultSide;
  if (hasOwn(v, 'side')) {
    if (typeof v.side !== 'string' || !VALID_OFFER_SIDES.has(v.side)) {
      return { ok: false, reason: 'invalid_price' };
    }
    offerSide = v.side;
  }
  if (requestedSide !== null && offerSide !== null && offerSide !== 'both' && offerSide !== requestedSide) {
    return { ok: true, present: false, cp: null };
  }
  const hasUnitCp = hasOwn(v, 'unitPriceCp');
  const hasPriceCp = hasOwn(v, 'priceCp');
  const hasUnitGp = hasOwn(v, 'unitPriceGp');
  const hasPriceGp = hasOwn(v, 'priceGp');
  if (!hasUnitCp && !hasPriceCp && !hasUnitGp && !hasPriceGp) {
    return { ok: false, reason: 'invalid_price' };
  }
  let cp = null;
  if (hasUnitCp) {
    if (!isPosSafeInt(v.unitPriceCp)) return { ok: false, reason: 'invalid_price' };
    cp = v.unitPriceCp;
  }
  if (hasPriceCp) {
    if (!isPosSafeInt(v.priceCp)) return { ok: false, reason: 'invalid_price' };
    if (cp !== null && cp !== v.priceCp) return { ok: false, reason: 'price_mismatch' };
    cp = v.priceCp;
  }
  let gpVal = null;
  if (hasUnitGp) {
    if (typeof v.unitPriceGp !== 'number') return { ok: false, reason: 'invalid_price' };
    gpVal = v.unitPriceGp;
  }
  if (hasPriceGp) {
    if (typeof v.priceGp !== 'number') return { ok: false, reason: 'invalid_price' };
    if (gpVal !== null && gpVal !== v.priceGp) return { ok: false, reason: 'price_mismatch' };
    gpVal = v.priceGp;
  }
  if (gpVal !== null) {
    const conv = gpToCp(gpVal);
    if (conv === null) return { ok: false, reason: 'invalid_price_precision' };
    if (conv <= 0) return { ok: false, reason: 'invalid_price' };
    if (cp !== null && cp !== conv) return { ok: false, reason: 'price_mismatch' };
    cp = conv;
  }
  if (!isPosSafeInt(cp)) return { ok: false, reason: 'invalid_price' };
  return { ok: true, present: true, cp };
}

function makeScopedCommandId(scope, actorId, commandId) {
  return `rt|${encodeURIComponent(scope.worldId)}|${encodeURIComponent(scope.roomId)}|${encodeURIComponent(scope.epoch)}|${encodeURIComponent(actorId)}|${encodeURIComponent(commandId)}`;
}

function makeQuoteId(scope, npcId, seq) {
  const candidate = `quote/${scope.epoch}/${npcId}/${seq}`;
  if (candidate.length <= MAX_ID_LENGTH && isCanonicalId(candidate)) {
    return candidate;
  }
  return `quote/${seq}`;
}

function parseReversibleService(raw, label, requiredMethods, optionalMethods = []) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
    return { ok: false, code: 'INVALID_SERVICES', reason: `invalid_${label}` };
  }
  const createSp = readServiceMethod(raw, 'createSavepoint');
  if (!createSp.ok) return { ok: false, code: 'INVALID_SERVICES', reason: createSp.reason };
  const rollbackSp = readServiceMethod(raw, 'rollbackToSavepoint');
  if (!rollbackSp.ok) return { ok: false, code: 'INVALID_SERVICES', reason: rollbackSp.reason };
  const commitSp = readServiceMethod(raw, 'commitSavepoint');
  if (!commitSp.ok) return { ok: false, code: 'INVALID_SERVICES', reason: commitSp.reason };
  if (!createSp.present || !rollbackSp.present) {
    return { ok: false, code: 'NO_ROLLBACK_CAPABILITY', reason: 'service_missing_savepoint' };
  }
  const bound = {
    raw,
    name: label,
    createSavepoint: createSp.fn,
    rollbackToSavepoint: rollbackSp.fn,
    commitSavepoint: commitSp.fn,
  };
  for (let i = 0; i < requiredMethods.length; i += 1) {
    const name = requiredMethods[i];
    const res = readServiceMethod(raw, name);
    if (!res.ok) return { ok: false, code: 'INVALID_SERVICES', reason: res.reason };
    if (!res.present) {
      return { ok: false, code: 'INVALID_SERVICES', reason: `missing_${label}_${name}` };
    }
    bound[name] = res.fn;
  }
  for (let i = 0; i < optionalMethods.length; i += 1) {
    const name = optionalMethods[i];
    const res = readServiceMethod(raw, name);
    if (!res.ok) return { ok: false, code: 'INVALID_SERVICES', reason: res.reason };
    bound[name] = res.fn;
  }
  return { ok: true, value: bound };
}

function parseClock(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw === 'function') {
    if (isAsyncOrGeneratorFunction(raw)) return { ok: false, reason: 'async_hook_unsupported' };
    return { ok: true, value: Object.freeze({ now: raw, getGameSec: null }) };
  }
  if (typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
    return { ok: false, reason: 'invalid_clock' };
  }
  const nowRes = readServiceMethod(raw, 'now');
  const secRes = readServiceMethod(raw, 'getGameSec');
  if (!nowRes.ok) return { ok: false, reason: nowRes.reason };
  if (!secRes.ok) return { ok: false, reason: secRes.reason };
  if (!nowRes.present && !secRes.present) return { ok: false, reason: 'invalid_clock' };
  return {
    ok: true,
    value: Object.freeze({ now: nowRes.fn, getGameSec: secRes.fn }),
  };
}

function parseSyncHook(raw, invalidReason) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== 'function') return { ok: false, reason: invalidReason };
  if (isAsyncOrGeneratorFunction(raw)) return { ok: false, reason: 'async_hook_unsupported' };
  return { ok: true, value: raw };
}

function parseBoundedInt(v, key, fallback, min, max, invalidReason) {
  if (!hasOwn(v, key) || v[key] === undefined) return { ok: true, value: fallback };
  if (!isSafeInt(v[key]) || v[key] < min || v[key] > max) {
    return { ok: false, reason: invalidReason };
  }
  return { ok: true, value: v[key] };
}

function parseServices(services) {
  const scanned = scanPlainRecord(services, 'invalid_services', 48);
  if (!scanned.ok) return { ok: false, code: 'INVALID_SERVICES', reason: scanned.reason };
  const v = scanned.value;
  if (v.authority === 'guest' || v.authority === 'client'
      || v.role === 'guest' || v.role === 'client' || v.isHost === false) {
    return { ok: false, code: 'GUEST_AUTHORITY', reason: 'guest_authority_forbidden' };
  }
  const bad = checkAllowedKeys(scanned.keys, ALLOWED_SERVICES_KEYS, key =>
    (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_service'));
  if (bad) return { ok: false, code: 'INVALID_SERVICES', reason: bad };

  let boundWorldId = null;
  let boundRoomId = null;
  let boundEpoch = null;
  if (hasOwn(v, 'scope') && v.scope !== undefined && v.scope !== null) {
    const scRes = readScopeRecord(v.scope, new WeakSet([services]), false);
    if (!scRes.ok) return { ok: false, code: 'INVALID_SERVICES', reason: scRes.reason };
    boundWorldId = scRes.value.worldId ?? null;
    boundRoomId = scRes.value.roomId ?? null;
    boundEpoch = scRes.value.epoch ?? null;
  }
  if (hasOwn(v, 'worldId') && v.worldId !== undefined && v.worldId !== null) {
    if (!isValidWorldId(v.worldId)) return { ok: false, code: 'INVALID_SERVICES', reason: 'invalid_world_id' };
    if (boundWorldId !== null && boundWorldId !== v.worldId) {
      return { ok: false, code: 'INVALID_SERVICES', reason: 'scope_conflict' };
    }
    boundWorldId = v.worldId;
  }
  if (hasOwn(v, 'roomId') && v.roomId !== undefined && v.roomId !== null) {
    if (!isValidRoomId(v.roomId)) return { ok: false, code: 'INVALID_SERVICES', reason: 'invalid_room_id' };
    if (boundRoomId !== null && boundRoomId !== v.roomId) {
      return { ok: false, code: 'INVALID_SERVICES', reason: 'scope_conflict' };
    }
    boundRoomId = v.roomId;
  }
  if (hasOwn(v, 'epoch') && v.epoch !== undefined && v.epoch !== null) {
    if (!isCanonicalId(v.epoch)) return { ok: false, code: 'INVALID_SERVICES', reason: 'invalid_epoch' };
    if (boundEpoch !== null && boundEpoch !== v.epoch) {
      return { ok: false, code: 'INVALID_SERVICES', reason: 'scope_conflict' };
    }
    boundEpoch = v.epoch;
  }

  const ledgerRes = parseReversibleService(
    v.economyLedger,
    'economy_ledger',
    ['hasAccount', 'getBalanceCp', 'getRevision'],
  );
  if (!ledgerRes.ok) return ledgerRes;

  const invRes = parseReversibleService(
    v.inventoryService,
    'inventory_service',
    ['hasActor', 'getInventory', 'getItemCount', 'getRevision'],
    ['getEntryByInstanceId'],
  );
  if (!invRes.ok) return invRes;

  const coordRes = parseReversibleService(
    v.transactionCoordinator,
    'transaction_coordinator',
    ['executeTrade'],
  );
  if (!coordRes.ok) return coordRes;

  const coordLedgerRef = readServiceMemberRef(v.transactionCoordinator, 'ledger');
  if (!coordLedgerRef.ok) return { ok: false, code: 'INVALID_SERVICES', reason: coordLedgerRef.reason };
  if (coordLedgerRef.present && coordLedgerRef.value !== v.economyLedger) {
    return { ok: false, code: 'INVALID_SERVICES', reason: 'coordinator_ledger_mismatch' };
  }
  const coordInvRef = readServiceMemberRef(v.transactionCoordinator, 'inventory');
  if (!coordInvRef.ok) return { ok: false, code: 'INVALID_SERVICES', reason: coordInvRef.reason };
  if (coordInvRef.present && coordInvRef.value !== v.inventoryService) {
    return { ok: false, code: 'INVALID_SERVICES', reason: 'coordinator_inventory_mismatch' };
  }

  let affinity = null;
  if (hasOwn(v, 'affinityService') && v.affinityService !== undefined && v.affinityService !== null) {
    const rawAff = v.affinityService;
    if (typeof rawAff !== 'object' || Array.isArray(rawAff) || isThenable(rawAff) || hasDangerousOwnKey(rawAff)) {
      return { ok: false, code: 'INVALID_SERVICES', reason: 'invalid_affinity_service' };
    }
    for (let i = 0; i < MUTATING_AFFINITY_METHODS.length; i += 1) {
      const m = readServiceMethod(rawAff, MUTATING_AFFINITY_METHODS[i]);
      if (!m.ok) return { ok: false, code: 'INVALID_SERVICES', reason: m.reason };
    }
    const affRes = parseReversibleService(
      rawAff,
      'affinity_service',
      [],
      [
        'recordTrade',
        'applyTrade',
        'isTradeRefused',
        'evaluateTrustedTradeAndRoutineShift',
        'evaluateObservableBehaviorProfile',
        'getRevision',
      ],
    );
    if (!affRes.ok) return affRes;
    const writeFn = affRes.value.recordTrade ?? affRes.value.applyTrade ?? null;
    if (affRes.value.recordTrade && affRes.value.applyTrade) {
      return { ok: false, code: 'INVALID_SERVICES', reason: 'ambiguous_affinity_writer' };
    }
    affinity = Object.freeze({
      ...affRes.value,
      writeTrade: writeFn,
      isMutating: writeFn !== null,
    });
  }

  const getRoomScope = parseSyncHook(v.getRoomScope, 'invalid_get_room_scope');
  if (!getRoomScope.ok) return { ok: false, code: 'INVALID_SERVICES', reason: getRoomScope.reason };
  const priceFor = parseSyncHook(v.priceFor, 'invalid_price_for');
  if (!priceFor.ok) return { ok: false, code: 'INVALID_SERVICES', reason: priceFor.reason };
  const resolveNpc = parseSyncHook(v.resolveNpc, 'invalid_resolve_npc');
  if (!resolveNpc.ok) return { ok: false, code: 'INVALID_SERVICES', reason: resolveNpc.reason };
  const canTrade = parseSyncHook(v.canTrade, 'invalid_can_trade');
  if (!canTrade.ok) return { ok: false, code: 'INVALID_SERVICES', reason: canTrade.reason };
  const authorizeTrade = parseSyncHook(v.authorizeTrade, 'invalid_authorize_trade');
  if (!authorizeTrade.ok) return { ok: false, code: 'INVALID_SERVICES', reason: authorizeTrade.reason };
  const isTradeRefused = parseSyncHook(v.isTradeRefused, 'invalid_is_trade_refused');
  if (!isTradeRefused.ok) return { ok: false, code: 'INVALID_SERVICES', reason: isTradeRefused.reason };
  const checkQuota = parseSyncHook(v.checkQuota, 'invalid_check_quota');
  if (!checkQuota.ok) return { ok: false, code: 'INVALID_SERVICES', reason: checkQuota.reason };
  const getSpatialRevision = parseSyncHook(v.getSpatialRevision, 'invalid_get_spatial_revision');
  if (!getSpatialRevision.ok) return { ok: false, code: 'INVALID_SERVICES', reason: getSpatialRevision.reason };
  const getPriceRevision = parseSyncHook(v.getPriceRevision, 'invalid_get_price_revision');
  if (!getPriceRevision.ok) return { ok: false, code: 'INVALID_SERVICES', reason: getPriceRevision.reason };
  const onPublishError = parseSyncHook(v.onPublishError, 'invalid_on_publish_error');
  if (!onPublishError.ok) return { ok: false, code: 'INVALID_SERVICES', reason: onPublishError.reason };
  const onDispose = parseSyncHook(v.onDispose, 'invalid_on_dispose');
  if (!onDispose.ok) return { ok: false, code: 'INVALID_SERVICES', reason: onDispose.reason };
  const clock = parseClock(v.clock);
  if (!clock.ok) return { ok: false, code: 'INVALID_SERVICES', reason: clock.reason };

  let quoteTtlSec = DEFAULT_QUOTE_TTL_SEC;
  if (hasOwn(v, 'quoteTtlSec') && v.quoteTtlSec !== undefined) {
    if (!isFiniteNum(v.quoteTtlSec) || v.quoteTtlSec <= 0 || v.quoteTtlSec > MAX_QUOTE_TTL_SEC) {
      return { ok: false, code: 'INVALID_SERVICES', reason: 'invalid_quote_ttl' };
    }
    quoteTtlSec = v.quoteTtlSec;
  }

  let maxRangeM = RESIDENT_INTERACT_RANGE_M;
  if (hasOwn(v, 'maxRangeM') && v.maxRangeM !== undefined) {
    if (!isFiniteNum(v.maxRangeM) || v.maxRangeM <= 0 || v.maxRangeM > RESIDENT_INTERACT_RANGE_M) {
      return { ok: false, code: 'INVALID_SERVICES', reason: 'invalid_max_range' };
    }
    maxRangeM = v.maxRangeM;
  }

  let maxTradeTotalCp = null;
  if (hasOwn(v, 'maxTradeTotalCp') && v.maxTradeTotalCp !== undefined && v.maxTradeTotalCp !== null) {
    if (!isPosSafeInt(v.maxTradeTotalCp)) {
      return { ok: false, code: 'INVALID_SERVICES', reason: 'invalid_max_trade_total' };
    }
    maxTradeTotalCp = v.maxTradeTotalCp;
  }

  const maxQuotes = parseBoundedInt(v, 'maxQuotes', DEFAULT_MAX_QUOTES, 1, MAX_QUOTES_CEILING, 'invalid_limits');
  if (!maxQuotes.ok) return { ok: false, code: 'INVALID_SERVICES', reason: maxQuotes.reason };
  const maxExecuted = parseBoundedInt(
    v,
    'maxExecutedQuotes',
    DEFAULT_MAX_EXECUTED,
    1,
    MAX_EXECUTED_CEILING,
    'invalid_limits',
  );
  if (!maxExecuted.ok) return { ok: false, code: 'INVALID_SERVICES', reason: maxExecuted.reason };
  const maxPending = parseBoundedInt(
    v,
    'maxPendingPrepared',
    DEFAULT_MAX_PENDING,
    1,
    MAX_PENDING_CEILING,
    'invalid_limits',
  );
  if (!maxPending.ok) return { ok: false, code: 'INVALID_SERVICES', reason: maxPending.reason };

  return {
    ok: true,
    value: Object.freeze({
      boundWorldId,
      boundRoomId,
      boundEpoch,
      ledger: ledgerRes.value,
      inventory: invRes.value,
      coordinator: coordRes.value,
      affinity,
      getRoomScope: getRoomScope.value,
      priceFor: priceFor.value,
      resolveNpc: resolveNpc.value,
      canTrade: canTrade.value,
      authorizeTrade: authorizeTrade.value,
      isTradeRefused: isTradeRefused.value,
      checkQuota: checkQuota.value,
      maxTradeTotalCp,
      clock: clock.value,
      getSpatialRevision: getSpatialRevision.value,
      getPriceRevision: getPriceRevision.value,
      quoteTtlSec,
      maxQuotes: maxQuotes.value,
      maxExecutedQuotes: maxExecuted.value,
      maxPendingPrepared: maxPending.value,
      maxRangeM,
      onPublishError: onPublishError.value,
      onDispose: onDispose.value,
    }),
  };
}

function mapTradeFailure(code, rawReason) {
  switch (code) {
    case 'INSUFFICIENT_FUNDS':
      return fail('INSUFFICIENT_FUNDS', 'insufficient_funds', '身上的钱不够。');
    case 'INVENTORY_FULL':
      return fail('INVENTORY_FULL', 'inventory_full', '背包装不下了。');
    case 'INSUFFICIENT_ITEMS':
      return fail('INSUFFICIENT_ITEMS', 'insufficient_items', '库存不足，无法成交。');
    case 'REVISION_CONFLICT':
      return fail('STALE_QUOTE', 'revision_conflict', '账目或库存已有变动，请重新询价。');
    case 'OUT_OF_RANGE':
      return fail('OUT_OF_RANGE', 'out_of_range', '距离太远，无法交易。');
    case 'INVALID_AMOUNT':
      return fail('INVALID_AMOUNT', 'invalid_amount', '交易金额或数量无效。');
    case 'TRANSACTION_ROLLED_BACK':
      return fail('TRANSACTION_ROLLED_BACK', 'transaction_rolled_back', '交易已回滚。');
    default:
      return fail(
        typeof code === 'string' && code.length > 0 ? code : 'TRADE_FAILED',
        typeof rawReason === 'string' && rawReason.trim().length > 0 ? rawReason.trim().slice(0, 128) : 'trade_failed',
        '交易未能完成。',
      );
  }
}

function makeClosedPort(code, reason, reasonZh) {
  const closed = fail(code, reason, reasonZh);
  return Object.freeze({
    quote: () => closed,
    prepare: () => closed,
    invalidate: () => Object.freeze({ ok: true, invalidatedQuotes: 0, abortedPrepared: 0, disabled: true }),
    dispose: () => Object.freeze({ ok: true, disposed: true }),
    canTrade: () => false,
  });
}

function pushBoundedSet(set, value, limit) {
  set.delete(value);
  set.add(value);
  while (set.size > limit) {
    const oldest = set.values().next().value;
    set.delete(oldest);
  }
}

function pushBoundedMap(map, key, value, limit) {
  map.delete(key);
  map.set(key, value);
  while (map.size > limit) {
    const oldest = map.keys().next().value;
    map.delete(oldest);
  }
}

/**
 * Constructs a host-authoritative, revocable resident personal trade port
 * implementing `{ quote, prepare, invalidate, dispose, canTrade }`.
 *
 * Invalid `services` or any service lacking synchronous `createSavepoint` and
 * `rollbackToSavepoint` return a fail-closed handle that rejects all quotes
 * and settlements without touching borrowed state or throwing.
 *
 * @param {object} services
 * @returns {Readonly<{ quote: Function, prepare: Function, invalidate: Function, dispose: Function, canTrade: Function }>}
 */
export function createResidentTradePort(services) {
  const parsed = parseServices(services);
  if (!parsed.ok) {
    const reasonZh = parsed.code === 'NO_ROLLBACK_CAPABILITY'
      ? '交易依赖的服务缺少回滚能力，已禁用私人交易。'
      : (parsed.code === 'GUEST_AUTHORITY'
        ? '访客端不能启用房主私人交易端口。'
        : '私人交易服务配置无效。');
    return makeClosedPort(parsed.code, parsed.reason, reasonZh);
  }
  const cfg = parsed.value;

  let disposed = false;
  let inCriticalSection = false;
  let quoteSeq = 0;

  /** @type {Map<string, { quote: Readonly<object>, npcInventoryId: string, residentId: string | null, pendingTx: object | null }>} */
  const quotes = new Map();
  /** @type {Set<object>} */
  const activePrepared = new Set();
  /** @type {Map<string, object>} */
  const pendingByCommand = new Map();
  /** @type {Map<string, { commandId: string, quoteId: string, intentDigest: string, actorId: string, npcId: string }>} */
  const executedCommands = new Map();
  /** @type {Set<string>} */
  const consumedQuotes = new Set();
  /** @type {Set<string>} */
  const expiredQuotes = new Set();
  /** @type {Set<string>} */
  const invalidatedQuotes = new Set();

  function reportPublishError(err, phase) {
    if (!cfg.onPublishError) return;
    try {
      cfg.onPublishError(err, Object.freeze({ phase }));
    } catch {
      // Isolate listener error-handler failures after commit.
    }
  }

  function checkServicesAlive() {
    if (isServiceDisposed(cfg.ledger.raw)
        || isServiceDisposed(cfg.inventory.raw)
        || isServiceDisposed(cfg.coordinator.raw)
        || (cfg.affinity && isServiceDisposed(cfg.affinity.raw))) {
      return fail('SERVICE_DISPOSED', 'service_disposed', '交易依赖的服务已关闭。');
    }
    return null;
  }

  function verifyRoomScope(scope) {
    if (disposed) {
      return fail('DISPOSED', 'trade_port_disposed', '私人交易端口已关闭。');
    }
    if (cfg.boundWorldId !== null && scope.worldId !== cfg.boundWorldId) {
      return fail('CROSS_WORLD', 'world_mismatch', '世界标识不匹配。');
    }
    if (cfg.boundRoomId !== null && scope.roomId !== cfg.boundRoomId) {
      return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '房间标识不匹配。');
    }
    if (cfg.boundEpoch !== null && scope.epoch !== cfg.boundEpoch) {
      return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '房间代次不匹配。');
    }
    if (cfg.getRoomScope) {
      let raw;
      try {
        raw = cfg.getRoomScope();
      } catch {
        return fail('NOT_IN_ROOM', 'room_scope_unavailable', '无法确认房间状态。');
      }
      if (!raw || isThenable(raw)) {
        return fail('NOT_IN_ROOM', raw ? 'async_result_unsupported' : 'not_in_room', '当前不在有效的多人房间内。');
      }
      const rec = scanPlainRecord(raw, 'invalid_room_scope', 16);
      if (!rec.ok) return fail('NOT_IN_ROOM', rec.reason, '房间状态无效。');
      const s = rec.value;
      if (s.active === false) return fail('NOT_IN_ROOM', 'not_in_room', '当前房间会话已关闭。');
      if (s.role === 'guest' || s.role === 'client' || s.authority === 'guest'
          || s.authority === 'client' || s.isHost === false) {
        return fail('GUEST_AUTHORITY', 'guest_authority_forbidden', '访客端不能执行房主交易。');
      }
      if (s.worldId !== undefined && s.worldId !== scope.worldId) {
        return fail('CROSS_WORLD', 'world_mismatch', '世界标识不匹配。');
      }
      if (s.roomId !== undefined && s.roomId !== scope.roomId) {
        return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '房间标识不匹配。');
      }
      if (s.epoch !== undefined && s.epoch !== scope.epoch) {
        return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '房间代次不匹配。');
      }
    }
    return null;
  }

  function readClockSec() {
    if (!cfg.clock) return { ok: true, present: false, sec: null };
    try {
      if (cfg.clock.getGameSec) {
        const val = cfg.clock.getGameSec();
        if (isThenable(val)) return { ok: false, reason: 'async_result_unsupported' };
        if (val !== null && val !== undefined) {
          if (!isNonNegFinite(val)) return { ok: false, reason: 'invalid_clock_value' };
          return { ok: true, present: true, sec: cleanZero(val) };
        }
      }
      if (cfg.clock.now) {
        const ms = cfg.clock.now();
        if (isThenable(ms)) return { ok: false, reason: 'async_result_unsupported' };
        if (ms !== null && ms !== undefined) {
          if (!isNonNegFinite(ms)) return { ok: false, reason: 'invalid_clock_value' };
          return { ok: true, present: true, sec: cleanZero(ms / 1000) };
        }
      }
    } catch {
      return { ok: false, reason: 'clock_failed' };
    }
    return { ok: true, present: false, sec: null };
  }

  function resolveNowSec(ctx) {
    const clockRes = readClockSec();
    if (!clockRes.ok) return clockRes;
    if (ctx.gameSec !== undefined) {
      return {
        ok: true,
        sec: ctx.gameSec,
        clockSec: clockRes.present ? clockRes.sec : null,
      };
    }
    if (clockRes.present) {
      return { ok: true, sec: clockRes.sec, clockSec: clockRes.sec };
    }
    if (ctx.nowMs !== undefined) {
      return { ok: true, sec: cleanZero(ctx.nowMs / 1000), clockSec: null };
    }
    return { ok: true, sec: 0, clockSec: null };
  }

  function readSafeRevision(fn, reason = 'invalid_revision') {
    let val;
    try {
      val = fn();
    } catch {
      return { ok: false, reason };
    }
    if (isThenable(val)) return { ok: false, reason: 'async_result_unsupported' };
    if (!isNonNegSafeInt(val)) return { ok: false, reason };
    return { ok: true, value: cleanZero(val) };
  }

  function readSafeBool(fn, args, reason) {
    let val;
    try {
      val = fn(...args);
    } catch {
      return { ok: false, reason };
    }
    if (isThenable(val)) return { ok: false, reason: 'async_result_unsupported' };
    if (typeof val !== 'boolean') return { ok: false, reason };
    return { ok: true, value: val };
  }

  function readSafeBalanceCp(actorId) {
    let val;
    try {
      val = cfg.ledger.getBalanceCp(actorId);
    } catch {
      return { ok: false, reason: 'ledger_read_failed' };
    }
    if (isThenable(val)) return { ok: false, reason: 'async_result_unsupported' };
    if (!isNonNegSafeInt(val)) return { ok: false, reason: 'invalid_balance' };
    return { ok: true, value: cleanZero(val) };
  }

  function readSafeItemCount(actorId, matcher) {
    let val;
    try {
      val = cfg.inventory.getItemCount(actorId, matcher);
    } catch {
      return { ok: false, reason: 'inventory_read_failed' };
    }
    if (isThenable(val)) return { ok: false, reason: 'async_result_unsupported' };
    if (!isNonNegSafeInt(val)) return { ok: false, reason: 'invalid_inventory_count' };
    return { ok: true, value: cleanZero(val) };
  }

  function readInventoryRows(actorId) {
    let raw;
    try {
      raw = cfg.inventory.getInventory(actorId);
    } catch {
      return { ok: false, reason: 'inventory_read_failed' };
    }
    if (isThenable(raw)) return { ok: false, reason: 'async_result_unsupported' };
    if (raw === null || raw === undefined) return { ok: true, rows: [] };
    if (!Array.isArray(raw)) return { ok: false, reason: 'invalid_inventory' };
    if (raw.length > MAX_INVENTORY_SCAN) return { ok: false, reason: 'inventory_too_large' };
    const rows = [];
    for (let i = 0; i < raw.length; i += 1) {
      const slotDesc = Object.getOwnPropertyDescriptor(raw, i);
      if (!slotDesc || !hasOwn(slotDesc, 'value')) return { ok: false, reason: 'invalid_inventory' };
      const row = slotDesc.value;
      if (!row || typeof row !== 'object' || Array.isArray(row) || hasDangerousOwnKey(row)) {
        return { ok: false, reason: 'invalid_inventory' };
      }
      const itemIdRes = readOwnData(row, 'itemId');
      const idRes = readOwnData(row, 'id');
      const instRes = readOwnData(row, 'instanceId');
      const qtyRes = readOwnData(row, 'quantity');
      const qtyAltRes = readOwnData(row, 'qty');
      const countRes = readOwnData(row, 'count');
      if (!itemIdRes.ok || !idRes.ok || !instRes.ok || !qtyRes.ok || !qtyAltRes.ok || !countRes.ok) {
        return { ok: false, reason: 'accessor_property' };
      }
      const itemId = typeof itemIdRes.value === 'string' && itemIdRes.value.length > 0
        ? itemIdRes.value
        : (typeof idRes.value === 'string' && idRes.value.length > 0 ? idRes.value : null);
      const instanceId = typeof instRes.value === 'string' && instRes.value.length > 0 ? instRes.value : null;
      const rawQty = qtyRes.found && qtyRes.value !== undefined
        ? qtyRes.value
        : (qtyAltRes.found && qtyAltRes.value !== undefined
          ? qtyAltRes.value
          : (countRes.found && countRes.value !== undefined ? countRes.value : 0));
      if (!itemId || !isNonNegSafeInt(rawQty)) continue;
      if (rawQty === 0) continue;
      rows.push({
        itemId,
        id: itemId,
        instanceId,
        quantity: rawQty,
        raw: row,
      });
    }
    return { ok: true, rows };
  }

  function readNpcTradeMeta(npcId) {
    if (!cfg.resolveNpc) return { ok: true, value: null };
    let raw;
    try {
      raw = cfg.resolveNpc(npcId);
    } catch {
      return { ok: false, reason: 'resolve_npc_failed' };
    }
    if (isThenable(raw)) return { ok: false, reason: 'async_result_unsupported' };
    if (raw === null || raw === undefined) return { ok: true, value: null };
    const rec = scanPlainRecord(raw, 'invalid_npc_meta', 32);
    if (!rec.ok) return rec;
    const v = rec.value;
    for (let i = 0; i < rec.keys.length; i += 1) {
      if (FORBIDDEN_OVERRIDE_KEYS.has(rec.keys[i])) {
        return { ok: false, reason: 'forbidden_override_field' };
      }
    }
    let inventoryId = null;
    if (hasOwn(v, 'inventoryId') && v.inventoryId !== undefined && v.inventoryId !== null) {
      if (!isValidInventoryId(v.inventoryId)) return { ok: false, reason: 'invalid_inventory_id' };
      inventoryId = v.inventoryId;
    }
    let tradeEnabled = true;
    if (hasOwn(v, 'tradeEnabled') && v.tradeEnabled !== undefined) {
      if (typeof v.tradeEnabled !== 'boolean') return { ok: false, reason: 'invalid_npc_meta' };
      tradeEnabled = v.tradeEnabled;
    }
    let trade = null;
    if (hasOwn(v, 'trade') && v.trade !== undefined && v.trade !== null) {
      const tRec = scanPlainRecord(v.trade, 'invalid_npc_trade', 16, new WeakSet([raw]));
      if (!tRec.ok) return tRec;
      trade = tRec.value;
    }
    return {
      ok: true,
      value: { inventoryId, tradeEnabled, trade },
    };
  }

  function resolvePriceFromNpcTrade(trade, itemId, instanceId, side) {
    if (!trade) return { ok: true, present: false, cp: null };
    if (hasOwn(trade, 'offers') && trade.offers !== undefined && trade.offers !== null) {
      const arr = readDenseArray(trade.offers, MAX_OFFERS_SCAN, 'invalid_offers', 'offers_too_large');
      if (!arr.ok) return arr;
      let byItemMatch = null;
      for (let i = 0; i < arr.value.length; i += 1) {
        const entry = arr.value[i];
        const eRec = scanPlainRecord(entry, 'invalid_price', 16);
        if (!eRec.ok) return eRec;
        const ev = eRec.value;
        if (!hasOwn(ev, 'itemId') || ev.itemId !== itemId) continue;
        const hasInst = hasOwn(ev, 'instanceId') && ev.instanceId !== undefined && ev.instanceId !== null;
        if (hasInst && typeof ev.instanceId !== 'string') return { ok: false, reason: 'invalid_price' };
        const parsed = parseOfferPriceCp(entry, side, ALLOWED_OFFER_KEYS, 'buy');
        if (!parsed.ok) return parsed;
        if (!parsed.present) continue;
        if (instanceId !== null && hasInst && ev.instanceId === instanceId) {
          return parsed;
        }
        if (!hasInst && byItemMatch === null) {
          byItemMatch = parsed;
        }
      }
      if (byItemMatch !== null) return byItemMatch;
    }
    const tableKey = side === 'sell' ? 'sellPrices' : 'prices';
    if (hasOwn(trade, tableKey) && trade[tableKey] !== undefined && trade[tableKey] !== null) {
      const tableRec = scanPlainRecord(trade[tableKey], 'invalid_price', MAX_OFFERS_SCAN);
      if (!tableRec.ok) return tableRec;
      if (hasOwn(tableRec.value, itemId)) {
        return parseOfferPriceCp(tableRec.value[itemId], side, ALLOWED_PRICE_KEYS, side);
      }
    }
    return { ok: true, present: false, cp: null };
  }

  function resolveUnitPriceCp(npcId, npcMeta, itemId, instanceId, row, side, actorId, scope, npcInventoryId) {
    if (cfg.priceFor) {
      let rawPrice;
      const entryArg = makeFrozenRecord([
        ['id', itemId],
        ...(instanceId !== null ? [['instanceId', instanceId]] : []),
        ['itemId', itemId],
        ['quantity', row ? row.quantity : 1],
      ]);
      const metaArg = makeFrozenRecord([
        ...(actorId !== null ? [['actorId', actorId]] : []),
        ['npcInventoryId', npcInventoryId],
        ...(scope !== null ? [['scope', scope]] : []),
        ['side', side],
      ]);
      try {
        rawPrice = cfg.priceFor(npcId, itemId, entryArg, metaArg);
      } catch {
        return { ok: false, reason: 'price_lookup_failed' };
      }
      if (isThenable(rawPrice)) return { ok: false, reason: 'async_result_unsupported' };
      if (rawPrice !== null && rawPrice !== undefined) {
        const parsed = parseOfferPriceCp(rawPrice, side, ALLOWED_PRICE_KEYS, null);
        if (!parsed.ok) return parsed;
        if (parsed.present) return parsed;
      }
    }
    if (npcMeta && npcMeta.trade) {
      return resolvePriceFromNpcTrade(npcMeta.trade, itemId, instanceId, side);
    }
    return { ok: true, present: false, cp: null };
  }

  function checkTradeRefusal(npcId, actorId, scope) {
    if (cfg.isTradeRefused) {
      const refCtx = makeFrozenRecord([
        ['actorId', actorId],
        ['npcId', npcId],
        ['scope', scope],
      ]);
      const res = readSafeBool(cfg.isTradeRefused, [npcId, actorId, refCtx], 'refusal_check_failed');
      if (!res.ok) return fail('REFUSED', res.reason, '无法确认对方交易意愿。');
      if (res.value === true) return fail('REFUSED', 'trade_refused', '今天不做这笔买卖。');
    }
    if (cfg.affinity) {
      if (cfg.affinity.isTradeRefused) {
        const res = readSafeBool(cfg.affinity.isTradeRefused, [npcId, actorId], 'refusal_check_failed');
        if (!res.ok) return fail('REFUSED', res.reason, '无法确认对方交易意愿。');
        if (res.value === true) return fail('REFUSED', 'trade_refused', '今天不做这笔买卖。');
      } else {
        const evalFn = cfg.affinity.evaluateTrustedTradeAndRoutineShift
          ?? cfg.affinity.evaluateObservableBehaviorProfile;
        if (evalFn) {
          let attitude;
          try {
            attitude = evalFn(npcId);
          } catch {
            return fail('REFUSED', 'refusal_check_failed', '无法确认对方交易意愿。');
          }
          if (isThenable(attitude)) {
            return fail('REFUSED', 'async_result_unsupported', '关系检查返回了异步对象。');
          }
          if (attitude && typeof attitude === 'object') {
            const stanceDesc = readOwnData(attitude, 'stanceId');
            if (!stanceDesc.ok) return fail('REFUSED', stanceDesc.reason, '关系状态无效。');
            if (stanceDesc.value === 'hostile_guarded') {
              return fail('REFUSED', 'trade_refused', '今天不做这笔买卖。');
            }
          }
        }
      }
    }
    return null;
  }

  function hasSellbackOffer(npcMeta) {
    const trade = npcMeta?.trade;
    if (!trade) return false;
    if (hasOwn(trade, 'offers') && Array.isArray(trade.offers)) {
      const len = Math.min(trade.offers.length, MAX_OFFERS_SCAN);
      for (let i = 0; i < len; i += 1) {
        const o = trade.offers[i];
        const parsed = parseOfferPriceCp(o, 'sell', ALLOWED_OFFER_KEYS, 'buy');
        if (parsed.ok && parsed.present) return true;
      }
    }
    if (hasOwn(trade, 'sellPrices') && isPlainRecord(trade.sellPrices)) {
      const tRec = scanPlainRecord(trade.sellPrices, 'invalid_price', MAX_OFFERS_SCAN);
      if (tRec.ok) {
        for (let i = 0; i < tRec.keys.length; i += 1) {
          const parsed = parseOfferPriceCp(tRec.value[tRec.keys[i]], 'sell', ALLOWED_PRICE_KEYS, 'sell');
          if (parsed.ok && parsed.present) return true;
        }
      }
    }
    return false;
  }

  function computeCanTrade(npcId, preloadedMeta = undefined, explicitInventoryId = null) {
    if (disposed || checkServicesAlive()) return false;
    if (!isValidNpcId(npcId)) return false;
    if (cfg.canTrade) {
      const res = readSafeBool(cfg.canTrade, [npcId], 'can_trade_failed');
      return res.ok && res.value === true;
    }
    let npcMeta = preloadedMeta;
    if (npcMeta === undefined) {
      const metaRes = readNpcTradeMeta(npcId);
      if (!metaRes.ok) return false;
      npcMeta = metaRes.value;
    }
    if (npcMeta && npcMeta.tradeEnabled === false) return false;
    const sellerId = explicitInventoryId ?? npcMeta?.inventoryId ?? npcId;
    if (!isValidInventoryId(sellerId)) return false;
    const hasInv = readSafeBool(cfg.inventory.hasActor, [sellerId], 'inventory_read_failed');
    if (!hasInv.ok || !hasInv.value) return false;
    const hasAcc = readSafeBool(cfg.ledger.hasAccount, [sellerId], 'ledger_read_failed');
    if (!hasAcc.ok || !hasAcc.value) return false;

    const rowsRes = readInventoryRows(sellerId);
    if (!rowsRes.ok) return false;
    for (let i = 0; i < rowsRes.rows.length; i += 1) {
      const row = rowsRes.rows[i];
      const pRes = resolveUnitPriceCp(npcId, npcMeta, row.itemId, row.instanceId, row, 'buy', null, null, sellerId);
      if (pRes.ok && pRes.present) return true;
    }
    if (hasSellbackOffer(npcMeta)) {
      const balRes = readSafeBalanceCp(sellerId);
      if (balRes.ok && balRes.value > 0) return true;
    }
    return false;
  }

  function parseRequestContext(rawCtx, expectedAction) {
    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(rawCtx, 'invalid_request', 32, ancestors);
    if (!scanned.ok) return { ok: false, error: fail('INVALID_REQUEST', scanned.reason, '交易请求无效。') };
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_CTX_KEYS, key =>
      (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_field'));
    if (bad) return { ok: false, error: fail('INVALID_REQUEST', bad, '交易请求包含非法字段。') };
    const r = scanned.value;

    if (!hasOwn(r, 'commandId') || !isCanonicalId(r.commandId)) {
      return { ok: false, error: fail('INVALID_REQUEST', 'invalid_command_id', '交易指令编号无效。') };
    }
    if (!hasOwn(r, 'scope')) {
      return { ok: false, error: fail('SCOPE_MISMATCH', 'missing_scope', '缺少房间范围信息。') };
    }
    if (!hasOwn(r, 'actor')) {
      return { ok: false, error: fail('INVALID_REQUEST', 'missing_actor', '缺少交易角色信息。') };
    }
    if (!hasOwn(r, 'intent')) {
      return { ok: false, error: fail('INVALID_INTENT', 'missing_intent', '缺少交易意图。') };
    }

    ancestors.add(rawCtx);
    let scope;
    let actor;
    let elig = null;
    let npc = null;
    try {
      const scRes = readScopeRecord(r.scope, ancestors, true);
      if (!scRes.ok) return { ok: false, error: fail('SCOPE_MISMATCH', scRes.reason, '房间范围无效。') };
      scope = scRes.value;

      const actRec = scanPlainRecord(r.actor, 'invalid_actor', 16, ancestors);
      if (!actRec.ok) return { ok: false, error: fail('INVALID_REQUEST', actRec.reason, '角色信息无效。') };
      const actBad = checkAllowedKeys(actRec.keys, ALLOWED_ACTOR_KEYS, key =>
        (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_field'));
      if (actBad) return { ok: false, error: fail('INVALID_REQUEST', actBad, '角色信息包含非法字段。') };
      const av = actRec.value;
      if (!hasOwn(av, 'actorId') || !isValidActorId(av.actorId)) {
        return { ok: false, error: fail('INVALID_REQUEST', 'invalid_actor_id', '角色标识无效。') };
      }
      let peerId = null;
      if (hasOwn(av, 'peerId') && av.peerId !== undefined && av.peerId !== null) {
        if (!isCanonicalId(av.peerId)) {
          return { ok: false, error: fail('INVALID_REQUEST', 'invalid_peer_id', '成员标识无效。') };
        }
        peerId = av.peerId;
      }
      let domainId = null;
      if (hasOwn(av, 'domainId') && av.domainId !== undefined && av.domainId !== null) {
        if (!isNonNegSafeInt(av.domainId)) {
          return { ok: false, error: fail('INVALID_REQUEST', 'invalid_domain_id', '空间域无效。') };
        }
        domainId = cleanZero(av.domainId);
      }
      let floorId = null;
      if (hasOwn(av, 'floorId') && av.floorId !== undefined && av.floorId !== null) {
        if (!isSafeInt(av.floorId)) {
          return { ok: false, error: fail('INVALID_REQUEST', 'invalid_floor_id', '楼层无效。') };
        }
        floorId = cleanZero(av.floorId);
      }
      let position = null;
      if (hasOwn(av, 'position') && av.position !== undefined && av.position !== null) {
        ancestors.add(r.actor);
        try {
          const posRes = readPositionStrict(av.position, ancestors);
          if (!posRes.ok) return { ok: false, error: fail('INVALID_REQUEST', posRes.reason, '角色位置无效。') };
          position = posRes.value;
        } finally {
          ancestors.delete(r.actor);
        }
      }
      actor = { actorId: av.actorId, peerId, domainId, floorId, position };

      if (hasOwn(r, 'eligibility') && r.eligibility !== undefined && r.eligibility !== null) {
        const elRec = scanPlainRecord(r.eligibility, 'invalid_eligibility', 32, ancestors);
        if (!elRec.ok) return { ok: false, error: fail('INVALID_REQUEST', elRec.reason, '资格信息无效。') };
        for (let i = 0; i < elRec.keys.length; i += 1) {
          if (FORBIDDEN_OVERRIDE_KEYS.has(elRec.keys[i])) {
            return { ok: false, error: fail('INVALID_REQUEST', 'forbidden_override_field', '资格信息包含非法字段。') };
          }
        }
        elig = elRec.value;
        if (elig.ok !== true) {
          return { ok: false, error: fail('INELIGIBLE', 'not_eligible', '当前不满足交易资格。') };
        }
        if (hasOwn(elig, 'verb') && elig.verb !== 'trade') {
          return { ok: false, error: fail('INVALID_REQUEST', 'eligibility_verb_mismatch', '资格动词不匹配。') };
        }
        if (hasOwn(elig, 'actorId') && elig.actorId !== actor.actorId) {
          return { ok: false, error: fail('ACTOR_MISMATCH', 'eligibility_actor_mismatch', '资格角色不匹配。') };
        }
      }

      if (hasOwn(r, 'npc') && r.npc !== undefined && r.npc !== null) {
        const npcRec = scanPlainRecord(r.npc, 'invalid_npc', 32, ancestors);
        if (!npcRec.ok) return { ok: false, error: fail('INVALID_REQUEST', npcRec.reason, '居民上下文无效。') };
        for (let i = 0; i < npcRec.keys.length; i += 1) {
          if (FORBIDDEN_OVERRIDE_KEYS.has(npcRec.keys[i])) {
            return { ok: false, error: fail('INVALID_REQUEST', 'forbidden_override_field', '居民上下文包含非法字段。') };
          }
        }
        npc = npcRec.value;
        if (hasOwn(npc, 'position') && npc.position !== undefined && npc.position !== null) {
          ancestors.add(r.npc);
          try {
            const posRes = readPositionStrict(npc.position, ancestors);
            if (!posRes.ok) return { ok: false, error: fail('INVALID_REQUEST', posRes.reason, '居民位置无效。') };
            npc.position = posRes.value;
          } finally {
            ancestors.delete(r.npc);
          }
        }
      }
    } finally {
      ancestors.delete(rawCtx);
    }

    const intentRes = readResidentIntent(r.intent);
    if (!intentRes.ok) {
      return { ok: false, error: fail('INVALID_INTENT', intentRes.reason, '交易意图无效。') };
    }
    const { intent, digest: intentDigest } = intentRes;
    if (intent.verb !== 'trade') {
      return { ok: false, error: fail('INVALID_INTENT', 'invalid_verb', '指令不是交易动作。') };
    }
    if (intent.action !== expectedAction) {
      return { ok: false, error: fail('INVALID_INTENT', 'invalid_trade_action', '交易动作与接口不匹配。') };
    }
    if (expectedAction === 'quote') {
      if (!VALID_TRADE_SIDES.has(intent.side)) {
        return { ok: false, error: fail('INVALID_INTENT', 'invalid_trade_side', '交易方向无效。') };
      }
      if (!isPosSafeInt(intent.quantity) || intent.quantity > MAX_TRADE_QUANTITY) {
        return { ok: false, error: fail('INVALID_QUANTITY', 'invalid_quantity', '交易数量无效。') };
      }
      if (hasOwn(intent, 'instanceId') && intent.quantity !== 1) {
        return { ok: false, error: fail('INVALID_QUANTITY', 'invalid_instance_quantity', '唯一物品实例的数量必须为 1。') };
      }
    }

    if (hasOwn(r, 'intentDigest') && r.intentDigest !== undefined && r.intentDigest !== null) {
      if (typeof r.intentDigest !== 'string' || !HEX64_RE.test(r.intentDigest) || r.intentDigest !== intentDigest) {
        return { ok: false, error: fail('INVALID_INTENT', 'intent_digest_mismatch', '交易意图摘要不匹配。') };
      }
    }
    if (hasOwn(r, 'npcId') && r.npcId !== undefined && r.npcId !== null) {
      if (r.npcId !== intent.npcId) {
        return { ok: false, error: fail('NPC_MISMATCH', 'npc_id_mismatch', '居民标识与意图不符。') };
      }
    }
    if (elig && hasOwn(elig, 'npcId') && elig.npcId !== intent.npcId) {
      return { ok: false, error: fail('NPC_MISMATCH', 'eligibility_npc_mismatch', '资格居民不匹配。') };
    }
    if (npc && hasOwn(npc, 'npcId') && npc.npcId !== undefined && npc.npcId !== intent.npcId) {
      return { ok: false, error: fail('NPC_MISMATCH', 'npc_id_mismatch', '居民上下文标识不符。') };
    }
    if (npc && hasOwn(npc, 'status') && npc.status !== undefined && npc.status !== 'active') {
      return { ok: false, error: fail('UNAVAILABLE', 'npc_unavailable', '对方当前无法交易。') };
    }
    if (npc && (npc.stance === 'HOSTILE' || npc.stance === 'FLEE')) {
      return { ok: false, error: fail('REFUSED', 'npc_hostile', '对方当前拒绝交涉。') };
    }

    let residentId = null;
    if (hasOwn(r, 'residentId') && r.residentId !== undefined && r.residentId !== null) {
      if (!isCanonicalId(r.residentId)) {
        return { ok: false, error: fail('INVALID_REQUEST', 'invalid_resident_id', '居民编号无效。') };
      }
      residentId = r.residentId;
    }
    if (npc && hasOwn(npc, 'residentId') && npc.residentId !== undefined && npc.residentId !== null) {
      if (!isCanonicalId(npc.residentId)) {
        return { ok: false, error: fail('INVALID_REQUEST', 'invalid_resident_id', '居民编号无效。') };
      }
      if (residentId !== null && residentId !== npc.residentId) {
        return { ok: false, error: fail('INVALID_REQUEST', 'resident_id_mismatch', '居民编号不一致。') };
      }
      residentId = npc.residentId;
    }

    let ctxInventoryId = null;
    if (hasOwn(r, 'inventoryId') && r.inventoryId !== undefined && r.inventoryId !== null) {
      if (!isValidInventoryId(r.inventoryId)) {
        return { ok: false, error: fail('INVALID_REQUEST', 'invalid_inventory_id', '居民库存标识无效。') };
      }
      ctxInventoryId = r.inventoryId;
    }
    if (npc && hasOwn(npc, 'inventoryId') && npc.inventoryId !== undefined && npc.inventoryId !== null) {
      if (!isValidInventoryId(npc.inventoryId)) {
        return { ok: false, error: fail('INVALID_REQUEST', 'invalid_inventory_id', '居民库存标识无效。') };
      }
      if (ctxInventoryId !== null && ctxInventoryId !== npc.inventoryId) {
        return { ok: false, error: fail('INVALID_REQUEST', 'inventory_id_mismatch', '居民库存标识不一致。') };
      }
      ctxInventoryId = npc.inventoryId;
    }

    let tick;
    if (hasOwn(r, 'tick') && r.tick !== undefined) {
      if (!isNonNegSafeInt(r.tick)) {
        return { ok: false, error: fail('INVALID_REQUEST', 'invalid_tick', '仿真步无效。') };
      }
      tick = cleanZero(r.tick);
    }
    let gameSec;
    if (hasOwn(r, 'gameSec') && r.gameSec !== undefined) {
      if (!isNonNegFinite(r.gameSec)) {
        return { ok: false, error: fail('INVALID_REQUEST', 'invalid_game_sec', '游戏时间无效。') };
      }
      gameSec = cleanZero(r.gameSec);
    }
    let nowMs;
    if (hasOwn(r, 'nowMs') && r.nowMs !== undefined) {
      if (!isNonNegFinite(r.nowMs)) {
        return { ok: false, error: fail('INVALID_REQUEST', 'invalid_now_ms', '时间戳无效。') };
      }
      nowMs = cleanZero(r.nowMs);
    }

    let distanceM = null;
    if (elig && hasOwn(elig, 'distanceM') && elig.distanceM !== undefined && elig.distanceM !== null) {
      if (!isNonNegFinite(elig.distanceM)) {
        return { ok: false, error: fail('INVALID_REQUEST', 'invalid_distance', '交易距离无效。') };
      }
      distanceM = cleanZero(elig.distanceM);
    } else if (actor.position && npc && npc.position) {
      distanceM = cleanZero(Math.hypot(actor.position.x - npc.position.x, actor.position.z - npc.position.z));
    }
    if (distanceM !== null && distanceM > cfg.maxRangeM) {
      return { ok: false, error: fail('OUT_OF_RANGE', 'out_of_range', '距离太远，无法交易。') };
    }

    const npcDomainId = npc && isNonNegSafeInt(npc.domainId)
      ? cleanZero(npc.domainId)
      : (elig && isNonNegSafeInt(elig.domainId) ? cleanZero(elig.domainId) : null);
    const npcFloorId = npc && isSafeInt(npc.floorId)
      ? cleanZero(npc.floorId)
      : (elig && isSafeInt(elig.floorId) ? cleanZero(elig.floorId) : null);
    if (actor.domainId !== null && npcDomainId !== null && actor.domainId !== npcDomainId) {
      return { ok: false, error: fail('OUT_OF_RANGE', 'cross_domain', '不在同一空间域，无法交易。') };
    }
    if (actor.floorId !== null && npcFloorId !== null && actor.floorId !== npcFloorId) {
      return { ok: false, error: fail('OUT_OF_RANGE', 'cross_floor', '不在同一楼层，无法交易。') };
    }

    const bindingEpoch = npc && isNonNegSafeInt(npc.bindingEpoch)
      ? cleanZero(npc.bindingEpoch)
      : (elig && isNonNegSafeInt(elig.bindingEpoch) ? cleanZero(elig.bindingEpoch) : null);
    const npcRevision = npc && isNonNegSafeInt(npc.revision)
      ? cleanZero(npc.revision)
      : (elig && isNonNegSafeInt(elig.revision) ? cleanZero(elig.revision) : intent.expectedRevision);
    const eligSpatialRevision = elig && isNonNegSafeInt(elig.spatialRevision)
      ? cleanZero(elig.spatialRevision)
      : null;

    return {
      ok: true,
      value: {
        commandId: r.commandId,
        scope,
        actor,
        npcId: intent.npcId,
        residentId,
        inventoryId: ctxInventoryId,
        intent,
        intentDigest,
        distanceM,
        domainId: npcDomainId,
        floorId: npcFloorId,
        bindingEpoch,
        npcRevision,
        eligSpatialRevision,
        tick,
        gameSec,
        nowMs,
      },
    };
  }

  function resolveSellerStockRow(sellerId, itemId, instanceId, quantity, side) {
    if (instanceId !== null) {
      if (quantity !== 1) {
        return { ok: false, error: fail('INVALID_QUANTITY', 'invalid_instance_quantity', '唯一物品实例的数量必须为 1。') };
      }
      const rowsRes = readInventoryRows(sellerId);
      if (!rowsRes.ok) {
        return { ok: false, error: fail('SERVICE_ERROR', rowsRes.reason, '读取库存失败。') };
      }
      const matched = rowsRes.rows.find(row => row.instanceId === instanceId);
      if (!matched || matched.itemId !== itemId) {
        return { ok: false, error: fail('INSUFFICIENT_ITEMS', 'instance_not_found', '找不到指定的物品实例。') };
      }
      if (matched.quantity !== 1) {
        return { ok: false, error: fail('INVALID_QUANTITY', 'invalid_instance_quantity', '唯一物品实例数量异常。') };
      }
      const cntRes = readSafeItemCount(sellerId, { itemId, instanceId });
      if (!cntRes.ok) {
        return { ok: false, error: fail('SERVICE_ERROR', cntRes.reason, '核对库存数量失败。') };
      }
      if (cntRes.value !== 1) {
        return { ok: false, error: fail('INSUFFICIENT_ITEMS', 'instance_not_found', '找不到指定的物品实例。') };
      }
      return { ok: true, row: matched, available: 1 };
    }
    const cntRes = readSafeItemCount(sellerId, { itemId, uninstancedOnly: true });
    if (!cntRes.ok) {
      return { ok: false, error: fail('SERVICE_ERROR', cntRes.reason, '核对库存数量失败。') };
    }
    if (cntRes.value < quantity) {
      const code = cntRes.value === 0 && side === 'buy' ? 'NO_STOCK' : 'INSUFFICIENT_ITEMS';
      const reasonZh = side === 'buy' ? '对方库存不足。' : '身上没有足够数量的该物品。';
      return { ok: false, error: fail(code, 'insufficient_items', reasonZh), insufficient: true };
    }
    const rowsRes = readInventoryRows(sellerId);
    if (!rowsRes.ok) {
      return { ok: false, error: fail('SERVICE_ERROR', rowsRes.reason, '读取库存失败。') };
    }
    const matched = rowsRes.rows.find(row => row.itemId === itemId && row.instanceId === null) ?? {
      itemId,
      id: itemId,
      instanceId: null,
      quantity: cntRes.value,
      raw: null,
    };
    return { ok: true, row: matched, available: cntRes.value };
  }

  function verifyAccountsAndContainers(buyerId, sellerId, side) {
    const sellerHasInv = readSafeBool(cfg.inventory.hasActor, [sellerId], 'inventory_read_failed');
    if (!sellerHasInv.ok) return fail('SERVICE_ERROR', sellerHasInv.reason, '读取库存状态失败。');
    if (!sellerHasInv.value) {
      return fail(
        side === 'buy' ? 'NO_PERSONAL_STOCK' : 'NO_ACTOR_INVENTORY',
        'no_seller_inventory',
        side === 'buy' ? '对方没有可供私下交易的随身库存。' : '当前角色没有真实背包。',
      );
    }
    const buyerHasInv = readSafeBool(cfg.inventory.hasActor, [buyerId], 'inventory_read_failed');
    if (!buyerHasInv.ok) return fail('SERVICE_ERROR', buyerHasInv.reason, '读取库存状态失败。');
    if (!buyerHasInv.value) {
      return fail(
        side === 'sell' ? 'NO_PERSONAL_STOCK' : 'NO_ACTOR_INVENTORY',
        'no_buyer_inventory',
        side === 'sell' ? '对方没有可用于收货的随身库存。' : '当前角色没有真实背包。',
      );
    }
    const sellerHasAcc = readSafeBool(cfg.ledger.hasAccount, [sellerId], 'ledger_read_failed');
    if (!sellerHasAcc.ok) return fail('SERVICE_ERROR', sellerHasAcc.reason, '读取账簿状态失败。');
    if (!sellerHasAcc.value) {
      return fail('NO_SELLER_ACCOUNT', 'no_seller_account', '卖方没有真实账簿，无法成交。');
    }
    const buyerHasAcc = readSafeBool(cfg.ledger.hasAccount, [buyerId], 'ledger_read_failed');
    if (!buyerHasAcc.ok) return fail('SERVICE_ERROR', buyerHasAcc.reason, '读取账簿状态失败。');
    if (!buyerHasAcc.value) {
      return fail('NO_BUYER_ACCOUNT', 'no_buyer_account', '买方没有真实账簿，无法成交。');
    }
    return null;
  }

  function verifyQuota(details) {
    if (cfg.maxTradeTotalCp !== null && details.totalCostCp > cfg.maxTradeTotalCp) {
      return fail('QUOTA_EXCEEDED', 'quota_exceeded', '超出单笔交易额度限制。');
    }
    if (!cfg.checkQuota) return null;
    let res;
    try {
      res = cfg.checkQuota(details);
    } catch {
      return fail('QUOTA_EXCEEDED', 'quota_check_failed', '无法确认交易额度。');
    }
    if (isThenable(res)) return fail('QUOTA_EXCEEDED', 'async_result_unsupported', '额度校验返回了异步对象。');
    if (res === true) return null;
    if (res === false) return fail('QUOTA_EXCEEDED', 'quota_exceeded', '超出交易额度限制。');
    const rec = scanPlainRecord(res, 'invalid_quota_result', 16);
    if (!rec.ok) return fail('QUOTA_EXCEEDED', rec.reason, '额度校验结果无效。');
    const v = rec.value;
    if (v.ok === true) return null;
    if (v.ok === false) {
      const reason = typeof v.reason === 'string' && v.reason.length > 0 ? v.reason : 'quota_exceeded';
      const reasonZh = typeof v.reasonZh === 'string' && v.reasonZh.length > 0 ? v.reasonZh : '超出交易额度限制。';
      return fail('QUOTA_EXCEEDED', reason, reasonZh);
    }
    return fail('QUOTA_EXCEEDED', 'invalid_quota_result', '额度校验结果无效。');
  }

  function verifyAuthorization(details) {
    if (!cfg.authorizeTrade) return null;
    let allowed;
    try {
      allowed = cfg.authorizeTrade(details);
    } catch {
      return fail('TRADE_UNAUTHORIZED', 'authorize_trade_failed', '交易授权校验失败。');
    }
    if (isThenable(allowed)) {
      return fail('TRADE_UNAUTHORIZED', 'async_result_unsupported', '交易授权校验返回了异步对象。');
    }
    if (allowed !== true) {
      return fail('TRADE_UNAUTHORIZED', 'trade_unauthorized', '交易未获授权，未能成交。');
    }
    return null;
  }

  function pruneQuotes(nowSec, scope) {
    if (quotes.size === 0) return;
    for (const [qId, entry] of [...quotes]) {
      if (entry.pendingTx !== null) continue;
      const q = entry.quote;
      if (scope && (q.worldId !== scope.worldId || q.roomId !== scope.roomId || q.epoch !== scope.epoch)) {
        quotes.delete(qId);
        pushBoundedSet(invalidatedQuotes, qId, cfg.maxExecutedQuotes);
        continue;
      }
      if (nowSec !== null && (nowSec >= q.expiresAtSec || nowSec < q.issuedAtSec)) {
        quotes.delete(qId);
        pushBoundedSet(expiredQuotes, qId, cfg.maxExecutedQuotes);
      }
    }
  }

  function evictOldestQuoteIfFull() {
    if (quotes.size < cfg.maxQuotes) return true;
    for (const [qId, entry] of quotes) {
      if (entry.pendingTx !== null) continue;
      quotes.delete(qId);
      pushBoundedSet(invalidatedQuotes, qId, cfg.maxExecutedQuotes);
      if (quotes.size < cfg.maxQuotes) return true;
    }
    return false;
  }

  function rollbackSavepointsLifo(steps, cleanupErrors) {
    for (let i = steps.length - 1; i >= 0; i -= 1) {
      const step = steps[i];
      try {
        const res = step.service.rollbackToSavepoint(step.sp);
        if (isThenable(res)) {
          cleanupErrors.push(`${step.name}_rollback_returned_thenable`);
        } else if (res && typeof res === 'object') {
          const okDesc = readOwnData(res, 'ok');
          if (!okDesc.ok || okDesc.value === false) {
            const rDesc = readOwnData(res, 'reason');
            const msg = rDesc.ok && typeof rDesc.value === 'string' && rDesc.value.length > 0
              ? rDesc.value
              : 'rollback_failed';
            cleanupErrors.push(`${step.name}_${msg}`);
          }
        }
      } catch (err) {
        cleanupErrors.push(`${step.name}_rollback_threw:${toErrorMessage(err)}`);
      }
    }
  }

  function captureSharedSavepoint(includeAffinity, deferPublish) {
    const sharedSink = [];
    let orderSeq = 0;
    const nextOrder = () => {
      orderSeq += 1;
      return orderSeq;
    };
    const onError = err => reportPublishError(err, 'service_publish');
    const targets = [
      { name: 'ledger', service: cfg.ledger, extra: null },
      { name: 'inventory', service: cfg.inventory, extra: null },
      { name: 'coordinator', service: cfg.coordinator, extra: { includeDependencies: false } },
    ];
    if (includeAffinity && cfg.affinity && cfg.affinity.isMutating) {
      targets.push({ name: 'affinity', service: cfg.affinity, extra: null });
    }
    const steps = [];
    for (let i = 0; i < targets.length; i += 1) {
      const t = targets[i];
      const useDefer = deferPublish && Boolean(t.service.commitSavepoint);
      const opts = {
        ...(t.extra ?? null),
        ...(useDefer ? { deferPublish: true, sink: sharedSink, nextOrder, onError } : null),
      };
      let sp;
      try {
        sp = t.service.createSavepoint(opts);
      } catch (err) {
        const cleanupErrors = [];
        rollbackSavepointsLifo(steps, cleanupErrors);
        return {
          ok: false,
          reason: 'savepoint_failed',
          error: toErrorMessage(err),
          cleanupErrors,
        };
      }
      if (isThenable(sp)) {
        const cleanupErrors = [];
        rollbackSavepointsLifo(steps, cleanupErrors);
        return { ok: false, reason: 'async_result_unsupported', cleanupErrors };
      }
      if (sp === null || sp === undefined) {
        const cleanupErrors = [];
        rollbackSavepointsLifo(steps, cleanupErrors);
        return { ok: false, reason: 'invalid_savepoint', cleanupErrors };
      }
      steps.push({ name: t.name, service: t.service, sp });
    }
    return { ok: true, steps, sharedSink };
  }

  function commitSharedSavepoint(bundle) {
    for (let i = 0; i < bundle.steps.length; i += 1) {
      const step = bundle.steps[i];
      if (!step.service.commitSavepoint) continue;
      try {
        step.service.commitSavepoint(step.sp);
      } catch (err) {
        reportPublishError(err, `${step.name}_commit_savepoint`);
      }
    }
    if (bundle.sharedSink.length > 0) {
      const queued = bundle.sharedSink.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      bundle.sharedSink.length = 0;
      for (let i = 0; i < queued.length; i += 1) {
        try {
          if (typeof queued[i]?.run === 'function') {
            queued[i].run();
          }
        } catch (err) {
          reportPublishError(err, 'flush_publish_sink');
        }
      }
    }
  }

  function resolveCurrentSpatialRevision(ctx) {
    if (cfg.getSpatialRevision) {
      return readSafeRevision(cfg.getSpatialRevision, 'invalid_spatial_revision');
    }
    return { ok: true, value: ctx.eligSpatialRevision ?? 0 };
  }

  function deleteStaleQuote(quoteId, targetSet = invalidatedQuotes) {
    quotes.delete(quoteId);
    pushBoundedSet(targetSet, quoteId, cfg.maxExecutedQuotes);
  }

  function validateStoredQuote(stored, ctx, nowSec, { evictOnStale }) {
    const q = stored.quote;
    const drop = (set = invalidatedQuotes) => {
      if (evictOnStale) deleteStaleQuote(q.quoteId, set);
    };
    if (q.worldId !== ctx.scope.worldId) {
      drop();
      return { ok: false, error: fail('CROSS_WORLD', 'cross_world_quote', '报价不属于当前世界。') };
    }
    if (q.roomId !== ctx.scope.roomId || q.epoch !== ctx.scope.epoch) {
      drop();
      return { ok: false, error: fail('SCOPE_MISMATCH', 'room_scope_mismatch', '报价不属于当前房间或代次。') };
    }
    // Never delete another actor's private quote when probed by the wrong actor or wrong NPC target.
    if (q.actorId !== ctx.actor.actorId) {
      return { ok: false, error: fail('ACTOR_MISMATCH', 'actor_mismatch', '报价与当前角色不符。') };
    }
    if (q.npcId !== ctx.npcId) {
      return { ok: false, error: fail('NPC_MISMATCH', 'npc_mismatch', '报价与目标居民不符。') };
    }
    if (nowSec >= q.expiresAtSec) {
      drop(expiredQuotes);
      return { ok: false, error: fail('EXPIRED_QUOTE', 'quote_expired', '这份报价已经过期，请重新询价。') };
    }
    if (nowSec < q.issuedAtSec) {
      drop(expiredQuotes);
      return { ok: false, error: fail('EXPIRED_QUOTE', 'quote_clock_regressed', '报价时间异常，请重新询价。') };
    }
    if (ctx.bindingEpoch !== null && ctx.bindingEpoch !== q.bindingEpoch) {
      drop();
      return { ok: false, error: fail('STALE_QUOTE', 'stale_binding', '对方状态已变，请重新询价。') };
    }
    if (q.domainId !== null && ctx.domainId !== null && ctx.domainId !== q.domainId) {
      drop();
      return { ok: false, error: fail('STALE_QUOTE', 'stale_location', '所在区域已变，请重新询价。') };
    }
    if (q.floorId !== null && ctx.floorId !== null && ctx.floorId !== q.floorId) {
      drop();
      return { ok: false, error: fail('STALE_QUOTE', 'stale_location', '所在楼层已变，请重新询价。') };
    }
    if (ctx.npcRevision !== q.npcRevision) {
      drop();
      return { ok: false, error: fail('STALE_QUOTE', 'stale_npc_revision', '对方状态已变，请重新询价。') };
    }

    const invRevRes = readSafeRevision(cfg.inventory.getRevision, 'invalid_inventory_revision');
    if (!invRevRes.ok) {
      return { ok: false, error: fail('SERVICE_ERROR', invRevRes.reason, '读取库存版本失败。') };
    }
    if (invRevRes.value !== q.inventoryRevision) {
      drop();
      return { ok: false, error: fail('STALE_QUOTE', 'stale_inventory_revision', '库存已有变动，请重新询价。') };
    }

    const ledgerRevRes = readSafeRevision(cfg.ledger.getRevision, 'invalid_ledger_revision');
    if (!ledgerRevRes.ok) {
      return { ok: false, error: fail('SERVICE_ERROR', ledgerRevRes.reason, '读取账簿版本失败。') };
    }
    if (ledgerRevRes.value !== q.ledgerRevision) {
      drop();
      return { ok: false, error: fail('STALE_QUOTE', 'stale_ledger_revision', '账目已有变动，请重新询价。') };
    }

    const spatialRevRes = resolveCurrentSpatialRevision(ctx);
    if (!spatialRevRes.ok) {
      return { ok: false, error: fail('SERVICE_ERROR', spatialRevRes.reason, '读取空间版本失败。') };
    }
    if (spatialRevRes.value !== q.spatialRevision) {
      drop();
      return { ok: false, error: fail('STALE_QUOTE', 'stale_spatial_revision', '周围情形变了，请重新询价。') };
    }

    if (cfg.getPriceRevision) {
      const priceRevRes = readSafeRevision(cfg.getPriceRevision, 'invalid_price_revision');
      if (!priceRevRes.ok) {
        return { ok: false, error: fail('SERVICE_ERROR', priceRevRes.reason, '读取价目版本失败。') };
      }
      if (!hasOwn(q, 'priceRevision') || priceRevRes.value !== q.priceRevision) {
        drop();
        return { ok: false, error: fail('PRICE_CHANGED', 'stale_price_revision', '价格已有变动，请重新询价。') };
      }
    }

    const refusalErr = checkTradeRefusal(q.npcId, q.actorId, ctx.scope);
    if (refusalErr) return { ok: false, error: refusalErr };

    const metaRes = readNpcTradeMeta(q.npcId);
    if (!metaRes.ok) {
      return { ok: false, error: fail('SERVICE_ERROR', metaRes.reason, '读取居民交易信息失败。') };
    }
    const npcMeta = metaRes.value;
    if (npcMeta && npcMeta.tradeEnabled === false) {
      drop();
      return { ok: false, error: fail('REFUSED', 'trade_disabled', '今天不做这笔买卖。') };
    }
    const liveNpcInvId = ctx.inventoryId ?? npcMeta?.inventoryId ?? stored.npcInventoryId;
    if (liveNpcInvId !== stored.npcInventoryId
        || (npcMeta?.inventoryId && npcMeta.inventoryId !== stored.npcInventoryId)) {
      drop();
      return { ok: false, error: fail('STALE_QUOTE', 'inventory_id_mismatch', '居民库存标识已变，请重新询价。') };
    }

    const accErr = verifyAccountsAndContainers(q.buyerId, q.sellerId, q.side);
    if (accErr) return { ok: false, error: accErr };

    const instanceId = hasOwn(q, 'instanceId') ? q.instanceId : null;
    const stockRes = resolveSellerStockRow(q.sellerId, q.itemId, instanceId, q.quantity, q.side);
    if (!stockRes.ok) {
      if (stockRes.insufficient) drop();
      return { ok: false, error: stockRes.error };
    }

    const priceRes = resolveUnitPriceCp(
      q.npcId,
      npcMeta,
      q.itemId,
      instanceId,
      stockRes.row,
      q.side,
      q.actorId,
      ctx.scope,
      stored.npcInventoryId,
    );
    if (!priceRes.ok) {
      return { ok: false, error: fail('INVALID_PRICE', priceRes.reason, '商品价格无效。') };
    }
    if (!priceRes.present) {
      drop();
      return { ok: false, error: fail('NO_PRICE', 'no_price', '该物品当前不再明码标价。') };
    }
    if (priceRes.cp !== q.unitPriceCp) {
      drop();
      return { ok: false, error: fail('PRICE_CHANGED', 'price_changed', '价格已有变动，请重新询价。') };
    }

    const quotaDetails = makeFrozenRecord([
      ['actorId', q.actorId],
      ['buyerId', q.buyerId],
      ['commandId', ctx.commandId],
      ...(instanceId !== null ? [['instanceId', instanceId]] : []),
      ['itemId', q.itemId],
      ['npcId', q.npcId],
      ['quantity', q.quantity],
      ['quoteId', q.quoteId],
      ['scope', ctx.scope],
      ['sellerId', q.sellerId],
      ['side', q.side],
      ['totalCostCp', q.totalCostCp],
      ['unitPriceCp', q.unitPriceCp],
    ]);
    const quotaErr = verifyQuota(quotaDetails);
    if (quotaErr) return { ok: false, error: quotaErr };

    const itemLine = instanceId !== null
      ? { itemId: q.itemId, quantity: 1, instanceId }
      : { itemId: q.itemId, quantity: q.quantity, uninstancedOnly: true };
    const authDetails = makeFrozenRecord([
      ['actorId', q.actorId],
      ['buyerId', q.buyerId],
      ['commandId', ctx.commandId],
      ['items', Object.freeze([Object.freeze(itemLine)])],
      ['npcId', q.npcId],
      ['quoteId', q.quoteId],
      ['scope', ctx.scope],
      ['sellerId', q.sellerId],
      ['side', q.side],
      ['totalCostCp', q.totalCostCp],
      ['worldId', q.worldId],
    ]);
    const authErr = verifyAuthorization(authDetails);
    if (authErr) return { ok: false, error: authErr };

    return { ok: true, npcMeta, itemLine, instanceId };
  }

  function buildCoordinatorRequest(q, itemLine, scopedCommandId, distanceM, nowSec) {
    const isSell = q.side === 'sell';
    return {
      commandId: scopedCommandId,
      actorId: q.actorId,
      buyerId: q.buyerId,
      sellerId: q.sellerId,
      kind: isSell ? 'trade_sell' : 'trade_buy',
      items: [itemLine],
      totalCostCp: q.totalCostCp,
      requireSellerStock: true,
      deliverToBuyerInventory: true,
      creditSeller: true,
      ...(isSell ? { enforceBuyerFunds: true } : null),
      ...(distanceM !== null ? { distanceM } : null),
      maxRangeM: cfg.maxRangeM,
      expectedRevision: q.ledgerRevision,
      sessionId: q.roomId,
      gameSeconds: nowSec,
    };
  }

  function parseCoordinatorResult(raw) {
    if (isThenable(raw)) return { ok: false, error: fail('COMMIT_FAILED', 'async_result_unsupported', '交易协调器返回了异步对象。') };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || hasDangerousOwnKey(raw)) {
      return { ok: false, error: fail('COMMIT_FAILED', 'invalid_coordinator_result', '交易协调器返回无效结果。') };
    }
    const okDesc = readOwnData(raw, 'ok');
    if (!okDesc.ok || typeof okDesc.value !== 'boolean') {
      return { ok: false, error: fail('COMMIT_FAILED', okDesc.ok ? 'invalid_coordinator_result' : okDesc.reason, '交易协调器返回无效结果。') };
    }
    const replayDesc = readOwnData(raw, 'idempotentReplay');
    if (!replayDesc.ok) {
      return { ok: false, error: fail('COMMIT_FAILED', replayDesc.reason, '交易协调器返回无效结果。') };
    }
    if (replayDesc.value === true) {
      return { ok: false, error: fail('REPLAY_REJECTED', 'duplicate_command', '该交易指令已执行，无法重复提交。') };
    }
    const codeDesc = readOwnData(raw, 'code');
    const reasonDesc = readOwnData(raw, 'reason');
    const txIdDesc = readOwnData(raw, 'transactionId');
    if (!codeDesc.ok || !reasonDesc.ok || !txIdDesc.ok) {
      return { ok: false, error: fail('COMMIT_FAILED', 'accessor_property', '交易协调器返回无效结果。') };
    }
    if (okDesc.value === false) {
      return { ok: false, error: mapTradeFailure(codeDesc.value, reasonDesc.value) };
    }
    const transactionId = typeof txIdDesc.value === 'string' && txIdDesc.value.length > 0 && isWellFormedString(txIdDesc.value)
      ? txIdDesc.value.slice(0, MAX_ID_LENGTH)
      : null;
    return { ok: true, transactionId };
  }

  function buildPrivateReceipt({
    q,
    commandId,
    instanceId,
    transactionId,
    balanceBeforeCp,
    balanceAfterCp,
    remainingStock,
    ledgerRevision,
    inventoryRevision,
    affinityUpdated,
  }) {
    const entries = [
      ['action', 'accept'],
      ['actorId', q.actorId],
      ['affinityUpdated', affinityUpdated],
      ['balanceAfterCp', balanceAfterCp],
      ['balanceAfterGp', cpToGp(balanceAfterCp)],
      ['balanceBeforeCp', balanceBeforeCp],
      ['balanceBeforeGp', cpToGp(balanceBeforeCp)],
      ['buyerId', q.buyerId],
      ['commandId', commandId],
      ['cpPerGp', CP_PER_GP],
      ['currency', CURRENCY_UNIT],
      ['currencyMinorUnit', CURRENCY_MINOR_UNIT],
      ['epoch', q.epoch],
      ['expectedInventoryRevision', q.inventoryRevision],
      ['expectedLedgerRevision', q.ledgerRevision],
      ...(instanceId !== null ? [['instanceId', instanceId]] : []),
      ['inventoryRevision', inventoryRevision],
      ['itemId', q.itemId],
      ['ledgerRevision', ledgerRevision],
      ['marketScope', 'personal'],
      ['npcId', q.npcId],
      ['quantity', q.quantity],
      ['quoteId', q.quoteId],
      ['remainingStock', remainingStock],
      ['roomId', q.roomId],
      ['sellerId', q.sellerId],
      ['side', q.side],
      ['totalCostCp', q.totalCostCp],
      ['totalCostGp', q.totalCostGp],
      ...(transactionId !== null ? [['transactionId', transactionId]] : []),
      ['unitPriceCp', q.unitPriceCp],
      ['unitPriceGp', q.unitPriceGp],
      ['worldId', q.worldId],
    ];
    return makeFrozenRecord(entries);
  }

  function checkReplay(replayKey, quoteId, intentDigest) {
    const prior = executedCommands.get(replayKey);
    if (prior) {
      if (prior.quoteId === quoteId && prior.intentDigest === intentDigest) {
        return fail('REPLAY_REJECTED', 'duplicate_command', '该交易指令已执行，无法重复提交。');
      }
      return fail('COMMAND_CONFLICT', 'command_conflict', '交易指令与先前记录冲突。');
    }
    if (pendingByCommand.has(replayKey)) {
      return fail('DUPLICATE_COMMAND', 'command_in_flight', '该交易指令正在待提交中。');
    }
    if (consumedQuotes.has(quoteId)) {
      return fail('QUOTE_ALREADY_USED', 'quote_already_used', '该报价已成交，无法重复使用。');
    }
    return null;
  }

  function quote(rawCtx) {
    if (disposed) {
      return fail('DISPOSED', 'trade_port_disposed', '私人交易端口已关闭。');
    }
    if (inCriticalSection) {
      return fail('REENTRANT_CALL', 'reentrant_call', '禁止在交易结算过程中重入调用。');
    }
    inCriticalSection = true;
    try {
      const aliveErr = checkServicesAlive();
      if (aliveErr) return aliveErr;

      const parsedCtx = parseRequestContext(rawCtx, 'quote');
      if (!parsedCtx.ok) return parsedCtx.error;
      const ctx = parsedCtx.value;

      const scopeErr = verifyRoomScope(ctx.scope);
      if (scopeErr) return scopeErr;

      const nowRes = resolveNowSec(ctx);
      if (!nowRes.ok) return fail('SERVICE_ERROR', nowRes.reason, '无法读取当前时间。');
      const nowSec = nowRes.sec;

      pruneQuotes(nowSec, ctx.scope);

      const refusalErr = checkTradeRefusal(ctx.npcId, ctx.actor.actorId, ctx.scope);
      if (refusalErr) return refusalErr;

      const metaRes = readNpcTradeMeta(ctx.npcId);
      if (!metaRes.ok) return fail('SERVICE_ERROR', metaRes.reason, '读取居民交易信息失败。');
      const npcMeta = metaRes.value;
      if (npcMeta && npcMeta.tradeEnabled === false) {
        return fail('REFUSED', 'trade_disabled', '今天不做这笔买卖。');
      }

      if (ctx.inventoryId !== null && npcMeta?.inventoryId && ctx.inventoryId !== npcMeta.inventoryId) {
        return fail('INVALID_REQUEST', 'inventory_id_mismatch', '居民库存标识不一致。');
      }
      const npcInventoryId = ctx.inventoryId ?? npcMeta?.inventoryId ?? ctx.npcId;
      if (!isValidInventoryId(npcInventoryId)) {
        return fail('INVALID_REQUEST', 'invalid_inventory_id', '居民库存标识无效。');
      }

      const side = ctx.intent.side;
      const buyerId = side === 'buy' ? ctx.actor.actorId : npcInventoryId;
      const sellerId = side === 'buy' ? npcInventoryId : ctx.actor.actorId;
      if (buyerId === sellerId || ctx.actor.actorId === ctx.npcId || ctx.actor.actorId === npcInventoryId) {
        return fail('INVALID_REQUEST', 'self_trade_forbidden', '不能与自己交易。');
      }

      const accErr = verifyAccountsAndContainers(buyerId, sellerId, side);
      if (accErr) return accErr;

      const instanceId = hasOwn(ctx.intent, 'instanceId') ? ctx.intent.instanceId : null;
      const stockRes = resolveSellerStockRow(sellerId, ctx.intent.itemId, instanceId, ctx.intent.quantity, side);
      if (!stockRes.ok) return stockRes.error;

      const priceRes = resolveUnitPriceCp(
        ctx.npcId,
        npcMeta,
        ctx.intent.itemId,
        instanceId,
        stockRes.row,
        side,
        ctx.actor.actorId,
        ctx.scope,
        npcInventoryId,
      );
      if (!priceRes.ok) {
        return fail('INVALID_PRICE', priceRes.reason, '商品价格无效。');
      }
      if (!priceRes.present) {
        return fail('NO_PRICE', 'no_price', '该物品未明码标价。');
      }
      const unitPriceCp = priceRes.cp;
      const totalCostCp = unitPriceCp * ctx.intent.quantity;
      if (!isPosSafeInt(totalCostCp)) {
        return fail('INVALID_AMOUNT', 'price_overflow', '交易金额超出安全范围。');
      }

      const quotaDetails = makeFrozenRecord([
        ['actorId', ctx.actor.actorId],
        ['buyerId', buyerId],
        ['commandId', ctx.commandId],
        ...(instanceId !== null ? [['instanceId', instanceId]] : []),
        ['itemId', ctx.intent.itemId],
        ['npcId', ctx.npcId],
        ['quantity', ctx.intent.quantity],
        ['scope', ctx.scope],
        ['sellerId', sellerId],
        ['side', side],
        ['totalCostCp', totalCostCp],
        ['unitPriceCp', unitPriceCp],
      ]);
      const quotaErr = verifyQuota(quotaDetails);
      if (quotaErr) return quotaErr;

      const invRevRes = readSafeRevision(cfg.inventory.getRevision, 'invalid_inventory_revision');
      if (!invRevRes.ok) return fail('SERVICE_ERROR', invRevRes.reason, '读取库存版本失败。');
      const ledgerRevRes = readSafeRevision(cfg.ledger.getRevision, 'invalid_ledger_revision');
      if (!ledgerRevRes.ok) return fail('SERVICE_ERROR', ledgerRevRes.reason, '读取账簿版本失败。');
      const spatialRevRes = resolveCurrentSpatialRevision(ctx);
      if (!spatialRevRes.ok) return fail('SERVICE_ERROR', spatialRevRes.reason, '读取空间版本失败。');

      let priceRevision = null;
      if (cfg.getPriceRevision) {
        const prRes = readSafeRevision(cfg.getPriceRevision, 'invalid_price_revision');
        if (!prRes.ok) return fail('SERVICE_ERROR', prRes.reason, '读取价目版本失败。');
        priceRevision = prRes.value;
      }

      if (!evictOldestQuoteIfFull()) {
        return fail('TOO_MANY_QUOTES', 'too_many_quotes', '待处理报价过多，请稍后再试。');
      }

      const expiresAtSec = nowSec + cfg.quoteTtlSec;
      if (!Number.isFinite(expiresAtSec)) {
        return fail('SERVICE_ERROR', 'invalid_expiry', '报价过期时间无效。');
      }

      quoteSeq += 1;
      const quoteId = makeQuoteId(ctx.scope, ctx.npcId, quoteSeq);
      const quoteObj = makeFrozenRecord([
        ['actorId', ctx.actor.actorId],
        ['bindingEpoch', ctx.bindingEpoch ?? 0],
        ['buyerId', buyerId],
        ['cpPerGp', CP_PER_GP],
        ['currency', CURRENCY_UNIT],
        ['currencyMinorUnit', CURRENCY_MINOR_UNIT],
        ['domainId', ctx.domainId],
        ['epoch', ctx.scope.epoch],
        ['expiresAtSec', expiresAtSec],
        ['floorId', ctx.floorId],
        ...(instanceId !== null ? [['instanceId', instanceId]] : []),
        ['inventoryRevision', invRevRes.value],
        ['issuedAtSec', nowSec],
        ['itemId', ctx.intent.itemId],
        ['ledgerRevision', ledgerRevRes.value],
        ['marketScope', 'personal'],
        ['npcId', ctx.npcId],
        ['npcRevision', ctx.npcRevision],
        ...(priceRevision !== null ? [['priceRevision', priceRevision]] : []),
        ['quantity', ctx.intent.quantity],
        ['quoteId', quoteId],
        ['roomId', ctx.scope.roomId],
        ['sellerId', sellerId],
        ['side', side],
        ['spatialRevision', spatialRevRes.value],
        ['totalCostCp', totalCostCp],
        ['totalCostGp', cpToGp(totalCostCp)],
        ['ttlSec', cfg.quoteTtlSec],
        ['unitPriceCp', unitPriceCp],
        ['unitPriceGp', cpToGp(unitPriceCp)],
        ['worldId', ctx.scope.worldId],
      ]);

      quotes.set(quoteId, {
        quote: quoteObj,
        npcInventoryId,
        residentId: ctx.residentId,
        pendingTx: null,
      });

      return Object.freeze({
        ok: true,
        tradeKind: 'personal',
        marketScope: 'personal',
        quote: quoteObj,
      });
    } finally {
      inCriticalSection = false;
    }
  }

  function prepare(rawCtx) {
    if (disposed) {
      return fail('DISPOSED', 'trade_port_disposed', '私人交易端口已关闭。');
    }
    if (inCriticalSection) {
      return fail('REENTRANT_CALL', 'reentrant_call', '禁止在交易结算过程中重入调用。');
    }
    inCriticalSection = true;
    try {
      const aliveErr = checkServicesAlive();
      if (aliveErr) return aliveErr;

      const parsedCtx = parseRequestContext(rawCtx, 'accept');
      if (!parsedCtx.ok) return parsedCtx.error;
      const ctx = parsedCtx.value;

      const scopeErr = verifyRoomScope(ctx.scope);
      if (scopeErr) return scopeErr;

      const nowRes = resolveNowSec(ctx);
      if (!nowRes.ok) return fail('SERVICE_ERROR', nowRes.reason, '无法读取当前时间。');
      const preparedNowSec = nowRes.sec;
      const clockAtPrepare = nowRes.clockSec;

      const quoteId = ctx.intent.quoteId;
      const scopedCommandId = makeScopedCommandId(ctx.scope, ctx.actor.actorId, ctx.commandId);
      const replayKey = scopedCommandId;

      const replayErr = checkReplay(replayKey, quoteId, ctx.intentDigest);
      if (replayErr) return replayErr;

      const stored = quotes.get(quoteId);
      if (!stored) {
        if (expiredQuotes.has(quoteId)) {
          return fail('EXPIRED_QUOTE', 'quote_expired', '这份报价已经过期，请重新询价。');
        }
        if (invalidatedQuotes.has(quoteId)) {
          return fail('QUOTE_INVALIDATED', 'quote_invalidated', '该报价已失效，请重新询价。');
        }
        return fail('INVALID_QUOTE', 'invalid_quote', '报价无效或已失效，请重新询价。');
      }
      if (stored.pendingTx !== null) {
        return fail('QUOTE_IN_FLIGHT', 'quote_in_flight', '该报价正在待提交中。');
      }
      if (activePrepared.size >= cfg.maxPendingPrepared) {
        return fail('TOO_MANY_PENDING', 'too_many_pending_trades', '待提交的交易过多，请稍后重试。');
      }

      const check = validateStoredQuote(stored, ctx, preparedNowSec, { evictOnStale: true });
      if (!check.ok) return check.error;

      const q = stored.quote;
      const balBeforeRes = readSafeBalanceCp(q.actorId);
      if (!balBeforeRes.ok) return fail('SERVICE_ERROR', balBeforeRes.reason, '读取余额失败。');
      const prevCanTrade = computeCanTrade(q.npcId, check.npcMeta, stored.npcInventoryId);

      // Dry-run across a rolled-back savepoint so capacity, funds, and public projection
      // are verified before commit without mutating live services or publishing events.
      const dryBundle = captureSharedSavepoint(false, true);
      if (!dryBundle.ok) {
        return fail('SAVEPOINT_FAILED', dryBundle.reason, '无法创建交易保存点。', {
          ...(dryBundle.error ? { error: dryBundle.error } : null),
          ...(dryBundle.cleanupErrors?.length ? { cleanupErrors: Object.freeze(dryBundle.cleanupErrors) } : null),
        });
      }

      let dryCoordParsed = null;
      let dryError = null;
      let projectedBalAfterCp = balBeforeRes.value;
      let projectedRemaining = 0;
      let projectedLedgerRev = q.ledgerRevision;
      let projectedInvRev = q.inventoryRevision;
      let nextCanTrade = prevCanTrade;

      const dryCleanupErrors = [];
      try {
        const tradeReq = buildCoordinatorRequest(q, check.itemLine, scopedCommandId, ctx.distanceM, preparedNowSec);
        let rawTx;
        try {
          rawTx = cfg.coordinator.executeTrade(tradeReq, { suppressBusPublish: true });
        } catch (err) {
          dryError = fail('COMMIT_FAILED', 'coordinator_trade_failed', '交易预演失败。', {
            error: toErrorMessage(err),
          });
        }
        if (!dryError) {
          dryCoordParsed = parseCoordinatorResult(rawTx);
          if (!dryCoordParsed.ok) {
            dryError = dryCoordParsed.error;
          }
        }
        if (!dryError) {
          const balAfterRes = readSafeBalanceCp(q.actorId);
          const lRevRes = readSafeRevision(cfg.ledger.getRevision, 'invalid_ledger_revision');
          const iRevRes = readSafeRevision(cfg.inventory.getRevision, 'invalid_inventory_revision');
          const remRes = check.instanceId !== null
            ? { ok: true, value: 0 }
            : readSafeItemCount(q.sellerId, { itemId: q.itemId, uninstancedOnly: true });
          if (!balAfterRes.ok || !lRevRes.ok || !iRevRes.ok || !remRes.ok) {
            dryError = fail('SERVICE_ERROR', 'dry_run_read_failed', '交易预演结果读取失败。');
          } else {
            projectedBalAfterCp = balAfterRes.value;
            projectedLedgerRev = lRevRes.value;
            projectedInvRev = iRevRes.value;
            projectedRemaining = remRes.value;
            nextCanTrade = computeCanTrade(q.npcId, check.npcMeta, stored.npcInventoryId);
          }
        }
      } finally {
        rollbackSavepointsLifo(dryBundle.steps, dryCleanupErrors);
        dryBundle.sharedSink.length = 0;
      }

      if (dryCleanupErrors.length > 0) {
        return fail('ROLLBACK_FAILED', 'dry_run_rollback_failed', '交易预演回滚失败。', {
          ...(dryError ? { error: dryError.reason } : null),
          cleanupErrors: Object.freeze(dryCleanupErrors),
        });
      }
      if (dryError) return dryError;

      const publicChanged = prevCanTrade !== nextCanTrade;
      const preparedReceipt = buildPrivateReceipt({
        q,
        commandId: ctx.commandId,
        instanceId: check.instanceId,
        transactionId: dryCoordParsed.transactionId,
        balanceBeforeCp: balBeforeRes.value,
        balanceAfterCp: projectedBalAfterCp,
        remainingStock: projectedRemaining,
        ledgerRevision: projectedLedgerRev,
        inventoryRevision: projectedInvRev,
        affinityUpdated: Boolean(cfg.affinity?.isMutating),
      });

      const tx = {
        state: 'prepared',
        stored,
        quote: q,
        ctx,
        replayKey,
        scopedCommandId,
        preparedNowSec,
        clockAtPrepare,
        commitBundle: null,
        committedLedgerRev: null,
        committedInvRev: null,
        committedAffinityRev: null,
        releasePending() {
          activePrepared.delete(tx);
          if (pendingByCommand.get(replayKey) === tx) {
            pendingByCommand.delete(replayKey);
          }
          if (stored.pendingTx === tx) {
            stored.pendingTx = null;
          }
        },
        forceAbort() {
          if (tx.state !== 'prepared') return;
          tx.state = 'aborted';
          tx.releasePending();
        },
      };

      stored.pendingTx = tx;
      activePrepared.add(tx);
      pendingByCommand.set(replayKey, tx);

      function abort() {
        if (tx.state === 'aborted') {
          return Object.freeze({ ok: true, aborted: true, alreadyAborted: true });
        }
        if (tx.state === 'committed') {
          return fail('ALREADY_COMMITTED', 'already_committed', '交易事务已提交，无法中止。');
        }
        if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
          return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '交易事务已回滚。');
        }
        tx.state = 'aborted';
        tx.releasePending();
        return Object.freeze({ ok: true, aborted: true });
      }

      function commit() {
        if (tx.state === 'committed') {
          return fail('ALREADY_COMMITTED', 'already_committed', '交易事务只能提交一次。');
        }
        if (tx.state === 'aborted') {
          return fail('TX_ABORTED', 'tx_aborted', '交易事务已中止或失效。');
        }
        if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
          return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '交易事务已回滚。');
        }
        if (disposed) {
          tx.forceAbort();
          return fail('DISPOSED', 'trade_port_disposed', '私人交易端口已关闭。');
        }
        if (inCriticalSection) {
          return fail('REENTRANT_CALL', 'reentrant_call', '禁止在交易结算过程中重入调用。');
        }
        inCriticalSection = true;
        try {
          const curAliveErr = checkServicesAlive();
          if (curAliveErr) {
            tx.forceAbort();
            return curAliveErr;
          }
          const curScopeErr = verifyRoomScope(ctx.scope);
          if (curScopeErr) {
            tx.forceAbort();
            return curScopeErr;
          }

          let commitNowSec = preparedNowSec;
          if (cfg.clock) {
            const curClock = readClockSec();
            if (!curClock.ok) {
              tx.forceAbort();
              return fail('SERVICE_ERROR', curClock.reason, '无法读取当前时间。');
            }
            if (curClock.present) {
              if (clockAtPrepare === null || curClock.sec !== clockAtPrepare || preparedNowSec === clockAtPrepare) {
                commitNowSec = curClock.sec;
              }
            }
          }

          const liveStored = quotes.get(q.quoteId);
          if (liveStored !== stored || executedCommands.has(replayKey) || consumedQuotes.has(q.quoteId)) {
            tx.forceAbort();
            if (consumedQuotes.has(q.quoteId) || executedCommands.has(replayKey)) {
              return fail('REPLAY_REJECTED', 'duplicate_command', '该交易指令已执行，无法重复提交。');
            }
            return fail('QUOTE_INVALIDATED', 'quote_invalidated', '该报价已失效，请重新询价。');
          }

          const curCheck = validateStoredQuote(stored, ctx, commitNowSec, { evictOnStale: true });
          if (!curCheck.ok) {
            tx.forceAbort();
            return curCheck.error;
          }

          const curBalBeforeRes = readSafeBalanceCp(q.actorId);
          if (!curBalBeforeRes.ok) {
            tx.forceAbort();
            return fail('SERVICE_ERROR', curBalBeforeRes.reason, '读取余额失败。');
          }

          const bundle = captureSharedSavepoint(true, true);
          if (!bundle.ok) {
            tx.forceAbort();
            return fail('SAVEPOINT_FAILED', bundle.reason, '无法创建交易保存点。', {
              ...(bundle.error ? { error: bundle.error } : null),
              ...(bundle.cleanupErrors?.length ? { cleanupErrors: Object.freeze(bundle.cleanupErrors) } : null),
            });
          }

          const failAndRollback = errRes => {
            const cleanupErrors = [];
            rollbackSavepointsLifo(bundle.steps, cleanupErrors);
            bundle.sharedSink.length = 0;
            tx.forceAbort();
            if (cleanupErrors.length > 0) {
              return fail(errRes.code, errRes.reason, errRes.reasonZh, {
                ...(hasOwn(errRes, 'error') ? { error: errRes.error } : null),
                cleanupErrors: Object.freeze(cleanupErrors),
              });
            }
            return errRes;
          };

          const tradeReq = buildCoordinatorRequest(
            q,
            curCheck.itemLine,
            scopedCommandId,
            ctx.distanceM,
            commitNowSec,
          );
          let rawTx;
          try {
            rawTx = cfg.coordinator.executeTrade(tradeReq, { suppressBusPublish: false });
          } catch (err) {
            return failAndRollback(fail('COMMIT_FAILED', 'coordinator_trade_failed', '交易结算失败。', {
              error: toErrorMessage(err),
            }));
          }
          const parsedTx = parseCoordinatorResult(rawTx);
          if (!parsedTx.ok) {
            return failAndRollback(parsedTx.error);
          }

          let affinityUpdated = false;
          if (cfg.affinity && cfg.affinity.isMutating) {
            const affPayload = makeFrozenRecord([
              ['actorId', q.actorId],
              ['buyerId', q.buyerId],
              ['commandId', ctx.commandId],
              ['gameSec', commitNowSec],
              ...(curCheck.instanceId !== null ? [['instanceId', curCheck.instanceId]] : []),
              ['itemId', q.itemId],
              ['npcId', q.npcId],
              ['quantity', q.quantity],
              ['quoteId', q.quoteId],
              ...(stored.residentId !== null ? [['residentId', stored.residentId]] : []),
              ['scope', ctx.scope],
              ['sellerId', q.sellerId],
              ['side', q.side],
              ['totalCostCp', q.totalCostCp],
              ['unitPriceCp', q.unitPriceCp],
            ]);
            let affRes;
            try {
              affRes = cfg.affinity.writeTrade(affPayload);
            } catch (err) {
              return failAndRollback(fail('RELATION_FAILED', 'affinity_update_failed', '更新关系状态失败，已回滚交易。', {
                error: toErrorMessage(err),
              }));
            }
            if (isThenable(affRes)) {
              return failAndRollback(fail('RELATION_FAILED', 'async_result_unsupported', '关系服务返回了异步对象，已回滚交易。'));
            }
            if (affRes && typeof affRes === 'object') {
              if (hasDangerousOwnKey(affRes)) {
                return failAndRollback(fail('RELATION_FAILED', 'dangerous_property', '关系服务返回非法字段，已回滚交易。'));
              }
              const okDesc = readOwnData(affRes, 'ok');
              if (!okDesc.ok || okDesc.value === false) {
                const cDesc = readOwnData(affRes, 'code');
                const rDesc = readOwnData(affRes, 'reason');
                const zDesc = readOwnData(affRes, 'reasonZh');
                return failAndRollback(fail(
                  cDesc.ok && typeof cDesc.value === 'string' && cDesc.value.length > 0 ? cDesc.value : 'RELATION_FAILED',
                  !okDesc.ok
                    ? okDesc.reason
                    : (rDesc.ok && typeof rDesc.value === 'string' && rDesc.value.length > 0
                      ? rDesc.value
                      : 'affinity_update_failed'),
                  zDesc.ok && typeof zDesc.value === 'string' && zDesc.value.length > 0
                    ? zDesc.value
                    : '更新关系状态失败，已回滚交易。',
                ));
              }
            }
            affinityUpdated = true;
          }

          const balAfterRes = readSafeBalanceCp(q.actorId);
          const lRevRes = readSafeRevision(cfg.ledger.getRevision, 'invalid_ledger_revision');
          const iRevRes = readSafeRevision(cfg.inventory.getRevision, 'invalid_inventory_revision');
          const remRes = curCheck.instanceId !== null
            ? { ok: true, value: 0 }
            : readSafeItemCount(q.sellerId, { itemId: q.itemId, uninstancedOnly: true });
          if (!balAfterRes.ok || !lRevRes.ok || !iRevRes.ok || !remRes.ok) {
            return failAndRollback(fail('SERVICE_ERROR', 'commit_read_failed', '读取成交结果失败，已回滚交易。'));
          }

          let committedAffinityRev = null;
          if (cfg.affinity && cfg.affinity.isMutating && cfg.affinity.getRevision) {
            const aRevRes = readSafeRevision(cfg.affinity.getRevision, 'invalid_affinity_revision');
            if (!aRevRes.ok) {
              return failAndRollback(fail('SERVICE_ERROR', aRevRes.reason, '读取关系版本失败，已回滚交易。'));
            }
            committedAffinityRev = aRevRes.value;
          }

          const receipt = buildPrivateReceipt({
            q,
            commandId: ctx.commandId,
            instanceId: curCheck.instanceId,
            transactionId: parsedTx.transactionId,
            balanceBeforeCp: curBalBeforeRes.value,
            balanceAfterCp: balAfterRes.value,
            remainingStock: remRes.value,
            ledgerRevision: lRevRes.value,
            inventoryRevision: iRevRes.value,
            affinityUpdated,
          });

          quotes.delete(q.quoteId);
          pushBoundedSet(consumedQuotes, q.quoteId, cfg.maxExecutedQuotes);
          pushBoundedMap(executedCommands, replayKey, {
            commandId: ctx.commandId,
            quoteId: q.quoteId,
            intentDigest: ctx.intentDigest,
            actorId: q.actorId,
            npcId: q.npcId,
          }, cfg.maxExecutedQuotes);

          tx.commitBundle = bundle;
          tx.committedLedgerRev = lRevRes.value;
          tx.committedInvRev = iRevRes.value;
          tx.committedAffinityRev = committedAffinityRev;
          tx.state = 'committed';
          tx.releasePending();

          commitSharedSavepoint(bundle);

          return Object.freeze({
            ok: true,
            commandId: ctx.commandId,
            quoteId: q.quoteId,
            receipt,
            privateResult: receipt,
          });
        } finally {
          inCriticalSection = false;
        }
      }

      function rollback() {
        if (tx.state === 'prepared') {
          return fail('NOT_COMMITTED', 'not_committed', '未提交的交易请使用中止接口。');
        }
        if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
          return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '交易事务已回滚。');
        }
        if (tx.state === 'aborted') {
          return fail('TX_ABORTED', 'tx_aborted', '交易事务已中止或失效。');
        }
        if (disposed) {
          return fail('DISPOSED', 'trade_port_disposed', '私人交易端口已关闭。');
        }
        if (inCriticalSection) {
          return fail('REENTRANT_CALL', 'reentrant_call', '禁止在交易结算过程中重入调用。');
        }
        inCriticalSection = true;
        try {
          const curLedgerRev = readSafeRevision(cfg.ledger.getRevision, 'invalid_ledger_revision');
          const curInvRev = readSafeRevision(cfg.inventory.getRevision, 'invalid_inventory_revision');
          if (!curLedgerRev.ok || !curInvRev.ok) {
            return fail('SERVICE_ERROR', 'rollback_read_failed', '无法校验当前版本，回滚中止。');
          }
          if (curLedgerRev.value !== tx.committedLedgerRev || curInvRev.value !== tx.committedInvRev) {
            return fail('STALE_REVISION', 'rollback_revision_conflict', '账目或库存已有后续变更，无法回滚。');
          }
          if (tx.committedAffinityRev !== null && cfg.affinity?.getRevision) {
            const curAffRev = readSafeRevision(cfg.affinity.getRevision, 'invalid_affinity_revision');
            if (!curAffRev.ok || curAffRev.value !== tx.committedAffinityRev) {
              return fail('STALE_REVISION', 'rollback_revision_conflict', '关系已有后续变更，无法回滚。');
            }
          }

          // Reverse order (LIFO): restore internal quote/replay state first, then domain savepoints.
          consumedQuotes.delete(q.quoteId);
          executedCommands.delete(replayKey);
          stored.pendingTx = null;
          quotes.set(q.quoteId, stored);

          const cleanupErrors = [];
          rollbackSavepointsLifo(tx.commitBundle.steps, cleanupErrors);
          tx.commitBundle = null;

          if (cleanupErrors.length > 0) {
            tx.state = 'rollback_failed';
            return fail('ROLLBACK_FAILED', 'rollback_failed', '回滚交易时清理失败。', {
              quoteId: q.quoteId,
              cleanupErrors: Object.freeze(cleanupErrors),
            });
          }

          tx.state = 'rolled_back';
          return Object.freeze({
            ok: true,
            rolledBack: true,
            commandId: ctx.commandId,
            quoteId: q.quoteId,
          });
        } finally {
          inCriticalSection = false;
        }
      }

      return Object.freeze({
        ok: true,
        commandId: ctx.commandId,
        quoteId: q.quoteId,
        publicChanged,
        bumpRevision: publicChanged,
        ...(nextCanTrade === true || prevCanTrade !== false ? { nextCanTrade } : null),
        privateResult: preparedReceipt,
        commit,
        rollback,
        abort,
      });
    } finally {
      inCriticalSection = false;
    }
  }

  function invalidate(rawFilter = undefined) {
    if (disposed) {
      return Object.freeze({ ok: true, disposed: true, invalidatedQuotes: 0, abortedPrepared: 0 });
    }
    if (inCriticalSection) {
      return fail('REENTRANT_CALL', 'reentrant_call', '禁止在交易结算过程中重入调用。');
    }
    inCriticalSection = true;
    try {
      let filter = Object.create(null);
      let hasNowSec = false;
      let nowSec = null;
      let expiredOnly = false;
      let beforeGameSec = null;

      if (rawFilter !== undefined) {
        const ancestors = new WeakSet();
        const scanned = scanPlainRecord(rawFilter, 'invalid_filter', 24, ancestors);
        if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '失效过滤条件无效。');
        const bad = checkAllowedKeys(scanned.keys, ALLOWED_INVALIDATE_KEYS, key =>
          (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_field'));
        if (bad) return fail('INVALID_REQUEST', bad, '失效过滤条件包含非法字段。');
        const f = scanned.value;
        for (let i = 0; i < scanned.keys.length; i += 1) {
          if (f[scanned.keys[i]] === undefined) {
            return fail('INVALID_REQUEST', 'explicit_undefined', '失效过滤条件包含未定义字段。');
          }
        }
        if (hasOwn(f, 'scope')) {
          ancestors.add(rawFilter);
          try {
            const scRes = readScopeRecord(f.scope, ancestors, false);
            if (!scRes.ok) return fail('INVALID_REQUEST', scRes.reason, '失效范围无效。');
            if (scRes.value.worldId !== undefined) filter.worldId = scRes.value.worldId;
            if (scRes.value.roomId !== undefined) filter.roomId = scRes.value.roomId;
            if (scRes.value.epoch !== undefined) filter.epoch = scRes.value.epoch;
          } finally {
            ancestors.delete(rawFilter);
          }
        }
        const idKeys = ['quoteId', 'actorId', 'npcId', 'sellerId', 'buyerId', 'itemId', 'worldId', 'roomId', 'epoch'];
        for (let i = 0; i < idKeys.length; i += 1) {
          const k = idKeys[i];
          if (!hasOwn(f, k)) continue;
          if (!isCanonicalId(f[k])) return fail('INVALID_REQUEST', `invalid_${k}`, '失效过滤标识无效。');
          if (filter[k] !== undefined && filter[k] !== f[k]) {
            return fail('INVALID_REQUEST', 'scope_conflict', '失效过滤范围冲突。');
          }
          filter[k] = f[k];
        }
        if (hasOwn(f, 'nowSec')) {
          if (!isNonNegFinite(f.nowSec)) return fail('INVALID_REQUEST', 'invalid_now_sec', '时间戳无效。');
          hasNowSec = true;
          nowSec = cleanZero(f.nowSec);
        }
        if (hasOwn(f, 'beforeGameSec')) {
          if (!isNonNegFinite(f.beforeGameSec)) return fail('INVALID_REQUEST', 'invalid_before_game_sec', '时间阈值无效。');
          beforeGameSec = cleanZero(f.beforeGameSec);
        }
        if (hasOwn(f, 'expiredOnly')) {
          if (typeof f.expiredOnly !== 'boolean') return fail('INVALID_REQUEST', 'invalid_expired_only', '过期过滤标志无效。');
          expiredOnly = f.expiredOnly;
        }
        if (hasOwn(f, 'reason') && typeof f.reason !== 'string') {
          return fail('INVALID_REQUEST', 'invalid_reason', '失效原因无效。');
        }
        if (expiredOnly && !hasNowSec) {
          const clockRes = readClockSec();
          if (!clockRes.ok || !clockRes.present) {
            return fail('INVALID_REQUEST', 'missing_now_sec', '按过期清理时必须提供当前时间。');
          }
          hasNowSec = true;
          nowSec = clockRes.sec;
        }
      }

      const matchesQuote = q => {
        if (filter.quoteId !== undefined && q.quoteId !== filter.quoteId) return false;
        if (filter.actorId !== undefined
            && q.actorId !== filter.actorId
            && q.buyerId !== filter.actorId
            && q.sellerId !== filter.actorId) return false;
        if (filter.npcId !== undefined && q.npcId !== filter.npcId) return false;
        if (filter.sellerId !== undefined && q.sellerId !== filter.sellerId) return false;
        if (filter.buyerId !== undefined && q.buyerId !== filter.buyerId) return false;
        if (filter.itemId !== undefined && q.itemId !== filter.itemId) return false;
        if (filter.worldId !== undefined && q.worldId !== filter.worldId) return false;
        if (filter.roomId !== undefined && q.roomId !== filter.roomId) return false;
        if (filter.epoch !== undefined && q.epoch !== filter.epoch) return false;
        if (beforeGameSec !== null && q.issuedAtSec >= beforeGameSec) return false;
        if (expiredOnly || hasNowSec) {
          const isExpired = nowSec >= q.expiresAtSec || nowSec < q.issuedAtSec;
          if (!isExpired) return false;
        }
        return true;
      };

      let abortedCount = 0;
      const pendingList = [...activePrepared];
      for (let i = pendingList.length - 1; i >= 0; i -= 1) {
        const tx = pendingList[i];
        if (matchesQuote(tx.quote)) {
          tx.forceAbort();
          abortedCount += 1;
        }
      }

      let invalidatedCount = 0;
      const markSet = (expiredOnly || hasNowSec) ? expiredQuotes : invalidatedQuotes;
      for (const [qId, entry] of [...quotes]) {
        if (matchesQuote(entry.quote)) {
          quotes.delete(qId);
          pushBoundedSet(markSet, qId, cfg.maxExecutedQuotes);
          invalidatedCount += 1;
        }
      }

      return Object.freeze({
        ok: true,
        invalidatedQuotes: invalidatedCount,
        abortedPrepared: abortedCount,
      });
    } finally {
      inCriticalSection = false;
    }
  }

  function dispose() {
    if (disposed) {
      return Object.freeze({ ok: true, disposed: true });
    }
    if (inCriticalSection) {
      return fail('REENTRANT_CALL', 'reentrant_call', '禁止在交易结算过程中重入关闭端口。');
    }
    disposed = true;
    const cleanupErrors = [];
    const pendingList = [...activePrepared];
    for (let i = pendingList.length - 1; i >= 0; i -= 1) {
      try {
        pendingList[i].forceAbort();
      } catch (err) {
        cleanupErrors.push(`abort_threw:${toErrorMessage(err)}`);
      }
    }
    activePrepared.clear();
    pendingByCommand.clear();
    quotes.clear();
    executedCommands.clear();
    consumedQuotes.clear();
    expiredQuotes.clear();
    invalidatedQuotes.clear();

    if (cfg.onDispose) {
      try {
        cfg.onDispose();
      } catch (err) {
        cleanupErrors.push(`on_dispose_threw:${toErrorMessage(err)}`);
      }
    }

    if (cleanupErrors.length > 0) {
      return Object.freeze({
        ok: false,
        disposed: true,
        reason: 'dispose_cleanup_failed',
        cleanupErrors: Object.freeze(cleanupErrors),
      });
    }
    return Object.freeze({ ok: true, disposed: true });
  }

  function canTrade(npcId) {
    if (disposed || inCriticalSection) return false;
    return computeCanTrade(npcId);
  }

  return Object.freeze({
    quote,
    prepare,
    invalidate,
    dispose,
    canTrade,
  });
}
