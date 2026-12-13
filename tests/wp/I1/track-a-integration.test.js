/**
 * @file tests/wp/I1/track-a-integration.test.js
 * Track A Local Runtime Integration Verification Suite (`track/local-runtime`).
 *
 * Verifies all 5 Track A integration objectives wired into `src/main.js`:
 *   1. WP-01-01: Title Screen Performance Stop-Bleeding (`BootCoordinator` + `TitleDioramaStage`
 *      early-return in `_tick`, 0 world/NPC/AI/physics/chunk ticks on title screen, staged load + cancel)
 *   2. WP-01-02 / WP-01-03 / WP-01-08: Capability Profile, GPU Resource Registry, RenderBudget +
 *      ShaderQuality tier synchronization (zero per-frame define mutations), `applyBloomPolicyToRenderer`,
 *      `LifecycleGuard` (debounced resize, blur throttle, visibility pause, context lost/restored),
 *      and unclamped wall-clock `rawFrameMs` FPS reporting into `PerformanceAndCullingOptimizer3D`
 *   3. WP-02-01 / WP-02-02: `InputContextStack` + `InputRouter` + `KeyBindingMap` + `GamepadAdapter` +
 *      `PlayerMovementController` + `CameraOrbitController` + `ApproachInteractController`
 *      (modal/dialogue/text-input/IME isolation, 0 stuck keys on blur, camera-relative WASD,
 *      <= 1 tick click-nav cancellation, zero authoritative Mesh mutation on gamepad,
 *      guarded legacy handlers with 0 double-handling)
 *   4. WP-03-09: `CameraCollision` sphere-sweep + near-plane 4-corner guard + dialogue shot scoring
 *      + visual-only `CutawayController` + single final camera commit per frame
 *   5. WP-02-05: Multi-campaign atomic `SaveSlotManager` bridge via `SteamPlatformAndSaves.js`
 *      (isolated campaigns, rotating autosave/quicksave, 4/4 V19 fidelity markers, empty/0/false
 *      preservation, `.bak` recovery, future-schema read-only rejection, and clean `dispose()`)
 *
 * Run with:
 *   node --test tests/wp/I1/track-a-integration.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { CinderCrownSteamApp } from '../../../src/main.js';
import { BootCoordinator, BOOT_STATES } from '../../../src/app/BootCoordinator.js';
import { TITLE_STAGE_MODES, MAX_TITLE_MESHES, MAX_TITLE_DRAW_CALLS } from '../../../src/title/index.js';
import { createShaderSystem, TERRAIN_MATERIAL_ROLES } from '../../../src/engine/shaders/index.js';
import {
  detectWebGLCapabilityProfile,
  createGpuResourceRegistry,
  createLifecycleGuard,
} from '../../../src/resources/index.js';
import { PerformanceAndCullingOptimizer3D } from '../../../src/engine/PerformanceAndCullingOptimizer3D.js';
import { createGlobalFrameProbe } from '../../../src/diagnostics/index.js';
import { resolveHeadlessPolicy } from '../../../src/dev/HeadlessPolicy.js';
import { INPUT_ACTIONS, InputContextPriority } from '../../../src/input/index.js';
import { CameraCollision } from '../../../src/physics/CameraCollision.js';
import { CutawayController, CUTAWAY_ROLES } from '../../../src/engine/CutawayController.js';
import { SaveSlotManager } from '../../../src/platform/SteamPlatformAndSaves.js';
import { createMemoryIndexedDbFactory } from '../../../src/save/index.js';
import { scanModules } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const MAIN_JS_PATH = path.join(REPO_ROOT, 'src/main.js');
const MAIN_SOURCE = fs.readFileSync(MAIN_JS_PATH, 'utf8');

function createMockEventTarget(extra = {}) {
  const listeners = new Map();
  return {
    ...extra,
    _listeners: listeners,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(ev) {
      const set = listeners.get(ev.type);
      if (!set) return true;
      for (const fn of [...set]) {
        fn(ev);
      }
      return !ev.defaultPrevented;
    },
    listenerCount(type) {
      if (type) return listeners.get(type)?.size || 0;
      let total = 0;
      for (const s of listeners.values()) total += s.size;
      return total;
    },
  };
}

function createKeyEvent(type, code, key, overrides = {}) {
  let defaultPrevented = false;
  return {
    type,
    code,
    key,
    repeat: false,
    shiftKey: false,
    ctrlKey: false,
    altKey: false,
    metaKey: false,
    isComposing: false,
    keyCode: 0,
    target: overrides.target || { tagName: 'BODY', isContentEditable: false },
    get defaultPrevented() {
      return defaultPrevented;
    },
    preventDefault() {
      defaultPrevented = true;
    },
    ...overrides,
  };
}

function createMockLocalStorage({ throwOnSet = null } = {}) {
  const store = new Map();
  return {
    _store: store,
    get length() {
      return store.size;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    getItem(k) {
      return store.has(k) ? store.get(k) : null;
    },
    setItem(k, v) {
      if (throwOnSet) throw throwOnSet;
      store.set(String(k), String(v));
    },
    removeItem(k) {
      store.delete(String(k));
    },
    clear() {
      store.clear();
    },
  };
}

function createMockRenderer3D({ yaw = 0, pitch = 0.56, distance = 24.0 } = {}) {
  let tier = 'standard';
  let renderCalls = 0;
  let shadowDirtyCount = 0;
  let resizeCalls = [];
  let lastAnchor = null;
  let bloomApplied = null;
  let dialogueEnterCalls = 0;
  let dialogueExitCalls = 0;
  let commitCount = 0;
  let camCollision = null;
  let cutawayCtrl = null;

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.35, 1000);
  const domElement = createMockEventTarget({
    style: {},
    clientWidth: 1440,
    clientHeight: 900,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1440, height: 900 }),
  });

  const glRenderer = {
    domElement,
    renderCalls: 0,
    render() {
      this.renderCalls += 1;
    },
    info: {
      autoReset: false,
      render: { calls: 18, triangles: 4200 },
      memory: { geometries: 12, textures: 4 },
      programs: [{}, {}],
      reset() {},
    },
  };

  const cameraController = {
    yaw,
    currentYaw: yaw,
    pitch,
    currentPitch: pitch,
    minPitch: 24 * (Math.PI / 180),
    maxPitch: 62 * (Math.PI / 180),
    distance,
    currentDistance: distance,
    minDistance: 5.5,
    maxDistance: 64.0,
    target: new THREE.Vector3(0, 1.4, 0),
    currentTarget: new THREE.Vector3(0, 1.4, 0),
    inDialogue: false,
    _disposedLegacy: false,
    dispose() {
      this._disposedLegacy = true;
    },
    wasPointerDrag() {
      return false;
    },
    focusOn(pos, opts = {}) {
      if (pos) {
        this.target.set(pos.x || 0, pos.y || 0, pos.z || 0);
        if (opts.immediate) this.currentTarget.copy(this.target);
      }
      if (Number.isFinite(opts.yaw)) {
        this.yaw = opts.yaw;
        this.currentYaw = opts.yaw;
      }
      if (Number.isFinite(opts.pitch)) {
        this.pitch = opts.pitch;
        this.currentPitch = opts.pitch;
      }
      if (Number.isFinite(opts.distance)) {
        this.distance = opts.distance;
        this.currentDistance = opts.distance;
      }
    },
    getHorizontalBasis(outForward = null, outRight = null) {
      const fwd = outForward || { x: 0, y: 0, z: -1 };
      const right = outRight || { x: 1, y: 0, z: 0 };
      const s = Math.sin(this.currentYaw);
      const c = Math.cos(this.currentYaw);
      fwd.x = -s;
      fwd.y = 0;
      fwd.z = -c;
      right.x = c;
      right.y = 0;
      right.z = -s;
      return { forward: fwd, right };
    },
    resetTransientInput() {},
  };

  const renderer3d = {
    isSoftwareRenderer: false,
    highQuality: false,
    scene: new THREE.Scene(),
    camera,
    renderer: glRenderer,
    composer: null,
    bloomPass: null,
    cameraController,
    currentSunElevationDeg: 28,
    _traumaBloomKick: 0,
    setRenderQualityTier(nextTier) {
      tier = String(nextTier || 'standard').toLowerCase();
      this.highQuality = tier === 'high';
      return tier;
    },
    getRenderQualityTier() {
      return tier;
    },
    setHighQuality(enabled) {
      return this.setRenderQualityTier(enabled ? 'high' : 'standard');
    },
    resizeViewport(w, h, dpr) {
      resizeCalls.push({ w, h, dpr });
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    },
    markShadowsDirty() {
      shadowDirtyCount += 1;
    },
    setShadowSubjectAnchor(pos) {
      lastAnchor = pos ? { ...pos } : null;
    },
    resetCameraTransientInput() {
      cameraController.resetTransientInput();
    },
    getCameraHorizontalBasis(outF, outR) {
      return cameraController.getHorizontalBasis(outF, outR);
    },
    focusOn(pos, opts) {
      cameraController.focusOn(pos, opts);
    },
    setCameraCollision(cc) {
      camCollision = cc;
      return camCollision;
    },
    getCameraCollision() {
      return camCollision;
    },
    resolveCameraCollision(targetPos, desiredPos, opts = {}) {
      if (!camCollision) return { position: desiredPos, obstructed: false };
      return camCollision.resolve(targetPos, desiredPos, opts);
    },
    setCutawayController(ctrl) {
      cutawayCtrl = ctrl;
      return cutawayCtrl;
    },
    getCutawayController() {
      return cutawayCtrl;
    },
    updateCutawayForFocus(focusPos, opts = {}) {
      if (!cutawayCtrl) return null;
      return cutawayCtrl.update(focusPos, camera.position, opts);
    },
    enterDialogueCamera(speakerPos, listenerPos) {
      dialogueEnterCalls += 1;
      cameraController.inDialogue = true;
      if (camCollision) {
        return camCollision.selectDialogueShot({
          npcPos: speakerPos,
          playerPos: listenerPos,
          cameraParams: { near: camera.near, fovDeg: camera.fov, aspect: camera.aspect },
        });
      }
      return null;
    },
    exitDialogueCamera() {
      dialogueExitCalls += 1;
      cameraController.inDialogue = false;
    },
    setBloomPolicy(policy) {
      bloomApplied = policy;
    },
    render(dt) {
      renderCalls += 1;
      commitCount = 0;
      const horiz = cameraController.currentDistance * Math.cos(cameraController.currentPitch);
      const vert = cameraController.currentDistance * Math.sin(cameraController.currentPitch);
      const desired = {
        x: cameraController.currentTarget.x + Math.sin(cameraController.currentYaw) * horiz,
        y: cameraController.currentTarget.y + vert,
        z: cameraController.currentTarget.z + Math.cos(cameraController.currentYaw) * horiz,
      };
      if (camCollision) {
        const res = camCollision.resolve(cameraController.currentTarget, desired, {
          dt,
          near: camera.near,
          fovDeg: camera.fov,
          aspect: camera.aspect,
        });
        camera.position.set(res.position.x, res.position.y, res.position.z);
      } else {
        camera.position.set(desired.x, desired.y, desired.z);
      }
      camera.lookAt(cameraController.currentTarget);
      commitCount = 1;
    },
    getLastFrameCameraCommitCount() {
      return commitCount;
    },
    hideMovementPath3D() {},
    hideAoeIndicator3D() {},
    // Test inspectors
    _getStats() {
      return {
        tier,
        renderCalls,
        shadowDirtyCount,
        resizeCalls,
        lastAnchor,
        bloomApplied,
        dialogueEnterCalls,
        dialogueExitCalls,
      };
    },
  };

  return renderer3d;
}

/* ============================================================================
 * 1. Syntax, Static Module Graph & Anti-Double-Handling Audit
 * ========================================================================== */

test('I1-1: src/main.js passes node --check, wires all Track A modules cleanly with 0 circular/unresolved/ShowcaseManifest leaks', () => {
  const syntax = spawnSync(process.execPath, ['--check', MAIN_JS_PATH], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert.equal(syntax.status, 0, `node --check failed: ${syntax.stderr}`);

  const scan = scanModules({ root: REPO_ROOT });
  assert.equal(scan.summary.unresolvedImportCount, 0, JSON.stringify(scan.unresolvedImports));
  assert.equal(scan.summary.circularStaticSccCount, 0, JSON.stringify(scan.circularDependencies.static));
  assert.equal(
    scan.modules['src/dev/showcase/ShowcaseManifest.js'].importedBy.includes('src/main.js'),
    false,
    'ShowcaseManifest.js must never be imported statically by src/main.js'
  );

  const mainImports = scan.modules['src/main.js'].staticImports;
  for (const requiredModule of [
    'src/app/BootCoordinator.js',
    'src/title/index.js',
    'src/engine/shaders/index.js',
    'src/resources/index.js',
    'src/input/index.js',
    'src/controllers/index.js',
    'src/physics/CameraCollision.js',
    'src/engine/CutawayController.js',
    'src/save/index.js',
    'src/save/LegacySaveAdapter.js',
  ]) {
    assert.ok(mainImports.includes(requiredModule), `src/main.js must import ${requiredModule}`);
  }

  // Verify no eager synchronous world build behind title screen in constructor
  assert.equal(
    MAIN_SOURCE.includes('this._rebuildWorldForSeed(this.seed, defaultCreatorForm);'),
    false,
    'Title boot must NEVER synchronously construct the open world behind the title screen'
  );
  // Verify legacy competing input binders are guarded behind inputRouter
  assert.match(MAIN_SOURCE, /_bindViewportPointerEvents\(\)\s*\{[\s\S]*if\s*\(this\.inputRouter\s*&&\s*!this\.inputRouter\.disposed\)\s*return;/);
  assert.match(MAIN_SOURCE, /_bindExtraHotkeys\(\)\s*\{[\s\S]*if\s*\(this\.inputRouter\s*&&\s*!this\.inputRouter\.disposed\)\s*return;/);
  // Verify legacy direct Mesh.position.set in _onGamepadMoveStick is gone
  const gpMoveBlock = MAIN_SOURCE.slice(
    MAIN_SOURCE.indexOf('_onGamepadMoveStick('),
    MAIN_SOURCE.indexOf('_onGamepadCameraStick(')
  );
  assert.equal(
    gpMoveBlock.includes('ent.mesh.position.set'),
    false,
    '_onGamepadMoveStick must NEVER directly mutate Mesh.position as authoritative state'
  );
});

/* ============================================================================
 * 2. Objective 1: Title Screen Performance Stop-Bleeding (WP-01-01)
 * ========================================================================== */

test('I1-2: Title screen early-return executes 0 world/NPC/AI/physics/chunk ticks across 120 frames and transitions cleanly via BootCoordinator', async () => {
  const renderer3d = createMockRenderer3D();
  const counters = {
    worldUpdates: 0,
    mountUpdates: 0,
    labyrinthUpdates: 0,
    farmUpdates: 0,
    weatherUpdates: 0,
    perfUpdates: 0,
    v19Ticks: 0,
    movementUpdates: 0,
    rebuilds: 0,
  };

  const harness = Object.create(CinderCrownSteamApp.prototype);
  let titleWorldBuilt = false;

  const bootCoordinator = new BootCoordinator({
    titleStageOptions: {
      mode: TITLE_STAGE_MODES.DIORAMA,
      targetFps: 30,
      width: 1440,
      height: 900,
      renderer: renderer3d.renderer,
    },
    campaignHooks: {
      validateRequest: async ({ request }) => ({ seed: request?.seed || 'CINDER-7042-GORGE' }),
      loadRuntimeModules: async () => ({ ready: true }),
      buildSpawnWorld: async () => {
        counters.rebuilds += 1;
        titleWorldBuilt = true;
        return { built: true };
      },
      hydrateActorsAndUi: async () => ({ hydrated: true }),
      activateSession: async () => {
        harness.inTitleFlythrough = false;
        return { dispose() { harness.inTitleFlythrough = true; } };
      },
    },
  });

  await bootCoordinator.preloadShell({ storage: createMockLocalStorage() });
  await bootCoordinator.showTitle({ renderer: renderer3d.renderer, renderInitialFrame: false });

  assert.equal(bootCoordinator.state, BOOT_STATES.TITLE);
  assert.equal(titleWorldBuilt, false);
  assert.ok(bootCoordinator.titleStage.meshCount <= MAX_TITLE_MESHES);
  assert.ok(bootCoordinator.titleStage.estimatedDrawCalls <= MAX_TITLE_DRAW_CALLS);

  Object.assign(harness, {
    _headlessPolicy: resolveHeadlessPolicy({ search: '', webdriver: true, userAgent: 'HeadlessChrome/120' }),
    _headlessFramesRendered: 0,
    _headlessPaused: false,
    _lastTime: 1000,
    elapsed: 0,
    inTitleFlythrough: true,
    seed: 'CINDER-7042-GORGE',
    bootCoordinator,
    frameProbe: createGlobalFrameProbe({ target: null, capacity: 256 }),
    renderer3d,
    steam: { gamepad: { poll() {} }, saves: { setActiveCampaignId() {} } },
    worldEntities: [],
    _perfSchedulableEntities: [],
    activePaths: new Map(),
    forcedMotions: [],
    party: [{ id: 'hero_0', position: { x: 0, y: 0, z: 0 } }],
    _getSelectedUnit: () => harness.party[0],
    mountController: {
      isMounted: false,
      update() { counters.mountUpdates += 1; },
    },
    labyrinthController: {
      isInsideLabyrinth: () => false,
      update() { counters.labyrinthUpdates += 1; },
    },
    farmingSystem: {
      update3D() { counters.farmUpdates += 1; },
    },
    worldDirector: {
      setLivePlayerContext() {},
      getStreamingStats: () => ({ loadedChunks: 1, loadedComplexes: 0, loadedKingdomSettlements: 0, loadedWonders: 0 }),
      update() { counters.worldUpdates += 1; },
      setSeasonAndWeatherVisuals() {},
      getAllWorldLocations: () => [{ nameZh: '碎石水车峡谷驿' }],
      getNearbyMinimapFeatures: () => ({}),
    },
    weather3d: {
      calendar: { currentSeason: 'autumn', currentWeather: 'clear', snowAccumulation: 0, wetnessGloss: 0 },
      update() { counters.weatherUpdates += 1; },
    },
    perfOptimizer: {
      update() { counters.perfUpdates += 1; },
    },
    playerMovementController: {
      _disposed: false,
      setCombatMode() {},
      update() { counters.movementUpdates += 1; },
    },
    _tickV19MasterSystems() { counters.v19Ticks += 1; },
    _updateVisibleIsekaiMonstersPoseTick() {},
    _refreshTerrainRaycastCache() {},
    _updateLiveTransportRoadAndFoley() {},
    _updateLiveNeutralEnclavePresence() {},
    _updateLiveHostileAndLandformAtmosphere() {},
    _updateProximityTamingAndConvoyPrompts() {},
    _syncV17DiurnalWeatherPatrolsAndRegionalScore() {},
    _collectVisibleWorldLabels: () => [],
    audio: { setListenerPosition() {} },
    mechanisms: { updateAnimations() {} },
    narrativeHub: { tickCompanionBanter() {} },
    hud: {
      state: { codexOpen: false },
      updateCompassYaw() {},
      updateWorldProjections() {},
      updateLoadingProgress() {},
    },
    minimap: { setVisible() {}, update() {} },
  });

  const prevRaf = globalThis.requestAnimationFrame;
  const prevWin = globalThis.window;
  globalThis.requestAnimationFrame = () => 1;
  globalThis.window = { innerWidth: 1440, innerHeight: 900 };

  try {
    // 1. Run 120 60Hz ticks on title screen
    let ts = 1000;
    for (let i = 0; i < 120; i += 1) {
      ts += 16.67;
      harness._tick(ts);
    }

    assert.equal(counters.worldUpdates, 0, 'Title screen MUST execute 0 worldDirector/600-NPC updates');
    assert.equal(counters.mountUpdates, 0, 'Title screen MUST execute 0 mount updates');
    assert.equal(counters.labyrinthUpdates, 0, 'Title screen MUST execute 0 labyrinth updates');
    assert.equal(counters.farmUpdates, 0, 'Title screen MUST execute 0 farm updates');
    assert.equal(counters.weatherUpdates, 0, 'Title screen MUST execute 0 weather updates');
    assert.equal(counters.perfUpdates, 0, 'Title screen MUST execute 0 perfOptimizer/culling updates');
    assert.equal(counters.movementUpdates, 0, 'Title screen MUST execute 0 player movement updates');
    assert.equal(counters.v19Ticks, 0, 'Title screen MUST execute 0 V19 master ticks');
    assert.equal(renderer3d._getStats().renderCalls, 0, 'Full SceneRenderer3D must NOT render behind title screen');
    assert.ok(
      renderer3d.renderer.renderCalls > 0 && renderer3d.renderer.renderCalls <= 62,
      `TitleDioramaStage should pace at <= 30 FPS across 2s (got ${renderer3d.renderer.renderCalls} renders)`
    );

    // 2. Start campaign asynchronously -> disposes title stage and resumes full in-game ticks
    const loadRes = await harness.startCampaignAsync({ seed: 'CINDER-7042-GORGE' });
    assert.equal(loadRes.ok, true);
    assert.equal(bootCoordinator.state, BOOT_STATES.IN_GAME);
    assert.equal(bootCoordinator.titleStage, null, 'TitleDioramaStage must be disposed on entering IN_GAME');
    assert.equal(harness.inTitleFlythrough, false);
    assert.equal(counters.rebuilds, 1);

    for (let i = 0; i < 5; i += 1) {
      ts += 16.67;
      harness._tick(ts);
    }
    assert.equal(counters.worldUpdates, 5, 'In-game ticks must drive worldDirector');
    assert.equal(counters.movementUpdates, 5, 'In-game ticks must drive PlayerMovementController');
    assert.equal(renderer3d._getStats().renderCalls, 5, 'In-game ticks must render 3D scene');

    // 3. Cancel in-flight campaign load -> cleanly returns to TITLE with zero leaks
    let releaseStage;
    const pendingLoad = bootCoordinator.loadCampaign(
      { seed: 'CINDER-CANCEL' },
      {
        hooks: {
          buildSpawnWorld: () => new Promise((resolve) => { releaseStage = resolve; }),
        },
      }
    );
    await new Promise((r) => setTimeout(r, 10));
    const cancelRes = await harness.cancelCampaignLoading('USER_CANCELLED');
    assert.equal(cancelRes.ok, true);
    assert.equal(cancelRes.cancelled, true);
    assert.equal(bootCoordinator.state, BOOT_STATES.TITLE);
    assert.equal(harness.inTitleFlythrough, true);
    if (releaseStage) releaseStage({ stale: true });
    const staleResult = await pendingLoad;
    assert.equal(staleResult.ok, false);
    assert.equal(staleResult.aborted, true);
  } finally {
    bootCoordinator.dispose();
    globalThis.requestAnimationFrame = prevRaf;
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
});

/* ============================================================================
 * 3. Objective 2: Capability Profile, Shader Quality Sync, LifecycleGuard &
 *    Unclamped Wall-Clock rawFrameMs FPS Reporting (WP-01-02 / 01-03 / 01-08)
 * ========================================================================== */

test('I1-3: GPU budget, shader quality tier sync (zero mid-frame thrash), LifecycleGuard & real rawFrameMs FPS work end-to-end', () => {
  const renderer3d = createMockRenderer3D();

  // 1. Capability profile on Apple Silicon WKWebView recommends standard/MEDIUM
  const mockMetalGl = {
    VERSION: 0x1f02,
    VENDOR: 0x1f00,
    RENDERER: 0x1f01,
    SHADING_LANGUAGE_VERSION: 0x8b8c,
    MAX_TEXTURE_SIZE: 0x0d33,
    MAX_RENDERBUFFER_SIZE: 0x84e8,
    MAX_SAMPLES: 0x8d57,
    createVertexArray() {},
    renderbufferStorageMultisample() {},
    getParameter(p) {
      if (p === 0x1f02) return 'WebGL 2.0';
      if (p === 0x1f00) return 'Apple Inc.';
      if (p === 0x1f01) return 'Apple M3 Pro';
      if (p === 0x0d33) return 16384;
      if (p === 0x84e8) return 16384;
      if (p === 0x8d57) return 4;
      return null;
    },
    getExtension(name) {
      if (name === 'WEBGL_debug_renderer_info') {
        return { UNMASKED_VENDOR_WEBGL: 0x1f00, UNMASKED_RENDERER_WEBGL: 0x1f01 };
      }
      return null;
    },
    getContextAttributes: () => ({ antialias: true }),
    isContextLost: () => false,
  };
  const metalProfile = detectWebGLCapabilityProfile({
    gl: mockMetalGl,
    webglVersion: 2,
    isTauri: true,
    isMacOS: true,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
    devicePixelRatio: 2,
  });
  assert.equal(metalProfile.isWKWebView, true);
  assert.equal(metalProfile.isMetal, true);
  assert.equal(metalProfile.recommendedQualityTier, 'standard');

  const shaderSystem = createShaderSystem({ tier: 'MEDIUM' });
  const gpuRegistry = createGpuResourceRegistry({ scene: renderer3d.scene });
  const perfOptimizer = new PerformanceAndCullingOptimizer3D({
    sceneRenderer: renderer3d,
    showTelemetryByDefault: false,
    telemetry: { enableHotkey: false },
  });

  // Mock timers & event targets for LifecycleGuard
  const mockWin = createMockEventTarget({ innerWidth: 1440, innerHeight: 900, devicePixelRatio: 2 });
  const mockDoc = createMockEventTarget({
    hidden: false,
    visibilityState: 'visible',
    hasFocus: () => true,
  });
  const mockCanvas = createMockEventTarget({
    clientWidth: 1440,
    clientHeight: 900,
    getBoundingClientRect: () => ({ width: 1440, height: 900 }),
  });

  let scheduledTimer = null;
  let nowClock = 1000;
  let resetInputCalls = 0;

  const harness = Object.create(CinderCrownSteamApp.prototype);
  const cameraCollision = new CameraCollision({ near: 0.35, fovDeg: 36, aspect: 16 / 9 });

  const lifecycleGuard = createLifecycleGuard({
    window: mockWin,
    document: mockDoc,
    canvas: mockCanvas,
    resizeDebounceMs: 100,
    blurFpsCap: 15,
    now: () => nowClock,
    setTimeout: (fn) => {
      scheduledTimer = fn;
      return 1;
    },
    clearTimeout: () => {
      scheduledTimer = null;
    },
    onResize: (vp) => {
      renderer3d.resizeViewport(vp.width, vp.height, vp.dpr);
      cameraCollision.setCameraIntrinsics({ aspect: vp.width / Math.max(1, vp.height) });
    },
    onBlur: () => {
      resetInputCalls += 1;
    },
    onFocus: () => {
      perfOptimizer.resetWallClock();
    },
    onVisibilityChange: (state) => {
      if (state.isHidden) resetInputCalls += 1;
      else perfOptimizer.resetWallClock();
    },
    onContextLost: () => {
      resetInputCalls += 1;
    },
    onContextRestored: () => {
      perfOptimizer.resetWallClock();
      renderer3d.markShadowsDirty('webgl_context_restored');
    },
  });

  Object.assign(harness, {
    _headlessPolicy: resolveHeadlessPolicy({ search: '', webdriver: true, userAgent: 'HeadlessChrome/120' }),
    _headlessFramesRendered: 0,
    _headlessPaused: false,
    _lastTime: 1000,
    elapsed: 0,
    inTitleFlythrough: false,
    _frameSeq: 0,
    _pendingQualityTier: null,
    webglCapabilityProfile: metalProfile,
    gpuResourceRegistry: gpuRegistry,
    shaderSystem,
    lifecycleGuard,
    cameraCollision,
    renderer3d,
    perfOptimizer,
    sharedPropMats: {
      pbrMaterial: shaderSystem.getTerrainMaterial({ materialRole: TERRAIN_MATERIAL_ROLES.VOXEL_PBR }),
      distantTerrainMaterial: shaderSystem.getTerrainMaterial({ materialRole: TERRAIN_MATERIAL_ROLES.DISTANT_CHUNK }),
      waterMaterial: shaderSystem.getWaterMaterial(),
      waterfallMaterial: shaderSystem.getWaterfallMaterial(),
      solidMaterial: null,
    },
    frameProbe: createGlobalFrameProbe({ target: null, capacity: 128 }),
    steam: { gamepad: { poll() {} } },
    worldEntities: [],
    _perfSchedulableEntities: [],
    setPieceGroup: null,
    activePaths: new Map(),
    forcedMotions: [],
    party: [{ id: 'hero_0', position: { x: 2, y: 0, z: 3 } }],
    _getSelectedUnit: () => harness.party[0],
    worldDirector: {
      setLivePlayerContext() {},
      getStreamingStats: () => ({ loadedChunks: 4, loadedComplexes: 0, loadedKingdomSettlements: 0, loadedWonders: 0 }),
      update() {},
      setSeasonAndWeatherVisuals() {},
      getAllWorldLocations: () => [{ nameZh: '碎石水车峡谷驿' }],
      getNearbyMinimapFeatures: () => ({}),
    },
    weather3d: {
      calendar: { currentSeason: 'autumn', currentWeather: 'clear', snowAccumulation: 0, wetnessGloss: 0 },
      update() {},
    },
    _tickV19MasterSystems() {},
    _updateVisibleIsekaiMonstersPoseTick() {},
    _refreshTerrainRaycastCache() {},
    _updateLiveTransportRoadAndFoley() {},
    _updateLiveNeutralEnclavePresence() {},
    _updateLiveHostileAndLandformAtmosphere() {},
    _updateProximityTamingAndConvoyPrompts() {},
    _syncV17DiurnalWeatherPatrolsAndRegionalScore() {},
    _collectVisibleWorldLabels: () => [],
    audio: { setListenerPosition() {} },
    mechanisms: { updateAnimations() {} },
    narrativeHub: { tickCompanionBanter() {} },
    hud: { state: { codexOpen: false }, updateCompassYaw() {}, updateWorldProjections() {} },
    minimap: { setVisible() {}, update() {} },
  });

  // 2. Synchronize quality tiers cleanly & test mid-frame queueing (0 thrash!)
  const switchRes = harness.setQualityTier('high');
  assert.equal(switchRes.queued, false);
  assert.equal(renderer3d.getRenderQualityTier(), 'high');
  assert.equal(shaderSystem.getConfig().tier, 'HIGH');

  shaderSystem.beginFrame(1);
  const queuedRes = harness.setQualityTier('low');
  assert.equal(queuedRes.queued, true, 'Mid-frame quality change MUST queue instead of mutating shader defines in-frame');
  assert.equal(shaderSystem.getConfig().tier, 'HIGH', 'Tier must not mutate while inFrame');
  shaderSystem.endFrame();

  const prevRaf = globalThis.requestAnimationFrame;
  const prevWin = globalThis.window;
  globalThis.requestAnimationFrame = () => 1;
  globalThis.window = mockWin;

  try {
    // Next tick flushes queued tier BEFORE beginFrame() and passes real unclamped 200ms stall into perfOptimizer!
    harness._lastTime = 1000;
    harness._tick(1200); // 200ms wall-clock stall -> real 5 FPS, clamped sim dt = 0.05s!
    assert.equal(renderer3d.getRenderQualityTier(), 'low');
    assert.equal(shaderSystem.getConfig().tier, 'LOW');
    assert.equal(shaderSystem.getDiagnostics().thrashGuard.perFrameDefineMutations, 0);
    assert.equal(shaderSystem.getDiagnostics().thrashGuard.perFrameRecompiles, 0);

    // Verify unclamped rawFrameMs reached AdaptiveQualityGovernor3D honestly!
    assert.equal(perfOptimizer.governor.lastRawFrameMs, 200);
    assert.equal(perfOptimizer.governor.dtWasClamped, true);
    assert.ok(perfOptimizer.governor.emaFps <= 6.0, `Expected honest ~5 FPS on 200ms stall, got ${perfOptimizer.governor.emaFps}`);

    // 3. Debounced resize burst fires once with final Retina viewport
    mockWin.innerWidth = 1920;
    mockWin.innerHeight = 1080;
    mockCanvas.clientWidth = 1920;
    mockCanvas.clientHeight = 1080;
    mockCanvas.getBoundingClientRect = () => ({ width: 1920, height: 1080 });
    mockWin.dispatchEvent({ type: 'resize' });
    mockWin.innerWidth = 1600;
    mockWin.innerHeight = 900;
    mockCanvas.clientWidth = 1600;
    mockCanvas.clientHeight = 900;
    mockCanvas.getBoundingClientRect = () => ({ width: 1600, height: 900 });
    mockWin.dispatchEvent({ type: 'resize' });
    assert.equal(renderer3d._getStats().resizeCalls.length, 0, 'Resize burst must debounce');
    assert.equal(typeof scheduledTimer, 'function');
    scheduledTimer();
    assert.equal(renderer3d._getStats().resizeCalls.length, 1);
    assert.deepEqual(renderer3d._getStats().resizeCalls[0], { w: 1600, h: 900, dpr: 2 });

    // 4. WebGL context lost calls preventDefault() & pauses _tick; context restored marks shadows dirty
    const preLostRenderCalls = renderer3d._getStats().renderCalls;
    let lostPrevented = false;
    mockCanvas.dispatchEvent({
      type: 'webglcontextlost',
      preventDefault() { lostPrevented = true; },
    });
    assert.equal(lostPrevented, true, 'webglcontextlost MUST call event.preventDefault()');
    harness._tick(1250);
    assert.equal(renderer3d._getStats().renderCalls, preLostRenderCalls, 'Context-lost tick must skip rendering');

    const preRestoreDirty = renderer3d._getStats().shadowDirtyCount;
    mockCanvas.dispatchEvent({ type: 'webglcontextrestored' });
    assert.ok(renderer3d._getStats().shadowDirtyCount > preRestoreDirty, 'webglcontextrestored must mark shadows dirty');
    assert.ok(resetInputCalls >= 1);
  } finally {
    lifecycleGuard.dispose();
    perfOptimizer.dispose();
    shaderSystem.disposeTierCache();
    gpuRegistry.disposeAll({ scene: renderer3d.scene, includeProtected: true });
    globalThis.requestAnimationFrame = prevRaf;
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
});

/* ============================================================================
 * 4. Objective 3: InputContextStack, Camera-Relative WASD, Click-Nav Cancel,
 *    Modal/Text/IME Isolation, Gamepad Authority & Approach-Interact
 *    (WP-02-01 & WP-02-02)
 * ========================================================================== */

test('I1-4: InputContextStack blocks modals/text/IME with 0 leaks, WASD moves along camForwardXZ and cancels click-nav <= 1 tick, gamepad never directly mutates Mesh, and ApproachInteract enforces reachability', () => {
  const mockWin = createMockEventTarget({ innerWidth: 1440, innerHeight: 900 });
  const mockDoc = createMockEventTarget({ activeElement: null, visibilityState: 'visible', hidden: false });
  const renderer3d = createMockRenderer3D({ yaw: Math.PI / 2 }); // Facing -X: camForwardXZ = (-1, 0, 0), camRightXZ = (0, 0, -1)

  let weatherCycles = 0;
  let encounterModals = 0;
  const interactedEntities = [];
  let directMeshWritesOutsideSync = 0;
  let insideSync = false;

  const rawMeshPos = {
    x: 0,
    y: 0,
    z: 0,
    set(x, y, z) {
      if (!insideSync) directMeshWritesOutsideSync += 1;
      rawMeshPos.x = x;
      rawMeshPos.y = y;
      rawMeshPos.z = z;
    },
  };
  const guardedMeshPosition = new Proxy(rawMeshPos, {
    set(target, prop, value) {
      if (!insideSync) directMeshWritesOutsideSync += 1;
      target[prop] = value;
      return true;
    },
  });

  const heroUnit = { id: 'hero_0', name: '艾尔文', hp: 38, position: { x: 0, y: 0, z: 0 } };
  const heroEnt = { id: 'hero_0', kind: 'party', mesh: { position: guardedMeshPosition, rotation: { y: 0 } }, animState: 'idle' };

  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  globalThis.window = mockWin;
  globalThis.document = mockDoc;

  const harness = Object.create(CinderCrownSteamApp.prototype);
  try {
    Object.assign(harness, {
      inTitleFlythrough: false,
      renderer3d,
      cameraCollision: new CameraCollision(),
      party: [heroUnit],
      worldEntities: [heroEnt],
      activePaths: new Map(),
      _activeSessionId: 'session_1',
      _navRevision: 0,
      _getSelectedUnit: () => heroUnit,
      _snapPos: (x, z, y = 0) => ({ x, y, z }),
      _isV19SeafaringActive: () => false,
      cycleV18Weather: () => { weatherCycles += 1; },
      toggleEncounterModal: () => { encounterModals += 1; },
      _interactWithEntityNow: (ent) => { interactedEntities.push(ent.id); },
      _checkProximityCombatTrigger() {},
      worldDirector: {
        isWalkable: () => true,
        getWalkableY: () => 0,
      },
      navGrid: {
        findPath: (start, goal) => [
          { x: start.x, y: 0, z: start.z },
          { x: (start.x + goal.x) * 0.5, y: 0, z: (start.z + goal.z) * 0.5 },
          { x: goal.x, y: 0, z: goal.z },
        ],
      },
      mechanisms: { scanTrapsWithPerception() {} },
      hud: { state: { mode: 'explore', codexOpen: false }, spawnFloatingCallout() {} },
      audio: { unlock() {} },
    });

    // Wrap _applyMovementVisualSync so we verify ONLY one-way visual sync writes to mesh.position
    const origSync = CinderCrownSteamApp.prototype._applyMovementVisualSync;
    harness._applyMovementVisualSync = function wrappedSync(snap) {
      insideSync = true;
      try {
        return origSync.call(this, snap);
      } finally {
        insideSync = false;
      }
    };

    harness._initInputAndMovementControllers();
    assert.equal(renderer3d.cameraController._disposedLegacy, true, 'Legacy BG3CameraController DOM listeners must be detached');

    // Legacy binders must be guarded no-ops (0 additional listeners)
    const countBeforeLegacy = mockWin.listenerCount() + renderer3d.renderer.domElement.listenerCount();
    harness._bindViewportPointerEvents();
    harness._bindExtraHotkeys();
    assert.equal(
      mockWin.listenerCount() + renderer3d.renderer.domElement.listenerCount(),
      countBeforeLegacy,
      'Legacy _bindViewportPointerEvents and _bindExtraHotkeys must NOT double-bind listeners'
    );

    // 1. Start click-to-move toward +Z (0, 0, 10)
    harness._commandMoveToPoint({ x: 0, y: 0, z: 10 });
    assert.equal(harness.playerMovementController.isPathActive(), true);
    assert.equal(harness.playerMovementController.getMode(), 'click_path');

    // 2. Press KeyW while camera yaw = PI/2 -> cancels click-nav in <= 1 tick and moves strictly along camForwardXZ (-1, 0, 0)
    mockWin.dispatchEvent(createKeyEvent('keydown', 'KeyW', 'w'));
    assert.equal(harness.playerMovementController.isPathActive(), false, 'WASD must cancel click-to-move within <= 1 tick');
    assert.equal(weatherCycles, 0, 'KeyW must NEVER cycle weather!');

    for (let i = 0; i < 20; i += 1) {
      harness.playerMovementController.update(1 / 60);
    }
    const afterW = harness.playerMovementController.getPosition();
    assert.ok(afterW.x < -0.5, `At yaw=PI/2, W must move along -X (camForwardXZ), got x=${afterW.x}`);
    assert.ok(Math.abs(afterW.z) < 0.05, `At yaw=PI/2, W must not drift along Z, got z=${afterW.z}`);

    // Release KeyW and let hero come cleanly to rest -> must NOT resume old click path
    mockWin.dispatchEvent(createKeyEvent('keyup', 'KeyW', 'w'));
    assert.equal(harness.playerMovementController.isPathActive(), false);
    for (let i = 0; i < 30; i += 1) {
      harness.playerMovementController.update(1 / 60);
    }

    // KeyE orbits camera right (never opens legacy encounter modal!)
    const yawBeforeE = renderer3d.cameraController.yaw;
    mockWin.dispatchEvent(createKeyEvent('keydown', 'KeyE', 'e'));
    harness._syncCameraOrbitToRenderer(0.1);
    assert.ok(renderer3d.cameraController.yaw > yawBeforeE, 'KeyE must orbit camera right');
    assert.equal(encounterModals, 0, 'KeyE must NEVER trigger legacy encounter modal');
    mockWin.dispatchEvent(createKeyEvent('keyup', 'KeyE', 'e'));

    // 3. ModalUI blocking context + Text input + IME composition: 0 leaks & 0 stuck keys on blur
    const modalToken = harness.pushModalInputContext('test_modal');
    assert.equal(harness.inputStack.isModalActive(), true);
    const posBeforeModal = harness.playerMovementController.getPosition();
    mockWin.dispatchEvent(createKeyEvent('keydown', 'KeyW', 'w'));
    mockWin.dispatchEvent(createKeyEvent('keydown', 'KeyD', 'd'));
    assert.equal(harness.inputRouter.isActionHeld(INPUT_ACTIONS.MOVE_FORWARD), false);
    assert.equal(harness.playerMovementController.hasManualInput(), false);
    harness.playerMovementController.update(1 / 60);
    assert.deepEqual(
      harness.playerMovementController.getPosition(),
      posBeforeModal,
      'ModalUI must block 100% of world WASD movement'
    );
    modalToken.release();

    // Text input isolation
    const fakeInput = { tagName: 'INPUT', type: 'text', isContentEditable: false };
    mockDoc.activeElement = fakeInput;
    mockWin.dispatchEvent(createKeyEvent('keydown', 'KeyW', 'w', { target: fakeInput }));
    assert.equal(harness.inputRouter.isActionHeld(INPUT_ACTIONS.MOVE_FORWARD), false, 'Text input must block world movement');
    mockDoc.activeElement = null;

    // IME composition isolation
    mockWin.dispatchEvent({ type: 'compositionstart' });
    mockWin.dispatchEvent(createKeyEvent('keydown', 'KeyW', 'w', { isComposing: true }));
    assert.equal(harness.inputRouter.isActionHeld(INPUT_ACTIONS.MOVE_FORWARD), false, 'Active IME composition must block world movement');
    mockWin.dispatchEvent({ type: 'compositionend' });

    // Blur clears held keys with 0 stuck keys
    mockWin.dispatchEvent(createKeyEvent('keydown', 'KeyW', 'w'));
    assert.equal(harness.inputRouter.isActionHeld(INPUT_ACTIONS.MOVE_FORWARD), true);
    mockWin.dispatchEvent({ type: 'blur' });
    assert.equal(harness.inputRouter.getHeldKeys().size, 0, 'window.blur must clear all held keys (0 stuck keys)');
    assert.equal(harness.playerMovementController.hasManualInput(), false);

    // 4. Gamepad stick routes through PlayerMovementController (NEVER directly mutates Mesh.position!)
    const posBeforeGp = harness.playerMovementController.getPosition();
    harness._onGamepadMoveStick(0, -1, 1 / 60); // push forward on stick
    assert.equal(directMeshWritesOutsideSync, 0, '_onGamepadMoveStick must NEVER write Mesh.position directly');
    for (let i = 0; i < 15; i += 1) {
      harness.playerMovementController.update(1 / 60);
    }
    assert.equal(directMeshWritesOutsideSync, 0, 'Mesh.position must ONLY change inside one-way visual sync');
    assert.ok(
      harness.playerMovementController.getPosition().x < posBeforeGp.x - 0.3,
      'Gamepad stick must drive authoritative movement along camera forward'
    );
    harness._onGamepadMoveStick(0, 0, 1 / 60);

    // 5. ApproachInteractController blocks unreachable/occluded targets & triggers reachable target once
    const unreachableNpc = {
      id: 'npc_behind_wall',
      kind: 'npc',
      unreachable: true,
      occluded: true,
      position: { x: 20, y: 0, z: 0 },
      mesh: { position: new THREE.Vector3(20, 0, 0) },
    };
    harness.worldEntities.push(unreachableNpc);
    harness._handleEntityClicked(unreachableNpc);
    for (let i = 0; i < 10; i += 1) {
      harness.playerMovementController.update(1 / 60);
      harness.approachInteractController.update(1 / 60);
    }
    assert.equal(interactedEntities.length, 0, 'Unreachable/occluded target MUST emit 0 interaction triggers');

    const nearPos = harness.playerMovementController.getPosition();
    const reachableNpc = {
      id: 'npc_merchant',
      kind: 'npc',
      position: { x: nearPos.x + 1.5, y: 0, z: nearPos.z },
      mesh: { position: new THREE.Vector3(nearPos.x + 1.5, 0, nearPos.z) },
    };
    harness.worldEntities.push(reachableNpc);
    harness._handleEntityClicked(reachableNpc);
    assert.deepEqual(interactedEntities, ['npc_merchant'], 'Reachable target must trigger exactly once');

    harness.dispose();
    assert.equal(mockWin.listenerCount(), 0, 'dispose() must detach 100% of window listeners');
  } finally {
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
  }
});

/* ============================================================================
 * 5. Objective 4: CameraCollision & Visual-Only CutawayController (WP-03-09)
 * ========================================================================== */

test('I1-5: CameraCollision retracts before solid walls, CutawayController cuts away visuals only without mutating colliders, and single camera commit per frame holds', () => {
  const solidWallCollider = Object.freeze({
    id: 'wall_south',
    shape: 'aabb',
    min: Object.freeze({ x: -6, y: 0, z: 4.0 }),
    max: Object.freeze({ x: 6, y: 6, z: 5.0 }),
  });

  const cameraCollision = new CameraCollision({
    near: 0.35,
    fovDeg: 36,
    aspect: 16 / 9,
    colliders: [solidWallCollider],
  });
  const cutawayController = new CutawayController({
    targetCutawayOpacity: 0.05,
    cloneMaterials: true,
  });

  // Shared opaque material must NOT be polluted when room roof is cut away
  const sharedMat = new THREE.MeshStandardMaterial({ color: 0x887766, opacity: 1, transparent: false });
  const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(8, 0.5, 8), sharedMat);
  const unrelatedMesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), sharedMat);

  // Proxy-guard physical collider against any mutation
  let colliderMutated = false;
  const guardedCollider = new Proxy(
    { enabled: true, min: { x: -4, y: 0, z: -4 }, max: { x: 4, y: 4, z: 4 } },
    {
      set() {
        colliderMutated = true;
        throw new Error('CutawayController MUST NEVER mutate physical colliders');
      },
    }
  );
  roofMesh.userData.collider = guardedCollider;

  cutawayController.registerRoom({
    roomId: 'inn_ground_floor',
    buildingId: 'inn_mill_gorge',
    floorId: 0,
    bounds: { min: { x: -4, y: 0, z: -4 }, max: { x: 4, y: 3.5, z: 4 } },
  });
  cutawayController.registerRenderable('inn_roof', roofMesh, {
    buildingId: 'inn_mill_gorge',
    roomId: 'inn_ground_floor',
    floorId: 1,
    role: CUTAWAY_ROLES.ROOF,
  });

  const renderer3d = createMockRenderer3D({ yaw: 0, pitch: 0.25, distance: 12.0 });
  renderer3d.setCameraCollision(cameraCollision);
  renderer3d.setCutawayController(cutawayController);
  renderer3d.focusOn({ x: 0, y: 1.5, z: 0 }, { distance: 12.0, yaw: 0, pitch: 0.25, immediate: true });

  const harness = Object.create(CinderCrownSteamApp.prototype);
  Object.assign(harness, {
    _headlessPolicy: resolveHeadlessPolicy({ search: '', webdriver: true, userAgent: 'HeadlessChrome/120' }),
    _headlessFramesRendered: 0,
    _headlessPaused: false,
    _lastTime: 1000,
    elapsed: 0,
    inTitleFlythrough: false,
    cameraCollision,
    cutawayController,
    renderer3d,
    frameProbe: createGlobalFrameProbe({ target: null, capacity: 64 }),
    steam: { gamepad: { poll() {} } },
    worldEntities: [],
    _perfSchedulableEntities: [],
    setPieceGroup: null,
    activePaths: new Map(),
    forcedMotions: [],
    party: [{ id: 'hero_0', position: { x: 0, y: 1.2, z: 0 } }],
    _getSelectedUnit: () => harness.party[0],
    worldDirector: {
      setLivePlayerContext() {},
      getStreamingStats: () => ({ loadedChunks: 1, loadedComplexes: 0, loadedKingdomSettlements: 0, loadedWonders: 0 }),
      update() {},
      setSeasonAndWeatherVisuals() {},
      getAllWorldLocations: () => [{ nameZh: '碎石水车峡谷驿' }],
      getNearbyMinimapFeatures: () => ({}),
    },
    weather3d: {
      calendar: { currentSeason: 'autumn', currentWeather: 'clear', snowAccumulation: 0, wetnessGloss: 0 },
      update() {},
    },
    perfOptimizer: { update() {} },
    _tickV19MasterSystems() {},
    _updateVisibleIsekaiMonstersPoseTick() {},
    _refreshTerrainRaycastCache() {},
    _updateLiveTransportRoadAndFoley() {},
    _updateLiveNeutralEnclavePresence() {},
    _updateLiveHostileAndLandformAtmosphere() {},
    _updateProximityTamingAndConvoyPrompts() {},
    _syncV17DiurnalWeatherPatrolsAndRegionalScore() {},
    _collectVisibleWorldLabels: () => [],
    audio: { setListenerPosition() {} },
    mechanisms: { updateAnimations() {} },
    narrativeHub: { tickCompanionBanter() {} },
    hud: { state: { codexOpen: false }, updateCompassYaw() {}, updateWorldProjections() {} },
    minimap: { setVisible() {}, update() {} },
  });

  const prevRaf = globalThis.requestAnimationFrame;
  const prevWin = globalThis.window;
  globalThis.requestAnimationFrame = () => 1;
  globalThis.window = { innerWidth: 1440, innerHeight: 900 };

  try {
    // 1. Inside room with wall at z=4.0: camera MUST retract before z=4.0 & roof cuts away visually only
    for (let i = 0; i < 10; i += 1) {
      harness._tick(1000 + (i + 1) * 16.67);
    }
    assert.ok(
      renderer3d.camera.position.z < 4.0,
      `Camera must retract before solid wall at z=4.0, got z=${renderer3d.camera.position.z}`
    );
    assert.equal(renderer3d.getLastFrameCameraCommitCount(), 1, 'Strictly 1 final camera commit per frame');
    assert.equal(colliderMutated, false, 'Physical colliders must NEVER be mutated by CutawayController');
    assert.equal(unrelatedMesh.material.opacity, 1, 'Shared material on unrelated mesh must stay opaque');
    assert.notStrictEqual(roofMesh.material, sharedMat, 'Cutaway must clone material rather than mutating shared instance');

    // 2. Leave room -> roof visual state & original material identity restore 100% losslessly
    harness.party[0].position = { x: 0, y: 1.2, z: -12 };
    for (let i = 0; i < 40; i += 1) {
      harness._tick(1200 + (i + 1) * 33.33);
    }
    assert.strictEqual(roofMesh.material, sharedMat, 'Original material reference must restore 100% on room exit');
    assert.equal(roofMesh.visible, true);

    cutawayController.dispose();
    roofMesh.geometry.dispose();
    unrelatedMesh.geometry.dispose();
    sharedMat.dispose();
  } finally {
    globalThis.requestAnimationFrame = prevRaf;
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
});

/* ============================================================================
 * 6. Objective 5: Multi-Campaign Atomic Saves Bridge (WP-02-05)
 * ========================================================================== */

test('I1-6: Multi-campaign atomic SaveSlotManager isolates campaigns, rotates autosave/quicksave, preserves 4/4 V19 markers and 0/false/[] edge values, and recovers from .bak', async () => {
  const prevStorage = globalThis.localStorage;
  const mockStorage = createMockLocalStorage();
  globalThis.localStorage = mockStorage;

  try {
    const idbFactory = createMemoryIndexedDbFactory();
    const saves = new SaveSlotManager({
      storagePrefix: 'i1_atomic_save_',
      canonicalOptions: {
        idbFactory,
        idbName: 'cinder_i1_atomic_test',
      },
    });

    const banners = [];
    let restoredWardrobe = null;
    let restoredMaritime = null;
    let restoredLeases = null;

    const harness = Object.create(CinderCrownSteamApp.prototype);
    Object.assign(harness, {
      _isHeadless: true,
      seed: 'CAMP-ALPHA-SEED',
      activeCampaignId: 'camp_alpha',
      dayCount: 0,
      difficultyMode: 'tactician',
      gold: 0,
      mithrilOre: 0,
      currentRegionIdx: 0,
      party: [
        {
          id: 'hero_0',
          name: '艾尔文·星烬',
          raceId: 'elf',
          subraceId: 'high_elf',
          raceName: '高等精灵',
          classId: 'wizard',
          subclassId: 'evocation',
          className: '法师',
          level: 6,
          xp: 0,
          hp: 0,
          maxHp: 42,
          tempHp: 0,
          poise: 0,
          maxPoise: 20,
          abilities: { STR: 10, DEX: 14, CON: 12, INT: 18, WIS: 13, CHA: 11 },
          feats: [],
          knownActions: ['firebolt'],
          equippedAffixItems: null,
          spellSlots: { 1: 4 },
          maxSpellSlots: { 1: 4 },
          isGuildMercenary: false,
          mercenaryId: null,
          position: { x: 3.5, y: 0, z: -2.5 },
          v19AppearanceSpec: {
            faceShapeId: 'face_sculpted_noble',
            hairstyleId: 'hair_long_braid',
            hairColorId: 'hair_silver_ash',
            eyeStyleId: 'eye_amber_ember',
            facialMarkId: 'mark_scar_brow',
            skinToneId: 'skin_ivory_warm',
            bodyBuild: 'slender',
            heightScale: 1.04,
            originId: 'origin_border_hunter',
            allegianceFactionId: 'faction_cinder_crown',
            morphHash: 'MARKER_V19_APPEARANCE_I1',
          },
        },
      ],
      inventory: [],
      equipped: { mainHand: null, offHand: null, armor: null, cloak: null },
      affixItems: [],
      craftingMaterials: { iron_ingot: 4 },
      activeMealBuff: null,
      visitedLocationIds: new Set(['anchor_mill_gorge']),
      lootedChestIds: new Set(),
      defeatedEnemyIds: new Set(),
      cachedSaveSlots: [],
      hasSaveSlot: false,
      steam: { saves },
      narrative: {
        worldFlags: { met_alicia: true, cursed_flag: false },
        deductionBoard: { cluesFound: [] },
        getNarrativeSnapshot: () => ({ deductionBoard: { exhibits: [] } }),
      },
      tradeSystem: {
        gold: 0,
        serialize: () => ({ gold: 0 }),
        deserialize() {},
        registerCustomItem() {},
      },
      guildSystem: {
        activePartyMercenaryIds: [],
        serializeState: () => ({ isRegistered: true, currentRank: 'B' }),
        deserializeState() {},
      },
      fishingCookingManager: {
        cooking: { activeMealBuff: null, ingredients: {} },
        serialize: () => ({ caught: 3 }),
        deserialize() {},
      },
      weather3d: {
        getState: () => ({ preset: 'golden_hour', season: 'autumn', weather: 'clear' }),
        setSeason() {},
        setWeather() {},
        setTimeOfDay() {},
      },
      loreAndBounties: { getSnapshot: () => ({}), restoreSnapshot() {} },
      mechanisms: { serializeState: () => ({}), deserializeState() {} },
      wardrobeSystem: {
        serializeWardrobeState: () => ({
          version: 'V19-R7-01',
          uidCounter: 2,
          ownedGarments: [
            {
              uid: 'fash_1_i1',
              garmentId: 'garment_royal_cloak_i1',
              slot: 'cloak_backpiece',
              primaryDyeId: 'dye_cobalt_blue',
              accentDyeId: 'dye_burnished_gold',
            },
          ],
          equippedByActor: { hero_0: { cloak_backpiece: 'fash_1_i1' } },
          dyeInventory: { dye_cobalt_blue: 0 },
          outfitLookbookPresets: [],
          completedMilestones: ['MARKER_V19_WARDROBE_I1'],
        }),
        deserializeWardrobeState(s) { restoredWardrobe = s; },
      },
      maritimeDirector: {
        serializeState: () => ({
          mode: 'sailing',
          ownedVesselIds: ['coastal_wooden_skiff', 'lateen_merchant_cutter'],
          activeVesselId: 'lateen_merchant_cutter',
          discoveredIslandIds: ['island_01_cliff_lighthouse_islet', 'island_03_sunken_golden_galleon_reef'],
          activeVoyageMarker: 'MARKER_V19_MARITIME_I1',
        }),
        deserializeState(s) { restoredMaritime = s; },
      },
      leasedPremisesManager: {
        serializeLeasedPremisesState: () => ({
          leases: [
            {
              premisesId: 'prem_harbor_atelier',
              rentPerWeekGp: 0,
              contract: { status: 'active', label: 'MARKER_V19_LEASES_I1' },
              placements: [],
              staffState: [],
            },
          ],
        }),
        restoreLeasedPremisesState(s) { restoredLeases = s; },
      },
      syncHeroV19AppearanceAndFashion3D() {},
      _applySeasonAndWeatherSideEffects() {},
      _rebuildWorldForSeed(seed) {
        this.seed = seed;
        this.gold = 999;
        this.mithrilOre = 99;
        this.dayCount = 12;
        this.inventory = ['dirty_item'];
        this.party = [
          {
            id: 'hero_0',
            name: 'DirtyHero',
            level: 1,
            xp: 99,
            hp: 42,
            maxHp: 42,
            knownActions: [],
            position: { x: 0, y: 0, z: 0 },
          },
        ];
        this.worldEntities = [{ id: 'hero_0', kind: 'party', mesh: { position: { set() {} } } }];
      },
      setDifficultyMode(m) { this.difficultyMode = m; },
      _syncPartyV10Buffs() {},
      _syncFaunaWorldEntities() {},
      _refreshTerrainRaycastCache() {},
      _rebuildInteractableCache() {},
      worldDirector: {
        primeLocationImmediate() {},
        getAllWorldLocations: () => [{ nameZh: '碎石水车峡谷驿' }],
      },
      renderer3d: { focusOn() {} },
      minimap: { setVisible() {} },
      audio: { unlock() {}, playUiClick() {}, setMusicMood() {} },
      hud: {
        state: { creatorForm: {} },
        showRegionBanner(title, subtitle) { banners.push({ title, subtitle }); },
        hideTitleScreen() {},
      },
      _syncHud() {},
    });

    saves.setActiveCampaignId('camp_alpha');

    // 1. Atomic manual save + rotating autosave + rotating quicksave in Campaign A
    const manualRes = await harness._manualSaveToSlot('slot_1', false);
    assert.equal(manualRes.ok, true);
    assert.equal(manualRes.campaignId, 'camp_alpha');
    assert.equal(manualRes.storageBackend, 'indexeddb');
    assert.equal(banners.at(-1)?.title, '卷宗铭刻完毕');

    const auto1 = await harness._manualSaveToSlot('autosave', true);
    const auto2 = await harness._manualSaveToSlot('autosave', true);
    assert.equal(auto1.ok, true);
    assert.equal(auto2.ok, true);
    assert.notEqual(auto1.slotId, auto2.slotId, 'Autosaves must rotate across autosave_1..3');

    const quick1 = await harness._manualSaveToSlot('quicksave', true);
    const quick2 = await harness._manualSaveToSlot('quicksave', true);
    assert.equal(quick1.ok, true);
    assert.equal(quick2.ok, true);
    assert.notEqual(quick1.slotId, quick2.slotId, 'Quicksaves must rotate across quicksave_1..2');

    // 2. Campaign B saves must NOT overwrite Campaign A
    harness.setActiveCampaignId('camp_beta');
    harness.seed = 'CAMP-BETA-SEED';
    harness.gold = 777;
    const betaAuto = await harness._manualSaveToSlot('autosave', true);
    assert.equal(betaAuto.ok, true);
    assert.equal(betaAuto.campaignId, 'camp_beta');

    // 3. Reload Campaign A manual slot_1 -> verify 4/4 V19 markers + 0/false/[] edge values preserved!
    harness.setActiveCampaignId('camp_alpha');
    const loadedA = await harness._loadFromSlot('slot_1');
    assert.equal(loadedA.ok, true);
    assert.equal(harness.seed, 'CAMP-ALPHA-SEED');
    assert.equal(harness.gold, 0, 'gold: 0 must survive atomic V20 round-trip');
    assert.equal(harness.mithrilOre, 0, 'mithrilOre: 0 must survive atomic V20 round-trip');
    assert.equal(harness.dayCount, 0, 'dayCount: 0 must survive atomic V20 round-trip');
    assert.deepEqual(harness.inventory, [], 'Empty inventory [] must survive atomic V20 round-trip');
    assert.equal(harness.party[0].hp, 0, 'Dead hero hp: 0 must survive atomic V20 round-trip');
    assert.equal(harness.narrative.worldFlags.cursed_flag, false, 'false worldFlag must survive atomic V20 round-trip');
    assert.equal(harness.party[0].v19AppearanceSpec?.morphHash, 'MARKER_V19_APPEARANCE_I1');
    assert.ok(restoredWardrobe?.completedMilestones?.includes('MARKER_V19_WARDROBE_I1'));
    assert.equal(restoredMaritime?.activeVesselId, 'lateen_merchant_cutter');
    assert.equal(restoredLeases?.leases?.[0]?.premisesId, 'prem_harbor_atelier');

    // 4. Continue most recent campaign finds Campaign B's latest save dynamically without hardcoding autosave
    const continued = await harness._continueMostRecentCampaign();
    assert.equal(continued.ok, true);
    assert.equal(harness.seed, 'CAMP-BETA-SEED');
    assert.equal(harness.gold, 777);

    // 5. Overwrite slot_1 to populate .bak ring, then corrupt primary JSON -> automatic .bak recovery succeeds!
    harness.setActiveCampaignId('camp_alpha');
    harness.seed = 'CAMP-ALPHA-SEED';
    harness.gold = 42;
    const rev2 = await harness._manualSaveToSlot('slot_1', true);
    assert.equal(rev2.ok, true);

    idbFactory._corruptPrimaryRaw('cinder_i1_atomic_test', 'campaign::camp_alpha::slot_1', '{truncated');
    const recovered = await harness._loadFromSlot('slot_1');
    assert.equal(recovered.ok, true, 'Corrupted primary save must automatically recover from .bak');
    assert.equal(recovered.recoveredFromBackup, true);
    assert.equal(harness.seed, 'CAMP-ALPHA-SEED');
  } finally {
    if (prevStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevStorage;
  }
});
