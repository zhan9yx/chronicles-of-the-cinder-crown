/**
 * @file src/core/EventBus.js
 * Authoritative domain event pub/sub bus implementing src/contracts/Events.d.ts.
 *
 * Guarantees:
 * - Delivered DomainEvent objects are frozen (read-only) and monotonically sequenced.
 * - Listener exceptions are isolated so one faulty subscriber never blocks others.
 * - Unsubscribing or calling clear()/dispose() drops subscriber counts cleanly to 0.
 */

import { validateDomainEvent } from '../contracts/validators.js';

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function defaultErrorHandler(err, context) {
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(`[EventBus] Listener error for "${context.eventType}" (owner=${context.owner}):`, err);
  }
}

export class EventBus {
  /**
   * @param {object} [options]
   * @param {string} [options.sessionId='default']
   * @param {(err: unknown, context: { eventType: string, owner: string, subscriptionId: string }) => void} [options.onError]
   * @param {boolean} [options.strictValidation=false]
   */
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId) ? options.sessionId : 'default';
    this._onError = typeof options.onError === 'function' ? options.onError : defaultErrorHandler;
    this._strictValidation = Boolean(options.strictValidation);

    /** @type {Map<string, Set<object>>} */
    this._topics = new Map();
    /** @type {Set<object>} */
    this._wildcards = new Set();
    /** @type {Set<object>} */
    this._activeRecords = new Set();

    this._nextSubId = 1;
    this._lastSequence = 0;
    this._disposed = false;
  }

  get sessionId() {
    return this._sessionId;
  }

  get disposed() {
    return this._disposed;
  }

  /**
   * Subscribe to a specific event type (or '*' for all events).
   * Returns a callable idempotent unsubscribe function with subscription metadata attached.
   *
   * @param {string} eventType
   * @param {(event: Readonly<object>) => void} listener
   * @param {string} [owner='anonymous']
   */
  subscribe(eventType, listener, owner = 'anonymous') {
    if (!isNonEmptyString(eventType)) {
      throw new TypeError('EventBus.subscribe requires a non-empty eventType string');
    }
    if (typeof listener !== 'function') {
      throw new TypeError('EventBus.subscribe requires a listener function');
    }
    const normalizedOwner = isNonEmptyString(owner) ? owner : 'anonymous';

    if (this._disposed) {
      const noop = () => {};
      noop.unsubscribe = noop;
      noop.subscriptionId = 'sub_disposed';
      noop.eventType = eventType;
      noop.owner = normalizedOwner;
      Object.defineProperty(noop, 'active', { get: () => false, enumerable: true });
      return noop;
    }

    const subscriptionId = `sub_${this._nextSubId++}`;
    let targetSet;
    if (eventType === '*') {
      targetSet = this._wildcards;
    } else {
      targetSet = this._topics.get(eventType);
      if (!targetSet) {
        targetSet = new Set();
        this._topics.set(eventType, targetSet);
      }
    }

    const record = {
      subscriptionId,
      eventType,
      listener,
      owner: normalizedOwner,
      active: true,
      targetSet,
    };

    targetSet.add(record);
    this._activeRecords.add(record);

    const unsubscribe = () => {
      if (!record.active) return;
      record.active = false;
      record.targetSet.delete(record);
      if (record.eventType !== '*' && record.targetSet.size === 0) {
        this._topics.delete(record.eventType);
      }
      this._activeRecords.delete(record);
    };

    record.unsubscribe = unsubscribe;
    unsubscribe.unsubscribe = unsubscribe;
    unsubscribe.subscriptionId = subscriptionId;
    unsubscribe.eventType = eventType;
    unsubscribe.owner = normalizedOwner;
    Object.defineProperty(unsubscribe, 'active', {
      get: () => record.active,
      enumerable: true,
    });

    return unsubscribe;
  }

  /**
   * Subscribe to all domain events emitted on this bus.
   *
   * @param {(event: Readonly<object>) => void} listener
   * @param {string} [owner='anonymous']
   */
  subscribeAll(listener, owner = 'anonymous') {
    return this.subscribe('*', listener, owner);
  }

  /**
   * Convenience unsubscribe helper accepting an unsubscribe handle returned by subscribe().
   *
   * @param {(() => void) | { unsubscribe?: () => void }} handle
   */
  unsubscribe(handle) {
    if (typeof handle === 'function') {
      handle();
    } else if (handle && typeof handle.unsubscribe === 'function') {
      handle.unsubscribe();
    }
  }

  /**
   * Remove all active subscriptions registered under a specific owner tag.
   *
   * @param {string} owner
   * @returns {number} Number of subscriptions removed.
   */
  unsubscribeByOwner(owner) {
    if (!isNonEmptyString(owner)) return 0;
    let removed = 0;
    for (const record of Array.from(this._activeRecords)) {
      if (record.owner === owner) {
        record.unsubscribe();
        removed += 1;
      }
    }
    return removed;
  }

  /**
   * Publish an already-committed DomainEvent to all matching subscribers.
   *
   * @param {object} event
   * @returns {Readonly<object> | null}
   */
  publish(event) {
    if (this._disposed) {
      return null;
    }
    if (!event || typeof event !== 'object' || Array.isArray(event)) {
      throw new TypeError('EventBus.publish requires an event object');
    }
    if (!isNonEmptyString(event.type)) {
      throw new TypeError('EventBus.publish requires event.type to be a non-empty string');
    }

    let sequence;
    if (Number.isInteger(event.sequence) && event.sequence >= 0) {
      sequence = event.sequence;
      if (sequence > this._lastSequence) {
        this._lastSequence = sequence;
      }
    } else {
      this._lastSequence += 1;
      sequence = this._lastSequence;
    }

    const normalized = Object.freeze({
      ...event,
      eventId: isNonEmptyString(event.eventId)
        ? event.eventId
        : `evt_${this._sessionId}_${sequence}`,
      type: event.type,
      sessionId: isNonEmptyString(event.sessionId) ? event.sessionId : this._sessionId,
      sequence,
      revision: Number.isInteger(event.revision) && event.revision >= 0 ? event.revision : 0,
      timestampMs:
        typeof event.timestampMs === 'number' && Number.isFinite(event.timestampMs) && event.timestampMs >= 0
          ? event.timestampMs
          : Date.now(),
      payload: event.payload !== undefined ? event.payload : null,
    });

    if (this._strictValidation) {
      const validation = validateDomainEvent(normalized);
      if (!validation.ok) {
        const msg = validation.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
        throw new Error(`Invalid DomainEvent: ${msg}`);
      }
    }

    const topicSet = this._topics.get(normalized.type);
    const topicListeners = topicSet ? Array.from(topicSet) : [];
    const wildcardListeners = this._wildcards.size > 0 ? Array.from(this._wildcards) : [];

    for (const record of topicListeners) {
      if (!record.active) continue;
      try {
        record.listener(normalized);
      } catch (err) {
        this._onError(err, {
          eventType: normalized.type,
          owner: record.owner,
          subscriptionId: record.subscriptionId,
        });
      }
    }

    for (const record of wildcardListeners) {
      if (!record.active) continue;
      try {
        record.listener(normalized);
      } catch (err) {
        this._onError(err, {
          eventType: normalized.type,
          owner: record.owner,
          subscriptionId: record.subscriptionId,
        });
      }
    }

    return normalized;
  }

  /**
   * Alias for publish(event).
   *
   * @param {object} event
   * @returns {Readonly<object> | null}
   */
  emit(event) {
    return this.publish(event);
  }

  /**
   * Publish an ordered batch of committed domain events.
   *
   * @param {readonly object[]} events
   * @returns {Array<Readonly<object>>}
   */
  publishBatch(events) {
    if (this._disposed || !Array.isArray(events) || events.length === 0) {
      return [];
    }
    const emitted = [];
    for (const event of events) {
      const result = this.publish(event);
      if (result) emitted.push(result);
    }
    return emitted;
  }

  /**
   * Returns the highest observed or assigned event sequence number.
   *
   * @returns {number}
   */
  getLastSequence() {
    return this._lastSequence;
  }

  /**
   * Returns active subscriber count for a specific eventType, '*' for wildcards,
   * or total active subscribers across all channels when omitted.
   *
   * @param {string} [eventType]
   * @returns {number}
   */
  getSubscriberCount(eventType) {
    if (eventType === undefined) {
      return this._activeRecords.size;
    }
    if (eventType === '*') {
      return this._wildcards.size;
    }
    const set = this._topics.get(eventType);
    return set ? set.size : 0;
  }

  /**
   * Returns active subscriber count for a given owner tag.
   *
   * @param {string} owner
   * @returns {number}
   */
  getOwnerSubscriberCount(owner) {
    let count = 0;
    for (const record of this._activeRecords) {
      if (record.owner === owner) count += 1;
    }
    return count;
  }

  /**
   * Removes all active subscribers without permanently disposing the bus.
   */
  clear() {
    for (const record of Array.from(this._activeRecords)) {
      record.active = false;
    }
    this._topics.clear();
    this._wildcards.clear();
    this._activeRecords.clear();
  }

  /**
   * Clears all active subscribers and permanently marks this EventBus disposed.
   */
  dispose() {
    this.clear();
    this._disposed = true;
  }
}

export function createEventBus(options = {}) {
  return new EventBus(options);
}
