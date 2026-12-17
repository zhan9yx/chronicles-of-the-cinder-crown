/**
 * @file src/app/SeedSession.js
 * Optional capability assembly, room/raid/consequence port composition,
 * session lifecycle, and bounded dormant pressure port for Turn 20
 * (docs/TURN20_SEED_AND_NPC_AI_PLAN.md section 3.6).
 *
 * Exports and production consumers:
 * - `createSeedSession(game, options?)`: `WP-20U` (`src/main.js` / `src/app/WorldSystemBinding.js`)
 *
 * Guarantees:
 * - Zero mutable module state, zero parallel clocks, zero timers, zero DOM or
 *   Three.js imports, zero reverse imports of `src/main.js`, and zero mutation
 *   of caller inputs or `game` during construction (attach via `attachSeedSession`).
 * - Strict descriptor-only inspection of `options` and `worldPorts.seed` (never
 *   invokes getters; rejects dangerous keys, non-enumerable/symbol keys, sparse
 *   arrays, non-plain prototypes, non-finite numbers, and unknown keys).
 * - Pre-validates via `WorldCompatibility.reviewSeed` (defaulting
 *   `supported.includeFeatureRegistryDefaults: true`) before constructing owned
 *   presentation or trace instances; never collapses version axes or injects
 *   `plant_dev_v1_*` tokens into descriptors or explicit caller capability lists.
 * - Composes `NpcDialoguePresentation` (`WP-20L`) and `CausalTrace` (`WP-20O`)
 *   without overwriting custom `planner`, `onFact`, `onOutcome`, or UI callbacks,
 *   without duplicating observers on repeated calls, and without replacing
 *   `LivingNpcEngine`'s `planner.decideNpc` (preserving `decide === decideNpc`).
 * - `pressure` port delegates compare-and-swap writes to `DormantRegion.validateDormantCommit`,
 *   denies guest writes and guest reads of parked solo rows, and preserves
 *   existing restored deltas when `dormant` is disabled.
 * - `dispose()` is strictly idempotent and never disposes borrowed adapters/ports.
 */

import { chooseIntent } from '../ai/DecisionPolicy.js';
import { computeDeterministicHash128, parseIdentityId } from '../core/IdentityIds.js';
import { validateDormantCommit, validateDormantRegions } from '../domain/world/DormantRegion.js';
import {
  computeSeedProfileDigest,
  validateSeedStateSnapshot,
} from '../save/slices/SeedStateSlice.js';
import { compilePlantProfile } from '../world/botany/PlantDevelopment.js';
import { reviewSeed } from '../world/generation/WorldCompatibility.js';
import { regionSubjectKey } from '../world/regions/RegionSubjectKey.js';
import { createCausalTrace } from './CausalTrace.js';
import { createNpcPresentation } from './NpcDialoguePresentation.js';
import { consequencePorts } from './WorldConsequences.js';

const SEED_STATE_VERSION = 1;
const LEGACY_GENERATOR_DEFAULT = 1;
const DEFAULT_MAX_REGIONS = 256;
const HARD_MAX_REGIONS = 4096;
const MAX_TRACE_LIMIT = 16384;
const MAX_DELEGATED_IDS = 256;
const MAX_ID_LENGTH = 256;
const MAX_JSON_DEPTH = 32;

const HEX32_RE = /^[0-9a-f]{32}$/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_MODES = new Set(['create', 'restore', 'join', 'reconnect']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const SEED_BOOL_FLAGS = Object.freeze(['residents', 'ecology', 'tactics', 'dormant', 'trace']);

const OPTIONS_KEYS = new Set([
  'mode',
  'world',
  'worldId',
  'generatorVersion',
  'authority',
  'supported',
  'requirements',
  'available',
  'seed',
  'dialogue',
  'profileDigest',
  'profile',
  'plantDevelopment',
  'maxRegions',
  'traceLimit',
  'tracePolicyVersion',
  'tracePrivateKeys',
  'legacy',
  'legacySource',
  'initialSeedState',
]);

const SEED_CONFIG_KEYS = new Set([
  'residents',
  'ecology',
  'tactics',
  'dormant',
  'trace',
  'dialogue',
  'delegatedTurnIds',
  'profileDigest',
  'profile',
  'maxRegions',
  'traceLimit',
  'supported',
  'requirements',
  'available',
]);

const COMMIT_EXTRA_KEYS = new Set(['hasConfirmedInput', 'allowPopulationChange']);
const JOIN_EXTRA_KEYS = new Set(['locked']);
const RAID_EXTRA_KEYS = new Set(['tactics', 'canSee', 'spatial', 'isWalkable', 'getEffective']);
const REVIEW_OVERRIDE_KEYS = new Set(['world', 'supported', 'requirements', 'available']);
const SYNC_STATE_KEYS = new Set(['inCombat', 'online', 'worldId', 'revision', 'saveRevision', 'actorId', 'sessionId', 'frame', 'performance']);

const WORLD_AXIS_FIELDS = Object.freeze([
  'generatorVersion',
  'hubTopologyVersion',
  'locationVersion',
  'layoutVersion',
  'plantProfileVersion',
  'rarityPlanVersion',
]);

const WORLD_STRING_FIELDS = Object.freeze([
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

const PLANT_DEV_SPEC_KEYS = new Set([
  'enabled',
  'version',
  'digest',
  'originSec',
  'profiles',
  'negotiated',
  'stream',
  'roll',
  'checkBlocked',
]);

const EMPTY_FROZEN_ARRAY = Object.freeze([]);
const REJECT_TAG = Symbol('seed_session_reject');
const noop = () => {};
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

function isDensePlainArray(value, maxLen = 4096) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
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

function readOwnData(obj, key) {
  if (obj === null || typeof obj !== 'object') return { ok: true, found: false, value: undefined };
  if (DANGEROUS_KEYS.has(key)) return { ok: false, reason: 'dangerous_property' };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
  if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
  return { ok: true, found: true, value: desc.value };
}

function readShallowPlain(value, allowed, invalidReason, maxKeys = 64) {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return fail(invalidReason);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (allowed && !allowed.has(k)) return fail('unknown_field');
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function cloneFrozenPlain(value, depth, seen) {
  if (value === null || value === undefined || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { [REJECT_TAG]: 'non_finite_number' };
    return value === 0 ? 0 : value;
  }
  if (typeof value !== 'object') return { [REJECT_TAG]: 'invalid_value_type' };
  if (depth > MAX_JSON_DEPTH) return { [REJECT_TAG]: 'max_depth_exceeded' };
  if (seen.has(value)) return { [REJECT_TAG]: 'cyclic_input' };
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return { [REJECT_TAG]: 'invalid_array' };
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const item = cloneFrozenPlain(value[i], depth + 1, seen);
        if (isReject(item)) return item;
        out[i] = item;
      }
      return Object.freeze(out);
    }
    if (!isPlainRecord(value)) return { [REJECT_TAG]: 'invalid_object' };
    const keys = Reflect.ownKeys(value);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string') return { [REJECT_TAG]: 'invalid_field_key' };
      if (DANGEROUS_KEYS.has(k)) return { [REJECT_TAG]: 'dangerous_property' };
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable) return { [REJECT_TAG]: 'non_enumerable_property' };
      if (!hasOwn(desc, 'value')) return { [REJECT_TAG]: 'accessor_property' };
      const child = cloneFrozenPlain(desc.value, depth + 1, seen);
      if (isReject(child)) return child;
      if (child !== undefined) {
        Object.defineProperty(out, k, {
          value: child,
          enumerable: true,
          writable: true,
          configurable: true,
        });
      }
    }
    return Object.freeze(out);
  } finally {
    seen.delete(value);
  }
}

function shallowPlainCopy(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
  const out = {};
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length && i < 256; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) continue;
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) continue;
    out[k] = desc.value;
  }
  return out;
}

function isValidWorldId(value) {
  if (!isNonEmptyTrimmed(value, MAX_ID_LENGTH)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'world';
}

function roomOf(game) {
  const session = game?.multiplayerRuntime?.session;
  return session && typeof session === 'object' && session.roomId ? session : null;
}

function roleOf(room) {
  if (!room) return 'solo';
  return room.role === 'host' ? 'host' : 'guest';
}

function readActiveWorldId(game) {
  if (!game || typeof game !== 'object') return null;
  const activeD = readOwnData(game, 'activeWorldId');
  if (activeD.ok && isNonEmptyTrimmed(activeD.value)) return activeD.value;
  const bw = game.worldRarityBudgetManager?.worldId;
  if (isNonEmptyTrimmed(bw)) return bw;
  return null;
}

function rejectSession(reason, review = null) {
  return Object.freeze({
    ok: false,
    reason,
    review,
    enabled: EMPTY_FROZEN_ARRAY,
    disabled: review?.disabled ?? EMPTY_FROZEN_ARRAY,
    gaps: review?.gaps ?? EMPTY_FROZEN_ARRAY,
    dispose: noop,
  });
}

function canonicalRowKey(row) {
  const entityId = row.kind === 'camp' ? row.campId : row.marketId;
  return JSON.stringify([row.worldId, row.domainId, row.floorId, row.regionId, row.kind, entityId]);
}

function readWorldFromGame(game, expectedWorldId) {
  const out = {};
  const records = [
    { owner: game.activeWorldInstance, src: game.activeWorldInstance?.generation },
    { owner: game.worldInstance, src: game.worldInstance?.generation },
    { owner: game.worldDescriptor, src: game.worldDescriptor },
  ];
  for (let i = 0; i < records.length; i += 1) {
    const { owner, src } = records[i];
    if (!isPlainRecord(src)) continue;
    if (expectedWorldId) {
      const ownerWorldD = owner && typeof owner === 'object' ? readOwnData(owner, 'worldId') : { ok: true, found: false };
      if (!ownerWorldD.ok) return fail(ownerWorldD.reason);
      if (ownerWorldD.found && isNonEmptyTrimmed(ownerWorldD.value) && ownerWorldD.value !== expectedWorldId) {
        continue;
      }
      const srcWorldD = readOwnData(src, 'worldId');
      if (!srcWorldD.ok) return fail(srcWorldD.reason);
      if (srcWorldD.found && isNonEmptyTrimmed(srcWorldD.value) && srcWorldD.value !== expectedWorldId) {
        continue;
      }
    }
    for (let j = 0; j < WORLD_AXIS_FIELDS.length; j += 1) {
      const f = WORLD_AXIS_FIELDS[j];
      const d = readOwnData(src, f);
      if (!d.ok) return fail(d.reason);
      if (!d.found || d.value === undefined || d.value === null) continue;
      if (hasOwn(out, f) && out[f] !== d.value) return fail('version_conflict');
      out[f] = d.value;
    }
    for (let j = 0; j < WORLD_STRING_FIELDS.length; j += 1) {
      const f = WORLD_STRING_FIELDS[j];
      if (hasOwn(out, f)) continue;
      const d = readOwnData(src, f);
      if (!d.ok) return fail(d.reason);
      if (d.found && isNonEmptyTrimmed(d.value, MAX_ID_LENGTH)) out[f] = d.value;
    }
  }
  const genD = readOwnData(game, 'generatorVersion');
  if (!genD.ok) return fail(genD.reason);
  if (genD.found && genD.value !== undefined && genD.value !== null && !hasOwn(out, 'generatorVersion')) {
    out.generatorVersion = genD.value;
  }
  if (!hasOwn(out, 'worldSeed') && !hasOwn(out, 'seed')) {
    const seedD = readOwnData(game, 'seed');
    if (!seedD.ok) return fail(seedD.reason);
    if (seedD.found && isNonEmptyTrimmed(seedD.value, MAX_ID_LENGTH)) out.worldSeed = seedD.value;
  }
  if (!hasOwn(out, 'worldMode')) {
    const modeD = readOwnData(game, 'activeWorldMode');
    if (!modeD.ok) return fail(modeD.reason);
    if (modeD.found && isNonEmptyTrimmed(modeD.value, 64)) out.worldMode = modeD.value;
  }
  if (!hasOwn(out, 'presetId') && !hasOwn(out, 'officialPresetId')) {
    const presetD = readOwnData(game, 'activeWorldPresetId');
    if (!presetD.ok) return fail(presetD.reason);
    if (presetD.found && isNonEmptyTrimmed(presetD.value, 128)) out.presetId = presetD.value;
  }
  const migD = readOwnData(game, 'migratedFromLegacy');
  if (!migD.ok) return fail(migD.reason);
  if (migD.found && migD.value === true) out.migratedFromLegacy = true;
  return { ok: true, value: out };
}

function readWorldGeneratorVersion(worldObj) {
  if (!isPlainRecord(worldObj)) return undefined;
  const sources = [worldObj];
  for (const nestedKey of ['generation', 'worldDescriptor', 'world']) {
    if (hasOwn(worldObj, nestedKey) && isPlainRecord(worldObj[nestedKey])) {
      sources.push(worldObj[nestedKey]);
    }
  }
  for (let i = 0; i < sources.length; i += 1) {
    if (hasOwn(sources[i], 'generatorVersion') && isPosSafeInt(sources[i].generatorVersion)) {
      return sources[i].generatorVersion;
    }
  }
  return undefined;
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
    for (let j = 0; j < WORLD_AXIS_FIELDS.length; j += 1) {
      const f = WORLD_AXIS_FIELDS[j];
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

function parseDelegatedTurnIds(raw) {
  if (raw === undefined) return { ok: true, value: undefined };
  if (!isDensePlainArray(raw, MAX_DELEGATED_IDS)) return fail('invalid_delegated_turn_ids');
  const seen = new Set();
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const id = raw[i];
    if (!isNonEmptyTrimmed(id, MAX_ID_LENGTH) || DANGEROUS_KEYS.has(id)) {
      return fail('invalid_delegated_turn_ids');
    }
    if (seen.has(id)) return fail('duplicate_delegated_turn_id');
    seen.add(id);
    out[i] = id;
  }
  return { ok: true, value: Object.freeze(out) };
}

function resolvePlantDevelopment(raw) {
  if (raw === undefined || raw === null) return { ok: true, mode: 'omit', value: null };
  if (raw === false) return { ok: true, mode: 'disabled', value: false };
  const checked = readShallowPlain(raw, PLANT_DEV_SPEC_KEYS, 'invalid_plant_development', 16);
  if (!checked.ok) return checked;
  const rec = checked.value;
  if (hasOwn(rec, 'enabled')) {
    if (typeof rec.enabled !== 'boolean') return fail('invalid_plant_development');
    if (rec.enabled === false) return { ok: true, mode: 'disabled', value: false };
  }
  if (!hasOwn(rec, 'version') || !isPosSafeInt(rec.version)) {
    return fail('invalid_plant_development');
  }
  if (hasOwn(rec, 'profiles')) {
    const entries = [];
    if (rec.profiles instanceof Map) {
      for (const [species, spec] of rec.profiles.entries()) entries.push([species, spec]);
    } else {
      const profChecked = readShallowPlain(rec.profiles, null, 'invalid_plant_development', 256);
      if (!profChecked.ok) return profChecked;
      for (const [species, spec] of Object.entries(profChecked.value)) entries.push([species, spec]);
    }
    if (entries.length === 0) return fail('invalid_plant_development');
    entries.sort((a, b) => compareCodePoint(String(a[0]), String(b[0])));
    const seen = new Set();
    const digestRows = [];
    for (let i = 0; i < entries.length; i += 1) {
      const [species, spec] = entries[i];
      if (!isNonEmptyTrimmed(species, 64) || seen.has(species)) {
        return fail('invalid_plant_development');
      }
      seen.add(species);
      const compiled = compilePlantProfile(spec);
      if (!compiled || compiled.ok === false) {
        return fail(compiled?.reason || 'invalid_plant_development');
      }
      digestRows.push([species, compiled]);
    }
    const digest = computeDeterministicHash128(JSON.stringify([rec.version, digestRows]));
    if (hasOwn(rec, 'digest') && rec.digest !== digest) {
      return fail('plant_development_digest_mismatch');
    }
    return { ok: true, mode: 'enabled', value: Object.freeze({ version: rec.version, digest }) };
  }
  if (typeof rec.digest !== 'string' || !HEX32_RE.test(rec.digest)) {
    return fail('invalid_plant_development');
  }
  return { ok: true, mode: 'enabled', value: Object.freeze({ version: rec.version, digest: rec.digest }) };
}

function readWorldPorts(game) {
  const portsD = readOwnData(game, 'worldPorts');
  if (!portsD.ok) return portsD;
  if (!portsD.found || portsD.value === undefined || portsD.value === null) {
    return { ok: true, value: {} };
  }
  if (typeof portsD.value !== 'object' || Array.isArray(portsD.value)) {
    return fail('invalid_world_ports');
  }
  return { ok: true, value: portsD.value };
}

function isPlantDevBlockedByLegacy(game) {
  try {
    return game?.atomicWorld?.plants?.getDevelopmentStatus?.()?.reason === 'legacy_save';
  } catch {
    return true;
  }
}

/**
 * Creates a reviewed, self-contained Turn 20 `SeedSession` holding optional
 * borrowed ports (`pressure`, `presentation.dialogue`, `presentation.llm`,
 * `trace`, and `seed` capability flags) without mutating `game`.
 *
 * Attach the returned session to `game` via `attachSeedSession(game, session)`
 * from `src/app/SessionServices.js` to apply any staged `pendingSeedState` and
 * swap out a prior session safely.
 *
 * @param {object} game
 * @param {object} [options]
 */
export function createSeedSession(game, options = {}) {
  if (game === null || typeof game !== 'object' || Array.isArray(game)) {
    return rejectSession('invalid_game');
  }
  const optRes = options === undefined ? { ok: true, value: {} } : readShallowPlain(options, OPTIONS_KEYS, 'invalid_options', 64);
  if (!optRes.ok) return rejectSession(optRes.reason);
  const opt = optRes.value;

  const mode = opt.mode === undefined ? 'create' : opt.mode;
  if (typeof mode !== 'string' || !VALID_MODES.has(mode)) {
    return rejectSession('invalid_mode');
  }

  let pinnedAuthority = null;
  if (opt.authority !== undefined) {
    if (typeof opt.authority !== 'string' || !VALID_AUTHORITIES.has(opt.authority)) {
      return rejectSession('invalid_authority');
    }
    pinnedAuthority = opt.authority;
  }

  if (opt.generatorVersion !== undefined && !isPosSafeInt(opt.generatorVersion)) {
    return rejectSession('invalid_generator_version');
  }
  if (opt.legacy !== undefined && typeof opt.legacy !== 'boolean') {
    return rejectSession('invalid_options');
  }
  if (opt.legacySource !== undefined && !isNonEmptyTrimmed(opt.legacySource, 128)) {
    return rejectSession('invalid_options');
  }

  const basePortsRes = readWorldPorts(game);
  if (!basePortsRes.ok) return rejectSession(basePortsRes.reason);
  const basePorts = basePortsRes.value;

  let rawSeed;
  if (hasOwn(opt, 'seed')) {
    rawSeed = opt.seed;
  } else {
    const seedD = readOwnData(basePorts, 'seed');
    if (!seedD.ok) return rejectSession(seedD.reason);
    rawSeed = seedD.value;
  }
  if (rawSeed !== undefined && rawSeed !== null && !isPlainRecord(rawSeed)) {
    return rejectSession('invalid_seed_config');
  }
  const seedRes = rawSeed === undefined || rawSeed === null
    ? { ok: true, value: {} }
    : readShallowPlain(rawSeed, SEED_CONFIG_KEYS, 'invalid_seed_config', 32);
  if (!seedRes.ok) return rejectSession(seedRes.reason);
  const seedCfg = seedRes.value;

  const requestedSeed = {};
  for (let i = 0; i < SEED_BOOL_FLAGS.length; i += 1) {
    const flag = SEED_BOOL_FLAGS[i];
    if (hasOwn(seedCfg, flag) && seedCfg[flag] !== undefined) {
      if (typeof seedCfg[flag] !== 'boolean') return rejectSession('invalid_seed_flag');
      requestedSeed[flag] = seedCfg[flag];
    } else {
      requestedSeed[flag] = false;
    }
  }

  const delegatedRes = parseDelegatedTurnIds(seedCfg.delegatedTurnIds);
  if (!delegatedRes.ok) return rejectSession(delegatedRes.reason);
  const delegatedTurnIds = delegatedRes.value;

  const rawDialogue = hasOwn(opt, 'dialogue') ? opt.dialogue : seedCfg.dialogue;
  let dialogueConfig = null;
  if (rawDialogue !== undefined && rawDialogue !== null && rawDialogue !== false) {
    const dlgRes = readShallowPlain(rawDialogue, null, 'invalid_seed_dialogue', 64);
    if (!dlgRes.ok) return rejectSession(dlgRes.reason);
    dialogueConfig = dlgRes.value;
  }

  const rawMaxRegions = hasOwn(opt, 'maxRegions') ? opt.maxRegions : seedCfg.maxRegions;
  let maxRegions = DEFAULT_MAX_REGIONS;
  if (rawMaxRegions !== undefined) {
    if (!isNonNegSafeInt(rawMaxRegions) || rawMaxRegions > HARD_MAX_REGIONS) {
      return rejectSession('invalid_options');
    }
    maxRegions = rawMaxRegions === 0 ? 0 : rawMaxRegions;
  }

  const rawTraceLimit = hasOwn(opt, 'traceLimit') ? opt.traceLimit : seedCfg.traceLimit;
  let traceLimit;
  if (rawTraceLimit !== undefined) {
    if (!isPosSafeInt(rawTraceLimit) || rawTraceLimit > MAX_TRACE_LIMIT) {
      return rejectSession('invalid_trace_options');
    }
    traceLimit = rawTraceLimit;
  }
  if (opt.tracePolicyVersion !== undefined && !isNonEmptyTrimmed(opt.tracePolicyVersion, 128)) {
    return rejectSession('invalid_trace_options');
  }

  // Build compatibility review inputs strictly without mutating caller inputs.
  let worldDraft;
  if (hasOwn(opt, 'world') && opt.world !== undefined) {
    const clonedWorld = cloneFrozenPlain(opt.world, 0, new Set());
    if (isReject(clonedWorld)) return rejectSession(clonedWorld[REJECT_TAG]);
    if (!isPlainRecord(clonedWorld)) return rejectSession('invalid_world');
    worldDraft = { ...clonedWorld };
    if (opt.generatorVersion !== undefined) {
      const existingGen = readWorldGeneratorVersion(worldDraft);
      if (existingGen !== undefined && existingGen !== opt.generatorVersion) {
        return rejectSession('version_conflict');
      }
      worldDraft.generatorVersion = opt.generatorVersion;
    }
  } else {
    const fromGame = readWorldFromGame(game, opt.worldId ?? readActiveWorldId(game));
    if (!fromGame.ok) return rejectSession(fromGame.reason);
    worldDraft = fromGame.value;
    if (opt.generatorVersion !== undefined) {
      if (hasOwn(worldDraft, 'generatorVersion') && worldDraft.generatorVersion !== opt.generatorVersion) {
        return rejectSession('version_conflict');
      }
      worldDraft.generatorVersion = opt.generatorVersion;
    }
  }
  if (opt.legacy !== undefined && !hasOwn(worldDraft, 'legacy')) {
    worldDraft.legacy = opt.legacy;
  }
  if (opt.legacySource !== undefined && !hasOwn(worldDraft, 'legacySource')) {
    worldDraft.legacySource = opt.legacySource;
  }

  const rawWorldId =
    opt.worldId ??
    readActiveWorldId(game) ??
    (isNonEmptyTrimmed(worldDraft.worldId) ? worldDraft.worldId : null) ??
    (isNonEmptyTrimmed(game.worldDescriptor?.worldId) ? game.worldDescriptor.worldId : null) ??
    (isNonEmptyTrimmed(roomOf(game)?.worldDescriptor?.worldId) ? roomOf(game).worldDescriptor.worldId : null);
  if (!isValidWorldId(rawWorldId)) {
    return rejectSession('invalid_world_id');
  }
  const worldId = rawWorldId;

  const rawSupported = hasOwn(opt, 'supported') ? opt.supported : seedCfg.supported;
  let supportedDraft = { includeFeatureRegistryDefaults: true };
  if (rawSupported !== undefined) {
    const clonedSup = cloneFrozenPlain(rawSupported, 0, new Set());
    if (isReject(clonedSup)) return rejectSession(clonedSup[REJECT_TAG]);
    if (!isPlainRecord(clonedSup)) return rejectSession('invalid_supported');
    supportedDraft = { includeFeatureRegistryDefaults: true, ...clonedSup };
  }

  const rawRequirements = hasOwn(opt, 'requirements') ? opt.requirements : seedCfg.requirements;
  let resolvedRequirements;
  if (rawRequirements !== undefined) {
    const clonedReq = cloneFrozenPlain(rawRequirements, 0, new Set());
    if (isReject(clonedReq)) return rejectSession(clonedReq[REJECT_TAG]);
    resolvedRequirements = clonedReq;
  }

  const rawAvailable = hasOwn(opt, 'available') ? opt.available : seedCfg.available;
  let resolvedAvailable;
  if (rawAvailable !== undefined) {
    const clonedAvail = cloneFrozenPlain(rawAvailable, 0, new Set());
    if (isReject(clonedAvail)) return rejectSession(clonedAvail[REJECT_TAG]);
    resolvedAvailable = clonedAvail;
  }

  const review = reviewSeed({
    mode,
    world: worldDraft,
    supported: supportedDraft,
    ...(resolvedRequirements !== undefined ? { requirements: resolvedRequirements } : {}),
    ...(resolvedAvailable !== undefined ? { available: resolvedAvailable } : {}),
  });
  if (!review.ok) {
    return rejectSession(review.reason || 'incompatible_seed', review);
  }

  const resolvedWorld = cloneFrozenPlain(worldDraft, 0, new Set());
  const resolvedSupported = cloneFrozenPlain(supportedDraft, 0, new Set());
  const generatorVersion = readWorldGeneratorVersion(resolvedWorld) ?? LEGACY_GENERATOR_DEFAULT;

  // Compute canonical profile digest over immutable world/version/profile basis.
  const explicitDigest = hasOwn(opt, 'profileDigest') ? opt.profileDigest : seedCfg.profileDigest;
  const explicitProfile = hasOwn(opt, 'profile') ? opt.profile : seedCfg.profile;
  if (explicitDigest !== undefined && explicitDigest !== null) {
    if (typeof explicitDigest !== 'string' || !HEX32_RE.test(explicitDigest)) {
      return rejectSession('invalid_profile_digest', review);
    }
  }
  const basis = extractBasisFromWorld(resolvedWorld, generatorVersion);
  if (resolvedRequirements !== undefined) basis.requirements = resolvedRequirements;
  if (explicitProfile !== undefined && explicitProfile !== null) basis.profile = explicitProfile;
  const digestRes = computeSeedProfileDigest(basis);
  if (!digestRes.ok) return rejectSession(digestRes.reason, review);

  let profileDigest;
  if (explicitDigest !== undefined && explicitDigest !== null) {
    if (explicitProfile !== undefined && explicitProfile !== null && digestRes.digest !== explicitDigest) {
      return rejectSession('profile_digest_mismatch', review);
    }
    profileDigest = explicitDigest;
  } else {
    profileDigest = digestRes.digest;
  }

  // Resolve optional plant development capability (WP-20F / WP-20I).
  let rawPlantDev;
  if (hasOwn(opt, 'plantDevelopment')) {
    rawPlantDev = opt.plantDevelopment;
  } else {
    const plantsD = readOwnData(basePorts, 'plants');
    if (!plantsD.ok) return rejectSession(plantsD.reason, review);
    if (plantsD.found && plantsD.value && typeof plantsD.value === 'object') {
      const devD = readOwnData(plantsD.value, 'development');
      if (!devD.ok) return rejectSession(devD.reason, review);
      rawPlantDev = devD.value;
    }
  }
  const plantDevRes = resolvePlantDevelopment(rawPlantDev);
  if (!plantDevRes.ok) return rejectSession(plantDevRes.reason, review);
  const plantDevState = plantDevRes;

  // Respect optional capabilities disabled by reviewSeed without partial wiring.
  const disabledSet = new Set(review.disabled);
  const isFlagActive = (flag) =>
    requestedSeed[flag] === true && !disabledSet.has(flag) && !disabledSet.has('seed.' + flag);
  const dialogueExplicitlyDisabled =
    rawDialogue === false || disabledSet.has('dialogue') || disabledSet.has('seed.dialogue');

  const activeSeedObj = {
    residents: isFlagActive('residents'),
    ecology: isFlagActive('ecology'),
    tactics: isFlagActive('tactics'),
    dormant: isFlagActive('dormant'),
    trace: isFlagActive('trace'),
  };
  if (!dialogueExplicitlyDisabled && dialogueConfig !== null) {
    activeSeedObj.dialogue = Object.freeze({ ...dialogueConfig });
  }
  if (delegatedTurnIds !== undefined) {
    activeSeedObj.delegatedTurnIds = delegatedTurnIds;
  }
  const activeSeed = Object.freeze(activeSeedObj);

  const baseDialogueD = readOwnData(basePorts, 'dialogue');
  if (!baseDialogueD.ok) return rejectSession(baseDialogueD.reason, review);
  const baseDialogue = baseDialogueD.value;

  const baseLlmD = readOwnData(basePorts, 'llm');
  if (!baseLlmD.ok) return rejectSession(baseLlmD.reason, review);
  const baseLlm = baseLlmD.value;

  const hasDialogueConfig = !dialogueExplicitlyDisabled && (dialogueConfig !== null || (baseLlm !== undefined && baseLlm !== null));

  let disposed = false;
  let rows = new Map();
  let hasPersisted = false;
  let stateRevision = 0;

  let boundRoom = roomOf(game);
  let boundRoomId = boundRoom?.roomId ?? null;
  let boundEpoch = boundRoom?.worldEffectsStatus?.epoch ?? null;
  let boundRole = pinnedAuthority ?? roleOf(boundRoom);

  const wrappedOutcomes = new WeakSet();
  const wrappedCommitted = new WeakSet();
  const wrappedDeciders = new WeakSet();

  function currentAuthority() {
    if (pinnedAuthority !== null) return pinnedAuthority;
    return roleOf(roomOf(game));
  }

  function activeWorldMatches() {
    const active = readActiveWorldId(game);
    if (active !== null && active !== worldId) return false;
    const room = roomOf(game);
    const roomWorld = room?.worldDescriptor?.worldId;
    if (isNonEmptyTrimmed(roomWorld) && roomWorld !== worldId) return false;
    return true;
  }

  function defaultGetNpc(actorId) {
    const brain = game?.unifiedWorld?.residents?.brain;
    if (!brain || typeof brain.get !== 'function') return null;
    const npc = brain.get(actorId);
    return shallowPlainCopy(npc);
  }

  function defaultGetResident(actorId) {
    const residents = game?.unifiedWorld?.residents;
    if (!residents) return null;
    const def = residents.defs?.get?.(actorId) ?? null;
    const binding = residents.scene?.get?.(actorId) ?? null;
    const live = binding?.residentId ? residents.scene?.readLivingResident?.(binding.residentId) : null;
    if (!def && !live) return null;
    const out = { actorId };
    const status = def?.status ?? live?.status;
    if (typeof status === 'string') out.status = status;
    if (def?.authored && typeof def.authored === 'object') {
      const authored = shallowPlainCopy(def.authored);
      if (authored) out.authored = authored;
    }
    return out;
  }

  function defaultGetState() {
    const rev = game?.unifiedWorld?.residents?.revision;
    return {
      inCombat: Boolean(game?.combat?.inCombat),
      online: currentAuthority() !== 'solo',
      worldId: readActiveWorldId(game) ?? worldId,
      revision: isNonNegSafeInt(rev) ? rev : 0,
      saveRevision: stateRevision,
    };
  }

  let presentation = null;
  let trace = null;
  let initStage = 'presentation';
  try {
    if (!dialogueExplicitlyDisabled) {
      presentation = createNpcPresentation({
        ...(dialogueConfig || {}),
        dialogue: baseDialogue,
        llm: dialogueConfig?.llm ?? baseLlm,
        worldId,
        getNpc: typeof dialogueConfig?.getNpc === 'function' ? dialogueConfig.getNpc : defaultGetNpc,
        getResident:
          typeof dialogueConfig?.getResident === 'function' ? dialogueConfig.getResident : defaultGetResident,
        getState: typeof dialogueConfig?.getState === 'function' ? dialogueConfig.getState : defaultGetState,
      });
    }
    if (activeSeed.trace === true) {
      initStage = 'trace';
      const traceOpts = {
        enabled: true,
        worldId,
        generatorVersion,
      };
      if (traceLimit !== undefined) traceOpts.limit = traceLimit;
      if (opt.tracePolicyVersion !== undefined) traceOpts.policyVersion = opt.tracePolicyVersion;
      if (opt.tracePrivateKeys !== undefined) traceOpts.privateKeys = opt.tracePrivateKeys;
      trace = createCausalTrace(traceOpts);
    }
  } catch (err) {
    try {
      presentation?.dispose();
    } catch {
      // Ignore cleanup error during failed construction.
    }
    try {
      trace?.dispose();
    } catch {
      // Ignore cleanup error during failed construction.
    }
    const reason = initStage === 'trace'
      ? 'invalid_trace_options'
      : (err?.message || 'seed_session_init_failed');
    return rejectSession(reason, review);
  }

  function lookupPressureRow(regionKey, campId) {
    if (!isNonEmptyTrimmed(campId, MAX_ID_LENGTH)) return null;
    const norm = regionSubjectKey(regionKey, worldId);
    if (!norm || norm.ok === false) return null;
    const key = JSON.stringify([norm.worldId, norm.domainId, norm.floorId, norm.regionId, 'camp', campId]);
    return rows.get(key) ?? null;
  }

  function readPressure(regionKey, campId) {
    if (disposed || !activeSeed.dormant) return null;
    if (currentAuthority() === 'guest') return null;
    if (!activeWorldMatches()) return null;
    const row = lookupPressureRow(regionKey, campId);
    return row ? Object.freeze({ day: row.day, value: row.value }) : null;
  }

  function commitPressure(regionKey, campId, expectedDay, next, extra) {
    if (disposed) return fail('disposed');
    if (!activeSeed.dormant) return fail('dormant_disabled');
    const authority = currentAuthority();
    if (authority === 'guest') return fail('guest_authority');
    if (!activeWorldMatches()) return fail('cross_world_identity');

    let cleanExtra = {};
    if (extra !== undefined) {
      const exRes = readShallowPlain(extra, COMMIT_EXTRA_KEYS, 'invalid_commit', 8);
      if (!exRes.ok) return exRes;
      cleanExtra = exRes.value;
    }

    const previous = lookupPressureRow(regionKey, campId);
    const res = validateDormantCommit(
      {
        kind: 'camp',
        regionKey,
        campId,
        expectedDay,
        next,
        previous,
        ...cleanExtra,
      },
      {
        worldId,
        generatorVersion,
        authority,
        currentCount: rows.size,
        maxRegions,
      }
    );
    if (!res.ok) return res;
    if (res.applied === true) {
      rows.set(canonicalRowKey(res.row), res.row);
      stateRevision += 1;
    }
    return Object.freeze({ ok: true, applied: res.applied });
  }

  const pressurePort = Object.freeze({
    read: readPressure,
    commit: commitPressure,
  });

  function composeOnOutcome(userOnOutcome) {
    if (disposed || trace === null) return userOnOutcome;
    if (userOnOutcome === undefined || userOnOutcome === null) return trace.onOutcome;
    if (userOnOutcome === trace.onOutcome || wrappedOutcomes.has(userOnOutcome)) return userOnOutcome;
    if (typeof userOnOutcome !== 'function') return userOnOutcome;
    const combined = (outcome) => {
      try {
        trace.onOutcome(outcome);
      } catch {
        // Isolate observer failure.
      }
      userOnOutcome(outcome);
    };
    wrappedOutcomes.add(combined);
    return combined;
  }

  function buildConsequencePorts(baseOverrides = {}) {
    const overrides = baseOverrides === undefined || baseOverrides === null ? {} : baseOverrides;
    if (disposed || trace === null || typeof overrides !== 'object' || Array.isArray(overrides)) {
      return consequencePorts(game, overrides);
    }
    const onOutcomeD = readOwnData(overrides, 'onOutcome');
    const onOutcome = onOutcomeD.ok ? composeOnOutcome(onOutcomeD.value) : overrides.onOutcome;
    return consequencePorts(game, {
      ...overrides,
      ...(onOutcome !== undefined ? { onOutcome } : {}),
    });
  }

  function wrapOnCommitted(consumer, wrapOptions) {
    if (typeof consumer !== 'function') {
      throw new TypeError('wrapOnCommitted requires a consumer function');
    }
    if (disposed || trace === null) return consumer;
    if (wrappedCommitted.has(consumer)) return consumer;
    const wrapped = trace.wrapOnCommitted(consumer, wrapOptions);
    wrappedCommitted.add(wrapped);
    return wrapped;
  }

  function wrapDecide(decideFn, wrapOptions) {
    if (typeof decideFn !== 'function') {
      throw new TypeError('wrapDecide requires a function');
    }
    if (disposed || trace === null) return decideFn;
    if (wrappedDeciders.has(decideFn)) return decideFn;
    const wrapped = trace.wrapDecide(decideFn, wrapOptions);
    wrappedDeciders.add(wrapped);
    return wrapped;
  }

  const tracedDefaultChooseIntent = trace !== null ? wrapDecide(chooseIntent) : null;

  function composePorts(inputBase = game.worldPorts) {
    const base = inputBase && typeof inputBase === 'object' ? inputBase : {};
    if (disposed) return { ...base };
    const next = {
      ...base,
      seed: activeSeed,
    };
    if (hasDialogueConfig && presentation !== null) {
      next.dialogue = presentation.dialogue;
      next.llm = presentation.llm;
    }
    if (activeSeed.dormant && base.pressure === undefined) {
      next.pressure = pressurePort;
    }
    if (trace !== null) {
      const baseCons = base.worldConsequences && typeof base.worldConsequences === 'object'
        ? base.worldConsequences
        : null;
      const onOutcome = composeOnOutcome(baseCons?.onOutcome);
      next.worldConsequences = {
        ...(baseCons || {}),
        ...(onOutcome !== undefined ? { onOutcome } : {}),
      };
      // Only wrap chooseIntent-compatible sites; never wrap planner.decideNpc
      // because LivingNpcEngine gates policyExtras on strict decide === decideNpc.
      next.chooseIntent = typeof base.chooseIntent === 'function'
        ? wrapDecide(base.chooseIntent)
        : tracedDefaultChooseIntent;
    }
    return next;
  }

  function roomOptions() {
    if (disposed) return Object.freeze({});
    if (plantDevState.mode === 'enabled' && !isPlantDevBlockedByLegacy(game)) {
      return Object.freeze({ plantDevelopment: plantDevState.value });
    }
    if (plantDevState.mode === 'disabled') {
      return Object.freeze({ plantDevelopment: false });
    }
    return Object.freeze({});
  }

  function joinRoomOptions(extra) {
    if (disposed) return Object.freeze({});
    let lockedOverride;
    if (extra !== undefined) {
      const exRes = readShallowPlain(extra, JOIN_EXTRA_KEYS, 'invalid_options', 8);
      if (!exRes.ok) return exRes;
      if (hasOwn(exRes.value, 'locked') && typeof exRes.value.locked !== 'boolean') {
        return fail('invalid_options');
      }
      lockedOverride = exRes.value.locked;
    }
    if (plantDevState.mode === 'enabled' && !isPlantDevBlockedByLegacy(game)) {
      return Object.freeze({
        plantDevelopment: plantDevState.value,
        locked: lockedOverride === false ? false : true,
      });
    }
    if (plantDevState.mode === 'disabled') {
      return Object.freeze({ plantDevelopment: false });
    }
    return lockedOverride !== undefined ? Object.freeze({ locked: lockedOverride }) : Object.freeze({});
  }

  function raidOptions(extra) {
    if (disposed) return Object.freeze({ tactics: false });
    let ex = {};
    if (extra !== undefined) {
      const exRes = readShallowPlain(extra, RAID_EXTRA_KEYS, 'invalid_options', 16);
      if (!exRes.ok) return exRes;
      ex = exRes.value;
    }
    const livePorts = game?.worldPorts && typeof game.worldPorts === 'object' ? game.worldPorts : {};
    const tactics = typeof ex.tactics === 'boolean' ? ex.tactics : Boolean(activeSeed.tactics);
    const canSee = typeof ex.canSee === 'function'
      ? ex.canSee
      : (typeof livePorts.canSee === 'function' ? livePorts.canSee : undefined);
    const spatial = hasOwn(ex, 'spatial') ? ex.spatial : livePorts.spatial;
    const isWalkable = typeof ex.isWalkable === 'function'
      ? ex.isWalkable
      : (typeof livePorts.isWalkable === 'function' ? livePorts.isWalkable : undefined);
    const getEffective = typeof ex.getEffective === 'function'
      ? ex.getEffective
      : (typeof livePorts.getEffective === 'function' ? livePorts.getEffective : undefined);
    const out = { tactics };
    if (canSee !== undefined) out.canSee = canSee;
    if (spatial !== undefined) out.spatial = spatial;
    if (isWalkable !== undefined) out.isWalkable = isWalkable;
    if (getEffective !== undefined) out.getEffective = getEffective;
    return Object.freeze(out);
  }

  function reviewRestore(overrides) {
    let ov = {};
    if (overrides !== undefined) {
      const ovRes = readShallowPlain(overrides, REVIEW_OVERRIDE_KEYS, 'invalid_options', 16);
      if (!ovRes.ok) return rejectSession(ovRes.reason);
      ov = ovRes.value;
    }
    const nextWorld = hasOwn(ov, 'world') && ov.world !== undefined ? ov.world : resolvedWorld;
    let nextSupported = resolvedSupported;
    if (hasOwn(ov, 'supported') && ov.supported !== undefined) {
      const supRes = cloneFrozenPlain(ov.supported, 0, new Set());
      if (isReject(supRes)) return rejectSession(supRes[REJECT_TAG]);
      if (!isPlainRecord(supRes)) return rejectSession('invalid_supported');
      nextSupported = { includeFeatureRegistryDefaults: true, ...supRes };
    }
    const nextRequirements = hasOwn(ov, 'requirements') ? ov.requirements : resolvedRequirements;
    const nextAvailable = hasOwn(ov, 'available') ? ov.available : resolvedAvailable;
    return reviewSeed({
      mode: 'restore',
      world: nextWorld,
      supported: nextSupported,
      ...(nextRequirements !== undefined ? { requirements: nextRequirements } : {}),
      ...(nextAvailable !== undefined ? { available: nextAvailable } : {}),
    });
  }

  function sync(rawState) {
    if (disposed) return fail('disposed');
    let extra = {};
    if (rawState !== undefined) {
      const stRes = readShallowPlain(rawState, SYNC_STATE_KEYS, 'invalid_state', 32);
      if (!stRes.ok) return stRes;
      extra = stRes.value;
    }
    const room = roomOf(game);
    const role = currentAuthority();
    const roomId = room?.roomId ?? null;
    const epoch = room?.worldEffectsStatus?.epoch ?? null;
    let roomChanged = false;
    if (room !== boundRoom || roomId !== boundRoomId || epoch !== boundEpoch || role !== boundRole) {
      boundRoom = room;
      boundRoomId = roomId;
      boundEpoch = epoch;
      boundRole = role;
      roomChanged = true;
      presentation?.invalidate('room_change');
    }
    if (presentation) {
      const rev = game?.unifiedWorld?.residents?.revision;
      presentation.sync({
        online: role !== 'solo',
        inCombat: Boolean(game?.combat?.inCombat),
        worldId: readActiveWorldId(game) ?? worldId,
        revision: isNonNegSafeInt(rev) ? rev : 0,
        saveRevision: stateRevision,
        ...extra,
      });
    }
    return Object.freeze({ ok: true, roomChanged, authority: role, roomId, epoch });
  }

  function snapshot() {
    if (disposed) return fail('disposed');
    if (rows.size === 0 && !hasPersisted) return null;
    const sorted = validateDormantRegions(Array.from(rows.values()), {
      worldId,
      generatorVersion,
      maxRegions,
      requireSorted: false,
    });
    if (!sorted.ok) return sorted;
    return Object.freeze({
      version: SEED_STATE_VERSION,
      worldId,
      generatorVersion,
      profileDigest,
      regions: sorted.regions,
    });
  }

  function prepare(value) {
    if (disposed) return fail('disposed');
    let nextRows;
    let nextHasPersisted;
    if (value === null) {
      nextRows = new Map();
      nextHasPersisted = false;
    } else {
      const checked = validateSeedStateSnapshot(value, {
        worldId,
        generatorVersion,
        expectedProfileDigest: profileDigest,
        maxRegions,
        requireSorted: true,
      });
      if (!checked.ok) return checked;
      const rev = reviewRestore();
      if (!rev.ok) return fail(rev.reason || 'incompatible_seed_state');
      nextRows = new Map();
      for (let i = 0; i < checked.value.regions.length; i += 1) {
        const row = checked.value.regions[i];
        nextRows.set(canonicalRowKey(row), row);
      }
      nextHasPersisted = true;
    }

    let prevRows = null;
    let prevHasPersisted = false;
    let prevRevision = 0;
    let applied = false;
    let committed = false;
    const traceEpochAtPrepare = trace && !trace.getStats().disposed ? trace.getStats().restoreEpoch : null;

    function apply() {
      if (disposed) return fail('disposed');
      if (applied) return fail('invalid_prepare_state');
      prevRows = new Map(rows);
      prevHasPersisted = hasPersisted;
      prevRevision = stateRevision;
      rows = new Map(nextRows);
      hasPersisted = nextHasPersisted;
      stateRevision += 1;
      applied = true;
      return Object.freeze({ ok: true });
    }

    function rollback() {
      if (!applied || committed) return Object.freeze({ ok: true });
      if (!disposed) {
        rows = prevRows;
        hasPersisted = prevHasPersisted;
        stateRevision = prevRevision;
      }
      prevRows = null;
      applied = false;
      return Object.freeze({ ok: true });
    }

    function commit() {
      if (disposed || !applied || committed) return;
      committed = true;
      prevRows = null;
      if (presentation) {
        presentation.invalidate('restore');
        presentation.sync({
          online: currentAuthority() !== 'solo',
          inCombat: Boolean(game?.combat?.inCombat),
          worldId: readActiveWorldId(game) ?? worldId,
          saveRevision: stateRevision,
        });
      }
      if (trace && traceEpochAtPrepare !== null && trace.getStats().restoreEpoch === traceEpochAtPrepare) {
        trace.record({
          kind: 'restore',
          status: 'restored',
          worldId,
          authority: currentAuthority(),
          generatorVersion,
          recordCount: rows.size,
        });
      }
    }

    return Object.freeze({ apply, rollback, commit });
  }

  let handle = null;

  function dispose() {
    if (disposed) return;
    disposed = true;
    try {
      presentation?.dispose();
    } finally {
      try {
        trace?.dispose();
      } finally {
        rows.clear();
        hasPersisted = false;
        boundRoom = null;
        boundRoomId = null;
        boundEpoch = null;
        boundRole = null;
        if (handle !== null && game.seedSession === handle) {
          game.seedSession = null;
        }
      }
    }
  }

  if (hasOwn(opt, 'initialSeedState') && opt.initialSeedState !== undefined && opt.initialSeedState !== null) {
    const staged = prepare(opt.initialSeedState);
    if (!staged || staged.ok === false) {
      dispose();
      return rejectSession(staged?.reason || 'invalid_seed_state', review);
    }
    const appliedRes = staged.apply();
    if (!appliedRes || appliedRes.ok === false) {
      staged.rollback();
      dispose();
      return rejectSession(appliedRes?.reason || 'invalid_seed_state', review);
    }
  }

  const borrowedPortsObj = { seed: activeSeed };
  if (presentation !== null) {
    borrowedPortsObj.dialogue = presentation.dialogue;
    borrowedPortsObj.llm = presentation.llm;
  }
  if (activeSeed.dormant) borrowedPortsObj.pressure = pressurePort;
  if (basePorts.spatial !== undefined) borrowedPortsObj.spatial = basePorts.spatial;
  if (basePorts.getEffective !== undefined) borrowedPortsObj.getEffective = basePorts.getEffective;
  if (basePorts.canSee !== undefined) borrowedPortsObj.canSee = basePorts.canSee;
  if (basePorts.isWalkable !== undefined) borrowedPortsObj.isWalkable = basePorts.isWalkable;
  if (tracedDefaultChooseIntent !== null) borrowedPortsObj.chooseIntent = tracedDefaultChooseIntent;
  if (trace !== null) borrowedPortsObj.onOutcome = trace.onOutcome;
  const borrowedPorts = Object.freeze(borrowedPortsObj);

  const capabilities = Object.freeze({
    enabled: review.enabled,
    disabled: review.disabled,
    gaps: review.gaps,
    residents: activeSeed.residents,
    ecology: activeSeed.ecology,
    tactics: activeSeed.tactics,
    dormant: activeSeed.dormant,
    trace: activeSeed.trace,
    dialogue: Boolean(presentation !== null && hasDialogueConfig),
  });

  handle = Object.freeze({
    ok: true,
    worldId,
    generatorVersion,
    profileDigest,
    mode,
    maxRegions,
    seed: activeSeed,
    review,
    capabilities,
    enabled: review.enabled,
    disabled: review.disabled,
    gaps: review.gaps,
    ports: borrowedPorts,
    presentation,
    trace,
    pressure: pressurePort,
    plantDevelopment: plantDevState.mode === 'enabled'
      ? plantDevState.value
      : (plantDevState.mode === 'disabled' ? false : null),
    supported: resolvedSupported,
    requirements: resolvedRequirements,
    available: resolvedAvailable,
    world: resolvedWorld,
    composePorts,
    consequencePorts: buildConsequencePorts,
    wrapOnCommitted,
    wrapDecide,
    roomOptions,
    joinRoomOptions,
    raidOptions,
    reviewRestore,
    sync,
    snapshot,
    prepare,
    dispose,
    get authority() { return currentAuthority(); },
    get disposed() { return disposed; },
    get regionCount() { return rows.size; },
    get hasDelta() { return rows.size > 0 || hasPersisted; },
    get revision() { return stateRevision; },
  });

  return handle;
}
