/**
 * @file src/app/ResidentPartyPort.js
 * Room-scoped host-authoritative party recruitment, dismissal, and hostile
 * encounter transaction port for Turn 23 WP-23AN
 * (`docs/TURN23_WORLD_MODEL_PLAN.md` sections 1, 3.1, and 3.2).
 *
 * Guarantees:
 * - Zero mutable module state, zero timers, zero randomness, zero wall-clock
 *   reads, zero direct DOM/Three.js or Node-only dependencies, and zero static
 *   circular imports.
 * - Strict own enumerable data descriptor inspection on external inputs
 *   (never invokes getters or reads inherited properties); rejects custom
 *   prototypes, symbol keys, non-enumerable properties, dangerous keys
 *   (`__proto__`, `constructor`, `prototype`), cycles, sparse or expando
 *   arrays, async/generator hooks, Promises/thenables, implicit numeric
 *   coercions, unknown fields, and override/bypass fields.
 * - Strictly room-scoped (`worldId`, `roomId`, `epoch`) and host-only; never
 *   mutates offline `game.party`, `game.worldEntities`, permanent passports,
 *   or caller-supplied objects, and refuses cross-room/cross-world carry-out.
 * - Enforces player connection limit (`MAX_PARTY_PEERS = 4`) independently from
 *   total combat capacity (`24` units across 4 squads of 6) and companion caps.
 * - Synchronous two-phase prepare/commit/rollback/abort for recruit, leave, and
 *   fight aligned with `src/app/ResidentAuthority.js` `ports.party` contract:
 *   reserves a real seat in `RaidRoster` on prepare without mutating active
 *   slots/revision/faction/scene until `commit()`, rolls back in reverse order
 *   (LIFO) on failure, and reports cleanup errors alongside the original error.
 * - Hostile encounters bind to existing `HostRaidEncounter` (or injected
 *   reversible launcher), are created at most once, settled at most once, and
 *   reject quest-protected targets.
 * - Supports temporary disconnect seat preservation backed by an existing
 *   read-only reconnect vault, validated resume within the same room scope,
 *   timer-free expiry sweep, single return on leave/timeout/dispose, and strict
 *   non-duplication of dead companions.
 * - Disposing aborts pending prepared transactions in LIFO order, releases and
 *   returns alive room companions once, disposes encounters owned by this port,
 *   and never disposes borrowed services.
 *
 * Named exports:
 * - `createResidentPartyPort`: constructs the frozen, revocable room party port
 *   handle. Consumer: `WP-23AW` (`src/app/RoomResidentBinding.js`, wired into
 *   `ResidentInteractions.bindRoomAuthority` as `ports.party`).
 */

import { parseIdentityId } from '../core/IdentityIds.js';
import { HostRaidEncounter } from '../network/HostRaidEncounter.js';
import { MAX_PARTY_PEERS } from '../network/WireProtocol.js';
import { RaidRoster } from '../party/raid/RaidRoster.js';
import { SpatialDomainId } from '../physics/SurfaceTypes.js';
import { createCharacter } from '../rules/DnD5eCombatAndSpells.js';

const MAX_COMBAT_CAPACITY = 24;
const MAX_SQUADS = 4;
const DEFAULT_RECONNECT_TTL_MS = 60000;
const MAX_ID_LENGTH = 256;
const MAX_COORD_M = 1e7;
const MAX_RECORD_KEYS = 64;
const MAX_LIST_LENGTH = 256;
const MAX_TEXT_LENGTH = 256;
const MAX_COMMITTED_COMMANDS = 4096;

const TOKEN_ID_RE = /^[^\s\u0000-\u001f\u007f-\u009f]+$/;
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
  'skipCapacity',
  'ignoreRange',
  'ignoreSight',
  'ignoreProtection',
  'ignoreQuest',
  'ignoreRevision',
  'ignoreCapacity',
  'ignoreScope',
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
  'exportToSolo',
  'writeSoloParty',
  'writePassport',
  'carryOut',
  'transferToRoom',
]);

const VALID_ROLES = new Set(['TANK', 'HEALER', 'DPS', 'SUPPORT', 'CC']);
const VALID_STANCES = new Set(['ALLY', 'FLEE', 'FRIENDLY', 'HOSTILE', 'NEUTRAL', 'SURRENDERED', 'WARY']);
const VALID_SETTLE_OUTCOMES = new Set(['victory', 'defeat', 'fled', 'truce', 'aborted', 'draw']);
const BLOCKED_RECRUIT_STATUSES = new Set([
  'dead',
  'deceased',
  'replaced',
  'down',
  'in_combat',
  'recruited',
  'missing',
  'traveling',
  'imprisoned',
  'incapacitated',
  'busy',
]);
const BLOCKED_FIGHT_STATUSES = new Set([
  'dead',
  'deceased',
  'replaced',
  'down',
  'in_combat',
  'recruited',
  'missing',
  'imprisoned',
  'incapacitated',
]);

const ALLOWED_SERVICE_KEYS = new Set([
  'worldId',
  'roomId',
  'epoch',
  'authority',
  'commanderId',
  'getRoomScope',
  'isHost',
  'isAdmitted',
  'roster',
  'raid',
  'maxPlayers',
  'maxCombatCapacity',
  'maxCompanions',
  'maxCompanionsPerPlayer',
  'players',
  'listPlayers',
  'reconnectVault',
  'reconnectTtlMs',
  'clock',
  'isInCombat',
  'isQuestProtected',
  'getQuestOverlay',
  'canRecruit',
  'allowedFactions',
  'isFactionAllowed',
  'entityAdapter',
  'resolveUnit',
  'buildCompanionUnit',
  'buildEnemyUnit',
  'buildPlayerUnit',
  'combat',
  'startEncounter',
  'getActiveEncounter',
  'encounterOptions',
  'onCompanionChange',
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
  'position',
  'domainId',
  'floorId',
  'connected',
  'worldId',
  'roomId',
  'epoch',
]);
const ALLOWED_NPC_KEYS = new Set([
  'npcId',
  'residentId',
  'inventoryId',
  'bindingEpoch',
  'revision',
  'position',
  'domainId',
  'floorId',
  'originPosition',
  'originDomainId',
  'originFloorId',
  'role',
  'squadIndex',
  'status',
  'stance',
  'courage',
  'questProtected',
  'recruitedBy',
  'recruitable',
  'faction',
  'factionId',
]);
const ALLOWED_ELIGIBILITY_KEYS = new Set([
  'ok',
  'mode',
  'verb',
  'actorId',
  'npcId',
  'domainId',
  'floorId',
  'distanceM',
  'deltaY',
  'spatialRevision',
  'bindingEpoch',
  'revision',
  'controller',
  'stance',
  'questProtected',
]);
const ALLOWED_DISCONNECT_KEYS = new Set([
  'peerId',
  'actorId',
  'preserveSession',
  'reconnectTtlMs',
  'nowMs',
  'reason',
  'scope',
]);
const ALLOWED_RESUME_KEYS = new Set([
  'peerId',
  'actorId',
  'reconnectToken',
  'nowMs',
  'scope',
]);
const ALLOWED_SWEEP_KEYS = new Set(['nowMs', 'scope']);
const ALLOWED_REGISTER_PLAYER_KEYS = new Set([
  'actorId',
  'peerId',
  'role',
  'squadIndex',
  'position',
  'domainId',
  'floorId',
  'seatInRoster',
  'scope',
]);
const ALLOWED_REMOVE_PLAYER_KEYS = new Set(['peerId', 'actorId', 'nowMs', 'reason', 'scope']);
const ALLOWED_MARK_DEAD_KEYS = new Set(['npcId', 'commandId', 'reason', 'scope']);
const ALLOWED_SETTLE_KEYS = new Set([
  'encounterId',
  'commandId',
  'outcome',
  'defeatedIds',
  'escapedIds',
  'survivorIds',
  'reason',
  'nowMs',
  'scope',
]);
const ALLOWED_ENCOUNTER_OPTION_KEYS = new Set([
  'skills',
  'rules',
  'conditionRules',
  'onConditions',
  'onFact',
  'clock',
  'getFrame',
  'resolveContactTarget',
  'contact',
  'canSee',
  'isWalkable',
  'spatial',
  'getEffective',
  'inspectActor',
  'getKnown',
  'known',
  'getSpecies',
  'species',
  'tactics',
  'seed',
  'roll',
  'chooseIntent',
]);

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
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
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

function swallowThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  try {
    let cursor = value;
    let depth = 0;
    while (cursor !== null && depth < 16) {
      const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
      if (desc) {
        if (hasOwn(desc, 'value') && typeof desc.value === 'function') {
          desc.value.call(value, () => {}, () => {});
        }
        return;
      }
      cursor = Object.getPrototypeOf(cursor);
      depth += 1;
    }
  } catch {
    // Isolate malformed thenables.
  }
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
    return err.message.trim().slice(0, MAX_TEXT_LENGTH);
  }
  if (typeof err === 'string' && err.trim().length > 0) {
    return err.trim().slice(0, MAX_TEXT_LENGTH);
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

function hasDangerousOwnKey(obj) {
  if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return false;
  const keys = Reflect.ownKeys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    if (typeof keys[i] === 'string' && DANGEROUS_KEYS.has(keys[i])) return true;
  }
  return false;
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

function checkAllowedKeys(keys, allowedSet, unknownReason = 'unknown_field') {
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (FORBIDDEN_OVERRIDE_KEYS.has(key)) return 'forbidden_override_field';
    if (!allowedSet.has(key)) return unknownReason;
  }
  return null;
}

function readPositionStrict(raw, ancestors = null, requireY = false) {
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

function readScopeRecord(raw, ancestors = null) {
  const rec = scanPlainRecord(raw, 'invalid_scope', 8, ancestors);
  if (!rec.ok) return rec;
  const bad = checkAllowedKeys(rec.keys, ALLOWED_SCOPE_KEYS);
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

function readCanonicalIdList(raw, ancestors = null) {
  if (raw === undefined) return { ok: true, value: Object.freeze([]) };
  const arr = readDenseArray(raw, MAX_LIST_LENGTH, 'invalid_id_list', 'id_list_too_large', ancestors);
  if (!arr.ok) return arr;
  const seen = new Set();
  for (let i = 0; i < arr.value.length; i += 1) {
    const item = arr.value[i];
    if (!isCanonicalId(item)) return { ok: false, reason: 'invalid_id_list' };
    seen.add(item);
  }
  return { ok: true, value: Object.freeze([...seen].sort(compareCodePoint)) };
}

function cloneCombatUnit(raw, defaults) {
  let cloned = null;
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    try {
      cloned = structuredClone(raw);
    } catch {
      cloned = null;
    }
  }
  const pos = defaults.position ?? { x: 0, y: 0, z: 0 };
  if (!cloned) {
    cloned = createCharacter({
      id: defaults.id,
      name: defaults.name ?? defaults.id,
      classId: defaults.classId ?? 'fighter',
      faction: defaults.faction,
      position: { x: pos.x, y: pos.y ?? 0, z: pos.z },
      level: 1,
      ...(defaults.isPlayer === true ? { isPlayer: true } : null),
    });
  }
  cloned.id = defaults.id;
  cloned.faction = defaults.faction;
  cloned.team = defaults.team;
  if (defaults.isPlayer === true) cloned.isPlayer = true;
  if (defaults.isHostile === true) cloned.isHostile = true;
  if (defaults.raidCompanion !== undefined) cloned.raidCompanion = defaults.raidCompanion;
  if (defaults.role !== undefined) cloned.role = defaults.role;
  if (defaults.squadIndex !== undefined) cloned.squadIndex = defaults.squadIndex;
  cloned.position = { x: cleanZero(pos.x), y: cleanZero(pos.y ?? 0), z: cleanZero(pos.z) };
  if (defaults.domainId !== undefined && defaults.domainId !== null) cloned.domainId = cleanZero(defaults.domainId);
  if (defaults.floorId !== undefined && defaults.floorId !== null) cloned.floorId = cleanZero(defaults.floorId);
  if (!isFiniteNum(cloned.maxHp) || cloned.maxHp <= 0) cloned.maxHp = isFiniteNum(cloned.hp) && cloned.hp > 0 ? cloned.hp : 20;
  if (!isFiniteNum(cloned.hp) || cloned.hp <= 0) cloned.hp = cloned.maxHp;
  return cloned;
}

function parseOptionalSyncHook(rec, key) {
  if (!hasOwn(rec, key) || rec[key] === undefined || rec[key] === null) {
    return { ok: true, fn: null };
  }
  if (typeof rec[key] !== 'function') return { ok: false, reason: `invalid_${key}` };
  if (isAsyncOrGeneratorFunction(rec[key])) return { ok: false, reason: 'async_hook_unsupported' };
  return { ok: true, fn: rec[key] };
}

function parseClock(raw) {
  if (raw === undefined || raw === null) {
    return { ok: true, value: Object.freeze({ now: null, getGameSec: null, getTick: null }) };
  }
  if (typeof raw === 'function') {
    if (isAsyncOrGeneratorFunction(raw)) return { ok: false, reason: 'async_hook_unsupported' };
    return { ok: true, value: Object.freeze({ now: raw, getGameSec: null, getTick: null }) };
  }
  if (typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
    return { ok: false, reason: 'invalid_clock' };
  }
  const nowRes = readServiceMethod(raw, 'now');
  const secRes = readServiceMethod(raw, 'getGameSec');
  const tickRes = readServiceMethod(raw, 'getTick');
  if (!nowRes.ok || !secRes.ok || !tickRes.ok) return { ok: false, reason: 'invalid_clock' };
  if (!nowRes.present && !secRes.present && !tickRes.present) return { ok: false, reason: 'invalid_clock' };
  return {
    ok: true,
    value: Object.freeze({
      now: nowRes.fn,
      getGameSec: secRes.fn,
      getTick: tickRes.fn,
    }),
  };
}

function parseEntityAdapter(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
    return { ok: false, reason: 'invalid_entity_adapter' };
  }
  const removeRes = readServiceMethod(raw, 'removeEntity');
  const restoreRes = readServiceMethod(raw, 'restoreEntity');
  const factionRes = readServiceMethod(raw, 'setFaction');
  const isDeadRes = readServiceMethod(raw, 'isDead');
  const getRes = readServiceMethod(raw, 'getEntity');
  if (!removeRes.ok || !restoreRes.ok || !factionRes.ok || !isDeadRes.ok || !getRes.ok) {
    return { ok: false, reason: 'invalid_entity_adapter' };
  }
  if (removeRes.present && !restoreRes.present) {
    return { ok: false, reason: 'non_reversible_entity_adapter' };
  }
  return {
    ok: true,
    value: Object.freeze({
      removeEntity: removeRes.fn,
      restoreEntity: restoreRes.fn,
      setFaction: factionRes.fn,
      isDead: isDeadRes.fn,
      getEntity: getRes.fn,
    }),
  };
}

function parseReconnectVault(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (raw instanceof Map) {
    if (hasDangerousOwnKey(raw)) return { ok: false, reason: 'invalid_reconnect_vault' };
    return {
      ok: true,
      value: Object.freeze({
        get: peerId => Map.prototype.get.call(raw, peerId),
        verify: null,
      }),
    };
  }
  if (typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
    return { ok: false, reason: 'invalid_reconnect_vault' };
  }
  const getRes = readServiceMethod(raw, 'get');
  const verifyRes = readServiceMethod(raw, 'verify');
  if (!getRes.ok || !verifyRes.ok) return { ok: false, reason: 'invalid_reconnect_vault' };
  if (!getRes.present && !verifyRes.present) return { ok: false, reason: 'invalid_reconnect_vault' };
  return {
    ok: true,
    value: Object.freeze({
      get: getRes.fn,
      verify: verifyRes.fn,
    }),
  };
}

function parseCombatService(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
    return { ok: false, reason: 'invalid_combat_service' };
  }
  const startRes = readServiceMethod(raw, 'startEncounter');
  const revRes = readServiceMethod(raw, 'getRevision');
  const serRes = readServiceMethod(raw, 'serializeCombatState');
  const resRes = readServiceMethod(raw, 'restoreCombatState');
  if (!startRes.ok || !revRes.ok || !serRes.ok || !resRes.ok) {
    return { ok: false, reason: 'invalid_combat_service' };
  }
  if (!startRes.present || !revRes.present) return { ok: false, reason: 'invalid_combat_service' };
  if (!serRes.present || !resRes.present) return { ok: false, reason: 'non_reversible_combat_service' };
  return { ok: true, value: raw };
}

function parseEncounterOptions(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw === 'function') {
    if (isAsyncOrGeneratorFunction(raw)) return { ok: false, reason: 'async_hook_unsupported' };
    return { ok: true, value: raw };
  }
  const scanned = scanPlainRecord(raw, 'invalid_encounter_options', 32);
  if (!scanned.ok) return scanned;
  const bad = checkAllowedKeys(scanned.keys, ALLOWED_ENCOUNTER_OPTION_KEYS);
  if (bad) return { ok: false, reason: bad };
  const copy = Object.create(null);
  for (let i = 0; i < scanned.keys.length; i += 1) {
    const k = scanned.keys[i];
    copy[k] = scanned.value[k];
  }
  return { ok: true, value: copy };
}

function parseServices(raw) {
  const ancestors = new WeakSet();
  const scanned = scanPlainRecord(raw, 'invalid_services', MAX_RECORD_KEYS, ancestors);
  if (!scanned.ok) return scanned;
  const bad = checkAllowedKeys(scanned.keys, ALLOWED_SERVICE_KEYS);
  if (bad) return { ok: false, reason: bad };
  const v = scanned.value;

  if (!isValidWorldId(v.worldId)) return { ok: false, reason: 'invalid_world_id' };
  if (!isValidRoomId(v.roomId)) return { ok: false, reason: 'invalid_room_id' };
  if (!isCanonicalId(v.epoch)) return { ok: false, reason: 'invalid_epoch' };
  if (hasOwn(v, 'authority') && v.authority !== undefined) {
    if (v.authority === 'guest') return { ok: false, reason: 'guest_authority_forbidden' };
    if (v.authority !== 'host') return { ok: false, reason: 'not_host_authority' };
  }
  let commanderId = null;
  if (hasOwn(v, 'commanderId') && v.commanderId !== undefined && v.commanderId !== null) {
    if (!isValidActorId(v.commanderId)) return { ok: false, reason: 'invalid_commander_id' };
    commanderId = v.commanderId;
  }

  let maxPlayers = MAX_PARTY_PEERS;
  if (hasOwn(v, 'maxPlayers') && v.maxPlayers !== undefined) {
    if (!isPosSafeInt(v.maxPlayers)) return { ok: false, reason: 'invalid_max_players' };
    if (v.maxPlayers > MAX_PARTY_PEERS) return { ok: false, reason: 'player_limit_exceeds_max' };
    maxPlayers = v.maxPlayers;
  }

  let maxCombatCapacity = MAX_COMBAT_CAPACITY;
  if (hasOwn(v, 'maxCombatCapacity') && v.maxCombatCapacity !== undefined) {
    if (!isPosSafeInt(v.maxCombatCapacity)) return { ok: false, reason: 'invalid_max_combat_capacity' };
    if (v.maxCombatCapacity > MAX_COMBAT_CAPACITY) return { ok: false, reason: 'capacity_exceeds_max' };
    maxCombatCapacity = v.maxCombatCapacity;
  }

  let maxCompanions = maxCombatCapacity;
  if (hasOwn(v, 'maxCompanions') && v.maxCompanions !== undefined) {
    if (!isNonNegSafeInt(v.maxCompanions) || v.maxCompanions > maxCombatCapacity) {
      return { ok: false, reason: 'invalid_max_companions' };
    }
    maxCompanions = v.maxCompanions;
  }

  let maxCompanionsPerPlayer = null;
  if (hasOwn(v, 'maxCompanionsPerPlayer') && v.maxCompanionsPerPlayer !== undefined && v.maxCompanionsPerPlayer !== null) {
    if (!isNonNegSafeInt(v.maxCompanionsPerPlayer) || v.maxCompanionsPerPlayer > maxCombatCapacity) {
      return { ok: false, reason: 'invalid_max_companions_per_player' };
    }
    maxCompanionsPerPlayer = v.maxCompanionsPerPlayer;
  }

  let reconnectTtlMs = DEFAULT_RECONNECT_TTL_MS;
  if (hasOwn(v, 'reconnectTtlMs') && v.reconnectTtlMs !== undefined) {
    if (v.reconnectTtlMs === null) {
      reconnectTtlMs = null;
    } else if (!isNonNegFinite(v.reconnectTtlMs)) {
      return { ok: false, reason: 'invalid_reconnect_ttl' };
    } else {
      reconnectTtlMs = cleanZero(v.reconnectTtlMs);
    }
  }

  let roster = null;
  let raid = null;
  if (hasOwn(v, 'roster') && v.roster !== undefined && v.roster !== null) {
    if (!(v.roster instanceof RaidRoster) || hasDangerousOwnKey(v.roster)) {
      return { ok: false, reason: 'invalid_roster' };
    }
    roster = v.roster;
  }
  if (hasOwn(v, 'raid') && v.raid !== undefined && v.raid !== null) {
    if (typeof v.raid !== 'object' || Array.isArray(v.raid) || isThenable(v.raid) || hasDangerousOwnKey(v.raid)) {
      return { ok: false, reason: 'invalid_raid' };
    }
    const rDesc = Object.getOwnPropertyDescriptor(v.raid, 'roster');
    if (!rDesc || !hasOwn(rDesc, 'value') || !(rDesc.value instanceof RaidRoster)) {
      return { ok: false, reason: 'invalid_raid' };
    }
    if (roster && roster !== rDesc.value) return { ok: false, reason: 'conflicting_roster' };
    const refreshRes = readServiceMethod(v.raid, 'refresh');
    if (!refreshRes.ok) return { ok: false, reason: 'invalid_raid' };
    roster = rDesc.value;
    raid = { refresh: refreshRes.fn };
  }
  let ownedRoster = false;
  if (!roster) {
    roster = new RaidRoster({
      raidId: 'room_' + v.roomId,
      commanderId: commanderId ?? 'host_room',
    });
    ownedRoster = true;
  }

  let allowedFactions = null;
  if (hasOwn(v, 'allowedFactions') && v.allowedFactions !== undefined && v.allowedFactions !== null) {
    const fRes = readCanonicalIdList(v.allowedFactions, ancestors);
    if (!fRes.ok) return { ok: false, reason: 'invalid_allowed_factions' };
    allowedFactions = new Set(fRes.value);
  }

  const hooks = Object.create(null);
  const hookNames = [
    'getRoomScope',
    'isHost',
    'isAdmitted',
    'listPlayers',
    'isInCombat',
    'isQuestProtected',
    'getQuestOverlay',
    'canRecruit',
    'isFactionAllowed',
    'resolveUnit',
    'buildCompanionUnit',
    'buildEnemyUnit',
    'buildPlayerUnit',
    'startEncounter',
    'getActiveEncounter',
    'onCompanionChange',
    'onDispose',
  ];
  for (let i = 0; i < hookNames.length; i += 1) {
    const name = hookNames[i];
    const h = parseOptionalSyncHook(v, name);
    if (!h.ok) return h;
    hooks[name] = h.fn;
  }

  const clockRes = parseClock(v.clock);
  if (!clockRes.ok) return clockRes;
  const adapterRes = parseEntityAdapter(v.entityAdapter);
  if (!adapterRes.ok) return adapterRes;
  const vaultRes = parseReconnectVault(v.reconnectVault);
  if (!vaultRes.ok) return vaultRes;
  const combatRes = parseCombatService(v.combat);
  if (!combatRes.ok) return combatRes;
  const encOptRes = parseEncounterOptions(v.encounterOptions);
  if (!encOptRes.ok) return encOptRes;

  let initialPlayers = [];
  if (hasOwn(v, 'players') && v.players !== undefined && v.players !== null) {
    const pArr = readDenseArray(v.players, MAX_PARTY_PEERS, 'invalid_players', 'player_limit_exceeds_max', ancestors);
    if (!pArr.ok) return pArr;
    initialPlayers = pArr.value;
  }

  return {
    ok: true,
    value: {
      scope: makeFrozenRecord([
        ['epoch', v.epoch],
        ['roomId', v.roomId],
        ['worldId', v.worldId],
      ]),
      commanderId,
      maxPlayers,
      maxCombatCapacity,
      maxCompanions,
      maxCompanionsPerPlayer,
      reconnectTtlMs,
      roster,
      ownedRoster,
      raid,
      allowedFactions,
      hooks,
      clock: clockRes.value,
      entityAdapter: adapterRes.value,
      reconnectVault: vaultRes.value,
      combat: combatRes.value,
      encounterOptions: encOptRes.value,
      initialPlayers,
    },
  };
}

function makeClosedHandle(code, reason, reasonZh) {
  const closed = () => fail(code, reason, reasonZh);
  return makeFrozenRecord([
    ['disconnect', closed],
    ['dispose', () => Object.freeze({ ok: true, disposed: true })],
    ['getCapacity', closed],
    ['getRaidCompanions', () => Object.freeze([])],
    ['getRecruited', () => null],
    ['markCompanionDead', closed],
    ['prepareFight', closed],
    ['prepareLeave', closed],
    ['prepareRecruit', closed],
    ['registerPlayer', closed],
    ['removePlayer', closed],
    ['resume', closed],
    ['settleFight', closed],
    ['sweepExpired', closed],
  ]);
}

function safeCallSync(fn, ...args) {
  try {
    const result = fn(...args);
    if (isThenable(result)) {
      swallowThenable(result);
      return { ok: false, reason: 'async_result_unsupported', error: 'async_result_unsupported' };
    }
    return { ok: true, value: result };
  } catch (err) {
    return { ok: false, reason: 'hook_threw', error: toErrorMessage(err) };
  }
}

function isHookRejected(value) {
  if (value === false) return { rejected: true, code: null, reason: null, reasonZh: null };
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const okRes = readOwnData(value, 'ok');
    if (!okRes.ok) return { rejected: true, code: null, reason: okRes.reason, reasonZh: null };
    if (okRes.found && okRes.value === false) {
      const codeRes = readOwnData(value, 'code');
      const reasonRes = readOwnData(value, 'reason');
      const zhRes = readOwnData(value, 'reasonZh');
      return {
        rejected: true,
        code: codeRes.ok && typeof codeRes.value === 'string' ? codeRes.value : null,
        reason: reasonRes.ok && typeof reasonRes.value === 'string' ? reasonRes.value : null,
        reasonZh: zhRes.ok && typeof zhRes.value === 'string' ? zhRes.value : null,
      };
    }
  }
  return { rejected: false };
}

/**
 * Constructs a revocable, room-scoped host resident party and encounter port.
 *
 * Invalid `services` produce a fail-closed frozen handle without throwing or
 * mutating caller objects.
 *
 * @param {object} services
 * @returns {Readonly<object>}
 */
export function createResidentPartyPort(services) {
  const parsed = parseServices(services);
  if (!parsed.ok) {
    const code = parsed.reason === 'guest_authority_forbidden' ? 'GUEST_AUTHORITY'
      : (parsed.reason === 'not_host_authority' ? 'NOT_HOST_AUTHORITY'
        : (parsed.reason === 'player_limit_exceeds_max' ? 'INVALID_PLAYER_LIMIT' : 'INVALID_SERVICES'));
    return makeClosedHandle(code, parsed.reason, '房间队伍端口配置无效。');
  }
  const cfg = parsed.value;
  const { scope, roster, raid, hooks, entityAdapter, reconnectVault, combat } = cfg;

  let disposed = false;
  let encounterSeq = 0;
  let encounterEpochSeq = 0;
  let recruitSeq = 0;
  let playerCmdSeq = 0;
  let activeEncounter = null;
  let pendingFightTx = null;

  const playersByPeer = new Map(); // peerId -> { peerId, actorId, role, squadIndex, position, domainId, floorId, connected, seatedByPort }
  const peerByActor = new Map(); // actorId -> peerId
  const recruited = new Map(); // npcId -> mutable internal companion record (never exposed directly)
  const deadNpcs = new Set(); // npcIds that died while in this room (never returned or re-recruited)
  const activeHostiles = new Map(); // npcId -> encounterId
  const disconnectedPeers = new Map(); // peerId -> { peerId, actorId, scope, disconnectedAtMs, expiresAtMs, reason, preservedNpcIds }
  const pendingTxs = new Set();
  const pendingByNpc = new Map(); // npcId -> tx
  const pendingCommands = new Map(); // commandId -> tx
  const committedCommands = new Map(); // commandId -> { verb, npcId, actorId, intentDigest }
  const settledEncounters = new Map(); // encounterId -> { commandId, digest, settlement }

  function recordCommittedCommand(commandId, entry) {
    if (committedCommands.size >= MAX_COMMITTED_COMMANDS) {
      const oldest = committedCommands.keys().next().value;
      if (oldest !== undefined) committedCommands.delete(oldest);
    }
    committedCommands.set(commandId, entry);
  }

  function scopesMatch(other) {
    if (!other) return false;
    return other.worldId === scope.worldId
      && other.roomId === scope.roomId
      && other.epoch === scope.epoch;
  }

  function compareScopeReason(other) {
    if (other.worldId !== scope.worldId) return 'cross_world_identity';
    if (other.roomId !== scope.roomId) return 'cross_room_identity';
    if (other.epoch !== scope.epoch) return 'stale_epoch';
    return null;
  }

  function verifyLiveScope(explicitScope = null) {
    if (disposed) {
      return fail('DISPOSED', 'port_disposed', '房间队伍端口已关闭。');
    }
    if (hooks.isHost) {
      const hostRes = safeCallSync(hooks.isHost);
      if (!hostRes.ok || hostRes.value !== true) {
        return fail('NOT_HOST_AUTHORITY', 'not_host_authority', '仅房主可执行房间队伍操作。');
      }
    }
    if (hooks.getRoomScope) {
      const liveRes = safeCallSync(hooks.getRoomScope);
      if (!liveRes.ok) {
        return fail('SCOPE_MISMATCH', 'room_scope_unavailable', '无法确认当前房间范围。');
      }
      const parsedLive = readScopeRecord(liveRes.value);
      if (!parsedLive.ok) {
        return fail('SCOPE_MISMATCH', parsedLive.reason, '当前房间范围无效。');
      }
      const diff = compareScopeReason(parsedLive.value);
      if (diff) {
        return fail('SCOPE_MISMATCH', diff, '房间身份或代次已变更，禁止跨房操作。');
      }
    }
    if (explicitScope !== null) {
      const diff = compareScopeReason(explicitScope);
      if (diff) {
        return fail('SCOPE_MISMATCH', diff, '请求所属房间与当前房间不符，禁止跨房带出。');
      }
    }
    return null;
  }

  function readNowMs(override = undefined) {
    if (override !== undefined && override !== null) {
      if (!isNonNegFinite(override)) return { ok: false, reason: 'invalid_timestamp' };
      return { ok: true, value: cleanZero(override) };
    }
    if (cfg.clock.now) {
      const res = safeCallSync(cfg.clock.now);
      if (res.ok && isNonNegFinite(res.value)) return { ok: true, value: cleanZero(res.value) };
      if (!res.ok) return { ok: false, reason: res.reason };
    }
    if (cfg.clock.getGameSec) {
      const res = safeCallSync(cfg.clock.getGameSec);
      if (res.ok && isNonNegFinite(res.value)) return { ok: true, value: cleanZero(res.value * 1000) };
    }
    return { ok: true, value: 0 };
  }

  function checkAdmitted(peerId, actorId) {
    if (!hooks.isAdmitted) return null;
    const res = safeCallSync(hooks.isAdmitted, peerId, actorId);
    if (!res.ok) return fail('UNAUTHORIZED', 'admission_check_failed', '无法核验玩家入房资格。');
    if (res.value !== true) return fail('UNAUTHORIZED', 'not_admitted', '玩家尚未获得房间准入资格。');
    return null;
  }

  function readExternalPlayers() {
    if (!hooks.listPlayers) return { ok: true, list: null };
    const res = safeCallSync(hooks.listPlayers);
    if (!res.ok) return { ok: false, reason: res.reason };
    const arr = readDenseArray(res.value, MAX_LIST_LENGTH, 'invalid_players', 'players_too_large');
    if (!arr.ok) return { ok: false, reason: arr.reason };
    const out = [];
    const seenPeers = new Set();
    for (let i = 0; i < arr.value.length; i += 1) {
      const rec = scanPlainRecord(arr.value[i], 'invalid_player', 16);
      if (!rec.ok) return { ok: false, reason: rec.reason };
      const pv = rec.value;
      if (!isValidActorId(pv.actorId)) return { ok: false, reason: 'invalid_actor_id' };
      const peerId = pv.peerId === undefined || pv.peerId === null ? null : pv.peerId;
      if (peerId !== null && !isCanonicalId(peerId)) return { ok: false, reason: 'invalid_peer_id' };
      if (peerId !== null) {
        if (seenPeers.has(peerId)) return { ok: false, reason: 'duplicate_peer' };
        seenPeers.add(peerId);
      }
      let pos = null;
      if (hasOwn(pv, 'position') && pv.position !== undefined && pv.position !== null) {
        const pRes = readPositionStrict(pv.position, null, false);
        if (!pRes.ok) return { ok: false, reason: pRes.reason };
        pos = pRes.value;
      }
      out.push({
        actorId: pv.actorId,
        peerId,
        connected: pv.connected !== false,
        position: pos,
        domainId: isNonNegSafeInt(pv.domainId) ? cleanZero(pv.domainId) : SpatialDomainId.OVERWORLD,
        floorId: isSafeInt(pv.floorId) ? cleanZero(pv.floorId) : 0,
      });
    }
    return { ok: true, list: out };
  }

  function snapshotKnownPlayers() {
    const ext = readExternalPlayers();
    if (!ext.ok) return ext;
    const byPeer = new Map();
    for (const [peerId, p] of playersByPeer) {
      byPeer.set(peerId, p);
    }
    if (ext.list !== null) {
      for (let i = 0; i < ext.list.length; i += 1) {
        const ep = ext.list[i];
        const key = ep.peerId ?? ('actor:' + ep.actorId);
        if (!byPeer.has(key)) {
          byPeer.set(key, {
            peerId: ep.peerId,
            actorId: ep.actorId,
            connected: ep.connected && !(ep.peerId && disconnectedPeers.has(ep.peerId)),
            position: ep.position,
            domainId: ep.domainId,
            floorId: ep.floorId,
            seatedByPort: false,
          });
        }
      }
    }
    for (const [peerId, dp] of disconnectedPeers) {
      if (!byPeer.has(peerId)) {
        byPeer.set(peerId, {
          peerId,
          actorId: dp.actorId,
          connected: false,
          position: null,
          domainId: SpatialDomainId.OVERWORLD,
          floorId: 0,
          seatedByPort: false,
        });
      }
    }
    return { ok: true, map: byPeer, list: [...byPeer.values()] };
  }

  function checkPlayerConnectionLimit(actor, knownPlayers) {
    const list = knownPlayers.list;
    const distinctPeers = new Set();
    let actorPeerFound = false;
    for (let i = 0; i < list.length; i += 1) {
      const p = list[i];
      const key = p.peerId ?? ('actor:' + p.actorId);
      distinctPeers.add(key);
      if ((actor.peerId !== null && p.peerId === actor.peerId) || p.actorId === actor.actorId) {
        actorPeerFound = true;
      }
    }
    if (distinctPeers.size > cfg.maxPlayers) {
      return fail('ROOM_PLAYERS_FULL', 'player_connection_limit', '房间玩家连接数已达上限。');
    }
    if (!actorPeerFound && actor.peerId !== null && distinctPeers.size >= cfg.maxPlayers) {
      return fail('ROOM_PLAYERS_FULL', 'player_connection_limit', '房间玩家连接数已达上限。');
    }
    return null;
  }

  function computeCapacity(knownPlayers, options = null) {
    const excludePendingTx = options?.excludePendingTx ?? null;
    const extraActorId = options?.extraActorId ?? null;
    const list = knownPlayers.list;
    let connectedPlayers = 0;
    let preservedPlayers = 0;
    const knownActorIds = new Set();
    for (let i = 0; i < list.length; i += 1) {
      const p = list[i];
      knownActorIds.add(p.actorId);
      if (p.peerId && disconnectedPeers.has(p.peerId)) preservedPlayers += 1;
      else if (p.connected) connectedPlayers += 1;
      else preservedPlayers += 1;
    }

    const rosterSlots = roster.list();
    const rosterReservations = roster.listReservations();
    const seatedOrReservedActors = new Set();
    for (let i = 0; i < rosterSlots.length; i += 1) seatedOrReservedActors.add(rosterSlots[i].actorId);
    for (let i = 0; i < rosterReservations.length; i += 1) {
      const r = rosterReservations[i];
      if (excludePendingTx && excludePendingTx.reservationId === r.reservationId) continue;
      seatedOrReservedActors.add(r.actorId);
    }

    let unseatedPlayers = 0;
    for (const aid of knownActorIds) {
      if (!seatedOrReservedActors.has(aid)) unseatedPlayers += 1;
    }
    if (extraActorId && !knownActorIds.has(extraActorId) && !seatedOrReservedActors.has(extraActorId)) {
      unseatedPlayers += 1;
    }

    let companions = 0;
    for (const rec of recruited.values()) {
      if (rec.status === 'recruited') companions += 1;
    }
    let pendingCompanions = 0;
    for (const tx of pendingTxs) {
      if (tx === excludePendingTx) continue;
      if (tx.verb === 'recruit') pendingCompanions += 1;
    }
    const activeReservationCount = excludePendingTx && excludePendingTx.reservationId
      ? Math.max(0, rosterReservations.length - 1)
      : rosterReservations.length;

    const totalSeatsUsed = rosterSlots.length + activeReservationCount + unseatedPlayers;
    return makeFrozenRecord([
      ['companions', companions],
      ['connectedPlayers', connectedPlayers],
      ['maxCombatCapacity', cfg.maxCombatCapacity],
      ['maxCompanions', cfg.maxCompanions],
      ['maxCompanionsPerPlayer', cfg.maxCompanionsPerPlayer],
      ['maxPlayers', cfg.maxPlayers],
      ['pendingCompanions', pendingCompanions],
      ['preservedPlayers', preservedPlayers],
      ['totalSeatsUsed', totalSeatsUsed],
    ]);
  }

  function countOwnerCompanions(ownerActorId, excludePendingTx = null) {
    let count = 0;
    for (const rec of recruited.values()) {
      if (rec.status === 'recruited' && rec.ownerActorId === ownerActorId) count += 1;
    }
    for (const tx of pendingTxs) {
      if (tx === excludePendingTx) continue;
      if (tx.verb === 'recruit' && tx.actorId === ownerActorId) count += 1;
    }
    return count;
  }

  function checkNpcDead(npcId) {
    if (deadNpcs.has(npcId)) return true;
    const rec = recruited.get(npcId);
    if (rec && rec.status === 'dead') return true;
    if (entityAdapter?.isDead) {
      const res = safeCallSync(entityAdapter.isDead, npcId);
      if (!res.ok) return true; // Fail closed.
      if (res.value === true) return true;
    }
    return false;
  }

  function hasActiveEncounter() {
    if (activeEncounter && !activeEncounter.settled) {
      const enc = activeEncounter.encounter;
      if (!enc || (enc.isDisposed !== true && enc.isSettled !== true)) return true;
    }
    if (combat?.engine?.inCombat === true) return true;
    if (hooks.getActiveEncounter) {
      const res = safeCallSync(hooks.getActiveEncounter);
      if (!res.ok) return true; // Fail closed.
      const ext = res.value;
      if (ext && typeof ext === 'object' && ext.isDisposed !== true && ext.isSettled !== true) {
        return true;
      }
    }
    return false;
  }

  function checkCombatLocked(actorId, npcId) {
    if (hasActiveEncounter()) return true;
    if (npcId && activeHostiles.has(npcId)) return true;
    if (hooks.isInCombat) {
      const res = safeCallSync(hooks.isInCombat, actorId, npcId);
      if (!res.ok) return true;
      if (res.value === true) return true;
    }
    return false;
  }

  function checkQuestProtected(npcId, verb, npc, eligibility, rawCtx) {
    if (verb === 'fight') {
      if (npc?.questProtected === true || eligibility?.questProtected === true) return true;
      if (hooks.isQuestProtected) {
        const res = safeCallSync(hooks.isQuestProtected, npcId, rawCtx);
        if (!res.ok || Boolean(res.value)) return true;
      }
      if (hooks.getQuestOverlay) {
        const res = safeCallSync(hooks.getQuestOverlay, npcId);
        if (!res.ok) return true;
        if (res.value !== null && res.value !== undefined) return true;
      }
      return false;
    }
    if (verb === 'recruit') {
      if (npc?.questProtected === true || eligibility?.questProtected === true) return true;
      if (hooks.isQuestProtected) {
        const res = safeCallSync(hooks.isQuestProtected, npcId, rawCtx);
        if (!res.ok || Boolean(res.value)) return true;
      }
      if (hooks.getQuestOverlay) {
        const res = safeCallSync(hooks.getQuestOverlay, npcId);
        if (!res.ok) return true;
        if (res.value !== null && res.value !== undefined) return true;
      }
      return false;
    }
    if (verb === 'leave') {
      if (hooks.getQuestOverlay) {
        const res = safeCallSync(hooks.getQuestOverlay, npcId);
        if (!res.ok) return true;
        if (res.value !== null && res.value !== undefined) {
          const ov = scanPlainRecord(res.value, 'invalid_overlay', 32);
          if (!ov.ok) return true;
          if (hasOwn(ov.value, 'blockedVerbs') && ov.value.blockedVerbs !== undefined && ov.value.blockedVerbs !== null) {
            const arr = readDenseArray(ov.value.blockedVerbs, 32, 'invalid_overlay', 'invalid_overlay');
            if (!arr.ok) return true;
            if (arr.value.includes('leave')) return true;
          }
        }
      }
      return false;
    }
    return false;
  }

  function readDelegateContext(raw, expectedVerb) {
    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(raw, 'invalid_context', 32, ancestors);
    if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '请求参数无效。');
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_CTX_KEYS);
    if (bad) return fail('INVALID_REQUEST', bad, '请求包含非法字段。');
    const v = scanned.value;

    if (!isCanonicalId(v.commandId)) {
      return fail('INVALID_REQUEST', 'invalid_command_id', '指令编号无效。');
    }

    let reqScope = null;
    if (hasOwn(v, 'scope') && v.scope !== undefined && v.scope !== null) {
      ancestors.add(raw);
      const sRes = readScopeRecord(v.scope, ancestors);
      ancestors.delete(raw);
      if (!sRes.ok) return fail('INVALID_REQUEST', sRes.reason, '请求房间范围无效。');
      reqScope = sRes.value;
    }

    if (!isValidNpcId(v.npcId)) {
      return fail('INVALID_TARGET', 'invalid_npc_id', '目标居民编号无效。');
    }

    let residentId = null;
    if (hasOwn(v, 'residentId') && v.residentId !== undefined && v.residentId !== null) {
      if (!isCanonicalId(v.residentId)) return fail('INVALID_REQUEST', 'invalid_resident_id', '居民档案编号无效。');
      residentId = v.residentId;
    }
    let inventoryId = v.npcId;
    if (hasOwn(v, 'inventoryId') && v.inventoryId !== undefined && v.inventoryId !== null) {
      if (!isCanonicalId(v.inventoryId)) return fail('INVALID_REQUEST', 'invalid_inventory_id', '背包编号无效。');
      inventoryId = v.inventoryId;
    }

    ancestors.add(raw);
    let actor;
    let npc = null;
    let eligibility = null;
    try {
      const aScan = scanPlainRecord(v.actor, 'invalid_actor', 16, ancestors);
      if (!aScan.ok) return fail('ACTOR_UNAVAILABLE', aScan.reason, '发起角色信息无效。');
      const aBad = checkAllowedKeys(aScan.keys, ALLOWED_ACTOR_KEYS);
      if (aBad) return fail('ACTOR_UNAVAILABLE', aBad, '发起角色包含非法字段。');
      const av = aScan.value;
      if (!isValidActorId(av.actorId)) return fail('ACTOR_UNAVAILABLE', 'invalid_actor_id', '角色编号无效。');
      let peerId = null;
      if (hasOwn(av, 'peerId') && av.peerId !== undefined && av.peerId !== null) {
        if (!isCanonicalId(av.peerId)) return fail('ACTOR_UNAVAILABLE', 'invalid_peer_id', '连接编号无效。');
        peerId = av.peerId;
      }
      if (hasOwn(av, 'connected') && av.connected !== undefined && typeof av.connected !== 'boolean') {
        return fail('ACTOR_UNAVAILABLE', 'invalid_actor', '角色在线状态无效。');
      }
      if (av.connected === false) {
        return fail('DISCONNECTED', 'actor_disconnected', '角色已断线，无法执行该操作。');
      }
      if (hasOwn(av, 'worldId') && av.worldId !== undefined && av.worldId !== null) {
        if (!isValidWorldId(av.worldId) || av.worldId !== scope.worldId) {
          return fail('SCOPE_MISMATCH', 'cross_world_identity', '角色所属世界不匹配。');
        }
      }
      if (hasOwn(av, 'roomId') && av.roomId !== undefined && av.roomId !== null) {
        if (!isValidRoomId(av.roomId) || av.roomId !== scope.roomId) {
          return fail('SCOPE_MISMATCH', 'cross_room_identity', '角色所属房间不匹配。');
        }
      }
      if (hasOwn(av, 'epoch') && av.epoch !== undefined && av.epoch !== null) {
        if (!isCanonicalId(av.epoch) || av.epoch !== scope.epoch) {
          return fail('SCOPE_MISMATCH', 'stale_epoch', '角色房间代次不匹配。');
        }
      }
      let actorPos = null;
      if (hasOwn(av, 'position') && av.position !== undefined && av.position !== null) {
        const pRes = readPositionStrict(av.position, ancestors, false);
        if (!pRes.ok) return fail('ACTOR_UNAVAILABLE', pRes.reason, '角色坐标无效。');
        actorPos = pRes.value;
      }
      let actorDomain = null;
      if (hasOwn(av, 'domainId') && av.domainId !== undefined && av.domainId !== null) {
        if (!isNonNegSafeInt(av.domainId)) return fail('ACTOR_UNAVAILABLE', 'invalid_domain_id', '角色区域无效。');
        actorDomain = cleanZero(av.domainId);
      }
      let actorFloor = null;
      if (hasOwn(av, 'floorId') && av.floorId !== undefined && av.floorId !== null) {
        if (!isSafeInt(av.floorId)) return fail('ACTOR_UNAVAILABLE', 'invalid_floor_id', '角色楼层无效。');
        actorFloor = cleanZero(av.floorId);
      }
      actor = makeFrozenRecord([
        ['actorId', av.actorId],
        ['domainId', actorDomain],
        ['floorId', actorFloor],
        ['peerId', peerId],
        ['position', actorPos],
      ]);

      if (hasOwn(v, 'intent') && v.intent !== undefined && v.intent !== null) {
        const iScan = scanPlainRecord(v.intent, 'invalid_intent', 16, ancestors);
        if (!iScan.ok) return fail('INVALID_REQUEST', iScan.reason, '意图格式无效。');
        const iv = iScan.value;
        if (hasOwn(iv, 'v') && iv.v !== 1) {
          return fail('INVALID_REQUEST', 'unsupported_version', '意图协议版本不受支持。');
        }
        if (hasOwn(iv, 'verb') && iv.verb !== expectedVerb) {
          return fail('INVALID_REQUEST', 'verb_mismatch', '意图动作不匹配。');
        }
        if (hasOwn(iv, 'npcId') && iv.npcId !== v.npcId) {
          return fail('INVALID_REQUEST', 'npc_id_mismatch', '意图目标不匹配。');
        }
      }

      if (hasOwn(v, 'eligibility') && v.eligibility !== undefined && v.eligibility !== null) {
        const eScan = scanPlainRecord(v.eligibility, 'invalid_eligibility', 24, ancestors);
        if (!eScan.ok) return fail('INVALID_REQUEST', eScan.reason, '资格校验结果无效。');
        const eBad = checkAllowedKeys(eScan.keys, ALLOWED_ELIGIBILITY_KEYS);
        if (eBad) return fail('INVALID_REQUEST', eBad, '资格校验包含非法字段。');
        const ev = eScan.value;
        if (hasOwn(ev, 'ok') && ev.ok !== true) {
          return fail('UNAVAILABLE', 'eligibility_rejected', '资格校验未通过。');
        }
        if (hasOwn(ev, 'verb') && ev.verb !== null && ev.verb !== undefined && ev.verb !== expectedVerb) {
          return fail('INVALID_REQUEST', 'verb_mismatch', '资格校验动作不匹配。');
        }
        if (hasOwn(ev, 'questProtected') && typeof ev.questProtected !== 'boolean') {
          return fail('INVALID_REQUEST', 'invalid_eligibility', '任务保护标记无效。');
        }
        eligibility = ev;
      }

      if (hasOwn(v, 'npc') && v.npc !== undefined && v.npc !== null) {
        const nScan = scanPlainRecord(v.npc, 'invalid_npc', 32, ancestors);
        if (!nScan.ok) return fail('INVALID_REQUEST', nScan.reason, '目标居民信息无效。');
        const nBad = checkAllowedKeys(nScan.keys, ALLOWED_NPC_KEYS);
        if (nBad) return fail('INVALID_REQUEST', nBad, '目标居民包含非法字段。');
        const nv = nScan.value;
        if (hasOwn(nv, 'npcId') && nv.npcId !== v.npcId) {
          return fail('INVALID_TARGET', 'npc_id_mismatch', '目标居民编号冲突。');
        }
        let pos = null;
        if (hasOwn(nv, 'position') && nv.position !== undefined && nv.position !== null) {
          const pRes = readPositionStrict(nv.position, ancestors, false);
          if (!pRes.ok) return fail('INVALID_REQUEST', pRes.reason, '居民坐标无效。');
          pos = pRes.value;
        }
        let originPos = null;
        if (hasOwn(nv, 'originPosition') && nv.originPosition !== undefined && nv.originPosition !== null) {
          const opRes = readPositionStrict(nv.originPosition, ancestors, false);
          if (!opRes.ok) return fail('INVALID_REQUEST', opRes.reason, '居民原位坐标无效。');
          originPos = opRes.value;
        }
        let role = 'SUPPORT';
        if (hasOwn(nv, 'role') && nv.role !== undefined && nv.role !== null) {
          if (typeof nv.role !== 'string' || !VALID_ROLES.has(nv.role)) {
            return fail('NO_SLOT', 'invalid_role', '目标居民职责无效。');
          }
          role = nv.role;
        }
        let squadIndex = 0;
        if (hasOwn(nv, 'squadIndex') && nv.squadIndex !== undefined && nv.squadIndex !== null) {
          if (!isNonNegSafeInt(nv.squadIndex) || nv.squadIndex >= MAX_SQUADS) {
            return fail('NO_SLOT', 'invalid_squad_index', '目标小队编号无效。');
          }
          squadIndex = cleanZero(nv.squadIndex);
        }
        if (hasOwn(nv, 'questProtected') && nv.questProtected !== undefined && typeof nv.questProtected !== 'boolean') {
          return fail('INVALID_REQUEST', 'invalid_npc', '任务保护标记无效。');
        }
        if (hasOwn(nv, 'recruitable') && nv.recruitable !== undefined && typeof nv.recruitable !== 'boolean') {
          return fail('INVALID_REQUEST', 'invalid_npc', '可招募标记无效。');
        }
        if (hasOwn(nv, 'stance') && nv.stance !== undefined && nv.stance !== null) {
          if (typeof nv.stance !== 'string' || !VALID_STANCES.has(nv.stance)) {
            return fail('INVALID_REQUEST', 'invalid_npc', '居民立场无效。');
          }
        }
        if (hasOwn(nv, 'domainId') && nv.domainId !== undefined && nv.domainId !== null && !isNonNegSafeInt(nv.domainId)) {
          return fail('INVALID_REQUEST', 'invalid_domain_id', '居民区域无效。');
        }
        if (hasOwn(nv, 'floorId') && nv.floorId !== undefined && nv.floorId !== null && !isSafeInt(nv.floorId)) {
          return fail('INVALID_REQUEST', 'invalid_floor_id', '居民楼层无效。');
        }
        if (hasOwn(nv, 'courage') && nv.courage !== undefined && nv.courage !== null && !isFiniteNum(nv.courage)) {
          return fail('INVALID_REQUEST', 'invalid_npc', '居民勇气值无效。');
        }
        if (hasOwn(nv, 'residentId') && nv.residentId !== undefined && nv.residentId !== null) {
          if (!isCanonicalId(nv.residentId)) return fail('INVALID_REQUEST', 'invalid_resident_id', '居民档案编号无效。');
          if (residentId === null) residentId = nv.residentId;
        }
        if (hasOwn(nv, 'inventoryId') && nv.inventoryId !== undefined && nv.inventoryId !== null) {
          if (!isCanonicalId(nv.inventoryId)) return fail('INVALID_REQUEST', 'invalid_inventory_id', '背包编号无效。');
          if (inventoryId === v.npcId) inventoryId = nv.inventoryId;
        }
        npc = {
          npcId: v.npcId,
          residentId,
          inventoryId,
          bindingEpoch: isNonNegSafeInt(nv.bindingEpoch) ? cleanZero(nv.bindingEpoch) : 0,
          revision: isNonNegSafeInt(nv.revision) ? cleanZero(nv.revision) : 0,
          position: pos,
          domainId: isNonNegSafeInt(nv.domainId) ? cleanZero(nv.domainId) : SpatialDomainId.OVERWORLD,
          floorId: isSafeInt(nv.floorId) ? cleanZero(nv.floorId) : 0,
          originPosition: originPos,
          originDomainId: isNonNegSafeInt(nv.originDomainId) ? cleanZero(nv.originDomainId) : null,
          originFloorId: isSafeInt(nv.originFloorId) ? cleanZero(nv.originFloorId) : null,
          role,
          squadIndex,
          status: typeof nv.status === 'string' ? nv.status : 'active',
          stance: typeof nv.stance === 'string' ? nv.stance : 'NEUTRAL',
          courage: isFiniteNum(nv.courage) ? cleanZero(nv.courage) : 0.5,
          questProtected: nv.questProtected === true,
          recruitedBy: typeof nv.recruitedBy === 'string' ? nv.recruitedBy : null,
          recruitable: nv.recruitable,
          faction: typeof nv.faction === 'string' ? nv.faction : 'neutral',
          factionId: typeof nv.factionId === 'string' ? nv.factionId : null,
        };
      }
    } finally {
      ancestors.delete(raw);
    }

    if (actor.actorId === v.npcId) {
      return fail('INVALID_TARGET', 'self_target', '不能对自己执行此操作。');
    }

    let intentDigest = null;
    if (hasOwn(v, 'intentDigest') && v.intentDigest !== undefined && v.intentDigest !== null) {
      if (!isCanonicalId(v.intentDigest)) return fail('INVALID_REQUEST', 'invalid_intent_digest', '意图摘要无效。');
      intentDigest = v.intentDigest;
    }

    const nowRes = readNowMs(hasOwn(v, 'nowMs') ? v.nowMs : undefined);
    if (!nowRes.ok) return fail('INVALID_REQUEST', nowRes.reason, '时间戳无效。');

    return {
      ok: true,
      commandId: v.commandId,
      scope: reqScope,
      actor,
      npcId: v.npcId,
      residentId,
      inventoryId,
      npc,
      eligibility,
      intentDigest,
      nowMs: nowRes.value,
      raw,
    };
  }

  function checkCommandReuse(commandId, verb, npcId, actorId, intentDigest) {
    if (pendingCommands.has(commandId)) {
      return fail('COMMAND_CONFLICT', 'command_in_flight', '指令编号正在处理中。');
    }
    const prev = committedCommands.get(commandId);
    if (prev) {
      if (prev.verb === verb && prev.npcId === npcId && prev.actorId === actorId && prev.intentDigest === intentDigest) {
        return fail('ALREADY_COMMITTED', 'duplicate_command', '该指令已经提交。');
      }
      return fail('COMMAND_CONFLICT', 'command_conflict', '指令编号已用于其他请求。');
    }
    return null;
  }

  function refreshRaid() {
    if (raid?.refresh) safeCallSync(raid.refresh);
  }

  function notifyCompanionChange(kind, payload) {
    if (!hooks.onCompanionChange) return;
    safeCallSync(hooks.onCompanionChange, Object.freeze({ kind, scope, ...payload }));
  }

  function buildCompanionCombatUnit(rec, rawCtx = null) {
    let rawUnit = null;
    if (hooks.buildCompanionUnit) {
      const res = safeCallSync(hooks.buildCompanionUnit, rec.npcId, {
        ownerActorId: rec.ownerActorId,
        role: rec.role,
        squadIndex: rec.squadIndex,
        origin: rec.origin,
      });
      if (res.ok && res.value) rawUnit = res.value;
    } else if (hooks.resolveUnit) {
      const res = safeCallSync(hooks.resolveUnit, rec.npcId, rawCtx);
      if (res.ok && res.value) rawUnit = res.value;
    } else if (rec.unitTemplate) {
      rawUnit = rec.unitTemplate;
    }
    return cloneCombatUnit(rawUnit, {
      id: rec.npcId,
      faction: 'party',
      team: 'party',
      raidCompanion: true,
      role: rec.role,
      squadIndex: rec.squadIndex,
      position: rec.origin.position,
      domainId: rec.origin.domainId,
      floorId: rec.origin.floorId,
    });
  }

  function buildEnemyCombatUnit(npcId, npc, rawCtx) {
    let rawUnit = null;
    if (hooks.buildEnemyUnit) {
      const res = safeCallSync(hooks.buildEnemyUnit, npcId, rawCtx);
      if (res.ok && res.value) rawUnit = res.value;
    } else if (hooks.resolveUnit) {
      const res = safeCallSync(hooks.resolveUnit, npcId, rawCtx);
      if (res.ok && res.value) rawUnit = res.value;
    }
    return cloneCombatUnit(rawUnit, {
      id: npcId,
      faction: 'hostile',
      team: 'enemy',
      isHostile: true,
      position: npc.position,
      domainId: npc.domainId,
      floorId: npc.floorId,
    });
  }

  function buildPlayerCombatUnit(player, fallbackPos) {
    let rawUnit = null;
    if (hooks.buildPlayerUnit) {
      const res = safeCallSync(hooks.buildPlayerUnit, {
        actorId: player.actorId,
        peerId: player.peerId,
        position: player.position ?? fallbackPos,
        domainId: player.domainId,
        floorId: player.floorId,
      });
      if (res.ok && res.value) rawUnit = res.value;
    }
    return cloneCombatUnit(rawUnit, {
      id: player.actorId,
      faction: 'party',
      team: 'party',
      isPlayer: true,
      position: player.position ?? fallbackPos ?? { x: 0, y: 0, z: 0 },
      domainId: player.domainId ?? SpatialDomainId.OVERWORLD,
      floorId: player.floorId ?? 0,
    });
  }

  function returnCompanionOnce(npcId, reason, cleanupErrors = null) {
    const rec = recruited.get(npcId);
    if (!rec) return { status: 'missing' };
    if (rec.status === 'dead' || deadNpcs.has(npcId)) {
      rec.returnedOnce = true;
      roster.leave(npcId);
      refreshRaid();
      return { status: 'dead' };
    }
    if (rec.returnedOnce) return { status: 'already_returned' };
    rec.returnedOnce = true;
    recruited.delete(npcId);
    roster.leave(npcId);
    refreshRaid();
    if (entityAdapter?.setFaction) {
      const fRes = safeCallSync(entityAdapter.setFaction, npcId, rec.origin.faction, { reason });
      if (!fRes.ok && cleanupErrors) cleanupErrors.push(`set_faction_failed:${fRes.error}`);
    }
    if (entityAdapter?.restoreEntity) {
      const rRes = safeCallSync(entityAdapter.restoreEntity, npcId, {
        origin: rec.origin,
        snapshot: rec.removedEntitySnapshot,
        reason,
      });
      if (!rRes.ok && cleanupErrors) cleanupErrors.push(`restore_entity_failed:${rRes.error}`);
      else if (rRes.ok && isHookRejected(rRes.value).rejected && cleanupErrors) {
        cleanupErrors.push(`restore_entity_rejected:${npcId}`);
      }
    }
    notifyCompanionChange('returned', { npcId, ownerActorId: rec.ownerActorId, reason });
    return { status: 'returned' };
  }

  function markCompanionDeadInternal(npcId, reason) {
    deadNpcs.add(npcId);
    const rec = recruited.get(npcId);
    if (!rec) return { ok: true, wasRecruited: false, alreadyDead: true };
    if (rec.status === 'dead') return { ok: true, wasRecruited: true, alreadyDead: true };
    rec.status = 'dead';
    rec.preserved = false;
    rec.returnedOnce = true;
    roster.leave(npcId);
    refreshRaid();
    notifyCompanionChange('died', { npcId, ownerActorId: rec.ownerActorId, reason });
    return { ok: true, wasRecruited: true, alreadyDead: false };
  }

  function abortPendingForActor(actorId, cleanupErrors = null) {
    const list = [...pendingTxs];
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const tx = list[i];
      if (tx.actorId === actorId) {
        const errs = tx.forceAbort();
        if (cleanupErrors) {
          for (let j = 0; j < errs.length; j += 1) cleanupErrors.push(errs[j]);
        }
      }
    }
  }

  function releaseDisconnectedPeer(peerId, reason, cleanupErrors = null) {
    const dp = disconnectedPeers.get(peerId) ?? null;
    const player = playersByPeer.get(peerId) ?? null;
    const actorId = dp?.actorId ?? player?.actorId ?? null;
    disconnectedPeers.delete(peerId);
    if (actorId) abortPendingForActor(actorId, cleanupErrors);

    const ownedNpcIds = new Set();
    if (dp) {
      for (let i = 0; i < dp.preservedNpcIds.length; i += 1) ownedNpcIds.add(dp.preservedNpcIds[i]);
    }
    if (actorId) {
      for (const [npcId, rec] of recruited) {
        if (rec.ownerActorId === actorId && (rec.ownerPeerId === null || rec.ownerPeerId === peerId)) {
          ownedNpcIds.add(npcId);
        }
      }
    }
    const sortedNpcIds = [...ownedNpcIds].sort(compareCodePoint);
    const returnedNpcIds = [];
    const skippedDeadNpcIds = [];
    for (let i = 0; i < sortedNpcIds.length; i += 1) {
      const npcId = sortedNpcIds[i];
      const out = returnCompanionOnce(npcId, reason, cleanupErrors);
      if (out.status === 'returned') returnedNpcIds.push(npcId);
      else if (out.status === 'dead') skippedDeadNpcIds.push(npcId);
    }

    if (actorId) {
      if (player?.seatedByPort) {
        roster.leave(actorId);
        refreshRaid();
      }
      if (peerByActor.get(actorId) === peerId) peerByActor.delete(actorId);
    }
    playersByPeer.delete(peerId);
    return {
      actorId,
      returnedNpcIds: Object.freeze(returnedNpcIds),
      skippedDeadNpcIds: Object.freeze(skippedDeadNpcIds),
    };
  }

  function readVaultEntry(peerId) {
    if (!reconnectVault) return { ok: true, entry: null };
    if (reconnectVault.get) {
      const res = safeCallSync(reconnectVault.get, peerId);
      if (!res.ok) return { ok: false, reason: res.reason };
      const raw = res.value;
      if (raw === undefined || raw === null) return { ok: true, entry: null };
      if (typeof raw !== 'object' || Array.isArray(raw) || isThenable(raw) || hasDangerousOwnKey(raw)) {
        return { ok: false, reason: 'invalid_reconnect_vault_entry' };
      }
      const actorRes = readOwnData(raw, 'actorId');
      const tokenRes = readOwnData(raw, 'reconnectToken');
      const worldRes = readOwnData(raw, 'worldId');
      const roomRes = readOwnData(raw, 'roomId');
      const epochRes = readOwnData(raw, 'epoch');
      const revokedRes = readOwnData(raw, 'revoked');
      const expRes = readOwnData(raw, 'expiresAtMs');
      if (!actorRes.ok || !tokenRes.ok || !worldRes.ok || !roomRes.ok || !epochRes.ok || !revokedRes.ok || !expRes.ok) {
        return { ok: false, reason: 'accessor_property' };
      }
      return {
        ok: true,
        entry: {
          actorId: actorRes.found && typeof actorRes.value === 'string' ? actorRes.value : null,
          reconnectToken: tokenRes.found ? tokenRes.value : undefined,
          worldId: worldRes.found && typeof worldRes.value === 'string' ? worldRes.value : null,
          roomId: roomRes.found && typeof roomRes.value === 'string' ? roomRes.value : null,
          epoch: epochRes.found && typeof epochRes.value === 'string' ? epochRes.value : null,
          revoked: revokedRes.found && revokedRes.value === true,
          expiresAtMs: expRes.found && isNonNegFinite(expRes.value) ? cleanZero(expRes.value) : null,
        },
      };
    }
    return { ok: true, entry: null };
  }

  function reserveSeatInRoster(commandId, npcId, role, preferredSquad) {
    const order = [preferredSquad];
    for (let s = 0; s < MAX_SQUADS; s += 1) {
      if (s !== preferredSquad) order.push(s);
    }
    for (let i = 0; i < order.length; i += 1) {
      const squadIndex = order[i];
      const res = roster.reserve({
        commandId,
        actorId: npcId,
        controller: 'npc_ai',
        peerId: null,
        companionId: npcId,
        role,
        squadIndex,
        expectedRevision: roster.revision,
      });
      if (res.ok) return { ok: true, reservation: res.value };
      if (res.code === 'SQUAD_FULL') continue;
      if (res.code === 'RAID_FULL') {
        return fail('PARTY_FULL', 'combat_capacity_full', '当前房间队伍席位已满。');
      }
      if (res.code === 'DUPLICATE_ACTOR' || res.code === 'DUPLICATE_COMPANION') {
        return fail('ALREADY_JOINED', 'already_reserved', '该居民已在队伍中或已预留席位。');
      }
      return fail(res.code ?? 'NO_SLOT', 'roster_reserve_failed', res.reasonZh ?? '无法预留队伍席位。');
    }
    return fail('PARTY_FULL', 'combat_capacity_full', '当前房间队伍席位已满。');
  }

  function seatPlayerInRoster(actorId, peerId, role, preferredSquad) {
    const existing = roster.list().find(s => s.actorId === actorId);
    if (existing) return { ok: true, slot: existing, seatedByPort: false };
    const order = [preferredSquad];
    for (let s = 0; s < MAX_SQUADS; s += 1) {
      if (s !== preferredSquad) order.push(s);
    }
    for (let i = 0; i < order.length; i += 1) {
      const squadIndex = order[i];
      playerCmdSeq += 1;
      const res = roster.join({
        commandId: `player_seat_${scope.roomId}_${playerCmdSeq}_${actorId}`,
        actorId,
        controller: 'human',
        peerId,
        companionId: null,
        role,
        squadIndex,
        expectedRevision: roster.revision,
      });
      if (res.ok) {
        refreshRaid();
        return { ok: true, slot: res.value, seatedByPort: true };
      }
      if (res.code === 'SQUAD_FULL') continue;
      if (res.code === 'RAID_FULL') {
        return fail('PARTY_FULL', 'combat_capacity_full', '当前房间战斗席位已满。');
      }
      return fail(res.code ?? 'NO_SLOT', 'player_seat_failed', res.reasonZh ?? '无法为玩家分配席位。');
    }
    return fail('PARTY_FULL', 'combat_capacity_full', '当前房间战斗席位已满。');
  }

  function registerPlayer(request) {
    const scopeErr = verifyLiveScope();
    if (scopeErr) return scopeErr;
    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(request, 'invalid_player', 16, ancestors);
    if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '玩家注册参数无效。');
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_REGISTER_PLAYER_KEYS);
    if (bad) return fail('INVALID_REQUEST', bad, '玩家注册包含非法字段。');
    const v = scanned.value;

    if (hasOwn(v, 'scope') && v.scope !== undefined && v.scope !== null) {
      ancestors.add(request);
      const sRes = readScopeRecord(v.scope, ancestors);
      ancestors.delete(request);
      if (!sRes.ok) return fail('INVALID_REQUEST', sRes.reason, '房间范围无效。');
      const sErr = verifyLiveScope(sRes.value);
      if (sErr) return sErr;
    }
    if (!isValidActorId(v.actorId)) return fail('INVALID_REQUEST', 'invalid_actor_id', '角色编号无效。');
    if (!isCanonicalId(v.peerId)) return fail('INVALID_REQUEST', 'invalid_peer_id', '连接编号无效。');
    if (recruited.has(v.actorId)) {
      return fail('INVALID_REQUEST', 'actor_is_companion', '该编号已被同行居民占用。');
    }
    const existingByPeer = playersByPeer.get(v.peerId);
    if (existingByPeer) {
      if (existingByPeer.actorId !== v.actorId) {
        return fail('DUPLICATE_PEER', 'duplicate_peer', '该连接已绑定其他角色。');
      }
      return Object.freeze({ ok: true, peerId: v.peerId, actorId: v.actorId, alreadyRegistered: true });
    }
    if (peerByActor.has(v.actorId) && peerByActor.get(v.actorId) !== v.peerId) {
      return fail('DUPLICATE_ACTOR', 'duplicate_actor', '该角色已由其他连接持有。');
    }
    const known = snapshotKnownPlayers();
    if (!known.ok) return fail('INVALID_REQUEST', known.reason, '无法读取玩家列表。');
    if (known.list.length >= cfg.maxPlayers) {
      return fail('ROOM_PLAYERS_FULL', 'player_connection_limit', '房间玩家连接数已达上限。');
    }

    let role = 'DPS';
    if (hasOwn(v, 'role') && v.role !== undefined && v.role !== null) {
      if (typeof v.role !== 'string' || !VALID_ROLES.has(v.role)) {
        return fail('INVALID_REQUEST', 'invalid_role', '玩家职责无效。');
      }
      role = v.role;
    }
    let squadIndex = 0;
    if (hasOwn(v, 'squadIndex') && v.squadIndex !== undefined && v.squadIndex !== null) {
      if (!isNonNegSafeInt(v.squadIndex) || v.squadIndex >= MAX_SQUADS) {
        return fail('INVALID_REQUEST', 'invalid_squad_index', '小队编号无效。');
      }
      squadIndex = cleanZero(v.squadIndex);
    }
    let position = null;
    if (hasOwn(v, 'position') && v.position !== undefined && v.position !== null) {
      ancestors.add(request);
      const pRes = readPositionStrict(v.position, ancestors, false);
      ancestors.delete(request);
      if (!pRes.ok) return fail('INVALID_REQUEST', pRes.reason, '玩家坐标无效。');
      position = pRes.value;
    }
    let domainId = SpatialDomainId.OVERWORLD;
    if (hasOwn(v, 'domainId') && v.domainId !== undefined && v.domainId !== null) {
      if (!isNonNegSafeInt(v.domainId)) return fail('INVALID_REQUEST', 'invalid_domain_id', '玩家区域无效。');
      domainId = cleanZero(v.domainId);
    }
    let floorId = 0;
    if (hasOwn(v, 'floorId') && v.floorId !== undefined && v.floorId !== null) {
      if (!isSafeInt(v.floorId)) return fail('INVALID_REQUEST', 'invalid_floor_id', '玩家楼层无效。');
      floorId = cleanZero(v.floorId);
    }
    const seatInRoster = hasOwn(v, 'seatInRoster') && v.seatInRoster !== undefined ? v.seatInRoster : true;
    if (typeof seatInRoster !== 'boolean') {
      return fail('INVALID_REQUEST', 'invalid_player', '占位参数无效。');
    }

    const cap = computeCapacity(known);
    const alreadySeated = roster.list().some(s => s.actorId === v.actorId);
    if (!alreadySeated && cap.totalSeatsUsed + 1 > cfg.maxCombatCapacity) {
      return fail('PARTY_FULL', 'combat_capacity_full', '当前房间战斗席位已满。');
    }

    let seatedByPort = false;
    let slotId = null;
    if (seatInRoster) {
      const seatRes = seatPlayerInRoster(v.actorId, v.peerId, role, squadIndex);
      if (!seatRes.ok) return seatRes;
      seatedByPort = seatRes.seatedByPort;
      slotId = seatRes.slot.slotId;
      squadIndex = seatRes.slot.squadIndex;
    }

    playersByPeer.set(v.peerId, {
      peerId: v.peerId,
      actorId: v.actorId,
      role,
      squadIndex,
      position,
      domainId,
      floorId,
      connected: true,
      seatedByPort,
    });
    peerByActor.set(v.actorId, v.peerId);
    return Object.freeze({ ok: true, peerId: v.peerId, actorId: v.actorId, slotId, squadIndex });
  }

  if (cfg.initialPlayers.length > 0) {
    const beforeInitSave = roster.serialize();
    for (let i = 0; i < cfg.initialPlayers.length; i += 1) {
      const reg = registerPlayer(cfg.initialPlayers[i]);
      if (!reg.ok) {
        roster.restore(beforeInitSave, { preserveReservations: true });
        refreshRaid();
        return makeClosedHandle(reg.code, reg.reason, reg.reasonZh);
      }
    }
  }

  function prepareRecruit(rawCtx) {
    const ctx = readDelegateContext(rawCtx, 'recruit');
    if (!ctx.ok) return ctx;
    const scopeErr = verifyLiveScope(ctx.scope);
    if (scopeErr) return scopeErr;
    const { commandId, actor, npcId, npc, eligibility, intentDigest, nowMs } = ctx;

    const cmdErr = checkCommandReuse(commandId, 'recruit', npcId, actor.actorId, intentDigest);
    if (cmdErr) return cmdErr;
    const admErr = checkAdmitted(actor.peerId, actor.actorId);
    if (admErr) return admErr;
    if (actor.peerId !== null && disconnectedPeers.has(actor.peerId)) {
      return fail('DISCONNECTED', 'actor_disconnected', '角色已断线，无法招募居民。');
    }
    const known = snapshotKnownPlayers();
    if (!known.ok) return fail('INVALID_REQUEST', known.reason, '无法核验玩家连接数。');
    const peerLimitErr = checkPlayerConnectionLimit(actor, known);
    if (peerLimitErr) return peerLimitErr;
    if (checkCombatLocked(actor.actorId, npcId)) {
      return fail('IN_COMBAT', 'in_combat', '战斗中无法招募居民。');
    }
    if (!npc || !npc.position) {
      return fail('INVALID_REQUEST', 'missing_npc_position', '缺少目标居民原位坐标。');
    }
    if (checkNpcDead(npcId) || npc.status === 'dead' || npc.status === 'deceased') {
      return fail('UNAVAILABLE', 'npc_dead', '目标居民已阵亡，无法招募。');
    }
    if (BLOCKED_RECRUIT_STATUSES.has(npc.status)) {
      const code = npc.status === 'recruited' ? 'ALREADY_JOINED'
        : (npc.status === 'in_combat' ? 'IN_COMBAT' : 'UNAVAILABLE');
      return fail(code, `npc_${npc.status}`, '目标居民当前无法招募。');
    }
    if (npc.stance === 'HOSTILE' || npc.stance === 'FLEE' || npc.faction === 'hostile' || npc.faction === 'enemy') {
      return fail('HOSTILE', 'hostile_faction', '敌对居民无法招募。');
    }
    if (npc.recruitable === false) {
      return fail('ON_DUTY', 'not_recruitable', '该居民当前不可招募。');
    }
    if (checkQuestProtected(npcId, 'recruit', npc, eligibility, rawCtx)) {
      return fail('PROTECTED', 'quest_protected', '此人受任务保护，无法招募。');
    }
    if (cfg.allowedFactions) {
      const fKey = npc.factionId ?? npc.faction;
      if (!cfg.allowedFactions.has(fKey)) {
        return fail('FACTION_FORBIDDEN', 'faction_not_allowed', '该阵营居民无法招募。');
      }
    }
    if (hooks.isFactionAllowed) {
      const fRes = safeCallSync(hooks.isFactionAllowed, npcId, rawCtx);
      if (!fRes.ok) return fail('FACTION_FORBIDDEN', fRes.reason, '无法核验居民阵营资格。');
      const rej = isHookRejected(fRes.value);
      if (rej.rejected) {
        return fail(rej.code ?? 'FACTION_FORBIDDEN', rej.reason ?? 'faction_not_allowed', rej.reasonZh ?? '该阵营居民无法招募。');
      }
    }
    if (hooks.canRecruit) {
      const cRes = safeCallSync(hooks.canRecruit, rawCtx);
      if (!cRes.ok) return fail('UNAVAILABLE', cRes.reason, '无法核验居民招募资格。');
      const rej = isHookRejected(cRes.value);
      if (rej.rejected) {
        return fail(rej.code ?? 'NOT_RECRUITABLE', rej.reason ?? 'not_recruitable', rej.reasonZh ?? '该居民当前无法招募。');
      }
    }
    if (recruited.has(npcId) || npc.recruitedBy) {
      return fail('ALREADY_JOINED', 'already_recruited', '对方已经加入他人队伍。');
    }
    if (pendingByNpc.has(npcId)) {
      return fail('ALREADY_RESERVED', 'already_reserved', '对方席位正被其他玩家抢占。');
    }
    if (peerByActor.has(npcId)) {
      return fail('INVALID_TARGET', 'target_is_player', '不能招募玩家角色。');
    }

    const cap = computeCapacity(known, { extraActorId: actor.actorId });
    if (cap.companions + cap.pendingCompanions + 1 > cfg.maxCompanions) {
      return fail('COMPANION_FULL', 'companion_limit_reached', '同行同伴数量已达上限。');
    }
    if (cfg.maxCompanionsPerPlayer !== null) {
      if (countOwnerCompanions(actor.actorId) + 1 > cfg.maxCompanionsPerPlayer) {
        return fail('COMPANION_FULL', 'player_companion_limit_reached', '该玩家可携带的同伴数量已达上限。');
      }
    }
    if (cap.totalSeatsUsed + 1 > cfg.maxCombatCapacity) {
      return fail('PARTY_FULL', 'combat_capacity_full', '当前房间队伍战斗容量已满。');
    }

    const seatRes = reserveSeatInRoster(commandId, npcId, npc.role, npc.squadIndex);
    if (!seatRes.ok) return seatRes;
    const reservation = seatRes.reservation;

    let unitTemplate = null;
    if (hooks.resolveUnit) {
      const uRes = safeCallSync(hooks.resolveUnit, npcId, rawCtx);
      if (uRes.ok && uRes.value && typeof uRes.value === 'object') {
        try {
          unitTemplate = structuredClone(uRes.value);
        } catch {
          unitTemplate = null;
        }
      }
    }

    const origin = makeFrozenRecord([
      ['bindingEpoch', npc.bindingEpoch],
      ['domainId', npc.domainId],
      ['faction', npc.faction],
      ['factionId', npc.factionId],
      ['floorId', npc.floorId],
      ['inventoryId', npc.inventoryId],
      ['position', npc.position],
      ['residentId', npc.residentId],
      ['revision', npc.revision],
      ['stance', npc.stance],
    ]);

    const tx = {
      verb: 'recruit',
      state: 'prepared',
      commandId,
      npcId,
      actorId: actor.actorId,
      reservationId: reservation.reservationId,
      record: null,
      beforeRosterSave: null,
      committedRosterRev: null,
      factionChanged: false,
      entityRemoved: false,
      removedEntitySnapshot: null,
      forceAbort() {
        if (tx.state !== 'prepared') return [];
        tx.state = 'disposed';
        cleanupPending();
        const errs = [];
        const rel = roster.releaseReservation(reservation.reservationId);
        if (!rel.ok) errs.push(`release_reservation_failed:${rel.code}`);
        return errs;
      },
    };

    function cleanupPending() {
      pendingTxs.delete(tx);
      if (pendingByNpc.get(npcId) === tx) pendingByNpc.delete(npcId);
      if (pendingCommands.get(commandId) === tx) pendingCommands.delete(commandId);
    }

    function abort() {
      if (tx.state === 'aborted' || tx.state === 'disposed') {
        return Object.freeze({ ok: true, aborted: true, alreadyAborted: true });
      }
      if (tx.state === 'committed') {
        return fail('ALREADY_COMMITTED', 'already_committed', '招募事务已提交，无法中止。');
      }
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '招募事务已回滚。');
      }
      tx.state = 'aborted';
      cleanupPending();
      roster.releaseReservation(reservation.reservationId);
      return Object.freeze({ ok: true, aborted: true });
    }

    function abortWithError(errRes) {
      tx.state = 'aborted';
      cleanupPending();
      roster.releaseReservation(reservation.reservationId);
      return errRes;
    }

    function commit() {
      if (tx.state === 'committed') return fail('ALREADY_COMMITTED', 'already_committed', '事务只能提交一次。');
      if (tx.state === 'aborted' || tx.state === 'disposed') return fail('TX_ABORTED', 'tx_aborted', '事务已中止或失效。');
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '事务已回滚。');
      }
      const curScopeErr = verifyLiveScope(ctx.scope);
      if (curScopeErr) return abortWithError(curScopeErr);
      const curAdmErr = checkAdmitted(actor.peerId, actor.actorId);
      if (curAdmErr) return abortWithError(curAdmErr);
      if (actor.peerId !== null && disconnectedPeers.has(actor.peerId)) {
        return abortWithError(fail('DISCONNECTED', 'actor_disconnected', '角色已断线，无法提交招募。'));
      }
      if (checkCombatLocked(actor.actorId, npcId)) {
        return abortWithError(fail('IN_COMBAT', 'in_combat', '战斗中无法提交招募。'));
      }
      if (checkNpcDead(npcId)) {
        return abortWithError(fail('UNAVAILABLE', 'npc_dead', '目标居民已阵亡，无法招募。'));
      }
      if (recruited.has(npcId)) {
        return abortWithError(fail('ALREADY_JOINED', 'already_recruited', '对方已经加入他人队伍。'));
      }
      const curKnown = snapshotKnownPlayers();
      if (!curKnown.ok) return abortWithError(fail('INVALID_REQUEST', curKnown.reason, '无法核验玩家连接数。'));
      const curPeerErr = checkPlayerConnectionLimit(actor, curKnown);
      if (curPeerErr) return abortWithError(curPeerErr);
      const curCap = computeCapacity(curKnown, { excludePendingTx: tx, extraActorId: actor.actorId });
      if (curCap.companions + curCap.pendingCompanions + 1 > cfg.maxCompanions) {
        return abortWithError(fail('COMPANION_FULL', 'companion_limit_reached', '同行同伴数量已达上限。'));
      }
      if (cfg.maxCompanionsPerPlayer !== null && countOwnerCompanions(actor.actorId, tx) + 1 > cfg.maxCompanionsPerPlayer) {
        return abortWithError(fail('COMPANION_FULL', 'player_companion_limit_reached', '该玩家同伴数量已达上限。'));
      }
      if (curCap.totalSeatsUsed + 1 > cfg.maxCombatCapacity) {
        return abortWithError(fail('PARTY_FULL', 'combat_capacity_full', '当前房间队伍战斗容量已满。'));
      }

      const beforeSave = roster.serialize();
      const seatCommit = roster.commitReservation(reservation.reservationId);
      if (!seatCommit.ok) {
        return abortWithError(fail(seatCommit.code ?? 'COMMIT_FAILED', 'roster_commit_failed', seatCommit.reasonZh ?? '席位提交失败。'));
      }
      tx.beforeRosterSave = beforeSave;
      tx.committedRosterRev = roster.revision;
      refreshRaid();

      const undoSteps = () => {
        const cleanupErrors = [];
        if (tx.entityRemoved && entityAdapter?.restoreEntity) {
          const rRes = safeCallSync(entityAdapter.restoreEntity, npcId, {
            origin,
            snapshot: tx.removedEntitySnapshot,
            reason: 'rollback_recruit',
          });
          if (!rRes.ok) cleanupErrors.push(`restore_entity_failed:${rRes.error}`);
          else if (isHookRejected(rRes.value).rejected) cleanupErrors.push('restore_entity_rejected');
          else tx.entityRemoved = false;
        }
        if (tx.factionChanged && entityAdapter?.setFaction) {
          const fRes = safeCallSync(entityAdapter.setFaction, npcId, origin.faction, { reason: 'rollback_recruit' });
          if (!fRes.ok) cleanupErrors.push(`set_faction_failed:${fRes.error}`);
          else if (isHookRejected(fRes.value).rejected) cleanupErrors.push('set_faction_rejected');
          else tx.factionChanged = false;
        }
        try {
          roster.restore(beforeSave, { preserveReservations: true });
          refreshRaid();
        } catch (err) {
          cleanupErrors.push(`roster_restore_failed:${toErrorMessage(err)}`);
        }
        return cleanupErrors;
      };

      if (entityAdapter?.setFaction) {
        const fRes = safeCallSync(entityAdapter.setFaction, npcId, 'party', {
          reason: 'recruited',
          ownerActorId: actor.actorId,
          slotId: reservation.slotId,
        });
        const fRej = fRes.ok ? isHookRejected(fRes.value) : null;
        if (!fRes.ok || fRej.rejected) {
          const cleanupErrors = undoSteps();
          tx.state = 'aborted';
          cleanupPending();
          return fail(
            fRej?.code ?? 'COMMIT_FAILED',
            fRej?.reason ?? 'faction_change_failed',
            fRej?.reasonZh ?? '切换居民阵营失败。',
            cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null,
          );
        }
        tx.factionChanged = true;
      }

      if (entityAdapter?.removeEntity) {
        const rmRes = safeCallSync(entityAdapter.removeEntity, npcId, {
          reason: 'recruited',
          ownerActorId: actor.actorId,
          slotId: reservation.slotId,
          origin,
        });
        const rmRej = rmRes.ok ? isHookRejected(rmRes.value) : null;
        if (!rmRes.ok || rmRej.rejected) {
          const cleanupErrors = undoSteps();
          tx.state = 'aborted';
          cleanupPending();
          return fail(
            rmRej?.code ?? 'COMMIT_FAILED',
            rmRej?.reason ?? 'scene_remove_failed',
            rmRej?.reasonZh ?? '移除原场景居民实体失败。',
            {
              ...(rmRes.error ? { error: rmRes.error } : null),
              ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
            },
          );
        }
        tx.entityRemoved = true;
        tx.removedEntitySnapshot = rmRes.value !== undefined && rmRes.value !== null ? rmRes.value : null;
      }

      recruitSeq += 1;
      const record = {
        recruitId: `rec_${scope.roomId}_${recruitSeq}`,
        npcId,
        residentId: npc.residentId,
        inventoryId: npc.inventoryId,
        ownerActorId: actor.actorId,
        ownerPeerId: actor.peerId,
        scope,
        slotId: reservation.slotId,
        squadIndex: reservation.squadIndex,
        role: npc.role,
        status: 'recruited',
        controller: 'npc_ai',
        faction: 'party',
        ephemeralRoomOnly: true,
        origin,
        removedEntitySnapshot: tx.removedEntitySnapshot,
        unitTemplate,
        commandId,
        recruitedAtMs: nowMs,
        preserved: false,
        returnedOnce: false,
      };
      tx.record = record;
      recruited.set(npcId, record);
      recordCommittedCommand(commandId, { verb: 'recruit', npcId, actorId: actor.actorId, intentDigest });
      tx.state = 'committed';
      cleanupPending();
      notifyCompanionChange('recruited', {
        npcId,
        ownerActorId: actor.actorId,
        slotId: reservation.slotId,
        squadIndex: reservation.squadIndex,
        role: npc.role,
      });
      return Object.freeze({
        ok: true,
        npcId,
        slotId: reservation.slotId,
        squadIndex: reservation.squadIndex,
        role: npc.role,
        faction: 'party',
      });
    }

    function rollback() {
      if (tx.state === 'prepared') return fail('NOT_COMMITTED', 'not_committed', '未提交的事务请使用中止接口。');
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '事务已回滚。');
      }
      if (tx.state === 'aborted' || tx.state === 'disposed') {
        return fail('TX_ABORTED', 'tx_aborted', '事务已中止或失效。');
      }
      if (disposed) return fail('DISPOSED', 'port_disposed', '房间队伍端口已关闭。');
      if (recruited.get(npcId) !== tx.record || roster.revision !== tx.committedRosterRev) {
        return fail('STALE_REVISION', 'rollback_revision_conflict', '队伍已有后续变更，无法回滚招募。');
      }
      const cleanupErrors = [];
      recruited.delete(npcId);
      committedCommands.delete(commandId);
      if (tx.entityRemoved && entityAdapter?.restoreEntity) {
        const rRes = safeCallSync(entityAdapter.restoreEntity, npcId, {
          origin,
          snapshot: tx.removedEntitySnapshot,
          reason: 'rollback_recruit',
        });
        if (!rRes.ok) cleanupErrors.push(`restore_entity_failed:${rRes.error}`);
        else if (isHookRejected(rRes.value).rejected) cleanupErrors.push('restore_entity_rejected');
      }
      if (tx.factionChanged && entityAdapter?.setFaction) {
        const fRes = safeCallSync(entityAdapter.setFaction, npcId, origin.faction, { reason: 'rollback_recruit' });
        if (!fRes.ok) cleanupErrors.push(`set_faction_failed:${fRes.error}`);
        else if (isHookRejected(fRes.value).rejected) cleanupErrors.push('set_faction_rejected');
      }
      try {
        roster.restore(tx.beforeRosterSave, { preserveReservations: true });
        refreshRaid();
      } catch (err) {
        cleanupErrors.push(`roster_restore_failed:${toErrorMessage(err)}`);
      }
      if (cleanupErrors.length > 0) {
        tx.state = 'rollback_failed';
        return fail('ROLLBACK_FAILED', 'rollback_failed', '回滚招募事务时清理失败。', {
          cleanupErrors: Object.freeze(cleanupErrors),
        });
      }
      tx.state = 'rolled_back';
      notifyCompanionChange('recruit_rolled_back', { npcId, ownerActorId: actor.actorId });
      return Object.freeze({ ok: true, rolledBack: true });
    }

    pendingTxs.add(tx);
    pendingByNpc.set(npcId, tx);
    pendingCommands.set(commandId, tx);

    return Object.freeze({
      ok: true,
      privateResult: makeFrozenRecord([
        ['faction', 'party'],
        ['npcId', npcId],
        ['role', npc.role],
        ['slotId', reservation.slotId],
        ['squadIndex', reservation.squadIndex],
      ]),
      commit,
      rollback,
      abort,
    });
  }

  function prepareLeave(rawCtx) {
    const ctx = readDelegateContext(rawCtx, 'leave');
    if (!ctx.ok) return ctx;
    const scopeErr = verifyLiveScope(ctx.scope);
    if (scopeErr) return scopeErr;
    const { commandId, actor, npcId, npc, eligibility, intentDigest } = ctx;

    const cmdErr = checkCommandReuse(commandId, 'leave', npcId, actor.actorId, intentDigest);
    if (cmdErr) return cmdErr;
    const admErr = checkAdmitted(actor.peerId, actor.actorId);
    if (admErr) return admErr;
    if (actor.peerId !== null && disconnectedPeers.has(actor.peerId)) {
      return fail('DISCONNECTED', 'actor_disconnected', '角色已断线，无法遣散同行居民。');
    }
    if (checkCombatLocked(actor.actorId, npcId)) {
      return fail('IN_COMBAT', 'in_combat', '战斗中无法遣散同行居民。');
    }
    const record = recruited.get(npcId);
    if (!record) {
      return fail('NOT_JOINED', 'not_joined', '对方不在当前房间的同行名单中。');
    }
    if (!scopesMatch(record.scope)) {
      return fail('SCOPE_MISMATCH', 'cross_room_identity', '跨房间同伴不可操作。');
    }
    if (record.status === 'dead' || deadNpcs.has(npcId)) {
      return fail('UNAVAILABLE', 'npc_dead', '对方已经阵亡，无法离队归位。');
    }
    if (record.returnedOnce) {
      return fail('ALREADY_RETURNED', 'already_returned', '对方已经离队归位。');
    }
    if (record.ownerActorId !== actor.actorId) {
      return fail('NOT_OWNER', 'not_owner', '只能遣散由自己招募的同行居民。');
    }
    if (record.ownerPeerId !== null && actor.peerId !== null && record.ownerPeerId !== actor.peerId) {
      return fail('NOT_OWNER', 'not_owner', '只能遣散由自己招募的同行居民。');
    }
    if (checkQuestProtected(npcId, 'leave', npc, eligibility, rawCtx)) {
      return fail('PROTECTED', 'quest_protected', '对方当前受任务约束，无法离队。');
    }
    if (pendingByNpc.has(npcId)) {
      return fail('ALREADY_RESERVED', 'already_pending', '对方正有未完成的队伍变更。');
    }

    const origin = record.origin;
    const tx = {
      verb: 'leave',
      state: 'prepared',
      commandId,
      npcId,
      actorId: actor.actorId,
      reservationId: null,
      beforeRosterSave: null,
      committedRosterRev: null,
      factionChanged: false,
      entityRestored: false,
      forceAbort() {
        if (tx.state !== 'prepared') return [];
        tx.state = 'disposed';
        cleanupPending();
        return [];
      },
    };

    function cleanupPending() {
      pendingTxs.delete(tx);
      if (pendingByNpc.get(npcId) === tx) pendingByNpc.delete(npcId);
      if (pendingCommands.get(commandId) === tx) pendingCommands.delete(commandId);
    }

    function abort() {
      if (tx.state === 'aborted' || tx.state === 'disposed') {
        return Object.freeze({ ok: true, aborted: true, alreadyAborted: true });
      }
      if (tx.state === 'committed') {
        return fail('ALREADY_COMMITTED', 'already_committed', '离队事务已提交，无法中止。');
      }
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '离队事务已回滚。');
      }
      tx.state = 'aborted';
      cleanupPending();
      return Object.freeze({ ok: true, aborted: true });
    }

    function abortWithError(errRes) {
      tx.state = 'aborted';
      cleanupPending();
      return errRes;
    }

    function commit() {
      if (tx.state === 'committed') return fail('ALREADY_COMMITTED', 'already_committed', '事务只能提交一次。');
      if (tx.state === 'aborted' || tx.state === 'disposed') return fail('TX_ABORTED', 'tx_aborted', '事务已中止或失效。');
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '事务已回滚。');
      }
      const curScopeErr = verifyLiveScope(ctx.scope);
      if (curScopeErr) return abortWithError(curScopeErr);
      const curAdmErr = checkAdmitted(actor.peerId, actor.actorId);
      if (curAdmErr) return abortWithError(curAdmErr);
      if (actor.peerId !== null && disconnectedPeers.has(actor.peerId)) {
        return abortWithError(fail('DISCONNECTED', 'actor_disconnected', '角色已断线，无法提交离队。'));
      }
      if (checkCombatLocked(actor.actorId, npcId)) {
        return abortWithError(fail('IN_COMBAT', 'in_combat', '战斗中无法提交离队。'));
      }
      if (recruited.get(npcId) !== record || record.status !== 'recruited' || record.returnedOnce || deadNpcs.has(npcId)) {
        return abortWithError(fail('STATE_CHANGED', 'state_changed', '同伴状态已变更，无法提交离队。'));
      }

      const beforeSave = roster.serialize();
      const leaveRes = roster.leave(npcId);
      if (!leaveRes.ok) {
        return abortWithError(fail(leaveRes.code ?? 'COMMIT_FAILED', 'roster_leave_failed', leaveRes.reasonZh ?? '移出席位失败。'));
      }
      tx.beforeRosterSave = beforeSave;
      tx.committedRosterRev = roster.revision;
      refreshRaid();

      const undoSteps = () => {
        const cleanupErrors = [];
        if (tx.entityRestored && entityAdapter?.removeEntity) {
          const rmRes = safeCallSync(entityAdapter.removeEntity, npcId, { reason: 'rollback_leave' });
          if (!rmRes.ok) cleanupErrors.push(`remove_entity_failed:${rmRes.error}`);
          else if (isHookRejected(rmRes.value).rejected) cleanupErrors.push('remove_entity_rejected');
          else tx.entityRestored = false;
        }
        if (tx.factionChanged && entityAdapter?.setFaction) {
          const fRes = safeCallSync(entityAdapter.setFaction, npcId, 'party', { reason: 'rollback_leave' });
          if (!fRes.ok) cleanupErrors.push(`set_faction_failed:${fRes.error}`);
          else if (isHookRejected(fRes.value).rejected) cleanupErrors.push('set_faction_rejected');
          else tx.factionChanged = false;
        }
        try {
          roster.restore(beforeSave, { preserveReservations: true });
          refreshRaid();
        } catch (err) {
          cleanupErrors.push(`roster_restore_failed:${toErrorMessage(err)}`);
        }
        return cleanupErrors;
      };

      if (entityAdapter?.setFaction) {
        const fRes = safeCallSync(entityAdapter.setFaction, npcId, origin.faction, { reason: 'leave' });
        const fRej = fRes.ok ? isHookRejected(fRes.value) : null;
        if (!fRes.ok || fRej.rejected) {
          const cleanupErrors = undoSteps();
          tx.state = 'aborted';
          cleanupPending();
          return fail(
            fRej?.code ?? 'COMMIT_FAILED',
            fRej?.reason ?? 'faction_restore_failed',
            fRej?.reasonZh ?? '恢复居民阵营失败。',
            cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null,
          );
        }
        tx.factionChanged = true;
      }

      if (entityAdapter?.restoreEntity) {
        const rRes = safeCallSync(entityAdapter.restoreEntity, npcId, {
          origin,
          snapshot: record.removedEntitySnapshot,
          reason: 'leave',
        });
        const rRej = rRes.ok ? isHookRejected(rRes.value) : null;
        if (!rRes.ok || rRej.rejected) {
          const cleanupErrors = undoSteps();
          tx.state = 'aborted';
          cleanupPending();
          return fail(
            rRej?.code ?? 'COMMIT_FAILED',
            rRej?.reason ?? 'scene_restore_failed',
            rRej?.reasonZh ?? '居民归位场景失败。',
            {
              ...(rRes.error ? { error: rRes.error } : null),
              ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
            },
          );
        }
        tx.entityRestored = true;
      }

      record.returnedOnce = true;
      recruited.delete(npcId);
      recordCommittedCommand(commandId, { verb: 'leave', npcId, actorId: actor.actorId, intentDigest });
      tx.state = 'committed';
      cleanupPending();
      notifyCompanionChange('left', { npcId, ownerActorId: actor.actorId, position: origin.position });
      return Object.freeze({
        ok: true,
        npcId,
        returned: true,
        position: origin.position,
        domainId: origin.domainId,
        floorId: origin.floorId,
      });
    }

    function rollback() {
      if (tx.state === 'prepared') return fail('NOT_COMMITTED', 'not_committed', '未提交的事务请使用中止接口。');
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '事务已回滚。');
      }
      if (tx.state === 'aborted' || tx.state === 'disposed') {
        return fail('TX_ABORTED', 'tx_aborted', '事务已中止或失效。');
      }
      if (disposed) return fail('DISPOSED', 'port_disposed', '房间队伍端口已关闭。');
      if (recruited.has(npcId) || roster.revision !== tx.committedRosterRev) {
        return fail('STALE_REVISION', 'rollback_revision_conflict', '队伍已有后续变更，无法回滚离队。');
      }
      const cleanupErrors = [];
      if (tx.entityRestored && entityAdapter?.removeEntity) {
        const rmRes = safeCallSync(entityAdapter.removeEntity, npcId, { reason: 'rollback_leave' });
        if (!rmRes.ok) cleanupErrors.push(`remove_entity_failed:${rmRes.error}`);
        else if (isHookRejected(rmRes.value).rejected) cleanupErrors.push('remove_entity_rejected');
      }
      if (tx.factionChanged && entityAdapter?.setFaction) {
        const fRes = safeCallSync(entityAdapter.setFaction, npcId, 'party', { reason: 'rollback_leave' });
        if (!fRes.ok) cleanupErrors.push(`set_faction_failed:${fRes.error}`);
        else if (isHookRejected(fRes.value).rejected) cleanupErrors.push('set_faction_rejected');
      }
      try {
        roster.restore(tx.beforeRosterSave, { preserveReservations: true });
        refreshRaid();
      } catch (err) {
        cleanupErrors.push(`roster_restore_failed:${toErrorMessage(err)}`);
      }
      record.returnedOnce = false;
      recruited.set(npcId, record);
      committedCommands.delete(commandId);
      if (cleanupErrors.length > 0) {
        tx.state = 'rollback_failed';
        return fail('ROLLBACK_FAILED', 'rollback_failed', '回滚离队事务时清理失败。', {
          cleanupErrors: Object.freeze(cleanupErrors),
        });
      }
      tx.state = 'rolled_back';
      notifyCompanionChange('leave_rolled_back', { npcId, ownerActorId: actor.actorId });
      return Object.freeze({ ok: true, rolledBack: true });
    }

    pendingTxs.add(tx);
    pendingByNpc.set(npcId, tx);
    pendingCommands.set(commandId, tx);

    return Object.freeze({
      ok: true,
      position: origin.position,
      domainId: origin.domainId,
      floorId: origin.floorId,
      privateResult: makeFrozenRecord([
        ['dismissed', true],
        ['domainId', origin.domainId],
        ['floorId', origin.floorId],
        ['npcId', npcId],
        ['position', origin.position],
        ['slotId', record.slotId],
      ]),
      commit,
      rollback,
      abort,
    });
  }

  function resolveEncounterOptions() {
    let base = Object.create(null);
    if (typeof cfg.encounterOptions === 'function') {
      const res = safeCallSync(cfg.encounterOptions);
      if (!res.ok) return { ok: false, reason: res.reason };
      const parsedOpt = parseEncounterOptions(res.value);
      if (!parsedOpt.ok) return parsedOpt;
      base = parsedOpt.value ?? Object.create(null);
    } else if (cfg.encounterOptions) {
      base = cfg.encounterOptions;
    }
    const merged = {
      ...base,
      worldId: () => (verifyLiveScope() === null ? scope.worldId : null),
      authority: () => (verifyLiveScope() === null ? 'host' : 'guest'),
    };
    return { ok: true, value: merged };
  }

  function prepareFight(rawCtx) {
    const ctx = readDelegateContext(rawCtx, 'fight');
    if (!ctx.ok) return ctx;
    const scopeErr = verifyLiveScope(ctx.scope);
    if (scopeErr) return scopeErr;
    const { commandId, actor, npcId, npc, eligibility, intentDigest } = ctx;

    const cmdErr = checkCommandReuse(commandId, 'fight', npcId, actor.actorId, intentDigest);
    if (cmdErr) return cmdErr;
    const admErr = checkAdmitted(actor.peerId, actor.actorId);
    if (admErr) return admErr;
    if (actor.peerId !== null && disconnectedPeers.has(actor.peerId)) {
      return fail('DISCONNECTED', 'actor_disconnected', '角色已断线，无法发起战斗。');
    }
    if (!npc || !npc.position) {
      return fail('INVALID_REQUEST', 'missing_npc_position', '缺少目标居民坐标。');
    }
    if (checkQuestProtected(npcId, 'fight', npc, eligibility, rawCtx)) {
      return fail('PROTECTED', 'quest_protected', '此人受约庇护，不能在此动手。');
    }
    if (checkNpcDead(npcId) || npc.status === 'dead' || npc.status === 'deceased') {
      return fail('UNAVAILABLE', 'npc_dead', '目标已阵亡，无法开战。');
    }
    if (recruited.has(npcId) || npc.recruitedBy) {
      return fail('ALREADY_JOINED', 'cannot_fight_companion', '不能向已入队的同伴开战。');
    }
    if (peerByActor.has(npcId)) {
      return fail('INVALID_TARGET', 'target_is_player', '不能对房间内玩家使用居民交战接口。');
    }
    if (BLOCKED_FIGHT_STATUSES.has(npc.status)) {
      return fail(npc.status === 'in_combat' ? 'IN_COMBAT' : 'UNAVAILABLE', `npc_${npc.status}`, '目标当前无法开战。');
    }
    if (hasActiveEncounter() || checkCombatLocked(actor.actorId, npcId)) {
      return fail('IN_COMBAT', 'encounter_already_active', '当前房间已有进行中的战斗。');
    }
    if (pendingFightTx !== null || pendingByNpc.has(npcId)) {
      return fail('ALREADY_RESERVED', 'fight_already_pending', '已有待提交的交战请求。');
    }
    if (!hooks.startEncounter && !combat) {
      return fail('NO_ENCOUNTER_SERVICE', 'encounter_service_unavailable', '当前房间未配置主机遭遇服务。');
    }

    encounterSeq += 1;
    const encounterId = `enc_room_${scope.roomId}_${encounterSeq}`;
    const nextStance = npc.courage < 0.35 ? 'FLEE' : 'HOSTILE';
    const origin = makeFrozenRecord([
      ['bindingEpoch', npc.bindingEpoch],
      ['domainId', npc.domainId],
      ['faction', npc.faction],
      ['factionId', npc.factionId],
      ['floorId', npc.floorId],
      ['inventoryId', npc.inventoryId],
      ['position', npc.position],
      ['residentId', npc.residentId],
      ['revision', npc.revision],
      ['stance', npc.stance],
    ]);

    const tx = {
      verb: 'fight',
      state: 'prepared',
      commandId,
      npcId,
      actorId: actor.actorId,
      reservationId: null,
      factionChanged: false,
      entityRemoved: false,
      removedEntitySnapshot: null,
      encounterRecord: null,
      forceAbort() {
        if (tx.state !== 'prepared') return [];
        tx.state = 'disposed';
        cleanupPending();
        return [];
      },
    };

    function cleanupPending() {
      pendingTxs.delete(tx);
      if (pendingFightTx === tx) pendingFightTx = null;
      if (pendingByNpc.get(npcId) === tx) pendingByNpc.delete(npcId);
      if (pendingCommands.get(commandId) === tx) pendingCommands.delete(commandId);
    }

    function abort() {
      if (tx.state === 'aborted' || tx.state === 'disposed') {
        return Object.freeze({ ok: true, aborted: true, alreadyAborted: true });
      }
      if (tx.state === 'committed') {
        return fail('ALREADY_COMMITTED', 'already_committed', '交战事务已提交，无法中止。');
      }
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '交战事务已回滚。');
      }
      tx.state = 'aborted';
      cleanupPending();
      return Object.freeze({ ok: true, aborted: true });
    }

    function abortWithError(errRes) {
      tx.state = 'aborted';
      cleanupPending();
      return errRes;
    }

    function undoScene() {
      const cleanupErrors = [];
      if (tx.entityRemoved && entityAdapter?.restoreEntity) {
        const rRes = safeCallSync(entityAdapter.restoreEntity, npcId, {
          origin,
          snapshot: tx.removedEntitySnapshot,
          reason: 'rollback_fight',
        });
        if (!rRes.ok) cleanupErrors.push(`restore_entity_failed:${rRes.error}`);
        else if (isHookRejected(rRes.value).rejected) cleanupErrors.push('restore_entity_rejected');
        else tx.entityRemoved = false;
      }
      if (tx.factionChanged && entityAdapter?.setFaction) {
        const fRes = safeCallSync(entityAdapter.setFaction, npcId, origin.faction, { reason: 'rollback_fight' });
        if (!fRes.ok) cleanupErrors.push(`set_faction_failed:${fRes.error}`);
        else if (isHookRejected(fRes.value).rejected) cleanupErrors.push('set_faction_rejected');
        else tx.factionChanged = false;
      }
      return cleanupErrors;
    }

    function commit() {
      if (tx.state === 'committed') return fail('ALREADY_COMMITTED', 'already_committed', '事务只能提交一次。');
      if (tx.state === 'aborted' || tx.state === 'disposed') return fail('TX_ABORTED', 'tx_aborted', '事务已中止或失效。');
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '事务已回滚。');
      }
      const curScopeErr = verifyLiveScope(ctx.scope);
      if (curScopeErr) return abortWithError(curScopeErr);
      const curAdmErr = checkAdmitted(actor.peerId, actor.actorId);
      if (curAdmErr) return abortWithError(curAdmErr);
      if (actor.peerId !== null && disconnectedPeers.has(actor.peerId)) {
        return abortWithError(fail('DISCONNECTED', 'actor_disconnected', '角色已断线，无法发起战斗。'));
      }
      if (checkQuestProtected(npcId, 'fight', npc, eligibility, rawCtx)) {
        return abortWithError(fail('PROTECTED', 'quest_protected', '此人受约庇护，不能在此动手。'));
      }
      if (recruited.has(npcId) || checkNpcDead(npcId) || hasActiveEncounter() || checkCombatLocked(actor.actorId, npcId)) {
        return abortWithError(fail('IN_COMBAT', 'encounter_already_active', '当前无法创建新的主机遭遇。'));
      }

      const known = snapshotKnownPlayers();
      if (!known.ok) return abortWithError(fail('INVALID_REQUEST', known.reason, '无法读取参战玩家列表。'));
      const playerList = [...known.list].sort((a, b) => compareCodePoint(a.actorId, b.actorId));
      const initiatorPresent = playerList.some(p => p.actorId === actor.actorId);
      if (!initiatorPresent) {
        if (actor.peerId === null && !hooks.startEncounter) {
          return abortWithError(fail('ACTOR_UNAVAILABLE', 'missing_peer_id', '缺少发起玩家连接编号。'));
        }
        playerList.push({
          actorId: actor.actorId,
          peerId: actor.peerId,
          position: actor.position ?? { x: 0, y: 0, z: 0 },
          domainId: actor.domainId ?? SpatialDomainId.OVERWORLD,
          floorId: actor.floorId ?? 0,
          connected: true,
        });
        playerList.sort((a, b) => compareCodePoint(a.actorId, b.actorId));
      }
      if (playerList.length > cfg.maxPlayers) {
        return abortWithError(fail('ROOM_PLAYERS_FULL', 'player_connection_limit', '房间玩家连接数已超上限。'));
      }

      const companionRecords = [...recruited.values()]
        .filter(r => r.status === 'recruited' && scopesMatch(r.scope) && !deadNpcs.has(r.npcId))
        .sort((a, b) => compareCodePoint(a.npcId, b.npcId));
      if (playerList.length + companionRecords.length > cfg.maxCombatCapacity) {
        return abortWithError(fail('PARTY_FULL', 'combat_capacity_full', '参战单位超过队伍战斗容量上限。'));
      }

      const playerRefs = playerList.map(p => ({ actorId: p.actorId, peerId: p.peerId }));
      const playerUnits = playerList.map(p => buildPlayerCombatUnit(p, actor.position));
      const companionUnits = companionRecords.map(r => buildCompanionCombatUnit(r, rawCtx));
      const enemyUnit = buildEnemyCombatUnit(npcId, npc, rawCtx);

      if (entityAdapter?.setFaction) {
        const fRes = safeCallSync(entityAdapter.setFaction, npcId, 'hostile', { reason: 'fight', encounterId });
        const fRej = fRes.ok ? isHookRejected(fRes.value) : null;
        if (!fRes.ok || fRej.rejected) {
          const errs = undoScene();
          tx.state = 'aborted';
          cleanupPending();
          return fail(
            fRej?.code ?? 'COMMIT_FAILED',
            fRej?.reason ?? 'faction_change_failed',
            fRej?.reasonZh ?? '切换居民敌对阵营失败。',
            errs.length ? { cleanupErrors: Object.freeze(errs) } : null,
          );
        }
        tx.factionChanged = true;
      }

      if (entityAdapter?.removeEntity) {
        const rmRes = safeCallSync(entityAdapter.removeEntity, npcId, {
          reason: 'fight',
          encounterId,
          stance: nextStance,
          origin,
        });
        const rmRej = rmRes.ok ? isHookRejected(rmRes.value) : null;
        if (!rmRes.ok || rmRej.rejected) {
          const errs = undoScene();
          tx.state = 'aborted';
          cleanupPending();
          return fail(
            rmRej?.code ?? 'COMMIT_FAILED',
            rmRej?.reason ?? 'scene_remove_failed',
            rmRej?.reasonZh ?? '移除原场景居民实体失败。',
            {
              ...(rmRes.error ? { error: rmRes.error } : null),
              ...(errs.length ? { cleanupErrors: Object.freeze(errs) } : null),
            },
          );
        }
        tx.entityRemoved = true;
        tx.removedEntitySnapshot = rmRes.value !== undefined && rmRes.value !== null ? rmRes.value : null;
      }

      encounterEpochSeq += 1;
      const raidEpoch = encounterEpochSeq;
      let encObj = null;
      let owned = false;
      let externalRollback = null;
      let beforeCombatState = null;

      if (hooks.startEncounter) {
        const launchRes = safeCallSync(hooks.startEncounter, {
          encounterId,
          commandId,
          scope,
          actorId: actor.actorId,
          npcId,
          stance: nextStance,
          raidEpoch,
          players: playerRefs,
          playerUnits,
          companions: companionUnits,
          enemies: [enemyUnit],
        });
        const launchScan = launchRes.ok
          ? scanPlainRecord(launchRes.value, 'invalid_encounter_result', 16)
          : { ok: false, reason: launchRes.reason };
        if (!launchRes.ok || !launchScan.ok || launchScan.value.ok !== true) {
          const rej = launchRes.ok ? isHookRejected(launchRes.value) : null;
          const errs = undoScene();
          tx.state = 'aborted';
          cleanupPending();
          return fail(
            rej?.code ?? 'ENCOUNTER_NOT_STARTED',
            rej?.reason ?? launchScan.reason ?? 'encounter_start_failed',
            rej?.reasonZh ?? '未能创建主机遭遇。',
            errs.length ? { cleanupErrors: Object.freeze(errs) } : null,
          );
        }
        const lv = launchScan.value;
        if (hasOwn(lv, 'rollback') && lv.rollback !== undefined) {
          if (!isSyncFunction(lv.rollback)) {
            const errs = undoScene();
            tx.state = 'aborted';
            cleanupPending();
            return fail('ENCOUNTER_NOT_STARTED', 'non_reversible_encounter', '遭遇服务缺少同步回滚接口。',
              errs.length ? { cleanupErrors: Object.freeze(errs) } : null);
          }
          externalRollback = lv.rollback;
        }
        encObj = hasOwn(lv, 'encounter') && lv.encounter && typeof lv.encounter === 'object' ? lv.encounter : null;
        if (!externalRollback) {
          if (encObj && typeof encObj.dispose === 'function') safeCallSync(() => encObj.dispose());
          const errs = undoScene();
          tx.state = 'aborted';
          cleanupPending();
          return fail('ENCOUNTER_NOT_STARTED', 'non_reversible_encounter', '遭遇服务缺少回滚能力，已拒绝创建。',
            errs.length ? { cleanupErrors: Object.freeze(errs) } : null);
        }
      } else {
        const optRes = resolveEncounterOptions();
        if (!optRes.ok) {
          const errs = undoScene();
          tx.state = 'aborted';
          cleanupPending();
          return fail('ENCOUNTER_NOT_STARTED', optRes.reason, '主机遭遇配置无效。',
            errs.length ? { cleanupErrors: Object.freeze(errs) } : null);
        }
        for (let i = 0; i < playerRefs.length; i += 1) {
          if (!playerRefs[i].peerId) {
            const errs = undoScene();
            tx.state = 'aborted';
            cleanupPending();
            return fail('ACTOR_UNAVAILABLE', 'missing_peer_id', '缺少参战玩家连接编号。',
              errs.length ? { cleanupErrors: Object.freeze(errs) } : null);
          }
        }
        try {
          beforeCombatState = combat.serializeCombatState();
        } catch (err) {
          const errs = undoScene();
          tx.state = 'aborted';
          cleanupPending();
          return fail('ENCOUNTER_NOT_STARTED', 'combat_snapshot_failed', '无法保存战斗回滚快照。', {
            error: toErrorMessage(err),
            ...(errs.length ? { cleanupErrors: Object.freeze(errs) } : null),
          });
        }
        let created = null;
        let started = false;
        let startErr = null;
        try {
          created = new HostRaidEncounter(
            combat,
            encounterId,
            cfg.commanderId ?? actor.actorId,
            playerRefs,
            companionUnits,
            raidEpoch,
            optRes.value,
          );
          started = created.start(playerUnits, [enemyUnit]) === true;
        } catch (err) {
          startErr = toErrorMessage(err);
          started = false;
        }
        if (!started || !created) {
          if (created) safeCallSync(() => created.dispose());
          const errs = [];
          try {
            combat.restoreCombatState(beforeCombatState);
          } catch (rErr) {
            errs.push(`combat_restore_failed:${toErrorMessage(rErr)}`);
          }
          const sceneErrs = undoScene();
          for (let i = 0; i < sceneErrs.length; i += 1) errs.push(sceneErrs[i]);
          tx.state = 'aborted';
          cleanupPending();
          return fail('ENCOUNTER_NOT_STARTED', 'encounter_start_failed', '未能启动主机遭遇。', {
            ...(startErr ? { error: startErr } : null),
            ...(errs.length ? { cleanupErrors: Object.freeze(errs) } : null),
          });
        }
        // Preserve disconnected human handoff inside the newly created encounter roster.
        for (const dp of disconnectedPeers.values()) {
          if (dp.actorId) created.raid.roster.handoff(dp.actorId, 'npc_ai', null);
        }
        created.raid.refresh();
        encObj = created;
        owned = true;
      }

      const encRecord = {
        encounterId,
        commandId,
        npcId,
        actorId: actor.actorId,
        scope,
        stance: nextStance,
        encounter: encObj,
        owned,
        externalRollback,
        beforeCombatState,
        settled: false,
        origin,
        removedEntitySnapshot: tx.removedEntitySnapshot,
        returnedOnce: false,
      };
      tx.encounterRecord = encRecord;
      activeEncounter = encRecord;
      activeHostiles.set(npcId, encounterId);
      recordCommittedCommand(commandId, { verb: 'fight', npcId, actorId: actor.actorId, intentDigest });
      tx.state = 'committed';
      cleanupPending();
      return Object.freeze({
        ok: true,
        encounterId,
        npcId,
        stance: nextStance,
        removed: true,
      });
    }

    function rollback() {
      if (tx.state === 'prepared') return fail('NOT_COMMITTED', 'not_committed', '未提交的事务请使用中止接口。');
      if (tx.state === 'rolled_back' || tx.state === 'rollback_failed') {
        return fail('ALREADY_ROLLED_BACK', 'already_rolled_back', '事务已回滚。');
      }
      if (tx.state === 'aborted' || tx.state === 'disposed') {
        return fail('TX_ABORTED', 'tx_aborted', '事务已中止或失效。');
      }
      if (disposed) return fail('DISPOSED', 'port_disposed', '房间队伍端口已关闭。');
      const rec = tx.encounterRecord;
      if (!rec || activeEncounter !== rec || rec.settled) {
        return fail('STALE_REVISION', 'rollback_revision_conflict', '遭遇状态已变化，无法回滚。');
      }
      const cleanupErrors = [];
      if (rec.externalRollback) {
        const rbRes = safeCallSync(rec.externalRollback);
        if (!rbRes.ok) cleanupErrors.push(`encounter_rollback_failed:${rbRes.error}`);
        else if (isHookRejected(rbRes.value).rejected) cleanupErrors.push('encounter_rollback_rejected');
      } else {
        if (rec.owned && rec.encounter) {
          const dRes = safeCallSync(() => rec.encounter.dispose());
          if (!dRes.ok) cleanupErrors.push(`encounter_dispose_failed:${dRes.error}`);
        }
        if (rec.beforeCombatState && combat) {
          try {
            combat.restoreCombatState(rec.beforeCombatState);
          } catch (err) {
            cleanupErrors.push(`combat_restore_failed:${toErrorMessage(err)}`);
          }
        }
      }
      const sceneErrs = undoScene();
      for (let i = 0; i < sceneErrs.length; i += 1) cleanupErrors.push(sceneErrs[i]);
      activeEncounter = null;
      activeHostiles.delete(npcId);
      committedCommands.delete(commandId);
      if (cleanupErrors.length > 0) {
        tx.state = 'rollback_failed';
        return fail('ROLLBACK_FAILED', 'rollback_failed', '回滚交战事务时清理失败。', {
          cleanupErrors: Object.freeze(cleanupErrors),
        });
      }
      tx.state = 'rolled_back';
      return Object.freeze({ ok: true, rolledBack: true });
    }

    pendingTxs.add(tx);
    pendingFightTx = tx;
    pendingByNpc.set(npcId, tx);
    pendingCommands.set(commandId, tx);

    return Object.freeze({
      ok: true,
      stance: nextStance,
      removed: true,
      privateResult: makeFrozenRecord([
        ['encounterId', encounterId],
        ['npcId', npcId],
        ['stance', nextStance],
      ]),
      commit,
      rollback,
      abort,
    });
  }

  function settleFight(request) {
    const scopeErr = verifyLiveScope();
    if (scopeErr) return scopeErr;
    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(request, 'invalid_settlement', 16, ancestors);
    if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '战斗结算参数无效。');
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_SETTLE_KEYS);
    if (bad) return fail('INVALID_REQUEST', bad, '战斗结算包含非法字段。');
    const v = scanned.value;

    if (hasOwn(v, 'scope') && v.scope !== undefined && v.scope !== null) {
      ancestors.add(request);
      const sRes = readScopeRecord(v.scope, ancestors);
      ancestors.delete(request);
      if (!sRes.ok) return fail('INVALID_REQUEST', sRes.reason, '房间范围无效。');
      const sErr = verifyLiveScope(sRes.value);
      if (sErr) return sErr;
    }
    if (!isCanonicalId(v.encounterId)) return fail('INVALID_REQUEST', 'invalid_encounter_id', '遭遇编号无效。');
    if (!isCanonicalId(v.commandId)) return fail('INVALID_REQUEST', 'invalid_command_id', '指令编号无效。');
    if (typeof v.outcome !== 'string' || !VALID_SETTLE_OUTCOMES.has(v.outcome)) {
      return fail('INVALID_REQUEST', 'invalid_outcome', '战斗结算结果无效。');
    }
    ancestors.add(request);
    const defeated = readCanonicalIdList(v.defeatedIds, ancestors);
    const escaped = readCanonicalIdList(v.escapedIds, ancestors);
    const survivors = readCanonicalIdList(v.survivorIds, ancestors);
    ancestors.delete(request);
    if (!defeated.ok || !escaped.ok || !survivors.ok) {
      return fail('INVALID_REQUEST', 'invalid_id_list', '参战结算名单无效。');
    }
    let reason = null;
    if (hasOwn(v, 'reason') && v.reason !== undefined && v.reason !== null) {
      if (typeof v.reason !== 'string' || v.reason.length > MAX_TEXT_LENGTH) {
        return fail('INVALID_REQUEST', 'invalid_settlement', '结算原因无效。');
      }
      reason = v.reason;
    }
    const nowRes = readNowMs(hasOwn(v, 'nowMs') ? v.nowMs : undefined);
    if (!nowRes.ok) return fail('INVALID_REQUEST', nowRes.reason, '结算时间戳无效。');

    const payloadDigest = JSON.stringify({
      encounterId: v.encounterId,
      commandId: v.commandId,
      outcome: v.outcome,
      defeatedIds: defeated.value,
      escapedIds: escaped.value,
      survivorIds: survivors.value,
      reason,
    });
    const prevSettled = settledEncounters.get(v.encounterId);
    if (prevSettled) {
      if (prevSettled.commandId === v.commandId && prevSettled.digest === payloadDigest) {
        return Object.freeze({ ok: true, idempotent: true, settlement: prevSettled.settlement });
      }
      return fail('ALREADY_SETTLED', 'already_settled', '该遭遇已经结算，不能重复结算。');
    }
    if (!activeEncounter || activeEncounter.encounterId !== v.encounterId) {
      return fail('UNKNOWN_ENCOUNTER', 'unknown_encounter', '未找到对应的活跃遭遇。');
    }

    const rec = activeEncounter;
    if (rec.encounter && typeof rec.encounter.settle === 'function') {
      const encSettle = safeCallSync(() => rec.encounter.settle({
        commandId: v.commandId,
        outcome: v.outcome,
        defeatedIds: [...defeated.value],
        escapedIds: [...escaped.value],
        survivorIds: [...survivors.value],
        ...(reason !== null ? { reason } : null),
        nowMs: nowRes.value,
      }));
      if (!encSettle.ok || !encSettle.value || encSettle.value.ok !== true) {
        const r = encSettle.ok && encSettle.value?.reason ? encSettle.value.reason : 'encounter_settle_failed';
        return fail('SETTLE_FAILED', r, '主机遭遇结算失败。');
      }
    }

    const defeatedSet = new Set(defeated.value);
    const deadCompanions = [];
    for (const id of defeatedSet) {
      if (recruited.has(id)) {
        markCompanionDeadInternal(id, `encounter_${v.outcome}`);
        deadCompanions.push(id);
      }
    }

    let returnedTarget = false;
    activeHostiles.delete(rec.npcId);
    if (defeatedSet.has(rec.npcId)) {
      deadNpcs.add(rec.npcId);
    } else if (!rec.returnedOnce && (v.outcome === 'fled' || v.outcome === 'truce' || v.outcome === 'aborted')) {
      rec.returnedOnce = true;
      if (entityAdapter?.setFaction) {
        safeCallSync(entityAdapter.setFaction, rec.npcId, rec.origin.faction, { reason: `encounter_${v.outcome}` });
      }
      if (entityAdapter?.restoreEntity) {
        safeCallSync(entityAdapter.restoreEntity, rec.npcId, {
          origin: rec.origin,
          snapshot: rec.removedEntitySnapshot,
          reason: `encounter_${v.outcome}`,
        });
        returnedTarget = true;
      }
    }

    const settlement = makeFrozenRecord([
      ['commandId', v.commandId],
      ['deadCompanionIds', Object.freeze(deadCompanions.sort(compareCodePoint))],
      ['defeatedIds', defeated.value],
      ['encounterId', v.encounterId],
      ['escapedIds', escaped.value],
      ['npcId', rec.npcId],
      ['outcome', v.outcome],
      ['reason', reason],
      ['returnedTarget', returnedTarget],
      ['scope', scope],
      ['settledAtMs', nowRes.value],
      ['survivorIds', survivors.value],
    ]);
    rec.settled = true;
    activeEncounter = null;
    settledEncounters.set(v.encounterId, { commandId: v.commandId, digest: payloadDigest, settlement });
    return Object.freeze({ ok: true, idempotent: false, settlement });
  }

  function disconnect(request) {
    const scopeErr = verifyLiveScope();
    if (scopeErr) return scopeErr;
    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(request, 'invalid_disconnect', 16, ancestors);
    if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '断线处理参数无效。');
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_DISCONNECT_KEYS);
    if (bad) return fail('INVALID_REQUEST', bad, '断线处理包含非法字段。');
    const v = scanned.value;

    if (hasOwn(v, 'scope') && v.scope !== undefined && v.scope !== null) {
      ancestors.add(request);
      const sRes = readScopeRecord(v.scope, ancestors);
      ancestors.delete(request);
      if (!sRes.ok) return fail('INVALID_REQUEST', sRes.reason, '房间范围无效。');
      const sErr = verifyLiveScope(sRes.value);
      if (sErr) return sErr;
    }
    if (!isCanonicalId(v.peerId)) return fail('INVALID_REQUEST', 'invalid_peer_id', '连接编号无效。');
    if (hasOwn(v, 'preserveSession') && v.preserveSession !== undefined && typeof v.preserveSession !== 'boolean') {
      return fail('INVALID_REQUEST', 'invalid_disconnect', '保席标记无效。');
    }
    const preserveSession = v.preserveSession !== false;
    const nowRes = readNowMs(hasOwn(v, 'nowMs') ? v.nowMs : undefined);
    if (!nowRes.ok) return fail('INVALID_REQUEST', nowRes.reason, '时间戳无效。');

    let ttlMs = cfg.reconnectTtlMs;
    if (hasOwn(v, 'reconnectTtlMs') && v.reconnectTtlMs !== undefined) {
      if (v.reconnectTtlMs === null) ttlMs = null;
      else if (!isNonNegFinite(v.reconnectTtlMs)) return fail('INVALID_REQUEST', 'invalid_ttl', '保席时长无效。');
      else ttlMs = cleanZero(v.reconnectTtlMs);
    }

    let actorId = null;
    if (hasOwn(v, 'actorId') && v.actorId !== undefined && v.actorId !== null) {
      if (!isValidActorId(v.actorId)) return fail('INVALID_REQUEST', 'invalid_actor_id', '角色编号无效。');
      actorId = v.actorId;
    }
    const player = playersByPeer.get(v.peerId) ?? null;
    if (player) {
      if (actorId !== null && player.actorId !== actorId) {
        return fail('INVALID_OWNER', 'actor_mismatch', '断线角色与连接绑定不符。');
      }
      actorId = player.actorId;
    }
    if (actorId === null) {
      for (const rec of recruited.values()) {
        if (rec.ownerPeerId === v.peerId) {
          actorId = rec.ownerActorId;
          break;
        }
      }
    }

    if (!preserveSession) {
      if (actorId !== null && !player) {
        playersByPeer.set(v.peerId, {
          peerId: v.peerId,
          actorId,
          connected: false,
          seatedByPort: false,
        });
      }
      const cleanupErrors = [];
      const released = releaseDisconnectedPeer(v.peerId, 'owner_left', cleanupErrors);
      return Object.freeze({
        ok: true,
        peerId: v.peerId,
        actorId: released.actorId ?? actorId,
        preserved: false,
        preservedNpcIds: Object.freeze([]),
        returnedNpcIds: released.returnedNpcIds,
        skippedDeadNpcIds: released.skippedDeadNpcIds,
        ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
      });
    }

    if (reconnectVault) {
      const vaultRes = readVaultEntry(v.peerId);
      if (!vaultRes.ok) return fail('INVALID_RECONNECT_VAULT', vaultRes.reason, '无法读取重连凭据库。');
      if (reconnectVault.get && (!vaultRes.entry || vaultRes.entry.revoked)) {
        return fail('NO_RECONNECT_VAULT', 'missing_reconnect_vault', '缺少有效的重连保席凭据。');
      }
      if (vaultRes.entry?.actorId) {
        if (actorId !== null && vaultRes.entry.actorId !== actorId) {
          return fail('INVALID_OWNER', 'actor_mismatch', '重连凭据与角色不符。');
        }
        if (actorId === null) actorId = vaultRes.entry.actorId;
      }
    }

    if (actorId === null) {
      return fail('UNKNOWN_PEER', 'unknown_peer', '未找到对应的房间玩家。');
    }

    const cleanupErrors = [];
    abortPendingForActor(actorId, cleanupErrors);

    const existingPreserved = disconnectedPeers.get(v.peerId);
    const preservedNpcIds = [];
    for (const [npcId, rec] of recruited) {
      if (rec.ownerActorId === actorId && (rec.ownerPeerId === null || rec.ownerPeerId === v.peerId)) {
        if (rec.status === 'recruited' && !deadNpcs.has(npcId)) {
          rec.preserved = true;
          preservedNpcIds.push(npcId);
        }
      }
    }
    preservedNpcIds.sort(compareCodePoint);

    if (player) player.connected = false;
    const handoffRes = roster.handoff(actorId, 'npc_ai', null);
    if (handoffRes.ok) refreshRaid();
    if (activeEncounter && !activeEncounter.settled && activeEncounter.encounter?.raid?.roster) {
      activeEncounter.encounter.raid.roster.handoff(actorId, 'npc_ai', null);
      activeEncounter.encounter.raid.refresh?.();
    }

    const expiresAtMs = hasOwn(v, 'reconnectTtlMs') || !existingPreserved
      ? (ttlMs === null ? null : nowRes.value + ttlMs)
      : existingPreserved.expiresAtMs;
    const reason = hasOwn(v, 'reason') && typeof v.reason === 'string'
      ? v.reason.slice(0, MAX_TEXT_LENGTH)
      : 'disconnect';

    disconnectedPeers.set(v.peerId, {
      peerId: v.peerId,
      actorId,
      scope,
      disconnectedAtMs: existingPreserved ? existingPreserved.disconnectedAtMs : nowRes.value,
      expiresAtMs,
      reason,
      preservedNpcIds,
    });

    return Object.freeze({
      ok: true,
      peerId: v.peerId,
      actorId,
      preserved: true,
      preservedNpcIds: Object.freeze(preservedNpcIds.slice()),
      returnedNpcIds: Object.freeze([]),
      expiresAtMs,
      ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
    });
  }

  function resume(request) {
    const scopeErr = verifyLiveScope();
    if (scopeErr) return scopeErr;
    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(request, 'invalid_resume', 16, ancestors);
    if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '重连恢复参数无效。');
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_RESUME_KEYS);
    if (bad) return fail('INVALID_REQUEST', bad, '重连恢复包含非法字段。');
    const v = scanned.value;

    if (hasOwn(v, 'scope') && v.scope !== undefined && v.scope !== null) {
      ancestors.add(request);
      const sRes = readScopeRecord(v.scope, ancestors);
      ancestors.delete(request);
      if (!sRes.ok) return fail('INVALID_REQUEST', sRes.reason, '房间范围无效。');
      const sErr = verifyLiveScope(sRes.value);
      if (sErr) return sErr;
    }
    if (!isCanonicalId(v.peerId)) return fail('INVALID_REQUEST', 'invalid_peer_id', '连接编号无效。');
    const nowRes = readNowMs(hasOwn(v, 'nowMs') ? v.nowMs : undefined);
    if (!nowRes.ok) return fail('INVALID_REQUEST', nowRes.reason, '时间戳无效。');

    const preserved = disconnectedPeers.get(v.peerId);
    if (!preserved) {
      return fail('NOT_PRESERVED', 'no_preserved_session', '未找到可恢复的掉线保席记录。');
    }
    if (!scopesMatch(preserved.scope)) {
      return fail('SCOPE_MISMATCH', 'cross_room_identity', '禁止跨房间恢复保席。');
    }
    if (hasOwn(v, 'actorId') && v.actorId !== undefined && v.actorId !== null) {
      if (!isValidActorId(v.actorId)) return fail('INVALID_REQUEST', 'invalid_actor_id', '角色编号无效。');
      if (v.actorId !== preserved.actorId) {
        return fail('INVALID_OWNER', 'actor_mismatch', '重连角色身份不匹配。');
      }
    }
    let reconnectToken = null;
    if (hasOwn(v, 'reconnectToken') && v.reconnectToken !== undefined && v.reconnectToken !== null) {
      if (!isCanonicalId(v.reconnectToken)) {
        return fail('INVALID_RECONNECT_TOKEN', 'invalid_reconnect_token', '重连令牌格式无效。');
      }
      reconnectToken = v.reconnectToken;
    }

    if (reconnectVault) {
      if (reconnectVault.verify) {
        const verRes = safeCallSync(reconnectVault.verify, {
          peerId: v.peerId,
          actorId: preserved.actorId,
          reconnectToken,
          scope,
          nowMs: nowRes.value,
        });
        if (!verRes.ok || verRes.value !== true) {
          const rej = verRes.ok ? isHookRejected(verRes.value) : null;
          return fail(
            rej?.code ?? 'INVALID_RECONNECT_TOKEN',
            rej?.reason ?? 'invalid_reconnect_token',
            rej?.reasonZh ?? '重连凭据核验失败。',
          );
        }
      } else {
        const vaultRes = readVaultEntry(v.peerId);
        if (!vaultRes.ok || !vaultRes.entry || vaultRes.entry.revoked) {
          return fail('INVALID_RECONNECT_TOKEN', 'invalid_reconnect_token', '重连凭据无效或已撤销。');
        }
        const entry = vaultRes.entry;
        if (entry.actorId && entry.actorId !== preserved.actorId) {
          return fail('INVALID_OWNER', 'actor_mismatch', '重连凭据与角色不符。');
        }
        if (entry.reconnectToken !== undefined && entry.reconnectToken !== null) {
          if (typeof entry.reconnectToken !== 'string' || reconnectToken !== entry.reconnectToken) {
            return fail('INVALID_RECONNECT_TOKEN', 'invalid_reconnect_token', '重连令牌无效。');
          }
        }
        if (entry.worldId && entry.worldId !== scope.worldId) {
          return fail('SCOPE_MISMATCH', 'cross_world_identity', '重连凭据所属世界不符。');
        }
        if (entry.roomId && entry.roomId !== scope.roomId) {
          return fail('SCOPE_MISMATCH', 'cross_room_identity', '重连凭据所属房间不符。');
        }
        if (entry.epoch && entry.epoch !== scope.epoch) {
          return fail('SCOPE_MISMATCH', 'stale_epoch', '重连凭据所属房间代次已过期。');
        }
        if (entry.expiresAtMs !== null && nowRes.value > entry.expiresAtMs) {
          const released = releaseDisconnectedPeer(v.peerId, 'reconnect_timeout');
          return fail('RECONNECT_EXPIRED', 'reconnect_expired', '重连凭据已过期，同伴已归位。', {
            returnedNpcIds: released.returnedNpcIds,
            skippedDeadNpcIds: released.skippedDeadNpcIds,
          });
        }
      }
    }

    if (preserved.expiresAtMs !== null && nowRes.value > preserved.expiresAtMs) {
      const released = releaseDisconnectedPeer(v.peerId, 'reconnect_timeout');
      return fail('RECONNECT_EXPIRED', 'reconnect_expired', '重连保席已超时，同伴已归位。', {
        returnedNpcIds: released.returnedNpcIds,
        skippedDeadNpcIds: released.skippedDeadNpcIds,
      });
    }

    disconnectedPeers.delete(v.peerId);
    const player = playersByPeer.get(v.peerId);
    if (player) player.connected = true;

    const handoffRes = roster.handoff(preserved.actorId, 'human', v.peerId);
    if (handoffRes.ok) refreshRaid();
    if (activeEncounter && !activeEncounter.settled && activeEncounter.encounter?.raid?.roster) {
      activeEncounter.encounter.raid.roster.handoff(preserved.actorId, 'human', v.peerId);
      activeEncounter.encounter.raid.refresh?.();
    }

    const restoredNpcIds = [];
    const deadNpcIds = [];
    const seen = new Set(preserved.preservedNpcIds);
    for (const npcId of [...seen].sort(compareCodePoint)) {
      const rec = recruited.get(npcId);
      if (rec && rec.status === 'recruited' && !deadNpcs.has(npcId) && rec.ownerActorId === preserved.actorId) {
        rec.preserved = false;
        restoredNpcIds.push(npcId);
      } else {
        deadNpcIds.push(npcId);
      }
    }

    return Object.freeze({
      ok: true,
      peerId: v.peerId,
      actorId: preserved.actorId,
      restoredNpcIds: Object.freeze(restoredNpcIds),
      deadNpcIds: Object.freeze(deadNpcIds),
    });
  }

  function sweepExpired(request = undefined) {
    const scopeErr = verifyLiveScope();
    if (scopeErr) return scopeErr;
    let overrideNow;
    if (request !== undefined) {
      const ancestors = new WeakSet();
      const scanned = scanPlainRecord(request, 'invalid_request', 8, ancestors);
      if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '清理参数无效。');
      const bad = checkAllowedKeys(scanned.keys, ALLOWED_SWEEP_KEYS);
      if (bad) return fail('INVALID_REQUEST', bad, '清理参数包含非法字段。');
      const v = scanned.value;
      if (hasOwn(v, 'scope') && v.scope !== undefined && v.scope !== null) {
        ancestors.add(request);
        const sRes = readScopeRecord(v.scope, ancestors);
        ancestors.delete(request);
        if (!sRes.ok) return fail('INVALID_REQUEST', sRes.reason, '房间范围无效。');
        const sErr = verifyLiveScope(sRes.value);
        if (sErr) return sErr;
      }
      if (hasOwn(v, 'nowMs')) overrideNow = v.nowMs;
    }
    const nowRes = readNowMs(overrideNow);
    if (!nowRes.ok) return fail('INVALID_REQUEST', nowRes.reason, '时间戳无效。');
    const nowMs = nowRes.value;

    const expiredPeerIds = [];
    for (const [peerId, dp] of disconnectedPeers) {
      if (dp.expiresAtMs !== null && nowMs > dp.expiresAtMs) expiredPeerIds.push(peerId);
    }
    expiredPeerIds.sort(compareCodePoint);
    const returnedNpcIds = [];
    const skippedDeadNpcIds = [];
    const cleanupErrors = [];
    for (let i = 0; i < expiredPeerIds.length; i += 1) {
      const released = releaseDisconnectedPeer(expiredPeerIds[i], 'reconnect_timeout', cleanupErrors);
      for (let j = 0; j < released.returnedNpcIds.length; j += 1) returnedNpcIds.push(released.returnedNpcIds[j]);
      for (let j = 0; j < released.skippedDeadNpcIds.length; j += 1) skippedDeadNpcIds.push(released.skippedDeadNpcIds[j]);
    }
    return Object.freeze({
      ok: true,
      expiredPeerIds: Object.freeze(expiredPeerIds),
      returnedNpcIds: Object.freeze(returnedNpcIds),
      skippedDeadNpcIds: Object.freeze(skippedDeadNpcIds),
      ...(cleanupErrors.length ? { cleanupErrors: Object.freeze(cleanupErrors) } : null),
    });
  }

  function removePlayer(request) {
    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(request, 'invalid_request', 8, ancestors);
    if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '移除玩家参数无效。');
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_REMOVE_PLAYER_KEYS);
    if (bad) return fail('INVALID_REQUEST', bad, '移除玩家包含非法字段。');
    return disconnect({ ...scanned.value, preserveSession: false });
  }

  function markCompanionDead(request) {
    const scopeErr = verifyLiveScope();
    if (scopeErr) return scopeErr;
    const ancestors = new WeakSet();
    const scanned = scanPlainRecord(request, 'invalid_request', 8, ancestors);
    if (!scanned.ok) return fail('INVALID_REQUEST', scanned.reason, '阵亡标记参数无效。');
    const bad = checkAllowedKeys(scanned.keys, ALLOWED_MARK_DEAD_KEYS);
    if (bad) return fail('INVALID_REQUEST', bad, '阵亡标记包含非法字段。');
    const v = scanned.value;
    if (hasOwn(v, 'scope') && v.scope !== undefined && v.scope !== null) {
      ancestors.add(request);
      const sRes = readScopeRecord(v.scope, ancestors);
      ancestors.delete(request);
      if (!sRes.ok) return fail('INVALID_REQUEST', sRes.reason, '房间范围无效。');
      const sErr = verifyLiveScope(sRes.value);
      if (sErr) return sErr;
    }
    if (!isValidNpcId(v.npcId)) return fail('INVALID_TARGET', 'invalid_npc_id', '目标居民编号无效。');
    const reason = hasOwn(v, 'reason') && typeof v.reason === 'string'
      ? v.reason.slice(0, MAX_TEXT_LENGTH)
      : 'defeated';
    const pending = pendingByNpc.get(v.npcId);
    if (pending) pending.forceAbort();
    const out = markCompanionDeadInternal(v.npcId, reason);
    return Object.freeze({ ok: true, npcId: v.npcId, status: 'dead', ...out });
  }

  function getRecruited(npcId) {
    if (disposed || verifyLiveScope() !== null) return null;
    if (!isValidNpcId(npcId)) return null;
    const rec = recruited.get(npcId);
    if (!rec || !scopesMatch(rec.scope)) return null;
    return makeFrozenRecord([
      ['domainId', rec.origin.domainId],
      ['floorId', rec.origin.floorId],
      ['ownerActorId', rec.ownerActorId],
      ['position', rec.origin.position],
      ['status', rec.status],
    ]);
  }

  function getRaidCompanions() {
    if (disposed || verifyLiveScope() !== null) return Object.freeze([]);
    const out = [];
    const sortedIds = [...recruited.keys()].sort(compareCodePoint);
    for (let i = 0; i < sortedIds.length; i += 1) {
      const rec = recruited.get(sortedIds[i]);
      if (!rec || rec.status !== 'recruited' || deadNpcs.has(rec.npcId) || !scopesMatch(rec.scope)) continue;
      out.push(buildCompanionCombatUnit(rec));
    }
    return Object.freeze(out);
  }

  function getCapacity() {
    const scopeErr = verifyLiveScope();
    if (scopeErr) return scopeErr;
    const known = snapshotKnownPlayers();
    if (!known.ok) return fail('INVALID_REQUEST', known.reason, '无法读取容量统计。');
    return makeFrozenRecord([
      ...Object.entries(computeCapacity(known)),
      ['ok', true],
    ]);
  }

  function dispose() {
    if (disposed) return Object.freeze({ ok: true, disposed: true });
    disposed = true;
    const cleanupErrors = [];

    const pending = [...pendingTxs];
    for (let i = pending.length - 1; i >= 0; i -= 1) {
      const errs = pending[i].forceAbort();
      for (let j = 0; j < errs.length; j += 1) cleanupErrors.push(errs[j]);
    }
    pendingTxs.clear();
    pendingByNpc.clear();
    pendingCommands.clear();
    pendingFightTx = null;

    if (activeEncounter) {
      if (activeEncounter.owned && activeEncounter.encounter && typeof activeEncounter.encounter.dispose === 'function') {
        const dRes = safeCallSync(() => activeEncounter.encounter.dispose());
        if (!dRes.ok) cleanupErrors.push(`encounter_dispose_failed:${dRes.error}`);
      }
      activeEncounter = null;
    }

    const sortedNpcIds = [...recruited.keys()].sort(compareCodePoint);
    for (let i = 0; i < sortedNpcIds.length; i += 1) {
      returnCompanionOnce(sortedNpcIds[i], 'room_disposed', cleanupErrors);
    }
    recruited.clear();

    for (const player of playersByPeer.values()) {
      if (player.seatedByPort) {
        roster.leave(player.actorId);
      }
    }
    refreshRaid();
    playersByPeer.clear();
    peerByActor.clear();
    disconnectedPeers.clear();
    activeHostiles.clear();
    committedCommands.clear();
    settledEncounters.clear();
    deadNpcs.clear();

    if (hooks.onDispose) {
      const dRes = safeCallSync(hooks.onDispose);
      if (!dRes.ok) cleanupErrors.push(`on_dispose_failed:${dRes.error}`);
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

  return makeFrozenRecord([
    ['disconnect', disconnect],
    ['dispose', dispose],
    ['getCapacity', getCapacity],
    ['getRaidCompanions', getRaidCompanions],
    ['getRecruited', getRecruited],
    ['markCompanionDead', markCompanionDead],
    ['prepareFight', prepareFight],
    ['prepareLeave', prepareLeave],
    ['prepareRecruit', prepareRecruit],
    ['registerPlayer', registerPlayer],
    ['removePlayer', removePlayer],
    ['resume', resume],
    ['settleFight', settleFight],
    ['sweepExpired', sweepExpired],
  ]);
}
