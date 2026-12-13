/**
 * @file tests/wp/WP-01-01/boot-and-title.test.js
 * WP-01-01 Automated Verification Suite T(01-01):
 *   Lightweight Title Stage (TitleDioramaStage) & Phased BootCoordinator.
 *
 * Run with: node scripts/engineering/run-wp.mjs WP-01-01
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BootCoordinator,
  createBootCoordinator,
  BOOT_STATES,
  BOOT_TO_LIFECYCLE_STATE,
  SHELL_GRAPHICS_SETTINGS_KEY,
  SHELL_SAVE_STORAGE_PREFIX,
  SHELL_LEGACY_SAVE_KEY,
  SHELL_SAVE_SLOTS,
  DEFAULT_CAMPAIGN_STAGES,
} from '../../../src/app/BootCoordinator.js';
import {
  TitleDioramaStage,
  createTitleDioramaStage,
  TITLE_STAGE_MODES,
  TITLE_STAGE_BUDGETS,
  MAX_TITLE_MESHES,
  MAX_TITLE_DRAW_CALLS,
  MAX_TITLE_FPS,
} from '../../../src/title/index.js';
import { EventBus } from '../../../src/core/EventBus.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createMockStorage(initialEntries = {}) {
  const map = new Map(Object.entries(initialEntries));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
    get size() {
      return map.size;
    },
  };
}

function createMockRenderer() {
  const calls = [];
  return {
    calls,
    render(scene, camera) {
      calls.push({ scene, camera });
    },
  };
}

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

test('T(01-01)-1: Static import isolation & zero-emoji/text-hygiene audit', () => {
  const ownedSourceFiles = [
    'src/app/BootCoordinator.js',
    'src/title/TitleDioramaStage.js',
    'src/title/index.js',
  ];

  const forbiddenImportPatterns = [
    /main\.js$/i,
    /\/world\//i,
    /\/systems\//i,
    /\/dungeons\//i,
    /\/ui\//i,
    /\/platform\//i,
    /\/engine\//i,
    /VoxelIsometricIconRenderer/i,
    /BakedFantasyArtAtlases/i,
    /ShowcaseManifest/i,
    /UnifiedOpenWorldDirector/i,
    /MacroWorldGraph/i,
  ];

  const importSpecifierRegex =
    /(?:^|\n)\s*(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;

  for (const relPath of ownedSourceFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    const source = fs.readFileSync(absPath, 'utf8');

    const specifiers = [];
    for (const m of source.matchAll(importSpecifierRegex)) {
      const spec = m[1] || m[2];
      if (spec) specifiers.push(spec);
    }

    for (const spec of specifiers) {
      for (const pattern of forbiddenImportPatterns) {
        assert.equal(
          pattern.test(spec),
          false,
          `${relPath} must not import heavy runtime/world/UI module "${spec}" (matched ${pattern})`
        );
      }
    }

    const hygiene = validateTextHygiene(source, relPath);
    assert.equal(hygiene.ok, true, `Text hygiene failed for ${relPath}: ${JSON.stringify(hygiene.errors)}`);
  }

  // Verify exported user-facing labels obey text hygiene
  const labelsCheck = validateTextHygiene(
    { slots: SHELL_SAVE_SLOTS, stages: DEFAULT_CAMPAIGN_STAGES },
    'WP-01-01.labels'
  );
  assert.equal(labelsCheck.ok, true);
});

test('T(01-01)-2: preloadShell completes well under 50ms in Node with zero world/NPC/chunk/icon work', async () => {
  const storage = createMockStorage({
    [SHELL_GRAPHICS_SETTINGS_KEY]: JSON.stringify({
      distantHorizonsEnabled: true,
      renderDistanceChunks: 32,
      lodQuality: 'medium',
      lightingContrastMode: 'cinematic',
      microTextureStrength: 0.85,
    }),
    [`${SHELL_SAVE_STORAGE_PREFIX}autosave`]: JSON.stringify({
      schemaVersion: 19,
      savedAt: 1734000500000,
      payload: {
        seed: 'CINDER-9911-RIDGE',
        dayCount: 7,
        regionName: '碎石水车峡谷驿',
        party: [{ name: '艾尔文', level: 5 }],
      },
    }),
    // Legacy slot_1 read-only fallback
    [SHELL_LEGACY_SAVE_KEY]: JSON.stringify({
      schemaVersion: 12,
      savedAt: 1734000100000,
      seed: 'LEGACY-SEED-01',
      heroName: '莱拉',
      level: 3,
    }),
    // Corrupted JSON slot must be flagged, not throw
    [`${SHELL_SAVE_STORAGE_PREFIX}slot_2`]: '{broken-json',
    // Future schema version must be flagged as corrupted/unreadable
    [`${SHELL_SAVE_STORAGE_PREFIX}slot_3`]: JSON.stringify({
      schemaVersion: 999,
      savedAt: 1734000900000,
      seed: 'FUTURE-SEED',
    }),
  });

  const forbiddenWorldCalls = { world: 0, npc: 0, chunk: 0, icons: 0 };
  const coordinator = createBootCoordinator({
    storage,
    campaignHooks: {
      buildSpawnWorld() {
        forbiddenWorldCalls.world += 1;
        forbiddenWorldCalls.chunk += 1;
      },
      hydrateActorsAndUi() {
        forbiddenWorldCalls.npc += 1;
      },
    },
  });

  const t0 = performance.now();
  const [shellA, shellB] = await Promise.all([
    coordinator.preloadShell(),
    coordinator.preloadShell(),
  ]);
  const elapsedMs = performance.now() - t0;

  // Coalesced concurrent calls return identical frozen shell object
  assert.strictEqual(shellA, shellB);
  assert.equal(shellA.ready, true);
  assert.ok(
    elapsedMs < 50,
    `preloadShell() took ${elapsedMs.toFixed(2)}ms; must complete well under 50ms in Node`
  );
  assert.ok(shellA.durationMs < 50);

  // Settings parsed and normalized
  assert.equal(shellA.settings.renderDistanceChunks, 32);
  assert.equal(shellA.settings.lodQuality, 'medium');
  assert.equal(shellA.settings.lightingContrastMode, 'cinematic');
  assert.equal(shellA.settings.microTextureStrength, 0.85);

  // Save slot index parsed lightweight metadata without hydrating world
  assert.equal(shellA.saveSlots.length, 5);
  assert.equal(shellA.hasValidSave, true);
  assert.equal(shellA.corruptedSaveCount, 2);
  assert.equal(shellA.mostRecentValidSlot.slotId, 'autosave');
  assert.equal(shellA.mostRecentValidSlot.worldSeed, 'CINDER-9911-RIDGE');
  assert.equal(shellA.mostRecentValidSlot.heroName, '艾尔文');
  assert.equal(shellA.mostRecentValidSlot.level, 5);

  const slot1 = shellA.saveSlots.find((s) => s.slotId === 'slot_1');
  assert.equal(slot1.exists, true);
  assert.equal(slot1.corrupted, false);
  assert.equal(slot1.worldSeed, 'LEGACY-SEED-01');

  const slot2 = shellA.saveSlots.find((s) => s.slotId === 'slot_2');
  assert.equal(slot2.exists, true);
  assert.equal(slot2.corrupted, true);

  const slot3 = shellA.saveSlots.find((s) => s.slotId === 'slot_3');
  assert.equal(slot3.exists, true);
  assert.equal(slot3.corrupted, true);

  // Zero world/NPC/chunk/icon execution during shell preload
  assert.deepEqual(forbiddenWorldCalls, { world: 0, npc: 0, chunk: 0, icons: 0 });
  assert.deepEqual(shellA.invariants, {
    worldBuilt: false,
    worldTicks: 0,
    npcTicks: 0,
    chunkBuilds: 0,
    iconRasterizations: 0,
  });
  assert.equal(coordinator.state, BOOT_STATES.SHELL_READY);
  assert.equal(coordinator.lifecycleState, BOOT_TO_LIFECYCLE_STATE.SHELL_READY);

  await coordinator.dispose();
});

test('T(01-01)-3: TitleDioramaStage obeys <= 30 meshes, <= 30 FPS cap, voxel geometry, and 100% dispose()', () => {
  const renderer = createMockRenderer();
  let fakeNow = 0;
  const stage = createTitleDioramaStage({
    mode: TITLE_STAGE_MODES.DIORAMA,
    targetFps: 30,
    renderer,
    now: () => fakeNow,
  });

  // Strict budget checks
  assert.equal(stage.mounted, true);
  assert.equal(stage.disposed, false);
  assert.ok(stage.meshCount > 0, 'Diorama stage should build visible voxel meshes');
  assert.ok(
    stage.meshCount <= MAX_TITLE_MESHES,
    `meshCount (${stage.meshCount}) must be <= ${MAX_TITLE_MESHES}`
  );
  assert.ok(
    stage.estimatedDrawCalls <= MAX_TITLE_DRAW_CALLS,
    `estimatedDrawCalls (${stage.estimatedDrawCalls}) must be <= ${MAX_TITLE_DRAW_CALLS}`
  );
  assert.ok(stage.targetFps <= MAX_TITLE_FPS);

  // Strict voxel geometry check (only BoxGeometry, zero smooth primitives)
  const tracked = stage.getTrackedAssets();
  assert.ok(tracked.geometries.length > 0);
  assert.ok(tracked.materials.length > 0);
  assert.ok(tracked.textures.length > 0);
  for (const geo of tracked.geometries) {
    assert.equal(geo.type, 'BoxGeometry', `Title diorama geometry must be voxel BoxGeometry, got ${geo.type}`);
  }

  // Simulate 60Hz ticks over 1 second (60 ticks at 16.666ms) -> must render <= 30 frames
  for (let i = 0; i < 60; i += 1) {
    fakeNow = i * (1000 / 60);
    stage.renderIfDirty(renderer, fakeNow);
  }
  assert.ok(
    renderer.calls.length <= 31,
    `Expected <= 30 FPS cap (<= 31 renders in 1s), got ${renderer.calls.length}`
  );
  assert.ok(stage.skippedFrames >= 25, `Expected throttled frames, got ${stage.skippedFrames}`);

  // Zero world/NPC/chunk/icon ticks
  const metricsBefore = stage.getMetrics();
  assert.equal(metricsBefore.worldTicks, 0);
  assert.equal(metricsBefore.npcTicks, 0);
  assert.equal(metricsBefore.chunkBuilds, 0);
  assert.equal(metricsBefore.iconRasterizations, 0);

  // Instrument every tracked geometry, material, texture to prove exact single disposal
  const geoDisposeCounts = new Map();
  const matDisposeCounts = new Map();
  const texDisposeCounts = new Map();

  for (const geo of tracked.geometries) {
    geoDisposeCounts.set(geo, 0);
    const orig = geo.dispose.bind(geo);
    geo.dispose = () => {
      geoDisposeCounts.set(geo, geoDisposeCounts.get(geo) + 1);
      return orig();
    };
  }
  for (const mat of tracked.materials) {
    matDisposeCounts.set(mat, 0);
    const orig = mat.dispose.bind(mat);
    mat.dispose = () => {
      matDisposeCounts.set(mat, matDisposeCounts.get(mat) + 1);
      return orig();
    };
  }
  for (const tex of tracked.textures) {
    texDisposeCounts.set(tex, 0);
    const orig = tex.dispose.bind(tex);
    tex.dispose = () => {
      texDisposeCounts.set(tex, texDisposeCounts.get(tex) + 1);
      return orig();
    };
  }

  // Also ensure every geometry/material/texture on scene meshes is in tracked sets
  stage.scene.traverse((obj) => {
    if (obj.geometry) {
      assert.equal(geoDisposeCounts.has(obj.geometry), true, 'Untracked geometry found in TitleDioramaStage');
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        assert.equal(matDisposeCounts.has(m), true, 'Untracked material found in TitleDioramaStage');
        if (m.map) {
          assert.equal(texDisposeCounts.has(m.map), true, 'Untracked texture found in TitleDioramaStage');
        }
      }
    }
  });

  // Dispose once
  const report1 = stage.dispose();
  assert.equal(report1.alreadyDisposed, false);
  assert.equal(report1.activeResources, 0);
  assert.equal(report1.geometriesDisposed, tracked.geometries.length);
  assert.equal(report1.materialsDisposed, tracked.materials.length);
  assert.equal(report1.texturesDisposed, tracked.textures.length);

  for (const [geo, count] of geoDisposeCounts.entries()) {
    assert.equal(count, 1, `Geometry "${geo.uuid}" disposed ${count} times (expected exactly 1)`);
  }
  for (const [mat, count] of matDisposeCounts.entries()) {
    assert.equal(count, 1, `Material "${mat.uuid}" disposed ${count} times (expected exactly 1)`);
  }
  for (const [tex, count] of texDisposeCounts.entries()) {
    assert.equal(count, 1, `Texture "${tex.uuid}" disposed ${count} times (expected exactly 1)`);
  }

  // Scene graph & scope completely empty
  assert.equal(stage.disposed, true);
  assert.equal(stage.mounted, false);
  assert.equal(stage.scene.children.length, 0);
  assert.equal(stage.rootGroup.children.length, 0);
  assert.equal(stage.scene.background, null);
  assert.equal(stage.scene.fog, null);
  assert.equal(stage.getResourceStats().activeHandles, 0);

  // Second dispose is idempotent (no double-dispose)
  const report2 = stage.dispose();
  assert.equal(report2.alreadyDisposed, true);
  for (const count of geoDisposeCounts.values()) assert.equal(count, 1);
  for (const count of matDisposeCounts.values()) assert.equal(count, 1);
  for (const count of texDisposeCounts.values()) assert.equal(count, 1);

  // Rendering after dispose is a safe no-op
  const afterRender = stage.renderIfDirty(renderer, fakeNow + 100);
  assert.equal(afterRender.rendered, false);
  assert.equal(afterRender.reason, 'DISPOSED');
});

test('T(01-01)-4: TitleDioramaStage static mode uses event-driven rendering (renderIfDirty)', () => {
  const renderer = createMockRenderer();
  const stage = new TitleDioramaStage({
    mode: TITLE_STAGE_MODES.STATIC,
    renderer,
  });

  assert.equal(stage.mode, TITLE_STAGE_MODES.STATIC);
  assert.ok(stage.meshCount <= 1);
  assert.ok(stage.estimatedDrawCalls <= 1);

  // Initial dirty render executes once
  const r1 = stage.renderIfDirty(renderer, 100);
  assert.equal(r1.rendered, true);
  assert.equal(renderer.calls.length, 1);

  // Subsequent ticks without dirty events do NOT render
  for (let i = 1; i <= 15; i += 1) {
    const r = stage.renderIfDirty(renderer, 100 + i * 100);
    assert.equal(r.rendered, false);
    assert.equal(r.reason, 'CLEAN_STATIC');
  }
  assert.equal(renderer.calls.length, 1);

  // Resize marks stage dirty -> renders exactly once
  stage.resize(1440, 900);
  const rResize = stage.renderIfDirty(renderer, 2000);
  assert.equal(rResize.rendered, true);
  assert.equal(renderer.calls.length, 2);

  const rAfterResize = stage.renderIfDirty(renderer, 2100);
  assert.equal(rAfterResize.rendered, false);
  assert.equal(renderer.calls.length, 2);

  const disposeRes = stage.dispose();
  assert.equal(disposeRes.activeResources, 0);
  assert.equal(stage.getMetrics().geometriesDisposed, stage.getMetrics().geometriesCreated);
  assert.equal(stage.getMetrics().materialsDisposed, stage.getMetrics().materialsCreated);
  assert.equal(stage.getMetrics().texturesDisposed, stage.getMetrics().texturesCreated);
});

test('T(01-01)-5: BootCoordinator.showTitle runs 0 World Ticks, 0 NPC Ticks, 0 Chunk Builds across 120 frames', async () => {
  const renderer = createMockRenderer();
  const eventBus = new EventBus();
  const publishedEvents = [];
  eventBus.subscribeAll((ev) => publishedEvents.push(ev.type));

  let worldSimTicks = 0;
  let npcSimTicks = 0;
  let chunkBuildCount = 0;
  let fakeNow = 0;

  const coordinator = new BootCoordinator({
    storage: createMockStorage(),
    eventBus,
    now: () => fakeNow,
    titleStageOptions: {
      mode: TITLE_STAGE_MODES.DIORAMA,
      targetFps: 30,
      renderer,
    },
    campaignHooks: {
      buildSpawnWorld() {
        chunkBuildCount += 1;
      },
      hydrateActorsAndUi() {
        npcSimTicks += 1;
      },
    },
  });

  const titleRes = await coordinator.showTitle({
    renderInitialFrame: false,
  });

  assert.equal(titleRes.ok, true);
  assert.equal(coordinator.state, BOOT_STATES.TITLE);
  assert.equal(coordinator.lifecycleState, 'TITLE_SCREEN');
  assert.equal(coordinator.activeCampaign, null);
  assert.ok(coordinator.titleStage instanceof TitleDioramaStage);
  assert.equal(coordinator.assertTitleInvariants(), true);

  // Run 120 ticks (2 seconds at 60Hz) through phase-routed stepFrame
  for (let frame = 0; frame < 120; frame += 1) {
    fakeNow = frame * (1000 / 60);
    const frameRes = coordinator.stepFrame(renderer, fakeNow, {
      onGameFrame() {
        worldSimTicks += 1;
        npcSimTicks += 1;
      },
    });
    assert.equal(frameRes.phase, BOOT_STATES.TITLE);
    assert.equal(frameRes.worldTicks, 0);
    assert.equal(frameRes.npcTicks, 0);
    assert.equal(frameRes.chunkBuilds, 0);
  }

  // Strictly 0 World Ticks, 0 NPC Ticks, 0 Chunk Builds, 0 Icon Rasterizations
  assert.equal(worldSimTicks, 0);
  assert.equal(npcSimTicks, 0);
  assert.equal(chunkBuildCount, 0);

  const metrics = coordinator.getMetrics();
  assert.equal(metrics.worldTicks, 0);
  assert.equal(metrics.npcTicks, 0);
  assert.equal(metrics.chunkBuilds, 0);
  assert.equal(metrics.iconRasterizations, 0);
  assert.ok(metrics.titleStage.meshCount <= TITLE_STAGE_BUDGETS.maxMeshes);
  assert.ok(renderer.calls.length <= 61, `Expected <= 30 FPS over 2s, got ${renderer.calls.length}`);
  assert.equal(coordinator.assertTitleInvariants(), true);

  assert.ok(publishedEvents.includes('boot:shell_ready'));
  assert.ok(publishedEvents.includes('boot:title_mounted'));

  await coordinator.dispose();
  eventBus.dispose();
});

test('T(01-01)-6: loadCampaign runs staged progress, disposes TitleDioramaStage cleanly, and transitions to IN_GAME', async () => {
  const renderer = createMockRenderer();
  const coordinator = new BootCoordinator({
    storage: createMockStorage(),
    titleStageOptions: { renderer },
  });

  await coordinator.showTitle();
  const mountedTitleStage = coordinator.titleStage;
  assert.ok(mountedTitleStage && !mountedTitleStage.disposed);

  const progressEvents = [];
  const stateHistory = [];
  const unsubState = coordinator.onStateChange((next, prev) => {
    stateHistory.push(`${prev}->${next}`);
  });

  let gameFramesExecuted = 0;
  let campaignDisposed = false;

  const result = await coordinator.loadCampaign(
    { seed: 'CINDER-7042-GORGE', difficultyId: 'balanced' },
    {
      onProgress: (ev) => progressEvents.push(ev),
      stages: [
        {
          id: 'validate_request',
          label: '校验战役配置',
          weight: 0.2,
          async run(ctx) {
            ctx.reportProgress(0.5, { step: 'checking-seed' });
            return { validatedSeed: ctx.request.seed };
          },
        },
        {
          id: 'build_spawn_world',
          label: '构建出生点地形',
          weight: 0.5,
          async run(ctx) {
            ctx.reportProgress(0.5, { chunk: '0,0' });
            return { spawnChunkReady: true, seed: ctx.artifacts.validate_request.validatedSeed };
          },
        },
        {
          id: 'activate_session',
          label: '进入正式游戏世界',
          weight: 0.3,
          async run(ctx) {
            return {
              sessionId: `sess_${ctx.epoch}`,
              seed: ctx.artifacts.build_spawn_world.seed,
              frame() {
                gameFramesExecuted += 1;
              },
              dispose() {
                campaignDisposed = true;
              },
            };
          },
        },
      ],
    }
  );

  assert.equal(result.ok, true);
  assert.equal(result.aborted, false);
  assert.equal(result.toState, BOOT_STATES.IN_GAME);
  assert.equal(coordinator.state, BOOT_STATES.IN_GAME);
  assert.equal(coordinator.lifecycleState, 'IN_GAME');
  assert.equal(coordinator.activeCampaign.seed, 'CINDER-7042-GORGE');

  // TitleDioramaStage MUST be completely disposed upon entering IN_GAME
  assert.equal(coordinator.titleStage, null);
  assert.equal(mountedTitleStage.disposed, true);
  assert.equal(mountedTitleStage.getResourceStats().activeHandles, 0);

  // Monotonic staged progress reached 1.0
  assert.ok(progressEvents.length >= 6);
  for (let i = 1; i < progressEvents.length; i += 1) {
    assert.ok(
      progressEvents[i].progress >= progressEvents[i - 1].progress,
      `Progress must be monotonic: ${progressEvents[i - 1].progress} -> ${progressEvents[i].progress}`
    );
  }
  assert.equal(progressEvents[progressEvents.length - 1].progress, 1);

  assert.deepEqual(stateHistory, ['TITLE->LOADING_CAMPAIGN', 'LOADING_CAMPAIGN->IN_GAME']);

  // stepFrame now drives the formal campaign
  const gameFrameRes = coordinator.stepFrame(renderer, 500);
  assert.equal(gameFrameRes.phase, BOOT_STATES.IN_GAME);
  assert.equal(gameFramesExecuted, 1);

  // Clean returnToTitle disposes campaign and restores lightweight TitleDioramaStage
  const backRes = await coordinator.returnToTitle();
  assert.equal(backRes.ok, true);
  assert.equal(campaignDisposed, true);
  assert.equal(coordinator.state, BOOT_STATES.TITLE);
  assert.equal(coordinator.activeCampaign, null);
  assert.ok(coordinator.titleStage && !coordinator.titleStage.disposed);
  assert.notStrictEqual(coordinator.titleStage, mountedTitleStage);

  unsubState();
  await coordinator.dispose();
  assert.equal(coordinator.state, BOOT_STATES.DISPOSED);
  assert.equal(coordinator.getMetrics().activeResources, 0);
});

test('T(01-01)-7: cancelLoading() aborts in-flight campaign cleanly, discards stale output, and leaks 0 resources', async () => {
  const coordinator = new BootCoordinator({
    storage: createMockStorage(),
  });
  await coordinator.showTitle();

  const stage2Gate = createDeferred();
  let stage1GeoDisposed = 0;
  let stage1MatDisposed = 0;
  let stage1RollbackCalled = 0;
  let lateArtifactDisposed = 0;
  let lateTrackedDisposed = 0;
  let stage3Executed = false;
  let signalAbortedObserved = false;

  const progressAfterCancel = [];
  let cancelledAt = false;

  const loadPromise = coordinator.loadCampaign(
    { seed: 'CANCEL-ME-SEED' },
    {
      onProgress(ev) {
        if (cancelledAt) {
          progressAfterCancel.push(ev);
        }
      },
      stages: [
        {
          id: 'stage_alloc',
          label: '分配临时加载资源',
          weight: 0.3,
          async run(ctx) {
            ctx.track(
              {
                isBufferGeometry: true,
                dispose() {
                  stage1GeoDisposed += 1;
                },
              },
              { kind: 'geometry' }
            );
            ctx.track(
              {
                isMaterial: true,
                dispose() {
                  stage1MatDisposed += 1;
                },
              },
              { kind: 'material' }
            );
            ctx.onRollback(() => {
              stage1RollbackCalled += 1;
            });
            return { ready: true };
          },
        },
        {
          id: 'stage_slow',
          label: '异步加载区块',
          weight: 0.5,
          async run(ctx) {
            ctx.signal.addEventListener('abort', () => {
              signalAbortedObserved = true;
            });
            // Intentionally wait even after abort to simulate an uncooperative async worker
            await stage2Gate.promise;
            // Even if late code tries to emit progress or track a new resource, it must be discarded/disposed
            ctx.reportProgress(0.9, { stale: true });
            ctx.track(
              {
                dispose() {
                  lateTrackedDisposed += 1;
                },
              },
              { kind: 'other' }
            );
            return {
              dispose() {
                lateArtifactDisposed += 1;
              },
            };
          },
        },
        {
          id: 'stage_never',
          label: '不应执行的后续阶段',
          weight: 0.2,
          async run() {
            stage3Executed = true;
            return { shouldNeverExist: true };
          },
        },
      ],
    }
  );

  // Let stage 1 finish and stage 2 suspend
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(coordinator.state, BOOT_STATES.LOADING_CAMPAIGN);
  assert.equal(coordinator.isLoading, true);

  // Trigger cancelLoading() while stage 2 is still pending
  cancelledAt = true;
  const cancelRes = await coordinator.cancelLoading('USER_PRESSED_ESC');

  assert.equal(cancelRes.ok, true);
  assert.equal(cancelRes.cancelled, true);
  assert.equal(cancelRes.state, BOOT_STATES.TITLE);
  assert.equal(coordinator.state, BOOT_STATES.TITLE);
  assert.equal(coordinator.isLoading, false);
  assert.equal(coordinator.activeCampaign, null);
  assert.equal(signalAbortedObserved, true);

  // Stage 1 allocated resources and rollback hook were ALREADY freed immediately on cancel!
  assert.equal(stage1GeoDisposed, 1);
  assert.equal(stage1MatDisposed, 1);
  assert.equal(stage1RollbackCalled, 1);
  assert.equal(coordinator.assertTitleInvariants(), true);

  // Now resolve the stale stage 2 promise late
  stage2Gate.resolve();
  const loadRes = await loadPromise;

  assert.equal(loadRes.ok, false);
  assert.equal(loadRes.aborted, true);
  assert.equal(loadRes.stale, true);
  assert.equal(loadRes.code, 'LOAD_CANCELLED');
  assert.equal(loadRes.campaign, null);

  // Stale late output & late tracked resource were disposed and stage 3 NEVER ran
  assert.equal(stage3Executed, false);
  assert.equal(lateArtifactDisposed, 1);
  assert.equal(lateTrackedDisposed, 1);
  assert.equal(progressAfterCancel.length, 0, 'No stale progress events may fire after cancel');
  assert.equal(coordinator.state, BOOT_STATES.TITLE);
  assert.equal(coordinator.activeCampaign, null);
  assert.equal(coordinator.getMetrics().cancelledLoadsCount, 1);
  assert.equal(coordinator.getMetrics().staleLoadsDiscardedCount, 1);

  // Second cancelLoading() when idle in TITLE is a safe idempotent no-op
  const noopCancel = await coordinator.cancelLoading();
  assert.equal(noopCancel.ok, true);
  assert.equal(noopCancel.cancelled, false);
  assert.equal(noopCancel.state, BOOT_STATES.TITLE);

  await coordinator.dispose();
});

test('T(01-01)-8: Superseded loadCampaign discards stale load and commits only latest epoch', async () => {
  const coordinator = new BootCoordinator({
    storage: createMockStorage(),
  });
  await coordinator.showTitle();

  const slowGateA = createDeferred();
  let staleResourceADisposed = 0;
  let staleOutputADisposed = 0;

  const loadA = coordinator.loadCampaign(
    { seed: 'STALE-SEED-A' },
    {
      stages: [
        {
          id: 'slow_a',
          weight: 1,
          async run(ctx) {
            ctx.track({
              dispose() {
                staleResourceADisposed += 1;
              },
            });
            await slowGateA.promise;
            return {
              seed: 'STALE-SEED-A',
              dispose() {
                staleOutputADisposed += 1;
              },
            };
          },
        },
      ],
    }
  );

  await new Promise((r) => setTimeout(r, 5));

  // Start newer load B while load A is still running -> supersedes load A
  const loadB = coordinator.loadCampaign(
    { seed: 'FRESH-SEED-B' },
    {
      stages: [
        {
          id: 'fast_b',
          weight: 1,
          async run(ctx) {
            return { seed: ctx.request.seed, sessionId: `sess_${ctx.epoch}` };
          },
        },
      ],
    }
  );

  const resB = await loadB;
  assert.equal(resB.ok, true);
  assert.equal(coordinator.state, BOOT_STATES.IN_GAME);
  assert.equal(coordinator.activeCampaign.seed, 'FRESH-SEED-B');
  assert.equal(staleResourceADisposed, 1);

  // Now stale load A resolves AFTER load B already entered IN_GAME
  slowGateA.resolve();
  const resA = await loadA;

  assert.equal(resA.ok, false);
  assert.equal(resA.aborted, true);
  assert.equal(resA.stale, true);
  assert.equal(resA.code, 'LOAD_SUPERSEDED');
  assert.equal(staleOutputADisposed, 1);

  // Active campaign MUST still be FRESH-SEED-B!
  assert.equal(coordinator.state, BOOT_STATES.IN_GAME);
  assert.equal(coordinator.activeCampaign.seed, 'FRESH-SEED-B');
  assert.equal(coordinator.getMetrics().supersededLoadsCount, 1);
  assert.equal(coordinator.getMetrics().staleLoadsDiscardedCount, 1);

  await coordinator.dispose();
});

test('T(01-01)-9: External AbortSignal and stage error rollback return safely to TITLE without leaks', async () => {
  const coordinator = new BootCoordinator({
    storage: createMockStorage(),
  });
  await coordinator.showTitle();

  // Case A: Pre-aborted external AbortSignal executes 0 stages
  const preAborted = new AbortController();
  preAborted.abort('PRE_ABORTED');
  let preAbortedStageRan = false;
  const preRes = await coordinator.loadCampaign(
    { seed: 'NEVER-RUN' },
    {
      signal: preAborted.signal,
      stages: [
        {
          id: 's1',
          async run() {
            preAbortedStageRan = true;
          },
        },
      ],
    }
  );
  assert.equal(preRes.ok, false);
  assert.equal(preRes.aborted, true);
  assert.equal(preAbortedStageRan, false);
  assert.equal(coordinator.state, BOOT_STATES.TITLE);

  // Case B: External AbortSignal fires mid-load
  const midController = new AbortController();
  const midGate = createDeferred();
  let midResourceDisposed = 0;

  const midPromise = coordinator.loadCampaign(
    { seed: 'MID-ABORT' },
    {
      signal: midController.signal,
      stages: [
        {
          id: 'mid_stage',
          async run(ctx) {
            ctx.track({
              dispose() {
                midResourceDisposed += 1;
              },
            });
            await new Promise((resolve) => {
              ctx.signal.addEventListener('abort', resolve, { once: true });
              midGate.promise.then(resolve);
            });
          },
        },
      ],
    }
  );

  await new Promise((r) => setTimeout(r, 5));
  midController.abort('EXTERNAL_TIMEOUT');
  const midRes = await midPromise;
  assert.equal(midRes.ok, false);
  assert.equal(midRes.aborted, true);
  assert.equal(midResourceDisposed, 1);
  assert.equal(coordinator.state, BOOT_STATES.TITLE);
  assert.equal(coordinator.assertTitleInvariants(), true);

  // Case C: Real stage error rolls back stage 1 resources and returns cleanly to TITLE
  let errRollbackDisposed = 0;
  const errRes = await coordinator.loadCampaign(
    { seed: 'FAIL-SEED' },
    {
      stages: [
        {
          id: 'step_ok',
          weight: 0.5,
          async run(ctx) {
            ctx.track({
              dispose() {
                errRollbackDisposed += 1;
              },
            });
            return { partial: true };
          },
        },
        {
          id: 'step_boom',
          weight: 0.5,
          async run() {
            throw new Error('Corrupted world descriptor');
          },
        },
      ],
    }
  );
  assert.equal(errRes.ok, false);
  assert.equal(errRes.aborted, false);
  assert.equal(errRes.code, 'LOAD_FAILED');
  assert.match(errRes.message, /Corrupted world descriptor/);
  assert.equal(errRollbackDisposed, 1);
  assert.equal(coordinator.state, BOOT_STATES.TITLE);
  assert.equal(coordinator.activeCampaign, null);
  assert.equal(coordinator.assertTitleInvariants(), true);

  await coordinator.dispose();
  assert.equal(coordinator.getMetrics().activeResources, 0);
});

test('T(01-01)-10: TitleDioramaStage startLoop() cancels timers on dispose() and IN_GAME -> cancelLoading restores clean TITLE', async () => {
  const renderer = createMockRenderer();
  const stage = createTitleDioramaStage({
    mode: TITLE_STAGE_MODES.DIORAMA,
    targetFps: 30,
    renderer,
  });

  const started = stage.startLoop(renderer);
  assert.equal(started, true);
  await new Promise((r) => setTimeout(r, 45));
  const rendersBeforeDispose = renderer.calls.length;
  assert.ok(rendersBeforeDispose >= 1);

  stage.dispose();
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(
    renderer.calls.length,
    rendersBeforeDispose,
    'No further frames may render after TitleDioramaStage.dispose() stops the loop'
  );

  // Verify IN_GAME -> loadCampaign -> cancelLoading tears down previous campaign and restores clean TITLE
  const coordinator = new BootCoordinator({ storage: createMockStorage() });
  await coordinator.showTitle();
  let firstDisposed = false;
  await coordinator.loadCampaign(
    { seed: 'FIRST-RUN' },
    {
      stages: [
        {
          id: 'activate_session',
          async run() {
            return {
              seed: 'FIRST-RUN',
              dispose() {
                firstDisposed = true;
              },
            };
          },
        },
      ],
    }
  );
  assert.equal(coordinator.state, BOOT_STATES.IN_GAME);

  const gate = createDeferred();
  const secondLoad = coordinator.loadCampaign(
    { seed: 'SECOND-RUN' },
    {
      stages: [
        {
          id: 'wait',
          async run() {
            await gate.promise;
          },
        },
      ],
    }
  );
  await new Promise((r) => setTimeout(r, 5));
  const cancelRes = await coordinator.cancelLoading('ABORT_RELOAD');
  gate.resolve();
  await secondLoad;

  assert.equal(cancelRes.state, BOOT_STATES.TITLE);
  assert.equal(firstDisposed, true);
  assert.equal(coordinator.activeCampaign, null);
  assert.equal(coordinator.assertTitleInvariants(), true);

  await coordinator.dispose();
});
