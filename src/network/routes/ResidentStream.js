/**
 * @file src/network/routes/ResidentStream.js
 * Partitioned host-authoritative resident stream watermarks, bounded delta ring,
 * per-subscription visibility projection, chunked snapshot reassembly, and
 * atomic client view swap (Turn 23 WP-23U, `docs/TURN23_WORLD_MODEL_PLAN.md`
 * sections 1 and 3.3).
 *
 * Guarantees:
 * - Zero mutable module state, zero second clock or timer APIs, zero randomness,
 *   zero DOM/Three.js/Node-only imports, and zero static circular imports.
 * - Watermarks are strictly independent of warfront and `RegionDeltaStore`
 *   revision numbers. Never accesses `RegionDeltaStore` private fields or maps;
 *   when an optional `regionStore` is supplied and a cursor carries
 *   `regionAnchor`, verifies continuity solely through the public synchronous
 *   `readContinuity(regionKey, anchor)` method.
 * - Validates every wire page through `readResidentPage` from
 *   `./ResidentProtocol.js` (single source of truth for schema, canonical sort
 *   order, privacy/identity exclusions, and byte budgets).
 * - Own enumerable data descriptors only on all external records and arrays;
 *   rejects getters/accessors, non-enumerable properties, symbol keys, custom
 *   prototypes, dangerous keys (`__proto__`, `constructor`, `prototype`),
 *   cycles, sparse/expando arrays, unknown fields, and implicit coercions.
 * - Per-peer visible sets filter hidden/private residents without advancing the
 *   peer's public watermark or creating phantom gaps. Silent frames emit no
 *   spurious delta revisions.
 * - All ring buffers, tombstone maps, peer trackers, pending snapshot chunks,
 *   and duplicate-detection sets are strictly bounded; insufficient `limits`
 *   reject stream startup synchronously with an error carrying `.reason`.
 * - Multi-chunk snapshots share identical scope, base/revision, tick, total,
 *   and full assembled SHA-256 `digest`, and are staged and atomically swapped
 *   only after every chunk arrives and matches the digest. Failed or tampered
 *   pages leave the committed view completely untouched.
 * - Explicitly tags all 8 lifecycle/fault conditions via `flags` (and `reason`):
 *   - sequence gap: `'gap'`
 *   - history/backlog pruning: `'pruned'` (plus `'backlog_exceeded'`)
 *   - missing page/chunk/snapshot: `'missing_page'`
 *   - resident removal/tombstone: `'tombstone'`
 *   - duplicate page/chunk: `'duplicate'`
 *   - out-of-order / stale / tick regression: `'out_of_order'`
 *   - cross-epoch / cross-scope: `'epoch_mismatch'`
 *   - snapshot rebuild / reset: `'rebuild'`
 *
 * Named exports and planned downstream consumers:
 * - `createResidentStream`: `WP-23AI` (`src/network/routes/RoomResidents.js`),
 *   `WP-23AV` (`src/network/HostAuthoritativeSession.js`),
 *   `WP-23AW` (`src/app/RoomResidentBinding.js` via host/guest stream state).
 */

import { parseIdentityId } from '../../core/IdentityIds.js';
import { computeCanonicalStateHash } from '../WireProtocol.js';
import { readResidentPage } from './ResidentProtocol.js';

const STREAM_PROTOCOL_VERSION = 1;
const PROTOCOL_MAX_ROWS = 256;
const PROTOCOL_MAX_REMOVED = 256;
const PROTOCOL_MAX_BYTES = 65536;
const PROTOCOL_MAX_CHUNKS = 64;

const DEFAULT_LIMITS = Object.freeze({
  maxRows: PROTOCOL_MAX_ROWS,
  maxRemoved: PROTOCOL_MAX_REMOVED,
  maxBytes: PROTOCOL_MAX_BYTES,
  maxChunks: PROTOCOL_MAX_CHUNKS,
  maxHistory: 48,
  maxHistoryBytes: 131072,
  maxBacklog: 64,
  maxResidents: 1024,
  maxTombstones: 512,
  maxPeers: 64,
});

const MAX_LIMITS = Object.freeze({
  maxRows: PROTOCOL_MAX_ROWS,
  maxRemoved: PROTOCOL_MAX_REMOVED,
  maxBytes: PROTOCOL_MAX_BYTES,
  maxChunks: PROTOCOL_MAX_CHUNKS,
  maxHistory: 512,
  maxHistoryBytes: 262144,
  maxBacklog: 1024,
  maxResidents: 4096,
  maxTombstones: 4096,
  maxPeers: 256,
});

const LIMIT_KEYS = Object.freeze(Object.keys(DEFAULT_LIMITS));
const LIMIT_KEY_SET = new Set(LIMIT_KEYS);

const OPTION_KEYS = new Set(['scope', 'limits', 'visible', 'regionStore']);
const PEER_KEYS = new Set([
  'peerId',
  'actorId',
  'subscribed',
  'subscriptionVersion',
  'subscriptionId',
  'regionKey',
]);
const CURSOR_KEYS = new Set([
  'revision',
  'digest',
  'scope',
  'subscriptionVersion',
  'subscriptionId',
  'chunkIndex',
  'chunkTotal',
  'snapshotRevision',
  'snapshotDigest',
  'needsSnapshot',
  'regionAnchor',
]);
const REGION_ANCHOR_KEYS = new Set(['epoch', 'revision', 'stateHash']);
const FORBIDDEN_PEER_KEYS = new Set([
  'passportId',
  'passport',
  'profileId',
  'accountId',
  'userId',
  'token',
  'authToken',
  'sessionToken',
  'accessToken',
  'refreshToken',
  'credentials',
  'credential',
  'signature',
  'secret',
  'secrets',
]);

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const FORBIDDEN_PEER_PREFIXES = Object.freeze(['pass_', 'prof_']);
const PERMANENT_DEATH_STATUSES = new Set(['dead', 'deceased']);

const HEX64_RE = /^[0-9a-f]{64}$/;
const TOKEN_ID_RE = /^[^\s\u0000-\u001f\u007f-\u009f]+$/;
const MAX_ID_LENGTH = 256;
const MAX_ROW_KEYS = 24;
const MAX_ACTIONS_LEN = 16;
const VALIDATE_BATCH_SIZE = 128;

const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_FLAGS = EMPTY_ARRAY;
const REBUILD_FLAGS = Object.freeze(['rebuild']);
const UTF8_ENCODER = new TextEncoder();

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const cleanZero = (value) => (value === 0 ? 0 : value);

function utf8ByteLength(text) {
  return UTF8_ENCODER.encode(text).byteLength;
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

function makeConfigError(reason, message, isRange = false) {
  const Ctor = isRange ? RangeError : TypeError;
  const err = new Ctor(message || `Invalid ResidentStream configuration: ${reason}`);
  err.code = 'ERR_INVALID_RESIDENT_STREAM_CONFIG';
  err.reason = reason;
  return err;
}

function freezeFlags(list) {
  if (!list || list.length === 0) return EMPTY_FLAGS;
  const seen = new Set();
  const out = [];
  for (let i = 0; i < list.length; i += 1) {
    const flag = list[i];
    if (typeof flag === 'string' && !seen.has(flag)) {
      seen.add(flag);
      out.push(flag);
    }
  }
  return out.length === 0 ? EMPTY_FLAGS : Object.freeze(out);
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isAsyncOrGeneratorFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tagProp = readPrototypeProperty(fn, Symbol.toStringTag);
  if (tagProp.found) {
    if (tagProp.isAccessor) return true;
    return (
      tagProp.value === 'AsyncFunction' ||
      tagProp.value === 'GeneratorFunction' ||
      tagProp.value === 'AsyncGeneratorFunction'
    );
  }
  const ctorName = fn.constructor && fn.constructor.name;
  return (
    ctorName === 'AsyncFunction' ||
    ctorName === 'GeneratorFunction' ||
    ctorName === 'AsyncGeneratorFunction'
  );
}

function isSyncFunction(fn) {
  return typeof fn === 'function' && !isAsyncOrGeneratorFunction(fn);
}

function readPrototypeProperty(obj, key) {
  let cursor = obj;
  while (cursor !== null && cursor !== undefined) {
    const desc = Object.getOwnPropertyDescriptor(cursor, key);
    if (desc) {
      if (!hasOwn(desc, 'value')) {
        return { found: true, isAccessor: true, value: undefined };
      }
      return { found: true, isAccessor: false, value: desc.value };
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return { found: false, isAccessor: false, value: undefined };
}

function hasThenableShape(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return false;
  }
  if (value instanceof Promise) {
    return true;
  }
  const thenProp = readPrototypeProperty(value, 'then');
  if (!thenProp.found) return false;
  if (thenProp.isAccessor) return true;
  return typeof thenProp.value === 'function';
}

function suppressPromiseRejection(value) {
  if (value instanceof Promise) {
    value.then(
      () => {},
      () => {}
    );
  }
}

function isNonNegativeSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isPositiveSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function isWellFormedString(value) {
  return typeof value.isWellFormed !== 'function' || value.isWellFormed();
}

function isCanonicalId(value, maxLen = MAX_ID_LENGTH) {
  return (
    typeof value === 'string' &&
    value.length >= 1 &&
    value.length <= maxLen &&
    !DANGEROUS_KEYS.has(value) &&
    isWellFormedString(value) &&
    TOKEN_ID_RE.test(value)
  );
}

function isValidPeerId(value) {
  if (!isCanonicalId(value)) return false;
  for (let i = 0; i < FORBIDDEN_PEER_PREFIXES.length; i += 1) {
    if (value.startsWith(FORBIDDEN_PEER_PREFIXES[i])) return false;
  }
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'peer';
}

function isValidActorId(value) {
  if (!isCanonicalId(value)) return false;
  if (value.startsWith('port/') || value.startsWith('system/')) return false;
  for (let i = 0; i < FORBIDDEN_PEER_PREFIXES.length; i += 1) {
    if (value.startsWith(FORBIDDEN_PEER_PREFIXES[i])) return false;
  }
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'actor';
}

function isHex64(value) {
  return typeof value === 'string' && HEX64_RE.test(value);
}

function scanRecord(value, invalidReason, maxKeys, ancestors) {
  if (ancestors && value !== null && typeof value === 'object' && ancestors.has(value)) {
    return { ok: false, reason: 'cyclic_input' };
  }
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

function readDenseArray(value, maxLen, invalidReason, tooLongReason, ancestors) {
  if (ancestors && value !== null && typeof value === 'object' && ancestors.has(value)) {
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

function formatRegionToken(regionKey) {
  return `${regionKey.worldId}::${regionKey.domainId}::${regionKey.floorId}::${regionKey.regionId}`;
}

function sameRegionKey(a, b) {
  return (
    a.worldId === b.worldId &&
    a.domainId === b.domainId &&
    a.floorId === b.floorId &&
    a.regionId === b.regionId
  );
}

function compareScope(candidate, expected) {
  if (candidate.worldId !== expected.worldId) return 'world_mismatch';
  if (candidate.roomId !== expected.roomId) return 'room_mismatch';
  if (candidate.epoch !== expected.epoch) return 'epoch_mismatch';
  if (!sameRegionKey(candidate.regionKey, expected.regionKey)) return 'region_mismatch';
  return null;
}

function validateCanonicalScope(rawScope) {
  if (rawScope === undefined) return { ok: false, reason: 'missing_scope' };
  const probe = readResidentPage({
    v: STREAM_PROTOCOL_VERSION,
    scope: rawScope,
    kind: 'snapshot',
    base: 0,
    revision: 0,
    tick: 0,
    rows: [],
    removed: [],
  });
  if (!probe.ok) return { ok: false, reason: probe.reason };
  return { ok: true, scope: probe.page.scope };
}

function validateCanonicalRegionKey(rawRegionKey, fallbackScope) {
  const probe = readResidentPage({
    v: STREAM_PROTOCOL_VERSION,
    scope: {
      worldId: fallbackScope.worldId,
      roomId: fallbackScope.roomId,
      epoch: fallbackScope.epoch,
      regionKey: rawRegionKey,
    },
    kind: 'snapshot',
    base: 0,
    revision: 0,
    tick: 0,
    rows: [],
    removed: [],
  });
  if (!probe.ok) return { ok: false, reason: probe.reason };
  return { ok: true, regionKey: probe.page.scope.regionKey };
}

function computeMinimumPageBytes(scope, maxChunks) {
  const zeroDigest = '0'.repeat(64);
  const sampleRow = {
    actions: [],
    npcId: 'n',
    position: { x: 0, y: 0, z: 0 },
    revision: 0,
    status: 'active',
  };
  const snapshotProbe = {
    base: 0,
    chunk: { index: Math.max(0, maxChunks - 1), total: Math.max(1, maxChunks) },
    digest: zeroDigest,
    kind: 'snapshot',
    removed: [],
    revision: 0,
    rows: [sampleRow],
    scope,
    tick: 0,
    v: STREAM_PROTOCOL_VERSION,
  };
  const deltaProbe = {
    base: 0,
    baseDigest: zeroDigest,
    digest: zeroDigest,
    hasMore: false,
    kind: 'delta',
    removed: ['n'],
    revision: 1,
    rows: [],
    scope,
    tick: 0,
    v: STREAM_PROTOCOL_VERSION,
  };
  const snapBytes = utf8ByteLength(JSON.stringify(snapshotProbe));
  const deltaBytes = utf8ByteLength(JSON.stringify(deltaProbe));
  return Math.max(256, snapBytes, deltaBytes);
}

function resolveLimits(rawLimits, scope) {
  const resolved = { ...DEFAULT_LIMITS };
  if (rawLimits !== undefined) {
    const scanned = scanRecord(rawLimits, 'invalid_limits', LIMIT_KEYS.length, new WeakSet());
    if (!scanned.ok) return scanned;
    const rec = scanned.value;
    for (let i = 0; i < scanned.keys.length; i += 1) {
      const key = scanned.keys[i];
      if (!LIMIT_KEY_SET.has(key)) return { ok: false, reason: 'invalid_limits' };
      const val = rec[key];
      if (typeof val !== 'number' || !Number.isSafeInteger(val)) {
        return { ok: false, reason: 'invalid_limits' };
      }
      if (val < 1) {
        return { ok: false, reason: 'insufficient_limits' };
      }
      if (val > MAX_LIMITS[key]) {
        return { ok: false, reason: 'limit_exceeds_budget' };
      }
      resolved[key] = cleanZero(val);
    }
  }
  const minPageBytes = computeMinimumPageBytes(scope, resolved.maxChunks);
  if (resolved.maxBytes < minPageBytes) {
    return { ok: false, reason: 'insufficient_page_bytes', minPageBytes };
  }
  if (resolved.maxHistoryBytes < minPageBytes) {
    return { ok: false, reason: 'insufficient_history_budget', minPageBytes };
  }
  return {
    ok: true,
    limits: Object.freeze(resolved),
    pageLimits: Object.freeze({
      maxRows: resolved.maxRows,
      maxRemoved: resolved.maxRemoved,
      maxBytes: resolved.maxBytes,
      maxChunks: resolved.maxChunks,
    }),
  };
}

function inspectRegionStore(rawStore) {
  if (rawStore === undefined) return { ok: true, store: null, readContinuity: null };
  if (rawStore === null || typeof rawStore !== 'object' || Array.isArray(rawStore)) {
    return { ok: false, reason: 'invalid_region_store' };
  }
  if (hasThenableShape(rawStore)) {
    return { ok: false, reason: 'async_region_store_unsupported' };
  }
  const prop = readPrototypeProperty(rawStore, 'readContinuity');
  if (!prop.found || prop.isAccessor || typeof prop.value !== 'function') {
    return { ok: false, reason: 'invalid_region_store' };
  }
  if (isAsyncOrGeneratorFunction(prop.value)) {
    return { ok: false, reason: 'async_region_store_unsupported' };
  }
  return { ok: true, store: rawStore, readContinuity: prop.value };
}

function computeStateDigest(scope, sortedRows) {
  return computeCanonicalStateHash({
    rows: sortedRows,
    scope,
    v: STREAM_PROTOCOL_VERSION,
  });
}

function mapToSortedRows(rowMap) {
  if (rowMap.size === 0) return EMPTY_ARRAY;
  const rows = Array.from(rowMap.values());
  rows.sort((a, b) => compareCodePoint(a.npcId, b.npcId));
  return Object.freeze(rows);
}

function rowsEqual(a, b) {
  if (a === b) return true;
  if (
    a.npcId !== b.npcId ||
    a.status !== b.status ||
    a.revision !== b.revision ||
    a.stance !== b.stance ||
    a.animState !== b.animState ||
    a.position.x !== b.position.x ||
    a.position.y !== b.position.y ||
    a.position.z !== b.position.z ||
    a.actions.length !== b.actions.length
  ) {
    return false;
  }
  for (let i = 0; i < a.actions.length; i += 1) {
    if (a.actions[i] !== b.actions[i]) return false;
  }
  return true;
}

function normalizePublishActions(rawActions, ancestors) {
  const arr = readDenseArray(
    rawActions,
    MAX_ACTIONS_LEN,
    'invalid_actions',
    'too_many_actions',
    ancestors
  );
  if (!arr.ok) return arr;
  const items = arr.value;
  const seen = new Set();
  const out = new Array(items.length);
  for (let i = 0; i < items.length; i += 1) {
    const verb = items[i];
    if (typeof verb !== 'string') return { ok: false, reason: 'invalid_action' };
    if (seen.has(verb)) return { ok: false, reason: 'duplicate_action' };
    seen.add(verb);
    out[i] = verb;
  }
  out.sort(compareCodePoint);
  return { ok: true, value: out };
}

function validateRowBatch(scope, batch) {
  if (batch.length === 0) return { ok: true, rows: [] };
  const res = readResidentPage({
    v: STREAM_PROTOCOL_VERSION,
    scope,
    kind: 'snapshot',
    base: 0,
    revision: 0,
    tick: 0,
    rows: batch,
    removed: [],
  });
  if (res.ok) return { ok: true, rows: res.page.rows };
  if (res.reason === 'page_too_large' && batch.length > 1) {
    const mid = Math.floor(batch.length / 2);
    const left = validateRowBatch(scope, batch.slice(0, mid));
    if (!left.ok) return left;
    const right = validateRowBatch(scope, batch.slice(mid));
    if (!right.ok) return right;
    return { ok: true, rows: [...left.rows, ...right.rows] };
  }
  return { ok: false, reason: res.reason };
}

function readPublishRows(rawRows, scope, maxResidents) {
  const ancestors = new WeakSet();
  const arr = readDenseArray(rawRows, maxResidents, 'invalid_rows', 'too_many_residents', ancestors);
  if (!arr.ok) return arr;
  const items = arr.value;
  if (items.length === 0) return { ok: true, rows: EMPTY_ARRAY };

  ancestors.add(rawRows);
  const candidates = new Array(items.length);
  const seenIds = new Set();
  try {
    for (let i = 0; i < items.length; i += 1) {
      const rawRow = items[i];
      const scanned = scanRecord(rawRow, 'invalid_row', MAX_ROW_KEYS, ancestors);
      if (!scanned.ok) return scanned;
      const rec = scanned.value;
      if (!hasOwn(rec, 'npcId')) return { ok: false, reason: 'missing_field' };
      const npcId = rec.npcId;
      if (typeof npcId !== 'string' || !isCanonicalId(npcId)) {
        return { ok: false, reason: 'invalid_npc_id' };
      }
      if (seenIds.has(npcId)) {
        return { ok: false, reason: 'duplicate_row', npcId };
      }
      seenIds.add(npcId);

      // Copy shallowly only when sorting actions; preserve exact field values
      // and check direct self-cycles so ResidentProtocol validates everything.
      let candidate = rawRow;
      if (hasOwn(rec, 'actions')) {
        ancestors.add(rawRow);
        let actionsRes;
        try {
          actionsRes = normalizePublishActions(rec.actions, ancestors);
        } finally {
          ancestors.delete(rawRow);
        }
        if (!actionsRes.ok) return actionsRes;
        let alreadySorted = true;
        for (let j = 1; j < rec.actions.length; j += 1) {
          if (compareCodePoint(rec.actions[j - 1], rec.actions[j]) > 0) {
            alreadySorted = false;
            break;
          }
        }
        if (!alreadySorted) {
          const copy = {};
          for (let j = 0; j < scanned.keys.length; j += 1) {
            const k = scanned.keys[j];
            const val = k === 'actions' ? actionsRes.value : rec[k];
            if (val === rawRow || val === rawRows) {
              return { ok: false, reason: 'cyclic_input' };
            }
            Object.defineProperty(copy, k, {
              value: val,
              enumerable: true,
              writable: true,
              configurable: true,
            });
          }
          candidate = copy;
        }
      }
      candidates[i] = { npcId, row: candidate };
    }
  } finally {
    ancestors.delete(rawRows);
  }

  candidates.sort((a, b) => compareCodePoint(a.npcId, b.npcId));
  const canonicalRows = [];
  for (let i = 0; i < candidates.length; i += VALIDATE_BATCH_SIZE) {
    const slice = candidates.slice(i, i + VALIDATE_BATCH_SIZE).map((entry) => entry.row);
    const validated = validateRowBatch(scope, slice);
    if (!validated.ok) return validated;
    for (let j = 0; j < validated.rows.length; j += 1) {
      canonicalRows.push(validated.rows[j]);
    }
  }
  return { ok: true, rows: Object.freeze(canonicalRows) };
}

function readPeerInput(rawPeer, activeScope) {
  if (typeof rawPeer === 'string') {
    if (!isValidPeerId(rawPeer)) return { ok: false, reason: 'invalid_peer_id' };
    return {
      ok: true,
      peerId: rawPeer,
      actorId: null,
      subscribed: true,
      subscriptionVersion: undefined,
      subscriptionId: undefined,
      regionKey: null,
      visibleArg: rawPeer,
    };
  }
  const ancestors = new WeakSet();
  const scanned = scanRecord(rawPeer, 'invalid_peer', PEER_KEYS.size + 4, ancestors);
  if (!scanned.ok) return scanned;
  const rec = scanned.value;
  for (let i = 0; i < scanned.keys.length; i += 1) {
    const key = scanned.keys[i];
    if (!PEER_KEYS.has(key)) {
      return {
        ok: false,
        reason: FORBIDDEN_PEER_KEYS.has(key) ? 'forbidden_identity_field' : 'unknown_field',
      };
    }
  }
  if (!hasOwn(rec, 'peerId') || !isValidPeerId(rec.peerId)) {
    return { ok: false, reason: 'invalid_peer_id' };
  }
  let actorId = null;
  if (hasOwn(rec, 'actorId')) {
    if (!isValidActorId(rec.actorId)) return { ok: false, reason: 'invalid_actor_id' };
    actorId = rec.actorId;
  }
  let subscribed = true;
  if (hasOwn(rec, 'subscribed')) {
    if (typeof rec.subscribed !== 'boolean') return { ok: false, reason: 'invalid_peer' };
    subscribed = rec.subscribed;
  }
  let subscriptionVersion;
  if (hasOwn(rec, 'subscriptionVersion')) {
    if (!isPositiveSafeInt(rec.subscriptionVersion)) {
      return { ok: false, reason: 'invalid_subscription_version' };
    }
    subscriptionVersion = rec.subscriptionVersion;
  }
  let subscriptionId;
  if (hasOwn(rec, 'subscriptionId')) {
    if (!isCanonicalId(rec.subscriptionId)) {
      return { ok: false, reason: 'invalid_subscription_id' };
    }
    subscriptionId = rec.subscriptionId;
  }
  let regionKey = null;
  if (hasOwn(rec, 'regionKey')) {
    const rkRes = validateCanonicalRegionKey(rec.regionKey, activeScope);
    if (!rkRes.ok) {
      if (rkRes.reason === 'cross_world_region') {
        return { ok: true, peerId: rec.peerId, regionMismatch: true, subscribed: false };
      }
      return rkRes;
    }
    regionKey = rkRes.regionKey;
  }

  const entries = [
    ['peerId', rec.peerId],
    ['subscribed', subscribed],
  ];
  if (actorId !== null) entries.push(['actorId', actorId]);
  if (subscriptionVersion !== undefined) entries.push(['subscriptionVersion', subscriptionVersion]);
  if (subscriptionId !== undefined) entries.push(['subscriptionId', subscriptionId]);
  if (regionKey !== null) entries.push(['regionKey', regionKey]);

  return {
    ok: true,
    peerId: rec.peerId,
    actorId,
    subscribed,
    subscriptionVersion,
    subscriptionId,
    regionKey,
    visibleArg: makeFrozenRecord(entries),
  };
}

function readRegionAnchor(rawAnchor, ancestors) {
  const scanned = scanRecord(rawAnchor, 'invalid_region_anchor', REGION_ANCHOR_KEYS.size, ancestors);
  if (!scanned.ok) return scanned;
  const rec = scanned.value;
  for (let i = 0; i < scanned.keys.length; i += 1) {
    if (!REGION_ANCHOR_KEYS.has(scanned.keys[i])) {
      return { ok: false, reason: 'invalid_region_anchor' };
    }
  }
  if (!hasOwn(rec, 'epoch') || !hasOwn(rec, 'revision') || !hasOwn(rec, 'stateHash')) {
    return { ok: false, reason: 'invalid_region_anchor' };
  }
  if (!isNonNegativeSafeInt(rec.epoch)) return { ok: false, reason: 'invalid_region_anchor' };
  if (!isNonNegativeSafeInt(rec.revision)) return { ok: false, reason: 'invalid_region_anchor' };
  if (!isCanonicalId(rec.stateHash)) return { ok: false, reason: 'invalid_region_anchor' };
  return {
    ok: true,
    anchor: makeFrozenRecord([
      ['epoch', cleanZero(rec.epoch)],
      ['revision', cleanZero(rec.revision)],
      ['stateHash', rec.stateHash],
    ]),
  };
}

function readCursorInput(rawCursor, maxChunks) {
  if (rawCursor === undefined || rawCursor === null) {
    return { ok: true, cursor: null };
  }
  const ancestors = new WeakSet();
  const scanned = scanRecord(rawCursor, 'invalid_cursor', CURSOR_KEYS.size, ancestors);
  if (!scanned.ok) return scanned;
  const rec = scanned.value;
  for (let i = 0; i < scanned.keys.length; i += 1) {
    if (!CURSOR_KEYS.has(scanned.keys[i])) {
      return { ok: false, reason: 'unknown_cursor_field' };
    }
  }
  const out = {};
  if (hasOwn(rec, 'revision')) {
    if (!isNonNegativeSafeInt(rec.revision)) return { ok: false, reason: 'invalid_cursor' };
    out.revision = cleanZero(rec.revision);
  }
  if (hasOwn(rec, 'digest')) {
    if (!isHex64(rec.digest)) return { ok: false, reason: 'invalid_cursor' };
    out.digest = rec.digest;
  }
  if (hasOwn(rec, 'scope')) {
    const scopeRes = validateCanonicalScope(rec.scope);
    if (!scopeRes.ok) return scopeRes;
    out.scope = scopeRes.scope;
  }
  if (hasOwn(rec, 'subscriptionVersion')) {
    if (!isPositiveSafeInt(rec.subscriptionVersion)) {
      return { ok: false, reason: 'invalid_cursor' };
    }
    out.subscriptionVersion = rec.subscriptionVersion;
  }
  if (hasOwn(rec, 'subscriptionId')) {
    if (!isCanonicalId(rec.subscriptionId)) return { ok: false, reason: 'invalid_cursor' };
    out.subscriptionId = rec.subscriptionId;
  }
  if (hasOwn(rec, 'chunkIndex')) {
    if (!isNonNegativeSafeInt(rec.chunkIndex) || rec.chunkIndex >= maxChunks) {
      return { ok: false, reason: 'invalid_cursor' };
    }
    out.chunkIndex = cleanZero(rec.chunkIndex);
  }
  if (hasOwn(rec, 'chunkTotal')) {
    if (!isPositiveSafeInt(rec.chunkTotal) || rec.chunkTotal > maxChunks) {
      return { ok: false, reason: 'invalid_cursor' };
    }
    out.chunkTotal = rec.chunkTotal;
  }
  if (hasOwn(rec, 'snapshotRevision')) {
    if (!isNonNegativeSafeInt(rec.snapshotRevision)) {
      return { ok: false, reason: 'invalid_cursor' };
    }
    out.snapshotRevision = cleanZero(rec.snapshotRevision);
  }
  if (hasOwn(rec, 'snapshotDigest')) {
    if (!isHex64(rec.snapshotDigest)) return { ok: false, reason: 'invalid_cursor' };
    out.snapshotDigest = rec.snapshotDigest;
  }
  if (hasOwn(rec, 'needsSnapshot')) {
    if (typeof rec.needsSnapshot !== 'boolean') return { ok: false, reason: 'invalid_cursor' };
    out.needsSnapshot = rec.needsSnapshot;
  }
  if (hasOwn(rec, 'regionAnchor')) {
    ancestors.add(rawCursor);
    let anchorRes;
    try {
      anchorRes = readRegionAnchor(rec.regionAnchor, ancestors);
    } finally {
      ancestors.delete(rawCursor);
    }
    if (!anchorRes.ok) return anchorRes;
    out.regionAnchor = anchorRes.anchor;
  }
  return { ok: true, cursor: out };
}

function measureDeltaBytes(scope, base, revision, tick, baseDigest, digest, rows, removed, hasMore) {
  return utf8ByteLength(
    JSON.stringify({
      base,
      baseDigest,
      digest,
      hasMore,
      kind: 'delta',
      removed,
      revision,
      rows,
      scope,
      tick,
      v: STREAM_PROTOCOL_VERSION,
    })
  );
}

function measureSnapshotChunkBytes(scope, revision, tick, digest, rows, chunk) {
  const payload = chunk
    ? {
        base: revision,
        chunk,
        digest,
        kind: 'snapshot',
        removed: [],
        revision,
        rows,
        scope,
        tick,
        v: STREAM_PROTOCOL_VERSION,
      }
    : {
        base: revision,
        digest,
        kind: 'snapshot',
        removed: [],
        revision,
        rows,
        scope,
        tick,
        v: STREAM_PROTOCOL_VERSION,
      };
  return utf8ByteLength(JSON.stringify(payload));
}

function buildSnapshotChunks(scope, revision, tick, digest, sortedRows, limits) {
  if (sortedRows.length === 0) {
    const bytes = measureSnapshotChunkBytes(scope, revision, tick, digest, EMPTY_ARRAY, null);
    if (bytes > limits.maxBytes) return { ok: false, reason: 'page_too_large' };
    return { ok: true, chunks: Object.freeze([EMPTY_ARRAY]) };
  }

  // Fast path: check single unchunked snapshot first.
  if (sortedRows.length <= limits.maxRows) {
    const singleBytes = measureSnapshotChunkBytes(scope, revision, tick, digest, sortedRows, null);
    if (singleBytes <= limits.maxBytes) {
      return { ok: true, chunks: Object.freeze([sortedRows]) };
    }
  }

  // Multi-chunk packing with digit-width fixpoint for `chunk.total` (at most 2 digits since maxChunks <= 64).
  let estimatedTotal = Math.max(2, Math.ceil(sortedRows.length / limits.maxRows));
  for (let pass = 0; pass < 3; pass += 1) {
    const cappedTotal = Math.min(limits.maxChunks, Math.max(2, estimatedTotal));
    const chunks = [];
    let idx = 0;
    while (idx < sortedRows.length) {
      const chunkIndex = chunks.length;
      if (chunkIndex >= limits.maxChunks) {
        return { ok: false, reason: 'too_many_chunks' };
      }
      const chunkMeta = { index: chunkIndex, total: cappedTotal };
      const group = [];
      while (idx < sortedRows.length && group.length < limits.maxRows) {
        group.push(sortedRows[idx]);
        const bytes = measureSnapshotChunkBytes(scope, revision, tick, digest, group, chunkMeta);
        if (bytes > limits.maxBytes) {
          group.pop();
          break;
        }
        idx += 1;
      }
      if (group.length === 0) {
        return { ok: false, reason: 'row_exceeds_page_bytes' };
      }
      chunks.push(Object.freeze(group));
    }
    if (chunks.length > limits.maxChunks) {
      return { ok: false, reason: 'too_many_chunks' };
    }
    if (String(chunks.length).length <= String(cappedTotal).length) {
      return { ok: true, chunks: Object.freeze(chunks) };
    }
    estimatedTotal = chunks.length;
  }
  return { ok: false, reason: 'too_many_chunks' };
}

function recordBoundedTombstone(map, maxTombstones, npcId, entry, onEvict) {
  if (map.has(npcId)) map.delete(npcId);
  map.set(npcId, Object.freeze(entry));
  while (map.size > maxTombstones) {
    const oldestKey = map.keys().next().value;
    const oldestVal = map.get(oldestKey);
    map.delete(oldestKey);
    if (onEvict) onEvict(oldestKey, oldestVal);
  }
}

function recordBoundedMap(map, maxSize, key, value) {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  while (map.size > maxSize) {
    const oldestKey = map.keys().next().value;
    map.delete(oldestKey);
  }
}

function readContinuityResult(raw) {
  if (hasThenableShape(raw)) {
    suppressPromiseRejection(raw);
    return { ok: false, reason: 'async_region_store_unsupported' };
  }
  const scanned = scanRecord(raw, 'invalid_continuity_result', 16, new WeakSet());
  if (!scanned.ok) return scanned;
  const rec = scanned.value;
  if (typeof rec.ok !== 'boolean' || typeof rec.continuous !== 'boolean') {
    return { ok: false, reason: 'invalid_continuity_result' };
  }
  const reason = rec.reason === null || rec.reason === undefined
    ? null
    : typeof rec.reason === 'string' && rec.reason.length > 0 && rec.reason.length <= 128
      ? rec.reason
      : 'invalid_continuity_result';
  return {
    ok: true,
    result: Object.freeze({
      ok: rec.ok,
      continuous: rec.continuous,
      reason,
      epoch: isNonNegativeSafeInt(rec.epoch) ? cleanZero(rec.epoch) : null,
      revision: isNonNegativeSafeInt(rec.revision) ? cleanZero(rec.revision) : null,
      stateHash: isCanonicalId(rec.stateHash) ? rec.stateHash : null,
    }),
  };
}

function computeMissingChunkIndices(pending) {
  const missing = [];
  for (let i = 0; i < pending.total; i += 1) {
    if (!pending.chunks.has(i)) missing.push(i);
  }
  return Object.freeze(missing);
}

/**
 * Creates a bounded resident projection stream for a single region partition
 * scope (`{ worldId, roomId, epoch, regionKey }`).
 *
 * The returned handle exposes:
 * - `publish(tick, rows)` (host): validates and publishes an authoritative
 *   snapshot of public resident rows at the simulation `tick`.
 * - `page(peer, cursor)` (host): returns one bounded snapshot or delta page
 *   for `peer` filtered by `visible`, plus `nextCursor` and diagnostic `flags`.
 * - `apply(page)` (guest): pre-validates a wire page via `readResidentPage`,
 *   stages multi-chunk snapshots until complete, verifies SHA-256 digests, and
 *   atomically swaps the committed public view.
 * - `reset(scope)` (host/guest): atomically validates `scope` (reusing the
 *   current scope when omitted) and resets stream state for a new generation.
 * - `dispose()`: idempotently releases all internal buffers and callbacks.
 * - `state()`: returns a deeply frozen read-only snapshot of stream status,
 *   committed rows, watermark, pending snapshot metadata, and cursor.
 *
 * @param {{
 *   scope: { worldId: string, roomId: string, epoch: string, regionKey: { worldId: string, domainId: number, floorId: number, regionId: string } },
 *   limits?: {
 *     maxRows?: number,
 *     maxRemoved?: number,
 *     maxBytes?: number,
 *     maxChunks?: number,
 *     maxHistory?: number,
 *     maxHistoryBytes?: number,
 *     maxBacklog?: number,
 *     maxResidents?: number,
 *     maxTombstones?: number,
 *     maxPeers?: number,
 *   },
 *   visible?: (peer: string | Readonly<object>, row: Readonly<object>, scope: Readonly<object>) => boolean,
 *   regionStore?: { readContinuity: (regionKey: object, anchor: { epoch: number, revision: number, stateHash: string }) => object },
 * }} options
 */
export function createResidentStream(options) {
  const optScan = scanRecord(options, 'invalid_options', OPTION_KEYS.size, new WeakSet());
  if (!optScan.ok) {
    throw makeConfigError(optScan.reason, `ResidentStream options rejected: ${optScan.reason}`);
  }
  const opt = optScan.value;
  for (let i = 0; i < optScan.keys.length; i += 1) {
    if (!OPTION_KEYS.has(optScan.keys[i])) {
      throw makeConfigError('unknown_option', `Unexpected ResidentStream option: ${optScan.keys[i]}`);
    }
  }

  const scopeRes = validateCanonicalScope(hasOwn(opt, 'scope') ? opt.scope : undefined);
  if (!scopeRes.ok) {
    throw makeConfigError(scopeRes.reason, `Invalid ResidentStream scope: ${scopeRes.reason}`);
  }
  let activeScope = scopeRes.scope;
  let activeRegionToken = formatRegionToken(activeScope.regionKey);

  const limitsRes = resolveLimits(hasOwn(opt, 'limits') ? opt.limits : undefined, activeScope);
  if (!limitsRes.ok) {
    const isRange =
      limitsRes.reason === 'insufficient_limits' ||
      limitsRes.reason === 'insufficient_page_bytes' ||
      limitsRes.reason === 'insufficient_history_budget' ||
      limitsRes.reason === 'limit_exceeds_budget';
    throw makeConfigError(
      limitsRes.reason,
      `Invalid ResidentStream limits: ${limitsRes.reason}`,
      isRange
    );
  }
  const limits = limitsRes.limits;
  const pageLimits = limitsRes.pageLimits;
  const maxSeenDigests = Math.max(limits.maxHistory * 2, limits.maxChunks * 2, 128);

  let visibleFn = null;
  if (hasOwn(opt, 'visible') && opt.visible !== undefined) {
    if (typeof opt.visible !== 'function') {
      throw makeConfigError('invalid_visible', 'ResidentStream visible predicate must be a function');
    }
    if (!isSyncFunction(opt.visible)) {
      throw makeConfigError(
        'async_visible_unsupported',
        'ResidentStream visible predicate must be synchronous'
      );
    }
    visibleFn = opt.visible;
  }

  const storeRes = inspectRegionStore(hasOwn(opt, 'regionStore') ? opt.regionStore : undefined);
  if (!storeRes.ok) {
    throw makeConfigError(storeRes.reason, `Invalid ResidentStream regionStore: ${storeRes.reason}`);
  }
  let regionStoreRef = storeRes.store;
  let readContinuityFn = storeRes.readContinuity;

  let emptyDigest = computeStateDigest(activeScope, EMPTY_ARRAY);
  let disposed = false;
  let busy = false;
  let mode = 'idle'; // 'idle' | 'host' | 'guest'
  let generation = 1;

  // Host state
  let hostRows = new Map();
  let hostRowsArray = EMPTY_ARRAY;
  let hostRevision = 0;
  let hostTick = 0;
  let hostDigest = emptyDigest;
  let hostPublishedOnce = false;
  let hostHistory = [];
  let hostHistoryBytes = 0;
  let hostTombstones = new Map();
  let hostTombstoneFloorTick = -1;
  let peers = new Map();
  let maxEvictedPeerRev = 0;

  // Guest / applied view state
  let viewRows = new Map();
  let viewRowsArray = EMPTY_ARRAY;
  let viewRevision = 0;
  let viewTick = 0;
  let viewDigest = emptyDigest;
  let viewReady = false;
  let viewNeedsSnapshot = true;
  let viewTombstones = new Map();
  let pendingSnapshot = null;
  let seenPageDigests = new Map();
  let lastAppliedPageDigest = null;
  let appliedRevisionDigests = new Map();
  let lastSnapshotChunkDigests = new Set();

  function clearAllState() {
    mode = 'idle';
    hostRows.clear();
    hostRowsArray = EMPTY_ARRAY;
    hostRevision = 0;
    hostTick = 0;
    hostDigest = emptyDigest;
    hostPublishedOnce = false;
    hostHistory.length = 0;
    hostHistoryBytes = 0;
    hostTombstones.clear();
    hostTombstoneFloorTick = -1;
    peers.clear();
    maxEvictedPeerRev = 0;

    viewRows.clear();
    viewRowsArray = EMPTY_ARRAY;
    viewRevision = 0;
    viewTick = 0;
    viewDigest = emptyDigest;
    viewReady = false;
    viewNeedsSnapshot = true;
    viewTombstones.clear();
    pendingSnapshot = null;
    seenPageDigests.clear();
    lastAppliedPageDigest = null;
    appliedRevisionDigests.clear();
    lastSnapshotChunkDigests.clear();
  }

  function makeViewCursor() {
    if (!viewReady) return null;
    return Object.freeze({
      scope: activeScope,
      revision: viewRevision,
      digest: viewDigest,
    });
  }

  function makeNextCursor(peerState, snapshotMeta) {
    const base = {
      scope: activeScope,
      revision: snapshotMeta ? snapshotMeta.revision : peerState.peerRev,
      digest: snapshotMeta ? snapshotMeta.digest : peerState.visibleDigest,
      subscriptionVersion: peerState.subscriptionVersion,
    };
    if (peerState.subscriptionId !== null) {
      base.subscriptionId = peerState.subscriptionId;
    }
    if (snapshotMeta && snapshotMeta.nextChunkIndex !== undefined) {
      base.chunkIndex = snapshotMeta.nextChunkIndex;
      base.chunkTotal = snapshotMeta.total;
      base.snapshotRevision = snapshotMeta.revision;
      base.snapshotDigest = snapshotMeta.digest;
    }
    return Object.freeze(base);
  }

  function evaluateVisible(visibleArg, row) {
    if (visibleFn === null) return { ok: true, visible: true };
    let res;
    try {
      res = visibleFn(visibleArg, row, activeScope);
    } catch {
      return { ok: false, reason: 'visibility_check_failed' };
    }
    if (hasThenableShape(res)) {
      suppressPromiseRejection(res);
      return { ok: false, reason: 'async_visible_unsupported' };
    }
    if (typeof res !== 'boolean') {
      return { ok: false, reason: 'visibility_check_failed' };
    }
    return { ok: true, visible: res };
  }

  function computePeerVisibleMap(visibleArg) {
    const visibleMap = new Map();
    for (let i = 0; i < hostRowsArray.length; i += 1) {
      const row = hostRowsArray[i];
      const check = evaluateVisible(visibleArg, row);
      if (!check.ok) return check;
      if (check.visible) visibleMap.set(row.npcId, row);
    }
    return { ok: true, map: visibleMap };
  }

  function prunePeerHistory(peerState) {
    let pruned = 0;
    while (
      peerState.deltaRing.length > limits.maxHistory ||
      peerState.deltaRingBytes > limits.maxHistoryBytes
    ) {
      const dropped = peerState.deltaRing.shift();
      peerState.deltaRingBytes -= dropped.bytes;
      peerState.prunedBeforeRevision = dropped.revision;
      peerState.digestByRevision.delete(dropped.base);
      pruned += 1;
    }
    return pruned;
  }

  function createPeerState(peerInfo, tick, visibleMap) {
    const sorted = mapToSortedRows(visibleMap);
    const initialRev = maxEvictedPeerRev > 0 ? maxEvictedPeerRev + 1 : sorted.length > 0 ? 1 : 0;
    const digest = sorted.length === 0 ? emptyDigest : computeStateDigest(activeScope, sorted);
    const digestByRevision = new Map();
    digestByRevision.set(initialRev, { digest, tick });
    const peerState = {
      peerId: peerInfo.peerId,
      visibleArg: peerInfo.visibleArg,
      subscribed: true,
      subscriptionVersion:
        peerInfo.subscriptionVersion !== undefined ? peerInfo.subscriptionVersion : 1,
      subscriptionId: peerInfo.subscriptionId !== undefined ? peerInfo.subscriptionId : null,
      regionToken: activeRegionToken,
      peerRev: initialRev,
      syncedHostRev: hostRevision,
      lastTick: tick,
      visibleRows: visibleMap,
      visibleRowsArray: sorted,
      visibleDigest: digest,
      deltaRing: [],
      deltaRingBytes: 0,
      digestByRevision,
      prunedBeforeRevision: initialRev,
      tombstones: new Map(),
      activeSnapshot: null,
      dirtyRebuildReason: null,
    };
    return peerState;
  }

  function evictPeerIfNeeded() {
    while (peers.size >= limits.maxPeers) {
      let victimKey = null;
      for (const [key, state] of peers.entries()) {
        if (!state.subscribed) {
          victimKey = key;
          break;
        }
      }
      if (victimKey === null) {
        victimKey = peers.keys().next().value;
      }
      const victim = peers.get(victimKey);
      peers.delete(victimKey);
      if (victim && victim.peerRev > maxEvictedPeerRev) {
        maxEvictedPeerRev = victim.peerRev;
      }
    }
  }

  function touchPeer(peerState) {
    if (peers.has(peerState.peerId)) peers.delete(peerState.peerId);
    peers.set(peerState.peerId, peerState);
  }

  function forcePeerBaselineReset(peerState, visibleMap, tick, reason) {
    if (peerState.peerRev >= Number.MAX_SAFE_INTEGER) {
      return { ok: false, reason: 'revision_overflow' };
    }
    const nextRev = peerState.peerRev + 1;
    const sorted = mapToSortedRows(visibleMap);
    const digest = sorted.length === 0 ? emptyDigest : computeStateDigest(activeScope, sorted);
    peerState.peerRev = nextRev;
    peerState.syncedHostRev = hostRevision;
    peerState.lastTick = Math.max(peerState.lastTick, tick);
    peerState.visibleRows = visibleMap;
    peerState.visibleRowsArray = sorted;
    peerState.visibleDigest = digest;
    peerState.deltaRing = [];
    peerState.deltaRingBytes = 0;
    peerState.digestByRevision = new Map([[nextRev, { digest, tick: peerState.lastTick }]]);
    peerState.prunedBeforeRevision = nextRev;
    peerState.activeSnapshot = null;
    peerState.dirtyRebuildReason = reason;
    return { ok: true };
  }

  function syncPeerVisible(peerState, visibleArg, tick) {
    peerState.visibleArg = visibleArg;
    const visRes = computePeerVisibleMap(visibleArg);
    if (!visRes.ok) {
      peerState.dirtyRebuildReason = visRes.reason;
      return visRes;
    }
    const nextMap = visRes.map;
    const prevMap = peerState.visibleRows;

    const removed = [];
    for (const npcId of prevMap.keys()) {
      if (!nextMap.has(npcId)) removed.push(npcId);
    }
    removed.sort(compareCodePoint);

    const upserts = [];
    const enteredSet = new Set();
    for (const [npcId, row] of nextMap.entries()) {
      const prevRow = prevMap.get(npcId);
      if (!prevRow) {
        upserts.push(row);
        enteredSet.add(npcId);
      } else if (!rowsEqual(prevRow, row)) {
        upserts.push(row);
      }
    }
    upserts.sort((a, b) => compareCodePoint(a.npcId, b.npcId));

    peerState.syncedHostRev = hostRevision;
    if (tick > peerState.lastTick) peerState.lastTick = tick;

    if (removed.length === 0 && upserts.length === 0) {
      return { ok: true, changed: false };
    }

    // Slice into bounded atomic delta steps so every entry in deltaRing fits
    // within maxRows, maxRemoved, and maxBytes.
    const workingMap = new Map(prevMap);
    let workingRev = peerState.peerRev;
    let workingDigest = peerState.visibleDigest;
    const steps = [];
    let remIdx = 0;
    let upsIdx = 0;
    const zeroDigest = '0'.repeat(64);
    let unsliceable = false;

    while (remIdx < removed.length || upsIdx < upserts.length) {
      if (workingRev >= Number.MAX_SAFE_INTEGER) {
        return { ok: false, reason: 'revision_overflow' };
      }
      const nextRev = workingRev + 1;
      const batchRemoved = [];
      const batchRows = [];
      const batchEntered = new Set();

      while (remIdx < removed.length && batchRemoved.length < limits.maxRemoved) {
        batchRemoved.push(removed[remIdx]);
        const estBytes = measureDeltaBytes(
          activeScope,
          workingRev,
          nextRev,
          peerState.lastTick,
          workingDigest,
          zeroDigest,
          batchRows,
          batchRemoved,
          false
        );
        if (estBytes > limits.maxBytes) {
          batchRemoved.pop();
          break;
        }
        remIdx += 1;
      }

      while (upsIdx < upserts.length && batchRows.length < limits.maxRows) {
        const candidate = upserts[upsIdx];
        batchRows.push(candidate);
        const estBytes = measureDeltaBytes(
          activeScope,
          workingRev,
          nextRev,
          peerState.lastTick,
          workingDigest,
          zeroDigest,
          batchRows,
          batchRemoved,
          false
        );
        if (estBytes > limits.maxBytes) {
          batchRows.pop();
          break;
        }
        if (enteredSet.has(candidate.npcId)) batchEntered.add(candidate.npcId);
        upsIdx += 1;
      }

      if (batchRemoved.length === 0 && batchRows.length === 0) {
        unsliceable = true;
        break;
      }

      for (let i = 0; i < batchRemoved.length; i += 1) {
        workingMap.delete(batchRemoved[i]);
      }
      for (let i = 0; i < batchRows.length; i += 1) {
        workingMap.set(batchRows[i].npcId, batchRows[i]);
      }
      const nextSorted = mapToSortedRows(workingMap);
      const nextDigest =
        nextSorted.length === 0 ? emptyDigest : computeStateDigest(activeScope, nextSorted);
      const exactBytes = measureDeltaBytes(
        activeScope,
        workingRev,
        nextRev,
        peerState.lastTick,
        workingDigest,
        nextDigest,
        batchRows,
        batchRemoved,
        false
      );
      if (exactBytes > limits.maxBytes) {
        unsliceable = true;
        break;
      }

      steps.push({
        base: workingRev,
        revision: nextRev,
        baseDigest: workingDigest,
        digest: nextDigest,
        tick: peerState.lastTick,
        rows: Object.freeze(batchRows),
        removed: Object.freeze(batchRemoved),
        entered: batchEntered,
        bytes: exactBytes,
      });
      workingRev = nextRev;
      workingDigest = nextDigest;
    }

    if (unsliceable) {
      return forcePeerBaselineReset(peerState, nextMap, peerState.lastTick, 'page_too_large');
    }

    for (let i = 0; i < removed.length; i += 1) {
      const npcId = removed[i];
      const oldRow = prevMap.get(npcId);
      recordBoundedTombstone(peerState.tombstones, limits.maxTombstones, npcId, {
        removedAtRevision: workingRev,
        removedAtTick: peerState.lastTick,
        lastRowRevision: oldRow.revision,
        lastStatus: oldRow.status,
      });
    }
    for (const npcId of enteredSet) {
      peerState.tombstones.delete(npcId);
    }

    for (let i = 0; i < steps.length; i += 1) {
      const step = steps[i];
      peerState.deltaRing.push(step);
      peerState.deltaRingBytes += step.bytes;
      peerState.digestByRevision.set(step.revision, {
        digest: step.digest,
        tick: step.tick,
      });
    }

    peerState.peerRev = workingRev;
    peerState.visibleRows = nextMap;
    peerState.visibleRowsArray = mapToSortedRows(nextMap);
    peerState.visibleDigest = workingDigest;
    prunePeerHistory(peerState);

    if (
      peerState.activeSnapshot !== null &&
      (peerState.peerRev - peerState.activeSnapshot.revision > limits.maxHistory ||
        peerState.peerRev - peerState.activeSnapshot.revision > limits.maxBacklog ||
        peerState.prunedBeforeRevision > peerState.activeSnapshot.revision)
    ) {
      peerState.activeSnapshot = null;
    }
    return { ok: true, changed: true };
  }

  function emitSnapshotChunk(peerState, snapshot, chunkIndex, reason, extraFlags, regionContinuity) {
    const total = snapshot.chunks.length;
    const chunkRows = snapshot.chunks[chunkIndex];
    const rawPage = {
      v: STREAM_PROTOCOL_VERSION,
      scope: activeScope,
      kind: 'snapshot',
      base: snapshot.revision,
      revision: snapshot.revision,
      tick: snapshot.tick,
      rows: chunkRows,
      removed: EMPTY_ARRAY,
      digest: snapshot.digest,
    };
    if (total > 1) {
      rawPage.chunk = { index: chunkIndex, total };
    }
    const validated = readResidentPage(rawPage, pageLimits);
    if (!validated.ok) {
      return Object.freeze({
        ok: false,
        reason: validated.reason,
        rebuild: true,
        flags: freezeFlags(['rebuild', ...(extraFlags || [])]),
        ...(regionContinuity ? { regionContinuity } : {}),
      });
    }
    const hasMore = chunkIndex + 1 < total;
    const flags = ['rebuild', ...(extraFlags || [])];
    if (hasMore) flags.push('missing_page');
    const result = {
      ok: true,
      page: validated.page,
      pageDigest: validated.digest,
      bytes: validated.bytes,
      kind: 'snapshot',
      changed: true,
      silent: false,
      hasMore,
      rebuild: true,
      reason: reason || 'snapshot_rebuild',
      flags: freezeFlags(flags),
      tombstones: EMPTY_ARRAY,
      nextCursor: makeNextCursor(
        peerState,
        hasMore
          ? {
              revision: snapshot.revision,
              digest: snapshot.digest,
              nextChunkIndex: chunkIndex + 1,
              total,
            }
          : {
              revision: snapshot.revision,
              digest: snapshot.digest,
            }
      ),
    };
    if (regionContinuity) result.regionContinuity = regionContinuity;
    return Object.freeze(result);
  }

  function startSnapshotForPeer(peerState, reason, extraFlags, regionContinuity) {
    const chunkRes = buildSnapshotChunks(
      activeScope,
      peerState.peerRev,
      peerState.lastTick,
      peerState.visibleDigest,
      peerState.visibleRowsArray,
      limits
    );
    if (!chunkRes.ok) {
      return Object.freeze({
        ok: false,
        reason: chunkRes.reason,
        rebuild: true,
        flags: freezeFlags(['rebuild', ...(extraFlags || [])]),
        ...(regionContinuity ? { regionContinuity } : {}),
      });
    }
    const snapshot = {
      revision: peerState.peerRev,
      tick: peerState.lastTick,
      digest: peerState.visibleDigest,
      subscriptionVersion: peerState.subscriptionVersion,
      chunks: chunkRes.chunks,
    };
    peerState.activeSnapshot = chunkRes.chunks.length > 1 ? snapshot : null;
    peerState.dirtyRebuildReason = null;
    return emitSnapshotChunk(peerState, snapshot, 0, reason, extraFlags, regionContinuity);
  }

  function publish(tick, rows) {
    if (disposed) {
      return Object.freeze({ ok: false, reason: 'disposed', flags: EMPTY_FLAGS });
    }
    if (busy) {
      return Object.freeze({ ok: false, reason: 'reentrant_call', flags: EMPTY_FLAGS });
    }
    if (mode === 'guest') {
      return Object.freeze({ ok: false, reason: 'role_conflict', flags: EMPTY_FLAGS });
    }
    if (!isNonNegativeSafeInt(tick)) {
      return Object.freeze({ ok: false, reason: 'invalid_tick', flags: EMPTY_FLAGS });
    }
    const cleanTick = cleanZero(tick);
    if ((hostPublishedOnce && cleanTick < hostTick) || cleanTick < hostTombstoneFloorTick) {
      return Object.freeze({
        ok: false,
        reason: 'tick_regression',
        flags: Object.freeze(['out_of_order']),
        revision: hostRevision,
        tick: hostTick,
      });
    }

    const rowsRes = readPublishRows(rows, activeScope, limits.maxResidents);
    if (!rowsRes.ok) {
      return Object.freeze({
        ok: false,
        reason: rowsRes.reason,
        flags: EMPTY_FLAGS,
        revision: hostRevision,
        tick: hostTick,
        ...(rowsRes.npcId !== undefined ? { npcId: rowsRes.npcId } : {}),
      });
    }
    const nextRows = rowsRes.rows;

    // Pre-validate monotonic row revisions and tombstone resurrection before mutating.
    const nextMap = new Map();
    const entered = [];
    const updated = [];
    for (let i = 0; i < nextRows.length; i += 1) {
      const row = nextRows[i];
      const prev = hostRows.get(row.npcId);
      if (prev) {
        if (row.revision < prev.revision) {
          return Object.freeze({
            ok: false,
            reason: 'row_revision_regression',
            flags: Object.freeze(['out_of_order']),
            revision: hostRevision,
            tick: hostTick,
            npcId: row.npcId,
          });
        }
        if (!rowsEqual(prev, row)) updated.push(row);
      } else {
        const tomb = hostTombstones.get(row.npcId);
        if (tomb) {
          if (
            PERMANENT_DEATH_STATUSES.has(tomb.lastStatus) ||
            cleanTick < tomb.removedAtTick ||
            row.revision <= tomb.lastRowRevision
          ) {
            return Object.freeze({
              ok: false,
              reason: 'tombstone_resurrection',
              flags: Object.freeze(['tombstone']),
              revision: hostRevision,
              tick: hostTick,
              npcId: row.npcId,
            });
          }
        }
        entered.push(row);
      }
      nextMap.set(row.npcId, row);
    }

    const removed = [];
    for (const npcId of hostRows.keys()) {
      if (!nextMap.has(npcId)) removed.push(npcId);
    }
    removed.sort(compareCodePoint);

    mode = 'host';
    hostPublishedOnce = true;

    if (entered.length === 0 && updated.length === 0 && removed.length === 0) {
      hostTick = cleanTick;
      return Object.freeze({
        ok: true,
        changed: false,
        silent: true,
        scope: activeScope,
        revision: hostRevision,
        tick: hostTick,
        digest: hostDigest,
        count: hostRows.size,
        entered: 0,
        updated: 0,
        removed: 0,
        removedIds: EMPTY_ARRAY,
        pruned: 0,
        flags: EMPTY_FLAGS,
      });
    }

    if (hostRevision >= Number.MAX_SAFE_INTEGER) {
      return Object.freeze({
        ok: false,
        reason: 'revision_overflow',
        flags: EMPTY_FLAGS,
        revision: hostRevision,
        tick: hostTick,
      });
    }

    const nextRevision = hostRevision + 1;
    const nextDigest =
      nextRows.length === 0 ? emptyDigest : computeStateDigest(activeScope, nextRows);

    for (let i = 0; i < removed.length; i += 1) {
      const npcId = removed[i];
      const oldRow = hostRows.get(npcId);
      recordBoundedTombstone(
        hostTombstones,
        limits.maxTombstones,
        npcId,
        {
          removedAtRevision: nextRevision,
          removedAtTick: cleanTick,
          lastRowRevision: oldRow.revision,
          lastStatus: oldRow.status,
        },
        (_evictedId, evicted) => {
          if (evicted.removedAtTick > hostTombstoneFloorTick) {
            hostTombstoneFloorTick = evicted.removedAtTick;
          }
        }
      );
    }
    for (let i = 0; i < entered.length; i += 1) {
      hostTombstones.delete(entered[i].npcId);
    }

    const entryBytes = measureDeltaBytes(
      activeScope,
      hostRevision,
      nextRevision,
      cleanTick,
      hostDigest,
      nextDigest,
      [...entered, ...updated].sort((a, b) => compareCodePoint(a.npcId, b.npcId)),
      removed,
      false
    );
    hostHistory.push({
      base: hostRevision,
      revision: nextRevision,
      tick: cleanTick,
      entered: Object.freeze(entered),
      updated: Object.freeze(updated),
      removed: Object.freeze(removed),
      bytes: entryBytes,
    });
    hostHistoryBytes += entryBytes;

    let pruned = 0;
    while (hostHistory.length > limits.maxHistory || hostHistoryBytes > limits.maxHistoryBytes) {
      const dropped = hostHistory.shift();
      hostHistoryBytes -= dropped.bytes;
      pruned += 1;
    }

    hostRows = nextMap;
    hostRowsArray = nextRows;
    hostRevision = nextRevision;
    hostTick = cleanTick;
    hostDigest = nextDigest;

    // Eagerly project onto currently subscribed peers so filtered-out private
    // updates do not consume peer delta slots or create public watermark gaps.
    if (peers.size > 0) {
      busy = true;
      try {
        for (const peerState of peers.values()) {
          if (!peerState.subscribed) continue;
          syncPeerVisible(peerState, peerState.visibleArg, cleanTick);
        }
      } finally {
        busy = false;
      }
    }

    const flags = [];
    if (removed.length > 0) flags.push('tombstone');
    if (pruned > 0) flags.push('pruned');

    return Object.freeze({
      ok: true,
      changed: true,
      silent: false,
      scope: activeScope,
      revision: hostRevision,
      tick: hostTick,
      digest: hostDigest,
      count: hostRows.size,
      entered: entered.length,
      updated: updated.length,
      removed: removed.length,
      removedIds: Object.freeze(removed),
      pruned,
      flags: freezeFlags(flags),
    });
  }

  function page(rawPeer, rawCursor) {
    if (disposed) {
      return Object.freeze({ ok: false, reason: 'disposed', rebuild: false, flags: EMPTY_FLAGS });
    }
    if (busy) {
      return Object.freeze({
        ok: false,
        reason: 'reentrant_call',
        rebuild: false,
        flags: EMPTY_FLAGS,
      });
    }
    if (mode === 'guest') {
      return Object.freeze({
        ok: false,
        reason: 'role_conflict',
        rebuild: false,
        flags: EMPTY_FLAGS,
      });
    }

    const peerRes = readPeerInput(rawPeer, activeScope);
    if (!peerRes.ok) {
      return Object.freeze({
        ok: false,
        reason: peerRes.reason,
        rebuild: false,
        flags: EMPTY_FLAGS,
      });
    }

    const cursorRes = readCursorInput(rawCursor, limits.maxChunks);
    if (!cursorRes.ok) {
      return Object.freeze({
        ok: false,
        reason: cursorRes.reason,
        rebuild: false,
        flags: EMPTY_FLAGS,
      });
    }
    const cursor = cursorRes.cursor;

    const existingPeer = peers.get(peerRes.peerId) || null;

    if (
      peerRes.regionMismatch ||
      peerRes.subscribed === false ||
      (peerRes.regionKey !== null && !sameRegionKey(peerRes.regionKey, activeScope.regionKey))
    ) {
      if (existingPeer) {
        existingPeer.subscribed = false;
        existingPeer.activeSnapshot = null;
        existingPeer.deltaRing = [];
        existingPeer.deltaRingBytes = 0;
        existingPeer.digestByRevision.clear();
        touchPeer(existingPeer);
      }
      const isRegionMismatch =
        peerRes.regionMismatch ||
        (peerRes.regionKey !== null && !sameRegionKey(peerRes.regionKey, activeScope.regionKey));
      const reason = isRegionMismatch ? 'subscription_region_mismatch' : 'not_subscribed';
      return Object.freeze({
        ok: false,
        reason,
        subscribed: false,
        rebuild: true,
        flags: Object.freeze([reason, 'rebuild']),
      });
    }

    if (cursor && cursor.scope) {
      const scopeErr = compareScope(cursor.scope, activeScope);
      if (scopeErr !== null) {
        return Object.freeze({
          ok: false,
          reason: scopeErr,
          rebuild: true,
          flags: Object.freeze(['epoch_mismatch', 'rebuild']),
        });
      }
    }

    let regionContinuity = null;
    let continuityRebuildReason = null;
    let continuityFlags = [];
    if (cursor && cursor.regionAnchor) {
      if (regionStoreRef === null || readContinuityFn === null) {
        return Object.freeze({
          ok: false,
          reason: 'missing_region_store',
          rebuild: false,
          flags: EMPTY_FLAGS,
        });
      }
      let rawCont;
      busy = true;
      try {
        rawCont = readContinuityFn.call(regionStoreRef, activeScope.regionKey, cursor.regionAnchor);
      } catch {
        return Object.freeze({
          ok: false,
          reason: 'region_continuity_error',
          rebuild: true,
          flags: REBUILD_FLAGS,
        });
      } finally {
        busy = false;
      }
      const parsedCont = readContinuityResult(rawCont);
      if (!parsedCont.ok) {
        return Object.freeze({
          ok: false,
          reason: parsedCont.reason,
          rebuild: false,
          flags: EMPTY_FLAGS,
        });
      }
      regionContinuity = parsedCont.result;
      if (!regionContinuity.ok || !regionContinuity.continuous) {
        const cReason = regionContinuity.reason || 'continuity_broken';
        if (
          cReason === 'invalid_store' ||
          cReason === 'invalid_world_id' ||
          cReason === 'invalid_region_key' ||
          cReason === 'invalid_domain_id' ||
          cReason === 'invalid_floor_id' ||
          cReason === 'invalid_region_id' ||
          cReason === 'invalid_anchor' ||
          cReason === 'invalid_epoch' ||
          cReason === 'invalid_revision' ||
          cReason === 'invalid_state_hash' ||
          cReason === 'dangerous_property' ||
          cReason === 'reentrant_region_store_operation' ||
          cReason === 'cross_world_identity'
        ) {
          return Object.freeze({
            ok: false,
            reason: cReason,
            rebuild: false,
            flags: EMPTY_FLAGS,
            regionContinuity,
          });
        }
        if (cReason === 'stale_epoch') {
          return Object.freeze({
            ok: false,
            reason: 'stale_epoch',
            rebuild: true,
            flags: Object.freeze(['epoch_mismatch', 'rebuild']),
            regionContinuity,
          });
        }
        continuityRebuildReason = cReason;
        if (cReason === 'compacted_log_gap') continuityFlags.push('pruned');
        else if (cReason === 'anchor_hash_mismatch') continuityFlags.push('digest_mismatch');
        else continuityFlags.push('gap');
      }
    }

    mode = 'host';

    let peerState = existingPeer;
    let subscriptionChanged = false;
    let isNewPeer = false;

    busy = true;
    try {
      if (!peerState) {
        isNewPeer = true;
        const visRes = computePeerVisibleMap(peerRes.visibleArg);
        if (!visRes.ok) {
          return Object.freeze({
            ok: false,
            reason: visRes.reason,
            rebuild: false,
            flags: EMPTY_FLAGS,
            ...(regionContinuity ? { regionContinuity } : {}),
          });
        }
        evictPeerIfNeeded();
        peerState = createPeerState(peerRes, hostTick, visRes.map);
        peers.set(peerState.peerId, peerState);
      } else {
        touchPeer(peerState);
        const wasUnsubscribed = !peerState.subscribed;
        const subIdChanged =
          peerRes.subscriptionId !== undefined &&
          peerRes.subscriptionId !== peerState.subscriptionId;
        const subVerChanged =
          peerRes.subscriptionVersion !== undefined &&
          peerRes.subscriptionVersion !== peerState.subscriptionVersion;

        if (wasUnsubscribed || subIdChanged || subVerChanged) {
          subscriptionChanged = true;
          peerState.subscribed = true;
          if (peerRes.subscriptionVersion !== undefined) {
            peerState.subscriptionVersion = Math.max(
              peerState.subscriptionVersion + 1,
              peerRes.subscriptionVersion
            );
          } else {
            peerState.subscriptionVersion += 1;
          }
          if (peerRes.subscriptionId !== undefined) {
            peerState.subscriptionId = peerRes.subscriptionId;
          }
          const visRes = computePeerVisibleMap(peerRes.visibleArg);
          if (!visRes.ok) {
            return Object.freeze({
              ok: false,
              reason: visRes.reason,
              rebuild: false,
              flags: EMPTY_FLAGS,
              ...(regionContinuity ? { regionContinuity } : {}),
            });
          }
          peerState.visibleArg = peerRes.visibleArg;
          const resetRes = forcePeerBaselineReset(
            peerState,
            visRes.map,
            hostTick,
            'subscription_changed'
          );
          if (!resetRes.ok) {
            return Object.freeze({
              ok: false,
              reason: resetRes.reason,
              rebuild: true,
              flags: REBUILD_FLAGS,
              ...(regionContinuity ? { regionContinuity } : {}),
            });
          }
        } else if (peerState.dirtyRebuildReason !== null) {
          const visRes = computePeerVisibleMap(peerRes.visibleArg);
          if (!visRes.ok) {
            return Object.freeze({
              ok: false,
              reason: visRes.reason,
              rebuild: false,
              flags: EMPTY_FLAGS,
              ...(regionContinuity ? { regionContinuity } : {}),
            });
          }
          peerState.visibleArg = peerRes.visibleArg;
          const prevReason = peerState.dirtyRebuildReason;
          const resetRes = forcePeerBaselineReset(peerState, visRes.map, hostTick, prevReason);
          if (!resetRes.ok) {
            return Object.freeze({
              ok: false,
              reason: resetRes.reason,
              rebuild: true,
              flags: REBUILD_FLAGS,
              ...(regionContinuity ? { regionContinuity } : {}),
            });
          }
        } else {
          const syncRes = syncPeerVisible(peerState, peerRes.visibleArg, hostTick);
          if (!syncRes.ok) {
            return Object.freeze({
              ok: false,
              reason: syncRes.reason,
              rebuild: false,
              flags: EMPTY_FLAGS,
              ...(regionContinuity ? { regionContinuity } : {}),
            });
          }
        }
      }
    } finally {
      busy = false;
    }

    if (continuityRebuildReason !== null) {
      return startSnapshotForPeer(
        peerState,
        continuityRebuildReason,
        continuityFlags,
        regionContinuity
      );
    }

    if (cursor && cursor.needsSnapshot === true) {
      return startSnapshotForPeer(peerState, 'snapshot_requested', [], regionContinuity);
    }

    const cursorSubMismatch =
      cursor !== null &&
      ((cursor.subscriptionVersion !== undefined &&
        cursor.subscriptionVersion !== peerState.subscriptionVersion) ||
        (cursor.subscriptionId !== undefined &&
          cursor.subscriptionId !== peerState.subscriptionId));

    if (subscriptionChanged || cursorSubMismatch) {
      return startSnapshotForPeer(
        peerState,
        'subscription_changed',
        ['subscription_changed'],
        regionContinuity
      );
    }

    if (peerState.dirtyRebuildReason !== null) {
      const dirtyReason = peerState.dirtyRebuildReason;
      const dirtyFlags = dirtyReason === 'page_too_large' ? ['pruned'] : [];
      return startSnapshotForPeer(peerState, dirtyReason, dirtyFlags, regionContinuity);
    }

    // Continuing a pinned multi-chunk snapshot transfer.
    if (cursor !== null && cursor.chunkIndex !== undefined) {
      const snap = peerState.activeSnapshot;
      if (
        snap === null ||
        cursor.snapshotRevision !== snap.revision ||
        cursor.snapshotDigest !== snap.digest ||
        (cursor.chunkTotal !== undefined && cursor.chunkTotal !== snap.chunks.length) ||
        cursor.chunkIndex >= snap.chunks.length ||
        snap.subscriptionVersion !== peerState.subscriptionVersion
      ) {
        return startSnapshotForPeer(
          peerState,
          'missing_page',
          ['missing_page'],
          regionContinuity
        );
      }
      return emitSnapshotChunk(
        peerState,
        snap,
        cursor.chunkIndex,
        'snapshot_chunk',
        [],
        regionContinuity
      );
    }

    // Initial snapshot when no cursor is supplied, or cursor lacks a revision.
    if (cursor === null || cursor.revision === undefined) {
      return startSnapshotForPeer(
        peerState,
        isNewPeer ? 'initial_snapshot' : 'snapshot_requested',
        isNewPeer ? ['initial'] : [],
        regionContinuity
      );
    }

    // Peer is asking for a delta/catch-up: release any prior completed chunked snapshot once caught up.
    if (peerState.activeSnapshot !== null && cursor.revision >= peerState.activeSnapshot.revision) {
      peerState.activeSnapshot = null;
    }

    if (cursor.digest === undefined) {
      return startSnapshotForPeer(
        peerState,
        isNewPeer && cursor.revision === 0 ? 'initial_snapshot' : 'missing_digest',
        isNewPeer && cursor.revision === 0 ? ['initial'] : ['digest_mismatch'],
        regionContinuity
      );
    }

    if (cursor.revision > peerState.peerRev) {
      return startSnapshotForPeer(peerState, 'sequence_gap', ['gap'], regionContinuity);
    }

    if (cursor.revision < peerState.prunedBeforeRevision) {
      const reason = isNewPeer ? 'initial_snapshot' : 'history_pruned';
      const flags = isNewPeer ? ['initial'] : ['pruned'];
      return startSnapshotForPeer(peerState, reason, flags, regionContinuity);
    }

    if (peerState.peerRev - cursor.revision > limits.maxBacklog) {
      return startSnapshotForPeer(
        peerState,
        'backlog_exceeded',
        ['pruned', 'backlog_exceeded'],
        regionContinuity
      );
    }

    const baseInfo = peerState.digestByRevision.get(cursor.revision);
    if (!baseInfo || baseInfo.digest !== cursor.digest) {
      return startSnapshotForPeer(
        peerState,
        'digest_mismatch',
        ['digest_mismatch', 'gap'],
        regionContinuity
      );
    }

    // Up to date: emit an empty silent delta so the peer can verify continuity without phantom changes.
    if (cursor.revision === peerState.peerRev) {
      const rawIdle = {
        v: STREAM_PROTOCOL_VERSION,
        scope: activeScope,
        kind: 'delta',
        base: peerState.peerRev,
        revision: peerState.peerRev,
        tick: peerState.lastTick,
        rows: EMPTY_ARRAY,
        removed: EMPTY_ARRAY,
        baseDigest: peerState.visibleDigest,
        digest: peerState.visibleDigest,
        hasMore: false,
      };
      const validated = readResidentPage(rawIdle, pageLimits);
      if (!validated.ok) {
        return startSnapshotForPeer(peerState, 'page_too_large', ['pruned'], regionContinuity);
      }
      return Object.freeze({
        ok: true,
        page: validated.page,
        pageDigest: validated.digest,
        bytes: validated.bytes,
        kind: 'delta',
        changed: false,
        silent: true,
        hasMore: false,
        rebuild: false,
        reason: null,
        flags: EMPTY_FLAGS,
        tombstones: EMPTY_ARRAY,
        nextCursor: makeNextCursor(peerState, null),
        ...(regionContinuity ? { regionContinuity } : {}),
      });
    }

    // Find starting delta step for cursor.revision and coalesce as many contiguous steps as fit.
    let startIdx = -1;
    for (let i = 0; i < peerState.deltaRing.length; i += 1) {
      if (peerState.deltaRing[i].base === cursor.revision) {
        startIdx = i;
        break;
      }
    }
    if (startIdx < 0 || peerState.deltaRing[startIdx].baseDigest !== cursor.digest) {
      return startSnapshotForPeer(peerState, 'history_pruned', ['pruned'], regionContinuity);
    }

    const existedAtBase = new Set();
    const bornInWindow = new Set();
    const mergedUpserts = new Map();
    const mergedRemoved = new Set();
    let best = null;

    for (let endIdx = startIdx; endIdx < peerState.deltaRing.length; endIdx += 1) {
      const step = peerState.deltaRing[endIdx];
      if (endIdx > startIdx) {
        const prevStep = peerState.deltaRing[endIdx - 1];
        if (step.base !== prevStep.revision || step.baseDigest !== prevStep.digest) {
          return startSnapshotForPeer(peerState, 'history_pruned', ['pruned'], regionContinuity);
        }
      }

      for (let i = 0; i < step.removed.length; i += 1) {
        const npcId = step.removed[i];
        if (!existedAtBase.has(npcId) && !bornInWindow.has(npcId)) {
          existedAtBase.add(npcId);
        }
        mergedUpserts.delete(npcId);
        if (existedAtBase.has(npcId)) mergedRemoved.add(npcId);
      }
      for (let i = 0; i < step.rows.length; i += 1) {
        const row = step.rows[i];
        const npcId = row.npcId;
        if (!existedAtBase.has(npcId) && !bornInWindow.has(npcId)) {
          if (step.entered.has(npcId)) bornInWindow.add(npcId);
          else existedAtBase.add(npcId);
        }
        mergedUpserts.set(npcId, row);
        mergedRemoved.delete(npcId);
      }

      if (mergedUpserts.size > limits.maxRows || mergedRemoved.size > limits.maxRemoved) {
        break;
      }

      const sortedRows = mapToSortedRows(mergedUpserts);
      const sortedRemoved =
        mergedRemoved.size === 0
          ? EMPTY_ARRAY
          : Object.freeze(Array.from(mergedRemoved).sort(compareCodePoint));
      const hasMore = endIdx + 1 < peerState.deltaRing.length;
      const bytes = measureDeltaBytes(
        activeScope,
        cursor.revision,
        step.revision,
        step.tick,
        cursor.digest,
        step.digest,
        sortedRows,
        sortedRemoved,
        hasMore
      );
      if (bytes > limits.maxBytes) break;

      best = {
        endIdx,
        revision: step.revision,
        tick: step.tick,
        digest: step.digest,
        rows: sortedRows,
        removed: sortedRemoved,
        hasMore,
      };
    }

    if (best === null) {
      return startSnapshotForPeer(peerState, 'page_too_large', ['pruned'], regionContinuity);
    }

    const rawDelta = {
      v: STREAM_PROTOCOL_VERSION,
      scope: activeScope,
      kind: 'delta',
      base: cursor.revision,
      revision: best.revision,
      tick: best.tick,
      rows: best.rows,
      removed: best.removed,
      baseDigest: cursor.digest,
      digest: best.digest,
      hasMore: best.hasMore,
    };
    const validated = readResidentPage(rawDelta, pageLimits);
    if (!validated.ok) {
      return startSnapshotForPeer(peerState, 'page_too_large', ['pruned'], regionContinuity);
    }

    const flags = [];
    if (best.removed.length > 0) flags.push('tombstone');
    const nextCursor = Object.freeze({
      scope: activeScope,
      revision: best.revision,
      digest: best.digest,
      subscriptionVersion: peerState.subscriptionVersion,
      ...(peerState.subscriptionId !== null ? { subscriptionId: peerState.subscriptionId } : {}),
    });

    return Object.freeze({
      ok: true,
      page: validated.page,
      pageDigest: validated.digest,
      bytes: validated.bytes,
      kind: 'delta',
      changed: true,
      silent: false,
      hasMore: best.hasMore,
      rebuild: false,
      reason: null,
      flags: freezeFlags(flags),
      tombstones: validated.page.removed,
      nextCursor,
      ...(regionContinuity ? { regionContinuity } : {}),
    });
  }

  function rejectApply(reason, flags, markNeedsSnapshot = false) {
    if (markNeedsSnapshot) viewNeedsSnapshot = true;
    return Object.freeze({
      ok: false,
      reason,
      applied: false,
      rebuild: Boolean(markNeedsSnapshot),
      needsSnapshot: viewNeedsSnapshot,
      ready: viewReady,
      scope: activeScope,
      revision: viewRevision,
      tick: viewTick,
      digest: viewDigest,
      flags: freezeFlags(flags),
    });
  }

  function commitSnapshot(pageObj, wireDigest, mergedRows, extraFlags) {
    // Reject resurrection of permanently dead residents or clock-regressed tombstones.
    for (let i = 0; i < mergedRows.length; i += 1) {
      const row = mergedRows[i];
      const tomb = viewTombstones.get(row.npcId);
      if (tomb) {
        if (PERMANENT_DEATH_STATUSES.has(tomb.lastStatus) || pageObj.tick < tomb.removedAtTick) {
          return rejectApply('tombstone_resurrection', ['tombstone', 'rebuild'], true);
        }
      }
    }

    const nextMap = new Map();
    for (let i = 0; i < mergedRows.length; i += 1) {
      nextMap.set(mergedRows[i].npcId, mergedRows[i]);
    }
    const removedIds = [];
    for (const [npcId, oldRow] of viewRows.entries()) {
      if (!nextMap.has(npcId)) {
        removedIds.push(npcId);
        recordBoundedTombstone(viewTombstones, limits.maxTombstones, npcId, {
          removedAtRevision: pageObj.revision,
          removedAtTick: pageObj.tick,
          lastRowRevision: oldRow.revision,
          lastStatus: oldRow.status,
        });
      }
    }
    removedIds.sort(compareCodePoint);
    for (const npcId of nextMap.keys()) {
      viewTombstones.delete(npcId);
    }

    const frozenRows = Object.freeze(mergedRows);
    const frozenRemoved = removedIds.length === 0 ? EMPTY_ARRAY : Object.freeze(removedIds);

    mode = 'guest';
    viewRows = nextMap;
    viewRowsArray = frozenRows;
    viewRevision = pageObj.revision;
    viewTick = pageObj.tick;
    viewDigest = pageObj.digest;
    viewReady = true;
    viewNeedsSnapshot = false;
    pendingSnapshot = null;
    lastAppliedPageDigest = wireDigest;
    lastSnapshotChunkDigests.clear();
    recordBoundedMap(seenPageDigests, maxSeenDigests, wireDigest, {
      revision: pageObj.revision,
      kind: 'snapshot',
      chunkIndex: null,
    });
    recordBoundedMap(appliedRevisionDigests, limits.maxHistory + 1, pageObj.revision, pageObj.digest);

    const flags = ['rebuild', ...(extraFlags || [])];
    if (frozenRemoved.length > 0) flags.push('tombstone');

    return Object.freeze({
      ok: true,
      applied: true,
      staged: false,
      complete: true,
      duplicate: false,
      silent: false,
      rebuild: true,
      missingPage: false,
      missingChunks: EMPTY_ARRAY,
      ready: true,
      needsSnapshot: false,
      scope: activeScope,
      revision: viewRevision,
      tick: viewTick,
      digest: viewDigest,
      rows: viewRowsArray,
      removedIds: frozenRemoved,
      tombstones: frozenRemoved,
      hasMore: false,
      flags: freezeFlags(flags),
      cursor: makeViewCursor(),
    });
  }

  function apply(rawPage) {
    if (disposed) {
      return rejectApply('disposed', [], false);
    }
    if (busy) {
      return rejectApply('reentrant_call', [], false);
    }
    if (mode === 'host') {
      return rejectApply('role_conflict', [], false);
    }

    const parsed = readResidentPage(rawPage, pageLimits);
    if (!parsed.ok) {
      const flags = [];
      if (
        parsed.reason === 'unsorted_rows' ||
        parsed.reason === 'unsorted_removed' ||
        parsed.reason === 'unsorted_actions'
      ) {
        flags.push('out_of_order');
      } else if (parsed.reason === 'duplicate_row' || parsed.reason === 'duplicate_removed') {
        flags.push('duplicate');
      } else if (parsed.reason === 'missing_snapshot_digest' || parsed.reason === 'invalid_digest') {
        flags.push('digest_mismatch');
      }
      return rejectApply(parsed.reason, flags, false);
    }

    const pageObj = parsed.page;
    const wireDigest = parsed.digest;

    const scopeErr = compareScope(pageObj.scope, activeScope);
    if (scopeErr !== null) {
      return rejectApply(scopeErr, ['epoch_mismatch', 'rebuild'], true);
    }

    if (!hasOwn(pageObj, 'digest')) {
      return rejectApply('missing_digest', ['digest_mismatch', 'rebuild'], true);
    }

    if (pageObj.kind === 'delta' && !hasOwn(pageObj, 'baseDigest')) {
      return rejectApply('missing_base_digest', ['digest_mismatch', 'rebuild'], true);
    }

    // Exact duplicate of an already-applied page -> zero side effects.
    if (wireDigest === lastAppliedPageDigest || seenPageDigests.has(wireDigest)) {
      return Object.freeze({
        ok: true,
        applied: false,
        staged: false,
        complete: pendingSnapshot === null,
        duplicate: true,
        silent: false,
        rebuild: false,
        missingPage: pendingSnapshot !== null,
        missingChunks: pendingSnapshot ? computeMissingChunkIndices(pendingSnapshot) : EMPTY_ARRAY,
        ready: viewReady,
        needsSnapshot: viewNeedsSnapshot,
        scope: activeScope,
        revision: viewRevision,
        tick: viewTick,
        digest: viewDigest,
        rows: viewRowsArray,
        removedIds: EMPTY_ARRAY,
        tombstones: EMPTY_ARRAY,
        hasMore: Boolean(pageObj.hasMore),
        flags: Object.freeze(['duplicate']),
        cursor: makeViewCursor(),
      });
    }

    // Clock regression check before any mutation or resurrection.
    if (viewReady && pageObj.tick < viewTick) {
      const touchesTombstone = pageObj.rows.some((row) => viewTombstones.has(row.npcId));
      return rejectApply(
        'tick_regression',
        touchesTombstone ? ['out_of_order', 'tombstone'] : ['out_of_order'],
        false
      );
    }

    if (pageObj.kind === 'snapshot') {
      if (viewReady && pageObj.revision < viewRevision) {
        return rejectApply('out_of_order', ['out_of_order'], false);
      }
      const chunk = hasOwn(pageObj, 'chunk') ? pageObj.chunk : null;
      if (viewReady && pageObj.revision === viewRevision) {
        if (chunk !== null && chunk.total > 1) {
          if (lastSnapshotChunkDigests.has(wireDigest) && pageObj.digest === viewDigest) {
            return Object.freeze({
              ok: true,
              applied: false,
              staged: false,
              complete: true,
              duplicate: true,
              silent: false,
              rebuild: false,
              missingPage: false,
              missingChunks: EMPTY_ARRAY,
              ready: viewReady,
              needsSnapshot: viewNeedsSnapshot,
              scope: activeScope,
              revision: viewRevision,
              tick: viewTick,
              digest: viewDigest,
              rows: viewRowsArray,
              removedIds: EMPTY_ARRAY,
              tombstones: EMPTY_ARRAY,
              hasMore: false,
              flags: Object.freeze(['duplicate']),
              cursor: makeViewCursor(),
            });
          }
          return rejectApply('conflicting_duplicate', ['duplicate', 'digest_mismatch', 'rebuild'], true);
        }
        const computedSame =
          pageObj.rows.length === 0 ? emptyDigest : computeStateDigest(activeScope, pageObj.rows);
        if (computedSame === viewDigest && pageObj.digest === viewDigest) {
          return Object.freeze({
            ok: true,
            applied: false,
            staged: false,
            complete: true,
            duplicate: true,
            silent: false,
            rebuild: false,
            missingPage: false,
            missingChunks: EMPTY_ARRAY,
            ready: viewReady,
            needsSnapshot: viewNeedsSnapshot,
            scope: activeScope,
            revision: viewRevision,
            tick: viewTick,
            digest: viewDigest,
            rows: viewRowsArray,
            removedIds: EMPTY_ARRAY,
            tombstones: EMPTY_ARRAY,
            hasMore: false,
            flags: Object.freeze(['duplicate']),
            cursor: makeViewCursor(),
          });
        }
        return rejectApply('conflicting_duplicate', ['duplicate', 'digest_mismatch', 'rebuild'], true);
      }

      if (chunk === null || chunk.total === 1) {
        if (pageObj.rows.length > limits.maxResidents) {
          return rejectApply('too_many_residents', ['rebuild'], true);
        }
        const computed =
          pageObj.rows.length === 0 ? emptyDigest : computeStateDigest(activeScope, pageObj.rows);
        if (computed !== pageObj.digest) {
          return rejectApply('digest_mismatch', ['digest_mismatch', 'rebuild'], true);
        }
        return commitSnapshot(pageObj, wireDigest, Array.from(pageObj.rows), []);
      }

      // Multi-chunk snapshot staging: must match revision, tick, total, and digest.
      let supersededIncomplete = false;
      if (pendingSnapshot !== null) {
        if (pageObj.revision < pendingSnapshot.revision) {
          return rejectApply('out_of_order', ['out_of_order'], false);
        }
        if (pageObj.revision === pendingSnapshot.revision) {
          if (
            pendingSnapshot.total !== chunk.total ||
            pendingSnapshot.digest !== pageObj.digest ||
            pendingSnapshot.tick !== pageObj.tick
          ) {
            pendingSnapshot = null;
            return rejectApply('conflicting_chunk', ['digest_mismatch', 'rebuild'], true);
          }
          const existingChunk = pendingSnapshot.chunks.get(chunk.index);
          if (existingChunk) {
            if (existingChunk.pageDigest === wireDigest) {
              const missing = computeMissingChunkIndices(pendingSnapshot);
              return Object.freeze({
                ok: true,
                applied: false,
                staged: true,
                complete: false,
                duplicate: true,
                silent: false,
                rebuild: false,
                missingPage: true,
                missingChunks: missing,
                ready: viewReady,
                needsSnapshot: viewNeedsSnapshot,
                scope: activeScope,
                revision: viewRevision,
                tick: viewTick,
                digest: viewDigest,
                rows: viewRowsArray,
                removedIds: EMPTY_ARRAY,
                tombstones: EMPTY_ARRAY,
                hasMore: true,
                flags: Object.freeze(['duplicate', 'missing_page']),
                cursor: makeViewCursor(),
              });
            }
            pendingSnapshot = null;
            return rejectApply('conflicting_chunk', ['duplicate', 'digest_mismatch', 'rebuild'], true);
          }
        } else {
          // Newer snapshot revision supersedes stale incomplete buffer.
          pendingSnapshot = null;
          supersededIncomplete = true;
        }
      }

      const nextExpectedIndex = pendingSnapshot === null ? 0 : pendingSnapshot.highestSequential + 1;
      const arrivedOutOfOrder = chunk.index !== nextExpectedIndex;
      const projectedCount = (pendingSnapshot ? pendingSnapshot.rowCount : 0) + pageObj.rows.length;
      if (projectedCount > limits.maxResidents) {
        pendingSnapshot = null;
        return rejectApply('too_many_residents', ['rebuild'], true);
      }

      if (pendingSnapshot === null) {
        pendingSnapshot = {
          revision: pageObj.revision,
          tick: pageObj.tick,
          digest: pageObj.digest,
          total: chunk.total,
          chunks: new Map(),
          rowCount: 0,
          highestSequential: -1,
        };
      }

      pendingSnapshot.chunks.set(chunk.index, {
        pageDigest: wireDigest,
        rows: pageObj.rows,
      });
      pendingSnapshot.rowCount += pageObj.rows.length;
      while (pendingSnapshot.chunks.has(pendingSnapshot.highestSequential + 1)) {
        pendingSnapshot.highestSequential += 1;
      }
      mode = 'guest';

      if (pendingSnapshot.chunks.size < pendingSnapshot.total) {
        const missing = computeMissingChunkIndices(pendingSnapshot);
        const flags = ['missing_page'];
        if (arrivedOutOfOrder) flags.push('out_of_order');
        if (supersededIncomplete) flags.push('rebuild');
        return Object.freeze({
          ok: true,
          applied: false,
          staged: true,
          complete: false,
          duplicate: false,
          silent: false,
          rebuild: supersededIncomplete,
          missingPage: true,
          missingChunks: missing,
          receivedChunks: pendingSnapshot.chunks.size,
          totalChunks: pendingSnapshot.total,
          ready: viewReady,
          needsSnapshot: viewNeedsSnapshot,
          scope: activeScope,
          revision: viewRevision,
          tick: viewTick,
          digest: viewDigest,
          rows: viewRowsArray,
          removedIds: EMPTY_ARRAY,
          tombstones: EMPTY_ARRAY,
          hasMore: true,
          flags: freezeFlags(flags),
          cursor: makeViewCursor(),
        });
      }

      // All chunks received: assemble, verify disjointness + canonical sort + full SHA-256 digest.
      const assembled = pendingSnapshot;
      pendingSnapshot = null;
      const mergedRows = [];
      const seenIds = new Set();
      let prevNpcId = null;
      for (let i = 0; i < assembled.total; i += 1) {
        const entry = assembled.chunks.get(i);
        if (!entry) {
          return rejectApply('missing_page', ['missing_page', 'rebuild'], true);
        }
        for (let j = 0; j < entry.rows.length; j += 1) {
          const row = entry.rows[j];
          if (seenIds.has(row.npcId)) {
            return rejectApply('duplicate_row', ['duplicate', 'rebuild'], true);
          }
          if (prevNpcId !== null && compareCodePoint(prevNpcId, row.npcId) > 0) {
            return rejectApply('unsorted_rows', ['out_of_order', 'rebuild'], true);
          }
          seenIds.add(row.npcId);
          prevNpcId = row.npcId;
          mergedRows.push(row);
        }
      }

      if (mergedRows.length > limits.maxResidents) {
        return rejectApply('too_many_residents', ['rebuild'], true);
      }

      const computed =
        mergedRows.length === 0 ? emptyDigest : computeStateDigest(activeScope, mergedRows);
      if (computed !== assembled.digest) {
        return rejectApply('digest_mismatch', ['digest_mismatch', 'rebuild'], true);
      }

      const extraFlags = [];
      if (arrivedOutOfOrder) extraFlags.push('out_of_order');
      const committed = commitSnapshot(pageObj, wireDigest, mergedRows, extraFlags);
      if (committed.ok) {
        for (let i = 0; i < assembled.total; i += 1) {
          const entry = assembled.chunks.get(i);
          lastSnapshotChunkDigests.add(entry.pageDigest);
          recordBoundedMap(seenPageDigests, maxSeenDigests, entry.pageDigest, {
            revision: assembled.revision,
            kind: 'snapshot',
            chunkIndex: i,
          });
        }
      }
      return committed;
    }

    // Delta page application.
    if (!viewReady) {
      if (pageObj.base > 0) {
        return rejectApply('sequence_gap', ['gap', 'missing_page', 'rebuild'], true);
      }
      return rejectApply('missing_snapshot', ['missing_page', 'rebuild'], true);
    }

    if (pageObj.revision < viewRevision) {
      const priorDigest = appliedRevisionDigests.get(pageObj.revision);
      if (priorDigest !== undefined && priorDigest !== pageObj.digest) {
        return rejectApply('conflicting_duplicate', ['out_of_order', 'digest_mismatch', 'rebuild'], true);
      }
      return rejectApply('out_of_order', ['out_of_order'], false);
    }

    if (pageObj.base < viewRevision) {
      if (pageObj.revision === viewRevision && pageObj.digest !== viewDigest) {
        return rejectApply('conflicting_duplicate', ['duplicate', 'digest_mismatch', 'rebuild'], true);
      }
      return rejectApply('out_of_order', ['out_of_order'], false);
    }

    if (pageObj.base > viewRevision) {
      return rejectApply('sequence_gap', ['gap', 'missing_page', 'rebuild'], true);
    }

    if (pageObj.baseDigest !== viewDigest) {
      return rejectApply('digest_mismatch', ['digest_mismatch', 'gap', 'rebuild'], true);
    }

    // Silent / idle delta (base === revision, empty rows & removed).
    if (pageObj.revision === viewRevision) {
      if (pageObj.digest !== viewDigest) {
        return rejectApply('conflicting_duplicate', ['duplicate', 'digest_mismatch', 'rebuild'], true);
      }
      const tickAdvanced = pageObj.tick > viewTick;
      if (tickAdvanced) viewTick = pageObj.tick;
      return Object.freeze({
        ok: true,
        applied: false,
        staged: false,
        complete: pendingSnapshot === null,
        duplicate: !tickAdvanced,
        silent: true,
        rebuild: false,
        missingPage: pendingSnapshot !== null,
        missingChunks: pendingSnapshot ? computeMissingChunkIndices(pendingSnapshot) : EMPTY_ARRAY,
        ready: viewReady,
        needsSnapshot: viewNeedsSnapshot,
        scope: activeScope,
        revision: viewRevision,
        tick: viewTick,
        digest: viewDigest,
        rows: viewRowsArray,
        removedIds: EMPTY_ARRAY,
        tombstones: EMPTY_ARRAY,
        hasMore: Boolean(pageObj.hasMore),
        flags: tickAdvanced ? EMPTY_FLAGS : Object.freeze(['duplicate']),
        cursor: makeViewCursor(),
      });
    }

    // Pre-validate delta mutations on a staged copy before atomic swap.
    const stagedMap = new Map(viewRows);
    const removedMeta = [];
    for (let i = 0; i < pageObj.removed.length; i += 1) {
      const npcId = pageObj.removed[i];
      const existing = stagedMap.get(npcId);
      if (!existing) {
        return rejectApply('unknown_removed_resident', ['gap', 'rebuild'], true);
      }
      removedMeta.push({ npcId, row: existing });
      stagedMap.delete(npcId);
    }

    for (let i = 0; i < pageObj.rows.length; i += 1) {
      const row = pageObj.rows[i];
      const existing = stagedMap.get(row.npcId);
      if (existing) {
        if (row.revision < existing.revision) {
          return rejectApply('row_revision_regression', ['out_of_order', 'rebuild'], true);
        }
      } else {
        const tomb = viewTombstones.get(row.npcId);
        if (tomb) {
          if (
            PERMANENT_DEATH_STATUSES.has(tomb.lastStatus) ||
            pageObj.tick < tomb.removedAtTick ||
            row.revision < tomb.lastRowRevision ||
            (pageObj.tick === tomb.removedAtTick && row.revision <= tomb.lastRowRevision)
          ) {
            return rejectApply('tombstone_resurrection', ['tombstone', 'rebuild'], true);
          }
        }
      }
      stagedMap.set(row.npcId, row);
    }

    if (stagedMap.size > limits.maxResidents) {
      return rejectApply('too_many_residents', ['rebuild'], true);
    }

    const nextSorted = mapToSortedRows(stagedMap);
    const computed =
      nextSorted.length === 0 ? emptyDigest : computeStateDigest(activeScope, nextSorted);
    if (computed !== pageObj.digest) {
      return rejectApply('digest_mismatch', ['digest_mismatch', 'rebuild'], true);
    }

    // Commit atomically.
    for (let i = 0; i < removedMeta.length; i += 1) {
      const { npcId, row } = removedMeta[i];
      recordBoundedTombstone(viewTombstones, limits.maxTombstones, npcId, {
        removedAtRevision: pageObj.revision,
        removedAtTick: pageObj.tick,
        lastRowRevision: row.revision,
        lastStatus: row.status,
      });
    }
    for (let i = 0; i < pageObj.rows.length; i += 1) {
      viewTombstones.delete(pageObj.rows[i].npcId);
    }

    mode = 'guest';
    viewRows = stagedMap;
    viewRowsArray = nextSorted;
    viewRevision = pageObj.revision;
    viewTick = pageObj.tick;
    viewDigest = pageObj.digest;
    viewNeedsSnapshot = false;
    if (pendingSnapshot !== null && pendingSnapshot.revision <= viewRevision) {
      pendingSnapshot = null;
    }
    lastAppliedPageDigest = wireDigest;
    lastSnapshotChunkDigests.clear();
    recordBoundedMap(seenPageDigests, maxSeenDigests, wireDigest, {
      revision: pageObj.revision,
      kind: 'delta',
      chunkIndex: null,
    });
    recordBoundedMap(appliedRevisionDigests, limits.maxHistory + 1, pageObj.revision, pageObj.digest);

    const flags = [];
    if (pageObj.removed.length > 0) flags.push('tombstone');

    return Object.freeze({
      ok: true,
      applied: true,
      staged: false,
      complete: pendingSnapshot === null,
      duplicate: false,
      silent: false,
      rebuild: false,
      missingPage: false,
      missingChunks: EMPTY_ARRAY,
      ready: true,
      needsSnapshot: false,
      scope: activeScope,
      revision: viewRevision,
      tick: viewTick,
      digest: viewDigest,
      rows: viewRowsArray,
      removedIds: pageObj.removed,
      tombstones: pageObj.removed,
      hasMore: Boolean(pageObj.hasMore),
      flags: freezeFlags(flags),
      cursor: makeViewCursor(),
    });
  }

  function reset(nextScope) {
    if (disposed) {
      return Object.freeze({ ok: false, reason: 'disposed', flags: EMPTY_FLAGS });
    }
    if (busy) {
      return Object.freeze({ ok: false, reason: 'reentrant_call', flags: EMPTY_FLAGS });
    }

    let resolvedScope = activeScope;
    if (nextScope !== undefined) {
      const scopeCheck = validateCanonicalScope(nextScope);
      if (!scopeCheck.ok) {
        return Object.freeze({ ok: false, reason: scopeCheck.reason, flags: EMPTY_FLAGS });
      }
      const minBytes = computeMinimumPageBytes(scopeCheck.scope, limits.maxChunks);
      if (limits.maxBytes < minBytes) {
        return Object.freeze({ ok: false, reason: 'insufficient_page_bytes', flags: EMPTY_FLAGS });
      }
      if (limits.maxHistoryBytes < minBytes) {
        return Object.freeze({
          ok: false,
          reason: 'insufficient_history_budget',
          flags: EMPTY_FLAGS,
        });
      }
      resolvedScope = scopeCheck.scope;
    }

    activeScope = resolvedScope;
    activeRegionToken = formatRegionToken(activeScope.regionKey);
    emptyDigest = computeStateDigest(activeScope, EMPTY_ARRAY);
    generation += 1;
    clearAllState();

    return Object.freeze({
      ok: true,
      scope: activeScope,
      generation,
      revision: 0,
      tick: 0,
      digest: emptyDigest,
      ready: false,
      needsSnapshot: true,
      rebuild: true,
      flags: REBUILD_FLAGS,
    });
  }

  function dispose() {
    if (disposed) {
      return Object.freeze({ ok: true, disposed: true, alreadyDisposed: true });
    }
    if (busy) {
      return Object.freeze({ ok: false, reason: 'reentrant_call', flags: EMPTY_FLAGS });
    }
    disposed = true;
    clearAllState();
    visibleFn = null;
    regionStoreRef = null;
    readContinuityFn = null;
    return Object.freeze({ ok: true, disposed: true, alreadyDisposed: false });
  }

  function state() {
    const isHost = mode === 'host';
    const currentRows = disposed ? EMPTY_ARRAY : isHost ? hostRowsArray : viewRowsArray;
    const pending =
      disposed || pendingSnapshot === null
        ? null
        : Object.freeze({
            revision: pendingSnapshot.revision,
            tick: pendingSnapshot.tick,
            digest: pendingSnapshot.digest,
            received: pendingSnapshot.chunks.size,
            total: pendingSnapshot.total,
            missingChunks: computeMissingChunkIndices(pendingSnapshot),
          });
    return Object.freeze({
      mode: disposed ? 'disposed' : mode,
      disposed,
      generation,
      scope: activeScope,
      limits,
      ready: disposed ? false : isHost ? hostPublishedOnce : viewReady,
      needsSnapshot: disposed ? false : isHost ? false : viewNeedsSnapshot,
      revision: disposed ? 0 : isHost ? hostRevision : viewRevision,
      tick: disposed ? 0 : isHost ? hostTick : viewTick,
      digest: disposed ? emptyDigest : isHost ? hostDigest : viewDigest,
      rows: currentRows,
      count: currentRows.length,
      tombstoneCount: disposed ? 0 : isHost ? hostTombstones.size : viewTombstones.size,
      peerCount: disposed ? 0 : peers.size,
      historyCount: disposed ? 0 : hostHistory.length,
      historyBytes: disposed ? 0 : hostHistoryBytes,
      pending,
      cursor: disposed || isHost ? null : makeViewCursor(),
    });
  }

  return Object.freeze({
    publish,
    page,
    apply,
    reset,
    dispose,
    state,
  });
}
