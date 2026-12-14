/**
 * @file src/domain/combat/CombatService.js
 * Authoritative D&D 5e combat movement and action adjudication service
 * implementing src/contracts/Combat.d.ts (contractVersion = 1).
 *
 * Guarantees:
 * - Sole authority for turn budgets, canonical meter movement (moveRemainingMeters),
 *   opportunity attack intercepts, spell slot consumption, damage rolls, and HP deltas.
 * - Presentation and animation layers receive exact stop position & floorId and may
 *   never overshoot adjudicated coordinates.
 * - Strictly idempotent by commandId across both direct calls and CommandBus dispatch.
 * - Failed adjudications (ok === false) mutate zero combat state, do not advance
 *   committedRevision, and emit events: [].
 */

import { CONTRACT_VERSION } from '../../contracts/validators.js';
import {
  BG3CombatEngine,
  SPELLS_AND_ACTIONS,
  hasCondition,
  shouldProtectFriendlyEntityFromHarm,
  syncCombatantMovementBudget,
  withConditionDeltaObserver
} from '../../rules/DnD5eCombatAndSpells.js';

const VALID_MOVE_FAILURE_CODES = new Set([
  'ACTOR_INCAPACITATED',
  'INSUFFICIENT_MOVEMENT',
  'ELEVATION_EXCEEDED',
  'PATH_BLOCKED',
  'NOT_ACTORS_TURN',
  'OUT_OF_COMBAT',
  'INVALID_DESTINATION'
]);

const VALID_ACTION_FAILURE_CODES = new Set([
  'ACTOR_INCAPACITATED',
  'NOT_ACTORS_TURN',
  'ACTION_UNAVAILABLE',
  'INSUFFICIENT_SPELL_SLOT',
  'INSUFFICIENT_CLASS_RESOURCE',
  'INSUFFICIENT_MOVEMENT',
  'TARGET_OUT_OF_RANGE',
  'NO_LINE_OF_SIGHT',
  'INVALID_TARGET',
  'UNKNOWN_ACTION'
]);

const VALID_ACTION_COSTS = new Set(['action', 'bonus', 'reaction', 'free', 'movement']);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeHygieneText(text, fallback = 'Combat adjudication failed') {
  if (typeof text !== 'string' || !text.trim()) return fallback;
  return text.replace(/\s\u00b7|\u00b7\s/g, ' - ').trim();
}

function cloneVec3(pos, fallbackY = 0) {
  return {
    x: Number((Number(pos?.x) || 0).toFixed(4)),
    y: Number((pos?.y !== undefined && Number.isFinite(Number(pos.y)) ? Number(pos.y) : fallbackY).toFixed(4)),
    z: Number((Number(pos?.z) || 0).toFixed(4))
  };
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen);
    }
    return Object.freeze(value);
  }
  const proto = Object.getPrototypeOf(value);
  if (proto === Object.prototype || proto === null) {
    for (const key of Object.keys(value)) {
      deepFreeze(value[key], seen);
    }
    return Object.freeze(value);
  }
  return Object.freeze(value);
}

function cloneUnitStateForRollback(unit) {
  syncCombatantMovementBudget(unit);
  return {
    hp: unit.hp,
    maxHp: unit.maxHp,
    tempHp: unit.tempHp,
    poise: unit.poise,
    action: unit.action,
    bonusAction: unit.bonusAction,
    reaction: unit.reaction,
    moveRemainingMeters: unit.moveRemainingMeters,
    baseMoveSpeedMeters: unit.baseMoveSpeedMeters,
    floorId: Number.isInteger(unit.floorId) ? unit.floorId : 0,
    position: { ...unit.position },
    disengaged: unit.disengaged,
    hidden: unit.hidden,
    pactSlots: unit.pactSlots,
    spellSlots: unit.spellSlots ? { ...unit.spellSlots } : null,
    classResources: unit.classResources ? { ...unit.classResources } : null,
    concentratingOn: unit.concentratingOn
      ? typeof unit.concentratingOn === 'object'
        ? {
            ...unit.concentratingOn,
            targetIds: Array.isArray(unit.concentratingOn.targetIds)
              ? [...unit.concentratingOn.targetIds]
              : []
          }
        : unit.concentratingOn
      : null,
    dippedWeapon: unit.dippedWeapon ? { ...unit.dippedWeapon } : null,
    activeWeaponOil: unit.activeWeaponOil ? { ...unit.activeWeaponOil } : null,
    activeElixirBuff: unit.activeElixirBuff ? { ...unit.activeElixirBuff } : null,
    activeBardicSongBuff: unit.activeBardicSongBuff ? { ...unit.activeBardicSongBuff } : null,
    conditions: Array.isArray(unit.conditions) ? unit.conditions.map((c) => ({ ...c })) : [],
    _lagrangeRerollsUsed: unit._lagrangeRerollsUsed,
    _undyingNightwatchUsed: unit._undyingNightwatchUsed,
    _grandmasterPursuitUsedThisTurn: unit._grandmasterPursuitUsedThisTurn,
    _bloodlustActionGrantedThisTurn: unit._bloodlustActionGrantedThisTurn,
    _turnDamageDealtLedger: unit._turnDamageDealtLedger,
    _turnLedgerStamp: unit._turnLedgerStamp
  };
}

function restoreUnitStateFromRollback(unit, snap) {
  unit.hp = snap.hp;
  unit.maxHp = snap.maxHp;
  unit.tempHp = snap.tempHp;
  unit.poise = snap.poise;
  unit.action = snap.action;
  unit.bonusAction = snap.bonusAction;
  unit.reaction = snap.reaction;
  unit.moveRemainingMeters = snap.moveRemainingMeters;
  unit.baseMoveSpeedMeters = snap.baseMoveSpeedMeters;
  unit.floorId = snap.floorId;
  unit.position = { ...snap.position };
  unit.disengaged = snap.disengaged;
  unit.hidden = snap.hidden;
  unit.pactSlots = snap.pactSlots;
  if (snap.spellSlots) unit.spellSlots = { ...snap.spellSlots };
  if (snap.classResources) unit.classResources = { ...snap.classResources };
  unit.concentratingOn = snap.concentratingOn;
  unit.dippedWeapon = snap.dippedWeapon;
  unit.activeWeaponOil = snap.activeWeaponOil;
  unit.activeElixirBuff = snap.activeElixirBuff;
  unit.activeBardicSongBuff = snap.activeBardicSongBuff;
  unit.conditions = snap.conditions.map((c) => ({ ...c }));
  unit._lagrangeRerollsUsed = snap._lagrangeRerollsUsed;
  unit._undyingNightwatchUsed = snap._undyingNightwatchUsed;
  unit._grandmasterPursuitUsedThisTurn = snap._grandmasterPursuitUsedThisTurn;
  unit._bloodlustActionGrantedThisTurn = snap._bloodlustActionGrantedThisTurn;
  unit._turnDamageDealtLedger = snap._turnDamageDealtLedger;
  unit._turnLedgerStamp = snap._turnLedgerStamp;
}

export class CombatService {
  /**
   * @param {object} [options]
   * @param {BG3CombatEngine} [options.engine]
   * @param {import('../../core/CommandBus.js').CommandBus | null} [options.commandBus=null]
   * @param {import('../../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {object | null} [options.spatialWorld=null]
   * @param {string} [options.sessionId='default']
   * @param {number} [options.initialRevision=0]
   * @param {boolean} [options.enforceTurnOrder=true]
   * @param {boolean} [options.requireInCombatForMove=false]
   * @param {(from: object, to: object, actor: object) => boolean} [options.hasLineOfSightFn=null]
   * @param {string} [options.ownerTag='CombatService']
   */
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId)
      ? options.sessionId
      : (options.commandBus?.sessionId || options.eventBus?.sessionId || 'default');
    this._engine =
      options.engine instanceof BG3CombatEngine || (options.engine && typeof options.engine.moveCombatant === 'function')
        ? options.engine
        : new BG3CombatEngine({
            seed: options.seed ?? null,
            difficulty: options.difficulty ?? 'balanced',
            spatialWorld: options.spatialWorld ?? null,
            getElevationAt: options.getElevationAt ?? null,
            isDifficultTerrainAt: options.isDifficultTerrainAt ?? null,
            getCoverBetween: options.getCoverBetween ?? null,
            getFloorIdAt: options.getFloorIdAt ?? null,
            checkPathBlocked: options.checkPathBlocked ?? null
          });

    if (options.spatialWorld && !this._engine.spatialWorld) {
      this._engine.spatialWorld = options.spatialWorld;
    }

    this._commandBus = options.commandBus ?? null;
    this._eventBus = options.eventBus ?? null;
    this._spatialWorld = options.spatialWorld ?? this._engine.spatialWorld ?? null;
    this._hasLineOfSightFn = typeof options.hasLineOfSightFn === 'function' ? options.hasLineOfSightFn : null;
    this._enforceTurnOrder = options.enforceTurnOrder !== false;
    this._requireInCombatForMove = Boolean(options.requireInCombatForMove);
    this._ownerTag = isNonEmptyString(options.ownerTag) ? options.ownerTag : 'CombatService';

    this._revision =
      typeof options.initialRevision === 'number' && Number.isInteger(options.initialRevision) && options.initialRevision >= 0
        ? options.initialRevision
        : (typeof this._commandBus?.getRevision === 'function' ? this._commandBus.getRevision() : 0);
    this._eventSequence = 0;

    /** @type {Map<string, Readonly<object>>} */
    this._adjudicationReceipts = new Map();
    /** @type {Map<string, Readonly<object>>} */
    this._commandReceipts = new Map();

    this._disposed = false;

    if (this._commandBus) {
      this._registerCommandHandlers(this._commandBus);
    }
  }

  get engine() {
    return this._engine;
  }

  get turnCoordinator() {
    return this._engine?.turnCoordinator || null;
  }

  get sessionId() {
    return this._sessionId;
  }

  get disposed() {
    return this._disposed;
  }

  getRevision() {
    if (this._commandBus && typeof this._commandBus.getRevision === 'function') {
      this._revision = Math.max(this._revision, this._commandBus.getRevision());
    }
    return this._revision;
  }

  setSpatialWorld(spatialWorld) {
    this._spatialWorld = spatialWorld || null;
    if (this._engine) {
      this._engine.spatialWorld = this._spatialWorld;
    }
  }

  _registerCommandHandlers(bus) {
    const registerSafe = (type, fn) => {
      if (typeof bus.hasHandler === 'function' && bus.hasHandler(type)) return;
      bus.registerHandler(type, fn, this._ownerTag);
    };

    const handleMoveCmd = (cmd) => {
      if (this._adjudicationReceipts.has(cmd.commandId)) {
        const cached = this._adjudicationReceipts.get(cmd.commandId);
        return this._wrapForCommandBus(cmd.commandId, cached);
      }
      const res = this._executeMoveInternal(cmd, { viaCommandBus: true });
      return this._wrapForCommandBus(cmd.commandId, res);
    };

    const handleActionCmd = (cmd) => {
      if (this._adjudicationReceipts.has(cmd.commandId)) {
        const cached = this._adjudicationReceipts.get(cmd.commandId);
        return this._wrapForCommandBus(cmd.commandId, cached);
      }
      const res = this._executeActionInternal(cmd, { viaCommandBus: true });
      return this._wrapForCommandBus(cmd.commandId, res);
    };

    const handleEndTurnCmd = (cmd) => {
      if (cmd?.commandId && this._adjudicationReceipts.has(cmd.commandId)) {
        return this._adjudicationReceipts.get(cmd.commandId);
      }
      const payload = isPlainObject(cmd?.payload) ? cmd.payload : {};
      const advRes = this._executeAdvanceTurnInternal(
        {
          commandId: cmd?.commandId || null,
          actorId: cmd?.actorId || payload.expectedActorId || null,
          expectedTurnId: payload.expectedTurnId ?? null,
          expectedTurnEpoch: payload.expectedTurnEpoch ?? null,
          expectedActorId: payload.expectedActorId ?? null,
          reason: payload.reason || 'command_bus_end_turn',
          force: Boolean(payload.force)
        },
        { viaCommandBus: true }
      );
      if (!advRes.ok) {
        const failOut = {
          ok: false,
          code: advRes.code || 'OUT_OF_COMBAT',
          message:
            advRes.code === 'REACTION_WINDOW_PENDING'
              ? '存在待决定的反应窗口，暂时无法结束当前回合。'
              : advRes.code === 'STALE_TURN_ID' || advRes.code === 'ACTOR_MISMATCH'
                ? '提交的回合标识与当前活跃回合不匹配。'
                : '当前未处于战斗中，无法结束回合。',
          recoverable: true,
          committedRevision: this.getRevision(),
          events: []
        };
        return failOut;
      }
      const okOut = {
        ok: true,
        code: 'OK',
        ...(advRes.duplicate ? { idempotentReplay: true } : {}),
        committedRevision: advRes.committedRevision,
        events: advRes.events,
        data: {
          advanced: advRes.advanced,
          duplicate: Boolean(advRes.duplicate),
          turnId: advRes.turnId,
          turnEpoch: advRes.turnEpoch,
          round: advRes.round,
          inCombat: advRes.inCombat,
          activeCombatantId: advRes.activeCombatantId,
          rolledNewRound: Boolean(advRes.rolledNewRound)
        }
      };
      if (cmd?.commandId) {
        this._adjudicationReceipts.set(cmd.commandId, okOut);
      }
      return okOut;
    };

    registerSafe('combat/move', handleMoveCmd);
    registerSafe('combat.move', handleMoveCmd);
    registerSafe('combat/resolve-action', handleActionCmd);
    registerSafe('combat/action', handleActionCmd);
    registerSafe('combat.resolveAction', handleActionCmd);
    registerSafe('combat/end-turn', handleEndTurnCmd);
    registerSafe('combat.endTurn', handleEndTurnCmd);
    registerSafe('combat/advance-turn', handleEndTurnCmd);
    registerSafe('combat.advanceTurn', handleEndTurnCmd);
  }

  _wrapForCommandBus(commandId, combatResult) {
    if (!combatResult.ok) {
      return {
        ok: false,
        code: combatResult.code,
        message: combatResult.reason,
        recoverable: true,
        committedRevision: combatResult.committedRevision,
        events: []
      };
    }
    return {
      ok: true,
      code: 'OK',
      committedRevision: combatResult.committedRevision,
      events: Array.isArray(combatResult.events) ? combatResult.events : [],
      data: combatResult
    };
  }

  _advanceRevision() {
    const base = this.getRevision();
    this._revision = base + 1;
    return this._revision;
  }

  _nextEventSequence() {
    const busSeq =
      this._eventBus && typeof this._eventBus.getLastSequence === 'function'
        ? this._eventBus.getLastSequence()
        : 0;
    this._eventSequence = Math.max(this._eventSequence, busSeq) + 1;
    return this._eventSequence;
  }

  _createDomainEvent(type, payload, meta = {}) {
    const sequence = this._nextEventSequence();
    const revision = Number.isInteger(meta.revision) ? meta.revision : this.getRevision();
    const cmdPart = isNonEmptyString(meta.causedByCommandId) ? meta.causedByCommandId : 'direct';
    return {
      eventId: `evt_combat_${this._sessionId}_${cmdPart}_${sequence}`,
      type,
      category: 'combat',
      sessionId: this._sessionId,
      sequence,
      revision,
      timestampMs: Date.now(),
      causedByCommandId: isNonEmptyString(meta.causedByCommandId) ? meta.causedByCommandId : null,
      actorId: isNonEmptyString(meta.actorId) ? meta.actorId : null,
      payload: payload !== undefined ? payload : {}
    };
  }

  _publishDirectEvents(events) {
    if (!this._eventBus || this._eventBus.disposed || !Array.isArray(events) || events.length === 0) {
      return;
    }
    if (typeof this._eventBus.publishBatch === 'function') {
      this._eventBus.publishBatch(events);
    } else if (typeof this._eventBus.publish === 'function') {
      for (const ev of events) {
        this._eventBus.publish(ev);
      }
    }
  }

  /**
   * Start a tactical encounter and synchronize all combatant meter budgets.
   */
  startEncounter(units = [], initialSurfaces = [], mountContext = null) {
    for (const u of units) {
      syncCombatantMovementBudget(u);
    }
    return this._engine.startEncounter(units, initialSurfaces, mountContext);
  }

  getCurrentTurnId() {
    return this._engine.getCurrentTurnId();
  }

  getCurrentTurnEpoch() {
    return this._engine.getCurrentTurnEpoch();
  }

  isTurnCurrent(turnIdOrEpoch) {
    return this._engine.isTurnCurrent(turnIdOrEpoch);
  }

  getTurnProgressionSnapshot() {
    return this._engine.turnCoordinator.getCurrentTurnSnapshot();
  }

  suspendTurnForReaction(options = {}) {
    return this._engine.suspendTurnForReaction(options);
  }

  openReactionWindow(options = {}) {
    return this._engine.openReactionWindow(options);
  }

  resumeTurnAfterReaction(reactionId = null, resolution = {}) {
    return this._engine.resumeTurnAfterReaction(reactionId, resolution);
  }

  resolveReactionWindow(reactionId = null, resolution = {}) {
    return this._engine.resolveReactionWindow(reactionId, resolution);
  }

  planHostileTurn(actorId) {
    return this._engine.planHostileTurn(actorId);
  }

  executeHostileActions(actorId, plan = null) {
    return this._engine.executeHostileActions(actorId, plan);
  }

  runHostileTurnActionsOnly(actorId) {
    return this._engine.runHostileTurnActionsOnly(actorId);
  }

  runHostileTurn(actorId, options = {}) {
    return this._engine.runHostileTurn(actorId, options);
  }

  _executeAdvanceTurnInternal(options = {}, { viaCommandBus = false } = {}) {
    const commandId = isNonEmptyString(options?.commandId) ? options.commandId : null;
    const actorId = isNonEmptyString(options?.actorId)
      ? options.actorId
      : this._engine.getActiveCombatant()?.id || null;

    const rawAdvRes = this._engine.advanceTurnOnce({
      expectedTurnId: options?.expectedTurnId ?? null,
      expectedTurnEpoch: options?.expectedTurnEpoch ?? null,
      expectedActorId: options?.expectedActorId ?? null,
      reason: options?.reason || 'advance_turn_once',
      force: Boolean(options?.force),
      isLegacyUnscopedEndTurn: Boolean(options?.isLegacyUnscopedEndTurn)
    });
    const { snapshot: _omitLiveCombatantsSnapshot, ...advRes } = rawAdvRes;

    if (!advRes.ok || advRes.duplicate || !advRes.advanced) {
      return deepFreeze({
        ...advRes,
        committedRevision: this.getRevision(),
        events: []
      });
    }

    const nextRev = this._advanceRevision();
    const events = [];

    if (advRes.rolledNewRound) {
      events.push(
        this._createDomainEvent(
          'combat/round_rolled_over',
          {
            previousRound: advRes.previousRound,
            round: advRes.round,
            turnEpoch: advRes.turnEpoch
          },
          {
            revision: nextRev,
            causedByCommandId: commandId,
            actorId
          }
        )
      );
    }

    events.push(
      this._createDomainEvent(
        'combat/turn_ended',
        {
          previousTurnId: advRes.previousTurnId,
          previousTurnEpoch: advRes.previousTurnEpoch,
          previousActorId: advRes.previousActorId,
          activeTurnId: advRes.turnId,
          activeTurnEpoch: advRes.turnEpoch,
          activeActorId: advRes.activeCombatantId,
          round: advRes.round,
          inCombat: advRes.inCombat
        },
        {
          revision: nextRev,
          causedByCommandId: commandId,
          actorId
        }
      )
    );

    if (advRes.encounterEnded) {
      events.push(
        this._createDomainEvent(
          'combat/encounter_ended',
          {
            winnerFaction: advRes.winnerFaction || null,
            round: advRes.round
          },
          {
            revision: nextRev,
            causedByCommandId: commandId,
            actorId
          }
        )
      );
    }

    if (!viaCommandBus) {
      this._publishDirectEvents(events);
    }

    return deepFreeze({
      ...advRes,
      committedRevision: nextRev,
      events
    });
  }

  advanceTurnOnce(options = {}) {
    return this._executeAdvanceTurnInternal(options, { viaCommandBus: false });
  }

  endTurn(options = {}) {
    return this._engine.endTurn(options);
  }

  serializeTurnProgression() {
    return this._engine.serializeTurnProgression();
  }

  restoreTurnProgression(snapshot) {
    return this._engine.restoreTurnProgression(snapshot);
  }

  serializeCombatState() {
    return this._engine.serializeCombatState();
  }

  restoreCombatState(snapshot) {
    return this._engine.restoreCombatState(snapshot);
  }

  getCombatant(actorId) {
    return this._engine.combatants.get(actorId) || null;
  }

  /**
   * Build an authoritative CombatantBudgetSnapshot matching src/contracts/Combat.d.ts.
   *
   * @param {string | object} actorOrId
   * @returns {Readonly<object>}
   */
  getBudgetSnapshot(actorOrId) {
    const unit = typeof actorOrId === 'string' ? this._engine.combatants.get(actorOrId) : actorOrId;
    if (!unit) {
      const missingId = typeof actorOrId === 'string' ? actorOrId : String(actorOrId?.id || 'unknown');
      return deepFreeze({
        actorId: missingId,
        hp: 0,
        maxHp: 0,
        actionsRemaining: 0,
        bonusActionsRemaining: 0,
        reactionsRemaining: 0,
        moveRemainingMeters: 0,
        baseMoveSpeedMeters: 0,
        concentratingOn: null
      });
    }

    syncCombatantMovementBudget(unit);
    const conc =
      typeof unit.concentratingOn === 'string'
        ? unit.concentratingOn
        : isNonEmptyString(unit.concentratingOn?.spellId)
          ? unit.concentratingOn.spellId
          : null;

    return deepFreeze({
      actorId: String(unit.id),
      hp: Math.max(0, Number(unit.hp) || 0),
      maxHp: Math.max(1, Number(unit.maxHp) || 1),
      actionsRemaining: Math.max(0, Number(unit.action) || 0),
      bonusActionsRemaining: Math.max(0, Number(unit.bonusAction) || 0),
      reactionsRemaining: Math.max(0, Number(unit.reaction) || 0),
      moveRemainingMeters: Number((Number(unit.moveRemainingMeters) || 0).toFixed(2)),
      baseMoveSpeedMeters: Number((Number(unit.baseMoveSpeedMeters) || 9.0).toFixed(2)),
      concentratingOn: conc
    });
  }

  _unpackRequest(commandOrReq) {
    if (!isPlainObject(commandOrReq)) {
      return { commandId: null, actorId: '', payload: {} };
    }
    const isEnvelope =
      isPlainObject(commandOrReq.payload) &&
      (typeof commandOrReq.type === 'string' || commandOrReq.contractVersion !== undefined);
    const payload = isEnvelope ? commandOrReq.payload : commandOrReq;
    const commandId = isNonEmptyString(commandOrReq.commandId)
      ? commandOrReq.commandId
      : isNonEmptyString(payload.commandId)
        ? payload.commandId
        : null;
    const actorId = isNonEmptyString(payload.actorId)
      ? payload.actorId
      : isNonEmptyString(payload.unitId)
        ? payload.unitId
        : isNonEmptyString(commandOrReq.actorId)
          ? commandOrReq.actorId
          : '';
    return { commandId, actorId, payload };
  }

  /**
   * Authoritative D&D 5e tactical movement adjudication returning CombatMoveResult.
   *
   * @param {object} commandOrReq
   * @returns {Readonly<object>}
   */
  move(commandOrReq) {
    const { commandId } = this._unpackRequest(commandOrReq);
    if (commandId && this._adjudicationReceipts.has(commandId)) {
      return this._adjudicationReceipts.get(commandId);
    }
    return this._executeMoveInternal(commandOrReq, { viaCommandBus: false });
  }

  /**
   * Wrap CombatService.move into a contract-valid CommandResult envelope.
   */
  toCommandResult(commandId, combatResult, isReplay = false) {
    const safeId = isNonEmptyString(commandId) ? commandId : 'cmd_combat_direct';
    if (!combatResult.ok) {
      return deepFreeze({
        contractVersion: CONTRACT_VERSION,
        commandId: safeId,
        ok: false,
        code: combatResult.code,
        message: sanitizeHygieneText(combatResult.reason),
        recoverable: true,
        committedRevision: combatResult.committedRevision,
        events: []
      });
    }
    return deepFreeze({
      contractVersion: CONTRACT_VERSION,
      commandId: safeId,
      ok: true,
      committedRevision: combatResult.committedRevision,
      events: Array.isArray(combatResult.events) ? combatResult.events : [],
      ...(isReplay ? { idempotentReplay: true } : {}),
      data: combatResult
    });
  }

  /**
   * Submit a move command returning a CommandResult envelope (validated by validateCommandResult).
   */
  async submitMoveCommand(command) {
    if (this._commandBus) {
      const cmdObj = isPlainObject(command?.payload)
        ? command
        : {
            contractVersion: CONTRACT_VERSION,
            commandId: isNonEmptyString(command?.commandId)
              ? command.commandId
              : `cmd_move_${this.getRevision() + 1}`,
            actorId: command?.actorId || command?.unitId || 'unknown',
            sessionId: this._sessionId,
            expectedRevision: this.getRevision(),
            type: 'combat/move',
            payload: command || {}
          };
      return this._commandBus.submit(cmdObj);
    }
    const { commandId } = this._unpackRequest(command);
    const replay = Boolean(commandId && this._adjudicationReceipts.has(commandId));
    const res = this.move(command);
    return this.toCommandResult(commandId || 'cmd_move_direct', res, replay);
  }

  /**
   * Submit an action command returning a CommandResult envelope (validated by validateCommandResult).
   */
  async submitActionCommand(command) {
    if (this._commandBus) {
      const cmdObj = isPlainObject(command?.payload)
        ? command
        : {
            contractVersion: CONTRACT_VERSION,
            commandId: isNonEmptyString(command?.commandId)
              ? command.commandId
              : `cmd_action_${this.getRevision() + 1}`,
            actorId: command?.actorId || 'unknown',
            sessionId: this._sessionId,
            expectedRevision: this.getRevision(),
            type: 'combat/resolve-action',
            payload: command || {}
          };
      return this._commandBus.submit(cmdObj);
    }
    const { commandId } = this._unpackRequest(command);
    const replay = Boolean(commandId && this._adjudicationReceipts.has(commandId));
    const res = this.resolveAction(command);
    return this.toCommandResult(commandId || 'cmd_action_direct', res, replay);
  }

  _executeMoveInternal(commandOrReq, { viaCommandBus = false } = {}) {
    const { commandId, actorId, payload } = this._unpackRequest(commandOrReq);
    if (commandId && this._adjudicationReceipts.has(commandId)) {
      return this._adjudicationReceipts.get(commandId);
    }

    const unit = this._engine.combatants.get(actorId);
    if (unit) {
      syncCombatantMovementBudget(unit);
    }

    const startPos = unit ? cloneVec3(unit.position, 0) : { x: 0, y: 0, z: 0 };
    const startFloorId = unit && Number.isInteger(unit.floorId) ? unit.floorId : 0;
    const startMoveRem = unit ? Number(unit.moveRemainingMeters) || 0 : 0;

    const makeMoveFailure = (code, reason, extra = {}) => {
      const safeCode = VALID_MOVE_FAILURE_CODES.has(code) ? code : 'INVALID_DESTINATION';
      const currentUnit = this._engine.combatants.get(actorId);
      const authPos = currentUnit ? cloneVec3(currentUnit.position, 0) : startPos;
      const authFloor =
        currentUnit && Number.isInteger(currentUnit.floorId) ? currentUnit.floorId : startFloorId;
      const authRem = currentUnit ? Number(currentUnit.moveRemainingMeters) || 0 : startMoveRem;

      const failure = {
        ok: false,
        code: safeCode,
        reason: sanitizeHygieneText(reason, '移动判定未通过。'),
        actorId: String(actorId || ''),
        position: authPos,
        floorId: authFloor,
        moveRemainingMeters: Number(authRem.toFixed(2)),
        committedRevision: this.getRevision()
      };
      if (typeof extra.requiredMoveCostMeters === 'number' && Number.isFinite(extra.requiredMoveCostMeters)) {
        failure.requiredMoveCostMeters = Number(extra.requiredMoveCostMeters.toFixed(2));
      }
      const frozen = deepFreeze(failure);
      if (commandId) {
        this._adjudicationReceipts.set(commandId, frozen);
      }
      return frozen;
    };

    const requireInCombat =
      payload.requireInCombat !== undefined ? Boolean(payload.requireInCombat) : this._requireInCombatForMove;
    if (requireInCombat && !this._engine.inCombat) {
      return makeMoveFailure('OUT_OF_COMBAT', '当前未处于战斗中。');
    }

    if (
      !unit ||
      unit.hp <= 0 ||
      hasCondition(unit, 'paralyzed') ||
      hasCondition(unit, 'asleep') ||
      hasCondition(unit, 'unconscious')
    ) {
      return makeMoveFailure('ACTOR_INCAPACITATED', '角色处于失能或倒地昏迷状态，无法移动。');
    }

    const enforceTurn =
      payload.enforceTurnOrder !== undefined ? Boolean(payload.enforceTurnOrder) : this._enforceTurnOrder;
    if (enforceTurn && this._engine.inCombat) {
      const active = this._engine.getActiveCombatant();
      if (!active || active.id !== unit.id) {
        return makeMoveFailure('NOT_ACTORS_TURN', '当前并非该角色的行动回合。');
      }
    }

    const rawTarget = payload.targetPos || payload.destination || payload.to || payload.position || null;
    if (
      !isPlainObject(rawTarget) ||
      !Number.isFinite(Number(rawTarget.x)) ||
      !Number.isFinite(Number(rawTarget.z))
    ) {
      return makeMoveFailure('INVALID_DESTINATION', '目标移动坐标无效。');
    }

    const moveOptions = {
      ...(isPlainObject(payload.moveOptions) ? payload.moveOptions : {}),
      enforceTurnOrder: enforceTurn,
      requireInCombat,
      spatialWorld: payload.spatialWorld || this._spatialWorld,
      wallColliders: payload.wallColliders || payload.moveOptions?.wallColliders,
      checkPathBlocked: payload.checkPathBlocked || payload.moveOptions?.checkPathBlocked,
      isBlocked: Boolean(payload.isBlocked || payload.moveOptions?.isBlocked),
      clampToBudget: Boolean(payload.clampToBudget || payload.moveOptions?.clampToBudget),
      clampOnBlock: Boolean(payload.clampOnBlock || payload.moveOptions?.clampOnBlock),
      bypassBodyClipping: Boolean(payload.bypassBodyClipping || payload.moveOptions?.bypassBodyClipping),
      engagedTargetId: payload.engagedTargetId || payload.moveOptions?.engagedTargetId || null
    };

    const targetWithFloor =
      Number.isInteger(payload.floorId) && rawTarget.floorId === undefined
        ? { ...rawTarget, floorId: payload.floorId }
        : rawTarget;

    const rawRes = this._engine.moveCombatant(unit.id, targetWithFloor, moveOptions);
    if (!rawRes.ok) {
      // Guarantee zero position drift on failure
      unit.position = { ...startPos };
      unit.floorId = startFloorId;
      unit.moveRemainingMeters = startMoveRem;
      return makeMoveFailure(rawRes.code || 'PATH_BLOCKED', rawRes.reason, {
        requiredMoveCostMeters: rawRes.requiredMoveCostMeters
      });
    }

    const nextRevision = this._advanceRevision();
    const finalPos = cloneVec3(rawRes.position || unit.position, startPos.y);
    const finalFloorId = Number.isInteger(rawRes.floorId)
      ? rawRes.floorId
      : Number.isInteger(unit.floorId)
        ? unit.floorId
        : startFloorId;

    const normalizedOAs = (Array.isArray(rawRes.opportunityResults) ? rawRes.opportunityResults : []).map(
      (oa) => ({
        attackerId: String(oa.attackerId),
        attackerName: sanitizeHygieneText(String(oa.attackerName || oa.attackerId), String(oa.attackerId)),
        hit: Boolean(oa.hit),
        critical: Boolean(oa.critical || oa.isCrit),
        damage: Math.max(0, Number(oa.damage) || 0),
        damageType: String(oa.damageType || 'Physical')
      })
    );

    const domainEvents = [];
    for (const oa of normalizedOAs) {
      domainEvents.push(
        this._createDomainEvent(
          'combat/opportunity_attack',
          {
            attackerId: oa.attackerId,
            targetId: unit.id,
            hit: oa.hit,
            critical: oa.critical,
            damage: oa.damage,
            damageType: oa.damageType
          },
          {
            revision: nextRevision,
            causedByCommandId: commandId,
            actorId: oa.attackerId
          }
        )
      );
    }

    domainEvents.push(
      this._createDomainEvent(
        'combat/moved',
        {
          actorId: unit.id,
          fromPos: startPos,
          position: finalPos,
          floorId: finalFloorId,
          movedMeters: Number((Number(rawRes.movedMeters) || 0).toFixed(2)),
          moveCostMeters: Number((Number(rawRes.moveCostMeters ?? rawRes.moveCost) || 0).toFixed(2)),
          moveRemainingMeters: Number((Number(unit.moveRemainingMeters) || 0).toFixed(2)),
          interruptedByDowned: Boolean(rawRes.interruptedByDowned)
        },
        {
          revision: nextRevision,
          causedByCommandId: commandId,
          actorId: unit.id
        }
      )
    );

    if (rawRes.interruptedByDowned) {
      domainEvents.push(
        this._createDomainEvent(
          'combat/unit_downed',
          {
            unitId: unit.id,
            position: finalPos,
            floorId: finalFloorId,
            cause: 'opportunity_attack'
          },
          {
            revision: nextRevision,
            causedByCommandId: commandId,
            actorId: unit.id
          }
        )
      );
    }

    const success = {
      ok: true,
      actorId: unit.id,
      fromPos: startPos,
      position: finalPos,
      floorId: finalFloorId,
      movedMeters: Number((Number(rawRes.movedMeters) || 0).toFixed(2)),
      moveCostMeters: Number((Number(rawRes.moveCostMeters ?? rawRes.moveCost) || 0).toFixed(2)),
      difficultTerrain: Boolean(rawRes.difficultTerrain),
      moveRemainingMeters: Number((Number(unit.moveRemainingMeters) || 0).toFixed(2)),
      ...(rawRes.interruptedByDowned ? { interruptedByDowned: true } : {}),
      ...(Array.isArray(rawRes.triggeredConditions) && rawRes.triggeredConditions.length > 0
        ? { triggeredConditions: rawRes.triggeredConditions }
        : {}),
      opportunityCount: normalizedOAs.length,
      opportunityResults: normalizedOAs,
      committedRevision: nextRevision,
      events: domainEvents
    };

    const frozen = deepFreeze(success);
    if (commandId) {
      this._adjudicationReceipts.set(commandId, frozen);
    }
    if (!viaCommandBus) {
      this._publishDirectEvents(frozen.events);
    }
    return frozen;
  }

  /**
   * Authoritative D&D 5e combat action / spell / maneuver adjudication returning CombatActionResult.
   *
   * @param {object} commandOrReq
   * @returns {Readonly<object>}
   */
  resolveAction(commandOrReq) {
    const { commandId } = this._unpackRequest(commandOrReq);
    if (commandId && this._adjudicationReceipts.has(commandId)) {
      return this._adjudicationReceipts.get(commandId);
    }
    return this._executeActionInternal(commandOrReq, { viaCommandBus: false });
  }

  _checkActionLineOfSight(actor, target, targetPoint, payload) {
    const losFn =
      typeof payload.hasLineOfSightFn === 'function'
        ? payload.hasLineOfSightFn
        : this._hasLineOfSightFn
          ? this._hasLineOfSightFn
          : this._spatialWorld && typeof this._spatialWorld.hasLineOfSight === 'function'
            ? (from, to) => this._spatialWorld.hasLineOfSight(from, to)
            : null;
    if (!losFn) return true;

    const fromEye = {
      x: Number(actor.position?.x) || 0,
      y: (Number(actor.position?.y) || 0) + 1.5,
      z: Number(actor.position?.z) || 0
    };
    const rawDest = target ? target.position : targetPoint;
    if (!rawDest) return true;
    const toEye = {
      x: Number(rawDest.x) || 0,
      y: (Number(rawDest.y) || 0) + (target ? 1.35 : 0.5),
      z: Number(rawDest.z) || 0
    };
    if (Math.hypot(toEye.x - fromEye.x, toEye.y - fromEye.y, toEye.z - fromEye.z) < 0.05) {
      return true;
    }
    return Boolean(losFn(fromEye, toEye, actor));
  }

  _executeActionInternal(commandOrReq, { viaCommandBus = false } = {}) {
    const { commandId, actorId, payload } = this._unpackRequest(commandOrReq);
    if (commandId && this._adjudicationReceipts.has(commandId)) {
      return this._adjudicationReceipts.get(commandId);
    }

    const actionId = isNonEmptyString(payload.actionId) ? payload.actionId.trim() : '';
    const actor = this._engine.combatants.get(actorId);
    if (actor) {
      syncCombatantMovementBudget(actor);
    }

    const makeActionFailure = (code, reason) => {
      const safeCode = VALID_ACTION_FAILURE_CODES.has(code) ? code : 'ACTION_UNAVAILABLE';
      const failure = {
        ok: false,
        code: safeCode,
        reason: sanitizeHygieneText(reason, '战术动作裁决未通过。'),
        actorId: String(actorId || ''),
        actionId,
        budgetAfter: this.getBudgetSnapshot(actor || actorId),
        committedRevision: this.getRevision(),
        events: []
      };
      const frozen = deepFreeze(failure);
      if (commandId) {
        this._adjudicationReceipts.set(commandId, frozen);
      }
      return frozen;
    };

    if (!actor) {
      return makeActionFailure('INVALID_TARGET', '未找到指定的施动者角色。');
    }

    if (!actionId) {
      return makeActionFailure('UNKNOWN_ACTION', '缺少战术动作标识 actionId。');
    }

    const rawDef = this._engine._resolveActionDefinition(actor, actionId, payload.actionDef || null);
    if (!rawDef) {
      return makeActionFailure('UNKNOWN_ACTION', `未知的战术动作或法术：${actionId}。`);
    }

    if (
      actor.hp <= 0 ||
      hasCondition(actor, 'paralyzed') ||
      hasCondition(actor, 'asleep') ||
      hasCondition(actor, 'unconscious')
    ) {
      return makeActionFailure('ACTOR_INCAPACITATED', '失能或倒地角色无法执行战术动作。');
    }

    const actionDef = {
      ...rawDef,
      actionCost: rawDef.actionCost || rawDef.costType || 'action',
      range:
        typeof rawDef.range === 'number'
          ? rawDef.range
          : Number.parseFloat(String(rawDef.range || '')) || (rawDef.isWeaponArt ? 2.2 : 1.8)
    };
    const effectiveCostRaw = this._engine.getEffectiveActionCost(actor, actionDef);
    const effectiveCost = VALID_ACTION_COSTS.has(effectiveCostRaw) ? effectiveCostRaw : 'action';

    const enforceTurn =
      payload.enforceTurnOrder !== undefined ? Boolean(payload.enforceTurnOrder) : this._enforceTurnOrder;
    if (enforceTurn && this._engine.inCombat && effectiveCost !== 'reaction') {
      const active = this._engine.getActiveCombatant();
      if (!active || active.id !== actor.id) {
        return makeActionFailure('NOT_ACTORS_TURN', '当前并非该角色的行动回合。');
      }
    }

    if (effectiveCost === 'action' && (Number(actor.action) || 0) < 1) {
      return makeActionFailure('ACTION_UNAVAILABLE', '本回合标准动作已用尽。');
    }
    if (effectiveCost === 'bonus' && (Number(actor.bonusAction) || 0) < 1) {
      return makeActionFailure('ACTION_UNAVAILABLE', '本回合附赠动作已用尽。');
    }
    if (effectiveCost === 'reaction' && (Number(actor.reaction) || 0) < 1) {
      return makeActionFailure('ACTION_UNAVAILABLE', '本回合反应已用尽。');
    }
    if (actionDef.moveCostMeters && actor.moveRemainingMeters < actionDef.moveCostMeters) {
      return makeActionFailure(
        'INSUFFICIENT_MOVEMENT',
        `执行该动作需要至少 ${actionDef.moveCostMeters}m 剩余移动力。`
      );
    }

    // Class resource pre-check
    if (actionId === 'act_second_wind' && (actor.classResources?.secondWindCharges || 0) < 1) {
      return makeActionFailure('INSUFFICIENT_CLASS_RESOURCE', '回气次数已耗尽，需短休恢复。');
    }
    if (actionId === 'act_action_surge' && (actor.classResources?.actionSurgeCharges || 0) < 1) {
      return makeActionFailure('INSUFFICIENT_CLASS_RESOURCE', '动作如潮次数已耗尽，需短休恢复。');
    }
    if (
      actionDef.resourceKey &&
      (Number(actor.classResources?.[actionDef.resourceKey]) || 0) < (Number(actionDef.resourceCost) || 1)
    ) {
      return makeActionFailure('INSUFFICIENT_CLASS_RESOURCE', '所需职业资源不足。');
    }

    // Target resolution & validation BEFORE any state deduction
    const primaryTargetId = isNonEmptyString(payload.targetId)
      ? payload.targetId
      : Array.isArray(payload.targetIds) && isNonEmptyString(payload.targetIds[0])
        ? payload.targetIds[0]
        : null;
    const target = primaryTargetId ? this._engine.combatants.get(primaryTargetId) : null;
    if (primaryTargetId && !target) {
      return makeActionFailure('INVALID_TARGET', `指定的目标 ${primaryTargetId} 不存在。`);
    }

    const requiresExplicitUnitTarget =
      !actionDef.aoe &&
      actionDef.targetType !== 'self' &&
      actionDef.targetType !== 'point' &&
      actionDef.targetType !== 'self_or_surface' &&
      actionDef.attackType !== 'utility_aoe' &&
      actionDef.attackType !== 'heal' &&
      (actionId === 'basic_melee' ||
        actionId === 'basic_ranged' ||
        actionId === 'melee_strike' ||
        actionId === 'ranged_shot' ||
        actionId === 'sneak_attack' ||
        actionId === 'menacing_strike' ||
        actionId === 'pinning_shot' ||
        actionId === 'act_shove' ||
        actionDef.attackType === 'auto_hit' ||
        actionDef.attackType === 'debuff' ||
        actionDef.attackType === 'ranged_spell' ||
        actionDef.attackType === 'melee_spell' ||
        actionDef.attackType === 'multi_ray' ||
        actionDef.targetType === 'enemy');

    if (requiresExplicitUnitTarget && !target) {
      return makeActionFailure('INVALID_TARGET', '该动作需要指定一名有效目标。');
    }

    if (
      target &&
      shouldProtectFriendlyEntityFromHarm(target, actor, actionDef) &&
      actionDef.attackType !== 'heal' &&
      actionDef.targetType !== 'ally' &&
      actionDef.targetType !== 'self'
    ) {
      return makeActionFailure('INVALID_TARGET', `${target.name} 为受保护的友好伙伴，无法对其施展伤害动作。`);
    }

    const rawPoint = isPlainObject(payload.targetPoint)
      ? cloneVec3(payload.targetPoint, actor.position?.y || 0)
      : null;
    const effectivePoint = rawPoint || (target ? cloneVec3(target.position, 0) : cloneVec3(actor.position, 0));

    // Line-of-sight check before deduction
    if (
      actionDef.targetType !== 'self' &&
      actionDef.targetType !== 'self_or_surface' &&
      !actionDef.ignoresLineOfSight &&
      (target || rawPoint)
    ) {
      if (!this._checkActionLineOfSight(actor, target, rawPoint, payload)) {
        return makeActionFailure('NO_LINE_OF_SIGHT', '施动者与目标之间视线被墙体或障碍物完全遮挡。');
      }
    }

    // Spell slot pre-check before deduction
    const minSpellLevel = Number(actionDef.level) || 0;
    const useScroll = Boolean(payload.useScroll);
    if (minSpellLevel > 0 && !useScroll) {
      const hasTieflingFree =
        actionId === 'hellish_rebuke' && (Number(actor.classResources?.tieflingRebukeFree) || 0) > 0;
      if (!hasTieflingFree) {
        if (actor.isPactMagic) {
          const canArcanum = minSpellLevel === 6 && (Number(actor.spellSlots?.[6]) || 0) > 0;
          const canPact =
            (Number(actor.pactSlots) || 0) > 0 && (Number(actor.pactSlotLevel) || 0) >= minSpellLevel;
          if (!canArcanum && !canPact) {
            return makeActionFailure('INSUFFICIENT_SPELL_SLOT', '可用契约法术位不足或环阶不够。');
          }
        } else {
          const chosenLv = payload.upcastSlotLevel
            ? Math.max(minSpellLevel, Number(payload.upcastSlotLevel))
            : minSpellLevel;
          const maxCircle = Math.max(
            9,
            ...Object.keys(actor.spellSlots || {}).map((k) => Number(k) || 0)
          );
          let slotAvailable = false;
          for (let lv = chosenLv; lv <= maxCircle; lv += 1) {
            if ((Number(actor.spellSlots?.[lv]) || 0) > 0) {
              slotAvailable = true;
              break;
            }
          }
          if (!slotAvailable) {
            return makeActionFailure(
              'INSUFFICIENT_SPELL_SLOT',
              `没有可用的 ${chosenLv} 环或更高环阶法术位。`
            );
          }
        }
      }
    }

    // Capture full rollback snapshot across combatants & surfaces to guarantee atomic zero-mutation on failure
    const unitBackups = new Map();
    const hpBeforeByUnit = new Map();
    for (const [uid, u] of this._engine.combatants.entries()) {
      unitBackups.set(uid, cloneUnitStateForRollback(u));
      hpBeforeByUnit.set(uid, Number(u.hp) || 0);
    }
    const surfacesBackup = this._engine.surfaces.map((s) => ({ ...s }));
    const logsLenBefore = this._engine.logs.length;
    const vfxLenBefore = this._engine.lastVfxEvents.length;
    const dropsLenBefore = this._engine.ecologicalHarvestDrops.length;
    const resourcesBefore = actor.classResources ? { ...actor.classResources } : {};

    const telemetry = {
      damageRolls: [],
      savingThrows: [],
      appliedConditions: [],
      totalHealing: 0,
      consumedSpellSlotLevel: null
    };

    let rawOutcome;
    const prevTelemetry = this._engine._activeTelemetry;
    this._engine._activeTelemetry = telemetry;
    try {
      rawOutcome = withConditionDeltaObserver(
        (delta) => telemetry.appliedConditions.push(delta),
        () =>
          this._engine.executeAction({
            actorId: actor.id,
            actionId,
            targetId: primaryTargetId,
            targetPoint: rawPoint,
            upcastSlotLevel: payload.upcastSlotLevel ?? null,
            useScroll,
            autoApproach: Boolean(payload.autoApproach),
            weaponReachMargin: payload.weaponReachMargin ?? null,
            itemId: payload.itemId ?? null,
            itemSpec: payload.itemSpec ?? null,
            songId: payload.songId ?? null,
            instrumentId: payload.instrumentId ?? null,
            actionDef: payload.actionDef ?? null
          })
      );
    } finally {
      this._engine._activeTelemetry = prevTelemetry;
    }

    if (!rawOutcome || rawOutcome.ok === false) {
      // Atomic rollback of all combatant, surface, and log mutations
      for (const [uid, snap] of unitBackups.entries()) {
        const u = this._engine.combatants.get(uid);
        if (u) restoreUnitStateFromRollback(u, snap);
      }
      this._engine.surfaces = surfacesBackup;
      this._engine.logs.length = logsLenBefore;
      this._engine.lastVfxEvents.length = vfxLenBefore;
      this._engine.ecologicalHarvestDrops.length = dropsLenBefore;

      let failCode = rawOutcome?.code;
      const reasonStr = String(rawOutcome?.reason || '动作执行失败。');
      if (!VALID_ACTION_FAILURE_CODES.has(failCode)) {
        if (reasonStr.includes('距离') || reasonStr.includes('上限') || reasonStr.includes('过高')) {
          failCode = 'TARGET_OUT_OF_RANGE';
        } else if (reasonStr.includes('法术位')) {
          failCode = 'INSUFFICIENT_SPELL_SLOT';
        } else if (reasonStr.includes('移动力')) {
          failCode = 'INSUFFICIENT_MOVEMENT';
        } else if (reasonStr.includes('回气') || reasonStr.includes('动作如潮')) {
          failCode = 'INSUFFICIENT_CLASS_RESOURCE';
        } else if (reasonStr.includes('目标') || rawOutcome?.protectedFriendlyEntity) {
          failCode = 'INVALID_TARGET';
        } else {
          failCode = 'ACTION_UNAVAILABLE';
        }
      }
      return makeActionFailure(failCode, reasonStr);
    }

    // Deduct custom actionDef.resourceKey if not already handled by built-in fighter actions
    let consumedResourceKey = null;
    let consumedResourceAmount = undefined;
    if (
      actionDef.resourceKey &&
      actor.classResources &&
      (Number(resourcesBefore[actionDef.resourceKey]) || 0) ===
        (Number(actor.classResources[actionDef.resourceKey]) || 0)
    ) {
      const amt = Number(actionDef.resourceCost) || 1;
      actor.classResources[actionDef.resourceKey] = Math.max(
        0,
        (Number(actor.classResources[actionDef.resourceKey]) || 0) - amt
      );
    }
    if (actor.classResources) {
      for (const [rKey, beforeVal] of Object.entries(resourcesBefore)) {
        const afterVal = Number(actor.classResources[rKey]) || 0;
        if (afterVal < (Number(beforeVal) || 0)) {
          consumedResourceKey = rKey;
          consumedResourceAmount = (Number(beforeVal) || 0) - afterVal;
          break;
        }
      }
    }

    const nextRevision = this._advanceRevision();
    const totalDamage = telemetry.damageRolls.reduce((sum, r) => sum + (Number(r.appliedTotal) || 0), 0);
    const totalHealing = Number(telemetry.totalHealing) || 0;

    const affectedTargetSet = new Set();
    if (primaryTargetId) affectedTargetSet.add(primaryTargetId);
    for (const st of telemetry.savingThrows) {
      if (st.targetId) affectedTargetSet.add(st.targetId);
    }
    for (const cd of telemetry.appliedConditions) {
      if (cd.targetId && cd.targetId !== actor.id) affectedTargetSet.add(cd.targetId);
    }
    for (const [uid, beforeHp] of hpBeforeByUnit.entries()) {
      const cur = this._engine.combatants.get(uid);
      if (cur && cur.hp !== beforeHp && uid !== actor.id) {
        affectedTargetSet.add(uid);
      }
    }
    if (affectedTargetSet.size === 0 && (actionDef.targetType === 'self' || totalHealing > 0)) {
      affectedTargetSet.add(actor.id);
    }
    const targetIds = [...affectedTargetSet];

    let moveOutcome = null;
    if (rawOutcome.approachResult?.moveResult) {
      const mr = rawOutcome.approachResult.moveResult;
      if (mr.ok) {
        moveOutcome = {
          ok: true,
          actorId: actor.id,
          fromPos: cloneVec3(mr.fromPos || unitBackups.get(actor.id)?.position, 0),
          position: cloneVec3(mr.position || actor.position, 0),
          floorId: Number.isInteger(mr.floorId) ? mr.floorId : actor.floorId || 0,
          movedMeters: Number((Number(mr.movedMeters) || 0).toFixed(2)),
          moveCostMeters: Number((Number(mr.moveCostMeters ?? mr.moveCost) || 0).toFixed(2)),
          difficultTerrain: Boolean(mr.difficultTerrain),
          moveRemainingMeters: Number((Number(actor.moveRemainingMeters) || 0).toFixed(2)),
          opportunityCount: Array.isArray(mr.opportunityResults) ? mr.opportunityResults.length : 0,
          opportunityResults: (mr.opportunityResults || []).map((oa) => ({
            attackerId: String(oa.attackerId),
            attackerName: String(oa.attackerName || oa.attackerId),
            hit: Boolean(oa.hit),
            critical: Boolean(oa.critical || oa.isCrit),
            damage: Math.max(0, Number(oa.damage) || 0),
            damageType: String(oa.damageType || 'Physical')
          })),
          committedRevision: nextRevision
        };
      }
    }

    const budgetAfter = this.getBudgetSnapshot(actor);
    const domainEvents = [];

    domainEvents.push(
      this._createDomainEvent(
        'combat/action_resolved',
        {
          actorId: actor.id,
          actionId,
          actionCost: effectiveCost,
          targetIds,
          hit: rawOutcome.hit !== undefined ? Boolean(rawOutcome.hit) : undefined,
          critical: Boolean(rawOutcome.isCrit || rawOutcome.critical),
          totalDamage,
          totalHealing,
          consumedSpellSlotLevel: telemetry.consumedSpellSlotLevel
        },
        {
          revision: nextRevision,
          causedByCommandId: commandId,
          actorId: actor.id
        }
      )
    );

    if (totalDamage > 0) {
      domainEvents.push(
        this._createDomainEvent(
          'combat/damage_applied',
          {
            actorId: actor.id,
            actionId,
            targetIds,
            totalDamage,
            damageRolls: telemetry.damageRolls
          },
          {
            revision: nextRevision,
            causedByCommandId: commandId,
            actorId: actor.id
          }
        )
      );
    }

    // Emit defeat events for any combatant reduced from >0 HP to 0 HP (integrates directly with QuestService!)
    for (const [uid, beforeHp] of hpBeforeByUnit.entries()) {
      const cur = this._engine.combatants.get(uid);
      if (cur && beforeHp > 0 && cur.hp <= 0) {
        domainEvents.push(
          this._createDomainEvent(
            'combat/unit_defeated',
            {
              unitId: cur.id,
              targetId: cur.id,
              enemyId: cur.id,
              archetypeId: cur.archetypeId || cur.monsterSpeciesId || cur.templateId || cur.id,
              speciesId: cur.monsterSpeciesId || null,
              faction: cur.faction || null,
              defeatedByActorId: actor.id
            },
            {
              revision: nextRevision,
              causedByCommandId: commandId,
              actorId: actor.id
            }
          )
        );
      }
    }

    const hitFlag =
      typeof rawOutcome.hit === 'boolean'
        ? rawOutcome.hit
        : typeof rawOutcome.hits === 'number'
          ? rawOutcome.hits > 0
          : undefined;
    const critFlag =
      typeof rawOutcome.isCrit === 'boolean'
        ? rawOutcome.isCrit
        : typeof rawOutcome.critical === 'boolean'
          ? rawOutcome.critical
          : undefined;

    const success = {
      ok: true,
      actorId: actor.id,
      actionId,
      actionCost: effectiveCost,
      targetIds,
      targetPoint: rawPoint || effectivePoint,
      ...(hitFlag !== undefined ? { hit: hitFlag } : {}),
      ...(critFlag !== undefined ? { critical: critFlag } : {}),
      damageRolls: telemetry.damageRolls,
      totalDamage,
      totalHealing,
      savingThrows: telemetry.savingThrows,
      appliedConditions: telemetry.appliedConditions,
      consumedSpellSlotLevel: telemetry.consumedSpellSlotLevel,
      consumedResourceKey,
      ...(consumedResourceAmount !== undefined ? { consumedResourceAmount } : {}),
      moveOutcome,
      budgetAfter,
      committedRevision: nextRevision,
      events: domainEvents
    };

    const frozen = deepFreeze(success);
    if (commandId) {
      this._adjudicationReceipts.set(commandId, frozen);
    }
    if (!viaCommandBus) {
      this._publishDirectEvents(frozen.events);
    }
    return frozen;
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this._commandBus && typeof this._commandBus.unregisterByOwner === 'function') {
      this._commandBus.unregisterByOwner(this._ownerTag);
    }
    if (this._eventBus && typeof this._eventBus.unsubscribeByOwner === 'function') {
      this._eventBus.unsubscribeByOwner(this._ownerTag);
    }
    this._adjudicationReceipts.clear();
    this._commandReceipts.clear();
  }
}

export function createCombatService(options = {}) {
  return new CombatService(options);
}

export { SPELLS_AND_ACTIONS };
export default CombatService;
