/**
 * @file tests/wp/WP-02-06/world-session-teardown.test.js
 * Comprehensive unit and stress tests for WP-02-06:
 * - WorldSession (contract validation, state machine, save transaction barrier, leak audit)
 * - WorldSessionTeardown (exact 14-step + assertReleased sequence, idempotency, error isolation)
 * - SessionTransitionCoordinator (verify-first load safety, teardown-before-hydrate GPU discipline,
 *   same-seed Character A vs Character B zero cross-session contamination, 50x title round-trips,
 *   100x consecutive save reloads zero handle growth, hydration failure rollback, and parent
 *   shared resource refCount safety)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CANONICAL_UNITS,
  CANONICAL_COORDINATES,
  V19_DOMAIN_KEYS,
  validateWorldSession,
  validateSaveEnvelope,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { createResourceScope } from '../../../src/core/index.js';
import {
  WorldSession,
  createWorldSession,
} from '../../../src/app/WorldSession.js';
import {
  TEARDOWN_STEP_ORDER,
  teardownWorldSession,
} from '../../../src/app/WorldSessionTeardown.js';
import {
  SessionTransitionCoordinator,
  createSessionTransitionCoordinator,
} from '../../../src/app/SessionTransitionCoordinator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeCanonicalBodyProfile(raceId = 'race_human') {
  return {
    raceId,
    stature: 1.75,
    shoulderWidth: 0.44,
    chestDepth: 0.24,
    waistWidth: 0.32,
    hipWidth: 0.36,
    armLength: 0.58,
    legLength: 0.86,
    headScale: 1.0,
    footPlaneY: 0,
  };
}

function makeCanonicalAppearanceMorph(overrides = {}) {
  return {
    faceShapeId: 'face_oval_01',
    hairstyleId: 'hair_short_ranger',
    hairColorId: 'hair_ash_brown',
    eyeStyleId: 'eye_amber_sharp',
    facialMarkId: 'mark_none',
    skinToneId: 'skin_warm_ivory',
    bodyBuildId: 'balanced',
    heightScale: 1.0,
    morphHash: 'a1b2c3d4e5f60718',
    ...overrides,
  };
}

function makeCharacterRecord(overrides = {}) {
  const raceId = overrides.raceId ?? 'race_human';
  return {
    id: 'hero_01',
    name: 'Aldric',
    level: 1,
    raceId,
    classId: 'class_ranger',
    originId: 'origin_border_hunter',
    abilities: {
      STR: 12,
      DEX: 16,
      CON: 14,
      INT: 10,
      WIS: 14,
      CHA: 8,
    },
    bodyProfile: makeCanonicalBodyProfile(raceId),
    appearanceMorph: makeCanonicalAppearanceMorph(),
    spawnWorldPos: { x: 12.5, y: 0, z: -8.25 },
    goldGp: 25,
    inventory: [{ id: 'item_hunting_bow', quantity: 1 }],
    ...overrides,
  };
}

function makeValidSaveEnvelope(overrides = {}) {
  const v19DomainsPreserved = {};
  for (const key of V19_DOMAIN_KEYS) {
    v19DomainsPreserved[key] = true;
  }

  const base = {
    contractVersion: 1,
    schemaVersion: 20,
    gameVersion: '1.0.0-v19',
    campaignId: 'camp_gorge_01',
    slotId: 'manual_slot_01',
    revision: 4,
    savedAtUtc: '2026-12-13T10:00:00.000Z',
    units: {
      length: CANONICAL_UNITS.length,
      time: CANONICAL_UNITS.time,
      angle: CANONICAL_UNITS.angle,
      currency: CANONICAL_UNITS.currency,
      currencyMinorUnit: CANONICAL_UNITS.currencyMinorUnit,
      currencyMinorPerMajor: CANONICAL_UNITS.currencyMinorPerMajor,
    },
    world: {
      seed: 'CINDER-7042-GORGE',
      generatorVersion: 1,
      regionId: 'region_ash_gorge',
      difficultyId: 'standard',
      worldDeltas: {},
    },
    character: makeCharacterRecord(),
    party: [],
    clock: {
      schemaVersion: 1,
      totalGameSeconds: 36000,
      fractionalSecond: 0.25,
      epochDay: 2,
      calendarId: 'cinder_imperial',
      baseRate: 60,
      lastEventSequence: 12,
    },
    systems: {
      combat: {},
      quests: { active: {}, completed: [], failed: [], flags: {} },
      inventory: { slots: 24 },
      wardrobe: { unlockedItems: [], equippedFashion: {}, dyes: {} },
      maritime: null,
      leasedPremises: null,
      economy: { ledgerRevision: 4 },
      companions: null,
    },
    rngState: { s0: 12345, s1: 67890 },
    v19Fidelity: {
      legacySourceVersion: 19,
      migratedFromLegacy: false,
      v19DomainsPreserved,
      forbiddenAffinityNumbersScrubbed: true,
      migrationConflicts: [],
    },
    extensions: {},
    checksum: '0123456789abcdef0123456789abcdef',
  };

  return {
    ...base,
    ...overrides,
  };
}

class MockEventTarget {
  constructor() {
    /** @type {Map<string, Set<Function>>} */
    this.listeners = new Map();
  }

  addEventListener(type, fn) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type).add(fn);
  }

  removeEventListener(type, fn) {
    const set = this.listeners.get(type);
    if (!set) return;
    set.delete(fn);
    if (set.size === 0) {
      this.listeners.delete(type);
    }
  }

  getTotalListenerCount() {
    let total = 0;
    for (const set of this.listeners.values()) {
      total += set.size;
    }
    return total;
  }
}

class MockSceneNode {
  constructor(name) {
    this.name = name;
    this.isObject3D = true;
    this.parent = null;
    this.children = [];
    this.userData = {};
    this.geometry = {
      isBufferGeometry: true,
      disposed: false,
      dispose() {
        this.disposed = true;
      },
    };
    this.material = {
      isMaterial: true,
      disposed: false,
      dispose() {
        this.disposed = true;
      },
    };
  }

  add(child) {
    if (child.parent && child.parent !== this) {
      child.parent.remove(child);
    }
    child.parent = this;
    if (!this.children.includes(child)) {
      this.children.push(child);
    }
  }

  remove(child) {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      this.children.splice(idx, 1);
      child.parent = null;
    }
  }
}

test('1. WorldSession passes validateWorldSession across INITIALIZING, ACTIVE, FROZEN, and DISPOSED states', async () => {
  let networkDisconnected = false;
  let networkDisposed = false;
  const mockNetwork = {
    state: 'CONNECTED',
    role: 'host',
    async disconnect() {
      networkDisconnected = true;
      this.state = 'DISCONNECTED';
    },
    async dispose() {
      networkDisposed = true;
      this.state = 'DISCONNECTED';
    },
  };

  const session = createWorldSession({
    campaignId: 'camp_validate_01',
    worldSeed: 'CINDER-7042-GORGE',
    playerRecord: makeCharacterRecord(),
    network: mockNetwork,
  });

  assert.equal(session.contractVersion, 1);
  assert.equal(session.state, 'INITIALIZING');
  assert.deepEqual(session.units, CANONICAL_UNITS);
  assert.deepEqual(session.coordinates, CANONICAL_COORDINATES);
  assert.deepEqual(validateWorldSession(session), { ok: true, errors: [] });

  session.activate();
  assert.equal(session.state, 'ACTIVE');
  assert.deepEqual(validateWorldSession(session), { ok: true, errors: [] });

  session.freeze();
  assert.equal(session.state, 'FROZEN');
  assert.equal(session.clock.isPaused(), true);
  assert.deepEqual(validateWorldSession(session), { ok: true, errors: [] });

  const report = await session.dispose();
  assert.equal(session.state, 'DISPOSED');
  assert.equal(session.abortController.signal.aborted, true);
  assert.equal(networkDisconnected, true);
  assert.equal(networkDisposed, true);
  assert.equal(report.leakedHandles, 0);

  // Post-dispose validation must still strictly pass validateWorldSession!
  const postDisposeCheck = validateWorldSession(session);
  assert.deepEqual(postDisposeCheck, { ok: true, errors: [] });

  // Illegal state transition out of DISPOSED must throw
  assert.throws(() => session.activate(), /Cannot activate WorldSession/);

  // Invalid constructor inputs must fail explicitly
  assert.throws(() => createWorldSession({ campaignId: '' }), /non-empty campaignId/);
});

test('2. WorldSessionTeardown executes all 14 steps + assertReleased in exact dependency order and is idempotent', async () => {
  const trace = [];

  const baseResources = createResourceScope('test_order_scope');
  const origResourcesDispose = baseResources.dispose.bind(baseResources);
  baseResources.dispose = () => {
    trace.push('resources.dispose');
    return origResourcesDispose();
  };

  const abortController = new AbortController();
  const origAbort = abortController.abort.bind(abortController);
  abortController.abort = (reason) => {
    trace.push('abortController.abort');
    return origAbort(reason);
  };

  const session = new WorldSession({
    id: 'ws_order_test',
    campaignId: 'camp_order_01',
    abortController,
    resources: baseResources,
    input: {
      getActiveContexts: () => [{ id: 'exploration' }],
      dispose() {
        trace.push('input.dispose');
        return { releasedCount: 1 };
      },
    },
    interactions: {
      _active: 2,
      getActiveCount() {
        return this._active;
      },
      async cancelAll(reason) {
        assert.equal(reason, 'SESSION_TEARDOWN');
        trace.push('interactions.cancelAll');
        const c = this._active;
        this._active = 0;
        return { cancelledCount: c };
      },
      dispose() {},
    },
    scheduler: {
      _active: 1,
      getActiveCount() {
        return this._active;
      },
      dispose() {
        trace.push('scheduler.dispose');
        this._active = 0;
        return { releasedCount: 1 };
      },
    },
    network: {
      state: 'CONNECTED',
      async disconnect() {
        trace.push('network.disconnect');
        this.state = 'DISCONNECTED';
      },
      async dispose() {
        trace.push('network.dispose');
      },
    },
    workers: {
      _active: 1,
      getActiveCount() {
        return this._active;
      },
      dispose() {
        trace.push('workers.dispose');
        this._active = 0;
        return { releasedCount: 1 };
      },
    },
    audio: {
      _active: 1,
      getActiveCount() {
        return this._active;
      },
      dispose() {
        trace.push('audio.dispose');
        this._active = 0;
        return { releasedCount: 1 };
      },
    },
    actors: {
      _active: 3,
      getPlayerRecord: () => null,
      getActor: () => null,
      getActiveCount() {
        return this._active;
      },
      dispose() {
        trace.push('actors.dispose');
        this._active = 0;
        return { releasedCount: 3 };
      },
    },
    world: {
      _nodes: 2,
      querySupport: () => null,
      getMountedNodeCount() {
        return this._nodes;
      },
      dispose() {
        trace.push('world.dispose');
        this._nodes = 0;
        return { releasedCount: 2 };
      },
    },
    ui: {
      _modals: 1,
      getActiveCount() {
        return this._modals;
      },
      dispose() {
        trace.push('ui.dispose');
        this._modals = 0;
        return { releasedCount: 1 };
      },
    },
    clock: {
      _pauses: [],
      getState: () => ({
        schemaVersion: 1,
        totalGameSeconds: 0,
        fractionalSecond: 0,
        epochDay: 0,
        calendarId: 'cinder',
        baseRate: 60,
        lastEventSequence: 0,
      }),
      acquirePause(reason) {
        const tok = {
          tokenId: 'p1',
          reason,
          released: false,
          release: () => {
            this._pauses = [];
          },
        };
        this._pauses.push(tok);
        return tok;
      },
      getActivePauseReasons() {
        return this._pauses.map((p) => p.reason);
      },
      dispose() {
        trace.push('clock.dispose');
        this._pauses = [];
        return { releasedCount: 1 };
      },
    },
  });

  session.activate();

  const origFreeze = session.freeze.bind(session);
  session.freeze = () => {
    trace.push('freeze');
    return origFreeze();
  };

  const origBarrier = session.pendingSaveBarrier.bind(session);
  session.pendingSaveBarrier = async () => {
    trace.push('pendingSaveBarrier');
    return origBarrier();
  };

  const origAssertReleased = session.assertReleased.bind(session);
  session.assertReleased = () => {
    trace.push('assertReleased');
    return origAssertReleased();
  };

  // Concurrent + repeated dispose calls must execute teardown ONCE
  const [report1, report2] = await Promise.all([
    teardownWorldSession(session),
    session.dispose(),
  ]);
  const report3 = await session.dispose();

  assert.equal(report1, report2);
  assert.equal(report1, report3);
  assert.deepEqual(report1.stepOrder, TEARDOWN_STEP_ORDER);
  assert.equal(report1.cancelledInteractions, 2);
  assert.equal(report1.leakedHandles, 0);

  // Verify exact chronological hook execution trace including network.disconnect -> network.dispose
  assert.deepEqual(trace, [
    'freeze',
    'abortController.abort',
    'pendingSaveBarrier',
    'input.dispose',
    'interactions.cancelAll',
    'scheduler.dispose',
    'network.disconnect',
    'network.dispose',
    'workers.dispose',
    'audio.dispose',
    'actors.dispose',
    'world.dispose',
    'resources.dispose',
    'ui.dispose',
    'clock.dispose',
    'assertReleased',
  ]);
});

test('3. Save Transaction Barrier flushes in-flight async saves 100% without abort killing them mid-write', async () => {
  const session = createWorldSession({
    campaignId: 'camp_save_barrier',
    autoActivate: true,
  });

  const persistedWrites = [];
  let sceneTaskAbortedAtStep2 = false;
  let saveSignalAbortedDuringWrite = false;
  let worldDisposedBeforeSaveCompleted = false;
  let allSavesFinished = false;

  // Attach a transient scene streaming task tied to session.abortController.signal
  session.abortController.signal.addEventListener('abort', () => {
    sceneTaskAbortedAtStep2 = true;
  });

  // Instrument world.dispose to prove Step 11 waits until Step 3 save barrier finishes
  const origWorldDispose = session.world.dispose.bind(session.world);
  session.world.dispose = () => {
    if (!allSavesFinished) {
      worldDisposedBeforeSaveCompleted = true;
    }
    return origWorldDispose();
  };

  // Start two authorized in-flight async save transactions
  const saveTx1 = session.trackSaveTransaction(async (txCtx) => {
    await delay(25);
    if (txCtx.signal.aborted) {
      saveSignalAbortedDuringWrite = true;
    }
    // Note: session.abortController.signal is ALREADY aborted here, while txCtx.signal is NOT!
    assert.equal(session.abortController.signal.aborted, true);
    assert.equal(txCtx.signal.aborted, false);
    persistedWrites.push({ slot: 'auto_01', txId: txCtx.transactionId });
    return { ok: true, slotId: 'auto_01' };
  });

  const saveTx2 = session.trackSaveTransaction(async (txCtx) => {
    await delay(45);
    if (txCtx.signal.aborted) {
      saveSignalAbortedDuringWrite = true;
    }
    assert.equal(session.abortController.signal.aborted, true);
    assert.equal(txCtx.signal.aborted, false);
    persistedWrites.push({ slot: 'manual_01', txId: txCtx.transactionId });
    allSavesFinished = true;
    return { ok: true, slotId: 'manual_01' };
  });

  assert.equal(session.getPendingSaveCount(), 2);

  // Trigger teardown while both saves are mid-flight
  await delay(5);
  const teardownPromise = session.dispose();

  const [res1, res2, report] = await Promise.all([saveTx1, saveTx2, teardownPromise]);

  assert.equal(res1.ok, true);
  assert.equal(res2.ok, true);
  assert.equal(sceneTaskAbortedAtStep2, true);
  assert.equal(saveSignalAbortedDuringWrite, false);
  assert.equal(worldDisposedBeforeSaveCompleted, false);
  assert.equal(persistedWrites.length, 2);
  assert.equal(report.pendingSavesFlushed, 2);
  assert.equal(session.getPendingSaveCount(), 0);

  // New save transactions after DISPOSED must be rejected explicitly
  await assert.rejects(
    () => session.trackSaveTransaction(async () => ({ ok: true })),
    (err) => err.code === 'SESSION_DISPOSING_SAVE_REJECTED'
  );
});

test('4. assertReleased detects unreleased timers, listeners, subscriptions, commands, scene nodes, and interactions with SESSION_RESOURCE_LEAK', async () => {
  const sceneRoot = new MockSceneNode('main_scene');
  const domTarget = new MockEventTarget();

  const session = createWorldSession({
    campaignId: 'camp_leak_audit',
    sceneRoot,
    autoActivate: true,
    playerRecord: makeCharacterRecord(),
  });

  session.registerTimer(() => {}, 10_000);
  session.registerInterval(() => {}, 5_000);
  session.registerDomListener(domTarget, 'keydown', () => {});
  session.events.subscribe('quest:updated', () => {}, 'hud');
  session.commands.registerHandler('TEST_CMD', () => ({ ok: true, events: [] }), 'test');
  session.registerSceneNode(new MockSceneNode('ore_vein_root'));
  const chairSocket = { id: 'chair_01', occupancy: 'free', occupantId: null, revision: 0 };
  session.interactions.reserve({ socket: chairSocket, actorId: 'hero_01', phase: 'Active' });

  assert.equal(chairSocket.occupancy, 'occupied');

  // Calling assertReleased() while session resources are active must throw SESSION_RESOURCE_LEAK
  assert.throws(
    () => session.assertReleased(),
    (err) => {
      assert.equal(err.code, 'SESSION_RESOURCE_LEAK');
      assert.equal(err.leaks.byCategory.timers, 2);
      assert.equal(err.leaks.byCategory.domListeners, 1);
      assert.equal(err.leaks.byCategory.eventSubscribers, 1);
      assert.equal(err.leaks.byCategory.commandHandlers, 1);
      assert.equal(err.leaks.byCategory.sceneNodes, 1);
      assert.equal(err.leaks.byCategory.interactions, 1);
      assert.equal(validateTextHygiene(err.message).ok, true);
      return true;
    }
  );

  // Normal teardown releases 100% of those handles and resets socket occupancy to 'free'
  const report = await session.dispose();
  assert.equal(report.leakedHandles, 0);
  assert.equal(report.cancelledInteractions, 1);
  assert.equal(chairSocket.occupancy, 'free');
  assert.equal(chairSocket.occupantId, null);
  assert.equal(domTarget.getTotalListenerCount(), 0);
  assert.equal(sceneRoot.children.length, 0);

  // Verify rogue orphaned Three.js node left in sceneRoot by a faulty world.dispose is caught!
  const leakySceneRoot = new MockSceneNode('leaky_scene');
  const rogueSession = createWorldSession({
    campaignId: 'camp_rogue_mesh',
    sceneRoot: leakySceneRoot,
    world: {
      querySupport: () => null,
      dispose() {
        // Deliberately buggy custom world that forgets to remove mining_vein_orphan from sceneRoot!
      },
    },
  });
  const orphanMiningRoot = new MockSceneNode('mining_vein_orphan');
  orphanMiningRoot.userData = { sessionId: rogueSession.id };
  leakySceneRoot.add(orphanMiningRoot);

  await assert.rejects(
    () => rogueSession.dispose(),
    (err) => {
      assert.equal(err.code, 'SESSION_RESOURCE_LEAK');
      assert.equal(err.leaks.byCategory.sceneNodes, 1);
      assert.equal(err.report.leakedHandles, 1);
      return true;
    }
  );
});

test('5. Same-seed Character A -> Return to Title -> Character B enforces 100% zero cross-session contamination', async () => {
  const sharedScene = new MockSceneNode('renderer_scene');
  const titleStageRoot = new MockSceneNode('title_diorama_root');
  sharedScene.add(titleStageRoot);

  const coordinator = createSessionTransitionCoordinator({
    sceneRoot: sharedScene,
    hydrateWorld: (session) => {
      // Mount the three historically problematic roots from Audit 3.3.2.C: pets, mining, dining
      session.registerSceneNode(new MockSceneNode('pets_root'));
      session.registerSceneNode(new MockSceneNode('mining_vein_root'));
      session.registerSceneNode(new MockSceneNode('dining_table_root'));
    },
  });

  const SHARED_SEED = 'CINDER-7042-GORGE';

  // 1. Start Character A
  const startA = await coordinator.startNewCampaign({
    draftId: 'draft_char_a',
    seed: SHARED_SEED,
    generatorVersion: 1,
    regionId: 'region_ash_gorge',
    character: makeCharacterRecord({
      id: 'char_a',
      name: 'Lyra',
      originId: 'origin_border_hunter',
      goldGp: 50,
    }),
  });
  assert.equal(startA.ok, true);
  const sessionA = startA.session;
  assert.equal(sharedScene.children.length, 4); // 1 title + 3 session roots

  // Mutate every domain slice heavily in Character A's session
  sessionA.domainState.unlockWardrobeItem('garment_cinder_royal_coat');
  sessionA.domainState.equipWardrobeSlot('upper_outfit', 'garment_cinder_royal_coat');
  sessionA.domainState.setWardrobeDye('upper_outfit', '#8b1e1e', '#d4af37');
  sessionA.domainState.setGoldGp(9850);
  sessionA.domainState.setQuestState('quest_cinder_gate', 'completed', { outcome: 'sealed' });
  sessionA.domainState.setQuestFlag('met_archmage', true);
  sessionA.domainState.recordNpcMutation('npc_blacksmith_halvar', {
    disposition: 'hostile',
    affinityCipher: 'ENC_BLOB_CHAR_A',
    shopGoldDelta: -400,
  });
  sessionA.domainState.recordWorldDelta('vein_gorge_iron_01', { depleted: true, remainingOre: 0 });

  assert.equal(sessionA.actors.getPlayerRecord().goldGp, 9850);

  // 2. Return to Title Screen
  const toTitle = await coordinator.returnToTitle();
  assert.equal(toTitle.ok, true);
  assert.equal(coordinator.activeSession, null);
  assert.equal(coordinator.isAtTitleScreen, true);
  assert.equal(sessionA.state, 'DISPOSED');
  // Pets, mining, and dining roots are 100% detached and disposed; only titleStageRoot remains!
  assert.equal(sharedScene.children.length, 1);
  assert.equal(sharedScene.children[0], titleStageRoot);

  // 3. Create Character B using the EXACT SAME WORLD SEED
  const startB = await coordinator.startNewCampaign({
    draftId: 'draft_char_b',
    seed: SHARED_SEED,
    generatorVersion: 1,
    regionId: 'region_ash_gorge',
    character: makeCharacterRecord({
      id: 'char_b',
      name: 'Garrick',
      classId: 'class_fighter',
      originId: 'origin_border_hunter',
      goldGp: 15,
    }),
  });
  assert.equal(startB.ok, true);
  const sessionB = startB.session;

  assert.notEqual(sessionB.id, sessionA.id);
  assert.notEqual(sessionB.campaignId, sessionA.campaignId);
  assert.equal(sessionB.worldSeed, SHARED_SEED);

  // Assert 100% zero contamination across wardrobe, goldGp, quests, NPCs, and worldDeltas!
  assert.deepEqual(sessionB.domainState.wardrobe.unlockedItems, []);
  assert.equal(sessionB.domainState.wardrobe.equippedFashion.upper_outfit, null);
  assert.deepEqual(sessionB.domainState.wardrobe.dyes, {});
  assert.equal(sessionB.domainState.goldGp, 15);
  assert.equal(sessionB.actors.getPlayerRecord().goldGp, 15);
  assert.equal(sessionB.actors.getPlayerRecord().name, 'Garrick');
  assert.deepEqual(sessionB.domainState.quests, {
    active: {},
    completed: [],
    failed: [],
    flags: {},
  });
  assert.equal(sessionB.domainState.getNpcMutation('npc_blacksmith_halvar'), null);
  assert.deepEqual(sessionB.domainState.npcMutations, {});
  assert.equal(sessionB.domainState.getWorldDelta('vein_gorge_iron_01'), undefined);
  assert.deepEqual(sessionB.domainState.worldDeltas, {});

  // Peak concurrent GPU worlds must never exceed 1
  assert.equal(coordinator.peakConcurrentGpuWorlds, 1);

  await coordinator.dispose();
});

test('6. Stress test: 50x Title <-> Game round-trips and 100x consecutive save reloads produce zero handle/listener/resource growth', async () => {
  const windowTarget = new MockEventTarget();
  const sharedScene = new MockSceneNode('global_scene');
  const titleBackdrop = new MockSceneNode('title_backdrop');
  sharedScene.add(titleBackdrop);

  const appResources = createResourceScope('app_global_cache');
  let sharedSkyDisposeCount = 0;
  const sharedSkyTexture = {
    isTexture: true,
    userData: {},
    dispose() {
      sharedSkyDisposeCount += 1;
    },
  };
  const parentSkyHandle = appResources.retain(sharedSkyTexture, {
    id: 'tex_shared_sky',
    kind: 'texture',
    sharedKey: 'tex_shared_sky',
  });

  // Global permanent listener (simulating app shell) to verify baseline preservation
  const appShellListener = () => {};
  windowTarget.addEventListener('app:boot', appShellListener);
  const baselineListeners = windowTarget.getTotalListenerCount();
  assert.equal(baselineListeners, 1);

  const coordinator = createSessionTransitionCoordinator({
    parentResources: appResources,
    sceneRoot: sharedScene,
    hydrateWorld: (session) => {
      // Allocate session-private GPU resources, timers, DOM listeners, scene nodes, interactions, workers, audio, UI, and borrow shared sky texture
      session.retainShared(parentSkyHandle);
      session.resources.trackGeometry({
        isBufferGeometry: true,
        dispose() {},
      });
      session.resources.trackTexture({
        isTexture: true,
        dispose() {},
      });
      session.registerTimer(() => {}, 60_000);
      session.registerInterval(() => {}, 1_000);
      session.registerDomListener(windowTarget, 'keydown', () => {});
      session.registerDomListener(windowTarget, 'pointermove', () => {});
      session.registerDomListener(windowTarget, 'resize', () => {});
      session.events.subscribe('combat:turn', () => {}, 'hud');
      session.commands.registerHandler('PING_CMD', () => ({ ok: true, events: [] }), 'sys');
      session.scheduler.registerTick('sim_tick', () => {});
      session.workers.registerWorker({ terminate() {} });
      session.audio.registerSource({ stop() {}, disconnect() {} });
      session.ui.registerModal({ close() {} });
      session.interactions.reserve({
        socket: { id: 'bench_01', occupancy: 'free', occupantId: null, revision: 0 },
        actorId: 'hero_01',
      });
      session.registerSceneNode(new MockSceneNode('chunk_0_0'));
      session.registerSceneNode(new MockSceneNode('pets_group'));
      session.registerSceneNode(new MockSceneNode('mining_group'));
    },
  });

  // Part A: 50x Title <-> Game round-trips
  for (let i = 0; i < 50; i += 1) {
    const startRes = await coordinator.startNewCampaign({
      seed: 'CINDER-7042-GORGE',
      generatorVersion: 1,
      character: makeCharacterRecord({ id: `hero_rt_${i}`, name: `Hero${i}` }),
    });
    assert.equal(startRes.ok, true);
    assert.equal(windowTarget.getTotalListenerCount(), baselineListeners + 3);
    assert.equal(sharedScene.children.length, 4);
    assert.equal(parentSkyHandle.refCount, 2);

    const exitRes = await coordinator.returnToTitle();
    assert.equal(exitRes.ok, true);
    assert.equal(exitRes.teardownReport.leakedHandles, 0);
    assert.equal(coordinator.activeSession, null);
    assert.equal(windowTarget.getTotalListenerCount(), baselineListeners);
    assert.equal(sharedScene.children.length, 1);
    assert.equal(appResources.getStats().activeChildScopes, 0);
    assert.equal(parentSkyHandle.refCount, 1);
    assert.equal(sharedSkyDisposeCount, 0);
  }

  // Part B: 100x consecutive save reloads (in-game slot reloads without visiting title screen)
  for (let i = 0; i < 100; i += 1) {
    const envelope = makeValidSaveEnvelope({
      revision: i + 1,
      character: makeCharacterRecord({
        id: 'hero_reload',
        name: 'Elena',
        goldGp: 100 + i,
      }),
    });
    const loadRes = await coordinator.loadCampaign(envelope);
    assert.equal(loadRes.ok, true);
    assert.equal(loadRes.session.domainState.goldGp, 100 + i);

    // Must remain strictly constant at 1 active session's footprint across all 100 reloads!
    assert.equal(windowTarget.getTotalListenerCount(), baselineListeners + 3);
    assert.equal(sharedScene.children.length, 4);
    assert.equal(appResources.getStats().activeChildScopes, 1);
    assert.equal(parentSkyHandle.refCount, 2);
    assert.equal(coordinator.liveGpuWorldCount, 1);
    assert.equal(coordinator.peakConcurrentGpuWorlds, 1);
  }

  // Final return to title zeroes all session footprints while keeping shared title texture alive
  const finalExit = await coordinator.returnToTitle();
  assert.equal(finalExit.ok, true);
  assert.equal(windowTarget.getTotalListenerCount(), baselineListeners);
  assert.equal(sharedScene.children.length, 1);
  assert.equal(appResources.getStats().activeChildScopes, 0);
  assert.equal(parentSkyHandle.refCount, 1);
  assert.equal(sharedSkyDisposeCount, 0);

  await coordinator.dispose();
  appResources.dispose();
  assert.equal(sharedSkyDisposeCount, 1);
});

test('7. Verify-First load protection keeps active WorldSession 100% intact on corrupted/invalid/future/bad-spawn saves', async () => {
  const windowTarget = new MockEventTarget();
  const coordinator = createSessionTransitionCoordinator({
    verifyIntegrity: (input) => {
      if (typeof input === 'object' && input?.checksum === 'deadbeefdeadbeef') {
        return { validJson: true, checksumVerified: false, tamperDetected: true, crc32Verified: true };
      }
      return { validJson: true, checksumVerified: true, tamperDetected: false, crc32Verified: true };
    },
  });

  const initialRes = await coordinator.startNewCampaign({
    seed: 'CINDER-SAFE-ACTIVE',
    generatorVersion: 1,
    character: makeCharacterRecord({ id: 'hero_active', name: 'Valeria', goldGp: 777 }),
  });
  assert.equal(initialRes.ok, true);
  const activeSession = initialRes.session;

  activeSession.registerDomListener(windowTarget, 'keydown', () => {});
  activeSession.domainState.unlockWardrobeItem('garment_hunter_cloak');
  activeSession.clock.advanceBy(600, 'exploration');
  const clockBefore = activeSession.clock.getTotalGameSeconds();

  // Failure Case 1: Corrupted JSON string
  const failJson = await coordinator.loadCampaign('{ invalid_json: true ');
  assert.equal(failJson.ok, false);
  assert.equal(failJson.code, 'CORRUPTED_JSON');

  // Failure Case 2: Checksum mismatch / tamper detected
  const failChecksum = await coordinator.loadCampaign(
    makeValidSaveEnvelope({ checksum: 'deadbeefdeadbeef' })
  );
  assert.equal(failChecksum.ok, false);
  assert.equal(failChecksum.code, 'CHECKSUM_MISMATCH');

  // Failure Case 3: Future unrecognized schemaVersion (read-only protection)
  const failFuture = await coordinator.loadCampaign(
    makeValidSaveEnvelope({ schemaVersion: 99 })
  );
  assert.equal(failFuture.ok, false);
  assert.equal(failFuture.code, 'FUTURE_SCHEMA_VERSION');

  // Failure Case 4: Forbidden parallel currency field (`gold` instead of `goldGp`)
  const badChar = makeCharacterRecord();
  badChar.gold = 999;
  const failSchema = await coordinator.loadCampaign(
    makeValidSaveEnvelope({ character: badChar })
  );
  assert.equal(failSchema.ok, false);
  assert.equal(failSchema.code, 'VALIDATION_FAILED');

  // Failure Case 5: Runtime Three.js mesh leak inside SaveEnvelope
  const leakyEnvelope = makeValidSaveEnvelope({
    extensions: { leakedMesh: { isMesh: true } },
  });
  const failRuntimeLeak = await coordinator.loadCampaign(leakyEnvelope);
  assert.equal(failRuntimeLeak.ok, false);
  assert.equal(failRuntimeLeak.code, 'VALIDATION_FAILED');

  // Failure Case 6: Out-of-bounds spawnWorldPos (below vertical world floor)
  const failSpawn = await coordinator.loadCampaign(
    makeValidSaveEnvelope({
      character: makeCharacterRecord({
        spawnWorldPos: { x: 10, y: -50_000, z: 10 },
      }),
    })
  );
  assert.equal(failSpawn.ok, false);
  assert.equal(failSpawn.code, 'INVALID_SPAWN_POINT');

  // Failure Case 7: Invalid startNewCampaign draft while activeSession is running
  const failNewDraft = await coordinator.startNewCampaign({
    seed: '',
    character: null,
  });
  assert.equal(failNewDraft.ok, false);
  assert.equal(failNewDraft.code, 'VALIDATION_FAILED');

  // Verify original activeSession is 100% untouched, ACTIVE, unfrozen, and advancing normally!
  assert.equal(coordinator.activeSession, activeSession);
  assert.equal(activeSession.state, 'ACTIVE');
  assert.equal(activeSession.abortController.signal.aborted, false);
  assert.equal(activeSession.clock.isPaused(), false);
  assert.equal(activeSession.domainState.goldGp, 777);
  assert.equal(activeSession.domainState.hasWardrobeItem('garment_hunter_cloak'), true);
  assert.equal(windowTarget.getTotalListenerCount(), 1);

  const tickInterval = activeSession.clock.tick(1.0);
  assert.ok(tickInterval);
  assert.equal(activeSession.clock.getTotalGameSeconds(), clockBefore + 60);

  // Rapid double-click deduplication on startNewCampaign with identical draftId
  await coordinator.returnToTitle();
  const validDraft = {
    draftId: 'rapid_click_draft_01',
    seed: 'CINDER-RAPID-01',
    generatorVersion: 1,
    character: makeCharacterRecord({ id: 'hero_rapid', name: 'Rowan' }),
  };
  const [click1, click2] = await Promise.all([
    coordinator.startNewCampaign(validDraft),
    coordinator.startNewCampaign(validDraft),
  ]);
  assert.equal(click1.ok, true);
  assert.equal(click1.session, click2.session);

  await coordinator.dispose();
});

test('8. Parent shared ResourceScope reference counting protects shared assets across asymmetric session lifetimes', async () => {
  const parentScope = createResourceScope('parent_shared_assets');
  let atlasDisposals = 0;
  const sharedIconAtlas = {
    isTexture: true,
    userData: {},
    dispose() {
      atlasDisposals += 1;
    },
  };

  // Title stage acquires initial reference (refCount = 1)
  const titleHandle = parentScope.retain(sharedIconAtlas, {
    id: 'atlas_icons_page0',
    kind: 'texture',
    sharedKey: 'atlas_icons_page0',
  });
  assert.equal(titleHandle.refCount, 1);

  const session1 = createWorldSession({
    campaignId: 'camp_ref_1',
    parentResources: parentScope,
    autoActivate: true,
  });

  // Session 1 borrows via raw resource & sharedKey against parentResources (refCount -> 2)
  const lease1 = session1.retainShared(sharedIconAtlas, {
    kind: 'texture',
    sharedKey: 'atlas_icons_page0',
  });
  assert.equal(titleHandle.refCount, 2);
  assert.equal(lease1.parentRefCount, 2);

  // Disposing Session 1 drops refCount back to 1 without disposing sharedIconAtlas
  await session1.dispose();
  assert.equal(titleHandle.refCount, 1);
  assert.equal(titleHandle.disposed, false);
  assert.equal(atlasDisposals, 0);

  // Session 2 borrows via parent ResourceHandle (refCount -> 2)
  const session2 = createWorldSession({
    campaignId: 'camp_ref_2',
    parentResources: parentScope,
    autoActivate: true,
  });
  session2.retainShared(titleHandle);
  assert.equal(titleHandle.refCount, 2);

  // Title stage releases its own base reference while Session 2 is still running (refCount -> 1)
  titleHandle.release();
  assert.equal(titleHandle.refCount, 1);
  assert.equal(atlasDisposals, 0);

  // Finally Session 2 disposes -> refCount hits 0 -> sharedIconAtlas is disposed exactly once!
  await session2.dispose();
  assert.equal(titleHandle.refCount, 0);
  assert.equal(titleHandle.disposed, true);
  assert.equal(atlasDisposals, 1);

  parentScope.dispose();
  assert.equal(atlasDisposals, 1);
});

test('9. Subsystem disposal exception isolation, natural timer auto-release, freeze suppression, and hydration rollback', async () => {
  // Part A: Natural timeout firing auto-unregisters from timer & resource counts; freeze suppresses intervals & scheduler
  const session = createWorldSession({
    campaignId: 'camp_timers_freeze',
    autoActivate: true,
  });

  let timerFired = 0;
  session.registerTimer(() => {
    timerFired += 1;
  }, 10);
  assert.equal(session.getActiveTimerCount(), 1);
  await delay(25);
  assert.equal(timerFired, 1);
  assert.equal(session.getActiveTimerCount(), 0);
  assert.equal(session.resources.getStats().activeHandles, 0);

  let intervalTicks = 0;
  let schedulerTicks = 0;
  session.registerInterval(() => {
    intervalTicks += 1;
  }, 10);
  session.scheduler.registerTick('sim', () => {
    schedulerTicks += 1;
  });

  assert.equal(session.scheduler.tick(0.016), 1);
  assert.equal(schedulerTicks, 1);

  session.freeze();
  const frozenBefore = intervalTicks;
  await delay(30);
  assert.equal(intervalTicks, frozenBefore);
  assert.equal(session.scheduler.tick(0.016), 0);
  assert.equal(schedulerTicks, 1);
  await session.dispose();

  // Part B: Subsystem error at Step 8 (workers.dispose) does NOT skip Steps 9..15
  const loggedStepErrors = [];
  const resilientSession = createWorldSession({
    campaignId: 'camp_error_isolation',
    autoActivate: true,
    workers: {
      _count: 1,
      getActiveCount() {
        return this._count;
      },
      dispose() {
        this._count = 0;
        throw new Error('Synthetic worker termination fault');
      },
    },
  });
  let audioDisposed = false;
  const origAudioDispose = resilientSession.audio.dispose.bind(resilientSession.audio);
  resilientSession.audio.dispose = () => {
    audioDisposed = true;
    return origAudioDispose();
  };

  const errReport = await teardownWorldSession(resilientSession, {
    onError: (err, ctx) => loggedStepErrors.push(ctx.step),
  });
  assert.equal(audioDisposed, true);
  assert.equal(errReport.leakedHandles, 0);
  assert.deepEqual(loggedStepErrors, ['workers.dispose']);
  assert.equal(errReport.stepErrors.length, 1);
  assert.equal(errReport.stepErrors[0].step, 'workers.dispose');

  // Part C: Hydration failure rollback cleans up partially mounted resources and leaves 0 live GPU worlds
  const domTarget = new MockEventTarget();
  const sceneRoot = new MockSceneNode('hydration_rollback_scene');
  const failingCoordinator = createSessionTransitionCoordinator({
    sceneRoot,
    hydrateWorld: (newSess) => {
      newSess.registerDomListener(domTarget, 'keydown', () => {});
      newSess.registerSceneNode(new MockSceneNode('partial_terrain_chunk'));
      throw new Error('GPU shader compilation failed');
    },
  });

  const failedStart = await failingCoordinator.startNewCampaign({
    seed: 'CINDER-FAIL-HYDRATE',
    generatorVersion: 1,
    character: makeCharacterRecord(),
  });
  assert.equal(failedStart.ok, false);
  assert.equal(failedStart.code, 'WORLD_HYDRATION_FAILED');
  assert.equal(failingCoordinator.activeSession, null);
  assert.equal(failingCoordinator.liveGpuWorldCount, 0);
  assert.equal(domTarget.getTotalListenerCount(), 0);
  assert.equal(sceneRoot.children.length, 0);
});

test('10. Source, test, and handoff files strictly uphold zero-emoji, zero-spaced-middle-dot hygiene, and keepNames identifiers', () => {
  const wpFiles = [
    'src/app/WorldSession.js',
    'src/app/WorldSessionTeardown.js',
    'src/app/SessionTransitionCoordinator.js',
    'tests/wp/WP-02-06/world-session-teardown.test.js',
    'docs/engineering/handoffs/WP-02-06.md',
  ];

  for (const relPath of wpFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      if (relPath.endsWith('.md')) continue;
      assert.fail(`Expected WP-02-06 file missing: ${relPath}`);
    }
    const content = fs.readFileSync(absPath, 'utf8');
    const hygiene = validateTextHygiene(content, relPath);
    assert.deepEqual(
      hygiene,
      { ok: true, errors: [] },
      `Text hygiene violation in ${relPath}: ${JSON.stringify(hygiene.errors)}`
    );
  }

  // Verify named class & function identifiers preserved for esbuild keepNames: true
  assert.equal(WorldSession.name, 'WorldSession');
  assert.equal(SessionTransitionCoordinator.name, 'SessionTransitionCoordinator');
  assert.equal(teardownWorldSession.name, 'teardownWorldSession');
  assert.equal(validateSaveEnvelope(makeValidSaveEnvelope()).ok, true);
});
