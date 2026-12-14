/**
 * @file src/engine/RenderBudget.js
 * WP-01-02 Deterministic Retina DPR, Shadow Map, Post-Processing, and GPU RenderBudget.
 *
 * Enforces blueprint GPU budgets across three deterministic quality tiers (`LOW`, `STANDARD`, `HIGH`)
 * aligned with `src/contracts/Performance.d.ts` (`QualityTier` & `BudgetProfile`):
 *
 * - `STANDARD` (default on macOS Retina & standard startup):
 *   - `dpr: 1.0` -> 1440x900 CSS renders exact 1440x900 = 1,296,000 internal pixels instead of
 *     5,184,000 at DPR 2 (4x fill-rate reduction), while CSS viewport dimensions stay untouched so
 *     DOM/UI text remains native Retina crisp.
 *   - `shadowMapSize: 1024`, `shadowUpdatePolicy: 'dirty'`
 *   - `bloomEnabled: false` (zero idle EffectComposer / UnrealBloomPass RenderTarget VRAM)
 *   - `maxDrawCalls: 220`, `maxShadowCalls: 60`, `maxTransparentPasses: 2`
 * - `LOW`:
 *   - `dpr: 0.85`, `shadowMapSize: 512`, `shadowUpdatePolicy: 'dirty'`, `bloomEnabled: false`
 *   - `maxDrawCalls: 160`, `maxShadowCalls: 36`, `maxTransparentPasses: 1`
 * - `HIGH`:
 *   - `dpr: Math.min(deviceDpr, 1.5)`, `shadowMapSize: 2048`, `shadowUpdatePolicy: 'dirty'`
 *   - `bloomEnabled: true` (bounded half-resolution pass capped at 1280x720)
 *   - `maxDrawCalls: 350`, `maxShadowCalls: 100`, `maxTransparentPasses: 4`
 *
 * Zero external dependencies — safe to import in Node.js unit tests and browser/Vite/Tauri runtimes.
 */

export const RENDER_QUALITY_TIER = Object.freeze({
  LOW: 'low',
  STANDARD: 'standard',
  HIGH: 'high',
});

export const DEFAULT_RENDER_QUALITY_TIER = RENDER_QUALITY_TIER.STANDARD;

export const RENDER_QUALITY_TIER_ORDER = Object.freeze([
  RENDER_QUALITY_TIER.LOW,
  RENDER_QUALITY_TIER.STANDARD,
  RENDER_QUALITY_TIER.HIGH,
]);

const TIER_ALIAS_MAP = Object.freeze({
  low: RENDER_QUALITY_TIER.LOW,
  fast: RENDER_QUALITY_TIER.LOW,
  performance: RENDER_QUALITY_TIER.LOW,
  potato: RENDER_QUALITY_TIER.LOW,
  standard: RENDER_QUALITY_TIER.STANDARD,
  balanced: RENDER_QUALITY_TIER.STANDARD,
  medium: RENDER_QUALITY_TIER.STANDARD,
  normal: RENDER_QUALITY_TIER.STANDARD,
  default: RENDER_QUALITY_TIER.STANDARD,
  high: RENDER_QUALITY_TIER.HIGH,
  cinematic: RENDER_QUALITY_TIER.HIGH,
  ultra: RENDER_QUALITY_TIER.HIGH,
});

/**
 * Frozen acceptance BudgetProfile entries matching `src/contracts/Performance.d.ts`
 * and Section 1.0.2 of V19_DEEP_AUDIT_AND_REMEDIATION_PLAN.md.
 */
export const BUDGET_PROFILES = Object.freeze({
  low: Object.freeze({
    tier: 'low',
    coldBootTitleMaxMs: 2000,
    worldReadyMaxMs: 3000,
    minSteadyFps: 60,
    p95FrameMaxMs: 16.7,
    p99FrameMaxMs: 25,
    worldCpuMaxMs: 2.5,
    physicsMaxMs: 1.5,
    uiUpdateP95MaxMs: 2,
    gpuFrameMaxMs: 9,
    maxDrawCalls: 160,
    maxVisibleTriangles: 350000,
    maxShadowCalls: 36,
    maxEstimatedGpuMib: 256,
    maxSteadyJsHeapMib: 300,
    maxLongTaskMs: 50,
    titleWorldTicksAllowed: 0,
    bootIconRasterizationsAllowed: 0,
  }),
  standard: Object.freeze({
    tier: 'standard',
    coldBootTitleMaxMs: 2000,
    worldReadyMaxMs: 3000,
    minSteadyFps: 60,
    p95FrameMaxMs: 16.7,
    p99FrameMaxMs: 25,
    worldCpuMaxMs: 3,
    physicsMaxMs: 2,
    uiUpdateP95MaxMs: 2,
    gpuFrameMaxMs: 11,
    maxDrawCalls: 220,
    maxVisibleTriangles: 600000,
    maxShadowCalls: 60,
    maxEstimatedGpuMib: 384,
    maxSteadyJsHeapMib: 350,
    maxLongTaskMs: 50,
    titleWorldTicksAllowed: 0,
    bootIconRasterizationsAllowed: 0,
  }),
  high: Object.freeze({
    tier: 'high',
    coldBootTitleMaxMs: 3000,
    worldReadyMaxMs: 5000,
    minSteadyFps: 60,
    p95FrameMaxMs: 16.7,
    p99FrameMaxMs: 30,
    worldCpuMaxMs: 4,
    physicsMaxMs: 3,
    uiUpdateP95MaxMs: 3,
    gpuFrameMaxMs: 13,
    maxDrawCalls: 350,
    maxVisibleTriangles: 1000000,
    maxShadowCalls: 100,
    maxEstimatedGpuMib: 640,
    maxSteadyJsHeapMib: 500,
    maxLongTaskMs: 50,
    titleWorldTicksAllowed: 0,
    bootIconRasterizationsAllowed: 0,
  }),
});

const LOW_PRESET = Object.freeze({
  id: 'LOW',
  tier: RENDER_QUALITY_TIER.LOW,
  label: 'Low',
  dpr: 0.85,
  maxDpr: 0.85,
  minDpr: 0.5,
  pixelBudget: 1_100_000,
  antialias: false,
  shadowEnabled: true,
  shadowMapSize: 512,
  shadowUpdatePolicy: 'dirty',
  shadowThresholds: Object.freeze({
    sunDirAngleRad: 0.008,
    cameraMoveMeters: 0.75,
    targetMoveMeters: 0.50,
    subjectMoveMeters: 0.25,
    frustumDeltaMeters: 0.25,
  }),
  bloomEnabled: false,
  bloomResolutionScale: 0,
  bloomMaxWidth: 0,
  bloomMaxHeight: 0,
  useComposer: false,
  maxDrawCalls: 160,
  maxShadowCalls: 36,
  maxTransparentPasses: 1,
  maxVisibleTriangles: 350_000,
  foliageDensityScale: 0.35,
  waterQualityLevel: 0,
  budgetProfile: BUDGET_PROFILES.low,
});

const STANDARD_PRESET = Object.freeze({
  id: 'STANDARD',
  tier: RENDER_QUALITY_TIER.STANDARD,
  label: 'Standard',
  dpr: 1.0,
  maxDpr: 1.0,
  minDpr: 0.5,
  // 1920x1080 internal pixel ceiling: 1440x900 Retina renders at exact DPR 1.0 (1,296,000 px),
  // while 4K fullscreen viewports automatically clamp via dpr <= sqrt(pixelBudget / (w * h)).
  pixelBudget: 2_073_600,
  antialias: false,
  shadowEnabled: true,
  shadowMapSize: 1024,
  shadowUpdatePolicy: 'dirty',
  shadowThresholds: Object.freeze({
    sunDirAngleRad: 0.004,
    cameraMoveMeters: 0.45,
    targetMoveMeters: 0.30,
    subjectMoveMeters: 0.15,
    frustumDeltaMeters: 0.10,
  }),
  bloomEnabled: false,
  bloomResolutionScale: 0,
  bloomMaxWidth: 0,
  bloomMaxHeight: 0,
  useComposer: false,
  maxDrawCalls: 220,
  maxShadowCalls: 60,
  maxTransparentPasses: 2,
  maxVisibleTriangles: 600_000,
  foliageDensityScale: 0.55,
  waterQualityLevel: 1,
  budgetProfile: BUDGET_PROFILES.standard,
});

const HIGH_PRESET = Object.freeze({
  id: 'HIGH',
  tier: RENDER_QUALITY_TIER.HIGH,
  label: 'High',
  dpr: 1.5,
  maxDpr: 1.5,
  minDpr: 0.5,
  // 2560x1440 internal pixel ceiling: 1440x900 Retina renders at DPR 1.5 (2160x1350 = 2,916,000 px).
  pixelBudget: 3_686_400,
  antialias: true,
  shadowEnabled: true,
  shadowMapSize: 2048,
  shadowUpdatePolicy: 'dirty',
  shadowThresholds: Object.freeze({
    sunDirAngleRad: 0.002,
    cameraMoveMeters: 0.25,
    targetMoveMeters: 0.15,
    subjectMoveMeters: 0.08,
    frustumDeltaMeters: 0.05,
  }),
  bloomEnabled: true,
  bloomResolutionScale: 0.5,
  bloomMaxWidth: 1280,
  bloomMaxHeight: 720,
  useComposer: true,
  maxDrawCalls: 350,
  maxShadowCalls: 100,
  maxTransparentPasses: 4,
  maxVisibleTriangles: 1_000_000,
  foliageDensityScale: 0.85,
  waterQualityLevel: 2,
  budgetProfile: BUDGET_PROFILES.high,
});

/**
 * Deterministic quality tier lookup supporting both canonical lowercase keys (`low`, `standard`, `high`)
 * and uppercase blueprint identifiers (`LOW`, `STANDARD`, `HIGH`).
 */
export const RENDER_QUALITY_TIERS = Object.freeze({
  low: LOW_PRESET,
  standard: STANDARD_PRESET,
  high: HIGH_PRESET,
  LOW: LOW_PRESET,
  STANDARD: STANDARD_PRESET,
  HIGH: HIGH_PRESET,
});

/**
 * Check whether `value` maps directly to one of the three canonical quality tiers.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidRenderQualityTier(value) {
  if (typeof value !== 'string') return false;
  const key = value.trim().toLowerCase();
  return key === 'low' || key === 'standard' || key === 'high';
}

/**
 * Normalize a tier string or alias into `'low' | 'standard' | 'high'`.
 *
 * @param {unknown} tier
 * @param {'low' | 'standard' | 'high'} [fallback='standard']
 * @returns {'low' | 'standard' | 'high'}
 */
export function normalizeRenderQualityTier(tier, fallback = DEFAULT_RENDER_QUALITY_TIER) {
  const safeFallback =
    typeof fallback === 'string' && TIER_ALIAS_MAP[fallback.trim().toLowerCase()]
      ? TIER_ALIAS_MAP[fallback.trim().toLowerCase()]
      : DEFAULT_RENDER_QUALITY_TIER;

  if (typeof tier !== 'string') {
    return safeFallback;
  }
  const normalized = TIER_ALIAS_MAP[tier.trim().toLowerCase()];
  return normalized || safeFallback;
}

/**
 * Resolve the initial startup quality tier from SceneRenderer3D options.
 *
 * Defaults to `STANDARD` on Retina and standard hardware startup, even when legacy
 * callers pass `{ highQuality: true }` without an explicit `qualityTier`.
 *
 * @param {object} [options={}]
 * @returns {'low' | 'standard' | 'high'}
 */
export function resolveInitialQualityTier(options = {}) {
  if (options && typeof options === 'object') {
    const explicit = options.qualityTier ?? options.renderQualityTier ?? options.tier;
    if (explicit !== undefined && explicit !== null && explicit !== '') {
      return normalizeRenderQualityTier(explicit, DEFAULT_RENDER_QUALITY_TIER);
    }
    if (options.highQuality === false) {
      return RENDER_QUALITY_TIER.LOW;
    }
  }
  return DEFAULT_RENDER_QUALITY_TIER;
}

/**
 * Retrieve the frozen preset object for a quality tier.
 *
 * @param {unknown} tier
 * @returns {typeof STANDARD_PRESET}
 */
export function getRenderQualityPreset(tier) {
  const canonical = normalizeRenderQualityTier(tier);
  return RENDER_QUALITY_TIERS[canonical];
}

/**
 * Retrieve the frozen `BudgetProfile` contract for a quality tier.
 *
 * @param {unknown} tier
 * @returns {import('../contracts/Performance.d.ts').BudgetProfile}
 */
export function getBudgetProfile(tier) {
  return getRenderQualityPreset(tier).budgetProfile;
}

/**
 * Compute deterministic effective WebGL pixelRatio for a given quality tier, CSS viewport,
 * and device pixel ratio, enforcing both the tier DPR cap and `dpr <= sqrt(pixelBudget / (w * h))`.
 *
 * @param {unknown} tier
 * @param {number} cssWidth
 * @param {number} cssHeight
 * @param {number} [devicePixelRatio=1]
 * @param {{ pixelBudget?: number }} [options={}]
 * @returns {number}
 */
export function resolveEffectiveDpr(
  tier,
  cssWidth,
  cssHeight,
  devicePixelRatio = 1,
  options = {}
) {
  const preset = getRenderQualityPreset(tier);
  const w = Math.max(1, Math.floor(Number(cssWidth) || 1280));
  const h = Math.max(1, Math.floor(Number(cssHeight) || 720));
  const rawDpr =
    Number.isFinite(Number(devicePixelRatio)) && Number(devicePixelRatio) > 0
      ? Number(devicePixelRatio)
      : 1;

  // LOW: 0.85, STANDARD: 1.0, HIGH: Math.min(deviceDpr, 1.5)
  const dprByDevice = Math.min(rawDpr, preset.dpr);

  const pixelBudget =
    typeof options.pixelBudget === 'number' &&
    Number.isFinite(options.pixelBudget) &&
    options.pixelBudget > 0
      ? options.pixelBudget
      : preset.pixelBudget;

  const cssPixels = w * h;
  const budgetMaxDpr = pixelBudget > 0 ? Math.sqrt(pixelBudget / cssPixels) : Infinity;

  if (budgetMaxDpr < dprByDevice) {
    // The quality floor cannot override a hard pixel ceiling on 5K/6K displays.
    const clamped = budgetMaxDpr;
    // Floor to 4 decimal places so internalWidth * internalHeight never exceeds pixelBudget
    return Math.floor(clamped * 10000) / 10000;
  }

  return dprByDevice;
}

/**
 * Compute complete deterministic viewport, internal pixel count, shadow map size,
 * bounded half-res bloom resolution, and analytical GPU framebuffer memory estimate.
 *
 * CSS layout size (`cssWidth x cssHeight`) is NEVER reduced; only the WebGL drawing
 * buffer resolution is bounded via `effectiveDpr`.
 *
 * @param {unknown} tier
 * @param {number} cssWidth
 * @param {number} cssHeight
 * @param {number} [devicePixelRatio=1]
 * @param {{ pixelBudget?: number, maxTextureSize?: number }} [options={}]
 */
export function computeViewportBudget(
  tier,
  cssWidth,
  cssHeight,
  devicePixelRatio = 1,
  options = {}
) {
  const preset = getRenderQualityPreset(tier);
  const cssW = Math.max(1, Math.floor(Number(cssWidth) || 1280));
  const cssH = Math.max(1, Math.floor(Number(cssHeight) || 720));
  const deviceDpr =
    Number.isFinite(Number(devicePixelRatio)) && Number(devicePixelRatio) > 0
      ? Number(devicePixelRatio)
      : 1;

  const pixelBudget =
    typeof options.pixelBudget === 'number' &&
    Number.isFinite(options.pixelBudget) &&
    options.pixelBudget > 0
      ? options.pixelBudget
      : preset.pixelBudget;

  const maxTextureSize =
    typeof options.maxTextureSize === 'number' &&
    Number.isFinite(options.maxTextureSize) &&
    options.maxTextureSize > 0
      ? Math.floor(options.maxTextureSize)
      : 4096;

  const dprByDevice = Math.min(deviceDpr, preset.dpr);
  const effectiveDpr = resolveEffectiveDpr(preset.tier, cssW, cssH, deviceDpr, { pixelBudget });
  const pixelBudgetClamped = effectiveDpr < dprByDevice - 1e-6;

  const internalWidth = Math.max(1, Math.floor(cssW * effectiveDpr));
  const internalHeight = Math.max(1, Math.floor(cssH * effectiveDpr));
  const internalPixels = internalWidth * internalHeight;

  const nativeWidth = Math.max(1, Math.floor(cssW * deviceDpr));
  const nativeHeight = Math.max(1, Math.floor(cssH * deviceDpr));
  const nativePixels = nativeWidth * nativeHeight;
  const pixelSavingsRatio = internalPixels > 0 ? nativePixels / internalPixels : 1;

  const shadowMapSize =
    preset.shadowEnabled && preset.shadowMapSize > 0
      ? Math.min(maxTextureSize, preset.shadowMapSize)
      : 0;

  let bloomWidth = 0;
  let bloomHeight = 0;
  if (preset.bloomEnabled && preset.bloomResolutionScale > 0) {
    const rawBloomW = Math.round(internalWidth * preset.bloomResolutionScale);
    const rawBloomH = Math.round(internalHeight * preset.bloomResolutionScale);
    const maxBW = preset.bloomMaxWidth > 0 ? preset.bloomMaxWidth : rawBloomW;
    const maxBH = preset.bloomMaxHeight > 0 ? preset.bloomMaxHeight : rawBloomH;
    // Clamp >= 32 so UnrealBloomPass's 5-mip chain (width / 32) never divides by zero
    bloomWidth = Math.max(32, Math.min(maxBW, rawBloomW));
    bloomHeight = Math.max(32, Math.min(maxBH, rawBloomH));
  }

  // Analytical framebuffer + shadow + optional composer/bloom memory estimate (bytes)
  // Default swapchain RGBA8 (4B) + D24S8 (4B) = 8B/pixel
  let estimatedFramebufferBytes = internalPixels * 8;
  // Shadow map D24/D32F (4B/texel)
  if (shadowMapSize > 0) {
    estimatedFramebufferBytes += shadowMapSize * shadowMapSize * 4;
  }
  // Composer ping-pong RGBA16F (2 * 8B/px) + depth (4B/px) + 5-mip bounded half-res Bloom pyramid
  if (preset.bloomEnabled && bloomWidth > 0 && bloomHeight > 0) {
    estimatedFramebufferBytes += internalPixels * 20;
    // Bright pass + H/V 5-mip pyramid geometric series (~1.333 * (1 + 2) * 8B/px)
    estimatedFramebufferBytes += Math.round(bloomWidth * bloomHeight * 8 * 3.66);
  }

  return {
    tier: preset.tier,
    tierId: preset.id,
    cssWidth: cssW,
    cssHeight: cssH,
    cssPixels: cssW * cssH,
    devicePixelRatio: deviceDpr,
    tierMaxDpr: preset.dpr,
    pixelBudget,
    pixelBudgetClamped,
    effectiveDpr,
    internalWidth,
    internalHeight,
    internalPixels,
    nativeWidth,
    nativeHeight,
    nativePixels,
    pixelSavingsRatio,
    bloomEnabled: preset.bloomEnabled,
    bloomWidth,
    bloomHeight,
    shadowEnabled: preset.shadowEnabled && shadowMapSize > 0,
    shadowMapSize,
    shadowUpdatePolicy: preset.shadowUpdatePolicy,
    maxDrawCalls: preset.maxDrawCalls,
    maxShadowCalls: preset.maxShadowCalls,
    maxTransparentPasses: preset.maxTransparentPasses,
    estimatedFramebufferBytes,
  };
}

/**
 * Zero-allocation dirty-triggered shadow map update tracker.
 *
 * Tracks committed last-rendered sun direction, camera position, camera target,
 * primary subject/player anchor, shadow frustum half-extent, shadow map size,
 * and subterranean mode against configurable per-tier movement thresholds.
 *
 * Static scenes skip redundant shadow renders completely (`shouldUpdate === false`),
 * while sun/camera/player movements beyond threshold or explicit `markDirty()` trigger
 * a clean one-shot shadow re-render (`renderer.shadowMap.needsUpdate = true`).
 */
export class DirtyShadowTracker {
  /**
   * @param {{
   *   policy?: 'dirty' | 'always' | 'off',
   *   thresholds?: Partial<typeof STANDARD_PRESET.shadowThresholds>
   * }} [options={}]
   */
  constructor(options = {}) {
    this.policy = options.policy || 'dirty';
    this.thresholds = {
      sunDirAngleRad: STANDARD_PRESET.shadowThresholds.sunDirAngleRad,
      cameraMoveMeters: STANDARD_PRESET.shadowThresholds.cameraMoveMeters,
      targetMoveMeters: STANDARD_PRESET.shadowThresholds.targetMoveMeters,
      subjectMoveMeters: STANDARD_PRESET.shadowThresholds.subjectMoveMeters,
      frustumDeltaMeters: STANDARD_PRESET.shadowThresholds.frustumDeltaMeters,
    };

    this._sunDirDeltaSq = 0;
    this._camMoveSq = 0;
    this._targetMoveSq = 0;
    this._subjectMoveSq = 0;
    this._frustumDelta = 0;
    this.setThresholds(options.thresholds || this.thresholds);

    this._hasRendered = false;
    this._forceDirty = true;
    this._pendingReason = 'initial';

    // Last-rendered committed baseline (flat primitives -> zero GC)
    this._sunX = 0;
    this._sunY = 1;
    this._sunZ = 0;
    this._camX = 0;
    this._camY = 0;
    this._camZ = 0;
    this._targetX = 0;
    this._targetY = 0;
    this._targetZ = 0;
    this._hasSubject = false;
    this._subX = 0;
    this._subY = 0;
    this._subZ = 0;
    this._frustumHalfExtent = 0;
    this._shadowMapSize = 0;
    this._underground = false;

    // Telemetry counters
    this.totalEvaluations = 0;
    this.renderCount = 0;
    this.skipCount = 0;
    this.lastDirtyReason = null;
    this.lastUpdateNeeded = false;
  }

  /**
   * Update dirty detection thresholds without allocating per frame.
   *
   * @param {Partial<typeof STANDARD_PRESET.shadowThresholds>} nextThresholds
   */
  setThresholds(nextThresholds = {}) {
    if (!nextThresholds || typeof nextThresholds !== 'object') return;
    if (Number.isFinite(nextThresholds.sunDirAngleRad) && nextThresholds.sunDirAngleRad >= 0) {
      this.thresholds.sunDirAngleRad = nextThresholds.sunDirAngleRad;
    }
    if (Number.isFinite(nextThresholds.cameraMoveMeters) && nextThresholds.cameraMoveMeters >= 0) {
      this.thresholds.cameraMoveMeters = nextThresholds.cameraMoveMeters;
    }
    if (Number.isFinite(nextThresholds.targetMoveMeters) && nextThresholds.targetMoveMeters >= 0) {
      this.thresholds.targetMoveMeters = nextThresholds.targetMoveMeters;
    }
    if (Number.isFinite(nextThresholds.subjectMoveMeters) && nextThresholds.subjectMoveMeters >= 0) {
      this.thresholds.subjectMoveMeters = nextThresholds.subjectMoveMeters;
    }
    if (Number.isFinite(nextThresholds.frustumDeltaMeters) && nextThresholds.frustumDeltaMeters >= 0) {
      this.thresholds.frustumDeltaMeters = nextThresholds.frustumDeltaMeters;
    }

    // Chord-length squared for unit vectors: ||u - v||^2 = 2 - 2 * cos(theta)
    const ang = this.thresholds.sunDirAngleRad;
    this._sunDirDeltaSq = Math.max(0, 2 - 2 * Math.cos(ang));
    this._camMoveSq = this.thresholds.cameraMoveMeters * this.thresholds.cameraMoveMeters;
    this._targetMoveSq = this.thresholds.targetMoveMeters * this.thresholds.targetMoveMeters;
    this._subjectMoveSq = this.thresholds.subjectMoveMeters * this.thresholds.subjectMoveMeters;
    this._frustumDelta = this.thresholds.frustumDeltaMeters;
  }

  /**
   * Switch shadow update policy (`'dirty' | 'always' | 'off'`).
   *
   * @param {'dirty' | 'always' | 'off'} policy
   */
  setPolicy(policy) {
    const next = policy === 'always' || policy === 'off' ? policy : 'dirty';
    if (next !== this.policy) {
      this.policy = next;
      if (next !== 'off') {
        this.markDirty('policy_change');
      }
    }
  }

  /**
   * Explicitly invalidate the cached shadow map so the next render refreshes it.
   *
   * @param {string} [reason='manual']
   */
  markDirty(reason = 'manual') {
    this._forceDirty = true;
    this._pendingReason = typeof reason === 'string' && reason ? reason : 'manual';
  }

  /**
   * Reset baseline and optionally clear telemetry counters.
   *
   * @param {boolean} [resetCounters=false]
   */
  reset(resetCounters = false) {
    this._hasRendered = false;
    this._forceDirty = true;
    this._pendingReason = 'initial';
    this.lastDirtyReason = null;
    this.lastUpdateNeeded = false;
    if (resetCounters) {
      this.totalEvaluations = 0;
      this.renderCount = 0;
      this.skipCount = 0;
    }
  }

  /**
   * Hot-path, zero-allocation evaluation and baseline commit.
   *
   * @returns {boolean} True when shadow map must be re-rendered on this frame.
   */
  evaluateAndCommit(
    sunX,
    sunY,
    sunZ,
    camX,
    camY,
    camZ,
    targetX,
    targetY,
    targetZ,
    hasSubject,
    subX,
    subY,
    subZ,
    frustumHalfExtent,
    shadowMapSize,
    underground,
    movementInterval = 1
  ) {
    this.totalEvaluations += 1;

    if (this.policy === 'off' || shadowMapSize <= 0) {
      this.skipCount += 1;
      this.lastUpdateNeeded = false;
      this.lastDirtyReason = null;
      return false;
    }

    // Normalize sun vector defensively so callers passing non-unit sun offsets stay accurate
    let nSunX = Number.isFinite(sunX) ? sunX : 0;
    let nSunY = Number.isFinite(sunY) ? sunY : 1;
    let nSunZ = Number.isFinite(sunZ) ? sunZ : 0;
    const sunLenSq = nSunX * nSunX + nSunY * nSunY + nSunZ * nSunZ;
    if (sunLenSq > 1e-12) {
      const invLen = 1 / Math.sqrt(sunLenSq);
      nSunX *= invLen;
      nSunY *= invLen;
      nSunZ *= invLen;
    } else {
      nSunX = 0;
      nSunY = 1;
      nSunZ = 0;
    }

    const cX = Number.isFinite(camX) ? camX : 0;
    const cY = Number.isFinite(camY) ? camY : 0;
    const cZ = Number.isFinite(camZ) ? camZ : 0;
    const tX = Number.isFinite(targetX) ? targetX : 0;
    const tY = Number.isFinite(targetY) ? targetY : 0;
    const tZ = Number.isFinite(targetZ) ? targetZ : 0;
    const hasSub = Boolean(hasSubject);
    const sX = hasSub && Number.isFinite(subX) ? subX : 0;
    const sY = hasSub && Number.isFinite(subY) ? subY : 0;
    const sZ = hasSub && Number.isFinite(subZ) ? subZ : 0;
    const frustum = Number.isFinite(frustumHalfExtent) ? frustumHalfExtent : 0;
    const mapSize = Number.isFinite(shadowMapSize) ? shadowMapSize : 0;
    const isUnderground = Boolean(underground);

    let reason = null;

    if (this.policy === 'always') {
      reason = 'policy_always';
    } else if (!this._hasRendered) {
      reason = 'initial';
    } else if (this._forceDirty) {
      reason = this._pendingReason || 'manual';
    } else if (mapSize !== this._shadowMapSize) {
      reason = 'shadow_map_resize';
    } else if (isUnderground !== this._underground) {
      reason = 'shadow_mode';
    } else if (Math.abs(frustum - this._frustumHalfExtent) > this._frustumDelta) {
      reason = 'shadow_frustum';
    } else {
      const dsx = nSunX - this._sunX;
      const dsy = nSunY - this._sunY;
      const dsz = nSunZ - this._sunZ;
      if (dsx * dsx + dsy * dsy + dsz * dsz > this._sunDirDeltaSq) {
        reason = 'sun_direction';
      } else {
        const dtx = tX - this._targetX;
        const dty = tY - this._targetY;
        const dtz = tZ - this._targetZ;
        if (dtx * dtx + dty * dty + dtz * dtz > this._targetMoveSq) {
          reason = 'camera_target';
        } else {
          const dcx = cX - this._camX;
          const dcy = cY - this._camY;
          const dcz = cZ - this._camZ;
          if (dcx * dcx + dcy * dcy + dcz * dcz > this._camMoveSq) {
            reason = 'camera_move';
          } else if (hasSub !== this._hasSubject) {
            reason = 'subject_anchor';
          } else if (hasSub) {
            const dbx = sX - this._subX;
            const dby = sY - this._subY;
            const dbz = sZ - this._subZ;
            if (dbx * dbx + dby * dby + dbz * dbz > this._subjectMoveSq) {
              reason = 'subject_anchor';
            }
          }
        }
      }
    }

    // Defer continuous tracking only. Never consume the baseline on a skipped frame.
    // Structural changes, large jumps, new anchors and explicit invalidations are immediate.
    if (reason && !this._forceDirty && this._hasRendered && hasSub === this._hasSubject &&
        (reason === 'camera_target' || reason === 'camera_move' || reason === 'subject_anchor') &&
        this.totalEvaluations - this._lastCommitFrame < movementInterval &&
        (cX-this._camX)**2 + (cY-this._camY)**2 + (cZ-this._camZ)**2 < 4 &&
        (tX-this._targetX)**2 + (tY-this._targetY)**2 + (tZ-this._targetZ)**2 < 4 &&
        (sX-this._subX)**2 + (sY-this._subY)**2 + (sZ-this._subZ)**2 < 4) {
      reason = null;
    }
    if (reason !== null) {
      this._lastCommitFrame = this.totalEvaluations;
      this._hasRendered = true;
      this._forceDirty = false;
      this._pendingReason = null;

      this._sunX = nSunX;
      this._sunY = nSunY;
      this._sunZ = nSunZ;
      this._camX = cX;
      this._camY = cY;
      this._camZ = cZ;
      this._targetX = tX;
      this._targetY = tY;
      this._targetZ = tZ;
      this._hasSubject = hasSub;
      this._subX = sX;
      this._subY = sY;
      this._subZ = sZ;
      this._frustumHalfExtent = frustum;
      this._shadowMapSize = mapSize;
      this._underground = isUnderground;

      this.renderCount += 1;
      this.lastDirtyReason = reason;
      this.lastUpdateNeeded = true;
      return true;
    }

    this.skipCount += 1;
    this.lastDirtyReason = null;
    this.lastUpdateNeeded = false;
    return false;
  }

  /**
   * Ergonomic object-based evaluation wrapper for unit tests and external diagnostics.
   *
   * @param {{
   *   sunDirection?: { x: number, y: number, z: number },
   *   cameraPosition?: { x: number, y: number, z: number },
   *   cameraTarget?: { x: number, y: number, z: number },
   *   subjectPosition?: { x: number, y: number, z: number } | null,
   *   frustumHalfExtent?: number,
   *   shadowMapSize?: number,
   *   underground?: boolean,
   * }} state
   * @returns {{ shouldUpdate: boolean, reason: string | null }}
   */
  evaluateState(state = {}) {
    const sun = state.sunDirection || { x: 0, y: 1, z: 0 };
    const cam = state.cameraPosition || { x: 0, y: 0, z: 0 };
    const tgt = state.cameraTarget || { x: 0, y: 0, z: 0 };
    const sub = state.subjectPosition || null;
    const hasSub = Boolean(sub);
    const shouldUpdate = this.evaluateAndCommit(
      sun.x ?? 0,
      sun.y ?? 1,
      sun.z ?? 0,
      cam.x ?? 0,
      cam.y ?? 0,
      cam.z ?? 0,
      tgt.x ?? 0,
      tgt.y ?? 0,
      tgt.z ?? 0,
      hasSub,
      hasSub ? (sub.x ?? 0) : 0,
      hasSub ? (sub.y ?? 0) : 0,
      hasSub ? (sub.z ?? 0) : 0,
      state.frustumHalfExtent ?? 42,
      state.shadowMapSize ?? 1024,
      Boolean(state.underground)
    );
    return {
      shouldUpdate,
      reason: this.lastDirtyReason,
    };
  }

  getStats() {
    return {
      policy: this.policy,
      renderCount: this.renderCount,
      skipCount: this.skipCount,
      totalEvaluations: this.totalEvaluations,
      lastDirtyReason: this.lastDirtyReason,
      lastUpdateNeeded: this.lastUpdateNeeded,
      isDirty: this._forceDirty || !this._hasRendered,
      thresholds: { ...this.thresholds },
    };
  }
}

/**
 * Stateful RenderBudget coordinator owned by `SceneRenderer3D`.
 *
 * Manages active quality tier, deterministic viewport/DPR computation,
 * dirty-triggered shadow scheduling, and per-frame transparent pass capping.
 */
export class RenderBudget {
  /**
   * @param {{
   *   tier?: string,
   *   pixelBudget?: number | null,
   *   shadowThresholds?: Partial<typeof STANDARD_PRESET.shadowThresholds>
   * }} [options={}]
   */
  constructor(options = {}) {
    this.tier = normalizeRenderQualityTier(options.tier, DEFAULT_RENDER_QUALITY_TIER);
    this.preset = getRenderQualityPreset(this.tier);
    this.pixelBudgetOverride =
      typeof options.pixelBudget === 'number' &&
      Number.isFinite(options.pixelBudget) &&
      options.pixelBudget > 0
        ? options.pixelBudget
        : null;

    this.shadowTracker = new DirtyShadowTracker({
      policy: this.preset.shadowUpdatePolicy,
      thresholds: options.shadowThresholds || this.preset.shadowThresholds,
    });

    this.lastViewport = null;
    this.transparentPassesUsed = 0;
    this.transparentPassesSkipped = 0;
  }

  getTier() {
    return this.tier;
  }

  getPreset() {
    return this.preset;
  }

  getBudgetProfile() {
    return this.preset.budgetProfile;
  }

  /**
   * Switch quality tier deterministically and sync shadow update policy & thresholds.
   *
   * @param {unknown} nextTier
   */
  setTier(nextTier) {
    const previousTier = this.tier;
    const canonical = normalizeRenderQualityTier(nextTier, this.tier);
    const changed = canonical !== previousTier;

    this.tier = canonical;
    this.preset = getRenderQualityPreset(canonical);
    this.shadowTracker.setPolicy(this.preset.shadowUpdatePolicy);
    this.shadowTracker.setThresholds(this.preset.shadowThresholds);
    if (changed) {
      this.shadowTracker.markDirty('tier_change');
    }

    return {
      changed,
      previousTier,
      tier: canonical,
      preset: this.preset,
    };
  }

  /**
   * Compute and store deterministic viewport metrics for `(cssWidth, cssHeight, devicePixelRatio)`.
   */
  computeViewport(cssWidth, cssHeight, devicePixelRatio = 1, options = {}) {
    const pixelBudget =
      typeof options.pixelBudget === 'number' &&
      Number.isFinite(options.pixelBudget) &&
      options.pixelBudget > 0
        ? options.pixelBudget
        : this.pixelBudgetOverride ?? undefined;

    const vp = computeViewportBudget(this.tier, cssWidth, cssHeight, devicePixelRatio, {
      ...options,
      pixelBudget,
    });
    this.lastViewport = vp;
    return vp;
  }

  /**
   * Reset per-frame budget counters (zero allocations).
   */
  beginFrame() {
    this.transparentPassesUsed = 0;
    this.transparentPassesSkipped = 0;
  }

  /**
   * Check whether a 0-based transparent pass index is permitted under the active tier.
   *
   * @param {number} passIndex
   * @returns {boolean}
   */
  canRunTransparentPass(passIndex = 0) {
    const idx = Number.isFinite(Number(passIndex)) ? Number(passIndex) : 0;
    return idx >= 0 && idx < this.preset.maxTransparentPasses;
  }

  /**
   * Attempt to consume one transparent pass slot for the current frame.
   *
   * @returns {boolean} True if permitted within `maxTransparentPasses`.
   */
  requestTransparentPass() {
    if (this.transparentPassesUsed < this.preset.maxTransparentPasses) {
      this.transparentPassesUsed += 1;
      return true;
    }
    this.transparentPassesSkipped += 1;
    return false;
  }

  markShadowsDirty(reason = 'manual') {
    this.shadowTracker.markDirty(reason);
  }

  getShadowStats() {
    return this.shadowTracker.getStats();
  }

  getSnapshot() {
    return {
      tier: this.tier,
      tierId: this.preset.id,
      preset: this.preset,
      budgetProfile: this.preset.budgetProfile,
      viewport: this.lastViewport ? { ...this.lastViewport } : null,
      shadow: this.shadowTracker.getStats(),
      maxDrawCalls: this.preset.maxDrawCalls,
      maxShadowCalls: this.preset.maxShadowCalls,
      maxTransparentPasses: this.preset.maxTransparentPasses,
      transparentPassesUsed: this.transparentPassesUsed,
      transparentPassesSkipped: this.transparentPassesSkipped,
    };
  }
}

export default RenderBudget;
