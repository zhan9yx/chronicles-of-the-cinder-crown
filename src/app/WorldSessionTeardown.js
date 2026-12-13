/**
 * @file src/app/WorldSessionTeardown.js
 * Deterministic 14-step dependency-ordered WorldSession teardown engine implementing
 * src/contracts/Lifecycle.d.ts (WorldSession.dispose & SessionTeardownReport).
 *
 * Canonical teardown sequence:
 *   1. freeze
 *   2. abortController.abort
 *   3. pendingSaveBarrier
 *   4. input.dispose
 *   5. interactions.cancelAll
 *   6. scheduler.dispose
 *   7. network.disconnect (+ network.dispose)
 *   8. workers.dispose
 *   9. audio.dispose
 *  10. actors.dispose
 *  11. world.dispose
 *  12. resources.dispose
 *  13. ui.dispose (+ commands/events cleanup)
 *  14. clock.dispose
 *  15. assertReleased
 */

import { WORLD_SESSION_STATES } from '../contracts/validators.js';

export const TEARDOWN_STEP_ORDER = Object.freeze([
  'freeze',
  'abortController.abort',
  'pendingSaveBarrier',
  'input.dispose',
  'interactions.cancelAll',
  'scheduler.dispose',
  'network.disconnect',
  'workers.dispose',
  'audio.dispose',
  'actors.dispose',
  'world.dispose',
  'resources.dispose',
  'ui.dispose',
  'clock.dispose',
  'assertReleased',
]);

/** @type {WeakMap<object, Promise<Readonly<object>>>} */
const IN_FLIGHT_TEARDOWNS = new WeakMap();

/** @type {WeakMap<object, Readonly<object>>} */
const COMPLETED_REPORTS = new WeakMap();

function nowMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function toNonNegativeInt(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.floor(value);
  }
  return 0;
}

function extractCount(result, key, fallback = 0) {
  if (typeof result === 'number' && Number.isFinite(result) && result >= 0) {
    return Math.floor(result);
  }
  if (result && typeof result === 'object' && typeof result[key] === 'number') {
    return toNonNegativeInt(result[key]);
  }
  return toNonNegativeInt(fallback);
}

function defaultStepErrorLogger(err, context) {
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(
      `[WorldSessionTeardown:${context.sessionId}] Step "${context.step}" error:`,
      err
    );
  }
}

/**
 * Inspects a WorldSession (or duck-typed session container) for any unreleased
 * handles across timers, intervals, DOM listeners, EventBus subscribers,
 * CommandBus handlers, ResourceScope handles, mounted 3D scene nodes,
 * active interactions, scheduler tasks, workers, audio nodes, actors, UI modals,
 * clock pause tokens, pending saves, and live network connections.
 *
 * @param {object} session
 * @returns {{
 *   totalLeakedHandles: number,
 *   byCategory: Record<string, number>,
 *   details: string[]
 * }}
 */
export function collectSessionLeakDiagnostics(session) {
  if (!session || typeof session !== 'object') {
    return { totalLeakedHandles: 0, byCategory: {}, details: [] };
  }

  if (typeof session.inspectLeaks === 'function') {
    return session.inspectLeaks();
  }

  const byCategory = {};
  const details = [];

  const recordCategory = (category, count, detailMsg) => {
    const safeCount = toNonNegativeInt(count);
    byCategory[category] = safeCount;
    if (safeCount > 0) {
      details.push(`${category}=${safeCount}${detailMsg ? ` (${detailMsg})` : ''}`);
    }
  };

  // 1. Timers & intervals
  const timerCount =
    typeof session.getActiveTimerCount === 'function' ? session.getActiveTimerCount() : 0;
  recordCategory('timers', timerCount, 'unfired session timeouts or intervals');

  // 2. DOM / EventTarget listeners
  const domListenerCount =
    typeof session.getActiveDomListenerCount === 'function'
      ? session.getActiveDomListenerCount()
      : 0;
  recordCategory('domListeners', domListenerCount, 'attached DOM/EventTarget listeners');

  // 3. EventBus subscribers
  const eventSubs =
    session.events && typeof session.events.getSubscriberCount === 'function'
      ? session.events.getSubscriberCount()
      : 0;
  recordCategory('eventSubscribers', eventSubs, 'active EventBus subscriptions');

  // 4. CommandBus handlers
  const commandHandlers =
    session.commands && typeof session.commands.getHandlerCount === 'function'
      ? session.commands.getHandlerCount()
      : 0;
  recordCategory('commandHandlers', commandHandlers, 'registered CommandBus handlers');

  // 5. ResourceScope handles, callbacks, and child scopes
  let resourceLeaks = 0;
  if (session.resources && typeof session.resources.getStats === 'function') {
    const stats = session.resources.getStats();
    resourceLeaks =
      toNonNegativeInt(stats?.activeHandles) +
      toNonNegativeInt(stats?.activeCallbacks) +
      toNonNegativeInt(stats?.activeChildScopes);
  }
  recordCategory('resourceHandles', resourceLeaks, 'unreleased ResourceScope handles/scopes');

  // 6. Three.js mounted scene nodes
  let sceneNodeLeaks = 0;
  if (typeof session.getMountedSceneNodeCount === 'function') {
    sceneNodeLeaks = toNonNegativeInt(session.getMountedSceneNodeCount());
  } else if (session.world && typeof session.world.getMountedNodeCount === 'function') {
    sceneNodeLeaks = toNonNegativeInt(session.world.getMountedNodeCount());
  }
  recordCategory('sceneNodes', sceneNodeLeaks, 'mounted Three.js scene roots or meshes');

  // 7. Interactions / socket reservations
  const interactionLeaks =
    session.interactions && typeof session.interactions.getActiveCount === 'function'
      ? session.interactions.getActiveCount()
      : 0;
  recordCategory('interactions', interactionLeaks, 'occupied or reserved interaction sockets');

  // 8. Scheduler tasks / RAF hooks
  const schedulerLeaks =
    session.scheduler && typeof session.scheduler.getActiveCount === 'function'
      ? session.scheduler.getActiveCount()
      : 0;
  recordCategory('scheduler', schedulerLeaks, 'active session tick callbacks');

  // 9. Workers
  const workerLeaks =
    session.workers && typeof session.workers.getActiveCount === 'function'
      ? session.workers.getActiveCount()
      : 0;
  recordCategory('workers', workerLeaks, 'unterminated background workers');

  // 10. Audio sources
  const audioLeaks =
    session.audio && typeof session.audio.getActiveCount === 'function'
      ? session.audio.getActiveCount()
      : 0;
  recordCategory('audio', audioLeaks, 'active session audio nodes');

  // 11. Actors
  const actorLeaks =
    session.actors && typeof session.actors.getActiveCount === 'function'
      ? session.actors.getActiveCount()
      : 0;
  recordCategory('actors', actorLeaks, 'unreleased actor records or rigs');

  // 12. UI modals / view bindings / dynamic DOM nodes
  const uiLeaks =
    session.ui && typeof session.ui.getActiveCount === 'function'
      ? session.ui.getActiveCount()
      : 0;
  recordCategory('ui', uiLeaks, 'unclosed modals or UI bindings');

  // 13. WorldClock pause tokens & time listeners
  let clockLeaks = 0;
  if (session.clock) {
    if (typeof session.clock.getActivePauseReasons === 'function') {
      clockLeaks += toNonNegativeInt(session.clock.getActivePauseReasons().length);
    }
    if (typeof session.clock.getSubscriberCount === 'function') {
      clockLeaks += toNonNegativeInt(session.clock.getSubscriberCount());
    }
  }
  recordCategory('clock', clockLeaks, 'unreleased clock pauses or time subscribers');

  // 14. Network connection state
  const networkLeaks =
    session.network !== null &&
    session.network !== undefined &&
    session.network.state !== 'DISCONNECTED'
      ? 1
      : 0;
  recordCategory('network', networkLeaks, 'active network connection not DISCONNECTED');

  // 15. In-flight save transactions
  const pendingSaves =
    typeof session.getPendingSaveCount === 'function' ? session.getPendingSaveCount() : 0;
  recordCategory('pendingSaves', pendingSaves, 'unflushed save transactions');

  let totalLeakedHandles = 0;
  for (const count of Object.values(byCategory)) {
    totalLeakedHandles += count;
  }

  return {
    totalLeakedHandles,
    byCategory,
    details,
  };
}

/**
 * Creates a structured SESSION_RESOURCE_LEAK Error from leak diagnostics.
 *
 * @param {string} sessionId
 * @param {{ totalLeakedHandles: number, byCategory: Record<string, number>, details: string[] }} diagnostics
 * @returns {Error & { code: string, sessionId: string, leaks: object }}
 */
export function createSessionLeakError(sessionId, diagnostics) {
  const summary =
    diagnostics.details.length > 0 ? diagnostics.details.join(', ') : 'unknown leaked handle';
  const err = new Error(
    `[SESSION_RESOURCE_LEAK] WorldSession "${sessionId}" failed release audit with ` +
      `${diagnostics.totalLeakedHandles} leaked handle(s): ${summary}`
  );
  err.name = 'SessionResourceLeakError';
  err.code = 'SESSION_RESOURCE_LEAK';
  err.sessionId = sessionId;
  err.leaks = Object.freeze({
    totalLeakedHandles: diagnostics.totalLeakedHandles,
    byCategory: Object.freeze({ ...diagnostics.byCategory }),
    details: Object.freeze([...diagnostics.details]),
  });
  return err;
}

function setSessionStateInternal(session, nextState) {
  if (!WORLD_SESSION_STATES.includes(nextState)) {
    return;
  }
  if (typeof session._setStateInternal === 'function') {
    session._setStateInternal(nextState);
    return;
  }
  try {
    session.state = nextState;
  } catch {
    // Read-only getter on custom mock that manages its own state transitions.
  }
}

/**
 * Executes deterministic 14-step teardown + Step 15 release verification on a WorldSession.
 *
 * Guarantees:
 * - Idempotent on already-DISPOSED sessions (returns the cached SessionTeardownReport).
 * - Coalesces concurrent teardown calls onto the single in-flight teardown Promise.
 * - Executes pendingSaveBarrier() AFTER abortController.abort() while preserving independent
 *   save transaction lifecycles so authorized saves flush 100% cleanly to storage.
 * - Isolates subsystem disposal errors across steps 4..14 so one failing subsystem never
 *   skips GPU, UI, or clock cleanup.
 *
 * @param {object} session
 * @param {object} [options]
 * @param {boolean} [options.throwOnLeak=true]
 * @param {(err: unknown, context: { sessionId: string, step: string }) => void} [options.onError]
 * @returns {Promise<Readonly<{
 *   sessionId: string,
 *   releasedResources: number,
 *   cancelledInteractions: number,
 *   pendingSavesFlushed: number,
 *   leakedHandles: number,
 *   durationMs: number,
 *   stepOrder: readonly string[],
 *   stepErrors: readonly object[]
 * }>>}
 */
export async function teardownWorldSession(session, options = {}) {
  if (!session || typeof session !== 'object') {
    throw new TypeError('teardownWorldSession requires a valid WorldSession object');
  }

  const sessionId = typeof session.id === 'string' && session.id.trim() ? session.id : 'unknown';

  // Idempotent fast-path if already disposed.
  if (COMPLETED_REPORTS.has(session)) {
    return COMPLETED_REPORTS.get(session);
  }
  if (session.state === 'DISPOSED') {
    if (
      session.abortController &&
      typeof session.abortController.abort === 'function' &&
      session.abortController.signal?.aborted !== true
    ) {
      session.abortController.abort('SESSION_TEARDOWN');
    }
    const existingReport =
      typeof session.getTeardownReport === 'function' ? session.getTeardownReport() : null;
    if (existingReport) {
      COMPLETED_REPORTS.set(session, existingReport);
      return existingReport;
    }
    const fallbackReport = Object.freeze({
      sessionId,
      releasedResources: 0,
      cancelledInteractions: 0,
      pendingSavesFlushed: 0,
      leakedHandles: 0,
      durationMs: 0,
      stepOrder: TEARDOWN_STEP_ORDER,
      stepErrors: Object.freeze([]),
    });
    COMPLETED_REPORTS.set(session, fallbackReport);
    return fallbackReport;
  }

  // Coalesce concurrent dispose() invocations onto the active teardown promise.
  if (IN_FLIGHT_TEARDOWNS.has(session)) {
    return IN_FLIGHT_TEARDOWNS.get(session);
  }

  const throwOnLeak = options.throwOnLeak !== false;
  const onError = typeof options.onError === 'function' ? options.onError : defaultStepErrorLogger;

  const teardownPromise = (async () => {
    const startMs = nowMs();
    const stepOrder = [];
    const stepErrors = [];

    let releasedResources = 0;
    let cancelledInteractions = 0;
    let pendingSavesFlushed = 0;

    const runStep = async (stepName, fn) => {
      stepOrder.push(stepName);
      try {
        await fn();
      } catch (err) {
        stepErrors.push(
          Object.freeze({
            step: stepName,
            message: err instanceof Error ? err.message : String(err),
          })
        );
        onError(err, { sessionId, step: stepName });
      }
    };

    // Step 1: freeze (halts simulation ticks and blocks new non-save gameplay mutations)
    await runStep('freeze', async () => {
      if (typeof session.freeze === 'function') {
        await session.freeze();
      } else {
        setSessionStateInternal(session, 'FROZEN');
      }
    });

    // Transition state into DISPOSING once frozen so no new save transactions or commands enter
    setSessionStateInternal(session, 'DISPOSING');

    // Step 2: abortController.abort (cancels transient scene tasks: pathfinding, chunk streaming, etc.)
    // Independent save transactions do NOT bind to session.abortController and continue running safely.
    await runStep('abortController.abort', async () => {
      if (session.abortController && typeof session.abortController.abort === 'function') {
        if (session.abortController.signal?.aborted !== true) {
          session.abortController.abort('SESSION_TEARDOWN');
        }
      }
    });

    // Step 3: pendingSaveBarrier (awaits 100% completion of all authorized in-flight save writes)
    await runStep('pendingSaveBarrier', async () => {
      const beforeInFlight =
        typeof session.getPendingSaveCount === 'function'
          ? toNonNegativeInt(session.getPendingSaveCount())
          : 0;
      const beforeCompleted =
        typeof session.getCompletedSaveCount === 'function'
          ? toNonNegativeInt(session.getCompletedSaveCount())
          : null;

      if (typeof session.pendingSaveBarrier === 'function') {
        const barrierRes = await session.pendingSaveBarrier();
        if (beforeCompleted !== null && typeof session.getCompletedSaveCount === 'function') {
          const afterCompleted = toNonNegativeInt(session.getCompletedSaveCount());
          pendingSavesFlushed = Math.max(beforeInFlight, afterCompleted - beforeCompleted);
        } else if (typeof session.getLastBarrierFlushedCount === 'function') {
          pendingSavesFlushed = toNonNegativeInt(session.getLastBarrierFlushedCount());
        } else {
          pendingSavesFlushed = extractCount(barrierRes, 'flushedCount', beforeInFlight);
        }
      }
    });

    // Step 4: input.dispose
    await runStep('input.dispose', async () => {
      if (session.input && typeof session.input.dispose === 'function') {
        const beforeContexts =
          typeof session.input.getActiveContexts === 'function'
            ? session.input.getActiveContexts().length
            : 0;
        const res = await session.input.dispose();
        releasedResources += extractCount(res, 'releasedCount', beforeContexts);
      }
    });

    // Step 5: interactions.cancelAll
    await runStep('interactions.cancelAll', async () => {
      if (session.interactions) {
        const beforeActive =
          typeof session.interactions.getActiveCount === 'function'
            ? toNonNegativeInt(session.interactions.getActiveCount())
            : 0;
        if (typeof session.interactions.cancelAll === 'function') {
          const res = await session.interactions.cancelAll('SESSION_TEARDOWN');
          cancelledInteractions = extractCount(res, 'cancelledCount', beforeActive);
        }
        if (typeof session.interactions.dispose === 'function') {
          await session.interactions.dispose();
        }
      }
    });

    // Step 6: scheduler.dispose
    await runStep('scheduler.dispose', async () => {
      if (session.scheduler && typeof session.scheduler.dispose === 'function') {
        const beforeTasks =
          typeof session.scheduler.getActiveCount === 'function'
            ? toNonNegativeInt(session.scheduler.getActiveCount())
            : 0;
        const res = await session.scheduler.dispose();
        releasedResources += extractCount(res, 'releasedCount', beforeTasks);
      }
    });

    // Step 7: network?.disconnect & dispose
    await runStep('network.disconnect', async () => {
      if (session.network !== null && session.network !== undefined) {
        const wasActive = session.network.state !== 'DISCONNECTED' ? 1 : 0;
        if (typeof session.network.disconnect === 'function') {
          await session.network.disconnect('SESSION_TEARDOWN');
        }
        if (typeof session.network.dispose === 'function') {
          await session.network.dispose();
        }
        releasedResources += wasActive;
      }
    });

    // Step 8: workers.dispose
    await runStep('workers.dispose', async () => {
      if (session.workers && typeof session.workers.dispose === 'function') {
        const beforeWorkers =
          typeof session.workers.getActiveCount === 'function'
            ? toNonNegativeInt(session.workers.getActiveCount())
            : 0;
        const res = await session.workers.dispose();
        releasedResources += extractCount(res, 'releasedCount', beforeWorkers);
      }
    });

    // Step 9: audio.dispose
    await runStep('audio.dispose', async () => {
      if (session.audio && typeof session.audio.dispose === 'function') {
        const beforeAudio =
          typeof session.audio.getActiveCount === 'function'
            ? toNonNegativeInt(session.audio.getActiveCount())
            : 0;
        const res = await session.audio.dispose();
        releasedResources += extractCount(res, 'releasedCount', beforeAudio);
      }
    });

    // Step 10: actors.dispose
    await runStep('actors.dispose', async () => {
      if (session.actors && typeof session.actors.dispose === 'function') {
        const beforeActors =
          typeof session.actors.getActiveCount === 'function'
            ? toNonNegativeInt(session.actors.getActiveCount())
            : 0;
        const res = await session.actors.dispose();
        releasedResources += extractCount(res, 'releasedCount', beforeActors);
      }
    });

    // Step 11: world.dispose (unloads chunks, buildings, dungeons, pets/mining/dining scene roots)
    await runStep('world.dispose', async () => {
      if (session.world && typeof session.world.dispose === 'function') {
        const beforeNodes =
          typeof session.getMountedSceneNodeCount === 'function'
            ? toNonNegativeInt(session.getMountedSceneNodeCount())
            : typeof session.world.getMountedNodeCount === 'function'
              ? toNonNegativeInt(session.world.getMountedNodeCount())
              : 0;
        const res = await session.world.dispose();
        releasedResources += extractCount(res, 'releasedCount', beforeNodes);
      }
    });

    // Step 12: resources.dispose (releases owned GPU handles, timers, DOM listeners, and shared leases)
    await runStep('resources.dispose', async () => {
      if (session.resources && typeof session.resources.dispose === 'function') {
        const beforeHandles =
          typeof session.resources.getStats === 'function'
            ? toNonNegativeInt(session.resources.getStats()?.activeHandles)
            : 0;
        const res = await session.resources.dispose();
        releasedResources += extractCount(res, 'releasedCount', beforeHandles);
      }
    });

    // Step 13: ui.dispose (+ commands/events cleanup)
    await runStep('ui.dispose', async () => {
      if (session.ui && typeof session.ui.dispose === 'function') {
        const beforeUi =
          typeof session.ui.getActiveCount === 'function'
            ? toNonNegativeInt(session.ui.getActiveCount())
            : 0;
        const res = await session.ui.dispose();
        releasedResources += extractCount(res, 'releasedCount', beforeUi);
      }
      if (session.commands && typeof session.commands.dispose === 'function') {
        const beforeCmds =
          typeof session.commands.getHandlerCount === 'function'
            ? toNonNegativeInt(session.commands.getHandlerCount())
            : 0;
        session.commands.dispose();
        releasedResources += beforeCmds;
      }
      if (session.events && typeof session.events.dispose === 'function') {
        const beforeSubs =
          typeof session.events.getSubscriberCount === 'function'
            ? toNonNegativeInt(session.events.getSubscriberCount())
            : 0;
        session.events.dispose();
        releasedResources += beforeSubs;
      }
      if (typeof session._clearDomainStateOnTeardown === 'function') {
        session._clearDomainStateOnTeardown();
      }
    });

    // Step 14: clock.dispose
    await runStep('clock.dispose', async () => {
      if (session.clock && typeof session.clock.dispose === 'function') {
        const beforePauses =
          typeof session.clock.getActivePauseReasons === 'function'
            ? toNonNegativeInt(session.clock.getActivePauseReasons().length)
            : 0;
        const res = await session.clock.dispose();
        releasedResources += extractCount(res, 'releasedCount', beforePauses);
      }
    });

    // Mark session DISPOSED prior to final assertion so validateWorldSession sees terminal state
    setSessionStateInternal(session, 'DISPOSED');

    // Step 15: assertReleased
    stepOrder.push('assertReleased');
    const diagnostics = collectSessionLeakDiagnostics(session);
    let leakError = null;

    if (typeof session.assertReleased === 'function') {
      try {
        session.assertReleased();
      } catch (err) {
        leakError = err;
      }
    } else if (diagnostics.totalLeakedHandles > 0) {
      leakError = createSessionLeakError(sessionId, diagnostics);
    }

    const leakedHandles =
      leakError?.leaks?.totalLeakedHandles !== undefined
        ? toNonNegativeInt(leakError.leaks.totalLeakedHandles)
        : diagnostics.totalLeakedHandles;

    const durationMs = Math.max(0, Number((nowMs() - startMs).toFixed(3)));

    const frozenReport = Object.freeze({
      sessionId,
      releasedResources,
      cancelledInteractions,
      pendingSavesFlushed,
      leakedHandles,
      durationMs,
      stepOrder: Object.freeze([...stepOrder]),
      stepErrors: Object.freeze([...stepErrors]),
    });

    if (typeof session._setTeardownReportInternal === 'function') {
      session._setTeardownReportInternal(frozenReport);
    }
    COMPLETED_REPORTS.set(session, frozenReport);

    if (leakError && throwOnLeak) {
      leakError.report = frozenReport;
      throw leakError;
    }

    return frozenReport;
  })();

  IN_FLIGHT_TEARDOWNS.set(session, teardownPromise);
  try {
    return await teardownPromise;
  } finally {
    IN_FLIGHT_TEARDOWNS.delete(session);
  }
}
