/**
 * @file src/core/CommandBus.js
 * Authoritative domain command dispatcher implementing src/contracts/Commands.d.ts.
 *
 * Guarantees:
 * - Strictly idempotent by commandId across both sequential and concurrent submissions:
 *   submitting the same commandId 100 times executes the handler ONCE and returns the
 *   exact cached frozen CommandResult without re-running side effects or re-emitting events.
 * - Returns deep-frozen, contract-valid CommandResult objects ({ ok, code, committedRevision, events }).
 * - Emits committed DomainEvents to the attached EventBus ONLY when ok === true.
 * - Failed commands (ok === false) never advance revision and always return events: [].
 */

import { CONTRACT_VERSION } from '../contracts/validators.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonNegativeInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (seen.has(value)) {
    return value;
  }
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

function sanitizeMessage(raw) {
  if (typeof raw !== 'string') return 'Command execution failed';
  return raw.replace(/\s\u00b7|\u00b7\s/g, ' - ').trim() || 'Command execution failed';
}

export class CommandBus {
  /**
   * @param {object} [options]
   * @param {import('./EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {string | null} [options.sessionId=null]
   * @param {number} [options.initialRevision=0]
   * @param {boolean} [options.enforceRevision=false]
   * @param {number} [options.maxReceipts=10000]
   * @param {(err: unknown, context: { commandId: string, type: string }) => void} [options.onError]
   */
  constructor(options = {}) {
    this._eventBus = options.eventBus ?? null;
    this._sessionId = isNonEmptyString(options.sessionId) ? options.sessionId : null;
    this._revision = isNonNegativeInteger(options.initialRevision) ? options.initialRevision : 0;
    this._enforceRevision = Boolean(options.enforceRevision);
    this._maxReceipts =
      typeof options.maxReceipts === 'number' && options.maxReceipts > 0
        ? options.maxReceipts
        : 10000;
    this._onError = typeof options.onError === 'function' ? options.onError : null;

    /** @type {Map<string, { commandType: string, handler: Function, owner: string }>} */
    this._handlers = new Map();
    /** @type {Map<string, Readonly<object>>} */
    this._receipts = new Map();
    /** @type {Map<string, Promise<Readonly<object>>>} */
    this._inFlight = new Map();

    this._eventSequence = 0;
    this._disposed = false;
  }

  get sessionId() {
    return this._sessionId;
  }

  get disposed() {
    return this._disposed;
  }

  /**
   * Register the sole authoritative handler for a command type.
   *
   * @param {string} commandType
   * @param {(command: Readonly<object>) => object | Promise<object>} handler
   * @param {string} [owner='anonymous']
   * @returns {() => void} Idempotent unregister function.
   */
  registerHandler(commandType, handler, owner = 'anonymous') {
    if (this._disposed) {
      throw new Error('Cannot register handler on a disposed CommandBus');
    }
    if (!isNonEmptyString(commandType)) {
      throw new TypeError('CommandBus.registerHandler requires a non-empty commandType');
    }
    if (typeof handler !== 'function') {
      throw new TypeError('CommandBus.registerHandler requires a handler function');
    }
    if (this._handlers.has(commandType)) {
      throw new Error(
        `Command handler already registered for type "${commandType}" (owner=${this._handlers.get(commandType).owner})`
      );
    }

    const entry = {
      commandType,
      handler,
      owner: isNonEmptyString(owner) ? owner : 'anonymous',
    };
    this._handlers.set(commandType, entry);

    let active = true;
    return () => {
      if (!active) return;
      active = false;
      if (this._handlers.get(commandType) === entry) {
        this._handlers.delete(commandType);
      }
    };
  }

  /**
   * Unregister all handlers belonging to a specific owner tag.
   *
   * @param {string} owner
   * @returns {number}
   */
  unregisterByOwner(owner) {
    if (!isNonEmptyString(owner)) return 0;
    let removed = 0;
    for (const [type, entry] of Array.from(this._handlers.entries())) {
      if (entry.owner === owner) {
        this._handlers.delete(type);
        removed += 1;
      }
    }
    return removed;
  }

  hasHandler(commandType) {
    return this._handlers.has(commandType);
  }

  getHandlerCount() {
    return this._handlers.size;
  }

  getRevision() {
    return this._revision;
  }

  hasProcessed(commandId) {
    return isNonEmptyString(commandId) && this._receipts.has(commandId);
  }

  getReceipt(commandId) {
    if (!isNonEmptyString(commandId)) return null;
    return this._receipts.get(commandId) ?? null;
  }

  _storeReceipt(commandId, frozenResult) {
    if (!isNonEmptyString(commandId)) return;
    if (this._receipts.size >= this._maxReceipts && !this._receipts.has(commandId)) {
      const oldestKey = this._receipts.keys().next().value;
      if (oldestKey !== undefined) {
        this._receipts.delete(oldestKey);
      }
    }
    this._receipts.set(commandId, frozenResult);
  }

  _makeFailure(commandId, code, message, recoverable = true) {
    const safeCommandId = isNonEmptyString(commandId) ? commandId : 'invalid_command';
    const result = {
      contractVersion: CONTRACT_VERSION,
      commandId: safeCommandId,
      ok: false,
      code: isNonEmptyString(code) ? code : 'INTERNAL_ERROR',
      committedRevision: this._revision,
      events: [],
    };
    if (typeof message === 'string' && message.trim().length > 0) {
      result.message = sanitizeMessage(message);
    }
    if (typeof recoverable === 'boolean') {
      result.recoverable = recoverable;
    }
    return deepFreeze(result);
  }

  _normalizeEvents(rawEvents, command, committedRevision) {
    if (!Array.isArray(rawEvents) || rawEvents.length === 0) {
      return [];
    }
    const baseSequence = this._eventBus
      ? Math.max(this._eventSequence, this._eventBus.getLastSequence())
      : this._eventSequence;
    this._eventSequence = baseSequence;

    const normalized = [];
    for (let i = 0; i < rawEvents.length; i += 1) {
      const ev = rawEvents[i];
      if (!isPlainObject(ev) || !isNonEmptyString(ev.type)) {
        throw new Error(`Handler returned invalid DomainEvent at events[${i}]`);
      }

      let sequence;
      if (isNonNegativeInteger(ev.sequence)) {
        sequence = ev.sequence;
        if (sequence > this._eventSequence) {
          this._eventSequence = sequence;
        }
      } else {
        this._eventSequence += 1;
        sequence = this._eventSequence;
      }

      const eventObj = {
        ...ev,
        eventId: isNonEmptyString(ev.eventId)
          ? ev.eventId
          : `evt_${command.commandId}_${i}_${sequence}`,
        type: ev.type,
        sessionId: isNonEmptyString(ev.sessionId) ? ev.sessionId : command.sessionId,
        sequence,
        revision: isNonNegativeInteger(ev.revision) ? ev.revision : committedRevision,
        timestampMs:
          typeof ev.timestampMs === 'number' && Number.isFinite(ev.timestampMs) && ev.timestampMs >= 0
            ? ev.timestampMs
            : Date.now(),
        causedByCommandId: ev.causedByCommandId !== undefined ? ev.causedByCommandId : command.commandId,
        actorId: ev.actorId !== undefined ? ev.actorId : command.actorId,
        payload: ev.payload !== undefined ? ev.payload : null,
      };
      normalized.push(eventObj);
    }
    return normalized;
  }

  /**
   * Execute a domain command with strict commandId idempotency and single-owner dispatch.
   *
   * @param {object} command
   * @returns {Promise<Readonly<object>>}
   */
  execute(command) {
    if (this._disposed) {
      const cmdId = isPlainObject(command) && isNonEmptyString(command.commandId)
        ? command.commandId
        : 'disposed_command';
      return Promise.resolve(
        this._makeFailure(cmdId, 'SESSION_DISPOSED', 'CommandBus has been disposed', false)
      );
    }

    if (!isPlainObject(command)) {
      return Promise.resolve(
        this._makeFailure('invalid_command', 'INVALID_COMMAND', 'Command must be a plain object', false)
      );
    }

    const commandId = command.commandId;
    if (!isNonEmptyString(commandId)) {
      return Promise.resolve(
        this._makeFailure('invalid_command', 'INVALID_COMMAND', 'Command.commandId must be a non-empty string', false)
      );
    }

    // Strict idempotency check: return cached receipt or coalesce with in-flight execution.
    if (this._receipts.has(commandId)) {
      return Promise.resolve(this._receipts.get(commandId));
    }
    if (this._inFlight.has(commandId)) {
      return this._inFlight.get(commandId);
    }

    if (command.contractVersion !== undefined && command.contractVersion !== CONTRACT_VERSION) {
      const failure = this._makeFailure(
        commandId,
        'INVALID_CONTRACT_VERSION',
        `Unsupported contractVersion ${JSON.stringify(command.contractVersion)}`,
        false
      );
      this._storeReceipt(commandId, failure);
      return Promise.resolve(failure);
    }

    if (!isNonEmptyString(command.type)) {
      const failure = this._makeFailure(
        commandId,
        'INVALID_COMMAND',
        'Command.type must be a non-empty string',
        false
      );
      this._storeReceipt(commandId, failure);
      return Promise.resolve(failure);
    }

    if (
      this._sessionId !== null &&
      command.sessionId !== undefined &&
      command.sessionId !== this._sessionId
    ) {
      const failure = this._makeFailure(
        commandId,
        'SESSION_MISMATCH',
        `Command sessionId "${command.sessionId}" does not match bus sessionId "${this._sessionId}"`,
        false
      );
      this._storeReceipt(commandId, failure);
      return Promise.resolve(failure);
    }

    if (command.expectedRevision !== undefined && !isNonNegativeInteger(command.expectedRevision)) {
      const failure = this._makeFailure(
        commandId,
        'INVALID_COMMAND',
        'Command.expectedRevision must be a non-negative integer',
        false
      );
      this._storeReceipt(commandId, failure);
      return Promise.resolve(failure);
    }

    if (
      this._enforceRevision &&
      command.expectedRevision !== undefined &&
      command.expectedRevision !== this._revision
    ) {
      const failure = this._makeFailure(
        commandId,
        'REVISION_CONFLICT',
        `Expected revision ${command.expectedRevision} does not match current revision ${this._revision}`,
        true
      );
      this._storeReceipt(commandId, failure);
      return Promise.resolve(failure);
    }

    const handlerEntry = this._handlers.get(command.type);
    if (!handlerEntry) {
      const failure = this._makeFailure(
        commandId,
        'UNSUPPORTED_COMMAND',
        `No handler registered for command type "${command.type}"`,
        false
      );
      this._storeReceipt(commandId, failure);
      return Promise.resolve(failure);
    }

    const normalizedCommand = deepFreeze({
      contractVersion: CONTRACT_VERSION,
      commandId,
      actorId: isNonEmptyString(command.actorId) ? command.actorId : 'system',
      sessionId: isNonEmptyString(command.sessionId)
        ? command.sessionId
        : (this._sessionId ?? 'default'),
      expectedRevision:
        command.expectedRevision !== undefined ? command.expectedRevision : this._revision,
      type: command.type,
      payload: command.payload !== undefined ? command.payload : null,
      issuedAtMs:
        typeof command.issuedAtMs === 'number' && Number.isFinite(command.issuedAtMs)
          ? command.issuedAtMs
          : Date.now(),
    });

    const executionPromise = (async () => {
      try {
        const rawResult = await handlerEntry.handler(normalizedCommand);

        if (!isPlainObject(rawResult) || typeof rawResult.ok !== 'boolean') {
          const failure = this._makeFailure(
            commandId,
            'INTERNAL_ERROR',
            `Handler for "${normalizedCommand.type}" returned an invalid CommandResult`,
            false
          );
          this._storeReceipt(commandId, failure);
          return failure;
        }

        if (rawResult.ok === false) {
          const failure = this._makeFailure(
            commandId,
            isNonEmptyString(rawResult.code) ? rawResult.code : 'INTERNAL_ERROR',
            typeof rawResult.message === 'string' ? rawResult.message : undefined,
            typeof rawResult.recoverable === 'boolean' ? rawResult.recoverable : true
          );
          this._storeReceipt(commandId, failure);
          return failure;
        }

        let committedRevision;
        if (isNonNegativeInteger(rawResult.committedRevision)) {
          committedRevision = rawResult.committedRevision;
          if (committedRevision > this._revision) {
            this._revision = committedRevision;
          }
        } else {
          this._revision += 1;
          committedRevision = this._revision;
        }

        const events = this._normalizeEvents(rawResult.events, normalizedCommand, committedRevision);

        const successResult = {
          contractVersion: CONTRACT_VERSION,
          commandId,
          ok: true,
          code: isNonEmptyString(rawResult.code) ? rawResult.code : 'OK',
          committedRevision,
          events,
        };
        if (rawResult.data !== undefined) {
          successResult.data = rawResult.data;
        }

        const frozenSuccess = deepFreeze(successResult);

        // Cache receipt BEFORE emitting events so re-entrant duplicate submissions stay idempotent.
        this._storeReceipt(commandId, frozenSuccess);

        if (this._eventBus && !this._eventBus.disposed && frozenSuccess.events.length > 0) {
          if (typeof this._eventBus.publishBatch === 'function') {
            this._eventBus.publishBatch(frozenSuccess.events);
          } else if (typeof this._eventBus.publish === 'function') {
            for (const ev of frozenSuccess.events) {
              this._eventBus.publish(ev);
            }
          } else if (typeof this._eventBus.emit === 'function') {
            for (const ev of frozenSuccess.events) {
              this._eventBus.emit(ev);
            }
          }
        }

        return frozenSuccess;
      } catch (err) {
        if (this._onError) {
          this._onError(err, { commandId, type: normalizedCommand.type });
        }
        const message = err instanceof Error ? err.message : String(err);
        const failure = this._makeFailure(commandId, 'INTERNAL_ERROR', message, false);
        this._storeReceipt(commandId, failure);
        return failure;
      } finally {
        this._inFlight.delete(commandId);
      }
    })();

    this._inFlight.set(commandId, executionPromise);
    return executionPromise;
  }

  /**
   * Contract alias for execute(command) matching src/contracts/Commands.d.ts.
   *
   * @param {object} command
   * @returns {Promise<Readonly<object>>}
   */
  submit(command) {
    return this.execute(command);
  }

  /**
   * Disposes the bus, clearing handlers and pending/cached entries.
   */
  dispose() {
    this._disposed = true;
    this._handlers.clear();
    this._inFlight.clear();
    this._receipts.clear();
  }
}

export function createCommandBus(options = {}) {
  return new CommandBus(options);
}
