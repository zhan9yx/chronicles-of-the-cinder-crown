/**
 * @file src/features/FeatureLoader.js
 * Concurrent-safe lazy feature loader and lifecycle state machine implementing
 * src/contracts/Features.d.ts.
 *
 * Guarantees:
 * - Concurrent load(featureId) calls (e.g., 100x simultaneously) share a single
 *   in-flight Promise and instantiate the feature EXACTLY ONCE.
 * - Strict lifecycle state machine:
 *   DISABLED / UNLOADED -> LOADING -> READY -> ACTIVE <-> SUSPENDED -> DISPOSED (or FAILED).
 * - Dependency resolution and circular-dependency rejection run prior to module loading.
 * - Feature-scoped EventBus proxy + child ResourceScope guarantee deterministic teardown
 *   with zero leaked subscriptions or resources on dispose() or failed load rollback.
 */

import { ResourceScope } from '../core/ResourceScope.js';
import { FeatureFlags } from './FeatureFlags.js';
import {
  FEATURE_STATES,
  FeatureRegistry,
} from './FeatureRegistry.js';

const ALLOWED_TRANSITIONS = Object.freeze({
  [FEATURE_STATES.DISABLED]: new Set([
    FEATURE_STATES.UNLOADED,
    FEATURE_STATES.LOADING,
    FEATURE_STATES.DISPOSED,
  ]),
  [FEATURE_STATES.UNLOADED]: new Set([
    FEATURE_STATES.DISABLED,
    FEATURE_STATES.LOADING,
    FEATURE_STATES.FAILED,
    FEATURE_STATES.DISPOSED,
  ]),
  [FEATURE_STATES.LOADING]: new Set([
    FEATURE_STATES.READY,
    FEATURE_STATES.FAILED,
    FEATURE_STATES.DISPOSED,
  ]),
  [FEATURE_STATES.READY]: new Set([
    FEATURE_STATES.ACTIVE,
    FEATURE_STATES.SUSPENDED,
    FEATURE_STATES.FAILED,
    FEATURE_STATES.DISPOSED,
  ]),
  [FEATURE_STATES.ACTIVE]: new Set([
    FEATURE_STATES.SUSPENDED,
    FEATURE_STATES.FAILED,
    FEATURE_STATES.DISPOSED,
  ]),
  [FEATURE_STATES.SUSPENDED]: new Set([
    FEATURE_STATES.ACTIVE,
    FEATURE_STATES.FAILED,
    FEATURE_STATES.DISPOSED,
  ]),
  [FEATURE_STATES.FAILED]: new Set([
    FEATURE_STATES.UNLOADED,
    FEATURE_STATES.LOADING,
    FEATURE_STATES.DISABLED,
    FEATURE_STATES.DISPOSED,
  ]),
  [FEATURE_STATES.DISPOSED]: new Set([
    FEATURE_STATES.UNLOADED,
    FEATURE_STATES.LOADING,
    FEATURE_STATES.DISABLED,
  ]),
});

export class FeatureLoadError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   * @param {object} [details]
   */
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'FeatureLoadError';
    this.code = code;
    this.featureId = details.featureId ?? null;
    this.cause = details.cause ?? null;
  }
}

function defaultErrorLogger(err, context) {
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(`[FeatureLoader] Error in feature "${context.featureId}" (${context.phase}):`, err);
  }
}

function createScopedEventBusProxy(eventBus, ownerTag) {
  if (!eventBus) return null;
  return Object.freeze({
    publish: (event) => eventBus.publish(event),
    emit: (event) => (typeof eventBus.emit === 'function' ? eventBus.emit(event) : eventBus.publish(event)),
    publishBatch: (events) => eventBus.publishBatch(events),
    subscribe: (eventType, listener) => eventBus.subscribe(eventType, listener, ownerTag),
    subscribeAll: (listener) => eventBus.subscribeAll(listener, ownerTag),
    unsubscribeByOwner: () => eventBus.unsubscribeByOwner(ownerTag),
    getLastSequence: () => eventBus.getLastSequence(),
    getSubscriberCount: (eventType) => eventBus.getSubscriberCount(eventType),
    dispose: () => eventBus.unsubscribeByOwner(ownerTag),
  });
}

function adaptModuleToFeature(definition, mod, ctx) {
  if (typeof definition.createInstance === 'function') {
    const custom = definition.createInstance(mod, ctx);
    if (custom && typeof custom === 'object') {
      return custom;
    }
  }

  let candidate = mod;
  if (mod && typeof mod === 'object') {
    if (typeof mod.createFeature === 'function') {
      candidate = mod.createFeature(ctx);
    } else if (typeof mod.default === 'function') {
      const DefaultExport = mod.default;
      const isClass =
        typeof DefaultExport.prototype === 'object' &&
        DefaultExport.prototype !== null &&
        Object.getOwnPropertyNames(DefaultExport.prototype).length > 1;
      candidate = isClass ? new DefaultExport(ctx) : DefaultExport(ctx);
    } else if (mod.default && typeof mod.default === 'object') {
      candidate = mod.default;
    }
  }

  if (candidate && typeof candidate === 'object') {
    // Wrap if missing any GameFeature methods while preserving original instance reference.
    if (
      typeof candidate.initialize === 'function' &&
      typeof candidate.activate === 'function' &&
      typeof candidate.dispose === 'function'
    ) {
      return candidate;
    }
    return {
      id: definition.id,
      tier: definition.tier,
      dependencies: definition.dependencies,
      moduleExports: candidate,
      async initialize(initCtx) {
        if (typeof candidate.initialize === 'function') {
          await candidate.initialize(initCtx);
        }
      },
      async activate() {
        if (typeof candidate.activate === 'function') {
          await candidate.activate();
        }
      },
      suspend() {
        if (typeof candidate.suspend === 'function') {
          candidate.suspend();
        }
      },
      serialize() {
        return typeof candidate.serialize === 'function' ? candidate.serialize() : null;
      },
      async restore(snapshot) {
        if (typeof candidate.restore === 'function') {
          await candidate.restore(snapshot);
        }
      },
      async dispose() {
        if (typeof candidate.dispose === 'function') {
          await candidate.dispose();
        }
      },
    };
  }

  throw new FeatureLoadError(
    'LOAD_FAILED',
    `Feature "${definition.id}" loader did not return a valid feature module or instance`,
    { featureId: definition.id }
  );
}

export class FeatureLoader {
  /**
   * @param {object} [options]
   * @param {FeatureRegistry} [options.registry]
   * @param {FeatureFlags} [options.flags]
   * @param {string} [options.sessionId='default']
   * @param {import('../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {ResourceScope | null} [options.resourceScope=null]
   * @param {(info: { featureId: string, sessionId: string, events: object | null, resources: ResourceScope }) => object} [options.createContext]
   * @param {(err: unknown, context: { featureId: string, phase: string }) => void} [options.onError]
   */
  constructor(options = {}) {
    this._registry = options.registry instanceof FeatureRegistry
      ? options.registry
      : new FeatureRegistry();
    this._flags = options.flags instanceof FeatureFlags
      ? options.flags
      : new FeatureFlags();
    this._sessionId =
      typeof options.sessionId === 'string' && options.sessionId.trim().length > 0
        ? options.sessionId
        : 'default';
    this._eventBus = options.eventBus ?? null;
    this._onError = typeof options.onError === 'function' ? options.onError : defaultErrorLogger;
    this._createContext = typeof options.createContext === 'function' ? options.createContext : null;

    if (options.resourceScope instanceof ResourceScope) {
      this._ownsRootScope = false;
      this._rootScope = options.resourceScope;
    } else {
      this._ownsRootScope = true;
      this._rootScope = new ResourceScope(`features:${this._sessionId}`, {
        sessionId: this._sessionId,
        onError: (err, ctx) => this._onError(err, { featureId: ctx.scopeId, phase: 'resource_dispose' }),
      });
    }

    /** @type {Map<string, object>} */
    this._records = new Map();
    /** @type {Map<string, Promise<object>>} */
    this._inFlight = new Map();
    this._disposed = false;
  }

  get sessionId() {
    return this._sessionId;
  }

  get registry() {
    return this._registry;
  }

  get flags() {
    return this._flags;
  }

  get resourceScope() {
    return this._rootScope;
  }

  get disposed() {
    return this._disposed;
  }

  _ownerTag(featureId) {
    return `feature:${this._sessionId}:${featureId}`;
  }

  _emitLifecycleEvent(type, featureId, extraPayload = {}) {
    if (!this._eventBus || this._eventBus.disposed) return;
    this._eventBus.publish({
      type,
      category: 'feature',
      sessionId: this._sessionId,
      payload: {
        featureId,
        sessionId: this._sessionId,
        ...extraPayload,
      },
    });
  }

  _ensureRecord(featureId) {
    let record = this._records.get(featureId);
    if (!record) {
      const enabled = this._isFeatureEnabled(featureId);
      const initialState = enabled ? FEATURE_STATES.UNLOADED : FEATURE_STATES.DISABLED;
      record = {
        id: featureId,
        state: initialState,
        stateHistory: [initialState],
        instance: null,
        scope: null,
        context: null,
        loadAttempts: 0,
        instanceCount: 0,
        lastError: null,
      };
      this._records.set(featureId, record);
    }
    return record;
  }

  _isFeatureEnabled(featureId) {
    if (this._flags.has(featureId)) {
      return this._flags.isEnabled(featureId);
    }
    const def = this._registry.get(featureId);
    return def ? def.enabledByDefault !== false : false;
  }

  _transition(record, nextState) {
    const prevState = record.state;
    if (prevState === nextState) return;
    const allowed = ALLOWED_TRANSITIONS[prevState];
    if (!allowed || !allowed.has(nextState)) {
      throw new FeatureLoadError(
        'INVALID_TRANSITION',
        `Invalid feature state transition for "${record.id}": ${prevState} -> ${nextState}`,
        { featureId: record.id }
      );
    }
    record.state = nextState;
    record.stateHistory.push(nextState);
  }

  _buildContext(featureId, featureScope) {
    const ownerTag = this._ownerTag(featureId);
    const scopedEvents = createScopedEventBusProxy(this._eventBus, ownerTag);
    const base = {
      sessionId: this._sessionId,
      featureId,
      events: scopedEvents,
      resources: featureScope,
    };
    if (this._createContext) {
      const custom = this._createContext(base);
      return Object.freeze({ ...base, ...custom, sessionId: this._sessionId, resources: featureScope, events: scopedEvents });
    }
    return Object.freeze(base);
  }

  _cleanupFeatureResources(featureId, record) {
    const ownerTag = this._ownerTag(featureId);
    if (this._eventBus && !this._eventBus.disposed) {
      this._eventBus.unsubscribeByOwner(ownerTag);
    }
    if (record.scope && !record.scope.disposed) {
      record.scope.dispose();
    }
    record.scope = null;
    record.context = null;
  }

  /**
   * Returns current lifecycle state of a feature.
   */
  getState(featureId) {
    const existing = this._records.get(featureId);
    if (existing) {
      if (existing.state === FEATURE_STATES.UNLOADED && !this._isFeatureEnabled(featureId)) {
        return FEATURE_STATES.DISABLED;
      }
      if (existing.state === FEATURE_STATES.DISABLED && this._isFeatureEnabled(featureId)) {
        return FEATURE_STATES.UNLOADED;
      }
      return existing.state;
    }
    if (!this._registry.has(featureId)) {
      return FEATURE_STATES.UNLOADED;
    }
    return this._isFeatureEnabled(featureId) ? FEATURE_STATES.UNLOADED : FEATURE_STATES.DISABLED;
  }

  getInstance(featureId) {
    return this._records.get(featureId)?.instance ?? null;
  }

  getRecord(featureId) {
    const record = this._records.get(featureId);
    if (!record) return null;
    return {
      id: record.id,
      state: record.state,
      stateHistory: [...record.stateHistory],
      instance: record.instance,
      loadAttempts: record.loadAttempts,
      instanceCount: record.instanceCount,
      lastError: record.lastError,
      resourceStats: record.scope ? record.scope.getStats() : null,
    };
  }

  /**
   * Lazy-loads, initializes, and activates a feature (plus all transitive dependencies).
   * Concurrent calls for the same featureId ALWAYS share a single in-flight Promise
   * and create at most one instance.
   *
   * @param {string} featureId
   * @param {{ activate?: boolean, ignoreFlag?: boolean }} [options]
   * @returns {Promise<object>} The loaded feature instance.
   */
  load(featureId, options = {}) {
    if (this._disposed) {
      return Promise.reject(
        new FeatureLoadError('LOADER_DISPOSED', `Cannot load feature "${featureId}" on a disposed FeatureLoader`, {
          featureId,
        })
      );
    }

    // Fast path 1: coalesce concurrent loads onto the exact same in-flight Promise.
    if (this._inFlight.has(featureId)) {
      return this._inFlight.get(featureId);
    }

    const definition = this._registry.get(featureId);
    if (!definition) {
      return Promise.reject(
        new FeatureLoadError('UNKNOWN_FEATURE', `Feature "${featureId}" is not registered`, {
          featureId,
        })
      );
    }

    const record = this._ensureRecord(featureId);

    // Fast path 2: already active -> return existing singleton instance.
    if (record.state === FEATURE_STATES.ACTIVE && record.instance) {
      return Promise.resolve(record.instance);
    }

    // Fast path 3: already ready or suspended -> activate without re-creating.
    if (
      (record.state === FEATURE_STATES.READY || record.state === FEATURE_STATES.SUSPENDED) &&
      record.instance
    ) {
      if (options.activate === false) {
        return Promise.resolve(record.instance);
      }
      return this.activate(featureId);
    }

    // Gate check: feature flag must be enabled unless ignoreFlag is explicitly set.
    if (options.ignoreFlag !== true && !this._isFeatureEnabled(featureId)) {
      if (record.state !== FEATURE_STATES.DISABLED) {
        this._transition(record, FEATURE_STATES.DISABLED);
      }
      return Promise.reject(
        new FeatureLoadError('FEATURE_DISABLED', `Feature "${featureId}" is disabled by FeatureFlags`, {
          featureId,
        })
      );
    }

    // Static dependency graph & circular dependency validation BEFORE starting load.
    let loadOrder;
    try {
      loadOrder = this._registry.resolveDependencies(featureId);
    } catch (depErr) {
      record.lastError = depErr;
      if (record.state !== FEATURE_STATES.FAILED) {
        if (record.state === FEATURE_STATES.DISABLED) {
          this._transition(record, FEATURE_STATES.UNLOADED);
        }
        this._transition(record, FEATURE_STATES.FAILED);
      }
      this._emitLifecycleEvent('feature.failed', featureId, {
        code: depErr.code ?? 'DEPENDENCY_FAILED',
        message: depErr.message,
      });
      return Promise.reject(depErr);
    }

    // Synchronously transition to LOADING and register in-flight Promise BEFORE any await.
    if (record.state === FEATURE_STATES.DISABLED) {
      this._transition(record, FEATURE_STATES.UNLOADED);
    }
    this._transition(record, FEATURE_STATES.LOADING);
    record.loadAttempts += 1;
    record.lastError = null;

    const promise = (async () => {
      let featureScope = null;
      try {
        // 1. Load transitive dependencies first in topological order.
        const dependencyIds = loadOrder.slice(0, -1);
        for (const depId of dependencyIds) {
          try {
            await this.load(depId, options);
          } catch (depErr) {
            throw new FeatureLoadError(
              'DEPENDENCY_FAILED',
              `Feature "${featureId}" failed because dependency "${depId}" failed to load: ${depErr.message}`,
              { featureId, cause: depErr }
            );
          }
        }

        if (this._disposed || record.state === FEATURE_STATES.DISPOSED) {
          throw new FeatureLoadError('LOADER_DISPOSED', `Feature "${featureId}" was disposed during loading`, {
            featureId,
          });
        }

        // 2. Dynamically import the feature module.
        const mod = await definition.load();

        if (this._disposed || record.state === FEATURE_STATES.DISPOSED) {
          throw new FeatureLoadError('LOADER_DISPOSED', `Feature "${featureId}" was disposed during loading`, {
            featureId,
          });
        }

        // 3. Allocate child ResourceScope and least-privilege FeatureContext.
        featureScope = this._rootScope.createChildScope(
          `feature:${featureId}:${record.loadAttempts}`,
          {
            sessionId: this._sessionId,
            featureId,
          }
        );
        const context = this._buildContext(featureId, featureScope);

        // 4. Instantiate and initialize the feature.
        const instance = adaptModuleToFeature(definition, mod, context);
        record.scope = featureScope;
        record.context = context;
        record.instance = instance;
        record.instanceCount += 1;

        if (typeof instance.initialize === 'function') {
          await instance.initialize(context);
        }

        this._transition(record, FEATURE_STATES.READY);
        this._emitLifecycleEvent('feature.ready', featureId, { tier: definition.tier });

        // 5. Activate unless caller explicitly requested initialize-only.
        if (options.activate !== false) {
          if (typeof instance.activate === 'function') {
            await instance.activate();
          }
          this._transition(record, FEATURE_STATES.ACTIVE);
          this._emitLifecycleEvent('feature.activated', featureId, { tier: definition.tier });
        }

        return instance;
      } catch (err) {
        record.lastError = err;
        record.instance = null;
        if (featureScope && !featureScope.disposed) {
          featureScope.dispose();
        }
        this._cleanupFeatureResources(featureId, record);

        if (record.state !== FEATURE_STATES.DISPOSED && record.state !== FEATURE_STATES.FAILED) {
          this._transition(record, FEATURE_STATES.FAILED);
        }
        this._onError(err, { featureId, phase: 'load' });
        this._emitLifecycleEvent('feature.failed', featureId, {
          code: err.code ?? 'LOAD_FAILED',
          message: err instanceof Error ? err.message : String(err),
        });
        throw err;
      } finally {
        this._inFlight.delete(featureId);
      }
    })();

    this._inFlight.set(featureId, promise);
    return promise;
  }

  /**
   * Activate a READY or SUSPENDED feature without re-importing or re-initializing it.
   */
  async activate(featureId) {
    const record = this._records.get(featureId);
    if (!record || !record.instance) {
      throw new FeatureLoadError('INVALID_TRANSITION', `Cannot activate unloaded feature "${featureId}"`, {
        featureId,
      });
    }
    if (record.state === FEATURE_STATES.ACTIVE) {
      return record.instance;
    }
    if (record.state !== FEATURE_STATES.READY && record.state !== FEATURE_STATES.SUSPENDED) {
      throw new FeatureLoadError(
        'INVALID_TRANSITION',
        `Cannot activate feature "${featureId}" from state "${record.state}"`,
        { featureId }
      );
    }

    try {
      if (typeof record.instance.activate === 'function') {
        await record.instance.activate();
      }
      this._transition(record, FEATURE_STATES.ACTIVE);
      this._emitLifecycleEvent('feature.activated', featureId);
      return record.instance;
    } catch (err) {
      record.lastError = err;
      this._transition(record, FEATURE_STATES.FAILED);
      this._onError(err, { featureId, phase: 'activate' });
      this._emitLifecycleEvent('feature.failed', featureId, {
        code: 'ACTIVATE_FAILED',
        message: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  /**
   * Resume a SUSPENDED feature (alias for activate without re-initialization).
   */
  resume(featureId) {
    return this.activate(featureId);
  }

  /**
   * Suspend an ACTIVE feature without destroying its instance or save data.
   */
  suspend(featureId) {
    const record = this._records.get(featureId);
    if (!record || !record.instance) {
      throw new FeatureLoadError('INVALID_TRANSITION', `Cannot suspend unloaded feature "${featureId}"`, {
        featureId,
      });
    }
    if (record.state === FEATURE_STATES.SUSPENDED) {
      return;
    }
    if (record.state !== FEATURE_STATES.ACTIVE) {
      throw new FeatureLoadError(
        'INVALID_TRANSITION',
        `Cannot suspend feature "${featureId}" from state "${record.state}"`,
        { featureId }
      );
    }

    if (typeof record.instance.suspend === 'function') {
      record.instance.suspend();
    }
    this._transition(record, FEATURE_STATES.SUSPENDED);
    this._emitLifecycleEvent('feature.suspended', featureId);
  }

  /**
   * Serialize a loaded feature's state slice.
   */
  serialize(featureId) {
    const record = this._records.get(featureId);
    if (!record || !record.instance || typeof record.instance.serialize !== 'function') {
      return null;
    }
    return record.instance.serialize();
  }

  /**
   * Restore a feature's state slice (loading the feature first if not yet loaded).
   */
  async restore(featureId, snapshot) {
    const instance = this.getInstance(featureId) ?? (await this.load(featureId));
    if (typeof instance.restore === 'function') {
      await instance.restore(snapshot);
    }
    return instance;
  }

  /**
   * Deterministically dispose a single feature, releasing its ResourceScope and
   * unsubscribing all EventBus listeners registered by that feature.
   */
  async dispose(featureId) {
    const inFlight = this._inFlight.get(featureId);
    if (inFlight) {
      try {
        await inFlight;
      } catch (_err) {
        // Ignore load failure while disposing.
      }
    }

    const record = this._records.get(featureId);
    if (!record) return;
    if (record.state === FEATURE_STATES.DISPOSED) return;

    const instance = record.instance;
    record.instance = null;

    if (instance && typeof instance.dispose === 'function') {
      try {
        await instance.dispose();
      } catch (err) {
        this._onError(err, { featureId, phase: 'dispose' });
      }
    }

    this._cleanupFeatureResources(featureId, record);

    if (record.state !== FEATURE_STATES.DISPOSED) {
      this._transition(record, FEATURE_STATES.DISPOSED);
    }
    this._emitLifecycleEvent('feature.disposed', featureId);
  }

  /**
   * Disposes all loaded features in reverse dependency order (dependents before dependencies),
   * releases owned ResourceScope, and zeroes feature subscriptions.
   */
  async disposeAll() {
    this._disposed = true;

    const ids = Array.from(this._records.keys());
    // Compute reverse topological disposal order so dependents tear down before dependencies.
    const visited = new Set();
    const disposeOrder = [];

    const visit = (id) => {
      if (visited.has(id)) return;
      visited.add(id);
      for (const dependentId of this._registry.getDependents(id)) {
        if (this._records.has(dependentId)) {
          visit(dependentId);
        }
      }
      disposeOrder.push(id);
    };

    for (const id of ids) {
      visit(id);
    }

    for (const id of disposeOrder) {
      await this.dispose(id);
    }

    if (this._ownsRootScope && !this._rootScope.disposed) {
      this._rootScope.dispose();
    }
  }
}

export function createFeatureLoader(options = {}) {
  return new FeatureLoader(options);
}
