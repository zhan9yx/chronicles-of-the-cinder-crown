import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  canonicalJson,
  computeReverseClosure,
  sha256Hex,
} from '../scripts/export/lib/build-cache.mjs';
import {
  AtomicPublishError,
  cleanOrphanManifests,
  readRootIndex,
} from '../scripts/export/lib/atomic-publish.mjs';
import {
  BASELINE_SHA,
  DEFAULT_OUTPUT_PATH,
  bake,
  buildSampleBakeGraph,
  computeMemoryBoundedConcurrency,
  exportBakeFixture,
  loadSemanticTableDigest,
} from '../scripts/export/bake-catalog.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('403A: cold/warm zero-change rebake=0 and shared material change rebakes ONLY reverse-dependency closure', () => {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-403a-t1-'));
  try {
    const cacheDir = path.join(workDir, 'cache');
    const publishRoot = path.join(workDir, 'publish');
    const semanticTableDigest = loadSemanticTableDigest();
    const g1 = buildSampleBakeGraph();

    assert.equal(computeMemoryBoundedConcurrency({ memoryBudgetMb: 1536, perWorkerMb: 512, requestedWorkers: 8 }), 3);

    const cold = bake(g1.assets, 'linux-x64', 'cold', false, {
      cacheDir,
      publishRoot,
      depGraph: g1.depGraph,
      depHashes: g1.depHashes,
      semanticTableDigest,
    });
    assert.equal(cold.ok, true);
    assert.equal(cold.rebakedCount, 4);
    assert.equal(cold.cacheHits, 0);

    // Second run with zero changes must rebake 0 and preserve identical digest
    const warm = bake(g1.assets, 'linux-x64', 'warm', false, {
      cacheDir,
      publishRoot,
      depGraph: g1.depGraph,
      depHashes: g1.depHashes,
      semanticTableDigest,
    });
    assert.equal(warm.ok, true);
    assert.equal(warm.rebakedCount, 0);
    assert.equal(warm.cacheHits, 4);
    assert.equal(warm.rootIndexDigest, cold.rootIndexDigest);

    // Mutate shared material `mat_oak_timber` -> ONLY reverse closure (`asset_oak_chair`, `asset_tavern_hall`) re-baked
    const g2 = buildSampleBakeGraph({ mat_oak_timber: 'oak_v2' });
    const expectedAffected = computeReverseClosure(['mat_oak_timber'], g2.depGraph)
      .filter((id) => id.startsWith('asset_'));
    assert.deepEqual(expectedAffected, ['asset_oak_chair', 'asset_tavern_hall']);

    const inc = bake(g2.assets, 'linux-x64', 'incremental', false, {
      cacheDir,
      publishRoot,
      depGraph: g2.depGraph,
      depHashes: g2.depHashes,
      semanticTableDigest,
    });
    assert.deepEqual(inc.rebakedIds, ['asset_oak_chair', 'asset_tavern_hall']);
    assert.deepEqual(inc.cacheHitIds, ['asset_iron_anvil', 'asset_stone_well']);
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
});

test('403A: interrupted bake resume, corrupt cache self-healing, failure rollback, low disk guard, and orphan cleanup', () => {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-403a-t2-'));
  try {
    const cacheDir = path.join(workDir, 'cache');
    const publishRoot = path.join(workDir, 'publish');
    const semanticTableDigest = loadSemanticTableDigest();
    const g1 = buildSampleBakeGraph();

    // Baseline clean publish
    const baseline = bake(g1.assets, 'linux-x64', 'cold', false, {
      cacheDir,
      publishRoot,
      depGraph: g1.depGraph,
      depHashes: g1.depHashes,
      semanticTableDigest,
    });
    const g1CachedFiles = fs.readdirSync(cacheDir).sort();
    assert.equal(g1CachedFiles.length, 4);
    const liveBefore = readRootIndex(publishRoot);
    assert.equal(liveBefore.manifestDigest, baseline.rootIndexDigest);

    // Simulated failure before root-index swap preserves previous complete root index
    const g2 = buildSampleBakeGraph({ mat_forged_iron: 'iron_v2' });
    assert.throws(
      () =>
        bake(g2.assets, 'linux-x64', 'incremental', false, {
          cacheDir,
          publishRoot,
          depGraph: g2.depGraph,
          depHashes: g2.depHashes,
          semanticTableDigest,
          simulateFailureBeforeSwap: true,
        }),
      (err) => err instanceof AtomicPublishError && err.code === 'INTERRUPTED_BEFORE_SWAP',
    );
    assert.equal(readRootIndex(publishRoot).manifestDigest, liveBefore.manifestDigest);

    // Insufficient disk space fails before swap and preserves previous root index
    assert.throws(
      () =>
        bake(g2.assets, 'linux-x64', 'incremental', false, {
          cacheDir,
          publishRoot,
          depGraph: g2.depGraph,
          depHashes: g2.depHashes,
          semanticTableDigest,
          freeBytesOverride: 512,
        }),
      (err) => err instanceof AtomicPublishError && err.code === 'INSUFFICIENT_DISK_SPACE',
    );
    assert.equal(readRootIndex(publishRoot).manifestDigest, liveBefore.manifestDigest);

    // Orphan manifest cleanup removes the aborted g2 manifest while keeping active g1 manifest
    const cleaned = cleanOrphanManifests(publishRoot);
    assert.equal(cleaned.kept.length, 1);
    assert.ok(cleaned.removedOrphans.length >= 1);
    assert.equal(readRootIndex(publishRoot).manifestDigest, liveBefore.manifestDigest);

    // Corrupt a g1 cache file -> auto-evicted and re-baked with identical digest
    fs.writeFileSync(path.join(cacheDir, g1CachedFiles[0]), 'CORRUPTED_BYTES', 'utf8');
    const healed = bake(g1.assets, 'linux-x64', 'warm', false, {
      cacheDir,
      publishRoot,
      depGraph: g1.depGraph,
      depHashes: g1.depHashes,
      semanticTableDigest,
    });
    assert.equal(healed.corruptEvictions, 1);
    assert.equal(healed.rebakedCount, 1);
    assert.equal(healed.rootIndexDigest, baseline.rootIndexDigest);

    // Mid-bake interrupt + resume produces identical digest
    const rPub = path.join(workDir, 'r_pub');
    const rCache = path.join(workDir, 'r_cache');
    const part1 = bake(g1.assets, 'linux-x64', 'incremental', false, {
      cacheDir: rCache,
      publishRoot: rPub,
      depGraph: g1.depGraph,
      depHashes: g1.depHashes,
      semanticTableDigest,
      interruptAfterCount: 2,
    });
    assert.equal(part1.interrupted, true);
    assert.equal(readRootIndex(rPub), null, 'interrupted bake must not publish partial root index');

    const part2 = bake(g1.assets, 'linux-x64', 'incremental', true, {
      cacheDir: rCache,
      publishRoot: rPub,
      depGraph: g1.depGraph,
      depHashes: g1.depHashes,
      semanticTableDigest,
    });
    assert.equal(part2.ok, true);
    assert.equal(part2.resumedCount, 2);
    assert.equal(part2.rootIndexDigest, baseline.rootIndexDigest);
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
});

test('403A: double-record SHA-256 determinism, fixture parity, tamper detection, and redline checks', () => {
  assert.ok(fs.existsSync(DEFAULT_OUTPUT_PATH), '403a.json fixture must exist');
  const onDisk = JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
  assert.equal(onDisk.ticket, '403A');
  assert.equal(onDisk.baselineSha, BASELINE_SHA);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-403a-fix-'));
  try {
    const out1 = path.join(tmpDir, 'r1.json');
    const out2 = path.join(tmpDir, 'r2.json');
    const p1 = exportBakeFixture(out1);
    const p2 = exportBakeFixture(out2);
    assert.equal(p1.sha256, p2.sha256, 'double-record sha256 must match');
    assert.equal(p1.sha256, onDisk.sha256, 'recomputed sha256 must match committed 403a.json');

    // Negative tamper detection
    const tampered = structuredClone(onDisk);
    tampered.cases[1].rebakedCount = 99;
    const { sha256: claimedHash, ...tamperedCore } = tampered;
    assert.notEqual(
      sha256Hex(canonicalJson(tamperedCore)),
      claimedHash,
      'tampering with 403a.json must invalidate sha256',
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // Redline check: zero spaced middle dot and zero Unicode emoji
  const emojiRe = /\p{Extended_Pictographic}/u;
  const files403a = [
    path.join(REPO_ROOT, 'scripts', 'export', 'lib', 'build-cache.mjs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'lib', 'atomic-publish.mjs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'bake-catalog.mjs'),
    path.join(REPO_ROOT, 'tests', 'seed-403a.test.js'),
  ];
  for (const fp of files403a) {
    const src = fs.readFileSync(fp, 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${fp} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(src), false, `${fp} must not contain Unicode emoji`);
  }
});
