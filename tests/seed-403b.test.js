/**
 * @file tests/seed-403b.test.js
 * Acceptance `J` test suite for M4 Wave W403 Seat 403B:
 * - Double-record SHA-256 determinism matching `rust/seed_core/fixtures/native/403b.json`
 * - Exact historical 150 nonphysical baseline audit: 42 weather/water + 17 facial expressions + 91 remaining
 * - Missing capability hides entry (`Blocked`, `visible_default=false`, explicit `reason`)
 * - Counterexample: pure data record NEVER resolves to `Physical`
 * - Counterexample: engineering/test stub NEVER appears on default gallery page
 * - Static GDScript & redline audit of `content_resolver.gd` and `wp_403b.gd`
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_CAPABILITIES,
  USE_KINDS,
  filterDefaultPreviewEntries,
  resolve_use,
} from '../scripts/export/lib/preview-routes.mjs';
import {
  BASELINE_SHA,
  SCHEMA_VERSION_403B,
  canonicalJson,
  exportNonphysicalCatalog,
  sha256Hex,
} from '../scripts/export/export-nonphysical.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '403b.json');

test('403B double-record SHA-256 determinism matches committed fixture 403b.json and 150 baseline split', async () => {
  const run1 = await exportNonphysicalCatalog(DEFAULT_CAPABILITIES);
  const run2 = await exportNonphysicalCatalog(DEFAULT_CAPABILITIES);

  assert.equal(run1.fixture_sha256, run2.fixture_sha256);
  assert.equal(run1.ticket, '403B');
  assert.equal(run1.base_sha, BASELINE_SHA);
  assert.equal(run1.schema_version, SCHEMA_VERSION_403B);

  // Exact Blueprint §3.5 403B audit numbers: 150 = 42 weather/water + 17 facial + 91 remaining.
  assert.equal(run1.summary.total_nonphysical, 150);
  assert.equal(run1.summary.weather_water_count, 42);
  assert.equal(run1.summary.facial_expression_count, 17);
  assert.equal(run1.summary.remaining_audited_count, 91);
  assert.equal(run1.summary.use_kind_counts.Physical || 0, 0);

  const disk = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(disk.fixture_sha256, run1.fixture_sha256);
  const { fixture_sha256, ...rest } = disk;
  assert.equal(sha256Hex(canonicalJson(rest)), fixture_sha256);
});

test('403B item-by-item capability blocking hides entries with explicit reason', async () => {
  const noWeatherCaps = { ...DEFAULT_CAPABILITIES, weather_driver: false, water_effect_driver: false };
  const blockedWeather = await exportNonphysicalCatalog(noWeatherCaps);
  const blockedCount = blockedWeather.entries.filter(
    (e) =>
      e.use_kind === USE_KINDS.BLOCKED &&
      e.visible_default === false &&
      (e.reason === 'MissingCapability:weather_driver' ||
        e.reason === 'MissingCapability:water_effect_driver')
  ).length;
  assert.equal(blockedCount, 42, 'all 42 weather/water entries blocked when drivers unavailable');

  const noFacialCaps = { ...DEFAULT_CAPABILITIES, facial_driver: false };
  const blockedFacial = await exportNonphysicalCatalog(noFacialCaps);
  const blockedFacialCount = blockedFacial.entries.filter(
    (e) =>
      e.use_kind === USE_KINDS.BLOCKED &&
      e.visible_default === false &&
      e.reason === 'MissingCapability:facial_driver'
  ).length;
  assert.equal(blockedFacialCount, 17, 'all 17 facial expressions blocked when facial_driver unavailable');
});

test('403B counterexamples: pure records never resolve to Physical and engineering stubs never show on default page', () => {
  const pureRecord = resolve_use(
    { packId: 'pack_lore', assetId: 'record_chronicle_01', pure_record: true },
    DEFAULT_CAPABILITIES
  );
  assert.equal(pureRecord.use_kind, USE_KINDS.DATA);
  assert.notEqual(pureRecord.use_kind, USE_KINDS.PHYSICAL);

  const storyRecord = resolve_use(
    { packId: 'pack_quests', assetId: 'story_note_01', category: 'narrative' },
    DEFAULT_CAPABILITIES
  );
  assert.equal(storyRecord.use_kind, USE_KINDS.DATA);
  assert.equal(storyRecord.target, 'journal_view');

  const stubByFlag = { packId: 'pack_misc', assetId: 'box_01', is_stub: true };
  const stubByName = { packId: 'pack_misc', assetId: 'c1_engineering_stub_cube' };
  const realAsset = { packId: 'pack_buildings', assetId: 'c1_harbor_granary' };

  const r1 = resolve_use(stubByFlag, DEFAULT_CAPABILITIES);
  const r2 = resolve_use(stubByName, DEFAULT_CAPABILITIES);
  assert.equal(r1.use_kind, USE_KINDS.BLOCKED);
  assert.equal(r1.visible_default, false);
  assert.equal(r1.reason, 'EngineeringStubHiddenFromDefaultPage');
  assert.equal(r2.use_kind, USE_KINDS.BLOCKED);
  assert.equal(r2.visible_default, false);

  const defaultGallery = filterDefaultPreviewEntries(
    [stubByFlag, stubByName, realAsset],
    DEFAULT_CAPABILITIES
  );
  assert.equal(defaultGallery.length, 1);
  assert.equal(defaultGallery[0].asset_id, 'c1_harbor_granary');
  assert.equal(defaultGallery[0].use_kind, USE_KINDS.PHYSICAL);
});

test('403B GDScript static syntax and redline audit passes for all 6 files', () => {
  const seedNodeTypeRe = /(?::|->|\bas\b)\s*Seed[A-Za-z0-9_]*Node\b/;
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

  const gdResolver = fs.readFileSync(
    path.join(REPO_ROOT, 'godot', 'scripts', 'content_resolver.gd'),
    'utf8'
  );
  const gdTest = fs.readFileSync(
    path.join(REPO_ROOT, 'godot', 'tests', 'wp_403b.gd'),
    'utf8'
  );

  assert.equal(seedNodeTypeRe.test(gdResolver), false, 'zero static Seed*Node in content_resolver.gd');
  assert.equal(seedNodeTypeRe.test(gdTest), false, 'zero static Seed*Node in wp_403b.gd');
  assert.ok(gdResolver.includes('func resolve_use('), 'content_resolver.gd defines resolve_use');
  assert.ok(gdTest.includes('extends SceneTree'), 'wp_403b.gd extends SceneTree');
  assert.ok(gdTest.includes('PASS 403b'), 'wp_403b.gd prints PASS 403b');
  assert.ok(gdTest.includes('quit(0)'), 'wp_403b.gd calls quit(0)');

  for (const rel of [
    'scripts/export/export-nonphysical.mjs',
    'scripts/export/lib/preview-routes.mjs',
    'godot/scripts/content_resolver.gd',
    'tests/seed-403b.test.js',
    'rust/seed_core/fixtures/native/403b.json',
    'godot/tests/wp_403b.gd',
  ]) {
    const body = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(body.includes(' \u00b7 '), false, `no spaced middle dot in ${rel}`);
    assert.equal(emojiRegex.test(body), false, `no unicode emoji in ${rel}`);
  }
});
