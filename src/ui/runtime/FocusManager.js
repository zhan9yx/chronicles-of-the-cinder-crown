/**
 * @file src/ui/runtime/FocusManager.js
 * Deterministic modal focus stack, Tab/gamepad focus trap, and trigger restoration
 * manager (contractVersion = 1).
 *
 * Guarantees:
 * - Zero global window/document keydown listeners.
 * - Saves the exact trigger element before opening each modal layer and restores
 *   focus LIFO when that layer closes (when restoreFocus !== false).
 * - Focus cycling is strictly trapped inside the topmost non-inert modal container.
 */

import { resolveDocument } from './HeadlessDom.js';

export const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

function isElementFocusable(el) {
  if (!el || el.nodeType !== 1) return false;
  if (el.disabled === true || el.hasAttribute?.('disabled')) return false;
  if (el.hidden === true || el.hasAttribute?.('hidden')) return false;
  if (el.getAttribute?.('aria-hidden') === 'true') return false;

  let curr = el;
  while (curr && curr.nodeType === 1) {
    if (curr.inert === true || curr.hasAttribute?.('inert')) return false;
    if (curr.hidden === true || curr.hasAttribute?.('hidden')) return false;
    curr = curr.parentElement;
  }

  const explicitTab = el.getAttribute?.('tabindex');
  if (explicitTab !== null && explicitTab !== undefined) {
    const parsed = Number.parseInt(explicitTab, 10);
    if (!Number.isNaN(parsed) && parsed < 0) return false;
  }
  return true;
}

function isElementConnected(el, doc) {
  if (!el || typeof el !== 'object') return false;
  if (typeof el.isConnected === 'boolean') return el.isConnected;
  let curr = el;
  while (curr) {
    if (curr === doc?.body || curr === doc?.documentElement) return true;
    curr = curr.parentNode;
  }
  return false;
}

export class FocusManager {
  /**
   * @param {object} [options]
   * @param {Document} [options.documentRef]
   */
  constructor(options = {}) {
    this._doc = resolveDocument(options.documentRef);
    /**
     * @type {Array<{
     *   modalId: string,
     *   container: Element,
     *   triggerElement: Element | null,
     *   restoreFocus: boolean,
     *   initialFocusSelector: string | null
     * }>}
     */
    this._frames = [];
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  getStackDepth() {
    return this._frames.length;
  }

  getActiveModalId() {
    if (this._frames.length === 0) return null;
    return this._frames[this._frames.length - 1].modalId;
  }

  getFocusedElement() {
    return this._doc?.activeElement || null;
  }

  /**
   * Lists all currently tabbable/focusable descendants inside `container`.
   *
   * @param {Element} container
   * @returns {Element[]}
   */
  getFocusableElements(container) {
    if (!container || typeof container.querySelectorAll !== 'function') {
      return [];
    }
    const raw = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
    return raw.filter(isElementFocusable);
  }

  /**
   * Captures current active focus as the return target for `modalId`, pushes a new
   * focus-trap frame, and moves initial focus inside `container`.
   *
   * @param {object} params
   * @param {string} params.modalId
   * @param {Element} params.container
   * @param {boolean} [params.restoreFocus=true]
   * @param {string} [params.initialFocusSelector]
   * @param {Element | null} [params.triggerElement]
   * @returns {Element | null} The newly focused element inside the modal.
   */
  capture({
    modalId,
    container,
    restoreFocus = true,
    initialFocusSelector = null,
    triggerElement = null
  }) {
    if (this._disposed || !modalId || !container) return null;

    // Remove existing frame for same modalId if replaced
    const existingIdx = this._frames.findIndex((f) => f.modalId === modalId);
    let savedTrigger =
      triggerElement ||
      (this._doc.activeElement && this._doc.activeElement !== this._doc.body
        ? this._doc.activeElement
        : null);

    if (existingIdx >= 0) {
      savedTrigger = savedTrigger || this._frames[existingIdx].triggerElement;
      this._frames.splice(existingIdx, 1);
    }

    const frame = {
      modalId: String(modalId),
      container,
      triggerElement: savedTrigger,
      restoreFocus: restoreFocus !== false,
      initialFocusSelector:
        typeof initialFocusSelector === 'string' && initialFocusSelector.trim()
          ? initialFocusSelector.trim()
          : null
    };
    this._frames.push(frame);

    return this.focusInitial(frame.modalId);
  }

  /**
   * Moves focus to the preferred or first focusable control inside the specified (or topmost) modal.
   *
   * @param {string} [modalId]
   * @returns {Element | null}
   */
  focusInitial(modalId) {
    if (this._disposed || this._frames.length === 0) return null;
    const frame = modalId
      ? this._frames.find((f) => f.modalId === modalId)
      : this._frames[this._frames.length - 1];
    if (!frame || !frame.container) return null;

    let target = null;
    if (frame.initialFocusSelector && typeof frame.container.querySelector === 'function') {
      const candidate = frame.container.querySelector(frame.initialFocusSelector);
      if (isElementFocusable(candidate)) {
        target = candidate;
      }
    }

    if (!target) {
      const focusables = this.getFocusableElements(frame.container);
      if (focusables.length > 0) {
        target = focusables[0];
      }
    }

    if (!target) {
      if (frame.container.getAttribute?.('tabindex') === null) {
        frame.container.setAttribute?.('tabindex', '-1');
      }
      target = frame.container;
    }

    if (typeof target?.focus === 'function') {
      target.focus();
    }
    return target;
  }

  /**
   * Cycles focus forward (+1 / Tab) or backward (-1 / Shift+Tab) strictly inside
   * the topmost active modal frame so Tab never escapes to underlying layers.
   *
   * @param {1 | -1 | 'next' | 'prev'} [direction=1]
   * @returns {Element | null}
   */
  cycleFocus(direction = 1) {
    if (this._disposed || this._frames.length === 0) return null;
    const top = this._frames[this._frames.length - 1];
    const focusables = this.getFocusableElements(top.container);
    if (focusables.length === 0) {
      if (typeof top.container?.focus === 'function') {
        top.container.focus();
      }
      return top.container;
    }

    const step = direction === -1 || direction === 'prev' ? -1 : 1;
    const current = this._doc.activeElement;
    const currentIdx = focusables.indexOf(current);
    let nextIdx;
    if (currentIdx === -1) {
      nextIdx = step > 0 ? 0 : focusables.length - 1;
    } else {
      nextIdx = (currentIdx + step + focusables.length) % focusables.length;
    }

    const nextEl = focusables[nextIdx];
    if (typeof nextEl?.focus === 'function') {
      nextEl.focus();
    }
    return nextEl;
  }

  /**
   * Handles a container-scoped Tab key event to keep focus trapped within the active modal.
   *
   * @param {KeyboardEvent | { key?: string, shiftKey?: boolean, preventDefault?: () => void }} evt
   * @returns {boolean}
   */
  trapTabEvent(evt) {
    if (this._disposed || this._frames.length === 0) return false;
    if (!evt || evt.key !== 'Tab') return false;
    if (typeof evt.preventDefault === 'function') {
      evt.preventDefault();
    }
    this.cycleFocus(evt.shiftKey ? -1 : 1);
    return true;
  }

  /**
   * Restores focus to the saved trigger element for `modalId` (or topmost frame if omitted)
   * and removes its frame from the stack.
   *
   * @param {string} [modalId]
   * @param {object} [options]
   * @param {boolean} [options.skipFocusRestore=false]
   * @returns {Element | null}
   */
  restore(modalId, options = {}) {
    if (this._frames.length === 0) return null;

    let idx = this._frames.length - 1;
    if (typeof modalId === 'string' && modalId.trim()) {
      idx = this._frames.findIndex((f) => f.modalId === modalId);
      if (idx === -1) return null;
    }

    const wasTopmost = idx === this._frames.length - 1;
    const [removed] = this._frames.splice(idx, 1);

    if (!wasTopmost || options.skipFocusRestore === true || !removed.restoreFocus) {
      return null;
    }

    const candidate = removed.triggerElement;
    if (
      candidate &&
      isElementConnected(candidate, this._doc) &&
      typeof candidate.focus === 'function' &&
      !candidate.disabled &&
      !candidate.hidden
    ) {
      candidate.focus();
      if (this._doc.activeElement === candidate) {
        return candidate;
      }
    }

    // Fallback: if another modal remains open underneath, focus its first control
    if (this._frames.length > 0) {
      return this.focusInitial(this._frames[this._frames.length - 1].modalId);
    }

    return null;
  }

  dispose() {
    this._disposed = true;
    this._frames.length = 0;
  }
}

export function createFocusManager(options = {}) {
  return new FocusManager(options);
}

export default FocusManager;
