/**
 * @file src/save/slices/WarfrontSlice.js
 * Transactional `SessionSnapshots` slice definition, descriptor-safe raw-bag
 * guard, strictly read-only `RegionDeltaStore` continuity verifier, and
 * deferred attach/park/reconcile/rebind lifecycle helper for Turn 22 A12
 * warfront sparse persistence (docs/TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md
 * section 4.1).
 *
 * Persisted path (registered in `SessionServices` between `growth` and
 * `atomicWorld`):
 * - `extensions.tier0Services.warfront` (legacy alias `tier0Services.warfront`)
 * - Version: `1`
 * - Exact top-level shape (omitted completely when there is zero delta):
 *   `{ version, worldId, domainId, floorId, mode, campaigns, regionAnchors, commandDedupe, journals }`
 *
 * Exports and production consumers (3 named exports):
 * - `assertSafeWarfrontState`: `src/app/SessionServices.js` (`WP-22AI`),
 *   `src/app/WorldSystemBinding.js` (`WP-22AK` `validateSeedEntry`)
 * - `createWarfrontSlice`: `src/app/SessionServices.js` (`WP-22AI`)
 * - `attachWarfrontDirector`: `src/main.js` / `src/app/WorldSystemBinding.js`
 *   (`WP-22AK` lifecycle wiring; kept directly on `WarfrontSlice.js` to preserve
 *   the 7-export lock on `SessionServices.js` in `tests/turn21-growth-slice.test.js`)
 *
 * Guarantees:
 * - Zero mutable module state, zero clocks, zero RNG, zero timers, zero DOM /
 *   Three.js / network / `src/app/` / `src/main.js` imports, and zero mutation
 *   of caller inputs or borrowed `RegionDeltaStore` / `WarfrontRegionPort`.
 * - Never calls `ensureRegion`, `prepareOperations`, `appendOperations`,
 *   `createRegionCheckpoint`, `pruneExpiredLogs`, `buildReconnectCatchupEnvelope`,
 *   or `regionPort.prepare`.
 * - Own enumerable data descriptors only; never invokes getters; rejects
 *   dangerous keys, symbol keys, non-enumerable properties, non-plain objects,
 *   sparse or extra-key arrays, non-finite numbers, cycles, depth overflow,
 *   functions, `undefined`, thenables, async/generator callbacks/adapters,
 *   conflicting dual shapes, and forbidden private fields.
 * - Full synchronous `prepare` -> `apply` / `rollback` / `abort` integration
 *   with `SessionSnapshots` (W2S pre-apply cleanup and LIFO rollback).
 * - Cold-load without matching region evidence (or with compacted log gap or
 *   unverified legacy standalone history) stays read-only (`writeBlocked: true`)
 *   and preserves the snapshot until reconciled against verifiable evidence.
 */

import { isValidIdentityId } from '../../core/IdentityIds.js';
import { WarfrontAndCalamityDirector } from '../../domain/worldevents/WarfrontAndCalamityDirector.js';
import { validateWarfrontRegionPort } from '../../domain/worldevents/WarfrontTransaction.js';
import { formatRegionKeyToken } from '../../world/regions/RegionCheckpointManager.js';

const WARFRONT_SLICE_KEY = 'extensions.tier0Services.warfront';
const WARFRONT_SLICE_ALIAS = 'tier0Services.warfront';
const WARFRONT_SLICE_VERSION = 1;

const MAX_JSON_DEPTH = 24;
const MAX_ID_LENGTH = 256;
const MAX_ALLOWED_COMMAND_RECORDS = 16384;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const VALID_MODES = new Set(['shared', 'standalone']);
const VALID_ANCHOR_SOURCES = new Set(['shared', 'legacy_standalone']);
const REJECT_TAG = Symbol('warfront_slice_reject');

const TOP_KEYS = new Set([
  'version',
  'worldId',
  'domainId',
  'floorId',
  'mode',
  'campaigns',
  'regionAnchors',
  'commandDedupe',
  'journals',
]);

const DUAL_SHAPE_PAIRS = Object.freeze([
  Object.freeze(['regionAnchors', 'regionRevisions']),
  Object.freeze(['extensions', 'tier0Services']),
  Object.freeze(['commandDedupe', 'commandRecords']),
  Object.freeze(['journals', 'journalByPassport']),
  Object.freeze(['version', 'schemaVersion']),
]);

const SLICE_OPTIONS_KEYS = new Set([
  'worldId',
  'domainId',
  'floorId',
  'verifyContinuity',
  'legacyMigrationProof',
  'store',
]);

const ATTACH_OPTIONS_KEYS = new Set([
  'park',
  'preserveState',
  'reconcile',
  'verifyContinuity',
  'legacyMigrationProof',
  'store',
  'domainId',
  'floorId',
]);

const FORBIDDEN_PRIVACY_KEYS = new Set([
  'privateStash',
  'privateWarehouse',
  'heirloomStash',
  'homeStash',
  'hiddenFortune',
  'hiddenFortuneVector',
  'omenSeedSalt',
  'rawSeed',
  'worldSeed',
  'otherWorldPlotStates',
  'undisclosedCodexEntries',
  'secretUnrevealedPayload',
  'credentials',
  'credential',
  'authToken',
  'sessionToken',
  'accessToken',
  'refreshToken',
  'password',
  'passphrase',
  '__redacted',
  'privateJournal',
  'journal',
  'journalEntry',
  'journalEntries',
  'secretObjective',
  'secretObjectives',
  'hiddenObjective',
  'hiddenObjectives',
  'privateObjective',
  'privateObjectives',
  'privateNote',
  'privateNotes',
]);

const UNSUPPORTED_STORE_FALSE_FLAGS = Object.freeze([
  'atomic',
  'synchronous',
  'syncAtomic',
  'supportsAtomicRollback',
]);
const UNSUPPORTED_STORE_TRUE_FLAGS = Object.freeze(['async', 'isAsync']);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const cleanZero = (value) => (value === 0 ? 0 : value);
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isNonNegSafeInt = (v) => isSafeInt(v) && v >= 0;
const isPosSafeInt = (v) => isSafeInt(v) && v >= 1;

function isNonEmptyTrimmed(value, maxLen = MAX_ID_LENGTH) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value.trim() === value &&
    !CONTROL_CHAR_RE.test(value) &&
    !DANGEROUS_KEYS.has(value)
  );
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

function readProtoProp(obj, key) {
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

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
  if (value instanceof Promise || Object.prototype.toString.call(value) === '[object Promise]') {
    return true;
  }
  const thenProp = readProtoProp(value, 'then');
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

function isReject(value) {
  return value !== null && typeof value === 'object' && hasOwn(value, REJECT_TAG);
}

function readOwnData(obj, key) {
  if (obj === null || typeof obj !== 'object') {
    return { ok: true, found: false, value: undefined };
  }
  if (DANGEROUS_KEYS.has(key)) {
    return { ok: false, reason: 'dangerous_property' };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
  if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
  return { ok: true, found: true, value: desc.value };
}

function readAllowedOptions(raw, allowed, invalidReason = 'invalid_options') {
  if (raw === undefined) return { ok: true, value: {} };
  if (!isPlainRecord(raw)) return fail(invalidReason);
  const keys = Reflect.ownKeys(raw);
  if (keys.length > 32) return fail(invalidReason);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!allowed.has(k)) return fail('unknown_field');
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function extractErrorReason(error, fallback) {
  if (error && typeof error === 'object') {
    const rDesc = Object.getOwnPropertyDescriptor(error, 'reason');
    if (rDesc && hasOwn(rDesc, 'value') && isNonEmptyTrimmed(rDesc.value, 128)) {
      return rDesc.value;
    }
    const mDesc = Object.getOwnPropertyDescriptor(error, 'message');
    if (mDesc && hasOwn(mDesc, 'value') && isNonEmptyTrimmed(mDesc.value, 256)) {
      return mDesc.value;
    }
  }
  return fallback;
}

function cloneFrozenJson(value, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { [REJECT_TAG]: 'non_finite_number' };
    return cleanZero(value);
  }
  if (typeof value === 'function') return { [REJECT_TAG]: 'function_not_allowed' };
  if (typeof value !== 'object') return { [REJECT_TAG]: 'invalid_json' };
  if (depth > MAX_JSON_DEPTH) return { [REJECT_TAG]: 'json_too_deep' };
  if (seen.has(value)) return { [REJECT_TAG]: 'circular_json' };
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return { [REJECT_TAG]: 'invalid_json' };
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const item = cloneFrozenJson(value[i], depth + 1, seen);
        if (isReject(item)) return item;
        out[i] = item;
      }
      return Object.freeze(out);
    }
    if (!isPlainRecord(value)) return { [REJECT_TAG]: 'invalid_json' };
    const keys = Reflect.ownKeys(value);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string') return { [REJECT_TAG]: 'invalid_field_key' };
      if (DANGEROUS_KEYS.has(k)) return { [REJECT_TAG]: 'dangerous_property' };
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable) return { [REJECT_TAG]: 'non_enumerable_property' };
      if (!hasOwn(desc, 'value')) return { [REJECT_TAG]: 'accessor_property' };
      if (FORBIDDEN_PRIVACY_KEYS.has(k)) return { [REJECT_TAG]: 'privacy_blocked' };
      const child = cloneFrozenJson(desc.value, depth + 1, seen);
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

function hasDualShapeConflict(record) {
  for (let i = 0; i < DUAL_SHAPE_PAIRS.length; i += 1) {
    const [a, b] = DUAL_SHAPE_PAIRS[i];
    if (hasOwn(record, a) && hasOwn(record, b)) return true;
  }
  return false;
}

function hasWarfrontDelta(snap) {
  if (snap.campaigns.length > 0) return true;
  if (snap.regionAnchors.length > 0) return true;
  if (snap.commandDedupe.records.length > 0) return true;
  if (snap.commandDedupe.watermarkSeq > 0) return true;
  if (snap.commandDedupe.evictedCount > 0) return true;
  for (let i = 0; i < snap.journals.length; i += 1) {
    const bucket = snap.journals[i];
    if (bucket.entries.length > 0 || bucket.evictedCount > 0) return true;
  }
  return false;
}

function validateOptionalCallback(value, allowNull = true) {
  if (value === undefined) return { ok: true, value: undefined };
  if (allowNull && value === null) return { ok: true, value: null };
  if (typeof value !== 'function') return fail('invalid_options');
  if (!isSyncFunction(value)) return fail('async_callback_unsupported');
  return { ok: true, value };
}

function validateWarfrontStructure(raw, expected = {}) {
  const cloned = cloneFrozenJson(raw, 0, new Set());
  if (isReject(cloned)) return fail(cloned[REJECT_TAG]);
  if (!isPlainRecord(cloned)) return fail('invalid_warfront_state');

  if (hasDualShapeConflict(cloned)) return fail('conflicting_dual_shape');

  if (!hasOwn(cloned, 'version') || !isSafeInt(cloned.version)) {
    return fail('unsupported_version');
  }
  if (cloned.version !== WARFRONT_SLICE_VERSION) {
    return fail('unsupported_version');
  }

  const keys = Object.keys(cloned);
  for (let i = 0; i < keys.length; i += 1) {
    if (!TOP_KEYS.has(keys[i])) return fail('unknown_field');
  }

  if (!hasOwn(cloned, 'worldId') || !isValidIdentityId(cloned.worldId, 'world')) {
    return fail('invalid_world_id');
  }
  if (expected.worldId !== undefined && expected.worldId !== null && cloned.worldId !== expected.worldId) {
    return fail('cross_world_identity');
  }

  if (!hasOwn(cloned, 'domainId') || !isSafeInt(cloned.domainId)) {
    return fail('invalid_domain_id');
  }
  if (!hasOwn(cloned, 'floorId') || !isSafeInt(cloned.floorId)) {
    return fail('invalid_floor_id');
  }
  const domainId = cleanZero(cloned.domainId);
  const floorId = cleanZero(cloned.floorId);
  if (expected.domainId !== undefined && expected.domainId !== null && domainId !== expected.domainId) {
    return fail('region_partition_mismatch');
  }
  if (expected.floorId !== undefined && expected.floorId !== null && floorId !== expected.floorId) {
    return fail('region_partition_mismatch');
  }

  if (!hasOwn(cloned, 'mode') || typeof cloned.mode !== 'string' || !VALID_MODES.has(cloned.mode)) {
    return fail('invalid_snapshot');
  }

  if (!Array.isArray(cloned.campaigns) || !Array.isArray(cloned.regionAnchors) || !Array.isArray(cloned.journals)) {
    return fail('invalid_snapshot');
  }

  for (let i = 0; i < cloned.regionAnchors.length; i += 1) {
    const a = cloned.regionAnchors[i];
    if (!isPlainRecord(a)) return fail('invalid_snapshot');
    if (!isSafeInt(a.domainId) || !isSafeInt(a.floorId)) return fail('region_partition_mismatch');
    if (cleanZero(a.domainId) !== domainId || cleanZero(a.floorId) !== floorId) {
      return fail('region_partition_mismatch');
    }
    if (!isNonNegSafeInt(a.revision) || !isNonNegSafeInt(a.epoch)) {
      return fail('invalid_snapshot');
    }
    if (typeof a.source !== 'string' || !VALID_ANCHOR_SOURCES.has(a.source)) {
      return fail('invalid_snapshot');
    }
    if (cloned.mode === 'shared' && a.source === 'legacy_standalone') {
      return fail('invalid_snapshot');
    }
    if (hasOwn(a, 'lastCheckpointRevision') && a.lastCheckpointRevision !== null) {
      if (!isNonNegSafeInt(a.lastCheckpointRevision) || a.lastCheckpointRevision > a.revision) {
        return fail('invalid_snapshot');
      }
    }
    if (hasOwn(a, 'earliestLogFromRevision') && a.earliestLogFromRevision !== null) {
      if (!isNonNegSafeInt(a.earliestLogFromRevision) || a.earliestLogFromRevision > a.revision) {
        return fail('invalid_snapshot');
      }
    }
  }

  const dedupe = cloned.commandDedupe;
  if (!isPlainRecord(dedupe)) return fail('invalid_snapshot');
  if (
    !isPosSafeInt(dedupe.maxRecords) ||
    dedupe.maxRecords > MAX_ALLOWED_COMMAND_RECORDS ||
    !isPosSafeInt(dedupe.nextSeq) ||
    !isNonNegSafeInt(dedupe.watermarkSeq) ||
    !isNonNegSafeInt(dedupe.evictedCount) ||
    !Array.isArray(dedupe.records)
  ) {
    return fail('invalid_snapshot');
  }
  if (dedupe.nextSeq <= dedupe.watermarkSeq) return fail('invalid_snapshot');
  if (dedupe.evictedCount > dedupe.watermarkSeq) return fail('invalid_snapshot');
  if ((dedupe.evictedCount === 0) !== (dedupe.watermarkSeq === 0)) return fail('invalid_snapshot');
  if (dedupe.records.length > dedupe.maxRecords) return fail('invalid_snapshot');
  if (dedupe.records.length > dedupe.nextSeq - 1 - dedupe.watermarkSeq) return fail('invalid_snapshot');

  for (let i = 0; i < cloned.journals.length; i += 1) {
    const b = cloned.journals[i];
    if (!isPlainRecord(b) || !Array.isArray(b.entries) || !isNonNegSafeInt(b.evictedCount)) {
      return fail('invalid_snapshot');
    }
  }

  return Object.freeze({ ok: true, value: cloned, hasDelta: hasWarfrontDelta(cloned) });
}

function probeWarfrontSnapshot(snap) {
  let probe;
  try {
    probe = new WarfrontAndCalamityDirector({
      worldId: snap.worldId,
      domainId: snap.domainId,
      floorId: snap.floorId,
    });
  } catch (error) {
    return fail(extractErrorReason(error, 'invalid_warfront_state'));
  }
  try {
    const staged = probe.prepareRestore(snap);
    if (!staged || staged.ok === false) {
      return fail(staged?.reason || 'invalid_snapshot');
    }
    if (typeof staged.abort === 'function') {
      try {
        staged.abort();
      } catch {
        // Probe is discarded immediately below.
      }
    }
    return { ok: true };
  } finally {
    probe.dispose();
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

function recordCtxWorldId(ctx, game, worldId) {
  if (isWrapperCtx(ctx, game) && isNonEmptyTrimmed(worldId) && !isNonEmptyTrimmed(ctx.worldId)) {
    ctx.worldId = worldId;
  }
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
  const gr = game?.growthRuntime;
  if (gr && typeof gr === 'object' && gr.disposed !== true && isNonEmptyTrimmed(gr.worldId)) {
    return gr.worldId;
  }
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

function resolveExpectedWorldId(candidates) {
  let resolved = null;
  for (let i = 0; i < candidates.length; i += 1) {
    const id = candidates[i];
    if (!isNonEmptyTrimmed(id)) continue;
    if (resolved !== null && resolved !== id) return fail('cross_world_identity');
    resolved = id;
  }
  return { ok: true, worldId: resolved };
}

function resolveExpectedPartition(candidates) {
  let resolved = null;
  for (let i = 0; i < candidates.length; i += 1) {
    const value = candidates[i];
    if (value === undefined || value === null) continue;
    const clean = cleanZero(value);
    if (resolved !== null && resolved !== clean) return fail('region_partition_mismatch');
    resolved = clean;
  }
  return { ok: true, value: resolved };
}

function readDirectorAuthority(director) {
  return director.authority === undefined ? 'solo' : director.authority;
}

function isWarfrontDirectorLike(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (isThenable(value)) return false;
  try {
    if (typeof value.capture !== 'function') return false;
    if (typeof value.prepareRestore !== 'function') return false;
    if (typeof value.dispose !== 'function') return false;
    if (!isValidIdentityId(value.worldId, 'world')) return false;
    if (!isSafeInt(value.domainId) || !isSafeInt(value.floorId)) return false;
    if (
      value.authority !== undefined &&
      (typeof value.authority !== 'string' || !VALID_AUTHORITIES.has(value.authority))
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function getLiveWarfrontDirector(game) {
  const live = game?.warfrontAndCalamityDirector;
  if (!isWarfrontDirectorLike(live) || live.disposed === true) return null;
  return live;
}

function readWarfrontPortConfig(game) {
  const portsD = readOwnData(game, 'worldPorts');
  if (!portsD.ok) return portsD;
  if (!portsD.found || portsD.value === undefined || portsD.value === null) {
    return { ok: true, value: null };
  }
  if (typeof portsD.value !== 'object' || Array.isArray(portsD.value)) {
    return fail('invalid_world_ports');
  }
  const wfD = readOwnData(portsD.value, 'warfront');
  if (!wfD.ok) return wfD;
  if (!wfD.found || wfD.value === undefined || wfD.value === null) {
    return { ok: true, value: null };
  }
  if (!isPlainRecord(wfD.value)) return fail('invalid_warfront_port');
  const raw = wfD.value;

  const worldD = readOwnData(raw, 'worldId');
  const domainD = readOwnData(raw, 'domainId');
  const floorD = readOwnData(raw, 'floorId');
  const vcD = readOwnData(raw, 'verifyContinuity');
  const lmD = readOwnData(raw, 'legacyMigrationProof');
  const rdsD = readOwnData(raw, 'regionDeltaStore');
  const storeD = readOwnData(raw, 'store');
  const rpD = readOwnData(raw, 'regionPort');

  for (const d of [worldD, domainD, floorD, vcD, lmD, rdsD, storeD, rpD]) {
    if (!d.ok) return fail(d.reason);
  }

  let worldId;
  if (worldD.found && worldD.value !== undefined && worldD.value !== null) {
    if (!isValidIdentityId(worldD.value, 'world')) return fail('invalid_world_id');
    worldId = worldD.value;
  }
  let domainId;
  if (domainD.found && domainD.value !== undefined && domainD.value !== null) {
    if (!isSafeInt(domainD.value)) return fail('invalid_domain_id');
    domainId = cleanZero(domainD.value);
  }
  let floorId;
  if (floorD.found && floorD.value !== undefined && floorD.value !== null) {
    if (!isSafeInt(floorD.value)) return fail('invalid_floor_id');
    floorId = cleanZero(floorD.value);
  }
  const vcRes = validateOptionalCallback(vcD.found ? vcD.value : undefined, true);
  if (!vcRes.ok) return vcRes;
  const lmRes = validateOptionalCallback(lmD.found ? lmD.value : undefined, true);
  if (!lmRes.ok) return lmRes;

  let regionPort = null;
  if (rpD.found && rpD.value !== undefined && rpD.value !== null) {
    const portCheck = validateWarfrontRegionPort(rpD.value);
    if (!portCheck.ok) return fail(portCheck.reason || 'invalid_region_port');
    if (worldId !== undefined && portCheck.worldId !== worldId) return fail('cross_world_identity');
    if (domainId !== undefined && portCheck.domainId !== domainId) return fail('region_partition_mismatch');
    if (floorId !== undefined && portCheck.floorId !== floorId) return fail('region_partition_mismatch');
    regionPort = portCheck;
  }

  const store =
    rdsD.found && rdsD.value !== undefined && rdsD.value !== null
      ? rdsD.value
      : storeD.found && storeD.value !== undefined && storeD.value !== null
        ? storeD.value
        : undefined;

  return {
    ok: true,
    value: {
      worldId,
      domainId,
      floorId,
      verifyContinuity: vcRes.value,
      legacyMigrationProof: lmRes.value,
      regionPort,
      store,
    },
  };
}

function inspectReadableStore(store, expectedWorldId, strictWorld) {
  if (store === null || typeof store !== 'object' || Array.isArray(store)) {
    return fail('invalid_store');
  }
  try {
    if (isThenable(store)) return fail('store_async_unsupported');
    for (let i = 0; i < UNSUPPORTED_STORE_FALSE_FLAGS.length; i += 1) {
      const prop = readProtoProp(store, UNSUPPORTED_STORE_FALSE_FLAGS[i]);
      if (prop.found && (prop.isAccessor || prop.value === false)) return fail('invalid_store');
    }
    for (let i = 0; i < UNSUPPORTED_STORE_TRUE_FLAGS.length; i += 1) {
      const prop = readProtoProp(store, UNSUPPORTED_STORE_TRUE_FLAGS[i]);
      if (prop.found && (prop.isAccessor || prop.value === true)) return fail('store_async_unsupported');
    }
    const worldProp = readProtoProp(store, 'worldId');
    if (!worldProp.found || worldProp.isAccessor || !isValidIdentityId(worldProp.value, 'world')) {
      return fail('invalid_store');
    }
    if (expectedWorldId !== null && worldProp.value !== expectedWorldId) {
      return strictWorld ? fail('cross_world_identity') : { ok: true, store: null };
    }
    const readProp = readProtoProp(store, 'getRegionSnapshot');
    if (!readProp.found || readProp.isAccessor || typeof readProp.value !== 'function') {
      return fail('invalid_store');
    }
    if (!isSyncFunction(readProp.value)) return fail('store_async_unsupported');
    return { ok: true, store, getRegionSnapshot: readProp.value };
  } catch {
    return fail('invalid_store');
  }
}

/**
 * Builds a strictly read-only synchronous continuity verifier backed by a
 * borrowed `RegionDeltaStore`. Never mutates the store, never calls
 * `ensureRegion`, `createRegionCheckpoint`, or `buildReconnectCatchupEnvelope`,
 * and fails closed with `compacted_log_gap` whenever compaction evicted history
 * between `anchor.revision` and the retained patch log floor.
 */
function buildStoreContinuityVerifier(storeInfo, expectedWorldId) {
  const { store, getRegionSnapshot } = storeInfo;

  return function verifyStoreContinuity({ anchor, snapshot, regionKey }) {
    const check = inspectReadableStore(store, expectedWorldId, true);
    if (!check.ok || !check.store) {
      return Object.freeze({ ok: false, continuous: false, reason: check.reason || 'invalid_store' });
    }
    if (
      !isPlainRecord(anchor) ||
      !isPlainRecord(snapshot) ||
      !isPlainRecord(regionKey) ||
      regionKey.worldId !== expectedWorldId
    ) {
      return Object.freeze({ ok: false, continuous: false, reason: 'invalid_region_key' });
    }

    let liveSnap;
    try {
      liveSnap = getRegionSnapshot.call(store, {
        worldId: regionKey.worldId,
        domainId: regionKey.domainId,
        floorId: regionKey.floorId,
        regionId: regionKey.regionId,
      });
    } catch (error) {
      return Object.freeze({
        ok: false,
        continuous: false,
        reason: extractErrorReason(error, 'store_read_error'),
      });
    }
    if (isThenable(liveSnap)) {
      suppressPromiseRejection(liveSnap);
      return Object.freeze({ ok: false, continuous: false, reason: 'store_async_unsupported' });
    }
    if (!liveSnap || typeof liveSnap !== 'object') {
      return Object.freeze({ ok: false, continuous: false, reason: 'missing_region_evidence' });
    }
    if (
      liveSnap.epoch !== snapshot.epoch ||
      liveSnap.revision !== snapshot.revision ||
      liveSnap.stateHash !== snapshot.stateHash
    ) {
      return Object.freeze({ ok: false, continuous: false, reason: 'store_snapshot_mismatch' });
    }
    if (liveSnap.epoch !== anchor.epoch) {
      return Object.freeze({ ok: false, continuous: false, reason: 'stale_epoch' });
    }
    if (liveSnap.revision < anchor.revision) {
      return Object.freeze({ ok: false, continuous: false, reason: 'store_behind_anchor' });
    }
    if (liveSnap.revision === anchor.revision) {
      return liveSnap.stateHash === anchor.stateHash
        ? Object.freeze({ ok: true, continuous: true })
        : Object.freeze({ ok: false, continuous: false, reason: 'anchor_hash_mismatch' });
    }

    // Read-only checkpoint sanity check: reject any conflicting hash at anchor.revision.
    const chkMgrProp = readProtoProp(store, 'checkpointManager');
    if (chkMgrProp.found && !chkMgrProp.isAccessor && chkMgrProp.value && typeof chkMgrProp.value === 'object') {
      const listProp = readProtoProp(chkMgrProp.value, 'listCheckpoints');
      if (listProp.found && !listProp.isAccessor && isSyncFunction(listProp.value)) {
        let checkpoints;
        try {
          checkpoints = listProp.value.call(chkMgrProp.value, {
            worldId: regionKey.worldId,
            domainId: regionKey.domainId,
            floorId: regionKey.floorId,
            regionId: regionKey.regionId,
          });
        } catch {
          return Object.freeze({ ok: false, continuous: false, reason: 'store_read_error' });
        }
        if (isThenable(checkpoints)) {
          suppressPromiseRejection(checkpoints);
          return Object.freeze({ ok: false, continuous: false, reason: 'store_async_unsupported' });
        }
        if (Array.isArray(checkpoints)) {
          for (let i = 0; i < checkpoints.length; i += 1) {
            const chk = checkpoints[i];
            if (
              chk &&
              typeof chk === 'object' &&
              chk.epoch === anchor.epoch &&
              chk.revision === anchor.revision &&
              chk.stateHash !== anchor.stateHash
            ) {
              return Object.freeze({ ok: false, continuous: false, reason: 'anchor_hash_mismatch' });
            }
          }
        }
      }
    }

    const regionsProp = readProtoProp(store, '_regions');
    if (!regionsProp.found || regionsProp.isAccessor || !(regionsProp.value instanceof Map)) {
      return Object.freeze({ ok: false, continuous: false, reason: 'unverified_region_successor' });
    }
    const token = formatRegionKeyToken({
      worldId: regionKey.worldId,
      domainId: regionKey.domainId,
      floorId: regionKey.floorId,
      regionId: regionKey.regionId,
    });
    const reg = regionsProp.value.get(token);
    if (
      !reg ||
      typeof reg !== 'object' ||
      reg.epoch !== anchor.epoch ||
      reg.revision !== liveSnap.revision ||
      reg.stateHash !== liveSnap.stateHash ||
      !(reg.revisionHashHistory instanceof Map) ||
      !Array.isArray(reg.patches)
    ) {
      return Object.freeze({ ok: false, continuous: false, reason: 'store_snapshot_mismatch' });
    }

    const histHash = reg.revisionHashHistory.get(anchor.revision);
    if (typeof histHash === 'string' && histHash !== anchor.stateHash) {
      return Object.freeze({ ok: false, continuous: false, reason: 'anchor_hash_mismatch' });
    }

    const earliest =
      reg.patches.length > 0 && reg.patches[0]?.patch && isNonNegSafeInt(reg.patches[0].patch.fromRevision)
        ? reg.patches[0].patch.fromRevision
        : reg.revision;
    if (anchor.revision < earliest) {
      return Object.freeze({ ok: false, continuous: false, reason: 'compacted_log_gap' });
    }

    let cursor = earliest;
    let prevHash = null;
    let matchedAnchor = false;
    for (let i = 0; i < reg.patches.length; i += 1) {
      const patch = reg.patches[i]?.patch;
      if (
        !patch ||
        typeof patch !== 'object' ||
        patch.worldId !== regionKey.worldId ||
        patch.domainId !== regionKey.domainId ||
        patch.floorId !== regionKey.floorId ||
        patch.regionId !== regionKey.regionId ||
        patch.epoch !== anchor.epoch ||
        !isNonNegSafeInt(patch.fromRevision) ||
        !isNonNegSafeInt(patch.toRevision) ||
        patch.fromRevision !== cursor ||
        patch.toRevision <= patch.fromRevision ||
        !isNonEmptyTrimmed(patch.baseHash, MAX_ID_LENGTH) ||
        !isNonEmptyTrimmed(patch.resultHash, MAX_ID_LENGTH)
      ) {
        return Object.freeze({ ok: false, continuous: false, reason: 'compacted_log_gap' });
      }
      if (prevHash !== null && patch.baseHash !== prevHash) {
        return Object.freeze({ ok: false, continuous: false, reason: 'anchor_hash_mismatch' });
      }
      if (anchor.revision >= patch.fromRevision && anchor.revision <= patch.toRevision) {
        if (anchor.revision === patch.fromRevision) {
          if (patch.baseHash !== anchor.stateHash) {
            return Object.freeze({ ok: false, continuous: false, reason: 'anchor_hash_mismatch' });
          }
          matchedAnchor = true;
        } else if (anchor.revision === patch.toRevision) {
          if (patch.resultHash !== anchor.stateHash) {
            return Object.freeze({ ok: false, continuous: false, reason: 'anchor_hash_mismatch' });
          }
          matchedAnchor = true;
        } else {
          if (typeof histHash !== 'string') {
            return Object.freeze({ ok: false, continuous: false, reason: 'compacted_log_gap' });
          }
          if (histHash !== anchor.stateHash) {
            return Object.freeze({ ok: false, continuous: false, reason: 'anchor_hash_mismatch' });
          }
          matchedAnchor = true;
        }
      }
      cursor = patch.toRevision;
      prevHash = patch.resultHash;
    }

    if (!matchedAnchor || cursor !== liveSnap.revision || prevHash !== liveSnap.stateHash) {
      return Object.freeze({ ok: false, continuous: false, reason: 'compacted_log_gap' });
    }
    return Object.freeze({ ok: true, continuous: true });
  };
}

function resolveRestoreCallbacks({
  explicitOpts,
  wrapperCtx,
  portCfg,
  sliceOpt,
  game,
  worldId,
}) {
  let rawVerify;
  let verifySet = false;
  let rawLegacy;
  let legacySet = false;

  if (explicitOpts) {
    if (hasOwn(explicitOpts, 'verifyContinuity') && explicitOpts.verifyContinuity !== undefined) {
      rawVerify = explicitOpts.verifyContinuity;
      verifySet = true;
    }
    if (hasOwn(explicitOpts, 'legacyMigrationProof') && explicitOpts.legacyMigrationProof !== undefined) {
      rawLegacy = explicitOpts.legacyMigrationProof;
      legacySet = true;
    }
  }
  if (!verifySet && wrapperCtx) {
    const d = readOwnData(wrapperCtx, 'verifyContinuity');
    if (!d.ok) return d;
    if (d.found && d.value !== undefined) {
      rawVerify = d.value;
      verifySet = true;
    }
  }
  if (!legacySet && wrapperCtx) {
    const d = readOwnData(wrapperCtx, 'legacyMigrationProof');
    if (!d.ok) return d;
    if (d.found && d.value !== undefined) {
      rawLegacy = d.value;
      legacySet = true;
    }
  }
  if (!verifySet && portCfg && portCfg.verifyContinuity !== undefined) {
    rawVerify = portCfg.verifyContinuity;
    verifySet = true;
  }
  if (!legacySet && portCfg && portCfg.legacyMigrationProof !== undefined) {
    rawLegacy = portCfg.legacyMigrationProof;
    legacySet = true;
  }
  if (!verifySet && sliceOpt && hasOwn(sliceOpt, 'verifyContinuity') && sliceOpt.verifyContinuity !== undefined) {
    rawVerify = sliceOpt.verifyContinuity;
    verifySet = true;
  }
  if (!legacySet && sliceOpt && hasOwn(sliceOpt, 'legacyMigrationProof') && sliceOpt.legacyMigrationProof !== undefined) {
    rawLegacy = sliceOpt.legacyMigrationProof;
    legacySet = true;
  }

  const vcRes = validateOptionalCallback(rawVerify, true);
  if (!vcRes.ok) return vcRes;
  const lmRes = validateOptionalCallback(rawLegacy, true);
  if (!lmRes.ok) return lmRes;

  let verifyContinuity = vcRes.value === null ? undefined : vcRes.value;
  const legacyMigrationProof = lmRes.value === null ? undefined : lmRes.value;

  // Validate explicit store even if verifyContinuity was explicitly supplied, so
  // bad/cross-world explicit `options.store` fails closed instead of being ignored.
  let storeCandidate;
  let strictStoreWorld = false;
  if (explicitOpts && hasOwn(explicitOpts, 'store') && explicitOpts.store !== undefined && explicitOpts.store !== null) {
    storeCandidate = explicitOpts.store;
    strictStoreWorld = true;
  } else if (wrapperCtx) {
    const sD = readOwnData(wrapperCtx, 'regionDeltaStore');
    if (!sD.ok) return sD;
    if (sD.found && sD.value !== undefined && sD.value !== null) {
      storeCandidate = sD.value;
      strictStoreWorld = true;
    }
  }
  if (storeCandidate === undefined && portCfg && portCfg.store !== undefined) {
    storeCandidate = portCfg.store;
    strictStoreWorld = true;
  }
  if (storeCandidate === undefined && sliceOpt && hasOwn(sliceOpt, 'store') && sliceOpt.store !== undefined && sliceOpt.store !== null) {
    storeCandidate = sliceOpt.store;
    strictStoreWorld = true;
  }
  if (storeCandidate === undefined && game) {
    const gD = readOwnData(game, 'regionDeltaStore');
    if (!gD.ok) return gD;
    if (gD.found && gD.value !== undefined && gD.value !== null) {
      storeCandidate = gD.value;
      strictStoreWorld = false;
    }
  }

  if (storeCandidate !== undefined) {
    const storeInfo = inspectReadableStore(storeCandidate, worldId, strictStoreWorld);
    if (!storeInfo.ok) return storeInfo;
    if (!verifySet && storeInfo.store !== null) {
      verifyContinuity = buildStoreContinuityVerifier(storeInfo, worldId);
    }
  }

  return {
    ok: true,
    verifyContinuity,
    legacyMigrationProof,
  };
}

function captureFromDirector(director, sliceOpt) {
  if (!isSyncFunction(director.capture)) return fail('async_warfront_adapter');
  let snap;
  try {
    snap = director.capture();
  } catch (error) {
    return fail(extractErrorReason(error, 'warfront_snapshot_failed'));
  }
  if (isThenable(snap)) {
    suppressPromiseRejection(snap);
    return fail('async_warfront_adapter');
  }
  if (snap === null || snap === undefined) {
    return { ok: true, value: null, hasDelta: false };
  }
  if (snap?.ok === false) {
    return fail(snap.reason || 'warfront_snapshot_failed');
  }
  const worldCheck = resolveExpectedWorldId([director.worldId, sliceOpt?.worldId]);
  if (!worldCheck.ok) return worldCheck;
  const domCheck = resolveExpectedPartition([director.domainId, sliceOpt?.domainId]);
  if (!domCheck.ok) return domCheck;
  const floorCheck = resolveExpectedPartition([director.floorId, sliceOpt?.floorId]);
  if (!floorCheck.ok) return floorCheck;

  const checked = validateWarfrontStructure(snap, {
    worldId: worldCheck.worldId,
    domainId: domCheck.value,
    floorId: floorCheck.value,
  });
  if (!checked.ok) return checked;
  if (!checked.hasDelta) return { ok: true, value: null, hasDelta: false };
  return { ok: true, value: checked.value, hasDelta: true };
}

function safeRollback(staged) {
  if (!staged || typeof staged.rollback !== 'function') return;
  try {
    const res = staged.rollback();
    if (isThenable(res)) suppressPromiseRejection(res);
  } catch {
    // Isolate cleanup failure while handling an existing error.
  }
}

function safeAbortOrRollback(staged) {
  if (!staged) return;
  const fn = typeof staged.abort === 'function' ? staged.abort : staged.rollback;
  if (typeof fn !== 'function') return;
  try {
    const res = fn.call(staged);
    if (isThenable(res)) suppressPromiseRejection(res);
  } catch {
    // Isolate cleanup failure while handling an existing error.
  }
}

function safeDisposeDirector(director) {
  if (!director || typeof director.dispose !== 'function' || director.disposed === true) return;
  try {
    const res = director.dispose();
    if (isThenable(res)) suppressPromiseRejection(res);
  } catch {
    // Isolate disposal errors after active reference swap.
  }
}

function safeGetRestoreStatus(director) {
  if (!director || typeof director.getRestoreStatus !== 'function') return null;
  if (!isSyncFunction(director.getRestoreStatus)) return null;
  try {
    const status = director.getRestoreStatus();
    if (isThenable(status)) {
      suppressPromiseRejection(status);
      return null;
    }
    return status ?? null;
  } catch {
    return null;
  }
}

function callPrepareRestore(director, snap, restoreOpts) {
  if (!isSyncFunction(director.prepareRestore)) return fail('async_warfront_adapter');
  let staged;
  try {
    staged =
      restoreOpts === undefined
        ? director.prepareRestore(snap)
        : director.prepareRestore(snap, restoreOpts);
  } catch (error) {
    return fail(extractErrorReason(error, 'prepare_failed'));
  }
  if (isThenable(staged)) {
    suppressPromiseRejection(staged);
    return fail('async_warfront_adapter');
  }
  if (!staged || staged.ok === false) {
    return fail(staged?.reason || 'invalid_warfront_state');
  }
  if (!isSyncFunction(staged.apply) || !isSyncFunction(staged.rollback)) {
    safeAbortOrRollback(staged);
    return fail('invalid_prepare_state');
  }
  if (staged.abort !== undefined && !isSyncFunction(staged.abort)) {
    safeRollback(staged);
    return fail('invalid_prepare_state');
  }
  return { ok: true, staged };
}

function callReconcileAnchors(director, reconcileOpts) {
  if (typeof director.reconcileRegionAnchors !== 'function') {
    return { ok: true, status: safeGetRestoreStatus(director) };
  }
  if (!isSyncFunction(director.reconcileRegionAnchors)) {
    return fail('async_warfront_adapter');
  }
  let res;
  try {
    res = director.reconcileRegionAnchors(reconcileOpts);
  } catch (error) {
    return fail(extractErrorReason(error, 'reconcile_failed'));
  }
  if (isThenable(res)) {
    suppressPromiseRejection(res);
    return fail('async_warfront_adapter');
  }
  if (!res || res.ok === false) {
    return fail(res?.reason || 'reconcile_failed');
  }
  return { ok: true, status: res };
}

function setOrDelete(target, key, existed, value) {
  if (existed) target[key] = value;
  else delete target[key];
}

function stagePendingSlot(game, nextValue, ctx, staleLive, trackDisposeFlag) {
  const trackDispose = isWrapperCtx(ctx, game) && trackDisposeFlag;
  let stagedValue = nextValue;
  let stagedStale = staleLive;
  let hadPending = false;
  let prevPending;
  let hadLive = false;
  let prevLive;
  let applied = false;
  let aborted = false;
  let rolledBack = false;

  function apply() {
    if (applied) return fail('restore_already_applied');
    if (aborted || rolledBack) return fail('restore_already_aborted');
    hadPending = hasOwn(game, 'pendingWarfrontState');
    prevPending = game.pendingWarfrontState;
    game.pendingWarfrontState = stagedValue;
    if (stagedStale !== null) {
      hadLive = hasOwn(game, 'warfrontAndCalamityDirector');
      prevLive = game.warfrontAndCalamityDirector;
      game.warfrontAndCalamityDirector = null;
      if (trackDispose) ctx.disposeWarfrontDirector = stagedStale;
    }
    stagedValue = undefined;
    applied = true;
    return Object.freeze({ ok: true });
  }

  function rollback() {
    if (rolledBack) return Object.freeze({ ok: true });
    rolledBack = true;
    if (!applied) {
      aborted = true;
      stagedValue = undefined;
      stagedStale = null;
      return Object.freeze({ ok: true });
    }
    setOrDelete(game, 'pendingWarfrontState', hadPending, prevPending);
    if (stagedStale !== null) {
      setOrDelete(game, 'warfrontAndCalamityDirector', hadLive, prevLive);
      if (trackDispose && ctx.disposeWarfrontDirector === stagedStale) {
        delete ctx.disposeWarfrontDirector;
      }
    }
    prevPending = undefined;
    prevLive = undefined;
    stagedValue = undefined;
    stagedStale = null;
    applied = false;
    return Object.freeze({ ok: true });
  }

  function abort() {
    if (applied) return fail('restore_already_applied');
    if (aborted || rolledBack) return Object.freeze({ ok: true });
    aborted = true;
    stagedValue = undefined;
    stagedStale = null;
    return Object.freeze({ ok: true });
  }

  return Object.freeze({ apply, rollback, abort });
}

function wrapLiveTransaction(game, staged) {
  let hadPending = false;
  let prevPending;
  let applied = false;
  let aborted = false;
  let rolledBack = false;

  function apply() {
    if (applied) return fail('restore_already_applied');
    if (aborted || rolledBack) return fail('restore_already_aborted');
    let res;
    try {
      res = staged.apply();
    } catch (error) {
      safeRollback(staged);
      rolledBack = true;
      return fail(extractErrorReason(error, 'apply_failed'));
    }
    if (isThenable(res)) {
      suppressPromiseRejection(res);
      safeRollback(staged);
      rolledBack = true;
      return fail('async_warfront_adapter');
    }
    if (res === false || res?.ok === false) {
      safeRollback(staged);
      rolledBack = true;
      return fail(res?.reason || 'slice_rejected');
    }
    hadPending = hasOwn(game, 'pendingWarfrontState');
    prevPending = game.pendingWarfrontState;
    game.pendingWarfrontState = null;
    applied = true;
    return Object.freeze({ ok: true });
  }

  function rollback() {
    if (rolledBack) return Object.freeze({ ok: true });
    rolledBack = true;
    if (!applied) {
      aborted = true;
      safeAbortOrRollback(staged);
      return Object.freeze({ ok: true });
    }
    setOrDelete(game, 'pendingWarfrontState', hadPending, prevPending);
    prevPending = undefined;
    applied = false;
    let res;
    try {
      res = staged.rollback();
    } catch (error) {
      return fail(extractErrorReason(error, 'rollback_failed'));
    }
    if (isThenable(res)) {
      suppressPromiseRejection(res);
      return fail('async_warfront_adapter');
    }
    if (res === false || res?.ok === false) {
      return fail(res?.reason || 'rollback_failed');
    }
    return Object.freeze({ ok: true });
  }

  function abort() {
    if (applied) return fail('restore_already_applied');
    if (aborted || rolledBack) return Object.freeze({ ok: true });
    aborted = true;
    const hook = typeof staged.abort === 'function' ? staged.abort : staged.rollback;
    let res;
    try {
      res = hook.call(staged);
    } catch (error) {
      return fail(extractErrorReason(error, 'abort_failed'));
    }
    if (isThenable(res)) {
      suppressPromiseRejection(res);
      return fail('async_warfront_adapter');
    }
    if (res === false || res?.ok === false) {
      return fail(res?.reason || 'abort_failed');
    }
    return Object.freeze({ ok: true });
  }

  return Object.freeze({ apply, rollback, abort });
}

function validatePendingField(game) {
  const pendingD = readOwnData(game, 'pendingWarfrontState');
  if (!pendingD.ok) return fail(pendingD.reason);
  if (!pendingD.found || pendingD.value === undefined || pendingD.value === null) {
    return { ok: true, value: null };
  }
  return { ok: true, value: pendingD.value };
}

/**
 * Inspects a raw `tier0Services` bag passed to `restoreServices` (or preflight
 * entry validation) before `JSON.stringify` runs so getters, dangerous keys,
 * symbol keys, functions, `undefined`, non-finite numbers, cycles, non-plain
 * shapes, conflicting dual-shape keys, and forbidden private fields on
 * `warfront` are rejected without executing accessors or mutating live state.
 *
 * @param {unknown} data
 */
export function assertSafeWarfrontState(data) {
  if (!isPlainRecord(data)) {
    throw new Error('Session restore rejected invalid_session_bag');
  }
  if (!hasOwn(data, 'warfront')) return;
  const desc = Object.getOwnPropertyDescriptor(data, 'warfront');
  if (!desc || !desc.enumerable) {
    throw new Error('Session restore rejected non_enumerable_property');
  }
  if (!hasOwn(desc, 'value')) {
    throw new Error('Session restore rejected accessor_property');
  }
  if (desc.value === undefined || desc.value === null) return;
  const cloned = cloneFrozenJson(desc.value, 0, new Set());
  if (isReject(cloned)) {
    throw new Error('Session restore rejected ' + cloned[REJECT_TAG]);
  }
  if (!isPlainRecord(cloned)) {
    throw new Error('Session restore rejected invalid_warfront_state');
  }
  if (hasDualShapeConflict(cloned)) {
    throw new Error('Session restore rejected conflicting_dual_shape');
  }
}

/**
 * Builds the `SessionSnapshots` slice definition for `warfront` at
 * `extensions.tier0Services.warfront` (legacy alias `tier0Services.warfront`).
 *
 * Returns `undefined` from `read` when there is zero delta so `SessionSnapshots`
 * omits the slice completely on empty sessions and legacy saves.
 *
 * @param {object} [options]
 */
export function createWarfrontSlice(options = {}) {
  const optChecked = readAllowedOptions(options, SLICE_OPTIONS_KEYS, 'invalid_options');
  if (!optChecked.ok) throw new TypeError(`createWarfrontSlice: ${optChecked.reason}`);
  const sliceOpt = optChecked.value;

  if (hasOwn(sliceOpt, 'worldId') && sliceOpt.worldId !== undefined) {
    if (!isValidIdentityId(sliceOpt.worldId, 'world')) {
      throw new TypeError('createWarfrontSlice: invalid_world_id');
    }
  }
  if (hasOwn(sliceOpt, 'domainId') && sliceOpt.domainId !== undefined) {
    if (!isSafeInt(sliceOpt.domainId)) {
      throw new TypeError('createWarfrontSlice: invalid_domain_id');
    }
    sliceOpt.domainId = cleanZero(sliceOpt.domainId);
  }
  if (hasOwn(sliceOpt, 'floorId') && sliceOpt.floorId !== undefined) {
    if (!isSafeInt(sliceOpt.floorId)) {
      throw new TypeError('createWarfrontSlice: invalid_floor_id');
    }
    sliceOpt.floorId = cleanZero(sliceOpt.floorId);
  }
  const vcInit = validateOptionalCallback(sliceOpt.verifyContinuity, true);
  if (!vcInit.ok) throw new TypeError(`createWarfrontSlice: ${vcInit.reason}`);
  const lmInit = validateOptionalCallback(sliceOpt.legacyMigrationProof, true);
  if (!lmInit.ok) throw new TypeError(`createWarfrontSlice: ${lmInit.reason}`);
  if (hasOwn(sliceOpt, 'store') && sliceOpt.store !== undefined && sliceOpt.store !== null) {
    const sc = inspectReadableStore(sliceOpt.store, sliceOpt.worldId ?? null, true);
    if (!sc.ok) throw new TypeError(`createWarfrontSlice: ${sc.reason}`);
  }

  function read(ctx) {
    const game = resolveGame(ctx);
    if (!game) return undefined;
    const live = getLiveWarfrontDirector(game);

    if (live && readDirectorAuthority(live) !== 'guest') {
      const captured = captureFromDirector(live, sliceOpt);
      if (!captured.ok) throw new Error(captured.reason || 'warfront_snapshot_failed');
      if (!captured.hasDelta || captured.value === null) return undefined;
      return captured.value;
    }

    const pendingRes = validatePendingField(game);
    if (!pendingRes.ok) throw new Error(pendingRes.reason);
    if (pendingRes.value !== null) {
      const checked = validateWarfrontStructure(pendingRes.value, {
        ...(sliceOpt.worldId !== undefined ? { worldId: sliceOpt.worldId } : {}),
        ...(sliceOpt.domainId !== undefined ? { domainId: sliceOpt.domainId } : {}),
        ...(sliceOpt.floorId !== undefined ? { floorId: sliceOpt.floorId } : {}),
      });
      if (!checked.ok) throw new Error(checked.reason);
      const probed = probeWarfrontSnapshot(checked.value);
      if (!probed.ok) throw new Error(probed.reason);
      if (!checked.hasDelta) return undefined;
      return checked.value;
    }

    return undefined;
  }

  function prepare(value, ctx) {
    const game = resolveGame(ctx);
    if (!game) return fail('invalid_game');
    const wrapperCtx = isWrapperCtx(ctx, game) ? ctx : null;
    const live = getLiveWarfrontDirector(game);
    const activeWorldId = readActiveWorldId(game);
    const disposedLive =
      game.warfrontAndCalamityDirector &&
      typeof game.warfrontAndCalamityDirector === 'object' &&
      game.warfrontAndCalamityDirector.disposed === true
        ? game.warfrontAndCalamityDirector
        : null;

    if (value === null) {
      if (live) {
        const wrongWorld = activeWorldId !== null && live.worldId !== activeWorldId;
        if (readDirectorAuthority(live) === 'guest' || wrongWorld) {
          return stagePendingSlot(game, null, ctx, live, true);
        }
        const stagedRes = callPrepareRestore(live, null, undefined);
        if (!stagedRes.ok) {
          if (stagedRes.reason === 'disposed') {
            return stagePendingSlot(game, null, ctx, live, false);
          }
          return stagedRes;
        }
        return wrapLiveTransaction(game, stagedRes.staged);
      }
      return stagePendingSlot(game, null, ctx, disposedLive, false);
    }

    const portCfgRes = readWarfrontPortConfig(game);
    if (!portCfgRes.ok) return portCfgRes;
    const portCfg = portCfgRes.value;

    const ctxWorldD = wrapperCtx ? readOwnData(wrapperCtx, 'worldId') : { ok: true, found: false };
    if (!ctxWorldD.ok) return fail(ctxWorldD.reason);
    const ctxDomainD = wrapperCtx ? readOwnData(wrapperCtx, 'domainId') : { ok: true, found: false };
    if (!ctxDomainD.ok) return fail(ctxDomainD.reason);
    const ctxFloorD = wrapperCtx ? readOwnData(wrapperCtx, 'floorId') : { ok: true, found: false };
    if (!ctxFloorD.ok) return fail(ctxFloorD.reason);

    if (ctxDomainD.found && ctxDomainD.value !== undefined && !isSafeInt(ctxDomainD.value)) {
      return fail('invalid_domain_id');
    }
    if (ctxFloorD.found && ctxFloorD.value !== undefined && !isSafeInt(ctxFloorD.value)) {
      return fail('invalid_floor_id');
    }

    const expectedWorld = resolveExpectedWorldId([
      activeWorldId,
      sliceOpt.worldId,
      portCfg?.worldId,
      portCfg?.regionPort?.worldId,
      ctxWorldD.found ? ctxWorldD.value : null,
      activeWorldId === null ? (live?.worldId ?? readSiblingWorldId(game)) : null,
    ]);
    if (!expectedWorld.ok) return expectedWorld;

    const validated = validateWarfrontStructure(value, {
      ...(expectedWorld.worldId !== null ? { worldId: expectedWorld.worldId } : {}),
    });
    if (!validated.ok) return validated;
    const snap = validated.value;

    const useLive =
      live !== null &&
      readDirectorAuthority(live) !== 'guest' &&
      live.worldId === snap.worldId &&
      (activeWorldId === null || live.worldId === activeWorldId);

    const expectedDomain = resolveExpectedPartition([
      sliceOpt.domainId,
      portCfg?.domainId,
      portCfg?.regionPort?.domainId,
      ctxDomainD.found ? ctxDomainD.value : undefined,
      useLive ? live.domainId : undefined,
    ]);
    if (!expectedDomain.ok) return expectedDomain;
    if (expectedDomain.value !== null && snap.domainId !== expectedDomain.value) {
      return fail('region_partition_mismatch');
    }

    const expectedFloor = resolveExpectedPartition([
      sliceOpt.floorId,
      portCfg?.floorId,
      portCfg?.regionPort?.floorId,
      ctxFloorD.found ? ctxFloorD.value : undefined,
      useLive ? live.floorId : undefined,
    ]);
    if (!expectedFloor.ok) return expectedFloor;
    if (expectedFloor.value !== null && snap.floorId !== expectedFloor.value) {
      return fail('region_partition_mismatch');
    }

    if (useLive) {
      const cbRes = resolveRestoreCallbacks({
        explicitOpts: null,
        wrapperCtx,
        portCfg,
        sliceOpt,
        game,
        worldId: snap.worldId,
      });
      if (!cbRes.ok) return cbRes;
      const restoreOpts = {
        worldId: snap.worldId,
        domainId: snap.domainId,
        floorId: snap.floorId,
        ...(cbRes.verifyContinuity !== undefined ? { verifyContinuity: cbRes.verifyContinuity } : {}),
        ...(cbRes.legacyMigrationProof !== undefined ? { legacyMigrationProof: cbRes.legacyMigrationProof } : {}),
      };
      const stagedRes = callPrepareRestore(live, snap, restoreOpts);
      if (!stagedRes.ok) {
        if (stagedRes.reason !== 'disposed') return stagedRes;
        const probed = probeWarfrontSnapshot(snap);
        if (!probed.ok) return probed;
        recordCtxWorldId(ctx, game, snap.worldId);
        return stagePendingSlot(game, validated.hasDelta ? snap : null, ctx, live, false);
      }
      recordCtxWorldId(ctx, game, snap.worldId);
      return wrapLiveTransaction(game, stagedRes.staged);
    }

    const probed = probeWarfrontSnapshot(snap);
    if (!probed.ok) return probed;
    recordCtxWorldId(ctx, game, snap.worldId);
    const stale = live ?? disposedLive;
    return stagePendingSlot(game, validated.hasDelta ? snap : null, ctx, stale, Boolean(live));
  }

  return Object.freeze({
    key: WARFRONT_SLICE_KEY,
    aliases: [WARFRONT_SLICE_ALIAS],
    version: WARFRONT_SLICE_VERSION,
    read,
    prepare,
  });
}

/**
 * Attaches a live `WarfrontAndCalamityDirector` to `game`, applying any staged
 * `game.pendingWarfrontState` snapshot at most once in a two-phase transaction
 * (or atomically transferring state from the prior same-world authoritative
 * director when `{ preserveState: true }` is passed).
 *
 * Passing `null` or `undefined` detaches and disposes the active director
 * (clearing `game.pendingWarfrontState` unless `{ park: true }` preserves the
 * captured authoritative snapshot). Guest directors never overwrite or consume
 * parked authoritative snapshots.
 *
 * Re-attaching the same already-attached director reconciles region anchors
 * when `director.writeBlocked === true` (or `{ reconcile: true }`), unless
 * `{ reconcile: false }` is passed.
 *
 * @param {object} game
 * @param {object | null | undefined} director
 * @param {object} [options]
 */
export function attachWarfrontDirector(game, director, options) {
  if (game === null || typeof game !== 'object' || Array.isArray(game)) {
    return fail('invalid_game');
  }
  const optChecked = readAllowedOptions(options, ATTACH_OPTIONS_KEYS, 'invalid_options');
  if (!optChecked.ok) return optChecked;
  const opt = optChecked.value;

  if (hasOwn(opt, 'park') && typeof opt.park !== 'boolean') return fail('invalid_options');
  if (hasOwn(opt, 'preserveState') && typeof opt.preserveState !== 'boolean') return fail('invalid_options');
  if (hasOwn(opt, 'reconcile') && typeof opt.reconcile !== 'boolean') return fail('invalid_options');
  if (hasOwn(opt, 'domainId') && opt.domainId !== undefined && !isSafeInt(opt.domainId)) {
    return fail('invalid_domain_id');
  }
  if (hasOwn(opt, 'floorId') && opt.floorId !== undefined && !isSafeInt(opt.floorId)) {
    return fail('invalid_floor_id');
  }
  const park = opt.park === true;
  const preserveState = opt.preserveState === true;

  if (director === null || director === undefined) {
    const prev = game.warfrontAndCalamityDirector;
    if (park && isWarfrontDirectorLike(prev) && prev.disposed !== true && readDirectorAuthority(prev) !== 'guest') {
      const captured = captureFromDirector(prev, null);
      if (!captured.ok) return fail(captured.reason || 'warfront_snapshot_failed');
      const parked = Boolean(captured.hasDelta && captured.value !== null);
      game.warfrontAndCalamityDirector = null;
      if (parked) {
        game.pendingWarfrontState = captured.value;
      } else if (!game.pendingWarfrontState || game.pendingWarfrontState.worldId === prev.worldId) {
        game.pendingWarfrontState = null;
      }
      safeDisposeDirector(prev);
      return Object.freeze({ ok: true, applied: false, reconciled: false, director: null, parked, status: null });
    }
    game.warfrontAndCalamityDirector = null;
    if (!park) game.pendingWarfrontState = null;
    safeDisposeDirector(prev);
    return Object.freeze({ ok: true, applied: false, reconciled: false, director: null, parked: false, status: null });
  }

  if (!isWarfrontDirectorLike(director)) return fail('invalid_warfront_director');
  if (director.disposed === true) {
    if (game.warfrontAndCalamityDirector === director) game.warfrontAndCalamityDirector = null;
    return fail('disposed');
  }

  const activeWorldId = readActiveWorldId(game);
  if (activeWorldId !== null && director.worldId !== activeWorldId) {
    return fail('cross_world_identity');
  }
  const seedSession = game.seedSession;
  if (
    seedSession &&
    typeof seedSession === 'object' &&
    seedSession.disposed !== true &&
    isNonEmptyTrimmed(seedSession.worldId) &&
    seedSession.worldId !== director.worldId
  ) {
    return fail('cross_world_identity');
  }

  const portCfgRes = readWarfrontPortConfig(game);
  if (!portCfgRes.ok) return portCfgRes;
  const portCfg = portCfgRes.value;

  const worldCheck = resolveExpectedWorldId([
    director.worldId,
    portCfg?.worldId,
    portCfg?.regionPort?.worldId,
  ]);
  if (!worldCheck.ok) return worldCheck;

  const domCheck = resolveExpectedPartition([
    director.domainId,
    opt.domainId,
    portCfg?.domainId,
    portCfg?.regionPort?.domainId,
  ]);
  if (!domCheck.ok) return domCheck;

  const floorCheck = resolveExpectedPartition([
    director.floorId,
    opt.floorId,
    portCfg?.floorId,
    portCfg?.regionPort?.floorId,
  ]);
  if (!floorCheck.ok) return floorCheck;

  const cbRes = resolveRestoreCallbacks({
    explicitOpts: opt,
    wrapperCtx: null,
    portCfg,
    sliceOpt: null,
    game,
    worldId: director.worldId,
  });
  if (!cbRes.ok) return cbRes;

  const pendingRes = validatePendingField(game);
  if (!pendingRes.ok) return pendingRes;
  const pending = pendingRes.value;
  const authority = readDirectorAuthority(director);
  const prev = game.warfrontAndCalamityDirector;

  const hasExplicitReconcileInput =
    (hasOwn(opt, 'verifyContinuity') && opt.verifyContinuity !== undefined) ||
    (hasOwn(opt, 'legacyMigrationProof') && opt.legacyMigrationProof !== undefined) ||
    (hasOwn(opt, 'store') && opt.store !== undefined);

  if (prev === director && pending === null) {
    const shouldReconcile =
      authority !== 'guest' &&
      opt.reconcile !== false &&
      (director.writeBlocked === true || opt.reconcile === true || hasExplicitReconcileInput);
    if (shouldReconcile) {
      const reconcileOpts = {
        ...(cbRes.verifyContinuity !== undefined ? { verifyContinuity: cbRes.verifyContinuity } : {}),
        ...(cbRes.legacyMigrationProof !== undefined ? { legacyMigrationProof: cbRes.legacyMigrationProof } : {}),
      };
      const recRes = callReconcileAnchors(director, reconcileOpts);
      if (!recRes.ok) return recRes;
      return Object.freeze({ ok: true, applied: false, reconciled: true, director, status: recRes.status });
    }
    return Object.freeze({
      ok: true,
      applied: false,
      reconciled: false,
      director,
      status: safeGetRestoreStatus(director),
    });
  }

  let sourceSnap = pending;
  if (
    sourceSnap === null &&
    preserveState &&
    prev &&
    prev !== director &&
    isWarfrontDirectorLike(prev) &&
    prev.disposed !== true &&
    readDirectorAuthority(prev) !== 'guest' &&
    prev.worldId === director.worldId
  ) {
    if (authority === 'guest') return fail('guest_authority');
    const captured = captureFromDirector(prev, null);
    if (!captured.ok) return fail(captured.reason || 'warfront_snapshot_failed');
    if (captured.hasDelta && captured.value !== null) {
      sourceSnap = captured.value;
    }
  }

  let applied = false;
  let reconciled = false;
  let status = null;
  if (sourceSnap !== null) {
    if (authority === 'guest') return fail('guest_authority');
    const validated = validateWarfrontStructure(sourceSnap, {
      worldId: director.worldId,
      domainId: cleanZero(director.domainId),
      floorId: cleanZero(director.floorId),
    });
    if (!validated.ok) return validated;

    const restoreOpts = {
      worldId: director.worldId,
      domainId: cleanZero(director.domainId),
      floorId: cleanZero(director.floorId),
      ...(cbRes.verifyContinuity !== undefined ? { verifyContinuity: cbRes.verifyContinuity } : {}),
      ...(cbRes.legacyMigrationProof !== undefined ? { legacyMigrationProof: cbRes.legacyMigrationProof } : {}),
    };
    const stagedRes = callPrepareRestore(director, validated.value, restoreOpts);
    if (!stagedRes.ok) return stagedRes;
    const staged = stagedRes.staged;
    let applyRes;
    try {
      applyRes = staged.apply();
    } catch (error) {
      safeRollback(staged);
      return fail(extractErrorReason(error, 'apply_failed'));
    }
    if (isThenable(applyRes)) {
      suppressPromiseRejection(applyRes);
      safeRollback(staged);
      return fail('async_warfront_adapter');
    }
    if (applyRes === false || applyRes?.ok === false) {
      safeRollback(staged);
      return fail(applyRes?.reason || 'apply_failed');
    }
    applied = true;
    status = applyRes?.status ?? staged.status ?? safeGetRestoreStatus(director);
  } else if (authority !== 'guest' && opt.reconcile === true) {
    const reconcileOpts = {
      ...(cbRes.verifyContinuity !== undefined ? { verifyContinuity: cbRes.verifyContinuity } : {}),
      ...(cbRes.legacyMigrationProof !== undefined ? { legacyMigrationProof: cbRes.legacyMigrationProof } : {}),
    };
    const recRes = callReconcileAnchors(director, reconcileOpts);
    if (!recRes.ok) return recRes;
    reconciled = true;
    status = recRes.status;
  } else {
    status = safeGetRestoreStatus(director);
  }

  game.warfrontAndCalamityDirector = director;
  game.pendingWarfrontState = null;
  if (prev && prev !== director) {
    safeDisposeDirector(prev);
  }
  return Object.freeze({ ok: true, applied, reconciled, director, status });
}
