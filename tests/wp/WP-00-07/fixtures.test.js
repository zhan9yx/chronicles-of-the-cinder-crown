/**
 * @file tests/wp/WP-00-07/fixtures.test.js
 * WP-00-07 Core Journey & Historical Regression Fixtures verification suite.
 * Run with: node --test tests/wp/WP-00-07/fixtures.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  BODY_BUILD_IDS,
  FASHION_SLOTS,
  V19_DOMAIN_KEYS,
  validateAppearanceMorph,
  validateBodyProfile,
  validateCharacterRecord,
  validateSaveEnvelope,
  validateTextHygiene,
  validateWorldClockState,
} from '../../../src/contracts/validators.js';

import {
  BODY_PROFILES_3,
  BODY_PROFILE_LIST,
  CAMPAIGN_SEEDS_10,
  CLOCK_FIXTURES,
  DEFAULT_BENCHMARK_FOCUS,
  DEFAULT_BENCHMARK_SEED,
  STARTER_CLASSES_3,
  STARTER_CLASS_LIST,
  createCharacterDraftFixture,
  createCharacterRecordFixture,
  createClockFixture,
  createCombatEncounterFixture,
  createCoreJourneyConfig,
  createInventoryFixtures,
  createNpcFixtures,
  createQuestFixtures,
} from '../../fixtures/world-fixtures.js';

import {
  BROKEN_SAVE_ENVELOPE_FIXTURES,
  CORRUPTED_JSON_FIXTURES,
  HISTORICAL_SAMPLE_REGISTRY,
  LEGACY_SAVE_FIXTURES,
  SAMPLE_ORIGIN_SYNTHETIC,
  V19_MARITIME_ISLAND_RECONCILIATION_REF,
  VALID_SAVE_ENVELOPE_FIXTURES,
  getAllSaveFixtureDescriptors,
  parseAndValidateSaveJson,
} from '../../fixtures/save-fixtures.js';

import {
  CORE_JOURNEY_CONTRACT_VERSION,
  CORE_JOURNEY_STEPS,
  REQUIRED_ADAPTER_METHODS,
  createMockCoreJourneyAdapter,
  runCoreJourney,
  validateJourneyAdapter,
} from '../../../scripts/regression/core-journey-spec.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SCREENSHOT_INDEX_PATH = path.join(REPO_ROOT, 'tests/fixtures/screenshot-index.json');
const SCREENSHOTS_DIR = path.join(REPO_ROOT, 'docs/screenshots');

/* ============================================================================
 * 1. WORLD, SEED, BODY PROFILE, CLASS, NPC, QUEST, INVENTORY & CLOCK FIXTURES
 * ========================================================================== */

test('world-fixtures: default benchmark seed and 10 deterministic campaign seeds', () => {
  assert.equal(DEFAULT_BENCHMARK_SEED, 'CINDER-7042-GORGE');
  assert.deepEqual(DEFAULT_BENCHMARK_FOCUS, { x: 0, y: 0, z: 5 });
  assert.equal(CAMPAIGN_SEEDS_10.length, 10);
  assert.equal(CAMPAIGN_SEEDS_10[0].seed, DEFAULT_BENCHMARK_SEED);

  const uniqueSeeds = new Set(CAMPAIGN_SEEDS_10.map((s) => s.seed));
  assert.equal(uniqueSeeds.size, 10, 'All 10 campaign seeds must be distinct');

  for (const [idx, entry] of CAMPAIGN_SEEDS_10.entries()) {
    assert.equal(entry.index, idx);
    assert.ok(entry.expectedRegionId.length > 0);
    assert.ok(Number.isInteger(entry.generatorVersion) && entry.generatorVersion >= 1);
    const hygiene = validateTextHygiene(entry, `seed[${idx}]`);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
  }
});

test('world-fixtures: 3 representative body profiles and 3 starter classes pass contract validators', () => {
  assert.equal(BODY_PROFILE_LIST.length, 3);
  assert.equal(STARTER_CLASS_LIST.length, 3);

  const coveredBuilds = new Set(BODY_PROFILE_LIST.map((p) => p.bodyBuildId));
  for (const buildId of BODY_BUILD_IDS) {
    assert.equal(coveredBuilds.has(buildId), true, `Missing representative bodyBuildId "${buildId}"`);
  }

  for (const prof of BODY_PROFILE_LIST) {
    const bpRes = validateBodyProfile(prof.bodyProfile, prof.profileId);
    assert.equal(bpRes.ok, true, `BodyProfile ${prof.profileId} invalid: ${JSON.stringify(bpRes.errors)}`);
    assert.equal(prof.bodyProfile.footPlaneY, 0);

    const morphRes = validateAppearanceMorph(prof.defaultAppearanceMorph, prof.profileId);
    assert.equal(morphRes.ok, true, `AppearanceMorph ${prof.profileId} invalid: ${JSON.stringify(morphRes.errors)}`);
  }

  for (const cls of STARTER_CLASS_LIST) {
    assert.equal(cls.startingLevel, 1);
    for (const [ab, score] of Object.entries(cls.abilities)) {
      assert.ok(
        Number.isInteger(score) && score >= 8 && score <= 17,
        `${cls.classId}.${ab} (${score}) must stay within bounded D&D 5e range [8, 17]`
      );
    }

    for (const prof of BODY_PROFILE_LIST) {
      const record = createCharacterRecordFixture({
        classKey: cls.classId,
        profileKey: prof.profileId,
      });
      const recRes = validateCharacterRecord(record, `${cls.classId}_${prof.profileId}`);
      assert.equal(recRes.ok, true, JSON.stringify(recRes.errors));
    }
  }
});

test('world-fixtures: NPC, quest, inventory, combat, and clock fixtures are clean and isolated clones', () => {
  for (const [presetName, clock] of Object.entries(CLOCK_FIXTURES)) {
    const res = validateWorldClockState(clock, `clock.${presetName}`);
    assert.equal(res.ok, true, JSON.stringify(res.errors));
  }

  const npcs = createNpcFixtures();
  assert.ok(npcs.length >= 4);
  for (const npc of npcs) {
    assert.equal('affinity' in npc, false, 'NPC fixture must not expose numeric affinity');
    assert.equal('favorability' in npc, false, 'NPC fixture must not expose numeric favorability');
    const hygiene = validateTextHygiene(npc, `npc.${npc.id}`);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
  }

  const quests = createQuestFixtures();
  const inv = createInventoryFixtures();
  const encounter = createCombatEncounterFixture();
  assert.equal(validateTextHygiene({ quests, inv, encounter }, 'worldFixtures').ok, true);
  assert.deepEqual(inv.empty, []);
  assert.ok(encounter.enemies.length >= 1);

  // Verify deep clone isolation
  const draftA = createCharacterDraftFixture({ classKey: 'fighter', profileKey: 'human_balanced' });
  draftA.abilities.STR = 99;
  const draftB = createCharacterDraftFixture({ classKey: 'fighter', profileKey: 'human_balanced' });
  assert.equal(draftB.abilities.STR, STARTER_CLASSES_3.fighter.abilities.STR);

  const clockA = createClockFixture('launchDawn');
  clockA.totalGameSeconds = 0;
  assert.equal(createClockFixture('launchDawn').totalGameSeconds, 28800);
});

/* ============================================================================
 * 2. SAVE FIXTURES: SYNTHETIC TAGGING REDLINE, VALID ENVELOPES & LOUD FAILURES
 * ========================================================================== */

test('save-fixtures REDLINE: every synthetic sample is explicitly tagged sampleOrigin="synthetic" and real capture gaps are never hidden', () => {
  assert.equal(HISTORICAL_SAMPLE_REGISTRY.hasRealHistoricalCaptures, false);
  assert.deepEqual(HISTORICAL_SAMPLE_REGISTRY.realCaptures, []);
  assert.deepEqual(HISTORICAL_SAMPLE_REGISTRY.missingRealCaptureVersions, [7, 10, 16, 18, 19]);

  const allDescriptors = getAllSaveFixtureDescriptors();
  assert.ok(allDescriptors.length >= 20, `Expected comprehensive fixture catalog, got ${allDescriptors.length}`);

  for (const desc of allDescriptors) {
    assert.equal(
      desc.sampleOrigin,
      SAMPLE_ORIGIN_SYNTHETIC,
      `Fixture ${desc.fixtureId} MUST be explicitly labeled sampleOrigin: 'synthetic'`
    );
  }

  // Verify legacy payloads themselves carry sampleOrigin === 'synthetic'
  for (const desc of Object.values(LEGACY_SAVE_FIXTURES)) {
    const payload = desc.createPayload();
    assert.equal(payload.sampleOrigin, SAMPLE_ORIGIN_SYNTHETIC, `${desc.fixtureId} payload missing synthetic tag`);
  }

  // Verify canonical envelopes carry extensions.sampleOrigin === 'synthetic'
  for (const desc of Object.values(VALID_SAVE_ENVELOPE_FIXTURES)) {
    const env = desc.createEnvelope();
    assert.equal(
      env.extensions.sampleOrigin,
      SAMPLE_ORIGIN_SYNTHETIC,
      `${desc.fixtureId} envelope missing extensions.sampleOrigin='synthetic'`
    );
  }
});

test('save-fixtures: synthetic legacy V7/V10/V16/V18/V19 samples accurately reproduce historical schemas and fail unmigrated validation loudly', () => {
  const legacyEntries = Object.values(LEGACY_SAVE_FIXTURES);
  const coveredVersions = new Set(legacyEntries.map((d) => d.legacySchemaVersion));
  for (const v of [7, 10, 16, 18, 19]) {
    assert.equal(coveredVersions.has(v), true, `Missing synthetic legacy fixture for V${v}`);
  }

  // V19 raw main.js must contain the 4 audited marker fields
  const rawV19 = LEGACY_SAVE_FIXTURES.v19MainJsRaw.createPayload();
  assert.ok(rawV19.v19AppearanceSpec?.markerTag);
  assert.ok(rawV19.v19WardrobeState?.markerTag);
  assert.ok(rawV19.v19MaritimeState?.markerTag);
  assert.ok(rawV19.v19LeasedPremisesState?.markerTag);

  // V19 dual conflict must contain both main.js and platform keys
  const dualConflict = LEGACY_SAVE_FIXTURES.v19DualFieldConflict.createPayload();
  assert.ok(dualConflict.v19WardrobeState && dualConflict.wardrobeFashionAndDyes);
  assert.ok(dualConflict.v19MaritimeState && dualConflict.maritimeSeafaringState);
  assert.ok(dualConflict.v19LeasedPremisesState && dualConflict.leasedPremisesAndStaff);

  // V19 edge falsy raw preserves empty inventory, 0 gold, and 0 HP
  const falsyRaw = LEGACY_SAVE_FIXTURES.v19EdgeFalsyRaw.createPayload();
  assert.deepEqual(falsyRaw.inventory, []);
  assert.equal(falsyRaw.gold, 0);
  assert.equal(falsyRaw.hero.hp, 0);

  // Passing any raw unmigrated legacy save directly to validateSaveEnvelope MUST fail explicitly
  for (const desc of legacyEntries) {
    const payload = desc.createPayload();
    const res = validateSaveEnvelope(payload);
    assert.equal(res.ok, false, `Unmigrated legacy sample ${desc.fixtureId} MUST fail canonical SaveEnvelope validation`);
    const codes = new Set(res.errors.map((e) => e.code));
    for (const expectedCode of desc.expectedErrorCodes) {
      assert.equal(
        codes.has(expectedCode),
        true,
        `${desc.fixtureId}: expected error code ${expectedCode}, got [${[...codes].join(', ')}]`
      );
    }
  }
});

test('save-fixtures: all valid canonical SaveEnvelope fixtures (including empty bag, gold 0, dead hero hp 0, full V19) pass validateSaveEnvelope', () => {
  for (const desc of Object.values(VALID_SAVE_ENVELOPE_FIXTURES)) {
    const env = desc.createEnvelope();
    const directRes = validateSaveEnvelope(env);
    assert.equal(
      directRes.ok,
      true,
      `Valid fixture ${desc.fixtureId} failed validateSaveEnvelope: ${JSON.stringify(directRes.errors)}`
    );
    assert.equal(directRes.errors.length, 0);

    // Round-trip through JSON serialization
    const jsonRes = parseAndValidateSaveJson(JSON.stringify(env));
    assert.equal(jsonRes.ok, true, `JSON round-trip failed for ${desc.fixtureId}: ${JSON.stringify(jsonRes.errors)}`);
  }

  // Explicitly assert critical edge-case invariants
  const emptyBag = VALID_SAVE_ENVELOPE_FIXTURES.edgeEmptyInventory.createEnvelope();
  assert.ok(Array.isArray(emptyBag.character.inventory) && emptyBag.character.inventory.length === 0);

  const zeroGold = VALID_SAVE_ENVELOPE_FIXTURES.edgeZeroGold.createEnvelope();
  assert.equal(zeroGold.character.goldGp, 0);
  assert.equal(zeroGold.systems.economy.balanceGp, 0);
  assert.equal(zeroGold.systems.economy.balanceCp, 0);

  const deadHero = VALID_SAVE_ENVELOPE_FIXTURES.edgeDeadHeroHpZero.createEnvelope();
  assert.equal(deadHero.character.hp, 0);
  assert.equal(deadHero.systems.combat.heroHp, 0);

  const fullV19 = VALID_SAVE_ENVELOPE_FIXTURES.edgeFullV19Subsystems.createEnvelope();
  assert.equal(fullV19.systems.wardrobe.ownedGarments.length, FASHION_SLOTS.length);
  assert.equal(fullV19.systems.maritime.discoveredIslandIds.length, 8);
  assert.equal(V19_MARITIME_ISLAND_RECONCILIATION_REF.length, 8);
  assert.equal(fullV19.systems.leasedPremises.leases.length, 2);
  assert.equal(fullV19.party.length, 1);
  assert.equal(fullV19.v19Fidelity.forbiddenAffinityNumbersScrubbed, true);
  for (const domainKey of V19_DOMAIN_KEYS) {
    assert.equal(
      fullV19.v19Fidelity.v19DomainsPreserved[domainKey],
      true,
      `Expected v19DomainsPreserved.${domainKey} === true`
    );
  }
});

test('save-fixtures: corrupted JSON, future schema V99, and broken envelopes fail validation loudly', () => {
  // Corrupted / truncated JSON
  for (const desc of Object.values(CORRUPTED_JSON_FIXTURES)) {
    const res = parseAndValidateSaveJson(desc.rawJson);
    assert.equal(res.ok, false, `${desc.fixtureId} MUST fail JSON validation`);
    const codes = new Set(res.errors.map((e) => e.code));
    for (const expectedCode of desc.expectedErrorCodes) {
      assert.equal(
        codes.has(expectedCode),
        true,
        `${desc.fixtureId}: expected ${expectedCode}, received [${[...codes].join(', ')}]`
      );
    }
  }

  // Broken & future-version SaveEnvelopes (including V99)
  for (const desc of Object.values(BROKEN_SAVE_ENVELOPE_FIXTURES)) {
    const env = desc.createEnvelope();
    const res = validateSaveEnvelope(env);
    assert.equal(res.ok, false, `Broken fixture ${desc.fixtureId} MUST fail validateSaveEnvelope`);
    const codes = new Set(res.errors.map((e) => e.code));
    for (const expectedCode of desc.expectedErrorCodes) {
      assert.equal(
        codes.has(expectedCode),
        true,
        `${desc.fixtureId}: expected ${expectedCode}, received [${[...codes].join(', ')}]`
      );
    }
  }
});

/* ============================================================================
 * 3. SCREENSHOT INDEX: ALL 16 V19 PNGS EXIST ON DISK, INTACT & AUDITED
 * ========================================================================== */

test('screenshot-index.json: indexes title slot + all 16 existing immutable docs/screenshots/v19_*.png files', () => {
  assert.equal(fs.existsSync(SCREENSHOT_INDEX_PATH), true, 'screenshot-index.json must exist');
  const rawIndex = fs.readFileSync(SCREENSHOT_INDEX_PATH, 'utf8');
  const index = JSON.parse(rawIndex);

  assert.equal(index.summary.totalIndexedSlots, 17);
  assert.equal(index.summary.titleScreenSlots, 1);
  assert.equal(index.summary.sceneScreenshotCount, 16);
  assert.equal(index.entries.length, 17);

  // Hygiene check on entire index
  const hygiene = validateTextHygiene(index, 'screenshotIndex');
  assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));

  // Verify title screen slot
  const titleSlot = index.entries.find((e) => e.id === 'title_screen');
  assert.ok(titleSlot, 'Title screen slot must be indexed');
  assert.equal(titleSlot.index, 0);
  assert.equal(titleSlot.slotKind, 'title_screen');
  assert.ok(titleSlot.auditedIssues.length >= 1);
  assert.ok(titleSlot.remediationRequirements.length >= 1);

  // Verify all 16 V19 screenshot files exist on disk, match exact metadata & SHA-256
  const sceneEntries = index.entries.filter((e) => e.slotKind === 'scene_baseline');
  assert.equal(sceneEntries.length, 16);

  const diskPngs = fs
    .readdirSync(SCREENSHOTS_DIR)
    .filter((f) => /^v19_\d{2}_.+\.png$/.test(f))
    .sort();
  assert.equal(diskPngs.length, 16, 'docs/screenshots/ must retain all 16 original V19 PNGs');

  const indexedFilenames = sceneEntries.map((e) => e.filename).sort();
  assert.deepEqual(
    indexedFilenames,
    diskPngs,
    'screenshot-index.json must cover every v19_*.png in docs/screenshots/ 1-to-1'
  );

  for (const entry of sceneEntries) {
    assert.equal(entry.existsOnDisk, true);
    assert.equal(entry.immutable, true);
    assert.ok(entry.auditedIssues.length >= 1, `${entry.id} must record audited issues`);
    assert.ok(entry.remediationRequirements.length >= 1, `${entry.id} must record remediation requirements`);

    const absPath = path.join(REPO_ROOT, entry.relativePath);
    assert.equal(fs.existsSync(absPath), true, `Missing screenshot on disk: ${entry.relativePath}`);

    const buf = fs.readFileSync(absPath);
    assert.equal(buf.length, entry.bytes, `Byte size drift detected on ${entry.filename}`);
    assert.equal(buf.readUInt32BE(16), entry.width, `PNG width mismatch on ${entry.filename}`);
    assert.equal(buf.readUInt32BE(20), entry.height, `PNG height mismatch on ${entry.filename}`);

    const actualSha = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(actualSha, entry.sha256, `SHA-256 tamper/drift detected on immutable screenshot ${entry.filename}`);
  }

  // Verify explicit showcase evidence disclaimers on v19_15 & v19_16
  const s15 = sceneEntries.find((e) => e.id === 'v19_15');
  const s16 = sceneEntries.find((e) => e.id === 'v19_16');
  assert.ok(s15.showcaseEvidenceDisclaimer && s15.showcaseEvidenceDisclaimer.includes('23908'));
  assert.ok(s16.showcaseEvidenceDisclaimer && s16.showcaseEvidenceDisclaimer.includes('24006'));
});

/* ============================================================================
 * 4. 14-STEP TIER 0 CORE JOURNEY SPEC & RUNNER
 * ========================================================================== */

test('core-journey-spec: defines 14 ordered steps and runs deterministically with mock adapter', async () => {
  assert.equal(CORE_JOURNEY_CONTRACT_VERSION, 1);
  assert.equal(CORE_JOURNEY_STEPS.length, 14);
  assert.equal(REQUIRED_ADAPTER_METHODS.length, 14);

  CORE_JOURNEY_STEPS.forEach((step, idx) => {
    assert.equal(step.stepNumber, idx + 1);
    assert.ok(step.id.length > 0);
    assert.ok(step.titleZh.length > 0);
  });

  const config = createCoreJourneyConfig({
    seedOrIndex: 0,
    profileKey: 'human_balanced',
    classKey: 'fighter',
  });

  const runA = await runCoreJourney(createMockCoreJourneyAdapter(), { config });
  const runB = await runCoreJourney(createMockCoreJourneyAdapter(), { config });

  assert.equal(runA.ok, true, JSON.stringify(runA.failedStep));
  assert.equal(runA.passedCount, 14);
  assert.equal(runA.failedCount, 0);
  assert.equal(runA.seed, DEFAULT_BENCHMARK_SEED);

  // Strip timing fields and confirm byte-for-byte deterministic step outcomes
  const stripTiming = (rep) => ({
    ok: rep.ok,
    seed: rep.seed,
    profileId: rep.profileId,
    classId: rep.classId,
    passedCount: rep.passedCount,
    failedCount: rep.failedCount,
    steps: rep.steps.map(({ stepNumber, id, ok, failures }) => ({ stepNumber, id, ok, failures })),
  });
  assert.deepEqual(stripTiming(runA), stripTiming(runB));
});

test('core-journey-spec: passes deterministically across seeds, all 3 body profiles, and all 3 starter classes', async () => {
  const matrix = [
    { seedOrIndex: 0, profileKey: 'human_balanced', classKey: 'fighter' },
    { seedOrIndex: 2, profileKey: 'elf_slender', classKey: 'wizard' },
    { seedOrIndex: 3, profileKey: 'dwarf_broad', classKey: 'ranger' },
    { seedOrIndex: 9, profileKey: 'human_balanced', classKey: 'wizard' },
  ];

  for (const combo of matrix) {
    const config = createCoreJourneyConfig(combo);
    const report = await runCoreJourney(createMockCoreJourneyAdapter(), { config });
    assert.equal(
      report.ok,
      true,
      `Matrix run ${JSON.stringify(combo)} failed: ${JSON.stringify(report.failedStep)}`
    );
    assert.equal(report.passedCount, 14);
  }
});

test('core-journey-spec: fails clearly on missing adapter methods and injected V19 regression faults', async () => {
  // 1) Missing required adapter methods
  const incompleteAdapter = createMockCoreJourneyAdapter({
    omitMethods: ['manualSave', 'continueGame'],
  });
  const adapterValidation = validateJourneyAdapter(incompleteAdapter);
  assert.equal(adapterValidation.ok, false);
  assert.equal(adapterValidation.errors.length, 2);
  assert.ok(adapterValidation.errors.every((e) => e.code === 'ADAPTER_MISSING_METHOD'));

  const missingReport = await runCoreJourney(incompleteAdapter);
  assert.equal(missingReport.ok, false);
  assert.equal(missingReport.adapterErrors.length, 2);

  // 2) Audited regression fault matrix: each known defect MUST fail loudly at the exact step
  const faultCases = [
    {
      name: 'Title screen runs world ticks',
      faults: { cold_boot_to_title: 'title_world_tick_nonzero' },
      expectedStepId: 'cold_boot_to_title',
      expectedCode: 'TITLE_WORLD_TICK_NONZERO',
    },
    {
      name: 'Silent Level 3 fallback on character creation',
      faults: { complete_four_step_creation: 'silent_level_3_fallback' },
      expectedStepId: 'complete_four_step_creation',
      expectedCode: 'UNEXPECTED_STARTING_LEVEL',
    },
    {
      name: 'Audited V19 bug: origin_border_hunter overwritten by monastery_scribe',
      faults: { verify_origin_appearance_abilities: 'overwrite_origin_monastery_scribe' },
      expectedStepId: 'verify_origin_appearance_abilities',
      expectedCode: 'ORIGIN_MISMATCH',
    },
    {
      name: 'Showcase combat stub instead of real turn-based combat',
      faults: { enter_real_turn_based_combat: 'showcase_stub' },
      expectedStepId: 'enter_real_turn_based_combat',
      expectedCode: 'SHOWCASE_COMBAT_FORBIDDEN',
    },
    {
      name: 'Economy double-settlement bug on merchant sell',
      faults: { sell_item_and_verify_gold: 'double_credit' },
      expectedStepId: 'sell_item_and_verify_gold',
      expectedCode: 'GOLD_DELTA_MISMATCH',
    },
    {
      name: 'Corrupted checksum on manual save',
      faults: { manual_save: 'corrupt_checksum' },
      expectedStepId: 'manual_save',
      expectedCode: 'INVALID_SAVE_ENVELOPE',
    },
    {
      name: 'Leaked handles on return to title',
      faults: { return_to_title: 'leak_handles' },
      expectedStepId: 'return_to_title',
      expectedCode: 'SESSION_LEAK_DETECTED',
    },
    {
      name: 'Audited V19 bug: continue hardcoded to autosave instead of latest manual slot',
      faults: { continue_game: 'hardcoded_autosave_wrong_slot' },
      expectedStepId: 'continue_game',
      expectedCode: 'CONTINUE_SLOT_MISMATCH',
    },
    {
      name: 'Audited V19 bug: continue silently falls back to new game',
      faults: { continue_game: 'fallback_new_game' },
      expectedStepId: 'continue_game',
      expectedCode: 'FORBIDDEN_NEW_GAME_FALLBACK',
    },
    {
      name: 'Dialogue leaks pause token on exit',
      faults: { talk_to_npc_and_accept_quest: 'leak_pause_token' },
      expectedStepId: 'talk_to_npc_and_accept_quest',
      expectedCode: 'PAUSE_TOKEN_LEAKED',
    },
    {
      name: 'Dialogue exposes forbidden numeric affinity',
      faults: { talk_to_npc_and_accept_quest: 'expose_numeric_affinity' },
      expectedStepId: 'talk_to_npc_and_accept_quest',
      expectedCode: 'FORBIDDEN_AFFINITY_NUMBER_EXPOSED',
    },
    {
      name: 'Restored gold diverged after reload',
      faults: { verify_restored_state: 'lost_gold' },
      expectedStepId: 'verify_restored_state',
      expectedCode: 'RESTORED_GOLD_MISMATCH',
    },
    {
      name: 'Restored inventory missing item after reload',
      faults: { verify_restored_state: 'lost_inventory_item' },
      expectedStepId: 'verify_restored_state',
      expectedCode: 'RESTORED_INVENTORY_MISMATCH',
    },
    {
      name: 'Restored clock reset to 0 after reload',
      faults: { verify_restored_state: 'lost_clock' },
      expectedStepId: 'verify_restored_state',
      expectedCode: 'RESTORED_CLOCK_MISMATCH',
    },
  ];

  for (const fc of faultCases) {
    const adapter = createMockCoreJourneyAdapter({ faults: fc.faults });
    const report = await runCoreJourney(adapter);
    assert.equal(report.ok, false, `Fault "${fc.name}" MUST fail loudly`);
    assert.equal(report.failedStep?.id, fc.expectedStepId, `Fault "${fc.name}" failed at wrong step`);
    const codes = new Set(report.failedStep.failures.map((f) => f.code));
    assert.equal(
      codes.has(fc.expectedCode),
      true,
      `Fault "${fc.name}": expected ${fc.expectedCode}, got [${[...codes].join(', ')}]`
    );
  }

  // 3) Thrown exception inside an adapter step produces explicit STEP_THREW_EXCEPTION failure
  const throwingAdapter = createMockCoreJourneyAdapter();
  throwingAdapter.enterRealTurnBasedCombat = async () => {
    throw new Error('CombatService unavailable');
  };
  const throwReport = await runCoreJourney(throwingAdapter);
  assert.equal(throwReport.ok, false);
  assert.equal(throwReport.failedStep?.id, 'enter_real_turn_based_combat');
  assert.equal(throwReport.failedStep.failures[0].code, 'STEP_THREW_EXCEPTION');
});
