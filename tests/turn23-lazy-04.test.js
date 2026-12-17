/**
 * @file tests/turn23-lazy-04.test.js
 * Turn 23 A9-04 (`WP-23N`) regression suite for `pack_c2_wardrobe_fashion_dyes`
 * (cold-import meshing removal: 35 -> 0, offline descriptorMetrics.json contract,
 * borrowed garment slot/dye/clearance query isolation, single-entry lazy build isolation,
 * dual-LOD base-vs-final parity, reverse-order disposal, dual-channel dyeing parity,
 * offline and runtime fail-closed rejection paths, and ResourceScope ownership/rollback hygiene).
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
  FASHION_SLOTS,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const PACK_REGRESSION_CONFIG = Object.freeze({
  packId: 'pack_c2_wardrobe_fashion_dyes',
  packRelDir: 'src/content/packs/wardrobe',
  packRelFromPacks: 'wardrobe',
  expectedEntryCount: 35,
  expectedOverrideCount: 35,
  expectedIndexExports: Object.freeze([
    'BASE_CLASSES_USED',
    'SHELL_LAYER_BANDS',
    'SHELL_OFFSET_BY_LAYER',
    'WARDROBE_GARMENT_ENTRIES',
    'WARDROBE_POLITY_IDS',
    'WARDROBE_SHARED_MATERIAL_KEYS',
    'default',
    'pack',
    'parseDyeHex',
    'resolveSpecShellOffset',
  ]),
  expectedCatalogExports: Object.freeze([
    'WARDROBE_GARMENT_ENTRIES',
    'WARDROBE_POLITY_IDS',
  ]),
  expectedMesherExports: Object.freeze([
    'CH_EMPTY',
    'CH_FIXED',
    'CH_PRIMARY',
    'CH_SECONDARY',
    'GarmentMicroVoxelGrid',
    'SHADE_BASE',
    'SHADE_DARK',
    'SHADE_DEEP',
    'SHADE_HIGHLIGHT',
    'SHADE_LIGHT',
    'SHELL_LAYER_BANDS',
    'SHELL_OFFSET_BY_LAYER',
    'WARDROBE_SHARED_MATERIAL_KEYS',
    'buildGarmentVisualHandle',
    'measureGarmentLod0',
    'modulateHexShade',
    'parseDyeHex',
    'resolveSpecShellOffset',
  ]),
  expectedC5Exports: Object.freeze(['C5_ADVENTURER_GARMENT_SPECS']),
  expectedPart1Exports: Object.freeze(['WARDROBE_PART1_SPECS', 'upgradeWardrobePart1Entry']),
  expectedPart2Exports: Object.freeze(['WARDROBE_PART2_SPECS', 'upgradeWardrobePart2Entry']),
  expectedDirectSourceFiles: Object.freeze([
    'c5AdventurerGarments.js',
    'garmentCatalog.js',
    'garmentVoxelMesher.js',
    'index.js',
    'mastercraftPart1.js',
    'mastercraftPart2.js',
  ]),
  sampleIds: Object.freeze([
    'c2_ward_hat_morningstar_plumed_beret',
    'c2_ward_face_clockwork_brass_monocle',
    'c5_wrd_upper_pauldron_belted_adventurer_doublet',
    'c2_ward_lower_astral_layered_astrologer_skirt',
    'c5_wrd_foot_cross_strapped_calfskin_boots',
    'c2_ward_cloak_astral_nebula_mantle',
    'c2_ward_waist_morningstar_signet_rapier_sash',
  ]),
});

// Pinned pre-migration baseline (`e88e5f57`, import=35) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  '24773cc1398d050023ce42b4b6ed571b6693955f5caa997356fd348f2e7ebfaa';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  'f86e3ec35005f53a23f9ef470ca601d24e6b4abf46e7476598d49ccec13271f1';
const BASELINE_BASE_LOD0_SHA =
  'b0aeda11944728fe9d31a37caffa050acf4217d2351f78661d69f06cc8a3ed0d';
const BASELINE_BASE_LOD1_SHA =
  'e006d75897ea9e5745fcccd6870840b6972ad7bac65e25afc5037f6482b82072';
const BASELINE_FINAL_LOD0_SHA =
  '0de8ab8ef830012d8d2fde9e13cecc948cef32cd47b669f7bafb2803afdb7b3b';
const BASELINE_FINAL_LOD1_SHA =
  'a1adcb9657409b20e81bb6d94a91910f8651b71a39abfea9c4258aa3dad72c4c';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const CATALOG_PATH = path.join(PACK_DIR, 'garmentCatalog.js');
const MESHER_PATH = path.join(PACK_DIR, 'garmentVoxelMesher.js');
const C5_PATH = path.join(PACK_DIR, 'c5AdventurerGarments.js');
const PART1_PATH = path.join(PACK_DIR, 'mastercraftPart1.js');
const PART2_PATH = path.join(PACK_DIR, 'mastercraftPart2.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const PACK_REGISTRY_PATH = path.join(REPO_ROOT, 'src/content/packs/PackRegistry.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');

const FORBIDDEN_SMOOTH_WORD_RE =
  /\b(?:sphere|cylinder|cone|torus|torusknot|icosahedron|dodecahedron|octahedron|tetrahedron|capsule|lathe|tube|ring|circle)\b/i;

function readDiskMetrics() {
  return JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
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

function floatArraysDiffer(arrA, arrB) {
  if (arrA.length !== arrB.length) return true;
  for (let i = 0; i < arrA.length; i += 1) {
    if (Math.abs(arrA[i] - arrB[i]) > 1e-5) return true;
  }
  return false;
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

test('A9-04 cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity', () => {
  const report = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    requireMetrics: true,
    measure: true,
    timeoutMs: 90000,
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

  assert.deepEqual(
    report.sourceSummary.files.map((item) => item.path),
    [...PACK_REGRESSION_CONFIG.expectedDirectSourceFiles]
  );
  const selfExcluded = report.sourceSummary.excludedFiles.some(
    (item) => item.path === 'descriptorMetrics.json' && item.reason === 'self_reference'
  );
  assert.equal(selfExcluded, true, 'descriptorMetrics.json must be excluded as self_reference from sourceDigest');
  assert.equal(report.sourceSummary.unresolvedImports.length, 0);

  const diskMetrics = readDiskMetrics();
  assert.deepEqual(diskMetrics, report.suggestedDescriptorMetrics);
  assert.equal(report.measureSummary.measuredEntries, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.measureSummary.failedEntries, 0);
  assert.equal(report.measureSummary.baseMeasuredEntries, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.measureSummary.finalMeasuredEntries, PACK_REGRESSION_CONFIG.expectedEntryCount);

  assert.equal(sha256Json(report.entries.map((e) => e.id)), BASELINE_ENTRY_IDS_SHA);
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.descriptorDigest])),
    BASELINE_DESCRIPTOR_DIGESTS_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['0'].buildHash])),
    BASELINE_BASE_LOD0_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['1'].buildHash])),
    BASELINE_BASE_LOD1_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['0'].buildHash])),
    BASELINE_FINAL_LOD0_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['1'].buildHash])),
    BASELINE_FINAL_LOD1_SHA
  );
});

test('A9-04 fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, garment metadata queries, register, and load', () => {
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

    const mod = await import(${JSON.stringify(pathToFileURL(INDEX_PATH).href)});
    const catalog = await import(${JSON.stringify(pathToFileURL(CATALOG_PATH).href)});
    const mesher = await import(${JSON.stringify(pathToFileURL(MESHER_PATH).href)});
    const c5 = await import(${JSON.stringify(pathToFileURL(C5_PATH).href)});
    const p1 = await import(${JSON.stringify(pathToFileURL(PART1_PATH).href)});
    const p2 = await import(${JSON.stringify(pathToFileURL(PART2_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    const borrowed = mod.pack.entries.find((e) => e.id === 'c2_ward_cloak_astral_nebula_mantle');
    const borrowedQuery = {
      id: borrowed.id,
      slot: borrowed.garmentMeta.slot,
      shellLayer: borrowed.garmentMeta.shellLayer,
      shellOffsetMeters: borrowed.garmentMeta.shellOffsetMeters,
      bodyMask: borrowed.garmentMeta.bodyMask,
      dyeChannels: borrowed.garmentMeta.dyeChannels,
      boundsMaxY: borrowed.bounds.max.y,
      baseBoundsMaxY: borrowed.budgetVariant.bounds.max.y,
    };
    const afterBorrowedQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.WARDROBE_GARMENT_ENTRIES) {
      scanObj(e, 'entries[' + e.id + ']');
    }
    const afterScan = { meshCalls, setCalls };

    const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

    const scope = new ResourceScope('cold_load');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const extraInstances = mod.pack.entries.map((e) => e.createInstance());
    const distinctInstanceIds = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const afterCreateInstance = { meshCalls, setCalls, distinctInstanceIds };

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
            packId: 'pack_c2_wardrobe_fashion_dyes',
            domain: 'wardrobe',
            modulePath: './wardrobe/index.js',
            enabled: true,
            loader: async () => mod,
          },
        ],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack('pack_c2_wardrobe_fashion_dyes');
    const unloaded = loader.unloadPack('pack_c2_wardrobe_fashion_dyes');
    rootScope.dispose();
    const afterPackLoader = {
      meshCalls,
      setCalls,
      loadedEntries: rec.entries.length,
      unloaded,
      isLoaded: loader.isLoaded('pack_c2_wardrobe_fashion_dyes'),
    };

    const slotCounts = {};
    for (const e of mod.pack.entries) {
      slotCounts[e.garmentMeta.slot] = (slotCounts[e.garmentMeta.slot] || 0) + 1;
    }

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      catalogExports: Object.keys(catalog).sort(),
      mesherExports: Object.keys(mesher).sort(),
      c5Exports: Object.keys(c5).sort(),
      part1Exports: Object.keys(p1).sort(),
      part2Exports: Object.keys(p2).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      entriesSameRef: mod.pack.entries === mod.WARDROBE_GARMENT_ENTRIES,
      borrowedQuery,
      counts: {
        total: mod.pack.entries.length,
        c2: mod.pack.entries.filter((e) => e.id.startsWith('c2_ward_')).length,
        c5: mod.pack.entries.filter((e) => e.id.startsWith('c5_wrd_')).length,
        part1: Object.keys(p1.WARDROBE_PART1_SPECS).length,
        part2: Object.keys(p2.WARDROBE_PART2_SPECS).length,
        mastercraft: mod.pack.entries.filter((e) => e.craftTier === 'v3_mastercraft').length,
      },
      slotCounts,
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        garmentMeta: countField(mod.pack.entries, 'garmentMeta'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        budget: countField(mod.pack.entries, 'budget'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
      },
      proxyPaths,
      getterPaths,
      afterImport,
      afterBorrowedQuery,
      afterScan,
      afterRegister,
      afterLoad,
      afterCreateInstance,
      afterManualDispose,
      afterPackLoader,
    }));
  `;

  const out = JSON.parse(runIsolatedNode(script));
  assert.deepEqual(out.indexExports, [...PACK_REGRESSION_CONFIG.expectedIndexExports]);
  assert.deepEqual(out.catalogExports, [...PACK_REGRESSION_CONFIG.expectedCatalogExports]);
  assert.deepEqual(out.mesherExports, [...PACK_REGRESSION_CONFIG.expectedMesherExports]);
  assert.deepEqual(out.c5Exports, [...PACK_REGRESSION_CONFIG.expectedC5Exports]);
  assert.deepEqual(out.part1Exports, [...PACK_REGRESSION_CONFIG.expectedPart1Exports]);
  assert.deepEqual(out.part2Exports, [...PACK_REGRESSION_CONFIG.expectedPart2Exports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.equal(out.entriesSameRef, true);
  assert.equal(out.borrowedQuery.id, 'c2_ward_cloak_astral_nebula_mantle');
  assert.equal(out.borrowedQuery.slot, 'cloak_backpiece');
  assert.equal(out.borrowedQuery.shellLayer, 4);
  assert.equal(out.borrowedQuery.shellOffsetMeters, 0.068);
  assert.deepEqual(out.borrowedQuery.bodyMask, ['BACK', 'NECK']);
  assert.deepEqual(out.borrowedQuery.dyeChannels, { primary: true, secondary: true, hardwareFixed: true });
  assert.ok(out.borrowedQuery.boundsMaxY > 0 && out.borrowedQuery.baseBoundsMaxY > 0);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterBorrowedQuery, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 35 });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 35 });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 35 });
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
    loadedEntries: 35,
    unloaded: true,
    isLoaded: false,
  });
  assert.deepEqual(out.counts, {
    total: 35,
    c2: 21,
    c5: 14,
    part1: 17,
    part2: 18,
    mastercraft: 35,
  });
  assert.equal(Object.keys(out.slotCounts).length, 7);
  for (const slot of FASHION_SLOTS) {
    assert.equal(out.slotCounts[slot], 5, `Expected 5 garments in slot ${slot}`);
  }
  assert.deepEqual(out.fieldCounts, {
    bounds: 35,
    colliders: 35,
    garmentMeta: 35,
    iconRecipe: 35,
    budget: 35,
    budgetVariant: 35,
  });
});

test('A9-04 descriptorMetrics.json schema, hygiene, pack JS audit, and 35-entry budgetVariant parity', async () => {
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

  for (const fileName of ['index.js', 'garmentCatalog.js', 'garmentVoxelMesher.js']) {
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
    const copyIssues = scanSourceForCopyAndIp(src, repoRelPath);
    assert.deepEqual(copyIssues, [], `Copy/IP issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`);
    assert.equal(src.includes(' \u00b7 '), false);
  }

  const { pack, WARDROBE_GARMENT_ENTRIES } = await import(pathToFileURL(INDEX_PATH).href);
  const { WARDROBE_GARMENT_ENTRIES: RAW_ENTRIES } = await import(pathToFileURL(CATALOG_PATH).href);
  assert.equal(pack.entries.length, 35);
  assert.equal(RAW_ENTRIES.length, 35);

  const { calls: inspectCalls } = withMeshCounter(() => {
    for (let i = 0; i < 35; i += 1) {
      const finalEntry = pack.entries[i];
      const modEntry = WARDROBE_GARMENT_ENTRIES[i];
      const baseEntry = finalEntry.budgetVariant;
      assert.equal(finalEntry, modEntry);
      assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
      assert.equal(baseEntry, RAW_ENTRIES[i]);

      const row = rowById.get(finalEntry.id);
      assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
      assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
      assert.equal(maxBoundsDiff(baseEntry.colliders[0].bounds, row.metrics.bounds), 0);
      assert.equal(baseEntry.bounds.min.y, 0);
      assert.equal(Object.isFrozen(baseEntry.bounds), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
      assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
      assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
      assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
      assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
      assert.equal(finalEntry.craftTier, 'v3_mastercraft');
      assert.equal(finalEntry.bounds.min.y, 0);
      assert.ok(finalEntry.bounds.max.y > 0);
    }
  });
  assert.equal(inspectCalls, 0);
});

test('A9-04 single-entry lazy build isolation, dual-LOD reverse release, dyeing invariance, and failure recovery', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { buildGarmentVisualHandle, measureGarmentLod0 } = await import(pathToFileURL(MESHER_PATH).href);
  const { C5_ADVENTURER_GARMENT_SPECS } = await import(pathToFileURL(C5_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  for (const id of PACK_REGRESSION_CONFIG.sampleIds) {
    const finalEntry = entryById.get(id);
    assert.ok(finalEntry, `Missing entry ${id}`);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);

    // Build base LOD0 and LOD1 on a shared scope and dispose in reverse order (LOD1 -> LOD0).
    const baseScope = new ResourceScope(`lazy_base_rev_${id}`);
    const baseHandles = [];
    for (const lodLevel of [0, 1]) {
      const { value: handle, calls } = withMeshCounter(() =>
        baseEntry.buildVisual({ lodLevel, scope: baseScope })
      );
      assert.equal(calls, 1, `Base build for ${id} LOD${lodLevel} must trigger exactly 1 mesh call`);
      assert.equal(handle.craftTier, 'v2_sculpted');
      const expectedLod = row.metrics[`lod${lodLevel}`];
      assert.equal(maxBoundsDiff(handle.bounds, expectedLod.bounds), 0);
      assert.equal(handle.stats.vertexCount, expectedLod.vertexCount);
      assert.equal(handle.stats.triangleCount, expectedLod.triangleCount);
      assert.equal(handle.stats.quadCount, expectedLod.quadCount);
      assert.equal(handle.stats.drawCalls, expectedLod.drawCalls);
      assert.equal(handle.stats.solidVoxels, expectedLod.solidVoxels);
      assert.equal(handle.stats.distinctColorCount, expectedLod.distinctColorCount);
      assert.ok(Math.abs(handle.stats.voxelSizeMeters - expectedLod.voxelSizeMeters) <= 1e-6);
      baseHandles.push(handle);
    }
    baseHandles[1].dispose();
    assert.equal(baseHandles[1].disposed, true);
    assert.equal(baseHandles[0].disposed, false);
    assert.equal(baseHandles[0].object3D.children.every((c) => c.material.disposed === false), true);
    baseHandles[0].dispose();
    assert.equal(baseHandles[0].disposed, true);
    assert.equal(baseScope._entries.size, 0);
    assert.equal(baseScope._disposeCallbacks.size, 0);
    assert.equal(baseScope.dispose().errors.length, 0);

    // Build final V3 LOD0 and LOD1 and dispose in reverse order (LOD1 -> LOD0).
    const finalScope = new ResourceScope(`lazy_final_rev_${id}`);
    const finalHandles = [];
    for (const lodLevel of [0, 1]) {
      const { value: handle, calls } = withMeshCounter(() =>
        finalEntry.buildVisual({ lodLevel, scope: finalScope })
      );
      assert.equal(calls, 1, `Final build for ${id} LOD${lodLevel} must build exactly 1 mesh`);
      assert.ok(handle && handle.object3D, `Final build for ${id} LOD${lodLevel} must return object3D`);
      assert.equal(handle.craftTier, 'v3_mastercraft');
      finalHandles.push(handle);
    }
    finalHandles[1].dispose();
    assert.equal(finalHandles[1].disposed, true);
    assert.equal(finalHandles[0].disposed, false);
    assert.equal(finalScope._disposeCallbacks.size, 1);
    finalHandles[0].dispose();
    assert.equal(finalHandles[0].disposed, true);
    assert.equal(finalScope._disposeCallbacks.size, 0);
    assert.equal(finalScope.dispose().errors.length, 0);

    // contractBudget delegates to base V2 factory (1 mesh call).
    const budgetScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: budgetScope })
    );
    assert.equal(cbCalls, 1, `contractBudget build for ${id} must trigger 1 mesh call`);
    assert.equal(cbHandle.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    assert.equal(budgetScope.dispose().errors.length, 0);
    assert.equal(cbHandle.disposed, true);
  }

  // Dual-channel dyeing parity & fixed hardware invariance on sample garment.
  const cloakBase = entryById.get('c2_ward_cloak_astral_nebula_mantle').budgetVariant;
  const hDef = cloakBase.buildVisual({ lodLevel: 0 });
  const hPri = cloakBase.buildVisual({ lodLevel: 0, primaryDyeHex: 0xe63946 });
  const hSec = cloakBase.buildVisual({ lodLevel: 0, primaryDyeHex: 0xe63946, secondaryDyeHex: '#14b8a6' });
  const getRole = (h, role) => h.object3D.mesh.subMeshes.find((m) => m.channelRole === role);
  assert.equal(floatArraysDiffer(getRole(hDef, 'dyeable_fabric').colors, getRole(hPri, 'dyeable_fabric').colors), true);
  assert.equal(floatArraysDiffer(getRole(hPri, 'dyeable_fabric').colors, getRole(hSec, 'dyeable_fabric').colors), true);
  assert.deepEqual(Array.from(getRole(hDef, 'hardware_fixed').colors), Array.from(getRole(hPri, 'hardware_fixed').colors));
  assert.deepEqual(Array.from(getRole(hDef, 'hardware_fixed').colors), Array.from(getRole(hSec, 'hardware_fixed').colors));
  hSec.dispose();
  hPri.dispose();
  hDef.dispose();

  // Rebuild after dispose succeeds cleanly with identical vertex count.
  const rebuilt = cloakBase.buildVisual({ lodLevel: 0 });
  assert.equal(rebuilt.stats.vertexCount, rowById.get('c2_ward_cloak_astral_nebula_mantle').metrics.lod0.vertexCount);
  rebuilt.dispose();
  assert.equal(rebuilt.disposed, true);

  // measureGarmentLod0 recovers cleanly after a transient meshWithBakedAO failure and validates input.
  assert.throws(() => measureGarmentLod0(null), TypeError);
  assert.throws(() => measureGarmentLod0({}), TypeError);
  assert.throws(() => buildGarmentVisualHandle(null, null), TypeError);
  assert.throws(() => buildGarmentVisualHandle({ id: 'bad_grid' }, {}), TypeError);

  const sampleSpec = C5_ADVENTURER_GARMENT_SPECS[0];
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
    assert.throws(() => measureGarmentLod0(sampleSpec), /simulated_mesh_failure/);
    const recovered = measureGarmentLod0(sampleSpec);
    const expected = rowById.get(sampleSpec.id).metrics;
    assert.equal(maxBoundsDiff(recovered.bounds, expected.bounds), 0);
    assert.equal(recovered.declaredVertices, expected.declaredVertices);
    assert.equal(recovered.declaredPrimitives, expected.declaredPrimitives);
    assert.equal(recovered.declaredDrawCalls, expected.declaredDrawCalls);
    assert.equal(recovered.voxelSizeMeters, expected.voxelSizeMeters);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
});

test('A9-04 offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'a9-04-metrics-'));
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
      id: 'c5_wrd_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c5_wrd_zzz_nonexistent'), true);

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

    const lodDriftDoc = cloneJson(baseDoc);
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c2_ward_hat_morningstar_plumed_beret');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c2_ward_hat_morningstar_plumed_beret'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c2_nonexistent_wardrobe');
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

test('A9-04 runtime index.js and garmentCatalog.js fail closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c5_wrd_zzz_extra',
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

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
  cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[0].metrics.declaredDrawCalls = 3;
  cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

  const zeroVerts = cloneJson(baseDoc);
  zeroVerts.rows[0].metrics.declaredVertices = 0;
  cases.zero_vertices = { source: JSON.stringify(zeroVerts), expect: /Invalid integer .*declaredVertices/ };

  const overVerts = cloneJson(baseDoc);
  overVerts.rows[0].metrics.declaredVertices = 5000;
  cases.over_budget_vertices = { source: JSON.stringify(overVerts), expect: /declaredVertices exceeds budget/ };

  const floatPrims = cloneJson(baseDoc);
  floatPrims.rows[0].metrics.declaredPrimitives = 12.5;
  cases.float_primitives = { source: JSON.stringify(floatPrims), expect: /Invalid integer .*declaredPrimitives/ };

  const overPrims = cloneJson(baseDoc);
  overPrims.rows[0].metrics.declaredPrimitives = 99;
  cases.over_budget_primitives = { source: JSON.stringify(overPrims), expect: /declaredPrimitives exceeds budget/ };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c2_wardrobe_fashion_dyes","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.non_object_root = {
    source: '[]',
    expect: /root must be a plain object/,
  };

  cases.non_array_rows = {
    source: '{"version":1,"packId":"pack_c2_wardrobe_fashion_dyes","rows":{}}',
    expect: /rows must be an array/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'a9-04-runtime-'));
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
        if (context.parentURL && context.parentURL.includes('?a9_04_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('a9_04_case');
          if (specifier === './garmentCatalog.js' || specifier === './descriptorMetrics.json') {
            const resolved = await nextResolve(specifier, context);
            return { ...resolved, url: resolved.url + '?a9_04_case=' + encodeURIComponent(tag) };
          }
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?a9_04_case=')) {
          const tag = new URL(url).searchParams.get('a9_04_case');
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
      const indexUrl = ${JSON.stringify(pathToFileURL(INDEX_PATH).href)};
      const catalogUrl = ${JSON.stringify(pathToFileURL(CATALOG_PATH).href)};
      const results = {};
      for (const name of names) {
        const m0 = meshCalls;
        const s0 = setCalls;
        try {
          await import(indexUrl + '?a9_04_case=' + encodeURIComponent(name));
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
      // Also verify direct garmentCatalog.js import fails closed with 0 mesh calls.
      const dm0 = meshCalls;
      const ds0 = setCalls;
      try {
        await import(catalogUrl + '?a9_04_case=missing_row&direct=1');
        results.__direct_catalog = { threw: false, message: null, meshCalls: meshCalls - dm0, setCalls: setCalls - ds0 };
      } catch (err) {
        results.__direct_catalog = {
          threw: true,
          message: err instanceof Error ? err.message : String(err),
          meshCalls: meshCalls - dm0,
          setCalls: setCalls - ds0,
        };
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
    assert.equal(results.__direct_catalog.threw, true);
    assert.match(results.__direct_catalog.message, /Missing descriptorMetrics\.json row/);
    assert.equal(results.__direct_catalog.meshCalls, 0);
    assert.equal(results.__direct_catalog.setCalls, 0);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('A9-04 ResourceScope ownership, shared-material refcount, manual release, error rollback, and upgrade passthrough', async () => {
  const { pack, WARDROBE_SHARED_MATERIAL_KEYS } = await import(pathToFileURL(INDEX_PATH).href);
  const { upgradeWardrobePart1Entry } = await import(pathToFileURL(PART1_PATH).href);
  const { upgradeWardrobePart2Entry } = await import(pathToFileURL(PART2_PATH).href);

  // Unknown entry IDs pass through upgrade helpers with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c2_ward_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeWardrobePart1Entry(passthrough), passthrough);
    assert.equal(upgradeWardrobePart2Entry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load manual dispose unregisters callback and never calls borrowed scope.dispose().
  const loadScope = new ResourceScope('a9_04_load_manual');
  const origScopeDispose = loadScope.dispose.bind(loadScope);
  let borrowedDisposeCalls = 0;
  loadScope.dispose = () => {
    borrowedDisposeCalls += 1;
    return origScopeDispose();
  };
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(borrowedDisposeCalls, 0);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(borrowedDisposeCalls, 0);
  assert.equal(origScopeDispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('a9_04_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // pack.load with already-disposed scope skips tracking without throwing.
  const deadLoadScope = new ResourceScope('a9_04_load_dead');
  deadLoadScope.dispose();
  const loadedDead = await pack.load(deadLoadScope);
  assert.equal(loadedDead.disposed, false);
  loadedDead.dispose();
  assert.equal(loadedDead.disposed, true);

  // pack.load with trackDisposable-only scope releases on manual dispose and never calls dispose().
  const loadTracked = new Map();
  let loadTrackDisposeCalled = false;
  const loadTrackScope = {
    disposed: false,
    dispose() {
      loadTrackDisposeCalled = true;
    },
    trackDisposable(fn, meta) {
      loadTracked.set(meta.id, fn);
      return { release: () => loadTracked.delete(meta.id) };
    },
  };
  const loadedTracked = await pack.load(loadTrackScope);
  assert.equal(loadTracked.size, 1);
  loadedTracked.dispose();
  assert.equal(loadedTracked.disposed, true);
  assert.equal(loadTracked.size, 0);
  assert.equal(loadTrackDisposeCalled, false);

  // pack.load with throwing onDispose rejects without calling scope.dispose().
  let throwLoadDisposeCalled = false;
  const throwingLoadScope = {
    disposed: false,
    dispose() {
      throwLoadDisposeCalled = true;
    },
    onDispose() {
      throw new Error('simulated_load_on_dispose_error');
    },
  };
  await assert.rejects(() => pack.load(throwingLoadScope), /simulated_load_on_dispose_error/);
  assert.equal(throwLoadDisposeCalled, false);

  const sampleFinal = pack.entries.find((e) => e.id === 'c2_ward_hat_morningstar_plumed_beret');
  assert.ok(sampleFinal);
  const sampleBase = sampleFinal.budgetVariant;

  // Duplicate base visuals share 2 materials via refcount while tracking 2 geometries each (total 6 entries).
  const dupScope = new ResourceScope('a9_04_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  assert.notEqual(h1, h2);
  assert.equal(dupScope._entries.size, 6);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  const h1Geoms = h1.object3D.children.map((c) => c.geometry);
  const h1Mats = h1.object3D.children.map((c) => c.material);
  const h2Mats = h2.object3D.children.map((c) => c.material);
  assert.deepEqual(h1Mats, h2Mats, 'Duplicate garment visuals in the same scope must share material instances');
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1Geoms.every((g) => g.disposed === true), true);
  assert.equal(h2.disposed, false);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);
  assert.equal(dupScope._entries.size, 4);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  h1.dispose();

  // Throwing scope.retain mid-build rolls back h3 without harming live h2 or leaking entries.
  let retainCalls = 0;
  const origRetain = dupScope.retain.bind(dupScope);
  const capturedRejected = [];
  dupScope.retain = (resource, meta) => {
    retainCalls += 1;
    if (retainCalls === 3) {
      capturedRejected.push(resource);
      throw new Error('simulated_retain_failure');
    }
    return origRetain(resource, meta);
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_retain_failure/);
  } finally {
    dupScope.retain = origRetain;
  }
  assert.equal(capturedRejected.length, 1);
  assert.equal(capturedRejected[0].disposed, true);
  assert.equal(dupScope._entries.size, 4);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);

  // Also test throwing scope.retain on the 2nd material (call 4).
  retainCalls = 0;
  const capturedRejectedMat = [];
  dupScope.retain = (resource, meta) => {
    retainCalls += 1;
    if (retainCalls === 4) {
      capturedRejectedMat.push(resource);
      throw new Error('simulated_mat_retain_failure');
    }
    return origRetain(resource, meta);
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_mat_retain_failure/);
  } finally {
    dupScope.retain = origRetain;
  }
  assert.equal(capturedRejectedMat.length, 1);
  assert.equal(capturedRejectedMat[0].disposed, true);
  assert.equal(dupScope._entries.size, 4);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);

  // Disposing dupScope now disposes h2 and its shared materials.
  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(h2Mats.every((m) => m.disposed === true), true);
  assert.equal(dupScope._entries.size, 0);
  assert.equal(dupScope._disposeCallbacks.size, 0);

  // Minimal onDispose-only scope cancels callback on manual dispose and frees owned fallbacks.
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
  const hMini = sampleBase.buildVisual({ lodLevel: 0, scope: miniScope });
  const miniGeoms = hMini.object3D.children.map((c) => c.geometry);
  const miniMats = hMini.object3D.children.map((c) => c.material);
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(miniGeoms.every((g) => g.disposed === true), true);
  assert.equal(miniMats.every((m) => m.disposed === true), true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Minimal trackDisposable-only scope uses unique monotonic IDs and disposes cleanly.
  const trackedMap = new Map();
  const trackScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      assert.equal(trackedMap.has(meta.id), false, `Duplicate trackDisposable id: ${meta.id}`);
      trackedMap.set(meta.id, fn);
      return { release: () => trackedMap.delete(meta.id) };
    },
  };
  const ht1 = sampleBase.buildVisual({ lodLevel: 0, scope: trackScope });
  const ht2 = sampleBase.buildVisual({ lodLevel: 0, scope: trackScope });
  assert.equal(trackedMap.size, 2);
  ht1.dispose();
  assert.equal(ht1.disposed, true);
  assert.equal(ht2.disposed, false);
  assert.equal(trackedMap.size, 1);
  for (const fn of trackedMap.values()) fn();
  assert.equal(ht2.disposed, true);

  // Already-disposed scope skips tracking without throwing on both base and V3 final visuals.
  const deadScope = new ResourceScope('a9_04_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  const deadGeoms = hDead.object3D.children.map((c) => c.geometry);
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(deadGeoms.every((g) => g.disposed === true), true);

  const hfDead = sampleFinal.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hfDead.disposed, false);
  hfDead.dispose();
  assert.equal(hfDead.disposed, true);

  // Throwing onDispose on a ResourceScope rolls back retained resources on base visual.
  const throwOnDisposeScope = new ResourceScope('a9_04_throw_ondispose');
  throwOnDisposeScope.onDispose = () => {
    throw new Error('simulated_on_dispose_error');
  };
  assert.throws(
    () => sampleBase.buildVisual({ lodLevel: 0, scope: throwOnDisposeScope }),
    /simulated_on_dispose_error/
  );
  assert.equal(throwOnDisposeScope._entries.size, 0);
  assert.equal(throwOnDisposeScope._disposeCallbacks.size, 0);
  assert.equal(throwOnDisposeScope.dispose().errors.length, 0);

  // Throwing trackDisposable on base visual rolls back buffers and craftHandle before rethrowing.
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let capturedMeshed = null;
  VoxelCraftGrid.prototype.meshWithBakedAO = function captureMesh(...args) {
    const res = meshDesc.value.apply(this, args);
    capturedMeshed = res;
    return res;
  };
  const throwingTrackScope = {
    disposed: false,
    trackDisposable() {
      throw new Error('simulated_track_error');
    },
  };
  try {
    assert.throws(
      () => sampleBase.buildVisual({ lodLevel: 0, scope: throwingTrackScope }),
      /simulated_track_error/
    );
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.ok(capturedMeshed && capturedMeshed.buffers.length === 0, 'Base rollback must dispose craftHandle buffers');

  // V3 final visual scope lifecycle: onDispose, trackDisposable, and rollback on throw.
  const finalTracked = new Map();
  const finalTrackScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      assert.equal(finalTracked.has(meta.id), false, `Duplicate final trackDisposable id: ${meta.id}`);
      finalTracked.set(meta.id, fn);
      return { release: () => finalTracked.delete(meta.id) };
    },
  };
  const hf1 = sampleFinal.buildVisual({ lodLevel: 0, scope: finalTrackScope });
  const hf2 = sampleFinal.buildVisual({ lodLevel: 1, scope: finalTrackScope });
  assert.equal(finalTracked.size, 2);
  hf1.dispose();
  assert.equal(hf1.disposed, true);
  assert.equal(hf2.disposed, false);
  assert.equal(finalTracked.size, 1);
  for (const fn of finalTracked.values()) fn();
  assert.equal(hf2.disposed, true);

  // Verify V3 final visual throwing onDispose disposes the built handle buffers before rethrowing.
  let capturedFinalMeshed = null;
  VoxelCraftGrid.prototype.meshWithBakedAO = function captureFinalMesh(...args) {
    const res = meshDesc.value.apply(this, args);
    capturedFinalMeshed = res;
    return res;
  };
  const throwingFinalScope = {
    disposed: false,
    onDispose() {
      throw new Error('simulated_final_on_dispose_error');
    },
  };
  try {
    assert.throws(
      () => sampleFinal.buildVisual({ lodLevel: 0, scope: throwingFinalScope }),
      /simulated_final_on_dispose_error/
    );
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.ok(
    capturedFinalMeshed && capturedFinalMeshed.buffers.length === 0,
    'V3 final rollback must dispose craftHandle buffers when onDispose throws'
  );

  // Borrowed external sharedMaterials are never disposed by handle.dispose().
  const extMat0 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const extMat1 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const hExt = sampleBase.buildVisual({
    lodLevel: 0,
    sharedMaterials: {
      [WARDROBE_SHARED_MATERIAL_KEYS[0]]: extMat0,
      [WARDROBE_SHARED_MATERIAL_KEYS[1]]: extMat1,
    },
  });
  hExt.dispose();
  assert.equal(hExt.disposed, true);
  assert.equal(extMat0.disposed, false);
  assert.equal(extMat1.disposed, false);
});
