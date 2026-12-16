/**
 * @file src/save/slices/WorldSystemSlice.js
 * Transactional `SessionSnapshots` slice definitions and deferred attach/detach
 * lifecycle helpers for `WorldSystems` (WP-18M) and `WorldConsequences` (WP-18N)
 * (docs/UNIVERSAL_WORLD_FRAMEWORK_PLAN.md section 4.4).
 *
 * Persisted paths (matching `SessionServices` V20 / legacy conventions):
 * - `extensions.tier0Services.worldSystems` (alias `tier0Services.worldSystems`)
 * - `extensions.tier0Services.worldConsequences` (alias `tier0Services.worldConsequences`)
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js imports.
 * - Keeps `game.worldSystems` (live) and `game.pendingWorldSystems` (staged)
 *   strictly separated so saves restored before world construction apply once
 *   via `attachWorldSystems(game, systems)` (and symmetrically for consequences).
 * - Own enumerable data descriptors only; rejects getters, dangerous keys,
 *   non-finite numbers, illegal versions, cross-world identities, ephemeral rows,
 *   and malformed/mismatched `regions` indices before any slice applies.
 * - Full synchronous `prepare` / `apply` / `rollback` semantics so a failing
 *   downstream slice (e.g. `atomicWorld`) leaves live instances, pending state,
 *   and sibling tier-0 services intact.
 */

import { WORLD_SYSTEMS_VERSION, validateWorldSystemsSnapshot } from '../../app/WorldSystems.js';
import { createConsequences } from '../../app/WorldConsequences.js';
import { regionSubjectKey, subjectRegionKey } from '../../world/regions/RegionSubjectKey.js';

const WORLD_SYSTEMS_KEY = 'extensions.tier0Services.worldSystems';
const WORLD_SYSTEMS_ALIAS = 'tier0Services.worldSystems';
const WORLD_CONSEQUENCES_KEY = 'extensions.tier0Services.worldConsequences';
const WORLD_CONSEQUENCES_ALIAS = 'tier0Services.worldConsequences';
const WORLD_CONSEQUENCES_VERSION = 1;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_JSON_DEPTH = 32;
const REJECT_TAG = Symbol('world_system_slice_reject');

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;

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

function cloneFrozenJson(value, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { [REJECT_TAG]: 'non_finite_number' };
    return value === 0 ? 0 : value;
  }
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
        if (item !== null && typeof item === 'object' && hasOwn(item, REJECT_TAG)) return item;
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
      const child = cloneFrozenJson(desc.value, depth + 1, seen);
      if (child !== null && typeof child === 'object' && hasOwn(child, REJECT_TAG)) return child;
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

function isReject(value) {
  return value !== null && typeof value === 'object' && hasOwn(value, REJECT_TAG);
}

function resolveGame(ctx) {
  if (ctx !== null && typeof ctx === 'object' && ctx.game !== null && typeof ctx.game === 'object') {
    return ctx.game;
  }
  return ctx !== null && typeof ctx === 'object' ? ctx : null;
}

function readActiveWorldId(game) {
  if (!game || typeof game !== 'object') return null;
  if (isNonEmptyTrimmed(game.activeWorldId)) return game.activeWorldId;
  if (isNonEmptyTrimmed(game.worldRarityBudgetManager?.worldId)) {
    return game.worldRarityBudgetManager.worldId;
  }
  return null;
}

function getLiveWorldSystems(game) {
  const live = game?.worldSystems;
  if (!live || typeof live !== 'object' || live.disposed === true) return null;
  return live;
}

function isWorldSystemsLike(value) {
  return Boolean(
    value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof value.snapshot === 'function' &&
      typeof value.prepare === 'function' &&
      typeof value.dispose === 'function' &&
      isNonEmptyTrimmed(value.worldId)
  );
}

function isWorldConsequencesLike(value) {
  return Boolean(
    value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof value.snapshot === 'function' &&
      typeof value.prepare === 'function' &&
      typeof value.dispose === 'function'
  );
}

function emptyWorldSystemsSnapshot(worldId) {
  return Object.freeze({
    version: WORLD_SYSTEMS_VERSION,
    worldId,
    revision: 0,
    clock: Object.freeze({ gameSec: null, tick: null, simMs: null }),
    rows: Object.freeze([]),
    pending: Object.freeze([]),
    pendingIntents: Object.freeze([]),
    pendingCommitted: Object.freeze([]),
    watermarks: Object.freeze({}),
    receipts: Object.freeze([]),
    regions: Object.freeze({}),
  });
}

function emptyWorldConsequencesSnapshot(worldId) {
  return Object.freeze({
    version: WORLD_CONSEQUENCES_VERSION,
    worldId: isNonEmptyTrimmed(worldId) ? worldId : null,
    revision: 0,
    records: Object.freeze([]),
  });
}

function readValidationOptions(game) {
  const cfg = game?.worldPorts?.worldSystems;
  if (!cfg || typeof cfg !== 'object') return {};
  const out = {};
  if (cfg.definitions !== undefined) out.definitions = cfg.definitions;
  if (cfg.limits !== undefined) out.limits = cfg.limits;
  if (cfg.consumptionRules !== undefined) out.consumptionRules = cfg.consumptionRules;
  return out;
}

function readConsequenceLimits(game) {
  const cfg = game?.worldPorts?.worldConsequences;
  if (!cfg || typeof cfg !== 'object') return {};
  const out = {};
  if (cfg.maxRecords !== undefined) out.maxRecords = cfg.maxRecords;
  if (cfg.maxPending !== undefined) out.maxPending = cfg.maxPending;
  return out;
}

function checkRegionsAndCrossWorld(snap) {
  const { worldId, regions, rows, pendingCommitted } = snap;
  if (!isNonEmptyTrimmed(worldId)) return fail('invalid_world_id');

  const seenEncoded = new Set();
  const regionKeys = Object.keys(regions);
  for (let i = 0; i < regionKeys.length; i += 1) {
    const rawKey = regionKeys[i];
    const parsedRegion = regionSubjectKey(rawKey, worldId);
    if (parsedRegion.ok === false) return parsedRegion;
    if (seenEncoded.has(parsedRegion.encoded)) return fail('duplicate_region_key');
    seenEncoded.add(parsedRegion.encoded);

    const targets = regions[rawKey];
    for (let j = 0; j < targets.length; j += 1) {
      const embedded = subjectRegionKey(targets[j], worldId);
      if (embedded === null) continue;
      if (embedded.ok === false) return embedded;
      if (embedded.encoded !== parsedRegion.encoded) return fail('region_mismatch');
    }
  }

  for (let i = 0; i < rows.length; i += 1) {
    const src = rows[i]?.sourceKey;
    if (typeof src === 'string' && src.length >= 7 && src[0] === '[' && src[src.length - 1] === ']') {
      const parsedSrc = subjectRegionKey(src, worldId);
      if (parsedSrc?.ok === false && parsedSrc.reason === 'cross_world_identity') {
        return parsedSrc;
      }
    }
  }

  for (let i = 0; i < pendingCommitted.length; i += 1) {
    const fact = pendingCommitted[i]?.fact;
    if (!fact || typeof fact !== 'object') return fail('invalid_pending_committed');
    if (fact.sourceKey !== null) {
      const src = subjectRegionKey(fact.sourceKey, worldId);
      if (src?.ok === false) return src;
    }
    if (fact.targetKey !== null) {
      const tgt = subjectRegionKey(fact.targetKey, worldId);
      if (tgt?.ok === false) return tgt;
    }
    if (fact.payload && hasOwn(fact.payload, 'worldId') && fact.payload.worldId !== worldId) {
      return fail('cross_world_identity');
    }
  }

  return { ok: true };
}

function cloneSnapshotRecord(raw, invalidReason = 'invalid_snapshot') {
  const cloned = cloneFrozenJson(raw, 0, new Set());
  if (isReject(cloned)) return fail(cloned[REJECT_TAG]);
  if (!isPlainRecord(cloned)) return fail(invalidReason);
  return { ok: true, value: cloned };
}

function validateConsequencesPreWorld(cloned, expectedWorldId, limits) {
  let probe;
  try {
    probe = createConsequences({
      ...(isNonEmptyTrimmed(expectedWorldId) ? { worldId: expectedWorldId } : {}),
      ...limits,
    });
  } catch {
    return fail('invalid_limits');
  }
  try {
    const staged = probe.prepare(cloned);
    if (!staged || staged.ok === false) {
      return fail(staged?.reason || 'invalid_snapshot');
    }
    return { ok: true };
  } finally {
    probe.dispose();
  }
}

function safeRollback(staged) {
  if (!staged || typeof staged.rollback !== 'function') return;
  try {
    staged.rollback();
  } catch {
    // Release staged closures even if rollback rejects after a failed apply.
  }
}

function safeReadConsequencesWorldId(live) {
  try {
    const snap = live.snapshot();
    return isNonEmptyTrimmed(snap?.worldId) ? snap.worldId : null;
  } catch {
    return null;
  }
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

function setOrDelete(target, key, existed, value) {
  if (existed) target[key] = value;
  else delete target[key];
}

function isWrapperCtx(ctx, game) {
  return ctx !== null && typeof ctx === 'object' && ctx !== game;
}

function recordCtxWorldId(ctx, game, worldId) {
  if (isWrapperCtx(ctx, game) && isNonEmptyTrimmed(worldId) && !isNonEmptyTrimmed(ctx.worldId)) {
    ctx.worldId = worldId;
  }
}

function stagePendingSlot(game, slotKey, nextValue, ctx, staleLiveKey, staleLive, disposeCtxKey) {
  const trackDispose = isWrapperCtx(ctx, game) && Boolean(disposeCtxKey);
  let hadPending = false;
  let prevPending;
  let hadLive = false;
  let prevLive;
  let applied = false;

  function apply() {
    if (applied) return fail('invalid_prepare_state');
    hadPending = hasOwn(game, slotKey);
    prevPending = game[slotKey];
    game[slotKey] = nextValue;
    if (staleLive !== null) {
      hadLive = hasOwn(game, staleLiveKey);
      prevLive = game[staleLiveKey];
      game[staleLiveKey] = null;
      if (trackDispose) {
        ctx[disposeCtxKey] = staleLive;
      }
    }
    applied = true;
    return Object.freeze({ ok: true });
  }

  function rollback() {
    if (!applied) return Object.freeze({ ok: true });
    setOrDelete(game, slotKey, hadPending, prevPending);
    if (staleLive !== null) {
      setOrDelete(game, staleLiveKey, hadLive, prevLive);
      if (trackDispose && ctx[disposeCtxKey] === staleLive) {
        delete ctx[disposeCtxKey];
      }
    }
    prevPending = undefined;
    prevLive = undefined;
    applied = false;
    return Object.freeze({ ok: true });
  }

  return Object.freeze({ apply, rollback });
}

function wrapLiveTransaction(game, slotKey, staged) {
  let hadPending = false;
  let prevPending;
  let applied = false;

  function apply() {
    if (applied) return fail('invalid_prepare_state');
    const res = staged.apply();
    if (res === false || res?.ok === false) {
      return res === false ? fail('slice_rejected') : res;
    }
    hadPending = hasOwn(game, slotKey);
    prevPending = game[slotKey];
    game[slotKey] = null;
    applied = true;
    return Object.freeze({ ok: true });
  }

  function rollback() {
    if (!applied) {
      safeRollback(staged);
      return Object.freeze({ ok: true });
    }
    setOrDelete(game, slotKey, hadPending, prevPending);
    prevPending = undefined;
    applied = false;
    return staged.rollback();
  }

  return Object.freeze({ apply, rollback });
}

/**
 * Inspects a raw `tier0Services` bag passed to `restoreServices` before
 * `JSON.stringify` runs so getters, dangerous keys, non-finite numbers, and
 * non-plain shapes on `worldSystems` or `worldConsequences` are rejected
 * without executing accessors or mutating live session state.
 *
 * @param {unknown} data
 */
export function assertSafeWorldSlices(data) {
  if (!isPlainRecord(data)) {
    throw new Error('Session restore rejected invalid_session_bag');
  }
  for (const field of ['worldSystems', 'worldConsequences']) {
    if (!hasOwn(data, field)) continue;
    const desc = Object.getOwnPropertyDescriptor(data, field);
    if (!desc || !desc.enumerable) {
      throw new Error('Session restore rejected non_enumerable_property');
    }
    if (!hasOwn(desc, 'value')) {
      throw new Error('Session restore rejected accessor_property');
    }
    if (desc.value === undefined || desc.value === null) continue;
    const cloned = cloneFrozenJson(desc.value, 0, new Set());
    if (isReject(cloned)) {
      throw new Error('Session restore rejected ' + cloned[REJECT_TAG]);
    }
    if (!isPlainRecord(cloned)) {
      throw new Error('Session restore rejected invalid_snapshot');
    }
  }
}

/**
 * Builds the `SessionSnapshots` slice definition for `WorldSystems` at
 * `extensions.tier0Services.worldSystems` (legacy alias `tier0Services.worldSystems`).
 */
export function createWorldSystemsSlice() {
  function read(ctx) {
    const game = resolveGame(ctx);
    const live = getLiveWorldSystems(game);
    if (live) {
      const snap = live.snapshot();
      if (snap?.ok === false) {
        throw new Error(snap.reason || 'world_systems_snapshot_failed');
      }
      return snap;
    }
    if (game?.pendingWorldSystems !== undefined && game.pendingWorldSystems !== null) {
      const checked = cloneSnapshotRecord(game.pendingWorldSystems);
      if (!checked.ok) throw new Error(checked.reason);
      return checked.value;
    }
    return null;
  }

  function prepare(value, ctx) {
    const game = resolveGame(ctx);
    if (!game) return fail('invalid_game');
    const live = getLiveWorldSystems(game);
    const activeWorldId = readActiveWorldId(game);
    const disposedLive =
      game.worldSystems && typeof game.worldSystems === 'object' && game.worldSystems.disposed === true
        ? game.worldSystems
        : null;

    if (value === null) {
      if (live) {
        const wrongWorld = activeWorldId !== null && live.worldId !== activeWorldId;
        if (live.authority === 'guest' || wrongWorld) {
          return stagePendingSlot(game, 'pendingWorldSystems', null, ctx, 'worldSystems', live, 'disposeWorldSystems');
        }
        const staged = live.prepare(emptyWorldSystemsSnapshot(live.worldId));
        if (!staged || staged.ok === false) return staged ?? fail('invalid_world_systems');
        return wrapLiveTransaction(game, 'pendingWorldSystems', staged);
      }
      return stagePendingSlot(game, 'pendingWorldSystems', null, ctx, 'worldSystems', disposedLive, null);
    }

    const clonedRes = cloneSnapshotRecord(value);
    if (!clonedRes.ok) return clonedRes;
    const snap = clonedRes.value;
    if (snap.version !== WORLD_SYSTEMS_VERSION) return fail('unsupported_version');

    const liveConsWorldId = isWorldConsequencesLike(game.worldConsequences)
      ? safeReadConsequencesWorldId(game.worldConsequences)
      : null;
    const expected = resolveExpectedWorldId(activeWorldId, live?.worldId ?? liveConsWorldId, ctx?.worldId);
    if (!expected.ok) return expected;
    if (expected.worldId !== null && snap.worldId !== expected.worldId) {
      return fail('cross_world_identity');
    }

    const useLive =
      live !== null &&
      live.worldId === snap.worldId &&
      (activeWorldId === null || live.worldId === activeWorldId);

    if (useLive) {
      const staged = live.prepare(snap);
      if (!staged || staged.ok === false) return staged ?? fail('invalid_world_systems');
      const regionCheck = checkRegionsAndCrossWorld(snap);
      if (!regionCheck.ok) {
        safeRollback(staged);
        return regionCheck;
      }
      recordCtxWorldId(ctx, game, snap.worldId);
      return wrapLiveTransaction(game, 'pendingWorldSystems', staged);
    }

    const validated = validateWorldSystemsSnapshot(snap, {
      ...readValidationOptions(game),
      ...(expected.worldId !== null ? { worldId: expected.worldId } : {}),
    });
    if (!validated.ok) return validated;

    const regionCheck = checkRegionsAndCrossWorld(snap);
    if (!regionCheck.ok) return regionCheck;

    recordCtxWorldId(ctx, game, snap.worldId);
    const stale = live ?? disposedLive;
    return stagePendingSlot(
      game,
      'pendingWorldSystems',
      snap,
      ctx,
      'worldSystems',
      stale,
      live ? 'disposeWorldSystems' : null
    );
  }

  return Object.freeze({
    key: WORLD_SYSTEMS_KEY,
    aliases: [WORLD_SYSTEMS_ALIAS],
    version: WORLD_SYSTEMS_VERSION,
    read,
    prepare,
  });
}

/**
 * Builds the `SessionSnapshots` slice definition for `WorldConsequences` at
 * `extensions.tier0Services.worldConsequences` (legacy alias `tier0Services.worldConsequences`).
 */
export function createWorldConsequencesSlice() {
  function read(ctx) {
    const game = resolveGame(ctx);
    if (isWorldConsequencesLike(game?.worldConsequences)) {
      const snap = game.worldConsequences.snapshot();
      if (snap?.ok === false) {
        throw new Error(snap.reason || 'world_consequences_snapshot_failed');
      }
      return snap;
    }
    if (game?.pendingWorldConsequences !== undefined && game.pendingWorldConsequences !== null) {
      const checked = cloneSnapshotRecord(game.pendingWorldConsequences);
      if (!checked.ok) throw new Error(checked.reason);
      return checked.value;
    }
    return null;
  }

  function prepare(value, ctx) {
    const game = resolveGame(ctx);
    if (!game) return fail('invalid_game');
    const live = isWorldConsequencesLike(game.worldConsequences) ? game.worldConsequences : null;
    const liveWorldId = live ? safeReadConsequencesWorldId(live) : null;
    const activeWorldId = readActiveWorldId(game);
    const liveSystemsWorldId = getLiveWorldSystems(game)?.worldId ?? null;

    if (value === null) {
      if (live) {
        const wrongWorld = activeWorldId !== null && liveWorldId !== null && liveWorldId !== activeWorldId;
        if (wrongWorld) {
          return stagePendingSlot(
            game,
            'pendingWorldConsequences',
            null,
            ctx,
            'worldConsequences',
            live,
            'disposeWorldConsequences'
          );
        }
        const staged = live.prepare(emptyWorldConsequencesSnapshot(liveWorldId ?? activeWorldId));
        if (staged?.ok === false) {
          if (staged.reason === 'disposed') {
            return stagePendingSlot(game, 'pendingWorldConsequences', null, ctx, 'worldConsequences', live, null);
          }
          return staged;
        }
        return wrapLiveTransaction(game, 'pendingWorldConsequences', staged);
      }
      return stagePendingSlot(game, 'pendingWorldConsequences', null, ctx, 'worldConsequences', null, null);
    }

    const clonedRes = cloneSnapshotRecord(value);
    if (!clonedRes.ok) return clonedRes;
    const snap = clonedRes.value;
    if (snap.version !== WORLD_CONSEQUENCES_VERSION) return fail('unsupported_version');

    const expected = resolveExpectedWorldId(activeWorldId, liveWorldId ?? liveSystemsWorldId, ctx?.worldId);
    if (!expected.ok) return expected;
    if (expected.worldId !== null && snap.worldId !== null && snap.worldId !== expected.worldId) {
      return fail('cross_world_identity');
    }

    const liveWrongWorld = activeWorldId !== null && liveWorldId !== null && liveWorldId !== activeWorldId;
    if (live && !liveWrongWorld) {
      const staged = live.prepare(snap);
      if (staged?.ok === false) {
        if (staged.reason !== 'disposed') return staged;
        const validated = validateConsequencesPreWorld(snap, expected.worldId, readConsequenceLimits(game));
        if (!validated.ok) return validated;
        recordCtxWorldId(ctx, game, snap.worldId);
        return stagePendingSlot(game, 'pendingWorldConsequences', snap, ctx, 'worldConsequences', live, null);
      }
      recordCtxWorldId(ctx, game, snap.worldId);
      return wrapLiveTransaction(game, 'pendingWorldConsequences', staged);
    }

    const validated = validateConsequencesPreWorld(snap, expected.worldId, readConsequenceLimits(game));
    if (!validated.ok) return validated;
    recordCtxWorldId(ctx, game, snap.worldId);
    return stagePendingSlot(
      game,
      'pendingWorldConsequences',
      snap,
      ctx,
      'worldConsequences',
      liveWrongWorld ? live : null,
      liveWrongWorld ? 'disposeWorldConsequences' : null
    );
  }

  return Object.freeze({
    key: WORLD_CONSEQUENCES_KEY,
    aliases: [WORLD_CONSEQUENCES_ALIAS],
    version: WORLD_CONSEQUENCES_VERSION,
    read,
    prepare,
  });
}

/**
 * Attaches a live `WorldSystems` instance to `game` and applies any staged
 * `game.pendingWorldSystems` snapshot at most once. Passing `null`/`undefined`
 * detaches and disposes the active instance and clears `game.pendingWorldSystems`.
 *
 * On switch, the previous instance is disposed only after the replacement
 * instance succeeds. On failure, any staged prepare transaction is rolled back
 * and released while leaving `game.worldSystems`, `game.pendingWorldSystems`,
 * and `systems` in their prior states.
 *
 * @param {object} game
 * @param {object | null | undefined} systems
 */
export function attachWorldSystems(game, systems) {
  if (game === null || typeof game !== 'object') return fail('invalid_game');

  if (systems === null || systems === undefined) {
    const prev = game.worldSystems;
    game.worldSystems = null;
    game.pendingWorldSystems = null;
    if (prev && typeof prev.dispose === 'function' && prev.disposed !== true) {
      prev.dispose();
    }
    return Object.freeze({ ok: true, applied: false, systems: null });
  }

  if (!isWorldSystemsLike(systems)) return fail('invalid_world_systems');
  if (systems.disposed === true) {
    if (game.worldSystems === systems) game.worldSystems = null;
    return fail('disposed');
  }

  const activeWorldId = readActiveWorldId(game);
  if (activeWorldId !== null && systems.worldId !== activeWorldId) {
    return fail('cross_world_identity');
  }

  const pending = game.pendingWorldSystems;
  let applied = false;
  if (pending !== undefined && pending !== null) {
    const clonedRes = cloneSnapshotRecord(pending);
    if (!clonedRes.ok) return clonedRes;
    const snap = clonedRes.value;
    if (snap.version !== WORLD_SYSTEMS_VERSION) return fail('unsupported_version');
    if (snap.worldId !== systems.worldId) return fail('cross_world_identity');

    const staged = systems.prepare(snap);
    if (!staged || staged.ok === false) return staged ?? fail('invalid_world_systems');

    const regionCheck = checkRegionsAndCrossWorld(snap);
    if (!regionCheck.ok) {
      safeRollback(staged);
      return regionCheck;
    }

    let applyRes;
    try {
      applyRes = staged.apply();
    } catch (error) {
      safeRollback(staged);
      return fail(error?.message || 'apply_failed');
    }
    if (applyRes === false || applyRes?.ok === false) {
      safeRollback(staged);
      return fail(applyRes?.reason || 'apply_failed');
    }
    applied = true;
  }

  const prev = game.worldSystems;
  game.worldSystems = systems;
  game.pendingWorldSystems = null;
  if (prev && prev !== systems && typeof prev.dispose === 'function' && prev.disposed !== true) {
    prev.dispose();
  }
  return Object.freeze({ ok: true, applied, systems });
}

/**
 * Attaches a live `WorldConsequences` instance to `game` and applies any staged
 * `game.pendingWorldConsequences` snapshot at most once. Passing `null`/`undefined`
 * detaches and disposes the active instance and clears `game.pendingWorldConsequences`.
 *
 * @param {object} game
 * @param {object | null | undefined} consequences
 */
export function attachWorldConsequences(game, consequences) {
  if (game === null || typeof game !== 'object') return fail('invalid_game');

  if (consequences === null || consequences === undefined) {
    const prev = game.worldConsequences;
    game.worldConsequences = null;
    game.pendingWorldConsequences = null;
    if (prev && typeof prev.dispose === 'function') {
      prev.dispose();
    }
    return Object.freeze({ ok: true, applied: false, consequences: null });
  }

  if (!isWorldConsequencesLike(consequences)) return fail('invalid_world_consequences');
  if (consequences.disposed === true) {
    if (game.worldConsequences === consequences) game.worldConsequences = null;
    return fail('disposed');
  }

  const activeWorldId = readActiveWorldId(game) ?? getLiveWorldSystems(game)?.worldId ?? null;
  const targetWorldId = safeReadConsequencesWorldId(consequences);
  if (activeWorldId !== null && targetWorldId !== null && targetWorldId !== activeWorldId) {
    return fail('cross_world_identity');
  }

  const pending = game.pendingWorldConsequences;
  let applied = false;
  if (pending !== undefined && pending !== null) {
    const clonedRes = cloneSnapshotRecord(pending);
    if (!clonedRes.ok) return clonedRes;
    const snap = clonedRes.value;
    if (snap.version !== WORLD_CONSEQUENCES_VERSION) return fail('unsupported_version');
    const expectedWorldId = activeWorldId ?? targetWorldId;
    if (expectedWorldId !== null && snap.worldId !== null && snap.worldId !== expectedWorldId) {
      return fail('cross_world_identity');
    }

    const staged = consequences.prepare(snap);
    if (!staged || staged.ok === false) return staged ?? fail('invalid_world_consequences');

    let applyRes;
    try {
      applyRes = staged.apply();
    } catch (error) {
      safeRollback(staged);
      return fail(error?.message || 'apply_failed');
    }
    if (applyRes === false || applyRes?.ok === false) {
      safeRollback(staged);
      return fail(applyRes?.reason || 'apply_failed');
    }
    applied = true;
  }

  const prev = game.worldConsequences;
  game.worldConsequences = consequences;
  game.pendingWorldConsequences = null;
  if (prev && prev !== consequences && typeof prev.dispose === 'function') {
    prev.dispose();
  }
  return Object.freeze({ ok: true, applied, consequences });
}
