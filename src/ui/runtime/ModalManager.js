/**
 * @file src/ui/runtime/ModalManager.js
 * Authoritative single-Portal modal stack manager implementing ModalManagerContract
 * from src/contracts/UI.d.ts (contractVersion = 1).
 *
 * Architectural guarantees:
 * - All modal/confirm/popover overlays mount inside one root Portal (#v19-ui-modal-portal)
 *   with monotonically increasing z-index strictly bounded within [400, 599].
 * - Zero hardcoded high z-index overrides, zero glass-haze CSS filters, and zero private
 *   window/document keydown listeners.
 * - Automatic lifecycle coupling with WorldClock (per-layer PauseToken) and InputRouter
 *   (per-layer InputContextStack token).
 * - Multi-layer nesting (e.g. dialogue -> trade_preview -> confirm_dialog): Escape
 *   closes strictly ONE topmost layer, unlocks the underlying layer from inert, keeps
 *   world paused until the final pausing layer closes, and restores trigger focus via
 *   FocusManager.restore().
 */

import { validateTextHygiene } from '../../contracts/validators.js';
import { resolveDocument } from './HeadlessDom.js';
import { FocusManager } from './FocusManager.js';

export const MODAL_Z_INDEX_MIN = 400;
export const MODAL_Z_INDEX_CONFIRM_BASE = 500;
export const MODAL_Z_INDEX_MAX = 599;

export const INPUT_CONTEXT_PRIORITY_DIALOGUE = 900;
export const INPUT_CONTEXT_PRIORITY_MODAL = 1000;

const VALID_LAYERS = new Set(['modal', 'confirm', 'popover']);
const VALID_CLOSE_REASONS = new Set([
  'confirmed',
  'cancelled',
  'escape',
  'owner_disposed',
  'replaced'
]);

const CANCEL_ACTION_IDS = new Set([
  'ui_cancel',
  'cancel',
  'escape',
  'Escape',
  'modal_close',
  'nav_back'
]);

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function normalizeCloseReason(reason, fallback = 'cancelled') {
  return VALID_CLOSE_REASONS.has(reason) ? reason : fallback;
}

export class ModalManager {
  /**
   * @param {object} [options]
   * @param {Document} [options.documentRef]
   * @param {Element} [options.portalParent]
   * @param {Element | null} [options.worldRoot=null]
   * @param {import('../../contracts/Time.js').WorldClock | null} [options.worldClock=null]
   * @param {import('../../contracts/Input.js').InputContextStack | null} [options.inputRouter=null]
   * @param {FocusManager | null} [options.focusManager=null]
   * @param {string} [options.portalId='v19-ui-modal-portal']
   */
  constructor(options = {}) {
    this._doc = resolveDocument(options.documentRef);
    this._portalParent = options.portalParent || this._doc.body;
    this._worldRoot = options.worldRoot || null;
    this._worldClock = options.worldClock || options.clock || null;
    this._inputRouter = options.inputRouter || options.inputContextStack || null;
    this._ownsFocusManager = !(options.focusManager instanceof FocusManager);
    this._focusManager =
      options.focusManager instanceof FocusManager
        ? options.focusManager
        : new FocusManager({ documentRef: this._doc });

    this._portalId = isNonEmptyString(options.portalId)
      ? options.portalId.trim()
      : 'v19-ui-modal-portal';
    this._portalRoot = null;

    /**
     * @type {Array<object>}
     */
    this._stack = [];
    this._disposed = false;

    this._ensurePortalRoot();
  }

  get disposed() {
    return this._disposed;
  }

  get focusManager() {
    return this._focusManager;
  }

  setWorldClock(worldClock) {
    this._worldClock = worldClock || null;
  }

  setInputRouter(inputRouter) {
    this._inputRouter = inputRouter || null;
  }

  setWorldRoot(worldRoot) {
    this._worldRoot = worldRoot || null;
    this._syncInertAndLayerStates();
  }

  getPortalRoot() {
    return this._ensurePortalRoot();
  }

  _ensurePortalRoot() {
    if (this._portalRoot) return this._portalRoot;
    const existing = this._doc.getElementById?.(this._portalId) || null;
    if (existing) {
      this._portalRoot = existing;
      return existing;
    }
    const portal = this._doc.createElement('div');
    portal.id = this._portalId;
    portal.className = 'v19-ui-modal-portal';
    portal.setAttribute('data-ui-portal', 'modals');
    if (this._portalParent && typeof this._portalParent.appendChild === 'function') {
      this._portalParent.appendChild(portal);
    }
    this._portalRoot = portal;
    return portal;
  }

  _allocateZIndex(layer) {
    const baseZ = layer === 'confirm' ? MODAL_Z_INDEX_CONFIRM_BASE : MODAL_Z_INDEX_MIN;
    if (this._stack.length === 0) {
      return baseZ;
    }
    const prevTopZ = this._stack[this._stack.length - 1].zIndex;
    if (prevTopZ >= MODAL_Z_INDEX_MAX) {
      throw new RangeError(
        `ModalManager z-index ceiling (${MODAL_Z_INDEX_MAX}) exceeded with ${this._stack.length} open layers`
      );
    }
    const step = prevTopZ + 2 <= MODAL_Z_INDEX_MAX ? 2 : 1;
    return Math.min(MODAL_Z_INDEX_MAX, Math.max(baseZ, prevTopZ + step));
  }

  _syncInertAndLayerStates() {
    const topIndex = this._stack.length - 1;
    let anyBlockingWorld = false;

    for (let i = 0; i < this._stack.length; i += 1) {
      const entry = this._stack[i];
      const isTop = i === topIndex;
      if (entry.blockWorldInput) {
        anyBlockingWorld = true;
      }

      const wrapper = entry.wrapper;
      if (wrapper) {
        wrapper.inert = !isTop;
        if (!isTop) {
          wrapper.setAttribute('inert', '');
          wrapper.setAttribute('aria-hidden', 'true');
          wrapper.setAttribute('data-modal-active', 'false');
          wrapper.style.pointerEvents = 'none';
        } else {
          wrapper.removeAttribute('inert');
          wrapper.setAttribute('aria-hidden', 'false');
          wrapper.setAttribute('data-modal-active', 'true');
          wrapper.style.pointerEvents = 'auto';
        }
      }
      entry.inert = !isTop;
    }

    if (this._worldRoot) {
      this._worldRoot.inert = anyBlockingWorld;
      if (anyBlockingWorld) {
        this._worldRoot.setAttribute?.('inert', '');
        this._worldRoot.setAttribute?.('aria-hidden', 'true');
      } else {
        this._worldRoot.removeAttribute?.('inert');
        this._worldRoot.removeAttribute?.('aria-hidden');
      }
    }
  }

  _acquirePauseTokenForSpec(id, owner, spec) {
    if (!this._worldClock || typeof this._worldClock.acquirePause !== 'function') {
      return null;
    }
    const isDialogue =
      spec.pauseReason === 'dialogue' ||
      spec.inputContext === 'dialogue' ||
      id.toLowerCase().includes('dialogue');
    const reason = isDialogue ? 'dialogue' : 'modal';
    const tokenOwner = `${owner}:${id}`;
    return this._worldClock.acquirePause(reason, tokenOwner);
  }

  _releaseEntryPauseToken(entry) {
    if (!entry.pauseToken) return;
    const tok = entry.pauseToken;
    entry.pauseToken = null;
    if (typeof tok.release === 'function') {
      tok.release();
    } else if (this._worldClock && typeof this._worldClock.releasePause === 'function') {
      this._worldClock.releasePause(tok);
    }
  }

  _pushInputContextForEntry(entry, spec) {
    if (!this._inputRouter || typeof this._inputRouter.push !== 'function') {
      return null;
    }
    if (spec.pushInputContext === false) {
      return null;
    }
    const isDialogue =
      spec.inputContext === 'dialogue' || entry.id.toLowerCase().includes('dialogue');
    const contextKind = isDialogue ? 'dialogue' : 'modal';
    const basePriority =
      contextKind === 'dialogue' ? INPUT_CONTEXT_PRIORITY_DIALOGUE : INPUT_CONTEXT_PRIORITY_MODAL;
    // Add stack offset so nested layers always take input precedence over lower layers
    const priority = basePriority + this._stack.length;

    const contextObj = {
      id: `${contextKind}:${entry.id}`,
      kind: contextKind,
      priority,
      blocking: entry.blockWorldInput,
      owner: entry.owner,
      handle: (action) => this._handleRoutedActionForModal(entry.id, action)
    };

    const token = this._inputRouter.push(contextObj);
    return token || {
      tokenId: contextObj.id,
      contextId: contextObj.id,
      priority,
      released: false,
      release: () => {
        if (typeof this._inputRouter?.pop === 'function') {
          this._inputRouter.pop(contextObj.id);
        }
      }
    };
  }

  _releaseEntryInputToken(entry) {
    if (!entry.inputToken) return;
    const tok = entry.inputToken;
    entry.inputToken = null;
    if (typeof tok.release === 'function') {
      tok.release();
    } else if (this._inputRouter && typeof this._inputRouter.pop === 'function') {
      this._inputRouter.pop(tok);
    }
  }

  _handleRoutedActionForModal(modalId, action) {
    const top = this.getTopModalEntry();
    if (!top || top.id !== modalId) {
      return false;
    }
    if (!action || typeof action !== 'object') {
      return Boolean(top.blockWorldInput);
    }

    const phase = action.phase || 'pressed';
    const actId = String(action.id || action.key || '');

    if (phase === 'pressed') {
      if (CANCEL_ACTION_IDS.has(actId)) {
        return this.closeTopOnEscape();
      }
      if (actId === 'ui_focus_next' || (actId === 'Tab' && !action.shiftKey)) {
        this._focusManager.cycleFocus(1);
        return true;
      }
      if (actId === 'ui_focus_prev' || (actId === 'Tab' && action.shiftKey)) {
        this._focusManager.cycleFocus(-1);
        return true;
      }
    }

    if (typeof top.onAction === 'function') {
      const handled = Boolean(top.onAction(action));
      if (handled) return true;
    }

    return Boolean(top.blockWorldInput);
  }

  /**
   * Opens a modal layer synchronously in the shared Portal and returns a dual
   * Promise<ModalCloseResult> & ModalHandle object.
   *
   * @param {object} spec
   * @returns {Promise<import('../../contracts/UI.js').ModalCloseResult> & object}
   */
  open(spec) {
    if (this._disposed) {
      throw new Error('Cannot open modal on a disposed ModalManager');
    }
    if (!spec || typeof spec !== 'object' || !isNonEmptyString(spec.id)) {
      throw new TypeError('ModalManager.open requires a spec object with a non-empty string id');
    }

    const id = spec.id.trim();
    const owner = isNonEmptyString(spec.owner) ? spec.owner.trim() : 'ui';
    const layer = VALID_LAYERS.has(spec.layer) ? spec.layer : 'modal';
    const pauseWorld = Boolean(spec.pauseWorld ?? spec.pausesWorld ?? false);
    const blockWorldInput = spec.blockWorldInput !== undefined ? Boolean(spec.blockWorldInput) : true;
    const closeOnEscape = spec.closeOnEscape !== undefined ? Boolean(spec.closeOnEscape) : true;
    const restoreFocus = spec.restoreFocus !== undefined ? Boolean(spec.restoreFocus) : true;
    const ariaLabel = isNonEmptyString(spec.ariaLabel) ? spec.ariaLabel.trim() : id;

    const hygiene = validateTextHygiene(ariaLabel, `modal.${id}.ariaLabel`);
    if (!hygiene.ok) {
      throw new Error(`Modal "${id}" ariaLabel failed text hygiene: ${hygiene.errors[0].message}`);
    }

    // Capture trigger element BEFORE any replacement or DOM change
    const triggerElement =
      spec.triggerElement ||
      (this._doc.activeElement && this._doc.activeElement !== this._doc.body
        ? this._doc.activeElement
        : null);

    // Acquire new pause token BEFORE closing replaced modal (prevents momentary unpause!)
    const pauseToken = pauseWorld ? this._acquirePauseTokenForSpec(id, owner, spec) : null;

    if (this.isOpen(id)) {
      this._closeInternal(id, 'replaced', undefined, { skipFocusRestore: true });
    }

    const zIndex = this._allocateZIndex(layer);
    const portal = this._ensurePortalRoot();

    const wrapper = this._doc.createElement('div');
    wrapper.className = `v19-modal-layer v19-modal-layer--${layer}`;
    wrapper.setAttribute('data-modal-id', id);
    wrapper.setAttribute('data-modal-owner', owner);
    wrapper.setAttribute('data-modal-layer', layer);
    wrapper.setAttribute('role', layer === 'popover' ? 'region' : 'dialog');
    if (layer !== 'popover') {
      wrapper.setAttribute('aria-modal', 'true');
    }
    wrapper.setAttribute('aria-label', ariaLabel);
    wrapper.style.zIndex = String(zIndex);

    // Prevent wheel zoom and pointerup click-to-move leaking into the 3D world canvas
    if (blockWorldInput) {
      const stopWorldLeak = (evt) => {
        if (typeof evt?.stopPropagation === 'function') {
          evt.stopPropagation();
        }
      };
      wrapper.addEventListener('wheel', stopWorldLeak);
      wrapper.addEventListener('pointerdown', stopWorldLeak);
      wrapper.addEventListener('pointerup', stopWorldLeak);
      wrapper.addEventListener('mouseup', stopWorldLeak);
    }

    // Container-scoped Tab trap (zero global window/document keydown listeners!)
    wrapper.addEventListener('keydown', (evt) => {
      if (evt?.key === 'Tab') {
        this._focusManager.trapTabEvent(evt);
        if (typeof evt.stopPropagation === 'function') evt.stopPropagation();
      }
    });

    const contentElement = spec.element || spec.content || null;
    const preserveContentOnClose = Boolean(contentElement && spec.preserveElement !== false);
    const originalParent = preserveContentOnClose ? contentElement.parentNode : null;

    if (contentElement && typeof wrapper.appendChild === 'function') {
      if (contentElement.hidden === true) {
        contentElement.hidden = false;
      }
      wrapper.appendChild(contentElement);
    }

    let resolveClose;
    const closePromise = new Promise((resolve) => {
      resolveClose = resolve;
    });

    const entry = {
      id,
      owner,
      layer,
      zIndex,
      pauseWorld,
      blockWorldInput,
      closeOnEscape,
      restoreFocus,
      ariaLabel,
      wrapper,
      contentElement,
      preserveContentOnClose,
      originalParent,
      pauseToken,
      inputToken: null,
      inert: false,
      closed: false,
      onClose: typeof spec.onClose === 'function' ? spec.onClose : null,
      onEscape: typeof spec.onEscape === 'function' ? spec.onEscape : null,
      onAction: typeof spec.onAction === 'function' ? spec.onAction : null,
      resolveClose,
      closePromise
    };

    if (typeof spec.render === 'function') {
      spec.render(wrapper, {
        id,
        modalId: id,
        zIndex,
        close: (reason = 'cancelled', value = undefined) => this.close(id, reason, value)
      });
    }

    portal.appendChild(wrapper);
    this._stack.push(entry);
    entry.inputToken = this._pushInputContextForEntry(entry, spec);

    // Lock all underlying modal layers as inert BEFORE focusing the new top layer
    this._syncInertAndLayerStates();

    this._focusManager.capture({
      modalId: id,
      container: wrapper,
      restoreFocus,
      initialFocusSelector: spec.initialFocusSelector || null,
      triggerElement
    });

    // Attach synchronous ModalHandle properties onto closePromise so BOTH
    // `const res = await modalManager.open(spec)` AND `const handle = modalManager.open(spec)` work!
    Object.defineProperties(closePromise, {
      id: { value: id, enumerable: true },
      modalId: { value: id, enumerable: true },
      owner: { value: owner, enumerable: true },
      layer: { value: layer, enumerable: true },
      zIndex: { value: zIndex, enumerable: true },
      element: { value: wrapper, enumerable: true },
      pauseToken: { get: () => entry.pauseToken, enumerable: true },
      inputToken: { get: () => entry.inputToken, enumerable: true },
      isOpen: { value: () => !entry.closed, enumerable: true },
      close: {
        value: (reason = 'cancelled', value = undefined) => this.close(id, reason, value),
        enumerable: true
      },
      whenClosed: { value: closePromise, enumerable: true }
    });

    return closePromise;
  }

  /**
   * Closes a specific modal by ID, or closes the topmost modal if `modalId` is omitted.
   *
   * @param {string} [modalId]
   * @param {import('../../contracts/UI.js').ModalCloseResult['reason']} [reason='cancelled']
   * @param {unknown} [value]
   * @returns {boolean}
   */
  close(modalId, reason = 'cancelled', value = undefined) {
    if (this._stack.length === 0) return false;
    if (modalId === undefined || modalId === null) {
      return this.closeTopmost(reason, value);
    }
    return this._closeInternal(String(modalId), reason, value);
  }

  /**
   * Closes strictly the single topmost open modal layer.
   *
   * @param {import('../../contracts/UI.js').ModalCloseResult['reason']} [reason='cancelled']
   * @param {unknown} [value]
   * @returns {boolean}
   */
  closeTopmost(reason = 'cancelled', value = undefined) {
    if (this._stack.length === 0) return false;
    const top = this._stack[this._stack.length - 1];
    return this._closeInternal(top.id, reason, value);
  }

  /**
   * Routed Escape / Cancel handler: inspects ONLY the topmost modal layer and closes
   * at most 1 layer (or delegates to its sub-drawer onEscape hook).
   *
   * @returns {boolean} True if Escape was consumed by an open modal layer.
   */
  closeTopOnEscape() {
    if (this._stack.length === 0) return false;
    const top = this._stack[this._stack.length - 1];

    if (typeof top.onEscape === 'function') {
      const intercepted = Boolean(top.onEscape());
      if (intercepted) return true;
    }

    if (!top.closeOnEscape) {
      // Blocking non-escapable confirm dialog consumes Escape without leaking to lower layers!
      return true;
    }

    return this._closeInternal(top.id, 'escape', undefined);
  }

  /**
   * Alias for routed cancel/Escape input actions.
   */
  handleCancelAction() {
    return this.closeTopOnEscape();
  }

  /**
   * Dispatches a semantic GameAction (from InputRouter) directly to the topmost modal.
   *
   * @param {import('../../contracts/Input.js').GameAction | object} action
   * @returns {boolean}
   */
  dispatchAction(action) {
    const top = this.getTopModalEntry();
    if (!top) return false;
    return this._handleRoutedActionForModal(top.id, action);
  }

  /**
   * Closes all open modals in strict LIFO (top-to-bottom) order.
   *
   * @param {import('../../contracts/UI.js').ModalCloseResult['reason']} [reason='cancelled']
   * @returns {number} Count of modals closed.
   */
  closeAll(reason = 'cancelled') {
    let closedCount = 0;
    while (this._stack.length > 0) {
      const top = this._stack[this._stack.length - 1];
      if (this._closeInternal(top.id, reason, undefined)) {
        closedCount += 1;
      } else {
        break;
      }
    }
    return closedCount;
  }

  _closeInternal(modalId, rawReason, value, options = {}) {
    const idx = this._stack.findIndex((e) => e.id === modalId);
    if (idx === -1) return false;

    const [entry] = this._stack.splice(idx, 1);
    if (entry.closed) return false;
    entry.closed = true;

    const reason = normalizeCloseReason(rawReason, 'cancelled');

    // 1. Detach content element if preserved, and remove modal wrapper from Portal
    if (entry.preserveContentOnClose && entry.contentElement) {
      entry.contentElement.remove?.();
      if (
        entry.originalParent &&
        entry.originalParent !== entry.wrapper &&
        typeof entry.originalParent.appendChild === 'function'
      ) {
        entry.originalParent.appendChild(entry.contentElement);
      }
    }
    entry.wrapper?.remove?.();

    // 2. Release ONLY this layer's InputContextToken and WorldClock PauseToken
    this._releaseEntryInputToken(entry);
    this._releaseEntryPauseToken(entry);

    // 3. Unlock the new topmost layer from inert BEFORE restoring focus into it!
    this._syncInertAndLayerStates();

    // 4. Restore focus to the exact trigger element that opened this layer
    this._focusManager.restore(entry.id, {
      skipFocusRestore: Boolean(options.skipFocusRestore)
    });

    const closeResult = Object.freeze({
      modalId: entry.id,
      reason,
      ...(value !== undefined ? { value } : {})
    });

    if (entry.onClose) {
      entry.onClose(closeResult);
    }
    entry.resolveClose(closeResult);

    return true;
  }

  getTopModalEntry() {
    return this._stack.length > 0 ? this._stack[this._stack.length - 1] : null;
  }

  getTopModal() {
    const top = this.getTopModalEntry();
    return top ? this._serializeEntry(top) : null;
  }

  _serializeEntry(entry) {
    return Object.freeze({
      id: entry.id,
      owner: entry.owner,
      layer: entry.layer,
      zIndex: entry.zIndex,
      pauseWorld: entry.pauseWorld,
      blockWorldInput: entry.blockWorldInput,
      closeOnEscape: entry.closeOnEscape,
      restoreFocus: entry.restoreFocus,
      inert: entry.inert,
      pauseTokenId: entry.pauseToken?.tokenId || null,
      inputTokenId: entry.inputToken?.tokenId || null,
      element: entry.wrapper
    });
  }

  getStack() {
    return Object.freeze(this._stack.map((e) => this._serializeEntry(e)));
  }

  getOpenModalIds() {
    return Object.freeze(this._stack.map((e) => e.id));
  }

  isOpen(modalId) {
    if (modalId === undefined) return this.isAnyOpen();
    return this._stack.some((e) => e.id === modalId);
  }

  isAnyOpen() {
    return this._stack.length > 0;
  }

  disposeByOwner(owner) {
    if (!isNonEmptyString(owner)) return 0;
    const targetOwner = owner.trim();
    const matchingIds = this._stack
      .filter((e) => e.owner === targetOwner)
      .map((e) => e.id)
      .reverse();

    let count = 0;
    for (const id of matchingIds) {
      if (this._closeInternal(id, 'owner_disposed', undefined)) {
        count += 1;
      }
    }
    return count;
  }

  dispose() {
    if (this._disposed) return;
    this.closeAll('owner_disposed');
    this._disposed = true;
    if (this._ownsFocusManager) {
      this._focusManager.dispose();
    }
    if (this._portalRoot) {
      this._portalRoot.remove?.();
      this._portalRoot = null;
    }
  }
}

export function createModalManager(options = {}) {
  return new ModalManager(options);
}

export default ModalManager;
