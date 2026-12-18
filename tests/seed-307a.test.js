import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BASELINE_SHA,
  DEFAULT_OUTPUT_PATH,
  REPO_ROOT,
  buildReachable12QuestTopology,
  exportQuestsFixture,
} from '../scripts/export/export-quests.mjs';
import {
  DISCOVERY_TRIGGER_IDS,
  STORY_LAYERS,
  canonicalJson,
  compileStory,
  sha256Hex,
} from '../scripts/export/lib/story-graph.mjs';

const __filename = fileURLToPath(import.meta.url);

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

test('307A fixture exists and passes double-record SHA-256 determinism', async () => {
  assert.equal(fs.existsSync(DEFAULT_OUTPUT_PATH), true, '307a.json fixture must exist');
  const committed = JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));

  assert.equal(committed.baselineSha, BASELINE_SHA);
  assert.equal(committed.module, 'quest_story_graph_307a');
  assert.equal(committed.status, 'recorded');
  assert.deepEqual(committed.layers, [...STORY_LAYERS]);
  assert.deepEqual(committed.discoveryTriggerIds, [...DISCOVERY_TRIGGER_IDS]);

  const { sha256: committedSha, ...committedPayload } = committed;
  assert.equal(typeof committedSha, 'string');
  assert.equal(committedSha.length, 64);
  assert.equal(sha256Hex(canonicalJson(committedPayload)), committedSha);

  // Double-record determinism: two fresh in-memory exports must match committed SHA-256 identically.
  const freshA = await exportQuestsFixture(null);
  const freshB = await exportQuestsFixture(null);
  assert.equal(freshA.sha256, committedSha);
  assert.equal(freshB.sha256, committedSha);
  assert.equal(canonicalJson(freshA), canonicalJson(committed));
});

test('307A real quest pack enumeration parity (12 packs, 49 quests, 2 bespoke assets)', async () => {
  const committed = JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
  const summary = committed.realPackSummary;

  assert.equal(summary.packCount, 12);
  assert.equal(summary.questCount, 49);
  assert.ok(summary.seriesIds.includes('grey_reef'));
  assert.equal(summary.topoOrder.length, 49);
  assert.equal(summary.customAssetRequests.length, 2);

  const assetIds = summary.customAssetRequests.map((r) => r.assetId).sort();
  assert.deepEqual(assetIds, ['qst_splitjaw_overturned_cart', 'qst_white_falcon_dry_hold']);
});

test('307A 12-quest 4-layer chain reachability, AND/OR prerequisites, and negative vectors', () => {
  const committed = JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
  const chain = committed.chain12Summary;

  assert.equal(chain.questCount, 12);
  assert.ok(chain.maxChainDepth >= 10, `expected depth >= 10, got ${chain.maxChainDepth}`);
  assert.equal(chain.storylineCount, 1);
  assert.ok(chain.arcCount >= 1);
  assert.ok(chain.seriesCount >= 1);
  assert.ok(chain.generatorTemplateCount >= 1);
  assert.equal(Object.keys(chain.finalState.outcomes).length, 12);

  // Recorded negative vector expectations
  assert.equal(committed.negativeVectors.sameTickDeadline.expectedError, 'DeadlineExpired');
  assert.equal(committed.negativeVectors.missingQuestAsset.expectedError, 'MissingQuestAsset');
  assert.equal(committed.negativeVectors.deadEndStage.expectedError, 'DeadEndStage');
  assert.equal(committed.negativeVectors.dependencyCycle.expectedError, 'DependencyCycle');
  assert.equal(committed.negativeVectors.duplicateRewardClaim.expectedError, 'DuplicateRewardClaim');
  assert.equal(committed.negativeVectors.invalidDiscoveryTrigger.expectedError, 'InvalidDiscoveryPolicy');

  // Execute live negative compiler assertions against story-graph.mjs
  const topology = buildReachable12QuestTopology();
  assert.throws(
    () => compileStory(topology, { knownAssetIds: new Set(), requireBespokeAssets: true }),
    (err) => err && err.code === 'MissingQuestAsset'
  );
  assert.throws(
    () => compileStory(committed.negativeVectors.deadEndStage.topology, { knownAssetIds: new Set() }),
    (err) => err && err.code === 'DeadEndStage'
  );
  assert.throws(
    () => compileStory(committed.negativeVectors.dependencyCycle.topology, { knownAssetIds: new Set() }),
    (err) => err && err.code === 'DependencyCycle'
  );
});

test('307A negative tamper detection invalidates SHA-256 digest', () => {
  const committed = JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
  const { sha256: expectedSha, ...payload } = committed;
  const tampered = structuredClone(payload);
  tampered.chain12Summary.maxChainDepth += 1;

  const tamperedSha = sha256Hex(canonicalJson(tampered));
  assert.notEqual(tamperedSha, expectedSha, 'tampered fixture must not match recorded SHA-256');
});

test('307A Rust static safety, backward compatibility, and formatting rules', () => {
  const questRsPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'quest.rs');
  const questGraphRsPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'quest_graph.rs');
  const wp307aPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_307a.rs');
  const buildRsPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'build.rs');

  const questRs = fs.readFileSync(questRsPath, 'utf8');
  const questGraphRs = fs.readFileSync(questGraphRsPath, 'utf8');
  const wp307a = fs.readFileSync(wp307aPath, 'utf8');
  const buildRs = fs.readFileSync(buildRsPath, 'utf8');

  // Non-test Rust src files must contain zero .unwrap(), .expect(, unsafe, or std::time.
  for (const [label, src] of [
    ['quest.rs', questRs],
    ['quest_graph.rs', questGraphRs],
  ]) {
    assert.equal(src.includes('.unwrap('), false, `${label} must not call .unwrap()`);
    assert.equal(src.includes('.expect('), false, `${label} must not call .expect()`);
    assert.equal(/\bunsafe\b/.test(src), false, `${label} must not contain unsafe`);
    assert.equal(src.includes('std::time'), false, `${label} must not use std::time`);
  }

  // Backward-compatible quest.rs exports preserved verbatim.
  for (const symbol of [
    'pub const VERTICAL_SLICE_QUEST_ID',
    'pub enum QuestLayer',
    'pub enum QuestTriggerKind',
    'pub enum QuestState',
    'pub struct QuestNode',
    'pub struct QuestEngine',
    'pub fn accept_quest',
    'pub fn consume_event',
    'pub fn step_deadlines',
    'pub enum DiscoveryTriggerId',
  ]) {
    assert.ok(questRs.includes(symbol), `quest.rs must export ${symbol}`);
  }

  // quest_graph.rs exports compile_story and QuestGraphRuntime::on_event.
  assert.ok(questGraphRs.includes('pub fn compile_story('));
  assert.ok(questGraphRs.includes('pub fn on_event('));
  assert.ok(questGraphRs.includes('MissingQuestAsset'));
  assert.ok(questGraphRs.includes('DeadEndStage'));
  assert.ok(questGraphRs.includes('DependencyCycle'));
  assert.ok(questGraphRs.includes('DeadlineExpired'));
  assert.ok(questGraphRs.includes('DuplicateRewardClaim'));

  // All 8 QuestDiscovery.js trigger IDs present verbatim in quest.rs.
  for (const triggerId of DISCOVERY_TRIGGER_IDS) {
    assert.ok(questRs.includes(`"${triggerId}"`), `quest.rs must include trigger ID "${triggerId}"`);
  }

  // build.rs auto-registers ("quest_graph", "307A") and wp_307a.rs tests INSTALLED_TICKETS.
  assert.ok(buildRs.includes('("quest_graph", "307A")'));
  assert.ok(wp307a.includes('INSTALLED_TICKETS.contains(&"307A")'));

  // Hard formatting rules across all 7 Seat 307A files: zero spaced middle dot, zero emoji.
  const seatFiles = [
    path.join(REPO_ROOT, 'scripts', 'export', 'export-quests.mjs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'lib', 'story-graph.mjs'),
    questRsPath,
    questGraphRsPath,
    wp307aPath,
    __filename,
    DEFAULT_OUTPUT_PATH,
  ];
  for (const filePath of seatFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.equal(
      content.includes(' \u00b7 '),
      false,
      `${path.relative(REPO_ROOT, filePath)} must not contain spaced middle dot`
    );
    assert.equal(
      EMOJI_RE.test(content),
      false,
      `${path.relative(REPO_ROOT, filePath)} must not contain Unicode emoji`
    );
  }
});
