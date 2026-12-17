/**
 * @file tests/turn22-lazy-ae.test.js
 * Turn 22 WP-22AE (A9) regression suite for `pack_c8_artisan_crafts_music_and_alchemy`:
 *   1. Cold isolated import / register / load meshing count (32 -> 0) with valid descriptorMetrics.json.
 *   2. Fresh cold process: 0 meshWithBakedAO and 0 VoxelCraftGrid.set across import, metadata scan,
 *      registration, load, and createInstance, plus export surface and field-count invariants.
 *   3. descriptorMetrics.json schema, hygiene, pack JS audit, 32-entry budgetVariant parity,
 *      and full dual-LOD `--measure` parity against pinned pre-migration (`b6b23f0c`) baseline hashes.
 *   4. Single-entry lazy build isolation (LOD1-first exact 1 mesh call), grid-cache reuse,
 *      final vs contractBudget vs base builds, dual-LOD grounding, and pack.dispose() cache eviction.
 *   5. Offline check-pack-imports rejection paths (missing/extra/duplicate/unsorted/stale/drifted/
 *      bad packId/version/key, absent file, unknown pack, and sourceDigest self-exclusion).
 *   6. Runtime index.js fail-closed rejection (0 mesh / 0 grid.set) on tampered descriptorMetrics.json.
 *   7. Failure isolation (no half-cache), ResourceScope duplicate-entry tracking, manual release,
 *      callback-only scope, throwing scope cleanup, and PackLoader unload.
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
  packId: 'pack_c8_artisan_crafts_music_and_alchemy',
  packRelDir: 'src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy',
  packRelFromPacks: 'relics_artifacts/artisan_crafts_music_and_alchemy',
  expectedEntryCount: 32,
  expectedOverrideCount: 32,
  expectedIndexExports: Object.freeze([
    'ARTISAN_MASTERWORK_ENTRIES',
    'ARTISAN_POLITY_IDS',
    'ARTISAN_SHARED_MATERIAL_KEYS',
    'BASE_CLASSES_USED',
    'default',
    'pack',
  ]),
  expectedEngineExports: Object.freeze([
    'ARTISAN_SHARED_MATERIAL_KEYS',
    'ArtisanVoxelGrid',
    'MAT_EMPTY',
    'MAT_GLOSS',
    'MAT_MATTE',
    'PALETTE',
    'buildArtisanVisualHandle',
    'clearCompiledArtisanCache',
    'getCompiledArtisanRecord',
    'lerpColorHex',
    'makeToneRamp',
    'shadeColor',
  ]),
  nonPhase2Ids: Object.freeze([
    'c8_art_bellows_reed_accordion',
    'c8_art_botanical_herbarium_tome',
    'c8_art_brass_bar_marimba_frame',
    'c8_art_brass_coiled_hunt_horn',
    'c8_art_carved_wood_frame_harp',
    'c8_art_goldthread_brocade_rug',
    'c8_art_oxhide_double_headed_drum',
    'c8_art_pearwood_bentneck_lute',
    'c8_art_purple_bamboo_long_flute',
    'c8_art_six_chord_classical_guitar',
  ]),
  sampleIds: Object.freeze([
    'c8_art_celadon_twin_lug_vase',
    'c8_art_goldthread_brocade_rug',
    'c8_art_pearwood_bentneck_lute',
    'c8_art_aurora_mending_elixir',
    'c8_art_astral_brass_compass',
    'c8_art_botanical_herbarium_tome',
  ]),
});

// Pinned pre-migration baseline (`b6b23f0c`, import=32) parity anchors.
// Update together only when intentional base/override geometry changes occur.
const BASELINE_ENTRY_IDS_SHA =
  '3572b9cd93fab94916e8dce3254755f49f26d288e47b91be4d1d9d411891aa38';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  'a4415a3d230371eb03536259d694366d89997fb1a428b08dcd3a10026284000b';
const BASELINE_BASE_LOD0_SHA =
  'cde4577d5b529c4ab60b805f92f5358ea93940a268c472cdca423585dae9022f';
const BASELINE_BASE_LOD1_SHA =
  '75686c7d4a08c3254645e8d62764894d30be6a0d32523cd00ca2f1f8946fd93f';
const BASELINE_FINAL_LOD0_SHA =
  '43ff112812f169627b626d13a9d8d9671ac6599f364dc5a1a945bfdfa88a4088';
const BASELINE_FINAL_LOD1_SHA =
  'dc882990926fff75ea2e0e9c48f255ab3e2dfa2e89e49054a236a24a227f1b80';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const ENGINE_PATH = path.join(PACK_DIR, 'artisanVoxelMesher.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-pack-imports.mjs');
const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');
const CRAFTS_SPECS_PATH = path.join(PACK_DIR, 'sculptorsCraftsAndMusic.js');

const FORBIDDEN_SMOOTH_WORD_RE =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

function sha256Json(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function readDiskMetrics() {
  return JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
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

async function withMeshCounterAsync(fn) {
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let meshCalls = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function countedMesh(...args) {
    meshCalls += 1;
    return meshDesc.value.apply(this, args);
  };
  try {
    const value = await fn(() => meshCalls);
    return { value, meshCalls };
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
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

test('WP-22AE cold-import probe reports 0 mesh calls across import/register/load with valid descriptorMetrics.json', () => {
  const report = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    requireMetrics: true,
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
  assert.equal(report.descriptorMetrics.status, 'valid');
  assert.equal(report.descriptorMetrics.ok, true);
  assert.equal(report.descriptorMetrics.rowCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.deepEqual(report.descriptorMetrics.errors, []);

  const selfExcluded = report.sourceSummary.excludedFiles.some(
    (item) => item.path === 'descriptorMetrics.json' && item.reason === 'self_reference'
  );
  assert.equal(selfExcluded, true, 'descriptorMetrics.json must be excluded as self_reference');
  assert.deepEqual(report.sourceSummary.unresolvedImports, []);
});

test('WP-22AE fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set across import, metadata scan, register, and load', () => {
  const script = `
    import { types } from 'node:util';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
    import {
      IsekaiRelicAndGuildArtifactBase,
      WorldContentRegistry,
    } from ${JSON.stringify(pathToFileURL(REGISTRY_PATH).href)};
    import { ResourceScope } from ${JSON.stringify(pathToFileURL(SCOPE_PATH).href)};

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
    const eng = await import(${JSON.stringify(pathToFileURL(ENGINE_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.ARTISAN_MASTERWORK_ENTRIES) {
      scanObj(e, 'moduleEntries[' + e.id + ']');
      if (e.budgetVariant) {
        scanObj(e.budgetVariant, 'base[' + e.id + ']');
      }
    }
    const afterScan = { meshCalls, setCalls };

    const registry = new WorldContentRegistry();
    const reg = registerIntoWorldContentRegistry(mod.pack, registry);
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

    const scope = new ResourceScope('cold_load_ae');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const extraInstances = mod.pack.entries.map((e) => e.createInstance());
    const distinctInstanceIds = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const validClassCount = extraInstances.filter((inst) => inst instanceof IsekaiRelicAndGuildArtifactBase).length;
    const matchingIdentityCount = extraInstances.filter((inst, idx) => {
      const e = mod.pack.entries[idx];
      return inst.id === e.id && inst.name === e.name && inst.icon === e.iconRecipe.recipeId;
    }).length;
    const afterCreateInstance = {
      meshCalls,
      setCalls,
      distinctInstanceIds,
      validClassCount,
      matchingIdentityCount,
    };

    scope.dispose();
    mod.pack.dispose();
    const afterDispose = { meshCalls, setCalls, disposed: loaded.disposed };

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    const nonPhase2 = mod.pack.entries
      .filter((e, i) => e === mod.ARTISAN_MASTERWORK_ENTRIES[i])
      .map((e) => e.id)
      .sort();

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      engineExports: Object.keys(eng).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      counts: {
        total: mod.pack.entries.length,
        relic: mod.pack.entries.filter((e) => e.category === 'relic').length,
        weaponTool: mod.pack.entries.filter((e) => e.category === 'weapon_tool').length,
        polities: mod.ARTISAN_POLITY_IDS.length,
      },
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        interactionSockets: countField(mod.pack.entries, 'interactionSockets'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        artisanMasterworkMeta: countField(mod.pack.entries, 'artisanMasterworkMeta'),
        instrumentPlayMeta: countField(mod.pack.entries, 'instrumentPlayMeta'),
        gripSockets: countField(mod.pack.entries, 'gripSockets'),
        attachmentProfile: countField(mod.pack.entries, 'attachmentProfile'),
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
  assert.deepEqual(out.engineExports, [...PACK_REGRESSION_CONFIG.expectedEngineExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 32 });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 32 });
  assert.deepEqual(out.afterCreateInstance, {
    meshCalls: 0,
    setCalls: 0,
    distinctInstanceIds: 32,
    validClassCount: 32,
    matchingIdentityCount: 32,
  });
  assert.deepEqual(out.afterDispose, { meshCalls: 0, setCalls: 0, disposed: true });
  assert.deepEqual(out.counts, { total: 32, relic: 24, weaponTool: 8, polities: 9 });
  assert.deepEqual(out.fieldCounts, {
    bounds: 32,
    colliders: 32,
    interactionSockets: 32,
    iconRecipe: 32,
    artisanMasterworkMeta: 32,
    instrumentPlayMeta: 8,
    gripSockets: 8,
    attachmentProfile: 8,
  });
  assert.deepEqual(out.nonPhase2, [...PACK_REGRESSION_CONFIG.nonPhase2Ids]);
});

test('WP-22AE descriptorMetrics.json schema, hygiene, 32-entry budgetVariant parity, and pinned dual-LOD baseline hashes', async () => {
  const rawText = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(rawText.includes(' \u00b7 '), false);
  assert.equal(rawText.includes('\u00b7'), false);
  assert.equal(FORBIDDEN_SMOOTH_WORD_RE.test(rawText), false);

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

  for (const fileName of ['index.js', 'artisanVoxelMesher.js']) {
    const relFromPacks = `${PACK_REGRESSION_CONFIG.packRelFromPacks}/${fileName}`;
    const repoRelPath = `${PACK_REGRESSION_CONFIG.packRelDir}/${fileName}`;
    const src = fs.readFileSync(path.join(REPO_ROOT, repoRelPath), 'utf8');
    const errs = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
    assert.deepEqual(errs, [], `Unexpected auditPackJsSource errors in ${repoRelPath}`);
    const parsed = parseModuleImports(src, repoRelPath, REPO_ROOT);
    const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
    assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}`);
    assert.equal(validateTextHygiene(src, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(src, repoRelPath).ok, true);
    assert.deepEqual(scanSourceForCopyAndIp(src, repoRelPath), []);
    assert.equal(src.includes(' \u00b7 '), false);
  }

  const { pack, ARTISAN_MASTERWORK_ENTRIES } = await import(pathToFileURL(INDEX_PATH).href);
  assert.equal(pack.entries.length, 32);
  for (let i = 0; i < 32; i += 1) {
    const finalEntry = pack.entries[i];
    const modEntry = ARTISAN_MASTERWORK_ENTRIES[i];
    const baseEntry = finalEntry.budgetVariant;
    assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
    assert.equal(modEntry.budgetVariant, baseEntry);
    const row = rowById.get(finalEntry.id);
    assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
    assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
    assert.equal(maxBoundsDiff(baseEntry.colliders[0].bounds, row.metrics.bounds), 0);
    assert.equal(baseEntry.bounds, baseEntry.colliders[0].bounds);
    assert.equal(Object.isFrozen(baseEntry.bounds), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
    assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
    assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
    assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
    assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
  }

  const measured = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    measure: true,
    requireMetrics: true,
    timeoutMs: 60000,
  });
  assert.equal(measured.ok, true, `Measured probe failed: ${JSON.stringify(measured.violations)}`);
  assert.deepEqual(measured.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.equal(measured.measureSummary.measuredEntries, 32);
  assert.equal(measured.measureSummary.failedEntries, 0);
  assert.equal(measured.measureSummary.baseMeasuredEntries, 32);
  assert.equal(measured.measureSummary.finalMeasuredEntries, 32);
  assert.equal(measured.measureSummary.totalMeshCalls, 128);
  assert.deepEqual(doc, measured.suggestedDescriptorMetrics);

  const sorted = [...measured.entries].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const entry of sorted) {
    assert.equal(entry.measurement.base.lods['0'].bounds.min.y, 0, `${entry.id} base LOD0 grounded`);
    assert.equal(entry.measurement.base.lods['1'].bounds.min.y, 0, `${entry.id} base LOD1 grounded`);
    assert.equal(entry.measurement.final.lods['0'].bounds.min.y, 0, `${entry.id} final LOD0 grounded`);
    assert.equal(entry.measurement.final.lods['1'].bounds.min.y, 0, `${entry.id} final LOD1 grounded`);
  }

  assert.equal(sha256Json(sorted.map((e) => e.id)), BASELINE_ENTRY_IDS_SHA);
  assert.equal(sha256Json(sorted.map((e) => [e.id, e.descriptorDigest])), BASELINE_DESCRIPTOR_DIGESTS_SHA);
  assert.equal(
    sha256Json(sorted.map((e) => [e.id, e.measurement.base.lods['0'].buildHash, e.measurement.base.lods['0'].bounds, e.measurement.base.lods['0'].stats])),
    BASELINE_BASE_LOD0_SHA
  );
  assert.equal(
    sha256Json(sorted.map((e) => [e.id, e.measurement.base.lods['1'].buildHash, e.measurement.base.lods['1'].bounds, e.measurement.base.lods['1'].stats])),
    BASELINE_BASE_LOD1_SHA
  );
  assert.equal(
    sha256Json(sorted.map((e) => [e.id, e.measurement.final.lods['0'].buildHash, e.measurement.final.lods['0'].bounds, e.measurement.final.lods['0'].stats])),
    BASELINE_FINAL_LOD0_SHA
  );
  assert.equal(
    sha256Json(sorted.map((e) => [e.id, e.measurement.final.lods['1'].buildHash, e.measurement.final.lods['1'].bounds, e.measurement.final.lods['1'].stats])),
    BASELINE_FINAL_LOD1_SHA
  );
});

test('WP-22AE single-entry lazy build isolation, LOD1-first 1-call build, cache reuse, and pack.dispose() eviction', () => {
  const script = `
    import assert from 'node:assert/strict';
    import fs from 'node:fs';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { ResourceScope } from ${JSON.stringify(pathToFileURL(SCOPE_PATH).href)};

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

    const { pack } = await import(${JSON.stringify(pathToFileURL(INDEX_PATH).href)});
    assert.equal(meshCalls, 0);
    assert.equal(setCalls, 0);

    const metrics = JSON.parse(fs.readFileSync(${JSON.stringify(METRICS_PATH)}, 'utf8'));
    const rowById = new Map(metrics.rows.map((r) => [r.id, r]));
    const entryById = new Map(pack.entries.map((e) => [e.id, e]));
    const sampleIds = ${JSON.stringify(PACK_REGRESSION_CONFIG.sampleIds)};

    for (const id of sampleIds) {
      const finalEntry = entryById.get(id);
      const baseEntry = finalEntry.budgetVariant;
      const row = rowById.get(id);

      // Build LOD1 first: must trigger exact 1 meshWithBakedAO (no wasted LOD0 mesh).
      const m0 = meshCalls;
      const s0 = setCalls;
      const sc1 = new ResourceScope('lod1_' + id);
      const h1 = baseEntry.buildVisual({ lodLevel: 1, scope: sc1 });
      assert.equal(meshCalls - m0, 1, id + ' LOD1-first must call meshWithBakedAO once');
      assert.ok(setCalls - s0 > 0, id + ' LOD1-first must sculpt target grid');
      assert.equal(h1.craftTier, 'v2_sculpted');
      assert.equal(h1.bounds.min.y, 0);
      assert.equal(h1.stats.vertexCount, row.metrics.lod1.vertexCount);
      sc1.dispose();
      assert.equal(h1.disposed, true);

      // Build LOD0 second: must reuse cached sculpted grid (0 grid.set, exact 1 meshWithBakedAO).
      const m1 = meshCalls;
      const s1 = setCalls;
      const sc0 = new ResourceScope('lod0_' + id);
      const h0 = baseEntry.buildVisual({ lodLevel: 0, scope: sc0 });
      assert.equal(meshCalls - m1, 1, id + ' LOD0-second must call meshWithBakedAO once');
      assert.equal(setCalls - s1, 0, id + ' LOD0-second must reuse cached sculpted grid');
      assert.equal(h0.bounds.min.y, 0);
      assert.equal(h0.stats.vertexCount, row.metrics.lod0.vertexCount);
      sc0.dispose();
      assert.equal(h0.disposed, true);

      // Final dual-LOD builds remain distinct v3_mastercraft and grounded.
      for (const lodLevel of [0, 1]) {
        const mf = meshCalls;
        const scf = new ResourceScope('final_' + id + '_' + lodLevel);
        const hf = finalEntry.buildVisual({ lodLevel, scope: scf });
        assert.ok(meshCalls - mf >= 1);
        assert.equal(hf.craftTier, 'v3_mastercraft');
        assert.equal(hf.bounds.min.y, 0);
        const rep = scf.dispose();
        assert.equal(rep.errors.length, 0);
        if (!hf.disposed) hf.dispose();
        assert.equal(hf.disposed, true);
      }

      // contractBudget delegates to base factory (1 mesh call, cached grid).
      const mc = meshCalls;
      const sc = setCalls;
      const sccb = new ResourceScope('cb_' + id);
      const hcb = finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: sccb });
      assert.equal(meshCalls - mc, 1);
      assert.equal(setCalls - sc, 0);
      assert.equal(hcb.craftTier, 'v2_sculpted');
      assert.equal(hcb.stats.vertexCount, row.metrics.declaredVertices);
      sccb.dispose();
      assert.equal(hcb.disposed, true);
    }

    // Evicting cache via pack.dispose() preserves live handles and forces re-sculpt on next build.
    const targetBase = entryById.get('c8_art_celadon_twin_lug_vase').budgetVariant;
    const liveScope = new ResourceScope('live_after_evict');
    const liveHandle = targetBase.buildVisual({ lodLevel: 0, scope: liveScope });
    const liveBufLen = liveHandle.object3D.buffers.length;
    assert.ok(liveBufLen > 0);
    pack.dispose();
    assert.equal(liveHandle.disposed, false);
    assert.equal(liveHandle.object3D.buffers.length, liveBufLen);

    const sBefore = setCalls;
    const mBefore = meshCalls;
    const rebuilt = targetBase.buildVisual({ lodLevel: 0 });
    assert.ok(setCalls - sBefore > 0, 'After pack.dispose(), cache must be evicted and re-sculpted');
    assert.equal(meshCalls - mBefore, 1);
    rebuilt.dispose();
    liveScope.dispose();
    assert.equal(liveHandle.disposed, true);
    assert.equal(liveHandle.object3D.buffers.length, 0);

    console.log(JSON.stringify({ ok: true, tested: sampleIds.length }));
  `;
  const out = JSON.parse(runIsolatedNode(script));
  assert.deepEqual(out, { ok: true, tested: PACK_REGRESSION_CONFIG.sampleIds.length });
});

test('WP-22AE offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22ae-metrics-'));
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
      id: 'c8_art_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c8_art_zzz_nonexistent'), true);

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
    const staleFile = writeCase('stale', staleDoc);
    const staleRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: staleFile,
    });
    assert.equal(staleRes.ok, false);
    assert.equal(staleRes.descriptorMetrics.status, 'stale');
    assert.deepEqual(staleRes.descriptorMetrics.staleIds, [staleDoc.rows[0].id]);

    const cliFail = spawnSync(
      process.execPath,
      [CLI_PATH, '--pack', PACK_REGRESSION_CONFIG.packId, '--metrics-file', staleFile],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    assert.equal(cliFail.status, 1);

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
    driftDoc.rows[0].metrics.bounds.max.y += 0.02;
    const driftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('bounds_drift', driftDoc),
    });
    assert.equal(driftRes.ok, false);
    assert.equal(driftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const lodDriftDoc = cloneJson(baseDoc);
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c8_art_goldthread_brocade_rug');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c8_art_goldthread_brocade_rug'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c8_nonexistent_pack');
    assert.equal(unknownPackRes.ok, false);
    assert.equal(unknownPackRes.reason, 'unknown_or_disabled_pack');

    // Verify sourceDigest ignores descriptorMetrics.json edits and changes on source edits.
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

test('WP-22AE runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c8_art_zzz_extra',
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

  const badDrawCalls = cloneJson(baseDoc);
  badDrawCalls.rows[0].metrics.declaredDrawCalls = 3;
  cases.bad_draw_calls = { source: JSON.stringify(badDrawCalls), expect: /Mismatched declaredDrawCalls/ };

  const badVoxelSize = cloneJson(baseDoc);
  badVoxelSize.rows[0].metrics.voxelSizeMeters = 0.025;
  cases.bad_voxel_size = { source: JSON.stringify(badVoxelSize), expect: /Mismatched voxelSizeMeters/ };

  const overBudget = cloneJson(baseDoc);
  overBudget.rows[0].metrics.declaredVertices = 9999;
  cases.over_budget_vertices = { source: JSON.stringify(overBudget), expect: /declaredVertices out of range/ };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c8_artisan_crafts_music_and_alchemy","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.invalid_json = {
    source: '{not valid json',
    expect: /JSON|Expected|SyntaxError/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22ae-runtime-'));
  const casesPath = path.join(tmpDir, 'cases.json');
  const hookPath = path.join(tmpDir, 'hook.mjs');
  const registerPath = path.join(tmpDir, 'register.mjs');
  fs.writeFileSync(
    casesPath,
    JSON.stringify(
      Object.fromEntries(
        Object.entries(cases).map(([k, v]) => [k, { source: v.source ?? null, missing: Boolean(v.missing) }])
      )
    ),
    'utf8'
  );
  fs.writeFileSync(
    hookPath,
    `
      import fs from 'node:fs';
      const CASES = JSON.parse(fs.readFileSync(${JSON.stringify(casesPath)}, 'utf8'));
      export async function resolve(specifier, context, nextResolve) {
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?wp22ae_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('wp22ae_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?wp22ae_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?wp22ae_case=')) {
          const tag = new URL(url).searchParams.get('wp22ae_case');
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
          await import(baseUrl + '?wp22ae_case=' + encodeURIComponent(name));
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

test('WP-22AE failure isolation (no half-cache), ResourceScope ownership, throwing scope cleanup, and PackLoader unload', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const {
    buildArtisanVisualHandle,
    clearCompiledArtisanCache,
    getCompiledArtisanRecord,
  } = await import(pathToFileURL(ENGINE_PATH).href);
  const { CRAFTS_AND_MUSIC_SPECS } = await import(pathToFileURL(CRAFTS_SPECS_PATH).href);

  // Invalid spec validation fails closed.
  assert.throws(() => getCompiledArtisanRecord(null), TypeError);
  assert.throws(() => getCompiledArtisanRecord({ id: '' }), TypeError);
  assert.throws(() => getCompiledArtisanRecord({ id: 'x' }), TypeError);
  assert.throws(() => buildArtisanVisualHandle(null, null), TypeError);
  assert.throws(() => buildArtisanVisualHandle({ id: 'x' }, null), TypeError);

  // Simulated mesh failure leaves no half-cache in getCompiledArtisanRecord or buildArtisanVisualHandle.
  clearCompiledArtisanCache();
  const vaseSpec = CRAFTS_AND_MUSIC_SPECS.find((s) => s.id === 'c8_art_celadon_twin_lug_vase');
  assert.ok(vaseSpec);
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  let sculptCount = 0;
  const wrappedSpec = {
    ...vaseSpec,
    id: 'c8_art_test_fail_isolation',
    sculptFn() {
      sculptCount += 1;
      return vaseSpec.sculptFn();
    },
  };
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(() => getCompiledArtisanRecord(wrappedSpec), /simulated_mesh_failure/);
    assert.equal(sculptCount, 1);
    const recovered = getCompiledArtisanRecord(wrappedSpec);
    assert.equal(sculptCount, 2, 'Retry after mesh failure must re-sculpt (no half-cache)');
    assert.equal(Object.isFrozen(recovered), true);
    assert.equal(Object.isFrozen(recovered.bounds), true);
    const cached = getCompiledArtisanRecord(wrappedSpec);
    assert.equal(cached, recovered);
    assert.equal(sculptCount, 2);

    // Also test existingGrid shortcut without invoking sculptFn.
    let directSculpts = 0;
    const directHandle = buildArtisanVisualHandle(
      { ...wrappedSpec, id: 'c8_art_direct_grid', sculptFn: () => { directSculpts += 1; } },
      recovered.grid,
      { lodLevel: 0 }
    );
    assert.equal(directSculpts, 0);
    assert.equal(directHandle.bounds.min.y, 0);
    directHandle.dispose();
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
    clearCompiledArtisanCache();
  }

  // buildArtisanVisualHandle leaves no half-cache when buildCraftAssetHandle throws.
  failOnce = true;
  sculptCount = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingVisualOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_visual_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(() => buildArtisanVisualHandle(wrappedSpec, null, { lodLevel: 1 }), /simulated_visual_failure/);
    assert.equal(sculptCount, 1);
    const h = buildArtisanVisualHandle(wrappedSpec, null, { lodLevel: 1 });
    assert.equal(sculptCount, 2);
    h.dispose();
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
    clearCompiledArtisanCache();
  }

  // pack.load manual dispose unregisters callbacks from long-lived scope.
  const loadScope = new ResourceScope('wp22ae_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  const loadReport = loadScope.dispose();
  assert.equal(loadReport.errors.length, 0);

  // pack.load cleans up and propagates when scope.onDispose throws.
  await assert.rejects(
    () =>
      pack.load({
        disposed: false,
        onDispose() {
          throw new Error('simulated_load_scope_error');
        },
      }),
    /simulated_load_scope_error/
  );

  // Two visuals for the same entry in one scope must not collide on handleId.
  const rugFinal = pack.entries.find((e) => e.id === 'c8_art_goldthread_brocade_rug');
  const vaseFinal = pack.entries.find((e) => e.id === 'c8_art_celadon_twin_lug_vase');
  assert.ok(rugFinal && vaseFinal);
  for (const [label, target, useEntries, flipsHandleDisposed] of [
    ['base', rugFinal.budgetVariant, true, true],
    // Out-of-lock mastercraftPart1.js:1353 passes object3D (not handle) to trackDisposable.
    ['non_phase2_final', rugFinal, true, false],
    ['phase2_final', vaseFinal, false, true],
  ]) {
    const scope = new ResourceScope(`wp22ae_dup_${label}`);
    const h1 = target.buildVisual({ lodLevel: 0, scope });
    const h2 = target.buildVisual({ lodLevel: 0, scope });
    assert.notEqual(h1, h2);
    if (useEntries) {
      assert.equal(scope._entries.size, 2, `${label}: both instances must remain tracked independently`);
    }
    h1.dispose();
    assert.equal(h1.disposed, true);
    assert.equal(h2.disposed, false);
    if (useEntries) {
      assert.equal(scope._entries.size, 1, `${label}: disposing h1 must unregister only h1`);
    }
    h1.dispose();
    const report = scope.dispose();
    assert.equal(report.errors.length, 0);
    assert.equal(h2.object3D.disposed, true, `${label}: scope.dispose must dispose object3D`);
    if (Array.isArray(h2.object3D.buffers)) {
      assert.equal(h2.object3D.buffers.length, 0);
    }
    if (flipsHandleDisposed) {
      assert.equal(h2.disposed, true);
    } else if (!h2.disposed) {
      h2.dispose();
      assert.equal(h2.disposed, true);
    }
    assert.equal(scope._entries.size, 0);
  }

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
  const hMini = rugFinal.budgetVariant.buildVisual({ lodLevel: 0, scope: miniScope });
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('wp22ae_dead');
  deadScope.dispose();
  const hDead = rugFinal.budgetVariant.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);

  // Throwing trackDisposable and onDispose dispose newly built handle before propagating error.
  for (const [label, throwingScope] of [
    [
      'trackDisposable',
      {
        disposed: false,
        trackDisposable() {
          throw new Error('simulated_scope_track_error');
        },
      },
    ],
    [
      'onDispose',
      {
        disposed: false,
        onDispose() {
          throw new Error('simulated_scope_ondispose_error');
        },
      },
    ],
  ]) {
    let capturedBuffers = null;
    let capturedChildren = null;
    VoxelCraftGrid.prototype.meshWithBakedAO = function captureMesh(...args) {
      const meshed = meshDesc.value.apply(this, args);
      capturedBuffers = meshed.buffers;
      capturedChildren = meshed.children;
      assert.ok(capturedBuffers.length > 0 && capturedChildren.length > 0);
      return meshed;
    };
    try {
      assert.throws(
        () => rugFinal.budgetVariant.buildVisual({ lodLevel: 0, scope: throwingScope }),
        /simulated_scope_.*_error/
      );
    } finally {
      Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
    }
    assert.equal(capturedBuffers.length, 0, `${label}: buffers must be cleared on scope throw`);
    assert.equal(capturedChildren.length, 0, `${label}: children must be cleared on scope throw`);
  }

  // PackLoader load and unload perform 0 mesh calls and cleanly unload the pack (evicting cache).
  const loaderScope = new ResourceScope('wp22ae_loader_root');
  const loader = new PackLoader(new PackRegistry(), { rootScope: loaderScope });
  try {
    const { meshCalls: loaderMesh } = await withMeshCounterAsync(async () => {
      const handle = await loader.loadPack(PACK_REGRESSION_CONFIG.packId);
      assert.equal(handle.packId, PACK_REGRESSION_CONFIG.packId);
      loader.unloadPack(PACK_REGRESSION_CONFIG.packId);
      assert.equal(loader.isLoaded(PACK_REGRESSION_CONFIG.packId), false);
    });
    assert.equal(loaderMesh, 0);
  } finally {
    loader.dispose();
  }
});
