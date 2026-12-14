/**
 * @file tests/release/release-journey.test.js
 * Core Release Candidate Journey, V1-V19 Save Migration Fidelity, and 60-Minute
 * Equivalent Mixed-Gameplay Soak Verification Suite (WP-05-09).
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CONTRACT_VERSION,
  validateCharacterRecord,
  validateSaveEnvelope,
  validateTextHygiene,
} from '../../src/contracts/validators.js';
import { CampaignDraft } from '../../src/app/CampaignDraft.js';
import { CampaignFactory } from '../../src/app/CampaignFactory.js';
import { runSaveMigrationMatrixAudit } from '../../scripts/release/SaveMigrationMatrixAuditor.mjs';
import { runLongRunSoakSimulation } from '../../scripts/release/LongRunSoakHarness.mjs';

test('Release Journey 1: V1-V19 historical save corpus migrates losslessly to V20 SaveEnvelope and rejects corrupted/future saves read-only', async () => {
  const audit = await runSaveMigrationMatrixAudit();

  assert.equal(audit.ok, true, JSON.stringify(audit.failures));
  assert.equal(audit.totalPositiveSamples, 10);
  assert.equal(audit.passedPositiveSamples, 10);
  assert.equal(audit.totalNegativeSamples, 4);
  assert.equal(audit.passedNegativeSamples, 4);
  assert.equal(audit.zeroGoldAndEmptyInventoryVerified, true);
  assert.equal(audit.conflictBackupVerified, true);
  assert.equal(audit.futureVersionReadOnlyRejectionVerified, true);

  const zeroSample = audit.positiveReports.find(
    (r) => r.sampleId === 'v19_legitimate_zero_and_empty_state'
  );
  assert.ok(zeroSample);
  assert.equal(zeroSample.actual.goldGp, 0);
  assert.equal(zeroSample.actual.inventoryCount, 0);
  assert.equal(zeroSample.actual.restoredHeroHp, 0);
});

test('Release Journey 2: 60-minute equivalent mixed-gameplay soak completes with zero handle/listener leaks and valid CPU P50/P95/P99 percentiles', async () => {
  const soak = await runLongRunSoakSimulation({
    targetSimulatedMinutes: 60,
    cycles: 6,
    measuredFrames: 3600,
    warmupFrames: 120,
  });

  assert.equal(soak.ok, true, JSON.stringify(soak.invariantViolations));
  assert.equal(soak.contractVersion, CONTRACT_VERSION);
  assert.ok(soak.simulatedRealMinutes >= 60);
  assert.equal(soak.cyclesCompleted, 6);
  assert.equal(soak.measuredFrames, 3600);
  assert.equal(soak.titleWorldTicks, 0);

  // Every mixed-gameplay phase executed across all 6 cycles
  assert.equal(soak.journeyCounters.dialogueInteractions, 6);
  assert.equal(soak.journeyCounters.questsCompleted, 6);
  assert.equal(soak.journeyCounters.combatsResolved, 6);
  assert.equal(soak.journeyCounters.tradesExecuted, 6);
  assert.equal(soak.journeyCounters.longRestsCompleted, 6);
  assert.equal(soak.journeyCounters.saveLoadRoundTrips, 6);
  assert.equal(soak.journeyCounters.sessionsTornDown, 12);

  // Zero handle, timer, DOM listener, event subscriber, command handler, or scene node leaks
  assert.equal(soak.leakAudit.zeroLeaksVerified, true);
  assert.equal(soak.leakAudit.totalLeakedHandles, 0);
  assert.equal(soak.leakAudit.undisposedCustomResources, 0);
  for (const [category, count] of Object.entries(soak.leakAudit.byCategory)) {
    assert.equal(count, 0, `Expected 0 leaked handles in category "${category}", got ${count}`);
  }

  // Honest GPU flag & valid CPU percentiles
  assert.equal(soak.performance.gpuMeasured, false);
  assert.equal(soak.performance.gpuTimeMs, null);
  const stats = soak.performance.cpuFrameStats;
  assert.equal(stats.count, 3600);
  assert.ok(stats.p50Ms > 0 && stats.p50Ms <= stats.p95Ms);
  assert.ok(stats.p95Ms <= stats.p99Ms);
  assert.ok(stats.p95Ms <= 16.7, `CPU P95 ${stats.p95Ms}ms exceeded 16.7ms budget`);
});

test('Release Journey 3: Canonical 4-Step CampaignDraft -> CampaignFactory produces level-1 contract-valid CharacterRecord and SaveEnvelope', () => {
  const draft = new CampaignDraft({
    seed: 'CINDER-7042-GORGE',
    difficultyId: 'tactical',
  });
  draft.updateStep1RaceAndBody({
    raceId: 'elf',
    bodyBuildId: 'slender',
    heightScale: 1.05,
  });
  draft.nextStep();
  draft.updateStep3ClassAndAbilities({
    classId: 'ranger',
  });
  draft.goToStep(4);
  draft.updateStep4OriginAndIdentity({
    originId: 'origin_border_hunter',
    allegianceFactionId: 'faction_verdant_bough_pact',
    name: '林松弦',
  });

  const campaign = CampaignFactory.create(draft.getSnapshot());
  assert.equal(validateCharacterRecord(campaign.character).ok, true);
  assert.equal(validateSaveEnvelope(campaign.initialSaveEnvelope).ok, true);
  assert.equal(validateTextHygiene(campaign.initialSaveEnvelope).ok, true);
  assert.equal(campaign.character.level, 1);
  assert.equal(campaign.character.originId, 'origin_border_hunter');
});
