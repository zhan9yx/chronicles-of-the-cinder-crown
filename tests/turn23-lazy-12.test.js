/**
 * @file tests/turn23-lazy-12.test.js
 * Turn 23 A9 regression suite for:
 * - `pack_c4_culture_pelagic_coral_sanctuary_regatta` (12 -> 0 eager import builds)
 * - `pack_c8_guild_commissions_and_chronicles` (12 -> 0 eager import builds)
 *
 * Covers offline `descriptorMetrics.json` contract, pinned pre-migration dual-LOD
 * baseline parity (`e88e5f57`), fresh cold-process 0-mesh / 0-grid.set import/register/load,
 * export preservation, single-entry lazy build isolation, failure recovery without half-cache,
 * offline and runtime fail-closed rejection paths, static hygiene, and ResourceScope
 * ownership/rollback hygiene.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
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
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const PACK_REGISTRY_PATH = path.join(REPO_ROOT, 'src/content/packs/PackRegistry.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');

const C4_CONFIG = Object.freeze({
  packId: 'pack_c4_culture_pelagic_coral_sanctuary_regatta',
  domain: 'cultures',
  packRelDir: 'src/content/packs/cultures/pelagic_coral_sanctuary_regatta',
  packRelFromPacks: 'cultures/pelagic_coral_sanctuary_regatta',
  builderFile: 'regattaVoxelMesher.js',
  expectedEntryCount: 12,
  expectedOverrideCount: 12,
  expectedIndexExports: Object.freeze([
    'PACK_ID',
    'PELAGIC_REGATTA_ENTRIES',
    'REGATTA_BASE_CLASSES_USED',
    'default',
    'pack',
  ]),
  expectedBuilderExports: Object.freeze([
    'REGATTA_BLUEPRINTS',
    'REGATTA_MATERIAL_KEYS',
    'buildRegattaVisual',
    'getRegattaBlueprintMetrics',
    'verifyRegattaZeroFloatingVoxels6Bfs',
  ]),
  modifiedJsFiles: Object.freeze([
    'index.js',
    'mastercraftPart1.js',
    'regattaVoxelMesher.js',
  ]),
  taggableFiles: Object.freeze([
    'index.js',
    'regattaArchitectureAndCraft.js',
    'regattaFestivalAndVoyage.js',
    'regattaVoxelMesher.js',
    'descriptorMetrics.json',
  ]),
  // Pinned pre-migration baseline (`e88e5f57`, import=12) parity anchors.
  baselineEntryIdsSha:
    'bffb2c0135ec5691152443cba1b1129eddd15bff6b7c823d2d77487c9000a97f',
  baselineDescriptorDigestsSha:
    '2cfe559e55be5f73e799815b9abd6f96308a51476757b9e4b0763aae009d2ccc',
  baselineBaseLod0Sha:
    'd2e06e5a6d2adaee28cd09026ae2ff9e762b8d50901add0c1c06db5c03e892bd',
  baselineBaseLod1Sha:
    '91ba20c0ed2befdd644ef44834f835016ba05458a9c4a04e2ec75da16b4068ba',
  baselineFinalLod0Sha:
    '36536fc408ea08f80c24ec2ea48e66603b4a667231381df224a74be0e1f43b9d',
  baselineFinalLod1Sha:
    '88857e91737588b0ef0a07fd84afed43244ccf6829683868a1013cf8afea2196',
  driftTargetId: 'c4_pi_garment_pandanus_woven_sarong_skirt',
  sampleIds: Object.freeze([
    'c4_pi_garment_pandanus_woven_sarong_skirt',
    'c4_pi_garment_turtle_carapace_navigator_cape',
    'c4_pi_dish_taro_coconut_pudding_pandanus_tray',
    'c4_pi_furn_giant_clam_pearl_lamp_pedestal',
  ]),
});

const C8_CONFIG = Object.freeze({
  packId: 'pack_c8_guild_commissions_and_chronicles',
  domain: 'quests_factions',
  packRelDir: 'src/content/packs/quests_factions/guild_commissions_and_chronicles',
  packRelFromPacks: 'quests_factions/guild_commissions_and_chronicles',
  builderFile: 'chronicleVoxelSculptor.js',
  expectedEntryCount: 24,
  expectedOverrideCount: 24,
  expectedIndexExports: Object.freeze([
    'COMMISSION_NARRATIVE_ENTRIES',
    'COMMISSION_PROP_AND_RELIC_ENTRIES',
    'GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES',
    'NINE_CANONICAL_POLITY_IDS',
    'PACK_ID',
    'default',
    'pack',
  ]),
  expectedBuilderExports: Object.freeze([
    'CHRONICLE_BLUEPRINTS',
    'CHRONICLE_SHARED_MATERIAL_KEYS',
    'CHRONICLE_VOXEL_M',
    'buildChronicleNarrativeZeroVisual',
    'buildChronicleVisual',
    'computeChronicleBoundsAndAudit',
    'getChronicleDeclaredBudget',
  ]),
  modifiedJsFiles: Object.freeze([
    'chronicleVoxelSculptor.js',
    'commissionNarratives.js',
    'index.js',
  ]),
  taggableFiles: Object.freeze([
    'index.js',
    'chronicleVoxelSculptor.js',
    'commissionPropsAndRelics.js',
    'commissionNarratives.js',
    'descriptorMetrics.json',
  ]),
  // Pinned pre-migration baseline (`e88e5f57`, import=12) parity anchors.
  baselineEntryIdsSha:
    'cbf8b682a4cbcc283c69a08baff12fc6d5364da01faac02ad2212fa138152694',
  baselineDescriptorDigestsSha:
    '030c3c50225f7f4115fbbfcda5cba59c3eb6ad6782c517be4c1010d047152446',
  baselineBaseLod0Sha:
    'df3bd5c9c93bcafeac199f039b6741aa9d2a247a7b1307c013fdfe3363c59568',
  baselineBaseLod1Sha:
    '0fddfd608470fbff39148b0cc6b05d462f3ec33eb82064ebc1ef92a54f857541',
  baselineFinalLod0Sha:
    '71c27f8199b81515789e6fd832740976d7e1e7c1a2d17722499b21f809e7e44b',
  baselineFinalLod1Sha:
    '466eaa2727bf95c3774ab0614a8f5d42e76e2ab8d4c8a1ea7a52a1bcf7ad9268',
  driftTargetId: 'c8_chr_charter_signing_desk',
  samplePropIds: Object.freeze([
    'c8_chr_charter_signing_desk',
    'c8_chr_caravan_pass_casket',
    'c8_chr_tidal_fishery_chime',
    'c8_chr_workshop_assay_scale',
  ]),
  sampleNarrativeIds: Object.freeze([
    'c8_chr_winter_grain_reserve',
    'c8_chr_annual_herb_retainer',
  ]),
});

const ALL_CONFIGS = Object.freeze([C4_CONFIG, C8_CONFIG]);

function packPaths(cfg) {
  const dir = path.join(REPO_ROOT, cfg.packRelDir);
  return {
    dir,
    index: path.join(dir, 'index.js'),
    builder: path.join(dir, cfg.builderFile),
    metrics: path.join(dir, 'descriptorMetrics.json'),
  };
}

function readDiskMetrics(cfg) {
  return JSON.parse(fs.readFileSync(packPaths(cfg).metrics, 'utf8'));
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function sha256Json(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function unwrapBaseEntry(entry) {
  let cur = entry;
  while (cur && cur.budgetVariant && cur.budgetVariant !== cur) {
    cur = cur.budgetVariant;
  }
  return cur;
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

function withMeshCounter(fn) {
  const desc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  const original = desc.value;
  let calls = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function countedMesh(...args) {
    calls += 1;
    return original.apply(this, args);
  };
  try {
    const value = fn(() => calls);
    return { value, calls };
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', desc);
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

for (const cfg of ALL_CONFIGS) {
  test(`Turn23-A9-12 ${cfg.packId}: cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity`, () => {
    const report = inspectPackImports(cfg.packId, {
      requireMetrics: true,
      measure: true,
      timeoutMs: 120000,
    });

    assert.equal(report.ok, true, `Expected clean report, violations=${JSON.stringify(report.violations)}`);
    assert.equal(report.isolated, true);
    assert.equal(report.cold, true);
    assert.equal(report.probeRestored, true);
    assert.equal(report.countsComplete, true);
    assert.deepEqual(report.counts, { import: 0, register: 0, load: 0, total: 0 });
    assert.equal(report.entryCount, cfg.expectedEntryCount);
    assert.equal(report.uniqueEntryCount, cfg.expectedEntryCount);
    assert.equal(report.registeredCount, cfg.expectedEntryCount);
    assert.equal(report.loadedInstanceCount, cfg.expectedEntryCount);
    assert.equal(report.loadDisposed, true);
    assert.equal(report.contractValidation.ok, true);
    assert.deepEqual(report.structureAudit.proxyPaths, []);
    assert.deepEqual(report.structureAudit.getterPaths, []);
    assert.equal(report.overrideSummary.overriddenCount, cfg.expectedOverrideCount);
    assert.equal(report.descriptorMetrics.status, 'valid');
    assert.equal(report.descriptorMetrics.ok, true);
    assert.equal(report.descriptorMetrics.rowCount, cfg.expectedEntryCount);
    assert.deepEqual(report.descriptorMetrics.errors, []);

    const selfExcluded = report.sourceSummary.excludedFiles.some(
      (item) => item.path === 'descriptorMetrics.json' && item.reason === 'self_reference'
    );
    assert.equal(selfExcluded, true, 'descriptorMetrics.json must be excluded as self_reference from sourceDigest');
    assert.equal(report.sourceSummary.unresolvedImports.length, 0);

    const diskMetrics = readDiskMetrics(cfg);
    assert.deepEqual(diskMetrics, report.suggestedDescriptorMetrics);
    for (let i = 1; i < diskMetrics.rows.length; i += 1) {
      assert.equal(
        diskMetrics.rows[i - 1].id < diskMetrics.rows[i].id,
        true,
        `Rows must be strictly ascending: ${diskMetrics.rows[i - 1].id} vs ${diskMetrics.rows[i].id}`
      );
    }

    assert.equal(report.measureSummary.measuredEntries, cfg.expectedEntryCount);
    assert.equal(report.measureSummary.failedEntries, 0);
    assert.equal(report.measureSummary.baseMeasuredEntries, cfg.expectedEntryCount);
    assert.equal(report.measureSummary.finalMeasuredEntries, cfg.expectedEntryCount);

    assert.equal(sha256Json(report.entries.map((e) => e.id)), cfg.baselineEntryIdsSha);
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.descriptorDigest])),
      cfg.baselineDescriptorDigestsSha
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['0'].buildHash])),
      cfg.baselineBaseLod0Sha
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['1'].buildHash])),
      cfg.baselineBaseLod1Sha
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['0'].buildHash])),
      cfg.baselineFinalLod0Sha
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['1'].buildHash])),
      cfg.baselineFinalLod1Sha
    );
  });

  test(`Turn23-A9-12 ${cfg.packId}: fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, query, register, and load`, () => {
    const p = packPaths(cfg);
    const script = `
      import { types } from 'node:util';
      import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
      import { PackLoader, registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
      import { PackRegistry } from ${JSON.stringify(pathToFileURL(PACK_REGISTRY_PATH).href)};
      import { WorldContentRegistry } from ${JSON.stringify(pathToFileURL(REGISTRY_PATH).href)};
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

      const mod = await import(${JSON.stringify(pathToFileURL(p.index).href)});
      const builder = await import(${JSON.stringify(pathToFileURL(p.builder).href)});
      const afterImport = { meshCalls, setCalls };

      const queried = mod.pack.entries.map((e) => ({
        id: e.id,
        minY: e.bounds.min.y,
        maxY: e.bounds.max.y,
        hasBudgetVariant: Boolean(e.budgetVariant),
      }));
      const afterQuery = { meshCalls, setCalls, count: queried.length };

      scanObj(mod.pack, 'pack');
      const afterScan = { meshCalls, setCalls };

      const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
      const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

      const scope = new ResourceScope('cold_load');
      const loaded = await mod.pack.load(scope);
      const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

      const extraInstances = mod.pack.entries.map((e) => e.createInstance());
      const distinctCount = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
      const afterCreate = { meshCalls, setCalls, distinctCount };

      loaded.dispose();
      const afterManualDispose = {
        meshCalls,
        setCalls,
        loadedDisposed: loaded.disposed,
        scopeDisposed: scope.disposed,
        scopeCallbacks: scope._disposeCallbacks.size,
      };
      scope.dispose();

      const rootScope = new ResourceScope('cold_pack_loader');
      const packReg = new PackRegistry({
        manifest: {
          schemaVersion: 1,
          contractVersion: 1,
          packs: [
            {
              packId: ${JSON.stringify(cfg.packId)},
              domain: ${JSON.stringify(cfg.domain)},
              modulePath: ${JSON.stringify(`./${cfg.packRelFromPacks}/index.js`)},
              enabled: true,
              loader: async () => mod,
            },
          ],
        },
      });
      const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
      const rec = await loader.loadPack(${JSON.stringify(cfg.packId)});
      const unloaded = loader.unloadPack(${JSON.stringify(cfg.packId)});
      rootScope.dispose();
      const afterPackLoader = {
        meshCalls,
        setCalls,
        loadedEntries: rec.entries.length,
        unloaded,
        isLoaded: loader.isLoaded(${JSON.stringify(cfg.packId)}),
      };

      console.log(JSON.stringify({
        indexExports: Object.keys(mod).sort(),
        builderExports: Object.keys(builder).sort(),
        defaultEqualsPack: mod.default === mod.pack,
        proxyPaths,
        getterPaths,
        afterImport,
        afterQuery,
        afterScan,
        afterRegister,
        afterLoad,
        afterCreate,
        afterManualDispose,
        afterPackLoader,
      }));
    `;

    const res = JSON.parse(runIsolatedNode(script));
    assert.deepEqual(res.indexExports, [...cfg.expectedIndexExports]);
    assert.deepEqual(res.builderExports, [...cfg.expectedBuilderExports]);
    assert.equal(res.defaultEqualsPack, true);
    assert.deepEqual(res.proxyPaths, []);
    assert.deepEqual(res.getterPaths, []);
    assert.deepEqual(res.afterImport, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(res.afterQuery, { meshCalls: 0, setCalls: 0, count: cfg.expectedEntryCount });
    assert.deepEqual(res.afterScan, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(res.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: cfg.expectedEntryCount });
    assert.deepEqual(res.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: cfg.expectedEntryCount });
    assert.deepEqual(res.afterCreate, { meshCalls: 0, setCalls: 0, distinctCount: cfg.expectedEntryCount });
    assert.deepEqual(res.afterManualDispose, {
      meshCalls: 0,
      setCalls: 0,
      loadedDisposed: true,
      scopeDisposed: false,
      scopeCallbacks: 0,
    });
    assert.deepEqual(res.afterPackLoader, {
      meshCalls: 0,
      setCalls: 0,
      loadedEntries: cfg.expectedEntryCount,
      unloaded: true,
      isLoaded: false,
    });
  });

  test(`Turn23-A9-12 ${cfg.packId}: offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files`, () => {
    const baseDoc = readDiskMetrics(cfg);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-a9-12-metrics-'));
    const writeCase = (name, obj) => {
      const filePath = path.join(tmpDir, `${name}.json`);
      fs.writeFileSync(filePath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
      return filePath;
    };

    try {
      const missingDoc = cloneJson(baseDoc);
      const removed = missingDoc.rows.pop();
      const missingRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('missing', missingDoc) });
      assert.equal(missingRes.ok, false);
      assert.equal(missingRes.descriptorMetrics.status, 'incomplete');
      assert.deepEqual(missingRes.descriptorMetrics.missingIds, [removed.id]);

      const extraDoc = cloneJson(baseDoc);
      extraDoc.rows.push({
        id: `${cfg.driftTargetId.slice(0, 6)}zzz_nonexistent`,
        inputDigest: '0'.repeat(64),
        metrics: cloneJson(removed.metrics),
      });
      const extraRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('extra', extraDoc) });
      assert.equal(extraRes.ok, false);
      assert.equal(extraRes.descriptorMetrics.extraIds.length, 1);

      const dupDoc = cloneJson(baseDoc);
      dupDoc.rows.splice(1, 0, cloneJson(dupDoc.rows[0]));
      const dupRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('dup', dupDoc) });
      assert.equal(dupRes.ok, false);
      assert.equal(dupRes.descriptorMetrics.errors.some((e) => e.code === 'duplicate_metrics_row_id'), true);

      const unsortedDoc = cloneJson(baseDoc);
      [unsortedDoc.rows[0], unsortedDoc.rows[1]] = [unsortedDoc.rows[1], unsortedDoc.rows[0]];
      const unsortedRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('unsorted', unsortedDoc) });
      assert.equal(unsortedRes.ok, false);
      assert.equal(unsortedRes.descriptorMetrics.errors.some((e) => e.code === 'unsorted_metrics_rows'), true);

      const staleDoc = cloneJson(baseDoc);
      const oldHex = staleDoc.rows[0].inputDigest;
      staleDoc.rows[0].inputDigest = `${oldHex[0] === 'a' ? 'b' : 'a'}${oldHex.slice(1)}`;
      const staleRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('stale', staleDoc) });
      assert.equal(staleRes.ok, false);
      assert.equal(staleRes.descriptorMetrics.status, 'stale');
      assert.deepEqual(staleRes.descriptorMetrics.staleIds, [staleDoc.rows[0].id]);

      const wrongPackDoc = cloneJson(baseDoc);
      wrongPackDoc.packId = 'pack_wrong_id';
      const wrongPackRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('wrong_pack', wrongPackDoc) });
      assert.equal(wrongPackRes.ok, false);
      assert.equal(wrongPackRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_pack_id_mismatch'), true);

      const wrongVerDoc = cloneJson(baseDoc);
      wrongVerDoc.version = 2;
      const wrongVerRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('wrong_ver', wrongVerDoc) });
      assert.equal(wrongVerRes.ok, false);
      assert.equal(wrongVerRes.descriptorMetrics.errors.some((e) => e.code === 'invalid_metrics_version'), true);

      const extraKeyDoc = cloneJson(baseDoc);
      extraKeyDoc.unexpected = true;
      const extraKeyRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('extra_key', extraKeyDoc) });
      assert.equal(extraKeyRes.ok, false);
      assert.equal(extraKeyRes.descriptorMetrics.errors.some((e) => e.code === 'unexpected_metrics_key'), true);

      const driftDoc = cloneJson(baseDoc);
      const driftRow = driftDoc.rows.find((r) => r.id === cfg.driftTargetId);
      driftRow.metrics.bounds.max.y += 0.05;
      const driftRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('bounds_drift', driftDoc) });
      assert.equal(driftRes.ok, false);
      assert.equal(driftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

      const lodDriftDoc = cloneJson(baseDoc);
      const lodRow = lodDriftDoc.rows.find((r) => r.id === cfg.driftTargetId);
      lodRow.metrics.lod0.vertexCount += 4;
      const lodDriftRes = inspectPackImports(cfg.packId, {
        metricsFile: writeCase('lod_drift', lodDriftDoc),
        measure: true,
        ids: [cfg.driftTargetId],
      });
      assert.equal(lodDriftRes.ok, false);
      assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

      const absentRes = inspectPackImports(cfg.packId, {
        metricsFile: path.join(tmpDir, 'does_not_exist.json'),
        requireMetrics: true,
      });
      assert.equal(absentRes.ok, false);
      assert.equal(absentRes.descriptorMetrics.status, 'missing');

      const unknownPackRes = inspectPackImports('pack_turn23_nonexistent_pack');
      assert.equal(unknownPackRes.ok, false);
      assert.equal(unknownPackRes.reason, 'unknown_or_disabled_pack');

      // sourceDigest ignores descriptorMetrics.json edits and changes on source edits.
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
}

function runRuntimeTamperCases(cfg, cases) {
  const p = packPaths(cfg);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-a9-12-runtime-'));
  const casesPath = path.join(tmpDir, 'cases.json');
  const hookPath = path.join(tmpDir, 'hook.mjs');
  const registerPath = path.join(tmpDir, 'register.mjs');
  const taggableSet = Array.from(cfg.taggableFiles);
  const packDirUrl = pathToFileURL(`${p.dir}${path.sep}`).href;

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
      const PACK_DIR_URL = ${JSON.stringify(packDirUrl)};
      const TAGGABLE = new Set(${JSON.stringify(taggableSet)});
      export async function resolve(specifier, context, nextResolve) {
        if (context.parentURL && context.parentURL.includes('?t23_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('t23_case');
          if (specifier.startsWith('./') && context.parentURL.startsWith(PACK_DIR_URL)) {
            const cleanName = specifier.slice(2).split('?')[0];
            if (TAGGABLE.has(cleanName)) {
              const targetUrl = new URL(cleanName, PACK_DIR_URL).href;
              return { url: targetUrl + '?t23_case=' + encodeURIComponent(tag), shortCircuit: true };
            }
          }
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.startsWith(PACK_DIR_URL + 'descriptorMetrics.json?t23_case=')) {
          const tag = new URL(url).searchParams.get('t23_case');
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
      const baseUrl = ${JSON.stringify(pathToFileURL(p.index).href)};
      const results = {};
      for (const name of names) {
        const m0 = meshCalls;
        const s0 = setCalls;
        try {
          await import(baseUrl + '?t23_case=' + encodeURIComponent(name));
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
      assert.equal(res.threw, true, `${cfg.packId} case "${name}" must reject during import`);
      assert.match(res.message, spec.expect, `${cfg.packId} case "${name}" unexpected error: ${res.message}`);
      assert.equal(res.meshCalls, 0, `${cfg.packId} case "${name}" must perform 0 mesh calls`);
      assert.equal(res.setCalls, 0, `${cfg.packId} case "${name}" must perform 0 grid.set calls`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

test('Turn23-A9-12 runtime import fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json (C4)', () => {
  const baseDoc = readDiskMetrics(C4_CONFIG);
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c4_pi_zzz_extra',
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
  inverted.rows[0].metrics.bounds.min.x = inverted.rows[0].metrics.bounds.max.x + 1;
  cases.inverted_bounds = { source: JSON.stringify(inverted), expect: /Inverted bounds/ };

  const degenerate = cloneJson(baseDoc);
  degenerate.rows[0].metrics.bounds.max.x = degenerate.rows[0].metrics.bounds.min.x;
  cases.degenerate_bounds = { source: JSON.stringify(degenerate), expect: /Degenerate zero-span bounds/ };

  const minYMismatch = cloneJson(baseDoc);
  minYMismatch.rows[0].metrics.bounds.min.y += 0.5;
  cases.min_y_mismatch = { source: JSON.stringify(minYMismatch), expect: /bounds\.min\.y mismatch/ };

  const missingCoord = cloneJson(baseDoc);
  delete missingCoord.rows[0].metrics.bounds.max.z;
  cases.missing_coord = { source: JSON.stringify(missingCoord), expect: /Missing required property/ };

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
  cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const dvMismatch = cloneJson(baseDoc);
  dvMismatch.rows[0].metrics.declaredVertices += 8;
  cases.declared_vertices_mismatch = { source: JSON.stringify(dvMismatch), expect: /declaredVertices mismatch/ };

  const dpMismatch = cloneJson(baseDoc);
  dpMismatch.rows[0].metrics.declaredPrimitives += 1;
  cases.declared_primitives_mismatch = { source: JSON.stringify(dpMismatch), expect: /declaredPrimitives mismatch/ };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[0].metrics.declaredDrawCalls = 3;
  cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

  cases.proto_key = {
    source: `{"__proto__":{},"version":1,"packId":"${C4_CONFIG.packId}","rows":[]}`,
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  runRuntimeTamperCases(C4_CONFIG, cases);
});

test('Turn23-A9-12 runtime import fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json (C8)', () => {
  const baseDoc = readDiskMetrics(C8_CONFIG);
  const propIdx = baseDoc.rows.findIndex((r) => r.id === 'c8_chr_charter_signing_desk');
  const narIdx = baseDoc.rows.findIndex((r) => r.id === 'c8_chr_winter_grain_reserve');
  assert.ok(propIdx >= 0 && narIdx >= 0);

  const cases = {};

  const missingProp = cloneJson(baseDoc);
  missingProp.rows.splice(propIdx, 1);
  cases.missing_prop_row = { source: JSON.stringify(missingProp), expect: /Missing descriptorMetrics\.json row/ };

  const missingNar = cloneJson(baseDoc);
  missingNar.rows.splice(narIdx, 1);
  cases.missing_narrative_row = { source: JSON.stringify(missingNar), expect: /Unexpected descriptorMetrics\.json row count/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c8_chr_zzz_extra',
    inputDigest: '1'.repeat(64),
    metrics: cloneJson(baseDoc.rows[propIdx].metrics),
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
  inverted.rows[propIdx].metrics.bounds.min.y = inverted.rows[propIdx].metrics.bounds.max.y + 1;
  cases.inverted_bounds = { source: JSON.stringify(inverted), expect: /Inverted bounds/ };

  const degenerate = cloneJson(baseDoc);
  degenerate.rows[propIdx].metrics.bounds.max.x = degenerate.rows[propIdx].metrics.bounds.min.x;
  cases.degenerate_bounds = { source: JSON.stringify(degenerate), expect: /Degenerate zero-span bounds/ };

  const minYMismatch = cloneJson(baseDoc);
  minYMismatch.rows[propIdx].metrics.bounds.min.y = 0.05;
  cases.min_y_mismatch = { source: JSON.stringify(minYMismatch), expect: /bounds\.min\.y mismatch/ };

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[propIdx].metrics.voxelSizeMeters += 0.01;
  cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const dvMismatch = cloneJson(baseDoc);
  dvMismatch.rows[propIdx].metrics.declaredVertices += 8;
  cases.declared_vertices_mismatch = { source: JSON.stringify(dvMismatch), expect: /declaredVertices mismatch/ };

  const dpMismatch = cloneJson(baseDoc);
  dpMismatch.rows[propIdx].metrics.declaredPrimitives += 1;
  cases.declared_primitives_mismatch = { source: JSON.stringify(dpMismatch), expect: /declaredPrimitives mismatch/ };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[propIdx].metrics.declaredDrawCalls = 3;
  cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

  const narBounds = cloneJson(baseDoc);
  narBounds.rows[narIdx].metrics.bounds.max.y = 1;
  cases.narrative_nonzero_bounds = { source: JSON.stringify(narBounds), expect: /must have zeroed bounds and metrics/ };

  const narVerts = cloneJson(baseDoc);
  narVerts.rows[narIdx].metrics.declaredVertices = 10;
  cases.narrative_nonzero_verts = { source: JSON.stringify(narVerts), expect: /must have zeroed bounds and metrics/ };

  cases.proto_key = {
    source: `{"__proto__":{},"version":1,"packId":"${C8_CONFIG.packId}","rows":[]}`,
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  runRuntimeTamperCases(C8_CONFIG, cases);
});

test('Turn23-A9-12 C4 lazy build, metric alignment, BFS recovery, and ResourceScope rollback hygiene', async () => {
  const doc = readDiskMetrics(C4_CONFIG);
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const p = packPaths(C4_CONFIG);
  const { pack } = await import(pathToFileURL(p.index).href);
  const {
    REGATTA_MATERIAL_KEYS,
    getRegattaBlueprintMetrics,
    verifyRegattaZeroFloatingVoxels6Bfs,
  } = await import(pathToFileURL(p.builder).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  // Descriptor inspection and getRegattaBlueprintMetrics perform 0 mesh calls.
  const { calls: inspectCalls } = withMeshCounter(() => {
    for (const entry of pack.entries) {
      const base = unwrapBaseEntry(entry);
      const row = rowById.get(entry.id);
      assert.ok(row);
      assert.equal(maxBoundsDiff(base.bounds, row.metrics.bounds), 0);
      assert.equal(Object.isFrozen(base.bounds), true);
      assert.equal(base.budget.declaredVertices, row.metrics.declaredVertices);
      assert.equal(base.budget.declaredPrimitives, row.metrics.declaredPrimitives);
      assert.equal(base.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
      assert.equal(base.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
      const m = getRegattaBlueprintMetrics(entry.id);
      assert.equal(maxBoundsDiff(m.bounds, row.metrics.bounds), 0);
    }
    assert.throws(() => getRegattaBlueprintMetrics('c4_pi_unknown'), /Unknown Regatta blueprint/);
    assert.throws(() => getRegattaBlueprintMetrics('toString'), /Unknown Regatta blueprint/);
  });
  assert.equal(inspectCalls, 0);

  // Sample lazy builds (base & final) match stored metrics and clean up on scope dispose.
  for (const id of C4_CONFIG.sampleIds) {
    const finalEntry = entryById.get(id);
    const baseEntry = unwrapBaseEntry(finalEntry);
    const row = rowById.get(id);
    const scope = new ResourceScope(`c4_base_${id}`);
    const handle = baseEntry.buildVisual({ lodLevel: 0, scope });
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(handle.bounds, row.metrics.bounds), 0);
    assert.equal(handle.stats.vertexCount, row.metrics.lod0.vertexCount);
    assert.equal(scope.dispose().errors.length, 0);
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
    assert.equal(scope._entries.size, 0);
    assert.equal(scope._disposeCallbacks.size, 0);

    const finalScope = new ResourceScope(`c4_final_${id}`);
    const finalHandle = finalEntry.buildVisual({ lodLevel: 0, scope: finalScope });
    assert.ok(finalHandle && finalHandle.object3D);
    assert.equal(finalScope.dispose().errors.length, 0);
    if (typeof finalHandle.dispose === 'function' && !finalHandle.disposed) {
      finalHandle.dispose();
    }
  }

  // BFS verification does not retain a half-cache on simulated mesh failure.
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_c4_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(
      () => verifyRegattaZeroFloatingVoxels6Bfs('c4_pi_inst_sharkskin_pahu_festival_drum'),
      /simulated_c4_mesh_failure/
    );
    const bfs = verifyRegattaZeroFloatingVoxels6Bfs('c4_pi_inst_sharkskin_pahu_festival_drum');
    assert.equal(bfs.ok, true);
    assert.equal(bfs.floatingVoxelCount, 0);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }

  // pack.load manual dispose cancels callback and never disposes borrowed scope; throwing onDispose rolls back.
  const loadScope = new ResourceScope('c4_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  assert.equal(loadScope.dispose().errors.length, 0);

  const loadScope2 = new ResourceScope('c4_load_scope');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  await assert.rejects(
    () => pack.load({ disposed: false, onDispose() { throw new Error('c4_load_onDispose_boom'); } }),
    /c4_load_onDispose_boom/
  );

  // Duplicate base visuals in the same scope have distinct entry IDs; mid-build failure rolls back cleanly.
  const sampleFinal = entryById.get('c4_pi_garment_pandanus_woven_sarong_skirt');
  const sampleBase = unwrapBaseEntry(sampleFinal);
  const dupScope = new ResourceScope('c4_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const expectedPerVisual = h1.object3D.children.length * 2;
  assert.equal(dupScope._entries.size, expectedPerVisual * 2);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  const h1Geoms = h1.object3D.children.map((c) => c.geometry);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1Geoms.every((g) => g.disposed), true);
  assert.equal(h2.disposed, false);
  assert.equal(dupScope._entries.size, expectedPerVisual);
  assert.equal(dupScope._disposeCallbacks.size, 1);

  let trackCalls = 0;
  const origTrackGeo = dupScope.trackGeometry.bind(dupScope);
  const rejected = [];
  dupScope.trackGeometry = (geo, meta) => {
    trackCalls += 1;
    if (trackCalls === 2) {
      rejected.push(geo);
      throw new Error('simulated_c4_track_failure');
    }
    return origTrackGeo(geo, meta);
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_c4_track_failure/);
  } finally {
    dupScope.trackGeometry = origTrackGeo;
  }
  assert.equal(rejected.length, 1);
  assert.equal(rejected[0].disposed, true);
  assert.equal(dupScope._entries.size, expectedPerVisual);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);

  // Mastercraft upgrade duplicate visuals & mid-build retain rollback (no ID collision).
  const mcScope = new ResourceScope('c4_mc_dup');
  const m1 = sampleFinal.buildVisual({ lodLevel: 0, scope: mcScope });
  const m2 = sampleFinal.buildVisual({ lodLevel: 0, scope: mcScope });
  const mcBefore = mcScope._entries.size;
  assert.ok(mcBefore >= 2);
  m1.dispose();
  const mcAfterM1 = mcScope._entries.size;
  assert.ok(mcAfterM1 > 0 && mcAfterM1 < mcBefore);
  assert.equal(m2.disposed, false);

  let retainCalls = 0;
  const origRetain = mcScope.retain.bind(mcScope);
  mcScope.retain = (res, meta) => {
    retainCalls += 1;
    if (retainCalls === 1) {
      throw new Error('simulated_c4_mc_retain_failure');
    }
    return origRetain(res, meta);
  };
  try {
    assert.throws(() => sampleFinal.buildVisual({ lodLevel: 0, scope: mcScope }), /simulated_c4_mc_retain_failure/);
  } finally {
    mcScope.retain = origRetain;
  }
  assert.equal(mcScope._entries.size, mcAfterM1);
  assert.equal(mcScope.dispose().errors.length, 0);
  assert.equal(m2.disposed, true);

  // Borrowed external sharedMaterials are never disposed by handle.dispose().
  const extMat = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const hExt = sampleBase.buildVisual({
    lodLevel: 0,
    sharedMaterials: { [REGATTA_MATERIAL_KEYS.PANDANUS_FIBER_WEAVE]: extMat },
  });
  hExt.dispose();
  assert.equal(extMat.disposed, false);

  // Minimal trackDisposable-only scope and already-disposed scope.
  const tracked = new Map();
  const trackScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      assert.equal(tracked.has(meta.id), false);
      tracked.set(meta.id, fn);
      return { release() { tracked.delete(meta.id); } };
    },
  };
  const ht1 = sampleBase.buildVisual({ scope: trackScope });
  const ht2 = sampleBase.buildVisual({ scope: trackScope });
  assert.equal(tracked.size, 2);
  ht1.dispose();
  assert.equal(tracked.size, 1);
  for (const fn of tracked.values()) fn();
  assert.equal(ht2.disposed, true);

  const deadScope = new ResourceScope('c4_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
});

test('Turn23-A9-12 C8 lazy build, metric alignment, ad-hoc measurement recovery, and ResourceScope rollback hygiene', async () => {
  const doc = readDiskMetrics(C8_CONFIG);
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const p = packPaths(C8_CONFIG);
  const { pack } = await import(pathToFileURL(p.index).href);
  const {
    computeChronicleBoundsAndAudit,
    getChronicleDeclaredBudget,
  } = await import(pathToFileURL(p.builder).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  // Descriptor inspection and entryId-scoped lookups perform 0 mesh calls.
  const { calls: inspectCalls } = withMeshCounter(() => {
    for (const entry of pack.entries) {
      const base = unwrapBaseEntry(entry);
      const row = rowById.get(entry.id);
      assert.ok(row);
      assert.equal(maxBoundsDiff(base.bounds, row.metrics.bounds), 0);
      assert.equal(base.budget.declaredVertices, row.metrics.declaredVertices);
      assert.equal(base.budget.declaredPrimitives, row.metrics.declaredPrimitives);
      assert.equal(base.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
      assert.equal(base.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
    }
    const audit = computeChronicleBoundsAndAudit('charter_signing_desk', 'c8_chr_charter_signing_desk');
    const budget = getChronicleDeclaredBudget('charter_signing_desk', null, 'c8_chr_charter_signing_desk');
    const row = rowById.get('c8_chr_charter_signing_desk');
    assert.equal(maxBoundsDiff(audit.bounds, row.metrics.bounds), 0);
    assert.equal(audit.totalVoxels, row.metrics.lod0.solidVoxels);
    assert.equal(budget.declaredVertices, row.metrics.declaredVertices);
    assert.equal(budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
    assert.throws(
      () => computeChronicleBoundsAndAudit('charter_signing_desk', 'c8_chr_missing'),
      /Missing descriptorMetrics\.json row/
    );
    assert.throws(
      () => computeChronicleBoundsAndAudit('unknown_bp', 'c8_chr_charter_signing_desk'),
      /Unknown chronicle blueprint/
    );
  });
  assert.equal(inspectCalls, 0);

  // Ad-hoc blueprint measurement (entryId === blueprintKey) recovers from simulated mesh failure without half-cache.
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_c8_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(() => computeChronicleBoundsAndAudit('caravan_pass_strongbox'), /simulated_c8_mesh_failure/);
    const live = computeChronicleBoundsAndAudit('caravan_pass_strongbox');
    const stored = rowById.get('c8_chr_caravan_pass_casket');
    assert.equal(maxBoundsDiff(live.bounds, stored.metrics.bounds), 0);
    assert.equal(live.totalVoxels, stored.metrics.lod0.solidVoxels);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }

  // Sample prop builds verify LOD0/LOD1 parity and single-entry isolation.
  for (const id of C8_CONFIG.samplePropIds) {
    const finalEntry = entryById.get(id);
    const baseEntry = unwrapBaseEntry(finalEntry);
    const row = rowById.get(id);
    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`c8_base_${id}_${lodLevel}`);
      const { value: handle, calls } = withMeshCounter(() => baseEntry.buildVisual({ lodLevel, scope }));
      assert.equal(calls, 1, `Base build for ${id} LOD${lodLevel} must trigger exactly 1 mesh call`);
      assert.equal(handle.craftTier, 'v2_sculpted');
      const expectedLod = row.metrics[`lod${lodLevel}`];
      assert.equal(handle.stats.vertexCount, expectedLod.vertexCount);
      assert.equal(handle.stats.triangleCount, expectedLod.triangleCount);
      assert.equal(scope.dispose().errors.length, 0);
      assert.equal(handle.disposed, true);
      assert.equal(scope._entries.size, 0);
      assert.equal(scope._disposeCallbacks.size, 0);
    }
  }

  // Narrative zero-visual builds bind scope disposal and cancel on manual dispose with 0 mesh calls.
  for (const id of C8_CONFIG.sampleNarrativeIds) {
    const baseEntry = unwrapBaseEntry(entryById.get(id));
    const sManual = new ResourceScope(`c8_nar_manual_${id}`);
    const { value: hn1, calls: c1 } = withMeshCounter(() => baseEntry.buildVisual({ scope: sManual }));
    assert.equal(c1, 0);
    assert.equal(sManual._disposeCallbacks.size, 1);
    hn1.dispose();
    assert.equal(hn1.disposed, true);
    assert.equal(sManual.disposed, false);
    assert.equal(sManual._disposeCallbacks.size, 0);
    assert.equal(sManual.dispose().errors.length, 0);

    const sAuto = new ResourceScope(`c8_nar_auto_${id}`);
    const hn2 = baseEntry.buildVisual({ scope: sAuto });
    assert.equal(sAuto.dispose().errors.length, 0);
    assert.equal(hn2.disposed, true);
  }

  // pack.load manual dispose and throwing onDispose rollback.
  const loadScope = new ResourceScope('c8_load_manual');
  const loaded = await pack.load(loadScope);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  assert.equal(loadScope.dispose().errors.length, 0);

  await assert.rejects(
    () => pack.load({ disposed: false, onDispose() { throw new Error('c8_load_onDispose_boom'); } }),
    /c8_load_onDispose_boom/
  );

  // Duplicate prop base visuals in same scope (distinct IDs) + mid-build trackGeometry rollback + retain-only scope.
  const deskBase = unwrapBaseEntry(entryById.get('c8_chr_charter_signing_desk'));
  const dupScope = new ResourceScope('c8_dup');
  const h1 = deskBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = deskBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const perVisual = h1.object3D.children.length;
  assert.equal(dupScope._entries.size, perVisual * 2);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h2.disposed, false);
  assert.equal(dupScope._entries.size, perVisual);
  assert.equal(dupScope._disposeCallbacks.size, 1);

  let trackCalls = 0;
  const origTrackGeo = dupScope.trackGeometry.bind(dupScope);
  const rejected = [];
  dupScope.trackGeometry = (geo, meta) => {
    trackCalls += 1;
    if (trackCalls === 2) {
      rejected.push(geo);
      throw new Error('simulated_c8_track_failure');
    }
    return origTrackGeo(geo, meta);
  };
  try {
    assert.throws(() => deskBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_c8_track_failure/);
  } finally {
    dupScope.trackGeometry = origTrackGeo;
  }
  assert.equal(rejected.length, 1);
  assert.equal(rejected[0].disposed, true);
  assert.equal(dupScope._entries.size, perVisual);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);

  // Retain-only scope receives proper object metadata (not legacy positional function arg).
  const retainedMetas = [];
  const retainOnlyScope = {
    disposed: false,
    retain(resource, meta) {
      assert.equal(typeof meta, 'object');
      assert.equal(meta.kind, 'geometry');
      assert.equal(typeof meta.id, 'string');
      retainedMetas.push(meta);
      return {
        disposed: false,
        release() {
          this.disposed = true;
          resource.dispose();
        },
      };
    },
  };
  const hRet = deskBase.buildVisual({ lodLevel: 0, scope: retainOnlyScope });
  assert.equal(retainedMetas.length, perVisual);
  hRet.dispose();
  assert.equal(hRet.disposed, true);
});

test('Turn23-A9-12 static hygiene across all edited pack files and descriptorMetrics.json', () => {
  for (const cfg of ALL_CONFIGS) {
    const p = packPaths(cfg);
    for (const fileName of cfg.modifiedJsFiles) {
      const absPath = path.join(p.dir, fileName);
      const source = fs.readFileSync(absPath, 'utf8');
      const relFromPacks = `${cfg.packRelFromPacks}/${fileName}`;
      const repoRelPath = `${cfg.packRelDir}/${fileName}`;
      assert.deepEqual(auditPackJsSource(source, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath }), []);
      assert.deepEqual(scanSourceForCopyAndIp(source, repoRelPath), []);
      assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
      assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
      assert.equal(source.includes('\u00b7'), false);
    }
    const jsonSource = fs.readFileSync(p.metrics, 'utf8');
    assert.equal(validateTextHygiene(jsonSource, `${cfg.packRelDir}/descriptorMetrics.json`).ok, true);
    assert.equal(jsonSource.includes('\u00b7'), false);
  }
  const selfSource = fs.readFileSync(__filename, 'utf8');
  assert.equal(validateTextHygiene(selfSource, 'tests/turn23-lazy-12.test.js').ok, true);
  assert.equal(selfSource.includes(' \u00b7 '), false);
});
