/**
 * @file src/time/PauseReasonStack.js
 * Owner-scoped, idempotent pause token stack preventing premature world unpausing
 * across nested modals, dialogues, manual pauses, combat freezes, and window blur.
 *
 * Contract invariants (src/contracts/Time.d.ts):
 * - Every acquirePause() returns a unique PauseToken whose release() is idempotent.
 * - Closing an overlay releases ONLY its own token; world remains paused until active count === 0.
 * - Pause tokens are strictly runtime-only and are never persisted into save snapshots.
 */

export const VALID_PAUSE_REASONS = Object.freeze([
  'modal',
  'dialogue',
  'manual_pause',
  'window_blur',
  'loading',
  'cutscene',
  'save_transaction',
  'combat_freeze',
  'system',
]);

const VALID_PAUSE_REASON_SET = new Set(VALID_PAUSE_REASONS);

/**
 * Friendly overlay aliases mapped to canonical PauseReason values when callers pass
 * a UI surface identifier (e.g. 'inventory' or 'settings') as the pause reason.
 */
const OVERLAY_REASON_ALIASES = new Map([
  ['inventory', 'modal'],
  ['settings', 'modal'],
  ['equipment', 'modal'],
  ['wardrobe', 'modal'],
  ['shop', 'modal'],
  ['trade', 'modal'],
  ['auction', 'modal'],
  ['map', 'modal'],
  ['journal', 'modal'],
  ['quest_log', 'modal'],
  ['character', 'modal'],
  ['confirm', 'modal'],
  ['escape_menu', 'manual_pause'],
  ['pause_menu', 'manual_pause'],
  ['combat', 'combat_freeze'],
  ['blur', 'window_blur'],
]);

/**
 * Normalizes (rawReason, rawOwner) into a canonical { reason, owner } pair conforming
 * to PauseReason in src/contracts/Time.d.ts.
 */
export function normalizePauseReasonAndOwner(rawReason, rawOwner) {
  if (typeof rawReason !== 'string' || rawReason.trim().length === 0) {
    throw new TypeError(`Pause reason must be a non-empty string, received ${String(rawReason)}`);
  }
  const trimmedReason = rawReason.trim();
  let canonicalReason = null;

  if (VALID_PAUSE_REASON_SET.has(trimmedReason)) {
    canonicalReason = trimmedReason;
  } else if (OVERLAY_REASON_ALIASES.has(trimmedReason.toLowerCase())) {
    canonicalReason = OVERLAY_REASON_ALIASES.get(trimmedReason.toLowerCase());
  } else {
    throw new RangeError(
      `Unsupported PauseReason "${trimmedReason}". Expected one of: ${VALID_PAUSE_REASONS.join(', ')}`
    );
  }

  const canonicalOwner =
    typeof rawOwner === 'string' && rawOwner.trim().length > 0
      ? rawOwner.trim()
      : trimmedReason;

  return {
    reason: canonicalReason,
    owner: canonicalOwner,
  };
}

export class PauseReasonStack {
  constructor(options = {}) {
    this._nowMs = typeof options.nowMs === 'function' ? options.nowMs : () => Date.now();
    this._activeBySymbol = new Map();
    this._symbolByTokenId = new Map();
    this._nextSeq = 1;
  }

  get size() {
    return this._activeBySymbol.size;
  }

  isPaused() {
    return this._activeBySymbol.size > 0;
  }

  /**
   * Acquires an owned, idempotent PauseToken.
   */
  acquire(rawReason, rawOwner) {
    const { reason, owner } = normalizePauseReasonAndOwner(rawReason, rawOwner);
    const tokenId = `pause_token_${this._nextSeq}`;
    this._nextSeq += 1;

    const sym = Symbol(tokenId);
    const acquiredAtMs = Number(this._nowMs()) || 0;
    const record = {
      symbol: sym,
      tokenId,
      reason,
      owner,
      acquiredAtMs,
      released: false,
    };

    this._activeBySymbol.set(sym, record);
    this._symbolByTokenId.set(tokenId, sym);

    const releaseSelf = () => {
      this._releaseBySymbol(sym);
    };

    const token = {};
    Object.defineProperties(token, {
      tokenId: { value: tokenId, enumerable: true, writable: false, configurable: false },
      reason: { value: reason, enumerable: true, writable: false, configurable: false },
      owner: { value: owner, enumerable: true, writable: false, configurable: false },
      acquiredAtMs: { value: acquiredAtMs, enumerable: true, writable: false, configurable: false },
      released: {
        get: () => record.released,
        enumerable: true,
        configurable: false,
      },
      release: {
        value: releaseSelf,
        enumerable: true,
        writable: false,
        configurable: false,
      },
    });

    return Object.freeze(token);
  }

  _releaseBySymbol(sym) {
    const record = this._activeBySymbol.get(sym);
    if (!record || record.released) {
      return false;
    }
    record.released = true;
    this._activeBySymbol.delete(sym);
    this._symbolByTokenId.delete(record.tokenId);
    return true;
  }

  /**
   * Releases a specific PauseToken object or tokenId string.
   * Returns true on first release of an active token, false if already released or unknown.
   */
  release(tokenOrId) {
    if (!tokenOrId) return false;
    const tokenId =
      typeof tokenOrId === 'string'
        ? tokenOrId.trim()
        : typeof tokenOrId === 'object' && typeof tokenOrId.tokenId === 'string'
          ? tokenOrId.tokenId
          : '';
    if (!tokenId) return false;

    const sym = this._symbolByTokenId.get(tokenId);
    if (!sym) return false;
    return this._releaseBySymbol(sym);
  }

  /**
   * Releases all currently active tokens owned by `owner`.
   * Returns the count of tokens transitioned to released.
   */
  releaseAllForOwner(owner) {
    if (typeof owner !== 'string' || owner.trim().length === 0) {
      return 0;
    }
    const targetOwner = owner.trim();
    const toRelease = [];
    for (const [sym, record] of this._activeBySymbol.entries()) {
      if (record.owner === targetOwner) {
        toRelease.push(sym);
      }
    }
    let releasedCount = 0;
    for (let i = 0; i < toRelease.length; i += 1) {
      if (this._releaseBySymbol(toRelease[i])) {
        releasedCount += 1;
      }
    }
    return releasedCount;
  }

  /**
   * Releases all active tokens (used during session teardown or state restore).
   */
  clear() {
    const symbols = [...this._activeBySymbol.keys()];
    let releasedCount = 0;
    for (let i = 0; i < symbols.length; i += 1) {
      if (this._releaseBySymbol(symbols[i])) {
        releasedCount += 1;
      }
    }
    return releasedCount;
  }

  /**
   * Returns currently active PauseReason list in acquisition order.
   */
  getActivePauseReasons() {
    const reasons = [];
    for (const record of this._activeBySymbol.values()) {
      reasons.push(record.reason);
    }
    return Object.freeze(reasons);
  }

  /**
   * Returns deduplicated currently active PauseReason values in first-acquired order.
   */
  getUniqueActivePauseReasons() {
    const seen = new Set();
    const reasons = [];
    for (const record of this._activeBySymbol.values()) {
      if (!seen.has(record.reason)) {
        seen.add(record.reason);
        reasons.push(record.reason);
      }
    }
    return Object.freeze(reasons);
  }

  /**
   * Diagnostic snapshot of active tokens (not for save persistence).
   */
  getActiveTokensSnapshot() {
    const out = [];
    for (const record of this._activeBySymbol.values()) {
      out.push(
        Object.freeze({
          tokenId: record.tokenId,
          reason: record.reason,
          owner: record.owner,
          acquiredAtMs: record.acquiredAtMs,
        })
      );
    }
    return Object.freeze(out);
  }

  /**
   * Ensures accidental JSON.stringify never persists runtime pause tokens.
   */
  toJSON() {
    return undefined;
  }
}
