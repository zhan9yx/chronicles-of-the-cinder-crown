/**
 * @file src/app/WorldSession.js
 * Canonical campaign runtime session container implementing src/contracts/Lifecycle.d.ts.
 *
 * Guarantees:
 * - Passes validateWorldSession(session) both immediately after construction and after dispose().
 * - Owns isolated per-session AbortController, ResourceScope, EventBus, CommandBus, WorldClock,
 *   SpatialWorld, ActorRegistry, InputContextStack, InteractionRegistry, Scheduler, Workers,
 *   Audio, UI, and campaign domainState (wardrobe, quests, goldGp, NPC mutations, worldDeltas).
 * - Provides an independent Save Transaction Barrier (trackSaveTransaction / pendingSaveBarrier)
 *   completely decoupled from session.abortController so authorized saves never abort mid-write.
 * - Protects shared parent resources (AssetCache / Title Stage assets) via reference-counted
 *   leases so tearing down a WorldSession never disposes resources still held by a parent scope.
 */

import {
  CONTRACT_VERSION,
  CANONICAL_UNITS,
  CANONICAL_COORDINATES,
  FASHION_SLOTS,
  WORLD_SESSION_STATES,
  validateWorldSession,
  validateWorldClockState,
} from '../contracts/validators.js';
import {
  createEventBus,
  createCommandBus,
  createResourceScope,
} from '../core/index.js';
import {
  teardownWorldSession,
  createSessionLeakError,
} from './WorldSessionTeardown.js';

let NEXT_SESSION_SEQ = 1;
let NEXT_HANDLE_SEQ = 1;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Pure deep clone for serializable domain/character/world data to guarantee zero
 * cross-session reference aliasing even when two sessions share the same seed or template.
 *
 * @template T
 * @param {T} value
 * @returns {T}
 */
export function cloneSessionData(value) {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => cloneSessionData(item));
  }
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (typeof v !== 'function' && typeof v !== 'symbol') {
      out[k] = cloneSessionData(v);
    }
  }
  return out;
}

const VALID_STATE_TRANSITIONS = Object.freeze({
  INITIALIZING: new Set(['INITIALIZING', 'ACTIVE', 'FROZEN', 'DISPOSING']),
  ACTIVE: new Set(['ACTIVE', 'FROZEN', 'DISPOSING']),
  FROZEN: new Set(['FROZEN', 'ACTIVE', 'DISPOSING']),
  DISPOSING: new Set(['DISPOSING', 'DISPOSED']),
  DISPOSED: new Set(['DISPOSED']),
});

const SEASONS = Object.freeze(['spring', 'summer', 'autumn', 'winter']);

function computeDayPhase(hour) {
  if (hour >= 5 && hour < 7) return 'dawn';
  if (hour >= 7 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 14) return 'noon';
  if (hour >= 14 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 19) return 'golden_hour';
  if (hour >= 19 && hour < 21) return 'dusk';
  if (hour >= 21 && hour < 24) return 'night';
  return 'midnight';
}

/**
 * Isolated per-session WorldClock implementing src/contracts/Time.d.ts.
 */
export class SessionWorldClock {
  constructor(initialState = null) {
    this._state = {
      schemaVersion: 1,
      totalGameSeconds: 28800, // 08:00 morning default
      fractionalSecond: 0,
      epochDay: 0,
      calendarId: 'cinder_imperial',
      baseRate: 60,
      lastEventSequence: 0,
    };
    if (isPlainObject(initialState)) {
      this.restoreState(initialState);
    }
    /** @type {Map<string, object>} */
    this._pauses = new Map();
    /** @type {Set<object>} */
    this._subscribers = new Set();
    this._nextTokenSeq = 1;
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  getState() {
    return Object.freeze({ ...this._state });
  }

  getTotalGameSeconds() {
    return this._state.totalGameSeconds;
  }

  getCalendarDate() {
    const totalSec = Math.max(0, Math.floor(this._state.totalGameSeconds));
    const secondOfDay = totalSec % 86400;
    const totalDays = this._state.epochDay + Math.floor(totalSec / 86400);
    const day = totalDays + 1;
    const year = Math.floor(totalDays / 120) + 1;
    const dayInYear = totalDays % 120;
    const seasonIndex = Math.floor(dayInYear / 30);
    const dayOfSeason = (dayInYear % 30) + 1;
    const hour = Math.floor(secondOfDay / 3600);
    const minute = Math.floor((secondOfDay % 3600) / 60);
    const second = secondOfDay % 60;
    return {
      day,
      dayOfSeason,
      season: SEASONS[seasonIndex] || 'spring',
      year,
      hour,
      minute,
      second,
      secondOfDay,
      phase: computeDayPhase(hour),
    };
  }

  isPaused() {
    return this._disposed || this._pauses.size > 0;
  }

  getActivePauseReasons() {
    const reasons = [];
    for (const token of this._pauses.values()) {
      reasons.push(token.reason);
    }
    return Object.freeze(reasons);
  }

  getSubscriberCount() {
    return this._subscribers.size;
  }

  subscribe(handlers) {
    if (this._disposed || !isPlainObject(handlers)) {
      return () => {};
    }
    const entry = { ...handlers };
    this._subscribers.add(entry);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      this._subscribers.delete(entry);
    };
  }

  tick(realDtSeconds) {
    if (this.isPaused()) return null;
    if (typeof realDtSeconds !== 'number' || !Number.isFinite(realDtSeconds) || realDtSeconds <= 0) {
      return null;
    }
    const deltaGameSec = realDtSeconds * this._state.baseRate;
    return this.advanceBy(deltaGameSec, 'exploration');
  }

  advanceBy(seconds, reason = 'exploration') {
    if (this._disposed) {
      return {
        fromSec: this._state.totalGameSeconds,
        toSec: this._state.totalGameSeconds,
        elapsedSec: 0,
        reason,
        sequence: this._state.lastEventSequence,
      };
    }
    const delta = typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
    const fromSec = this._state.totalGameSeconds;
    const combined = fromSec + this._state.fractionalSecond + delta;
    const whole = Math.floor(combined);
    const frac = Math.max(0, Math.min(0.999999, combined - whole));

    this._state.totalGameSeconds = whole;
    this._state.fractionalSecond = frac;
    this._state.lastEventSequence += 1;

    const interval = Object.freeze({
      fromSec,
      toSec: whole,
      elapsedSec: whole - fromSec,
      reason,
      sequence: this._state.lastEventSequence,
    });

    for (const sub of Array.from(this._subscribers)) {
      if (typeof sub.onTimeAdvanced === 'function') {
        sub.onTimeAdvanced(interval);
      }
    }
    return interval;
  }

  setBaseRate(gameSecondsPerRealSecond) {
    if (
      typeof gameSecondsPerRealSecond === 'number' &&
      Number.isFinite(gameSecondsPerRealSecond) &&
      gameSecondsPerRealSecond > 0
    ) {
      this._state.baseRate = gameSecondsPerRealSecond;
    }
  }

  acquirePause(reason = 'system', owner = 'session') {
    const tokenId = `pause_${this._nextTokenSeq++}`;
    if (this._disposed) {
      return Object.freeze({
        tokenId,
        reason,
        owner,
        acquiredAtMs: Date.now(),
        released: true,
        release() {},
      });
    }
    const record = {
      tokenId,
      reason,
      owner: isNonEmptyString(owner) ? owner : 'session',
      acquiredAtMs: Date.now(),
      released: false,
    };
    const release = () => {
      if (record.released) return;
      record.released = true;
      this._pauses.delete(tokenId);
    };
    const token = {
      get tokenId() {
        return record.tokenId;
      },
      get reason() {
        return record.reason;
      },
      get owner() {
        return record.owner;
      },
      get acquiredAtMs() {
        return record.acquiredAtMs;
      },
      get released() {
        return record.released;
      },
      release,
    };
    record.token = token;
    this._pauses.set(tokenId, record);
    return token;
  }

  releasePause(tokenOrId) {
    const id = typeof tokenOrId === 'string' ? tokenOrId : tokenOrId?.tokenId;
    if (!id || !this._pauses.has(id)) return false;
    const record = this._pauses.get(id);
    record.released = true;
    this._pauses.delete(id);
    return true;
  }

  releaseAllPausesForOwner(owner) {
    let count = 0;
    for (const [id, record] of Array.from(this._pauses.entries())) {
      if (record.owner === owner) {
        record.released = true;
        this._pauses.delete(id);
        count += 1;
      }
    }
    return count;
  }

  restoreState(state) {
    const check = validateWorldClockState(state);
    if (!check.ok) {
      const msg = check.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
      throw new Error(`Invalid WorldClockState: ${msg}`);
    }
    this._state = {
      schemaVersion: 1,
      totalGameSeconds: state.totalGameSeconds,
      fractionalSecond: state.fractionalSecond,
      epochDay: state.epochDay,
      calendarId: state.calendarId,
      baseRate: state.baseRate,
      lastEventSequence: state.lastEventSequence,
    };
  }

  dispose() {
    const releasedCount = this._pauses.size + this._subscribers.size;
    for (const record of this._pauses.values()) {
      record.released = true;
    }
    this._pauses.clear();
    this._subscribers.clear();
    this._disposed = true;
    return { releasedCount };
  }
}

function disposeThreeObjectResources(node) {
  if (!node || typeof node !== 'object') return;
  const visited = new WeakSet();
  const walk = (obj) => {
    if (!obj || typeof obj !== 'object' || visited.has(obj)) return;
    visited.add(obj);
    if (obj.userData && obj.userData.sharedResource === true) {
      return;
    }
    if (obj.geometry && typeof obj.geometry.dispose === 'function' && !obj.geometry.userData?.sharedResource) {
      obj.geometry.dispose();
    }
    if (Array.isArray(obj.material)) {
      for (const mat of obj.material) {
        if (mat && typeof mat.dispose === 'function' && !mat.userData?.sharedResource) {
          mat.dispose();
        }
      }
    } else if (
      obj.material &&
      typeof obj.material.dispose === 'function' &&
      !obj.material.userData?.sharedResource
    ) {
      obj.material.dispose();
    }
    if (typeof obj.dispose === 'function' && obj !== node) {
      obj.dispose();
    }
    if (Array.isArray(obj.children)) {
      for (const child of [...obj.children]) {
        walk(child);
      }
    }
  };
  walk(node);
  if (typeof node.dispose === 'function') {
    node.dispose();
  }
}

/**
 * Isolated per-session SpatialWorld implementing src/contracts/Spatial.d.ts (SpatialWorldQuery)
 * and tracking mounted Three.js scene roots (terrain chunks, buildings, pets, mining veins, dining tables).
 */
export class SessionSpatialWorld {
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId) ? options.sessionId : 'session';
    this._seed = isNonEmptyString(options.seed) ? options.seed : 'CINDER-DEFAULT-SEED';
    this._regionId = isNonEmptyString(options.regionId) ? options.regionId : 'region_starter';
    this._sceneRoot = options.sceneRoot ?? null;
    this._groundY = typeof options.groundY === 'number' && Number.isFinite(options.groundY) ? options.groundY : 0;
    /** @type {Set<object>} */
    this._mountedNodes = new Set();
    /** @type {Map<string, object>} */
    this._colliders = new Map();
    this._disposed = false;
  }

  get seed() {
    return this._seed;
  }

  get regionId() {
    return this._regionId;
  }

  get disposed() {
    return this._disposed;
  }

  mountSceneNode(node, parentScene = this._sceneRoot) {
    if (this._disposed) {
      throw new Error('Cannot mount scene node onto a disposed SessionSpatialWorld');
    }
    if (!node || typeof node !== 'object') {
      throw new TypeError('mountSceneNode requires a non-null 3D scene node');
    }
    node.userData = {
      ...(isPlainObject(node.userData) ? node.userData : {}),
      sessionId: this._sessionId,
    };
    if (parentScene && typeof parentScene.add === 'function' && node.parent !== parentScene) {
      parentScene.add(node);
    }
    this._mountedNodes.add(node);
    return node;
  }

  unmountSceneNode(node, disposeGeometry = true) {
    if (!node || typeof node !== 'object') return false;
    const existed = this._mountedNodes.delete(node);
    if (node.parent && typeof node.parent.remove === 'function') {
      node.parent.remove(node);
    } else if (this._sceneRoot && Array.isArray(this._sceneRoot.children)) {
      const idx = this._sceneRoot.children.indexOf(node);
      if (idx !== -1) {
        this._sceneRoot.children.splice(idx, 1);
      }
    }
    if (disposeGeometry) {
      disposeThreeObjectResources(node);
    }
    return existed;
  }

  getMountedNodeCount() {
    let orphanedInScene = 0;
    if (this._sceneRoot && Array.isArray(this._sceneRoot.children)) {
      for (const child of this._sceneRoot.children) {
        if (
          child &&
          child.userData?.sessionId === this._sessionId &&
          !this._mountedNodes.has(child)
        ) {
          orphanedInScene += 1;
        }
      }
    }
    return this._mountedNodes.size + orphanedInScene;
  }

  registerCollider(collider) {
    if (this._disposed || !collider || !isNonEmptyString(collider.id)) return;
    this._colliders.set(collider.id, collider);
  }

  querySupport(query) {
    if (this._disposed || !isPlainObject(query)) return null;
    const feetY = typeof query.feetY === 'number' && Number.isFinite(query.feetY) ? query.feetY : 0;
    const deltaY = this._groundY - feetY;
    const maxStepUp = typeof query.maxStepUp === 'number' ? query.maxStepUp : 0.5;
    const maxSnapDown = typeof query.maxSnapDown === 'number' ? query.maxSnapDown : 1.0;
    if (deltaY > maxStepUp || -deltaY > maxSnapDown) {
      return null;
    }
    return {
      spanId: 1,
      domainId: typeof query.domainId === 'number' ? query.domainId : 0,
      floorId: typeof query.currentFloorId === 'number' ? query.currentFloorId : 0,
      ownerId: 0,
      surfaceY: this._groundY,
      normal: { x: 0, y: 1, z: 0 },
      flags: 1,
      deltaY,
      revision: 1,
      isCurrentFloor: true,
    };
  }

  raycast() {
    return null;
  }

  sweepCapsule() {
    return null;
  }

  queryCollidersInAabb() {
    return Object.freeze([]);
  }

  hasLineOfSight() {
    return !this._disposed;
  }

  dispose() {
    let releasedCount = 0;
    for (const node of Array.from(this._mountedNodes)) {
      this.unmountSceneNode(node, true);
      releasedCount += 1;
    }
    this._mountedNodes.clear();

    if (this._sceneRoot && Array.isArray(this._sceneRoot.children)) {
      for (const child of [...this._sceneRoot.children]) {
        if (child && child.userData?.sessionId === this._sessionId) {
          if (typeof this._sceneRoot.remove === 'function') {
            this._sceneRoot.remove(child);
          } else {
            const idx = this._sceneRoot.children.indexOf(child);
            if (idx !== -1) this._sceneRoot.children.splice(idx, 1);
          }
          disposeThreeObjectResources(child);
          releasedCount += 1;
        }
      }
    }

    releasedCount += this._colliders.size;
    this._colliders.clear();
    this._disposed = true;
    return { releasedCount };
  }
}

/**
 * Isolated per-session ActorRegistry implementing ActorRegistryContract.
 */
export class SessionActorRegistry {
  constructor(options = {}) {
    this._playerRecord = isPlainObject(options.playerRecord)
      ? cloneSessionData(options.playerRecord)
      : null;
    /** @type {Map<string, object>} */
    this._actors = new Map();
    if (this._playerRecord && isNonEmptyString(this._playerRecord.id)) {
      this._actors.set(this._playerRecord.id, {
        id: this._playerRecord.id,
        kind: 'player',
        record: this._playerRecord,
      });
    }
    if (Array.isArray(options.party)) {
      for (const member of options.party) {
        if (isPlainObject(member) && isNonEmptyString(member.id) && !this._actors.has(member.id)) {
          this._actors.set(member.id, {
            id: member.id,
            kind: 'party',
            record: cloneSessionData(member),
          });
        }
      }
    }
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  getPlayerRecord() {
    return this._playerRecord ? cloneSessionData(this._playerRecord) : null;
  }

  setPlayerRecord(record) {
    if (this._disposed) {
      throw new Error('Cannot set player record on a disposed SessionActorRegistry');
    }
    if (this._playerRecord && isNonEmptyString(this._playerRecord.id)) {
      this._actors.delete(this._playerRecord.id);
    }
    this._playerRecord = isPlainObject(record) ? cloneSessionData(record) : null;
    if (this._playerRecord && isNonEmptyString(this._playerRecord.id)) {
      this._actors.set(this._playerRecord.id, {
        id: this._playerRecord.id,
        kind: 'player',
        record: this._playerRecord,
      });
    }
  }

  syncPlayerGoldGp(goldGp) {
    if (this._disposed || !this._playerRecord) return;
    if (typeof goldGp === 'number' && Number.isFinite(goldGp) && goldGp >= 0) {
      this._playerRecord.goldGp = goldGp;
    }
  }

  registerActor(actorId, actorObj) {
    if (this._disposed) {
      throw new Error('Cannot register actor on a disposed SessionActorRegistry');
    }
    if (!isNonEmptyString(actorId)) {
      throw new TypeError('registerActor requires a non-empty actorId');
    }
    this._actors.set(actorId, actorObj ?? { id: actorId });
    return actorObj;
  }

  removeActor(actorId) {
    if (!this._actors.has(actorId)) return false;
    const entry = this._actors.get(actorId);
    this._actors.delete(actorId);
    if (entry && typeof entry.dispose === 'function') {
      entry.dispose();
    }
    return true;
  }

  getActor(actorId) {
    return this._actors.get(actorId) ?? null;
  }

  getActiveCount() {
    return this._actors.size;
  }

  dispose() {
    const releasedCount = this._actors.size;
    for (const actor of Array.from(this._actors.values())) {
      if (actor && typeof actor.dispose === 'function') {
        actor.dispose();
      }
      if (actor?.mesh?.parent && typeof actor.mesh.parent.remove === 'function') {
        actor.mesh.parent.remove(actor.mesh);
      }
    }
    this._actors.clear();
    this._playerRecord = null;
    this._disposed = true;
    return { releasedCount };
  }
}

/**
 * Isolated per-session InputContextStack implementing src/contracts/Input.d.ts.
 */
export class SessionInputStack {
  constructor() {
    /** @type {Array<{ tokenId: string, context: object, released: boolean }>} */
    this._stack = [];
    this._nextSeq = 1;
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  push(context) {
    if (this._disposed) {
      throw new Error('Cannot push InputContext onto a disposed SessionInputStack');
    }
    if (!context || typeof context !== 'object' || typeof context.handle !== 'function') {
      throw new TypeError('InputContextStack.push requires a context with handle(action)');
    }
    const tokenId = `ictx_${this._nextSeq++}`;
    const entry = {
      tokenId,
      context,
      priority: typeof context.priority === 'number' ? context.priority : 100,
      released: false,
    };
    this._stack.push(entry);
    this._stack.sort((a, b) => b.priority - a.priority);
    if (typeof context.onEnter === 'function') {
      context.onEnter();
    }

    const stack = this;
    return {
      get tokenId() {
        return entry.tokenId;
      },
      get contextId() {
        return String(context.id ?? tokenId);
      },
      get priority() {
        return entry.priority;
      },
      get released() {
        return entry.released;
      },
      release() {
        stack.pop(tokenId);
      },
    };
  }

  pop(tokenOrId) {
    const id = typeof tokenOrId === 'string' ? tokenOrId : tokenOrId?.tokenId;
    const idx = this._stack.findIndex(
      (entry) => entry.tokenId === id || entry.context.id === id
    );
    if (idx === -1) return false;
    const [removed] = this._stack.splice(idx, 1);
    removed.released = true;
    if (typeof removed.context.onExit === 'function') {
      removed.context.onExit();
    }
    return true;
  }

  dispatch(action) {
    if (this._disposed) return false;
    for (const entry of [...this._stack]) {
      if (entry.released) continue;
      const handled = Boolean(entry.context.handle(action));
      if (handled || entry.context.blocking) {
        return handled;
      }
    }
    return false;
  }

  resetTransientInput(reason = 'reset') {
    for (const entry of [...this._stack]) {
      if (typeof entry.context.onReset === 'function') {
        entry.context.onReset(reason);
      }
    }
  }

  getActiveContexts() {
    return Object.freeze(this._stack.map((e) => e.context));
  }

  dispose() {
    const releasedCount = this._stack.length;
    const entries = [...this._stack];
    this._stack.length = 0;
    for (const entry of entries) {
      entry.released = true;
      if (typeof entry.context.onExit === 'function') {
        entry.context.onExit();
      }
    }
    this._disposed = true;
    return { releasedCount };
  }
}

/**
 * Isolated per-session interaction socket & reservation coordinator implementing
 * deterministic cancellation and socket occupancy reset on teardown.
 */
export class SessionInteractionRegistry {
  constructor(sessionId = 'session') {
    this._sessionId = sessionId;
    /** @type {Map<string, object>} */
    this._reservations = new Map();
    this._nextSeq = 1;
    this._disposed = false;
  }

  reserve(spec = {}) {
    if (this._disposed) {
      throw new Error('Cannot reserve interaction socket on a disposed SessionInteractionRegistry');
    }
    const reservationId = isNonEmptyString(spec.reservationId)
      ? spec.reservationId
      : `res_${this._sessionId}_${this._nextSeq++}`;
    const socket = isPlainObject(spec.socket) ? spec.socket : null;
    const actor = isPlainObject(spec.actor) ? spec.actor : null;

    if (socket) {
      socket.occupancy = spec.phase === 'Active' ? 'occupied' : 'reserved';
      socket.occupantId = spec.actorId ?? 'player';
      socket.revision = (typeof socket.revision === 'number' ? socket.revision : 0) + 1;
    }

    const record = {
      reservationId,
      socketId: isNonEmptyString(spec.socketId) ? spec.socketId : (socket?.id ?? 'socket_0'),
      entityId: isNonEmptyString(spec.entityId) ? spec.entityId : (socket?.entityId ?? 'entity_0'),
      actorId: isNonEmptyString(spec.actorId) ? spec.actorId : 'player',
      sessionId: this._sessionId,
      actionId: isNonEmptyString(spec.actionId) ? spec.actionId : (socket?.actionId ?? 'interact'),
      phase: spec.phase ?? 'Active',
      reservedAtMs: Date.now(),
      revision: 1,
      socket,
      actor,
      onCancel: typeof spec.onCancel === 'function' ? spec.onCancel : null,
      active: true,
    };

    const cleanupSocketAndActor = () => {
      if (record.socket) {
        record.socket.occupancy = 'free';
        record.socket.occupantId = null;
        record.socket.revision = (typeof record.socket.revision === 'number' ? record.socket.revision : 0) + 1;
      }
      if (record.actor && record.actor.attachedSocketId === record.socketId) {
        record.actor.attachedSocketId = null;
      }
    };

    const handle = {
      get reservationId() {
        return record.reservationId;
      },
      get socketId() {
        return record.socketId;
      },
      get entityId() {
        return record.entityId;
      },
      get actorId() {
        return record.actorId;
      },
      get sessionId() {
        return record.sessionId;
      },
      get actionId() {
        return record.actionId;
      },
      get phase() {
        return record.phase;
      },
      get reservedAtMs() {
        return record.reservedAtMs;
      },
      get revision() {
        return record.revision;
      },
      async cancel(reason = 'USER_CANCELLED') {
        if (!record.active) return;
        record.active = false;
        record.phase = 'Cancel';
        this._deleteFromRegistry();
        cleanupSocketAndActor();
        if (record.onCancel) {
          await record.onCancel(reason);
        }
      },
      release() {
        if (!record.active) return;
        record.active = false;
        record.phase = 'Idle';
        this._deleteFromRegistry();
        cleanupSocketAndActor();
      },
      _deleteFromRegistry: () => {
        this._reservations.delete(reservationId);
      },
    };

    record.handle = handle;
    this._reservations.set(reservationId, record);
    return handle;
  }

  async cancelAll(reason = 'SESSION_TEARDOWN') {
    const active = Array.from(this._reservations.values());
    let cancelledCount = 0;
    for (const record of active) {
      if (record.active) {
        await record.handle.cancel(reason);
        cancelledCount += 1;
      }
    }
    this._reservations.clear();
    return { cancelledCount };
  }

  getActiveCount() {
    return this._reservations.size;
  }

  dispose() {
    for (const record of Array.from(this._reservations.values())) {
      record.handle.release();
    }
    this._reservations.clear();
    this._disposed = true;
  }
}

/**
 * Isolated per-session frame tick scheduler. Automatically halts execution whenever
 * the owning WorldSession is not in ACTIVE state.
 */
export class SessionScheduler {
  constructor(canTickFn = () => true) {
    this._canTick = canTickFn;
    /** @type {Map<string, Function>} */
    this._tasks = new Map();
    this._nextSeq = 1;
    this._tickCount = 0;
    this._disposed = false;
  }

  registerTick(idOrFn, maybeFn) {
    if (this._disposed) {
      throw new Error('Cannot register tick on a disposed SessionScheduler');
    }
    const id = typeof idOrFn === 'string' ? idOrFn : `tick_${this._nextSeq++}`;
    const fn = typeof idOrFn === 'function' ? idOrFn : maybeFn;
    if (typeof fn !== 'function') {
      throw new TypeError('SessionScheduler.registerTick requires a callback function');
    }
    this._tasks.set(id, fn);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      this._tasks.delete(id);
    };
  }

  tick(dtSeconds) {
    if (this._disposed || !this._canTick()) {
      return 0;
    }
    this._tickCount += 1;
    let executed = 0;
    for (const fn of Array.from(this._tasks.values())) {
      fn(dtSeconds);
      executed += 1;
    }
    return executed;
  }

  getTickExecutionCount() {
    return this._tickCount;
  }

  getActiveCount() {
    return this._tasks.size;
  }

  dispose() {
    const releasedCount = this._tasks.size;
    this._tasks.clear();
    this._disposed = true;
    return { releasedCount };
  }
}

/**
 * Isolated per-session background Worker tracker.
 */
export class SessionWorkerRegistry {
  constructor() {
    /** @type {Set<object>} */
    this._workers = new Set();
    this._disposed = false;
  }

  registerWorker(worker) {
    if (this._disposed) {
      throw new Error('Cannot register worker on a disposed SessionWorkerRegistry');
    }
    if (!worker || typeof worker !== 'object') {
      throw new TypeError('registerWorker requires a Worker-like object');
    }
    this._workers.add(worker);
    return {
      dispose: () => {
        if (this._workers.delete(worker)) {
          if (typeof worker.terminate === 'function') worker.terminate();
          else if (typeof worker.dispose === 'function') worker.dispose();
        }
      },
    };
  }

  getActiveCount() {
    return this._workers.size;
  }

  dispose() {
    const releasedCount = this._workers.size;
    for (const worker of Array.from(this._workers)) {
      if (typeof worker.terminate === 'function') {
        worker.terminate();
      } else if (typeof worker.dispose === 'function') {
        worker.dispose();
      }
    }
    this._workers.clear();
    this._disposed = true;
    return { releasedCount };
  }
}

/**
 * Isolated per-session audio node/source tracker.
 */
export class SessionAudioRegistry {
  constructor() {
    /** @type {Set<object>} */
    this._sources = new Set();
    this._disposed = false;
  }

  registerSource(source) {
    if (this._disposed) {
      throw new Error('Cannot register audio source on a disposed SessionAudioRegistry');
    }
    if (!source || typeof source !== 'object') {
      throw new TypeError('registerSource requires an audio node or source object');
    }
    this._sources.add(source);
    return {
      dispose: () => {
        if (this._sources.delete(source)) {
          if (typeof source.stop === 'function') source.stop();
          if (typeof source.disconnect === 'function') source.disconnect();
          if (typeof source.dispose === 'function') source.dispose();
        }
      },
    };
  }

  getActiveCount() {
    return this._sources.size;
  }

  dispose() {
    const releasedCount = this._sources.size;
    for (const source of Array.from(this._sources)) {
      if (typeof source.stop === 'function') source.stop();
      if (typeof source.disconnect === 'function') source.disconnect();
      if (typeof source.dispose === 'function') source.dispose();
    }
    this._sources.clear();
    this._disposed = true;
    return { releasedCount };
  }
}

/**
 * Isolated per-session UI modal, ViewBinding, and dynamic DOM node registry.
 */
export class SessionUiRegistry {
  constructor() {
    /** @type {Set<object>} */
    this._modals = new Set();
    /** @type {Set<object>} */
    this._bindings = new Set();
    /** @type {Set<object>} */
    this._domNodes = new Set();
    this._disposed = false;
  }

  registerModal(modal) {
    if (this._disposed) {
      throw new Error('Cannot register modal on a disposed SessionUiRegistry');
    }
    this._modals.add(modal);
    return () => this._modals.delete(modal);
  }

  registerBinding(binding) {
    if (this._disposed) {
      throw new Error('Cannot register binding on a disposed SessionUiRegistry');
    }
    this._bindings.add(binding);
    return () => this._bindings.delete(binding);
  }

  registerDomNode(node) {
    if (this._disposed) {
      throw new Error('Cannot register DOM node on a disposed SessionUiRegistry');
    }
    this._domNodes.add(node);
    return () => this._domNodes.delete(node);
  }

  getActiveCount() {
    return this._modals.size + this._bindings.size + this._domNodes.size;
  }

  dispose() {
    const releasedCount = this.getActiveCount();
    for (const modal of Array.from(this._modals)) {
      if (typeof modal.close === 'function') modal.close('owner_disposed');
      else if (typeof modal.dispose === 'function') modal.dispose();
    }
    this._modals.clear();

    for (const binding of Array.from(this._bindings)) {
      if (typeof binding.dispose === 'function') binding.dispose();
    }
    this._bindings.clear();

    for (const node of Array.from(this._domNodes)) {
      if (typeof node.remove === 'function') {
        node.remove();
      } else if (node.parentNode && typeof node.parentNode.removeChild === 'function') {
        node.parentNode.removeChild(node);
      }
    }
    this._domNodes.clear();

    this._disposed = true;
    return { releasedCount };
  }
}

function buildEmptyEquippedFashion() {
  const slots = {};
  for (const slot of FASHION_SLOTS) {
    slots[slot] = null;
  }
  return slots;
}

/**
 * Isolated per-session campaign business state container (wardrobe, quests, goldGp,
 * NPC mutations, worldDeltas, leasedPremises, maritime, companions).
 *
 * Strictly instantiated fresh per WorldSession with deep-cloned initial inputs so two
 * sessions created from the exact same worldSeed NEVER share or leak domain state.
 */
export class SessionDomainState {
  constructor(init = {}) {
    this.worldSeed = isNonEmptyString(init.worldSeed) ? init.worldSeed : 'CINDER-DEFAULT-SEED';
    this.generatorVersion =
      typeof init.generatorVersion === 'number' && Number.isInteger(init.generatorVersion) && init.generatorVersion >= 1
        ? init.generatorVersion
        : 1;
    this.regionId = isNonEmptyString(init.regionId) ? init.regionId : 'region_starter';
    this.difficultyId = isNonEmptyString(init.difficultyId) ? init.difficultyId : 'standard';

    const initialGold =
      typeof init.goldGp === 'number' && Number.isFinite(init.goldGp) && init.goldGp >= 0
        ? init.goldGp
        : 0;
    this.goldGp = initialGold;

    const rawWardrobe = isPlainObject(init.wardrobe) ? cloneSessionData(init.wardrobe) : {};
    const equippedFashion = {
      ...buildEmptyEquippedFashion(),
      ...(isPlainObject(rawWardrobe.equippedFashion) ? rawWardrobe.equippedFashion : {}),
    };
    this.wardrobe = {
      unlockedItems: Array.isArray(rawWardrobe.unlockedItems)
        ? [...new Set(rawWardrobe.unlockedItems.filter(isNonEmptyString))]
        : [],
      equippedFashion,
      dyes: isPlainObject(rawWardrobe.dyes) ? rawWardrobe.dyes : {},
    };

    const rawQuests = isPlainObject(init.quests) ? cloneSessionData(init.quests) : {};
    this.quests = {
      active: isPlainObject(rawQuests.active) ? rawQuests.active : {},
      completed: Array.isArray(rawQuests.completed) ? [...rawQuests.completed] : [],
      failed: Array.isArray(rawQuests.failed) ? [...rawQuests.failed] : [],
      flags: isPlainObject(rawQuests.flags) ? rawQuests.flags : {},
    };

    this.npcMutations = isPlainObject(init.npcMutations)
      ? cloneSessionData(init.npcMutations)
      : {};

    this.worldDeltas = isPlainObject(init.worldDeltas)
      ? cloneSessionData(init.worldDeltas)
      : {};

    this.leasedPremises = isPlainObject(init.leasedPremises)
      ? cloneSessionData(init.leasedPremises)
      : {};

    this.maritime = isPlainObject(init.maritime) ? cloneSessionData(init.maritime) : {};
    this.companions = isPlainObject(init.companions) ? cloneSessionData(init.companions) : {};
    this.combat = isPlainObject(init.combat) ? cloneSessionData(init.combat) : {};
    this.inventory = Array.isArray(init.inventory) ? cloneSessionData(init.inventory) : [];

    this._onGoldChanged = typeof init._onGoldChanged === 'function' ? init._onGoldChanged : null;
  }

  unlockWardrobeItem(garmentId) {
    if (!isNonEmptyString(garmentId)) return false;
    if (!this.wardrobe.unlockedItems.includes(garmentId)) {
      this.wardrobe.unlockedItems.push(garmentId);
      return true;
    }
    return false;
  }

  hasWardrobeItem(garmentId) {
    return this.wardrobe.unlockedItems.includes(garmentId);
  }

  equipWardrobeSlot(slot, garmentId) {
    if (!FASHION_SLOTS.includes(slot)) {
      throw new Error(`Invalid fashion slot "${slot}"`);
    }
    if (garmentId !== null && isNonEmptyString(garmentId)) {
      this.unlockWardrobeItem(garmentId);
      this.wardrobe.equippedFashion[slot] = garmentId;
    } else {
      this.wardrobe.equippedFashion[slot] = null;
    }
  }

  setWardrobeDye(slot, primaryHex, secondaryHex = null) {
    if (!FASHION_SLOTS.includes(slot)) {
      throw new Error(`Invalid fashion slot "${slot}"`);
    }
    this.wardrobe.dyes[slot] = { primaryHex, secondaryHex };
  }

  setGoldGp(nextGoldGp) {
    if (typeof nextGoldGp !== 'number' || !Number.isFinite(nextGoldGp) || nextGoldGp < 0) {
      throw new RangeError('goldGp must be a finite number >= 0');
    }
    this.goldGp = nextGoldGp;
    if (this._onGoldChanged) {
      this._onGoldChanged(this.goldGp);
    }
    return this.goldGp;
  }

  adjustGoldGp(deltaGp) {
    if (typeof deltaGp !== 'number' || !Number.isFinite(deltaGp)) {
      throw new TypeError('deltaGp must be a finite number');
    }
    return this.setGoldGp(Math.max(0, this.goldGp + deltaGp));
  }

  setQuestState(questId, status, details = {}) {
    if (!isNonEmptyString(questId)) {
      throw new TypeError('questId must be a non-empty string');
    }
    if (status === 'completed') {
      delete this.quests.active[questId];
      if (!this.quests.completed.includes(questId)) {
        this.quests.completed.push(questId);
      }
    } else if (status === 'failed') {
      delete this.quests.active[questId];
      if (!this.quests.failed.includes(questId)) {
        this.quests.failed.push(questId);
      }
    } else {
      this.quests.active[questId] = {
        status: isNonEmptyString(status) ? status : 'active',
        ...cloneSessionData(details),
      };
    }
  }

  setQuestFlag(flagKey, value = true) {
    if (!isNonEmptyString(flagKey)) return;
    this.quests.flags[flagKey] = cloneSessionData(value);
  }

  recordNpcMutation(npcId, patch) {
    if (!isNonEmptyString(npcId) || !isPlainObject(patch)) return;
    const prev = isPlainObject(this.npcMutations[npcId]) ? this.npcMutations[npcId] : {};
    this.npcMutations[npcId] = {
      ...prev,
      ...cloneSessionData(patch),
    };
  }

  getNpcMutation(npcId) {
    const entry = this.npcMutations[npcId];
    return entry ? cloneSessionData(entry) : null;
  }

  recordWorldDelta(deltaKey, value) {
    if (!isNonEmptyString(deltaKey)) return;
    this.worldDeltas[deltaKey] = cloneSessionData(value);
  }

  getWorldDelta(deltaKey) {
    const val = this.worldDeltas[deltaKey];
    return val !== undefined ? cloneSessionData(val) : undefined;
  }

  snapshot() {
    return cloneSessionData({
      worldSeed: this.worldSeed,
      generatorVersion: this.generatorVersion,
      regionId: this.regionId,
      difficultyId: this.difficultyId,
      goldGp: this.goldGp,
      wardrobe: this.wardrobe,
      quests: this.quests,
      npcMutations: this.npcMutations,
      worldDeltas: this.worldDeltas,
      leasedPremises: this.leasedPremises,
      maritime: this.maritime,
      companions: this.companions,
      combat: this.combat,
      inventory: this.inventory,
    });
  }

  clear() {
    this.wardrobe.unlockedItems.length = 0;
    this.wardrobe.equippedFashion = buildEmptyEquippedFashion();
    this.wardrobe.dyes = {};
    this.quests.active = {};
    this.quests.completed.length = 0;
    this.quests.failed.length = 0;
    this.quests.flags = {};
    this.npcMutations = {};
    this.worldDeltas = {};
    this.leasedPremises = {};
    this.maritime = {};
    this.companions = {};
    this.combat = {};
    this.inventory.length = 0;
    this.goldGp = 0;
  }
}

function isResourceHandleLike(obj) {
  return (
    obj !== null &&
    typeof obj === 'object' &&
    typeof obj.retain === 'function' &&
    typeof obj.release === 'function' &&
    typeof obj.ownerScopeId === 'string' &&
    'refCount' in obj
  );
}

/**
 * Authoritative WorldSession container implementing src/contracts/Lifecycle.d.ts.
 */
export class WorldSession {
  /**
   * @param {object} options
   * @param {string} options.campaignId
   * @param {string} [options.id]
   * @param {string} [options.worldSeed]
   * @param {number} [options.generatorVersion=1]
   * @param {string} [options.regionId='region_starter']
   * @param {string} [options.difficultyId='standard']
   * @param {boolean} [options.autoActivate=false]
   * @param {import('../core/ResourceScope.js').ResourceScope | null} [options.parentResources=null]
   * @param {object | null} [options.sceneRoot=null]
   * @param {object | null} [options.playerRecord=null]
   * @param {object[]} [options.party=[]]
   * @param {object | null} [options.clockState=null]
   * @param {object | null} [options.domainState=null]
   * @param {boolean} [options.clearDomainOnTeardown=false]
   * @param {object} [options.resources]
   * @param {object} [options.events]
   * @param {object} [options.commands]
   * @param {object} [options.world]
   * @param {object} [options.clock]
   * @param {object} [options.actors]
   * @param {object} [options.input]
   * @param {object} [options.interactions]
   * @param {object} [options.scheduler]
   * @param {object} [options.workers]
   * @param {object} [options.audio]
   * @param {object} [options.ui]
   * @param {object | null} [options.network=null]
   */
  constructor(options = {}) {
    if (!isPlainObject(options)) {
      throw new TypeError('WorldSession constructor requires an options object');
    }
    if (!isNonEmptyString(options.campaignId)) {
      throw new TypeError('WorldSession requires a non-empty campaignId string');
    }

    const sessionId = isNonEmptyString(options.id)
      ? options.id.trim()
      : `ws_${options.campaignId.trim()}_${NEXT_SESSION_SEQ++}`;

    this.contractVersion = CONTRACT_VERSION;
    this.id = sessionId;
    this.campaignId = options.campaignId.trim();
    this.units = CANONICAL_UNITS;
    this.coordinates = CANONICAL_COORDINATES;
    this._state = 'INITIALIZING';

    this.abortController =
      options.abortController instanceof AbortController
        ? options.abortController
        : new AbortController();

    this._parentResources = options.parentResources ?? null;
    this._sceneRoot = options.sceneRoot ?? null;
    this._clearDomainOnTeardown = Boolean(options.clearDomainOnTeardown);

    if (options.resources) {
      this.resources = options.resources;
    } else if (
      this._parentResources &&
      typeof this._parentResources.createChildScope === 'function' &&
      !this._parentResources.disposed
    ) {
      this.resources = this._parentResources.createChildScope(`session:${sessionId}`, {
        sessionId,
      });
    } else {
      this.resources = createResourceScope({
        id: `session:${sessionId}`,
        sessionId,
      });
    }

    this.events = options.events ?? createEventBus({ sessionId });
    this.commands =
      options.commands ??
      createCommandBus({
        sessionId,
        eventBus: this.events,
      });

    const worldSeed = isNonEmptyString(options.worldSeed)
      ? options.worldSeed
      : (options.domainState?.worldSeed ?? 'CINDER-DEFAULT-SEED');
    const regionId = isNonEmptyString(options.regionId)
      ? options.regionId
      : (options.domainState?.regionId ?? 'region_starter');

    this.world =
      options.world ??
      new SessionSpatialWorld({
        sessionId,
        seed: worldSeed,
        regionId,
        sceneRoot: this._sceneRoot,
      });

    this.clock = options.clock ?? new SessionWorldClock(options.clockState ?? null);

    this.actors =
      options.actors ??
      new SessionActorRegistry({
        playerRecord: options.playerRecord ?? null,
        party: options.party ?? [],
      });

    this.input = options.input ?? new SessionInputStack();
    this.interactions = options.interactions ?? new SessionInteractionRegistry(sessionId);
    this.scheduler =
      options.scheduler ?? new SessionScheduler(() => this._state === 'ACTIVE');
    this.workers = options.workers ?? new SessionWorkerRegistry();
    this.audio = options.audio ?? new SessionAudioRegistry();
    this.ui = options.ui ?? new SessionUiRegistry();
    this.network = options.network !== undefined ? options.network : null;

    const initialPlayer =
      typeof this.actors.getPlayerRecord === 'function' ? this.actors.getPlayerRecord() : null;
    const domainInit = isPlainObject(options.domainState) ? options.domainState : {};

    this.domainState = new SessionDomainState({
      ...domainInit,
      worldSeed,
      generatorVersion: options.generatorVersion ?? domainInit.generatorVersion ?? 1,
      regionId,
      difficultyId: options.difficultyId ?? domainInit.difficultyId ?? 'standard',
      goldGp:
        domainInit.goldGp !== undefined
          ? domainInit.goldGp
          : (initialPlayer?.goldGp ?? 0),
      inventory:
        domainInit.inventory !== undefined
          ? domainInit.inventory
          : (initialPlayer?.inventory ?? []),
      _onGoldChanged: (nextGold) => {
        if (typeof this.actors.syncPlayerGoldGp === 'function') {
          this.actors.syncPlayerGoldGp(nextGold);
        }
      },
    });

    /** @type {Map<string, object>} */
    this._activeTimers = new Map();
    /** @type {Map<string, object>} */
    this._activeIntervals = new Map();
    /** @type {Map<string, object>} */
    this._activeDomListeners = new Map();
    /** @type {Map<string, Promise<void>>} */
    this._inFlightSaves = new Map();

    this._nextSaveSeq = 1;
    this._totalAuthorizedSaves = 0;
    this._completedSaveCount = 0;
    this._lastBarrierFlushedCount = 0;
    this._freezePauseToken = null;
    this._teardownReport = null;

    if (options.autoActivate === true) {
      this.activate();
    }

    const validation = validateWorldSession(this);
    if (!validation.ok) {
      const details = validation.errors.map((e) => `${e.path} [${e.code}]: ${e.message}`).join('; ');
      const err = new Error(`WorldSession contract validation failed: ${details}`);
      err.code = 'INVALID_WORLD_SESSION';
      err.errors = validation.errors;
      throw err;
    }
  }

  get state() {
    return this._state;
  }

  get worldSeed() {
    return this.domainState.worldSeed;
  }

  _setStateInternal(nextState) {
    if (!WORLD_SESSION_STATES.includes(nextState)) {
      throw new Error(`Unknown WorldSessionState "${nextState}"`);
    }
    const allowed = VALID_STATE_TRANSITIONS[this._state];
    if (!allowed || !allowed.has(nextState)) {
      throw new Error(
        `Illegal WorldSession state transition: ${this._state} -> ${nextState} (session="${this.id}")`
      );
    }
    this._state = nextState;
  }

  _setTeardownReportInternal(report) {
    this._teardownReport = report;
  }

  _clearDomainStateOnTeardown() {
    if (this._clearDomainOnTeardown && this.domainState) {
      this.domainState.clear();
    }
  }

  getTeardownReport() {
    return this._teardownReport;
  }

  /**
   * Transitions the session from INITIALIZING (or FROZEN prior to teardown) into ACTIVE.
   */
  activate() {
    if (this._state === 'DISPOSING' || this._state === 'DISPOSED') {
      throw new Error(`Cannot activate WorldSession "${this.id}" in state ${this._state}`);
    }
    if (this._freezePauseToken) {
      this._freezePauseToken.release();
      this._freezePauseToken = null;
    }
    this._setStateInternal('ACTIVE');
    return this;
  }

  /**
   * Freezes simulation ticks, resets transient input, and acquires a system pause token.
   */
  freeze() {
    if (this._state === 'DISPOSING' || this._state === 'DISPOSED' || this._state === 'FROZEN') {
      return;
    }
    this._setStateInternal('FROZEN');
    if (this.input && typeof this.input.resetTransientInput === 'function') {
      this.input.resetTransientInput('session_freeze');
    }
    if (
      !this._freezePauseToken &&
      this.clock &&
      typeof this.clock.acquirePause === 'function'
    ) {
      this._freezePauseToken = this.clock.acquirePause('system', `session_freeze:${this.id}`);
    }
  }

  /**
   * Authorizes and tracks an asynchronous save write transaction with an independent
   * lifecycle decoupled from session.abortController.
   *
   * Calling session.abortController.abort() during teardown WILL NOT abort this save;
   * teardownWorldSession awaits pendingSaveBarrier() until every authorized save finishes.
   *
   * @template T
   * @param {Promise<T> | ((txContext: { transactionId: string, sessionId: string, campaignId: string, signal: AbortSignal, startedAtMs: number }) => Promise<T> | T)} promiseOrFn
   * @param {object} [meta]
   * @param {string} [meta.transactionId]
   * @returns {Promise<T>}
   */
  trackSaveTransaction(promiseOrFn, meta = {}) {
    if (this._state === 'DISPOSING' || this._state === 'DISPOSED') {
      const err = new Error(
        `Cannot start new save transaction on WorldSession "${this.id}" in state ${this._state}`
      );
      err.code = 'SESSION_DISPOSING_SAVE_REJECTED';
      return Promise.reject(err);
    }

    if (
      typeof promiseOrFn !== 'function' &&
      (!promiseOrFn || typeof promiseOrFn.then !== 'function')
    ) {
      return Promise.reject(
        new TypeError('trackSaveTransaction requires a Promise or async transaction function')
      );
    }

    const transactionId = isNonEmptyString(meta.transactionId)
      ? meta.transactionId
      : `save_tx_${this.id}_${this._nextSaveSeq++}`;

    // Dedicated AbortController NOT wired to session.abortController!
    const saveAbortController = new AbortController();
    const txContext = Object.freeze({
      transactionId,
      sessionId: this.id,
      campaignId: this.campaignId,
      signal: saveAbortController.signal,
      startedAtMs: Date.now(),
    });

    this._totalAuthorizedSaves += 1;

    let rawPromise;
    try {
      rawPromise =
        typeof promiseOrFn === 'function'
          ? Promise.resolve(promiseOrFn(txContext))
          : Promise.resolve(promiseOrFn);
    } catch (syncErr) {
      rawPromise = Promise.reject(syncErr);
    }

    const trackedSettlement = rawPromise.then(
      () => undefined,
      () => undefined
    );

    const barrierPromise = trackedSettlement.finally(() => {
      if (this._inFlightSaves.delete(transactionId)) {
        this._completedSaveCount += 1;
      }
    });

    this._inFlightSaves.set(transactionId, barrierPromise);

    // Ensure barrierPromise attaches its settlement handler immediately while returning rawPromise
    return rawPromise.finally(() => barrierPromise);
  }

  getPendingSaveCount() {
    return this._inFlightSaves.size;
  }

  getCompletedSaveCount() {
    return this._completedSaveCount;
  }

  getTotalAuthorizedSaveCount() {
    return this._totalAuthorizedSaves;
  }

  getLastBarrierFlushedCount() {
    return this._lastBarrierFlushedCount;
  }

  /**
   * Awaits 100% settlement of all currently authorized in-flight save transactions.
   * Conforms strictly to Lifecycle.d.ts `pendingSaveBarrier?(): Promise<void>`.
   *
   * @returns {Promise<void>}
   */
  async pendingSaveBarrier() {
    let flushed = 0;
    while (this._inFlightSaves.size > 0) {
      const batch = Array.from(this._inFlightSaves.entries());
      flushed += batch.length;
      await Promise.allSettled(batch.map(([, p]) => p));
    }
    this._lastBarrierFlushedCount = flushed;
  }

  /**
   * Registers a session-scoped timeout (either scheduling a new callback or wrapping an
   * existing timeout ID). Cleared deterministically during teardown and auto-unregistered
   * when fired naturally.
   */
  registerTimer(callbackOrTimerId, delayMs = 0, ...args) {
    if (this._state === 'DISPOSING' || this._state === 'DISPOSED') {
      throw new Error(`Cannot register timer on WorldSession "${this.id}" in state ${this._state}`);
    }

    const recordId = `timer_${this.id}_${NEXT_HANDLE_SEQ++}`;

    if (typeof callbackOrTimerId === 'function') {
      let resourceHandle = null;
      let fired = false;
      let cleared = false;

      const timerId = setTimeout(() => {
        fired = true;
        this._activeTimers.delete(recordId);
        if (resourceHandle && !resourceHandle.disposed) {
          resourceHandle.release();
        }
        if (this._state === 'DISPOSING' || this._state === 'DISPOSED') {
          return;
        }
        callbackOrTimerId(...args);
      }, delayMs);

      const clearFn = () => {
        if (cleared) return;
        cleared = true;
        this._activeTimers.delete(recordId);
        if (!fired) {
          clearTimeout(timerId);
        }
      };

      resourceHandle = this.resources.retain(
        { recordId, timerId, kind: 'timeout' },
        {
          id: recordId,
          kind: 'other',
          category: 'timer',
          disposeFn: clearFn,
        }
      );

      const handle = {
        id: recordId,
        timerId,
        get disposed() {
          return cleared || fired;
        },
        clear() {
          clearFn();
          if (resourceHandle && !resourceHandle.disposed) {
            resourceHandle.release();
          }
        },
        dispose() {
          this.clear();
        },
      };
      this._activeTimers.set(recordId, handle);
      return handle;
    }

    // Wrapping an existing timeout ID
    const existingTimerId = callbackOrTimerId;
    let cleared = false;
    const clearFn = () => {
      if (cleared) return;
      cleared = true;
      this._activeTimers.delete(recordId);
      clearTimeout(existingTimerId);
    };

    const resourceHandle = this.resources.retain(
      { recordId, timerId: existingTimerId, kind: 'timeout' },
      {
        id: recordId,
        kind: 'other',
        category: 'timer',
        disposeFn: clearFn,
      }
    );

    const handle = {
      id: recordId,
      timerId: existingTimerId,
      get disposed() {
        return cleared;
      },
      clear() {
        clearFn();
        if (!resourceHandle.disposed) {
          resourceHandle.release();
        }
      },
      dispose() {
        this.clear();
      },
    };
    this._activeTimers.set(recordId, handle);
    return handle;
  }

  /**
   * Registers a session-scoped repeating interval (either scheduling a new callback or
   * wrapping an existing interval ID). Callback execution is suppressed while FROZEN
   * and cleared deterministically on teardown.
   */
  registerInterval(callbackOrIntervalId, intervalMs = 16, ...args) {
    if (this._state === 'DISPOSING' || this._state === 'DISPOSED') {
      throw new Error(`Cannot register interval on WorldSession "${this.id}" in state ${this._state}`);
    }

    const recordId = `interval_${this.id}_${NEXT_HANDLE_SEQ++}`;
    let cleared = false;

    const timerId =
      typeof callbackOrIntervalId === 'function'
        ? setInterval(() => {
            if (cleared || this._state !== 'ACTIVE') {
              return;
            }
            callbackOrIntervalId(...args);
          }, intervalMs)
        : callbackOrIntervalId;

    const clearFn = () => {
      if (cleared) return;
      cleared = true;
      this._activeIntervals.delete(recordId);
      clearInterval(timerId);
    };

    const resourceHandle = this.resources.retain(
      { recordId, timerId, kind: 'interval' },
      {
        id: recordId,
        kind: 'other',
        category: 'timer',
        disposeFn: clearFn,
      }
    );

    const handle = {
      id: recordId,
      timerId,
      get disposed() {
        return cleared;
      },
      clear() {
        clearFn();
        if (!resourceHandle.disposed) {
          resourceHandle.release();
        }
      },
      dispose() {
        this.clear();
      },
    };
    this._activeIntervals.set(recordId, handle);
    return handle;
  }

  /**
   * Attaches and tracks a session-scoped DOM or EventTarget listener so teardown removes
   * 100% of registered listeners without leaving orphaned window/document callbacks.
   */
  registerDomListener(target, eventName, handler, options) {
    if (this._state === 'DISPOSING' || this._state === 'DISPOSED') {
      throw new Error(
        `Cannot register DOM listener on WorldSession "${this.id}" in state ${this._state}`
      );
    }
    if (!target || typeof target !== 'object') {
      throw new TypeError('registerDomListener requires a valid EventTarget object');
    }
    if (!isNonEmptyString(eventName) || typeof handler !== 'function') {
      throw new TypeError('registerDomListener requires a non-empty eventName and handler function');
    }

    const recordId = `dom_${this.id}_${NEXT_HANDLE_SEQ++}`;
    const alreadyAttached = Boolean(
      options && typeof options === 'object' && options.alreadyAttached
    );
    const listenerOptions =
      options && typeof options === 'object' && 'listenerOptions' in options
        ? options.listenerOptions
        : alreadyAttached
          ? undefined
          : options;

    if (!alreadyAttached) {
      if (typeof target.addEventListener === 'function') {
        target.addEventListener(eventName, handler, listenerOptions);
      } else if (typeof target.on === 'function') {
        target.on(eventName, handler);
      } else {
        throw new TypeError('Target does not support addEventListener or on');
      }
    }

    let removed = false;
    const removeFn = () => {
      if (removed) return;
      removed = true;
      this._activeDomListeners.delete(recordId);
      if (typeof target.removeEventListener === 'function') {
        target.removeEventListener(eventName, handler, listenerOptions);
      } else if (typeof target.off === 'function') {
        target.off(eventName, handler);
      } else if (typeof target.removeListener === 'function') {
        target.removeListener(eventName, handler);
      }
    };

    const resourceHandle = this.resources.retain(
      { recordId, target, eventName, handler },
      {
        id: recordId,
        kind: 'dom',
        category: 'listener',
        disposeFn: removeFn,
      }
    );

    const handle = {
      id: recordId,
      eventName,
      get disposed() {
        return removed;
      },
      remove() {
        removeFn();
        if (!resourceHandle.disposed) {
          resourceHandle.release();
        }
      },
      dispose() {
        this.remove();
      },
    };
    this._activeDomListeners.set(recordId, handle);
    return handle;
  }

  /**
   * Mounts and tracks a Three.js scene root/group (chunks, pets, ore veins, dining tables)
   * onto this session's spatial world so Step 11 world.dispose() detaches and disposes it.
   */
  registerSceneNode(node, parentScene = this._sceneRoot) {
    if (this._state === 'DISPOSING' || this._state === 'DISPOSED') {
      throw new Error(
        `Cannot register scene node on WorldSession "${this.id}" in state ${this._state}`
      );
    }
    if (this.world && typeof this.world.mountSceneNode === 'function') {
      return this.world.mountSceneNode(node, parentScene);
    }
    if (!node || typeof node !== 'object') {
      throw new TypeError('registerSceneNode requires a non-null 3D node');
    }
    node.userData = {
      ...(isPlainObject(node.userData) ? node.userData : {}),
      sessionId: this.id,
    };
    if (parentScene && typeof parentScene.add === 'function' && node.parent !== parentScene) {
      parentScene.add(node);
    }
    this.resources.retain(node, {
      kind: 'mesh',
      disposeFn: (n) => {
        if (n.parent && typeof n.parent.remove === 'function') {
          n.parent.remove(n);
        }
        disposeThreeObjectResources(n);
      },
    });
    return node;
  }

  /**
   * Borrows a reference-counted shared resource (from a parent ResourceHandle or
   * parentResources scope such as AssetCache / Title Stage textures).
   *
   * Increments the parent handle's refCount on acquire and registers a session lease
   * that decrements refCount by 1 on teardown — guaranteeing shared resources remain
   * alive while any parent or sibling scope still retains them.
   */
  retainShared(resourceOrHandle, meta = {}) {
    if (this._state === 'DISPOSING' || this._state === 'DISPOSED') {
      throw new Error(
        `Cannot retain shared resource on WorldSession "${this.id}" in state ${this._state}`
      );
    }

    let parentHandle = null;
    if (isResourceHandleLike(resourceOrHandle)) {
      if (resourceOrHandle.ownerScopeId === this.resources.id) {
        resourceOrHandle.retain();
        return resourceOrHandle;
      }
      resourceOrHandle.retain();
      parentHandle = resourceOrHandle;
    } else if (
      this._parentResources &&
      typeof this._parentResources.retain === 'function' &&
      !this._parentResources.disposed
    ) {
      parentHandle = this._parentResources.retain(resourceOrHandle, meta);
    } else {
      return this.resources.retain(resourceOrHandle, meta);
    }

    const rawValue = parentHandle.value;
    if (rawValue && typeof rawValue === 'object' && isPlainObject(rawValue.userData)) {
      rawValue.userData.sharedResource = true;
    }

    let leaseReleased = false;
    const releaseParentLease = () => {
      if (leaseReleased) return;
      leaseReleased = true;
      parentHandle.release();
    };

    const leaseToken = {
      sharedHandleId: parentHandle.id,
      ownerScopeId: parentHandle.ownerScopeId,
      sharedKey: parentHandle.sharedKey,
    };

    const leaseHandle = this.resources.retain(leaseToken, {
      id: `shared_lease_${parentHandle.id}_${NEXT_HANDLE_SEQ++}`,
      kind: parentHandle.kind ?? meta.kind ?? 'other',
      category: 'shared_lease',
      disposeFn: releaseParentLease,
    });

    return {
      get id() {
        return leaseHandle.id;
      },
      get parentHandleId() {
        return parentHandle.id;
      },
      get kind() {
        return parentHandle.kind;
      },
      get sharedKey() {
        return parentHandle.sharedKey;
      },
      get parentRefCount() {
        return parentHandle.refCount;
      },
      get disposed() {
        return leaseReleased;
      },
      get value() {
        return leaseReleased ? null : parentHandle.value;
      },
      release() {
        releaseParentLease();
        if (!leaseHandle.disposed) {
          leaseHandle.release();
        }
        return parentHandle.refCount;
      },
      dispose() {
        this.release();
      },
    };
  }

  getActiveTimerCount() {
    return this._activeTimers.size + this._activeIntervals.size;
  }

  getActiveDomListenerCount() {
    return this._activeDomListeners.size;
  }

  getMountedSceneNodeCount() {
    let count = 0;
    if (this.world && typeof this.world.getMountedNodeCount === 'function') {
      count += this.world.getMountedNodeCount();
    } else if (this._sceneRoot && Array.isArray(this._sceneRoot.children)) {
      for (const child of this._sceneRoot.children) {
        if (child && child.userData?.sessionId === this.id) {
          count += 1;
        }
      }
    }
    return count;
  }

  /**
   * Returns a structured per-category diagnostic audit of any remaining live resources
   * or handles bound to this WorldSession.
   */
  inspectLeaks() {
    const byCategory = {};
    const details = [];

    const record = (category, count, label) => {
      const safe = typeof count === 'number' && count > 0 ? Math.floor(count) : 0;
      byCategory[category] = safe;
      if (safe > 0) {
        details.push(`${category}=${safe} (${label})`);
      }
    };

    record(
      'timers',
      this._activeTimers.size + this._activeIntervals.size,
      `timeouts=${this._activeTimers.size}, intervals=${this._activeIntervals.size}`
    );
    record('domListeners', this._activeDomListeners.size, 'attached DOM/EventTarget listeners');
    record(
      'eventSubscribers',
      this.events && typeof this.events.getSubscriberCount === 'function'
        ? this.events.getSubscriberCount()
        : 0,
      'active EventBus subscriptions'
    );
    record(
      'commandHandlers',
      this.commands && typeof this.commands.getHandlerCount === 'function'
        ? this.commands.getHandlerCount()
        : 0,
      'registered CommandBus handlers'
    );

    let resLeaks = 0;
    if (this.resources && typeof this.resources.getStats === 'function') {
      const s = this.resources.getStats();
      resLeaks =
        (s?.activeHandles ?? 0) + (s?.activeCallbacks ?? 0) + (s?.activeChildScopes ?? 0);
    }
    record('resourceHandles', resLeaks, 'unreleased ResourceScope handles or child scopes');

    record('sceneNodes', this.getMountedSceneNodeCount(), 'mounted Three.js scene roots or meshes');
    record(
      'interactions',
      this.interactions && typeof this.interactions.getActiveCount === 'function'
        ? this.interactions.getActiveCount()
        : 0,
      'active or occupied interaction socket reservations'
    );
    record(
      'scheduler',
      this.scheduler && typeof this.scheduler.getActiveCount === 'function'
        ? this.scheduler.getActiveCount()
        : 0,
      'registered scheduler tick callbacks'
    );
    record(
      'workers',
      this.workers && typeof this.workers.getActiveCount === 'function'
        ? this.workers.getActiveCount()
        : 0,
      'unterminated workers'
    );
    record(
      'audio',
      this.audio && typeof this.audio.getActiveCount === 'function'
        ? this.audio.getActiveCount()
        : 0,
      'active audio sources'
    );
    record(
      'actors',
      this.actors && typeof this.actors.getActiveCount === 'function'
        ? this.actors.getActiveCount()
        : 0,
      'unreleased actor records or rigs'
    );
    record(
      'ui',
      this.ui && typeof this.ui.getActiveCount === 'function'
        ? this.ui.getActiveCount()
        : 0,
      'unclosed UI modals, bindings, or dynamic DOM nodes'
    );

    let clockLeaks = 0;
    if (this.clock) {
      if (typeof this.clock.getActivePauseReasons === 'function') {
        clockLeaks += this.clock.getActivePauseReasons().length;
      }
      if (typeof this.clock.getSubscriberCount === 'function') {
        clockLeaks += this.clock.getSubscriberCount();
      }
    }
    record('clock', clockLeaks, 'active clock pauses or time listeners');

    record(
      'network',
      this.network !== null && this.network !== undefined && this.network.state !== 'DISCONNECTED'
        ? 1
        : 0,
      'undisconnected NetworkRuntime'
    );

    record('pendingSaves', this._inFlightSaves.size, 'in-flight save transactions');

    let totalLeakedHandles = 0;
    for (const val of Object.values(byCategory)) {
      totalLeakedHandles += val;
    }

    return {
      totalLeakedHandles,
      byCategory,
      details,
    };
  }

  /**
   * Verifies that 100% of timers, intervals, DOM listeners, EventBus subscribers,
   * CommandBus handlers, ResourceScope handles, Three.js scene nodes, interactions,
   * workers, audio sources, actors, UI bindings, and clock handles have dropped to 0.
   *
   * Throws a structured SESSION_RESOURCE_LEAK error if any leak remains.
   */
  assertReleased() {
    const diagnostics = this.inspectLeaks();
    if (diagnostics.totalLeakedHandles > 0) {
      throw createSessionLeakError(this.id, diagnostics);
    }
  }

  /**
   * Executes deterministic 14-step teardown + assertReleased audit.
   * Idempotent across repeated calls.
   *
   * @param {object} [options]
   */
  dispose(options = {}) {
    return teardownWorldSession(this, options);
  }
}

export function createWorldSession(options) {
  return new WorldSession(options);
}
