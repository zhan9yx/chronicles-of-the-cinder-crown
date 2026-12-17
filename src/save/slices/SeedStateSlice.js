/**
 * @file src/save/slices/SeedStateSlice.js
 * Transactional `SessionSnapshots` slice definition, descriptor-safe raw-bag
 * guard, canonical profile digest, and deferred attach/detach lifecycle helper
 * for `seedState` (docs/TURN20_SEED_AND_NPC_AI_PLAN.md section 3.6).
 *
 * Persisted paths (matching `SessionServices` V20 / legacy conventions):
 * - `extensions.tier0Services.seedState` (alias `tier0Services.seedState`)
 * - Version: `1`
 * - Exact persisted shape (omitted completely when there is no delta):
 *   `{ version, worldId, generatorVersion, profileDigest, regions }`
 *
 * Exports and production consumers:
 * - `assertSafeSeedState`: `src/app/SessionServices.js` (`WP-20T`)
 * - `createSeedStateSlice`: `src/app/SessionServices.js` (`WP-20T`)
 * - `attachSeedSession`: `src/app/SessionServices.js` (`WP-20T` -> `WP-20U`)
 * - `computeSeedProfileDigest`: `src/app/SeedSession.js` (`WP-20T`)
 * - `validateSeedStateSnapshot`: `src/app/SeedSession.js` (`WP-20T`)
 *
 * Guarantees:
 * - Zero mutable module state, zero clocks, zero RNG, zero DOM/Three.js/network
 *   imports, and zero mutation of caller inputs.
 * - Own enumerable data descriptors only; never invokes getters; rejects
 *   dangerous keys, symbol keys, non-enumerable properties, non-plain objects,
 *   sparse/oversized arrays, non-finite numbers, cycles, unknown keys, missing
 *   fields, invalid digests, duplicate/unsorted/overflowed rows, and cross-world
 *   identities before any slice applies.
 * - Runs `reviewSeed({ mode: 'restore', ... })` before swapping an active session.
 * - Omits `seedState` when there is no delta (returns `undefined` from `read`).
 * - Preserves existing persisted deltas when optional seed flags are disabled.
 */

import { computeDeterministicHash128, parseIdentityId } from '../../core/IdentityIds.js';
import { validateDormantRegions } from '../../domain/world/DormantRegion.js';
import { reviewSeed } from '../../world/generation/WorldCompatibility.js';

const SEED_STATE_KEY = 'extensions.tier0Services.seedState';
const SEED_STATE_ALIAS = 'tier0Services.seedState';
const SEED_STATE_VERSION = 1;
const PROFILE_BASIS_VERSION = 1;

const MAX_JSON_DEPTH = 32;
const MAX_ID_LENGTH = 256;
const HARD_MAX_REGIONS = 4096;

const HEX32_RE = /^[0-9a-f]{32}$/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const REJECT_TAG = Symbol('seed_state_slice_reject');

const SEED_STATE_KEYS = Object.freeze([
  'version',
  'worldId',
  'generatorVersion',
  'profileDigest',
  'regions',
]);
const SEED_STATE_KEY_SET = new Set(SEED_STATE_KEYS);

const VALIDATE_OPTIONS_KEYS = new Set([
  'worldId',
  'generatorVersion',
  'supportedGeneratorVersions',
  'expectedProfileDigest',
  'maxRegions',
  'requireSorted',
]);

const PROFILE_BASIS_KEYS = new Set([
  'generatorVersion',
  'hubTopologyVersion',
  'locationVersion',
  'layoutVersion',
  'plantProfileVersion',
  'rarityPlanVersion',
  'worldMode',
  'presetId',
  'rulesetId',
  'rulesetHash',
  'gameplayManifestHash',
  'requirements',
  'profile',
]);

const WORLD_BASIS_AXIS_FIELDS = Object.freeze([
  'generatorVersion',
  'hubTopologyVersion',
  'locationVersion',
  'layoutVersion',
  'plantProfileVersion',
  'rarityPlanVersion',
]);

const WORLD_RESTORE_STRING_FIELDS = Object.freeze([
  'worldSeed',
  'seed',
  'worldMode',
  'worldPresetId',
  'officialPresetId',
  'presetId',
  'rarityPresetId',
  'rulesetId',
  'rulesetHash',
  'gameplayManifestHash',
  'visualManifestHash',
]);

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
  !CONTROL_CHAR_RE.test(v);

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

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isReject(value) {
  return value !== null && typeof value === 'object' && hasOwn(value, REJECT_TAG);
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

function readOwnData(obj, key) {
  if (obj === null || typeof obj !== 'object') return { ok: true, found: false, value: undefined };
  if (DANGEROUS_KEYS.has(key)) return { ok: false, reason: 'dangerous_property' };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
  if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
  return { ok: true, found: true, value: desc.value };
}

function readAllowedShallow(value, allowed, invalidReason) {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  if (keys.length > 64) return fail(invalidReason);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!allowed.has(k)) return fail('unknown_field');
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function isValidWorldId(value) {
  if (!isNonEmptyTrimmed(value, MAX_ID_LENGTH)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'world';
}

function canonicalizeForHash(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') return value === 0 ? 0 : value;
  if (Array.isArray(value)) return value.map(canonicalizeForHash);
  const keys = Object.keys(value).sort(compareCodePoint);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (value[k] !== undefined) out[k] = canonicalizeForHash(value[k]);
  }
  return out;
}

function normalizeRequiredCapabilities(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: [] };
  if (!isDensePlainArray(raw)) return fail('invalid_requirements');
  const rows = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isPlainRecord(item)) return fail('invalid_requirement');
    const optD = readOwnData(item, 'optional');
    if (!optD.ok) return fail(optD.reason);
    if (optD.value === true) continue;
    const kindD = readOwnData(item, 'kind');
    if (!kindD.ok) return fail(kindD.reason);
    if (kindD.value === 'cosmetic') continue;
    const idD = readOwnData(item, 'id');
    if (!idD.ok) return fail(idD.reason);
    if (!isNonEmptyTrimmed(idD.value, 128)) return fail('invalid_requirement');
    const verD = readOwnData(item, 'version');
    if (!verD.ok) return fail(verD.reason);
    const digD = readOwnData(item, 'digest');
    if (!digD.ok) return fail(digD.reason);
    const entry = { id: idD.value };
    if (verD.found && verD.value !== undefined) {
      if (!isPosSafeInt(verD.value) && !isNonEmptyTrimmed(verD.value, 128)) {
        return fail('invalid_requirement');
      }
      entry.version = verD.value;
    }
    if (digD.found && digD.value !== undefined) {
      if (!isNonEmptyTrimmed(digD.value, MAX_ID_LENGTH)) return fail('invalid_requirement');
      entry.digest = digD.value;
    }
    rows.push(entry);
  }
  rows.sort((a, b) => compareCodePoint(a.id, b.id));
  return { ok: true, value: rows };
}

/**
 * Computes a deterministic 32-character lowercase hex profile digest over the
 * immutable world/version/profile basis (excluding runtime toggles such as
 * `dormant`, `residents`, `ecology`, `tactics`, `trace`, `dialogue`, and
 * `delegatedTurnIds`, as well as world secrets like `worldSeed`).
 *
 * Returns frozen `{ ok: true, digest }` or frozen `{ ok: false, reason }`.
 *
 * @param {object} basis
 */
export function computeSeedProfileDigest(basis) {
  const checked = readAllowedShallow(basis, PROFILE_BASIS_KEYS, 'invalid_profile_basis');
  if (!checked.ok) return checked;
  const rec = checked.value;
  if (!hasOwn(rec, 'generatorVersion') || !isPosSafeInt(rec.generatorVersion)) {
    return fail('invalid_generator_version');
  }
  const payload = { version: PROFILE_BASIS_VERSION };
  for (let i = 0; i < WORLD_BASIS_AXIS_FIELDS.length; i += 1) {
    const field = WORLD_BASIS_AXIS_FIELDS[i];
    if (!hasOwn(rec, field) || rec[field] === undefined || rec[field] === null) continue;
    if (!isPosSafeInt(rec[field])) return fail('invalid_profile_basis');
    payload[field] = rec[field];
  }
  for (const field of ['worldMode', 'presetId', 'rulesetId', 'rulesetHash', 'gameplayManifestHash']) {
    if (!hasOwn(rec, field) || rec[field] === undefined || rec[field] === null) continue;
    if (!isNonEmptyTrimmed(rec[field], MAX_ID_LENGTH)) return fail('invalid_profile_basis');
    payload[field] = rec[field];
  }
  if (hasOwn(rec, 'requirements') && rec.requirements !== undefined && rec.requirements !== null) {
    const reqs = normalizeRequiredCapabilities(rec.requirements);
    if (!reqs.ok) return reqs;
    if (reqs.value.length > 0) payload.requirements = reqs.value;
  }
  if (hasOwn(rec, 'profile') && rec.profile !== undefined && rec.profile !== null) {
    const clonedProfile = cloneFrozenJson(rec.profile, 0, new Set());
    if (isReject(clonedProfile)) return fail(clonedProfile[REJECT_TAG]);
    if (!isPlainRecord(clonedProfile)) return fail('invalid_profile');
    payload.profile = clonedProfile;
  }
  const digest = computeDeterministicHash128(JSON.stringify(canonicalizeForHash(payload)));
  return Object.freeze({ ok: true, digest });
}

/**
 * Validates a `seedState` snapshot against the exact version-1 contract
 * `{ version, worldId, generatorVersion, profileDigest, regions }` and
 * validates `regions` via `DormantRegion.validateDormantRegions`.
 *
 * Returns frozen `{ ok: true, value }` or frozen `{ ok: false, reason, index? }`.
 *
 * @param {unknown} raw
 * @param {object} [options]
 */
export function validateSeedStateSnapshot(raw, options = {}) {
  const optChecked = readAllowedShallow(options, VALIDATE_OPTIONS_KEYS, 'invalid_options');
  if (!optChecked.ok) return optChecked;
  const opt = optChecked.value;

  let expectedWorldId;
  if (hasOwn(opt, 'worldId') && opt.worldId !== undefined) {
    if (!isValidWorldId(opt.worldId)) return fail('invalid_world_id');
    expectedWorldId = opt.worldId;
  }
  let expectedGenVersion;
  if (hasOwn(opt, 'generatorVersion') && opt.generatorVersion !== undefined) {
    if (!isPosSafeInt(opt.generatorVersion)) return fail('invalid_options');
    expectedGenVersion = opt.generatorVersion;
  }
  let supportedGenVersions = null;
  if (hasOwn(opt, 'supportedGeneratorVersions') && opt.supportedGeneratorVersions !== undefined) {
    if (!isDensePlainArray(opt.supportedGeneratorVersions) || opt.supportedGeneratorVersions.length === 0) {
      return fail('invalid_options');
    }
    supportedGenVersions = new Set();
    for (let i = 0; i < opt.supportedGeneratorVersions.length; i += 1) {
      if (!isPosSafeInt(opt.supportedGeneratorVersions[i])) return fail('invalid_options');
      supportedGenVersions.add(opt.supportedGeneratorVersions[i]);
    }
  }
  let expectedProfileDigest = null;
  if (hasOwn(opt, 'expectedProfileDigest') && opt.expectedProfileDigest !== undefined && opt.expectedProfileDigest !== null) {
    if (typeof opt.expectedProfileDigest !== 'string' || !HEX32_RE.test(opt.expectedProfileDigest)) {
      return fail('invalid_profile_digest');
    }
    expectedProfileDigest = opt.expectedProfileDigest;
  }
  let maxRegions;
  if (hasOwn(opt, 'maxRegions') && opt.maxRegions !== undefined) {
    if (!isNonNegSafeInt(opt.maxRegions) || opt.maxRegions > HARD_MAX_REGIONS) {
      return fail('invalid_options');
    }
    maxRegions = opt.maxRegions === 0 ? 0 : opt.maxRegions;
  }
  const requireSorted = opt.requireSorted !== false;
  if (hasOwn(opt, 'requireSorted') && typeof opt.requireSorted !== 'boolean') {
    return fail('invalid_options');
  }

  const cloned = cloneFrozenJson(raw, 0, new Set());
  if (isReject(cloned)) return fail(cloned[REJECT_TAG]);
  if (!isPlainRecord(cloned)) return fail('invalid_seed_state');

  const keys = Object.keys(cloned);
  for (let i = 0; i < keys.length; i += 1) {
    if (!SEED_STATE_KEY_SET.has(keys[i])) return fail('unknown_field');
  }
  if (!hasOwn(cloned, 'version')) return fail('invalid_version');
  if (!isSafeInt(cloned.version)) return fail('invalid_version');
  if (cloned.version < SEED_STATE_VERSION) return fail('stale_version');
  if (cloned.version > SEED_STATE_VERSION) return fail('unsupported_version');

  if (!hasOwn(cloned, 'worldId') || !isValidWorldId(cloned.worldId)) {
    return fail('invalid_world_id');
  }
  if (expectedWorldId !== undefined && cloned.worldId !== expectedWorldId) {
    return fail('cross_world_identity');
  }

  if (!hasOwn(cloned, 'generatorVersion') || !isPosSafeInt(cloned.generatorVersion)) {
    return fail('invalid_generator_version');
  }
  if (expectedGenVersion !== undefined) {
    if (cloned.generatorVersion < expectedGenVersion) return fail('stale_generator_version');
    if (cloned.generatorVersion > expectedGenVersion) return fail('unsupported_generator_version');
  }
  if (supportedGenVersions && !supportedGenVersions.has(cloned.generatorVersion)) {
    return fail('unsupported_generator_version');
  }

  if (
    !hasOwn(cloned, 'profileDigest') ||
    typeof cloned.profileDigest !== 'string' ||
    !HEX32_RE.test(cloned.profileDigest)
  ) {
    return fail('invalid_profile_digest');
  }
  if (expectedProfileDigest !== null && cloned.profileDigest !== expectedProfileDigest) {
    return fail('profile_digest_mismatch');
  }

  if (!hasOwn(cloned, 'regions')) return fail('invalid_regions');
  const regOpts = {
    worldId: cloned.worldId,
    generatorVersion: cloned.generatorVersion,
    requireSorted,
  };
  if (maxRegions !== undefined) regOpts.maxRegions = maxRegions;
  const regRes = validateDormantRegions(cloned.regions, regOpts);
  if (!regRes.ok) return regRes;

  return Object.freeze({
    ok: true,
    value: Object.freeze({
      version: SEED_STATE_VERSION,
      worldId: cloned.worldId,
      generatorVersion: cloned.generatorVersion,
      profileDigest: cloned.profileDigest,
      regions: regRes.regions,
    }),
  });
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
  if (budget && typeof budget === 'object') {
    const bw = budget.worldId;
    if (isNonEmptyTrimmed(bw)) return bw;
  }
  return null;
}

function readSiblingWorldId(game) {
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

function isSeedSessionLike(value) {
  return Boolean(
    value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof value.snapshot === 'function' &&
      typeof value.prepare === 'function' &&
      typeof value.dispose === 'function' &&
      isValidWorldId(value.worldId) &&
      isPosSafeInt(value.generatorVersion) &&
      typeof value.profileDigest === 'string' &&
      HEX32_RE.test(value.profileDigest)
  );
}

function getLiveSeedSession(game) {
  const live = game?.seedSession;
  if (!isSeedSessionLike(live) || live.disposed === true) return null;
  return live;
}

function readSeedPortConfig(game) {
  const portsD = readOwnData(game, 'worldPorts');
  if (!portsD.ok) return portsD;
  if (!portsD.found || portsD.value === undefined || portsD.value === null) {
    return { ok: true, value: null };
  }
  if (typeof portsD.value !== 'object' || Array.isArray(portsD.value)) {
    return fail('invalid_world_ports');
  }
  const seedD = readOwnData(portsD.value, 'seed');
  if (!seedD.ok) return seedD;
  if (!seedD.found || seedD.value === undefined || seedD.value === null) {
    return { ok: true, value: null };
  }
  if (!isPlainRecord(seedD.value)) return fail('invalid_seed_config');
  return { ok: true, value: seedD.value };
}

function readMaxRegions(game, live, sliceOptions) {
  if (sliceOptions && hasOwn(sliceOptions, 'maxRegions') && sliceOptions.maxRegions !== undefined) {
    if (!isNonNegSafeInt(sliceOptions.maxRegions) || sliceOptions.maxRegions > HARD_MAX_REGIONS) {
      return fail('invalid_options');
    }
    return { ok: true, value: sliceOptions.maxRegions === 0 ? 0 : sliceOptions.maxRegions };
  }
  if (live && isNonNegSafeInt(live.maxRegions) && live.maxRegions <= HARD_MAX_REGIONS) {
    return { ok: true, value: live.maxRegions === 0 ? 0 : live.maxRegions };
  }
  const seedCfg = readSeedPortConfig(game);
  if (!seedCfg.ok) return seedCfg;
  if (seedCfg.value) {
    const capD = readOwnData(seedCfg.value, 'maxRegions');
    if (!capD.ok) return fail(capD.reason);
    if (capD.found && capD.value !== undefined) {
      if (!isNonNegSafeInt(capD.value) || capD.value > HARD_MAX_REGIONS) {
        return fail('invalid_options');
      }
      return { ok: true, value: capD.value === 0 ? 0 : capD.value };
    }
  }
  return { ok: true, value: undefined };
}

function readGameWorldForRestore(game, targetWorldId) {
  if (!game || typeof game !== 'object') return null;
  const out = {};
  let matched = false;
  const candidates = [
    { owner: game.activeWorldInstance, src: game.activeWorldInstance?.generation },
    { owner: game.worldInstance, src: game.worldInstance?.generation },
    { owner: game.worldDescriptor, src: game.worldDescriptor },
  ];
  for (let i = 0; i < candidates.length; i += 1) {
    const { owner, src } = candidates[i];
    if (!isPlainRecord(src)) continue;
    const ownerWorldD = owner && typeof owner === 'object' ? readOwnData(owner, 'worldId') : { ok: true, found: false };
    if (!ownerWorldD.ok) return { [REJECT_TAG]: ownerWorldD.reason };
    if (ownerWorldD.found && isNonEmptyTrimmed(ownerWorldD.value) && ownerWorldD.value !== targetWorldId) {
      continue;
    }
    const srcWorldD = readOwnData(src, 'worldId');
    if (!srcWorldD.ok) return { [REJECT_TAG]: srcWorldD.reason };
    if (srcWorldD.found && isNonEmptyTrimmed(srcWorldD.value) && srcWorldD.value !== targetWorldId) {
      continue;
    }
    matched = true;
    for (let j = 0; j < WORLD_BASIS_AXIS_FIELDS.length; j += 1) {
      const f = WORLD_BASIS_AXIS_FIELDS[j];
      if (f === 'generatorVersion' || hasOwn(out, f)) continue;
      const d = readOwnData(src, f);
      if (!d.ok) return { [REJECT_TAG]: d.reason };
      if (d.found && isPosSafeInt(d.value)) out[f] = d.value;
    }
    for (let j = 0; j < WORLD_RESTORE_STRING_FIELDS.length; j += 1) {
      const f = WORLD_RESTORE_STRING_FIELDS[j];
      if (hasOwn(out, f)) continue;
      const d = readOwnData(src, f);
      if (!d.ok) return { [REJECT_TAG]: d.reason };
      if (d.found && isNonEmptyTrimmed(d.value, MAX_ID_LENGTH)) out[f] = d.value;
    }
  }
  return matched ? out : null;
}

function withGeneratorVersion(worldObj, genVer) {
  const copy = { ...worldObj, generatorVersion: genVer };
  for (const nestedKey of ['generation', 'worldDescriptor', 'world']) {
    if (!hasOwn(copy, nestedKey) || !isPlainRecord(copy[nestedKey])) continue;
    if (hasOwn(copy[nestedKey], 'generatorVersion')) {
      copy[nestedKey] = { ...copy[nestedKey], generatorVersion: genVer };
    }
  }
  return copy;
}

function extractBasisFromWorld(worldObj, genVer) {
  const basis = { generatorVersion: genVer };
  if (!isPlainRecord(worldObj)) return basis;
  const sources = [worldObj];
  for (const nestedKey of ['generation', 'worldDescriptor', 'world']) {
    if (hasOwn(worldObj, nestedKey) && isPlainRecord(worldObj[nestedKey])) {
      sources.push(worldObj[nestedKey]);
    }
  }
  for (let i = 0; i < sources.length; i += 1) {
    const src = sources[i];
    for (let j = 0; j < WORLD_BASIS_AXIS_FIELDS.length; j += 1) {
      const f = WORLD_BASIS_AXIS_FIELDS[j];
      if (f === 'generatorVersion' || hasOwn(basis, f)) continue;
      if (hasOwn(src, f) && isPosSafeInt(src[f])) basis[f] = src[f];
    }
    for (const f of ['worldMode', 'rulesetId', 'rulesetHash', 'gameplayManifestHash']) {
      if (hasOwn(basis, f)) continue;
      if (hasOwn(src, f) && isNonEmptyTrimmed(src[f], MAX_ID_LENGTH)) basis[f] = src[f];
    }
    if (!hasOwn(basis, 'presetId')) {
      for (const alias of ['officialPresetId', 'presetId', 'worldPresetId']) {
        if (hasOwn(src, alias) && isNonEmptyTrimmed(src[alias], MAX_ID_LENGTH)) {
          basis.presetId = src[alias];
          break;
        }
      }
    }
  }
  return basis;
}

function readRestoreReviewInputs(snap, game, live, ctx, seedCfg) {
  const sameWorldLive = live !== null && live.worldId === snap.worldId;
  let baseWorld = null;
  let hasExplicitWorld = false;
  if (isWrapperCtx(ctx, game) && hasOwn(ctx, 'world') && ctx.world !== undefined) {
    const wD = readOwnData(ctx, 'world');
    if (!wD.ok) return fail(wD.reason);
    baseWorld = wD.value;
    hasExplicitWorld = baseWorld !== null && baseWorld !== undefined;
  } else if (sameWorldLive && isPlainRecord(live.world)) {
    baseWorld = live.world;
    hasExplicitWorld = true;
  } else {
    baseWorld = readGameWorldForRestore(game, snap.worldId);
    hasExplicitWorld = baseWorld !== null && !isReject(baseWorld);
  }
  if (isReject(baseWorld)) return fail(baseWorld[REJECT_TAG]);

  let restoreWorld;
  if (baseWorld === null || baseWorld === undefined) {
    restoreWorld = { generatorVersion: snap.generatorVersion };
  } else {
    const clonedW = cloneFrozenJson(baseWorld, 0, new Set());
    if (isReject(clonedW)) return fail(clonedW[REJECT_TAG]);
    if (!isPlainRecord(clonedW)) return fail('invalid_world');
    restoreWorld = withGeneratorVersion(clonedW, snap.generatorVersion);
  }

  let rawSupported;
  if (isWrapperCtx(ctx, game) && hasOwn(ctx, 'supported')) {
    const sD = readOwnData(ctx, 'supported');
    if (!sD.ok) return fail(sD.reason);
    rawSupported = sD.value;
  } else if (live && isPlainRecord(live.supported)) {
    rawSupported = live.supported;
  } else if (seedCfg) {
    const sD = readOwnData(seedCfg, 'supported');
    if (!sD.ok) return fail(sD.reason);
    rawSupported = sD.value;
  }

  let restoreSupported = { includeFeatureRegistryDefaults: true };
  if (rawSupported !== undefined && rawSupported !== null) {
    const clonedS = cloneFrozenJson(rawSupported, 0, new Set());
    if (isReject(clonedS)) return fail(clonedS[REJECT_TAG]);
    if (!isPlainRecord(clonedS)) return fail('invalid_supported');
    restoreSupported = {
      includeFeatureRegistryDefaults: true,
      ...clonedS,
    };
  }

  let rawRequirements;
  if (isWrapperCtx(ctx, game) && hasOwn(ctx, 'requirements')) {
    const rD = readOwnData(ctx, 'requirements');
    if (!rD.ok) return fail(rD.reason);
    rawRequirements = rD.value;
  } else if (live && live.requirements !== undefined) {
    rawRequirements = live.requirements;
  } else if (seedCfg) {
    const rD = readOwnData(seedCfg, 'requirements');
    if (!rD.ok) return fail(rD.reason);
    rawRequirements = rD.value;
  }

  let rawAvailable;
  if (isWrapperCtx(ctx, game) && hasOwn(ctx, 'available')) {
    const aD = readOwnData(ctx, 'available');
    if (!aD.ok) return fail(aD.reason);
    rawAvailable = aD.value;
  } else if (live && live.available !== undefined) {
    rawAvailable = live.available;
  } else if (seedCfg) {
    const aD = readOwnData(seedCfg, 'available');
    if (!aD.ok) return fail(aD.reason);
    rawAvailable = aD.value;
  }

  return {
    ok: true,
    world: restoreWorld,
    hasExplicitWorld,
    supported: restoreSupported,
    requirements: rawRequirements,
    available: rawAvailable,
  };
}

function readExpectedProfileDigest(
  snap,
  activeWorldId,
  live,
  ctx,
  game,
  seedCfg,
  restoreWorld,
  hasExplicitWorld,
  requirements
) {
  const sameLive =
    live !== null &&
    live.worldId === snap.worldId &&
    live.generatorVersion === snap.generatorVersion &&
    (activeWorldId === null || live.worldId === activeWorldId);
  if (sameLive) return { ok: true, digest: live.profileDigest };

  if (isWrapperCtx(ctx, game) && hasOwn(ctx, 'profileDigest')) {
    const dD = readOwnData(ctx, 'profileDigest');
    if (!dD.ok) return fail(dD.reason);
    if (dD.value !== undefined && dD.value !== null) {
      if (typeof dD.value !== 'string' || !HEX32_RE.test(dD.value)) {
        return fail('invalid_profile_digest');
      }
      return { ok: true, digest: dD.value };
    }
  }

  if (seedCfg) {
    const dD = readOwnData(seedCfg, 'profileDigest');
    if (!dD.ok) return fail(dD.reason);
    if (dD.found && dD.value !== undefined && dD.value !== null) {
      if (typeof dD.value !== 'string' || !HEX32_RE.test(dD.value)) {
        return fail('invalid_profile_digest');
      }
      return { ok: true, digest: dD.value };
    }
    const pD = readOwnData(seedCfg, 'profile');
    if (!pD.ok) return fail(pD.reason);
    if (pD.found && pD.value !== undefined && pD.value !== null && hasExplicitWorld) {
      const basis = extractBasisFromWorld(restoreWorld, snap.generatorVersion);
      basis.profile = pD.value;
      if (requirements !== undefined && requirements !== null) basis.requirements = requirements;
      const computed = computeSeedProfileDigest(basis);
      if (!computed.ok) return computed;
      return { ok: true, digest: computed.digest };
    }
  }
  return { ok: true, digest: null };
}

function safeRollback(staged) {
  if (!staged || typeof staged.rollback !== 'function') return;
  try {
    staged.rollback();
  } catch {
    // Release staged closures even if rollback throws after a failed apply.
  }
}

function setOrDelete(target, key, existed, value) {
  if (existed) target[key] = value;
  else delete target[key];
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
      if (trackDispose) ctx[disposeCtxKey] = staleLive;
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

function wrapLiveTransaction(game, slotKey, staged, ctx, commitCtxKey) {
  const trackCommit = isWrapperCtx(ctx, game) && Boolean(commitCtxKey) && typeof staged.commit === 'function';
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
    if (trackCommit) ctx[commitCtxKey] = staged.commit;
    applied = true;
    return Object.freeze({ ok: true });
  }

  function rollback() {
    if (!applied) {
      safeRollback(staged);
      return Object.freeze({ ok: true });
    }
    setOrDelete(game, slotKey, hadPending, prevPending);
    if (trackCommit && ctx[commitCtxKey] === staged.commit) {
      delete ctx[commitCtxKey];
    }
    prevPending = undefined;
    applied = false;
    return staged.rollback();
  }

  return Object.freeze({ apply, rollback });
}

/**
 * Inspects a raw `tier0Services` bag passed to `restoreServices` before
 * `JSON.stringify` runs so getters, dangerous keys, non-finite numbers, and
 * non-plain shapes on `seedState` are rejected without executing accessors or
 * mutating live session state.
 *
 * @param {unknown} data
 */
export function assertSafeSeedState(data) {
  if (!isPlainRecord(data)) {
    throw new Error('Session restore rejected invalid_session_bag');
  }
  if (!hasOwn(data, 'seedState')) return;
  const desc = Object.getOwnPropertyDescriptor(data, 'seedState');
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
    throw new Error('Session restore rejected invalid_seed_state');
  }
}

/**
 * Builds the `SessionSnapshots` slice definition for `seedState` at
 * `extensions.tier0Services.seedState` (legacy alias `tier0Services.seedState`).
 *
 * Returns `undefined` from `read` when there is no delta so `SessionSnapshots`
 * omits the slice instead of writing empty fields.
 *
 * @param {object} [options]
 */
export function createSeedStateSlice(options = {}) {
  const requireSorted = options?.requireSorted !== false;

  function read(ctx) {
    const game = resolveGame(ctx);
    const live = getLiveSeedSession(game);
    const capRes = readMaxRegions(game, live, options);
    if (!capRes.ok) throw new Error(capRes.reason);
    const maxRegions = capRes.value;

    if (live) {
      const snap = live.snapshot();
      if (snap === null || snap === undefined) return undefined;
      if (snap?.ok === false) {
        throw new Error(snap.reason || 'seed_state_snapshot_failed');
      }
      const checked = validateSeedStateSnapshot(snap, {
        worldId: live.worldId,
        generatorVersion: live.generatorVersion,
        ...(maxRegions !== undefined ? { maxRegions } : {}),
        requireSorted,
      });
      if (!checked.ok) throw new Error(checked.reason);
      return checked.value;
    }

    if (game?.pendingSeedState !== undefined && game.pendingSeedState !== null) {
      const checked = validateSeedStateSnapshot(game.pendingSeedState, {
        ...(maxRegions !== undefined ? { maxRegions } : {}),
        requireSorted,
      });
      if (!checked.ok) throw new Error(checked.reason);
      return checked.value;
    }

    return undefined;
  }

  function prepare(value, ctx) {
    const game = resolveGame(ctx);
    if (!game) return fail('invalid_game');
    const live = getLiveSeedSession(game);
    const activeWorldId = readActiveWorldId(game);
    const disposedLive =
      game.seedSession && typeof game.seedSession === 'object' && game.seedSession.disposed === true
        ? game.seedSession
        : null;

    if (value === null) {
      if (live) {
        const wrongWorld = activeWorldId !== null && live.worldId !== activeWorldId;
        if (live.authority === 'guest' || wrongWorld) {
          return stagePendingSlot(game, 'pendingSeedState', null, ctx, 'seedSession', live, 'disposeSeedSession');
        }
        const staged = live.prepare(null, ctx);
        if (!staged || staged.ok === false) return staged ?? fail('invalid_seed_state');
        return wrapLiveTransaction(game, 'pendingSeedState', staged, ctx, 'onSeedStateCommitted');
      }
      return stagePendingSlot(game, 'pendingSeedState', null, ctx, 'seedSession', disposedLive, null);
    }

    const capRes = readMaxRegions(game, live, options);
    if (!capRes.ok) return capRes;
    const maxRegions = capRes.value;

    const seedCfgRes = readSeedPortConfig(game);
    if (!seedCfgRes.ok) return seedCfgRes;
    const seedCfg = seedCfgRes.value;

    const expectedWorld = resolveExpectedWorldId(
      activeWorldId,
      live?.worldId ?? readSiblingWorldId(game),
      isWrapperCtx(ctx, game) ? ctx.worldId : null
    );
    if (!expectedWorld.ok) return expectedWorld;

    const validated = validateSeedStateSnapshot(value, {
      ...(expectedWorld.worldId !== null ? { worldId: expectedWorld.worldId } : {}),
      ...(maxRegions !== undefined ? { maxRegions } : {}),
      requireSorted,
    });
    if (!validated.ok) return validated;
    const snap = validated.value;

    const reviewInputs = readRestoreReviewInputs(snap, game, live, ctx, seedCfg);
    if (!reviewInputs.ok) return reviewInputs;

    const review = reviewSeed({
      mode: 'restore',
      world: reviewInputs.world,
      supported: reviewInputs.supported,
      ...(reviewInputs.requirements !== undefined ? { requirements: reviewInputs.requirements } : {}),
      ...(reviewInputs.available !== undefined ? { available: reviewInputs.available } : {}),
    });
    if (!review.ok) return fail(review.reason || 'incompatible_seed_state');

    const digestCheck = readExpectedProfileDigest(
      snap,
      activeWorldId,
      live,
      ctx,
      game,
      seedCfg,
      reviewInputs.world,
      reviewInputs.hasExplicitWorld,
      reviewInputs.requirements
    );
    if (!digestCheck.ok) return digestCheck;
    if (digestCheck.digest !== null && snap.profileDigest !== digestCheck.digest) {
      return fail('profile_digest_mismatch');
    }

    const useLive =
      live !== null &&
      live.authority !== 'guest' &&
      live.worldId === snap.worldId &&
      live.generatorVersion === snap.generatorVersion &&
      (activeWorldId === null || live.worldId === activeWorldId);

    if (useLive) {
      const staged = live.prepare(snap, ctx);
      if (!staged || staged.ok === false) return staged ?? fail('invalid_seed_state');
      recordCtxWorldId(ctx, game, snap.worldId);
      return wrapLiveTransaction(game, 'pendingSeedState', staged, ctx, 'onSeedStateCommitted');
    }

    recordCtxWorldId(ctx, game, snap.worldId);
    const stale = live ?? disposedLive;
    return stagePendingSlot(
      game,
      'pendingSeedState',
      snap,
      ctx,
      'seedSession',
      stale,
      live ? 'disposeSeedSession' : null
    );
  }

  return Object.freeze({
    key: SEED_STATE_KEY,
    aliases: [SEED_STATE_ALIAS],
    version: SEED_STATE_VERSION,
    read,
    prepare,
  });
}

/**
 * Attaches a live `SeedSession` instance to `game` and applies any staged
 * `game.pendingSeedState` snapshot at most once. Passing `null`/`undefined`
 * detaches and disposes the active instance (clearing `game.pendingSeedState`
 * unless `{ park: true }` is passed to preserve the snapshot).
 *
 * On switch, the previous instance is disposed only after the replacement
 * succeeds. On failure, any staged transaction is rolled back and `game`
 * retains its prior `seedSession` and `pendingSeedState`.
 *
 * @param {object} game
 * @param {object | null | undefined} session
 * @param {{ park?: boolean }} [options]
 */
export function attachSeedSession(game, session, options) {
  if (game === null || typeof game !== 'object') return fail('invalid_game');

  if (session === null || session === undefined) {
    const park = options?.park === true;
    const prev = game.seedSession;
    if (park && isSeedSessionLike(prev) && prev.disposed !== true) {
      const snap = prev.snapshot();
      if (snap?.ok === false) return fail(snap.reason || 'seed_state_busy');
      game.seedSession = null;
      if (snap !== null && snap !== undefined) {
        game.pendingSeedState = snap;
      }
      prev.dispose();
      return Object.freeze({ ok: true, applied: false, session: null, parked: snap !== null && snap !== undefined });
    }
    game.seedSession = null;
    if (!park) game.pendingSeedState = null;
    if (prev && typeof prev.dispose === 'function' && prev.disposed !== true) {
      prev.dispose();
    }
    return Object.freeze({ ok: true, applied: false, session: null });
  }

  if (!isSeedSessionLike(session)) return fail('invalid_seed_session');
  if (session.disposed === true) {
    if (game.seedSession === session) game.seedSession = null;
    return fail('disposed');
  }

  const activeWorldId = readActiveWorldId(game);
  if (activeWorldId !== null && session.worldId !== activeWorldId) {
    return fail('cross_world_identity');
  }

  const pending = game.pendingSeedState;
  let applied = false;
  let commitFn = null;
  if (pending !== undefined && pending !== null) {
    const staged = session.prepare(pending, { game });
    if (!staged || staged.ok === false) return staged ?? fail('invalid_seed_state');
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
    commitFn = typeof staged.commit === 'function' ? staged.commit : null;
  }

  const prev = game.seedSession;
  game.seedSession = session;
  game.pendingSeedState = null;
  if (commitFn) {
    try {
      commitFn();
    } catch {
      // Isolate post-commit notification errors.
    }
  }
  if (prev && prev !== session && typeof prev.dispose === 'function' && prev.disposed !== true) {
    prev.dispose();
  }
  return Object.freeze({ ok: true, applied, session });
}
