/**
 * @file tests/wp/WP-05-01/audio-trade-dedup.test.js
 * Comprehensive unit & integration verification suite T(05-01) for WP-05-01 (`audio-trade-dedup`):
 * 1. Single per-app AudioService & 6-channel SoundBusGraph + LegacyAudioAdapter convergence.
 * 2. 50 consecutive scene music transitions (Title -> Gorge -> Capital -> Combat -> Dungeon ->
 *    Pelagic -> Tavern) strictly enforcing <= 1 active/sounding BGM, 100% old track destruction,
 *    and 0 leaked audio nodes on dispose().
 * 3. 100% lossless RegionalEconomyAndTradeGoods & 3-module catalog deduplication + 100% export parity.
 * 4. Cross-city buy -> sell, caravan escort, and tariff settlements via EconomyLedger +
 *    InventoryService (integer cp precision, commandId idempotency, and atomic rollback).
 * 5. LegacyCallZeroReport verification & 0 Emoji / 0 spaced middle-dot hygiene gate.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SOUND_BUS_IDS,
  AudioService,
  SoundBusGraph,
  LegacyAudioAdapter,
  ProceduralAudio3D,
  ProceduralFantasyAudio,
  bindLegacyAudioToService,
} from '../../../src/audio/index.js';
import {
  EconomyLedger,
  TransactionCoordinator,
  gpToCp,
} from '../../../src/domain/economy/index.js';
import { InventoryService } from '../../../src/domain/inventory/index.js';
import * as RTC from '../../../src/systems/RegionalTradeAndCaravans.js';
import * as SCT from '../../../src/systems/SwordCoastTradeAndCaravanSystem.js';
import * as RET from '../../../src/systems/RegionalEconomyAndTradeGoods.js';
import {
  AUTHORITATIVE_TRADE_REGISTRY,
  TRADE_SOURCE_MODULES,
  ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST,
  generateLegacyCallZeroReport,
  formatLegacyCallZeroReportMarkdown,
} from '../../../src/migration/legacy/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('WP-05-01.1: Single per-app AudioService, 6-channel hierarchical SoundBusGraph & legacy synth convergence', async () => {
  AudioService.clearSharedRegistry();

  const svcA = AudioService.getShared('cinder_app_1', { preferHeadless: true });
  const svcB = AudioService.getShared('cinder_app_1', { preferHeadless: true });
  assert.equal(svcA, svcB, 'Each appInstanceId must resolve to a single shared AudioService');

  const snap0 = svcA.busGraph.getSnapshot();
  assert.equal(snap0.busCount, 6);
  assert.deepEqual(svcA.busGraph.busIds, ['master', 'music', 'ambient', 'sfx', 'dialogue', 'instrument']);
  assert.equal(snap0.contextState, 'suspended');

  // Gesture unlock transitions context to running without creating a new context
  const ctxBefore = svcA.audioContext;
  assert.equal(svcA.unlockOnUserGesture(), true);
  assert.equal(svcA.audioContext, ctxBefore);
  assert.equal(svcA.audioContext.state, 'running');

  // Independent volume & mute hierarchy: master -> { music, ambient, sfx, dialogue, instrument }
  svcA.setBusVolume('master', 0.5, { immediate: true });
  svcA.setBusVolume('music', 0.8, { immediate: true });
  svcA.setBusVolume('dialogue', 1.0, { immediate: true });
  assert.equal(svcA.busGraph.getEffectiveAudibleGain('music'), 0.4);
  assert.equal(svcA.busGraph.getEffectiveAudibleGain('dialogue'), 0.5);

  svcA.setBusMuted('music', true, { immediate: true });
  assert.equal(svcA.busGraph.getEffectiveAudibleGain('music'), 0.0);
  assert.equal(svcA.busGraph.getEffectiveAudibleGain('dialogue'), 0.5);

  svcA.setBusMuted('master', true, { immediate: true });
  for (const busId of SOUND_BUS_IDS) {
    assert.equal(svcA.busGraph.getEffectiveAudibleGain(busId), 0.0);
  }
  svcA.setBusMuted('master', false, { immediate: true });
  svcA.setBusMuted('music', false, { immediate: true });
  assert.equal(svcA.busGraph.getEffectiveAudibleGain('music'), 0.4);

  // Legacy ProceduralFantasyAudio converges onto the exact same AudioContext & SoundBusGraph
  const fantasyAudio = new ProceduralFantasyAudio({ audioService: svcA });
  const adapter = bindLegacyAudioToService(fantasyAudio, svcA);
  assert.ok(adapter instanceof LegacyAudioAdapter);
  fantasyAudio.unlock();

  const audit = adapter.getAuditTelemetry();
  assert.equal(audit.sharedSameAudioContext, true);
  assert.equal(fantasyAudio.ctx, svcA.audioContext);
  assert.equal(audit.legacyPrivateScoreTimerActive, false);

  // Legacy setMusicMood forwards cleanly into AudioService.transitionSceneMusic
  fantasyAudio.setMusicMood('combat', 80);
  assert.equal(svcA.currentTrackId, 'combat');
  assert.equal(svcA.getActiveBgmCount(), 1);

  await svcA.dispose();
  assert.equal(svcA.audioContext.state, 'closed');
});

test('WP-05-01.2: 50 consecutive scene transitions strictly maintain <= 1 active BGM, 100% old track teardown & 0 leaks on dispose', async () => {
  const svc = new AudioService({
    appInstanceId: 'wp0501_bgm_stress',
    preferHeadless: true,
    autoUnlock: true,
  });

  const sceneCycle = ['title', 'gorge', 'capital', 'combat', 'dungeon', 'pelagic', 'tavern'];

  // Phase A: 50 scene transitions with varied rapid & mid-fade intervals (0ms, 25ms, 90ms, 180ms)
  for (let i = 0; i < 50; i += 1) {
    const nextScene = sceneCycle[i % sceneCycle.length];
    const fadeMs = 120;
    const res = svc.transitionSceneMusic(nextScene, fadeMs);
    assert.equal(res.ok, true);

    // At the exact moment of transition: active BGM <= 1 AND sounding BGM <= 1
    assert.ok(
      svc.getActiveBgmCount() <= 1,
      `Step ${i} (${nextScene}): activeBgmCount=${svc.getActiveBgmCount()} exceeded 1`
    );
    assert.ok(
      svc.getSoundingBgmTrackCount() <= 1,
      `Step ${i} (${nextScene}): soundingBgmTrackCount=${svc.getSoundingBgmTrackCount()} exceeded 1`
    );
    assert.ok(
      svc.getRetiringBgmCount() <= 1,
      `Step ${i} (${nextScene}): retiringBgmCount=${svc.getRetiringBgmCount()} accumulated > 1`
    );

    // Advance simulated clock by alternating sub-fade and full-fade durations
    const stepAdvanceMs = (i % 4) * 45; // 0ms, 45ms (mid-fade), 90ms (post-split), 135ms (post-fade)
    if (stepAdvanceMs > 0) {
      svc.advanceTimeMs(stepAdvanceMs);
      assert.ok(
        svc.getActiveBgmCount() <= 1,
        `Step ${i} post-advance: activeBgmCount=${svc.getActiveBgmCount()} exceeded 1`
      );
      assert.ok(
        svc.getSoundingBgmTrackCount() <= 1,
        `Step ${i} post-advance: soundingBgmTrackCount=${svc.getSoundingBgmTrackCount()} exceeded 1`
      );
    }
  }

  // Advance past the 50th transition's fade duration so all retiring fades complete
  svc.advanceTimeMs(250);

  const postFadeStats = svc.getStats();
  assert.equal(postFadeStats.totalTransitions, 50);
  assert.equal(postFadeStats.activeBgmCount, 1);
  assert.equal(postFadeStats.soundingBgmTrackCount, 1);
  assert.equal(postFadeStats.retiringBgmCount, 0, 'Retiring BGM tracks must be 0 after fade completes');
  assert.equal(
    postFadeStats.destroyedBgmTrackCount,
    49,
    'All 49 superseded BGM tracks must be 100% stopped and destroyed'
  );
  // Only the single active 50th BGM track's 3 chord oscillators remain live
  assert.equal(postFadeStats.contextStats.liveSourceNodeCount, 3);

  // Trigger SFX, Dialogue, Instrument, and Ambient loops, then verify dispose() releases 100% of nodes
  svc.playSfx('sword_clash', { frequencyHz: 620, durationMs: 90 });
  svc.playDialogueCue('merchant_greeting', { frequencyHz: 240, durationMs: 110 });
  svc.playInstrumentNote('lute_a4', { frequencyHz: 440, durationMs: 150 });
  svc.setAmbientLoop('gorge_wind', { active: true, frequencyHz: 95, gain: 0.1 });
  assert.ok(svc.audioContext.getStats().liveSourceNodeCount > 3);

  await svc.dispose();
  const disposedStats = svc.getStats();
  assert.equal(disposedStats.disposed, true);
  assert.equal(disposedStats.activeBgmCount, 0);
  assert.equal(disposedStats.soundingBgmTrackCount, 0);
  assert.equal(disposedStats.retiringBgmCount, 0);
  assert.equal(disposedStats.activeAmbientLoopCount, 0);
  assert.equal(disposedStats.activeOneShotCount, 0);
  assert.equal(disposedStats.contextStats.state, 'closed');
  assert.equal(disposedStats.contextStats.liveSourceNodeCount, 0, 'Zero leaked source nodes after dispose()');
});

test('WP-05-01.3: 100% lossless RegionalEconomyAndTradeGoods & 3-module catalog deduplication + backward export parity', () => {
  const summary = AUTHORITATIVE_TRADE_REGISTRY.getDeduplicationSummary();

  assert.equal(summary.lostHistoricalGoodsCount, 0);
  assert.equal(summary.rescuedOrphanRegionalBulkGoods, 30);
  assert.equal(summary.totalMarkets, 22); // 16 regional + 6 neutral enclave markets
  assert.equal(summary.totalCaravanEscortRoutes, 8);
  assert.equal(summary.totalSupplyChainContracts, 10);
  assert.equal(summary.totalWaystations, 8);
  assert.equal(summary.totalMerchantArchetypes, 9);
  assert.equal(summary.totalWeatherCurves, 12);
  assert.equal(summary.totalEcologyEvents, 8);

  // Verify every single item from all 3 modules exists losslessly in AUTHORITATIVE_TRADE_REGISTRY
  for (const good of ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST) {
    const regGood = AUTHORITATIVE_TRADE_REGISTRY.getGood(good.id);
    assert.ok(regGood, `Missing rescued RegionalEconomyAndTradeGoods item: ${good.id}`);
    assert.equal(regGood.baseValue, good.baseValue);
    assert.equal(regGood.nameZh, good.nameZh);
    assert.deepEqual(regGood.originMarkets, good.originMarkets);
    assert.deepEqual(regGood.highDemandMarkets, good.highDemandMarkets);
  }
  for (const comm of RTC.TRADE_COMMODITY_LIST) {
    assert.ok(AUTHORITATIVE_TRADE_REGISTRY.hasGood(comm.id), `Missing RTC commodity ${comm.id}`);
  }
  for (const spec of SCT.SIX_NEUTRAL_FACTION_SPECIALTIES_LIST) {
    assert.ok(AUTHORITATIVE_TRADE_REGISTRY.hasGood(spec.id), `Missing SCT specialty ${spec.id}`);
  }
  for (const prop of SCT.FIELD_UTILITY_AND_FACTION_PROPS_LIST) {
    assert.ok(AUTHORITATIVE_TRADE_REGISTRY.hasGood(prop.id), `Missing SCT field prop ${prop.id}`);
  }
  for (const cg of SCT.ON_SITE_COUNTER_COMMERCE_GOODS_LIST) {
    assert.ok(AUTHORITATIVE_TRADE_REGISTRY.hasGood(cg.id), `Missing SCT counter good ${cg.id}`);
  }

  // Verify RegionalTradeAndCaravans & SwordCoastTradeAndCaravanSystem now resolve all 30 rescued goods directly
  const sctInstance = new SCT.SwordCoastTradeAndCaravanSystem({ initialGold: 500 });
  for (const good of ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST) {
    const resolved = RTC.resolveTradeableItem(good.id);
    assert.ok(resolved, `resolveTradeableItem failed on rescued good ${good.id}`);
    assert.equal(resolved.id, good.id);
    const quote = sctInstance.quoteItemPrice('market_ravencrown_royal_chamber', good.id, {
      isBuying: false,
      quantity: 1,
    });
    assert.ok(quote && quote.unitPrice > 0);
  }

  // Verify original exports & anti-arbitrage auditor on RegionalEconomyAndTradeGoods remain 100% compatible
  assert.equal(typeof ProceduralAudio3D, 'function');
  assert.equal(typeof RTC.RegionalTradeAndCaravanSystem, 'function');
  assert.equal(typeof SCT.SwordCoastTradeAndCaravanSystem, 'function');
  assert.equal(typeof RET.RegionalEconomyAndTradeGoodsSystem, 'function');
  assert.equal(Object.keys(RET.NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG).length, 18);
  assert.equal(Object.keys(RET.ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG).length, 12);

  const auditGate = RET.auditEconomyZeroArbitrageAndInflation({ totalTrials: 240, seed: 20261213 });
  assert.equal(auditGate.ok, true);
  assert.equal(auditGate.arbitrageExploitCount, 0);
  assert.equal(auditGate.nanOrInfiniteCount, 0);
});

test('WP-05-01.4: Cross-city buy -> sell, caravan escort & tariff settlement via EconomyLedger + InventoryService (idempotency & rollback)', () => {
  const actorId = 'caravaneer_hero';
  const ledger = new EconomyLedger({
    sessionId: 'sess_trade_0501',
    initialBalancesGp: { [actorId]: 400 },
  });
  const inventory = new InventoryService({
    sessionId: 'sess_trade_0501',
    defaultMaxSlots: 8,
    itemCatalog: (id) => AUTHORITATIVE_TRADE_REGISTRY.getGood(id),
  });
  inventory.ensureActor(actorId, []);
  const coordinator = new TransactionCoordinator({
    economyLedger: ledger,
    inventoryService: inventory,
    sessionId: 'sess_trade_0501',
  });

  const econ = new RET.RegionalEconomyAndTradeGoodsSystem({
    actorId,
    sessionId: 'sess_trade_0501',
    economyLedger: ledger,
    inventoryService: inventory,
    transactionCoordinator: coordinator,
    season: 'winter',
  });

  assert.equal(econ.gold, 400);
  assert.equal(ledger.getBalanceCp(actorId), gpToCp(400));

  // 1. Origin Buy + Cross-Polity Tariff Deduction (`good_nomad_chile_felt_carpet` at Chile Nomad Camp)
  const buyRes1 = econ.tradeNeutralRegionalGood(
    'market_enclave_chile_nomad_camp',
    'good_nomad_chile_felt_carpet',
    2,
    {
      isSelling: false,
      commandId: 'cmd_wp0501_buy_carpet_1',
      tariffGp: 3,
    }
  );
  assert.equal(buyRes1.ok, true);
  assert.equal(buyRes1.idempotentReplay, false);
  assert.equal(inventory.getItemCount(actorId, 'good_nomad_chile_felt_carpet'), 2);

  const expectedBalanceAfterBuyGp = 400 - buyRes1.totalGold - 3;
  assert.equal(ledger.getBalanceGp(actorId), expectedBalanceAfterBuyGp);
  assert.equal(ledger.getBalanceCp(actorId), gpToCp(expectedBalanceAfterBuyGp));
  assert.equal(econ.gold, expectedBalanceAfterBuyGp);

  const entriesAfterBuy = ledger.getEntries(actorId);
  assert.equal(entriesAfterBuy.length, 2); // 1 trade_buy + 1 tax_tariff
  assert.equal(entriesAfterBuy[0].kind, 'trade_buy');
  assert.equal(entriesAfterBuy[0].deltaCp, -gpToCp(buyRes1.totalGold));
  assert.equal(entriesAfterBuy[1].kind, 'tax_tariff');
  assert.equal(entriesAfterBuy[1].deltaCp, -gpToCp(3));

  const revAfterFirstBuy = ledger.getRevision();
  const originStockAfterFirstBuy = econ.marketsState
    .get('market_enclave_chile_nomad_camp')
    .stock.get('good_nomad_chile_felt_carpet').quantity;

  // 2. Command Idempotency: replaying the same commandId 25 times settles ONCE
  for (let r = 0; r < 25; r += 1) {
    const replay = econ.tradeNeutralRegionalGood(
      'market_enclave_chile_nomad_camp',
      'good_nomad_chile_felt_carpet',
      2,
      {
        isSelling: false,
        commandId: 'cmd_wp0501_buy_carpet_1',
        tariffGp: 3,
      }
    );
    assert.equal(replay.ok, true);
    assert.equal(replay.idempotentReplay, true);
  }
  assert.equal(ledger.getRevision(), revAfterFirstBuy);
  assert.equal(ledger.getBalanceGp(actorId), expectedBalanceAfterBuyGp);
  assert.equal(inventory.getItemCount(actorId, 'good_nomad_chile_felt_carpet'), 2);
  assert.equal(
    econ.marketsState.get('market_enclave_chile_nomad_camp').stock.get('good_nomad_chile_felt_carpet').quantity,
    originStockAfterFirstBuy
  );

  // 3. Destination High-Demand Sell (`market_ravencrown_royal_chamber` in peak winter season)
  const sellRes = econ.tradeNeutralRegionalGood(
    'market_ravencrown_royal_chamber',
    'good_nomad_chile_felt_carpet',
    2,
    {
      isSelling: true,
      packBeastId: 'bactrian_pack_camel',
      commandId: 'cmd_wp0501_sell_carpet_1',
    }
  );
  assert.equal(sellRes.ok, true);
  assert.ok(sellRes.totalGold > buyRes1.totalGold, 'Cross-polity high-demand route must yield positive gross margin');
  assert.equal(inventory.getItemCount(actorId, 'good_nomad_chile_felt_carpet'), 0);

  const expectedBalanceAfterSellGp = expectedBalanceAfterBuyGp + sellRes.totalGold;
  assert.equal(ledger.getBalanceGp(actorId), expectedBalanceAfterSellGp);
  assert.equal(econ.gold, expectedBalanceAfterSellGp);

  // Idempotent sell replay
  const sellReplay = econ.tradeNeutralRegionalGood(
    'market_ravencrown_royal_chamber',
    'good_nomad_chile_felt_carpet',
    2,
    {
      isSelling: true,
      packBeastId: 'bactrian_pack_camel',
      commandId: 'cmd_wp0501_sell_carpet_1',
    }
  );
  assert.equal(sellReplay.ok, true);
  assert.equal(sellReplay.idempotentReplay, true);
  assert.equal(ledger.getBalanceGp(actorId), expectedBalanceAfterSellGp);

  // 4. Caravan Escort Deposit & Completion Payout via EconomyLedger
  const firstContract = RTC.CARAVAN_CONTRACT_LIST[0];
  econ.awardGuildPoints(1500, 'Qualify rank for caravan escort');
  const balanceBeforeEscort = ledger.getBalanceGp(actorId);
  const acceptEscort = econ.acceptCaravanContract(firstContract.id);
  assert.equal(acceptEscort.ok, true);
  assert.equal(
    ledger.getBalanceGp(actorId),
    balanceBeforeEscort - firstContract.securityDepositGold
  );

  const completeEscort = econ.completeCaravanContract(acceptEscort.instanceId, { forceArrive: true });
  assert.equal(completeEscort.ok, true);
  assert.equal(
    ledger.getBalanceGp(actorId),
    balanceBeforeEscort - firstContract.securityDepositGold + completeEscort.totalPayoutGold
  );

  // 5. Atomic Rollback A — Insufficient Funds leaves ledger, inventory, and market stock untouched
  const preFailBalanceCp = ledger.getBalanceCp(actorId);
  const preFailRev = ledger.getRevision();
  const preFailMarketStock = econ.marketsState
    .get('market_enclave_clockwork_quarry_camp')
    .stock.get('good_clockwork_mithril_gear_assembly').quantity;

  const overBudgetBuy = econ.tradeNeutralRegionalGood(
    'market_enclave_clockwork_quarry_camp',
    'good_clockwork_mithril_gear_assembly',
    12,
    {
      isSelling: false,
      commandId: 'cmd_wp0501_overbudget',
    }
  );
  assert.equal(overBudgetBuy.ok, false);
  assert.equal(overBudgetBuy.code, 'INSUFFICIENT_FUNDS');
  assert.equal(ledger.getBalanceCp(actorId), preFailBalanceCp);
  assert.equal(ledger.getRevision(), preFailRev);
  assert.equal(inventory.getItemCount(actorId, 'good_clockwork_mithril_gear_assembly'), 0);
  assert.equal(
    econ.marketsState.get('market_enclave_clockwork_quarry_camp').stock.get('good_clockwork_mithril_gear_assembly').quantity,
    preFailMarketStock
  );

  // 6. Atomic Rollback B — Cargo / Inventory Full (maxSlots = 1 already occupied) deducts ZERO gold
  inventory.configureActor(actorId, { maxSlots: 1 });
  const seedSlot = inventory.addItems(actorId, [{ itemId: 'good_nomad_dried_yak_jerky', quantity: 1 }]);
  assert.equal(seedSlot.ok, true);

  const preFullBalanceCp = ledger.getBalanceCp(actorId);
  const preFullRev = ledger.getRevision();
  const fullBagBuy = econ.tradeNeutralRegionalGood(
    'market_enclave_clockwork_quarry_camp',
    'good_clockwork_mithril_gear_assembly',
    1,
    {
      isSelling: false,
      commandId: 'cmd_wp0501_bag_full',
    }
  );
  assert.equal(fullBagBuy.ok, false);
  assert.equal(fullBagBuy.code, 'INVENTORY_FULL');
  assert.equal(ledger.getBalanceCp(actorId), preFullBalanceCp, 'Zero cp deducted when cargo is full');
  assert.equal(ledger.getRevision(), preFullRev);
  assert.equal(
    econ.marketsState.get('market_enclave_clockwork_quarry_camp').stock.get('good_clockwork_mithril_gear_assembly').quantity,
    preFailMarketStock
  );
});

test('WP-05-01.5: LegacyCallZeroReport verification & 0 Emoji / 0 spaced middle-dot hygiene gate', () => {
  const report = generateLegacyCallZeroReport();
  assert.equal(report.contractVersion, 1);
  assert.equal(report.workPackageId, 'WP-05-01');
  assert.equal(report.allLegacyPrivateCallsZeroed, true);
  assert.equal(report.audioAudit.busCount, 6);
  assert.equal(report.audioAudit.maxActiveBgmInstancesPerApp, 1);
  assert.equal(report.audioAudit.legacyUncoordinatedAudioContextCallsRemaining, 0);
  assert.equal(report.tradeAudit.legacyPrivateGoldMutationsRemaining, 0);
  assert.equal(report.tradeAudit.lostHistoricalGoodsCount, 0);

  const md = formatLegacyCallZeroReportMarkdown(report);
  assert.ok(md.includes('AudioService'));
  assert.ok(md.includes('TradeModuleDeduplicationRegistry'));
  assert.equal(validateTextHygiene(md, 'LegacyCallZeroReportMarkdown').ok, true);

  // Verify actual source code of all 3 trade modules has 0 `_standaloneGold` and 0 `.gold += / -=` mutations
  const tradeModulePaths = [
    'src/systems/RegionalTradeAndCaravans.js',
    'src/systems/SwordCoastTradeAndCaravanSystem.js',
    'src/systems/RegionalEconomyAndTradeGoods.js',
  ];
  for (const rel of tradeModulePaths) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(
      src.includes('_standaloneGold'),
      false,
      `Found residual _standaloneGold in ${rel}`
    );
    assert.equal(
      /\.gold\s*[-+]=/.test(src),
      false,
      `Found residual private .gold += / -= mutation in ${rel}`
    );
  }

  // Full text hygiene check across all WP-05-01 owned files
  const ownedFiles = [
    'src/audio/SoundBusGraph.js',
    'src/audio/AudioService.js',
    'src/audio/LegacyAudioAdapter.js',
    'src/audio/ProceduralAudio3D.js',
    'src/audio/ProceduralFantasyAudio.js',
    'src/audio/index.js',
    'src/systems/RegionalTradeAndCaravans.js',
    'src/systems/SwordCoastTradeAndCaravanSystem.js',
    'src/systems/RegionalEconomyAndTradeGoods.js',
    'src/migration/legacy/TradeModuleDeduplicationRegistry.js',
    'src/migration/legacy/LegacyCallZeroReport.js',
    'src/migration/legacy/index.js',
    'tests/wp/WP-05-01/audio-trade-dedup.test.js',
  ];
  const handoffAbs = path.join(REPO_ROOT, 'docs/engineering/handoffs/WP-05-01.md');
  if (fs.existsSync(handoffAbs)) {
    ownedFiles.push('docs/engineering/handoffs/WP-05-01.md');
  }

  for (const rel of ownedFiles) {
    const txt = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const check = validateTextHygiene(txt, rel);
    assert.equal(
      check.ok,
      true,
      `Hygiene violation in ${rel}: ${JSON.stringify(check.errors)}`
    );
  }
});
