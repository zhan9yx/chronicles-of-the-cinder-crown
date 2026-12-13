/**
 * @file tests/wp/WP-01-07/lazy-asset-queue.test.js
 * T(01-07) Unit & Integration Suite for LazyAssetQueue and IconLoadPolicy.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_LOAD_CANCELLED_CODE,
  ASSET_LOAD_PRIORITIES,
  AssetLoadCancelledError,
  LazyAssetQueue,
  createLazyAssetQueue,
  isAssetLoadCancelledError,
} from '../../../src/assets/LazyAssetQueue.js';

import {
  BOOT_ICON_RASTERIZATIONS_ALLOWED,
  BOOT_RASTERIZATION_FORBIDDEN_CODE,
  BULK_PREWARM_FORBIDDEN_CODE,
  IconLoadPolicy,
  IconPolicyViolationError,
  TRANSPARENT_GLYPH_PLACEHOLDER_SVG,
  createIconLoadPolicy,
} from '../../../src/assets/IconLoadPolicy.js';

import VoxelRenderer, {
  VOXEL_ICON_IDS,
  clearVoxelIconCache,
  getVoxelIconDataUrl,
} from '../../../src/ui/VoxelIsometricIconRenderer.js';

import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function nextMacroTick(ms = 0) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

test('T(01-07)-01: Boot & Title zero-rasterization hard gate blocks bulk prewarm and Track 2 rasterization while allowing Track 1 SVG glyphs', async () => {
  clearVoxelIconCache();
  let underlyingRasterCalls = 0;
  let underlyingPrewarmCalls = 0;

  const instrumentedRenderer = {
    VOXEL_ICON_IDS,
    resolveItemOrDishToVoxelIconId: VoxelRenderer.resolveItemOrDishToVoxelIconId,
    prewarmVoxelIconCache(ids, size) {
      underlyingPrewarmCalls += 1;
      return VoxelRenderer.prewarmVoxelIconCache(ids, size);
    },
    getVoxelIconDataUrl(id, size) {
      underlyingRasterCalls += 1;
      return getVoxelIconDataUrl(id, size);
    },
    renderVoxelIconCanvas(id, size) {
      underlyingRasterCalls += 1;
      return VoxelRenderer.renderVoxelIconCanvas(id, size);
    },
  };

  const policy = createIconLoadPolicy({
    initialLifecycleState: 'BOOT_PRELOAD',
  });
  const guarded = policy.createGuardedVoxelRendererAdapter(instrumentedRenderer);

  assert.equal(BOOT_ICON_RASTERIZATIONS_ALLOWED, 0);
  assert.equal(policy.isZeroRasterPhase(), true);

  // 1. Track 1 navigation glyphs are permitted in BOOT_PRELOAD and TITLE_SCREEN
  const g1 = policy.resolveNavigationGlyph('nav_new_game', (id) => `<svg data-glyph="${id}"></svg>`);
  assert.equal(g1, '<svg data-glyph="nav_new_game"></svg>');
  assert.equal(guarded.getVoxelIconDataUrl('nav_continue'), TRANSPARENT_GLYPH_PLACEHOLDER_SVG);

  // 2. Bulk prewarm of all 616 icons is intercepted with 0 rasterizations
  assert.equal(VOXEL_ICON_IDS.length, 616);
  const bakedBoot = guarded.prewarmVoxelIconCache(VOXEL_ICON_IDS, 64);
  assert.equal(bakedBoot, 0);
  assert.equal(underlyingPrewarmCalls, 0);
  assert.equal(underlyingRasterCalls, 0);

  // 3. Transition to TITLE_SCREEN: zero-rasterization gate remains strictly enforced
  policy.setLifecycleState('TITLE_SCREEN');
  assert.equal(policy.isZeroRasterPhase(), true);

  const blockedUrl = guarded.getVoxelIconDataUrl('wpn_longsword', 64);
  assert.equal(blockedUrl, TRANSPARENT_GLYPH_PLACEHOLDER_SVG);
  const blockedAsync = await guarded.loadIconAsync('food_scorpion_mushroom_hotpot');
  assert.equal(blockedAsync, TRANSPARENT_GLYPH_PLACEHOLDER_SVG);

  const titlePanelSchedule = policy.schedulePanelIcons({
    panelId: 'title_rogue_panel',
    visibleIds: ['nav_settings', 'wpn_longsword', 'wpn_greatsword'],
    offscreenIds: VOXEL_ICON_IDS.slice(0, 50),
    maxPrefetch: 16,
    resolver: (id) => instrumentedRenderer.getVoxelIconDataUrl(id, 64),
  });
  assert.equal(titlePanelSchedule.blockedByBootGate, true);
  assert.deepEqual(titlePanelSchedule.visibleScheduled, ['nav_settings']);
  assert.deepEqual(titlePanelSchedule.prefetchScheduled, []);
  assert.equal(underlyingRasterCalls, 0);
  assert.equal(policy.queue.getPendingCount(), 0);

  // 4. Strict mode throws explicit policy error codes
  const strictPolicy = new IconLoadPolicy({
    initialLifecycleState: 'TITLE_SCREEN',
    strictViolationThrow: true,
  });
  assert.throws(
    () => strictPolicy.guardBulkPrewarm(VOXEL_ICON_IDS),
    (err) => err instanceof IconPolicyViolationError && err.code === BULK_PREWARM_FORBIDDEN_CODE
  );
  const strictAdapter = strictPolicy.createGuardedVoxelRendererAdapter(instrumentedRenderer);
  assert.throws(
    () => strictAdapter.getVoxelIconDataUrl('wpn_longsword'),
    (err) => err instanceof IconPolicyViolationError && err.code === BOOT_RASTERIZATION_FORBIDDEN_CODE
  );

  // 5. Verify boot budget audit report
  const budgetAudit = policy.verifyBootBudget();
  assert.equal(budgetAudit.ok, true);
  assert.equal(budgetAudit.bootRasterizations, 0);
  assert.equal(budgetAudit.bootIconRasterizationsAllowed, 0);
  assert.ok(budgetAudit.blockedBulkPrewarms >= 1);
  assert.ok(budgetAudit.blockedBootRasterizations >= 4);

  // 6. Bulk prewarm remains forbidden even after entering IN_GAME, while single on-demand load succeeds
  policy.setLifecycleState('IN_GAME');
  assert.equal(policy.isZeroRasterPhase(), false);
  assert.equal(guarded.prewarmVoxelIconCache(VOXEL_ICON_IDS, 64), 0);
  assert.equal(underlyingPrewarmCalls, 0);

  const realSwordDataUrl = await guarded.loadIconAsync('wpn_longsword');
  assert.equal(typeof realSwordDataUrl, 'string');
  assert.ok(realSwordDataUrl.startsWith('data:image/png;base64,'));
  assert.equal(underlyingRasterCalls, 1);
  assert.equal(policy.verifyBootBudget().bootRasterizations, 0);

  policy.dispose();
  strictPolicy.dispose();
});

test('T(01-07)-02: 616-item inventory & 140-garment wardrobe panels schedule only visible items (high) + bounded prefetch (idle)', async () => {
  assert.equal(VOXEL_ICON_IDS.length, 616);

  const executionOrder = [];
  const queue = createLazyAssetQueue({
    maxConcurrency: 4,
    frameBudgetMs: 10.0,
  });
  const policy = createIconLoadPolicy({
    queue,
    initialLifecycleState: 'IN_GAME',
    defaultMaxPrefetch: 16,
  });

  const visible20 = VOXEL_ICON_IDS.slice(0, 20);
  const offscreen596 = VOXEL_ICON_IDS.slice(20);

  const handle = policy.schedulePanelIcons({
    panelId: 'inventory_616',
    visibleIds: visible20,
    offscreenIds: offscreen596,
    maxPrefetch: 16,
    resolver: async (id) => {
      executionOrder.push(id);
      return `baked:${id}`;
    },
  });

  // Immediately after scheduling (before first macrotask slice):
  assert.equal(handle.visibleScheduled.length, 20);
  assert.equal(handle.prefetchScheduled.length, 16);
  assert.equal(handle.skippedFarOffscreenCount, 596 - 16);
  assert.equal(queue.getPendingCount(), 36);

  const initialQueueStats = queue.getStats();
  assert.equal(initialQueueStats.queuedByPriority.high, 20);
  assert.equal(initialQueueStats.queuedByPriority.idle, 16);

  const visibleMap = await handle.whenVisibleReady;
  assert.equal(visibleMap.size, 20);
  for (const id of visible20) {
    assert.equal(visibleMap.get(id), `baked:${id}`);
  }

  await handle.whenAllScheduledSettled;

  // Strictly 36 items resolved out of 616; remaining 580 never touched!
  assert.equal(executionOrder.length, 36);
  assert.deepEqual(executionOrder.slice(0, 20), visible20);
  assert.deepEqual(executionOrder.slice(20, 36), offscreen596.slice(0, 16));
  assert.equal(queue.getPendingCount(), 0);

  // Also verify 140-garment wardrobe panel with maxPrefetch = 12
  const wardrobe140 = Array.from({ length: 140 }, (_, idx) => `garment_v19_${String(idx + 1).padStart(3, '0')}`);
  const wardrobeLoaded = [];
  const wardrobeHandle = policy.schedulePanelIcons({
    panelId: 'wardrobe_140',
    visibleIds: wardrobe140.slice(0, 12),
    offscreenIds: wardrobe140.slice(12),
    maxPrefetch: 12,
    resolver: async (id) => {
      wardrobeLoaded.push(id);
      return `garment_tex:${id}`;
    },
  });

  assert.equal(wardrobeHandle.visibleScheduled.length, 12);
  assert.equal(wardrobeHandle.prefetchScheduled.length, 12);
  assert.equal(wardrobeHandle.skippedFarOffscreenCount, 140 - 24);
  await wardrobeHandle.whenAllScheduledSettled;
  assert.equal(wardrobeLoaded.length, 24);

  policy.dispose();
});

test('T(01-07)-03: Scroll viewport changes promote idle->high, demote high->idle, and cancel far-offscreen unstarted items', async () => {
  let manualSliceCallback = null;
  const queue = new LazyAssetQueue({
    maxConcurrency: 2,
    frameBudgetMs: 10.0,
    scheduleNextSlice: (cb) => {
      manualSliceCallback = cb;
      return () => {
        if (manualSliceCallback === cb) manualSliceCallback = null;
      };
    },
  });
  const policy = new IconLoadPolicy({
    queue,
    initialLifecycleState: 'IN_GAME',
  });

  const loadedIds = [];
  const resolver = async (id) => {
    loadedIds.push(id);
    return `url:${id}`;
  };

  // Initial viewport: items 0..3 visible ('high'), items 4..7 prefetch ('idle'), items 8..29 far offscreen
  const all30 = Array.from({ length: 30 }, (_, i) => `slot_${String(i).padStart(2, '0')}`);
  policy.schedulePanelIcons({
    panelId: 'bag_scroll',
    visibleIds: all30.slice(0, 4),
    offscreenIds: all30.slice(4),
    maxPrefetch: 4,
    resolver,
  });

  assert.equal(queue.getPriority('icon:slot_00'), 'high');
  assert.equal(queue.getPriority('icon:slot_03'), 'high');
  assert.equal(queue.getPriority('icon:slot_04'), 'idle');
  assert.equal(queue.getPriority('icon:slot_05'), 'idle');

  // Before slice runs, user scrolls down:
  // - slot_04, slot_05 enter visible viewport -> MUST promote 'idle' -> 'high'
  // - slot_08, slot_09 newly enter visible viewport -> enqueued 'high'
  // - slot_02, slot_03 move into adjacent prefetch window -> MUST demote 'high' -> 'idle'
  // - slot_06, slot_07 remain in prefetch window ('idle')
  // - slot_00, slot_01 move far offscreen -> MUST be cancelled!
  const scrollReport = policy.schedulePanelIcons({
    panelId: 'bag_scroll',
    visibleIds: ['slot_04', 'slot_05', 'slot_08', 'slot_09'],
    offscreenIds: ['slot_02', 'slot_03', 'slot_06', 'slot_07', 'slot_00', 'slot_01', ...all30.slice(10)],
    maxPrefetch: 4,
    resolver,
  });

  assert.deepEqual(scrollReport.promotedIds.sort(), ['slot_04', 'slot_05']);
  assert.deepEqual(scrollReport.demotedIds.sort(), ['slot_02', 'slot_03']);
  assert.deepEqual(scrollReport.cancelledFarIds.sort(), ['slot_00', 'slot_01']);

  assert.equal(queue.isPending('icon:slot_00'), false);
  assert.equal(queue.isPending('icon:slot_01'), false);
  assert.equal(queue.getPriority('icon:slot_04'), 'high');
  assert.equal(queue.getPriority('icon:slot_05'), 'high');
  assert.equal(queue.getPriority('icon:slot_02'), 'idle');
  assert.equal(queue.getPriority('icon:slot_03'), 'idle');

  // Pump manual slices until queue drains
  while (manualSliceCallback) {
    const fn = manualSliceCallback;
    manualSliceCallback = null;
    fn();
    await Promise.resolve();
    await Promise.resolve();
  }
  await scrollReport.whenAllScheduledSettled;

  // All 4 high-priority visible items loaded BEFORE the 4 idle prefetch items, and cancelled far items never loaded!
  assert.deepEqual(loadedIds.slice(0, 4), ['slot_04', 'slot_05', 'slot_08', 'slot_09']);
  assert.equal(loadedIds.includes('slot_00'), false);
  assert.equal(loadedIds.includes('slot_01'), false);
  assert.equal(loadedIds.length, 8);

  policy.dispose();
});

test('T(01-07)-04: onPanelClosed immediately cancels unstarted & in-flight tasks with getPendingCount() === 0 and isolates concurrent panels', async () => {
  const queue = new LazyAssetQueue({
    maxConcurrency: 2,
    frameBudgetMs: 10.0,
  });
  const policy = new IconLoadPolicy({
    queue,
    initialLifecycleState: 'IN_GAME',
  });

  let startedCount = 0;
  let abortedCount = 0;

  policy.schedulePanelIcons({
    panelId: 'tavern_menu',
    visibleIds: VOXEL_ICON_IDS.slice(0, 18),
    offscreenIds: VOXEL_ICON_IDS.slice(18),
    maxPrefetch: 16,
    resolver: (id, signal) =>
      new Promise((resolve, reject) => {
        startedCount += 1;
        const timer = setTimeout(() => resolve(`dish:${id}`), 40);
        signal.addEventListener(
          'abort',
          () => {
            abortedCount += 1;
            clearTimeout(timer);
            reject(signal.reason || new Error('Aborted'));
          },
          { once: true }
        );
      }),
  });

  assert.equal(queue.getPendingCount(), 34);

  // Let first slice start 2 in-flight items while 32 remain unstarted in queue
  await nextMacroTick(5);
  assert.equal(startedCount, 2);
  assert.equal(queue.getActiveCount(), 2);
  assert.equal(queue.getQueuedCount(), 32);

  // Close panel -> all 32 unstarted + 2 in-flight tasks for tavern_menu cancel immediately
  const closeReport = policy.onPanelClosed('tavern_menu');
  assert.equal(closeReport.cancelledCount, 34);
  assert.equal(closeReport.pendingRemaining, 0);
  assert.equal(queue.getPendingCount(), 0);
  assert.equal(abortedCount, 2);

  // Wait beyond original 40ms timer to confirm zero unstarted tasks ever execute later
  await nextMacroTick(50);
  assert.equal(startedCount, 2);
  assert.equal(queue.getPendingCount(), 0);

  // Verify multi-panel shared icon isolation: closing Panel A must not break Panel B waiting on shared icon
  let sharedExecutions = 0;
  const sharedResolver = async (id) => {
    sharedExecutions += 1;
    await nextMacroTick(15);
    return `shared:${id}`;
  };

  const panelA = policy.schedulePanelIcons({
    panelId: 'panel_a',
    visibleIds: ['shared_potion', 'only_a_item'],
    offscreenIds: [],
    resolver: sharedResolver,
  });
  const panelB = policy.schedulePanelIcons({
    panelId: 'panel_b',
    visibleIds: ['shared_potion'],
    offscreenIds: [],
    resolver: sharedResolver,
  });

  policy.onPanelClosed('panel_a');
  assert.equal(queue.isPending('icon:only_a_item'), false);
  assert.equal(queue.isPending('icon:shared_potion'), true);

  const panelBVisible = await panelB.whenVisibleReady;
  await panelA.whenAllScheduledSettled;
  assert.equal(panelBVisible.get('shared_potion'), 'shared:shared_potion');
  assert.equal(sharedExecutions, 1);
  assert.equal(queue.getPendingCount(), 0);

  policy.dispose();
});

test('T(01-07)-05: 100 concurrent same-key requests execute loader strictly once, upgrade priority, and hit LRU cache', async () => {
  const queue = new LazyAssetQueue({
    maxConcurrency: 4,
    frameBudgetMs: 5.0,
    cacheCapacity: 3,
  });

  let loaderExecutions = 0;
  const loader = async () => {
    loaderExecutions += 1;
    await nextMacroTick(10);
    return { dataUrl: 'data:image/png;base64,DRAGON_STEAK' };
  };

  const promises = [];
  for (let i = 0; i < 100; i += 1) {
    const prio = i === 75 ? 'critical' : i % 2 === 0 ? 'idle' : 'normal';
    promises.push(queue.enqueue('food_roast_red_dragon_steak', loader, prio));
  }

  // Before slice starts, priority must have promoted to 'critical' and pending count is 1
  assert.equal(queue.getPendingCount(), 1);
  assert.equal(queue.getPriority('food_roast_red_dragon_steak'), 'critical');

  const results = await Promise.all(promises);
  assert.equal(loaderExecutions, 1);
  assert.equal(results.length, 100);
  for (const r of results) {
    assert.equal(r.dataUrl, 'data:image/png;base64,DRAGON_STEAK');
  }

  const statsAfter100 = queue.getStats();
  assert.equal(statsAfter100.dedupHits, 99);
  assert.equal(statsAfter100.started, 1);
  assert.equal(statsAfter100.completed, 1);
  assert.ok(statsAfter100.promoted >= 1);

  // Subsequent request hits LRU cache with 0 additional loader executions
  const cachedRes = await queue.enqueue('food_roast_red_dragon_steak', loader, 'high');
  assert.equal(cachedRes.dataUrl, 'data:image/png;base64,DRAGON_STEAK');
  assert.equal(loaderExecutions, 1);
  assert.equal(queue.getStats().cacheHits, 1);

  // Verify LRU eviction with capacity = 3
  await queue.enqueue('k2', async () => 'v2');
  await queue.enqueue('k3', async () => 'v3');
  // Refresh 'food_roast_red_dragon_steak' so 'k2' becomes least-recently-used
  await queue.enqueue('food_roast_red_dragon_steak', loader);
  await queue.enqueue('k4', async () => 'v4');

  assert.equal(queue.hasCached('food_roast_red_dragon_steak'), true);
  assert.equal(queue.hasCached('k2'), false);
  assert.equal(queue.hasCached('k3'), true);
  assert.equal(queue.hasCached('k4'), true);

  queue.dispose();
});

test('T(01-07)-06: Strict 4-tier priority preemption order critical > high > normal > idle with FIFO within tier', async () => {
  assert.deepEqual(ASSET_LOAD_PRIORITIES, ['critical', 'high', 'normal', 'idle']);

  const queue = new LazyAssetQueue({
    maxConcurrency: 1,
    frameBudgetMs: 20.0,
  });

  const order = [];
  const mkTask = (label, priority) =>
    queue.enqueue(
      label,
      async () => {
        order.push(label);
        return label;
      },
      priority
    );

  // Enqueue in intentionally scrambled reverse priority order within the same synchronous tick
  const all = Promise.all([
    mkTask('idle_1', 'idle'),
    mkTask('normal_1', 'normal'),
    mkTask('idle_2', 'idle'),
    mkTask('high_1', 'high'),
    mkTask('normal_2', 'normal'),
    mkTask('critical_1', 'critical'),
    mkTask('high_2', 'high'),
    mkTask('critical_2', 'critical'),
  ]);

  await all;

  assert.deepEqual(order, [
    'critical_1',
    'critical_2',
    'high_1',
    'high_2',
    'normal_1',
    'normal_2',
    'idle_1',
    'idle_2',
  ]);

  queue.dispose();
});

test('T(01-07)-07: Per-slice frameBudgetMs time-slicing yields across macrotasks and never batches into a single >50ms Long Task', async () => {
  // Part A: Deterministic clock proving exact budget cutoff & macrotask yielding
  let fakeNowMs = 0;
  const eventTrace = [];

  const queue = new LazyAssetQueue({
    maxConcurrency: 4,
    frameBudgetMs: 2.0,
    now: () => fakeNowMs,
  });

  // Enqueue 15 tasks where each task consumes 1.0ms of CPU time -> max 2 tasks per 2.0ms slice!
  const tasks = [];
  for (let i = 0; i < 15; i += 1) {
    tasks.push(
      queue.enqueue(`slice_item_${i}`, () => {
        fakeNowMs += 1.0;
        eventTrace.push(`task:${i}`);
        return i;
      })
    );
  }

  // Schedule an external timer callback to prove the event loop is genuinely yielded between slices
  setTimeout(() => {
    eventTrace.push('external_macrotask_tick');
  }, 0);

  const values = await Promise.all(tasks);
  assert.equal(values.length, 15);

  const qStats = queue.getStats();
  // 15 tasks * 1.0ms at 2.0ms/slice = 8 slices (7 yields), maxSingleSliceMs === 2.0ms << 50ms
  assert.equal(qStats.slicesExecuted, 8);
  assert.equal(qStats.slicesYielded, 7);
  assert.equal(qStats.maxSingleSliceMs, 2.0);

  // External macrotask ran right after Slice #1 (after task:0 and task:1) before Slice #2!
  const extIdx = eventTrace.indexOf('external_macrotask_tick');
  assert.ok(extIdx >= 2 && extIdx < eventTrace.length - 1);

  queue.dispose();

  // Part B: Real wall-clock verification with real voxel icon rasterizations
  clearVoxelIconCache();
  const realQueue = new LazyAssetQueue({
    maxConcurrency: 4,
    frameBudgetMs: 2.0,
  });
  const sample24 = VOXEL_ICON_IDS.slice(0, 24);
  const realPromises = sample24.map((id) =>
    realQueue.enqueue(`real:${id}`, () => getVoxelIconDataUrl(id, 64), 'normal')
  );
  const realUrls = await Promise.all(realPromises);
  assert.equal(realUrls.length, 24);
  const realStats = realQueue.getStats();
  assert.ok(realStats.slicesExecuted >= 2, 'Expected real voxel bakes to split across multiple frame slices');
  assert.ok(
    realStats.maxSingleSliceMs < 50,
    `Expected maxSingleSliceMs (${realStats.maxSingleSliceMs.toFixed(2)}ms) < 50ms Long Task threshold`
  );
  realQueue.dispose();
});

test('T(01-07)-08: Single-key cancel(), cancelAll(), ResourceScope disposal, and offline IconManifest page deduplication', async () => {
  const scope = new ResourceScope('session_test');
  const queue = new LazyAssetQueue({
    maxConcurrency: 1,
    resourceScope: scope,
  });

  let signalObservedAborted = false;
  const p1 = queue.enqueue('in_flight_key', (signal) => {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => resolve('ok'), 60);
      signal.addEventListener(
        'abort',
        () => {
          signalObservedAborted = true;
          clearTimeout(t);
          reject(signal.reason);
        },
        { once: true }
      );
    });
  });

  const p2 = queue.enqueue('queued_key', async () => 'never');

  await nextMacroTick(5);
  assert.equal(queue.isActive('in_flight_key'), true);
  assert.equal(queue.isQueued('queued_key'), true);

  // Cancel queued key -> rejects with ASSET_LOAD_CANCELLED
  assert.equal(queue.cancel('queued_key'), true);
  await assert.rejects(
    p2,
    (err) =>
      err instanceof AssetLoadCancelledError &&
      err.code === ASSET_LOAD_CANCELLED_CODE &&
      isAssetLoadCancelledError(err)
  );

  // Cancel active in-flight key -> triggers AbortSignal and rejects with ASSET_LOAD_CANCELLED
  assert.equal(queue.cancel('in_flight_key'), true);
  assert.equal(signalObservedAborted, true);
  assert.equal(queue.getPendingCount(), 0);
  await assert.rejects(p1, (err) => err.code === ASSET_LOAD_CANCELLED_CODE);

  // Offline IconManifest (Assets.d.ts) shared 2048x2048 atlas page deduplication
  let pageLoads = 0;
  const mockManifest = {
    version: 1,
    contractVersion: 1,
    glyphs: {
      glyph_bag_tab: {
        id: 'glyph_bag_tab',
        semantic: 'inventory',
        category: 'nav',
        viewBox: 24,
        source: '<svg viewBox="0 0 24 24"></svg>',
        labelKey: 'ui.bag',
        aliases: [],
        revision: 1,
      },
    },
    pages: {
      atlas_items_p0: {
        pageId: 'atlas_items_p0',
        url: 'assets/atlases/items_p0.webp',
        width: 2048,
        height: 2048,
        format: 'webp',
        estimatedBytes: 524288,
      },
    },
    assets: {
      item_sword_a: {
        assetId: 'item_sword_a',
        page: 'atlas_items_p0',
        rect: [0, 0, 64, 64],
        geometryId: 'geo_sword_a',
        pivot: [32, 56],
        revision: 1,
      },
      item_shield_b: {
        assetId: 'item_shield_b',
        page: 'atlas_items_p0',
        rect: [64, 0, 64, 64],
        geometryId: 'geo_shield_b',
        pivot: [32, 56],
        revision: 1,
      },
    },
  };

  const manifestPolicy = new IconLoadPolicy({
    queue,
    initialLifecycleState: 'IN_GAME',
    manifest: mockManifest,
    resourceScope: scope,
    pageLoader: async (pageInfo) => {
      pageLoads += 1;
      await nextMacroTick(5);
      return { gpuTextureId: pageInfo.pageId };
    },
  });

  const manifestSchedule = manifestPolicy.schedulePanelIcons({
    panelId: 'manifest_bag',
    visibleIds: ['glyph_bag_tab', 'item_sword_a', 'item_shield_b'],
    offscreenIds: [],
  });

  const resolvedVisible = await manifestSchedule.whenVisibleReady;
  assert.equal(resolvedVisible.get('glyph_bag_tab'), '<svg viewBox="0 0 24 24"></svg>');
  assert.deepEqual(resolvedVisible.get('item_sword_a').rect, [0, 0, 64, 64]);
  assert.deepEqual(resolvedVisible.get('item_shield_b').rect, [64, 0, 64, 64]);
  // Both items share atlas_items_p0 -> loaded strictly ONCE!
  assert.equal(pageLoads, 1);
  assert.equal(manifestPolicy.getStats().runtimeRasterizations, 0);

  // Disposing parent ResourceScope automatically disposes bound policy and queue
  scope.dispose();
  assert.equal(manifestPolicy.disposed, true);
  assert.equal(queue.disposed, true);
});

test('T(01-07)-09: Zero-emoji and zero-spaced-middle-dot text hygiene across all WP-01-07 files', () => {
  const wpFiles = [
    'src/assets/LazyAssetQueue.js',
    'src/assets/IconLoadPolicy.js',
    'tests/wp/WP-01-07/lazy-asset-queue.test.js',
    'docs/engineering/handoffs/WP-01-07.md',
  ];

  for (const relPath of wpFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      if (relPath.endsWith('WP-01-07.md')) continue;
      assert.fail(`Expected WP-01-07 deliverable to exist: ${relPath}`);
    }
    const content = fs.readFileSync(absPath, 'utf8');
    const hygiene = validateTextHygiene(content, relPath);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene violation in ${relPath}: ${JSON.stringify(hygiene.errors)}`
    );
  }
});
