/**
 * @file src/app/FacilityInputs.js
 * Turn 18 shared facility adapter exports (docs/UNIVERSAL_WORLD_FRAMEWORK_PLAN.md section 4.3):
 * - `facilityInputs(atomicWorld, frame, options?)` -> `{ heatSources, contacts }`
 * - `requestFacility(atomicWorld, actor, intent, options?)` -> `{ ok: true, ... } | { ok: false, reason }`
 *
 * Guarantees:
 * - Zero direct inventory writes; all actor mutations go through `AtomicWorld.execute`
 *   (`InteractionAuthority`, `PortLease`, `AtomicTransfer`, sweep and flue checks).
 * - Never emits `onFact` directly; `AtomicWorld` remains the single external fact exit.
 * - Rejects malformed inputs, guests, disconnected actors, empty shells, hidden targets,
 *   untraceable intents, duplicate command IDs, unauthorized contested grabs, and combat
 *   actions (unless explicitly whitelisted for environmental extinguish).
 * - `facilityInputs` is read-only and never mutates facility or hearth state.
 */

import { Vector3 } from 'three';
import { computeDeterministicHash128 } from '../core/IdentityIds.js';
import { subjectKey, worldFact } from '../domain/world/WorldContext.js';
import { SpatialDomainId } from '../physics/SurfaceTypes.js';
import { advanceHearth } from '../world/hearth/HearthCycle.js';
import { portVerbs, readAtomicSpec } from '../world/interaction/AtomicSpec.js';
import { worldSight } from './WorldSight.js';

const DEFAULT_HEARTH_RADIUS_M = 6;
const DEFAULT_HEARTH_DELTA_C = 32;
const EMBER_HEAT_SCALE = 0.5;
const FLAME_TEMP_C = 260;
const RAIN_EXTINGUISH_THRESHOLD = 0.05;
const MAX_ID_LENGTH = 256;
const MAX_JSON_DEPTH = 32;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const TAKE_VERBS = new Set(['take', 'withdraw']);
const ENV_EXTINGUISH_REASONS = new Set(['rain', 'contact.water', 'contact.cold']);
const ARGS_KEYS = new Set(['itemId', 'instanceId', 'quantity', 'recipeId', 'offerId']);
const INTENT_KEYS = new Set([
  'hostId',
  'portId',
  'verb',
  'args',
  'id',
  'commandId',
  'sequence',
  'expectedRevision',
  'targetKey',
  'sourceKey',
  'rootEventId',
  'ruleId',
  'reason',
  'portKind',
  'actorId',
  'contested',
  'contest',
]);
const INPUT_OPTIONS_KEYS = new Set([
  'domainId',
  'floorId',
  'fromPosition',
  'lineOfSight',
  'actorId',
  'includePrivate',
  'environment',
]);
const REQUEST_OPTIONS_KEYS = new Set([
  'frame',
  'witness',
  'witnesses',
  'factionId',
  'victimCourage',
]);
const CONTACT_ORDER = Object.freeze({
  'contact.water': 0,
  'contact.cold': 1,
  'contact.heat': 2,
  'contact.wind': 3,
});

// Per-authority committed commandId tracker to block replay of prior commandIds
// when a caller omits `sequence` or replays an older environmental contact.
const seenCommandsByAuthority = new WeakMap();

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const cleanZero = (value) => (value === 0 ? 0 : value);
const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isNonNegativeFinite = (value) => isFiniteNumber(value) && value >= 0;
const isNonNegativeSafeInt = (value) => Number.isSafeInteger(value) && value >= 0;
const isPositiveSafeInt = (value) => Number.isSafeInteger(value) && value > 0;
const isNonEmptyTrimmed = (value) =>
  typeof value === 'string' && value.length > 0 && value.trim() === value;
const isValidId = (value) => isNonEmptyTrimmed(value) && value.length <= MAX_ID_LENGTH;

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

function readAllowedFields(input, allowedKeys, invalidReason) {
  if (!isPlainRecord(input)) return fail(invalidReason);
  const out = {};
  const keys = Reflect.ownKeys(input);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    if (!allowedKeys.has(k)) return fail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(input, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail(invalidReason);
    out[k] = desc.value;
  }
  return out;
}

function isPureJsonValue(value, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'object' || depth > MAX_JSON_DEPTH || seen.has(value)) return false;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value) !== Array.prototype) return false;
      if (Reflect.ownKeys(value).length !== value.length + 1) return false;
      for (let i = 0; i < value.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, i);
        if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
        if (!isPureJsonValue(desc.value, depth + 1, seen)) return false;
      }
      return true;
    }
    if (!isPlainRecord(value)) return false;
    const keys = Reflect.ownKeys(value);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return false;
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
      if (!isPureJsonValue(desc.value, depth + 1, seen)) return false;
    }
    return true;
  } finally {
    seen.delete(value);
  }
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

function parsePortIdPair(id) {
  if (typeof id !== 'string' || id.length < 5 || id[0] !== '[' || id[id.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(id);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 2) return null;
  const [hostId, portId] = parts;
  if (!isValidId(hostId) || !isValidId(portId)) return null;
  if (JSON.stringify(parts) !== id) return null;
  return { hostId, portId };
}

function parseFrame(frame) {
  if (!isPlainRecord(frame) || !isPureJsonValue(frame, 0, new Set())) {
    return fail('invalid_frame');
  }
  if (!hasOwn(frame, 'worldId') || !isNonEmptyTrimmed(frame.worldId)) {
    return fail('invalid_frame');
  }
  const probe = subjectKey({ worldId: frame.worldId, kind: 'world_probe', id: 'probe' });
  if (typeof probe !== 'string') return fail('invalid_frame');
  if (!hasOwn(frame, 'gameSec') || !isNonNegativeFinite(frame.gameSec)) {
    return fail('invalid_frame');
  }
  let authority = 'solo';
  if (hasOwn(frame, 'authority')) {
    if (typeof frame.authority !== 'string' || !VALID_AUTHORITIES.has(frame.authority)) {
      return fail('invalid_frame');
    }
    authority = frame.authority;
  }
  let paused = false;
  if (hasOwn(frame, 'paused')) {
    if (typeof frame.paused !== 'boolean') return fail('invalid_frame');
    paused = frame.paused;
  }
  let tick = null;
  if (hasOwn(frame, 'tick')) {
    if (!isNonNegativeSafeInt(frame.tick)) return fail('invalid_frame');
    tick = cleanZero(frame.tick);
  }
  let simMs = null;
  if (hasOwn(frame, 'simMs')) {
    if (!isNonNegativeFinite(frame.simMs)) return fail('invalid_frame');
    simMs = cleanZero(frame.simMs);
  }
  return {
    worldId: frame.worldId,
    gameSec: cleanZero(frame.gameSec),
    authority,
    paused,
    tick,
    simMs,
  };
}

function isValidAtomicWorld(atomicWorld) {
  return (
    atomicWorld !== null &&
    typeof atomicWorld === 'object' &&
    atomicWorld.hosts instanceof Map &&
    atomicWorld.authority !== null &&
    typeof atomicWorld.authority === 'object' &&
    atomicWorld.inventory !== null &&
    typeof atomicWorld.inventory === 'object' &&
    atomicWorld.facility !== null &&
    typeof atomicWorld.facility === 'object' &&
    typeof atomicWorld.execute === 'function'
  );
}

function explicitWorldIdOf(atomicWorld) {
  const raw = atomicWorld.options?.worldId ?? atomicWorld.game?.activeWorldId;
  return isNonEmptyTrimmed(raw) ? raw : null;
}

function resolveHostDomainId(host) {
  if (Number.isInteger(host?.domainId)) return host.domainId;
  if (host?.exterior) return SpatialDomainId.OVERWORLD;
  if (host?.buildingId != null) return SpatialDomainId.INTERIOR_INSTANCE;
  return SpatialDomainId.OVERWORLD;
}

function resolveHostFloorId(atomicWorld, host, portId) {
  try {
    const spec = readAtomicSpec(host.entry);
    const port = spec?.ports?.find((p) => p.id === portId);
    if (port) {
      const socket = atomicWorld.controller?.socketRegistry?.getSocket?.(host.id + '::' + port.socket);
      if (Number.isInteger(socket?.floorId)) return socket.floorId;
    }
  } catch {
    // Fall through to host floorId when spec/socket lookup is unavailable.
  }
  return Number.isInteger(host?.floorId) ? host.floorId : 0;
}

function isValidVec3Like(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    isFiniteNumber(value.x) &&
    isFiniteNumber(value.y) &&
    isFiniteNumber(value.z)
  );
}

function getSeenCommands(authority) {
  let map = seenCommandsByAuthority.get(authority);
  if (!map) {
    map = new Map();
    seenCommandsByAuthority.set(authority, map);
  }
  return map;
}

function normalizeCommandId(intent) {
  if (hasOwn(intent, 'commandId')) {
    if (!isValidId(intent.commandId)) return null;
    return intent.commandId;
  }
  const trace = hasOwn(intent, 'id') ? intent.id : intent.rootEventId;
  if (!isNonEmptyTrimmed(trace)) return null;
  if (trace.length <= MAX_ID_LENGTH) return trace;
  return 'intent/' + computeDeterministicHash128(trace);
}

function readContactWorldPosition(atomicWorld, host, port, tmpVec) {
  try {
    host.root.updateWorldMatrix(true, false);
    const socket = atomicWorld.controller?.socketRegistry?.getSocket?.(host.id + '::' + port.socket);
    if (socket?.contactLocal && socket.contactLocal.length >= 15) {
      tmpVec.fromArray(socket.contactLocal, 12);
      const quat = host.root.getWorldQuaternion(host.root.quaternion.clone());
      tmpVec.applyQuaternion(quat).add(host.root.getWorldPosition(new Vector3()));
    } else if (Array.isArray(port.at) && port.at.length === 3) {
      tmpVec.set(port.at[0], port.at[1], port.at[2]).applyMatrix4(host.root.matrixWorld);
    } else {
      host.root.getWorldPosition(tmpVec);
    }
    if (isFiniteNumber(tmpVec.x) && isFiniteNumber(tmpVec.y) && isFiniteNumber(tmpVec.z)) {
      return { x: cleanZero(tmpVec.x), y: cleanZero(tmpVec.y), z: cleanZero(tmpVec.z) };
    }
  } catch {
    // Ignore transform failures; witness origin will remain omitted.
  }
  return null;
}

/**
 * Extracts read-only local `heatSources` (exact 4-key records accepted by
 * `sampleEnvironment`) and `contact.*` `worldFact` entries from live facilities
 * bound in `atomicWorld`.
 *
 * Returns frozen `{ heatSources, contacts }`, or frozen `{ ok: false, reason }`
 * when `atomicWorld`, `frame`, or `options` violates the pure-data contract.
 * On guest authority (`atomicWorld.client` or `frame.authority === 'guest'`),
 * returns empty arrays. When `frame.paused` is `true`, `heatSources` remain
 * populated for display sampling while `contacts` is empty.
 *
 * @param {object} atomicWorld Live `AtomicWorld` instance.
 * @param {object} frame Canonical frame snapshot (at minimum `{ worldId, gameSec }`).
 * @param {object} [options] Optional pre-filtering and environment sampler hooks.
 * @returns {Readonly<{
 *   heatSources: ReadonlyArray<Readonly<{ key: string, position: Readonly<{ x: number, y: number, z: number }>, radiusM: number, deltaC: number }>>,
 *   contacts: ReadonlyArray<Readonly<object>>
 * }> | Readonly<{ ok: false, reason: string }>}
 */
export function facilityInputs(atomicWorld, frame, options) {
  if (!isValidAtomicWorld(atomicWorld) || typeof atomicWorld.facility.inspectBindings !== 'function') {
    return fail('invalid_world');
  }
  if (atomicWorld.disposed) return fail('disposed');

  const parsedFrame = parseFrame(frame);
  if (parsedFrame.ok === false) return parsedFrame;

  const worldWorldId = explicitWorldIdOf(atomicWorld);
  if (worldWorldId !== null && worldWorldId !== parsedFrame.worldId) {
    return fail('cross_world_identity');
  }

  let opts = {};
  if (options !== undefined) {
    const read = readAllowedFields(options, INPUT_OPTIONS_KEYS, 'invalid_options');
    if (read.ok === false) return read;
    if (hasOwn(read, 'domainId') && !Number.isInteger(read.domainId)) return fail('invalid_options');
    if (hasOwn(read, 'floorId') && !Number.isInteger(read.floorId)) return fail('invalid_options');
    if (hasOwn(read, 'fromPosition') && !isValidVec3Like(read.fromPosition)) return fail('invalid_options');
    if (hasOwn(read, 'lineOfSight') && typeof read.lineOfSight !== 'function') return fail('invalid_options');
    if (hasOwn(read, 'actorId') && !isValidId(read.actorId)) return fail('invalid_options');
    if (hasOwn(read, 'includePrivate') && typeof read.includePrivate !== 'boolean') return fail('invalid_options');
    if (hasOwn(read, 'environment') && typeof read.environment !== 'function') return fail('invalid_options');
    opts = read;
  }

  if (atomicWorld.client || parsedFrame.authority === 'guest') {
    return Object.freeze({ heatSources: Object.freeze([]), contacts: Object.freeze([]) });
  }

  const { worldId, gameSec, paused, tick, simMs } = parsedFrame;
  const tickOrSec = tick !== null ? tick : gameSec;
  const filterDomain = hasOwn(opts, 'domainId');
  const filterFloor = hasOwn(opts, 'floorId');
  const filterLos = hasOwn(opts, 'fromPosition');
  const filterActor = hasOwn(opts, 'actorId');
  const canSee = typeof atomicWorld.facility.canSee === 'function' ? atomicWorld.facility.canSee : null;
  const envSampler = typeof opts.environment === 'function' ? opts.environment : null;

  const heatSources = [];
  const contacts = [];
  const tmpVec = new Vector3();
  const bindings = atomicWorld.facility.inspectBindings();

  for (let i = 0; i < bindings.length; i += 1) {
    const row = bindings[i];
    const { hostId, host, hearths } = row;
    if (!host?.root?.isObject3D || host.root.visible === false) continue;
    if (host.private === true && opts.includePrivate !== true) continue;
    if (filterDomain && resolveHostDomainId(host) !== opts.domainId) continue;

    host.root.updateWorldMatrix(true, false);

    for (let j = 0; j < hearths.length; j += 1) {
      const h = hearths[j];
      if (!h.state) continue;
      if (filterFloor && resolveHostFloorId(atomicWorld, host, h.portId) !== opts.floorId) continue;
      if (filterActor && canSee) {
        let visible = false;
        try {
          visible = canSee(opts.actorId, host, h.portId) === true;
        } catch {
          visible = false;
        }
        if (!visible) continue;
      }

      const evalSimMs = simMs !== null ? Math.max(h.state.settledAtMs, simMs) : h.state.settledAtMs;
      const evaluated = advanceHearth(h.state, null, {
        simMs: evalSimMs,
        burnMs: h.state.unitMs,
        flue: h.flue,
      });
      if (!evaluated.ok) continue;

      const { phase, heat, revision, fireAt } = evaluated.projection;
      if (!fireAt || heat <= 0 || phase === 'cold') continue;

      tmpVec.set(fireAt[0], fireAt[1], fireAt[2]).applyMatrix4(host.root.matrixWorld);
      if (!isFiniteNumber(tmpVec.x) || !isFiniteNumber(tmpVec.y) || !isFiniteNumber(tmpVec.z)) continue;
      const position = Object.freeze({
        x: cleanZero(tmpVec.x),
        y: cleanZero(tmpVec.y),
        z: cleanZero(tmpVec.z),
      });

      if (filterLos) {
        let clear = false;
        try {
          clear = opts.lineOfSight
            ? opts.lineOfSight(opts.fromPosition, position, host, h.portId) === true
            : worldSight(atomicWorld.game, opts.fromPosition, position) === true;
        } catch {
          clear = false;
        }
        if (!clear) continue;
      }

      const portKey = subjectKey({ worldId, kind: 'port', id: JSON.stringify([hostId, h.portId]) });
      if (typeof portKey !== 'string') continue;

      const baseRadius = h.radiusM !== undefined ? h.radiusM : DEFAULT_HEARTH_RADIUS_M;
      const baseDelta = h.deltaC !== undefined ? h.deltaC : DEFAULT_HEARTH_DELTA_C;
      const phaseScale = phase === 'flame' ? 1 : EMBER_HEAT_SCALE;
      const deltaC = cleanZero(baseDelta * heat * phaseScale);
      if (deltaC <= 0) continue;

      heatSources.push(
        Object.freeze({
          key: portKey,
          position,
          radiusM: cleanZero(baseRadius),
          deltaC,
        })
      );

      if (paused || phase !== 'flame') continue;

      const heatSourceKey = subjectKey({
        worldId,
        kind: 'environment',
        id: JSON.stringify(['hearth', hostId, h.portId]),
      });
      if (typeof heatSourceKey === 'string') {
        const heatFact = worldFact({
          eventId: 'contact/' + JSON.stringify(['heat', hostId, h.portId, revision, tickOrSec]),
          type: 'contact.heat',
          actorId: null,
          sourceKey: heatSourceKey,
          targetKey: portKey,
          gameSec,
          payload: {
            hostId,
            portId: h.portId,
            phase,
            intensity: cleanZero(heat),
            deltaC,
            tempC: FLAME_TEMP_C,
            radiusM: cleanZero(baseRadius),
          },
        });
        if (heatFact.ok !== false) contacts.push(heatFact);
      }

      if (envSampler) {
        let env = null;
        try {
          env = envSampler(position, portKey, host);
        } catch {
          env = null;
        }
        const rain01 = env && isFiniteNumber(env.rain01) ? env.rain01 : 0;
        const shelter01 = env && isFiniteNumber(env.shelter01) ? env.shelter01 : 0;
        if (rain01 >= RAIN_EXTINGUISH_THRESHOLD && shelter01 < 1) {
          const rainSourceKey = subjectKey({ worldId, kind: 'environment', id: 'rain' });
          if (typeof rainSourceKey === 'string') {
            const rainFact = worldFact({
              eventId: 'contact/' + JSON.stringify(['water', hostId, h.portId, revision, tickOrSec]),
              type: 'contact.water',
              actorId: null,
              sourceKey: rainSourceKey,
              targetKey: portKey,
              gameSec,
              payload: {
                hostId,
                portId: h.portId,
                rain: true,
                source: 'rain',
                intensity: cleanZero(Math.min(1, rain01)),
                spread: false,
              },
            });
            if (rainFact.ok !== false) contacts.push(rainFact);
          }
        }
      }
    }
  }

  heatSources.sort((a, b) => compareCodePoint(a.key, b.key));
  contacts.sort(
    (a, b) =>
      (CONTACT_ORDER[a.type] ?? 99) - (CONTACT_ORDER[b.type] ?? 99) ||
      compareCodePoint(a.targetKey ?? '', b.targetKey ?? '') ||
      compareCodePoint(a.eventId, b.eventId)
  );

  return Object.freeze({
    heatSources: Object.freeze(heatSources),
    contacts: Object.freeze(contacts),
  });
}

function resolveAuthoritativeActor(atomicWorld, actor, actorId) {
  if (actor !== null && typeof actor === 'object' && (actor.connected === false || actor.disconnected === true)) {
    return fail('disconnected');
  }
  const hasActorFor = typeof atomicWorld.options?.actorFor === 'function';
  let fromActorFor;
  if (hasActorFor) {
    try {
      fromActorFor = atomicWorld.options.actorFor(actorId);
    } catch {
      return fail('denied');
    }
  }
  const party = atomicWorld.game?.party;
  const fromParty = Array.isArray(party)
    ? party.find((u) => u && (u.actorId ?? u.id) === actorId)
    : undefined;
  const resolved = fromActorFor ?? fromParty ?? (!hasActorFor && typeof actor === 'object' ? actor : null);
  if (!resolved) return fail('denied');
  if (resolved.connected === false || resolved.disconnected === true) return fail('disconnected');

  const room = atomicWorld.game?.multiplayerRuntime?.session;
  if (room?.role === 'host' && room._peersById instanceof Map) {
    for (const peer of room._peersById.values()) {
      if (peer?.actorId === actorId && peer.connected === false) {
        return fail('disconnected');
      }
    }
  }
  const passAsNetworkActor = resolved !== fromActorFor && resolved !== fromParty;
  return { ok: true, resolved, passAsNetworkActor };
}

function isTargetContestable(atomicWorld, host, port, actor, actorId, intent, ownerId) {
  if (host.contestable === true) return true;
  if (Array.isArray(host.contestablePorts) && host.contestablePorts.includes(port.id)) return true;
  if (typeof atomicWorld.options?.canContest === 'function') {
    try {
      return atomicWorld.options.canContest({ actor, actorId, host, port, intent, ownerId }) === true;
    } catch {
      return false;
    }
  }
  return false;
}

function recordContestedWitness(atomicWorld, host, port, actorId, ownerId, args, result, opts) {
  const witness =
    opts.witness ?? atomicWorld.options?.witness ?? atomicWorld.game?.unifiedWorld?.residents?.witness;
  const onWitness = typeof atomicWorld.options?.onWitness === 'function' ? atomicWorld.options.onWitness : null;
  if (!witness?.observe && !onWitness) return null;

  const origin = readContactWorldPosition(atomicWorld, host, port, new Vector3());
  const factionId = isNonEmptyTrimmed(opts.factionId)
    ? opts.factionId
    : isNonEmptyTrimmed(host.factionId)
      ? host.factionId
      : undefined;
  const event = Object.freeze({
    eventId: 'theft/' + JSON.stringify([actorId, result.sequence, result.commandId, host.id, port.id]),
    type: 'crime.theft',
    actorId,
    payload: Object.freeze({
      victimId: ownerId,
      sourceId: actorId,
      hostId: host.id,
      portId: port.id,
      itemId: args.itemId,
      quantity: args.quantity,
      ...(args.instanceId ? { instanceId: args.instanceId } : {}),
      ...(origin ? { origin } : {}),
      ...(factionId ? { factionId } : {}),
      ...(isFiniteNumber(opts.victimCourage) ? { courage: opts.victimCourage } : {}),
    }),
  });

  let witnesses = [];
  if (Array.isArray(opts.witnesses)) {
    witnesses = opts.witnesses;
  } else if (origin && typeof atomicWorld.options?.witnessesFor === 'function') {
    try {
      const found = atomicWorld.options.witnessesFor(origin, host, port);
      if (Array.isArray(found)) witnesses = found;
    } catch {
      witnesses = [];
    }
  }

  let observed = null;
  if (typeof witness?.observe === 'function') {
    try {
      observed = witness.observe(event, witnesses);
    } catch (error) {
      atomicWorld.lastProjectionError = error?.message ?? 'witness_failed';
    }
  }
  if (onWitness) {
    try {
      onWitness(event, observed);
    } catch (error) {
      atomicWorld.lastProjectionError = error?.message ?? 'witness_failed';
    }
  }
  return observed;
}

/**
 * Validates and dispatches a traceable domain or automated facility intent
 * through `AtomicWorld.execute` (`InteractionAuthority`, `PortLease`,
 * `AtomicTransfer`, flue survey, and actuator sweep).
 *
 * When `actor === null`, only traceable environmental `facility.extinguish`
 * intents (`rain`, `contact.water`, `contact.cold`) targeting a bound `light`
 * port are accepted (zero inventory debit).
 *
 * @param {object} atomicWorld Live `AtomicWorld` instance.
 * @param {string | object | null} actor Actor ID, actor record, or `null` for environmental extinguish.
 * @param {object} intent Traceable intent record with `commandId`, `id`, or `rootEventId`.
 * @param {object} [options] Optional `{ frame, witness, witnesses, factionId, victimCourage }`.
 * @returns {object} Receipt from `AtomicWorld` (with optional `witness` summary) or frozen `{ ok: false, reason }`.
 */
export function requestFacility(atomicWorld, actor, intent, options) {
  if (!isValidAtomicWorld(atomicWorld)) return fail('invalid_world');
  if (atomicWorld.disposed || atomicWorld.client || atomicWorld.busy) return fail('unavailable');

  const fields = readAllowedFields(intent, INTENT_KEYS, 'invalid_intent');
  if (fields.ok === false) return fields;

  let opts = {};
  if (options !== undefined) {
    const readOpts = readAllowedFields(options, REQUEST_OPTIONS_KEYS, 'invalid_options');
    if (readOpts.ok === false) return readOpts;
    if (hasOwn(readOpts, 'frame')) {
      const fCheck = parseFrame(readOpts.frame);
      if (fCheck.ok === false) return fCheck;
      readOpts.frame = fCheck;
    }
    if (hasOwn(readOpts, 'witnesses') && !Array.isArray(readOpts.witnesses)) return fail('invalid_options');
    if (hasOwn(readOpts, 'factionId') && !isNonEmptyTrimmed(readOpts.factionId)) return fail('invalid_options');
    if (hasOwn(readOpts, 'victimCourage') && !isFiniteNumber(readOpts.victimCourage)) {
      return fail('invalid_options');
    }
    opts = readOpts;
  }

  const commandId = normalizeCommandId(fields);
  if (!commandId) return fail('untraceable_intent');

  if (hasOwn(fields, 'id') && !isNonEmptyTrimmed(fields.id)) return fail('invalid_intent');
  if (hasOwn(fields, 'rootEventId') && !isNonEmptyTrimmed(fields.rootEventId)) return fail('invalid_intent');
  if (hasOwn(fields, 'ruleId') && !isNonEmptyTrimmed(fields.ruleId)) return fail('invalid_intent');
  if (hasOwn(fields, 'reason') && !isNonEmptyTrimmed(fields.reason)) return fail('invalid_intent');
  if (hasOwn(fields, 'portKind') && !isNonEmptyTrimmed(fields.portKind)) return fail('invalid_intent');
  if (hasOwn(fields, 'contested') && typeof fields.contested !== 'boolean') return fail('invalid_intent');
  if (hasOwn(fields, 'contest') && typeof fields.contest !== 'boolean') return fail('invalid_intent');

  const worldWorldId = explicitWorldIdOf(atomicWorld);
  const frameWorldId = opts.frame?.worldId ?? null;
  if (worldWorldId !== null && frameWorldId !== null && worldWorldId !== frameWorldId) {
    return fail('cross_world_identity');
  }
  const expectedWorldId = worldWorldId ?? frameWorldId;

  let hostId = hasOwn(fields, 'hostId') ? fields.hostId : null;
  let portId = hasOwn(fields, 'portId') ? fields.portId : null;
  if (hostId !== null && !isValidId(hostId)) return fail('invalid_target');
  if (portId !== null && !isValidId(portId)) return fail('invalid_target');

  let parsedTarget = null;
  if (hasOwn(fields, 'targetKey') && fields.targetKey !== null) {
    parsedTarget = parseCanonicalSubjectKey(fields.targetKey);
    if (!parsedTarget || parsedTarget.kind !== 'port') return fail('invalid_target');
    if (expectedWorldId !== null && parsedTarget.worldId !== expectedWorldId) {
      return fail('cross_world_identity');
    }
    const pair = parsePortIdPair(parsedTarget.id);
    if (!pair) return fail('invalid_target');
    if ((hostId !== null && hostId !== pair.hostId) || (portId !== null && portId !== pair.portId)) {
      return fail('target_mismatch');
    }
    hostId = pair.hostId;
    portId = pair.portId;
  }

  let parsedSource = null;
  let sourceKey = null;
  if (hasOwn(fields, 'sourceKey') && fields.sourceKey !== null) {
    parsedSource = parseCanonicalSubjectKey(fields.sourceKey);
    if (!parsedSource) return fail('invalid_source_key');
    if (expectedWorldId !== null && parsedSource.worldId !== expectedWorldId) {
      return fail('cross_world_identity');
    }
    if (parsedTarget && parsedSource.worldId !== parsedTarget.worldId) {
      return fail('cross_world_identity');
    }
    sourceKey = fields.sourceKey;
  }

  if (!hostId || !portId) return fail('invalid_target');
  const verb = fields.verb;
  if (!isValidId(verb)) return fail('invalid_verb');

  const bound = atomicWorld.hosts.get(hostId);
  if (!bound?.host) return fail('unbound');
  const host = bound.host;

  let spec;
  try {
    spec = readAtomicSpec(host.entry);
  } catch {
    return fail('empty_shell');
  }
  const port = spec?.ports?.find((p) => p.id === portId);
  if (!port || !Object.hasOwn(portVerbs, port.kind) || !portVerbs[port.kind].includes(verb)) {
    return fail('unsupported');
  }
  if (hasOwn(fields, 'portKind') && fields.portKind !== port.kind) {
    return fail('wrong_port_kind');
  }

  // Reject incomplete/empty shells whose visual root or declared articulated node is absent.
  if (!host.root?.isObject3D) return fail('empty_shell');
  if (port.node !== undefined && !host.root.getObjectByName(port.node)) {
    return fail('empty_shell');
  }
  if (port.kind === 'control' && port.node !== undefined) {
    const kinetic = host.binding?.nodes instanceof Map ? host.binding.nodes.get(port.node) : null;
    if (kinetic?.windDriven) return fail('unsupported');
  }

  let args;
  if (hasOwn(fields, 'args')) {
    const readArgs = readAllowedFields(fields.args, ARGS_KEYS, 'invalid_args');
    if (readArgs.ok === false) return readArgs;
    for (const [k, v] of Object.entries(readArgs)) {
      if (k === 'quantity') {
        if (!isPositiveSafeInt(v)) return fail('invalid_args');
      } else if (!isValidId(v)) {
        return fail('invalid_args');
      }
    }
    args = readArgs;
  }

  const seen = getSeenCommands(atomicWorld.authority);

  // Environmental extinguish path (e.g. rain / water contact from ContactRules with actor === null).
  if (actor === null) {
    if (hasOwn(fields, 'actorId') && fields.actorId !== null) return fail('actor_mismatch');
    if (
      verb !== 'extinguish' ||
      port.kind !== 'light' ||
      fields.ruleId !== 'facility.extinguish' ||
      !ENV_EXTINGUISH_REASONS.has(fields.reason) ||
      !isNonEmptyTrimmed(fields.rootEventId) ||
      args !== undefined
    ) {
      return fail('missing_actor');
    }
    if (atomicWorld.game?.combat?.inCombat) {
      let allowedInCombat = false;
      if (typeof atomicWorld.options?.allowCombatContact === 'function') {
        try {
          allowedInCombat = atomicWorld.options.allowCombatContact(intent, null) === true;
        } catch {
          allowedInCombat = false;
        }
      }
      if (!allowedInCombat) return fail('in_combat');
    }
    if (typeof atomicWorld.extinguishByContact !== 'function') return fail('unsupported');
    const envTraceKey = JSON.stringify(['system/environment', commandId]);
    if (seen.has(envTraceKey)) return fail('command_conflict');
    const result = atomicWorld.extinguishByContact({
      hostId,
      portId,
      commandId,
      cause: fields.reason,
      sourceKey,
      frame: opts.frame,
    });
    if (result?.ok) {
      seen.set(envTraceKey, JSON.stringify([hostId, portId, verb, fields.reason]));
    }
    return result;
  }

  let actorId = null;
  if (typeof actor === 'string') {
    actorId = actor;
  } else if (actor !== null && typeof actor === 'object') {
    const rawId = actor.actorId ?? actor.id;
    if (typeof rawId === 'string') actorId = rawId;
  }
  if (!isValidId(actorId) || actorId.startsWith('port/') || actorId.startsWith('system/')) {
    return fail('invalid_actor');
  }
  if (hasOwn(fields, 'actorId') && fields.actorId !== null && fields.actorId !== actorId) {
    return fail('actor_mismatch');
  }

  const actorCheck = resolveAuthoritativeActor(atomicWorld, actor, actorId);
  if (actorCheck.ok === false) return actorCheck;
  const { resolved, passAsNetworkActor } = actorCheck;

  if (resolved.inCombat || atomicWorld.game?.combat?.inCombat) {
    return fail('in_combat');
  }

  if (host.root.visible === false) return fail('hidden');
  if (typeof atomicWorld.facility.canSee === 'function') {
    let visible = false;
    try {
      visible = atomicWorld.facility.canSee(actorId, host, portId) === true;
    } catch {
      visible = false;
    }
    if (!visible) return fail('hidden');
  }

  let rawOwner = host.ownerId;
  if (typeof atomicWorld.options?.ownerOf === 'function') {
    try {
      rawOwner = atomicWorld.options.ownerOf(hostId, portId, args?.itemId, args?.instanceId);
    } catch {
      return fail('denied');
    }
  }
  const ownerId = isNonEmptyTrimmed(rawOwner) ? rawOwner : null;
  const ownedByOther = ownerId !== null && ownerId !== actorId;
  const isTake = TAKE_VERBS.has(verb);
  const isContest = fields.contested === true || fields.contest === true;

  if ((ownedByOther && isTake) || isContest) {
    if (!isTargetContestable(atomicWorld, host, port, resolved, actorId, fields, ownerId)) {
      return fail('not_contestable');
    }
  } else if (ownedByOther && typeof atomicWorld.options?.authorize !== 'function') {
    return fail('not_owner');
  }

  const hasExplicitSequence = hasOwn(fields, 'sequence');
  if (hasExplicitSequence && !isPositiveSafeInt(fields.sequence)) return fail('invalid_command');
  const nextSeq = atomicWorld.authority.nextSequence(actorId);
  const sequence = hasExplicitSequence ? fields.sequence : nextSeq;

  const hasExplicitRevision = hasOwn(fields, 'expectedRevision');
  if (hasExplicitRevision && !isNonNegativeSafeInt(fields.expectedRevision)) return fail('invalid_command');
  const expectedRevision = hasExplicitRevision
    ? fields.expectedRevision
    : atomicWorld.inventory.getRevision();

  const traceKey = JSON.stringify([actorId, commandId]);
  if ((!hasExplicitSequence || sequence >= nextSeq) && seen.has(traceKey)) {
    return fail('command_conflict');
  }

  const cmd = {
    actorId,
    hostId,
    portId,
    verb,
    commandId,
    sequence,
    expectedRevision,
  };
  if (args !== undefined) cmd.args = args;

  const result = atomicWorld.execute(cmd, passAsNetworkActor ? resolved : undefined);
  if (result?.ok && !result.replay) {
    seen.set(traceKey, JSON.stringify([hostId, portId, verb, args ?? null]));
    if (ownedByOther && isTake && args) {
      const observed = recordContestedWitness(
        atomicWorld,
        host,
        port,
        actorId,
        ownerId,
        args,
        result,
        opts
      );
      if (observed !== null) return { ...result, witness: observed };
    }
  }
  return result;
}
