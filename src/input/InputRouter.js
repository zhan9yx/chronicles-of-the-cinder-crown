/**
 * @file src/input/InputRouter.js
 * Single authoritative DOM keyboard, pointer, wheel, focus, visibility, and gamepad
 * input router backed by InputContextStack, KeyBindingMap, GamepadAdapter, and ResourceScope.
 *
 * Guarantees:
 * - Single DOM event attachment hub; zero competing global listeners.
 * - Strict modal & text-input/IME isolation: while ModalUI is active or focus resides
 *   in <input>/<textarea>/<select>/contentEditable or active IME composition, world
 *   actions (WASD, E, F, Space, camera orbit, combat hotkeys) have ZERO leaks.
 * - Automatic held-key, held-pointer-button, drag, and gamepad transient reset on
 *   window.blur, document.visibilitychange (hidden), pointercancel, and context switches.
 * - Per-physical-key owning-context tracking + resetEpoch gating: keys held when a modal
 *   opens or closes never stick and never leak release events into a newly exposed context.
 * - Deterministic full cleanup on dispose() via ResourceScope.
 */

import { ResourceScope } from '../core/ResourceScope.js';
import { InputContextStack, InputContextPriority } from './InputContextStack.js';
import {
  KeyBindingMap,
  KEY_BINDING_PRESETS,
  INPUT_ACTIONS,
  normalizeKeyboardEventCode,
  pointerButtonToCode,
} from './KeyBindingMap.js';
import { GamepadAdapter } from './GamepadAdapter.js';

const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'submit',
  'reset',
  'hidden',
]);

/**
 * Determine whether a DOM node is a text-entry element (<input>, <textarea>, <select>,
 * or contentEditable subtree). Works safely with both real DOM nodes and lightweight mocks.
 */
export function isTextInputTarget(target) {
  let node = target;
  let depth = 0;

  while (node && typeof node === 'object' && depth < 8) {
    const tag = typeof node.tagName === 'string' ? node.tagName.toUpperCase() : '';
    if (tag === 'TEXTAREA' || tag === 'SELECT') {
      return true;
    }
    if (tag === 'INPUT') {
      const inputType = typeof node.type === 'string' ? node.type.trim().toLowerCase() : 'text';
      if (!inputType || !NON_TEXT_INPUT_TYPES.has(inputType)) {
        return true;
      }
    }
    if (node.isContentEditable === true) {
      return true;
    }
    if (typeof node.contentEditable === 'string') {
      const ce = node.contentEditable.toLowerCase();
      if (ce === '' || ce === 'true' || ce === 'plaintext-only') {
        return true;
      }
    }
    if (typeof node.getAttribute === 'function') {
      const attr = node.getAttribute('contenteditable');
      if (attr !== null && attr !== undefined) {
        const low = String(attr).toLowerCase();
        if (low === '' || low === 'true' || low === 'plaintext-only') {
          return true;
        }
      }
    }
    node = node.parentElement || null;
    depth += 1;
  }

  return false;
}

function normalizeWheelDelta(delta, deltaMode = 0) {
  const num = Number.isFinite(delta) ? delta : 0;
  if (deltaMode === 1) return num * 16;
  if (deltaMode === 2) return num * 400;
  return num;
}

export class InputRouter {
  /**
   * @param {object} [options]
   * @param {InputContextStack} [options.stack]
   * @param {KeyBindingMap} [options.keyBindings]
   * @param {GamepadAdapter} [options.gamepadAdapter]
   * @param {object} [options.gamepadOptions]
   * @param {object} [options.windowTarget]
   * @param {object} [options.documentTarget]
   * @param {object} [options.viewportElement]
   * @param {boolean} [options.autoAttach=false]
   * @param {number} [options.dragThresholdPx=5]
   * @param {boolean} [options.emitPointerHover=true]
   * @param {boolean} [options.allowEscapeInTextInputForModal=true]
   * @param {() => number} [options.now]
   */
  constructor(options = {}) {
    this._ownsStack = !options.stack;
    this.stack = options.stack || new InputContextStack();
    const resolvedPreset = options.keymapPreset || options.preset || KEY_BINDING_PRESETS.LEGACY_WP02;
    this.keyBindings = options.keyBindings || new KeyBindingMap({ preset: resolvedPreset });
    this._now = typeof options.now === 'function' ? options.now : () => Date.now();
    this.dragThresholdPx =
      Number.isFinite(options.dragThresholdPx) && options.dragThresholdPx >= 0
        ? options.dragThresholdPx
        : 5;
    this.emitPointerHover = options.emitPointerHover !== false;
    this.allowEscapeInTextInputForModal = options.allowEscapeInTextInputForModal !== false;

    this.gamepad =
      options.gamepadAdapter ||
      new GamepadAdapter({
        preset: resolvedPreset,
        ...(options.gamepadOptions || {}),
        now: this._now,
      });
    this.gamepad.setDispatcher((action) => this._dispatchGamepadAction(action));

    this._scope = new ResourceScope('input_router');
    this._windowTarget = null;
    this._documentTarget = null;
    this._viewportElement = null;
    this._attached = false;
    this._disposed = false;

    // Transient input tracking (strictly zeroed on blur / visibility / context switch / pointercancel)
    /** @type {Map<string, { code: string, actionId: string, binding: string, ownerTokenId: string | null, timestamp: number }>} */
    this._heldKeys = new Map();
    /** @type {Map<string, number>} actionId -> held key refCount */
    this._heldActions = new Map();
    /** @type {Set<string>} keys physically held at reset time that require fresh press */
    this._stalePressedCodes = new Set();

    /** @type {Map<number, { button: number, pointerId: number | null, actionId: string, ownerTokenId: string | null, startX: number, startY: number, lastX: number, lastY: number, isDragging: boolean, capturedElement: object | null }>} */
    this._heldPointerButtons = new Map();
    /** @type {Set<number>} pointer buttons held during reset */
    this._stalePointerButtons = new Set();
    /** @type {Map<number, boolean>} */
    this._lastButtonWasDrag = new Map();

    this._pointerPosition = { x: 0, y: 0 };
    this._isComposing = false;
    this._lastActiveDevice = 'keyboard';
    this._resetEpoch = 0;
    this._isResetting = false;
    this._handledPointerEvents = new WeakSet();

    this._stats = {
      keyDownEvents: 0,
      keyUpEvents: 0,
      pointerDownEvents: 0,
      pointerMoveEvents: 0,
      pointerUpEvents: 0,
      wheelEvents: 0,
      blockedByTextInput: 0,
      blockedByIme: 0,
      blockedByStaleKey: 0,
      blockedByRepeatGuard: 0,
      resetCount: 0,
      lastResetReason: null,
    };

    // Synchronize resets triggered directly on InputContextStack (push/pop/manual reset)
    this._unsubStackReset = this.stack.onReset((reason) => {
      this._clearLocalTransientState(reason);
    });

    if (options.autoAttach || options.windowTarget || options.documentTarget || options.viewportElement) {
      this.attach({
        windowTarget: options.windowTarget,
        documentTarget: options.documentTarget,
        viewportElement: options.viewportElement,
      });
    }
  }

  get attached() {
    return this._attached;
  }

  get disposed() {
    return this._disposed;
  }

  /**
   * Attach the single authoritative DOM event listeners via ResourceScope.
   * Re-attaching cleanly detaches previous targets first.
   */
  attach(targets = {}) {
    if (this._disposed) {
      throw new Error('Cannot attach a disposed InputRouter');
    }

    if (this._attached) {
      this.detach();
    }

    const win =
      targets.windowTarget !== undefined
        ? targets.windowTarget
        : typeof window !== 'undefined'
          ? window
          : null;
    const doc =
      targets.documentTarget !== undefined
        ? targets.documentTarget
        : typeof document !== 'undefined'
          ? document
          : null;
    const viewport = targets.viewportElement || null;

    this._windowTarget = win;
    this._documentTarget = doc;
    this._viewportElement = viewport;

    if (win && typeof win.addEventListener === 'function') {
      this._scope.trackListener(win, 'keydown', (e) => this.handleKeyDown(e));
      this._scope.trackListener(win, 'keyup', (e) => this.handleKeyUp(e));
      this._scope.trackListener(win, 'blur', () => this.resetTransientInput('window_blur'));
      this._scope.trackListener(win, 'pointerup', (e) => this.handlePointerUp(e));
      this._scope.trackListener(win, 'pointercancel', (e) => this.handlePointerCancel(e));
      this._scope.trackListener(win, 'gamepadconnected', (e) =>
        this.gamepad.handleConnected(e?.gamepad)
      );
      this._scope.trackListener(win, 'gamepaddisconnected', (e) =>
        this.gamepad.handleDisconnected(e?.gamepad)
      );
    }

    if (doc && typeof doc.addEventListener === 'function') {
      this._scope.trackListener(doc, 'visibilitychange', () => {
        if (doc.hidden === true || doc.visibilityState === 'hidden') {
          this.resetTransientInput('visibility_hidden');
        }
      });
      this._scope.trackListener(doc, 'compositionstart', () => {
        this._isComposing = true;
      });
      this._scope.trackListener(doc, 'compositionend', () => {
        this._isComposing = false;
      });
    }

    if (viewport && typeof viewport.addEventListener === 'function') {
      this._scope.trackListener(viewport, 'pointerdown', (e) => this.handlePointerDown(e));
      this._scope.trackListener(viewport, 'pointermove', (e) => this.handlePointerMove(e));
      this._scope.trackListener(viewport, 'pointerup', (e) => this.handlePointerUp(e));
      this._scope.trackListener(viewport, 'pointercancel', (e) => this.handlePointerCancel(e));
      this._scope.trackListener(viewport, 'mousedown', (e) => this.handleMouseDown(e));
      this._scope.trackListener(viewport, 'auxclick', (e) => this.handleAuxClick(e));
      this._scope.trackListener(viewport, 'wheel', (e) => this.handleWheel(e), { passive: false });
      this._scope.trackListener(viewport, 'contextmenu', (e) => this.handleContextMenu(e));
    }

    this._attached = true;
    return this;
  }

  /**
   * Detach all DOM listeners cleanly without disposing the router or stack.
   */
  detach() {
    this.resetTransientInput('detach');
    this._scope.releaseAll();
    this._windowTarget = null;
    this._documentTarget = null;
    this._viewportElement = null;
    this._attached = false;
  }

  _isTextEntryFocused(event) {
    if (isTextInputTarget(event?.target)) {
      return true;
    }
    const activeEl = this._documentTarget?.activeElement || null;
    if (activeEl && isTextInputTarget(activeEl)) {
      return true;
    }
    return false;
  }

  _isImeComposing(event) {
    return Boolean(
      this._isComposing ||
        event?.isComposing === true ||
        event?.key === 'Process' ||
        event?.keyCode === 229
    );
  }

  _incrementHeldAction(actionId) {
    this._heldActions.set(actionId, (this._heldActions.get(actionId) || 0) + 1);
  }

  _decrementHeldAction(actionId) {
    const next = (this._heldActions.get(actionId) || 0) - 1;
    if (next <= 0) {
      this._heldActions.delete(actionId);
    } else {
      this._heldActions.set(actionId, next);
    }
  }

  _dispatchGamepadAction(action) {
    if (this._disposed) return false;
    this._lastActiveDevice = 'gamepad';
    return this.stack.dispatch(action);
  }

  /**
   * Handle a DOM KeyboardEvent (keydown).
   */
  handleKeyDown(event) {
    if (this._disposed || !event) return false;
    this._stats.keyDownEvents += 1;

    // 1. Strict IME composition guard
    if (this._isImeComposing(event)) {
      this._stats.blockedByIme += 1;
      return false;
    }

    const code = normalizeKeyboardEventCode(event);
    if (!code) return false;

    const isRepeat = Boolean(event.repeat);

    // 2. Strict text input isolation (<input>, <textarea>, <select>, contentEditable)
    if (this._isTextEntryFocused(event)) {
      const canRouteEscapeToModal =
        this.allowEscapeInTextInputForModal &&
        code === 'Escape' &&
        !isRepeat &&
        this.stack.isModalActive();

      if (!canRouteEscapeToModal) {
        this._stats.blockedByTextInput += 1;
        return false;
      }
    }

    // 3. Stale held-key & orphan-repeat gate:
    //    Keys held across blur / modal open (or OS repeats without an active press in the
    //    current context) must physically release and re-press before triggering actions.
    const alreadyHeld = this._heldKeys.has(code);
    if (isRepeat && (this._stalePressedCodes.has(code) || !alreadyHeld)) {
      this._stats.blockedByStaleKey += 1;
      return false;
    }
    if (!isRepeat && this._stalePressedCodes.has(code)) {
      // Fresh physical press after blur/external release clears stale state
      this._stalePressedCodes.delete(code);
    }

    // 4. Resolve semantic action via KeyBindingMap (state-aware for 5-state PC keymaps)
    const activePcState = this.stack.getActivePcState();
    const activeSubMode = this.stack.getActiveSubMode();
    const resolved = this.keyBindings.resolveKeyboardEvent(event, { state: activePcState });
    if (!resolved) {
      return false;
    }

    const { actionId, binding, spec } = resolved;
    if (code==='KeyV' && event.shiftKey && actionId===INPUT_ACTIONS.MOUNT_TOGGLE) return false;

    // 5. Anti-repeat guard for toggle & discrete actions (and duplicate non-repeat keydowns)
    if (isRepeat || alreadyHeld) {
      if (spec.ignoreRepeat || spec.toggle || !spec.continuous) {
        this._stats.blockedByRepeatGuard += 1;
        return false;
      }
    }

    this._lastActiveDevice = 'keyboard';
    const phase = isRepeat || alreadyHeld ? 'held' : 'pressed';
    const action = {
      id: actionId,
      phase,
      device: 'keyboard',
      value: 1,
      code,
      pcState: activePcState,
      subMode: activeSubMode,
      timestamp: this._now(event),
      repeat: isRepeat,
      isComposing: false,
      shiftKey: Boolean(event.shiftKey),
      ctrlKey: Boolean(event.ctrlKey),
      altKey: Boolean(event.altKey),
      metaKey: Boolean(event.metaKey),
    };

    const epochBefore = this._resetEpoch;
    const result = this.stack.dispatchWithMeta(action);

    if (spec.preventDefault && result.consumed && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }

    if (this._resetEpoch !== epochBefore || result.blocked) {
      // Context switched, transient reset occurred, or a blocking modal rejected this key:
      // NEVER leave key in _heldKeys; mark stale so repeat/keyup are absorbed cleanly.
      this._stalePressedCodes.add(code);
      return result.consumed;
    }

    if (!alreadyHeld) {
      this._heldKeys.set(code, {
        code,
        actionId,
        binding,
        ownerTokenId: result.handledByTokenId,
        timestamp: action.timestamp,
      });
      this._incrementHeldAction(actionId);
    }

    return result.consumed;
  }

  /**
   * Handle a DOM KeyboardEvent (keyup).
   */
  handleKeyUp(event) {
    if (this._disposed || !event) return false;
    this._stats.keyUpEvents += 1;

    const code = normalizeKeyboardEventCode(event);
    if (!code) return false;

    // Absorb releases of keys that were invalidated by blur or context switch
    if (this._stalePressedCodes.has(code)) {
      this._stalePressedCodes.delete(code);
      return false;
    }

    const held = this._heldKeys.get(code);
    if (!held) {
      return false;
    }

    this._heldKeys.delete(code);
    this._decrementHeldAction(held.actionId);

    // Prevent release leakage into a different context if original owner was popped
    if (held.ownerTokenId && !this.stack.has(held.ownerTokenId)) {
      return false;
    }

    const action = {
      id: held.actionId,
      phase: 'released',
      device: 'keyboard',
      value: 0,
      code,
      pcState: this.stack.getActivePcState(),
      subMode: this.stack.getActiveSubMode(),
      timestamp: this._now(event),
      repeat: false,
      isComposing: this._isImeComposing(event),
      shiftKey: Boolean(event.shiftKey),
      ctrlKey: Boolean(event.ctrlKey),
      altKey: Boolean(event.altKey),
      metaKey: Boolean(event.metaKey),
    };

    return this.stack.dispatch(action);
  }

  /**
   * Handle a DOM PointerEvent (pointerdown).
   */
  handlePointerDown(event) {
    if (this._disposed || !event) return false;
    if (isTextInputTarget(event.target)) {
      this._stats.blockedByTextInput += 1;
      return false;
    }

    this._stats.pointerDownEvents += 1;
    const button = Number.isInteger(event.button) ? event.button : 0;
    this._stalePointerButtons.delete(button);
    this._lastButtonWasDrag.set(button, false);

    const pointerX = Number.isFinite(event.clientX) ? event.clientX : 0;
    const pointerY = Number.isFinite(event.clientY) ? event.clientY : 0;
    this._pointerPosition.x = pointerX;
    this._pointerPosition.y = pointerY;

    const activePcState = this.stack.getActivePcState();
    const activeSubMode = this.stack.getActiveSubMode();
    const resolved = this.keyBindings.resolvePointerButton(button, event, { state: activePcState });
    if (!resolved) {
      return false;
    }

    // Prevent browser middle-click autoscroll whenever MMB camera pan is active
    if (
      button === 1 &&
      !this.stack.isModalActive() &&
      this.stack.isCapabilityAllowed('pan') &&
      typeof event.preventDefault === 'function'
    ) {
      event.preventDefault();
    }

    this._lastActiveDevice = 'mouse';
    const action = {
      id: resolved.actionId,
      phase: 'pressed',
      device: 'mouse',
      value: 1,
      button,
      isDrag: false,
      wasShortClick: false,
      pcState: activePcState,
      subMode: activeSubMode,
      axisX: 0,
      axisY: 0,
      pointerX,
      pointerY,
      timestamp: this._now(event),
      repeat: false,
      shiftKey: Boolean(event.shiftKey),
      ctrlKey: Boolean(event.ctrlKey),
      altKey: Boolean(event.altKey),
      metaKey: Boolean(event.metaKey),
    };

    const epochBefore = this._resetEpoch;
    const result = this.stack.dispatchWithMeta(action);

    if (resolved.spec?.preventDefault && result.consumed && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }

    if (this._resetEpoch !== epochBefore || result.blocked) {
      this._stalePointerButtons.add(button);
      return result.consumed;
    }

    const pointerId = Number.isFinite(event.pointerId) ? event.pointerId : null;
    let capturedElement = null;
    if (
      pointerId !== null &&
      this._viewportElement &&
      typeof this._viewportElement.setPointerCapture === 'function'
    ) {
      try {
        this._viewportElement.setPointerCapture(pointerId);
        capturedElement = this._viewportElement;
      } catch (_err) {
        capturedElement = null;
      }
    }

    this._heldPointerButtons.set(button, {
      button,
      pointerId,
      actionId: resolved.actionId,
      code: pointerButtonToCode(button),
      ownerTokenId: result.handledByTokenId,
      startX: pointerX,
      startY: pointerY,
      lastX: pointerX,
      lastY: pointerY,
      accumPx: 0,
      isDragging: false,
      capturedElement,
    });

    return result.consumed;
  }

  /**
   * Handle a DOM PointerEvent (pointermove).
   */
  handlePointerMove(event) {
    if (this._disposed || !event) return false;
    this._stats.pointerMoveEvents += 1;

    const pointerX = Number.isFinite(event.clientX) ? event.clientX : 0;
    const pointerY = Number.isFinite(event.clientY) ? event.clientY : 0;
    const prevX = this._pointerPosition.x;
    const prevY = this._pointerPosition.y;
    this._pointerPosition.x = pointerX;
    this._pointerPosition.y = pointerY;

    const ts = this._now(event);
    let anyConsumed = false;

    if (this._heldPointerButtons.size > 0) {
      const activePcState = this.stack.getActivePcState();
      const activeSubMode = this.stack.getActiveSubMode();
      for (const state of Array.from(this._heldPointerButtons.values())) {
        if (state.ownerTokenId && !this.stack.has(state.ownerTokenId)) {
          continue;
        }
        const dx = pointerX - state.lastX;
        const dy = pointerY - state.lastY;
        state.lastX = pointerX;
        state.lastY = pointerY;
        state.accumPx = (state.accumPx || 0) + Math.hypot(dx, dy);

        // Capability gate: forbid RMB orbit drag when orbit is disallowed (e.g. Dialogue / ModalUI)
        // and forbid MMB pan drag when pan is disallowed.
        const dragPermitted =
          state.actionId === INPUT_ACTIONS.CAMERA_ORBIT_DRAG
            ? this.stack.isCapabilityAllowed('orbit')
            : state.actionId === INPUT_ACTIONS.CAMERA_PAN_DRAG
              ? this.stack.isCapabilityAllowed('pan')
              : true;

        if (!state.isDragging) {
          const distFromStart = Math.hypot(pointerX - state.startX, pointerY - state.startY);
          const effectiveDist = Math.max(distFromStart, state.accumPx);
          // Strict > dragThresholdPx (default 5 CSS px) deadzone separating click vs drag
          if (effectiveDist > this.dragThresholdPx) {
            state.isDragging = true;
            this._lastButtonWasDrag.set(state.button, true);
          }
        }

        if (state.isDragging && dragPermitted && (dx !== 0 || dy !== 0)) {
          this._lastActiveDevice = 'mouse';
          const consumed = this.stack.dispatch({
            id: state.actionId,
            phase: 'held',
            device: 'mouse',
            value: Math.hypot(dx, dy),
            button: state.button,
            isDrag: true,
            wasShortClick: false,
            pcState: activePcState,
            subMode: activeSubMode,
            axisX: dx,
            axisY: dy,
            pointerX,
            pointerY,
            timestamp: ts,
            repeat: true,
            shiftKey: Boolean(event.shiftKey),
            ctrlKey: Boolean(event.ctrlKey),
            altKey: Boolean(event.altKey),
            metaKey: Boolean(event.metaKey),
          });
          if (consumed) {
            anyConsumed = true;
            if (state.button === 1 && typeof event.preventDefault === 'function') {
              event.preventDefault();
            }
          }
        }
      }
      return anyConsumed;
    }

    if (this.emitPointerHover) {
      return this.stack.dispatch({
        id: INPUT_ACTIONS.POINTER_HOVER,
        phase: 'held',
        device: 'mouse',
        value: 0,
        axisX: pointerX - prevX,
        axisY: pointerY - prevY,
        pointerX,
        pointerY,
        timestamp: ts,
        repeat: false,
        shiftKey: Boolean(event.shiftKey),
        ctrlKey: Boolean(event.ctrlKey),
        altKey: Boolean(event.altKey),
        metaKey: Boolean(event.metaKey),
      });
    }

    return false;
  }

  /**
   * Handle a DOM PointerEvent (pointerup). Deduplicates bubbled viewport/window pairs.
   */
  handlePointerUp(event) {
    if (this._disposed || !event) return false;
    if (typeof event === 'object') {
      if (this._handledPointerEvents.has(event)) return false;
      this._handledPointerEvents.add(event);
    }

    this._stats.pointerUpEvents += 1;
    const button = Number.isInteger(event.button) ? event.button : 0;

    if (this._stalePointerButtons.has(button)) {
      this._stalePointerButtons.delete(button);
      return false;
    }

    const state = this._heldPointerButtons.get(button);
    if (!state) {
      return false;
    }

    this._heldPointerButtons.delete(button);
    this._releasePointerCaptureSafe(state);
    this._lastButtonWasDrag.set(button, state.isDragging);

    if (state.ownerTokenId && !this.stack.has(state.ownerTokenId)) {
      return false;
    }

    const pointerX = Number.isFinite(event.clientX) ? event.clientX : state.lastX;
    const pointerY = Number.isFinite(event.clientY) ? event.clientY : state.lastY;
    this._pointerPosition.x = pointerX;
    this._pointerPosition.y = pointerY;

    const ts = this._now(event);
    const activePcState = this.stack.getActivePcState();
    const activeSubMode = this.stack.getActiveSubMode();
    const isDrag = Boolean(state.isDragging);
    const wasShortClick = !isDrag;
    const epochBefore = this._resetEpoch;

    const releaseConsumed = this.stack.dispatch({
      id: state.actionId,
      phase: 'released',
      device: 'mouse',
      // For primary click, value=1 signals a clean click (not a drag), value=0 signals drag end
      value: state.actionId === INPUT_ACTIONS.PRIMARY_CLICK && wasShortClick ? 1 : 0,
      button,
      isDrag,
      wasShortClick,
      pcState: activePcState,
      subMode: activeSubMode,
      axisX: pointerX - state.startX,
      axisY: pointerY - state.startY,
      pointerX,
      pointerY,
      timestamp: ts,
      repeat: false,
      shiftKey: Boolean(event.shiftKey),
      ctrlKey: Boolean(event.ctrlKey),
      altKey: Boolean(event.altKey),
      metaKey: Boolean(event.metaKey),
    });

    // RMB short click (<= dragThresholdPx, never dragged): emit semantic CONTEXT_ACTION
    // for context cancel / clear target / radial or context menu trigger.
    // Once a drag started (>5px), release NEVER triggers CONTEXT_ACTION.
    if (
      button === 2 &&
      wasShortClick &&
      !this._disposed &&
      this._resetEpoch === epochBefore
    ) {
      const ctxConsumed = this.stack.dispatch({
        id: INPUT_ACTIONS.CONTEXT_ACTION,
        phase: 'pressed',
        device: 'mouse',
        value: 1,
        button: 2,
        isDrag: false,
        wasShortClick: true,
        pcState: this.stack.getActivePcState(),
        subMode: this.stack.getActiveSubMode(),
        axisX: pointerX - state.startX,
        axisY: pointerY - state.startY,
        pointerX,
        pointerY,
        timestamp: ts,
        repeat: false,
        shiftKey: Boolean(event.shiftKey),
        ctrlKey: Boolean(event.ctrlKey),
        altKey: Boolean(event.altKey),
        metaKey: Boolean(event.metaKey),
      });
      return Boolean(releaseConsumed || ctxConsumed);
    }

    return releaseConsumed;
  }

  /**
   * Handle a DOM PointerEvent (pointercancel): immediately resets transient pointer/key state.
   */
  handlePointerCancel(event) {
    if (this._disposed) return false;
    if (event && typeof event === 'object') {
      if (this._handledPointerEvents.has(event)) return false;
      this._handledPointerEvents.add(event);
    }
    this.resetTransientInput('pointer_cancel');
    return true;
  }

  /**
   * Handle a DOM WheelEvent: routes camera_zoom through InputContextStack (blocked by ModalUI).
   */
  handleWheel(event) {
    if (this._disposed || !event) return false;
    if (isTextInputTarget(event.target)) {
      this._stats.blockedByTextInput += 1;
      return false;
    }

    this._stats.wheelEvents += 1;
    const activePcState = this.stack.getActivePcState();
    const resolved = this.keyBindings.resolveWheel({ state: activePcState });
    if (!resolved) return false;

    const deltaX = normalizeWheelDelta(event.deltaX ?? 0, event.deltaMode ?? 0);
    const deltaY = normalizeWheelDelta(event.deltaY ?? 0, event.deltaMode ?? 0);
    const pointerX = Number.isFinite(event.clientX) ? event.clientX : this._pointerPosition.x;
    const pointerY = Number.isFinite(event.clientY) ? event.clientY : this._pointerPosition.y;

    this._lastActiveDevice = 'mouse';
    const result = this.stack.dispatchWithMeta({
      id: resolved.actionId,
      phase: 'pressed',
      device: 'mouse',
      value: deltaY,
      pcState: activePcState,
      subMode: this.stack.getActiveSubMode(),
      axisX: deltaX,
      axisY: deltaY,
      pointerX,
      pointerY,
      timestamp: this._now(event),
      repeat: false,
      shiftKey: Boolean(event.shiftKey),
      ctrlKey: Boolean(event.ctrlKey),
      altKey: Boolean(event.altKey),
      metaKey: Boolean(event.metaKey),
    });

    // Only prevent default viewport scroll if a non-modal world handler actively handled zoom
    if (result.handled && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }

    return result.consumed;
  }

  /**
   * Handle mousedown on viewport to suppress browser middle-click autoscroll cleanly.
   */
  handleMouseDown(event) {
    if (this._disposed || !event) return false;
    if (isTextInputTarget(event.target)) return false;
    if (
      event.button === 1 &&
      !this.stack.isModalActive() &&
      this.stack.isCapabilityAllowed('pan') &&
      typeof event.preventDefault === 'function'
    ) {
      event.preventDefault();
      return true;
    }
    return false;
  }

  /**
   * Handle auxclick on viewport to suppress browser middle-click paste/navigation leaks.
   */
  handleAuxClick(event) {
    if (this._disposed || !event) return false;
    if (isTextInputTarget(event.target)) return false;
    if (
      event.button === 1 &&
      !this.stack.isModalActive() &&
      typeof event.preventDefault === 'function'
    ) {
      event.preventDefault();
      return true;
    }
    return false;
  }

  /**
   * Handle contextmenu on the 3D viewport (prevents native browser menu on Right-Drag orbit).
   */
  handleContextMenu(event) {
    if (this._disposed || !event) return false;
    if (isTextInputTarget(event.target)) return false;
    if (!this.stack.isModalActive() && typeof event.preventDefault === 'function') {
      event.preventDefault();
      return true;
    }
    return false;
  }

  _releasePointerCaptureSafe(state) {
    if (
      state?.capturedElement &&
      state.pointerId !== null &&
      typeof state.capturedElement.releasePointerCapture === 'function'
    ) {
      try {
        if (
          typeof state.capturedElement.hasPointerCapture !== 'function' ||
          state.capturedElement.hasPointerCapture(state.pointerId)
        ) {
          state.capturedElement.releasePointerCapture(state.pointerId);
        }
      } catch (_err) {
        // Ignore browser errors when pointer capture was already dropped
      }
    }
  }

  _clearLocalTransientState(reason = 'manual') {
    this._resetEpoch += 1;
    this._stats.resetCount += 1;
    this._stats.lastResetReason = reason;

    for (const code of this._heldKeys.keys()) {
      this._stalePressedCodes.add(code);
    }
    this._heldKeys.clear();
    this._heldActions.clear();

    for (const [button, state] of this._heldPointerButtons.entries()) {
      this._releasePointerCaptureSafe(state);
      this._stalePointerButtons.add(button);
    }
    this._heldPointerButtons.clear();
    this._lastButtonWasDrag.clear();
    this._isComposing = false;

    this.gamepad.resetTransientInput(reason);
  }

  /**
   * Clear all held keys, held pointer buttons, drags, pointer captures, IME state,
   * and gamepad transient values, and notify InputContextStack contexts.
   */
  resetTransientInput(reason = 'manual') {
    if (this._isResetting) return;
    this._isResetting = true;
    try {
      this._clearLocalTransientState(reason);
      this.stack.resetTransientInput(reason);
    } finally {
      this._isResetting = false;
    }
  }

  /**
   * Poll GamepadAdapter once per frame (routes all actions through InputContextStack).
   */
  pollGamepad(dtSeconds = 1 / 60, timestamp = null) {
    if (this._disposed) return [];
    return this.gamepad.poll(dtSeconds, timestamp);
  }

  /**
   * Read normalized 2D keyboard movement axes (+X right, +Y forward).
   * Returns { x: 0, y: 0 } whenever blocked by ModalUI or after transient reset.
   */
  getKeyboardMoveAxes() {
    if (this.stack.isModalActive() || this.stack.hasBlockingContextAtLeast(InputContextPriority.CUTSCENE_DIALOGUE)) {
      return { x: 0, y: 0 };
    }
    const forward = this.isActionHeld(INPUT_ACTIONS.MOVE_FORWARD) ? 1 : 0;
    const backward = this.isActionHeld(INPUT_ACTIONS.MOVE_BACKWARD) ? 1 : 0;
    const right = this.isActionHeld(INPUT_ACTIONS.MOVE_RIGHT) ? 1 : 0;
    const left = this.isActionHeld(INPUT_ACTIONS.MOVE_LEFT) ? 1 : 0;

    let x = right - left;
    let y = forward - backward;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  /**
   * Read combined keyboard + gamepad left-stick movement axes (+X right, +Y forward),
   * clamped to unit disk. Zeroed whenever ModalUI/Dialogue is blocking.
   */
  getCombinedMoveAxes() {
    if (this.stack.isModalActive() || this.stack.hasBlockingContextAtLeast(InputContextPriority.CUTSCENE_DIALOGUE)) {
      return { x: 0, y: 0 };
    }
    const kb = this.getKeyboardMoveAxes();
    const gp = this.gamepad.getLeftStick();
    let x = kb.x + gp.x;
    let y = kb.y + gp.y;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  isKeyHeld(code) {
    return this._heldKeys.has(code);
  }

  isActionHeld(actionId) {
    return (this._heldActions.get(actionId) || 0) > 0;
  }

  isPointerButtonHeld(button) {
    return this._heldPointerButtons.has(button);
  }

  wasPointerDrag(button = 0) {
    return Boolean(this._lastButtonWasDrag.get(button));
  }

  getHeldKeys() {
    return new Set(this._heldKeys.keys());
  }

  getHeldActions() {
    return new Set(this._heldActions.keys());
  }

  getHeldPointerButtons() {
    return new Set(this._heldPointerButtons.keys());
  }

  getLastActiveDevice() {
    return this._lastActiveDevice;
  }

  getActivePcState() {
    return this.stack.getActivePcState();
  }

  getActiveSubMode() {
    return this.stack.getActiveSubMode();
  }

  getActiveKeyHints(options = {}) {
    return this.keyBindings.getHintsForState(this.getActivePcState(), {
      subMode: this.getActiveSubMode(),
      ...options,
    });
  }

  getStats() {
    return {
      ...this._stats,
      attached: this._attached,
      disposed: this._disposed,
      heldKeyCount: this._heldKeys.size,
      heldActionCount: this._heldActions.size,
      heldPointerButtonCount: this._heldPointerButtons.size,
      staleKeyCount: this._stalePressedCodes.size,
      activeListenerCount: this._scope.getStats().activeHandles,
      lastActiveDevice: this._lastActiveDevice,
      stackStats: this.stack.getStats(),
    };
  }

  dispose() {
    if (this._disposed) return;
    this.detach();
    this._disposed = true;
    if (this._unsubStackReset) {
      this._unsubStackReset();
      this._unsubStackReset = null;
    }
    this._stalePressedCodes.clear();
    this._stalePointerButtons.clear();
    this.gamepad.dispose();
    this._scope.dispose();
    if (this._ownsStack) {
      this.stack.dispose();
    }
  }
}

export function createInputRouter(options = {}) {
  return new InputRouter(options);
}

/**
 * Create an InputRouter pre-configured with Astra's frozen V20 5-state PC keyboard/mouse
 * and aligned Gamepad preset.
 */
export function createFiveStateInputRouter(options = {}) {
  return new InputRouter({
    ...options,
    preset: options.preset || options.keymapPreset || KEY_BINDING_PRESETS.V20_FIVE_STATE,
  });
}
