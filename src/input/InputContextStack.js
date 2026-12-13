/**
 * @file src/input/InputContextStack.js
 * Prioritized input context arbitration stack implementing src/contracts/Input.d.ts.
 *
 * Canonical priority order (highest receives actions first):
 *   ModalUI (1000) > Dialogue (900) > CombatTargeting (800) > Combat (750)
 *   > Ship (700) > Mounted (600) > Exploration (100)
 *
 * Guarantees:
 * - Every push() returns a unique InputContextToken whose release() is idempotent
 *   and removes ONLY its exact pushed entry, even under out-of-order pops or
 *   duplicate context IDs.
 * - Equal-priority contexts are dispatched in LIFO order (most recently pushed first),
 *   so Escape closes only the topmost closable modal.
 * - A blocking context consumes all lower-priority input even when its handle()
 *   returns false for unbound actions (zero world leaks).
 */

export const InputContextPriority = Object.freeze({
  EXPLORATION: 100,
  MOUNTED: 600,
  VEHICLE_SHIP: 700,
  COMBAT: 750,
  COMBAT_TARGETING: 800,
  CUTSCENE_DIALOGUE: 900,
  MODAL_UI: 1000,
});

export const INPUT_CONTEXT_PRIORITY = InputContextPriority;

export const INPUT_CONTEXT_ORDER = Object.freeze([
  'MODAL_UI',
  'CUTSCENE_DIALOGUE',
  'COMBAT_TARGETING',
  'COMBAT',
  'VEHICLE_SHIP',
  'MOUNTED',
  'EXPLORATION',
]);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function defaultErrorLogger(err, meta) {
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(`[InputContextStack] Error in ${meta.hook} (${meta.contextId}):`, err);
  }
}

function compareEntries(a, b) {
  if (b.priority !== a.priority) {
    return b.priority - a.priority;
  }
  return b.seq - a.seq;
}

export class InputContextStack {
  /**
   * @param {object} [options]
   * @param {(err: unknown, meta: { hook: string, contextId: string, tokenId?: string }) => void} [options.onError]
   * @param {boolean} [options.resetOnContextSwitch=true]
   */
  constructor(options = {}) {
    this._onError = typeof options.onError === 'function' ? options.onError : defaultErrorLogger;
    this._resetOnContextSwitch = options.resetOnContextSwitch !== false;

    /** @type {Array<{ tokenId: string, context: object, priority: number, seq: number, released: boolean, token: object }>} */
    this._entries = [];
    /** @type {Map<string, object>} tokenId -> entry */
    this._entriesByTokenId = new Map();

    /** @type {Set<(reason: string) => void>} */
    this._resetListeners = new Set();
    /** @type {Set<(event: { type: 'push' | 'pop' | 'dispose', contextId?: string, tokenId?: string, priority?: number, blocking?: boolean, wasTop?: boolean, isTop?: boolean }) => void>} */
    this._changeListeners = new Set();

    this._nextSeq = 1;
    this._disposed = false;
    this._isResetting = false;

    this._stats = {
      pushCount: 0,
      popCount: 0,
      dispatchCount: 0,
      consumedCount: 0,
      blockedCount: 0,
      resetCount: 0,
      lastResetReason: null,
      lastResetTimestamp: 0,
    };
  }

  get disposed() {
    return this._disposed;
  }

  get size() {
    return this._entries.length;
  }

  /**
   * Push a prioritized InputContext onto the stack and return its unique owned token.
   *
   * @param {import('../contracts/Input.d.ts').InputContext} context
   * @returns {import('../contracts/Input.d.ts').InputContextToken}
   */
  push(context) {
    if (this._disposed) {
      throw new Error('Cannot push context onto a disposed InputContextStack');
    }
    if (!context || typeof context !== 'object') {
      throw new TypeError('InputContextStack.push requires an InputContext object');
    }
    if (!isNonEmptyString(context.id)) {
      throw new TypeError('InputContext.id must be a non-empty string');
    }
    if (typeof context.priority !== 'number' || !Number.isFinite(context.priority)) {
      throw new TypeError(`InputContext "${context.id}" requires a finite numeric priority`);
    }
    if (typeof context.handle !== 'function') {
      throw new TypeError(`InputContext "${context.id}" requires a handle(action) function`);
    }

    const seq = this._nextSeq++;
    const tokenId = `ict_${seq}_${context.id}`;
    const priority = context.priority;
    const blocking = Boolean(context.blocking);

    const prevTop = this._entries.length > 0 ? this._entries[0] : null;
    const willBeTop = prevTop === null || priority >= prevTop.priority;
    const affectsControl = blocking || willBeTop;

    if (this._resetOnContextSwitch && affectsControl) {
      this.resetTransientInput(`context_push:${context.id}`);
    }

    const entry = {
      tokenId,
      context,
      priority,
      blocking,
      seq,
      released: false,
      token: null,
    };

    const stack = this;
    const token = Object.freeze({
      get tokenId() {
        return entry.tokenId;
      },
      get contextId() {
        return entry.context.id;
      },
      get priority() {
        return entry.priority;
      },
      get released() {
        return entry.released;
      },
      release() {
        stack.pop(token);
      },
    });

    entry.token = token;
    this._entries.push(entry);
    this._entries.sort(compareEntries);
    this._entriesByTokenId.set(tokenId, entry);
    this._stats.pushCount += 1;

    const isTop = this._entries[0] === entry;

    if (typeof context.onEnter === 'function') {
      try {
        context.onEnter();
      } catch (err) {
        this._onError(err, { hook: 'onEnter', contextId: context.id, tokenId });
      }
    }

    this._emitChange({
      type: 'push',
      contextId: context.id,
      tokenId,
      priority,
      blocking,
      isTop,
    });

    return token;
  }

  /**
   * Pop a context by its unique InputContextToken (preferred, idempotent) or by
   * tokenId / contextId string (pops most recently pushed matching context).
   *
   * @param {import('../contracts/Input.d.ts').InputContextToken | string} tokenOrId
   * @returns {boolean}
   */
  pop(tokenOrId) {
    if (tokenOrId === null || tokenOrId === undefined) {
      return false;
    }

    let entry = null;

    if (typeof tokenOrId === 'object') {
      if (typeof tokenOrId.tokenId !== 'string' || !tokenOrId.tokenId) {
        return false;
      }
      entry = this._entriesByTokenId.get(tokenOrId.tokenId) || null;
      if (!entry || entry.released) {
        return false;
      }
    } else if (typeof tokenOrId === 'string') {
      if (!tokenOrId) return false;
      if (this._entriesByTokenId.has(tokenOrId)) {
        entry = this._entriesByTokenId.get(tokenOrId);
      } else {
        // Match most recently pushed active entry with this context.id
        let best = null;
        for (const candidate of this._entries) {
          if (!candidate.released && candidate.context.id === tokenOrId) {
            if (!best || candidate.seq > best.seq) {
              best = candidate;
            }
          }
        }
        entry = best;
      }
    } else {
      return false;
    }

    if (!entry || entry.released) {
      return false;
    }

    const wasTop = this._entries[0] === entry;
    const idx = this._entries.indexOf(entry);
    if (idx === -1) {
      return false;
    }

    entry.released = true;
    this._entries.splice(idx, 1);
    this._entriesByTokenId.delete(entry.tokenId);
    this._stats.popCount += 1;

    if (typeof entry.context.onExit === 'function') {
      try {
        entry.context.onExit();
      } catch (err) {
        this._onError(err, {
          hook: 'onExit',
          contextId: entry.context.id,
          tokenId: entry.tokenId,
        });
      }
    }

    const affectsControl = entry.blocking || wasTop;
    if (this._resetOnContextSwitch && affectsControl && !this._disposed) {
      this.resetTransientInput(`context_pop:${entry.context.id}`);
    }

    this._emitChange({
      type: 'pop',
      contextId: entry.context.id,
      tokenId: entry.tokenId,
      priority: entry.priority,
      blocking: entry.blocking,
      wasTop,
    });

    return true;
  }

  /**
   * Pop all active contexts owned by a specific module/session owner ID.
   *
   * @param {string} owner
   * @returns {number}
   */
  popByOwner(owner) {
    if (!isNonEmptyString(owner)) return 0;
    const matching = this._entries.filter((e) => !e.released && e.context.owner === owner);
    let count = 0;
    for (const entry of matching) {
      if (this.pop(entry.token)) {
        count += 1;
      }
    }
    return count;
  }

  /**
   * Dispatch a semantic GameAction through active contexts in strict priority order
   * and return rich consumption metadata (consumed, blocked, owner token/context).
   *
   * @param {import('../contracts/Input.d.ts').GameAction} action
   * @returns {{ consumed: boolean, handled: boolean, blocked: boolean, handledByTokenId: string | null, handledByContextId: string | null }}
   */
  dispatchWithMeta(action) {
    if (this._disposed || !action || typeof action !== 'object') {
      return {
        consumed: false,
        handled: false,
        blocked: false,
        handledByTokenId: null,
        handledByContextId: null,
      };
    }

    this._stats.dispatchCount += 1;
    const snapshot = this._entries.slice();

    for (const entry of snapshot) {
      if (entry.released) continue;

      let handled = false;
      try {
        handled = Boolean(entry.context.handle(action));
      } catch (err) {
        this._onError(err, {
          hook: 'handle',
          contextId: entry.context.id,
          tokenId: entry.tokenId,
        });
      }

      if (handled) {
        this._stats.consumedCount += 1;
        return {
          consumed: true,
          handled: true,
          blocked: false,
          handledByTokenId: entry.tokenId,
          handledByContextId: entry.context.id,
        };
      }

      if (entry.blocking) {
        this._stats.consumedCount += 1;
        this._stats.blockedCount += 1;
        return {
          consumed: true,
          handled: false,
          blocked: true,
          handledByTokenId: entry.tokenId,
          handledByContextId: entry.context.id,
        };
      }
    }

    return {
      consumed: false,
      handled: false,
      blocked: false,
      handledByTokenId: null,
      handledByContextId: null,
    };
  }

  /**
   * Dispatch a semantic GameAction through active contexts in strict priority order.
   *
   * @param {import('../contracts/Input.d.ts').GameAction} action
   * @returns {boolean} true if handled or blocked by an active context
   */
  dispatch(action) {
    return this.dispatchWithMeta(action).consumed;
  }

  /**
   * Reset all transient input state across registered router/adapters and active contexts.
   *
   * @param {string} [reason='manual']
   */
  resetTransientInput(reason = 'manual') {
    if (this._isResetting) return;
    this._isResetting = true;
    const normalizedReason = isNonEmptyString(reason) ? reason : 'manual';

    try {
      this._stats.resetCount += 1;
      this._stats.lastResetReason = normalizedReason;
      this._stats.lastResetTimestamp = Date.now();

      for (const listener of Array.from(this._resetListeners)) {
        try {
          listener(normalizedReason);
        } catch (err) {
          this._onError(err, { hook: 'resetListener', contextId: normalizedReason });
        }
      }

      for (const entry of this._entries.slice()) {
        if (entry.released) continue;
        if (typeof entry.context.onResetTransientInput === 'function') {
          try {
            entry.context.onResetTransientInput(normalizedReason);
          } catch (err) {
            this._onError(err, {
              hook: 'onResetTransientInput',
              contextId: entry.context.id,
              tokenId: entry.tokenId,
            });
          }
        }
      }
    } finally {
      this._isResetting = false;
    }
  }

  /**
   * Check whether a specific token, tokenId, or contextId is currently active on the stack.
   *
   * @param {import('../contracts/Input.d.ts').InputContextToken | string} tokenOrId
   * @returns {boolean}
   */
  has(tokenOrId) {
    if (!tokenOrId) return false;
    if (typeof tokenOrId === 'object') {
      if (typeof tokenOrId.tokenId !== 'string') return false;
      const entry = this._entriesByTokenId.get(tokenOrId.tokenId);
      return Boolean(entry && !entry.released);
    }
    if (typeof tokenOrId === 'string') {
      if (this._entriesByTokenId.has(tokenOrId)) {
        return !this._entriesByTokenId.get(tokenOrId).released;
      }
      return this._entries.some((e) => !e.released && e.context.id === tokenOrId);
    }
    return false;
  }

  /**
   * Returns active contexts in strict dispatch order (highest priority first, LIFO tie-break).
   *
   * @returns {readonly import('../contracts/Input.d.ts').InputContext[]}
   */
  getActiveContexts() {
    return Object.freeze(this._entries.map((e) => e.context));
  }

  /**
   * Returns active tokens in strict dispatch order.
   *
   * @returns {readonly import('../contracts/Input.d.ts').InputContextToken[]}
   */
  getActiveTokens() {
    return Object.freeze(this._entries.map((e) => e.token));
  }

  /**
   * Returns the highest-priority currently active context, or null if stack is empty.
   */
  getTopContext() {
    return this._entries.length > 0 ? this._entries[0].context : null;
  }

  /**
   * Returns the token of the highest-priority active context, or null if stack is empty.
   */
  getTopToken() {
    return this._entries.length > 0 ? this._entries[0].token : null;
  }

  /**
   * Returns true if any active blocking context has priority >= minPriority.
   */
  hasBlockingContextAtLeast(minPriority) {
    return this._entries.some((e) => !e.released && e.blocking && e.priority >= minPriority);
  }

  /**
   * Convenience check: returns true if a ModalUI-tier context is currently active.
   */
  isModalActive() {
    return this._entries.some(
      (e) => !e.released && e.priority >= InputContextPriority.MODAL_UI
    );
  }

  /**
   * Convenience check: returns true if Dialogue or ModalUI is blocking world input.
   */
  isWorldInputBlocked() {
    return this._entries.some(
      (e) => !e.released && e.blocking && e.priority > InputContextPriority.EXPLORATION
    );
  }

  /**
   * Subscribe to resetTransientInput notifications. Returns unsubscribe function.
   */
  onReset(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('InputContextStack.onReset requires a function');
    }
    this._resetListeners.add(listener);
    return () => {
      this._resetListeners.delete(listener);
    };
  }

  /**
   * Subscribe to stack push/pop/dispose notifications. Returns unsubscribe function.
   */
  onChange(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('InputContextStack.onChange requires a function');
    }
    this._changeListeners.add(listener);
    return () => {
      this._changeListeners.delete(listener);
    };
  }

  _emitChange(event) {
    for (const listener of Array.from(this._changeListeners)) {
      try {
        listener(event);
      } catch (err) {
        this._onError(err, { hook: 'changeListener', contextId: event.contextId || event.type });
      }
    }
  }

  getStats() {
    return {
      activeCount: this._entries.length,
      pushCount: this._stats.pushCount,
      popCount: this._stats.popCount,
      dispatchCount: this._stats.dispatchCount,
      consumedCount: this._stats.consumedCount,
      blockedCount: this._stats.blockedCount,
      resetCount: this._stats.resetCount,
      lastResetReason: this._stats.lastResetReason,
      lastResetTimestamp: this._stats.lastResetTimestamp,
      disposed: this._disposed,
    };
  }

  /**
   * Pop and exit all active contexts, clear listeners, and mark stack disposed.
   */
  dispose() {
    if (this._disposed) return;

    this.resetTransientInput('stack_dispose');
    this._disposed = true;

    const remaining = this._entries.slice();
    this._entries.length = 0;
    this._entriesByTokenId.clear();

    for (const entry of remaining) {
      if (entry.released) continue;
      entry.released = true;
      this._stats.popCount += 1;
      if (typeof entry.context.onExit === 'function') {
        try {
          entry.context.onExit();
        } catch (err) {
          this._onError(err, {
            hook: 'onExit',
            contextId: entry.context.id,
            tokenId: entry.tokenId,
          });
        }
      }
    }

    this._emitChange({ type: 'dispose' });
    this._resetListeners.clear();
    this._changeListeners.clear();
  }
}

export function createInputContextStack(options = {}) {
  return new InputContextStack(options);
}
