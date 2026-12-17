/**
 * @file src/network/routes/ResidentProtocol.js
 * Canonical wire protocol contract for host-authoritative multiplayer resident
 * interactions and read-only public resident projections (Turn 23 WP-23B,
 * `docs/TURN23_WORLD_MODEL_PLAN.md` sections 3.1 and 3.3).
 *
 * Reuses existing wire envelopes (`COMMAND_SUBMIT` / `COMMAND_RESULT` with
 * `session.submitCommand('resident/interact', intent, options)`, `PEER_SYNC_FRAME`,
 * and existing reconnect/catch-up bundles) plus `protocolCapabilities.supportedFeatureIds`
 * without altering any frozen file in `src/contracts/**`.
 *
 * Guarantees:
 * - Zero mutable module state, zero timers, zero randomness, zero DOM/Three.js
 *   or Node-only dependencies, and zero static circular imports.
 * - Own enumerable data descriptors only (never invokes getters or reads
 *   inherited properties); rejects custom prototypes, symbol keys, non-enumerable
 *   properties, dangerous keys (`__proto__`, `constructor`, `prototype`), cycles,
 *   sparse or expando arrays, explicit `undefined`, implicit numeric coercions,
 *   lone surrogates, control characters, unknown fields, and unsupported versions.
 * - Never mutates caller-supplied objects; every returned payload is freshly
 *   constructed with canonical sorted key order and deeply frozen.
 * - Intents are flat and strictly forbid client-supplied identities, envelope
 *   metadata, settlement amounts (price, hit, damage, affinity, quest result,
 *   profession, drops, AI text, authority flags), and projection snapshots.
 * - `readResidentIntent` returns a deterministic 64-char SHA-256 `digest`
 *   computed from the canonical intent payload via `computeCanonicalStateHash`.
 * - Pages returned by `readResidentPage` are syntactically canonical wire
 *   projections only, never authoritative world facts; callers must still verify
 *   peer admission/agreement (`RESIDENT_FEATURE`), expected `scope`, continuity
 *   or full snapshot chunk reassembly, and consistency `digest` before atomically
 *   swapping the client's read-only view.
 *
 * Built-in wire ceilings (aligned with `RegionDeltaStore.maxFrameBytes = 65536`
 * and `RoomCapabilities` ID bounds):
 * - `maxRows`: 256 per page
 * - `maxRemoved`: 256 per page
 * - `maxBytes`: 65536 UTF-8 bytes of canonical JSON per page
 * - `maxChunks`: 64 chunks per split snapshot
 * - `MAX_TRADE_QUANTITY`: 9999 (must be `1` when `instanceId` is present)
 * - `MAX_INTENT_BYTES`: 4096 UTF-8 bytes of canonical JSON per intent
 *
 * Planned downstream consumers:
 * - `RESIDENT_FEATURE`: `WP-23T` (`RoomCapabilities` / `ResidentAdmission`),
 *   `WP-23AV` (`HostAuthoritativeSession`), `WP-23AW` (`RoomResidentBinding`).
 * - `readResidentIntent`: `WP-23AI` (`RoomResidents`), `WP-23AW` (`RoomResidentBinding`).
 * - `readResidentPage`: `WP-23U` (`ResidentStream`), `WP-23AV` (`HostAuthoritativeSession`),
 *   `WP-23AW` (`RoomResidentBinding`).
 */

import { parseIdentityId } from '../../core/IdentityIds.js';
import { computeCanonicalStateHash, sha256HexIsomorphic } from '../WireProtocol.js';

/**
 * Capability feature identifier advertised in
 * `protocolCapabilities.supportedFeatureIds` when resident actions are enabled.
 */
export const RESIDENT_FEATURE = 'resident_actions_v1';

const RESIDENT_PROTOCOL_VERSION = 1;
const MAX_ID_LENGTH = 256;
const MAX_REGION_ID_LENGTH = 128;
const MAX_INTENT_KEYS = 16;
const MAX_PAGE_KEYS = 24;
const MAX_ROW_KEYS = 24;
const MAX_INTENT_BYTES = 4096;
const MAX_TRADE_QUANTITY = 9999;
const MAX_COORD_M = 1e7;

const DEFAULT_PAGE_LIMITS = Object.freeze({
  maxRows: 256,
  maxRemoved: 256,
  maxBytes: 65536,
  maxChunks: 64,
});

const PAGE_LIMIT_KEYS = ['maxRows', 'maxRemoved', 'maxBytes', 'maxChunks'];
const PAGE_LIMIT_KEY_SET = new Set(PAGE_LIMIT_KEYS);

const HEX64_RE = /^[0-9a-f]{64}$/;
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
const FORBIDDEN_ITEM_IDENTITY_KINDS = new Set([
  'profile',
  'passport',
  'peer',
  'world',
  'room',
  'actor',
  'instance',
]);

const VALID_VERBS = new Set(['talk', 'trade', 'recruit', 'leave', 'fight']);
const VALID_TRADE_ACTIONS = new Set(['quote', 'accept']);
const VALID_TRADE_SIDES = new Set(['buy', 'sell']);
const VALID_PAGE_KINDS = new Set(['snapshot', 'delta']);

// Aligned with `LivingNpcActor.js` / `LivingNpcEngine.js` and room runtime states.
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

// Aligned with `LivingNpcActor.js` `VALID_STANCES` (observable stance, no affinity counter).
const VALID_STANCES = new Set([
  'NEUTRAL',
  'HOSTILE',
  'WARY',
  'FLEE',
  'SURRENDERED',
  'ALLY',
  'FRIENDLY',
]);

const BASE_INTENT_KEYS = ['v', 'npcId', 'verb', 'expectedRevision'];
const ALL_INTENT_KEYS = new Set([
  ...BASE_INTENT_KEYS,
  'optionId',
  'action',
  'itemId',
  'instanceId',
  'side',
  'quantity',
  'quoteId',
]);

const TALK_INTENT_KEYS = new Set([...BASE_INTENT_KEYS, 'optionId']);
const BARE_INTENT_KEYS = new Set(BASE_INTENT_KEYS);
const TRADE_QUOTE_KEYS = new Set([
  ...BASE_INTENT_KEYS,
  'action',
  'itemId',
  'instanceId',
  'side',
  'quantity',
]);
const TRADE_ACCEPT_KEYS = new Set([...BASE_INTENT_KEYS, 'action', 'quoteId']);

const FORBIDDEN_IDENTITY_KEYS = new Set([
  'actorId',
  'peerId',
  'clientId',
  'senderId',
  'passportId',
  'passport',
  'profileId',
  'accountId',
  'userId',
  'ownerId',
  'sessionId',
  'worldId',
  'roomId',
  'epoch',
  'commandId',
  'clientSeq',
  'sequence',
  'buyerId',
  'sellerId',
  'merchantId',
  'recipientId',
  'recipientActorId',
  'fromActorId',
  'toActorId',
  'sourceId',
  'companionId',
  'joinedBy',
  'partyId',
  'squadId',
  'subscriptionId',
  'token',
  'authToken',
  'sessionToken',
  'accessToken',
  'refreshToken',
  'credentials',
  'credential',
  'signature',
]);

const FORBIDDEN_SETTLEMENT_KEYS = new Set([
  'price',
  'priceCp',
  'priceGp',
  'unitPrice',
  'unitPriceCp',
  'unitPriceGp',
  'totalPrice',
  'totalCost',
  'totalCostCp',
  'cost',
  'amount',
  'currency',
  'gold',
  'money',
  'balance',
  'balanceCp',
  'cp',
  'gp',
  'hit',
  'hits',
  'damage',
  'heal',
  'hp',
  'maxHp',
  'critical',
  'crit',
  'attackRoll',
  'damageRoll',
  'skillId',
  'weaponId',
  'targetIds',
  'targetPoint',
  'outcome',
  'result',
  'affinity',
  'disposition',
  'trust',
  'bond',
  'friendship',
  'stance',
  'relationship',
  'relationships',
  'faction',
  'factionId',
  'quest',
  'questId',
  'questResult',
  'questState',
  'reward',
  'rewards',
  'xp',
  'level',
  'profession',
  'professionId',
  'subclass',
  'role',
  'squadIndex',
  'seat',
  'slot',
  'drop',
  'drops',
  'loot',
  'items',
  'inventory',
  'offer',
  'offers',
  'quote',
  'quotes',
  'expiresAt',
  'expiresAtSec',
  'issuedAtMs',
  'aiText',
  'text',
  'lineZh',
  'line',
  'dialogue',
  'message',
  'prompt',
  'reply',
  'knownMaterials',
  'authorized',
  'authoritative',
  'authority',
  'approved',
  'verified',
  'trusted',
  'isHost',
  'admin',
  'grant',
  'allow',
  'bypass',
  'ok',
  'projection',
  'snapshot',
  'page',
  'row',
  'rows',
  'state',
  'status',
  'position',
  'actions',
  'revision',
  'digest',
  'fact',
  'facts',
  'events',
  'receipt',
  'receipts',
  'worldEffects',
  'worldEffectsView',
  'statusRows',
  'worldFacts',
]);

const PAGE_REQUIRED_KEYS = ['v', 'scope', 'kind', 'base', 'revision', 'tick', 'rows', 'removed'];
const ALL_PAGE_KEYS = new Set([
  ...PAGE_REQUIRED_KEYS,
  'digest',
  'chunk',
  'baseDigest',
  'hasMore',
]);

const SCOPE_REQUIRED_KEYS = ['worldId', 'roomId', 'epoch', 'regionKey'];
const SCOPE_KEY_SET = new Set(SCOPE_REQUIRED_KEYS);
const SCOPE_FORBIDDEN_IDENTITY_KEYS = new Set([
  'actorId',
  'peerId',
  'clientId',
  'senderId',
  'passportId',
  'passport',
  'profileId',
  'accountId',
  'userId',
  'ownerId',
  'subscriptionId',
  'token',
  'authToken',
  'sessionToken',
  'credentials',
]);

const REGION_KEY_REQUIRED_KEYS = ['worldId', 'domainId', 'floorId', 'regionId'];
const REGION_KEY_SET = new Set(REGION_KEY_REQUIRED_KEYS);

const CHUNK_REQUIRED_KEYS = ['index', 'total'];
const CHUNK_KEY_SET = new Set(CHUNK_REQUIRED_KEYS);

const POSITION_REQUIRED_KEYS = ['x', 'y', 'z'];
const POSITION_KEY_SET = new Set(POSITION_REQUIRED_KEYS);

const ROW_REQUIRED_KEYS = ['npcId', 'status', 'position', 'actions', 'revision'];
const ALL_ROW_KEYS = new Set([...ROW_REQUIRED_KEYS, 'stance', 'animState']);

const FORBIDDEN_PAGE_PRIVATE_KEYS = new Set([
  'private',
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
  'secret',
  'secrets',
  'receipt',
  'receipts',
  'quote',
  'quotes',
  'events',
  'facts',
  'worldFacts',
  'worldEffects',
  'worldEffectsView',
  'statusRows',
  'authoritative',
  'trusted',
  'verified',
  'ok',
  'state',
  'memory',
  'memories',
  'log',
  'logs',
  'journal',
  'history',
  'regionPatches',
  'serverRevision',
]);

const FORBIDDEN_ROW_PRIVATE_KEYS = new Set([
  'passport',
  'passportId',
  'profileId',
  'peerId',
  'actorId',
  'clientId',
  'senderId',
  'accountId',
  'userId',
  'ownerId',
  'joinedBy',
  'affinity',
  'relationship',
  'relationships',
  'hiddenRelationship',
  'hiddenRelationships',
  'bond',
  'trust',
  'disposition',
  'friendship',
  'gifts',
  'giftCount',
  'inventory',
  'items',
  'stock',
  'offer',
  'offers',
  'quote',
  'quotes',
  'price',
  'priceCp',
  'memory',
  'memories',
  'facts',
  'knownFacts',
  'rumors',
  'hearsay',
  'log',
  'logs',
  'journal',
  'history',
  'reports',
  'cases',
  'bounties',
  'witness',
  'secret',
  'secrets',
  'private',
  'privateStash',
  'hiddenFortune',
  'rawSeed',
  'worldSeed',
  'token',
  'authToken',
  'sessionToken',
  'credentials',
  'dialogue',
  'aiText',
  'prompt',
  'authoritative',
  'trusted',
  'verified',
]);

const UTF8_ENCODER = new TextEncoder();
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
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

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

function isNonNegativeSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isPositiveSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function isFiniteCoord(value) {
  return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= MAX_COORD_M;
}

function isWellFormedString(value) {
  return typeof value.isWellFormed !== 'function' || value.isWellFormed();
}

function hasAnyPrefix(value, prefixes) {
  for (let i = 0; i < prefixes.length; i += 1) {
    if (value.startsWith(prefixes[i])) return true;
  }
  return false;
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

function isValidRegionId(value) {
  return isCanonicalId(value, MAX_REGION_ID_LENGTH) && !value.includes('::') && !value.includes('|');
}

function isValidNpcId(value) {
  if (!isCanonicalId(value)) return false;
  if (hasAnyPrefix(value, RESERVED_ACTOR_PREFIXES)) return false;
  if (hasAnyPrefix(value, FORBIDDEN_IDENTITY_PREFIXES)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || !FORBIDDEN_NPC_IDENTITY_KINDS.has(parsed.kind);
}

function isValidItemId(value) {
  if (!isCanonicalId(value)) return false;
  if (hasAnyPrefix(value, RESERVED_ACTOR_PREFIXES)) return false;
  if (hasAnyPrefix(value, FORBIDDEN_IDENTITY_PREFIXES)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || !FORBIDDEN_ITEM_IDENTITY_KINDS.has(parsed.kind);
}

function isValidInstanceId(value) {
  if (!isCanonicalId(value)) return false;
  if (hasAnyPrefix(value, RESERVED_ACTOR_PREFIXES)) return false;
  if (hasAnyPrefix(value, FORBIDDEN_IDENTITY_PREFIXES)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'instance';
}

function isHex64(value) {
  return typeof value === 'string' && HEX64_RE.test(value);
}

function scanRecord(value, invalidReason, maxKeys, ancestors) {
  if (value !== null && typeof value === 'object' && ancestors.has(value)) {
    return fail('cyclic_input');
  }
  if (!isPlainRecord(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return fail('object_too_large');
  const out = Object.create(null);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc) return fail(invalidReason);
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    out[key] = desc.value;
  }
  return { ok: true, value: out, keys };
}

function readDenseArray(value, maxLen, invalidReason, tooLongReason, ancestors) {
  if (value !== null && typeof value === 'object' && ancestors.has(value)) {
    return fail('cyclic_input');
  }
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    return fail(invalidReason);
  }
  if (value.length > maxLen) return fail(tooLongReason);
  const ownKeys = Reflect.ownKeys(value);
  for (let i = 0; i < ownKeys.length; i += 1) {
    const key = ownKeys[i];
    if (typeof key !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
  }
  const out = new Array(value.length);
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc) return fail('sparse_array');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    out[i] = desc.value;
  }
  if (ownKeys.length !== value.length + 1) return fail(invalidReason);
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

function checkAllowedKeys(keys, allowedSet, classifyUnknown) {
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!allowedSet.has(key)) {
      return fail(classifyUnknown(key));
    }
  }
  return null;
}

function checkRequiredKeys(rec, requiredKeys) {
  for (let i = 0; i < requiredKeys.length; i += 1) {
    if (!hasOwn(rec, requiredKeys[i])) return fail('missing_field');
  }
  return null;
}

function resolvePageLimits(options) {
  if (options === undefined) return { ok: true, value: DEFAULT_PAGE_LIMITS };
  const scanned = scanRecord(options, 'invalid_limits', PAGE_LIMIT_KEYS.length, new WeakSet());
  if (!scanned.ok) return scanned;
  const badKey = checkAllowedKeys(scanned.keys, PAGE_LIMIT_KEY_SET, () => 'invalid_limits');
  if (badKey) return badKey;
  const rec = scanned.value;
  const resolved = {
    maxRows: DEFAULT_PAGE_LIMITS.maxRows,
    maxRemoved: DEFAULT_PAGE_LIMITS.maxRemoved,
    maxBytes: DEFAULT_PAGE_LIMITS.maxBytes,
    maxChunks: DEFAULT_PAGE_LIMITS.maxChunks,
  };
  for (let i = 0; i < PAGE_LIMIT_KEYS.length; i += 1) {
    const key = PAGE_LIMIT_KEYS[i];
    if (!hasOwn(rec, key)) continue;
    const rawVal = rec[key];
    if (!isPositiveSafeInt(rawVal)) return fail('invalid_limits');
    if (rawVal > DEFAULT_PAGE_LIMITS[key]) return fail('limit_exceeds_budget');
    resolved[key] = rawVal;
  }
  return { ok: true, value: resolved };
}

function readRegionKey(raw, expectedWorldId, ancestors) {
  const scanned = scanRecord(raw, 'invalid_region_key', REGION_KEY_REQUIRED_KEYS.length + 8, ancestors);
  if (!scanned.ok) return scanned;
  const badKey = checkAllowedKeys(scanned.keys, REGION_KEY_SET, (key) =>
    SCOPE_FORBIDDEN_IDENTITY_KEYS.has(key) ? 'forbidden_identity_field' : 'unknown_field'
  );
  if (badKey) return badKey;
  const rec = scanned.value;
  const missing = checkRequiredKeys(rec, REGION_KEY_REQUIRED_KEYS);
  if (missing) return missing;
  if (!isValidWorldId(rec.worldId)) return fail('invalid_world_id');
  if (rec.worldId !== expectedWorldId) return fail('cross_world_region');
  if (!isNonNegativeSafeInt(rec.domainId)) return fail('invalid_domain_id');
  if (!isSafeInt(rec.floorId)) return fail('invalid_floor_id');
  if (!isValidRegionId(rec.regionId)) return fail('invalid_region_id');
  return {
    ok: true,
    value: makeFrozenRecord([
      ['domainId', cleanZero(rec.domainId)],
      ['floorId', cleanZero(rec.floorId)],
      ['regionId', rec.regionId],
      ['worldId', rec.worldId],
    ]),
  };
}

function readScope(raw, ancestors) {
  const scanned = scanRecord(raw, 'invalid_scope', SCOPE_REQUIRED_KEYS.length + 8, ancestors);
  if (!scanned.ok) return scanned;
  const badKey = checkAllowedKeys(scanned.keys, SCOPE_KEY_SET, (key) =>
    SCOPE_FORBIDDEN_IDENTITY_KEYS.has(key) ? 'forbidden_identity_field' : 'unknown_field'
  );
  if (badKey) return badKey;
  const rec = scanned.value;
  const missing = checkRequiredKeys(rec, SCOPE_REQUIRED_KEYS);
  if (missing) return missing;
  if (!isValidWorldId(rec.worldId)) return fail('invalid_world_id');
  if (!isValidRoomId(rec.roomId)) return fail('invalid_room_id');
  if (!isCanonicalId(rec.epoch)) return fail('invalid_epoch');
  ancestors.add(raw);
  try {
    const regionRes = readRegionKey(rec.regionKey, rec.worldId, ancestors);
    if (!regionRes.ok) return regionRes;
    return {
      ok: true,
      value: makeFrozenRecord([
        ['epoch', rec.epoch],
        ['regionKey', regionRes.value],
        ['roomId', rec.roomId],
        ['worldId', rec.worldId],
      ]),
    };
  } finally {
    ancestors.delete(raw);
  }
}

function readChunk(raw, maxChunks, ancestors) {
  const scanned = scanRecord(raw, 'invalid_chunk', CHUNK_REQUIRED_KEYS.length + 4, ancestors);
  if (!scanned.ok) return scanned;
  const badKey = checkAllowedKeys(scanned.keys, CHUNK_KEY_SET, () => 'unknown_field');
  if (badKey) return badKey;
  const rec = scanned.value;
  const missing = checkRequiredKeys(rec, CHUNK_REQUIRED_KEYS);
  if (missing) return missing;
  if (!isPositiveSafeInt(rec.total)) return fail('invalid_chunk');
  if (rec.total > maxChunks) return fail('too_many_chunks');
  if (!isNonNegativeSafeInt(rec.index) || rec.index >= rec.total) return fail('invalid_chunk');
  return {
    ok: true,
    value: makeFrozenRecord([
      ['index', cleanZero(rec.index)],
      ['total', rec.total],
    ]),
  };
}

function readPosition(raw, ancestors) {
  const scanned = scanRecord(raw, 'invalid_position', POSITION_REQUIRED_KEYS.length + 4, ancestors);
  if (!scanned.ok) return scanned;
  const badKey = checkAllowedKeys(scanned.keys, POSITION_KEY_SET, () => 'unknown_field');
  if (badKey) return badKey;
  const rec = scanned.value;
  const missing = checkRequiredKeys(rec, POSITION_REQUIRED_KEYS);
  if (missing) return missing;
  if (!isFiniteCoord(rec.x) || !isFiniteCoord(rec.y) || !isFiniteCoord(rec.z)) {
    return fail('invalid_position');
  }
  return {
    ok: true,
    value: makeFrozenRecord([
      ['x', cleanZero(rec.x)],
      ['y', cleanZero(rec.y)],
      ['z', cleanZero(rec.z)],
    ]),
  };
}

function readActions(raw, ancestors) {
  const arr = readDenseArray(raw, VALID_VERBS.size, 'invalid_actions', 'too_many_actions', ancestors);
  if (!arr.ok) return arr;
  const items = arr.value;
  const seen = new Set();
  const out = new Array(items.length);
  for (let i = 0; i < items.length; i += 1) {
    const verb = items[i];
    if (typeof verb !== 'string' || !VALID_VERBS.has(verb)) return fail('invalid_action');
    if (seen.has(verb)) return fail('duplicate_action');
    if (i > 0 && compareCodePoint(out[i - 1], verb) > 0) return fail('unsorted_actions');
    seen.add(verb);
    out[i] = verb;
  }
  return { ok: true, value: Object.freeze(out) };
}

function readPublicRow(raw, ancestors) {
  const scanned = scanRecord(raw, 'invalid_row', MAX_ROW_KEYS, ancestors);
  if (!scanned.ok) return scanned;
  const badKey = checkAllowedKeys(scanned.keys, ALL_ROW_KEYS, (key) =>
    FORBIDDEN_ROW_PRIVATE_KEYS.has(key) ? 'forbidden_private_field' : 'unknown_field'
  );
  if (badKey) return badKey;
  const rec = scanned.value;
  const missing = checkRequiredKeys(rec, ROW_REQUIRED_KEYS);
  if (missing) return missing;
  if (!isValidNpcId(rec.npcId)) return fail('invalid_npc_id');
  if (typeof rec.status !== 'string' || !VALID_RESIDENT_STATUSES.has(rec.status)) {
    return fail('invalid_status');
  }
  if (!isNonNegativeSafeInt(rec.revision)) return fail('invalid_row_revision');

  let stance;
  const hasStance = hasOwn(rec, 'stance');
  if (hasStance) {
    if (typeof rec.stance !== 'string' || !VALID_STANCES.has(rec.stance)) {
      return fail('invalid_stance');
    }
    stance = rec.stance;
  }

  let animState;
  const hasAnimState = hasOwn(rec, 'animState');
  if (hasAnimState) {
    if (typeof rec.animState !== 'string' || !ANIM_STATE_RE.test(rec.animState)) {
      return fail('invalid_anim_state');
    }
    animState = rec.animState;
  }

  ancestors.add(raw);
  try {
    const posRes = readPosition(rec.position, ancestors);
    if (!posRes.ok) return posRes;
    const actionsRes = readActions(rec.actions, ancestors);
    if (!actionsRes.ok) return actionsRes;
    const entries = [
      ['actions', actionsRes.value],
      ['npcId', rec.npcId],
      ['position', posRes.value],
      ['revision', cleanZero(rec.revision)],
      ['status', rec.status],
    ];
    if (hasAnimState) entries.push(['animState', animState]);
    if (hasStance) entries.push(['stance', stance]);
    return { ok: true, value: makeFrozenRecord(entries) };
  } finally {
    ancestors.delete(raw);
  }
}

/**
 * Validates and canonicalizes a `resident/interact` command payload.
 *
 * Canonical `intent` shapes (all keys sorted, deeply frozen, no nested objects):
 * - `talk`: `{ expectedRevision, npcId, optionId?, v: 1, verb: 'talk' }`
 * - `recruit`: `{ expectedRevision, npcId, v: 1, verb: 'recruit' }`
 * - `leave`: `{ expectedRevision, npcId, v: 1, verb: 'leave' }`
 * - `fight`: `{ expectedRevision, npcId, v: 1, verb: 'fight' }`
 * - `trade` (quote): `{ action: 'quote', expectedRevision, instanceId?, itemId, npcId, quantity, side, v: 1, verb: 'trade' }`
 * - `trade` (accept): `{ action: 'accept', expectedRevision, npcId, quoteId, v: 1, verb: 'trade' }`
 *
 * Note: `quantity` is a safe integer in `[1, 9999]`, and MUST be `1` when
 * `instanceId` is present (unique item instance).
 *
 * @param {unknown} raw
 * @returns {Readonly<{ ok: true, intent: Readonly<object>, digest: string }> | Readonly<{ ok: false, reason: string }>}
 */
export function readResidentIntent(raw) {
  const ancestors = new WeakSet();
  const scanned = scanRecord(raw, 'invalid_intent', MAX_INTENT_KEYS, ancestors);
  if (!scanned.ok) return scanned;

  const badKey = checkAllowedKeys(scanned.keys, ALL_INTENT_KEYS, (key) => {
    if (FORBIDDEN_IDENTITY_KEYS.has(key)) return 'forbidden_identity_field';
    if (FORBIDDEN_SETTLEMENT_KEYS.has(key)) return 'forbidden_settlement_field';
    return 'unknown_field';
  });
  if (badKey) return badKey;

  const rec = scanned.value;
  const missing = checkRequiredKeys(rec, BASE_INTENT_KEYS);
  if (missing) return missing;

  if (typeof rec.v !== 'number' || rec.v !== RESIDENT_PROTOCOL_VERSION) {
    return fail('unsupported_version');
  }
  if (!isValidNpcId(rec.npcId)) return fail('invalid_npc_id');
  if (typeof rec.verb !== 'string' || !VALID_VERBS.has(rec.verb)) {
    return fail('invalid_verb');
  }
  if (!isNonNegativeSafeInt(rec.expectedRevision)) {
    return fail('invalid_expected_revision');
  }

  const entries = [
    ['expectedRevision', cleanZero(rec.expectedRevision)],
    ['npcId', rec.npcId],
    ['v', RESIDENT_PROTOCOL_VERSION],
    ['verb', rec.verb],
  ];

  if (rec.verb === 'talk') {
    const comboErr = checkAllowedKeys(scanned.keys, TALK_INTENT_KEYS, () => 'invalid_verb_fields');
    if (comboErr) return comboErr;
    if (hasOwn(rec, 'optionId')) {
      if (!isCanonicalId(rec.optionId)) return fail('invalid_option_id');
      entries.push(['optionId', rec.optionId]);
    }
  } else if (rec.verb === 'trade') {
    if (!hasOwn(rec, 'action') || typeof rec.action !== 'string' || !VALID_TRADE_ACTIONS.has(rec.action)) {
      return fail('invalid_trade_action');
    }
    if (rec.action === 'quote') {
      const comboErr = checkAllowedKeys(scanned.keys, TRADE_QUOTE_KEYS, () => 'invalid_verb_fields');
      if (comboErr) return comboErr;
      if (!hasOwn(rec, 'itemId') || !hasOwn(rec, 'side') || !hasOwn(rec, 'quantity')) {
        return fail('missing_field');
      }
      if (!isValidItemId(rec.itemId)) return fail('invalid_item_id');
      if (typeof rec.side !== 'string' || !VALID_TRADE_SIDES.has(rec.side)) {
        return fail('invalid_trade_side');
      }
      if (!isPositiveSafeInt(rec.quantity) || rec.quantity > MAX_TRADE_QUANTITY) {
        return fail('invalid_quantity');
      }
      const hasInstance = hasOwn(rec, 'instanceId');
      if (hasInstance) {
        if (!isValidInstanceId(rec.instanceId)) return fail('invalid_instance_id');
        if (rec.quantity !== 1) return fail('invalid_quantity');
        entries.push(['instanceId', rec.instanceId]);
      }
      entries.push(['action', 'quote'], ['itemId', rec.itemId], ['quantity', rec.quantity], ['side', rec.side]);
    } else {
      const comboErr = checkAllowedKeys(scanned.keys, TRADE_ACCEPT_KEYS, () => 'invalid_verb_fields');
      if (comboErr) return comboErr;
      if (!hasOwn(rec, 'quoteId')) return fail('missing_field');
      if (!isCanonicalId(rec.quoteId)) return fail('invalid_quote_id');
      entries.push(['action', 'accept'], ['quoteId', rec.quoteId]);
    }
  } else {
    const comboErr = checkAllowedKeys(scanned.keys, BARE_INTENT_KEYS, () => 'invalid_verb_fields');
    if (comboErr) return comboErr;
  }

  const intent = makeFrozenRecord(entries);
  const encoded = JSON.stringify(intent);
  if (utf8ByteLength(encoded) > MAX_INTENT_BYTES) {
    return fail('intent_too_large');
  }
  const digest = computeCanonicalStateHash(intent);
  return Object.freeze({ ok: true, intent, digest });
}

/**
 * Validates and canonicalizes a public resident projection page (`snapshot` or
 * `delta`). The returned `page` is a syntactically valid wire projection only,
 * NOT an authoritative world fact.
 *
 * Canonical `page` shape:
 * - Required: `{ v: 1, scope: { worldId, roomId, epoch, regionKey: { worldId, domainId, floorId, regionId } }, kind, base, revision, tick, rows, removed }`
 * - Optional:
 *   - `digest`: 64-char lowercase hex SHA-256 (required when `kind === 'snapshot'` and `chunk.total > 1`; for split snapshots, all chunks share the full assembled snapshot digest).
 *   - `chunk`: `{ index, total }` (`snapshot` only, `0 <= index < total <= maxChunks`).
 *   - `baseDigest`: 64-char lowercase hex SHA-256 (`delta` only).
 *   - `hasMore`: boolean (`delta` only).
 * - Invariants:
 *   - `snapshot`: `base === revision`, `removed` is empty, `baseDigest`/`hasMore` absent.
 *   - `delta`: `0 <= base <= revision`, non-empty delta requires `base < revision`, `chunk` absent, `rows` and `removed` disjoint by `npcId`.
 *   - `rows` and `removed` are strictly sorted by `npcId` (code-point order) with no duplicates.
 *   - Each row has `{ npcId, status, position: { x, y, z }, actions, revision }` plus optional `stance` and `animState`; `actions` are strictly sorted unique verbs.
 * - Return `digest` is the SHA-256 of the canonical serialized `page` itself (for duplicate/tamper detection); `bytes` is its exact UTF-8 byte length.
 *
 * @param {unknown} raw
 * @param {{ maxRows?: number, maxRemoved?: number, maxBytes?: number, maxChunks?: number }} [options]
 * @returns {Readonly<{ ok: true, page: Readonly<object>, digest: string, bytes: number }> | Readonly<{ ok: false, reason: string }>}
 */
export function readResidentPage(raw, options) {
  const limitsRes = resolvePageLimits(options);
  if (!limitsRes.ok) return limitsRes;
  const limits = limitsRes.value;

  const ancestors = new WeakSet();
  const scanned = scanRecord(raw, 'invalid_page', MAX_PAGE_KEYS, ancestors);
  if (!scanned.ok) return scanned;

  const badKey = checkAllowedKeys(scanned.keys, ALL_PAGE_KEYS, (key) => {
    if (FORBIDDEN_IDENTITY_KEYS.has(key)) return 'forbidden_identity_field';
    if (FORBIDDEN_PAGE_PRIVATE_KEYS.has(key)) return 'forbidden_private_field';
    return 'unknown_field';
  });
  if (badKey) return badKey;

  const rec = scanned.value;
  const missing = checkRequiredKeys(rec, PAGE_REQUIRED_KEYS);
  if (missing) return missing;

  if (typeof rec.v !== 'number' || rec.v !== RESIDENT_PROTOCOL_VERSION) {
    return fail('unsupported_version');
  }
  if (typeof rec.kind !== 'string' || !VALID_PAGE_KINDS.has(rec.kind)) {
    return fail('invalid_page_kind');
  }
  if (!isNonNegativeSafeInt(rec.base)) return fail('invalid_base');
  if (!isNonNegativeSafeInt(rec.revision)) return fail('invalid_revision');
  if (!isNonNegativeSafeInt(rec.tick)) return fail('invalid_tick');

  const base = cleanZero(rec.base);
  const revision = cleanZero(rec.revision);
  const tick = cleanZero(rec.tick);
  const isSnapshot = rec.kind === 'snapshot';

  if (isSnapshot) {
    if (base !== revision) return fail('invalid_snapshot_base');
    if (hasOwn(rec, 'baseDigest') || hasOwn(rec, 'hasMore')) {
      return fail('invalid_page_fields');
    }
  } else {
    if (base > revision) return fail('invalid_revision_range');
    if (hasOwn(rec, 'chunk')) return fail('delta_cannot_be_chunked');
  }

  const hasDigest = hasOwn(rec, 'digest');
  if (hasDigest && !isHex64(rec.digest)) return fail('invalid_digest');

  const hasBaseDigest = hasOwn(rec, 'baseDigest');
  if (hasBaseDigest && !isHex64(rec.baseDigest)) return fail('invalid_digest');

  const hasMorePresent = hasOwn(rec, 'hasMore');
  if (hasMorePresent && typeof rec.hasMore !== 'boolean') return fail('invalid_has_more');

  ancestors.add(raw);
  let scope;
  let chunk = null;
  let rows;
  let removed;
  try {
    const scopeRes = readScope(rec.scope, ancestors);
    if (!scopeRes.ok) return scopeRes;
    scope = scopeRes.value;

    if (hasOwn(rec, 'chunk')) {
      const chunkRes = readChunk(rec.chunk, limits.maxChunks, ancestors);
      if (!chunkRes.ok) return chunkRes;
      chunk = chunkRes.value;
      if (chunk.total > 1 && !hasDigest) {
        return fail('missing_snapshot_digest');
      }
    }

    const rawRowsRes = readDenseArray(rec.rows, limits.maxRows, 'invalid_rows', 'too_many_rows', ancestors);
    if (!rawRowsRes.ok) return rawRowsRes;
    const rawRemovedRes = readDenseArray(
      rec.removed,
      limits.maxRemoved,
      'invalid_removed',
      'too_many_removed',
      ancestors
    );
    if (!rawRemovedRes.ok) return rawRemovedRes;

    const rawRows = rawRowsRes.value;
    const rawRemoved = rawRemovedRes.value;

    if (isSnapshot && rawRemoved.length > 0) {
      return fail('snapshot_cannot_contain_removed');
    }
    if (!isSnapshot && base === revision && (rawRows.length > 0 || rawRemoved.length > 0)) {
      return fail('invalid_revision_range');
    }

    ancestors.add(rec.rows);
    const seenRowIds = new Set();
    const cleanRows = new Array(rawRows.length);
    try {
      for (let i = 0; i < rawRows.length; i += 1) {
        const rowRes = readPublicRow(rawRows[i], ancestors);
        if (!rowRes.ok) return rowRes;
        const row = rowRes.value;
        if (seenRowIds.has(row.npcId)) return fail('duplicate_row');
        if (i > 0 && compareCodePoint(cleanRows[i - 1].npcId, row.npcId) > 0) {
          return fail('unsorted_rows');
        }
        seenRowIds.add(row.npcId);
        cleanRows[i] = row;
      }
    } finally {
      ancestors.delete(rec.rows);
    }
    rows = Object.freeze(cleanRows);

    const seenRemovedIds = new Set();
    const cleanRemoved = new Array(rawRemoved.length);
    for (let i = 0; i < rawRemoved.length; i += 1) {
      const npcId = rawRemoved[i];
      if (!isValidNpcId(npcId)) return fail('invalid_npc_id');
      if (seenRemovedIds.has(npcId)) return fail('duplicate_removed');
      if (seenRowIds.has(npcId)) return fail('conflicting_row_and_removed');
      if (i > 0 && compareCodePoint(cleanRemoved[i - 1], npcId) > 0) {
        return fail('unsorted_removed');
      }
      seenRemovedIds.add(npcId);
      cleanRemoved[i] = npcId;
    }
    removed = Object.freeze(cleanRemoved);
  } finally {
    ancestors.delete(raw);
  }

  const entries = [
    ['base', base],
    ['kind', rec.kind],
    ['removed', removed],
    ['revision', revision],
    ['rows', rows],
    ['scope', scope],
    ['tick', tick],
    ['v', RESIDENT_PROTOCOL_VERSION],
  ];
  if (hasBaseDigest) entries.push(['baseDigest', rec.baseDigest]);
  if (chunk !== null) entries.push(['chunk', chunk]);
  if (hasDigest) entries.push(['digest', rec.digest]);
  if (hasMorePresent) entries.push(['hasMore', rec.hasMore]);

  const page = makeFrozenRecord(entries);
  const encoded = JSON.stringify(page);
  const bytes = utf8ByteLength(encoded);
  if (bytes > limits.maxBytes) {
    return fail('page_too_large');
  }
  const digest = sha256HexIsomorphic(encoded);
  return Object.freeze({ ok: true, page, digest, bytes });
}
