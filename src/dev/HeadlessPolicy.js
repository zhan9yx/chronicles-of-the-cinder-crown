/**
 * @file src/dev/HeadlessPolicy.js
 * WP-00-06 Headless execution and frame-loop policy isolation.
 *
 * Root cause addressed (src/main.js:720-724, 1143-1154, 10232-10244):
 * Previously, `CinderCrownSteamApp._tick()` unconditionally halted the RAF loop
 * after 3 frames whenever `_isHeadless` was true (`_headlessFramesRendered >= 3`).
 * That prevented real Playwright / Headless Chromium performance regressions
 * from running continuous multi-minute (>= 3,600 frame) benchmarks.
 *
 * Policy invariants:
 * - Default `maxFrames` is ALWAYS `Infinity`, including under Headless Chromium,
 *   Playwright, WebDriver, and `unused.url`.
 * - Frame capping ONLY activates when explicitly requested via query parameter
 *   `?headlessMaxFrames=N` or environment variable `CINDER_HEADLESS_MAX_FRAMES=N`,
 *   where `N` is a strictly positive integer (>= 1).
 * - `shouldStopAtFrame(frameIndex, policy)` returns `false` for all finite frames
 *   under the default policy and `true` only once an explicit cap is reached.
 */

export const HEADLESS_QUERY_PARAM = 'headlessMaxFrames';
export const HEADLESS_ENV_VAR = 'CINDER_HEADLESS_MAX_FRAMES';
export const HEADLESS_VITE_ENV_VAR = 'VITE_CINDER_HEADLESS_MAX_FRAMES';
export const DEFAULT_HEADLESS_MAX_FRAMES = Infinity;
export const MIN_CONTINUOUS_REGRESSION_FRAMES = 3600;

const HEADLESS_UA_PATTERN = /HeadlessChrome|Playwright|Puppeteer|PhantomJS|\bHeadless\b/i;
const POSITIVE_INT_PATTERN = /^\d+$/;
const EXPLICIT_UNLIMITED_TOKENS = new Set(['infinity', 'inf', 'none', 'unlimited', 'off', 'false']);

function readDefaultSearch() {
  if (typeof location !== 'undefined' && typeof location.search === 'string') {
    return location.search;
  }
  return '';
}

function readDefaultHostname() {
  if (typeof location !== 'undefined' && typeof location.hostname === 'string') {
    return location.hostname;
  }
  return '';
}

function readDefaultUserAgent() {
  if (typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string') {
    return navigator.userAgent;
  }
  return '';
}

function readDefaultWebdriver() {
  if (typeof navigator !== 'undefined') {
    return Boolean(navigator.webdriver);
  }
  return false;
}

function readDefaultEnv() {
  const merged = {};
  if (typeof process !== 'undefined' && process && process.env && typeof process.env === 'object') {
    Object.assign(merged, process.env);
  }
  if (typeof import.meta !== 'undefined' && import.meta && import.meta.env && typeof import.meta.env === 'object') {
    Object.assign(merged, import.meta.env);
  }
  return merged;
}

function toSearchParams(search) {
  if (search instanceof URLSearchParams) {
    return search;
  }
  if (typeof search !== 'string' || search.length === 0) {
    return new URLSearchParams('');
  }
  const qIndex = search.indexOf('?');
  const normalized = qIndex >= 0 ? search.slice(qIndex + 1) : search;
  return new URLSearchParams(normalized);
}

function isTruthyFlag(value) {
  if (value === true || value === 1) return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim().toLowerCase();
  return trimmed === '1' || trimmed === 'true' || trimmed === 'yes';
}

/**
 * Parse an explicit positive integer frame cap (`>= 1`).
 * Rejects `0`, negative numbers, floats, trailing garbage, and non-numeric strings.
 *
 * @param {unknown} rawValue
 * @returns {number | null} Positive integer cap or null if not a valid cap.
 */
export function parseHeadlessMaxFrames(rawValue) {
  if (typeof rawValue === 'number') {
    if (Number.isSafeInteger(rawValue) && rawValue >= 1) {
      return rawValue;
    }
    return null;
  }
  if (typeof rawValue !== 'string') {
    return null;
  }
  const trimmed = rawValue.trim();
  if (!trimmed || !POSITIVE_INT_PATTERN.test(trimmed)) {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
}

function isExplicitUnlimitedToken(rawValue) {
  if (rawValue === Infinity) return true;
  if (typeof rawValue !== 'string') return false;
  return EXPLICIT_UNLIMITED_TOKENS.has(rawValue.trim().toLowerCase());
}

/**
 * Detect whether the current runtime resembles a headless browser or automated
 * WebDriver session. Detection NEVER implies a frame cap on its own.
 *
 * @param {object} [options]
 * @param {string} [options.userAgent]
 * @param {boolean} [options.webdriver]
 * @param {string} [options.hostname]
 * @param {Record<string, unknown>} [options.env]
 * @returns {boolean}
 */
export function detectHeadlessEnvironment(options = {}) {
  const safeOptions = options && typeof options === 'object' ? options : {};
  const userAgent =
    safeOptions.userAgent !== undefined ? String(safeOptions.userAgent || '') : readDefaultUserAgent();
  const webdriver =
    safeOptions.webdriver !== undefined ? Boolean(safeOptions.webdriver) : readDefaultWebdriver();
  const hostname =
    safeOptions.hostname !== undefined ? String(safeOptions.hostname || '') : readDefaultHostname();
  const env =
    safeOptions.env !== undefined && safeOptions.env !== null && typeof safeOptions.env === 'object'
      ? safeOptions.env
      : readDefaultEnv();

  if (webdriver) return true;
  if (HEADLESS_UA_PATTERN.test(userAgent)) return true;
  if (hostname === 'unused.url') return true;
  if (isTruthyFlag(env.CINDER_HEADLESS)) return true;
  return false;
}

/**
 * Resolve the immutable headless execution policy for the current runtime.
 *
 * Default behavior for all runtimes (including standard Headless Chromium and
 * Playwright performance benchmarks):
 *   - `maxFrames`: `Infinity`
 *   - `hasExplicitFrameCap`: `false`
 *   - `capSource`: `'none'`
 *
 * Frame capping ONLY activates when explicitly configured via:
 *   1. Query parameter `?headlessMaxFrames=N` (highest priority)
 *   2. Env variable `CINDER_HEADLESS_MAX_FRAMES=N` (or `VITE_CINDER_HEADLESS_MAX_FRAMES=N`)
 *
 * @param {object} [options]
 * @param {string | URLSearchParams} [options.search]
 * @param {Record<string, unknown>} [options.env]
 * @param {string} [options.userAgent]
 * @param {boolean} [options.webdriver]
 * @param {string} [options.hostname]
 * @returns {Readonly<{
 *   isHeadless: boolean,
 *   maxFrames: number,
 *   hasExplicitFrameCap: boolean,
 *   capSource: 'none' | 'query' | 'env' | 'query_unlimited',
 *   pauseOnFrameCap: boolean,
 *   muteAudio: boolean,
 *   disableAutosave: boolean,
 *   allowInteractiveResume: boolean,
 *   continuousBenchmarkSafe: boolean
 * }>}
 */
export function resolveHeadlessPolicy(options = {}) {
  const safeOptions = options && typeof options === 'object' ? options : {};
  const search = safeOptions.search !== undefined ? safeOptions.search : readDefaultSearch();
  const env =
    safeOptions.env !== undefined && safeOptions.env !== null && typeof safeOptions.env === 'object'
      ? safeOptions.env
      : readDefaultEnv();
  const userAgent =
    safeOptions.userAgent !== undefined ? String(safeOptions.userAgent || '') : readDefaultUserAgent();
  const webdriver =
    safeOptions.webdriver !== undefined ? Boolean(safeOptions.webdriver) : readDefaultWebdriver();
  const hostname =
    safeOptions.hostname !== undefined ? String(safeOptions.hostname || '') : readDefaultHostname();

  const isHeadless = detectHeadlessEnvironment({ userAgent, webdriver, hostname, env });
  const params = toSearchParams(search);

  let maxFrames = DEFAULT_HEADLESS_MAX_FRAMES;
  let capSource = 'none';

  const hasQueryParam = params.has(HEADLESS_QUERY_PARAM);
  const rawQueryCap = hasQueryParam ? params.get(HEADLESS_QUERY_PARAM) : null;
  const parsedQueryCap = hasQueryParam ? parseHeadlessMaxFrames(rawQueryCap) : null;

  if (parsedQueryCap !== null) {
    maxFrames = parsedQueryCap;
    capSource = 'query';
  } else if (hasQueryParam && isExplicitUnlimitedToken(rawQueryCap)) {
    maxFrames = DEFAULT_HEADLESS_MAX_FRAMES;
    capSource = 'query_unlimited';
  } else {
    const rawEnvCap =
      env[HEADLESS_ENV_VAR] !== undefined ? env[HEADLESS_ENV_VAR] : env[HEADLESS_VITE_ENV_VAR];
    const parsedEnvCap = parseHeadlessMaxFrames(rawEnvCap);
    if (parsedEnvCap !== null) {
      maxFrames = parsedEnvCap;
      capSource = 'env';
    }
  }

  const hasExplicitFrameCap = Number.isFinite(maxFrames);

  return Object.freeze({
    isHeadless,
    maxFrames,
    hasExplicitFrameCap,
    capSource,
    pauseOnFrameCap: hasExplicitFrameCap,
    muteAudio: isHeadless,
    disableAutosave: isHeadless,
    allowInteractiveResume: true,
    continuousBenchmarkSafe: !hasExplicitFrameCap,
  });
}

/**
 * Determine whether the master frame loop should stop at `frameIndex` under `policy`.
 *
 * Works consistently with both:
 * - 1-based rendered frame counts (matching `src/main.js` `_headlessFramesRendered`
 *   after incrementing: frames 1..N-1 continue, frame N stops -> exact total N frames).
 * - 0-based pre-render frame indices (frames 0..N-1 render, frame N stops -> exact total N frames).
 *
 * Under the default policy (`maxFrames === Infinity`), always returns `false`.
 *
 * @param {number} frameIndex
 * @param {{ maxFrames?: number } | null | undefined} policy
 * @returns {boolean}
 */
export function shouldStopAtFrame(frameIndex, policy) {
  if (!policy || typeof policy !== 'object') {
    return false;
  }
  const maxFrames = policy.maxFrames;
  if (typeof maxFrames !== 'number' || !Number.isFinite(maxFrames) || maxFrames < 1) {
    return false;
  }
  if (typeof frameIndex !== 'number' || !Number.isFinite(frameIndex) || frameIndex < 0) {
    return false;
  }
  return frameIndex >= maxFrames;
}

/**
 * Lightweight stateful frame-cap guard that replaces the hardcoded 3-frame
 * stop inside `CinderCrownSteamApp._tick()` (src/main.js:10233-10239).
 *
 * @param {ReturnType<typeof resolveHeadlessPolicy>} [policy]
 */
export function createHeadlessFrameGuard(policy = resolveHeadlessPolicy()) {
  let framesRendered = 0;
  let paused = false;

  return {
    policy,
    get framesRendered() {
      return framesRendered;
    },
    get paused() {
      return paused;
    },
    /**
     * Record a rendered frame and evaluate whether the loop should stop scheduling
     * further RAF callbacks.
     */
    recordFrame() {
      framesRendered += 1;
      const stop = shouldStopAtFrame(framesRendered, policy);
      if (stop) {
        paused = true;
      }
      return {
        frameIndex: framesRendered,
        shouldStop: stop,
        paused,
      };
    },
    /**
     * Resume a loop that paused after reaching an explicit frame cap.
     *
     * @returns {boolean} `true` if transitioned from paused to active.
     */
    resume() {
      if (!paused) return false;
      paused = false;
      return true;
    },
    reset() {
      framesRendered = 0;
      paused = false;
    },
  };
}
