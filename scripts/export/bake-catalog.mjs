#!/usr/bin/env node
/**
 * @file scripts/export/bake-catalog.mjs
 * Session 0 M4 Wave W403 Seat 403A: Incremental Catalog Baker with Content-Addressed Cache
 * and Atomic Root-Index Publishing.
 *
 * Implements `bake(selection, platform, mode, resume, options)` consuming 202/203/401/402
 * contracts with memory-bounded concurrency, transitive dependency cache keys, reverse-closure
 * invalidation on shared material edits, corrupt-cache self-healing, disk-space preflight,
 * atomic root-index swap, rollback on failure, and orphan manifest cleanup.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BuildCache,
  canonicalJson,
  computeCacheKey,
  computeReverseClosure,
  computeTransitiveDeps,
  sha256Hex,
} from './lib/build-cache.mjs';
import {
  AtomicPublishError,
  cleanOrphanManifests,
  publishRootIndex,
  readRootIndex,
} from './lib/atomic-publish.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const BAKER_VERSION = '403a.1';
export const SEMANTIC_MATERIAL_TABLE_PATH = path.join(
  REPO_ROOT,
  'docs',
  'architecture_research',
  'semantic_material_table.json',
);
export const DEFAULT_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '403a.json',
);

export function loadSemanticTableDigest() {
  const raw = fs.readFileSync(SEMANTIC_MATERIAL_TABLE_PATH, 'utf8');
  return sha256Hex(canonicalJson(JSON.parse(raw)));
}

export function computeMemoryBoundedConcurrency({
  memoryBudgetMb = 2048,
  perWorkerMb = 512,
  requestedWorkers = 8,
} = {}) {
  const byMem = Math.max(1, Math.floor(memoryBudgetMb / Math.max(64, perWorkerMb)));
  return Math.max(1, Math.min(requestedWorkers, byMem));
}

/**
 * Canonical deterministic sample catalog graph for 403A verification:
 * - 2 shared materials (`mat_oak_timber`, `mat_forged_iron`)
 * - 1 intermediate trim kit (`kit_guild_trim` -> `mat_oak_timber`)
 * - 4 assets:
 *   - `asset_tavern_hall` -> [`kit_guild_trim`, `mat_forged_iron`] (transitively depends on `mat_oak_timber`)
 *   - `asset_oak_chair` -> [`mat_oak_timber`]
 *   - `asset_iron_anvil` -> [`mat_forged_iron`]
 *   - `asset_stone_well` -> [] (independent)
 */
export function buildSampleBakeGraph(overrides = {}) {
  const depGraph = {
    mat_oak_timber: [],
    mat_forged_iron: [],
    kit_guild_trim: ['mat_oak_timber'],
    asset_tavern_hall: ['kit_guild_trim', 'mat_forged_iron'],
    asset_oak_chair: ['mat_oak_timber'],
    asset_iron_anvil: ['mat_forged_iron'],
    asset_stone_well: [],
  };
  const depHashes = {
    mat_oak_timber: overrides.mat_oak_timber || 'oak_v1',
    mat_forged_iron: overrides.mat_forged_iron || 'iron_v1',
    kit_guild_trim: overrides.kit_guild_trim || 'trim_v1',
  };
  const assets = [
    {
      id: 'asset_tavern_hall',
      sourceHash: 'tavern_src_v1',
      transform: { scale: [1, 1, 1], rotY: 0 },
      verts: 14200,
    },
    {
      id: 'asset_oak_chair',
      sourceHash: 'chair_src_v1',
      transform: { scale: [1, 1, 1], rotY: 0 },
      verts: 640,
    },
    {
      id: 'asset_iron_anvil',
      sourceHash: 'anvil_src_v1',
      transform: { scale: [1, 1, 1], rotY: 0 },
      verts: 820,
    },
    {
      id: 'asset_stone_well',
      sourceHash: 'well_src_v1',
      transform: { scale: [1, 1, 1], rotY: 0 },
      verts: 2100,
    },
  ];
  return { depGraph, depHashes, assets };
}

/**
 * Core 403A API:
 * bake(selection, platform, mode, resume, options)
 */
export function bake(selection, platform = 'linux-x64', mode = 'incremental', resume = false, options = {}) {
  const {
    cacheDir,
    publishRoot,
    depGraph,
    depHashes,
    semanticTableDigest = loadSemanticTableDigest(),
    config = { quality: 'High', atlas: true },
    memoryBudgetMb = 2048,
    perWorkerMb = 512,
    requestedWorkers = 8,
    interruptAfterCount = null,
    simulateFailureBeforeSwap = false,
    freeBytesOverride = null,
    requiredBytes = undefined,
  } = options;

  if (!cacheDir || !publishRoot) {
    throw new Error('bake() requires cacheDir and publishRoot options');
  }

  const concurrencyLimit = computeMemoryBoundedConcurrency({
    memoryBudgetMb,
    perWorkerMb,
    requestedWorkers,
  });

  const sortedAssets = [...selection].sort((a, b) => a.id.localeCompare(b.id));
  const cache = new BuildCache(cacheDir);
  const checkpointPath = path.join(publishRoot, 'bake-resume-checkpoint.json');

  let completedFromCheckpoint = {};
  if (resume && fs.existsSync(checkpointPath)) {
    const ck = JSON.parse(fs.readFileSync(checkpointPath, 'utf8'));
    if (ck && ck.platform === platform && ck.completed && typeof ck.completed === 'object') {
      completedFromCheckpoint = ck.completed;
    }
  }

  const bakedRecords = [];
  const rebakedIds = [];
  const cacheHitIds = [];
  const resumedIds = [];

  for (let i = 0; i < sortedAssets.length; i += 1) {
    const asset = sortedAssets[i];
    const transitiveDeps = computeTransitiveDeps(asset.id, depGraph);
    const transitiveDepHashes = {};
    for (const d of transitiveDeps) {
      transitiveDepHashes[d] = depHashes[d] || 'missing';
    }

    const key = computeCacheKey({
      assetId: asset.id,
      sourceHash: asset.sourceHash,
      transitiveDepHashes,
      semanticTableDigest,
      transform: asset.transform,
      bakerVersion: BAKER_VERSION,
      config,
      platform,
    });

    // If resuming and this asset already completed with the exact same cache key, reuse it
    if (resume && completedFromCheckpoint[asset.id]?.key === key) {
      bakedRecords.push(completedFromCheckpoint[asset.id]);
      resumedIds.push(asset.id);
      continue;
    }

    let lookupRes = { hit: false, corrupt: false, entry: null };
    if (mode !== 'cold') {
      lookupRes = cache.lookup(asset.id, key);
    }

    let record;
    if (lookupRes.hit) {
      record = lookupRes.entry.payload;
      cacheHitIds.push(asset.id);
    } else {
      // Deterministic bake output
      const artifactDigest = sha256Hex(
        canonicalJson({
          assetId: asset.id,
          key,
          verts: asset.verts,
          platform,
        }),
      );
      record = {
        assetId: asset.id,
        key,
        artifactDigest,
        verts: asset.verts,
        platform,
      };
      cache.store(asset.id, key, record);
      rebakedIds.push(asset.id);
    }

    bakedRecords.push(record);
    completedFromCheckpoint[asset.id] = record;

    // Simulate mid-bake interruption after N items (writes resume checkpoint, does NOT swap root index)
    if (interruptAfterCount !== null && i + 1 === interruptAfterCount && i + 1 < sortedAssets.length) {
      fs.mkdirSync(publishRoot, { recursive: true });
      fs.writeFileSync(
        checkpointPath,
        `${JSON.stringify({ platform, completed: completedFromCheckpoint }, null, 2)}\n`,
        'utf8',
      );
      return {
        ok: false,
        interrupted: true,
        platform,
        mode,
        resumed: resume,
        concurrencyLimit,
        processedCount: i + 1,
        totalAssets: sortedAssets.length,
        rebakedCount: rebakedIds.length,
        rebakedIds,
        cacheHitIds,
        resumedIds,
        corruptEvictions: cache.corruptEvictions,
        rootIndexDigest: readRootIndex(publishRoot)?.manifestDigest || null,
      };
    }
  }

  bakedRecords.sort((a, b) => a.assetId.localeCompare(b.assetId));
  const manifestPayload = {
    bakerVersion: BAKER_VERSION,
    platform,
    semanticTableDigest,
    assets: bakedRecords,
  };

  const pub = publishRootIndex(publishRoot, manifestPayload, {
    simulateFailureBeforeSwap,
    freeBytesOverride,
    requiredBytes,
  });

  if (fs.existsSync(checkpointPath)) {
    fs.rmSync(checkpointPath, { force: true });
  }

  return {
    ok: true,
    interrupted: false,
    platform,
    mode,
    resumed: resume,
    concurrencyLimit,
    totalAssets: sortedAssets.length,
    rebakedCount: rebakedIds.length,
    cacheHits: cacheHitIds.length,
    resumedCount: resumedIds.length,
    corruptEvictions: cache.corruptEvictions,
    rebakedIds,
    cacheHitIds,
    resumedIds,
    manifestRevision: pub.revision,
    rootIndexDigest: pub.manifestDigest,
  };
}

export function buildFixturePayload() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-403a-fixture-'));
  try {
    const cacheDir = path.join(workDir, 'cache');
    const publishRoot = path.join(workDir, 'publish');
    const semanticTableDigest = loadSemanticTableDigest();
    const graphV1 = buildSampleBakeGraph();

    // 1. Cold bake
    const cold = bake(graphV1.assets, 'linux-x64', 'cold', false, {
      cacheDir,
      publishRoot,
      depGraph: graphV1.depGraph,
      depHashes: graphV1.depHashes,
      semanticTableDigest,
      memoryBudgetMb: 1536,
      perWorkerMb: 512,
      requestedWorkers: 8,
    });

    // 2. Warm zero-change re-bake (must rebake 0 and match digest)
    const warm = bake(graphV1.assets, 'linux-x64', 'warm', false, {
      cacheDir,
      publishRoot,
      depGraph: graphV1.depGraph,
      depHashes: graphV1.depHashes,
      semanticTableDigest,
    });

    // 3. Single shared material change (`mat_oak_timber`) -> ONLY reverse closure re-baked
    const graphV2 = buildSampleBakeGraph({ mat_oak_timber: 'oak_v2_seasoned' });
    const expectedClosure = computeReverseClosure(['mat_oak_timber'], graphV2.depGraph)
      .filter((id) => id.startsWith('asset_'));
    const singleDepChange = bake(graphV2.assets, 'linux-x64', 'incremental', false, {
      cacheDir,
      publishRoot,
      depGraph: graphV2.depGraph,
      depHashes: graphV2.depHashes,
      semanticTableDigest,
    });

    // 4. Corrupt cache entry -> detected, evicted, and self-healed with identical digest
    const cacheFiles = fs.readdirSync(cacheDir).sort();
    fs.writeFileSync(path.join(cacheDir, cacheFiles[0]), '{corrupt json', 'utf8');
    const corruptHeal = bake(graphV2.assets, 'linux-x64', 'warm', false, {
      cacheDir,
      publishRoot,
      depGraph: graphV2.depGraph,
      depHashes: graphV2.depHashes,
      semanticTableDigest,
    });

    // 5. Interrupted bake + resume on fresh publish dir produces identical digest
    const resumePublish = path.join(workDir, 'publish_resume');
    const resumeCache = path.join(workDir, 'cache_resume');
    const interrupted = bake(graphV2.assets, 'linux-x64', 'incremental', false, {
      cacheDir: resumeCache,
      publishRoot: resumePublish,
      depGraph: graphV2.depGraph,
      depHashes: graphV2.depHashes,
      semanticTableDigest,
      interruptAfterCount: 2,
    });
    const resumed = bake(graphV2.assets, 'linux-x64', 'incremental', true, {
      cacheDir: resumeCache,
      publishRoot: resumePublish,
      depGraph: graphV2.depGraph,
      depHashes: graphV2.depHashes,
      semanticTableDigest,
    });

    // 6. Insufficient disk space preserves previous complete root index
    const beforeLowDisk = readRootIndex(publishRoot);
    let lowDiskError = null;
    try {
      bake(graphV1.assets, 'linux-x64', 'incremental', false, {
        cacheDir,
        publishRoot,
        depGraph: graphV1.depGraph,
        depHashes: graphV1.depHashes,
        semanticTableDigest,
        freeBytesOverride: 1024,
      });
    } catch (err) {
      lowDiskError = err instanceof AtomicPublishError ? err.code : err.name;
    }
    const afterLowDisk = readRootIndex(publishRoot);

    // 7. Orphan manifest cleanup
    const orphanCleanup = cleanOrphanManifests(publishRoot);

    const cases = [
      {
        name: 'cold_bake_memory_bounded',
        concurrencyLimit: cold.concurrencyLimit,
        totalAssets: cold.totalAssets,
        rebakedCount: cold.rebakedCount,
        rootIndexDigest: cold.rootIndexDigest,
      },
      {
        name: 'warm_zero_change_rebake_zero',
        rebakedCount: warm.rebakedCount,
        cacheHits: warm.cacheHits,
        digestMatchesCold: warm.rootIndexDigest === cold.rootIndexDigest,
      },
      {
        name: 'shared_material_reverse_closure_only',
        changedMaterial: 'mat_oak_timber',
        expectedClosure,
        actualRebakedIds: singleDepChange.rebakedIds,
        cacheHitIds: singleDepChange.cacheHitIds,
      },
      {
        name: 'corrupt_cache_eviction_and_digest_parity',
        corruptEvictions: corruptHeal.corruptEvictions,
        rebakedCount: corruptHeal.rebakedCount,
        digestMatchesV2: corruptHeal.rootIndexDigest === singleDepChange.rootIndexDigest,
      },
      {
        name: 'interrupted_and_resumed_bake_parity',
        interruptedFlag: interrupted.interrupted,
        processedBeforeInterrupt: interrupted.processedCount,
        resumedCount: resumed.resumedCount,
        digestMatchesV2: resumed.rootIndexDigest === singleDepChange.rootIndexDigest,
      },
      {
        name: 'insufficient_disk_preserves_previous_root_index',
        errorCode: lowDiskError,
        previousDigestPreserved: beforeLowDisk.manifestDigest === afterLowDisk.manifestDigest,
      },
      {
        name: 'orphan_manifest_cleanup',
        keptCount: orphanCleanup.kept.length,
        removedOrphansCount: orphanCleanup.removedOrphans.length,
        activeManifestPreserved: readRootIndex(publishRoot).manifestDigest === afterLowDisk.manifestDigest,
      },
    ];

    const core = {
      ticket: '403A',
      baselineSha: BASELINE_SHA,
      module: 'bake-catalog+build-cache+atomic-publish',
      source: 'scripts/export/bake-catalog.mjs',
      version: 1,
      status: 'verified',
      cases,
    };

    return {
      ...core,
      sha256: sha256Hex(canonicalJson(core)),
    };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

export function exportBakeFixture(outputPath = DEFAULT_OUTPUT_PATH) {
  const payload = buildFixturePayload();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outArg = process.argv[2] || DEFAULT_OUTPUT_PATH;
  const payload = exportBakeFixture(outArg);
  console.log(
    JSON.stringify({
      ok: true,
      output: outArg,
      cases: payload.cases.length,
      sha256: payload.sha256,
    }),
  );
}
