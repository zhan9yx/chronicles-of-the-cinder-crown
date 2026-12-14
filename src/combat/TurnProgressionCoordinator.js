/**
 * 《烬冠之门》(Chronicles of the Cinder Crown)
 * Single-Writer Combat Turn Progression Coordinator (W6-B1 / ASTRA P0-1)
 *
 * Guarantees:
 * 1. Every active turn receives a unique monotonically increasing `turnEpoch` and `turnId`
 *    (`enc_${encounterId}_r${round}_t${turnEpoch}_${actorId}`).
 * 2. Hostile AI phases (`planHostileTurn` -> `executeHostileActions`) are strictly decoupled
 *    from turn advancement (`advanceTurnOnce`), eliminating the post-AI double-`endTurn()` bug.
 * 3. Both player and AI share `advanceTurnOnce()`: duplicate commits for the same `turnId` /
 *    `turnEpoch` are idempotently rejected without advancing a second initiative slot.
 * 4. Reaction interrupt windows (`suspendForReaction` / `resumeAfterReaction`) block premature
 *    turn advancement until resolved.
 * 5. Round Rollover executes strictly once per round boundary (`turnIndex` wrap), preventing
 *    double surface/condition decrements while skipping downed (`hp <= 0`) units cleanly.
 * 6. Full deterministic `serialize()` / `restore()` support across mid-combat save/load.
 *
 * Pure ES Module - Zero external dependencies, zero Unicode emojis, zero spaced middle dots.
 */

import { resolveTerm } from '../i18n/index.js';

export const TURN_PROGRESSION_SCHEMA_VERSION = 1;

export const TURN_PHASES = Object.freeze({
  IDLE: 'IDLE',
  TURN_ACTIVE: 'TURN_ACTIVE',
  AI_PLANNING: 'AI_PLANNING',
  AI_EXECUTING: 'AI_EXECUTING',
  AWAITING_TURN_END: 'AWAITING_TURN_END',
  REACTION_SUSPENDED: 'REACTION_SUSPENDED',
  ENCOUNTER_ENDED: 'ENCOUNTER_ENDED'
});

export const TURN_ADVANCE_CODES = Object.freeze({
  OK: 'OK',
  DUPLICATE_TURN_COMMIT: 'DUPLICATE_TURN_COMMIT',
  REACTION_WINDOW_PENDING: 'REACTION_WINDOW_PENDING',
  OUT_OF_COMBAT: 'OUT_OF_COMBAT',
  STALE_TURN_ID: 'STALE_TURN_ID',
  ACTOR_MISMATCH: 'ACTOR_MISMATCH',
  ENCOUNTER_ENDED: 'ENCOUNTER_ENDED',
  NO_LIVING_COMBATANTS: 'NO_LIVING_COMBATANTS'
});

const MAX_COMMITTED_TURN_HISTORY = 512;

export function formatCanonicalTurnId(encounterId, round, turnEpoch, actorId) {
  const safeEnc = String(encounterId || '1').replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeRound = Math.max(1, Math.trunc(Number(round) || 1));
  const safeEpoch = Math.max(1, Math.trunc(Number(turnEpoch) || 1));
  const safeActor = String(actorId || 'none').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `enc_${safeEnc}_r${safeRound}_t${safeEpoch}_${safeActor}`;
}

export class TurnProgressionCoordinator {
  /**
   * @param {object} [options]
   * @param {(actorId: string) => boolean} [options.isUnitAlive]
   * @param {(actorId: string) => object | null} [options.getUnit]
   * @param {() => { ended: boolean, winnerFaction?: string | null, winner?: string | null }} [options.checkEncounterEnd]
   * @param {(actorId: string, turnMeta: object) => void} [options.onTurnEnding]
   * @param {(rolloverMeta: object) => void} [options.onRoundRollover]
   * @param {(actorId: string, turnMeta: object) => void} [options.onTurnStarted]
   * @param {(outcome: object, turnMeta: object) => void} [options.onEncounterEnded]
   */
  constructor(options = {}) {
    this._isUnitAlive =
      typeof options.isUnitAlive === 'function' ? options.isUnitAlive : () => true;
    this._getUnit = typeof options.getUnit === 'function' ? options.getUnit : () => null;
    this._checkEncounterEnd =
      typeof options.checkEncounterEnd === 'function'
        ? options.checkEncounterEnd
        : () => ({ ended: false, winnerFaction: null });
    this._onTurnEnding =
      typeof options.onTurnEnding === 'function' ? options.onTurnEnding : null;
    this._onRoundRollover =
      typeof options.onRoundRollover === 'function' ? options.onRoundRollover : null;
    this._onTurnStarted =
      typeof options.onTurnStarted === 'function' ? options.onTurnStarted : null;
    this._onEncounterEnded =
      typeof options.onEncounterEnded === 'function' ? options.onEncounterEnded : null;

    this._encounterSeq = 0;
    this._reactionSeq = 0;
    this._activityCounter = 0;

    this._resetEncounterState();
  }

  _resetEncounterState() {
    this._encounterId = null;
    this._inCombat = false;
    this._round = 0;
    this._turnIndex = 0;
    this._turnOrder = [];
    this._turnEpoch = 0;
    this._currentTurnId = null;
    this._currentActorId = null;
    this._turnPhase = TURN_PHASES.IDLE;
    this._lastRolloverRound = 1;

    /** @type {Set<string>} */
    this._committedTurnIdSet = new Set();
    /** @type {Set<number>} */
    this._committedEpochSet = new Set();
    /** @type {Array<{ turnId: string, turnEpoch: number, round: number, actorId: string, reason: string }>} */
    this._committedHistory = [];

    /** @type {Map<string, object>} */
    this._pendingReactions = new Map();

    this._pendingHostileCommit = null;
    this._autoAdvancedGuard = null;
    this._latchedEncounterOutcome = null;
    this._roundRolloverCount = 0;
  }

  get encounterId() {
    return this._encounterId;
  }

  get inCombat() {
    return this._inCombat;
  }

  get round() {
    return this._round;
  }

  get turnIndex() {
    return this._turnIndex;
  }

  get turnOrder() {
    return [...this._turnOrder];
  }

  get turnEpoch() {
    return this._turnEpoch;
  }

  get currentTurnId() {
    return this._currentTurnId;
  }

  get currentActorId() {
    return this._currentActorId;
  }

  get turnPhase() {
    return this._turnPhase;
  }

  get roundRolloverCount() {
    return this._roundRolloverCount;
  }

  getCurrentTurnId() {
    return this._currentTurnId;
  }

  getCurrentTurnEpoch() {
    return this._turnEpoch;
  }

  getCurrentTurnSnapshot() {
    return Object.freeze({
      encounterId: this._encounterId,
      inCombat: this._inCombat,
      round: this._round,
      turnIndex: this._turnIndex,
      turnOrder: Object.freeze([...this._turnOrder]),
      turnEpoch: this._turnEpoch,
      turnId: this._currentTurnId,
      activeCombatantId: this._currentActorId,
      turnPhase: this._turnPhase,
      pendingReactionCount: this._pendingReactions.size,
      hasPendingHostileCommit: Boolean(this._pendingHostileCommit),
      roundRolloverCount: this._roundRolloverCount,
      initiativeLabel: resolveTerm('initiative', 'zh-CN')
    });
  }

  /**
   * Presentation callbacks can check whether an async timer / animation still belongs
   * to the currently active authoritative turn.
   *
   * @param {string | number} turnIdOrEpoch
   * @returns {boolean}
   */
  isTurnCurrent(turnIdOrEpoch) {
    if (!this._inCombat) return false;
    if (typeof turnIdOrEpoch === 'number') {
      return Number.isInteger(turnIdOrEpoch) && turnIdOrEpoch === this._turnEpoch;
    }
    if (typeof turnIdOrEpoch === 'string' && turnIdOrEpoch.length > 0) {
      return turnIdOrEpoch === this._currentTurnId;
    }
    return false;
  }

  /**
   * Notify coordinator that a tactical move or action occurred on the active turn.
   * Clears any legacy auto-advance absorption guard so normal turn progression proceeds.
   */
  recordTurnActivity() {
    this._activityCounter += 1;
    this._autoAdvancedGuard = null;
  }

  /**
   * Initialize turn progression for a newly started encounter.
   */
  beginEncounter({
    encounterId = null,
    turnOrder = [],
    round = 1,
    initialTurnIndex = 0
  } = {}) {
    this._resetEncounterState();
    this._encounterSeq += 1;
    this._encounterId =
      typeof encounterId === 'string' && encounterId.trim().length > 0
        ? encounterId.trim()
        : String(this._encounterSeq);
    this._turnOrder = Array.isArray(turnOrder) ? turnOrder.map((id) => String(id)) : [];
    this._round = Math.max(1, Math.trunc(Number(round) || 1));
    this._lastRolloverRound = this._round;
    this._inCombat = true;

    if (this._turnOrder.length === 0) {
      this._turnIndex = 0;
      this._turnEpoch = 0;
      this._currentActorId = null;
      this._currentTurnId = null;
      this._turnPhase = TURN_PHASES.IDLE;
      return this.getCurrentTurnSnapshot();
    }

    let chosenIdx = Math.max(0, Math.min(this._turnOrder.length - 1, Math.trunc(Number(initialTurnIndex) || 0)));
    for (let step = 0; step < this._turnOrder.length; step += 1) {
      const idx = (chosenIdx + step) % this._turnOrder.length;
      const candidateId = this._turnOrder[idx];
      if (this._isUnitAlive(candidateId)) {
        chosenIdx = idx;
        break;
      }
    }

    this._turnIndex = chosenIdx;
    this._allocateAndStartTurn(this._turnOrder[chosenIdx], { skipStartHazardAutoAdvance: true });
    return this.getCurrentTurnSnapshot();
  }

  _allocateAndStartTurn(actorId, { skipStartHazardAutoAdvance = false } = {}) {
    this._turnEpoch += 1;
    this._currentActorId = actorId;
    this._currentTurnId = formatCanonicalTurnId(
      this._encounterId,
      this._round,
      this._turnEpoch,
      actorId
    );
    this._turnPhase = TURN_PHASES.TURN_ACTIVE;
    this._pendingHostileCommit = null;

    const turnMeta = {
      encounterId: this._encounterId,
      round: this._round,
      turnIndex: this._turnIndex,
      turnEpoch: this._turnEpoch,
      turnId: this._currentTurnId,
      actorId
    };

    if (this._onTurnStarted) {
      this._onTurnStarted(actorId, turnMeta);
    }

    if (!skipStartHazardAutoAdvance && this._inCombat && !this._isUnitAlive(actorId)) {
      const endCheck = this._checkEncounterEnd();
      if (endCheck && endCheck.ended) {
        this._latchedEncounterOutcome = {
          ended: true,
          winnerFaction: endCheck.winnerFaction ?? endCheck.winner ?? null,
          winner: endCheck.winner ?? endCheck.winnerFaction ?? null
        };
        this._finalizeEncounter(this._latchedEncounterOutcome);
        return;
      }
      this._autoSkipStartOfTurnDownedUnit();
    }
  }

  _autoSkipStartOfTurnDownedUnit() {
    let guard = 0;
    while (
      this._inCombat &&
      this._currentActorId &&
      !this._isUnitAlive(this._currentActorId) &&
      guard < this._turnOrder.length
    ) {
      guard += 1;
      const deadActorId = this._currentActorId;
      const deadTurnId = this._currentTurnId;
      const deadEpoch = this._turnEpoch;
      const deadMeta = {
        encounterId: this._encounterId,
        round: this._round,
        turnIndex: this._turnIndex,
        turnEpoch: deadEpoch,
        turnId: deadTurnId,
        actorId: deadActorId,
        reason: 'downed_on_turn_start'
      };

      if (this._onTurnEnding) {
        this._onTurnEnding(deadActorId, deadMeta);
      }
      this._recordCommittedTurn(deadTurnId, deadEpoch, this._round, deadActorId, 'downed_on_turn_start');

      const endCheck = this._checkEncounterEnd();
      if (endCheck && endCheck.ended) {
        this._latchedEncounterOutcome = {
          ended: true,
          winnerFaction: endCheck.winnerFaction ?? endCheck.winner ?? null,
          winner: endCheck.winner ?? endCheck.winnerFaction ?? null
        };
        this._finalizeEncounter(this._latchedEncounterOutcome);
        return;
      }

      const nextSlot = this._scanNextLivingSlot();
      if (!nextSlot.found) {
        this._finalizeEncounter({ ended: true, winnerFaction: null, winner: null });
        return;
      }
      this._turnEpoch += 1;
      this._currentActorId = nextSlot.actorId;
      this._currentTurnId = formatCanonicalTurnId(
        this._encounterId,
        this._round,
        this._turnEpoch,
        nextSlot.actorId
      );
      this._turnPhase = TURN_PHASES.TURN_ACTIVE;
      this._pendingHostileCommit = null;

      if (this._onTurnStarted) {
        this._onTurnStarted(nextSlot.actorId, {
          encounterId: this._encounterId,
          round: this._round,
          turnIndex: this._turnIndex,
          turnEpoch: this._turnEpoch,
          turnId: this._currentTurnId,
          actorId: nextSlot.actorId
        });
      }
    }
  }

  _recordCommittedTurn(turnId, turnEpoch, round, actorId, reason) {
    if (!turnId) return;
    this._committedTurnIdSet.add(turnId);
    if (Number.isInteger(turnEpoch) && turnEpoch > 0) {
      this._committedEpochSet.add(turnEpoch);
    }
    this._committedHistory.push({
      turnId,
      turnEpoch,
      round,
      actorId: String(actorId || ''),
      reason: String(reason || 'turn_end')
    });
    if (this._committedHistory.length > MAX_COMMITTED_TURN_HISTORY) {
      const evicted = this._committedHistory.shift();
      if (evicted) {
        this._committedTurnIdSet.delete(evicted.turnId);
        this._committedEpochSet.delete(evicted.turnEpoch);
      }
    }
  }

  _scanNextLivingSlot() {
    if (this._turnOrder.length === 0) {
      return { found: false, actorId: null, rolledRound: false };
    }
    let rolledRound = false;
    for (let step = 0; step < this._turnOrder.length; step += 1) {
      this._turnIndex += 1;
      if (this._turnIndex >= this._turnOrder.length) {
        this._turnIndex = 0;
        if (!rolledRound) {
          rolledRound = true;
          const prevRound = this._round;
          this._round += 1;
          if (this._round > this._lastRolloverRound) {
            this._lastRolloverRound = this._round;
            this._roundRolloverCount += 1;
            if (this._onRoundRollover) {
              this._onRoundRollover({
                encounterId: this._encounterId,
                previousRound: prevRound,
                round: this._round,
                turnEpoch: this._turnEpoch,
                rolloverCount: this._roundRolloverCount
              });
            }
          }
        }
      }
      const candidateId = this._turnOrder[this._turnIndex];
      if (this._isUnitAlive(candidateId)) {
        return { found: true, actorId: candidateId, rolledRound };
      }
    }
    return { found: false, actorId: null, rolledRound };
  }

  _finalizeEncounter(outcome) {
    const prevTurnId = this._currentTurnId;
    const prevEpoch = this._turnEpoch;
    const prevActor = this._currentActorId;
    this._inCombat = false;
    this._turnPhase = TURN_PHASES.ENCOUNTER_ENDED;
    this._pendingHostileCommit = null;
    this._autoAdvancedGuard = null;
    this._pendingReactions.clear();
    if (this._onEncounterEnded) {
      this._onEncounterEnded(outcome, {
        encounterId: this._encounterId,
        round: this._round,
        turnId: prevTurnId,
        turnEpoch: prevEpoch,
        actorId: prevActor
      });
    }
  }

  /**
   * Explicitly terminate encounter progression (e.g., mounted road breakout or scripted end).
   */
  endEncounter(outcome = { ended: true, winnerFaction: null }) {
    this._latchedEncounterOutcome = {
      ended: true,
      winnerFaction: outcome?.winnerFaction ?? outcome?.winner ?? null,
      winner: outcome?.winner ?? outcome?.winnerFaction ?? null
    };
    this._finalizeEncounter(this._latchedEncounterOutcome);
    return this.getCurrentTurnSnapshot();
  }

  hasPendingReaction() {
    return this._pendingReactions.size > 0;
  }

  getPendingReactions() {
    return Array.from(this._pendingReactions.values()).map((entry) => Object.freeze({ ...entry }));
  }

  /**
   * Open a reaction interrupt window that suspends premature turn end until resolved.
   */
  suspendForReaction({
    reactionId = null,
    reactorId = null,
    triggerActorId = null,
    actionId = null,
    reason = 'reaction_prompt'
  } = {}) {
    if (!this._inCombat) {
      return Object.freeze({
        ok: false,
        code: TURN_ADVANCE_CODES.OUT_OF_COMBAT,
        reactionId: null
      });
    }
    this._reactionSeq += 1;
    const id =
      typeof reactionId === 'string' && reactionId.trim().length > 0
        ? reactionId.trim()
        : `rxn_${this._encounterId}_${this._turnEpoch}_${this._reactionSeq}`;
    const prevPhase =
      this._turnPhase === TURN_PHASES.REACTION_SUSPENDED
        ? this._phaseBeforeReaction || TURN_PHASES.TURN_ACTIVE
        : this._turnPhase;
    this._phaseBeforeReaction = prevPhase;
    const record = {
      reactionId: id,
      turnId: this._currentTurnId,
      turnEpoch: this._turnEpoch,
      round: this._round,
      reactorId: reactorId ? String(reactorId) : null,
      triggerActorId: triggerActorId ? String(triggerActorId) : this._currentActorId,
      actionId: actionId ? String(actionId) : null,
      reason: String(reason || 'reaction_prompt')
    };
    this._pendingReactions.set(id, record);
    this._turnPhase = TURN_PHASES.REACTION_SUSPENDED;
    return Object.freeze({
      ok: true,
      reactionId: id,
      turnId: this._currentTurnId,
      turnEpoch: this._turnEpoch,
      pendingReactionCount: this._pendingReactions.size,
      record: Object.freeze({ ...record })
    });
  }

  openReactionWindow(options = {}) {
    return this.suspendForReaction(options);
  }

  /**
   * Resolve a pending reaction interrupt window and resume turn progression eligibility.
   */
  resumeAfterReaction(reactionId = null, resolution = {}) {
    if (reactionId && this._pendingReactions.has(reactionId)) {
      this._pendingReactions.delete(reactionId);
    } else if (!reactionId && this._pendingReactions.size === 1) {
      const onlyKey = this._pendingReactions.keys().next().value;
      this._pendingReactions.delete(onlyKey);
    } else if (!reactionId && resolution?.clearAll === true) {
      this._pendingReactions.clear();
    } else {
      return Object.freeze({
        ok: false,
        resolved: false,
        pendingReactionCount: this._pendingReactions.size,
        turnId: this._currentTurnId
      });
    }

    if (this._pendingReactions.size === 0 && this._inCombat) {
      this._turnPhase = this._pendingHostileCommit
        ? TURN_PHASES.AWAITING_TURN_END
        : this._phaseBeforeReaction || TURN_PHASES.TURN_ACTIVE;
      this._phaseBeforeReaction = null;
    }

    return Object.freeze({
      ok: true,
      resolved: true,
      reactionId,
      resolution: Object.freeze({ ...(resolution || {}) }),
      pendingReactionCount: this._pendingReactions.size,
      turnId: this._currentTurnId,
      turnPhase: this._turnPhase
    });
  }

  resolveReactionWindow(reactionId = null, resolution = {}) {
    return this.resumeAfterReaction(reactionId, resolution);
  }

  /**
   * Phase 1 of Hostile AI Turn: Compute deterministic AI tactical plan without advancing turn.
   */
  planHostileTurn(actorId, plannerFn) {
    if (!this._inCombat) {
      return Object.freeze({
        ok: false,
        code: TURN_ADVANCE_CODES.OUT_OF_COMBAT,
        actorId: String(actorId || ''),
        turnId: this._currentTurnId,
        turnEpoch: this._turnEpoch,
        noop: true
      });
    }
    if (this._turnPhase !== TURN_PHASES.REACTION_SUSPENDED) {
      this._turnPhase = TURN_PHASES.AI_PLANNING;
    }
    const rawPlan = typeof plannerFn === 'function' ? plannerFn(actorId) : { noop: false };
    return Object.freeze({
      ok: true,
      actorId: String(actorId || ''),
      turnId: this._currentTurnId,
      turnEpoch: this._turnEpoch,
      round: this._round,
      ...(rawPlan && typeof rawPlan === 'object' ? rawPlan : {})
    });
  }

  /**
   * Phase 2 of Hostile AI Turn: Execute movement and actions ONLY (never calls `endTurn()`).
   */
  executeHostileActions(actorId, plan, executorFn) {
    if (!this._inCombat) {
      return Object.freeze({
        ok: false,
        code: TURN_ADVANCE_CODES.OUT_OF_COMBAT,
        actorId: String(actorId || ''),
        turnId: this._currentTurnId,
        turnEpoch: this._turnEpoch,
        advanced: false
      });
    }

    const activeTurnId = this._currentTurnId;
    const activeEpoch = this._turnEpoch;
    if (this._turnPhase !== TURN_PHASES.REACTION_SUSPENDED) {
      this._turnPhase = TURN_PHASES.AI_EXECUTING;
    }
    this.recordTurnActivity();

    const rawExec = typeof executorFn === 'function' ? executorFn(actorId, plan) : {};
    const endCheck = this._checkEncounterEnd();
    if (endCheck && endCheck.ended) {
      this._latchedEncounterOutcome = {
        ended: true,
        winnerFaction: endCheck.winnerFaction ?? endCheck.winner ?? null,
        winner: endCheck.winner ?? endCheck.winnerFaction ?? null
      };
    }

    this._pendingHostileCommit = {
      turnId: activeTurnId,
      turnEpoch: activeEpoch,
      actorId: String(actorId || this._currentActorId || '')
    };
    if (this._turnPhase !== TURN_PHASES.REACTION_SUSPENDED) {
      this._turnPhase = TURN_PHASES.AWAITING_TURN_END;
    }

    return Object.freeze({
      ok: true,
      actorId: String(actorId || ''),
      turnId: activeTurnId,
      turnEpoch: activeEpoch,
      round: this._round,
      advanced: false,
      awaitingTurnAdvance: true,
      encounterEndedLatched: Boolean(this._latchedEncounterOutcome?.ended),
      ...(rawExec && typeof rawExec === 'object' ? rawExec : {})
    });
  }

  /**
   * Record that `runHostileTurn(..., { autoEndTurn: true })` already advanced `fromTurnId -> toTurnId`,
   * allowing a redundant synchronous legacy `endTurn()` with zero intervening activity to be absorbed.
   */
  markAutoAdvancedHostileTurn(fromTurnId, fromActorId) {
    this._autoAdvancedGuard = {
      fromTurnId,
      fromActorId: String(fromActorId || ''),
      landedTurnId: this._currentTurnId,
      landedEpoch: this._turnEpoch,
      activitySnapshot: this._activityCounter
    };
  }

  /**
   * Single-Writer Authoritative Turn Advancement shared by both Player UI and Hostile AI.
   *
   * @param {object} [options]
   * @param {string | null} [options.expectedTurnId]
   * @param {number | null} [options.expectedTurnEpoch]
   * @param {string | null} [options.expectedActorId]
   * @param {string} [options.reason]
   * @param {boolean} [options.force]
   * @param {boolean} [options.isLegacyUnscopedEndTurn]
   */
  advanceTurnOnce({
    expectedTurnId = null,
    expectedTurnEpoch = null,
    expectedActorId = null,
    reason = 'turn_end',
    force = false,
    isLegacyUnscopedEndTurn = false
  } = {}) {
    // 1. Explicit duplicate turnId / turnEpoch check (works even if encounter ended on that turn!)
    if (typeof expectedTurnId === 'string' && expectedTurnId.length > 0) {
      if (this._committedTurnIdSet.has(expectedTurnId)) {
        return Object.freeze({
          ok: true,
          advanced: false,
          duplicate: true,
          code: TURN_ADVANCE_CODES.DUPLICATE_TURN_COMMIT,
          committedTurnId: expectedTurnId,
          turnId: this._currentTurnId,
          turnEpoch: this._turnEpoch,
          round: this._round,
          turnIndex: this._turnIndex,
          activeCombatantId: this._currentActorId,
          inCombat: this._inCombat
        });
      }
    }
    if (Number.isInteger(expectedTurnEpoch) && expectedTurnEpoch > 0) {
      if (this._committedEpochSet.has(expectedTurnEpoch)) {
        return Object.freeze({
          ok: true,
          advanced: false,
          duplicate: true,
          code: TURN_ADVANCE_CODES.DUPLICATE_TURN_COMMIT,
          committedTurnEpoch: expectedTurnEpoch,
          turnId: this._currentTurnId,
          turnEpoch: this._turnEpoch,
          round: this._round,
          turnIndex: this._turnIndex,
          activeCombatantId: this._currentActorId,
          inCombat: this._inCombat
        });
      }
    }

    // 2. Absorb redundant legacy unscoped `endTurn()` right after `runHostileTurn(..., { autoEndTurn: true })`
    if (
      isLegacyUnscopedEndTurn &&
      !expectedTurnId &&
      !expectedTurnEpoch &&
      this._autoAdvancedGuard &&
      this._autoAdvancedGuard.landedTurnId === this._currentTurnId &&
      this._autoAdvancedGuard.activitySnapshot === this._activityCounter
    ) {
      const guard = this._autoAdvancedGuard;
      this._autoAdvancedGuard = null;
      return Object.freeze({
        ok: true,
        advanced: false,
        duplicate: true,
        code: TURN_ADVANCE_CODES.DUPLICATE_TURN_COMMIT,
        committedTurnId: guard.fromTurnId,
        turnId: this._currentTurnId,
        turnEpoch: this._turnEpoch,
        round: this._round,
        turnIndex: this._turnIndex,
        activeCombatantId: this._currentActorId,
        inCombat: this._inCombat
      });
    }

    if (!this._inCombat || this._turnOrder.length === 0) {
      return Object.freeze({
        ok: false,
        advanced: false,
        duplicate: false,
        code: TURN_ADVANCE_CODES.OUT_OF_COMBAT,
        turnId: this._currentTurnId,
        turnEpoch: this._turnEpoch,
        round: this._round,
        turnIndex: this._turnIndex,
        activeCombatantId: this._currentActorId,
        inCombat: false
      });
    }

    // 3. Validate expectedTurnId / expectedTurnEpoch / expectedActorId against current active turn
    if (
      typeof expectedTurnId === 'string' &&
      expectedTurnId.length > 0 &&
      expectedTurnId !== this._currentTurnId
    ) {
      return Object.freeze({
        ok: false,
        advanced: false,
        duplicate: false,
        code: TURN_ADVANCE_CODES.STALE_TURN_ID,
        expectedTurnId,
        turnId: this._currentTurnId,
        turnEpoch: this._turnEpoch,
        round: this._round,
        turnIndex: this._turnIndex,
        activeCombatantId: this._currentActorId,
        inCombat: this._inCombat
      });
    }

    if (
      Number.isInteger(expectedTurnEpoch) &&
      expectedTurnEpoch > 0 &&
      expectedTurnEpoch !== this._turnEpoch
    ) {
      return Object.freeze({
        ok: false,
        advanced: false,
        duplicate: false,
        code: TURN_ADVANCE_CODES.STALE_TURN_ID,
        expectedTurnEpoch,
        turnId: this._currentTurnId,
        turnEpoch: this._turnEpoch,
        round: this._round,
        turnIndex: this._turnIndex,
        activeCombatantId: this._currentActorId,
        inCombat: this._inCombat
      });
    }

    if (
      typeof expectedActorId === 'string' &&
      expectedActorId.length > 0 &&
      expectedActorId !== this._currentActorId
    ) {
      return Object.freeze({
        ok: false,
        advanced: false,
        duplicate: false,
        code: TURN_ADVANCE_CODES.ACTOR_MISMATCH,
        expectedActorId,
        turnId: this._currentTurnId,
        turnEpoch: this._turnEpoch,
        round: this._round,
        turnIndex: this._turnIndex,
        activeCombatantId: this._currentActorId,
        inCombat: this._inCombat
      });
    }

    // 4. Reaction interrupt barrier: block premature turn advancement while reaction prompt is open
    if (!force && this._pendingReactions.size > 0) {
      return Object.freeze({
        ok: false,
        advanced: false,
        duplicate: false,
        blockedByReaction: true,
        code: TURN_ADVANCE_CODES.REACTION_WINDOW_PENDING,
        pendingReactionIds: Object.freeze(Array.from(this._pendingReactions.keys())),
        turnId: this._currentTurnId,
        turnEpoch: this._turnEpoch,
        round: this._round,
        turnIndex: this._turnIndex,
        activeCombatantId: this._currentActorId,
        inCombat: this._inCombat
      });
    }
    if (force && this._pendingReactions.size > 0) {
      this._pendingReactions.clear();
    }

    const endingTurnId = this._currentTurnId;
    const endingEpoch = this._turnEpoch;
    const endingActorId = this._currentActorId;
    const prevRound = this._round;

    this._autoAdvancedGuard = null;
    this._pendingHostileCommit = null;

    // 5. Run end-of-turn callback strictly ONCE for endingTurnId
    if (this._onTurnEnding && endingActorId) {
      this._onTurnEnding(endingActorId, {
        encounterId: this._encounterId,
        round: this._round,
        turnIndex: this._turnIndex,
        turnEpoch: endingEpoch,
        turnId: endingTurnId,
        actorId: endingActorId,
        reason
      });
    }

    this._recordCommittedTurn(endingTurnId, endingEpoch, prevRound, endingActorId, reason);

    // 6. Check victory / defeat (including latched outcome from pre-revive defeat check)
    const liveEnd = this._checkEncounterEnd();
    const finalOutcome =
      this._latchedEncounterOutcome?.ended
        ? this._latchedEncounterOutcome
        : liveEnd && liveEnd.ended
          ? {
              ended: true,
              winnerFaction: liveEnd.winnerFaction ?? liveEnd.winner ?? null,
              winner: liveEnd.winner ?? liveEnd.winnerFaction ?? null
            }
          : null;

    if (finalOutcome && finalOutcome.ended) {
      this._latchedEncounterOutcome = finalOutcome;
      this._finalizeEncounter(finalOutcome);
      return Object.freeze({
        ok: true,
        advanced: true,
        duplicate: false,
        encounterEnded: true,
        winnerFaction: finalOutcome.winnerFaction,
        code: TURN_ADVANCE_CODES.ENCOUNTER_ENDED,
        previousTurnId: endingTurnId,
        previousTurnEpoch: endingEpoch,
        previousActorId: endingActorId,
        previousRound: prevRound,
        turnId: null,
        turnEpoch: this._turnEpoch,
        round: this._round,
        turnIndex: this._turnIndex,
        activeCombatantId: null,
        rolledNewRound: false,
        inCombat: false
      });
    }

    // 7. Scan forward strictly 1 living initiative slot (skipping dead / downed units)
    const nextSlot = this._scanNextLivingSlot();
    if (!nextSlot.found || !nextSlot.actorId) {
      const fallbackOutcome = { ended: true, winnerFaction: null, winner: null };
      this._finalizeEncounter(fallbackOutcome);
      return Object.freeze({
        ok: true,
        advanced: false,
        duplicate: false,
        encounterEnded: true,
        code: TURN_ADVANCE_CODES.NO_LIVING_COMBATANTS,
        previousTurnId: endingTurnId,
        previousTurnEpoch: endingEpoch,
        previousActorId: endingActorId,
        previousRound: prevRound,
        turnId: null,
        turnEpoch: this._turnEpoch,
        round: this._round,
        turnIndex: this._turnIndex,
        activeCombatantId: null,
        rolledNewRound: nextSlot.rolledRound,
        inCombat: false
      });
    }

    // 8. Start next living unit's authoritative turn (auto-skipping if start-of-turn hazard kills them)
    this._allocateAndStartTurn(nextSlot.actorId, { skipStartHazardAutoAdvance: false });

    return Object.freeze({
      ok: true,
      advanced: true,
      duplicate: false,
      encounterEnded: !this._inCombat,
      code: this._inCombat ? TURN_ADVANCE_CODES.OK : TURN_ADVANCE_CODES.ENCOUNTER_ENDED,
      previousTurnId: endingTurnId,
      previousTurnEpoch: endingEpoch,
      previousActorId: endingActorId,
      previousRound: prevRound,
      turnId: this._inCombat ? this._currentTurnId : null,
      turnEpoch: this._turnEpoch,
      round: this._round,
      turnIndex: this._turnIndex,
      activeCombatantId: this._inCombat ? this._currentActorId : null,
      rolledNewRound: this._round > prevRound,
      inCombat: this._inCombat
    });
  }

  /**
   * Export deterministic JSON-serializable turn progression state for save snapshots.
   */
  serialize() {
    return {
      schemaVersion: TURN_PROGRESSION_SCHEMA_VERSION,
      encounterSeq: this._encounterSeq,
      reactionSeq: this._reactionSeq,
      encounterId: this._encounterId,
      inCombat: this._inCombat,
      round: this._round,
      turnIndex: this._turnIndex,
      turnOrder: [...this._turnOrder],
      turnEpoch: this._turnEpoch,
      currentTurnId: this._currentTurnId,
      currentActorId: this._currentActorId,
      turnPhase: this._turnPhase,
      lastRolloverRound: this._lastRolloverRound,
      roundRolloverCount: this._roundRolloverCount,
      committedHistory: this._committedHistory.map((item) => ({ ...item })),
      pendingReactions: Array.from(this._pendingReactions.values()).map((r) => ({ ...r })),
      pendingHostileCommit: this._pendingHostileCommit ? { ...this._pendingHostileCommit } : null,
      latchedEncounterOutcome: this._latchedEncounterOutcome
        ? { ...this._latchedEncounterOutcome }
        : null
    };
  }

  /**
   * Restore turn progression state from a serialized save snapshot.
   */
  restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      throw new TypeError('TurnProgressionCoordinator.restore requires a valid snapshot object.');
    }
    this._resetEncounterState();
    this._encounterSeq = Math.max(0, Math.trunc(Number(snapshot.encounterSeq) || 0));
    this._reactionSeq = Math.max(0, Math.trunc(Number(snapshot.reactionSeq) || 0));
    this._encounterId =
      typeof snapshot.encounterId === 'string' && snapshot.encounterId.length > 0
        ? snapshot.encounterId
        : null;
    this._inCombat = Boolean(snapshot.inCombat);
    this._round = Math.max(0, Math.trunc(Number(snapshot.round) || 0));
    this._turnOrder = Array.isArray(snapshot.turnOrder)
      ? snapshot.turnOrder.map((id) => String(id))
      : [];
    this._turnIndex =
      this._turnOrder.length > 0
        ? Math.max(0, Math.min(this._turnOrder.length - 1, Math.trunc(Number(snapshot.turnIndex) || 0)))
        : 0;
    this._turnEpoch = Math.max(0, Math.trunc(Number(snapshot.turnEpoch) || 0));
    this._currentActorId =
      typeof snapshot.currentActorId === 'string' && snapshot.currentActorId.length > 0
        ? snapshot.currentActorId
        : this._inCombat && this._turnOrder.length > 0
          ? this._turnOrder[this._turnIndex]
          : null;
    this._currentTurnId =
      typeof snapshot.currentTurnId === 'string' && snapshot.currentTurnId.length > 0
        ? snapshot.currentTurnId
        : this._inCombat && this._currentActorId
          ? formatCanonicalTurnId(
              this._encounterId || '1',
              Math.max(1, this._round),
              Math.max(1, this._turnEpoch || 1),
              this._currentActorId
            )
          : null;
    this._turnPhase =
      typeof snapshot.turnPhase === 'string' && snapshot.turnPhase in TURN_PHASES
        ? snapshot.turnPhase
        : this._inCombat
          ? TURN_PHASES.TURN_ACTIVE
          : TURN_PHASES.IDLE;
    this._lastRolloverRound = Math.max(
      1,
      Math.trunc(Number(snapshot.lastRolloverRound) || Math.max(1, this._round))
    );
    this._roundRolloverCount = Math.max(0, Math.trunc(Number(snapshot.roundRolloverCount) || 0));

    const history = Array.isArray(snapshot.committedHistory) ? snapshot.committedHistory : [];
    for (const item of history) {
      if (item && typeof item.turnId === 'string' && item.turnId.length > 0) {
        this._recordCommittedTurn(
          item.turnId,
          Math.trunc(Number(item.turnEpoch) || 0),
          Math.trunc(Number(item.round) || 1),
          item.actorId,
          item.reason
        );
      }
    }

    const rxns = Array.isArray(snapshot.pendingReactions) ? snapshot.pendingReactions : [];
    for (const rxn of rxns) {
      if (rxn && typeof rxn.reactionId === 'string' && rxn.reactionId.length > 0) {
        this._pendingReactions.set(rxn.reactionId, { ...rxn });
      }
    }
    if (this._pendingReactions.size > 0 && this._inCombat) {
      this._turnPhase = TURN_PHASES.REACTION_SUSPENDED;
    }

    this._pendingHostileCommit =
      snapshot.pendingHostileCommit && typeof snapshot.pendingHostileCommit === 'object'
        ? { ...snapshot.pendingHostileCommit }
        : null;
    this._latchedEncounterOutcome =
      snapshot.latchedEncounterOutcome && typeof snapshot.latchedEncounterOutcome === 'object'
        ? { ...snapshot.latchedEncounterOutcome }
        : null;

    return this.getCurrentTurnSnapshot();
  }
}

export function createTurnProgressionCoordinator(options = {}) {
  return new TurnProgressionCoordinator(options);
}

export default TurnProgressionCoordinator;
