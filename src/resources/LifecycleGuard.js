/**
 * @file src/resources/LifecycleGuard.js
 * WP-01-08 macOS WKWebView & WebGL2 runtime lifecycle guard.
 *
 * Responsibilities:
 * - Debounces window / container resize bursts (including Retina <-> non-Retina
 *   display switches) so WebGL RenderTargets are not thrashed per drag pixel.
 * - Tracks window blur/focus and document visibilitychange / pagehide / pageshow
 *   to throttle rendering when blurred and pause when hidden.
 * - Handles `webglcontextlost` (calling `event.preventDefault()` so restoration
 *   is permitted by WKWebView/Chromium) and `webglcontextrestored` with ordered
 *   recovery hooks and deferred resize replay.
 * - Provides deterministic, idempotent `dispose()` removing every listener,
 *   timer, and observer cleanly.
 */

export const LIFECYCLE_MODES = Object.freeze({
  ACTIVE: 'active',
  THROTTLED: 'throttled',
  PAUSED: 'paused',
  CONTEXT_LOST: 'context_lost',
  DISPOSED: 'disposed',
});

export const DEFAULT_RESIZE_DEBOUNCE_MS = 100;
export const DEFAULT_BLUR_FPS_CAP = 15;

function defaultNow() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function defaultErrorLogger(err, context) {
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(`[LifecycleGuard:${context.phase}]`, err);
  }
}

function addTargetListener(target, eventName, handler, options, registryList) {
  if (!target || typeof target.addEventListener !== 'function') return false;
  target.addEventListener(eventName, handler, options);
  registryList.push({ target, eventName, handler, options });
  return true;
}

export class LifecycleGuard {
  /**
   * @param {object} [options]
   * @param {EventTarget | null} [options.window]
   * @param {EventTarget | null} [options.document]
   * @param {EventTarget | null} [options.canvas]
   * @param {object | null} [options.renderer]
   * @param {object | null} [options.resizeContainer]
   * @param {number} [options.resizeDebounceMs=100]
   * @param {number} [options.blurFpsCap=15]
   * @param {number | null} [options.activeFpsCap=null]
   * @param {boolean} [options.pauseOnHidden=true]
   * @param {boolean} [options.throttleOnBlur=true]
   * @param {boolean} [options.observeResize=true]
   * @param {() => number} [options.now]
   * @param {typeof setTimeout} [options.setTimeout]
   * @param {typeof clearTimeout} [options.clearTimeout]
   * @param {(info: object) => void} [options.onResize]
   * @param {(state: object) => void} [options.onBlur]
   * @param {(state: object) => void} [options.onFocus]
   * @param {(state: object) => void} [options.onVisibilityChange]
   * @param {(state: object) => void} [options.onThrottleChange]
   * @param {(event: object, state: object) => void} [options.onContextLost]
   * @param {(event: object, state: object) => void} [options.onContextRestored]
   * @param {(err: unknown, context: object) => void} [options.onError]
   * @param {boolean} [options.autoStart=true]
   */
  constructor(options = {}) {
    this._window =
      options.window !== undefined ? options.window : (typeof window !== 'undefined' ? window : null);
    this._document =
      options.document !== undefined
        ? options.document
        : (this._window?.document ?? (typeof document !== 'undefined' ? document : null));
    this._canvas = options.canvas ?? options.renderer?.domElement ?? null;
    this._resizeContainer = options.resizeContainer ?? null;

    this.resizeDebounceMs =
      typeof options.resizeDebounceMs === 'number' && Number.isFinite(options.resizeDebounceMs) && options.resizeDebounceMs >= 0
        ? options.resizeDebounceMs
        : DEFAULT_RESIZE_DEBOUNCE_MS;
    this.blurFpsCap =
      typeof options.blurFpsCap === 'number' && Number.isFinite(options.blurFpsCap) && options.blurFpsCap > 0
        ? options.blurFpsCap
        : DEFAULT_BLUR_FPS_CAP;
    this.activeFpsCap =
      typeof options.activeFpsCap === 'number' && Number.isFinite(options.activeFpsCap) && options.activeFpsCap > 0
        ? options.activeFpsCap
        : null;

    this.pauseOnHidden = options.pauseOnHidden !== false;
    this.throttleOnBlur = options.throttleOnBlur !== false;
    this.observeResize = options.observeResize !== false;

    this._now = typeof options.now === 'function' ? options.now : defaultNow;
    this._setTimeout =
      typeof options.setTimeout === 'function'
        ? options.setTimeout
        : (fn, delay) => setTimeout(fn, delay);
    this._clearTimeout =
      typeof options.clearTimeout === 'function'
        ? options.clearTimeout
        : (id) => clearTimeout(id);
    this._onError = typeof options.onError === 'function' ? options.onError : defaultErrorLogger;

    this._resizeHooks = new Set();
    this._blurHooks = new Set();
    this._focusHooks = new Set();
    this._visibilityHooks = new Set();
    this._throttleHooks = new Set();
    this._contextLostHooks = new Set();
    this._recoveryHooks = new Set();

    if (typeof options.onResize === 'function') this._resizeHooks.add(options.onResize);
    if (typeof options.onBlur === 'function') this._blurHooks.add(options.onBlur);
    if (typeof options.onFocus === 'function') this._focusHooks.add(options.onFocus);
    if (typeof options.onVisibilityChange === 'function') this._visibilityHooks.add(options.onVisibilityChange);
    if (typeof options.onThrottleChange === 'function') this._throttleHooks.add(options.onThrottleChange);
    if (typeof options.onContextLost === 'function') this._contextLostHooks.add(options.onContextLost);
    if (typeof options.onContextRestored === 'function') this._recoveryHooks.add(options.onContextRestored);

    this._attachedListeners = [];
    this._resizeObserver = null;
    this._resizeTimerId = null;
    this._pendingResizeDeferredForContext = false;
    this._started = false;
    this._disposed = false;

    this._isHidden = Boolean(
      this._document &&
        (this._document.hidden === true || this._document.visibilityState === 'hidden')
    );
    this._isFocused =
      this._document && typeof this._document.hasFocus === 'function'
        ? Boolean(this._document.hasFocus())
        : true;
    this._isContextLost = false;
    this._lastAllowedFrameMs = -Infinity;

    this._viewport = this.measureViewport();
    this._mode = this._computeMode();

    this._stats = {
      attachedListeners: 0,
      resizeEventsReceived: 0,
      resizeCallbacksFired: 0,
      resizeDebouncedDropped: 0,
      blurCount: 0,
      focusCount: 0,
      visibilityHiddenCount: 0,
      visibilityVisibleCount: 0,
      contextLossCount: 0,
      contextRestoredCount: 0,
      recoveryHooksExecuted: 0,
      framesAllowed: 0,
      framesThrottledSkipped: 0,
      lastContextLostAtMs: null,
      lastContextRestoredAtMs: null,
    };

    if (options.autoStart !== false) {
      this.start();
    }
  }

  get disposed() {
    return this._disposed;
  }

  get mode() {
    return this._mode;
  }

  get isFocused() {
    return this._isFocused;
  }

  get isHidden() {
    return this._isHidden;
  }

  get isContextLost() {
    return this._isContextLost;
  }

  measureViewport() {
    const container = this._resizeContainer;
    const canvas = this._canvas;
    const win = this._window;

    const width =
      Number(
        (container && (container.clientWidth || container.offsetWidth)) ||
          (canvas && (canvas.clientWidth || canvas.width)) ||
          (win && win.innerWidth) ||
          0
      ) || 0;
    const height =
      Number(
        (container && (container.clientHeight || container.offsetHeight)) ||
          (canvas && (canvas.clientHeight || canvas.height)) ||
          (win && win.innerHeight) ||
          0
      ) || 0;
    const rawDpr =
      win && typeof win.devicePixelRatio === 'number' && Number.isFinite(win.devicePixelRatio) && win.devicePixelRatio > 0
        ? win.devicePixelRatio
        : 1;

    return {
      width: Math.max(0, Math.round(width)),
      height: Math.max(0, Math.round(height)),
      dpr: Number(rawDpr),
    };
  }

  _computeMode() {
    if (this._disposed) return LIFECYCLE_MODES.DISPOSED;
    if (this._isContextLost) return LIFECYCLE_MODES.CONTEXT_LOST;
    if (this._isHidden && this.pauseOnHidden) return LIFECYCLE_MODES.PAUSED;
    if (!this._isFocused && this.throttleOnBlur) return LIFECYCLE_MODES.THROTTLED;
    return LIFECYCLE_MODES.ACTIVE;
  }

  _getTargetFpsCapForMode(mode) {
    if (mode === LIFECYCLE_MODES.PAUSED || mode === LIFECYCLE_MODES.CONTEXT_LOST || mode === LIFECYCLE_MODES.DISPOSED) {
      return 0;
    }
    if (mode === LIFECYCLE_MODES.THROTTLED) {
      return this.blurFpsCap;
    }
    return this.activeFpsCap;
  }

  getState() {
    const mode = this._mode;
    const targetFpsCap = this._getTargetFpsCapForMode(mode);
    const shouldRender = mode === LIFECYCLE_MODES.ACTIVE || mode === LIFECYCLE_MODES.THROTTLED;
    const shouldTickWorld = shouldRender;
    const throttleIntervalMs =
      targetFpsCap === 0
        ? Infinity
        : targetFpsCap === null
          ? 0
          : Number((1000 / targetFpsCap).toFixed(3));

    return {
      mode,
      isFocused: this._isFocused,
      isHidden: this._isHidden,
      isContextLost: this._isContextLost,
      shouldRender,
      shouldTickWorld,
      targetFpsCap,
      throttleIntervalMs,
      viewport: { ...this._viewport },
      pendingResize: this._resizeTimerId !== null || this._pendingResizeDeferredForContext,
      disposed: this._disposed,
    };
  }

  getStats() {
    return { ...this._stats };
  }

  _invokeHooks(hookSet, phase, ...args) {
    for (const fn of Array.from(hookSet)) {
      try {
        fn(...args);
      } catch (err) {
        this._onError(err, { phase });
      }
    }
  }

  _syncModeAndNotify() {
    const prevMode = this._mode;
    const nextMode = this._computeMode();
    if (nextMode === prevMode) return false;
    this._mode = nextMode;
    this._lastAllowedFrameMs = -Infinity;
    const state = this.getState();
    this._invokeHooks(this._throttleHooks, 'onThrottleChange', state, prevMode);
    return true;
  }

  registerResizeHook(fn) {
    if (typeof fn !== 'function') throw new TypeError('registerResizeHook requires a function');
    this._resizeHooks.add(fn);
    return () => this._resizeHooks.delete(fn);
  }

  registerThrottleHook(fn) {
    if (typeof fn !== 'function') throw new TypeError('registerThrottleHook requires a function');
    this._throttleHooks.add(fn);
    return () => this._throttleHooks.delete(fn);
  }

  registerContextLostHook(fn) {
    if (typeof fn !== 'function') throw new TypeError('registerContextLostHook requires a function');
    this._contextLostHooks.add(fn);
    return () => this._contextLostHooks.delete(fn);
  }

  registerRecoveryHook(fn) {
    if (typeof fn !== 'function') throw new TypeError('registerRecoveryHook requires a function');
    this._recoveryHooks.add(fn);
    return () => this._recoveryHooks.delete(fn);
  }

  start() {
    if (this._disposed || this._started) return this;
    this._started = true;

    this._onWindowResize = () => this._scheduleResize();
    this._onWindowBlur = () => this._handleBlur();
    this._onWindowFocus = () => this._handleFocus();
    this._onPageHide = () => this._handleVisibility(true);
    this._onPageShow = () => this._handleVisibility(false);
    this._onVisibilityChange = () => {
      const hidden = Boolean(
        this._document &&
          (this._document.hidden === true || this._document.visibilityState === 'hidden')
      );
      this._handleVisibility(hidden);
    };
    this._onWebGLContextLost = (event) => this._handleContextLost(event);
    this._onWebGLContextRestored = (event) => this._handleContextRestored(event);

    if (this._window) {
      addTargetListener(this._window, 'resize', this._onWindowResize, { passive: true }, this._attachedListeners);
      addTargetListener(this._window, 'blur', this._onWindowBlur, undefined, this._attachedListeners);
      addTargetListener(this._window, 'focus', this._onWindowFocus, undefined, this._attachedListeners);
      addTargetListener(this._window, 'pagehide', this._onPageHide, undefined, this._attachedListeners);
      addTargetListener(this._window, 'pageshow', this._onPageShow, undefined, this._attachedListeners);
    }

    if (this._document) {
      addTargetListener(
        this._document,
        'visibilitychange',
        this._onVisibilityChange,
        undefined,
        this._attachedListeners
      );
    }

    if (this._canvas) {
      addTargetListener(
        this._canvas,
        'webglcontextlost',
        this._onWebGLContextLost,
        false,
        this._attachedListeners
      );
      addTargetListener(
        this._canvas,
        'webglcontextrestored',
        this._onWebGLContextRestored,
        false,
        this._attachedListeners
      );
    }

    const observeTarget = this._resizeContainer || this._canvas;
    const ResizeObserverCtor =
      this._window?.ResizeObserver ?? (typeof ResizeObserver === 'function' ? ResizeObserver : null);
    if (this.observeResize && observeTarget && typeof ResizeObserverCtor === 'function') {
      try {
        this._resizeObserver = new ResizeObserverCtor(() => this._scheduleResize());
        this._resizeObserver.observe(observeTarget);
      } catch (_err) {
        this._resizeObserver = null;
      }
    }

    this._stats.attachedListeners = this._attachedListeners.length;
    return this;
  }

  attach() {
    return this.start();
  }

  _scheduleResize() {
    if (this._disposed) return;
    this._stats.resizeEventsReceived += 1;

    if (this._isContextLost) {
      this._pendingResizeDeferredForContext = true;
      return;
    }

    if (this._resizeTimerId !== null) {
      this._clearTimeout(this._resizeTimerId);
      this._resizeTimerId = null;
      this._stats.resizeDebouncedDropped += 1;
    }

    if (this.resizeDebounceMs === 0) {
      this.flushResize();
      return;
    }

    this._resizeTimerId = this._setTimeout(() => {
      this._resizeTimerId = null;
      this.flushResize();
    }, this.resizeDebounceMs);
  }

  flushResize(options = {}) {
    if (this._disposed) return null;
    if (this._resizeTimerId !== null) {
      this._clearTimeout(this._resizeTimerId);
      this._resizeTimerId = null;
    }
    if (this._isContextLost) {
      this._pendingResizeDeferredForContext = true;
      return null;
    }
    this._pendingResizeDeferredForContext = false;

    const prev = this._viewport;
    const next = this.measureViewport();
    const unchanged =
      prev.width === next.width && prev.height === next.height && prev.dpr === next.dpr;

    if (unchanged && options.force !== true) {
      return null;
    }

    const payload = {
      width: next.width,
      height: next.height,
      dpr: next.dpr,
      previousWidth: prev.width,
      previousHeight: prev.height,
      previousDpr: prev.dpr,
      displayChanged: prev.dpr !== next.dpr,
      timestampMs: this._now(),
    };
    this._viewport = next;
    this._stats.resizeCallbacksFired += 1;
    this._invokeHooks(this._resizeHooks, 'onResize', payload);
    return payload;
  }

  _handleBlur() {
    if (this._disposed) return;
    this._isFocused = false;
    this._stats.blurCount += 1;
    this._syncModeAndNotify();
    this._invokeHooks(this._blurHooks, 'onBlur', this.getState());
  }

  _handleFocus() {
    if (this._disposed) return;
    this._isFocused = true;
    this._stats.focusCount += 1;
    this._syncModeAndNotify();
    this._invokeHooks(this._focusHooks, 'onFocus', this.getState());
  }

  _handleVisibility(hidden) {
    if (this._disposed) return;
    const nextHidden = Boolean(hidden);
    if (nextHidden) {
      this._stats.visibilityHiddenCount += 1;
    } else {
      this._stats.visibilityVisibleCount += 1;
    }
    this._isHidden = nextHidden;
    this._syncModeAndNotify();
    this._invokeHooks(this._visibilityHooks, 'onVisibilityChange', this.getState());
  }

  _handleContextLost(event) {
    if (this._disposed) return;
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    if (this._resizeTimerId !== null) {
      this._clearTimeout(this._resizeTimerId);
      this._resizeTimerId = null;
      this._pendingResizeDeferredForContext = true;
    }
    this._isContextLost = true;
    this._stats.contextLossCount += 1;
    this._stats.lastContextLostAtMs = this._now();
    this._syncModeAndNotify();
    this._invokeHooks(this._contextLostHooks, 'onContextLost', event || null, this.getState());
  }

  _handleContextRestored(event) {
    if (this._disposed) return;
    this._isContextLost = false;
    this._stats.contextRestoredCount += 1;
    this._stats.lastContextRestoredAtMs = this._now();
    this._syncModeAndNotify();

    const state = this.getState();
    for (const hook of Array.from(this._recoveryHooks)) {
      try {
        hook(event || null, state);
        this._stats.recoveryHooksExecuted += 1;
      } catch (err) {
        this._onError(err, { phase: 'onContextRestored' });
      }
    }

    if (this._pendingResizeDeferredForContext) {
      this.flushResize({ force: true });
    }
  }

  /**
   * Frame pacing gate for RAF loops:
   * - Returns false when disposed, context lost, or hidden (pauseOnHidden).
   * - Enforces `blurFpsCap` interval when blurred/throttled.
   * - Returns true when active (or enforces `activeFpsCap` if configured).
   */
  shouldRunFrame(nowMs = this._now()) {
    if (this._disposed) return false;
    const mode = this._mode;
    if (mode === LIFECYCLE_MODES.CONTEXT_LOST || mode === LIFECYCLE_MODES.PAUSED || mode === LIFECYCLE_MODES.DISPOSED) {
      this._stats.framesThrottledSkipped += 1;
      return false;
    }

    const cap = this._getTargetFpsCapForMode(mode);
    if (cap !== null && cap > 0) {
      const minIntervalMs = 1000 / cap;
      if (this._lastAllowedFrameMs !== -Infinity && nowMs - this._lastAllowedFrameMs < minIntervalMs - 0.01) {
        this._stats.framesThrottledSkipped += 1;
        return false;
      }
    }

    this._lastAllowedFrameMs = nowMs;
    this._stats.framesAllowed += 1;
    return true;
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._mode = LIFECYCLE_MODES.DISPOSED;

    if (this._resizeTimerId !== null) {
      this._clearTimeout(this._resizeTimerId);
      this._resizeTimerId = null;
    }
    this._pendingResizeDeferredForContext = false;

    if (this._resizeObserver) {
      try {
        this._resizeObserver.disconnect();
      } catch (_err) {
        // Ignore observer teardown error
      }
      this._resizeObserver = null;
    }

    for (let i = this._attachedListeners.length - 1; i >= 0; i -= 1) {
      const { target, eventName, handler, options } = this._attachedListeners[i];
      try {
        if (target && typeof target.removeEventListener === 'function') {
          target.removeEventListener(eventName, handler, options);
        }
      } catch (err) {
        this._onError(err, { phase: `removeEventListener:${eventName}` });
      }
    }
    this._attachedListeners.length = 0;
    this._stats.attachedListeners = 0;

    this._resizeHooks.clear();
    this._blurHooks.clear();
    this._focusHooks.clear();
    this._visibilityHooks.clear();
    this._throttleHooks.clear();
    this._contextLostHooks.clear();
    this._recoveryHooks.clear();

    this._window = null;
    this._document = null;
    this._canvas = null;
    this._resizeContainer = null;
    this._started = false;
  }
}

export function createLifecycleGuard(options = {}) {
  return new LifecycleGuard(options);
}
