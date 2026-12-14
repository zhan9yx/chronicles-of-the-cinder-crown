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

/**
 * Extended W6-A3 / Astra §6.6 priority tiers (strict superset of InputContextPriority).
 */
export const EXTENDED_INPUT_CONTEXT_PRIORITY = Object.freeze({
  EXPLORATION: InputContextPriority.EXPLORATION,
  MOUNTED: InputContextPriority.MOUNTED,
  VEHICLE_SHIP: InputContextPriority.VEHICLE_SHIP,
  PLANNING: 720,
  COMBAT: InputContextPriority.COMBAT,
  COMBAT_TARGETING: InputContextPriority.COMBAT_TARGETING,
  PLACEMENT_OR_FARM: 850,
  BUILD_PLACEMENT: 850,
  CUTSCENE_DIALOGUE: InputContextPriority.CUTSCENE_DIALOGUE,
  REACTION_PROMPT: 950,
  MODAL_UI: InputContextPriority.MODAL_UI,
  REBIND_CAPTURE: 1100,
  TEXT_ENTRY: 1200,
});

/**
 * Frozen Astra V20 5-State PC interaction states.
 */
export const PC_INPUT_STATES = Object.freeze({
  EXPLORATION: 'EXPLORATION',
  COMBAT_TURN: 'COMBAT_TURN',
  DIALOGUE: 'DIALOGUE',
  MODAL_UI: 'MODAL_UI',
  PLACEMENT_OR_FARM: 'PLACEMENT_OR_FARM',
});

export const PC_INPUT_STATE_ORDER = Object.freeze([
  PC_INPUT_STATES.MODAL_UI,
  PC_INPUT_STATES.DIALOGUE,
  PC_INPUT_STATES.PLACEMENT_OR_FARM,
  PC_INPUT_STATES.COMBAT_TURN,
  PC_INPUT_STATES.EXPLORATION,
]);

/**
 * Orthogonal runtime mode enums (Astra §6.6):
 * CameraMode (how the player looks), SimulationMode (whether world advances),
 * and EncounterMode (whether turn-based combat arbitration is active) are strictly decoupled.
 */
export const CAMERA_MODES = Object.freeze({
  CLOSE_EXPLORE: 'close_explore',
  STANDARD_EXPLORE: 'standard_explore',
  TACTICAL_OBSERVE: 'tactical_observe',
  OVERHEAD_TACTICAL: 'overhead_tactical',
  DIALOGUE: 'dialogue',
  PLACEMENT: 'placement',
});

export const SIMULATION_MODES = Object.freeze({
  REALTIME: 'realtime',
  PLANNING_PAUSE: 'planning_pause',
  MENU_PAUSE: 'menu_pause',
});

export const ENCOUNTER_MODES = Object.freeze({
  FREE_ROAM: 'free_roam',
  COMBAT_TURN: 'combat_turn',
});

export const PC_INPUT_STATE_META = Object.freeze({
  [PC_INPUT_STATES.EXPLORATION]: Object.freeze({
    id: PC_INPUT_STATES.EXPLORATION,
    i18nKey: 'input.state.exploration',
    label: '自由探索',
    defaultPriority: EXTENDED_INPUT_CONTEXT_PRIORITY.EXPLORATION,
    defaultBlocking: false,
    capabilities: Object.freeze({
      orbit: true,
      pan: true,
      zoom: true,
      highlight: true,
      moveWorld: true,
      cameraPanWASD: false,
    }),
  }),
  [PC_INPUT_STATES.COMBAT_TURN]: Object.freeze({
    id: PC_INPUT_STATES.COMBAT_TURN,
    i18nKey: 'input.state.combatTurn',
    label: '战术回合',
    defaultPriority: EXTENDED_INPUT_CONTEXT_PRIORITY.COMBAT,
    defaultBlocking: true,
    capabilities: Object.freeze({
      orbit: true,
      pan: true,
      zoom: true,
      highlight: true,
      moveWorld: false,
      cameraPanWASD: true,
    }),
  }),
  [PC_INPUT_STATES.DIALOGUE]: Object.freeze({
    id: PC_INPUT_STATES.DIALOGUE,
    i18nKey: 'input.state.dialogue',
    label: '剧情对话',
    defaultPriority: EXTENDED_INPUT_CONTEXT_PRIORITY.CUTSCENE_DIALOGUE,
    defaultBlocking: true,
    capabilities: Object.freeze({
      orbit: false,
      pan: false,
      zoom: false,
      highlight: false,
      moveWorld: false,
      cameraPanWASD: false,
    }),
  }),
  [PC_INPUT_STATES.MODAL_UI]: Object.freeze({
    id: PC_INPUT_STATES.MODAL_UI,
    i18nKey: 'input.state.modalUi',
    label: '界面弹窗',
    defaultPriority: EXTENDED_INPUT_CONTEXT_PRIORITY.MODAL_UI,
    defaultBlocking: true,
    capabilities: Object.freeze({
      orbit: false,
      pan: false,
      zoom: false,
      highlight: false,
      moveWorld: false,
      cameraPanWASD: false,
    }),
  }),
  [PC_INPUT_STATES.PLACEMENT_OR_FARM]: Object.freeze({
    id: PC_INPUT_STATES.PLACEMENT_OR_FARM,
    i18nKey: 'input.state.placementOrFarm',
    label: '建造与农耕',
    defaultPriority: EXTENDED_INPUT_CONTEXT_PRIORITY.PLACEMENT_OR_FARM,
    defaultBlocking: true,
    capabilities: Object.freeze({
      orbit: true,
      pan: true,
      zoom: true,
      highlight: true,
      moveWorld: false,
      cameraPanWASD: true,
    }),
  }),
});

/**
 * Map any active InputContext (explicit `pcState`, priority tier, or legacy context ID)
 * seamlessly into one of the 5 frozen PC input states.
 *
 * @param {object | null | undefined} context
 * @returns {'EXPLORATION' | 'COMBAT_TURN' | 'DIALOGUE' | 'MODAL_UI' | 'PLACEMENT_OR_FARM'}
 */
export function resolveContextPcState(context) {
  if (!context || typeof context !== 'object') {
    return PC_INPUT_STATES.EXPLORATION;
  }

  if (typeof context.pcState === 'string' && PC_INPUT_STATES[context.pcState]) {
    return PC_INPUT_STATES[context.pcState];
  }

  const priority = Number.isFinite(context.priority) ? context.priority : InputContextPriority.EXPLORATION;
  const idLower = typeof context.id === 'string' ? context.id.toLowerCase() : '';

  if (priority >= InputContextPriority.MODAL_UI || idLower.includes('modal') || idLower.includes('rebind')) {
    return PC_INPUT_STATES.MODAL_UI;
  }
  if (
    priority === EXTENDED_INPUT_CONTEXT_PRIORITY.REACTION_PROMPT ||
    idLower.includes('reaction')
  ) {
    return PC_INPUT_STATES.COMBAT_TURN;
  }
  if (
    priority >= InputContextPriority.CUTSCENE_DIALOGUE ||
    idLower.includes('dialogue') ||
    idLower.includes('cutscene')
  ) {
    return PC_INPUT_STATES.DIALOGUE;
  }
  if (
    priority === EXTENDED_INPUT_CONTEXT_PRIORITY.PLACEMENT_OR_FARM ||
    idLower.includes('placement') ||
    idLower.includes('build') ||
    idLower.includes('farm') ||
    idLower.includes('shop_edit')
  ) {
    return PC_INPUT_STATES.PLACEMENT_OR_FARM;
  }
  if (
    priority >= InputContextPriority.COMBAT ||
    idLower.includes('combat')
  ) {
    return PC_INPUT_STATES.COMBAT_TURN;
  }
  return PC_INPUT_STATES.EXPLORATION;
}

/**
 * Resolve fine-grained gameplay sub-mode (mounted, aerial_flight, vehicle_ship, planning,
 * combat_targeting, reaction_prompt, etc.) from an active InputContext.
 */
export function resolveContextSubMode(context) {
  if (!context || typeof context !== 'object') {
    return 'exploration';
  }
  if (typeof context.subMode === 'string' && context.subMode.trim().length > 0) {
    return context.subMode.trim().toLowerCase();
  }

  const priority = Number.isFinite(context.priority) ? context.priority : InputContextPriority.EXPLORATION;
  const idLower = typeof context.id === 'string' ? context.id.toLowerCase() : '';

  if (idLower.includes('flight') || idLower.includes('aerial')) return 'aerial_flight';
  if (priority >= InputContextPriority.MODAL_UI || idLower.includes('modal')) return 'modal_ui';
  if (priority === EXTENDED_INPUT_CONTEXT_PRIORITY.REACTION_PROMPT || idLower.includes('reaction')) {
    return 'reaction_prompt';
  }
  if (priority >= InputContextPriority.CUTSCENE_DIALOGUE || idLower.includes('dialogue')) return 'dialogue';
  if (
    priority === EXTENDED_INPUT_CONTEXT_PRIORITY.PLACEMENT_OR_FARM ||
    idLower.includes('placement') ||
    idLower.includes('farm') ||
    idLower.includes('build')
  ) {
    return 'placement_or_farm';
  }
  if (priority >= InputContextPriority.COMBAT_TARGETING || idLower.includes('targeting')) {
    return 'combat_targeting';
  }
  if (priority >= InputContextPriority.COMBAT || idLower.includes('combat')) return 'combat_turn';
  if (priority === EXTENDED_INPUT_CONTEXT_PRIORITY.PLANNING || idLower.includes('planning')) return 'planning';
  if (priority >= InputContextPriority.VEHICLE_SHIP || idLower.includes('ship') || idLower.includes('vessel')) {
    return 'vehicle_ship';
  }
  if (priority >= InputContextPriority.MOUNTED || idLower.includes('mount')) return 'mounted';
  return 'exploration';
}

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
   * Resolve the active canonical PC 5-state mode from the highest-priority active context.
   *
   * @returns {'EXPLORATION' | 'COMBAT_TURN' | 'DIALOGUE' | 'MODAL_UI' | 'PLACEMENT_OR_FARM'}
   */
  getActivePcState() {
    const top = this.getTopContext();
    return resolveContextPcState(top);
  }

  /**
   * Resolve the active fine-grained sub-mode (e.g. exploration, mounted, aerial_flight,
   * vehicle_ship, planning, combat_turn, combat_targeting, dialogue, modal_ui, placement_or_farm).
   */
  getActiveSubMode() {
    const top = this.getTopContext();
    return resolveContextSubMode(top);
  }

  /**
   * Compute effective capabilities (`orbit`, `pan`, `zoom`, `highlight`, `moveWorld`, `cameraPanWASD`)
   * for the currently active top context, honoring explicit `context.capabilities` overrides.
   */
  getActiveCapabilities() {
    const top = this.getTopContext();
    const state = resolveContextPcState(top);
    const base = PC_INPUT_STATE_META[state]?.capabilities || PC_INPUT_STATE_META.EXPLORATION.capabilities;
    if (top && top.capabilities && typeof top.capabilities === 'object') {
      return Object.freeze({
        orbit: top.capabilities.orbit !== undefined ? Boolean(top.capabilities.orbit) : base.orbit,
        pan: top.capabilities.pan !== undefined ? Boolean(top.capabilities.pan) : base.pan,
        zoom: top.capabilities.zoom !== undefined ? Boolean(top.capabilities.zoom) : base.zoom,
        highlight: top.capabilities.highlight !== undefined ? Boolean(top.capabilities.highlight) : base.highlight,
        moveWorld: top.capabilities.moveWorld !== undefined ? Boolean(top.capabilities.moveWorld) : base.moveWorld,
        cameraPanWASD:
          top.capabilities.cameraPanWASD !== undefined
            ? Boolean(top.capabilities.cameraPanWASD)
            : base.cameraPanWASD,
      });
    }
    return base;
  }

  /**
   * Check whether a specific interaction capability (`orbit`, `pan`, `zoom`, `highlight`,
   * `moveWorld`, `cameraPanWASD`) is currently authorized by the active context.
   */
  isCapabilityAllowed(capabilityName) {
    if (!isNonEmptyString(capabilityName)) return false;
    const caps = this.getActiveCapabilities();
    return Boolean(caps[capabilityName]);
  }

  /**
   * Build a contract-compliant InputContext pre-configured with 5-state priority, blocking,
   * subMode, and capability authorization.
   */
  createStateContext(pcState, options = {}) {
    const canonicalState = PC_INPUT_STATES[pcState] || PC_INPUT_STATES.EXPLORATION;
    const meta = PC_INPUT_STATE_META[canonicalState];
    const subMode = typeof options.subMode === 'string' ? options.subMode.trim().toLowerCase() : null;

    let defaultPriority = meta.defaultPriority;
    if (subMode === 'mounted' || subMode === 'aerial_flight') {
      defaultPriority = EXTENDED_INPUT_CONTEXT_PRIORITY.MOUNTED;
    } else if (subMode === 'vehicle_ship') {
      defaultPriority = EXTENDED_INPUT_CONTEXT_PRIORITY.VEHICLE_SHIP;
    } else if (subMode === 'planning') {
      defaultPriority = EXTENDED_INPUT_CONTEXT_PRIORITY.PLANNING;
    } else if (subMode === 'combat_targeting') {
      defaultPriority = EXTENDED_INPUT_CONTEXT_PRIORITY.COMBAT_TARGETING;
    } else if (subMode === 'reaction_prompt') {
      defaultPriority = EXTENDED_INPUT_CONTEXT_PRIORITY.REACTION_PROMPT;
    } else if (subMode === 'rebind_capture') {
      defaultPriority = EXTENDED_INPUT_CONTEXT_PRIORITY.REBIND_CAPTURE;
    } else if (subMode === 'text_entry') {
      defaultPriority = EXTENDED_INPUT_CONTEXT_PRIORITY.TEXT_ENTRY;
    }

    const baseCaps = meta.capabilities;
    const mergedCaps = options.capabilities
      ? Object.freeze({ ...baseCaps, ...options.capabilities })
      : baseCaps;

    return {
      id: isNonEmptyString(options.id)
        ? options.id.trim()
        : subMode || canonicalState.toLowerCase(),
      priority: Number.isFinite(options.priority) ? options.priority : defaultPriority,
      blocking: options.blocking !== undefined ? Boolean(options.blocking) : meta.defaultBlocking,
      owner: options.owner,
      pcState: canonicalState,
      subMode: subMode || canonicalState.toLowerCase(),
      capabilities: mergedCaps,
      handle: typeof options.handle === 'function' ? options.handle : () => false,
      onEnter: options.onEnter,
      onExit: options.onExit,
      onResetTransientInput: options.onResetTransientInput,
    };
  }

  /**
   * Convenience wrapper that builds and pushes a 5-state InputContext and returns its token.
   */
  pushStateContext(pcState, options = {}) {
    return this.push(this.createStateContext(pcState, options));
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
