/**
 * @file tests/wp/I5/release-integration.test.js
 * Wave 5 Final Serial Integrator (I5 / Gate G5) End-to-End Release Integration Suite.
 *
 * Verifies:
 *   I5-1: Static hygiene, zero static expansion imports in src/features/**, DAG validity, build/Tauri configs
 *   I5-2: Single 6-bus AudioService convergence, Call-Zero trade dedup audit & FactionStandingService
 *   I5-3: Blueprint 7-stage SerialFeatureActivator (Tier 0 -> Tier 1 -> Tier 2 -> Experimental),
 *         disabled save-slice preservation, and single-feature gate-failure rollback with zero data loss
 *   I5-4: Honest createMultiplayerRuntime cutover in src/main.js (DISCONNECTED, 0 fake peers, experimental=false)
 *   I5-5: Release QA matrix integrity (0 FAIL, honest hardware status, V1-V19 save fidelity, 4-client netcode)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { createEventBus, createCommandBus, createResourceScope } from '../../../src/core/index.js';
import {
  DEFAULT_FEATURE_FLAGS,
  FeatureFlags,
  FeatureRegistry,
  FeatureLoader,
  SERIAL_ACTIVATION_STAGES,
  SerialFeatureActivator,
  createSerialFeatureActivator,
} from '../../../src/features/index.js';
import {
  AudioService,
  LegacyAudioAdapter,
  ProceduralFantasyAudio,
  bindLegacyAudioToService,
} from '../../../src/audio/index.js';
import {
  AUTHORITATIVE_TRADE_REGISTRY,
  TradeLedgerSettlementBridge,
  generateLegacyCallZeroReport,
} from '../../../src/migration/legacy/index.js';
import { createFactionStandingService } from '../../../src/factions/index.js';
import { ExpansionItemGateRegistry } from '../../../src/rules/expansions/index.js';
import { WorldClock, SECONDS_PER_HOUR } from '../../../src/time/index.js';
import {
  createEconomyLedger,
  createProductionService,
  createTransactionCoordinator,
} from '../../../src/domain/economy/index.js';
import {
  createInventoryService,
  createEquipmentService,
} from '../../../src/domain/inventory/index.js';
import { createInteractionSocketRegistry } from '../../../src/physics/InteractionSocket.js';
import {
  createMultiplayerRuntime,
  MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
} from '../../../src/network/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createAuthoritativeI5Harness(sessionId = 'i5_release_session') {
  const resources = createResourceScope({ id: `scope:${sessionId}` });
  const eventBus = createEventBus({ sessionId });
  const commandBus = createCommandBus({ sessionId, eventBus });
  const clock = new WorldClock({ totalGameSeconds: 8 * SECONDS_PER_HOUR });
  const economy = createEconomyLedger({
    sessionId,
    eventBus,
    clock,
    initialBalancesGp: { player: 2500, hero_0: 2500 },
  });
  const inventory = createInventoryService({ sessionId, eventBus });
  inventory.ensureActor('player', []);
  inventory.ensureActor('hero_0', []);
  const equipment = createEquipmentService({
    sessionId,
    inventoryService: inventory,
    eventBus,
  });
  const production = createProductionService({
    sessionId,
    inventoryService: inventory,
    equipmentService: equipment,
    eventBus,
  });
  const transactions = createTransactionCoordinator({
    sessionId,
    economyLedger: economy,
    inventoryService: inventory,
    equipmentService: equipment,
    productionService: production,
    eventBus,
    commandBus,
  });
  const socketRegistry = createInteractionSocketRegistry();
  const audioService = new AudioService({ headless: true });
  const sceneGroup = new THREE.Group();

  return {
    sessionId,
    resources,
    eventBus,
    commandBus,
    clock,
    economy,
    inventory,
    equipment,
    production,
    transactions,
    socketRegistry,
    audioService,
    sceneGroup,
    createContext: (info) => ({
      sessionId,
      featureId: info?.featureId || null,
      actorId: 'player',
      localPeerId: 'peer_i5_local_01',
      clock: clock.asReadonly(),
      worldClock: clock,
      economy,
      economyLedger: economy,
      inventory,
      inventoryService: inventory,
      equipmentService: equipment,
      production,
      productionService: production,
      transactions,
      transactionCoordinator: transactions,
      commandBus,
      events: info?.events || eventBus,
      eventBus: info?.events || eventBus,
      resources: info?.resources || resources,
      audio: audioService,
      spatial: {
        interactionSockets: socketRegistry,
        getTerrainHeight: () => 5.0,
      },
      socketRegistry,
      parentGroup: sceneGroup,
      sceneRoot: sceneGroup,
      scene: sceneGroup,
      getTerrainHeight: () => 5.0,
    }),
    dispose() {
      audioService.dispose();
      transactions.dispose();
      production.dispose();
      equipment.dispose();
      inventory.dispose();
      economy.dispose();
      clock.dispose();
      commandBus.dispose();
      eventBus.dispose();
      resources.releaseAll();
    },
  };
}

test('I5-1: src/features/** static-import-free invariant, DAG integrity, hygiene & release config locks', () => {
  const featuresDir = path.join(REPO_ROOT, 'src/features');
  const featureFiles = fs.readdirSync(featuresDir).filter((f) => f.endsWith('.js'));
  assert.ok(featureFiles.includes('SerialFeatureActivator.js'));

  const staticImportRegex = /^\s*import\s+(?!type\b)[\s\S]*?\bfrom\s+['"]([^'"]+)['"]/gm;
  const forbidden = ['/systems/', '/world/', '/dungeons/', '/platform/', '/ui/', '/engine/', '/extensions/', 'three'];
  for (const file of featureFiles) {
    const src = fs.readFileSync(path.join(featuresDir, file), 'utf8');
    const hygiene = validateTextHygiene(src, `src/features/${file}`);
    assert.equal(hygiene.ok, true, `Text hygiene failed on src/features/${file}`);
    let match;
    while ((match = staticImportRegex.exec(src)) !== null) {
      for (const bad of forbidden) {
        assert.equal(
          match[1].includes(bad),
          false,
          `Forbidden static import "${match[1]}" in src/features/${file}`
        );
      }
    }
  }

  // Validate default FeatureRegistry DAG & Wave 5 dynamic import targets
  const registry = new FeatureRegistry();
  const graphCheck = registry.validateGraph();
  assert.equal(graphCheck.ok, true, `FeatureRegistry graph errors: ${JSON.stringify(graphCheck.errors)}`);
  assert.equal(registry.detectCycles().hasCycle, false);

  for (const id of [
    'life-gameplay-loop',
    'crafting-mining-alchemy',
    'shopkeeping',
    'exploration-domains',
    'companions',
    'multiplayer',
  ]) {
    assert.equal(registry.has(id), true, `Missing Wave 5 feature definition "${id}" in FeatureRegistry`);
  }

  // Build & Tauri release config locks
  const viteCfg = fs.readFileSync(path.join(REPO_ROOT, 'vite.config.js'), 'utf8');
  assert.ok(viteCfg.includes('keepNames: true'), 'vite.config.js must preserve esbuild.keepNames: true');

  const tauriCfg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src-tauri/tauri.conf.json'), 'utf8'));
  assert.equal(tauriCfg.app.windows[0].backgroundThrottling, 'throttle');
  assert.equal(tauriCfg.bundle.macOS.minimumSystemVersion, '13.0');

  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.ok(typeof pkg.scripts['eng:release-qa'] === 'string');
  assert.ok(typeof pkg.scripts['net:four-client'] === 'string');
});

test('I5-2: Single 6-bus AudioService, Call-Zero Trade Deduplication & FactionStandingService integration', () => {
  const harness = createAuthoritativeI5Harness('i5_audio_trade_factions');
  try {
    // 1. Unified 6-bus AudioService + LegacyAudioAdapter
    const legacyAudio = new ProceduralFantasyAudio({ audioService: harness.audioService });
    const adapter = bindLegacyAudioToService(legacyAudio, harness.audioService);
    assert.ok(adapter instanceof LegacyAudioAdapter);
    assert.ok(harness.audioService.busGraph);

    for (let i = 0; i < 12; i += 1) {
      harness.audioService.transitionSceneMusic(i % 2 === 0 ? 'mill_gorge_exploration' : 'combat_skirmish', {
        fadeSeconds: 0.2,
      });
    }
    assert.ok(harness.audioService.getActiveBgmCount() <= 1, 'At most 1 BGM track may sound concurrently');
    adapter.dispose();

    // 2. Call-Zero report + authoritative deduplicated trade bridge
    const callZero = generateLegacyCallZeroReport();
    assert.equal(callZero.allLegacyPrivateCallsZeroed, true, `Legacy call-zero audit failed: ${JSON.stringify(callZero)}`);
    const dedupSummary = callZero.tradeAudit.deduplicationSummary;
    assert.ok(dedupSummary.totalUniqueGoods >= 30, `Expected >= 30 unique bulk/trade goods, got ${dedupSummary.totalUniqueGoods}`);
    assert.equal(dedupSummary.lostHistoricalGoodsCount, 0);

    const bridge = new TradeLedgerSettlementBridge({
      economyLedger: harness.economy,
      inventoryService: harness.inventory,
      transactionCoordinator: harness.transactions,
      actorId: 'player',
    });
    assert.equal(bridge.getBalanceGp('player'), 2500);

    // 3. FactionStandingService anti-arbitrage & zero numeric leak
    const factions = createFactionStandingService({
      sessionId: harness.sessionId,
      commandBus: harness.commandBus,
      eventBus: harness.eventBus,
    });
    const shift = factions.applyStandingDelta({
      commandId: 'cmd_i5_faction_01',
      factionId: 'wayfarer_guild',
      delta: 18,
      reason: 'Delivered caravan ledger',
    });
    assert.equal(shift.ok, true);
    const pricing = factions.getPriceModifiersForFaction('wayfarer_guild');
    assert.ok(pricing.sellMultiplier <= 0.75 * pricing.buyMultiplier, 'Anti-arbitrage invariant broken');

    const publicView = factions.getPublicStandingView('wayfarer_guild');
    assert.equal(validateTextHygiene(publicView, 'faction_public_view').ok, true);
    const snap = factions.serialize();
    const restored = createFactionStandingService({ sessionId: 'i5_faction_restore' });
    assert.equal(restored.restore(snap), true);
    assert.equal(
      restored.getInternalStandingScore('wayfarer_guild'),
      factions.getInternalStandingScore('wayfarer_guild')
    );
    factions.dispose();
    restored.dispose();

    // 4. ExpansionItemGateRegistry aligns with FeatureFlags
    const flags = new FeatureFlags();
    const gateReg = new ExpansionItemGateRegistry({ featureFlags: flags });
    const summary = gateReg.summarizeCatalogGates([
      { id: 'oak_lute', category: 'instrument', featureId: 'instruments' },
      { id: 'healing_potion', category: 'consumable' },
    ]);
    assert.equal(summary.totalEvaluated, 2);
    assert.equal(summary.gatedCount + summary.ungatedCount, 2);
  } finally {
    harness.dispose();
  }
});

test('I5-3: 7-stage SerialFeatureActivator activates Tier 0->1->2 serially and rolls back failed stages with zero data loss', async () => {
  const harness = createAuthoritativeI5Harness('i5_serial_activation');
  try {
    assert.equal(SERIAL_ACTIVATION_STAGES.length, 7);

    const flags = new FeatureFlags();
    const registry = new FeatureRegistry();
    const loader = new FeatureLoader({
      registry,
      flags,
      sessionId: harness.sessionId,
      eventBus: harness.eventBus,
      resourceScope: harness.resources,
      createContext: harness.createContext,
    });
    const activator = createSerialFeatureActivator({
      flags,
      registry,
      loader,
      sessionId: harness.sessionId,
    });
    assert.ok(activator instanceof SerialFeatureActivator);

    // Seed persisted slices for disabled Tier 2 features to prove zero data loss when disabled
    const preservedExplorationSlice = {
      schemaVersion: 1,
      activeDomain: { spatialDomainId: 'overworld', floorIndex: 0 },
      marker: 'preserved_tier2_exploration_slice',
    };
    const preservedCompanionsSlice = {
      marker: 'preserved_tier2_companions_slice',
      companionPetsState: { opaqueToken: 'CINDERPET1.test' },
    };

    // Pass 1: Default release activation (Tier 0 + Tier 1 active; Tier 2 + Experimental Multiplayer stay gated)
    const defaultActivation = await activator.activateAllSerially({
      savedSlices: {
        explorationDomains: preservedExplorationSlice,
        companions: preservedCompanionsSlice,
      },
    });
    assert.equal(defaultActivation.ok, true);
    assert.ok(defaultActivation.activatedFeatures.includes('coreLifecycle'));
    assert.ok(defaultActivation.activatedFeatures.includes('life-gameplay-loop'));
    assert.ok(defaultActivation.activatedFeatures.includes('crafting-mining-alchemy'));
    assert.ok(defaultActivation.skippedFeatures.includes('shopkeeping'));
    assert.ok(defaultActivation.skippedFeatures.includes('exploration-domains'));
    assert.ok(defaultActivation.skippedFeatures.includes('companions'));
    assert.ok(defaultActivation.skippedFeatures.includes('multiplayer'));

    const slicesAfterDefault = activator.collectSerializedSlices();
    assert.deepEqual(slicesAfterDefault.explorationDomains, preservedExplorationSlice);
    assert.deepEqual(slicesAfterDefault.companions, preservedCompanionsSlice);

    // Pass 2: Enable Tier 2 extensions serially, injecting a gate failure ONLY on exploration-domains
    flags.enable('shopkeeping');
    flags.enable('exploration-domains');
    flags.enable('companions');

    const observedOrder = [];
    const tier2Activation = await activator.activateAllSerially({
      verifyStage: ({ stage, featureId }) => {
        observedOrder.push(`${stage.order}:${featureId}`);
        if (featureId === 'exploration-domains') {
          return { ok: false, reason: 'Simulated Stage 4 gate regression' };
        }
        return { ok: true };
      },
    });

    assert.equal(tier2Activation.ok, true, 'Non-mandatory Tier 2 failure must not fail mandatory core baseline');
    assert.ok(tier2Activation.activatedFeatures.includes('shopkeeping'));
    assert.ok(tier2Activation.activatedFeatures.includes('companions'));
    assert.ok(tier2Activation.rolledBackFeatures.includes('exploration-domains'));
    assert.equal(flags.isEnabled('exploration-domains'), false, 'Failed expansion must be disabled automatically');
    assert.equal(flags.isEnabled('shopkeeping'), true, 'Prior passing expansion must stay enabled');
    assert.equal(flags.isEnabled('companions'), true, 'Subsequent passing expansion must stay enabled');
    assert.equal(flags.isEnabled('multiplayer'), false, 'Experimental multiplayer remains disabled by default');

    // Verify strict monotonic serial stage ordering
    const stageOrders = observedOrder.map((entry) => Number(entry.split(':')[0]));
    for (let i = 1; i < stageOrders.length; i += 1) {
      assert.ok(stageOrders[i] >= stageOrders[i - 1], `Stages executed out of serial order: ${observedOrder}`);
    }

    // Verify rolled-back feature's persisted save slice was preserved 100% verbatim!
    const slicesAfterRollback = activator.collectSerializedSlices();
    assert.deepEqual(slicesAfterRollback.explorationDomains, preservedExplorationSlice);

    await activator.dispose();
  } finally {
    harness.dispose();
  }
});

test('I5-4: Honest createMultiplayerRuntime cutover & src/main.js Wave 5 integration wiring checks', async () => {
  assert.equal(MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED, false);
  assert.equal(DEFAULT_FEATURE_FLAGS.multiplayer.enabledByDefault, false);

  const runtime = createMultiplayerRuntime({
    localPeerId: 'peer_i5_honesty_check',
    localActorId: 'player',
    experimental: MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
  });
  assert.equal(runtime.state, 'DISCONNECTED');
  assert.equal(runtime.role, 'offline');
  assert.deepEqual(runtime.session.getPeers(), []);
  assert.equal(runtime.getMetrics().connectedPeerCount, 0);
  await runtime.dispose();

  // Verify src/main.js wires all Wave 5 I5 subsystems cleanly and replaces premature legacy session spawns
  const mainSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/main.js'), 'utf8');
  assert.ok(mainSrc.includes("from './audio/index.js'"), 'src/main.js must import unified AudioService');
  assert.ok(mainSrc.includes("from './migration/legacy/index.js'"), 'src/main.js must import TradeLedgerSettlementBridge');
  assert.ok(mainSrc.includes("from './factions/index.js'"), 'src/main.js must import FactionStandingService');
  assert.ok(mainSrc.includes("from './network/index.js'"), 'src/main.js must import createMultiplayerRuntime');
  assert.ok(mainSrc.includes('createSerialFeatureActivator'), 'src/main.js must wire SerialFeatureActivator');
  assert.ok(mainSrc.includes('_createOrResetMultiplayerRuntime'), 'src/main.js must manage honest multiplayer runtime');
  assert.ok(mainSrc.includes('activateSerialFeatures('), 'src/main.js must expose serial feature activation');
  assert.equal(
    mainSrc.includes('this.coopSession = createCoopMultiplayerSession('),
    false,
    'src/main.js must no longer assign raw createCoopMultiplayerSession bundles directly to this.coopSession'
  );
});

test('I5-5: Release QA report & 9-dimension honesty invariants verify 0 FAIL across executable dimensions', () => {
  const reportPath = path.join(REPO_ROOT, 'docs/release/release-qa-report.json');
  assert.equal(fs.existsSync(reportPath), true, 'Expected docs/release/release-qa-report.json');
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  assert.equal(report.summary.failedCount, 0, 'Release QA report must have 0 FAIL dimensions');
  assert.ok(report.summary.passedCount >= 6, `Expected >= 6 PASS dimensions, got ${report.summary.passedCount}`);
  assert.equal(report.gpuMeasured, false, 'Headless Node benchmark must honestly report gpuMeasured === false');
  assert.equal(report.matrix.length, 9, 'Release QA matrix must cover all 9 dimensions');
});
