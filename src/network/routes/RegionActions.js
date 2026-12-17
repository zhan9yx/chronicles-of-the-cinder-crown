/**
 * @file src/network/routes/RegionActions.js
 * Synchronous two-phase transaction boundary binding reversible domain mutations
 * to `RegionSubscriptionManager.prepareOperation` (Turn 20 plan §3.1).
 *
 * Guarantees:
 * - `stage(tx)` runs strictly once inside a reversible boundary before any region write.
 * - Never writes the region first and gambles on domain success.
 * - Rejects async/generator functions, Promises/thenables, getters/accessors, dangerous
 *   keys, sparse or oversized arrays, and ambiguous/missing region operation descriptors.
 * - If `stage`, `prepare`, or `commit` fails or throws, every guarded domain service
 *   savepoint and registered rollback callback executes in LIFO order (discarding all
 *   deferred EventBus publications) without invoking `publish`.
 * - Once region `commit()` succeeds (or `skipRegion: true` is explicitly returned for
 *   private/local-only actions), guarded services flush deferred events in causal
 *   emission order followed by `publish` callbacks. Listener/publish exceptions are
 *   strictly isolated and can never flip a committed result to failure or trigger rollback.
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_SERVICES = 64;
const MAX_CALLBACKS = 64;
const INPUT_KEYS = new Set(['prepare', 'stage', 'services', 'onPublishError']);
const STAGE_KEYS = new Set([
  'ok',
  'result',
  'reason',
  'code',
  'regionKey',
  'spec',
  'operations',
  'skipRegion',
  'rollback',
  'publish',
]);
const OPERATION_ENTRY_KEYS = new Set(['regionKey', 'spec']);

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isStrictPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isAsyncOrGeneratorFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag === '[object AsyncFunction]' ||
    tag === '[object GeneratorFunction]' ||
    tag === '[object AsyncGeneratorFunction]'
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

function readOwnDataProperty(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!hasOwn(desc, 'value')) return { ok: false, found: true, value: undefined };
  return { ok: true, found: true, value: desc.value };
}

function inspectPlainRecord(value, invalidReason, allowedKeys = null) {
  if (!isStrictPlainObject(value)) {
    return { ok: false, reason: invalidReason };
  }
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') {
      return { ok: false, reason: invalidReason };
    }
    if (DANGEROUS_KEYS.has(key)) {
      return { ok: false, reason: invalidReason };
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      return { ok: false, reason: invalidReason };
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return { ok: false, reason: invalidReason };
    }
  }
  return { ok: true };
}

function toErrorMessage(err) {
  if (err instanceof Error && isNonEmptyString(err.message)) {
    return err.message;
  }
  if (typeof err === 'string' && err.trim().length > 0) {
    return err.trim();
  }
  return 'unexpected_error';
}

function collectSyncCallbacks(raw, invalidReason, asyncReason, target) {
  if (raw === undefined) return { ok: true };
  if (typeof raw === 'function') {
    if (isAsyncOrGeneratorFunction(raw)) {
      return { ok: false, reason: asyncReason };
    }
    target.push(raw);
    return { ok: true };
  }
  if (!Array.isArray(raw) || raw.length > MAX_CALLBACKS) {
    return { ok: false, reason: invalidReason };
  }
  for (let i = 0; i < raw.length; i += 1) {
    if (!hasOwn(raw, i)) {
      return { ok: false, reason: invalidReason };
    }
    const fn = raw[i];
    if (isAsyncOrGeneratorFunction(fn)) {
      return { ok: false, reason: asyncReason };
    }
    if (!isSyncFunction(fn)) {
      return { ok: false, reason: invalidReason };
    }
    target.push(fn);
  }
  return { ok: true };
}

function validateServiceSavepointContract(service) {
  if (!service || (typeof service !== 'object' && typeof service !== 'function')) {
    return false;
  }
  return (
    isSyncFunction(service.createSavepoint) &&
    isSyncFunction(service.rollbackToSavepoint) &&
    (service.commitSavepoint === undefined || isSyncFunction(service.commitSavepoint))
  );
}

function resolveFailureReason(rawReason, fallback) {
  if (isNonEmptyString(rawReason)) return rawReason.trim();
  return fallback;
}

function tryCancelPrepared(cancelFn) {
  if (!isSyncFunction(cancelFn)) return;
  try {
    cancelFn();
  } catch {
    // Best-effort cancellation on failed commit; rollback proceeds unconditionally
  }
}

function makeFailure(phase, reason, extra = undefined) {
  return Object.freeze(extra ? { ok: false, phase, reason, ...extra } : { ok: false, phase, reason });
}

/**
 * Executes a synchronous reversible domain-staging step followed by a prepared
 * synchronous region operation commit and deferred post-commit publication.
 *
 * @param {object} input
 * @param {(regionKey: object, spec: object) => object} input.prepare
 * @param {(tx: Readonly<{ guard: (service: object | null | undefined, options?: object) => unknown, onRollback: (fn: () => void) => void, onPublish: (fn: (ctx: object) => void) => void }>) => object} input.stage
 * @param {Array<object | null | undefined>} [input.services]
 * @param {(err: unknown, context: { phase: string, index: number }) => void} [input.onPublishError]
 * @returns {Readonly<object>}
 */
export function runRegionAction(input) {
  if (isThenable(input)) {
    return makeFailure('validate', 'invalid_action_input');
  }
  const inputCheck = inspectPlainRecord(input, 'invalid_action_input', INPUT_KEYS);
  if (!inputCheck.ok) {
    return makeFailure('validate', inputCheck.reason);
  }

  const { prepare, stage, services, onPublishError } = input;
  if (isAsyncOrGeneratorFunction(prepare)) {
    return makeFailure('validate', 'async_prepare_not_supported');
  }
  if (!isSyncFunction(prepare)) {
    return makeFailure('validate', 'invalid_prepare');
  }
  if (isAsyncOrGeneratorFunction(stage)) {
    return makeFailure('validate', 'async_stage_not_supported');
  }
  if (!isSyncFunction(stage)) {
    return makeFailure('validate', 'invalid_stage');
  }
  if (onPublishError !== undefined) {
    if (isAsyncOrGeneratorFunction(onPublishError)) {
      return makeFailure('validate', 'async_error_handler_not_supported');
    }
    if (!isSyncFunction(onPublishError)) {
      return makeFailure('validate', 'invalid_error_handler');
    }
  }

  const initialServices = [];
  if (services !== undefined) {
    if (!Array.isArray(services) || services.length > MAX_SERVICES) {
      return makeFailure('validate', 'invalid_services');
    }
    for (let i = 0; i < services.length; i += 1) {
      if (!hasOwn(services, i)) {
        return makeFailure('validate', 'invalid_services');
      }
      const svc = services[i];
      if (svc === null || svc === undefined) continue;
      if (!validateServiceSavepointContract(svc)) {
        return makeFailure('validate', 'service_missing_savepoint');
      }
      initialServices.push(svc);
    }
  }

  let orderSeq = 0;
  const nextOrder = () => {
    orderSeq += 1;
    return orderSeq;
  };
  const sharedPublishSink = [];
  const guarded = [];
  const guardedByService = new Map();
  const undoStack = [];
  const publishes = [];
  const publishErrors = [];
  const rollbackErrors = [];

  let stageActive = false;
  let committed = false;
  let rolledBack = false;

  const reportPublishError = (err, context) => {
    publishErrors.push(toErrorMessage(err));
    if (onPublishError) {
      try {
        onPublishError(err, context);
      } catch {
        // Isolate error-handler failures after commit
      }
    }
  };

  const runAllRollbacks = () => {
    if (committed || rolledBack) return;
    rolledBack = true;
    for (let i = undoStack.length - 1; i >= 0; i -= 1) {
      try {
        undoStack[i]();
      } catch (err) {
        rollbackErrors.push(toErrorMessage(err));
      }
    }
  };

  const failWithRollback = (phase, reason, extra = undefined) => {
    runAllRollbacks();
    const payload = extra ? { ...extra } : {};
    if (rollbackErrors.length > 0) {
      payload.rollbackErrors = Object.freeze(rollbackErrors.slice());
    }
    return makeFailure(phase, reason, Object.keys(payload).length > 0 ? payload : undefined);
  };

  const guardService = (service, options) => {
    if (service === null || service === undefined) return null;
    if (guardedByService.has(service)) {
      return guardedByService.get(service);
    }
    if (!validateServiceSavepointContract(service)) {
      throw new TypeError('Guarded service must implement synchronous createSavepoint and rollbackToSavepoint');
    }
    let extraOpts = null;
    if (options !== undefined) {
      const optCheck = inspectPlainRecord(options, 'invalid_savepoint_options');
      if (!optCheck.ok) {
        throw new TypeError('Invalid savepoint options passed to tx.guard');
      }
      extraOpts = options;
    }
    const savepointOpts = {
      ...(extraOpts || {}),
      deferPublish: extraOpts && hasOwn(extraOpts, 'deferPublish') ? extraOpts.deferPublish : true,
      sink: sharedPublishSink,
      nextOrder,
      onError: (err) => reportPublishError(err, { phase: 'service_publish', index: -1 }),
    };
    const savepoint = service.createSavepoint(savepointOpts);
    guardedByService.set(service, savepoint);
    guarded.push({ service, savepoint });
    undoStack.push(() => {
      service.rollbackToSavepoint(savepoint);
    });
    return savepoint;
  };

  for (let i = 0; i < initialServices.length; i += 1) {
    try {
      guardService(initialServices[i]);
    } catch (err) {
      return failWithRollback('stage', 'savepoint_failed', { error: toErrorMessage(err) });
    }
  }

  const tx = Object.freeze({
    guard(service, options) {
      if (!stageActive) {
        throw new Error('RegionAction transaction boundary is closed');
      }
      return guardService(service, options);
    },
    onRollback(fn) {
      if (!stageActive) {
        throw new Error('RegionAction transaction boundary is closed');
      }
      if (isAsyncOrGeneratorFunction(fn) || !isSyncFunction(fn)) {
        throw new TypeError('tx.onRollback requires a synchronous function');
      }
      undoStack.push(fn);
    },
    onPublish(fn) {
      if (!stageActive) {
        throw new Error('RegionAction transaction boundary is closed');
      }
      if (isAsyncOrGeneratorFunction(fn) || !isSyncFunction(fn)) {
        throw new TypeError('tx.onPublish requires a synchronous function');
      }
      publishes.push(fn);
    },
  });

  let outcome;
  stageActive = true;
  try {
    outcome = stage(tx);
  } catch (err) {
    stageActive = false;
    return failWithRollback('stage', 'stage_threw', { error: toErrorMessage(err) });
  }
  stageActive = false;

  if (isThenable(outcome)) {
    return failWithRollback('stage', 'async_stage_not_supported');
  }
  const outcomeCheck = inspectPlainRecord(outcome, 'invalid_stage_result', STAGE_KEYS);
  if (!outcomeCheck.ok) {
    return failWithRollback('stage', outcomeCheck.reason);
  }

  // Register any returned rollback handler(s) BEFORE checking outcome.ok so rejected stages still undo them
  const returnedRollbacks = [];
  const rbCheck = collectSyncCallbacks(
    outcome.rollback,
    'invalid_rollback',
    'async_rollback_not_supported',
    returnedRollbacks
  );
  for (let i = 0; i < returnedRollbacks.length; i += 1) {
    undoStack.push(returnedRollbacks[i]);
  }
  if (!rbCheck.ok) {
    return failWithRollback('stage', rbCheck.reason);
  }

  if (outcome.ok === false) {
    let resultReason;
    if (outcome.result && typeof outcome.result === 'object') {
      const rProp = readOwnDataProperty(outcome.result, 'reason');
      if (rProp.ok && rProp.found && rProp.value !== undefined) {
        resultReason = rProp.value;
      } else {
        const cProp = readOwnDataProperty(outcome.result, 'code');
        if (cProp.ok && cProp.found) {
          resultReason = cProp.value;
        }
      }
    }
    const reason = resolveFailureReason(outcome.reason ?? resultReason, 'stage_rejected');
    return failWithRollback('stage', reason, {
      ...(outcome.code !== undefined ? { code: outcome.code } : {}),
      ...(outcome.result !== undefined ? { result: outcome.result } : {}),
    });
  }
  if (outcome.ok !== undefined && outcome.ok !== true) {
    return failWithRollback('stage', 'invalid_stage_ok');
  }

  const pubCheck = collectSyncCallbacks(
    outcome.publish,
    'invalid_publish',
    'async_publish_not_supported',
    publishes
  );
  if (!pubCheck.ok) {
    return failWithRollback('stage', pubCheck.reason);
  }

  if (outcome.skipRegion !== undefined && typeof outcome.skipRegion !== 'boolean') {
    return failWithRollback('stage', 'invalid_skip_region');
  }
  const skipRegion = outcome.skipRegion === true;
  const hasPair = outcome.regionKey !== undefined || outcome.spec !== undefined;
  const hasOps = outcome.operations !== undefined;

  let opEntry = null;
  if (skipRegion) {
    if (hasPair) {
      return failWithRollback('stage', 'ambiguous_region_action');
    }
    if (hasOps) {
      if (!Array.isArray(outcome.operations) || outcome.operations.length !== 0) {
        return failWithRollback('stage', 'ambiguous_region_action');
      }
    }
  } else if (hasPair && hasOps) {
    return failWithRollback('stage', 'ambiguous_region_action');
  } else if (hasPair) {
    if (
      !inspectPlainRecord(outcome.regionKey, 'invalid_region_operation').ok ||
      !inspectPlainRecord(outcome.spec, 'invalid_region_operation').ok
    ) {
      return failWithRollback('stage', 'invalid_region_operation');
    }
    opEntry = { regionKey: outcome.regionKey, spec: outcome.spec };
  } else if (hasOps) {
    if (!Array.isArray(outcome.operations)) {
      return failWithRollback('stage', 'invalid_region_operation');
    }
    if (outcome.operations.length === 0) {
      return failWithRollback('stage', 'missing_region_operation');
    }
    if (outcome.operations.length > 1) {
      return failWithRollback('stage', 'multiple_region_operations_unsupported');
    }
    if (!hasOwn(outcome.operations, 0)) {
      return failWithRollback('stage', 'invalid_region_operation');
    }
    const rawEntry = outcome.operations[0];
    if (
      !inspectPlainRecord(rawEntry, 'invalid_region_operation', OPERATION_ENTRY_KEYS).ok ||
      !inspectPlainRecord(rawEntry.regionKey, 'invalid_region_operation').ok ||
      !inspectPlainRecord(rawEntry.spec, 'invalid_region_operation').ok
    ) {
      return failWithRollback('stage', 'invalid_region_operation');
    }
    opEntry = { regionKey: rawEntry.regionKey, spec: rawEntry.spec };
  } else {
    return failWithRollback('stage', 'missing_region_operation');
  }

  let prepared = null;
  if (opEntry !== null) {
    let rawPrepared;
    try {
      rawPrepared = prepare(opEntry.regionKey, opEntry.spec);
    } catch (err) {
      return failWithRollback('prepare', 'prepare_threw', { error: toErrorMessage(err) });
    }
    if (isThenable(rawPrepared)) {
      return failWithRollback('prepare', 'async_prepare_not_supported');
    }
    if (!rawPrepared || typeof rawPrepared !== 'object' || Array.isArray(rawPrepared)) {
      return failWithRollback('prepare', 'invalid_prepare_result');
    }
    const okProp = readOwnDataProperty(rawPrepared, 'ok');
    if (!okProp.ok || !okProp.found) {
      return failWithRollback('prepare', 'invalid_prepare_result');
    }
    if (okProp.value === false) {
      const reasonProp = readOwnDataProperty(rawPrepared, 'reason');
      const storageProp = readOwnDataProperty(rawPrepared, 'storage');
      const reason = resolveFailureReason(reasonProp.ok ? reasonProp.value : undefined, 'region_prepare_rejected');
      return failWithRollback(
        'prepare',
        reason,
        storageProp.ok && storageProp.found && storageProp.value !== undefined
          ? { storage: storageProp.value }
          : undefined
      );
    }
    if (okProp.value !== true) {
      return failWithRollback('prepare', 'invalid_prepare_result');
    }
    const commitProp = readOwnDataProperty(rawPrepared, 'commit');
    const cancelProp = readOwnDataProperty(rawPrepared, 'cancel');
    if (!commitProp.ok || !cancelProp.ok || !isSyncFunction(commitProp.value) || !isSyncFunction(cancelProp.value)) {
      if (cancelProp.ok && isSyncFunction(cancelProp.value)) {
        tryCancelPrepared(cancelProp.value);
      }
      return failWithRollback('prepare', 'invalid_prepare_handle');
    }
    prepared = { commit: commitProp.value, cancel: cancelProp.value };
  }

  let committedOp = null;
  if (prepared !== null) {
    let commitOut;
    try {
      commitOut = prepared.commit();
    } catch (err) {
      tryCancelPrepared(prepared.cancel);
      return failWithRollback('commit', 'commit_threw', { error: toErrorMessage(err) });
    }
    if (isThenable(commitOut)) {
      tryCancelPrepared(prepared.cancel);
      return failWithRollback('commit', 'async_commit_not_supported');
    }
    if (!commitOut || typeof commitOut !== 'object' || Array.isArray(commitOut)) {
      tryCancelPrepared(prepared.cancel);
      return failWithRollback('commit', 'invalid_commit_result');
    }
    const commitOkProp = readOwnDataProperty(commitOut, 'ok');
    if (!commitOkProp.ok) {
      tryCancelPrepared(prepared.cancel);
      return failWithRollback('commit', 'invalid_commit_result');
    }
    if (commitOkProp.found && commitOkProp.value === false) {
      const reasonProp = readOwnDataProperty(commitOut, 'reason');
      const reason = resolveFailureReason(reasonProp.ok ? reasonProp.value : undefined, 'region_commit_rejected');
      tryCancelPrepared(prepared.cancel);
      return failWithRollback('commit', reason);
    }
    const opIdProp = readOwnDataProperty(commitOut, 'opId');
    const kindProp = readOwnDataProperty(commitOut, 'kind');
    const isCanonicalOp =
      opIdProp.ok &&
      kindProp.ok &&
      isNonEmptyString(opIdProp.value) &&
      isNonEmptyString(kindProp.value);
    const isExplicitOk = commitOkProp.found && commitOkProp.value === true;
    if (!isCanonicalOp && !isExplicitOk) {
      tryCancelPrepared(prepared.cancel);
      return failWithRollback('commit', 'invalid_commit_result');
    }
    committedOp = commitOut;
  }

  // Point of no return: region commit succeeded (or was explicitly skipped).
  // Never roll back or cancel from here on; isolate every post-commit publish exception.
  committed = true;

  for (let i = 0; i < guarded.length; i += 1) {
    const entry = guarded[i];
    if (typeof entry.service.commitSavepoint === 'function') {
      try {
        entry.service.commitSavepoint(entry.savepoint);
      } catch (err) {
        reportPublishError(err, { phase: 'commit_savepoint', index: i });
      }
    }
  }

  sharedPublishSink.sort((a, b) => a.order - b.order);
  for (let i = 0; i < sharedPublishSink.length; i += 1) {
    try {
      const out = sharedPublishSink[i].run();
      if (isThenable(out)) {
        reportPublishError(new Error('Deferred publish returned a Promise/thenable'), {
          phase: 'service_publish',
          index: i,
        });
      }
    } catch (err) {
      reportPublishError(err, { phase: 'service_publish', index: i });
    }
  }

  const operations = committedOp !== null ? Object.freeze([committedOp]) : Object.freeze([]);
  const publishContext = Object.freeze({
    operation: committedOp,
    operations,
    result: outcome.result,
    ...(skipRegion ? { regionSkipped: true } : {}),
  });

  for (let i = 0; i < publishes.length; i += 1) {
    try {
      const out = publishes[i](publishContext);
      if (isThenable(out)) {
        reportPublishError(new Error('Publish callback returned a Promise/thenable'), {
          phase: 'publish',
          index: i,
        });
      }
    } catch (err) {
      reportPublishError(err, { phase: 'publish', index: i });
    }
  }

  return Object.freeze({
    ok: true,
    result: outcome.result,
    operation: committedOp,
    operations,
    ...(skipRegion ? { regionSkipped: true } : {}),
    ...(publishErrors.length > 0 ? { publishErrors: Object.freeze(publishErrors) } : {}),
  });
}
