import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  GALLERY_SCHEMA_VERSION,
  buildSampleDesktopCatalog,
  emit_gallery,
  resolveGalleryRoute,
  invalidateGalleryCache,
} from '../scripts/export/export-gallery-index.mjs';
import {
  DEFAULT_WEB_BUDGET,
  isRootRelativeUrl,
  resolveGalleryUrl,
  selectWebAsset,
  computeTrafficBudget,
} from '../scripts/export/lib/web-lod.mjs';
import { checkGalleryParity } from '../scripts/engineering/check-gallery-parity.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/404a.json'), 'utf8')
);

test('404A: emit_gallery produces lightweight index, on-demand details, integrity table, and desktop parity', () => {
  const catalog = buildSampleDesktopCatalog();
  const bundle = emit_gallery('.', FIXTURE.locale, DEFAULT_WEB_BUDGET, { catalog });

  assert.equal(bundle.schemaVersion, FIXTURE.schemaVersion);
  assert.equal(bundle.schemaVersion, GALLERY_SCHEMA_VERSION);
  assert.deepEqual(
    bundle.index.entries.map((e) => e.id),
    FIXTURE.expectedEntryIds
  );

  const parity = checkGalleryParity(catalog, bundle);
  assert.equal(parity.ok, true, JSON.stringify(parity.errors));
  assert.equal(parity.checkedCount, catalog.length);

  // Verify shared desktop low-tier GLB vs derived web GLB with parentHash
  for (const id of FIXTURE.sharedDesktopIds) {
    const entry = bundle.index.entries.find((e) => e.id === id);
    assert.equal(entry.sharedWithDesktop, true);
    assert.equal(entry.derived, false);
    assert.equal(entry.parentHash, null);
  }
  for (const id of FIXTURE.derivedWebIds) {
    const desk = catalog.find((e) => e.id === id);
    const entry = bundle.index.entries.find((e) => e.id === id);
    assert.equal(entry.sharedWithDesktop, false);
    assert.equal(entry.derived, true);
    assert.equal(entry.parentHash, desk.lods.lod0.contentHash);
  }
});

test('404A: offline opening, nested Pages base path, Chinese keys, and no eager raw-pack loads', () => {
  const catalog = buildSampleDesktopCatalog();
  const bundle = emit_gallery('.', 'zh-CN', DEFAULT_WEB_BUDGET, { catalog });

  // Offline `./` resolution
  const offlineRoute = resolveGalleryRoute(
    bundle,
    { id: 'la01_watchtower', variant: 'winter_snow' },
    { basePath: FIXTURE.basePaths.offline }
  );
  assert.equal(offlineRoute.ok, true);
  assert.ok(offlineRoute.detailUrl.startsWith('./details/la01_watchtower.json'));
  assert.ok(offlineRoute.glbUrl.startsWith('./baked/la01_watchtower.lod1.glb'));

  // Nested GitHub Pages base path resolution
  const pagesRoute = resolveGalleryRoute(
    bundle,
    { key: '烬角鹿', variant: 'ash_mane' },
    { basePath: FIXTURE.basePaths.nestedPages }
  );
  assert.equal(pagesRoute.ok, true);
  assert.equal(pagesRoute.entryId, 'cr02_cinder_stag');
  assert.ok(pagesRoute.detailUrl.startsWith('/chronicles-of-the-cinder-crown/gallery/details/'));
  assert.ok(pagesRoute.glbUrl.startsWith('/chronicles-of-the-cinder-crown/gallery/web_derived/'));

  // All Chinese keys resolve deterministically to canonical IDs
  for (const [cnKey, expectedId] of Object.entries(FIXTURE.chineseKeys)) {
    const res = resolveGalleryRoute(bundle, { key: cnKey });
    assert.equal(res.ok, true);
    assert.equal(res.entryId, expectedId);
  }

  // Chinese path segment encoding under nested Pages base path
  const encodedCn = resolveGalleryUrl('details/灰沼/烬望守望塔.json', FIXTURE.basePaths.nestedPages);
  assert.ok(encodedCn.startsWith('/chronicles-of-the-cinder-crown/gallery/details/'));
  assert.ok(!encodedCn.includes('..'));

  // Reject eager raw-pack paths & non-root-relative URLs
  assert.equal(isRootRelativeUrl('src/content/packs/buildings/tower.js'), false);
  assert.equal(isRootRelativeUrl('/absolute/path.glb'), false);
  assert.equal(isRootRelativeUrl('../escape.glb'), false);
  assert.equal(isRootRelativeUrl('https://example.com/a.glb'), false);
  assert.throws(() => resolveGalleryUrl('src/content/packs/raw.js'));
});

test('404A: strict 404 anti-fallback for missing page, unknown variant, and missing entry', () => {
  const bundle = emit_gallery('.', 'zh-CN', DEFAULT_WEB_BUDGET);

  const missingPage = resolveGalleryRoute(bundle, { page: 5 });
  assert.equal(missingPage.ok, false);
  assert.equal(missingPage.status, 404);
  assert.equal(missingPage.reason, FIXTURE.antiFallbackReasons.missingPage);
  assert.equal(missingPage.redirectTarget, null);

  const unknownVariant = resolveGalleryRoute(bundle, { id: 'la01_watchtower', variant: 'nonexistent_skin' });
  assert.equal(unknownVariant.ok, false);
  assert.equal(unknownVariant.status, 404);
  assert.equal(unknownVariant.reason, FIXTURE.antiFallbackReasons.unknownVariant);
  assert.equal(unknownVariant.redirectTarget, null);

  const missingEntry = resolveGalleryRoute(bundle, { id: 'does_not_exist' });
  assert.equal(missingEntry.ok, false);
  assert.equal(missingEntry.status, 404);
  assert.equal(missingEntry.reason, FIXTURE.antiFallbackReasons.missingEntry);
  assert.equal(missingEntry.redirectTarget, null);
});

test('404A: content-hash cache invalidation and separate index vs first-item traffic metering', () => {
  const catV1 = buildSampleDesktopCatalog();
  const catV2 = buildSampleDesktopCatalog();
  // Mutate only pr03_hearth_kettle parts in v2
  catV2[2].parts = [...catV2[2].parts, 'brass_rivet'];

  const b1 = emit_gallery('.', 'zh-CN', DEFAULT_WEB_BUDGET, { catalog: catV1 });
  const b2 = emit_gallery('.', 'zh-CN', DEFAULT_WEB_BUDGET, { catalog: catV2 });

  const diff = invalidateGalleryCache(b1.integrity, b2.integrity);
  assert.equal(diff.rootHashChanged, true);
  assert.ok(diff.invalidatedPaths.includes('details/pr03_hearth_kettle.json'));
  assert.ok(diff.invalidatedPaths.includes('index.zh-CN.json'));
  // Unchanged entries must NOT be spuriously invalidated
  assert.ok(diff.unchangedPaths.includes('details/la01_watchtower.json'));
  assert.ok(diff.unchangedPaths.includes('details/cr02_cinder_stag.json'));

  // Traffic metering: index and first-item are metered separately
  assert.equal(b1.traffic.ok, true);
  assert.ok(b1.traffic.indexBytes > 0 && b1.traffic.indexBytes < FIXTURE.trafficBudget.maxIndexBytes);
  assert.ok(b1.traffic.firstItemBytes > b1.traffic.indexBytes);
  assert.equal(b1.traffic.totalInitialBytes, b1.traffic.indexBytes + b1.traffic.firstItemBytes);

  // Tight budget catches index overflow independently of first-item overflow
  const tightIndex = computeTrafficBudget(500000, 100000, FIXTURE.trafficBudget);
  assert.equal(tightIndex.ok, false);
  assert.equal(tightIndex.indexWithinBudget, false);
  assert.equal(tightIndex.firstItemWithinBudget, true);

  const tightFirst = computeTrafficBudget(10000, 2000000, FIXTURE.trafficBudget);
  assert.equal(tightFirst.ok, false);
  assert.equal(tightFirst.indexWithinBudget, true);
  assert.equal(tightFirst.firstItemWithinBudget, false);
});

test('404A: disk emit round-trip and parity failure detection on mismatched parts/parentHash', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-404a-'));
  try {
    const catalog = buildSampleDesktopCatalog();
    const bundle = emit_gallery(tmpDir, 'en-US', DEFAULT_WEB_BUDGET, { catalog, writeToDisk: true });
    assert.ok(fs.existsSync(path.join(tmpDir, 'index.en-US.json')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'integrity.json')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'details/la01_watchtower.json')));

    // Tamper detail parts -> parity checker must detect both parts_mismatch and detail_integrity_mismatch
    const tampered = structuredClone(bundle);
    tampered.details['details/la01_watchtower.json'].parts.pop();
    const badParity = checkGalleryParity(catalog, tampered);
    assert.equal(badParity.ok, false);
    const codes = new Set(badParity.errors.map((e) => e.code));
    assert.ok(codes.has('parts_mismatch'));
    assert.ok(codes.has('detail_integrity_mismatch'));

    // Verify selectWebAsset rejects missing lod0 hash when derivation is needed
    assert.throws(() => selectWebAsset({ id: 'broken_entry', lods: {} }));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
