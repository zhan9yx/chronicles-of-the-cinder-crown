/**
 * @file tests/wp/WP-01-02/render-budget.test.js
 * WP-01-02 Verification Suite: Retina DPR, Deterministic GPU RenderBudget,
 * Dirty Shadow Policy, Unified Viewport Resize, Zero-Leak RenderTarget/ShadowMap
 * Disposal on Tier Switch, and FrameProbe Multi-Pass Telemetry Preservation.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import * as THREE from 'three';

import {
  RenderBudget,
  DirtyShadowTracker,
  RENDER_QUALITY_TIER,
  RENDER_QUALITY_TIERS,
  BUDGET_PROFILES,
  DEFAULT_RENDER_QUALITY_TIER,
  normalizeRenderQualityTier,
  resolveInitialQualityTier,
  getRenderQualityPreset,
  getBudgetProfile,
  resolveEffectiveDpr,
  computeViewportBudget,
} from '../../../src/engine/RenderBudget.js';
import { SceneRenderer3D } from '../../../src/engine/SceneRenderer3D.js';
import { FrameProbe } from '../../../src/diagnostics/FrameProbe.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/**
 * Creates a deterministic headless mock WebGLRenderer that tracks DPR, setSize(w, h, updateStyle),
 * shadowMap.autoUpdate/needsUpdate, renderer.info.autoReset/reset, and render calls while
 * supporting real Three.js EffectComposer / UnrealBloomPass allocation & disposal in Node.
 */
function createMockWebGLRenderer(initialWidth = 1440, initialHeight = 900) {
  let pixelRatio = 1.0;
  let cssWidth = initialWidth;
  let cssHeight = initialHeight;

  const sizeCalls = [];
  const dprCalls = [];
  const renderEvents = [];
  let infoResetCalls = 0;
  let disposeCalls = 0;

  const domElement = {
    clientWidth: initialWidth,
    clientHeight: initialHeight,
    style: { width: '100%', height: '100%' },
    addEventListener() {},
    removeEventListener() {},
  };

  const shadowMap = {
    enabled: false,
    autoUpdate: true,
    needsUpdate: false,
    type: THREE.PCFSoftShadowMap,
  };

  const info = {
    autoReset: true,
    render: { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 },
    memory: { geometries: 12, textures: 6 },
    programs: [{ id: 1 }, { id: 2 }],
    reset() {
      infoResetCalls += 1;
      this.render.calls = 0;
      this.render.triangles = 0;
    },
  };

  let currentRenderTarget = null;
  let clearAlpha = 1;
  const clearColor = new THREE.Color(0x000000);

  const renderer = {
    domElement,
    shadowMap,
    info,
    autoClear: true,
    outputColorSpace: THREE.SRGBColorSpace,
    toneMapping: THREE.ACESFilmicToneMapping,
    toneMappingExposure: 1.0,
    capabilities: { maxTextureSize: 4096 },
    state: {
      buffers: {
        stencil: { setTest() {}, setFunc() {} },
      },
    },
    setPixelRatio(value) {
      pixelRatio = value;
      dprCalls.push(value);
    },
    getPixelRatio() {
      return pixelRatio;
    },
    setSize(w, h, updateStyle) {
      cssWidth = w;
      cssHeight = h;
      sizeCalls.push({ width: w, height: h, updateStyle });
    },
    getSize(target) {
      return target.set(cssWidth, cssHeight);
    },
    getRenderTarget() {
      return currentRenderTarget;
    },
    setRenderTarget(rt) {
      currentRenderTarget = rt;
    },
    getClearColor(out) {
      return out.copy(clearColor);
    },
    setClearColor(col, alpha = 1) {
      clearColor.copy(col);
      clearAlpha = alpha;
    },
    getClearAlpha() {
      return clearAlpha;
    },
    clear() {},
    getContext() {
      return null;
    },
    render(scene, camera) {
      const didShadowPass = Boolean(
        shadowMap.enabled && (shadowMap.autoUpdate || shadowMap.needsUpdate)
      );
      // Mirror Three.js WebGLShadowMap.render behavior: clear needsUpdate after shadow pass
      if (didShadowPass) {
        shadowMap.needsUpdate = false;
        info.render.calls += 24;
        info.render.triangles += 18000;
      }
      // Scene pass draw stats
      info.render.calls += 85;
      info.render.triangles += 120000;
      renderEvents.push({
        shadowRendered: didShadowPass,
        autoUpdate: shadowMap.autoUpdate,
        pixelRatio,
        cssWidth,
        cssHeight,
        scene,
        camera,
      });
    },
    dispose() {
      disposeCalls += 1;
    },
  };

  return {
    renderer,
    sizeCalls,
    dprCalls,
    renderEvents,
    getInfoResetCalls: () => infoResetCalls,
    getDisposeCalls: () => disposeCalls,
  };
}

function attachSpyShadowMap(sunLight) {
  let mapDisposeCount = 0;
  let mapPassDisposeCount = 0;
  const mockMap = {
    width: sunLight.shadow.mapSize.x,
    height: sunLight.shadow.mapSize.y,
    dispose() {
      mapDisposeCount += 1;
    },
  };
  const mockMapPass = {
    width: sunLight.shadow.mapSize.x,
    height: sunLight.shadow.mapSize.y,
    dispose() {
      mapPassDisposeCount += 1;
    },
  };
  sunLight.shadow.map = mockMap;
  sunLight.shadow.mapPass = mockMapPass;
  return {
    mockMap,
    mockMapPass,
    getMapDisposeCount: () => mapDisposeCount,
    getMapPassDisposeCount: () => mapPassDisposeCount,
  };
}

function spyDispose(obj) {
  let count = 0;
  const orig = typeof obj?.dispose === 'function' ? obj.dispose.bind(obj) : null;
  obj.dispose = function patchedDispose(...args) {
    count += 1;
    return orig ? orig(...args) : undefined;
  };
  return () => count;
}

// ============================================================================
// 1. RenderBudget deterministic quality tiers & Retina 1440x900 pixel math
// ============================================================================

test('WP-01-02: deterministic quality tier presets (LOW, STANDARD, HIGH) match blueprint budget', () => {
  assert.equal(DEFAULT_RENDER_QUALITY_TIER, 'standard');
  assert.equal(RENDER_QUALITY_TIER.LOW, 'low');
  assert.equal(RENDER_QUALITY_TIER.STANDARD, 'standard');
  assert.equal(RENDER_QUALITY_TIER.HIGH, 'high');

  const std = RENDER_QUALITY_TIERS.STANDARD;
  assert.equal(std.tier, 'standard');
  assert.equal(std.dpr, 1.0);
  assert.equal(std.shadowMapSize, 1024);
  assert.equal(std.shadowUpdatePolicy, 'dirty');
  assert.equal(std.bloomEnabled, false);
  assert.equal(std.maxDrawCalls, 220);
  assert.equal(std.maxShadowCalls, 60);
  assert.equal(std.maxTransparentPasses, 2);

  const low = RENDER_QUALITY_TIERS.LOW;
  assert.equal(low.tier, 'low');
  assert.equal(low.dpr, 0.85);
  assert.equal(low.shadowMapSize, 512);
  assert.equal(low.shadowUpdatePolicy, 'dirty');
  assert.equal(low.bloomEnabled, false);
  assert.equal(low.maxTransparentPasses, 1);

  const high = RENDER_QUALITY_TIERS.HIGH;
  assert.equal(high.tier, 'high');
  assert.equal(high.dpr, 1.5);
  assert.equal(high.shadowMapSize, 2048);
  assert.equal(high.shadowUpdatePolicy, 'dirty');
  assert.equal(high.bloomEnabled, true);
  assert.equal(high.bloomResolutionScale, 0.5);
  assert.ok(high.bloomMaxWidth > 0 && high.bloomMaxWidth <= 1280);
  assert.ok(high.bloomMaxHeight > 0 && high.bloomMaxHeight <= 720);
  assert.equal(high.maxDrawCalls, 350);
  assert.equal(high.maxShadowCalls, 100);

  // Normalization & alias coverage
  assert.equal(normalizeRenderQualityTier('STANDARD'), 'standard');
  assert.equal(normalizeRenderQualityTier('balanced'), 'standard');
  assert.equal(normalizeRenderQualityTier('LOW'), 'low');
  assert.equal(normalizeRenderQualityTier('performance'), 'low');
  assert.equal(normalizeRenderQualityTier('HIGH'), 'high');
  assert.equal(normalizeRenderQualityTier('cinematic'), 'high');
  assert.equal(normalizeRenderQualityTier('unknown_tier'), 'standard');

  // Startup tier resolution defaults to STANDARD even with legacy { highQuality: true }
  assert.equal(resolveInitialQualityTier(), 'standard');
  assert.equal(resolveInitialQualityTier({ highQuality: true }), 'standard');
  assert.equal(resolveInitialQualityTier({ highQuality: false }), 'low');
  assert.equal(resolveInitialQualityTier({ qualityTier: 'HIGH' }), 'high');
  assert.equal(resolveInitialQualityTier({ renderQualityTier: 'low' }), 'low');

  // Contract BudgetProfile alignment with src/contracts/Performance.d.ts
  const stdProfile = getBudgetProfile('standard');
  assert.equal(stdProfile, BUDGET_PROFILES.standard);
  assert.equal(stdProfile.tier, 'standard');
  assert.equal(stdProfile.maxDrawCalls, 220);
  assert.equal(stdProfile.maxShadowCalls, 60);
  assert.equal(stdProfile.titleWorldTicksAllowed, 0);
  assert.equal(stdProfile.bootIconRasterizationsAllowed, 0);
});

test('WP-01-02: 1440x900 CSS Retina computes exact 1,296,000 internal pixels on STANDARD vs 5,184,000 at DPR 2', () => {
  const stdRetina = computeViewportBudget('STANDARD', 1440, 900, 2);
  assert.equal(stdRetina.cssWidth, 1440);
  assert.equal(stdRetina.cssHeight, 900);
  assert.equal(stdRetina.effectiveDpr, 1.0);
  assert.equal(stdRetina.internalWidth, 1440);
  assert.equal(stdRetina.internalHeight, 900);
  assert.equal(stdRetina.internalPixels, 1_296_000);
  assert.equal(stdRetina.nativeWidth, 2880);
  assert.equal(stdRetina.nativeHeight, 1800);
  assert.equal(stdRetina.nativePixels, 5_184_000);
  assert.equal(stdRetina.pixelSavingsRatio, 4.0);
  assert.equal(stdRetina.bloomEnabled, false);
  assert.equal(stdRetina.bloomWidth, 0);
  assert.equal(stdRetina.bloomHeight, 0);
  assert.equal(stdRetina.shadowMapSize, 1024);

  // LOW tier at 1440x900 Retina DPR 2 -> DPR 0.85 (1224 x 765 = 936,360 internal pixels)
  const lowRetina = computeViewportBudget('LOW', 1440, 900, 2);
  assert.equal(lowRetina.cssWidth, 1440);
  assert.equal(lowRetina.cssHeight, 900);
  assert.equal(lowRetina.effectiveDpr, 0.85);
  assert.equal(lowRetina.internalWidth, 1224);
  assert.equal(lowRetina.internalHeight, 765);
  assert.equal(lowRetina.internalPixels, 936_360);
  assert.equal(lowRetina.shadowMapSize, 512);
  assert.equal(lowRetina.bloomEnabled, false);

  // HIGH tier at 1440x900 Retina DPR 2 -> Math.min(2, 1.5) = 1.5 (2160 x 1350 = 2,916,000 px), half-res bloom 1080x675
  const highRetina = computeViewportBudget('HIGH', 1440, 900, 2);
  assert.equal(highRetina.effectiveDpr, 1.5);
  assert.equal(highRetina.internalWidth, 2160);
  assert.equal(highRetina.internalHeight, 1350);
  assert.equal(highRetina.internalPixels, 2_916_000);
  assert.equal(highRetina.shadowMapSize, 2048);
  assert.equal(highRetina.bloomEnabled, true);
  assert.equal(highRetina.bloomWidth, 1080);
  assert.equal(highRetina.bloomHeight, 675);

  // HIGH tier on non-Retina DPR 1 -> Math.min(1, 1.5) = 1.0 (never upscales above deviceDpr)
  const highNonRetina = computeViewportBudget('HIGH', 1440, 900, 1);
  assert.equal(highNonRetina.effectiveDpr, 1.0);
  assert.equal(highNonRetina.internalPixels, 1_296_000);

  // 4K fullscreen viewport enforces pixelBudget ceiling: dpr <= sqrt(pixelBudget / (w * h))
  const std4k = computeViewportBudget('STANDARD', 3840, 2160, 2);
  assert.equal(std4k.pixelBudgetClamped, true);
  assert.ok(std4k.internalPixels <= std4k.pixelBudget);
  assert.equal(std4k.cssWidth, 3840);
  assert.equal(std4k.cssHeight, 2160);

  const high4k = computeViewportBudget('HIGH', 3840, 2160, 2);
  assert.ok(high4k.internalPixels <= high4k.pixelBudget);
  assert.ok(high4k.bloomWidth <= 1280);
  assert.ok(high4k.bloomHeight <= 720);

  // Direct resolveEffectiveDpr consistency
  assert.equal(resolveEffectiveDpr('standard', 1440, 900, 2), 1.0);
  assert.equal(resolveEffectiveDpr('low', 1440, 900, 2), 0.85);
  assert.equal(resolveEffectiveDpr('high', 1440, 900, 2), 1.5);
  assert.equal(resolveEffectiveDpr('high', 1440, 900, 1), 1.0);
});

test('WP-01-02: RenderBudget transparent pass cap enforces maxTransparentPasses per tier', () => {
  const budget = new RenderBudget({ tier: 'standard' });
  budget.beginFrame();
  assert.equal(budget.canRunTransparentPass(0), true);
  assert.equal(budget.canRunTransparentPass(1), true);
  assert.equal(budget.canRunTransparentPass(2), false);

  assert.equal(budget.requestTransparentPass(), true);
  assert.equal(budget.requestTransparentPass(), true);
  assert.equal(budget.requestTransparentPass(), false);
  assert.equal(budget.transparentPassesUsed, 2);
  assert.equal(budget.transparentPassesSkipped, 1);

  budget.setTier('low');
  budget.beginFrame();
  assert.equal(budget.requestTransparentPass(), true);
  assert.equal(budget.requestTransparentPass(), false);
});

// ============================================================================
// 2. DirtyShadowTracker policy unit verification
// ============================================================================

test('WP-01-02: DirtyShadowTracker skips static renders and invalidates on sun/camera/player/manual events', () => {
  const tracker = new DirtyShadowTracker({
    policy: 'dirty',
    thresholds: getRenderQualityPreset('standard').shadowThresholds,
  });

  const baseState = {
    sunDirection: { x: 0.6, y: 0.64, z: 0.48 },
    cameraPosition: { x: 10, y: 20, z: 10 },
    cameraTarget: { x: 0, y: 0, z: 0 },
    subjectPosition: { x: 0, y: 0, z: 0 },
    frustumHalfExtent: 42,
    shadowMapSize: 1024,
    underground: false,
  };

  // Initial frame always renders shadows
  const r0 = tracker.evaluateState(baseState);
  assert.equal(r0.shouldUpdate, true);
  assert.equal(r0.reason, 'initial');

  // Static frames skip shadow rendering completely
  for (let i = 0; i < 10; i += 1) {
    const r = tracker.evaluateState(baseState);
    assert.equal(r.shouldUpdate, false);
    assert.equal(r.reason, null);
  }
  assert.equal(tracker.renderCount, 1);
  assert.equal(tracker.skipCount, 10);

  // Tiny sub-threshold jitter does NOT trigger redundant shadow render
  const rJitter = tracker.evaluateState({
    ...baseState,
    cameraPosition: { x: 10.05, y: 20.02, z: 10.01 },
    subjectPosition: { x: 0.02, y: 0, z: 0.02 },
  });
  assert.equal(rJitter.shouldUpdate, false);

  // Sun direction rotation past threshold marks dirty
  const rSun = tracker.evaluateState({
    ...baseState,
    sunDirection: { x: 0.55, y: 0.68, z: 0.48 },
  });
  assert.equal(rSun.shouldUpdate, true);
  assert.equal(rSun.reason, 'sun_direction');

  // Next static frame at new sun angle skips again
  assert.equal(
    tracker.evaluateState({ ...baseState, sunDirection: { x: 0.55, y: 0.68, z: 0.48 } }).shouldUpdate,
    false
  );

  // Camera movement past threshold marks dirty
  const stateAfterSun = { ...baseState, sunDirection: { x: 0.55, y: 0.68, z: 0.48 } };
  const rCam = tracker.evaluateState({
    ...stateAfterSun,
    cameraPosition: { x: 11.2, y: 20, z: 10 },
  });
  assert.equal(rCam.shouldUpdate, true);
  assert.equal(rCam.reason, 'camera_move');

  // Player / subject anchor movement past threshold marks dirty
  const stateAfterCam = { ...stateAfterSun, cameraPosition: { x: 11.2, y: 20, z: 10 } };
  const rPlayer = tracker.evaluateState({
    ...stateAfterCam,
    subjectPosition: { x: 0.6, y: 0, z: 0 },
  });
  assert.equal(rPlayer.shouldUpdate, true);
  assert.equal(rPlayer.reason, 'subject_anchor');

  // Explicit markDirty() forces a one-shot render on next frame, then returns to skipping
  const stateAfterPlayer = { ...stateAfterCam, subjectPosition: { x: 0.6, y: 0, z: 0 } };
  assert.equal(tracker.evaluateState(stateAfterPlayer).shouldUpdate, false);
  tracker.markDirty('chunk_topology_update');
  const rManual = tracker.evaluateState(stateAfterPlayer);
  assert.equal(rManual.shouldUpdate, true);
  assert.equal(rManual.reason, 'chunk_topology_update');
  assert.equal(tracker.evaluateState(stateAfterPlayer).shouldUpdate, false);
});

// ============================================================================
// 3. SceneRenderer3D integration: Retina STANDARD default, dirty shadows,
//    unified resizeViewport, zero-leak tier switching, and FrameProbe stats
// ============================================================================

test('WP-01-02: SceneRenderer3D defaults to STANDARD on Retina startup and never shrinks CSS size', () => {
  const mock = createMockWebGLRenderer(1440, 900);
  // Even when legacy caller passes { highQuality: true } on Retina DPR 2, default is STANDARD
  const sr = new SceneRenderer3D({
    renderer: mock.renderer,
    highQuality: true,
    cssWidth: 1440,
    cssHeight: 900,
    devicePixelRatio: 2,
    enableEnvironmentProbe: false,
  });

  try {
    assert.equal(sr.getRenderQualityTier(), 'standard');
    assert.equal(sr.highQuality, false);
    assert.equal(mock.renderer.getPixelRatio(), 1.0);
    assert.equal(sr.sunLight.shadow.mapSize.x, 1024);
    assert.equal(sr.sunLight.shadow.mapSize.y, 1024);
    assert.equal(mock.renderer.shadowMap.enabled, true);
    assert.equal(mock.renderer.shadowMap.autoUpdate, false);
    assert.equal(sr.composer, null, 'STANDARD tier must not allocate idle EffectComposer RenderTargets');
    assert.equal(sr.bloomPass, null, 'STANDARD tier must not allocate idle UnrealBloomPass RenderTargets');
    assert.equal(sr.maxDrawCalls, 220);
    assert.equal(sr.maxShadowCalls, 60);
    assert.equal(sr.maxTransparentPasses, 2);

    // Verify setSize always passed updateStyle = false (CSS viewport stays native 1440x900)
    assert.ok(mock.sizeCalls.length > 0);
    for (const call of mock.sizeCalls) {
      assert.equal(call.updateStyle, false, 'renderer.setSize MUST pass updateStyle=false so CSS size is never shrunk');
      assert.equal(call.width, 1440);
      assert.equal(call.height, 900);
    }

    const vp = sr.resizeViewport(1440, 900, 2);
    assert.equal(vp.cssWidth, 1440);
    assert.equal(vp.cssHeight, 900);
    assert.equal(vp.effectiveDpr, 1.0);
    assert.equal(vp.internalPixels, 1_296_000);
    assert.equal(vp.nativePixels, 5_184_000);
    assert.equal(mock.renderer.domElement.style.width, '100%');
    assert.equal(mock.renderer.domElement.style.height, '100%');
  } finally {
    sr.dispose();
  }
});

test('WP-01-02: SceneRenderer3D dirty shadow policy skips static renders and updates on light/camera/player movement', () => {
  const mock = createMockWebGLRenderer(1440, 900);
  const sr = new SceneRenderer3D({
    renderer: mock.renderer,
    cssWidth: 1440,
    cssHeight: 900,
    devicePixelRatio: 2,
    enableEnvironmentProbe: false,
  });

  try {
    // Establish initial player anchor & settle camera cleanly
    sr.setShadowSubjectAnchor({ x: 0, y: 0, z: 0 });
    sr.cameraController.focusOn({ x: 0, y: 0, z: 0 }, { distance: 24, immediate: true });

    // Frame 1: initial shadow render MUST run
    sr.render();
    assert.equal(mock.renderer.shadowMap.autoUpdate, false);
    assert.equal(mock.renderEvents.at(-1).shadowRendered, true);
    assert.equal(sr.getShadowUpdateStats().renderCount, 1);
    assert.equal(sr.getShadowUpdateStats().skipCount, 0);

    // Frames 2..6: completely static -> MUST skip redundant shadow renders
    for (let i = 0; i < 5; i += 1) {
      sr.render();
      assert.equal(mock.renderEvents.at(-1).shadowRendered, false);
      assert.equal(mock.renderer.shadowMap.needsUpdate, false);
    }
    assert.equal(sr.getShadowUpdateStats().renderCount, 1);
    assert.equal(sr.getShadowUpdateStats().skipCount, 5);

    // Sun direction moves past threshold -> triggers shadow render
    sr.setSunDirection(18.0, 29.0, 26.0);
    sr.render();
    assert.equal(mock.renderEvents.at(-1).shadowRendered, true);
    assert.equal(sr.getShadowUpdateStats().lastDirtyReason, 'sun_direction');

    // Static frame immediately skips again
    sr.render();
    assert.equal(mock.renderEvents.at(-1).shadowRendered, false);

    // Camera target moves past threshold -> triggers shadow render
    sr.cameraController.currentTarget.x += 2.5;
    sr.render();
    assert.equal(mock.renderEvents.at(-1).shadowRendered, true);
    assert.equal(sr.getShadowUpdateStats().lastDirtyReason, 'camera_target');

    // Static frame skips again
    sr.render();
    assert.equal(mock.renderEvents.at(-1).shadowRendered, false);

    // Player anchor moves past threshold -> triggers shadow render
    sr.setShadowSubjectAnchor({ x: 1.5, y: 0, z: 0.4 });
    sr.render();
    assert.equal(mock.renderEvents.at(-1).shadowRendered, true);
    assert.equal(sr.getShadowUpdateStats().lastDirtyReason, 'subject_anchor');

    // Static frame skips again
    sr.render();
    assert.equal(mock.renderEvents.at(-1).shadowRendered, false);

    // Explicit markShadowsDirty() triggers one-shot refresh
    sr.markShadowsDirty('dynamic_caster_spawned');
    sr.render();
    assert.equal(mock.renderEvents.at(-1).shadowRendered, true);
    assert.equal(sr.getShadowUpdateStats().lastDirtyReason, 'dynamic_caster_spawned');

    sr.render();
    assert.equal(mock.renderEvents.at(-1).shadowRendered, false);
  } finally {
    sr.dispose();
  }
});

test('WP-01-02: switching tiers disposes all superseded shadow maps and composer/bloom RenderTargets with zero leaks', () => {
  const mock = createMockWebGLRenderer(1440, 900);
  const sr = new SceneRenderer3D({
    renderer: mock.renderer,
    cssWidth: 1440,
    cssHeight: 900,
    devicePixelRatio: 2,
    enableEnvironmentProbe: false,
  });

  try {
    // 1. Attach active 1024 shadow map on STANDARD, then switch to HIGH (2048 + bounded half-res Bloom)
    const stdShadowSpy = attachSpyShadowMap(sr.sunLight);
    const highRes = sr.setRenderQualityTier('HIGH');

    assert.equal(highRes.tier, 'high');
    assert.equal(sr.highQuality, true);
    assert.equal(stdShadowSpy.getMapDisposeCount(), 1, 'old 1024 shadow.map MUST be disposed when upgrading to 2048');
    assert.equal(stdShadowSpy.getMapPassDisposeCount(), 1, 'old 1024 shadow.mapPass MUST be disposed');
    assert.equal(sr.sunLight.shadow.map, null, 'shadow.map ref MUST be nulled so Three.js allocates new 2048 RT');
    assert.equal(sr.sunLight.shadow.mapSize.x, 2048);
    assert.equal(sr.sunLight.shadow.mapSize.y, 2048);
    assert.equal(mock.renderer.getPixelRatio(), 1.5);
    assert.ok(sr.composer, 'HIGH tier allocates EffectComposer');
    assert.ok(sr.bloomPass, 'HIGH tier allocates UnrealBloomPass');
    assert.ok(sr.outputPass, 'HIGH tier allocates OutputPass');

    // Verify unified viewport sizing on Composer (2160x1350) and bounded half-res Bloom (1080x675)
    assert.equal(sr.composer.renderTarget1.width, 2160);
    assert.equal(sr.composer.renderTarget1.height, 1350);
    assert.equal(sr.composer.renderTarget2.width, 2160);
    assert.equal(sr.composer.renderTarget2.height, 1350);
    assert.equal(sr.bloomPass.renderTargetBright.width, 1080);
    assert.equal(sr.bloomPass.renderTargetBright.height, 675);
    assert.equal(sr.bloomPass.resolution.x, 1080);
    assert.equal(sr.bloomPass.resolution.y, 675);

    // Unified resizeViewport updates renderer, composer, and bounded half-res bloom in lockstep
    const resizedVp = sr.resizeViewport(1280, 720, 2);
    assert.equal(resizedVp.internalWidth, 1920);
    assert.equal(resizedVp.internalHeight, 1080);
    assert.equal(sr.composer.renderTarget1.width, 1920);
    assert.equal(sr.composer.renderTarget1.height, 1080);
    assert.equal(sr.bloomPass.renderTargetBright.width, 960);
    assert.equal(sr.bloomPass.renderTargetBright.height, 540);

    // Spy on EVERY RenderTarget and pass owned by HIGH before switching back to STANDARD
    const highShadowSpy = attachSpyShadowMap(sr.sunLight);
    const rt1Disposed = spyDispose(sr.composer.renderTarget1);
    const rt2Disposed = spyDispose(sr.composer.renderTarget2);
    const brightDisposed = spyDispose(sr.bloomPass.renderTargetBright);
    const horizDisposed = sr.bloomPass.renderTargetsHorizontal.map((rt) => spyDispose(rt));
    const vertDisposed = sr.bloomPass.renderTargetsVertical.map((rt) => spyDispose(rt));
    const highPassMatDisposed = spyDispose(sr.bloomPass.materialHighPassFilter);
    const outputPassDisposed = spyDispose(sr.outputPass);
    const composerDisposed = spyDispose(sr.composer);

    // 2. Switch HIGH -> STANDARD: every single RenderTarget + 2048 shadow map MUST be disposed!
    sr.setRenderQualityTier('STANDARD');
    assert.equal(sr.getRenderQualityTier(), 'standard');
    assert.equal(sr.highQuality, false);
    assert.equal(sr.composer, null);
    assert.equal(sr.bloomPass, null);
    assert.equal(sr.outputPass, null);
    assert.equal(sr.renderPass, null);
    assert.equal(sr.sunLight.shadow.mapSize.x, 1024);
    assert.equal(sr.sunLight.shadow.mapSize.y, 1024);
    assert.equal(mock.renderer.getPixelRatio(), 1.0);

    assert.equal(highShadowSpy.getMapDisposeCount(), 1, '2048 shadow.map MUST be disposed');
    assert.equal(highShadowSpy.getMapPassDisposeCount(), 1, '2048 shadow.mapPass MUST be disposed');
    assert.equal(composerDisposed(), 1, 'EffectComposer MUST be disposed');
    assert.equal(rt1Disposed(), 1, 'EffectComposer.renderTarget1 MUST be disposed');
    assert.equal(rt2Disposed(), 1, 'EffectComposer.renderTarget2 MUST be disposed');
    assert.equal(brightDisposed(), 1, 'UnrealBloomPass.renderTargetBright MUST be disposed');
    assert.equal(highPassMatDisposed(), 1, 'UnrealBloomPass.materialHighPassFilter MUST be disposed');
    assert.equal(outputPassDisposed(), 1, 'OutputPass MUST be disposed');
    for (let i = 0; i < horizDisposed.length; i += 1) {
      assert.equal(horizDisposed[i](), 1, `Bloom horizontal mip ${i} RT MUST be disposed`);
      assert.equal(vertDisposed[i](), 1, `Bloom vertical mip ${i} RT MUST be disposed`);
    }

    // 3. Switch STANDARD -> LOW: 1024 shadow map MUST be disposed and replaced with 512 + DPR 0.85
    const stdShadowSpy2 = attachSpyShadowMap(sr.sunLight);
    sr.setRenderQualityTier('LOW');
    assert.equal(sr.getRenderQualityTier(), 'low');
    assert.equal(stdShadowSpy2.getMapDisposeCount(), 1, '1024 shadow.map MUST be disposed on switch to LOW');
    assert.equal(sr.sunLight.shadow.mapSize.x, 512);
    assert.equal(sr.sunLight.shadow.mapSize.y, 512);
    assert.equal(mock.renderer.getPixelRatio(), 0.85);
    assert.equal(sr.composer, null);

    // 4. Switch LOW -> HIGH -> dispose(): final dispose() must also release active composer & shadow map
    sr.setRenderQualityTier('HIGH');
    const finalShadowSpy = attachSpyShadowMap(sr.sunLight);
    const finalRt1Disposed = spyDispose(sr.composer.renderTarget1);
    const finalBrightDisposed = spyDispose(sr.bloomPass.renderTargetBright);

    sr.dispose();
    assert.equal(finalShadowSpy.getMapDisposeCount(), 1);
    assert.equal(finalRt1Disposed(), 1);
    assert.equal(finalBrightDisposed(), 1);
    assert.equal(mock.getDisposeCalls(), 1);
  } finally {
    // Idempotent safe cleanup if assertion failed mid-test
    if (sr.composer || sr.sunLight?.shadow?.map) {
      sr.dispose();
    }
  }
});

test('WP-01-02: SceneRenderer3D preserves renderer.info.autoReset = false & manual reset for FrameProbe multi-pass stats', () => {
  const mock = createMockWebGLRenderer(1440, 900);
  const sr = new SceneRenderer3D({
    renderer: mock.renderer,
    cssWidth: 1440,
    cssHeight: 900,
    devicePixelRatio: 2,
    enableEnvironmentProbe: false,
  });

  let fakeNow = 1000;
  const probe = new FrameProbe({ capacity: 32, now: () => fakeNow });

  try {
    // Frame 0 (anchor frame for FrameProbe, initial shadow pass runs: 24 shadow + 85 scene = 109 calls)
    probe.begin(fakeNow);
    const t0 = probe.start();
    sr.render();
    probe.end('renderSubmit', t0);
    probe.finish(mock.renderer, 16.67);

    assert.equal(mock.renderer.info.autoReset, false);
    assert.equal(mock.getInfoResetCalls(), 1, 'SceneRenderer3D resets renderer.info manually once before render pass');
    assert.equal(mock.renderer.info.render.calls, 109, 'Full multi-pass stats (shadow + scene) preserved after render');

    // Frame 1 (static frame: shadow pass skipped -> 85 scene calls only!)
    fakeNow += 16.67;
    probe.begin(fakeNow);
    const t1 = probe.start();
    sr.render();
    probe.end('renderSubmit', t1);
    const sample1 = probe.finish(mock.renderer, 16.67);

    assert.equal(mock.renderer.info.autoReset, false);
    assert.equal(mock.getInfoResetCalls(), 2, 'FrameProbe must not call renderer.info.reset(); only SceneRenderer3D does');
    assert.equal(sample1.calls, 85);
    assert.equal(sample1.triangles, 120000);

    // Frame 2 (dirty shadow triggered -> shadow + scene = 109 calls captured cleanly by FrameProbe)
    sr.markShadowsDirty('test_probe');
    fakeNow += 16.67;
    probe.begin(fakeNow);
    const t2 = probe.start();
    sr.render();
    probe.end('renderSubmit', t2);
    const sample2 = probe.finish(mock.renderer, 16.67);

    assert.equal(mock.getInfoResetCalls(), 3);
    assert.equal(sample2.calls, 109);
    assert.equal(sample2.triangles, 138000);
  } finally {
    sr.dispose();
  }
});

test('WP-01-02: legacy setHighQuality toggle round-trips STANDARD <-> HIGH and routes composer vs direct render cleanly', () => {
  const mock = createMockWebGLRenderer(1440, 900);
  let composerRenderCount = 0;
  let customComposerDisposeCount = 0;
  let customBloomDisposeCount = 0;

  const sr = new SceneRenderer3D({
    renderer: mock.renderer,
    cssWidth: 1440,
    cssHeight: 900,
    devicePixelRatio: 2,
    enableEnvironmentProbe: false,
    createComposer: ({ viewport }) => ({
      composer: {
        setPixelRatio() {},
        setSize() {},
        render() {
          composerRenderCount += 1;
        },
        dispose() {
          customComposerDisposeCount += 1;
        },
      },
      bloomPass: {
        enabled: true,
        resolution: new THREE.Vector2(viewport.bloomWidth, viewport.bloomHeight),
        setSize() {},
        dispose() {
          customBloomDisposeCount += 1;
        },
      },
      renderPass: { dispose() {} },
      outputPass: { dispose() {} },
    }),
  });

  try {
    // Starts in STANDARD -> direct renderer.render path, composer not invoked
    assert.equal(sr.getRenderQualityTier(), 'standard');
    assert.equal(sr.highQuality, false);
    sr.cameraController.focusOn({ x: 0, y: 0, z: 0 }, { distance: 24, immediate: true });
    sr.render(1 / 60);
    sr.render(1 / 60);
    sr.render(1 / 60);
    assert.equal(composerRenderCount, 0);
    assert.equal(mock.renderEvents.length, 3);
    // Static render(dt) frames after initial frame must skip redundant shadows
    assert.equal(mock.renderEvents[0].shadowRendered, true);
    assert.equal(mock.renderEvents[1].shadowRendered, false);
    assert.equal(mock.renderEvents[2].shadowRendered, false);

    // Legacy HUD toggle: setHighQuality(true) -> HIGH tier using composer.render()
    sr.setHighQuality(true);
    assert.equal(sr.getRenderQualityTier(), 'high');
    assert.equal(sr.highQuality, true);
    assert.equal(sr.sunLight.shadow.mapSize.x, 2048);
    assert.equal(mock.renderer.getPixelRatio(), 1.5);
    sr.render(1 / 60);
    assert.equal(composerRenderCount, 1);

    // Legacy HUD toggle back: setHighQuality(false) -> STANDARD tier disposing composer & bloom
    const shadowSpy = attachSpyShadowMap(sr.sunLight);
    sr.setHighQuality(false);
    assert.equal(sr.getRenderQualityTier(), 'standard');
    assert.equal(sr.highQuality, false);
    assert.equal(sr.composer, null);
    assert.equal(sr.bloomPass, null);
    assert.equal(customComposerDisposeCount, 1);
    assert.equal(customBloomDisposeCount, 1);
    assert.equal(shadowSpy.getMapDisposeCount(), 1);
    assert.equal(sr.sunLight.shadow.mapSize.x, 1024);
    assert.equal(mock.renderer.getPixelRatio(), 1.0);
  } finally {
    sr.dispose();
  }
});

// ============================================================================
// 4. Syntax verification gate (`node --check`)
// ============================================================================

test('WP-01-02: node --check passes cleanly on RenderBudget.js and SceneRenderer3D.js', () => {
  for (const relPath of ['src/engine/RenderBudget.js', 'src/engine/SceneRenderer3D.js']) {
    const absPath = path.join(REPO_ROOT, relPath);
    const res = spawnSync(process.execPath, ['--check', absPath], { encoding: 'utf8' });
    assert.equal(
      res.status,
      0,
      `node --check ${relPath} failed with status ${res.status}: ${res.stderr}`
    );
  }
});
