import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CANONICAL_HUD_CONSUMERS,
  DEFERRED_MULTIPLAYER_SEATS,
  LEGACY_SEMANTIC_SEATS,
  inspectSeedConsumers,
} from '../scripts/export/lib/seed-consumers.mjs';
import {
  buildLiveCoverageReport,
  verifyCoverage,
} from '../scripts/engineering/check-seed-coverage.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '320b.json');
const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalStringify(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function makeBaselineScenario() {
  const checklist = [
    {
      id: 'launch_gate_and_flags',
      seat: '301A',
      behavior: 'Launch gate enforces default-off multiplayer/local-model/experimental flags',
      productionEntry: 'godot/scenes/launch_menu.tscn',
      testCase: 'tests/seed-301a.test.js',
      hudBound: true,
      receiptBound: true,
      receiptSources: ['rust/seed_core/src/launch.rs::finish'],
      replayCovered: true,
      rejectReasons: ['DisabledFeature', 'StaleFrame', 'DuplicateInput'],
      saveFields: ['save_header.schema_version', 'save_header.content_digest'],
      privacyBoundary: 'local_only_default',
      disabledCapability: 'multiplayer_default_off',
    },
    {
      id: 'encounter_hud_receipt_loop',
      seat: '310B',
      behavior: 'Encounter HUD renders preview read-only and consumes published action receipts',
      productionEntry: 'godot/scenes/encounter_hud.tscn',
      testCase: 'godot/tests/wp_310b.gd',
      hudBound: true,
      receiptBound: true,
      receiptSources: ['rust/seed_core/src/encounter.rs::queue_action'],
      replayCovered: true,
      rejectReasons: ['DuplicateClick', 'InvalidActionId'],
      saveFields: ['encounter.round'],
      privacyBoundary: null,
      disabledCapability: null,
    },
    {
      id: 'local_dialogue_fallback',
      seat: '309B',
      behavior: 'Local dialogue falls back to rule lines when local quantized model is absent',
      productionEntry: 'godot/scripts/dialogue_http.gd',
      testCase: 'tests/seed-309b.test.js',
      requiresLocalModel: true,
      hudBound: false,
      receiptBound: false,
      receiptSources: [],
      replayCovered: false,
      rejectReasons: ['ModelMissingFallback', 'EpochMismatch'],
      saveFields: [],
      privacyBoundary: 'loopback_only_no_identity_egress',
      disabledCapability: 'local_model_default_off',
    },
    {
      id: 'cross_region_checkpoint_and_replay',
      seat: '317A',
      behavior: 'Unified checkpoint barrier rejects half-transactions and isolates private lanes',
      productionEntry: 'rust/seed_core/src/world_checkpoint.rs',
      testCase: 'tests/seed-317a.test.js',
      hudBound: false,
      receiptBound: false,
      receiptSources: [],
      replayCovered: true,
      rejectReasons: ['UncommittedTransferInFlight', 'DigestMismatch', 'MissingEvent'],
      saveFields: ['world_checkpoint.digest', 'rng.stream_cursors', 'channel_watermarks'],
      privacyBoundary: 'actor_private_event_lane',
      disabledCapability: null,
    },
    {
      id: 'deferred_mp_room_protocol',
      seat: '314B',
      behavior: 'Multiplayer room protocol replication (TBD deferred)',
      productionEntry: 'rust/seed_core/src/room_protocol.rs',
      testCase: 'TBD',
      category: 'deferred_multiplayer',
    },
    {
      id: 'deferred_mp_raid_matrix',
      seat: '319A',
      behavior: 'Multiplayer 24-player raid matrix (TBD deferred)',
      productionEntry: 'scripts/engineering/measure-raid-session.mjs',
      testCase: 'TBD',
      category: 'deferred_multiplayer',
    },
  ];

  const manifest = {
    repoRoot: REPO_ROOT,
    deferredMultiplayer: [...DEFERRED_MULTIPLAYER_SEATS],
    legacySemanticSeats: LEGACY_SEMANTIC_SEATS.map((s) => ({
      ...s,
      jsRuntimePlanStarted: false,
    })),
    jsRuntimePlanStarted: false,
  };

  const runReports = [
    {
      behaviorId: 'launch_gate_and_flags',
      seat: '301A',
      status: 'pass',
      evidenceClass: 'headless_contract',
      actualRunner: 'node_test',
      isBot: false,
      modelAvailable: true,
      receiptVerified: true,
    },
    {
      behaviorId: 'encounter_hud_receipt_loop',
      seat: '310B',
      status: 'pass',
      evidenceClass: 'headless_contract',
      actualRunner: 'godot_headless',
      isBot: false,
      modelAvailable: true,
      receiptVerified: true,
    },
    {
      behaviorId: 'local_dialogue_fallback',
      seat: '309B',
      status: 'fallback_to_rules',
      evidenceClass: 'headless_contract',
      actualRunner: 'node_test',
      isBot: false,
      modelAvailable: false,
      modelStatus: 'missing',
      receiptVerified: true,
    },
    {
      behaviorId: 'cross_region_checkpoint_and_replay',
      seat: '317A',
      status: 'pass',
      evidenceClass: 'headless_contract',
      actualRunner: 'node_test',
      isBot: false,
      modelAvailable: true,
      receiptVerified: true,
    },
  ];

  return { checklist, manifest, runReports };
}

function buildDeterministicFixture() {
  const live = buildLiveCoverageReport(REPO_ROOT, { excludeSeats: ['320A'] });
  const { checklist, manifest, runReports } = makeBaselineScenario();
  const baselineCoverage = verifyCoverage(checklist, manifest, runReports);

  // Counterexample 1: deleted production entry
  const c1Checklist = clone(checklist);
  c1Checklist[0].productionEntry = '';
  const rMissingEntry = verifyCoverage(c1Checklist, manifest, runReports);

  // Counterexample 2: bot misreported as human
  const c2Reports = clone(runReports);
  c2Reports[0].evidenceClass = 'human';
  c2Reports[0].actualRunner = 'bot';
  c2Reports[0].isBot = true;
  const rBotAsHuman = verifyCoverage(checklist, manifest, c2Reports);

  // Counterexample 3: missing model reported as pass
  const c3Reports = clone(runReports);
  c3Reports[2].status = 'pass';
  c3Reports[2].modelAvailable = false;
  c3Reports[2].modelStatus = 'missing';
  const rMissingModelPass = verifyCoverage(checklist, manifest, c3Reports);

  // Counterexample 4: HUD bound without receipt
  const c4Checklist = clone(checklist);
  c4Checklist[1].receiptBound = false;
  c4Checklist[1].receiptSources = [];
  const rHudNoReceipt = verifyCoverage(c4Checklist, manifest, runReports);

  // Counterexample 5: legacy JS plan started
  const c5Manifest = clone(manifest);
  c5Manifest.jsRuntimePlanStarted = true;
  const rLegacyJsPlan = verifyCoverage(checklist, c5Manifest, runReports);

  const payload = {
    ticket: '320B',
    module: 'seed_coverage_audit_320b',
    baseline_sha: BASELINE_SHA,
    live_repo_audit: {
      ok: live.ok,
      single_player_seat_count: live.inspection.singlePlayerSeats.length,
      missing_single_player_files: live.inspection.missingSinglePlayerFiles.length,
      deferred_multiplayer_seats: live.inspection.deferredMultiplayer.map((d) => d.seat),
      hud_bindings_verified: live.inspection.hudBindings.filter((h) => h.ok).length,
      legacy_semantic_count: live.inspection.legacySemanticAudit.length,
      legacy_js_plan_started: live.coverage.jsRuntimePlanStarted,
    },
    baseline_coverage: {
      ok: baselineCoverage.ok,
      summary: baselineCoverage.summary,
      deferred_multiplayer_counted_as_failures:
        baselineCoverage.deferredMultiplayer.countedAsFailures,
      replay_covered_count: baselineCoverage.columns.replayCoverage.length,
      reject_reasons_count: baselineCoverage.columns.rejectReasons.length,
      save_fields_count: baselineCoverage.columns.saveFields.length,
      privacy_boundaries_count: baselineCoverage.columns.privacyBoundaries.length,
      disabled_capabilities_count: baselineCoverage.columns.disabledCapabilities.length,
      m3_playable_ids: baselineCoverage.m3PlayableScope.map((m) => m.id),
      deferred_to_m4_count: baselineCoverage.deferredToM4Scope.length,
    },
    negative_guards: {
      missing_entry: {
        ok: rMissingEntry.ok,
        codes: rMissingEntry.rejections.map((r) => r.code),
      },
      bot_as_human: {
        ok: rBotAsHuman.ok,
        codes: rBotAsHuman.rejections.map((r) => r.code),
      },
      missing_model_pass: {
        ok: rMissingModelPass.ok,
        codes: rMissingModelPass.rejections.map((r) => r.code),
      },
      hud_without_receipt: {
        ok: rHudNoReceipt.ok,
        codes: rHudNoReceipt.rejections.map((r) => r.code),
      },
      legacy_js_plan_forbidden: {
        ok: rLegacyJsPlan.ok,
        codes: rLegacyJsPlan.rejections.map((r) => r.code),
      },
    },
  };

  const sha256 = sha256Hex(canonicalStringify(payload));
  return { ...payload, sha256 };
}

function verifyFixtureObject(fixture) {
  assert.equal(fixture.ticket, '320B');
  assert.equal(fixture.baseline_sha, BASELINE_SHA);
  const { sha256, ...rest } = fixture;
  const computed = sha256Hex(canonicalStringify(rest));
  assert.equal(computed, sha256, 'fixture sha256 mismatch');
  const live = buildDeterministicFixture();
  assert.equal(live.sha256, fixture.sha256, 'live audit diverged from recorded 320b fixture');
}

if (process.env.SEED_RECORD_320B === '1') {
  const recorded = buildDeterministicFixture();
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, `${JSON.stringify(recorded, null, 2)}\n`, 'utf8');
}

test('320B deterministic native fixture matches live audit and double-record sha256', () => {
  assert.ok(fs.existsSync(FIXTURE_PATH), `Missing fixture at ${FIXTURE_PATH}`);
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  verifyFixtureObject(fixture);

  const run1 = buildDeterministicFixture();
  const run2 = buildDeterministicFixture();
  assert.equal(run1.sha256, run2.sha256);
});

test('320B live repository consumer inspection separates 9 deferred multiplayer seats without false failures', () => {
  const inspection = inspectSeedConsumers(REPO_ROOT, { excludeSeats: ['320A'] });
  assert.equal(inspection.ok, true);
  assert.equal(inspection.missingSinglePlayerFiles.length, 0);
  assert.equal(inspection.hudBindings.length, CANONICAL_HUD_CONSUMERS.length);
  assert.ok(inspection.hudBindings.every((b) => b.ok));
  assert.deepEqual(
    inspection.deferredMultiplayer.map((d) => d.seat),
    [...DEFERRED_MULTIPLAYER_SEATS]
  );
  assert.equal(inspection.legacySemanticAudit.length, 7);
  assert.ok(inspection.legacySemanticAudit.every((s) => s.jsRuntimePlanStarted === false));
});

test('320B mandatory negative guards reject missing entry, bot-as-human, missing-model pass, and HUD-only wiring', () => {
  const fixture = buildDeterministicFixture();

  assert.equal(fixture.baseline_coverage.ok, true);
  assert.equal(fixture.baseline_coverage.deferred_multiplayer_counted_as_failures, 0);

  assert.equal(fixture.negative_guards.missing_entry.ok, false);
  assert.ok(fixture.negative_guards.missing_entry.codes.includes('MISSING_PRODUCTION_ENTRY'));

  assert.equal(fixture.negative_guards.bot_as_human.ok, false);
  assert.ok(fixture.negative_guards.bot_as_human.codes.includes('BOT_MISREPORTED_AS_HUMAN'));

  assert.equal(fixture.negative_guards.missing_model_pass.ok, false);
  assert.ok(fixture.negative_guards.missing_model_pass.codes.includes('MISSING_MODEL_REPORTED_PASS'));

  assert.equal(fixture.negative_guards.hud_without_receipt.ok, false);
  assert.ok(fixture.negative_guards.hud_without_receipt.codes.includes('HUD_WITHOUT_RECEIPT'));

  assert.equal(fixture.negative_guards.legacy_js_plan_forbidden.ok, false);
  assert.ok(fixture.negative_guards.legacy_js_plan_forbidden.codes.includes('LEGACY_JS_PLAN_FORBIDDEN'));
});

test('320B negative tamper test: mutating fixture payload MUST fail verification', () => {
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const tampered = clone(fixture);
  tampered.live_repo_audit.single_player_seat_count += 1;

  const tmpPath = path.join(os.tmpdir(), `seed-320b-tamper-${process.pid}.json`);
  fs.writeFileSync(tmpPath, JSON.stringify(tampered), 'utf8');
  try {
    const loaded = JSON.parse(fs.readFileSync(tmpPath, 'utf8'));
    assert.throws(() => verifyFixtureObject(loaded), /sha256 mismatch/);
  } finally {
    fs.unlinkSync(tmpPath);
  }
});
