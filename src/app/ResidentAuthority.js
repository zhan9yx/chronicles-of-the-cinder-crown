/**
 * @file src/app/ResidentAuthority.js
 * Shared single-source-of-truth read-only resident eligibility evaluation and
 * revocable, room-scoped host resident authority handle (Turn 23 WP-23Z,
 * `docs/TURN23_WORLD_MODEL_PLAN.md` sections 1, 3.1, 3.2, and 3.3).
 *
 * Guarantees:
 * - Zero mutable module state, zero timers, zero randomness, zero DOM/Three.js
 *   or Node-only dependencies, and zero static circular imports.
 * - Strict own enumerable data descriptor inspection on external inputs
 *   (never invokes getters or reads inherited properties); rejects custom
 *   prototypes, symbol keys, non-enumerable properties, dangerous keys
 *   (`__proto__`, `constructor`, `prototype`), cycles, sparse or expando
 *   arrays, async/generator hooks, Promises/thenables, implicit numeric
 *   coercions, and override/bypass fields.
 * - Never mutates `game.party`, `game.worldEntities`, `ResidentInteractions`
 *   offline state (`brain`, `witness`, `defs`, `scene`, `visible`, quotes,
 *   recruited/hostile maps), or caller-supplied objects.
 * - Never reads or substitutes `game.party[0]` for any room actor (host or
 *   guest); every actor context comes solely from `ports.resolveActor`.
 * - Synchronous two-phase `prepare()` returning `{ ok: true, commit, rollback,
 *   abort, publicRows, removed, privateResult, ... }`:
 *   - All fallible checks and projections run before `commit()`.
 *   - `commit()` is single-use and re-verifies authority liveness, room scope,
 *     admission, actor availability, and base revisions/epochs/sight/range.
 *   - Uncommitted steps use `abort()`; committed steps use `rollback()` in
 *     reverse order, reporting cleanup failures alongside the original error.
 *   - Disposing the authority handle automatically aborts pending prepared
 *     transactions in LIFO order without disposing borrowed port services.
 * - Public rows projected by `read()`, `prepare()`, and `sample()` conform to
 *   `ResidentProtocol.readResidentPage` row invariants and omit all private
 *   fields (passports, peer/actor IDs, owners, affinity, inventory, quotes,
 *   dialogue, memories, logs, and secrets).
 *
 * Named exports (all actively consumed by `src/app/ResidentInteractions.js`):
 * - `RESIDENT_INTERACT_RANGE_M`: canonical horizontal interaction reach (4 m).
 *   Consumers: `ResidentInteractions.js` (solo open/trade/eligibility),
 *   planned `WP-23AJ`, `WP-23AN`, `WP-23AW`.
 * - `evaluateResidentEligibility`: pure, read-only eligibility evaluator shared
 *   between solo `ResidentInteractions` and room `ResidentAuthority`.
 *   Consumers: `ResidentInteractions.js`, `ResidentAuthority.js`,
 *   planned `WP-23AJ`, `WP-23AN`, `WP-23AW`.
 * - `createResidentRoomAuthority`: constructs the revocable narrow handle
 *   `{ read, prepare, sample, dispose }` backed by an isolated room working set.
 *   Consumers: `ResidentInteractions.prototype.bindRoomAuthority`,
 *   planned `WP-23AW` (assembled and passed to `WP-23AI`).
 */

import { createNpc, residentRestrictions } from '../ai/npc/LivingNpcActor.js';
import { composeDialogue } from '../ai/npc/NpcKnowledge.js';
import { parseIdentityId } from '../core/IdentityIds.js';
import { readResidentIntent } from '../network/routes/ResidentProtocol.js';
import { SpatialDomainId } from '../physics/SurfaceTypes.js';
import { ResidentScene } from './ResidentScene.js';

/**
 * Canonical horizontal interaction range in meters shared by solo and room
 * resident eligibility checks.
 */
export const RESIDENT_INTERACT_RANGE_M = 4;

const RESIDENT_INTERACT_HEIGHT_M = 2.4;
const MOVE_WRITER_ID = 'resident_interactions';
const MAX_ID_LENGTH = 256;
const MAX_COORD_M = 1e7;
const MAX_SAMPLE_ROWS = 256;
const MAX_FILTER_IDS = 1024;
const MAX_RECORD_KEYS = 64;
const MAX_SANITIZE_DEPTH = 16;
const MAX_SANITIZE_ARRAY = 256;

const TOKEN_ID_RE = /^[^\s\u0000-\u001f\u007f-\u009f]+$/;
const ANIM_STATE_RE = /^[a-z][a-z0-9_]{0,31}$/;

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
  'ignoreRange',
  'ignoreSight',
  'ignoreProtection',
  'ignoreQuest',
  'ignoreRevision',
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

const SOLO_VERBS = new Set(['talk', 'trade', 'recruit', 'fight']);
const ROOM_VERBS = Object.freeze(['fight', 'leave', 'recruit', 'talk', 'trade']);
const ROOM_VERB_SET = new Set(ROOM_VERBS);
const PUBLIC_ROW_VERBS = Object.freeze(['fight', 'recruit', 'talk', 'trade']);
const VALID_ROLES = new Set(['TANK', 'HEALER', 'DPS', 'SUPPORT', 'CC']);
const VALID_TRADE_ACTIONS = new Set(['quote', 'accept']);

const VALID_STANCES = new Set([
  'ALLY',
  'FLEE',
  'FRIENDLY',
  'HOSTILE',
  'NEUTRAL',
  'SURRENDERED',
  'WARY',
]);
const VALID_RESIDENT_STATUSES = new Set([
  'active',
  'busy',
  'down',
  'dead',
  'replaced',
  'recruited',
  'in_combat',
  'missing',
  'deceased',
  'traveling',
  'imprisoned',
  'incapacitated',
]);

const DEF_COPY_KEYS = [
  'authored',
  'stats',
  'factionId',
  'recruitable',
  'essentialPolicy',
  'trade',
  'preferences',
  'professionId',
  'ceiling',
  'tags',
  'homeSlotId',
  'workplaceSlotId',
  'scheduleId',
  'stance',
  'controller',
  'tier',
  'status',
];

const ALLOWED_PORTS_KEYS = new Set([
  'worldId',
  'roomId',
  'epoch',
  'resolveActor',
  'isAdmitted',
  'getRoomScope',
  'isInCombat',
  'listEntities',
  'spatial',
  'requireSpatialEvidence',
  'getPresentQuestBinding',
  'getQuestOverlay',
  'dialogueContextFor',
  'trade',
  'party',
  'clock',
  'regionKeyForNpc',
  'onDispose',
]);

const ALLOWED_READ_KEYS = new Set([
  'npcId',
  'verb',
  'actorId',
  'peerId',
  'expectedRevision',
  'expected',
  'optionId',
  'action',
]);

const ALLOWED_PREPARE_KEYS = new Set([
  'commandId',
  'actorId',
  'peerId',
  'intent',
  'expected',
  'tick',
  'gameSec',
  'nowMs',
  'scope',
]);

const ALLOWED_SAMPLE_KEYS = new Set([
  'npcIds',
  'domainId',
  'floorId',
  'regionId',
  'tick',
  'maxRows',
]);

const ALLOWED_SCOPE_KEYS = new Set(['worldId', 'roomId', 'epoch']);

const ALLOWED_ROOM_EXPECTED_KEYS = new Set([
  'npcId',
  'revision',
  'worldRevision',
  'spatialRevision',
  'bindingEpoch',
  'domainId',
  'floorId',
  'controller',
  'stance',
]);

const ALLOWED_SOLO_EXPECTED_KEYS = new Set([
  'npcId',
  'entity',
  'identityRef',
  'revision',
  'worldRevision',
  'spatialRevision',
  'bindingEpoch',
  'domainId',
  'floorId',
  'controller',
  'stance',
]);

const ALLOWED_ELIGIBILITY_KEYS = new Set([
  'mode',
  'inRoom',
  'inCombat',
  'verb',
  'actor',
  'npc',
  'expected',
  'checkSight',
  'sight',
  'includeVerbRules',
]);

const REQUIRED_HOST_METHODS = [
  'getWorldId',
  'getWorldRevision',
  'getLastFrame',
  'getLastGameSec',
  'isInCombat',
  'getActiveRoomScope',
  'listWorldEntities',
  'getOfflineRecruitedIds',
  'getDefs',
  'getPresentQuestBinding',
  'getHostSceneBinding',
  'getHostController',
  'getBrainNpc',
  'getBrainRecord',
  'getEffectiveStance',
  'isProtectedDown',
  'isSuccessorReplaced',
  'isActiveHostile',
  'getRegistryActor',
  'getScheduleSlot',
  'isTradeRefusedByAffinity',
  'getDialogueContext',
  'getBaseScenePorts',
  'getGameContextForScene',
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

function isSyncFunction(fn) {
  return typeof fn === 'function' && !isAsyncOrGeneratorFunction(fn);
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

function fail(code, reason, reasonZh, extra = null) {
  if (extra) {
    return Object.freeze({ ok: false, code, reason, reasonZh, ...extra });
  }
  return Object.freeze({ ok: false, code, reason, reasonZh });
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

function hasDangerousOwnKey(obj) {
  if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return false;
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    if (typeof keys[i] === 'string' && DANGEROUS_KEYS.has(keys[i])) return true;
  }
  return false;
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

function sanitizeJsonData(value, depth = 0, ancestors = new WeakSet()) {
  if (depth > MAX_SANITIZE_DEPTH) return { ok: false, reason: 'data_too_deep' };
  if (value === null || typeof value === 'boolean') return { ok: true, value };
  if (typeof value === 'string') {
    if (!isWellFormedString(value)) return { ok: false, reason: 'invalid_string' };
    return { ok: true, value };
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { ok: false, reason: 'invalid_number' };
    return { ok: true, value: cleanZero(value) };
  }
  if (typeof value !== 'object') return { ok: false, reason: 'invalid_data_value' };
  if (Array.isArray(value)) {
    const arr = readDenseArray(value, MAX_SANITIZE_ARRAY, 'invalid_array', 'array_too_large', ancestors);
    if (!arr.ok) return arr;
    ancestors.add(value);
    try {
      const items = new Array(arr.value.length);
      for (let i = 0; i < arr.value.length; i += 1) {
        const sub = sanitizeJsonData(arr.value[i], depth + 1, ancestors);
        if (!sub.ok) return sub;
        items[i] = sub.value;
      }
      return { ok: true, value: Object.freeze(items) };
    } finally {
      ancestors.delete(value);
    }
  }
  const rec = scanPlainRecord(value, 'invalid_data_record', MAX_RECORD_KEYS, ancestors);
  if (!rec.ok) return rec;
  ancestors.add(value);
  try {
    const entries = [];
    for (let i = 0; i < rec.keys.length; i += 1) {
      const key = rec.keys[i];
      const val = rec.value[key];
      if (val === undefined) continue;
      const sub = sanitizeJsonData(val, depth + 1, ancestors);
      if (!sub.ok) return sub;
      entries.push([key, sub.value]);
    }
    return { ok: true, value: makeFrozenRecord(entries) };
  } finally {
    ancestors.delete(value);
  }
}

function readPositionStrict(raw, ancestors = null, requireY = true) {
  const rec = scanPlainRecord(raw, 'invalid_position', 8, ancestors);
  if (!rec.ok) return rec;
  for (let i = 0; i < rec.keys.length; i += 1) {
    const k = rec.keys[i];
    if (k !== 'x' && k !== 'y' && k !== 'z') return { ok: false, reason: 'invalid_position' };
  }
  const v = rec.value;
  if (!hasOwn(v, 'x') || !hasOwn(v, 'z')) return { ok: false, reason: 'invalid_position' };
  if (requireY && !hasOwn(v, 'y')) return { ok: false, reason: 'invalid_position' };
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

function readEntityPosition(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const xDesc = Object.getOwnPropertyDescriptor(raw, 'x');
  const yDesc = Object.getOwnPropertyDescriptor(raw, 'y');
  const zDesc = Object.getOwnPropertyDescriptor(raw, 'z');
  const x = xDesc && hasOwn(xDesc, 'value') ? xDesc.value : (typeof raw.x === 'number' ? raw.x : NaN);
  const y = yDesc && hasOwn(yDesc, 'value') ? yDesc.value : (typeof raw.y === 'number' ? raw.y : 0);
  const z = zDesc && hasOwn(zDesc, 'value') ? zDesc.value : (typeof raw.z === 'number' ? raw.z : NaN);
  if (!isFiniteCoord(x) || !isFiniteCoord(y) || !isFiniteCoord(z)) return null;
  return makeFrozenRecord([
    ['x', cleanZero(x)],
    ['y', cleanZero(y)],
    ['z', cleanZero(z)],
  ]);
}

function readEntityInt(entity, key, fallback) {
  if (!entity || typeof entity !== 'object') return fallback;
  const direct = entity[key];
  if (isSafeInt(direct)) return cleanZero(direct);
  const unitVal = entity.unit?.[key];
  if (isSafeInt(unitVal)) return cleanZero(unitVal);
  return fallback;
}

function readTrimmedString(value) {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t.length > 0 ? t : null;
}

function readStringList(raw, maxLen = 64) {
  if (raw === undefined || raw === null) return [];
  const arr = readDenseArray(raw, maxLen, 'invalid_list', 'list_too_large');
  if (!arr.ok) return null;
  const out = [];
  for (let i = 0; i < arr.value.length; i += 1) {
    if (typeof arr.value[i] !== 'string') return null;
    out.push(arr.value[i]);
  }
  return out;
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

function readScopeRecord(raw, ancestors) {
  const rec = scanPlainRecord(raw, 'invalid_scope', 8, ancestors);
  if (!rec.ok) return rec;
  const bad = checkAllowedKeys(rec.keys, ALLOWED_SCOPE_KEYS, () => 'unknown_field');
  if (bad) return { ok: false, reason: bad };
  const v = rec.value;
  if (!hasOwn(v, 'worldId') || !hasOwn(v, 'roomId') || !hasOwn(v, 'epoch')) {
    return { ok: false, reason: 'missing_scope_field' };
  }
  if (!isValidWorldId(v.worldId)) return { ok: false, reason: 'invalid_world_id' };
  if (!isValidRoomId(v.roomId)) return { ok: false, reason: 'invalid_room_id' };
  if (!isCanonicalId(v.epoch)) return { ok: false, reason: 'invalid_epoch' };
  return {
    ok: true,
    value: makeFrozenRecord([
      ['epoch', v.epoch],
      ['roomId', v.roomId],
      ['worldId', v.worldId],
    ]),
  };
}

function readExpectedRecord(raw, mode, ancestors) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  const allowed = mode === 'solo' ? ALLOWED_SOLO_EXPECTED_KEYS : ALLOWED_ROOM_EXPECTED_KEYS;
  const rec = scanPlainRecord(raw, 'invalid_expected', 16, ancestors);
  if (!rec.ok) return rec;
  const bad = checkAllowedKeys(rec.keys, allowed, key =>
    (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_field'));
  if (bad) return { ok: false, reason: bad };
  const v = rec.value;
  const out = Object.create(null);
  for (let i = 0; i < rec.keys.length; i += 1) {
    const key = rec.keys[i];
    const val = v[key];
    if (val === undefined) {
      if (mode === 'room') return { ok: false, reason: 'explicit_undefined' };
      continue;
    }
    if (key === 'npcId' || key === 'controller') {
      if (typeof val !== 'string' || val.length === 0) return { ok: false, reason: 'invalid_expected' };
    } else if (key === 'stance') {
      if (typeof val !== 'string' || !VALID_STANCES.has(val)) return { ok: false, reason: 'invalid_expected' };
    } else if (key === 'revision' || key === 'worldRevision' || key === 'spatialRevision' || key === 'bindingEpoch') {
      if (!isNonNegSafeInt(val)) return { ok: false, reason: 'invalid_expected_revision' };
    } else if (key === 'domainId') {
      if (!isNonNegSafeInt(val)) return { ok: false, reason: 'invalid_expected' };
    } else if (key === 'floorId') {
      if (!isSafeInt(val)) return { ok: false, reason: 'invalid_expected' };
    }
    // `entity` / `identityRef` in solo mode is compared strictly by reference identity.
    out[key] = val;
  }
  return { ok: true, value: out };
}

function readActorInput(raw, mode, ancestors) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  const rec = scanPlainRecord(raw, 'invalid_actor', 32, ancestors);
  if (!rec.ok) return rec;
  for (let i = 0; i < rec.keys.length; i += 1) {
    const key = rec.keys[i];
    if (FORBIDDEN_OVERRIDE_KEYS.has(key)) return { ok: false, reason: 'forbidden_override_field' };
  }
  const v = rec.value;
  if (mode === 'room') {
    if (!hasOwn(v, 'actorId') || !isValidActorId(v.actorId)) {
      return { ok: false, reason: 'invalid_actor_id' };
    }
  } else if (hasOwn(v, 'actorId') && v.actorId !== undefined && v.actorId !== null && typeof v.actorId !== 'string') {
    return { ok: false, reason: 'invalid_actor_id' };
  }
  const actorId = typeof v.actorId === 'string' && v.actorId.length > 0 ? v.actorId : 'hero';
  let peerId = null;
  if (hasOwn(v, 'peerId') && v.peerId !== undefined && v.peerId !== null) {
    if (!isCanonicalId(v.peerId)) return { ok: false, reason: 'invalid_peer_id' };
    peerId = v.peerId;
  }
  let connected = true;
  if (hasOwn(v, 'connected') && v.connected !== undefined) {
    if (typeof v.connected !== 'boolean') return { ok: false, reason: 'invalid_actor' };
    connected = v.connected;
  }
  let alive = true;
  if (hasOwn(v, 'alive') && v.alive !== undefined) {
    if (typeof v.alive !== 'boolean') return { ok: false, reason: 'invalid_actor' };
    alive = v.alive;
  }
  let down = false;
  if (hasOwn(v, 'down') && v.down !== undefined) {
    if (typeof v.down !== 'boolean') return { ok: false, reason: 'invalid_actor' };
    down = v.down;
  }
  let incapacitated = false;
  if (hasOwn(v, 'incapacitated') && v.incapacitated !== undefined) {
    if (typeof v.incapacitated !== 'boolean') return { ok: false, reason: 'invalid_actor' };
    incapacitated = v.incapacitated;
  }
  let animState = null;
  if (hasOwn(v, 'animState') && v.animState !== undefined && v.animState !== null) {
    if (typeof v.animState !== 'string') return { ok: false, reason: 'invalid_actor' };
    animState = v.animState;
  }
  let hp = null;
  if (hasOwn(v, 'hp') && v.hp !== undefined && v.hp !== null) {
    if (!isFiniteNum(v.hp)) return { ok: false, reason: 'invalid_actor' };
    hp = cleanZero(v.hp);
  }
  let inCombat = false;
  if (hasOwn(v, 'inCombat') && v.inCombat !== undefined) {
    if (typeof v.inCombat !== 'boolean') return { ok: false, reason: 'invalid_actor' };
    inCombat = v.inCombat;
  }
  let position = null;
  if (hasOwn(v, 'position') && v.position !== undefined && v.position !== null) {
    const posRes = readPositionStrict(v.position, ancestors, mode === 'room');
    if (!posRes.ok) return posRes;
    position = posRes.value;
  }
  let domainId = null;
  if (hasOwn(v, 'domainId') && v.domainId !== undefined && v.domainId !== null) {
    if (!isSafeInt(v.domainId)) return { ok: false, reason: 'invalid_domain_id' };
    domainId = cleanZero(v.domainId);
  }
  let floorId = null;
  if (hasOwn(v, 'floorId') && v.floorId !== undefined && v.floorId !== null) {
    if (!isSafeInt(v.floorId)) return { ok: false, reason: 'invalid_floor_id' };
    floorId = cleanZero(v.floorId);
  }
  let worldId = null;
  if (hasOwn(v, 'worldId') && v.worldId !== undefined && v.worldId !== null) {
    if (!isValidWorldId(v.worldId)) return { ok: false, reason: 'invalid_world_id' };
    worldId = v.worldId;
  }
  let roomId = null;
  if (hasOwn(v, 'roomId') && v.roomId !== undefined && v.roomId !== null) {
    if (!isValidRoomId(v.roomId)) return { ok: false, reason: 'invalid_room_id' };
    roomId = v.roomId;
  }
  let epoch = null;
  if (hasOwn(v, 'epoch') && v.epoch !== undefined && v.epoch !== null) {
    if (!isCanonicalId(v.epoch)) return { ok: false, reason: 'invalid_epoch' };
    epoch = v.epoch;
  }
  return {
    ok: true,
    value: Object.freeze({
      actorId,
      peerId,
      connected,
      alive,
      down,
      incapacitated,
      animState,
      hp,
      inCombat,
      position,
      domainId,
      floorId,
      worldId,
      roomId,
      epoch,
    }),
  };
}

function readOverlaySummary(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isPlainRecord(raw)) return { ok: false, reason: 'invalid_quest_overlay' };
  if (hasDangerousOwnKey(raw)) return { ok: false, reason: 'dangerous_property' };
  const blockedRes = readOwnData(raw, 'blockedVerbs');
  if (!blockedRes.ok) return { ok: false, reason: blockedRes.reason };
  const blockedVerbs = readStringList(blockedRes.found ? blockedRes.value : [], 32);
  if (blockedVerbs === null) return { ok: false, reason: 'invalid_quest_overlay' };
  const recRes = readOwnData(raw, 'recruitable');
  if (!recRes.ok) return { ok: false, reason: recRes.reason };
  if (recRes.found && recRes.value !== undefined && typeof recRes.value !== 'boolean') {
    return { ok: false, reason: 'invalid_quest_overlay' };
  }
  return {
    ok: true,
    value: {
      blockedVerbs,
      recruitable: recRes.found ? recRes.value : undefined,
    },
  };
}

function readRestrictionsSummary(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isPlainRecord(raw)) return { ok: false, reason: 'invalid_restrictions' };
  if (hasDangerousOwnKey(raw)) return { ok: false, reason: 'dangerous_property' };
  const blockedRes = readOwnData(raw, 'blockedVerbs');
  if (!blockedRes.ok) return { ok: false, reason: blockedRes.reason };
  const blockedVerbs = readStringList(blockedRes.found ? blockedRes.value : [], 32);
  if (blockedVerbs === null) return { ok: false, reason: 'invalid_restrictions' };
  const recRes = readOwnData(raw, 'recruitable');
  const tradeRes = readOwnData(raw, 'tradeEnabled');
  if (!recRes.ok || !tradeRes.ok) return { ok: false, reason: 'accessor_property' };
  return {
    ok: true,
    value: {
      blockedVerbs,
      recruitable: recRes.found ? recRes.value !== false : true,
      tradeEnabled: tradeRes.found ? tradeRes.value !== false : true,
    },
  };
}

function readScheduleSummary(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isPlainRecord(raw)) return { ok: false, reason: 'invalid_schedule' };
  if (hasDangerousOwnKey(raw)) return { ok: false, reason: 'dangerous_property' };
  const availRes = readOwnData(raw, 'availableForInteraction');
  const leaveRes = readOwnData(raw, 'canLeave');
  const blockedRes = readOwnData(raw, 'blockedVerbs');
  const tagRes = readOwnData(raw, 'activityTag');
  if (!availRes.ok || !leaveRes.ok || !blockedRes.ok || !tagRes.ok) {
    return { ok: false, reason: 'accessor_property' };
  }
  const blockedVerbs = readStringList(blockedRes.found ? blockedRes.value : [], 32);
  if (blockedVerbs === null) return { ok: false, reason: 'invalid_schedule' };
  return {
    ok: true,
    value: {
      availableForInteraction: availRes.found ? availRes.value !== false : true,
      canLeave: leaveRes.found ? leaveRes.value !== false : true,
      blockedVerbs,
      activityTag: tagRes.found && typeof tagRes.value === 'string' ? tagRes.value : null,
    },
  };
}

function readSightResult(raw) {
  if (raw === true) return { visible: true, reason: null };
  if (raw === false) return { visible: false, reason: 'occluded' };
  if (raw === null || raw === undefined) return { visible: false, reason: 'no_sight_evidence' };
  if (isThenable(raw)) return { visible: false, reason: 'probe_failed' };
  const rec = scanPlainRecord(raw, 'probe_failed', 16);
  if (!rec.ok) return { visible: false, reason: 'probe_failed' };
  const v = rec.value;
  if (v.visible === true && v.ok !== false) return { visible: true, reason: null };
  const reason = typeof v.reason === 'string' && v.reason.length > 0
    ? v.reason
    : (v.ok === false ? 'probe_failed' : 'occluded');
  return { visible: false, reason };
}

function mergeBlockedReason(verb, fromQuest) {
  if (verb === 'fight') {
    return fail('PROTECTED', fromQuest ? 'quest_protected' : 'protected', '此人受约庇护，不能在此动手。');
  }
  if (verb === 'trade') {
    return fail(
      fromQuest ? 'RESTRICTED' : 'REFUSED',
      fromQuest ? 'quest_protected' : 'trade_disabled',
      fromQuest ? '眼下另有要事，不能答应。' : '今天不做这笔买卖。',
    );
  }
  if (verb === 'recruit') {
    return fail('ON_DUTY', fromQuest ? 'quest_protected' : 'not_recruitable', '我还得守着这里。');
  }
  return fail('RESTRICTED', fromQuest ? 'quest_protected' : 'restricted', '眼下另有要事，不能答应。');
}

function checkExpectedConstraints(expected, npc, mode) {
  if (!expected) return null;
  if (hasOwn(expected, 'npcId') && expected.npcId !== npc.npcId) {
    return fail('STALE_BINDING', 'stale_binding', '交涉对象已变更，请重新选择。');
  }
  if (mode === 'solo') {
    const expRef = hasOwn(expected, 'identityRef') ? expected.identityRef
      : (hasOwn(expected, 'entity') ? expected.entity : undefined);
    if (expRef !== undefined && expRef !== npc.identityRef) {
      return fail('STALE_BINDING', 'stale_binding', '对方状态已变，请重新确认。');
    }
  }
  if (hasOwn(expected, 'revision')) {
    const targetRev = mode === 'room' ? npc.revision : npc.worldRevision;
    if (expected.revision !== targetRev) {
      return fail('STALE_REVISION', 'stale_revision', '情形变了，请重新选择。');
    }
  }
  if (hasOwn(expected, 'worldRevision') && expected.worldRevision !== npc.worldRevision) {
    return fail('STALE_REVISION', 'stale_revision', '情形变了，请重新选择。');
  }
  if (hasOwn(expected, 'spatialRevision') && expected.spatialRevision !== npc.spatialRevision) {
    return fail('STALE_SPATIAL_REVISION', 'stale_spatial_revision', '周围情形变了，请重新确认。');
  }
  if (hasOwn(expected, 'bindingEpoch') && expected.bindingEpoch !== npc.bindingEpoch) {
    return fail('STALE_BINDING', 'stale_binding', '对方状态已变，请重新确认。');
  }
  return null;
}

/**
 * Pure, read-only resident interaction eligibility evaluator shared between
 * solo `ResidentInteractions` and room-scoped `ResidentAuthority`.
 *
 * @param {object} input
 * @returns {Readonly<object>}
 */
export function evaluateResidentEligibility(input) {
  const ancestors = new WeakSet();
  const root = scanPlainRecord(input, 'invalid_eligibility_input', 16, ancestors);
  if (!root.ok) {
    return fail('INVALID_REQUEST', root.reason, '交涉请求无效。');
  }
  const badKey = checkAllowedKeys(root.keys, ALLOWED_ELIGIBILITY_KEYS, key =>
    (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_field'));
  if (badKey) {
    return fail('INVALID_REQUEST', badKey, '交涉请求包含非法字段。');
  }
  const v = root.value;
  if (v.mode !== 'solo' && v.mode !== 'room') {
    return fail('INVALID_REQUEST', 'invalid_mode', '交涉模式无效。');
  }
  const mode = v.mode;
  const inRoom = v.inRoom === true;
  if (hasOwn(v, 'inRoom') && typeof v.inRoom !== 'boolean') {
    return fail('INVALID_REQUEST', 'invalid_in_room', '交涉请求无效。');
  }
  if (hasOwn(v, 'inCombat') && typeof v.inCombat !== 'boolean') {
    return fail('INVALID_REQUEST', 'invalid_in_combat', '交涉请求无效。');
  }
  const inCombat = v.inCombat === true;

  if (mode === 'solo' && inRoom) {
    return fail('IN_ROOM', 'in_room', '多人房间内无法与居民进行此项交涉。');
  }
  if (mode === 'room' && !inRoom) {
    return fail('NOT_IN_ROOM', 'not_in_room', '当前不在有效的多人房间内。');
  }
  if (inCombat) {
    return fail('IN_COMBAT', 'in_combat', '战斗中无法与对方交涉。');
  }

  const verb = v.verb;
  if (mode === 'room' && (typeof verb !== 'string' || !ROOM_VERB_SET.has(verb))) {
    return fail('INVALID_VERB', 'invalid_verb', '不支持的交涉方式。');
  }

  ancestors.add(input);
  let actor;
  let expected;
  let npcRec;
  try {
    const actorRes = readActorInput(v.actor, mode, ancestors);
    if (!actorRes.ok) {
      return fail(
        mode === 'room' ? 'ACTOR_UNAVAILABLE' : 'NO_HERO',
        actorRes.reason,
        '现在无法与对方交涉。',
      );
    }
    actor = actorRes.value;

    const expRes = readExpectedRecord(v.expected, mode, ancestors);
    if (!expRes.ok) {
      const code = expRes.reason === 'invalid_expected_revision' ? 'INVALID_EXPECTED_REVISION' : 'INVALID_REQUEST';
      return fail(code, expRes.reason, '交涉条件无效。');
    }
    expected = expRes.value;

    if (v.npc === undefined || v.npc === null) {
      npcRec = null;
    } else {
      const scannedNpc = scanPlainRecord(v.npc, 'invalid_npc', 36, ancestors);
      if (!scannedNpc.ok) {
        return fail('INVALID_REQUEST', scannedNpc.reason, '目标居民信息无效。');
      }
      for (let i = 0; i < scannedNpc.keys.length; i += 1) {
        if (FORBIDDEN_OVERRIDE_KEYS.has(scannedNpc.keys[i])) {
          return fail('INVALID_REQUEST', 'forbidden_override_field', '目标居民信息包含非法字段。');
        }
      }
      npcRec = scannedNpc.value;
    }
  } finally {
    ancestors.delete(input);
  }

  if (mode === 'solo') {
    if (!actor || !actor.position) {
      return fail('NO_HERO', 'no_hero', '现在无法与对方交涉。');
    }
  } else {
    if (!actor) {
      return fail('ACTOR_UNAVAILABLE', 'actor_unavailable', '当前角色不在线或不可用。');
    }
    if (actor.connected !== true) {
      return fail('DISCONNECTED', 'actor_disconnected', '角色已断线，无法与对方交涉。');
    }
    if (actor.alive !== true || actor.down || actor.incapacitated || actor.animState === 'dead'
        || (actor.hp !== null && actor.hp <= 0)) {
      return fail('ACTOR_UNAVAILABLE', 'actor_unavailable', '当前角色无法进行交涉。');
    }
    if (actor.inCombat) {
      return fail('IN_COMBAT', 'in_combat', '战斗中无法与对方交涉。');
    }
    if (verb !== 'leave') {
      if (!actor.position) {
        return fail('ACTOR_UNAVAILABLE', 'missing_actor_position', '无法确认角色当前位置。');
      }
      if (actor.domainId === null || actor.floorId === null) {
        return fail('ACTOR_UNAVAILABLE', 'missing_actor_location', '无法确认角色所在区域或楼层。');
      }
    }
  }

  if (!npcRec || typeof npcRec.npcId !== 'string' || npcRec.npcId.length === 0) {
    return fail('UNAVAILABLE', 'unavailable', '现在无法与对方交涉。');
  }
  const npcId = npcRec.npcId;
  if (mode === 'room' && actor.actorId === npcId) {
    return fail('INVALID_TARGET', 'self_target', '不能对自己执行此操作。');
  }

  const overlayRes = readOverlaySummary(npcRec.questOverlay);
  if (!overlayRes.ok) {
    return fail('INVALID_REQUEST', overlayRes.reason, '目标任务保护信息无效。');
  }
  const overlay = overlayRes.value;

  const npcStatus = typeof npcRec.status === 'string' ? npcRec.status : 'active';
  const npcRevision = isNonNegSafeInt(npcRec.revision) ? cleanZero(npcRec.revision) : 0;
  const worldRevision = isNonNegSafeInt(npcRec.worldRevision) ? cleanZero(npcRec.worldRevision) : 0;
  const spatialRevision = isNonNegSafeInt(npcRec.spatialRevision) ? cleanZero(npcRec.spatialRevision) : 0;
  const bindingEpoch = isNonNegSafeInt(npcRec.bindingEpoch) ? cleanZero(npcRec.bindingEpoch) : 0;
  const npcStance = typeof npcRec.stance === 'string' && VALID_STANCES.has(npcRec.stance)
    ? npcRec.stance
    : 'NEUTRAL';
  const activeController = typeof npcRec.controller === 'string' && npcRec.controller.length > 0
    ? npcRec.controller
    : 'npc_ai';
  const npcMeta = {
    npcId,
    revision: npcRevision,
    worldRevision,
    spatialRevision,
    bindingEpoch,
    identityRef: hasOwn(npcRec, 'identityRef') ? npcRec.identityRef : undefined,
  };

  // Room `leave` applies to a recruited companion removed from the open scene.
  if (mode === 'room' && verb === 'leave') {
    if (npcRec.alive === false || npcStatus === 'dead' || npcStatus === 'deceased') {
      return fail('UNAVAILABLE', 'npc_dead', '对方已经阵亡，无法离队归位。');
    }
    if (npcStatus === 'replaced') {
      return fail('UNAVAILABLE', 'npc_replaced', '对方已不在场。');
    }
    const ownerId = typeof npcRec.roomRecruitedBy === 'string' ? npcRec.roomRecruitedBy : null;
    if (npcStatus !== 'recruited' || !ownerId) {
      return fail('NOT_JOINED', 'not_joined', '对方不在当前房间的同行名单中。');
    }
    if (ownerId !== actor.actorId) {
      return fail('NOT_OWNER', 'not_owner', '只能遣散由自己招募的同行居民。');
    }
    const expErr = checkExpectedConstraints(expected, npcMeta, mode);
    if (expErr) return expErr;
    if (overlay && overlay.blockedVerbs.includes('leave')) {
      return mergeBlockedReason('leave', true);
    }
    const leaveDomain = isSafeInt(npcRec.domainId) ? cleanZero(npcRec.domainId)
      : (actor.domainId !== null ? actor.domainId : SpatialDomainId.OVERWORLD);
    const leaveFloor = isSafeInt(npcRec.floorId) ? cleanZero(npcRec.floorId)
      : (actor.floorId !== null ? actor.floorId : 0);
    return Object.freeze({
      ok: true,
      mode,
      verb,
      actorId: actor.actorId,
      npcId,
      domainId: leaveDomain,
      floorId: leaveFloor,
      distanceM: 0,
      deltaY: 0,
      spatialRevision,
      bindingEpoch,
      revision: npcRevision,
      controller: activeController,
      stance: npcStance,
      questProtected: Boolean(overlay),
    });
  }

  let npcPos = null;
  if (hasOwn(npcRec, 'position') && npcRec.position !== undefined && npcRec.position !== null) {
    const posRes = readPositionStrict(npcRec.position, new WeakSet(), false);
    if (posRes.ok) npcPos = posRes.value;
  }

  if (mode === 'room') {
    if (npcStatus === 'recruited') {
      return fail('ALREADY_JOINED', 'already_recruited', '对方已经加入他人队伍。');
    }
    if (npcRec.alive === false || npcStatus === 'dead' || npcStatus === 'deceased') {
      return fail('UNAVAILABLE', 'npc_dead', '人已经不在这里了。');
    }
    if (npcStatus === 'replaced') {
      return fail('UNAVAILABLE', 'npc_replaced', '人已经不在这里了。');
    }
    if (npcStatus === 'down' || npcRec.protectedDown === true) {
      return fail('UNAVAILABLE', 'npc_down', '人还没醒，等醒了再来吧。');
    }
    if (npcStatus === 'in_combat') {
      return fail('IN_COMBAT', 'npc_in_combat', '对方正在战斗中，无法交涉。');
    }
    if (npcStatus !== 'active') {
      return fail('UNAVAILABLE', 'npc_unavailable', '现在无法与对方交涉。');
    }
  }

  if (npcRec.present !== true || npcRec.isResident !== true || npcRec.removed === true
      || npcRec.alive === false || !npcPos) {
    return fail('UNAVAILABLE', 'unavailable', '现在无法与对方交涉。');
  }

  const expErr = checkExpectedConstraints(expected, npcMeta, mode);
  if (expErr) return expErr;

  const actorDomain = actor.domainId !== null ? actor.domainId : SpatialDomainId.OVERWORLD;
  const actorFloor = actor.floorId !== null ? actor.floorId : 0;
  const npcDomain = isSafeInt(npcRec.domainId) ? cleanZero(npcRec.domainId)
    : (mode === 'room' ? null : SpatialDomainId.OVERWORLD);
  const npcFloor = isSafeInt(npcRec.floorId) ? cleanZero(npcRec.floorId)
    : (mode === 'room' ? null : 0);

  if (npcDomain === null || npcFloor === null) {
    return fail('UNAVAILABLE', 'missing_npc_location', '无法确认对方所在区域或楼层。');
  }
  if (actorDomain !== npcDomain) {
    return fail('DOMAIN_MISMATCH', 'domain_mismatch', '不在同一区域，无法交涉。');
  }
  if (actorFloor !== npcFloor) {
    return fail('FLOOR_MISMATCH', 'floor_mismatch', '不在同一楼层，无法交涉。');
  }
  if (expected && hasOwn(expected, 'domainId') && expected.domainId !== npcDomain) {
    return fail('DOMAIN_MISMATCH', 'domain_mismatch', '不在同一区域，无法交涉。');
  }
  if (expected && hasOwn(expected, 'floorId') && expected.floorId !== npcFloor) {
    return fail('FLOOR_MISMATCH', 'floor_mismatch', '不在同一楼层，无法交涉。');
  }

  const distanceM = Math.hypot(actor.position.x - npcPos.x, actor.position.z - npcPos.z);
  const deltaY = Math.abs(actor.position.y - npcPos.y);
  if (distanceM > RESIDENT_INTERACT_RANGE_M || deltaY > RESIDENT_INTERACT_HEIGHT_M) {
    return fail('OUT_OF_RANGE', 'out_of_range', '离得太远了，走近些再说。');
  }

  let sight;
  if (hasOwn(v, 'checkSight') && v.checkSight !== undefined) {
    if (!isSyncFunction(v.checkSight)) {
      return fail('INVALID_REQUEST', 'async_hook_unsupported', '视线校验端口无效。');
    }
    try {
      const rawSight = v.checkSight(actor.position, npcPos, {
        domainId: actorDomain,
        floorId: actorFloor,
        revision: spatialRevision,
        requireStrict: mode === 'room' || verb === 'fight',
      });
      sight = readSightResult(rawSight);
    } catch {
      sight = { visible: false, reason: 'probe_failed' };
    }
  } else if (hasOwn(v, 'sight') && v.sight !== undefined) {
    sight = readSightResult(v.sight);
  } else if (mode === 'room') {
    sight = { visible: false, reason: 'no_sight_evidence' };
  } else {
    sight = { visible: true, reason: null };
  }

  if (!sight.visible) {
    const code = sight.reason === 'occluded' ? 'OCCLUDED' : 'NO_SIGHT_EVIDENCE';
    const reason = sight.reason === 'occluded' ? 'occluded'
      : (sight.reason === 'stale_revision' ? 'stale_spatial_revision'
        : (sight.reason === 'probe_failed' ? 'probe_failed' : 'no_sight_evidence'));
    const reasonZh = sight.reason === 'no_sight_evidence' || sight.reason === 'probe_failed'
      ? '视线无法确认，不能贸然交涉。'
      : '视线受阻，无法与对方交涉。';
    return fail(code, reason, reasonZh);
  }

  const entityController = typeof npcRec.entityController === 'string' && npcRec.entityController.length > 0
    ? npcRec.entityController
    : null;
  const sceneController = typeof npcRec.sceneController === 'string' && npcRec.sceneController.length > 0
    ? npcRec.sceneController
    : null;
  if (activeController !== 'npc_ai'
      || (entityController && entityController !== 'npc_ai')
      || (sceneController && sceneController !== 'npc_ai' && sceneController !== MOVE_WRITER_ID)) {
    return fail('CONTROL_CONFLICT', 'control_conflict', '对方眼下不由自己做主。');
  }
  if (expected && hasOwn(expected, 'controller') && expected.controller !== activeController) {
    return fail('CONTROL_CONFLICT', 'control_conflict', '对方控制权已变更。');
  }
  if (npcRec.protectedDown === true) {
    return fail('UNAVAILABLE', 'npc_down', '人还没醒，等醒了再来吧。');
  }
  if (expected && hasOwn(expected, 'stance') && verb !== 'fight' && expected.stance !== npcStance) {
    return fail('STATE_CHANGED', 'state_changed', '对方态度变了，请重新确认。');
  }

  if (overlay) {
    if (typeof verb === 'string' && overlay.blockedVerbs.includes(verb)) {
      return mergeBlockedReason(verb, true);
    }
    if (verb === 'recruit' && overlay.recruitable === false) {
      return mergeBlockedReason('recruit', true);
    }
  }

  const includeVerbRules = v.includeVerbRules === true || (v.includeVerbRules === undefined && mode === 'room');
  if (includeVerbRules && typeof verb === 'string') {
    const restRes = readRestrictionsSummary(npcRec.restrictions);
    if (!restRes.ok) {
      return fail('INVALID_REQUEST', restRes.reason, '居民限制信息无效。');
    }
    const restrictions = restRes.value;
    if (restrictions) {
      if (restrictions.blockedVerbs.includes(verb)) {
        return mergeBlockedReason(verb, false);
      }
      if (verb === 'trade' && restrictions.tradeEnabled === false) {
        return fail('REFUSED', 'trade_disabled', '今天不做这笔买卖。');
      }
      if (verb === 'recruit' && restrictions.recruitable === false) {
        return fail('ON_DUTY', 'not_recruitable', '我还得守着这里。');
      }
    }
    if (verb !== 'fight' && (npcStance === 'HOSTILE' || npcStance === 'FLEE')) {
      return fail('HOSTILE', 'hostile', '你先退开，别再靠近我！');
    }
    const schedRes = readScheduleSummary(npcRec.schedule);
    if (!schedRes.ok) {
      return fail('INVALID_REQUEST', schedRes.reason, '居民日程信息无效。');
    }
    const schedule = schedRes.value;
    if (schedule && verb !== 'fight'
        && (schedule.availableForInteraction === false || schedule.blockedVerbs.includes(verb))) {
      const reasonZh = schedule.activityTag === 'night_sleep'
        ? '屋里已经熄灯，天亮再来吧。'
        : '眼下走不开，等我忙完吧。';
      return fail('SCHEDULE_CONFLICT', 'schedule_conflict', reasonZh);
    }
    if (verb === 'recruit') {
      if (npcRec.joinedBy) {
        return fail('ALREADY_JOINED', 'already_joined', '我已经有队伍了。');
      }
      if (schedule && schedule.canLeave === false) {
        return fail('ON_DUTY', 'on_duty', '我还得守着这里。');
      }
      if (hasOwn(npcRec, 'role') && npcRec.role !== undefined && !VALID_ROLES.has(npcRec.role)) {
        return fail('NO_SLOT', 'no_slot', '队里没合适的位置。');
      }
      if (hasOwn(npcRec, 'squadIndex') && npcRec.squadIndex !== undefined
          && (!isNonNegSafeInt(npcRec.squadIndex) || npcRec.squadIndex > 3)) {
        return fail('NO_SLOT', 'no_slot', '队里没合适的位置。');
      }
    }
    if (verb === 'trade' && npcRec.tradeRefused === true) {
      return fail('REFUSED', 'trade_refused', '今天不做这笔买卖。');
    }
  }

  return Object.freeze({
    ok: true,
    mode,
    verb: typeof verb === 'string' && SOLO_VERBS.has(verb) ? verb : (typeof verb === 'string' ? verb : null),
    actorId: actor.actorId,
    npcId,
    domainId: npcDomain,
    floorId: npcFloor,
    distanceM,
    deltaY,
    spatialRevision,
    bindingEpoch,
    revision: npcRevision,
    controller: activeController,
    stance: npcStance,
    questProtected: Boolean(overlay),
  });
}

function buildPublicRow({ npcId, status, position, actions, revision, stance, animState }) {
  const safeStatus = VALID_RESIDENT_STATUSES.has(status) ? status : 'active';
  const sortedActions = [...new Set(actions.filter(a => ROOM_VERB_SET.has(a)))].sort(compareCodePoint);
  const safePos = makeFrozenRecord([
    ['x', cleanZero(position.x)],
    ['y', cleanZero(position.y)],
    ['z', cleanZero(position.z)],
  ]);
  const entries = [
    ['actions', Object.freeze(sortedActions)],
    ['npcId', npcId],
    ['position', safePos],
    ['revision', cleanZero(revision)],
    ['status', safeStatus],
  ];
  if (typeof animState === 'string' && ANIM_STATE_RE.test(animState)) {
    entries.push(['animState', animState]);
  }
  if (typeof stance === 'string' && VALID_STANCES.has(stance)) {
    entries.push(['stance', stance]);
  }
  return makeFrozenRecord(entries);
}

function validateHostBridge(host) {
  if (!host || typeof host !== 'object') return false;
  for (let i = 0; i < REQUIRED_HOST_METHODS.length; i += 1) {
    if (!isSyncFunction(host[REQUIRED_HOST_METHODS[i]])) return false;
  }
  if (host.buildTopicChipsUiList !== null && host.buildTopicChipsUiList !== undefined
      && !isSyncFunction(host.buildTopicChipsUiList)) {
    return false;
  }
  if (host.onRegister !== undefined && !isSyncFunction(host.onRegister)) return false;
  if (host.onUnregister !== undefined && !isSyncFunction(host.onUnregister)) return false;
  return true;
}

function parseTradePort(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
    return { ok: false, reason: 'invalid_trade_port' };
  }
  const quoteRes = readServiceMethod(raw, 'quote');
  const prepareRes = readServiceMethod(raw, 'prepare');
  const canTradeRes = readServiceMethod(raw, 'canTrade');
  if (!quoteRes.ok) return { ok: false, reason: quoteRes.reason };
  if (!prepareRes.ok) return { ok: false, reason: prepareRes.reason };
  if (!canTradeRes.ok) return { ok: false, reason: canTradeRes.reason };
  if (!quoteRes.present && !prepareRes.present) {
    return { ok: false, reason: 'invalid_trade_port' };
  }
  return {
    ok: true,
    value: Object.freeze({
      quote: quoteRes.fn,
      prepare: prepareRes.fn,
      canTrade: canTradeRes.fn,
    }),
  };
}

function parsePartyPort(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
    return { ok: false, reason: 'invalid_party_port' };
  }
  const recruitRes = readServiceMethod(raw, 'prepareRecruit');
  const leaveRes = readServiceMethod(raw, 'prepareLeave');
  const fightRes = readServiceMethod(raw, 'prepareFight');
  const getRecRes = readServiceMethod(raw, 'getRecruited');
  if (!recruitRes.ok) return { ok: false, reason: recruitRes.reason };
  if (!leaveRes.ok) return { ok: false, reason: leaveRes.reason };
  if (!fightRes.ok) return { ok: false, reason: fightRes.reason };
  if (!getRecRes.ok) return { ok: false, reason: getRecRes.reason };
  if (!recruitRes.present && !leaveRes.present && !fightRes.present) {
    return { ok: false, reason: 'invalid_party_port' };
  }
  return {
    ok: true,
    value: Object.freeze({
      prepareRecruit: recruitRes.fn,
      prepareLeave: leaveRes.fn,
      prepareFight: fightRes.fn,
      getRecruited: getRecRes.fn,
    }),
  };
}

function parseClockPort(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw === 'function') {
    if (isAsyncOrGeneratorFunction(raw)) return { ok: false, reason: 'async_hook_unsupported' };
    return { ok: true, value: Object.freeze({ now: raw, getTick: null, getGameSec: null }) };
  }
  if (typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
    return { ok: false, reason: 'invalid_clock_port' };
  }
  const nowRes = readServiceMethod(raw, 'now');
  const tickRes = readServiceMethod(raw, 'getTick');
  const secRes = readServiceMethod(raw, 'getGameSec');
  if (!nowRes.ok) return { ok: false, reason: nowRes.reason };
  if (!tickRes.ok) return { ok: false, reason: tickRes.reason };
  if (!secRes.ok) return { ok: false, reason: secRes.reason };
  return {
    ok: true,
    value: Object.freeze({ now: nowRes.fn, getTick: tickRes.fn, getGameSec: secRes.fn }),
  };
}

function parsePorts(ports, expectedWorldId) {
  const scanned = scanPlainRecord(ports, 'invalid_ports', 32);
  if (!scanned.ok) return scanned;
  const v = scanned.value;
  if (v.authority === 'guest' || v.authority === 'client'
      || v.role === 'guest' || v.role === 'client' || v.isHost === false) {
    return { ok: false, reason: 'guest_authority_forbidden' };
  }
  const bad = checkAllowedKeys(scanned.keys, ALLOWED_PORTS_KEYS, key =>
    (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_port'));
  if (bad) return { ok: false, reason: bad };

  if (!isValidWorldId(v.worldId)) return { ok: false, reason: 'invalid_world_id' };
  if (expectedWorldId && v.worldId !== expectedWorldId) return { ok: false, reason: 'world_mismatch' };
  if (!isValidRoomId(v.roomId)) return { ok: false, reason: 'invalid_room_id' };
  if (!isCanonicalId(v.epoch)) return { ok: false, reason: 'invalid_epoch' };

  if (!hasOwn(v, 'resolveActor') || typeof v.resolveActor !== 'function') {
    return { ok: false, reason: 'missing_actor_resolver' };
  }
  if (isAsyncOrGeneratorFunction(v.resolveActor)) {
    return { ok: false, reason: 'async_hook_unsupported' };
  }

  const optionalFns = [
    'isAdmitted',
    'getRoomScope',
    'isInCombat',
    'listEntities',
    'getPresentQuestBinding',
    'getQuestOverlay',
    'dialogueContextFor',
    'regionKeyForNpc',
    'onDispose',
  ];
  for (let i = 0; i < optionalFns.length; i += 1) {
    const key = optionalFns[i];
    if (hasOwn(v, key) && v[key] !== undefined) {
      if (typeof v[key] !== 'function') return { ok: false, reason: 'invalid_ports' };
      if (isAsyncOrGeneratorFunction(v[key])) return { ok: false, reason: 'async_hook_unsupported' };
    }
  }

  if (hasOwn(v, 'requireSpatialEvidence') && v.requireSpatialEvidence !== undefined
      && typeof v.requireSpatialEvidence !== 'boolean') {
    return { ok: false, reason: 'invalid_ports' };
  }

  let spatial = undefined;
  if (hasOwn(v, 'spatial') && v.spatial !== undefined && v.spatial !== null) {
    if (typeof v.spatial !== 'object' || Array.isArray(v.spatial) || isThenable(v.spatial)
        || hasDangerousOwnKey(v.spatial)) {
      return { ok: false, reason: 'invalid_spatial_port' };
    }
    const checkRes = readServiceMethod(v.spatial, 'check');
    if (!checkRes.ok || !checkRes.present) {
      return { ok: false, reason: checkRes.ok ? 'invalid_spatial_port' : checkRes.reason };
    }
    spatial = v.spatial;
  }

  const tradeRes = parseTradePort(v.trade);
  if (!tradeRes.ok) return tradeRes;
  const partyRes = parsePartyPort(v.party);
  if (!partyRes.ok) return partyRes;
  const clockRes = parseClockPort(v.clock);
  if (!clockRes.ok) return clockRes;

  return {
    ok: true,
    value: Object.freeze({
      worldId: v.worldId,
      roomId: v.roomId,
      epoch: v.epoch,
      scope: makeFrozenRecord([
        ['epoch', v.epoch],
        ['roomId', v.roomId],
        ['worldId', v.worldId],
      ]),
      resolveActor: v.resolveActor,
      isAdmitted: v.isAdmitted ?? null,
      getRoomScope: v.getRoomScope ?? null,
      isInCombat: v.isInCombat ?? null,
      listEntities: v.listEntities ?? null,
      spatial,
      requireSpatialEvidence: v.requireSpatialEvidence,
      getPresentQuestBinding: v.getPresentQuestBinding ?? null,
      getQuestOverlay: v.getQuestOverlay ?? null,
      dialogueContextFor: v.dialogueContextFor ?? null,
      regionKeyForNpc: v.regionKeyForNpc ?? null,
      onDispose: v.onDispose ?? null,
      trade: tradeRes.value,
      party: partyRes.value,
      clock: clockRes.value,
    }),
  };
}

function makeClosedHandle(code, reason, reasonZh) {
  const closed = fail(code, reason, reasonZh);
  return Object.freeze({
    read: () => closed,
    prepare: () => closed,
    sample: () => closed,
    dispose: () => Object.freeze({ ok: true, disposed: true }),
  });
}

function mergeQuestOverlays(base, extra) {
  if (!base && !extra) return null;
  if (!base) return extra;
  if (!extra) return base;
  const blocked = new Set([...(base.blockedVerbs ?? []), ...(extra.blockedVerbs ?? [])]);
  const recruitable = base.recruitable === false || extra.recruitable === false
    ? false
    : (base.recruitable !== undefined ? base.recruitable : extra.recruitable);
  const mergeList = (a, b) => {
    const out = [];
    const seen = new Set();
    for (const list of [a, b]) {
      if (!Array.isArray(list)) continue;
      for (let i = 0; i < list.length; i += 1) {
        const item = list[i];
        const key = typeof item === 'string' ? item : readTrimmedString(item?.id);
        if (key && seen.has(key)) continue;
        if (key) seen.add(key);
        out.push(item);
      }
    }
    return Object.freeze(out);
  };
  return Object.freeze({
    blockedVerbs: Object.freeze([...blocked].sort(compareCodePoint)),
    recruitable,
    essentialPolicy: extra.essentialPolicy ?? base.essentialPolicy ?? 'KNOCKOUT_ONLY',
    facts: mergeList(base.facts, extra.facts),
    options: mergeList(base.options, extra.options),
    authored: Object.freeze({ ...(base.authored ?? null), ...(extra.authored ?? null) }),
  });
}

function parseExternalQuestOverlay(raw) {
  if (raw === undefined || raw === null) return null;
  const rec = scanPlainRecord(raw, 'invalid_quest_overlay', 24);
  if (!rec.ok) return null;
  const v = rec.value;
  const blocked = readStringList(v.blockedVerbs, 32);
  if (blocked === null) return null;
  const facts = Array.isArray(v.facts) ? v.facts : [];
  const options = Array.isArray(v.options) ? v.options : [];
  return Object.freeze({
    blockedVerbs: Object.freeze([...new Set(blocked)].sort(compareCodePoint)),
    recruitable: typeof v.recruitable === 'boolean' ? v.recruitable : undefined,
    essentialPolicy: typeof v.essentialPolicy === 'string' ? v.essentialPolicy : undefined,
    facts: Object.freeze(facts.map(f => (f && typeof f === 'object' ? structuredClone(f) : f))),
    options: Object.freeze(options.map(o => (o && typeof o === 'object' ? structuredClone(o) : o))),
    authored: isPlainRecord(v.authored) ? Object.freeze(structuredClone(v.authored)) : Object.freeze({}),
  });
}

function buildIsolatedResidentRecord(npcId, entity, binding, roomScene) {
  const explicitResidentId = binding?.residentId ?? null;
  const live = explicitResidentId ? roomScene.readLivingResident(explicitResidentId) : null;
  const def = {
    actorId: npcId,
    ...(explicitResidentId ? { residentId: explicitResidentId } : null),
    inventoryId: binding?.inventoryId ?? npcId,
  };
  if (entity && typeof entity === 'object') {
    for (let i = 0; i < DEF_COPY_KEYS.length; i += 1) {
      const k = DEF_COPY_KEYS[i];
      if (entity[k] !== undefined && entity[k] !== null) {
        def[k] = structuredClone(entity[k]);
      }
    }
    if (entity.questId || entity.kind === 'seed_quest_npc') {
      def.tier = 2;
      if (def.essentialPolicy === undefined) def.essentialPolicy = 'KNOCKOUT_ONLY';
      if (def.recruitable === undefined) def.recruitable = false;
    }
  }
  const merged = { ...(live ?? null), ...def, actorId: npcId };
  if (live?.preferences || def.preferences) {
    merged.preferences = { ...(live?.preferences ?? null), ...(def.preferences ?? null) };
  }
  if (live?.stats || def.stats) {
    merged.stats = { ...(live?.stats ?? null), ...(def.stats ?? null) };
  }
  if (explicitResidentId !== null) merged.residentId = explicitResidentId;
  else delete merged.residentId;
  if (!merged.inventoryId) merged.inventoryId = npcId;
  return merged;
}

function tryAbortDelegate(delegate, cleanupErrors) {
  if (!delegate || typeof delegate.abort !== 'function') return;
  try {
    const res = delegate.abort();
    if (isThenable(res)) {
      cleanupErrors.push('delegate_abort_returned_thenable');
    } else if (res && typeof res === 'object') {
      const okRes = readOwnData(res, 'ok');
      if (!okRes.ok || okRes.value === false) {
        cleanupErrors.push('delegate_abort_failed');
      }
    }
  } catch (err) {
    cleanupErrors.push(`delegate_abort_threw:${toErrorMessage(err)}`);
  }
}

function tryRollbackDelegate(delegate, cleanupErrors) {
  if (!delegate || typeof delegate.rollback !== 'function') return false;
  try {
    const res = delegate.rollback();
    if (isThenable(res)) {
      cleanupErrors.push('delegate_rollback_returned_thenable');
      return false;
    }
    if (res && typeof res === 'object') {
      const okRes = readOwnData(res, 'ok');
      if (!okRes.ok || okRes.value === false) {
        const reasonRes = readOwnData(res, 'reason');
        const msg = reasonRes.ok && typeof reasonRes.value === 'string'
          ? reasonRes.value
          : 'delegate_rollback_failed';
        cleanupErrors.push(msg);
        return false;
      }
    }
    return true;
  } catch (err) {
    cleanupErrors.push(`delegate_rollback_threw:${toErrorMessage(err)}`);
    return false;
  }
}

function parseDelegatePrepareResult(raw, requireHooks) {
  if (isThenable(raw)) return { ok: false, reason: 'async_result_unsupported' };
  const rec = scanPlainRecord(raw, 'invalid_delegate_result', 32);
  if (!rec.ok) return rec;
  const v = rec.value;
  if (typeof v.ok !== 'boolean') return { ok: false, reason: 'invalid_delegate_result' };
  if (!v.ok) {
    return {
      ok: false,
      delegateRejected: true,
      code: typeof v.code === 'string' && v.code.length > 0 ? v.code : 'DELEGATE_REJECTED',
      reason: typeof v.reason === 'string' && v.reason.length > 0 ? v.reason : 'delegate_rejected',
      reasonZh: typeof v.reasonZh === 'string' && v.reasonZh.length > 0 ? v.reasonZh : '操作未能通过校验。',
    };
  }
  const hasCommit = hasOwn(v, 'commit') && v.commit !== undefined;
  const hasRollback = hasOwn(v, 'rollback') && v.rollback !== undefined;
  const hasAbort = hasOwn(v, 'abort') && v.abort !== undefined;
  if (requireHooks && (!hasCommit || !hasRollback || !hasAbort)) {
    const abortFn = hasAbort && isSyncFunction(v.abort) ? v.abort : null;
    return { ok: false, reason: 'non_reversible_delegate', abortFn };
  }
  if ((hasCommit && !isSyncFunction(v.commit))
      || (hasRollback && !isSyncFunction(v.rollback))
      || (hasAbort && !isSyncFunction(v.abort))) {
    const abortFn = hasAbort && isSyncFunction(v.abort) ? v.abort : null;
    return { ok: false, reason: 'async_hook_unsupported', abortFn };
  }
  if ((hasCommit || hasRollback || hasAbort) && !(hasCommit && hasRollback && hasAbort)) {
    const abortFn = hasAbort && isSyncFunction(v.abort) ? v.abort : null;
    return { ok: false, reason: 'non_reversible_delegate', abortFn };
  }
  return {
    ok: true,
    value: v,
    hooks: hasCommit ? { commit: v.commit, rollback: v.rollback, abort: v.abort } : null,
  };
}

function mergeDialogLists(baseList, extraList) {
  const out = [];
  const seen = new Set();
  for (const list of [baseList, extraList]) {
    if (!Array.isArray(list)) continue;
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      const key = typeof item === 'string' ? item : readTrimmedString(item?.id);
      if (key && seen.has(key)) continue;
      if (key) seen.add(key);
      out.push(item);
    }
  }
  return out;
}

/**
 * Constructs a revocable, room-scoped resident authority handle
 * `{ read, prepare, sample, dispose }`. Normally invoked via
 * `ResidentInteractions.prototype.bindRoomAuthority(ports)`.
 *
 * Invalid `host` or `ports` produce a fail-closed handle without modifying or
 * revoking any active binding on `host`.
 *
 * @param {object} host
 * @param {object} ports
 * @returns {Readonly<{ read: Function, prepare: Function, sample: Function, dispose: Function }>}
 */
export function createResidentRoomAuthority(host, ports) {
  if (!validateHostBridge(host)) {
    return makeClosedHandle('INVALID_HOST', 'invalid_host_bridge', '主机居民桥接无效。');
  }
  const hostWorldId = host.getWorldId();
  const parsed = parsePorts(ports, hostWorldId);
  if (!parsed.ok) {
    const code = parsed.reason === 'guest_authority_forbidden' ? 'GUEST_AUTHORITY'
      : (parsed.reason === 'world_mismatch' ? 'CROSS_WORLD' : 'INVALID_PORTS');
    return makeClosedHandle(code, parsed.reason, '房间居民权限配置无效。');
  }
  const cfg = parsed.value;

  const initialHostScope = host.getActiveRoomScope();
  if (initialHostScope) {
    if (initialHostScope.role === 'guest' || initialHostScope.role === 'client'
        || initialHostScope.authority === 'guest' || initialHostScope.authority === 'client'
        || initialHostScope.isHost === false) {
      return makeClosedHandle('GUEST_AUTHORITY', 'guest_authority_forbidden', '访客端不能绑定房主居民权威。');
    }
    if (initialHostScope.roomId !== cfg.roomId) {
      return makeClosedHandle('SCOPE_MISMATCH', 'room_scope_mismatch', '房间标识不匹配。');
    }
    if (initialHostScope.worldId && initialHostScope.worldId !== cfg.worldId) {
      return makeClosedHandle('CROSS_WORLD', 'world_mismatch', '世界标识不匹配。');
    }
    if (initialHostScope.epoch && initialHostScope.epoch !== cfg.epoch) {
      return makeClosedHandle('SCOPE_MISMATCH', 'room_scope_mismatch', '房间代次不匹配。');
    }
  } else if (!cfg.getRoomScope) {
    return makeClosedHandle('NOT_IN_ROOM', 'not_in_room', '当前不在有效的多人房间内。');
  }

  let disposed = false;
  let roomRevision = 0;
  // Per-NPC room working set, strictly isolated from offline ResidentInteractions maps.
  const roomState = new Map();
  const activePrepared = new Set();
  const hasCustomEntities = cfg.listEntities !== null;

  const roomGameView = {
    activeWorldId: cfg.worldId,
    party: Object.freeze([]),
    worldEntities: [],
    livingPopulationRegistry: null,
    seedQuestRuntime: null,
    spatialWorld: null,
    worldPorts: null,
  };
  const baseScenePorts = host.getBaseScenePorts() ?? {};
  const roomScenePorts = {
    worldId: cfg.worldId,
    ...(cfg.spatial !== undefined
      ? { spatial: cfg.spatial }
      : (baseScenePorts.spatial !== undefined ? { spatial: baseScenePorts.spatial } : null)),
    ...(baseScenePorts.visible !== undefined ? { visible: baseScenePorts.visible } : null),
    requireSpatialEvidence: cfg.requireSpatialEvidence !== undefined
      ? cfg.requireSpatialEvidence
      : baseScenePorts.requireSpatialEvidence === true,
  };
  const roomScene = new ResidentScene(roomGameView, roomScenePorts);

  const checkSight = (from, to, opts) => roomScene.checkSight(from, to, opts);

  function verifyRoomScope() {
    if (disposed) {
      return fail('DISPOSED', 'authority_disposed', '房间居民句柄已撤销。');
    }
    const hostScope = host.getActiveRoomScope();
    if (hostScope) {
      if (hostScope.active === false) {
        return fail('NOT_IN_ROOM', 'not_in_room', '当前房间会话已关闭。');
      }
      if (hostScope.role === 'guest' || hostScope.role === 'client'
          || hostScope.authority === 'guest' || hostScope.authority === 'client'
          || hostScope.isHost === false) {
        return fail('GUEST_AUTHORITY', 'guest_authority_forbidden', '访客端不能执行房主居民操作。');
      }
      if (hostScope.roomId !== cfg.roomId) {
        return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '房间标识已变更。');
      }
      if (hostScope.worldId && hostScope.worldId !== cfg.worldId) {
        return fail('CROSS_WORLD', 'world_mismatch', '世界标识不匹配。');
      }
      if (hostScope.epoch && hostScope.epoch !== cfg.epoch) {
        return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '房间代次已变更。');
      }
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
        return fail('GUEST_AUTHORITY', 'guest_authority_forbidden', '访客端不能执行房主居民操作。');
      }
      if (s.worldId !== cfg.worldId || s.roomId !== cfg.roomId || s.epoch !== cfg.epoch) {
        return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '房间范围或代次已变更。');
      }
    } else if (!hostScope) {
      return fail('NOT_IN_ROOM', 'not_in_room', '当前不在有效的多人房间内。');
    }
    return null;
  }

  function resolveAuthorizedActor(actorId, peerId) {
    if (!isValidActorId(actorId)) {
      return fail('ACTOR_UNAVAILABLE', 'invalid_actor_id', '角色标识无效。');
    }
    if (cfg.isAdmitted) {
      let admitted;
      try {
        admitted = cfg.isAdmitted(actorId, peerId, cfg.scope);
      } catch {
        return fail('NOT_ADMITTED', 'admission_check_failed', '准入校验失败。');
      }
      if (isThenable(admitted)) {
        return fail('NOT_ADMITTED', 'async_result_unsupported', '准入校验端口无效。');
      }
      if (admitted === false || admitted === null || admitted === undefined) {
        return fail('NOT_ADMITTED', 'not_admitted', '当前成员未获房间准入。');
      }
      if (typeof admitted === 'object') {
        const rec = scanPlainRecord(admitted, 'not_admitted', 16);
        if (!rec.ok || rec.value.ok !== true) {
          const reason = rec.ok && typeof rec.value.reason === 'string' && rec.value.reason.length > 0
            ? rec.value.reason
            : 'not_admitted';
          return fail('NOT_ADMITTED', reason, '当前成员未获房间准入。');
        }
      } else if (admitted !== true) {
        return fail('NOT_ADMITTED', 'not_admitted', '当前成员未获房间准入。');
      }
    }

    let rawActor;
    try {
      rawActor = cfg.resolveActor(actorId, peerId);
    } catch {
      return fail('ACTOR_UNAVAILABLE', 'actor_resolver_failed', '无法读取服务端角色状态。');
    }
    if (rawActor === null || rawActor === undefined) {
      return fail('ACTOR_UNAVAILABLE', 'actor_unavailable', '当前角色不在线或不可用。');
    }
    if (isThenable(rawActor)) {
      return fail('ACTOR_UNAVAILABLE', 'async_result_unsupported', '角色解析端口无效。');
    }
    const parsedActor = readActorInput(rawActor, 'room', new WeakSet());
    if (!parsedActor.ok) {
      return fail('ACTOR_UNAVAILABLE', parsedActor.reason, '服务端角色状态无效。');
    }
    const actor = parsedActor.value;
    if (actor.actorId !== actorId) {
      return fail('ACTOR_UNAVAILABLE', 'actor_id_mismatch', '角色身份与请求不符。');
    }
    if (peerId !== null && actor.peerId !== null && actor.peerId !== peerId) {
      return fail('ACTOR_UNAVAILABLE', 'peer_id_mismatch', '成员身份与请求不符。');
    }
    if (actor.worldId !== null && actor.worldId !== cfg.worldId) {
      return fail('CROSS_WORLD', 'world_mismatch', '角色所属世界不匹配。');
    }
    if (actor.roomId !== null && actor.roomId !== cfg.roomId) {
      return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '角色所属房间不匹配。');
    }
    if (actor.epoch !== null && actor.epoch !== cfg.epoch) {
      return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '角色房间代次不匹配。');
    }
    return { ok: true, actor };
  }

  function makeSafeDelegateActor(actor) {
    return makeFrozenRecord([
      ['actorId', actor.actorId],
      ['domainId', actor.domainId],
      ['floorId', actor.floorId],
      ['peerId', actor.peerId],
      ['position', actor.position],
    ]);
  }

  function readClock(overrideTick, overrideGameSec, overrideNowMs) {
    const frame = host.getLastFrame();
    let tick = overrideTick !== undefined ? overrideTick : null;
    if (tick === null && cfg.clock?.getTick) {
      try {
        const t = cfg.clock.getTick();
        if (isNonNegSafeInt(t)) tick = cleanZero(t);
      } catch {
        tick = null;
      }
    }
    if (tick === null) {
      tick = isNonNegSafeInt(frame?.tick) ? cleanZero(frame.tick) : 0;
    }

    let gameSec = overrideGameSec !== undefined ? overrideGameSec : null;
    if (gameSec === null && cfg.clock?.getGameSec) {
      try {
        const s = cfg.clock.getGameSec();
        if (isNonNegFinite(s)) gameSec = cleanZero(s);
      } catch {
        gameSec = null;
      }
    }
    if (gameSec === null) {
      const hostSec = host.getLastGameSec();
      gameSec = isNonNegFinite(hostSec) ? cleanZero(hostSec) : 0;
    }

    let nowMs = overrideNowMs !== undefined ? overrideNowMs : null;
    if (nowMs === null && cfg.clock?.now) {
      try {
        const n = cfg.clock.now();
        if (isNonNegFinite(n)) nowMs = cleanZero(n);
      } catch {
        nowMs = null;
      }
    }
    if (nowMs === null) {
      nowMs = isNonNegFinite(frame?.simMs) ? cleanZero(frame.simMs) : 0;
    }

    return { tick, gameSec, nowMs, frame };
  }

  function syncRoomScene() {
    const ctx = host.getGameContextForScene() ?? {};
    roomGameView.activeWorldId = cfg.worldId;
    roomGameView.livingPopulationRegistry = ctx.livingPopulationRegistry ?? null;
    roomGameView.spatialWorld = ctx.spatialWorld ?? null;
    roomGameView.worldPorts = cfg.spatial !== undefined ? null : (ctx.worldPorts ?? null);

    let entities = [];
    let offlineRecruitedIds = null;
    if (hasCustomEntities) {
      try {
        const list = cfg.listEntities();
        if (Array.isArray(list)) entities = list;
      } catch {
        entities = [];
      }
    } else {
      entities = host.listWorldEntities();
      offlineRecruitedIds = host.getOfflineRecruitedIds();
    }

    const validEntities = [];
    for (let i = 0; i < entities.length; i += 1) {
      const ent = entities[i];
      if (!ent || typeof ent !== 'object') continue;
      if (!isValidNpcId(ent.id)) continue;
      if (readEntityPosition(ent.mesh?.position) === null) continue;
      validEntities.push(ent);
    }

    let questBinding = null;
    if (cfg.getPresentQuestBinding) {
      try {
        questBinding = cfg.getPresentQuestBinding() ?? null;
      } catch {
        questBinding = null;
      }
    } else if (!hasCustomEntities) {
      questBinding = host.getPresentQuestBinding();
    }

    // `origin: null` ensures guests far from `game.party[0]` see NPCs near them.
    return roomScene.sync({
      entities: validEntities,
      origin: null,
      maxDistanceM: Infinity,
      defs: hasCustomEntities ? null : host.getDefs(),
      questBinding,
      recruitedIds: offlineRecruitedIds,
      hostileIds: null,
    });
  }

  function canPubliclyTrade(npcId) {
    if (!cfg.trade) return false;
    if (!cfg.trade.canTrade) return true;
    try {
      const res = cfg.trade.canTrade(npcId);
      if (isThenable(res)) return false;
      return res !== false;
    } catch {
      return false;
    }
  }

  function computePublicActions(snap) {
    if (!snap || !snap.present || !snap.isResident || snap.removed || snap.alive === false) return [];
    if (snap.status !== 'active' || snap.protectedDown) return [];
    if (snap.controller !== 'npc_ai'
        || (snap.entityController && snap.entityController !== 'npc_ai')
        || (snap.sceneController && snap.sceneController !== 'npc_ai' && snap.sceneController !== MOVE_WRITER_ID)) {
      return [];
    }
    const hostileOrFlee = snap.stance === 'HOSTILE' || snap.stance === 'FLEE';
    const overlayBlocked = new Set(snap.questOverlay?.blockedVerbs ?? []);
    const restBlocked = new Set(snap.restrictions?.blockedVerbs ?? []);
    const sched = snap.schedule;
    const schedBlocked = new Set(sched?.blockedVerbs ?? []);
    const schedUnavailable = sched?.availableForInteraction === false;
    const actions = [];
    for (let i = 0; i < PUBLIC_ROW_VERBS.length; i += 1) {
      const verb = PUBLIC_ROW_VERBS[i];
      if (overlayBlocked.has(verb) || restBlocked.has(verb)) continue;
      if (verb !== 'fight' && (hostileOrFlee || schedUnavailable || schedBlocked.has(verb))) continue;
      if (verb === 'trade') {
        if (!cfg.trade || snap.restrictions?.tradeEnabled === false) continue;
        if (!canPubliclyTrade(snap.npcId)) continue;
      } else if (verb === 'recruit') {
        if (!cfg.party?.prepareRecruit) continue;
        if (snap.joinedBy || snap.restrictions?.recruitable === false) continue;
        if (snap.questOverlay?.recruitable === false) continue;
        if (sched?.canLeave === false) continue;
        if (!VALID_ROLES.has(snap.role) || !isNonNegSafeInt(snap.squadIndex) || snap.squadIndex > 3) continue;
      } else if (verb === 'fight') {
        if (!cfg.party?.prepareFight) continue;
      }
      actions.push(verb);
    }
    return actions;
  }

  function semanticFingerprint(snap, actions) {
    return JSON.stringify([
      snap.status,
      snap.present,
      snap.bindingEpoch,
      snap.domainId,
      snap.floorId,
      snap.stance,
      snap.controller,
      snap.roomRecruitedBy ?? null,
      Boolean(snap.questOverlay),
      actions,
    ]);
  }

  function inspectNpc(npcId, { frame, spatialRevision, worldRevision, advanceRevision = true }) {
    const binding = roomScene.get(npcId);
    const entity = binding?.entity ?? null;
    const stored = roomState.get(npcId) ?? null;

    if (!hasCustomEntities) {
      const offlineRecruited = host.getOfflineRecruitedIds();
      if (offlineRecruited.has(npcId)) return null;
    }

    // Check external recruited state (e.g. restored via AN on reconnect) if absent from scene/roomState.
    let externalRecruited = null;
    if ((!stored || stored.status !== 'recruited') && cfg.party?.getRecruited) {
      try {
        const rawRec = cfg.party.getRecruited(npcId);
        if (rawRec && !isThenable(rawRec)) {
          const parsedRec = scanPlainRecord(rawRec, 'invalid_recruited', 16);
          if (parsedRec.ok && isValidActorId(parsedRec.value.ownerActorId)) {
            externalRecruited = parsedRec.value;
          }
        }
      } catch {
        externalRecruited = null;
      }
    }

    const hostBinding = !hasCustomEntities ? host.getHostSceneBinding(npcId) : null;
    const useHostBrain = !hasCustomEntities || (hostBinding !== null && hostBinding.entity === entity);
    const brainNpc = useHostBrain ? host.getBrainNpc(npcId) : null;
    const brainRec = useHostBrain ? host.getBrainRecord(npcId) : null;

    let overlay = binding?.questOverlay ?? null;
    if (!overlay && useHostBrain && hostBinding && hostBinding.entity === entity && hostBinding.questOverlay) {
      overlay = hostBinding.questOverlay;
    }
    if (cfg.getQuestOverlay) {
      try {
        const extra = parseExternalQuestOverlay(cfg.getQuestOverlay(npcId));
        overlay = mergeQuestOverlays(overlay, extra);
      } catch {
        // Keep existing overlay; never weaken protection on error.
      }
    }

    // Recruited companion state (removed from open scene).
    if (stored?.status === 'recruited' || externalRecruited !== null) {
      const ownerActorId = stored?.status === 'recruited'
        ? stored.recruitedBy
        : externalRecruited.ownerActorId;
      const originPos = stored?.originPosition
        ?? (externalRecruited?.position ? readEntityPosition(externalRecruited.position) : null)
        ?? (entity ? readEntityPosition(entity.mesh?.position) : null);
      const originDomain = stored?.originDomainId
        ?? (isSafeInt(externalRecruited?.domainId) ? cleanZero(externalRecruited.domainId) : null)
        ?? (entity ? readEntityInt(entity, 'domainId', SpatialDomainId.OVERWORLD) : SpatialDomainId.OVERWORLD);
      const originFloor = stored?.originFloorId
        ?? (isSafeInt(externalRecruited?.floorId) ? cleanZero(externalRecruited.floorId) : null)
        ?? (entity ? readEntityInt(entity, 'floorId', 0) : 0);
      const deadInExt = externalRecruited?.status === 'dead' || externalRecruited?.status === 'deceased';
      const status = deadInExt ? 'dead' : 'recruited';
      const recResident = entity
        ? (useHostBrain && host.getRegistryActor(npcId)
          ? structuredClone(host.getRegistryActor(npcId))
          : buildIsolatedResidentRecord(npcId, entity, binding, roomScene))
        : null;
      const recRestrictions = recResident ? residentRestrictions(recResident) : null;
      const recSchedule = recResident
        ? (useHostBrain ? host.getScheduleSlot(npcId, recResident, frame) : (recResident.currentSchedule ?? null))
        : null;
      const recRole = recResident?.stats?.role ?? 'SUPPORT';
      const recSquadIndex = recResident?.stats?.squadIndex ?? 0;
      const snap = {
        npcId,
        present: false,
        isResident: true,
        removed: false,
        alive: !deadInExt && (entity ? entity.alive !== false : true),
        status,
        position: originPos,
        originPosition: originPos,
        domainId: originDomain,
        originDomainId: originDomain,
        floorId: originFloor,
        originFloorId: originFloor,
        bindingEpoch: binding?.epoch ?? stored?.bindingEpoch ?? 0,
        controller: 'party',
        entityController: entity?.controller ?? null,
        sceneController: null,
        protectedDown: false,
        stance: stored?.stanceOverride ?? (brainNpc?.stance ?? 'NEUTRAL'),
        animState: 'idle',
        questOverlay: overlay,
        restrictions: recRestrictions,
        schedule: recSchedule,
        joinedBy: ownerActorId,
        roomRecruitedBy: ownerActorId,
        residentId: binding?.residentId ?? stored?.residentId ?? null,
        inventoryId: binding?.inventoryId ?? stored?.inventoryId ?? npcId,
        residentRecord: recResident,
        brainNpc,
        role: recRole,
        squadIndex: recSquadIndex,
        courage: 0.5,
        tradeRefused: false,
        worldRevision,
        spatialRevision,
        revision: stored?.revision ?? 0,
        entity,
        binding,
      };
      if (advanceRevision) {
        const fp = semanticFingerprint(snap, []);
        if (!stored) {
          roomState.set(npcId, {
            revision: 0,
            lastFingerprint: fp,
            wasInScene: false,
            everInScene: false,
            status,
            recruitedBy: ownerActorId,
            presentInScene: false,
            originPosition: originPos,
            originDomainId: originDomain,
            originFloorId: originFloor,
            bindingEpoch: snap.bindingEpoch,
            residentId: snap.residentId,
            inventoryId: snap.inventoryId,
          });
        } else if (stored.lastFingerprint !== fp) {
          stored.revision += 1;
          stored.lastFingerprint = fp;
          snap.revision = stored.revision;
        }
      }
      return snap;
    }

    if (!entity || !binding) {
      if (stored && stored.wasInScene) {
        stored.wasInScene = false;
        stored.presentInScene = false;
        stored.status = brainRec?.status ?? 'missing';
        stored.revision += 1;
      }
      return null;
    }

    const pos = stored?.positionOverride ?? readEntityPosition(entity.mesh?.position);
    if (!pos) return null;
    const domainId = stored?.domainIdOverride !== undefined
      ? stored.domainIdOverride
      : readEntityInt(entity, 'domainId', SpatialDomainId.OVERWORLD);
    const floorId = stored?.floorIdOverride !== undefined
      ? stored.floorIdOverride
      : readEntityInt(entity, 'floorId', 0);

    const residentRecord = useHostBrain && host.getRegistryActor(npcId)
      ? structuredClone(host.getRegistryActor(npcId))
      : buildIsolatedResidentRecord(npcId, entity, binding, roomScene);
    const restrictions = residentRestrictions(residentRecord);
    const schedule = useHostBrain
      ? host.getScheduleSlot(npcId, residentRecord, frame)
      : (residentRecord.currentSchedule ?? null);
    const protectedDown = useHostBrain ? host.isProtectedDown(npcId) : false;
    const replaced = useHostBrain ? host.isSuccessorReplaced(npcId) : false;
    const activeHostile = useHostBrain ? host.isActiveHostile(npcId) : false;

    let status = 'active';
    if (stored?.statusOverride) {
      status = stored.statusOverride;
    } else if (entity.alive === false || brainRec?.status === 'dead' || residentRecord.status === 'deceased') {
      status = 'dead';
    } else if (replaced || brainRec?.status === 'replaced') {
      status = 'replaced';
    } else if (protectedDown || brainRec?.status === 'down' || entity.animState === 'dead') {
      status = 'down';
    } else if (activeHostile) {
      status = 'in_combat';
    } else if (typeof brainRec?.status === 'string' && VALID_RESIDENT_STATUSES.has(brainRec.status)) {
      status = brainRec.status;
    } else if (typeof residentRecord.status === 'string' && VALID_RESIDENT_STATUSES.has(residentRecord.status)) {
      status = residentRecord.status;
    }

    let stance = stored?.stanceOverride
      ?? (useHostBrain ? host.getEffectiveStance(npcId) : (residentRecord.stance ?? 'NEUTRAL'));
    if (!VALID_STANCES.has(stance)) stance = 'NEUTRAL';

    const animState = stored?.animStateOverride ?? (typeof entity.animState === 'string' ? entity.animState : 'idle');
    const controller = brainNpc?.controller ?? residentRecord.controller ?? 'npc_ai';
    const hostController = useHostBrain ? host.getHostController(npcId) : null;
    const roomController = roomScene.getController(npcId);
    const sceneController = (hostController && hostController !== 'npc_ai' && hostController !== MOVE_WRITER_ID)
      ? hostController
      : roomController;
    const present = stored?.presentInScene === false ? false : true;
    const role = residentRecord.stats?.role ?? 'SUPPORT';
    const squadIndex = residentRecord.stats?.squadIndex ?? 0;
    const courage = isFiniteNum(entity.courage) ? entity.courage
      : (isFiniteNum(residentRecord.stats?.courage) ? residentRecord.stats.courage : 0.5);

    const snap = {
      npcId,
      present,
      isResident: true,
      removed: Boolean(entity.removed),
      alive: entity.alive !== false && status !== 'dead' && status !== 'deceased',
      status,
      position: pos,
      domainId,
      floorId,
      bindingEpoch: binding.epoch,
      controller,
      entityController: entity.controller ?? null,
      sceneController,
      protectedDown,
      stance,
      animState,
      questOverlay: overlay,
      restrictions,
      schedule,
      joinedBy: brainRec?.joinedBy ?? null,
      roomRecruitedBy: null,
      residentId: binding.residentId,
      inventoryId: binding.inventoryId,
      residentRecord,
      brainNpc,
      role,
      squadIndex,
      courage,
      tradeRefused: false,
      worldRevision,
      spatialRevision,
      revision: stored?.revision ?? 0,
      entity,
      binding,
    };

    const actions = computePublicActions(snap);
    snap.publicActions = actions;

    if (advanceRevision) {
      const fp = semanticFingerprint(snap, actions);
      if (!stored) {
        const inScene = present && status !== 'dead' && status !== 'replaced';
        roomState.set(npcId, {
          revision: 0,
          lastFingerprint: fp,
          wasInScene: inScene,
          everInScene: inScene,
          presentInScene: present,
          statusOverride: null,
          stanceOverride: null,
          animStateOverride: null,
          positionOverride: null,
          domainIdOverride: undefined,
          floorIdOverride: undefined,
          recruitedBy: null,
          originPosition: null,
          originDomainId: null,
          originFloorId: null,
          hostileTargetActorId: null,
          bindingEpoch: binding.epoch,
          residentId: binding.residentId,
          inventoryId: binding.inventoryId,
        });
      } else {
        if (stored.lastFingerprint !== fp) {
          stored.revision += 1;
          stored.lastFingerprint = fp;
        }
        const inScene = present && status !== 'dead' && status !== 'replaced';
        stored.wasInScene = inScene;
        if (inScene) stored.everInScene = true;
        stored.bindingEpoch = binding.epoch;
        stored.residentId = binding.residentId;
        stored.inventoryId = binding.inventoryId;
        snap.revision = stored.revision;
      }
    }

    return snap;
  }

  function toEligibilityNpc(snap, { checkAffinity = false, frame = null } = {}) {
    return {
      npcId: snap.npcId,
      present: snap.present,
      isResident: snap.isResident,
      removed: snap.removed,
      alive: snap.alive,
      status: snap.status,
      position: snap.position,
      domainId: snap.domainId,
      floorId: snap.floorId,
      bindingEpoch: snap.bindingEpoch,
      controller: snap.controller,
      entityController: snap.entityController,
      sceneController: snap.sceneController,
      protectedDown: snap.protectedDown,
      stance: snap.stance,
      questOverlay: snap.questOverlay,
      restrictions: snap.restrictions,
      schedule: snap.schedule,
      joinedBy: snap.joinedBy,
      roomRecruitedBy: snap.roomRecruitedBy,
      role: snap.role,
      squadIndex: snap.squadIndex,
      tradeRefused: checkAffinity ? host.isTradeRefusedByAffinity(snap.npcId, frame) : false,
      worldRevision: snap.worldRevision,
      spatialRevision: snap.spatialRevision,
      revision: snap.revision,
    };
  }

  function checkVerbPortAvailability(verb, tradeAction) {
    if (verb === 'trade') {
      if (!cfg.trade) return fail('NO_TRADE_SERVICE', 'service_unavailable', '当前房间未启用私人交易。');
      if (tradeAction === 'accept' && !cfg.trade.prepare) {
        return fail('NO_TRADE_SERVICE', 'service_unavailable', '当前房间无法结算私人交易。');
      }
      if (tradeAction !== 'accept' && !cfg.trade.quote && !cfg.trade.prepare) {
        return fail('NO_TRADE_SERVICE', 'service_unavailable', '当前房间无法提供交易报价。');
      }
    } else if (verb === 'recruit') {
      if (!cfg.party?.prepareRecruit) {
        return fail('NO_PARTY_SERVICE', 'service_unavailable', '当前房间未启用同行招募。');
      }
    } else if (verb === 'leave') {
      if (!cfg.party?.prepareLeave) {
        return fail('NO_PARTY_SERVICE', 'service_unavailable', '当前房间无法遣散同行居民。');
      }
    } else if (verb === 'fight') {
      if (!cfg.party?.prepareFight) {
        return fail('NO_PARTY_SERVICE', 'service_unavailable', '当前房间未启用居民交战。');
      }
    }
    return null;
  }

  function composeRoomDialogue(snap, actorId, optionId, frame) {
    const resRec = snap.residentRecord;
    if (!resRec) {
      return fail('UNKNOWN_NPC', 'unknown_npc', '这里找不到这个人。');
    }
    let npcBase = snap.brainNpc ? { ...snap.brainNpc } : null;
    if (!npcBase) {
      try {
        npcBase = createNpc({
          resident: resRec,
          authored: resRec.authored,
          stats: resRec.stats,
          inventoryId: resRec.inventoryId,
        });
      } catch {
        return fail('UNKNOWN_NPC', 'invalid_npc_record', '居民档案无效。');
      }
    }
    const speakerNpc = snap.stance === npcBase.stance ? npcBase : { ...npcBase, stance: snap.stance };

    let baseCtx = {};
    if (cfg.dialogueContextFor) {
      let rawCtx;
      try {
        rawCtx = cfg.dialogueContextFor(snap.npcId, frame, actorId, snap.npcId);
      } catch {
        return fail('DIALOGUE_ERROR', 'dialogue_context_failed', '无法准备谈话内容。');
      }
      if (rawCtx !== null && rawCtx !== undefined) {
        const scanned = scanPlainRecord(rawCtx, 'invalid_dialogue_context', 64);
        if (!scanned.ok) {
          return fail('DIALOGUE_ERROR', scanned.reason, '谈话上下文无效。');
        }
        baseCtx = { ...scanned.value };
      }
      if (snap.questOverlay && (snap.questOverlay.facts.length > 0 || snap.questOverlay.options.length > 0)) {
        baseCtx.facts = mergeDialogLists(baseCtx.facts, snap.questOverlay.facts);
        baseCtx.options = mergeDialogLists(baseCtx.options, snap.questOverlay.options);
      }
    } else {
      try {
        baseCtx = host.getDialogueContext(snap.npcId, frame, actorId, snap.npcId, snap.questOverlay) ?? {};
      } catch {
        return fail('DIALOGUE_ERROR', 'dialogue_context_failed', '无法准备谈话内容。');
      }
    }

    const context = {
      ...(isPlainRecord(resRec.authored) ? resRec.authored : null),
      ...(isPlainRecord(baseCtx) ? baseCtx : null),
      ...(optionId !== undefined ? { optionId } : null),
    };
    if (host.buildTopicChipsUiList && !context.options && !context.optionIds) {
      const chips = host.buildTopicChipsUiList({ profile: resRec.profile ?? {} });
      if (Array.isArray(chips)) {
        context.optionIds = chips.filter(c => c && c.enabled).map(c => c.chipId);
      }
    }

    const dialogue = composeDialogue(speakerNpc, context);
    if (optionId !== undefined && !dialogue.optionIds.includes(optionId)) {
      return fail('LOCKED_OPTION', 'locked_option', '这事我说不上来。');
    }
    return {
      ok: true,
      dialogue: makeFrozenRecord([
        ['actorId', dialogue.actorId],
        ['expiresAtMs', null],
        ['lineZh', dialogue.lineZh],
        ['optionIds', Object.freeze([...dialogue.optionIds])],
        ['tellZh', null],
      ]),
    };
  }

  function isCombatLocked(actorId, npcId) {
    if (host.isInCombat()) return true;
    if (cfg.isInCombat) {
      try {
        const res = cfg.isInCombat(actorId, npcId);
        if (isThenable(res)) return true;
        return res === true;
      } catch {
        return true;
      }
    }
    return false;
  }

  function rowForSnap(snap) {
    if (!snap || !snap.present || !snap.position) return null;
    if (snap.status === 'dead' || snap.status === 'deceased' || snap.status === 'replaced' || snap.removed) {
      return null;
    }
    return buildPublicRow({
      npcId: snap.npcId,
      status: snap.status,
      position: snap.position,
      actions: snap.publicActions ?? computePublicActions(snap),
      revision: snap.revision,
      stance: snap.stance,
      animState: snap.animState,
    });
  }

  function cloneRoomEntry(entry) {
    if (!entry) return null;
    return {
      ...entry,
      positionOverride: entry.positionOverride ? { ...entry.positionOverride } : null,
      originPosition: entry.originPosition ? { ...entry.originPosition } : null,
    };
  }

  function read(query) {
    const scopeErr = verifyRoomScope();
    if (scopeErr) return scopeErr;

    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(query, 'invalid_read_query', 16, ancestors);
    if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '查询请求无效。');
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_READ_KEYS, key =>
      (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_field'));
    if (bad) return fail('INVALID_REQUEST', bad, '查询请求包含非法字段。');
    const q = scanned.value;

    for (let i = 0; i < scanned.keys.length; i += 1) {
      if (q[scanned.keys[i]] === undefined) {
        return fail('INVALID_REQUEST', 'explicit_undefined', '查询请求包含未定义字段。');
      }
    }
    if (!hasOwn(q, 'npcId') || !isValidNpcId(q.npcId)) {
      return fail('INVALID_REQUEST', 'invalid_npc_id', '目标居民标识无效。');
    }
    const npcId = q.npcId;

    let verb = null;
    if (hasOwn(q, 'verb')) {
      if (typeof q.verb !== 'string' || !ROOM_VERB_SET.has(q.verb)) {
        return fail('INVALID_VERB', 'invalid_verb', '不支持的交涉方式。');
      }
      verb = q.verb;
    }
    let actorId = null;
    if (hasOwn(q, 'actorId')) {
      if (!isValidActorId(q.actorId)) return fail('INVALID_REQUEST', 'invalid_actor_id', '角色标识无效。');
      actorId = q.actorId;
    }
    let peerId = null;
    if (hasOwn(q, 'peerId')) {
      if (!isCanonicalId(q.peerId)) return fail('INVALID_REQUEST', 'invalid_peer_id', '成员标识无效。');
      peerId = q.peerId;
    }
    let optionId;
    if (hasOwn(q, 'optionId')) {
      if (!isCanonicalId(q.optionId)) return fail('INVALID_REQUEST', 'invalid_option_id', '对话选项无效。');
      optionId = q.optionId;
    }
    let tradeAction = null;
    if (hasOwn(q, 'action')) {
      if (typeof q.action !== 'string' || !VALID_TRADE_ACTIONS.has(q.action)) {
        return fail('INVALID_REQUEST', 'invalid_trade_action', '交易动作无效。');
      }
      tradeAction = q.action;
    }
    let expectedRevision;
    if (hasOwn(q, 'expectedRevision')) {
      if (!isNonNegSafeInt(q.expectedRevision)) {
        return fail('INVALID_EXPECTED_REVISION', 'invalid_expected_revision', '期望修订号无效。');
      }
      expectedRevision = cleanZero(q.expectedRevision);
    }

    let expected = null;
    if (hasOwn(q, 'expected')) {
      ancestors.add(query);
      try {
        const expRes = readExpectedRecord(q.expected, 'room', ancestors);
        if (!expRes.ok) {
          const code = expRes.reason === 'invalid_expected_revision' ? 'INVALID_EXPECTED_REVISION' : 'INVALID_REQUEST';
          return fail(code, expRes.reason, '交涉条件无效。');
        }
        expected = expRes.value;
      } finally {
        ancestors.delete(query);
      }
    }
    if (expectedRevision !== undefined) {
      if (expected && hasOwn(expected, 'revision') && expected.revision !== expectedRevision) {
        return fail('INVALID_EXPECTED_REVISION', 'conflicting_expected_revision', '期望修订号冲突。');
      }
      expected = { ...(expected ?? null), revision: expectedRevision };
    }

    if (verb !== null && actorId === null) {
      return fail('ACTOR_UNAVAILABLE', 'missing_actor', '缺少服务端角色标识。');
    }

    let actor = null;
    if (actorId !== null) {
      const authRes = resolveAuthorizedActor(actorId, peerId);
      if (!authRes.ok) return authRes;
      actor = authRes.actor;
    }

    const { spatialRevision } = syncRoomScene();
    const worldRevision = host.getWorldRevision();
    const { frame } = readClock(undefined, undefined, undefined);
    const snap = inspectNpc(npcId, { frame, spatialRevision, worldRevision });
    const row = rowForSnap(snap);

    if (verb !== null) {
      const inCombat = isCombatLocked(actorId, npcId);
      const elig = evaluateResidentEligibility({
        mode: 'room',
        inRoom: true,
        inCombat,
        verb,
        actor,
        npc: snap ? toEligibilityNpc(snap, { checkAffinity: verb === 'trade', frame }) : { npcId, present: false, isResident: false, alive: false },
        expected,
        checkSight,
      });
      if (!elig.ok) {
        return Object.freeze({
          ok: false,
          eligible: false,
          code: elig.code,
          reason: elig.reason,
          reasonZh: elig.reasonZh,
          npcId,
          verb,
          actorId,
          revision: snap ? snap.revision : null,
          worldRevision,
          spatialRevision,
          status: snap ? snap.status : null,
          row,
        });
      }
      const portErr = checkVerbPortAvailability(verb, tradeAction);
      if (portErr) {
        return Object.freeze({
          ok: false,
          eligible: false,
          code: portErr.code,
          reason: portErr.reason,
          reasonZh: portErr.reasonZh,
          npcId,
          verb,
          actorId,
          revision: snap.revision,
          worldRevision,
          spatialRevision,
          status: snap.status,
          row,
        });
      }
      if (verb === 'talk' && optionId !== undefined) {
        const dlgRes = composeRoomDialogue(snap, actorId, optionId, frame);
        if (!dlgRes.ok) {
          return Object.freeze({
            ok: false,
            eligible: false,
            code: dlgRes.code,
            reason: dlgRes.reason,
            reasonZh: dlgRes.reasonZh,
            npcId,
            verb,
            actorId,
            revision: snap.revision,
            worldRevision,
            spatialRevision,
            status: snap.status,
            row,
          });
        }
      }
      return Object.freeze({
        ok: true,
        eligible: true,
        npcId,
        verb,
        actorId,
        revision: snap.revision,
        worldRevision,
        spatialRevision,
        status: snap.status,
        stance: snap.stance,
        domainId: elig.domainId,
        floorId: elig.floorId,
        distanceM: elig.distanceM,
        bindingEpoch: snap.bindingEpoch,
        questProtected: elig.questProtected,
        row,
      });
    }

    if (!snap) {
      return Object.freeze({
        ok: false,
        exists: false,
        code: 'UNAVAILABLE',
        reason: 'unknown_npc',
        reasonZh: '这里找不到这个人。',
        npcId,
        worldRevision,
        spatialRevision,
        row: null,
      });
    }

    if (actor === null) {
      return Object.freeze({
        ok: true,
        exists: true,
        npcId,
        revision: snap.revision,
        worldRevision,
        spatialRevision,
        status: snap.status,
        stance: snap.stance,
        domainId: snap.domainId,
        floorId: snap.floorId,
        bindingEpoch: snap.bindingEpoch,
        questProtected: Boolean(snap.questOverlay),
        actions: row ? row.actions : Object.freeze([]),
        row,
      });
    }

    const inCombat = isCombatLocked(actorId, npcId);
    const verbEntries = [];
    const actions = [];
    for (let i = 0; i < ROOM_VERBS.length; i += 1) {
      const candidateVerb = ROOM_VERBS[i];
      const elig = evaluateResidentEligibility({
        mode: 'room',
        inRoom: true,
        inCombat,
        verb: candidateVerb,
        actor,
        npc: toEligibilityNpc(snap, { checkAffinity: candidateVerb === 'trade', frame }),
        expected,
        checkSight,
      });
      if (!elig.ok) {
        verbEntries.push([
          candidateVerb,
          Object.freeze({ ok: false, eligible: false, code: elig.code, reason: elig.reason }),
        ]);
        continue;
      }
      const portErr = checkVerbPortAvailability(candidateVerb, candidateVerb === 'trade' ? tradeAction : null);
      if (portErr) {
        verbEntries.push([
          candidateVerb,
          Object.freeze({ ok: false, eligible: false, code: portErr.code, reason: portErr.reason }),
        ]);
        continue;
      }
      actions.push(candidateVerb);
      verbEntries.push([candidateVerb, Object.freeze({ ok: true, eligible: true })]);
    }
    return Object.freeze({
      ok: true,
      exists: true,
      npcId,
      actorId,
      revision: snap.revision,
      worldRevision,
      spatialRevision,
      status: snap.status,
      stance: snap.stance,
      domainId: snap.domainId,
      floorId: snap.floorId,
      bindingEpoch: snap.bindingEpoch,
      questProtected: Boolean(snap.questOverlay),
      actions: Object.freeze(actions),
      verbs: makeFrozenRecord(verbEntries),
      row,
    });
  }

  function prepare(request) {
    const scopeErr = verifyRoomScope();
    if (scopeErr) return scopeErr;

    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(request, 'invalid_request', 16, ancestors);
    if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '交涉请求无效。');
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_PREPARE_KEYS, key =>
      (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_field'));
    if (bad) return fail('INVALID_REQUEST', bad, '交涉请求包含非法字段。');
    const r = scanned.value;

    for (let i = 0; i < scanned.keys.length; i += 1) {
      if (r[scanned.keys[i]] === undefined) {
        return fail('INVALID_REQUEST', 'explicit_undefined', '交涉请求包含未定义字段。');
      }
    }
    if (!hasOwn(r, 'commandId') || !isCanonicalId(r.commandId)) {
      return fail('INVALID_REQUEST', 'invalid_command_id', '缺少有效指令编号。');
    }
    if (!hasOwn(r, 'actorId') || !isValidActorId(r.actorId)) {
      return fail('ACTOR_UNAVAILABLE', 'invalid_actor_id', '角色标识无效。');
    }
    if (!hasOwn(r, 'intent')) {
      return fail('INVALID_INTENT', 'missing_intent', '缺少交涉意图。');
    }
    const commandId = r.commandId;
    const actorId = r.actorId;
    let peerId = null;
    if (hasOwn(r, 'peerId')) {
      if (!isCanonicalId(r.peerId)) return fail('INVALID_REQUEST', 'invalid_peer_id', '成员标识无效。');
      peerId = r.peerId;
    }

    let reqTick;
    if (hasOwn(r, 'tick')) {
      if (!isNonNegSafeInt(r.tick)) return fail('INVALID_REQUEST', 'invalid_tick', '仿真步无效。');
      reqTick = cleanZero(r.tick);
    }
    let reqGameSec;
    if (hasOwn(r, 'gameSec')) {
      if (!isNonNegFinite(r.gameSec)) return fail('INVALID_REQUEST', 'invalid_game_sec', '游戏时间无效。');
      reqGameSec = cleanZero(r.gameSec);
    }
    let reqNowMs;
    if (hasOwn(r, 'nowMs')) {
      if (!isNonNegFinite(r.nowMs)) return fail('INVALID_REQUEST', 'invalid_now_ms', '时间戳无效。');
      reqNowMs = cleanZero(r.nowMs);
    }

    ancestors.add(request);
    let expected = null;
    try {
      if (hasOwn(r, 'scope')) {
        const scRes = readScopeRecord(r.scope, ancestors);
        if (!scRes.ok) return fail('SCOPE_MISMATCH', scRes.reason, '房间范围无效。');
        const sc = scRes.value;
        if (sc.worldId !== cfg.worldId || sc.roomId !== cfg.roomId || sc.epoch !== cfg.epoch) {
          return fail('SCOPE_MISMATCH', 'room_scope_mismatch', '房间范围或代次不匹配。');
        }
      }
      if (hasOwn(r, 'expected')) {
        const expRes = readExpectedRecord(r.expected, 'room', ancestors);
        if (!expRes.ok) {
          const code = expRes.reason === 'invalid_expected_revision' ? 'INVALID_EXPECTED_REVISION' : 'INVALID_REQUEST';
          return fail(code, expRes.reason, '交涉条件无效。');
        }
        expected = expRes.value;
      }
    } finally {
      ancestors.delete(request);
    }

    // Validate intent through the canonical WP-23B protocol validator.
    const intentRes = readResidentIntent(r.intent);
    if (!intentRes.ok) {
      return fail('INVALID_INTENT', intentRes.reason, '交涉指令无效。');
    }
    const { intent, digest: intentDigest } = intentRes;
    const { npcId, verb, expectedRevision } = intent;

    if (expected && hasOwn(expected, 'revision') && expected.revision !== expectedRevision) {
      return fail('INVALID_EXPECTED_REVISION', 'conflicting_expected_revision', '期望修订号冲突。');
    }
    const mergedExpected = { ...(expected ?? null), revision: expectedRevision };

    const authRes = resolveAuthorizedActor(actorId, peerId);
    if (!authRes.ok) return authRes;
    const actor = authRes.actor;

    const { spatialRevision: baseSpatialRevision } = syncRoomScene();
    const baseWorldRevision = host.getWorldRevision();
    const { tick, gameSec, nowMs, frame } = readClock(reqTick, reqGameSec, reqNowMs);
    const snap = inspectNpc(npcId, { frame, spatialRevision: baseSpatialRevision, worldRevision: baseWorldRevision });
    const inCombat = isCombatLocked(actorId, npcId);

    const elig = evaluateResidentEligibility({
      mode: 'room',
      inRoom: true,
      inCombat,
      verb,
      actor,
      npc: snap
        ? toEligibilityNpc(snap, { checkAffinity: verb === 'trade', frame })
        : { npcId, present: false, isResident: false, alive: false },
      expected: mergedExpected,
      checkSight,
    });
    if (!elig.ok) return elig;

    const portErr = checkVerbPortAvailability(verb, verb === 'trade' ? intent.action : null);
    if (portErr) return portErr;

    const baseNpcRevision = snap.revision;
    const baseBindingEpoch = snap.bindingEpoch;
    const baseStatus = snap.status;
    const baseRecruitedBy = snap.roomRecruitedBy;
    const beforeRow = rowForSnap(snap);

    const delegateNpc = makeFrozenRecord([
      ['bindingEpoch', snap.bindingEpoch],
      ['courage', snap.courage],
      ['domainId', snap.domainId],
      ['floorId', snap.floorId],
      ['inventoryId', snap.inventoryId],
      ['npcId', snap.npcId],
      ...(snap.originDomainId !== undefined ? [['originDomainId', snap.originDomainId]] : []),
      ...(snap.originFloorId !== undefined ? [['originFloorId', snap.originFloorId]] : []),
      ...(snap.originPosition !== undefined ? [['originPosition', snap.originPosition]] : []),
      ['position', snap.position],
      ['questProtected', Boolean(snap.questOverlay)],
      ['recruitedBy', snap.roomRecruitedBy],
      ['residentId', snap.residentId],
      ['revision', snap.revision],
      ['role', snap.role],
      ['squadIndex', snap.squadIndex],
      ['stance', snap.stance],
      ['status', snap.status],
    ]);
    const delegateCtx = Object.freeze({
      commandId,
      scope: cfg.scope,
      actor: makeSafeDelegateActor(actor),
      npcId,
      residentId: snap.residentId,
      inventoryId: snap.inventoryId,
      intent,
      intentDigest,
      eligibility: elig,
      npc: delegateNpc,
      tick,
      gameSec,
      nowMs,
    });

    let delegateHooks = null;
    let nextNpcRevision = baseNpcRevision;
    let publicRows = Object.freeze([]);
    let removed = Object.freeze([]);
    let privateResult = null;
    let applyTransition = () => {};

    if (verb === 'talk') {
      const dlgRes = composeRoomDialogue(snap, actorId, intent.optionId, frame);
      if (!dlgRes.ok) return dlgRes;
      privateResult = makeFrozenRecord([
        ['actorId', actorId],
        ['commandId', commandId],
        ['dialogue', dlgRes.dialogue],
        ['kind', 'talk'],
        ['npcId', npcId],
        ['revision', baseNpcRevision],
      ]);
    } else if (verb === 'trade') {
      const isAccept = intent.action === 'accept';
      const fn = isAccept ? cfg.trade.prepare : (cfg.trade.quote ?? cfg.trade.prepare);
      let rawRes;
      try {
        rawRes = fn(delegateCtx);
      } catch (err) {
        return fail('DELEGATE_ERROR', 'delegate_prepare_failed', '交易服务准备失败。', { error: toErrorMessage(err) });
      }
      const parsedDel = parseDelegatePrepareResult(rawRes, isAccept);
      if (!parsedDel.ok) {
        const cleanupErrors = [];
        if (parsedDel.abortFn) tryAbortDelegate({ abort: parsedDel.abortFn }, cleanupErrors);
        if (parsedDel.delegateRejected) {
          return fail(parsedDel.code, parsedDel.reason, parsedDel.reasonZh);
        }
        return fail('INVALID_DELEGATE_RESULT', parsedDel.reason, '交易服务返回结果无效。', {
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }
      delegateHooks = parsedDel.hooks;
      const dv = parsedDel.value;
      const rawPayload = hasOwn(dv, 'privateResult') ? dv.privateResult
        : (hasOwn(dv, 'quote') ? dv.quote : (hasOwn(dv, 'receipt') ? dv.receipt : null));
      const cleanPayload = rawPayload === null ? { ok: true, value: null } : sanitizeJsonData(rawPayload);
      if (!cleanPayload.ok) {
        const cleanupErrors = [];
        if (delegateHooks) tryAbortDelegate(delegateHooks, cleanupErrors);
        return fail('INVALID_DELEGATE_RESULT', cleanPayload.reason, '交易结果包含非法数据。', {
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }
      const publicChanged = isAccept && (dv.publicChanged === true || dv.bumpRevision === true || dv.nextCanTrade === false);
      if (publicChanged) {
        nextNpcRevision = baseNpcRevision + 1;
        const nextActions = dv.nextCanTrade === false
          ? (snap.publicActions ?? computePublicActions(snap)).filter(a => a !== 'trade')
          : computePublicActions(snap);
        const afterRow = buildPublicRow({
          npcId,
          status: snap.status,
          position: snap.position,
          actions: nextActions,
          revision: nextNpcRevision,
          stance: snap.stance,
          animState: snap.animState,
        });
        publicRows = Object.freeze([afterRow]);
      }
      privateResult = makeFrozenRecord([
        ['action', intent.action],
        ['actorId', actorId],
        ['commandId', commandId],
        ['kind', 'trade'],
        ['npcId', npcId],
        ['result', cleanPayload.value],
        ['revision', nextNpcRevision],
      ]);
      if (isAccept) {
        applyTransition = () => {
          const entry = roomState.get(npcId);
          if (!entry) return;
          const postActions = computePublicActions(snap);
          const prevActions = snap.publicActions ?? [];
          const actionsChanged = JSON.stringify(postActions) !== JSON.stringify(prevActions);
          if (publicChanged || actionsChanged) {
            const finalActions = dv.nextCanTrade === false && !actionsChanged
              ? prevActions.filter(a => a !== 'trade')
              : postActions;
            entry.revision = baseNpcRevision + 1;
            entry.lastFingerprint = semanticFingerprint(snap, finalActions);
            roomRevision += 1;
            nextNpcRevision = entry.revision;
            publicRows = Object.freeze([buildPublicRow({
              npcId,
              status: snap.status,
              position: snap.position,
              actions: finalActions,
              revision: nextNpcRevision,
              stance: snap.stance,
              animState: snap.animState,
            })]);
            privateResult = makeFrozenRecord([
              ['action', intent.action],
              ['actorId', actorId],
              ['commandId', commandId],
              ['kind', 'trade'],
              ['npcId', npcId],
              ['result', cleanPayload.value],
              ['revision', nextNpcRevision],
            ]);
          }
        };
      }
    } else if (verb === 'recruit') {
      let rawRes;
      try {
        rawRes = cfg.party.prepareRecruit(delegateCtx);
      } catch (err) {
        return fail('DELEGATE_ERROR', 'delegate_prepare_failed', '招募服务准备失败。', { error: toErrorMessage(err) });
      }
      const parsedDel = parseDelegatePrepareResult(rawRes, true);
      if (!parsedDel.ok) {
        const cleanupErrors = [];
        if (parsedDel.abortFn) tryAbortDelegate({ abort: parsedDel.abortFn }, cleanupErrors);
        if (parsedDel.delegateRejected) {
          return fail(parsedDel.code, parsedDel.reason, parsedDel.reasonZh);
        }
        return fail('INVALID_DELEGATE_RESULT', parsedDel.reason, '招募服务返回结果无效。', {
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }
      delegateHooks = parsedDel.hooks;
      const dv = parsedDel.value;
      const rawPayload = hasOwn(dv, 'privateResult') ? dv.privateResult : null;
      const cleanPayload = rawPayload === null ? { ok: true, value: null } : sanitizeJsonData(rawPayload);
      if (!cleanPayload.ok) {
        const cleanupErrors = [];
        tryAbortDelegate(delegateHooks, cleanupErrors);
        return fail('INVALID_DELEGATE_RESULT', cleanPayload.reason, '招募结果包含非法数据。', {
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }
      nextNpcRevision = baseNpcRevision + 1;
      publicRows = Object.freeze([]);
      removed = Object.freeze([npcId]);
      privateResult = makeFrozenRecord([
        ['actorId', actorId],
        ['commandId', commandId],
        ['kind', 'recruit'],
        ['npcId', npcId],
        ['result', cleanPayload.value],
        ['revision', nextNpcRevision],
      ]);
      const originPos = makeFrozenRecord([
        ['x', snap.position.x],
        ['y', snap.position.y],
        ['z', snap.position.z],
      ]);
      const originDomainId = snap.domainId;
      const originFloorId = snap.floorId;
      applyTransition = () => {
        const entry = roomState.get(npcId) ?? { revision: baseNpcRevision };
        entry.revision = nextNpcRevision;
        entry.status = 'recruited';
        entry.statusOverride = 'recruited';
        entry.recruitedBy = actorId;
        entry.presentInScene = false;
        entry.wasInScene = false;
        entry.originPosition = originPos;
        entry.originDomainId = originDomainId;
        entry.originFloorId = originFloorId;
        entry.bindingEpoch = baseBindingEpoch;
        entry.residentId = snap.residentId;
        entry.inventoryId = snap.inventoryId;
        entry.lastFingerprint = semanticFingerprint({
          ...snap,
          status: 'recruited',
          present: false,
          controller: 'party',
          roomRecruitedBy: actorId,
        }, []);
        roomState.set(npcId, entry);
        roomRevision += 1;
      };
    } else if (verb === 'leave') {
      let rawRes;
      try {
        rawRes = cfg.party.prepareLeave(delegateCtx);
      } catch (err) {
        return fail('DELEGATE_ERROR', 'delegate_prepare_failed', '离队服务准备失败。', { error: toErrorMessage(err) });
      }
      const parsedDel = parseDelegatePrepareResult(rawRes, true);
      if (!parsedDel.ok) {
        const cleanupErrors = [];
        if (parsedDel.abortFn) tryAbortDelegate({ abort: parsedDel.abortFn }, cleanupErrors);
        if (parsedDel.delegateRejected) {
          return fail(parsedDel.code, parsedDel.reason, parsedDel.reasonZh);
        }
        return fail('INVALID_DELEGATE_RESULT', parsedDel.reason, '离队服务返回结果无效。', {
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }
      delegateHooks = parsedDel.hooks;
      const dv = parsedDel.value;
      const rawPayload = hasOwn(dv, 'privateResult') ? dv.privateResult : null;
      const cleanPayload = rawPayload === null ? { ok: true, value: null } : sanitizeJsonData(rawPayload);
      if (!cleanPayload.ok) {
        const cleanupErrors = [];
        tryAbortDelegate(delegateHooks, cleanupErrors);
        return fail('INVALID_DELEGATE_RESULT', cleanPayload.reason, '离队结果包含非法数据。', {
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }
      let returnPos = snap.originPosition ?? actor.position;
      if (hasOwn(dv, 'position') && dv.position !== undefined && dv.position !== null) {
        const pRes = readPositionStrict(dv.position, new WeakSet(), false);
        if (!pRes.ok) {
          const cleanupErrors = [];
          tryAbortDelegate(delegateHooks, cleanupErrors);
          return fail('INVALID_DELEGATE_RESULT', 'invalid_position', '离队归位坐标无效。', {
            ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
          });
        }
        returnPos = pRes.value;
      }
      if (!returnPos) {
        const cleanupErrors = [];
        tryAbortDelegate(delegateHooks, cleanupErrors);
        return fail('INVALID_DELEGATE_RESULT', 'missing_return_position', '缺少离队归位坐标。', {
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }
      const returnDomainId = hasOwn(dv, 'domainId') && isNonNegSafeInt(dv.domainId)
        ? cleanZero(dv.domainId)
        : (snap.originDomainId ?? actor.domainId ?? SpatialDomainId.OVERWORLD);
      const returnFloorId = hasOwn(dv, 'floorId') && isSafeInt(dv.floorId)
        ? cleanZero(dv.floorId)
        : (snap.originFloorId ?? actor.floorId ?? 0);

      nextNpcRevision = baseNpcRevision + 1;
      const restoredSnap = {
        ...snap,
        present: true,
        removed: false,
        alive: true,
        status: 'active',
        controller: 'npc_ai',
        roomRecruitedBy: null,
        joinedBy: null,
        position: returnPos,
        domainId: returnDomainId,
        floorId: returnFloorId,
        animState: 'idle',
      };
      const restoredActions = computePublicActions(restoredSnap);
      const afterRow = buildPublicRow({
        npcId,
        status: 'active',
        position: returnPos,
        actions: restoredActions,
        revision: nextNpcRevision,
        stance: snap.stance,
        animState: 'idle',
      });
      publicRows = Object.freeze([afterRow]);
      removed = Object.freeze([]);
      privateResult = makeFrozenRecord([
        ['actorId', actorId],
        ['commandId', commandId],
        ['kind', 'leave'],
        ['npcId', npcId],
        ['position', returnPos],
        ['result', cleanPayload.value],
        ['revision', nextNpcRevision],
      ]);
      applyTransition = () => {
        const entry = roomState.get(npcId) ?? { revision: baseNpcRevision };
        entry.revision = nextNpcRevision;
        entry.status = 'active';
        entry.statusOverride = null;
        entry.recruitedBy = null;
        entry.presentInScene = true;
        entry.wasInScene = true;
        entry.positionOverride = returnPos;
        entry.domainIdOverride = returnDomainId;
        entry.floorIdOverride = returnFloorId;
        entry.animStateOverride = 'idle';
        entry.lastFingerprint = semanticFingerprint(restoredSnap, restoredActions);
        roomState.set(npcId, entry);
        roomRevision += 1;
      };
    } else if (verb === 'fight') {
      let rawRes;
      try {
        rawRes = cfg.party.prepareFight(delegateCtx);
      } catch (err) {
        return fail('DELEGATE_ERROR', 'delegate_prepare_failed', '交战服务准备失败。', { error: toErrorMessage(err) });
      }
      const parsedDel = parseDelegatePrepareResult(rawRes, true);
      if (!parsedDel.ok) {
        const cleanupErrors = [];
        if (parsedDel.abortFn) tryAbortDelegate({ abort: parsedDel.abortFn }, cleanupErrors);
        if (parsedDel.delegateRejected) {
          return fail(parsedDel.code, parsedDel.reason, parsedDel.reasonZh);
        }
        return fail('INVALID_DELEGATE_RESULT', parsedDel.reason, '交战服务返回结果无效。', {
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }
      delegateHooks = parsedDel.hooks;
      const dv = parsedDel.value;
      const rawPayload = hasOwn(dv, 'privateResult') ? dv.privateResult : null;
      const cleanPayload = rawPayload === null ? { ok: true, value: null } : sanitizeJsonData(rawPayload);
      if (!cleanPayload.ok) {
        const cleanupErrors = [];
        tryAbortDelegate(delegateHooks, cleanupErrors);
        return fail('INVALID_DELEGATE_RESULT', cleanPayload.reason, '交战结果包含非法数据。', {
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }
      const nextStance = dv.stance === 'FLEE' || dv.stance === 'HOSTILE'
        ? dv.stance
        : (snap.courage < 0.35 ? 'FLEE' : 'HOSTILE');
      const removeFromScene = dv.removed === true;
      nextNpcRevision = baseNpcRevision + 1;
      if (removeFromScene) {
        publicRows = Object.freeze([]);
        removed = Object.freeze([npcId]);
      } else {
        const afterRow = buildPublicRow({
          npcId,
          status: 'in_combat',
          position: snap.position,
          actions: [],
          revision: nextNpcRevision,
          stance: nextStance,
          animState: snap.animState,
        });
        publicRows = Object.freeze([afterRow]);
        removed = Object.freeze([]);
      }
      privateResult = makeFrozenRecord([
        ['actorId', actorId],
        ['commandId', commandId],
        ['kind', 'fight'],
        ['npcId', npcId],
        ['result', cleanPayload.value],
        ['revision', nextNpcRevision],
        ['stance', nextStance],
      ]);
      applyTransition = () => {
        const entry = roomState.get(npcId) ?? { revision: baseNpcRevision };
        entry.revision = nextNpcRevision;
        entry.status = 'in_combat';
        entry.statusOverride = 'in_combat';
        entry.stanceOverride = nextStance;
        entry.hostileTargetActorId = actorId;
        entry.presentInScene = !removeFromScene;
        entry.wasInScene = !removeFromScene;
        entry.lastFingerprint = semanticFingerprint({
          ...snap,
          status: 'in_combat',
          present: !removeFromScene,
          stance: nextStance,
        }, []);
        roomState.set(npcId, entry);
        roomRevision += 1;
      };
    }

    const tx = {
      state: 'prepared',
      beforeEntry: null,
      beforeRoomRevision: 0,
      committedRevision: baseNpcRevision,
      forceDispose() {
        if (tx.state !== 'prepared') return [];
        tx.state = 'disposed';
        activePrepared.delete(tx);
        const errs = [];
        tryAbortDelegate(delegateHooks, errs);
        return errs;
      },
    };
    activePrepared.add(tx);

    function abort() {
      if (tx.state === 'aborted' || tx.state === 'disposed') {
        return Object.freeze({ ok: true, aborted: true, alreadyAborted: true });
      }
      if (tx.state === 'committed') {
        return fail('ALREADY_COMMITTED', 'already_committed', '事务已提交，无法中止。');
      }
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '事务已回滚。');
      }
      tx.state = 'aborted';
      activePrepared.delete(tx);
      const cleanupErrors = [];
      tryAbortDelegate(delegateHooks, cleanupErrors);
      if (cleanupErrors.length > 0) {
        return fail('CLEANUP_FAILED', 'abort_failed', '中止事务时清理失败。', {
          cleanupErrors: Object.freeze(cleanupErrors),
        });
      }
      return Object.freeze({ ok: true, aborted: true });
    }

    function commit() {
      if (tx.state === 'committed') {
        return fail('ALREADY_COMMITTED', 'already_committed', '事务只能提交一次。');
      }
      if (tx.state === 'aborted' || tx.state === 'disposed') {
        return fail('TX_ABORTED', 'tx_aborted', '事务已中止或失效。');
      }
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '事务已回滚。');
      }
      const abortWith = (errRes) => {
        tx.state = 'aborted';
        activePrepared.delete(tx);
        const cleanupErrors = [];
        tryAbortDelegate(delegateHooks, cleanupErrors);
        if (cleanupErrors.length > 0) {
          return fail(errRes.code, errRes.reason, errRes.reasonZh, {
            cleanupErrors: Object.freeze(cleanupErrors),
          });
        }
        return errRes;
      };

      const curScopeErr = verifyRoomScope();
      if (curScopeErr) return abortWith(curScopeErr);

      const curAuth = resolveAuthorizedActor(actorId, peerId);
      if (!curAuth.ok) return abortWith(curAuth);
      const curActor = curAuth.actor;

      const { spatialRevision: curSpatialRevision } = syncRoomScene();
      const curWorldRevision = host.getWorldRevision();
      const { frame: curFrame } = readClock(reqTick, reqGameSec, reqNowMs);
      const curSnap = inspectNpc(npcId, {
        frame: curFrame,
        spatialRevision: curSpatialRevision,
        worldRevision: curWorldRevision,
      });

      if (!curSnap) {
        return abortWith(fail('UNAVAILABLE', 'unavailable', '目标居民已不在场。'));
      }
      if (curSnap.revision !== baseNpcRevision || curWorldRevision !== baseWorldRevision) {
        return abortWith(fail('STALE_REVISION', 'stale_revision', '情形变了，请重新选择。'));
      }
      if (curSpatialRevision !== baseSpatialRevision) {
        return abortWith(fail('STALE_SPATIAL_REVISION', 'stale_spatial_revision', '周围情形变了，请重新确认。'));
      }
      if (curSnap.bindingEpoch !== baseBindingEpoch) {
        return abortWith(fail('STALE_BINDING', 'stale_binding', '对方状态已变，请重新确认。'));
      }
      if (curSnap.status !== baseStatus || curSnap.roomRecruitedBy !== baseRecruitedBy) {
        return abortWith(fail('STATE_CHANGED', 'state_changed', '对方状态已变，请重新确认。'));
      }

      const curElig = evaluateResidentEligibility({
        mode: 'room',
        inRoom: true,
        inCombat: isCombatLocked(actorId, npcId),
        verb,
        actor: curActor,
        npc: toEligibilityNpc(curSnap, { checkAffinity: verb === 'trade', frame: curFrame }),
        expected: { revision: baseNpcRevision, worldRevision: baseWorldRevision, spatialRevision: baseSpatialRevision, bindingEpoch: baseBindingEpoch },
        checkSight,
      });
      if (!curElig.ok) return abortWith(curElig);

      tx.beforeEntry = cloneRoomEntry(roomState.get(npcId));
      tx.beforeRoomRevision = roomRevision;

      if (delegateHooks) {
        let delCommitRes;
        try {
          delCommitRes = delegateHooks.commit();
        } catch (err) {
          return abortWith(fail('COMMIT_FAILED', 'delegate_commit_failed', '领域服务提交失败。', {
            error: toErrorMessage(err),
          }));
        }
        if (isThenable(delCommitRes)) {
          return abortWith(fail('COMMIT_FAILED', 'async_result_unsupported', '领域服务提交返回了异步对象。'));
        }
        if (delCommitRes && typeof delCommitRes === 'object') {
          const okDesc = readOwnData(delCommitRes, 'ok');
          if (!okDesc.ok || okDesc.value === false) {
            const reasonDesc = readOwnData(delCommitRes, 'reason');
            const codeDesc = readOwnData(delCommitRes, 'code');
            const reasonZhDesc = readOwnData(delCommitRes, 'reasonZh');
            return abortWith(fail(
              codeDesc.ok && typeof codeDesc.value === 'string' ? codeDesc.value : 'COMMIT_FAILED',
              reasonDesc.ok && typeof reasonDesc.value === 'string' ? reasonDesc.value : 'delegate_commit_failed',
              reasonZhDesc.ok && typeof reasonZhDesc.value === 'string' ? reasonZhDesc.value : '领域服务提交失败。',
            ));
          }
        }
      }

      try {
        applyTransition();
      } catch (err) {
        if (tx.beforeEntry === null) roomState.delete(npcId);
        else roomState.set(npcId, cloneRoomEntry(tx.beforeEntry));
        roomRevision = tx.beforeRoomRevision;
        const cleanupErrors = [];
        if (delegateHooks) tryRollbackDelegate(delegateHooks, cleanupErrors);
        tx.state = 'aborted';
        activePrepared.delete(tx);
        return fail('COMMIT_FAILED', 'transition_failed', '更新房间居民状态失败。', {
          error: toErrorMessage(err),
          ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
        });
      }

      tx.committedRevision = nextNpcRevision;
      tx.state = 'committed';
      activePrepared.delete(tx);
      return Object.freeze({
        ok: true,
        commandId,
        npcId,
        verb,
        actorId,
        revision: nextNpcRevision,
        worldRevision: curWorldRevision,
        publicRows,
        removed,
        privateResult,
      });
    }

    function rollback() {
      if (tx.state === 'prepared') {
        return fail('NOT_COMMITTED', 'not_committed', '未提交的事务请使用中止接口。');
      }
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '事务已回滚。');
      }
      if (tx.state === 'aborted' || tx.state === 'disposed') {
        return fail('TX_ABORTED', 'tx_aborted', '事务已中止或失效。');
      }
      if (disposed) {
        return fail('DISPOSED', 'authority_disposed', '房间居民句柄已撤销。');
      }
      const curEntry = roomState.get(npcId);
      const curRev = curEntry ? curEntry.revision : 0;
      if (curRev !== tx.committedRevision) {
        return fail('STALE_REVISION', 'rollback_revision_conflict', '目标居民已有后续变更，无法回滚。');
      }

      // Reverse order (LIFO): restore room working set first, then delegate rollback.
      if (tx.beforeEntry === null) roomState.delete(npcId);
      else roomState.set(npcId, cloneRoomEntry(tx.beforeEntry));
      roomRevision = tx.beforeRoomRevision;

      const cleanupErrors = [];
      if (delegateHooks) {
        tryRollbackDelegate(delegateHooks, cleanupErrors);
      }

      const rollbackPublicRows = beforeRow && (verb === 'recruit' || verb === 'fight' || (verb === 'trade' && nextNpcRevision !== baseNpcRevision))
        ? Object.freeze([beforeRow])
        : Object.freeze([]);
      const rollbackRemoved = verb === 'leave'
        ? Object.freeze([npcId])
        : Object.freeze([]);

      if (cleanupErrors.length > 0) {
        tx.state = 'rollback_failed';
        return fail('ROLLBACK_FAILED', 'rollback_failed', '回滚事务时清理失败。', {
          npcId,
          revision: baseNpcRevision,
          publicRows: rollbackPublicRows,
          removed: rollbackRemoved,
          cleanupErrors: Object.freeze(cleanupErrors),
        });
      }

      tx.state = 'rolled_back';
      return Object.freeze({
        ok: true,
        rolledBack: true,
        npcId,
        revision: baseNpcRevision,
        publicRows: rollbackPublicRows,
        removed: rollbackRemoved,
      });
    }

    return Object.freeze({
      ok: true,
      commandId,
      npcId,
      verb,
      actorId,
      intentDigest,
      baseRevision: baseNpcRevision,
      nextRevision: nextNpcRevision,
      worldRevision: baseWorldRevision,
      spatialRevision: baseSpatialRevision,
      commit,
      rollback,
      abort,
      publicRows,
      removed,
      privateResult,
    });
  }

  function sample(options = undefined) {
    const scopeErr = verifyRoomScope();
    if (scopeErr) return scopeErr;

    let filterNpcIds = null;
    let filterDomainId = null;
    let filterFloorId = null;
    let filterRegionId = null;
    let optTick;
    let maxRows = MAX_SAMPLE_ROWS;

    if (options !== undefined) {
      const ancestors = new WeakSet();
      const scanned = scanPlainRecord(options, 'invalid_sample_options', 16, ancestors);
      if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '采样参数无效。');
      const bad = checkAllowedKeys(scanned.keys, ALLOWED_SAMPLE_KEYS, key =>
        (FORBIDDEN_OVERRIDE_KEYS.has(key) ? 'forbidden_override_field' : 'unknown_field'));
      if (bad) return fail('INVALID_REQUEST', bad, '采样参数包含非法字段。');
      const o = scanned.value;
      for (let i = 0; i < scanned.keys.length; i += 1) {
        if (o[scanned.keys[i]] === undefined) {
          return fail('INVALID_REQUEST', 'explicit_undefined', '采样参数包含未定义字段。');
        }
      }
      if (hasOwn(o, 'npcIds')) {
        ancestors.add(options);
        try {
          const arr = readDenseArray(o.npcIds, MAX_FILTER_IDS, 'invalid_npc_ids', 'too_many_npc_ids', ancestors);
          if (!arr.ok) return fail('INVALID_REQUEST', arr.reason, '居民过滤列表无效。');
          filterNpcIds = new Set();
          for (let i = 0; i < arr.value.length; i += 1) {
            if (!isValidNpcId(arr.value[i])) {
              return fail('INVALID_REQUEST', 'invalid_npc_id', '居民过滤列表包含非法标识。');
            }
            filterNpcIds.add(arr.value[i]);
          }
        } finally {
          ancestors.delete(options);
        }
      }
      if (hasOwn(o, 'domainId')) {
        if (!isNonNegSafeInt(o.domainId)) return fail('INVALID_REQUEST', 'invalid_domain_id', '空间域无效。');
        filterDomainId = cleanZero(o.domainId);
      }
      if (hasOwn(o, 'floorId')) {
        if (!isSafeInt(o.floorId)) return fail('INVALID_REQUEST', 'invalid_floor_id', '楼层无效。');
        filterFloorId = cleanZero(o.floorId);
      }
      if (hasOwn(o, 'regionId')) {
        if (!isCanonicalId(o.regionId, 128)) return fail('INVALID_REQUEST', 'invalid_region_id', '区域标识无效。');
        filterRegionId = o.regionId;
      }
      if (hasOwn(o, 'tick')) {
        if (!isNonNegSafeInt(o.tick)) return fail('INVALID_REQUEST', 'invalid_tick', '仿真步无效。');
        optTick = cleanZero(o.tick);
      }
      if (hasOwn(o, 'maxRows')) {
        if (!isPosSafeInt(o.maxRows) || o.maxRows > MAX_SAMPLE_ROWS) {
          return fail('INVALID_REQUEST', 'invalid_limits', '采样行数上限无效。');
        }
        maxRows = o.maxRows;
      }
    }

    const { spatialRevision } = syncRoomScene();
    const worldRevision = host.getWorldRevision();
    const { tick, frame } = readClock(optTick, undefined, undefined);

    const candidateIds = new Set();
    const bindings = roomScene.listBindings();
    for (let i = 0; i < bindings.length; i += 1) {
      candidateIds.add(bindings[i].actorId);
    }
    for (const id of roomState.keys()) {
      candidateIds.add(id);
    }

    const sortedIds = [...candidateIds].sort(compareCodePoint);
    const rows = [];
    const removed = [];
    let hasMore = false;

    for (let i = 0; i < sortedIds.length; i += 1) {
      const npcId = sortedIds[i];
      if (filterNpcIds !== null && !filterNpcIds.has(npcId)) continue;
      const snap = inspectNpc(npcId, { frame, spatialRevision, worldRevision });
      const row = rowForSnap(snap);
      if (!row) {
        const entry = roomState.get(npcId);
        if (entry && (entry.everInScene || entry.status === 'recruited' || entry.statusOverride === 'in_combat')) {
          const entryDomain = snap ? snap.domainId : (entry.originDomainId ?? entry.domainIdOverride);
          const entryFloor = snap ? snap.floorId : (entry.originFloorId ?? entry.floorIdOverride);
          const domainOk = filterDomainId === null || entryDomain === filterDomainId;
          const floorOk = filterFloorId === null || entryFloor === filterFloorId;
          if (domainOk && floorOk) removed.push(npcId);
        }
        continue;
      }
      if (filterDomainId !== null && snap.domainId !== filterDomainId) continue;
      if (filterFloorId !== null && snap.floorId !== filterFloorId) continue;
      if (filterRegionId !== null) {
        let npcRegionId = null;
        if (cfg.regionKeyForNpc) {
          try {
            const rk = cfg.regionKeyForNpc(npcId, snap.entity, snap.binding);
            if (rk && typeof rk === 'object' && typeof rk.regionId === 'string') {
              npcRegionId = rk.regionId;
            }
          } catch {
            npcRegionId = null;
          }
        } else if (typeof snap.entity?.regionId === 'string') {
          npcRegionId = snap.entity.regionId;
        }
        if (npcRegionId !== filterRegionId) continue;
      }
      if (rows.length >= maxRows) {
        hasMore = true;
        continue;
      }
      rows.push(row);
    }

    return Object.freeze({
      ok: true,
      scope: cfg.scope,
      tick,
      worldRevision,
      spatialRevision,
      roomRevision,
      rows: Object.freeze(rows),
      removed: Object.freeze(removed),
      hasMore,
    });
  }

  let registrationRecord = null;
  function dispose() {
    if (disposed) return Object.freeze({ ok: true, disposed: true });
    disposed = true;
    const cleanupErrors = [];
    const pending = [...activePrepared];
    for (let i = pending.length - 1; i >= 0; i -= 1) {
      const errs = pending[i].forceDispose();
      for (let j = 0; j < errs.length; j += 1) cleanupErrors.push(errs[j]);
    }
    activePrepared.clear();
    roomState.clear();
    roomScene.reset();
    if (host.onUnregister && registrationRecord) {
      try {
        host.onUnregister(registrationRecord);
      } catch (err) {
        cleanupErrors.push(`unregister_failed:${toErrorMessage(err)}`);
      }
    }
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

  registrationRecord = Object.freeze({
    isActive: () => !disposed,
    dispose,
  });
  if (host.onRegister) {
    host.onRegister(registrationRecord);
  }

  return Object.freeze({
    read,
    prepare,
    sample,
    dispose,
  });
}
