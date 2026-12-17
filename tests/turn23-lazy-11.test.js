/**
 * @file tests/turn23-lazy-11.test.js
 * Turn 23 A9 regression suite for:
 * - `pack_c4_culture_greyharbor_shipyard_admiralty` (12 -> 0 cold-import meshing)
 * - `pack_c4_culture_astral_order_scriptorium_sanctuary` (12 -> 0 cold-import meshing)
 *
 * Verifies offline descriptorMetrics.json contract, pinned pre-migration dual-LOD
 * baseline parity (`e88e5f57`), zero-mesh cold import/query/register/load isolation,
 * export preservation, single-entry lazy build isolation and rebuild-after-dispose,
 * offline and runtime fail-closed rejection paths, and ResourceScope ownership,
 * unique handle IDs, reverse-order disposal, and error rollback hygiene.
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
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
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

const FORBIDDEN_SMOOTH_WORD_RE =
  /\b(?:sphere|cylinder|cone|torus|torusknot|icosahedron|dodecahedron|octahedron|tetrahedron|capsule|lathe|tube|ring|circle)\b/i;

const PACK_CONFIGS = Object.freeze([
  Object.freeze({
    shortName: 'greyharbor',
    packId: 'pack_c4_culture_greyharbor_shipyard_admiralty',
    packRelDir: 'src/content/packs/cultures/greyharbor_shipyard_admiralty',
    packRelFromPacks: 'cultures/greyharbor_shipyard_admiralty',
    metricsImporterFile: 'admiraltyEntries.js',
    propagateSpecifiers: Object.freeze(['./admiraltyEntries.js']),
    entriesExportName: 'GREYHARBOR_ADMIRALTY_ENTRIES',
    expectedEntryCount: 12,
    expectedOverrideCount: 12,
    expectedNonPhase2Ids: Object.freeze([
      'c4_gh_bld_drydock_gantry_ropewalk_shed',
      'c4_gh_garment_plumed_cocked_bicorne_hat',
      'c4_gh_garment_tarred_canvas_deck_turnboots',
      'c4_gh_vessel_gilded_merchant_brigantine',
    ]),
    sampleV3Id: 'c4_gh_garment_plumed_cocked_bicorne_hat',
    sampleSecondId: 'c4_gh_garment_tarred_canvas_deck_turnboots',
    sampleQueryId: 'c4_gh_vessel_gilded_merchant_brigantine',
    sampleDishId: 'c4_gh_dish_saffron_lobster_seafood_bisque',
    editedJsFiles: Object.freeze([
      'admiraltyEntries.js',
      'admiraltyVoxelMesher.js',
      'index.js',
    ]),
    expectedExportsByFile: Object.freeze({
      'index.js': Object.freeze([
        'GREYHARBOR_ADMIRALTY_ENTRIES',
        'PACK_BASE_CLASSES_USED',
        'PACK_DOMAIN',
        'PACK_ID',
        'PACK_POLITY_IDS',
        'PACK_VERSION',
        'default',
        'entries',
        'pack',
      ]),
      'admiraltyEntries.js': Object.freeze([
        'GREYHARBOR_ADMIRALTY_ENTRIES',
      ]),
      'admiraltyHelpers.js': Object.freeze([
        'DOMAIN_CULTURES',
        'MAT_KEYS_DUAL_ADMIRALTY',
        'MAT_KEYS_SHIPYARD_ARCH',
        'MAT_KEYS_SINGLE_BANQUET',
        'POLITY_GREYHARBOR',
        'SOCKET_PARENT_BONES',
        'buildAdmiraltyAttachment',
        'composeColumnMajorMat4',
        'createAdmiraltyIconRecipe',
        'createAdmiraltyVoxelBudget',
        'createSocketTransform',
        'eulerToUnitQuaternion',
        'makeAabbCollider',
        'makeInteractionSocket',
      ]),
      'admiraltyVoxelMesher.js': Object.freeze([
        'ADMIRALTY_V3_SPECS',
        'MACAW_AVAILABLE_ACTIONS',
        'MACAW_MOTION_PROFILE',
        'MASTER',
        'ROSTRUM_SUPPORT_SURFACE',
        'buildAdmiraltyVisual',
        'measureAdmiraltyLod0',
        'upgradeAdmiraltyEntry',
      ]),
    }),
    // Pinned pre-migration baseline (`e88e5f57`, import=12) parity anchors.
    baseline: Object.freeze({
      entryIdsSha: 'dff65a352e85c1b9313497915a6630528fec897e47f01b7ce6fa24f4488a00ad',
      descriptorDigestsSha: '417f14e1353f52b51d3b6a881dd340e3645bdfa8684c8303124bf27fafdd1124',
      baseLod0Sha: 'e17caa9aa0ee2663b2753746da03607aa2070e732fed9fc4cd7d19ecfd75d6c7',
      baseLod1Sha: 'd7d2a6e0c274ccbdd8d8acc38de1c39c68f108be25644f48c277f1095705886f',
      finalLod0Sha: '13c451173960cbe881b42a04e1bec2e32499f39c4cf8a75a7f815c1af8469652',
      finalLod1Sha: '9248f918ba8b4921263d0002f379b110d3984f8addd8dfd1aeeb035a83686199',
    }),
  }),
  Object.freeze({
    shortName: 'astral',
    packId: 'pack_c4_culture_astral_order_scriptorium_sanctuary',
    packRelDir: 'src/content/packs/cultures/astral_order_scriptorium_sanctuary',
    packRelFromPacks: 'cultures/astral_order_scriptorium_sanctuary',
    metricsImporterFile: 'index.js',
    propagateSpecifiers: Object.freeze([]),
    entriesExportName: 'SCRIPTORIUM_CULTURE_ENTRIES',
    expectedEntryCount: 12,
    expectedOverrideCount: 12,
    expectedNonPhase2Ids: Object.freeze([
      'c4_as_garment_pleated_midnight_tabard_skirt',
      'c4_as_garment_silver_thread_monastic_cowl',
      'c4_as_staff_astral_cartographer_scribe',
      'c4_as_wonder_fallen_star_obelisk_crater',
    ]),
    sampleV3Id: 'c4_as_garment_silver_thread_monastic_cowl',
    sampleSecondId: 'c4_as_staff_astral_cartographer_scribe',
    sampleQueryId: 'c4_as_bld_celestial_sundial_scriptorium',
    sampleDishId: 'c4_as_dish_chamomile_star_anise_herbal_infusion',
    editedJsFiles: Object.freeze([
      'index.js',
      'mastercraftPart1.js',
      'scriptoriumVoxelMesher.js',
    ]),
    expectedExportsByFile: Object.freeze({
      'index.js': Object.freeze([
        'ASTRAL_POLITY_IDS',
        'BASE_CLASSES_USED',
        'PACK_DOMAIN',
        'PACK_ID',
        'POLITY_ID',
        'SCRIPTORIUM_CULTURE_ENTRIES',
        'default',
        'eulerToUnitQuat',
        'pack',
      ]),
      'mastercraftPart1.js': Object.freeze([
        'SCRIPTORIUM_V3_SPECS',
        'makeResonatorVaultShellSpec',
        'makeSundialScriptoriumShellSpec',
        'upgradeScriptoriumCultureEntry',
      ]),
      'scriptoriumVoxelMesher.js': Object.freeze([
        'DYE_FIXED',
        'DYE_PRIMARY',
        'DYE_SECONDARY',
        'SCRIPTORIUM_DUAL_MATERIAL_KEYS',
        'SCRIPTORIUM_SINGLE_CULINARY_KEYS',
        'SHARED_SCRIPTORIUM_CULINARY_KEY',
        'SHARED_SCRIPTORIUM_MATTE_KEY',
        'SHARED_SCRIPTORIUM_METAL_GLASS_KEY',
        'ScriptoriumSculptCanvas',
        'buildGreedyScriptoriumGeometryData',
        'buildScriptoriumVisualHandle',
        'createScriptoriumCanvas',
        'measureScriptoriumLod0',
        'parseHex24',
        'scaleHex24',
        'verifyScriptoriumSixConnected',
      ]),
    }),
    // Pinned pre-migration baseline (`e88e5f57`, import=12) parity anchors.
    baseline: Object.freeze({
      entryIdsSha: '4be32bff8378b1a8d0c34d88b51001f02b840dced665d921bf9e6b280956037e',
      descriptorDigestsSha: 'ff734e62af1a0cfac715b85f4c32d6852324d13eb0dac557213a4eabed916825',
      baseLod0Sha: '9c33b0fff0b023dd7c5660ddd3f020d45b9cc78a92febb7f2db49afa37164eb7',
      baseLod1Sha: 'ac2ab58b14794646bb8c3a61ebe5e345799c5aff0ad68f626cf0b09ec3473e97',
      finalLod0Sha: 'ea92b57ccb725f65b77999be6d9b8cc6214efb4516ae22635e8081be9270ecdd',
      finalLod1Sha: '45e5abd720f3c15da24ad80264584a0779f1300fb5e10d12d68feec16a2e2522',
    }),
  }),
]);

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function sha256Json(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function getRootBudgetVariant(entry) {
  let cur = entry;
  while (cur && cur.budgetVariant) {
    cur = cur.budgetVariant;
  }
  return cur;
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

for (const cfg of PACK_CONFIGS) {
  const packDir = path.join(REPO_ROOT, cfg.packRelDir);
  const indexPath = path.join(packDir, 'index.js');
  const metricsPath = path.join(packDir, 'descriptorMetrics.json');

  test(`A9-11 ${cfg.shortName}: cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity`, () => {
    const report = inspectPackImports(cfg.packId, {
      requireMetrics: true,
      measure: true,
      timeoutMs: 120000,
    });

    assert.equal(report.ok, true, `Expected clean report for ${cfg.packId}, violations=${JSON.stringify(report.violations)}`);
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

    const diskMetrics = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
    assert.deepEqual(diskMetrics, report.suggestedDescriptorMetrics);
    assert.equal(report.measureSummary.measuredEntries, cfg.expectedEntryCount);
    assert.equal(report.measureSummary.failedEntries, 0);
    assert.equal(report.measureSummary.baseMeasuredEntries, cfg.expectedEntryCount);
    assert.equal(report.measureSummary.finalMeasuredEntries, cfg.expectedEntryCount);

    assert.equal(sha256Json(report.entries.map((e) => e.id)), cfg.baseline.entryIdsSha);
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.descriptorDigest])),
      cfg.baseline.descriptorDigestsSha
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['0'].buildHash])),
      cfg.baseline.baseLod0Sha
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['1'].buildHash])),
      cfg.baseline.baseLod1Sha
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['0'].buildHash])),
      cfg.baseline.finalLod0Sha
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['1'].buildHash])),
      cfg.baseline.finalLod1Sha
    );
  });

  test(`A9-11 ${cfg.shortName}: fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, query, register, and load`, () => {
    const fileUrls = Object.fromEntries(
      Object.keys(cfg.expectedExportsByFile).map((name) => [name, pathToFileURL(path.join(packDir, name)).href])
    );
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

      const fileUrls = ${JSON.stringify(fileUrls)};
      const exportsByFile = {};
      for (const [name, url] of Object.entries(fileUrls)) {
        const m = await import(url);
        exportsByFile[name] = Object.keys(m).sort();
      }
      const mod = await import(fileUrls['index.js']);
      const afterImport = { meshCalls, setCalls };

      const queried = mod.pack.entries.find((e) => e.id === ${JSON.stringify(cfg.sampleQueryId)});
      const queryResult = {
        id: queried.id,
        hasBounds: Boolean(queried.bounds && queried.bounds.min && queried.bounds.max),
        hasBudget: Boolean(queried.budget && queried.budget.declaredVertices > 0),
        hasBudgetVariant: Boolean(queried.budgetVariant),
      };
      const afterQuery = { meshCalls, setCalls };

      scanObj(mod.pack, 'pack');
      for (const e of mod[${JSON.stringify(cfg.entriesExportName)}]) {
        scanObj(e, 'entries[' + e.id + ']');
      }
      const afterScan = { meshCalls, setCalls };

      const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
      const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

      const scope = new ResourceScope('cold_load_' + ${JSON.stringify(cfg.shortName)});
      const loaded = await mod.pack.load(scope);
      const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length, disposed: loaded.disposed };

      const extraInstances = mod.pack.entries.map((e) => e.createInstance());
      const distinctInstances = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
      const afterCreateInstance = { meshCalls, setCalls, distinctInstances };

      loaded.dispose();
      const afterManualDispose = {
        meshCalls,
        setCalls,
        loadedDisposed: loaded.disposed,
        scopeDisposed: scope.disposed,
        scopeCallbacks: scope._disposeCallbacks.size,
      };
      loaded.dispose();
      scope.dispose();

      const rootScope = new ResourceScope('cold_loader_' + ${JSON.stringify(cfg.shortName)});
      const packReg = new PackRegistry({
        manifest: {
          schemaVersion: 1,
          contractVersion: 1,
          packs: [
            {
              packId: ${JSON.stringify(cfg.packId)},
              domain: 'cultures',
              modulePath: './' + ${JSON.stringify(cfg.packRelFromPacks)} + '/index.js',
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

      const baseEntries = mod[${JSON.stringify(cfg.entriesExportName)}];
      const nonPhase2 = mod.pack.entries
        .filter((e, i) => e === baseEntries[i])
        .map((e) => e.id)
        .sort();

      console.log(JSON.stringify({
        exportsByFile,
        defaultEqualsPack: mod.default === mod.pack,
        queryResult,
        proxyPaths,
        getterPaths,
        nonPhase2,
        afterImport,
        afterQuery,
        afterScan,
        afterRegister,
        afterLoad,
        afterCreateInstance,
        afterManualDispose,
        afterPackLoader: {
          meshCalls,
          setCalls,
          loadedEntries: rec.entries.length,
          unloaded,
          isLoaded: loader.isLoaded(${JSON.stringify(cfg.packId)}),
        },
      }));
    `;

    const out = JSON.parse(runIsolatedNode(script));
    for (const [name, expected] of Object.entries(cfg.expectedExportsByFile)) {
      assert.deepEqual(out.exportsByFile[name], [...expected], `${cfg.shortName} ${name} exports changed`);
    }
    assert.equal(out.defaultEqualsPack, true);
    assert.deepEqual(out.queryResult, {
      id: cfg.sampleQueryId,
      hasBounds: true,
      hasBudget: true,
      hasBudgetVariant: true,
    });
    assert.deepEqual(out.proxyPaths, []);
    assert.deepEqual(out.getterPaths, []);
    assert.deepEqual(out.nonPhase2, [...cfg.expectedNonPhase2Ids]);
    assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(out.afterQuery, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 12 });
    assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 12, disposed: false });
    assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstances: 12 });
    assert.deepEqual(out.afterManualDispose, {
      meshCalls: 0,
      setCalls: 0,
      loadedDisposed: true,
      scopeDisposed: false,
      scopeCallbacks: 0,
    });
    assert.deepEqual(out.afterPackLoader, {
      meshCalls: 0,
      setCalls: 0,
      loadedEntries: 12,
      unloaded: true,
      isLoaded: false,
    });
  });

  test(`A9-11 ${cfg.shortName}: descriptorMetrics.json schema, hygiene, pack JS audit, and 12-entry root budgetVariant parity`, async () => {
    const rawText = fs.readFileSync(metricsPath, 'utf8');
    assert.equal(rawText.includes(' \u00b7 '), false);
    assert.equal(rawText.includes('\u00b7'), false);
    assert.equal(FORBIDDEN_SMOOTH_WORD_RE.test(rawText), false);
    assert.ok(rawText.endsWith('\n'), 'descriptorMetrics.json must end with a newline');

    const doc = JSON.parse(rawText);
    assert.deepEqual(Object.keys(doc).sort(), ['packId', 'rows', 'version']);
    assert.equal(doc.version, 1);
    assert.equal(doc.packId, cfg.packId);
    assert.equal(doc.rows.length, cfg.expectedEntryCount);

    const rowById = new Map();
    let prevId = null;
    for (const row of doc.rows) {
      assert.deepEqual(Object.keys(row).sort(), ['id', 'inputDigest', 'metrics']);
      assert.match(row.inputDigest, /^[0-9a-f]{64}$/);
      if (prevId !== null) assert.ok(prevId < row.id, `Expected strictly ascending rows: ${row.id} after ${prevId}`);
      prevId = row.id;
      rowById.set(row.id, row);
    }

    for (const fileName of cfg.editedJsFiles) {
      const relFromPacks = `${cfg.packRelFromPacks}/${fileName}`;
      const repoRelPath = `${cfg.packRelDir}/${fileName}`;
      const source = fs.readFileSync(path.join(packDir, fileName), 'utf8');
      assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must not contain middle-dot`);
      const auditErrors = auditPackJsSource(source, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
      assert.deepEqual(auditErrors, [], `${repoRelPath} auditPackJsSource failed: ${JSON.stringify(auditErrors)}`);
      const copyIssues = scanSourceForCopyAndIp(source, repoRelPath);
      assert.deepEqual(copyIssues, [], `${repoRelPath} copy/ip issues: ${JSON.stringify(copyIssues)}`);
      assert.equal(validateTextHygiene(source, repoRelPath).ok, true, `${repoRelPath} text hygiene failed`);
      assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true, `${repoRelPath} smooth primitive check failed`);
      const parsed = parseModuleImports(source, repoRelPath, REPO_ROOT);
      const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
      assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}: ${JSON.stringify(unresolved)}`);
      assert.equal(
        parsed.staticImports.some((item) => item.specifier === 'three' || item.raw === 'three'),
        false,
        `${repoRelPath} must not import three`
      );
      if (fileName === cfg.metricsImporterFile) {
        assert.equal(
          parsed.staticImports.some(
            (item) => item.specifier === './descriptorMetrics.json' || item.raw === './descriptorMetrics.json'
          ),
          true,
          `${repoRelPath} must statically import ./descriptorMetrics.json`
        );
      }
    }

    const mod = await import(pathToFileURL(indexPath).href);
    const { calls } = withMeshCounter(() => {
      for (const entry of mod.pack.entries) {
        const root = getRootBudgetVariant(entry);
        const row = rowById.get(entry.id);
        assert.ok(row, `Missing row for ${entry.id}`);
        assert.deepEqual(root.bounds, row.metrics.bounds, `${entry.id} root bounds mismatch`);
        assert.equal(root.budget.declaredVertices, row.metrics.declaredVertices, `${entry.id} declaredVertices mismatch`);
        assert.equal(root.budget.declaredPrimitives, row.metrics.declaredPrimitives, `${entry.id} declaredPrimitives mismatch`);
        assert.equal(root.budget.declaredDrawCalls, row.metrics.declaredDrawCalls, `${entry.id} declaredDrawCalls mismatch`);
        assert.equal(root.budget.voxelSizeMeters, row.metrics.voxelSizeMeters, `${entry.id} voxelSizeMeters mismatch`);
      }
    });
    assert.equal(calls, 0);
  });

  test(`A9-11 ${cfg.shortName}: single-entry lazy build isolation, dual-LOD build, reverse-order dispose, and rebuild-after-dispose`, async () => {
    const mod = await import(pathToFileURL(indexPath).href);
    const entryA = mod.pack.entries.find((e) => e.id === cfg.sampleV3Id);
    const entryB = mod.pack.entries.find((e) => e.id === cfg.sampleSecondId);
    const dishEntry = mod.pack.entries.find((e) => e.id === cfg.sampleDishId);
    assert.ok(entryA && entryB && dishEntry);

    const baseA = getRootBudgetVariant(entryA);
    const baseB = getRootBudgetVariant(entryB);

    const scope = new ResourceScope(`t23_iso_${cfg.shortName}`);
    const built0 = withMeshCounter(() => baseA.buildVisual({ lodLevel: 0, scope }));
    const built1 = withMeshCounter(() => baseA.buildVisual({ lodLevel: 1, scope }));
    assert.equal(built0.calls, 1, 'Building single base LOD0 entry must invoke meshWithBakedAO exactly once');
    assert.equal(built1.calls, 1, 'Building single base LOD1 entry must invoke meshWithBakedAO exactly once');

    const builtFinal0 = withMeshCounter(() => entryA.buildVisual({ lodLevel: 0, scope }));
    const builtFinal1 = withMeshCounter(() => entryA.buildVisual({ lodLevel: 1, scope }));
    assert.ok(builtFinal0.calls >= 1);
    assert.ok(builtFinal1.calls >= 1);
    assert.notEqual(built0.value, builtFinal0.value);

    // Reverse-order manual release leaves earlier handles intact and zeroes scope counts.
    builtFinal1.value.dispose();
    assert.equal(builtFinal1.value.disposed, true);
    assert.equal(builtFinal0.value.disposed, false);
    builtFinal0.value.dispose();
    assert.equal(builtFinal0.value.disposed, true);
    assert.equal(built1.value.disposed, false);
    built1.value.dispose();
    assert.equal(built1.value.disposed, true);
    assert.equal(built0.value.disposed, false);
    built0.value.dispose();
    assert.equal(built0.value.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(scope._disposeCallbacks.size, 0);

    // Rebuild after dispose succeeds and returns a fresh live handle; neighbor entry B builds independently.
    const rebuilt = withMeshCounter(() => baseA.buildVisual({ lodLevel: 0, scope }));
    const neighbor = withMeshCounter(() => baseB.buildVisual({ lodLevel: 0, scope }));
    assert.equal(rebuilt.calls, 1);
    assert.equal(neighbor.calls, 1);
    assert.equal(rebuilt.value.disposed, false);
    assert.equal(neighbor.value.disposed, false);
    assert.ok(scope.getStats().activeHandles >= 2);
    rebuilt.value.dispose();
    assert.equal(rebuilt.value.disposed, true);
    assert.equal(neighbor.value.disposed, false);
    assert.equal(scope.dispose().errors.length, 0);
    assert.equal(neighbor.value.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
  });

  test(`A9-11 ${cfg.shortName}: offline inspectPackImports rejects missing, extra, duplicate, unsorted, stale, and drifted metrics`, () => {
    const baseDoc = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `t23-offline-${cfg.shortName}-`));
    const writeCase = (name, obj) => {
      const p = path.join(tmpDir, `${name}.json`);
      fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
      return p;
    };

    try {
      const missing = cloneJson(baseDoc);
      missing.rows.pop();
      const missingRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('missing', missing) });
      assert.equal(missingRes.ok, false);
      assert.equal(missingRes.descriptorMetrics.errors.some((e) => e.code === 'missing_metrics_row'), true);

      const extra = cloneJson(baseDoc);
      extra.rows.push({
        id: 'zzz_extra_entry',
        inputDigest: '1'.repeat(64),
        metrics: cloneJson(baseDoc.rows[0].metrics),
      });
      const extraRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('extra', extra) });
      assert.equal(extraRes.ok, false);
      assert.equal(extraRes.descriptorMetrics.errors.some((e) => e.code === 'extra_metrics_row'), true);

      const dup = cloneJson(baseDoc);
      dup.rows.splice(1, 0, cloneJson(dup.rows[0]));
      const dupRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('dup', dup) });
      assert.equal(dupRes.ok, false);
      assert.equal(dupRes.descriptorMetrics.errors.some((e) => e.code === 'duplicate_metrics_row_id'), true);

      const unsorted = cloneJson(baseDoc);
      [unsorted.rows[0], unsorted.rows[1]] = [unsorted.rows[1], unsorted.rows[0]];
      const unsortedRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('unsorted', unsorted) });
      assert.equal(unsortedRes.ok, false);
      assert.equal(unsortedRes.descriptorMetrics.errors.some((e) => e.code === 'unsorted_metrics_rows'), true);

      const stale = cloneJson(baseDoc);
      stale.rows[0].inputDigest = '0'.repeat(64);
      const staleRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('stale', stale) });
      assert.equal(staleRes.ok, false);
      assert.equal(staleRes.descriptorMetrics.errors.some((e) => e.code === 'stale_input_digest'), true);

      const drift = cloneJson(baseDoc);
      drift.rows[0].metrics.declaredVertices += 4;
      const driftRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('drift', drift) });
      assert.equal(driftRes.ok, false);
      assert.equal(driftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

      const lodDrift = cloneJson(baseDoc);
      const targetRow = lodDrift.rows.find((r) => r.id === cfg.sampleV3Id);
      targetRow.metrics.lod0.vertexCount += 4;
      const lodDriftRes = inspectPackImports(cfg.packId, {
        metricsFile: writeCase('lod_drift', lodDrift),
        measure: true,
        ids: [cfg.sampleV3Id],
      });
      assert.equal(lodDriftRes.ok, false);
      assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

      const absentRes = inspectPackImports(cfg.packId, {
        metricsFile: path.join(tmpDir, 'does_not_exist.json'),
        requireMetrics: true,
      });
      assert.equal(absentRes.ok, false);
      assert.equal(absentRes.descriptorMetrics.status, 'missing');

      // Confirm sourceDigest excludes descriptorMetrics.json edits and reacts to source edits.
      const packsCopy = path.join(tmpDir, 'packs');
      const miniDir = path.join(packsCopy, 'mini');
      fs.mkdirSync(miniDir, { recursive: true });
      fs.writeFileSync(path.join(miniDir, 'entries.js'), 'import m from "./descriptorMetrics.json" with { type: "json" };\nexport const V = m.version;\n', 'utf8');
      fs.writeFileSync(path.join(miniDir, 'index.js'), 'export { V } from "./entries.js";\n', 'utf8');
      fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1}\n', 'utf8');
      const rec = { packId: 'mini', resolvedUrl: pathToFileURL(path.join(miniDir, 'index.js')).href };
      const s1 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
      fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1,"rows":[]}\n', 'utf8');
      const s2 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
      assert.equal(s1.sourceDigest, s2.sourceDigest);
      assert.equal(computeEntryInputDigest(s1, 'a'), computeEntryInputDigest(s2, 'a'));
      fs.writeFileSync(path.join(miniDir, 'entries.js'), 'import m from "./descriptorMetrics.json" with { type: "json" };\nexport const V = m.version + 1;\n', 'utf8');
      const s3 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
      assert.notEqual(s1.sourceDigest, s3.sourceDigest);
      assert.notEqual(computeEntryInputDigest(s1, 'a'), computeEntryInputDigest(s3, 'a'));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test(`A9-11 ${cfg.shortName}: runtime import fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json`, () => {
    const baseDoc = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
    const cases = {};

    const missing = cloneJson(baseDoc);
    missing.rows.pop();
    cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

    const extra = cloneJson(baseDoc);
    extra.rows.push({
      id: 'zzz_extra_entry',
      inputDigest: '1'.repeat(64),
      metrics: cloneJson(baseDoc.rows[0].metrics),
    });
    cases.extra_row = { source: JSON.stringify(extra), expect: /Unexpected descriptorMetrics\.json row count/ };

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

    const badVs = cloneJson(baseDoc);
    badVs.rows[0].metrics.voxelSizeMeters = 0;
    cases.bad_voxel_size = { source: JSON.stringify(badVs), expect: /Invalid voxelSizeMeters/ };

    const zeroVerts = cloneJson(baseDoc);
    zeroVerts.rows[0].metrics.declaredVertices = 0;
    cases.zero_vertices = { source: JSON.stringify(zeroVerts), expect: /declaredVertices out of range/ };

    const hugePrims = cloneJson(baseDoc);
    hugePrims.rows[0].metrics.declaredPrimitives = 999999;
    cases.huge_primitives = { source: JSON.stringify(hugePrims), expect: /declaredPrimitives out of range/ };

    const badDraws = cloneJson(baseDoc);
    badDraws.rows[0].metrics.declaredDrawCalls = 99;
    cases.bad_draw_calls = { source: JSON.stringify(badDraws), expect: /declaredDrawCalls mismatch/ };

    cases.proto_key = {
      source: `{"__proto__":{},"version":1,"packId":${JSON.stringify(cfg.packId)},"rows":[]}`,
      expect: /Forbidden key/,
    };

    cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `t23-runtime-${cfg.shortName}-`));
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
        const PROPAGATE = new Set(${JSON.stringify([...cfg.propagateSpecifiers])});
        export async function resolve(specifier, context, nextResolve) {
          if (context.parentURL && context.parentURL.includes('?t23_case=')) {
            const tag = new URL(context.parentURL).searchParams.get('t23_case');
            if (specifier === './descriptorMetrics.json' || PROPAGATE.has(specifier)) {
              const resolved = await nextResolve(specifier, context);
              return { ...resolved, url: resolved.url + '?t23_case=' + encodeURIComponent(tag) };
            }
          }
          return nextResolve(specifier, context);
        }
        export async function load(url, context, nextLoad) {
          if (url.includes('descriptorMetrics.json?t23_case=')) {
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
        const baseUrl = ${JSON.stringify(pathToFileURL(indexPath).href)};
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
        assert.equal(res.threw, true, `${cfg.shortName} case "${name}" must reject during import`);
        assert.match(res.message, spec.expect, `${cfg.shortName} case "${name}" unexpected error: ${res.message}`);
        assert.equal(res.meshCalls, 0, `${cfg.shortName} case "${name}" must perform 0 mesh calls`);
        assert.equal(res.setCalls, 0, `${cfg.shortName} case "${name}" must perform 0 grid.set calls`);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
}

test('A9-11 greyharbor: ResourceScope ownership, unique handle IDs, rollback on failure, and upgrade passthrough', async () => {
  const { pack } = await import(
    pathToFileURL(path.join(REPO_ROOT, 'src/content/packs/cultures/greyharbor_shipyard_admiralty/index.js')).href
  );
  const { upgradeAdmiraltyEntry, measureAdmiraltyLod0 } = await import(
    pathToFileURL(path.join(REPO_ROOT, 'src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyVoxelMesher.js')).href
  );
  const { MAT_KEYS_DUAL_ADMIRALTY } = await import(
    pathToFileURL(path.join(REPO_ROOT, 'src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyHelpers.js')).href
  );

  // Unknown entry passes through upgradeAdmiraltyEntry with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c4_gh_unknown_passthrough' });
  const { calls: upCalls } = withMeshCounter(() => {
    assert.equal(upgradeAdmiraltyEntry(passthrough), passthrough);
  });
  assert.equal(upCalls, 0);

  // Live measureAdmiraltyLod0 remains functional and matches descriptorMetrics.json.
  const disk = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, 'src/content/packs/cultures/greyharbor_shipyard_admiralty/descriptorMetrics.json'),
      'utf8'
    )
  );
  const hatRow = disk.rows.find((r) => r.id === 'c4_gh_garment_plumed_cocked_bicorne_hat');
  const live = withMeshCounter(() =>
    measureAdmiraltyLod0('c4_gh_garment_plumed_cocked_bicorne_hat', 'garment', 'plumed_cocked_bicorne_hat', MAT_KEYS_DUAL_ADMIRALTY)
  );
  assert.equal(live.calls, 1);
  assert.deepEqual(live.value.bounds, hatRow.metrics.bounds);
  assert.equal(live.value.budget.declaredVertices, hatRow.metrics.declaredVertices);

  // pack.load does not dispose borrowed scope on manual dispose; scope.dispose flips loaded.disposed.
  const loadScope = new ResourceScope('gh_load_1');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  assert.equal(loadScope.dispose().errors.length, 0);

  const loadScope2 = new ResourceScope('gh_load_2');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  const hatFinal = pack.entries.find((e) => e.id === 'c4_gh_garment_plumed_cocked_bicorne_hat');
  const hatBase = getRootBudgetVariant(hatFinal);

  // Duplicate base and V3 visuals in the same scope get unique monotonic IDs (no overwrite/leak).
  for (const [label, target] of [['base', hatBase], ['v3', hatFinal]]) {
    const scope = new ResourceScope(`gh_dup_${label}`);
    const h1 = target.buildVisual({ lodLevel: 0, scope });
    const h2 = target.buildVisual({ lodLevel: 0, scope });
    assert.equal(scope._entries.size, 2, `${label}: duplicate visuals must have distinct ResourceScope IDs`);
    h1.dispose();
    assert.equal(h1.disposed, true);
    assert.equal(h2.disposed, false);
    assert.equal(scope._entries.size, 1);
    h1.dispose();

    // Throwing trackDisposable rolls back without harming live h2 or leaking entries.
    const origTrack = scope.trackDisposable.bind(scope);
    scope.trackDisposable = () => {
      throw new Error('simulated_gh_track_failure');
    };
    try {
      assert.throws(() => target.buildVisual({ lodLevel: 0, scope }), /simulated_gh_track_failure/);
    } finally {
      scope.trackDisposable = origTrack;
    }
    assert.equal(scope._entries.size, 1);
    assert.equal(h2.disposed, false);
    assert.equal(scope.dispose().errors.length, 0);
    assert.equal(h2.disposed, true);
    assert.equal(scope._entries.size, 0);

    // Minimal onDispose-only scope cancels cleanly on manual dispose.
    const cbs = new Set();
    let cancels = 0;
    const miniScope = {
      disposed: false,
      onDispose(fn) {
        cbs.add(fn);
        return () => {
          cancels += 1;
          cbs.delete(fn);
        };
      },
    };
    const hm = target.buildVisual({ lodLevel: 0, scope: miniScope });
    assert.equal(cbs.size, 1);
    hm.dispose();
    assert.equal(hm.disposed, true);
    assert.equal(cancels, 1);
    assert.equal(cbs.size, 0);

    // Already-disposed scope skips tracking without throwing.
    const deadScope = new ResourceScope(`gh_dead_${label}`);
    deadScope.dispose();
    const hd = target.buildVisual({ lodLevel: 0, scope: deadScope });
    assert.equal(hd.disposed, false);
    hd.dispose();
    assert.equal(hd.disposed, true);
  }
});

test('A9-11 astral: ResourceScope ownership, unique handle IDs, retain rollback, and upgrade passthrough', async () => {
  const { pack } = await import(
    pathToFileURL(path.join(REPO_ROOT, 'src/content/packs/cultures/astral_order_scriptorium_sanctuary/index.js')).href
  );
  const { upgradeScriptoriumCultureEntry } = await import(
    pathToFileURL(path.join(REPO_ROOT, 'src/content/packs/cultures/astral_order_scriptorium_sanctuary/mastercraftPart1.js')).href
  );
  const { measureScriptoriumLod0, SCRIPTORIUM_DUAL_MATERIAL_KEYS } = await import(
    pathToFileURL(path.join(REPO_ROOT, 'src/content/packs/cultures/astral_order_scriptorium_sanctuary/scriptoriumVoxelMesher.js')).href
  );
  const { SCRIPTORIUM_RECIPE_MAP } = await import(
    pathToFileURL(path.join(REPO_ROOT, 'src/content/packs/cultures/astral_order_scriptorium_sanctuary/scriptoriumRecipes.js')).href
  );

  // Unknown entry passes through upgradeScriptoriumCultureEntry with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c4_as_unknown_passthrough' });
  const { calls: upCalls } = withMeshCounter(() => {
    assert.equal(upgradeScriptoriumCultureEntry(passthrough), passthrough);
  });
  assert.equal(upCalls, 0);

  // Live measureScriptoriumLod0 remains functional and matches descriptorMetrics.json.
  const disk = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, 'src/content/packs/cultures/astral_order_scriptorium_sanctuary/descriptorMetrics.json'),
      'utf8'
    )
  );
  const cowlId = 'c4_as_garment_silver_thread_monastic_cowl';
  const cowlRow = disk.rows.find((r) => r.id === cowlId);
  const live = withMeshCounter(() =>
    measureScriptoriumLod0(cowlId, 'garment', SCRIPTORIUM_RECIPE_MAP[cowlId], SCRIPTORIUM_DUAL_MATERIAL_KEYS)
  );
  assert.equal(live.calls, 1);
  assert.deepEqual(live.value.bounds, cowlRow.metrics.bounds);
  assert.equal(live.value.budget.declaredVertices, cowlRow.metrics.declaredVertices);

  // pack.load does not dispose borrowed scope on manual dispose; scope.dispose flips loaded.disposed.
  const loadScope = new ResourceScope('as_load_1');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  assert.equal(loadScope.dispose().errors.length, 0);

  const loadScope2 = new ResourceScope('as_load_2');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  const cowlFinal = pack.entries.find((e) => e.id === cowlId);
  const cowlBase = getRootBudgetVariant(cowlFinal);

  for (const [label, target] of [['base', cowlBase], ['v3', cowlFinal]]) {
    const scope = new ResourceScope(`as_dup_${label}`);
    const h1 = target.buildVisual({ lodLevel: 0, scope });
    const h2 = target.buildVisual({ lodLevel: 0, scope });
    const expectedPerVisual = h1.object3D.children.length;
    assert.ok(expectedPerVisual >= 2, `${label}: expected >=2 sub-mesh children`);
    assert.equal(scope._entries.size, expectedPerVisual * 2, `${label}: duplicate visuals must have unique geometry IDs`);
    assert.equal(scope._disposeCallbacks.size, 2);

    h1.dispose();
    assert.equal(h1.disposed, true);
    assert.equal(h2.disposed, false);
    assert.equal(scope._entries.size, expectedPerVisual);
    assert.equal(scope._disposeCallbacks.size, 1);
    h1.dispose();

    // Throwing scope.retain on the 2nd geometry rolls back the 1st retained handle and rejected geometry without harming h2.
    let retainCalls = 0;
    const origRetain = scope.retain.bind(scope);
    const rejected = [];
    scope.retain = (resource, meta) => {
      retainCalls += 1;
      if (retainCalls === 2) {
        rejected.push(resource);
        throw new Error('simulated_as_retain_failure');
      }
      return origRetain(resource, meta);
    };
    try {
      assert.throws(() => target.buildVisual({ lodLevel: 0, scope }), /simulated_as_retain_failure/);
    } finally {
      scope.retain = origRetain;
    }
    assert.equal(rejected.length, 1);
    assert.equal(scope._entries.size, expectedPerVisual);
    assert.equal(scope._disposeCallbacks.size, 1);
    assert.equal(h2.disposed, false);

    // Throwing scope.onDispose after retain rolls back all retained handles without harming h2.
    const origOnDispose = scope.onDispose.bind(scope);
    scope.onDispose = () => {
      throw new Error('simulated_as_on_dispose_failure');
    };
    try {
      assert.throws(() => target.buildVisual({ lodLevel: 0, scope }), /simulated_as_on_dispose_failure/);
    } finally {
      scope.onDispose = origOnDispose;
    }
    assert.equal(scope._entries.size, expectedPerVisual);
    assert.equal(scope._disposeCallbacks.size, 1);
    assert.equal(h2.disposed, false);

    assert.equal(scope.dispose().errors.length, 0);
    assert.equal(h2.disposed, true);
    assert.equal(scope._entries.size, 0);
    assert.equal(scope._disposeCallbacks.size, 0);

    // Minimal trackDisposable-only scope uses unique monotonic IDs and releases cleanly.
    const trackedMap = new Map();
    const trackScope = {
      disposed: false,
      trackDisposable(fn, meta) {
        assert.equal(trackedMap.has(meta.id), false, `Duplicate trackDisposable id: ${meta.id}`);
        trackedMap.set(meta.id, fn);
        return {
          release() {
            trackedMap.delete(meta.id);
          },
        };
      },
    };
    const ht1 = target.buildVisual({ lodLevel: 0, scope: trackScope });
    const ht2 = target.buildVisual({ lodLevel: 0, scope: trackScope });
    assert.equal(trackedMap.size, 2);
    ht1.dispose();
    assert.equal(ht1.disposed, true);
    assert.equal(ht2.disposed, false);
    assert.equal(trackedMap.size, 1);
    for (const fn of trackedMap.values()) fn();
    assert.equal(ht2.disposed, true);

    // Already-disposed scope skips tracking without throwing.
    const deadScope = new ResourceScope(`as_dead_${label}`);
    deadScope.dispose();
    const hd = target.buildVisual({ lodLevel: 0, scope: deadScope });
    assert.equal(hd.disposed, false);
    hd.dispose();
    assert.equal(hd.disposed, true);
  }
});
