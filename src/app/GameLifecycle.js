/**
 * @file src/app/GameLifecycle.js
 * Authoritative 15-State Commercial RPG Application Lifecycle Coordinator.
 *
 * Implements `GameLifecycle` and `LifecycleState` from `src/contracts/Lifecycle.d.ts`:
 *   BOOT_PRELOAD -> TITLE_SCREEN -> LOAD_VALIDATION / NEW_CAMPAIGN_SETUP
 *   -> CHARACTER_CREATION -> CAMPAIGN_CONFIRMATION -> CREATE_SAVE_TRANSACTION
 *   -> WORLD_LOADING -> INTRO_TUTORIAL -> IN_GAME
 *   <-> PAUSE_MENU / SAVE_BROWSER / SETTINGS -> SESSION_TEARDOWN -> TITLE_SCREEN / EXIT
 *
 * Ownership & Safety Invariants:
 * - GameLifecycle is the SOLE initiator of top-level state transitions.
 * - `TITLE_SCREEN`, `NEW_CAMPAIGN_SETUP`, and `CHARACTER_CREATION` own NO `WorldSession`
 *   (`activeSession === null`) and execute 0 world simulation ticks.
 * - Every async transition allocates a strictly monotonic `transitionId` and a dedicated
 *   `AbortController`. Rapid double-clicks on "New Game", mid-load "Return to Title",
 *   or concurrent transitions immediately abort superseded transitions (`{ ok: false, aborted: true }`)
 *   and guarantee at most ONE campaign and ONE initial save are created.
 * - Continue Game / Load Save failures NEVER silently fall back to starting a new campaign;
 *   they return/throw an explicit error code and remain on `TITLE_SCREEN` or `SAVE_BROWSER`.
 * - Zero Unicode emoji and zero spaced middle-dot characters.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateSaveEnvelope,
  validateWorldSession,
} from '../contracts/validators.js';
import { CampaignFactory, CampaignValidationError } from './CampaignFactory.js';

export const LIFECYCLE_STATE_IDS = Object.freeze([
  'BOOT_PRELOAD',
  'TITLE_SCREEN',
  'LOAD_VALIDATION',
  'NEW_CAMPAIGN_SETUP',
  'CHARACTER_CREATION',
  'CAMPAIGN_CONFIRMATION',
  'CREATE_SAVE_TRANSACTION',
  'WORLD_LOADING',
  'INTRO_TUTORIAL',
  'IN_GAME',
  'PAUSE_MENU',
  'SAVE_BROWSER',
  'SETTINGS',
  'SESSION_TEARDOWN',
  'EXIT',
]);

/**
 * States in which `activeSession` MUST strictly be `null` and 0 world ticks may run.
 */
export const SESSIONLESS_STATES = Object.freeze([
  'BOOT_PRELOAD',
  'TITLE_SCREEN',
  'NEW_CAMPAIGN_SETUP',
  'CHARACTER_CREATION',
  'CAMPAIGN_CONFIRMATION',
  'EXIT',
]);

/**
 * Canonical 15-state directed transition graph.
 * Notice:
 * - `TITLE_SCREEN` cannot jump directly to `IN_GAME` or `WORLD_LOADING`.
 * - `LOAD_VALIDATION` has ZERO edges to `NEW_CAMPAIGN_SETUP`, `CHARACTER_CREATION`,
 *   or `CREATE_SAVE_TRANSACTION` (structural guarantee against load-failure -> new-game fallback).
 */
export const CANONICAL_TRANSITION_GRAPH = Object.freeze({
  BOOT_PRELOAD: Object.freeze(['TITLE_SCREEN', 'EXIT']),
  TITLE_SCREEN: Object.freeze([
    'LOAD_VALIDATION',
    'NEW_CAMPAIGN_SETUP',
    'SAVE_BROWSER',
    'SETTINGS',
    'EXIT',
  ]),
  LOAD_VALIDATION: Object.freeze([
    'WORLD_LOADING',
    'TITLE_SCREEN',
    'SAVE_BROWSER',
    'SESSION_TEARDOWN',
  ]),
  NEW_CAMPAIGN_SETUP: Object.freeze(['CHARACTER_CREATION', 'TITLE_SCREEN']),
  CHARACTER_CREATION: Object.freeze([
    'CAMPAIGN_CONFIRMATION',
    'NEW_CAMPAIGN_SETUP',
    'TITLE_SCREEN',
  ]),
  CAMPAIGN_CONFIRMATION: Object.freeze([
    'CREATE_SAVE_TRANSACTION',
    'CHARACTER_CREATION',
    'NEW_CAMPAIGN_SETUP',
    'TITLE_SCREEN',
  ]),
  CREATE_SAVE_TRANSACTION: Object.freeze([
    'WORLD_LOADING',
    'CAMPAIGN_CONFIRMATION',
    'CHARACTER_CREATION',
    'TITLE_SCREEN',
  ]),
  WORLD_LOADING: Object.freeze([
    'INTRO_TUTORIAL',
    'IN_GAME',
    'SESSION_TEARDOWN',
    'TITLE_SCREEN',
    'SAVE_BROWSER',
  ]),
  INTRO_TUTORIAL: Object.freeze(['IN_GAME', 'PAUSE_MENU', 'SESSION_TEARDOWN']),
  IN_GAME: Object.freeze([
    'PAUSE_MENU',
    'SAVE_BROWSER',
    'SETTINGS',
    'SESSION_TEARDOWN',
  ]),
  PAUSE_MENU: Object.freeze([
    'IN_GAME',
    'INTRO_TUTORIAL',
    'SAVE_BROWSER',
    'SETTINGS',
    'SESSION_TEARDOWN',
  ]),
  SAVE_BROWSER: Object.freeze([
    'LOAD_VALIDATION',
    'TITLE_SCREEN',
    'PAUSE_MENU',
    'IN_GAME',
    'SESSION_TEARDOWN',
  ]),
  SETTINGS: Object.freeze(['TITLE_SCREEN', 'PAUSE_MENU', 'IN_GAME']),
  SESSION_TEARDOWN: Object.freeze([
    'TITLE_SCREEN',
    'LOAD_VALIDATION',
    'WORLD_LOADING',
    'EXIT',
  ]),
  EXIT: Object.freeze([]),
});

export class LifecycleOperationError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'LifecycleOperationError';
    this.ok = false;
    this.code = code;
    this.aborted = Boolean(details.aborted);
    this.errors = Array.isArray(details.errors) ? details.errors : [];
    this.currentState = details.currentState || null;
    this.transitionId = details.transitionId || null;
  }
}

function createDefaultLifecycleStateHandler(stateId, customHooks = {}) {
  const allowedTargets = CANONICAL_TRANSITION_GRAPH[stateId] || [];
  return {
    id: stateId,
    async enter(context) {
      if (typeof customHooks.onEnter === 'function') {
        await customHooks.onEnter(context);
      }
    },
    async exit() {
      if (typeof customHooks.onExit === 'function') {
        await customHooks.onExit();
      }
    },
    canTransitionTo(next) {
      if (typeof customHooks.canTransitionTo === 'function') {
        return Boolean(customHooks.canTransitionTo(next, allowedTargets));
      }
      return allowedTargets.includes(next);
    },
  };
}

/**
 * Lightweight in-memory fallback SaveSlotManager used ONLY when no external
 * `saveManager` is injected (for standalone unit verification). Starts empty
 * so `continueCampaign()` on an empty profile properly fails with `NO_VALID_SAVE_FOUND`.
 */
function createInMemoryFallbackSaveManager() {
  const slots = new Map();
  return {
    async save(envelope) {
      const check = validateSaveEnvelope(envelope);
      if (!check.ok) {
        return {
          ok: false,
          code: 'VALIDATION_FAILED',
          recoverable: false,
          message: `SaveEnvelope invalid: ${check.errors.map((e) => e.code).join(', ')}`,
          slotId: envelope?.slotId,
        };
      }
      const stored = structuredClone(envelope);
      slots.set(stored.slotId, stored);
      return {
        ok: true,
        slotId: stored.slotId,
        campaignId: stored.campaignId,
        revision: stored.revision,
        checksum: stored.checksum,
        storageBackend: 'memory',
        nativePath: null,
      };
    },
    async load(slotId) {
      if (!slots.has(slotId)) {
        return {
          ok: false,
          code: 'SLOT_NOT_FOUND',
          recoverable: true,
          message: `Save slot "${slotId}" does not exist`,
          slotId,
        };
      }
      return {
        ok: true,
        envelope: structuredClone(slots.get(slotId)),
      };
    },
    async listSummaries(campaignId) {
      const list = [];
      for (const env of slots.values()) {
        if (campaignId && env.campaignId !== campaignId) continue;
        list.push({
          slotId: env.slotId,
          slotLabel: env.slotId,
          slotKind: env.slotId.startsWith('initial') ? 'initial' : 'manual',
          exists: true,
          corrupted: false,
          campaignId: env.campaignId,
          schemaVersion: env.schemaVersion,
          revision: env.revision,
          savedAtUtc: env.savedAtUtc,
          heroName: env.character.name,
          heroRaceId: env.character.raceId,
          heroClassId: env.character.classId,
          originId: env.character.originId,
          level: env.character.level,
          difficultyId: env.world.difficultyId || 'balanced',
          regionId: env.world.regionId,
          regionName: env.world.regionName || env.world.regionId,
          dayCount: env.clock.epochDay,
          playTimeSeconds: 0,
          goldGp: env.character.goldGp,
          worldSeed: env.world.seed,
          partySize: 1 + (Array.isArray(env.party) ? env.party.length : 0),
          storageBackend: 'memory',
          checksumVerified: true,
        });
      }
      list.sort((a, b) => String(b.savedAtUtc).localeCompare(String(a.savedAtUtc)));
      return list;
    },
    async getMostRecentValidSummary() {
      const list = await this.listSummaries();
      return list.length > 0 ? list[0] : null;
    },
    verifyIntegrity(envelope) {
      const check = validateSaveEnvelope(envelope);
      return {
        validJson: true,
        hasChecksum: Boolean(envelope?.checksum),
        checksumVerified: check.ok,
        crc32Verified: check.ok,
        tamperDetected: !check.ok,
        expectedChecksum: envelope?.checksum || null,
        providedChecksum: envelope?.checksum || null,
      };
    },
  };
}

let _defaultSessionSeq = 0;

/**
 * Contract-compliant default `WorldSession` constructor (`validateWorldSession(s).ok === true`)
 * used when an external `sessionFactory` (WP-02-06) has not been injected.
 */
function createDefaultContractWorldSession({ campaignId, character, clock, seed }) {
  _defaultSessionSeq += 1;
  const sessionId = `session_v20_${String(_defaultSessionSeq).padStart(4, '0')}`;
  const abortController = new AbortController();
  const retainedHandles = new Set();
  const disposeCallbacks = [];
  let state = 'ACTIVE';
  let clockState = structuredClone(clock);
  let pauseTokens = 0;
  let playerRecord = structuredClone(character);
  let worldDisposed = false;
  let clockDisposed = false;
  let actorsDisposed = false;

  const resources = {
    retain(handle) {
      if (state !== 'DISPOSED' && handle) {
        retainedHandles.add(handle);
      }
      return handle;
    },
    release(handle) {
      if (retainedHandles.delete(handle) && typeof handle?.dispose === 'function') {
        handle.dispose();
      }
    },
    onDispose(cb) {
      if (typeof cb === 'function') disposeCallbacks.push(cb);
    },
    dispose() {
      const count = retainedHandles.size;
      for (const h of retainedHandles) {
        if (typeof h?.dispose === 'function') h.dispose();
      }
      retainedHandles.clear();
      while (disposeCallbacks.length > 0) {
        const fn = disposeCallbacks.pop();
        fn();
      }
      return count;
    },
  };

  const world = {
    seed,
    querySupport(x, z) {
      return { walkable: true, groundY: 0, floorId: 0, x, z };
    },
    dispose() {
      worldDisposed = true;
    },
  };

  const sessionClock = {
    getState() {
      return structuredClone(clockState);
    },
    acquirePause() {
      pauseTokens += 1;
      let released = false;
      return () => {
        if (!released) {
          released = true;
          pauseTokens = Math.max(0, pauseTokens - 1);
        }
      };
    },
    tick(dtSec = 0.016) {
      if (state !== 'ACTIVE' || pauseTokens > 0 || clockDisposed) return false;
      clockState.totalGameSeconds += Math.max(0, Number(dtSec) || 0) * clockState.baseRate;
      return true;
    },
    dispose() {
      clockDisposed = true;
    },
  };

  const actors = {
    getPlayerRecord() {
      return actorsDisposed || !playerRecord ? null : structuredClone(playerRecord);
    },
    getActor(actorId) {
      if (actorsDisposed || !playerRecord) return null;
      return actorId === playerRecord.id ? structuredClone(playerRecord) : null;
    },
    getActiveCount() {
      return actorsDisposed || !playerRecord ? 0 : 1;
    },
    dispose() {
      actorsDisposed = true;
      playerRecord = null;
    },
  };

  const session = {
    contractVersion: CONTRACT_VERSION,
    id: sessionId,
    campaignId,
    get state() {
      return state;
    },
    units: {
      length: CANONICAL_UNITS.length,
      time: CANONICAL_UNITS.time,
      angle: CANONICAL_UNITS.angle,
      currency: CANONICAL_UNITS.currency,
    },
    coordinates: {
      up: CANONICAL_COORDINATES.up,
      characterForward: CANONICAL_COORDINATES.characterForward,
      actorOrigin: CANONICAL_COORDINATES.actorOrigin,
    },
    abortController,
    resources,
    world,
    clock: sessionClock,
    actors,
    network: null,
    freeze() {
      if (state === 'ACTIVE' || state === 'INITIALIZING') {
        state = 'FROZEN';
      }
    },
    async pendingSaveBarrier() {},
    assertReleased() {
      if (
        state !== 'DISPOSED' ||
        !abortController.signal.aborted ||
        retainedHandles.size > 0 ||
        !worldDisposed ||
        !clockDisposed ||
        !actorsDisposed
      ) {
        throw new Error(`WorldSession "${sessionId}" leaked active handles after teardown`);
      }
    },
    async dispose() {
      if (state === 'DISPOSED') {
        return {
          sessionId,
          releasedResources: 0,
          cancelledInteractions: 0,
          pendingSavesFlushed: 0,
          leakedHandles: 0,
          durationMs: 0,
        };
      }
      const t0 = Date.now();
      this.freeze();
      state = 'DISPOSING';
      abortController.abort('WORLD_SESSION_DISPOSE');
      await this.pendingSaveBarrier();
      actors.dispose();
      world.dispose();
      const releasedResources = resources.dispose();
      sessionClock.dispose();
      state = 'DISPOSED';
      this.assertReleased();
      return {
        sessionId,
        releasedResources,
        cancelledInteractions: 0,
        pendingSavesFlushed: 0,
        leakedHandles: 0,
        durationMs: Math.max(0, Date.now() - t0),
      };
    },
  };

  return session;
}

function classifyEnvelopeErrors(errors = []) {
  for (const err of errors) {
    if (err.code === 'FUTURE_SCHEMA_VERSION') return 'FUTURE_SCHEMA_VERSION';
    if (err.code === 'UNMIGRATED_SAVE_VERSION') return 'UNSUPPORTED_SAVE_VERSION';
    if (err.code === 'INVALID_CHECKSUM' || err.code === 'INVALID_CRC32') return 'CHECKSUM_MISMATCH';
  }
  return 'VALIDATION_FAILED';
}

/**
 * Singleton / coordinator implementing `GameLifecycle` (`src/contracts/Lifecycle.d.ts`).
 */
export class GameLifecycle {
  constructor(options = {}) {
    const initialState = options.initialState || 'BOOT_PRELOAD';
    if (!LIFECYCLE_STATE_IDS.includes(initialState)) {
      throw new Error(`Invalid initialState "${initialState}"`);
    }

    this._states = new Map();
    for (const id of LIFECYCLE_STATE_IDS) {
      this._states.set(id, createDefaultLifecycleStateHandler(id, options.stateHooks?.[id]));
    }

    this._currentState = initialState;
    this._activeSession = null;
    this._activeTransitionId = null;
    this._activeOperation = null;
    this._campaignCommitLocked = false;
    this._activeSaveBarrier = null;
    this._transitionCounter = 0;
    this._simulationTickCount = 0;
    this._disposed = false;

    this._saveManager = options.saveManager || createInMemoryFallbackSaveManager();
    this._hasInjectedSaveManager = Boolean(options.saveManager);
    this._sessionFactory =
      typeof options.sessionFactory === 'function'
        ? options.sessionFactory
        : async ({ campaign, envelope }) => {
            const character = campaign?.character || envelope?.character;
            const clock = campaign?.clock || envelope?.clock;
            const campaignId = campaign?.campaignId || envelope?.campaignId;
            const seed = campaign?.seed || envelope?.world?.seed || 'CINDER-DEFAULT';
            return createDefaultContractWorldSession({
              campaignId,
              character,
              clock,
              seed,
            });
          };
    this._teardownHandler =
      typeof options.teardownHandler === 'function' ? options.teardownHandler : null;
    this._stopAtIntroTutorial = Boolean(options.stopAtIntroTutorial);

    this._stateListeners = new Set();
  }

  get currentState() {
    return this._currentState;
  }

  get activeSession() {
    return this._activeSession;
  }

  get activeTransitionId() {
    return this._activeTransitionId;
  }

  get simulationTickCount() {
    return this._simulationTickCount;
  }

  get isSimulationActive() {
    return (
      !this._disposed &&
      this._activeSession !== null &&
      this._activeSession.state === 'ACTIVE' &&
      (this._currentState === 'IN_GAME' || this._currentState === 'INTRO_TUTORIAL')
    );
  }

  /**
   * Executes a simulation tick ONLY in `INTRO_TUTORIAL` or `IN_GAME` with an `ACTIVE` session.
   * Guaranteed to execute 0 ticks in `TITLE_SCREEN`, `CHARACTER_CREATION`, `PAUSE_MENU`, etc.
   */
  tickSimulation(dtSeconds = 0.016) {
    if (!this.isSimulationActive) {
      return false;
    }
    if (typeof this._activeSession.clock?.tick === 'function') {
      this._activeSession.clock.tick(dtSeconds);
    }
    this._simulationTickCount += 1;
    return true;
  }

  registerState(state) {
    if (
      !state ||
      typeof state !== 'object' ||
      !LIFECYCLE_STATE_IDS.includes(state.id) ||
      typeof state.enter !== 'function' ||
      typeof state.exit !== 'function' ||
      typeof state.canTransitionTo !== 'function'
    ) {
      throw new TypeError(
        'GameLifecycle.registerState requires a valid LifecycleState { id, enter, exit, canTransitionTo }'
      );
    }
    this._states.set(state.id, state);
  }

  onStateChange(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('GameLifecycle.onStateChange requires a function listener');
    }
    this._stateListeners.add(listener);
    return () => {
      this._stateListeners.delete(listener);
    };
  }

  _notifyStateChange(next, prev) {
    for (const listener of this._stateListeners) {
      listener(next, prev);
    }
  }

  _nextTransitionToken(parentAbortController = null) {
    this._transitionCounter += 1;
    const transitionId = `tx_${String(this._transitionCounter).padStart(6, '0')}`;
    const abortController = parentAbortController || new AbortController();
    return { transitionId, abortController };
  }

  _beginOperation(kind) {
    if (this._activeOperation && !this._activeOperation.abortController.signal.aborted) {
      this._activeOperation.abortController.abort(`SUPERSEDED_BY_${kind}`);
    }
    const { transitionId, abortController } = this._nextTransitionToken();
    const op = {
      kind,
      transitionId,
      abortController,
      startedAtState: this._currentState,
    };
    this._activeOperation = op;
    this._activeTransitionId = transitionId;
    return op;
  }

  async _teardownSessionInstance(session) {
    if (!session) return null;
    if (this._teardownHandler) {
      return await this._teardownHandler(session);
    }
    if (typeof session.freeze === 'function') {
      session.freeze();
    }
    if (session.abortController && !session.abortController.signal.aborted) {
      session.abortController.abort('SESSION_TEARDOWN');
    }
    if (typeof session.pendingSaveBarrier === 'function') {
      await session.pendingSaveBarrier();
    }
    const report = typeof session.dispose === 'function' ? await session.dispose() : null;
    if (typeof session.assertReleased === 'function') {
      session.assertReleased();
    }
    return report;
  }

  /**
   * Core single-edge transition engine. When `parentOp` is supplied, binds to `parentOp.abortController`
   * while still allocating a strictly monotonic `transitionId` for each state edge.
   */
  async _executeEdgeTransition(next, payload = undefined, parentOp = null) {
    const fromState = this._currentState;

    if (this._disposed && next !== 'EXIT') {
      const { transitionId } = this._nextTransitionToken();
      return {
        ok: false,
        transitionId,
        fromState,
        toState: next,
        aborted: false,
        code: 'LIFECYCLE_DISPOSED',
        message: 'GameLifecycle has already been disposed',
      };
    }

    if (!LIFECYCLE_STATE_IDS.includes(next)) {
      const { transitionId } = this._nextTransitionToken();
      return {
        ok: false,
        transitionId,
        fromState,
        toState: next,
        aborted: false,
        code: 'UNKNOWN_STATE',
        message: `Unknown LifecycleStateId "${String(next)}"`,
      };
    }

    const currentHandler = this._states.get(fromState);
    const nextHandler = this._states.get(next);

    if (fromState === next) {
      if (!parentOp && this._activeOperation && !this._activeOperation.abortController.signal.aborted) {
        this._activeOperation.abortController.abort(`CANCELLED_STAY_AT_${next}`);
        this._activeOperation = null;
        this._activeTransitionId = null;
      }
      const { transitionId } = this._nextTransitionToken(parentOp?.abortController || null);
      return {
        ok: true,
        transitionId,
        fromState,
        toState: next,
      };
    }

    if (!currentHandler.canTransitionTo(next)) {
      const { transitionId } = this._nextTransitionToken(parentOp?.abortController || null);
      return {
        ok: false,
        transitionId,
        fromState,
        toState: next,
        aborted: false,
        code: 'INVALID_STATE_TRANSITION',
        message: `Transition from "${fromState}" to "${next}" is forbidden by the RPG lifecycle graph`,
      };
    }

    // Enforce sessionless states invariant: cannot enter TITLE_SCREEN / CHARACTER_CREATION with a live session
    if (SESSIONLESS_STATES.includes(next) && this._activeSession !== null) {
      const { transitionId } = this._nextTransitionToken(parentOp?.abortController || null);
      return {
        ok: false,
        transitionId,
        fromState,
        toState: next,
        aborted: false,
        code: 'ACTIVE_SESSION_MUST_TEARDOWN_FIRST',
        message: `Cannot enter sessionless state "${next}" while an active WorldSession exists; transition through SESSION_TEARDOWN first`,
      };
    }

    let op = parentOp;
    let ownsOperation = false;
    let transitionId;
    let abortController;

    if (op) {
      const tok = this._nextTransitionToken(op.abortController);
      transitionId = tok.transitionId;
      abortController = op.abortController;
      this._activeTransitionId = transitionId;
    } else {
      op = this._beginOperation(`EDGE_${fromState}_TO_${next}`);
      ownsOperation = true;
      transitionId = op.transitionId;
      abortController = op.abortController;
    }

    const isAborted = () =>
      abortController.signal.aborted || this._activeOperation !== op;

    try {
      // Yield one microtask boundary so synchronous double-clicks supersede cleanly before side effects
      await Promise.resolve();
      if (isAborted()) {
        return {
          ok: false,
          transitionId,
          fromState,
          toState: next,
          aborted: true,
          code: 'TRANSITION_ABORTED',
          message: `Transition "${fromState} -> ${next}" was superseded`,
        };
      }

      await currentHandler.exit();
      if (isAborted()) {
        return {
          ok: false,
          transitionId,
          fromState,
          toState: next,
          aborted: true,
          code: 'TRANSITION_ABORTED',
          message: `Transition "${fromState} -> ${next}" aborted after exit`,
        };
      }

      const context = Object.freeze({
        transitionId,
        fromState,
        toState: next,
        signal: abortController.signal,
        payload,
      });

      await nextHandler.enter(context);
      if (isAborted()) {
        return {
          ok: false,
          transitionId,
          fromState,
          toState: next,
          aborted: true,
          code: 'TRANSITION_ABORTED',
          message: `Transition "${fromState} -> ${next}" aborted during enter`,
        };
      }

      this._currentState = next;
      if (SESSIONLESS_STATES.includes(next)) {
        this._activeSession = null;
      }
      this._notifyStateChange(next, fromState);

      return {
        ok: true,
        transitionId,
        fromState,
        toState: next,
      };
    } catch (err) {
      if (isAborted() || err?.name === 'AbortError') {
        return {
          ok: false,
          transitionId,
          fromState,
          toState: next,
          aborted: true,
          code: 'TRANSITION_ABORTED',
          message: err?.message || `Transition "${fromState} -> ${next}" aborted`,
        };
      }
      return {
        ok: false,
        transitionId,
        fromState,
        toState: next,
        aborted: false,
        code: err?.code || 'STATE_TRANSITION_ERROR',
        message: err?.message || String(err),
      };
    } finally {
      if (ownsOperation && this._activeOperation === op) {
        this._activeOperation = null;
        this._activeTransitionId = null;
      }
    }
  }

  /**
   * Public single-edge state transition (`Lifecycle.d.ts`).
   */
  async transitionTo(next, payload = undefined) {
    return this._executeEdgeTransition(next, payload, null);
  }

  /**
   * Launches a new campaign from a validated `CampaignDraft`.
   *
   * Guarantees:
   * 1. Pre-validates `draft` via `CampaignFactory.create(draft)` BEFORE mutating storage or sessions;
   *    missing/invalid fields throw `CampaignValidationError` (zero silent fallback).
   * 2. Rapid double-clicks / concurrent calls supersede pre-commit transitions via `AbortController`
   *    (and guard in-flight commit barriers) so at most ONE campaign and ONE initial save are created.
   * 3. Steps strictly through canonical states:
   *    `[SESSION_TEARDOWN -> TITLE_SCREEN ->] [NEW_CAMPAIGN_SETUP ->] [CHARACTER_CREATION ->]
   *     CAMPAIGN_CONFIRMATION -> CREATE_SAVE_TRANSACTION -> WORLD_LOADING -> INTRO_TUTORIAL -> IN_GAME`.
   */
  async startNewCampaign(draft, options = {}) {
    // Guard delayed duplicate double-clicks arriving while an atomic save/world commit is already locked
    if (this._campaignCommitLocked && !options.forceSupersedeCommit) {
      const { transitionId, abortController } = this._nextTransitionToken();
      abortController.abort('DUPLICATE_CAMPAIGN_CREATE_IN_FLIGHT');
      return {
        ok: false,
        aborted: true,
        transitionId,
        fromState: this._currentState,
        toState: 'IN_GAME',
        code: 'DUPLICATE_CAMPAIGN_CREATE_ABORTED',
        message: 'A campaign creation commit is already in progress; duplicate request aborted',
        session: null,
        saveResult: null,
      };
    }

    // 1. Pure synchronous schema & character validation (throws CampaignValidationError on invalid draft)
    const draftPayload = typeof draft?.getSnapshot === 'function' ? draft.getSnapshot() : draft;
    const campaign = CampaignFactory.create(draftPayload, {
      slotId: options.slotId || 'initial_0',
      campaignId: options.campaignId,
      characterOptions: options.characterOptions,
    });

    // 2. Allocate dedicated operation + AbortController (immediately aborts any prior pre-commit click!)
    const op = this._beginOperation('START_NEW_CAMPAIGN');
    const originState = this._currentState;
    const isAborted = () =>
      op.abortController.signal.aborted || this._activeOperation !== op;

    const makeAbortedResult = (stageState = 'IN_GAME') => ({
      ok: false,
      aborted: true,
      transitionId: op.transitionId,
      fromState: originState,
      toState: stageState,
      code: 'TRANSITION_ABORTED',
      message: 'startNewCampaign was superseded or aborted before completion',
      session: null,
      saveResult: null,
    });

    try {
      if (this._currentState === 'BOOT_PRELOAD') {
        const bootRes = await this._executeEdgeTransition('TITLE_SCREEN', undefined, op);
        if (!bootRes.ok) return bootRes.aborted ? makeAbortedResult('TITLE_SCREEN') : bootRes;
      }

      // If starting a new campaign while an older session exists, tear it down cleanly first
      if (
        this._activeSession !== null ||
        ['IN_GAME', 'PAUSE_MENU', 'INTRO_TUTORIAL', 'SAVE_BROWSER'].includes(this._currentState)
      ) {
        if (this._activeSession !== null || this._currentState !== 'TITLE_SCREEN') {
          if (this._currentState !== 'SESSION_TEARDOWN') {
            const tdEnter = await this._executeEdgeTransition('SESSION_TEARDOWN', undefined, op);
            if (!tdEnter.ok) return tdEnter.aborted ? makeAbortedResult('SESSION_TEARDOWN') : tdEnter;
          }
          if (this._activeSession) {
            const old = this._activeSession;
            this._activeSession = null;
            await this._teardownSessionInstance(old);
          }
          const toTitle = await this._executeEdgeTransition('TITLE_SCREEN', undefined, op);
          if (!toTitle.ok) return toTitle.aborted ? makeAbortedResult('TITLE_SCREEN') : toTitle;
        }
      }

      // Walk pre-commit setup states cleanly
      const preCommitChain = [];
      if (this._currentState === 'TITLE_SCREEN') {
        preCommitChain.push('NEW_CAMPAIGN_SETUP', 'CHARACTER_CREATION', 'CAMPAIGN_CONFIRMATION');
      } else if (this._currentState === 'NEW_CAMPAIGN_SETUP') {
        preCommitChain.push('CHARACTER_CREATION', 'CAMPAIGN_CONFIRMATION');
      } else if (this._currentState === 'CHARACTER_CREATION') {
        preCommitChain.push('CAMPAIGN_CONFIRMATION');
      } else if (this._currentState !== 'CAMPAIGN_CONFIRMATION') {
        throw new LifecycleOperationError(
          'INVALID_START_STATE',
          `Cannot start new campaign from state "${this._currentState}"`,
          { currentState: this._currentState, transitionId: op.transitionId }
        );
      }

      for (const stepState of preCommitChain) {
        const res = await this._executeEdgeTransition(stepState, { campaignId: campaign.campaignId }, op);
        if (!res.ok) {
          if (res.aborted || isAborted()) return makeAbortedResult(stepState);
          throw new LifecycleOperationError(res.code || 'PRE_COMMIT_TRANSITION_FAILED', res.message, {
            currentState: this._currentState,
            transitionId: res.transitionId,
          });
        }
      }

      // Final pre-commit abort check BEFORE entering CREATE_SAVE_TRANSACTION
      await Promise.resolve();
      if (isAborted()) {
        return makeAbortedResult('CREATE_SAVE_TRANSACTION');
      }

      // Lock atomic commit barrier so delayed duplicate clicks cannot write a second initial save
      this._campaignCommitLocked = true;

      const saveStateRes = await this._executeEdgeTransition(
        'CREATE_SAVE_TRANSACTION',
        { campaignId: campaign.campaignId, slotId: campaign.initialSaveEnvelope.slotId },
        op
      );
      if (!saveStateRes.ok) {
        if (saveStateRes.aborted || isAborted()) return makeAbortedResult('CREATE_SAVE_TRANSACTION');
        throw new LifecycleOperationError(
          saveStateRes.code || 'SAVE_TRANSACTION_ENTER_FAILED',
          saveStateRes.message,
          { currentState: this._currentState, transitionId: saveStateRes.transitionId }
        );
      }

      // Save write transaction is independent and never aborted mid-write (Save.d.ts invariant)
      const savePromise = Promise.resolve(
        this._saveManager.save(campaign.initialSaveEnvelope, op.transitionId)
      );
      this._activeSaveBarrier = savePromise;
      let saveResult;
      try {
        saveResult = await savePromise;
      } finally {
        if (this._activeSaveBarrier === savePromise) {
          this._activeSaveBarrier = null;
        }
      }

      if (isAborted()) {
        return makeAbortedResult('WORLD_LOADING');
      }

      if (!saveResult || saveResult.ok !== true) {
        await this._executeEdgeTransition('CAMPAIGN_CONFIRMATION', { saveFailed: true }, op);
        throw new LifecycleOperationError(
          saveResult?.code || 'INITIAL_SAVE_FAILED',
          saveResult?.message || 'Failed to persist initial campaign save slot',
          { currentState: this._currentState, transitionId: op.transitionId }
        );
      }

      // 3. Transition to WORLD_LOADING and construct WorldSession
      const loadStateRes = await this._executeEdgeTransition(
        'WORLD_LOADING',
        { campaignId: campaign.campaignId, seed: campaign.seed },
        op
      );
      if (!loadStateRes.ok) {
        if (loadStateRes.aborted || isAborted()) return makeAbortedResult('WORLD_LOADING');
        throw new LifecycleOperationError(
          loadStateRes.code || 'WORLD_LOADING_ENTER_FAILED',
          loadStateRes.message,
          { currentState: this._currentState, transitionId: loadStateRes.transitionId }
        );
      }

      const createdSession = await this._sessionFactory({
        mode: 'new',
        campaign,
        envelope: campaign.initialSaveEnvelope,
        signal: op.abortController.signal,
      });

      if (isAborted()) {
        if (createdSession) {
          await this._teardownSessionInstance(createdSession);
        }
        return makeAbortedResult('INTRO_TUTORIAL');
      }

      const sessionValidation = validateWorldSession(createdSession);
      if (!sessionValidation.ok) {
        if (createdSession) {
          await this._teardownSessionInstance(createdSession);
        }
        await this._executeEdgeTransition('TITLE_SCREEN', { sessionInvalid: true }, op);
        throw new LifecycleOperationError(
          'INVALID_WORLD_SESSION',
          `sessionFactory returned invalid WorldSession: ${sessionValidation.errors.map((e) => e.code).join(', ')}`,
          {
            errors: sessionValidation.errors,
            currentState: this._currentState,
            transitionId: op.transitionId,
          }
        );
      }

      this._activeSession = createdSession;

      // 4. Enter INTRO_TUTORIAL and (unless stopAtIntroTutorial is requested) IN_GAME
      const introRes = await this._executeEdgeTransition(
        'INTRO_TUTORIAL',
        { campaignId: campaign.campaignId },
        op
      );
      if (!introRes.ok) {
        const partial = this._activeSession;
        this._activeSession = null;
        await this._teardownSessionInstance(partial);
        return introRes.aborted ? makeAbortedResult('INTRO_TUTORIAL') : introRes;
      }

      const pauseAtIntro =
        options.stopAtIntroTutorial !== undefined
          ? Boolean(options.stopAtIntroTutorial)
          : this._stopAtIntroTutorial;

      if (!pauseAtIntro) {
        const inGameRes = await this._executeEdgeTransition(
          'IN_GAME',
          { campaignId: campaign.campaignId },
          op
        );
        if (!inGameRes.ok) {
          const partial = this._activeSession;
          this._activeSession = null;
          await this._teardownSessionInstance(partial);
          return inGameRes.aborted ? makeAbortedResult('IN_GAME') : inGameRes;
        }
      }

      return {
        ok: true,
        aborted: false,
        transitionId: op.transitionId,
        session: createdSession,
        saveResult,
        campaign,
      };
    } finally {
      this._campaignCommitLocked = false;
      if (this._activeOperation === op) {
        this._activeOperation = null;
        this._activeTransitionId = null;
      }
    }
  }

  /**
   * Continue most recent valid campaign from `TITLE_SCREEN`.
   *
   * IRON RULE: On missing save, storage error, checksum mismatch, corrupted JSON,
   * future schema version, or session hydration error, NEVER falls back to starting
   * a new game — always returns `{ ok: false, code, ... }` and stays on `TITLE_SCREEN`.
   */
  async continueCampaign() {
    if (this._currentState === 'BOOT_PRELOAD') {
      const bootRes = await this.transitionTo('TITLE_SCREEN');
      if (!bootRes.ok) return bootRes;
    }

    const recoveryState = this._currentState === 'SAVE_BROWSER' ? 'SAVE_BROWSER' : 'TITLE_SCREEN';
    const op = this._beginOperation('CONTINUE_CAMPAIGN');
    const isAborted = () =>
      op.abortController.signal.aborted || this._activeOperation !== op;

    try {
      const valEnter = await this._executeEdgeTransition(
        'LOAD_VALIDATION',
        { source: 'continue' },
        op
      );
      if (!valEnter.ok) {
        return {
          ok: false,
          aborted: Boolean(valEnter.aborted),
          transitionId: op.transitionId,
          code: valEnter.code || 'LOAD_VALIDATION_ENTER_FAILED',
          message: valEnter.message,
          currentState: this._currentState,
        };
      }

      if (!this._saveManager || typeof this._saveManager.getMostRecentValidSummary !== 'function') {
        await this._executeEdgeTransition(recoveryState, { loadFailed: true }, op);
        return {
          ok: false,
          aborted: false,
          transitionId: op.transitionId,
          code: 'STORAGE_UNAVAILABLE',
          message: 'SaveSlotManager is unavailable',
          currentState: this._currentState,
        };
      }

      let recentSummary;
      try {
        recentSummary = await this._saveManager.getMostRecentValidSummary();
      } catch (err) {
        if (!isAborted()) {
          await this._executeEdgeTransition(recoveryState, { loadFailed: true }, op);
        }
        return {
          ok: false,
          aborted: isAborted(),
          transitionId: op.transitionId,
          code: isAborted() ? 'TRANSITION_ABORTED' : (err?.code || 'STORAGE_UNAVAILABLE'),
          message: err?.message || 'Failed to query recent save summary',
          currentState: this._currentState,
        };
      }

      if (isAborted()) {
        return {
          ok: false,
          aborted: true,
          transitionId: op.transitionId,
          code: 'TRANSITION_ABORTED',
          message: 'continueCampaign aborted during summary discovery',
          currentState: this._currentState,
        };
      }

      if (!recentSummary || !recentSummary.slotId || recentSummary.exists === false || recentSummary.corrupted) {
        await this._executeEdgeTransition(recoveryState, { noValidSave: true }, op);
        return {
          ok: false,
          aborted: false,
          transitionId: op.transitionId,
          code: recentSummary?.corrupted ? 'CHECKSUM_MISMATCH' : 'SLOT_NOT_FOUND',
          message: recentSummary?.corrupted
            ? 'Most recent save slot failed integrity check'
            : 'No valid save slot available to continue',
          currentState: this._currentState,
        };
      }

      return await this._loadSlotWithinOperation(
        recentSummary.slotId,
        recentSummary.campaignId || undefined,
        recoveryState,
        op
      );
    } finally {
      if (this._activeOperation === op) {
        this._activeOperation = null;
        this._activeTransitionId = null;
      }
    }
  }

  /**
   * Loads a specific save slot from `TITLE_SCREEN` or `SAVE_BROWSER`.
   * On failure, returns `{ ok: false, code, ... }` and stays on `TITLE_SCREEN` or `SAVE_BROWSER`
   * (NEVER falls back to creating a new campaign).
   */
  async loadCampaignFromSlot(slotId, options = {}) {
    const recoveryState =
      this._currentState === 'SAVE_BROWSER' ? 'SAVE_BROWSER' : 'TITLE_SCREEN';
    const op = this._beginOperation(`LOAD_SLOT_${String(slotId)}`);

    try {
      if (!slotId || typeof slotId !== 'string' || !slotId.trim()) {
        return {
          ok: false,
          aborted: false,
          transitionId: op.transitionId,
          code: 'INVALID_SLOT_ID',
          message: 'A non-empty slotId is required to load a save',
          currentState: this._currentState,
        };
      }

      if (this._currentState !== 'LOAD_VALIDATION') {
        const enterRes = await this._executeEdgeTransition(
          'LOAD_VALIDATION',
          { slotId },
          op
        );
        if (!enterRes.ok) {
          return {
            ok: false,
            aborted: Boolean(enterRes.aborted),
            transitionId: op.transitionId,
            code: enterRes.code || 'LOAD_VALIDATION_ENTER_FAILED',
            message: enterRes.message,
            currentState: this._currentState,
          };
        }
      }

      return await this._loadSlotWithinOperation(
        slotId.trim(),
        options.campaignId,
        recoveryState,
        op
      );
    } finally {
      if (this._activeOperation === op) {
        this._activeOperation = null;
        this._activeTransitionId = null;
      }
    }
  }

  async _loadSlotWithinOperation(slotId, campaignId, recoveryState, op) {
    const isAborted = () =>
      op.abortController.signal.aborted || this._activeOperation !== op;

    const recoverOnFailure = async () => {
      if (isAborted()) return;
      if (this._activeSession !== null) {
        const td = await this._executeEdgeTransition('SESSION_TEARDOWN', { loadFailed: true }, op);
        if (td.ok && this._activeSession) {
          const old = this._activeSession;
          this._activeSession = null;
          await this._teardownSessionInstance(old);
        }
        await this._executeEdgeTransition('TITLE_SCREEN', { loadFailed: true }, op);
        if (recoveryState === 'SAVE_BROWSER') {
          await this._executeEdgeTransition('SAVE_BROWSER', { loadFailed: true }, op);
        }
      } else if (this._currentState !== recoveryState) {
        await this._executeEdgeTransition(recoveryState, { loadFailed: true }, op);
      }
    };

    let loadRes;
    try {
      loadRes = await this._saveManager.load(slotId, campaignId);
    } catch (err) {
      await recoverOnFailure();
      return {
        ok: false,
        aborted: isAborted(),
        transitionId: op.transitionId,
        code: isAborted() ? 'TRANSITION_ABORTED' : (err?.code || 'STORAGE_UNAVAILABLE'),
        message: err?.message || `Failed reading slot "${slotId}"`,
        currentState: this._currentState,
      };
    }

    if (isAborted()) {
      return {
        ok: false,
        aborted: true,
        transitionId: op.transitionId,
        code: 'TRANSITION_ABORTED',
        message: `Loading slot "${slotId}" was aborted`,
        currentState: this._currentState,
      };
    }

    if (!loadRes || loadRes.ok !== true || !loadRes.envelope) {
      await recoverOnFailure();
      return {
        ok: false,
        aborted: false,
        transitionId: op.transitionId,
        code: loadRes?.code || 'SLOT_NOT_FOUND',
        message: loadRes?.message || `Unable to load save slot "${slotId}"`,
        currentState: this._currentState,
      };
    }

    return await this._hydrateEnvelopeWithinOperation(
      loadRes.envelope,
      recoveryState,
      op,
      { throwOnFailure: false, slotId }
    );
  }

  /**
   * Hydrates a playable `WorldSession` from a `SaveEnvelope` (`Lifecycle.d.ts`).
   * On validation or hydration failure, returns cleanly to `TITLE_SCREEN` or `SAVE_BROWSER`,
   * keeps `activeSession === null`, NEVER starts a new campaign, and throws `LifecycleOperationError`.
   */
  async loadCampaignFromEnvelope(envelope, options = {}) {
    if (this._currentState === 'BOOT_PRELOAD') {
      const bootRes = await this.transitionTo('TITLE_SCREEN');
      if (!bootRes.ok) {
        throw new LifecycleOperationError(
          bootRes.code || 'BOOT_TRANSITION_FAILED',
          bootRes.message || 'Failed to enter TITLE_SCREEN from BOOT_PRELOAD',
          { currentState: this._currentState, transitionId: bootRes.transitionId }
        );
      }
    }

    const recoveryState =
      this._currentState === 'SAVE_BROWSER' ? 'SAVE_BROWSER' : 'TITLE_SCREEN';
    const op = this._beginOperation('LOAD_ENVELOPE');

    try {
      if (this._currentState !== 'LOAD_VALIDATION') {
        // If called from IN_GAME / PAUSE_MENU directly, step through SAVE_BROWSER -> LOAD_VALIDATION
        if (this._currentState === 'IN_GAME' || this._currentState === 'PAUSE_MENU') {
          const sbRes = await this._executeEdgeTransition('SAVE_BROWSER', undefined, op);
          if (!sbRes.ok) {
            throw new LifecycleOperationError(
              sbRes.code || 'TRANSITION_FAILED',
              sbRes.message,
              { aborted: sbRes.aborted, currentState: this._currentState, transitionId: op.transitionId }
            );
          }
        }
        const valRes = await this._executeEdgeTransition('LOAD_VALIDATION', undefined, op);
        if (!valRes.ok) {
          throw new LifecycleOperationError(
            valRes.code || 'LOAD_VALIDATION_ENTER_FAILED',
            valRes.message,
            { aborted: valRes.aborted, currentState: this._currentState, transitionId: op.transitionId }
          );
        }
      }

      const res = await this._hydrateEnvelopeWithinOperation(
        envelope,
        recoveryState,
        op,
        { throwOnFailure: !options.returnResult }
      );
      return options.returnResult ? res : res.session;
    } finally {
      if (this._activeOperation === op) {
        this._activeOperation = null;
        this._activeTransitionId = null;
      }
    }
  }

  async _hydrateEnvelopeWithinOperation(
    envelope,
    recoveryState,
    op,
    { throwOnFailure = true, slotId = undefined } = {}
  ) {
    const isAborted = () =>
      op.abortController.signal.aborted || this._activeOperation !== op;

    const failAndRecover = async (code, message, errors = [], aborted = false) => {
      if (!aborted && !isAborted()) {
        if (this._activeSession !== null) {
          // Keep existing session teardown clean if we had not torn it down yet, or return to recoveryState
          const td = await this._executeEdgeTransition('SESSION_TEARDOWN', { loadFailed: true }, op);
          if (td.ok && this._activeSession) {
            const old = this._activeSession;
            this._activeSession = null;
            await this._teardownSessionInstance(old);
          }
          await this._executeEdgeTransition('TITLE_SCREEN', { loadFailed: true }, op);
          if (recoveryState === 'SAVE_BROWSER') {
            await this._executeEdgeTransition('SAVE_BROWSER', { loadFailed: true }, op);
          }
        } else if (this._currentState !== recoveryState) {
          await this._executeEdgeTransition(recoveryState, { loadFailed: true }, op);
        }
      }
      if (throwOnFailure) {
        throw new LifecycleOperationError(code, message, {
          aborted,
          errors,
          currentState: this._currentState,
          transitionId: op.transitionId,
        });
      }
      return {
        ok: false,
        aborted,
        transitionId: op.transitionId,
        code,
        message,
        errors,
        slotId,
        currentState: this._currentState,
      };
    };

    // 1. Validate SaveEnvelope schema, contractVersion, character, units, and checksum format
    const envCheck = validateSaveEnvelope(envelope);
    if (!envCheck.ok) {
      const code = classifyEnvelopeErrors(envCheck.errors);
      return await failAndRecover(
        code,
        `SaveEnvelope validation failed: ${envCheck.errors.map((e) => `${e.path}[${e.code}]`).join(', ')}`,
        envCheck.errors,
        false
      );
    }

    if (typeof this._saveManager?.verifyIntegrity === 'function') {
      const integrity = this._saveManager.verifyIntegrity(envelope);
      if (integrity && (integrity.tamperDetected === true || integrity.checksumVerified === false)) {
        return await failAndRecover(
          'CHECKSUM_MISMATCH',
          'SaveEnvelope integrity verification detected checksum mismatch or tampering',
          [{ path: 'checksum', code: 'CHECKSUM_MISMATCH', message: 'Checksum verification failed' }],
          false
        );
      }
    }

    if (isAborted()) {
      return await failAndRecover(
        'TRANSITION_ABORTED',
        'Load aborted after validation',
        [],
        true
      );
    }

    // 2. If replacing an existing active session (e.g. loading from in-game SAVE_BROWSER), tear it down first
    if (this._activeSession !== null) {
      const tdRes = await this._executeEdgeTransition('SESSION_TEARDOWN', { replacingSession: true }, op);
      if (!tdRes.ok) {
        return await failAndRecover(
          tdRes.code || 'TEARDOWN_FAILED',
          tdRes.message,
          [],
          Boolean(tdRes.aborted)
        );
      }
      const oldSession = this._activeSession;
      this._activeSession = null;
      await this._teardownSessionInstance(oldSession);
    }

    // 3. Enter WORLD_LOADING and construct hydrated WorldSession
    const wlRes = await this._executeEdgeTransition(
      'WORLD_LOADING',
      { campaignId: envelope.campaignId, slotId: envelope.slotId },
      op
    );
    if (!wlRes.ok) {
      return await failAndRecover(
        wlRes.code || 'WORLD_LOADING_ENTER_FAILED',
        wlRes.message,
        [],
        Boolean(wlRes.aborted)
      );
    }

    let hydratedSession;
    try {
      hydratedSession = await this._sessionFactory({
        mode: 'load',
        envelope,
        signal: op.abortController.signal,
      });
    } catch (err) {
      return await failAndRecover(
        isAborted() ? 'TRANSITION_ABORTED' : (err?.code || 'SESSION_HYDRATION_FAILED'),
        err?.message || 'Failed hydrating WorldSession from SaveEnvelope',
        [],
        isAborted()
      );
    }

    if (isAborted()) {
      if (hydratedSession) {
        await this._teardownSessionInstance(hydratedSession);
      }
      return await failAndRecover(
        'TRANSITION_ABORTED',
        'Load aborted during session hydration',
        [],
        true
      );
    }

    const sessionCheck = validateWorldSession(hydratedSession);
    if (!sessionCheck.ok) {
      if (hydratedSession) {
        await this._teardownSessionInstance(hydratedSession);
      }
      return await failAndRecover(
        'INVALID_WORLD_SESSION',
        `Hydrated WorldSession failed contract validation: ${sessionCheck.errors.map((e) => e.code).join(', ')}`,
        sessionCheck.errors,
        false
      );
    }

    this._activeSession = hydratedSession;

    const igRes = await this._executeEdgeTransition(
      'IN_GAME',
      { campaignId: envelope.campaignId, slotId: envelope.slotId },
      op
    );
    if (!igRes.ok) {
      const partial = this._activeSession;
      this._activeSession = null;
      await this._teardownSessionInstance(partial);
      return await failAndRecover(
        igRes.code || 'IN_GAME_ENTER_FAILED',
        igRes.message,
        [],
        Boolean(igRes.aborted)
      );
    }

    return {
      ok: true,
      aborted: false,
      transitionId: op.transitionId,
      slotId: slotId || envelope.slotId,
      envelope,
      session: hydratedSession,
    };
  }

  /**
   * Aborts any in-flight loading/creation transitions, waits for any in-flight save barrier,
   * optionally saves before exit, deterministically disposes `activeSession` via `SESSION_TEARDOWN`,
   * and returns to `TITLE_SCREEN` with `activeSession === null`.
   */
  async returnToTitle(options = {}) {
    const op = this._beginOperation('RETURN_TO_TITLE');

    try {
      // Never abort an active storage write mid-flight (Save.d.ts invariant)
      if (this._activeSaveBarrier) {
        try {
          await this._activeSaveBarrier;
        } catch (_err) {
          // Handled by originating save caller
        }
      }

      if (this._currentState === 'TITLE_SCREEN' && this._activeSession === null) {
        return {
          ok: true,
          transitionId: op.transitionId,
          fromState: 'TITLE_SCREEN',
          toState: 'TITLE_SCREEN',
        };
      }

      if (options.saveBeforeExit === true && this._activeSession) {
        if (typeof this._activeSession.pendingSaveBarrier === 'function') {
          await this._activeSession.pendingSaveBarrier();
        }
        if (typeof options.captureSaveEnvelope === 'function' && this._saveManager) {
          const envelope = await options.captureSaveEnvelope(this._activeSession);
          if (envelope) {
            const saveRes = await this._saveManager.save(envelope, op.transitionId);
            if (!saveRes?.ok) {
              return {
                ok: false,
                transitionId: op.transitionId,
                fromState: this._currentState,
                toState: 'TITLE_SCREEN',
                aborted: false,
                code: saveRes?.code || 'EXIT_SAVE_FAILED',
                message: saveRes?.message || 'Failed to save campaign before returning to Title Screen',
              };
            }
          }
        }
      }

      const needsSessionTeardown =
        this._activeSession !== null ||
        ['INTRO_TUTORIAL', 'IN_GAME', 'PAUSE_MENU'].includes(this._currentState);

      if (needsSessionTeardown) {
        if (this._currentState === 'SETTINGS') {
          // SETTINGS -> PAUSE_MENU -> SESSION_TEARDOWN when a session is active
          const pmRes = await this._executeEdgeTransition('PAUSE_MENU', undefined, op);
          if (!pmRes.ok) return pmRes;
        }
        if (this._currentState !== 'SESSION_TEARDOWN') {
          const tdRes = await this._executeEdgeTransition('SESSION_TEARDOWN', undefined, op);
          if (!tdRes.ok) return tdRes;
        }
        if (this._activeSession) {
          const sessionToDispose = this._activeSession;
          this._activeSession = null;
          await this._teardownSessionInstance(sessionToDispose);
        }
        return await this._executeEdgeTransition('TITLE_SCREEN', undefined, op);
      }

      // Sessionless states (BOOT_PRELOAD, LOAD_VALIDATION, NEW_CAMPAIGN_SETUP, CHARACTER_CREATION, CAMPAIGN_CONFIRMATION, CREATE_SAVE_TRANSACTION, WORLD_LOADING, SAVE_BROWSER, SETTINGS)
      this._activeSession = null;
      return await this._executeEdgeTransition('TITLE_SCREEN', undefined, op);
    } finally {
      if (this._activeOperation === op) {
        this._activeOperation = null;
        this._activeTransitionId = null;
      }
    }
  }

  /**
   * Cleanly tears down any active session, aborts pending transitions, clears listeners,
   * and transitions to `EXIT`.
   */
  async dispose() {
    if (this._disposed) return;
    const op = this._beginOperation('DISPOSE_LIFECYCLE');

    if (this._activeSaveBarrier) {
      try {
        await this._activeSaveBarrier;
      } catch (_err) {
        // Ignore save failure during final shutdown after write barrier settles
      }
    }

    if (this._activeSession) {
      if (CANONICAL_TRANSITION_GRAPH[this._currentState]?.includes('SESSION_TEARDOWN')) {
        await this._executeEdgeTransition('SESSION_TEARDOWN', undefined, op);
      }
      const session = this._activeSession;
      this._activeSession = null;
      await this._teardownSessionInstance(session);
    }

    if (this._currentState !== 'EXIT') {
      if (CANONICAL_TRANSITION_GRAPH[this._currentState]?.includes('EXIT')) {
        await this._executeEdgeTransition('EXIT', undefined, op);
      } else {
        const prev = this._currentState;
        this._currentState = 'EXIT';
        this._notifyStateChange('EXIT', prev);
      }
    }

    this._disposed = true;
    this._activeOperation = null;
    this._activeTransitionId = null;
    this._stateListeners.clear();
  }
}

export { CampaignValidationError };
export default GameLifecycle;
