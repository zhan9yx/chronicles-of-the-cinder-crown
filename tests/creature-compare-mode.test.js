import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import {
  BUCKET1_CLOUD_REPO_MAP,
  BUCKET1_HOST_PACK_IDS,
  getBucket1ComparisonPairs,
} from '../src/content/packs/fauna/bucket1CloudRepoDelegate.js';
import {
  STUDIO_LIGHT_PRESETS,
  convertHandleToThreeGroup,
  parseViewerUrlParams,
} from '../src/dev/assetViewerApp.js';
import {
  COMPARE_ACTIONS,
  COMPARE_EXPORT_SCHEMA,
  COMPARE_STORAGE_KEY,
  CreatureCompareMode,
  buildVerdictExportPayload,
  computeDualPedestalLayout,
  filterComparisonPairs,
  formatVerdictExportFilename,
  loadVerdictsFromStorage,
  saveVerdictsToStorage,
  summarizeVerdicts,
} from '../src/dev/creatureCompareMode.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

let loadedHostPacks = null;

async function ensureHostPacksLoaded() {
  if (loadedHostPacks) return loadedHostPacks;
  const hostSet = new Set(BUCKET1_HOST_PACK_IDS);
  const packs = [];
  for (const rec of packSources()) {
    if (!hostSet.has(rec.packId)) continue;
    packs.push(await readDescriptor(rec));
  }
  loadedHostPacks = packs;
  return packs;
}

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(k) {
      return store.has(k) ? store.get(k) : null;
    },
    setItem(k, v) {
      store.set(k, String(v));
    },
    removeItem(k) {
      store.delete(k);
    },
  };
}

test('Bucket-1 delegate exposes all 57 comparison pairs without adding dual-variant fields to catalog entries', async () => {
  const packs = await ensureHostPacksLoaded();
  assert.equal(packs.length, 17, 'All 17 Bucket-1 host packs must load');

  const pairs = getBucket1ComparisonPairs();
  const expectedIds = Object.keys(BUCKET1_CLOUD_REPO_MAP);
  assert.equal(expectedIds.length, 57, 'BUCKET1_CLOUD_REPO_MAP must have exactly 57 pairs');
  assert.equal(pairs.length, 57, 'getBucket1ComparisonPairs() must return all 57 pairs');

  for (let i = 0; i < pairs.length; i += 1) {
    const p = pairs[i];
    assert.equal(p.index, i, `Pair index mismatch at ${i}`);
    assert.equal(p.legacyId, expectedIds[i]);
    assert.equal(p.cloudId, BUCKET1_CLOUD_REPO_MAP[expectedIds[i]]);
    assert.equal(typeof p.legacyName, 'string');
    assert.ok(p.legacyName.length > 0, `Missing legacyName for ${p.legacyId}`);
    assert.equal(typeof p.legacyCategory, 'string');
    assert.ok(p.legacyCategory.length > 0, `Missing legacyCategory for ${p.legacyId}`);
    assert.equal(typeof p.cloudName, 'string');
    assert.ok(p.cloudName.length > 0, `Missing cloudName for ${p.cloudId}`);
    assert.equal(typeof p.legacyBuildVisual, 'function', `Missing legacyBuildVisual for ${p.legacyId}`);
    assert.equal(typeof p.cloudBuildVisual, 'function', `Missing cloudBuildVisual for ${p.legacyId}`);
    assert.notEqual(
      p.legacyBuildVisual,
      p.cloudBuildVisual,
      `legacyBuildVisual and cloudBuildVisual must be distinct for ${p.legacyId}`
    );
    assert.ok('motionProfile' in p, `Pair ${p.legacyId} must expose motionProfile field`);
  }

  // Verify zero dual-variant catalog regressions across all 17 host packs
  for (const pack of packs) {
    for (const entry of pack.entries || []) {
      if (!BUCKET1_CLOUD_REPO_MAP[entry.id]) continue;
      assert.equal(entry.styleVariants, undefined, `${entry.id} must not expose styleVariants`);
      assert.equal(entry.variantB, undefined, `${entry.id} must not expose variantB`);
      assert.equal(entry.hasDualVariant, undefined, `${entry.id} must not expose hasDualVariant`);
    }
  }
});

test('All 57/57 Bucket-1 pairs build BOTH legacyBuildVisual and cloudBuildVisual with distinct non-empty geometries', async () => {
  await ensureHostPacksLoaded();
  const pairs = getBucket1ComparisonPairs();
  assert.equal(pairs.length, 57);

  let legacyPassed = 0;
  let cloudPassed = 0;
  let distinctCount = 0;

  for (const pair of pairs) {
    const legacyHandle = pair.legacyBuildVisual({
      lodLevel: 0,
      motionFit: pair.legacyMotionFit ?? undefined,
      motionProfile: pair.motionProfile,
      availableActions: pair.availableActions,
    });
    const legacyConverted = convertHandleToThreeGroup(legacyHandle, false, 0, {
      id: pair.legacyId,
      name: pair.legacyName,
      category: pair.legacyCategory,
      creatureMeta: pair.creatureMeta,
    });

    const cloudHandle = pair.cloudBuildVisual({ lodLevel: 0 });
    const cloudConverted = convertHandleToThreeGroup(cloudHandle, false, 0, {
      id: pair.cloudId,
      name: pair.cloudName,
      category: pair.legacyCategory,
    });

    assert.equal(legacyConverted.isDataOnly, false, `Legacy ${pair.legacyId} must not be data-only`);
    assert.equal(cloudConverted.isDataOnly, false, `Cloud ${pair.cloudId} must not be data-only`);
    assert.ok(legacyConverted.stats.totalVertices > 0, `Legacy ${pair.legacyId} has 0 vertices`);
    assert.ok(legacyConverted.stats.drawCalls > 0, `Legacy ${pair.legacyId} has 0 meshes/drawCalls`);
    assert.ok(cloudConverted.stats.totalVertices > 0, `Cloud ${pair.cloudId} has 0 vertices`);
    assert.ok(cloudConverted.stats.drawCalls > 0, `Cloud ${pair.cloudId} has 0 meshes/drawCalls`);

    legacyPassed += 1;
    cloudPassed += 1;

    const legacyGeoSig = `${legacyConverted.stats.totalVertices}:${legacyConverted.stats.totalTriangles}:${legacyConverted.stats.drawCalls}`;
    const cloudGeoSig = `${cloudConverted.stats.totalVertices}:${cloudConverted.stats.totalTriangles}:${cloudConverted.stats.drawCalls}`;
    if (legacyGeoSig !== cloudGeoSig) {
      distinctCount += 1;
    }

    legacyConverted.dispose();
    legacyHandle?.dispose?.();
    cloudConverted.dispose();
    cloudHandle?.dispose?.();
  }

  assert.equal(legacyPassed, 57);
  assert.equal(cloudPassed, 57);
  assert.equal(distinctCount, 57, 'All 57 legacy-vs-cloud pairs must produce distinct geometries');
});

test('computeDualPedestalLayout adapts symmetric non-colliding spacing to creature widths', () => {
  const small = computeDualPedestalLayout({ x: 0.5, y: 0.6, z: 0.7 }, { x: 0.6, y: 0.65, z: 0.8 }, 1.6);
  assert.ok(Math.abs(small.centerDistance - (0.6 + 0.9)) < 1e-6);
  assert.ok(Math.abs(small.spacing - 0.75) < 1e-6);
  assert.ok(small.pedestalRadius < small.spacing, 'Small pedestals must not collide');

  const mammoth = computeDualPedestalLayout({ x: 2.2, y: 3.1, z: 3.4 }, { x: 2.6, y: 3.5, z: 3.9 }, 1.6);
  assert.ok(Math.abs(mammoth.centerDistance - (2.6 + 0.9)) < 1e-6);
  assert.ok(Math.abs(mammoth.spacing - 1.75) < 1e-6);
  assert.ok(mammoth.pedestalRadius < mammoth.spacing, 'Large mount pedestals must not collide');
  assert.ok(mammoth.distance > small.distance, 'Larger creatures must frame farther back');
});

test('Verdict persistence, filtering, summary, and JSON export schema work cleanly', async () => {
  await ensureHostPacksLoaded();
  const pairs = getBucket1ComparisonPairs();
  const storage = createMemoryStorage();

  const initialVerdicts = {
    [pairs[0].legacyId]: { decision: 'keep_legacy', note: 'Old silhouette fits village biome better' },
    [pairs[1].legacyId]: { decision: 'keep_cloud', note: '' },
    [pairs[2].legacyId]: { decision: 'keep_both', note: 'Keep both as wild and armored variants' },
  };
  assert.equal(saveVerdictsToStorage(initialVerdicts, storage), true);
  assert.ok(storage.getItem(COMPARE_STORAGE_KEY), 'Must store under cinder_crown_bucket1_compare_v1');

  const restored = loadVerdictsFromStorage(storage);
  assert.equal(restored[pairs[0].legacyId].decision, 'keep_legacy');
  assert.equal(restored[pairs[0].legacyId].note, 'Old silhouette fits village biome better');
  assert.equal(restored[pairs[1].legacyId].decision, 'keep_cloud');
  assert.equal(restored[pairs[2].legacyId].decision, 'keep_both');

  const summary = summarizeVerdicts(pairs, restored);
  assert.equal(summary.totalPairs, 57);
  assert.equal(summary.decidedCount, 3);
  assert.deepEqual(summary.summary, {
    keep_legacy: 1,
    keep_cloud: 1,
    keep_both: 1,
    undecided: 54,
  });

  assert.equal(filterComparisonPairs(pairs, restored, 'all').length, 57);
  assert.equal(filterComparisonPairs(pairs, restored, 'undecided').length, 54);
  assert.equal(filterComparisonPairs(pairs, restored, 'keep_legacy').length, 1);
  assert.equal(filterComparisonPairs(pairs, restored, 'keep_cloud').length, 1);
  assert.equal(filterComparisonPairs(pairs, restored, 'keep_both').length, 1);

  const payload = buildVerdictExportPayload(pairs, restored, {
    generatedAt: '2026-12-28T15:00:00.000Z',
  });
  assert.equal(payload.schema, COMPARE_EXPORT_SCHEMA);
  assert.equal(payload.generatedAt, '2026-12-28T15:00:00.000Z');
  assert.equal(payload.totalPairs, 57);
  assert.equal(payload.decidedCount, 3);
  assert.deepEqual(payload.summary, {
    keep_legacy: 1,
    keep_cloud: 1,
    keep_both: 1,
    undecided: 54,
  });
  assert.equal(payload.verdicts.length, 57);
  assert.deepEqual(payload.verdicts[0], {
    legacyId: pairs[0].legacyId,
    cloudId: pairs[0].cloudId,
    decision: 'keep_legacy',
    note: 'Old silhouette fits village biome better',
  });
  assert.equal(payload.verdicts[3].decision, null);
  assert.equal(payload.verdicts[3].note, '');

  const filename = formatVerdictExportFilename(new Date('2026-12-28T12:00:00Z'));
  assert.equal(filename, 'bucket1-creature-verdicts-20261228.json');
});

test('CreatureCompareMode drives synchronized dual-rig playback across all 6 actions, speed, pause, and blink', async () => {
  await ensureHostPacksLoaded();
  const pairs = getBucket1ComparisonPairs();

  const mockViewer = {
    wireframe: false,
    showMetricGrid: true,
    showScaleRef: true,
    lightPresetIdx: 0,
    autoSpin: false,
    yaw: 0,
    pitch: 0,
    distance: 4,
    target: new THREE.Vector3(),
    camera: { aspect: 1.6 },
    turntableGroup: new THREE.Group(),
    scaleRefGroup: new THREE.Group(),
    sunLight: { shadow: { camera: { updateProjectionMatrix() {} } } },
    requestRender() {},
    _setStatus() {},
  };

  const mode = new CreatureCompareMode(mockViewer, {
    convertHandleToThreeGroup,
    lightPresets: STUDIO_LIGHT_PRESETS,
  });
  mode.active = true;
  mode.pairs = pairs;
  mode.filteredPairs = pairs;

  const ok = await mode.selectPairById(pairs[0].legacyId);
  assert.equal(ok, true);
  assert.ok(mode.leftRig && mode.rightRig, 'Both left (legacy) and right (cloud) rigs must mount');
  assert.ok(mode.leftRig.slotRoot.position.x < 0, 'Left pedestal must sit at x = -spacing');
  assert.ok(mode.rightRig.slotRoot.position.x > 0, 'Right pedestal must sit at x = +spacing');
  assert.ok(
    Math.abs(mode.leftRig.slotRoot.position.x + mode.rightRig.slotRoot.position.x) < 1e-6,
    'Left and right pedestals must be symmetric around x = 0'
  );

  for (const act of COMPARE_ACTIONS) {
    mode.setAction(act.key);
    assert.equal(mode.activeAction, act.key);
    const res = mode.tick(0.05);
    assert.equal(res.moved, true, `Dual rigs must tick cleanly during action ${act.key}`);
  }

  mode.setSpeed(0.5);
  assert.equal(mode.speed, 0.5);
  const tBefore = mode.clipTime;
  mode.tick(0.1);
  assert.ok(Math.abs(mode.clipTime - tBefore - 0.05) < 1e-6, '0.5x speed must advance clipTime at half rate');

  mode.setBlinkEnabled(false);
  assert.equal(mode.blinkEnabled, false);
  mode.setBlinkEnabled(true, { triggerNow: true });
  assert.equal(mode.blinkEnabled, true);

  mode.setPaused(true);
  const tPaused = mode.clipTime;
  mode.tick(0.1);
  assert.equal(mode.clipTime, tPaused, 'Paused playback must freeze shared clipTime');

  mode.dispose();
  assert.equal(mode.leftRig, null);
  assert.equal(mode.rightRig, null);
});

test('URL parser supports compare57 mode & UI files obey CLAUDE.md §7 (zero monospace, zero spaced middots, zero emoji)', () => {
  assert.equal(parseViewerUrlParams('?compare57=1').compare57, true);
  assert.equal(parseViewerUrlParams('?preset=compare57').compare57, true);
  assert.equal(parseViewerUrlParams('?preset=audit12').compare57, false);

  const css = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/assetViewer.css'), 'utf8');
  const html = fs.readFileSync(path.join(REPO_ROOT, 'asset-viewer.html'), 'utf8');
  const js = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/creatureCompareMode.js'), 'utf8');

  const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
  const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

  assert.equal(/\bmonospace\b|font-mono|ui-monospace/i.test(css), false, 'assetViewer.css must contain zero monospace rules');
  assert.equal(/\bmonospace\b|font-mono|ui-monospace/i.test(html), false, 'asset-viewer.html must contain zero monospace rules');
  assert.equal(SPACED_MIDDOT_RE.test(css), false, 'Zero spaced middot in assetViewer.css');
  assert.equal(SPACED_MIDDOT_RE.test(html), false, 'Zero spaced middot in asset-viewer.html');
  assert.equal(SPACED_MIDDOT_RE.test(js), false, 'Zero spaced middot in creatureCompareMode.js');
  assert.equal(EMOJI_RE.test(css), false, 'Zero emoji in assetViewer.css');
  assert.equal(EMOJI_RE.test(html), false, 'Zero emoji in asset-viewer.html');
  assert.equal(EMOJI_RE.test(js), false, 'Zero emoji in creatureCompareMode.js');

  assert.ok(html.includes('id="btn-creature-compare"'), 'Toolbar entry button must exist');
  assert.ok(html.includes('生物双版对比 (57)'), 'Toolbar button label must match');
  assert.ok(html.includes('id="compare-dock"'), 'Compare bottom dock must exist');
  assert.ok(html.includes('id="compare-sidebar"'), 'Compare sidebar jump list must exist');
  assert.ok(html.includes('导出评审结果 JSON'), 'Export JSON button must exist');
});
