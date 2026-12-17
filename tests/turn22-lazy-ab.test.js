/**
 * @file tests/turn22-lazy-ab.test.js
 * Turn 22 WP-22AB (A9) regression suite for `pack_c11_music_arts_and_collectibles`:
 *   1. Cold isolated import / register / load meshing count (36 -> 0), valid
 *      `descriptorMetrics.json`, and 36-entry dual-LOD `--measure` parity against
 *      pinned pre-migration (`b6b23f0c`) baseline SHA-256 digests.
 *   2. Fresh cold child process confirming 0 `meshWithBakedAO` and 0 `VoxelCraftGrid.set`
 *      calls across import, recursive proxy/getter scan, contract validation,
 *      registration, load, `createInstance()`, and disposal, plus exact export surfaces.
 *   3. `descriptorMetrics.json` schema/hygiene, pack JS static audit, and full 36-entry
 *      `budgetVariant` / bounds / colliders / interactionSockets / instrument attachment
 *      parity.
 *   4. Single-entry lazy build isolation (1 mesh call per cold build), compiled grid
 *      cache reuse, `pack.dispose()` cache eviction without harming live handles,
 *      dual-LOD base/final builds, `getCompiledCollectibleRecord` compatibility, and
 *      invalid-spec / failure no-half-cache guarantees.
 *   5. Offline `inspectPackImports` rejection paths and `sourceDigest` self-exclusion.
 *   6. Runtime `index.js` fail-closed rejection paths on tampered `descriptorMetrics.json`
 *      with 0 mesh and 0 grid write calls.
 *   7. `ResourceScope` ownership, duplicate-entry isolation, manual vs scope disposal,
 *      `onDispose`-only scope, already-disposed scope, throwing scope cleanup, failing
 *      `setLod` rollback, `pack.load` callback cancellation, and `PackLoader` unload.
 */

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  computeEntryInputDigest,
  computePackSourceSummary,
  inspectPackImports,
} from '../scripts/engineering/lib/pack-imports.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { PackLoader } from '../src/content/packs/PackLoader.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const PACK_REGRESSION_CONFIG = Object.freeze({
  packId: 'pack_c11_music_arts_and_collectibles',
  packRelDir: 'src/content/packs/relics_artifacts/music_arts_and_collectibles',
  packRelFromPacks: 'relics_artifacts/music_arts_and_collectibles',
  expectedEntryCount: 36,
  expectedOverrideCount: 36,
  expectedPhase2Count: 28,
  expectedIndexExports: Object.freeze([
    'COLLECTIBLE_SHARED_MATERIAL_KEYS',
    'CURIOS_AND_ART_ENTRIES',
    'CURIOS_AND_ART_SPECS',
    'INSTRUMENT_COLLECTIBLE_SPECS',
    'INSTRUMENT_ENTRIES',
    'NINE_CANONICAL_POLITY_IDS',
    'PACK_ID',
    'TEA_AND_BOARDGAME_ENTRIES',
    'TEA_AND_BOARDGAME_SPECS',
    'default',
    'pack',
  ]),
  expectedMesherExports: Object.freeze([
    'CH_EMPTY',
    'CH_GLOSS',
    'CH_MATTE',
    'COLLECTIBLE_PALETTE',
    'COLLECTIBLE_SHARED_MATERIAL_KEYS',
    'CollectibleVoxelGrid',
    'buildCollectibleVisualHandle',
    'clearCompiledCollectibleCache',
    'getCompiledCollectibleRecord',
    'makeCollectibleEnvelopeBounds',
  ]),
  nonPhase2Ids: Object.freeze([
    'c11_col_bonecarved_backgammon',
    'c11_col_brass_siphon_brewer',
    'c11_col_giltframe_seascape_oil',
    'c11_col_marble_dualtone_chess',
    'c11_col_porcelain_gaiwan_teaset',
    'c11_col_silver_iced_tea_decanter',
    'c11_col_tavern_wood_siege_game',
    'c11_col_walnut_crank_grinder',
  ]),
  sampleIds: Object.freeze([
    'c11_col_birch_carved_panpipes',
    'c11_col_steppe_horsehead_fiddle',
    'c11_col_amber_butterfly_frame',
    'c11_col_giltframe_seascape_oil',
    'c11_col_gilt_tiered_pastry_stand',
    'c11_col_marble_dualtone_chess',
  ]),
});

// Pinned pre-migration baseline (`b6b23f0c`, import=36) parity anchors.
// Update together only when intentional collectible geometry or descriptor edits occur.
const BASELINE_ENTRY_IDS_SHA =
  '6f9a0649cc30627b9604e65bba5fb1badef8c8f66638fe0f0d9c65e71aeebb7e';
const BASELINE_PACK_ORDER_IDS_SHA =
  'c45fb6e73cf5ab3ba33743478acd443c9447da93ecacb9f1f82b2c0ccba0600d';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  '184afc37eedbe15c4023aaa225391b6aeb37d321bba1558497f3ca1fffa9be2d';
const BASELINE_BASE_LOD0_SHA =
  '666eca59a2174f8220f3178841f46645f72424b97118d30a4250619d58980fa8';
const BASELINE_BASE_LOD1_SHA =
  '3b1d9f2731ef64bc1aa06aa0a10d730ce86fc8d48fd67189615db03d8cee1805';
const BASELINE_FINAL_LOD0_SHA =
  '4fae65fa3a9003369fc9e70ed89c0bb3e277a3dbbef42b1f3cab10c958412f2e';
const BASELINE_FINAL_LOD1_SHA =
  '5c9b7fe17c46491b3c5b9c000c28f60172569191bfbeb43e46d7da65e7c35475';
const BASELINE_INSTRUMENT_ATTACHMENTS_SHA =
  'e933604ba5f789985f546e2bf6b96dccea90880172a75865b008c43545858d62';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const MESHER_PATH = path.join(PACK_DIR, 'collectibleVoxelMesher.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-pack-imports.mjs');
const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');
const VALIDATORS_PATH = path.join(REPO_ROOT, 'src/contracts/validators.js');

function readDiskMetrics() {
  return JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function canonicalize(value) {
  if (value === null || value === undefined || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalize);
  const out = {};
  for (const key of Object.keys(value).sort()) {
    const v = value[key];
    if (typeof v === 'function') continue;
    out[key] = canonicalize(v);
  }
  return out;
}

function sha256Json(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function maxBoundsDiff(a, b) {
  let worst = 0;
  for (const corner of ['min', 'max']) {
    for (const axis of ['x', 'y', 'z']) {
      const diff = Math.abs(a[corner][axis] - b[corner][axis]);
      if (diff > worst) worst = diff;
    }
  }
  return worst;
}

function withKernelCounters(fn) {
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
  let meshCalls = 0;
  let setCalls = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function countedMesh(...args) {
    meshCalls += 1;
    return meshDesc.value.apply(this, args);
  };
  VoxelCraftGrid.prototype.set = function countedSet(...args) {
    setCalls += 1;
    return setDesc.value.apply(this, args);
  };
  try {
    const value = fn(() => ({ meshCalls, setCalls }));
    return { value, meshCalls, setCalls };
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
    Object.defineProperty(VoxelCraftGrid.prototype, 'set', setDesc);
  }
}

function runIsolatedNode(code, extraArgs = [], env = {}) {
  const stdout = execFileSync(
    process.execPath,
    [...extraArgs, '--input-type=module', '-e', code],
    {
      cwd: REPO_ROOT,
      env: { ...process.env, ...env },
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    }
  );
  return stdout.trim();
}

test('WP-22AB cold-import probe reports 0 mesh calls, valid metrics, and 144/144 dual-LOD parity with pinned baseline', () => {
  const report = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    requireMetrics: true,
    measure: true,
    timeoutMs: 60000,
  });

  assert.equal(report.ok, true, `Expected clean report, violations=${JSON.stringify(report.violations)}`);
  assert.equal(report.isolated, true);
  assert.equal(report.cold, true);
  assert.equal(report.probeRestored, true);
  assert.equal(report.countsComplete, true);
  assert.deepEqual(report.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.equal(report.entryCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.uniqueEntryCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.registeredCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.loadedInstanceCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.loadDisposed, true);
  assert.equal(report.contractValidation.ok, true);
  assert.deepEqual(report.structureAudit.proxyPaths, []);
  assert.deepEqual(report.structureAudit.getterPaths, []);
  assert.equal(report.overrideSummary.overriddenCount, PACK_REGRESSION_CONFIG.expectedOverrideCount);
  assert.equal(report.overrideSummary.entriesWithDistinctBuildVisual, 36);
  assert.equal(report.descriptorMetrics.status, 'valid');
  assert.equal(report.descriptorMetrics.ok, true);
  assert.equal(report.descriptorMetrics.rowCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.deepEqual(report.descriptorMetrics.errors, []);

  assert.deepEqual(report.measureSummary, {
    totalEntries: 36,
    selectedEntries: 36,
    filteredById: false,
    measuredEntries: 36,
    failedEntries: 0,
    baseMeasuredEntries: 36,
    finalMeasuredEntries: 36,
    skippedNoBuildVisual: 0,
    totalMeshCalls: 144,
  });

  assert.deepStrictEqual(readDiskMetrics(), report.suggestedDescriptorMetrics);

  const selfExcluded = report.sourceSummary.excludedFiles.some(
    (item) => item.path === 'descriptorMetrics.json' && item.reason === 'self_reference'
  );
  assert.equal(selfExcluded, true, 'descriptorMetrics.json must be excluded as self_reference from sourceDigest');
  assert.equal(report.sourceSummary.unresolvedImports.length, 0);

  const entryIds = report.entries.map((e) => e.id);
  const descriptorDigests = report.entries.map((e) => [e.id, e.descriptorDigest]);
  const baseLod0 = report.entries.map((e) => [e.id, e.measurement.base.lods['0'].buildHash]);
  const baseLod1 = report.entries.map((e) => [e.id, e.measurement.base.lods['1'].buildHash]);
  const finalLod0 = report.entries.map((e) => [e.id, e.measurement.final.lods['0'].buildHash]);
  const finalLod1 = report.entries.map((e) => [e.id, e.measurement.final.lods['1'].buildHash]);

  assert.equal(sha256Json(entryIds), BASELINE_ENTRY_IDS_SHA);
  assert.equal(sha256Json(descriptorDigests), BASELINE_DESCRIPTOR_DIGESTS_SHA);
  assert.equal(sha256Json(baseLod0), BASELINE_BASE_LOD0_SHA);
  assert.equal(sha256Json(baseLod1), BASELINE_BASE_LOD1_SHA);
  assert.equal(sha256Json(finalLod0), BASELINE_FINAL_LOD0_SHA);
  assert.equal(sha256Json(finalLod1), BASELINE_FINAL_LOD1_SHA);

  const cli = spawnSync(
    process.execPath,
    [CLI_PATH, '--pack', PACK_REGRESSION_CONFIG.packId, '--require-metrics'],
    { cwd: REPO_ROOT, encoding: 'utf8', timeout: 60000 }
  );
  assert.equal(cli.status, 0, `CLI failed: ${cli.stdout}\n${cli.stderr}`);
});

test('WP-22AB fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set across import, scan, register, and load', () => {
  const script = `
    import { types } from 'node:util';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
    import { WorldContentRegistry } from ${JSON.stringify(pathToFileURL(REGISTRY_PATH).href)};
    import { ResourceScope } from ${JSON.stringify(pathToFileURL(SCOPE_PATH).href)};
    import { validateAssetPackDescriptor } from ${JSON.stringify(pathToFileURL(VALIDATORS_PATH).href)};

    const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
    const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
    let meshCalls = 0;
    let setCalls = 0;
    VoxelCraftGrid.prototype.meshWithBakedAO = function (...args) {
      meshCalls += 1;
      return meshDesc.value.apply(this, args);
    };
    VoxelCraftGrid.prototype.set = function (...args) {
      setCalls += 1;
      return setDesc.value.apply(this, args);
    };

    const proxyPaths = [];
    const getterPaths = [];
    const scanObj = (obj, label, seen = new WeakSet()) => {
      if (obj === null || typeof obj !== 'object') return;
      if (types.isProxy(obj)) {
        proxyPaths.push(label);
        return;
      }
      if (seen.has(obj)) return;
      seen.add(obj);
      for (const key of Object.getOwnPropertyNames(obj)) {
        if (Array.isArray(obj) && key === 'length') continue;
        const d = Object.getOwnPropertyDescriptor(obj, key);
        if (!d) continue;
        if (typeof d.get === 'function' || typeof d.set === 'function') {
          getterPaths.push(label + '.' + key);
          continue;
        }
        const val = d.value;
        if (val !== null && typeof val === 'object') {
          scanObj(val, label + '.' + key, seen);
        }
      }
    };

    const mod = await import(${JSON.stringify(pathToFileURL(INDEX_PATH).href)});
    const mesher = await import(${JSON.stringify(pathToFileURL(MESHER_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    const grouped = [
      ...mod.INSTRUMENT_ENTRIES,
      ...mod.CURIOS_AND_ART_ENTRIES,
      ...mod.TEA_AND_BOARDGAME_ENTRIES,
    ];
    for (const e of grouped) {
      scanObj(e, 'grouped[' + e.id + ']');
    }
    const validation = validateAssetPackDescriptor(mod.pack);
    const afterScan = { meshCalls, setCalls, valid: validation.ok };

    const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

    const scope = new ResourceScope('cold_load');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const extraInstances = mod.pack.entries.map((e) => e.createInstance());
    const distinctInstanceIds = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const afterCreateInstance = { meshCalls, setCalls, distinctInstanceIds };

    scope.dispose();
    const afterDispose = { meshCalls, setCalls, disposed: loaded.disposed };

    const nonPhase2 = mod.pack.entries
      .filter((e, i) => e === grouped[i])
      .map((e) => e.id)
      .sort();
    const phase2Count = mod.pack.entries.length - nonPhase2.length;

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      mesherExports: Object.keys(mesher).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      counts: {
        total: mod.pack.entries.length,
        instruments: mod.INSTRUMENT_ENTRIES.length,
        curios: mod.CURIOS_AND_ART_ENTRIES.length,
        tea: mod.TEA_AND_BOARDGAME_ENTRIES.length,
        phase2Count,
      },
      nonPhase2,
      proxyPaths,
      getterPaths,
      afterImport,
      afterScan,
      afterRegister,
      afterLoad,
      afterCreateInstance,
      afterDispose,
    }));
  `;

  const out = JSON.parse(runIsolatedNode(script));
  assert.deepEqual(out.indexExports, [...PACK_REGRESSION_CONFIG.expectedIndexExports]);
  assert.deepEqual(out.mesherExports, [...PACK_REGRESSION_CONFIG.expectedMesherExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0, valid: true });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 36 });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 36 });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 36 });
  assert.deepEqual(out.afterDispose, { meshCalls: 0, setCalls: 0, disposed: true });
  assert.deepEqual(out.counts, {
    total: 36,
    instruments: 12,
    curios: 12,
    tea: 12,
    phase2Count: PACK_REGRESSION_CONFIG.expectedPhase2Count,
  });
  assert.deepEqual(out.nonPhase2, [...PACK_REGRESSION_CONFIG.nonPhase2Ids]);
});

test('WP-22AB descriptorMetrics.json schema, hygiene, pack JS audit, and 36-entry socket/attachment parity', async () => {
  const rawText = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(rawText.includes(' \u00b7 '), false);
  assert.equal(rawText.includes('\u00b7'), false);
  const metricsSmooth = validateNoSmoothPrimitives(rawText, 'descriptorMetrics.json');
  assert.equal(metricsSmooth.ok, true, JSON.stringify(metricsSmooth.errors));
  const metricsHygiene = validateTextHygiene(rawText, 'descriptorMetrics.json');
  assert.equal(metricsHygiene.ok, true, JSON.stringify(metricsHygiene.errors));

  const doc = JSON.parse(rawText);
  assert.deepEqual(Object.keys(doc).sort(), ['packId', 'rows', 'version']);
  assert.equal(doc.version, 1);
  assert.equal(doc.packId, PACK_REGRESSION_CONFIG.packId);
  assert.equal(doc.rows.length, PACK_REGRESSION_CONFIG.expectedEntryCount);

  const rowById = new Map();
  let prevId = null;
  for (const row of doc.rows) {
    assert.deepEqual(Object.keys(row).sort(), ['id', 'inputDigest', 'metrics']);
    assert.match(row.inputDigest, /^[0-9a-f]{64}$/);
    if (prevId !== null) assert.ok(prevId < row.id, `Expected sorted rows, got ${row.id} after ${prevId}`);
    prevId = row.id;
    rowById.set(row.id, row);
  }

  for (const fileName of ['index.js', 'collectibleVoxelMesher.js']) {
    const relFromPacks = `${PACK_REGRESSION_CONFIG.packRelFromPacks}/${fileName}`;
    const repoRelPath = `${PACK_REGRESSION_CONFIG.packRelDir}/${fileName}`;
    const src = fs.readFileSync(path.join(REPO_ROOT, repoRelPath), 'utf8');
    const errs = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
    assert.deepEqual(errs, [], `Unexpected auditPackJsSource errors in ${repoRelPath}`);
    const copyIssues = scanSourceForCopyAndIp(src, repoRelPath);
    assert.deepEqual(copyIssues, [], `Unexpected copy/IP issues in ${repoRelPath}`);
    const hygiene = validateTextHygiene(src, repoRelPath);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    const smooth = validateNoSmoothPrimitives(src, repoRelPath);
    assert.equal(smooth.ok, true, JSON.stringify(smooth.errors));
    assert.equal(src.includes('\u00b7'), false, `${repoRelPath} must contain 0 middle-dots`);
    const parsed = parseModuleImports(src, repoRelPath, REPO_ROOT);
    assert.equal(parsed.dynamicImports.length, 0);
    const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
    assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}`);
  }

  const {
    pack,
    INSTRUMENT_ENTRIES,
    CURIOS_AND_ART_ENTRIES,
    TEA_AND_BOARDGAME_ENTRIES,
  } = await import(pathToFileURL(INDEX_PATH).href);
  const grouped = [...INSTRUMENT_ENTRIES, ...CURIOS_AND_ART_ENTRIES, ...TEA_AND_BOARDGAME_ENTRIES];
  assert.equal(pack.entries.length, 36);
  assert.equal(sha256Json(pack.entries.map((e) => e.id)), BASELINE_PACK_ORDER_IDS_SHA);

  for (let i = 0; i < 36; i += 1) {
    const finalEntry = pack.entries[i];
    const groupEntry = grouped[i];
    const baseEntry = finalEntry.budgetVariant;
    assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
    assert.equal(groupEntry.budgetVariant, baseEntry);

    const row = rowById.get(finalEntry.id);
    assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
    assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
    assert.equal(maxBoundsDiff(baseEntry.colliders[0].bounds, row.metrics.bounds), 0);
    assert.equal(Object.isFrozen(baseEntry.bounds), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
    assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
    assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
    assert.equal(baseEntry.budget.declaredDrawCalls, 2);
    assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
    assert.equal(baseEntry.interactionSockets.length, 2);

    const pedestalSock = baseEntry.interactionSockets[0];
    const interactSock = baseEntry.interactionSockets[1];
    assert.equal(pedestalSock.socketRole, 'relic_appraisal_pedestal');
    assert.equal(
      pedestalSock.approachLocal.position.z,
      Math.round((baseEntry.bounds.max.z + 0.65) * 10000) / 10000
    );
    if (baseEntry.collectibleGroup === 'musical_instruments') {
      assert.equal(interactSock.socketRole, 'instrument_grip_perform');
      assert.equal(interactSock.actorAnchor, baseEntry.instrumentPlayMeta.gripSocket);
      assert.ok(groupEntry.attachmentProfile, `${finalEntry.id} must retain attachmentProfile on INSTRUMENT_ENTRIES`);
      assert.ok(groupEntry.gripSockets, `${finalEntry.id} must retain gripSockets on INSTRUMENT_ENTRIES`);
    } else {
      assert.equal(interactSock.socketRole, 'relic_inspect_or_equip');
      assert.equal(interactSock.actorAnchor, 'hand.R');
    }
  }

  const instAttachments = INSTRUMENT_ENTRIES.map((e) =>
    canonicalize({
      id: e.id,
      interactionSockets: e.interactionSockets,
      instrumentPlayMeta: e.instrumentPlayMeta,
      attachmentProfile: e.attachmentProfile,
      gripSockets: e.gripSockets,
      bvSockets: e.budgetVariant.interactionSockets,
    })
  );
  assert.equal(sha256Json(instAttachments), BASELINE_INSTRUMENT_ATTACHMENTS_SHA);
});

test('WP-22AB single-entry lazy build isolation, cache reuse/eviction, dual-LOD parity, and failure isolation', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack, INSTRUMENT_COLLECTIBLE_SPECS } = await import(pathToFileURL(INDEX_PATH).href);
  const {
    buildCollectibleVisualHandle,
    clearCompiledCollectibleCache,
    getCompiledCollectibleRecord,
  } = await import(pathToFileURL(MESHER_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  clearCompiledCollectibleCache();

  // First cold build for one entry sculpts and meshes only that entry (1 mesh call, >0 set calls).
  const targetId = 'c11_col_birch_carved_panpipes';
  const targetFinal = entryById.get(targetId);
  const targetBase = targetFinal.budgetVariant;
  const scopeA = new ResourceScope('lazy_cache_a');
  const first = withKernelCounters(() => targetBase.buildVisual({ lod: 0, scope: scopeA }));
  assert.equal(first.meshCalls, 1, 'Cold base build must invoke meshWithBakedAO exactly once');
  assert.ok(first.setCalls > 0, 'Cold base build must sculpt voxels on demand');

  // Second build for same entry reuses compiled grid cache (0 set calls, 1 mesh call).
  const second = withKernelCounters(() => targetBase.buildVisual({ lod: 0, scope: scopeA }));
  assert.equal(second.meshCalls, 1);
  assert.equal(second.setCalls, 0, 'Warm base build must reuse compiled grid cache');
  second.value.dispose();

  // pack.dispose() clears compiled cache without harming live handle.
  pack.dispose();
  assert.equal(first.value.isDisposed(), false);
  const lod1Stats = first.value.setLod(1);
  assert.equal(lod1Stats.lod, 1);
  assert.equal(lod1Stats.vertexCount, rowById.get(targetId).metrics.lod1.vertexCount);
  assert.ok(lod1Stats.vertexCount < rowById.get(targetId).metrics.lod0.vertexCount);

  const afterEvict = withKernelCounters(() => targetBase.buildVisual({ lod: 0, scope: scopeA }));
  assert.equal(afterEvict.meshCalls, 1);
  assert.equal(afterEvict.setCalls, first.setCalls, 'Post-dispose build must recompile grid cleanly');
  scopeA.dispose();
  assert.equal(first.value.isDisposed(), true);
  assert.equal(afterEvict.value.isDisposed(), true);

  // Sample dual-LOD parity across all three groups (phase2 + non-phase2).
  for (const id of PACK_REGRESSION_CONFIG.sampleIds) {
    clearCompiledCollectibleCache();
    const finalEntry = entryById.get(id);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_base_${id}_${lodLevel}`);
      const { value: handle, meshCalls } = withKernelCounters(() =>
        baseEntry.buildVisual({ lodLevel, scope })
      );
      assert.equal(meshCalls, 1, `Base build for ${id} LOD${lodLevel} must trigger exactly 1 mesh call`);
      assert.equal(handle.craftTier, 'v2_sculpted');
      const expectedLod = row.metrics[`lod${lodLevel}`];
      assert.equal(maxBoundsDiff(handle.bounds, expectedLod.bounds), 0);
      assert.equal(handle.stats.vertexCount, expectedLod.vertexCount);
      assert.equal(handle.stats.triangleCount, expectedLod.triangleCount);
      assert.equal(handle.stats.quadCount, expectedLod.quadCount);
      assert.equal(handle.stats.drawCalls, expectedLod.drawCalls);
      assert.equal(handle.stats.distinctColorCount, expectedLod.distinctColorCount);
      assert.equal(handle.stats.voxelSizeMeters, expectedLod.voxelSizeMeters);
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      assert.equal(handle.isDisposed(), true);
      assert.equal(handle.disposed, true);
    }

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_final_${id}_${lodLevel}`);
      const { value: handle, meshCalls } = withKernelCounters(() =>
        finalEntry.buildVisual({ lodLevel, scope })
      );
      assert.ok(meshCalls >= 1, `Final build for ${id} LOD${lodLevel} must mesh real geometry`);
      assert.ok(handle && (handle.object3D || handle.buffers));
      assert.notEqual(handle.craftTier, 'v2_sculpted');
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      if (typeof handle.dispose === 'function' && !handle.disposed && !(typeof handle.isDisposed === 'function' && handle.isDisposed())) {
        handle.dispose();
      }
    }

    const cbScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, meshCalls: cbCalls } = withKernelCounters(() =>
      finalEntry.buildVisual({ contractBudget: true, lod: 0, scope: cbScope })
    );
    assert.equal(cbCalls, 1, `contractBudget build for ${id} must delegate to base factory (1 mesh call)`);
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    cbScope.dispose();
    assert.equal(cbHandle.isDisposed(), true);
  }

  // Invalid spec validation fails closed with 0 mesh/set calls.
  const badCheck = withKernelCounters(() => {
    assert.throws(() => getCompiledCollectibleRecord(null), TypeError);
    assert.throws(() => getCompiledCollectibleRecord({ id: '' }), TypeError);
    assert.throws(
      () => getCompiledCollectibleRecord({ id: 'bad_dims', gridDims: [0, 8, 8], voxelSizeMeters: 0.01, sculpt() {} }),
      RangeError
    );
    assert.throws(
      () => buildCollectibleVisualHandle({ id: 'bad_vs', gridDims: [8, 8, 8], voxelSizeMeters: -0.01, sculpt() {} }),
      RangeError
    );
    assert.throws(
      () => buildCollectibleVisualHandle({ id: 'bad_fn', gridDims: [8, 8, 8], voxelSizeMeters: 0.01 }),
      TypeError
    );
  });
  assert.equal(badCheck.meshCalls, 0);
  assert.equal(badCheck.setCalls, 0);

  // Failure during getCompiledCollectibleRecord or cold buildCollectibleVisualHandle leaves no half-cache.
  clearCompiledCollectibleCache();
  const panpipesSpec = INSTRUMENT_COLLECTIBLE_SPECS[0];
  let sculptCalls = 0;
  const wrappedSpec = {
    ...panpipesSpec,
    sculpt(g, pal) {
      sculptCalls += 1;
      return panpipesSpec.sculpt(g, pal);
    },
  };
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(() => getCompiledCollectibleRecord(wrappedSpec), /simulated_mesh_failure/);
    assert.equal(sculptCalls, 1);
    const recovered = getCompiledCollectibleRecord(wrappedSpec);
    assert.equal(sculptCalls, 2, 'Failed compile must not leave a cached grid entry behind');
    assert.equal(maxBoundsDiff(recovered.bounds, rowById.get(panpipesSpec.id).metrics.bounds), 0);
    assert.equal(recovered.declaredVertices, rowById.get(panpipesSpec.id).metrics.declaredVertices);
    assert.equal(Object.isFrozen(recovered), true);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
    clearCompiledCollectibleCache();
  }
});

test('WP-22AB offline inspectPackImports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22ab-metrics-'));
  const writeCase = (name, obj) => {
    const filePath = path.join(tmpDir, `${name}.json`);
    fs.writeFileSync(filePath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
    return filePath;
  };

  try {
    const missingDoc = cloneJson(baseDoc);
    const removed = missingDoc.rows.pop();
    const missingRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('missing_row', missingDoc),
    });
    assert.equal(missingRes.ok, false);
    assert.equal(missingRes.descriptorMetrics.status, 'incomplete');
    assert.deepEqual(missingRes.descriptorMetrics.missingIds, [removed.id]);

    const extraDoc = cloneJson(baseDoc);
    extraDoc.rows.push({
      id: 'c11_col_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c11_col_zzz_nonexistent'), true);

    const dupDoc = cloneJson(baseDoc);
    dupDoc.rows.splice(1, 0, cloneJson(dupDoc.rows[0]));
    const dupRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('dup_row', dupDoc),
    });
    assert.equal(dupRes.ok, false);
    assert.equal(dupRes.descriptorMetrics.errors.some((e) => e.code === 'duplicate_metrics_row_id'), true);

    const unsortedDoc = cloneJson(baseDoc);
    [unsortedDoc.rows[0], unsortedDoc.rows[1]] = [unsortedDoc.rows[1], unsortedDoc.rows[0]];
    const unsortedRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('unsorted', unsortedDoc),
    });
    assert.equal(unsortedRes.ok, false);
    assert.equal(unsortedRes.descriptorMetrics.errors.some((e) => e.code === 'unsorted_metrics_rows'), true);

    const staleDoc = cloneJson(baseDoc);
    const oldHex = staleDoc.rows[0].inputDigest;
    staleDoc.rows[0].inputDigest = `${oldHex[0] === 'a' ? 'b' : 'a'}${oldHex.slice(1)}`;
    const staleRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('stale', staleDoc),
    });
    assert.equal(staleRes.ok, false);
    assert.equal(staleRes.descriptorMetrics.status, 'stale');
    assert.deepEqual(staleRes.descriptorMetrics.staleIds, [staleDoc.rows[0].id]);

    const wrongPackDoc = cloneJson(baseDoc);
    wrongPackDoc.packId = 'pack_wrong_id';
    const wrongPackRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('wrong_pack', wrongPackDoc),
    });
    assert.equal(wrongPackRes.ok, false);
    assert.equal(wrongPackRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_pack_id_mismatch'), true);

    const wrongVerDoc = cloneJson(baseDoc);
    wrongVerDoc.version = 2;
    const wrongVerRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('wrong_ver', wrongVerDoc),
    });
    assert.equal(wrongVerRes.ok, false);
    assert.equal(wrongVerRes.descriptorMetrics.errors.some((e) => e.code === 'invalid_metrics_version'), true);

    const extraKeyDoc = cloneJson(baseDoc);
    extraKeyDoc.unexpected = true;
    const extraKeyRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_key', extraKeyDoc),
    });
    assert.equal(extraKeyRes.ok, false);
    assert.equal(extraKeyRes.descriptorMetrics.errors.some((e) => e.code === 'unexpected_metrics_key'), true);

    const driftDoc = cloneJson(baseDoc);
    driftDoc.rows[0].metrics.bounds.max.y += 0.05;
    const driftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('bounds_drift', driftDoc),
    });
    assert.equal(driftRes.ok, false);
    assert.equal(driftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const vertDriftDoc = cloneJson(baseDoc);
    vertDriftDoc.rows[0].metrics.declaredVertices += 4;
    const vertDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('verts_drift', vertDriftDoc),
    });
    assert.equal(vertDriftRes.ok, false);
    assert.equal(vertDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const lodDriftDoc = cloneJson(baseDoc);
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c11_col_birch_carved_panpipes');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c11_col_birch_carved_panpipes'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c11_nonexistent_pack');
    assert.equal(unknownPackRes.ok, false);
    assert.equal(unknownPackRes.reason, 'unknown_or_disabled_pack');

    // Verify sourceDigest ignores descriptorMetrics.json edits and updates on source edits.
    const packsCopy = path.join(tmpDir, 'packs');
    const miniDir = path.join(packsCopy, 'mini');
    fs.mkdirSync(miniDir, { recursive: true });
    fs.writeFileSync(path.join(miniDir, 'spec.js'), 'export const V = 1;\n', 'utf8');
    fs.writeFileSync(
      path.join(miniDir, 'index.js'),
      'import { V } from "./spec.js";\nimport m from "./descriptorMetrics.json" with { type: "json" };\nexport const x = [V, m.version];\n',
      'utf8'
    );
    fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1}\n', 'utf8');
    const rec = { packId: 'mini', resolvedUrl: pathToFileURL(path.join(miniDir, 'index.js')).href };
    const s1 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1,"rows":[]}\n', 'utf8');
    const s2 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    assert.equal(s1.sourceDigest, s2.sourceDigest);
    assert.equal(computeEntryInputDigest(s1, 'a'), computeEntryInputDigest(s2, 'a'));
    fs.writeFileSync(path.join(miniDir, 'spec.js'), 'export const V = 2;\n', 'utf8');
    const s3 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    assert.notEqual(s1.sourceDigest, s3.sourceDigest);
    assert.notEqual(computeEntryInputDigest(s1, 'a'), computeEntryInputDigest(s3, 'a'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('WP-22AB runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c11_col_zzz_extra',
    inputDigest: '1'.repeat(64),
    metrics: cloneJson(baseDoc.rows[0].metrics),
  });
  cases.extra_row = { source: JSON.stringify(extra), expect: /Unexpected descriptorMetrics\.json row/ };

  const dup = cloneJson(baseDoc);
  dup.rows.splice(1, 0, cloneJson(dup.rows[0]));
  cases.duplicate_row = { source: JSON.stringify(dup), expect: /Duplicate descriptorMetrics\.json row/ };

  const unsorted = cloneJson(baseDoc);
  [unsorted.rows[0], unsorted.rows[1]] = [unsorted.rows[1], unsorted.rows[0]];
  cases.unsorted = { source: JSON.stringify(unsorted), expect: /Unsorted descriptorMetrics\.json rows/ };

  const badVer = cloneJson(baseDoc);
  badVer.version = 2;
  cases.bad_version = { source: JSON.stringify(badVer), expect: /Unsupported .* version/ };

  const badPack = cloneJson(baseDoc);
  badPack.packId = 'pack_other';
  cases.bad_pack = { source: JSON.stringify(badPack), expect: /Mismatched descriptorMetrics\.json packId/ };

  const badKey = cloneJson(baseDoc);
  badKey.extraField = 1;
  cases.unexpected_key = { source: JSON.stringify(badKey), expect: /Unexpected key/ };

  const badDigest = cloneJson(baseDoc);
  badDigest.rows[0].inputDigest = 'not-a-sha256';
  cases.bad_digest = { source: JSON.stringify(badDigest), expect: /Invalid inputDigest/ };

  const inverted = cloneJson(baseDoc);
  inverted.rows[0].metrics.bounds.min.y = inverted.rows[0].metrics.bounds.max.y + 1;
  cases.inverted_bounds = { source: JSON.stringify(inverted), expect: /Inverted bounds/ };

  const missingCoord = cloneJson(baseDoc);
  delete missingCoord.rows[0].metrics.bounds.max.z;
  cases.missing_coord = { source: JSON.stringify(missingCoord), expect: /Missing required property/ };

  const badVerts = cloneJson(baseDoc);
  badVerts.rows[0].metrics.declaredVertices = -1;
  cases.negative_verts = { source: JSON.stringify(badVerts), expect: /non-negative safe integer/ };

  const badDrawCalls = cloneJson(baseDoc);
  badDrawCalls.rows[0].metrics.declaredDrawCalls = 3;
  cases.wrong_draw_calls = { source: JSON.stringify(badDrawCalls), expect: /declaredDrawCalls mismatch/ };

  const badVs = cloneJson(baseDoc);
  badVs.rows[0].metrics.voxelSizeMeters = 0.099;
  cases.mismatched_vs = { source: JSON.stringify(badVs), expect: /voxelSizeMeters mismatch/ };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c11_music_arts_and_collectibles","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22ab-runtime-'));
  const casesPath = path.join(tmpDir, 'cases.json');
  const hookPath = path.join(tmpDir, 'hook.mjs');
  const registerPath = path.join(tmpDir, 'register.mjs');
  fs.writeFileSync(
    casesPath,
    JSON.stringify(
      Object.fromEntries(Object.entries(cases).map(([k, v]) => [k, { source: v.source ?? null, missing: Boolean(v.missing) }]))
    ),
    'utf8'
  );
  fs.writeFileSync(
    hookPath,
    `
      import fs from 'node:fs';
      const CASES = JSON.parse(fs.readFileSync(${JSON.stringify(casesPath)}, 'utf8'));
      export async function resolve(specifier, context, nextResolve) {
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?wp22ab_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('wp22ab_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?wp22ab_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?wp22ab_case=')) {
          const tag = new URL(url).searchParams.get('wp22ab_case');
          const spec = CASES[tag];
          if (!spec || spec.missing) {
            throw new Error('missing_metrics_fixture:' + tag);
          }
          return { format: 'json', shortCircuit: true, source: spec.source };
        }
        return nextLoad(url, context);
      }
    `,
    'utf8'
  );
  fs.writeFileSync(
    registerPath,
    `import { register } from 'node:module'; register(${JSON.stringify(pathToFileURL(hookPath).href)});\n`,
    'utf8'
  );

  try {
    const runner = `
      import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
      const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
      const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
      let meshCalls = 0;
      let setCalls = 0;
      VoxelCraftGrid.prototype.meshWithBakedAO = function (...args) { meshCalls += 1; return meshDesc.value.apply(this, args); };
      VoxelCraftGrid.prototype.set = function (...args) { setCalls += 1; return setDesc.value.apply(this, args); };
      const names = ${JSON.stringify(Object.keys(cases))};
      const baseUrl = ${JSON.stringify(pathToFileURL(INDEX_PATH).href)};
      const results = {};
      for (const name of names) {
        const m0 = meshCalls;
        const s0 = setCalls;
        try {
          await import(baseUrl + '?wp22ab_case=' + encodeURIComponent(name));
          results[name] = { threw: false, message: null, meshCalls: meshCalls - m0, setCalls: setCalls - s0 };
        } catch (err) {
          results[name] = {
            threw: true,
            message: err instanceof Error ? err.message : String(err),
            meshCalls: meshCalls - m0,
            setCalls: setCalls - s0,
          };
        }
      }
      console.log(JSON.stringify(results));
    `;
    const results = JSON.parse(runIsolatedNode(runner, ['--import', pathToFileURL(registerPath).href]));
    for (const [name, spec] of Object.entries(cases)) {
      const res = results[name];
      assert.equal(res.threw, true, `Case "${name}" must reject during import`);
      assert.match(res.message, spec.expect, `Case "${name}" unexpected error: ${res.message}`);
      assert.equal(res.meshCalls, 0, `Case "${name}" must perform 0 mesh calls`);
      assert.equal(res.setCalls, 0, `Case "${name}" must perform 0 grid.set calls`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('WP-22AB ResourceScope ownership, duplicate-entry isolation, throwing scopes, setLod rollback, and PackLoader unload', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { clearCompiledCollectibleCache } = await import(pathToFileURL(MESHER_PATH).href);

  // pack.load manual dispose unregisters callbacks from long-lived scope.
  const loadScope = new ResourceScope('wp22ab_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(loadScope.dispose().errors.length, 0);

  // Two base visuals for the same entry in one scope share ref-counted materials and dispose independently.
  const baseEntry = pack.entries.find((e) => e.id === 'c11_col_amber_butterfly_frame').budgetVariant;
  const dupScope = new ResourceScope('wp22ab_dup');
  const h1 = baseEntry.buildVisual({ lod: 0, scope: dupScope });
  const h2 = baseEntry.buildVisual({ lod: 0, scope: dupScope });
  assert.notEqual(h1, h2);
  assert.equal(dupScope.getStats().activeCallbacks, 2);
  const mat0 = h1.object3D.children[0].material;
  assert.equal(h2.object3D.children[0].material, mat0);
  h1.dispose();
  assert.equal(h1.isDisposed(), true);
  assert.equal(h1.disposed, true);
  assert.equal(h2.isDisposed(), false);
  assert.equal(mat0.disposed, false, 'Shared material must stay alive while second handle is active');
  assert.equal(dupScope.getStats().activeCallbacks, 1);
  h1.dispose();
  const dupReport = dupScope.dispose();
  assert.equal(dupReport.errors.length, 0);
  assert.equal(h2.isDisposed(), true);
  assert.equal(h2.disposed, true);
  assert.equal(mat0.disposed, true);
  assert.equal(dupScope.getStats().activeHandles, 0);
  assert.equal(dupScope.getStats().activeCallbacks, 0);

  // Failing setLod preserves the previous LOD and leaves no leaked geometry.
  const lodScope = new ResourceScope('wp22ab_lod_rollback');
  const hLod = baseEntry.buildVisual({ lod: 0, scope: lodScope });
  const prevGeos = hLod.object3D.children.map((c) => c.geometry);
  const prevStats = hLod.stats;
  const prevHandles = lodScope.getStats().activeHandles;
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  VoxelCraftGrid.prototype.meshWithBakedAO = function failLod() {
    throw new Error('simulated_setlod_failure');
  };
  try {
    assert.throws(() => hLod.setLod(1), /simulated_setlod_failure/);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.equal(hLod.lod, 0);
  assert.equal(hLod.stats, prevStats);
  assert.equal(prevGeos.every((g) => !g.disposed), true);
  assert.equal(lodScope.getStats().activeHandles, prevHandles);
  hLod.dispose();
  assert.equal(lodScope.getStats().activeHandles, 0);
  assert.equal(lodScope.dispose().errors.length, 0);

  // Minimal onDispose-only scope cancels callback on manual dispose.
  const callbacks = new Set();
  let cancels = 0;
  const miniScope = {
    disposed: false,
    onDispose(fn) {
      callbacks.add(fn);
      return () => {
        cancels += 1;
        callbacks.delete(fn);
      };
    },
  };
  const hMini = baseEntry.buildVisual({ lod: 0, scope: miniScope });
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.isDisposed(), true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('wp22ab_dead');
  deadScope.dispose();
  const hDead = baseEntry.buildVisual({ lod: 0, scope: deadScope });
  assert.equal(hDead.isDisposed(), false);
  hDead.dispose();
  assert.equal(hDead.isDisposed(), true);

  // Throwing trackGeometry disposes previously retained handles and freshly built geometries.
  const trackedResources = [];
  let trackCount = 0;
  const throwingScope = {
    disposed: false,
    retain(res) {
      trackedResources.push(res);
      return {
        value: res,
        release() {
          if (typeof res.dispose === 'function') res.dispose();
        },
      };
    },
    trackGeometry(geo) {
      trackCount += 1;
      trackedResources.push(geo);
      if (trackCount === 2) {
        throw new Error('simulated_track_geometry_error');
      }
      return {
        release() {
          geo.dispose();
        },
      };
    },
  };
  assert.throws(
    () => baseEntry.buildVisual({ lod: 0, scope: throwingScope }),
    /simulated_track_geometry_error/
  );
  assert.ok(trackedResources.length >= 4);
  assert.equal(trackedResources.every((r) => r.disposed === true), true);

  // PackLoader unload invokes pack.dispose() and clears compiled grid cache.
  clearCompiledCollectibleCache();
  const registry = new PackRegistry();
  const loader = new PackLoader(registry);
  const loadedRec = await loader.loadPack(PACK_REGRESSION_CONFIG.packId);
  const packBase = loadedRec.descriptor.entries[0].budgetVariant;
  const hWarm = withKernelCounters(() => packBase.buildVisual({ lod: 0 }));
  assert.ok(hWarm.setCalls > 0);
  hWarm.value.dispose();
  loader.unloadPack(PACK_REGRESSION_CONFIG.packId);
  const hColdAgain = withKernelCounters(() => packBase.buildVisual({ lod: 0 }));
  assert.equal(hColdAgain.setCalls, hWarm.setCalls, 'PackLoader.unloadPack must clear compiled cache');
  hColdAgain.value.dispose();
  loader.dispose();
});
