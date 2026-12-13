/**
 * @file src/core/ResourceScope.js
 * Deterministic, reference-counted resource ownership scope implementing
 * src/contracts/Assets.d.ts.
 *
 * Tracks geometries, materials, textures, meshes, listeners, timers, child scopes,
 * and custom disposables bound to a sessionId or featureId.
 *
 * Guarantees:
 * - Every tracked handle is disposed AT MOST ONCE.
 * - releaseAll() / dispose() catches and logs individual disposal errors without
 *   aborting cleanup of remaining resources, and zeroes all tracked counts.
 */

const VALID_RESOURCE_KINDS = new Set([
  'geometry',
  'material',
  'texture',
  'shader',
  'audio',
  'worker',
  'dom',
  'mesh',
  'atlas_page',
  'other',
]);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function defaultErrorLogger(err, context) {
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(
      `[ResourceScope:${context.scopeId}] Disposal error for ${context.label}:`,
      err
    );
  }
}

function inferResourceKind(resource) {
  if (!resource || typeof resource !== 'object') return 'other';
  if (resource.isBufferGeometry === true || resource.isGeometry === true) return 'geometry';
  if (resource.isMaterial === true) return 'material';
  if (resource.isTexture === true) return 'texture';
  if (resource.isMesh === true || resource.isObject3D === true) return 'mesh';
  if (typeof resource.terminate === 'function') return 'worker';
  if (typeof resource.nodeType === 'number') return 'dom';
  return 'other';
}

function defaultDisposeResource(resource) {
  if (resource === null || resource === undefined) return;
  if (typeof resource === 'function') {
    resource();
    return;
  }
  if (typeof resource === 'object') {
    if (resource.parent && typeof resource.parent.remove === 'function') {
      resource.parent.remove(resource);
    }
    if (typeof resource.dispose === 'function') {
      resource.dispose();
    } else if (typeof resource.terminate === 'function') {
      resource.terminate();
    } else if (typeof resource.close === 'function') {
      resource.close();
    } else if (typeof resource.unsubscribe === 'function') {
      resource.unsubscribe();
    }
  }
}

export class ResourceScope {
  /**
   * @param {string | object} [idOrOptions='scope']
   * @param {object} [options]
   * @param {string | null} [options.parentId=null]
   * @param {string | null} [options.sessionId=null]
   * @param {string | null} [options.featureId=null]
   * @param {(err: unknown, context: { scopeId: string, label: string, handleId?: string, kind?: string }) => void} [options.onError]
   */
  constructor(idOrOptions = 'scope', options = {}) {
    let config;
    if (typeof idOrOptions === 'object' && idOrOptions !== null) {
      config = { ...idOrOptions };
    } else {
      config = { ...options, id: idOrOptions };
    }

    this._id = isNonEmptyString(config.id) ? config.id : 'scope';
    this._parentId = isNonEmptyString(config.parentId) ? config.parentId : null;
    this._sessionId = isNonEmptyString(config.sessionId) ? config.sessionId : null;
    this._featureId = isNonEmptyString(config.featureId) ? config.featureId : null;
    this._onError = typeof config.onError === 'function' ? config.onError : defaultErrorLogger;
    this._onDetachFromParent =
      typeof config._onDetachFromParent === 'function' ? config._onDetachFromParent : null;

    /** @type {Map<string, object>} handleId -> internal entry */
    this._entries = new Map();
    /** @type {Map<object, object>} resource -> internal entry */
    this._byResource = new Map();
    /** @type {Map<string, object>} sharedKey -> internal entry */
    this._bySharedKey = new Map();
    /** @type {Set<() => void>} */
    this._disposeCallbacks = new Set();
    /** @type {Map<string, ResourceScope>} */
    this._children = new Map();

    this._nextHandleSeq = 1;
    this._disposed = false;
    this._releasing = false;
    this._errorsCount = 0;
  }

  get id() {
    return this._id;
  }

  get parentId() {
    return this._parentId;
  }

  get sessionId() {
    return this._sessionId;
  }

  get featureId() {
    return this._featureId;
  }

  get disposed() {
    return this._disposed;
  }

  _assertNotDisposed(operation) {
    if (this._disposed) {
      throw new Error(`ResourceScope "${this._id}" is already disposed (cannot call ${operation})`);
    }
  }

  _disposeEntry(entry, errorsCollector = null) {
    if (entry.disposed) {
      return false;
    }
    entry.disposed = true;
    entry.refCount = 0;

    this._entries.delete(entry.id);
    if (entry.resource !== null && typeof entry.resource === 'object') {
      if (this._byResource.get(entry.resource) === entry) {
        this._byResource.delete(entry.resource);
      }
    }
    if (entry.sharedKey !== null && this._bySharedKey.get(entry.sharedKey) === entry) {
      this._bySharedKey.delete(entry.sharedKey);
    }

    const resourceRef = entry.resource;
    const disposeFn = entry.disposeFn;
    entry.resource = null;

    try {
      if (typeof disposeFn === 'function') {
        disposeFn(resourceRef);
      } else {
        defaultDisposeResource(resourceRef);
      }
    } catch (err) {
      this._errorsCount += 1;
      const context = {
        scopeId: this._id,
        label: `${entry.kind}:${entry.id}`,
        handleId: entry.id,
        kind: entry.kind,
      };
      this._onError(err, context);
      if (errorsCollector) {
        errorsCollector.push({ handleId: entry.id, kind: entry.kind, error: err });
      }
    }

    return true;
  }

  /**
   * Retain and track a resource inside this scope. If the same sharedKey or object
   * reference is already active in this scope, increments its refCount and returns
   * the existing ResourceHandle.
   *
   * @template {object} T
   * @param {T} resource
   * @param {object} [meta]
   * @param {string} [meta.id]
   * @param {string} [meta.kind]
   * @param {number} [meta.estimatedGpuBytes]
   * @param {string} [meta.sharedKey]
   * @param {(resource: T) => void} [meta.disposeFn]
   * @param {string} [meta.category]
   */
  retain(resource, meta = {}) {
    this._assertNotDisposed('retain');
    if (resource === null || (typeof resource !== 'object' && typeof resource !== 'function')) {
      throw new TypeError('ResourceScope.retain requires a non-null object or disposable function');
    }

    const sharedKey = isNonEmptyString(meta.sharedKey) ? meta.sharedKey : null;
    if (sharedKey !== null && this._bySharedKey.has(sharedKey)) {
      const existing = this._bySharedKey.get(sharedKey);
      if (!existing.disposed) {
        existing.handle.retain();
        return existing.handle;
      }
    }

    if (typeof resource === 'object' && this._byResource.has(resource)) {
      const existing = this._byResource.get(resource);
      if (!existing.disposed) {
        existing.handle.retain();
        return existing.handle;
      }
    }

    const requestedKind = meta.kind ?? inferResourceKind(resource);
    const kind = VALID_RESOURCE_KINDS.has(requestedKind) ? requestedKind : 'other';
    const handleId = isNonEmptyString(meta.id)
      ? meta.id
      : `${this._id}_${kind}_${this._nextHandleSeq++}`;

    const estimatedGpuBytes =
      typeof meta.estimatedGpuBytes === 'number' &&
      Number.isFinite(meta.estimatedGpuBytes) &&
      meta.estimatedGpuBytes >= 0
        ? meta.estimatedGpuBytes
        : 0;

    const entry = {
      id: handleId,
      kind,
      category: isNonEmptyString(meta.category) ? meta.category : kind,
      ownerScopeId: this._id,
      sharedKey,
      refCount: 1,
      disposed: false,
      estimatedGpuBytes,
      resource,
      disposeFn: typeof meta.disposeFn === 'function' ? meta.disposeFn : null,
      handle: null,
    };

    const scope = this;
    const handle = {
      get id() {
        return entry.id;
      },
      get kind() {
        return entry.kind;
      },
      get ownerScopeId() {
        return entry.ownerScopeId;
      },
      get sharedKey() {
        return entry.sharedKey;
      },
      get refCount() {
        return entry.refCount;
      },
      get disposed() {
        return entry.disposed;
      },
      get estimatedGpuBytes() {
        return entry.disposed ? 0 : entry.estimatedGpuBytes;
      },
      get value() {
        return entry.disposed ? null : entry.resource;
      },
      retain() {
        if (entry.disposed) {
          throw new Error(`Cannot retain already disposed ResourceHandle "${entry.id}"`);
        }
        entry.refCount += 1;
        return entry.refCount;
      },
      release() {
        if (entry.disposed) return 0;
        entry.refCount -= 1;
        if (entry.refCount <= 0) {
          scope._disposeEntry(entry);
          return 0;
        }
        return entry.refCount;
      },
      dispose() {
        scope._disposeEntry(entry);
      },
    };

    entry.handle = handle;
    this._entries.set(handleId, entry);
    if (typeof resource === 'object') {
      this._byResource.set(resource, entry);
    }
    if (sharedKey !== null) {
      this._bySharedKey.set(sharedKey, entry);
    }

    return handle;
  }

  /**
   * Ergonomic alias for retain(resource, meta).
   */
  track(resource, meta = {}) {
    return this.retain(resource, meta);
  }

  trackGeometry(geometry, meta = {}) {
    return this.retain(geometry, { ...meta, kind: 'geometry', category: 'geometry' });
  }

  trackMaterial(material, meta = {}) {
    return this.retain(material, { ...meta, kind: 'material', category: 'material' });
  }

  trackTexture(texture, meta = {}) {
    return this.retain(texture, { ...meta, kind: 'texture', category: 'texture' });
  }

  /**
   * Track a custom disposable object ({ dispose() {} }) or cleanup callback (() => void).
   */
  trackDisposable(disposable, meta = {}) {
    this._assertNotDisposed('trackDisposable');
    if (typeof disposable === 'function') {
      const wrapper = { dispose: disposable };
      return this.retain(wrapper, {
        ...meta,
        kind: meta.kind ?? 'other',
        category: meta.category ?? 'disposable',
        disposeFn: () => disposable(),
      });
    }
    if (disposable && typeof disposable === 'object') {
      return this.retain(disposable, {
        ...meta,
        kind: meta.kind ?? 'other',
        category: meta.category ?? 'disposable',
      });
    }
    throw new TypeError('trackDisposable requires a function or disposable object');
  }

  /**
   * Track either:
   * - An EventBus/subscription unsubscribe function: trackListener(unsubFn)
   * - A DOM/EventTarget listener: trackListener(target, eventName, handler, options)
   */
  trackListener(targetOrUnsub, eventName, handler, options) {
    this._assertNotDisposed('trackListener');

    if (typeof targetOrUnsub === 'function' && eventName === undefined) {
      const unsub = targetOrUnsub;
      const wrapper = { unsubscribe: unsub };
      return this.retain(wrapper, {
        kind: 'other',
        category: 'listener',
        disposeFn: () => unsub(),
      });
    }

    const target = targetOrUnsub;
    if (!target || typeof target !== 'object') {
      throw new TypeError('trackListener requires an EventTarget or unsubscribe function');
    }
    if (!isNonEmptyString(eventName) || typeof handler !== 'function') {
      throw new TypeError('trackListener(target, eventName, handler) requires valid eventName and handler');
    }

    const alreadyAttached = Boolean(options && typeof options === 'object' && options.alreadyAttached);
    const listenerOptions =
      options && typeof options === 'object' && 'listenerOptions' in options
        ? options.listenerOptions
        : (alreadyAttached ? undefined : options);

    if (!alreadyAttached) {
      if (typeof target.addEventListener === 'function') {
        target.addEventListener(eventName, handler, listenerOptions);
      } else if (typeof target.on === 'function') {
        target.on(eventName, handler);
      } else {
        throw new TypeError('Target does not support addEventListener or on');
      }
    }

    const token = { target, eventName, handler };
    return this.retain(token, {
      kind: 'dom',
      category: 'listener',
      disposeFn: () => {
        if (typeof target.removeEventListener === 'function') {
          target.removeEventListener(eventName, handler, listenerOptions);
        } else if (typeof target.off === 'function') {
          target.off(eventName, handler);
        } else if (typeof target.removeListener === 'function') {
          target.removeListener(eventName, handler);
        }
      },
    });
  }

  /**
   * Track an existing timer ID returned by setTimeout or setInterval.
   *
   * @param {unknown} timerId
   * @param {'timeout' | 'interval'} [timerType='timeout']
   */
  trackTimer(timerId, timerType = 'timeout') {
    this._assertNotDisposed('trackTimer');
    const token = { timerId, timerType };
    return this.retain(token, {
      kind: 'other',
      category: 'timer',
      disposeFn: () => {
        if (timerType === 'interval') {
          clearInterval(timerId);
        } else {
          clearTimeout(timerId);
        }
      },
    });
  }

  /**
   * Schedule and automatically track a timeout owned by this scope.
   */
  setTimeout(callback, delayMs = 0, ...args) {
    this._assertNotDisposed('setTimeout');
    if (typeof callback !== 'function') {
      throw new TypeError('ResourceScope.setTimeout requires a callback function');
    }
    let handle = null;
    let fired = false;
    const timerId = setTimeout(() => {
      fired = true;
      if (handle && !handle.disposed) {
        // Release handle without re-clearing an already-fired timer.
        const entry = this._entries.get(handle.id);
        if (entry) {
          entry.disposeFn = () => {};
          this._disposeEntry(entry);
        }
      }
      callback(...args);
    }, delayMs);

    const token = { timerId, timerType: 'timeout' };
    handle = this.retain(token, {
      kind: 'other',
      category: 'timer',
      disposeFn: () => {
        if (!fired) {
          clearTimeout(timerId);
        }
      },
    });
    return handle;
  }

  /**
   * Schedule and automatically track an interval owned by this scope.
   */
  setInterval(callback, intervalMs, ...args) {
    this._assertNotDisposed('setInterval');
    if (typeof callback !== 'function') {
      throw new TypeError('ResourceScope.setInterval requires a callback function');
    }
    const timerId = setInterval(() => {
      callback(...args);
    }, intervalMs);
    return this.trackTimer(timerId, 'interval');
  }

  /**
   * Decrement refCount for a handle, tracked resource object, handle ID, or sharedKey.
   *
   * @param {object | string} resourceOrId
   */
  release(resourceOrId) {
    if (resourceOrId === null || resourceOrId === undefined) return;
    let entry = null;
    if (typeof resourceOrId === 'string') {
      entry = this._entries.get(resourceOrId) ?? this._bySharedKey.get(resourceOrId) ?? null;
    } else if (typeof resourceOrId === 'object') {
      if (typeof resourceOrId.id === 'string' && this._entries.has(resourceOrId.id)) {
        entry = this._entries.get(resourceOrId.id);
      } else {
        entry = this._byResource.get(resourceOrId) ?? null;
      }
    }
    if (entry && !entry.disposed) {
      entry.handle.release();
    }
  }

  /**
   * Register a cleanup callback executed on releaseAll()/dispose().
   * Returns a cancellation function.
   *
   * @param {() => void} callback
   * @returns {() => void}
   */
  onDispose(callback) {
    this._assertNotDisposed('onDispose');
    if (typeof callback !== 'function') {
      throw new TypeError('ResourceScope.onDispose requires a callback function');
    }
    this._disposeCallbacks.add(callback);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      this._disposeCallbacks.delete(callback);
    };
  }

  /**
   * Create a nested ResourceScope whose lifecycle is automatically bound to this scope.
   *
   * @param {string} childId
   * @param {object} [childOptions]
   * @returns {ResourceScope}
   */
  createChildScope(childId, childOptions = {}) {
    this._assertNotDisposed('createChildScope');
    const id = isNonEmptyString(childId) ? childId : `${this._id}:child_${this._nextHandleSeq++}`;
    if (this._children.has(id)) {
      throw new Error(`Child ResourceScope "${id}" already exists under "${this._id}"`);
    }

    const child = new ResourceScope({
      id,
      parentId: this._id,
      sessionId: childOptions.sessionId ?? this._sessionId,
      featureId: childOptions.featureId ?? this._featureId,
      onError: childOptions.onError ?? this._onError,
      _onDetachFromParent: () => {
        this._children.delete(id);
      },
    });
    this._children.set(id, child);
    return child;
  }

  /**
   * Returns structured ownership and resource count statistics.
   */
  getStats() {
    let totalEstimatedGpuBytes = 0;
    const countsByKind = {};
    const countsByCategory = {};

    for (const entry of this._entries.values()) {
      if (entry.disposed) continue;
      totalEstimatedGpuBytes += entry.estimatedGpuBytes;
      countsByKind[entry.kind] = (countsByKind[entry.kind] ?? 0) + 1;
      countsByCategory[entry.category] = (countsByCategory[entry.category] ?? 0) + 1;
    }

    return {
      scopeId: this._id,
      sessionId: this._sessionId,
      featureId: this._featureId,
      activeHandles: this._entries.size,
      activeCallbacks: this._disposeCallbacks.size,
      activeChildScopes: this._children.size,
      totalEstimatedGpuBytes,
      countsByKind,
      countsByCategory,
      errorsCount: this._errorsCount,
      disposed: this._disposed,
    };
  }

  /**
   * Safely disposes all child scopes, tracked handles, and onDispose callbacks once.
   * Catches and logs individual errors without aborting remaining disposals, and zeroes all counts.
   *
   * @returns {{ scopeId: string, releasedCount: number, errors: Array<{ handleId?: string, kind?: string, error: unknown }> }}
   */
  releaseAll() {
    if (this._releasing) {
      return { scopeId: this._id, releasedCount: 0, errors: [] };
    }
    this._releasing = true;
    const errors = [];
    let releasedCount = 0;

    try {
      // 1. Dispose child scopes in reverse creation order.
      const children = Array.from(this._children.values()).reverse();
      this._children.clear();
      for (const child of children) {
        try {
          const childReport = child.releaseAll();
          releasedCount += childReport.releasedCount;
          if (childReport.errors.length > 0) {
            errors.push(...childReport.errors);
          }
          child._disposed = true;
        } catch (err) {
          this._errorsCount += 1;
          this._onError(err, { scopeId: this._id, label: `childScope:${child.id}` });
          errors.push({ handleId: child.id, kind: 'other', error: err });
        }
      }

      // 2. Dispose tracked handles in reverse registration (LIFO) order.
      const entries = Array.from(this._entries.values()).reverse();
      for (const entry of entries) {
        if (this._disposeEntry(entry, errors)) {
          releasedCount += 1;
        }
      }
      this._entries.clear();
      this._byResource.clear();
      this._bySharedKey.clear();

      // 3. Execute onDispose callbacks in reverse registration (LIFO) order.
      const callbacks = Array.from(this._disposeCallbacks).reverse();
      this._disposeCallbacks.clear();
      for (let i = 0; i < callbacks.length; i += 1) {
        const cb = callbacks[i];
        try {
          cb();
          releasedCount += 1;
        } catch (err) {
          this._errorsCount += 1;
          this._onError(err, { scopeId: this._id, label: `onDispose[${i}]` });
          errors.push({ handleId: `onDispose_${i}`, kind: 'other', error: err });
        }
      }
    } finally {
      this._releasing = false;
    }

    return {
      scopeId: this._id,
      releasedCount,
      errors,
    };
  }

  /**
   * Releases all tracked resources and permanently marks this scope disposed.
   */
  dispose() {
    if (this._disposed) {
      return { scopeId: this._id, releasedCount: 0, errors: [] };
    }
    const report = this.releaseAll();
    this._disposed = true;
    if (this._onDetachFromParent) {
      const detach = this._onDetachFromParent;
      this._onDetachFromParent = null;
      detach();
    }
    return report;
  }
}

export function createResourceScope(idOrOptions = 'scope', options = {}) {
  return new ResourceScope(idOrOptions, options);
}
