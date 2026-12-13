/**
 * @file src/resources/GpuResourceRegistry.js
 * WP-01-08 Reference-counted GPU & runtime resource registry organized by
 * explicit owner (`shared`, `title`, `session:<id>`).
 *
 * Guarantees:
 * - Tracks geometries, materials, textures, renderTargets, sceneRoots,
 *   event listeners, Workers, and generic disposables with per-owner ref counts.
 * - Strictly protects `shared` and `title` resources (and any resource still
 *   retained by another active owner or marked `userData.sharedPrototype`) from
 *   being disposed when a gameplay session tears down.
 * - Executes teardown in strict deterministic phase order:
 *     listener -> worker -> sceneRoot -> renderTarget -> material -> geometry -> texture -> other
 * - Explicitly tracks and sweeps previously leaked scene roots:
 *     - `pet_companions_director_root`
 *     - `mining_and_geology_root` (including mineral vein meshes)
 *     - `TabletopDiningPlatingDirector3DRoot`
 * - Invokes optional shader-registry unregistration hook before disposing
 *   materials, and disposes every resource AT MOST ONCE.
 */

export const OWNER_SHARED = 'shared';
export const OWNER_TITLE = 'title';

export const KNOWN_LEAKED_SCENE_ROOT_NAMES = Object.freeze([
  'pet_companions_director_root',
  'mining_and_geology_root',
  'TabletopDiningPlatingDirector3DRoot',
]);

export const KNOWN_LEAKED_VEIN_NAME_PREFIXES = Object.freeze([
  'vein_anchor_',
  'mineral_vein_',
  'ore_vein_',
]);

export const GPU_RESOURCE_KINDS = Object.freeze([
  'geometry',
  'material',
  'texture',
  'renderTarget',
  'sceneRoot',
  'listener',
  'worker',
  'other',
]);

export const DISPOSAL_PHASE_ORDER = Object.freeze([
  'listener',
  'worker',
  'sceneRoot',
  'renderTarget',
  'material',
  'geometry',
  'texture',
  'other',
]);

const VALID_KINDS = new Set(GPU_RESOURCE_KINDS);
const KNOWN_LEAKED_ROOT_SET = new Set(KNOWN_LEAKED_SCENE_ROOT_NAMES);

const MATERIAL_TEXTURE_SLOTS = Object.freeze([
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'aoMap',
  'bumpMap',
  'alphaMap',
  'envMap',
  'lightMap',
  'displacementMap',
]);

function nowMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function defaultErrorLogger(err, context) {
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(`[GpuResourceRegistry:${context.ownerId || 'global'}] ${context.label}:`, err);
  }
}

export function sessionOwnerId(sessionId) {
  const clean = String(sessionId ?? '').trim();
  if (!clean) {
    throw new TypeError('sessionOwnerId requires a non-empty sessionId');
  }
  return clean.startsWith('session:') ? clean : `session:${clean}`;
}

export function normalizeOwnerId(owner) {
  if (owner && typeof owner === 'object' && typeof owner.sessionId === 'string') {
    return sessionOwnerId(owner.sessionId);
  }
  const clean = String(owner ?? '').trim();
  if (!clean) return OWNER_SHARED;
  if (clean === OWNER_SHARED || clean === OWNER_TITLE || clean.startsWith('title:') || clean.startsWith('session:')) {
    return clean;
  }
  return `session:${clean}`;
}

export function isProtectedOwner(ownerId) {
  const norm = String(ownerId ?? '').trim();
  return norm === OWNER_SHARED || norm === OWNER_TITLE || norm.startsWith('title:');
}

export function isSessionOwner(ownerId) {
  return String(ownerId ?? '').startsWith('session:');
}

export function isKnownLeakedSceneRoot(node) {
  if (!node || typeof node !== 'object') return false;
  if (node.userData?.knownLeakedRoot === true) return true;
  return typeof node.name === 'string' && KNOWN_LEAKED_ROOT_SET.has(node.name);
}

export function isMineralVeinMesh(node) {
  if (!node || typeof node !== 'object') return false;
  if (node.userData?.isMineralVein === true || Boolean(node.userData?.veinId)) return true;
  if (typeof node.name === 'string') {
    for (let i = 0; i < KNOWN_LEAKED_VEIN_NAME_PREFIXES.length; i += 1) {
      if (node.name.startsWith(KNOWN_LEAKED_VEIN_NAME_PREFIXES[i])) return true;
    }
  }
  return false;
}

function hasProtectedUserDataFlag(resource) {
  const ud = resource?.userData;
  if (!ud || typeof ud !== 'object') return false;
  return Boolean(
    ud.sharedPrototype ||
      ud.isSharedPrototype ||
      ud.isPooled ||
      ud.pooled ||
      ud.keepAlive ||
      ud.persistent
  );
}

function inferKind(resource) {
  if (!resource || typeof resource !== 'object') return 'other';
  if (resource.isWebGLRenderTarget === true) return 'renderTarget';
  if (resource.isBufferGeometry === true || resource.isGeometry === true) return 'geometry';
  if (resource.isMaterial === true) return 'material';
  if (resource.isTexture === true) return 'texture';
  if (resource.isObject3D === true || resource.isGroup === true || resource.isMesh === true) return 'sceneRoot';
  if (typeof resource.terminate === 'function') return 'worker';
  return 'other';
}

function estimateTriangles(geometry) {
  if (!geometry) return 0;
  if (geometry.index && typeof geometry.index.count === 'number') {
    return Math.floor(geometry.index.count / 3);
  }
  const pos = geometry.attributes?.position;
  if (pos && typeof pos.count === 'number') {
    return Math.floor(pos.count / 3);
  }
  return 0;
}

function createZeroKindMap() {
  return {
    geometry: 0,
    material: 0,
    texture: 0,
    renderTarget: 0,
    sceneRoot: 0,
    listener: 0,
    worker: 0,
    other: 0,
  };
}

function collectMaterialTextures(material) {
  const textures = [];
  if (!material || typeof material !== 'object') return textures;
  for (let i = 0; i < MATERIAL_TEXTURE_SLOTS.length; i += 1) {
    const tex = material[MATERIAL_TEXTURE_SLOTS[i]];
    if (tex && typeof tex === 'object' && (tex.isTexture || typeof tex.dispose === 'function')) {
      textures.push(tex);
    }
  }
  if (material.uniforms && typeof material.uniforms === 'object') {
    const keys = Object.keys(material.uniforms);
    for (let i = 0; i < keys.length; i += 1) {
      const val = material.uniforms[keys[i]]?.value;
      if (val && typeof val === 'object' && val.isTexture) {
        textures.push(val);
      }
    }
  }
  return textures;
}

export class GpuResourceRegistry {
  /**
   * @param {object} [options]
   * @param {object | null} [options.scene=null]
   * @param {(material: object) => void} [options.onShaderUnregister]
   * @param {(err: unknown, context: object) => void} [options.onError]
   */
  constructor(options = {}) {
    this._scene = options.scene || null;
    this._onShaderUnregister =
      typeof options.onShaderUnregister === 'function' ? options.onShaderUnregister : null;
    this._onError = typeof options.onError === 'function' ? options.onError : defaultErrorLogger;

    /** @type {Map<string, object>} */
    this._entriesById = new Map();
    /** @type {Map<object, object>} */
    this._entriesByResource = new Map();
    /** @type {Map<string, object>} */
    this._entriesBySharedKey = new Map();
    /** @type {Map<string, Set<object>>} */
    this._ownerEntries = new Map();
    /** @type {WeakSet<object>} */
    this._disposedResources = new WeakSet();
    /** @type {Map<string, object>} */
    this._lastTeardownBySession = new Map();

    this._nextSeq = 1;
    this._totalDisposals = 0;
    this._protectedSkips = 0;
  }

  attachScene(scene) {
    this._scene = scene || null;
    return this;
  }

  setShaderUnregisterHook(fn) {
    this._onShaderUnregister = typeof fn === 'function' ? fn : null;
    return this;
  }

  _getOrCreateOwnerSet(ownerId) {
    let set = this._ownerEntries.get(ownerId);
    if (!set) {
      set = new Set();
      this._ownerEntries.set(ownerId, set);
    }
    return set;
  }

  _hasProtectedOwner(entry) {
    if (!entry) return false;
    for (const ownerId of entry.owners.keys()) {
      if (isProtectedOwner(ownerId)) return true;
    }
    return false;
  }

  _isResourceProtectedForTeardown(resource, tearingDownOwnerId) {
    if (!resource || typeof resource !== 'object') return false;
    const entry = this._entriesByResource.get(resource);
    if (entry) {
      if (entry.protectedFlag && isSessionOwner(tearingDownOwnerId)) {
        return true;
      }
      for (const ownerId of entry.owners.keys()) {
        if (ownerId !== tearingDownOwnerId) {
          return true;
        }
      }
      return false;
    }
    return isSessionOwner(tearingDownOwnerId) && hasProtectedUserDataFlag(resource);
  }

  isProtected(resourceOrKey) {
    const entry = this._resolveEntry(resourceOrKey);
    if (entry) {
      return Boolean(entry.protectedFlag || this._hasProtectedOwner(entry));
    }
    if (resourceOrKey && typeof resourceOrKey === 'object') {
      return hasProtectedUserDataFlag(resourceOrKey);
    }
    return false;
  }

  getRefCount(resourceOrKey, owner = null) {
    const entry = this._resolveEntry(resourceOrKey);
    if (!entry || entry.disposed) return 0;
    if (owner !== null && owner !== undefined) {
      return entry.owners.get(normalizeOwnerId(owner)) || 0;
    }
    return entry.totalRefCount;
  }

  _resolveEntry(resourceOrIdOrKey) {
    if (resourceOrIdOrKey === null || resourceOrIdOrKey === undefined) return null;
    if (typeof resourceOrIdOrKey === 'string') {
      return (
        this._entriesById.get(resourceOrIdOrKey) ??
        this._entriesBySharedKey.get(resourceOrIdOrKey) ??
        null
      );
    }
    if (typeof resourceOrIdOrKey === 'object') {
      if (typeof resourceOrIdOrKey.id === 'string' && this._entriesById.has(resourceOrIdOrKey.id)) {
        return this._entriesById.get(resourceOrIdOrKey.id);
      }
      return this._entriesByResource.get(resourceOrIdOrKey) ?? null;
    }
    return null;
  }

  /**
   * Retain/register a GPU or runtime resource under an explicit owner
   * (`shared`, `title`, or `session:<id>`).
   */
  retain(resource, options = {}) {
    if (resource === null || (typeof resource !== 'object' && typeof resource !== 'function')) {
      throw new TypeError('GpuResourceRegistry.retain requires a non-null object or disposable function');
    }

    const ownerId = normalizeOwnerId(options.owner ?? OWNER_SHARED);
    const sharedKey =
      typeof options.sharedKey === 'string' && options.sharedKey.trim().length > 0
        ? options.sharedKey.trim()
        : null;

    let entry = null;
    if (sharedKey && this._entriesBySharedKey.has(sharedKey)) {
      entry = this._entriesBySharedKey.get(sharedKey);
    } else if (typeof resource === 'object' && this._entriesByResource.has(resource)) {
      entry = this._entriesByResource.get(resource);
    }

    if (entry && !entry.disposed) {
      const prevOwnerCount = entry.owners.get(ownerId) || 0;
      entry.owners.set(ownerId, prevOwnerCount + 1);
      entry.totalRefCount += 1;
      if (isProtectedOwner(ownerId) || options.protected === true) {
        entry.protectedFlag = true;
      }
      this._getOrCreateOwnerSet(ownerId).add(entry);
      return this._makeHandle(entry, ownerId);
    }

    const rawKind = options.kind ?? inferKind(resource);
    const kind = VALID_KINDS.has(rawKind) ? rawKind : 'other';
    const id =
      typeof options.id === 'string' && options.id.trim().length > 0
        ? options.id.trim()
        : `gpu_${kind}_${this._nextSeq++}`;
    const label =
      typeof options.label === 'string' && options.label.trim().length > 0
        ? options.label.trim()
        : (typeof resource === 'object' && typeof resource.name === 'string' && resource.name
            ? resource.name
            : id);
    const estimatedGpuBytes =
      typeof options.estimatedGpuBytes === 'number' &&
      Number.isFinite(options.estimatedGpuBytes) &&
      options.estimatedGpuBytes >= 0
        ? options.estimatedGpuBytes
        : 0;

    entry = {
      id,
      kind,
      label,
      sharedKey,
      resource,
      estimatedGpuBytes,
      owners: new Map([[ownerId, 1]]),
      totalRefCount: 1,
      protectedFlag: Boolean(
        isProtectedOwner(ownerId) ||
          options.protected === true ||
          (typeof resource === 'object' && hasProtectedUserDataFlag(resource))
      ),
      disposeFn: typeof options.disposeFn === 'function' ? options.disposeFn : null,
      disposed: false,
      disposedAtMs: null,
      disposeCount: 0,
    };

    this._entriesById.set(id, entry);
    if (typeof resource === 'object') {
      this._entriesByResource.set(resource, entry);
    }
    if (sharedKey) {
      this._entriesBySharedKey.set(sharedKey, entry);
    }
    this._getOrCreateOwnerSet(ownerId).add(entry);

    return this._makeHandle(entry, ownerId);
  }

  register(resource, options = {}) {
    return this.retain(resource, options);
  }

  _makeHandle(entry, boundOwnerId) {
    const registry = this;
    return {
      get id() {
        return entry.id;
      },
      get kind() {
        return entry.kind;
      },
      get label() {
        return entry.label;
      },
      get ownerId() {
        return boundOwnerId;
      },
      get ownerScopeId() {
        return boundOwnerId;
      },
      get sharedKey() {
        return entry.sharedKey;
      },
      get refCount() {
        return entry.disposed ? 0 : (entry.owners.get(boundOwnerId) || 0);
      },
      get totalRefCount() {
        return entry.disposed ? 0 : entry.totalRefCount;
      },
      get protected() {
        return entry.protectedFlag || registry._hasProtectedOwner(entry);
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
      retain(ownerOverride = boundOwnerId) {
        if (entry.disposed) {
          throw new Error(`Cannot retain already disposed resource "${entry.id}"`);
        }
        const nextOwner = normalizeOwnerId(ownerOverride);
        const prev = entry.owners.get(nextOwner) || 0;
        entry.owners.set(nextOwner, prev + 1);
        entry.totalRefCount += 1;
        if (isProtectedOwner(nextOwner)) {
          entry.protectedFlag = true;
        }
        registry._getOrCreateOwnerSet(nextOwner).add(entry);
        return entry.totalRefCount;
      },
      release(ownerOverride = boundOwnerId) {
        return registry.release(entry.id, ownerOverride);
      },
      dispose() {
        return registry.release(entry.id, boundOwnerId);
      },
    };
  }

  registerGeometry(geometry, options = {}) {
    return this.retain(geometry, { ...options, kind: 'geometry' });
  }

  registerMaterial(material, options = {}) {
    if (Array.isArray(material)) {
      return material.filter(Boolean).map((m, idx) =>
        this.retain(m, {
          ...options,
          id: options.id ? `${options.id}_${idx}` : undefined,
          kind: 'material',
        })
      );
    }
    return this.retain(material, { ...options, kind: 'material' });
  }

  registerTexture(texture, options = {}) {
    return this.retain(texture, { ...options, kind: 'texture' });
  }

  registerRenderTarget(renderTarget, options = {}) {
    return this.retain(renderTarget, { ...options, kind: 'renderTarget' });
  }

  registerSceneRoot(root, options = {}) {
    return this.retain(root, {
      ...options,
      kind: 'sceneRoot',
      label: options.label || root?.name || undefined,
    });
  }

  registerWorker(worker, options = {}) {
    return this.retain(worker, { ...options, kind: 'worker' });
  }

  registerListener(targetOrUnsub, eventName, handler, options = {}) {
    if (typeof targetOrUnsub === 'function' && eventName === undefined) {
      const unsub = targetOrUnsub;
      const token = { unsubscribe: unsub };
      const opts = options && typeof options === 'object' ? options : {};
      return this.retain(token, {
        ...opts,
        kind: 'listener',
        disposeFn: () => unsub(),
      });
    }

    const target = targetOrUnsub;
    if (!target || typeof target !== 'object') {
      throw new TypeError('registerListener requires an EventTarget or unsubscribe function');
    }
    if (typeof eventName !== 'string' || !eventName.trim() || typeof handler !== 'function') {
      throw new TypeError('registerListener(target, eventName, handler, options) requires valid arguments');
    }

    const opts = options && typeof options === 'object' ? options : {};
    const alreadyAttached = Boolean(opts.alreadyAttached);
    const listenerOptions = opts.listenerOptions;

    if (!alreadyAttached) {
      if (typeof target.addEventListener === 'function') {
        target.addEventListener(eventName, handler, listenerOptions);
      } else if (typeof target.on === 'function') {
        target.on(eventName, handler);
      } else {
        throw new TypeError('Target does not support addEventListener or on');
      }
    }

    const token = { target, eventName, handler, listenerOptions };
    return this.retain(token, {
      ...opts,
      kind: 'listener',
      label: opts.label || `listener:${eventName}`,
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

  registerShared(resource, options = {}) {
    return this.retain(resource, { ...options, owner: OWNER_SHARED, protected: true });
  }

  registerTitle(resource, options = {}) {
    return this.retain(resource, { ...options, owner: OWNER_TITLE, protected: true });
  }

  /**
   * Releases one reference held by `owner` (or removes all refs for that owner if `releaseAllForOwner`).
   * Disposes the underlying resource ONLY when totalRefCount reaches 0 and protection permits.
   */
  release(resourceOrIdOrKey, owner, options = {}) {
    const entry = this._resolveEntry(resourceOrIdOrKey);
    if (!entry || entry.disposed) return 0;

    const ownerId =
      owner !== undefined && owner !== null
        ? normalizeOwnerId(owner)
        : (entry.owners.size === 1 ? entry.owners.keys().next().value : null);

    if (!ownerId || !entry.owners.has(ownerId)) {
      return entry.totalRefCount;
    }

    const curOwnerCount = entry.owners.get(ownerId) || 0;
    const decrement = options.releaseAllForOwner ? curOwnerCount : 1;
    const nextOwnerCount = Math.max(0, curOwnerCount - decrement);
    entry.totalRefCount = Math.max(0, entry.totalRefCount - (curOwnerCount - nextOwnerCount));

    if (nextOwnerCount === 0) {
      entry.owners.delete(ownerId);
      const ownerSet = this._ownerEntries.get(ownerId);
      if (ownerSet) {
        ownerSet.delete(entry);
        if (ownerSet.size === 0) {
          this._ownerEntries.delete(ownerId);
        }
      }
    } else {
      entry.owners.set(ownerId, nextOwnerCount);
    }

    if (entry.totalRefCount > 0 || entry.owners.size > 0) {
      if (isSessionOwner(ownerId)) {
        this._protectedSkips += 1;
      }
      return entry.totalRefCount;
    }

    const allowProtectedDispose = Boolean(
      options.allowProtectedDispose || (isProtectedOwner(ownerId) && !isSessionOwner(ownerId))
    );
    if (entry.protectedFlag && !allowProtectedDispose) {
      this._protectedSkips += 1;
      return 0;
    }

    this._disposeEntry(entry, ownerId, options.report || null);
    return 0;
  }

  _disposeSingleGpuObject(obj, kindHint, ownerId, report) {
    if (!obj || typeof obj !== 'object') return false;
    if (this._disposedResources.has(obj)) return false;

    const tracked = this._entriesByResource.get(obj);
    if (tracked) {
      if (tracked.disposed) return false;
      if (this._isResourceProtectedForTeardown(obj, ownerId)) {
        this._protectedSkips += 1;
        if (report) {
          report.preservedSharedCount += 1;
          report.preservedResources.push(tracked.label);
        }
        return false;
      }
      // Remove tearingDownOwnerId ref and dispose if refCount hits 0
      const remaining = this.release(tracked.id, ownerId, {
        releaseAllForOwner: true,
        report,
      });
      return remaining === 0 && tracked.disposed;
    }

    if (isSessionOwner(ownerId) && hasProtectedUserDataFlag(obj)) {
      this._protectedSkips += 1;
      if (report) {
        report.preservedSharedCount += 1;
      }
      return false;
    }

    this._disposedResources.add(obj);
    if (kindHint === 'material' && this._onShaderUnregister) {
      try {
        this._onShaderUnregister(obj);
      } catch (err) {
        this._onError(err, { ownerId, label: 'shaderUnregister' });
        if (report) report.errors.push({ label: 'shaderUnregister', error: err });
      }
    }

    if (typeof obj.dispose === 'function') {
      try {
        obj.dispose();
        return true;
      } catch (err) {
        this._onError(err, { ownerId, label: `subtree:${kindHint}` });
        if (report) report.errors.push({ label: `subtree:${kindHint}`, error: err });
      }
    }
    return false;
  }

  _teardownSceneRootObject(root, ownerId, report) {
    if (!root || typeof root !== 'object') return;

    if (root.parent && typeof root.parent.remove === 'function') {
      root.parent.remove(root);
    }

    const stack = [root];
    const visited = new Set();

    while (stack.length > 0) {
      const node = stack.pop();
      if (!node || visited.has(node)) continue;
      visited.add(node);

      if (node.geometry && typeof node.geometry === 'object') {
        if (this._disposeSingleGpuObject(node.geometry, 'geometry', ownerId, report) && report) {
          report.disposedSubtreeGeometries += 1;
        }
      }

      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (let m = 0; m < mats.length; m += 1) {
          const mat = mats[m];
          if (!mat || typeof mat !== 'object') continue;
          const textures = collectMaterialTextures(mat);
          const matProtected = this._isResourceProtectedForTeardown(mat, ownerId);
          if (!matProtected) {
            for (let t = 0; t < textures.length; t += 1) {
              if (this._disposeSingleGpuObject(textures[t], 'texture', ownerId, report) && report) {
                report.disposedSubtreeTextures += 1;
              }
            }
          }
          if (this._disposeSingleGpuObject(mat, 'material', ownerId, report) && report) {
            report.disposedSubtreeMaterials += 1;
          }
        }
      }

      const children = node.children;
      if (Array.isArray(children) && children.length > 0) {
        for (let i = 0; i < children.length; i += 1) {
          stack.push(children[i]);
        }
      }
    }

    if (typeof root.clear === 'function') {
      root.clear();
    } else if (Array.isArray(root.children)) {
      while (root.children.length > 0) {
        const ch = root.children[root.children.length - 1];
        if (typeof root.remove === 'function') {
          root.remove(ch);
        } else {
          root.children.pop();
        }
      }
    }
  }

  _disposeEntry(entry, ownerId, report = null) {
    if (entry.disposed) return false;
    entry.disposed = true;
    entry.totalRefCount = 0;
    entry.owners.clear();
    entry.disposedAtMs = nowMs();
    entry.disposeCount += 1;
    this._totalDisposals += 1;

    this._entriesById.delete(entry.id);
    if (entry.resource && typeof entry.resource === 'object') {
      if (this._entriesByResource.get(entry.resource) === entry) {
        this._entriesByResource.delete(entry.resource);
      }
      this._disposedResources.add(entry.resource);
    }
    if (entry.sharedKey && this._entriesBySharedKey.get(entry.sharedKey) === entry) {
      this._entriesBySharedKey.delete(entry.sharedKey);
    }

    const res = entry.resource;
    const disposeFn = entry.disposeFn;
    entry.resource = null;

    try {
      if (typeof disposeFn === 'function') {
        disposeFn(res);
      } else if (entry.kind === 'sceneRoot') {
        this._teardownSceneRootObject(res, ownerId, report);
        if (report) {
          report.detachedSceneRoots.push(entry.label);
        }
      } else if (entry.kind === 'material') {
        if (this._onShaderUnregister && res) {
          this._onShaderUnregister(res);
        }
        if (res && typeof res.dispose === 'function') {
          res.dispose();
        }
      } else if (entry.kind === 'worker') {
        if (res && typeof res.terminate === 'function') {
          res.terminate();
        } else if (res && typeof res.dispose === 'function') {
          res.dispose();
        }
      } else if (entry.kind === 'renderTarget') {
        if (res && typeof res.dispose === 'function') {
          res.dispose();
        }
      } else if (res && typeof res.dispose === 'function') {
        res.dispose();
      } else if (res && typeof res.terminate === 'function') {
        res.terminate();
      } else if (res && typeof res.unsubscribe === 'function') {
        res.unsubscribe();
      } else if (typeof res === 'function') {
        res();
      }
    } catch (err) {
      this._onError(err, { ownerId, label: `${entry.kind}:${entry.id}` });
      if (report) {
        report.errors.push({ id: entry.id, kind: entry.kind, label: entry.label, error: err });
      }
    }

    if (report) {
      report.disposedCount += 1;
      report.disposedByKind[entry.kind] = (report.disposedByKind[entry.kind] || 0) + 1;
    }

    return true;
  }

  /**
   * Deterministic teardown for a gameplay session (`session:<id>`).
   * Strictly refuses to dispose `shared` or `title` resources.
   */
  disposeSession(sessionId, options = {}) {
    const raw = String(sessionId ?? '').trim();
    if (!raw || isProtectedOwner(raw)) {
      throw new Error(`disposeSession refuses protected owner "${raw}"; use disposeOwner() explicitly`);
    }
    const ownerId = sessionOwnerId(raw);
    return this.disposeOwner(ownerId, {
      ...options,
      allowProtectedDispose: false,
      sweepKnownLeakedRoots: options.sweepKnownLeakedRoots !== false,
    });
  }

  /**
   * Disposes all resources owned by `ownerId` in deterministic phase order:
   * listener -> worker -> sceneRoot -> renderTarget -> material -> geometry -> texture -> other.
   * Any resource still retained by another owner (`shared`, `title`, or another session)
   * is strictly preserved.
   */
  disposeOwner(owner, options = {}) {
    const t0 = nowMs();
    const ownerId = normalizeOwnerId(owner);

    if (ownerId === OWNER_SHARED && options.force !== true) {
      throw new Error('Cannot dispose OWNER_SHARED without explicit { force: true }');
    }

    const allowProtectedDispose = Boolean(
      options.allowProtectedDispose ??
        (ownerId === OWNER_TITLE || (ownerId === OWNER_SHARED && options.force === true))
    );

    const report = {
      ownerId,
      sessionId: isSessionOwner(ownerId) ? ownerId.slice('session:'.length) : null,
      disposedCount: 0,
      disposedByKind: createZeroKindMap(),
      preservedSharedCount: 0,
      preservedResources: [],
      detachedSceneRoots: [],
      sweptKnownLeakedRoots: [],
      disposedSubtreeGeometries: 0,
      disposedSubtreeMaterials: 0,
      disposedSubtreeTextures: 0,
      errors: [],
      durationMs: 0,
    };

    const ownerSet = this._ownerEntries.get(ownerId);
    const ownedEntries = ownerSet ? Array.from(ownerSet) : [];

    // Group entries by disposal phase order (LIFO within each phase)
    const buckets = new Map();
    for (let i = 0; i < DISPOSAL_PHASE_ORDER.length; i += 1) {
      buckets.set(DISPOSAL_PHASE_ORDER[i], []);
    }
    for (let i = ownedEntries.length - 1; i >= 0; i -= 1) {
      const entry = ownedEntries[i];
      const phase = buckets.has(entry.kind) ? entry.kind : 'other';
      buckets.get(phase).push(entry);
    }

    for (let p = 0; p < DISPOSAL_PHASE_ORDER.length; p += 1) {
      const phase = DISPOSAL_PHASE_ORDER[p];
      const list = buckets.get(phase);
      for (let i = 0; i < list.length; i += 1) {
        const entry = list[i];
        if (entry.disposed) continue;
        if (!entry.owners.has(ownerId)) continue;

        const ownerRefCount = entry.owners.get(ownerId) || 0;
        entry.owners.delete(ownerId);
        entry.totalRefCount = Math.max(0, entry.totalRefCount - ownerRefCount);
        const setRef = this._ownerEntries.get(ownerId);
        if (setRef) setRef.delete(entry);

        const stillHeldElsewhere = entry.owners.size > 0 || entry.totalRefCount > 0;
        const blockedByProtection = entry.protectedFlag && !allowProtectedDispose;

        if (stillHeldElsewhere || blockedByProtection) {
          this._protectedSkips += 1;
          report.preservedSharedCount += 1;
          report.preservedResources.push(entry.label);
          continue;
        }

        this._disposeEntry(entry, ownerId, report);
      }
    }

    const remainingSet = this._ownerEntries.get(ownerId);
    if (remainingSet && remainingSet.size === 0) {
      this._ownerEntries.delete(ownerId);
    }

    // Optional scene sweep for known previously-leaked roots left orphaned in scene
    const scene = options.scene || this._scene;
    if (scene && isSessionOwner(ownerId) && options.sweepKnownLeakedRoots !== false) {
      const orphanedRoots = this._findOrphanKnownLeakedRootsInScene(scene, ownerId);
      for (let i = 0; i < orphanedRoots.length; i += 1) {
        const root = orphanedRoots[i];
        report.sweptKnownLeakedRoots.push(root.name || 'unnamed_leaked_root');
        this._teardownSceneRootObject(root, ownerId, report);
      }
    }

    report.durationMs = Number((nowMs() - t0).toFixed(3));
    if (isSessionOwner(ownerId)) {
      this._lastTeardownBySession.set(ownerId, report);
    }
    return report;
  }

  _findOrphanKnownLeakedRootsInScene(scene, tearingDownOwnerId) {
    const found = [];
    if (!scene || typeof scene !== 'object') return found;
    const stack = [scene];
    const visited = new Set();

    while (stack.length > 0) {
      const node = stack.pop();
      if (!node || visited.has(node)) continue;
      visited.add(node);

      if (node !== scene && isKnownLeakedSceneRoot(node)) {
        const tracked = this._entriesByResource.get(node);
        const ownedByAnother =
          tracked &&
          !tracked.disposed &&
          Array.from(tracked.owners.keys()).some((o) => o !== tearingDownOwnerId);
        if (!ownedByAnother && !hasProtectedUserDataFlag(node)) {
          found.push(node);
          continue; // Do not descend into a root we are already sweeping
        }
      }

      const ch = node.children;
      if (Array.isArray(ch)) {
        for (let i = 0; i < ch.length; i += 1) {
          stack.push(ch[i]);
        }
      }
    }

    return found;
  }

  disposeAll(options = {}) {
    const reports = [];
    const sessionOwners = Array.from(this._ownerEntries.keys()).filter(isSessionOwner);
    for (let i = 0; i < sessionOwners.length; i += 1) {
      reports.push(this.disposeOwner(sessionOwners[i], options));
    }
    if (this._ownerEntries.has(OWNER_TITLE)) {
      reports.push(this.disposeOwner(OWNER_TITLE, { ...options, allowProtectedDispose: true }));
    }
    if (options.includeShared === true && this._ownerEntries.has(OWNER_SHARED)) {
      reports.push(this.disposeOwner(OWNER_SHARED, { ...options, force: true, allowProtectedDispose: true }));
    }
    return reports;
  }

  /**
   * Audits remaining leaked resources for a specific session (or all sessions)
   * plus any residual scene roots / mineral vein meshes still mounted in `scene`
   * and verifies integrity of protected `shared` and `title` assets.
   */
  auditLeaks(sessionId = null, options = {}) {
    const targetOwnerId =
      sessionId !== null && sessionId !== undefined && String(sessionId).trim() !== ''
        ? sessionOwnerId(sessionId)
        : null;

    const leakedByKind = createZeroKindMap();
    const leakedIds = [];
    let leakedTotal = 0;

    const ownersToInspect = targetOwnerId
      ? [targetOwnerId]
      : Array.from(this._ownerEntries.keys()).filter(isSessionOwner);

    for (let i = 0; i < ownersToInspect.length; i += 1) {
      const ownerId = ownersToInspect[i];
      const set = this._ownerEntries.get(ownerId);
      if (!set) continue;
      for (const entry of set) {
        if (entry.disposed) continue;
        leakedTotal += 1;
        leakedByKind[entry.kind] = (leakedByKind[entry.kind] || 0) + 1;
        leakedIds.push({
          id: entry.id,
          kind: entry.kind,
          label: entry.label,
          ownerId,
          refCount: entry.owners.get(ownerId) || 0,
        });
      }
    }

    // Scene inspection for residual pet / mining / dining roots and mineral vein meshes
    const scene = options.scene || this._scene;
    const residualSceneRoots = [];
    let residualVeinMeshes = 0;
    let residualMeshCount = 0;
    let residualTriangles = 0;

    if (scene && typeof scene === 'object') {
      const activeNonTargetSessions = new Set(
        Array.from(this._ownerEntries.keys()).filter((o) => isSessionOwner(o) && o !== targetOwnerId)
      );
      const stack = [scene];
      const visited = new Set();

      while (stack.length > 0) {
        const node = stack.pop();
        if (!node || visited.has(node)) continue;
        visited.add(node);

        if (node !== scene) {
          const tracked = this._entriesByResource.get(node);
          const ownedByProtectedOrOtherSession =
            tracked &&
            !tracked.disposed &&
            Array.from(tracked.owners.keys()).some(
              (o) => isProtectedOwner(o) || activeNonTargetSessions.has(o)
            );

          if (isKnownLeakedSceneRoot(node) && !ownedByProtectedOrOtherSession) {
            residualSceneRoots.push(node.name || 'unnamed_known_leaked_root');
            // Count meshes & triangles under the leaked root
            const subStack = [node];
            const subVisited = new Set();
            while (subStack.length > 0) {
              const sub = subStack.pop();
              if (!sub || subVisited.has(sub)) continue;
              subVisited.add(sub);
              if (isMineralVeinMesh(sub)) {
                residualVeinMeshes += 1;
              }
              if (sub.isMesh) {
                residualMeshCount += 1;
                residualTriangles += estimateTriangles(sub.geometry);
              }
              if (Array.isArray(sub.children)) {
                for (let k = 0; k < sub.children.length; k += 1) {
                  subStack.push(sub.children[k]);
                }
              }
            }
            continue;
          }

          if (isMineralVeinMesh(node) && !ownedByProtectedOrOtherSession) {
            residualVeinMeshes += 1;
            if (node.isMesh) {
              residualMeshCount += 1;
              residualTriangles += estimateTriangles(node.geometry);
            }
          }
        }

        if (Array.isArray(node.children)) {
          for (let i = 0; i < node.children.length; i += 1) {
            stack.push(node.children[i]);
          }
        }
      }
    }

    // Verify integrity of protected shared & title resources
    const sharedSet = this._ownerEntries.get(OWNER_SHARED);
    const titleSet = this._ownerEntries.get(OWNER_TITLE);
    let corruptedProtectedCount = 0;

    for (const set of [sharedSet, titleSet]) {
      if (!set) continue;
      for (const entry of set) {
        if (entry.disposed || entry.resource === null || entry.resource?._disposed === true) {
          corruptedProtectedCount += 1;
        }
      }
    }

    const activeSessionIds = Array.from(this._ownerEntries.keys())
      .filter(isSessionOwner)
      .map((o) => o.slice('session:'.length));

    const ok =
      leakedTotal === 0 &&
      residualSceneRoots.length === 0 &&
      residualVeinMeshes === 0 &&
      corruptedProtectedCount === 0;

    return {
      ok,
      passed: ok,
      sessionId: targetOwnerId,
      leakedTotal,
      leakedByKind,
      leakedIds,
      residualSceneRoots,
      residualVeinMeshes,
      residualMeshCount,
      residualTriangles,
      protectedCounts: {
        shared: sharedSet ? sharedSet.size : 0,
        title: titleSet ? titleSet.size : 0,
      },
      corruptedProtectedCount,
      activeSessionIds,
      totalTrackedEntries: this._entriesById.size,
      totalDisposals: this._totalDisposals,
      protectedSkips: this._protectedSkips,
    };
  }

  getOwnerStats(owner) {
    const ownerId = normalizeOwnerId(owner);
    const set = this._ownerEntries.get(ownerId);
    const countsByKind = createZeroKindMap();
    let estimatedGpuBytes = 0;
    let activeCount = 0;

    if (set) {
      for (const entry of set) {
        if (entry.disposed) continue;
        activeCount += 1;
        countsByKind[entry.kind] = (countsByKind[entry.kind] || 0) + 1;
        estimatedGpuBytes += entry.estimatedGpuBytes;
      }
    }

    return {
      ownerId,
      activeHandles: activeCount,
      estimatedGpuBytes,
      countsByKind,
    };
  }

  getStats() {
    const countsByKind = createZeroKindMap();
    let totalEstimatedGpuBytes = 0;

    for (const entry of this._entriesById.values()) {
      if (entry.disposed) continue;
      countsByKind[entry.kind] = (countsByKind[entry.kind] || 0) + 1;
      totalEstimatedGpuBytes += entry.estimatedGpuBytes;
    }

    const owners = {};
    for (const [ownerId, set] of this._ownerEntries.entries()) {
      owners[ownerId] = set.size;
    }

    return {
      totalTrackedEntries: this._entriesById.size,
      totalEstimatedGpuBytes,
      countsByKind,
      owners,
      sharedCount: this._ownerEntries.get(OWNER_SHARED)?.size || 0,
      titleCount: this._ownerEntries.get(OWNER_TITLE)?.size || 0,
      activeSessions: Array.from(this._ownerEntries.keys()).filter(isSessionOwner),
      totalDisposals: this._totalDisposals,
      protectedSkips: this._protectedSkips,
    };
  }

  /**
   * Creates a lightweight `ResourceScope`-compatible view bound to a session
   * owner inside this registry (aligned with src/contracts/Assets.d.ts).
   */
  createSessionScope(sessionId) {
    const ownerId = sessionOwnerId(sessionId);
    const registry = this;
    const disposeCallbacks = new Set();
    const childScopes = new Map();
    let disposed = false;

    const scope = {
      get id() {
        return ownerId;
      },
      get parentId() {
        return null;
      },
      get disposed() {
        return disposed;
      },
      retain(resource, meta = {}) {
        if (disposed) {
          throw new Error(`Session ResourceScope "${ownerId}" is already disposed`);
        }
        return registry.retain(resource, { ...meta, owner: ownerId });
      },
      release(resourceOrId) {
        registry.release(resourceOrId, ownerId);
      },
      onDispose(callback) {
        if (disposed) {
          throw new Error(`Session ResourceScope "${ownerId}" is already disposed`);
        }
        if (typeof callback !== 'function') {
          throw new TypeError('onDispose requires a function');
        }
        disposeCallbacks.add(callback);
        return () => {
          disposeCallbacks.delete(callback);
        };
      },
      createChildScope(childId) {
        if (disposed) {
          throw new Error(`Session ResourceScope "${ownerId}" is already disposed`);
        }
        const subId = `${ownerId}:${childId}`;
        const child = registry.createSessionScope(subId);
        childScopes.set(subId, child);
        return child;
      },
      getStats() {
        const s = registry.getOwnerStats(ownerId);
        return {
          scopeId: ownerId,
          activeHandles: s.activeHandles,
          totalEstimatedGpuBytes: s.estimatedGpuBytes,
          countsByKind: s.countsByKind,
          disposed,
        };
      },
      dispose(disposeOptions = {}) {
        if (disposed) return null;
        disposed = true;
        for (const child of Array.from(childScopes.values()).reverse()) {
          child.dispose(disposeOptions);
        }
        childScopes.clear();
        for (const cb of Array.from(disposeCallbacks).reverse()) {
          try {
            cb();
          } catch (err) {
            registry._onError(err, { ownerId, label: 'sessionScope:onDispose' });
          }
        }
        disposeCallbacks.clear();
        return registry.disposeSession(sessionId, disposeOptions);
      },
    };

    return scope;
  }
}

export function createGpuResourceRegistry(options = {}) {
  return new GpuResourceRegistry(options);
}
