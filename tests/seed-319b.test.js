/**
 * @file tests/seed-319b.test.js
 * Acceptance `J` test suite for Wave W319 Seat 319B:
 * - Double-record SHA-256 determinism of `record-seed-campaign.mjs` & `319b.json`
 * - 7-day campaign coverage (day_night, warfront, npc_routine, trade, profession, presence, cross_region)
 * - Segment distinction (`legacy_js_oracle` vs `native_new`)
 * - 1-worker vs 4-worker deterministic equivalence
 * - Counterexample: deleting 1 cross-region event errors & pinpoints divergence
 * - Counterexample: missing external sample fails closed (never fabricated)
 * - Exact first-divergence localization to `(tick, day, segment, system, entity_id)`
 * - Rust static safety & redline audit (`campaign_replay.rs`, `wp_319b.rs`)
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BASELINE_SHA,
  CAMPAIGN_REPLAY_SCHEMA_VERSION,
  buildFixture319b,
  buildSevenDayCampaignTrajectory,
  canonicalJson,
  replayCampaignJs,
  sha256Hex,
} from '../scripts/export/record-seed-campaign.mjs';
import { compareSeedRuns } from '../scripts/engineering/compare-seed-runs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '319b.json');
const RUST_SRC_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'campaign_replay.rs');
const RUST_TEST_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_319b.rs');

test('319B double-record SHA-256 determinism matches committed fixture 319b.json', () => {
  const run1 = buildFixture319b();
  const run2 = buildFixture319b();
  assert.equal(run1.fixture_sha256, run2.fixture_sha256);
  assert.equal(run1.ticket, '319B');
  assert.equal(run1.base_sha, BASELINE_SHA);
  assert.equal(run1.schema_version, CAMPAIGN_REPLAY_SCHEMA_VERSION);

  const disk = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(disk.fixture_sha256, run1.fixture_sha256);

  // Recompute payload hash directly from disk fixture to catch silent tampering.
  const { fixture_sha256, ...rest } = disk;
  assert.equal(sha256Hex(canonicalJson(rest)), fixture_sha256);
});

test('319B 7-day campaign covers all required systems and separates legacy vs native segments', () => {
  const { checkpoint, accepted_inputs, external_samples } = buildSevenDayCampaignTrajectory();
  assert.equal(checkpoint.total_days, 7);

  const daysCovered = new Set(accepted_inputs.map((i) => i.day));
  for (let d = 1; d <= 7; d += 1) {
    assert.ok(daysCovered.has(d), `missing day ${d}`);
  }

  const systemsCovered = new Set(accepted_inputs.map((i) => i.system));
  for (const sys of [
    'day_night',
    'warfront',
    'npc_routine',
    'trade',
    'profession',
    'presence',
    'cross_region',
  ]) {
    assert.ok(systemsCovered.has(sys), `missing system ${sys}`);
  }

  const single = replayCampaignJs(checkpoint, accepted_inputs, external_samples, 1);
  const multi = replayCampaignJs(checkpoint, accepted_inputs, external_samples, 4);

  assert.ok(single.legacy_js_oracle_ticks > 0);
  assert.ok(single.native_new_ticks > 0);
  assert.equal(single.final_digest, multi.final_digest);

  const cmp = compareSeedRuns(single, multi);
  assert.equal(cmp.matched, true);
  assert.equal(cmp.legacy_js_oracle_matched, true);
  assert.equal(cmp.native_new_matched, true);
  assert.equal(cmp.first_divergence, null);
});

test('319B counterexample: deleting one cross-region event must error and pinpoint divergence', () => {
  const { checkpoint, accepted_inputs, external_samples } = buildSevenDayCampaignTrajectory();
  const baseline = replayCampaignJs(checkpoint, accepted_inputs, external_samples, 1);

  const missingOneCr = accepted_inputs.filter(
    (inp) => !(inp.system === 'cross_region' && inp.seq === 5)
  );
  assert.throws(
    () => replayCampaignJs(checkpoint, missingOneCr, external_samples, 1),
    /MissingCrossRegionEvent/
  );

  // Relaxing checkpoint count still causes compareSeedRuns to fail and pinpoint tick 36.
  const relaxed = { ...checkpoint, expected_cross_region_events: null };
  const altered = replayCampaignJs(relaxed, missingOneCr, external_samples, 1);
  const cmp = compareSeedRuns(baseline, altered);
  assert.equal(cmp.matched, false);
  assert.ok(cmp.first_divergence !== null);
  assert.equal(cmp.first_divergence.tick, 36);
  assert.equal(cmp.first_divergence.segment, 'legacy_js_oracle');
});

test('319B counterexample: missing external sample fails closed and is never fabricated', () => {
  const { checkpoint, accepted_inputs, external_samples } = buildSevenDayCampaignTrajectory();
  const missingSample = external_samples.filter((s) => s.sample_id !== 'ext_day4_market_shock');
  assert.throws(
    () => replayCampaignJs(checkpoint, accepted_inputs, missingSample, 1),
    /MissingExternalSample:tick=84,sample_id=ext_day4_market_shock/
  );
});

test('319B compareSeedRuns pinpoints exact first divergence to system and entity_id', () => {
  const { checkpoint, accepted_inputs, external_samples } = buildSevenDayCampaignTrajectory();
  const baseline = replayCampaignJs(checkpoint, accepted_inputs, external_samples, 1);

  const mutatedInputs = accepted_inputs.map((inp) =>
    inp.seq === 12 ? { ...inp, delta_a: inp.delta_a + 1 } : inp
  );
  const drifted = replayCampaignJs(checkpoint, mutatedInputs, external_samples, 1);
  const cmp = compareSeedRuns(baseline, drifted);

  assert.equal(cmp.matched, false);
  assert.equal(cmp.legacy_js_oracle_matched, true);
  assert.equal(cmp.native_new_matched, false);
  assert.deepEqual(
    {
      tick: cmp.first_divergence.tick,
      day: cmp.first_divergence.day,
      segment: cmp.first_divergence.segment,
      system: cmp.first_divergence.system,
      entity_id: cmp.first_divergence.entity_id,
    },
    {
      tick: 132,
      day: 6,
      segment: 'native_new',
      system: 'warfront',
      entity_id: 'warfront_ash_border',
    }
  );
});

test('319B Rust source safety and redline checks pass', () => {
  const rustSrc = fs.readFileSync(RUST_SRC_PATH, 'utf8');
  const rustTest = fs.readFileSync(RUST_TEST_PATH, 'utf8');

  assert.equal(rustSrc.includes('.unwrap('), false, 'no .unwrap() in non-test Rust');
  assert.equal(rustSrc.includes('.expect('), false, 'no .expect() in non-test Rust');
  assert.equal(/\bunsafe\b/.test(rustSrc), false, 'no unsafe in non-test Rust');
  assert.equal(rustSrc.includes('std::time'), false, 'no std::time in non-test Rust');

  assert.ok(rustSrc.includes('pub fn replay('), 'exports replay()');
  assert.ok(rustSrc.includes('pub fn replay_with_workers('), 'exports replay_with_workers()');
  assert.ok(rustSrc.includes('pub fn compare_tick_hashes('), 'exports compare_tick_hashes()');
  assert.ok(rustTest.includes('INSTALLED_TICKETS.contains(&"319B")'), 'wp_319b checks INSTALLED_TICKETS');

  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const rel of [
    'scripts/export/record-seed-campaign.mjs',
    'rust/seed_core/src/campaign_replay.rs',
    'scripts/engineering/compare-seed-runs.mjs',
    'rust/seed_core/tests/wp_319b.rs',
    'tests/seed-319b.test.js',
    'rust/seed_core/fixtures/native/319b.json',
  ]) {
    const body = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(body.includes(' \u00b7 '), false, `no spaced middle dot in ${rel}`);
    assert.equal(emojiRegex.test(body), false, `no unicode emoji in ${rel}`);
  }
});
