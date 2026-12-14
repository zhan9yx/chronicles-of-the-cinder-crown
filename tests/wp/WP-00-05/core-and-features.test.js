/**
 * @file tests/wp/WP-00-05/core-and-features.test.js
 * WP-00-05 Core Service Spine (CommandBus, EventBus, ResourceScope, FeatureFlags,
 * FeatureRegistry, FeatureLoader) + Track C Isolated Lazy Asset Pack Scaffold verification suite.
 *
 * Run with: node --test tests/wp/WP-00-05/core-and-features.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  POLYMORPHIC_BASE_CLASSES,
  validateCommandResult,
  validateDomainEvent,
  validateAssetPackDescriptor,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';

import {
  EventBus,
  CommandBus,
  ResourceScope,
} from '../../../src/core/index.js';

import {
  FEATURE_TIERS,
  FEATURE_STATES,
  DEFAULT_FEATURE_FLAGS,
  DEFAULT_FEATURE_DEFINITIONS,
  FeatureFlags,
  FeatureRegistry,
  FeatureDependencyError,
  FeatureLoader,
  FeatureLoadError,
} from '../../../src/features/index.js';

import {
  defaultManifest,
  validateManifest,
  PackRegistry,
  PackLoader,
  PackLoadError,
  AssetPackValidationError,
  BASE_CLASS_REGISTRY_METHODS,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeValidFurnishingPack(overrides = {}) {
  const packId = overrides.packId ?? 'furnishings-tavern-hearth-v1';
  const domain = overrides.domain ?? 'furnishings';
  const assetId = overrides.assetId ?? 'oak_tavern_counter_v1';

  const entry = {
    id: assetId,
    name: '橡木酒馆柜台',
    nameEn: 'Oak Tavern Counter',
    lore: 'Hand-joined oak tavern counter built from stepped micro-voxel timber blocks.',
    category: 'furnishing',
    domain,
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['tavern', 'oak', 'counter'],
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { x: -0.9, y: 0, z: -0.4 },
      max: { x: 0.9, y: 1.05, z: 0.4 },
    },
    colliders: [
      {
        id: `${assetId}_col_0`,
        kind: 'aabb',
        isTrigger: false,
        floorId: 0,
        revision: 1,
        bounds: {
          min: { x: -0.9, y: 0, z: -0.4 },
          max: { x: 0.9, y: 1.05, z: 0.4 },
        },
      },
    ],
    budget: {
      category: 'furnishing',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 96,
      declaredPrimitives: 38,
      maxVertices: 4800,
      declaredVertices: 1420,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['mat_oak_plank_v1', 'mat_iron_bracket_v1'],
      instanced: true,
      voxelSizeMeters: 0.05,
      usesSmoothPrimitives: false,
      geometryPrimitives: ['BoxGeometry'],
    },
    iconRecipe: {
      recipeId: `recipe_${assetId}`,
      assetId,
      track: 'atlas',
      projection: 'orthographic',
      geometryId: `geom_${assetId}`,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.8,
      safePaddingRatio: 0.1,
      tintChannels: ['primary', 'fixed'],
    },
    furnishingMeta: {
      functionalSlotType: 'counter',
      footprintW: 2,
      footprintD: 1,
      heightM: 1.05,
      requiresFrontAccessClearance: true,
      colliders: [
        {
          id: `${assetId}_col_0`,
          kind: 'aabb',
          isTrigger: false,
          floorId: 0,
          revision: 1,
          bounds: {
            min: { x: -0.9, y: 0, z: -0.4 },
            max: { x: 0.9, y: 1.05, z: 0.4 },
          },
        },
      ],
      interactionSockets: [
        {
          id: `${assetId}_sock_front`,
          kind: 'shop_counter',
          position: { x: 0, y: 0, z: 0.75 },
          facingYawRad: Math.PI,
          clearanceRadiusM: 0.45,
        },
      ],
      contributionSpec: {
        comfortScoreDelta: 4,
        displaySlotCapacity: 6,
        storageSlotCapacity: 12,
        customerSeatCapacity: 0,
        lightRadiusM: 0,
      },
      iconRecipe: {
        recipeId: `recipe_${assetId}`,
        assetId,
        track: 'atlas',
        projection: 'orthographic',
        geometryId: `geom_${assetId}`,
        bakeResolutionPx: 256,
        outputSizePx: 128,
      },
    },
  };

  return {
    contractVersion: CONTRACT_VERSION,
    packId,
    packVersion: '1.0.0',
    domain,
    baseClassesUsed: ['PlaceableInteriorFurnishingBase'],
    lazyLoadable: true,
    entries: [entry],
    ...overrides.packFields,
  };
}

/* ============================================================================
 * 1. CommandBus Tests (100x Idempotency, Frozen Results, Event Emission Rules)
 * ========================================================================== */

test('CommandBus: 100x sequential duplicate commandId executes handler ONCE and emits events ONCE', async () => {
  const eventBus = new EventBus({ sessionId: 'sess-cmd-seq' });
  const commandBus = new CommandBus({ eventBus, sessionId: 'sess-cmd-seq' });

  const emittedEvents = [];
  eventBus.subscribe('economy.gold_added', (ev) => emittedEvents.push(ev));

  let executions = 0;
  let gold = 100;

  commandBus.registerHandler(
    'economy.add_gold',
    async (cmd) => {
      executions += 1;
      await delay(2);
      gold += cmd.payload.amount;
      return {
        ok: true,
        data: { balanceGp: gold },
        events: [
          {
            type: 'economy.gold_added',
            category: 'economy',
            payload: { amount: cmd.payload.amount, balanceGp: gold },
          },
        ],
      };
    },
    'EconomyLedger'
  );

  const command = {
    contractVersion: 1,
    commandId: 'cmd-idempotent-seq-001',
    actorId: 'player-1',
    sessionId: 'sess-cmd-seq',
    expectedRevision: 0,
    type: 'economy.add_gold',
    payload: { amount: 50 },
  };

  const results = [];
  for (let i = 0; i < 100; i += 1) {
    results.push(await commandBus.execute(command));
  }

  assert.equal(executions, 1, 'Handler must execute exactly ONCE across 100 duplicate submissions');
  assert.equal(gold, 150, 'Side effect must apply exactly ONCE');
  assert.equal(emittedEvents.length, 1, 'Committed event must emit exactly ONCE');

  const first = results[0];
  assert.equal(first.ok, true);
  assert.equal(first.code, 'OK');
  assert.equal(first.committedRevision, 1);
  assert.equal(first.events.length, 1);
  assert.equal(Object.isFrozen(first), true);
  assert.equal(Object.isFrozen(first.events), true);
  assert.equal(Object.isFrozen(first.events[0]), true);
  assert.equal(validateCommandResult(first).ok, true, 'CommandResult must pass frozen contract validator');
  assert.equal(validateDomainEvent(first.events[0]).ok, true, 'Emitted DomainEvent must pass validator');

  for (let i = 1; i < 100; i += 1) {
    assert.strictEqual(results[i], first, `Submission #${i} must return the exact cached CommandResult`);
  }

  assert.equal(commandBus.hasProcessed('cmd-idempotent-seq-001'), true);
  assert.strictEqual(commandBus.getReceipt('cmd-idempotent-seq-001'), first);
});

test('CommandBus: 100x concurrent duplicate commandId coalesces in-flight promise and executes ONCE', async () => {
  const eventBus = new EventBus({ sessionId: 'sess-cmd-conc' });
  const commandBus = new CommandBus({ eventBus, sessionId: 'sess-cmd-conc' });

  let executions = 0;
  let emittedCount = 0;
  eventBus.subscribe('inventory.item_added', () => {
    emittedCount += 1;
  });

  commandBus.registerHandler('inventory.add_item', async (cmd) => {
    executions += 1;
    await delay(15);
    return {
      ok: true,
      events: [{ type: 'inventory.item_added', category: 'inventory', payload: cmd.payload }],
    };
  });

  const command = {
    contractVersion: 1,
    commandId: 'cmd-idempotent-conc-001',
    actorId: 'player-1',
    sessionId: 'sess-cmd-conc',
    expectedRevision: 0,
    type: 'inventory.add_item',
    payload: { itemId: 'potion_healing', qty: 1 },
  };

  const promises = Array.from({ length: 100 }, () => commandBus.submit(command));
  const results = await Promise.all(promises);

  assert.equal(executions, 1, '100 concurrent calls with identical commandId must execute handler ONCE');
  assert.equal(emittedCount, 1, '100 concurrent duplicate commands must emit event ONCE');
  for (let i = 1; i < results.length; i += 1) {
    assert.strictEqual(results[i], results[0]);
  }
});

test('CommandBus: failed or throwing commands emit ZERO events, do not advance revision, and pass validator', async () => {
  const errorsCaught = [];
  const eventBus = new EventBus({ sessionId: 'sess-fail' });
  const commandBus = new CommandBus({
    eventBus,
    sessionId: 'sess-fail',
    enforceRevision: true,
    onError: (err, ctx) => errorsCaught.push({ err, ctx }),
  });

  const received = [];
  eventBus.subscribeAll((ev) => received.push(ev));

  commandBus.registerHandler('economy.spend', () => ({
    ok: false,
    code: 'INSUFFICIENT_FUNDS',
    message: 'Not enough gold',
    // Even if a buggy handler attaches events to a failure, CommandBus must strip them.
    events: [{ type: 'economy.should_not_emit', payload: {} }],
  }));

  commandBus.registerHandler('combat.crash', () => {
    throw new Error('Unexpected handler crash');
  });

  const failRes = await commandBus.execute({
    contractVersion: 1,
    commandId: 'cmd-fail-001',
    actorId: 'player-1',
    sessionId: 'sess-fail',
    expectedRevision: 0,
    type: 'economy.spend',
    payload: { amount: 9999 },
  });

  assert.equal(failRes.ok, false);
  assert.equal(failRes.code, 'INSUFFICIENT_FUNDS');
  assert.equal(failRes.committedRevision, 0);
  assert.deepEqual(failRes.events, []);
  assert.equal(Object.isFrozen(failRes), true);
  assert.equal(validateCommandResult(failRes).ok, true);

  const crashRes = await commandBus.execute({
    contractVersion: 1,
    commandId: 'cmd-crash-001',
    actorId: 'player-1',
    sessionId: 'sess-fail',
    expectedRevision: 0,
    type: 'combat.crash',
    payload: {},
  });
  assert.equal(crashRes.ok, false);
  assert.equal(crashRes.code, 'INTERNAL_ERROR');
  assert.deepEqual(crashRes.events, []);
  assert.equal(validateCommandResult(crashRes).ok, true);
  assert.equal(errorsCaught.length, 1);

  const mismatchRes = await commandBus.execute({
    contractVersion: 1,
    commandId: 'cmd-session-mismatch',
    actorId: 'player-1',
    sessionId: 'wrong-session',
    expectedRevision: 0,
    type: 'economy.spend',
    payload: {},
  });
  assert.equal(mismatchRes.ok, false);
  assert.equal(mismatchRes.code, 'SESSION_MISMATCH');

  const revConflictRes = await commandBus.execute({
    contractVersion: 1,
    commandId: 'cmd-rev-conflict',
    actorId: 'player-1',
    sessionId: 'sess-fail',
    expectedRevision: 5,
    type: 'economy.spend',
    payload: {},
  });
  assert.equal(revConflictRes.ok, false);
  assert.equal(revConflictRes.code, 'REVISION_CONFLICT');

  const unsupportedRes = await commandBus.execute({
    contractVersion: 1,
    commandId: 'cmd-unknown',
    actorId: 'player-1',
    sessionId: 'sess-fail',
    expectedRevision: 0,
    type: 'nonexistent.action',
    payload: {},
  });
  assert.equal(unsupportedRes.ok, false);
  assert.equal(unsupportedRes.code, 'UNSUPPORTED_COMMAND');

  assert.equal(received.length, 0, 'ZERO events may be emitted when commands fail');
  assert.equal(commandBus.getRevision(), 0, 'Revision must not advance on failed commands');

  commandBus.dispose();
  const disposedRes = await commandBus.execute({
    contractVersion: 1,
    commandId: 'cmd-after-dispose',
    actorId: 'player-1',
    sessionId: 'sess-fail',
    expectedRevision: 0,
    type: 'economy.spend',
    payload: {},
  });
  assert.equal(disposedRes.ok, false);
  assert.equal(disposedRes.code, 'SESSION_DISPOSED');
});

/* ============================================================================
 * 2. EventBus Tests (Subscribe/Unsubscribe, Clear, Dispose -> 0 Subscribers)
 * ========================================================================== */

test('EventBus: subscribe/emit, error isolation, owner cleanup, clear, and dispose drop count to 0', () => {
  const loggedErrors = [];
  const bus = new EventBus({
    sessionId: 'sess-evt',
    onError: (err, ctx) => loggedErrors.push({ err, ctx }),
  });

  const receivedA = [];
  const receivedWildcard = [];

  const unsub1 = bus.subscribe(
    'quest.updated',
    () => {
      throw new Error('Faulty listener');
    },
    'broken-widget'
  );
  const unsub2 = bus.subscribe('quest.updated', (ev) => receivedA.push(ev), 'quest-hud');
  const unsubAll = bus.subscribeAll((ev) => receivedWildcard.push(ev), 'telemetry');

  assert.equal(bus.getSubscriberCount(), 3);
  assert.equal(bus.getSubscriberCount('quest.updated'), 2);
  assert.equal(bus.getSubscriberCount('*'), 1);

  const emitted = bus.emit({
    type: 'quest.updated',
    category: 'quest',
    payload: { questId: 'q_ember_crown', stage: 2 },
  });

  assert.equal(Object.isFrozen(emitted), true);
  assert.equal(validateDomainEvent(emitted).ok, true);
  assert.equal(loggedErrors.length, 1, 'Faulty listener error must be isolated and logged');
  assert.equal(receivedA.length, 1, 'Healthy subscriber must still receive event');
  assert.equal(receivedWildcard.length, 1, 'Wildcard subscriber must still receive event');
  assert.equal(bus.getLastSequence(), 1);

  // Unsubscribe idempotently via function call and .unsubscribe() handle
  unsub1();
  unsub1();
  assert.equal(unsub1.active, false);
  assert.equal(bus.getSubscriberCount(), 2);

  const removed = bus.unsubscribeByOwner('quest-hud');
  assert.equal(removed, 1);
  assert.equal(bus.getSubscriberCount('quest.updated'), 0);
  assert.equal(bus.getSubscriberCount(), 1);

  unsubAll.unsubscribe();
  assert.equal(bus.getSubscriberCount(), 0);

  // Re-subscribe then test clear() and dispose()
  bus.subscribe('ui.toast', () => {}, 'hud');
  bus.subscribe('ui.modal', () => {}, 'hud');
  assert.equal(bus.getSubscriberCount(), 2);
  bus.clear();
  assert.equal(bus.getSubscriberCount(), 0);

  bus.subscribe('ui.toast', () => {}, 'hud');
  assert.equal(bus.getSubscriberCount(), 1);
  bus.dispose();
  assert.equal(bus.disposed, true);
  assert.equal(bus.getSubscriberCount(), 0);

  // Subscribing after dispose must not leak or increase subscriber count
  const deadSub = bus.subscribe('ui.toast', () => {}, 'late');
  assert.equal(deadSub.active, false);
  assert.equal(bus.getSubscriberCount(), 0);
});

/* ============================================================================
 * 3. ResourceScope Tests (All Resource Types, RefCount, Error Tolerance, Zero Counts)
 * ========================================================================== */

test('ResourceScope: tracks geometries, materials, textures, listeners, timers, disposables; releaseAll tolerates errors and zeroes counts', async () => {
  const caughtErrors = [];
  const scope = new ResourceScope('session:test-01', {
    sessionId: 'sess-res-1',
    featureId: 'coreWorld',
    onError: (err, ctx) => caughtErrors.push({ err, ctx }),
  });

  const disposeCalls = {
    geometry: 0,
    material: 0,
    texture: 0,
    custom: 0,
    child: 0,
    onDisposeCb: 0,
  };

  const geo = {
    isBufferGeometry: true,
    dispose() {
      disposeCalls.geometry += 1;
    },
  };
  const mat = {
    isMaterial: true,
    dispose() {
      disposeCalls.material += 1;
      throw new Error('Simulated GPU material dispose failure');
    },
  };
  const tex = {
    isTexture: true,
    dispose() {
      disposeCalls.texture += 1;
    },
  };
  const custom = {
    dispose() {
      disposeCalls.custom += 1;
    },
  };

  // Ref-counted shared resource test
  const hGeo1 = scope.trackGeometry(geo, { sharedKey: 'shared_oak_geo', estimatedGpuBytes: 2048 });
  const hGeo2 = scope.trackGeometry(geo, { sharedKey: 'shared_oak_geo', estimatedGpuBytes: 2048 });
  assert.strictEqual(hGeo1, hGeo2, 'Retaining same sharedKey must return same handle');
  assert.equal(hGeo1.refCount, 2);
  hGeo1.release();
  assert.equal(hGeo1.refCount, 1);
  assert.equal(disposeCalls.geometry, 0, 'Must not dispose while refCount > 0');

  scope.trackMaterial(mat, { estimatedGpuBytes: 1024 });
  scope.trackTexture(tex, { estimatedGpuBytes: 4096 });
  scope.trackDisposable(custom);

  // Mock EventTarget listener tracking
  let removedListenerCount = 0;
  const fakeTarget = {
    added: 0,
    addEventListener() {
      this.added += 1;
    },
    removeEventListener() {
      removedListenerCount += 1;
    },
  };
  scope.trackListener(fakeTarget, 'resize', () => {});
  assert.equal(fakeTarget.added, 1);

  // Timer tracking (must be cleared by releaseAll before firing)
  let timerFired = false;
  scope.setTimeout(() => {
    timerFired = true;
  }, 40);
  let intervalTicks = 0;
  scope.setInterval(() => {
    intervalTicks += 1;
  }, 20);

  // Child scope tracking
  const child = scope.createChildScope('chunk:0_0');
  child.trackDisposable(() => {
    disposeCalls.child += 1;
  });

  // onDispose callback (one throws, one succeeds)
  scope.onDispose(() => {
    disposeCalls.onDisposeCb += 1;
  });
  scope.onDispose(() => {
    throw new Error('Simulated onDispose callback failure');
  });

  const beforeStats = scope.getStats();
  assert.equal(beforeStats.activeHandles, 7);
  assert.equal(beforeStats.activeChildScopes, 1);
  assert.equal(beforeStats.activeCallbacks, 2);
  assert.equal(beforeStats.totalEstimatedGpuBytes, 7168);

  const report = scope.releaseAll();

  assert.equal(report.errors.length, 2, 'Must catch and report both disposal errors');
  assert.equal(caughtErrors.length, 2, 'Must log both disposal errors via onError');

  // Every non-failing resource MUST still be disposed despite earlier errors
  assert.equal(disposeCalls.geometry, 1);
  assert.equal(disposeCalls.material, 1);
  assert.equal(disposeCalls.texture, 1);
  assert.equal(disposeCalls.custom, 1);
  assert.equal(disposeCalls.child, 1);
  assert.equal(disposeCalls.onDisposeCb, 1);
  assert.equal(removedListenerCount, 1);

  const afterStats = scope.getStats();
  assert.equal(afterStats.activeHandles, 0);
  assert.equal(afterStats.activeChildScopes, 0);
  assert.equal(afterStats.activeCallbacks, 0);
  assert.equal(afterStats.totalEstimatedGpuBytes, 0);
  assert.deepEqual(afterStats.countsByKind, {});

  // Repeated releaseAll / dispose must NEVER double-dispose any resource
  scope.releaseAll();
  scope.dispose();
  scope.dispose();
  assert.equal(disposeCalls.geometry, 1);
  assert.equal(disposeCalls.texture, 1);
  assert.equal(disposeCalls.custom, 1);
  assert.equal(disposeCalls.child, 1);
  assert.equal(scope.disposed, true);

  // Confirm timers were genuinely cancelled
  await delay(60);
  assert.equal(timerFired, false, 'Tracked timeout must not fire after releaseAll()');
  assert.equal(intervalTicks, 0, 'Tracked interval must not fire after releaseAll()');
});

/* ============================================================================
 * 4. FeatureFlags, FeatureRegistry, FeatureLoader & Static-Import-Free Tests
 * ========================================================================== */

test('Static-import-free verification: src/features/** has ZERO static imports of expansion modules', () => {
  const featuresDir = path.join(REPO_ROOT, 'src/features');
  const files = fs.readdirSync(featuresDir).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 4, 'Expected FeatureFlags, FeatureRegistry, FeatureLoader, and index');

  const staticImportLineRegex = /^\s*import\s+(?!type\b)[\s\S]*?\bfrom\s+['"]([^'"]+)['"]/gm;
  const forbiddenTargets = [
    '/systems/',
    '/world/',
    '/dungeons/',
    '/platform/',
    '/ui/',
    '/engine/',
    'three',
  ];

  for (const file of files) {
    const content = fs.readFileSync(path.join(featuresDir, file), 'utf8');
    let match;
    while ((match = staticImportLineRegex.exec(content)) !== null) {
      const specifier = match[1];
      for (const forbidden of forbiddenTargets) {
        assert.equal(
          specifier.includes(forbidden),
          false,
          `Static import "${specifier}" in src/features/${file} violates lazy dynamic import() redline`
        );
      }
    }
  }

  // Verify default Tier 1 and Tier 2 definitions all expose lazy loader functions
  for (const def of Object.values(DEFAULT_FEATURE_DEFINITIONS)) {
    assert.equal(typeof def.load, 'function', `Feature "${def.id}" must declare a lazy load() function`);
  }
});

test('FeatureFlags & FeatureRegistry: Tier 0/1/2 defaults, graph validation, cycle & tier-violation rejection', () => {
  const flags = new FeatureFlags();
  assert.ok(flags.listByTier(FEATURE_TIERS.CORE).length >= 10);
  assert.ok(flags.listByTier(FEATURE_TIERS.LIFE_CRAFT).includes('wardrobe'));
  assert.ok(flags.listByTier(FEATURE_TIERS.EXPERIMENTAL).includes('maritime'));
  assert.ok(flags.listByTier(FEATURE_TIERS.EXPERIMENTAL).includes('shopkeeping'));
  assert.ok(flags.listByTier(FEATURE_TIERS.EXPERIMENTAL).includes('deepDungeon'));
  assert.ok(flags.listByTier(FEATURE_TIERS.EXPERIMENTAL).includes('multiplayer'));

  // Tier 0 enabled by default; Tier 2 disabled by default
  assert.equal(flags.isEnabled('coreLifecycle'), true);
  assert.equal(flags.isEnabled('wardrobe'), true);
  assert.equal(flags.isEnabled('maritime'), false);
  assert.equal(flags.isEnabled('multiplayer'), false);
  assert.equal(flags.shouldPreserveSaveSlice('maritime'), true);

  // Tier 0 cannot be disabled accidentally without force: true
  assert.throws(() => flags.disable('coreLifecycle'), /Tier 0/);
  flags.enable('maritime');
  assert.equal(flags.isEnabled('maritime'), true);
  flags.reset();
  assert.equal(flags.isEnabled('maritime'), false);

  // Default FeatureRegistry graph must be 100% valid (zero missing deps, zero cycles, zero tier violations)
  const defaultRegistry = new FeatureRegistry();
  const graphCheck = defaultRegistry.validateGraph();
  assert.equal(graphCheck.ok, true, `Default feature graph errors: ${JSON.stringify(graphCheck.errors)}`);
  assert.equal(defaultRegistry.detectCycles().hasCycle, false);

  // Topological order check
  const order = defaultRegistry.resolveDependencies('eightIslands');
  assert.ok(order.indexOf('coreMovement') < order.indexOf('maritime'));
  assert.ok(order.indexOf('maritime') < order.indexOf('eightIslands'));
  assert.equal(order[order.length - 1], 'eightIslands');

  // Cycle detection: A -> B -> C -> A
  const cyclicRegistry = new FeatureRegistry({ includeDefaults: false });
  cyclicRegistry.register({ id: 'featA', tier: 1, dependencies: ['featB'], load: async () => ({}) });
  cyclicRegistry.register({ id: 'featB', tier: 1, dependencies: ['featC'], load: async () => ({}) });
  cyclicRegistry.register({ id: 'featC', tier: 1, dependencies: ['featA'], load: async () => ({}) });

  const cycleResult = cyclicRegistry.detectCycles('featA');
  assert.equal(cycleResult.hasCycle, true);
  assert.deepEqual(cycleResult.cycle, ['featA', 'featB', 'featC', 'featA']);

  assert.throws(
    () => cyclicRegistry.resolveDependencies('featA'),
    (err) => err instanceof FeatureDependencyError && err.code === 'CIRCULAR_DEPENDENCY'
  );

  // Missing dependency rejection
  const brokenRegistry = new FeatureRegistry({ includeDefaults: false });
  brokenRegistry.register({ id: 'orphan', tier: 1, dependencies: ['ghostDep'], load: async () => ({}) });
  assert.throws(
    () => brokenRegistry.resolveDependencies('orphan'),
    (err) =>
      err instanceof FeatureDependencyError &&
      err.code === 'MISSING_DEPENDENCY' &&
      err.missingId === 'ghostDep'
  );

  // Tier 0 depending on Tier 1/2 rejection
  const tierViolationRegistry = new FeatureRegistry({ includeDefaults: false });
  tierViolationRegistry.register({ id: 'expFeature', tier: 2, dependencies: [], load: async () => ({}) });
  tierViolationRegistry.register({ id: 'badCore', tier: 0, dependencies: ['expFeature'], load: async () => ({}) });
  assert.throws(
    () => tierViolationRegistry.resolveDependencies('badCore'),
    (err) => err instanceof FeatureDependencyError && err.code === 'TIER_VIOLATION'
  );
});

test('FeatureLoader: 100x concurrent load(featureId) shares in-flight promise and creates EXACTLY 1 instance', async () => {
  const eventBus = new EventBus({ sessionId: 'sess-feat-100' });
  const registry = new FeatureRegistry({ includeDefaults: false });
  const flags = new FeatureFlags({}, {});

  flags.registerFlag({ id: 'baseDep', tier: 0, enabledByDefault: true });
  flags.registerFlag({ id: 'heavyExt', tier: 1, enabledByDefault: true });

  let depLoadCalls = 0;
  let extLoadCalls = 0;
  let extInstances = 0;
  let extInitCalls = 0;
  let extActivateCalls = 0;

  registry.register({
    id: 'baseDep',
    tier: 0,
    dependencies: [],
    load: async () => {
      depLoadCalls += 1;
      await delay(10);
      return {
        default: {
          id: 'baseDep',
          async initialize() {},
          async activate() {},
          suspend() {},
          async dispose() {},
        },
      };
    },
  });

  registry.register({
    id: 'heavyExt',
    tier: 1,
    dependencies: ['baseDep'],
    load: async () => {
      extLoadCalls += 1;
      await delay(20);
      return {
        createFeature() {
          extInstances += 1;
          return {
            id: 'heavyExt',
            instanceNumber: extInstances,
            async initialize(ctx) {
              extInitCalls += 1;
              ctx.events.subscribe('world.tick', () => {});
              ctx.resources.trackGeometry({ isBufferGeometry: true, dispose() {} });
            },
            async activate() {
              extActivateCalls += 1;
            },
            suspend() {},
            async dispose() {},
          };
        },
      };
    },
  });

  const loader = new FeatureLoader({ registry, flags, eventBus, sessionId: 'sess-feat-100' });

  // Fire 100 simultaneous load('heavyExt') calls
  const promises = Array.from({ length: 100 }, () => loader.load('heavyExt'));
  for (let i = 1; i < promises.length; i += 1) {
    assert.strictEqual(promises[i], promises[0], `Concurrent promise #${i} must share exact in-flight Promise`);
  }

  const instances = await Promise.all(promises);
  assert.equal(depLoadCalls, 1, 'Dependency loader must be invoked ONCE');
  assert.equal(extLoadCalls, 1, 'Feature dynamic loader must be invoked ONCE');
  assert.equal(extInstances, 1, 'Feature must be instantiated EXACTLY ONCE across 100 concurrent loads');
  assert.equal(extInitCalls, 1, 'Feature initialize() must run ONCE');
  assert.equal(extActivateCalls, 1, 'Feature activate() must run ONCE');

  for (let i = 1; i < instances.length; i += 1) {
    assert.strictEqual(instances[i], instances[0]);
  }
  assert.equal(loader.getState('heavyExt'), FEATURE_STATES.ACTIVE);
  assert.equal(loader.getRecord('heavyExt').instanceCount, 1);

  await loader.disposeAll();
  assert.equal(eventBus.getSubscriberCount(), 0, 'disposeAll() must zero all feature EventBus subscriptions');
  assert.equal(loader.resourceScope.getStats().activeHandles, 0);
  assert.equal(loader.resourceScope.getStats().activeChildScopes, 0);
});

test('FeatureLoader: lifecycle state machine (UNLOADED -> LOADING -> READY -> ACTIVE -> SUSPENDED -> ACTIVE -> DISPOSED), failure & cycle isolation', async () => {
  const eventBus = new EventBus({ sessionId: 'sess-fsm' });
  const registry = new FeatureRegistry({ includeDefaults: false });
  const flags = new FeatureFlags({}, {});

  flags.registerFlag({ id: 'coreA', tier: 0, enabledByDefault: true });
  flags.registerFlag({ id: 'extB', tier: 1, enabledByDefault: true });
  flags.registerFlag({ id: 'gatedC', tier: 2, enabledByDefault: false });
  flags.registerFlag({ id: 'failingDep', tier: 1, enabledByDefault: true });
  flags.registerFlag({ id: 'dependsOnFail', tier: 1, enabledByDefault: true });
  flags.registerFlag({ id: 'cyc1', tier: 1, enabledByDefault: true });
  flags.registerFlag({ id: 'cyc2', tier: 1, enabledByDefault: true });

  const disposeOrder = [];
  let extBInitCount = 0;
  let extBActivateCount = 0;
  let extBSuspendCount = 0;
  let extBGeometryDisposed = 0;
  let failingDepLeakDisposed = 0;

  registry.register({
    id: 'coreA',
    tier: 0,
    dependencies: [],
    load: async () => ({
      default: {
        id: 'coreA',
        async initialize(ctx) {
          ctx.events.subscribe('core.ping', () => {});
        },
        async activate() {},
        suspend() {},
        async dispose() {
          disposeOrder.push('coreA');
        },
      },
    }),
  });

  registry.register({
    id: 'extB',
    tier: 1,
    dependencies: ['coreA'],
    load: async () => ({
      default: {
        id: 'extB',
        async initialize(ctx) {
          extBInitCount += 1;
          ctx.events.subscribe('ext.event', () => {});
          ctx.resources.trackGeometry({
            isBufferGeometry: true,
            dispose() {
              extBGeometryDisposed += 1;
            },
          });
        },
        async activate() {
          extBActivateCount += 1;
        },
        suspend() {
          extBSuspendCount += 1;
        },
        serialize() {
          return { level: 3 };
        },
        async dispose() {
          disposeOrder.push('extB');
        },
      },
    }),
  });

  registry.register({
    id: 'gatedC',
    tier: 2,
    dependencies: [],
    load: async () => ({ default: { id: 'gatedC' } }),
  });

  registry.register({
    id: 'failingDep',
    tier: 1,
    dependencies: [],
    load: async () => ({
      default: {
        id: 'failingDep',
        async initialize(ctx) {
          // Allocates listener & resource before throwing -> loader must roll back both!
          ctx.events.subscribe('leaked.topic', () => {});
          ctx.resources.trackDisposable(() => {
            failingDepLeakDisposed += 1;
          });
          throw new Error('Boom during initialize');
        },
        async activate() {},
        async dispose() {},
      },
    }),
  });

  registry.register({
    id: 'dependsOnFail',
    tier: 1,
    dependencies: ['failingDep'],
    load: async () => ({ default: { id: 'dependsOnFail' } }),
  });

  registry.register({ id: 'cyc1', tier: 1, dependencies: ['cyc2'], load: async () => ({}) });
  registry.register({ id: 'cyc2', tier: 1, dependencies: ['cyc1'], load: async () => ({}) });

  const loader = new FeatureLoader({
    registry,
    flags,
    eventBus,
    sessionId: 'sess-fsm',
    onError: () => {},
  });

  assert.equal(loader.getState('extB'), FEATURE_STATES.UNLOADED);
  assert.equal(loader.getState('gatedC'), FEATURE_STATES.DISABLED);

  // Disabled Tier 2 feature is rejected cleanly
  await assert.rejects(
    () => loader.load('gatedC'),
    (err) => err instanceof FeatureLoadError && err.code === 'FEATURE_DISABLED'
  );
  assert.equal(loader.getState('gatedC'), FEATURE_STATES.DISABLED);

  // Cycle rejection before loading
  await assert.rejects(
    () => loader.load('cyc1'),
    (err) => err instanceof FeatureDependencyError && err.code === 'CIRCULAR_DEPENDENCY'
  );
  assert.equal(loader.getState('cyc1'), FEATURE_STATES.FAILED);

  // Dependency failure propagation + automatic resource/subscription rollback
  await assert.rejects(
    () => loader.load('dependsOnFail'),
    (err) => err instanceof FeatureLoadError && err.code === 'DEPENDENCY_FAILED'
  );
  assert.equal(loader.getState('failingDep'), FEATURE_STATES.FAILED);
  assert.equal(loader.getState('dependsOnFail'), FEATURE_STATES.FAILED);
  assert.equal(failingDepLeakDisposed, 1, 'Partial resources of failed feature must be rolled back');
  assert.equal(eventBus.getSubscriberCount('leaked.topic'), 0, 'Partial subscriptions of failed feature must be rolled back');

  // Healthy feature loads unaffected despite failures above
  const instB = await loader.load('extB');
  assert.ok(instB);
  assert.equal(loader.getState('coreA'), FEATURE_STATES.ACTIVE);
  assert.equal(loader.getState('extB'), FEATURE_STATES.ACTIVE);
  assert.equal(eventBus.getSubscriberCount('ext.event'), 1);
  assert.deepEqual(loader.serialize('extB'), { level: 3 });

  // Suspend -> Resume must NOT re-initialize or duplicate subscribers
  loader.suspend('extB');
  assert.equal(loader.getState('extB'), FEATURE_STATES.SUSPENDED);
  assert.equal(extBSuspendCount, 1);

  await loader.resume('extB');
  assert.equal(loader.getState('extB'), FEATURE_STATES.ACTIVE);
  assert.equal(extBInitCount, 1, 'Resuming from SUSPENDED must NOT re-run initialize()');
  assert.equal(extBActivateCount, 2);
  assert.equal(eventBus.getSubscriberCount('ext.event'), 1, 'Resuming must NOT duplicate listeners');

  const history = loader.getRecord('extB').stateHistory;
  assert.deepEqual(history, [
    FEATURE_STATES.UNLOADED,
    FEATURE_STATES.LOADING,
    FEATURE_STATES.READY,
    FEATURE_STATES.ACTIVE,
    FEATURE_STATES.SUSPENDED,
    FEATURE_STATES.ACTIVE,
  ]);

  // disposeAll tears down extB BEFORE coreA, zeroes subscribers, and disposes tracked geometry
  await loader.disposeAll();
  assert.deepEqual(disposeOrder, ['extB', 'coreA']);
  assert.equal(loader.getState('extB'), FEATURE_STATES.DISPOSED);
  assert.equal(loader.getState('coreA'), FEATURE_STATES.DISPOSED);
  assert.equal(extBGeometryDisposed, 1);
  assert.equal(eventBus.getSubscriberCount(), 0);
});

/* ============================================================================
 * 5. Track C Asset Factory Scaffold (manifest.json, PackRegistry, PackLoader)
 * ========================================================================== */

test('Track C PackRegistry: validates default manifest.json and blocks path traversal', () => {
  assert.equal(defaultManifest.schemaVersion, 1);
  assert.equal(defaultManifest.contractVersion, 1);
  assert.ok(Array.isArray(defaultManifest.packs));
  assert.equal(validateManifest(defaultManifest).ok, true);

  const registry = new PackRegistry();
  assert.deepEqual(registry.getManifestMeta(), {
    schemaVersion: 1,
    contractVersion: 1,
    packCount: defaultManifest.packs.length,
  });

  // Reject path traversal outside src/content/packs/
  assert.throws(
    () =>
      registry.registerManifestEntry({
        packId: 'evil-escape-pack',
        domain: 'flora',
        modulePath: '../../main.js',
      }),
    /safe relative modulePath/
  );

  // Reject unknown domain
  assert.throws(
    () =>
      registry.registerManifestEntry({
        packId: 'bad-domain-pack',
        domain: 'not_a_real_domain',
        modulePath: './flora/TestPack.js',
      }),
    /Unknown asset pack domain/
  );
});

test('Track C PackLoader: lazy load by packId & domain, concurrent dedup, ResourceScope tracking, and WorldContentRegistry bridge', async () => {
  const validPack = makeValidFurnishingPack();
  assert.equal(validateAssetPackDescriptor(validPack).ok, true);

  let loaderInvocations = 0;
  let trackedGeoDisposed = 0;
  let packCustomDisposeCalls = 0;

  validPack.load = async (scope) => {
    scope.trackGeometry({
      isBufferGeometry: true,
      dispose() {
        trackedGeoDisposed += 1;
      },
    });
    return {
      packId: validPack.packId,
      entries: validPack.entries,
      instances: [],
      dispose() {
        packCustomDisposeCalls += 1;
      },
    };
  };

  const registry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: validPack.packId,
          domain: validPack.domain,
          packVersion: '1.0.0',
          loader: async () => {
            loaderInvocations += 1;
            await delay(15);
            return { default: validPack };
          },
        },
      ],
    },
  });

  const packLoader = new PackLoader({
    registry,
    sessionId: 'sess-packs',
    onError: () => {},
  });

  // 50x concurrent loadPack calls share 1 in-flight promise and execute loader ONCE
  const concurrent = Array.from({ length: 50 }, () => packLoader.loadPack(validPack.packId));
  for (let i = 1; i < concurrent.length; i += 1) {
    assert.strictEqual(concurrent[i], concurrent[0]);
  }
  const loadedRecords = await Promise.all(concurrent);
  assert.equal(loaderInvocations, 1, 'Concurrent pack loads must invoke module loader ONCE');
  assert.equal(packLoader.isLoaded(validPack.packId), true);

  // loadByDomain returns already-loaded pack without re-invoking loader
  const byDomain = await packLoader.loadByDomain('furnishings');
  assert.equal(byDomain.length, 1);
  assert.strictEqual(byDomain[0], loadedRecords[0]);
  assert.equal(loaderInvocations, 1);

  // Verify ResourceScope tracked the pack's geometry
  assert.equal(loadedRecords[0].scope.getStats().activeHandles, 1);

  // Verify all 26 PolymorphicBaseClasses are mapped 1-to-1
  assert.equal(Object.keys(BASE_CLASS_REGISTRY_METHODS).length, POLYMORPHIC_BASE_CLASSES.length);
  for (const baseClass of POLYMORPHIC_BASE_CLASSES) {
    assert.ok(
      typeof BASE_CLASS_REGISTRY_METHODS[baseClass] === 'string' &&
        BASE_CLASS_REGISTRY_METHODS[baseClass].startsWith('register'),
      `Missing WorldContentRegistry mapping for ${baseClass}`
    );
  }

  // Register into a WorldContentRegistry-compatible target
  const registeredFurnishings = new Map();
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(obj) {
      registeredFurnishings.set(obj.id, obj);
      return obj;
    },
  };

  const regSummary = packLoader.registerIntoWorldContentRegistry(validPack.packId, mockWorldRegistry);
  assert.equal(regSummary.packId, validPack.packId);
  assert.equal(regSummary.registeredCount, 1);
  assert.equal(registeredFurnishings.has('oak_tavern_counter_v1'), true);

  // Also test standalone helper directly
  const regSummary2 = registerIntoWorldContentRegistry(loadedRecords[0], mockWorldRegistry);
  assert.equal(regSummary2.registeredCount, 1);

  // Unload / dispose releases all tracked resources cleanly
  packLoader.dispose();
  assert.equal(trackedGeoDisposed, 1);
  assert.equal(packCustomDisposeCalls, 1);
  assert.equal(packLoader.isLoaded(validPack.packId), false);
  assert.equal(packLoader.getResourceStats().activeHandles, 0);
  assert.equal(packLoader.getResourceStats().activeChildScopes, 0);
});

test('Track C PackLoader: rejects invalid packs (smooth primitives, bad pivot, emoji, manifest mismatch) without caching or leaking', async () => {
  const smoothBadPack = makeValidFurnishingPack({
    packId: 'bad-smooth-pack-v1',
    assetId: 'smooth_stool_v1',
  });
  smoothBadPack.entries[0].budget.usesSmoothPrimitives = true;
  smoothBadPack.entries[0].budget.geometryPrimitives = ['SphereGeometry'];

  const pivotBadPack = makeValidFurnishingPack({
    packId: 'bad-pivot-pack-v1',
    assetId: 'floating_counter_v1',
  });
  pivotBadPack.entries[0].pivot = { x: 0, y: 0.5, z: 0 };

  const emojiBadPack = makeValidFurnishingPack({
    packId: 'bad-emoji-pack-v1',
    assetId: 'emoji_counter_v1',
  });
  emojiBadPack.entries[0].name = '橡木柜台🔥';

  const mismatchPack = makeValidFurnishingPack({
    packId: 'different-id-v1',
    assetId: 'counter_mismatch_v1',
  });

  const registry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        { packId: 'bad-smooth-pack-v1', domain: 'furnishings', loader: async () => ({ default: smoothBadPack }) },
        { packId: 'bad-pivot-pack-v1', domain: 'furnishings', loader: async () => ({ default: pivotBadPack }) },
        { packId: 'bad-emoji-pack-v1', domain: 'furnishings', loader: async () => ({ default: emojiBadPack }) },
        { packId: 'expected-id-v1', domain: 'furnishings', loader: async () => ({ default: mismatchPack }) },
      ],
    },
  });

  const packLoader = new PackLoader({ registry, onError: () => {} });

  await assert.rejects(
    () => packLoader.loadPack('bad-smooth-pack-v1'),
    (err) =>
      err instanceof AssetPackValidationError &&
      err.code === 'INVALID_ASSET_PACK' &&
      err.errors.some((e) => e.code === 'SMOOTH_PRIMITIVE_FORBIDDEN')
  );

  await assert.rejects(
    () => packLoader.loadPack('bad-pivot-pack-v1'),
    (err) =>
      err instanceof AssetPackValidationError &&
      err.errors.some((e) => e.code === 'NON_ZERO_PIVOT_Y')
  );

  await assert.rejects(
    () => packLoader.loadPack('bad-emoji-pack-v1'),
    (err) =>
      err instanceof AssetPackValidationError &&
      err.errors.some((e) => e.code === 'EMOJI_FORBIDDEN')
  );

  await assert.rejects(
    () => packLoader.loadPack('expected-id-v1'),
    (err) =>
      err instanceof AssetPackValidationError &&
      err.errors.some((e) => e.code === 'MANIFEST_PACK_ID_MISMATCH')
  );

  await assert.rejects(
    () => packLoader.loadPack('nonexistent-pack'),
    (err) => err instanceof PackLoadError && err.code === 'UNKNOWN_PACK'
  );

  assert.equal(packLoader.listLoaded().length, 0, 'Invalid packs must never be cached as loaded');
  assert.equal(packLoader.getResourceStats().activeHandles, 0);
  assert.equal(packLoader.getResourceStats().activeChildScopes, 0);
});

test('Hygiene gate: all WP-00-05 source files contain ZERO emoji and ZERO spaced middle-dot strings', () => {
  const sourceFiles = [
    'src/core/EventBus.js',
    'src/core/CommandBus.js',
    'src/core/ResourceScope.js',
    'src/core/index.js',
    'src/features/FeatureFlags.js',
    'src/features/FeatureRegistry.js',
    'src/features/FeatureLoader.js',
    'src/features/index.js',
    'src/content/packs/manifest.json',
    'src/content/packs/PackRegistry.js',
    'src/content/packs/PackLoader.js',
    'src/content/packs/index.js',
  ];

  for (const relPath of sourceFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
    const check = validateTextHygiene(content, relPath);
    assert.equal(check.ok, true, `Text hygiene failed for ${relPath}: ${JSON.stringify(check.errors)}`);
  }
});

test('Integrity gate: dynamic import targets in FeatureRegistry exist on disk and BASE_CLASS_REGISTRY_METHODS match WorldContentRegistry', () => {
  // 1. Verify every dynamic import('...') path in FeatureRegistry.js points to an existing file on disk
  const registrySrc = fs.readFileSync(path.join(REPO_ROOT, 'src/features/FeatureRegistry.js'), 'utf8');
  const dynamicImportRegex = /import\(\s*['"]([^'"]+)['"]\s*\)/g;
  const targets = [];
  let m;
  while ((m = dynamicImportRegex.exec(registrySrc)) !== null) {
    targets.push(m[1]);
  }
  assert.ok(targets.length >= 20, `Expected >= 20 lazy expansion import() targets, found ${targets.length}`);
  const featuresDir = path.join(REPO_ROOT, 'src/features');
  for (const relSpec of targets) {
    const resolved = path.resolve(featuresDir, relSpec);
    assert.equal(fs.existsSync(resolved), true, `Dynamic import target does not exist: ${relSpec} -> ${resolved}`);
  }

  // 2. Verify every method in BASE_CLASS_REGISTRY_METHODS exists on WorldContentRegistry in PolymorphicBaseClasses.js
  const polySrc = fs.readFileSync(path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'), 'utf8');
  const classIdx = polySrc.indexOf('export class WorldContentRegistry');
  assert.ok(classIdx >= 0, 'WorldContentRegistry class must exist');
  const classSlice = polySrc.slice(classIdx, classIdx + 12000);
  for (const [baseClass, methodName] of Object.entries(BASE_CLASS_REGISTRY_METHODS)) {
    assert.ok(
      classSlice.includes(`${methodName}(`),
      `WorldContentRegistry is missing method "${methodName}" mapped for "${baseClass}"`
    );
  }

  // 3. Verify src/core/** and src/content/packs/** have zero static imports of src/main.js, three, systems, or world
  const isolatedDirs = ['src/core', 'src/content/packs'];
  const staticImportRegex = /^\s*import\s+(?!type\b)[\s\S]*?\bfrom\s+['"]([^'"]+)['"]/gm;
  const forbidden = ['/systems/', '/world/', '/dungeons/', '/platform/', '/ui/', '/engine/', 'main.js', 'PolymorphicBaseClasses.js', 'three'];

  for (const relDir of isolatedDirs) {
    const absDir = path.join(REPO_ROOT, relDir);
    for (const file of fs.readdirSync(absDir).filter((f) => f.endsWith('.js'))) {
      const content = fs.readFileSync(path.join(absDir, file), 'utf8');
      let match;
      while ((match = staticImportRegex.exec(content)) !== null) {
        for (const bad of forbidden) {
          assert.equal(
            match[1].includes(bad),
            false,
            `Forbidden static import "${match[1]}" found in ${relDir}/${file}`
          );
        }
      }
    }
  }
});

test('CommandBus: re-entrant submission of identical commandId inside EventBus listener returns cached receipt without re-executing', async () => {
  const eventBus = new EventBus({ sessionId: 'sess-reentrant' });
  const commandBus = new CommandBus({ eventBus, sessionId: 'sess-reentrant' });

  let handlerRuns = 0;
  let reentrantResult = null;

  const cmd = {
    contractVersion: 1,
    commandId: 'cmd-reentrant-001',
    actorId: 'player-1',
    sessionId: 'sess-reentrant',
    expectedRevision: 0,
    type: 'quest.complete',
    payload: { questId: 'q1' },
  };

  eventBus.subscribe('quest.completed', () => {
    commandBus.execute(cmd).then((res) => {
      reentrantResult = res;
    });
  });

  commandBus.registerHandler('quest.complete', () => {
    handlerRuns += 1;
    return {
      ok: true,
      events: [{ type: 'quest.completed', category: 'quest', payload: { questId: 'q1' } }],
    };
  });

  const first = await commandBus.execute(cmd);
  await delay(5);
  assert.equal(handlerRuns, 1);
  assert.strictEqual(reentrantResult, first);
});
