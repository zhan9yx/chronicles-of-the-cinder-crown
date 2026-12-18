/**
 * @file tests/seed-405a.test.js
 * Seat 405A acceptance tests (J):
 * - loadNeutral(entry, signal) -> Handle (GLTFLoader + meta + stage + actions + worldview)
 * - Opt-in neutral index + legacy entry untouched + LivingEyeController/GDR2/VirtualList preservation
 * - Synthetic offline, HTTP 404, abort/cancellation, unknown variant, corrupt GLB & traversal counterexamples
 * - Host mobile & desktop profiles, idle render stop, virtual list windowing, presentation-only boundary
 * - Deterministic native fixture 405a.json parity
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  NEUTRAL_SOURCE_SCHEMA_VERSION,
  WEB_GALLERY_ROLE,
  PHYSICS_AUTHORITY,
  PHYSICS_SIGN_OFF_ALLOWED_IN_WEB,
  NeutralAssetError,
  normalizeSourceMode,
  resolveNeutralAssetUrl,
  loadNeutral,
  loadNeutralIndex,
  mapNeutralAnnotationTarget,
  createNeutralAssetSource,
} from '../src/dev/showcase/NeutralAssetSource.js';
import { parseViewerUrlParams } from '../src/dev/assetViewerApp.js';
import {
  createSyntheticNeutralHarness,
  runGallerySmokeCheck,
  verifyVirtualListWindowing,
} from '../scripts/engineering/check-gallery-smoke.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('405A: loadNeutral(entry, signal) mounts GLB + meta + worldview + actions with presentation-only boundary', async () => {
  const harness = createSyntheticNeutralHarness();
  const indexRes = await loadNeutralIndex({
    indexUrl: harness.gallery.indexUrl,
    baseHref: './',
    fetchImpl: harness.fetchImpl,
  });

  assert.equal(indexRes.items.length, 3);
  assert.equal(indexRes.eagerPackImportForbidden, true);

  const firstEntry = indexRes.items[0].neutralEntry;
  const handle = await loadNeutral(firstEntry, null, {
    fetchImpl: harness.fetchImpl,
    parseGlb: harness.parseGlb,
  });

  assert.equal(handle.id, 'la01_watchtower');
  assert.equal(handle.source, 'neutral');
  assert.equal(handle.webRole, WEB_GALLERY_ROLE);
  assert.equal(handle.physicsAuthority, PHYSICS_AUTHORITY);
  assert.equal(handle.physicsSignOffAllowed, PHYSICS_SIGN_OFF_ALLOWED_IN_WEB);
  assert.ok(handle.object3D && handle.object3D.children.length > 0);
  assert.deepEqual(handle.parts, ['stone_base', 'timber_deck', 'beacon_brazier', 'front_door_hinge']);
  assert.deepEqual(handle.availableActions, ['idle', 'beacon_ignite', 'door_open']);
  assert.equal(handle.interactionSockets.length, 2);
  assert.equal(handle.worldview.era, 'cinder_age');
  assert.equal(typeof handle.animate, 'function');

  handle.animate(0.25, 'beacon_ignite');
  assert.equal(handle.getActiveAction(), 'beacon_ignite');

  const annDesktop = mapNeutralAnnotationTarget(firstEntry, handle, {
    partId: 'beacon_brazier',
    socketId: 'sock_roof_beacon',
    isMobile: false,
  });
  assert.equal(annDesktop.targetType, 'asset');
  assert.equal(annDesktop.assetId, 'la01_watchtower');
  assert.equal(annDesktop.legacyAssetId, 'la01_watchtower');
  assert.equal(annDesktop.partId, 'beacon_brazier');
  assert.equal(annDesktop.socketId, 'sock_roof_beacon');
  assert.equal(annDesktop.deviceProfile, 'desktop');

  const annMobile = mapNeutralAnnotationTarget(firstEntry, handle, {
    partId: 'nonexistent_part',
    isMobile: true,
  });
  assert.equal(annMobile.deviceProfile, 'mobile');
  assert.equal(annMobile.partId, null);

  handle.dispose();
  assert.equal(handle.disposed, true);
});

test('405A: counterexamples reject offline, HTTP 404, abort, unknown variant, corrupt GLB, and path traversal', async () => {
  const harness = createSyntheticNeutralHarness();
  const indexRes = await loadNeutralIndex({
    indexUrl: harness.gallery.indexUrl,
    baseHref: './',
    fetchImpl: harness.fetchImpl,
  });
  const entry = indexRes.items[0].neutralEntry;

  // 1. Offline network error
  const offlineHarness = createSyntheticNeutralHarness({ offline: true });
  await assert.rejects(
    () =>
      loadNeutral(entry, null, {
        fetchImpl: offlineHarness.fetchImpl,
        parseGlb: offlineHarness.parseGlb,
      }),
    (err) => err instanceof NeutralAssetError && err.code === 'OFFLINE'
  );

  // 2. HTTP 404 (no silent redirect to another asset)
  const missingHarness = createSyntheticNeutralHarness({
    httpErrorUrls: new Set([entry.detailUrl]),
  });
  await assert.rejects(
    () =>
      loadNeutral(entry, null, {
        fetchImpl: missingHarness.fetchImpl,
        parseGlb: missingHarness.parseGlb,
      }),
    (err) => err instanceof NeutralAssetError && err.code === 'HTTP_ERROR' && err.detail?.status === 404
  );

  // 3. Pre-aborted and mid-flight abort
  const preAborted = new AbortController();
  preAborted.abort('already_cancelled');
  await assert.rejects(
    () =>
      loadNeutral(entry, preAborted.signal, {
        fetchImpl: harness.fetchImpl,
        parseGlb: harness.parseGlb,
      }),
    (err) => err instanceof NeutralAssetError && err.code === 'ABORTED'
  );

  const slowHarness = createSyntheticNeutralHarness({ delayMs: 50 });
  const midFlight = new AbortController();
  const p = loadNeutral(entry, midFlight.signal, {
    fetchImpl: slowHarness.fetchImpl,
    parseGlb: slowHarness.parseGlb,
  });
  midFlight.abort('switched_selection');
  await assert.rejects(() => p, (err) => err instanceof NeutralAssetError && err.code === 'ABORTED');

  // 4. Unknown variant rejected without fallback to another asset
  await assert.rejects(
    () =>
      loadNeutral(entry, null, {
        variant: 'nonexistent_variant_405a',
        fetchImpl: harness.fetchImpl,
        parseGlb: harness.parseGlb,
      }),
    (err) => err instanceof NeutralAssetError && err.code === 'UNKNOWN_VARIANT'
  );

  // 5. Corrupt GLB rejected
  await assert.rejects(
    () =>
      loadNeutral(entry, null, {
        fetchImpl: harness.fetchImpl,
        parseGlb: async () => {
          throw new NeutralAssetError('GLB_PARSE_ERROR', 'Corrupt GLB payload');
        },
      }),
    (err) => err instanceof NeutralAssetError && err.code === 'GLB_PARSE_ERROR'
  );

  // 6. Traversal and absolute external URLs rejected
  assert.throws(
    () => resolveNeutralAssetUrl('../escape.glb', './'),
    (err) => err instanceof NeutralAssetError && err.code === 'INVALID_URL'
  );
  assert.throws(
    () => resolveNeutralAssetUrl('https://evil.example/asset.glb', './'),
    (err) => err instanceof NeutralAssetError && err.code === 'INVALID_URL'
  );
  assert.equal(
    resolveNeutralAssetUrl('baked/la01_watchtower.lod1.glb', '/chronicles-of-the-cinder-crown/gallery/'),
    '/chronicles-of-the-cinder-crown/gallery/baked/la01_watchtower.lod1.glb'
  );
});

test('405A: opt-in URL params keep legacy default untouched and expose advanced compare + problem toggles', () => {
  const legacyDefault = parseViewerUrlParams('');
  assert.equal(legacyDefault.source, null);
  assert.equal(legacyDefault.neutralIndex, null);
  assert.equal(legacyDefault.compareLegacy, null);
  assert.equal(normalizeSourceMode(legacyDefault.source), 'legacy');

  const optIn = parseViewerUrlParams('?source=neutral&neutralIndex=index.zh-CN.json&compare=legacy&advanced=1');
  assert.equal(optIn.source, 'neutral');
  assert.equal(optIn.neutralIndex, 'index.zh-CN.json');
  assert.equal(optIn.compareLegacy, true);
  assert.equal(optIn.showNonStandard, true);
  assert.equal(optIn.showReplaced, true);

  const vlist = verifyVirtualListWindowing(2700, 640, 58, 6);
  assert.equal(vlist.ok, true);
  assert.ok(vlist.renderedCount < 40);
});

test('405A: gallery smoke check and deterministic fixture 405a.json match byte-for-byte', async () => {
  const report = await runGallerySmokeCheck();
  assert.equal(report.ok, true);
  assert.equal(report.passedCount, 9);
  assert.equal(report.totalChecks, 9);
  assert.equal(report.schemaVersion, NEUTRAL_SOURCE_SCHEMA_VERSION);
  assert.equal(report.webRole, 'presentation_only');
  assert.equal(report.physicsAuthority, 'native_only');

  const fixturePath = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/405a.json');
  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const liveSha = crypto.createHash('sha256').update(JSON.stringify(report)).digest('hex');

  assert.equal(fixture.ticket, '405A');
  assert.equal(fixture.ok, true);
  assert.equal(fixture.sha256, liveSha);
  assert.deepEqual(fixture.checks, report.checks);
});
