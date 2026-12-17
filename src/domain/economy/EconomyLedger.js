/**
 * @file src/domain/economy/EconomyLedger.js
 * Authoritative single-writer currency ledger implementing EconomyLedgerContract
 * from src/contracts/Economy.d.ts (contractVersion = 1).
 *
 * Architectural invariants:
 * - All monetary balances and deltas are stored and computed in exact integer
 *   copper minor units (cp), where 1 gp = 100 cp. Floating-point drift is impossible.
 * - Every committed monetary mutation produces an immutable LedgerEntry, advances
 *   ledger revision by 1, and emits a DomainEvent (category = 'economy').
 * - Command execution is 100% idempotent by commandId: submitting the same
 *   commandId 100 times mutates state once and returns the original result with
 *   idempotentReplay = true on all subsequent replays.
 * - Insufficient funds, negative/NaN/non-finite/sub-copper amounts, or
 *   expectedRevision conflicts reject atomically with events = [] and zero mutation.
 * - Parallel currency aliases (gold, balance, money) never appear on canonical
 *   models, events, or serialized snapshots; legacy records must pass through
 *   extractLegacyGoldGp() explicitly at migration boundaries.
 */

import {
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateDomainEvent,
  validateTextHygiene,
  validateUnits,
} from '../../contracts/validators.js';

export const CURRENCY_UNIT = CANONICAL_UNITS.currency;
export const CURRENCY_MINOR_UNIT = CANONICAL_UNITS.currencyMinorUnit;
export const CP_PER_GP = CANONICAL_UNITS.currencyMinorPerMajor;

export const LEDGER_ENTRY_KINDS = Object.freeze([
  'trade_buy',
  'trade_sell',
  'dining_meal',
  'auction_settlement',
  'quest_reward',
  'lease_rent',
  'staff_wage',
  'craft_fee',
  'tax_tariff',
  'loot_pickup',
  'refund',
]);

const DEBIT_DEFAULT_KINDS = new Set([
  'trade_buy',
  'dining_meal',
  'auction_settlement',
  'lease_rent',
  'staff_wage',
  'craft_fee',
  'tax_tariff',
]);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonNegativeInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function sanitizeHygieneText(raw, fallback = 'ledger_operation') {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/\s\u00b7|\u00b7\s/g, ' - ')
    .replace(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu, '')
    .trim();
  return cleaned.length > 0 ? cleaned : fallback;
}

export function deepClonePlain(value, ancestors = new Set()) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (ancestors.has(value)) {
    throw new TypeError('Circular reference is forbidden in EconomyLedger state');
  }
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      const arr = [];
      for (let i = 0; i < value.length; i += 1) {
        arr.push(deepClonePlain(value[i], ancestors));
      }
      return arr;
    }
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'function' || typeof v === 'symbol') {
        throw new TypeError(`Non-serializable ${typeof v} at key "${k}" is forbidden`);
      }
      if (v !== undefined) {
        out[k] = deepClonePlain(v, ancestors);
      }
    }
    return out;
  } finally {
    ancestors.delete(value);
  }
}

export function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) {
    return value;
  }
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen);
    }
    return Object.freeze(value);
  }
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return Object.freeze(value);
}

/**
 * Converts a gp major amount to exact integer cp minor units (1 gp = 100 cp).
 * Returns null if the input is NaN, non-finite, or contains sub-copper precision.
 *
 * @param {number} gp
 * @returns {number | null}
 */
export function gpToCp(gp) {
  if (typeof gp !== 'number' || !Number.isFinite(gp)) {
    return null;
  }
  const scaled = gp * CP_PER_GP;
  const rounded = Math.round(scaled);
  if (Math.abs(scaled - rounded) > 1e-6) {
    return null;
  }
  if (!Number.isSafeInteger(rounded)) {
    return null;
  }
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Converts exact integer cp minor units to gp major units (balanceCp / 100).
 *
 * @param {number} cp
 * @returns {number}
 */
export function cpToGp(cp) {
  if (typeof cp !== 'number' || !Number.isInteger(cp)) {
    throw new TypeError(`cpToGp requires an integer cp value, received ${JSON.stringify(cp)}`);
  }
  return cp === 0 ? 0 : cp / CP_PER_GP;
}

/**
 * Explicit boundary helper for legacy save migration only.
 * Reads canonical goldGp first, falling back to legacy currency fields without
 * propagating legacy field names onto canonical records.
 *
 * @param {Record<string, unknown>} legacyRecord
 * @returns {number}
 */
export function extractLegacyGoldGp(legacyRecord) {
  if (!isPlainObject(legacyRecord)) return 0;
  if (typeof legacyRecord.goldGp === 'number' && Number.isFinite(legacyRecord.goldGp)) {
    return Math.max(0, legacyRecord.goldGp);
  }
  const legacyKeys = ['gold', 'balance', 'money'];
  for (const key of legacyKeys) {
    const candidate = legacyRecord[key];
    if (typeof candidate === 'number' && Number.isFinite(candidate)) {
      return Math.max(0, candidate);
    }
  }
  return 0;
}

export class EconomyLedger {
  /**
   * @param {object} [options]
   * @param {string} [options.sessionId='default']
   * @param {import('../../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {{ getState?: () => { totalGameSeconds?: number } } | null} [options.clock=null]
   * @param {number} [options.initialRevision=0]
   * @param {Record<string, number>} [options.initialBalancesGp]
   * @param {Record<string, number>} [options.initialBalancesCp]
   */
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId) ? options.sessionId : 'default';
    this._eventBus = options.eventBus ?? null;
    this._clock = options.clock ?? null;
    this._revision = isNonNegativeInteger(options.initialRevision) ? options.initialRevision : 0;

    /** @type {Map<string, number>} */
    this._balancesCp = new Map();
    /** @type {Array<Readonly<object>>} */
    this._entries = [];
    /** @type {Map<string, Readonly<object>>} */
    this._receipts = new Map();

    this._nextEventSeq = 0;
    this._deferredPublishStack = [];
    this._disposed = false;

    if (isPlainObject(options.initialBalancesCp)) {
      for (const [actorId, rawCp] of Object.entries(options.initialBalancesCp)) {
        this.initializeAccount(actorId, { balanceCp: rawCp });
      }
    }
    if (isPlainObject(options.initialBalancesGp)) {
      for (const [actorId, rawGp] of Object.entries(options.initialBalancesGp)) {
        this.initializeAccount(actorId, { goldGp: rawGp });
      }
    }
  }

  get sessionId() {
    return this._sessionId;
  }

  get disposed() {
    return this._disposed;
  }

  /**
   * Initialize or seed an actor account during session bootstrap before gameplay
   * transactions run. Strictly preserves legitimate 0 balances.
   *
   * @param {string} actorId
   * @param {{ goldGp?: number, balanceCp?: number, overwrite?: boolean }} [init]
   * @returns {number} Initialized balance in cp.
   */
  initializeAccount(actorId, init = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(actorId)) {
      throw new TypeError('EconomyLedger.initializeAccount requires a non-empty actorId');
    }
    if (this._balancesCp.has(actorId) && init.overwrite !== true) {
      return this._balancesCp.get(actorId);
    }

    let resolvedCp = 0;
    if (typeof init === 'number') {
      const parsed = gpToCp(init);
      if (parsed === null || parsed < 0) {
        throw new RangeError(`Invalid initial goldGp amount for "${actorId}": ${JSON.stringify(init)}`);
      }
      resolvedCp = parsed;
    } else if (isPlainObject(init)) {
      if (init.balanceCp !== undefined) {
        if (!isNonNegativeInteger(init.balanceCp) || !Number.isSafeInteger(init.balanceCp)) {
          throw new RangeError(
            `Invalid initial balanceCp for "${actorId}": ${JSON.stringify(init.balanceCp)}`
          );
        }
        resolvedCp = init.balanceCp;
      } else if (init.goldGp !== undefined) {
        const parsed = gpToCp(init.goldGp);
        if (parsed === null || parsed < 0) {
          throw new RangeError(
            `Invalid initial goldGp for "${actorId}": ${JSON.stringify(init.goldGp)}`
          );
        }
        resolvedCp = parsed;
      }
    } else {
      throw new TypeError('EconomyLedger.initializeAccount expects an options object or number');
    }

    this._balancesCp.set(actorId, resolvedCp);
    return resolvedCp;
  }

  hasAccount(actorId) {
    return isNonEmptyString(actorId) && this._balancesCp.has(actorId);
  }

  /**
   * Returns actor balance in exact integer copper units (cp).
   *
   * @param {string} actorId
   * @returns {number}
   */
  getBalanceCp(actorId) {
    if (!isNonEmptyString(actorId)) return 0;
    const cp = this._balancesCp.get(actorId);
    return cp !== undefined ? cp : 0;
  }

  /**
   * Returns actor balance in major gold units (balanceCp / 100).
   *
   * @param {string} actorId
   * @returns {number}
   */
  getBalanceGp(actorId) {
    return cpToGp(this.getBalanceCp(actorId));
  }

  /**
   * Returns the current committed ledger revision.
   *
   * @returns {number}
   */
  getRevision() {
    return this._revision;
  }

  /**
   * Returns immutable ledger entries, optionally filtered by primary actorId.
   *
   * @param {string} [actorId]
   * @returns {readonly object[]}
   */
  getEntries(actorId) {
    if (actorId === undefined) {
      return Object.freeze(this._entries.slice());
    }
    if (!isNonEmptyString(actorId)) {
      return Object.freeze([]);
    }
    return Object.freeze(this._entries.filter((entry) => entry.actorId === actorId));
  }

  hasProcessed(commandId) {
    return isNonEmptyString(commandId) && this._receipts.has(commandId);
  }

  getReceipt(commandId) {
    if (!isNonEmptyString(commandId)) return null;
    return this._receipts.get(commandId) ?? null;
  }

  _resolveGameSeconds(explicitSeconds) {
    if (typeof explicitSeconds === 'number' && Number.isFinite(explicitSeconds) && explicitSeconds >= 0) {
      return explicitSeconds;
    }
    if (this._clock && typeof this._clock.getState === 'function') {
      const state = this._clock.getState();
      if (state && typeof state.totalGameSeconds === 'number' && Number.isFinite(state.totalGameSeconds)) {
        return Math.max(0, state.totalGameSeconds);
      }
    }
    return 0;
  }

  _nextSequence() {
    if (this._eventBus && typeof this._eventBus.getLastSequence === 'function') {
      this._nextEventSeq = Math.max(this._nextEventSeq, this._eventBus.getLastSequence());
    }
    this._nextEventSeq += 1;
    return this._nextEventSeq;
  }

  _makeFailure(commandId, actorId, code, reason) {
    const safeCommandId = isNonEmptyString(commandId) ? commandId : 'invalid_command';
    const balanceAfterCp = this.getBalanceCp(actorId);
    return deepFreeze({
      ok: false,
      code,
      reason: sanitizeHygieneText(reason, 'Transaction rejected'),
      commandId: safeCommandId,
      balanceAfterGp: cpToGp(balanceAfterCp),
      balanceAfterCp,
      committedRevision: this._revision,
      events: [],
    });
  }

  /**
   * Parse and validate deltaCp from signed deltaGp/deltaCp or unsigned amountGp/amountCp.
   */
  _resolveDeltaCp(request, kind) {
    const hasDeltaCp = request.deltaCp !== undefined;
    const hasDeltaGp = request.deltaGp !== undefined;
    const hasAmountCp = request.amountCp !== undefined;
    const hasAmountGp = request.amountGp !== undefined;

    if (!hasDeltaCp && !hasDeltaGp && !hasAmountCp && !hasAmountGp) {
      return { ok: false, reason: 'Missing monetary delta or amount' };
    }
    if ((hasDeltaCp || hasDeltaGp) && (hasAmountCp || hasAmountGp)) {
      return { ok: false, reason: 'Specify either signed delta or unsigned amount, not both' };
    }

    const allowZero = request.allowZero === true;

    if (hasAmountCp || hasAmountGp) {
      let amountCp = null;
      if (hasAmountCp) {
        if (
          typeof request.amountCp !== 'number' ||
          !Number.isInteger(request.amountCp) ||
          !Number.isSafeInteger(request.amountCp)
        ) {
          return { ok: false, reason: 'amountCp must be a safe integer' };
        }
        amountCp = request.amountCp;
      }
      if (hasAmountGp) {
        const converted = gpToCp(request.amountGp);
        if (converted === null) {
          return { ok: false, reason: 'amountGp must be a finite number with at most 0.01 gp precision' };
        }
        if (amountCp !== null && amountCp !== converted) {
          return { ok: false, reason: 'amountCp and amountGp do not match (1 gp = 100 cp)' };
        }
        amountCp = converted;
      }
      if (amountCp === null || amountCp < 0 || (!allowZero && amountCp === 0)) {
        return { ok: false, reason: 'Monetary amount must be strictly positive' };
      }

      const direction = request.direction;
      if (direction !== undefined && direction !== 'debit' && direction !== 'credit') {
        return { ok: false, reason: `Unsupported direction "${String(direction)}"` };
      }
      const isDebit =
        direction === 'debit' || (direction === undefined && DEBIT_DEFAULT_KINDS.has(kind));
      return { ok: true, deltaCp: isDebit ? -amountCp : amountCp };
    }

    // Signed delta path
    let deltaCp = null;
    if (hasDeltaCp) {
      if (
        typeof request.deltaCp !== 'number' ||
        !Number.isInteger(request.deltaCp) ||
        !Number.isSafeInteger(request.deltaCp)
      ) {
        return { ok: false, reason: 'deltaCp must be a safe integer' };
      }
      deltaCp = request.deltaCp;
    }
    if (hasDeltaGp) {
      const converted = gpToCp(request.deltaGp);
      if (converted === null) {
        return { ok: false, reason: 'deltaGp must be a finite number with at most 0.01 gp precision' };
      }
      if (deltaCp !== null && deltaCp !== converted) {
        return { ok: false, reason: 'deltaCp and deltaGp do not match (1 gp = 100 cp)' };
      }
      deltaCp = converted;
    }
    if (deltaCp === null || (!allowZero && deltaCp === 0)) {
      return { ok: false, reason: 'Monetary delta cannot be zero unless allowZero is true' };
    }
    if (request.direction === 'debit' && deltaCp > 0) {
      return { ok: false, reason: 'Debit transaction cannot have positive delta' };
    }
    if (request.direction === 'credit' && deltaCp < 0) {
      return { ok: false, reason: 'Credit transaction cannot have negative delta' };
    }

    return { ok: true, deltaCp };
  }

  /**
   * Execute an atomic, commandId-idempotent monetary mutation.
   *
   * @param {object} request
   * @param {object} [options]
   * @param {boolean} [options.suppressBusPublish=false]
   * @returns {Readonly<object>} TransactionResult
   */
  transact(request, options = {}) {
    if (this._disposed) {
      const cmdId = isPlainObject(request) ? request.commandId : 'disposed_command';
      const actor = isPlainObject(request) ? request.actorId : '';
      return this._makeFailure(cmdId, actor, 'TRANSACTION_ROLLED_BACK', 'EconomyLedger is disposed');
    }

    if (!isPlainObject(request)) {
      return this._makeFailure('invalid_command', '', 'INVALID_AMOUNT', 'Request must be a plain object');
    }

    const { commandId, actorId } = request;
    if (!isNonEmptyString(commandId)) {
      return this._makeFailure('invalid_command', actorId, 'INVALID_AMOUNT', 'commandId is required');
    }

    // 1. Strict idempotency check BEFORE revision check so duplicate retries return cached receipt.
    if (this._receipts.has(commandId)) {
      const cached = this._receipts.get(commandId);
      return deepFreeze({
        ...cached,
        idempotentReplay: true,
      });
    }

    if (!isNonEmptyString(actorId)) {
      return this._makeFailure(commandId, '', 'INVALID_AMOUNT', 'actorId is required');
    }

    // 2. Expected revision gate
    if (request.expectedRevision !== undefined) {
      if (!isNonNegativeInteger(request.expectedRevision)) {
        return this._makeFailure(
          commandId,
          actorId,
          'REVISION_CONFLICT',
          'expectedRevision must be a non-negative integer'
        );
      }
      if (request.expectedRevision !== this._revision) {
        return this._makeFailure(
          commandId,
          actorId,
          'REVISION_CONFLICT',
          `Expected ledger revision ${request.expectedRevision}, current revision is ${this._revision}`
        );
      }
    }

    // 3. Kind & delta validation
    const kind = request.kind !== undefined ? request.kind : 'trade_buy';
    if (!LEDGER_ENTRY_KINDS.includes(kind)) {
      return this._makeFailure(
        commandId,
        actorId,
        'INVALID_AMOUNT',
        `Unsupported LedgerEntryKind "${String(kind)}"`
      );
    }

    const deltaParsed = this._resolveDeltaCp(request, kind);
    if (!deltaParsed.ok) {
      return this._makeFailure(commandId, actorId, 'INVALID_AMOUNT', deltaParsed.reason);
    }
    const deltaCp = deltaParsed.deltaCp;

    const counterpartyId = isNonEmptyString(request.counterpartyId) ? request.counterpartyId : null;
    const settleCounterparty =
      request.settleCounterparty === true && counterpartyId !== null && counterpartyId !== actorId;

    const currentBalanceCp = this.getBalanceCp(actorId);
    const nextBalanceCp = currentBalanceCp + deltaCp;
    if (!Number.isSafeInteger(nextBalanceCp)) {
      return this._makeFailure(commandId, actorId, 'INVALID_AMOUNT', 'Balance overflow');
    }
    if (nextBalanceCp < 0) {
      return this._makeFailure(
        commandId,
        actorId,
        'INSUFFICIENT_FUNDS',
        `Actor "${actorId}" requires ${Math.abs(deltaCp)} cp, available ${currentBalanceCp} cp`
      );
    }

    let nextCounterpartyCp = null;
    if (settleCounterparty) {
      const counterpartyCurrentCp = this.getBalanceCp(counterpartyId);
      nextCounterpartyCp = counterpartyCurrentCp - deltaCp;
      if (!Number.isSafeInteger(nextCounterpartyCp)) {
        return this._makeFailure(commandId, actorId, 'INVALID_AMOUNT', 'Counterparty balance overflow');
      }
      if (nextCounterpartyCp < 0 && request.enforceCounterpartyFunds !== false) {
        return this._makeFailure(
          commandId,
          actorId,
          'INSUFFICIENT_FUNDS',
          `Counterparty "${counterpartyId}" requires ${deltaCp} cp, available ${counterpartyCurrentCp} cp`
        );
      }
    }

    let metadataClone;
    if (request.metadata !== undefined) {
      if (!isPlainObject(request.metadata)) {
        return this._makeFailure(commandId, actorId, 'INVALID_AMOUNT', 'metadata must be a plain object');
      }
      try {
        metadataClone = deepClonePlain(request.metadata);
      } catch (err) {
        return this._makeFailure(
          commandId,
          actorId,
          'INVALID_AMOUNT',
          err instanceof Error ? err.message : 'Invalid metadata'
        );
      }
      const metaHygiene = validateTextHygiene(metadataClone, 'metadata');
      if (!metaHygiene.ok) {
        return this._makeFailure(commandId, actorId, 'INVALID_AMOUNT', metaHygiene.errors[0].message);
      }
    }

    // 4. Commit atomic state mutation
    const committedRevision = this._revision + 1;
    this._revision = committedRevision;
    this._balancesCp.set(actorId, nextBalanceCp);

    if (settleCounterparty && nextCounterpartyCp !== null) {
      this._balancesCp.set(counterpartyId, Math.max(0, nextCounterpartyCp));
      metadataClone = {
        ...(metadataClone || {}),
        counterpartySettled: true,
        counterpartyBalanceAfterCp: Math.max(0, nextCounterpartyCp),
        counterpartyBalanceAfterGp: cpToGp(Math.max(0, nextCounterpartyCp)),
      };
    }

    const sessionId = isNonEmptyString(request.sessionId) ? request.sessionId : this._sessionId;
    const transactionId = isNonEmptyString(request.transactionId)
      ? sanitizeHygieneText(request.transactionId, `tx_${committedRevision}_${commandId}`)
      : `tx_${committedRevision}_${commandId}`;
    const entryId = `led_${committedRevision}_${this._entries.length + 1}`;
    const reason = sanitizeHygieneText(request.reason, `${kind}:${commandId}`);
    const gameSeconds = this._resolveGameSeconds(request.gameSeconds);
    const deltaGp = cpToGp(deltaCp);
    const balanceAfterGp = cpToGp(nextBalanceCp);

    const ledgerEntryObj = {
      entryId,
      transactionId,
      commandId,
      sessionId,
      actorId,
      counterpartyId,
      kind,
      currencyUnit: CURRENCY_UNIT,
      deltaGp,
      deltaCp,
      balanceAfterGp,
      balanceAfterCp: nextBalanceCp,
      reason,
      gameSeconds,
      revision: committedRevision,
    };
    if (metadataClone !== undefined) {
      ledgerEntryObj.metadata = metadataClone;
    }
    const ledgerEntry = deepFreeze(ledgerEntryObj);
    this._entries.push(ledgerEntry);

    const sequence = this._nextSequence();
    const eventType = isNonEmptyString(request.eventType)
      ? sanitizeHygieneText(request.eventType, 'economy.ledger_committed')
      : 'economy.ledger_committed';

    const eventPayload = {
      transactionId,
      entryId,
      actorId,
      counterpartyId,
      kind,
      currencyUnit: CURRENCY_UNIT,
      deltaGp,
      deltaCp,
      balanceAfterGp,
      balanceAfterCp: nextBalanceCp,
      reason,
      ...(isPlainObject(request.extraEventPayload) ? deepClonePlain(request.extraEventPayload) : {}),
    };

    const domainEvent = deepFreeze({
      eventId: `evt_econ_${committedRevision}_${sequence}`,
      type: eventType,
      category: 'economy',
      sessionId,
      sequence,
      revision: committedRevision,
      timestampMs: Date.now(),
      gameSeconds,
      causedByCommandId: commandId,
      actorId,
      payload: eventPayload,
    });

    const eventCheck = validateDomainEvent(domainEvent);
    if (!eventCheck.ok) {
      throw new Error(`EconomyLedger constructed invalid DomainEvent: ${eventCheck.errors[0].message}`);
    }

    const itemsAdded = Array.isArray(request.itemsAdded) ? deepClonePlain(request.itemsAdded) : [];
    const itemsRemoved = Array.isArray(request.itemsRemoved) ? deepClonePlain(request.itemsRemoved) : [];

    const result = deepFreeze({
      ok: true,
      transactionId,
      commandId,
      idempotentReplay: false,
      currencyUnit: CURRENCY_UNIT,
      deltaGp,
      deltaCp,
      balanceAfterGp,
      balanceAfterCp: nextBalanceCp,
      itemsAdded,
      itemsRemoved,
      ledgerEntry,
      committedRevision,
      events: [domainEvent],
    });

    this._receipts.set(commandId, result);

    if (options.suppressBusPublish !== true) {
      this._publishEvent(domainEvent);
    }

    return result;
  }

  /**
   * Convenience debit helper requiring a positive unsigned amountGp or amountCp.
   */
  debit(request, options = {}) {
    if (!isPlainObject(request)) {
      return this._makeFailure('invalid_command', '', 'INVALID_AMOUNT', 'Debit request must be an object');
    }
    if (request.deltaGp !== undefined || request.deltaCp !== undefined) {
      return this._makeFailure(
        request.commandId,
        request.actorId,
        'INVALID_AMOUNT',
        'debit() accepts positive amountGp or amountCp, not signed delta'
      );
    }
    return this.transact(
      {
        ...request,
        direction: 'debit',
        kind: request.kind ?? 'trade_buy',
      },
      options
    );
  }

  /**
   * Convenience credit helper requiring a positive unsigned amountGp or amountCp.
   */
  credit(request, options = {}) {
    if (!isPlainObject(request)) {
      return this._makeFailure('invalid_command', '', 'INVALID_AMOUNT', 'Credit request must be an object');
    }
    if (request.deltaGp !== undefined || request.deltaCp !== undefined) {
      return this._makeFailure(
        request.commandId,
        request.actorId,
        'INVALID_AMOUNT',
        'credit() accepts positive amountGp or amountCp, not signed delta'
      );
    }
    return this.transact(
      {
        ...request,
        direction: 'credit',
        kind: request.kind ?? 'quest_reward',
      },
      options
    );
  }

  _publishEvent(event) {
    if (!this._eventBus || this._eventBus.disposed) return;
    const run = () => {
      if (this._eventBus && !this._eventBus.disposed) {
        this._eventBus.publish(event);
      }
    };
    if (this._deferredPublishStack.length > 0) {
      const frame = this._deferredPublishStack[this._deferredPublishStack.length - 1];
      frame.entries.push({
        order: frame.nextOrder ? frame.nextOrder() : frame.entries.length,
        run,
      });
      return;
    }
    run();
  }

  _discardDeferredFrame(frame) {
    if (!frame || frame.released) return;
    const idx = this._deferredPublishStack.indexOf(frame);
    if (idx >= 0) {
      const removed = this._deferredPublishStack.splice(idx);
      for (let i = 0; i < removed.length; i += 1) {
        removed[i].released = true;
      }
    } else {
      frame.released = true;
    }
  }

  _commitDeferredFrame(frame) {
    if (!frame || frame.released) return;
    frame.released = true;
    const idx = this._deferredPublishStack.indexOf(frame);
    if (idx < 0) return;
    this._deferredPublishStack.splice(idx, 1);
    if (this._deferredPublishStack.length > 0) {
      const target = idx > 0 ? this._deferredPublishStack[idx - 1] : this._deferredPublishStack[0];
      if (idx > 0) {
        for (let i = 0; i < frame.entries.length; i += 1) {
          target.entries.push(frame.entries[i]);
        }
      } else if (frame.entries.length > 0) {
        target.entries.unshift(...frame.entries);
      }
      return;
    }
    if (Array.isArray(frame.sink)) {
      for (let i = 0; i < frame.entries.length; i += 1) {
        frame.sink.push(frame.entries[i]);
      }
      return;
    }
    for (let i = 0; i < frame.entries.length; i += 1) {
      try {
        frame.entries[i].run();
      } catch (err) {
        if (typeof frame.onError === 'function') {
          try {
            frame.onError(err);
          } catch {
            // Isolate listener error handler failures after commit
          }
        }
      }
    }
  }

  /**
   * Internal two-phase transaction savepoint used by TransactionCoordinator and
   * RegionActions so multi-service operations can roll back atomically before events escape.
   *
   * @param {{ deferPublish?: boolean, sink?: Array<object>, nextOrder?: () => number, onError?: (err: unknown) => void }} [options]
   */
  createSavepoint(options = {}) {
    let deferFrame = null;
    if (options && options.deferPublish === true) {
      const outer = this._deferredPublishStack.length > 0 ? this._deferredPublishStack[0] : null;
      deferFrame = {
        entries: [],
        sink: outer ? outer.sink : (Array.isArray(options.sink) ? options.sink : null),
        nextOrder: outer && outer.nextOrder
          ? outer.nextOrder
          : (typeof options.nextOrder === 'function' ? options.nextOrder : null),
        onError: outer && outer.onError
          ? outer.onError
          : (typeof options.onError === 'function' ? options.onError : null),
        released: false,
      };
      this._deferredPublishStack.push(deferFrame);
    }
    return {
      revision: this._revision,
      nextEventSeq: this._nextEventSeq,
      entriesLength: this._entries.length,
      balancesCp: new Map(this._balancesCp),
      receiptKeys: new Set(this._receipts.keys()),
      ...(deferFrame ? { deferFrame } : {}),
    };
  }

  rollbackToSavepoint(savepoint) {
    if (!savepoint) return;
    if (savepoint.deferFrame) {
      this._discardDeferredFrame(savepoint.deferFrame);
    }
    this._revision = savepoint.revision;
    this._nextEventSeq = savepoint.nextEventSeq;
    this._entries.length = savepoint.entriesLength;
    this._balancesCp = new Map(savepoint.balancesCp);
    for (const key of Array.from(this._receipts.keys())) {
      if (!savepoint.receiptKeys.has(key)) {
        this._receipts.delete(key);
      }
    }
  }

  commitSavepoint(savepoint) {
    if (!savepoint || !savepoint.deferFrame) return;
    this._commitDeferredFrame(savepoint.deferFrame);
  }

  /**
   * Produces a JSON-serializable snapshot preserving legitimate 0 balances,
   * full ledger entry history, and commandId idempotency receipts.
   */
  serialize() {
    const accounts = Array.from(this._balancesCp.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([actorId, balanceCp]) => ({
        actorId,
        balanceCp,
        goldGp: cpToGp(balanceCp),
      }));

    const snapshot = {
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      sessionId: this._sessionId,
      revision: this._revision,
      units: { ...CANONICAL_UNITS },
      accounts,
      entries: deepClonePlain(this._entries),
      receipts: Array.from(this._receipts.entries()).map(([commandId, res]) => ({
        commandId,
        result: deepClonePlain(res),
      })),
    };

    const unitsCheck = validateUnits(snapshot.units, 'units');
    if (!unitsCheck.ok) {
      throw new Error(`EconomyLedger.serialize units invalid: ${unitsCheck.errors[0].message}`);
    }
    const hygieneCheck = validateTextHygiene(snapshot, 'economySnapshot');
    if (!hygieneCheck.ok) {
      throw new Error(`EconomyLedger.serialize hygiene invalid: ${hygieneCheck.errors[0].message}`);
    }

    return snapshot;
  }

  /**
   * Losslessly restores ledger state from a serialized snapshot.
   * Legitimate 0 gold balances are 100% preserved.
   *
   * @param {object} snapshot
   */
  restore(snapshot) {
    this._assertNotDisposed();
    if (!isPlainObject(snapshot)) {
      throw new TypeError('EconomyLedger.restore requires a snapshot object');
    }
    if (snapshot.units !== undefined) {
      const unitsRes = validateUnits(snapshot.units, 'snapshot.units');
      if (!unitsRes.ok) {
        throw new Error(`EconomyLedger.restore invalid units: ${unitsRes.errors[0].message}`);
      }
    }
    if (snapshot.revision !== undefined && !isNonNegativeInteger(snapshot.revision)) {
      throw new RangeError('EconomyLedger.restore requires a non-negative integer revision');
    }

    const nextBalances = new Map();
    if (Array.isArray(snapshot.accounts)) {
      for (let i = 0; i < snapshot.accounts.length; i += 1) {
        const acc = snapshot.accounts[i];
        if (!isPlainObject(acc) || !isNonEmptyString(acc.actorId)) {
          throw new Error(`Invalid account entry at accounts[${i}]`);
        }
        let cp;
        if (acc.balanceCp !== undefined) {
          if (!isNonNegativeInteger(acc.balanceCp) || !Number.isSafeInteger(acc.balanceCp)) {
            throw new RangeError(`Invalid balanceCp for "${acc.actorId}" at accounts[${i}]`);
          }
          cp = acc.balanceCp;
        } else if (acc.goldGp !== undefined) {
          const parsed = gpToCp(acc.goldGp);
          if (parsed === null || parsed < 0) {
            throw new RangeError(`Invalid goldGp for "${acc.actorId}" at accounts[${i}]`);
          }
          cp = parsed;
        } else {
          throw new Error(`Account "${acc.actorId}" missing balanceCp and goldGp`);
        }
        nextBalances.set(acc.actorId, cp);
      }
    }

    const nextEntries = [];
    if (Array.isArray(snapshot.entries)) {
      for (let i = 0; i < snapshot.entries.length; i += 1) {
        const entry = snapshot.entries[i];
        if (!isPlainObject(entry) || !isNonEmptyString(entry.entryId)) {
          throw new Error(`Invalid ledger entry at entries[${i}]`);
        }
        nextEntries.push(deepFreeze(deepClonePlain(entry)));
      }
    }

    const nextReceipts = new Map();
    if (Array.isArray(snapshot.receipts)) {
      for (let i = 0; i < snapshot.receipts.length; i += 1) {
        const rec = snapshot.receipts[i];
        if (isPlainObject(rec) && isNonEmptyString(rec.commandId) && isPlainObject(rec.result)) {
          nextReceipts.set(rec.commandId, deepFreeze(deepClonePlain(rec.result)));
        }
      }
    }

    if (isNonEmptyString(snapshot.sessionId)) {
      this._sessionId = snapshot.sessionId;
    }
    this._revision = snapshot.revision !== undefined ? snapshot.revision : nextEntries.length;
    this._balancesCp = nextBalances;
    this._entries = nextEntries;
    this._receipts = nextReceipts;
  }

  _assertNotDisposed() {
    if (this._disposed) {
      throw new Error('EconomyLedger has been disposed');
    }
  }

  dispose() {
    this._disposed = true;
    this._deferredPublishStack.length = 0;
    this._eventBus = null;
    this._clock = null;
  }
}

export function createEconomyLedger(options = {}) {
  return new EconomyLedger(options);
}
