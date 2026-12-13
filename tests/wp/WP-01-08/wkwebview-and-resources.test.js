/**
 * @file tests/wp/WP-01-08/wkwebview-and-resources.test.js
 * Automated verification suite for WP-01-08:
 *   1. WebGL2 / WKWebView / Apple Silicon Metal / software capability detection & tier downgrade
 *   2. GpuResourceRegistry 50-cycle zero-leak proof (pet, mining/vein meshes, dining tableware roots)
 *      with strict shared/title asset protection & deterministic teardown order
 *   3. LifecycleGuard macOS WKWebView resize debouncing, blur/visibility throttling,
 *      webglcontextlost/webglcontextrestored recovery hooks, and full dispose()
 *   4. PerformanceAndCullingOptimizer3D honest unclamped wall-clock FPS vs clamped physics dt,
 *      honest culling/LOD stats, and complete disposability
 *   5. src-tauri/tauri.conf.json JSON/CSP/macOS WKWebView schema validation
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  WebGLCapabilityProfile,
  detectWebGLCapabilityProfile,
  classifySoftwareRenderer,
  formatCapabilitySummary,
  GpuResourceRegistry,
  createGpuResourceRegistry,
  OWNER_SHARED,
  OWNER_TITLE,
  KNOWN_LEAKED_SCENE_ROOT_NAMES,
  DISPOSAL_PHASE_ORDER,
  LifecycleGuard,
  createLifecycleGuard,
  LIFECYCLE_MODES,
} from '../../../src/resources/index.js';

import {
  PerformanceAndCullingOptimizer3D,
  AdaptiveQualityGovernor3D,
  LOD_TIER_0_FULL,
  LOD_TIER_1_MEDIUM,
  LOD_TIER_2_LOW,
  LOD_TIER_3_DORMANT,
} from '../../../src/engine/PerformanceAndCullingOptimizer3D.js';

import { PetCompanionDirector3D } from '../../../src/systems/PetCompanionsAndBonding3D.js';
import { MiningAndGeologyDirector3D } from '../../../src/systems/MiningMetallurgyAndAlchemy3D.js';
import { TabletopDiningPlatingDirector3D } from '../../../src/systems/TablewareAndDiningPlating3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/* ============================================================================
 * Test Helpers & Mocks
 * ========================================================================== */

function createMockEventTarget() {
  const listeners = new Map();
  return {
    addEventListener(type, fn, opts) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add({ fn, opts });
    },
    removeEventListener(type, fn) {
      const set = listeners.get(type);
      if (!set) return;
      for (const rec of set) {
        if (rec.fn === fn) set.delete(rec);
      }
      if (set.size === 0) listeners.delete(type);
    },
    dispatch(type, event = {}) {
      const set = listeners.get(type);
      if (!set) return;
      for (const rec of Array.from(set)) {
        rec.fn(event);
      }
    },
    listenerCount(type = null) {
      if (type) return listeners.get(type)?.size || 0;
      let total = 0;
      for (const set of listeners.values()) total += set.size;
      return total;
    },
  };
}

function createMockWebGLContext({
  version = 2,
  vendor = 'Apple Inc.',
  renderer = 'Apple GPU',
  unmaskedVendor = 'Apple Inc.',
  unmaskedRenderer = 'Apple M2',
  maxTextureSize = 16384,
  maxRenderbufferSize = 16384,
  maxSamples = 4,
  extensions = {},
  drawingBufferWidth = 2560,
  drawingBufferHeight = 1600,
  contextLost = false,
  loseContextSpy = null,
} = {}) {
  const params = new Map([
    [0x1f00, vendor],
    [0x1f01, renderer],
    [0x1f02, version === 2 ? 'WebGL 2.0 (OpenGL ES 3.0)' : 'WebGL 1.0 (OpenGL ES 2.0)'],
    [0x8b8c, version === 2 ? 'WebGL GLSL ES 3.00' : 'WebGL GLSL ES 1.00'],
    [0x0d33, maxTextureSize],
    [0x84e8, maxRenderbufferSize],
    [0x8d57, version === 2 ? maxSamples : 0],
    [0x8b4d, 32],
    [0x8dfb, 1024],
    [0x8dfd, 1024],
    [0x8cdf, version === 2 ? 8 : 1],
    [0x9245, unmaskedVendor],
    [0x9246, unmaskedRenderer],
    [0x84ff, 16],
  ]);

  const extMap = {
    WEBGL_debug_renderer_info: {
      UNMASKED_VENDOR_WEBGL: 0x9245,
      UNMASKED_RENDERER_WEBGL: 0x9246,
    },
    WEBGL_lose_context: {
      loseContext() {
        if (typeof loseContextSpy === 'function') loseContextSpy();
      },
    },
    ...extensions,
  };

  const gl = {
    VENDOR: 0x1f00,
    RENDERER: 0x1f01,
    VERSION: 0x1f02,
    SHADING_LANGUAGE_VERSION: 0x8b8c,
    MAX_TEXTURE_SIZE: 0x0d33,
    MAX_RENDERBUFFER_SIZE: 0x84e8,
    MAX_SAMPLES: 0x8d57,
    MAX_COMBINED_TEXTURE_IMAGE_UNITS: 0x8b4d,
    MAX_VERTEX_UNIFORM_VECTORS: 0x8dfb,
    MAX_FRAGMENT_UNIFORM_VECTORS: 0x8dfd,
    MAX_COLOR_ATTACHMENTS: 0x8cdf,
    drawingBufferWidth,
    drawingBufferHeight,
    getParameter(code) {
      return params.has(code) ? params.get(code) : null;
    },
    getExtension(name) {
      return extMap[name] || null;
    },
    getContextAttributes() {
      return {
        alpha: false,
        antialias: true,
        depth: true,
        stencil: false,
        powerPreference: 'high-performance',
      };
    },
    isContextLost() {
      return contextLost;
    },
  };

  if (version === 2) {
    gl.createVertexArray = () => ({});
    gl.renderbufferStorageMultisample = () => {};
  }

  return gl;
}

function makeTrackedDisposable(threeObj) {
  let disposeCount = 0;
  const origDispose = typeof threeObj.dispose === 'function' ? threeObj.dispose.bind(threeObj) : null;
  threeObj.dispose = () => {
    disposeCount += 1;
    threeObj._disposed = true;
    if (origDispose) origDispose();
  };
  Object.defineProperty(threeObj, '_disposeCount', {
    get() {
      return disposeCount;
    },
  });
  return threeObj;
}

/* ============================================================================
 * 1. WebGLCapabilityProfile Tests
 * ========================================================================== */

test('WebGLCapabilityProfile: headless/Node safe without browser globals and downgrades cleanly to low', () => {
  const profile = detectWebGLCapabilityProfile();
  assert.ok(profile instanceof WebGLCapabilityProfile);
  assert.equal(profile.available, false);
  assert.equal(profile.webglVersion, 0);
  assert.equal(profile.isWebGL2, false);
  assert.equal(profile.runtimeEngine, 'node_headless');
  assert.equal(profile.isHeadless, true);
  assert.equal(profile.recommendedQualityTier, 'low');
  assert.equal(profile.recommendedShaderQuality.tier, 'LOW');
  assert.equal(profile.recommendedRenderBudget.bloomEnabled, false);
  assert.equal(profile.recommendedRenderBudget.msaaSamples, 0);
  assert.ok(profile.downgradeReasons.includes('no_webgl_context'));
  assert.equal(profile.supportsTimerQuery(), false);
  assert.equal(profile.isDegraded(), true);

  // JSON serializable & summary formatter works
  const json = JSON.parse(JSON.stringify(profile.toJSON()));
  assert.equal(json.contractVersion, 1);
  assert.equal(json.recommendedQualityTier, 'low');
  assert.ok(formatCapabilitySummary(profile).includes('NoWebGL'));
});

test('WebGLCapabilityProfile: detects macOS WKWebView + Apple Silicon Metal and caps Retina to safe standard budget', () => {
  const gl = createMockWebGLContext({
    version: 2,
    vendor: 'Apple Inc.',
    renderer: 'Apple GPU',
    unmaskedVendor: 'Apple Inc.',
    unmaskedRenderer: 'Apple M2 Pro',
    maxTextureSize: 16384,
    maxRenderbufferSize: 16384,
    maxSamples: 4,
    extensions: {
      EXT_color_buffer_float: {},
      EXT_disjoint_timer_query_webgl2: null, // WKWebView typically does not expose timer query
    },
  });

  const mockWindow = {
    __TAURI__: { core: {} },
    devicePixelRatio: 2,
    innerWidth: 1440,
    innerHeight: 900,
    navigator: {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)',
      platform: 'MacIntel',
    },
  };

  const profile = detectWebGLCapabilityProfile({ gl, window: mockWindow });
  assert.equal(profile.available, true);
  assert.equal(profile.webglVersion, 2);
  assert.equal(profile.isWebGL2, true);
  assert.equal(profile.usedFallback, false);
  assert.equal(profile.isWKWebView, true);
  assert.equal(profile.runtimeEngine, 'webkit_tauri');
  assert.equal(profile.isAppleSilicon, true);
  assert.equal(profile.isMetal, true);
  assert.equal(profile.isSoftwareRenderer, false);
  assert.equal(profile.hardwareAccelerated, true);
  assert.equal(profile.maxTextureSize, 16384);
  assert.equal(profile.maxSamples, 4);
  assert.equal(profile.hasDisjointTimerQueryWebgl2, false);
  assert.equal(profile.gpuTimerQuerySupported, false);

  // WP-01-02 Retina guardrail: standard tier, DPR 1.0 (1.296M px instead of 5.184M px), 1024 shadow, Bloom OFF
  assert.equal(profile.recommendedQualityTier, 'standard');
  assert.equal(profile.recommendedRenderBudget.targetDpr, 1.0);
  assert.equal(profile.recommendedRenderBudget.effectivePixelCountAt1440x900, 1440 * 900);
  assert.equal(profile.recommendedRenderBudget.shadowMapSize, 1024);
  assert.equal(profile.recommendedRenderBudget.bloomEnabled, false);
  assert.equal(profile.recommendedShaderQuality.tier, 'MEDIUM');
  assert.ok(profile.downgradeReasons.includes('wkwebview_retina_budget_cap'));
});

test('WebGLCapabilityProfile: software renderers downgrade to low while hardware Linux Mesa is NOT falsely flagged', () => {
  // Software cases
  for (const swName of [
    'Google SwiftShader',
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))',
    'llvmpipe (LLVM 15.0.7, 256 bits)',
    'Mesa OffScreen',
    'Microsoft Basic Render Driver',
    'Apple Software Renderer',
  ]) {
    const cls = classifySoftwareRenderer(swName, 'Google Inc.');
    assert.equal(cls.isSoftware, true, `Expected software classification for "${swName}"`);
    assert.equal(cls.hardwareAccelerated, false);
  }

  // Hardware Mesa cases MUST NOT be penalized (fixes audited over-broad /mesa/i regex!)
  for (const hwName of [
    'Mesa Intel(R) UHD Graphics 770 (ADL-S GT1)',
    'AMD Radeon RX 6800 (radeonsi, navi21, LLVM 17, DRM 3.54, Mesa 24.0.2)',
    'ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Max, Unspecified Version)',
  ]) {
    const cls = classifySoftwareRenderer(hwName, 'Mesa');
    assert.equal(cls.isSoftware, false, `Hardware GPU "${hwName}" must not be classified as software`);
    assert.equal(cls.hardwareAccelerated, true);
  }

  // Full SwiftShader profile check
  const swGl = createMockWebGLContext({
    version: 2,
    unmaskedVendor: 'Google Inc. (Google)',
    unmaskedRenderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))',
    maxTextureSize: 8192,
    maxSamples: 4,
    extensions: { EXT_color_buffer_float: {} },
  });
  const swProfile = detectWebGLCapabilityProfile({
    gl: swGl,
    window: {
      devicePixelRatio: 1,
      innerWidth: 1280,
      innerHeight: 800,
      navigator: { userAgent: 'Mozilla/5.0 HeadlessChrome/124.0', platform: 'MacIntel' },
    },
  });
  assert.equal(swProfile.isSoftwareRenderer, true);
  assert.equal(swProfile.isMetal, false);
  assert.equal(swProfile.recommendedQualityTier, 'low');
  assert.equal(swProfile.recommendedShaderQuality.tier, 'LOW');
  assert.equal(swProfile.recommendedRenderBudget.shadowMapSize, 512);
  assert.equal(swProfile.recommendedRenderBudget.msaaSamples, 0);
});

test('WebGLCapabilityProfile: detects WebGL1 fallback, discrete WebGL2 high tier + timer query, and cleans up probe canvas', () => {
  // WebGL1 fallback when webgl2 fails
  let probeLost = false;
  const webgl1Mock = createMockWebGLContext({
    version: 1,
    unmaskedRenderer: 'Intel Iris OpenGL Engine',
    maxTextureSize: 4096,
    maxSamples: 0,
    loseContextSpy: () => {
      probeLost = true;
    },
  });
  const mockDoc = {
    createElement(tag) {
      assert.equal(tag, 'canvas');
      return {
        width: 300,
        height: 150,
        getContext(kind) {
          if (kind === 'webgl2') return null;
          if (kind === 'webgl') return webgl1Mock;
          return null;
        },
      };
    },
  };
  const fbProfile = detectWebGLCapabilityProfile({
    document: mockDoc,
    window: {
      devicePixelRatio: 1,
      innerWidth: 1280,
      innerHeight: 720,
      navigator: { userAgent: 'Mozilla/5.0 Chrome/120.0', platform: 'Linux' },
    },
  });
  assert.equal(fbProfile.webglVersion, 1);
  assert.equal(fbProfile.isWebGL2, false);
  assert.equal(fbProfile.usedFallback, true);
  assert.equal(fbProfile.maxSamples, 0);
  assert.equal(fbProfile.recommendedQualityTier, 'low');
  assert.equal(fbProfile.recommendedShaderQuality.tier, 'LOW');
  assert.equal(probeLost, true, 'Temporary probe WebGL context must be released via WEBGL_lose_context');

  // Discrete desktop WebGL2 with EXT_disjoint_timer_query_webgl2
  const highGl = createMockWebGLContext({
    version: 2,
    unmaskedVendor: 'NVIDIA Corporation',
    unmaskedRenderer: 'NVIDIA GeForce RTX 4080',
    maxTextureSize: 16384,
    maxRenderbufferSize: 16384,
    maxSamples: 8,
    extensions: {
      EXT_color_buffer_float: {},
      EXT_disjoint_timer_query_webgl2: { TIME_ELAPSED_EXT: 0x88bf, GPU_DISJOINT_EXT: 0x8fbb },
      EXT_texture_filter_anisotropic: { MAX_TEXTURE_MAX_ANISOTROPY_EXT: 0x84ff },
    },
  });
  const highProfile = detectWebGLCapabilityProfile({
    gl: highGl,
    window: {
      devicePixelRatio: 1,
      innerWidth: 1920,
      innerHeight: 1080,
      navigator: { userAgent: 'Mozilla/5.0 Chrome/126.0', platform: 'Win32' },
    },
  });
  assert.equal(highProfile.isWebGL2, true);
  assert.equal(highProfile.hasDisjointTimerQueryWebgl2, true);
  assert.equal(highProfile.gpuTimerQuerySupported, true);
  assert.equal(highProfile.recommendedQualityTier, 'high');
  assert.equal(highProfile.recommendedShaderQuality.tier, 'HIGH');
  assert.equal(highProfile.recommendedRenderBudget.shadowMapSize, 2048);
  assert.equal(highProfile.recommendedRenderBudget.msaaSamples, 4);
  assert.equal(highProfile.recommendedRenderBudget.bloomEnabled, true);
});

/* ============================================================================
 * 2. GpuResourceRegistry 50-Cycle Zero-Leak & Shared/Title Protection Tests
 * ========================================================================== */

test('GpuResourceRegistry: 50 mount/dispose cycles yield 0 leaked session resources while preserving shared & title assets', () => {
  const scene = new THREE.Scene();
  const unregisteredShaderMaterials = [];
  const registry = createGpuResourceRegistry({
    scene,
    onShaderUnregister: (mat) => {
      unregisteredShaderMaterials.push(mat);
    },
  });

  // Register persistent SHARED assets (must NEVER be disposed by gameplay sessions)
  const sharedVoxelGeo = makeTrackedDisposable(new THREE.BoxGeometry(1, 1, 1));
  const sharedVoxelMat = makeTrackedDisposable(new THREE.MeshStandardMaterial({ color: 0x8a7967 }));
  const sharedAtlasTex = makeTrackedDisposable(new THREE.DataTexture(new Uint8Array(16), 2, 2));
  registry.registerShared(sharedVoxelGeo, { kind: 'geometry', sharedKey: 'shared:voxel_unit_box' });
  registry.registerShared(sharedVoxelMat, { kind: 'material', sharedKey: 'shared:voxel_pbr_mat' });
  registry.registerShared(sharedAtlasTex, { kind: 'texture', sharedKey: 'shared:atlas_page_0' });

  // Register TITLE stage assets (must NEVER be disposed by gameplay sessions)
  const titleStageRoot = new THREE.Group();
  titleStageRoot.name = 'title_diorama_stage_root';
  const titleGeo = makeTrackedDisposable(new THREE.BoxGeometry(2, 2, 2));
  const titleMat = makeTrackedDisposable(new THREE.MeshStandardMaterial({ color: 0xc9a15a }));
  titleStageRoot.add(new THREE.Mesh(titleGeo, titleMat));
  scene.add(titleStageRoot);

  registry.registerTitle(titleStageRoot, { kind: 'sceneRoot', id: 'title:stage_root' });
  registry.registerTitle(titleGeo, { kind: 'geometry', id: 'title:stage_geo' });
  registry.registerTitle(titleMat, { kind: 'material', id: 'title:stage_mat' });

  const baselineStats = registry.getStats();
  assert.equal(baselineStats.sharedCount, 3);
  assert.equal(baselineStats.titleCount, 3);
  assert.equal(baselineStats.totalTrackedEntries, 6);

  // Guardrail: disposeSession MUST refuse protected owners
  assert.throws(() => registry.disposeSession('shared'), /refuses protected owner/i);
  assert.throws(() => registry.disposeSession('title'), /refuses protected owner/i);

  // Run 50 repeated session mount -> play -> dispose cycles
  const CYCLES = 50;
  for (let cycle = 1; cycle <= CYCLES; cycle += 1) {
    const sid = `campaign_cycle_${cycle}`;
    const owner = `session:${sid}`;
    const mockTarget = createMockEventTarget();
    let workerTerminatedCount = 0;
    const mockWorker = {
      terminate() {
        workerTerminatedCount += 1;
      },
    };

    // Session retains SHARED & TITLE assets too (ref-counted overlap!)
    registry.retain(sharedVoxelGeo, { owner, kind: 'geometry', sharedKey: 'shared:voxel_unit_box' });
    registry.retain(sharedVoxelMat, { owner, kind: 'material', sharedKey: 'shared:voxel_pbr_mat' });
    registry.retain(titleMat, { owner, kind: 'material' });
    assert.equal(registry.getRefCount(sharedVoxelGeo), 2);
    assert.equal(registry.getRefCount(sharedVoxelMat), 2);
    assert.equal(registry.getRefCount(titleMat), 2);

    // 1. Pet companions root (previously leaked) — mixes session-owned & shared material
    const petRoot = new THREE.Group();
    petRoot.name = 'pet_companions_director_root';
    const petGeo = makeTrackedDisposable(new THREE.BoxGeometry(0.5, 0.5, 0.8));
    const petMat = makeTrackedDisposable(new THREE.MeshStandardMaterial({ color: 0xd9a86c }));
    const petMesh = new THREE.Mesh(petGeo, petMat);
    const petSharedCollar = new THREE.Mesh(sharedVoxelGeo, sharedVoxelMat);
    petRoot.add(petMesh, petSharedCollar);
    scene.add(petRoot);
    registry.registerSceneRoot(petRoot, { owner });
    registry.registerGeometry(petGeo, { owner });
    registry.registerMaterial(petMat, { owner });

    // 2. Mining & geology root with 2 mineral vein meshes (previously leaked 2 meshes / 4,236 tris)
    const miningRoot = new THREE.Group();
    miningRoot.name = 'mining_and_geology_root';
    const veinGeos = [];
    const veinMats = [];
    for (let v = 0; v < 2; v += 1) {
      const anchor = new THREE.Group();
      anchor.name = `vein_anchor_vein_node_${cycle}_${v}`;
      const vGeo = makeTrackedDisposable(new THREE.BoxGeometry(0.8, 1.2, 0.8));
      const vMat = makeTrackedDisposable(new THREE.MeshStandardMaterial({ color: 0x4b77be }));
      const vMesh = new THREE.Mesh(vGeo, vMat);
      vMesh.name = `mineral_vein_mesh_${v}`;
      vMesh.userData.veinId = v === 0 ? 'mithril' : 'iron';
      anchor.add(vMesh);
      miningRoot.add(anchor);
      veinGeos.push(vGeo);
      veinMats.push(vMat);
    }
    scene.add(miningRoot);
    registry.registerSceneRoot(miningRoot, { owner });

    // 3. Dining tableware root (previously leaked)
    const diningRoot = new THREE.Group();
    diningRoot.name = 'TabletopDiningPlatingDirector3DRoot';
    const dishGeo = makeTrackedDisposable(new THREE.BoxGeometry(0.3, 0.1, 0.3));
    const dishTex = makeTrackedDisposable(new THREE.DataTexture(new Uint8Array(16), 2, 2));
    const dishMat = makeTrackedDisposable(new THREE.MeshStandardMaterial({ map: dishTex }));
    diningRoot.add(new THREE.Mesh(dishGeo, dishMat));
    scene.add(diningRoot);
    registry.registerSceneRoot(diningRoot, { owner });

    // 4. RenderTarget, Texture, Listener, Worker owned by session
    const renderTarget = makeTrackedDisposable(new THREE.WebGLRenderTarget(512, 512));
    const sessionTex = makeTrackedDisposable(new THREE.DataTexture(new Uint8Array(64), 4, 4));
    const onInput = () => {};
    registry.registerRenderTarget(renderTarget, { owner, estimatedGpuBytes: 512 * 512 * 4 });
    registry.registerTexture(sessionTex, { owner, estimatedGpuBytes: 64 });
    registry.registerListener(mockTarget, 'keydown', onInput, { owner });
    registry.registerWorker(mockWorker, { owner });
    assert.equal(mockTarget.listenerCount('keydown'), 1);

    // Tear down session
    const teardown = registry.disposeSession(sid, { scene });
    assert.equal(teardown.errors.length, 0);
    assert.ok(teardown.preservedSharedCount >= 3, 'Shared and title assets must be preserved during teardown');
    assert.deepEqual(
      teardown.detachedSceneRoots.sort(),
      [...KNOWN_LEAKED_SCENE_ROOT_NAMES].sort()
    );

    // Every session-owned resource disposed EXACTLY ONCE (never leaked, never double-disposed)
    assert.equal(petGeo._disposeCount, 1);
    assert.equal(petMat._disposeCount, 1);
    assert.equal(veinGeos[0]._disposeCount, 1);
    assert.equal(veinGeos[1]._disposeCount, 1);
    assert.equal(veinMats[0]._disposeCount, 1);
    assert.equal(veinMats[1]._disposeCount, 1);
    assert.equal(dishGeo._disposeCount, 1);
    assert.equal(dishMat._disposeCount, 1);
    assert.equal(dishTex._disposeCount, 1);
    assert.equal(renderTarget._disposeCount, 1);
    assert.equal(sessionTex._disposeCount, 1);
    assert.equal(workerTerminatedCount, 1);
    assert.equal(mockTarget.listenerCount('keydown'), 0);

    // Shared & title assets MUST remain completely untouched (0 disposals, refCount back to 1)
    assert.equal(sharedVoxelGeo._disposeCount, 0);
    assert.equal(sharedVoxelMat._disposeCount, 0);
    assert.equal(sharedAtlasTex._disposeCount, 0);
    assert.equal(titleGeo._disposeCount, 0);
    assert.equal(titleMat._disposeCount, 0);
    assert.equal(registry.getRefCount(sharedVoxelGeo), 1);
    assert.equal(registry.getRefCount(sharedVoxelMat), 1);
    assert.equal(registry.getRefCount(titleMat), 1);

    // Leak audit after EVERY cycle MUST report 0 leaks & 0 residual roots/vein meshes
    const audit = registry.auditLeaks(sid, { scene });
    assert.equal(audit.ok, true, `Cycle ${cycle} leaked resources: ${JSON.stringify(audit)}`);
    assert.equal(audit.leakedTotal, 0);
    assert.deepEqual(audit.residualSceneRoots, []);
    assert.equal(audit.residualVeinMeshes, 0);
    assert.equal(audit.corruptedProtectedCount, 0);
    assert.equal(audit.totalTrackedEntries, 6, `Cycle ${cycle} must return flat to baseline 6 protected entries`);

    // Scene retains ONLY the title stage root
    assert.equal(scene.children.length, 1);
    assert.equal(scene.children[0].name, 'title_diorama_stage_root');
  }

  // After 50 cycles: global audit clean, shader unregister called for every disposed material, zero monotonic growth
  const finalAudit = registry.auditLeaks(null, { scene });
  assert.equal(finalAudit.ok, true);
  assert.equal(finalAudit.leakedTotal, 0);
  assert.equal(finalAudit.totalTrackedEntries, 6);
  assert.equal(finalAudit.protectedCounts.shared, 3);
  assert.equal(finalAudit.protectedCounts.title, 3);
  assert.equal(unregisteredShaderMaterials.length, CYCLES * 4); // petMat + 2 veinMats + dishMat per cycle
});

test('GpuResourceRegistry: enforces deterministic disposal phase order, sweeps untracked leaked roots, and isolates concurrent sessions', () => {
  const scene = new THREE.Scene();
  const phaseOrder = [];
  const registry = new GpuResourceRegistry({
    scene,
    onShaderUnregister: () => phaseOrder.push('shader_unregister'),
  });

  const owner = 'session:order_test';
  const mockListenerTarget = createMockEventTarget();
  const root = new THREE.Group();
  root.name = 'pet_companions_director_root';
  scene.add(root);

  registry.registerTexture({ isTexture: true, dispose: () => phaseOrder.push('texture') }, { owner });
  registry.registerGeometry({ isBufferGeometry: true, dispose: () => phaseOrder.push('geometry') }, { owner });
  registry.registerMaterial({ isMaterial: true, dispose: () => phaseOrder.push('material') }, { owner });
  registry.registerRenderTarget({ isWebGLRenderTarget: true, dispose: () => phaseOrder.push('renderTarget') }, { owner });
  registry.registerSceneRoot(root, {
    owner,
    disposeFn: (r) => {
      phaseOrder.push('sceneRoot');
      r.parent?.remove(r);
    },
  });
  registry.registerWorker({ terminate: () => phaseOrder.push('worker') }, { owner });
  registry.registerListener(
    () => phaseOrder.push('listener'),
    undefined,
    undefined,
    { owner }
  );
  registry.retain({ dispose: () => phaseOrder.push('other') }, { owner, kind: 'other' });

  // Also inject an UNTRACKED orphaned mining root directly into scene to verify automatic sweep
  const orphanMiningRoot = new THREE.Group();
  orphanMiningRoot.name = 'mining_and_geology_root';
  const orphanVeinGeo = makeTrackedDisposable(new THREE.BoxGeometry(1, 1, 1));
  const orphanVeinMesh = new THREE.Mesh(orphanVeinGeo, makeTrackedDisposable(new THREE.MeshBasicMaterial()));
  orphanVeinMesh.name = 'vein_anchor_orphan_1';
  orphanMiningRoot.add(orphanVeinMesh);
  scene.add(orphanMiningRoot);

  const report = registry.disposeSession('order_test', { scene });
  assert.deepEqual(DISPOSAL_PHASE_ORDER, [
    'listener',
    'worker',
    'sceneRoot',
    'renderTarget',
    'material',
    'geometry',
    'texture',
    'other',
  ]);
  assert.deepEqual(phaseOrder, [
    'listener',
    'worker',
    'sceneRoot',
    'renderTarget',
    'shader_unregister',
    'material',
    'geometry',
    'texture',
    'other',
    'shader_unregister', // from sweeping untracked orphan mining_and_geology_root material
  ]);
  assert.deepEqual(report.sweptKnownLeakedRoots, ['mining_and_geology_root']);
  assert.equal(orphanVeinGeo._disposeCount, 1);
  assert.equal(registry.auditLeaks('order_test', { scene }).ok, true);

  // ResourceScope adapter contract check
  const scope = registry.createSessionScope('scope_adapter_run');
  const scopeGeo = makeTrackedDisposable(new THREE.BoxGeometry(1, 1, 1));
  let scopeCbRan = false;
  scope.retain(scopeGeo, { kind: 'geometry', estimatedGpuBytes: 1024 });
  scope.onDispose(() => {
    scopeCbRan = true;
  });
  assert.equal(scope.getStats().activeHandles, 1);
  assert.equal(scope.getStats().totalEstimatedGpuBytes, 1024);
  scope.dispose({ scene });
  assert.equal(scope.disposed, true);
  assert.equal(scopeCbRan, true);
  assert.equal(scopeGeo._disposeCount, 1);
  assert.equal(registry.auditLeaks('scope_adapter_run', { scene }).ok, true);

  // Concurrent session isolation: session A teardown must NOT dispose resource still retained by session B
  const sharedBetweenSessions = makeTrackedDisposable(new THREE.BoxGeometry(1, 1, 1));
  registry.registerGeometry(sharedBetweenSessions, { owner: 'session:A' });
  registry.registerGeometry(sharedBetweenSessions, { owner: 'session:B' });

  registry.disposeSession('A');
  assert.equal(sharedBetweenSessions._disposeCount, 0, 'Session B still owns shared geometry');
  assert.equal(registry.getRefCount(sharedBetweenSessions), 1);

  registry.disposeSession('B');
  assert.equal(sharedBetweenSessions._disposeCount, 1, 'Disposed once last session releases');
  assert.equal(mockListenerTarget.listenerCount(), 0);
});

test('GpuResourceRegistry: real V19 PetCompanionDirector3D, MiningAndGeologyDirector3D (2 vein meshes), and TabletopDiningPlatingDirector3D roots tear down to 0 residual nodes', () => {
  const scene = new THREE.Scene();
  const registry = createGpuResourceRegistry({ scene });

  // Protect a shared material passed into TabletopDiningPlatingDirector3D
  const sharedPbrMat = makeTrackedDisposable(new THREE.MeshStandardMaterial({ color: 0x998877 }));
  const sharedEmissiveMat = makeTrackedDisposable(new THREE.MeshBasicMaterial({ color: 0xffaa44 }));
  registry.registerShared(sharedPbrMat, { kind: 'material', sharedKey: 'shared:v19_pbr' });
  registry.registerShared(sharedEmissiveMat, { kind: 'material', sharedKey: 'shared:v19_emissive' });

  const sid = 'real_v19_directors_run';
  const owner = `session:${sid}`;

  const petDirector = new PetCompanionDirector3D();
  const miningDirector = new MiningAndGeologyDirector3D();
  miningDirector.spawnMineralVeinNode('vein_cuprite_copper', { x: 4, y: 0, z: -6 });
  miningDirector.spawnMineralVeinNode('vein_hematite_iron', { x: -5, y: 0, z: -8 });
  const diningDirector = new TabletopDiningPlatingDirector3D({
    parentGroup: scene,
    pbrMaterial: sharedPbrMat,
    emissiveMaterial: sharedEmissiveMat,
  });

  scene.add(petDirector.sceneRoot);
  scene.add(miningDirector.sceneRoot);

  registry.registerSceneRoot(petDirector.sceneRoot, { owner });
  registry.registerSceneRoot(miningDirector.sceneRoot, { owner });
  registry.registerSceneRoot(diningDirector.rootGroup, { owner });

  // Pre-teardown audit detects active session roots + 2 real mineral vein nodes
  const preAudit = registry.auditLeaks(sid, { scene });
  assert.equal(preAudit.ok, false);
  assert.equal(preAudit.leakedByKind.sceneRoot, 3);
  assert.equal(preAudit.residualSceneRoots.length, 3);
  assert.ok(preAudit.residualVeinMeshes >= 2, `Expected >=2 vein meshes before teardown, got ${preAudit.residualVeinMeshes}`);
  assert.ok(preAudit.residualTriangles > 0, 'Real mineral vein meshes must report positive triangles before teardown');

  // Teardown session -> all 3 director roots & both mineral vein meshes must vanish cleanly
  const report = registry.disposeSession(sid, { scene });
  assert.equal(report.errors.length, 0);
  assert.deepEqual(
    report.detachedSceneRoots.sort(),
    [...KNOWN_LEAKED_SCENE_ROOT_NAMES].sort()
  );
  assert.equal(scene.children.length, 0);
  assert.equal(sharedPbrMat._disposeCount, 0, 'Shared PBR material passed to dining director must NOT be disposed');
  assert.equal(sharedEmissiveMat._disposeCount, 0, 'Shared emissive material passed to dining director must NOT be disposed');

  const postAudit = registry.auditLeaks(sid, { scene });
  assert.equal(postAudit.ok, true);
  assert.equal(postAudit.leakedTotal, 0);
  assert.deepEqual(postAudit.residualSceneRoots, []);
  assert.equal(postAudit.residualVeinMeshes, 0);
  assert.equal(postAudit.residualMeshCount, 0);
  assert.equal(postAudit.residualTriangles, 0);
  assert.equal(postAudit.corruptedProtectedCount, 0);
});

/* ============================================================================
 * 3. LifecycleGuard Tests (Resize Debounce, Blur/Visibility, Context Lost/Restored, Dispose)
 * ========================================================================== */

test('LifecycleGuard: debounces WKWebView resize bursts, detects DPR display switch, throttles blur/hidden, recovers webglcontextlost, and disposes cleanly', () => {
  const win = Object.assign(createMockEventTarget(), {
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 2,
  });
  const doc = Object.assign(createMockEventTarget(), {
    hidden: false,
    visibilityState: 'visible',
    hasFocus: () => true,
  });
  const canvas = Object.assign(createMockEventTarget(), {
    clientWidth: 1280,
    clientHeight: 800,
    width: 2560,
    height: 1600,
  });

  // Deterministic fake timer harness
  let fakeNowMs = 1000;
  let nextTimerId = 1;
  const timers = new Map();
  const fakeSetTimeout = (fn, delay) => {
    const id = nextTimerId++;
    timers.set(id, { fn, fireAt: fakeNowMs + delay });
    return id;
  };
  const fakeClearTimeout = (id) => {
    timers.delete(id);
  };
  const advanceTime = (ms) => {
    fakeNowMs += ms;
    for (const [id, t] of Array.from(timers.entries())) {
      if (t.fireAt <= fakeNowMs) {
        timers.delete(id);
        t.fn();
      }
    }
  };

  const resizeCalls = [];
  const modeChanges = [];
  const contextEvents = [];
  const recoveryOrder = [];
  const caughtErrors = [];

  const guard = createLifecycleGuard({
    window: win,
    document: doc,
    canvas,
    resizeDebounceMs: 100,
    blurFpsCap: 15,
    observeResize: false,
    now: () => fakeNowMs,
    setTimeout: fakeSetTimeout,
    clearTimeout: fakeClearTimeout,
    onResize: (info) => resizeCalls.push(info),
    onThrottleChange: (state, prev) => modeChanges.push({ prev, next: state.mode, cap: state.targetFpsCap }),
    onContextLost: (_ev, state) => contextEvents.push({ type: 'lost', mode: state.mode }),
    onContextRestored: (_ev, state) => contextEvents.push({ type: 'restored', mode: state.mode }),
    onError: (err, ctx) => caughtErrors.push({ message: err?.message, phase: ctx.phase }),
  });

  guard.registerRecoveryHook(() => recoveryOrder.push('rebuild_render_targets'));
  guard.registerRecoveryHook(() => {
    recoveryOrder.push('throwing_hook');
    throw new Error('simulated_nonfatal_recovery_error');
  });
  guard.registerRecoveryHook(() => recoveryOrder.push('recompile_shaders'));

  assert.equal(guard.mode, LIFECYCLE_MODES.ACTIVE);
  assert.ok(guard.getStats().attachedListeners >= 8);

  // A. Rapid macOS window drag burst (15 events) -> debounced into ONE callback
  for (let i = 1; i <= 15; i += 1) {
    canvas.clientWidth = 1280 + i * 10;
    canvas.clientHeight = 800 + i * 5;
    win.dispatch('resize');
    advanceTime(20);
  }
  assert.equal(resizeCalls.length, 0, 'Must still be debouncing during continuous drag');
  advanceTime(100);
  assert.equal(resizeCalls.length, 1, 'Drag burst collapses to a single resize callback');
  assert.equal(resizeCalls[0].width, 1430);
  assert.equal(resizeCalls[0].height, 875);
  assert.equal(resizeCalls[0].displayChanged, false);

  // Move window from Retina (DPR 2) to external display (DPR 1)
  win.devicePixelRatio = 1;
  win.dispatch('resize');
  advanceTime(100);
  assert.equal(resizeCalls.length, 2);
  assert.equal(resizeCalls[1].dpr, 1);
  assert.equal(resizeCalls[1].previousDpr, 2);
  assert.equal(resizeCalls[1].displayChanged, true);

  // B. Window blur -> throttled at 15 FPS (~66.67ms min interval)
  win.dispatch('blur');
  assert.equal(guard.mode, LIFECYCLE_MODES.THROTTLED);
  assert.equal(guard.getState().targetFpsCap, 15);
  assert.equal(guard.shouldRunFrame(2000), true);
  assert.equal(guard.shouldRunFrame(2016), false, '60Hz frame skipped while blurred at 15 FPS cap');
  assert.equal(guard.shouldRunFrame(2040), false);
  assert.equal(guard.shouldRunFrame(2070), true, 'Allowed once >= 66.67ms elapsed');

  // C. Document visibility hidden -> paused (0 FPS)
  doc.hidden = true;
  doc.visibilityState = 'hidden';
  doc.dispatch('visibilitychange');
  assert.equal(guard.mode, LIFECYCLE_MODES.PAUSED);
  assert.equal(guard.getState().shouldRender, false);
  assert.equal(guard.shouldRunFrame(3000), false);

  // Restore visibility & focus
  doc.hidden = false;
  doc.visibilityState = 'visible';
  doc.dispatch('visibilitychange');
  win.dispatch('focus');
  assert.equal(guard.mode, LIFECYCLE_MODES.ACTIVE);
  assert.equal(guard.shouldRunFrame(3016), true);

  // D. webglcontextlost calls event.preventDefault(), defers resize, pauses frames;
  //    webglcontextrestored runs all recovery hooks & replays deferred resize!
  let defaultPrevented = false;
  canvas.dispatch('webglcontextlost', {
    preventDefault() {
      defaultPrevented = true;
    },
  });
  assert.equal(defaultPrevented, true, 'webglcontextlost MUST call event.preventDefault()');
  assert.equal(guard.mode, LIFECYCLE_MODES.CONTEXT_LOST);
  assert.equal(guard.shouldRunFrame(4000), false);

  // Resize while context is lost must defer until restored
  canvas.clientWidth = 1600;
  canvas.clientHeight = 960;
  win.dispatch('resize');
  advanceTime(200);
  assert.equal(resizeCalls.length, 2, 'Resize must not fire while WebGL context is lost');

  // Restore WebGL context
  canvas.dispatch('webglcontextrestored', {});
  assert.equal(guard.mode, LIFECYCLE_MODES.ACTIVE);
  assert.deepEqual(recoveryOrder, ['rebuild_render_targets', 'throwing_hook', 'recompile_shaders']);
  assert.equal(caughtErrors.length, 1);
  assert.equal(caughtErrors[0].phase, 'onContextRestored');
  assert.equal(resizeCalls.length, 3, 'Deferred resize replays cleanly on context restore');
  assert.equal(resizeCalls[2].width, 1600);
  assert.equal(resizeCalls[2].height, 960);
  assert.equal(contextEvents.length, 2);

  // E. Full dispose() removes EVERY listener and cancels pending timers cleanly
  win.dispatch('resize'); // schedule a pending timer
  assert.equal(timers.size, 1);
  guard.dispose();
  guard.dispose(); // idempotent

  assert.equal(guard.disposed, true);
  assert.equal(guard.mode, LIFECYCLE_MODES.DISPOSED);
  assert.equal(timers.size, 0, 'Pending resize timer must be cleared on dispose');
  assert.equal(guard.getStats().attachedListeners, 0);
  assert.equal(win.listenerCount(), 0, 'Zero window listeners remaining after dispose');
  assert.equal(doc.listenerCount(), 0, 'Zero document listeners remaining after dispose');
  assert.equal(canvas.listenerCount(), 0, 'Zero canvas listeners remaining after dispose');
  assert.equal(guard.shouldRunFrame(5000), false);
});

/* ============================================================================
 * 4. PerformanceAndCullingOptimizer3D Honest FPS & Disposability Tests
 * ========================================================================== */

test('PerformanceAndCullingOptimizer3D: separates real unclamped wall-clock frame ms from clamped physics dt (100ms frame reports 10 FPS, NOT 20 FPS)', () => {
  // Test A: Explicit nowMs advancing 100ms per frame while physics dt is clamped to 0.05 (50ms)
  const optimizer = new PerformanceAndCullingOptimizer3D({ showTelemetryByDefault: false });
  const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.5, 500);
  camera.position.set(0, 10, 20);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  // Frame 0 anchors wall clock at t=1000ms; Frames 1..20 advance 100ms each while dt is clamped to 0.05s!
  for (let i = 0; i <= 20; i += 1) {
    optimizer.update({
      dt: 0.05, // clamped physics step (50ms) — previously fooled optimizer into reporting 20 FPS!
      nowMs: 1000 + i * 100, // real wall-clock 100ms per frame (10 FPS)
      elapsed: i * 0.05,
      camera,
      entities: [],
    });
  }

  const stats = optimizer.getStats();
  assert.equal(stats.governor.sampleCount, 20);
  assert.equal(stats.governor.rawFrameMs, 100);
  assert.equal(stats.governor.simStepMs, 50);
  assert.equal(stats.governor.dtWasClamped, true);
  assert.ok(
    Math.abs(stats.governor.slidingWindowAvgMs - 100) < 0.01,
    `Expected honest 100ms avg, got ${stats.governor.slidingWindowAvgMs}`
  );
  assert.ok(
    Math.abs(stats.governor.fps - 10.0) < 0.05,
    `Expected honest ~10 FPS (not false 20 FPS), got ${stats.governor.fps}`
  );
  assert.equal(stats.governor.longFrameCount, 20);
  assert.ok(stats.governor.qualityTier >= 1, 'Slow 100ms frames must engage adaptive quality step-down');

  // Test B: 300ms hitch frame must NOT be silently rewritten to 16.67ms (60 FPS)
  optimizer.update({
    dt: 0.05,
    rawFrameMs: 300,
    elapsed: 1.05,
    camera,
    entities: [],
  });
  const hitchStats = optimizer.getStats();
  assert.equal(hitchStats.governor.rawFrameMs, 300);
  assert.equal(hitchStats.governor.maxRawFrameMs, 300);
  assert.ok(hitchStats.governor.fps < 10.0, '300ms hitch must lower FPS, never inflate toward 60 FPS');

  // Test C: Injected wall clock on AdaptiveQualityGovernor3D separates wall time even when only clamped dt is passed
  let wallClockMs = 5000;
  const gov = new AdaptiveQualityGovernor3D({ now: () => wallClockMs });
  assert.equal(gov.currentFps, null, 'Must not fabricate 60 FPS before first real frame sample');
  for (let i = 0; i <= 10; i += 1) {
    gov.update(0.05, camera); // caller only passes clamped dt=0.05
    wallClockMs += 100; // real frame took 100ms
  }
  assert.equal(gov.lastRawFrameMs, 100);
  assert.equal(gov.lastSimStepMs, 50);
  assert.equal(gov.dtWasClamped, true);
  assert.ok(Math.abs(gov.currentFps - 10.0) < 0.05);

  // Test D: resetWallClock prevents background-tab resume spike
  wallClockMs += 60000; // 60s tab hidden
  gov.resetWallClock();
  gov.update(1 / 60, camera); // anchor
  wallClockMs += 16.6667;
  gov.update(1 / 60, camera);
  assert.ok(Math.abs(gov.lastRawFrameMs - 16.6667) < 0.1, 'Wall clock reset prevents 60s pause spike');

  optimizer.dispose();
  gov.dispose();
});

test('PerformanceAndCullingOptimizer3D: culling/LOD stats are honest and dispose() cleanly tears down references while protecting shared pool', () => {
  const sharedGeo = makeTrackedDisposable(new THREE.BoxGeometry(1, 1, 1));
  const optimizer = new PerformanceAndCullingOptimizer3D({
    showTelemetryByDefault: false,
    scene: new THREE.Scene(),
  });
  optimizer.registerSharedGeometry('shared:npc_torso', sharedGeo);

  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.5, 500);
  camera.position.set(0, 4, 0);
  camera.lookAt(0, 4, -50);
  camera.updateMatrixWorld();

  // Create 4 entities placed cleanly across Tier 0 (<28m), Tier 1 (28-56m), Tier 2 (56-105m), Tier 3 (>105m)
  const makeEnt = (id, z) => {
    const mesh = new THREE.Mesh(sharedGeo, new THREE.MeshBasicMaterial());
    mesh.position.set(0, 4, z);
    return { id, mesh, position: { x: 0, y: 4, z }, animState: 'idle' };
  };
  const entities = [
    makeEnt('near_t0', -15),
    makeEnt('mid_t1', -40),
    makeEnt('far_t2', -80),
    makeEnt('dormant_t3', -160),
  ];

  const schedStats = optimizer.update({
    dt: 1 / 60,
    rawFrameMs: 16.67,
    elapsed: 0.1,
    camera,
    entities,
  });

  assert.equal(schedStats.totalEntities, 4);
  assert.equal(schedStats.tier0Count, 1);
  assert.equal(schedStats.tier1Count, 1);
  assert.equal(schedStats.tier2Count, 1);
  assert.equal(schedStats.tier3Count, 1);
  assert.equal(entities[0].lodTier, LOD_TIER_0_FULL);
  assert.equal(entities[1].lodTier, LOD_TIER_1_MEDIUM);
  assert.equal(entities[2].lodTier, LOD_TIER_2_LOW);
  assert.equal(entities[3].lodTier, LOD_TIER_3_DORMANT);
  assert.equal(entities[3].mesh.visible, false);
  assert.equal(schedStats.visibleEntities + schedStats.culledEntities, 4);

  // Calling scheduler with null camera resets ALL culling/LOD/AI counters honestly to 0
  const noCamStats = optimizer.scheduler.updateFrame({ dt: 1 / 60, camera: null, entities });
  assert.equal(noCamStats.totalEntities, 0);
  assert.equal(noCamStats.aiTicksExecutedThisFrame, 0);
  assert.equal(noCamStats.aiTicksSkippedThisFrame, 0);
  assert.equal(noCamStats.clustersTotal, 0);

  // Register a cluster & point light, then dispose optimizer
  optimizer.registerWorldCluster({ id: 'cluster_test_1', x: 0, y: 0, z: -20, radius: 15 });
  optimizer.registerPointLights([new THREE.PointLight(0xffaa55, 2, 20)]);
  assert.equal(optimizer.clusterCuller.clusters.length, 1);

  optimizer.dispose();
  optimizer.dispose(); // idempotent

  assert.equal(optimizer.disposed, true);
  assert.equal(optimizer.scene, null);
  assert.equal(optimizer.camera, null);
  assert.equal(optimizer.renderer, null);
  assert.equal(optimizer.clusterCuller.clusters.length, 0);
  assert.equal(optimizer.governor._managedLights.length, 0);
  assert.equal(sharedGeo._disposeCount, 0, 'Shared VRAM pool prototypes must NOT be disposed on session optimizer teardown');

  // Post-dispose update is a safe no-op
  const afterDispose = optimizer.update({ dt: 1 / 60, rawFrameMs: 16.67, camera, entities });
  assert.equal(afterDispose.totalEntities, 0);
});

/* ============================================================================
 * 5. src-tauri/tauri.conf.json Validation
 * ========================================================================== */

test('src-tauri/tauri.conf.json: valid Tauri v2 JSON preserving metadata, icons, WKWebView tuning, and WebGL2/Worker CSP', () => {
  const confPath = path.join(REPO_ROOT, 'src-tauri', 'tauri.conf.json');
  const raw = fs.readFileSync(confPath, 'utf8');
  const conf = JSON.parse(raw);

  // Preserve core product metadata & build config
  assert.equal(conf.$schema, 'https://schema.tauri.app/config/2');
  assert.equal(conf.productName, '烬冠之门');
  assert.equal(conf.version, '1.0.0');
  assert.equal(conf.identifier, 'com.cindercrown.chronicles');
  assert.equal(conf.build.devUrl, 'http://localhost:1420');
  assert.equal(conf.build.frontendDist, '../dist');

  // Preserve withGlobalTauri: true and main window geometry + macOS WKWebView refinements
  assert.equal(conf.app.withGlobalTauri, true);
  assert.ok(Array.isArray(conf.app.windows) && conf.app.windows.length >= 1);
  const mainWin = conf.app.windows.find((w) => w.label === 'main');
  assert.ok(mainWin, 'Expected main window config');
  assert.equal(mainWin.width, 1280);
  assert.equal(mainWin.height, 800);
  assert.equal(mainWin.minWidth, 1024);
  assert.equal(mainWin.minHeight, 640);
  assert.equal(mainWin.resizable, true);
  assert.equal(mainWin.zoomHotkeysEnabled, false);
  assert.equal(mainWin.allowLinkPreview, false);
  assert.equal(mainWin.dragDropEnabled, false);
  assert.equal(mainWin.backgroundThrottling, 'throttle');
  assert.match(mainWin.backgroundColor, /^#[0-9a-fA-F]{6}$/);

  // Verify release CSP & dev CSP support Worker blob URLs + Tauri IPC without weakening release script-src
  const csp = conf.app.security.csp;
  const devCsp = conf.app.security.devCsp;
  assert.equal(typeof csp, 'string');
  assert.equal(typeof devCsp, 'string');
  assert.ok(csp.includes("worker-src 'self' blob:"), 'Release CSP must allow blob Web Workers');
  assert.ok(csp.includes("img-src 'self' data: blob:"), 'Release CSP must allow data/blob images');
  assert.ok(csp.includes("script-src 'self';"), 'Release CSP must keep strict script-src self');
  assert.ok(!csp.includes("'unsafe-eval'"), 'Release CSP must not enable unsafe-eval');
  assert.ok(csp.includes('ipc:'), 'Release CSP connect-src must permit Tauri v2 IPC');
  assert.ok(devCsp.includes("worker-src 'self' blob:"), 'Dev CSP must allow blob Web Workers');
  assert.ok(devCsp.includes('ws://localhost:1420'), 'Dev CSP must permit Vite HMR WebSocket');

  // Preserve bundle metadata, macOS minimumSystemVersion, and verify all declared icons exist on disk
  assert.equal(conf.bundle.active, true);
  assert.equal(conf.bundle.category, 'RolePlayingGame');
  assert.ok(Array.isArray(conf.bundle.icon) && conf.bundle.icon.length >= 5);
  for (const iconRel of conf.bundle.icon) {
    const iconAbs = path.join(REPO_ROOT, 'src-tauri', iconRel);
    assert.ok(fs.existsSync(iconAbs), `Declared Tauri icon missing on disk: ${iconRel}`);
  }
  assert.equal(conf.bundle.macOS.minimumSystemVersion, '13.0');
});
