/**
 * @file src/input/CombatEndTurnGuard.js
 * W6-A3 Accidental End-Turn Confirmation Guard for COMBAT_TURN state.
 *
 * Implements Astra §6.5.3 end-turn safety rules:
 * - Only allows ending the turn when the active combatant is player-controlled.
 * - Blocks ending the turn while a target selection, reaction window, or action
 *   resolution is still pending.
 * - Blocks keydown repeat so holding Enter never chains across multiple party turns.
 * - When unused Action Points or meaningful Movement remains, requires an explicit
 *   second press (double-tap within confirmWindowMs) or HUD confirm call, unless
 *   disabled by veteran player preference (`confirmUnusedResources: false`).
 * - Idempotently locks each committed turnId so duplicate triggers cannot double-end.
 */

export const END_TURN_GUARD_STATUS = Object.freeze({
  CONFIRMED: 'confirmed',
  CONFIRM_REQUIRED: 'confirm_required',
  BLOCKED: 'blocked',
});

export const END_TURN_BLOCK_REASONS = Object.freeze({
  NOT_PLAYER_TURN: 'NOT_PLAYER_TURN',
  PENDING_ACTION_OR_REACTION: 'PENDING_ACTION_OR_REACTION',
  KEY_REPEAT_BLOCKED: 'KEY_REPEAT_BLOCKED',
  TURN_ALREADY_ENDED: 'TURN_ALREADY_ENDED',
  UNUSED_RESOURCES: 'UNUSED_RESOURCES',
});

export const DEFAULT_END_TURN_GUARD_CONFIG = Object.freeze({
  confirmUnusedResources: true,
  confirmWindowMs: 3000,
  minUnusedMovementM: 1.5,
  warnOnUnusedMovement: true,
  requireEligibleTargetsForActionWarn: false,
});

/**
 * Pure helper evaluating whether the active combat turn has unused resources that
 * warrant an accidental-press confirmation prompt before ending the turn.
 *
 * @param {object} [turnState]
 * @param {object} [config]
 * @returns {{
 *   needed: boolean,
 *   unusedAction: boolean,
 *   unusedBonusAction: boolean,
 *   unusedMovementM: number,
 *   i18nKey: string | null,
 *   label: string | null
 * }}
 */
export function needsEndTurnConfirm(turnState = {}, config = DEFAULT_END_TURN_GUARD_CONFIG) {
  const confirmEnabled = config?.confirmUnusedResources !== false;
  const minMoveM = Number.isFinite(config?.minUnusedMovementM)
    ? config.minUnusedMovementM
    : DEFAULT_END_TURN_GUARD_CONFIG.minUnusedMovementM;
  const warnOnMove = config?.warnOnUnusedMovement !== false;
  const requireTargets = Boolean(config?.requireEligibleTargetsForActionWarn);

  const remainingActions = Number.isFinite(turnState?.remainingActions)
    ? Math.max(0, turnState.remainingActions)
    : Number.isFinite(turnState?.ap)
      ? Math.max(0, turnState.ap)
      : 0;
  const remainingBonusActions = Number.isFinite(turnState?.remainingBonusActions)
    ? Math.max(0, turnState.remainingBonusActions)
    : Number.isFinite(turnState?.bonusActions)
      ? Math.max(0, turnState.bonusActions)
      : 0;
  const remainingMovementM = Number.isFinite(turnState?.remainingMovementM)
    ? Math.max(0, turnState.remainingMovementM)
    : Number.isFinite(turnState?.mp)
      ? Math.max(0, turnState.mp)
      : 0;

  const hasEligibleTargets = turnState?.hasEligibleTargets !== false;
  const unusedAction = remainingActions > 0 && (!requireTargets || hasEligibleTargets);
  const unusedBonusAction = remainingBonusActions > 0 && (!requireTargets || hasEligibleTargets);
  const unusedMovement = warnOnMove && remainingMovementM >= minMoveM;

  const needed = Boolean(confirmEnabled && (unusedAction || unusedMovement));

  let i18nKey = null;
  let label = null;
  if (needed) {
    if (unusedAction && unusedMovement) {
      i18nKey = 'input.combat.endTurnConfirmActionAndMove';
      label = '仍有剩余行动与移动力，再按一次 Enter 确认结束回合';
    } else if (unusedAction) {
      i18nKey = 'input.combat.endTurnConfirmAction';
      label = '仍有剩余主要行动，再按一次 Enter 确认结束回合';
    } else {
      i18nKey = 'input.combat.endTurnConfirmMove';
      label = '仍有剩余移动力，再按一次 Enter 确认结束回合';
    }
  }

  return {
    needed,
    unusedAction,
    unusedBonusAction,
    unusedMovementM: remainingMovementM,
    i18nKey,
    label,
  };
}

export class CombatEndTurnGuard {
  /**
   * @param {object} [options]
   * @param {boolean} [options.confirmUnusedResources=true]
   * @param {number} [options.confirmWindowMs=3000]
   * @param {number} [options.minUnusedMovementM=1.5]
   * @param {boolean} [options.warnOnUnusedMovement=true]
   * @param {boolean} [options.requireEligibleTargetsForActionWarn=false]
   * @param {() => number} [options.now]
   */
  constructor(options = {}) {
    this.confirmUnusedResources = options.confirmUnusedResources !== false;
    this.confirmWindowMs =
      Number.isFinite(options.confirmWindowMs) && options.confirmWindowMs > 0
        ? options.confirmWindowMs
        : DEFAULT_END_TURN_GUARD_CONFIG.confirmWindowMs;
    this.minUnusedMovementM =
      Number.isFinite(options.minUnusedMovementM) && options.minUnusedMovementM >= 0
        ? options.minUnusedMovementM
        : DEFAULT_END_TURN_GUARD_CONFIG.minUnusedMovementM;
    this.warnOnUnusedMovement = options.warnOnUnusedMovement !== false;
    this.requireEligibleTargetsForActionWarn = Boolean(options.requireEligibleTargetsForActionWarn);
    this._now = typeof options.now === 'function' ? options.now : () => Date.now();

    /** @type {{ turnKey: string, actorId: string | null, armedAt: number, expiresAt: number, promptLabel: string, i18nKey: string } | null} */
    this._pending = null;
    /** @type {string | null} */
    this._lastCommittedTurnKey = null;
  }

  setConfirmUnusedResources(enabled) {
    this.confirmUnusedResources = Boolean(enabled);
    if (!this.confirmUnusedResources) {
      this._pending = null;
    }
  }

  getConfig() {
    return {
      confirmUnusedResources: this.confirmUnusedResources,
      confirmWindowMs: this.confirmWindowMs,
      minUnusedMovementM: this.minUnusedMovementM,
      warnOnUnusedMovement: this.warnOnUnusedMovement,
      requireEligibleTargetsForActionWarn: this.requireEligibleTargetsForActionWarn,
    };
  }

  needsEndTurnConfirm(turnState = {}) {
    return needsEndTurnConfirm(turnState, this.getConfig());
  }

  _buildTurnKey(turnState = {}) {
    const turnId = turnState.turnId ?? 'default_turn';
    const actorId = turnState.actorId ?? 'active_actor';
    return `${turnId}::${actorId}`;
  }

  /**
   * Request ending the active turn.
   * Returns `{ allowed, status, needsEndTurnConfirm, reason, promptLabel, i18nKey, expiresAt }`.
   */
  requestEndTurn(turnState = {}, nowOverride = null) {
    const nowMs = Number.isFinite(nowOverride) ? nowOverride : this._now();

    // 1. Key repeat must NEVER end consecutive turns
    if (turnState?.repeat === true) {
      return {
        allowed: false,
        status: END_TURN_GUARD_STATUS.BLOCKED,
        needsEndTurnConfirm: false,
        reason: END_TURN_BLOCK_REASONS.KEY_REPEAT_BLOCKED,
        promptLabel: null,
        i18nKey: null,
        expiresAt: null,
      };
    }

    // 2. Only player-controlled actors can end turn via player input
    if (turnState?.isPlayerControlled === false) {
      this._pending = null;
      return {
        allowed: false,
        status: END_TURN_GUARD_STATUS.BLOCKED,
        needsEndTurnConfirm: false,
        reason: END_TURN_BLOCK_REASONS.NOT_PLAYER_TURN,
        promptLabel: null,
        i18nKey: null,
        expiresAt: null,
      };
    }

    // 3. Pending target selection, reaction prompt, or unresolved action blocks turn end
    if (
      turnState?.hasPendingTarget === true ||
      turnState?.hasReactionWindow === true ||
      turnState?.hasPendingResolution === true
    ) {
      this._pending = null;
      return {
        allowed: false,
        status: END_TURN_GUARD_STATUS.BLOCKED,
        needsEndTurnConfirm: false,
        reason: END_TURN_BLOCK_REASONS.PENDING_ACTION_OR_REACTION,
        promptLabel: '请先完成当前瞄准或反应结算',
        i18nKey: 'input.combat.endTurnBlockedPending',
        expiresAt: null,
      };
    }

    const turnKey = this._buildTurnKey(turnState);

    // 4. Idempotent turn lock prevents double-submitting the same turnId
    if (
      turnState?.turnId !== undefined &&
      turnState?.turnId !== null &&
      this._lastCommittedTurnKey === turnKey
    ) {
      return {
        allowed: false,
        status: END_TURN_GUARD_STATUS.BLOCKED,
        needsEndTurnConfirm: false,
        reason: END_TURN_BLOCK_REASONS.TURN_ALREADY_ENDED,
        promptLabel: null,
        i18nKey: null,
        expiresAt: null,
      };
    }

    const check = this.needsEndTurnConfirm(turnState);
    if (!check.needed || turnState?.forceConfirm === true) {
      this._pending = null;
      if (turnState?.turnId !== undefined && turnState?.turnId !== null) {
        this._lastCommittedTurnKey = turnKey;
      }
      return {
        allowed: true,
        status: END_TURN_GUARD_STATUS.CONFIRMED,
        needsEndTurnConfirm: false,
        reason: null,
        promptLabel: null,
        i18nKey: null,
        expiresAt: null,
      };
    }

    // 5. Check active confirmation window for matching (turnId, actorId)
    if (
      this._pending &&
      this._pending.turnKey === turnKey &&
      nowMs <= this._pending.expiresAt
    ) {
      this._pending = null;
      if (turnState?.turnId !== undefined && turnState?.turnId !== null) {
        this._lastCommittedTurnKey = turnKey;
      }
      return {
        allowed: true,
        status: END_TURN_GUARD_STATUS.CONFIRMED,
        needsEndTurnConfirm: false,
        reason: null,
        promptLabel: null,
        i18nKey: null,
        expiresAt: null,
      };
    }

    // 6. Arm confirmation window and ask player to press again or confirm via HUD
    const expiresAt = nowMs + this.confirmWindowMs;
    this._pending = {
      turnKey,
      actorId: turnState?.actorId ?? null,
      armedAt: nowMs,
      expiresAt,
      promptLabel: check.label,
      i18nKey: check.i18nKey,
    };

    return {
      allowed: false,
      status: END_TURN_GUARD_STATUS.CONFIRM_REQUIRED,
      needsEndTurnConfirm: true,
      reason: END_TURN_BLOCK_REASONS.UNUSED_RESOURCES,
      promptLabel: check.label,
      i18nKey: check.i18nKey,
      unusedAction: check.unusedAction,
      unusedBonusAction: check.unusedBonusAction,
      unusedMovementM: check.unusedMovementM,
      expiresAt,
    };
  }

  /**
   * Explicitly confirm a currently pending end-turn prompt (e.g. HUD confirm button).
   */
  confirmPendingEndTurn(turnState = {}, nowOverride = null) {
    const nowMs = Number.isFinite(nowOverride) ? nowOverride : this._now();
    if (!this._pending || nowMs > this._pending.expiresAt) {
      this._pending = null;
      return {
        allowed: false,
        status: END_TURN_GUARD_STATUS.BLOCKED,
        needsEndTurnConfirm: false,
        reason: 'NO_PENDING_CONFIRM',
      };
    }
    return this.requestEndTurn({ ...turnState, forceConfirm: true }, nowMs);
  }

  getPendingConfirm(nowOverride = null) {
    const nowMs = Number.isFinite(nowOverride) ? nowOverride : this._now();
    if (!this._pending) return null;
    if (nowMs > this._pending.expiresAt) {
      this._pending = null;
      return null;
    }
    return { ...this._pending };
  }

  cancelPendingConfirm() {
    const had = this._pending !== null;
    this._pending = null;
    return had;
  }

  notifyTurnChanged() {
    this._pending = null;
  }

  reset() {
    this._pending = null;
    this._lastCommittedTurnKey = null;
  }
}

export function createCombatEndTurnGuard(options = {}) {
  return new CombatEndTurnGuard(options);
}
