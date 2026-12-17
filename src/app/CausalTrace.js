/**
 * @file src/app/CausalTrace.js
 * Local-only, bounded, deterministic causal trace and read-only decision replay
 * for Turn 20 (docs/TURN20_SEED_AND_NPC_AI_PLAN.md section 3.6).
 *
 * Exports (3):
 * - `createCausalTrace(options?)` -> bounded local observer for WP-20T/WP-20U and CLI self-check
 * - `replayCausalTrace(snapshot, options?)` -> read-only verifier re-evaluating decisions via `chooseIntent`
 * - `compareCausalTraces(baseline, candidate, options?)` -> locates the first diverging candidate, choice, edge, or outcome
 *
 * Handoff notes for WP-20T / WP-20U:
 * - Instantiate only when explicitly enabled locally (e.g. `worldPorts.seed.trace === true`).
 *   Passing `{ enabled: false }` returns an inert pass-through trace with zero recording.
 * - Wire `WorldConsequences` via `consequencePorts(game, { ...base, onOutcome: trace.onOutcome })`.
 * - Wire `WorldSystems` via `onCommitted: trace.wrapOnCommitted(fn, { getFrame })`.
 *   Single-item deliveries processed by `WorldConsequences` emit one deduplicated `consequence`
 *   entry enriched with `getFrame`; multi-item splits emit the parent `committed` entry before
 *   its child `consequence` lines so `parentEventId` links resolve without mutating `worldFact`.
 * - Wire `chooseIntent`-compatible hooks via `trace.wrapDecide(fn)` (default `mode: 'intent'`).
 *   For standalone 2-arg `decideNpc(npc, context)` with explicit `context.candidates`, pass
 *   `{ mode: 'npc' }`. Do NOT replace `LivingNpcEngine`'s `planner.decideNpc` directly while
 *   `src/ai/npc/LivingNpcEngine.js` gates `policyExtras` on strict `decide === decideNpc`,
 *   because wrapping the function would suppress `policyExtras` and alter runtime behavior.
 *
 * Guarantees:
 * - Zero mutable module state, zero clocks, zero RNG, zero DOM/Three.js, zero network/fs I/O.
 * - Never mutates or adds fields to the 7-field canonical `worldFact`.
 * - Never stores dialogue, secrets, plaintext tokens, private inventories, wallet balances,
 *   real-identity mappings, full world snapshots, or unrevealed scripts.
 * - Separates recomputable `decision` inputs from digest-only `consequence`/`committed` records.
 * - Observer failures are strictly isolated and never alter command outcomes or return values.
 */

import { decisionSelf } from '../ai/ActorDisposition.js';
import { chooseIntent, toDecisionFrame } from '../ai/DecisionPolicy.js';
import { computeDeterministicHash128 } from '../core/IdentityIds.js';
import { CANONICAL_DAY_PHASES } from '../time/CalendarRules.js';

const TRACE_SCHEMA_VERSION = 1;
const DEFAULT_POLICY_VERSION = 'decision_policy_v1';
const DEFAULT_LIMIT = 1024;
const MAX_LIMIT = 16384;
const DEFAULT_MAX_CANDIDATES = 128;
const MAX_CANDIDATES_CAP = 512;
const DEFAULT_MAX_KNOWN = 32;
const MAX_KNOWN_CAP = 128;
const MAX_ROLLS = 16;
const MAX_TAGS = 64;
const MAX_MAP_KEYS = 64;
const MAX_REASONS = 16;
const MAX_ANTECEDENTS = 128;
const MAX_STRING_LEN = 512;
const MAX_JSON_DEPTH = 12;
const MAX_EVICTED_TRACKED = 8192;

const DIGEST_RE = /^[a-f0-9]{32}$/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const SECRET_VALUE_RE =
  /(?:-----BEGIN\s+[A-Z0-9 ]+-----|\bBearer\s+\S+|\b(?:sk|pk)_(?:live|test)_[A-Za-z0-9]+|\bsk-[A-Za-z0-9]{16,}|\bgh[pousr]_[A-Za-z0-9]{16,}|\bAIza[0-9A-Za-z_-]{20,}|\b(?:password|passwd|secret|api[_-]?key|access[_-]?token|private[_-]?key)\s*[:=]\s*\S+)/i;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const VALID_PHASES = new Set(CANONICAL_DAY_PHASES);
const VALID_ENTRY_KINDS = new Set(['decision', 'consequence', 'committed', 'restore']);
const VALID_VERIFICATIONS = new Set(['recompute', 'digest', 'uncovered', 'boundary']);
const VALID_ANTECEDENT_STATUSES = new Set(['linked', 'root', 'missing', 'evicted', 'restored']);
const VALID_CONSEQUENCE_STATUSES = new Set(['settled', 'duplicate', 'pending', 'conflict', 'rejected', 'ignored']);
const VALID_RESTORE_STATUSES = new Set(['restored', 'rollback']);
const VALID_CHOICE_STATUSES = new Set(['selected', 'idle', 'rejected']);
const VALID_COVERAGES = new Set(['full', 'aliased_local', 'uncovered_private', 'opaque_planner']);
const PRIVATE_TAGS = new Set(['private', 'secret', 'unrevealed', 'hidden', 'confidential', 'private_script']);

const CREATE_OPTIONS_KEYS = new Set([
  'limit',
  'enabled',
  'worldId',
  'policyVersion',
  'generatorVersion',
  'maxCandidates',
  'maxKnown',
  'redactPrivate',
  'privateKeys',
]);
const REPLAY_OPTIONS_KEYS = new Set([
  'expectedPolicyVersion',
  'expectedGeneratorVersion',
  'verifyDigests',
]);
const COMPARE_OPTIONS_KEYS = new Set([
  'expectedPolicyVersion',
  'expectedGeneratorVersion',
  'verifyDigests',
  'allowDifferentWorldId',
]);
const WRAP_DECIDE_OPTIONS_KEYS = new Set(['mode', 'meta', 'getMeta', 'privateKeys']);
const WRAP_COMMITTED_OPTIONS_KEYS = new Set(['getFrame', 'worldId', 'authority']);
const INTENT_INPUT_KEYS = new Set(['self', 'known', 'candidates', 'frame', 'roll']);
const SUBJECT_KEYS = ['key', 'kind', 'tags', 'values'];
const CANDIDATE_KEYS = ['id', 'verb', 'targetKey', 'score', 'features'];
const KNOWN_ALLOWED_KEYS = new Set([
  'key',
  'observedAt',
  'expiresAt',
  'kind',
  'verb',
  'eventId',
  'sourceKey',
  'targetKey',
  'actorId',
  'role',
  'outcome',
  'relation',
  'valence',
  'weight',
  'visible',
  'tags',
]);
const KNOWN_STRING_FIELDS = new Set([
  'kind',
  'verb',
  'eventId',
  'sourceKey',
  'targetKey',
  'actorId',
  'role',
  'outcome',
  'relation',
]);
const DECISION_FRAME_KEYS = new Set(['gameSec', 'phase', 'hour', 'tick', 'paused']);
const RECORD_DECISION_KEYS = new Set([
  'kind',
  'decisionId',
  'eventId',
  'parentEventId',
  'parentReceiptId',
  'causeEventId',
  'sourceKey',
  'targetKey',
  'actorId',
  'commandId',
  'receiptId',
  'claimKey',
  'worldId',
  'authority',
  'policyVersion',
  'generatorVersion',
  'logicalTick',
  'gameSec',
  'simMs',
  'round',
  'frame',
  'self',
  'known',
  'candidates',
  'hasRoll',
  'rolls',
  'recordedChoice',
  'choice',
  'privateKeys',
  'uncovered',
  'coverageReason',
  'recovered',
  'requireAntecedent',
]);
const RECORD_SETTLEMENT_KEYS = new Set([
  'kind',
  'status',
  'ok',
  'applied',
  'duplicate',
  'idempotentReplay',
  'retried',
  'recovered',
  'pending',
  'retryable',
  'ignored',
  'reason',
  'code',
  'eventId',
  'type',
  'actorId',
  'sourceKey',
  'targetKey',
  'gameSec',
  'logicalTick',
  'simMs',
  'round',
  'worldId',
  'authority',
  'policyVersion',
  'generatorVersion',
  'frame',
  'eventDigest',
  'priorDigest',
  'parentEventId',
  'parentReceiptId',
  'decisionId',
  'commandId',
  'receiptId',
  'claimKey',
  'receiptClaimKey',
  'creditStatus',
  'tradeStatus',
  'rewardStatus',
  'deliveryTarget',
  'cardId',
  'itemId',
  'quantity',
  'witnessObserved',
  'witnessCount',
  'matchedQuestCount',
  'signalRecorded',
  'revision',
  'previousRevision',
  'evictedCount',
  'resultDigest',
  'privateKeys',
  'requireAntecedent',
]);
const RECORD_RESTORE_KEYS = new Set([
  'kind',
  'status',
  'worldId',
  'authority',
  'policyVersion',
  'generatorVersion',
  'logicalTick',
  'gameSec',
  'simMs',
  'round',
  'frame',
  'revision',
  'previousRevision',
  'recordCount',
  'pendingCount',
  'settledCount',
]);
const SNAPSHOT_KEYS = new Set([
  'version',
  'policyVersion',
  'generatorVersion',
  'worldId',
  'enabled',
  'limit',
  'totalRecorded',
  'droppedCount',
  'truncated',
  'firstSeq',
  'lastSeq',
  'rejectedRecords',
  'observerErrors',
  'restoreCount',
  'uncoveredCount',
  'entries',
  'digest',
]);
const ENTRY_COMMON_KEYS = [
  'seq',
  'kind',
  'verification',
  'logicalTick',
  'gameSec',
  'simMs',
  'round',
  'authority',
  'worldId',
  'policyVersion',
  'generatorVersion',
  'restoreEpoch',
  'recovered',
  'eventId',
  'parentEventId',
  'parentReceiptId',
  'decisionId',
  'sourceKey',
  'targetKey',
  'actorId',
  'commandId',
  'receiptId',
  'claimKey',
  'receiptClaimKey',
  'parentSeq',
  'antecedentSeqs',
  'antecedentStatus',
  'linkVia',
  'missingAntecedents',
  'entryDigest',
];
const ENTRY_DECISION_KEYS = new Set([
  ...ENTRY_COMMON_KEYS,
  'coverage',
  'privateRedactions',
  'input',
  'recordedChoice',
  'inputDigest',
  'choiceDigest',
]);
const ENTRY_SETTLEMENT_KEYS = new Set([
  ...ENTRY_COMMON_KEYS,
  'outcome',
  'eventDigest',
  'priorDigest',
  'resultDigest',
]);
const ENTRY_RESTORE_KEYS = new Set([
  ...ENTRY_COMMON_KEYS,
  'restore',
]);

// Normalized lowercase alphanumeric names that must never be stored in a trace snapshot.
const FORBIDDEN_KEYS = new Set([
  'password',
  'passwd',
  'passphrase',
  'secret',
  'secrets',
  'token',
  'accesstoken',
  'refreshtoken',
  'apikey',
  'privatekey',
  'secretkey',
  'clientsecret',
  'authorization',
  'authheader',
  'cookie',
  'cookies',
  'sessionsecret',
  'mnemonic',
  'salt',
  'signature',
  'worldseed',
  'seed',
  'dialogue',
  'dialogues',
  'linezh',
  'line',
  'lines',
  'utterance',
  'transcript',
  'prompt',
  'messages',
  'message',
  'flavor',
  'speech',
  'chat',
  'text',
  'inventory',
  'inventories',
  'slots',
  'backpack',
  'privateinventory',
  'balance',
  'balancecp',
  'balancegp',
  'balanceaftercp',
  'balanceaftergp',
  'wallet',
  'gold',
  'copper',
  'identitymap',
  'realidentity',
  'realactorid',
  'realname',
  'displayname',
  'passport',
  'passportid',
  'passportrecord',
  'recipientpassportid',
  'accountid',
  'profileid',
  'email',
  'ip',
  'ipaddress',
  'address',
  'worldsnapshot',
  'snapshot',
  'fullstate',
  'worldstate',
  'savestate',
  'serialized',
  'rawstate',
  'dump',
  'script',
  'unrevealedscript',
  'unrevealed',
  'beats',
  'endings',
  'plot',
  'story',
  'storyline',
  'spoilers',
  'privatedata',
  'privatefacts',
  'hiddenaffinity',
  'hiddenluck',
  'witnesssecret',
  'witnessids',
]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason, extra) => Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
const cleanZero = (v) => (v === 0 ? 0 : v);
const isFiniteNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isNonNegFinite = (v) => isFiniteNum(v) && v >= 0;
const isNonNegInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const isPosInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 1;
const isTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.length <= MAX_STRING_LEN && v.trim() === v;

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

function isForbiddenKey(key) {
  if (typeof key !== 'string') return true;
  if (DANGEROUS_KEYS.has(key)) return true;
  const norm = key.toLowerCase().replace(/[^a-z0-9]/g, '');
  return FORBIDDEN_KEYS.has(norm);
}

function isSafeString(value, maxLen = MAX_STRING_LEN) {
  if (typeof value !== 'string' || value.length === 0 || value.length > maxLen) return false;
  if (value.trim() !== value) return false;
  if (CONTROL_CHAR_RE.test(value)) return false;
  if (SECRET_VALUE_RE.test(value)) return false;
  return true;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value, maxLen) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function readOwnData(obj, key) {
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) {
    return { ok: false, found: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, found: true, value: undefined };
  return { ok: true, found: true, value: desc.value };
}

function readPlainRecord(value, invalidReason = 'invalid_input', allowedKeys = null) {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  if (keys.length > 256) return fail('object_too_large');
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    if (allowedKeys && !allowedKeys.has(k)) {
      if (isForbiddenKey(k)) return fail('forbidden_sensitive_field', { field: k });
      return fail('unknown_field', { field: k });
    }
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail('accessor_property');
    out[k] = desc.value;
  }
  return { ok: true, value: out, keys };
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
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

function canonicalize(value, depth = 0, seen = new Set()) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError('non_finite_number');
    return cleanZero(value);
  }
  if (typeof value !== 'object' || depth > MAX_JSON_DEPTH || seen.has(value)) {
    throw new TypeError('invalid_canonical_value');
  }
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        out[i] = canonicalize(value[i], depth + 1, seen);
      }
      return out;
    }
    const keys = Object.keys(value).sort(compareCodePoint);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (value[k] !== undefined) {
        out[k] = canonicalize(value[k], depth + 1, seen);
      }
    }
    return out;
  } finally {
    seen.delete(value);
  }
}

function canonicalJson(value) {
  return JSON.stringify(canonicalize(value));
}

function digestOf(value) {
  return computeDeterministicHash128(canonicalJson(value));
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreeze(value[i], seen);
    return Object.freeze(value);
  }
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) deepFreeze(value[keys[i]], seen);
  return Object.freeze(value);
}

function parseSubjectKeyTuple(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw[0] !== '[' || raw[raw.length - 1] !== ']') return null;
  try {
    const parts = JSON.parse(raw);
    if (!Array.isArray(parts) || parts.length !== 3) return null;
    if (JSON.stringify(parts) !== raw) return null;
    if (!parts.every(isTrimmed)) return null;
    return { worldId: parts[0], kind: parts[1], id: parts[2] };
  } catch {
    return null;
  }
}

function computeSettlementDigest({
  eventId,
  eventDigest,
  type,
  status,
  ok,
  reason,
  code,
  commandId,
  receiptId,
  claimKey,
  creditStatus,
  tradeStatus,
  rewardStatus,
  deliveryTarget,
  cardId,
  itemId,
  quantity,
  witnessObserved,
  witnessCount,
  matchedQuestCount,
  signalRecorded,
}) {
  return computeDeterministicHash128(JSON.stringify({
    cardId,
    claimKey,
    code,
    commandId,
    creditStatus,
    deliveryTarget,
    eventDigest,
    eventId,
    itemId,
    matchedQuestCount,
    ok,
    quantity,
    reason,
    receiptId,
    rewardStatus,
    signalRecorded,
    status: status === 'duplicate' ? 'settled' : status,
    tradeStatus,
    type,
    witnessCount,
    witnessObserved,
  }));
}

function computeEntryDigest(entry) {
  const { entryDigest: _ignored, ...rest } = entry;
  return digestOf(rest);
}

function computeSnapshotDigest(snap) {
  return digestOf({
    droppedCount: snap.droppedCount,
    enabled: snap.enabled,
    entries: snap.entries,
    firstSeq: snap.firstSeq,
    generatorVersion: snap.generatorVersion,
    lastSeq: snap.lastSeq,
    limit: snap.limit,
    policyVersion: snap.policyVersion,
    restoreCount: snap.restoreCount,
    totalRecorded: snap.totalRecorded,
    truncated: snap.truncated,
    uncoveredCount: snap.uncoveredCount,
    version: snap.version,
    worldId: snap.worldId,
  });
}

function collectPrivateSet(baseSet, rawExtra) {
  const out = baseSet ? new Set(baseSet) : new Set();
  if (rawExtra === undefined || rawExtra === null) return { ok: true, set: out };
  if (rawExtra instanceof Set) {
    if (rawExtra.size > 256) return fail('invalid_private_keys');
    for (const item of rawExtra) {
      if (!isTrimmed(item) || CONTROL_CHAR_RE.test(item)) return fail('invalid_private_keys');
      out.add(item);
    }
    return { ok: true, set: out };
  }
  if (!isDensePlainArray(rawExtra, 256)) return fail('invalid_private_keys');
  for (let i = 0; i < rawExtra.length; i += 1) {
    const item = rawExtra[i];
    if (!isTrimmed(item) || CONTROL_CHAR_RE.test(item)) return fail('invalid_private_keys');
    out.add(item);
  }
  return { ok: true, set: out };
}

function hasExactKeys(keys, expected) {
  if (keys.length !== expected.length) return false;
  const set = new Set(keys);
  for (let i = 0; i < expected.length; i += 1) {
    if (!set.has(expected[i])) return false;
  }
  return true;
}

function parseNumericMap(raw, reason) {
  const rec = readPlainRecord(raw, reason);
  if (!rec.ok) return rec;
  if (rec.keys.length > MAX_MAP_KEYS) return fail(reason);
  const sorted = [...rec.keys].sort(compareCodePoint);
  const out = {};
  for (let i = 0; i < sorted.length; i += 1) {
    const k = sorted[i];
    if (!isSafeString(k, 128) || hasOwn(Object.prototype, k) || isForbiddenKey(k)) {
      return fail(isForbiddenKey(k) ? 'forbidden_sensitive_field' : reason, { field: k });
    }
    const v = rec.value[k];
    if (!isFiniteNum(v)) return fail(reason);
    out[k] = cleanZero(v);
  }
  return { ok: true, value: out };
}

function parseTagList(raw, reason) {
  if (!isDensePlainArray(raw, MAX_TAGS)) return fail(reason);
  const set = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const t = raw[i];
    if (!isSafeString(t, 128)) return fail(reason);
    set.add(t);
  }
  return { ok: true, value: [...set].sort(compareCodePoint) };
}

function readNullableSafeString(raw, reason, allowSecret = false) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > MAX_STRING_LEN || raw.trim() !== raw || CONTROL_CHAR_RE.test(raw)) {
    return fail(reason);
  }
  if (!allowSecret && SECRET_VALUE_RE.test(raw)) return fail('forbidden_sensitive_value');
  return { ok: true, value: raw };
}

function readNullableNonNegInt(raw, reason) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isNonNegInt(raw)) return fail(reason);
  return { ok: true, value: cleanZero(raw) };
}

function readNullableNonNegFinite(raw, reason) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isNonNegFinite(raw)) return fail(reason);
  return { ok: true, value: cleanZero(raw) };
}

function readNullableDigest(raw, reason) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (typeof raw !== 'string' || !DIGEST_RE.test(raw)) return fail(reason);
  return { ok: true, value: raw };
}

function extractSafeFrame(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isPlainRecord(raw)) return fail('invalid_frame');
  const readNum = (k, check) => {
    const d = readOwnData(raw, k);
    if (!d.ok) return null;
    if (!d.found || d.value === undefined || d.value === null) return undefined;
    return check(d.value) ? cleanZero(d.value) : null;
  };
  const tick = readNum('tick', isNonNegInt);
  const gameSec = readNum('gameSec', isNonNegFinite);
  const simMs = readNum('simMs', isNonNegFinite);
  const round = readNum('round', isNonNegInt);
  if (tick === null || gameSec === null || simMs === null || round === null) return fail('invalid_frame');

  const authD = readOwnData(raw, 'authority');
  const worldD = readOwnData(raw, 'worldId');
  const phaseD = readOwnData(raw, 'phase');
  const hourD = readOwnData(raw, 'hour');
  const pausedD = readOwnData(raw, 'paused');
  if (!authD.ok || !worldD.ok || !phaseD.ok || !hourD.ok || !pausedD.ok) return fail('invalid_frame');

  let authority = null;
  if (authD.found && authD.value !== undefined && authD.value !== null) {
    if (typeof authD.value !== 'string' || !VALID_AUTHORITIES.has(authD.value)) return fail('invalid_frame');
    authority = authD.value;
  }
  let worldId = null;
  if (worldD.found && worldD.value !== undefined && worldD.value !== null) {
    if (!isSafeString(worldD.value)) return fail('invalid_frame');
    worldId = worldD.value;
  }
  let phase = null;
  if (phaseD.found && phaseD.value !== undefined && phaseD.value !== null) {
    if (typeof phaseD.value !== 'string' || !VALID_PHASES.has(phaseD.value)) return fail('invalid_frame');
    phase = phaseD.value;
  }
  let hour = null;
  if (hourD.found && hourD.value !== undefined && hourD.value !== null) {
    if (!isFiniteNum(hourD.value) || hourD.value < 0 || hourD.value >= 24) return fail('invalid_frame');
    hour = cleanZero(hourD.value);
  }
  let paused = null;
  if (pausedD.found && pausedD.value !== undefined && pausedD.value !== null) {
    if (typeof pausedD.value !== 'boolean') return fail('invalid_frame');
    paused = pausedD.value;
  }
  return {
    ok: true,
    value: {
      tick: tick === undefined ? null : tick,
      gameSec: gameSec === undefined ? null : gameSec,
      simMs: simMs === undefined ? null : simMs,
      round: round === undefined ? null : round,
      authority,
      worldId,
      phase,
      hour,
      paused,
    },
  };
}

function compareKnown(a, b) {
  return (
    a.observedAt - b.observedAt ||
    compareCodePoint(a.key, b.key) ||
    compareCodePoint(a.eventId ?? '', b.eventId ?? '') ||
    compareCodePoint(a.kind ?? '', b.kind ?? '') ||
    compareCodePoint(a.role ?? '', b.role ?? '') ||
    compareCodePoint(a.outcome ?? '', b.outcome ?? '') ||
    compareCodePoint(a.targetKey ?? '', b.targetKey ?? '') ||
    compareCodePoint(a.relation ?? '', b.relation ?? '') ||
    (a.valence ?? 0) - (b.valence ?? 0) ||
    (a.weight ?? 1) - (b.weight ?? 1)
  );
}

function parseDecisionFrame(raw) {
  const rec = readPlainRecord(raw, 'invalid_frame');
  if (!rec.ok) return rec;
  const v = rec.value;
  const hasAnyTime = hasOwn(v, 'gameSec') || hasOwn(v, 'gameSeconds') || hasOwn(v, 'interval') ||
    hasOwn(v, 'date') || hasOwn(v, 'simMs');
  if (!hasAnyTime) return fail('invalid_frame');
  if (hasOwn(v, 'gameSec') && !isNonNegFinite(v.gameSec)) return fail('invalid_frame');
  if (hasOwn(v, 'hour') && (!isFiniteNum(v.hour) || v.hour < 0 || v.hour >= 24)) return fail('invalid_frame');
  if (hasOwn(v, 'phase') && (typeof v.phase !== 'string' || !VALID_PHASES.has(v.phase))) return fail('invalid_frame');
  if (hasOwn(v, 'tick') && !isNonNegInt(v.tick)) return fail('invalid_frame');
  if (hasOwn(v, 'paused') && typeof v.paused !== 'boolean') return fail('invalid_frame');
  const df = toDecisionFrame(v);
  const out = {
    gameSec: cleanZero(df.gameSec),
    hour: cleanZero(df.hour),
    phase: df.phase,
    tick: cleanZero(df.tick),
  };
  if (hasOwn(v, 'paused')) out.paused = v.paused;
  return { ok: true, value: out };
}

function parseRolls(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: [] };
  if (!isDensePlainArray(raw, MAX_ROLLS)) return fail('invalid_rolls');
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const rec = readPlainRecord(raw[i], 'invalid_rolls');
    if (!rec.ok) return rec;
    const { purpose, ordinal, value, rejected } = rec.value;
    if (!isSafeString(purpose, 128) || !isNonNegInt(ordinal)) return fail('invalid_rolls');
    for (const k of rec.keys) {
      if (k !== 'purpose' && k !== 'ordinal' && k !== 'value' && k !== 'rejected') return fail('invalid_rolls');
    }
    if (rejected !== undefined && rejected !== null) {
      if (!isSafeString(rejected, 128) || (value !== undefined && value !== null)) return fail('invalid_rolls');
      out[i] = { ordinal: cleanZero(ordinal), purpose, rejected, value: null };
    } else {
      if (!isFiniteNum(value) || value < 0 || value >= 1) return fail('invalid_rolls');
      out[i] = { ordinal: cleanZero(ordinal), purpose, rejected: null, value: cleanZero(value) };
    }
  }
  return { ok: true, value: out };
}

function normalizeChoice(raw, candidatesById) {
  if (raw === null) {
    return { ok: true, value: { id: null, reason: null, reasons: [], status: 'idle', targetKey: null, verb: null } };
  }
  const rec = readPlainRecord(raw, 'invalid_choice');
  if (!rec.ok) return rec;
  const v = rec.value;
  if (hasOwn(v, 'status')) {
    if (!VALID_CHOICE_STATUSES.has(v.status)) return fail('invalid_choice');
    const id = v.id === undefined ? null : v.id;
    const verb = v.verb === undefined ? null : v.verb;
    const targetKey = v.targetKey === undefined ? null : v.targetKey;
    const reason = v.reason === undefined ? null : v.reason;
    const reasonsRaw = v.reasons === undefined ? [] : v.reasons;
    if (!isDensePlainArray(reasonsRaw, MAX_REASONS) || !reasonsRaw.every((r) => isSafeString(r, 128))) {
      return fail('invalid_choice');
    }
    if (v.status === 'selected') {
      if (!isSafeString(id, 256)) return fail('invalid_choice');
      const cand = candidatesById?.get(id) ?? null;
      const outVerb = verb !== null ? verb : (cand?.verb ?? null);
      const outTarget = targetKey !== null ? targetKey : (cand?.targetKey ?? null);
      if (outVerb !== null && !isSafeString(outVerb, 128)) return fail('invalid_choice');
      if (outTarget !== null && !isSafeString(outTarget, MAX_STRING_LEN)) return fail('invalid_choice');
      return {
        ok: true,
        value: { id, reason: null, reasons: [...reasonsRaw], status: 'selected', targetKey: outTarget, verb: outVerb },
      };
    }
    if (v.status === 'rejected') {
      if (!isSafeString(reason, 128)) return fail('invalid_choice');
      return { ok: true, value: { id: null, reason, reasons: [], status: 'rejected', targetKey: null, verb: null } };
    }
    return { ok: true, value: { id: null, reason: null, reasons: [], status: 'idle', targetKey: null, verb: null } };
  }
  if (v.ok === false) {
    const reason = isSafeString(v.reason, 128) ? v.reason : 'rejected';
    return { ok: true, value: { id: null, reason, reasons: [], status: 'rejected', targetKey: null, verb: null } };
  }
  if (!isSafeString(v.id, 256)) return fail('invalid_choice');
  const reasonsRaw = v.reasons === undefined ? [] : v.reasons;
  if (!isDensePlainArray(reasonsRaw, MAX_REASONS) || !reasonsRaw.every((r) => isSafeString(r, 128))) {
    return fail('invalid_choice');
  }
  const cand = candidatesById?.get(v.id) ?? null;
  const outVerb = isSafeString(v.verb, 128) ? v.verb : (cand?.verb ?? null);
  const outTarget = v.targetKey === null
    ? null
    : (isSafeString(v.targetKey) ? v.targetKey : (cand?.targetKey ?? null));
  return {
    ok: true,
    value: { id: v.id, reason: null, reasons: [...reasonsRaw], status: 'selected', targetKey: outTarget, verb: outVerb },
  };
}

function normalizeChoiceFromLive(raw, candidatesById) {
  if (raw === null) {
    return { id: null, reason: null, reasons: [], status: 'idle', targetKey: null, verb: null };
  }
  if (raw && typeof raw === 'object' && raw.ok === false) {
    return {
      id: null,
      reason: isSafeString(raw.reason, 128) ? raw.reason : 'rejected',
      reasons: [],
      status: 'rejected',
      targetKey: null,
      verb: null,
    };
  }
  const cand = candidatesById?.get(raw.id) ?? null;
  return {
    id: raw.id,
    reason: null,
    reasons: Array.isArray(raw.reasons) ? [...raw.reasons] : [],
    status: 'selected',
    targetKey: cand ? cand.targetKey : null,
    verb: cand ? cand.verb : null,
  };
}

function addUniqueSorted(list, item) {
  if (!list.includes(item)) {
    list.push(item);
    list.sort(compareCodePoint);
  }
}

function addUniqueNum(list, num) {
  if (!list.includes(num)) {
    list.push(num);
    list.sort((a, b) => a - b);
  }
}

function createRetainedIndex() {
  return {
    byEvent: new Map(),
    byCommand: new Map(),
    byReceipt: new Map(),
    byDecision: new Map(),
    evictedEvents: new Set(),
    evictionOverflowed: false,
  };
}

function indexEntry(idx, entry) {
  const push = (map, key, seq) => {
    if (!key) return;
    let arr = map.get(key);
    if (!arr) {
      arr = [];
      map.set(key, arr);
    }
    arr.push(seq);
  };
  push(idx.byEvent, entry.eventId, entry.seq);
  push(idx.byCommand, entry.commandId, entry.seq);
  push(idx.byReceipt, entry.receiptId, entry.seq);
  push(idx.byDecision, entry.decisionId, entry.seq);
}

function unindexEntry(idx, entry) {
  const drop = (map, key, seq) => {
    if (!key) return;
    const arr = map.get(key);
    if (!arr) return;
    const pos = arr.indexOf(seq);
    if (pos >= 0) arr.splice(pos, 1);
    if (arr.length === 0) map.delete(key);
  };
  drop(idx.byEvent, entry.eventId, entry.seq);
  drop(idx.byCommand, entry.commandId, entry.seq);
  drop(idx.byReceipt, entry.receiptId, entry.seq);
  drop(idx.byDecision, entry.decisionId, entry.seq);
  if (entry.eventId) {
    if (idx.evictedEvents.size < MAX_EVICTED_TRACKED) {
      idx.evictedEvents.add(entry.eventId);
    } else {
      idx.evictionOverflowed = true;
    }
  }
}

function resolveAntecedents(idx, spec) {
  const {
    kind,
    eventId,
    parentEventId,
    parentReceiptId,
    commandId,
    sourceKey,
    knownEventIds,
    outcomeStatus,
    outcomeReason,
    duplicate,
    retried,
    recovered,
    restoreEpoch,
    requireAntecedent,
  } = spec;

  if (kind === 'restore') {
    return { parentSeq: null, antecedentSeqs: [], antecedentStatus: 'root', linkVia: null, missingAntecedents: [] };
  }

  const antecedentSeqs = [];
  const missingAntecedents = [];
  let parentSeq = null;
  let linkVia = null;
  let sawMissing = false;
  let sawEvicted = false;
  let sawRestored = false;

  const markMissing = (ref, eventKeyForEvict) => {
    addUniqueSorted(missingAntecedents, ref);
    if (eventKeyForEvict && (idx.evictedEvents.has(eventKeyForEvict) || idx.evictionOverflowed)) {
      sawEvicted = true;
    } else if (recovered || restoreEpoch > 0) {
      sawRestored = true;
    } else {
      sawMissing = true;
    }
  };

  const attach = (seq, via) => {
    addUniqueNum(antecedentSeqs, seq);
    if (parentSeq === null) {
      parentSeq = seq;
      linkVia = via;
    }
  };

  if (parentEventId) {
    const seqs = idx.byEvent.get(parentEventId);
    if (seqs && seqs.length > 0) {
      const via = outcomeReason === 'already_claimed' ? 'receipt_claim_conflict' : 'parent_event';
      attach(seqs[0], via);
    } else {
      markMissing('event:' + parentEventId, parentEventId);
    }
  }

  if (parentReceiptId) {
    const seqs = idx.byReceipt.get(parentReceiptId) ??
      idx.byDecision.get(parentReceiptId) ??
      idx.byEvent.get(parentReceiptId);
    if (seqs && seqs.length > 0) {
      attach(seqs[0], 'parent_receipt');
    } else {
      markMissing('receipt:' + parentReceiptId, parentReceiptId);
    }
  }

  if (kind === 'decision') {
    if (Array.isArray(knownEventIds)) {
      const sorted = [...new Set(knownEventIds)].sort(compareCodePoint);
      for (let i = 0; i < sorted.length; i += 1) {
        const eid = sorted[i];
        const seqs = idx.byEvent.get(eid);
        if (seqs && seqs.length > 0) {
          attach(seqs[0], 'known_event');
        } else {
          markMissing('event:' + eid, eid);
        }
      }
    }
    if (commandId) {
      const seqs = idx.byCommand.get(commandId);
      if (seqs && seqs.length > 0) attach(seqs[0], 'command');
    }
  } else {
    const needsPriorEvent = Boolean(
      duplicate ||
      retried ||
      (outcomeStatus === 'conflict' && outcomeReason === 'conflicting_event_payload')
    );
    if (needsPriorEvent && eventId) {
      const seqs = idx.byEvent.get(eventId);
      if (seqs && seqs.length > 0) {
        const via = duplicate ? 'event_duplicate' : (retried ? 'event_retry' : 'event_conflict');
        attach(seqs[seqs.length - 1], via);
      } else {
        markMissing('event:' + eventId, eventId);
      }
    }
    if (commandId) {
      const seqs = idx.byCommand.get(commandId);
      if (seqs && seqs.length > 0) attach(seqs[0], 'command');
    }
    const isOriginOutcome = outcomeStatus !== 'rejected' && outcomeStatus !== 'ignored';
    if (
      antecedentSeqs.length === 0 &&
      missingAntecedents.length === 0 &&
      (requireAntecedent || (isOriginOutcome && sourceKey === null && commandId === null && !parentEventId && !parentReceiptId))
    ) {
      markMissing('unanchored', null);
    }
  }

  if (kind === 'decision' && requireAntecedent && antecedentSeqs.length === 0 && missingAntecedents.length === 0) {
    markMissing('unanchored', null);
  }

  let antecedentStatus;
  if (sawMissing) antecedentStatus = 'missing';
  else if (sawEvicted) antecedentStatus = 'evicted';
  else if (sawRestored) antecedentStatus = 'restored';
  else if (antecedentSeqs.length > 0) antecedentStatus = 'linked';
  else antecedentStatus = 'root';

  if (missingAntecedents.length > MAX_ANTECEDENTS) {
    missingAntecedents.length = MAX_ANTECEDENTS;
  }
  return { parentSeq, antecedentSeqs, antecedentStatus, linkVia, missingAntecedents };
}

function safeReadStringField(obj, key) {
  const d = readOwnData(obj, key);
  if (!d.ok || !d.found || !isSafeString(d.value)) return null;
  return d.value;
}

function safeReadNonNegFiniteField(obj, key) {
  const d = readOwnData(obj, key);
  if (!d.ok || !d.found || !isNonNegFinite(d.value)) return null;
  return cleanZero(d.value);
}

function summarizeCommittedResult(rawFact, rawResult, threw, isAsync) {
  const eventId = safeReadStringField(rawFact, 'eventId');
  const type = safeReadStringField(rawFact, 'type');
  const actorId = safeReadStringField(rawFact, 'actorId');
  const sourceKey = safeReadStringField(rawFact, 'sourceKey');
  const targetKey = safeReadStringField(rawFact, 'targetKey');
  const gameSec = safeReadNonNegFiniteField(rawFact, 'gameSec');
  const payloadD = readOwnData(rawFact, 'payload');
  const payload = payloadD.ok && payloadD.found && isPlainRecord(payloadD.value) ? payloadD.value : null;
  const parentEventId = payload
    ? (safeReadStringField(payload, 'receiptEventId') ?? safeReadStringField(payload, 'parentEventId'))
    : null;
  const parentReceiptId = payload
    ? (safeReadStringField(payload, 'parentReceiptId') ?? safeReadStringField(payload, 'reportId'))
    : null;
  const payloadCommandId = payload ? safeReadStringField(payload, 'commandId') : null;

  let eventDigest = null;
  if (eventId && type && gameSec !== null && payload) {
    try {
      const factCopy = { eventId, type, actorId, sourceKey, targetKey, gameSec, payload: canonicalize(payload) };
      eventDigest = computeDeterministicHash128(JSON.stringify(factCopy));
    } catch {
      eventDigest = null;
    }
  }

  let ok = true;
  let status = 'settled';
  let reason = null;
  let code = null;
  let duplicate = false;
  let retried = false;
  let pending = false;
  let retryable = false;
  let ignored = false;
  let commandId = payloadCommandId;
  let receiptId = null;
  let claimKey = null;

  if (threw) {
    ok = false;
    status = 'rejected';
    reason = 'consumer_error';
  } else if (isAsync) {
    ok = false;
    status = 'rejected';
    reason = 'async_consumer_unsupported';
  } else if (rawResult === false) {
    ok = false;
    status = 'rejected';
    reason = 'consumer_rejected';
  } else if (rawResult !== null && typeof rawResult === 'object') {
    const okD = readOwnData(rawResult, 'ok');
    const dupD = readOwnData(rawResult, 'duplicate');
    const retD = readOwnData(rawResult, 'retried');
    const penD = readOwnData(rawResult, 'pending');
    const ignD = readOwnData(rawResult, 'ignored');
    const rtyD = readOwnData(rawResult, 'retryable');
    reason = safeReadStringField(rawResult, 'reason');
    code = safeReadStringField(rawResult, 'code');
    commandId = safeReadStringField(rawResult, 'commandId') ?? commandId;
    receiptId = safeReadStringField(rawResult, 'receiptId') ?? safeReadStringField(rawResult, 'transactionId');
    claimKey = safeReadStringField(rawResult, 'claimKey');
    const opD = readOwnData(rawResult, 'operation');
    if (opD.ok && opD.found && isPlainRecord(opD.value)) {
      receiptId = safeReadStringField(opD.value, 'opId') ?? receiptId;
    }
    if (okD.ok && okD.found && okD.value === false) {
      ok = false;
      retryable = Boolean(rtyD.ok && rtyD.value === true);
      pending = Boolean(penD.ok && penD.value === true);
      if (reason === 'conflicting_event_payload' || reason === 'already_claimed') status = 'conflict';
      else if (pending) status = 'pending';
      else status = 'rejected';
    } else {
      ok = true;
      duplicate = Boolean(dupD.ok && dupD.value === true);
      retried = Boolean(retD.ok && retD.value === true);
      ignored = Boolean(ignD.ok && ignD.value === true);
      status = duplicate ? 'duplicate' : (ignored ? 'ignored' : 'settled');
      if (!ignored) reason = null;
    }
  }

  return {
    kind: 'committed',
    status,
    ok,
    applied: ok && !duplicate && !ignored,
    duplicate,
    idempotentReplay: duplicate,
    retried,
    recovered: false,
    pending,
    retryable,
    ignored,
    reason,
    code,
    eventId,
    type,
    actorId,
    sourceKey,
    targetKey,
    gameSec,
    eventDigest,
    priorDigest: null,
    parentEventId,
    parentReceiptId,
    commandId,
    receiptId,
    claimKey,
    receiptClaimKey: null,
    creditStatus: null,
    tradeStatus: null,
    rewardStatus: null,
    deliveryTarget: null,
    cardId: null,
    itemId: null,
    quantity: null,
    witnessObserved: false,
    witnessCount: 0,
    matchedQuestCount: 0,
    signalRecorded: false,
    revision: null,
    previousRevision: null,
    evictedCount: 0,
  };
}

function scanSnapshotSafety(value, depth, seen) {
  if (value === null || typeof value === 'boolean') return { ok: true };
  if (typeof value === 'number') {
    return Number.isFinite(value) ? { ok: true } : fail('non_finite_number');
  }
  if (typeof value === 'string') {
    if (value.length > MAX_STRING_LEN || CONTROL_CHAR_RE.test(value)) return fail('invalid_string');
    if (SECRET_VALUE_RE.test(value)) return fail('forbidden_sensitive_value');
    return { ok: true };
  }
  if (typeof value !== 'object' || depth > MAX_JSON_DEPTH || seen.has(value)) {
    return fail('invalid_snapshot');
  }
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value, MAX_LIMIT)) return fail('invalid_snapshot');
      for (let i = 0; i < value.length; i += 1) {
        const res = scanSnapshotSafety(value[i], depth + 1, seen);
        if (!res.ok) return res;
      }
      return { ok: true };
    }
    if (!isPlainRecord(value)) return fail('invalid_snapshot');
    const keys = Reflect.ownKeys(value);
    if (keys.length > 256) return fail('invalid_snapshot');
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string') return fail('invalid_snapshot');
      if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property', { field: k });
      if (isForbiddenKey(k)) return fail('forbidden_sensitive_field', { field: k });
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail('accessor_property', { field: k });
      const res = scanSnapshotSafety(desc.value, depth + 1, seen);
      if (!res.ok) return res;
    }
    return { ok: true };
  } finally {
    seen.delete(value);
  }
}

/**
 * Creates a local-only, bounded causal trace collector.
 *
 * @param {object} [options={}]
 * @param {number} [options.limit=1024] Maximum retained entries before FIFO truncation.
 * @param {boolean} [options.enabled=true] Explicit local activation switch (`false` yields an inert pass-through trace).
 * @param {string | null} [options.worldId] Optional world label stamped onto entries when omitted.
 * @param {string} [options.policyVersion='decision_policy_v1'] Decision policy version recorded for replay checks.
 * @param {number | null} [options.generatorVersion=null] Optional world generator version recorded for replay checks.
 * @param {number} [options.maxCandidates=128] Maximum candidates captured per decision.
 * @param {number} [options.maxKnown=32] Maximum known records captured per decision.
 * @param {boolean} [options.redactPrivate=true] Alias/redact private records instead of rejecting or leaking them.
 * @param {Iterable<string> | ReadonlyArray<string>} [options.privateKeys] In-memory-only sensitive subject keys/IDs to alias (never serialized).
 */
export function createCausalTrace(options = {}) {
  const parsedOpts = readPlainRecord(options, 'invalid_options', CREATE_OPTIONS_KEYS);
  if (!parsedOpts.ok) {
    throw new TypeError(`createCausalTrace: ${parsedOpts.reason}`);
  }
  const opts = parsedOpts.value;
  if (opts.enabled !== undefined && typeof opts.enabled !== 'boolean') {
    throw new TypeError('createCausalTrace: enabled must be a boolean');
  }
  if (opts.redactPrivate !== undefined && typeof opts.redactPrivate !== 'boolean') {
    throw new TypeError('createCausalTrace: redactPrivate must be a boolean');
  }
  const enabled = opts.enabled !== false;
  const redactPrivate = opts.redactPrivate !== false;
  const limit = opts.limit === undefined ? DEFAULT_LIMIT : opts.limit;
  if (!isPosInt(limit) || limit > MAX_LIMIT) {
    throw new RangeError('createCausalTrace: invalid limit');
  }
  const maxCandidates = opts.maxCandidates === undefined ? DEFAULT_MAX_CANDIDATES : opts.maxCandidates;
  if (!isPosInt(maxCandidates) || maxCandidates > MAX_CANDIDATES_CAP) {
    throw new RangeError('createCausalTrace: invalid maxCandidates');
  }
  const maxKnown = opts.maxKnown === undefined ? DEFAULT_MAX_KNOWN : opts.maxKnown;
  if (!isPosInt(maxKnown) || maxKnown > MAX_KNOWN_CAP) {
    throw new RangeError('createCausalTrace: invalid maxKnown');
  }
  const worldRes = readNullableSafeString(opts.worldId, 'invalid_world_id');
  if (!worldRes.ok) throw new TypeError(`createCausalTrace: ${worldRes.reason}`);
  const defaultWorldId = worldRes.value;

  const policyVersion = opts.policyVersion === undefined ? DEFAULT_POLICY_VERSION : opts.policyVersion;
  if (!isSafeString(policyVersion, 128)) {
    throw new TypeError('createCausalTrace: invalid policyVersion');
  }
  const genRes = readNullableNonNegInt(opts.generatorVersion, 'invalid_generator_version');
  if (!genRes.ok) throw new TypeError('createCausalTrace: invalid generatorVersion');
  const defaultGeneratorVersion = genRes.value;

  const basePrivRes = collectPrivateSet(null, opts.privateKeys);
  if (!basePrivRes.ok) throw new TypeError('createCausalTrace: invalid privateKeys');
  const basePrivateKeys = basePrivRes.set;

  let disposed = false;
  let nextSeq = 1;
  let totalRecorded = 0;
  let droppedCount = 0;
  let rejectedRecords = 0;
  let observerErrors = 0;
  let restoreCount = 0;
  let restoreEpoch = 0;
  let uncoveredCount = 0;
  let aliasSeq = 0;
  const entries = [];
  const index = createRetainedIndex();
  const aliasByKey = new Map();
  const aliasById = new Map();
  const commitStack = [];

  function shouldAlias(raw, privSet) {
    if (!raw || typeof raw !== 'string') return false;
    if (privSet.size > 0) {
      if (privSet.has(raw)) return true;
      const tuple = parseSubjectKeyTuple(raw);
      if (tuple && privSet.has(tuple.id)) return true;
    }
    return false;
  }

  function aliasKey(raw) {
    let existing = aliasByKey.get(raw);
    if (!existing) {
      aliasSeq += 1;
      existing = JSON.stringify(['__priv__', 'alias', 'k' + aliasSeq]);
      aliasByKey.set(raw, existing);
    }
    return existing;
  }

  function aliasId(raw) {
    let existing = aliasById.get(raw);
    if (!existing) {
      aliasSeq += 1;
      existing = 'priv_id_' + aliasSeq;
      aliasById.set(raw, existing);
    }
    return existing;
  }

  function maskKey(raw, privSet, counter) {
    if (raw === null) return null;
    if (shouldAlias(raw, privSet)) {
      counter.aliased += 1;
      return aliasKey(raw);
    }
    return raw;
  }

  function maskId(raw, privSet, counter) {
    if (raw === null) return null;
    if (shouldAlias(raw, privSet)) {
      counter.aliased += 1;
      return aliasId(raw);
    }
    return raw;
  }

  function pushEntry(entry) {
    const finalized = { ...entry, entryDigest: '' };
    finalized.entryDigest = computeEntryDigest(finalized);
    entries.push(finalized);
    indexEntry(index, finalized);
    totalRecorded += 1;
    while (entries.length > limit) {
      const evicted = entries.shift();
      unindexEntry(index, evicted);
      droppedCount += 1;
    }
    return finalized;
  }

  function resolveTiming(raw, parsedFrame) {
    const f = parsedFrame;
    const tickRes = readNullableNonNegInt(raw.logicalTick, 'invalid_logical_tick');
    if (!tickRes.ok) return tickRes;
    const secRes = readNullableNonNegFinite(raw.gameSec, 'invalid_game_sec');
    if (!secRes.ok) return secRes;
    const msRes = readNullableNonNegFinite(raw.simMs, 'invalid_sim_ms');
    if (!msRes.ok) return msRes;
    const roundRes = readNullableNonNegInt(raw.round, 'invalid_round');
    if (!roundRes.ok) return roundRes;
    const worldR = readNullableSafeString(raw.worldId, 'invalid_world_id');
    if (!worldR.ok) return worldR;
    let authority = null;
    if (raw.authority !== undefined && raw.authority !== null) {
      if (typeof raw.authority !== 'string' || !VALID_AUTHORITIES.has(raw.authority)) return fail('invalid_authority');
      authority = raw.authority;
    } else if (f?.authority) {
      authority = f.authority;
    }
    const pv = raw.policyVersion === undefined || raw.policyVersion === null ? policyVersion : raw.policyVersion;
    if (!isSafeString(pv, 128)) return fail('invalid_policy_version');
    const gvRes = readNullableNonNegInt(raw.generatorVersion, 'invalid_generator_version');
    if (!gvRes.ok) return gvRes;
    return {
      ok: true,
      value: {
        logicalTick: tickRes.value ?? f?.tick ?? null,
        gameSec: secRes.value ?? f?.gameSec ?? null,
        simMs: msRes.value ?? f?.simMs ?? null,
        round: roundRes.value ?? f?.round ?? null,
        authority,
        worldId: worldR.value ?? f?.worldId ?? defaultWorldId,
        policyVersion: pv,
        generatorVersion: gvRes.value ?? defaultGeneratorVersion,
      },
    };
  }

  function recordRestore(raw) {
    const rec = readPlainRecord(raw, 'invalid_restore', RECORD_RESTORE_KEYS);
    if (!rec.ok) return rec;
    const r = rec.value;
    const status = r.status === undefined ? 'restored' : r.status;
    if (!VALID_RESTORE_STATUSES.has(status)) return fail('invalid_restore_status');
    const frameRes = extractSafeFrame(r.frame);
    if (!frameRes.ok) return frameRes;
    const timingRes = resolveTiming(r, frameRes.value);
    if (!timingRes.ok) return timingRes;
    const revRes = readNullableNonNegInt(r.revision, 'invalid_revision');
    const prevRevRes = readNullableNonNegInt(r.previousRevision, 'invalid_revision');
    const cntRes = readNullableNonNegInt(r.recordCount, 'invalid_count');
    const pendRes = readNullableNonNegInt(r.pendingCount, 'invalid_count');
    const setRes = readNullableNonNegInt(r.settledCount, 'invalid_count');
    if (!revRes.ok || !prevRevRes.ok || !cntRes.ok || !pendRes.ok || !setRes.ok) {
      return fail('invalid_restore');
    }

    if (status === 'restored') {
      restoreEpoch += 1;
      restoreCount += 1;
    } else if (restoreEpoch > 0) {
      restoreEpoch -= 1;
      restoreCount += 1;
    } else {
      restoreCount += 1;
    }

    const seq = nextSeq;
    nextSeq += 1;
    const entry = pushEntry({
      seq,
      kind: 'restore',
      verification: 'boundary',
      ...timingRes.value,
      restoreEpoch,
      recovered: true,
      eventId: null,
      parentEventId: null,
      parentReceiptId: null,
      decisionId: null,
      sourceKey: null,
      targetKey: null,
      actorId: null,
      commandId: null,
      receiptId: null,
      claimKey: null,
      receiptClaimKey: null,
      parentSeq: null,
      antecedentSeqs: [],
      antecedentStatus: 'root',
      linkVia: null,
      missingAntecedents: [],
      restore: {
        pendingCount: pendRes.value,
        previousRevision: prevRevRes.value,
        recordCount: cntRes.value,
        revision: revRes.value,
        settledCount: setRes.value,
        status,
      },
    });
    return Object.freeze({
      ok: true,
      seq: entry.seq,
      kind: entry.kind,
      verification: entry.verification,
      antecedentStatus: entry.antecedentStatus,
      truncated: droppedCount > 0,
    });
  }

  function recordDecision(raw) {
    const rec = readPlainRecord(raw, 'invalid_decision', RECORD_DECISION_KEYS);
    if (!rec.ok) return rec;
    const r = rec.value;
    const privRes = collectPrivateSet(basePrivateKeys, r.privateKeys);
    if (!privRes.ok) return privRes;
    const privSet = privRes.set;
    const counter = { aliased: 0 };

    const safeFrameRes = extractSafeFrame(r.frame);
    if (!safeFrameRes.ok) return safeFrameRes;
    const timingRes = resolveTiming(r, safeFrameRes.value);
    if (!timingRes.ok) return timingRes;

    const decisionIdR = readNullableSafeString(r.decisionId, 'invalid_decision_id');
    const eventIdR = readNullableSafeString(r.eventId, 'invalid_event_id');
    const parentEventR = readNullableSafeString(r.parentEventId ?? r.causeEventId, 'invalid_parent_event_id');
    const parentReceiptR = readNullableSafeString(r.parentReceiptId, 'invalid_parent_receipt_id');
    const sourceKeyR = readNullableSafeString(r.sourceKey, 'invalid_source_key');
    const targetKeyR = readNullableSafeString(r.targetKey, 'invalid_target_key');
    const actorIdR = readNullableSafeString(r.actorId, 'invalid_actor_id');
    const commandIdR = readNullableSafeString(r.commandId, 'invalid_command_id');
    const receiptIdR = readNullableSafeString(r.receiptId, 'invalid_receipt_id');
    const claimKeyR = readNullableSafeString(r.claimKey, 'invalid_claim_key');
    const covReasonR = readNullableSafeString(r.coverageReason, 'invalid_coverage_reason');
    for (const check of [
      decisionIdR, eventIdR, parentEventR, parentReceiptR,
      sourceKeyR, targetKeyR, actorIdR, commandIdR, receiptIdR, claimKeyR, covReasonR,
    ]) {
      if (!check.ok) return check;
    }

    const explicitUncovered = r.uncovered === true;
    const isOpaquePlanner = covReasonR.value === 'opaque_planner_candidates' ||
      covReasonR.value === 'forced_goal' ||
      covReasonR.value === 'subject_rejected';

    let cleanSelf = null;
    let cleanCandidates = [];
    let cleanKnown = [];
    let cleanDecisionFrame = null;
    let cleanRolls = [];
    let hasRoll = false;
    let omittedKnownCount = 0;
    let unprojectablePrivate = false;
    const knownEventIds = [];
    const candidatesById = new Map();

    if (!explicitUncovered || (r.self !== undefined && r.candidates !== undefined && r.frame !== undefined)) {
      const dfRes = parseDecisionFrame(r.frame);
      if (!dfRes.ok) {
        if (!explicitUncovered) return dfRes;
      } else {
        cleanDecisionFrame = dfRes.value;
      }

      if (r.self !== undefined) {
        const sRec = readPlainRecord(r.self, 'invalid_self');
        if (!sRec.ok || !hasExactKeys(sRec.keys, SUBJECT_KEYS)) {
          if (!explicitUncovered) return fail(sRec.ok ? 'invalid_self' : sRec.reason);
        } else {
          const s = sRec.value;
          if (!isSafeString(s.key) || !isSafeString(s.kind, 128)) {
            if (!explicitUncovered) return fail('invalid_self');
          } else {
            const tagsR = parseTagList(s.tags, 'invalid_self');
            const valsR = parseNumericMap(s.values, 'invalid_self');
            if (!tagsR.ok || !valsR.ok) {
              if (!explicitUncovered) return tagsR.ok ? valsR : tagsR;
            } else {
              const filteredTags = redactPrivate
                ? tagsR.value.filter((t) => !PRIVATE_TAGS.has(t))
                : tagsR.value;
              cleanSelf = {
                key: maskKey(s.key, privSet, counter),
                kind: s.kind,
                tags: filteredTags,
                values: valsR.value,
              };
            }
          }
        }
      } else if (!explicitUncovered) {
        return fail('invalid_self');
      }

      if (r.candidates !== undefined) {
        if (!isDensePlainArray(r.candidates, maxCandidates)) {
          if (!explicitUncovered) return fail('invalid_candidates');
        } else {
          const seenIds = new Set();
          for (let i = 0; i < r.candidates.length; i += 1) {
            const cRec = readPlainRecord(r.candidates[i], 'invalid_candidate');
            if (!cRec.ok || !hasExactKeys(cRec.keys, CANDIDATE_KEYS)) {
              return fail(cRec.ok ? 'invalid_candidate' : cRec.reason);
            }
            const c = cRec.value;
            if (!isSafeString(c.id, 256) || seenIds.has(c.id)) {
              return fail(seenIds.has(c.id) ? 'duplicate_candidate_id' : 'invalid_candidate');
            }
            if (!isSafeString(c.verb, 128) || hasOwn(Object.prototype, c.verb) || !isFiniteNum(c.score)) {
              return fail('invalid_candidate');
            }
            if (c.targetKey !== null && !isSafeString(c.targetKey)) return fail('invalid_candidate');
            const featR = parseNumericMap(c.features, 'invalid_candidate');
            if (!featR.ok) return featR;
            seenIds.add(c.id);
            const entry = {
              features: featR.value,
              id: c.id,
              score: cleanZero(c.score),
              targetKey: maskKey(c.targetKey, privSet, counter),
              verb: c.verb,
            };
            cleanCandidates.push(entry);
            candidatesById.set(c.id, entry);
          }
          cleanCandidates.sort((a, b) => compareCodePoint(a.id, b.id));
        }
      } else if (!explicitUncovered) {
        return fail('invalid_candidates');
      }

      const rawKnown = r.known === undefined ? [] : r.known;
      if (!isDensePlainArray(rawKnown, maxKnown)) {
        if (!explicitUncovered) return fail('invalid_known');
      } else {
        const seenKnown = new Set();
        const candidateKeys = new Set(cleanCandidates.map((c) => c.targetKey).filter(Boolean));
        for (let i = 0; i < rawKnown.length; i += 1) {
          const kRec = readPlainRecord(rawKnown[i], 'invalid_known_record', KNOWN_ALLOWED_KEYS);
          if (!kRec.ok) return kRec;
          const k = kRec.value;
          if (!hasOwn(k, 'key') || !hasOwn(k, 'observedAt') || !hasOwn(k, 'expiresAt')) {
            return fail('invalid_known_record');
          }
          if (!isSafeString(k.key) || !isNonNegFinite(k.observedAt)) return fail('invalid_known_record');
          if (k.expiresAt !== null && (!isNonNegFinite(k.expiresAt) || k.expiresAt < k.observedAt)) {
            return fail('invalid_known_record');
          }
          let kTags = null;
          if (k.tags !== undefined) {
            const ktR = parseTagList(k.tags, 'invalid_known_record');
            if (!ktR.ok) return ktR;
            kTags = ktR.value;
          }
          const hasPrivateTag = Boolean(kTags && kTags.some((t) => PRIVATE_TAGS.has(t)));
          const isSecretRole = k.role === 'secret' || k.kind === 'secret';
          const isPrivateRecord = redactPrivate && (hasPrivateTag || isSecretRole);

          const rawEventId = isSafeString(k.eventId) ? k.eventId : null;
          if (rawEventId !== null) {
            const dk = JSON.stringify([k.key, rawEventId, k.role ?? '']);
            if (seenKnown.has(dk)) return fail('duplicate_known_record');
            seenKnown.add(dk);
          }

          if (isPrivateRecord) {
            const keyAliased = shouldAlias(k.key, privSet);
            const hasValence = isFiniteNum(k.valence);
            // Keep a private record only when numeric valence preserves chooseIntent scoring
            // (DecisionPolicy skips role/outcome/kind when valence is set) and its key can be
            // aliased without breaking a public candidate's targetKey match.
            if (hasValence && (keyAliased || !candidateKeys.has(k.key))) {
              const projectedKey = aliasKey(k.key);
              const proj = {
                expiresAt: k.expiresAt === null ? null : cleanZero(k.expiresAt),
                key: projectedKey,
                observedAt: cleanZero(k.observedAt),
                valence: cleanZero(Math.max(-1, Math.min(1, k.valence))),
              };
              if (k.weight !== undefined) {
                if (!isNonNegFinite(k.weight)) return fail('invalid_known_record');
                proj.weight = cleanZero(Math.min(2, k.weight));
              }
              if (k.visible !== undefined) {
                if (typeof k.visible !== 'boolean') return fail('invalid_known_record');
                proj.visible = k.visible;
              }
              counter.aliased += 1;
              cleanKnown.push(proj);
            } else {
              omittedKnownCount += 1;
              unprojectablePrivate = true;
            }
            continue;
          }

          const out = {
            expiresAt: k.expiresAt === null ? null : cleanZero(k.expiresAt),
            key: maskKey(k.key, privSet, counter),
            observedAt: cleanZero(k.observedAt),
          };
          const sortedKeys = [...kRec.keys].sort(compareCodePoint);
          for (let j = 0; j < sortedKeys.length; j += 1) {
            const fk = sortedKeys[j];
            if (fk === 'key' || fk === 'observedAt' || fk === 'expiresAt') continue;
            const fv = k[fk];
            if (KNOWN_STRING_FIELDS.has(fk)) {
              if (fv === null) {
                if (fk !== 'sourceKey' && fk !== 'targetKey' && fk !== 'actorId') return fail('invalid_known_record');
                out[fk] = null;
              } else if (isSafeString(fv)) {
                if (fk === 'sourceKey' || fk === 'targetKey') out[fk] = maskKey(fv, privSet, counter);
                else if (fk === 'actorId') out[fk] = maskId(fv, privSet, counter);
                else if (fk === 'eventId') {
                  out[fk] = fv;
                  knownEventIds.push(fv);
                } else {
                  out[fk] = fv;
                }
              } else {
                return fail(typeof fv === 'string' && SECRET_VALUE_RE.test(fv) ? 'forbidden_sensitive_value' : 'invalid_known_record');
              }
            } else if (fk === 'valence') {
              if (!isFiniteNum(fv)) return fail('invalid_known_record');
              out.valence = cleanZero(fv);
            } else if (fk === 'weight') {
              if (!isNonNegFinite(fv)) return fail('invalid_known_record');
              out.weight = cleanZero(fv);
            } else if (fk === 'visible') {
              if (typeof fv !== 'boolean') return fail('invalid_known_record');
              out.visible = fv;
            } else if (fk === 'tags') {
              out.tags = kTags;
            }
          }
          cleanKnown.push(out);
        }
        cleanKnown.sort(compareKnown);
      }

      const rollsR = parseRolls(r.rolls);
      if (!rollsR.ok) return rollsR;
      cleanRolls = rollsR.value;
      if (r.hasRoll !== undefined && typeof r.hasRoll !== 'boolean') return fail('invalid_rolls');
      hasRoll = r.hasRoll !== undefined ? r.hasRoll : cleanRolls.length > 0;
    }

    const rawChoice = hasOwn(r, 'recordedChoice') ? r.recordedChoice : (hasOwn(r, 'choice') ? r.choice : null);
    const choiceR = normalizeChoice(rawChoice, candidatesById);
    if (!choiceR.ok) return choiceR;
    const cleanChoice = {
      ...choiceR.value,
      targetKey: maskKey(choiceR.value.targetKey, privSet, counter),
    };

    const canRecompute = Boolean(
      !explicitUncovered &&
      !unprojectablePrivate &&
      cleanSelf !== null &&
      cleanDecisionFrame !== null
    );
    const verification = canRecompute ? 'recompute' : 'uncovered';
    let coverage;
    if (canRecompute) {
      coverage = counter.aliased > 0 ? 'aliased_local' : 'full';
    } else if (isOpaquePlanner) {
      coverage = 'opaque_planner';
    } else {
      coverage = 'uncovered_private';
    }
    if (verification === 'uncovered') uncoveredCount += 1;

    const privateRedactions = counter.aliased > 0 || omittedKnownCount > 0 || !canRecompute
      ? {
        aliasedCount: counter.aliased,
        omittedKnownCount,
        reason: covReasonR.value ?? (unprojectablePrivate ? 'private_fact_cannot_project' : (explicitUncovered ? 'explicit_uncovered' : null)),
      }
      : null;

    const inputObj = canRecompute
      ? {
        candidates: cleanCandidates,
        frame: cleanDecisionFrame,
        hasRoll,
        known: cleanKnown,
        rolls: cleanRolls,
        self: cleanSelf,
      }
      : null;

    const maskedSource = maskKey(sourceKeyR.value ?? cleanSelf?.key ?? null, privSet, counter);
    const maskedTarget = maskKey(targetKeyR.value ?? cleanChoice.targetKey ?? null, privSet, counter);
    const maskedActor = maskId(actorIdR.value, privSet, counter);
    const recovered = r.recovered === true;
    const links = resolveAntecedents(index, {
      kind: 'decision',
      eventId: eventIdR.value,
      parentEventId: parentEventR.value,
      parentReceiptId: parentReceiptR.value,
      commandId: commandIdR.value,
      sourceKey: maskedSource,
      knownEventIds,
      outcomeStatus: null,
      outcomeReason: null,
      duplicate: false,
      retried: false,
      recovered,
      restoreEpoch,
      requireAntecedent: r.requireAntecedent === true,
    });

    const seq = nextSeq;
    nextSeq += 1;
    const entry = pushEntry({
      seq,
      kind: 'decision',
      verification,
      logicalTick: timingRes.value.logicalTick ?? cleanDecisionFrame?.tick ?? null,
      gameSec: timingRes.value.gameSec ?? cleanDecisionFrame?.gameSec ?? null,
      simMs: timingRes.value.simMs,
      round: timingRes.value.round,
      authority: timingRes.value.authority,
      worldId: timingRes.value.worldId,
      policyVersion: timingRes.value.policyVersion,
      generatorVersion: timingRes.value.generatorVersion,
      restoreEpoch,
      recovered,
      eventId: eventIdR.value,
      parentEventId: parentEventR.value,
      parentReceiptId: parentReceiptR.value,
      decisionId: decisionIdR.value,
      sourceKey: maskedSource,
      targetKey: maskedTarget,
      actorId: maskedActor,
      commandId: commandIdR.value,
      receiptId: receiptIdR.value,
      claimKey: claimKeyR.value,
      receiptClaimKey: null,
      ...links,
      coverage,
      privateRedactions,
      input: inputObj,
      recordedChoice: cleanChoice,
      inputDigest: inputObj ? digestOf(inputObj) : null,
      choiceDigest: digestOf(cleanChoice),
    });

    return Object.freeze({
      ok: true,
      seq: entry.seq,
      kind: entry.kind,
      verification: entry.verification,
      coverage: entry.coverage,
      antecedentStatus: entry.antecedentStatus,
      truncated: droppedCount > 0,
    });
  }

  function recordSettlement(raw, kind) {
    const rec = readPlainRecord(raw, 'invalid_settlement', RECORD_SETTLEMENT_KEYS);
    if (!rec.ok) return rec;
    const r = rec.value;
    const privRes = collectPrivateSet(basePrivateKeys, r.privateKeys);
    if (!privRes.ok) return privRes;
    const privSet = privRes.set;
    const counter = { aliased: 0 };

    if (!VALID_CONSEQUENCE_STATUSES.has(r.status)) return fail('invalid_status');
    const frameRes = extractSafeFrame(r.frame);
    if (!frameRes.ok) return frameRes;
    const timingRes = resolveTiming(r, frameRes.value);
    if (!timingRes.ok) return timingRes;

    const eventIdR = readNullableSafeString(r.eventId, 'invalid_event_id');
    const typeR = readNullableSafeString(r.type, 'invalid_fact_type');
    const actorIdR = readNullableSafeString(r.actorId, 'invalid_actor_id');
    const sourceKeyR = readNullableSafeString(r.sourceKey, 'invalid_source_key');
    const targetKeyR = readNullableSafeString(r.targetKey, 'invalid_target_key');
    const parentEventR = readNullableSafeString(r.parentEventId, 'invalid_parent_event_id');
    const parentReceiptR = readNullableSafeString(r.parentReceiptId, 'invalid_parent_receipt_id');
    const decisionIdR = readNullableSafeString(r.decisionId, 'invalid_decision_id');
    const commandIdR = readNullableSafeString(r.commandId, 'invalid_command_id');
    const receiptIdR = readNullableSafeString(r.receiptId, 'invalid_receipt_id');
    const claimKeyR = readNullableSafeString(r.claimKey, 'invalid_claim_key');
    const receiptClaimKeyR = readNullableSafeString(r.receiptClaimKey, 'invalid_receipt_claim_key');
    const reasonR = readNullableSafeString(r.reason, 'invalid_reason');
    const codeR = readNullableSafeString(r.code, 'invalid_code');
    const creditStatusR = readNullableSafeString(r.creditStatus, 'invalid_credit_status');
    const tradeStatusR = readNullableSafeString(r.tradeStatus, 'invalid_trade_status');
    const rewardStatusR = readNullableSafeString(r.rewardStatus, 'invalid_reward_status');
    const deliveryTargetR = readNullableSafeString(r.deliveryTarget, 'invalid_delivery_target');
    const cardIdR = readNullableSafeString(r.cardId, 'invalid_card_id');
    const itemIdR = readNullableSafeString(r.itemId, 'invalid_item_id');
    const eventDigestR = readNullableDigest(r.eventDigest, 'invalid_event_digest');
    const priorDigestR = readNullableDigest(r.priorDigest, 'invalid_prior_digest');
    const resultDigestR = readNullableDigest(r.resultDigest, 'invalid_result_digest');
    const qtyR = readNullableNonNegInt(r.quantity, 'invalid_quantity');
    const revR = readNullableNonNegInt(r.revision, 'invalid_revision');
    const prevRevR = readNullableNonNegInt(r.previousRevision, 'invalid_revision');
    const evictedR = readNullableNonNegInt(r.evictedCount, 'invalid_count');
    const witCntR = readNullableNonNegInt(r.witnessCount, 'invalid_count');
    const qCntR = readNullableNonNegInt(r.matchedQuestCount, 'invalid_count');

    for (const check of [
      eventIdR, typeR, actorIdR, sourceKeyR, targetKeyR, parentEventR, parentReceiptR,
      decisionIdR, commandIdR, receiptIdR, claimKeyR, receiptClaimKeyR, reasonR, codeR,
      creditStatusR, tradeStatusR, rewardStatusR, deliveryTargetR, cardIdR, itemIdR,
      eventDigestR, priorDigestR, resultDigestR, qtyR, revR, prevRevR, evictedR, witCntR, qCntR,
    ]) {
      if (!check.ok) return check;
    }

    const ok = r.ok === true;
    const duplicate = r.duplicate === true;
    const retried = r.retried === true;
    const recovered = r.recovered === true;
    const maskedSource = maskKey(sourceKeyR.value, privSet, counter);
    const maskedTarget = maskKey(targetKeyR.value, privSet, counter);
    const maskedActor = maskId(actorIdR.value, privSet, counter);

    const outcome = {
      applied: r.applied === true,
      cardId: cardIdR.value,
      code: codeR.value,
      creditStatus: creditStatusR.value,
      deliveryTarget: deliveryTargetR.value,
      duplicate,
      evictedCount: evictedR.value ?? 0,
      idempotentReplay: r.idempotentReplay === true,
      ignored: r.ignored === true,
      itemId: itemIdR.value,
      matchedQuestCount: qCntR.value ?? 0,
      ok,
      pending: r.pending === true || r.status === 'pending',
      previousRevision: prevRevR.value,
      quantity: qtyR.value,
      reason: reasonR.value,
      retried,
      retryable: r.retryable === true,
      revision: revR.value,
      rewardStatus: rewardStatusR.value,
      signalRecorded: r.signalRecorded === true,
      status: r.status,
      tradeStatus: tradeStatusR.value,
      type: typeR.value,
      witnessCount: witCntR.value ?? 0,
      witnessObserved: r.witnessObserved === true,
    };

    const computedDigest = computeSettlementDigest({
      eventId: eventIdR.value,
      eventDigest: eventDigestR.value,
      type: outcome.type,
      status: outcome.status,
      ok: outcome.ok,
      reason: outcome.reason,
      code: outcome.code,
      commandId: commandIdR.value,
      receiptId: receiptIdR.value,
      claimKey: claimKeyR.value,
      creditStatus: outcome.creditStatus,
      tradeStatus: outcome.tradeStatus,
      rewardStatus: outcome.rewardStatus,
      deliveryTarget: outcome.deliveryTarget,
      cardId: outcome.cardId,
      itemId: outcome.itemId,
      quantity: outcome.quantity,
      witnessObserved: outcome.witnessObserved,
      witnessCount: outcome.witnessCount,
      matchedQuestCount: outcome.matchedQuestCount,
      signalRecorded: outcome.signalRecorded,
    });
    if (resultDigestR.value !== null && resultDigestR.value !== computedDigest) {
      return fail('result_digest_mismatch');
    }

    const links = resolveAntecedents(index, {
      kind,
      eventId: eventIdR.value,
      parentEventId: parentEventR.value,
      parentReceiptId: parentReceiptR.value,
      commandId: commandIdR.value,
      sourceKey: maskedSource,
      knownEventIds: null,
      outcomeStatus: outcome.status,
      outcomeReason: outcome.reason,
      duplicate,
      retried,
      recovered,
      restoreEpoch,
      requireAntecedent: r.requireAntecedent === true,
    });

    const seq = nextSeq;
    nextSeq += 1;
    const entry = pushEntry({
      seq,
      kind,
      verification: 'digest',
      ...timingRes.value,
      restoreEpoch,
      recovered,
      eventId: eventIdR.value,
      parentEventId: parentEventR.value,
      parentReceiptId: parentReceiptR.value,
      decisionId: decisionIdR.value,
      sourceKey: maskedSource,
      targetKey: maskedTarget,
      actorId: maskedActor,
      commandId: commandIdR.value,
      receiptId: receiptIdR.value,
      claimKey: claimKeyR.value,
      receiptClaimKey: receiptClaimKeyR.value,
      ...links,
      outcome,
      eventDigest: eventDigestR.value,
      priorDigest: priorDigestR.value,
      resultDigest: computedDigest,
    });

    return Object.freeze({
      ok: true,
      seq: entry.seq,
      kind: entry.kind,
      verification: entry.verification,
      status: entry.outcome.status,
      antecedentStatus: entry.antecedentStatus,
      truncated: droppedCount > 0,
    });
  }

  function record(rawEntry) {
    if (!enabled) return fail('disabled');
    if (disposed) return fail('disposed');
    try {
      if (!isPlainRecord(rawEntry)) {
        rejectedRecords += 1;
        return fail('invalid_entry');
      }
      const kindD = readOwnData(rawEntry, 'kind');
      if (!kindD.ok || !kindD.found || typeof kindD.value !== 'string' || !VALID_ENTRY_KINDS.has(kindD.value)) {
        rejectedRecords += 1;
        return fail('invalid_entry_kind');
      }
      let res;
      if (kindD.value === 'decision') res = recordDecision(rawEntry);
      else if (kindD.value === 'consequence') res = recordSettlement(rawEntry, 'consequence');
      else if (kindD.value === 'committed') res = recordSettlement(rawEntry, 'committed');
      else res = recordRestore(rawEntry);
      if (!res.ok) rejectedRecords += 1;
      return res;
    } catch {
      observerErrors += 1;
      return fail('observer_error');
    }
  }

  function onOutcome(outcome) {
    if (!enabled || disposed) return;
    try {
      if (commitStack.length > 0 && isPlainRecord(outcome)) {
        const kd = readOwnData(outcome, 'kind');
        if (kd.ok && kd.value === 'consequence') {
          const top = commitStack[commitStack.length - 1];
          if (top.buffered.length < limit + 64) {
            top.buffered.push(outcome);
          }
          return;
        }
      }
      const res = record(outcome);
      if (!res.ok && res.reason === 'observer_error') observerErrors += 1;
    } catch {
      observerErrors += 1;
    }
  }

  function wrapOnCommitted(consumer, wrapOptions) {
    if (typeof consumer !== 'function') {
      throw new TypeError('wrapOnCommitted requires a consumer function');
    }
    let getFrame = null;
    let overrideWorldId = null;
    let overrideAuthority = null;
    if (typeof wrapOptions === 'function') {
      getFrame = wrapOptions;
    } else if (wrapOptions !== undefined) {
      const parsed = readPlainRecord(wrapOptions, 'invalid_options', WRAP_COMMITTED_OPTIONS_KEYS);
      if (!parsed.ok) throw new TypeError(`wrapOnCommitted: ${parsed.reason}`);
      const wo = parsed.value;
      if (wo.getFrame !== undefined && typeof wo.getFrame !== 'function') {
        throw new TypeError('wrapOnCommitted: getFrame must be a function');
      }
      getFrame = wo.getFrame ?? null;
      const wr = readNullableSafeString(wo.worldId, 'invalid_world_id');
      if (!wr.ok) throw new TypeError('wrapOnCommitted: invalid worldId');
      overrideWorldId = wr.value;
      if (wo.authority !== undefined && wo.authority !== null) {
        if (typeof wo.authority !== 'string' || !VALID_AUTHORITIES.has(wo.authority)) {
          throw new TypeError('wrapOnCommitted: invalid authority');
        }
        overrideAuthority = wo.authority;
      }
    }
    if (!enabled) return consumer;

    return function tracedOnCommitted(fact) {
      if (disposed) return consumer(fact);
      let activeFrame = null;
      if (getFrame) {
        try {
          const rawF = getFrame(fact);
          const ef = extractSafeFrame(rawF);
          if (ef.ok) activeFrame = ef.value;
        } catch {
          observerErrors += 1;
        }
      }
      const scope = { buffered: [] };
      commitStack.push(scope);
      let result;
      let threw = false;
      let thrownError;
      try {
        result = consumer(fact);
      } catch (err) {
        threw = true;
        thrownError = err;
      } finally {
        commitStack.pop();
      }

      try {
        const isAsync = !threw && isThenable(result);
        const summary = summarizeCommittedResult(fact, result, threw, isAsync);
        if (activeFrame) summary.frame = activeFrame;
        if (overrideWorldId && !summary.worldId) summary.worldId = overrideWorldId;
        if (overrideAuthority && !summary.authority) summary.authority = overrideAuthority;

        const enrich = (item) => {
          const frameD = readOwnData(item, 'frame');
          const needsFrame = activeFrame && (!frameD.ok || frameD.value === null || frameD.value === undefined);
          if (!needsFrame && !overrideWorldId && !overrideAuthority) return item;
          const copy = { ...item };
          if (needsFrame) copy.frame = activeFrame;
          if (overrideWorldId && !copy.worldId) copy.worldId = overrideWorldId;
          if (overrideAuthority && !copy.authority) copy.authority = overrideAuthority;
          return copy;
        };

        const buf = scope.buffered;
        const singleSameEvent = buf.length === 1 &&
          safeReadStringField(buf[0], 'eventId') === summary.eventId &&
          summary.eventId !== null;
        if (singleSameEvent) {
          const innerOkD = readOwnData(buf[0], 'ok');
          const innerOk = innerOkD.ok && innerOkD.value === true;
          record(enrich(buf[0]));
          if (threw || isAsync || innerOk !== summary.ok) {
            record(summary);
          }
        } else if (buf.length >= 1) {
          // Multi-item split or child consequence: emit parent first so parentEventId resolves.
          if (summary.eventId !== null) {
            const hasDifferentChild = buf.some((b) => safeReadStringField(b, 'eventId') !== summary.eventId);
            if (hasDifferentChild) record(summary);
          }
          for (let i = 0; i < buf.length; i += 1) {
            record(enrich(buf[i]));
          }
          if (threw || isAsync) record(summary);
        } else {
          record(summary);
        }
      } catch {
        observerErrors += 1;
      }

      if (threw) throw thrownError;
      return result;
    };
  }

  function wrapDecide(decideFn, wrapOptions) {
    if (typeof decideFn !== 'function') {
      throw new TypeError('wrapDecide requires a function');
    }
    let mode = 'intent';
    let staticMeta = null;
    let getMeta = null;
    let extraPrivate = null;
    if (wrapOptions !== undefined) {
      const parsed = readPlainRecord(wrapOptions, 'invalid_options', WRAP_DECIDE_OPTIONS_KEYS);
      if (!parsed.ok) throw new TypeError(`wrapDecide: ${parsed.reason}`);
      const wo = parsed.value;
      if (wo.mode !== undefined) {
        if (wo.mode !== 'intent' && wo.mode !== 'npc') throw new TypeError('wrapDecide: mode must be intent or npc');
        mode = wo.mode;
      }
      if (wo.meta !== undefined) {
        const mr = readPlainRecord(wo.meta, 'invalid_meta');
        if (!mr.ok) throw new TypeError('wrapDecide: invalid meta');
        staticMeta = mr.value;
      }
      if (wo.getMeta !== undefined) {
        if (typeof wo.getMeta !== 'function') throw new TypeError('wrapDecide: getMeta must be a function');
        getMeta = wo.getMeta;
      }
      extraPrivate = wo.privateKeys;
    }
    if (!enabled) return decideFn;

    const readCallMeta = (...args) => {
      const out = staticMeta ? { ...staticMeta } : {};
      if (getMeta) {
        try {
          const dyn = getMeta(...args);
          const dr = readPlainRecord(dyn, 'invalid_meta');
          if (dr.ok) Object.assign(out, dr.value);
        } catch {
          observerErrors += 1;
        }
      }
      if (extraPrivate !== undefined && out.privateKeys === undefined) out.privateKeys = extraPrivate;
      return out;
    };

    const targetDesc = Object.getOwnPropertyDescriptor(decideFn, 'wrappedTarget');
    const wrappedTarget = targetDesc && hasOwn(targetDesc, 'value') && typeof targetDesc.value === 'function'
      ? targetDesc.value
      : decideFn;
    const attachWrappedTarget = (fn) => {
      Object.defineProperty(fn, 'wrappedTarget', {
        value: wrappedTarget,
        enumerable: false,
        writable: false,
        configurable: false,
      });
      return fn;
    };

    const makeRollSpy = (rawRoll, rolls) => function tracedRoll(purpose, ordinal) {
      let out;
      try {
        out = rawRoll(purpose, ordinal);
      } catch (err) {
        try {
          if (rolls.length < MAX_ROLLS && isSafeString(purpose, 128) && isNonNegInt(ordinal)) {
            rolls.push({ ordinal: cleanZero(ordinal), purpose, rejected: 'invalid_roll_value', value: null });
          }
        } catch {
          observerErrors += 1;
        }
        throw err;
      }
      try {
        if (rolls.length < MAX_ROLLS && isSafeString(purpose, 128) && isNonNegInt(ordinal)) {
          if (out !== null && typeof out === 'object' && out.ok === false && isSafeString(out.reason, 128)) {
            rolls.push({ ordinal: cleanZero(ordinal), purpose, rejected: out.reason, value: null });
          } else if (isFiniteNum(out) && out >= 0 && out < 1) {
            rolls.push({ ordinal: cleanZero(ordinal), purpose, rejected: null, value: cleanZero(out) });
          } else {
            rolls.push({ ordinal: cleanZero(ordinal), purpose, rejected: 'invalid_roll_value', value: null });
          }
        }
      } catch {
        observerErrors += 1;
      }
      return out;
    };

    if (mode === 'npc') {
      return attachWrappedTarget(function tracedDecideNpc(npc, context) {
        if (disposed) return decideFn(npc, context);
        const rolls = [];
        let hasRoll = false;
        let callContext = context;
        try {
          if (isPlainRecord(context)) {
            const rollD = readOwnData(context, 'roll');
            if (rollD.ok && typeof rollD.value === 'function') {
              callContext = { ...context, roll: makeRollSpy(rollD.value, rolls) };
              hasRoll = true;
            }
          }
        } catch {
          callContext = context;
          hasRoll = false;
          observerErrors += 1;
        }
        const decision = decideFn(npc, callContext);
        try {
          const ctxPlain = isPlainRecord(context);
          const meta = readCallMeta(npc, context, decision);
          const actorId = isPlainRecord(npc) ? safeReadStringField(npc, 'actorId') : null;
          const actD = isPlainRecord(decision) ? readOwnData(decision, 'action') : { ok: false };
          const actionCmd = actD.ok && isPlainRecord(actD.value) ? safeReadStringField(actD.value, 'commandId') : null;
          const intD = isPlainRecord(decision) ? readOwnData(decision, 'intent') : { ok: false };
          const intentVal = intD.ok ? intD.value : undefined;
          const execD = isPlainRecord(decision) ? readOwnData(decision, 'execution') : { ok: false };
          const execRej = execD.ok && isPlainRecord(execD.value) && isPlainRecord(execD.value.rejection)
            ? safeReadStringField(execD.value.rejection, 'code')
            : null;
          const intrD = ctxPlain ? readOwnData(context, 'interrupt') : { ok: false };
          const intrEvent = intrD.ok && isPlainRecord(intrD.value) ? safeReadStringField(intrD.value, 'eventId') : null;
          const frameD = ctxPlain ? readOwnData(context, 'frame') : { ok: false };
          const rawFrame = frameD.ok ? frameD.value : null;
          const candsD = ctxPlain ? readOwnData(context, 'candidates') : { ok: false };
          const goalD = ctxPlain ? readOwnData(context, 'goalId') : { ok: false };
          const hasExplicitCands = candsD.ok && Array.isArray(candsD.value);
          const forcedGoal = goalD.ok && Boolean(goalD.value);

          let synthesized = null;
          let knownList = [];
          let coverageReason = null;
          if (forcedGoal) {
            coverageReason = 'forced_goal';
          } else if (execRej === 'INVALID_SUBJECT') {
            coverageReason = 'subject_rejected';
          } else if (!hasExplicitCands) {
            coverageReason = 'opaque_planner_candidates';
          } else if (actorId && isPlainRecord(rawFrame)) {
            const knownD = readOwnData(context, 'known');
            knownList = knownD.ok && Array.isArray(knownD.value) ? knownD.value : [];
            const effD = readOwnData(context, 'effective');
            const selfD = readOwnData(context, 'self');
            const effRaw = effD.ok && effD.value !== undefined ? effD.value : (selfD.ok ? selfD.value : undefined);
            const wId = safeReadStringField(context, 'worldId') ??
              safeReadStringField(rawFrame, 'worldId') ??
              (isPlainRecord(effRaw) ? parseSubjectKeyTuple(safeReadStringField(effRaw, 'key'))?.worldId : null) ??
              'local';
            const tagsD = readOwnData(context, 'tags');
            const valsD = readOwnData(context, 'values');
            const baseVals = valsD.ok && isPlainRecord(valsD.value) ? { ...valsD.value } : {};
            const courageD = readOwnData(context, 'courage');
            if (courageD.ok && isFiniteNum(courageD.value) && !hasOwn(baseVals, 'boldness')) baseVals.boldness = courageD.value;
            for (const f of ['boldness', 'intelligence', 'sociability', 'hunger', 'morale']) {
              const fd = readOwnData(context, f);
              if (fd.ok && isFiniteNum(fd.value) && !hasOwn(baseVals, f)) baseVals[f] = fd.value;
            }
            const base = {
              worldId: wId,
              id: actorId,
              kind: 'actor',
              tags: tagsD.ok && Array.isArray(tagsD.value) ? tagsD.value : ['diurnal'],
              values: baseVals,
            };
            for (const f of ['temperamentTag', 'professionId', 'family', 'overrides']) {
              const fd = readOwnData(context, f);
              if (fd.ok && fd.value !== undefined) base[f] = fd.value;
            }
            const dsInput = { base, frame: toDecisionFrame(rawFrame) };
            if (effRaw !== undefined && effRaw !== null) dsInput.effective = effRaw;
            if (knownList.length > 0) dsInput.known = knownList;
            const res = decisionSelf(dsInput);
            if (res && res.ok !== false) synthesized = res;
            else coverageReason = 'subject_rejected';
          } else {
            coverageReason = 'opaque_planner_candidates';
          }

          if (synthesized && coverageReason === null) {
            const recChoice = execRej === 'INVALID_INTENT'
              ? { status: 'rejected', reason: safeReadStringField(decision.execution.rejection, 'reason') ?? 'invalid_intent' }
              : (intentVal === undefined ? null : intentVal);
            record({
              ...meta,
              kind: 'decision',
              actorId: meta.actorId ?? actorId,
              parentEventId: meta.parentEventId ?? intrEvent,
              commandId: meta.commandId ?? actionCmd,
              frame: meta.frame ?? rawFrame,
              self: synthesized,
              known: knownList,
              candidates: candsD.value,
              hasRoll,
              rolls,
              recordedChoice: recChoice,
            });
          } else {
            record({
              ...meta,
              kind: 'decision',
              actorId: meta.actorId ?? actorId,
              parentEventId: meta.parentEventId ?? intrEvent,
              commandId: meta.commandId ?? actionCmd,
              frame: meta.frame ?? rawFrame,
              uncovered: true,
              coverageReason: meta.coverageReason ?? coverageReason ?? 'opaque_planner_candidates',
              recordedChoice: intentVal === undefined ? null : intentVal,
            });
          }
        } catch {
          observerErrors += 1;
        }
        return decision;
      });
    }

    return attachWrappedTarget(function tracedChooseIntent(input) {
      if (disposed) return decideFn(input);
      const rolls = [];
      let hasRoll = false;
      let callInput = input;
      let checked = { ok: false, reason: 'invalid_input' };
      let preError = false;
      try {
        checked = readPlainRecord(input, 'invalid_input', INTENT_INPUT_KEYS);
        if (checked.ok && typeof checked.value.roll === 'function') {
          callInput = { ...checked.value, roll: makeRollSpy(checked.value.roll, rolls) };
          hasRoll = true;
        }
      } catch {
        checked = { ok: false, reason: 'invalid_input' };
        preError = true;
        callInput = input;
        hasRoll = false;
        observerErrors += 1;
      }
      const result = decideFn(callInput);
      try {
        const meta = readCallMeta(input, result);
        if (checked.ok) {
          const inp = checked.value;
          record({
            ...meta,
            kind: 'decision',
            frame: meta.frame ?? inp.frame,
            self: inp.self,
            known: inp.known,
            candidates: inp.candidates,
            hasRoll,
            rolls,
            recordedChoice: result,
          });
        } else if (!preError) {
          rejectedRecords += 1;
        }
      } catch {
        observerErrors += 1;
      }
      return result;
    });
  }

  function snapshot() {
    if (disposed) return fail('disposed');
    const copy = entries.map((e) => structuredClone(e));
    const snap = {
      version: TRACE_SCHEMA_VERSION,
      policyVersion,
      generatorVersion: defaultGeneratorVersion,
      worldId: defaultWorldId,
      enabled,
      limit,
      totalRecorded,
      droppedCount,
      truncated: droppedCount > 0,
      firstSeq: copy.length > 0 ? copy[0].seq : null,
      lastSeq: copy.length > 0 ? copy[copy.length - 1].seq : null,
      rejectedRecords,
      observerErrors,
      restoreCount,
      uncoveredCount,
      entries: copy,
      digest: '',
    };
    snap.digest = computeSnapshotDigest(snap);
    return deepFreeze(snap);
  }

  function getStats() {
    return Object.freeze({
      enabled,
      disposed,
      limit,
      totalRecorded,
      retainedCount: entries.length,
      droppedCount,
      truncated: droppedCount > 0,
      restoreCount,
      restoreEpoch,
      uncoveredCount,
      rejectedRecords,
      observerErrors,
    });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    entries.length = 0;
    index.byEvent.clear();
    index.byCommand.clear();
    index.byReceipt.clear();
    index.byDecision.clear();
    index.evictedEvents.clear();
    index.evictionOverflowed = false;
    aliasByKey.clear();
    aliasById.clear();
    basePrivateKeys.clear();
    commitStack.length = 0;
  }

  return Object.freeze({
    record,
    snapshot,
    dispose,
    onOutcome,
    wrapOnCommitted,
    wrapDecide,
    getStats,
  });
}

function validateSnapshotEntry(raw, limit) {
  const base = readPlainRecord(raw, 'invalid_entry');
  if (!base.ok) return base;
  const e = base.value;
  if (!VALID_ENTRY_KINDS.has(e.kind)) return fail('invalid_entry_kind');
  const allowed = e.kind === 'decision'
    ? ENTRY_DECISION_KEYS
    : (e.kind === 'restore' ? ENTRY_RESTORE_KEYS : ENTRY_SETTLEMENT_KEYS);
  const exact = readPlainRecord(raw, 'invalid_entry', allowed);
  if (!exact.ok) return exact;
  if (exact.keys.length !== allowed.size) return fail('invalid_entry');

  if (!isPosInt(e.seq)) return fail('invalid_entry');
  if (!VALID_VERIFICATIONS.has(e.verification)) return fail('invalid_entry');
  if (!readNullableNonNegInt(e.logicalTick, 'invalid_entry').ok) return fail('invalid_entry');
  if (!readNullableNonNegFinite(e.gameSec, 'invalid_entry').ok) return fail('invalid_entry');
  if (!readNullableNonNegFinite(e.simMs, 'invalid_entry').ok) return fail('invalid_entry');
  if (!readNullableNonNegInt(e.round, 'invalid_entry').ok) return fail('invalid_entry');
  if (e.authority !== null && !VALID_AUTHORITIES.has(e.authority)) return fail('invalid_entry');
  if (e.worldId !== null && !isSafeString(e.worldId)) return fail('invalid_entry');
  if (!isSafeString(e.policyVersion, 128)) return fail('invalid_entry');
  if (!readNullableNonNegInt(e.generatorVersion, 'invalid_entry').ok) return fail('invalid_entry');
  if (!isNonNegInt(e.restoreEpoch)) return fail('invalid_entry');
  if (typeof e.recovered !== 'boolean') return fail('invalid_entry');

  for (const k of [
    'eventId', 'parentEventId', 'parentReceiptId', 'decisionId',
    'sourceKey', 'targetKey', 'actorId', 'commandId', 'receiptId', 'claimKey', 'receiptClaimKey', 'linkVia',
  ]) {
    if (e[k] !== null && !isSafeString(e[k])) return fail('invalid_entry');
  }
  if (e.parentSeq !== null && !isPosInt(e.parentSeq)) return fail('invalid_entry');
  if (!isDensePlainArray(e.antecedentSeqs, MAX_ANTECEDENTS) || !e.antecedentSeqs.every(isPosInt)) {
    return fail('invalid_entry');
  }
  if (!VALID_ANTECEDENT_STATUSES.has(e.antecedentStatus)) return fail('invalid_entry');
  if (!isDensePlainArray(e.missingAntecedents, MAX_ANTECEDENTS) || !e.missingAntecedents.every((s) => isSafeString(s))) {
    return fail('invalid_entry');
  }
  if (typeof e.entryDigest !== 'string' || !DIGEST_RE.test(e.entryDigest)) return fail('invalid_entry');

  if (e.kind === 'decision') {
    if (e.verification !== 'recompute' && e.verification !== 'uncovered') return fail('invalid_entry');
    if (!VALID_COVERAGES.has(e.coverage)) return fail('invalid_entry');
    if (e.privateRedactions !== null) {
      const pr = readPlainRecord(e.privateRedactions, 'invalid_entry');
      if (!pr.ok || !isNonNegInt(pr.value.aliasedCount) || !isNonNegInt(pr.value.omittedKnownCount)) {
        return fail('invalid_entry');
      }
      if (pr.value.reason !== null && !isSafeString(pr.value.reason, 128)) return fail('invalid_entry');
    }
    if (typeof e.choiceDigest !== 'string' || !DIGEST_RE.test(e.choiceDigest)) return fail('invalid_entry');
    const candsById = new Map();
    if (e.verification === 'recompute') {
      if (typeof e.inputDigest !== 'string' || !DIGEST_RE.test(e.inputDigest)) return fail('invalid_entry');
      const ir = readPlainRecord(e.input, 'invalid_decision_input');
      if (!ir.ok) return ir;
      const inp = ir.value;
      const sRec = readPlainRecord(inp.self, 'invalid_self');
      if (!sRec.ok || !hasExactKeys(sRec.keys, SUBJECT_KEYS)) return fail('invalid_self');
      if (!isSafeString(sRec.value.key) || !isSafeString(sRec.value.kind, 128)) return fail('invalid_self');
      if (!parseTagList(sRec.value.tags, 'invalid_self').ok) return fail('invalid_self');
      if (!parseNumericMap(sRec.value.values, 'invalid_self').ok) return fail('invalid_self');
      if (!isDensePlainArray(inp.candidates, MAX_CANDIDATES_CAP)) return fail('invalid_candidates');
      const seenIds = new Set();
      for (let i = 0; i < inp.candidates.length; i += 1) {
        const cr = readPlainRecord(inp.candidates[i], 'invalid_candidate');
        if (!cr.ok || !hasExactKeys(cr.keys, CANDIDATE_KEYS)) return fail('invalid_candidate');
        const c = cr.value;
        if (!isSafeString(c.id, 256) || seenIds.has(c.id)) return fail('invalid_candidate');
        if (!isSafeString(c.verb, 128) || (c.targetKey !== null && !isSafeString(c.targetKey)) || !isFiniteNum(c.score)) {
          return fail('invalid_candidate');
        }
        if (!parseNumericMap(c.features, 'invalid_candidate').ok) return fail('invalid_candidate');
        seenIds.add(c.id);
        candsById.set(c.id, c);
      }
      if (!isDensePlainArray(inp.known, MAX_KNOWN_CAP)) return fail('invalid_known');
      for (let i = 0; i < inp.known.length; i += 1) {
        const kr = readPlainRecord(inp.known[i], 'invalid_known_record', KNOWN_ALLOWED_KEYS);
        if (!kr.ok) return kr;
      }
      const fr = readPlainRecord(inp.frame, 'invalid_frame', DECISION_FRAME_KEYS);
      if (!fr.ok || !isNonNegFinite(fr.value.gameSec) || !VALID_PHASES.has(fr.value.phase)) return fail('invalid_frame');
      if (!isFiniteNum(fr.value.hour) || fr.value.hour < 0 || fr.value.hour >= 24) return fail('invalid_frame');
      if (!isNonNegInt(fr.value.tick)) return fail('invalid_frame');
      if (fr.value.paused !== undefined && typeof fr.value.paused !== 'boolean') return fail('invalid_frame');
      if (typeof inp.hasRoll !== 'boolean') return fail('invalid_rolls');
      if (!parseRolls(inp.rolls).ok) return fail('invalid_rolls');
    } else if (e.input !== null || e.inputDigest !== null) {
      return fail('invalid_entry');
    }
    const ch = normalizeChoice(e.recordedChoice, candsById);
    if (!ch.ok) return fail('invalid_choice');
  } else if (e.kind === 'restore') {
    if (e.verification !== 'boundary') return fail('invalid_entry');
    const rr = readPlainRecord(e.restore, 'invalid_restore');
    if (!rr.ok || !VALID_RESTORE_STATUSES.has(rr.value.status)) return fail('invalid_restore');
  } else {
    if (e.verification !== 'digest') return fail('invalid_entry');
    const or = readPlainRecord(e.outcome, 'invalid_settlement');
    if (!or.ok || !VALID_CONSEQUENCE_STATUSES.has(or.value.status)) return fail('invalid_settlement');
    if (typeof or.value.ok !== 'boolean') return fail('invalid_settlement');
    if (e.eventDigest !== null && !DIGEST_RE.test(e.eventDigest)) return fail('invalid_entry');
    if (e.priorDigest !== null && !DIGEST_RE.test(e.priorDigest)) return fail('invalid_entry');
    if (typeof e.resultDigest !== 'string' || !DIGEST_RE.test(e.resultDigest)) return fail('invalid_entry');
  }
  if (e.seq > Number.MAX_SAFE_INTEGER - limit) return fail('invalid_entry');
  return { ok: true, value: e };
}

function validateSnapshot(rawSnapshot, verifyDigests) {
  const safe = scanSnapshotSafety(rawSnapshot, 0, new Set());
  if (!safe.ok) return safe;
  const parsed = readPlainRecord(rawSnapshot, 'invalid_snapshot', SNAPSHOT_KEYS);
  if (!parsed.ok) return parsed;
  if (parsed.keys.length !== SNAPSHOT_KEYS.size) return fail('invalid_snapshot');
  const s = parsed.value;
  if (s.version !== TRACE_SCHEMA_VERSION) return fail('unsupported_version', { version: s.version });
  if (!isSafeString(s.policyVersion, 128)) return fail('invalid_policy_version');
  if (s.generatorVersion !== null && !isNonNegInt(s.generatorVersion)) return fail('invalid_generator_version');
  if (s.worldId !== null && !isSafeString(s.worldId)) return fail('invalid_world_id');
  if (typeof s.enabled !== 'boolean' || typeof s.truncated !== 'boolean') return fail('invalid_snapshot');
  if (!isPosInt(s.limit) || s.limit > MAX_LIMIT) return fail('invalid_limit');
  if (!isNonNegInt(s.totalRecorded) || !isNonNegInt(s.droppedCount)) return fail('invalid_snapshot');
  if (!isNonNegInt(s.rejectedRecords) || !isNonNegInt(s.observerErrors)) return fail('invalid_snapshot');
  if (!isNonNegInt(s.restoreCount) || !isNonNegInt(s.uncoveredCount)) return fail('invalid_snapshot');
  if (typeof s.digest !== 'string' || !DIGEST_RE.test(s.digest)) return fail('invalid_snapshot_digest');
  if (!isDensePlainArray(s.entries, s.limit)) return fail('invalid_entries');
  if (s.droppedCount + s.entries.length !== s.totalRecorded) return fail('invalid_snapshot_counts');
  if (s.truncated !== (s.droppedCount > 0)) return fail('invalid_snapshot_counts');

  const entries = new Array(s.entries.length);
  for (let i = 0; i < s.entries.length; i += 1) {
    const er = validateSnapshotEntry(s.entries[i], s.limit);
    if (!er.ok) return er;
    if (i > 0 && er.value.seq <= entries[i - 1].seq) return fail('non_monotonic_sequence');
    if (verifyDigests && computeEntryDigest(er.value) !== er.value.entryDigest) {
      return fail('invalid_entry_digest', { seq: er.value.seq });
    }
    entries[i] = er.value;
  }
  const expectedFirst = entries.length > 0 ? entries[0].seq : null;
  const expectedLast = entries.length > 0 ? entries[entries.length - 1].seq : null;
  if (s.firstSeq !== expectedFirst || s.lastSeq !== expectedLast) return fail('invalid_snapshot_bounds');
  if (verifyDigests && computeSnapshotDigest({ ...s, entries }) !== s.digest) {
    return fail('invalid_snapshot_digest');
  }
  return { ok: true, value: { ...s, entries } };
}

function diffChoices(a, b) {
  const diffs = [];
  for (const field of ['status', 'id', 'verb', 'targetKey', 'reason']) {
    if (a[field] !== b[field]) {
      diffs.push({ field, baseline: a[field], candidate: b[field] });
    }
  }
  const maxR = Math.max(a.reasons.length, b.reasons.length);
  for (let i = 0; i < maxR; i += 1) {
    if (a.reasons[i] !== b.reasons[i]) {
      diffs.push({ field: `reasons[${i}]`, baseline: a.reasons[i] ?? null, candidate: b.reasons[i] ?? null });
    }
  }
  return diffs;
}

function reevaluateDecision(entry) {
  const inp = entry.input;
  const candsById = new Map(inp.candidates.map((c) => [c.id, c]));
  const rollIssues = [];
  let rollCursor = 0;
  const replayRoll = (purpose, ordinal) => {
    if (rollCursor >= inp.rolls.length) {
      rollIssues.push({ type: 'missing_roll', purpose, ordinal, index: rollCursor });
      return { ok: false, reason: 'missing_recorded_roll' };
    }
    const draw = inp.rolls[rollCursor];
    rollCursor += 1;
    if (draw.purpose !== purpose || draw.ordinal !== ordinal) {
      rollIssues.push({
        type: 'roll_key_mismatch',
        index: rollCursor - 1,
        expected: { purpose: draw.purpose, ordinal: draw.ordinal },
        actual: { purpose, ordinal },
      });
      return { ok: false, reason: 'roll_key_mismatch' };
    }
    if (draw.rejected !== null) return { ok: false, reason: draw.rejected };
    return draw.value;
  };

  const callArgs = {
    self: inp.self,
    known: inp.known,
    candidates: inp.candidates,
    frame: inp.frame,
    ...(inp.hasRoll ? { roll: replayRoll } : {}),
  };
  const live = chooseIntent(callArgs);
  if (rollCursor < inp.rolls.length) {
    rollIssues.push({ type: 'unused_recorded_roll', expectedCalls: inp.rolls.length, actualCalls: rollCursor });
  }
  const replayedChoice = normalizeChoiceFromLive(live, candsById);
  const choiceDiffs = diffChoices(entry.recordedChoice, replayedChoice);
  const inputDigestValid = digestOf(inp) === entry.inputDigest;
  const choiceDigestValid = digestOf(entry.recordedChoice) === entry.choiceDigest;
  return {
    replayedChoice,
    choiceDiffs,
    rollIssues,
    inputDigestValid,
    choiceDigestValid,
    matched: choiceDiffs.length === 0 && rollIssues.length === 0 && inputDigestValid && choiceDigestValid,
  };
}

/**
 * Replays a saved trace snapshot read-only. Re-evaluates every recomputable `decision`
 * through `DecisionPolicy.chooseIntent`, verifies digest-only settlements without dispatching
 * any command, checks causal edges, deduplicates retries/duplicates, and refuses a complete
 * pass when truncated, missing antecedents, version-mismatched, recovered mid-run, or uncovered.
 *
 * @param {object} rawSnapshot
 * @param {object} [options={}]
 */
export function replayCausalTrace(rawSnapshot, options = {}) {
  const optR = readPlainRecord(options, 'invalid_options', REPLAY_OPTIONS_KEYS);
  if (!optR.ok) return optR;
  const opts = optR.value;
  const expectedPolicyVersion = opts.expectedPolicyVersion === undefined
    ? DEFAULT_POLICY_VERSION
    : opts.expectedPolicyVersion;
  if (!isSafeString(expectedPolicyVersion, 128)) return fail('invalid_policy_version');
  const expGenR = readNullableNonNegInt(opts.expectedGeneratorVersion, 'invalid_generator_version');
  if (!expGenR.ok) return expGenR;
  const expectedGeneratorVersion = expGenR.value;
  if (opts.verifyDigests !== undefined && typeof opts.verifyDigests !== 'boolean') {
    return fail('invalid_options');
  }
  const verifyDigests = opts.verifyDigests !== false;

  const validated = validateSnapshot(rawSnapshot, verifyDigests);
  if (!validated.ok) return validated;
  const snap = validated.value;

  const incompleteReasons = [];
  const divergences = [];
  const recomputable = [];
  const digestOnly = [];
  const edges = [];

  const versionMismatches = [];
  if (snap.policyVersion !== expectedPolicyVersion) {
    versionMismatches.push({
      field: 'policyVersion',
      expected: expectedPolicyVersion,
      actual: snap.policyVersion,
      seq: null,
    });
  }
  if (expectedGeneratorVersion !== null && snap.generatorVersion !== expectedGeneratorVersion) {
    versionMismatches.push({
      field: 'generatorVersion',
      expected: expectedGeneratorVersion,
      actual: snap.generatorVersion,
      seq: null,
    });
  }

  const isTruncated = snap.truncated || snap.droppedCount > 0 || (snap.entries.length > 0 && snap.entries[0].seq > 1);
  if (isTruncated) addUniqueSorted(incompleteReasons, 'truncated');

  let sequenceGapCount = 0;
  let actualRestoreCount = 0;
  let actualUncoveredCount = 0;
  let recomputedMatchedCount = 0;
  let recomputedDivergedCount = 0;
  let duplicateCount = 0;
  let retryCount = 0;
  let pendingCount = 0;
  let settledCount = 0;
  let conflictCount = 0;
  let rejectedCount = 0;
  let ignoredCount = 0;
  let missingAntecedentCount = 0;
  let evictedAntecedentCount = 0;
  let restoredAntecedentCount = 0;
  let recoveredCount = 0;

  const seenDecisionCount = { total: 0 };
  const uniqueSettlementState = new Map();
  const conflictEventIds = [];
  const idx = createRetainedIndex();
  if (isTruncated) idx.evictionOverflowed = true;
  let runningRestoreEpoch = 0;

  for (let i = 0; i < snap.entries.length; i += 1) {
    const entry = snap.entries[i];
    if (i > 0 && entry.seq !== snap.entries[i - 1].seq + 1) {
      sequenceGapCount += 1;
      addUniqueSorted(incompleteReasons, 'missing_sequence');
    }
    if (entry.policyVersion !== expectedPolicyVersion) {
      versionMismatches.push({
        field: 'policyVersion',
        expected: expectedPolicyVersion,
        actual: entry.policyVersion,
        seq: entry.seq,
      });
    }
    if (entry.recovered) {
      recoveredCount += 1;
      addUniqueSorted(incompleteReasons, 'mid_run_restore');
    }

    if (entry.kind === 'restore') {
      actualRestoreCount += 1;
      runningRestoreEpoch = entry.restoreEpoch;
      addUniqueSorted(incompleteReasons, 'mid_run_restore');
      indexEntry(idx, entry);
      continue;
    }

    const knownEventIds = entry.kind === 'decision' && entry.input
      ? entry.input.known.map((k) => k.eventId).filter(Boolean)
      : null;
    const verifiedLinks = resolveAntecedents(idx, {
      kind: entry.kind,
      eventId: entry.eventId,
      parentEventId: entry.parentEventId,
      parentReceiptId: entry.parentReceiptId,
      commandId: entry.commandId,
      sourceKey: entry.sourceKey,
      knownEventIds,
      outcomeStatus: entry.outcome?.status ?? null,
      outcomeReason: entry.outcome?.reason ?? null,
      duplicate: Boolean(entry.outcome?.duplicate),
      retried: Boolean(entry.outcome?.retried),
      recovered: entry.recovered,
      restoreEpoch: Math.max(entry.restoreEpoch, runningRestoreEpoch),
      requireAntecedent: entry.missingAntecedents.includes('unanchored'),
    });
    // Preserve a record-time 'missing' verdict when the trace was truncated only later
    // and the snapshot cannot prove whether the absent antecedent was evicted or unseen.
    if (
      verifiedLinks.antecedentStatus === 'evicted' &&
      entry.antecedentStatus === 'missing' &&
      verifiedLinks.missingAntecedents.some((ref) => entry.missingAntecedents.includes(ref))
    ) {
      verifiedLinks.antecedentStatus = 'missing';
    }

    if (verifiedLinks.antecedentStatus === 'missing') {
      missingAntecedentCount += 1;
      addUniqueSorted(incompleteReasons, 'missing_antecedent');
    } else if (verifiedLinks.antecedentStatus === 'evicted') {
      evictedAntecedentCount += 1;
      addUniqueSorted(incompleteReasons, 'evicted_antecedent');
    } else if (verifiedLinks.antecedentStatus === 'restored') {
      restoredAntecedentCount += 1;
      addUniqueSorted(incompleteReasons, 'restored_antecedent');
    }

    for (let j = 0; j < verifiedLinks.antecedentSeqs.length; j += 1) {
      edges.push(Object.freeze({
        fromSeq: verifiedLinks.antecedentSeqs[j],
        toSeq: entry.seq,
        via: verifiedLinks.antecedentSeqs[j] === verifiedLinks.parentSeq ? verifiedLinks.linkVia : 'antecedent',
        eventId: entry.eventId,
        commandId: entry.commandId,
        status: 'linked',
      }));
    }
    for (let j = 0; j < verifiedLinks.missingAntecedents.length; j += 1) {
      edges.push(Object.freeze({
        fromSeq: null,
        toSeq: entry.seq,
        via: 'missing',
        ref: verifiedLinks.missingAntecedents[j],
        eventId: entry.eventId,
        commandId: entry.commandId,
        status: verifiedLinks.antecedentStatus,
      }));
    }

    if (entry.kind === 'decision') {
      seenDecisionCount.total += 1;
      if (entry.verification === 'uncovered') {
        actualUncoveredCount += 1;
        addUniqueSorted(incompleteReasons, 'uncovered_private');
        recomputable.push(Object.freeze({
          seq: entry.seq,
          decisionId: entry.decisionId,
          verification: 'uncovered',
          coverage: entry.coverage,
          matched: null,
          recordedChoice: deepFreeze(structuredClone(entry.recordedChoice)),
          replayedChoice: null,
          diffs: Object.freeze([]),
          rollIssues: Object.freeze([]),
          antecedentStatus: verifiedLinks.antecedentStatus,
          missingAntecedents: Object.freeze([...verifiedLinks.missingAntecedents]),
        }));
      } else {
        const evalRes = reevaluateDecision(entry);
        if (evalRes.matched) {
          recomputedMatchedCount += 1;
        } else {
          recomputedDivergedCount += 1;
          divergences.push(Object.freeze({
            seq: entry.seq,
            kind: 'decision',
            category: 'recompute_mismatch',
            decisionId: entry.decisionId,
            logicalTick: entry.logicalTick,
            gameSec: entry.gameSec,
            recordedChoice: deepFreeze(structuredClone(entry.recordedChoice)),
            replayedChoice: deepFreeze(structuredClone(evalRes.replayedChoice)),
            diffs: deepFreeze(evalRes.choiceDiffs),
            rollIssues: deepFreeze(evalRes.rollIssues),
            inputDigestValid: evalRes.inputDigestValid,
            choiceDigestValid: evalRes.choiceDigestValid,
            summary: `decision seq=${entry.seq}: recorded choice (${entry.recordedChoice.status}:${entry.recordedChoice.id ?? entry.recordedChoice.reason ?? 'none'}) != replayed (${evalRes.replayedChoice.status}:${evalRes.replayedChoice.id ?? evalRes.replayedChoice.reason ?? 'none'})`,
          }));
        }
        recomputable.push(Object.freeze({
          seq: entry.seq,
          decisionId: entry.decisionId,
          verification: 'recompute',
          coverage: entry.coverage,
          matched: evalRes.matched,
          recordedChoice: deepFreeze(structuredClone(entry.recordedChoice)),
          replayedChoice: deepFreeze(structuredClone(evalRes.replayedChoice)),
          diffs: deepFreeze(evalRes.choiceDiffs),
          rollIssues: deepFreeze(evalRes.rollIssues),
          antecedentStatus: verifiedLinks.antecedentStatus,
          missingAntecedents: Object.freeze([...verifiedLinks.missingAntecedents]),
        }));
      }
    } else {
      const o = entry.outcome;
      const expectedDigest = computeSettlementDigest({
        eventId: entry.eventId,
        eventDigest: entry.eventDigest,
        type: o.type,
        status: o.status,
        ok: o.ok,
        reason: o.reason,
        code: o.code,
        commandId: entry.commandId,
        receiptId: entry.receiptId,
        claimKey: entry.claimKey,
        creditStatus: o.creditStatus,
        tradeStatus: o.tradeStatus,
        rewardStatus: o.rewardStatus,
        deliveryTarget: o.deliveryTarget,
        cardId: o.cardId,
        itemId: o.itemId,
        quantity: o.quantity,
        witnessObserved: o.witnessObserved,
        witnessCount: o.witnessCount,
        matchedQuestCount: o.matchedQuestCount,
        signalRecorded: o.signalRecorded,
      });
      const digestValid = expectedDigest === entry.resultDigest;
      if (!digestValid) {
        divergences.push(Object.freeze({
          seq: entry.seq,
          kind: entry.kind,
          category: 'outcome_digest_mismatch',
          eventId: entry.eventId,
          logicalTick: entry.logicalTick,
          gameSec: entry.gameSec,
          expectedDigest,
          actualDigest: entry.resultDigest,
          summary: `${entry.kind} seq=${entry.seq} (${entry.eventId ?? 'no_event'}): outcome digest mismatch`,
        }));
      }

      if (o.status === 'duplicate') duplicateCount += 1;
      else if (o.status === 'pending') pendingCount += 1;
      else if (o.status === 'settled') {
        settledCount += 1;
        if (o.retried) retryCount += 1;
      } else if (o.status === 'conflict') {
        conflictCount += 1;
        if (entry.eventId) addUniqueSorted(conflictEventIds, entry.eventId);
      } else if (o.status === 'rejected') rejectedCount += 1;
      else if (o.status === 'ignored') ignoredCount += 1;

      const key = entry.eventId ? `${entry.kind}:${entry.eventId}` : `seq:${entry.seq}`;
      let deduplicated = false;
      if (o.status === 'settled') {
        uniqueSettlementState.set(key, 'settled');
      } else if (o.status === 'duplicate') {
        deduplicated = uniqueSettlementState.get(key) === 'settled';
        if (!deduplicated) uniqueSettlementState.set(key, 'settled');
      } else if (o.status === 'pending') {
        if (uniqueSettlementState.has(key)) deduplicated = true;
        else uniqueSettlementState.set(key, 'pending');
      }

      digestOnly.push(Object.freeze({
        seq: entry.seq,
        kind: entry.kind,
        verification: 'digest',
        eventId: entry.eventId,
        type: o.type,
        status: o.status,
        reason: o.reason,
        retried: o.retried,
        duplicate: o.duplicate,
        recovered: entry.recovered,
        deduplicated,
        commandId: entry.commandId,
        receiptId: entry.receiptId,
        claimKey: entry.claimKey,
        sourceKey: entry.sourceKey,
        targetKey: entry.targetKey,
        parentEventId: entry.parentEventId,
        parentSeq: verifiedLinks.parentSeq,
        antecedentStatus: verifiedLinks.antecedentStatus,
        missingAntecedents: Object.freeze([...verifiedLinks.missingAntecedents]),
        resultDigest: entry.resultDigest,
        digestValid,
      }));
    }

    indexEntry(idx, entry);
  }

  let uniqueSettlementCount = 0;
  let unresolvedPendingCount = 0;
  const unresolvedPendingEventIds = [];
  for (const [k, st] of uniqueSettlementState.entries()) {
    uniqueSettlementCount += 1;
    if (st === 'pending') {
      unresolvedPendingCount += 1;
      const colon = k.indexOf(':');
      unresolvedPendingEventIds.push(colon >= 0 ? k.slice(colon + 1) : k);
    }
  }
  unresolvedPendingEventIds.sort(compareCodePoint);

  const hasVersionMismatch = versionMismatches.length > 0;
  if (hasVersionMismatch) addUniqueSorted(incompleteReasons, 'version_mismatch');

  let status;
  if (hasVersionMismatch) status = 'version_mismatch';
  else if (divergences.length > 0) status = 'diverged';
  else if (incompleteReasons.length > 0) status = 'partial_match';
  else status = 'complete_match';

  const complete = status === 'complete_match';
  const matched = !hasVersionMismatch && divergences.length === 0;
  const reason = complete
    ? null
    : (hasVersionMismatch
      ? 'version_mismatch'
      : (divergences.length > 0 ? divergences[0].category : incompleteReasons[0]));

  return Object.freeze({
    ok: complete,
    valid: true,
    status,
    complete,
    matched,
    reason,
    version: snap.version,
    policyVersion: snap.policyVersion,
    expectedPolicyVersion,
    generatorVersion: snap.generatorVersion,
    worldId: snap.worldId,
    summary: Object.freeze({
      totalRecorded: snap.totalRecorded,
      retainedCount: snap.entries.length,
      droppedCount: snap.droppedCount,
      truncated: isTruncated,
      restoreCount: actualRestoreCount,
      decisionCount: seenDecisionCount.total,
      recomputableCount: recomputable.filter((r) => r.verification === 'recompute').length,
      recomputedMatchedCount,
      recomputedDivergedCount,
      digestOnlyCount: digestOnly.length,
      uncoveredCount: actualUncoveredCount,
      uniqueSettlementCount,
      settledCount,
      duplicateCount,
      retryCount,
      pendingCount,
      unresolvedPendingCount,
      unresolvedPendingEventIds: Object.freeze(unresolvedPendingEventIds),
      conflictCount,
      conflictEventIds: Object.freeze(conflictEventIds),
      rejectedCount,
      ignoredCount,
      missingAntecedentCount,
      evictedAntecedentCount,
      restoredAntecedentCount,
      recoveredCount,
      sequenceGapCount,
    }),
    versionMismatches: deepFreeze(versionMismatches),
    incompleteReasons: Object.freeze(incompleteReasons),
    recomputable: Object.freeze(recomputable),
    digestOnly: Object.freeze(digestOnly),
    edges: Object.freeze(edges),
    firstDivergence: divergences[0] ?? null,
    divergences: Object.freeze(divergences),
  });
}

function buildLogicalTimeline(snap, replay) {
  const replayedBySeq = new Map();
  for (let i = 0; i < replay.recomputable.length; i += 1) {
    replayedBySeq.set(replay.recomputable[i].seq, replay.recomputable[i]);
  }
  const digestBySeq = new Map();
  for (let i = 0; i < replay.digestOnly.length; i += 1) {
    digestBySeq.set(replay.digestOnly[i].seq, replay.digestOnly[i]);
  }

  const timeline = [];
  const activeByKey = new Map();

  for (let i = 0; i < snap.entries.length; i += 1) {
    const e = snap.entries[i];
    if (e.kind === 'decision') {
      const rep = replayedBySeq.get(e.seq);
      timeline.push({
        kind: 'decision',
        seq: e.seq,
        entry: e,
        effectiveChoice: rep?.replayedChoice ?? e.recordedChoice,
        verifiedAntecedentStatus: rep?.antecedentStatus ?? e.antecedentStatus,
        verifiedMissingAntecedents: rep?.missingAntecedents ?? e.missingAntecedents,
      });
      continue;
    }
    if (e.kind === 'restore') {
      timeline.push({ kind: 'restore', seq: e.seq, entry: e });
      continue;
    }

    const o = e.outcome;
    const dInfo = digestBySeq.get(e.seq);
    const key = e.eventId ? `${e.kind}:${e.eventId}` : null;
    const prior = key ? activeByKey.get(key) : null;

    // Fold exact duplicate receipts into the prior settled settlement so retries and
    // duplicate receipts are never counted twice. Never fold conflicts.
    if (
      prior &&
      o.status === 'duplicate' &&
      prior.entry.outcome.status === 'settled' &&
      prior.entry.eventDigest === e.eventDigest &&
      prior.entry.resultDigest === e.resultDigest
    ) {
      prior.duplicateCount += 1;
      prior.attempts.push({ seq: e.seq, status: o.status, reason: o.reason });
      continue;
    }

    // Fold retry transitions for the same pending eventId into the same logical record.
    if (
      prior &&
      prior.entry.outcome.status === 'pending' &&
      (o.status === 'pending' || (o.status === 'settled' && o.retried)) &&
      prior.entry.eventDigest === e.eventDigest
    ) {
      prior.retryCount += 1;
      prior.attempts.push({ seq: e.seq, status: o.status, reason: o.reason });
      prior.entry = e;
      prior.digestInfo = dInfo;
      continue;
    }

    const node = {
      kind: e.kind,
      seq: e.seq,
      entry: e,
      digestInfo: dInfo,
      originEntry: e,
      originDigestInfo: dInfo,
      duplicateCount: o.status === 'duplicate' ? 1 : 0,
      retryCount: o.retried ? 1 : 0,
      attempts: [{ seq: e.seq, status: o.status, reason: o.reason }],
    };
    timeline.push(node);
    if (key && (o.status === 'settled' || o.status === 'pending')) {
      activeByKey.set(key, node);
    }
  }
  return timeline;
}

function diffNumericMaps(a, b, prefix) {
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort(compareCodePoint);
  const diffs = [];
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (!hasOwn(a, k)) diffs.push({ type: 'added', field: `${prefix}.${k}`, baseline: null, candidate: b[k] });
    else if (!hasOwn(b, k)) diffs.push({ type: 'removed', field: `${prefix}.${k}`, baseline: a[k], candidate: null });
    else if (!Object.is(a[k], b[k])) diffs.push({ type: 'changed', field: `${prefix}.${k}`, baseline: a[k], candidate: b[k] });
  }
  return diffs;
}

function diffCandidates(listA, listB) {
  const mapA = new Map(listA.map((c) => [c.id, c]));
  const mapB = new Map(listB.map((c) => [c.id, c]));
  const ids = [...new Set([...mapA.keys(), ...mapB.keys()])].sort(compareCodePoint);
  const diffs = [];
  for (let i = 0; i < ids.length; i += 1) {
    const id = ids[i];
    const a = mapA.get(id);
    const b = mapB.get(id);
    if (!a) {
      diffs.push({ type: 'added', id, candidate: structuredClone(b) });
      continue;
    }
    if (!b) {
      diffs.push({ type: 'removed', id, baseline: structuredClone(a) });
      continue;
    }
    const fields = [];
    if (a.verb !== b.verb) fields.push({ field: 'verb', baseline: a.verb, candidate: b.verb });
    if (a.targetKey !== b.targetKey) fields.push({ field: 'targetKey', baseline: a.targetKey, candidate: b.targetKey });
    if (!Object.is(a.score, b.score)) fields.push({ field: 'score', baseline: a.score, candidate: b.score });
    fields.push(...diffNumericMaps(a.features, b.features, 'features'));
    if (fields.length > 0) diffs.push({ type: 'changed', id, fields });
  }
  return diffs;
}

function diffDecisionInputs(a, b) {
  const selfDiffs = [];
  if (a.self.key !== b.self.key) selfDiffs.push({ field: 'key', baseline: a.self.key, candidate: b.self.key });
  if (a.self.kind !== b.self.kind) selfDiffs.push({ field: 'kind', baseline: a.self.kind, candidate: b.self.kind });
  if (canonicalJson(a.self.tags) !== canonicalJson(b.self.tags)) {
    selfDiffs.push({ field: 'tags', baseline: [...a.self.tags], candidate: [...b.self.tags] });
  }
  selfDiffs.push(...diffNumericMaps(a.self.values, b.self.values, 'values'));

  const knownDiffs = [];
  const maxK = Math.max(a.known.length, b.known.length);
  for (let i = 0; i < maxK; i += 1) {
    const ka = a.known[i];
    const kb = b.known[i];
    if (!ka) {
      knownDiffs.push({ type: 'added', index: i, candidate: structuredClone(kb) });
    } else if (!kb) {
      knownDiffs.push({ type: 'removed', index: i, baseline: structuredClone(ka) });
    } else if (canonicalJson(ka) !== canonicalJson(kb)) {
      const fKeys = [...new Set([...Object.keys(ka), ...Object.keys(kb)])].sort(compareCodePoint);
      const fields = [];
      for (let j = 0; j < fKeys.length; j += 1) {
        const fk = fKeys[j];
        if (canonicalJson(ka[fk] ?? null) !== canonicalJson(kb[fk] ?? null)) {
          fields.push({ field: fk, baseline: ka[fk] ?? null, candidate: kb[fk] ?? null });
        }
      }
      knownDiffs.push({ type: 'changed', index: i, key: ka.key, candidateKey: kb.key, fields });
    }
  }

  const frameDiffs = [];
  for (const fk of ['gameSec', 'phase', 'hour', 'tick', 'paused']) {
    if ((a.frame[fk] ?? null) !== (b.frame[fk] ?? null)) {
      frameDiffs.push({ field: fk, baseline: a.frame[fk] ?? null, candidate: b.frame[fk] ?? null });
    }
  }

  const rollDiffs = [];
  if (a.hasRoll !== b.hasRoll) {
    rollDiffs.push({ field: 'hasRoll', baseline: a.hasRoll, candidate: b.hasRoll });
  }
  const maxR = Math.max(a.rolls.length, b.rolls.length);
  for (let i = 0; i < maxR; i += 1) {
    if (canonicalJson(a.rolls[i] ?? null) !== canonicalJson(b.rolls[i] ?? null)) {
      rollDiffs.push({ field: `rolls[${i}]`, baseline: a.rolls[i] ?? null, candidate: b.rolls[i] ?? null });
    }
  }

  return {
    self: selfDiffs,
    known: knownDiffs,
    frame: frameDiffs,
    rolls: rollDiffs,
  };
}

function diffCausalEdges(ea, eb, antA, antB) {
  const diffs = [];
  const fields = [
    'eventId',
    'parentEventId',
    'parentReceiptId',
    'sourceKey',
    'targetKey',
    'actorId',
    'commandId',
    'receiptId',
    'claimKey',
    'receiptClaimKey',
    'linkVia',
  ];
  for (let i = 0; i < fields.length; i += 1) {
    const f = fields[i];
    if (ea[f] !== eb[f]) diffs.push({ field: f, baseline: ea[f], candidate: eb[f] });
  }
  if (antA.status !== antB.status) {
    diffs.push({ field: 'antecedentStatus', baseline: antA.status, candidate: antB.status });
  }
  if (canonicalJson(antA.missing) !== canonicalJson(antB.missing)) {
    diffs.push({ field: 'missingAntecedents', baseline: [...antA.missing], candidate: [...antB.missing] });
  }
  return diffs;
}

function diffOutcomes(ea, eb) {
  const diffs = [];
  const oa = ea.outcome;
  const ob = eb.outcome;
  const fields = [
    'type',
    'status',
    'ok',
    'reason',
    'code',
    'creditStatus',
    'tradeStatus',
    'rewardStatus',
    'deliveryTarget',
    'cardId',
    'itemId',
    'quantity',
    'witnessObserved',
    'witnessCount',
    'matchedQuestCount',
    'signalRecorded',
  ];
  for (let i = 0; i < fields.length; i += 1) {
    const f = fields[i];
    if (oa[f] !== ob[f]) diffs.push({ field: f, baseline: oa[f], candidate: ob[f] });
  }
  if (ea.eventDigest !== eb.eventDigest) {
    diffs.push({ field: 'eventDigest', baseline: ea.eventDigest, candidate: eb.eventDigest });
  }
  if (ea.resultDigest !== eb.resultDigest) {
    diffs.push({ field: 'resultDigest', baseline: ea.resultDigest, candidate: eb.resultDigest });
  }
  return diffs;
}

/**
 * Compares two trace snapshots read-only after re-evaluating both through `chooseIntent`.
 * Collapses exact duplicate receipts and transient pending retries that resolve identically
 * (never double-counting retries/duplicates, never collapsing conflicts), and locates the
 * first differing candidate, choice, causal edge, input, or outcome summary.
 *
 * @param {object} rawBaseline
 * @param {object} rawCandidate
 * @param {object} [options={}]
 */
export function compareCausalTraces(rawBaseline, rawCandidate, options = {}) {
  const optR = readPlainRecord(options, 'invalid_options', COMPARE_OPTIONS_KEYS);
  if (!optR.ok) return optR;
  const opts = optR.value;
  if (opts.allowDifferentWorldId !== undefined && typeof opts.allowDifferentWorldId !== 'boolean') {
    return fail('invalid_options');
  }
  const allowDifferentWorldId = opts.allowDifferentWorldId === true;
  const replayOpts = {
    ...(opts.expectedPolicyVersion !== undefined ? { expectedPolicyVersion: opts.expectedPolicyVersion } : {}),
    ...(opts.expectedGeneratorVersion !== undefined ? { expectedGeneratorVersion: opts.expectedGeneratorVersion } : {}),
    ...(opts.verifyDigests !== undefined ? { verifyDigests: opts.verifyDigests } : {}),
  };

  const baseReplay = replayCausalTrace(rawBaseline, replayOpts);
  if (!baseReplay.valid) return fail(baseReplay.reason, { side: 'baseline' });
  const candReplay = replayCausalTrace(rawCandidate, replayOpts);
  if (!candReplay.valid) return fail(candReplay.reason, { side: 'candidate' });

  const incompleteReasons = [];
  for (const r of baseReplay.incompleteReasons) addUniqueSorted(incompleteReasons, r);
  for (const r of candReplay.incompleteReasons) addUniqueSorted(incompleteReasons, r);

  const versionMismatches = [];
  if (rawBaseline.policyVersion !== rawCandidate.policyVersion) {
    versionMismatches.push({
      field: 'policyVersion',
      baseline: rawBaseline.policyVersion,
      candidate: rawCandidate.policyVersion,
    });
  }
  if (rawBaseline.generatorVersion !== rawCandidate.generatorVersion) {
    versionMismatches.push({
      field: 'generatorVersion',
      baseline: rawBaseline.generatorVersion,
      candidate: rawCandidate.generatorVersion,
    });
  }
  if (baseReplay.status === 'version_mismatch' || candReplay.status === 'version_mismatch' || versionMismatches.length > 0) {
    addUniqueSorted(incompleteReasons, 'version_mismatch');
    const first = Object.freeze({
      index: 0,
      kind: 'snapshot',
      category: 'version_mismatch',
      versionMismatches: deepFreeze(versionMismatches),
      baselineVersionMismatches: baseReplay.versionMismatches,
      candidateVersionMismatches: candReplay.versionMismatches,
      summary: 'trace version mismatch',
    });
    return Object.freeze({
      ok: false,
      valid: true,
      status: 'version_mismatch',
      complete: false,
      matched: false,
      reason: 'version_mismatch',
      baseline: baseReplay.summary,
      candidate: candReplay.summary,
      baselineIncompleteReasons: baseReplay.incompleteReasons,
      candidateIncompleteReasons: candReplay.incompleteReasons,
      incompleteReasons: Object.freeze(incompleteReasons),
      versionMismatches: deepFreeze(versionMismatches),
      firstDivergence: first,
      firstChoiceDivergence: null,
      divergences: Object.freeze([first]),
    });
  }

  const divergences = [];
  let firstChoiceDivergence = null;
  const recordDiv = (div, hasChoiceDiff = false) => {
    const frozen = deepFreeze(div);
    divergences.push(frozen);
    if (hasChoiceDiff && firstChoiceDivergence === null) firstChoiceDivergence = frozen;
  };

  if (
    !allowDifferentWorldId &&
    rawBaseline.worldId !== null &&
    rawCandidate.worldId !== null &&
    rawBaseline.worldId !== rawCandidate.worldId
  ) {
    recordDiv({
      index: -1,
      kind: 'snapshot',
      category: 'world_mismatch',
      baselineWorldId: rawBaseline.worldId,
      candidateWorldId: rawCandidate.worldId,
      summary: `worldId mismatch: ${rawBaseline.worldId} != ${rawCandidate.worldId}`,
    });
  }

  for (const d of baseReplay.divergences) {
    recordDiv({ ...structuredClone(d), side: 'baseline' }, d.category === 'recompute_mismatch');
  }
  for (const d of candReplay.divergences) {
    recordDiv({ ...structuredClone(d), side: 'candidate' }, d.category === 'recompute_mismatch');
  }

  const timelineA = buildLogicalTimeline(rawBaseline, baseReplay);
  const timelineB = buildLogicalTimeline(rawCandidate, candReplay);
  const maxLen = Math.max(timelineA.length, timelineB.length);

  for (let i = 0; i < maxLen; i += 1) {
    const a = timelineA[i];
    const b = timelineB[i];
    if (!a || !b) {
      recordDiv({
        index: i,
        kind: (a ?? b).kind,
        category: 'missing_entry',
        baselineSeq: a?.seq ?? null,
        candidateSeq: b?.seq ?? null,
        summary: `logical entry #${i} missing in ${a ? 'candidate' : 'baseline'}`,
      });
      break;
    }
    if (a.kind !== b.kind) {
      recordDiv({
        index: i,
        kind: a.kind,
        category: 'entry_kind',
        baselineKind: a.kind,
        candidateKind: b.kind,
        baselineSeq: a.seq,
        candidateSeq: b.seq,
        summary: `logical entry #${i}: kind ${a.kind} != ${b.kind}`,
      });
      continue;
    }

    if (a.kind === 'restore') {
      if (canonicalJson(a.entry.restore) !== canonicalJson(b.entry.restore)) {
        recordDiv({
          index: i,
          kind: 'restore',
          category: 'restore_boundary',
          baselineSeq: a.seq,
          candidateSeq: b.seq,
          baselineRestore: structuredClone(a.entry.restore),
          candidateRestore: structuredClone(b.entry.restore),
          summary: `restore #${i}: snapshot recovery metadata differs`,
        });
      }
      continue;
    }

    if (a.kind === 'decision') {
      const ea = a.entry;
      const eb = b.entry;
      const edgeDiffs = diffCausalEdges(
        ea,
        eb,
        { status: a.verifiedAntecedentStatus, missing: a.verifiedMissingAntecedents },
        { status: b.verifiedAntecedentStatus, missing: b.verifiedMissingAntecedents }
      );
      const choiceDiffs = diffChoices(a.effectiveChoice, b.effectiveChoice);
      const bothRecompute = ea.verification === 'recompute' && eb.verification === 'recompute';
      const candDiffs = bothRecompute ? diffCandidates(ea.input.candidates, eb.input.candidates) : [];
      const inputDiffs = bothRecompute
        ? diffDecisionInputs(ea.input, eb.input)
        : { self: [], known: [], frame: [], rolls: [] };
      const hasInputDiff = inputDiffs.self.length > 0 ||
        inputDiffs.known.length > 0 ||
        inputDiffs.frame.length > 0 ||
        inputDiffs.rolls.length > 0;
      const coverageMismatch = ea.coverage !== eb.coverage || ea.verification !== eb.verification;

      if (candDiffs.length > 0 || choiceDiffs.length > 0 || edgeDiffs.length > 0 || hasInputDiff || coverageMismatch) {
        let category;
        if (coverageMismatch) category = 'coverage';
        else if (candDiffs.length > 0) category = 'candidate';
        else if (choiceDiffs.length > 0) category = 'choice';
        else if (edgeDiffs.length > 0) category = 'causal_edge';
        else category = 'input';

        const label = ea.decisionId ?? eb.decisionId ?? `seq:${ea.seq}`;
        recordDiv({
          index: i,
          kind: 'decision',
          category,
          decisionId: ea.decisionId ?? eb.decisionId,
          baselineSeq: a.seq,
          candidateSeq: b.seq,
          logicalTick: ea.logicalTick,
          gameSec: ea.gameSec,
          baselineChoice: structuredClone(a.effectiveChoice),
          candidateChoice: structuredClone(b.effectiveChoice),
          diffs: {
            candidates: candDiffs,
            inputs: inputDiffs,
            choice: choiceDiffs,
            causalEdge: edgeDiffs,
            ...(coverageMismatch
              ? { coverage: { baseline: ea.coverage, candidate: eb.coverage } }
              : {}),
          },
          summary: `decision #${i} (${label}): ${category} diverged (${a.effectiveChoice.status}:${a.effectiveChoice.id ?? a.effectiveChoice.reason ?? 'none'} vs ${b.effectiveChoice.status}:${b.effectiveChoice.id ?? b.effectiveChoice.reason ?? 'none'})`,
        }, choiceDiffs.length > 0);
      }
      continue;
    }

    // Settlement ('consequence' or 'committed'): compare origin causal link (ignoring
    // internal event_retry edges created when folding pending -> settled retries) while
    // keeping final receiptId/claimKey and outcome summary from the effective settled entry.
    const ea = a.entry;
    const eb = b.entry;
    const oa = a.originEntry ?? ea;
    const ob = b.originEntry ?? eb;
    const edgeViewA = oa === ea ? ea : { ...oa, receiptId: ea.receiptId, claimKey: ea.claimKey };
    const edgeViewB = ob === eb ? eb : { ...ob, receiptId: eb.receiptId, claimKey: eb.claimKey };
    const edgeDiffs = diffCausalEdges(
      edgeViewA,
      edgeViewB,
      {
        status: a.originDigestInfo?.antecedentStatus ?? oa.antecedentStatus,
        missing: a.originDigestInfo?.missingAntecedents ?? oa.missingAntecedents,
      },
      {
        status: b.originDigestInfo?.antecedentStatus ?? ob.antecedentStatus,
        missing: b.originDigestInfo?.missingAntecedents ?? ob.missingAntecedents,
      }
    );
    const outcomeDiffs = diffOutcomes(ea, eb);
    if (edgeDiffs.length > 0 || outcomeDiffs.length > 0) {
      const category = edgeDiffs.length > 0 ? 'causal_edge' : 'outcome_summary';
      recordDiv({
        index: i,
        kind: a.kind,
        category,
        eventId: ea.eventId ?? eb.eventId,
        baselineSeq: a.seq,
        candidateSeq: b.seq,
        logicalTick: ea.logicalTick,
        gameSec: ea.gameSec,
        baselineAttempts: a.attempts,
        candidateAttempts: b.attempts,
        diffs: {
          causalEdge: edgeDiffs,
          outcome: outcomeDiffs,
        },
        summary: `${a.kind} #${i} (${ea.eventId ?? eb.eventId ?? 'no_event'}): ${category} diverged`,
      });
    }
  }

  let status;
  if (divergences.length > 0) status = 'diverged';
  else if (incompleteReasons.length > 0) status = 'partial_match';
  else status = 'complete_match';

  const complete = status === 'complete_match';
  const matched = divergences.length === 0;
  const reason = complete ? null : (divergences.length > 0 ? divergences[0].category : incompleteReasons[0]);

  return Object.freeze({
    ok: complete,
    valid: true,
    status,
    complete,
    matched,
    reason,
    logicalCounts: Object.freeze({
      baseline: timelineA.length,
      candidate: timelineB.length,
    }),
    baseline: baseReplay.summary,
    candidate: candReplay.summary,
    baselineIncompleteReasons: baseReplay.incompleteReasons,
    candidateIncompleteReasons: candReplay.incompleteReasons,
    incompleteReasons: Object.freeze(incompleteReasons),
    versionMismatches: Object.freeze([]),
    firstDivergence: divergences[0] ?? null,
    firstChoiceDivergence,
    divergences: Object.freeze(divergences),
  });
}
