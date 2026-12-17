/**
 * @file src/network/routes/RoomEffects.js
 * Host-authoritative visibility-scoped projection for Turn 18 WorldSystems
 * (`worldEffects` wire payload) and strictly read-only client `worldEffectsView`
 * (Plan section 4.4 / WP-18R).
 *
 * Guarantees:
 * - Zero mutable module state, zero static circular imports, zero timers.
 * - Negotiated explicitly via `world_effects_v1` in `supportedFeatureIds` /
 *   `clientCapabilities`; legacy peers receive zero `worldEffects` fields.
 * - Missing, throwing, async, or malformed `visibleSubjectKeys(peerId)` fails
 *   closed to an empty subject list.
 * - Host re-crops candidate keys against peer membership, actor identity,
 *   Dual-Realm visibility, subscribed regions, private stashes, unrevealed
 *   secret encounters, and private AtomicWorld hosts before calling `view()`.
 * - Never calls `WorldSystems.advance()`, `clock.tick()`, or `dispose()`.
 * - Client `worldEffectsView` is deeply frozen and rejects wrong-room,
 *   wrong-world, stale-epoch, stale-frame, duplicate-conflict, malformed, or
 *   unnegotiated updates; detects sequence gaps and requests a barrier rebuild.
 */

import {
  RELIABILITY_CHANNELS,
  WIRE_MESSAGE_TYPES,
  createChallengeNonce,
} from '../WireProtocol.js';
import { subjectKey, worldFact } from '../../domain/world/WorldContext.js';
import { chooseIntent } from '../../ai/DecisionPolicy.js';

export const WORLD_EFFECTS_CAPABILITY = 'world_effects_v1';

const WORLD_EFFECTS_VERSION = 1;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const PRIVATE_TAGS = new Set([
  'hidden',
  'invisible',
  'private',
  'secret',
  'stealth',
  'unloaded',
  'occluded',
]);
const ENVELOPE_KEYS = [
  'version',
  'roomId',
  'epoch',
  'seq',
  'frameSeq',
  'worldId',
  'revision',
  'mode',
  'subjects',
];
const SUBJECT_KEYS = ['key', 'tags', 'values'];
const AUTHORITATIVE_MODES = new Set(['host', 'solo']);

const EMPTY_SUBJECTS = Object.freeze([]);
const EMPTY_WORLD_EFFECTS_VIEW = Object.freeze({
  version: WORLD_EFFECTS_VERSION,
  worldId: null,
  revision: 0,
  subjects: EMPTY_SUBJECTS,
});

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const cleanZero = (v) => (v === 0 ? 0 : v);
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;
const isNonNegativeSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const isPositiveSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 1;
const isReservedActorId = (v) => v.startsWith('port/') || v.startsWith('system/');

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

function readOwnDataField(obj, key) {
  if (!hasOwn(obj, key)) return { present: false, valid: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
    return { present: true, valid: false, value: undefined };
  }
  return { present: true, valid: true, value: desc.value };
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

function isSpatialProbe(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (hasOwn(value, 'check')) {
    const desc = Object.getOwnPropertyDescriptor(value, 'check');
    return Boolean(desc && hasOwn(desc, 'value') && isSyncFunction(desc.value));
  }
  return isSyncFunction(value.check);
}

function swallowThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  try {
    let cursor = value;
    while (cursor !== null) {
      const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
      if (desc) {
        if (hasOwn(desc, 'value') && typeof desc.value === 'function') {
          desc.value.call(value, () => {}, () => {});
        }
        return;
      }
      cursor = Object.getPrototypeOf(cursor);
    }
  } catch {
    // Isolate malformed thenables.
  }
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

function rollCacheKey(purpose, ordinal) {
  if (typeof purpose !== 'string' || typeof ordinal !== 'number' || !Number.isFinite(ordinal)) return null;
  return JSON.stringify([purpose, cleanZero(ordinal)]);
}

function freezeCachedRollValue(value) {
  if (value === null || typeof value !== 'object') return value;
  try {
    return deepFreeze(structuredClone(value));
  } catch {
    return hasOwn(value, 'ok') && value.ok === false && typeof value.reason === 'string'
      ? Object.freeze({ ok: false, reason: value.reason })
      : undefined;
  }
}

function buildRecordedIntentInput(input, cachedDraws) {
  if (!isPlainRecord(input)) return { recordedInput: input, hasRollFn: false, cloneSource: null };
  const keys = Reflect.ownKeys(input);
  const recorded = {};
  const cloneSource = {};
  let hasRollFn = false;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) {
      return { recordedInput: input, hasRollFn: false, cloneSource: null };
    }
    const desc = Object.getOwnPropertyDescriptor(input, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return { recordedInput: input, hasRollFn: false, cloneSource: null };
    }
    if (k === 'roll' && typeof desc.value === 'function') {
      hasRollFn = true;
      const rawRoll = desc.value;
      recorded.roll = function recordedDecisionRoll(purpose, ordinal) {
        const key = rollCacheKey(purpose, ordinal);
        if (key !== null && cachedDraws.has(key)) {
          const hit = cachedDraws.get(key);
          if (hit.threw) throw new Error('roll_failed');
          return hit.value;
        }
        try {
          const value = rawRoll(purpose, ordinal);
          if (key !== null) cachedDraws.set(key, { threw: false, value: freezeCachedRollValue(value) });
          return value;
        } catch (err) {
          if (key !== null) cachedDraws.set(key, { threw: true, value: undefined });
          throw err;
        }
      };
    } else {
      recorded[k] = desc.value;
      cloneSource[k] = desc.value;
    }
  }
  return { recordedInput: recorded, hasRollFn, cloneSource };
}

function createIsolatedChooseIntent(observer, isActive, expectedWorldId) {
  if (!isSyncFunction(observer)) return null;
  if (observer === chooseIntent) return chooseIntent;
  let observing = false;
  return function isolatedChooseIntent(input) {
    const cachedDraws = new Map();
    const { recordedInput, hasRollFn, cloneSource } = buildRecordedIntentInput(input, cachedDraws);
    const authoritative = chooseIntent(recordedInput);
    if (observing || !cloneSource) return authoritative;
    let activeNow = false;
    try {
      activeNow = isActive() === true;
    } catch {
      return authoritative;
    }
    if (!activeNow) return authoritative;
    if (expectedWorldId !== null) {
      const selfField = readOwnDataField(cloneSource, 'self');
      const keyField =
        selfField.present && selfField.valid && selfField.value && typeof selfField.value === 'object'
          ? readOwnDataField(selfField.value, 'key')
          : { present: false, valid: true, value: undefined };
      const subjectWorldId =
        keyField.present && keyField.valid ? parseCanonicalSubjectKey(keyField.value)?.worldId ?? null : null;
      if (subjectWorldId !== expectedWorldId) return authoritative;
    }
    let cloned;
    try {
      cloned = deepFreeze(structuredClone(cloneSource));
    } catch {
      return authoritative;
    }
    let active = true;
    const replayRoll = hasRollFn
      ? function replayDecisionRoll(purpose, ordinal) {
          if (!active) return fail('observer_inactive');
          const key = rollCacheKey(purpose, ordinal);
          if (key === null || !cachedDraws.has(key)) return fail('roll_unavailable');
          const hit = cachedDraws.get(key);
          if (hit.threw) throw new Error('roll_failed');
          return hit.value;
        }
      : undefined;
    const observedInput = hasRollFn ? Object.freeze({ ...cloned, roll: replayRoll }) : cloned;
    observing = true;
    try {
      swallowThenable(observer(observedInput));
    } catch {
      // Isolate observer failures so authoritative decisions never change.
    } finally {
      active = false;
      observing = false;
    }
    return authoritative;
  };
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

function inspectExactRecord(raw, expectedKeys, invalidReason) {
  if (!isPlainRecord(raw)) return fail(invalidReason);
  const keys = Reflect.ownKeys(raw);
  if (keys.length !== expectedKeys.length) {
    return fail(keys.length < expectedKeys.length ? 'missing_field' : 'unknown_field');
  }
  const expectedSet = new Set(expectedKeys);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    if (!expectedSet.has(k)) return fail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property');
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    out[k] = desc.value;
  }
  return out;
}

function parseCanonicalSubjectKey(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw[0] !== '[' || raw[raw.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 3) return null;
  const [worldId, kind, id] = parts;
  if (!isNonEmptyTrimmed(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) {
    return null;
  }
  if (JSON.stringify(parts) !== raw) return null;
  const canonical = subjectKey({ worldId, kind, id });
  if (typeof canonical !== 'string' || canonical !== raw) return null;
  return { worldId, kind, id };
}

function parseEmbeddedRegionKey(parsed) {
  if (!parsed || (parsed.kind !== 'site' && parsed.kind !== 'cell')) return null;
  const rawId = parsed.id;
  if (rawId.length < 9 || rawId[0] !== '[' || rawId[rawId.length - 1] !== ']') return null;
  let parts;
  try {
    parts = JSON.parse(rawId);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length < 4) return null;
  const [, domainId, floorId, regionId] = parts;
  if (!Number.isSafeInteger(domainId) || !Number.isSafeInteger(floorId) || !isNonEmptyTrimmed(regionId)) {
    return null;
  }
  return { worldId: parsed.worldId, domainId, floorId, regionId };
}

function parsePortHostId(parsed) {
  if (!parsed || parsed.kind !== 'port') return null;
  const rawId = parsed.id;
  if (rawId.length < 5 || rawId[0] !== '[' || rawId[rawId.length - 1] !== ']') return null;
  let parts;
  try {
    parts = JSON.parse(rawId);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 2) return null;
  const [hostId, portId] = parts;
  if (!isNonEmptyTrimmed(hostId) || !isNonEmptyTrimmed(portId)) return null;
  if (JSON.stringify(parts) !== rawId) return null;
  return hostId;
}

function capabilitiesIncludeWorldEffects(caps) {
  if (!isPlainRecord(caps)) return false;
  if (caps.supportsWorldEffects === false) return false;
  if (!Array.isArray(caps.supportedFeatureIds)) return false;
  return caps.supportedFeatureIds.includes(WORLD_EFFECTS_CAPABILITY);
}

function packetAdvertisesWorldEffects(pkt) {
  if (!isPlainRecord(pkt)) return false;
  if (isPlainRecord(pkt.protocolCapabilities) && pkt.protocolCapabilities.supportsWorldEffects === false) {
    return false;
  }
  const lists = [];
  if (Array.isArray(pkt.worldJoinHandshake?.clientCapabilities)) {
    lists.push(pkt.worldJoinHandshake.clientCapabilities);
  }
  if (Array.isArray(pkt.protocolCapabilities?.supportedFeatureIds)) {
    lists.push(pkt.protocolCapabilities.supportedFeatureIds);
  }
  if (Array.isArray(pkt.clientCapabilities)) {
    lists.push(pkt.clientCapabilities);
  }
  if (lists.length === 0) return false;
  for (let i = 0; i < lists.length; i += 1) {
    if (!lists[i].includes(WORLD_EFFECTS_CAPABILITY)) return false;
  }
  return true;
}

function normalizeSubjects(rawSubjects, expectedWorldId, allowedKeySet) {
  if (!isDensePlainArray(rawSubjects)) return fail('invalid_subjects');
  const seen = new Set();
  const normalized = [];
  for (let i = 0; i < rawSubjects.length; i += 1) {
    const rec = inspectExactRecord(rawSubjects[i], SUBJECT_KEYS, 'invalid_subject');
    if (rec.ok === false) return rec;
    const parsedKey = parseCanonicalSubjectKey(rec.key);
    if (!parsedKey) return fail('invalid_subject_key');
    if (parsedKey.worldId !== expectedWorldId) return fail('cross_world_identity');
    if (allowedKeySet && !allowedKeySet.has(rec.key)) continue;
    if (seen.has(rec.key)) return fail('duplicate_subject');
    seen.add(rec.key);

    if (!isDensePlainArray(rec.tags)) return fail('invalid_tags');
    const tagSet = new Set();
    for (let t = 0; t < rec.tags.length; t += 1) {
      const tag = rec.tags[t];
      if (!isNonEmptyTrimmed(tag)) return fail('invalid_tags');
      if (PRIVATE_TAGS.has(tag)) return fail('private_tag_leaked');
      if (tagSet.has(tag)) return fail('duplicate_tag');
      tagSet.add(tag);
    }
    const sortedTags = Array.from(tagSet).sort(compareCodePoint);

    if (!isPlainRecord(rec.values)) return fail('invalid_values');
    const rawValKeys = Reflect.ownKeys(rec.values);
    const valEntries = [];
    for (let v = 0; v < rawValKeys.length; v += 1) {
      const vk = rawValKeys[v];
      if (typeof vk !== 'string') return fail('invalid_field_key');
      if (DANGEROUS_KEYS.has(vk) || hasOwn(Object.prototype, vk)) return fail('dangerous_property');
      if (!isNonEmptyTrimmed(vk)) return fail('invalid_values');
      const desc = Object.getOwnPropertyDescriptor(rec.values, vk);
      if (!desc || !desc.enumerable) return fail('non_enumerable_property');
      if (!hasOwn(desc, 'value')) return fail('accessor_property');
      if (typeof desc.value !== 'number' || !Number.isFinite(desc.value)) return fail('invalid_values');
      valEntries.push([vk, cleanZero(desc.value)]);
    }
    valEntries.sort((a, b) => compareCodePoint(a[0], b[0]));
    const cleanValues = {};
    for (let v = 0; v < valEntries.length; v += 1) {
      Object.defineProperty(cleanValues, valEntries[v][0], {
        value: valEntries[v][1],
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    normalized.push(
      Object.freeze({
        key: rec.key,
        tags: Object.freeze(sortedTags),
        values: Object.freeze(cleanValues),
      })
    );
  }
  normalized.sort((a, b) => compareCodePoint(a.key, b.key));
  return Object.freeze(normalized);
}

function digestView(worldId, revision, subjects) {
  return JSON.stringify([worldId, revision, subjects]);
}

function cloneWireEnvelope(envelope) {
  return {
    version: envelope.version,
    roomId: envelope.roomId,
    epoch: envelope.epoch,
    seq: envelope.seq,
    frameSeq: envelope.frameSeq,
    worldId: envelope.worldId,
    revision: envelope.revision,
    mode: envelope.mode,
    subjects: envelope.subjects.map((s) => ({
      key: s.key,
      tags: s.tags.slice(),
      values: { ...s.values },
    })),
  };
}

/**
 * Creates a host-authoritative `onFact(fact)` adapter suitable for passing to
 * `HostRaidEncounter`. Rejects any call made outside host authority, after
 * leaving/restarting the room, from a superseded encounter epoch, or carrying
 * malformed, cross-world, or unauthorized actor identities.
 *
 * @param {object} session HostAuthoritativeSession instance.
 * @param {object} [binding]
 * @param {string} [binding.roomId]
 * @param {string | null} [binding.epoch]
 * @param {string} [binding.encounterId]
 * @param {number} [binding.raidEpoch]
 * @param {(fact: Readonly<object>) => unknown} [binding.onFact]
 */
export function createHostFactAdapter(session, binding = {}) {
  const bound = binding && typeof binding === 'object' ? binding : {};
  const boundRoomId = isNonEmptyTrimmed(bound.roomId) ? bound.roomId : null;
  const boundEpoch = isNonEmptyTrimmed(bound.epoch) ? bound.epoch : null;
  const boundEncounterId = isNonEmptyTrimmed(bound.encounterId) ? bound.encounterId : null;
  const boundRaidEpoch = isNonNegativeSafeInt(bound.raidEpoch) ? bound.raidEpoch : null;
  const explicitOnFact = typeof bound.onFact === 'function' ? bound.onFact : null;

  return function hostAuthoritativeOnFact(rawFact) {
    if (!session || session._disposed || session.role !== 'host' || !isNonEmptyTrimmed(session.roomId)) {
      return fail('not_host_authority');
    }
    if (boundRoomId !== null && session.roomId !== boundRoomId) {
      return fail('session_mismatch');
    }
    if (boundEpoch !== null && session._effects?.epoch !== boundEpoch) {
      return fail('epoch_mismatch');
    }
    if (boundRaidEpoch !== null && session._raidEpoch !== boundRaidEpoch) {
      return fail('stale_encounter');
    }
    if (boundEncounterId !== null && session._hostRaid?.raid?.roster?.raidId !== boundEncounterId) {
      return fail('stale_encounter');
    }

    const clean = worldFact(rawFact);
    if (clean.ok === false) return clean;

    const systems = session._effects?.getSystems?.() ?? null;
    const descriptorWorldId = isNonEmptyTrimmed(session.worldDescriptor?.worldId)
      ? session.worldDescriptor.worldId
      : null;
    if (systems && descriptorWorldId && systems.worldId !== descriptorWorldId) {
      return fail('cross_world_identity');
    }
    const worldId = systems?.worldId ?? descriptorWorldId;
    if (!isNonEmptyTrimmed(worldId)) {
      return fail('missing_world_id');
    }
    if (clean.sourceKey !== null && parseCanonicalSubjectKey(clean.sourceKey)?.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    if (clean.targetKey !== null && parseCanonicalSubjectKey(clean.targetKey)?.worldId !== worldId) {
      return fail('cross_world_identity');
    }
    if (hasOwn(clean.payload, 'worldId') && clean.payload.worldId !== worldId) {
      return fail('cross_world_identity');
    }

    if (clean.actorId !== null) {
      if (isReservedActorId(clean.actorId)) {
        return fail('unauthorized_actor');
      }
      if (boundEncounterId !== null) {
        const knownCombatant = Boolean(session.combatService?.getCombatant?.(clean.actorId));
        const knownSlot = Boolean(session._hostRaid?.raid?.slots?.has(clean.actorId));
        if (!knownCombatant && !knownSlot) {
          return fail('unknown_actor');
        }
      }
    }

    const sink = explicitOnFact ?? session._effects?.onFactHook?.() ?? null;
    if (typeof sink === 'function') {
      const res = sink(clean);
      if (res !== null && typeof res === 'object' && hasOwn(res, 'ok')) {
        return res;
      }
      return Object.freeze({ ok: true, accepted: true, eventId: clean.eventId });
    }

    if (!systems || systems.disposed || !AUTHORITATIVE_MODES.has(systems.authority)) {
      return fail('world_systems_unavailable');
    }
    const accepted = systems.accept(clean);
    if (accepted?.ok === false) {
      session._effects?.recordError?.(accepted.reason);
    }
    return accepted;
  };
}

export class RoomEffects {
  constructor(session, options = {}) {
    this.room = session;
    this._getWorldSystems = null;
    this._visibleSubjectKeys = null;
    this._onFact = null;
    this._resolveContactTarget = null;
    this._conditionRules = undefined;
    this._tactics = undefined;
    this._canSee = null;
    this._spatial = null;
    this._isWalkable = null;
    this._getEffective = null;
    this._chooseIntent = null;
    this._wrappedChooseIntent = null;
    this._resetSeq = 0;
    this._applyOptions(options);
    this._baseChooseIntentWorldId = this._chooseIntent ? this._readDescriptorWorldId() : null;
    this._baseRaidTactics = Object.freeze({
      tactics: this._tactics,
      canSee: this._canSee,
      spatial: this._spatial,
      isWalkable: this._isWalkable,
      getEffective: this._getEffective,
      chooseIntent: this._chooseIntent,
    });

    this._epochSeq = 0;
    this._peers = new Map();
    this._view = EMPTY_WORLD_EFFECTS_VIEW;
    this._negotiated = false;
    this._roomId = null;
    this._epoch = null;
    this._lastSeq = 0;
    this._lastFrameSeq = -1;
    this._lastRevision = 0;
    this._lastDigest = null;
    this._rebuildInFlight = false;
    this._gapCount = 0;
    this._reason = 'offline';
    this._lastError = null;
  }

  _applyOptions(options) {
    if (!options || typeof options !== 'object') return;
    if (hasOwn(options, 'getWorldSystems')) {
      this._getWorldSystems = typeof options.getWorldSystems === 'function' ? options.getWorldSystems : null;
    }
    if (hasOwn(options, 'visibleSubjectKeys')) {
      this._visibleSubjectKeys =
        typeof options.visibleSubjectKeys === 'function' ? options.visibleSubjectKeys : null;
    }
    if (hasOwn(options, 'onFact')) {
      this._onFact = typeof options.onFact === 'function' ? options.onFact : null;
    }
    if (hasOwn(options, 'resolveContactTarget')) {
      this._resolveContactTarget =
        typeof options.resolveContactTarget === 'function' ? options.resolveContactTarget : null;
    }
    if (hasOwn(options, 'conditionRules')) {
      this._conditionRules = Array.isArray(options.conditionRules) ? options.conditionRules : undefined;
    }
    this._applyRaidTacticsOptions(options);
  }

  _applyRaidTacticsOptions(options) {
    const tactics = readOwnDataField(options, 'tactics');
    if (tactics.present) {
      this._tactics = tactics.valid && typeof tactics.value === 'boolean' ? tactics.value : undefined;
    }
    const canSee = readOwnDataField(options, 'canSee');
    if (canSee.present) {
      this._canSee = canSee.valid && isSyncFunction(canSee.value) ? canSee.value : null;
    }
    const spatial = readOwnDataField(options, 'spatial');
    if (spatial.present) {
      this._spatial = spatial.valid && isSpatialProbe(spatial.value) ? spatial.value : null;
    }
    const isWalkable = readOwnDataField(options, 'isWalkable');
    if (isWalkable.present) {
      this._isWalkable = isWalkable.valid && isSyncFunction(isWalkable.value) ? isWalkable.value : null;
    }
    const getEffective = readOwnDataField(options, 'getEffective');
    if (getEffective.present) {
      this._getEffective = getEffective.valid && isSyncFunction(getEffective.value) ? getEffective.value : null;
    }
    const chooseIntentField = readOwnDataField(options, 'chooseIntent');
    if (chooseIntentField.present) {
      this._chooseIntent =
        chooseIntentField.valid && isSyncFunction(chooseIntentField.value) ? chooseIntentField.value : null;
      this._wrappedChooseIntent = null;
    }
  }

  get view() {
    return this._view;
  }

  get epoch() {
    return this._epoch;
  }

  onFactHook() {
    return this._onFact;
  }

  _readDescriptorWorldId() {
    const descWorld = this.room?.worldDescriptor?.worldId;
    return isNonEmptyTrimmed(descWorld) ? descWorld : null;
  }

  _readBoundWorldId() {
    const descWorld = this._readDescriptorWorldId();
    if (typeof this._getWorldSystems === 'function' && this.room?.role === 'host') {
      const sysWorld = this.worldId();
      if (!sysWorld) return null;
      if (descWorld && sysWorld !== descWorld) return null;
      return sysWorld;
    }
    return descWorld;
  }

  _resolveChooseIntentHook() {
    const raw = this._chooseIntent;
    if (!raw) return null;
    if (raw === chooseIntent) return chooseIntent;
    const isBaseline = raw === this._baseRaidTactics.chooseIntent;
    const currentWorldId = this._readBoundWorldId();
    if (isBaseline && this._baseChooseIntentWorldId !== null && currentWorldId !== this._baseChooseIntentWorldId) {
      return null;
    }
    const hadSystems = typeof this._getWorldSystems === 'function' && this.room?.role === 'host';
    if (hadSystems && currentWorldId === null) return null;
    const cached = this._wrappedChooseIntent;
    if (
      cached &&
      cached.raw === raw &&
      cached.resetSeq === this._resetSeq &&
      cached.epoch === this._epoch &&
      cached.roomId === this._roomId &&
      cached.worldId === currentWorldId
    ) {
      return cached.fn;
    }
    const boundResetSeq = this._resetSeq;
    const boundEpoch = this._epoch;
    const boundRoomId = this._roomId;
    const boundWorldId = currentWorldId;
    const isActive = () => {
      if (!this.room || this.room._disposed || this.room.role !== 'host') return false;
      if (this._resetSeq !== boundResetSeq || this._epoch !== boundEpoch) return false;
      if (this._roomId !== boundRoomId) return false;
      if (boundRoomId !== null && this.room.roomId !== boundRoomId) return false;
      if (this._chooseIntent !== raw) return false;
      if (hadSystems && this.worldId() === null) return false;
      if (boundWorldId !== null && this._readBoundWorldId() !== boundWorldId) return false;
      return true;
    };
    const fn = createIsolatedChooseIntent(raw, isActive, boundWorldId);
    if (!fn) return null;
    this._wrappedChooseIntent = {
      raw,
      resetSeq: boundResetSeq,
      epoch: boundEpoch,
      roomId: boundRoomId,
      worldId: boundWorldId,
      fn,
    };
    return fn;
  }

  raidHooks() {
    const chooseIntentHook = this._resolveChooseIntentHook();
    return {
      ...(this._resolveContactTarget ? { resolveContactTarget: this._resolveContactTarget } : {}),
      ...(this._conditionRules !== undefined ? { conditionRules: this._conditionRules } : {}),
      ...(this._tactics !== undefined ? { tactics: this._tactics } : {}),
      ...(this._canSee ? { canSee: this._canSee } : {}),
      ...(this._spatial ? { spatial: this._spatial } : {}),
      ...(this._isWalkable ? { isWalkable: this._isWalkable } : {}),
      ...(this._getEffective ? { getEffective: this._getEffective } : {}),
      ...(chooseIntentHook ? { chooseIntent: chooseIntentHook } : {}),
    };
  }

  recordError(reason) {
    this._lastError = isNonEmptyTrimmed(reason) ? reason : String(reason || 'unknown_error');
  }

  hostEnabled() {
    return (
      typeof this._getWorldSystems === 'function' &&
      capabilitiesIncludeWorldEffects(this.room?.protocolCapabilities)
    );
  }

  effectiveHostCapabilities() {
    const base = this.room?.protocolCapabilities;
    if (!isPlainRecord(base) || this.room?.role !== 'host' || this.hostEnabled()) {
      return base;
    }
    const existing = Array.isArray(base.supportedFeatureIds) ? base.supportedFeatureIds : [];
    const filtered = existing.filter((id) => id !== WORLD_EFFECTS_CAPABILITY);
    return Object.freeze({
      ...base,
      supportedFeatureIds: Object.freeze(filtered),
    });
  }

  getSystems() {
    if (this.room?.role !== 'host' || typeof this._getWorldSystems !== 'function') return null;
    let systems;
    try {
      systems = this._getWorldSystems();
    } catch {
      this._lastError = 'world_systems_provider_error';
      return null;
    }
    if (!systems || typeof systems !== 'object' || typeof systems.view !== 'function') return null;
    if (systems.disposed === true) return null;
    if (!AUTHORITATIVE_MODES.has(systems.authority)) {
      this._lastError = 'invalid_world_systems_authority';
      return null;
    }
    const descriptorWorldId = this.room?.worldDescriptor?.worldId;
    if (isNonEmptyTrimmed(descriptorWorldId) && systems.worldId !== descriptorWorldId) {
      this._lastError = 'cross_world_identity';
      return null;
    }
    return systems;
  }

  worldId() {
    return this.getSystems()?.worldId ?? null;
  }

  beginHostRoom(options) {
    this.reset('host_ready');
    this._applyOptions(options);
    this._epochSeq += 1;
    this._roomId = this.room?.roomId ?? null;
    this._epoch = `${createChallengeNonce('eff_ep')}_${this._epochSeq}`;
    this._wrappedChooseIntent = null;
    if (!this.hostEnabled()) {
      this._reason =
        typeof this._getWorldSystems === 'function'
          ? 'host_capability_disabled'
          : 'world_systems_unavailable';
    } else if (!this._visibleSubjectKeys) {
      this._reason = 'missing_visible_subject_keys';
    } else {
      this._reason = null;
    }
  }

  negotiatePeer(peerId, joinPacket) {
    if (this.room?.role !== 'host' || !isNonEmptyTrimmed(peerId)) return false;
    if (!this.hostEnabled()) {
      const reason =
        typeof this._getWorldSystems === 'function'
          ? 'host_capability_disabled'
          : 'world_systems_unavailable';
      this._peers.set(peerId, { negotiated: false, reason, seq: 0 });
      return false;
    }
    if (!packetAdvertisesWorldEffects(joinPacket)) {
      this._peers.set(peerId, { negotiated: false, reason: 'peer_capability_missing', seq: 0 });
      return false;
    }
    this._peers.set(peerId, {
      negotiated: true,
      reason: null,
      seq: 0,
      lastSentDigest: null,
      lastSentFrameSeq: -1,
      lastSentRevision: 0,
      lastSentWorldId: null,
      lastSentCleared: false,
      lastSentPayload: null,
    });
    return true;
  }

  onPeerReconnect(peerId, reconnectPacket) {
    if (this.room?.role !== 'host' || !isNonEmptyTrimmed(peerId)) return false;
    const state = this._peers.get(peerId);
    if (!state || !state.negotiated) return false;
    if (
      isPlainRecord(reconnectPacket?.protocolCapabilities) &&
      !capabilitiesIncludeWorldEffects(reconnectPacket.protocolCapabilities)
    ) {
      state.negotiated = false;
      state.reason = 'peer_capability_missing';
      return false;
    }
    return true;
  }

  markPeerDisconnected(_peerId) {
    // Keep negotiated flag and monotonic seq across preserved reconnects.
  }

  removePeer(peerId) {
    this._peers.delete(peerId);
  }

  _collectPeerActorMap() {
    const byActor = new Map();
    const peers = this.room?._peersById;
    if (peers instanceof Map) {
      for (const peer of peers.values()) {
        if (peer && isNonEmptyTrimmed(peer.actorId)) {
          byActor.set(peer.actorId, peer);
        }
      }
    }
    return byActor;
  }

  _isInPrivateStash(itemId) {
    const stashes = this.room?._privateStashesByActor;
    if (!(stashes instanceof Map) || stashes.size === 0) return false;
    for (const items of stashes.values()) {
      if (!Array.isArray(items)) continue;
      for (let i = 0; i < items.length; i += 1) {
        const entry = items[i];
        if (!entry || typeof entry !== 'object') continue;
        if (entry.instanceId === itemId || entry.id === itemId || entry.itemId === itemId) {
          return true;
        }
      }
    }
    return false;
  }

  _isUnrevealedSecret(id) {
    const secrets = this.room?._secretEncountersById;
    if (!(secrets instanceof Map) || secrets.size === 0) return false;
    const record = secrets.get(id);
    return Boolean(record && record.revealed !== true);
  }

  _filterKeysForPeer(peerId, expectedWorldId) {
    if (typeof this._visibleSubjectKeys !== 'function') return [];
    const s = this.room;
    const peer = s._peersById?.get(peerId);
    const snap = s._actorSnapshotsByPeerId?.get(peerId);
    if (!peer || !peer.connected || !snap || snap.actorId !== peer.actorId) return [];

    if (s._dualRealmEnforced && s.regionSubscriptionManager) {
      const activeRegion = s._getPeerRegionKey(peerId);
      const access = s.regionSubscriptionManager.canPeerSubscribeToRegion(peerId, activeRegion, {
        passportId: peer.passportId || null,
      });
      if (!access.allowed) return [];
    }

    let raw;
    try {
      raw = this._visibleSubjectKeys(peerId);
    } catch {
      this._lastError = 'visible_subject_keys_error';
      return [];
    }
    if (raw === null || raw === undefined || typeof raw === 'string') return [];
    if (typeof raw === 'object' || typeof raw === 'function') {
      if (typeof raw.then === 'function') {
        Promise.resolve(raw).catch(() => {});
        this._lastError = 'async_visible_subject_keys_unsupported';
        return [];
      }
    }
    if (typeof raw[Symbol.iterator] !== 'function') return [];

    const peerByActor = this._collectPeerActorMap();
    const atomicWorld = s._ports?.getWorld?.() ?? null;
    const unique = new Set();

    try {
      for (const candidate of raw) {
        if (typeof candidate !== 'string') continue;
        const parsed = parseCanonicalSubjectKey(candidate);
        if (!parsed || parsed.worldId !== expectedWorldId) continue;

        if (parsed.kind === 'actor') {
          if (isReservedActorId(parsed.id)) continue;
          const targetPeer = peerByActor.get(parsed.id);
          if (targetPeer && targetPeer.peerId !== peerId) {
            if (s._dualRealmEnforced && !s._isPeerVisibleToViewer(peerId, targetPeer.peerId)) {
              continue;
            }
            const targetRegion = s._getPeerRegionKey(targetPeer.peerId);
            if (s.regionSubscriptionManager && !s.regionSubscriptionManager.isPeerSubscribed(peerId, targetRegion)) {
              continue;
            }
          }
        } else if (parsed.kind === 'site' || parsed.kind === 'cell') {
          const regionKey = parseEmbeddedRegionKey(parsed);
          if (regionKey && s.regionSubscriptionManager) {
            if (!s.regionSubscriptionManager.isPeerSubscribed(peerId, regionKey)) {
              continue;
            }
          }
        } else if (parsed.kind === 'port') {
          const hostId = parsePortHostId(parsed);
          if (hostId && atomicWorld?.hosts instanceof Map) {
            const bound = atomicWorld.hosts.get(hostId)?.host;
            if (bound?.private) continue;
            if (bound && peerId !== s._localPeerId && s._ports && !s._ports.localToHost(peerId)) {
              continue;
            }
          }
        } else if (parsed.kind === 'item') {
          if (this._isInPrivateStash(parsed.id)) continue;
        }

        if (this._isUnrevealedSecret(parsed.id)) continue;
        unique.add(candidate);
      }
    } catch {
      this._lastError = 'visible_subject_keys_error';
      return [];
    }

    return Array.from(unique).sort(compareCodePoint);
  }

  _buildCandidate(peerId, state) {
    const systems = this.getSystems();
    if (!systems) {
      if (state.seq > 0 && !state.lastSentCleared) {
        const worldId = state.lastSentWorldId ?? this.room?.worldDescriptor?.worldId;
        if (!isNonEmptyTrimmed(worldId)) return null;
        return {
          worldId,
          revision: state.lastSentRevision,
          subjects: EMPTY_SUBJECTS,
          digest: digestView(worldId, state.lastSentRevision, EMPTY_SUBJECTS),
          cleared: true,
        };
      }
      return null;
    }

    const allowedKeys = this._filterKeysForPeer(peerId, systems.worldId);
    let rawView;
    try {
      rawView = systems.view(allowedKeys);
    } catch {
      this._lastError = 'world_systems_view_error';
      return null;
    }
    if (!rawView || rawView.ok === false) {
      this._lastError = rawView?.reason || 'world_systems_view_failed';
      return null;
    }
    if (
      rawView.version !== WORLD_EFFECTS_VERSION ||
      rawView.worldId !== systems.worldId ||
      !isNonNegativeSafeInt(rawView.revision)
    ) {
      this._lastError = 'invalid_world_systems_view';
      return null;
    }

    const allowedSet = new Set(allowedKeys);
    const cleanSubjects = normalizeSubjects(rawView.subjects, systems.worldId, allowedSet);
    if (cleanSubjects.ok === false) {
      this._lastError = cleanSubjects.reason;
      return null;
    }

    return {
      worldId: systems.worldId,
      revision: rawView.revision,
      subjects: cleanSubjects,
      digest: digestView(systems.worldId, rawView.revision, cleanSubjects),
      cleared: false,
    };
  }

  changed() {
    const s = this.room;
    if (!s || s.role !== 'host' || !s.roomId || !this.hostEnabled()) return false;
    for (const [peerId, peer] of s._peersById.entries()) {
      if (!peer?.connected || peerId === s._localPeerId) continue;
      const state = this._peers.get(peerId);
      if (!state || !state.negotiated) continue;
      const candidate = this._buildCandidate(peerId, state);
      if (!candidate) continue;
      if (state.seq === 0 || candidate.digest !== state.lastSentDigest) {
        return true;
      }
    }
    return false;
  }

  emitForPeer(peerId, frameSeq, options = {}) {
    const s = this.room;
    if (!s || s.role !== 'host' || !isNonEmptyTrimmed(s.roomId) || !isNonEmptyTrimmed(this._epoch)) {
      return null;
    }
    if (peerId === s._localPeerId) return null;
    const peer = s._peersById?.get(peerId);
    if (!peer?.connected) return null;
    const state = this._peers.get(peerId);
    if (!state || !state.negotiated) return null;
    if (!isNonNegativeSafeInt(frameSeq)) return null;

    const candidate = this._buildCandidate(peerId, state);
    if (!candidate) return null;

    const forceSnapshot = options.forceSnapshot === true;
    if (
      state.seq > 0 &&
      frameSeq === state.lastSentFrameSeq &&
      candidate.digest === state.lastSentDigest &&
      state.lastSentPayload
    ) {
      return forceSnapshot ? cloneWireEnvelope(state.lastSentPayload) : null;
    }
    if (!forceSnapshot && state.seq > 0 && candidate.digest === state.lastSentDigest) {
      return null;
    }

    const isRollback = state.seq > 0 && candidate.revision < state.lastSentRevision;
    const mode = forceSnapshot || state.seq === 0 || isRollback || candidate.cleared ? 'snapshot' : 'update';
    state.seq += 1;
    state.lastSentDigest = candidate.digest;
    state.lastSentFrameSeq = frameSeq;
    state.lastSentRevision = candidate.revision;
    state.lastSentWorldId = candidate.worldId;
    state.lastSentCleared = candidate.cleared;

    const envelope = {
      version: WORLD_EFFECTS_VERSION,
      roomId: s.roomId,
      epoch: this._epoch,
      seq: state.seq,
      frameSeq,
      worldId: candidate.worldId,
      revision: candidate.revision,
      mode,
      subjects: candidate.subjects.map((subj) => ({
        key: subj.key,
        tags: subj.tags.slice(),
        values: { ...subj.values },
      })),
    };
    state.lastSentPayload = envelope;
    return cloneWireEnvelope(envelope);
  }

  handleWelcome(pkt) {
    if (this.room?.role !== 'client' || !isNonEmptyTrimmed(this.room.roomId)) return false;
    if (!isPlainRecord(pkt) || pkt.roomId !== this.room.roomId) return false;
    const localSupports = capabilitiesIncludeWorldEffects(this.room.protocolCapabilities);
    if (!localSupports) {
      this._negotiated = false;
      this._reason = 'local_capability_disabled';
      this._view = EMPTY_WORLD_EFFECTS_VIEW;
      return false;
    }
    const hostSupports = capabilitiesIncludeWorldEffects(pkt.protocolCapabilities);
    if (!hostSupports) {
      this._negotiated = false;
      this._reason = 'host_capability_missing';
      this._view = EMPTY_WORLD_EFFECTS_VIEW;
      return false;
    }
    this._negotiated = true;
    this._roomId = pkt.roomId;
    this._reason = null;
    return true;
  }

  handleReconnect(pkt) {
    if (this.room?.role !== 'client' || !isNonEmptyTrimmed(this.room.roomId)) return false;
    if (!isPlainRecord(pkt) || pkt.roomId !== this.room.roomId) return false;
    if (
      isPlainRecord(pkt.protocolCapabilities) &&
      !capabilitiesIncludeWorldEffects(pkt.protocolCapabilities)
    ) {
      this._negotiated = false;
      this._reason = 'host_capability_missing';
      this._view = EMPTY_WORLD_EFFECTS_VIEW;
      return false;
    }
    return this._negotiated;
  }

  isStaleEpochPacket(pkt) {
    if (this._epoch === null || !isPlainRecord(pkt)) return false;
    if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME) return false;
    const effEpoch =
      pkt.frame?.worldEffects?.epoch ??
      pkt.syncFrame?.worldEffects?.epoch ??
      pkt.scopedPartyCheckpoint?.worldEffects?.epoch;
    return isNonEmptyTrimmed(effEpoch) && effEpoch !== this._epoch;
  }

  requestRebuild() {
    const s = this.room;
    if (
      !s ||
      s._disposed ||
      s.role !== 'client' ||
      !isNonEmptyTrimmed(s.roomId) ||
      !this._negotiated ||
      !isNonEmptyTrimmed(s.reconnectToken) ||
      this._rebuildInFlight
    ) {
      return false;
    }
    this._rebuildInFlight = true;
    try {
      s.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_RECONNECT_REQUEST,
          roomId: s.roomId,
          peerId: s.localPeerId,
          actorId: s.localActorId,
          passportId: s.passportId,
          reconnectToken: s.reconnectToken,
          lastAckedServerRevision: s._lastAckedServerRevision,
          lastAckedRegionRevisions: s.regionSubscriptionManager.getClientKnownRevisionsMap(),
          lastAckedTravelReceiptSeq: s._lastAckedTravelReceiptSeq,
          protocolCapabilities: s.protocolCapabilities,
          rebuildWorldEffects: true,
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: s._hostPeerId || '*',
        }
      );
      return true;
    } catch {
      this._rebuildInFlight = false;
      this._lastError = 'rebuild_request_failed';
      return false;
    }
  }

  observe(raw, options = {}) {
    const s = this.room;
    if (!s || s._disposed || s.role !== 'client' || !isNonEmptyTrimmed(s.roomId)) {
      return fail('not_client');
    }
    if (!this._negotiated) {
      return fail(this._reason || 'not_negotiated');
    }

    const env = inspectExactRecord(raw, ENVELOPE_KEYS, 'invalid_envelope');
    if (env.ok === false) return env;

    if (env.version !== WORLD_EFFECTS_VERSION) return fail('unsupported_version');
    if (env.roomId !== s.roomId || (this._roomId !== null && env.roomId !== this._roomId)) {
      return fail('room_mismatch');
    }
    if (!isNonEmptyTrimmed(env.epoch)) return fail('invalid_epoch');
    if (this._epoch !== null && env.epoch !== this._epoch) return fail('epoch_mismatch');
    if (!isPositiveSafeInt(env.seq)) return fail('invalid_seq');
    if (!isNonNegativeSafeInt(env.frameSeq)) return fail('invalid_frame_seq');
    if (!isNonEmptyTrimmed(env.worldId)) return fail('invalid_world_id');
    const descriptorWorldId = s.worldDescriptor?.worldId;
    if (isNonEmptyTrimmed(descriptorWorldId) && env.worldId !== descriptorWorldId) {
      return fail('world_mismatch');
    }
    if (this._view.worldId !== null && env.worldId !== this._view.worldId) {
      return fail('world_mismatch');
    }
    if (!isNonNegativeSafeInt(env.revision)) return fail('invalid_revision');
    if (env.mode !== 'snapshot' && env.mode !== 'update') return fail('invalid_mode');

    const subjects = normalizeSubjects(env.subjects, env.worldId, null);
    if (subjects.ok === false) return subjects;

    const digest = digestView(env.worldId, env.revision, subjects);
    if (env.seq < this._lastSeq) return fail('stale_seq');
    if (env.frameSeq < this._lastFrameSeq) return fail('stale_frame');
    if (env.seq === this._lastSeq) {
      if (env.frameSeq === this._lastFrameSeq && digest === this._lastDigest) {
        return Object.freeze({ ok: true, applied: false, duplicate: true });
      }
      return fail('duplicate_seq_conflict');
    }

    const barrier = options?.barrier === true;
    const expectedSeq = this._lastSeq + 1;
    if (env.seq > expectedSeq && !barrier) {
      this._gapCount += 1;
      this._lastError = 'seq_gap';
      this.requestRebuild();
      return fail('seq_gap_rebuild_requested');
    }

    if (this._lastSeq === 0 && env.mode !== 'snapshot' && !barrier) {
      this._gapCount += 1;
      this._lastError = 'missing_initial_snapshot';
      this.requestRebuild();
      return fail('missing_initial_snapshot');
    }

    if (this._lastSeq > 0 && env.revision < this._lastRevision && !barrier && env.mode !== 'snapshot') {
      return fail('stale_revision');
    }

    const nextView = Object.freeze({
      version: WORLD_EFFECTS_VERSION,
      worldId: env.worldId,
      revision: env.revision,
      subjects,
    });
    this._roomId = env.roomId;
    this._epoch = env.epoch;
    this._lastSeq = env.seq;
    this._lastFrameSeq = env.frameSeq;
    this._lastRevision = env.revision;
    this._lastDigest = digest;
    this._view = nextView;
    this._rebuildInFlight = false;
    this._reason = null;
    return Object.freeze({ ok: true, applied: true, duplicate: false });
  }

  clearView(reason = 'cleared') {
    this._view = EMPTY_WORLD_EFFECTS_VIEW;
    this._lastDigest = null;
    this._reason = isNonEmptyTrimmed(reason) ? reason : 'cleared';
  }

  reset(reason = 'offline') {
    this._peers.clear();
    this._view = EMPTY_WORLD_EFFECTS_VIEW;
    this._negotiated = false;
    this._roomId = null;
    this._epoch = null;
    this._lastSeq = 0;
    this._lastFrameSeq = -1;
    this._lastRevision = 0;
    this._lastDigest = null;
    this._rebuildInFlight = false;
    this._gapCount = 0;
    this._reason = isNonEmptyTrimmed(reason) ? reason : 'offline';
    this._lastError = null;
    this._resetSeq += 1;
    this._tactics = this._baseRaidTactics.tactics;
    this._canSee = this._baseRaidTactics.canSee;
    this._spatial = this._baseRaidTactics.spatial;
    this._isWalkable = this._baseRaidTactics.isWalkable;
    this._getEffective = this._baseRaidTactics.getEffective;
    this._chooseIntent = this._baseRaidTactics.chooseIntent;
    this._wrappedChooseIntent = null;
  }

  status() {
    const role = this.room?.role || 'offline';
    if (role === 'host') {
      const negotiatedPeers = [];
      const disabledPeers = {};
      const peerIds = Array.from(this._peers.keys()).sort(compareCodePoint);
      for (let i = 0; i < peerIds.length; i += 1) {
        const id = peerIds[i];
        const st = this._peers.get(id);
        if (st?.negotiated) negotiatedPeers.push(id);
        else disabledPeers[id] = st?.reason || 'disabled';
      }
      return Object.freeze({
        enabled: this.hostEnabled(),
        hasProvider: typeof this._getWorldSystems === 'function',
        hasVisibility: typeof this._visibleSubjectKeys === 'function',
        role: 'host',
        roomId: this.room?.roomId ?? null,
        epoch: this._epoch,
        reason: this._reason,
        negotiatedPeers: Object.freeze(negotiatedPeers),
        disabledPeers: Object.freeze(disabledPeers),
        lastError: this._lastError,
      });
    }
    if (role === 'client') {
      return Object.freeze({
        enabled: this._negotiated,
        negotiated: this._negotiated,
        role: 'client',
        roomId: this.room?.roomId ?? null,
        epoch: this._epoch,
        seq: this._lastSeq,
        frameSeq: this._lastFrameSeq,
        revision: this._lastRevision,
        reason: this._reason,
        rebuildInFlight: this._rebuildInFlight,
        gapCount: this._gapCount,
        lastError: this._lastError,
      });
    }
    return Object.freeze({
      enabled: false,
      negotiated: false,
      role: 'offline',
      roomId: null,
      epoch: null,
      reason: this._reason,
      lastError: this._lastError,
    });
  }
}
